/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


























import {
    spawnVolley
} from './bullet.js';
import {
    spawnRing,
    explodeAt,
    emitHit
} from './projectile.js';
import {
    dealDamage
} from './status.js';
import {
    AUTOFIRE_BELOW,
    BASE_RELOAD,
    isBlocking,
    ownsPlayer,
    realDt,
    targetable,
    losClear
} from './rounds.js';
import {
    tickGadgets,
    takeKinetic,
    applyRocket
} from './gadgets.js';
import { godFireRate, godNoReload } from '../game/godstate.js';

const MAX_BURSTS = 6;
const SPIN_DOWN = 0.6;
const TAP_BUFFER = 0.15;

// Snap round-off at exact shot boundaries, including multiple shots in one frame.
const cooldownLeft = t => t > 1e-9 ? t : 0;


const RECOIL_GROUND = 260,
    RECOIL_AIR = 400,
    RECOIL_CAP = 2;

const RAD_BASE_CD = 0.5;
const RAD_STEP = 0.25;

const onlineNet = (game) => (game.online && game.net && game.net.playing) ? game.net : null;





export const STAB_REACH = 55;
export const STAB_CONE = 0.25;
export const STAB_DMG = 40;
export const STAB_CD = 0.35;
export const STAB_FORCE = 385;
export const STAB_ANIM = 0.3;
const STAB_HIT = {
    attacker: null,
    damage: 0,
    dirX: 0,
    dirY: 0,
    x: 0,
    y: 0,
    force: 0,
    slow: 0,
    slowFast: 0,
    stun: 0,
    dots: null,
    dazzle: 0,
    thrust: 0,
    nonLethal: false,
    kind: 'stab',
};


export function stabTarget(game, p) {
    const players = game.players || [];
    const am = Math.hypot(p.aimX || 0, p.aimY || 0);
    const ax = am > 1e-4 ? p.aimX / am : (p.facing || 1),
        ay = am > 1e-4 ? p.aimY / am : 0;
    let best = null,
        bestD = Infinity;
    for (let i = 0; i < players.length; i++) {
        const q = players[i];
        if (q === p || !targetable(q)) continue;
        const dx = q.x - p.x,
            dy = q.y - p.y;
        const d = Math.hypot(dx, dy);
        const gap = d - (p.hitRadius || p.radius || 0) - (q.hitRadius || q.radius || 0);
        if (gap > STAB_REACH || d >= bestD) continue;
        if (d > 1e-4 && (dx * ax + dy * ay) / d < STAB_CONE) continue;
        if (!losClear(game, p.x, p.y, q.x, q.y)) continue;
        best = q;
        bestD = d;
    }
    return best;
}



function stab(p, game, net, q) {
    const g = p.gun;
    g.stabCd = STAB_CD;
    g.stabT = STAB_ANIM;
    g.cooldown = Math.max(g.cooldown, STAB_CD * 0.6);
    const dx = q.x - p.x,
        dy = q.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    STAB_HIT.damage = STAB_DMG;
    STAB_HIT.dirX = dx / d;
    STAB_HIT.dirY = dy / d - 0.3;
    STAB_HIT.x = q.x;
    STAB_HIT.y = q.y;
    STAB_HIT.force = STAB_FORCE;
    emitHit(game, net, p, q, STAB_HIT);
    game.events.emit('stab', {
        player: p,
        target: q
    });
    if (net && p.index === net.slot) net.send({
        k: 'stab',
        t: q.index,
        x: p.x,
        y: p.y,
        aimX: p.aimX,
        aimY: p.aimY
    });
}


export function radianceCurve(v) {
    if (v <= 0) return 1;
    if (v <= 2) return 1 + 4.5 * v;
    if (v <= 2.99) return 10 + (v - 2) * 10;
    return 19.9;
}

function emitReloadStart(p, game) {
    game.events.emit('reloadStart', {
        player: p
    });
    game.events.emit('reload', {
        player: p
    });
}

function emitReloadEnd(p, game) {
    game.events.emit('reloadEnd', {
        player: p
    });
    game.events.emit('reloadDone', {
        player: p
    });
}

function beginReload(p, game, dur) {
    const g = p.gun;
    g.tapT = 0;
    g.reloading = true;
    g.reloadT = dur;
    g.reloadDur = dur;
    g.reloadP = 0;
    g.slideLock = false;
    g.rlPrev = true;
    emitReloadStart(p, game);
}

function finishReload(p, game) {
    const g = p.gun;
    g.ammo = p.stats.ammo;
    g.reloading = g.rlPrev = g.slideLock = false;
    g.reloadT = 0;
    g.reloadP = 1;
    g.sinceShot = 0;
    p.radVal = 0;
    emitReloadEnd(p, game);
}

function initGun(g, s) {
    g.ammo = s.ammo;
    g.cooldown = 0;
    g.reloading = false;
    g.reloadT = 0;
    g.reloadDur = Math.max(0.05, s.reloadTime || BASE_RELOAD);
    g.reloadP = 0;
    g.slideLock = false;
    g.rlPrev = false;
}



export const DETONATE_SHARE = 0.6;
export function blowRemoteBullets(game, p) {
    const bullets = game.bullets;
    if (!bullets || !bullets.length) return 0;
    let n = 0;
    for (let i = 0; i < bullets.length; i++) {
        const b = bullets[i];
        if (b.dead || b.owner !== p || !(b.remote > 0)) continue;
        b.dead = true;
        explodeAt(game, p, b.x, b.y, b.damage * DETONATE_SHARE, 0);
        n++;
    }
    return n;
}





function fireVolley(p, game, net) {
    const g = p.gun;
    const s = p.stats;
    const isLocal = !net || p.index === net.slot;
    let seed = null;
    if (net && isLocal) seed = net.nextVolleySeed();




    if (s.detonate && blowRemoteBullets(game, p) > 0) {
        game.events.emit('detonate', {
            player: p
        });
        if (net && isLocal) {
            net.send({
                k: 'shoot',
                seed,
                det: 1,
                x: p.x,
                y: p.y,
                aimX: p.aimX,
                aimY: p.aimY,
                ammoAfter: g.ammo,
            });
        }
        return true;
    }



    const kc = takeKinetic(p);
    spawnVolley(game, p, seed, kc);



    const kick = Math.min(RECOIL_CAP, s.recoil | 0);
    if (kick > 0) {
        const m = Math.hypot(p.aimX, p.aimY);
        if (m > 1e-4) {
            const k = (p.grounded ? RECOIL_GROUND : RECOIL_AIR) * kick;
            p.vx -= (p.aimX / m) * k;
            p.vy -= (p.aimY / m) * k;
        }
    }

    applyRocket(p, game);

    if (g.unlimitedAmmo) g.ammo = s.ammo;
    else if (!game.mods?.noreload) g.ammo -= Math.max(1, s.pellets | 0);
    g.sinceShot = 0;
    game.events.emit('shoot', {
        player: p,
        count: s.pellets
    });

    if (net && isLocal) {
        const d = {
            k: 'shoot',
            seed,
            x: p.x,
            y: p.y,
            aimX: p.aimX,
            aimY: p.aimY,
            ammoAfter: g.ammo,
        };
        if (kc > 0) d.kc = kc;
        net.send(d);
    }
    if (!g.unlimitedAmmo && g.ammo <= 0 && !g.reloading) beginReload(p, game, s.reloadTime);
    return false;
}

export function updateGun(p, game) {
    if (!p.stats) return;
    const g = p.gun;
    const s = p.stats;
    const dt = game.time.dt;
    const rdt = realDt(game);

    if (g.ammo === undefined) initGun(g, s);
    if (!g.bursts) g.bursts = [];
    if (g.sinceShot === undefined) g.sinceShot = 0;
    if (p.radCd === undefined) {
        p.radCd = 0;
        p.radVal = 0;
    }
    if (p.dead || p.hidden) {
        g.bursts.length = 0;
        g.tapT = 0;
        return;
    }

    // Apply the switch before hitstop, and use the same state for every burst and the HUD.
    g.unlimitedAmmo = godNoReload(game, p);
    if (g.unlimitedAmmo) {
        g.ammo = s.ammo;
        g.slideLock = false;
        if (g.reloading) {
            g.cooldown = 0;
            finishReload(p, game);
        }
    }

    const rate = godFireRate(game, p);
    const inp = game.input.players[p.index];
    const disabled = p.stunT > 0 || p.freezeT > 0 || p.stimT > 0;
    // Keep at most one early tap. Never build up a stream of shots after release.
    if (rate <= 1 || !inp || disabled || g.reloading || g.ammo <= 0) g.tapT = 0;
    else if (inp.shootPressed) g.tapT = TAP_BUFFER;
    else if (g.tapT > 0) g.tapT = Math.max(0, g.tapT - dt);
    if (!(dt > 0)) return;

    tickGadgets(p, game, dt);

    if (g.reloading && !g.rlPrev) {
        const dur = Math.max(0.05, g.reloadT > 0.001 ? g.reloadT : (s.reloadTime || BASE_RELOAD));
        g.reloadDur = dur;
        g.reloadP = 0;
        g.slideLock = false;
        emitReloadStart(p, game);
    }
    g.rlPrev = g.reloading;

    const remaining = g.cooldown - dt * rate;
    const overrun = rate > 1 && g.cooldown > 0 && !g.reloading ? Math.max(0, -remaining) : 0;
    g.cooldown = cooldownLeft(remaining);
    g.sinceShot += dt;
    if (g.stabCd > 0) g.stabCd = Math.max(0, g.stabCd - dt);
    if (g.stabT > 0) g.stabT = Math.max(0, g.stabT - dt);


    if (s.spinUp > 0) {
        const held = inp && (inp.shootHeld || inp.shootPressed || g.tapT > 0) && !disabled;
        const v = (g.spin || 0) + (held ? dt * rate / s.spinUp : -dt / SPIN_DOWN);
        g.spin = v < 0 ? 0 : (v > 1 ? 1 : v);
    } else if (g.spin) g.spin = 0;

    const net = onlineNet(game);


    const bq = g.bursts;
    if (bq.length) {
        let w = 0;
        for (let i = 0; i < bq.length; i++) {
            const e = bq[i];
            e.t -= rdt * rate;
            while (e.left > 0 && e.t <= 0 && !p.dead && !p.hidden) {
                fireVolley(p, game, net);
                e.left--;
                e.t += e.gap;
                if (e.gap <= 0) e.t = 0;
            }
            if (e.left > 0) bq[w++] = e;
        }
        bq.length = w;
    }

    if (g.reloading) {
        let dur = g.reloadDur;
        if (!(typeof dur === 'number' && isFinite(dur) && dur > 0.001)) {
            dur = Math.max(0.05, s.reloadTime || BASE_RELOAD);
            g.reloadDur = dur;
        }

        if (s.radiance > 0) {
            p.radCd -= dt;
            if (p.radCd <= 0) {
                const c = radianceCurve(p.radVal);
                p.radCd = RAD_BASE_CD / c;
                p.radVal += RAD_STEP / c;
                spawnRing(game, p, 1 + 0.7 * (s.radiance - 1));
            }
        }
        g.reloadT -= dt;
        if (g.reloadT <= 0) {
            finishReload(p, game);
        } else {
            const t = 1 - g.reloadT / dur;
            g.reloadP = t < 0 ? 0 : (t > 1 ? 1 : t);
        }
    } else {
        p.radVal = 0;


        const idle = s.idleReload > 0 ? Math.min(s.reloadTime, s.idleReload) : s.reloadTime;
        if (g.ammo > 0 && g.ammo < s.ammo && g.sinceShot >= idle) {
            g.ammo = s.ammo;
            game.events.emit('ammoRefill', {
                player: p
            });
        }
    }

    g.slideLock = g.ammo <= 0 && !g.reloading;



    if (s.bayonet > 0 && !(g.stabCd > 0) && ownsPlayer(game, p) && !disabled) {
        if (inp && (inp.shootPressed || inp.shootHeld)) {
            const q = stabTarget(game, p);
            if (q) {
                g.tapT = 0;
                stab(p, game, net, q);
                return;
            }
        }
    }

    if (g.reloading || g.ammo <= 0 || g.cooldown > 0 || disabled || !inp) return;
    const auto = (rate > 1 || s.shotCooldown < AUTOFIRE_BELOW) && !s.noAutoFire;
    if (!(inp.shootPressed || g.tapT > 0 || (auto && inp.shootHeld))) return;
    if (s.spinUp > 0 && !(g.spin >= 1)) return;


    // Only sustained fire can produce more than one shot per simulation step.
    const continuous = auto && inp.shootHeld && !inp.shootPressed;
    let late = continuous || g.tapT > 0 ? overrun : 0;
    g.tapT = 0;
    for (let i = 0; i < 10; i++) {
        g.cooldown = cooldownLeft(s.shotCooldown - late);
        fireShot(p, game, net);
        if (!continuous || g.cooldown > 0 || s.shotCooldown <= 0 || g.reloading || g.ammo <= 0 || p.dead || p.hidden) break;
        late = Math.max(0, late - s.shotCooldown);
    }
}

function fireShot(p, game, net) {
    const s = p.stats;
    const bq = p.gun.bursts;
    const detonated = fireVolley(p, game, net);
    const volleys = Math.max(1, s.bursts | 0);
    if (!detonated && volleys > 1 && bq.length < MAX_BURSTS) {
        bq.push({
            left: volleys - 1,
            t: s.burstGap,
            gap: s.burstGap
        });
    }



    if (s.hpCostPerShot > 0 && ownsPlayer(game, p) && !isBlocking(p)) {
        dealDamage(game, p, p, s.hpCostPerShot, {
            nonLethal: true,
            cause: 'bullet'
        });
    }
}

/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















import {
    norm,
    clamp,
    mulberry32
} from '../shared.js';
import {
    tryParry
} from './block.js';
import {
    kineticMul,
    teslaFlyby,
    teslaLand
} from './gadgets.js';
import {
    updateProjectiles,
    onImpact,
    emitHit,
    turnToward,
    onlineNet,
} from './projectile.js';
import {
    U,
    BASE_DAMAGE,
    BASE_SPEED_U,
    BULLET_GRAVITY_U,
    LAUNCH_KICK_U,
    SELF_HIT_DELAY,
    PLAYER_HIT_BOUNCE_COST,
    AIM_NUDGE,
    DRAG_MIN_SPEED_U,
    DRAG_DT_CAP,
    dragKeep,
    knockbackForce,
    hitRadiusPx,
    closestPlayer,
    losClear,
    targetable,
    realDt,
} from './rounds.js';
import {
    godProjectileSpeedMultiplier
} from '../game/godstate.js';








const VIS_CAP = 2.6;
const VIS_K = 0.45;
const VIS_MAX_PX = 122;



export function bulletDamageScale(damage) {
    const r = (damage > 0 ? damage : 0) / BASE_DAMAGE;
    return r <= 1 ? 1 : VIS_CAP - (VIS_CAP - 1) * Math.pow(r, -VIS_K);
}




export function bulletVisualR(b) {
    const r = b.hitR > 0 ? b.hitR : (b.size || 14);
    const v = r * bulletDamageScale(b.damage);
    return v < VIS_MAX_PX ? v : VIS_MAX_PX;
}





function resize(b) {
    const r = hitRadiusPx(b.damage, b.sizeAdd);
    const cap = b.baseR > VIS_MAX_PX ? b.baseR : VIS_MAX_PX;
    b.hitR = b.size = r > cap ? cap : r;
}


export function bulletHeat(b) {
    const eff = b.damage > 0 ? b.damage : 0;
    return eff <= BASE_DAMAGE ? 0 : clamp(Math.log2(eff / BASE_DAMAGE) / 4, 0, 1);
}

const MUZZLE_GAP = 2;
const MAX_BULLETS = 300;
const EMPTY_SLABS = [];
const TOP_CULL = 4000;

const HOMING_CONE = 70;
const SMART_SEEKER_TURN = 0.3;
const SNEAKY_RAY_U = 3;
const SNEAKY_ANGLE = 16.7 * Math.PI / 180;
const SNEAKY_PUSH = 20;
const REMOTE_TURN = 7;
const REMOTE_PULL_U = 70;
const REMOTE_STICK = 0.2;
const REMOTE_LOCKOUT = 2;
const DRILL_SPEED_U = 16;
const DRILL_MIN_U = 2;
const TB_FREEZE = 0.1;
const TB_LIFT = 0.012;
const GROW_RATE = Math.log(9.6) / 40;
const GROW_DIST_U = 40;
const POISON_DUR = 3,
    PARASITE_DUR = 5,
    DOT_INTERVAL = 0.3;
const POISON_FAST_DUR = 1;







export const MOMENTUM_GAIN = 0.5;
export const MOMENTUM_SPEED = 620;
export const LUCKY_BASE = 0.15,
    LUCKY_PER_COPY = 0.1,
    LUCKY_MUL = 2;




export const ROULETTE_CHANCE = 1 / 6,
    ROULETTE_HOT = 4,
    ROULETTE_COLD = 0.75;
export const BACKFIRE_CHANCE = 1 / 8,
    BACKFIRE_SHARE = 0.25;

const num = (v, d) => (typeof v === 'number' && v === v ? v : d);





export function unNudge(dx, dy, speedMul) {
    const k = AIM_NUDGE / Math.max(0.05, speedMul);
    if (k >= 0.999) return {
        x: dx,
        y: dy
    };

    const lam = -k * dy + Math.sqrt(k * k * dy * dy - k * k + 1);
    return norm(lam * dx, lam * dy + k);
}








function volleyDice(p, s, rng) {
    let mul = 1,
        lucky = 0,
        hot = 0,
        bf = 0;
    const mom = s.momentum | 0;
    if (mom > 0) {
        const v = Math.min(1, Math.hypot(p.vx, p.vy) / MOMENTUM_SPEED);
        mul *= 1 + MOMENTUM_GAIN * mom * v;
    }

    if (p.sliding && s.slideDamageMul > 0) mul *= s.slideDamageMul;
    const luck = s.luckyShot | 0;
    if (luck > 0 && rng() < LUCKY_BASE + LUCKY_PER_COPY * (luck - 1)) {
        lucky = 1;
        mul *= LUCKY_MUL;
    }
    const roul = s.roulette | 0;
    if (roul > 0) {
        if (rng() < ROULETTE_CHANCE * roul) {
            hot = 1;
            mul *= ROULETTE_HOT;
        } else mul *= ROULETTE_COLD;
    }
    const back = s.backfire | 0;
    if (back > 0 && rng() < BACKFIRE_CHANCE * back) bf = 1;
    return {
        mul,
        lucky,
        hot,
        bf
    };
}



const SELF_HIT = {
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
    kind: 'explosion',
};








function backfire(game, p, damage, x, y, aim) {
    SELF_HIT.attacker = p;
    SELF_HIT.damage = damage * BACKFIRE_SHARE;
    SELF_HIT.dirX = -aim.x;
    SELF_HIT.dirY = -aim.y;
    SELF_HIT.x = x;
    SELF_HIT.y = y;
    SELF_HIT.force = 0;
    SELF_HIT.slow = 0;
    SELF_HIT.slowFast = 0;
    SELF_HIT.stun = 0;
    SELF_HIT.dots = null;
    SELF_HIT.dazzle = 0;
    SELF_HIT.thrust = 0;
    SELF_HIT.nonLethal = false;
    SELF_HIT.kind = 'explosion';
    emitHit(game, onlineNet(game), p, p, SELF_HIT);
    game.events.emit('backfire', {
        player: p,
        x,
        y
    });
}








export function spawnVolley(game, p, seed = null, kc = 0) {
    const s = p.stats;
    const rng = seed == null ? game.rng : mulberry32(seed >>> 0);

    const dice = volleyDice(p, s, seed == null ? game.rng : mulberry32((seed ^ 0x9e3779b9) >>> 0));
    const speedMul = num(s.speedMul, 1);
    const gravMul = num(s.gravityMul, 1);

    const a0 = norm(p.aimX, p.aimY);
    const aim = norm(a0.x, a0.y - AIM_NUDGE / Math.max(0.05, speedMul));

    const spread = num(s.spread, 0) * num(s.spreadMul, 1);



    const trueAim = p.sliding && !!s.slideNoSpread;
    const spreadDiv = (1 + 0.5 * speedMul) * 0.5;
    const jitter = Math.min(spread * 50, 50) / 100;
    const launchU = BASE_SPEED_U * speedMul * godProjectileSpeedMultiplier(game, p);
    const kmul = kc > 0 ? kineticMul(p, kc) : 1;
    const damage = s.damage * dice.mul * kmul;
    const hitR = hitRadiusPx(damage, num(s.sizeAdd, 0));
    const force = knockbackForce(damage, num(s.knockbackMul, 1));


    const reach = num(s.muzzleReach, 0) * ((p.radius || 54) / 54);
    const muzzle = p.radius + Math.max(3, hitR * 0.5) + MUZZLE_GAP + reach;
    const slabs = (!game.map || !game.map.slabs) ? EMPTY_SLABS : game.map.slabs;
    const pellets = Math.max(1, s.pellets | 0);

    for (let i = 0; i < pellets; i++) {
        let dx = aim.x,
            dy = aim.y;
        let spd = launchU;
        if (spread > 0) {
            const draw = ((rng() * 2 - 1) * spread) / spreadDiv;
            const off = trueAim ? 0 : draw;
            const n = norm(dx - aim.y * off, dy + aim.x * off);
            dx = n.x;
            dy = n.y;
            spd *= 1 + (rng() * 2 - 1) * jitter;
        }

        let md = muzzle;
        for (let k = 0; k < slabs.length; k++) {
            if (segVsAabb(p.x, p.y, p.x + dx * muzzle, p.y + dy * muzzle, slabs[k])) {
                const d = segT * muzzle - 1;
                if (d < md) md = d > 0 ? d : 0;
            }
        }
        const sx = p.x + dx * md,
            sy = p.y + dy * md;
        game.bullets.push({
            x: sx,
            y: sy,
            px: sx,
            py: sy,
            vx: dx * spd * U,
            vy: dy * spd * U - LAUNCH_KICK_U * gravMul * U,
            owner: p,
            damage,
            size: hitR,
            hitR,
            baseR: hitR,
            sizeAdd: num(s.sizeAdd, 0),
            force,
            launch: launchU * U,
            life: num(s.lifetime, 15),
            age: 0,
            traveled: 0,
            sinceTurn: 0,
            sim: num(s.simSpeed, 1),
            grav: BULLET_GRAVITY_U * U * gravMul,
            drag: num(s.drag, 0),
            dragMin: Math.max(DRAG_MIN_SPEED_U, num(s.dragMinSpeed, 0)) * U,
            bounces: s.bounces | 0,
            edgeBounce: !!s.edgeBounce,
            bdm: num(s.bounceDamageMul, 1),
            bsm: num(s.bounceSpeedMul, 1),
            targetBounce: s.targetBounce | 0,
            freezeT: 0,
            freezeTarget: null,
            homing: s.homing | 0,
            smartSeeker: s.smartSeeker | 0,
            sneaky: s.sneaky | 0,
            remote: s.remote | 0,
            remoteLock: 0,
            grow: s.grow | 0,
            growLeft: GROW_DIST_U * U,
            drill: num(s.drill, 0) * U,
            inWall: false,
            drillSpent: false,
            wallSpeed: 0,
            slow: num(s.slow, 0),
            poison: s.poison | 0,
            rapidSpread: s.rapidSpread | 0,
            parasite: s.parasite | 0,
            dazzle: s.dazzle | 0,
            thruster: s.thruster | 0,
            explosive: s.explosive | 0,
            timedDetonation: s.timedDetonation | 0,
            toxicCloud: s.toxicCloud | 0,
            demonic: s.demonic | 0,
            stealth: num(s.stealthT, 0),
            tracer: !!s.tracer,
            farDist: num(s.farDist, 0),
            farMul: num(s.farMul, 1),
            nearDist: num(s.nearDist, 0),
            nearMul: num(s.nearMul, 1),
            lucky: dice.lucky,
            hot: dice.hot,
            kc: kmul > 1 ? kc : 0,
            tesla: num(s.tesla, 0),
            zapMask: 0,
            turret: false,
            ignoreP: null,
            lockN: 0,
            tbLocked: false,
            dead: false,
        });
    }
    if (game.bullets.length > MAX_BULLETS) {
        game.bullets.splice(0, game.bullets.length - MAX_BULLETS);
    }



    if (dice.bf) {
        backfire(game, p, damage, p.x + aim.x * muzzle, p.y + aim.y * muzzle, aim);
    }
}

export function updateBullets(game) {
    updateProjectiles(game);
    const bullets = game.bullets;
    const dt = game.time.dt;
    if (dt > 0) {
        const rdt = realDt(game);
        for (let i = 0; i < bullets.length; i++) {
            const b = bullets[i];
            if (!b.dead) stepBullet(b, game, dt, rdt);
        }
    }


    let w = 0;
    for (let i = 0; i < bullets.length; i++) {
        const b = bullets[i];
        if (!b.dead) bullets[w++] = b;
    }
    bullets.length = w;
}


let segT = 0,
    segNx = 0,
    segNy = 0;


const HIT = {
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
    kind: 'bullet',
    vs: true,
};

function stepBullet(b, game, dt, rdt) {
    b.age += rdt;
    b.life -= dt * b.sim;
    if (b.life <= 0) {
        b.dead = true;
        return;
    }

    if (b.freezeT > 0) {
        b.px = b.x;
        b.py = b.y;
        b.freezeT -= rdt;
        if (b.freezeT > 0) return;
        relaunchAtTarget(b, game);
    }
    if (b.remoteLock > 0) b.remoteLock -= dt;

    const sdt = dt * b.sim;
    b.px = b.x;
    b.py = b.y;
    const vx0 = b.vx,
        vy0 = b.vy;

    if (!b.inWall) {
        let gravOn = true;
        b.lockN = b.tbLocked ? 1 : 0;
        if (b.homing > 0 && homingSteer(b, game, dt)) {
            gravOn = false;
            b.lockN = 1;
        }
        if (b.sneaky > 0) sneakySteer(b, game, dt);
        if (b.remote > 0 && remoteSteer(b, game, dt)) gravOn = false;


        const gHalf = gravOn ? b.grav * sdt * 0.5 : 0;
        b.vy += gHalf;
        if (b.drag > 0) {
            const sp = Math.hypot(b.vx, b.vy);
            if (sp > b.dragMin) {


                const keep = dragKeep(b.drag, Math.min(dt, DRAG_DT_CAP) * b.sim);
                b.vx *= keep;
                b.vy *= keep;
            }
        }
        b.vy += gHalf;
    }




    b.x += (vx0 + b.vx) * 0.5 * sdt;
    b.y += (vy0 + b.vy) * 0.5 * sdt;
    const stepLen = Math.hypot(b.x - b.px, b.y - b.py);
    b.traveled += stepLen;
    b.sinceTurn += stepLen;


    if (b.grow > 0 && b.growLeft > 0) {
        const d = stepLen < b.growLeft ? stepLen : b.growLeft;
        b.growLeft -= d;
        b.damage *= Math.exp(GROW_RATE * b.grow * d / U);
        resize(b);
    }



    const drilling = b.inWall;
    if (drilling) {
        drillStep(b, game, stepLen);
        if (b.dead) return;
    }


    let bestT = Infinity;
    let kind = 0;
    let hitNx = 0,
        hitNy = 0;
    let hitPlayer = null;
    const slabs = (drilling || !game.map || !game.map.slabs) ? EMPTY_SLABS : game.map.slabs;
    for (let i = 0; i < slabs.length; i++) {
        if (segVsAabb(b.px, b.py, b.x, b.y, slabs[i]) && segT < bestT) {
            bestT = segT;
            kind = 1;
            hitNx = segNx;
            hitNy = segNy;
        }
    }
    const players = game.players;
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!targetable(p)) continue;
        if (p.invulnT > 0) continue;
        if (p === b.owner && b.age < SELF_HIT_DELAY) continue;
        const R = (p.hitRadius || p.radius) + b.hitR;
        if (p === b.ignoreP) {
            const dx = b.x - p.x,
                dy = b.y - p.y;
            if (dx * dx + dy * dy > R * R) b.ignoreP = null;
            continue;
        }
        const t = segVsCircle(b.px, b.py, b.x, b.y, p.x, p.y, R);
        if (t !== null && t < bestT) {
            bestT = t;
            kind = 2;
            hitPlayer = p;
        }
    }
    const world = (game.map && game.map.world) || game.view || WORLD_DEFAULT;
    if (b.edgeBounce && b.bounces > 0 && !b.inWall) {
        const t = edgeCross(b, world);
        if (t < bestT) {
            bestT = t;
            kind = 3;
            hitNx = edgeNx;
            hitNy = edgeNy;
        }
    }

    if (bestT <= 1) {
        const hx = b.px + (b.x - b.px) * bestT;
        const hy = b.py + (b.y - b.py) * bestT;
        b.traveled -= stepLen * (1 - bestT);
        b.sinceTurn -= stepLen * (1 - bestT);
        if (kind === 2) hitPlayerNow(b, game, hitPlayer, hx, hy);
        else if (kind === 1) hitWall(b, game, hx, hy, hitNx, hitNy);
        else bounce(b, game, hx, hy, hitNx, hitNy, false);
        return;
    }


    if (b.tesla > 0 && !b.inWall) teslaFlyby(game, b);

    if (b.x < -400 || b.x > world.w + 400 || b.y > world.h + 400 || b.y < -TOP_CULL) b.dead = true;
}

const WORLD_DEFAULT = {
    w: 1920,
    h: 1080
};










export function rangeMul(b) {
    const t = b.traveled || 0;
    if (b.farDist > 0 && t >= b.farDist) return b.farMul > 0 ? b.farMul : 1;
    if (b.nearDist > 0 && t < b.nearDist) return b.nearMul > 0 ? b.nearMul : 1;
    return 1;
}

function hitPlayerNow(b, game, p, hx, hy) {
    const net = onlineNet(game);
    const ownerIdx = b.owner ? b.owner.index : -1;
    if (tryParry(p, b, game)) {

        if (net && ownerIdx === net.slot && p.index !== net.slot) net.shooterParried(hx, hy);
        b.zapMask |= 1 << (p.index & 7);
        b.x = b.px = hx;
        b.y = b.py = hy;
        b.vx = -b.vx;
        b.vy = -b.vy;
        b.sinceTurn = 0;
        b.ignoreP = p;
        b.remoteLock = REMOTE_LOCKOUT;
        b.freezeT = 0;
        return;
    }

    const D = b.damage * rangeMul(b);
    let sp = Math.hypot(b.vx, b.vy);
    const dirX = sp > 1e-6 ? b.vx / sp : 1,
        dirY = sp > 1e-6 ? b.vy / sp : 0;
    const nPoison = (b.poison > 0 ? 1 : 0) + (b.parasite > 0 ? 1 : 0);
    HIT.damage = nPoison > 0 ? 1 : D;
    HIT.dots = null;
    if (nPoison > 0) {
        const share = D / nPoison;
        HIT.dots = [];



        if (b.poison > 0) {
            const dur = b.rapidSpread > 0 ? POISON_FAST_DUR : POISON_DUR;
            const iv = DOT_INTERVAL * (dur / POISON_DUR);
            HIT.dots.push([share, dur, iv]);
        }
        if (b.parasite > 0) HIT.dots.push([share, PARASITE_DUR, DOT_INTERVAL]);
    }
    HIT.dirX = dirX;
    HIT.dirY = dirY;
    HIT.x = hx;
    HIT.y = hy;
    HIT.force = b.force;
    HIT.slow = b.slow;
    HIT.slowFast = 0;
    HIT.stun = 0;
    HIT.dazzle = b.dazzle > 0 ?
        clamp((1 / (p.bodyScale || 1.244)) * (0.5 + 0.5 * D / BASE_DAMAGE) * b.dazzle, 0.5, 10) : 0;
    HIT.thrust = b.thruster > 0 ?
        (0.3 + 0.7 * D / BASE_DAMAGE) * (1 + 0.7 * (b.thruster - 1)) : 0;
    HIT.nonLethal = false;
    HIT.kind = 'bullet';
    emitHit(game, net, b.owner, p, HIT);
    HIT.dots = null;

    if (b.tesla > 0) teslaLand(game, b, hx, hy, p);


    if (!b.inWall) onImpact(game, b, hx, hy, p, 0, 0);


    if (b.bounces > PLAYER_HIT_BOUNCE_COST) {
        b.bounces -= PLAYER_HIT_BOUNCE_COST;
        let nx = hx - p.x,
            ny = hy - p.y;
        const nl = Math.hypot(nx, ny);
        if (nl > 1e-6) {
            nx /= nl;
            ny /= nl;
        } else {
            nx = -dirX;
            ny = -dirY;
        }
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
            b.vx -= 2 * vn * nx;
            b.vy -= 2 * vn * ny;
        }
        b.x = b.px = hx + nx;
        b.y = b.py = hy + ny;
        b.sinceTurn = 0;
        b.ignoreP = p;
    } else {
        b.dead = true;
    }
}

function hitWall(b, game, hx, hy, nx, ny) {

    if (b.tesla > 0) teslaLand(game, b, hx, hy, null);

    if (b.drill > 0 && (nx !== 0 || ny !== 0)) {
        onImpact(game, b, hx, hy, null, nx, ny);
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > 1e-6) {
            b.inWall = true;
            b.drillSpent = false;
            b.wallSpeed = sp;
            const k = DRILL_SPEED_U * U / sp;
            b.vx *= k;
            b.vy *= k;
            b.x = b.px = hx - nx * 0.5;
            b.y = b.py = hy - ny * 0.5;
            b.sinceTurn = 0;
            return;
        }
    }
    onImpact(game, b, hx, hy, null, nx, ny);
    if (b.bounces > 0 && (nx !== 0 || ny !== 0)) bounce(b, game, hx, hy, nx, ny, true);
    else b.dead = true;
}


function bounce(b, game, hx, hy, nx, ny) {
    b.bounces -= 1;

    if (b.bdm !== 1) {
        b.damage *= b.bdm;
        b.bdm = (b.bdm - 1) * 0.6 + 1;
        resize(b);
    }
    if (b.bsm !== 1) {
        b.vx *= b.bsm;
        b.vy *= b.bsm;
    }
    b.x = b.px = hx + nx * 0.5;
    b.y = b.py = hy + ny * 0.5;
    b.sinceTurn = 0;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
        b.vx -= 2 * vn * nx;
        b.vy -= 2 * vn * ny;
    }
    b.remoteLock = REMOTE_LOCKOUT;
    b.tbLocked = false;
    if (b.targetBounce > 0) {

        const t = closestPlayer(game, b.x, b.y, null, false);
        if (t && losClear(game, b.x, b.y, t.x, t.y)) {
            b.freezeT = TB_FREEZE;
            b.freezeTarget = t;
        }
    }
}

function relaunchAtTarget(b, game) {
    const t = b.freezeTarget;
    b.freezeT = 0;
    b.freezeTarget = null;
    if (!targetable(t)) return;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp < 1e-3) return;
    const hd = Math.abs(t.x - b.x) / U;
    const liftU = Math.pow(hd, 2.06) * (b.grav / U) / (sp / U) * TB_LIFT;
    const d = norm(t.x - b.x, t.y - liftU * U - b.y);
    const from = Math.atan2(b.vy, b.vx);
    b.sinceTurn = 0;
    b.vx = d.x * sp;
    b.vy = d.y * sp;
    b.tbLocked = true;
    const ev = game.events;
    if (ev && ev.emit) {
        ev.emit('lockOn', {
            bullet: b,
            owner: b.owner,
            target: t,
            x: b.x,
            y: b.y,
            from,
            to: Math.atan2(d.y, d.x)
        });
    }
}



function drillStep(b, game, stepLen) {
    if (!b.drillSpent) b.drill -= stepLen;
    if (!pointInSlabs(game, b.x, b.y)) {
        b.inWall = false;
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > 1e-6 && b.wallSpeed > 0) {
            const k = b.wallSpeed / sp;
            b.vx *= k;
            b.vy *= k;
        }
        if (b.drillSpent || b.drill < DRILL_MIN_U * U) b.drill = 0;
        b.drillSpent = false;
        return;
    }
    if (!b.drillSpent && b.drill <= 0) {
        b.drill = 0;
        if (b.bounces > 0) {
            b.bounces -= 1;
            b.vx = -b.vx;
            b.vy = -b.vy;
            b.drillSpent = true;
        } else {
            b.dead = true;
        }
    }
}

function pointInSlabs(game, x, y) {
    const slabs = game.map && game.map.slabs;
    if (!slabs) return false;
    for (let i = 0; i < slabs.length; i++) {
        const s = slabs[i];
        if (x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h) return true;
    }
    return false;
}






function homingSteer(b, game, dt) {
    const t = closestPlayer(game, b.x, b.y, b.smartSeeker > 0 ? b.owner : null, true);
    if (!t) return false;
    const dx = t.x - b.x,
        dy = t.y - b.y;
    const d = Math.hypot(dx, dy);
    const sp = Math.hypot(b.vx, b.vy);
    if (d < 1e-3 || sp < 1e-3) return false;
    const cos = clamp((b.vx * dx + b.vy * dy) / (sp * d), -1, 1);
    const ang = Math.acos(cos) * 180 / Math.PI;


    if (ang > HOMING_CONE && !(t.stats && t.stats.marked)) return false;
    const l = Math.min(1, d / U);
    const ux = dx / d * l,
        uy = dy / d * l;
    let pull = b.launch / U * 8.75 * U;
    if (b.smartSeeker > 0) pull *= 1 + SMART_SEEKER_TURN * b.smartSeeker;
    for (let k = 0; k < b.homing; k++) {
        const a = 1 - ang * dt * 0.05;
        b.vx *= a;
        b.vy *= a;
        const f = 1 - dt * 5;
        b.vx *= f;
        b.vy *= f;
        b.vx += ux * dt * pull;
        b.vy += uy * dt * pull;
    }
    return true;
}


function sneakySteer(b, game, dt) {
    const slabs = game.map && game.map.slabs;
    if (!slabs) return;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp < 1) return;
    for (let k = 0; k < b.sneaky; k++) {
        const cur = Math.atan2(b.vy, b.vx);
        for (let side = -1; side <= 1; side += 2) {
            const a = cur + side * SNEAKY_ANGLE;
            const ex = b.x + Math.cos(a) * SNEAKY_RAY_U * U;
            const ey = b.y + Math.sin(a) * SNEAKY_RAY_U * U;
            let best = Infinity,
                nx = 0,
                ny = 0;
            for (let i = 0; i < slabs.length; i++) {
                if (segVsAabb(b.x, b.y, ex, ey, slabs[i]) && segT < best) {
                    best = segT;
                    nx = segNx;
                    ny = segNy;
                }
            }
            if (best <= 1 && (nx !== 0 || ny !== 0)) {
                const cs = Math.hypot(b.vx, b.vy);
                b.vx += nx * SNEAKY_PUSH * cs * dt;
                b.vy += ny * SNEAKY_PUSH * cs * dt;
            }
        }
        const ns = Math.hypot(b.vx, b.vy);
        if (ns > 1e-6) {
            b.vx *= sp / ns;
            b.vy *= sp / ns;
        }
    }
}


function remoteSteer(b, game, dt) {
    const o = b.owner;
    if (!o || o.dead || b.remoteLock > 0) return false;
    const inps = game.input && game.input.players;
    const inp = inps ? inps[o.index] : null;
    if (!inp) return false;
    let wx, wy;
    if (inp.aimPt && typeof inp.aimWX === 'number' && typeof inp.aimWY === 'number') {
        wx = inp.aimWX - b.x;
        wy = inp.aimWY - b.y;
    } else if (num(inp.aimMag, 0) > REMOTE_STICK) {
        wx = num(inp.stickX, inp.aimX);
        wy = num(inp.stickY, inp.aimY);
    } else {
        return false;
    }
    if (wx * wx + wy * wy < 1e-6) return true;
    let sp = Math.hypot(b.vx, b.vy);
    if (sp < 1) {
        sp = 1;
        b.vx = wx;
        b.vy = wy;
    }
    turnToward(b, Math.atan2(wy, wx), REMOTE_TURN * b.remote * dt, sp);
    const pull = REMOTE_PULL_U * U * dt;
    const next = sp + clamp(b.launch - sp, -pull, pull);
    if (next !== sp) {
        const k = next / sp;
        b.vx *= k;
        b.vy *= k;
    }
    return true;
}





export function steerAtPoint(b, tx, ty, turnRate, dt) {
    const sp = Math.hypot(b.vx, b.vy);
    if (sp < 1 || !(dt > 0)) return;
    turnToward(b, Math.atan2(ty - b.y, tx - b.x), turnRate * dt, sp);
}



let edgeNx = 0,
    edgeNy = 0;

function edgeCross(b, w) {
    let best = Infinity;
    const dx = b.x - b.px,
        dy = b.y - b.py;
    if (b.x < 0 && dx < 0) {
        const t = -b.px / dx;
        if (t >= 0 && t < best) {
            best = t;
            edgeNx = 1;
            edgeNy = 0;
        }
    }
    if (b.x > w.w && dx > 0) {
        const t = (w.w - b.px) / dx;
        if (t >= 0 && t < best) {
            best = t;
            edgeNx = -1;
            edgeNy = 0;
        }
    }
    if (b.y < 0 && dy < 0) {
        const t = -b.py / dy;
        if (t >= 0 && t < best) {
            best = t;
            edgeNx = 0;
            edgeNy = 1;
        }
    }
    if (b.y > w.h && dy > 0) {
        const t = (w.h - b.py) / dy;
        if (t >= 0 && t < best) {
            best = t;
            edgeNx = 0;
            edgeNy = -1;
        }
    }
    return best;
}




function segVsAabb(px, py, x, y, s) {
    const dx = x - px;
    const dy = y - py;
    let tmin = 0;
    let tmax = 1;
    let nx = 0;
    let ny = 0;

    if (Math.abs(dx) < 1e-9) {
        if (px < s.x || px > s.x + s.w) return false;
    } else {
        let t1 = (s.x - px) / dx;
        let t2 = (s.x + s.w - px) / dx;
        let n = -1;
        if (t1 > t2) {
            const tt = t1;
            t1 = t2;
            t2 = tt;
            n = 1;
        }
        if (t1 > tmin) {
            tmin = t1;
            nx = n;
            ny = 0;
        }
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return false;
    }
    if (Math.abs(dy) < 1e-9) {
        if (py < s.y || py > s.y + s.h) return false;
    } else {
        let t1 = (s.y - py) / dy;
        let t2 = (s.y + s.h - py) / dy;
        let n = -1;
        if (t1 > t2) {
            const tt = t1;
            t1 = t2;
            t2 = tt;
            n = 1;
        }
        if (t1 > tmin) {
            tmin = t1;
            nx = 0;
            ny = n;
        }
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return false;
    }
    segT = tmin;
    segNx = nx;
    segNy = ny;
    return true;
}


function segVsCircle(px, py, x, y, cx, cy, r) {
    const dx = x - px;
    const dy = y - py;
    const fx = px - cx;
    const fy = py - cy;
    const c = fx * fx + fy * fy - r * r;
    if (c <= 0) return 0;
    const a = dx * dx + dy * dy;
    if (a < 1e-9) return null;
    const bq = 2 * (fx * dx + fy * dy);
    const disc = bq * bq - 4 * a * c;
    if (disc < 0) return null;
    const t = (-bq - Math.sqrt(disc)) / (2 * a);
    return t >= 0 && t <= 1 ? t : null;
}
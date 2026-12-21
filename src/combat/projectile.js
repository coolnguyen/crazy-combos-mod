/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */














import {
    clamp
} from '../shared.js';
import {
    applyHit,
    hitPayload,
    roomDamageScale,
    OVERTIME_DAMAGE
} from './damage.js';
import {
    U,
    EXPLOSION,
    DEMONIC_SPLASH,
    effectScale,
    losClear,
    targetable,
    isBlocking,
    closestPlayer,
    realDt,
} from './rounds.js';

export const MAX_BOMBS = 32;
export const MAX_CLOUDS = 16;
export const MAX_RINGS = 12;
export const MAX_FX = 16;
export const FX_LIFE = 0.25;

export const BOMB_FUSE = 0.35;
export const CLOUD_LIFE = 5.4;
export const CLOUD_START = 0.1;
export const CLOUD_EVERY = 0.15;
export const CLOUD_RADIUS_U = 2.4;
export const CLOUD_DAMAGE = 8;
export const CLOUD_SLOW = 0.7;
export const CLOUD_IMMUNE = 0.1;
export const RING_LIFE = 0.7;



export const RING_RADIUS_U = 9;
export const RING_BAND_U = 2;
export const RING_DAMAGE = 3;
export const RING_FORCE = 100;

export const onlineNet = (game) =>
    (game.online && game.net && game.net.playing) ? game.net : null;



const makeBomb = () => ({
    active: false,
    x: 0,
    y: 0,
    ox: 0,
    oy: 0,
    target: null,
    t: 0,
    fuse: BOMB_FUSE,
    waited: false,
    scale: 1,
    r: 0,
    owner: null,
    born: 0
});
const makeCloud = () => ({
    active: false,
    x: 0,
    y: 0,
    t: 0,
    dur: CLOUD_LIFE,
    next: 0,
    pulseNow: false,
    scale: 1,
    r: 0,
    owner: null,
    born: 0
});
const makeRing = () => ({
    active: false,
    x: 0,
    y: 0,
    t: 0,
    scale: 1,
    r: 0,
    owner: null,
    hit: false,
    born: 0
});
const makeFx = () => ({
    active: false,
    x: 0,
    y: 0,
    r: 0,
    t: 0,
    born: 0
});


export function getProjectiles(game) {
    const round = game.match ? game.match.round : 0;
    let P = game.proj;
    if (!P || P.mapRef !== game.map || P.round !== round) P = resetProjectiles(game);
    return P;
}

export function resetProjectiles(game) {
    const P = {
        mapRef: game.map,
        round: game.match ? game.match.round : 0,
        seq: 0,
        bombs: Array.from({
            length: MAX_BOMBS
        }, makeBomb),
        clouds: Array.from({
            length: MAX_CLOUDS
        }, makeCloud),
        rings: Array.from({
            length: MAX_RINGS
        }, makeRing),
        fx: Array.from({
            length: MAX_FX
        }, makeFx),
    };
    game.proj = P;
    return P;
}

function claim(pool) {
    let oldest = null;
    for (let i = 0; i < pool.length; i++) {
        const e = pool[i];
        if (!e.active) return e;
        if (!oldest || e.born < oldest.born) oldest = e;
    }
    return oldest;
}




export function nearestEnemy(game, self, x, y) {
    return closestPlayer(game, x, y, self, false);
}













export function emitHit(game, net, attacker, target, hit) {
    if (!targetable(target) || !(hit.damage >= 0)) return;
    hit.attacker = attacker || null;



    if (game.overtime) {
        hit.damage *= OVERTIME_DAMAGE;

        if (hit.dots && hit.dots.length) hit.dots = hit.dots.map((e) => [e[0] * OVERTIME_DAMAGE, e[1], e[2]]);
    }
    if (net) {
        const slot = net.slot;
        const aIdx = attacker ? attacker.index : -1;
        if (aIdx >= 0 && aIdx !== slot) {

            if (hit.vs && target.index === slot && net.decidesHitsFrom && net.decidesHitsFrom(aIdx)) {


                if (isBlocking(target) || target.invulnT > 0) applyHit(game, target, hit);
                else net.victimHit(hitPayload(slot, hit), aIdx);
            }
            return;
        }
        if (aIdx < 0 && target.index !== slot) return;
        if (aIdx === slot && target.index !== slot) {
            if (isBlocking(target)) return;

            if (hit.vs && net.hitsDecidedBy && net.hitsDecidedBy(target.index)) return;
            net.shooterHit(hitPayload(target.index, hit));
            return;
        }
    }
    applyHit(game, target, hit);
}



function blankHit(h) {
    h.attacker = null;
    h.damage = 0;
    h.dirX = 0;
    h.dirY = 0;
    h.x = 0;
    h.y = 0;
    h.force = 0;
    h.slow = 0;
    h.slowFast = 0;
    h.stun = 0;
    h.dots = null;
    h.dazzle = 0;
    h.thrust = 0;
    h.nonLethal = false;
    h.kind = 'bullet';
    h.vs = true;
    return h;
}
const AREA_HIT = blankHit({});



function spawnFx(P, x, y, r) {
    const f = claim(P.fx);
    f.active = true;
    f.x = x;
    f.y = y;
    f.r = r;
    f.t = 0;
    f.born = ++P.seq;
}






export function detonate(game, attacker, x, y, rPx, damage, force, opts) {
    if (!(rPx > 0)) return;
    const o = opts || EXPLODE_OPTS;
    const net = onlineNet(game);
    const players = game.players;
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!targetable(p)) continue;
        if (o.excludeOwner && p === attacker) continue;
        const dx = p.x - x,
            dy = p.y - y;
        const d = Math.hypot(dx, dy);
        const edge = Math.max(0, d - (p.radius || 0));
        if (edge > rPx) continue;
        if (o.los && !losClear(game, x, y, p.x, p.y)) continue;
        const f = o.falloff ? 1 - edge / rPx : 1;
        const h = blankHit(AREA_HIT);


        const selfBlast = p === attacker && attacker.stats && attacker.stats.rocketJump > 0;
        h.damage = selfBlast ? 0 : damage * f;
        h.force = (selfBlast ? force * ROCKET_JUMP_FORCE : force) * f;
        h.dirX = d > 1e-4 ? dx / d : 0;
        h.dirY = d > 1e-4 ? dy / d : -1;
        h.x = x;
        h.y = y;
        h.kind = o.kind || 'explosion';
        emitHit(game, net, attacker, p, h);
    }
    if (o.kind === 'splash') {
        game.events.emit('splash', {
            x,
            y,
            r: rPx,
            attacker
        });
    } else {
        spawnFx(getProjectiles(game), x, y, rPx);
        game.events.emit('explode', {
            x,
            y,
            r: rPx,
            damage,
            attacker
        });
    }
}
export const ROCKET_JUMP_FORCE = 1.5;
const EXPLODE_OPTS = {
    falloff: true,
    los: true,
    excludeOwner: false,
    kind: 'explosion'
};
const SPLASH_OPTS = {
    falloff: false,
    los: true,
    excludeOwner: true,
    kind: 'splash'
};






export const CLUSTER_PER_COPY = 3;
export const CLUSTER_FUSE = 0.4;
export const CLUSTER_DAMAGE = 0.25;
export const CLUSTER_RADIUS = 0.6;
const CLUSTER_SPEED = 520;
const CLUSTER_GRAV = 2200;

function spawnBomblets(game, owner, x, y, copies, scale) {
    const P = getProjectiles(game);
    const n = CLUSTER_PER_COPY * copies;
    for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0.5 : i / (n - 1);
        const a = (-150 + 120 * t) * Math.PI / 180;
        const m = claim(P.bombs);
        m.active = true;
        m.target = null;
        m.ox = 0;
        m.oy = 0;
        m.x = x;
        m.y = y;
        m.vx = Math.cos(a) * CLUSTER_SPEED;
        m.vy = Math.sin(a) * CLUSTER_SPEED;
        m.grav = CLUSTER_GRAV;
        m.dmgMul = CLUSTER_DAMAGE;
        m.t = CLUSTER_FUSE;
        m.fuse = CLUSTER_FUSE;
        m.waited = false;
        m.scale = scale * CLUSTER_RADIUS;
        m.r = EXPLOSION.radiusU * U * m.scale;
        m.owner = owner || null;
        m.born = ++P.seq;
        game.events.emit('bomblet', {
            x,
            y,
            fuse: m.fuse,
            owner: m.owner
        });
    }
}


export function explodeAt(game, owner, x, y, D, stacks) {
    const s = effectScale(D, EXPLOSION.sfd, stacks, EXPLOSION.stackMul);
    detonate(game, owner, x, y, EXPLOSION.radiusU * U * s,
        EXPLOSION.damage * s * roomDamageScale(game), EXPLOSION.force * s, EXPLODE_OPTS);
    const copies = owner && owner.stats ? (owner.stats.cluster | 0) : 0;
    if (copies > 0) spawnBomblets(game, owner, x, y, copies, s);
}



function spawnBomb(game, P, owner, x, y, stuck, scale) {
    const m = claim(P.bombs);
    m.active = true;
    m.vx = 0;
    m.vy = 0;
    m.grav = 0;
    m.dmgMul = 1;
    m.target = stuck || null;
    m.ox = stuck ? x - stuck.x : 0;
    m.oy = stuck ? y - stuck.y : 0;
    m.x = x;
    m.y = y;
    m.t = BOMB_FUSE;
    m.fuse = BOMB_FUSE;
    m.waited = false;
    m.scale = scale;
    m.r = EXPLOSION.radiusU * U * scale;
    m.owner = owner || null;
    m.born = ++P.seq;
    game.events.emit('bombPlant', {
        x,
        y,
        fuse: m.fuse,
        owner: m.owner
    });
}

function spawnCloud(game, P, owner, x, y, scale) {
    const c = claim(P.clouds);
    c.active = true;
    c.x = x;
    c.y = y;
    c.t = 0;
    c.dur = CLOUD_LIFE;
    c.next = CLOUD_START;
    c.pulseNow = false;
    c.scale = scale;
    c.r = CLOUD_RADIUS_U * U * scale;
    c.owner = owner || null;
    c.born = ++P.seq;
    game.events.emit('cloudSpawn', {
        x,
        y,
        r: c.r,
        dur: c.dur,
        owner: c.owner
    });
}


export function spawnRing(game, owner, scale) {
    const P = getProjectiles(game);
    const r = claim(P.rings);
    r.active = true;
    r.x = owner.x;
    r.y = owner.y;
    r.t = 0;
    r.scale = scale;
    r.r = 0;
    r.owner = owner;
    r.hit = false;
    r.born = ++P.seq;
    game.events.emit('wave', {
        player: owner,
        r: RING_RADIUS_U * U * scale * ringCurve(RING_LIFE)
    });
}


export function ringCurve(t) {
    const k = clamp(t / RING_LIFE, 0, 1);
    return 0.74 * (1 - (1 - k) * (1 - k));
}






export function onImpact(game, b, x, y, stuck, nx, ny) {
    const owner = b.owner || null;
    const D = b.damage;
    const hasAny = b.explosive > 0 || b.timedDetonation > 0 || b.toxicCloud > 0 || b.demonic > 0;
    if (!hasAny) return;
    const cx = x + (nx || 0) * 2,
        cy = y + (ny || 0) * 2;
    if (b.explosive > 0) explodeAt(game, owner, cx, cy, D, b.explosive - 1);
    const P = getProjectiles(game);
    if (b.timedDetonation > 0) {
        spawnBomb(game, P, owner, cx, cy, stuck,
            effectScale(D, EXPLOSION.sfd, b.timedDetonation - 1, EXPLOSION.stackMul));
    }
    if (b.toxicCloud > 0) {
        spawnCloud(game, P, owner, cx, cy, effectScale(D, 0.5, b.toxicCloud - 1, 0.7));
    }
    if (b.demonic > 0) {
        detonate(game, owner, cx, cy, DEMONIC_SPLASH.radiusU * U,
            DEMONIC_SPLASH.damage * b.demonic * roomDamageScale(game),
            DEMONIC_SPLASH.force * b.demonic, SPLASH_OPTS);
    }
}



export function updateProjectiles(game) {
    const dt = game.time.dt;
    if (!(dt > 0)) return;
    const P0 = game.proj;
    if (!P0) return;
    const P = getProjectiles(game);
    const rdt = realDt(game);
    const players = game.players;
    let net;


    const bombs = P.bombs;
    for (let i = 0; i < bombs.length; i++) {
        const m = bombs[i];
        if (!m.active) continue;
        const tg = m.target;
        if (tg) {
            if (!targetable(tg)) {
                m.active = false;
                continue;
            }
            m.x = tg.x + m.ox;
            m.y = tg.y + m.oy;
        } else if (m.grav > 0) {
            m.vy += m.grav * dt;
            m.x += m.vx * dt;
            m.y += m.vy * dt;
        }
        if (m.t > 0) {
            m.t -= rdt;
            if (m.t > 1e-9) continue;
            m.t = 0;
        }
        if (!m.waited) {
            m.waited = true;
            continue;
        }
        m.active = false;
        const s = m.scale;
        const dm = m.dmgMul > 0 ? m.dmgMul : 1;
        detonate(game, m.owner, m.x, m.y, m.r, EXPLOSION.damage * s * dm * roomDamageScale(game),
            EXPLOSION.force * s * dm, EXPLODE_OPTS);
    }


    const clouds = P.clouds;
    for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        if (!c.active) continue;
        c.t += dt;
        if (c.t >= c.dur) {
            c.active = false;
            continue;
        }
        if (c.pulseNow) {
            c.pulseNow = false;
            c.next = CLOUD_EVERY;
            if (net === undefined) net = onlineNet(game);
            pulseCloud(game, net, c, players);
            continue;
        }
        c.next -= dt;
        if (c.next <= 0) c.pulseNow = true;
    }


    const rings = P.rings;
    for (let i = 0; i < rings.length; i++) {
        const r = rings[i];
        if (!r.active) continue;
        r.t += dt;
        if (r.t >= RING_LIFE) {
            r.active = false;
            continue;
        }
        r.r = RING_RADIUS_U * U * r.scale * ringCurve(r.t);
        if (r.hit) continue;
        const tg = closestPlayer(game, r.x, r.y, r.owner, true);
        if (!tg) continue;
        const d = Math.hypot(tg.x - r.x, tg.y - r.y);
        if (Math.abs(d - r.r) > RING_BAND_U * U) continue;
        r.hit = true;
        if (net === undefined) net = onlineNet(game);
        const h = blankHit(AREA_HIT);
        h.damage = RING_DAMAGE * r.scale * roomDamageScale(game);
        h.force = RING_FORCE * r.scale;
        h.dirX = d > 1e-4 ? (tg.x - r.x) / d : 0;
        h.dirY = d > 1e-4 ? (tg.y - r.y) / d : -1;
        h.x = tg.x;
        h.y = tg.y;
        h.kind = 'radiance';
        emitHit(game, net, r.owner, tg, h);
    }


    const fx = P.fx;
    for (let i = 0; i < fx.length; i++) {
        const f = fx[i];
        if (!f.active) continue;
        f.t += dt;
        if (f.t >= FX_LIFE) f.active = false;
    }
}

function pulseCloud(game, net, c, players) {
    const dmg = CLOUD_DAMAGE * c.scale * roomDamageScale(game);
    for (let j = 0; j < players.length; j++) {
        const p = players[j];
        if (!targetable(p)) continue;
        const d = Math.hypot(p.x - c.x, p.y - c.y) - (p.radius || 0);
        if (d > c.r) continue;
        if (p.cloudImmT > 0 && !(dmg > (p.cloudImmDmg || 0))) continue;
        if (isBlocking(p)) continue;
        p.cloudImmT = CLOUD_IMMUNE;
        p.cloudImmDmg = dmg;
        const h = blankHit(AREA_HIT);
        h.damage = dmg;
        h.slowFast = CLOUD_SLOW;
        h.dirX = 0;
        h.dirY = -1;
        h.x = c.x;
        h.y = c.y;
        h.kind = 'cloud';
        emitHit(game, net, c.owner, p, h);
    }
}




export function bulletIsLocallySteered(game, b) {
    const n = onlineNet(game);
    return !n || (!!b.owner && b.owner.index === n.slot);
}


export function turnToward(b, want, maxTurn, sp) {
    const cur = Math.atan2(b.vy, b.vx);
    let dA = want - cur;
    while (dA > Math.PI) dA -= Math.PI * 2;
    while (dA < -Math.PI) dA += Math.PI * 2;
    const a = cur + clamp(dA, -maxTurn, maxTurn);
    b.vx = Math.cos(a) * sp;
    b.vy = Math.sin(a) * sp;
}
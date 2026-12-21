/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



import {
    clamp
} from '../shared.js';

export const U = 54;


export const BASE_DAMAGE = 55;
export const BASE_COOLDOWN = 0.3;
export const BASE_RELOAD = 2.0;
export const BASE_BLOCK_COOLDOWN = 4;
export const BASE_AMMO = 3;
export const AUTOFIRE_BELOW = 0.3;


export const BASE_SPEED_U = 50;
export const BULLET_GRAVITY_U = 100;
export const LAUNCH_KICK_U = 5;
export const BULLET_LIFETIME = 15;
export const SELF_HIT_DELAY = 0.3;
export const PLAYER_HIT_BOUNCE_COST = 10;
export const AIM_NUDGE = 0.13;
export const DRAG_MIN_SPEED_U = 2;
export const DRAG_DT_CAP = 0.02;
const DRAG_REF_DT = 1 / 60;







export function dragKeep(drag, t) {
    const f = 1 - drag * DRAG_REF_DT;
    return f <= 0 ? 0 : Math.pow(f, t / DRAG_REF_DT);
}






export const KB_FORCE = 1750;
export const MIN_MASS = 100;


export function bodyScale(maxHp) {
    return 1.2 * Math.pow(Math.max(1, maxHp) / 100 * 1.2, 0.2);
}
export const BASE_BODY_SCALE = bodyScale(100);


export function bodyMass(maxHp) {
    return 100 * Math.pow(Math.max(1, maxHp) / 100 * 1.2, 0.8);
}


export function knockbackForce(damage, kbMul) {
    const d = (damage > 0 ? damage : 0) / BASE_DAMAGE;
    return KB_FORCE * (kbMul > 0 ? kbMul : 0) * d * d;
}














export const KB_MAX_SPEED = 3500;









export function pushPlayer(p, dvx, dvy) {
    const vx0 = p.vx || 0,
        vy0 = p.vy || 0;
    let vx = vx0 + dvx,
        vy = vy0 + dvy;
    const lim = Math.max(KB_MAX_SPEED, Math.hypot(vx0, vy0));
    const sp = Math.hypot(vx, vy);
    if (sp > lim) {
        const k = lim / sp;
        vx *= k;
        vy *= k;
    }
    p.vx = vx;
    p.vy = vy;
    return Math.hypot(vx - vx0, vy - vy0);
}


export function impulseToPx(force, mass) {
    return (force / Math.max(mass || 0, MIN_MASS)) * U;
}


export function hitRadiusPx(damage, sizeAddU) {
    const d = damage > 0 ? damage : 0;
    return (Math.pow(d, 0.85) / 400 + 0.3 + (sizeAddU || 0)) * U;
}



export function effectScale(damage, sfd, stacks, stackMul, prefab = 1) {
    const d = (damage > 0 ? damage : 0) / BASE_DAMAGE;
    return prefab * (1 - sfd + sfd * d) * (1 + Math.max(0, stacks) * stackMul);
}



export const EXPLOSION = {
    damage: 30,
    radiusU: 4,
    force: 1800,
    sfd: 0.5,
    stackMul: 0.7
};
export const DEMONIC_SPLASH = {
    damage: 2,
    radiusU: 4,
    force: 400
};


export const SLOW_NORMAL_DECAY = 0.3;
export const SLOW_NORMAL_MAX = 10;
export const SLOW_FAST_DECAY = 2;
export const SLOW_FAST_MAX = 1;
export const SLOW_CAP = 0.9;




export function realDt(game) {
    const t = game.time;
    return t && typeof t.realDt === 'number' ? t.realDt : (t ? t.dt : 0);
}



export function segHitsBox(ax, ay, bx, by, s) {
    const dx = bx - ax,
        dy = by - ay;
    let t0 = 0,
        t1 = 1;
    if (Math.abs(dx) < 1e-9) {
        if (ax < s.x || ax > s.x + s.w) return false;
    } else {
        let a = (s.x - ax) / dx,
            b = (s.x + s.w - ax) / dx;
        if (a > b) {
            const t = a;
            a = b;
            b = t;
        }
        if (a > t0) t0 = a;
        if (b < t1) t1 = b;
        if (t0 > t1) return false;
    }
    if (Math.abs(dy) < 1e-9) {
        if (ay < s.y || ay > s.y + s.h) return false;
    } else {
        let a = (s.y - ay) / dy,
            b = (s.y + s.h - ay) / dy;
        if (a > b) {
            const t = a;
            a = b;
            b = t;
        }
        if (a > t0) t0 = a;
        if (b < t1) t1 = b;
        if (t0 > t1) return false;
    }
    return true;
}


export function losClear(game, ax, ay, bx, by) {
    const slabs = game.map && game.map.slabs;
    if (!slabs) return true;
    for (let i = 0; i < slabs.length; i++) {
        if (segHitsBox(ax, ay, bx, by, slabs[i])) return false;
    }
    return true;
}




export const targetable = (p) => !!p && !p.dead && !p.hidden && !p.tutGhost;



export function closestPlayer(game, x, y, exclude, needVision) {
    const players = game.players;
    if (!players) return null;
    let best = null,
        bestD = Infinity;
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!targetable(p) || p === exclude) continue;
        const dx = p.x - x,
            dy = p.y - y;
        const d = dx * dx + dy * dy;
        if (d >= bestD) continue;
        if (needVision && !losClear(game, x, y, p.x, p.y)) continue;
        bestD = d;
        best = p;
    }
    return best;
}


export const isBlocking = (p) => !!(p && p.block && p.block.active);


export function ownsPlayer(game, p) {
    const n = game.online && game.net && game.net.playing ? game.net : null;
    return !n || (!!p && p.index === n.slot);
}

export {
    clamp
};
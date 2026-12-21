/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























































import {
    emitHit,
    onlineNet
} from './projectile.js';
import {
    targetable,
    losClear,
    ownsPlayer,
    hitRadiusPx,
    knockbackForce
} from './rounds.js';

export const KINETIC_MAX = 3;
export const PANIC_FLASH = 0.6;
export const ROCKET_REF = 0.5;
export const ROCKET_MIN = 0.1;
export const TESLA_R = 80;
export const TESLA_MAX = 10;
export const TESLA_CD = 0.5;
export const TURRET_RANGE = 560;
export const TURRET_DMG = 6;
export const TURRET_CD = 1;
export const TURRET_AIM = 0.45;
export const TURRET_SPEED = 2000;
export const TURRET_LIFE = 0.9;
const TURRET_GRAV = 0.25;








export function foes(game, a, b) {
    if (!a || !b || a === b) return false;
    const net = game && game.net;
    const meta = game && game.online && net && net.matchMeta;
    if (!meta || meta.mode !== 'teams') return true;
    const team = (p) => {
        const mem = net.members ? net.members.find((x) => (x.slot | 0) === (p.index | 0)) : null;
        return mem ? (mem.team | 0) : (p.team | 0);
    };
    return team(a) !== team(b);
}


export function resetGadgets(p) {
    p.kinCharge = 0;
    p.panicUsed = false;
    p.panicT = 0;
    p.turCd = 0;
    p.turAimT = 0;
    p.turTarget = -1;
    p.turFireT = 0;
    if (p.zapCd) p.zapCd.fill(0);
}


export function tickGadgets(p, game, dt) {
    if (p.panicT > 0) p.panicT = Math.max(0, p.panicT - dt);
    if (p.turFireT > 0) p.turFireT = Math.max(0, p.turFireT - dt);
    const z = p.zapCd;
    if (z)
        for (let i = 0; i < z.length; i++)
            if (z[i] > 0) z[i] = Math.max(0, z[i] - dt);
    const s = p.stats;
    if (s && s.turret > 0) updateTurret(p, game, dt);
}




export function kineticBlock(p, game) {
    const s = p.stats;
    if (!s || !(s.kinetic > 0)) return;
    const n = Math.min(KINETIC_MAX, (p.kinCharge | 0) + 1);
    if (n === (p.kinCharge | 0)) return;
    p.kinCharge = n;
    game.events.emit('kineticCharge', {
        player: p,
        n
    });
}


export function takeKinetic(p) {
    const s = p.stats;
    const n = s && s.kinetic > 0 ? Math.min(KINETIC_MAX, p.kinCharge | 0) : 0;
    p.kinCharge = 0;
    return n;
}


export function kineticMul(p, kc) {
    const s = p.stats;
    const n = Math.min(KINETIC_MAX, Math.max(0, kc | 0));
    return n > 0 && s && s.kinetic > 0 ? 1 + s.kinetic * n : 1;
}




export function panicCheck(p, game) {
    const s = p.stats;
    if (!s || !(s.panicBlock > 0) || p.panicUsed || p.dead || p.hidden) return;
    const b = p.block;
    if (!b || b.active || b.raiseNext || !(b.cooldownT > 0)) return;
    const max = p.maxHp || s.maxHp || 100;
    if (!(p.hp > 0) || p.hp >= s.panicBlock * max) return;
    p.panicUsed = true;
    p.panicT = PANIC_FLASH;
    b.cooldownT = 0;
    game.events.emit('panic', {
        player: p
    });
}




export function rocketKick(p) {
    const s = p.stats;
    if (!s || !(s.airKick > 0) || p.grounded) return 0;
    const k = Math.min(1, Math.max(ROCKET_MIN, (s.shotCooldown || 0) / ROCKET_REF));
    return s.airKick * k;
}





export function applyRocket(p, game) {
    const k = rocketKick(p);
    if (!(k > 0)) return 0;
    const m = Math.hypot(p.aimX, p.aimY);
    if (!(m > 1e-4)) return 0;
    p.vx -= (p.aimX / m) * k;
    p.vy -= (p.aimY / m) * k;
    game.events.emit('rocket', {
        player: p,
        dirX: p.aimX / m,
        dirY: p.aimY / m
    });
    return k;
}


export function rocketFx(p, game) {
    if (!(rocketKick(p) > 0)) return;
    const m = Math.hypot(p.aimX, p.aimY);
    if (m > 1e-4) game.events.emit('rocket', {
        player: p,
        dirX: p.aimX / m,
        dirY: p.aimY / m
    });
}



const ZAP = {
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
    kind: 'tesla',
    vs: true,
};

function zapReady(owner, q) {
    const z = owner.zapCd || (owner.zapCd = [0, 0, 0, 0, 0, 0, 0, 0]);
    return !(z[q.index & 7] > 0);
}


function zap(game, b, q, x, y) {
    const owner = b.owner;
    b.zapMask |= 1 << (q.index & 7);
    if (!zapReady(owner, q)) return;
    owner.zapCd[q.index & 7] = TESLA_CD;
    const dmg = Math.min(TESLA_MAX, Math.max(0, b.damage * b.tesla));
    if (!(dmg > 0)) return;
    game.events.emit('teslaZap', {
        player: owner,
        target: q,
        x,
        y
    });
    if (q.invulnT > 0) return;
    let dx = q.x - x,
        dy = q.y - y;
    const d = Math.hypot(dx, dy);
    if (d > 1e-6) {
        dx /= d;
        dy /= d;
    } else {
        dx = 0;
        dy = -1;
    }
    ZAP.damage = dmg;
    ZAP.dirX = dx;
    ZAP.dirY = dy;
    ZAP.x = q.x - dx * (q.radius || 0);
    ZAP.y = q.y - dy * (q.radius || 0);
    emitHit(game, onlineNet(game), owner, q, ZAP);
}


function gapTo(q, x, y) {
    return Math.hypot(q.x - x, q.y - y) - (q.hitRadius || q.radius || 0);
}






export function teslaFlyby(game, b) {
    const players = game.players;
    for (let i = 0; i < players.length; i++) {
        const q = players[i];
        if (q === b.owner || !targetable(q) || (b.zapMask & (1 << (q.index & 7)))) continue;
        if (!foes(game, b.owner, q)) continue;
        const ex = b.x - b.px,
            ey = b.y - b.py;
        const L2 = ex * ex + ey * ey;
        let t = L2 > 1e-9 ? ((q.x - b.px) * ex + (q.y - b.py) * ey) / L2 : 1;
        t = t < 0 ? 0 : (t > 1 ? 1 : t);
        const cx = b.px + ex * t,
            cy = b.py + ey * t;
        if (gapTo(q, cx, cy) - b.hitR > TESLA_R) continue;
        if ((q.x - b.x) * b.vx + (q.y - b.y) * b.vy >= 0) continue;
        zap(game, b, q, cx, cy);
    }
}






export function teslaLand(game, b, x, y, hit) {
    if (hit) b.zapMask |= 1 << (hit.index & 7);
    const players = game.players;
    for (let i = 0; i < players.length; i++) {
        const q = players[i];
        if (q === b.owner || q === hit || !targetable(q) || (b.zapMask & (1 << (q.index & 7)))) continue;
        if (!foes(game, b.owner, q)) continue;
        if (gapTo(q, x, y) - b.hitR > TESLA_R) continue;
        if (!losClear(game, x, y, q.x, q.y)) continue;
        zap(game, b, q, x, y);
    }
}




export function turretMount(p) {
    const r = p.radius || 54;
    const side = (p.aimX || p.facing || 1) >= 0 ? 1 : -1;
    return {
        x: p.x - side * r * 0.62,
        y: p.y - r * 0.92
    };
}


export function turretTarget(game, p, mx, my) {
    const players = game.players || [];
    let best = null,
        bestD = TURRET_RANGE * TURRET_RANGE;
    for (let i = 0; i < players.length; i++) {
        const q = players[i];
        if (q === p || !targetable(q) || !foes(game, p, q)) continue;
        const dx = q.x - mx,
            dy = q.y - my;
        const d = dx * dx + dy * dy;
        if (d >= bestD) continue;
        if (!losClear(game, mx, my, q.x, q.y)) continue;
        best = q;
        bestD = d;
    }
    return best;
}

function updateTurret(p, game, dt) {
    if (p.turCd > 0) p.turCd = Math.max(0, p.turCd - dt);
    if (p.dead || p.hidden || !ownsPlayer(game, p)) return;
    const m = turretMount(p);
    const q = turretTarget(game, p, m.x, m.y);
    if (!q) {
        p.turTarget = -1;
        p.turAimT = 0;
        return;
    }
    if (p.turTarget !== q.index) {
        p.turTarget = q.index;
        p.turAimT = 0;
    }
    p.turAimT += dt;
    if (p.turAimT < TURRET_AIM || p.turCd > 0) return;

    const d0 = Math.hypot(q.x - m.x, q.y - m.y);
    const lead = (d0 / TURRET_SPEED) * 0.5;
    let dx = q.x + (q.vx || 0) * lead - m.x,
        dy = q.y + (q.vy || 0) * lead - m.y;
    const d = Math.hypot(dx, dy);
    if (!(d > 1e-4)) return;
    dx /= d;
    dy /= d;
    p.turCd = TURRET_CD;
    spawnTurretRound(game, p, m.x, m.y, dx, dy);
    const net = onlineNet(game);
    if (net && p.index === net.slot) {
        net.send({
            k: 'tur',
            x: Math.round(m.x * 10) / 10,
            y: Math.round(m.y * 10) / 10,
            dx: Math.round(dx * 1000) / 1000,
            dy: Math.round(dy * 1000) / 1000,
        });
    }
}





export function spawnTurretRound(game, p, x, y, dx, dy) {
    if (!game.bullets || !p) return null;
    const m = Math.hypot(dx, dy);
    if (!(m > 1e-4) || !Number.isFinite(x) || !Number.isFinite(y)) return null;
    dx /= m;
    dy /= m;
    const hitR = hitRadiusPx(TURRET_DMG, 0);
    const grav = (p.stats && p.stats.bulletGravity > 0 ? p.stats.bulletGravity / (p.stats.gravityMul || 1) : 5400) * TURRET_GRAV;
    const b = {
        x,
        y,
        px: x,
        py: y,
        vx: dx * TURRET_SPEED,
        vy: dy * TURRET_SPEED,
        owner: p,
        damage: TURRET_DMG,
        size: hitR,
        hitR,
        baseR: hitR,
        sizeAdd: 0,
        force: knockbackForce(TURRET_DMG, 1),
        launch: TURRET_SPEED,
        life: TURRET_LIFE,
        age: 0,
        traveled: 0,
        sinceTurn: 0,
        sim: 1,
        grav,
        drag: 0,
        dragMin: 0,
        bounces: 0,
        edgeBounce: false,
        bdm: 1,
        bsm: 1,
        targetBounce: 0,
        freezeT: 0,
        freezeTarget: null,
        homing: 0,
        smartSeeker: 0,
        sneaky: 0,
        remote: 0,
        remoteLock: 0,
        grow: 0,
        growLeft: 0,
        drill: 0,
        inWall: false,
        drillSpent: false,
        wallSpeed: 0,
        slow: 0,
        poison: 0,
        rapidSpread: 0,
        parasite: 0,
        dazzle: 0,
        thruster: 0,
        explosive: 0,
        timedDetonation: 0,
        toxicCloud: 0,
        demonic: 0,
        stealth: 0,
        tracer: false,
        farDist: 0,
        farMul: 1,
        nearDist: 0,
        nearMul: 1,
        lucky: false,
        hot: false,
        kc: 0,
        tesla: 0,
        zapMask: 0,
        turret: true,
        ignoreP: p,
        lockN: 0,
        tbLocked: false,
        dead: false,
    };
    game.bullets.push(b);
    p.turFireT = 0.18;
    p.turAng = Math.atan2(dy, dx);
    game.events.emit('turretShot', {
        player: p,
        x,
        y,
        dirX: dx,
        dirY: dy
    });
    return b;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




































import {
    clamp
} from '../shared.js';
import {
    absorb,
    resolveDeath
} from '../combat/status.js';
import {
    baseStats
} from '../combat/stats.js';
import {
    normalizeSweep,
    sweepLaser
} from './mechanics/laser.js';


const BASE_HP = baseStats().maxHp;
export const LASER_KILL_TIME = 0.9;

export const LASER_DPS = BASE_HP / LASER_KILL_TIME;
const PAD_MIN_STRENGTH = 300;



const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);

export function normalizeMechanics(def) {
    const d = def || {};
    return {
        bouncePads: (d.bouncePads || []).map((b) => ({
            x: num(b.x, 0),
            y: num(b.y, 0),
            w: num(b.w, 120),
            h: num(b.h, 24),
            strength: Math.max(PAD_MIN_STRENGTH, num(b.strength, 1300)),
            keepVx: clamp(num(b.keepVx, 1), 0, 2),
            pushVx: num(b.pushVx, 0),
            color: typeof b.color === 'string' ? b.color : '#8dffb4',
            draw: b.draw !== false,
        })),
        movers: (d.movers || []).filter((m) => m && Array.isArray(m.path) && m.path.length >= 1)
            .map((m) => {
                const path = m.path.map((q) => ({
                    x: num(q.x, 0),
                    y: num(q.y, 0)
                }));
                const mode = m.mode === 'loop' ? 'loop' : 'ping';

                const segs = mode === 'loop' ? path.length : path.length - 1;
                const cum = [0];
                for (let i = 0; i < segs; i++) {
                    const a = path[i],
                        b = path[(i + 1) % path.length];
                    cum.push(cum[i] + Math.hypot(b.x - a.x, b.y - a.y));
                }
                return {
                    w: num(m.w, 200),
                    h: num(m.h, 32),
                    path,
                    mode,
                    cum,
                    len: cum[cum.length - 1],
                    period: Math.max(0.5, num(m.period, 6)),
                    hold: Math.max(0, num(m.hold, 0)),
                    offset: num(m.offset, 0),
                    rail: m.rail !== false,
                    color: typeof m.color === 'string' ? m.color : '#9fb4ff',
                };
            }),
        panels: (d.panels || []).map((p) => {
            const on = Math.max(0, num(p.on, 3));
            const off = Math.max(0, num(p.off, 2));
            return {
                x: num(p.x, 0),
                y: num(p.y, 0),
                w: num(p.w, 200),
                h: num(p.h, 32),
                on,
                off,
                period: on + off,
                warn: clamp(num(p.warn, 0.6), 0, Math.min(on || Infinity, off || Infinity)),
                offset: num(p.offset, 0),
                color: typeof p.color === 'string' ? p.color : '#4df3ff',
                draw: p.draw !== false,
            };
        }),
        lasers: (d.lasers || []).map((l) => {
            const off = Math.max(0, num(l.off, 2));
            const warn = Math.max(0, num(l.warn, 0.9));
            const on = Math.max(0, num(l.on, 1.5));
            return {
                x1: num(l.x1, 0),
                y1: num(l.y1, 0),
                x2: num(l.x2, 0),
                y2: num(l.y2, 0),
                off,
                warn,
                on,
                period: off + warn + on,
                offset: num(l.offset, 0),
                width: Math.max(2, num(l.width, 16)),
                dps: num(l.dps, LASER_DPS),
                color: typeof l.color === 'string' ? l.color : '#ff3355',
                emitters: l.emitters !== false,
                draw: l.draw !== false,
                sweep: normalizeSweep(l),
            };
        }),
    };
}



const wrap = (t, period) => (period > 0 ? ((t % period) + period) % period : 0);


export function moverPosAt(m, t, out) {
    const path = m.path;
    if (path.length === 1 || m.len <= 0) {
        out.x = path[0].x;
        out.y = path[0].y;
        return out;
    }
    const T = m.period;
    const lt = wrap(t + m.offset, T);
    let dist;
    if (m.mode === 'loop') {

        const move = Math.max(1e-6, T - m.hold);
        dist = lt < m.hold ? 0 : ((lt - m.hold) / move) * m.len;
    } else {

        const hold = Math.min(m.hold, T * 0.45);
        const leg = Math.max(1e-6, T * 0.5 - hold);
        let u;
        if (lt < hold) u = 0;
        else if (lt < hold + leg) u = (lt - hold) / leg;
        else if (lt < 2 * hold + leg) u = 1;
        else u = 1 - (lt - 2 * hold - leg) / leg;
        u = clamp(u, 0, 1);
        u = u * u * (3 - 2 * u);
        dist = u * m.len;
    }
    const cum = m.cum;
    let i = 0;
    while (i < cum.length - 2 && dist > cum[i + 1]) i++;
    const a = path[i],
        b = path[(i + 1) % path.length];
    const segLen = cum[i + 1] - cum[i];
    const k = segLen > 0 ? clamp((dist - cum[i]) / segLen, 0, 1) : 0;
    out.x = a.x + (b.x - a.x) * k;
    out.y = a.y + (b.y - a.y) * k;
    return out;
}


export function panelSolidAt(pn, t) {
    if (pn.period <= 0) return true;
    return wrap(t + pn.offset, pn.period) < pn.on;
}





export function panelWarnAt(pn, t) {
    if (pn.period <= 0 || pn.warn <= 0 || pn.on <= 0 || pn.off <= 0) return 0;
    const lt = wrap(t + pn.offset, pn.period);
    if (lt < pn.on) return lt >= pn.on - pn.warn ? (lt - (pn.on - pn.warn)) / pn.warn || 1e-6 : 0;
    return lt >= pn.period - pn.warn ? -((lt - (pn.period - pn.warn)) / pn.warn || 1e-6) : 0;
}


export function laserPhaseAt(l, t) {
    if (l.period <= 0) return 2;
    const lt = wrap(t + l.offset, l.period);
    if (lt < l.off) return 0;
    if (lt < l.off + l.warn) return 1;
    return 2;
}


export function laserPhaseK(l, t) {
    if (l.period <= 0) return 1;
    const lt = wrap(t + l.offset, l.period);
    if (lt < l.off) return l.off > 0 ? lt / l.off : 1;
    if (lt < l.off + l.warn) return l.warn > 0 ? (lt - l.off) / l.warn : 1;
    return l.on > 0 ? (lt - l.off - l.warn) / l.on : 1;
}


export function laserDist2(l, px, py) {
    const dx = l.x2 - l.x1,
        dy = l.y2 - l.y1;
    const L2 = dx * dx + dy * dy;
    let k = L2 > 0 ? ((px - l.x1) * dx + (py - l.y1) * dy) / L2 : 0;
    k = clamp(k, 0, 1);
    const qx = l.x1 + dx * k - px,
        qy = l.y1 + dy * k - py;
    return qx * qx + qy * qy;
}








export function installMechanics(map, norm, staticCount) {
    map.staticSlabCount = staticCount;
    map.bouncePads = norm.bouncePads.map((b) => ({ ...b,
        bounceT: 0
    }));
    map.movers = norm.movers.map((m, i) => {
        const slab = map.slabs[staticCount + i];
        slab.mover = true;
        return { ...m,
            slab,
            x: slab.x,
            y: slab.y,
            vx: 0,
            vy: 0
        };
    });
    const base = staticCount + map.movers.length;
    map.panels = norm.panels.map((p, i) => {
        const slab = map.slabs[base + i];
        slab.panel = true;
        return { ...p,
            slab,
            solid: true,
            warnK: 0
        };
    });
    map.lasers = norm.lasers.map((l) => ({ ...l,
        phase: 0,
        k: 0,
        touching: 0
    }));
    map.hasTimedMechanics = !!(map.movers.length || map.panels.length || map.lasers.length);
    applyMechanicsAt(map, 0);
    return map;
}

const _pos = {
    x: 0,
    y: 0
};


export function applyMechanicsAt(map, t) {
    if (!map || !map.movers) return;
    for (let i = 0; i < map.movers.length; i++) {
        const m = map.movers[i];
        moverPosAt(m, t, _pos);
        m.x = m.slab.x = _pos.x;
        m.y = m.slab.y = _pos.y;
        m.vx = m.vy = m.slab.vx = m.slab.vy = 0;
    }
    for (let i = 0; i < map.panels.length; i++) {
        const pn = map.panels[i];
        pn.solid = panelSolidAt(pn, t);
        pn.warnK = panelWarnAt(pn, t);
    }
    rebuildPanelSlabs(map);
    for (let i = 0; i < map.lasers.length; i++) {
        const l = map.lasers[i];
        sweepLaser(l, t);
        l.phase = laserPhaseAt(l, t);
        l.k = laserPhaseK(l, t);
        l.touching = 0;
    }
}

function rebuildPanelSlabs(map) {
    if (!map.panels.length) return;
    const slabs = map.slabs;
    slabs.length = map.staticSlabCount + map.movers.length;
    const landed = !map.transition || map.transition.done;
    for (let i = 0; i < map.panels.length; i++) {
        const pn = map.panels[i];
        if (!pn.solid) continue;
        if (landed) {
            pn.slab.ox = 0;
            pn.slab.oy = 0;
        }
        slabs.push(pn.slab);
    }
}



const onlineNet = (game) => (game.online && game.net && game.net.playing) ? game.net : null;


function ridesOn(p, s) {
    if (!p.grounded) return false;
    const r = p.radius || 54;
    const cx = clamp(p.x, s.x, s.x + s.w);
    const ox = p.x - cx,
        oy = p.y - s.y;
    if (oy >= 0) return false;
    const d = Math.hypot(ox, oy);
    return d < r + 6 && oy / (d || 1) < -0.5;
}

export function updateMechanics(game, t, dt) {
    const map = game.map;
    if (!map || !map.movers) return;
    const players = game.players || [];


    for (let i = 0; i < map.movers.length; i++) {
        const m = map.movers[i];
        const s = m.slab;
        moverPosAt(m, t, _pos);
        const dx = _pos.x - s.x,
            dy = _pos.y - s.y;
        if (dx !== 0 || dy !== 0) {
            for (let j = 0; j < players.length; j++) {
                const p = players[j];
                if (!p || p.dead || !ridesOn(p, s)) continue;
                p.x += dx;
                p.y += dy;
            }
        }
        s.x = m.x = _pos.x;
        s.y = m.y = _pos.y;
        s.vx = m.vx = dx / dt;
        s.vy = m.vy = dy / dt;
    }


    let changed = false;
    for (let i = 0; i < map.panels.length; i++) {
        const pn = map.panels[i];
        const solid = panelSolidAt(pn, t);
        if (solid !== pn.solid) {
            pn.solid = solid;
            changed = true;
        }
        pn.warnK = panelWarnAt(pn, t);
    }
    if (changed) rebuildPanelSlabs(map);


    const pads = map.bouncePads;
    for (let i = 0; i < pads.length; i++) {
        const b = pads[i];
        if (b.bounceT > 0) b.bounceT = Math.max(0, b.bounceT - dt);
        for (let j = 0; j < players.length; j++) {
            const p = players[j];
            if (!p || p.dead || p.vy < -1) continue;
            const r = p.radius || 54;
            if (p.y > b.y + b.h) continue;
            const cx = clamp(p.x, b.x, b.x + b.w);
            const cy = clamp(p.y, b.y, b.y + b.h);
            const ox = p.x - cx,
                oy = p.y - cy;
            if (ox * ox + oy * oy >= r * r) continue;
            p.vy = -b.strength;
            p.vx = p.vx * b.keepVx + b.pushVx;
            p.sinceGrounded = 0;
            p.jumpHoldT = 0;
            p.grounded = false;
            p.jumpsLeft = 1;
            b.bounceT = 0.25;
            if (game.events) game.events.emit('bounce', {
                player: p,
                pad: i,
                x: p.x,
                y: b.y
            });
        }
    }


    for (let j = 0; j < players.length; j++)
        if (players[j]) players[j].inLaser = false;
    if (!map.lasers.length) return;
    const net = onlineNet(game);
    for (let i = 0; i < map.lasers.length; i++) {
        const l = map.lasers[i];
        sweepLaser(l, t);
        l.phase = laserPhaseAt(l, t);
        l.k = laserPhaseK(l, t);
        l.touching = 0;
        if (l.phase !== 2) continue;
        const half = l.width * 0.5;
        for (let j = 0; j < players.length; j++) {
            const p = players[j];
            if (!p || p.dead) continue;
            const rr = (p.radius || 54) + half;
            if (laserDist2(l, p.x, p.y) >= rr * rr) continue;
            l.touching++;
            p.inLaser = true;
            if (net && p.index !== net.slot) continue;
            absorb(p, l.dps * dt);
            if (p.hp <= 0 && !p.dead) resolveDeath(game, p, null, 'laser', 0, 0, 0, -0.6);
        }
    }
}





export function drawMechanics(ctx, game) {
    const map = game.map;
    if (!map || !map.movers) return;
    const now = (game.time && game.time.elapsed) || 0;


    for (let i = 0; i < map.movers.length; i++) {
        const m = map.movers[i];
        if (!m.rail || m.path.length < 2) continue;
        const hx = m.w * 0.5,
            hy = m.h * 0.5;
        ctx.globalAlpha = 0.22;
        ctx.strokeStyle = m.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(m.path[0].x + hx, m.path[0].y + hy);
        for (let k = 1; k < m.path.length; k++) ctx.lineTo(m.path[k].x + hx, m.path[k].y + hy);
        if (m.mode === 'loop') ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = m.color;
        for (let k = 0; k < m.path.length; k++) {
            ctx.fillRect(m.path[k].x + hx - 6, m.path[k].y + hy - 6, 12, 12);
        }
    }


    for (let i = 0; i < map.panels.length; i++) {
        const pn = map.panels[i];
        if (!pn.draw) continue;
        const s = pn.slab;
        const x = s.x + (s.ox || 0),
            y = s.y + (s.oy || 0);
        ctx.strokeStyle = pn.color;
        ctx.fillStyle = pn.color;
        if (pn.solid) {
            s.alpha = 1;
            if (pn.warnK > 0) {

                const hz = 6 + pn.warnK * 14;
                const blink = Math.sin(now * hz * 6.283) > 0;
                s.alpha = blink ? 1 : 0.45;
                ctx.globalAlpha = blink ? 0.9 : 0.35;
                ctx.lineWidth = 5;
                ctx.strokeRect(x - 3, y - 3, s.w + 6, s.h + 6);
            } else {
                ctx.globalAlpha = 0.5;
                ctx.fillRect(x, y, s.w, 4);
            }
        } else {

            const k = pn.warnK < 0 ? -pn.warnK : 0;
            ctx.globalAlpha = 0.16 + k * 0.5;
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, s.w, s.h);
            if (k > 0) {
                ctx.globalAlpha = 0.12 + 0.25 * k * (Math.sin(now * 40) > 0 ? 1 : 0.5);
                ctx.fillRect(x, y, s.w * k, s.h);
            }
        }
    }


    for (let i = 0; i < map.bouncePads.length; i++) {
        const b = map.bouncePads[i];
        if (!b.draw) continue;
        const squash = b.bounceT > 0 ? b.bounceT / 0.25 : 0;
        ctx.fillStyle = b.color;
        ctx.globalAlpha = 0.85;
        const h = Math.max(6, b.h * (1 - 0.5 * squash));
        ctx.fillRect(b.x, b.y + (b.h - h), b.w, h);

        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(now * 5 + i);
        const cx = b.x + b.w * 0.5;
        for (let k = 0; k < 2; k++) {
            const cy = b.y - 18 - k * 22 - ((now * 30) % 22);
            ctx.beginPath();
            ctx.moveTo(cx - 16, cy + 10);
            ctx.lineTo(cx, cy);
            ctx.lineTo(cx + 16, cy + 10);
            ctx.lineWidth = 4;
            ctx.strokeStyle = b.color;
            ctx.stroke();
        }
    }


    for (let i = 0; i < map.lasers.length; i++) {
        const l = map.lasers[i];
        if (!l.draw) continue;
        drawLaser(ctx, l, now);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}






export function drawLaser(ctx, l, now) {
    const {
        x1,
        y1,
        x2,
        y2,
        width
    } = l;
    ctx.globalCompositeOperation = 'source-over';
    if (l.emitters) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#23232b';
        ctx.fillRect(x1 - 14, y1 - 14, 28, 28);
        ctx.fillRect(x2 - 14, y2 - 14, 28, 28);
        ctx.fillStyle = l.color;
        ctx.globalAlpha = l.phase === 0 ? 0.35 : 1;
        ctx.fillRect(x1 - 6, y1 - 6, 12, 12);
        ctx.fillRect(x2 - 6, y2 - 6, 12, 12);
    }
    ctx.strokeStyle = l.color;
    ctx.lineCap = 'round';
    if (l.phase === 0) {
        ctx.globalAlpha = 0.1;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    } else if (l.phase === 1) {

        const hz = 5 + l.k * 18;
        const blink = Math.sin(now * hz * 6.283) > -0.2;
        ctx.globalAlpha = (0.25 + 0.6 * l.k) * (blink ? 1 : 0.35);
        ctx.lineWidth = 2 + l.k * 4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        if (l.emitters) {
            ctx.globalAlpha = 0.5 * l.k;
            ctx.fillStyle = l.color;
            const r = 10 + l.k * 14;
            ctx.fillRect(x1 - r, y1 - r, r * 2, r * 2);
            ctx.fillRect(x2 - r, y2 - r, r * 2, r * 2);
        }
    } else {
        const flick = 0.85 + 0.15 * Math.sin(now * 71) * Math.sin(now * 23);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.18 * flick;
        ctx.lineWidth = width * 3.2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.globalAlpha = 0.55 * flick;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(2, width * 0.3 * flick);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
    }
    ctx.lineCap = 'butt';
    ctx.globalAlpha = 1;
}
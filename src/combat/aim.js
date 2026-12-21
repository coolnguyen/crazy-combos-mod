/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






import {
    norm
} from '../shared.js';
import {
    U,
    BASE_SPEED_U,
    BULLET_GRAVITY_U,
    LAUNCH_KICK_U,
    DRAG_MIN_SPEED_U,
    DRAG_DT_CAP,
} from './rounds.js';
import {
    unNudge
} from './bullet.js';

const STEP = 1 / 60;
const MAX_T = 3;
const ITER = 14;

const num = (v, d) => (typeof v === 'number' && v === v ? v : d);



function missAt(ang, dist, dyT, s) {
    const speed = BASE_SPEED_U * num(s.speedMul, 1) * U;
    const gm = num(s.gravityMul, 1);
    const g = BULLET_GRAVITY_U * U * gm;
    const drag = num(s.drag, 0);
    const dragMin = Math.max(DRAG_MIN_SPEED_U, num(s.dragMinSpeed, 0)) * U;
    const sim = Math.max(0.05, num(s.simSpeed, 1));
    const life = Math.min(MAX_T, num(s.lifetime, 15));
    let vx = Math.cos(ang) * speed;
    let vy = Math.sin(ang) * speed - LAUNCH_KICK_U * gm * U;
    let x = 0,
        y = 0;
    const sdt = STEP * sim;
    for (let t = 0; t < life; t += sdt) {
        vy += g * sdt;
        if (drag > 0) {
            const sp = Math.hypot(vx, vy);
            if (sp > dragMin) {
                const k = Math.min(1, drag * Math.min(STEP, DRAG_DT_CAP) * sim);
                vx -= vx * k;
                vy -= vy * k;
            }
        }
        const nx = x + vx * sdt,
            ny = y + vy * sdt;
        if (nx >= dist) {
            const f = vx !== 0 ? (dist - x) / (nx - x) : 0;
            return (y + (ny - y) * f) - dyT;
        }
        if (vx <= 0) break;
        x = nx;
        y = ny;
    }
    return 1e9;
}





export function solveAim(stats, sx, sy, tx, ty) {
    const s = stats || {};
    const dx = tx - sx,
        dy = ty - sy;
    const dist = Math.abs(dx);
    const sign = dx >= 0 ? 1 : -1;
    const speedMul = num(s.speedMul, 1);
    if (dist < 1) {
        const d = {
            x: 0,
            y: dy >= 0 ? 1 : -1
        };
        return unNudge(d.x, d.y, speedMul);
    }

    const direct = Math.atan2(dy, dist);
    let lo = direct;
    let hi = -1.25;
    if (lo < hi) hi = lo;
    let mLo = missAt(lo, dist, dy, s);
    if (mLo <= 0) return finish(lo, sign, speedMul);
    const mHi = missAt(hi, dist, dy, s);
    if (mHi > 0) {

        let best = lo,
            bestM = mLo;
        for (let a = lo; a >= -1.4; a -= 0.1) {
            const m = Math.abs(missAt(a, dist, dy, s));
            if (m < bestM) {
                bestM = m;
                best = a;
            }
        }
        return finish(best, sign, speedMul);
    }
    for (let i = 0; i < ITER; i++) {
        const mid = (lo + hi) * 0.5;
        const m = missAt(mid, dist, dy, s);
        if (m > 0) {
            lo = mid;
            mLo = m;
        } else hi = mid;
    }
    return finish((lo + hi) * 0.5, sign, speedMul);
}

function finish(ang, sign, speedMul) {
    const d = norm(Math.cos(ang) * sign, Math.sin(ang));
    return unNudge(d.x, d.y, speedMul);
}
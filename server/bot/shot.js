/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












import {
    solveAim
} from '../../src/combat/aim.js';
import {
    U,
    AIM_NUDGE,
    BASE_SPEED_U,
    BULLET_GRAVITY_U,
    LAUNCH_KICK_U,
    DRAG_MIN_SPEED_U,
    DRAG_DT_CAP,
    dragKeep,
    EXPLOSION,
    effectScale,
    hitRadiusPx,
} from '../../src/combat/rounds.js';

const DT = 1 / 60;
const GAME_DT = DT * 0.85;
const MUZZLE_GAP = 2;
const DRILL_SPEED = 16 * U;
const DRILL_MIN = 2 * U;
const MAX_FRAMES = 300;
const REMOTE_TURN = 7;
const REMOTE_PULL = 70 * U;
const REMOTE_LOCK = 2;
const EMPTY = [];

const num = (v, d) => (typeof v === 'number' && v === v ? v : d);

let segT = 0,
    segNx = 0,
    segNy = 0;

function segVsAabb(px, py, x, y, s) {
    const dx = x - px;
    const dy = y - py;
    let tmin = 0,
        tmax = 1,
        nx = 0,
        ny = 0;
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
    const dx = x - px,
        dy = y - py;
    const fx = px - cx,
        fy = py - cy;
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










const GRID_CELL = 160,
    GRID_M = 1,
    GRID_MAX_CELLS = 12;
const gridCache = new WeakMap();
let gridOn = true;

export function setSlabGrid(on) {
    gridOn = !!on;
}
let gStamp = new Int32Array(64),
    gEpoch = 0,
    gCand = new Int32Array(64);

function buildGrid(slabs, snap, dyn) {
    const n = slabs.length;
    let x0 = Infinity,
        y0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity;
    for (let i = 0; i < n; i++) {
        if (dyn[i]) continue;
        const s = slabs[i];
        x0 = Math.min(x0, s.x - GRID_M);
        y0 = Math.min(y0, s.y - GRID_M);
        x1 = Math.max(x1, s.x + s.w + GRID_M);
        y1 = Math.max(y1, s.y + s.h + GRID_M);
    }
    const ok = Number.isFinite(x0) && Number.isFinite(y0) && Number.isFinite(x1) && Number.isFinite(y1);
    const cols = ok ? Math.floor((x1 - x0) / GRID_CELL) + 1 : 0,
        rows = ok ? Math.floor((y1 - y0) / GRID_CELL) + 1 : 0;
    const cells = new Array(cols * rows);
    for (let k = 0; k < cells.length; k++) cells[k] = [];
    for (let i = 0; i < n && ok; i++) {
        if (dyn[i]) continue;
        const s = slabs[i];
        const c0 = Math.floor((s.x - GRID_M - x0) / GRID_CELL),
            c1 = Math.floor((s.x + s.w + GRID_M - x0) / GRID_CELL);
        const r0 = Math.floor((s.y - GRID_M - y0) / GRID_CELL),
            r1 = Math.floor((s.y + s.h + GRID_M - y0) / GRID_CELL);
        for (let r = r0; r <= r1; r++)
            for (let c = c0; c <= c1; c++) cells[r * cols + c].push(i);
    }
    const dynList = [];
    for (let i = 0; i < n; i++)
        if (dyn[i]) dynList.push(i);
    return {
        n,
        snap,
        dyn,
        x0,
        y0,
        cols,
        rows,
        cells,
        dynList,
        ok
    };
}

function gridFor(slabs) {
    const n = slabs.length;
    let G = gridCache.get(slabs);
    if (G && G.n === n) {
        let rebuild = false;
        const sn = G.snap;
        for (let i = 0; i < n; i++) {
            const s = slabs[i],
                k = i * 4;
            if (s.x !== sn[k] || s.y !== sn[k + 1] || s.w !== sn[k + 2] || s.h !== sn[k + 3]) {
                sn[k] = s.x;
                sn[k + 1] = s.y;
                sn[k + 2] = s.w;
                sn[k + 3] = s.h;
                if (!G.dyn[i]) {
                    G.dyn[i] = 1;
                    rebuild = true;
                }
            }
        }
        if (!rebuild) return G;
        G = buildGrid(slabs, sn, G.dyn);
    } else {
        const snap = new Float64Array(n * 4);
        for (let i = 0; i < n; i++) {
            const s = slabs[i];
            snap[i * 4] = s.x;
            snap[i * 4 + 1] = s.y;
            snap[i * 4 + 2] = s.w;
            snap[i * 4 + 3] = s.h;
        }
        G = buildGrid(slabs, snap, new Uint8Array(n));
    }
    gridCache.set(slabs, G);
    if (gStamp.length < n) {
        gStamp = new Int32Array(n * 2);
        gCand = new Int32Array(n * 2);
        gEpoch = 0;
    }
    return G;
}




function gridQuery(G, px, py, x, y) {
    if (!G.ok) return -1;
    const mnx = px < x ? px : x,
        mxx = px < x ? x : px,
        mny = py < y ? py : y,
        mxy = py < y ? y : py;
    if (!(mnx > -1e9 && mxx < 1e9 && mny > -1e9 && mxy < 1e9)) return -1;
    let c0 = Math.floor((mnx - G.x0) / GRID_CELL),
        c1 = Math.floor((mxx - G.x0) / GRID_CELL);
    let r0 = Math.floor((mny - G.y0) / GRID_CELL),
        r1 = Math.floor((mxy - G.y0) / GRID_CELL);
    if (c0 < 0) c0 = 0;
    if (r0 < 0) r0 = 0;
    if (c1 >= G.cols) c1 = G.cols - 1;
    if (r1 >= G.rows) r1 = G.rows - 1;
    let m = 0;
    if (c0 <= c1 && r0 <= r1) {
        if ((c1 - c0 + 1) * (r1 - r0 + 1) > GRID_MAX_CELLS) return -1;
        if (++gEpoch > 0x3fffffff) {
            gStamp.fill(0);
            gEpoch = 1;
        }
        for (let r = r0; r <= r1; r++)
            for (let c = c0; c <= c1; c++) {
                const list = G.cells[r * G.cols + c];
                for (let q = 0; q < list.length; q++) {
                    const i = list[q];
                    if (gStamp[i] !== gEpoch) {
                        gStamp[i] = gEpoch;
                        gCand[m++] = i;
                    }
                }
            }
    }
    const dl = G.dynList;
    for (let q = 0; q < dl.length; q++) gCand[m++] = dl[q];

    for (let a = 1; a < m; a++) {
        const v = gCand[a];
        let b = a - 1;
        while (b >= 0 && gCand[b] > v) {
            gCand[b + 1] = gCand[b];
            b--;
        }
        gCand[b + 1] = v;
    }
    return m;
}

function pointInSlabs(slabs, x, y) {
    for (let i = 0; i < slabs.length; i++) {
        const s = slabs[i];
        if (x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h) return true;
    }
    return false;
}


export function eyeLine(map, ax, ay, bx, by) {
    const slabs = (map && map.slabs) || EMPTY;
    for (let i = 0; i < slabs.length; i++)
        if (segVsAabb(ax, ay, bx, by, slabs[i])) return false;
    return true;
}









export function seesBody(map, ax, ay, bx, by, r) {
    if (eyeLine(map, ax, ay, bx, by)) return true;
    const k = Math.max(0, +r || 0) * 0.8;
    if (!(k > 0)) return false;
    return eyeLine(map, ax, ay, bx, by - k) || eyeLine(map, ax, ay, bx - k, by) || eyeLine(map, ax, ay, bx + k, by);
}


export function hitRadius(target, s) {
    return (target.hitRadius || target.radius) + hitRadiusPx(num(s.damage, 55), num(s.sizeAdd, 0));
}


export function aimFor(s, sx, sy, tx, ty) {
    return solveAim(s, sx, sy, tx, ty);
}


export function drillsWalls(s) {
    return num(s && s.drill, 0) > 0;
}


export function splashRadius(s) {
    const n = num(s && s.explosive, 0);
    if (!(n > 0)) return 0;
    return EXPLOSION.radiusU * U * effectScale(num(s.damage, 55), EXPLOSION.sfd, n - 1, EXPLOSION.stackMul);
}

const reachCache = new Map();






export function reach(s) {
    const key = `${num(s.remote, 0) > 0 ? 'R' : ''}${num(s.speedMul, 1)}|${num(s.gravityMul, 1)}|${num(s.drag, 0)}|${num(s.dragMinSpeed, 0)}|${num(s.simSpeed, 1)}|${num(s.lifetime, 15)}`;
    let r = reachCache.get(key);
    if (r !== undefined) return r;
    r = 0;
    for (let a = 0; a <= 1.3; a += 0.05) {
        const d = flatFlight(s, -a);
        if (d > r) r = d;
    }
    if (reachCache.size > 500) reachCache.clear();
    reachCache.set(key, r);
    return r;
}

function flatFlight(s, ang) {
    const speed = BASE_SPEED_U * num(s.speedMul, 1) * U;
    const gm = num(s.gravityMul, 1);
    const g = BULLET_GRAVITY_U * U * gm;
    const drag = num(s.drag, 0);
    const dragMin = Math.max(DRAG_MIN_SPEED_U, num(s.dragMinSpeed, 0)) * U;
    const sim = Math.max(0.05, num(s.simSpeed, 1));
    let life = num(s.lifetime, 15);
    let vx = Math.cos(ang) * speed,
        vy = Math.sin(ang) * speed - LAUNCH_KICK_U * gm * U;
    let x = 0,
        y = 0;


    if (num(s.remote, 0) > 0) return Math.min(2400, speed * Math.max(0.05, num(s.simSpeed, 1)) * life);
    for (let f = 0; f < 600 && life > 0; f++) {
        const sdt = GAME_DT * sim;
        life -= sdt;
        const vx0 = vx,
            vy0 = vy;
        vy += g * sdt * 0.5;
        if (drag > 0) {
            const sp = Math.hypot(vx, vy);
            if (sp > dragMin) {
                const k = dragKeep(drag, Math.min(GAME_DT, DRAG_DT_CAP) * sim);
                vx *= k;
                vy *= k;
            }
        }
        vy += g * sdt * 0.5;

        x += (vx0 + vx) * 0.5 * sdt;
        y += (vy0 + vy) * 0.5 * sdt;
        if (y > 0 && vy > 0) return x;
        if (vx < 1) return x;
    }
    return x;
}








export function traceShot(map, x0, y0, radius, dx, dy, s, tx, ty, tR, maxBounces = 0) {
    let dl = Math.hypot(dx, dy);
    if (dl < 1e-9) return -1;
    dx /= dl;
    dy /= dl;
    const speedMul = num(s.speedMul, 1);

    dy -= AIM_NUDGE / Math.max(0.05, speedMul);
    dl = Math.hypot(dx, dy);
    dx /= dl;
    dy /= dl;
    const slabs = (map && map.slabs) || EMPTY;
    const world = (map && map.world) || {
        w: 1920,
        h: 1080
    };
    const gm = num(s.gravityMul, 1);
    const g = BULLET_GRAVITY_U * U * gm;
    const drag = num(s.drag, 0);
    const dragMin = Math.max(DRAG_MIN_SPEED_U, num(s.dragMinSpeed, 0)) * U;
    const sim = Math.max(0.05, num(s.simSpeed, 1));
    const hitR = hitRadiusPx(num(s.damage, 55), num(s.sizeAdd, 0));



    const muzzle = radius + Math.max(3, hitR * 0.5) + MUZZLE_GAP + num(s.muzzleReach, 0) * ((radius || 54) / 54);
    let md = muzzle;
    const G = gridOn && slabs.length ? gridFor(slabs) : null; {
        const ex = x0 + dx * muzzle,
            ey = y0 + dy * muzzle;
        const m = G ? gridQuery(G, x0, y0, ex, ey) : -1;
        const cnt = m < 0 ? slabs.length : m;
        for (let q = 0; q < cnt; q++) {
            const k = m < 0 ? q : gCand[q];
            if (segVsAabb(x0, y0, ex, ey, slabs[k])) {
                const d = segT * muzzle - 1;
                if (d < md) md = d > 0 ? d : 0;
            }
        }
    }
    let x = x0 + dx * md,
        y = y0 + dy * md;
    const launch = BASE_SPEED_U * speedMul * U;
    let vx = dx * launch,
        vy = dy * launch - LAUNCH_KICK_U * gm * U;
    let bounces = Math.max(0, Math.min(s.bounces | 0, maxBounces));
    let used = 0;
    let life = num(s.lifetime, 15);
    let drill = num(s.drill, 0) * U;
    let inWall = false,
        wallSpeed = 0,
        drillSpent = false;
    const edge = !!s.edgeBounce;
    const bSpd = num(s.bounceSpeedMul, 1);
    const splash = splashRadius(s);
    const sdt = GAME_DT * sim;


    const steer = num(s.remote, 0) > 0 ? REMOTE_TURN * num(s.remote, 0) * GAME_DT : 0;
    let lock = 0;

    for (let f = 0; f < MAX_FRAMES; f++) {
        life -= sdt;
        if (life <= 0) return -1;
        const px = x,
            py = y;
        const vx0 = vx,
            vy0 = vy;
        if (lock > 0) lock -= GAME_DT;
        if (!inWall) {
            let gravOn = true;
            if (steer > 0 && lock <= 0 && (tx - x) * (tx - x) + (ty - y) * (ty - y) > 1e-6) {
                let sp = Math.hypot(vx, vy);
                if (sp < 1) {
                    sp = 1;
                    vx = tx - x;
                    vy = ty - y;
                }
                const cur = Math.atan2(vy, vx);
                let dA = Math.atan2(ty - y, tx - x) - cur;
                while (dA > Math.PI) dA -= Math.PI * 2;
                while (dA < -Math.PI) dA += Math.PI * 2;
                const a = cur + Math.max(-steer, Math.min(steer, dA));
                const next = sp + Math.max(-REMOTE_PULL * GAME_DT, Math.min(REMOTE_PULL * GAME_DT, launch - sp));
                vx = Math.cos(a) * next;
                vy = Math.sin(a) * next;
                gravOn = false;
            }
            const gHalf = gravOn ? g * sdt * 0.5 : 0;
            vy += gHalf;
            if (drag > 0) {
                const sp = Math.hypot(vx, vy);
                if (sp > dragMin) {
                    const k = dragKeep(drag, Math.min(GAME_DT, DRAG_DT_CAP) * sim);
                    vx *= k;
                    vy *= k;
                }
            }
            vy += gHalf;
        }

        x += (vx0 + vx) * 0.5 * sdt;
        y += (vy0 + vy) * 0.5 * sdt;
        const stepLen = Math.hypot(x - px, y - py);


        const drilling = inWall;
        if (inWall) {
            if (!drillSpent) drill -= stepLen;
            if (!pointInSlabs(slabs, x, y)) {
                inWall = false;
                const sp = Math.hypot(vx, vy);
                if (sp > 1e-6 && wallSpeed > 0) {
                    vx *= wallSpeed / sp;
                    vy *= wallSpeed / sp;
                }
                if (drillSpent || drill < DRILL_MIN) drill = 0;
                drillSpent = false;
            } else if (!drillSpent && drill <= 0) {
                drill = 0;
                if (bounces > 0) {
                    bounces--;
                    used++;
                    vx = -vx;
                    vy = -vy;
                    drillSpent = true;
                } else return -1;
            }
        }

        let bestT = Infinity,
            nx = 0,
            ny = 0,
            kind = 0;
        if (!drilling) {
            const m = G ? gridQuery(G, px, py, x, y) : -1;
            const cnt = m < 0 ? slabs.length : m;
            for (let q = 0; q < cnt; q++) {
                const i = m < 0 ? q : gCand[q];
                if (segVsAabb(px, py, x, y, slabs[i]) && segT < bestT) {
                    bestT = segT;
                    nx = segNx;
                    ny = segNy;
                    kind = 1;
                }
            }
        }
        const ct = segVsCircle(px, py, x, y, tx, ty, tR);
        if (ct !== null && ct <= bestT) return used;
        if (edge && bounces > 0 && !inWall) {
            const ddx = x - px,
                ddy = y - py;
            const cands = [
                [x < 0 && ddx < 0, -px / ddx, 1, 0],
                [x > world.w && ddx > 0, (world.w - px) / ddx, -1, 0],
                [y < 0 && ddy < 0, -py / ddy, 0, 1],
                [y > world.h && ddy > 0, (world.h - py) / ddy, 0, -1],
            ];
            for (const [on, t, ex, ey] of cands)
                if (on && t >= 0 && t < bestT) {
                    bestT = t;
                    nx = ex;
                    ny = ey;
                    kind = 3;
                }
        }

        if (kind && bestT <= 1) {
            const hx = px + (x - px) * bestT;
            const hy = py + (y - py) * bestT;
            if (kind === 1 && drill > 0 && (nx !== 0 || ny !== 0)) {
                if (splash > 0 && Math.hypot(hx - tx, hy - ty) < splash + tR * 0.5) return used;
                const sp = Math.hypot(vx, vy);
                if (sp > 1e-6) {
                    inWall = true;
                    drillSpent = false;
                    wallSpeed = sp;
                    vx *= DRILL_SPEED / sp;
                    vy *= DRILL_SPEED / sp;
                    x = hx - nx * 0.5;
                    y = hy - ny * 0.5;
                    continue;
                }
            }
            if (kind === 1 && splash > 0 && Math.hypot(hx - tx, hy - ty) < splash + tR * 0.5) return used;
            if (bounces > 0 && (nx !== 0 || ny !== 0)) {
                bounces--;
                used++;
                if (steer > 0) lock = REMOTE_LOCK;
                vx *= bSpd;
                vy *= bSpd;
                x = hx + nx * 0.5;
                y = hy + ny * 0.5;
                const vn = vx * nx + vy * ny;
                if (vn < 0) {
                    vx -= 2 * vn * nx;
                    vy -= 2 * vn * ny;
                }
                continue;
            }
            return -1;
        }
        if (x < -400 || x > world.w + 400 || y > world.h + 400 || y < -4000) return -1;
    }
    return -1;
}




export function aimQuality(aimJitterDeg) {
    return Math.min(1, Math.max(0, (14 - aimJitterDeg) / 12.5));
}

function normal(rng) {
    let u = 0;
    while (u <= 1e-12) u = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}



export function aimSigmaDeg(aimJitterDeg) {
    return aimJitterDeg * (0.5 + 0.5 * (1 - aimQuality(aimJitterDeg)));
}



export function drawAimError(rng, aimJitterDeg) {
    const q = aimQuality(aimJitterDeg);
    const wild = rng() < 0.16 + (0.04 - 0.16) * q;
    return normal(rng) * aimSigmaDeg(aimJitterDeg) * (Math.PI / 180) * (wild ? 3.5 : 1);
}



export function bankSightOdds(aimJitterDeg) {
    const q = aimQuality(aimJitterDeg);
    return {
        p1: 0.3 + 0.55 * q,
        p2: 0.04 + 0.36 * q
    };
}
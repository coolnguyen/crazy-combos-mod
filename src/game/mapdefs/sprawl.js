/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


















































import {
    N_
} from '../../i18n.js';
import {
    hash,
    once,
    frame
} from './vanilla-kit.js';
import {
    inCull
} from '../../render/bake.js';
import {
    mapImage
} from '../../render/mapimg.js';

let _seed = 0x5E0A77 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ff3fb4',
    slab: '#3a3550',
    slabShade: '#16131f',
    sky: '#1a1030',
    street: '#141221',
    streetDeep: '#07060c',
    lip: 'rgba(200,235,255,0.55)',
    edge: 'rgba(255,70,200,0.10)',
};











const SLABS = [];
const KIND = [];
const SIDE = [];
const mirror = (s) => ({
    x: W - s.x - s.w,
    y: s.y,
    w: s.w,
    h: s.h
});

function pair(s, kind) {
    SLABS.push({ ...s
    });
    KIND.push(kind);
    SIDE.push(0);
    SLABS.push(mirror(s));
    KIND.push(kind);
    SIDE.push(1);
}

function single(s, kind) {
    SLABS.push({ ...s
    });
    KIND.push(kind);
    SIDE.push(2);
}

single({
    x: 300,
    y: FLOOR,
    w: W - 600,
    h: 300
}, 'street');
pair({
    x: 140,
    y: 2020,
    w: 160,
    h: 480
}, 'box');
pair({
    x: 300,
    y: 1840,
    w: 420,
    h: 360
}, 'kiosk');
pair({
    x: 860,
    y: 2020,
    w: 320,
    h: 180
}, 'car');
pair({
    x: 780,
    y: 1660,
    w: 260,
    h: 24
}, 'signA');
pair({
    x: 360,
    y: 1480,
    w: 240,
    h: 30
}, 'escape');
pair({
    x: 1080,
    y: 1480,
    w: 260,
    h: 24
}, 'signB');
pair({
    x: 600,
    y: 1300,
    w: 240,
    h: 30
}, 'dish');
single({
    x: 1720,
    y: 2020,
    w: 960,
    h: 180
}, 'station');
pair({
    x: 1780,
    y: 1840,
    w: 160,
    h: 22
}, 'drone');
single({
    x: 2000,
    y: 1660,
    w: 400,
    h: 200
}, 'train');
single({
    x: 2100,
    y: 1480,
    w: 200,
    h: 24
}, 'holo');

const SPAWN_TOP = 1840;






const SPR = {
    side: {
        r: [-200, 1273.2, 750.6, 932.8]
    },
    rig: {
        r: [360, 1161.5, 1010, 1043.8]
    },
    center: {
        r: [1716.5, 1410, 967.4, 790.5]
    },
    kiosk: {
        r: [289.5, 1817.8, 441.5, 388],
        at: [300, 1840]
    },
    box: {
        r: [134.6, 2019.8, 171.1, 480.1],
        at: [140, 2020]
    },
    car: {
        r: [856, 2020.3, 328.2, 97],
        at: [860, 2020]
    },
    drone: {
        r: [1763.6, 1829.9, 192.9, 74.6],
        at: [1780, 1840]
    },
};
const IMGS = {};
for (const k of ['plate', 'refl', 'bloom', 'holo', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/sprawl-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const SPRITE_KIND = {
    box: 'box',
    kiosk: 'kiosk',
    car: 'car',
    drone: 'drone'
};
const PLACE = SLABS.map((s, i) => {
    const k = SPRITE_KIND[KIND[i]];
    if (!k) return null;
    const {
        r,
        at
    } = SPR[k];
    const dx = r[0] - at[0],
        dy = r[1] - at[1];
    if (SIDE[i] === 1) {
        const lx = mirror(s).x + dx;
        return {
            k,
            x: W - (lx + r[2]),
            y: s.y + dy,
            w: r[2],
            h: r[3],
            flip: true
        };
    }
    return {
        k,
        x: s.x + dx,
        y: s.y + dy,
        w: r[2],
        h: r[3],
        flip: false
    };
});


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 0.51771;
const PLATE_Y = FLOOR + 4 - PLATE_H;


const HOLO_H = 980,
    HOLO_W = HOLO_H * 0.6678;
const HOLO_X = MID - HOLO_W * 0.5,
    HOLO_Y = 170;
const LENS = [MID, 1452];





const CONE = 0.13;
const REACH = 3000;

function lampOf(t) {
    return [MID + Math.sin(t * 0.071) * 1150 + Math.sin(t * 0.23) * 160, 330 + Math.sin(t * 0.37) * 40 + Math.sin(t * 0.13) * 30];
}

function strobeOf(t) {
    const u = (t * 1.6) % 2;
    const k = u % 1;
    const on = k < 0.08 || (k > 0.16 && k < 0.24);
    return on ? (u < 1 ? 1 : 2) : 0;
}


const LANES = [
    [260, 90, 1, 0.55, 7],
    [340, 120, -1, 0.65, 8],
    [470, 150, 1, 0.8, 7],
    [610, 190, -1, 1, 6],
    [760, 240, 1, 1.25, 4]
];
const CARS = [];
for (let l = 0; l < LANES.length; l++) {
    for (let q = 0; q < LANES[l][4]; q++) CARS.push(l, rnd(), rr(0.7, 1.3), rr(-14, 14));
}

const RAIN = [];
for (let q = 0; q < 320; q++) RAIN.push(rnd() * (W + 800) - 400, rnd(), rr(1500, 2100), rr(22, 46));

const VENTS = [
    [400, 1822],
    [575, 1826]
];

const DROPS = [];
for (let q = 0; q < 70; q++) DROPS.push(rr(320, W - 320), FLOOR + 8 + rr(0, 1) ** 1.5 * 270, rnd(), rr(0.7, 1.6));


const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

function cache(map) {
    return once(map, () => ({
        ripples: [],
        feet: [],
        lbAt: -1,
        aimX: MID,
        aimY: FLOOR,
        aimAt: -1,
        lamp: [MID, 330]
    }));
}

function grad(ctx, c, key, build) {
    const stamp = key + '$ctx';
    if (c[stamp] !== ctx) {
        c[key] = build(ctx);
        c[stamp] = ctx;
    }
    return c[key];
}

function colGlow(ctx, c, col) {
    const key = col.gk || (col.gk = 'g' + col.join('_'));
    return grad(ctx, c, key, (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, rgba(col, 0.6));
        rg.addColorStop(0.35, rgba(col, 0.2));
        rg.addColorStop(1, rgba(col, 0));
        return rg;
    });
}
const BEAM = [215, 235, 255],
    CYAN = [70, 225, 255],
    MAGENTA = [255, 60, 190],
    RED = [255, 50, 60],
    BLUE = [60, 110, 255],
    WARM = [255, 170, 90];

function streetGrad(ctx, c) {
    return grad(ctx, c, 'street', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#231c35');
        lg.addColorStop(0.35, PAL.street);
        lg.addColorStop(1, PAL.streetDeep);
        return lg;
    });
}

function depthFade(ctx, c) {
    return grad(ctx, c, 'dfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(10,8,20,0)');
        lg.addColorStop(0.55, 'rgba(10,8,20,0.3)');
        lg.addColorStop(1, 'rgba(10,8,20,0.66)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1500, 900, MID, 1500, 3300);
        rg.addColorStop(0, 'rgba(8,4,18,0)');
        rg.addColorStop(1, 'rgba(8,4,18,0.42)');
        return rg;
    });
}

function holoBeam(ctx, c) {
    return grad(ctx, c, 'hbeam', (g) => {
        const lg = g.createLinearGradient(0, LENS[1], 0, HOLO_Y + HOLO_H * 0.75);
        lg.addColorStop(0, 'rgba(90,230,255,0.5)');
        lg.addColorStop(0.5, 'rgba(90,200,255,0.12)');
        lg.addColorStop(1, 'rgba(160,120,255,0)');
        return lg;
    });
}

function fieldGrad(ctx, c) {
    return grad(ctx, c, 'field', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, 'rgba(90,230,255,0.42)');
        lg.addColorStop(0.5, 'rgba(70,190,255,0.16)');
        lg.addColorStop(1, 'rgba(90,230,255,0.3)');
        return lg;
    });
}

function camOf(game) {
    const cam = game && game.camera;
    return [cam && typeof cam.x === 'number' ? cam.x : MID, cam && typeof cam.y === 'number' ? cam.y : H * 0.5];
}
const VIEW = {
    x0: 0,
    y0: 0,
    x1: W,
    y1: H
};

function viewOf(game) {
    const c = game && game.cull;
    if (c && c.on) {
        VIEW.x0 = c.x0;
        VIEW.y0 = c.y0;
        VIEW.x1 = c.x1;
        VIEW.y1 = c.y1;
    } else {
        VIEW.x0 = 0;
        VIEW.y0 = 0;
        VIEW.x1 = W;
        VIEW.y1 = H;
    }
    return VIEW;
}
const tierOf = (game) => (game && game.q && game.q.tier) || 0;
const SLIDE = {
    ox: 0,
    oy: 0
};

function slideOf(map, i) {
    const s = map.slabs[i];
    SLIDE.ox = (s && s.ox) || 0;
    SLIDE.oy = (s && s.oy) || 0;
    return SLIDE;
}

function landed(map) {
    const s = map && map.slabs;
    if (!s) return true;
    for (let i = 0; i < s.length; i++)
        if (s[i].ox || s[i].oy) return false;
    return true;
}
const TEAM_ORANGE = [255, 90, 54],
    TEAM_BLUE = [58, 160, 255];

function blit(ctx, im, x, y, w, h, flip) {
    if (!flip) {
        ctx.drawImage(im, x, y, w, h);
        return;
    }
    ctx.save();
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(im, 0, 0, w, h);
    ctx.restore();
}

function drawPair(ctx, k) {
    const im = img(k);
    if (!im) return false;
    const [x, y, w, h] = SPR[k].r;
    ctx.drawImage(im, x, y, w, h);
    blit(ctx, im, W - x - w, y, w, h, true);
    return true;
}

function drawOne(ctx, k) {
    const im = img(k);
    if (!im) return false;
    const [x, y, w, h] = SPR[k].r;
    ctx.drawImage(im, x, y, w, h);
    return true;
}


function aimOf(c, game, t) {
    const players = game && game.players;
    let tx = MID + Math.sin(t * 0.19) * 1300,
        ty = FLOOR - 60;
    if (players && players.length) {
        const live = [];
        for (let i = 0; i < players.length; i++) {
            const p = players[i];
            if (p && !p.dead && !p.hidden) live.push(p);
        }
        if (live.length) {
            const p = live[Math.floor(hash(Math.floor(t / 6.5) * 97 + 13) * live.length) % live.length];
            tx = p.x;
            ty = p.y;
        }
    }
    if (c.aimAt < 0) {
        c.aimX = tx;
        c.aimY = ty;
    }
    const dt = c.aimAt < 0 ? 0 : Math.min(0.1, Math.max(0, t - c.aimAt));
    c.aimAt = t;
    const k = 1 - Math.exp(-dt * 2.2);
    c.aimX += (tx - c.aimX) * k;
    c.aimY += (ty - c.aimY) * k;
    return [c.aimX, c.aimY];
}

function inCone(c, x, y) {
    const [lx, ly] = c.lamp;
    const ax = c.dir[0],
        ay = c.dir[1];
    const dx = x - lx,
        dy = y - ly;
    const d = Math.hypot(dx, dy);
    if (d < 1) return 1;
    const cos = (dx * ax + dy * ay) / d;
    const e = (cos - Math.cos(CONE)) / (1 - Math.cos(CONE));
    return e <= 0 ? 0 : Math.min(1, e * 1.6);
}

function seen(c, map, x, y) {
    const [lx, ly] = c.lamp;
    const slabs = map.slabs;
    const dx = lx - x,
        dy = ly - y;
    for (let i = 1; i < slabs.length; i++) {
        const s = slabs[i];
        const sx = s.x + (s.ox || 0),
            sy = s.y + (s.oy || 0);
        if (sy >= y) continue;
        let t0 = 0,
            t1 = 1,
            ok = true;
        const P = [-dx, dx, -dy, dy],
            Q = [x - sx, sx + s.w - x, y - sy, sy + s.h - y];
        for (let k = 0; k < 4 && ok; k++) {
            if (P[k] === 0) {
                if (Q[k] < 0) ok = false;
                continue;
            }
            const r = Q[k] / P[k];
            if (P[k] < 0) {
                if (r > t1) ok = false;
                else if (r > t0) t0 = r;
            } else {
                if (r < t0) ok = false;
                else if (r < t1) t1 = r;
            }
        }
        if (ok && t1 > t0 && t0 < 1 && t1 > 0.002) return false;
    }
    return true;
}

function groundUnder(map, x, y) {
    const slabs = map.slabs;
    let best = FLOOR;
    for (let i = 1; i < slabs.length; i++) {
        const s = slabs[i],
            sx = s.x + (s.ox || 0);
        if (x >= sx && x <= sx + s.w && s.y >= y - 2 && s.y < best) best = s.y;
    }
    return best;
}





const LB_S = 1 / 8;
const LW = Math.ceil(W * LB_S),
    LH = Math.ceil(H * LB_S);
const HULL = new Float64Array(16);

function shadowRect(g, lx, ly, x, y, w, h) {

    const cs = [x, y, x + w, y, x + w, y + h, x, y + h];
    let n = 0;
    for (let k = 0; k < 8; k += 2) {
        const px = cs[k],
            py = cs[k + 1];
        const dx = px - lx,
            dy = py - ly,
            d = Math.hypot(dx, dy) || 1;
        const f = REACH * 1.4 / d;
        HULL[n++] = px;
        HULL[n++] = py;
        HULL[n++] = px + dx * f;
        HULL[n++] = py + dy * f;
    }

    const idx = [0, 1, 2, 3, 4, 5, 6, 7].sort((a, b) => HULL[a * 2] - HULL[b * 2] || HULL[a * 2 + 1] - HULL[b * 2 + 1]);
    const cross = (o, a, b) => (HULL[a * 2] - HULL[o * 2]) * (HULL[b * 2 + 1] - HULL[o * 2 + 1]) - (HULL[a * 2 + 1] - HULL[o * 2 + 1]) * (HULL[b * 2] - HULL[o * 2]);
    const lo = [],
        up = [];
    for (const p of idx) {
        while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
        lo.push(p);
    }
    for (let q = idx.length - 1; q >= 0; q--) {
        const p = idx[q];
        while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
        up.push(p);
    }
    lo.pop();
    up.pop();
    const hull = lo.concat(up);
    g.moveTo(HULL[hull[0] * 2], HULL[hull[0] * 2 + 1]);
    for (let q = 1; q < hull.length; q++) g.lineTo(HULL[hull[q] * 2], HULL[hull[q] * 2 + 1]);
    g.closePath();
}

function lightBuffer(c, game, map, t, tier) {
    if (c.lbFail || typeof document === 'undefined') return null;
    if (!c.lb) {
        try {
            const cv = document.createElement('canvas');
            cv.width = LW;
            cv.height = LH;
            c.lb = cv;
            c.lbg = cv.getContext('2d');
        } catch (e) {
            c.lbFail = true;
            return null;
        }
    }

    const every = tier === 0 ? 0 : tier === 1 ? 1 / 30 : 1 / 15;
    if (c.lbAt >= 0 && t >= c.lbAt && t - c.lbAt <= every) return c.lb;
    c.lbAt = t;
    const g = c.lbg;
    const [lx, ly] = c.lamp;
    const ang = Math.atan2(c.dir[1], c.dir[0]);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, LW, LH);
    g.setTransform(LB_S, 0, 0, LB_S, 0, 0);

    const rg = g.createRadialGradient(lx, ly, 0, lx, ly, REACH);
    rg.addColorStop(0, 'rgba(230,242,255,1)');
    rg.addColorStop(0.35, 'rgba(215,232,255,0.8)');
    rg.addColorStop(1, 'rgba(200,220,255,0.35)');
    g.fillStyle = rg;
    g.beginPath();
    g.moveTo(lx, ly);
    g.arc(lx, ly, REACH, ang - CONE, ang + CONE);
    g.closePath();
    g.fill();
    g.globalAlpha = 0.5;
    g.beginPath();
    g.moveTo(lx, ly);
    g.arc(lx, ly, REACH, ang - CONE * 0.45, ang + CONE * 0.45);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;

    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = 'rgba(0,0,0,0.92)';
    g.beginPath();
    const slabs = map.slabs;
    for (let i = 1; i < slabs.length; i++) {
        const s = slabs[i];
        if (s.y + (s.oy || 0) < ly) continue;
        shadowRect(g, lx, ly, s.x + (s.ox || 0), s.y + (s.oy || 0), s.w, s.h);
    }
    g.fill();
    const players = tier < 2 && game && game.players;
    if (players) {
        g.fillStyle = 'rgba(0,0,0,0.85)';
        g.beginPath();
        for (let i = 0; i < players.length; i++) {
            const p = players[i];
            if (!p || p.dead || p.hidden) continue;
            const r = (p.radius || 54) * 0.92;
            const dx = p.x - lx,
                dy = p.y - ly,
                d = Math.hypot(dx, dy) || 1;
            const nx = -dy / d * r,
                ny = dx / d * r,
                f = REACH * 1.4 / d;
            g.moveTo(p.x + r, p.y);
            g.arc(p.x, p.y, r, 0, TAU);
            g.moveTo(p.x + nx, p.y + ny);
            g.lineTo(p.x - nx, p.y - ny);
            g.lineTo(p.x - nx + dx * f, p.y - ny + dy * f);
            g.lineTo(p.x + nx + dx * f, p.y + ny + dy * f);
            g.closePath();
        }
        g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    return c.lb;
}



const MIR_S = 0.5,
    MIR_H = 300;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['side', 'rig', 'center', 'kiosk', 'box', 'car'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, 0, FLOOR * MIR_S);
        drawPair(g, 'side');
        drawPair(g, 'rig');
        drawOne(g, 'center');
        for (let i = 0; i < SLABS.length; i++) {
            const P = PLACE[i];
            if (!P || P.k === 'drone') continue;
            const im = img(P.k);
            if (P.k === 'box') {
                g.save();
                g.beginPath();
                g.rect(P.x, P.y, P.w, FLOOR - P.y);
                g.clip();
                blit(g, im, P.x, P.y, P.w, P.h, P.flip);
                g.restore();
            } else blit(g, im, P.x, P.y, P.w, P.h, P.flip);
        }
        c.mir = cv;
        return cv;
    } catch (e) {
        c.mirFail = true;
        return null;
    }
}


function trackFeet(c, game, t) {
    const players = game && game.players;
    if (!players) return;
    const R = c.ripples;
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        const f = c.feet[i] || (c.feet[i] = {
            x: 0,
            y: 0,
            air: true,
            last: -9
        });
        if (!p || p.dead || p.hidden) {
            f.air = true;
            continue;
        }
        const r = p.radius || 54;
        const onStreet = Math.abs(p.y + r - FLOOR) < 6 && p.x > 300 && p.x < W - 300;
        if (onStreet) {
            const moved = Math.abs(p.x - f.x);
            if (f.air) {
                R.push(p.x, t, r * 1.5, 1);
                f.last = t;
            } else if (moved > 0.8 && t - f.last > 0.18) {
                R.push(p.x, t, r * 0.7, 0.5);
                f.last = t;
            }
        }
        f.air = !onStreet;
        f.x = p.x;
        f.y = p.y;
    }
    let k = 0;
    while (k < R.length && t - R[k + 1] > 2.4) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 192) R.splice(0, R.length - 192);
}


function glow(ctx, c, col, x, y, rx, ry, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    ctx.globalAlpha = a;
    ctx.fillStyle = colGlow(ctx, c, col);
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}






function blitLight(ctx, c, lb, v, K) {
    const x0 = Math.max(-200, v.x0),
        x1 = Math.min(W + 200, v.x1);
    const y0 = Math.max(0, v.y0),
        y1 = Math.min(H, v.y1);
    if (x1 > x0 && y1 > y0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.2;
        const sx = Math.max(0, x0 * LB_S),
            sy = y0 * LB_S;
        const sw = Math.min(LW, x1 * LB_S) - sx,
            shh = (y1 - y0) * LB_S;
        if (sw > 0) ctx.drawImage(lb, sx, sy, sw, shh, sx / LB_S, y0, sw / LB_S, y1 - y0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    }
}



const arenaOf = (game) => !!(game && game.camera && game.camera._arena);

function lowLight(ctx, game, map) {
    if (tierOf(game) !== 2 || arenaOf(game)) return;
    const c = cache(map);
    const t = (game && game.time && game.time.elapsed) || 0;
    const lb = lightBuffer(c, game, map, t, 2);
    if (lb) blitLight(ctx, c, lb, viewOf(game), c.sunK);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}

export default {
    name: N_('NEON SPRAWL'),
    images: Object.values(IMGS),
    music: 'neon',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 510,
            y: SPAWN_TOP - 54 - 6
        },
        {
            x: W - 510,
            y: SPAWN_TOP - 54 - 6
        },
    ],

    stims: [{
        x: 1480,
        y: FLOOR
    }, {
        x: W - 1480,
        y: FLOOR
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,
    opaqueBack: true,





    drawBack(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX, camY] = camOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const px = (camX - MID) * 0.1,
            py = (camY - H * 0.5) * 0.02;
        const X0 = PLATE_X + px,
            Y0 = PLATE_Y + py;

        const plate = img('plate');
        if (plate) {
            ctx.fillStyle = PAL.sky;
            ctx.fillRect(-500, -600, W + 1000, Y0 + 602);
            const yb = Y0 + PLATE_H - 20;
            ctx.fillStyle = PAL.streetDeep;
            ctx.fillRect(-500, yb, W + 1000, H + 300 - yb);
            ctx.drawImage(plate, X0, Y0, PLATE_W, PLATE_H);
            const bloom = img('bloom');
            if (bloom) {
                ctx.globalCompositeOperation = 'lighter';

                const stut = hash(Math.floor(t * 9) * 31) < 0.04 ? 0.55 : 1;
                ctx.globalAlpha = 0.3 * (0.85 + 0.15 * Math.sin(t * 1.7)) * stut;
                ctx.drawImage(bloom, X0, Y0, PLATE_W, PLATE_H);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        } else {
            ctx.fillStyle = PAL.sky;
            ctx.fillRect(-500, -600, W + 1000, H + 1000);
        }


        const NC = tier === 0 ? CARS.length : tier === 1 ? CARS.length * 0.6 : CARS.length * 0.3;
        ctx.globalCompositeOperation = 'lighter';
        const SPAN = W + 1600;
        for (let q = 0; q < NC * 4 && q < CARS.length; q += 4) {
            const [ly, sp, dir, sz] = LANES[CARS[q]];
            const u = fract(CARS[q + 1] + t * sp * CARS[q + 2] / SPAN);
            const x = (dir > 0 ? -800 + u * SPAN : W + 800 - u * SPAN) + px * (0.5 + sz * 0.3);
            const y = ly + CARS[q + 3] + py;
            if (x < -200 || x > W + 200) continue;
            const L = 60 * sz * CARS[q + 2];
            ctx.globalAlpha = 0.18 * sz;
            ctx.fillStyle = dir > 0 ? 'rgba(255,90,90,1)' : 'rgba(255,235,200,1)';
            ctx.fillRect(dir > 0 ? x - L : x, y - 1 * sz, L, 2 * sz);
            ctx.globalAlpha = 0.9;
            ctx.fillStyle = 'rgba(255,245,225,1)';
            ctx.fillRect(x + dir * 3 * sz - 1.5 * sz, y - 1.5 * sz, 3 * sz, 3 * sz);
            ctx.fillStyle = 'rgba(255,60,70,1)';
            ctx.fillRect(x - dir * 5 * sz - 1.2 * sz, y - 1.2 * sz, 2.4 * sz, 2.4 * sz);
        }
        ctx.globalAlpha = 1;



        const holo = img('holo');
        if (holo && inCull(game, HOLO_X - 300, HOLO_Y - 100, HOLO_W + 600, LENS[1] - HOLO_Y + 150)) {
            const hx = HOLO_X + px * 0.6;
            const flick = 0.82 + 0.1 * Math.sin(t * 2.3) + 0.08 * Math.sin(t * 13.7) * Math.sin(t * 3.1);
            const gl = hash(Math.floor(t * 12) * 7 + 3);
            const glitch = gl < 0.07 ? 1 : 0;

            ctx.globalAlpha = 0.5 * flick;
            ctx.fillStyle = holoBeam(ctx, c);
            ctx.beginPath();
            ctx.moveTo(LENS[0] - 6, LENS[1]);
            ctx.lineTo(LENS[0] + 6, LENS[1]);
            ctx.lineTo(hx + HOLO_W * 0.86, HOLO_Y + HOLO_H * 0.72);
            ctx.lineTo(hx + HOLO_W * 0.14, HOLO_Y + HOLO_H * 0.72);
            ctx.closePath();
            ctx.fill();

            const BANDS = tier === 2 ? 1 : 12;
            const ih = holo.naturalHeight / BANDS,
                wh = HOLO_H / BANDS;
            ctx.globalAlpha = 0.62 * flick;
            for (let b = 0; b < BANDS; b++) {
                let off = Math.sin(t * 0.9 + b * 0.5) * 3;
                if (glitch && hash(b * 13 + Math.floor(t * 12)) < 0.3) off += (hash(b * 5 + Math.floor(t * 24)) - 0.5) * 90;
                ctx.drawImage(holo, 0, b * ih, holo.naturalWidth, ih, hx + off, HOLO_Y + b * wh, HOLO_W, wh + 0.5);
            }
            if (glitch && tier < 2) {

                ctx.globalAlpha = 0.22;
                ctx.drawImage(holo, hx + 14, HOLO_Y - 4, HOLO_W, HOLO_H);
            }

            if (tier < 2) {
                const sy = HOLO_Y + fract(t * 0.23) * HOLO_H;
                ctx.globalAlpha = 0.35 * flick;
                ctx.fillStyle = 'rgba(140,240,255,1)';
                ctx.fillRect(hx + HOLO_W * 0.12, sy, HOLO_W * 0.76, 3);
                ctx.globalAlpha = 0.12 * flick;
                ctx.fillRect(hx + HOLO_W * 0.12, sy - 20, HOLO_W * 0.76, 20);
            }
            ctx.globalAlpha = 1;
        }
        ctx.globalCompositeOperation = 'source-over';


        if (!drawPair(ctx, 'side')) {
            ctx.fillStyle = '#231e33';
            ctx.fillRect(-200, 1300, 700, 900);
            ctx.fillRect(W - 500, 1300, 700, 900);
        }
    },






    drawSlabs(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX] = camOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        const v = viewOf(game);


        c.lamp = lampOf(t);
        const [ax, ay] = aimOf(c, game, t);
        const dl = Math.hypot(ax - c.lamp[0], ay - c.lamp[1]) || 1;
        c.dir = [(ax - c.lamp[0]) / dl, (ay - c.lamp[1]) / dl];


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        ctx.fillStyle = streetGrad(ctx, c);
        ctx.fillRect(300 + sox, FLOOR, W - 600, H - FLOOR);


        if (!drawPair(ctx, 'rig')) {
            ctx.fillStyle = '#4a4560';
            for (let i = 0; i < n; i++)
                if (/^(signA|signB|escape|dish)$/.test(KIND[i])) ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }

        if (inCull(game, 1900, 1840, 600, 200)) {
            ctx.globalCompositeOperation = 'lighter';
            const pulse = 0.8 + 0.2 * Math.sin(t * 5.3);
            glow(ctx, c, CYAN, MID, 2024, 300, 26, 0.55 * pulse);
            ctx.globalCompositeOperation = 'source-over';
        }
        if (!drawOne(ctx, 'center')) {
            ctx.fillStyle = '#4a4560';
            for (let i = 0; i < n; i++)
                if (/^(station|train|holo)$/.test(KIND[i])) ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }

        for (let i = 1; i < n; i++) {
            const P = PLACE[i];
            if (!P) continue;
            const sl = slideOf(map, i);
            const x = P.x + sl.ox,
                y = P.y + sl.oy;
            if (!inCull(game, x, y, P.w, P.h + 90)) continue;
            const im = img(P.k);
            if (im) blit(ctx, im, x, y, P.w, P.h, P.flip);
            else {
                ctx.fillStyle = '#4a4560';
                ctx.fillRect(SLABS[i].x + sl.ox, SLABS[i].y + sl.oy, SLABS[i].w, SLABS[i].h);
            }

            if (P.k === 'car' || P.k === 'drone') {
                ctx.globalCompositeOperation = 'lighter';
                const s = SLABS[i];
                const bx = s.x + sl.ox,
                    by = s.y + sl.oy;
                const f = 0.75 + 0.25 * Math.sin(t * 17 + i * 1.3) * Math.sin(t * 7.1 + i);
                if (P.k === 'car') {

                    const top = by + 94,
                        fh = FLOOR + sl.oy - top;
                    ctx.save();
                    ctx.translate(bx, top);
                    ctx.scale(s.w, fh);
                    ctx.globalAlpha = 0.8 * f;
                    ctx.fillStyle = fieldGrad(ctx, c);
                    ctx.fillRect(0.05, 0, 0.9, 1);
                    ctx.restore();
                    ctx.fillStyle = 'rgba(120,235,255,1)';
                    for (let k = 0; k < 3; k++) {
                        const u = fract(t * 0.7 + k / 3);
                        ctx.globalAlpha = 0.35 * (1 - u);
                        ctx.fillRect(bx + s.w * 0.06, top + u * fh, s.w * 0.88, 1.5);
                    }
                    for (const u of [0.2, 0.8]) glow(ctx, c, CYAN, bx + s.w * u, by + 100, 46, 34, 0.8 * f);
                    glow(ctx, c, CYAN, bx + s.w * 0.5, FLOOR + 2, s.w * 0.6, 16, 0.45 * f);
                    glow(ctx, c, MAGENTA, bx + s.w * 0.5, by + 96, s.w * 0.45, 8, 0.4);
                } else {
                    for (const u of [0.04, 0.96]) glow(ctx, c, CYAN, bx + s.w * u, by + 62, 22, 40, 0.85 * f);
                }
                ctx.globalCompositeOperation = 'source-over';
            }
        }

        if (tier < 2) {
            ctx.fillStyle = 'rgba(200,190,230,1)';
            for (const side of [0, 1]) {
                for (const [vx0, vy] of VENTS) {
                    const vx = side ? W - vx0 : vx0;
                    if (!inCull(game, vx - 80, vy - 260, 160, 270)) continue;
                    for (let q = 0; q < 5; q++) {
                        const k = fract(t * 0.28 + q / 5 + vx * 0.001);
                        const r = 12 + k * 46;
                        ctx.globalAlpha = 0.09 * Math.sin(Math.PI * k);
                        ctx.beginPath();
                        ctx.arc(vx + Math.sin(t * 0.8 + q * 2 + vx) * 10 * k + k * 18, vy - k * 230, r, 0, TAU);
                        ctx.fill();
                    }
                }
            }
            ctx.globalAlpha = 1;
        }


        const lb = lightBuffer(c, game, map, t, tier);
        if (lb) {
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 1; i < n; i++) {
                const [a, b, y] = TOPS[i];
                const sl = slideOf(map, i);
                const xa = Math.max(a + sl.ox, v.x0),
                    xb = Math.min(b + sl.ox, v.x1);
                if (xb <= xa || y < v.y0 - 20 || y > v.y1 + 20) continue;
                const row = Math.max(0, Math.floor((y - 6) * LB_S));
                ctx.globalAlpha = 0.55;
                ctx.drawImage(lb, xa * LB_S, row, (xb - xa) * LB_S, 1, xa, y + sl.oy - 1, xb - xa, 5);
                ctx.globalAlpha = 0.2;
                ctx.drawImage(lb, xa * LB_S, row, (xb - xa) * LB_S, 1, xa, y + sl.oy - 2, xb - xa, 22);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        if (v.y1 > FLOOR && inCull(game, 300 + sox, FLOOR, W - 600, H - FLOOR)) {
            const x0 = Math.max(300 + sox, v.x0),
                x1 = Math.min(W - 300 + sox, v.x1);
            const ppx = (camX - MID) * 0.1;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H - FLOOR - 2);
            ctx.clip();
            const STRIPS = tier === 0 ? 20 : tier === 1 ? 12 : 6;
            const sh = MIR_H / STRIPS;

            const refl = img('refl');
            if (refl) {
                const ih = refl.naturalHeight / STRIPS;
                ctx.globalAlpha = 0.85;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 2.1 + q * 0.9) * (0.6 + q * 0.12) + Math.sin(t * 5.3 + q * 2.3) * 0.5;
                    ctx.drawImage(refl, 0, q * ih, refl.naturalWidth, ih, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const ih = mir.height / STRIPS;
                ctx.globalAlpha = 0.72;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.7 + q * 0.8) * (0.5 + q * 0.18) + Math.sin(t * 4.1 + q * 1.7) * 0.6;
                    ctx.drawImage(mir, 0, q * ih, mir.width, ih, wob, FLOOR + q * sh, W, sh + 0.6);
                }
            }
            ctx.globalAlpha = 1;
            ctx.fillStyle = depthFade(ctx, c);
            ctx.fillRect(x0, FLOOR, x1 - x0, H - FLOOR);


            if (lb) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.2;
                ctx.save();
                ctx.translate(0, FLOOR);
                ctx.scale(1, -0.3);
                const ya = FLOOR - 1000;
                ctx.drawImage(lb, x0 * LB_S, ya * LB_S, (x1 - x0) * LB_S, 1000 * LB_S, x0, -FLOOR, x1 - x0, 1000);
                ctx.restore();

                const row = Math.floor((FLOOR - 8) * LB_S);
                ctx.globalAlpha = 0.5;
                ctx.drawImage(lb, x0 * LB_S, row, (x1 - x0) * LB_S, 1, x0, FLOOR, x1 - x0, 60);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }


            const players = game && game.players;
            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    const my = FLOOR + gap + r;
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    const a = 0.55 * (1 - gap / 600);
                    ctx.globalAlpha = a;
                    ctx.fillStyle = rgba(col, 0.55);
                    ctx.beginPath();
                    const wob = Math.sin(t * 6 + p.x * 0.02) * 1.6;
                    ctx.ellipse(p.x + wob, Math.min(H - 10, my), r * 0.98, r * 0.95, 0, 0, TAU);
                    ctx.fill();
                    ctx.globalCompositeOperation = 'lighter';
                    glow(ctx, c, col, p.x, Math.min(H - 10, my), r * 1.5, r * 1.4, a * 0.5);
                    ctx.globalCompositeOperation = 'source-over';
                }
                ctx.globalAlpha = 1;
            }
            const bullets = game && game.bullets;
            if (bullets && bullets.length) {
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = 'rgba(255,230,245,0.85)';
                ctx.beginPath();
                let any = false;
                for (let i = 0; i < bullets.length && i < 60; i++) {
                    const b = bullets[i];
                    if (!b || b.dead) continue;
                    const gap = FLOOR - b.y;
                    if (gap < 0 || gap > 300 || b.x < x0 || b.x > x1) continue;
                    ctx.moveTo(b.x + 5, FLOOR + gap);
                    ctx.ellipse(b.x, FLOOR + gap, 5, 7, 0, 0, TAU);
                    any = true;
                }
                if (any) ctx.fill();
                ctx.globalAlpha = 1;
            }


            trackFeet(c, game, t);
            const R = c.ripples;
            ctx.strokeStyle = 'rgba(210,220,255,0.5)';
            ctx.lineWidth = 1.5;
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 1];
                if (age < 0 || age > 2.4) continue;
                const k = age / 2.4;
                const rad = R[q + 2] * (0.3 + age * 1.8);
                ctx.globalAlpha = (1 - k) * (1 - k) * R[q + 3];
                ctx.beginPath();
                ctx.ellipse(R[q], FLOOR + 6 + age * 4, rad, rad * 0.13, 0, 0, TAU);
                if (age > 0.25) ctx.ellipse(R[q], FLOOR + 6 + age * 4, rad * 0.6, rad * 0.6 * 0.13, 0, 0, TAU);
                ctx.stroke();
            }
            const ND = tier === 0 ? DROPS.length : tier === 1 ? DROPS.length / 2 : DROPS.length / 5;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            for (let q = 0; q < ND * 4 && q < DROPS.length; q += 4) {
                const per = DROPS[q + 3];
                const u = t / per + DROPS[q + 2];
                const cyc = Math.floor(u),
                    k = u - cyc;
                const x = 320 + fract(DROPS[q] * 0.000731 + cyc * 0.618) * (W - 640);
                if (x < x0 - 30 || x > x1 + 30) continue;
                const y = DROPS[q + 1];
                const rad = 2 + k * 22 * (0.5 + (y - FLOOR) / 300);
                ctx.moveTo(x + rad, y);
                ctx.ellipse(x, y, rad, rad * 0.15, 0, 0, TAU);
            }
            ctx.globalAlpha = 0.28;
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.restore();

            ctx.fillStyle = 'rgba(255,120,220,0.22)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }



        const players = game && game.players;
        if (players) {
            const [lx, ly] = c.lamp;
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                const r = p.radius || 54;
                const foot = p.y + r;
                const gy = groundUnder(map, p.x, foot);
                const d = gy - foot;
                if (d > 520 || !inCull(game, p.x - 260, gy - 20, 520, 40)) continue;
                const k = 1 - d / 520;
                ctx.fillStyle = 'rgba(6,4,12,1)';
                ctx.globalAlpha = 0.4 * k;
                ctx.beginPath();
                ctx.ellipse(p.x, gy + 2, r * (0.9 - 0.3 * (1 - k)), 7 * k + 2, 0, 0, TAU);
                ctx.fill();
                if (tier < 2 && p.y > ly + 20) {
                    const lit = inCone(c, p.x, p.y);
                    if (lit > 0.15 && seen(c, map, p.x, p.y)) {
                        const sx = p.x + (gy - p.y) * (p.x - lx) / (p.y - ly);
                        const len = Math.min(260, Math.abs(sx - p.x) + r);
                        ctx.globalAlpha = 0.42 * lit * k;
                        ctx.beginPath();
                        ctx.ellipse((p.x + sx) * 0.5, gy + 3, len * 0.6 + r * 0.5, 6 + 3 * k, 0, 0, TAU);
                        ctx.fill();
                    }
                }
            }
            ctx.globalAlpha = 1;
        }


        ctx.fillStyle = PAL.lip;
        ctx.globalAlpha = 0.35;
        for (let i = 1; i < n; i++) {
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            if (!inCull(game, a + sl.ox, y - 2, b - a, 4)) continue;
            ctx.fillRect(a + sl.ox + 3, y + sl.oy, b - a - 6, 2);
        }
        ctx.globalAlpha = 1;
        lowLight(ctx, game, map);
    },





    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        const v = viewOf(game);
        if (!c.dir) {
            c.lamp = lampOf(t);
            c.dir = [0, 1];
        }
        const [lx, ly] = c.lamp;

        const lb = lightBuffer(c, game, map, t, tier);
        if (lb && (tier < 2 || arenaOf(game))) blitLight(ctx, c, lb, v, 1);


        if (inCull(game, lx - 160, ly - 90, 320, 180)) {
            const ang = Math.atan2(c.dir[1], c.dir[0]);
            ctx.save();
            ctx.translate(lx, ly);
            ctx.fillStyle = '#16131f';
            ctx.beginPath();
            ctx.ellipse(0, -18, 62, 16, 0, 0, TAU);
            ctx.fill();
            ctx.fillRect(-78, -26, 30, 6);
            ctx.fillRect(48, -26, 30, 6);
            ctx.fillStyle = '#2a2638';
            ctx.fillRect(-90, -30, 26, 4);
            ctx.fillRect(64, -30, 26, 4);
            ctx.rotate(ang - Math.PI / 2);
            ctx.fillStyle = '#0e0c14';
            ctx.fillRect(-10, -8, 20, 18);
            ctx.restore();
            ctx.globalCompositeOperation = 'lighter';
            glow(ctx, c, BEAM, lx, ly, 70, 70, 0.9);
            glow(ctx, c, BEAM, lx, ly, 22, 22, 1);
            const sb = strobeOf(t);
            if (sb) glow(ctx, c, sb === 1 ? RED : BLUE, lx + (sb === 1 ? -80 : 80), ly - 28, 120, 60, 0.9);
            ctx.fillStyle = 'rgba(255,60,60,0.9)';
            ctx.fillRect(lx - 82, ly - 30, 5, 4);
            ctx.fillStyle = 'rgba(80,130,255,0.9)';
            ctx.fillRect(lx + 77, ly - 30, 5, 4);
            ctx.globalCompositeOperation = 'source-over';
        }


        const players = tier < 2 && game && game.players;
        if (players) {
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden || p.y < ly + 20) continue;
                const lit = inCone(c, p.x, p.y);
                if (lit < 0.15 || !seen(c, map, p.x, p.y)) continue;
                const r = p.radius || 54;
                const dx = lx - p.x,
                    dy = ly - p.y,
                    d = Math.hypot(dx, dy) || 1;
                glow(ctx, c, BEAM, p.x + dx / d * r * 0.45, p.y + dy / d * r * 0.45, r * 0.95, r * 0.9, 0.6 * lit);
            }
            ctx.globalCompositeOperation = 'source-over';
        }


        const NR = tier === 0 ? RAIN.length : tier === 1 ? RAIN.length * 0.55 : RAIN.length * 0.25;
        if (NR) {
            const SPH = H + 200;
            ctx.lineWidth = 1.4;
            ctx.strokeStyle = 'rgba(180,190,230,1)';
            ctx.globalAlpha = 0.16;
            ctx.beginPath();
            const inBeam = c.rainLit || (c.rainLit = []);
            inBeam.length = 0;
            for (let q = 0; q < NR * 4 && q < RAIN.length; q += 4) {
                const y = fract(RAIN[q + 1] + t * RAIN[q + 2] / SPH) * SPH - 100;
                const x = RAIN[q] + y * 0.12;
                if (x < v.x0 - 40 || x > v.x1 + 40 || y < v.y0 - 50 || y > v.y1) continue;
                const L = RAIN[q + 3];
                ctx.moveTo(x, y);
                ctx.lineTo(x + L * 0.12, y + L);
                if (tier < 2 && inCone(c, x, y) > 0.2) inBeam.push(x, y, L);
            }
            ctx.stroke();
            if (inBeam.length && lb) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.strokeStyle = 'rgba(235,245,255,1)';
                ctx.lineWidth = 1.6;
                ctx.globalAlpha = 0.55;
                ctx.beginPath();
                for (let q = 0; q < inBeam.length; q += 3) {
                    const x = inBeam[q],
                        y = inBeam[q + 1],
                        L = inBeam[q + 2];
                    ctx.moveTo(x, y);
                    ctx.lineTo(x + L * 0.12, y + L);
                }
                ctx.stroke();
                ctx.globalCompositeOperation = 'source-over';
            }
            ctx.globalAlpha = 1;
        }

        if (tier < 2) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(0, 0, W, H);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
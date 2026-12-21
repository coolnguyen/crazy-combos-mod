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

let _seed = 0x57D4A1 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FL = 2200;
const FT = 30;

const PAL = {
    accent: '#5fd0c0',
    slab: '#56605a',
    slabShade: '#1a2220',
    sky: '#0c1212',
    edge: 'rgba(210,235,225,0.10)',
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
    x: 1760,
    y: FL,
    w: W - 2 * 1760,
    h: H - FL
}, 'sump');
pair({
    x: 1300,
    y: 2020,
    w: 460,
    h: H - 2020
}, 'weir');
pair({
    x: 760,
    y: 1840,
    w: 540,
    h: H - 1840
}, 'weir');
pair({
    x: 0,
    y: 1660,
    w: 760,
    h: H - 1660
}, 'weir');

pair({
    x: 860,
    y: 1660,
    w: 340,
    h: FT
}, 'pipe');

pair({
    x: 560,
    y: 1480,
    w: 180,
    h: FT
}, 'land');
pair({
    x: 80,
    y: 1300,
    w: 440,
    h: FT
}, 'walk');
pair({
    x: 1100,
    y: 1480,
    w: 200,
    h: FT
}, 'land');
pair({
    x: 1500,
    y: 1480,
    w: 300,
    h: FT
}, 'gantry');
pair({
    x: 1720,
    y: 1840,
    w: 180,
    h: FT
}, 'valve');
single({
    x: 1980,
    y: 1660,
    w: 440,
    h: FT
}, 'lip');
single({
    x: 1900,
    y: 1300,
    w: 600,
    h: FT
}, 'grate');


const STEPS = [
    [5, 0, 760, 1660],
    [3, 760, 1300, 1840],
    [1, 1300, 1760, 2020],
    [0, 1760, 2200, FL]
];
const STEP_Y0 = 1660;




const R = {
    plate: [0, 300, 2200, 2200],
    strip: [2200, 300, 620, 2200],
    conc: [0, 1660, 2200, 840],
    pipe: [860, 1660, 340, 180],
    pipein: [860, 1690, 340, 150],
    wheel: [1755, 1700, 110, 110],
};
const DEBRIS = {
    duck: [54, 54],
    bottle: [62, 59.3],
    plank: [120, 35.2],
    tyre: [66, 76],
    leaves: [60, 62],
    can: [46, 28.2]
};
const IMGS = {};
for (const k of [...Object.keys(R), ...Object.keys(DEBRIS)]) IMGS[k] = `assets/maps/drain-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const iwOf = (im) => im.naturalWidth || im.width;
const ihOf = (im) => im.naturalHeight || im.height;




const plateParts = (x1) => [
    [0, 300, x1, STEP_Y0 - 300], ...STEPS.slice(1).map(([, a], k) => [a, STEPS[k][3], x1 - a, STEPS[k + 1][3] - STEPS[k][3]]).filter((p) => p[2] > 0)
];
const PLATE_PARTS = [plateParts(2200), plateParts(W - 2820)];




const DEPTH = 16;
const FALL_DX = 70;



const SURGE_P = 31,
    SURGE_AT = 20,
    SURGE_GAIN = 0.9;

function surge(t) {
    const k = (t % SURGE_P) - SURGE_AT;
    if (k < 0 || k > 7) return 0;
    return k < 1 ? k : k < 5 ? 1 : 1 - (k - 5) / 2;
}

function surgeArea(k) {
    if (k <= 0) return 0;
    if (k < 1) return k * k / 2;
    if (k < 5) return 0.5 + (k - 1);
    if (k < 7) {
        const u = k - 5;
        return 4.5 + u - u * u / 4;
    }
    return 5.5;
}

function flowClock(t) {
    const n = Math.floor(t / SURGE_P);
    return t + SURGE_GAIN * (n * 5.5 + surgeArea((t - n * SURGE_P) - SURGE_AT));
}
const FLOW_V = 110;


const surf = (top) => top - DEPTH;


function nappe(xe, yu, yl, f, dir) {
    return [xe + dir * FALL_DX * Math.sqrt(f), surf(yu) + (yl - yu) * f];
}




const RIDERS = [
    ['duck', 0, 0],
    ['plank', 0, 9],
    ['leaves', 0, 17.5],
    ['bottle', 1, 4.5],
    ['tyre', 1, 13],
    ['can', 1, 21]
];
const LAP = 26;
const FALL_T = 0.5;

const LEGS = []; {
    let acc = 0;
    for (let s = 0; s < 4; s++) {
        const [, x0, x1, top] = STEPS[s];
        const a = s === 0 ? -80 : x0;
        const b = s === 3 ? 2040 : x1;
        const dur = (b - a) / FLOW_V * (s === 3 ? 1.8 : 1);
        LEGS.push({
            s,
            a,
            b,
            top,
            t0: acc,
            t1: acc + dur
        });
        acc += dur;
        if (s < 3) {
            LEGS.push({
                s,
                fall: true,
                xe: x1,
                yu: top,
                yl: STEPS[s + 1][3],
                t0: acc,
                t1: acc + FALL_T
            });
            acc += FALL_T;
        }
    }
}
const SINK_T = 1.6;
const RUN_T = LEGS[LEGS.length - 1].t1;

function riderAt(fc, r) {
    const [, side, ph] = RIDERS[r];
    let u = (fc + ph) % LAP;
    const dir = side ? -1 : 1;
    const X = (x) => side ? W - x : x;
    if (u > RUN_T + SINK_T) return null;
    if (u > RUN_T) {

        const k = (u - RUN_T) / SINK_T;
        return {
            x: X(2040 + 90 * Math.sin(k * 5)),
            y: surf(FL) + k * 40,
            a: dir * k * 9,
            k: 1 - k
        };
    }
    for (const L of LEGS) {
        if (u > L.t1) continue;
        const f = (u - L.t0) / (L.t1 - L.t0);
        if (L.fall) {
            const [x, y] = nappe(L.xe, L.yu, L.yl, f, 1);
            return {
                x: X(x),
                y,
                a: dir * f * 1.4,
                k: 1
            };
        }
        const x = L.a + (L.b - L.a) * f;
        const bob = Math.sin(fc * 2.3 + r * 1.7) * 3;
        const spin = L.s === 3 ? f * 3 : Math.sin(fc * 0.9 + r) * 0.15;
        return {
            x: X(x),
            y: surf(L.top) + bob,
            a: dir * spin,
            k: x < 0 ? Math.max(0, 1 + x / 80) : 1
        };
    }
    return null;
}


const OUTLETS = [
    [308, 1168, 1660],
    [1276, 1378, 1840]
];

const CUR_X0 = 1988,
    CUR_X1 = 2412,
    CUR_Y0 = 1656;

const MOUTH_Y = 1414,
    MOUTH_R = 226;

const BROKE_X = 312;
const CURTAIN_LINES = [];
for (let q = 0; q < 34; q++) CURTAIN_LINES.push(rr(0, 1), rr(16, 60), rr(20, 90), rr(0.8, 1.3), rr(0.5, 1));


const ROOMS = [{
        k: 'pipe',
        x: 860,
        y: 1690,
        w: 340,
        h: 150,
        flip: false
    },
    {
        k: 'pipe',
        x: W - 1200,
        y: 1690,
        w: 340,
        h: 150,
        flip: true
    },
    {
        k: 'falls',
        x: CUR_X0 + 4,
        y: 1690,
        w: CUR_X1 - CUR_X0 - 8,
        h: FL - 1690
    },
];



const SHAFTS = [
    [900, 1200, 520, 840, 1300, 1840],
    [W - 1200, W - 900, 520, W - 1300, W - 840, 1840],
    [2060, 2340, 520, 1990, 2410, 1660],
];

const LAMPS = [
    [300, 1350, 0],
    [W - 300, 1350, 0],
    [1650, 1530, 1],
    [W - 1650, 1530, 0],
    [MID, 1350, 0]
];

const WARN = [MID, 1090];


const RAIN = [];
for (let q = 0; q < 60; q++) RAIN.push(rnd(), rnd(), rr(0.8, 1.2), (rnd() * 3) | 0);
const SPRAY = [];
for (let q = 0; q < 48; q++) SPRAY.push(rnd(), rr(-1, 1), rr(0.5, 1), rnd());




const BG = {};

function cache(map) {
    return once(map, () => ({
        lbAt: -1,
        wa: ROOMS.map(() => 1),
        waT: -1
    }));
}
const tierOf = (game) => (game && game.q && game.q.tier) || 0;
const timeOf = (game) => (game && game.time && game.time.elapsed) || 0;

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

function grad(ctx, c, key, build) {
    const stamp = key + '$ctx';
    if (c[stamp] !== ctx) {
        c[key] = build(ctx);
        c[stamp] = ctx;
    }
    return c[key];
}

function unitGlow(ctx, c, key, stops) {
    return grad(ctx, c, key, (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        for (const [k, col] of stops) rg.addColorStop(k, col);
        return rg;
    });
}

function blob(g, fill, x, y, r, sy = 1) {
    g.save();
    g.translate(x, y);
    g.scale(r, r * sy);
    g.fillStyle = fill;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
}

function mkCanvas(w, h) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
}




const TEX_V = [128, 256],
    TEX_H = [256, 40];
let WV = null,
    WH = null;

function wrapRect(g, x, y, w, h, tw, th) {
    for (const ox of [0, -tw, tw])
        for (const oy of [0, -th, th]) {
            if (x + ox + w < 0 || x + ox > tw || y + oy + h < 0 || y + oy > th) continue;
            g.fillRect(x + ox, y + oy, w, h);
        }
}

function waterV() {
    if (WV !== null || typeof document === 'undefined') return WV;
    try {
        const [tw, th] = TEX_V;
        WV = mkCanvas(tw, th);
        const g = WV.getContext('2d');
        g.fillStyle = 'rgb(30,56,53)';
        g.fillRect(0, 0, tw, th);
        let n = 0x3A11;
        const h = () => hash((n = (n + 0x9E3779B9) | 0));

        for (let k = 0; k < 14; k++) {
            g.fillStyle = h() < 0.5 ? `rgba(0,10,10,${0.1 + 0.15 * h()})` : `rgba(110,160,150,${0.06 + 0.1 * h()})`;
            wrapRect(g, h() * tw, 0, 4 + h() * 18, th, tw, th);
        }

        for (let k = 0; k < 420; k++) {
            const x = h() * tw,
                y = h() * th,
                len = 8 + h() * h() * 110,
                w = 0.8 + h() * 2.2,
                a = 0.05 + 0.28 * h();
            g.fillStyle = `rgba(170,215,205,${a})`;
            wrapRect(g, x, y, w, len, tw, th);
            if (len > 60) {
                g.fillStyle = `rgba(225,245,240,${a * 0.9})`;
                wrapRect(g, x + w * 0.3, y + len * 0.2, 0.8, len * 0.6, tw, th);
            }
        }
    } catch (e) {
        WV = false;
    }
    return WV;
}

function waterH() {
    if (WH !== null || typeof document === 'undefined') return WH;
    try {
        const [tw, th] = TEX_H;
        WH = mkCanvas(tw, th);
        const g = WH.getContext('2d');
        g.fillStyle = 'rgba(26,50,47,0.66)';
        g.fillRect(0, 0, tw, th);
        let n = 0x5B07;
        const h = () => hash((n = (n + 0x9E3779B9) | 0));

        for (let k = 0; k < 150; k++) {
            const y = h() * h() * th,
                x = h() * tw,
                len = 6 + h() * 50,
                a = (0.08 + 0.3 * h()) * (1 - y / th * 0.7);
            g.fillStyle = `rgba(175,220,210,${a})`;
            wrapRect(g, x, y, len, 0.8 + h() * 1.4, tw, th);
        }

        for (let k = 0; k < 40; k++) {
            g.fillStyle = `rgba(0,12,12,${0.1 + 0.15 * h()})`;
            wrapRect(g, h() * tw, 4 + h() * (th - 4), 20 + h() * 60, 2 + h() * 3, tw, th);
        }
    } catch (e) {
        WH = false;
    }
    return WH;
}

function pattern(ctx, c, key, tex) {
    if (!tex) return null;
    return grad(ctx, c, key, (g) => g.createPattern(tex, 'repeat'));
}

function scrollFill(ctx, pat, x, y, w, h, ox, oy, k) {
    ctx.save();
    ctx.fillStyle = pat;
    ctx.translate(x, y);
    ctx.scale(k, k);
    const sx = ((ox / k) % TEX_REP + TEX_REP) % TEX_REP,
        sy = ((oy / k) % TEX_REP + TEX_REP) % TEX_REP;
    ctx.translate(sx, sy);
    ctx.fillRect(-sx, -sy, w / k, h / k);
    ctx.restore();
}
const TEX_REP = 256 * 128;



function lampLevel(t, k) {
    let v = 0.9 + 0.05 * Math.sin(t * 7.7 + k * 2.3) + 0.04 * Math.sin(t * 19.3 + k);
    if (LAMPS[k][2]) {
        const slot = Math.floor(t * 0.4);
        if (hash(slot * 41 + k * 13) < 0.45) v *= hash(Math.floor(t * 12) * 19 + k * 7) < 0.4 ? 0.06 : 1;
    }
    return v;
}

const dayLevel = (t) => 0.85 + 0.09 * Math.sin(t * 0.19) + 0.05 * Math.sin(t * 0.47 + 1.3);







const LB_S = 1 / 8,
    LB_Y = -100,
    LB_H = 2600;
const LW = Math.ceil(W * LB_S),
    LH = Math.ceil(LB_H * LB_S);
const AMB = 'rgb(50,60,58)';
const AMB_L = 0.24;

function buildBase(c) {
    const cv = mkCanvas(LW, LH);
    const g = cv.getContext('2d');
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);
    g.fillStyle = AMB;
    g.fillRect(0, LB_Y, W, LB_H);
    const cg = g.createLinearGradient(0, LB_Y, 0, 760);
    cg.addColorStop(0, 'rgb(14,18,18)');
    cg.addColorStop(1, AMB);
    g.fillStyle = cg;
    g.fillRect(0, LB_Y, W, 860);

    const dg = g.createLinearGradient(0, 1900, 0, H);
    dg.addColorStop(0, AMB);
    dg.addColorStop(1, 'rgb(14,18,18)');
    g.fillStyle = dg;
    g.fillRect(0, 1900, W, H - 1900);

    g.globalCompositeOperation = 'lighter';
    const day = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    day.addColorStop(0, 'rgba(200,205,200,0.95)');
    day.addColorStop(1, 'rgba(0,0,0,0)');
    for (const [a, b, y] of SHAFTS) blob(g, day, (a + b) / 2, y - 90, (b - a) * 0.9, 0.6);
    g.globalCompositeOperation = 'source-over';
    c.base = cv;

    const sv = mkCanvas(LW, LH);
    const h = sv.getContext('2d');
    h.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);
    h.fillStyle = 'rgb(150,160,155)';
    for (const [ax0, ax1, ay, bx0, bx1, by] of SHAFTS) {
        h.globalAlpha = 0.06;
        for (let k = 0; k < 14; k++) {
            const i = k * 11;
            h.beginPath();
            h.moveTo(ax0 + i, ay - 40);
            h.lineTo(ax1 - i, ay - 40);
            h.lineTo(bx1 - i * 1.5, by);
            h.lineTo(bx0 + i * 1.5, by);
            h.closePath();
            h.fill();
        }
    }
    h.globalAlpha = 1;
    h.globalCompositeOperation = 'destination-in';
    const fg = h.createLinearGradient(0, 480, 0, 1840);
    fg.addColorStop(0, 'rgba(0,0,0,1)');
    fg.addColorStop(0.6, 'rgba(0,0,0,0.6)');
    fg.addColorStop(1, 'rgba(0,0,0,0.75)');
    h.fillStyle = fg;
    h.fillRect(0, LB_Y, W, LB_H);
    c.shafts = sv;
}

function lightBuffer(c, t, tier) {
    if (c.lbFail || typeof document === 'undefined') return null;
    if (!c.lb) {
        try {
            buildBase(c);
            c.lb = mkCanvas(LW, LH);
            c.lbg = c.lb.getContext('2d');
        } catch (e) {
            c.lbFail = true;
            return null;
        }
    }
    const every = tier === 0 ? 0 : tier === 1 ? 1 / 30 : 1 / 15;
    if (c.lbAt >= 0 && t >= c.lbAt && t - c.lbAt <= every) return c.lb;
    c.lbAt = t;
    const g = c.lbg;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.drawImage(c.base, 0, 0);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = dayLevel(t);
    g.drawImage(c.shafts, 0, 0);
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);

    const pool = unitGlow(g, c, 'pool', [
        [0, 'rgba(190,200,190,0.7)'],
        [0.55, 'rgba(120,130,125,0.25)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    for (const [, , , bx0, bx1, by] of SHAFTS) blob(g, pool, (bx0 + bx1) / 2, by - 10, (bx1 - bx0) * 0.75, 0.25);

    const lamp = unitGlow(g, c, 'lamp', [
        [0, 'rgba(255,190,110,0.95)'],
        [0.2, 'rgba(230,150,70,0.6)'],
        [0.55, 'rgba(130,85,40,0.25)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    for (let k = 0; k < LAMPS.length; k++) {
        g.globalAlpha = lampLevel(t, k);
        blob(g, lamp, LAMPS[k][0], LAMPS[k][1] + 60, 420, 0.9);
    }

    const fc = flowClock(t);
    const sh = unitGlow(g, c, 'shim', [
        [0, 'rgba(120,190,180,0.6)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    for (let s = 0; s < 3; s++) {
        for (const side of [0, 1]) {
            const x = STEPS[s][2] + 60,
                y = STEPS[s + 1][3] - 70;
            g.globalAlpha = 0.45 + 0.25 * Math.sin(fc * 3.1 + s * 2 + side * 1.3);
            blob(g, sh, side ? W - x : x, y, 180, 0.7);
        }
    }
    const sg = surge(t);
    g.globalAlpha = 0.55 + 0.25 * Math.sin(fc * 2.3) + 0.3 * sg;
    blob(g, sh, MID, 1950, 520, 0.6);

    const warn = sg > 0 || ((t % SURGE_P) - SURGE_AT > -2 && (t % SURGE_P) < SURGE_AT);
    if (warn) {
        const ph = t * 6;
        g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.cos(ph));
        blob(g, unitGlow(g, c, 'warn', [
                [0, 'rgba(255,170,40,0.95)'],
                [0.4, 'rgba(200,110,20,0.4)'],
                [1, 'rgba(0,0,0,0)']
            ]),
            WARN[0] + Math.cos(ph) * 160, WARN[1] + 80, 520, 0.8);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return c.lb;
}

function lightAt(x, y, t) {
    let l = AMB_L;
    for (let k = 0; k < LAMPS.length; k++) {
        const dx = x - LAMPS[k][0],
            dy = y - LAMPS[k][1] - 60;
        if (dx > 420 || dx < -420 || dy > 420 || dy < -420) continue;
        const d = Math.sqrt(dx * dx + dy * dy) / 420;
        if (d < 1) l += 0.8 * lampLevel(t, k) * (1 - d) * (1 - d);
    }
    for (const [ax0, ax1, ay, bx0, bx1, by] of SHAFTS) {
        if (y < ay || y > by + 20) continue;
        const f = (y - ay) / (by - ay);
        if (x > ax0 + (bx0 - ax0) * f && x < ax1 + (bx1 - ax1) * f) {
            l += 0.5 * dayLevel(t);
            break;
        }
    }
    return l > 1 ? 1 : l;
}



const LIT_S = 0.5;

function litSprite(c, k, im, x, y, w, h, flip, lb) {
    const key = 'lit' + k;
    if (c[key] === false) return null;
    try {
        if (!c[key]) c[key] = mkCanvas(Math.ceil(w * LIT_S), Math.ceil(h * LIT_S));
        const cv = c[key],
            g = cv.getContext('2d');
        g.globalCompositeOperation = 'copy';
        g.setTransform(1, 0, 0, 1, 0, 0);
        if (flip) {
            g.translate(cv.width, 0);
            g.scale(-1, 1);
        }
        g.drawImage(im, 0, 0, cv.width, cv.height);
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'multiply';
        g.drawImage(lb, x * LB_S, (y - LB_Y) * LB_S, w * LB_S, h * LB_S, 0, 0, cv.width, cv.height);
        g.globalCompositeOperation = 'destination-in';
        if (flip) {
            g.translate(cv.width, 0);
            g.scale(-1, 1);
        }
        g.drawImage(im, 0, 0, cv.width, cv.height);
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'source-over';
        return cv;
    } catch (e) {
        c[key] = false;
        return null;
    }
}



function eyes(game) {
    const players = game && game.players;
    if (!players) return null;
    const net = game.online && game.net && game.net.playing ? game.net : null;
    if (net && typeof net.slot === 'number') return [players[net.slot | 0]];
    return players;
}

function inside(p, r) {
    return p && !p.dead && p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h + 4;
}



const STEPS_S = 0.5;

function stepsCanvas(c) {
    if (c.steps !== undefined) return c.steps;
    const cc = img('conc');
    if (!cc || typeof document === 'undefined') return null;
    try {
        const cv = mkCanvas(2200 * STEPS_S, (H - STEP_Y0) * STEPS_S);
        const g = cv.getContext('2d');
        g.setTransform(STEPS_S, 0, 0, STEPS_S, 0, -STEP_Y0 * STEPS_S);
        const kx = iwOf(cc) / 2200,
            ky = ihOf(cc) / (H - STEP_Y0);
        for (const [, x0, x1, top] of STEPS) {
            g.drawImage(cc, x0 * kx, (top - STEP_Y0) * ky, (x1 - x0) * kx, (H - top) * ky, x0, top, x1 - x0, H - top);

            const wg = g.createLinearGradient(0, top, 0, top + 70);
            wg.addColorStop(0, 'rgba(12,22,18,0.75)');
            wg.addColorStop(0.35, 'rgba(30,60,36,0.45)');
            wg.addColorStop(1, 'rgba(30,60,36,0)');
            g.fillStyle = wg;
            g.fillRect(x0, top, x1 - x0, 70);

            const dg = g.createLinearGradient(0, top + 60, 0, H);
            dg.addColorStop(0, 'rgba(0,0,0,0)');
            dg.addColorStop(1, 'rgba(0,0,0,0.55)');
            g.fillStyle = dg;
            g.fillRect(x0, top + 60, x1 - x0, H - top - 60);

            g.fillStyle = 'rgba(190,195,180,0.35)';
            g.fillRect(x0, top, x1 - x0, 4);
            if (x1 < 2200) {
                g.fillStyle = 'rgba(200,205,190,0.22)';
                g.fillRect(x1 - 5, top, 5, 80);
                g.fillStyle = 'rgba(0,0,0,0.5)';
                g.fillRect(x1 - 2, top + 80, 4, H - top - 80);
            }
        }
        c.steps = cv;
    } catch (e) {
        c.steps = null;
    }
    return c.steps;
}



const WALK_L = 600;
let WALK = null;

function walkCanvas() {
    if (WALK !== null || typeof document === 'undefined') return WALK;
    try {
        WALK = mkCanvas(WALK_L, FT + 10);
        paintWalk(WALK.getContext('2d'), 0, 0, WALK_L, FT);
    } catch (e) {
        WALK = false;
    }
    return WALK;
}

function drawWalk(ctx, x, y, w, h) {
    const wc = h === FT && w <= WALK_L ? walkCanvas() : null;
    if (wc) ctx.drawImage(wc, 0, 0, w, FT + 10, x, y, w, FT + 10);
    else paintWalk(ctx, x, y, w, h);
}

function paintWalk(ctx, x, y, w, h) {
    ctx.fillStyle = '#2c3330';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#968e74';
    ctx.fillRect(x, y, w, 5);
    ctx.fillStyle = '#1a201d';
    for (let u = x + 8; u < x + w - 6; u += 16) ctx.fillRect(u, y + 9, 8, h - 13);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x, y + h, w, 10);
}

function drawRail(ctx, x0, x1, y) {
    ctx.fillStyle = '#4a4f48';
    ctx.fillRect(x0, y - 62, x1 - x0, 5);
    ctx.fillRect(x0, y - 32, x1 - x0, 3);
    for (let u = x0; u <= x1 - 4; u += 110) ctx.fillRect(u, y - 62, 4, 62);
}


function nappePath(ctx, xe, yu, yl, dir, thick) {
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
        const [x, y] = nappe(xe, yu, yl, i / 8, 1);
        const px = xe + dir * (x - xe);
        if (i === 0) ctx.moveTo(px - dir * 4, y);
        else ctx.lineTo(px + dir * 3, y);
    }
    for (let i = 8; i >= 0; i--) {
        const [x, y] = nappe(xe, yu, yl, i / 8, 1);
        const px = xe + dir * (x - xe);
        ctx.lineTo(px - dir * thick * (1 - 0.4 * i / 8), y + (i === 0 ? DEPTH : 0));
    }
    ctx.closePath();
}


export default {
    name: N_('THE STORM DRAIN'),
    images: Object.values(IMGS),
    music: 'drain',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
        x: 380,
        y: 1660 - 60
    }, {
        x: W - 380,
        y: 1660 - 60
    }],

    stims: [{
        x: 1850,
        y: FL
    }, {
        x: W - 1850,
        y: FL
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,
    opaqueBack: true,





    drawBack(ctx, game, map) {
        const t = timeOf(game);

        ctx.fillStyle = '#0b100f';
        if (inCull(game, -900, -400, 900, H + 800)) ctx.fillRect(-900, -400, 900, H + 800);
        if (inCull(game, W, -400, 900, H + 800)) ctx.fillRect(W, -400, 900, H + 800);
        if (inCull(game, 0, H, W, 400)) ctx.fillRect(0, H, W, 400);
        const pl = img('plate'),
            sp = img('strip');
        if (pl) {
            const iw = iwOf(pl),
                ih = ihOf(pl);
            const ks = iw / 2200,
                kt = ih / 2200;
            for (const flip of [false, true]) {
                if (flip) {
                    ctx.save();
                    ctx.translate(W, 0);
                    ctx.scale(-1, 1);
                }
                for (const [x, y, w, h] of PLATE_PARTS[flip ? 1 : 0]) {
                    if (!inCull(game, flip ? W - x - w : x, y, w, h)) continue;
                    ctx.drawImage(pl, x * ks, (y - 300) * kt, w * ks, h * kt, x, y, w, h);
                }
                if (flip) ctx.restore();
            }

            const [sx, sy, sw] = R.strip;
            if (inCull(game, sx, sy, sw, FL - sy)) {
                if (sp) ctx.drawImage(sp, 0, 0, iwOf(sp), ihOf(sp) * (FL - sy) / R.strip[3], sx, sy, sw, FL - sy);
                else blit(ctx, pl, W - 2200, 300, 2200, 2200, true);
            }
            if (inCull(game, 0, -100, W, 400)) {
                const k = 6;
                ctx.drawImage(pl, 0, 0, iw, k, 0, -100, 2200, 402);
                ctx.save();
                ctx.translate(W, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(pl, 0, 0, iw, k, 0, -100, 2200, 402);
                ctx.restore();
                if (sp) ctx.drawImage(sp, 0, 0, iwOf(sp), k, R.strip[0], -100, R.strip[2], 402);
            }
        } else {
            ctx.fillStyle = '#5a3a2c';
            ctx.fillRect(0, 300, W, FL - 300);
            ctx.fillStyle = '#0d0f0f';
            ctx.beginPath();
            ctx.arc(MID, 1410, 230, 0, TAU);
            ctx.fill();
        }
        ctx.fillStyle = '#070909';
        if (inCull(game, -900, -400, W + 1800, 300)) ctx.fillRect(-900, -400, W + 1800, 300);

        const wh = img('wheel');
        if (wh) {
            const [x, y, w, h] = R.wheel;
            if (inCull(game, x, y, w, h)) ctx.drawImage(wh, x, y, w, h);
            if (inCull(game, W - x - w, y, w, h)) blit(ctx, wh, W - x - w, y, w, h, true);
        }

        const fc = flowClock(t);
        const pv = pattern(ctx, cache(map), 'patV', waterV());
        for (const [x, y, top] of OUTLETS) {
            for (const xx of [x, W - x]) {
                const h = surf(top) - y;
                if (!inCull(game, xx - 10, y, 20, h)) continue;
                ctx.globalAlpha = 0.85;
                if (pv) scrollFill(ctx, pv, xx - 5, y, 10, h, xx, -fc * 300, 1);
                else {
                    ctx.fillStyle = 'rgba(60,95,88,0.8)';
                    ctx.fillRect(xx - 4, y, 8, h);
                }
                ctx.globalAlpha = 1;
            }
        }
    },





    drawSlabs(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        const off = (i) => {
            const s = slabs[i];
            return [s.x + (s.ox || 0), s.y + (s.oy || 0), s];
        };


        const st = stepsCanvas(c);
        for (const [i, x0, x1, top] of STEPS) {
            for (const side of [0, 1]) {
                const j = i === 0 ? 0 : i + side;
                const [sx, sy] = off(j);
                const dx = sx - SLABS[j].x,
                    dy = sy - SLABS[j].y;
                const wx = side ? W - x1 : x0;
                if (!inCull(game, wx + dx, top + dy, x1 - x0, H - top)) continue;
                if (st) {
                    const sxp = x0 * STEPS_S,
                        syp = (top - STEP_Y0) * STEPS_S,
                        swp = (x1 - x0) * STEPS_S,
                        shp = (H - top) * STEPS_S;
                    if (!side) ctx.drawImage(st, sxp, syp, swp, shp, x0 + dx, top + dy, x1 - x0, H - top);
                    else {
                        ctx.save();
                        ctx.translate(W + dx, dy);
                        ctx.scale(-1, 1);
                        ctx.drawImage(st, sxp, syp, swp, shp, x0, top, x1 - x0, H - top);
                        ctx.restore();
                    }
                } else {
                    ctx.fillStyle = '#4e544e';
                    ctx.fillRect(wx + dx, top + dy, x1 - x0, H - top);
                }
            }
        }


        const pin = img('pipein');
        for (let k = 0; k < 2; k++) {
            const rm = ROOMS[k];
            const show = (1 - c.wa[k]) / 0.7;
            if (show <= 0.01 || !inCull(game, rm.x, rm.y, rm.w, rm.h)) continue;
            ctx.globalAlpha = Math.min(1, show);
            if (pin) blit(ctx, pin, rm.x, rm.y, rm.w, rm.h, rm.flip);
            else {
                ctx.fillStyle = '#26292a';
                ctx.fillRect(rm.x, rm.y, rm.w, rm.h);
            }
            ctx.globalAlpha = 1;
        }


        ctx.strokeStyle = '#232826';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            const [x, y, s] = off(i);
            if (k === 'walk' || k === 'land' || k === 'grate') {
                if (!inCull(game, x, 720, s.w, y - 720)) continue;
                ctx.moveTo(x + 14, y);
                ctx.lineTo(x + 14, 720);
                ctx.moveTo(x + s.w - 14, y);
                ctx.lineTo(x + s.w - 14, 720);
            } else if (k === 'gantry') {
                if (!inCull(game, x, y, s.w, 200)) continue;
                const wx = SIDE[i] === 1 ? x + s.w : x;
                ctx.moveTo(wx, y + 160);
                ctx.lineTo(wx + (SIDE[i] === 1 ? -s.w * 0.7 : s.w * 0.7), y + FT);
            } else if (k === 'valve') {
                if (!inCull(game, x, y, s.w, FL - y)) continue;
                ctx.moveTo(x + s.w / 2, y + FT);
                ctx.lineTo(x + s.w / 2, FL);
            }
        }
        ctx.stroke();
        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            if (k !== 'walk' && k !== 'land' && k !== 'grate' && k !== 'gantry' && k !== 'valve') continue;
            const [x, y, s] = off(i);
            if (!inCull(game, x, y - 70, s.w, s.h + 90)) continue;
            if (k === 'walk' || k === 'grate') drawRail(ctx, x, x + s.w, y);
            drawWalk(ctx, x, y, s.w, s.h);
        }

        {
            const i = KIND.indexOf('lip');
            const [x, y, s] = off(i);
            if (inCull(game, x, y, s.w, 60)) {
                const cc = img('conc');
                if (cc) ctx.drawImage(cc, 0, 0, iwOf(cc) * 0.2, ihOf(cc) * 0.04, x, y, s.w, s.h);
                else {
                    ctx.fillStyle = '#6a6c62';
                    ctx.fillRect(x, y, s.w, s.h);
                }
                ctx.fillStyle = 'rgba(190,195,180,0.35)';
                ctx.fillRect(x, y, s.w, 4);
                ctx.fillStyle = 'rgba(0,0,0,0.45)';
                ctx.fillRect(x, y + s.h, s.w, 16);
            }
        }

        if (inCull(game, MID - 230, 1560, 460, 100)) {
            const pv = pattern(ctx, c, 'patV', waterV());
            ctx.save();
            ctx.beginPath();
            ctx.arc(MID, MOUTH_Y, MOUTH_R, 0, Math.PI);
            ctx.closePath();
            ctx.clip();
            const wy = MOUTH_Y + MOUTH_R - 44 - 10 * surge(t);
            if (pv) scrollFill(ctx, pv, MID - MOUTH_R, wy, MOUTH_R * 2, 60, 0, -flowClock(t) * 90, 1.3);
            else {
                ctx.fillStyle = 'rgb(36,64,60)';
                ctx.fillRect(MID - MOUTH_R, wy, MOUTH_R * 2, 60);
            }
            ctx.fillStyle = 'rgba(200,232,224,0.6)';
            ctx.fillRect(MID - MOUTH_R, wy, MOUTH_R * 2, 2.5);
            ctx.restore();
        }

        if (inCull(game, WARN[0] - 30, WARN[1] - 20, 60, 40)) {
            ctx.fillStyle = '#2a2a24';
            ctx.fillRect(WARN[0] - 20, WARN[1] - 4, 40, 8);
            ctx.fillStyle = '#6a4a10';
            ctx.beginPath();
            ctx.arc(WARN[0], WARN[1] - 4, 13, Math.PI, 0);
            ctx.fill();
        }


        const lb = lightBuffer(c, t, tier);
        if (lb) {
            ctx.globalCompositeOperation = 'multiply';
            ctx.drawImage(lb, 0, LB_Y, W, LB_H);
            ctx.globalCompositeOperation = 'source-over';
        }
        c.lbNow = lb;

        ctx.globalCompositeOperation = 'lighter';

        if (c.shafts && tier < 2) {
            ctx.globalAlpha = 0.26 * dayLevel(t);
            for (const [ax0, ax1, ay, bx0, bx1, by] of SHAFTS) {
                const x0 = Math.min(ax0, bx0) - 40,
                    x1 = Math.max(ax1, bx1) + 40,
                    y0 = ay - 60;
                if (!inCull(game, x0, y0, x1 - x0, by - y0)) continue;
                ctx.drawImage(c.shafts, x0 * LB_S, (y0 - LB_Y) * LB_S, (x1 - x0) * LB_S, (by - y0) * LB_S, x0, y0, x1 - x0, by - y0);
            }
        }

        const halo = unitGlow(ctx, c, 'halo', [
            [0, 'rgba(255,215,160,0.6)'],
            [0.3, 'rgba(230,160,90,0.18)'],
            [1, 'rgba(200,140,80,0)']
        ]);
        for (let k = 0; k < LAMPS.length; k++) {
            const [x, y] = LAMPS[k];
            if (!inCull(game, x - 150, y - 150, 300, 300)) continue;
            ctx.globalAlpha = lampLevel(t, k);
            ctx.fillStyle = 'rgba(255,225,170,0.95)';
            ctx.fillRect(x - 9, y - 6, 18, 12);
            if (tier < 2) blob(ctx, halo, x, y, 130);
        }

        const sg = surge(t);
        const pre = (t % SURGE_P) - SURGE_AT;
        if ((sg > 0 || (pre > -2 && pre < 0)) && inCull(game, WARN[0] - 200, WARN[1] - 100, 400, 200)) {
            const ph = t * 6;
            ctx.globalAlpha = 0.6 + 0.4 * Math.abs(Math.cos(ph));
            const wl = unitGlow(ctx, c, 'warnl', [
                [0, 'rgba(255,190,60,0.95)'],
                [0.3, 'rgba(255,140,30,0.35)'],
                [1, 'rgba(255,120,20,0)']
            ]);
            blob(ctx, wl, WARN[0], WARN[1] - 6, 50);
            blob(ctx, wl, WARN[0] + Math.cos(ph) * 120, WARN[1] - 6, 20 + 140 * Math.abs(Math.cos(ph)), 0.14);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        ctx.fillStyle = 'rgba(225,235,220,0.32)';
        for (let i = 0; i < n; i++) {
            const k = KIND[i];
            if (k === 'weir' || k === 'sump') continue;
            const [x, y, s] = off(i);
            if (inCull(game, x, y, s.w, 4)) ctx.fillRect(x + 2, y, s.w - 4, 3);
        }
    },





    drawFront(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const players = game && game.players;
        const fc = flowClock(t);
        const sg = surge(t);
        const slabs = map.slabs;
        const oxOf = (i) => (slabs[i] && slabs[i].ox) || 0;


        if (players && tier < 2) {
            const shade = unitGlow(ctx, c, 'shade', [
                [0, 'rgba(44,54,52,1)'],
                [0.75, 'rgba(44,54,52,0.85)'],
                [1, 'rgba(255,255,255,0)']
            ]);
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                const r = p.radius || 54;
                if (!inCull(game, p.x - r * 2, p.y - r * 2, r * 4, r * 4)) continue;
                const l = lightAt(p.x, p.y, t);
                if (l >= 0.95) continue;
                ctx.globalCompositeOperation = 'multiply';
                ctx.globalAlpha = 0.5 * (1 - l);
                blob(ctx, shade, p.x, p.y, r * 1.3);
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1;
            }
        }


        for (let r = 0; r < RIDERS.length; r++) {
            const p = riderAt(fc, r);
            if (!p || p.k <= 0) continue;
            const [w, h] = DEBRIS[RIDERS[r][0]];
            if (!inCull(game, p.x - w, p.y - h, w * 2, h * 2)) continue;
            const im = img(RIDERS[r][0]);
            ctx.save();
            ctx.globalAlpha = p.k * 0.9;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.a);
            if (RIDERS[r][1]) ctx.scale(-1, 1);
            if (im) ctx.drawImage(im, -w / 2, -h * 0.62, w, h);
            else {
                ctx.fillStyle = '#c8a040';
                ctx.fillRect(-w / 2, -h * 0.6, w, h * 0.7);
            }
            ctx.restore();
        }


        const patH = pattern(ctx, c, 'patH', waterH());
        const patV = pattern(ctx, c, 'patV', waterV());
        const run = fc * FLOW_V;
        const band = (x0, x1, y, dir) => {
            if (patH) scrollFill(ctx, patH, x0, y, x1 - x0, DEPTH + 6, dir * run, 0, 1.4);
            else {
                ctx.fillStyle = 'rgba(26,50,47,0.66)';
                ctx.fillRect(x0, y, x1 - x0, DEPTH + 6);
            }
        };
        for (const [i, x0, x1, top] of STEPS) {
            for (const side of [0, 1]) {
                if (i === 0 && side) continue;
                const j = i === 0 ? 0 : i + side;
                const dx = oxOf(j);
                const a = i === 0 ? 1760 : side ? W - x1 : x0;
                const b = i === 0 ? W - 1760 : side ? W - x0 : x1;
                const y = surf(top);
                if (!inCull(game, a + dx, y - 6, b - a, DEPTH + 14)) continue;
                if (i === 0) {

                    band(a + dx, MID + dx, y, 1);
                    band(MID + dx, b + dx, y, -1);
                } else band(a + dx, b + dx, y, side ? -1 : 1);
                ctx.fillStyle = 'rgba(190,225,215,0.42)';
                ctx.fillRect(a + dx, y, b - a, 2);
            }
        }

        const foam = unitGlow(ctx, c, 'foam', [
            [0, 'rgba(230,245,240,0.75)'],
            [0.5, 'rgba(180,215,205,0.3)'],
            [1, 'rgba(160,200,190,0)']
        ]);
        for (let s = 0; s < 3; s++) {
            const [i, , x1, yu] = STEPS[s];
            const yl = STEPS[s + 1][3];
            for (const side of [0, 1]) {
                const dir = side ? -1 : 1;
                const dx = oxOf(i + side);
                const xe = (side ? W - x1 : x1) + dx;
                if (!inCull(game, xe - FALL_DX - 60, surf(yu) - 10, FALL_DX * 2 + 120, yl - yu + 40)) continue;
                const th = 22 + 8 * sg;
                nappePath(ctx, xe, yu, yl, dir, th);
                if (patV) {
                    ctx.save();
                    ctx.clip();
                    scrollFill(ctx, patV, xe - FALL_DX - th, surf(yu) - 4, FALL_DX * 2 + th * 2, yl - yu + 30, 0, -fc * 340, 1.2);
                    ctx.restore();
                } else {
                    ctx.fillStyle = 'rgba(40,72,68,0.85)';
                    ctx.fill();
                }

                ctx.strokeStyle = 'rgba(205,235,228,0.55)';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                for (let k = 0; k <= 4; k++) {
                    const [x, y] = nappe(xe, yu, yl, k / 12, 1);
                    const px = xe + dir * (x - xe) + dir * 2;
                    if (k === 0) ctx.moveTo(px - dir * 14, y + 1);
                    else ctx.lineTo(px, y);
                }
                ctx.stroke();

                const [lx] = nappe(xe, yu, yl, 1, 1);
                const fx = xe + dir * (lx - xe);
                ctx.globalAlpha = 0.75 + 0.25 * Math.sin(fc * 9 + s + side);
                blob(ctx, foam, fx + dir * 10, surf(yl) + 2, 46 + 10 * sg + 6 * Math.sin(fc * 5 + s), 0.28);
                ctx.globalAlpha = 1;
            }
        }


        if (tier === 0) {
            ctx.fillStyle = 'rgba(210,235,230,0.6)';
            ctx.beginPath();
            for (let q = 0; q < SPRAY.length; q += 4) {
                const u = SPRAY[q],
                    vx = SPRAY[q + 1],
                    vy = SPRAY[q + 2],
                    ph = SPRAY[q + 3];
                const s = (q >> 2) % 3,
                    side = (q >> 3) & 1;
                const [, , x1, yu] = STEPS[s];
                const yl = STEPS[s + 1][3];
                const dir = side ? -1 : 1;
                const xe = side ? W - x1 : x1;
                const [lx] = nappe(xe, yu, yl, 1, 1);
                const k = (fc * 1.6 + ph) % 1;
                const x = xe + dir * (lx - xe) + dir * 10 + vx * 50 * k;
                const y = surf(yl) - vy * 70 * k + 120 * k * k;
                if (!inCull(game, x - 3, y - 3, 6, 6)) continue;
                const r = 2.2 * (1 - k) + 0.4 + u;
                ctx.moveTo(x + r, y);
                ctx.arc(x, y, r, 0, TAU);
            }
            ctx.fill();
        }


        const NR = tier === 0 ? 60 : tier === 1 ? 30 : 0;
        if (NR) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.24;
            ctx.strokeStyle = 'rgba(210,225,220,1)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            for (let q = 0; q < NR * 4; q += 4) {
                const [ax0, ax1, ay, bx0, bx1, by] = SHAFTS[RAIN[q + 3]];
                const v = (RAIN[q + 1] + t * 0.8 * RAIN[q + 2]) % 1;
                const y = ay + v * (by - ay);
                const x0 = ax0 + (bx0 - ax0) * v,
                    x1 = ax1 + (bx1 - ax1) * v;
                const x = x0 + 20 + RAIN[q] * (x1 - x0 - 40);
                if (!inCull(game, x - 4, y, 8, 36)) continue;
                ctx.moveTo(x, y);
                ctx.lineTo(x - 2, y + 34);
            }
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }



        const ey = eyes(game);
        let dt = c.waT < 0 ? 0 : t - c.waT;
        if (!(dt >= 0) || dt > 0.25) dt = 0.25;
        c.waT = t;
        const lb = c.lbNow;
        for (let k = 0; k < ROOMS.length; k++) {
            const rm = ROOMS[k];
            let inRoom = false;
            if (ey)
                for (let i = 0; i < ey.length; i++)
                    if (inside(ey[i], rm)) {
                        inRoom = true;
                        break;
                    }
            c.wa[k] += ((inRoom ? 0.3 : 1) - c.wa[k]) * Math.min(1, dt * 9);
        }
        const pipe = img('pipe');
        for (let k = 0; k < 2; k++) {
            const rm = ROOMS[k];
            const [px, py, pw, ph] = R.pipe;
            const x = rm.flip ? W - px - pw : px;
            if (!inCull(game, x, py, pw, ph)) continue;
            ctx.globalAlpha = c.wa[k];

            ctx.fillStyle = '#0d1010';
            ctx.beginPath();
            ctx.ellipse(rm.flip ? x + pw - BROKE_X : x + BROKE_X, py + 92, 30, 84, 0, 0, TAU);
            ctx.fill();
            const lit = pipe && lb ? litSprite(c, k, pipe, x, py, pw, ph, rm.flip, lb) : null;
            if (lit) ctx.drawImage(lit, x, py, pw, ph);
            else if (pipe) blit(ctx, pipe, x, py, pw, ph, rm.flip);
            else {
                ctx.fillStyle = '#6e6e66';
                ctx.fillRect(x, py, pw, ph);
            }
            ctx.globalAlpha = 1;
        }

        for (let k = 0; k < 2; k++) {
            const rm = ROOMS[k];
            if (!inCull(game, rm.x, surf(1840), rm.w, DEPTH + 6)) continue;
            ctx.fillStyle = 'rgba(30,56,50,0.55)';
            ctx.fillRect(rm.x, surf(1840), rm.w, DEPTH + 4);
            ctx.fillStyle = 'rgba(190,225,215,0.45)';
            ctx.fillRect(rm.x, surf(1840), rm.w, 2);
        }




        {
            const i = KIND.indexOf('lip');
            const dx = oxOf(i);
            const x0 = CUR_X0 + dx,
                x1 = CUR_X1 + dx,
                y0 = CUR_Y0,
                y1 = surf(FL) + 4;
            if (inCull(game, x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 60)) {
                const a = c.wa[2];
                const v = 1 + 0.5 * sg;
                ctx.save();
                ctx.beginPath();
                ctx.moveTo(x0 + 4, y0 - 6);
                ctx.quadraticCurveTo(x0 - 6, y0 + 14, x0 - 8, y0 + 60);
                ctx.lineTo(x0 - 10 - 6 * sg, y1);
                ctx.lineTo(x1 + 10 + 6 * sg, y1);
                ctx.lineTo(x1 + 8, y0 + 60);
                ctx.quadraticCurveTo(x1 + 6, y0 + 14, x1 - 4, y0 - 6);
                ctx.closePath();
                ctx.clip();
                const bx = x0 - 20,
                    bw = x1 - x0 + 40,
                    by = y0 - 8,
                    bh = y1 - y0 + 8;
                ctx.globalAlpha = a;
                if (patV) {
                    scrollFill(ctx, patV, bx, by, bw, bh, 0, -fc * 560 * v, 1.6);
                    ctx.globalAlpha = a * 0.5;
                    scrollFill(ctx, patV, bx, by, bw, bh, 53, -fc * 800 * v, 2.3);
                } else {
                    ctx.fillStyle = 'rgb(36,64,60)';
                    ctx.fillRect(bx, by, bw, bh);
                }
                ctx.globalAlpha = a;

                ctx.fillStyle = grad(ctx, c, 'curEdge', (g) => {
                    const lg = g.createLinearGradient(CUR_X0 - 20, 0, CUR_X1 + 20, 0);
                    lg.addColorStop(0, 'rgba(4,12,12,0.75)');
                    lg.addColorStop(0.12, 'rgba(4,12,12,0.15)');
                    lg.addColorStop(0.5, 'rgba(160,200,190,0.10)');
                    lg.addColorStop(0.88, 'rgba(4,12,12,0.15)');
                    lg.addColorStop(1, 'rgba(4,12,12,0.75)');
                    return lg;
                });
                ctx.save();
                ctx.translate(dx, 0);
                ctx.fillRect(bx - dx, by, bw, bh);
                ctx.restore();

                ctx.fillStyle = grad(ctx, c, 'curV', (g) => {
                    const lg = g.createLinearGradient(0, CUR_Y0 - 8, 0, surf(FL) + 4);
                    lg.addColorStop(0, 'rgba(215,240,235,0.75)');
                    lg.addColorStop(0.03, 'rgba(160,205,195,0.25)');
                    lg.addColorStop(0.1, 'rgba(0,0,0,0)');
                    lg.addColorStop(0.72, 'rgba(0,0,0,0)');
                    lg.addColorStop(1, 'rgba(200,230,222,0.55)');
                    return lg;
                });
                ctx.fillRect(bx, by, bw, bh);
                ctx.restore();

                ctx.globalAlpha = a;
                for (let q = 0; q < 6; q++) {
                    const fx = x0 + 30 + q * (x1 - x0 - 60) / 5;
                    blob(ctx, foam, fx, y1 - 2, 56 + 16 * sg + 10 * Math.sin(fc * 6 + q * 1.7), 0.3);
                }
                if (tier < 2) {
                    ctx.globalCompositeOperation = 'lighter';
                    const mist = unitGlow(ctx, c, 'mist', [
                        [0, 'rgba(120,145,140,0.2)'],
                        [1, 'rgba(90,115,110,0)']
                    ]);
                    for (let q = 0; q < 3; q++) {
                        const k = (fc * 0.15 + q / 3) % 1;
                        ctx.globalAlpha = a * (1 - k) * (0.7 + 0.6 * sg);
                        blob(ctx, mist, MID + Math.sin(q * 2.1 + fc * 0.3) * 160, y1 - 30 - k * 160, 160 + k * 120, 0.6);
                    }
                    ctx.globalCompositeOperation = 'source-over';
                }
                ctx.globalAlpha = 1;
            }
        }

        frame(ctx, W, H, PAL.edge);
    },
};
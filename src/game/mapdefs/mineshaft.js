/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */







































import {
    N_
} from '../../i18n.js';
import {
    bakedLayer
} from '../../render/bake.js';
import {
    hash
} from './vanilla-kit.js';




function mulberry32(a) {
    return function() {
        a |= 0;
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const TAU = Math.PI * 2;
const W = 4000,
    H = 2560;
const MID = W * 0.5;

const FLOOR = 2260;
const ROOF = 700;
const BACK = 860;
const SH_X0 = 1860;
const SH_X1 = 2140;
const SHEAVE_Y = 840;






const PAL = {
    accent: '#e0a24e',
    slab: '#4a3a2a',
    slabShade: '#241a12',
    bgTop: '#08090b',
    bgMid: '#111013',
    bgLow: '#1a1512',
    rockA: '#221f21',
    rockB: '#1b1819',
    rockEdge: 'rgba(120,108,96,0.16)',
    rockWet: 'rgba(120,150,160,0.07)',
    crack: '#0b0a0b',
    seam: 'rgba(196,188,170,0.14)',
    seamHi: 'rgba(232,224,200,0.20)',
    pyrite: 'rgba(222,172,82,0.42)',
    drift: '#050506',
    driftSet: '#15110d',
    driftSetHi: 'rgba(150,120,84,0.10)',
    shaftDark: '#020203',
    shaftCrib: '#191310',
    shaftCribHi: 'rgba(160,126,84,0.12)',
    guide: '#20242a',
    rope: '#241d16',
    ropeHi: 'rgba(180,150,110,0.22)',
    frame: '#1d1710',
    frameHi: 'rgba(170,138,96,0.14)',
    sheave: '#14171b',
    sheaveHi: 'rgba(150,160,170,0.16)',
    rail: '#3a3630',
    railHi: 'rgba(184,176,160,0.30)',
    sleeper: '#2a2118',
    lamp: 'rgba(255,208,132,0.95)',
    lampCase: '#1b1814',
    water: 'rgba(110,150,162,0.13)',
    drip: 'rgba(150,196,206,0.5)',
    fg: '#030303',
};






const SLABS = [];
const mirror = (s) => ({
    x: W - s.x - s.w,
    y: s.y,
    w: s.w,
    h: s.h
});

function pair(s) {
    SLABS.push(s);
    SLABS.push(mirror(s));
    return SLABS.length - 2;
}

function single(s) {
    SLABS.push(s);
    return SLABS.length - 1;
}

const I_FLOOR = single({
    x: 140,
    y: FLOOR,
    w: 3720,
    h: 300
});
const I_RIB = pair({
    x: 140,
    y: 1360,
    w: 260,
    h: 900
});
const I_STOPE = pair({
    x: 400,
    y: 1720,
    w: 620,
    h: 540
});
const I_STEP1 = pair({
    x: 1020,
    y: 1900,
    w: 240,
    h: 360
});
const I_STEP2 = pair({
    x: 1260,
    y: 2080,
    w: 240,
    h: 180
});
const I_LEDGE = pair({
    x: 480,
    y: 1540,
    w: 300,
    h: 30
});
const I_NEST = pair({
    x: 620,
    y: 1180,
    w: 280,
    h: 30
});
const I_PLK1 = pair({
    x: 1160,
    y: 1540,
    w: 320,
    h: 30
});
const I_PLK2 = pair({
    x: 1320,
    y: 1360,
    w: 320,
    h: 30
});
const I_BRACE = pair({
    x: 1440,
    y: 1180,
    w: 280,
    h: 30
});
const I_CRIB = pair({
    x: 1640,
    y: 1360,
    w: 220,
    h: 540
});
const I_CAGE = single({
    x: 1900,
    y: 2080,
    w: 200,
    h: 180
});
const I_HEAD = single({
    x: SH_X0,
    y: 1000,
    w: 280,
    h: 36
});








const KIND = SLABS.map((s, i) => {
    if (i === I_FLOOR) return 'muck';
    if (i === I_RIB || i === I_RIB + 1) return 'rock';
    if (i === I_STOPE || i === I_STOPE + 1) return 'stope';
    if (i === I_STEP1 || i === I_STEP1 + 1 || i === I_STEP2 || i === I_STEP2 + 1) return 'step';
    if (i === I_CRIB || i === I_CRIB + 1) return 'shaft';
    if (i === I_CAGE) return 'cage';
    if (i === I_HEAD) return 'beam';
    return 'plank';
});


function surfaceBelow(x, y) {
    let best = H;
    for (let i = 0; i < SLABS.length; i++) {
        const s = SLABS[i];
        if (x < s.x || x > s.x + s.w) continue;
        if (s.y > y + 4 && s.y < best) best = s.y;
    }
    return best;
}




const R0 = mulberry32(0x4D17E5);



const FACETS = [
    [],
    []
];
for (let gy = BACK; gy < FLOOR + 40; gy += 130) {
    for (let gx = -60; gx < MID + 130; gx += 150) {
        const jx = gx + R0() * 46,
            jy = gy + R0() * 40;
        const w0 = 110 + R0() * 90,
            h0 = 96 + R0() * 70;
        const tone = R0() < 0.55 ? 0 : 1;

        const ax = jx,
            ay = jy;
        const bx = jx + w0,
            by = jy + (R0() - 0.5) * 34;
        const cx = jx + w0 * (0.3 + R0() * 0.4),
            cy = jy + h0;
        const dx = jx + (R0() - 0.5) * 30,
            dy = jy + h0 * (0.6 + R0() * 0.4);
        FACETS[tone].push(ax, ay, bx, by, cx, cy);
        FACETS[tone].push(ax, ay, cx, cy, dx, dy);
        FACETS[tone].push(W - ax, ay, W - bx, by, W - cx, cy);
        FACETS[tone].push(W - ax, ay, W - cx, cy, W - dx, dy);
    }
}
const F0 = new Float32Array(FACETS[0]);
const F1 = new Float32Array(FACETS[1]);


const CRACKS = [];
for (let i = 0; i < 26; i++) {
    const x = 60 + R0() * (MID - 60);
    const y = BACK + R0() * (FLOOR - BACK - 120);
    const l = 90 + R0() * 260,
        a = (R0() - 0.5) * 1.1 + 1.25;
    const x1 = x + Math.cos(a) * l * 0.5,
        y1 = y + Math.sin(a) * l * 0.5;
    const x2 = x + Math.cos(a + (R0() - 0.5) * 0.7) * l,
        y2 = y + Math.sin(a + (R0() - 0.5) * 0.7) * l;
    CRACKS.push(x, y, x1, y1, x2, y2);
    CRACKS.push(W - x, y, W - x1, y1, W - x2, y2);
}
const CRACK = new Float32Array(CRACKS);





const SEAMS = [];
const PYRITE = [];
for (let i = 0; i < 5; i++) {
    const y0 = 960 + i * 250 + R0() * 80;
    const slope = (R0() - 0.5) * 0.062;
    let x = -70;
    while (x < MID + 90) {
        const len = 80 + R0() * 190;
        if (R0() > 0.2) {
            const th = 4 + R0() * 9;
            const ya = y0 + slope * x + (R0() - 0.5) * 16;
            const yb = ya + slope * len;
            SEAMS.push(x, ya, x + len, yb, th);
            SEAMS.push(W - x, ya, W - x - len, yb, th);
            for (let k = 0; k < 3; k++) {
                const u = R0();
                const px = x + len * u,
                    py = ya + (yb - ya) * u + (R0() - 0.5) * th * 1.4;
                const pr = 1.3 + R0() * 2.1;
                PYRITE.push(px, py, pr);
                PYRITE.push(W - px, py, pr);
            }
        }
        x += len + 40 + R0() * 90;
    }
}
const SEAM = new Float32Array(SEAMS);
const PYR = new Float32Array(PYRITE);




const DRIFTS = [];

function driftPair(cx, base, w, h) {
    DRIFTS.push(cx, base, w, h);
    DRIFTS.push(W - cx, base, w, h);
}
driftPair(330, 1360, 300, 290);
driftPair(1050, 1540, 330, 300);
driftPair(1590, FLOOR, 400, 350);
driftPair(700, 1180, 240, 230);
const DRIFT = new Float32Array(DRIFTS);



const SETS = [];

function setPair(x, capY, w, legH) {
    SETS.push(x, capY, w, legH);
    SETS.push(W - x - w, capY, w, legH);
}
setPair(230, 1560, 200, 240);
setPair(470, 1180, 190, 240);
setPair(900, 1700, 210, 260);
setPair(1200, 1120, 200, 240);
setPair(1500, 1900, 230, 260);
setPair(1140, 2000, 210, 250);
const SET = new Float32Array(SETS);


const BROW = []; {
    const half = [];
    for (let x = 0, i = 0; x <= MID; x += 100, i++) {
        half.push(x, ROOF - 30 - hash(0x31 + i * 17) * 120 - Math.sin(i * 0.8) * 26);
    }
    for (let i = 0; i < half.length; i++) BROW.push(half[i]);
    for (let i = half.length - 4; i >= 0; i -= 2) BROW.push(W - half[i], half[i + 1]);
}
const BROWP = new Float32Array(BROW);
const LAG = [];
for (let x = 120; x < W - 60; x += 74) LAG.push(x, ROOF - 26, 56, 26);
const LAGP = new Float32Array(LAG);


const SLEEPERS = [];
for (let x = 180; x < W - 160; x += 96) SLEEPERS.push(x, FLOOR + 22, 66, 15);
const SLEEP = new Float32Array(SLEEPERS);




const PROPS = [];
for (let i = 0; i < SLABS.length; i++) {
    if (KIND[i] !== 'plank') continue;
    const s = SLABS[i];
    const top = s.y + s.h;
    const n = s.w > 300 ? 3 : 2;
    for (let k = 0; k < n; k++) {
        const x = s.x + 34 + (s.w - 68) * (n === 1 ? 0.5 : k / (n - 1));
        const bot = surfaceBelow(x, top);
        if (bot >= H) continue;
        PROPS.push(x, top, bot, 22 + hash(0x77 + i * 31 + k) * 8);
    }
}
const PROP = new Float32Array(PROPS);




const LAMPS = [
    300, 1292, 0.4, 0,
    700, 1222, 1.9, 0,
    1400, 1404, 3.1, 1,
    1560, 1236, 4.4, 0,
    1720, 1958, 5.2, 0,
    1046, 1996, 2.6, 0,
    W - 300, 1292, 1.2, 0,
    W - 700, 1222, 2.8, 0,
    W - 1400, 1404, 0.9, 1,
    W - 1560, 1236, 3.7, 0,
    W - 1720, 1958, 4.9, 0,
    W - 1046, 1996, 5.8, 0,
    MID, 1962, 2.2, 0,
];


const DRIPS = [
    660, 1210, 1540, 2.4, 0.0,
    1352, 1390, 1540, 3.2, 1.1,
    1470, 1210, 1360, 2.8, 0.5,
    1200, 1570, 1900, 3.6, 1.8,
    W - 660, 1210, 1540, 2.7, 0.7,
    W - 1352, 1390, 1540, 3.4, 2.1,
    W - 1470, 1210, 1360, 2.5, 1.4,
    W - 1200, 1570, 1900, 3.9, 0.3,
    1960, 1036, FLOOR, 4.2, 0.9,
    2040, 1036, FLOOR, 3.7, 2.4,
];
const PUDDLES = [
    1700, FLOOR, 130, W - 1700, FLOOR, 130,
    MID, FLOOR, 190, 1240, 1900, 60, W - 1240, 1900, 60,
];


const MOTES = [];
for (let i = 0; i < 56; i++) {
    MOTES.push(180 + R0() * (W - 360), R0() * 1300, 1150 + R0() * 420, 7 + R0() * 16,
        9 + R0() * 26, R0() * TAU, 1 + R0() * 1.7);
}
const MOTE = new Float32Array(MOTES);


const FG_BITS = [];
for (let i = 0; i < 20; i++) {
    const left = i < 10;
    const bw = 24 + R0() * 34;
    FG_BITS.push(left ? R0() * 74 : W - 74 - bw + R0() * 74, 900 + R0() * 1560, bw, 34 + R0() * 110);
}
const FGB = new Float32Array(FG_BITS);






const RS = mulberry32(0x5A1E7);
const SURF = SLABS.map((s, i) => {
    const k = KIND[i];
    const d = {
        grain: null,
        bolts: null,
        courses: null,
        facets: null,
        spill: null,
        holes: null
    };

    if (k === 'rock') {

        const f = [];
        for (let y = 26; y < s.h - 20; y += 78) {
            for (let x = 6; x < s.w - 20; x += 70) {
                const jx = x + RS() * 22,
                    jy = y + RS() * 26;
                f.push(jx, jy, jx + 46 + RS() * 30, jy + (RS() - 0.5) * 20, jx + 20 + RS() * 24, jy + 52 + RS() * 24);
            }
        }
        d.facets = new Float32Array(f);
        const hl = [];
        for (let y = 74; y < s.h - 50; y += 196)
            for (let x = 30; x < s.w - 22; x += 66) hl.push(x, y);
        d.holes = new Float32Array(hl);
    } else if (k === 'stope' || k === 'shaft') {

        const c = [];
        const step = k === 'shaft' ? 44 : 52;
        for (let y = 8; y < s.h - 6; y += step) c.push(y, RS() * step);
        d.courses = new Float32Array(c);
        const b = [];
        for (let q = 0; q < c.length; q += 2) {
            for (let x = 18; x < s.w - 12; x += k === 'shaft' ? 58 : 74) b.push(x, c[q] + step * 0.5);
        }
        d.bolts = new Float32Array(b);
    } else if (k === 'plank' || k === 'beam') {

        const g = [];
        for (let x = 30 + RS() * 40; x < s.w - 24; x += 52 + RS() * 30) g.push(x);
        d.grain = new Float32Array(g);
        const b = [];
        for (let x = 16; x < s.w - 10; x += 46) b.push(x, s.h * 0.52);
        d.bolts = new Float32Array(b);
    } else if (k === 'step') {
        const g = [];
        for (let x = 12 + RS() * 20; x < s.w - 16; x += 40 + RS() * 18) g.push(x);
        d.grain = new Float32Array(g);
        const sp = [];
        for (let q = 0; q < 10; q++) sp.push(10 + RS() * (s.w - 20), 24 + RS() * (s.h - 40), 4 + RS() * 9);
        d.spill = new Float32Array(sp);
    } else if (k === 'muck') {

        const sp = [];
        for (let q = 0; q < 150; q++) sp.push(20 + RS() * (s.w - 40), 58 + RS() * 120, 3 + RS() * 8);
        d.spill = new Float32Array(sp);
    } else if (k === 'cage') {
        const b = [];
        for (let x = 14; x < s.w - 10; x += 30) b.push(x, 12);
        d.bolts = new Float32Array(b);
    }
    return d;
});




let gctx = null;
let G_BG = null,
    G_LAMP = null,
    G_CONE = null,
    G_SHAFT = null,
    G_DRIFT = null,
    G_WATER = null;

function ensureGrads(ctx) {
    if (gctx === ctx) return;
    gctx = ctx;

    G_BG = ctx.createLinearGradient(0, 0, 0, H);
    G_BG.addColorStop(0, PAL.bgTop);
    G_BG.addColorStop(0.42, PAL.bgMid);
    G_BG.addColorStop(1, PAL.bgLow);

    G_LAMP = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    G_LAMP.addColorStop(0, 'rgba(255,206,132,0.36)');
    G_LAMP.addColorStop(0.34, 'rgba(255,176,96,0.11)');
    G_LAMP.addColorStop(1, 'rgba(255,158,74,0)');


    G_CONE = ctx.createLinearGradient(0, 0, 0, 1);
    G_CONE.addColorStop(0, 'rgba(255,208,138,0.17)');
    G_CONE.addColorStop(1, 'rgba(255,190,112,0)');


    G_SHAFT = ctx.createLinearGradient(0, ROOF, 0, FLOOR);
    G_SHAFT.addColorStop(0, 'rgba(0,0,0,0.55)');
    G_SHAFT.addColorStop(0.45, PAL.shaftDark);
    G_SHAFT.addColorStop(1, '#010102');


    G_DRIFT = ctx.createLinearGradient(0, 0, 0, 1);
    G_DRIFT.addColorStop(0, 'rgba(6,6,7,0.55)');
    G_DRIFT.addColorStop(1, '#030304');

    G_WATER = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    G_WATER.addColorStop(0, 'rgba(120,168,182,0.20)');
    G_WATER.addColorStop(1, 'rgba(120,168,182,0)');
}


const FULL_VIEW = {
    x0: -1e9,
    y0: -1e9,
    x1: 1e9,
    y1: 1e9
};


function paintFace(c) {
    ensureGrads(c);

    c.fillStyle = PAL.rockB;
    c.fillRect(0, BACK - 40, W, FLOOR - BACK + 400);
    fillTris(c, F0, PAL.rockA);
    fillTris(c, F1, PAL.rockB);
    c.strokeStyle = PAL.rockEdge;
    c.lineWidth = 1.5;
    c.beginPath();
    for (let i = 0; i < F0.length; i += 6) {
        c.moveTo(F0[i], F0[i + 1]);
        c.lineTo(F0[i + 2], F0[i + 3]);
    }
    c.stroke();
    c.strokeStyle = PAL.crack;
    c.lineWidth = 4;
    c.beginPath();
    for (let i = 0; i < CRACK.length; i += 6) {
        c.moveTo(CRACK[i], CRACK[i + 1]);
        c.lineTo(CRACK[i + 2], CRACK[i + 3]);
        c.lineTo(CRACK[i + 4], CRACK[i + 5]);
    }
    c.stroke();



    c.fillStyle = PAL.seam;
    c.beginPath();
    for (let i = 0; i < SEAM.length; i += 5) {
        const x0 = SEAM[i],
            y0 = SEAM[i + 1],
            x1 = SEAM[i + 2],
            y1 = SEAM[i + 3],
            th = SEAM[i + 4];
        const mx = (x0 + x1) * 0.5,
            my = (y0 + y1) * 0.5;
        c.moveTo(x0, y0);
        c.quadraticCurveTo(mx, my - th * 2, x1, y1);
        c.quadraticCurveTo(mx, my + th * 2, x0, y0);
    }
    c.fill();
    c.fillStyle = PAL.seamHi;
    c.beginPath();
    for (let i = 0; i < SEAM.length; i += 10) {
        const x0 = SEAM[i],
            y0 = SEAM[i + 1],
            x1 = SEAM[i + 2],
            y1 = SEAM[i + 3],
            th = SEAM[i + 4];
        const mx = (x0 + x1) * 0.5,
            my = (y0 + y1) * 0.5;
        c.moveTo(x0, y0);
        c.quadraticCurveTo(mx, my - th * 1.5, x1, y1);
        c.quadraticCurveTo(mx, my - th * 0.4, x0, y0);
    }
    c.fill();
    c.fillStyle = PAL.pyrite;
    c.beginPath();
    for (let i = 0; i < PYR.length; i += 3) {
        c.moveTo(PYR[i] + PYR[i + 2], PYR[i + 1]);
        c.arc(PYR[i], PYR[i + 1], PYR[i + 2], 0, TAU);
    }
    c.fill();


    c.fillStyle = '#0a0809';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(W, 0);
    c.lineTo(W, BROWP[BROWP.length - 1]);
    for (let i = BROWP.length - 2; i >= 0; i -= 2) c.lineTo(BROWP[i], BROWP[i + 1]);
    c.lineTo(0, 0);
    c.closePath();
    c.fill();
    fillFlat(c, LAGP, PAL.driftSet);
    c.fillStyle = PAL.driftSetHi;
    c.beginPath();
    for (let i = 0; i < LAGP.length; i += 4) c.rect(LAGP[i], LAGP[i + 1], LAGP[i + 2], 3);
    c.fill();


    for (let i = 0; i < DRIFT.length; i += 4) drawDrift(c, DRIFT[i], DRIFT[i + 1], DRIFT[i + 2], DRIFT[i + 3]);
    for (let i = 0; i < SET.length; i += 4) drawSet(c, SET[i], SET[i + 1], SET[i + 2], SET[i + 3]);
    drawProps(c, FULL_VIEW);
}


function paintCone(c) {
    ensureGrads(c);
    c.save();
    c.scale(1, 560);
    c.fillStyle = G_CONE;
    c.beginPath();
    c.moveTo(-16, 0);
    c.lineTo(16, 0);
    c.lineTo(290, 1);
    c.lineTo(-290, 1);
    c.closePath();
    c.fill();
    c.restore();
}


function paintGlow(c) {
    ensureGrads(c);
    blot(c, 0, 0, 205, G_LAMP);
}

function blot(ctx, x, y, r, grad) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r, r);
    ctx.fillStyle = grad;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

function fillTris(ctx, arr, colour) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (let i = 0; i < arr.length; i += 6) {
        ctx.moveTo(arr[i], arr[i + 1]);
        ctx.lineTo(arr[i + 2], arr[i + 3]);
        ctx.lineTo(arr[i + 4], arr[i + 5]);
        ctx.closePath();
    }
    ctx.fill();
}

function fillFlat(ctx, arr, colour) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (let i = 0; i < arr.length; i += 4) ctx.rect(arr[i], arr[i + 1], arr[i + 2], arr[i + 3]);
    ctx.fill();
}


function flicker(t, s, gutter) {
    const base = 0.84 + 0.1 * Math.sin(t * 6.3 + s) * Math.sin(t * 2.9 + s * 1.7);
    if (!gutter) return base;
    const ph = (t * 0.31 + s) % 1;
    if (ph > 0.86) return Math.sin(t * 46) > 0.15 ? 0.14 : 0.86;
    return base;
}


const VR = {
    x0: 0,
    y0: 0,
    x1: W,
    y1: H
};

function viewRect(game) {
    const cam = game && game.camera;
    if (!cam || typeof cam.x !== 'number') {
        VR.x0 = 0;
        VR.y0 = 0;
        VR.x1 = W;
        VR.y1 = H;
        return VR;
    }
    const z = cam.zoomEff || cam.zoom || 1;
    const vw = ((game.view && game.view.w) || 1920) / (2 * z) + 240;
    const vh = ((game.view && game.view.h) || 1080) / (2 * z) + 240;
    VR.x0 = cam.x - vw;
    VR.x1 = cam.x + vw;
    VR.y0 = cam.y - vh;
    VR.y1 = cam.y + vh;
    return VR;
}






function drawDrift(ctx, cx, base, w, h) {
    const hw = w * 0.5;

    ctx.save();
    ctx.translate(cx, base);
    ctx.scale(hw, h);
    ctx.fillStyle = G_DRIFT;
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.lineTo(-1, -0.58);
    ctx.quadraticCurveTo(-1, -1, 0, -1);
    ctx.quadraticCurveTo(1, -1, 1, -0.58);
    ctx.lineTo(1, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();


    for (let k = 0; k < 3; k++) {
        const s = 1 - k * 0.19;
        const hh = h * s,
            ww = hw * s;
        const leg = 16 * s;
        ctx.fillStyle = k === 0 ? PAL.driftSet : k === 1 ? '#100d0a' : '#0a0807';
        ctx.fillRect(cx - ww, base - hh, leg, hh);
        ctx.fillRect(cx + ww - leg, base - hh, leg, hh);
        ctx.fillRect(cx - ww, base - hh, ww * 2, leg * 1.3);
        if (k === 0) {
            ctx.fillStyle = PAL.driftSetHi;
            ctx.fillRect(cx - ww + 3, base - hh + 3, 4, hh - 6);
            ctx.fillRect(cx - ww, base - hh + 2, ww * 2, 3);
        }
    }

    ctx.fillStyle = PAL.rockB;
    ctx.beginPath();
    ctx.moveTo(cx - hw - 18, base - h + 4);
    ctx.lineTo(cx - hw * 0.5, base - h - 26);
    ctx.lineTo(cx + hw * 0.4, base - h - 14);
    ctx.lineTo(cx + hw + 18, base - h + 6);
    ctx.closePath();
    ctx.fill();
}


function drawSet(ctx, x, capY, w, legH) {
    ctx.fillStyle = PAL.driftSet;
    ctx.fillRect(x, capY, 22, legH);
    ctx.fillRect(x + w - 22, capY, 22, legH);
    ctx.fillRect(x - 8, capY - 22, w + 16, 24);
    ctx.fillStyle = PAL.driftSetHi;
    ctx.fillRect(x + 3, capY + 3, 5, legH - 6);
    ctx.fillRect(x - 6, capY - 19, w + 12, 4);
    ctx.strokeStyle = PAL.driftSet;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(x + 18, capY + 8);
    ctx.lineTo(x + w * 0.42, capY + legH * 0.55);
    ctx.stroke();
}


function drawHeadframe(ctx, t) {
    const cx = MID;
    const top = ROOF + 20;
    const beamTop = 1000;


    ctx.fillStyle = PAL.frame;
    ctx.beginPath();
    ctx.moveTo(SH_X0 - 30, beamTop + 8);
    ctx.lineTo(SH_X0 + 22, beamTop + 8);
    ctx.lineTo(cx - 74, top);
    ctx.lineTo(cx - 116, top);
    ctx.closePath();
    ctx.moveTo(SH_X1 + 30, beamTop + 8);
    ctx.lineTo(SH_X1 - 22, beamTop + 8);
    ctx.lineTo(cx + 74, top);
    ctx.lineTo(cx + 116, top);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = PAL.frame;
    ctx.lineWidth = 12;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
        const y0 = top + 26 + k * 44,
            y1 = y0 + 44;
        const s0 = 78 + k * 12,
            s1 = 78 + (k + 1) * 12;
        ctx.moveTo(cx - s0, y0);
        ctx.lineTo(cx + s1, y1);
        ctx.moveTo(cx + s0, y0);
        ctx.lineTo(cx - s1, y1);
        ctx.moveTo(cx - s1, y1);
        ctx.lineTo(cx + s1, y1);
    }
    ctx.stroke();
    ctx.strokeStyle = PAL.frameHi;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(SH_X0 - 22, beamTop + 4);
    ctx.lineTo(cx - 108, top + 4);
    ctx.moveTo(SH_X1 + 22, beamTop + 4);
    ctx.lineTo(cx + 108, top + 4);
    ctx.stroke();



    ctx.fillStyle = PAL.sheave;
    ctx.beginPath();
    ctx.arc(cx, SHEAVE_Y, 96, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = PAL.sheaveHi;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, SHEAVE_Y, 88, 0, TAU);
    ctx.moveTo(cx + 26, SHEAVE_Y);
    ctx.arc(cx, SHEAVE_Y, 26, 0, TAU);
    for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI;
        ctx.moveTo(cx - Math.cos(a) * 84, SHEAVE_Y - Math.sin(a) * 84);
        ctx.lineTo(cx + Math.cos(a) * 84, SHEAVE_Y + Math.sin(a) * 84);
    }
    ctx.stroke();
    ctx.fillStyle = PAL.sheave;
    ctx.beginPath();
    ctx.arc(cx, SHEAVE_Y, 22, 0, TAU);
    ctx.fill();


    ctx.strokeStyle = PAL.rope;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(cx - 88, SHEAVE_Y);
    ctx.lineTo(cx - 88, 1780);
    ctx.moveTo(cx + 88, SHEAVE_Y);
    ctx.lineTo(cx + 88, 1780);
    ctx.stroke();
    ctx.strokeStyle = PAL.ropeHi;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 91, SHEAVE_Y + 40);
    ctx.lineTo(cx - 91, 1700);
    ctx.moveTo(cx + 85, SHEAVE_Y + 40);
    ctx.lineTo(cx + 85, 1700);
    ctx.stroke();
}


function drawShaft(ctx, t) {

    ctx.fillStyle = G_SHAFT;
    ctx.fillRect(SH_X0, ROOF - 40, SH_X1 - SH_X0, FLOOR - ROOF + 40);



    const inset = 52;
    for (let y = 1000; y < FLOOR; y += 46) {
        const k = 1 - (y - 1000) / (FLOOR - 1000);
        const dim = 0.45 + 0.4 * k;
        ctx.fillStyle = PAL.shaftCrib;
        ctx.globalAlpha = dim;
        ctx.beginPath();
        ctx.moveTo(SH_X0, y);
        ctx.lineTo(SH_X0 + inset, y + 12);
        ctx.lineTo(SH_X0 + inset, y + 40);
        ctx.lineTo(SH_X0, y + 42);
        ctx.closePath();
        ctx.moveTo(SH_X1, y);
        ctx.lineTo(SH_X1 - inset, y + 12);
        ctx.lineTo(SH_X1 - inset, y + 40);
        ctx.lineTo(SH_X1, y + 42);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PAL.shaftCribHi;
        ctx.fillRect(SH_X0, y, inset, 3);
        ctx.fillRect(SH_X1 - inset, y, inset, 3);
        ctx.globalAlpha = 1;
    }


    ctx.fillStyle = PAL.guide;
    ctx.fillRect(SH_X0 + inset + 8, 1010, 14, FLOOR - 1010);
    ctx.fillRect(SH_X1 - inset - 22, 1010, 14, FLOOR - 1010);
    ctx.fillStyle = 'rgba(160,172,182,0.10)';
    ctx.fillRect(SH_X0 + inset + 8, 1010, 4, FLOOR - 1010);
    ctx.fillRect(SH_X1 - inset - 22, 1010, 4, FLOOR - 1010);


    ctx.globalCompositeOperation = 'lighter';
    blot(ctx, MID, FLOOR - 6, 210 + Math.sin(t * 0.5) * 6, G_WATER);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = PAL.water;
    ctx.beginPath();
    ctx.ellipse(MID, FLOOR - 4, 168, 13, 0, 0, TAU);
    ctx.fill();
}




const BODY = {
    muck: '#241c14',
    rock: '#2a2523',
    stope: '#4a3928',
    step: '#3a2d1f',
    plank: '#56422c',
    shaft: '#4d3a26',
    cage: '#2b2a2c',
    beam: '#5a452d',
};
const LIP = '#a58055';
const LIP_LOW = '#6d543a';
const JOINT = '#1a120c';
const BOLT = '#8e7355';
const ORE = 'rgba(146,122,92,0.34)';
const ORE_HI = 'rgba(196,172,132,0.30)';
const HAZARD = 'rgba(214,168,74,0.5)';

function paintSlab(ctx, i, x, y, w, h, t) {
    const k = KIND[i],
        d = SURF[i];
    ctx.fillStyle = BODY[k];
    ctx.fillRect(x, y + 3, w, h - 3);

    if (k === 'rock') {
        fillTris(ctx, d.facets, 'rgba(0,0,0,0.26)');
        ctx.strokeStyle = PAL.rockEdge;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let q = 0; q < d.facets.length; q += 6) {
            ctx.moveTo(x + d.facets[q], y + d.facets[q + 1]);
            ctx.lineTo(x + d.facets[q + 2], y + d.facets[q + 3]);
        }
        ctx.stroke();

        ctx.fillStyle = 'rgba(0,0,0,0.26)';
        ctx.beginPath();
        for (let q = 0; q < d.holes.length; q += 2) {
            ctx.moveTo(x + d.holes[q] + 5, y + d.holes[q + 1]);
            ctx.ellipse(x + d.holes[q], y + d.holes[q + 1], 5, 15, 0, 0, TAU);
        }
        ctx.fill();
        ctx.fillStyle = PAL.rockWet;
        ctx.fillRect(x + 6, y + 40, w - 12, h - 60);
    } else if (k === 'stope' || k === 'shaft') {

        const c = d.courses,
            step = k === 'shaft' ? 44 : 52;
        ctx.fillStyle = JOINT;
        ctx.beginPath();
        for (let q = 0; q < c.length; q += 2) ctx.rect(x, y + c[q] + step - 6, w, 6);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,214,160,0.05)';
        ctx.beginPath();
        for (let q = 0; q < c.length; q += 2) ctx.rect(x, y + c[q] + 2, w, 7);
        ctx.fill();
        ctx.fillStyle = JOINT;
        ctx.beginPath();
        for (let q = 0; q < c.length; q += 2) {
            for (let jx = c[q + 1]; jx < w - 8; jx += step * 3.4) ctx.rect(x + jx, y + c[q], 5, step - 6);
        }
        ctx.fill();

        ctx.fillStyle = '#1e1a18';
        for (let sx = x + w * 0.22; sx < x + w - 20; sx += w * 0.4) ctx.fillRect(sx, y + 8, 13, h - 14);
        ctx.fillStyle = BOLT;
        ctx.beginPath();
        for (let q = 0; q < d.bolts.length; q += 2) ctx.rect(x + d.bolts[q], y + d.bolts[q + 1], 5, 5);
        ctx.fill();
        if (k === 'shaft') {

            const lx = i === I_CRIB ? x + 16 : x + w - 46;
            ctx.fillStyle = '#241c14';
            ctx.fillRect(lx, y + 10, 30, h - 16);
            ctx.strokeStyle = LIP_LOW;
            ctx.lineWidth = 4;
            ctx.beginPath();
            for (let ry = y + 26; ry < y + h - 14; ry += 34) {
                ctx.moveTo(lx + 2, ry);
                ctx.lineTo(lx + 28, ry);
            }
            ctx.moveTo(lx + 4, y + 12);
            ctx.lineTo(lx + 4, y + h - 14);
            ctx.moveTo(lx + 26, y + 12);
            ctx.lineTo(lx + 26, y + h - 14);
            ctx.stroke();

            const hx = i === I_CRIB ? x + w - 46 : x;
            ctx.fillStyle = HAZARD;
            ctx.fillRect(hx, y + 3, 46, 9);
        }
    } else if (k === 'plank' || k === 'beam') {

        ctx.fillStyle = JOINT;
        ctx.beginPath();
        for (let q = 0; q < d.grain.length; q++) ctx.rect(x + d.grain[q], y + 3, 4, h - 3);
        ctx.fill();
        ctx.fillStyle = k === 'beam' ? '#2a2018' : '#31251a';
        ctx.fillRect(x, y + h - 9, w, 9);
        ctx.fillStyle = BOLT;
        ctx.beginPath();
        for (let q = 0; q < d.bolts.length; q += 2) ctx.rect(x + d.bolts[q], y + d.bolts[q + 1], 5, 5);
        ctx.fill();
        if (k === 'beam') {

            ctx.fillStyle = '#1b1a1c';
            ctx.fillRect(x + w * 0.5 - 90, y + 2, 26, h - 2);
            ctx.fillRect(x + w * 0.5 + 64, y + 2, 26, h - 2);
        }
    } else if (k === 'step') {

        ctx.fillStyle = JOINT;
        ctx.beginPath();
        for (let q = 0; q < d.grain.length; q++) ctx.rect(x + d.grain[q], y + 10, 4, h - 12);
        ctx.fill();
        ctx.fillStyle = PAL.sleeper;
        for (let sy = y + 14; sy < y + h - 12; sy += 58) ctx.fillRect(x + 4, sy, w - 8, 15);
        ctx.fillStyle = ORE;
        ctx.beginPath();
        for (let q = 0; q < d.spill.length; q += 3) {
            ctx.moveTo(x + d.spill[q] + d.spill[q + 2], y + d.spill[q + 1]);
            ctx.arc(x + d.spill[q], y + d.spill[q + 1], d.spill[q + 2], 0, TAU);
        }
        ctx.fill();
    } else if (k === 'muck') {

        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(x, y + 62, w, h - 62);
        ctx.fillStyle = ORE;
        ctx.beginPath();
        for (let q = 0; q < d.spill.length; q += 3) {
            ctx.moveTo(x + d.spill[q] + d.spill[q + 2], y + d.spill[q + 1]);
            ctx.arc(x + d.spill[q], y + d.spill[q + 1], d.spill[q + 2], 0, TAU);
        }
        ctx.fill();
        ctx.fillStyle = ORE_HI;
        ctx.beginPath();
        for (let q = 0; q < d.spill.length; q += 9) {
            ctx.moveTo(x + d.spill[q] + d.spill[q + 2] * 0.5, y + d.spill[q + 1] - 2);
            ctx.arc(x + d.spill[q], y + d.spill[q + 1] - 2, d.spill[q + 2] * 0.5, 0, TAU);
        }
        ctx.fill();

        fillFlat(ctx, SLEEP, PAL.sleeper);
        ctx.fillStyle = PAL.rail;
        ctx.fillRect(x, y + 18, w, 9);
        ctx.fillRect(x, y + 40, w, 9);
        ctx.fillStyle = PAL.railHi;
        ctx.fillRect(x, y + 18, w, 3);
        ctx.fillRect(x, y + 40, w, 3);
    } else if (k === 'cage') {

        ctx.fillStyle = '#17171a';
        ctx.fillRect(x + 8, y + 16, w - 16, h - 20);
        ctx.strokeStyle = 'rgba(150,158,168,0.16)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let mx = x + 18; mx < x + w - 12; mx += 20) {
            ctx.moveTo(mx, y + 20);
            ctx.lineTo(mx, y + h - 8);
        }
        for (let my = y + 34; my < y + h - 8; my += 20) {
            ctx.moveTo(x + 12, my);
            ctx.lineTo(x + w - 12, my);
        }
        ctx.stroke();
        ctx.fillStyle = '#2f2e31';
        ctx.fillRect(x, y + 3, w, 14);
        ctx.fillRect(x, y + 3, 16, h - 3);
        ctx.fillRect(x + w - 16, y + 3, 16, h - 3);
        ctx.fillStyle = HAZARD;
        ctx.fillRect(x + 16, y + 10, w - 32, 5);
        ctx.fillStyle = BOLT;
        ctx.beginPath();
        for (let q = 0; q < d.bolts.length; q += 2) ctx.rect(x + d.bolts[q], y + d.bolts[q + 1], 5, 5);
        ctx.fill();

        ctx.strokeStyle = PAL.rope;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(x + 24, y + 4);
        ctx.quadraticCurveTo(x + w * 0.5, y - 62, x + w - 24, y + 4);
        ctx.stroke();
    }



    ctx.fillStyle = LIP;
    ctx.fillRect(x, y + 3, w, k === 'muck' || k === 'stope' || k === 'rock' ? 7 : 5);
    ctx.fillStyle = LIP_LOW;
    ctx.fillRect(x, y + (k === 'muck' || k === 'stope' || k === 'rock' ? 10 : 8), w, 3);
}




function drawProps(ctx, v) {
    ctx.fillStyle = '#2c2117';
    ctx.beginPath();
    for (let q = 0; q < PROP.length; q += 4) {
        if (PROP[q] < v.x0 - 60 || PROP[q] > v.x1 + 60) continue;
        ctx.rect(PROP[q] - PROP[q + 3] * 0.5, PROP[q + 1], PROP[q + 3], PROP[q + 2] - PROP[q + 1]);
    }
    ctx.fill();
    ctx.fillStyle = 'rgba(190,150,104,0.10)';
    ctx.beginPath();
    for (let q = 0; q < PROP.length; q += 4) {
        if (PROP[q] < v.x0 - 60 || PROP[q] > v.x1 + 60) continue;
        ctx.rect(PROP[q] - PROP[q + 3] * 0.5 + 2, PROP[q + 1], 4, PROP[q + 2] - PROP[q + 1]);
    }
    ctx.fill();

    ctx.fillStyle = '#1d150e';
    for (let q = 0; q < PROP.length; q += 4) {
        if (PROP[q] < v.x0 - 60 || PROP[q] > v.x1 + 60) continue;
        ctx.fillRect(PROP[q] - PROP[q + 3] * 0.8, PROP[q + 1] - 2, PROP[q + 3] * 1.6, 11);
        ctx.fillRect(PROP[q] - PROP[q + 3] * 0.7, PROP[q + 2] - 12, PROP[q + 3] * 1.4, 12);
    }
}

function drawSurfaces(ctx, game, map, t) {
    const slabs = map.slabs;
    const n = Math.min(SLABS.length, map.staticSlabCount || SLABS.length, slabs.length);
    const v = viewRect(game);

    for (let i = 0; i < n; i++) {
        const s = slabs[i];
        const x = s.x + (s.ox || 0),
            y = s.y + (s.oy || 0);
        if (y > H || x > v.x1 || x + s.w < v.x0 || y > v.y1 || y + s.h < v.y0) continue;
        paintSlab(ctx, i, x, y, s.w, s.h, t);
    }



    ctx.globalCompositeOperation = 'lighter';
    for (let li = 0; li < LAMPS.length; li += 4) {
        const lx = LAMPS[li],
            ly = LAMPS[li + 1];
        if (lx < v.x0 - 560 || lx > v.x1 + 560) continue;
        const f = flicker(t, LAMPS[li + 2], LAMPS[li + 3]);
        for (let i = 0; i < n; i++) {
            const s = slabs[i];
            const top = s.y + (s.oy || 0);
            const dy = top - ly;
            if (dy < 50 || dy > 1250 || top > H) continue;
            const spread = Math.min(430, 40 + dy * 0.48);
            if (lx < s.x - spread * 0.5 || lx > s.x + s.w + spread * 0.5) continue;
            ctx.save();
            ctx.translate(lx, top + 4);
            ctx.scale(spread, 20);
            ctx.globalAlpha = f * Math.max(0.28, 1 - dy / 1350);
            ctx.fillStyle = G_LAMP;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}


export default {
    name: N_('THE MINESHAFT'),
    music: 'forge',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 710,
            y: 1720 - 54 - 6
        },
        {
            x: W - 710,
            y: 1720 - 54 - 6
        },
    ],


    stims: [{
        x: 1415,
        y: 2080
    }, {
        x: W - 1415,
        y: 2080
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,





    drawBack(ctx, game, map) {
        ensureGrads(ctx);
        const t = (game && game.time && game.time.elapsed) || 0;
        const cam = game && game.camera;
        const camX = cam && typeof cam.x === 'number' ? cam.x : MID;


        ctx.fillStyle = G_BG;
        ctx.fillRect(0, 0, W, H);



        ctx.save();
        ctx.translate((camX - MID) * 0.045, 0);
        ctx.fillStyle = '#0d0c0e';
        ctx.fillRect(-200, BACK - 60, W + 400, FLOOR - BACK + 400);
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        for (let x = -120; x < W + 200; x += 340) ctx.fillRect(x, BACK - 40, 130, FLOOR - BACK + 300);
        ctx.restore();



        bakedLayer(ctx, game, map && map.name, 'face', 0, 0, W, FLOOR + 400, 0.75, paintFace);
        ensureGrads(ctx);



        drawShaft(ctx, t);
        drawHeadframe(ctx, t);


        for (let i = 0; i < LAMPS.length; i += 4) {
            const x = LAMPS[i],
                y = LAMPS[i + 1],
                f = flicker(t, LAMPS[i + 2], LAMPS[i + 3]);

            ctx.strokeStyle = '#191510';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(x, y - 34);
            ctx.lineTo(x, y - 6);
            ctx.stroke();


            ctx.globalCompositeOperation = 'lighter';
            ctx.save();
            ctx.translate(x, y + 12);
            ctx.globalAlpha = f;
            bakedLayer(ctx, game, map && map.name, 'lampCone', -292, -2, 584, 564, 0.5, paintCone);
            ctx.globalAlpha = 1;
            ctx.scale(f, f);
            bakedLayer(ctx, game, map && map.name, 'lampGlow', -206, -206, 412, 412, 0.5, paintGlow);
            ctx.restore();
            ctx.globalCompositeOperation = 'source-over';

            ctx.fillStyle = PAL.lampCase;
            ctx.fillRect(x - 17, y - 8, 34, 9);
            ctx.fillRect(x - 13, y + 26, 26, 8);
            ctx.globalAlpha = 0.4 + 0.6 * f;
            ctx.fillStyle = PAL.lamp;
            ctx.beginPath();
            ctx.ellipse(x, y + 12, 9, 13, 0, 0, TAU);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = PAL.lampCase;
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let q = -1; q <= 1; q++) {
                ctx.moveTo(x + q * 14, y + 1);
                ctx.lineTo(x + q * 9, y + 27);
            }
            ctx.moveTo(x - 16, y + 13);
            ctx.lineTo(x + 16, y + 13);
            ctx.stroke();
        }


        ctx.fillStyle = PAL.water;
        ctx.beginPath();
        for (let i = 0; i < PUDDLES.length; i += 3) {
            ctx.moveTo(PUDDLES[i] + PUDDLES[i + 2], PUDDLES[i + 1] - 3);
            ctx.ellipse(PUDDLES[i], PUDDLES[i + 1] - 3, PUDDLES[i + 2], 6, 0, 0, TAU);
        }
        ctx.fill();
        ctx.fillStyle = PAL.drip;
        ctx.strokeStyle = PAL.drip;
        ctx.lineWidth = 2;
        for (let i = 0; i < DRIPS.length; i += 5) {
            const x = DRIPS[i],
                y0 = DRIPS[i + 1],
                y1 = DRIPS[i + 2],
                per = DRIPS[i + 3];
            const ph = (t + DRIPS[i + 4]) % per;
            const fallT = Math.sqrt((2 * (y1 - y0)) / 2400);
            if (ph < 0.5) {
                const s = ph / 0.5;
                ctx.beginPath();
                ctx.ellipse(x, y0 + 3 + s * 3, 2 + s * 2, 3 + s * 3, 0, 0, TAU);
                ctx.fill();
            } else if (ph < 0.5 + fallT) {
                const e = ph - 0.5;
                ctx.fillRect(x - 2, y0 + 6 + 1200 * e * e - 10, 4, 14);
            } else {
                const e = ph - 0.5 - fallT;
                if (e < 0.45) {
                    ctx.globalAlpha = 1 - e / 0.45;
                    ctx.beginPath();
                    ctx.ellipse(x, y1 - 3, 6 + e * 84, 2 + e * 8, 0, 0, TAU);
                    ctx.stroke();
                    ctx.globalAlpha = 1;
                }
            }
        }
    },





    drawFront(ctx, game, map) {
        ensureGrads(ctx);
        const t = (game && game.time && game.time.elapsed) || 0;

        drawSurfaces(ctx, game, map, t);


        ctx.fillStyle = 'rgba(255,214,164,0.13)';
        ctx.beginPath();
        for (let i = 0; i < MOTE.length; i += 7) {
            const span = MOTE[i + 2];
            const y = 820 + ((MOTE[i + 1] + t * MOTE[i + 3]) % span);
            const x = MOTE[i] + Math.sin(t * 0.36 + MOTE[i + 5]) * MOTE[i + 4];
            ctx.moveTo(x + MOTE[i + 6], y);
            ctx.arc(x, y, MOTE[i + 6], 0, TAU);
        }
        ctx.fill();


        ctx.fillStyle = PAL.fg;
        ctx.globalAlpha = 0.92;
        ctx.fillRect(0, ROOF - 120, 74, H - ROOF + 120);
        ctx.fillRect(W - 74, ROOF - 120, 74, H - ROOF + 120);
        ctx.beginPath();
        for (let i = 0; i < FGB.length; i += 4) ctx.rect(FGB[i], FGB[i + 1], FGB[i + 2], FGB[i + 3]);
        ctx.fill();
        ctx.globalAlpha = 1;
    },
};
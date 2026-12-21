/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


























import {
    N_
} from '../../i18n.js';
import {
    bakedLayer
} from '../../render/bake.js';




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
const W = 4200,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;
const ROOF = 560;





const PAL = {
    accent: '#d08a4a',
    slab: '#4a3b32',
    slabShade: '#241b17',
    bgTop: '#06080a',
    bgMid: '#0d1316',
    bgLow: '#16130f',
    wallPlate: '#12191c',
    wallPlateB: '#0f1518',
    wallSeam: '#070a0c',
    rivet: 'rgba(150,120,96,0.22)',
    rust: 'rgba(120,62,30,0.20)',
    rustDeep: 'rgba(90,40,18,0.28)',
    truss: '#0b0f11',
    trussHi: 'rgba(110,92,78,0.18)',
    pipe: '#1a2226',
    pipeHi: 'rgba(140,160,160,0.10)',
    window: 'rgba(96,138,150,0.16)',
    windowBar: '#070a0c',
    shaft: 'rgba(120,170,180,0.045)',
    cog: '#10171a',
    farChain: 'rgba(92,86,80,0.30)',
    chain: '#8a5a3a',
    chainHi: '#c98b5a',
    chainDark: '#4a2d1d',
    chainHurt: '#ff9a4a',
    bulb: 'rgba(255,214,130,0.95)',
    cage: '#1c1a17',
    cable: 'rgba(40,40,40,0.9)',
    drip: 'rgba(150,196,206,0.55)',
    puddle: 'rgba(110,150,160,0.10)',
    exit: 'rgba(90,220,140,0.55)',
    fg: '#030405',
    spark: '#ffd59a',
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

single({
    x: 160,
    y: FLOOR,
    w: 3880,
    h: 300
});
pair({
    x: 160,
    y: 1120,
    w: 90,
    h: 1080
});
pair({
    x: 250,
    y: 1840,
    w: 560,
    h: 360
});
pair({
    x: 810,
    y: 2020,
    w: 170,
    h: 180
});
pair({
    x: 250,
    y: 1660,
    w: 240,
    h: 30
});
pair({
    x: 600,
    y: 1480,
    w: 260,
    h: 30
});
pair({
    x: 250,
    y: 1300,
    w: 240,
    h: 30
});
pair({
    x: 600,
    y: 1120,
    w: 840,
    h: 40
});
const HOIST_L = pair({
    x: 1080,
    y: 1660,
    w: 320,
    h: 30
});
pair({
    x: 1480,
    y: 1840,
    w: 200,
    h: 30
});
pair({
    x: 1700,
    y: 2020,
    w: 160,
    h: 180
});
pair({
    x: 1560,
    y: 1480,
    w: 200,
    h: 30
});
single({
    x: 1840,
    y: 1300,
    w: 520,
    h: 36
});

const HOIST_R = HOIST_L + 1;
const G_BOT = 1160;
const CAT_BOT = 1336;




const HANG = [];

function hangPair(c) {
    HANG.push({ ...c
    });
    const m = { ...c,
        x: W - c.x
    };
    if (typeof c.hoist === 'number') m.hoist = c.hoist + 1;
    HANG.push(m);
}

hangPair({
    x: 1110,
    y: G_BOT,
    len: 500,
    hp: 150,
    hoist: 0
});
hangPair({
    x: 1370,
    y: G_BOT,
    len: 500,
    hp: 150,
    hoist: 0
});

hangPair({
    x: 1010,
    y: G_BOT,
    len: 740,
    hp: 120
});

hangPair({
    x: 1520,
    y: ROOF,
    len: 840,
    hp: 120
});

hangPair({
    x: 1960,
    y: CAT_BOT,
    len: 814,
    hp: 150
});

HANG.push({
    x: MID,
    y: ROOF,
    len: 710,
    hp: 120
});


const HOOKED = HANG.map((c) => typeof c.hoist !== 'number' && c.len < 820);




const R0 = mulberry32(0xC4A1A5);


const PLATES = [
    [],
    []
];
for (let y = 620; y < FLOOR; y += 150) {
    const row = ((y - 620) / 150) | 0;
    for (let x = 120 - (row & 1) * 110; x < W - 60; x += 220) {
        const x0 = Math.max(0, x),
            x1 = Math.min(W, x + 214);
        PLATES[(R0() * 2) | 0].push(x0, y, x1 - x0, 144);
    }
}
const RIVETS = [];
for (let y = 626; y < FLOOR; y += 150) {
    for (let x = 128; x < W - 60; x += 36) RIVETS.push(x, y);
}

const STREAKS = [];
for (let i = 0; i < 60; i++) {
    STREAKS.push(R0() * W, 640 + R0() * 1300, 6 + R0() * 26, 80 + R0() * 380);
}


const WINDOWS = [];
for (let i = 0; i < 6; i++) {
    const x = 330 + i * 640;
    WINDOWS.push(x, 640, 240, 360);
}


const COGS = [
    560, 900, 150, 14, 0.05,
    760, 1010, 80, 9, -0.094,
    W - 560, 900, 150, 14, -0.05,
    W - 760, 1010, 80, 9, 0.094,
    2100, 880, 110, 12, 0.03,
];


const PIPES = [
    300, 34, 560, 1300,
    1540, 26, 560, 1840,
    1600, 18, 700, 1840,
    W - 300 - 34, 34, 560, 1300,
    W - 1540 - 26, 26, 560, 1840,
    W - 1600 - 18, 18, 700, 1840,
];

const HPIPES = [
    250, 1540, 1000, 22,
    W - 1540, W - 250, 1000, 22,
    1560, 2640, 1420, 16,
];


const FAR_CHAINS = [];
for (let i = 0; i < 26; i++) {
    FAR_CHAINS.push(160 + R0() * (W - 320), ROOF - 20, 180 + R0() * 520, R0() * TAU);
}


const LAMPS = [
    470, 980, 0.3, 0,
    1240, 860, 1.9, 0,
    1790, 1040, 3.3, 1,
    W - 470, 980, 2.2, 0,
    W - 1240, 860, 4.1, 0,
    W - 1790, 1040, 5.0, 0,
];


const DRIPS = [
    1551, 1000, 1840, 2.3, 0.0,
    1609, 1420, 1840, 3.1, 1.2,
    W - 1551, 1000, 1840, 2.6, 0.7,
    W - 1609, 1420, 1840, 2.9, 2.0,
    700, 1022, 1480, 3.7, 0.4,
    W - 700, 1022, 1480, 3.4, 1.9,
    2010, 1336, 2200, 4.1, 0.9,
    2190, 1336, 2200, 3.6, 2.6,
];

const RODS = [640, 1120, 1400, 1120, 1870, 1300, 2330, 1300, W - 640, 1120, W - 1400, 1120];


const PUDDLES = [1551, 1840, 40, W - 1551, 1840, 40, 2100, 2200, 150, 1300, 2200, 90, W - 1300, 2200, 90];


const MOTES = [];
for (let i = 0; i < 50; i++) {
    MOTES.push(200 + R0() * (W - 400), R0() * 1200, 1100 + R0() * 400, 8 + R0() * 18,
        10 + R0() * 30, R0() * TAU, 1 + R0() * 1.8);
}


const FG_BITS = [];
for (let i = 0; i < 18; i++) {
    const left = i < 9;
    FG_BITS.push(left ? R0() * 110 : W - 150 + R0() * 110, 1100 + R0() * 1350, 24 + R0() * 40, 30 + R0() * 90);
}








const KIND = SLABS.map((s, i) => {
    if (i === 0) return 'floor';
    if (i === 1 || i === 2) return 'wall';
    if (i === 3 || i === 4) return 'deck';
    if (i === 5 || i === 6 || i === 19 || i === 20) return 'crate';
    if (i === 13 || i === 14) return 'girder';
    if (i === HOIST_L || i === HOIST_R) return 'hoist';
    if (i === 23) return 'catwalk';
    return 'beam';
});
const RS = mulberry32(0x5EA7);
const SURF = SLABS.map((s, i) => {
    const k = KIND[i];
    const d = {
        seams: null,
        rivets: null,
        rust: null,
        holes: null
    };
    const big = k === 'floor' || k === 'deck' || k === 'wall';

    if (big) {
        const step = k === 'wall' ? 0 : (k === 'floor' ? 240 : 180);
        const xs = [];
        if (step)
            for (let x = step * (0.55 + RS() * 0.3); x < s.w - 40; x += step * (0.8 + RS() * 0.4)) xs.push(x);
        d.seams = new Float32Array(xs);
    }

    const rv = [];
    const rowY = k === 'beam' || k === 'girder' || k === 'hoist' || k === 'catwalk' ? s.h * 0.5 : 16;
    const gap = k === 'floor' ? 44 : 34;
    if (k !== 'crate')
        for (let x = 14; x < s.w - 10; x += gap) rv.push(x, rowY);
    if (d.seams)
        for (let q = 0; q < d.seams.length; q++)
            for (let y = 50; y < Math.min(s.h - 20, 300); y += 48) rv.push(d.seams[q] + 7, y);
    if (k === 'wall')
        for (let y = 90; y < s.h - 20; y += 120) {
            rv.push(16, y, s.w - 20, y);
        }
    d.rivets = new Float32Array(rv);



    const thin = s.h <= 40;
    const nr = k === 'floor' ? 34 : k === 'deck' ? 12 : k === 'wall' ? 7 : k === 'crate' ? 3 : Math.max(1, Math.round(s.w / 170));
    const deep = Math.min(s.h, k === 'floor' ? 260 : s.h) - 8;
    const ru = [];
    for (let q = 0; q < nr; q++) {
        let rx, ry, dy;
        if (thin) {
            rx = 14 + RS() * 26;
            ry = Math.max(3, (s.h - 16) * (0.25 + RS() * 0.2));
            dy = s.h * 0.55;
        } else {
            rx = Math.min(s.w * 0.4, 4 + RS() * 9);
            ry = Math.min(deep * 0.45, 22 + RS() * (k === 'floor' ? 70 : 110));
            const src = RS() < 0.6 ? 14 : 44 + RS() * Math.max(0, deep - 2 * ry - 60);
            dy = src + ry;
        }
        const dx = rx + 3 + RS() * Math.max(1, s.w - 2 * rx - 6);
        ru.push(dx, dy, rx, ry);
    }
    d.rust = new Float32Array(ru);

    if (k === 'girder') {
        const hs = [];
        for (let x = 70; x < s.w - 50; x += 90) hs.push(x);
        d.holes = new Float32Array(hs);
    }
    return d;
});




let gctx = null;
let GRAD_BG = null,
    GRAD_BULB = null,
    GRAD_CONE = null,
    GRAD_SHAFT = null,
    GRAD_COLD = null;

function ensureGrads(ctx) {
    if (gctx === ctx) return;
    gctx = ctx;
    GRAD_BG = ctx.createLinearGradient(0, 0, 0, H);
    GRAD_BG.addColorStop(0, PAL.bgTop);
    GRAD_BG.addColorStop(0.45, PAL.bgMid);
    GRAD_BG.addColorStop(1, PAL.bgLow);

    GRAD_BULB = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    GRAD_BULB.addColorStop(0, 'rgba(255,200,120,0.34)');
    GRAD_BULB.addColorStop(0.35, 'rgba(255,170,90,0.10)');
    GRAD_BULB.addColorStop(1, 'rgba(255,150,70,0)');


    GRAD_CONE = ctx.createLinearGradient(0, 0, 0, 1);
    GRAD_CONE.addColorStop(0, 'rgba(255,205,130,0.16)');
    GRAD_CONE.addColorStop(1, 'rgba(255,190,110,0)');

    GRAD_SHAFT = ctx.createLinearGradient(0, 640, 0, 2200);
    GRAD_SHAFT.addColorStop(0, 'rgba(130,180,196,0.07)');
    GRAD_SHAFT.addColorStop(1, 'rgba(130,180,196,0)');

    GRAD_COLD = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    GRAD_COLD.addColorStop(0, 'rgba(120,170,186,0.14)');
    GRAD_COLD.addColorStop(1, 'rgba(120,170,186,0)');

}



function paintWall(c) {
    ensureGrads(c);

    c.fillStyle = PAL.wallSeam;
    c.fillRect(0, 610, W, FLOOR - 610);
    fillFlat(c, PLATES[0], PAL.wallPlate);
    fillFlat(c, PLATES[1], PAL.wallPlateB);
    c.fillStyle = PAL.rivet;
    c.beginPath();
    for (let i = 0; i < RIVETS.length; i += 2) c.rect(RIVETS[i], RIVETS[i + 1], 4, 4);
    c.fill();
    c.fillStyle = PAL.rust;
    c.beginPath();
    for (let i = 0; i < STREAKS.length; i += 4) {
        const x = STREAKS[i],
            y = STREAKS[i + 1],
            w = STREAKS[i + 2],
            h = STREAKS[i + 3];
        c.moveTo(x, y);
        c.lineTo(x + w, y);
        c.lineTo(x + w * 0.62, y + h);
        c.lineTo(x + w * 0.38, y + h * 0.8);
        c.closePath();
    }
    c.fill();


    for (let i = 0; i < WINDOWS.length; i += 4) {
        const x = WINDOWS[i],
            y = WINDOWS[i + 1],
            w = WINDOWS[i + 2],
            h = WINDOWS[i + 3];
        c.fillStyle = PAL.window;
        c.beginPath();
        c.moveTo(x, y + h);
        c.lineTo(x, y + w * 0.5);
        c.arc(x + w * 0.5, y + w * 0.5, w * 0.5, Math.PI, 0);
        c.lineTo(x + w, y + h);
        c.closePath();
        c.fill();
        c.fillStyle = PAL.windowBar;
        for (let k = 1; k < 4; k++) c.fillRect(x + (w * k) / 4 - 4, y + 20, 8, h - 20);
        c.fillRect(x, y + h * 0.55, w, 8);
        c.fillRect(x - 12, y + h, w + 24, 14);
    }
}


function paintPipes(c) {
    ensureGrads(c);
    c.fillStyle = PAL.pipe;
    c.beginPath();
    for (let i = 0; i < PIPES.length; i += 4) c.rect(PIPES[i], PIPES[i + 2], PIPES[i + 1], PIPES[i + 3] - PIPES[i + 2]);
    for (let i = 0; i < HPIPES.length; i += 4) c.rect(HPIPES[i], HPIPES[i + 2], HPIPES[i + 1] - HPIPES[i], HPIPES[i + 3]);
    c.fill();
    c.fillStyle = PAL.pipeHi;
    c.beginPath();
    for (let i = 0; i < PIPES.length; i += 4) c.rect(PIPES[i] + 4, PIPES[i + 2], 4, PIPES[i + 3] - PIPES[i + 2]);
    for (let i = 0; i < HPIPES.length; i += 4) c.rect(HPIPES[i], HPIPES[i + 2] + 3, HPIPES[i + 1] - HPIPES[i], 3);
    c.fill();

    c.fillStyle = '#20292d';
    c.beginPath();
    for (let i = 0; i < PIPES.length; i += 4) {
        for (let y = PIPES[i + 2] + 120; y < PIPES[i + 3] - 40; y += 260) c.rect(PIPES[i] - 5, y, PIPES[i + 1] + 10, 14);
    }
    c.fill();
    c.strokeStyle = 'rgba(140,70,40,0.55)';
    c.lineWidth = 5;
    c.beginPath();
    for (let q = 0; q < 2; q++) {
        const vx = q ? W - 317 : 317;
        c.moveTo(vx + 26, 1180);
        c.arc(vx, 1180, 26, 0, TAU);
        c.moveTo(vx - 26, 1180);
        c.lineTo(vx + 26, 1180);
        c.moveTo(vx, 1154);
        c.lineTo(vx, 1206);
    }
    c.stroke();

    for (let q = 0; q < 2; q++) {
        const bx = q ? W - 270 - 520 : 270;
        c.fillStyle = '#141b1e';
        c.beginPath();
        c.moveTo(bx, 1840);
        c.lineTo(bx, 1560);
        c.arc(bx + 260, 1560, 260, Math.PI, 0);
        c.lineTo(bx + 520, 1840);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(120,62,30,0.16)';
        c.fillRect(bx, 1600, 520, 18);
        c.fillRect(bx, 1730, 520, 18);
        c.fillStyle = 'rgba(0,0,0,0.35)';
        c.beginPath();
        c.arc(bx + 260, 1470, 44, 0, TAU);
        c.fill();
        c.strokeStyle = 'rgba(150,120,96,0.25)';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(bx + 260, 1470, 44, 0, TAU);
        c.stroke();
    }
}


function paintTruss(c) {
    ensureGrads(c);

    c.fillStyle = PAL.truss;
    c.fillRect(0, 380, W, 70);
    c.fillRect(0, ROOF - 34, W, 34);
    c.strokeStyle = PAL.truss;
    c.lineWidth = 16;
    c.beginPath();
    for (let x = 0; x < W; x += 200) {
        c.moveTo(x, 450);
        c.lineTo(x + 100, ROOF - 30);
        c.moveTo(x + 200, 450);
        c.lineTo(x + 100, ROOF - 30);
    }
    c.stroke();
    c.lineWidth = 12;
    c.beginPath();
    for (let i = 0; i < RODS.length; i += 2) {
        c.moveTo(RODS[i], ROOF);
        c.lineTo(RODS[i], RODS[i + 1]);
    }
    c.stroke();
    c.strokeStyle = PAL.trussHi;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 452);
    c.lineTo(W, 452);
    c.moveTo(0, ROOF - 32);
    c.lineTo(W, ROOF - 32);
    c.stroke();

    c.fillStyle = '#23201c';
    for (let i = 0; i < HANG.length; i++) {
        if (HANG[i].y !== ROOF) continue;
        c.fillRect(HANG[i].x - 20, ROOF - 6, 40, 16);
    }
}


function paintCone(c) {
    ensureGrads(c);
    c.save();
    c.scale(1, 620);
    c.fillStyle = GRAD_CONE;
    c.beginPath();
    c.moveTo(-18, 0);
    c.lineTo(18, 0);
    c.lineTo(330, 1);
    c.lineTo(-330, 1);
    c.closePath();
    c.fill();
    c.restore();
}


function paintGlow(c) {
    ensureGrads(c);
    blot(c, 0, 0, 230, GRAD_BULB);
}

function blot(ctx, x, y, r, grad) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r, r);
    ctx.fillStyle = grad;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

function fillFlat(ctx, arr, colour) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (let i = 0; i < arr.length; i += 4) ctx.rect(arr[i], arr[i + 1], arr[i + 2], arr[i + 3]);
    ctx.fill();
}

function flicker(t, s, broken) {
    const base = 0.82 + 0.1 * Math.sin(t * 7.1 + s) * Math.sin(t * 3.3 + s * 2.1);
    if (!broken) return base;

    const ph = (t * 0.37 + s) % 1;
    if (ph > 0.82) return Math.sin(t * 60) > 0.2 ? 0.08 : 0.9;
    return base;
}






const LINK = 21;

function linksPath(ctx, x, y0, len, sway, face) {
    const n = Math.max(2, Math.round(len / LINK));
    const step = len / n;
    for (let i = face ? 0 : 1; i < n; i += 2) {
        const k = (i + 0.5) / n;
        const yy = y0 + (i + 0.5) * step;
        const xx = x + sway * k * k;
        if (face) {
            ctx.moveTo(xx + 6.5, yy);
            ctx.ellipse(xx, yy, 6.5, step * 0.62, 0, 0, TAU);
        } else {
            ctx.rect(xx - 2.5, yy - step * 0.62, 5, step * 1.24);
        }
    }
}

function drawChain(ctx, x, y0, len, sway, col, hi) {
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = col;
    ctx.beginPath();
    linksPath(ctx, x, y0, len, sway, true);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    linksPath(ctx, x, y0, len, sway, false);
    ctx.fill();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = hi;
    ctx.beginPath();
    linksPath(ctx, x - 1.5, y0, len, sway, true);
    ctx.stroke();
}

function drawHook(ctx, x, y) {
    ctx.lineWidth = 7;
    ctx.strokeStyle = PAL.chainDark;
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x, y + 14);
    ctx.arc(x - 14, y + 14, 14, 0, Math.PI * 0.95);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PAL.chainHi;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(x - 14, y + 14, 14, 0.2, Math.PI * 0.6);
    ctx.stroke();
    ctx.globalAlpha = 1;
}




const SURF_COL = {
    floor: '#3a2f29',
    wall: '#2c2420',
    deck: '#44362d',
    crate: '#4b3a2e',
    beam: '#57453a',
    girder: '#503f35',
    hoist: '#4e3f33',
    catwalk: '#352e2a',
};
const LIP = '#8a6d56';
const LIP_DIM = '#6b5343';
const SEAM = '#1a1411';
const RIVET = '#806755';
const RUST_A = 'rgba(146,70,28,0.34)';
const RUST_B = 'rgba(92,40,16,0.40)';
const HAZARD = 'rgba(206,160,58,0.62)';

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
    const vw = ((game.view && game.view.w) || 1920) / (2 * z) + 200;
    const vh = ((game.view && game.view.h) || 1080) / (2 * z) + 200;
    VR.x0 = cam.x - vw;
    VR.x1 = cam.x + vw;
    VR.y0 = cam.y - vh;
    VR.y1 = cam.y + vh;
    return VR;
}


function paintHoist(ctx, x, y, w, h) {
    ctx.fillStyle = SURF_COL.hoist;
    ctx.fillRect(x, y + 3, w, h - 3);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 4, y + 10, w - 8, h - 14);
    ctx.clip();
    ctx.fillStyle = HAZARD;
    ctx.beginPath();
    for (let sx = x - h; sx < x + w + h; sx += 36) {
        ctx.moveTo(sx, y + h);
        ctx.lineTo(sx + 18, y + h);
        ctx.lineTo(sx + 18 + h, y);
        ctx.lineTo(sx + h, y);
        ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = LIP;
    ctx.fillRect(x, y + 3, w, 5);

    ctx.fillStyle = '#2a211c';
    ctx.fillRect(x + 22, y + 2, 16, h - 2);
    ctx.fillRect(x + w - 38, y + 2, 16, h - 2);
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
        const k = KIND[i],
            d = SURF[i];
        const w = s.w,
            h = s.h;
        if (k === 'hoist') {
            paintHoist(ctx, x, y, w, h);
            continue;
        }
        ctx.fillStyle = SURF_COL[k];
        ctx.fillRect(x, y + 3, w, h - 3);

        if (k === 'crate') {

            ctx.strokeStyle = SEAM;
            ctx.lineWidth = 8;
            ctx.strokeRect(x + 6, y + 10, w - 12, h - 16);
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(x + 12, y + 16);
            ctx.lineTo(x + w - 12, y + h - 12);
            ctx.moveTo(x + w - 12, y + 16);
            ctx.lineTo(x + 12, y + h - 12);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(160,126,98,0.22)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + 14, y + 13);
            ctx.lineTo(x + w - 10, y + h - 15);
            ctx.stroke();
            ctx.fillStyle = RIVET;
            ctx.fillRect(x + 4, y + 8, 14, 14);
            ctx.fillRect(x + w - 18, y + 8, 14, 14);
            ctx.fillRect(x + 4, y + h - 18, 14, 14);
            ctx.fillRect(x + w - 18, y + h - 18, 14, 14);
        } else if (k === 'catwalk') {

            ctx.save();
            ctx.beginPath();
            ctx.rect(x + 2, y + 10, w - 4, h - 16);
            ctx.clip();
            ctx.strokeStyle = 'rgba(8,6,5,0.9)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            for (let gx = x - h; gx < x + w; gx += 14) {
                ctx.moveTo(gx, y + h);
                ctx.lineTo(gx + h, y);
            }
            ctx.stroke();
            ctx.restore();
            ctx.fillStyle = LIP_DIM;
            ctx.fillRect(x, y + h - 6, w, 6);
            ctx.fillStyle = SEAM;
            for (let bx = x + 40; bx < x + w - 20; bx += 120) ctx.fillRect(bx, y + 8, 8, h - 10);
        } else if (k === 'beam' || k === 'girder') {

            ctx.fillStyle = SEAM;
            ctx.fillRect(x + 6, y + 11, w - 12, h - 18);
            ctx.fillStyle = LIP_DIM;
            ctx.fillRect(x, y + h - 6, w, 6);
            if (d.holes) {
                ctx.fillStyle = '#0b0908';
                ctx.beginPath();
                for (let q = 0; q < d.holes.length; q++) {
                    ctx.moveTo(x + d.holes[q] + 18, y + h * 0.55);
                    ctx.ellipse(x + d.holes[q], y + h * 0.55, 18, 8, 0, 0, TAU);
                }
                ctx.fill();
            }
        } else {

            if (d.seams) {
                ctx.fillStyle = SEAM;
                const hh = k === 'floor' ? Math.min(h, 300) : h;
                for (let q = 0; q < d.seams.length; q++) ctx.fillRect(x + d.seams[q], y + 10, 4, hh - 10);
            }
            if (k === 'wall') {
                ctx.fillStyle = SEAM;
                for (let by = y + 60; by < y + h - 20; by += 120) ctx.fillRect(x, by, w, 6);
                ctx.fillStyle = 'rgba(0,0,0,0.35)';
                ctx.fillRect(x + w - 22, y + 8, 22, h - 8);
            }
            if (k === 'deck') {

                ctx.fillStyle = 'rgba(206,160,58,0.16)';
                ctx.fillRect(x, y + 28, w, 14);
                ctx.fillStyle = '#16110f';
                const gx = x + w * 0.5 - 70;
                for (let q = 0; q < 6; q++) ctx.fillRect(gx + q * 24, y + 150, 12, 90);
            }
            if (k === 'floor') {

                ctx.fillStyle = '#120e0c';
                for (let q = 0; q < 3; q++) {
                    const cx = q === 1 ? MID : (q === 0 ? 1300 : W - 1300);
                    for (let b = 0; b < 5; b++) ctx.fillRect(cx - 54 + b * 24, y + 22, 12, 30);
                }
                ctx.fillStyle = 'rgba(0,0,0,0.25)';
                ctx.fillRect(x, y + 60, w, h - 60);
            }
        }


        const Ru = d.rust;
        ctx.fillStyle = RUST_A;
        ctx.beginPath();
        for (let q = 0; q < Ru.length; q += 4) {
            ctx.moveTo(x + Ru[q] + Ru[q + 2], y + Ru[q + 1]);
            ctx.ellipse(x + Ru[q], y + Ru[q + 1], Ru[q + 2], Ru[q + 3], 0, 0, TAU);
        }
        ctx.fill();
        ctx.fillStyle = RUST_B;
        ctx.beginPath();
        for (let q = 0; q < Ru.length; q += 8) {
            ctx.moveTo(x + Ru[q] + Ru[q + 2] * 0.5, y + Ru[q + 1]);
            ctx.ellipse(x + Ru[q], y + Ru[q + 1], Ru[q + 2] * 0.5, Ru[q + 3] * 0.55, 0, 0, TAU);
        }
        ctx.fill();


        const Rv = d.rivets;
        ctx.fillStyle = RIVET;
        ctx.beginPath();
        for (let q = 0; q < Rv.length; q += 2) ctx.rect(x + Rv[q] - 3, y + Rv[q + 1] - 3, 6, 6);
        ctx.fill();
        ctx.fillStyle = SEAM;
        ctx.beginPath();
        for (let q = 0; q < Rv.length; q += 2) ctx.rect(x + Rv[q], y + Rv[q + 1], 3, 3);
        ctx.fill();


        ctx.fillStyle = LIP;
        ctx.fillRect(x, y + 3, w, k === 'floor' || k === 'deck' ? 7 : 5);
    }


    ctx.globalCompositeOperation = 'lighter';
    for (let li = 0; li < LAMPS.length; li += 4) {
        const lx = LAMPS[li],
            ly = LAMPS[li + 1];
        if (lx < v.x0 - 500 || lx > v.x1 + 500) continue;
        const f = flicker(t, LAMPS[li + 2], LAMPS[li + 3]);
        for (let i = 0; i < n; i++) {
            const s = slabs[i];
            const top = s.y + (s.oy || 0);
            const dy = top - ly;
            if (dy < 60 || dy > 1300 || top > H) continue;
            const spread = Math.min(460, 30 + dy * 0.5);
            if (lx < s.x - spread * 0.5 || lx > s.x + s.w + spread * 0.5) continue;
            ctx.save();
            ctx.translate(lx, top + 4);
            ctx.scale(spread, 22);
            ctx.globalAlpha = f * Math.max(0.25, 1 - dy / 1400);
            ctx.fillStyle = GRAD_BULB;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}


export default {
    name: N_('THE CHAINWORKS'),
    music: 'scary',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 520,
            y: 1840 - 54 - 6
        },
        {
            x: W - 520,
            y: 1840 - 54 - 6
        },
    ],



    stims: [{
        x: 1340,
        y: 2200
    }, {
        x: W - 1340,
        y: 2200
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,




    drawBack(ctx, game, map) {
        ensureGrads(ctx);
        const t = (game && game.time && game.time.elapsed) || 0;
        const cam = game && game.camera;
        const camX = cam && typeof cam.x === 'number' ? cam.x : MID;
        const owner = map && map.name;


        ctx.fillStyle = GRAD_BG;
        ctx.fillRect(0, 0, W, H);


        bakedLayer(ctx, game, owner, 'wall', 0, 600, W, H - 600, 0.75, paintWall);
        ensureGrads(ctx);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = GRAD_SHAFT;
        ctx.beginPath();
        for (let i = 0; i < WINDOWS.length; i += 4) {
            const x = WINDOWS[i],
                w = WINDOWS[i + 2];
            const sway = Math.sin(t * 0.13 + i) * 20;
            ctx.moveTo(x + 10, 700);
            ctx.lineTo(x + w - 10, 700);
            ctx.lineTo(x + w + 380 + sway, FLOOR);
            ctx.lineTo(x + 160 + sway, FLOOR);
            ctx.closePath();
        }
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';


        ctx.save();
        ctx.translate((camX - MID) * 0.08, 0);
        ctx.fillStyle = PAL.cog;
        for (let i = 0; i < COGS.length; i += 5) {
            const cx = COGS[i],
                cy = COGS[i + 1],
                r = COGS[i + 2],
                teeth = COGS[i + 3];
            const a0 = t * COGS[i + 4];
            ctx.beginPath();
            for (let k = 0; k < teeth; k++) {
                const a = a0 + (k / teeth) * TAU;
                const da = (TAU / teeth) * 0.26;
                ctx.lineTo(cx + Math.cos(a - da) * r, cy + Math.sin(a - da) * r);
                ctx.lineTo(cx + Math.cos(a - da * 0.6) * (r + 22), cy + Math.sin(a - da * 0.6) * (r + 22));
                ctx.lineTo(cx + Math.cos(a + da * 0.6) * (r + 22), cy + Math.sin(a + da * 0.6) * (r + 22));
                ctx.lineTo(cx + Math.cos(a + da) * r, cy + Math.sin(a + da) * r);
            }
            ctx.closePath();
            ctx.moveTo(cx + r * 0.32, cy);
            ctx.arc(cx, cy, r * 0.32, 0, TAU, true);
            ctx.fill('evenodd');
        }
        ctx.restore();

        bakedLayer(ctx, game, owner, 'pipes', 0, 550, W, 1900 - 550, 0.75, paintPipes);
        ensureGrads(ctx);



        ctx.strokeStyle = 'rgba(150,120,96,0.25)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let q = 0; q < 2; q++) {
            const bx = q ? W - 270 - 520 : 270;

            const ang = -2.2 + 1.6 + Math.sin(t * 2.9 + bx) * 0.25 + Math.sin(t * 17 + bx) * 0.05;
            ctx.moveTo(bx + 260, 1470);
            ctx.lineTo(bx + 260 + Math.cos(ang) * 34, 1470 + Math.sin(ang) * 34);
        }
        ctx.stroke();


        ctx.strokeStyle = PAL.farChain;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < FAR_CHAINS.length; i += 4) {
            const x = FAR_CHAINS[i],
                y0 = FAR_CHAINS[i + 1],
                len = FAR_CHAINS[i + 2];
            const sw = Math.sin(t * 0.5 + FAR_CHAINS[i + 3]) * 6;
            for (let y = 0; y < len; y += 16) {
                const k = y / len;
                ctx.moveTo(x + sw * k * k + 3.5, y0 + y + 8);
                ctx.ellipse(x + sw * k * k, y0 + y + 8, 3.5, 7, 0, 0, TAU);
            }
        }
        ctx.stroke();


        bakedLayer(ctx, game, owner, 'truss', 0, 370, W, 1320 - 370, 0.75, paintTruss);
        ensureGrads(ctx);


        for (let i = 0; i < LAMPS.length; i += 4) {
            const x = LAMPS[i],
                y = LAMPS[i + 1],
                f = flicker(t, LAMPS[i + 2], LAMPS[i + 3]);
            const sw = Math.sin(t * 0.8 + LAMPS[i + 2]) * 5;
            ctx.strokeStyle = PAL.cable;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x, ROOF);
            ctx.lineTo(x + sw, y);
            ctx.stroke();

            ctx.globalCompositeOperation = 'lighter';
            ctx.save();
            ctx.translate(x + sw, y + 20);
            ctx.globalAlpha = f;
            bakedLayer(ctx, game, owner, 'bulbCone', -332, -2, 664, 624, 0.5, paintCone);
            ctx.globalAlpha = 1;
            ctx.translate(0, 2);
            ctx.scale(f, f);
            bakedLayer(ctx, game, owner, 'bulbGlow', -231, -231, 462, 462, 0.5, paintGlow);
            ctx.restore();
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = PAL.cage;
            ctx.fillRect(x + sw - 26, y - 4, 52, 10);
            ctx.globalAlpha = 0.35 + 0.65 * f;
            ctx.fillStyle = PAL.bulb;
            ctx.beginPath();
            ctx.ellipse(x + sw, y + 22, 11, 14, 0, 0, TAU);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = PAL.cage;
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let k = -1; k <= 1; k++) {
                ctx.moveTo(x + sw + k * 16, y + 6);
                ctx.lineTo(x + sw + k * 10, y + 42);
            }
            ctx.moveTo(x + sw - 20, y + 24);
            ctx.lineTo(x + sw + 20, y + 24);
            ctx.stroke();
        }


        ctx.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 2; q++) {
            const ex = q ? W - 380 : 380;
            const f = 0.75 + 0.25 * Math.sin(t * 1.3 + ex);
            blot(ctx, ex, 1540, 90 * f, GRAD_COLD);
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = PAL.exit;
        ctx.fillRect(344, 1528, 72, 22);
        ctx.fillRect(W - 416, 1528, 72, 22);


        ctx.fillStyle = PAL.puddle;
        ctx.beginPath();
        for (let i = 0; i < PUDDLES.length; i += 3) {
            ctx.moveTo(PUDDLES[i] + PUDDLES[i + 2], PUDDLES[i + 1] - 3);
            ctx.ellipse(PUDDLES[i], PUDDLES[i + 1] - 3, PUDDLES[i + 2], 5, 0, 0, TAU);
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
            const ph = ((t + DRIPS[i + 4]) % per);
            const fallT = Math.sqrt((2 * (y1 - y0)) / 2400);
            if (ph < 0.5) {
                const s = ph / 0.5;
                ctx.beginPath();
                ctx.ellipse(x, y0 + 3 + s * 3, 2 + s * 2, 3 + s * 3, 0, 0, TAU);
                ctx.fill();
            } else if (ph < 0.5 + fallT) {
                const e = ph - 0.5;
                const yy = y0 + 6 + 1200 * e * e;
                ctx.fillRect(x - 2, yy - 10, 4, 14);
            } else {
                const e = ph - 0.5 - fallT;
                if (e < 0.45) {
                    ctx.globalAlpha = 1 - e / 0.45;
                    ctx.beginPath();
                    ctx.ellipse(x, y1 - 3, 6 + e * 90, 2 + e * 8, 0, 0, TAU);
                    ctx.stroke();
                    ctx.globalAlpha = 1;
                }
            }
        }


        for (let i = 0; i < HANG.length; i++) {
            const c = HANG[i];
            const sway = typeof c.hoist === 'number' ? 0 : Math.sin(t * 0.9 + i * 1.7) * 3;
            drawChain(ctx, c.x, c.y, c.len, sway, PAL.chain, PAL.chainHi);
            if (HOOKED[i]) drawHook(ctx, c.x + sway, c.y + c.len);
        }
    },





    drawFront(ctx, game, map) {
        ensureGrads(ctx);
        const t = (game && game.time && game.time.elapsed) || 0;


        drawSurfaces(ctx, game, map, t);


        ctx.fillStyle = 'rgba(255,214,160,0.14)';
        ctx.beginPath();
        for (let i = 0; i < MOTES.length; i += 7) {
            const span = MOTES[i + 2];
            const y = 700 + ((MOTES[i + 1] + t * MOTES[i + 3]) % span);
            const x = MOTES[i] + Math.sin(t * 0.4 + MOTES[i + 5]) * MOTES[i + 4];
            ctx.moveTo(x + MOTES[i + 6], y);
            ctx.arc(x, y, MOTES[i + 6], 0, TAU);
        }
        ctx.fill();


        ctx.fillStyle = PAL.fg;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(0, 380, 70, H - 380);
        ctx.fillRect(W - 70, 380, 70, H - 380);
        fillFlat(ctx, FG_BITS, PAL.fg);
        ctx.globalAlpha = 1;
    },
};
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
    bakedLayer,
    inCull
} from '../../render/bake.js';
import {
    mapImage
} from '../../render/mapimg.js';




let _seed = 0x5EED0C | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();
const ri = (a, b) => Math.floor(rr(a, b + 1 - 1e-9));

const TAU = Math.PI * 2;
const W = 4600,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;
const CHIP_H = 30;








const PAL = {
    accent: '#e3b25a',
    slab: '#3a1a14',
    slabShade: '#1a0a07',

    roomTop: '#070304',
    roomMid: '#170a0d',
    roomLow: '#2a1215',
    roomTable: '#1b0c0b',

    lip: '#ffe9bd',
    lipGlow: 'rgba(255,226,160,0.55)',
    drop: 'rgba(8,2,3,0.42)',

    felt: '#1f7547',
    feltLit: '#2f9a5f',
    feltDark: '#0f4429',
    brass: '#c79a46',
    brassLit: '#f2d38a',
    brassDark: '#7c5a22',
    wood: '#4a1d11',
    woodLit: '#6e2e1a',
    woodDark: '#240c06',
    leather: '#5b171d',
    leatherLit: '#86303a',
    leatherDark: '#300a0e',

    die: '#c2162c',
    dieLit: '#ec4a5d',
    dieDark: '#6e0716',
    pip: '#f8f2e6',

    card: '#f4eee2',
    cardEdge: '#cfc6b3',
    back: '#9b1b29',
    backLit: '#c73847',
    ink: '#1c1a20',
    inkRed: '#b3172a',

    glass: '#1b6843',
    glassLit: '#3fae76',
    glassDark: '#0c3a24',
    bulb: 'rgba(255,229,160,0.95)',

    light: 'rgba(255,214,140,0.20)',
    pool: 'rgba(255,214,140,0.55)',
    smoke: 'rgba(214,200,190,0.05)',
    edge: 'rgba(227,178,90,0.14)',
};


const CHIPS = [
    ['#b3252f', '#6f121a', '#f1e7d4', '#d9545b'],
    ['#24509f', '#132f63', '#f1e7d4', '#4d78c6'],
    ['#24252c', '#0c0c10', '#e3bd62', '#454650'],
    ['#1e8149', '#0f4f2c', '#f1e7d4', '#43a86c'],
    ['#69329c', '#3f1c62', '#f1e7d4', '#8f5cc2'],
    ['#e6ddca', '#a99d84', '#b3252f', '#f6f0e3'],
    ['#d2a13c', '#8d6419', '#fff3d2', '#ecc566'],
];
const DENOM = ['5', '25', '100', '1K', '500', '1', '5K'];













const SLABS = [];
const KIND = [];
const mirror = (s) => ({
    x: W - s.x - s.w,
    y: s.y,
    w: s.w,
    h: s.h
});

function pair(s, kind) {
    SLABS.push({
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h
    });
    KIND.push(kind);
    SLABS.push(mirror(s));
    KIND.push(kind);
}

function single(s, kind) {
    SLABS.push({
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h
    });
    KIND.push(kind);
}

single({
    x: 360,
    y: FLOOR,
    w: W - 720,
    h: 300
}, 'felt');
pair({
    x: 200,
    y: 2020,
    w: 160,
    h: 480
}, 'rail');
pair({
    x: 360,
    y: 1840,
    w: 540,
    h: 360
}, 'rack');
pair({
    x: 360,
    y: 1480,
    w: 160,
    h: 360
}, 'stack');
pair({
    x: 520,
    y: 1660,
    w: 140,
    h: 180
}, 'stack');
pair({
    x: 580,
    y: 1300,
    w: 260,
    h: 36
}, 'lamp');
pair({
    x: 900,
    y: 2020,
    w: 180,
    h: 180
}, 'die');
pair({
    x: 980,
    y: 1480,
    w: 240,
    h: 36
}, 'lamp');
pair({
    x: 1360,
    y: 2020,
    w: 180,
    h: 180
}, 'die');
pair({
    x: 1540,
    y: 1840,
    w: 160,
    h: 360
}, 'stack');
pair({
    x: 1320,
    y: 1660,
    w: 220,
    h: 36
}, 'lamp');
pair({
    x: 1700,
    y: 2020,
    w: 180,
    h: 180
}, 'die');
single({
    x: 1880,
    y: 1840,
    w: 840,
    h: 20
}, 'card');
pair({
    x: 1880,
    y: 1660,
    w: 160,
    h: 180
}, 'stack');
single({
    x: 2040,
    y: 1480,
    w: 520,
    h: 20
}, 'card');
single({
    x: 2200,
    y: 1300,
    w: 200,
    h: 180
}, 'pot');
pair({
    x: 2040,
    y: 1120,
    w: 160,
    h: 20
}, 'card');

const SPAWN_TOP = 1840;
const LAMPS = [];
for (let i = 0; i < SLABS.length; i++)
    if (KIND[i] === 'lamp') LAMPS.push(i);




function stackChips(n, pot) {

    const out = [];
    let col = pot ? 6 : ri(0, 5),
        run = ri(2, 5);
    for (let j = 0; j < n; j++) {
        if (run-- <= 0) {
            col = pot ? (rnd() < 0.7 ? 6 : (rnd() < 0.5 ? 2 : 4)) : ri(0, 5);
            run = ri(2, 5);
        }
        out.push({
            col,
            dx: rr(-3.5, 3.5)
        });
    }
    return out;
}

const DECO = SLABS.map((s, i) => {
    const k = KIND[i];
    const d = {
        kind: k
    };
    if (k === 'stack' || k === 'pot') {
        d.chips = stackChips(Math.round(s.h / CHIP_H), k === 'pot');
    } else if (k === 'rack') {

        d.slots = [];
        for (let r = 0; r < 3; r++)
            for (let c = 0; c < 4; c++) d.slots.push(ri(0, 5), rr(0, TAU));
    } else if (k === 'die') {
        d.face = [5, 3, 4][(i >> 1) % 3];
        if (i & 1) d.face = 7 - d.face;
    } else if (k === 'felt') {
        d.specks = [];
        for (let q = 0; q < 900; q++) d.specks.push(rr(0, s.w), rr(0, 16), rr(0.6, 1.6), rnd() < 0.5 ? 1 : 0);
    }
    return d;
});



const RANKS = ['A', 'K', 'Q', 'J', '10', '7'];
const FRAMES = [];

function frameRow(x0, x1, base, top, count, slab) {
    const span = (x1 - x0) / count;
    for (let q = 0; q < count; q++) {
        const cx = x0 + span * (q + 0.5);
        const face = () => (rnd() < 0.32 ? 10 + ri(0, RANKS.length - 1) * 4 + ri(0, 3) : ri(0, 1));
        FRAMES.push(cx, base, top, face(), face(), slab);
    }
}
frameRow(1880, 2720, FLOOR, 1860, 3, 23);
frameRow(2040, 2560, 1840, 1500, 2, 26);
frameRow(2040, 2200, 1480, 1140, 1, 28);
frameRow(2400, 2560, 1480, 1140, 1, 29);



const LITTER = [];
for (const [x, n] of [
        [470, 0],
        [1180, 3],
        [1230, 1],
        [1990, 0],
        [2600, 0],
        [3370, 0],
        [3420, 1],
        [4130, 0]
    ]) {
    for (let q = 0; q < (n || ri(1, 3)); q++) LITTER.push(x + rr(-40, 40), ri(0, 5), rr(0.8, 1.1));
}
for (let q = 0; q < 10; q++) {
    const x = rr(1100, 1320);
    LITTER.push(q < 5 ? x : W - x, ri(0, 5), rr(0.8, 1.1));
}


const POOLS = [];
for (const li of LAMPS) {
    const L = SLABS[li];
    const cx = L.x + L.w * 0.5;
    let best = null;
    for (let j = 0; j < SLABS.length; j++) {
        const s = SLABS[j];
        if (j === li || s.y <= L.y + L.h || cx < s.x - 10 || cx > s.x + s.w + 10) continue;
        if (!best || s.y < best.y) best = s;
    }
    if (best) POOLS.push(cx, best.y, L.w * 0.5 + (best.y - L.y) * 0.32, li);
}


const BOKEH_HUES = ['rgba(255,196,110,', 'rgba(255,120,90,', 'rgba(255,226,170,', 'rgba(120,200,170,', 'rgba(230,120,160,'];
const BOKEH = [];
for (let q = 0; q < 46; q++) {
    const x = rr(80, MID - 60);
    const y = rr(260, 1900);
    const r = rr(18, 70);
    const hue = ri(0, BOKEH_HUES.length - 1);
    const a = rr(0.05, 0.16);
    const p = rr(0.05, 0.22);
    const ph = rr(0, TAU);
    BOKEH.push(x, y, r, hue, a, p, ph);
    BOKEH.push(W - x + rr(-60, 60), y + rr(-40, 40), r * rr(0.8, 1.2), hue, a, p, ph + 1.7);
}
const BOKEH_FILL = BOKEH_HUES.map((h) => [h + '1)', h + '0)']);


const SMOKE = [];
for (let q = 0; q < 18; q++) SMOKE.push(rr(200, W - 200), rr(900, 2050), rr(160, 420), rr(18, 46), rr(8, 22), rnd(), rr(0.5, 1));




function rrect(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.arcTo(x + w, y, x + w, y + r, r);
    c.lineTo(x + w, y + h - r);
    c.arcTo(x + w, y + h, x + w - r, y + h, r);
    c.lineTo(x + r, y + h);
    c.arcTo(x, y + h, x, y + h - r, r);
    c.lineTo(x, y + r);
    c.arcTo(x, y, x + r, y, r);
    c.closePath();
}

function suit(c, kind, cx, cy, s) {
    c.beginPath();
    if (kind === 1) {
        c.moveTo(cx, cy + s * 0.48);
        c.bezierCurveTo(cx - s * 0.95, cy - s * 0.05, cx - s * 0.48, cy - s * 0.78, cx, cy - s * 0.3);
        c.bezierCurveTo(cx + s * 0.48, cy - s * 0.78, cx + s * 0.95, cy - s * 0.05, cx, cy + s * 0.48);
    } else if (kind === 2) {
        c.moveTo(cx, cy - s * 0.58);
        c.quadraticCurveTo(cx + s * 0.2, cy - s * 0.2, cx + s * 0.42, cy);
        c.quadraticCurveTo(cx + s * 0.2, cy + s * 0.2, cx, cy + s * 0.58);
        c.quadraticCurveTo(cx - s * 0.2, cy + s * 0.2, cx - s * 0.42, cy);
        c.quadraticCurveTo(cx - s * 0.2, cy - s * 0.2, cx, cy - s * 0.58);
    } else if (kind === 0) {
        c.moveTo(cx, cy - s * 0.55);
        c.bezierCurveTo(cx + s * 0.95, cy + s * 0.02, cx + s * 0.5, cy + s * 0.68, cx, cy + s * 0.24);
        c.bezierCurveTo(cx - s * 0.5, cy + s * 0.68, cx - s * 0.95, cy + s * 0.02, cx, cy - s * 0.55);
        c.moveTo(cx, cy + s * 0.12);
        c.lineTo(cx + s * 0.2, cy + s * 0.58);
        c.lineTo(cx - s * 0.2, cy + s * 0.58);
        c.closePath();
    } else {
        const r = s * 0.23;
        c.moveTo(cx + r, cy - s * 0.26);
        c.arc(cx, cy - s * 0.26, r, 0, TAU);
        c.moveTo(cx - s * 0.24 + r, cy + s * 0.06);
        c.arc(cx - s * 0.24, cy + s * 0.06, r, 0, TAU);
        c.moveTo(cx + s * 0.24 + r, cy + s * 0.06);
        c.arc(cx + s * 0.24, cy + s * 0.06, r, 0, TAU);
        c.moveTo(cx, cy);
        c.lineTo(cx + s * 0.17, cy + s * 0.58);
        c.lineTo(cx - s * 0.17, cy + s * 0.58);
        c.closePath();
    }
    c.fill();
}


function lip(c, x, y, w) {
    c.fillStyle = PAL.lipGlow;
    c.fillRect(x + 1, y - 1, w - 2, 2);
    c.fillStyle = PAL.lip;
    c.fillRect(x + 2, y, w - 4, 3);
}






function chipSide(c, x, y, w, h, col, top) {
    const C = CHIPS[col];
    rrect(c, x, y, w, h, 5);
    c.fillStyle = C[0];
    c.fill();

    c.fillStyle = C[2];
    for (let q = 0; q < 6; q++) {
        const f = (q + 0.5) / 6;
        const sw = Math.max(2.5, w * 0.085 * Math.sin(Math.PI * f));
        c.fillRect(x + w * f - sw * 0.5, y + 6, sw, h - 12);
    }

    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.42)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.14)');
    g.addColorStop(0.42, 'rgba(255,255,255,0.05)');
    g.addColorStop(0.8, 'rgba(0,0,0,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0.5)');
    rrect(c, x, y, w, h, 5);
    c.fillStyle = g;
    c.fill();

    c.fillStyle = C[1];
    c.fillRect(x + 2, y + h - 3, w - 4, 3);
    c.fillStyle = 'rgba(255,255,255,0.22)';
    c.fillRect(x + 4, y + 1, w - 8, 2);
    if (top) {

        c.fillStyle = C[3];
        c.fillRect(x + 3, y, w - 6, 5);
    }
}

function paintStack(c, s, d) {
    const n = d.chips.length;

    for (let j = n - 1; j >= 0; j--) {
        const ch = d.chips[j];
        const y = s.y + j * CHIP_H;
        chipSide(c, s.x + 4 + ch.dx, y, s.w - 8, CHIP_H, ch.col, j === 0);
    }

    const g = c.createLinearGradient(0, s.y + s.h - 40, 0, s.y + s.h);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.35)');
    c.fillStyle = g;
    c.fillRect(s.x, s.y + s.h - 40, s.w, 40);
    lip(c, s.x + 4 + d.chips[0].dx, s.y, s.w - 8);
}


function chipFace(c, cx, cy, r, col, rot, label) {
    const C = CHIPS[col];
    c.fillStyle = C[1];
    c.beginPath();
    c.arc(cx, cy + r * 0.06, r, 0, TAU);
    c.fill();
    c.fillStyle = C[0];
    c.beginPath();
    c.arc(cx, cy, r, 0, TAU);
    c.fill();

    c.strokeStyle = C[2];
    c.lineWidth = r * 0.2;
    for (let k = 0; k < 8; k++) {
        const a = rot + k * TAU / 8;
        c.beginPath();
        c.arc(cx, cy, r * 0.86, a, a + 0.26);
        c.stroke();
    }

    c.fillStyle = C[3];
    c.beginPath();
    c.arc(cx, cy, r * 0.56, 0, TAU);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.45)';
    c.lineWidth = 1.5;
    c.setLineDash([4, 5]);
    c.beginPath();
    c.arc(cx, cy, r * 0.62, 0, TAU);
    c.stroke();
    c.setLineDash([]);
    if (label) {
        c.fillStyle = col === 5 ? '#6f121a' : 'rgba(255,248,232,0.92)';
        c.font = `900 ${Math.round(r * 0.46)}px system-ui, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(DENOM[col], cx, cy + 1);
    }

    const g = c.createRadialGradient(cx - r * 0.35, cy - r * 0.45, 0, cx - r * 0.35, cy - r * 0.45, r * 1.1);
    g.addColorStop(0, 'rgba(255,255,255,0.28)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.04)');
    g.addColorStop(1, 'rgba(0,0,0,0.25)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(cx, cy, r, 0, TAU);
    c.fill();
}

function paintRack(c, s, d) {

    rrect(c, s.x, s.y, s.w, s.h, 10);
    c.fillStyle = PAL.wood;
    c.fill();
    const g = c.createLinearGradient(0, s.y, 0, s.y + s.h);
    g.addColorStop(0, 'rgba(255,190,140,0.10)');
    g.addColorStop(1, 'rgba(0,0,0,0.45)');
    c.fillStyle = g;
    c.fill();

    c.strokeStyle = 'rgba(20,6,2,0.28)';
    c.lineWidth = 1.2;
    for (let q = 0; q < 16; q++) {
        const y = s.y + 30 + q * 21 + Math.sin(q * 2.1) * 4;
        c.beginPath();
        c.moveTo(s.x + 6, y);
        c.bezierCurveTo(s.x + s.w * 0.3, y + 5, s.x + s.w * 0.6, y - 5, s.x + s.w - 6, y + 2);
        c.stroke();
    }

    const top = s.y + 34,
        cw = (s.w - 28) / 4,
        chh = (s.h - 50) / 3;
    for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 4; k++) {
            const x = s.x + 14 + k * cw,
                y = top + r * chh;
            rrect(c, x + 6, y + 6, cw - 12, chh - 12, 14);
            c.fillStyle = '#12050a';
            c.fill();
            c.strokeStyle = 'rgba(255,200,150,0.12)';
            c.lineWidth = 2;
            c.stroke();
            const q = (r * 4 + k) * 2;
            const rad = Math.min(cw, chh) * 0.38;

            c.fillStyle = CHIPS[d.slots[q]][1];
            c.beginPath();
            c.arc(x + cw * 0.5 + 5, y + chh * 0.5 + 4, rad, 0, TAU);
            c.fill();
            chipFace(c, x + cw * 0.5, y + chh * 0.5, rad, d.slots[q], d.slots[q + 1], true);
        }
    }

    c.fillStyle = PAL.woodLit;
    c.fillRect(s.x + 4, s.y + 4, s.w - 8, 22);
    c.fillStyle = PAL.brass;
    c.fillRect(s.x + 2, s.y, s.w - 4, 7);
    c.fillStyle = PAL.brassDark;
    c.fillRect(s.x + 4, s.y + 26, s.w - 8, 3);

    c.fillStyle = PAL.brass;
    for (const cx of [s.x + 14, s.x + s.w - 14]) {
        c.beginPath();
        c.arc(cx, s.y + 16, 6, 0, TAU);
        c.fill();
    }
    lip(c, s.x, s.y, s.w);
}

const PIPS = {
    1: [
        [0.5, 0.5]
    ],
    2: [
        [0.27, 0.27],
        [0.73, 0.73]
    ],
    3: [
        [0.27, 0.27],
        [0.5, 0.5],
        [0.73, 0.73]
    ],
    4: [
        [0.27, 0.27],
        [0.73, 0.27],
        [0.27, 0.73],
        [0.73, 0.73]
    ],
    5: [
        [0.27, 0.27],
        [0.73, 0.27],
        [0.5, 0.5],
        [0.27, 0.73],
        [0.73, 0.73]
    ],
    6: [
        [0.27, 0.25],
        [0.73, 0.25],
        [0.27, 0.5],
        [0.73, 0.5],
        [0.27, 0.75],
        [0.73, 0.75]
    ],
};

function paintDie(c, s, d) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    rrect(c, x, y, w, h, 24);
    c.fillStyle = PAL.dieDark;
    c.fill();
    rrect(c, x + 3, y, w - 6, h - 8, 22);
    c.fillStyle = PAL.die;
    c.fill();

    const g = c.createRadialGradient(x + w * 0.35, y + h * 0.3, 4, x + w * 0.5, y + h * 0.55, w * 0.8);
    g.addColorStop(0, 'rgba(255,140,150,0.55)');
    g.addColorStop(0.45, 'rgba(255,60,80,0.12)');
    g.addColorStop(1, 'rgba(60,0,10,0.45)');
    rrect(c, x + 3, y, w - 6, h - 8, 22);
    c.fillStyle = g;
    c.fill();
    c.fillStyle = PAL.dieLit;
    rrect(c, x + 8, y + 2, w - 16, 20, 9);
    c.fill();

    const fx = x + 18,
        fy = y + 30,
        fw = w - 36,
        fh = h - 54;
    const pr = w * 0.07;
    for (const [u, v] of PIPS[d.face] || PIPS[5]) {
        const px = fx + fw * u,
            py = fy + fh * v;
        c.fillStyle = 'rgba(60,0,10,0.55)';
        c.beginPath();
        c.arc(px + 1.5, py + 2.5, pr, 0, TAU);
        c.fill();
        c.fillStyle = PAL.pip;
        c.beginPath();
        c.arc(px, py, pr, 0, TAU);
        c.fill();
        c.fillStyle = 'rgba(200,190,175,0.9)';
        c.beginPath();
        c.arc(px + pr * 0.18, py + pr * 0.22, pr * 0.62, 0, TAU);
        c.fill();
    }

    c.strokeStyle = 'rgba(255,230,232,0.55)';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x + 14, y + h * 0.62);
    c.quadraticCurveTo(x + 12, y + 20, x + w * 0.5, y + 14);
    c.stroke();
    lip(c, x + 10, y, w - 20);
}


function paintCardSlab(c, s) {

    const sg = c.createLinearGradient(0, s.y + s.h, 0, s.y + s.h + 16);
    sg.addColorStop(0, 'rgba(0,0,0,0.5)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = sg;
    c.fillRect(s.x + 6, s.y + s.h, s.w - 12, 16);
    rrect(c, s.x, s.y, s.w, s.h, 6);
    c.fillStyle = PAL.card;
    c.fill();
    c.save();
    rrect(c, s.x + 5, s.y + 6, s.w - 10, s.h - 10, 3);
    c.clip();
    c.fillStyle = PAL.back;
    c.fillRect(s.x, s.y, s.w, s.h);
    c.strokeStyle = PAL.backLit;
    c.lineWidth = 1.4;
    c.beginPath();
    for (let x = s.x - 20; x < s.x + s.w + 20; x += 11) {
        c.moveTo(x, s.y);
        c.lineTo(x + 14, s.y + s.h);
        c.moveTo(x + 14, s.y);
        c.lineTo(x, s.y + s.h);
    }
    c.stroke();
    c.restore();
    c.fillStyle = 'rgba(40,20,20,0.35)';
    c.fillRect(s.x + 4, s.y + s.h - 3, s.w - 8, 3);
    lip(c, s.x, s.y, s.w);
}

function paintLamp(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;

    rrect(c, x + 6, y + 8, w - 12, h - 8, 6);
    c.fillStyle = PAL.glass;
    c.fill();
    const g = c.createLinearGradient(0, y + 8, 0, y + h);
    g.addColorStop(0, 'rgba(120,230,170,0.35)');
    g.addColorStop(0.5, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,20,10,0.5)');
    c.fillStyle = g;
    c.fill();

    c.fillStyle = 'rgba(150,240,190,0.18)';
    for (let px = x + 20; px < x + w - 24; px += 34) c.fillRect(px, y + 11, 10, h - 16);
    c.fillStyle = PAL.glassDark;
    for (let px = x + 50; px < x + w - 30; px += 68) c.fillRect(px, y + 9, 2, h - 12);

    rrect(c, x, y, w, 10, 4);
    c.fillStyle = PAL.brass;
    c.fill();
    c.fillStyle = PAL.brassDark;
    c.fillRect(x + 3, y + 8, w - 6, 2);
    for (const ex of [x + 2, x + w - 14]) {
        rrect(c, ex, y + 4, 12, h - 4, 4);
        c.fillStyle = PAL.brass;
        c.fill();
    }

    c.fillStyle = PAL.brassLit;
    c.fillRect(x + 12, y + h - 3, w - 24, 3);
    lip(c, x, y, w);
}

function paintRail(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const outer = x < MID;

    c.fillStyle = PAL.woodDark;
    c.fillRect(x, y + 60, w, h - 60);
    const g = c.createLinearGradient(0, y + 60, 0, y + h);
    g.addColorStop(0, 'rgba(110,46,26,0.8)');
    g.addColorStop(0.35, 'rgba(60,20,10,0.4)');
    g.addColorStop(1, 'rgba(0,0,0,0.6)');
    c.fillStyle = g;
    c.fillRect(x, y + 60, w, h - 60);

    c.fillStyle = PAL.brass;
    c.fillRect(x, y + 60, w, 6);

    rrect(c, x, y, w, 64, 18);
    c.fillStyle = PAL.leather;
    c.fill();
    const lg = c.createLinearGradient(0, y, 0, y + 64);
    lg.addColorStop(0, 'rgba(255,170,160,0.28)');
    lg.addColorStop(0.35, 'rgba(255,120,120,0.06)');
    lg.addColorStop(1, 'rgba(20,0,4,0.5)');
    c.fillStyle = lg;
    c.fill();

    for (let q = 0; q < 3; q++) {
        const bx = x + 28 + q * 52,
            by = y + 34;
        c.strokeStyle = 'rgba(30,2,6,0.5)';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(bx - 14, by - 10);
        c.lineTo(bx, by);
        c.lineTo(bx + 14, by - 10);
        c.moveTo(bx - 14, by + 10);
        c.lineTo(bx, by);
        c.lineTo(bx + 14, by + 10);
        c.stroke();
        c.fillStyle = PAL.leatherDark;
        c.beginPath();
        c.arc(bx, by, 5, 0, TAU);
        c.fill();
        c.fillStyle = 'rgba(255,190,180,0.35)';
        c.beginPath();
        c.arc(bx - 1.5, by - 1.5, 2, 0, TAU);
        c.fill();
    }

    const sg = c.createLinearGradient(outer ? x : x + w, 0, outer ? x + 50 : x + w - 50, 0);
    sg.addColorStop(0, 'rgba(0,0,0,0.6)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = sg;
    c.fillRect(x, y + 8, w, h - 8);
    lip(c, x + 6, y, w - 12);
}

function paintFelt(c, s, d) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;

    c.fillStyle = PAL.wood;
    c.fillRect(x, y, w, h);
    const ag = c.createLinearGradient(0, y + 20, 0, y + h);
    ag.addColorStop(0, 'rgba(120,52,28,0.55)');
    ag.addColorStop(0.3, 'rgba(0,0,0,0.05)');
    ag.addColorStop(1, 'rgba(6,1,0,0.85)');
    c.fillStyle = ag;
    c.fillRect(x, y, w, h);

    const PW = 300;
    const n = Math.floor((w - 40) / PW);
    const x0 = x + (w - n * PW) * 0.5;
    for (let q = 0; q < n; q++) {
        const px = x0 + q * PW + 18,
            py = y + 62,
            pw = PW - 36,
            ph = 118;
        rrect(c, px, py, pw, ph, 10);
        c.fillStyle = 'rgba(20,5,2,0.45)';
        c.fill();
        c.strokeStyle = 'rgba(160,80,45,0.35)';
        c.lineWidth = 2;
        rrect(c, px + 1, py + 2, pw, ph, 10);
        c.stroke();

        c.fillStyle = 'rgba(199,154,70,0.30)';
        suit(c, q % 4, px + pw * 0.5, py + ph * 0.5, 34);
    }

    c.fillStyle = PAL.brass;
    for (let sx = x + 24; sx < x + w - 10; sx += 46) {
        c.beginPath();
        c.arc(sx, y + 38, 3.2, 0, TAU);
        c.fill();
    }
    c.fillStyle = PAL.brassLit;
    for (let sx = x + 24; sx < x + w - 10; sx += 46) c.fillRect(sx - 1.5, y + 35.5, 2, 2);

    c.fillStyle = PAL.felt;
    c.fillRect(x, y, w, 20);
    const fg = c.createLinearGradient(0, y, 0, y + 20);
    fg.addColorStop(0, 'rgba(120,230,160,0.25)');
    fg.addColorStop(1, 'rgba(0,30,10,0.35)');
    c.fillStyle = fg;
    c.fillRect(x, y, w, 20);
    const sp = d.specks;
    for (let q = 0; q < sp.length; q += 4) {
        c.fillStyle = sp[q + 3] ? 'rgba(130,220,160,0.22)' : 'rgba(0,40,20,0.3)';
        c.fillRect(x + sp[q], y + 3 + sp[q + 1], sp[q + 2], sp[q + 2]);
    }

    c.fillStyle = PAL.brass;
    c.fillRect(x, y + 20, w, 5);
    c.fillStyle = PAL.brassDark;
    c.fillRect(x, y + 25, w, 2);
    lip(c, x, y, w);
}

function paintPot(c, s, d) {
    paintStack(c, s, d);

    c.fillStyle = 'rgba(255,240,190,0.5)';
    c.beginPath();
    c.moveTo(s.x + s.w * 0.3, s.y + 8);
    c.lineTo(s.x + s.w * 0.34, s.y + s.h - 10);
    c.lineTo(s.x + s.w * 0.37, s.y + 8);
    c.fill();
}

function paintSlab(c, i) {
    const s = SLABS[i],
        d = DECO[i];

    c.fillStyle = PAL.drop;
    rrect(c, s.x + 8, s.y + 12, s.w, s.h, 10);
    c.fill();
    switch (d.kind) {
        case 'felt':
            paintFelt(c, s, d);
            break;
        case 'rail':
            paintRail(c, s);
            break;
        case 'rack':
            paintRack(c, s, d);
            break;
        case 'stack':
            paintStack(c, s, d);
            break;
        case 'pot':
            paintPot(c, s, d);
            break;
        case 'die':
            paintDie(c, s, d);
            break;
        case 'card':
            paintCardSlab(c, s);
            break;
        case 'lamp':
            paintLamp(c, s);
            break;
        default:
            break;
    }
}
const PAINTERS = SLABS.map((_, i) => (c) => paintSlab(c, i));




function cardFace(c, w, h, design) {

    rrect(c, -w * 0.5, -h, w, h, 10);
    c.fillStyle = PAL.card;
    c.fill();
    c.strokeStyle = PAL.cardEdge;
    c.lineWidth = 2;
    c.stroke();
    if (design < 10) {
        rrect(c, -w * 0.5 + 9, -h + 9, w - 18, h - 18, 6);
        c.fillStyle = design ? '#1f3a78' : PAL.back;
        c.fill();
        c.save();
        c.clip();
        c.strokeStyle = design ? '#3a5aa6' : PAL.backLit;
        c.lineWidth = 2;
        c.beginPath();
        for (let q = -h; q < w + h; q += 16) {
            c.moveTo(-w * 0.5 + q, -h);
            c.lineTo(-w * 0.5 + q - h, 0);
            c.moveTo(-w * 0.5 + q - h, -h);
            c.lineTo(-w * 0.5 + q, 0);
        }
        c.stroke();
        c.restore();
        c.strokeStyle = 'rgba(255,245,230,0.7)';
        c.lineWidth = 2;
        rrect(c, -w * 0.5 + 15, -h + 15, w - 30, h - 30, 4);
        c.stroke();

        c.fillStyle = 'rgba(255,245,230,0.85)';
        suit(c, design ? 0 : 1, 0, -h * 0.5, 38);
    } else {
        const rank = RANKS[((design - 10) >> 2) % RANKS.length];
        const st = (design - 10) & 3;
        const red = st === 1 || st === 2;
        c.fillStyle = red ? PAL.inkRed : PAL.ink;
        c.font = '900 30px Georgia, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(rank, -w * 0.5 + 22, -h + 26);
        suit(c, st, -w * 0.5 + 22, -h + 56, 22);
        c.save();
        c.rotate(Math.PI);
        c.translate(0, h);
        c.fillText(rank, -w * 0.5 + 22, -h + 26);
        suit(c, st, -w * 0.5 + 22, -h + 56, 22);
        c.restore();
        suit(c, st, 0, -h * 0.5, rank === 'A' ? 90 : 62);
    }
}

function paintFrames(c) {
    for (let q = 0; q < FRAMES.length; q += 6) {
        const cx = FRAMES[q],
            base = FRAMES[q + 1],
            top = FRAMES[q + 2];
        const tall = base - top;
        const L = tall / Math.cos(0.26);
        const lean = Math.sin(0.26) * L;
        const cw = Math.min(150, (tall * 0.42));
        for (let side = -1; side <= 1; side += 2) {
            c.save();
            c.translate(cx + side * lean, base);
            c.rotate(-side * 0.26);

            c.fillStyle = 'rgba(0,0,0,0.35)';
            rrect(c, -cw * 0.5 + 10, -L + 8, cw, L, 10);
            c.fill();
            cardFace(c, cw, L, FRAMES[q + (side < 0 ? 3 : 4)]);

            rrect(c, -cw * 0.5, -L, cw, L, 10);
            c.fillStyle = 'rgba(30,10,24,0.6)';
            c.fill();
            c.restore();
        }
    }
}

function paintChains(c) {
    for (const li of LAMPS) {
        const L = SLABS[li];
        for (const f of [0.2, 0.8]) {
            const x = L.x + L.w * f;
            c.fillStyle = PAL.brassDark;
            for (let y = L.y - 6; y > -20; y -= 14) {
                const odd = ((L.y - y) / 14) & 1;
                if (odd) c.fillRect(x - 1.5, y - 10, 3, 12);
                else {
                    c.strokeStyle = PAL.brassDark;
                    c.lineWidth = 2;
                    c.strokeRect(x - 4, y - 10, 8, 12);
                }
            }
        }

        c.fillStyle = PAL.brassDark;
        c.fillRect(L.x + L.w * 0.2 - 10, L.y - 10, L.w * 0.6 + 20, 5);
    }
}

function paintLitter(c) {
    for (let q = 0; q < LITTER.length; q += 3) {
        const x = LITTER[q],
            col = LITTER[q + 1],
            k = LITTER[q + 2];
        const C = CHIPS[col];
        const r = 34 * k;

        c.fillStyle = C[1];
        c.beginPath();
        c.ellipse(x, FLOOR - 4, r, 7, 0, 0, TAU);
        c.fill();
        c.fillStyle = C[0];
        c.beginPath();
        c.ellipse(x, FLOOR - 8, r, 7, 0, 0, TAU);
        c.fill();
        c.fillStyle = C[3];
        c.beginPath();
        c.ellipse(x, FLOOR - 8, r * 0.55, 3.8, 0, 0, TAU);
        c.fill();
        c.fillStyle = C[2];
        for (let e = -2; e <= 2; e++) c.fillRect(x + e * r * 0.4 - 2, FLOOR - 6, 4, 4);
    }
}




const ROOM_SRC = 'assets/maps/highroller-room.webp';

function room() {
    return mapImage(ROOM_SRC);
}

const WHEEL_R = 560;
const WHEEL_X = MID,
    WHEEL_Y = 820;
const WHEEL_ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
let wheelCv = null;

function wheel() {
    if (wheelCv !== null) return wheelCv || null;
    wheelCv = false;
    if (typeof document === 'undefined' || !document.createElement) return null;
    try {
        const S = WHEEL_R * 2 + 20;
        const cv = document.createElement('canvas');
        cv.width = S;
        cv.height = S;
        const c = cv.getContext('2d');
        if (!c) return null;
        c.translate(S / 2, S / 2);
        const R = WHEEL_R;

        c.fillStyle = '#2a120a';
        c.beginPath();
        c.arc(0, 0, R, 0, TAU);
        c.fill();
        c.strokeStyle = '#8a6424';
        c.lineWidth = 16;
        c.beginPath();
        c.arc(0, 0, R - 8, 0, TAU);
        c.stroke();
        c.fillStyle = '#3d1a0e';
        c.beginPath();
        c.arc(0, 0, R * 0.9, 0, TAU);
        c.fill();

        const n = WHEEL_ORDER.length,
            step = TAU / n;
        for (let k = 0; k < n; k++) {
            const v = WHEEL_ORDER[k];
            const a0 = k * step - Math.PI / 2 - step / 2;
            c.fillStyle = v === 0 ? '#16784a' : (k & 1 ? '#1b1a20' : '#a2192a');
            c.beginPath();
            c.moveTo(0, 0);
            c.arc(0, 0, R * 0.86, a0, a0 + step);
            c.closePath();
            c.fill();
            c.save();
            c.rotate(a0 + step / 2 + Math.PI / 2);
            c.fillStyle = '#f2e6c8';
            c.font = '700 30px Georgia, serif';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText(String(v), 0, -R * 0.79);
            c.restore();
        }

        c.strokeStyle = '#d0a452';
        c.lineWidth = 3;
        c.beginPath();
        for (let k = 0; k < n; k++) {
            const a = k * step - Math.PI / 2 - step / 2;
            c.moveTo(Math.cos(a) * R * 0.52, Math.sin(a) * R * 0.52);
            c.lineTo(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86);
        }
        c.stroke();

        const cg = c.createRadialGradient(-R * 0.1, -R * 0.12, 10, 0, 0, R * 0.56);
        cg.addColorStop(0, '#7a3a1e');
        cg.addColorStop(0.7, '#3e170b');
        cg.addColorStop(1, '#23100a');
        c.fillStyle = cg;
        c.beginPath();
        c.arc(0, 0, R * 0.56, 0, TAU);
        c.fill();
        c.strokeStyle = '#c99a48';
        c.lineWidth = 8;
        c.beginPath();
        c.arc(0, 0, R * 0.56, 0, TAU);
        c.stroke();
        c.strokeStyle = '#c99a48';
        c.lineWidth = 14;
        c.lineCap = 'round';
        c.beginPath();
        for (let k = 0; k < 4; k++) {
            const a = k * Math.PI / 2;
            c.moveTo(Math.cos(a) * 40, Math.sin(a) * 40);
            c.lineTo(Math.cos(a) * R * 0.4, Math.sin(a) * R * 0.4);
        }
        c.stroke();
        c.fillStyle = '#e1b65c';
        c.beginPath();
        c.arc(0, 0, 54, 0, TAU);
        c.fill();
        c.fillStyle = '#fff0c2';
        c.beginPath();
        c.arc(-12, -14, 16, 0, TAU);
        c.fill();
        wheelCv = cv;
    } catch (e) {
        wheelCv = false;
    }
    return wheelCv || null;
}




function cache(map) {
    return once(map, () => ({}));
}

function grad(ctx, c, key, build) {
    const stamp = key + '$ctx';
    if (c[stamp] !== ctx) {
        c[key] = build(ctx);
        c[stamp] = ctx;
    }
    return c[key];
}

function roomGrad(ctx, c) {
    return grad(ctx, c, 'room', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, H);
        lg.addColorStop(0, PAL.roomTop);
        lg.addColorStop(0.35, PAL.roomMid);
        lg.addColorStop(0.8, PAL.roomLow);
        lg.addColorStop(1, PAL.roomTable);
        return lg;
    });
}

function coneGrad(ctx, c) {

    return grad(ctx, c, 'cone', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, 'rgba(255,222,150,0.30)');
        lg.addColorStop(0.35, 'rgba(255,214,140,0.12)');
        lg.addColorStop(1, 'rgba(255,214,140,0.02)');
        return lg;
    });
}

function unitGlow(ctx, c) {
    return grad(ctx, c, 'glow', (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, 'rgba(255,226,160,0.9)');
        rg.addColorStop(0.4, 'rgba(255,214,140,0.28)');
        rg.addColorStop(1, 'rgba(255,214,140,0)');
        return rg;
    });
}

function bokehGrad(ctx, c, k) {
    return grad(ctx, c, 'bk' + k, (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, BOKEH_FILL[k][0]);
        rg.addColorStop(0.7, BOKEH_FILL[k][0]);
        rg.addColorStop(1, BOKEH_FILL[k][1]);
        return rg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1500, 600, MID, 1500, 3000);
        rg.addColorStop(0, 'rgba(0,0,0,0)');
        rg.addColorStop(1, 'rgba(0,0,0,0.4)');
        return rg;
    });
}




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

function flicker(t, i) {
    return 0.93 + 0.05 * Math.sin(t * 1.7 + i * 2.3) + 0.02 * Math.sin(t * 11.3 + i);
}


export default {
    name: N_('THE HIGH ROLLER'),
    images: [ROOM_SRC],
    music: 'highroller',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 780,
            y: SPAWN_TOP - 54 - 6
        },
        {
            x: W - 780,
            y: SPAWN_TOP - 54 - 6
        },
    ],


    stims: [{
        x: 1790,
        y: 2020
    }, {
        x: W - 1790,
        y: 2020
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,
    opaqueBack: true,





    drawBack(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const cam = game && game.camera;
        const camX = cam && typeof cam.x === 'number' ? cam.x : MID;
        const camY = cam && typeof cam.y === 'number' ? cam.y : H * 0.5;
        const c = cache(map);
        const owner = map && map.name;


        ctx.fillStyle = roomGrad(ctx, c);
        ctx.fillRect(0, 0, W, H);
        const img = room();
        if (img) {
            const px = (camX - MID) * 0.1,
                py = (camY - H * 0.5) * 0.05;

            const pw = W + 400,
                ph = pw * img.naturalHeight / img.naturalWidth;
            ctx.drawImage(img, -200 + px, FLOOR + 40 - ph * 0.845 + py, pw, ph);
            ctx.fillStyle = 'rgba(10,3,6,0.34)';
            ctx.fillRect(0, 0, W, H);
        }


        const wv = wheel();
        const wx = WHEEL_X + (camX - MID) * 0.14,
            wy = WHEEL_Y + (camY - H * 0.5) * 0.06;
        if (inCull(game, wx - WHEEL_R - 40, wy - WHEEL_R - 40, WHEEL_R * 2 + 80, WHEEL_R * 2 + 80)) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.save();
            ctx.translate(wx, wy);
            ctx.scale(WHEEL_R * 1.5, WHEEL_R * 1.5);
            ctx.globalAlpha = 0.35;
            ctx.fillStyle = unitGlow(ctx, c);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
            ctx.globalCompositeOperation = 'source-over';
            if (wv) {
                ctx.save();
                ctx.translate(wx, wy);
                ctx.rotate(t * 0.12);
                ctx.globalAlpha = 0.52;
                ctx.drawImage(wv, -wv.width / 2, -wv.height / 2);
                ctx.restore();

                const ba = -t * 0.9;
                ctx.globalAlpha = 0.8;
                ctx.fillStyle = '#fff6e2';
                ctx.beginPath();
                ctx.arc(wx + Math.cos(ba) * WHEEL_R * 0.93, wy + Math.sin(ba) * WHEEL_R * 0.93, 13, 0, TAU);
                ctx.fill();
                ctx.globalAlpha = 1;
            }

            ctx.fillStyle = 'rgba(14,5,8,0.30)';
            ctx.beginPath();
            ctx.arc(wx, wy, WHEEL_R + 4, 0, TAU);
            ctx.fill();
        }


        ctx.globalCompositeOperation = 'lighter';
        for (let q = 0; q < BOKEH.length; q += 7) {
            const p = BOKEH[q + 5];
            const x = BOKEH[q] + (camX - MID) * p,
                y = BOKEH[q + 1] + (camY - H * 0.5) * p * 0.5;
            const r = BOKEH[q + 2];
            if (!inCull(game, x - r, y - r, r * 2, r * 2)) continue;
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(r, r);
            ctx.globalAlpha = BOKEH[q + 4] * (0.7 + 0.3 * Math.sin(t * 0.8 + BOKEH[q + 6]));
            ctx.fillStyle = bokehGrad(ctx, c, BOKEH[q + 3]);
            ctx.beginPath();
            ctx.arc(0, 0, 1, 0, TAU);
            ctx.fill();
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        bakedLayer(ctx, game, owner, 'chains', 0, 0, W, 1700, 0.5, paintChains);


        ctx.globalCompositeOperation = 'lighter';
        const cone = coneGrad(ctx, c);
        for (let q = 0; q < POOLS.length; q += 4) {
            const li = POOLS[q + 3],
                L = SLABS[li];
            const sl = slideOf(map, li);
            const x0 = L.x + sl.ox,
                y0 = L.y + L.h + sl.oy,
                y1 = POOLS[q + 1];
            const hw0 = L.w * 0.5 - 14,
                hw1 = POOLS[q + 2];
            const cx = x0 + L.w * 0.5;
            if (!inCull(game, cx - hw1, y0, hw1 * 2, y1 - y0)) continue;
            ctx.save();
            ctx.translate(0, y0);
            ctx.scale(1, y1 - y0);
            ctx.globalAlpha = flicker(t, li);
            ctx.fillStyle = cone;
            ctx.beginPath();
            ctx.moveTo(cx - hw0, 0);
            ctx.lineTo(cx + hw0, 0);
            ctx.lineTo(cx + hw1, 1);
            ctx.lineTo(cx - hw1, 1);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        ctx.fillStyle = PAL.smoke;
        for (let q = 0; q < SMOKE.length; q += 7) {
            const len = SMOKE[q + 2],
                hh = SMOKE[q + 3];
            const span = W + len * 2;
            const u = ((t * SMOKE[q + 4] + SMOKE[q + 5] * span) % span) / span;
            const x = -len + u * span;
            const y = SMOKE[q + 1] + Math.sin(t * 0.3 + q) * 20;
            if (!inCull(game, x - len, y - hh * 2, len * 2, hh * 4)) continue;
            ctx.globalAlpha = SMOKE[q + 6] * Math.sin(Math.PI * u);
            ctx.beginPath();
            ctx.ellipse(x, y, len, hh, 0, 0, TAU);
            ctx.ellipse(x + len * 0.3, y - hh * 0.6, len * 0.6, hh * 0.7, 0, 0, TAU);
            ctx.fill();
        }
        ctx.globalAlpha = 1;


        const hs = slideOf(map, 23);
        ctx.save();
        ctx.translate(hs.ox, hs.oy);
        bakedLayer(ctx, game, owner, 'frames', 1700, 1080, 1200, 1140, 1, paintFrames);
        ctx.restore();


        const fs = slideOf(map, 0);
        ctx.save();
        ctx.translate(fs.ox, fs.oy);
        bakedLayer(ctx, game, owner, 'litter', 360, FLOOR - 40, W - 720, 44, 1, paintLitter);
        ctx.restore();
    },





    drawSlabs(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const owner = map && map.name;
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        for (let i = 0; i < n; i++) {
            const s = slabs[i];
            const ox = s.ox || 0,
                oy = s.oy || 0;
            if (!inCull(game, s.x + ox - 20, s.y + oy - 20, s.w + 40, s.h + 44)) continue;
            if (ox || oy) {
                ctx.save();
                ctx.translate(ox, oy);
            }
            bakedLayer(ctx, game, owner, 's' + i, SLABS[i].x - 12, SLABS[i].y - 12, SLABS[i].w + 34, SLABS[i].h + 36, 1, PAINTERS[i]);
            if (ox || oy) ctx.restore();
        }


        ctx.globalCompositeOperation = 'lighter';
        const glw = unitGlow(ctx, c);
        for (let q = 0; q < POOLS.length; q += 4) {
            const li = POOLS[q + 3],
                L = SLABS[li];
            const sl = slideOf(map, li);
            const cx = POOLS[q] + sl.ox,
                y = POOLS[q + 1];
            const hw = POOLS[q + 2];
            if (!inCull(game, cx - hw, y - 30, hw * 2, 60)) continue;
            const f = flicker(t, li);
            ctx.save();
            ctx.translate(cx, y + 2);
            ctx.scale(hw, 22);
            ctx.globalAlpha = 0.5 * f;
            ctx.fillStyle = glw;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();

            ctx.save();
            ctx.translate(L.x + sl.ox + L.w * 0.5, L.y + sl.oy + L.h);
            ctx.scale(L.w * 0.55, 26);
            ctx.globalAlpha = 0.8 * f;
            ctx.fillStyle = glw;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    },




    drawFront(ctx, game, map) {
        const c = cache(map);
        ctx.fillStyle = vignette(ctx, c);
        ctx.fillRect(0, 0, W, H);
        frame(ctx, W, H, PAL.edge);
    },
};
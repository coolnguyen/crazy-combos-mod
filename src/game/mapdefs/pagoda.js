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




let _seed = 0x7A60DA | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();
const ri = (a, b) => Math.floor(rr(a, b + 1 - 1e-9));

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;
const POND_Y = 2380;
const WATER_Y = 2236;
const POND_X0 = 1100,
    POND_X1 = 1580;
const PONDS = [POND_X0, POND_X1, W - POND_X1, W - POND_X0];








const PAL = {
    accent: '#f2a7b8',
    slab: '#3b2f3a',
    slabShade: '#1a1320',

    skyTop: '#0b0a1d',
    skyMid: '#231a3d',
    skyLow: '#5a3656',
    skyRim: '#a8636a',

    lip: '#ffeccf',
    lipGlow: 'rgba(255,220,190,0.5)',
    drop: 'rgba(10,6,18,0.40)',

    stone: '#6e6873',
    stoneLit: '#9b93a0',
    stoneDark: '#393441',
    stoneDeep: '#221e29',
    moss: '#5e7249',
    mossLit: '#86a063',

    plaster: '#e6d8c3',
    plasterDark: '#a89885',
    lacquer: '#b5321f',
    lacquerLit: '#e2583b',
    lacquerDark: '#661a10',
    wood: '#4c3027',
    woodLit: '#735040',
    woodDark: '#251612',
    tile: '#2c3243',
    tileLit: '#4d566c',
    tileDark: '#141722',
    gold: '#d6a94a',
    goldLit: '#f6d98e',
    goldDark: '#86611f',
    bronze: '#4f5a48',
    bronzeLit: '#7f9a86',
    bronzeDark: '#262c24',
    verdigris: '#79a892',

    paper: '#f6dcae',
    paperRed: '#c3302a',
    paperRedLit: '#ef5a43',
    ink: '#1d1618',

    water: 'rgba(40,86,112,0.52)',
    waterTop: 'rgba(170,210,230,0.55)',
    pebble: '#3a3a44',

    blossom: '#f4bccd',
    blossomDeep: '#dd86a3',
    blossomLit: '#ffe4ec',
    bark: '#2c1d22',

    light: 'rgba(255,196,120,0.22)',
    edge: 'rgba(242,167,184,0.14)',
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
    SLABS.push({
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h
    });
    KIND.push(kind);
    SIDE.push(0);
    SLABS.push(mirror(s));
    KIND.push(kind);
    SIDE.push(1);
}

function single(s, kind) {
    SLABS.push({
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h
    });
    KIND.push(kind);
    SIDE.push(2);
}

single({
    x: POND_X1,
    y: FLOOR,
    w: W - POND_X1 * 2,
    h: 300
}, 'court');
pair({
    x: 360,
    y: FLOOR,
    w: POND_X0 - 360,
    h: 300
}, 'court');
pair({
    x: 200,
    y: 2020,
    w: 160,
    h: 480
}, 'wall');
pair({
    x: POND_X0,
    y: POND_Y,
    w: POND_X1 - POND_X0,
    h: 120
}, 'pond');
pair({
    x: 1250,
    y: 2020,
    w: 180,
    h: 22
}, 'bridge');
pair({
    x: 360,
    y: 1840,
    w: 540,
    h: 360
}, 'terrace');
pair({
    x: 360,
    y: 1480,
    w: 160,
    h: 360
}, 'drum');
pair({
    x: 520,
    y: 1660,
    w: 140,
    h: 180
}, 'box');
pair({
    x: 580,
    y: 1300,
    w: 260,
    h: 36
}, 'bellroof');
pair({
    x: 900,
    y: 2020,
    w: 160,
    h: 180
}, 'lantern');
pair({
    x: 940,
    y: 1300,
    w: 180,
    h: 34
}, 'rack');
pair({
    x: 1200,
    y: 1480,
    w: 280,
    h: 30
}, 'torii');
pair({
    x: 1560,
    y: 1660,
    w: 180,
    h: 34
}, 'rack');
pair({
    x: 1600,
    y: 2020,
    w: 160,
    h: 180
}, 'lantern');
single({
    x: 1760,
    y: 1840,
    w: 880,
    h: 24
}, 'storey');
pair({
    x: 1880,
    y: 1660,
    w: 140,
    h: 180
}, 'incense');
single({
    x: 2020,
    y: 1480,
    w: 360,
    h: 24
}, 'storey');
pair({
    x: 1900,
    y: 1300,
    w: 110,
    h: 28
}, 'hanger');
single({
    x: 2080,
    y: 1120,
    w: 240,
    h: 24
}, 'top');

const SPAWN_TOP = 1840;
const S_BRIDGE = 7,
    S_TERRACE = 9,
    S_BELLROOF = 15,
    S_TORII = 21,
    S_STOREY1 = 27,
    S_TOP = 33;
const RACKS = [],
    LANTERNS = [],
    HANGERS = [];
for (let i = 0; i < SLABS.length; i++) {
    if (KIND[i] === 'hanger') HANGERS.push(i);
    if (KIND[i] === 'rack') RACKS.push(i);
    if (KIND[i] === 'lantern') LANTERNS.push(i);
}

const HALLS = [
    [1760, 2640, FLOOR, 1864],
    [2020, 2380, 1840, 1504],
    [2080, 2320, 1480, 1144],
];
const SPIRE_X = MID,
    SPIRE_BASE = 1120,
    SPIRE_TOP = 700;
const BELL_X = [710, W - 710],
    BELL_TOP = 1336,
    BELL_H = 150;




function stoneCourses(s, rowH, minW, maxW) {

    const out = [];
    for (let y = s.y + 26; y < s.y + s.h; y += rowH) {
        let x = s.x - rr(0, maxW * 0.6);
        while (x < s.x + s.w) {
            const w = rr(minW, maxW);
            out.push(x, y, w, rowH, rr(-1, 1));
            x += w;
        }
    }
    return out;
}

const DECO = SLABS.map((s, i) => {
    const k = KIND[i];
    const d = {
        kind: k
    };
    if (k === 'court' || k === 'wall' || k === 'terrace') {
        d.blocks = stoneCourses(s, k === 'wall' ? 58 : 64, 70, 170);
        d.flags = [];
        for (let x = s.x + rr(20, 90); x < s.x + s.w - 20; x += rr(80, 150)) d.flags.push(x);
        d.moss = [];
        for (let q = 0; q < s.w / 90; q++) d.moss.push(s.x + rr(10, s.w - 10), rr(14, 46), rr(3, 8));
        d.petals = [];
        for (let q = 0; q < s.w / 9; q++) d.petals.push(s.x + rr(4, s.w - 4), rr(-2, 3), rr(0, TAU), rnd());
    } else if (k === 'pond') {
        d.pebbles = [];
        for (let q = 0; q < 160; q++) {
            const r = rr(5, 13);
            d.pebbles.push(s.x + rr(r, s.w - r), s.y + rr(2, 26), r, rnd());
        }
    } else if (k === 'lantern') {
        d.moss = [];
        for (let q = 0; q < 5; q++) d.moss.push(rr(0.1, 0.9), rr(10, 24));
    } else if (k === 'box') {
        d.coins = [];
        for (let q = 0; q < 9; q++) d.coins.push(rr(0.12, 0.88), rr(0, 1));
    }
    return d;
});


const KOI = [];
for (const side of [0, 1]) {
    for (let q = 0; q < 4; q++) {
        const x0 = side ? W - POND_X1 : POND_X0;
        KOI.push(x0 + rr(60, 380), rr(WATER_Y + 40, POND_Y - 26), rr(38, 56), rr(0.22, 0.45) * (rnd() < 0.5 ? -1 : 1), rr(0, TAU), ri(0, 2));
    }
}


const LILIES = [];
for (const [x0, x1] of [
        [POND_X0, POND_X1],
        [W - POND_X1, W - POND_X0]
    ]) {
    for (let q = 0; q < 7; q++) {
        const x = rr(x0 + 20, x1 - 20);
        if (x > (x0 < MID ? 1230 : W - 1450) && x < (x0 < MID ? 1450 : W - 1230) && rnd() < 0.5) continue;
        LILIES.push(x, rr(18, 30), rnd() < 0.35 ? 1 : 0);
    }
}


const TREES = [
    [130, 2020, 1250, 0.18, 1.15],
    [W - 130, 2020, 1250, -0.18, 1.15],
];

const CLUMPS = [];
const BRANCHES = [];
for (const [bx, by, hgt, lean, sz] of TREES) {
    const topX = bx + lean * hgt,
        topY = by - hgt;
    BRANCHES.push(bx, by, topX, topY, 34 * sz);
    const arms = ri(5, 7);
    for (let a = 0; a < arms; a++) {
        const f = rr(0.45, 0.85);
        const sx = bx + (topX - bx) * f,
            sy = by + (topY - by) * f;
        const dir = (a & 1 ? 1 : -1) * rr(0.5, 1.1);
        const len = rr(220, 420) * sz;
        const ex = sx + dir * len,
            ey = sy - rr(90, 260) * sz;
        BRANCHES.push(sx, sy, ex, ey, rr(10, 18) * sz);
        for (let q = 0; q < 16; q++) {
            const u = rr(0.35, 1.1);
            CLUMPS.push(sx + (ex - sx) * u + rr(-80, 80) * sz, sy + (ey - sy) * u + rr(-70, 50) * sz, rr(40, 90) * sz, rnd());
        }
    }
    for (let q = 0; q < 26; q++) CLUMPS.push(topX + rr(-240, 240) * sz, topY + rr(-120, 120) * sz, rr(50, 110) * sz, rnd());
}


const PETALS = [];
for (let q = 0; q < 90; q++) PETALS.push(rr(0, W), rr(0, H), rr(40, 95), rr(18, 60), rr(0, TAU), rr(5, 9), rr(0.85, 1.15));

const MIST = [];
for (let q = 0; q < 14; q++) MIST.push(rr(1500, 2250), rr(380, 820), rr(28, 70), rr(6, 16), rnd(), rr(0.4, 1));

const MOTES = [];
for (let q = 0; q < 36; q++) MOTES.push(rr(700, W - 700), rr(1500, 2150), rr(1.5, 3.2), rr(0, TAU));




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

function vgrad(c, y0, y1, stops) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    for (let q = 0; q < stops.length; q += 2) g.addColorStop(stops[q], stops[q + 1]);
    return g;
}

function hgrad(c, x0, x1, stops) {
    const g = c.createLinearGradient(x0, 0, x1, 0);
    for (let q = 0; q < stops.length; q += 2) g.addColorStop(stops[q], stops[q + 1]);
    return g;
}


function lip(c, x, y, w) {
    c.fillStyle = PAL.lipGlow;
    c.fillRect(x + 1, y - 1, w - 2, 2);
    c.fillStyle = PAL.lip;
    c.fillRect(x + 2, y, w - 4, 3);
}


function petal(c, x, y, s, rot, col) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, -s * 0.5);
    c.quadraticCurveTo(s * 0.62, -s * 0.2, 0.0, s * 0.5);
    c.quadraticCurveTo(-s * 0.62, -s * 0.2, 0, -s * 0.5);
    c.fill();
    c.restore();
}


function tomoe(c, cx, cy, r, col) {
    c.fillStyle = col;
    for (let k = 0; k < 3; k++) {
        const a = k * TAU / 3;
        const hx = cx + Math.cos(a) * r * 0.42,
            hy = cy + Math.sin(a) * r * 0.42;
        c.beginPath();
        c.arc(hx, hy, r * 0.3, 0, TAU);
        c.fill();
        c.beginPath();
        c.arc(cx, cy, r * 0.72, a + 0.2, a + 1.9);
        c.arc(hx, hy, r * 0.3, a + 1.9 - Math.PI * 0.2, a + Math.PI * 0.9, true);
        c.closePath();
        c.fill();
    }
}






function paintStoneBody(c, s, d, topBand) {
    c.fillStyle = PAL.stoneDark;
    c.fillRect(s.x, s.y, s.w, s.h);
    c.save();
    c.beginPath();
    c.rect(s.x, s.y, s.w, s.h);
    c.clip();
    const b = d.blocks;
    for (let q = 0; q < b.length; q += 5) {
        const x = b[q],
            y = b[q + 1],
            w = b[q + 2],
            h = b[q + 3],
            sh = b[q + 4];
        const L = 104 + sh * 14;
        rrect(c, x + 3, y + 3, w - 6, h - 6, 9);
        c.fillStyle = `rgb(${L},${L - 6},${L + 6})`;
        c.fill();

        c.fillStyle = 'rgba(255,236,230,0.12)';
        c.fillRect(x + 8, y + 4, w - 18, 4);
        c.fillStyle = 'rgba(10,6,16,0.35)';
        c.fillRect(x + 6, y + h - 9, w - 12, 5);

        if (sh > 0.55) {
            c.strokeStyle = 'rgba(20,14,26,0.45)';
            c.lineWidth = 1.5;
            c.beginPath();
            c.moveTo(x + w * 0.3, y + 6);
            c.lineTo(x + w * 0.38, y + h * 0.5);
            c.lineTo(x + w * 0.33, y + h - 8);
            c.stroke();
        }
    }

    c.fillStyle = vgrad(c, s.y, s.y + s.h, [0, 'rgba(255,190,170,0.10)', 0.25, 'rgba(0,0,0,0.05)', 1, 'rgba(8,4,14,0.78)']);
    c.fillRect(s.x, s.y, s.w, s.h);
    c.restore();
    if (topBand) {

        c.fillStyle = PAL.stone;
        c.fillRect(s.x, s.y, s.w, 24);
        c.fillStyle = vgrad(c, s.y, s.y + 24, [0, 'rgba(255,225,215,0.28)', 1, 'rgba(0,0,0,0.3)']);
        c.fillRect(s.x, s.y, s.w, 24);
        c.fillStyle = 'rgba(20,14,26,0.55)';
        for (const x of d.flags) c.fillRect(x, s.y + 4, 2, 20);
        c.fillStyle = PAL.stoneDeep;
        c.fillRect(s.x, s.y + 24, s.w, 3);
    }
}

function paintMossAndPetals(c, s, d) {
    const m = d.moss;
    for (let q = 0; q < m.length; q += 3) {
        const x = m[q],
            w = m[q + 1],
            h = m[q + 2];
        c.fillStyle = PAL.moss;
        c.beginPath();
        c.ellipse(x, s.y + 3, w * 0.5, h, 0, 0, Math.PI);
        c.fill();
        c.fillStyle = PAL.mossLit;
        c.beginPath();
        c.ellipse(x - w * 0.1, s.y + 2, w * 0.3, h * 0.35, 0, 0, Math.PI);
        c.fill();
    }
    const p = d.petals;
    for (let q = 0; q < p.length; q += 4) {
        petal(c, p[q], s.y + 1 + p[q + 1], 7, p[q + 2], p[q + 3] < 0.5 ? PAL.blossom : (p[q + 3] < 0.8 ? PAL.blossomLit : PAL.blossomDeep));
    }
}

function paintCourt(c, s, d) {
    paintStoneBody(c, s, d, true);
    paintMossAndPetals(c, s, d);
    lip(c, s.x, s.y, s.w);
}


function paintWall(c, s, d) {
    paintStoneBody(c, s, d, false);
    const outer = s.x < MID;

    const px = s.x + 8,
        pw = s.w - 16,
        py = s.y + 40,
        ph = 170;
    c.fillStyle = PAL.plaster;
    c.fillRect(px, py, pw, ph);
    c.fillStyle = vgrad(c, py, py + ph, [0, 'rgba(255,220,200,0.15)', 1, 'rgba(60,30,40,0.45)']);
    c.fillRect(px, py, pw, ph);
    c.fillStyle = 'rgba(255,255,255,0.75)';
    for (let q = 0; q < 5; q++) c.fillRect(px, py + 28 + q * 28, pw, 4);
    c.fillStyle = PAL.lacquer;
    c.fillRect(px, py, 10, ph);
    c.fillRect(px + pw - 10, py, 10, ph);

    c.fillStyle = PAL.tileDark;
    c.beginPath();
    c.moveTo(s.x - 18, s.y + 34);
    c.quadraticCurveTo(s.x - 10, s.y + 10, s.x, s.y + 6);
    c.lineTo(s.x + s.w, s.y + 6);
    c.quadraticCurveTo(s.x + s.w + 10, s.y + 10, s.x + s.w + 18, s.y + 34);
    c.lineTo(s.x + s.w + 8, s.y + 42);
    c.lineTo(s.x - 8, s.y + 42);
    c.closePath();
    c.fill();
    c.fillStyle = PAL.tile;
    for (let x = s.x - 6; x < s.x + s.w + 6; x += 16) {
        rrect(c, x, s.y + 12, 12, 28, 5);
        c.fill();
    }
    c.fillStyle = 'rgba(160,175,210,0.25)';
    for (let x = s.x - 4; x < s.x + s.w + 6; x += 16) c.fillRect(x, s.y + 14, 3, 22);
    c.fillStyle = PAL.tileLit;
    c.fillRect(s.x, s.y, s.w, 9);

    c.fillStyle = hgrad(c, outer ? s.x : s.x + s.w, outer ? s.x + 60 : s.x + s.w - 60, [0, 'rgba(0,0,0,0.55)', 1, 'rgba(0,0,0,0)']);
    c.fillRect(s.x, s.y + 10, s.w, s.h - 10);
    lip(c, s.x, s.y, s.w);
}

function paintPond(c, s, d) {
    c.fillStyle = PAL.stoneDeep;
    c.fillRect(s.x, s.y, s.w, s.h);
    const p = d.pebbles;
    for (let q = 0; q < p.length; q += 4) {
        const L = 52 + p[q + 3] * 40;
        c.fillStyle = `rgb(${L},${L + 4},${L + 12})`;
        c.beginPath();
        c.ellipse(p[q], p[q + 1], p[q + 2], p[q + 2] * 0.6, 0, 0, TAU);
        c.fill();
        c.fillStyle = 'rgba(200,230,240,0.10)';
        c.beginPath();
        c.ellipse(p[q] - p[q + 2] * 0.3, p[q + 1] - p[q + 2] * 0.25, p[q + 2] * 0.4, p[q + 2] * 0.2, 0, 0, TAU);
        c.fill();
    }
    c.fillStyle = vgrad(c, s.y, s.y + s.h, [0, 'rgba(0,0,0,0)', 1, 'rgba(4,8,14,0.85)']);
    c.fillRect(s.x, s.y, s.w, s.h);
    lip(c, s.x, s.y, s.w);
}


function paintBridge(c, s) {
    const x0 = s.x,
        x1 = s.x + s.w,
        y = s.y;

    c.fillStyle = PAL.lacquerDark;
    c.beginPath();
    c.moveTo(x0 - 30, y + 40);
    c.quadraticCurveTo((x0 + x1) * 0.5, y - 40, x1 + 30, y + 40);
    c.lineTo(x1 + 30, y + 58);
    c.quadraticCurveTo((x0 + x1) * 0.5, y - 6, x0 - 30, y + 58);
    c.closePath();
    c.fill();

    const left = x0 < MID;
    const ax0 = left ? POND_X0 + 10 : W - POND_X1 + 10,
        ax1 = left ? POND_X1 - 10 : W - POND_X0 - 10;
    const amid = (x0 + x1) * 0.5,
        foot = FLOOR + 10;
    c.strokeStyle = PAL.lacquer;
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(ax0, foot);
    c.bezierCurveTo(ax0 + 70, y + 60, amid - 110, y + 24, amid, y + 24);
    c.bezierCurveTo(amid + 110, y + 24, ax1 - 70, y + 60, ax1, foot);
    c.stroke();
    c.strokeStyle = PAL.lacquerLit;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(ax0 - 6, foot - 6);
    c.bezierCurveTo(ax0 + 64, y + 53, amid - 110, y + 17, amid, y + 17);
    c.bezierCurveTo(amid + 110, y + 17, ax1 - 64, y + 53, ax1 + 6, foot - 6);
    c.stroke();

    c.fillStyle = PAL.lacquerDark;
    for (let q = 0; q < 5; q++) {
        const px = x0 + 20 + q * (s.w - 40) / 4;
        const k = (px - amid) / (ax1 - amid);
        const ry = y + 30 + Math.pow(Math.abs(k), 2) * 26;
        c.fillRect(px - 4, y + 20, 8, Math.max(0, ry - y - 20));
    }

    c.fillStyle = PAL.lacquer;
    c.fillRect(x0 + 2, y - 26, s.w - 4, 5);
    for (const px of [x0 + 6, amid, x1 - 6]) {
        c.fillRect(px - 4, y - 30, 8, 30);
        c.fillStyle = PAL.gold;
        c.beginPath();
        c.arc(px, y - 34, 6, 0, TAU);
        c.fill();
        c.beginPath();
        c.moveTo(px - 3, y - 38);
        c.lineTo(px, y - 46);
        c.lineTo(px + 3, y - 38);
        c.fill();
        c.fillStyle = PAL.lacquer;
    }

    c.fillStyle = PAL.wood;
    c.fillRect(x0 - 6, y, s.w + 12, 8);
    c.fillStyle = PAL.lacquer;
    c.fillRect(x0 - 6, y + 8, s.w + 12, 14);
    c.fillStyle = PAL.lacquerLit;
    c.fillRect(x0 - 6, y + 8, s.w + 12, 3);

    c.fillStyle = PAL.gold;
    for (const x of [x0 - 6, x1 - 8]) c.fillRect(x, y + 7, 14, 16);
    c.fillStyle = PAL.goldLit;
    for (const x of [x0 - 6, x1 - 8]) c.fillRect(x + 2, y + 9, 4, 4);
    c.fillStyle = 'rgba(40,12,8,0.5)';
    for (let x = x0 + 24; x < x1 - 10; x += 26) c.fillRect(x, y + 1, 2, 7);
    lip(c, x0, y, s.w);
}


function paintTerrace(c, s, d) {
    paintStoneBody(c, s, d, false);

    c.fillStyle = PAL.wood;
    c.fillRect(s.x, s.y, s.w, 30);
    c.fillStyle = vgrad(c, s.y, s.y + 30, [0, 'rgba(255,200,160,0.25)', 1, 'rgba(0,0,0,0.35)']);
    c.fillRect(s.x, s.y, s.w, 30);
    c.fillStyle = PAL.woodDark;
    for (let x = s.x + 30; x < s.x + s.w; x += 60) c.fillRect(x, s.y + 4, 2, 24);
    c.fillStyle = PAL.lacquer;
    c.fillRect(s.x, s.y + 30, s.w, 10);
    c.fillStyle = PAL.gold;
    for (let x = s.x + 16; x < s.x + s.w; x += 90) {
        c.beginPath();
        c.arc(x, s.y + 35, 3.5, 0, TAU);
        c.fill();
    }

    const tx = s.x + s.w * 0.5 - 70,
        ty = s.y + 120;
    rrect(c, tx, ty, 140, 110, 6);
    c.fillStyle = '#4a4552';
    c.fill();
    c.strokeStyle = 'rgba(255,230,210,0.18)';
    c.lineWidth = 2;
    c.stroke();
    tomoe(c, tx + 70, ty + 55, 34, 'rgba(214,169,74,0.55)');
    lip(c, s.x, s.y, s.w);
}


function paintDrum(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;

    c.fillStyle = PAL.stone;
    c.fillRect(x + 6, y + h - 110, w - 12, 110);
    c.fillStyle = vgrad(c, y + h - 110, y + h, [0, 'rgba(255,220,210,0.18)', 1, 'rgba(0,0,0,0.6)']);
    c.fillRect(x + 6, y + h - 110, w - 12, 110);
    c.fillStyle = 'rgba(20,14,26,0.45)';
    c.fillRect(x + 6, y + h - 56, w - 12, 3);
    c.fillRect(x + w * 0.5, y + h - 110, 3, 54);

    c.fillStyle = PAL.woodDark;
    c.fillRect(x + 10, y + 36, w - 20, h - 146);
    c.fillStyle = PAL.lacquer;
    c.fillRect(x + 8, y + 36, 16, h - 146);
    c.fillRect(x + w - 24, y + 36, 16, h - 146);
    c.fillRect(x + 8, y + h - 128, w - 16, 16);
    c.fillStyle = PAL.lacquerLit;
    c.fillRect(x + 8, y + 36, 4, h - 146);

    const dx = x + w * 0.5,
        dy = y + 36 + (h - 146) * 0.5,
        dr = 44;
    c.fillStyle = '#7a2f1c';
    rrect(c, dx - dr, dy - dr * 0.9, dr * 2, dr * 1.8, 18);
    c.fill();
    c.fillStyle = hgrad(c, dx - dr, dx + dr, [0, 'rgba(0,0,0,0.5)', 0.35, 'rgba(255,190,140,0.25)', 1, 'rgba(0,0,0,0.55)']);
    rrect(c, dx - dr, dy - dr * 0.9, dr * 2, dr * 1.8, 18);
    c.fill();
    c.fillStyle = PAL.plaster;
    c.fillRect(dx - dr, dy - dr * 0.9 + 4, 8, dr * 1.8 - 8);
    c.fillRect(dx + dr - 8, dy - dr * 0.9 + 4, 8, dr * 1.8 - 8);
    c.fillStyle = PAL.goldLit;
    for (let q = 0; q < 5; q++) {
        const yy = dy - dr * 0.7 + q * dr * 0.35;
        c.beginPath();
        c.arc(dx - dr + 12, yy, 2.5, 0, TAU);
        c.fill();
        c.beginPath();
        c.arc(dx + dr - 12, yy, 2.5, 0, TAU);
        c.fill();
    }
    tomoe(c, dx, dy, 18, 'rgba(20,10,10,0.55)');

    paintMiniRoof(c, x, y, w, 36);
    lip(c, x, y, w);
}


function paintMiniRoof(c, x, y, w, h) {
    const flare = 22;
    c.fillStyle = PAL.tileDark;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w, y);
    c.quadraticCurveTo(x + w + 6, y + h * 0.7, x + w + flare, y + h * 0.55);
    c.lineTo(x + w + flare - 4, y + h);
    c.lineTo(x - flare + 4, y + h);
    c.lineTo(x - flare, y + h * 0.55);
    c.quadraticCurveTo(x - 6, y + h * 0.7, x, y);
    c.closePath();
    c.fill();
    c.fillStyle = PAL.tile;
    for (let tx = x - flare + 8; tx < x + w + flare - 10; tx += 14) {
        rrect(c, tx, y + 8, 10, h - 10, 4);
        c.fill();
    }
    c.fillStyle = 'rgba(170,185,220,0.22)';
    for (let tx = x - flare + 9; tx < x + w + flare - 10; tx += 14) c.fillRect(tx, y + 10, 2, h - 16);
    c.fillStyle = PAL.tileLit;
    c.fillRect(x, y, w, 8);
    c.fillStyle = PAL.goldDark;
    c.fillRect(x - flare + 4, y + h - 3, w + flare * 2 - 8, 3);
}


function paintBox(c, s, d) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;

    c.fillStyle = PAL.stone;
    c.fillRect(x + 4, y + 96, w - 8, h - 96);
    c.fillStyle = vgrad(c, y + 96, y + h, [0, 'rgba(255,220,210,0.18)', 1, 'rgba(0,0,0,0.55)']);
    c.fillRect(x + 4, y + 96, w - 8, h - 96);
    c.fillStyle = 'rgba(20,14,26,0.4)';
    c.fillRect(x + 4, y + 132, w - 8, 3);

    c.fillStyle = PAL.wood;
    c.fillRect(x, y + 8, w, 88);
    c.fillStyle = hgrad(c, x, x + w, [0, 'rgba(0,0,0,0.35)', 0.3, 'rgba(255,200,160,0.12)', 1, 'rgba(0,0,0,0.4)']);
    c.fillRect(x, y + 8, w, 88);

    c.fillStyle = PAL.woodDark;
    c.fillRect(x + 6, y + 6, w - 12, 18);
    c.fillStyle = PAL.woodLit;
    for (let sx = x + 10; sx < x + w - 10; sx += 13) c.fillRect(sx, y + 6, 7, 18);

    c.fillStyle = PAL.goldDark;
    c.fillRect(x, y + 28, w, 5);
    c.fillRect(x, y + 86, w, 5);
    rrect(c, x + w * 0.5 - 26, y + 38, 52, 42, 5);
    c.fillStyle = '#2a1a14';
    c.fill();
    tomoe(c, x + w * 0.5, y + 59, 15, PAL.gold);
    c.fillStyle = PAL.goldLit;
    for (const cx of [x + 8, x + w - 8]) {
        c.beginPath();
        c.arc(cx, y + 30, 3, 0, TAU);
        c.fill();
        c.beginPath();
        c.arc(cx, y + 88, 3, 0, TAU);
        c.fill();
    }

    for (let q = 0; q < d.coins.length; q += 2) {
        if (d.coins[q + 1] > 0.4) continue;
        c.fillStyle = PAL.gold;
        c.beginPath();
        c.ellipse(x + w * d.coins[q], y + 4, 6, 2.5, 0, 0, TAU);
        c.fill();
    }
    c.fillStyle = PAL.woodLit;
    c.fillRect(x, y, w, 6);
    lip(c, x, y, w);
}


function paintBellRoof(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const flare = 46;

    c.fillStyle = PAL.woodDark;
    c.fillRect(x - 10, y + h - 4, w + 20, 16);
    c.fillStyle = PAL.lacquer;
    for (let rx = x - 4; rx < x + w + 4; rx += 18) c.fillRect(rx, y + h - 2, 8, 12);

    c.fillStyle = PAL.tileDark;
    c.beginPath();
    c.moveTo(x + 8, y);
    c.lineTo(x + w - 8, y);
    c.quadraticCurveTo(x + w + 10, y + h * 0.9, x + w + flare, y + h * 0.35);
    c.lineTo(x + w + flare - 6, y + h + 4);
    c.lineTo(x - flare + 6, y + h + 4);
    c.lineTo(x - flare, y + h * 0.35);
    c.quadraticCurveTo(x - 10, y + h * 0.9, x + 8, y);
    c.closePath();
    c.fill();
    c.fillStyle = PAL.tile;
    for (let tx = x - flare + 14; tx < x + w + flare - 16; tx += 15) {
        rrect(c, tx, y + 8, 10, h - 6, 4);
        c.fill();
    }
    c.fillStyle = 'rgba(170,185,220,0.22)';
    for (let tx = x - flare + 15; tx < x + w + flare - 16; tx += 15) c.fillRect(tx, y + 10, 2, h - 12);

    c.fillStyle = PAL.tileLit;
    c.fillRect(x, y, w, 9);
    c.fillStyle = PAL.tileDark;
    for (const ex of [x - 4, x + w - 18]) {
        rrect(c, ex, y - 2, 22, 14, 5);
        c.fill();
    }
    c.fillStyle = PAL.gold;
    c.fillRect(x - flare + 6, y + h + 1, w + flare * 2 - 12, 3);
    lip(c, x, y, w);
}


function paintLantern(c, s, d) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const cx = x + w * 0.5;
    const stone = (x0, y0, ww, hh, r) => {
        rrect(c, x0, y0, ww, hh, r);
        c.fillStyle = PAL.stone;
        c.fill();
        c.fillStyle = vgrad(c, y0, y0 + hh, [0, 'rgba(255,225,215,0.22)', 1, 'rgba(0,0,0,0.45)']);
        c.fill();
    };

    stone(x + 4, y + h - 40, w - 8, 40, 6);
    stone(x + 22, y + h - 64, w - 44, 26, 5);

    const fx = x + 30,
        fy = y + 64,
        fw = w - 60,
        fh = h - 128;
    stone(fx, fy, fw, fh, 4);
    rrect(c, fx + 14, fy + 12, fw - 28, fh - 22, 5);
    c.fillStyle = '#3a1d10';
    c.fill();
    const lg = c.createRadialGradient(cx, fy + fh * 0.55, 2, cx, fy + fh * 0.55, fw * 0.5);
    lg.addColorStop(0, 'rgba(255,236,170,1)');
    lg.addColorStop(0.5, 'rgba(255,170,80,0.85)');
    lg.addColorStop(1, 'rgba(160,60,20,0.6)');
    c.fillStyle = lg;
    rrect(c, fx + 18, fy + 16, fw - 36, fh - 30, 4);
    c.fill();
    c.fillStyle = 'rgba(58,29,16,0.9)';
    c.fillRect(cx - 2, fy + 14, 4, fh - 26);

    c.fillStyle = PAL.stoneDark;
    c.beginPath();
    c.moveTo(x, y + 8);
    c.lineTo(x + w, y + 8);
    c.quadraticCurveTo(x + w + 2, y + 40, x + w + 12, y + 36);
    c.lineTo(x + w - 6, y + 64);
    c.lineTo(x + 6, y + 64);
    c.lineTo(x - 12, y + 36);
    c.quadraticCurveTo(x - 2, y + 40, x, y + 8);
    c.closePath();
    c.fill();
    c.fillStyle = vgrad(c, y, y + 64, [0, 'rgba(255,225,215,0.35)', 0.5, 'rgba(255,225,215,0.05)', 1, 'rgba(0,0,0,0.4)']);
    c.fill();
    c.fillStyle = PAL.stoneLit;
    c.fillRect(x, y, w, 10);

    const m = d.moss;
    for (let q = 0; q < m.length; q += 2) {
        c.fillStyle = PAL.moss;
        c.beginPath();
        c.ellipse(x + w * m[q], y + 4, m[q + 1], 6, 0, 0, Math.PI);
        c.fill();
    }
    lip(c, x, y, w);
}


function paintRack(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    c.fillStyle = '#1b1416';
    rrect(c, x, y + 2, w, h - 4, 5);
    c.fill();
    c.fillStyle = PAL.woodLit;
    c.fillRect(x + 2, y, w - 4, 7);
    c.fillStyle = PAL.lacquer;
    c.fillRect(x + 4, y + 12, w - 8, 6);

    c.fillStyle = PAL.gold;
    for (const ex of [x, x + w - 16]) {
        rrect(c, ex, y + 2, 16, h - 4, 4);
        c.fill();
    }
    c.fillStyle = PAL.goldLit;
    for (const ex of [x + 5, x + w - 11]) c.fillRect(ex, y + 8, 5, 5);
    lip(c, x, y, w);
}


function paintTorii(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const over = 46;

    c.fillStyle = PAL.lacquer;
    c.beginPath();
    c.moveTo(x - over + 10, y + 16);
    c.lineTo(x + w + over - 10, y + 16);
    c.lineTo(x + w + over - 14, y + h + 4);
    c.lineTo(x - over + 14, y + h + 4);
    c.closePath();
    c.fill();
    c.fillStyle = PAL.lacquerLit;
    c.fillRect(x - over + 12, y + 16, w + over * 2 - 24, 3);

    c.fillStyle = '#18121a';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w, y);
    c.quadraticCurveTo(x + w + over * 0.6, y + 4, x + w + over, y - 16);
    c.lineTo(x + w + over + 2, y - 8);
    c.quadraticCurveTo(x + w + over * 0.6, y + 18, x + w, y + 17);
    c.lineTo(x, y + 17);
    c.quadraticCurveTo(x - over * 0.6, y + 18, x - over - 2, y - 8);
    c.lineTo(x - over, y - 16);
    c.quadraticCurveTo(x - over * 0.6, y + 4, x, y);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(200,180,220,0.18)';
    c.fillRect(x, y + 2, w, 3);
    lip(c, x, y, w);
}


function paintStorey(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const flare = 58;

    const ry = y + h;
    c.fillStyle = PAL.tileDark;
    c.beginPath();
    c.moveTo(x + 10, ry - 2);
    c.lineTo(x + w - 10, ry - 2);
    c.quadraticCurveTo(x + w + flare * 0.55, ry + 46, x + w + flare, ry + 18);
    c.lineTo(x + w + flare - 2, ry + 34);
    c.quadraticCurveTo(x + w + flare * 0.5, ry + 64, x + w - 30, ry + 58);
    c.lineTo(x + 30, ry + 58);
    c.quadraticCurveTo(x - flare * 0.5, ry + 64, x - flare + 2, ry + 34);
    c.lineTo(x - flare, ry + 18);
    c.quadraticCurveTo(x - flare * 0.55, ry + 46, x + 10, ry - 2);
    c.closePath();
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = PAL.tile;
    for (let tx = x - flare; tx < x + w + flare; tx += 16) {
        rrect(c, tx, ry - 4, 11, 70, 5);
        c.fill();
    }
    c.fillStyle = 'rgba(170,185,220,0.2)';
    for (let tx = x - flare + 1; tx < x + w + flare; tx += 16) c.fillRect(tx, ry, 2, 60);
    c.fillStyle = vgrad(c, ry, ry + 66, [0, 'rgba(0,0,0,0.35)', 0.6, 'rgba(0,0,0,0)', 1, 'rgba(255,200,170,0.15)']);
    c.fillRect(x - flare - 4, ry - 4, w + flare * 2 + 8, 72);
    c.restore();

    c.strokeStyle = PAL.gold;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x + 30, ry + 57);
    c.lineTo(x + w - 30, ry + 57);
    c.stroke();
    for (const [bx, dir] of [
            [x - flare + 4, -1],
            [x + w + flare - 4, 1]
        ]) {
        c.strokeStyle = PAL.goldDark;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(bx, ry + 24);
        c.lineTo(bx, ry + 44);
        c.stroke();
        c.fillStyle = PAL.gold;
        c.beginPath();
        c.moveTo(bx - 7, ry + 58);
        c.quadraticCurveTo(bx - 7, ry + 42, bx, ry + 42);
        c.quadraticCurveTo(bx + 7, ry + 42, bx + 7, ry + 58);
        c.closePath();
        c.fill();
        c.fillStyle = PAL.goldLit;
        c.fillRect(bx - 1 + dir, ry + 45, 2, 8);
    }

    c.fillStyle = PAL.wood;
    c.fillRect(x, y, w, h);
    c.fillStyle = PAL.lacquer;
    c.fillRect(x, y + 9, w, h - 9);
    c.fillStyle = PAL.lacquerLit;
    c.fillRect(x, y + 9, w, 3);
    c.fillStyle = PAL.lacquerDark;
    c.fillRect(x, y + h - 3, w, 3);
    c.fillStyle = PAL.woodDark;
    for (let px = x + 20; px < x + w; px += 40) c.fillRect(px, y + 1, 2, 7);

    c.fillStyle = PAL.plaster;
    for (let px = x + 12; px < x + w - 6; px += 24) c.fillRect(px, y + h + 1, 8, 6);
    c.fillStyle = PAL.gold;
    for (const ex of [x, x + w - 14]) {
        c.fillRect(ex, y + 8, 14, h - 8);
    }
    lip(c, x, y, w);
}


function paintTop(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const flare = 64;
    c.fillStyle = PAL.tileDark;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w, y);
    c.quadraticCurveTo(x + w + flare * 0.5, y + 60, x + w + flare, y + 26);
    c.lineTo(x + w + flare - 2, y + 44);
    c.quadraticCurveTo(x + w + flare * 0.4, y + 78, x + w - 20, y + 74);
    c.lineTo(x + 20, y + 74);
    c.quadraticCurveTo(x - flare * 0.4, y + 78, x - flare + 2, y + 44);
    c.lineTo(x - flare, y + 26);
    c.quadraticCurveTo(x - flare * 0.5, y + 60, x, y);
    c.closePath();
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = PAL.tile;
    for (let tx = x - flare; tx < x + w + flare; tx += 16) {
        rrect(c, tx, y + 10, 11, 70, 5);
        c.fill();
    }
    c.fillStyle = 'rgba(170,185,220,0.22)';
    for (let tx = x - flare + 1; tx < x + w + flare; tx += 16) c.fillRect(tx, y + 12, 2, 60);
    c.restore();
    c.fillStyle = PAL.tileLit;
    c.fillRect(x, y, w, 10);
    c.fillStyle = PAL.gold;
    c.fillRect(x + 10, y + 72, w - 20, 3);
    lip(c, x, y, w);
}


function paintIncense(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const cx = x + w * 0.5;

    c.fillStyle = PAL.stone;
    c.fillRect(x + 6, y + h - 46, w - 12, 46);
    c.fillStyle = vgrad(c, y + h - 46, y + h, [0, 'rgba(255,225,215,0.2)', 1, 'rgba(0,0,0,0.5)']);
    c.fillRect(x + 6, y + h - 46, w - 12, 46);

    c.fillStyle = PAL.bronzeDark;
    for (const fx of [x + 18, cx - 6, x + w - 30]) c.fillRect(fx, y + h - 70, 12, 26);

    c.fillStyle = PAL.bronze;
    c.beginPath();
    c.moveTo(x + 2, y + 20);
    c.lineTo(x + w - 2, y + 20);
    c.quadraticCurveTo(x + w + 4, y + h - 64, cx, y + h - 64);
    c.quadraticCurveTo(x - 4, y + h - 64, x + 2, y + 20);
    c.closePath();
    c.fill();
    c.fillStyle = hgrad(c, x, x + w, [0, 'rgba(0,0,0,0.45)', 0.35, 'rgba(160,230,200,0.25)', 1, 'rgba(0,0,0,0.5)']);
    c.fill();

    c.strokeStyle = 'rgba(121,168,146,0.45)';
    c.lineWidth = 3;
    for (const sx of [x + 30, x + 62, x + 100]) {
        c.beginPath();
        c.moveTo(sx, y + 34);
        c.quadraticCurveTo(sx + 4, y + 70, sx - 2, y + 96);
        c.stroke();
    }

    c.strokeStyle = PAL.bronzeDark;
    c.lineWidth = 7;
    for (const [hx, dir] of [
            [x + 2, -1],
            [x + w - 2, 1]
        ]) {
        c.beginPath();
        c.arc(hx + dir * 4, y + 44, 14, dir < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, dir < 0 ? Math.PI * 1.5 : Math.PI * 0.5);
        c.stroke();
    }

    tomoe(c, cx, y + 70, 16, 'rgba(214,169,74,0.7)');

    c.fillStyle = PAL.bronzeDark;
    c.fillRect(x, y + 6, w, 16);
    c.fillStyle = PAL.bronzeLit;
    c.fillRect(x, y, w, 8);
    lip(c, x, y, w);
}


function paintShrine(c, s, scenery) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const cx = x + w * 0.5;

    c.fillStyle = PAL.lacquerDark;
    c.fillRect(x + 2, y + h - 36, w - 4, 36);
    c.fillStyle = PAL.gold;
    c.fillRect(x + 2, y + h - 36, w - 4, 4);

    c.fillStyle = '#16100f';
    c.fillRect(x + 8, y + 30, w - 16, h - 66);
    c.fillStyle = PAL.lacquer;
    c.fillRect(x + 8, y + 30, 12, h - 66);
    c.fillRect(x + w - 20, y + 30, 12, h - 66);

    const ig = c.createRadialGradient(cx, y + 90, 2, cx, y + 90, 50);
    ig.addColorStop(0, 'rgba(255,230,160,0.95)');
    ig.addColorStop(0.5, 'rgba(230,150,60,0.55)');
    ig.addColorStop(1, 'rgba(90,30,10,0.2)');
    c.fillStyle = ig;
    c.fillRect(x + 22, y + 38, w - 44, h - 82);
    c.fillStyle = 'rgba(120,70,20,0.85)';
    c.beginPath();
    c.ellipse(cx, y + 104, 10, 18, 0, 0, TAU);
    c.fill();
    c.beginPath();
    c.arc(cx, y + 80, 7, 0, TAU);
    c.fill();

    c.fillStyle = PAL.lacquerDark;
    c.fillRect(x + 20, y + 38, 12, h - 82);
    c.fillRect(x + w - 32, y + 38, 12, h - 82);
    c.fillStyle = PAL.goldLit;
    for (let q = 0; q < 4; q++) {
        c.fillRect(x + 24, y + 48 + q * 22, 4, 4);
        c.fillRect(x + w - 28, y + 48 + q * 22, 4, 4);
    }
    paintMiniRoof(c, x, y, w, 32);
    if (!scenery) lip(c, x, y, w);
}


function paintHanger(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const cx = x + w * 0.5;

    const by = y + h,
        bh = 70,
        bw = w * 0.56;
    c.fillStyle = PAL.bronzeDark;
    c.fillRect(cx - bw * 0.5, by, bw, bh);
    const g = c.createRadialGradient(cx, by + bh * 0.45, 2, cx, by + bh * 0.45, bw * 0.6);
    g.addColorStop(0, 'rgba(255,232,170,1)');
    g.addColorStop(0.6, 'rgba(255,160,80,0.8)');
    g.addColorStop(1, 'rgba(120,50,20,0.5)');
    c.fillStyle = g;
    c.fillRect(cx - bw * 0.5 + 8, by + 8, bw - 16, bh - 22);
    c.fillStyle = PAL.bronzeDark;
    for (let k = 1; k < 4; k++) c.fillRect(cx - bw * 0.5 + k * bw / 4 - 2, by + 6, 4, bh - 18);

    c.fillStyle = PAL.bronze;
    c.fillRect(cx - bw * 0.5 - 4, by + bh - 14, bw + 8, 14);
    c.fillStyle = PAL.verdigris;
    for (let k = 0; k < 5; k++) c.fillRect(cx - bw * 0.5 + 6 + k * (bw - 12) / 5, by + bh - 10, 6, 5);

    c.strokeStyle = PAL.lacquer;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(cx, by + bh);
    c.lineTo(cx, by + bh + 22);
    c.stroke();

    c.fillStyle = PAL.bronzeDark;
    c.beginPath();
    c.moveTo(x + 10, y);
    c.lineTo(x + w - 10, y);
    c.quadraticCurveTo(x + w, y + h * 0.8, x + w + 16, y + h * 0.35);
    c.lineTo(x + w + 10, y + h + 2);
    c.lineTo(x - 10, y + h + 2);
    c.lineTo(x - 16, y + h * 0.35);
    c.quadraticCurveTo(x, y + h * 0.8, x + 10, y);
    c.closePath();
    c.fill();
    c.fillStyle = hgrad(c, x - 16, x + w + 16, [0, 'rgba(0,0,0,0.3)', 0.35, 'rgba(160,230,200,0.3)', 1, 'rgba(0,0,0,0.35)']);
    c.fill();
    c.fillStyle = PAL.bronzeLit;
    c.fillRect(x, y, w, 7);
    c.fillStyle = PAL.gold;
    for (const ex of [x - 14, x + w + 8]) {
        c.beginPath();
        c.arc(ex + 3, y + h * 0.35, 4, 0, TAU);
        c.fill();
    }
    lip(c, x, y, w);
}

function paintSlab(c, i) {
    const s = SLABS[i],
        d = DECO[i];

    if (d.kind !== 'court' && d.kind !== 'pond') {
        c.fillStyle = PAL.drop;
        rrect(c, s.x + 8, s.y + 12, s.w, GROUNDED[i] ? s.h - 12 : s.h, 8);
        c.fill();
    }
    switch (d.kind) {
        case 'court':
            paintCourt(c, s, d);
            break;
        case 'wall':
            paintWall(c, s, d);
            break;
        case 'pond':
            paintPond(c, s, d);
            break;
        case 'bridge':
            paintBridge(c, s);
            break;
        case 'terrace':
            paintTerrace(c, s, d);
            break;
        case 'drum':
            paintDrum(c, s);
            break;
        case 'box':
            paintBox(c, s, d);
            break;
        case 'bellroof':
            paintBellRoof(c, s);
            break;
        case 'lantern':
            paintLantern(c, s, d);
            break;
        case 'rack':
            paintRack(c, s);
            break;
        case 'torii':
            paintTorii(c, s);
            break;
        case 'storey':
            paintStorey(c, s);
            break;
        case 'incense':
            paintIncense(c, s);
            break;
        case 'hanger':
            paintHanger(c, s);
            break;
        case 'top':
            paintTop(c, s);
            break;
        default:
            break;
    }
}

const GROUNDED = SLABS.map((a) => SLABS.some((b) => b !== a && b.y === a.y + a.h && b.x < a.x + a.w && a.x < b.x + b.w));
const PAINTERS = SLABS.map((_, i) => (c) => paintSlab(c, i));
const SLAB_KEYS = SLABS.map((_, i) => 's' + i);

const BAKE_BOX = SLABS.map((s, i) => {
    const k = KIND[i];
    const mx = k === 'storey' || k === 'top' || k === 'torii' || k === 'bellroof' ? 80 : (k === 'bridge' ? 170 : 24);
    const below = k === 'storey' || k === 'top' || k === 'hanger' ? 100 : (k === 'bridge' ? FLOOR + 30 - s.y - s.h : 30);
    const above = k === 'bridge' ? 56 : 24;
    return [s.x - mx, s.y - above, s.w + mx * 2, s.h + above + below];
});





function paintHalls(c) {
    for (let hI = 0; hI < HALLS.length; hI++) {
        const [x0, x1, fy, cy] = HALLS[hI];
        const w = x1 - x0,
            hh = fy - cy;

        c.fillStyle = PAL.plasterDark;
        c.fillRect(x0 + 16, cy, w - 32, hh);
        c.fillStyle = vgrad(c, cy, fy, [0, 'rgba(40,20,30,0.55)', 0.5, 'rgba(40,20,30,0.2)', 1, 'rgba(20,10,20,0.6)']);
        c.fillRect(x0 + 16, cy, w - 32, hh);
        const bays = hI === 0 ? 5 : (hI === 1 ? 3 : 1);
        const bw = (w - 32) / bays;
        for (let b = 0; b < bays; b++) {
            const bx = x0 + 16 + b * bw;

            const wx = bx + bw * 0.18,
                ww = bw * 0.64,
                wy = cy + hh * 0.2,
                wh = hh * 0.5;
            const g = c.createRadialGradient(wx + ww / 2, wy + wh / 2, 4, wx + ww / 2, wy + wh / 2, ww * 0.7);
            g.addColorStop(0, 'rgba(255,214,150,0.95)');
            g.addColorStop(1, 'rgba(200,120,60,0.55)');
            c.fillStyle = g;
            c.fillRect(wx, wy, ww, wh);
            c.strokeStyle = 'rgba(60,30,20,0.85)';
            c.lineWidth = 3;
            c.beginPath();
            for (let lx = wx + ww / 4; lx < wx + ww - 2; lx += ww / 4) {
                c.moveTo(lx, wy);
                c.lineTo(lx, wy + wh);
            }
            for (let ly = wy + wh / 5; ly < wy + wh - 2; ly += wh / 5) {
                c.moveTo(wx, ly);
                c.lineTo(wx + ww, ly);
            }
            c.stroke();
            c.strokeStyle = PAL.woodDark;
            c.lineWidth = 6;
            c.strokeRect(wx, wy, ww, wh);

            c.fillStyle = PAL.lacquerDark;
            c.fillRect(bx - 5, cy, 10, hh);
        }

        c.fillStyle = PAL.lacquerDark;
        c.fillRect(x0 + 16, cy + 6, w - 32, 12);
        c.fillStyle = PAL.gold;
        for (let px = x0 + 40; px < x1 - 30; px += 60) c.fillRect(px, cy + 10, 6, 4);

        c.fillStyle = PAL.woodDark;
        for (let px = x0 + 30; px < x1 - 20; px += 46) {
            c.fillRect(px, cy + 18, 18, 8);
            c.fillRect(px + 5, cy + 26, 8, 8);
        }

        c.fillStyle = 'rgba(24,14,34,0.38)';
        c.fillRect(x0 + 16, cy, w - 32, hh);

        const cols = hI === 0 ? [x0 + 22, x0 + w * 0.5, x1 - 22] : [x0 + 22, x1 - 22];
        for (const px of cols) {
            c.fillStyle = PAL.lacquer;
            c.fillRect(px - 11, cy, 22, hh);
            c.fillStyle = hgrad(c, px - 11, px + 11, [0, 'rgba(0,0,0,0.35)', 0.35, 'rgba(255,180,140,0.35)', 1, 'rgba(0,0,0,0.45)']);
            c.fillRect(px - 11, cy, 22, hh);

            c.fillStyle = PAL.stone;
            c.fillRect(px - 17, fy - 14, 34, 14);
            c.fillStyle = 'rgba(20,10,20,0.35)';
            c.fillRect(px - 11, cy, 22, hh);
        }
    }

    paintShrine(c, {
        x: MID - 50,
        y: 1300,
        w: 100,
        h: 180
    }, true);
    c.fillStyle = 'rgba(24,14,34,0.3)';
    c.fillRect(MID - 60, 1296, 120, 184);

    c.fillStyle = PAL.woodDark;
    rrect(c, MID - 110, 1934, 220, 52, 6);
    c.fill();
    c.strokeStyle = PAL.gold;
    c.lineWidth = 4;
    rrect(c, MID - 104, 1940, 208, 40, 4);
    c.stroke();
    tomoe(c, MID, 1960, 15, PAL.gold);
}

function paintSpire(c) {
    const x = SPIRE_X;

    c.fillStyle = PAL.bronzeDark;
    c.fillRect(x - 7, SPIRE_TOP + 60, 14, SPIRE_BASE - SPIRE_TOP - 60);
    c.fillStyle = 'rgba(160,230,200,0.3)';
    c.fillRect(x - 5, SPIRE_TOP + 60, 3, SPIRE_BASE - SPIRE_TOP - 60);

    c.fillStyle = PAL.bronze;
    rrect(c, x - 34, SPIRE_BASE - 34, 68, 34, 6);
    c.fill();
    c.beginPath();
    c.ellipse(x, SPIRE_BASE - 44, 30, 16, 0, 0, TAU);
    c.fill();

    for (let q = 0; q < 9; q++) {
        const yy = SPIRE_BASE - 90 - q * 26;
        const rw = 30 - q * 1.4;
        c.fillStyle = PAL.bronzeDark;
        c.beginPath();
        c.ellipse(x, yy + 3, rw, 7, 0, 0, TAU);
        c.fill();
        c.fillStyle = PAL.verdigris;
        c.beginPath();
        c.ellipse(x, yy, rw, 6, 0, 0, TAU);
        c.fill();
    }

    c.fillStyle = PAL.bronze;
    c.beginPath();
    c.moveTo(x, SPIRE_TOP + 70);
    c.bezierCurveTo(x - 40, SPIRE_TOP + 60, x - 30, SPIRE_TOP + 20, x - 8, SPIRE_TOP + 30);
    c.bezierCurveTo(x - 20, SPIRE_TOP + 10, x - 4, SPIRE_TOP - 6, x, SPIRE_TOP + 10);
    c.bezierCurveTo(x + 4, SPIRE_TOP - 6, x + 20, SPIRE_TOP + 10, x + 8, SPIRE_TOP + 30);
    c.bezierCurveTo(x + 30, SPIRE_TOP + 20, x + 40, SPIRE_TOP + 60, x, SPIRE_TOP + 70);
    c.fill();
    c.fillStyle = PAL.goldLit;
    c.beginPath();
    c.arc(x, SPIRE_TOP - 8, 10, 0, TAU);
    c.fill();
}

function paintToriiPosts(c, i) {
    {
        const s = SLABS[i];
        const base = POND_Y;
        const px = [s.x + 40, s.x + s.w - 40];
        for (const x of px) {
            c.fillStyle = PAL.lacquer;
            c.beginPath();
            c.moveTo(x - 13, s.y + 30);
            c.lineTo(x + 13, s.y + 30);
            c.lineTo(x + 17, base);
            c.lineTo(x - 17, base);
            c.closePath();
            c.fill();
            c.fillStyle = hgrad(c, x - 17, x + 17, [0, 'rgba(0,0,0,0.4)', 0.35, 'rgba(255,170,130,0.3)', 1, 'rgba(0,0,0,0.5)']);
            c.fill();

            c.fillStyle = '#1a1214';
            c.fillRect(x - 18, WATER_Y - 30, 36, base - WATER_Y + 30);
        }

        const ny = s.y + 120;
        c.fillStyle = PAL.lacquer;
        c.fillRect(s.x - 14, ny, s.w + 28, 20);
        c.fillStyle = PAL.lacquerLit;
        c.fillRect(s.x - 14, ny, s.w + 28, 3);

        c.fillStyle = '#18121a';
        c.fillRect(s.x + s.w * 0.5 - 22, s.y + 28, 44, 92);
        c.strokeStyle = PAL.gold;
        c.lineWidth = 3;
        c.strokeRect(s.x + s.w * 0.5 - 17, s.y + 34, 34, 80);
        tomoe(c, s.x + s.w * 0.5, s.y + 74, 11, PAL.gold);
    }
}

function paintBellTower(c, i) {
    {
        const r = SLABS[i];
        const t = SLABS[i === S_BELLROOF ? S_TERRACE : S_TERRACE + 1];
        for (const x of [r.x + 24, r.x + r.w - 24]) {
            c.fillStyle = PAL.lacquer;
            c.fillRect(x - 10, r.y + r.h, 20, t.y - r.y - r.h);
            c.fillStyle = hgrad(c, x - 10, x + 10, [0, 'rgba(0,0,0,0.35)', 0.4, 'rgba(255,170,130,0.25)', 1, 'rgba(0,0,0,0.5)']);
            c.fillRect(x - 10, r.y + r.h, 20, t.y - r.y - r.h);
            c.fillStyle = PAL.stone;
            c.fillRect(x - 15, t.y - 12, 30, 12);
        }

        c.fillStyle = PAL.lacquerDark;
        c.fillRect(r.x + 14, r.y + r.h + 180, r.w - 28, 12);
        c.fillRect(r.x + 14, r.y + r.h + 4, r.w - 28, 14);
    }
}


const PAPER = [];
for (const ri_ of RACKS) {
    const s = SLABS[ri_];
    for (let q = 0; q < 3; q++) PAPER.push(s.x + s.w * (0.2 + q * 0.3), s.y + s.h + 16 + (q === 1 ? 26 : 0), ri_);
}


function paintRack1(c, i) {
    const s = SLABS[i];
    c.strokeStyle = 'rgba(40,28,30,0.9)';
    c.lineWidth = 3;
    c.beginPath();
    for (const f of [0.12, 0.88]) {
        c.moveTo(s.x + s.w * f, s.y);
        c.lineTo(s.x + s.w * f, 0);
    }
    c.stroke();
    for (let q = 0; q < PAPER.length; q += 3)
        if (PAPER[q + 2] === i) paperLantern(c, PAPER[q], PAPER[q + 1], 1);
}


function paintChain(c, i) {
    {
        const s = SLABS[i];
        const cx = s.x + s.w * 0.5;
        const left = cx < MID;
        const ex = left ? SLABS[S_TOP].x - 30 : W - SLABS[S_TOP].x + 30;
        c.fillStyle = PAL.woodDark;
        c.fillRect(Math.min(cx, ex) - 6, 1160, Math.abs(ex - cx) + 12, 10);
        c.fillStyle = PAL.gold;
        c.fillRect(cx - 5, 1158, 10, 14);
        c.fillStyle = PAL.bronzeDark;
        for (let y = 1172; y < s.y - 2; y += 12) {
            if (((y - 1172) / 12) & 1) c.fillRect(cx - 1.5, y, 3, 12);
            else {
                c.strokeStyle = PAL.bronzeDark;
                c.lineWidth = 2;
                c.strokeRect(cx - 4, y, 8, 11);
            }
        }
    }
}



const SCENERY = [];

function scenery(i, key, x, y, w, h, paint) {
    SCENERY.push([i, key, x, y, w, h, (c) => paint(c, i)]);
}
for (const i of [S_TORII, S_TORII + 1]) {
    const s = SLABS[i];
    scenery(i, 'torii' + i, s.x - 24, s.y + 24, s.w + 48, POND_Y - s.y - 24, paintToriiPosts);
}
for (const i of [S_BELLROOF, S_BELLROOF + 1]) {
    const r = SLABS[i];
    scenery(i, 'bell' + i, r.x - 20, r.y + r.h - 2, r.w + 40, SPAWN_TOP - r.y - r.h + 4, paintBellTower);
}
for (const i of RACKS) {
    const s = SLABS[i];
    scenery(i, 'rack' + i, s.x - 10, 0, s.w + 20, s.y + s.h + 130, paintRack1);
}
for (const i of HANGERS) {
    const s = SLABS[i];
    const cx = s.x + s.w * 0.5,
        ex = cx < MID ? SLABS[S_TOP].x - 30 : W - SLABS[S_TOP].x + 30;
    scenery(i, 'chain' + i, Math.min(cx, ex) - 12, 1150, Math.abs(ex - cx) + 24, s.y - 1150 + 4, paintChain);
}


function paperLantern(c, x, y, sc) {
    const w = 44 * sc,
        h = 64 * sc;
    c.strokeStyle = '#1b1416';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, y - 16 * sc);
    c.lineTo(x, y);
    c.stroke();
    c.fillStyle = PAL.paperRed;
    c.beginPath();
    c.ellipse(x, y + h * 0.5, w * 0.5, h * 0.5, 0, 0, TAU);
    c.fill();
    const g = c.createRadialGradient(x - w * 0.1, y + h * 0.45, 2, x, y + h * 0.5, w * 0.6);
    g.addColorStop(0, 'rgba(255,200,120,0.95)');
    g.addColorStop(0.55, 'rgba(240,90,60,0.5)');
    g.addColorStop(1, 'rgba(90,10,10,0.4)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y + h * 0.5, w * 0.5, h * 0.5, 0, 0, TAU);
    c.fill();
    c.strokeStyle = 'rgba(90,20,14,0.55)';
    c.lineWidth = 1.2;
    for (let k = 1; k < 7; k++) {
        const yy = y + h * k / 7;
        const half = w * 0.5 * Math.sqrt(1 - Math.pow((yy - y - h * 0.5) / (h * 0.5), 2));
        c.beginPath();
        c.moveTo(x - half, yy);
        c.lineTo(x + half, yy);
        c.stroke();
    }
    c.fillStyle = '#1b1416';
    c.fillRect(x - w * 0.3, y - 2, w * 0.6, 7 * sc);
    c.fillRect(x - w * 0.3, y + h - 5, w * 0.6, 7 * sc);
    c.fillStyle = 'rgba(30,10,10,0.6)';
    c.fillRect(x - 3, y + h * 0.3, 6, h * 0.4);
}

function paintTrees(c) {

    c.lineCap = 'round';
    for (let q = 0; q < BRANCHES.length; q += 5) {
        c.strokeStyle = PAL.bark;
        c.lineWidth = BRANCHES[q + 4];
        c.beginPath();
        const x0 = BRANCHES[q],
            y0 = BRANCHES[q + 1],
            x1 = BRANCHES[q + 2],
            y1 = BRANCHES[q + 3];
        c.moveTo(x0, y0);
        c.quadraticCurveTo((x0 + x1) * 0.5 + (y1 - y0) * 0.12, (y0 + y1) * 0.5, x1, y1);
        c.stroke();
    }
    c.lineCap = 'butt';

    for (let pass = 0; pass < 3; pass++) {
        for (let q = 0; q < CLUMPS.length; q += 4) {
            const x = CLUMPS[q],
                y = CLUMPS[q + 1],
                r = CLUMPS[q + 2],
                tone = CLUMPS[q + 3];
            if (pass === 0) {
                c.fillStyle = 'rgba(150,70,100,0.55)';
                c.beginPath();
                c.arc(x + r * 0.12, y + r * 0.18, r, 0, TAU);
                c.fill();
            } else if (pass === 1) {
                c.fillStyle = tone < 0.5 ? PAL.blossomDeep : PAL.blossom;
                c.beginPath();
                c.arc(x, y, r * 0.86, 0, TAU);
                c.fill();
            } else if (tone > 0.55) {
                c.fillStyle = 'rgba(255,228,236,0.6)';
                c.beginPath();
                c.arc(x - r * 0.25, y - r * 0.3, r * 0.42, 0, TAU);
                c.fill();
            }
        }
    }
}




const SKY_SRC = 'assets/maps/pagoda-sky.webp';

function skyPlate() {
    return mapImage(SKY_SRC);
}


function ridgePts(yBase, amp, step) {
    const pts = [];
    for (let x = -200, i = 0; x <= W + 200; x += step, i++) pts.push(x, yBase - hash(i * 31 + yBase) * amp - Math.sin(i * 0.5) * amp * 0.3);
    return pts;
}
const RIDGE_FAR = ridgePts(1500, 420, 160);
const RIDGE_NEAR = ridgePts(1800, 260, 120);

function paintFallbackSky(c) {
    c.fillStyle = vgrad(c, 0, H, [0, PAL.skyTop, 0.4, PAL.skyMid, 0.72, PAL.skyLow, 0.86, PAL.skyRim, 1, PAL.skyLow]);
    c.fillRect(-200, 0, W + 400, H);
    const mg = c.createRadialGradient(MID, 560, 0, MID, 560, 520);
    mg.addColorStop(0, 'rgba(255,240,220,0.5)');
    mg.addColorStop(1, 'rgba(255,240,220,0)');
    c.fillStyle = mg;
    c.fillRect(MID - 520, 40, 1040, 1040);
    c.fillStyle = '#f7ead8';
    c.beginPath();
    c.arc(MID, 560, 190, 0, TAU);
    c.fill();
    for (const [pts, col] of [
            [RIDGE_FAR, '#3a2848'],
            [RIDGE_NEAR, '#231a32']
        ]) {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(pts[0], H);
        for (let q = 0; q < pts.length; q += 2) c.lineTo(pts[q], pts[q + 1]);
        c.lineTo(pts[pts.length - 2], H);
        c.closePath();
        c.fill();
    }
}












const SPR = {
    pagodaC: [1660, 615, 1080, 855],
    pagodaB: [1660, 1470, 1080, 360],
    pagodaA: [1660, 1830, 1080, 370],
    torii: [1136, 1460, 404, 920],
    belltower: [505, 1290, 415, 560],
    bell: [0, 0, 103, 138],
    wall: [183, 2020, 194, 480],
    drum: [339, 1480, 203, 360],
    box: [515, 1660, 152, 180],
    terrace: [360, 1840, 540, 361],
    bridge: [1085, 1962, 510, 241],
    lantern: [892, 2020, 176, 182],
    rack: [935, 1300, 190, 143.7],
    incense: [1854, 1660, 193, 185],
    hanger: [1885, 1300, 140, 174.0],
    courtM: [1580, 2200, 620, 300],
    courtO: [360, 2200, 740, 300],
};
const SPR_SRC = {};
for (const k in SPR) SPR_SRC[k] = `assets/maps/pagoda-${k}.webp`;
const spr = (k) => mapImage(SPR_SRC[k]);

function paintedReady() {
    let ok = true;
    for (const k in SPR)
        if (!spr(k)) ok = false;
    return ok;
}


const SPR_OF = {
    wall: ['wall', 3],
    bridge: ['bridge', 7],
    terrace: ['terrace', 9],
    drum: ['drum', 11],
    box: ['box', 13],
    bellroof: ['belltower', 15],
    lantern: ['lantern', 17],
    rack: ['rack', 19],
    torii: ['torii', 21],
    incense: ['incense', 28],
    hanger: ['hanger', 31]
};

const PIECE_OF = SLABS.map((s, i) => {
    const k = KIND[i];
    if (k === 'pond') return [];
    if (i === 0) return [
        ['courtM', ...SPR.courtM, false],
        ['courtM', W - SPR.courtM[0] - SPR.courtM[2], SPR.courtM[1], SPR.courtM[2], SPR.courtM[3], true]
    ];
    if (i === S_STOREY1) return [
        ['pagodaA', ...SPR.pagodaA, false]
    ];
    if (i === S_STOREY1 + 3) return [
        ['pagodaB', ...SPR.pagodaB, false]
    ];
    if (i === S_TOP) return [
        ['pagodaC', ...SPR.pagodaC, false]
    ];
    const [key, base] = k === 'court' ? ['courtO', 1] : SPR_OF[k];
    const L = SIDE[i] === 1 ? i - 1 : i;
    const r = SPR[key];
    const x = r[0] + SLABS[L].x - SLABS[base].x,
        y = r[1] + SLABS[L].y - SLABS[base].y;
    return [
        [key, SIDE[i] === 1 ? W - x - r[2] : x, y, r[2], r[3], SIDE[i] === 1]
    ];
});



const ORDER = [5, 6, 21, 22, 0, 1, 2, 3, 4, 7, 8, 15, 16, 9, 10, 11, 12, 13, 14, 17, 18, 25, 26, 19, 20, 23, 24,
    27, 30, 33, 28, 29, 31, 32
];

const SCEN_SKIP = SCENERY.map((L) => /^(torii|bell|rack)/.test(L[1]));

const BELL_TOP_P = 1466;
const ROPE_U = [0.113, 0.884];

function drawPiece(ctx, game, P, ox, oy) {
    const im = spr(P[0]);
    const x = P[1] + ox,
        y = P[2] + oy,
        w = P[3],
        h = P[4];
    if (!im || !inCull(game, x, y, w, h)) return;
    if (!P[5]) {
        ctx.drawImage(im, x, y, w, h);
        return;
    }
    ctx.save();
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(im, 0, 0, w, h);
    ctx.restore();
}

function cache(map) {
    return once(map, () => ({
        bellA: [0, 0],
        bellV: [0, 0],
        bellT: -1,
        hitCd: [0, 0],
        stamp: {}
    }));
}

function grad(ctx, c, key, build) {
    if (c.stamp[key] !== ctx) {
        c[key] = build(ctx);
        c.stamp[key] = ctx;
    }
    return c[key];
}

function skyGrad(ctx, c) {
    return grad(ctx, c, 'sky', (g) => vgrad(g, 0, H, [0, PAL.skyTop, 0.4, PAL.skyMid, 0.72, PAL.skyLow, 0.86, PAL.skyRim, 1, PAL.skyLow]));
}

function unitGlow(ctx, c) {
    return grad(ctx, c, 'glow', (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, 'rgba(255,200,120,0.9)');
        rg.addColorStop(0.4, 'rgba(255,170,90,0.28)');
        rg.addColorStop(1, 'rgba(255,170,90,0)');
        return rg;
    });
}

function waterGrad(ctx, c) {
    return grad(ctx, c, 'water', (g) => vgrad(g, WATER_Y, POND_Y, [0, 'rgba(60,120,150,0.34)', 0.5, 'rgba(26,70,96,0.42)', 1, 'rgba(10,30,46,0.5)']));
}

function mistGrad(ctx, c) {
    return grad(ctx, c, 'mist', (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, 'rgba(230,200,230,0.16)');
        rg.addColorStop(1, 'rgba(230,200,230,0)');
        return rg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1600, 700, MID, 1600, 3000);
        rg.addColorStop(0, 'rgba(0,0,0,0)');
        rg.addColorStop(1, 'rgba(6,2,14,0.45)');
        return rg;
    });
}





function sox(map, i) {
    const s = map.slabs[i];
    return (s && s.ox) || 0;
}

function soy(map, i) {
    const s = map.slabs[i];
    return (s && s.oy) || 0;
}

function flicker(t, i) {
    return 0.9 + 0.07 * Math.sin(t * 2.3 + i * 1.9) + 0.03 * Math.sin(t * 13.1 + i * 0.7);
}


function stepBells(c, game, t) {
    const dt = c.bellT < 0 ? 0 : Math.min(0.05, Math.max(0, t - c.bellT));
    c.bellT = t;
    const bullets = (game && game.bullets) || [];
    for (let k = 0; k < 2; k++) {
        if (c.hitCd[k] > 0) c.hitCd[k] -= dt;
        const bx = BELL_X[k];
        for (let q = 0; q < bullets.length; q++) {
            const b = bullets[q];
            if (!b || b.dead || c.hitCd[k] > 0) continue;
            const dx = b.x - bx,
                dy = b.y - (BELL_TOP + BELL_H * 0.55);
            if (dx * dx < 50 * 50 && dy * dy < 75 * 75) {
                c.bellV[k] += (b.vx > 0 ? 1 : -1) * 2.2;
                c.hitCd[k] = 0.12;
            }
        }

        c.bellV[k] += (-9 * c.bellA[k] - 0.9 * c.bellV[k]) * dt;
        c.bellA[k] += c.bellV[k] * dt;
        if (c.bellA[k] > 0.6) {
            c.bellA[k] = 0.6;
            c.bellV[k] *= -0.4;
        }
        if (c.bellA[k] < -0.6) {
            c.bellA[k] = -0.6;
            c.bellV[k] *= -0.4;
        }
    }
}

function drawBell(ctx, x, y, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);

    ctx.fillStyle = PAL.bronzeDark;
    ctx.fillRect(-4, 0, 8, 18);
    ctx.beginPath();
    ctx.arc(0, 22, 12, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = PAL.bronze;
    ctx.beginPath();
    ctx.moveTo(-40, 26);
    ctx.quadraticCurveTo(-46, 26, -48, 60);
    ctx.lineTo(-52, BELL_H - 8);
    ctx.quadraticCurveTo(0, BELL_H + 6, 52, BELL_H - 8);
    ctx.lineTo(48, 60);
    ctx.quadraticCurveTo(46, 26, 40, 26);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(160,230,200,0.22)';
    ctx.fillRect(-30, 32, 10, BELL_H - 46);
    ctx.fillStyle = PAL.bronzeDark;
    ctx.fillRect(-50, 72, 100, 5);
    ctx.fillRect(-52, BELL_H - 34, 104, 5);
    ctx.fillStyle = PAL.verdigris;
    for (let r = 0; r < 3; r++)
        for (let k = 0; k < 4; k++) {
            ctx.beginPath();
            ctx.arc(-34 + k * 9, 38 + r * 11, 3, 0, TAU);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(34 - k * 9, 38 + r * 11, 3, 0, TAU);
            ctx.fill();
        }

    ctx.fillStyle = PAL.goldDark;
    ctx.beginPath();
    ctx.arc(0, BELL_H - 52, 9, 0, TAU);
    ctx.fill();
    ctx.restore();
}


export default {
    name: N_('THE PAGODA'),
    images: [SKY_SRC, ...Object.values(SPR_SRC)],
    music: 'pagoda',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 760,
            y: SPAWN_TOP - 54 - 6
        },
        {
            x: W - 760,
            y: SPAWN_TOP - 54 - 6
        },
    ],


    stims: [{
        x: 1680,
        y: 2020
    }, {
        x: W - 1680,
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
        const pt = c.painted = paintedReady();


        ctx.fillStyle = skyGrad(ctx, c);
        ctx.fillRect(0, 0, W, H);
        const img = skyPlate();
        const px = (camX - MID) * 0.12,
            py = (camY - H * 0.5) * 0.06;
        if (img) {
            const pw = W + 520,
                ph = pw * img.naturalHeight / img.naturalWidth;
            ctx.drawImage(img, -260 + px, FLOOR + 60 - ph * 0.9 + py, pw, ph);

            ctx.fillStyle = 'rgba(14,8,28,0.18)';
            ctx.fillRect(0, 0, W, H);
        } else {
            ctx.save();
            ctx.translate(px, py);
            bakedLayer(ctx, game, owner, 'sky', -200, 0, W + 400, H, 0.35, paintFallbackSky);
            ctx.restore();
        }


        const mg = mistGrad(ctx, c);
        for (let q = 0; q < MIST.length; q += 6) {
            const len = MIST[q + 1],
                hh = MIST[q + 2];
            const span = W + len * 2;
            const u = ((t * MIST[q + 3] + MIST[q + 4] * span) % span) / span;
            const x = -len + u * span;
            const y = MIST[q] + Math.sin(t * 0.2 + q) * 12;
            if (!inCull(game, x - len, y - hh, len * 2, hh * 2)) continue;
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(len, hh);
            ctx.globalAlpha = MIST[q + 5] * Math.sin(Math.PI * u);
            ctx.fillStyle = mg;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;


        if (!img) bakedLayer(ctx, game, owner, 'trees', -300, 150, W + 600, FLOOR - 150 + 40, 0.5, paintTrees);


        const hox = sox(map, S_STOREY1),
            hoy = soy(map, S_STOREY1);
        if (!pt) {
            ctx.save();
            ctx.translate(hox, hoy);
            bakedLayer(ctx, game, owner, 'halls', 1740, 1120, 920, FLOOR - 1120, 1, paintHalls);
            ctx.restore();
            ctx.save();
            ctx.translate(sox(map, S_TOP), soy(map, S_TOP));
            bakedLayer(ctx, game, owner, 'spire', SPIRE_X - 50, SPIRE_TOP - 30, 100, SPIRE_BASE - SPIRE_TOP + 30, 1, paintSpire);
            ctx.restore();
        }



        for (let q = 0; q < SCENERY.length; q++) {
            if (pt && SCEN_SKIP[q]) continue;
            const L = SCENERY[q],
                i = L[0];
            const ox = sox(map, i),
                oy = soy(map, i);
            if (!inCull(game, L[2] + ox, L[3] + oy, L[4], L[5])) continue;
            if (ox || oy) {
                ctx.save();
                ctx.translate(ox, oy);
            }
            bakedLayer(ctx, game, owner, L[1], L[2], L[3], L[4], L[5], 1, L[6]);
            if (ox || oy) ctx.restore();
        }


        stepBells(c, game, t);
        for (let k = 0; k < 2 && !pt; k++) {
            const bx = BELL_X[k] + sox(map, S_BELLROOF + k),
                by = BELL_TOP + soy(map, S_BELLROOF + k);
            if (!inCull(game, bx - 70, by, 140, BELL_H + 20)) continue;
            drawBell(ctx, bx, by, c.bellA[k] * 0.5 + Math.sin(t * 0.9 + k) * 0.012);
        }


        ctx.globalCompositeOperation = 'lighter';
        const glw = unitGlow(ctx, c);
        for (let q = 0; q < PAPER.length; q += 3) {
            const ri_ = PAPER[q + 2];
            const x = PAPER[q] + sox(map, ri_),
                y = PAPER[q + 1] + 32 + soy(map, ri_);
            if (!inCull(game, x - 110, y - 110, 220, 220)) continue;
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(110, 110);
            ctx.globalAlpha = 0.45 * flicker(t, q);
            ctx.fillStyle = glw;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        for (let hI = 0; hI < HALLS.length && !pt; hI++) {
            const hl = HALLS[hI];
            const x0 = hl[0],
                x1 = hl[1],
                fy = hl[2],
                cy = hl[3];
            const cx = (x0 + x1) * 0.5 + hox,
                cyy = (fy + cy) * 0.5 + hoy;
            const rx = (x1 - x0) * 0.55,
                ry = (fy - cy) * 0.7;
            if (!inCull(game, cx - rx, cyy - ry, rx * 2, ry * 2)) continue;
            ctx.save();
            ctx.translate(cx, cyy);
            ctx.scale(rx, ry);
            ctx.globalAlpha = 0.16 * flicker(t, hI + 7);
            ctx.fillStyle = glw;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        for (let q = 0; q < KOI.length; q += 6) {
            const side = q < KOI.length / 2 ? 0 : 1;
            const x0 = side ? W - POND_X1 : POND_X0,
                x1 = side ? W - POND_X0 : POND_X1;
            const span = x1 - x0 - 80;
            const sp = KOI[q + 3];
            const u = (Math.sin(t * Math.abs(sp) * 0.6 + KOI[q + 4]) + 1) * 0.5;
            const x = x0 + 40 + u * span;
            const dir = Math.cos(t * Math.abs(sp) * 0.6 + KOI[q + 4]) >= 0 ? 1 : -1;
            const y = KOI[q + 1] + Math.sin(t * 0.7 + q) * 10;
            const L = KOI[q + 2];
            if (!inCull(game, x - L, y - 20, L * 2, 40)) continue;
            const wig = Math.sin(t * 6 + q) * 0.25;
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(dir, 1);
            ctx.globalAlpha = 0.85;

            ctx.fillStyle = KOI[q + 5] === 1 ? '#f2efe8' : '#e8702a';
            ctx.beginPath();
            ctx.moveTo(-L * 0.45, 0);
            ctx.lineTo(-L * 0.85, -L * 0.22 + wig * L * 0.3);
            ctx.lineTo(-L * 0.78, wig * L * 0.2);
            ctx.lineTo(-L * 0.85, L * 0.22 + wig * L * 0.3);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = KOI[q + 5] === 2 ? '#f4d25c' : (KOI[q + 5] === 1 ? '#f4f1ea' : '#ec6a2c');
            ctx.beginPath();
            ctx.ellipse(0, 0, L * 0.5, L * 0.16, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = KOI[q + 5] === 1 ? '#d8402a' : 'rgba(255,245,235,0.8)';
            ctx.beginPath();
            ctx.ellipse(L * 0.1, -L * 0.02, L * 0.14, L * 0.09, 0, 0, TAU);
            ctx.fill();
            ctx.restore();
        }
        ctx.globalAlpha = 1;
    },





    drawSlabs(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const owner = map && map.name;
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        if (c.painted && n === SLABS.length) {
            drawPainted(ctx, game, map, c, t, owner);
            return;
        }
        for (let i = 0; i < n; i++) {
            const s = slabs[i];
            const ox = s.ox || 0,
                oy = s.oy || 0;
            const B = BAKE_BOX[i];
            if (!inCull(game, B[0] + ox, B[1] + oy, B[2], B[3])) continue;
            if (ox || oy) {
                ctx.save();
                ctx.translate(ox, oy);
            }
            bakedLayer(ctx, game, owner, SLAB_KEYS[i], B[0], B[1], B[2], B[3], 1, PAINTERS[i]);
            if (ox || oy) ctx.restore();
        }

        firelight(ctx, game, map, c, t);
    },




    drawFront(ctx, game, map) {
        drawFrontImpl(ctx, game, map);
    },
};

function firelight(ctx, game, map, c, t) {
    ctx.globalCompositeOperation = 'lighter';
    const glw = unitGlow(ctx, c);
    for (let k = 0; k < LANTERNS.length; k++) {
        const li = LANTERNS[k],
            L = SLABS[li];
        const cx = L.x + L.w * 0.5 + sox(map, li),
            cy = L.y + 64 + (L.h - 128) * 0.55 + soy(map, li);
        if (!inCull(game, cx - 200, cy - 200, 400, 400)) continue;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(200, 170);
        ctx.globalAlpha = 0.42 * flicker(t, li);
        ctx.fillStyle = glw;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}

function drawFrontImpl(ctx, game, map) {
    const t = (game && game.time && game.time.elapsed) || 0;
    const c = cache(map);



    const wg = waterGrad(ctx, c);
    for (let k = 0; k < PONDS.length; k += 2) {
        const x0 = PONDS[k],
            x1 = PONDS[k + 1];
        if (!inCull(game, x0, WATER_Y - 10, x1 - x0, POND_Y - WATER_Y + 10)) continue;
        ctx.fillStyle = wg;
        ctx.fillRect(x0, WATER_Y, x1 - x0, POND_Y - WATER_Y);
        ctx.fillStyle = PAL.waterTop;
        ctx.fillRect(x0, WATER_Y, x1 - x0, 3);
        ctx.fillStyle = 'rgba(255,210,170,0.35)';
        for (let q = 0; q < 6; q++) {
            const rx = x0 + ((q * 97 + t * 22) % (x1 - x0 - 40)) + 20;
            const rw = 20 + 14 * Math.sin(t * 1.3 + q);
            ctx.fillRect(rx, WATER_Y + 8 + (q % 3) * 7, rw, 2);
        }
    }
    for (let q = 0; q < LILIES.length; q += 3) {
        const x = LILIES[q] + Math.sin(t * 0.4 + q) * 4,
            r = LILIES[q + 1];
        if (!inCull(game, x - r, WATER_Y - 12, r * 2, 24)) continue;
        ctx.fillStyle = '#3f6b3c';
        ctx.beginPath();
        ctx.ellipse(x, WATER_Y + 2, r, r * 0.26, 0, 0.3, TAU - 0.1);
        ctx.lineTo(x, WATER_Y + 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(160,210,140,0.35)';
        ctx.beginPath();
        ctx.ellipse(x - r * 0.2, WATER_Y, r * 0.5, r * 0.1, 0, 0, TAU);
        ctx.fill();
        if (LILIES[q + 2]) {
            ctx.fillStyle = '#f7c6d6';
            ctx.beginPath();
            ctx.ellipse(x + r * 0.2, WATER_Y - 6, 8, 6, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#fff2c4';
            ctx.beginPath();
            ctx.arc(x + r * 0.2, WATER_Y - 7, 2.5, 0, TAU);
            ctx.fill();
        }
    }


    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,220,140,1)';
    for (let q = 0; q < MOTES.length; q += 4) {
        const x = MOTES[q] + Math.sin(t * 0.37 + MOTES[q + 3]) * 60;
        const y = MOTES[q + 1] + Math.sin(t * 0.53 + MOTES[q + 3] * 1.7) * 40;
        if (!inCull(game, x - 6, y - 6, 12, 12)) continue;
        ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.1 + MOTES[q + 3] * 3));
        ctx.beginPath();
        ctx.arc(x, y, MOTES[q + 2], 0, TAU);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';


    for (let q = 0; q < PETALS.length; q += 7) {
        const sp = PETALS[q + 2];
        const y = ((PETALS[q + 1] + t * sp) % (H + 40)) - 20;
        const x = (PETALS[q] + t * sp * 0.35 + Math.sin(t * 0.8 + PETALS[q + 4]) * PETALS[q + 3]) % W;
        if (!inCull(game, x - 10, y - 10, 20, 20)) continue;
        ctx.globalAlpha = 0.85;
        petal(ctx, x, y, PETALS[q + 5], t * 1.5 + PETALS[q + 4], q % 3 ? PAL.blossom : PAL.blossomLit);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = vignette(ctx, c);
    ctx.fillRect(0, 0, W, H);
    frame(ctx, W, H, PAL.edge);
}




function drawPainted(ctx, game, map, c, t, owner) {
    const slabs = map.slabs;
    for (let q = 0; q < ORDER.length; q++) {
        const i = ORDER[q],
            s = slabs[i];
        const ox = s.ox || 0,
            oy = s.oy || 0;
        const k = KIND[i];
        if (k === 'pond') {
            const B = BAKE_BOX[i];
            if (!inCull(game, B[0] + ox, B[1] + oy, B[2], B[3])) continue;
            if (ox || oy) {
                ctx.save();
                ctx.translate(ox, oy);
            }
            bakedLayer(ctx, game, owner, SLAB_KEYS[i], B[0], B[1], B[2], B[3], 1, PAINTERS[i]);
            if (ox || oy) ctx.restore();
            continue;
        }
        const PS = PIECE_OF[i];
        if (k === 'rack') {
            const P = PS[0];
            const x = P[1] + ox,
                y = P[2] + oy + 6;
            if (inCull(game, x, 0, P[3], y)) {
                ctx.strokeStyle = 'rgba(52,36,34,0.92)';
                ctx.lineWidth = 3;
                ctx.beginPath();
                for (const u of ROPE_U) {
                    const rx = x + P[3] * (P[5] ? 1 - u : u);
                    ctx.moveTo(rx, -100);
                    ctx.lineTo(rx, y);
                }
                ctx.stroke();
            }
        }
        for (let p = 0; p < PS.length; p++) drawPiece(ctx, game, PS[p], ox, oy);
        if (k === 'bellroof') {
            const side = SIDE[i] === 1 ? 1 : 0;
            const bx = BELL_X[side] + ox,
                by = BELL_TOP_P + oy;
            const bell = spr('bell');
            const [, , bw, bh] = SPR.bell;
            if (bell && inCull(game, bx - bw, by, bw * 2, bh + 10)) {
                ctx.save();
                ctx.translate(bx, by);
                ctx.rotate(c.bellA[side] * 0.5 + Math.sin(t * 0.9 + side) * 0.012);
                if (side) ctx.scale(-1, 1);
                ctx.drawImage(bell, -bw * 0.5, 0, bw, bh);
                ctx.restore();
            }
        }
    }

    ctx.fillStyle = 'rgba(255,236,207,0.42)';
    for (let i = 0; i < slabs.length && i < SLABS.length; i++) {
        if (KIND[i] === 'pond') continue;
        const s = slabs[i];
        const x = s.x + (s.ox || 0),
            y = s.y + (s.oy || 0);
        if (inCull(game, x, y - 2, s.w, 4)) ctx.fillRect(x + 3, y, s.w - 6, 2);
    }

    ctx.globalCompositeOperation = 'lighter';
    const glw = unitGlow(ctx, c);
    for (let hI = 0; hI < HALLS.length; hI++) {
        const hl = HALLS[hI];
        const si = hI === 0 ? S_STOREY1 : hI === 1 ? S_STOREY1 + 3 : S_TOP;
        const cx = (hl[0] + hl[1]) * 0.5 + sox(map, si),
            cyy = (hl[2] + hl[3]) * 0.5 + soy(map, si);
        const rx = (hl[1] - hl[0]) * 0.5,
            ry = (hl[2] - hl[3]) * 0.55;
        if (!inCull(game, cx - rx, cyy - ry, rx * 2, ry * 2)) continue;
        ctx.save();
        ctx.translate(cx, cyy);
        ctx.scale(rx, ry);
        ctx.globalAlpha = 0.1 * flicker(t, hI + 7);
        ctx.fillStyle = glw;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    firelight(ctx, game, map, c, t);
}
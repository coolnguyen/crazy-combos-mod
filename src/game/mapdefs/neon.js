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




let _seed = 0x7E0A11 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();
const ri = (a, b) => Math.floor(rr(a, b + 1 - 1e-9));

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;
const JP = '"Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans CJK JP",sans-serif';





const PAL = {
    accent: '#ff3d9a',
    slab: '#1c1f2b',
    slabShade: '#0b0c12',

    skyTop: '#05060c',
    skyMid: '#0d0d1c',
    skyLow: '#1a1224',

    lip: 'rgba(214,236,255,0.92)',
    lipGlow: 'rgba(170,215,255,0.35)',
    drop: 'rgba(0,0,6,0.5)',

    asphalt: '#101119',
    asphaltLit: '#171925',
    asphaltDark: '#07080d',
    concrete: '#3a3d47',
    concreteLit: '#555a66',
    concreteDark: '#1d1f26',
    steel: '#2c6b62',
    steelLit: '#4a9a8c',
    steelDark: '#153b36',
    metal: '#2a2c35',
    metalLit: '#565a68',
    metalDark: '#121319',

    rain: 'rgba(190,210,255,',
    edge: 'rgba(120,160,255,0.10)',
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
}, 'planter');
pair({
    x: 300,
    y: 1840,
    w: 480,
    h: 360
}, 'vend');
pair({
    x: 640,
    y: 1660,
    w: 140,
    h: 180
}, 'crates');
pair({
    x: 300,
    y: 1480,
    w: 340,
    h: 30
}, 'canopy');
pair({
    x: 640,
    y: 1300,
    w: 240,
    h: 36
}, 'sign');
pair({
    x: 880,
    y: 2020,
    w: 360,
    h: 180
}, 'van');
pair({
    x: 900,
    y: 1480,
    w: 220,
    h: 36
}, 'sign');
pair({
    x: 1160,
    y: 1660,
    w: 220,
    h: 36
}, 'sign');
pair({
    x: 1380,
    y: 2020,
    w: 160,
    h: 180
}, 'stair');
pair({
    x: 1540,
    y: 1840,
    w: 220,
    h: 30
}, 'landing');
single({
    x: 1760,
    y: 1660,
    w: 880,
    h: 30
}, 'deck');
single({
    x: 2020,
    y: 2020,
    w: 360,
    h: 180
}, 'cart');
single({
    x: 2100,
    y: 1480,
    w: 200,
    h: 180
}, 'box');
pair({
    x: 1940,
    y: 1300,
    w: 160,
    h: 20
}, 'cap');

const SPAWN_TOP = 1840;





const SIGNS = {
    9: ['ラーメン', 'RAMEN', [255, 61, 154]],
    10: ['BAR', '深夜営業', [55, 230, 255]],
    13: ['カラオケ', 'KARAOKE', [168, 107, 255]],
    14: ['すし', 'SUSHI', [255, 177, 59]],
    15: ['薬', 'DRUG', [61, 255, 154]],
    16: ['ホテル', 'HOTEL', [255, 74, 74]],
};

const VSIGNS = [{
        x: 1950,
        y: 1320,
        w: 140,
        h: 340,
        text: '居酒屋',
        col: [80, 225, 255],
        cap: 24
    },
    {
        x: 2310,
        y: 1320,
        w: 140,
        h: 340,
        text: '横丁',
        col: [255, 70, 150],
        cap: 25
    },
];


const LIGHTS = [];

function light(x, y, r, col, k, id = -1) {
    LIGHTS.push({
        x,
        y,
        r,
        c: col,
        k,
        id
    });
}
for (const key of Object.keys(SIGNS)) {
    const i = +key,
        s = SLABS[i];
    light(s.x + s.w * 0.5, s.y + s.h * 0.6, 560, SIGNS[i][2], 0.62, i);
}
for (const v of VSIGNS) light(v.x + v.w * 0.5, v.y + v.h * 0.45, 520, v.col, 0.55, 100 + v.cap);
for (const side of [0, 1]) {
    for (let m = 0; m < 3; m++) {
        const x = side ? W - 300 - 80 - m * 160 : 300 + 80 + m * 160;
        light(x, 1960, 360, [200, 232, 255], 0.34);
    }
}
light(MID, 2080, 460, [255, 150, 80], 0.5);
light(MID, 1560, 520, [240, 120, 255], 0.5, 23);

light(180, 1920, 760, [235, 245, 255], 0.16);
light(1700, 1900, 700, [255, 200, 110], 0.15);
light(2700, 1820, 700, [255, 70, 60], 0.15);
light(4330, 1960, 700, [220, 240, 255], 0.14);




const VEND_BODY = [
    ['#e8edf1', '#b9c2ca', '#8e98a3'],
    ['#c41c2b', '#8e1220', '#5c0a14'],
    ['#1f53ad', '#153a7c', '#0c2350']
];
const CAN = ['#e23b3b', '#f2c230', '#3aa3e8', '#f5f5f5', '#2f9d52', '#1a1a1a', '#f08a2a', '#b44bd8'];
const DECO = SLABS.map((s, i) => {
    const k = KIND[i];
    const d = {
        kind: k,
        side: SIDE[i]
    };
    if (k === 'vend') {
        d.order = SIDE[i] === 1 ? [2, 1, 0] : [0, 1, 2];
        d.cans = [];
        for (let q = 0; q < 3 * 3 * 6; q++) d.cans.push(ri(0, CAN.length - 1), rnd() < 0.2 ? 1 : 0);
    } else if (k === 'crates') {
        d.cols = SIDE[i] === 1 ? ['#c02b2f', '#e3b62a'] : ['#e3b62a', '#c02b2f'];
    } else if (k === 'van') {
        d.body = SIDE[i] === 1 ? ['#252d4f', '#343f6c', '#141a30'] : ['#dfe3e6', '#f4f6f7', '#9ea6ad'];
        d.face = SIDE[i] === 1 ? 1 : -1;
    } else if (k === 'street') {
        d.specks = [];
        for (let q = 0; q < 2600; q++) d.specks.push(rr(0, s.w), rr(0, s.h), rr(0.8, 2.6), rnd());
    } else if (k === 'planter') {
        d.tufts = [];
        for (let q = 0; q < 16; q++) d.tufts.push(rr(8, s.w - 8), rr(5, 13), rr(-0.4, 0.4));
    }
    return d;
});



const PUDDLES = [];
for (const [x, hw, dy] of [
        [560, 170, 40],
        [1060, 120, 120],
        [1330, 210, 56],
        [1900, 150, 170],
        [2200, 260, 60],
        [700, 140, 210]
    ]) {
    PUDDLES.push(x, hw, dy);
    if (x !== MID) PUDDLES.push(W - x, hw, dy);
}


const TOPS = [];
for (let i = 0; i < SLABS.length; i++) {
    const s = SLABS[i];
    TOPS.push([s.x, s.x + s.w, s.y]);
}

const TOP_W = TOPS.map((t) => t[1] - t[0]);
const TOP_SUM = TOP_W.reduce((a, b) => a + b, 0);
const TOP_CDF = []; {
    let acc = 0;
    for (const w of TOP_W) {
        acc += w;
        TOP_CDF.push(acc / TOP_SUM);
    }
}



function surfaceBelow(x, y) {
    let best = H + 200;
    for (const s of SLABS)
        if (x >= s.x && x <= s.x + s.w && s.y > y + 1 && s.y < best) best = s.y;
    return best;
}
const DRIPS = [];

function dripsAlong(x0, x1, y, n) {
    for (let q = 0; q < n; q++) {
        const x = x0 + (x1 - x0) * (q + 0.2 + rnd() * 0.6) / n;
        DRIPS.push(x, y, surfaceBelow(x, y), rr(0.9, 2.1), rnd());
    }
}
for (let i = 0; i < SLABS.length; i++) {
    const k = KIND[i],
        s = SLABS[i];
    if (k === 'canopy') dripsAlong(s.x + 10, s.x + s.w - 10, s.y + s.h + 34, 6);
    else if (k === 'sign') dripsAlong(s.x + 16, s.x + s.w - 16, s.y + s.h, 3);
    else if (k === 'deck') dripsAlong(s.x + 20, s.x + s.w - 20, s.y + s.h + 46, 12);
    else if (k === 'landing') dripsAlong(s.x + 10, s.x + s.w - 10, s.y + s.h + 12, 3);
}


function rainTable(n, sMin, sMax, lMin, lMax) {
    const out = [];
    for (let q = 0; q < n; q++) out.push(rnd(), rnd(), rr(sMin, sMax), rr(lMin, lMax));
    return out;
}
const RAIN_TILE_W = 1300,
    RAIN_TILE_H = 1100;
const RAIN_FAR = rainTable(90, 1500, 1900, 26, 44);
const RAIN_MID = rainTable(46, 1900, 2300, 46, 70);
const RAIN_NEAR = rainTable(16, 2400, 2800, 90, 140);
const WIND = 0.16;


const MIST = [];
for (let q = 0; q < 14; q++) {
    const col = [
        [255, 90, 170],
        [80, 200, 255],
        [170, 120, 255],
        [255, 170, 90]
    ][q % 4];
    MIST.push([rr(900, 2150), rr(40, 110), rr(500, 1100), rr(10, 26), rnd(), rr(0.035, 0.07), col]);
}


const STEAM = [];
for (let q = 0; q < 12; q++) STEAM.push(rr(-110, 110), rr(0.28, 0.5), rnd(), rr(26, 52));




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
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function vgrad(c, y0, y1, stops) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    for (const [k, col] of stops) g.addColorStop(k, col);
    return g;
}

function hgrad(c, x0, x1, stops) {
    const g = c.createLinearGradient(x0, 0, x1, 0);
    for (const [k, col] of stops) g.addColorStop(k, col);
    return g;
}


function lip(c, x, y, w) {
    let best = null,
        bd = Infinity;
    for (const L of LIGHTS) {
        const cx = Math.max(x, Math.min(L.x, x + w));
        const d = Math.hypot(cx - L.x, y - L.y) / L.r;
        if (d < bd) {
            bd = d;
            best = L;
        }
    }
    if (best && bd < 1.2) {
        const a = Math.max(0, 1 - bd) * 0.55 + 0.1;
        c.fillStyle = rgba(best.c, a.toFixed(3));
        c.fillRect(x, y + 2, w, 5);
    }
    c.fillStyle = PAL.lipGlow;
    c.fillRect(x, y - 1, w, 4);
    c.fillStyle = PAL.lip;
    c.fillRect(x, y, w, 2);

    c.fillStyle = 'rgba(230,242,255,0.55)';
    for (let q = 0; q < w / 22; q++) {
        const bx = x + 6 + hash(((x * 13 + q * 97) | 0)) * (w - 12);
        c.beginPath();
        c.arc(bx, y + 4 + hash(((x + q * 31) | 0)) * 5, 1.2 + hash(q * 7 + (x | 0)) * 1.4, 0, TAU);
        c.fill();
    }
}



function lightUp(c, x, y, w, h, k = 1, skipId = -999) {
    c.save();
    c.globalCompositeOperation = 'source-atop';
    for (const L of LIGHTS) {
        if (L.id === skipId) continue;
        const nx = Math.max(x, Math.min(L.x, x + w)),
            ny = Math.max(y, Math.min(L.y, y + h));
        if (Math.hypot(nx - L.x, ny - L.y) > L.r) continue;
        const g = c.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
        g.addColorStop(0, rgba(L.c, (L.k * k).toFixed(3)));
        g.addColorStop(0.45, rgba(L.c, (L.k * k * 0.35).toFixed(3)));
        g.addColorStop(1, rgba(L.c, 0));
        c.fillStyle = g;
        c.fillRect(x, y, w, h);
    }
    c.restore();
}


function sheen(c, x, y, w, h, a) {
    c.fillStyle = hgrad(c, x, x + w, [
        [0, 'rgba(255,255,255,0)'],
        [0.5, `rgba(235,245,255,${a})`],
        [1, 'rgba(255,255,255,0)']
    ]);
    c.fillRect(x, y, w, h);
}


function neonText(c, text, x, y, size, col, weight = 800, font = JP) {
    c.font = `${weight} ${size}px ${font}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.save();
    c.shadowColor = rgba(col, 1);
    c.shadowBlur = size * 0.6;
    c.fillStyle = rgba(col, 0.9);
    c.fillText(text, x, y);
    c.shadowBlur = size * 0.25;
    c.fillText(text, x, y);
    c.restore();
    c.fillStyle = rgba([Math.min(255, col[0] + 150), Math.min(255, col[1] + 150), Math.min(255, col[2] + 150)], 0.95);
    c.font = `${weight} ${size * 0.96}px ${font}`;
    c.fillText(text, x, y);
}




function paintStreet(c, s, d) {

    c.fillStyle = vgrad(c, s.y, s.y + s.h, [
        [0, '#1a1c27'],
        [0.1, PAL.asphaltLit],
        [0.5, PAL.asphalt],
        [1, PAL.asphaltDark]
    ]);
    c.fillRect(s.x, s.y, s.w, s.h);

    for (let q = 0; q < d.specks.length; q += 4) {
        const v = d.specks[q + 3];
        c.fillStyle = v < 0.5 ? 'rgba(0,0,0,0.35)' : 'rgba(150,160,190,0.07)';
        const r = d.specks[q + 2];
        c.fillRect(s.x + d.specks[q], s.y + 8 + d.specks[q + 1] * 0.97, r, r * 0.55);
    }

    c.fillStyle = vgrad(c, s.y, s.y + 22, [
        [0, '#3c404c'],
        [1, '#191b24']
    ]);
    c.fillRect(s.x, s.y, s.w, 22);
    c.fillStyle = 'rgba(0,0,0,0.5)';
    for (let x = s.x + 90; x < s.x + s.w; x += 180) c.fillRect(x, s.y + 2, 2, 20);


    c.fillStyle = 'rgba(215,215,205,0.16)';
    for (let x = s.x + 60; x < s.x + s.w - 100; x += 300) {
        if (x > 1760 && x < 2640) continue;
        c.fillRect(x, s.y + 168, 170, 9);
    }
    c.fillStyle = 'rgba(225,225,215,0.08)';
    for (let q = 0, y = s.y + 40; q < 6; q++) {
        const hh = 8 + q * 5;
        c.fillRect(1800 - q * 14, y, 800 + q * 28, hh);
        y += hh + 12 + q * 5;
    }

    for (let q = 0; q < PUDDLES.length; q += 3) {
        const cx = PUDDLES[q],
            hw = PUDDLES[q + 1],
            cy = s.y + 22 + PUDDLES[q + 2];
        c.save();
        c.translate(cx, cy);
        c.scale(hw, hw * 0.16);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, 'rgba(3,4,8,0.85)');
        g.addColorStop(0.75, 'rgba(3,4,8,0.6)');
        g.addColorStop(1, 'rgba(3,4,8,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, 1, 0, TAU);
        c.fill();
        c.restore();
    }

    for (const mx of [1080, W - 1080]) {
        c.save();
        c.translate(mx, s.y + 232);
        c.scale(1, 0.28);
        c.fillStyle = '#16171d';
        c.beginPath();
        c.arc(0, 0, 70, 0, TAU);
        c.fill();
        c.strokeStyle = 'rgba(120,125,140,0.35)';
        c.lineWidth = 5;
        c.stroke();
        c.strokeStyle = 'rgba(120,125,140,0.18)';
        c.lineWidth = 3;
        for (let r = 20; r < 64; r += 14) {
            c.beginPath();
            c.arc(0, 0, r, 0, TAU);
            c.stroke();
        }
        c.restore();
    }
    for (const gx of [420, W - 420 - 120]) {
        c.fillStyle = '#07080b';
        c.fillRect(gx, s.y + 26, 120, 18);
        c.fillStyle = 'rgba(110,115,130,0.4)';
        for (let x = gx + 6; x < gx + 118; x += 10) c.fillRect(x, s.y + 27, 3, 16);
    }

    c.fillStyle = hgrad(c, s.x, s.x + 80, [
        [0, 'rgba(0,0,0,0.85)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    c.fillRect(s.x, s.y, 80, s.h);
    c.fillStyle = hgrad(c, s.x + s.w - 80, s.x + s.w, [
        [0, 'rgba(0,0,0,0)'],
        [1, 'rgba(0,0,0,0.85)']
    ]);
    c.fillRect(s.x + s.w - 80, s.y, 80, s.h);
    lightUp(c, s.x, s.y, s.w, 40, 0.7);
    lip(c, s.x, s.y, s.w);
}

function paintPlanter(c, s, d) {
    c.fillStyle = vgrad(c, s.y, s.y + s.h, [
        [0, PAL.concreteLit],
        [0.08, PAL.concrete],
        [1, PAL.concreteDark]
    ]);
    c.fillRect(s.x, s.y, s.w, s.h);

    for (let q = 0; q < 9; q++) {
        const x = s.x + 10 + hash(q * 17 + s.x) * (s.w - 20);
        c.fillStyle = 'rgba(0,0,0,0.18)';
        c.fillRect(x, s.y + 20, 3 + hash(q + 3) * 5, 80 + hash(q * 5) * 300);
    }
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.fillRect(s.x, s.y + 22, s.w, 4);
    c.fillRect(s.x + s.w * 0.5 - 1, s.y + 26, 2, s.h);
    sheen(c, s.x + (d.side ? 8 : s.w - 30), s.y + 30, 22, s.h - 30, 0.12);

    c.fillStyle = '#16120f';
    c.fillRect(s.x + 6, s.y + 2, s.w - 12, 8);
    c.strokeStyle = '#2d4a33';
    c.lineWidth = 2;
    c.beginPath();
    for (let q = 0; q < d.tufts.length; q += 3) {
        const x = s.x + d.tufts[q],
            h = d.tufts[q + 1],
            l = d.tufts[q + 2];
        c.moveTo(x, s.y + 6);
        c.lineTo(x + l * 10 - 3, s.y + 6 - h);
        c.moveTo(x, s.y + 6);
        c.lineTo(x + l * 10 + 4, s.y + 6 - h * 0.8);
    }
    c.stroke();
    lightUp(c, s.x, s.y, s.w, s.h, 1);
    lip(c, s.x, s.y, s.w);
}

function paintVend(c, s, d) {
    const mw = s.w / 3;
    for (let m = 0; m < 3; m++) {
        const x = s.x + m * mw,
            y = s.y,
            h = s.h;
        const [body, bodyLit, bodyDark] = VEND_BODY[d.order[m]];

        c.fillStyle = hgrad(c, x, x + mw, [
            [0, bodyDark],
            [0.08, body],
            [0.5, bodyLit],
            [0.92, body],
            [1, bodyDark]
        ]);
        rrect(c, x + 2, y, mw - 4, h, 6);
        c.fill();
        c.fillStyle = 'rgba(0,0,0,0.55)';
        c.fillRect(x + 2, y, mw - 4, 10);

        const wx = x + 12,
            wy = y + 22,
            ww = mw - 24,
            wh = 150;
        c.fillStyle = vgrad(c, wy, wy + wh, [
            [0, '#f2fbff'],
            [1, '#bcd4e6']
        ]);
        rrect(c, wx, wy, ww, wh, 4);
        c.fill();
        for (let r = 0; r < 3; r++) {
            const sy = wy + 8 + r * 48;
            for (let q = 0; q < 6; q++) {
                const idx = ((m * 3 + r) * 6 + q) * 2;
                const col = CAN[d.cans[idx]];
                const cx = wx + 7 + q * (ww - 14) / 6;
                const cw = (ww - 14) / 6 - 5;
                c.fillStyle = col;
                rrect(c, cx, sy + (d.cans[idx + 1] ? 6 : 0), cw, d.cans[idx + 1] ? 26 : 32, 3);
                c.fill();
                c.fillStyle = 'rgba(255,255,255,0.55)';
                c.fillRect(cx + 2, sy + 3 + (d.cans[idx + 1] ? 6 : 0), 2, 20);

                c.fillStyle = '#123';
                c.fillRect(cx, sy + 36, cw, 7);
                c.fillStyle = '#48ff8a';
                c.fillRect(cx + 2, sy + 38, cw - 4, 3);
            }
            c.fillStyle = 'rgba(40,60,80,0.35)';
            c.fillRect(wx, sy + 44, ww, 2);
        }
        c.fillStyle = 'rgba(255,255,255,0.35)';
        c.beginPath();
        c.moveTo(wx + ww * 0.55, wy);
        c.lineTo(wx + ww * 0.75, wy);
        c.lineTo(wx + ww * 0.35, wy + wh);
        c.lineTo(wx + ww * 0.15, wy + wh);
        c.closePath();
        c.fill();

        c.fillStyle = 'rgba(15,18,24,0.85)';
        rrect(c, x + mw - 44, y + 184, 30, 70, 4);
        c.fill();
        c.fillStyle = '#ffcc55';
        c.fillRect(x + mw - 36, y + 196, 14, 3);
        c.fillStyle = '#6ff';
        c.fillRect(x + mw - 38, y + 214, 18, 6);
        c.fillStyle = 'rgba(12,14,18,0.9)';
        rrect(c, x + 14, y + 272, mw - 28, 46, 5);
        c.fill();
        c.fillStyle = 'rgba(210,235,255,0.55)';
        c.fillRect(x + 18, y + 274, mw - 36, 3);
        c.fillStyle = 'rgba(0,0,0,0.5)';
        c.fillRect(x + 2, y + h - 22, mw - 4, 22);
    }

    c.fillStyle = 'rgba(0,0,0,0.7)';
    for (let m = 1; m < 3; m++) c.fillRect(s.x + m * mw - 2, s.y, 4, s.h);
    lightUp(c, s.x, s.y, s.w, s.h, 0.8);
    lip(c, s.x, s.y, s.w);
}

function paintCrates(c, s, d) {
    const ch = s.h / 2;
    for (let q = 0; q < 2; q++) {
        const y = s.y + q * ch,
            col = d.cols[q];
        c.fillStyle = col;
        rrect(c, s.x + 2, y + 1, s.w - 4, ch - 2, 6);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,0.18)';
        c.fillRect(s.x + 4, y + 3, s.w - 8, 5);
        c.fillStyle = 'rgba(0,0,0,0.45)';
        c.fillRect(s.x + 4, y + ch - 10, s.w - 8, 6);

        c.fillStyle = 'rgba(10,6,4,0.62)';
        for (let r = 0; r < 3; r++)
            for (let k = 0; k < 5; k++) {
                rrect(c, s.x + 12 + k * (s.w - 24) / 5, y + 16 + r * 18, (s.w - 24) / 5 - 7, 10, 3);
                c.fill();
            }
        rrect(c, s.x + s.w * 0.5 - 22, y + 16, 44, 12, 6);
        c.fill();
        sheen(c, s.x + 16, y + 6, 14, ch - 14, 0.18);
    }
    lightUp(c, s.x, s.y, s.w, s.h, 0.9);
    lip(c, s.x, s.y, s.w);
}

function paintCanopy(c, s, d) {

    c.fillStyle = vgrad(c, s.y, s.y + s.h, [
        [0, '#5a7a88'],
        [1, '#243640']
    ]);
    c.fillRect(s.x, s.y, s.w, s.h);
    c.fillStyle = 'rgba(255,255,255,0.1)';
    for (let x = s.x + 6; x < s.x + s.w; x += 16) c.fillRect(x, s.y + 3, 6, s.h - 6);
    c.fillStyle = PAL.metalDark;
    c.fillRect(s.x, s.y + s.h - 5, s.w, 5);
    const vy = s.y + s.h;
    c.fillStyle = '#123f4d';
    c.beginPath();
    c.moveTo(s.x, vy);
    c.lineTo(s.x + s.w, vy);
    c.lineTo(s.x + s.w, vy + 22);
    const n = 10,
        sw = s.w / n;
    for (let q = n - 1; q >= 0; q--) c.quadraticCurveTo(s.x + q * sw + sw * 0.5, vy + 40, s.x + q * sw, vy + 22);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.8)';
    c.font = `700 15px ${JP}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(d.side ? 'たばこ・ドリンク' : 'ドリンク・DRINKS', s.x + s.w * 0.5, vy + 12);
    lightUp(c, s.x, s.y, s.w, s.h + 40, 1);
    lip(c, s.x, s.y, s.w);
}

function paintSign(c, s, i) {
    const [text, sub, col] = SIGNS[i];

    c.fillStyle = vgrad(c, s.y, s.y + s.h, [
        [0, PAL.metalLit],
        [1, PAL.metalDark]
    ]);
    rrect(c, s.x, s.y, s.w, s.h, 5);
    c.fill();

    const fx = s.x + 6,
        fy = s.y + 6,
        fw = s.w - 12,
        fh = s.h - 10;
    c.fillStyle = vgrad(c, fy, fy + fh, [
        [0, rgba(col.map((v) => v * 0.35 | 0), 1)],
        [1, rgba(col.map((v) => v * 0.18 | 0), 1)]
    ]);
    c.fillRect(fx, fy, fw, fh);
    const latin = /^[A-Z0-9 ]+$/.test(text);
    neonText(c, text, s.x + s.w * 0.5 - (sub ? 26 : 0), fy + fh * 0.52, latin ? 24 : 22, col, 900,
        latin ? '"Arial Black","Helvetica Neue",Arial,sans-serif' : JP);
    if (sub) {
        c.font = `700 9px ${/^[A-Z ]+$/.test(sub) ? 'Arial,sans-serif' : JP}`;
        c.fillStyle = 'rgba(255,255,255,0.75)';
        c.textAlign = 'center';
        c.fillText(sub, s.x + s.w - 44, fy + fh * 0.52);
    }

    c.fillStyle = 'rgba(0,0,0,0.6)';
    for (const bx of [s.x + 3, s.x + s.w - 5]) c.fillRect(bx, s.y + s.h * 0.5 - 1, 2, 2);
    lightUp(c, s.x, s.y, s.w, s.h, 0.5, i);
    lip(c, s.x, s.y, s.w);
}

function paintVan(c, s, d) {
    const f = d.face;
    const [body, bodyLit, bodyDark] = d.body;
    const x0 = s.x,
        x1 = s.x + s.w,
        y = s.y;
    const nose = f < 0 ? x0 : x1;
    const tail = f < 0 ? x1 : x0;
    const bodyBot = FLOOR - 26;

    c.fillStyle = vgrad(c, y, bodyBot, [
        [0, bodyLit],
        [0.35, body],
        [1, bodyDark]
    ]);
    c.beginPath();
    c.moveTo(tail, y + 4);
    c.lineTo(nose - f * 10, y);
    c.quadraticCurveTo(nose, y, nose + f * 2, y + 22);
    c.lineTo(nose + f * 4, bodyBot - 20);
    c.quadraticCurveTo(nose + f * 4, bodyBot, nose - f * 14, bodyBot);
    c.lineTo(tail + f * 6, bodyBot);
    c.lineTo(tail, bodyBot - 20);
    c.closePath();
    c.fill();

    const gx = f < 0 ? x0 + 6 : x1 - 86;
    c.fillStyle = vgrad(c, y + 12, y + 82, [
        [0, '#1a2233'],
        [1, '#07090f']
    ]);
    rrect(c, gx, y + 12, 80, 70, 8);
    c.fill();
    c.fillStyle = 'rgba(255,90,180,0.28)';
    c.fillRect(gx + 10, y + 16, 8, 60);
    c.fillStyle = 'rgba(90,220,255,0.22)';
    c.fillRect(gx + 44, y + 16, 5, 60);

    c.fillStyle = 'rgba(0,0,0,0.35)';
    const dx = f < 0 ? x0 + 96 : x1 - 100;
    c.fillRect(dx, y + 8, 4, bodyBot - y - 16);
    c.fillRect(f < 0 ? x0 + 210 : x1 - 214, y + 8, 3, bodyBot - y - 16);

    c.fillStyle = f < 0 ? '#d23a4f' : '#ffcf5a';
    c.fillRect(f < 0 ? x0 + 110 : x0 + 20, y + 94, 226, 10);
    c.fillStyle = f < 0 ? '#243a8a' : '#e9edf5';
    c.font = `900 26px ${JP}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(f < 0 ? 'ネオン便' : '夜鳥タクシー', f < 0 ? x0 + 225 : x0 + 135, y + 60);

    c.fillStyle = 'rgba(0,0,0,0.45)';
    c.fillRect(dx + (f < 0 ? 12 : -32), y + 102, 20, 5);
    c.fillStyle = PAL.metalDark;
    c.fillRect(nose + (f < 0 ? -14 : 4), y + 40, 10, 20);
    c.fillStyle = 'rgba(245,245,225,0.85)';
    rrect(c, nose + (f < 0 ? 4 : -22), bodyBot - 62, 18, 16, 4);
    c.fill();
    c.fillStyle = '#ff2a2a';
    rrect(c, tail + (f < 0 ? -12 : 2), y + 90, 10, 34, 3);
    c.fill();
    c.fillStyle = '#222530';
    c.fillRect(Math.min(nose, tail) - 2, bodyBot - 14, s.w + 4, 14);
    c.fillStyle = '#f2d23a';
    c.fillRect(nose + (f < 0 ? 8 : -58), bodyBot - 40, 50, 22);
    c.fillStyle = '#1b3a1b';
    c.font = `700 11px ${JP}`;
    c.fillText('み 12-34', nose + (f < 0 ? 33 : -33), bodyBot - 29);

    for (const wx of [x0 + 70, x1 - 70]) {
        c.fillStyle = '#050508';
        c.beginPath();
        c.arc(wx, FLOOR - 34, 38, Math.PI, TAU);
        c.fill();
        c.fillStyle = '#0d0e12';
        c.beginPath();
        c.arc(wx, FLOOR - 34, 34, 0, TAU);
        c.fill();
        c.fillStyle = '#6c7280';
        c.beginPath();
        c.arc(wx, FLOOR - 34, 16, 0, TAU);
        c.fill();
        c.fillStyle = '#2a2d36';
        c.beginPath();
        c.arc(wx, FLOOR - 34, 7, 0, TAU);
        c.fill();
    }

    sheen(c, x0 + 40, y + 6, 60, 80, 0.14);
    sheen(c, x0 + s.w * 0.6, y + 6, 30, 110, 0.1);
    c.fillStyle = 'rgba(235,245,255,0.35)';
    for (let q = 0; q < 70; q++) {
        const bx = x0 + 10 + hash(q * 31 + x0) * (s.w - 20),
            by = y + 8 + hash(q * 17 + 5) * 120;
        c.fillRect(bx, by, 1.6, 2.4);
    }
    lightUp(c, x0, y, s.w, s.h, 0.9);
    lip(c, x0 + 6, y, s.w - 12);
}

function paintStair(c, s, d) {

    c.fillStyle = vgrad(c, s.y, s.y + s.h, [
        [0, PAL.concreteLit],
        [0.1, PAL.concrete],
        [1, PAL.concreteDark]
    ]);
    c.fillRect(s.x, s.y, s.w, s.h);
    c.fillStyle = 'rgba(0,0,0,0.3)';
    for (let y = s.y + 36; y < s.y + s.h; y += 36) c.fillRect(s.x, y, s.w, 3);
    c.fillStyle = 'rgba(230,200,80,0.35)';
    for (let y = s.y + 30; y < s.y + s.h; y += 36) c.fillRect(s.x + 6, y, s.w - 12, 4);

    c.fillStyle = '#e8e8e2';
    rrect(c, s.x + 22, s.y + 64, s.w - 44, 34, 3);
    c.fill();
    c.fillStyle = '#1f3d8a';
    c.font = `800 13px ${JP}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('ネオン横丁歩道橋', s.x + s.w * 0.5, s.y + 81);
    sheen(c, s.x + (d.side ? 10 : s.w - 34), s.y + 8, 24, s.h - 8, 0.1);
    lightUp(c, s.x, s.y, s.w, s.h, 1);
    lip(c, s.x, s.y, s.w);
}

function paintSteelDeck(c, s, girder) {

    c.fillStyle = vgrad(c, s.y, s.y + s.h, [
        [0, PAL.steelLit],
        [0.4, PAL.steel],
        [1, PAL.steelDark]
    ]);
    c.fillRect(s.x, s.y, s.w, s.h);
    c.fillStyle = 'rgba(0,0,0,0.28)';
    for (let x = s.x + 20; x < s.x + s.w; x += 40) c.fillRect(x, s.y + 6, 2, s.h - 10);
    c.fillStyle = 'rgba(210,255,240,0.18)';
    for (let x = s.x + 10; x < s.x + s.w; x += 40) c.fillRect(x, s.y + 15, 3, 3);
    if (girder) {
        c.fillStyle = vgrad(c, s.y + s.h, s.y + s.h + girder, [
            [0, PAL.steelDark],
            [1, '#0b201d']
        ]);
        c.fillRect(s.x + 10, s.y + s.h, s.w - 20, girder);
        c.fillStyle = 'rgba(0,0,0,0.35)';
        for (let x = s.x + 30; x < s.x + s.w - 20; x += 110) c.fillRect(x, s.y + s.h, 5, girder);

        c.fillStyle = 'rgba(120,70,40,0.25)';
        for (let q = 0; q < s.w / 60; q++) c.fillRect(s.x + 20 + hash(q * 13 + s.x) * (s.w - 40), s.y + s.h, 2, 6 + hash(q) * girder);
    }
}

function paintLanding(c, s, d) {
    paintSteelDeck(c, s, 12);
    lightUp(c, s.x, s.y, s.w, s.h + 12, 1);
    lip(c, s.x, s.y, s.w);
}

function paintDeck(c, s) {
    paintSteelDeck(c, s, 46);

    c.fillStyle = '#e9ece6';
    rrect(c, MID - 140, s.y + s.h + 8, 280, 30, 3);
    c.fill();
    c.fillStyle = '#1b4a8f';
    c.font = `800 18px ${JP}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('ネオン横丁歩道橋', MID, s.y + s.h + 23);
    lightUp(c, s.x, s.y, s.w, s.h + 46, 1);
    lip(c, s.x, s.y, s.w);
}

function paintCart(c, s) {
    const x0 = s.x,
        x1 = s.x + s.w;

    c.fillStyle = vgrad(c, s.y, s.y + 20, [
        [0, '#5a3a24'],
        [1, '#2a170c']
    ]);
    c.fillRect(x0 - 4, s.y, s.w + 8, 20);

    const ny = s.y + 20;
    for (let q = 0; q < 5; q++) {
        const px = x0 + 14 + q * (s.w - 28) / 5;
        const pw = (s.w - 28) / 5 - 4;
        c.fillStyle = vgrad(c, ny, ny + 58, [
            [0, '#262c5c'],
            [1, '#161a3c']
        ]);
        c.fillRect(px, ny, pw, 58);
    }
    c.fillStyle = '#f4efe2';
    c.font = `900 30px ${JP}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const word = 'ラーメン';
    for (let q = 0; q < 4; q++) c.fillText(word[q], x0 + 14 + (q + 0.5 + 0.5) * (s.w - 28) / 5, ny + 30);

    c.fillStyle = vgrad(c, ny + 58, ny + 100, [
        [0, '#ffb467'],
        [1, '#b0521e']
    ]);
    c.fillRect(x0 + 12, ny + 58, s.w - 24, 40);
    c.fillStyle = 'rgba(40,20,10,0.8)';
    for (let q = 0; q < 6; q++) {
        c.beginPath();
        c.arc(x0 + 50 + q * 52, ny + 90, 14, 0, Math.PI);
        c.fill();
    }
    c.fillStyle = '#6b4226';
    c.fillRect(x0 + 4, ny + 96, s.w - 8, 12);

    c.fillStyle = vgrad(c, ny + 108, FLOOR, [
        [0, '#4a2c18'],
        [1, '#1d0f06']
    ]);
    c.fillRect(x0 + 8, ny + 108, s.w - 16, FLOOR - ny - 108 - 10);
    c.fillStyle = 'rgba(0,0,0,0.35)';
    for (let x = x0 + 30; x < x1 - 20; x += 32) c.fillRect(x, ny + 110, 3, FLOOR - ny - 124);
    for (const wx of [x0 + 34, x1 - 34]) {
        c.strokeStyle = '#2a170c';
        c.lineWidth = 8;
        c.beginPath();
        c.arc(wx, FLOOR - 30, 28, 0, TAU);
        c.stroke();
        c.lineWidth = 3;
        c.beginPath();
        for (let q = 0; q < 6; q++) {
            const a = q * Math.PI / 3;
            c.moveTo(wx, FLOOR - 30);
            c.lineTo(wx + Math.cos(a) * 26, FLOOR - 30 + Math.sin(a) * 26);
        }
        c.stroke();
    }

    for (const lx of [x0 + 2, x1 - 2]) {
        c.fillStyle = '#ff3b2a';
        c.beginPath();
        c.ellipse(lx, s.y + 56, 18, 26, 0, 0, TAU);
        c.fill();
        c.fillStyle = 'rgba(255,220,160,0.6)';
        c.beginPath();
        c.ellipse(lx - 4, s.y + 50, 6, 14, 0, 0, TAU);
        c.fill();
        c.fillStyle = '#1a0a05';
        c.fillRect(lx - 10, s.y + 28, 20, 5);
        c.fillRect(lx - 10, s.y + 80, 20, 5);
    }
    lightUp(c, x0, s.y, s.w, s.h, 0.7);
    lip(c, x0 - 4, s.y, s.w + 8);
}

function paintBox(c, s) {

    c.fillStyle = PAL.metalDark;
    c.fillRect(s.x + 20, s.y + s.h - 30, 12, 30);
    c.fillRect(s.x + s.w - 32, s.y + s.h - 30, 12, 30);
    c.fillStyle = vgrad(c, s.y, s.y + s.h - 30, [
        [0, PAL.metalLit],
        [1, PAL.metalDark]
    ]);
    rrect(c, s.x, s.y, s.w, s.h - 30, 6);
    c.fill();
    const fx = s.x + 10,
        fy = s.y + 10,
        fw = s.w - 20,
        fh = s.h - 50;
    c.fillStyle = vgrad(c, fy, fy + fh, [
        [0, '#2a0f4f'],
        [0.55, '#b0287a'],
        [1, '#ff9a4a']
    ]);
    c.fillRect(fx, fy, fw, fh);
    c.fillStyle = 'rgba(255,240,200,0.9)';
    c.beginPath();
    c.arc(fx + fw * 0.7, fy + fh * 0.42, 22, 0, TAU);
    c.fill();
    c.fillStyle = '#12081f';
    for (let q = 0; q < 7; q++) {
        const bw = 14 + hash(q * 3) * 16,
            bh = 30 + hash(q * 7) * 50;
        c.fillRect(fx + q * fw / 7, fy + fh - bh, bw, bh);
    }
    neonText(c, '夜の街', fx + fw * 0.34, fy + 26, 24, [255, 255, 255], 900);
    c.fillStyle = 'rgba(255,255,255,0.22)';
    c.fillRect(fx + 6, fy + 4, 6, fh - 8);
    lightUp(c, s.x, s.y, s.w, s.h, 0.3, 23);
    lip(c, s.x, s.y, s.w);
}

function paintCap(c, s) {
    c.fillStyle = vgrad(c, s.y, s.y + s.h, [
        [0, PAL.metalLit],
        [1, PAL.metalDark]
    ]);
    rrect(c, s.x, s.y, s.w, s.h, 3);
    c.fill();
    lightUp(c, s.x, s.y, s.w, s.h, 1);
    lip(c, s.x, s.y, s.w);
}

function paintSlab(c, i) {
    const s = SLABS[i],
        d = DECO[i];

    c.fillStyle = PAL.drop;
    c.fillRect(s.x + 6, s.y + 8, s.w, s.h);
    switch (KIND[i]) {
        case 'street':
            paintStreet(c, s, d);
            break;
        case 'planter':
            paintPlanter(c, s, d);
            break;
        case 'vend':
            paintVend(c, s, d);
            break;
        case 'crates':
            paintCrates(c, s, d);
            break;
        case 'canopy':
            paintCanopy(c, s, d);
            break;
        case 'sign':
            paintSign(c, s, i);
            break;
        case 'van':
            paintVan(c, s, d);
            break;
        case 'stair':
            paintStair(c, s, d);
            break;
        case 'landing':
            paintLanding(c, s, d);
            break;
        case 'deck':
            paintDeck(c, s);
            break;
        case 'cart':
            paintCart(c, s);
            break;
        case 'box':
            paintBox(c, s);
            break;
        case 'cap':
            paintCap(c, s);
            break;
        default:
            break;
    }
}

const PAD = SLABS.map((s, i) => {
    const k = KIND[i];
    if (k === 'canopy') return [12, 12, 22, 52];
    if (k === 'deck') return [12, 12, 22, 60];
    if (k === 'landing') return [12, 12, 22, 30];
    if (k === 'cart') return [30, 12, 36, 24];
    return [12, 12, 22, 24];
});
const PAINTERS = SLABS.map((_, i) => (c) => paintSlab(c, i));






const WIRES = [];
for (let q = 0; q < 4; q++) {
    const y = 170 + q * 70;
    WIRES.push(-20, y + rr(-20, 20), W + 20, y + rr(-20, 20), rr(60, 140));
}

function paintScenery(c) {

    for (const px of [214, W - 214 - 34]) {
        c.fillStyle = hgrad(c, px, px + 34, [
            [0, '#23252c'],
            [0.5, '#4a4d58'],
            [1, '#1a1b20']
        ]);
        c.fillRect(px, 120, 34, 1900);
        c.fillStyle = '#2d3038';
        c.fillRect(px - 60, 190, 154, 10);
        c.fillRect(px - 44, 262, 122, 8);
        c.fillStyle = '#3a3e48';
        rrect(c, px + 34, 330, 46, 70, 6);
        c.fill();
        c.fillStyle = 'rgba(255,220,120,0.45)';
        c.fillRect(px + 6, 900, 22, 4);
        c.fillStyle = '#e8e2c8';
        c.fillRect(px + 4, 1040, 26, 90);
        c.fillStyle = '#1b3a8a';
        c.font = `700 12px ${JP}`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        for (let q = 0; q < 4; q++) c.fillText('横丁一丁' [q], px + 17, 1054 + q * 20);
    }
    c.strokeStyle = 'rgba(6,6,10,0.95)';
    c.lineWidth = 3;
    for (let q = 0; q < WIRES.length; q += 5) {
        c.beginPath();
        c.moveTo(WIRES[q], WIRES[q + 1]);
        c.quadraticCurveTo(W * 0.5, (WIRES[q + 1] + WIRES[q + 3]) * 0.5 + WIRES[q + 4] * 2, WIRES[q + 2], WIRES[q + 3]);
        c.stroke();
    }

    c.strokeStyle = 'rgba(20,22,28,0.95)';
    c.lineWidth = 2;
    c.beginPath();
    for (const key of Object.keys(SIGNS)) {
        const s = SLABS[+key];
        for (const hx of [s.x + 16, s.x + s.w - 16]) {
            c.moveTo(hx, s.y);
            c.lineTo(hx + (hx < MID ? 8 : -8), 330);
        }
    }
    c.stroke();

    for (let i = 0; i < SLABS.length; i++) {
        if (KIND[i] !== 'canopy') continue;
        const s = SLABS[i];
        for (const px of [s.x + 8, s.x + s.w - 16]) {
            c.fillStyle = hgrad(c, px, px + 8, [
                [0, '#1a1c22'],
                [0.5, '#555a66'],
                [1, '#1a1c22']
            ]);
            c.fillRect(px, s.y + s.h, 8, SPAWN_TOP - s.y - s.h);
        }
    }
}

function paintBridge(c) {

    const col = (x, y0, y1) => {
        c.fillStyle = hgrad(c, x, x + 26, [
            [0, PAL.steelDark],
            [0.45, PAL.steelLit],
            [1, PAL.steelDark]
        ]);
        c.fillRect(x, y0, 26, y1 - y0);
        c.fillStyle = 'rgba(0,0,0,0.35)';
        c.fillRect(x - 6, y1 - 12, 38, 12);
    };
    col(1800, 1690, FLOOR);
    col(W - 1800 - 26, 1690, FLOOR);
    col(1560, 1870, FLOOR);
    col(W - 1560 - 26, 1870, FLOOR);


    const flight = (xa, ya, xb, yb) => {
        c.strokeStyle = PAL.steel;
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(xa, ya);
        c.lineTo(xb, yb);
        c.stroke();
        c.strokeStyle = 'rgba(0,0,0,0.5)';
        c.lineWidth = 3;
        const n = 7;
        c.beginPath();
        for (let q = 1; q < n; q++) {
            const x = xa + (xb - xa) * q / n,
                y = ya + (yb - ya) * q / n;
            c.moveTo(x - 12, y - 4);
            c.lineTo(x + 12, y - 4);
        }
        c.stroke();
    };
    flight(1400, 2020, 1560, 1850);
    flight(W - 1400, 2020, W - 1560, 1850);
    flight(1600, 1840, 1780, 1670);
    flight(W - 1600, 1840, W - 1780, 1670);
    const rail = (x0, x1, y, h) => {
        c.strokeStyle = PAL.steelLit;
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(x0, y - h);
        c.lineTo(x1, y - h);
        c.stroke();
        c.lineWidth = 2;
        c.strokeStyle = 'rgba(74,154,140,0.55)';
        c.beginPath();
        c.moveTo(x0, y - h * 0.5);
        c.lineTo(x1, y - h * 0.5);
        c.stroke();
        c.strokeStyle = PAL.steel;
        c.lineWidth = 4;
        c.beginPath();
        for (let x = x0; x <= x1 + 1; x += 55) {
            c.moveTo(x, y);
            c.lineTo(x, y - h);
        }
        c.stroke();

        c.strokeStyle = 'rgba(210,240,255,0.35)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(x0, y - h - 2);
        c.lineTo(x1, y - h - 2);
        c.stroke();
    };
    rail(1765, 1945, 1660, 96);
    rail(2455, 2635, 1660, 96);
    rail(1545, 1755, 1840, 96);
    rail(W - 1755, W - 1545, 1840, 96);

    for (const v of VSIGNS) {
        c.fillStyle = PAL.metalDark;
        c.fillRect(v.x + 18, v.y + v.h - 20, 10, 20);
        c.fillRect(v.x + v.w - 28, v.y + v.h - 20, 10, 20);
        c.fillStyle = vgrad(c, v.y, v.y + v.h, [
            [0, PAL.metalLit],
            [1, PAL.metalDark]
        ]);
        rrect(c, v.x, v.y, v.w, v.h - 18, 6);
        c.fill();
        c.fillStyle = rgba(v.col.map((q) => q * 0.16 | 0), 1);
        c.fillRect(v.x + 10, v.y + 10, v.w - 20, v.h - 38);
        const n = v.text.length;
        const step = (v.h - 60) / n;
        for (let q = 0; q < n; q++) neonText(c, v.text[q], v.x + v.w * 0.5, v.y + 36 + step * (q + 0.5), Math.min(76, step * 0.82), v.col, 900);
    }
}




const PLATE_W = W + 400;
const PLATE_H = PLATE_W * 1928 / 3840;
const PLATE_LINE = 0.868 / 0.90;
const PLATE_Y = FLOOR - 8 - PLATE_LINE * PLATE_H;
const IMGS = {
    street: 'assets/maps/neon-street.webp',
    refl: 'assets/maps/neon-refl.webp',
    bloom: 'assets/maps/neon-bloom.webp'
};
const imgs = {};

function img(key) {
    let im = imgs[key];
    if (im === undefined) {
        im = imgs[key] = false;
        if (typeof Image !== 'undefined') {
            try {
                im = imgs[key] = new Image();
                im.decoding = 'async';
                im.src = IMGS[key];
            } catch (e) {
                imgs[key] = false;
            }
        }
    }
    return im && im.complete && im.naturalWidth > 0 ? im : null;
}

const PLATE_SIGNS = [
    [514, 255, 90, 780, [255, 70, 190], 0],
    [1270, 480, 108, 700, [60, 230, 255], 1],
    [1924, 681, 108, 648, [255, 170, 50], 2],
    [2944, 354, 111, 747, [170, 110, 255], 3],
    [3715, 495, 99, 726, [70, 255, 150], 4],
    [4450, 315, 96, 810, [255, 70, 70], 5],
];




function flicker(t, id) {
    const hum = 0.94 + 0.04 * Math.sin(t * 2.3 + id * 1.9) + 0.02 * Math.sin(t * 13.7 + id * 5.1);
    const bucket = Math.floor(t * 0.23 + id * 0.37);
    if (hash(bucket * 977 + id * 131) < 0.3) {
        const u = t * 0.23 + id * 0.37 - bucket;
        if (u < 0.12 && Math.sin(t * 61 + id) > 0.15) return 0.18;
    }
    return hum;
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

function skyGrad(ctx, c) {
    return grad(ctx, c, 'sky', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, H);
        lg.addColorStop(0, PAL.skyTop);
        lg.addColorStop(0.5, PAL.skyMid);
        lg.addColorStop(1, PAL.skyLow);
        return lg;
    });
}

function unitGlow(ctx, c) {
    return grad(ctx, c, 'glow', (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, 'rgba(255,255,255,0.9)');
        rg.addColorStop(0.35, 'rgba(255,255,255,0.3)');
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        return rg;
    });
}

function colGlow(ctx, c, col) {
    const key = col.gk || (col.gk = 'g' + col.join('_'));
    return grad(ctx, c, key, (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, rgba(col, 0.55));
        rg.addColorStop(0.4, rgba(col, 0.18));
        rg.addColorStop(1, rgba(col, 0));
        return rg;
    });
}

function streakGrad(ctx, c, col) {
    const key = col.sk || (col.sk = 's' + col.join('_'));
    return grad(ctx, c, key, (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, rgba(col, 0.6));
        lg.addColorStop(0.35, rgba(col, 0.22));
        lg.addColorStop(1, rgba(col, 0));
        return lg;
    });
}

function coneGrad(ctx, c, col) {
    const key = col.ck || (col.ck = 'c' + col.join('_'));
    return grad(ctx, c, key, (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, rgba(col, 0.22));
        lg.addColorStop(0.4, rgba(col, 0.07));
        lg.addColorStop(1, rgba(col, 0));
        return lg;
    });
}

function mistGrad(ctx, c, col) {
    const key = col.mk || (col.mk = 'm' + col.join('_'));
    return grad(ctx, c, key, (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, rgba(col, 1));
        rg.addColorStop(1, rgba(col, 0));
        return rg;
    });
}

function plateFoot(ctx, c) {
    return grad(ctx, c, 'foot', (g) => {
        const lg = g.createLinearGradient(0, FLOOR - 30, 0, PLATE_Y + PLATE_H + 60);
        lg.addColorStop(0, 'rgba(10,9,20,0)');
        lg.addColorStop(0.45, 'rgba(10,9,20,0.85)');
        lg.addColorStop(1, PAL.skyLow);
        return lg;
    });
}

function streetFade(ctx, c) {
    return grad(ctx, c, 'sfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(6,7,12,0.05)');
        lg.addColorStop(0.5, 'rgba(6,7,12,0.55)');
        lg.addColorStop(1, 'rgba(6,7,12,0.85)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1700, 700, MID, 1700, 3100);
        rg.addColorStop(0, 'rgba(0,0,8,0)');
        rg.addColorStop(1, 'rgba(0,0,8,0.5)');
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
const fract = (v) => v - Math.floor(v);

const TEAM_ORANGE = [255, 90, 54],
    TEAM_BLUE = [58, 160, 255];
const SPILL_VEND = [190, 225, 255],
    SPILL_CART = [255, 150, 70],
    SPILL_BOX = [240, 110, 230];


function rainLayer(ctx, game, t, table, width, alpha) {
    const v = viewOf(game);
    const tx0 = Math.floor((v.x0 - 200) / RAIN_TILE_W),
        tx1 = Math.floor((v.x1 + 200) / RAIN_TILE_W);
    const ty0 = Math.floor((v.y0 - 150) / RAIN_TILE_H),
        ty1 = Math.floor(v.y1 / RAIN_TILE_H);
    ctx.strokeStyle = PAL.rain + alpha + ')';
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let q = 0; q < table.length; q += 4) {
        const sp = table[q + 2],
            len = table[q + 3];
        const fy = fract(table[q + 1] + t * sp / RAIN_TILE_H);
        const fx = fract(table[q] + t * sp * WIND / RAIN_TILE_W);
        for (let ty = ty0; ty <= ty1; ty++) {
            const y = (ty + fy) * RAIN_TILE_H;
            if (y > FLOOR + 40) continue;
            for (let tx = tx0; tx <= tx1; tx++) {
                const x = (tx + fx) * RAIN_TILE_W;
                ctx.moveTo(x, y);
                ctx.lineTo(x - len * WIND, y - len);
            }
        }
    }
    ctx.stroke();
}


export default {
    name: N_('NEON ALLEY'),
    music: 'neon',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 470,
            y: SPAWN_TOP - 54 - 6
        },
        {
            x: W - 470,
            y: SPAWN_TOP - 54 - 6
        },
    ],


    stims: [{
        x: 1890,
        y: FLOOR
    }, {
        x: W - 1890,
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
        const owner = map && map.name;





        const px = (camX - MID) * 0.1,
            py = (camY - H * 0.5) * 0.02;
        const plate = img('street');
        ctx.fillStyle = PAL.skyLow;
        if (plate) {
            const yb = PLATE_Y + PLATE_H - 40;
            ctx.fillRect(-500, yb, 800, H + 300 - yb);
            ctx.fillRect(W - 300, yb, 800, H + 300 - yb);
            ctx.drawImage(plate, -200 + px, PLATE_Y + py, PLATE_W, PLATE_H);

            ctx.fillStyle = plateFoot(ctx, c);
            ctx.fillRect(-500, FLOOR - 30, W + 1000, PLATE_Y + PLATE_H - FLOOR + 90);

            const bloom = img('bloom');
            if (bloom) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.4 + 0.05 * Math.sin(t * 0.9);
                ctx.drawImage(bloom, -200 + px, PLATE_Y + py, PLATE_W, PLATE_H);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }

            for (const [x, y, w, h, col, id] of PLATE_SIGNS) {
                const sx = x + px,
                    sy = y + py;
                if (!inCull(game, sx - 200, sy - 200, w + 400, h + 400)) continue;
                const f = flicker(t, 40 + id);
                if (f < 0.5) {
                    ctx.fillStyle = 'rgba(6,6,14,0.72)';
                    ctx.fillRect(sx - 4, sy - 4, w + 8, h + 8);
                    continue;
                }
                ctx.globalCompositeOperation = 'lighter';
                ctx.save();
                ctx.translate(sx + w * 0.5, sy + h * 0.5);
                ctx.scale(w * 1.6, h * 0.75);
                ctx.globalAlpha = 0.28 * f;
                ctx.fillStyle = colGlow(ctx, c, col);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        } else {

            ctx.fillStyle = skyGrad(ctx, c);
            ctx.fillRect(-500, -300, W + 1000, H + 600);
            ctx.fillStyle = '#0c0d16';
            for (let q = 0; q < 22; q++) {
                const bx = q * 210 - 60,
                    bh = 700 + hash(q * 11) * 900;
                ctx.fillRect(bx, FLOOR - bh, 200, bh);
            }
        }


        rainLayer(ctx, game, t, RAIN_FAR, 1.2, 0.16);


        ctx.globalCompositeOperation = 'lighter';
        for (const m of MIST) {
            const [y, hh, len, sp, ph, a, col] = m;
            const span = W + len * 2;
            const u = fract(ph + t * sp / span);
            const x = -len + u * span;
            if (!inCull(game, x - len, y - hh, len * 2, hh * 2)) continue;
            ctx.save();
            ctx.translate(x, y + Math.sin(t * 0.2 + ph * 6) * 18);
            ctx.scale(len, hh);
            ctx.globalAlpha = a * Math.sin(Math.PI * u);
            ctx.fillStyle = mistGrad(ctx, c, col);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        bakedLayer(ctx, game, owner, 'scenery', 0, 100, W, FLOOR - 100, 0.5, paintScenery);
        bakedLayer(ctx, game, owner, 'bridge', 1380, 1300, W - 2760, FLOOR - 1300, 1, paintBridge);

        for (const v of VSIGNS) {
            const f = flicker(t, 100 + v.cap);
            if (!inCull(game, v.x - 300, v.y - 300, v.w + 600, v.h + 600)) continue;
            if (f < 0.5) {
                ctx.fillStyle = 'rgba(4,4,10,0.7)';
                ctx.fillRect(v.x + 8, v.y + 8, v.w - 16, v.h - 34);
            }
            ctx.globalCompositeOperation = 'lighter';
            ctx.save();
            ctx.translate(v.x + v.w * 0.5, v.y + v.h * 0.45);
            ctx.scale(v.w * 2.4, v.h * 1.1);
            ctx.globalAlpha = 0.55 * f;
            ctx.fillStyle = colGlow(ctx, c, v.col);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        ctx.globalCompositeOperation = 'lighter';
        for (const key in SIGNS) {
            const i = +key,
                s = SLABS[i],
                col = SIGNS[i][2];
            const sl = slideOf(map, i);
            const x = s.x + sl.ox,
                y = s.y + sl.oy;
            if (!inCull(game, x - 300, y - 200, s.w + 600, 900)) continue;
            const f = flicker(t, i);
            ctx.save();
            ctx.translate(x + s.w * 0.5, y + s.h * 0.5);
            ctx.scale(s.w * 1.3, 110);
            ctx.globalAlpha = 0.6 * f;
            ctx.fillStyle = colGlow(ctx, c, col);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();

            const yb = surfaceBelow(s.x + s.w * 0.5, s.y + s.h);
            const y0 = y + s.h,
                y1 = Math.min(yb, FLOOR);
            const hw0 = s.w * 0.45,
                hw1 = s.w * 0.5 + (y1 - y0) * 0.3;
            const cx = x + s.w * 0.5;
            ctx.save();
            ctx.translate(0, y0);
            ctx.scale(1, y1 - y0);
            ctx.globalAlpha = f;
            ctx.fillStyle = coneGrad(ctx, c, col);
            ctx.beginPath();
            ctx.moveTo(cx - hw0, 0);
            ctx.lineTo(cx + hw0, 0);
            ctx.lineTo(cx + hw1, 1);
            ctx.lineTo(cx - hw1, 1);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        for (let i = 0; i < SLABS.length; i++) {
            const k = KIND[i];
            if (k !== 'vend' && k !== 'cart' && k !== 'box') continue;
            const s = SLABS[i];
            const sl = slideOf(map, i);
            const col = k === 'vend' ? SPILL_VEND : k === 'cart' ? SPILL_CART : SPILL_BOX;
            const f = k === 'box' ? flicker(t, 23) : 1;
            const cx = s.x + sl.ox + s.w * 0.5,
                cy = s.y + sl.oy + (k === 'vend' ? 110 : s.h * 0.45);
            const rw = s.w * (k === 'vend' ? 0.85 : 1.1),
                rh = k === 'vend' ? 220 : 170;
            if (!inCull(game, cx - rw, cy - rh, rw * 2, rh * 2)) continue;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(rw, rh);
            ctx.globalAlpha = (k === 'vend' ? 0.45 : 0.6) * f;
            ctx.fillStyle = colGlow(ctx, c, col);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    },





    drawSlabs(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX, camY] = camOf(game);
        const c = cache(map);
        const owner = map && map.name;
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        const bake = (i) => {
            const S = SLABS[i],
                p = PAD[i];
            bakedLayer(ctx, game, owner, 's' + i, S.x - p[0], S.y - p[1], S.w + p[0] + p[2], S.h + p[1] + p[3], 1, PAINTERS[i]);
        };
        for (let i = 0; i < n; i++) {
            const s = slabs[i],
                p = PAD[i];
            const ox = s.ox || 0,
                oy = s.oy || 0;
            if (!inCull(game, s.x + ox - p[0], s.y + oy - p[1], s.w + p[0] + p[2], s.h + p[1] + p[3])) continue;
            if (ox || oy) {
                ctx.save();
                ctx.translate(ox, oy);
            }
            bake(i);
            if (ox || oy) ctx.restore();
        }


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        const v = viewOf(game);
        if (v.y1 > FLOOR && inCull(game, 300 + sox, FLOOR, W - 600, H - FLOOR)) {
            const x0 = Math.max(300 + sox, v.x0),
                x1 = Math.min(W - 300 + sox, v.x1);
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 6, x1 - x0, H - FLOOR - 6);
            ctx.clip();


            ctx.globalAlpha = 0.42;
            for (let i = 1; i < n; i++) {
                const S = SLABS[i];
                if (S.y + S.h < FLOOR - 2 || S.y >= FLOOR) continue;
                if (S.x + S.w < x0 - 40 || S.x > x1 + 40) continue;
                const sl = slideOf(map, i);
                ctx.save();
                ctx.translate(sl.ox + Math.sin(t * 1.1 + i) * 2, FLOOR * 2 + 6);
                ctx.scale(1, -1);
                bake(i);
                ctx.restore();
            }
            ctx.globalAlpha = 1;
            ctx.fillStyle = streetFade(ctx, c);
            ctx.fillRect(x0, FLOOR, x1 - x0, H - FLOOR);
            ctx.globalCompositeOperation = 'lighter';

            const refl = img('refl');
            if (refl) {
                const px = (camX - MID) * 0.1;
                const STRIPS = 30,
                    sh = (H - FLOOR) / STRIPS,
                    ih = refl.naturalHeight / STRIPS;
                for (let q = 0; q < STRIPS; q++) {
                    const y = FLOOR + q * sh;
                    const wob = Math.sin(t * 1.7 + q * 0.6) * (1.5 + q * 0.3) + Math.sin(t * 3.1 + q * 1.5) * 1.2;
                    ctx.globalAlpha = 0.62;
                    ctx.drawImage(refl, 0, q * ih, refl.naturalWidth, ih, -200 + px + wob, y, PLATE_W, sh + 0.5);
                }

                ctx.globalAlpha = 0.5;
                for (let q = 0; q < PUDDLES.length; q += 3) {
                    const cx = PUDDLES[q] + sox,
                        hw = PUDDLES[q + 1],
                        cy = FLOOR + 22 + PUDDLES[q + 2];
                    if (cx + hw < x0 || cx - hw > x1) continue;
                    const hh = hw * 0.16;
                    ctx.save();
                    ctx.beginPath();
                    ctx.ellipse(cx, cy, hw * 0.92, hh * 0.9, 0, 0, TAU);
                    ctx.clip();
                    const sy0 = (cy - hh - FLOOR) / (H - FLOOR) * refl.naturalHeight;
                    const sy1 = (cy + hh - FLOOR) / (H - FLOOR) * refl.naturalHeight;
                    const rx = (cx - hw - (-200 + px)) / PLATE_W * refl.naturalWidth;
                    const rw = hw * 2 / PLATE_W * refl.naturalWidth;
                    ctx.drawImage(refl, rx, Math.max(0, sy0), rw, Math.max(1, sy1 - sy0), cx - hw, cy - hh, hw * 2, hh * 2);
                    ctx.restore();
                }
            }

            for (const L of LIGHTS) {
                if (L.y < 1000 || L.k < 0.3) continue;
                if (L.x < x0 - 120 || L.x > x1 + 120) continue;
                const f = L.id >= 0 ? flicker(t, L.id) : 1;
                const hw = 26 + (FLOOR - L.y) * 0.06;
                const len = Math.min(H - FLOOR, 140 + (FLOOR - L.y) * 0.35);
                ctx.save();
                ctx.translate(L.x + Math.sin(t * 1.3 + L.x) * 3, FLOOR + 4);
                ctx.scale(hw, len);
                ctx.globalAlpha = Math.min(1, L.k * 1.5) * f;
                ctx.fillStyle = streakGrad(ctx, c, L.c);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.fillRect(-0.35, 0, 0.7, 1);
                ctx.restore();
            }

            const players = game && game.players;
            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 520 || p.x < x0 - r || p.x > x1 + r) continue;
                    const my = FLOOR + gap + r * 0.9;
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    const a = 0.85 * (1 - gap / 520);
                    ctx.save();
                    ctx.translate(p.x, Math.min(H - 20, my));
                    ctx.scale(r * 1.1, r * 1.5);
                    ctx.globalAlpha = a;
                    ctx.fillStyle = colGlow(ctx, c, col);
                    ctx.fillRect(-1, -1, 2, 2);
                    ctx.restore();
                }
            }
            const bullets = game && game.bullets;
            if (bullets && bullets.length) {
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = 'rgba(255,230,190,0.8)';
                ctx.beginPath();
                let any = false;
                for (let i = 0; i < bullets.length && i < 60; i++) {
                    const b = bullets[i];
                    if (!b || b.dead) continue;
                    const gap = FLOOR - b.y;
                    if (gap < 0 || gap > 280 || b.x < x0 || b.x > x1) continue;
                    const my = FLOOR + gap;
                    ctx.moveTo(b.x + 5, my);
                    ctx.ellipse(b.x, my, 5, 12, 0, 0, TAU);
                    any = true;
                }
                if (any) ctx.fill();
            }
            ctx.restore();
        }


        const SLOTS = 120;
        ctx.strokeStyle = 'rgba(210,228,255,0.5)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        const ripples = [];
        for (let q = 0; q < SLOTS; q++) {
            const per = 0.42 + hash(q * 71) * 0.4;
            const u = t / per + hash(q * 13);
            const cyc = Math.floor(u),
                age = u - cyc;
            const h1 = hash(cyc * 7919 + q * 104729);
            let k = 0;
            while (k < TOP_CDF.length - 1 && TOP_CDF[k] < h1) k++;
            const tp = TOPS[k];
            const x = tp[0] + 8 + hash(cyc * 31 + q) * (tp[1] - tp[0] - 16);
            const sl = slideOf(map, k);
            if (sl.ox) continue;
            const y = tp[2];
            if (!inCull(game, x - 20, y - 20, 40, 40)) continue;
            if (k === 0 && h1 < 0.55) {
                ripples.push(x, y + 10 + hash(q * 3 + cyc) * 250, age);
                continue;
            }
            if (age > 0.3) continue;
            const a = age / 0.3;
            const hgt = 10 * Math.sin(Math.PI * a);
            const sp = 3 + a * 10;
            ctx.moveTo(x - sp, y - hgt);
            ctx.lineTo(x - sp * 0.4, y - 1);
            ctx.moveTo(x + sp, y - hgt);
            ctx.lineTo(x + sp * 0.4, y - 1);
            ctx.moveTo(x, y - hgt * 1.4);
            ctx.lineTo(x, y - hgt * 1.4 + 3);
        }
        ctx.stroke();

        ctx.strokeStyle = 'rgba(190,215,255,0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let q = 0; q < ripples.length; q += 3) {
            const x = ripples[q],
                y = ripples[q + 1],
                age = ripples[q + 2];
            const r = 4 + age * 34 * (0.6 + (y - FLOOR) / 300);
            ctx.moveTo(x + r, y);
            ctx.ellipse(x, y, r, r * 0.22, 0, 0, TAU);
        }
        ctx.stroke();


        ctx.globalCompositeOperation = 'lighter';
        const glw = unitGlow(ctx, c);
        for (const key in SIGNS) {
            const i = +key,
                s = SLABS[i],
                col = SIGNS[i][2];
            const cx = s.x + s.w * 0.5 + slideOf(map, i).ox;
            const y = surfaceBelow(s.x + s.w * 0.5, s.y + s.h);
            if (y > FLOOR || !inCull(game, cx - 200, y - 30, 400, 60)) continue;
            const f = flicker(t, i);
            ctx.save();
            ctx.translate(cx, y + 2);
            ctx.scale(s.w * 0.5 + (y - s.y) * 0.3, 18);
            ctx.globalAlpha = 0.35 * f;
            ctx.fillStyle = colGlow(ctx, c, col);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();

            ctx.save();
            ctx.translate(cx, s.y + s.h * 0.5 + slideOf(map, i).oy);
            ctx.scale(s.w * 0.55, s.h * 0.9);
            ctx.globalAlpha = 0.35 * f;
            ctx.fillStyle = glw;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        const cs = slideOf(map, 22);
        if (inCull(game, MID - 260 + cs.ox, 1700, 520, 330)) {
            ctx.fillStyle = 'rgba(235,225,215,0.05)';
            for (let q = 0; q < STEAM.length; q += 4) {
                const u = fract(t * STEAM[q + 1] + STEAM[q + 2]);
                const x = MID + cs.ox + STEAM[q] + Math.sin(t * 0.8 + q) * 20 * u + u * 40;
                const y = 2016 - u * 280;
                const r = STEAM[q + 3] * (0.5 + u);
                ctx.globalAlpha = Math.sin(Math.PI * u);
                ctx.beginPath();
                ctx.arc(x, y, r, 0, TAU);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }
    },




    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);

        for (const key in SIGNS) {
            const i = +key;
            const f = flicker(t, i);
            if (f >= 0.5) continue;
            const s = SLABS[i],
                sl = slideOf(map, i);
            ctx.fillStyle = 'rgba(4,4,10,0.72)';
            ctx.fillRect(s.x + sl.ox + 6, s.y + sl.oy + 6, s.w - 12, s.h - 10);
        }

        rainLayer(ctx, game, t, RAIN_MID, 1.5, 0.13);
        rainLayer(ctx, game, t, RAIN_NEAR, 2.2, 0.08);

        ctx.fillStyle = 'rgba(210,230,255,0.7)';
        ctx.beginPath();
        for (let q = 0; q < DRIPS.length; q += 5) {
            const x = DRIPS[q],
                y0 = DRIPS[q + 1],
                y1 = DRIPS[q + 2],
                per = DRIPS[q + 3];
            const u = fract(t / per + DRIPS[q + 4]);
            const fallT = Math.sqrt(2 * (y1 - y0) / 2400);
            const tt = u * per;
            if (!inCull(game, x - 10, y0 - 10, 20, y1 - y0 + 20)) continue;
            if (tt < 0.35) {
                const r = 1.2 + tt * 5;
                ctx.moveTo(x + r, y0 + r);
                ctx.arc(x, y0 + r, r, 0, TAU);
            } else if (tt - 0.35 < fallT) {
                const ft = tt - 0.35;
                const y = y0 + 1200 * ft * ft;
                ctx.moveTo(x + 1.6, y);
                ctx.ellipse(x, y, 1.6, 5, 0, 0, TAU);
            } else if (tt - 0.35 - fallT < 0.15) {
                const a = (tt - 0.35 - fallT) / 0.15;
                ctx.moveTo(x - 2 - a * 8, y1 - 2 - a * 6);
                ctx.arc(x - 2 - a * 8, y1 - 2 - a * 6, 1.4, 0, TAU);
                ctx.moveTo(x + 2 + a * 8, y1 - 2 - a * 6);
                ctx.arc(x + 2 + a * 8, y1 - 2 - a * 6, 1.4, 0, TAU);
            }
        }
        ctx.fill();
        ctx.fillStyle = vignette(ctx, c);
        ctx.fillRect(0, 0, W, H);
        frame(ctx, W, H, PAL.edge);
    },
};
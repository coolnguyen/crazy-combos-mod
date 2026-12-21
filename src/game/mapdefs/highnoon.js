/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















































import {
    N_,
    t as tr,
    currentLang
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





const nz = (i, s) => hash(Math.imul(i | 0, 0x27d4eb2d) ^ Math.imul((s | 0) + 1, 0x165667b1));

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;
const HORIZON = 1960;
const BACK_BASE = 2112;







const PAL = {
    accent: '#e8a23c',
    slab: '#6e4a2e',
    slabShade: '#3a2414',

    sky0: '#2a6cbc',
    sky1: '#4f92d3',
    sky2: '#98c4e4',
    sky3: '#d9e7e4',
    sky4: '#f4e5c4',
    sky5: '#f1d9ab',

    ink: 'rgba(54,30,14,0.82)',
    inkSoft: 'rgba(54,30,14,0.42)',

    lip: '#fff4d8',
    lipGlow: 'rgba(255,238,196,0.65)',

    wood: '#80573a',
    woodLit: '#b2855a',
    woodDark: '#533521',
    woodDeep: '#2e1c10',
    bleach: '#b99d7a',
    bleachLit: '#dcc6a2',

    iron: '#46423f',
    ironLit: '#8f877e',
    ironDark: '#221f1e',
    tin: '#9aa3a6',
    tinLit: '#d5dcdc',
    tinDark: '#5d6567',

    dirt: '#d2a56c',
    dirtLit: '#ecc990',
    dirtDark: '#a77a45',
    rock: '#b76c46',
    rockLit: '#d68c60',
    rockDark: '#7e4229',
    rockDeep: '#4c2516',

    mortar: '#dbc6a4',
    stone: '#dccba9',
    stoneDark: '#a8946f',

    gold: '#e3b346',
    goldLit: '#fbe19a',
    goldDark: '#9a6e1c',

    straw: '#dcb657',
    strawLit: '#f4dc92',
    strawDark: '#a57f2c',

    haze: 'rgba(250,236,206,0.14)',
    far: '#cdb49a',
    farDark: '#a88f78',
    farRoof: '#b39277',

    edge: 'rgba(232,162,60,0.16)',
};


const BLD = {
    sheriff: {
        wall: '#b8905f',
        trim: '#56402c',
        trimLit: '#7d634a',
        board: '#efe2c2',
        letter: '#3b2a1c',
        shutter: '#5d7a52'
    },
    bank: {
        wall: '#a44b35',
        trim: '#dccaa6',
        trimLit: '#f3e6c6',
        board: '#2d4a3b',
        letter: '#e9c563',
        shutter: '#2d4a3b'
    },
    store: {
        wall: '#6f9b94',
        trim: '#efe3c6',
        trimLit: '#fff7e2',
        board: '#f1e6c9',
        letter: '#8a2a1e',
        shutter: '#c9a74f'
    },
    saloon: {
        wall: '#9c402e',
        trim: '#f0dfbd',
        trimLit: '#fff6de',
        board: '#3a2418',
        letter: '#e9c563',
        shutter: '#6b2a20'
    },
};


const SIGN = {
    sheriff: N_('SHERIFF'),
    bank: N_('BANK'),
    store: N_('GENERAL STORE'),
    saloon: N_('SALOON')
};
const WANTED = N_('WANTED');
const SIGN_FONT = 'Georgia, "Times New Roman", serif';













const SLABS = [];
const KIND = [];
const mirror = (s) => ({
    x: W - s.x - s.w,
    y: s.y,
    w: s.w,
    h: s.h
});

function pair(s, kind) {
    const i = SLABS.length;
    SLABS.push({
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h
    });
    KIND.push(kind);
    SLABS.push(mirror(s));
    KIND.push(kind);
    return i;
}

function single(s, kind) {
    SLABS.push({
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h
    });
    KIND.push(kind);
    return SLABS.length - 1;
}

const S_STREET = single({
    x: 180,
    y: FLOOR,
    w: W - 360,
    h: 300
}, 'street');
const S_BALC = pair({
    x: 180,
    y: 1840,
    w: 620,
    h: 24
}, 'balcony');
const S_ROOF_OUT = pair({
    x: 180,
    y: 1480,
    w: 440,
    h: 24
}, 'roof');
const S_FRONT_OUT = pair({
    x: 180,
    y: 1300,
    w: 200,
    h: 180
}, 'front');
const S_RAIN = pair({
    x: 620,
    y: 1660,
    w: 140,
    h: 180
}, 'barrel');
const S_CRATES = pair({
    x: 800,
    y: 2020,
    w: 160,
    h: 180
}, 'crates');
const S_POLE = pair({
    x: 820,
    y: 1480,
    w: 140,
    h: 24
}, 'pole');
const S_AWN = pair({
    x: 1000,
    y: 1840,
    w: 440,
    h: 24
}, 'awning');
const S_AWN_BARREL = pair({
    x: 1000,
    y: 1660,
    w: 140,
    h: 180
}, 'barrel');
const S_ROOF_IN = pair({
    x: 1160,
    y: 1480,
    w: 400,
    h: 24
}, 'roof');
const S_FRONT_IN = pair({
    x: 1340,
    y: 1300,
    w: 220,
    h: 180
}, 'front');
const S_TROUGH = pair({
    x: 1460,
    y: 2020,
    w: 160,
    h: 180
}, 'trough');
const S_TOWER_BARREL = pair({
    x: 1720,
    y: 1660,
    w: 160,
    h: 180
}, 'barrel');
const S_SPOUT = pair({
    x: 1700,
    y: 1300,
    w: 180,
    h: 24
}, 'spout');
const S_DECK = single({
    x: 1620,
    y: 1840,
    w: W - 3240,
    h: 24
}, 'deck');
const S_CATWALK = single({
    x: 1880,
    y: 1480,
    w: W - 3760,
    h: 24
}, 'catwalk');
const S_LID = single({
    x: 1920,
    y: 1120,
    w: W - 3840,
    h: 24
}, 'lid');

const SPAWN_TOP = 1840;


const BLD_OF = [];
const MARK = [];

function tag(i, left, right, arr) {
    arr[i] = left;
    arr[i + 1] = right;
}
for (const i of [S_BALC, S_ROOF_OUT, S_FRONT_OUT, S_RAIN]) tag(i, 'sheriff', 'saloon', BLD_OF);
for (const i of [S_AWN, S_AWN_BARREL, S_ROOF_IN, S_FRONT_IN]) tag(i, 'bank', 'store', BLD_OF);
tag(S_RAIN, 'water', 'xxx', MARK);
tag(S_AWN_BARREL, 'band', 'xxx2', MARK);
tag(S_TOWER_BARREL, 'water', 'water', MARK);
const SIDE = SLABS.map((s) => (s.x + s.w / 2 < MID - 1 ? 0 : s.x + s.w / 2 > MID + 1 ? 1 : -1));


const TANK_X0 = 1960,
    TANK_X1 = W - 1960,
    TANK_TOP = 1144,
    TANK_BOT = 1480;
const ROOF_APEX = 944;
const VANE_Y = 884;
const LEG_TOP = 1504;

const LEGS = [
    [1690, 1905, 30],
    [1985, 2045, 24],
    [W - 1985, W - 2045, 24],
    [W - 1690, W - 1905, 30]
];
const legX = (L, y) => L[0] + (L[1] - L[0]) * (FLOOR - y) / (FLOOR - LEG_TOP);
const POLE_X = [890, W - 890];

const DRIP_X = [SLABS[S_SPOUT].x + 12, SLABS[S_SPOUT + 1].x + SLABS[S_SPOUT + 1].w - 12];
const DRIP_Y = 1366;


const BUILDINGS = [{
        id: 'sheriff',
        slab: S_BALC,
        up: [180, 620],
        low: [180, 800],
        porch: [180, 800],
        posts: [192, 420, 788],
        ff: [180, 380],
        sign: 704
    },
    {
        id: 'bank',
        slab: S_AWN,
        up: [1160, 1560],
        low: [1000, 1560],
        porch: [1000, 1440],
        posts: [1012, 1428],
        ff: [1340, 1560],
        sign: 1380
    },
    {
        id: 'store',
        slab: S_AWN + 1,
        up: [W - 1560, W - 1160],
        low: [W - 1560, W - 1000],
        porch: [W - 1440, W - 1000],
        posts: [W - 1428, W - 1012],
        ff: [W - 1560, W - 1340],
        sign: W - 1380
    },
    {
        id: 'saloon',
        slab: S_BALC + 1,
        up: [W - 620, W - 180],
        low: [W - 800, W - 180],
        porch: [W - 800, W - 180],
        posts: [W - 788, W - 420, W - 192],
        ff: [W - 380, W - 180],
        sign: W - 704
    },
];

const SHADE = [
    [180, 800],
    [1000, 1440],
    [1620, W - 1620],
    [W - 1440, W - 1000],
    [W - 800, W - 180]
];
const BOARDWALK = [
    [180, 800],
    [1000, 1560],
    [W - 1560, W - 1000],
    [W - 800, W - 180]
];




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


function archRect(c, x, y, w, h) {
    const r = w / 2;
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x, y + r);
    c.arc(x + r, y + r, r, Math.PI, 0);
    c.lineTo(x + w, y + h);
    c.closePath();
}


function lip(c, x, y, w) {
    c.fillStyle = PAL.lipGlow;
    c.fillRect(x + 1, y - 1, w - 2, 2);
    c.fillStyle = PAL.lip;
    c.fillRect(x + 2, y, w - 4, 3);
}

function ink(c, lw) {
    c.strokeStyle = PAL.ink;
    c.lineWidth = lw || 2.5;
    c.lineJoin = 'round';
    c.stroke();
}

function vshade(c, x, y, w, h, a, b) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
}


function cylinder(c, x, y, w, h, k) {
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, `rgba(30,14,4,${0.5 * k})`);
    g.addColorStop(0.16, `rgba(30,14,4,${0.12 * k})`);
    g.addColorStop(0.36, `rgba(255,236,200,${0.2 * k})`);
    g.addColorStop(0.62, 'rgba(30,14,4,0)');
    g.addColorStop(1, `rgba(30,14,4,${0.55 * k})`);
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
}

function grain(c, x, y, w, h, salt, n, dark, light) {
    for (let q = 0; q < n; q++) {
        const gx = x + nz(q, salt) * w;
        const gy = y + nz(q, salt + 7) * h;
        const gl = 10 + nz(q, salt + 13) * 46;
        c.fillStyle = nz(q, salt + 19) < 0.62 ? dark : light;
        c.fillRect(gx, gy, Math.max(0, Math.min(gl, x + w - gx)), 1.3);
    }
}


function clapboard(c, x, y, w, h, col, salt) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
    const lap = 18;
    let k = 0;
    for (let by = y; by < y + h; by += lap, k++) {
        const bh = Math.min(lap, y + h - by);
        const tone = nz(k, salt) - 0.5;
        c.fillStyle = tone > 0 ? `rgba(255,240,210,${(0.14 * tone).toFixed(3)})` : `rgba(40,20,5,${(-0.2 * tone).toFixed(3)})`;
        c.fillRect(x, by, w, bh);
        c.fillStyle = 'rgba(255,246,226,0.17)';
        c.fillRect(x, by, w, 1.5);
        if (bh > 3) {
            c.fillStyle = 'rgba(46,24,8,0.3)';
            c.fillRect(x, by + bh - 2.5, w, 2.5);
        }
        for (let j = 0; j < 2; j++) {
            const jx = x + 24 + nz(k * 3 + j, salt + 5) * Math.max(1, w - 48);
            c.fillStyle = 'rgba(46,24,8,0.26)';
            c.fillRect(jx, by + 1, 1.5, Math.max(0, bh - 3));
        }
    }
    grain(c, x, y, w, h, salt + 31, Math.round(w * h / 700), 'rgba(50,28,10,0.10)', 'rgba(255,240,210,0.08)');

    vshade(c, x, y, w, h, 'rgba(255,248,230,0.10)', 'rgba(60,34,14,0.12)');
}

const BRICK = ['#a44b35', '#9a4431', '#ae553c', '#93402e', '#b35d42', '#8c3b29', '#a8503a'];

function bricks(c, x, y, w, h, salt) {
    c.fillStyle = PAL.mortar;
    c.fillRect(x, y, w, h);
    const bw = 32,
        bh = 14,
        gap = 3;
    let r = 0;
    for (let by = y + 1; by < y + h; by += bh + gap, r++) {
        const off = (r & 1) ? -(bw + gap) / 2 : 0;
        let k = 0;
        for (let bx = x + off; bx < x + w; bx += bw + gap, k++) {
            const x0 = Math.max(x, bx),
                x1 = Math.min(x + w, bx + bw);
            const hh = Math.min(bh, y + h - by);
            if (x1 <= x0 || hh <= 0) continue;
            c.fillStyle = BRICK[(nz(r * 131 + k, salt) * BRICK.length) | 0];
            c.fillRect(x0, by, x1 - x0, hh);
            c.fillStyle = 'rgba(255,220,190,0.16)';
            c.fillRect(x0, by, x1 - x0, 2);
            c.fillStyle = 'rgba(40,10,4,0.16)';
            c.fillRect(x0, by + hh - 2, x1 - x0, 2);
        }
    }
    vshade(c, x, y, w, h, 'rgba(255,240,220,0.06)', 'rgba(50,20,10,0.14)');
}

function wallFor(c, id, x, y, w, h, salt) {
    if (id === 'bank') bricks(c, x, y, w, h, salt);
    else clapboard(c, x, y, w, h, BLD[id].wall, salt);
}


function fitText(c, text, cx, cy, maxW, size, fill, outline, weight) {
    let s = size;
    c.font = `${weight || 900} ${s}px ${SIGN_FONT}`;
    const w0 = c.measureText(text).width || 1;
    if (w0 > maxW) {
        s = Math.max(8, s * maxW / w0);
        c.font = `${weight || 900} ${s.toFixed(1)}px ${SIGN_FONT}`;
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (outline) {
        c.lineWidth = Math.max(2, s * 0.16);
        c.strokeStyle = outline;
        c.lineJoin = 'round';
        c.strokeText(text, cx, cy);
    }
    c.fillStyle = fill;
    c.fillText(text, cx, cy);
    return s;
}


function signWords(c, text, cx, cy, maxW, maxH, size, fill, outline) {
    c.font = `900 ${size}px ${SIGN_FONT}`;
    const one = c.measureText(text).width || 1;
    const sp = text.indexOf(' ');
    if (one * 0.72 > maxW && sp > 0) {

        let best = sp,
            mid = text.length / 2;
        for (let q = sp; q >= 0; q = text.indexOf(' ', q + 1)) {
            if (Math.abs(q - mid) < Math.abs(best - mid)) best = q;
            if (q < 0) break;
        }
        const a = text.slice(0, best),
            b = text.slice(best + 1);
        const s2 = Math.min(size * 0.8, maxH * 0.42);
        fitText(c, a, cx, cy - s2 * 0.56, maxW, s2, fill, outline);
        fitText(c, b, cx, cy + s2 * 0.56, maxW, s2, fill, outline);
    } else {
        fitText(c, text, cx, cy, maxW, Math.min(size, maxH * 0.8), fill, outline);
    }
}

function starPath(c, cx, cy, r, points, inner) {
    c.beginPath();
    for (let k = 0; k < points * 2; k++) {
        const a = -Math.PI / 2 + k * Math.PI / points;
        const rad = (k & 1) ? r * inner : r;
        const px = cx + Math.cos(a) * rad,
            py = cy + Math.sin(a) * rad;
        if (k) c.lineTo(px, py);
        else c.moveTo(px, py);
    }
    c.closePath();
}


function badge(c, cx, cy, r) {
    c.fillStyle = 'rgba(40,20,8,0.3)';
    starPath(c, cx + 3, cy + 4, r, 6, 0.56);
    c.fill();
    starPath(c, cx, cy, r, 6, 0.56);
    c.fillStyle = PAL.gold;
    c.fill();
    const g = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    g.addColorStop(0, 'rgba(255,248,210,0.55)');
    g.addColorStop(0.5, 'rgba(255,248,210,0)');
    g.addColorStop(1, 'rgba(90,50,0,0.35)');
    c.fillStyle = g;
    c.fill();
    ink(c, 2);
    for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + k * TAU / 6;
        c.beginPath();
        c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.14, 0, TAU);
        c.fillStyle = PAL.goldLit;
        c.fill();
        ink(c, 1.5);
    }
    c.beginPath();
    c.arc(cx, cy, r * 0.34, 0, TAU);
    c.fillStyle = PAL.goldDark;
    c.fill();
    c.beginPath();
    c.arc(cx, cy, r * 0.26, 0, TAU);
    c.fillStyle = PAL.gold;
    c.fill();
}


function horseshoe(c, cx, cy, r, lw, col) {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineCap = 'butt';
    c.beginPath();
    c.arc(cx, cy, r, -Math.PI * 0.14, Math.PI * 1.14);
    c.stroke();
    c.lineCap = 'round';

    const ex = Math.cos(Math.PI * 0.14) * r,
        ey = -Math.sin(Math.PI * 0.14) * r;
    c.fillStyle = col;
    c.beginPath();
    c.arc(cx + ex, cy + ey, lw * 0.62, 0, TAU);
    c.arc(cx - ex, cy + ey, lw * 0.62, 0, TAU);
    c.fill();
}

function bulletHoles(c, x, y, w, h, n, salt) {
    for (let q = 0; q < n; q++) {
        const px = x + 8 + nz(q, salt) * (w - 16),
            py = y + 8 + nz(q, salt + 3) * (h - 16);
        c.fillStyle = 'rgba(255,236,200,0.5)';
        c.beginPath();
        c.arc(px + 0.8, py + 0.8, 3.6, 0, TAU);
        c.fill();
        c.fillStyle = '#1c120b';
        c.beginPath();
        c.arc(px, py, 2.6, 0, TAU);
        c.fill();
    }
}




function glassFill(c, x, y, w, h) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#b3d2e0');
    g.addColorStop(0.32, '#5b7f93');
    g.addColorStop(1, '#1d2b35');
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
}

function reflection(c, x, y, w, h) {
    c.fillStyle = 'rgba(255,255,255,0.16)';
    c.beginPath();
    c.moveTo(x + w * 0.1, y + h);
    c.lineTo(x + w * 0.52, y);
    c.lineTo(x + w * 0.72, y);
    c.lineTo(x + w * 0.3, y + h);
    c.closePath();
    c.fill();
}


function windowAt(c, x, y, w, h, o) {
    const tr0 = 7;
    if (o.shutters) {
        const sw = w * 0.46;
        for (const sx of [x - tr0 - sw - 2, x + w + tr0 + 2]) {
            c.fillStyle = o.shutters;
            c.fillRect(sx, y - 3, sw, h + 6);
            c.fillStyle = 'rgba(20,12,6,0.3)';
            for (let ly = y + 5; ly < y + h - 2; ly += 9) c.fillRect(sx + 4, ly, sw - 8, 3);
            c.fillStyle = 'rgba(255,240,210,0.16)';
            c.fillRect(sx, y - 3, 2, h + 6);
            c.beginPath();
            c.rect(sx, y - 3, sw, h + 6);
            ink(c, 2);
        }
    }
    c.fillStyle = o.trim;
    if (o.arch) {
        archRect(c, x - tr0, y - tr0, w + tr0 * 2, h + tr0 * 2);
        c.fill();
    } else c.fillRect(x - tr0, y - tr0, w + tr0 * 2, h + tr0 * 2);
    c.save();
    if (o.arch) archRect(c, x, y, w, h);
    else {
        c.beginPath();
        c.rect(x, y, w, h);
    }
    c.clip();
    glassFill(c, x, y, w, h);
    if (o.glow) {
        const g = c.createRadialGradient(x + w * 0.5, y + h * 0.7, 4, x + w * 0.5, y + h * 0.6, h);
        g.addColorStop(0, 'rgba(255,196,110,0.75)');
        g.addColorStop(1, 'rgba(255,160,80,0)');
        c.fillStyle = g;
        c.fillRect(x, y, w, h);
    }
    if (o.curtain) {
        c.fillStyle = o.curtain;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + w * 0.34, y);
        c.quadraticCurveTo(x + w * 0.12, y + h * 0.45, x + w * 0.2, y + h);
        c.lineTo(x, y + h);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(x + w, y);
        c.lineTo(x + w * 0.66, y);
        c.quadraticCurveTo(x + w * 0.88, y + h * 0.45, x + w * 0.8, y + h);
        c.lineTo(x + w, y + h);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(0,0,0,0.2)';
        c.fillRect(x, y, w, 6);
    }
    reflection(c, x, y, w, h);
    c.restore();
    c.fillStyle = o.trim;
    c.fillRect(x + w / 2 - 2.5, y + (o.arch ? w * 0.3 : 0), 5, h - (o.arch ? w * 0.3 : 0));
    c.fillRect(x, y + h * 0.5 - 2.5, w, 5);
    if (o.bars) {
        for (let bx = x + 8; bx < x + w - 3; bx += 13) {
            c.fillStyle = PAL.ironDark;
            c.fillRect(bx, y - 2, 4, h + 4);
            c.fillStyle = 'rgba(200,200,200,0.35)';
            c.fillRect(bx, y - 2, 1.2, h + 4);
        }
    }

    c.fillStyle = o.trim;
    c.fillRect(x - tr0 - 5, y + h + tr0 - 3, w + tr0 * 2 + 10, 8);
    c.fillStyle = 'rgba(40,20,8,0.32)';
    c.fillRect(x - tr0 - 3, y + h + tr0 + 5, w + tr0 * 2 + 6, 5);

    c.fillStyle = 'rgba(20,10,4,0.3)';
    if (!o.arch) c.fillRect(x, y, w, 7);
    if (o.arch) archRect(c, x - tr0, y - tr0, w + tr0 * 2, h + tr0 * 2);
    else {
        c.beginPath();
        c.rect(x - tr0, y - tr0, w + tr0 * 2, h + tr0 * 2);
    }
    ink(c, 2);
}


function doorAt(c, x, y, w, h, o) {
    const tr0 = 8;
    c.fillStyle = o.trim;
    if (o.arch) {
        archRect(c, x - tr0, y - tr0, w + tr0 * 2, h + tr0);
        c.fill();
    } else c.fillRect(x - tr0, y - tr0, w + tr0 * 2, h + tr0);
    c.save();
    if (o.arch) archRect(c, x, y, w, h);
    else {
        c.beginPath();
        c.rect(x, y, w, h);
    }
    c.clip();
    c.fillStyle = o.leaf;
    c.fillRect(x, y, w, h);
    const leaves = o.double ? 2 : 1;
    const lw = w / leaves;
    for (let l = 0; l < leaves; l++) {
        const lx = x + l * lw;
        const top = o.arch ? y + w * 0.5 : y;
        for (let r = 0; r < 3; r++) {
            const py = top + 12 + r * ((y + h - top - 24) / 3);
            const ph = (y + h - top - 24) / 3 - 10;
            if (o.glass && r === 0) {
                glassFill(c, lx + 12, py, lw - 24, ph);
                reflection(c, lx + 12, py, lw - 24, ph);
            } else {
                c.fillStyle = 'rgba(0,0,0,0.18)';
                c.fillRect(lx + 12, py, lw - 24, ph);
                c.fillStyle = 'rgba(255,240,210,0.16)';
                c.fillRect(lx + 12, py, lw - 24, 2);
            }
        }
        if (l) {
            c.fillStyle = 'rgba(0,0,0,0.4)';
            c.fillRect(lx - 1.5, y, 3, h);
        }
    }
    vshade(c, x, y, w, h, 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0)');
    c.restore();
    c.fillStyle = PAL.gold;
    if (o.double) {
        c.beginPath();
        c.arc(x + w / 2 - 9, y + h * 0.56, 4, 0, TAU);
        c.arc(x + w / 2 + 9, y + h * 0.56, 4, 0, TAU);
        c.fill();
    } else {
        c.beginPath();
        c.arc(x + w - 14, y + h * 0.55, 4.5, 0, TAU);
        c.fill();
    }
    if (o.arch) archRect(c, x - tr0, y - tr0, w + tr0 * 2, h + tr0);
    else {
        c.beginPath();
        c.rect(x - tr0, y - tr0, w + tr0 * 2, h + tr0);
    }
    ink(c, 2);
}


function poster(c, x, y, w, h, salt) {
    c.save();
    c.translate(x + w / 2, y + h / 2);
    c.rotate((nz(1, salt) - 0.5) * 0.12);
    c.fillStyle = 'rgba(40,20,8,0.3)';
    c.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
    c.fillStyle = '#eee0bd';
    c.beginPath();
    c.moveTo(-w / 2, -h / 2);
    c.lineTo(w / 2, -h / 2);
    c.lineTo(w / 2, h / 2 - 8);
    c.lineTo(w / 2 - 9, h / 2);
    c.lineTo(-w / 2, h / 2);
    c.closePath();
    c.fill();
    vshade(c, -w / 2, -h / 2, w, h, 'rgba(255,255,255,0.1)', 'rgba(120,80,30,0.25)');
    fitText(c, tr(WANTED), 0, -h / 2 + 9, w - 8, 10, '#3b2415', null, 900);

    const blob = ['#e0643a', '#3f86d8', '#6fb24a'][(nz(2, salt) * 3) | 0];
    c.fillStyle = blob;
    c.beginPath();
    c.arc(0, 2, w * 0.24, 0, TAU);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(-4, 0, 3.4, 0, TAU);
    c.arc(4, 0, 3.4, 0, TAU);
    c.fill();
    c.fillStyle = '#111';
    c.beginPath();
    c.arc(-3.4, 0.6, 1.6, 0, TAU);
    c.arc(4.6, 0.6, 1.6, 0, TAU);
    c.fill();
    c.fillStyle = '#3b2415';
    c.fillRect(-4, 5.5, 8, 1.6);
    fitText(c, '$' + (nz(3, salt) < 0.5 ? '500' : '1000'), 0, h / 2 - 10, w - 10, 10, '#3b2415', null, 900);
    c.fillStyle = PAL.ironDark;
    c.beginPath();
    c.arc(0, -h / 2 + 2, 1.8, 0, TAU);
    c.fill();
    c.restore();
}


function post(c, x, y0, y1, B, left, right) {
    c.fillStyle = B.trim;
    c.fillRect(x - 7, y0, 14, y1 - y0);
    c.fillStyle = 'rgba(255,240,210,0.22)';
    c.fillRect(x - 7, y0, 3, y1 - y0);
    c.fillStyle = 'rgba(30,15,5,0.35)';
    c.fillRect(x + 4, y0, 3, y1 - y0);
    c.fillStyle = B.trim;
    c.fillRect(x - 10, y0, 20, 9);
    c.fillRect(x - 10, y1 - 12, 20, 12);
    for (const [on, sgn] of [
            [left, -1],
            [right, 1]
        ]) {
        if (!on) continue;
        c.beginPath();
        c.moveTo(x + sgn * 7, y0 + 34);
        c.quadraticCurveTo(x + sgn * 12, y0 + 10, x + sgn * 34, y0);
        c.lineTo(x + sgn * 7, y0);
        c.closePath();
        c.fillStyle = B.trim;
        c.fill();
        ink(c, 1.6);
    }
    c.beginPath();
    c.rect(x - 7, y0, 14, y1 - y0);
    ink(c, 1.8);
}


function porchShade(c, x, w, y0, y1) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, 'rgba(34,16,6,0.62)');
    g.addColorStop(0.5, 'rgba(34,16,6,0.44)');
    g.addColorStop(1, 'rgba(34,16,6,0.24)');
    c.fillStyle = g;
    c.fillRect(x, y0, w, y1 - y0);
}


function quoins(c, x, y0, y1, flip) {
    for (let y = y0, k = 0; y < y1 - 4; y += 26, k++) {
        const w = (k & 1) ? 16 : 26;
        const qx = flip ? x - w : x;
        c.fillStyle = PAL.stone;
        c.fillRect(qx, y + 1, w, 23);
        c.fillStyle = 'rgba(255,255,240,0.3)';
        c.fillRect(qx, y + 1, w, 2);
        c.fillStyle = 'rgba(80,60,30,0.3)';
        c.fillRect(qx, y + 22, w, 2);
    }
}


function pediment(c, x0, x1, base, rise, id) {
    const B = BLD[id];
    const cx = (x0 + x1) / 2,
        hw = (x1 - x0) / 2,
        r0 = rise * 0.3;
    const path = () => {
        c.beginPath();
        c.moveTo(x0, base + 4);
        c.lineTo(x0, base - r0);
        c.ellipse(cx, base - r0, hw, rise - r0, 0, Math.PI, 0);
        c.lineTo(x1, base + 4);
        c.closePath();
    };
    c.save();
    path();
    c.clip();
    wallFor(c, id, x0, base - rise, x1 - x0, rise + 4, 77);
    c.restore();

    c.save();
    path();
    c.strokeStyle = B.trim;
    c.lineWidth = 12;
    c.stroke();
    c.restore();
    path();
    ink(c, 2.5);

    c.fillStyle = B.trim;
    c.beginPath();
    c.arc(cx, base - rise * 0.42, rise * 0.24, 0, TAU);
    c.fill();
    c.fillStyle = id === 'sheriff' ? PAL.gold : B.letter;
    starPath(c, cx, base - rise * 0.42, rise * 0.18, id === 'sheriff' ? 5 : 8, 0.5);
    c.fill();
}


function sheriffFeatures(c, B) {
    windowAt(c, 236, 1574, 76, 104, {
        trim: B.trim,
        bars: true
    });
    windowAt(c, 446, 1574, 76, 104, {
        trim: B.trim,
        shutters: B.shutter
    });
    windowAt(c, 238, 2030, 92, 98, {
        trim: B.trim
    });
    doorAt(c, 462, 1996, 94, 204, {
        trim: B.trim,
        leaf: '#6b4a30',
        glass: true
    });

    c.fillStyle = B.trim;
    c.fillRect(646, 1983, 118, 92);
    c.fillStyle = '#1a120c';
    c.fillRect(653, 1990, 104, 78);
    c.fillStyle = '#fff';
    c.beginPath();
    c.ellipse(684, 2032, 6, 7.5, 0, 0, TAU);
    c.ellipse(700, 2032, 6, 7.5, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#111';
    c.beginPath();
    c.arc(686, 2034, 2.8, 0, TAU);
    c.arc(702, 2034, 2.8, 0, TAU);
    c.fill();
    for (let bx = 660; bx < 755; bx += 12) {
        c.fillStyle = PAL.ironDark;
        c.fillRect(bx, 1988, 4.5, 82);
        c.fillStyle = 'rgba(210,210,210,0.35)';
        c.fillRect(bx, 1988, 1.3, 82);
    }
    c.fillStyle = PAL.ironDark;
    c.fillRect(653, 2026, 104, 4);
    c.beginPath();
    c.rect(646, 1983, 118, 92);
    ink(c, 2);
    poster(c, 356, 1996, 46, 60, 11);
    poster(c, 584, 2008, 44, 58, 23);
}

function bankFeatures(c, B) {
    quoins(c, 1160, 1500, 1846, false);
    quoins(c, 1560, 1500, 1846, true);
    quoins(c, 1000, 1864, 2170, false);
    quoins(c, 1560, 1864, 2170, true);
    for (const wx of [1198, 1318, 1438]) windowAt(c, wx, 1584, 66, 110, {
        trim: B.trim,
        arch: true
    });
    windowAt(c, 1046, 2026, 82, 100, {
        trim: B.trim,
        bars: true
    });
    doorAt(c, 1178, 1986, 116, 214, {
        trim: B.trim,
        leaf: '#2f4a3a',
        double: true,
        arch: true
    });
    windowAt(c, 1334, 2026, 80, 100, {
        trim: B.trim,
        bars: true
    });
    windowAt(c, 1464, 2026, 66, 100, {
        trim: B.trim,
        bars: true
    });

    c.fillStyle = PAL.stone;
    c.fillRect(1436, 1838, 128, 14);
    c.fillStyle = 'rgba(80,60,30,0.3)';
    c.fillRect(1436, 1850, 128, 3);
    c.fillStyle = PAL.stoneDark;
    c.fillRect(1000, 2172, 560, 28);
    c.fillStyle = 'rgba(255,255,240,0.25)';
    c.fillRect(1000, 2172, 560, 2);
}

function storeFeatures(c, B) {
    for (const wx of [W - 1438 - 66, W - 1318 - 66, W - 1198 - 66]) windowAt(c, wx, 1586, 66, 100, {
        trim: B.trim,
        shutters: B.shutter
    });

    windowAt(c, 2872, 1902, 60, 76, {
        trim: B.trim
    });

    doorAt(c, 3136, 1994, 88, 206, {
        trim: B.trim,
        leaf: '#7a4a2c',
        glass: true
    });
    for (const dx of [2992, 3244]) display(c, dx, 2008, 124, 124, B, dx);
}


function display(c, x, y, w, h, B, salt) {
    c.fillStyle = B.trim;
    c.fillRect(x - 8, y - 8, w + 16, h + 16);
    c.fillStyle = '#3a2a20';
    c.fillRect(x, y, w, h);
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(255,220,160,0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0.2)');
    c.fillStyle = g;
    c.fillRect(x, y, w, h);

    const GOODS = ['#c9423a', '#e0b050', '#4d7fb0', '#6fa35a', '#e6dcc4', '#8a5a9a', '#d9853a'];
    for (let sh = 0; sh < 2; sh++) {
        const sy = y + 50 + sh * 52;
        c.fillStyle = '#6b4a30';
        c.fillRect(x + 4, sy, w - 8, 5);
        for (let gx = x + 8, k = 0; gx < x + w - 16; k++) {
            const gw = 10 + nz(k + sh * 20, salt) * 14,
                gh = 16 + nz(k + sh * 20, salt + 1) * 22;
            c.fillStyle = GOODS[(nz(k + sh * 20, salt + 2) * GOODS.length) | 0];
            if (nz(k + sh * 20, salt + 3) < 0.4) {
                rrect(c, gx, sy - gh, gw, gh, 4);
                c.fill();
                c.fillStyle = 'rgba(255,255,255,0.35)';
                c.fillRect(gx + 2, sy - gh + 3, 2, gh - 6);
            } else {
                c.fillRect(gx, sy - gh, gw, gh);
                c.fillStyle = 'rgba(0,0,0,0.2)';
                c.fillRect(gx + gw - 3, sy - gh, 3, gh);
            }
            gx += gw + 3;
        }
    }
    reflection(c, x, y, w, h);
    c.fillStyle = B.trim;
    c.fillRect(x + w / 2 - 2.5, y, 5, h);
    c.beginPath();
    c.rect(x - 8, y - 8, w + 16, h + 16);
    ink(c, 2);
    c.fillStyle = B.trim;
    c.fillRect(x - 12, y + h + 6, w + 24, 8);
}

function saloonFeatures(c, B) {
    windowAt(c, W - 236 - 76, 1574, 76, 104, {
        trim: B.trim,
        curtain: '#c43a3a',
        glow: true
    });
    windowAt(c, W - 446 - 76, 1574, 76, 104, {
        trim: B.trim,
        curtain: '#c43a3a'
    });
    windowAt(c, W - 238 - 92, 2030, 92, 98, {
        trim: B.trim,
        curtain: '#c43a3a',
        glow: true
    });

    const dx = W - 556,
        dy = 1990,
        dw = 96,
        dh = 210;
    c.fillStyle = B.trim;
    c.fillRect(dx - 8, dy - 8, dw + 16, dh + 8);
    const g = c.createLinearGradient(0, dy, 0, dy + dh);
    g.addColorStop(0, '#2a1610');
    g.addColorStop(0.6, '#5a2a18');
    g.addColorStop(1, '#8a4a22');
    c.fillStyle = g;
    c.fillRect(dx, dy, dw, dh);
    c.fillStyle = 'rgba(255,190,100,0.25)';
    c.beginPath();
    c.arc(dx + dw * 0.5, dy + dh * 0.45, 28, 0, TAU);
    c.fill();
    c.beginPath();
    c.rect(dx - 8, dy - 8, dw + 16, dh + 8);
    ink(c, 2);

    const bx = W - 758,
        by = 1990,
        bw = 106,
        bh = 78;
    c.fillStyle = B.trim;
    c.fillRect(bx - 7, by - 7, bw + 14, bh + 14);
    c.fillStyle = '#3a1c10';
    c.fillRect(bx, by, bw, bh);
    const BOT = ['#3e7a3a', '#8a3a1a', '#c9a24a', '#2e4e6e', '#6a2a4a'];
    for (let sh = 0; sh < 2; sh++) {
        const sy = by + 34 + sh * 36;
        c.fillStyle = '#6b4a30';
        c.fillRect(bx + 2, sy, bw - 4, 4);
        for (let k = 0, px = bx + 7; px < bx + bw - 10; k++, px += 12) {
            const hh = 18 + nz(k + sh * 9, 404) * 8;
            c.fillStyle = BOT[(nz(k + sh * 9, 405) * BOT.length) | 0];
            c.fillRect(px, sy - hh + 7, 8, hh - 7);
            c.fillRect(px + 2.5, sy - hh, 3, 8);
            c.fillStyle = 'rgba(255,255,255,0.35)';
            c.fillRect(px + 1.5, sy - hh + 9, 1.5, hh - 12);
        }
    }
    c.fillStyle = 'rgba(255,190,100,0.18)';
    c.fillRect(bx, by, bw, bh);
    reflection(c, bx, by, bw, bh);
    c.beginPath();
    c.rect(bx - 7, by - 7, bw + 14, bh + 14);
    ink(c, 2);
}

const FEATURES = {
    sheriff: sheriffFeatures,
    bank: bankFeatures,
    store: storeFeatures,
    saloon: saloonFeatures
};

function paintBuilding(c, b) {
    const B = BLD[b.id];
    const [u0, u1] = b.up, [l0, l1] = b.low;
    if (b.id === 'sheriff' || b.id === 'saloon') pediment(c, b.ff[0] + 12, b.ff[1] - 12, 1300, 64, b.id);

    wallFor(c, b.id, u0, 1494, u1 - u0, 352, 11 + u0);
    vshade(c, u0, 1504, u1 - u0, 30, 'rgba(40,20,8,0.38)', 'rgba(40,20,8,0)');

    wallFor(c, b.id, l0, 1856, l1 - l0, FLOOR - 1856, 23 + l0);
    FEATURES[b.id](c, B);

    porchShade(c, b.porch[0], b.porch[1] - b.porch[0], 1864, FLOOR);
    for (let k = 0; k < b.posts.length; k++) {
        const px = b.posts[k];
        post(c, px, 1864, FLOOR, B, k > 0, k < b.posts.length - 1);
        c.fillStyle = 'rgba(34,16,6,0.22)';
        c.fillRect(px - 10, 1864, 20, FLOOR - 1864);
    }

    c.beginPath();
    c.rect(u0, 1494, u1 - u0, 352);
    c.rect(l0, 1856, l1 - l0, FLOOR - 1856);
    ink(c, 3);
    c.fillStyle = PAL.haze;
    c.fillRect(u0, 1494, u1 - u0, 352);
    c.fillRect(l0, 1856, l1 - l0, FLOOR - 1856);
}
const BUILDING_PAINTERS = BUILDINGS.map((b) => (c) => paintBuilding(c, b));






function paintStreet(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;

    c.fillStyle = PAL.dirtDark;
    c.fillRect(x, y, w, h);
    const BANDS = [
        [34, '#c48a55'],
        [74, '#c07a4c'],
        [120, PAL.rock],
        [178, '#a65c3c'],
        [232, PAL.rockDark],
        [276, PAL.rockDeep]
    ];
    for (let b = 0; b < BANDS.length; b++) {
        const [by, col] = BANDS[b];
        c.beginPath();
        c.moveTo(x, y + h);
        for (let xx = x, k = 0; xx <= x + w + 40; xx += 40, k++) {
            const yy = y + by + 6 * Math.sin(xx * 0.0041 + b * 1.7) + 4 * Math.sin(xx * 0.0137 + b) + (nz(k, 300 + b) - 0.5) * 5;
            c.lineTo(Math.min(xx, x + w), yy);
        }
        c.lineTo(x + w, y + h);
        c.closePath();
        c.fillStyle = col;
        c.fill();

        c.strokeStyle = 'rgba(255,220,170,0.12)';
        c.lineWidth = 2;
        c.stroke();
    }

    for (let q = 0; q < 150; q++) {
        const px = x + 20 + nz(q, 320) * (w - 40),
            py = y + 40 + nz(q, 321) * (h - 50);
        const rx = 4 + nz(q, 322) * 13,
            ry = rx * (0.5 + nz(q, 323) * 0.3);
        c.fillStyle = nz(q, 324) < 0.5 ? 'rgba(70,34,18,0.35)' : 'rgba(230,180,130,0.3)';
        c.beginPath();
        c.ellipse(px, py, rx, ry, (nz(q, 325) - 0.5) * 0.6, 0, TAU);
        c.fill();
    }

    c.strokeStyle = 'rgba(50,22,10,0.28)';
    c.lineWidth = 1.5;
    for (let q = 0; q < 26; q++) {
        let px = x + nz(q, 330) * w,
            py = y + 60 + nz(q, 331) * 200;
        c.beginPath();
        c.moveTo(px, py);
        for (let k = 0; k < 4; k++) {
            px += (nz(q * 4 + k, 332) - 0.5) * 30;
            py += 8 + nz(q * 4 + k, 333) * 14;
            c.lineTo(px, py);
        }
        c.stroke();
    }

    skull(c, MID + 60, y + 58);
    for (let q = 0; q < 40; q++) {
        c.fillStyle = q & 1 ? PAL.goldLit : PAL.gold;
        c.fillRect(x + 300 + nz(q, 340) * (w - 600), y + 250 + nz(q, 341) * 36, 2.5, 2.5);
    }

    for (const [ex, dir] of [
            [x, 1],
            [x + w, -1]
        ]) {
        const g = c.createLinearGradient(ex, 0, ex + dir * 70, 0);
        g.addColorStop(0, 'rgba(30,12,4,0.65)');
        g.addColorStop(1, 'rgba(30,12,4,0)');
        c.fillStyle = g;
        c.fillRect(dir > 0 ? ex : ex - 70, y + 8, 70, h - 8);
    }

    c.fillStyle = PAL.dirt;
    c.fillRect(x, y, w, 34);
    vshade(c, x, y, w, 34, 'rgba(255,236,190,0.35)', 'rgba(120,70,30,0.25)');
    for (let q = 0; q < 420; q++) {
        c.fillStyle = nz(q, 350) < 0.5 ? 'rgba(120,76,36,0.4)' : 'rgba(255,236,196,0.45)';
        const r = 1 + nz(q, 351) * 2.4;
        c.fillRect(x + nz(q, 352) * w, y + 5 + nz(q, 353) * 26, r, r * 0.7);
    }

    c.fillStyle = 'rgba(110,66,28,0.22)';
    for (let q = 0; q < 60; q++) {
        const rx = x + nz(q, 360) * w,
            rw = 60 + nz(q, 361) * 240;
        c.fillRect(rx, y + (q & 1 ? 14 : 22), Math.min(rw, x + w - rx), 2);
    }
    c.strokeStyle = 'rgba(100,60,26,0.35)';
    c.lineWidth = 1.5;
    for (let q = 0; q < 70; q++) {
        const hx = x + 40 + nz(q, 362) * (w - 80),
            hy = y + 10 + nz(q, 363) * 18;
        c.beginPath();
        c.arc(hx, hy, 3, 0.2, Math.PI - 0.2);
        c.stroke();
    }

    for (const [b0, b1] of BOARDWALK) boardwalk(c, b0, b1, y);

    for (const [s0, s1] of SHADE) {
        const g = c.createLinearGradient(s0 - 10, 0, s1 + 10, 0);
        const k = 12 / (s1 - s0 + 20);
        g.addColorStop(0, 'rgba(40,18,6,0)');
        g.addColorStop(k, 'rgba(40,18,6,0.34)');
        g.addColorStop(1 - k, 'rgba(40,18,6,0.34)');
        g.addColorStop(1, 'rgba(40,18,6,0)');
        c.fillStyle = g;
        c.fillRect(s0 - 10, y, s1 - s0 + 20, 34);
    }

    for (const i of [S_CRATES, S_CRATES + 1, S_TROUGH, S_TROUGH + 1]) {
        const p = SLABS[i];
        c.fillStyle = 'rgba(40,18,6,0.4)';
        c.beginPath();
        c.ellipse(p.x + p.w / 2, y + 3, p.w * 0.56, 7, 0, 0, TAU);
        c.fill();
    }

    for (let q = 0; q < 46; q++) {
        const gx = x + 30 + nz(q, 370) * (w - 60);
        c.strokeStyle = nz(q, 371) < 0.5 ? '#8a8a4a' : '#a89a5a';
        c.lineWidth = 1.6;
        c.beginPath();
        for (let k = -3; k <= 3; k++) {
            c.moveTo(gx + k * 2, y + 4);
            c.lineTo(gx + k * 4.5, y - 4 - (3 - Math.abs(k)) * 2.4);
        }
        c.stroke();
    }
    c.beginPath();
    c.rect(x, y, w, h);
    ink(c, 3);
    lip(c, x, y, w);
}


function boardwalk(c, x0, x1, y) {
    c.fillStyle = PAL.bleach;
    c.fillRect(x0, y, x1 - x0, 7);
    c.fillStyle = 'rgba(60,34,14,0.4)';
    for (let bx = x0 + 12; bx < x1; bx += 14) c.fillRect(bx, y + 1, 1.5, 6);
    c.fillStyle = PAL.wood;
    c.fillRect(x0, y + 7, x1 - x0, 17);
    grain(c, x0, y + 8, x1 - x0, 14, x0, Math.round((x1 - x0) / 9), 'rgba(40,20,8,0.28)', 'rgba(255,230,190,0.18)');
    c.fillStyle = 'rgba(255,236,200,0.3)';
    c.fillRect(x0, y + 7, x1 - x0, 2);
    c.fillStyle = 'rgba(30,14,4,0.4)';
    c.fillRect(x0, y + 22, x1 - x0, 2);
    for (let jx = x0 + 150; jx < x1 - 20; jx += 190) c.fillRect(jx, y + 8, 2, 15);
    c.fillStyle = PAL.ironDark;
    for (let nx = x0 + 10; nx < x1 - 4; nx += 38) c.fillRect(nx, y + 14, 2.5, 2.5);
}

function skull(c, x, y) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.25);
    c.fillStyle = '#efe6d2';

    c.beginPath();
    c.moveTo(-10, -6);
    c.quadraticCurveTo(-40, -12, -46, -30);
    c.quadraticCurveTo(-36, -16, -10, -12);
    c.moveTo(10, -6);
    c.quadraticCurveTo(40, -12, 46, -30);
    c.quadraticCurveTo(36, -16, 10, -12);
    c.fill();

    c.beginPath();
    c.moveTo(-16, -14);
    c.lineTo(16, -14);
    c.quadraticCurveTo(18, 6, 8, 26);
    c.lineTo(-8, 26);
    c.quadraticCurveTo(-18, 6, -16, -14);
    c.fill();
    c.fillStyle = '#2a1a10';
    c.beginPath();
    c.ellipse(-7, -3, 4.5, 5.5, 0, 0, TAU);
    c.ellipse(7, -3, 4.5, 5.5, 0, 0, TAU);
    c.fill();
    c.fillRect(-4, 17, 2.5, 5);
    c.fillRect(1.5, 17, 2.5, 5);
    c.restore();

    c.fillStyle = 'rgba(160,100,56,0.9)';
    c.beginPath();
    c.ellipse(x + 4, y + 20, 40, 12, 0, 0, TAU);
    c.fill();
}


function paintBalcony(c, s, i) {
    const B = BLD[BLD_OF[i]];
    const x = s.x,
        y = s.y,
        w = s.w;
    const fancy = BLD_OF[i] === 'saloon';

    c.fillStyle = fancy ? B.trim : B.trimLit;
    c.beginPath();
    c.moveTo(x + 6, y + 22);
    for (let cx = x + 17; cx < x + w - 10; cx += 22) c.arc(cx, y + 22, 11, Math.PI, 0, true);
    c.lineTo(x + w - 6, y + 22);
    c.closePath();
    c.fill();
    ink(c, 1.6);
    if (fancy) {
        c.fillStyle = B.wall;
        for (let cx = x + 17; cx < x + w - 10; cx += 22) {
            c.beginPath();
            c.arc(cx, y + 26, 3, 0, TAU);
            c.fill();
        }
    }

    c.fillStyle = PAL.bleach;
    c.fillRect(x, y, w, 7);
    c.fillStyle = 'rgba(60,34,14,0.45)';
    for (let bx = x + 10; bx < x + w; bx += 12) c.fillRect(bx, y + 1, 1.5, 6);
    c.fillStyle = fancy ? B.wall : PAL.wood;
    c.fillRect(x, y + 7, w, 17);
    grain(c, x, y + 8, w, 14, i * 7, Math.round(w / 8), 'rgba(40,20,8,0.25)', 'rgba(255,230,190,0.16)');
    c.fillStyle = B.trim;
    c.fillRect(x, y + 7, w, 3);
    c.fillRect(x, y + 21, w, 3);
    c.beginPath();
    c.rect(x, y, w, 24);
    ink(c, 2.5);
    lip(c, x, y, w);
}


function paintAwning(c, s, i) {
    const x = s.x,
        y = s.y,
        w = s.w;
    if (BLD_OF[i] === 'bank') {

        c.fillStyle = PAL.tin;
        c.fillRect(x, y + 4, w, 20);
        for (let rx = x; rx < x + w; rx += 9) {
            c.fillStyle = 'rgba(255,255,255,0.35)';
            c.fillRect(rx, y + 5, 2, 18);
            c.fillStyle = 'rgba(40,40,40,0.25)';
            c.fillRect(rx + 5, y + 5, 2, 18);
        }
        for (let q = 0; q < 14; q++) {
            c.fillStyle = 'rgba(150,70,30,0.35)';
            c.fillRect(x + nz(q, i * 9) * w, y + 12 + nz(q, i * 9 + 1) * 10, 3, 6 + nz(q, i * 9 + 2) * 12);
        }
        c.fillStyle = PAL.tinDark;
        c.fillRect(x, y + 22, w, 3);

        c.fillStyle = PAL.ironDark;
        c.fillRect(x + 4, y + 24, w - 8, 5);
    } else {

        const B = BLD.store;
        c.save();
        c.beginPath();
        c.moveTo(x, y + 16);
        for (let cx = x + 14; cx < x + w; cx += 28) c.arc(cx, y + 34, 14, Math.PI, 0, true);
        c.lineTo(x + w, y + 16);
        c.closePath();
        c.clip();
        for (let sx = x, k = 0; sx < x + w; sx += 14, k++) {
            c.fillStyle = k & 1 ? '#f1e4c6' : '#b3372b';
            c.fillRect(sx, y + 14, 14, 36);
        }
        vshade(c, x, y + 14, w, 36, 'rgba(0,0,0,0)', 'rgba(60,20,10,0.3)');
        c.restore();
        c.beginPath();
        c.moveTo(x, y + 16);
        for (let cx = x + 14; cx < x + w; cx += 28) c.arc(cx, y + 34, 14, Math.PI, 0, true);
        c.lineTo(x + w, y + 16);
        ink(c, 1.6);
        c.fillStyle = B.trim;
        c.fillRect(x, y + 4, w, 12);
    }

    c.fillStyle = PAL.bleachLit;
    c.fillRect(x, y, w, 5);
    c.beginPath();
    c.rect(x, y, w, 24);
    ink(c, 2.5);
    lip(c, x, y, w);
}


function paintCornice(c, s, i) {
    const B = BLD[BLD_OF[i]];
    const x = s.x,
        y = s.y,
        w = s.w;

    const n = Math.max(2, Math.round(w / 110));
    for (let k = 0; k <= n; k++) {
        const bx = Math.min(x + w - 12, Math.max(x + 2, x + 2 + k * (w - 14) / n));
        c.fillStyle = B.trim;
        c.beginPath();
        c.moveTo(bx, y + 24);
        c.lineTo(bx + 10, y + 24);
        c.lineTo(bx + 10, y + 44);
        c.quadraticCurveTo(bx + 2, y + 40, bx, y + 30);
        c.closePath();
        c.fill();
        ink(c, 1.4);
    }

    c.fillStyle = B.trim;
    for (let dx = x + 6; dx < x + w - 8; dx += 14) c.fillRect(dx, y + 24, 8, 7);
    c.fillStyle = 'rgba(30,14,4,0.25)';
    c.fillRect(x, y + 24, w, 2);

    c.fillStyle = B.trim;
    c.fillRect(x, y + 8, w, 16);
    c.fillStyle = 'rgba(0,0,0,0.12)';
    c.fillRect(x, y + 17, w, 2);
    c.fillStyle = B.trimLit;
    c.fillRect(x - 2, y, w + 4, 9);
    c.fillStyle = 'rgba(30,14,4,0.35)';
    c.fillRect(x - 2, y + 8, w + 4, 2);
    c.beginPath();
    c.rect(x - 2, y, w + 4, 24);
    ink(c, 2.5);
    lip(c, x, y, w);
}


function paintFront(c, s, i) {
    const id = BLD_OF[i],
        B = BLD[id];
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    wallFor(c, id, x, y, w, h, 40 + i);

    c.fillStyle = B.trim;
    c.fillRect(x, y + 12, 12, h - 12);
    c.fillRect(x + w - 12, y + 12, 12, h - 12);
    c.fillStyle = 'rgba(255,240,210,0.2)';
    c.fillRect(x, y + 12, 3, h - 12);
    c.fillRect(x + w - 12, y + 12, 3, h - 12);

    const text = tr(SIGN[id]);
    if (id === 'sheriff') {
        rrect(c, x + 20, y + 30, w - 40, 46, 4);
        c.fillStyle = B.board;
        c.fill();
        ink(c, 2);
        signWords(c, text, x + w / 2, y + 54, w - 58, 40, 30, B.letter, null);
        badge(c, x + w / 2, y + 124, 34);
    } else if (id === 'saloon') {
        rrect(c, x + 16, y + 30, w - 32, 62, 6);
        c.fillStyle = B.board;
        c.fill();
        ink(c, 2);
        c.strokeStyle = PAL.gold;
        c.lineWidth = 1.5;
        rrect(c, x + 21, y + 35, w - 42, 52, 4);
        c.stroke();
        signWords(c, text, x + w / 2, y + 61, w - 52, 46, 34, B.letter, '#1a0e08');

        c.fillStyle = B.trim;
        starPath(c, x + w / 2, y + 128, 16, 5, 0.46);
        c.fill();
        c.beginPath();
        c.arc(x + w / 2 - 44, y + 128, 7, 0, TAU);
        c.arc(x + w / 2 + 44, y + 128, 7, 0, TAU);
        c.fill();
    } else if (id === 'bank') {
        rrect(c, x + 18, y + 32, w - 36, 58, 4);
        c.fillStyle = B.board;
        c.fill();
        ink(c, 2);
        c.strokeStyle = PAL.gold;
        c.lineWidth = 1.5;
        rrect(c, x + 23, y + 37, w - 46, 48, 3);
        c.stroke();
        signWords(c, text, x + w / 2, y + 62, w - 54, 44, 36, B.letter, '#1a2a20');

        c.beginPath();
        c.arc(x + w / 2, y + 130, 24, 0, TAU);
        c.fillStyle = PAL.stone;
        c.fill();
        ink(c, 2);
        c.beginPath();
        c.arc(x + w / 2, y + 130, 18, 0, TAU);
        c.fillStyle = PAL.gold;
        c.fill();
        fitText(c, '$', x + w / 2, y + 131, 30, 26, '#5a3e0c', null, 900);
    } else {
        rrect(c, x + 14, y + 28, w - 28, 84, 4);
        c.fillStyle = B.board;
        c.fill();
        ink(c, 2);
        signWords(c, text, x + w / 2, y + 70, w - 44, 76, 30, B.letter, null);

        const fy = y + 138,
            cx = x + w / 2;
        c.fillStyle = B.board;
        c.fillRect(cx - 62, fy - 1.5, 46, 3);
        c.fillRect(cx + 16, fy - 1.5, 46, 3);
        c.beginPath();
        c.moveTo(cx, fy - 10);
        c.lineTo(cx + 10, fy);
        c.lineTo(cx, fy + 10);
        c.lineTo(cx - 10, fy);
        c.closePath();
        c.fill();
    }

    const holes = id === 'saloon' || id === 'sheriff' ? 3 : 1;
    bulletHoles(c, x + 14, y + 98, w / 2 - 54, 72, holes, i * 13);
    bulletHoles(c, x + w / 2 + 40, y + 98, w / 2 - 54, 72, holes, i * 13 + 5);

    vshade(c, x, y + 14, w, h - 14, 'rgba(255,246,220,0.12)', 'rgba(40,20,8,0.18)');

    c.fillStyle = B.trimLit;
    c.fillRect(x - 4, y, w + 8, 10);
    c.fillStyle = B.trim;
    c.fillRect(x - 2, y + 10, w + 4, 5);
    c.fillStyle = 'rgba(30,14,4,0.35)';
    c.fillRect(x - 2, y + 15, w + 4, 2);
    c.beginPath();
    c.rect(x, y, w, h);
    ink(c, 2.5);
    c.beginPath();
    c.rect(x - 4, y, w + 8, 15);
    ink(c, 2);
    lip(c, x - 2, y, w + 4);
}


function barrelPath(c, x, y, w, h, k) {
    c.beginPath();
    c.moveTo(x + k, y);
    c.lineTo(x + w - k, y);
    c.quadraticCurveTo(x + w + k * 0.6, y + h * 0.5, x + w - k, y + h);
    c.lineTo(x + k, y + h);
    c.quadraticCurveTo(x - k * 0.6, y + h * 0.5, x + k, y);
    c.closePath();
}

function paintBarrel(c, s, i) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const mark = MARK[i];
    const k = Math.round(w * 0.055);
    const dark = mark === 'xxx2';
    barrelPath(c, x, y, w, h, k);
    c.fillStyle = dark ? '#5e3b22' : mark === 'water' ? '#8a6242' : PAL.wood;
    c.fill();
    c.save();
    barrelPath(c, x, y, w, h, k);
    c.clip();

    const N = 9;
    for (let q = 1; q < N; q++) {
        const u = q / N;
        const xt = x + k + (w - 2 * k) * u;
        const xm = x + k * 0.2 + (w - k * 0.4) * u;
        c.strokeStyle = 'rgba(40,20,8,0.4)';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(xt, y);
        c.quadraticCurveTo(2 * xm - xt, y + h / 2, xt, y + h);
        c.stroke();
    }
    grain(c, x, y, w, h, i * 17, 40, 'rgba(40,20,8,0.2)', 'rgba(255,230,190,0.12)');
    cylinder(c, x, y, w, h, 1);
    vshade(c, x, y, w, 40, 'rgba(255,244,214,0.22)', 'rgba(255,244,214,0)');

    const cx = x + w / 2,
        cy = y + h * 0.52;
    if (mark === 'xxx' || mark === 'xxx2') {
        fitText(c, 'XXX', cx, cy, w * 0.6, 30, 'rgba(30,12,4,0.72)', null, 900);
    } else if (mark === 'water') {
        c.fillStyle = 'rgba(70,110,140,0.75)';
        c.beginPath();
        c.moveTo(cx, cy - 20);
        c.quadraticCurveTo(cx + 15, cy + 2, cx, cy + 12);
        c.quadraticCurveTo(cx - 15, cy + 2, cx, cy - 20);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,0.35)';
        c.beginPath();
        c.arc(cx - 4, cy + 2, 3, 0, TAU);
        c.fill();
    } else {
        c.fillStyle = 'rgba(160,40,30,0.75)';
        c.fillRect(x, cy - 10, w, 20);
        c.fillStyle = 'rgba(30,12,4,0.45)';
        c.beginPath();
        c.arc(cx, cy, 13, 0, TAU);
        c.fill();
    }
    c.restore();

    for (const hy of [y + 16, y + 34, y + h - 38, y + h - 20]) {
        const f = Math.abs(hy - (y + h / 2)) / (h / 2);
        const inset = k * 0.2 + k * 0.8 * f * f;
        c.fillStyle = PAL.iron;
        c.beginPath();
        c.moveTo(x + inset, hy - 4);
        c.quadraticCurveTo(x + w / 2, hy - 1, x + w - inset, hy - 4);
        c.lineTo(x + w - inset, hy + 4);
        c.quadraticCurveTo(x + w / 2, hy + 7, x + inset, hy + 4);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(210,200,190,0.45)';
        c.fillRect(x + w * 0.25, hy - 3, w * 0.22, 1.6);
    }

    c.beginPath();
    c.ellipse(x + w / 2, y + 5, w / 2 - k, 6, 0, 0, TAU);
    c.fillStyle = dark ? '#6f4a2c' : PAL.woodLit;
    c.fill();
    ink(c, 1.5);
    c.fillStyle = 'rgba(40,20,8,0.35)';
    c.fillRect(x + w / 2 - 12, y + 3, 24, 2);
    if (mark === 'water' && i === S_RAIN) {

        c.strokeStyle = PAL.tinDark;
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x + w - k - 10, y + 4);
        c.lineTo(x + w - k + 2, y + 30);
        c.stroke();
        c.fillStyle = PAL.tin;
        c.beginPath();
        c.ellipse(x + w - k + 3, y + 36, 9, 7, 0, 0, TAU);
        c.fill();
        ink(c, 1.4);
    }
    barrelPath(c, x, y, w, h, k);
    ink(c, 2.5);
    lip(c, x + k, y, w - 2 * k);
}


function paintCrates(c, s, i) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h,
        hh = h / 2;
    const left = SIDE[i] === 0;
    crateBox(c, x, y + hh, w, hh, left ? 'shoe' : 'tnt', i * 5);
    crateBox(c, x + 3, y, w - 6, hh, left ? 'arrows' : 'glass', i * 5 + 3);
    lip(c, x + 3, y, w - 6);
}

function crateBox(c, x, y, w, h, stencil, salt) {
    const tnt = stencil === 'tnt';
    const wood = tnt ? '#b3372b' : (salt & 2 ? '#b98a54' : '#a8784a');
    const frame = tnt ? '#7e2219' : '#7a5230';
    c.fillStyle = wood;
    c.fillRect(x, y, w, h);
    for (let k = 1; k < 3; k++) {
        c.fillStyle = 'rgba(40,18,6,0.35)';
        c.fillRect(x, y + k * h / 3, w, 1.6);
    }
    grain(c, x, y, w, h, salt, 30, 'rgba(40,20,8,0.22)', 'rgba(255,230,190,0.14)');
    c.fillStyle = frame;
    c.fillRect(x, y, w, 11);
    c.fillRect(x, y + h - 11, w, 11);
    c.fillRect(x, y, 11, h);
    c.fillRect(x + w - 11, y, 11, h);
    if (!tnt) {
        c.save();
        c.beginPath();
        c.rect(x + 11, y + 11, w - 22, h - 22);
        c.clip();
        c.strokeStyle = frame;
        c.lineWidth = 11;
        c.beginPath();
        c.moveTo(x + 8, y + h - 8);
        c.lineTo(x + w - 8, y + 8);
        c.stroke();
        c.restore();
    }
    c.fillStyle = PAL.ironDark;
    for (const [nx, ny] of [
            [x + 5, y + 5],
            [x + w - 7, y + 5],
            [x + 5, y + h - 7],
            [x + w - 7, y + h - 7]
        ]) c.fillRect(nx, ny, 2.5, 2.5);

    const cx = x + w / 2,
        cy = y + h / 2;
    c.fillStyle = tnt ? '#1a0e08' : 'rgba(40,18,6,0.6)';
    if (tnt) {
        fitText(c, 'TNT', cx, cy + 1, w - 40, 30, '#1a0e08', null, 900);
    } else if (stencil === 'arrows') {
        for (const ax of [cx - 30, cx + 30]) {
            c.beginPath();
            c.moveTo(ax, cy - 16);
            c.lineTo(ax + 10, cy - 4);
            c.lineTo(ax + 4, cy - 4);
            c.lineTo(ax + 4, cy + 14);
            c.lineTo(ax - 4, cy + 14);
            c.lineTo(ax - 4, cy - 4);
            c.lineTo(ax - 10, cy - 4);
            c.closePath();
            c.fill();
        }
    } else if (stencil === 'shoe') {
        horseshoe(c, cx + 24, cy + 2, 13, 7, 'rgba(40,18,6,0.6)');
    } else {

        c.beginPath();
        c.moveTo(cx - 11, cy - 16);
        c.lineTo(cx + 11, cy - 16);
        c.quadraticCurveTo(cx + 11, cy, cx + 2, cy + 2);
        c.lineTo(cx + 2, cy + 12);
        c.lineTo(cx + 9, cy + 15);
        c.lineTo(cx - 9, cy + 15);
        c.lineTo(cx - 2, cy + 12);
        c.lineTo(cx - 2, cy + 2);
        c.quadraticCurveTo(cx - 11, cy, cx - 11, cy - 16);
        c.fill();
    }
    vshade(c, x, y, w, h, 'rgba(255,244,214,0.14)', 'rgba(40,18,6,0.2)');
    c.beginPath();
    c.rect(x, y, w, h);
    ink(c, 2.5);
}


function paintTrough(c, s, i) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    if (SIDE[i] === 1) {
        hayBale(c, x, y + h / 2, w, h / 2, i * 7);
        hayBale(c, x + 4, y, w - 8, h / 2, i * 7 + 3);
        lip(c, x + 6, y, w - 12);
        return;
    }

    const py = y + 70;
    c.fillStyle = PAL.stoneDark;
    c.fillRect(x + 4, py, w - 8, h - 70);
    for (let r = 0, sy = py + 2; sy < y + h - 4; r++, sy += 27) {
        for (let k = 0, sx = x + 6 + (r & 1) * 14; sx < x + w - 8; k++) {
            const sw = 24 + nz(r * 9 + k, 450) * 20;
            const ww = Math.min(sw, x + w - 6 - sx);
            rrect(c, sx, sy, ww - 3, 24, 7);
            c.fillStyle = ['#cdbb97', '#bfae8c', '#d8c7a3', '#b3a17e'][(nz(r * 9 + k, 451) * 4) | 0];
            c.fill();
            c.fillStyle = 'rgba(255,255,240,0.25)';
            c.fillRect(sx + 3, sy + 1, ww - 9, 2);
            sx += sw;
        }
    }
    vshade(c, x + 4, py, w - 8, h - 70, 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.1)');
    c.beginPath();
    c.rect(x + 4, py, w - 8, h - 70);
    ink(c, 2);

    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w, y);
    c.lineTo(x + w - 6, y + 58);
    c.quadraticCurveTo(x + w - 10, y + 72, x + w - 26, y + 72);
    c.lineTo(x + 26, y + 72);
    c.quadraticCurveTo(x + 10, y + 72, x + 6, y + 58);
    c.closePath();
    c.fillStyle = PAL.tin;
    c.fill();
    c.save();
    c.clip();
    for (let rx = x; rx < x + w; rx += 20) {
        c.fillStyle = 'rgba(255,255,255,0.22)';
        c.fillRect(rx, y, 3, 72);
        c.fillStyle = 'rgba(0,0,0,0.12)';
        c.fillRect(rx + 10, y, 3, 72);
    }
    cylinder(c, x, y, w, 72, 0.7);
    c.restore();
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w, y);
    c.lineTo(x + w - 6, y + 58);
    c.quadraticCurveTo(x + w - 10, y + 72, x + w - 26, y + 72);
    c.lineTo(x + 26, y + 72);
    c.quadraticCurveTo(x + 10, y + 72, x + 6, y + 58);
    c.closePath();
    ink(c, 2.5);

    c.fillStyle = PAL.tinLit;
    c.fillRect(x - 2, y, w + 4, 6);
    c.fillStyle = '#4f8fb0';
    c.fillRect(x + 4, y + 6, w - 8, 4);
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.fillRect(x + 20, y + 7, 30, 1.5);
    c.beginPath();
    c.rect(x - 2, y, w + 4, 6);
    ink(c, 1.6);
    lip(c, x, y, w);
}

function hayBale(c, x, y, w, h, salt) {
    rrect(c, x, y, w, h, 12);
    c.fillStyle = PAL.straw;
    c.fill();
    c.save();
    rrect(c, x, y, w, h, 12);
    c.clip();
    for (let q = 0; q < w * h / 50; q++) {
        const sx = x + nz(q, salt) * w,
            sy = y + nz(q, salt + 3) * h;
        const a = (nz(q, salt + 5) - 0.5) * 0.9;
        const L = 8 + nz(q, salt + 7) * 18;
        c.strokeStyle = nz(q, salt + 9) < 0.5 ? PAL.strawLit : PAL.strawDark;
        c.globalAlpha = 0.45 + nz(q, salt + 11) * 0.45;
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(sx + Math.cos(a) * L, sy + Math.sin(a) * L);
        c.stroke();
    }
    c.globalAlpha = 1;
    vshade(c, x, y, w, h, 'rgba(255,245,200,0.28)', 'rgba(90,60,10,0.38)');
    c.restore();
    c.fillStyle = '#7a3b22';
    for (const f of [0.27, 0.73]) c.fillRect(x + w * f - 2, y, 4, h);
    rrect(c, x, y, w, h, 12);
    ink(c, 2.2);
}


function paintPole(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w;

    c.strokeStyle = PAL.ironDark;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x + 22, y + 20);
    c.lineTo(x + w / 2 - 6, y + 50);
    c.moveTo(x + w - 22, y + 20);
    c.lineTo(x + w / 2 + 6, y + 50);
    c.stroke();
    rrect(c, x, y + 2, w, 20, 5);
    c.fillStyle = PAL.bleach;
    c.fill();
    grain(c, x, y + 4, w, 16, 77, 18, 'rgba(40,20,8,0.3)', 'rgba(255,240,210,0.2)');
    c.fillStyle = 'rgba(255,244,220,0.35)';
    c.fillRect(x + 3, y + 3, w - 6, 3);
    c.fillStyle = 'rgba(40,20,8,0.3)';
    c.fillRect(x + 3, y + 18, w - 6, 3);
    rrect(c, x, y + 2, w, 20, 5);
    ink(c, 2.2);

    for (const ix of [x + 9, x + w - 9]) {
        c.fillStyle = '#5fae8f';
        rrect(c, ix - 5, y - 8, 10, 11, 3);
        c.fill();
        ink(c, 1.2);
        c.fillStyle = 'rgba(255,255,255,0.5)';
        c.fillRect(ix - 3, y - 6, 1.5, 6);
    }
    lip(c, x, y + 2, w);
}


function paintSpout(c, s, i) {
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const left = SIDE[i] === 0;
    const fx = left ? x + 12 : x + w - 12;

    c.fillStyle = PAL.iron;
    c.fillRect(fx - 9, y + 16, 18, 42);
    c.beginPath();
    c.moveTo(fx - 9, y + 54);
    c.lineTo(fx + 9, y + 54);
    c.lineTo(fx + 14, y + 66);
    c.lineTo(fx - 14, y + 66);
    c.closePath();
    c.fill();
    cylinder(c, fx - 9, y + 16, 18, 42, 1);
    c.beginPath();
    c.moveTo(fx - 9, y + 16);
    c.lineTo(fx - 9, y + 54);
    c.lineTo(fx - 14, y + 66);
    c.lineTo(fx + 14, y + 66);
    c.lineTo(fx + 9, y + 54);
    c.lineTo(fx + 9, y + 16);
    ink(c, 2);

    rrect(c, x, y, w, h, 10);
    c.fillStyle = PAL.iron;
    c.fill();
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(230,224,214,0.55)');
    g.addColorStop(0.35, 'rgba(230,224,214,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0.45)');
    c.fillStyle = g;
    rrect(c, x, y, w, h, 10);
    c.fill();

    for (const f of [0.06, 0.5, 0.94]) {
        const fx2 = x + w * f;
        c.fillStyle = PAL.ironDark;
        c.fillRect(fx2 - 4, y - 2, 8, h + 4);
        c.fillStyle = 'rgba(220,214,204,0.5)';
        c.fillRect(fx2 - 4, y - 2, 8, 2);
    }
    c.fillStyle = 'rgba(160,80,40,0.4)';
    for (let q = 0; q < 6; q++) c.fillRect(x + 20 + nz(q, i) * (w - 40), y + 12 + nz(q, i + 1) * 8, 4, 3);
    rrect(c, x, y, w, h, 10);
    ink(c, 2.5);
    lip(c, x + 4, y, w - 8);
}


function paintDeck(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w;
    c.fillStyle = PAL.woodDeep;
    c.fillRect(x + 6, y + 24, w - 12, 14);
    c.fillStyle = PAL.ironDark;
    for (const L of LEGS) {
        const lx = legX(L, y + 30);
        c.fillRect(lx - 14, y + 22, 28, 18);
        c.fillStyle = PAL.ironLit;
        c.fillRect(lx - 8, y + 28, 3, 3);
        c.fillRect(lx + 5, y + 28, 3, 3);
        c.fillStyle = PAL.ironDark;
    }
    c.fillStyle = PAL.bleach;
    c.fillRect(x, y, w, 7);
    c.fillStyle = 'rgba(60,34,14,0.45)';
    for (let bx = x + 10; bx < x + w; bx += 12) c.fillRect(bx, y + 1, 1.5, 6);
    c.fillStyle = PAL.wood;
    c.fillRect(x, y + 7, w, 17);
    grain(c, x, y + 8, w, 14, 271, Math.round(w / 7), 'rgba(40,20,8,0.28)', 'rgba(255,230,190,0.16)');
    c.fillStyle = 'rgba(255,236,200,0.3)';
    c.fillRect(x, y + 7, w, 2);
    c.fillStyle = PAL.ironDark;
    for (let bx = x + 16; bx < x + w - 8; bx += 58) {
        c.beginPath();
        c.arc(bx, y + 16, 2.6, 0, TAU);
        c.fill();
    }

    const cw = SLABS[S_CATWALK];
    c.fillStyle = 'rgba(40,18,6,0.26)';
    c.fillRect(cw.x, y, cw.w, 7);

    for (const dx of DRIP_X) {
        c.fillStyle = 'rgba(60,36,20,0.4)';
        c.beginPath();
        c.ellipse(dx, y + 3, 26, 3, 0, 0, TAU);
        c.fill();
    }
    c.beginPath();
    c.rect(x, y, w, 24);
    ink(c, 2.5);
    lip(c, x, y, w);
}

function paintCatwalk(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w;

    c.fillStyle = PAL.ironDark;
    for (let bx = x + 40; bx < x + w - 20; bx += 100) {
        c.beginPath();
        c.moveTo(bx - 3, y + 22);
        c.lineTo(bx + 3, y + 22);
        c.lineTo(bx + 3, y + 40);
        c.lineTo(bx - 20, y + 22);
        c.closePath();
        c.fill();
    }
    c.fillStyle = PAL.bleach;
    c.fillRect(x, y, w, 7);
    c.fillStyle = 'rgba(60,34,14,0.45)';
    for (let bx = x + 8; bx < x + w; bx += 12) c.fillRect(bx, y + 1, 1.5, 6);
    c.fillStyle = PAL.woodDark;
    c.fillRect(x, y + 7, w, 17);
    grain(c, x, y + 8, w, 14, 283, Math.round(w / 7), 'rgba(20,10,4,0.3)', 'rgba(255,230,190,0.14)');

    const L = SLABS[S_LID];
    c.fillStyle = 'rgba(40,18,6,0.3)';
    c.fillRect(L.x, y, L.w, 24);
    c.beginPath();
    c.rect(x, y, w, 24);
    ink(c, 2.5);
    lip(c, x, y, w);
}


function paintLid(c, s) {
    const x = s.x,
        y = s.y,
        w = s.w;
    c.fillStyle = '#6a4a34';
    c.fillRect(x, y, w, 9);
    c.fillStyle = 'rgba(0,0,0,0.25)';
    for (let sx = x + 4; sx < x + w; sx += 16) c.fillRect(sx, y + 3, 2, 6);
    c.fillStyle = PAL.iron;
    c.fillRect(x + 8, y + 9, w - 16, 15);
    c.fillStyle = 'rgba(220,214,204,0.45)';
    c.fillRect(x + 8, y + 10, w - 16, 2);
    c.fillStyle = PAL.ironLit;
    for (let rx = x + 22; rx < x + w - 16; rx += 30) {
        c.beginPath();
        c.arc(rx, y + 17, 2.2, 0, TAU);
        c.fill();
    }
    c.beginPath();
    c.rect(x, y, w, 9);
    c.rect(x + 8, y + 9, w - 16, 15);
    ink(c, 2.5);
    lip(c, x, y, w);
}

function paintSlab(c, i) {
    const s = SLABS[i];
    switch (KIND[i]) {
        case 'street':
            paintStreet(c, s);
            break;
        case 'balcony':
            paintBalcony(c, s, i);
            break;
        case 'awning':
            paintAwning(c, s, i);
            break;
        case 'roof':
            paintCornice(c, s, i);
            break;
        case 'front':
            paintFront(c, s, i);
            break;
        case 'barrel':
            paintBarrel(c, s, i);
            break;
        case 'crates':
            paintCrates(c, s, i);
            break;
        case 'trough':
            paintTrough(c, s, i);
            break;
        case 'pole':
            paintPole(c, s);
            break;
        case 'spout':
            paintSpout(c, s, i);
            break;
        case 'deck':
            paintDeck(c, s);
            break;
        case 'catwalk':
            paintCatwalk(c, s);
            break;
        case 'lid':
            paintLid(c, s);
            break;
        default:
            break;
    }
}
const PAINTERS = SLABS.map((_, i) => (c) => paintSlab(c, i));

const PAD = {
    street: [14, 14, 14],
    balcony: [14, 14, 40],
    awning: [14, 14, 56],
    roof: [16, 14, 48],
    front: [16, 14, 16],
    barrel: [14, 14, 14],
    crates: [14, 14, 14],
    trough: [14, 14, 14],
    pole: [14, 18, 54],
    spout: [22, 14, 72],
    deck: [14, 14, 46],
    catwalk: [14, 14, 44],
    lid: [14, 14, 14],
};
const BOUNDS = SLABS.map((s, i) => {
    const p = PAD[KIND[i]];
    return [s.x - p[0], s.y - p[1], s.w + p[0] * 2, s.h + p[1] + p[2]];
});

const WORDY = SLABS.map((_, i) => KIND[i] === 'front');


const SLAB_KEY = SLABS.map((_, i) => 's' + i);
const BLD_KEY = ['bld0', 'bld1', 'bld2', 'bld3'];
const POLE_KEY = ['pole0', 'pole1'];
let keyLang = null;

function langKeys() {
    const l = currentLang();
    if (l === keyLang) return;
    keyLang = l;
    for (let k = 0; k < BLD_KEY.length; k++) BLD_KEY[k] = 'bld' + k + '.' + l;
    for (let i = 0; i < SLABS.length; i++)
        if (WORDY[i]) {
            SLAB_KEY[i] = 's' + i + '.' + l;
            WORD_KEY[i] = 'w' + i + '.' + l;
        }
    POSTER_KEY[0] = 'posters.' + l;
}




function brace(c, x0, y0, x1, y1) {
    c.lineCap = 'butt';
    c.strokeStyle = PAL.ink;
    c.lineWidth = 15;
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    c.stroke();
    c.strokeStyle = PAL.woodDark;
    c.lineWidth = 11;
    c.stroke();
    c.strokeStyle = 'rgba(255,230,190,0.18)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x0, y0 - 3);
    c.lineTo(x1, y1 - 3);
    c.stroke();
    c.lineCap = 'round';
    c.fillStyle = PAL.ironDark;
    c.beginPath();
    c.arc(x0, y0, 4, 0, TAU);
    c.arc(x1, y1, 4, 0, TAU);
    c.fill();
}

const STAVE = ['#8e5e3a', '#946440', '#875936', '#9a6a44', '#83563a'];

function paintTower(c) {

    for (const L of LEGS) {
        const [xb, xt, lw] = L;
        c.beginPath();
        c.moveTo(xb - lw / 2, FLOOR);
        c.lineTo(xt - lw * 0.4, LEG_TOP - 4);
        c.lineTo(xt + lw * 0.4, LEG_TOP - 4);
        c.lineTo(xb + lw / 2, FLOOR);
        c.closePath();
        c.fillStyle = PAL.wood;
        c.fill();
        c.save();
        c.clip();
        grain(c, Math.min(xb, xt) - lw, LEG_TOP, Math.abs(xb - xt) + lw * 2, FLOOR - LEG_TOP, xb, 120, 'rgba(40,20,8,0.3)', 'rgba(255,230,190,0.14)');

        const g = c.createLinearGradient(xb - lw, 0, xb + lw, 0);
        g.addColorStop(0, 'rgba(255,236,200,0.2)');
        g.addColorStop(0.5, 'rgba(255,236,200,0)');
        g.addColorStop(1, 'rgba(30,14,4,0.35)');
        c.fillStyle = g;
        c.fillRect(Math.min(xb, xt) - lw, LEG_TOP, Math.abs(xb - xt) + lw * 2, FLOOR - LEG_TOP);
        c.restore();
        ink(c, 2.5);

        rrect(c, xb - 30, FLOOR - 26, 60, 28, 4);
        c.fillStyle = PAL.stone;
        c.fill();
        ink(c, 2);
        c.fillStyle = 'rgba(255,255,240,0.3)';
        c.fillRect(xb - 27, FLOOR - 25, 54, 3);
    }

    for (let a = 0; a < 3; a++) {
        for (const [ya, yb] of [
                [1872, 2168],
                [1516, 1830]
            ]) {
            brace(c, legX(LEGS[a], ya), ya, legX(LEGS[a + 1], yb), yb);
            brace(c, legX(LEGS[a], yb), yb, legX(LEGS[a + 1], ya), ya);
        }
    }

    const lx0 = 2090,
        lx1 = 2120;
    c.strokeStyle = PAL.woodDark;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(lx0, 1840);
    c.lineTo(lx0, 1500);
    c.moveTo(lx1, 1840);
    c.lineTo(lx1, 1500);
    c.stroke();
    c.lineWidth = 4;
    c.beginPath();
    for (let ry = 1826; ry > 1506; ry -= 26) {
        c.moveTo(lx0, ry);
        c.lineTo(lx1, ry);
    }
    c.stroke();


    const tx = TANK_X0,
        tw = TANK_X1 - TANK_X0,
        ty = TANK_TOP,
        th = TANK_BOT - TANK_TOP;
    const R = tw / 2,
        cx = tx + R;
    c.fillStyle = STAVE[0];
    c.fillRect(tx, ty, tw, th);

    const N = 26;
    for (let k = 0; k < N; k++) {
        const a0 = -Math.PI / 2 + k * Math.PI / N,
            a1 = a0 + Math.PI / N;
        const x0 = cx + Math.sin(a0) * R,
            x1 = cx + Math.sin(a1) * R;
        c.fillStyle = STAVE[(nz(k, 500) * STAVE.length) | 0];
        c.fillRect(x0, ty, x1 - x0, th);
        c.fillStyle = 'rgba(40,18,6,0.4)';
        c.fillRect(x1 - 1, ty, 1.5, th);
    }
    grain(c, tx, ty, tw, th, 510, 260, 'rgba(40,20,8,0.16)', 'rgba(255,230,190,0.1)');

    for (let q = 0; q < 16; q++) {
        const sx = tx + 20 + nz(q, 520) * (tw - 40),
            sy = ty + 20 + nz(q, 521) * 120;
        const g = c.createLinearGradient(0, sy, 0, sy + 90 + nz(q, 522) * 120);
        g.addColorStop(0, 'rgba(40,24,12,0.3)');
        g.addColorStop(1, 'rgba(40,24,12,0)');
        c.fillStyle = g;
        c.fillRect(sx, sy, 4 + nz(q, 523) * 8, 210);
    }

    const name = 'DUSTWATER';
    c.font = `900 50px ${SIGN_FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const span = 1.5;
    for (let k = 0; k < name.length; k++) {
        const a = -span / 2 + span * (k + 0.5) / name.length;
        c.save();
        c.translate(cx + Math.sin(a) * R, 1276);
        c.scale(Math.cos(a), 1);
        c.fillStyle = 'rgba(40,20,8,0.35)';
        c.fillText(name[k], 2, 3);
        c.fillStyle = 'rgba(246,236,210,0.9)';
        c.fillText(name[k], 0, 0);
        c.restore();
    }

    cylinder(c, tx, ty, tw, th, 1.15);
    vshade(c, tx, ty, tw, 46, 'rgba(30,14,4,0.5)', 'rgba(30,14,4,0)');

    for (const hy of [1178, 1236, 1318, 1378, 1438]) {
        c.fillStyle = PAL.iron;
        c.fillRect(tx - 2, hy, tw + 4, 9);
        c.fillStyle = 'rgba(220,214,204,0.4)';
        c.fillRect(tx, hy + 1, tw, 1.6);
        c.fillStyle = 'rgba(0,0,0,0.3)';
        c.fillRect(tx, hy + 9, tw, 3);
        const lug = cx + (nz(hy, 530) - 0.5) * R * 1.1;
        c.fillStyle = PAL.ironDark;
        c.fillRect(lug - 10, hy - 3, 20, 15);
        c.fillStyle = PAL.ironLit;
        c.fillRect(lug - 6, hy + 2, 3, 3);
        c.fillRect(lug + 3, hy + 2, 3, 3);
    }
    c.beginPath();
    c.rect(tx, ty, tw, th);
    ink(c, 3);

    const kx0 = TANK_X1 - 82,
        kx1 = TANK_X1 - 54;
    c.strokeStyle = PAL.ironDark;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(kx0, TANK_BOT);
    c.lineTo(kx0, TANK_TOP - 4);
    c.moveTo(kx1, TANK_BOT);
    c.lineTo(kx1, TANK_TOP - 4);
    for (let ry = TANK_BOT - 16; ry > TANK_TOP; ry -= 24) {
        c.moveTo(kx0, ry);
        c.lineTo(kx1, ry);
    }
    c.stroke();

    for (const [p0, p1] of [
            [SLABS[S_SPOUT].x + SLABS[S_SPOUT].w - 6, tx + 8],
            [tx + tw - 8, SLABS[S_SPOUT + 1].x + 6]
        ]) {
        rrect(c, p0, 1302, p1 - p0, 20, 8);
        c.fillStyle = PAL.iron;
        c.fill();
        vshade(c, p0, 1302, p1 - p0, 20, 'rgba(230,224,214,0.4)', 'rgba(0,0,0,0.4)');
        rrect(c, p0, 1302, p1 - p0, 20, 8);
        ink(c, 2);
    }
    for (const fx of [tx - 6, tx + tw - 8]) {
        c.fillStyle = PAL.ironDark;
        c.fillRect(fx, 1292, 14, 40);
    }

    c.fillStyle = PAL.ironDark;
    const cw = SLABS[S_CATWALK];
    for (let px = cw.x + 10; px <= cw.x + cw.w - 10; px += 80) c.fillRect(px - 2.5, 1404, 5, 76);
    c.fillRect(cw.x + 6, 1402, cw.w - 12, 5);
    c.fillRect(cw.x + 6, 1440, cw.w - 12, 3);


    const bl = SLABS[S_LID].x - 8,
        br = SLABS[S_LID].x + SLABS[S_LID].w + 8,
        by = SLABS[S_LID].y + 1;
    const hwAt = (y) => (br - bl) / 2 * (y - ROOF_APEX) / (by - ROOF_APEX);
    c.save();
    c.beginPath();
    c.moveTo(bl, by);
    c.lineTo(MID, ROOF_APEX);
    c.lineTo(br, by);
    c.closePath();
    c.clip();
    c.fillStyle = '#7a4c30';
    c.fillRect(bl, ROOF_APEX, br - bl, by - ROOF_APEX);
    const rowH = 20;
    for (let r = 0, y1 = by; y1 > ROOF_APEX; r++, y1 -= rowH) {
        const hw = hwAt(y1);
        c.fillStyle = r & 1 ? '#80503a' : '#744830';
        c.fillRect(MID - hw, y1 - rowH, hw * 2, rowH);

        c.fillStyle = 'rgba(30,12,4,0.35)';
        const sw = 18;
        for (let sx = MID - hw + ((r & 1) ? sw / 2 : 0); sx < MID + hw; sx += sw) {
            c.beginPath();
            c.arc(sx + sw / 2, y1 - 3, sw / 2, 0, Math.PI);
            c.fill();
            c.fillRect(sx, y1 - rowH + 2, 1.5, rowH - 4);
        }
        c.fillStyle = 'rgba(255,230,190,0.15)';
        c.fillRect(MID - hw, y1 - rowH, hw * 2, 2);
    }

    const rg = c.createLinearGradient(bl, 0, br, 0);
    rg.addColorStop(0, 'rgba(30,12,4,0.5)');
    rg.addColorStop(0.35, 'rgba(255,236,200,0.18)');
    rg.addColorStop(0.55, 'rgba(255,236,200,0.08)');
    rg.addColorStop(1, 'rgba(30,12,4,0.55)');
    c.fillStyle = rg;
    c.fillRect(bl, ROOF_APEX, br - bl, by - ROOF_APEX);
    vshade(c, bl, ROOF_APEX, br - bl, by - ROOF_APEX, 'rgba(255,244,214,0.3)', 'rgba(255,244,214,0)');
    c.restore();
    c.beginPath();
    c.moveTo(bl, by);
    c.lineTo(MID, ROOF_APEX);
    c.lineTo(br, by);
    ink(c, 3);

    c.fillStyle = PAL.ironDark;
    c.fillRect(MID - 2.5, VANE_Y - 26, 5, ROOF_APEX - VANE_Y + 30);
    c.beginPath();
    c.arc(MID, ROOF_APEX - 6, 11, 0, TAU);
    c.fillStyle = PAL.gold;
    c.fill();
    ink(c, 2);

    c.strokeStyle = PAL.ironDark;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(MID - 30, VANE_Y + 22);
    c.lineTo(MID + 30, VANE_Y + 22);
    c.stroke();
}


function paintPoleAt(c, px) {
    c.beginPath();
    c.moveTo(px - 10, FLOOR);
    c.lineTo(px - 8, 1500);
    c.lineTo(px + 8, 1500);
    c.lineTo(px + 10, FLOOR);
    c.closePath();
    c.fillStyle = '#8a7560';
    c.fill();
    c.save();
    c.clip();
    grain(c, px - 12, 1500, 24, FLOOR - 1500, px, 90, 'rgba(40,24,12,0.35)', 'rgba(255,240,220,0.2)');
    const g = c.createLinearGradient(px - 10, 0, px + 10, 0);
    g.addColorStop(0, 'rgba(255,240,220,0.2)');
    g.addColorStop(1, 'rgba(30,14,4,0.4)');
    c.fillStyle = g;
    c.fillRect(px - 12, 1500, 24, FLOOR - 1500);
    c.restore();
    ink(c, 2.2);

    c.fillStyle = PAL.ironDark;
    for (let sy = 1620, k = 0; sy < 2080; sy += 44, k++) c.fillRect(k & 1 ? px + 8 : px - 20, sy, 12, 3);
}
const POLE_PAINTERS = POLE_X.map((px) => (c) => paintPoleAt(c, px));


const CACTI = [
    [120, 2080, 1.1],
    [980, 2096, 0.8],
    [1860, 2092, 0.9],
    [2560, 2098, 0.7],
    [3420, 2090, 1],
    [4300, 2084, 1.15],
    [-120, 2100, 0.9],
    [4540, 2096, 0.8]
];
const MILL_X = 1300,
    MILL_Y = 1300;

function saguaro(c, x, base, k) {
    const hgt = 170 * k,
        tw = 22 * k;
    c.fillStyle = '#7f9a6a';
    rrect(c, x - tw / 2, base - hgt, tw, hgt, tw / 2);
    c.fill();

    rrect(c, x - tw / 2 - 30 * k, base - hgt * 0.62, 30 * k, 14 * k, 7 * k);
    c.fill();
    rrect(c, x - tw / 2 - 30 * k, base - hgt * 0.95, 14 * k, hgt * 0.36, 7 * k);
    c.fill();
    rrect(c, x + tw / 2, base - hgt * 0.48, 26 * k, 13 * k, 6 * k);
    c.fill();
    rrect(c, x + tw / 2 + 13 * k, base - hgt * 0.76, 13 * k, hgt * 0.32, 6 * k);
    c.fill();
    c.fillStyle = 'rgba(40,60,30,0.25)';
    c.fillRect(x + tw * 0.1, base - hgt + 8, tw * 0.3, hgt - 8);
}

function paintBackTown(c) {
    const wall = PAL.far,
        dark = PAL.farDark,
        roof = PAL.farRoof;

    c.fillStyle = '#e3d6bd';
    c.fillRect(540, 1840, 200, BACK_BASE - 1840);
    c.fillStyle = roof;
    c.beginPath();
    c.moveTo(526, 1846);
    c.lineTo(640, 1760);
    c.lineTo(754, 1846);
    c.closePath();
    c.fill();
    c.fillStyle = '#e8dcc4';
    c.fillRect(612, 1600, 56, 250);
    c.fillStyle = roof;
    c.beginPath();
    c.moveTo(604, 1604);
    c.lineTo(640, 1470);
    c.lineTo(676, 1604);
    c.closePath();
    c.fill();
    c.fillStyle = dark;
    c.fillRect(638, 1432, 4, 40);
    c.fillRect(626, 1444, 28, 4);
    c.beginPath();
    c.arc(640, 1650, 12, Math.PI, 0);
    c.lineTo(652, 1676);
    c.lineTo(628, 1676);
    c.closePath();
    c.fill();
    archRect(c, 620, 1940, 40, 72);
    c.fill();

    c.fillStyle = '#c98f76';
    c.fillRect(3420, 1880, 320, BACK_BASE - 1880);
    c.fillStyle = roof;
    c.beginPath();
    c.moveTo(3404, 1886);
    c.lineTo(3450, 1810);
    c.lineTo(3580, 1762);
    c.lineTo(3710, 1810);
    c.lineTo(3756, 1886);
    c.closePath();
    c.fill();
    c.fillStyle = dark;
    c.fillRect(3540, 1966, 80, BACK_BASE - 1966);
    c.fillRect(3560, 1830, 40, 34);

    const ROW = [
        [300, 190, 1930],
        [1060, 170, 1900],
        [1480, 210, 1950],
        [2860, 190, 1924],
        [3180, 150, 1960],
        [3900, 200, 1916],
        [4180, 170, 1944]
    ];
    for (const [x, w, top] of ROW) {
        c.fillStyle = wall;
        c.fillRect(x, top, w, BACK_BASE - top);
        c.fillStyle = dark;
        c.fillRect(x - 4, top, w + 8, 8);
        for (let wx = x + 22; wx < x + w - 30; wx += 56) c.fillRect(wx, top + 34, 26, 36);
    }

    c.strokeStyle = dark;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(MILL_X - 56, BACK_BASE);
    c.lineTo(MILL_X - 8, MILL_Y + 30);
    c.moveTo(MILL_X + 56, BACK_BASE);
    c.lineTo(MILL_X + 8, MILL_Y + 30);
    c.stroke();
    c.lineWidth = 2.5;
    c.beginPath();
    for (let y = BACK_BASE - 20, k = 0; y > MILL_Y + 60; y -= 90, k++) {
        const f0 = (y - (MILL_Y + 30)) / (BACK_BASE - MILL_Y - 30),
            f1 = (y - 90 - (MILL_Y + 30)) / (BACK_BASE - MILL_Y - 30);
        const w0 = 8 + 48 * f0,
            w1 = 8 + 48 * Math.max(0, f1);
        c.moveTo(MILL_X - w0, y);
        c.lineTo(MILL_X + w0, y);
        c.moveTo(MILL_X - w0, y);
        c.lineTo(MILL_X + w1, y - 90);
        c.moveTo(MILL_X + w0, y);
        c.lineTo(MILL_X - w1, y - 90);
    }
    c.stroke();
    c.fillStyle = dark;
    c.fillRect(MILL_X - 6, MILL_Y - 6, 70, 10);
    c.beginPath();
    c.moveTo(MILL_X + 60, MILL_Y - 40);
    c.lineTo(MILL_X + 120, MILL_Y - 20);
    c.lineTo(MILL_X + 120, MILL_Y + 22);
    c.lineTo(MILL_X + 60, MILL_Y + 10);
    c.closePath();
    c.fill();

    for (const [x, base, k] of CACTI) saguaro(c, x, base, k);
    c.fillStyle = dark;
    for (let px = -200; px < W + 200; px += 330) c.fillRect(px, BACK_BASE - 150, 5, 150);
    c.strokeStyle = 'rgba(120,96,80,0.5)';
    c.lineWidth = 1.5;
    c.beginPath();
    for (let px = -200; px < W; px += 330) {
        c.moveTo(px + 2, BACK_BASE - 146);
        c.quadraticCurveTo(px + 167, BACK_BASE - 120, px + 332, BACK_BASE - 146);
    }
    c.stroke();

    c.fillStyle = 'rgba(246,230,200,0.22)';
    c.fillRect(-300, 1400, W + 600, BACK_BASE - 1400 + 20);
}




const PLATE_SRC = 'assets/maps/highnoon-desert.webp';
const PLATE_HZ = 0.7578;

function plate() {
    return mapImage(PLATE_SRC);
}


const MESAS_FAR = [
    [-300, 420, 1560, 30],
    [700, 1150, 1640, 22],
    [1500, 1760, 1700, 16],
    [2500, 3020, 1600, 28],
    [3380, 3640, 1690, 18],
    [3900, 4700, 1540, 34]
];
const MESAS_NEAR = [
    [-300, 260, 1720, 22],
    [520, 880, 1800, 14],
    [1250, 1420, 1760, 12],
    [2900, 3120, 1790, 14],
    [3700, 4000, 1760, 16],
    [4200, 4700, 1700, 26]
];

function mesa(c, x0, x1, top, cap, col, capCol, salt) {
    const base = HORIZON + 8;
    c.beginPath();
    c.moveTo(x0 - 120, base);

    c.quadraticCurveTo(x0 - 40, base - 20, x0, top + cap + 60);
    c.lineTo(x0 + 6, top + cap);
    c.lineTo(x0 + 14, top);
    for (let xx = x0 + 14, k = 0; xx < x1 - 14; xx += 40, k++) c.lineTo(xx, top + (nz(k, salt) - 0.5) * 6);
    c.lineTo(x1 - 14, top);
    c.lineTo(x1 - 6, top + cap);
    c.lineTo(x1, top + cap + 60);
    c.quadraticCurveTo(x1 + 40, base - 20, x1 + 120, base);
    c.closePath();
    c.fillStyle = col;
    c.fill();

    c.save();
    c.clip();
    c.fillStyle = capCol;
    c.fillRect(x0 - 120, top - 10, x1 - x0 + 240, cap + 10);
    c.fillStyle = 'rgba(80,30,20,0.12)';
    for (let q = 0; q < (x1 - x0) / 60; q++) c.fillRect(x0 + 20 + nz(q, salt + 1) * (x1 - x0 - 40), top + cap, 5 + nz(q, salt + 2) * 8, base - top);
    c.restore();
}

function paintDesert(c) {

    for (let q = 0; q < MESAS_FAR.length; q++) {
        const [x0, x1, top, cap] = MESAS_FAR[q];
        mesa(c, x0, x1, top, cap, '#d9a58c', '#e8bda2', 600 + q * 7);
    }

    const hz = c.createLinearGradient(0, 1500, 0, HORIZON + 10);
    hz.addColorStop(0, 'rgba(244,228,200,0)');
    hz.addColorStop(1, 'rgba(244,228,200,0.55)');
    c.fillStyle = hz;
    c.fillRect(-400, 1500, W + 800, HORIZON - 1500 + 10);
    for (let q = 0; q < MESAS_NEAR.length; q++) {
        const [x0, x1, top, cap] = MESAS_NEAR[q];
        mesa(c, x0, x1, top, cap, '#c9795a', '#dc9372', 700 + q * 7);
    }

    const g = c.createLinearGradient(0, HORIZON, 0, H);
    g.addColorStop(0, '#ecd2a4');
    g.addColorStop(0.2, '#e2bb84');
    g.addColorStop(1, '#c99a62');
    c.fillStyle = g;
    c.fillRect(-400, HORIZON, W + 800, H - HORIZON);

    for (let q = 0; q < 260; q++) {
        const y = HORIZON + 6 + Math.pow(nz(q, 800), 1.6) * (H - HORIZON - 10);
        const k = 0.4 + (y - HORIZON) / 300;
        c.fillStyle = nz(q, 801) < 0.5 ? 'rgba(130,120,80,0.5)' : 'rgba(150,110,70,0.4)';
        c.beginPath();
        c.ellipse(-400 + nz(q, 802) * (W + 800), y, 7 * k, 3 * k, 0, 0, TAU);
        c.fill();
    }
}





const CLOUDS = [];
for (let q = 0; q < 6; q++) CLOUDS.push(160 + nz(q, 900) * 460, 300 + nz(q, 901) * 380, 22 + nz(q, 902) * 24, 4 + nz(q, 903) * 7, nz(q, 904), 0.4 + nz(q, 905) * 0.35);

const VULTURES = [1250, 560, 140, 0.22, 0, 1.2, 3150, 470, 170, -0.18, 2, 1.35, 2350, 330, 100, 0.27, 4, 1];

const DUST = [];
for (let q = 0; q < 7; q++) DUST.push(FLOOR - 10 - nz(q, 910) * 34, 180 + nz(q, 911) * 260, 12 + nz(q, 912) * 16, 60 + nz(q, 913) * 70, nz(q, 914), 0.07 + nz(q, 915) * 0.07);

const WEEDS = [31, 12, 36, 4, 47, 16, 28, 21];

const HANGER_FONT = '900 28px ' + SIGN_FONT;
const HANGERS = [BUILDINGS[0].sign, 0.3, 0, BUILDINGS[1].sign, 1.9, 1, BUILDINGS[2].sign, 3.4, 2, BUILDINGS[3].sign, 5.1, 3];

const CROWS = [0, 0.56, 0.4, 3, 0.38, 2.2];


let cloudCv = null;

function cloud() {
    if (cloudCv !== null) return cloudCv || null;
    cloudCv = false;
    if (typeof document === 'undefined' || !document.createElement) return null;
    try {
        const CW = 512,
            CH = 96,
            cv = document.createElement('canvas');
        cv.width = CW;
        cv.height = CH;
        const c = cv.getContext('2d');
        if (!c) return null;
        for (let q = 0; q < 22; q++) {
            const u = 0.14 + nz(q, 930) * 0.72;
            const env = Math.sin(Math.PI * u);
            const x = u * CW,
                y = CH * (0.5 + (nz(q, 931) - 0.5) * 0.3 * env);
            const r = CH * (0.16 + 0.28 * env * (0.5 + nz(q, 932) * 0.5));
            const g = c.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, 'rgba(255,255,255,0.42)');
            g.addColorStop(0.55, 'rgba(255,255,255,0.18)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = g;
            c.save();
            c.translate(x, y);
            c.scale(2.6, 1);
            c.translate(-x, -y);
            c.fillRect(x - r, y - r, r * 2, r * 2);
            c.restore();
        }
        cloudCv = cv;
    } catch (e) {
        cloudCv = false;
    }
    return cloudCv || null;
}

let weedCv = null;
const WEED_COLS = ['#8a6a3a', '#a88452', '#6a4c28'];

function weed() {
    if (weedCv !== null) return weedCv || null;
    weedCv = false;
    if (typeof document === 'undefined' || !document.createElement) return null;
    try {
        const S = 120,
            cv = document.createElement('canvas');
        cv.width = S;
        cv.height = S;
        const c = cv.getContext('2d');
        if (!c) return null;
        c.translate(S / 2, S / 2);
        c.lineCap = 'round';
        for (let q = 0; q < 80; q++) {
            const a0 = nz(q, 920) * TAU,
                r0 = 14 + nz(q, 921) * 40,
                sweep = 0.8 + nz(q, 922) * 2.2;
            const ox = (nz(q, 923) - 0.5) * 24,
                oy = (nz(q, 924) - 0.5) * 24;
            c.strokeStyle = WEED_COLS[(nz(q, 925) * 3) | 0];
            c.lineWidth = 1.2 + nz(q, 926) * 1.8;
            c.beginPath();
            c.arc(ox, oy, r0 * 0.7, a0, a0 + sweep);
            c.stroke();
        }
        weedCv = cv;
    } catch (e) {
        weedCv = false;
    }
    return weedCv || null;
}



const WIRE_N = 7;
const WIRES = []; {
    const l = SLABS[S_POLE],
        r = SLABS[S_POLE + 1];
    const fl = SLABS[S_FRONT_OUT],
        fi = SLABS[S_FRONT_IN];
    const fr = SLABS[S_FRONT_OUT + 1],
        fir = SLABS[S_FRONT_IN + 1];
    WIRES.push(l.x + 9, l.y - 6, fl.x + fl.w - 6, fl.y + 40, 38, S_POLE, S_FRONT_OUT);
    WIRES.push(l.x + l.w - 9, l.y - 6, fi.x + 6, fi.y + 40, 40, S_POLE, S_FRONT_IN);
    WIRES.push(r.x + 9, r.y - 6, fir.x + fir.w - 6, fir.y + 40, 40, S_POLE + 1, S_FRONT_IN + 1);
    WIRES.push(r.x + r.w - 9, r.y - 6, fr.x + 6, fr.y + 40, 38, S_POLE + 1, S_FRONT_OUT + 1);
}
const PT = [0, 0];

function wireAt(map, k, u) {
    const b = k * WIRE_N;
    const x0 = WIRES[b] + slideOf(map, WIRES[b + 5]).ox,
        x1 = WIRES[b + 2] + slideOf(map, WIRES[b + 6]).ox;
    const y0 = WIRES[b + 1],
        y1 = WIRES[b + 3],
        sag = WIRES[b + 4];
    PT[0] = x0 + (x1 - x0) * u;
    PT[1] = y0 + (y1 - y0) * u + sag * 4 * u * (1 - u);
    return PT;
}




function cache(map) {
    return once(map, () => ({
        doors: 0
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

function skyGrad(ctx, c) {
    return grad(ctx, c, 'sky', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, H);
        lg.addColorStop(0, PAL.sky0);
        lg.addColorStop(0.22, PAL.sky1);
        lg.addColorStop(0.5, PAL.sky2);
        lg.addColorStop(0.7, PAL.sky3);
        lg.addColorStop(0.79, PAL.sky4);
        lg.addColorStop(1, PAL.sky5);
        return lg;
    });
}

function sunGrad(ctx, c) {
    return grad(ctx, c, 'sun', (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, 'rgba(255,253,240,0.95)');
        rg.addColorStop(0.07, 'rgba(255,251,232,0.85)');
        rg.addColorStop(0.14, 'rgba(255,246,214,0.42)');
        rg.addColorStop(0.36, 'rgba(255,240,204,0.14)');
        rg.addColorStop(1, 'rgba(255,240,204,0)');
        return rg;
    });
}

function hazeGrad(ctx, c) {
    return grad(ctx, c, 'haze', (g) => {
        const lg = g.createLinearGradient(0, 1300, 0, FLOOR);
        lg.addColorStop(0, 'rgba(248,236,214,0)');
        lg.addColorStop(0.62, 'rgba(248,236,214,0.26)');
        lg.addColorStop(0.9, 'rgba(248,236,214,0.18)');
        lg.addColorStop(1, 'rgba(248,236,214,0.1)');
        return lg;
    });
}

function voidGrad(ctx, c) {
    return grad(ctx, c, 'void', (g) => {
        const lg = g.createLinearGradient(0, FLOOR - 80, 0, H);
        lg.addColorStop(0, 'rgba(120,64,36,0)');
        lg.addColorStop(0.3, 'rgba(98,50,28,0.85)');
        lg.addColorStop(1, '#2a140a');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1500, 700, MID, 1500, 3000);
        rg.addColorStop(0, 'rgba(90,46,16,0)');
        rg.addColorStop(1, 'rgba(90,46,16,0.3)');
        return rg;
    });
}







const tierOf = (game) => (game && game.q && game.q.tier) || 0;

const SLIDE = {
    ox: 0,
    oy: 0
};

function slideOf(map, i) {
    const s = map && map.slabs && map.slabs[i];
    SLIDE.ox = (s && s.ox) || 0;
    SLIDE.oy = (s && s.oy) || 0;
    return SLIDE;
}

function drawSun(ctx, c, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1100, 1100);
    ctx.fillStyle = sunGrad(ctx, c);
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    ctx.fillStyle = '#fffef6';
    ctx.beginPath();
    ctx.arc(x, y, 62, 0, TAU);
    ctx.fill();
}

function drawVulture(ctx, x, y, k, flap) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.beginPath();
    ctx.moveTo(-30, -2 + flap);
    ctx.quadraticCurveTo(-16, -12 - flap, -3, 0);
    ctx.lineTo(0, 3);
    ctx.lineTo(3, 0);
    ctx.quadraticCurveTo(16, -12 - flap, 30, -2 + flap);
    ctx.quadraticCurveTo(16, -5 - flap * 0.5, 4, 5);
    ctx.lineTo(0, 9);
    ctx.lineTo(-4, 5);
    ctx.quadraticCurveTo(-16, -5 - flap * 0.5, -30, -2 + flap);
    ctx.fill();
    ctx.restore();
}

function drawTrain(ctx, x, y) {

    ctx.fillRect(x - 6, y - 16, 34, 12);
    ctx.fillRect(x - 22, y - 24, 16, 20);
    ctx.fillRect(x + 18, y - 26, 6, 10);
    ctx.fillRect(x + 15, y - 28, 12, 3);
    ctx.beginPath();
    ctx.moveTo(x + 28, y - 4);
    ctx.lineTo(x + 36, y - 4);
    ctx.lineTo(x + 28, y - 12);
    ctx.fill();
    for (let k = 0; k < 5; k++) ctx.fillRect(x - 54 - k * 32, y - 18, 28, 14);
    ctx.fillRect(x - 210, y - 4, 246, 2);
}

function drawHanger(ctx, x, y, a, kind, B) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.strokeStyle = PAL.ironDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-18, 18);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 18);
    ctx.stroke();
    ctx.fillStyle = B.board;
    ctx.fillRect(-32, 18, 64, 38);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(-32, 18, 64, 38);
    ctx.fillStyle = B.letter;
    if (kind === 0) {
        starPath(ctx, 0, 37, 13, 5, 0.46);
        ctx.fill();
    } else if (kind === 1) {
        ctx.font = HANGER_FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', 0, 38);
    } else if (kind === 2) {
        horseshoe(ctx, 0, 35, 11, 5.5, B.letter);
    } else {

        ctx.fillRect(-10, 28, 18, 20);
        ctx.strokeStyle = B.letter;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(9, 38, 6, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
        ctx.fillStyle = '#fff6de';
        ctx.beginPath();
        ctx.arc(-6, 27, 5, 0, TAU);
        ctx.arc(1, 25, 6, 0, TAU);
        ctx.arc(7, 28, 4, 0, TAU);
        ctx.fill();
    }
    ctx.restore();
}


function drawBatwing(ctx, hx, dir, a, B) {
    const w = 44 * Math.max(0.2, Math.cos(a)),
        y0 = 2050,
        y1 = 2134;
    const x0 = dir > 0 ? hx : hx - w;
    ctx.fillStyle = B.wall;
    ctx.fillRect(x0, y0 + 8, w, y1 - y0 - 8);

    ctx.fillStyle = B.trim;
    ctx.fillRect(x0, y0 + 4, w, 8);
    ctx.fillRect(x0, y1 - 8, w, 8);
    ctx.fillStyle = 'rgba(30,10,4,0.35)';
    for (let ly = y0 + 18; ly < y1 - 12; ly += 9) ctx.fillRect(x0 + 3, ly, w - 6, 3);
    ctx.fillStyle = '#140802';
    ctx.globalAlpha = 0.35 * Math.abs(Math.sin(a));
    ctx.fillRect(x0, y0 + 4, w, y1 - y0 - 4);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(x0, y0 + 4, w, y1 - y0 - 4);
}












const SPR = {
    sheriff: [140, 1220, 700, 984],
    sheriffF: [164, 1220, 232, 262],
    sheriffR: [164, 1466, 472, 64],
    bank: [960, 1220, 640, 984],
    bankF: [1324, 1220, 252, 262],
    bankR: [1144, 1466, 432, 64],
    store: [2800, 1220, 640, 984],
    storeF: [2824, 1220, 252, 262],
    storeR: [2824, 1466, 432, 64],
    saloon: [3560, 1220, 700, 984],
    saloonF: [4004, 1220, 232, 262],
    saloonR: [3764, 1466, 472, 64],
    tower: [1640, 860, 1120, 1344],
    towerL: [1880, 860, 640, 300],
    towerS: [1678, 1286, 224, 110],
    towerS2: [2498, 1286, 224, 110],
    towerC: [1866, 1466, 668, 70],
    towerD: [1606, 1826, 1188, 84],
    barrelW: [606, 1646, 168, 194],
    barrelX: [3626, 1646, 168, 194],
    barrelB: [986, 1646, 168, 194],
    barrelT: [1706, 1646, 188, 194],
    crates: [786, 2006, 188, 194],
    cratesT: [3426, 2006, 188, 194],
    trough: [1446, 2006, 188, 194],
    hay: [2766, 2006, 188, 194],
    hang2: [-40, -4, 80, 66],
    pole: [806, 1462, 168, 742],
    tile: [0, 0, 560, 300],
};
const SPR_SRC = {};
for (const k in SPR) SPR_SRC[k] = `assets/maps/highnoon-${k}.webp`;
const spr = (k) => mapImage(SPR_SRC[k]);

function paintedReady() {
    let ok = true;
    for (const k in SPR)
        if (!spr(k)) ok = false;
    return ok;
}


const PIECE_OF = SLABS.map(() => []);

function piece(i, k, base, flip) {
    const r = SPR[k];
    let x = r[0] + SLABS[flip ? i - 1 : i].x - SLABS[base].x;
    if (flip) x = W - x - r[2];
    const P = [k, x, r[1], r[2], r[3], !!flip, 'p' + i, null];
    P[7] = (c) => blitSprite(c, P);
    PIECE_OF[i].push(P);
}
piece(S_ROOF_OUT, 'sheriffR', S_ROOF_OUT);
piece(S_ROOF_OUT + 1, 'saloonR', S_ROOF_OUT + 1);
piece(S_FRONT_OUT, 'sheriffF', S_FRONT_OUT);
piece(S_FRONT_OUT + 1, 'saloonF', S_FRONT_OUT + 1);
piece(S_ROOF_IN, 'bankR', S_ROOF_IN);
piece(S_ROOF_IN + 1, 'storeR', S_ROOF_IN + 1);
piece(S_FRONT_IN, 'bankF', S_FRONT_IN);
piece(S_FRONT_IN + 1, 'storeF', S_FRONT_IN + 1);
piece(S_RAIN, 'barrelW', S_RAIN);
piece(S_RAIN + 1, 'barrelX', S_RAIN + 1);
piece(S_AWN_BARREL, 'barrelB', S_AWN_BARREL);
piece(S_AWN_BARREL + 1, 'barrelX', S_RAIN + 1);
piece(S_TOWER_BARREL, 'barrelT', S_TOWER_BARREL);
piece(S_TOWER_BARREL + 1, 'barrelT', S_TOWER_BARREL, true);
piece(S_CRATES, 'crates', S_CRATES);
piece(S_CRATES + 1, 'cratesT', S_CRATES + 1);
piece(S_TROUGH, 'trough', S_TROUGH);
piece(S_TROUGH + 1, 'hay', S_TROUGH + 1);
piece(S_SPOUT, 'towerS', S_SPOUT);
piece(S_SPOUT + 1, 'towerS2', S_SPOUT + 1);
piece(S_DECK, 'towerD', S_DECK);
piece(S_CATWALK, 'towerC', S_CATWALK);
piece(S_LID, 'towerL', S_LID);
const BLD_SPR = ['sheriff', 'bank', 'store', 'saloon'];


const BODY_KEY = BLD_SPR.map((k) => 'pb.' + k);
const BODY_PAINTERS = BLD_SPR.map((k) => (c) => {
    const r = SPR[k];
    c.drawImage(spr(k), r[0], r[1], r[2], r[3]);
});
const TOWER_PAINTER = (c) => {
    const r = SPR.tower;
    c.drawImage(spr('tower'), r[0], r[1], r[2], r[3]);
};
const POLE_KEYS = [
    ['pp0', 'pa0'],
    ['pp1', 'pa1']
];
const POLE_P = [
    [(c) => paintPole2(c, 0, false), (c) => paintPole2(c, 0, true)],
    [(c) => paintPole2(c, 1, false), (c) => paintPole2(c, 1, true)]
];

const ARM_H = 72;

const WORD_KEY = SLABS.map((_, i) => 'w' + i);
const WORD_PAINTERS = SLABS.map((_, i) => (c) => frontWords(c, i));
const POSTER_KEY = ['posters'];

function frontWords(c, i) {
    const s = SLABS[i],
        id = BLD_OF[i],
        B = BLD[id];
    const x = s.x,
        y = s.y,
        w = s.w;
    const text = tr(SIGN[id]);
    if (id === 'sheriff') signWords(c, text, x + w / 2, y + 54, w - 58, 40, 30, B.letter, null);
    else if (id === 'saloon') signWords(c, text, x + w / 2, y + 61, w - 52, 46, 34, B.letter, '#1a0e08');
    else if (id === 'bank') signWords(c, text, x + w / 2, y + 62, w - 54, 44, 36, B.letter, '#1a2a20');
    else signWords(c, text, x + w / 2, y + 70, w - 44, 76, 30, B.letter, null);
}

function paintPosters(c) {
    poster(c, 356, 1996, 46, 60, 11);
    poster(c, 584, 2008, 44, 58, 23);
}


function blitSprite(c, P) {
    const im = spr(P[0]);
    const x = P[1],
        y = P[2],
        w = P[3],
        h = P[4];
    if (!P[5]) {
        c.drawImage(im, x, y, w, h);
        return;
    }
    c.save();
    c.translate(x + w, y);
    c.scale(-1, 1);
    c.drawImage(im, 0, 0, w, h);
    c.restore();
}

function drawPiece(ctx, game, owner, P, ox, oy) {
    const x = P[1] + ox,
        y = P[2] + oy;
    if (!inCull(game, x, y, P[3], P[4])) return;
    if (ox || oy) {
        ctx.save();
        ctx.translate(ox, oy);
    }
    bakedLayer(ctx, game, owner, P[6], P[1], P[2], P[3], P[4], 1, P[7]);
    if (ox || oy) ctx.restore();
}


function paintPole2(c, k, arm) {
    const im = spr('pole');
    const r = SPR.pole;
    const h = arm ? ARM_H : r[3];
    const x = k ? W - r[0] - r[2] : r[0];
    const sh = im.naturalHeight * h / r[3];
    if (!k) {
        c.drawImage(im, 0, 0, im.naturalWidth, sh, x, r[1], r[2], h);
        return;
    }
    c.save();
    c.translate(x + r[2], r[1]);
    c.scale(-1, 1);
    c.drawImage(im, 0, 0, im.naturalWidth, sh, 0, 0, r[2], h);
    c.restore();
}

function drawPole(ctx, game, owner, k, ox, arm) {
    const r = SPR.pole;
    const h = arm ? ARM_H : r[3];
    const x = k ? W - r[0] - r[2] : r[0];
    if (!inCull(game, x + ox, r[1], r[2], h)) return;
    if (ox) {
        ctx.save();
        ctx.translate(ox, 0);
    }
    bakedLayer(ctx, game, owner, POLE_KEYS[k][arm ? 1 : 0], x, r[1], r[2], h, 1, POLE_P[k][arm ? 1 : 0]);
    if (ox) ctx.restore();
}




function paintStreetPainted(c) {
    const s = SLABS[S_STREET];
    const x = s.x,
        y = s.y,
        w = s.w,
        h = s.h;
    const im = spr('tile');
    const tw = SPR.tile[2],
        th = SPR.tile[3];
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    for (let side = 0; side < 2; side++) {
        c.save();
        if (side) {
            c.translate(2 * MID, 0);
            c.scale(-1, 1);
        }
        for (let k = 0, tx = MID; tx < x + w; k++, tx += tw) {
            if (k & 1) {
                c.save();
                c.translate(tx + tw, y);
                c.scale(-1, 1);
                c.drawImage(im, 0, 0, tw, th);
                c.restore();
            } else c.drawImage(im, tx, y, tw, th);
        }
        c.restore();
    }

    for (const [ex, dir] of [
            [x, 1],
            [x + w, -1]
        ]) {
        const g = c.createLinearGradient(ex, 0, ex + dir * 70, 0);
        g.addColorStop(0, 'rgba(30,12,4,0.65)');
        g.addColorStop(1, 'rgba(30,12,4,0)');
        c.fillStyle = g;
        c.fillRect(dir > 0 ? ex : ex - 70, y + 8, 70, h - 8);
    }
    c.restore();
    skull(c, MID + 60, y + 58);
    for (const [b0, b1] of BOARDWALK) boardwalk(c, b0, b1, y);
    for (const [s0, s1] of SHADE) {
        const g = c.createLinearGradient(s0 - 10, 0, s1 + 10, 0);
        const k = 12 / (s1 - s0 + 20);
        g.addColorStop(0, 'rgba(40,18,6,0)');
        g.addColorStop(k, 'rgba(40,18,6,0.3)');
        g.addColorStop(1 - k, 'rgba(40,18,6,0.3)');
        g.addColorStop(1, 'rgba(40,18,6,0)');
        c.fillStyle = g;
        c.fillRect(s0 - 10, y, s1 - s0 + 20, 34);
    }
    for (const i of [S_CRATES, S_CRATES + 1, S_TROUGH, S_TROUGH + 1]) {
        const p = SLABS[i];
        c.fillStyle = 'rgba(40,18,6,0.4)';
        c.beginPath();
        c.ellipse(p.x + p.w / 2, y + 3, p.w * 0.56, 7, 0, 0, TAU);
        c.fill();
    }
    for (let q = 0; q < 46; q++) {
        const gx = x + 30 + nz(q, 370) * (w - 60);
        c.strokeStyle = nz(q, 371) < 0.5 ? '#8a8a4a' : '#a89a5a';
        c.lineWidth = 1.6;
        c.beginPath();
        for (let k = -3; k <= 3; k++) {
            c.moveTo(gx + k * 2, y + 4);
            c.lineTo(gx + k * 4.5, y - 4 - (3 - Math.abs(k)) * 2.4);
        }
        c.stroke();
    }
    c.beginPath();
    c.rect(x, y, w, h);
    ink(c, 3);
    lip(c, x, y, w);
}


export default {
    name: N_('HIGH NOON'),
    images: [PLATE_SRC, ...Object.values(SPR_SRC)],
    music: 'western',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 500,
            y: SPAWN_TOP - 54 - 6
        },
        {
            x: W - 500,
            y: SPAWN_TOP - 54 - 6
        },
    ],


    stims: [{
        x: 1540,
        y: 2020
    }, {
        x: W - 1540,
        y: 2020
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,
    opaqueBack: true,






    drawBack(ctx, game, map) {
        const tm = (game && game.time && game.time.elapsed) || 0;
        const cam = game && game.camera;
        const camX = cam && typeof cam.x === 'number' ? cam.x : MID;
        const camY = cam && typeof cam.y === 'number' ? cam.y : H * 0.5;
        const c = cache(map);
        const owner = map && map.name;
        langKeys();
        const pt = c.painted = paintedReady();
        const tier = tierOf(game);



        ctx.fillStyle = skyGrad(ctx, c);
        ctx.fillRect(0, 0, W, H);
        const px = (camX - MID) * 0.1,
            py = (camY - H * 0.5) * 0.05;
        const img = plate();
        if (img) {
            const pw = W + 700,
                ph = pw * img.naturalHeight / img.naturalWidth;
            ctx.drawImage(img, -350 + px, HORIZON - ph * PLATE_HZ + py, pw, ph);

            ctx.fillStyle = hazeGrad(ctx, c);
            ctx.fillRect(-100, 1300, W + 200, FLOOR - 1300);
        } else {
            ctx.save();
            ctx.translate(px, py);
            bakedLayer(ctx, game, owner, 'desert', -400, 1400, W + 800, H - 1400, 0.35, paintDesert);
            ctx.restore();
        }


        const sx = 2960 + (camX - MID) * 0.03,
            sy = 300 + (camY - H * 0.5) * 0.02;
        if (inCull(game, sx - 1100, sy - 1100, 2200, 2200)) drawSun(ctx, c, sx, sy);
        const cs = cloud();
        if (cs) {
            for (let q = 0; q < CLOUDS.length; q += 6) {
                const len = CLOUDS[q + 1],
                    hh = CLOUDS[q + 2];
                const span = W + len * 2 + 800;
                const x = -len - 400 + ((tm * CLOUDS[q + 3] + CLOUDS[q + 4] * span) % span) + (camX - MID) * 0.04;
                const y = CLOUDS[q];
                if (!inCull(game, x - len, y - hh, len * 2, hh * 2)) continue;
                ctx.globalAlpha = CLOUDS[q + 5];
                ctx.drawImage(cs, x - len, y - hh, len * 2, hh * 2);
            }
            ctx.globalAlpha = 1;
        }


        ctx.fillStyle = 'rgba(90,64,48,0.35)';
        ctx.fillRect(-400 + px, HORIZON + 10 + py, W + 800, 2);
        const trainSpan = W + 1800;
        const tx = -900 + ((tm * 34 + 700) % trainSpan) + px,
            ty = HORIZON + 10 + py;
        if (inCull(game, tx - 240, ty - 120, 300, 130)) {
            ctx.fillStyle = 'rgba(70,52,44,0.78)';
            drawTrain(ctx, tx, ty);

            ctx.fillStyle = 'rgba(250,246,238,0.5)';
            for (let k = 1; k <= (tier === 2 ? 0 : 9); k += tier === 1 ? 2 : 1) {
                const a = k / 9;
                ctx.globalAlpha = 0.55 * (1 - a);
                ctx.beginPath();
                ctx.arc(tx + 21 - k * 20 + Math.sin(tm * 2 + k) * 3, ty - 30 - k * 7 - k * k * 0.6, 5 + k * 2.4, 0, TAU);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }
        const ddx = 900 + ((tm * 14) % (W - 1800)) + px,
            ddy = HORIZON + 44 + py;
        const ddA = Math.max(0, Math.sin(tm * 0.05)) * 0.9;
        if (tier < 2 && ddA > 0.02 && inCull(game, ddx - 80, ddy - 220, 160, 230)) {
            ctx.fillStyle = 'rgba(214,170,120,1)';
            for (let k = 0; k < 7; k++) {
                const f = k / 6;
                ctx.globalAlpha = ddA * (0.2 - f * 0.12);
                ctx.beginPath();
                ctx.ellipse(ddx + Math.sin(tm * 3 + k * 0.9) * (6 + f * 18), ddy - f * 190, 12 + f * 38, 9 + f * 8, 0, 0, TAU);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }


        ctx.fillStyle = 'rgba(52,34,28,0.78)';
        for (let q = 0; q < VULTURES.length; q += 6) {
            const a = VULTURES[q + 4] + tm * VULTURES[q + 3];
            const vx = VULTURES[q] + Math.cos(a) * VULTURES[q + 2] + (camX - MID) * 0.05;
            const vy = VULTURES[q + 1] + Math.sin(a) * VULTURES[q + 2] * 0.35;
            if (!inCull(game, vx - 50, vy - 30, 100, 60)) continue;
            drawVulture(ctx, vx, vy, VULTURES[q + 5], Math.sin(tm * 2.2 + q) * 3);
        }


        const bx = (camX - MID) * 0.2,
            by = (camY - H * 0.5) * 0.1;
        ctx.save();
        ctx.translate(bx, by);
        bakedLayer(ctx, game, owner, 'backtown', -400, 1380, W + 800, BACK_BASE - 1380 + 30, 0.5, paintBackTown);
        const mx = MILL_X,
            my = MILL_Y;
        if (inCull(game, mx - 90 + bx, my - 90 + by, 180, 180)) {
            const ma = tm * (0.9 + 0.3 * Math.sin(tm * 0.21));
            ctx.strokeStyle = PAL.farDark;
            ctx.lineWidth = 6;
            ctx.beginPath();
            for (let k = 0; k < 16; k++) {
                const b = ma + k * TAU / 16;
                ctx.moveTo(mx + Math.cos(b) * 14, my + Math.sin(b) * 14);
                ctx.lineTo(mx + Math.cos(b) * 74, my + Math.sin(b) * 74);
            }
            ctx.stroke();
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(mx, my, 74, 0, TAU);
            ctx.stroke();
            ctx.fillStyle = PAL.farDark;
            ctx.beginPath();
            ctx.arc(mx, my, 12, 0, TAU);
            ctx.fill();
        }
        ctx.restore();



        ctx.fillStyle = voidGrad(ctx, c);
        ctx.fillRect(-120, FLOOR - 80, SLABS[S_STREET].x + 120, H - FLOOR + 200);
        ctx.fillRect(SLABS[S_STREET].x + SLABS[S_STREET].w, FLOOR - 80, W - SLABS[S_STREET].x - SLABS[S_STREET].w + 120, H - FLOOR + 200);
        ctx.fillStyle = PAL.rockDeep;
        ctx.fillRect(SLABS[S_STREET].x, H, SLABS[S_STREET].w, 120);


        for (let k = 0; k < BUILDINGS.length; k++) {
            const b = BUILDINGS[k];
            const sl = slideOf(map, b.slab);
            const ox = sl.ox,
                oy = sl.oy;
            const x0 = b.low[0] - 40,
                x1 = b.low[1] + 40;
            if (!inCull(game, x0 + ox, 1200 + oy, x1 - x0, FLOOR - 1200)) continue;
            ctx.save();
            ctx.translate(ox, oy);
            if (pt) {


                const r = SPR[BLD_SPR[k]];
                bakedLayer(ctx, game, owner, BODY_KEY[k], r[0], r[1], r[2], r[3], 1, BODY_PAINTERS[k]);
                if (k === 0) bakedLayer(ctx, game, owner, POSTER_KEY[0], 320, 1980, 320, 100, 1, paintPosters);
                if (k === 2) {
                    const hs = spr('hang2'),
                        hr = SPR.hang2;
                    const sway = 0.05 * Math.sin(tm * 1.4 + HANGERS[7]) + 0.03 * Math.sin(tm * 0.37 + HANGERS[7] * 2);
                    ctx.save();
                    ctx.translate(HANGERS[6], 1866);
                    ctx.rotate(sway);
                    ctx.drawImage(hs, hr[0], hr[1], hr[2], hr[3]);
                    ctx.restore();
                }
                ctx.restore();
                continue;
            }
            bakedLayer(ctx, game, owner, BLD_KEY[k], x0, 1220, x1 - x0, FLOOR - 1220 + 4, 1, BUILDING_PAINTERS[k]);

            const hq = k * 3;
            const sway = 0.05 * Math.sin(tm * 1.4 + HANGERS[hq + 1]) + 0.03 * Math.sin(tm * 0.37 + HANGERS[hq + 1] * 2);
            drawHanger(ctx, HANGERS[hq], 1866, sway, HANGERS[hq + 2], BLD[b.id]);
            if (b.id === 'saloon') {

                const tau = (tm + 3) % 11;
                const a = 1.15 * Math.exp(-tau * 0.85) * Math.sin(tau * 5.2);
                drawBatwing(ctx, W - 556 + 2, 1, a, BLD.saloon);
                drawBatwing(ctx, W - 556 + 94, -1, -a, BLD.saloon);
            }
            ctx.restore();
        }


        const ts = slideOf(map, S_DECK);
        const tox = ts.ox,
            toy = ts.oy;
        ctx.save();
        ctx.translate(tox, toy);
        if (inCull(game, 1640 + tox, 820 + toy, W - 3280, FLOOR - 820)) {
            if (pt) {
                const r = SPR.tower;
                bakedLayer(ctx, game, owner, 'pb.tower', r[0], r[1], r[2], r[3], 1, TOWER_PAINTER);
            } else bakedLayer(ctx, game, owner, 'tower', 1640, 820, W - 3280, FLOOR - 820 + 4, 1, paintTower);
        }

        if (inCull(game, MID - 70 + tox, VANE_Y - 40 + toy, 140, 70)) {
            const va = Math.PI + 0.55 * Math.sin(tm * 0.23) + 0.18 * Math.sin(tm * 1.1);
            const cs = Math.cos(va),
                sn = Math.sin(va);
            ctx.strokeStyle = PAL.ironDark;
            ctx.fillStyle = PAL.ironDark;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(MID - 46 * cs, VANE_Y);
            ctx.lineTo(MID + 46 * cs, VANE_Y);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(MID + 58 * cs, VANE_Y);
            ctx.lineTo(MID + 40 * cs, VANE_Y - 10);
            ctx.lineTo(MID + 40 * cs, VANE_Y + 10);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(MID - 46 * cs, VANE_Y);
            ctx.lineTo(MID - 60 * cs, VANE_Y - 16 - 4 * sn);
            ctx.lineTo(MID - 34 * cs, VANE_Y - 16);
            ctx.lineTo(MID - 30 * cs, VANE_Y);
            ctx.closePath();
            ctx.fill();
        }

        ctx.fillStyle = 'rgba(120,170,200,0.85)';
        for (let k = 0; k < (tier < 2 ? 2 : 0); k++) {
            const dx = DRIP_X[k];
            if (!inCull(game, dx - 20 + tox, DRIP_Y + toy, 40, 1840 - DRIP_Y)) continue;
            for (let j = 0; j < 2; j++) {
                const tau = (tm + k * 0.7 + j * 0.95) % 1.9;
                const y = DRIP_Y + 1100 * tau * tau;
                if (y < 1836) {
                    ctx.beginPath();
                    ctx.ellipse(dx, y, 2.6, 4.5, 0, 0, TAU);
                    ctx.fill();
                } else {
                    const f = Math.min(1, (y - 1836) / 400);
                    ctx.globalAlpha = 0.85 * (1 - f);
                    ctx.beginPath();
                    ctx.ellipse(dx, 1837, 4 + f * 16, 1.5 + f * 2, 0, 0, TAU);
                    ctx.fill();
                    ctx.globalAlpha = 1;
                }
            }
        }
        ctx.restore();


        for (let k = 0; k < 2; k++) {
            const pox = slideOf(map, S_POLE + k).ox;
            if (pt) {
                drawPole(ctx, game, owner, k, pox, false);
                continue;
            }
            const x0 = POLE_X[k] - 22;
            if (!inCull(game, x0 + pox, 1490, 44, FLOOR - 1490)) continue;
            if (pox) {
                ctx.save();
                ctx.translate(pox, 0);
            }
            bakedLayer(ctx, game, owner, POLE_KEY[k], x0, 1490, 44, FLOOR - 1490 + 4, 1, POLE_PAINTERS[k]);
            if (pox) ctx.restore();
        }
        ctx.strokeStyle = 'rgba(40,26,18,0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < WIRES.length; k += WIRE_N) {
            const x0 = WIRES[k],
                y0 = WIRES[k + 1],
                x1 = WIRES[k + 2],
                y1 = WIRES[k + 3],
                sag = WIRES[k + 4];
            const o0 = slideOf(map, WIRES[k + 5]).ox,
                o1 = slideOf(map, WIRES[k + 6]).ox;
            ctx.moveTo(x0 + o0, y0);
            ctx.quadraticCurveTo((x0 + x1 + o0 + o1) / 2, (y0 + y1) / 2 + sag * 2, x1 + o1, y1);
        }
        ctx.stroke();
        ctx.fillStyle = '#1e1a1c';
        for (let q = 0; q < CROWS.length; q += 3) {
            const p = wireAt(map, CROWS[q], CROWS[q + 1]);
            const cx2 = p[0],
                cy2 = p[1];
            if (!inCull(game, cx2 - 20, cy2 - 30, 40, 34)) continue;
            const bob = Math.sin(tm * 3 + CROWS[q + 2]) > 0.85 ? 3 : 0;
            ctx.beginPath();
            ctx.ellipse(cx2, cy2 - 9, 9, 7, -0.2, 0, TAU);
            ctx.ellipse(cx2 + 8, cy2 - 16 + bob, 5, 4.5, 0, 0, TAU);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(cx2 - 7, cy2 - 8);
            ctx.lineTo(cx2 - 18, cy2 - 2);
            ctx.lineTo(cx2 - 6, cy2 - 3);
            ctx.closePath();
            ctx.moveTo(cx2 + 12, cy2 - 17 + bob);
            ctx.lineTo(cx2 + 19, cy2 - 15 + bob);
            ctx.lineTo(cx2 + 12, cy2 - 13 + bob);
            ctx.closePath();
            ctx.fill();
        }
    },





    drawSlabs(ctx, game, map) {
        const tm = (game && game.time && game.time.elapsed) || 0;
        const owner = map && map.name;
        langKeys();
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        if (cache(map).painted && n === SLABS.length) drawPainted(ctx, game, map, owner);
        else {
            for (let i = 0; i < n; i++) {
                const s = slabs[i];
                const ox = s.ox || 0,
                    oy = s.oy || 0;
                const B = BOUNDS[i];
                if (!inCull(game, B[0] + ox, B[1] + oy, B[2], B[3])) continue;
                if (ox || oy) {
                    ctx.save();
                    ctx.translate(ox, oy);
                }
                bakedLayer(ctx, game, owner, SLAB_KEY[i], B[0], B[1], B[2], B[3], 1, PAINTERS[i]);
                if (ox || oy) ctx.restore();
            }
        }


        const tier = tierOf(game);
        ctx.fillStyle = 'rgba(226,196,150,1)';
        for (let q = 0; q < (tier === 2 ? 0 : DUST.length); q += tier === 1 ? 12 : 6) {
            const len = DUST[q + 1],
                hh = DUST[q + 2];
            const span = W + len * 2;
            const u = ((tm * DUST[q + 3] + DUST[q + 4] * span) % span) / span;
            const x = -len + u * span,
                y = DUST[q];
            if (!inCull(game, x - len, y - hh, len * 2, hh * 2)) continue;
            ctx.globalAlpha = DUST[q + 5] * Math.sin(Math.PI * u);
            ctx.beginPath();
            ctx.ellipse(x, y, len, hh, 0, 0, TAU);
            ctx.ellipse(x - len * 0.4, y + hh * 0.3, len * 0.5, hh * 0.6, 0, 0, TAU);
            ctx.fill();
        }
        ctx.globalAlpha = 1;


        const wv = weed();
        if (wv) {
            const st = slabs[S_STREET],
                sox = (st && st.ox) || 0;
            const x0 = SLABS[S_STREET].x + 40,
                x1 = SLABS[S_STREET].x + SLABS[S_STREET].w - 40;
            for (let q = 0; q < WEEDS.length; q += 4) {
                const tau = (tm + WEEDS[q + 3]) % WEEDS[q];
                const dur = WEEDS[q + 1];
                if (tau > dur) continue;
                const u = tau / dur,
                    r = WEEDS[q + 2];
                const x = x0 + (x1 - x0) * u + sox;
                const hop = Math.abs(Math.sin(u * Math.PI * 7)) * 30 * (0.6 + 0.4 * Math.sin(u * 17 + q));
                const y = FLOOR - r - hop;
                if (!inCull(game, x - r, y - r, r * 2, r * 2 + hop)) continue;
                const a = Math.min(1, u * 10, (1 - u) * 10);
                ctx.globalAlpha = 0.28 * a * (1 - hop / 60);
                ctx.fillStyle = '#3a2210';
                ctx.beginPath();
                ctx.ellipse(x, FLOOR - 1, r * 0.8, 4, 0, 0, TAU);
                ctx.fill();
                ctx.globalAlpha = a;
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate((x - x0) / r);
                ctx.drawImage(wv, -r * 1.1, -r * 1.1, r * 2.2, r * 2.2);
                ctx.restore();
            }
            ctx.globalAlpha = 1;
        }
    },




    drawFront(ctx, game, map) {
        const c = cache(map);
        if (tierOf(game) < 2) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(0, 0, W, H);
        }
        frame(ctx, W, H, PAL.edge);
    },
};




function drawPainted(ctx, game, map, owner) {
    const slabs = map.slabs;
    for (let i = 0; i < SLABS.length; i++) {
        const s = slabs[i];
        const ox = s.ox || 0,
            oy = s.oy || 0;
        if (i === S_STREET) {
            const B = BOUNDS[i];
            if (!inCull(game, B[0] + ox, B[1] + oy, B[2], B[3])) continue;
            if (ox || oy) {
                ctx.save();
                ctx.translate(ox, oy);
            }
            bakedLayer(ctx, game, owner, 'street', B[0], B[1], B[2], B[3], 1, paintStreetPainted);
            if (ox || oy) ctx.restore();
            continue;
        }
        if (KIND[i] === 'pole') {
            drawPole(ctx, game, owner, SIDE[i] === 1 ? 1 : 0, ox, true);
            continue;
        }
        const PS = PIECE_OF[i];
        for (let p = 0; p < PS.length; p++) drawPiece(ctx, game, owner, PS[p], ox, oy);
        if (WORDY[i]) {
            const L = SLABS[i];
            if (!inCull(game, L.x + ox, L.y + oy, L.w, 120)) continue;
            if (ox || oy) {
                ctx.save();
                ctx.translate(ox, oy);
            }
            bakedLayer(ctx, game, owner, WORD_KEY[i], L.x, L.y + 20, L.w, 100, 1, WORD_PAINTERS[i]);
            if (ox || oy) ctx.restore();
        }
    }
    ctx.fillStyle = 'rgba(255,240,210,0.5)';
    for (let i = 1; i < SLABS.length; i++) {
        const s = slabs[i];
        const x = s.x + (s.ox || 0),
            y = s.y + (s.oy || 0);
        if (inCull(game, x, y - 2, s.w, 4)) ctx.fillRect(x + 3, y, s.w - 6, 2);
    }
}
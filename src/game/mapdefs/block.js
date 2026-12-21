/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */







































import {
    N_,
    t as tr,
    currentLang,
    upper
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

let _seed = 0x6B10C | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FL = 2200,
    T1 = 1840,
    T2 = 1480,
    T3 = 1120;
const FT = 30;

const PAL = {
    accent: '#ff5a4a',
    slab: '#5c6670',
    slabShade: '#1c2228',
    sky: '#0b0f14',
    edge: 'rgba(210,225,240,0.10)',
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

const TW = 1000,
    CX = 1080,
    CW = 180,
    BX = 1340;
single({
    x: 0,
    y: FL,
    w: W,
    h: H - FL
}, 'flats');
pair({
    x: 0,
    y: T1,
    w: TW,
    h: FT
}, 'tier');
pair({
    x: 0,
    y: T2,
    w: TW,
    h: FT
}, 'tier');
pair({
    x: 0,
    y: T3,
    w: TW,
    h: FT
}, 'tier');
pair({
    x: CX,
    y: FL - 180,
    w: CW,
    h: FT
}, 'land');
pair({
    x: CX,
    y: T1 - 180,
    w: CW,
    h: FT
}, 'land');
pair({
    x: CX,
    y: T2 - 180,
    w: CW,
    h: FT
}, 'land');
single({
    x: BX,
    y: T2,
    w: W - 2 * BX,
    h: FT
}, 'bridge');
single({
    x: 1980,
    y: T2 - 180,
    w: 440,
    h: FT
}, 'bubble');
single({
    x: 2100,
    y: T3,
    w: 200,
    h: FT
}, 'lamp');
pair({
    x: 1500,
    y: FL - 90,
    w: 200,
    h: 90
}, 'table');
single({
    x: 2120,
    y: FL - 90,
    w: 160,
    h: 90
}, 'desk');






const R = {
    plate: [0, 300, 2200, 2200],
    strip: [2200, 300, 620, 2200],
    cellwall: [0, 0, 300, 330],
    cellin: [0, 0, 300, 330],
    bars0: [0, 0, 200, 330],
    bars1: [0, 0, 200, 330],
    bars2: [0, 0, 200, 330],
    bubble: [1980, 1300, 440, 180],
    lamp: [2099.6, 1119.6, 200.9, 191.8],
    table: [1458.7, 2109.7, 293.0, 120.1],
    desk: [2096.6, 2070.9, 207.1, 146.0],
};
const IMGS = {};
for (const k of Object.keys(R)) IMGS[k] = `assets/maps/block-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const iwOf = (im) => im.naturalWidth || im.width;
const ihOf = (im) => im.naturalHeight || im.height;



const FLOORS = [FL, T1, T2, T3];
const CELL_H = 330;
const LOCKED = [340, 560, 780];
const barsOf = (f, k) => 'bars' + ((hash(f * 7 + k * 13) * 3) | 0);
const PILLARS = [
    [300, 40],
    [540, 20],
    [760, 20]
];



const CELLS_TOP = T3 - CELL_H;
const plateParts = (x1) => [
    [0, 300, x1, CELLS_TOP - 300],
    [980, CELLS_TOP, x1 - 980, H - CELLS_TOP],
    [0, FL, 980, H - FL]
];
const PLATE_PARTS = [plateParts(2200), plateParts(W - 2820)];


const ROOMS = [];
for (const f of FLOORS) {
    ROOMS.push({
        x: 0,
        y: f - CELL_H,
        w: 300,
        h: CELL_H,
        flip: false
    });
    ROOMS.push({
        x: W - 300,
        y: f - CELL_H,
        w: 300,
        h: CELL_H,
        flip: true
    });
}



const DOOR_LIT = [
    [0, 0, 0.597, 1],
    [0.597, 0, 0.403, 0.197],
    [0.984, 0.197, 0.016, 0.803]
];



const WIN = [
    [1144, 1390],
    [1500, 1738],
    [1848, 2090]
];
const WINDOWS = [...WIN, ...WIN.map(([a, b]) => [W - b, W - a])];
const WIN_Y0 = 790,
    WIN_Y1 = 1690;
const SLANT = -300;


const LAMPS = [
    [620, T1 + 44, 0],
    [W - 620, T1 + 44, 0],
    [620, T2 + 44, 1],
    [W - 620, T2 + 44, 0],
    [620, T3 + 44, 0],
    [W - 620, T3 + 44, 1],
    [1700, T2 + 70, 0],
    [W - 1700, T2 + 70, 0],
];

const DESK = [2134, 2084];
const SCREENS = [2200, 1405];


const LENS = [2186, 1262];
const CONE_L = 2400,
    CONE_A = 0.14;
const sweep = (t) => 0.95 * Math.sin(t * 0.55);


const ALARM_PERIOD = 23,
    ALARM_AT = 16,
    ALARM_LEN = 4.5;
const BEACONS = [
    [1998, 1300],
    [2402, 1300]
];

function alarmLevel(t) {
    const k = (t % ALARM_PERIOD) - ALARM_AT;
    if (k < 0 || k > ALARM_LEN) return 0;
    return Math.min(1, k / 0.25, (ALARM_LEN - k) / 0.6);
}


const DUST = [];
for (let q = 0; q < 70; q++) DUST.push(rnd(), rnd(), rr(-0.02, 0.02), rr(1.2, 2.6), rnd() * TAU, (rnd() * 6) | 0);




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



function lampLevel(t, k) {
    const L = LAMPS[k];
    let v = 0.9 + 0.05 * Math.sin(t * 8.1 + k * 2.3) + 0.04 * Math.sin(t * 21.7 + k);
    if (L[2]) {
        const slot = Math.floor(t * 0.45);
        if (hash(slot * 37 + k * 11) < 0.5) {
            const s = Math.floor(t * 13);
            v *= hash(s * 17 + k * 97) < 0.45 ? 0.05 : 1;
        }
    }
    return v;
}

const moonLevel = (t) => 0.86 + 0.09 * Math.sin(t * 0.17) + 0.05 * Math.sin(t * 0.41 + 2.1);







const LB_S = 1 / 8,
    LB_Y = -100,
    LB_H = 2600;
const LW = Math.ceil(W * LB_S),
    LH = Math.ceil(LB_H * LB_S);
const AMB = 'rgb(50,58,74)';
const AMB_L = 0.24;

function mkCanvas(w, h) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
}


function drawBeams(h) {
    h.fillStyle = 'rgb(120,140,190)';
    for (const [x0, x1] of WINDOWS) {
        h.globalAlpha = 0.05;
        for (let k = 0; k < 14; k++) {
            const i = k * 7;
            h.beginPath();
            h.moveTo(x0 + i, WIN_Y0);
            h.lineTo(x1 - i, WIN_Y0);
            h.lineTo(x1 - i * 1.6 + SLANT + 40, FL);
            h.lineTo(x0 + i * 1.6 + SLANT, FL);
            h.closePath();
            h.fill();
        }
    }
    h.globalAlpha = 1;

    h.globalCompositeOperation = 'destination-out';
    h.strokeStyle = 'rgba(0,0,0,0.55)';
    h.lineWidth = 16;
    h.beginPath();
    for (const [x0, x1] of WINDOWS) {
        for (let b = 1; b < 6; b++) {
            const x = x0 + (x1 - x0) * b / 6;
            h.moveTo(x, WIN_Y0);
            h.lineTo(x + SLANT + 20, FL);
        }
    }
    h.stroke();

    h.lineWidth = 26;
    h.beginPath();
    for (const [x0, x1] of WINDOWS) {
        for (const f of [0.27, 0.6]) {
            const y = WIN_Y0 + (FL - WIN_Y0) * f;
            const dx = SLANT * f;
            h.moveTo(x0 + dx, y);
            h.lineTo(x1 + dx + 40 * f, y);
        }
    }
    h.stroke();

    h.globalCompositeOperation = 'destination-in';
    const fg = h.createLinearGradient(0, WIN_Y0, 0, FL);
    fg.addColorStop(0, 'rgba(0,0,0,1)');
    fg.addColorStop(0.6, 'rgba(0,0,0,0.7)');
    fg.addColorStop(1, 'rgba(0,0,0,0.85)');
    h.fillStyle = fg;
    h.fillRect(0, LB_Y, W, LB_H);
    h.globalCompositeOperation = 'source-over';
}

const CONE_W = 2 * Math.tan(CONE_A) * CONE_L;

function buildCone() {
    const cw = Math.ceil(CONE_W * LB_S),
        ch = Math.ceil(CONE_L * LB_S);
    const cv = mkCanvas(cw, ch);
    const g = cv.getContext('2d');
    g.fillStyle = 'rgb(255,246,215)';
    g.globalAlpha = 0.1;
    for (let k = 0; k < 10; k++) {
        const i = k * cw * 0.045;
        g.beginPath();
        g.moveTo(cw / 2, 0);
        g.lineTo(cw - i, ch);
        g.lineTo(i, ch);
        g.closePath();
        g.fill();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-in';
    const fg = g.createLinearGradient(0, 0, 0, ch);
    fg.addColorStop(0, 'rgba(0,0,0,1)');
    fg.addColorStop(0.5, 'rgba(0,0,0,0.6)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fg;
    g.fillRect(0, 0, cw, ch);
    return cv;
}

function buildBase(c) {
    const cv = mkCanvas(LW, LH);
    const g = cv.getContext('2d');
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);
    g.fillStyle = AMB;
    g.fillRect(0, LB_Y, W, LB_H);

    const cg = g.createLinearGradient(0, LB_Y, 0, 760);
    cg.addColorStop(0, 'rgb(16,19,26)');
    cg.addColorStop(1, AMB);
    g.fillStyle = cg;
    g.fillRect(0, LB_Y, W, 860);
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(40,52,80,0.6)';
    g.fillRect(600, 320, W - 1200, 110);

    const wg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    wg.addColorStop(0, 'rgba(95,115,165,0.5)');
    wg.addColorStop(1, 'rgba(0,0,0,0)');
    for (const [x0, x1] of WINDOWS) blob(g, wg, (x0 + x1) / 2, (WIN_Y0 + WIN_Y1) / 2, (x1 - x0) * 0.9, 2.4);
    g.globalCompositeOperation = 'source-over';
    c.base = cv;

    const sv = mkCanvas(LW, LH);
    const h = sv.getContext('2d');
    h.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);
    drawBeams(h);
    c.beams = sv;
    c.cone = buildCone();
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

    g.globalAlpha = moonLevel(t);
    g.drawImage(c.beams, 0, 0);
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);

    const lamp = unitGlow(g, c, 'lamp', [
        [0, 'rgba(255,214,150,0.95)'],
        [0.2, 'rgba(230,180,110,0.6)'],
        [0.55, 'rgba(120,95,60,0.25)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    for (let k = 0; k < LAMPS.length; k++) {
        g.globalAlpha = lampLevel(t, k);
        blob(g, lamp, LAMPS[k][0], LAMPS[k][1] + 60, 430, 0.9);
    }

    const cell = unitGlow(g, c, 'cell', [
        [0, 'rgba(230,170,100,0.7)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    for (let k = 0; k < ROOMS.length; k++) {
        const rm = ROOMS[k];
        g.globalAlpha = 0.85 + 0.15 * Math.sin(t * 3.1 + k * 1.7);
        blob(g, cell, rm.x + 150, rm.y + 90, 190, 0.9);
    }

    g.globalAlpha = 0.9 + 0.1 * Math.sin(t * 13.7);
    blob(g, unitGlow(g, c, 'screens', [
            [0, 'rgba(110,230,240,0.8)'],
            [0.5, 'rgba(50,130,150,0.35)'],
            [1, 'rgba(0,0,0,0)']
        ]),
        SCREENS[0], SCREENS[1], 360, 0.6);
    g.globalAlpha = 1;
    blob(g, unitGlow(g, c, 'desk', [
            [0, 'rgba(255,205,130,0.9)'],
            [0.45, 'rgba(180,120,60,0.3)'],
            [1, 'rgba(0,0,0,0)']
        ]),
        DESK[0], DESK[1] + 30, 220, 0.7);

    const a = sweep(t);
    g.save();
    g.translate(LENS[0], LENS[1]);
    g.rotate(-a);
    g.globalAlpha = 0.95;
    g.drawImage(c.cone, -CONE_W / 2, 0, CONE_W, CONE_L);
    g.restore();
    const hx = LENS[0] + Math.tan(a) * (FL - LENS[1]);
    const reach = (FL - LENS[1]) / Math.cos(a);
    if (reach < CONE_L * 0.9) {
        g.globalAlpha = 1 - reach / CONE_L;
        blob(g, unitGlow(g, c, 'pool', [
                [0, 'rgba(255,245,215,0.9)'],
                [0.5, 'rgba(200,190,160,0.35)'],
                [1, 'rgba(0,0,0,0)']
            ]),
            hx, FL - 20, 120 + reach * 0.12, 0.35);
    }

    const al = alarmLevel(t);
    if (al > 0) {
        const red = unitGlow(g, c, 'red', [
            [0, 'rgba(255,60,40,0.95)'],
            [0.4, 'rgba(200,30,20,0.45)'],
            [1, 'rgba(0,0,0,0)']
        ]);
        for (let k = 0; k < BEACONS.length; k++) {
            const ph = t * 7 + k * Math.PI;
            g.globalAlpha = al * (0.55 + 0.45 * Math.abs(Math.cos(ph)));
            blob(g, red, BEACONS[k][0] + Math.cos(ph) * 420, BEACONS[k][1] + 200, 1300, 0.8);
        }
        g.globalAlpha = al * (0.55 + 0.45 * Math.abs(Math.cos(t * 7)));
        g.fillStyle = 'rgba(150,20,14,0.6)';
        g.fillRect(0, LB_Y, W, LB_H);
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
        if (dx > 430 || dx < -430 || dy > 430 || dy < -430) continue;
        const d = Math.sqrt(dx * dx + dy * dy) / 430;
        if (d < 1) l += 0.8 * lampLevel(t, k) * (1 - d) * (1 - d);
    }
    if (y > WIN_Y0 && y < FL) {
        const f = (y - WIN_Y0) / (FL - WIN_Y0);
        for (const [x0, x1] of WINDOWS) {
            if (x > x0 + SLANT * f && x < x1 + SLANT * f + 40 * f) {
                l += 0.3 * moonLevel(t);
                break;
            }
        }
    }
    const dx = x - LENS[0],
        dy = y - LENS[1];
    if (dy > 0) {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < CONE_L && Math.abs(Math.atan2(dx, dy) - sweep(t)) < CONE_A) l += 0.75 * (1 - d / CONE_L);
    }
    const sd = Math.hypot(x - SCREENS[0], (y - SCREENS[1]) / 0.6) / 360;
    if (sd < 1) l += 0.5 * (1 - sd);
    const al = alarmLevel(t);
    if (al > 0) l += 0.25 * al;
    return l > 1 ? 1 : l;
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


function stencil(c) {
    const lang = currentLang();
    if (c.stLang === lang && c.st) return c.st;
    if (typeof document === 'undefined') return null;
    try {
        const cv = c.st || mkCanvas(900, 110);
        const g = cv.getContext('2d');
        g.clearRect(0, 0, cv.width, cv.height);
        const s = upper(tr('THE BLOCK'));
        let px = 84;
        const font = (p) => `900 ${p}px Impact, "Arial Black", sans-serif`;
        g.font = font(px);
        while (px > 30 && g.measureText(s).width > 860) {
            px -= 4;
            g.font = font(px);
        }
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = 'rgb(214,178,62)';
        g.fillText(s, 450, 58);

        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = 'rgba(0,0,0,0.8)';
        for (let q = 0; q < 380; q++) {
            const x = hash(q * 3 + 1) * 900,
                y = hash(q * 3 + 2) * 110,
                r = 0.5 + hash(q * 3 + 3) * 1.6;
            g.fillRect(x, y, r, r * 0.7);
        }
        g.globalCompositeOperation = 'source-over';
        c.st = cv;
        c.stLang = lang;
        return cv;
    } catch (e) {
        return null;
    }
}




const WALK_L = W - 2 * BX;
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
    ctx.fillStyle = '#2c333a';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#69737c';
    ctx.fillRect(x, y, w, 5);
    ctx.fillStyle = '#1b2026';
    for (let u = x + 8; u < x + w - 6; u += 16) ctx.fillRect(u, y + 9, 8, h - 13);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x, y + h, w, 10);
}

function drawRail(ctx, x0, x1, y) {
    ctx.fillStyle = '#4b555e';
    ctx.fillRect(x0, y - 62, x1 - x0, 5);
    ctx.fillRect(x0, y - 32, x1 - x0, 3);
    for (let u = x0; u <= x1 - 4; u += 100) ctx.fillRect(u, y - 62, 4, 62);
}


export default {
    name: N_('THE BLOCK'),
    images: Object.values(IMGS),
    music: 'neon',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
        x: 450,
        y: FL - 60
    }, {
        x: W - 450,
        y: FL - 60
    }],

    stims: [{
        x: 1880,
        y: FL
    }, {
        x: W - 1880,
        y: FL
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,
    opaqueBack: true,





    drawBack(ctx, game, map) {
        const c = cache(map);

        ctx.fillStyle = '#0b0e12';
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
                ctx.fillStyle = '#3c423f';
                for (const f of FLOORS) {
                    if (!inCull(game, flip ? W - 780 : 300, f - CELL_H, 480, CELL_H)) continue;
                    for (const [x, w] of PILLARS) ctx.fillRect(x, f - CELL_H, w, CELL_H);
                }
                if (flip) ctx.restore();
            }
            const [sx, sy, sw, sh] = R.strip;
            if (sp && inCull(game, sx, sy, sw, sh)) ctx.drawImage(sp, sx, sy, sw, sh);
            else if (!sp && inCull(game, sx, sy, sw, sh)) blit(ctx, pl, W - 2200, 300, 2200, 2200, true);
            if (inCull(game, 0, -100, W, 400)) {
                const iw = iwOf(pl),
                    k = 6;
                ctx.drawImage(pl, 0, 0, iw, k, 0, -100, 2200, 402);
                ctx.save();
                ctx.translate(W, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(pl, 0, 0, iw, k, 0, -100, 2200, 402);
                ctx.restore();
                if (sp) ctx.drawImage(sp, 0, 0, iwOf(sp), k, R.strip[0], -100, R.strip[2], 402);
            }
        } else {
            ctx.fillStyle = '#7d8a84';
            ctx.fillRect(0, 300, W, FL - 300);
            ctx.fillStyle = '#5b5f60';
            ctx.fillRect(0, FL, W, H - FL);
            ctx.fillStyle = '#1d2a48';
            for (const [x0, x1] of WINDOWS) ctx.fillRect(x0, WIN_Y0, x1 - x0, WIN_Y1 - WIN_Y0);
        }
        ctx.fillStyle = '#07090c';
        if (inCull(game, -900, -400, W + 1800, 300)) ctx.fillRect(-900, -400, W + 1800, 300);

        const st = stencil(c);
        if (st && inCull(game, MID - 330, 665, 660, 80)) {
            ctx.globalAlpha = 0.8;
            ctx.drawImage(st, MID - 330, 665, 660, 80);
            ctx.globalAlpha = 1;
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


        const cin = img('cellin');
        for (const rm of ROOMS) {
            if (!inCull(game, rm.x, rm.y, rm.w, rm.h)) continue;
            if (cin) blit(ctx, cin, rm.x, rm.y, rm.w, rm.h, rm.flip);
            else {
                ctx.fillStyle = '#3a3630';
                ctx.fillRect(rm.x, rm.y, rm.w, rm.h);
            }
        }
        for (const f of FLOORS) {
            for (let k = 0; k < LOCKED.length; k++) {
                for (const flip of [false, true]) {
                    const x = flip ? W - LOCKED[k] - 200 : LOCKED[k];
                    if (!inCull(game, x, f - CELL_H, 200, CELL_H)) continue;
                    const im = img(barsOf(f, k + (flip ? 5 : 0)));
                    if (im) blit(ctx, im, x, f - CELL_H, 200, CELL_H, flip);
                    else {
                        ctx.fillStyle = '#15171a';
                        ctx.fillRect(x, f - CELL_H, 200, CELL_H);
                        ctx.fillStyle = '#4e565d';
                        for (let u = x + 14; u < x + 200; u += 26) ctx.fillRect(u, f - CELL_H, 5, CELL_H);
                    }
                }
            }
        }


        for (const flip of [false, true]) {
            const x0 = flip ? W - CX - CW : CX,
                x1 = x0 + CW;
            if (!inCull(game, x0 - 10, T2 - 200, CW + 20, FL - T2 + 200)) continue;
            ctx.strokeStyle = '#262c32';
            ctx.lineWidth = 4;
            ctx.beginPath();
            for (const [ya, yb] of [
                    [T2 - 180 + FT, T1 - 180],
                    [T1 - 180 + FT, FL - 180],
                    [FL - 180 + FT, FL]
                ]) {
                ctx.moveTo(x0 + 6, ya);
                ctx.lineTo(x1 - 6, yb);
                ctx.moveTo(x1 - 6, ya);
                ctx.lineTo(x0 + 6, yb);
            }
            ctx.stroke();
            ctx.fillStyle = '#353d44';
            ctx.fillRect(x0, T2 - 180, 9, FL - T2 + 180);
            ctx.fillRect(x1 - 9, T2 - 180, 9, FL - T2 + 180);
        }


        {
            const i = KIND.indexOf('bridge');
            const [x, y, s] = off(i);
            if (inCull(game, x, y, s.w, 80)) {
                ctx.strokeStyle = '#2a3036';
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.moveTo(x, y + 64);
                ctx.lineTo(x + s.w, y + 64);
                for (let u = x; u < x + s.w - 1; u += 86) {
                    ctx.moveTo(u, y + FT);
                    ctx.lineTo(u + 43, y + 64);
                    ctx.lineTo(u + 86, y + FT);
                }
                ctx.stroke();
            }
        }


        {
            const i = KIND.indexOf('lamp');
            const [x, y] = off(i);
            if (inCull(game, MID - 360, 600, 720, y - 600)) {
                ctx.strokeStyle = '#20252b';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(x + 18, y);
                ctx.lineTo(MID - 340, 640);
                ctx.moveTo(x + 182, y);
                ctx.lineTo(MID + 340, 640);
                ctx.stroke();
            }
        }



        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            if (k !== 'tier' && k !== 'land' && k !== 'bridge') continue;
            const [x, y, s] = off(i);
            if (!inCull(game, x, y - 70, s.w, s.h + 90)) continue;
            if (k === 'tier') {

                ctx.fillStyle = '#262c32';
                for (const bx of [380, 720]) {
                    const xb = SIDE[i] === 1 ? x + s.w - bx : x + bx;
                    ctx.beginPath();
                    ctx.moveTo(xb - 6, y + s.h);
                    ctx.lineTo(xb + 6, y + s.h);
                    ctx.lineTo(xb + 6, y + s.h + 70);
                    ctx.closePath();
                    ctx.fill();
                }
                drawRail(ctx, SIDE[i] === 1 ? x : x + 300, SIDE[i] === 1 ? x + s.w - 300 : x + s.w, y);
            } else if (k === 'bridge') {
                drawRail(ctx, x, 1975, y);
                drawRail(ctx, W - 1975, x + s.w, y);
            }
            drawWalk(ctx, x, y, s.w, s.h);
        }


        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            if (k !== 'table' && k !== 'desk') continue;
            const [x, y, s] = off(i);
            const r = R[k];
            const rx = (SIDE[i] === 1 ? W - r[0] - r[2] : r[0]) + (x - SLABS[i].x);
            const ry = r[1] + (y - SLABS[i].y);
            if (!inCull(game, rx, ry, r[2], r[3])) continue;
            const im = img(k);
            if (im) blit(ctx, im, rx, ry, r[2], r[3], SIDE[i] === 1);
            else {
                ctx.fillStyle = k === 'desk' ? '#5a3e28' : '#6b747c';
                ctx.fillRect(x, y, s.w, s.h);
            }
        }

        {
            const i = KIND.indexOf('lamp');
            const [x, y, s] = off(i);
            const [lx, ly, lw, lh] = R.lamp;
            const dx = x - SLABS[i].x,
                dy = y - SLABS[i].y;
            if (inCull(game, lx + dx, ly + dy, lw, lh)) {
                const im = img('lamp');
                if (im) ctx.drawImage(im, lx + dx, ly + dy, lw, lh);
                else {
                    drawWalk(ctx, x, y, s.w, s.h);
                    ctx.fillStyle = '#2a2e33';
                    ctx.beginPath();
                    ctx.arc(LENS[0] + dx, LENS[1] + dy, 60, 0, TAU);
                    ctx.fill();
                }
            }
        } {
            const i = KIND.indexOf('bubble');
            const [x, y, s] = off(i);
            const dy = y - SLABS[i].y;
            const [bx, by, bw, bh] = R.bubble;
            if (inCull(game, bx, by + dy, bw, bh)) {
                const im = img('bubble');
                if (im) ctx.drawImage(im, bx, by + dy, bw, bh);
                else {
                    drawWalk(ctx, x, y, s.w, s.h);
                    ctx.fillStyle = 'rgba(70,120,130,0.5)';
                    ctx.fillRect(bx, y + s.h, bw, T2 - y - s.h);
                }
            }
        }


        const lb = lightBuffer(c, t, tier);
        if (lb) {
            ctx.globalCompositeOperation = 'multiply';
            ctx.drawImage(lb, 0, LB_Y, W, LB_H);
            ctx.globalCompositeOperation = 'source-over';
        }
        c.lbNow = lb;

        ctx.globalCompositeOperation = 'lighter';

        if (c.beams && tier === 0 && inCull(game, 700, WIN_Y0, W - 1400, FL - WIN_Y0)) {
            const x0 = 700,
                x1 = W - 1000,
                y0 = WIN_Y0,
                y1 = FL;
            ctx.globalAlpha = 0.18 * moonLevel(t);
            ctx.drawImage(c.beams, x0 * LB_S, (y0 - LB_Y) * LB_S, (x1 - x0) * LB_S, (y1 - y0) * LB_S, x0, y0, x1 - x0, y1 - y0);
        }

        if (c.cone) {
            const a = sweep(t);
            ctx.save();
            ctx.translate(LENS[0], LENS[1]);
            ctx.rotate(-a);
            ctx.globalAlpha = tier === 2 ? 0.1 : 0.16;
            const len = Math.min(CONE_L, (FL - LENS[1]) / Math.cos(a) + 60),
                k = len / CONE_L;

            const cw = c.cone.width,
                ch = c.cone.height;
            ctx.drawImage(c.cone, cw * (1 - k) / 2, 0, cw * k, ch * k, -CONE_W * k / 2, 0, CONE_W * k, len);
            ctx.restore();
            if (inCull(game, LENS[0] - 120, LENS[1] - 120, 240, 240)) {
                ctx.globalAlpha = 0.8 + 0.2 * Math.cos(a * 2);
                blob(ctx, unitGlow(ctx, c, 'glare', [
                        [0, 'rgba(255,250,230,0.9)'],
                        [0.25, 'rgba(255,230,180,0.35)'],
                        [1, 'rgba(255,220,160,0)']
                    ]),
                    LENS[0] + Math.sin(a) * 20, LENS[1] + 20, 110);
            }
        }
        ctx.globalAlpha = 1;

        const halo = unitGlow(ctx, c, 'halo', [
            [0, 'rgba(255,230,180,0.6)'],
            [0.3, 'rgba(230,190,130,0.18)'],
            [1, 'rgba(200,170,120,0)']
        ]);
        for (let k = 0; k < LAMPS.length; k++) {
            const [x, y] = LAMPS[k];
            if (!inCull(game, x - 150, y - 150, 300, 300)) continue;
            const v = lampLevel(t, k);
            ctx.globalAlpha = v;
            ctx.fillStyle = 'rgba(255,236,200,0.95)';
            ctx.fillRect(x - 8, y - 9, 16, 16);
            if (tier < 2) blob(ctx, halo, x, y, 140);
        }

        if (tier < 2) {
            ctx.globalAlpha = 0.5 + 0.06 * Math.sin(t * 13.7);
            blob(ctx, unitGlow(ctx, c, 'scr', [
                [0, 'rgba(120,240,255,0.35)'],
                [1, 'rgba(80,200,220,0)']
            ]), SCREENS[0], SCREENS[1] + 10, 230, 0.32);
            ctx.globalAlpha = 0.9;
            blob(ctx, halo, DESK[0] - 2, DESK[1] - 4, 60);
        }

        const al = alarmLevel(t);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        for (let k = 0; k < BEACONS.length; k++) {
            const [x] = BEACONS[k];
            const y = BEACONS[k][1] + (off(KIND.indexOf('bubble'))[1] - 1300);
            if (!inCull(game, x - 300, y - 200, 600, 300)) continue;
            ctx.fillStyle = al > 0 ? '#ff3a2a' : '#5a1814';
            ctx.beginPath();
            ctx.arc(x, y - 2, 11, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#2a2e33';
            ctx.fillRect(x - 14, y - 3, 28, 4);
            if (al > 0) {
                const ph = t * 7 + k * Math.PI;
                const cs = Math.cos(ph);
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = al;
                const rg = unitGlow(ctx, c, 'beacon', [
                    [0, 'rgba(255,90,60,0.9)'],
                    [0.3, 'rgba(255,40,30,0.35)'],
                    [1, 'rgba(255,20,10,0)']
                ]);
                blob(ctx, rg, x, y - 8, 80);
                ctx.globalAlpha = al * (0.3 + 0.7 * Math.abs(cs));
                blob(ctx, rg, x + cs * 260, y - 8, 40 + 280 * Math.abs(cs), 0.14);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }

        ctx.fillStyle = 'rgba(220,232,245,0.2)';
        for (let i = 1; i < n; i++) {
            const [x, y, s] = off(i);
            if (inCull(game, x, y, s.w, 4)) ctx.fillRect(x + 2, y, s.w - 4, 3);
        }
        ctx.fillRect(0, FL, W, 2);
    },





    drawFront(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const players = game && game.players;


        if (players && tier < 2) {
            const shade = unitGlow(ctx, c, 'shade', [
                [0, 'rgba(44,52,68,1)'],
                [0.75, 'rgba(44,52,68,0.85)'],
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


        const ND = tier === 0 ? 70 : tier === 1 ? 35 : 0;
        if (ND) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(200,215,240,1)';
            ctx.globalAlpha = 0.45 * moonLevel(t);
            ctx.beginPath();
            for (let q = 0; q < ND * 6; q += 6) {
                const v = (DUST[q + 1] + t * 0.008 + Math.sin(t * 0.3 + DUST[q + 4]) * 0.02) % 1;
                const u = ((DUST[q] + Math.sin(t * 0.4 + DUST[q + 4] * 3) * 0.05 + DUST[q + 2] * t) % 1 + 1) % 1;
                const [x0, x1] = WINDOWS[DUST[q + 5]];
                const y = WIN_Y0 + v * (FL - WIN_Y0);
                const x = x0 + SLANT * v + u * (x1 - x0);
                if (!inCull(game, x - 4, y - 4, 8, 8)) continue;
                const s = DUST[q + 3] * (0.5 + Math.sin(v * Math.PI));
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        {
            const i = KIND.indexOf('bubble');
            const s = map.slabs[i] || SLABS[i];
            const dy = (s.y + (s.oy || 0)) - SLABS[i].y;
            const [bx, by, bw, bh] = R.bubble;
            const g0 = by + dy + 26,
                g1 = by + dy + bh - 14;
            if (inCull(game, bx, g0, bw, g1 - g0)) {
                ctx.fillStyle = 'rgba(150,200,215,0.07)';
                ctx.fillRect(bx + 8, g0, bw - 16, g1 - g0);
                ctx.fillStyle = '#2b3036';
                for (const f of [0.03, 0.186, 0.343, 0.5, 0.657, 0.814, 0.97]) ctx.fillRect(bx + f * bw - 2.5, g0, 5, g1 - g0);
                if (tier < 2) {
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.strokeStyle = 'rgba(190,235,245,0.08)';
                    ctx.lineWidth = 7;
                    ctx.beginPath();
                    for (const f of [0.08, 0.27, 0.6, 0.74]) {
                        ctx.moveTo(bx + f * bw, g1 - 10);
                        ctx.lineTo(bx + f * bw + 46, g0 + 14);
                    }
                    ctx.stroke();
                    ctx.globalCompositeOperation = 'source-over';
                }
            }
        }


        const ey = eyes(game);
        let dt = c.waT < 0 ? 0 : t - c.waT;
        if (!(dt >= 0) || dt > 0.25) dt = 0.25;
        c.waT = t;
        const lb = c.lbNow;
        const cw = img('cellwall');
        for (let k = 0; k < ROOMS.length; k++) {
            const rm = ROOMS[k];
            let inRoom = false;
            if (ey)
                for (let i = 0; i < ey.length; i++)
                    if (inside(ey[i], rm)) {
                        inRoom = true;
                        break;
                    }
            const to = inRoom ? 0.3 : 1;
            c.wa[k] += (to - c.wa[k]) * Math.min(1, dt * 9);
            if (!inCull(game, rm.x, rm.y, rm.w, rm.h)) continue;
            ctx.globalAlpha = c.wa[k];
            if (cw) blit(ctx, cw, rm.x, rm.y, rm.w, rm.h, rm.flip);
            else {
                ctx.fillStyle = '#6a6c66';
                const dx = rm.flip ? rm.x + 120 : rm.x;
                ctx.fillRect(dx, rm.y, 180, rm.h);
                ctx.fillRect(rm.x, rm.y, rm.w, 60);
            }

            if (lb) {
                ctx.globalCompositeOperation = 'multiply';
                for (const [fx, fy, fw, fh] of DOOR_LIT) {
                    const x = rm.x + (rm.flip ? 1 - fx - fw : fx) * rm.w,
                        y = rm.y + fy * rm.h,
                        w = fw * rm.w,
                        h = fh * rm.h;
                    ctx.drawImage(lb, x * LB_S, (y - LB_Y) * LB_S, w * LB_S, h * LB_S, x, y, w, h);
                }
                ctx.globalCompositeOperation = 'source-over';
            }
            ctx.globalAlpha = 1;
        }

        frame(ctx, W, H, PAL.edge);
    },
};
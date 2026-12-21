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

let _seed = 0x5B3A7 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const PIT = 2200,
    PLAT = 1840,
    MEZZ = 1300;
const FT = 40;

const PAL = {
    accent: '#ffd27a',
    slab: '#5d6660',
    slabShade: '#1c2120',
    sky: '#151a1a',
    edge: 'rgba(220,235,230,0.10)',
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

const PE = 1300;
single({
    x: PE,
    y: PIT,
    w: W - 2 * PE,
    h: H - PIT
}, 'pit');
pair({
    x: 0,
    y: PLAT,
    w: PE,
    h: H - PLAT
}, 'platform');
pair({
    x: PE,
    y: PIT - 180,
    w: 180,
    h: 180
}, 'sleepers');
single({
    x: 1660,
    y: PIT - 90,
    w: 1080,
    h: 90
}, 'carfloor');
single({
    x: 1660,
    y: PLAT,
    w: 1080,
    h: FT
}, 'carroof');
pair({
    x: 1720,
    y: PLAT - 180,
    w: 180,
    h: 180
}, 'ac');
single({
    x: 1920,
    y: 1480,
    w: 560,
    h: 30
}, 'sign');
pair({
    x: 1440,
    y: 1480,
    w: 280,
    h: 26
}, 'lamp');
pair({
    x: 420,
    y: PLAT - 90,
    w: 200,
    h: 90
}, 'bench');
pair({
    x: 940,
    y: PLAT - 180,
    w: 180,
    h: 30
}, 'stairlo');
pair({
    x: 760,
    y: 1480,
    w: 180,
    h: 30
}, 'stairhi');
pair({
    x: 0,
    y: MEZZ,
    w: 760,
    h: FT
}, 'mezz');
pair({
    x: 80,
    y: 1120,
    w: 380,
    h: 30
}, 'booth');





const R = {
    plate: [0, 300, 2200, 2200],
    center: [1720, 300, 960, 1140],
    platform: [0, 1840, 1300, 660],
    car: [1660, 1840, 1080, 378],
    carin: [1660, 1880, 1080, 230],
    sign: [1920, 1414.7, 560, 190.1],
    gantry: [1440, 1479.7, 280, 128.1],
    sleepers: [1300, 2020, 180, 180],
    ac: [1720, 1660, 180, 180],
    booth: [80, 1120, 380, 180],
    bench: [420, 1750, 200, 90],
};
const TRAIN_W = 750.9,
    TRAIN_H = 300;
const IMGS = {};
for (const k of ['train', ...Object.keys(R)]) IMGS[k] = `assets/maps/subway-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const iwOf = (im) => im.naturalWidth || im.width;
const ihOf = (im) => im.naturalHeight || im.height;

const PROP = {
    sleepers: 'sleepers',
    ac: 'ac',
    bench: 'bench',
    lamp: 'gantry'
};



const ARCHES = [
    [1439, 1578, 360, 621],
    [1934, 1570, 532, 630],
    [W - 1439 - 360, 1578, 360, 621]
];
const ARCH_X0 = 1430,
    ARCH_X1 = W - 1430,
    ARCH_Y0 = 1560;



const LAMPS = [
    [1499, 1588, 0],
    [1653, 1588, 1],
    [W - 1499, 1588, 0],
    [W - 1653, 1588, 0],
    [300, 1440, 0],
    [980, 1440, 0],
    [W - 300, 1440, 1],
    [W - 980, 1440, 0],
];
const PENDANTS = [300, 980, W - 300, W - 980];
const RAIL_Y = 1010;
const DESK = [
    [200, 1236],
    [W - 200, 1236]
];
const PASSAGE = [
    [610, 1170],
    [W - 610, 1170]
];


const HOLE = [1900, 2500, 560];
const SHAFT = [1800, 2600, 440, 1640, 2760, PLAT];


const PERIOD = 17,
    CARS = 3,
    PASS = 2.4;
const TRAIN_Y = PIT - TRAIN_H + 6;
const RUN0 = ARCH_X0 - CARS * TRAIN_W - 300,
    RUN1 = ARCH_X1 + 300;


const DUST = [];
for (let q = 0; q < 60; q++) DUST.push(rnd(), rnd(), rr(-0.02, 0.02), rr(1.4, 3.0), rnd() * TAU);
const RAIN = [];
for (let q = 0; q < 50; q++) RAIN.push(rnd(), rnd(), rr(0.8, 1.2));

const DRIPS = [
    [1570, 1.9, 0.2],
    [W - 1570, 2.3, 1.1],
    [3010, 2.9, 0.6],
    [W - 3010, 3.3, 2.0]
];


const ROOMS = [{
        k: 'car',
        x: 1660,
        y: 1880,
        w: 1080,
        h: 230,
        flip: false
    },
    {
        k: 'booth',
        x: 80,
        y: 1150,
        w: 380,
        h: 150,
        flip: false
    },
    {
        k: 'booth',
        x: W - 460,
        y: 1150,
        w: 380,
        h: 150,
        flip: true
    },
];




const BG = {};

function cache(map) {
    return once(map, () => ({
        lbAt: -1,
        wa: [1, 1, 1],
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
    let v = 0.9 + 0.05 * Math.sin(t * 9.3 + k * 2.1) + 0.04 * Math.sin(t * 23.1 + k);
    if (L[2]) {
        const slot = Math.floor(t * 0.5);
        if (hash(slot * 31 + k * 7) < 0.45) {
            const s = Math.floor(t * 14);
            v *= hash(s * 13 + k * 101) < 0.42 ? 0.06 : 1;
        }
    }
    return v;
}

const dayLevel = (t) => 0.86 + 0.08 * Math.sin(t * 0.21) + 0.05 * Math.sin(t * 0.53 + 1.7);


function trainAt(t) {
    const k = (t % PERIOD) / PASS;
    if (!(k >= 0 && k <= 1)) return null;
    const dir = Math.floor(t / PERIOD) & 1 ? -1 : 1;
    const e = k;
    const x = dir > 0 ? RUN0 + (RUN1 - RUN0) * e : RUN1 - (RUN1 - RUN0) * e;
    return {
        x,
        dir,
        k
    };
}


function trainLight(tn, ax, aw) {
    if (!tn) return 0;
    const a = Math.max(ax, tn.x),
        b = Math.min(ax + aw, tn.x + CARS * TRAIN_W);
    if (b <= a) return 0;
    const cover = (b - a) / aw;
    return cover * (0.62 + 0.38 * Math.sin((tn.x + ax) * 0.045));
}







const LB_S = 1 / 8,
    LB_Y = -100,
    LB_H = 2600;
const LW = Math.ceil(W * LB_S),
    LH = Math.ceil(LB_H * LB_S);
const AMB = 'rgb(52,62,64)';
const AMB_L = 0.24;
const DEEP = 'rgb(16,19,20)';

function mkCanvas(w, h) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
}

function buildBase(c) {
    const cv = mkCanvas(LW, LH);
    const g = cv.getContext('2d');
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);
    g.fillStyle = AMB;
    g.fillRect(0, LB_Y, W, LB_H);

    const cg = g.createLinearGradient(0, LB_Y, 0, 900);
    cg.addColorStop(0, 'rgb(14,17,17)');
    cg.addColorStop(1, AMB);
    g.fillStyle = cg;
    g.fillRect(0, LB_Y, W, 900 - LB_Y);

    const dg = g.createLinearGradient(0, PLAT + 40, 0, H);
    dg.addColorStop(0, AMB);
    dg.addColorStop(0.45, DEEP);
    dg.addColorStop(1, 'rgb(6,8,8)');
    g.fillStyle = dg;
    g.fillRect(0, PLAT + 40, W, H - PLAT - 40);

    g.globalCompositeOperation = 'lighter';
    const day = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    day.addColorStop(0, 'rgba(200,205,205,0.95)');
    day.addColorStop(0.5, 'rgba(120,125,125,0.45)');
    day.addColorStop(1, 'rgba(0,0,0,0)');
    blob(g, day, MID, 420, 420, 0.75);

    const cold = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    cold.addColorStop(0, 'rgba(110,140,160,0.8)');
    cold.addColorStop(1, 'rgba(0,0,0,0)');
    for (const [x, y] of PASSAGE) blob(g, cold, x, y, 170, 1.1);
    g.globalCompositeOperation = 'source-over';
    c.base = cv;

    const sv = mkCanvas(LW, LH);
    const h = sv.getContext('2d');
    h.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);
    const [ax0, ax1, ay, bx0, bx1, by] = SHAFT;
    h.fillStyle = 'rgb(150,160,160)';
    h.globalAlpha = 0.065;
    for (let k = 0; k < 16; k++) {
        const i = k * 22;
        h.beginPath();
        h.moveTo(ax0 + i, ay - 60);
        h.lineTo(ax1 - i, ay - 60);
        h.lineTo(bx1 - i * 1.5, by);
        h.lineTo(bx0 + i * 1.5, by);
        h.closePath();
        h.fill();
    }
    h.globalAlpha = 1;
    h.globalCompositeOperation = 'destination-in';
    const fg = h.createLinearGradient(0, ay - 60, 0, by);
    fg.addColorStop(0, 'rgba(0,0,0,1)');
    fg.addColorStop(0.55, 'rgba(0,0,0,0.6)');
    fg.addColorStop(1, 'rgba(0,0,0,0.75)');
    h.fillStyle = fg;
    h.fillRect(0, LB_Y, W, LB_H);
    c.shaft = sv;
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
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);
    g.globalCompositeOperation = 'lighter';

    const dl = dayLevel(t);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = dl;
    g.drawImage(c.shaft, 0, 0);
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);
    g.globalAlpha = dl;
    blob(g, unitGlow(g, c, 'pool', [
            [0, 'rgba(210,215,210,0.75)'],
            [0.55, 'rgba(130,140,135,0.3)'],
            [1, 'rgba(0,0,0,0)']
        ]),
        MID, PLAT - 6, 620, 0.22);

    blob(g, unitGlow(g, c, 'wpool', [
        [0, 'rgba(120,135,130,0.55)'],
        [1, 'rgba(0,0,0,0)']
    ]), MID, PIT + 40, 760, 0.3);

    const lamp = unitGlow(g, c, 'lamp', [
        [0, 'rgba(255,236,190,0.95)'],
        [0.2, 'rgba(225,215,170,0.62)'],
        [0.55, 'rgba(120,125,100,0.26)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    for (let k = 0; k < LAMPS.length; k++) {
        g.globalAlpha = lampLevel(t, k);
        blob(g, lamp, LAMPS[k][0], LAMPS[k][1] + 70, 470, 0.95);
    }

    const warm = unitGlow(g, c, 'warm', [
        [0, 'rgba(255,190,120,0.85)'],
        [0.4, 'rgba(190,120,60,0.35)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    for (let k = 0; k < DESK.length; k++) {
        g.globalAlpha = 0.92 + 0.08 * Math.sin(t * 5.3 + k * 2);
        blob(g, warm, DESK[k][0], DESK[k][1], 230, 0.8);
    }
    g.globalAlpha = 0.55 + 0.45 * (hash(Math.floor(t * 9) * 3 + 5) < 0.12 ? 0.2 : 1);
    blob(g, unitGlow(g, c, 'strip', [
        [0, 'rgba(150,200,170,0.7)'],
        [1, 'rgba(0,0,0,0)']
    ]), MID, 1920, 600, 0.35);


    const tn = trainAt(t);
    if (tn) {
        const tl = unitGlow(g, c, 'train', [
            [0, 'rgba(255,214,140,0.95)'],
            [0.4, 'rgba(220,160,90,0.45)'],
            [1, 'rgba(0,0,0,0)']
        ]);
        for (const [x, y, w, h] of ARCHES) {
            const v = trainLight(tn, x, w);
            if (v <= 0) continue;
            g.globalAlpha = v;
            blob(g, tl, x + w / 2, y + h * 0.55, w * 0.95 + 260, 1.05);
        }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return c.lb;
}

function lightAt(x, y, t) {
    let l = y > PLAT + 60 ? AMB_L * 0.6 : AMB_L;
    for (let k = 0; k < LAMPS.length; k++) {
        const dx = x - LAMPS[k][0],
            dy = y - LAMPS[k][1] - 70;
        if (dx > 470 || dx < -470 || dy > 470 || dy < -470) continue;
        const d = Math.sqrt(dx * dx + dy * dy) / 470;
        if (d < 1) l += 0.8 * lampLevel(t, k) * (1 - d) * (1 - d);
    }
    if (y > SHAFT[2] && y < PLAT + 20) {
        const f = (y - SHAFT[2]) / (SHAFT[5] - SHAFT[2]);
        const a = SHAFT[0] + (SHAFT[3] - SHAFT[0]) * f,
            b = SHAFT[1] + (SHAFT[4] - SHAFT[1]) * f;
        if (x > a && x < b) l += 0.55 * dayLevel(t);
    }
    for (const [dx, dy] of DESK) {
        const d = Math.hypot(x - dx, y - dy) / 230;
        if (d < 1) l += 0.6 * (1 - d) * (1 - d);
    }
    const tn = trainAt(t);
    if (tn && y > ARCH_Y0 - 200) {
        for (const [ax, ay, aw, ah] of ARCHES) {
            const v = trainLight(tn, ax, aw);
            if (v <= 0) continue;
            const d = Math.hypot(x - ax - aw / 2, y - ay - ah * 0.55) / (aw + 260);
            if (d < 1) l += 0.8 * v * (1 - d);
        }
    }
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



function boardText(c) {
    const lang = currentLang();
    if (c.btLang === lang && c.bt) return c.bt;
    if (typeof document === 'undefined') return null;
    try {
        const cv = c.bt || mkCanvas(640, 96);
        const g = cv.getContext('2d');
        g.clearRect(0, 0, cv.width, cv.height);
        const s = upper(tr('LAST STOP'));
        let px = 64;
        g.font = `bold ${px}px "Courier New", monospace`;
        while (px > 24 && g.measureText(s).width > 600) {
            px -= 4;
            g.font = `bold ${px}px "Courier New", monospace`;
        }
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.shadowColor = 'rgba(255,150,40,0.9)';
        g.shadowBlur = 14;
        g.fillStyle = 'rgb(255,178,70)';
        g.fillText(s, 320, 50);
        g.shadowBlur = 0;

        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = 'rgba(0,0,0,0.55)';
        for (let y = 0; y < cv.height; y += 4) g.fillRect(0, y, cv.width, 1.4);
        g.globalCompositeOperation = 'source-over';
        c.bt = cv;
        c.btLang = lang;
        return cv;
    } catch (e) {
        return null;
    }
}



function drawStair(ctx, flip) {
    ctx.save();
    if (flip) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
    }
    const x0 = 760,
        y0 = MEZZ + 20,
        x1 = PE - 10,
        y1 = PLAT;

    ctx.fillStyle = '#2b3234';
    for (const x of [790, 912, 968, 1092]) ctx.fillRect(x, x < 940 ? 1510 : 1690, 10, PLAT - (x < 940 ? 1510 : 1690));

    ctx.strokeStyle = '#3c4547';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = '#4d585a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 14);
    ctx.lineTo(x1, y1 - 14);
    ctx.stroke();

    ctx.fillStyle = '#56615f';
    const n = 22;
    for (let i = 1; i < n; i++) {
        const f = i / n;
        const x = x0 + (x1 - x0) * f,
            y = y0 + (y1 - y0) * f;
        ctx.fillRect(x - 12, y - 22, 26, 5);
    }

    ctx.strokeStyle = '#6a5240';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 74);
    ctx.lineTo(x1, y1 - 74);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 1; i < 6; i++) {
        const f = i / 6;
        const x = x0 + (x1 - x0) * f,
            y = y0 + (y1 - y0) * f;
        ctx.moveTo(x, y - 18);
        ctx.lineTo(x, y - 74);
    }
    ctx.stroke();
    ctx.restore();
}


export default {
    name: N_('LAST STOP'),
    images: Object.values(IMGS),
    music: 'subway',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
        x: 250,
        y: PLAT - 60
    }, {
        x: W - 250,
        y: PLAT - 60
    }],

    stims: [{
        x: 1590,
        y: PIT
    }, {
        x: W - 1590,
        y: PIT
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,
    opaqueBack: true,




    drawBack(ctx, game) {
        const t = timeOf(game);
        ctx.fillStyle = '#0d1010';
        ctx.fillRect(-900, -400, W + 1800, H + 800);

        if (inCull(game, ARCH_X0, ARCH_Y0, ARCH_X1 - ARCH_X0, PIT - ARCH_Y0)) {
            ctx.fillStyle = grad(ctx, BG, 'tunnel', (g) => {
                const lg = g.createLinearGradient(0, ARCH_Y0, 0, PIT);
                lg.addColorStop(0, '#0b0d0d');
                lg.addColorStop(0.7, '#141817');
                lg.addColorStop(1, '#070808');
                return lg;
            });
            ctx.fillRect(ARCH_X0, ARCH_Y0, ARCH_X1 - ARCH_X0, PIT - ARCH_Y0);
            ctx.fillStyle = '#1d2221';
            ctx.fillRect(ARCH_X0, 1700, ARCH_X1 - ARCH_X0, 5);
            ctx.fillRect(ARCH_X0, 1724, ARCH_X1 - ARCH_X0, 3);
            ctx.fillStyle = '#262a28';
            ctx.fillRect(ARCH_X0, PIT - 40, ARCH_X1 - ARCH_X0, 8);
            const tn = trainAt(t);
            if (tn) {

                const hx = tn.dir > 0 ? tn.x + CARS * TRAIN_W : tn.x;
                ctx.globalCompositeOperation = 'lighter';
                blob(ctx, unitGlow(ctx, BG, 'head', [
                        [0, 'rgba(255,240,200,0.7)'],
                        [1, 'rgba(255,220,150,0)']
                    ]),
                    hx + tn.dir * 260, PIT - 140, 520, 0.6);
                ctx.globalCompositeOperation = 'source-over';
                const trn = img('train');
                for (let k = 0; k < CARS; k++) {
                    const x = tn.x + k * TRAIN_W;
                    if (x > ARCH_X1 || x + TRAIN_W < ARCH_X0) continue;
                    if (trn) blit(ctx, trn, x, TRAIN_Y, TRAIN_W, TRAIN_H, tn.dir < 0);
                    else {
                        ctx.fillStyle = '#1a1e20';
                        ctx.fillRect(x, TRAIN_Y, TRAIN_W - 12, TRAIN_H - 40);
                        ctx.fillStyle = '#ffd890';
                        for (let u = 30; u < TRAIN_W - 60; u += 92) ctx.fillRect(x + u, TRAIN_Y + 60, 60, 70);
                    }
                }

                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = 'rgba(255,190,110,0.35)';
                ctx.fillRect(Math.max(ARCH_X0, tn.x), TRAIN_Y + 30, Math.min(ARCH_X1, tn.x + CARS * TRAIN_W) - Math.max(ARCH_X0, tn.x), 160);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }

        const pl = img('plate'),
            ce = img('center');
        const [px, py, pw, ph] = R.plate;
        if (pl) {
            if (inCull(game, px, py, pw, ph)) ctx.drawImage(pl, px, py, pw, ph);
            if (inCull(game, W - px - pw, py, pw, ph)) blit(ctx, pl, W - px - pw, py, pw, ph, true);
            if (ce && inCull(game, R.center[0], R.center[1], R.center[2], R.center[3])) {
                ctx.drawImage(ce, R.center[0], R.center[1], R.center[2], R.center[3]);
            }
        } else {
            ctx.fillStyle = '#9a988a';
            ctx.fillRect(0, 300, W, PLAT - 300);
            ctx.fillStyle = '#0d1010';
            for (const [x, y, w, h] of ARCHES) ctx.fillRect(x, y + 60, w, h - 60);
        }


        if (pl && inCull(game, 0, -100, W, 400)) {
            const iw = iwOf(pl),
                k = 6;
            ctx.drawImage(pl, 0, 0, iw, k, 0, -100, 2200, 402);
            ctx.save();
            ctx.translate(W, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(pl, 0, 0, iw, k, 0, -100, 2200, 402);
            ctx.restore();
            if (ce) ctx.drawImage(ce, 0, 0, iwOf(ce), k, R.center[0], -100, R.center[2], 402);
        }
        ctx.fillStyle = '#070808';
        if (inCull(game, -900, -400, W + 1800, 300)) ctx.fillRect(-900, -400, W + 1800, 300);

        ctx.fillStyle = '#151817';
        for (const x of PENDANTS)
            if (inCull(game, x - 4, RAIL_Y, 8, 420)) ctx.fillRect(x - 1.5, RAIL_Y, 3, 1412 - RAIL_Y);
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



        const [wx, wy] = off(0);
        const WX0 = wx,
            WX1 = wx + (W - 2 * PE);
        if (inCull(game, WX0, wy, WX1 - WX0, H - PIT)) {
            ctx.fillStyle = '#24383a';
            ctx.fillRect(WX0, wy, WX1 - WX0, H - PIT + 400);
            const car = img('car');
            if (car && tier < 2) {
                const [cx, cy, cw, ch] = R.car;
                ctx.save();
                ctx.beginPath();
                ctx.rect(WX0, wy, WX1 - WX0, 420);
                ctx.clip();
                ctx.globalAlpha = 0.45;
                ctx.translate(0, 2 * wy);
                ctx.scale(1, -1);
                if (tier === 0) {

                    const iw = iwOf(car),
                        ih = ihOf(car),
                        S = 14;
                    for (let k = 0; k < S; k++) {
                        const sy0 = ih * (1 - (k + 1) / S),
                            sh = ih / S;
                        const dx = Math.sin(t * 1.7 + k * 0.9) * (2 + k * 0.5);
                        ctx.drawImage(car, 0, sy0, iw, sh, cx + dx, cy + ch * (1 - (k + 1) / S) + (wy - PIT), cw, ch / S + 0.5);
                    }
                } else ctx.drawImage(car, cx, cy + (wy - PIT), cw, ch);
                ctx.restore();
                ctx.globalAlpha = 1;
            }
            ctx.fillStyle = grad(ctx, c, 'flood', (g) => {
                const lg = g.createLinearGradient(0, PIT, 0, PIT + 300);
                lg.addColorStop(0, 'rgba(120,150,145,0.1)');
                lg.addColorStop(0.08, 'rgba(14,26,24,0.05)');
                lg.addColorStop(0.5, 'rgba(10,18,17,0.55)');
                lg.addColorStop(1, 'rgba(6,10,10,0.96)');
                return lg;
            });
            ctx.fillRect(WX0, wy, WX1 - WX0, H - PIT + 400);
            ctx.fillStyle = 'rgba(170,200,190,0.28)';
            ctx.fillRect(WX0, wy, WX1 - WX0, 3);
        }


        const plat = img('platform');
        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            if (k !== 'platform') continue;
            const [x, y, s] = off(i);
            if (!inCull(game, x, y, s.w, s.h)) continue;
            if (plat) blit(ctx, plat, x, y, s.w, s.h, SIDE[i] === 1);
            else {
                ctx.fillStyle = '#5d6660';
                ctx.fillRect(x, y, s.w, s.h);
                ctx.fillStyle = '#d8b13a';
                ctx.fillRect(x, y, s.w, 8);
            }
        }

        if (inCull(game, 740, MEZZ - 80, 580, PLAT - MEZZ + 80)) drawStair(ctx, false);
        if (inCull(game, W - 1320, MEZZ - 80, 580, PLAT - MEZZ + 80)) drawStair(ctx, true);
        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            if (k !== 'stairlo' && k !== 'stairhi') continue;
            const [x, y, s] = off(i);
            if (!inCull(game, x, y, s.w, s.h + 8)) continue;
            ctx.fillStyle = '#3b4446';
            ctx.fillRect(x, y, s.w, s.h);
            ctx.fillStyle = '#5f6a68';
            ctx.fillRect(x, y, s.w, 6);
            ctx.fillStyle = '#262d2e';
            for (let u = x + 12; u < x + s.w - 6; u += 22) ctx.fillRect(u, y + 10, 10, s.h - 14);
            ctx.fillStyle = 'rgba(0,0,0,0.25)';
            ctx.fillRect(x, y + s.h, s.w, 8);
        }

        for (let i = 1; i < n; i++) {
            if (KIND[i] !== 'mezz') continue;
            const [x, y, s] = off(i);
            if (!inCull(game, x, y - 60, s.w, s.h + 80)) continue;
            ctx.fillStyle = '#6a6c64';
            ctx.fillRect(x, y, s.w, s.h);
            ctx.fillStyle = '#8e8d80';
            ctx.fillRect(x, y, s.w, 6);
            ctx.fillStyle = '#7b2c2c';
            ctx.fillRect(x, y + 14, s.w, 10);
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.fillRect(x, y + s.h, s.w, 14);
            const right = SIDE[i] === 0;
            const r0 = right ? x + 490 : x + 20,
                r1 = right ? x + s.w - 12 : x + s.w - 490;
            ctx.fillStyle = '#4a5254';
            ctx.fillRect(r0, y - 50, r1 - r0, 5);
            ctx.fillRect(r0, y - 26, r1 - r0, 3);
            for (let u = r0; u <= r1 - 4; u += 45) ctx.fillRect(u, y - 50, 4, 50);
        }

        for (const flip of [false, true]) {
            const x0 = flip ? W - 460 : 80;
            if (!inCull(game, x0, 1150, 380, 150)) continue;
            ctx.fillStyle = '#2a2420';
            ctx.fillRect(x0 + 8, 1150, 364, 150);
            ctx.fillStyle = '#4a3a2c';
            const dx = flip ? x0 + 380 - 230 : x0 + 30;
            ctx.fillRect(dx, 1250, 200, 10);
            ctx.fillRect(dx + 10, 1260, 8, 40);
            ctx.fillRect(dx + 182, 1260, 8, 40);
            ctx.fillStyle = '#5b4a38';
            ctx.fillRect(flip ? x0 + 60 : x0 + 290, 1268, 34, 6);
        }

        const car = img('car'),
            carin = img('carin');
        const cf = slabs[KIND.indexOf('carfloor')],
            cr = slabs[KIND.indexOf('carroof')];
        const coy = (cr && cr.oy) || 0,
            cfy = (cf && cf.oy) || 0;
        const [cx, cy, cw, ch] = R.car;
        if (inCull(game, cx, cy + coy, cw, ch)) {
            if (carin) ctx.drawImage(carin, R.carin[0], R.carin[1] + coy, R.carin[2], R.carin[3]);
            else {
                ctx.fillStyle = '#3a3f3c';
                ctx.fillRect(cx, 1880 + coy, cw, 230);
            }
            if (car) {
                const iw = iwOf(car),
                    ih = ihOf(car);
                const k0 = 40 / ch,
                    k1 = (PIT - 90 - cy) / ch;
                ctx.drawImage(car, 0, 0, iw, ih * k0, cx, cy + coy, cw, 40);
                ctx.drawImage(car, 0, ih * k1, iw, ih * (1 - k1), cx, PIT - 90 + cfy, cw, ch * (1 - k1));
            } else {
                ctx.fillStyle = '#c9c3b0';
                ctx.fillRect(cx, cy + coy, cw, 40);
                ctx.fillStyle = '#2b2b2c';
                ctx.fillRect(cx, PIT - 90 + cfy, cw, 90);
            }
        }

        for (let i = 1; i < n; i++) {
            const k = PROP[KIND[i]];
            if (!k) continue;
            const [x, y, s] = off(i);
            const r = R[k];


            const rx = (SIDE[i] === 1 ? W - r[0] - r[2] : r[0]) + (x - SLABS[i].x);
            const ry = r[1] + (y - SLABS[i].y);
            if (!inCull(game, rx, ry, r[2], r[3])) continue;
            const im = img(k);
            if (im) blit(ctx, im, rx, ry, r[2], r[3], SIDE[i] === 1);
            else {
                ctx.fillStyle = '#6d6a5e';
                ctx.fillRect(x, y, s.w, s.h);
            }
        }

        {
            const i = KIND.indexOf('sign');
            const [x, y] = off(i);
            const [sx, sy, sw, sh] = R.sign;
            const dy = y - 1480;
            if (inCull(game, sx, sy + dy, sw, sh)) {
                const im = img('sign');
                if (im) ctx.drawImage(im, sx, sy + dy, sw, sh);
                else {
                    ctx.fillStyle = '#1b1c1c';
                    ctx.fillRect(x, y, sw, 110);
                }
            }
        }

        ctx.fillStyle = '#2a2f2e';
        for (const x of PENDANTS) {
            if (!inCull(game, x - 40, 1400, 80, 50)) continue;
            ctx.beginPath();
            ctx.moveTo(x - 6, 1410);
            ctx.lineTo(x + 6, 1410);
            ctx.lineTo(x + 34, 1442);
            ctx.lineTo(x - 34, 1442);
            ctx.closePath();
            ctx.fill();
        }


        const lb = lightBuffer(c, t, tier);
        if (lb) {
            ctx.globalCompositeOperation = 'multiply';
            ctx.drawImage(lb, 0, LB_Y, W, LB_H);
            ctx.globalCompositeOperation = 'source-over';
        }
        c.lbNow = lb;


        if (c.shaft && inCull(game, SHAFT[3], SHAFT[2], SHAFT[4] - SHAFT[3], SHAFT[5] - SHAFT[2])) {
            const x0 = SHAFT[3] - 120,
                x1 = SHAFT[4] + 120,
                y0 = SHAFT[2] - 80,
                y1 = SHAFT[5];
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.3 * dayLevel(t);
            ctx.drawImage(c.shaft, x0 * LB_S, (y0 - LB_Y) * LB_S, (x1 - x0) * LB_S, (y1 - y0) * LB_S, x0, y0, x1 - x0, y1 - y0);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        ctx.fillStyle = 'rgba(225,235,220,0.2)';
        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            if (k === 'lamp' || k === 'sign') continue;
            const [x, y, s] = off(i);
            if (inCull(game, x, y, s.w, 4)) ctx.fillRect(x + 2, y, s.w - 4, 3);
        }



        const halo = unitGlow(ctx, c, 'halo', [
            [0, 'rgba(255,240,200,0.6)'],
            [0.3, 'rgba(230,220,170,0.18)'],
            [1, 'rgba(200,200,150,0)']
        ]);
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < LAMPS.length; k++) {
            const [x, y] = LAMPS[k];
            if (!inCull(game, x - 160, y - 160, 320, 320)) continue;
            const v = lampLevel(t, k);
            ctx.globalAlpha = v;
            ctx.fillStyle = 'rgba(255,246,220,0.9)';
            ctx.fillRect(x - 9, y - 4, 18, 8);
            if (tier < 2) blob(ctx, halo, x, y, 150);

            if (y > 1500 && tier < 2 && inCull(game, x - 40, PIT, 80, 220)) {
                ctx.globalAlpha = 0.45 * v;
                blob(ctx, halo, x + Math.sin(t * 1.3 + k) * 5, PIT + 80, 40 + Math.sin(t * 2.1 + k) * 4, 2.6);
            }
        }

        if (tier < 2) {
            ctx.globalAlpha = 0.5 * dayLevel(t);
            for (const x of [1560, W - 1560]) {
                if (!inCull(game, x - 120, PIT, 240, 40)) continue;
                blob(ctx, halo, x, PIT + 8, 110 + 6 * Math.sin(t * 0.9 + x), 0.08);
            }
        }

        ctx.globalAlpha = 1;
        const tn = trainAt(t);
        if (tn && tier < 2) {

            const fl = unitGlow(ctx, c, 'tfl', [
                [0, 'rgba(255,200,120,0.5)'],
                [1, 'rgba(255,170,80,0)']
            ]);
            for (const [ax, , aw] of ARCHES) {
                const v = trainLight(tn, ax, aw);
                if (v <= 0 || !inCull(game, ax - 60, PIT, aw + 120, 120)) continue;
                ctx.globalAlpha = v;
                blob(ctx, fl, ax + aw / 2, PIT + 30, aw * 0.6, 0.12);
            }
            ctx.globalAlpha = 1;
        }
        ctx.globalCompositeOperation = 'source-over'; {
            const i = KIND.indexOf('sign');
            const [x, y] = off(i);
            const bt = boardText(c);
            if (bt && inCull(game, x, y, 560, 120)) {
                const glitch = hash(Math.floor(t * 6) * 17 + 3) < 0.04;
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = glitch ? 0.25 : 0.95;
                ctx.drawImage(bt, MID - 165, y + 28, 330, 50);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }
    },





    drawFront(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const players = game && game.players;


        if (players && tier < 2) {
            const shade = unitGlow(ctx, c, 'shade', [
                [0, 'rgba(46,56,58,1)'],
                [0.75, 'rgba(46,56,58,0.85)'],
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


        const ND = tier === 0 ? 60 : tier === 1 ? 30 : 0;
        if (ND) {
            const [ax0, ax1, ay, bx0, bx1, by] = SHAFT;
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(225,235,230,1)';
            ctx.globalAlpha = 0.5;
            ctx.beginPath();
            for (let q = 0; q < ND * 5; q += 5) {
                const v = (DUST[q + 1] + t * 0.01 + Math.sin(t * 0.3 + DUST[q + 4]) * 0.02) % 1;
                const u = ((DUST[q] + Math.sin(t * 0.4 + DUST[q + 4] * 3) * 0.05 + DUST[q + 2] * t) % 1 + 1) % 1;
                const y = ay + v * (by - ay);
                const x0 = ax0 + (bx0 - ax0) * v,
                    x1 = ax1 + (bx1 - ax1) * v;
                const x = x0 + 40 + u * (x1 - x0 - 80);
                if (!inCull(game, x - 4, y - 4, 8, 8)) continue;
                const s = DUST[q + 3] * (0.5 + Math.sin(v * Math.PI));
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.fill();
            ctx.globalAlpha = 0.22;
            ctx.strokeStyle = 'rgba(210,225,225,1)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            const NR = tier === 0 ? 50 : 24;
            for (let q = 0; q < NR * 3; q += 3) {
                const v = (RAIN[q + 1] + t * 0.9 * RAIN[q + 2]) % 1;
                const y = ay + v * (by - ay);
                const x0 = ax0 + (bx0 - ax0) * v,
                    x1 = ax1 + (bx1 - ax1) * v;
                const x = x0 + 30 + RAIN[q] * (x1 - x0 - 60);
                ctx.moveTo(x, y);
                ctx.lineTo(x - 3, y + 34);
            }
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        if (tier < 2) {
            ctx.strokeStyle = 'rgba(190,215,205,1)';
            ctx.lineWidth = 2;
            for (const [x, per, ph] of DRIPS) {
                if (!inCull(game, x - 90, PIT - 300, 180, 320)) continue;
                const k = ((t + ph) % per) / per;
                if (k < 0.25) {
                    const y = PIT - 300 + (k / 0.25) * (k / 0.25) * 300;
                    ctx.globalAlpha = 0.6;
                    ctx.fillStyle = 'rgba(200,225,215,1)';
                    ctx.fillRect(x - 1.5, y - 8, 3, 8);
                } else {
                    const r = (k - 0.25) / 0.75;
                    for (const d of [0, 0.3]) {
                        const rr2 = r - d;
                        if (rr2 <= 0) continue;
                        ctx.globalAlpha = 0.45 * (1 - rr2);
                        ctx.beginPath();
                        ctx.ellipse(x, PIT + 5, 10 + rr2 * 80, 2 + rr2 * 6, 0, 0, TAU);
                        ctx.stroke();
                    }
                }
            }
            ctx.globalAlpha = 1;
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
            const to = inRoom ? 0.3 : 1;
            c.wa[k] += (to - c.wa[k]) * Math.min(1, dt * 9);
            if (!inCull(game, rm.x, rm.y, rm.w, rm.h)) continue;
            const a = c.wa[k];
            ctx.globalAlpha = a;
            if (rm.k === 'car') {
                const im = img('car');
                const [cx, cy, cw, ch] = R.car;
                if (im) {
                    const ih = ihOf(im),
                        iw = iwOf(im);
                    const k0 = (rm.y - cy) / ch,
                        k1 = (rm.y + rm.h - cy) / ch;
                    ctx.drawImage(im, 0, ih * k0, iw, ih * (k1 - k0), rm.x, rm.y, rm.w, rm.h);
                } else {
                    ctx.fillStyle = '#6e2a24';
                    ctx.fillRect(rm.x, rm.y, rm.w, rm.h);
                }
            } else {
                const im = img('booth');
                const [, by, , bh] = R.booth;
                if (im) {
                    const ih = ihOf(im),
                        iw = iwOf(im);
                    const k0 = (rm.y - by) / bh;
                    ctx.save();
                    if (rm.flip) {
                        ctx.translate(2 * rm.x + rm.w, 0);
                        ctx.scale(-1, 1);
                    }
                    ctx.drawImage(im, 0, ih * k0, iw, ih * (1 - k0), rm.x, rm.y, rm.w, rm.h);
                    ctx.restore();
                } else {
                    ctx.fillStyle = '#5a3a26';
                    ctx.fillRect(rm.x, rm.y, rm.w, rm.h);
                }
            }

            if (lb) {
                ctx.globalCompositeOperation = 'multiply';
                const sx = rm.x * LB_S,
                    sy = (rm.y - LB_Y) * LB_S;
                ctx.drawImage(lb, sx, sy, rm.w * LB_S, rm.h * LB_S, rm.x, rm.y, rm.w, rm.h);
                ctx.globalCompositeOperation = 'source-over';
            }
            ctx.globalAlpha = 1;
        }

        const bo = img('booth');
        for (let i = 0; i < SLABS.length; i++) {
            if (KIND[i] !== 'booth') continue;
            const s = map.slabs[i] || SLABS[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x, y, 380, 30)) continue;
            if (bo) {
                const ih = ihOf(bo),
                    iw = iwOf(bo);
                ctx.save();
                if (SIDE[i] === 1) {
                    ctx.translate(2 * x + 380, 0);
                    ctx.scale(-1, 1);
                }
                ctx.drawImage(bo, 0, 0, iw, ih * 30 / 180, x, y, 380, 30);
                ctx.restore();
            } else {
                ctx.fillStyle = '#55585a';
                ctx.fillRect(x, y, 380, 30);
            }
            if (lb) {
                ctx.globalCompositeOperation = 'multiply';
                ctx.drawImage(lb, x * LB_S, (y - LB_Y) * LB_S, 380 * LB_S, 30 * LB_S, x, y, 380, 30);
                ctx.globalCompositeOperation = 'source-over';
            }
            ctx.fillStyle = 'rgba(225,235,220,0.2)';
            ctx.fillRect(x + 2, y, 376, 3);
        }

        if (tier < 2) {
            ctx.globalCompositeOperation = 'lighter';
            const wl = unitGlow(ctx, c, 'win', [
                [0, 'rgba(255,180,100,0.4)'],
                [1, 'rgba(255,140,60,0)']
            ]);
            for (let k = 1; k < 3; k++) {
                const rm = ROOMS[k];
                if (!inCull(game, rm.x, rm.y, rm.w, rm.h)) continue;
                ctx.globalAlpha = c.wa[k] * (0.85 + 0.15 * Math.sin(t * 5.3 + k * 2));
                blob(ctx, wl, rm.flip ? rm.x + rm.w - 135 : rm.x + 135, rm.y + 60, 110, 0.6);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }

        frame(ctx, W, H, PAL.edge);
    },
};
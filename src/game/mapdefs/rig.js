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

let _seed = 0x51A7E6 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ffa040',
    slab: '#2c3138',
    slabShade: '#101318',
    sky: '#212632',
    deck: '#0d1014',
    deckDeep: '#030405',
    edge: 'rgba(255,190,120,0.10)',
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
    x: 0,
    y: FLOOR,
    w: W,
    h: H - FLOOR
}, 'main');
pair({
    x: 420,
    y: 2020,
    w: 280,
    h: 180
}, 'box');
pair({
    x: 0,
    y: 1840,
    w: 420,
    h: 30
}, 'deck');
pair({
    x: 0,
    y: 1660,
    w: 200,
    h: 180
}, 'deck');
pair({
    x: 820,
    y: 2020,
    w: 180,
    h: 180
}, 'box');
pair({
    x: 1000,
    y: 1840,
    w: 260,
    h: 30
}, 'deck');
pair({
    x: 1260,
    y: 1660,
    w: 160,
    h: 30
}, 'deck');
pair({
    x: 1380,
    y: 1480,
    w: 220,
    h: 24
}, 'deck');
single({
    x: 1760,
    y: 2020,
    w: 880,
    h: 180
}, 'box');
single({
    x: 1940,
    y: 1840,
    w: 520,
    h: 180
}, 'deck');
single({
    x: 2120,
    y: 1660,
    w: 160,
    h: 180
}, 'deck');





const SPR = {
    quarters: [-200, 1595.4, 545.3, 604.6],
    crane: [954.9, 932.7, 915, 1239.6],
    module: [1752.1, 1107.5, 895.4, 913.1],
};
const IMGS = {};
for (const k of ['plate', 'refl', 'fire', 'bolts', 'face', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/rig-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const iw = (im) => im.naturalWidth || im.width;
const ih = (im) => im.naturalHeight || im.height;


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1714 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;

const FIRE = [0.4146, 0.0047, 0.2917, 0.4364];
const TIP = [0.6578, 0.3582];

const BOLT_Y = 0.1214,
    BOLT_H = 0.5034;
const BOLTS = [
    [0.1339, 0.2602],
    [0.3805, 0.4388],
    [0.7284, 0.9378]
];
const MIR_H = 300;

const DECK_T = 30;
const FACE_H = 180;




const SOD = [255, 170, 80],
    WARM = [255, 196, 120],
    FLARE = [255, 130, 40],
    HOT = [255, 214, 140];
const BOLTC = [170, 205, 255],
    AVI = [255, 40, 30],
    SPRAY = [190, 210, 230];
const LIGHTS = [];

function light(x, y, r, c, k, id = -1) {
    LIGHTS.push({
        x,
        y,
        r,
        c,
        k,
        id
    });
}

function lightPair(x, y, r, c, k, id = -1) {
    light(x, y, r, c, k, id);
    light(W - x, y, r, c, k, id < 0 ? -1 : id + 10);
}
lightPair(300, 1890, 220, SOD, 0.6, 0);
lightPair(-40, 1955, 200, WARM, 0.45);
lightPair(1190, 1765, 170, WARM, 0.5);
lightPair(1458, 1455, 240, SOD, 0.7, 1);
light(MID, 1890, 260, SOD, 0.6, 2);

const AVIS = [
    [-55, 1252],
    [W + 55, 1252],
    [MID, 1120]
];


const RAIN = [];
for (let q = 0; q < 300; q++) RAIN.push(rnd(), rnd(), rr(0.85, 1.15), rr(0.7, 1.3));

const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);
const SPL = [];
for (let q = 0; q < 140; q++) {
    const i = q < 70 ? 0 : 1 + ((rnd() * (SLABS.length - 1)) | 0);
    SPL.push(i, rnd(), rnd(), rr(0.5, 1.3));
}

const GLINTS = [];
for (let q = 0; q < 90; q++) GLINTS.push(rr(-200, W + 200), rnd() ** 1.5, rnd(), rr(1.4, 3.6));

const ORDER = SLABS.map((s, i) => i).filter((i) => i > 0).sort((a, b) => SLABS[b].y - SLABS[a].y);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

function cache(map) {
    return once(map, () => ({
        rings: [],
        feet: []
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
        rg.addColorStop(0, rgba(col, 0.55));
        rg.addColorStop(0.4, rgba(col, 0.17));
        rg.addColorStop(1, rgba(col, 0));
        return rg;
    });
}

function blob(ctx, fill, x, y, rx, ry) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    ctx.fillStyle = fill;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

function vGrad(ctx, c, key, stops) {
    return grad(ctx, c, key, (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        for (const [k, col] of stops) lg.addColorStop(k, col);
        return lg;
    });
}

function vFill(ctx, fill, x, y, w, h) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 1, 1);
    ctx.restore();
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1700, 800, MID, 1700, 3200);
        rg.addColorStop(0, 'rgba(2,4,8,0)');
        rg.addColorStop(1, 'rgba(2,4,8,0.45)');
        return rg;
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
        VIEW.x0 = -200;
        VIEW.y0 = 0;
        VIEW.x1 = W + 200;
        VIEW.y1 = H;
    }
    return VIEW;
}
const tierOf = (game) => (game && game.q && game.q.tier) || 0;

function roar(t) {
    return 0.86 + 0.07 * Math.sin(t * 9.3) + 0.05 * Math.sin(t * 23.1 + 1.3) + 0.06 * Math.sin(t * 1.7);
}

function hum(t, id) {
    if (id < 0) return 1;
    const bucket = Math.floor(t * 0.5 + id * 0.61);
    if (hash(bucket * 613 + id * 97) < 0.08) return 0.75 + 0.25 * Math.abs(Math.sin(t * 31 + id));
    return 0.95 + 0.05 * Math.sin(t * 2 + id);
}


let LBOLT = 0;

function lightning(t) {
    const SLOT = 1.3;
    const k = Math.floor(t / SLOT);
    for (let j = k; j >= k - 1; j--) {
        const h = hash(j * 7919 + 29);
        if (h > 0.22) continue;
        const u = t - (j * SLOT + hash(j * 31 + 7) * 0.5);
        if (u < 0 || u > 0.75) continue;
        LBOLT = h < 0.08 ? 0 : h < 0.13 ? 1 : 2;
        if (u < 0.05) return 1;
        if (u < 0.1) return 0.2;
        if (u < 0.17) return 0.85;
        return (0.85 * (1 - (u - 0.17) / 0.58)) ** 2;
    }
    return 0;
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

function drawPair(ctx, game, k) {
    const im = img(k);
    if (!im) return false;
    const [x, y, w, h] = SPR[k];
    if (!game || inCull(game, x, y, w, h)) ctx.drawImage(im, x, y, w, h);
    if (!game || inCull(game, W - x - w, y, w, h)) blit(ctx, im, W - x - w, y, w, h, true);
    return true;
}

function drawOne(ctx, game, k) {
    const im = img(k);
    if (!im) return false;
    const [x, y, w, h] = SPR[k];
    if (!game || inCull(game, x, y, w, h)) ctx.drawImage(im, x, y, w, h);
    return true;
}

function drawKit(ctx, game) {
    if (!drawPair(ctx, game, 'quarters')) {
        ctx.fillStyle = '#5c6670';
        ctx.fillRect(-200, 1690, 400, 510);
        ctx.fillRect(W - 200, 1690, 400, 510);
    }
    if (!drawPair(ctx, game, 'crane')) {
        ctx.fillStyle = '#9a8420';
        ctx.fillRect(1094, 1870, 156, 150);
        ctx.fillRect(W - 1250, 1870, 156, 150);
    }
    if (!drawOne(ctx, game, 'module')) {
        ctx.fillStyle = '#4a5058';
        ctx.fillRect(1920, 1870, 560, 150);
        ctx.fillRect(2180, 1150, 40, 510);
    }

    ctx.fillStyle = '#0c0e12';
    for (const x of [-60, W + 48]) {
        if (!inCull(game, x - 80, 1240, 170, 420)) continue;
        ctx.fillRect(x, 1250, 12, 410);
        ctx.fillRect(x - 60, 1320, 132, 5);
        ctx.fillRect(x - 40, 1400, 92, 5);
    }
}


function tileRun(ctx, im, tile, x0, x1, y, h, phase) {
    const w0 = iw(im),
        h0 = ih(im);
    let u = x0 - ((((x0 + phase) % tile) + tile) % tile);
    for (; u < x1; u += tile) {
        const a = Math.max(u, x0),
            b = Math.min(u + tile, x1);
        if (b <= a) continue;
        const f0 = (a - u) / tile,
            f1 = (b - u) / tile;
        ctx.drawImage(im, f0 * w0, 0, (f1 - f0) * w0, h0, a, y, b - a, h);
    }
}

function gratingCanvas(c) {
    if (c.gr) return c.gr;
    if (c.grFail || typeof document === 'undefined') return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = 240;
        cv.height = 60;
        const g = cv.getContext('2d');
        const lg = g.createLinearGradient(0, 0, 0, 60);
        lg.addColorStop(0, '#59616b');
        lg.addColorStop(0.3, '#363c45');
        lg.addColorStop(1, '#1b1f25');
        g.fillStyle = lg;
        g.fillRect(0, 0, 240, 60);

        g.fillStyle = '#c99a22';
        g.fillRect(0, 0, 240, 14);
        g.fillStyle = 'rgba(40,30,10,0.55)';
        for (let k = 0; k < 9; k++) g.fillRect((k * 53) % 240, 3 + (k * 7) % 9, 6 + (k * 13) % 10, 3);

        g.fillStyle = 'rgba(10,12,16,0.75)';
        for (let x = 4; x < 240; x += 12) g.fillRect(x, 16, 4, 40);
        g.fillStyle = 'rgba(150,160,175,0.18)';
        for (let x = 4; x < 240; x += 12) g.fillRect(x + 4, 16, 1, 40);
        g.fillStyle = 'rgba(10,12,16,0.9)';
        g.fillRect(0, 56, 240, 4);
        c.gr = cv;
        return cv;
    } catch (e) {
        c.grFail = true;
        return null;
    }
}

function drawDeck(ctx, c, x0, x1, y, t) {
    const gr = gratingCanvas(c);
    if (gr) tileRun(ctx, gr, 120, x0, x1, y, t, 0);
    else {
        ctx.fillStyle = PAL.slab;
        ctx.fillRect(x0, y, x1 - x0, t);
    }
    ctx.fillStyle = 'rgba(4,5,8,0.92)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, t + 2);
    ctx.fillRect(x1, y, 2, t + 2);
    ctx.fillRect(x0 - 2, y + t, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(255,214,120,0.95)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(170,200,255,0.25)';
    ctx.fillRect(x0 + 1, y + 3, x1 - x0 - 2, 1);
}

function drawBox(ctx, c, i, x0, x1, y, bottom) {
    const im = img('face');
    const top = y + DECK_T - 4,
        h = bottom - top;
    if (h > 0) {
        if (im) tileRun(ctx, im, FACE_H * iw(im) / ih(im), x0, x1, top, h, x0 * 0.61);
        else {
            ctx.fillStyle = '#3a3f46';
            ctx.fillRect(x0, top, x1 - x0, h);
        }
        if (i === 1 || i === 2) {

            ctx.fillStyle = 'rgba(120,34,20,0.62)';
            ctx.fillRect(x0, top, x1 - x0, h);
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            for (let x = x0 + 8; x < x1 - 4; x += 16) ctx.fillRect(x, top + 4, 5, h - 8);
            ctx.fillStyle = 'rgba(255,170,140,0.08)';
            for (let x = x0 + 13; x < x1 - 4; x += 16) ctx.fillRect(x, top + 4, 2, h - 8);
            ctx.fillStyle = 'rgba(10,8,8,0.8)';
            ctx.fillRect(x0 + (x1 - x0) * 0.62, top + 6, 4, h - 12);
            ctx.fillRect(x0 + (x1 - x0) * 0.72, top + 6, 4, h - 12);
        }
        vFill(ctx, vGrad(ctx, c, 'fshade', [
            [0, 'rgba(4,6,10,0.65)'],
            [0.2, 'rgba(4,6,10,0.2)'],
            [1, 'rgba(4,6,10,0.05)']
        ]), x0, top, x1 - x0, h);
        ctx.fillStyle = 'rgba(4,5,8,0.92)';
        ctx.fillRect(x0 - 2, top, 2, h);
        ctx.fillRect(x1, top, 2, h);
    }
    drawDeck(ctx, c, x0, x1, y, DECK_T);
}




const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['face', 'quarters', 'crane', 'module'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, -MIR_X * MIR_S, FLOOR * MIR_S);
        drawKit(g, null);
        for (const i of ORDER) {
            if (KIND[i] !== 'box') continue;
            const [a, b, y] = TOPS[i];
            const s = SLABS[i];
            drawBox(g, c, i, a, b, y, s.y + s.h);
        }
        bakeFade(g, cv, 0.4, 0.8);
        c.mir = cv;
        return cv;
    } catch (e) {
        c.mirFail = true;
        return null;
    }
}

function bakeFade(g, cv, mid, end) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    const lg = g.createLinearGradient(0, 0, 0, cv.height);
    lg.addColorStop(0, 'rgba(2,3,5,0.15)');
    lg.addColorStop(0.5, `rgba(2,3,5,${mid})`);
    lg.addColorStop(1, `rgba(2,3,5,${end})`);
    g.fillStyle = lg;
    g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'source-over';
}

function reflCanvas(c) {
    if (c.refl) return c.refl;
    const im = img('refl');
    if (c.reflFail || !im || typeof document === 'undefined') return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = iw(im);
        cv.height = ih(im);
        const g = cv.getContext('2d');
        g.fillStyle = PAL.deck;
        g.fillRect(0, 0, cv.width, cv.height);
        g.drawImage(im, 0, 0, cv.width, cv.height);
        bakeFade(g, cv, 0.2, 0.55);
        c.refl = cv;
        return cv;
    } catch (e) {
        c.reflFail = true;
        return null;
    }
}


function trackFeet(c, game, t) {
    const players = game && game.players;
    if (!players) return;
    const R = c.rings;
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        const f = c.feet[i] || (c.feet[i] = {
            air: true,
            last: -9,
            x: 0
        });
        if (!p || p.dead || p.hidden) {
            f.air = true;
            continue;
        }
        const foot = p.y + (p.radius || 54);
        let on = -1;
        for (let k = 0; k < TOPS.length; k++) {
            const T = TOPS[k];
            if (Math.abs(foot - T[2]) < 6 && p.x > T[0] - 10 && p.x < T[1] + 10) {
                on = T[2];
                break;
            }
        }
        if (on >= 0) {
            if (f.air) {
                R.push(p.x, on, t, 1);
                f.last = t;
            } else if (Math.abs(p.x - f.x) > 0.8 && t - f.last > 0.2) {
                R.push(p.x, on, t, 0.35);
                f.last = t;
            }
        }
        f.air = on < 0;
        f.x = p.x;
    }
    let k = 0;
    while (k < R.length && t - R[k + 2] > 1.2) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 160) R.splice(0, R.length - 160);
}

function drawBolt(ctx, bolts, which, X0, Y0) {
    const w0 = iw(bolts),
        h0 = ih(bolts);
    const [a, b] = BOLTS[which];
    ctx.drawImage(bolts, a * w0, 0, (b - a) * w0, h0, X0 + a * PLATE_W, Y0 + BOLT_Y * PLATE_H, (b - a) * PLATE_W, BOLT_H * PLATE_H);
}


export default {
    name: N_('THE RIG'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 560,
            y: 2020 - 54 - 6
        },
        {
            x: W - 560,
            y: 2020 - 54 - 6
        },
    ],

    stims: [{
        x: 1500,
        y: FLOOR
    }, {
        x: W - 1500,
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
        ctx.fillStyle = PAL.sky;
        if (plate) {
            ctx.fillRect(-500, -400, W + 1000, Y0 + 402);
            ctx.fillRect(-500, Y0 + PLATE_H - 40, W + 1000, H + 300 - (Y0 + PLATE_H - 40));
            if (X0 > -500) ctx.fillRect(-500, Y0, X0 + 501, PLATE_H);
            if (X0 + PLATE_W < W + 500) ctx.fillRect(X0 + PLATE_W - 1, Y0, W + 501 - X0 - PLATE_W, PLATE_H);
            ctx.drawImage(plate, X0, Y0, PLATE_W, PLATE_H);
        } else {
            ctx.fillRect(-500, -400, W + 1000, H + 800);
        }

        ctx.globalCompositeOperation = 'lighter';

        const R = roar(t);
        const tx = X0 + TIP[0] * PLATE_W,
            ty = Y0 + TIP[1] * PLATE_H;
        const fire = img('fire');
        if (fire) {
            const fx = X0 + FIRE[0] * PLATE_W,
                fy = Y0 + FIRE[1] * PLATE_H,
                fw = FIRE[2] * PLATE_W,
                fh = FIRE[3] * PLATE_H;
            ctx.globalAlpha = 0.32 * R;
            ctx.drawImage(fire, fx, fy, fw, fh);
            if (tier < 2) {

                const s = 1.05 + 0.04 * Math.sin(t * 5.3);
                ctx.save();
                ctx.translate(tx, ty);
                ctx.rotate(-0.03 + 0.03 * Math.sin(t * 3.1));
                ctx.scale(s, s);
                ctx.globalAlpha = 0.22 * (0.7 + 0.3 * Math.sin(t * 13.7));
                ctx.drawImage(fire, fx - tx, fy - ty, fw, fh);
                ctx.restore();
            }
        }
        ctx.globalAlpha = 0.5 * R;
        blob(ctx, colGlow(ctx, c, FLARE), tx - 220, ty - 260, 620, 480);
        ctx.globalAlpha = 0.55 * R;
        blob(ctx, colGlow(ctx, c, HOT), tx - 40, ty - 50, 140, 120);

        const L = lightning(t);
        if (L > 0.01) {
            const bolts = img('bolts');
            if (bolts) {
                ctx.globalAlpha = Math.min(1, L * 1.25);
                drawBolt(ctx, bolts, LBOLT, X0, Y0);
            }
            const [a, b] = BOLTS[LBOLT];
            ctx.globalAlpha = L * 0.5;
            blob(ctx, colGlow(ctx, c, BOLTC), X0 + (a + b) * 0.5 * PLATE_W, Y0 + 0.25 * PLATE_H, 700, 600);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        drawKit(ctx, game);

        ctx.globalCompositeOperation = 'lighter';

        for (const Lt of LIGHTS) {
            if (!inCull(game, Lt.x - Lt.r, Lt.y - Lt.r, Lt.r * 2, Lt.r * 2)) continue;
            ctx.globalAlpha = Lt.k * 0.75 * hum(t, Lt.id);
            blob(ctx, colGlow(ctx, c, Lt.c), Lt.x, Lt.y, Lt.r * 0.6, Lt.r * 0.55);
        }

        const on = fract(t * 0.5) < 0.18;
        if (on) {
            for (const [x, y] of AVIS) {
                if (!inCull(game, x - 60, y - 60, 120, 120)) continue;
                ctx.globalAlpha = 0.9;
                blob(ctx, colGlow(ctx, c, AVI), x, y, 50, 50);
            }
        }

        if (tier < 2) {
            ctx.globalAlpha = 0.12 * R;
            blob(ctx, colGlow(ctx, c, FLARE), MID + 500, 1300, 2400, 900);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    },






    drawSlabs(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX] = camOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        const v = viewOf(game);
        const players = game && game.players;
        const bullets = game && game.bullets;
        const L = lightning(t);
        const Rr = roar(t);


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        const reflB = reflCanvas(c);
        if (!reflB) {
            ctx.fillStyle = PAL.deck;
            ctx.fillRect(-500 + sox, FLOOR, W + 1000, H + 300 - FLOOR);
        } else if (!(game && game.cull && game.cull.on) || game.cull.y1 > FLOOR + MIR_H) {
            ctx.fillStyle = PAL.deckDeep;
            ctx.fillRect(-500 + sox, FLOOR + MIR_H - 2, W + 1000, H + 300 - FLOOR - MIR_H);
        }
        trackFeet(c, game, t);
        if (v.y1 > FLOOR) {
            const x0 = Math.max(-300, v.x0),
                x1 = Math.min(W + 300, v.x1);
            const ppx = (camX - MID) * 0.1;
            const STRIPS = tier === 0 ? 16 : tier === 1 ? 10 : 5;
            const sh = MIR_H / STRIPS;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H + 200 - FLOOR);
            ctx.clip();

            if (reflB) {
                const rh = reflB.height / STRIPS;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 3.1 + q * 1.7) * (0.6 + q * 0.2) + Math.sin(t * 7.3 + q * 2.9) * 0.6;
                    ctx.drawImage(reflB, 0, q * rh, reflB.width, rh, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const mh = mir.height / STRIPS;
                ctx.globalAlpha = 0.6;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 2.7 + q * 1.1) * (0.4 + q * 0.16);
                    ctx.drawImage(mir, 0, q * mh, mir.width, mh, MIR_X + wob, FLOOR + q * sh, MIR_W, sh + 0.6);
                }
                ctx.globalAlpha = 1;
            }

            ctx.globalCompositeOperation = 'lighter';

            const fxw = PLATE_X + ppx + TIP[0] * PLATE_W - 160;
            if (fxw > x0 - 400 && fxw < x1 + 400) {
                ctx.globalAlpha = 0.5 * Rr;
                blob(ctx, colGlow(ctx, c, FLARE), fxw, FLOOR + 170, 120, 170);
                if (tier === 0) {
                    ctx.globalAlpha = 0.35 * Rr;
                    blob(ctx, colGlow(ctx, c, HOT), fxw + Math.sin(t * 4) * 6, FLOOR + 150, 28, 150);
                }
            }
            for (const Lt of LIGHTS) {
                if (Lt.x < x0 - 80 || Lt.x > x1 + 80) continue;
                const d = FLOOR - Lt.y;
                const len = Math.min(MIR_H, 70 + d * 0.35);
                const wob = Math.sin(t * 3.3 + Lt.x * 0.01) * 3;
                ctx.globalAlpha = Math.min(1, Lt.k * 1.1) * hum(t, Lt.id);
                blob(ctx, colGlow(ctx, c, Lt.c), Lt.x + wob, FLOOR + len * 0.5, 20 + d * 0.015, len * 0.55);
            }

            if (L > 0.01) {
                const [a, b] = BOLTS[LBOLT];
                const bx = PLATE_X + ppx + (a + b) * 0.5 * PLATE_W;
                ctx.globalAlpha = L * 0.55;
                blob(ctx, colGlow(ctx, c, BOLTC), bx, FLOOR + 90, 520, 110);
                if (tier < 2) {
                    ctx.globalAlpha = L * 0.18;
                    blob(ctx, colGlow(ctx, c, BOLTC), MID + ppx, FLOOR + 40, 2600, 90);
                }
            }

            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    ctx.globalAlpha = 0.85 * (1 - gap / 600);
                    blob(ctx, colGlow(ctx, c, p.index === 1 ? TEAM_BLUE : TEAM_ORANGE), p.x + Math.sin(t * 6 + p.x * 0.02) * 2, Math.min(H - 10, FLOOR + gap + r), r * 0.55, r * 1.2);
                }
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
            if (bullets && bullets.length) {
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = 'rgba(255,236,200,0.9)';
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

            if (tier < 2) {
                ctx.strokeStyle = 'rgba(190,210,235,1)';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                const NR = tier === 0 ? 70 : 36;
                for (let q = 0; q < NR; q++) {
                    const per = 0.7 + hash(q * 13) * 0.6;
                    const u = fract(t / per + hash(q * 7));
                    const cyc = Math.floor(t / per + hash(q * 7));
                    const x = -200 + hash(q * 31 + cyc * 17) * (W + 400);
                    if (x < x0 - 30 || x > x1 + 30) continue;
                    const d = hash(q * 11 + cyc * 3) ** 1.4;
                    const y = FLOOR + 8 + d * (MIR_H - 30);
                    const rad = (6 + d * 18) * u;
                    ctx.moveTo(x + rad, y);
                    ctx.ellipse(x, y, rad, rad * 0.22, 0, 0, TAU);
                }
                ctx.globalAlpha = 0.28;
                ctx.stroke();
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = 'rgba(255,190,120,1)';
                ctx.beginPath();
                for (let q = 0; q < GLINTS.length; q += 4) {
                    const x = GLINTS[q];
                    if (x < x0 || x > x1) continue;
                    const k = fract(t / GLINTS[q + 3] + GLINTS[q + 2]);
                    if (k > 0.35) continue;
                    const y = FLOOR + 6 + GLINTS[q + 1] * (MIR_H - 20);
                    const s = Math.sin(Math.PI * k / 0.35) * (1.2 + GLINTS[q + 1] * 2);
                    ctx.moveTo(x + s * 3, y);
                    ctx.ellipse(x, y, s * 3, s * 0.5, 0, 0, TAU);
                }
                ctx.globalAlpha = 0.6;
                ctx.fill();
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1;
            }
            ctx.restore();

            ctx.fillStyle = 'rgba(255,190,100,0.28)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        for (const i of ORDER) {
            if (i >= n) continue;
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            const x0 = a + sl.ox,
                x1 = b + sl.ox,
                yy = y + sl.oy;
            const s = SLABS[i];
            const box = KIND[i] === 'box';
            const bottom = box ? s.y + s.h + sl.oy : yy + DECK_T;
            if (!inCull(game, x0 - 30, yy - 10, x1 - x0 + 60, (box ? bottom - yy : 120) + 20)) continue;
            if (box) drawBox(ctx, c, i, x0, x1, yy, bottom);
            else {


                const k = KIND[i] === 'deck' && SLABS[i].h < 100 ? i : -1;
                if (k === 3 || k === 4 || k === 11 || k === 12) {
                    const left = SIDE[i] === 0;
                    const px = k < 5 ? (left ? x1 - 18 : x0 + 4) : (left ? x1 - 74 : x0 + 60);
                    const pw = k < 5 ? 14 : 14;
                    ctx.fillStyle = '#15191e';
                    ctx.fillRect(px, yy + DECK_T, pw, FLOOR - yy - DECK_T);
                    if (k > 5) {
                        ctx.fillRect(px + (left ? 60 : -60), yy + DECK_T, pw, FLOOR - yy - DECK_T);
                        ctx.strokeStyle = '#15191e';
                        ctx.lineWidth = 4;
                        ctx.beginPath();
                        for (let yb = yy + DECK_T; yb < FLOOR - 60; yb += 90) {
                            const xa = px + pw / 2,
                                xb = px + (left ? 60 : -60) + pw / 2;
                            ctx.moveTo(xa, yb);
                            ctx.lineTo(xb, yb + 90);
                            ctx.moveTo(xb, yb);
                            ctx.lineTo(xa, yb + 90);
                        }
                        ctx.stroke();
                    }
                    ctx.fillStyle = 'rgba(255,200,140,0.16)';
                    ctx.fillRect(px + (left ? pw - 3 : 0), yy + DECK_T, 3, FLOOR - yy - DECK_T);
                }

                vFill(ctx, vGrad(ctx, c, 'shad', [
                    [0, 'rgba(2,3,6,0.6)'],
                    [1, 'rgba(2,3,6,0)']
                ]), x0, yy + DECK_T, x1 - x0, 34);
                drawDeck(ctx, c, x0, x1, yy, DECK_T);
            }
        }

        ctx.globalCompositeOperation = 'lighter';
        for (const Lt of LIGHTS) {
            if (Lt.c !== SOD || !inCull(game, Lt.x - 200, Lt.y - 40, 400, 300)) continue;
            ctx.globalAlpha = 0.35 * hum(t, Lt.id);
            blob(ctx, colGlow(ctx, c, SOD), Lt.x, Lt.y + 60, 200, 110);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        const R = c.rings;
        if (R.length || tier < 2) {
            ctx.fillStyle = 'rgba(200,220,240,1)';
            ctx.beginPath();
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 2];
                if (age < 0 || age > 0.8) continue;
                const x = R[q],
                    y = R[q + 1],
                    big = R[q + 3];
                const nb = big > 0.8 ? 14 : 5;
                for (let b = 0; b < nb; b++) {
                    const hb = hash(x * 7 + R[q + 2] * 131 + b * 17);
                    const ang = Math.PI * (0.1 + 0.8 * hb);
                    const sp = (90 + 200 * hash(b * 31 + R[q + 2] * 7)) * (0.5 + big * 0.5);
                    const ex = x + Math.cos(ang) * sp * age * (b % 2 ? 1 : -1);
                    const ey = y - Math.sin(ang) * sp * age * 1.2 + 700 * age * age;
                    if (ey > y + 2) continue;
                    const s = 2.2 * (1 - age / 0.8);
                    ctx.moveTo(ex + s, ey);
                    ctx.arc(ex, ey, s, 0, TAU);
                }
            }
            if (tier < 2) {
                for (let q = 0; q < SPL.length; q += 4) {
                    const i = SPL[q];
                    if (i >= n) continue;
                    const u = fract(t / SPL[q + 3] + SPL[q + 2]);
                    if (u > 0.25) continue;
                    const T = TOPS[i];
                    const sl = slideOf(map, i);
                    const x = T[0] + sl.ox + (T[1] - T[0]) * fract(SPL[q + 1] + Math.floor(t / SPL[q + 3] + SPL[q + 2]) * 0.618);
                    if (x < v.x0 || x > v.x1 || T[2] < v.y0 || T[2] > v.y1) continue;
                    const k = u / 0.25;
                    for (const sgn of [-1, 1]) {
                        const ex = x + sgn * k * 9,
                            ey = T[2] + sl.oy - Math.sin(Math.PI * k) * 8;
                        ctx.moveTo(ex + 1.4, ey);
                        ctx.arc(ex, ey, 1.4, 0, TAU);
                    }
                }
            }
            ctx.globalAlpha = 0.7;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    },





    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        const v = viewOf(game);
        const L = lightning(t);

        ctx.globalCompositeOperation = 'lighter';
        for (const Lt of LIGHTS) {
            if (Lt.c !== SOD) continue;
            if (!inCull(game, Lt.x - 120, Lt.y - 120, 240, 240)) continue;
            ctx.globalAlpha = 0.4 * hum(t, Lt.id);
            blob(ctx, colGlow(ctx, c, Lt.c), Lt.x, Lt.y, 60, 60);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';

        const NR = tier === 0 ? RAIN.length / 4 : tier === 1 ? 150 : 70;
        const vw = v.x1 - v.x0 + 400,
            vh = v.y1 - v.y0 + 400;
        ctx.lineWidth = 1.4;
        for (let layer = 0; layer < 2; layer++) {
            const sp = layer ? 2300 : 1500,
                len = layer ? 70 : 42,
                slant = 0.32;
            ctx.strokeStyle = layer ? 'rgba(200,215,235,1)' : 'rgba(150,170,200,1)';
            ctx.globalAlpha = (layer ? 0.32 : 0.22) * (1 + L * 1.5);
            ctx.beginPath();
            for (let q = layer; q < NR; q += 2) {
                const b = q * 4;
                const fy = fract(RAIN[b + 1] + t * sp * RAIN[b + 2] / vh);
                const y = v.y0 - 200 + fy * vh;
                const x = v.x0 - 200 + fract(RAIN[b] - fy * vh * slant / vw + (layer ? 0.37 : 0)) * vw;
                const l = len * RAIN[b + 3];
                ctx.moveTo(x, y);
                ctx.lineTo(x - l * slant, y + l);
            }
            ctx.stroke();
        }
        ctx.globalAlpha = 1;

        if (L > 0.02 && tier < 2) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = L * 0.09;
            ctx.fillStyle = 'rgba(170,200,255,1)';
            ctx.fillRect(v.x0 - 20, v.y0 - 20, v.x1 - v.x0 + 40, v.y1 - v.y0 + 40);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }
        if (tier === 0) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(-200, -200, W + 400, H + 400);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
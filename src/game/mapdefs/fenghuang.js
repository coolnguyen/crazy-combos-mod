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

let _seed = 0x7E4A11 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200,
    LAND = 2020;

const PAL = {
    accent: '#ff9a4a',
    slab: '#6e4a30',
    slabShade: '#2a1a10',
    sky: '#2b4a5d',
    water: '#0b1a24',
    waterDeep: '#03080d',
    edge: 'rgba(255,200,150,0.10)',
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
}, 'river');
pair({
    x: 0,
    y: LAND,
    w: 560,
    h: 180
}, 'landing');
pair({
    x: 340,
    y: 1840,
    w: 440,
    h: 24
}, 'balcony');
pair({
    x: 0,
    y: 1660,
    w: 400,
    h: 30
}, 'gallery');
pair({
    x: 880,
    y: LAND,
    w: 120,
    h: 180
}, 'post');
pair({
    x: 1140,
    y: LAND,
    w: 260,
    h: 180
}, 'boat');
pair({
    x: 1170,
    y: 1840,
    w: 190,
    h: 24
}, 'awning');
pair({
    x: 1460,
    y: LAND,
    w: 180,
    h: 180
}, 'stair');
pair({
    x: 1640,
    y: 1840,
    w: 220,
    h: 360
}, 'stair');
pair({
    x: 1860,
    y: LAND,
    w: 100,
    h: 180
}, 'footing');
single({
    x: 1860,
    y: 1660,
    w: 680,
    h: 30
}, 'deck');
single({
    x: 2110,
    y: 1480,
    w: 180,
    h: 24
}, 'ridge');





const SPR = {
    house: [-200, 1286.5, 1003.6, 913.5],
    boat: [820, 1738.5, 638, 461.5],
    bridge: [1422.9, 1559.2, 1554.3, 627.1],
    pavilion: [2027.1, 1473, 346.4, 188],
};
const IMGS = {};
for (const k of ['plate', 'refl', 'deck', 'lantern0', 'lantern1', 'lantern2', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/fenghuang-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const iw = (im) => im.naturalWidth || im.width;
const ih = (im) => im.naturalHeight || im.height;


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1714 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;
const MIR_H = 300;
const SQ = 0.62;
const ARCH_X = MID,
    ARCH_Y = 1905;


const DECK_T = 30;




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
const WARM = [255, 176, 96],
    GOLD = [255, 200, 120],
    RED = [255, 80, 52],
    RAIN = [170, 205, 225];
lightPair(12, 1960, 200, WARM, 0.5, 0);
lightPair(228, 1946, 200, WARM, 0.45, 1);
lightPair(98, 1760, 180, WARM, 0.45, 2);
lightPair(286, 1760, 180, WARM, 0.45, 3);
lightPair(468, 1790, 150, RED, 0.6, 4);
lightPair(690, 1790, 150, RED, 0.6, 5);
lightPair(1238, 1966, 170, GOLD, 0.6, 6);
lightPair(1394, 1904, 130, RED, 0.6, 7);
lightPair(1711, 1790, 150, RED, 0.6, 8);
lightPair(1896, 1580, 150, RED, 0.6, 9);
light(2142, 1590, 120, RED, 0.5, 20);
light(2258, 1590, 120, RED, 0.5, 21);
light(MID, 1612, 150, GOLD, 0.55, 22);

const ARCH = [
    [2120, 1868],
    [2160, 1850],
    [2200, 1838],
    [2240, 1850],
    [2280, 1868],
    [2135, 1905],
    [2265, 1905]
];
for (let q = 0; q < ARCH.length; q++) light(ARCH[q][0], ARCH[q][1], 110, q % 2 ? RED : GOLD, 0.55, 30 + q);


const STRINGS = [];

function string2(x0, y0, x1, y1, sag, n) {
    STRINGS.push([x0, y0, x1, y1, sag, n]);
    STRINGS.push([W - x0, y0, W - x1, y1, sag, n]);
}
string2(392, 1478, 1892, 1556, 90, 10);

const FAR = [];
for (let q = 0; q < 22; q++) FAR.push(-200 + q * 220 + (hash(q * 31) - 0.5) * 80);


const DROPS = [];
for (let q = 0; q < 260; q++) DROPS.push(rnd(), rnd(), rr(0.9, 1.4), rr(0.6, 1.4));

const RINGS = [];
for (let q = 0; q < 70; q++) RINGS.push(rnd(), rnd() ** 1.3, rnd(), rr(0.7, 1.6));

const MIST = [];
for (let q = 0; q < 8; q++) MIST.push(rr(1700, 2150), rr(400, 900), rr(40, 80), rr(6, 14) * (q & 1 ? 1 : -1), rnd() * 6000);


const TOPS = SLABS.map((s) => [s.x - (s.x === 0 ? 110 : 0), s.x + s.w + (s.x + s.w === W ? 110 : 0), s.y]);

const TOP_CDF = []; {
    let acc = 0;
    for (let i = 1; i < TOPS.length; i++) {
        acc += TOPS[i][1] - TOPS[i][0];
        TOP_CDF.push(acc);
    }
}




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

function waterGrad(ctx, c) {
    return grad(ctx, c, 'water', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#16303c');
        lg.addColorStop(0.25, PAL.water);
        lg.addColorStop(1, PAL.waterDeep);
        return lg;
    });
}

function depthFade(ctx, c) {
    return grad(ctx, c, 'dfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(3,8,13,0)');
        lg.addColorStop(0.55, 'rgba(3,8,13,0.25)');
        lg.addColorStop(1, 'rgba(3,8,13,0.55)');
        return lg;
    });
}

function plateFoot(ctx, c) {
    return grad(ctx, c, 'pfoot', (g) => {
        const lg = g.createLinearGradient(0, FLOOR - 380, 0, FLOOR);
        lg.addColorStop(0, 'rgba(34,58,72,0)');
        lg.addColorStop(1, 'rgba(34,58,72,0.5)');
        return lg;
    });
}

function shadowGrad(ctx, c) {
    return grad(ctx, c, 'shad', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, 'rgba(4,8,12,0.6)');
        lg.addColorStop(1, 'rgba(4,8,12,0)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1700, 800, MID, 1700, 3200);
        rg.addColorStop(0, 'rgba(2,6,10,0)');
        rg.addColorStop(1, 'rgba(2,6,10,0.42)');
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

function flame(t, id) {
    const b = 0.9 + 0.06 * Math.sin(t * 1.9 + id * 2.1) + 0.04 * Math.sin(t * 7.1 + id * 4.7);
    const bucket = Math.floor(t * 0.4 + id * 0.61);
    if (hash(bucket * 613 + id * 97) < 0.12) return b * (0.84 + 0.16 * Math.abs(Math.sin(t * 23 + id)));
    return b;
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

function drawStandIns(ctx) {
    ctx.fillStyle = '#3a2a20';
    for (const [x, y, w, h] of [
            [0, 1690, 400, 330],
            [560, 1864, 12, 336],
            [770, 1864, 12, 336]
        ]) {
        ctx.fillRect(x, y, w, h);
        ctx.fillRect(W - x - w, y, w, h);
    }
    ctx.fillStyle = '#4a5560';
    for (const [x, y, w, h] of [
            [1460, 2020, 180, 180],
            [1640, 1840, 390, 360],
            [1860, 1690, 680, 80]
        ]) {
        ctx.fillRect(x, y, w, h);
        ctx.fillRect(W - x - w, y, w, h);
    }
}

function tileRun(ctx, im, tile, x0, x1, y, h, phase = 0) {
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

function drawDeck(ctx, x0, x1, y, t) {
    const im = img('deck');
    if (im) tileRun(ctx, im, t * iw(im) / ih(im), x0, x1, y, t, y * 0.73);
    else {
        ctx.fillStyle = PAL.slab;
        ctx.fillRect(x0, y, x1 - x0, t);
    }
    ctx.fillStyle = 'rgba(16,10,6,0.92)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, t + 2);
    ctx.fillRect(x1, y, 2, t + 2);
    ctx.fillRect(x0 - 2, y + t, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(255,214,160,0.85)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(170,215,235,0.3)';
    ctx.fillRect(x0 + 1, y + 3, x1 - x0 - 2, 1);
}




const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['house', 'boat', 'bridge', 'pavilion', 'deck'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');

        g.setTransform(MIR_S, 0, 0, -MIR_S * SQ, -MIR_X * MIR_S, FLOOR * MIR_S * SQ);
        drawPair(g, null, 'house');
        drawPair(g, null, 'boat');
        drawOne(g, null, 'bridge');
        drawOne(g, null, 'pavilion');
        for (let i = 1; i < SLABS.length; i++) {
            const [a, b, y] = TOPS[i];
            drawDeck(g, a, b, y, DECK_T);
        }

        g.globalCompositeOperation = 'lighter';
        const rg = g.createRadialGradient(ARCH_X, ARCH_Y, 0, ARCH_X, ARCH_Y, 220);
        rg.addColorStop(0, 'rgba(255,190,110,0.5)');
        rg.addColorStop(1, 'rgba(255,190,110,0)');
        g.fillStyle = rg;
        g.fillRect(ARCH_X - 220, ARCH_Y - 220, 440, 440);
        g.globalCompositeOperation = 'source-over';
        bakeFade(g, cv);
        c.mir = cv;
        return cv;
    } catch (e) {
        c.mirFail = true;
        return null;
    }
}


function bakeFade(g, cv) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    const lg = g.createLinearGradient(0, 0, 0, cv.height);
    lg.addColorStop(0, 'rgba(3,8,13,0)');
    lg.addColorStop(0.55, 'rgba(3,8,13,0.25)');
    lg.addColorStop(1, 'rgba(3,8,13,0.55)');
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
        const lg = g.createLinearGradient(0, 0, 0, cv.height);
        lg.addColorStop(0, '#16303c');
        lg.addColorStop(0.25, PAL.water);
        lg.addColorStop(1, PAL.waterDeep);
        g.fillStyle = lg;
        g.fillRect(0, 0, cv.width, cv.height);
        g.globalAlpha = 0.9;
        g.drawImage(im, 0, 0, cv.width, cv.height);
        g.globalAlpha = 1;
        bakeFade(g, cv);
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
            x: 0,
            y: 0,
            air: true,
            last: -9
        });
        if (!p || p.dead || p.hidden) {
            f.air = true;
            continue;
        }
        const r = p.radius || 54;
        const onWater = Math.abs(p.y + r - FLOOR) < 6;
        if (onWater) {
            const moved = Math.abs(p.x - f.x);
            if (f.air) {
                R.push(p.x, t, r * 1.7, 1);
                f.last = t;
            } else if (moved > 0.8 && t - f.last > 0.18) {
                R.push(p.x, t, r * 0.8, 0.5);
                f.last = t;
            }
        }
        f.air = !onWater;
        f.x = p.x;
        f.y = p.y;
    }
    let k = 0;
    while (k < R.length && t - R[k + 1] > 2.2) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 160) R.splice(0, R.length - 160);
}


function lantern(ctx, k, x, y, sway) {
    const im = img('lantern' + (k % 3));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.fillStyle = 'rgba(16,12,10,0.9)';
    ctx.fillRect(-0.8, 0, 1.6, 10);
    if (im) ctx.drawImage(im, -15, 8, 30, 30 * ih(im) / iw(im));
    else {
        ctx.fillStyle = k % 3 === 1 ? '#e8a530' : '#c8352a';
        ctx.beginPath();
        ctx.ellipse(0, 26, 15, 17, 0, 0, TAU);
        ctx.fill();
    }
    ctx.restore();
}

const PT = [0, 0];

function onString(s, u, sw) {
    const [ax, ay, bx, by, sag] = s;
    const cx = (ax + bx) / 2 + sw,
        cy = (ay + by) / 2 + sag * 2;
    PT[0] = (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * cx + u * u * bx;
    PT[1] = (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * cy + u * u * by;
    return PT;
}

function rain(ctx, v, t, n, k, wind) {
    const vw = v.x1 - v.x0 + 200,
        vh = v.y1 - v.y0 + 200;
    const len = 26 + 34 * k,
        sp = 1500 + 900 * k;
    ctx.beginPath();
    for (let q = 0; q < n * 4 && q < DROPS.length; q += 4) {
        const y = v.y0 - 100 + fract(DROPS[q + 1] + t * sp * DROPS[q + 2] / vh) * vh;
        const x = v.x0 - 100 + fract(DROPS[q] + (y - v.y0) * wind / vw + k * 0.37) * vw;
        const l = len * DROPS[q + 3];
        ctx.moveTo(x, y);
        ctx.lineTo(x - wind * l, y - l);
    }
    ctx.stroke();
}


export default {
    name: N_('FENGHUANG'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 190,
            y: LAND - 54 - 6
        },
        {
            x: W - 190,
            y: LAND - 54 - 6
        },
    ],

    stims: [{
        x: 1070,
        y: FLOOR
    }, {
        x: W - 1070,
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


        if (tier < 2) {
            const v = viewOf(game);
            ctx.strokeStyle = 'rgba(175,205,220,0.16)';
            ctx.lineWidth = 1.2;
            rain(ctx, v, t * 0.6, tier === 0 ? 50 : 30, 0, 0.12);
        }

        if (tier === 0) {
            ctx.globalAlpha = 0.45;
            for (let q = 0; q < MIST.length; q += 5) {
                const span = W + 2400;
                const x = -1200 + fract((MIST[q + 4] + t * MIST[q + 3]) / span) * span + px * 0.5;
                const y = MIST[q] + py;
                if (!inCull(game, x - MIST[q + 1], y - MIST[q + 2], MIST[q + 1] * 2, MIST[q + 2] * 2)) continue;
                blob(ctx, colGlow(ctx, c, [130, 160, 175]), x, y, MIST[q + 1], MIST[q + 2]);
            }
            ctx.globalAlpha = 1;
        }
        ctx.fillStyle = plateFoot(ctx, c);
        ctx.fillRect(-500, FLOOR - 380, W + 1000, 386);



        const any = drawPair(ctx, game, 'house') | drawPair(ctx, game, 'boat') | drawOne(ctx, game, 'bridge') | drawOne(ctx, game, 'pavilion');
        if (!any) drawStandIns(ctx);


        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (!inCull(game, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2)) continue;
            ctx.globalAlpha = L.k * 0.75 * (L.id >= 0 ? flame(t, L.id) : 1);
            blob(ctx, colGlow(ctx, c, L.c), L.x, L.y, L.r * 0.6, L.r * 0.55);
        }

        if (inCull(game, ARCH_X - 260, ARCH_Y - 220, 520, 520)) {
            ctx.globalAlpha = 0.55 + 0.06 * Math.sin(t * 1.3) + 0.04 * Math.sin(t * 4.1);
            blob(ctx, colGlow(ctx, c, GOLD), ARCH_X, ARCH_Y + 40, 230, 260);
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


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        const reflB = reflCanvas(c);
        if (!reflB) {
            ctx.fillStyle = waterGrad(ctx, c);
            ctx.fillRect(-500 + sox, FLOOR, W + 1000, H + 300 - FLOOR);
        } else if (!(game && game.cull && game.cull.on) || game.cull.y1 > H) {
            ctx.fillStyle = PAL.waterDeep;
            ctx.fillRect(-500 + sox, H - 2, W + 1000, 302);
        }
        trackFeet(c, game, t);
        if (v.y1 > FLOOR) {
            const x0 = Math.max(-300, v.x0),
                x1 = Math.min(W + 300, v.x1);
            const ppx = (camX - MID) * 0.1;
            const STRIPS = tier === 0 ? 18 : tier === 1 ? 12 : 6;
            const sh = MIR_H / STRIPS;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H + 200 - FLOOR);
            ctx.clip();

            if (reflB) {
                const rh = reflB.height / STRIPS;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.4 + q * 0.7) * (1.2 + q * 0.35) + Math.sin(t * 3.1 + q * 1.9) * 1.1;
                    ctx.drawImage(reflB, 0, q * rh, reflB.width, rh, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const mh = mir.height / STRIPS;
                ctx.globalAlpha = 0.7;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.3 + q * 0.8) * (0.9 + q * 0.4) + Math.sin(t * 2.9 + q * 1.7) * 1.1;
                    ctx.drawImage(mir, 0, q * mh, mir.width, mh, MIR_X + wob, FLOOR + q * sh, MIR_W, sh + 0.6);
                }
                ctx.globalAlpha = 1;
            }
            if (!reflB) {
                ctx.fillStyle = depthFade(ctx, c);
                ctx.fillRect(x0, FLOOR, x1 - x0, H + 200 - FLOOR);
            }

            ctx.globalCompositeOperation = 'lighter';

            if (ARCH_X > x0 - 300 && ARCH_X < x1 + 300) {
                ctx.globalAlpha = 0.34 + 0.05 * Math.sin(t * 1.3);
                blob(ctx, colGlow(ctx, c, GOLD), ARCH_X, FLOOR + (FLOOR - ARCH_Y) * SQ, 230, 150);
            }

            for (const L of LIGHTS) {
                if (L.x < x0 - 80 || L.x > x1 + 80) continue;
                const f = L.id >= 0 ? flame(t, L.id) : 1;
                const d = FLOOR - L.y;
                const len = Math.min(H - FLOOR, 90 + d * 0.45);
                const wob = Math.sin(t * 2.3 + L.x * 0.01) * 4;
                ctx.globalAlpha = Math.min(1, L.k * 1.1) * f;
                blob(ctx, colGlow(ctx, c, L.c), L.x + wob, FLOOR + len * 0.5, 20 + d * 0.02, len * 0.55);
                if (tier) continue;
                ctx.globalAlpha *= 0.8;
                blob(ctx, colGlow(ctx, c, L.c), L.x - wob, FLOOR + len * 0.45, 5 + d * 0.004, len * 0.48);
            }

            ctx.globalAlpha = 0.35;
            for (let q = 0; q < FAR.length; q++) {
                const x = FAR[q] + ppx;
                if (x < x0 - 30 || x > x1 + 30) continue;
                blob(ctx, colGlow(ctx, c, q % 3 ? WARM : RED), x + Math.sin(t * 1.9 + q) * 2, FLOOR + 50, 8, 52);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';


            if (players) {
                ctx.globalCompositeOperation = 'lighter';
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    const my = Math.min(H - 10, FLOOR + (gap + r) * SQ);
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    ctx.globalAlpha = 0.85 * (1 - gap / 600);
                    blob(ctx, colGlow(ctx, c, col), p.x + Math.sin(t * 5 + p.x * 0.02) * 2, my, r * 0.55, r * 1.25 * SQ);
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
            if (bullets && bullets.length) {
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = 'rgba(255,236,200,0.9)';
                ctx.beginPath();
                let anyB = false;
                for (let i = 0; i < bullets.length && i < 60; i++) {
                    const b = bullets[i];
                    if (!b || b.dead) continue;
                    const gap = FLOOR - b.y;
                    if (gap < 0 || gap > 450 || b.x < x0 || b.x > x1) continue;
                    const y = FLOOR + gap * SQ;
                    ctx.moveTo(b.x + 5, y);
                    ctx.ellipse(b.x, y, 5, 6, 0, 0, TAU);
                    anyB = true;
                }
                if (anyB) ctx.fill();
                ctx.globalAlpha = 1;
            }


            ctx.strokeStyle = 'rgba(190,220,235,0.9)';
            ctx.lineWidth = 1.4;
            const NR = tier === 0 ? RINGS.length : tier === 1 ? 160 : 60;
            ctx.beginPath();
            for (let q = 0; q < NR; q += 4) {
                const age = fract(t / RINGS[q + 3] + RINGS[q + 2]);
                const cyc = Math.floor(t / RINGS[q + 3] + RINGS[q + 2]);
                const x = x0 + fract(RINGS[q] + hash(cyc * 131 + q) * 0.7) * (x1 - x0);
                const d = RINGS[q + 1];
                const y = FLOOR + 6 + d * 260;
                const rad = (4 + d * 10) * (0.3 + age * 2.2);
                ctx.moveTo(x + rad, y);
                ctx.ellipse(x, y, rad, rad * 0.2, 0, 0, TAU);
            }
            ctx.globalAlpha = 0.22;
            ctx.stroke();
            const R = c.rings;
            ctx.lineWidth = 2;
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 1];
                if (age < 0 || age > 2.2) continue;
                const k = age / 2.2,
                    big = R[q + 3];
                const rad = R[q + 2] * (0.35 + age * 1.4);
                const y = FLOOR + 8 + age * 4;
                ctx.globalAlpha = (1 - k) * (1 - k) * big * 0.8;
                ctx.beginPath();
                ctx.ellipse(R[q], y, rad, rad * 0.16, 0, 0, TAU);
                if (age > 0.3) ctx.ellipse(R[q], y, rad * 0.6, rad * 0.6 * 0.16, 0, 0, TAU);
                ctx.stroke();

                if (big > 0.8 && age < 0.9 && tier < 2) {
                    ctx.fillStyle = 'rgba(200,228,240,1)';
                    ctx.beginPath();
                    for (let b = 0; b < 10; b++) {
                        const hb = hash(R[q] * 7 + R[q + 1] * 131 + b * 17);
                        const ang = Math.PI * (0.15 + 0.7 * hb);
                        const sp = 110 + 180 * hash(b * 31 + R[q + 1] * 7);
                        const x = R[q] + Math.cos(ang) * sp * age * (b % 2 ? 1 : -1);
                        const yy = FLOOR - Math.sin(ang) * sp * age + 520 * age * age;
                        if (yy > FLOOR + 4) continue;
                        const s = 2.6 * (1 - age);
                        ctx.moveTo(x + s, yy);
                        ctx.arc(x, yy, s, 0, TAU);
                    }
                    ctx.globalAlpha = 0.8 * (1 - age / 0.9);
                    ctx.fill();
                }
            }
            ctx.globalAlpha = 1;
            ctx.restore();

            ctx.fillStyle = 'rgba(190,220,235,0.2)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        ctx.fillStyle = shadowGrad(ctx, c);
        for (let i = 1; i < n; i++) {
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            if (!inCull(game, a + sl.ox, y, b - a, 80)) continue;
            ctx.save();
            ctx.translate(a + sl.ox, y + sl.oy + DECK_T - 4);
            ctx.scale(b - a, 30);
            ctx.fillRect(0, 0, 1, 1);
            ctx.restore();
        }
        for (let i = 1; i < n; i++) {
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            const x0 = a + sl.ox,
                x1 = b + sl.ox,
                yy = y + sl.oy;
            if (!inCull(game, x0 - 4, yy - 4, x1 - x0 + 8, DECK_T + 8)) continue;
            drawDeck(ctx, x0, x1, yy, DECK_T);
        }

        if (tier < 2 && TOP_CDF.length) {
            const total = TOP_CDF[TOP_CDF.length - 1];
            const NS = tier === 0 ? 70 : 36;
            ctx.fillStyle = 'rgba(200,226,240,0.75)';
            ctx.beginPath();
            for (let q = 0; q < NS; q++) {
                const per = 0.45 + 0.4 * hash(q * 7 + 3);
                const cyc = Math.floor(t / per + hash(q * 13));
                const age = fract(t / per + hash(q * 13));
                if (age > 0.35) continue;
                let u = hash(cyc * 977 + q * 31) * total,
                    i = 0;
                while (i < TOP_CDF.length - 1 && u > TOP_CDF[i]) i++;
                const [a, b, y] = TOPS[i + 1];
                const x = a + (u - (i ? TOP_CDF[i - 1] : 0));
                if (x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1 || x > b) continue;
                const k = age / 0.35;
                const s = 1.6 * (1 - k);
                for (const dx of [-1, 1]) {
                    const xx = x + dx * k * 12,
                        yy = y - 2 - Math.sin(k * Math.PI) * 9;
                    ctx.moveTo(xx + s, yy);
                    ctx.arc(xx, yy, s, 0, TAU);
                }
            }
            ctx.fill();
        }


        ctx.strokeStyle = 'rgba(14,10,8,0.85)';
        ctx.lineWidth = 2;
        for (const s of STRINGS) {
            const [ax, ay, bx, by, sag, cnt] = s;
            if (!inCull(game, Math.min(ax, bx), Math.min(ay, by) - 10, Math.abs(bx - ax), Math.abs(by - ay) + sag + 100)) continue;
            const sw = Math.sin(t * 0.9 + ax * 0.01) * 6;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.quadraticCurveTo((ax + bx) / 2 + sw, (ay + by) / 2 + sag * 2, bx, by);
            ctx.stroke();
            for (let k = 1; k <= cnt; k++) {
                const [x, y] = onString(s, k / (cnt + 1), sw);
                lantern(ctx, k + (ax > MID ? 1 : 0), x, y, Math.sin(t * 1.4 + k * 1.3 + ax * 0.003) * 0.12);
            }
        }
        if (tier < 2) {
            ctx.globalCompositeOperation = 'lighter';
            for (const s of STRINGS) {
                const cnt = s[5];
                for (let k = 1; k <= cnt; k++) {
                    const [x, y0] = onString(s, k / (cnt + 1), 0);
                    const y = y0 + 28;
                    if (!inCull(game, x - 50, y - 50, 100, 100)) continue;
                    ctx.globalAlpha = 0.45 * flame(t, k + s[0]);
                    blob(ctx, colGlow(ctx, c, (k + (s[0] > MID ? 1 : 0)) % 3 === 1 ? GOLD : RED), x, y, 50, 50);
                }
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }
    },




    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (L.c !== GOLD) continue;
            if (!inCull(game, L.x - 120, L.y - 120, 240, 240)) continue;
            ctx.globalAlpha = (0.32 + 0.05 * Math.sin(t * 2 + L.x)) * (L.id >= 0 ? flame(t, L.id) : 1);
            blob(ctx, colGlow(ctx, c, L.c), L.x, L.y, 55, 55);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';

        const v = viewOf(game);
        ctx.strokeStyle = 'rgba(190,218,232,0.26)';
        ctx.lineWidth = 1.6;
        rain(ctx, v, t, tier === 0 ? 65 : tier === 1 ? 40 : 22, 1, 0.16);
        if (tier === 0) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(-200, -200, W + 400, H + 400);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
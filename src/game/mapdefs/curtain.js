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

let _seed = 0xC0A7A | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ffcf7a',
    slab: '#2a2420',
    slabShade: '#0e0b0a',
    sky: '#111326',
    floor: '#0a0809',
    edge: 'rgba(255,214,160,0.10)',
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
}, 'floor');
pair({
    x: 1300,
    y: 2020,
    w: 240,
    h: 180
}, 'case');
pair({
    x: 0,
    y: 1840,
    w: 1240,
    h: 30
}, 'deck');
pair({
    x: 760,
    y: 1660,
    w: 160,
    h: 24
}, 'deck');
pair({
    x: 0,
    y: 1480,
    w: 700,
    h: 30
}, 'deck');
pair({
    x: 760,
    y: 1300,
    w: 160,
    h: 24
}, 'deck');
pair({
    x: 980,
    y: 1120,
    w: 520,
    h: 30
}, 'deck');
pair({
    x: 1340,
    y: 1660,
    w: 640,
    h: 20
}, 'deck');
single({
    x: 2080,
    y: 1480,
    w: 240,
    h: 24
}, 'deck');




const SPR = {
    wing: [-200, 760, 1800, 1440],
    centre: [1339.5, 1000, 1721.7, 841.6],
};
const IMGS = {};
for (const k of ['plate', 'refl', 'deck', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/curtain-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const iw = (im) => im.naturalWidth || im.width;
const ih = (im) => im.naturalHeight || im.height;


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1714 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;
const PAR_X = 0.04,
    PAR_Y = 0.01;

const GAP_X = MID,
    GAP_TOP = 300,
    GAP_W = 260,
    GAP_GLOW_Y = 1500;
const MIR_H = 300;
const SQ = 0.5;


const SPOT_X = 1455,
    SPOT_Y = 1068,
    SPOT_AIM_X = 1900,
    SPOT_AIM_Y = 2200;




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
const WARM = [255, 182, 100],
    GOLD = [255, 206, 130],
    AMBER = [255, 170, 80],
    BLUE = [90, 140, 255],
    ROSE = [255, 120, 110];
lightPair(287, 1931, 150, BLUE, 0.8);
lightPair(515, 1990, 170, WARM, 0.7, 0);
lightPair(1122, 2028, 110, WARM, 0.55, 1);

const LANTERNS = [1437, 1587, 1742, 1892],
    LANT_Y = 1782;
for (let q = 0; q < 4; q++) lightPair(LANTERNS[q], LANT_Y, 90, GOLD, 0.5, 2 + q);


const DUST = [];
for (let q = 0; q < 170; q++) DUST.push(rr(1300, 3100), rr(700, 2190), rnd(), rr(4, 14), rr(1.2, 2.8));

const GLIT = [];
for (let q = 0; q < 60; q++) GLIT.push(rr(1700, 2700), rnd(), rr(0.025, 0.05), rr(20, 70), rr(2, 4));

const RAYS = [];
for (let q = 0; q < 12; q++) {
    const side = q % 2;
    const a = rr(-0.75, 0.55);
    RAYS.push(side ? Math.PI - a : a, rr(0.05, 0.12), rnd() * TAU);
}

const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y, s.h]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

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

function floorGrad(ctx, c) {
    return grad(ctx, c, 'floor', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#1a1416');
        lg.addColorStop(0.3, PAL.floor);
        lg.addColorStop(1, '#030305');
        return lg;
    });
}

function shadowGrad(ctx, c) {
    return grad(ctx, c, 'shad', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, 'rgba(2,4,10,0.62)');
        lg.addColorStop(1, 'rgba(2,4,10,0)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1600, 900, MID, 1600, 3200);
        rg.addColorStop(0, 'rgba(2,3,10,0)');
        rg.addColorStop(1, 'rgba(2,3,10,0.5)');
        return rg;
    });
}

function rayGrad(ctx, c) {
    return grad(ctx, c, 'ray', (g) => {
        const lg = g.createLinearGradient(0, 0, 1, 0);
        lg.addColorStop(0, 'rgba(255,206,130,0.0)');
        lg.addColorStop(0.06, 'rgba(255,206,130,0.24)');
        lg.addColorStop(0.4, 'rgba(255,190,110,0.07)');
        lg.addColorStop(1, 'rgba(255,180,100,0)');
        return lg;
    });
}

function spotGrad(ctx, c) {
    return grad(ctx, c, 'spot', (g) => {
        const lg = g.createLinearGradient(0, 0, 1, 0);
        lg.addColorStop(0, 'rgba(230,240,255,0.30)');
        lg.addColorStop(0.5, 'rgba(210,225,255,0.10)');
        lg.addColorStop(1, 'rgba(200,215,255,0.03)');
        return lg;
    });
}

function shadeGrad(ctx, c) {
    return grad(ctx, c, 'shade', (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, 'rgba(46,14,6,0.62)');
        rg.addColorStop(0.55, 'rgba(46,14,6,0.4)');
        rg.addColorStop(1, 'rgba(46,14,6,0)');
        return rg;
    });
}

function coneGrad(ctx, c) {
    return grad(ctx, c, 'cone', (g) => {
        const lg = g.createLinearGradient(0, LANT_Y, 0, FLOOR);
        lg.addColorStop(0, 'rgba(255,196,120,0.30)');
        lg.addColorStop(0.5, 'rgba(255,186,110,0.09)');
        lg.addColorStop(1, 'rgba(255,180,100,0.03)');
        return lg;
    });
}

function slitGrad(ctx, c) {
    return grad(ctx, c, 'slit', (g) => {
        const lg = g.createLinearGradient(-1, 0, 1, 0);
        lg.addColorStop(0, 'rgba(255,200,120,0)');
        lg.addColorStop(0.35, 'rgba(255,214,150,0.5)');
        lg.addColorStop(0.5, 'rgba(255,240,210,0.9)');
        lg.addColorStop(0.65, 'rgba(255,214,150,0.5)');
        lg.addColorStop(1, 'rgba(255,200,120,0)');
        return lg;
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
    const b = 0.92 + 0.05 * Math.sin(t * 1.7 + id * 2.1) + 0.03 * Math.sin(t * 6.3 + id * 4.7);
    const bucket = Math.floor(t * 0.4 + id * 0.61);
    if (hash(bucket * 613 + id * 97) < 0.1) return b * (0.86 + 0.14 * Math.abs(Math.sin(t * 23 + id)));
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



const CUE = [255, 206, 130];
const CUES = [
    [255, 206, 130],
    [255, 150, 120],
    [255, 214, 140],
    [255, 236, 200]
];

function cueAt(t) {
    const u = t / 18,
        n = Math.floor(u),
        f = u - n;
    const a = CUES[((n % 4) + 4) % 4],
        b = CUES[(((n + 1) % 4) + 4) % 4];
    const k = f < 0.8 ? 0 : (1 - Math.cos((f - 0.8) / 0.2 * Math.PI)) * 0.5;
    for (let i = 0; i < 3; i++) CUE[i] = Math.round(a[i] + (b[i] - a[i]) * k);
    CUE.gk = 'cue' + CUE.join('_');
    return CUE;
}

function gapAt(t) {
    const swell = 0.92 + 0.05 * Math.sin(t * 0.5) + 0.03 * Math.sin(t * 1.9);

    const u = fract(t / 11 + 0.3),
        cross = u < 0.24 ? Math.sin(u / 0.24 * Math.PI) : 0;
    return {
        k: swell * (1 - 0.35 * cross),
        cross: u < 0.24 ? u / 0.24 : -1
    };
}

function spotAim(t, side) {
    const x = SPOT_AIM_X + 160 * Math.sin(t * 0.23 + side * 2.1) + 60 * Math.sin(t * 0.61 + side);
    return side ? W - x : x;
}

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

function drawWings(ctx, game) {
    const im = img('wing');
    if (!im) return false;
    const [x, y, w, h] = SPR.wing;
    if (!game || inCull(game, x, y, w, h)) ctx.drawImage(im, x, y, w, h);
    if (!game || inCull(game, W - x - w, y, w, h)) blit(ctx, im, W - x - w, y, w, h, true);
    return true;
}

function drawCentre(ctx, game) {
    const im = img('centre');
    if (!im) return false;
    const [x, y, w, h] = SPR.centre;
    if (!game || inCull(game, x, y, w, h)) ctx.drawImage(im, x, y, w, h);
    return true;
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
    ctx.fillStyle = 'rgba(6,5,6,0.94)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, t + 2);
    ctx.fillRect(x1, y, 2, t + 2);
    ctx.fillRect(x0 - 2, y + t, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(255,224,170,0.9)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(200,225,255,0.55)';
    ctx.fillRect(x0 + 1, y + 4, x1 - x0 - 2, 2);
}




const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['wing', 'centre', 'deck'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S * SQ, -MIR_X * MIR_S, FLOOR * MIR_S * SQ);
        drawWings(g, null);
        drawCentre(g, null);
        for (let i = 0; i < SLABS.length; i++) {
            if (KIND[i] !== 'deck') continue;
            const [a, b, y, h] = TOPS[i];
            if (FLOOR - y > MIR_H / SQ + 40) continue;
            drawDeck(g, a, b, y, h - 2);
        }
        bakeFade(g, cv, 0.3, 0.8);
        c.mir = cv;
        return cv;
    } catch (e) {
        c.mirFail = true;
        return null;
    }
}

function bakeFade(g, cv, a0, a1) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    const lg = g.createLinearGradient(0, 0, 0, cv.height);
    lg.addColorStop(0, `rgba(6,5,8,${a0})`);
    lg.addColorStop(1, `rgba(3,3,6,${a1})`);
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
        g.fillStyle = PAL.floor;
        g.fillRect(0, 0, cv.width, cv.height);
        g.drawImage(im, 0, 0, cv.width, cv.height);
        bakeFade(g, cv, 0.0, 0.6);
        c.refl = cv;
        return cv;
    } catch (e) {
        c.reflFail = true;
        return null;
    }
}

function slitPath(ctx, x, top, w) {
    ctx.beginPath();
    ctx.moveTo(x - 6, top);
    ctx.lineTo(x + 6, top);
    ctx.lineTo(x + w * 0.5, FLOOR);
    ctx.lineTo(x - w * 0.5, FLOOR);
    ctx.closePath();
}


export default {
    name: N_('CURTAIN CALL'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 600,
            y: FLOOR - 54 - 6
        },
        {
            x: W - 600,
            y: FLOOR - 54 - 6
        },
    ],

    stims: [{
        x: 1880,
        y: FLOOR
    }, {
        x: W - 1880,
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
        const px = (camX - MID) * PAR_X,
            py = (camY - H * 0.5) * PAR_Y;
        const X0 = PLATE_X + px,
            Y0 = PLATE_Y + py;
        const gx = GAP_X + px;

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
            ctx.fillStyle = '#5a0e12';
            ctx.fillRect(1200, 300, 2000, FLOOR - 300);
            ctx.fillStyle = '#ffd890';
            slitPath(ctx, gx, GAP_TOP + py, GAP_W);
            ctx.fill();
        }

        const cue = cueAt(t);
        const gap = gapAt(t);
        const visGap = !game || inCull(game, gx - 900, GAP_TOP - 200, 1800, FLOOR - GAP_TOP + 200);


        if (visGap && gap.cross >= 0) {
            ctx.save();
            slitPath(ctx, gx, GAP_TOP + py, GAP_W);
            ctx.clip();
            const sx = gx - 180 + gap.cross * 360;
            const sh = shadeGrad(ctx, c);
            blob(ctx, sh, sx, 1900 + py, 90, 330);
            blob(ctx, sh, sx + 6, 1545 + py, 52, 58);
            blob(ctx, sh, sx - 40, 2080 + py, 150, 140);
            ctx.restore();
        }

        ctx.globalCompositeOperation = 'lighter';
        if (visGap) {

            ctx.globalAlpha = 0.22 * gap.k;
            ctx.save();
            ctx.translate(gx, GAP_TOP + py);
            ctx.scale(GAP_W * 0.42, FLOOR - GAP_TOP);
            ctx.fillStyle = slitGrad(ctx, c);
            ctx.beginPath();
            ctx.moveTo(-0.05, 0);
            ctx.lineTo(0.05, 0);
            ctx.lineTo(1, 1);
            ctx.lineTo(-1, 1);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            if (tier === 0) {
                ctx.globalAlpha = 0.15 * gap.k;
                blob(ctx, colGlow(ctx, c, cue), gx, GAP_GLOW_Y + py, 620, 760);
            }
            ctx.globalAlpha = 0.22 * gap.k;
            blob(ctx, colGlow(ctx, c, cue), gx, FLOOR - 60, 1100, 260);
        }

        if (tier < 2 && visGap) {
            const rg = rayGrad(ctx, c);
            const L = 1500;
            const nr = tier === 0 ? RAYS.length : 6;
            for (let q = 0; q < nr * 3; q += 3) {
                const a = RAYS[q] + 0.04 * Math.sin(t * 0.21 + RAYS[q + 2]);
                const br = 0.6 * Math.max(0, 0.45 + 0.55 * Math.sin(t * 0.33 + RAYS[q + 2])) * gap.k;
                ctx.globalAlpha = br;
                ctx.save();
                ctx.translate(gx, 1450 + 650 * fract(RAYS[q + 2] * 0.37) + py);
                ctx.rotate(a);
                ctx.fillStyle = rg;
                const wdt = RAYS[q + 1];
                ctx.beginPath();
                ctx.moveTo(30, -8);
                ctx.lineTo(L, -L * wdt);
                ctx.lineTo(L, L * wdt);
                ctx.lineTo(30, 8);
                ctx.closePath();
                ctx.scale(L, 1);
                ctx.fill();
                ctx.restore();
            }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';



        if (!drawWings(ctx, game)) {
            ctx.fillStyle = '#1c2230';
            for (const x of [20, 680, 1220]) {
                ctx.fillRect(x, 1100, 14, 1100);
                ctx.fillRect(W - x - 14, 1100, 14, 1100);
            }
            ctx.fillStyle = '#2a2a30';
            ctx.fillRect(1300, 2020, 240, 180);
            ctx.fillRect(W - 1540, 2020, 240, 180);
        }
        if (!drawCentre(ctx, game)) {
            ctx.fillStyle = '#b08a40';
            ctx.beginPath();
            ctx.arc(MID, 1440, 140, 0.15 * Math.PI, 0.85 * Math.PI);
            ctx.arc(MID, 1400, 120, 0.85 * Math.PI, 0.15 * Math.PI, true);
            ctx.fill();
        }


        if (tier < 2) {
            ctx.globalCompositeOperation = 'lighter';
            const sg = spotGrad(ctx, c);
            for (const side of [0, 1]) {
                const sx = side ? W - SPOT_X : SPOT_X;
                const ax = spotAim(t, side),
                    ay = SPOT_AIM_Y;
                const dx = ax - sx,
                    dy = ay - SPOT_Y,
                    L = Math.hypot(dx, dy);
                if (game && !inCull(game, Math.min(sx, ax) - 150, SPOT_Y, Math.abs(dx) + 300, dy + 40)) continue;
                ctx.globalAlpha = tier === 0 ? 1 : 0.8;
                ctx.save();
                ctx.translate(sx, SPOT_Y);
                ctx.rotate(Math.atan2(dy, dx));
                ctx.fillStyle = sg;
                ctx.beginPath();
                ctx.moveTo(0, -10);
                ctx.lineTo(L, -95);
                ctx.lineTo(L, 95);
                ctx.lineTo(0, 10);
                ctx.closePath();
                ctx.scale(L, 1);
                ctx.fill();
                ctx.restore();

                ctx.globalAlpha = 0.5;
                blob(ctx, colGlow(ctx, c, [215, 228, 255]), ax, ay - 10, 150, 46);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        ctx.globalCompositeOperation = 'lighter';
        if (tier < 2) {
            const cg = coneGrad(ctx, c);
            ctx.fillStyle = cg;
            for (const side of [0, 1]) {
                if (game && !inCull(game, side ? W - 1980 : 1340, LANT_Y, 640, FLOOR - LANT_Y)) continue;
                for (let q = 0; q < 4; q++) {
                    const x = side ? W - LANTERNS[q] : LANTERNS[q];
                    ctx.globalAlpha = (tier === 0 ? 0.5 : 0.38) * flame(t, 2 + q + side * 10);
                    ctx.beginPath();
                    ctx.moveTo(x - 14, LANT_Y);
                    ctx.lineTo(x + 14, LANT_Y);
                    ctx.lineTo(x + 95, FLOOR);
                    ctx.lineTo(x - 95, FLOOR);
                    ctx.closePath();
                    ctx.fill();
                }
            }
            ctx.globalAlpha = 1;
        }

        for (const L of LIGHTS) {
            if (game && !inCull(game, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2)) continue;
            ctx.globalAlpha = L.k * 0.75 * (L.id >= 0 ? flame(t, L.id) : 1);
            blob(ctx, colGlow(ctx, c, L.c), L.x, L.y, L.r * 0.6, L.r * 0.6);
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
        const ppx = (camX - MID) * PAR_X;
        const gap = gapAt(t);
        const cue = cueAt(t);


        if (v.y1 > FLOOR) {
            const x0 = Math.max(-300, v.x0),
                x1 = Math.min(W + 300, v.x1);
            const reflB = reflCanvas(c);
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR, x1 - x0, H + 300 - FLOOR);
            ctx.clip();
            if (reflB) {
                ctx.drawImage(reflB, 0, 0, reflB.width, reflB.height, PLATE_X + ppx, FLOOR, PLATE_W, MIR_H);
                ctx.fillStyle = '#050406';
                ctx.fillRect(-500, FLOOR + MIR_H - 1, W + 1000, H + 300);
            } else {
                ctx.fillStyle = floorGrad(ctx, c);
                ctx.fillRect(-500, FLOOR, W + 1000, H + 300 - FLOOR);
            }

            const plate = img('plate');
            if (plate) {
                const D = MIR_H / SQ,
                    X0 = PLATE_X + ppx;
                const sy = (FLOOR + 6 - D - PLATE_Y) / PLATE_H * ih(plate),
                    sh = D / PLATE_H * ih(plate);
                ctx.save();
                ctx.globalAlpha = 0.34;
                ctx.translate(0, FLOOR);
                ctx.scale(1, -SQ);
                ctx.drawImage(plate, 0, sy, iw(plate), sh, X0, -(D - 6), PLATE_W, D);
                ctx.restore();
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                ctx.globalAlpha = tier === 2 ? 0.36 : 0.42;
                ctx.drawImage(mir, MIR_X, FLOOR, MIR_W, MIR_H);
                if (tier === 0) {
                    ctx.globalAlpha = 0.16;
                    ctx.drawImage(mir, MIR_X, FLOOR + 6, MIR_W, MIR_H);
                }
                ctx.globalAlpha = 1;
            }
            ctx.globalCompositeOperation = 'lighter';

            const gx = GAP_X + ppx;
            if (gx > x0 - 1200 && gx < x1 + 1200) {
                ctx.globalAlpha = 0.75 * gap.k;
                blob(ctx, colGlow(ctx, c, cue), gx, FLOOR + 120, 70, 150);
                ctx.globalAlpha = 0.5 * gap.k;
                blob(ctx, colGlow(ctx, c, cue), gx, FLOOR + 40, 1000, 90);
                if (tier < 2) {
                    ctx.globalAlpha = 0.6 * gap.k;
                    blob(ctx, colGlow(ctx, c, [255, 240, 210]), gx, FLOOR + 70, 22, 110);
                }
            }

            if (tier < 2) {
                ctx.globalAlpha = 0.35;
                for (const side of [0, 1]) blob(ctx, colGlow(ctx, c, [215, 228, 255]), spotAim(t, side), FLOOR + 30, 160, 34);
            }

            for (const L of LIGHTS) {
                if (L.x < x0 - 80 || L.x > x1 + 80 || L.y > FLOOR) continue;
                const f = L.id >= 0 ? flame(t, L.id) : 1;
                const d = FLOOR - L.y;
                const len = Math.min(MIR_H, 70 + d * 0.3);
                ctx.globalAlpha = Math.min(1, L.k * 0.8) * f;
                blob(ctx, colGlow(ctx, c, L.c), L.x, FLOOR + len * 0.45, 24, len * 0.5);
            }

            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gp = FLOOR - (p.y + r);
                    if (gp > 500 || gp < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    ctx.globalAlpha = 0.7 * (1 - gp / 500);
                    blob(ctx, colGlow(ctx, c, col), p.x, Math.min(H - 10, FLOOR + gp + r), r * 0.6, r * 1.15);
                }
            }
            if (bullets && bullets.length && tier < 2) {
                ctx.fillStyle = 'rgba(255,230,190,0.9)';
                ctx.globalAlpha = 0.35;
                ctx.beginPath();
                let any = false;
                for (let i = 0; i < bullets.length && i < 60; i++) {
                    const b = bullets[i];
                    if (!b || b.dead) continue;
                    const gp = FLOOR - b.y;
                    if (gp < 0 || gp > 280 || b.x < x0 || b.x > x1) continue;
                    ctx.moveTo(b.x + 5, FLOOR + gp);
                    ctx.ellipse(b.x, FLOOR + gp, 5, 7, 0, 0, TAU);
                    any = true;
                }
                if (any) ctx.fill();
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
            ctx.restore();

            ctx.fillStyle = 'rgba(255,220,170,0.45)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        ctx.fillStyle = shadowGrad(ctx, c);
        for (let i = 0; i < n; i++) {
            if (KIND[i] !== 'deck') continue;
            const [a, b, y, h] = TOPS[i];
            const sl = slideOf(map, i);
            if (game && !inCull(game, a + sl.ox, y, b - a, 80)) continue;
            ctx.save();
            ctx.translate(a + sl.ox, y + sl.oy + h - 2);
            ctx.scale(b - a, 34);
            ctx.fillRect(0, 0, 1, 1);
            ctx.restore();
        }
        for (let i = 0; i < n; i++) {
            const k = KIND[i];
            if (k === 'floor') continue;
            const [a, b, y, h] = TOPS[i];
            const sl = slideOf(map, i);
            const x0 = a + sl.ox,
                x1 = b + sl.ox,
                yy = y + sl.oy;
            if (game && !inCull(game, x0 - 4, yy - 4, x1 - x0 + 8, h + 8)) continue;
            if (k === 'case') {
                if (!img('wing')) continue;

                ctx.fillStyle = 'rgba(255,224,170,0.6)';
                ctx.fillRect(x0 + 2, yy, x1 - x0 - 4, 2);
                continue;
            }
            drawDeck(ctx, x0, x1, yy, h - 2);
        }


        if (players && tier < 2) {
            ctx.globalCompositeOperation = 'lighter';
            const gx = GAP_X + ppx;
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                const d = Math.abs(p.x - gx) / 900;
                if (d > 1 || p.y < GAP_TOP + 300) continue;
                const r = p.radius || 54;
                ctx.globalAlpha = 0.5 * (1 - d) * gap.k;
                blob(ctx, colGlow(ctx, c, cue), p.x, p.y, r * 1.9, r * 1.9);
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
        if (tier < 2) {
            const nd = tier === 0 ? DUST.length : 85 * 5;
            ctx.fillStyle = 'rgba(255,214,150,1)';
            ctx.beginPath();
            for (let q = 0; q < nd; q += 5) {
                const x = DUST[q] + Math.sin(t * 0.13 + q) * 60;
                const y = DUST[q + 1] - fract(DUST[q + 2] + t * DUST[q + 3] / 1600) * 300 + 150;
                if (game && !inCull(game, x - 4, y - 4, 8, 8)) continue;
                const d = Math.abs(x - GAP_X) / 950;
                if (d > 1) continue;
                const s = DUST[q + 4] * (0.6 + 0.4 * Math.sin(t * 1.3 + q)) * (1 - d * 0.5);
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.globalAlpha = 0.5;
            ctx.fill();

            ctx.fillStyle = 'rgba(255,214,120,1)';
            ctx.beginPath();
            const ng = tier === 0 ? GLIT.length : 30 * 5;
            for (let q = 0; q < ng; q += 5) {
                const u = fract(GLIT[q + 1] + t * GLIT[q + 2]);
                const x = GLIT[q] + Math.sin(t * 0.9 + q) * GLIT[q + 3];
                const y = 600 + u * 1600;
                if (game && !inCull(game, x - 4, y - 4, 8, 8)) continue;
                const s = GLIT[q + 4] * Math.abs(Math.sin(t * 3.1 + q * 1.7));
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.globalAlpha = 0.6;
            ctx.fill();
        }
        for (const L of LIGHTS) {
            if (L.id < 0) continue;
            if (game && !inCull(game, L.x - 120, L.y - 120, 240, 240)) continue;
            ctx.globalAlpha = 0.35 * flame(t, L.id);
            blob(ctx, colGlow(ctx, c, L.c), L.x, L.y, 50, 50);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        if (tier === 0) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(-200, -200, W + 400, H + 400);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
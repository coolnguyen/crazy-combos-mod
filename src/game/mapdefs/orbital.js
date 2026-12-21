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

let _seed = 0x0B17A1 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ffb347',
    slab: '#6c7584',
    slabShade: '#1a2230',
    sky: '#0e0e17',
    deck: '#0b0e18',
    deckDeep: '#03050b',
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
    x: 0,
    y: 2020,
    w: 480,
    h: 180
}, 'dock');
pair({
    x: 0,
    y: 1660,
    w: 420,
    h: 24
}, 'gantry');
pair({
    x: 560,
    y: 1840,
    w: 180,
    h: 24
}, 'drone');
pair({
    x: 780,
    y: 2020,
    w: 280,
    h: 180
}, 'crate');
pair({
    x: 900,
    y: 1840,
    w: 160,
    h: 180
}, 'crate');
pair({
    x: 1120,
    y: 1660,
    w: 200,
    h: 24
}, 'drone');
pair({
    x: 1400,
    y: 1480,
    w: 180,
    h: 24
}, 'hook');
pair({
    x: 1500,
    y: 2020,
    w: 180,
    h: 180
}, 'gear');
single({
    x: 1680,
    y: 1840,
    w: 1040,
    h: 30
}, 'hull');
single({
    x: 2040,
    y: 1660,
    w: 320,
    h: 180
}, 'canopy');
pair({
    x: 1820,
    y: 1480,
    w: 160,
    h: 24
}, 'clamp');
single({
    x: 2120,
    y: 1300,
    w: 160,
    h: 24
}, 'beacon');




const SPR = {
    side: [-200, 1165, 1762.4, 853.1],
    shuttle: [1487.5, 1200.8, 1425.8, 998.3],
};
const IMGS = {};
for (const k of ['plate', 'refl', 'deck', 'panel', 'crate', 'drone', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/orbital-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const iw = (im) => im.naturalWidth || im.width;
const ih = (im) => im.naturalHeight || im.height;


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1714 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;
const SUN_X = PLATE_X + 0.6948 * PLATE_W,
    SUN_Y = PLATE_Y + 0.2103 * PLATE_H;
const PLANET_X = PLATE_X + 0.5 * PLATE_W,
    PLANET_Y = PLATE_Y + 0.58 * PLATE_H,
    PLANET_R = 0.205 * PLATE_W;
const MIR_H = 300;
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
const AMBER = [255, 176, 90],
    GOLD = [255, 204, 128],
    CYAN = [90, 220, 255],
    RED = [255, 60, 50],
    GREEN = [110, 255, 150],
    PLANETC = [120, 210, 230],
    SUNC = [255, 236, 200];
lightPair(232, 1858, 260, AMBER, 0.7, 0);
lightPair(382, 1582, 170, GOLD, 0.6, 1);
lightPair(-130, 1592, 90, GREEN, 0.5, 2);
lightPair(1590, 2106, 150, CYAN, 0.65, 3);
lightPair(1700, 1880, 90, AMBER, 0.5, 4);
light(MID, 1770, 260, CYAN, 0.35, 9);

const DRONES = [];
for (let i = 0; i < SLABS.length; i++)
    if (KIND[i] === 'drone') DRONES.push(i);


const TRAFFIC = [];
for (let q = 0; q < 4; q++) TRAFFIC.push(rr(700, 1700), rr(18, 40) * (q & 1 ? 1 : -1), rnd() * 9000, rr(0.7, 1.3));

const STARS = [];
for (let q = 0; q < 70; q++) STARS.push(rr(-400, W + 400), rr(0, 1500), rnd(), rr(1.1, 2.4));

const GLINTS = [];
for (let q = 0; q < 60; q++) GLINTS.push(rr(-200, W + 200), FLOOR + 8 + rr(0, 1) ** 1.4 * 260, rnd(), rr(2, 5));

const DUST = [];
for (let q = 0; q < 40; q++) DUST.push(rr(0, W), rr(1200, 2180), rr(4, 12), rnd() * TAU);


const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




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

function deckGrad(ctx, c) {
    return grad(ctx, c, 'deckg', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#161b2a');
        lg.addColorStop(0.25, PAL.deck);
        lg.addColorStop(1, PAL.deckDeep);
        return lg;
    });
}

function plateFoot(ctx, c) {
    return grad(ctx, c, 'pfoot', (g) => {
        const lg = g.createLinearGradient(0, FLOOR - 300, 0, FLOOR);
        lg.addColorStop(0, 'rgba(8,10,20,0)');
        lg.addColorStop(1, 'rgba(8,10,20,0.45)');
        return lg;
    });
}

function shadowGrad(ctx, c) {
    return grad(ctx, c, 'shad', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, 'rgba(4,6,14,0.6)');
        lg.addColorStop(1, 'rgba(4,6,14,0)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1600, 900, MID, 1600, 3200);
        rg.addColorStop(0, 'rgba(2,3,10,0)');
        rg.addColorStop(1, 'rgba(2,3,10,0.45)');
        return rg;
    });
}

function sheenGrad(ctx, c) {
    return grad(ctx, c, 'sheen', (g) => {
        const lg = g.createLinearGradient(-1, 0, 1, 0);
        lg.addColorStop(0, 'rgba(120,210,230,0)');
        lg.addColorStop(0.5, 'rgba(120,210,230,0.16)');
        lg.addColorStop(1, 'rgba(120,210,230,0)');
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

function hum(t, id) {
    const b = 0.94 + 0.04 * Math.sin(t * 2.3 + id * 2.1);
    const bucket = Math.floor(t * 0.5 + id * 0.61);
    if (hash(bucket * 613 + id * 97) < 0.08) return b * (0.7 + 0.3 * Math.abs(Math.sin(t * 31 + id)));
    return b;
}

const thrust = (t, i) => 0.8 + 0.12 * Math.sin(t * 19 + i * 3.1) + 0.08 * Math.sin(t * 43 + i * 1.7);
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


const HOOK_X0 = 1380,
    HOOK_X1 = 1640;

function sideOnce(ctx, im) {
    const [x, y, w, h] = SPR.side;
    ctx.fillStyle = '#10141c';
    ctx.fillRect(-200, -100, 748, y + 200);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    for (let yy = 40; yy < y + 100; yy += 120) ctx.fillRect(-200, yy, 748, 5);
    ctx.fillStyle = 'rgba(120,200,230,0.07)';
    ctx.fillRect(536, -100, 12, y + 200);
    const u0 = (HOOK_X0 - x) / w * iw(im),
        u1 = (HOOK_X1 - x) / w * iw(im);
    ctx.drawImage(im, u0, 0, u1 - u0, 2, HOOK_X0, -100, HOOK_X1 - HOOK_X0, y + 101);
    ctx.drawImage(im, x, y, w, h);
}

function drawSide(ctx, game) {
    const im = img('side');
    if (!im) return false;
    const [x, , w] = SPR.side;
    if (!game || inCull(game, x, -100, w, FLOOR + 100)) sideOnce(ctx, im);
    if (!game || inCull(game, W - x - w, -100, w, FLOOR + 100)) {
        ctx.save();
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
        sideOnce(ctx, im);
        ctx.restore();
    }
    return true;
}

function drawShuttle(ctx, game) {
    const im = img('shuttle');
    if (!im) return false;
    const [x, y, w, h] = SPR.shuttle;
    if (!game || inCull(game, x, -100, w, y + h + 100)) {

        ctx.drawImage(im, 0, 0, iw(im), 2, x, -100, w, y + 101);
        ctx.drawImage(im, x, y, w, h);
    }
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

function drawBody(ctx, kind, x0, x1, y0, y1) {
    const im = img(kind === 'crate' ? 'crate' : 'panel');
    const h = y1 - y0;
    if (im) tileRun(ctx, im, kind === 'crate' ? Math.min(x1 - x0, h * iw(im) / ih(im)) : h * iw(im) / ih(im), x0, x1, y0, h, kind === 'crate' ? -x0 : x0 * 0.37);
    else {
        ctx.fillStyle = kind === 'crate' ? '#8a4a20' : '#2a303c';
        ctx.fillRect(x0, y0, x1 - x0, h);
    }

    ctx.fillStyle = 'rgba(6,10,22,0.28)';
    ctx.fillRect(x0, y0 + h * 0.55, x1 - x0, h * 0.45);
    ctx.fillStyle = 'rgba(10,12,20,0.95)';
    ctx.fillRect(x0 - 2, y0, 2, h);
    ctx.fillRect(x1, y0, 2, h);
}

function drawDeck(ctx, x0, x1, y, t) {
    const im = img('deck');
    if (im) tileRun(ctx, im, t * iw(im) / ih(im) * 1.4, x0, x1, y, t, y * 0.73);
    else {
        ctx.fillStyle = PAL.slab;
        ctx.fillRect(x0, y, x1 - x0, t);
    }
    ctx.fillStyle = 'rgba(6,8,14,0.92)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, t + 2);
    ctx.fillRect(x1, y, 2, t + 2);
    ctx.fillRect(x0 - 2, y + t, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(255,214,150,0.9)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(150,220,255,0.3)';
    ctx.fillRect(x0 + 1, y + 3, x1 - x0 - 2, 1);
}

function drawDrone(ctx, x0, x1, y) {
    const im = img('drone');
    const w = x1 - x0 + 24;
    if (im) ctx.drawImage(im, x0 - 12, y + 4, w, w * ih(im) / iw(im));
    else {
        ctx.fillStyle = '#c8ccd2';
        ctx.fillRect(x0, y, x1 - x0, 40);
    }
}
const BLOCKS = new Set(['dock', 'crate']);



const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['side', 'shuttle', 'deck', 'panel', 'crate'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, -MIR_X * MIR_S, FLOOR * MIR_S);
        drawSide(g, null);
        drawShuttle(g, null);
        for (let i = 1; i < SLABS.length; i++) {
            if (!BLOCKS.has(KIND[i])) continue;
            const s = SLABS[i];
            drawBody(g, KIND[i], s.x, s.x + s.w, s.y + DECK_T, s.y + s.h);
            drawDeck(g, s.x, s.x + s.w, s.y, DECK_T);
        }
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
    lg.addColorStop(0, 'rgba(3,5,11,0.1)');
    lg.addColorStop(0.5, 'rgba(3,5,11,0.4)');
    lg.addColorStop(1, 'rgba(3,5,11,0.75)');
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
        lg.addColorStop(0, '#161b2a');
        lg.addColorStop(0.25, PAL.deck);
        lg.addColorStop(1, PAL.deckDeep);
        g.fillStyle = lg;
        g.fillRect(0, 0, cv.width, cv.height);
        g.globalAlpha = 0.85;
        g.drawImage(im, 0, 0, cv.width, cv.height);
        g.globalAlpha = 1;

        g.fillStyle = 'rgba(0,0,0,0.35)';
        for (let x = 0; x < cv.width; x += 40) g.fillRect(x, 0, 1, cv.height);
        g.fillStyle = 'rgba(255,255,255,0.05)';
        for (let x = 1; x < cv.width; x += 40) g.fillRect(x, 0, 1, cv.height);
        bakeFade(g, cv);
        c.refl = cv;
        return cv;
    } catch (e) {
        c.reflFail = true;
        return null;
    }
}


export default {
    name: N_('ORBITAL'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 300,
            y: 2020 - 54 - 6
        },
        {
            x: W - 300,
            y: 2020 - 54 - 6
        },
    ],

    stims: [{
        x: 1240,
        y: FLOOR
    }, {
        x: W - 1240,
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

        if (tier < 2) {
            ctx.fillStyle = 'rgba(225,232,255,1)';
            ctx.beginPath();
            for (let q = 0; q < STARS.length; q += 4) {
                const x = STARS[q] + px * 0.6,
                    y = STARS[q + 1] + py;
                const dx = x - PLANET_X - px,
                    dy = y - PLANET_Y - py;
                if (dx * dx + dy * dy < PLANET_R * PLANET_R * 1.1) continue;
                const k = 0.5 + 0.5 * Math.sin(t * (1.3 + STARS[q + 2] * 2) + STARS[q + 2] * 40);
                const s = STARS[q + 3] * (0.5 + 0.5 * k);
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.globalAlpha = 0.5;
            ctx.fill();
        }

        const sx = SUN_X + px,
            sy = SUN_Y + py;
        ctx.globalAlpha = 0.5 + 0.08 * Math.sin(t * 0.7);
        blob(ctx, colGlow(ctx, c, SUNC), sx, sy, 360, 360);
        if (tier < 2) {
            ctx.globalAlpha = 0.32 + 0.06 * Math.sin(t * 1.3);
            blob(ctx, colGlow(ctx, c, SUNC), sx, sy, 1100, 16);
            ctx.globalAlpha = 0.18;
            blob(ctx, colGlow(ctx, c, PLANETC), sx - 260, sy + 120, 60, 60);
            blob(ctx, colGlow(ctx, c, SUNC), sx - 520, sy + 240, 26, 26);
        }

        if (tier < 2) {
            for (let q = 0; q < TRAFFIC.length; q += 4) {
                const span = W + 1600;
                const x = -800 + fract((TRAFFIC[q + 2] + t * TRAFFIC[q + 1]) / span) * span + px * 0.8;
                const y = TRAFFIC[q] + py;
                const s = TRAFFIC[q + 3];
                if (!inCull(game, x - 80, y - 20, 160, 40)) continue;
                const dir = Math.sign(TRAFFIC[q + 1]);
                ctx.globalAlpha = 0.55;
                blob(ctx, colGlow(ctx, c, [200, 225, 255]), x - dir * 40 * s, y, 50 * s, 3 * s);
                ctx.globalAlpha = 0.9;
                blob(ctx, colGlow(ctx, c, [230, 240, 255]), x, y, 9 * s, 9 * s);
                if (fract(t * 0.9 + q * 0.37) < 0.15) blob(ctx, colGlow(ctx, c, RED), x - dir * 10 * s, y + 2, 12 * s, 12 * s);
            }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = plateFoot(ctx, c);
        ctx.fillRect(-500, FLOOR - 300, W + 1000, 306);



        if (!drawSide(ctx, game)) {
            ctx.fillStyle = '#1e2430';
            ctx.fillRect(-200, 1200, 750, 1000);
            ctx.fillRect(W - 550, 1200, 750, 1000);
        }
        if (!drawShuttle(ctx, game)) {
            ctx.fillStyle = '#b8bec8';
            ctx.fillRect(1680, 1840, 1040, 110);
            ctx.fillRect(2040, 1660, 320, 180);
        }


        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (!inCull(game, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2)) continue;
            ctx.globalAlpha = L.k * 0.75 * (L.id >= 0 ? hum(t, L.id) : 1);
            blob(ctx, colGlow(ctx, c, L.c), L.x, L.y, L.r * 0.6, L.r * 0.55);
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
            ctx.fillStyle = deckGrad(ctx, c);
            ctx.fillRect(-500 + sox, FLOOR, W + 1000, H + 300 - FLOOR);
        } else if (!(game && game.cull && game.cull.on) || game.cull.y1 > H) {
            ctx.fillStyle = PAL.deckDeep;
            ctx.fillRect(-500 + sox, H - 2, W + 1000, 302);
        }
        if (v.y1 > FLOOR) {
            const x0 = Math.max(-300, v.x0),
                x1 = Math.min(W + 300, v.x1);
            const ppx = (camX - MID) * 0.1;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR, x1 - x0, H + 200 - FLOOR);
            ctx.clip();

            if (reflB) ctx.drawImage(reflB, PLATE_X + ppx, FLOOR, PLATE_W, MIR_H);

            const mir = mirrorCanvas(c, map);
            if (mir) {
                ctx.globalAlpha = 0.72;
                ctx.drawImage(mir, MIR_X, FLOOR, MIR_W, MIR_H);
                ctx.globalAlpha = 1;
            }

            ctx.globalCompositeOperation = 'lighter';

            for (const L of LIGHTS) {
                if (L.x < x0 - 80 || L.x > x1 + 80) continue;
                const f = L.id >= 0 ? hum(t, L.id) : 1;
                const d = FLOOR - L.y;
                const len = Math.min(H - FLOOR, 90 + d * 0.6);
                ctx.globalAlpha = Math.min(1, L.k * 0.9) * f;
                blob(ctx, colGlow(ctx, c, L.c), L.x, FLOOR + Math.min(d, len) * 0.6, 18 + L.r * 0.12, Math.min(d, len) * 0.5 + 20);
            }

            for (const i of DRONES) {
                const s = SLABS[i];
                const cx = s.x + s.w / 2;
                if (cx < x0 - 200 || cx > x1 + 200) continue;
                ctx.globalAlpha = 0.45 * thrust(t, i);
                blob(ctx, colGlow(ctx, c, CYAN), cx, FLOOR + 8, s.w * 0.9, 22);
            }

            const gx = SUN_X + ppx;
            if (gx > x0 - 400 && gx < x1 + 400) {
                ctx.globalAlpha = 0.5 + 0.08 * Math.sin(t * 0.7);
                blob(ctx, colGlow(ctx, c, SUNC), gx, FLOOR + 40, 60, 140);
            }

            if (tier < 2) {
                const sp = W + 1600;
                const sxx = -800 + fract(t / 14) * sp;
                if (sxx > x0 - 600 && sxx < x1 + 600) {
                    ctx.globalAlpha = 1;
                    ctx.save();
                    ctx.translate(sxx, FLOOR);
                    ctx.transform(1, 0, -0.9, 1, 0, 0);
                    ctx.scale(380, MIR_H);
                    ctx.fillStyle = sheenGrad(ctx, c);
                    ctx.fillRect(-1, 0, 2, 1);
                    ctx.restore();
                }
            }

            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    const my = Math.min(H - 10, FLOOR + gap + r);
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    ctx.globalAlpha = 0.85 * (1 - gap / 600);
                    blob(ctx, colGlow(ctx, c, col), p.x, my, r * 0.6, r * 1.2);
                    if (gap < 30 && tier < 2) {
                        ctx.globalAlpha = 0.5;
                        blob(ctx, colGlow(ctx, c, col), p.x, FLOOR + 4, r * 1.4, 10);
                    }
                }
            }
            if (bullets && bullets.length) {
                ctx.globalAlpha = 0.55;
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
            }

            if (tier < 2) {
                ctx.fillStyle = 'rgba(200,235,255,1)';
                ctx.beginPath();
                for (let q = 0; q < GLINTS.length; q += 4) {
                    const x = GLINTS[q];
                    if (x < x0 || x > x1) continue;
                    const k = fract(t / GLINTS[q + 3] + GLINTS[q + 2]);
                    if (k > 0.25) continue;
                    const y = GLINTS[q + 1];
                    const s = Math.sin(Math.PI * k / 0.25) * (1.2 + (y - FLOOR) / 140);
                    ctx.moveTo(x + s * 3, y);
                    ctx.ellipse(x, y, s * 3, s * 0.5, 0, 0, TAU);
                }
                ctx.globalAlpha = 0.7;
                ctx.fill();
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
            ctx.restore();
        }

        drawDeck(ctx, -300 + sox, W + 300 + sox, FLOOR, 12);


        ctx.fillStyle = shadowGrad(ctx, c);
        for (let i = 1; i < n; i++) {
            if (BLOCKS.has(KIND[i]) || KIND[i] === 'gear' || KIND[i] === 'canopy') continue;
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            if (!inCull(game, a + sl.ox, y, b - a, 80)) continue;
            ctx.save();
            ctx.translate(a + sl.ox, y + sl.oy + DECK_T - 4);
            ctx.scale(b - a, 24);
            ctx.fillRect(0, 0, 1, 1);
            ctx.restore();
        }
        for (let i = 1; i < n; i++) {
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            const s = SLABS[i];
            const x0 = a + sl.ox,
                x1 = b + sl.ox,
                yy = y + sl.oy;
            const kind = KIND[i];
            if (!inCull(game, x0 - 14, yy - 4, x1 - x0 + 28, Math.max(DECK_T + 8, kind === 'drone' ? 140 : s.h + 4))) continue;
            if (BLOCKS.has(kind)) drawBody(ctx, kind, x0, x1, yy + DECK_T, yy + s.h);
            if (kind === 'drone') drawDrone(ctx, x0, x1, yy);
            drawDeck(ctx, x0, x1, yy, DECK_T);
        }

        ctx.globalCompositeOperation = 'lighter';
        for (const i of DRONES) {
            const s = SLABS[i];
            const sl = slideOf(map, i);
            const x0 = s.x + sl.ox,
                w = s.w + 24;
            const y = s.y + 4 + w * 0.3;
            if (!inCull(game, x0 - 40, y - 40, w + 80, 200)) continue;
            for (const fx of [0.17, 0.83]) {
                const x = x0 - 12 + w * fx;
                const k = thrust(t, i * 2 + fx * 10);
                ctx.globalAlpha = 0.85 * k;
                blob(ctx, colGlow(ctx, c, CYAN), x, y + 14 * k, 18, 34 * k);
                if (tier < 2) {
                    ctx.globalAlpha = 0.35 * k;
                    blob(ctx, colGlow(ctx, c, CYAN), x, y + 60, 26, 70 * k);
                }
            }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    },




    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        ctx.globalCompositeOperation = 'lighter';

        if (inCull(game, MID - 300, 1000, 600, 500)) {
            const ph = t * 2.2;
            const k = 0.5 + 0.5 * Math.cos(ph);
            ctx.globalAlpha = 0.25 + 0.65 * k * k;
            blob(ctx, colGlow(ctx, c, RED), MID - 4, 1264, 70, 70);
            if (tier < 2) {
                ctx.globalAlpha = 0.22 * k;
                blob(ctx, colGlow(ctx, c, RED), MID - 4 + Math.sin(ph) * 160, 1270, 260, 40);
            }
        }
        for (const L of LIGHTS) {
            if (L.c !== AMBER && L.c !== GOLD) continue;
            if (!inCull(game, L.x - 120, L.y - 120, 240, 240)) continue;
            ctx.globalAlpha = 0.35 * (L.id >= 0 ? hum(t, L.id) : 1);
            blob(ctx, colGlow(ctx, c, L.c), L.x, L.y, 60, 60);
        }

        if (tier === 0) {
            ctx.fillStyle = 'rgba(190,225,240,1)';
            ctx.beginPath();
            for (let q = 0; q < DUST.length; q += 4) {
                const x = DUST[q] + Math.sin(t * 0.2 + DUST[q + 3]) * 60 + t * DUST[q + 2] * 0.3;
                const xx = ((x % W) + W) % W;
                const y = DUST[q + 1] + Math.sin(t * 0.3 + DUST[q + 3] * 2) * 30;
                if (!inCull(game, xx - 4, y - 4, 8, 8)) continue;
                ctx.moveTo(xx + 1.6, y);
                ctx.arc(xx, y, 1.6, 0, TAU);
            }
            ctx.globalAlpha = 0.35;
            ctx.fill();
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
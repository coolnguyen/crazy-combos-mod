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

let _seed = 0xBA2AA2 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200,
    STOOP = 2020;

const PAL = {
    accent: '#ffb25a',
    slab: '#5a3a22',
    slabShade: '#24160c',
    sky: '#181c34',
    floor: '#1a2032',
    floorDeep: '#06080f',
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
    y: STOOP,
    w: 440,
    h: 180
}, 'stoop');
pair({
    x: 0,
    y: 1840,
    w: 300,
    h: 24
}, 'gallery');
pair({
    x: 720,
    y: STOOP,
    w: 180,
    h: 180
}, 'bales');
pair({
    x: 980,
    y: 1840,
    w: 200,
    h: 20
}, 'tray');
pair({
    x: 1280,
    y: STOOP,
    w: 200,
    h: 180
}, 'stall');
pair({
    x: 1280,
    y: 1660,
    w: 200,
    h: 24
}, 'canopy');
pair({
    x: 1580,
    y: 1480,
    w: 180,
    h: 20
}, 'ring');
single({
    x: 1900,
    y: STOOP,
    w: 600,
    h: 180
}, 'kiosk');
single({
    x: 2020,
    y: 1840,
    w: 360,
    h: 180
}, 'body');

const HANGING = {
    tray: 1,
    ring: 1
};
const SOLID = {
    stoop: 1,
    bales: 1,
    stall: 1,
    kiosk: 1,
    body: 1
};






const SPR = {
    shop: [-200, 1481.5, 1160, 721.3],
    copper: [1247.0, 1659.5, 251.5, 542.2],
    kiosk: [1871.6, 1612.7, 656.8, 588.4],
};
const RIDE = {
    shop: 'stoop',
    copper: 'stall',
    kiosk: 'kiosk'
};
const IMGS = {};
for (const k of ['plate', 'refl', 'beam', 'lamp0', 'lamp1', 'lamp2', 'lamp3', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/bazaar-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const iw = (im) => im.naturalWidth || im.width;
const ih = (im) => im.naturalHeight || im.height;


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1850 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;

const CAS_X = PLATE_X + 0.498 * PLATE_W,
    CAS_Y = PLATE_Y + 0.431 * PLATE_H;
const CAS_TOP = PLATE_Y + 0.235 * PLATE_H,
    CAS_BOT = PLATE_Y + 0.62 * PLATE_H;
const MIR_H = 300;
const DECK_T = 26;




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
const WARM = [255, 176, 92],
    GOLD = [255, 204, 120],
    RUBY = [255, 70, 60],
    SAPH = [80, 140, 255],
    EMER = [70, 220, 130],
    AMBER = [255, 160, 40];
const JEWEL = [GOLD, RUBY, AMBER, SAPH, EMER, [230, 90, 220]];
lightPair(359, 1601, 200, SAPH, 0.55, 0);
lightPair(225, 1920, 230, WARM, 0.6, 1);
light(MID, 1661, 260, AMBER, 0.75, 2);
light(MID, 1930, 300, GOLD, 0.6, 3);


const HL = [];

function hangPair(x, y, len, k) {
    HL.push(x, y, len, k, rnd() * TAU);
    HL.push(W - x, y, len, (k + 2) % 4, rnd() * TAU);
}
hangPair(1000, 1860, 22, 0);
hangPair(1060, 1860, 40, 1);
hangPair(1120, 1860, 22, 2);
hangPair(1605, 1500, 30, 3);
hangPair(1650, 1500, 52, 0);
hangPair(1695, 1500, 30, 2);
hangPair(1735, 1500, 46, 1);
const HLCOL = [RUBY, SAPH, AMBER, EMER];
for (let q = 0; q < HL.length; q += 5) light(HL[q], HL[q + 1] + HL[q + 2] + 40, 150, HLCOL[HL[q + 3]], 0.5, 20 + q / 5);



const STRINGS = [];

function string2(x0, y0, x1, y1, sag, n) {
    STRINGS.push([x0, y0, x1, y1, sag, n]);
    STRINGS.push([W - x0, y0, W - x1, y1, sag, n]);
}
string2(-60, 1400, 994, 1290, 70, 7);
string2(1162, 1250, 1594, 1170, 50, 3);


const TW = [];
for (let q = 0; q < 90; q++) {
    const u = rnd();
    const y = CAS_TOP + 90 + u * (CAS_BOT - CAS_TOP - 160);
    const half = 330 * Math.pow(Math.sin(Math.PI * (0.12 + 0.84 * u)), 0.9);
    TW.push(CAS_X + (rnd() * 2 - 1) * half, y, (rnd() * JEWEL.length) | 0, rnd(), rr(2.2, 5.5));
}


const SPECK = [];
for (let q = 0; q < 160; q++) SPECK.push(rnd() * TAU, rr(380, 1250), rr(2.5, 6), (rnd() * JEWEL.length) | 0);

const DUST = [];
for (let q = 0; q < 70; q++) DUST.push(rr(1300, 3100), rr(500, 2150), rr(4, 12), rnd() * TAU);

const GLINTS = [];
for (let q = 0; q < 90; q++) GLINTS.push(rr(-200, W + 200), rnd() ** 1.4, rnd(), rr(1.8, 4.5));


const TOPS = SLABS.map((s) => [s.x - (s.x === 0 ? 110 : 0), s.x + s.w + (s.x + s.w === W ? 110 : 0), s.y]);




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

function floorGrad(ctx, c) {
    return grad(ctx, c, 'floor', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#2a3046');
        lg.addColorStop(0.3, PAL.floor);
        lg.addColorStop(1, PAL.floorDeep);
        return lg;
    });
}

function depthFade(ctx, c) {
    return grad(ctx, c, 'dfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(6,8,16,0)');
        lg.addColorStop(0.55, 'rgba(6,8,16,0.3)');
        lg.addColorStop(1, 'rgba(6,8,16,0.62)');
        return lg;
    });
}

function plateFoot(ctx, c) {
    return grad(ctx, c, 'pfoot', (g) => {
        const lg = g.createLinearGradient(0, FLOOR - 360, 0, FLOOR);
        lg.addColorStop(0, 'rgba(22,28,52,0)');
        lg.addColorStop(1, 'rgba(22,28,52,0.4)');
        return lg;
    });
}

function shadowGrad(ctx, c) {
    return grad(ctx, c, 'shad', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, 'rgba(6,6,14,0.6)');
        lg.addColorStop(1, 'rgba(6,6,14,0)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1600, 800, MID, 1600, 3200);
        rg.addColorStop(0, 'rgba(3,3,12,0)');
        rg.addColorStop(1, 'rgba(3,3,12,0.45)');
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
    const b = 0.9 + 0.06 * Math.sin(t * 1.7 + id * 2.1) + 0.04 * Math.sin(t * 6.3 + id * 4.7);
    const bucket = Math.floor(t * 0.4 + id * 0.61);
    if (hash(bucket * 613 + id * 97) < 0.1) return b * (0.86 + 0.14 * Math.abs(Math.sin(t * 19 + id)));
    return b;
}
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


const IDX = {};
for (let i = 0; i < SLABS.length; i++) {
    const k = KIND[i] + SIDE[i];
    if (!(k in IDX)) IDX[k] = i;
}

function drawSprite(ctx, game, map, k) {
    const im = img(k);
    if (!im) return false;
    const [x, y, w, h] = SPR[k];
    const kind = RIDE[k];
    if (k === 'kiosk') {
        const sl = slideOf(map, IDX[kind + 2]);
        if (!game || inCull(game, x + sl.ox, y + sl.oy, w, h)) ctx.drawImage(im, x + sl.ox, y + sl.oy, w, h);
        return true;
    }
    let sl = slideOf(map, IDX[kind + 0]);
    if (!game || inCull(game, x + sl.ox, y + sl.oy, w, h)) ctx.drawImage(im, x + sl.ox, y + sl.oy, w, h);
    sl = slideOf(map, IDX[kind + 1]);
    const rx = W - x - w + sl.ox;
    if (!game || inCull(game, rx, y + sl.oy, w, h)) blit(ctx, im, rx, y + sl.oy, w, h, true);
    return true;
}

function drawSprites(ctx, game, map) {
    let ok = true;
    for (const k of ['shop', 'copper', 'kiosk']) ok = drawSprite(ctx, game, map, k) && ok;
    return ok;
}

function standIns(ctx, map) {
    for (let i = 1; i < SLABS.length; i++) {
        if (!SOLID[KIND[i]]) continue;
        const s = map.slabs[i] || SLABS[i];
        ctx.fillStyle = KIND[i] === 'kiosk' ? '#8e8a80' : KIND[i] === 'body' ? '#1e6680' : KIND[i] === 'bales' ? '#7a2420' : '#5a3a22';
        ctx.fillRect(s.x + (s.ox || 0), s.y + (s.oy || 0), s.w, s.h);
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

function drawBeam(ctx, x0, x1, y, t) {
    const im = img('beam');
    if (im) tileRun(ctx, im, t * iw(im) / ih(im), x0, x1, y, t, y * 0.73);
    else {
        ctx.fillStyle = PAL.slab;
        ctx.fillRect(x0, y, x1 - x0, t);
    }
    ctx.fillStyle = 'rgba(20,10,6,0.9)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, t + 2);
    ctx.fillRect(x1, y, 2, t + 2);
    ctx.fillRect(x0 - 2, y + t, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(255,214,140,0.85)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(150,180,255,0.22)';
    ctx.fillRect(x0 + 1, y + 3, x1 - x0 - 2, 1);
}

function drawChains(ctx, game, x0, x1, y) {
    for (const x of [x0 + 14, x1 - 18]) {
        if (!inCull(game, x - 4, y - 900, 8, 900)) continue;
        ctx.fillStyle = 'rgba(30,22,16,0.95)';
        ctx.fillRect(x, y - 900, 4, 900);
        ctx.fillStyle = 'rgba(220,170,90,0.35)';
        for (let yy = y - 14; yy > y - 900; yy -= 18) ctx.fillRect(x + 1, yy, 1.5, 7);
    }
}

function hangLamp(ctx, k, x, y, len, sway) {
    const im = img('lamp' + (k % 4));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.fillStyle = 'rgba(30,22,16,0.95)';
    ctx.fillRect(-1, 0, 2, len);
    if (im) ctx.drawImage(im, -16, len - 4, 32, 32 * ih(im) / iw(im));
    else {
        ctx.fillStyle = rgba(HLCOL[k % 4], 1);
        ctx.beginPath();
        ctx.ellipse(0, len + 30, 15, 18, 0, 0, TAU);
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

function smallLamp(ctx, k, x, y, sway) {
    const im = img('lamp' + (k % 4));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    if (im) ctx.drawImage(im, -10, 0, 20, 20 * ih(im) / iw(im));
    else {
        ctx.fillStyle = rgba(HLCOL[k % 4], 1);
        ctx.beginPath();
        ctx.ellipse(0, 22, 9, 11, 0, 0, TAU);
        ctx.fill();
    }
    ctx.restore();
}




const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['shop', 'copper', 'kiosk', 'beam'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, -MIR_X * MIR_S, FLOOR * MIR_S);
        drawSprites(g, null, map);
        for (let i = 1; i < SLABS.length; i++) {
            if (!SOLID[KIND[i]]) continue;
            const [a, b, y] = TOPS[i];
            drawBeam(g, a, b, y, DECK_T);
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
    lg.addColorStop(0, 'rgba(6,8,16,0.05)');
    lg.addColorStop(0.55, 'rgba(6,8,16,0.32)');
    lg.addColorStop(1, 'rgba(6,8,16,0.66)');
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
        lg.addColorStop(0, '#2a3046');
        lg.addColorStop(0.3, PAL.floor);
        lg.addColorStop(1, PAL.floorDeep);
        g.fillStyle = lg;
        g.fillRect(0, 0, cv.width, cv.height);
        g.globalAlpha = 0.95;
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
        const onFloor = Math.abs(p.y + r - FLOOR) < 6;
        if (onFloor) {
            const moved = Math.abs(p.x - f.x);
            if (f.air) {
                R.push(p.x, t, r * 1.5, 1);
                f.last = t;
            } else if (moved > 0.8 && t - f.last > 0.22) {
                R.push(p.x, t, r * 0.7, 0.45);
                f.last = t;
            }
        }
        f.air = !onFloor;
        f.x = p.x;
        f.y = p.y;
    }
    let k = 0;
    while (k < R.length && t - R[k + 1] > 1.8) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 120) R.splice(0, R.length - 120);
}


export default {
    name: N_('GRAND BAZAAR'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 300,
            y: STOOP - 54 - 6
        },
        {
            x: W - 300,
            y: STOOP - 54 - 6
        },
    ],

    stims: [{
        x: 1700,
        y: FLOOR
    }, {
        x: W - 1700,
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

        const cx = CAS_X + px,
            cy = CAS_Y + py;
        ctx.globalCompositeOperation = 'lighter';

        if (inCull(game, cx - 700, cy - 700, 1400, 1400)) {
            ctx.globalAlpha = 0.24 + 0.06 * Math.sin(t * 0.7) + 0.03 * Math.sin(t * 2.3);
            blob(ctx, colGlow(ctx, c, GOLD), cx, cy + 60, 620, 700);

            if (tier < 2) {
                const n = tier === 0 ? TW.length : TW.length / 2;
                for (let q = 0; q < n; q += 5) {
                    const k = fract(t / TW[q + 4] + TW[q + 3]);
                    if (k > 0.35) continue;
                    ctx.globalAlpha = 0.9 * Math.sin(Math.PI * k / 0.35);
                    blob(ctx, colGlow(ctx, c, JEWEL[TW[q + 2]]), TW[q] + px, TW[q + 1] + py, 34, 34);
                }
            }
        }

        if (tier < 2) {
            const rot = t * 0.035;
            const n = tier === 0 ? SPECK.length : SPECK.length / 2;
            for (let col = 0; col < JEWEL.length; col++) {
                ctx.fillStyle = rgba(JEWEL[col], 1);
                ctx.beginPath();
                for (let q = 0; q < n; q += 4) {
                    if (SPECK[q + 3] !== col) continue;
                    const a = SPECK[q] + rot,
                        r = SPECK[q + 1];
                    const x = cx + Math.cos(a) * r * 1.25,
                        y = cy + Math.sin(a) * r * 0.8 - 80;
                    if (y > 1500 || y < -200) continue;
                    const s = SPECK[q + 2] * (0.8 + 0.2 * Math.sin(t * 1.3 + q));
                    ctx.moveTo(x + s, y);
                    ctx.ellipse(x, y, s, s * 0.8, 0, 0, TAU);
                }
                ctx.globalAlpha = 0.22;
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = plateFoot(ctx, c);
        ctx.fillRect(-500, FLOOR - 360, W + 1000, 366);


        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (!inCull(game, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2)) continue;
            ctx.globalAlpha = L.k * 0.7 * (L.id >= 0 ? flame(t, L.id) : 1);
            blob(ctx, colGlow(ctx, c, L.c), L.x, L.y, L.r * 0.6, L.r * 0.55);
        }

        if (tier === 0) {
            ctx.fillStyle = 'rgba(255,220,170,1)';
            ctx.beginPath();
            for (let q = 0; q < DUST.length; q += 4) {
                const x = DUST[q] + Math.sin(t * 0.21 + DUST[q + 3]) * 60;
                const y = 300 + fract((DUST[q + 1] - 300 - t * DUST[q + 2]) / 1850) * 1850;
                const s = 1.4 + Math.sin(t * 0.9 + DUST[q + 3] * 3);
                if (s <= 0.2) continue;
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.globalAlpha = 0.35;
            ctx.fill();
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
            ctx.fillStyle = floorGrad(ctx, c);
            ctx.fillRect(-500 + sox, FLOOR, W + 1000, H + 300 - FLOOR);
        } else if (!(game && game.cull && game.cull.on) || game.cull.y1 > H) {
            ctx.fillStyle = PAL.floorDeep;
            ctx.fillRect(-500 + sox, H - 2, W + 1000, 302);
        }
        trackFeet(c, game, t);
        if (v.y1 > FLOOR) {
            const x0 = Math.max(-300, v.x0),
                x1 = Math.min(W + 300, v.x1);
            const ppx = (camX - MID) * 0.1;
            const STRIPS = tier === 0 ? 10 : tier === 1 ? 6 : 3;
            const sh = MIR_H / STRIPS;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H + 200 - FLOOR);
            ctx.clip();

            if (reflB) {
                const rh = reflB.height / STRIPS;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 0.8 + q * 0.7) * 0.6;
                    ctx.drawImage(reflB, 0, q * rh, reflB.width, rh, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                ctx.globalAlpha = 0.72;
                ctx.drawImage(mir, 0, 0, mir.width, mir.height, MIR_X, FLOOR, MIR_W, MIR_H);
                ctx.globalAlpha = 1;
            }
            if (!reflB) {
                ctx.fillStyle = depthFade(ctx, c);
                ctx.fillRect(x0, FLOOR, x1 - x0, H + 200 - FLOOR);
            }

            ctx.globalCompositeOperation = 'lighter';

            const cxf = CAS_X + ppx;
            if (cxf > x0 - 700 && cxf < x1 + 700) {
                ctx.globalAlpha = 0.3 + 0.05 * Math.sin(t * 0.7);
                blob(ctx, colGlow(ctx, c, GOLD), cxf, FLOOR + 60, 560, 120);
            }

            for (const L of LIGHTS) {
                if (L.x < x0 - 80 || L.x > x1 + 80) continue;
                const f = L.id >= 0 ? flame(t, L.id) : 1;
                const d = FLOOR - L.y;
                const len = Math.min(H - FLOOR, 90 + d * 0.45);
                ctx.globalAlpha = Math.min(1, L.k * 1.05) * f;
                blob(ctx, colGlow(ctx, c, L.c), L.x, FLOOR + len * 0.5, 20 + d * 0.02, len * 0.55);
                if (tier) continue;
                ctx.globalAlpha *= 0.8;
                blob(ctx, colGlow(ctx, c, L.c), L.x, FLOOR + len * 0.45, 5 + d * 0.004, len * 0.5);
            }
            ctx.globalAlpha = 1;


            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    const my = Math.min(H - 10, FLOOR + gap + r);
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    ctx.globalAlpha = 0.95 * (1 - gap / 600);
                    blob(ctx, colGlow(ctx, c, col), p.x, my, r * 0.55, r * 1.25);
                }
                ctx.globalAlpha = 1;
            }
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


            ctx.globalCompositeOperation = 'lighter';
            const R = c.rings;
            ctx.lineWidth = 1.8;
            ctx.strokeStyle = 'rgba(255,224,170,0.85)';
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 1];
                if (age < 0 || age > 1.8) continue;
                const k = age / 1.8,
                    big = R[q + 3];
                const rad = R[q + 2] * (0.35 + age * 1.3);
                const y = FLOOR + 7;
                ctx.globalAlpha = (1 - k) * (1 - k) * big * 0.8;
                ctx.beginPath();
                ctx.ellipse(R[q], y, rad, rad * 0.12, 0, 0, TAU);
                ctx.stroke();
                if (tier < 2) {
                    ctx.globalAlpha *= 0.6;
                    blob(ctx, colGlow(ctx, c, WARM), R[q], y, rad, rad * 0.2);
                }
            }

            if (tier < 2) {
                ctx.fillStyle = 'rgba(255,235,200,1)';
                ctx.beginPath();
                for (let q = 0; q < GLINTS.length; q += 4) {
                    const x = GLINTS[q];
                    if (x < x0 || x > x1) continue;
                    const k = fract(t / GLINTS[q + 3] + GLINTS[q + 2]);
                    if (k > 0.3) continue;
                    const y = FLOOR + 8 + GLINTS[q + 1] * 260;
                    const s = Math.sin(Math.PI * k / 0.3) * (1 + GLINTS[q + 1]);
                    ctx.moveTo(x + s * 2.4, y);
                    ctx.ellipse(x, y, s * 2.4, s * 0.5, 0, 0, TAU);
                }
                ctx.globalAlpha = 0.7;
                ctx.fill();
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
            ctx.restore();

            ctx.fillStyle = 'rgba(255,214,160,0.2)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        if (!drawSprites(ctx, game, map)) standIns(ctx, map);


        for (let i = 1; i < n; i++) {
            if (!HANGING[KIND[i]]) continue;
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            drawChains(ctx, game, a + sl.ox, b + sl.ox, y + sl.oy);
        }

        ctx.strokeStyle = 'rgba(24,18,14,0.9)';
        ctx.lineWidth = 2;
        for (const s of STRINGS) {
            const [ax, ay, bx, by, sag, cnt] = s;
            if (!inCull(game, Math.min(ax, bx), Math.min(ay, by) - 10, Math.abs(bx - ax), Math.abs(by - ay) + sag + 80)) continue;
            const sw = Math.sin(t * 0.8 + ax * 0.01) * 5;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.quadraticCurveTo((ax + bx) / 2 + sw, (ay + by) / 2 + sag * 2, bx, by);
            ctx.stroke();
            for (let k = 1; k <= cnt; k++) {
                const [x, y] = onString(s, k / (cnt + 1), sw);
                smallLamp(ctx, k + (ax > MID ? 2 : 0), x, y, Math.sin(t * 1.3 + k * 1.3 + ax * 0.003) * 0.1);
            }
        }
        if (tier < 2) {
            ctx.globalCompositeOperation = 'lighter';
            for (const s of STRINGS) {
                const cnt = s[5];
                for (let k = 1; k <= cnt; k++) {
                    const [x, y0] = onString(s, k / (cnt + 1), 0);
                    const y = y0 + 22;
                    if (!inCull(game, x - 50, y - 50, 100, 100)) continue;
                    ctx.globalAlpha = 0.45 * flame(t, k + s[0]);
                    blob(ctx, colGlow(ctx, c, HLCOL[(k + (s[0] > MID ? 2 : 0)) % 4]), x, y, 42, 42);
                }
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }
        ctx.fillStyle = shadowGrad(ctx, c);
        for (let i = 1; i < n; i++) {
            if (SOLID[KIND[i]]) continue;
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
            drawBeam(ctx, x0, x1, yy, DECK_T);
        }


        for (let q = 0; q < HL.length; q += 5) {
            const x = HL[q],
                y = HL[q + 1];
            if (!inCull(game, x - 40, y, 80, HL[q + 2] + 90)) continue;
            hangLamp(ctx, HL[q + 3], x, y, HL[q + 2], Math.sin(t * 1.1 + HL[q + 4]) * 0.06);
        }
        if (tier < 2) {
            ctx.globalCompositeOperation = 'lighter';
            for (let q = 0; q < HL.length; q += 5) {
                const x = HL[q],
                    y = HL[q + 1] + HL[q + 2] + 30;
                if (!inCull(game, x - 60, y - 60, 120, 120)) continue;
                ctx.globalAlpha = 0.55 * flame(t, q);
                blob(ctx, colGlow(ctx, c, HLCOL[HL[q + 3]]), x, y, 56, 56);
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
            if (L.c !== AMBER && L.c !== SAPH) continue;
            if (!inCull(game, L.x - 120, L.y - 120, 240, 240)) continue;
            ctx.globalAlpha = (0.36 + 0.05 * Math.sin(t * 2 + L.x)) * (L.id >= 0 ? flame(t, L.id) : 1);
            blob(ctx, colGlow(ctx, c, L.c), L.x, L.y, 60, 60);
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
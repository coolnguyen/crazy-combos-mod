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

let _seed = 0x51049 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ffae4a',
    slab: '#8a8680',
    slabShade: '#2a2832',
    sky: '#23336d',
    street: '#141a30',
    streetDeep: '#05070f',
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
}, 'street');
pair({
    x: 0,
    y: 2020,
    w: 440,
    h: 24
}, 'porch');
pair({
    x: 0,
    y: 1840,
    w: 320,
    h: 180
}, 'wall');
pair({
    x: 640,
    y: 2020,
    w: 684,
    h: 180
}, 'block');
pair({
    x: 704,
    y: 1840,
    w: 302,
    h: 180
}, 'teal');
pair({
    x: 1006,
    y: 1840,
    w: 308,
    h: 24
}, 'laje');
pair({
    x: 1026,
    y: 1660,
    w: 192,
    h: 180
}, 'room');
single({
    x: 1560,
    y: 1840,
    w: 1280,
    h: 30
}, 'bridge');





const SPR = {
    wall: [-76.0, 1746.0, 399.5, 454.0],
    stack: [640.0, 1659.5, 692.5, 540.5],
};
const IMGS = {};
for (const k of ['plate', 'refl', 'deck', 'beam', 'column', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/rio-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const iw = (im) => im.naturalWidth || im.width;
const ih = (im) => im.naturalHeight || im.height;


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1714 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;
const PX = (f) => PLATE_X + f * PLATE_W,
    PY = (f) => PLATE_Y + f * PLATE_H;

const WIRE = [PX(0.3879), PY(0.4217), PX(0.4862), PY(0.2776)];
const GLOW_X = PX(0.47),
    GLOW_Y = PY(0.43);
const MIR_H = 300;
const DECK_T = 34;
const BRIDGE_POSTS = [1640, W - 1640];
const BEAM_T = 90;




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
const WARM = [255, 180, 96],
    GOLD = [255, 200, 120],
    SODIUM = [255, 158, 70],
    TV = [110, 170, 255];
lightPair(123, 1915, 170, WARM, 0.45, 0);
lightPair(226, 2059, 190, GOLD, 0.6, 1);
lightPair(830, 1925, 190, WARM, 0.5, 2);
lightPair(933, 2104, 160, WARM, 0.45, 3);
lightPair(1168, 2137, 300, GOLD, 0.8, 4);
for (const x of BRIDGE_POSTS) light(x, 1612, 300, SODIUM, 0.8, x > MID ? 16 : 6);
const TVS = [
    [140, 1918],
    [W - 140, 1918]
];


const LINES = [];

function line2(x0, y0, x1, y1, sag, k) {
    LINES.push([x0, y0, x1, y1, sag, k]);
    LINES.push([W - x0, y0, W - x1, y1, sag, k]);
}
line2(-40, 1770, 700, 1790, 60, 0);
line2(60, 1780, 690, 1800, 40, 1);
line2(1300, 1700, BRIDGE_POSTS[0] - 8, 1612, 70, 0);
line2(1318, 1872, BRIDGE_POSTS[0] - 6, 1700, 34, 2);
line2(-60, 1700, 1040, 1700, 120, 0);
line2(1660, 1960, 2190, 1964, 22, 3);
const FLAGS = [
    [30, 150, 70],
    [250, 210, 40],
    [40, 80, 190],
    [235, 235, 230]
];

const KITES = [];

function kite2(ax, ay, kx, ky, col, ph) {
    KITES.push([ax, ay, kx, ky, col, ph]);
    KITES.push([W - ax, ay, W - kx, ky, col, ph + 1.7]);
}
kite2(1180, 1650, 1530, 1010, [230, 60, 70], 0);
kite2(160, 1830, 560, 1230, [250, 200, 40], 2.3);
const CLOTHES = [
    [220, 60, 60],
    [240, 240, 236],
    [60, 120, 220],
    [240, 200, 60],
    [80, 180, 110],
    [230, 120, 180]
];


const STARS = [];
for (let q = 0; q < 70; q++) STARS.push(rr(-400, W + 400), rr(-200, 1000), rnd(), rr(1.1, 2.4));

const GLINTS = [];
for (let q = 0; q < 90; q++) GLINTS.push(rr(-200, W + 200), FLOOR + 8 + rr(0, 1) ** 1.4 * 260, rnd(), rr(1.6, 4.2));

const RAIN = [];
for (let q = 0; q < 160; q++) RAIN.push(rnd(), rnd(), rr(1500, 2100), rr(14, 30));


const TOPS = SLABS.map((s) => [s.x - (s.x === 0 ? 110 : 0), s.x + s.w + (s.x + s.w === W ? 110 : 0), s.y]);

const DRIPS = [];
for (let i = 1; i < SLABS.length; i++) {
    if (SLABS[i].h > 40 && KIND[i] !== 'block') continue;
    const s = SLABS[i];
    if (s.x > 0) DRIPS.push(s.x + 6, s.y + (s.h > 40 ? 24 : s.h), i);
    if (s.x + s.w < W) DRIPS.push(s.x + s.w - 6, s.y + (s.h > 40 ? 24 : s.h), i + 0.5);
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

function streetGrad(ctx, c) {
    return grad(ctx, c, 'street', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#26304e');
        lg.addColorStop(0.25, PAL.street);
        lg.addColorStop(1, PAL.streetDeep);
        return lg;
    });
}

function plateFoot(ctx, c) {
    return grad(ctx, c, 'pfoot', (g) => {
        const lg = g.createLinearGradient(0, FLOOR - 460, 0, FLOOR);
        lg.addColorStop(0, 'rgba(26,34,70,0)');
        lg.addColorStop(1, 'rgba(26,34,70,0.42)');
        return lg;
    });
}

function shadowGrad(ctx, c) {
    return grad(ctx, c, 'shad', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, 'rgba(6,8,18,0.55)');
        lg.addColorStop(1, 'rgba(6,8,18,0)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1700, 800, MID, 1700, 3200);
        rg.addColorStop(0, 'rgba(2,3,14,0)');
        rg.addColorStop(1, 'rgba(2,3,14,0.42)');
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

function hum(t, id) {
    const b = 0.92 + 0.05 * Math.sin(t * 1.7 + id * 2.1) + 0.03 * Math.sin(t * 6.3 + id * 4.7);
    const bucket = Math.floor(t * 0.35 + id * 0.61);
    if (hash(bucket * 613 + id * 97) < 0.08) return b * (0.7 + 0.3 * Math.abs(Math.sin(t * 31 + id)));
    return b;
}

function tv(t, id) {
    const k = Math.floor(t * 1.3 + id * 3.1);
    return 0.55 + 0.45 * hash(k * 131 + id * 7);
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

function drawHousesFlat(ctx) {
    ctx.fillStyle = '#6a4a58';
    for (const [x, y, w, h] of [
            [0, 1864, 320, 156],
            [640, 2044, 684, 156],
            [704, 1864, 302, 156],
            [1026, 1684, 192, 156]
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
    ctx.fillStyle = 'rgba(10,10,18,0.9)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, t + 2);
    ctx.fillRect(x1, y, 2, t + 2);
    ctx.fillRect(x0 - 2, y + t, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(255,226,180,0.85)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(150,180,255,0.22)';
    ctx.fillRect(x0 + 1, y + 3, x1 - x0 - 2, 1);
}

function drawBeam(ctx, x0, x1, y) {
    const im = img('beam');
    if (!im) return;
    tileRun(ctx, im, BEAM_T * iw(im) / ih(im), x0, x1, y + DECK_T - 2, BEAM_T, -x0);
    ctx.fillStyle = 'rgba(10,10,18,0.9)';
    ctx.fillRect(x0 - 2, y + DECK_T - 2, 2, BEAM_T + 2);
    ctx.fillRect(x1, y + DECK_T - 2, 2, BEAM_T + 2);
    ctx.fillRect(x0 - 2, y + DECK_T + BEAM_T - 2, x1 - x0 + 4, 2);
}

function drawPosts(ctx, game) {
    const col = img('column');
    ctx.fillStyle = '#4a4a54';
    for (const x of BRIDGE_POSTS) {
        if (game && !inCull(game, x - 20, 1600, 40, 600)) continue;
        if (col) {
            ctx.drawImage(col, x - 19, 1840 + DECK_T + BEAM_T - 6, 38, FLOOR + 6 - (1840 + DECK_T + BEAM_T - 6));
            continue;
        }
        ctx.fillRect(x - 16, 1840 + DECK_T, 32, FLOOR - 1840 - DECK_T);
        ctx.fillStyle = 'rgba(255,190,120,0.16)';
        ctx.fillRect(x + (x < MID ? 10 : -16), 1840 + DECK_T, 6, FLOOR - 1840 - DECK_T);
        ctx.fillStyle = '#4a4a54';
    }
    for (const x of [424, W - 440]) {
        if (game && !inCull(game, x, 2020, 16, 180)) continue;
        ctx.fillRect(x, 2020 + DECK_T, 16, FLOOR - 2020 - DECK_T);
    }
}

function drawLamps(ctx, game, t) {
    for (const x of BRIDGE_POSTS) {
        if (game && !inCull(game, x - 60, 1580, 120, 280)) continue;
        const dir = x < MID ? 1 : -1;
        ctx.fillStyle = '#20222c';
        ctx.fillRect(x - 4, 1606, 8, 1840 - 1606);
        ctx.fillRect(x - 4, 1600, dir * 40, 6);
        ctx.fillStyle = `rgba(255,190,110,${0.75 * hum(t, x > MID ? 16 : 6)})`;
        ctx.fillRect(x + dir * 22 - 10, 1604, 20, 6);
    }
}




const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['wall', 'stack', 'deck', 'beam', 'column'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, -MIR_X * MIR_S, FLOOR * MIR_S);
        drawPair(g, null, 'wall');
        drawPair(g, null, 'stack');
        drawPosts(g, null);
        for (let i = 1; i < SLABS.length; i++) {
            const [a, b, y] = TOPS[i];
            drawDeck(g, a, b, y, DECK_T);
            if (KIND[i] === 'bridge') drawBeam(g, a, b, y);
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
    lg.addColorStop(0, 'rgba(4,6,16,0.1)');
    lg.addColorStop(0.55, 'rgba(4,6,16,0.38)');
    lg.addColorStop(1, 'rgba(4,6,16,0.7)');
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
        lg.addColorStop(0, '#26304e');
        lg.addColorStop(0.25, PAL.street);
        lg.addColorStop(1, PAL.streetDeep);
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
        const onStreet = Math.abs(p.y + r - FLOOR) < 6;
        if (onStreet) {
            const moved = Math.abs(p.x - f.x);
            if (f.air) {
                R.push(p.x, t, r * 1.5, 1);
                f.last = t;
            } else if (moved > 0.8 && t - f.last > 0.2) {
                R.push(p.x, t, r * 0.7, 0.5);
                f.last = t;
            }
        }
        f.air = !onStreet;
        f.x = p.x;
        f.y = p.y;
    }
    let k = 0;
    while (k < R.length && t - R[k + 1] > 1.8) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 160) R.splice(0, R.length - 160);
}


const PT = [0, 0];

function onLine(L, u, sw) {
    const [ax, ay, bx, by, sag] = L;
    const cx = (ax + bx) / 2 + sw,
        cy = (ay + by) / 2 + sag * 2;
    PT[0] = (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * cx + u * u * bx;
    PT[1] = (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * cy + u * u * by;
    return PT;
}


function cableCar(ctx, c, x, y, t) {
    ctx.fillStyle = 'rgba(16,14,24,0.95)';
    ctx.fillRect(x - 0.8, y, 1.6, 9);
    ctx.fillRect(x - 11, y + 9, 22, 15);
    ctx.fillStyle = 'rgba(255,214,150,0.95)';
    ctx.fillRect(x - 9, y + 12, 18, 5);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5;
    blob(ctx, colGlow(ctx, c, GOLD), x, y + 15, 34, 26);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}


export default {
    name: N_('RIO'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 540,
            y: FLOOR - 54 - 6
        },
        {
            x: W - 540,
            y: FLOOR - 54 - 6
        },
    ],

    stims: [{
        x: 1440,
        y: FLOOR
    }, {
        x: W - 1440,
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
                const k = 0.5 + 0.5 * Math.sin(t * (1.3 + STARS[q + 2] * 2) + STARS[q + 2] * 40);
                const s = STARS[q + 3] * (0.5 + 0.5 * k);
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.globalAlpha = 0.5;
            ctx.fill();
        }

        ctx.globalAlpha = 0.22 + 0.05 * Math.sin(t * 0.4);
        blob(ctx, colGlow(ctx, c, [255, 120, 90]), GLOW_X + px, GLOW_Y + py, 900, 260);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';



        {
            const [ax, ay, bx, by] = WIRE;
            const span = 54;
            for (let k = 0; k < 2; k++) {
                const ph = fract(t / span + k * 0.5);
                let u = Math.min(1, Math.max(0, (ph < 0.5 ? ph : 1 - ph) * 2.3 - 0.075));
                u = u * u * (3 - 2 * u);
                if (k) u = 1 - u;
                const x = ax + (bx - ax) * u + px,
                    y = ay + (by - ay) * u + py;
                if (inCull(game, x - 40, y - 20, 80, 70)) cableCar(ctx, c, x, y, t);
            }
        }

        if (tier < 2) {
            const cyc = 38,
                ph = fract(t / cyc);
            if (ph < 0.6) {
                const u = ph / 0.6;
                const x = PX(0.9 - 0.62 * u) + px * 0.8,
                    y = PY(0.16 + 0.17 * u) + py;
                if (inCull(game, x - 30, y - 30, 60, 60)) {
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.globalAlpha = 0.7;
                    ctx.fillStyle = 'rgba(255,240,220,1)';
                    ctx.fillRect(x - 2, y - 1, 4, 2);
                    if (fract(t * 1.1) < 0.12) {
                        ctx.globalAlpha = 0.9;
                        blob(ctx, colGlow(ctx, c, [255, 70, 60]), x - 8, y, 12, 12);
                    }
                    if (fract(t * 0.9 + 0.5) < 0.1) {
                        ctx.globalAlpha = 0.9;
                        blob(ctx, colGlow(ctx, c, [255, 255, 255]), x + 8, y, 12, 12);
                    }
                    ctx.globalAlpha = 1;
                    ctx.globalCompositeOperation = 'source-over';
                }
            }
        }
        ctx.fillStyle = plateFoot(ctx, c);
        ctx.fillRect(-500, FLOOR - 460, W + 1000, 466);


        if (tier < 2) {
            for (const K of KITES) {
                const [ax, ay, kx0, ky0, col, ph] = K;
                const kx = kx0 + Math.sin(t * 0.7 + ph) * 26 + Math.sin(t * 1.9 + ph * 2) * 8;
                const ky = ky0 + Math.sin(t * 0.9 + ph * 1.3) * 18;
                if (!inCull(game, Math.min(ax, kx) - 60, ky - 60, Math.abs(kx - ax) + 120, ay - ky + 120)) continue;
                ctx.strokeStyle = 'rgba(210,214,230,0.35)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(ax, ay);
                ctx.quadraticCurveTo((ax + kx) / 2 + (kx - ax) * 0.15, (ay + ky) / 2 + 60, kx, ky + 22);
                ctx.stroke();
                const tilt = Math.sin(t * 1.1 + ph) * 0.18 + (kx > MID ? 0.12 : -0.12);
                ctx.save();
                ctx.translate(kx, ky);
                ctx.rotate(tilt);
                ctx.fillStyle = `rgb(${col[0] * 0.55 | 0},${col[1] * 0.55 | 0},${col[2] * 0.6 | 0})`;
                ctx.beginPath();
                ctx.moveTo(0, -24);
                ctx.lineTo(17, 0);
                ctx.lineTo(0, 22);
                ctx.lineTo(-17, 0);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = 'rgba(20,20,30,0.5)';
                ctx.beginPath();
                ctx.moveTo(0, -24);
                ctx.lineTo(17, 0);
                ctx.lineTo(0, 0);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = `rgba(${col[0] * 0.6 | 0},${col[1] * 0.6 | 0},${col[2] * 0.6 | 0},0.9)`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, 22);
                for (let k = 1; k <= 6; k++) ctx.lineTo(Math.sin(t * 5 + k * 1.1 + ph) * 6 - k * 3 * (kx > MID ? -1 : 1), 22 + k * 11);
                ctx.stroke();
                ctx.restore();
            }
        }


        const ok1 = drawPair(ctx, game, 'wall'),
            ok2 = drawPair(ctx, game, 'stack');
        if (!ok1 || !ok2) drawHousesFlat(ctx);
        drawPosts(ctx, game);


        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (!inCull(game, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2)) continue;
            ctx.globalAlpha = L.k * 0.75 * (L.id >= 0 ? hum(t, L.id) : 1);
            blob(ctx, colGlow(ctx, c, L.c), L.x, L.y, L.r * 0.6, L.r * 0.55);
        }
        for (let k = 0; k < TVS.length; k++) {
            const [x, y] = TVS[k];
            if (!inCull(game, x - 90, y - 90, 180, 180)) continue;
            ctx.globalAlpha = 0.55 * tv(t, k);
            blob(ctx, colGlow(ctx, c, TV), x, y, 70, 60);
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
            ctx.fillStyle = streetGrad(ctx, c);
            ctx.fillRect(-500 + sox, FLOOR, W + 1000, H + 300 - FLOOR);
        } else if (!(game && game.cull && game.cull.on) || game.cull.y1 > H) {
            ctx.fillStyle = PAL.streetDeep;
            ctx.fillRect(-500 + sox, H - 2, W + 1000, 302);
        }
        trackFeet(c, game, t);
        if (v.y1 > FLOOR) {
            const x0 = Math.max(-300, v.x0),
                x1 = Math.min(W + 300, v.x1);
            const ppx = (camX - MID) * 0.1;
            const STRIPS = tier === 0 ? 14 : tier === 1 ? 9 : 5;
            const sh = MIR_H / STRIPS;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H + 200 - FLOOR);
            ctx.clip();

            if (reflB) {
                const rh = reflB.height / STRIPS;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 0.9 + q * 0.7) * (0.5 + q * 0.15);
                    ctx.drawImage(reflB, 0, q * rh, reflB.width, rh, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const mh = mir.height / STRIPS;
                ctx.globalAlpha = 0.6;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 0.8 + q * 0.8) * (0.4 + q * 0.18);
                    ctx.drawImage(mir, 0, q * mh, mir.width, mh, MIR_X + wob, FLOOR + q * sh, MIR_W, sh + 0.6);
                }
                ctx.globalAlpha = 1;
            }

            ctx.globalCompositeOperation = 'lighter';

            for (const L of LIGHTS) {
                if (L.x < x0 - 80 || L.x > x1 + 80) continue;
                const f = L.id >= 0 ? hum(t, L.id) : 1;
                const d = FLOOR - L.y;
                const len = Math.min(H - FLOOR, 90 + d * 0.55);
                const wob = Math.sin(t * 1.3 + L.x * 0.01) * 2;
                ctx.globalAlpha = Math.min(1, L.k * 1.05) * f;
                blob(ctx, colGlow(ctx, c, L.c), L.x + wob, FLOOR + len * 0.5, 20 + d * 0.02, len * 0.55);
                if (tier) continue;
                ctx.globalAlpha *= 0.8;
                blob(ctx, colGlow(ctx, c, L.c), L.x - wob, FLOOR + len * 0.45, 6 + d * 0.004, len * 0.48);
            }
            for (let k = 0; k < TVS.length; k++) {
                const x = TVS[k][0];
                if (x < x0 - 80 || x > x1 + 80) continue;
                ctx.globalAlpha = 0.5 * tv(t, k);
                blob(ctx, colGlow(ctx, c, TV), x, FLOOR + 120, 16, 110);
            }

            const gx = GLOW_X + ppx;
            if (gx > x0 - 700 && gx < x1 + 700) {
                ctx.globalAlpha = 0.16 + 0.04 * Math.sin(t * 0.4);
                blob(ctx, colGlow(ctx, c, [255, 120, 90]), gx, FLOOR + 70, 560, 70);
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
                    const my = Math.min(H - 10, FLOOR + gap + r);
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    ctx.globalAlpha = 0.85 * (1 - gap / 600);
                    blob(ctx, colGlow(ctx, c, col), p.x + Math.sin(t * 4 + p.x * 0.02) * 1.5, my, r * 0.55, r * 1.25);
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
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


            const R = c.rings;
            ctx.lineWidth = 1.6;
            ctx.strokeStyle = 'rgba(200,215,255,0.8)';
            ctx.beginPath();
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 1];
                if (age < 0 || age > 1.8) continue;
                const rad = R[q + 2] * (0.3 + age * 1.3);
                const y = FLOOR + 10 + age * 3;
                ctx.moveTo(R[q] + rad, y);
                ctx.ellipse(R[q], y, rad, rad * 0.14, 0, 0, TAU);
            }
            ctx.globalAlpha = 0.5;
            ctx.stroke();
            if (tier < 2) {

                ctx.beginPath();
                for (let q = 0; q < DRIPS.length; q += 3) {
                    const x = DRIPS[q];
                    if (x < x0 - 40 || x > x1 + 40) continue;
                    const per = 1.6 + hash(q * 17) * 1.8;
                    const age = fract(t / per + hash(q * 31)) * per;
                    if (age > 1.1) continue;
                    const rad = 4 + age * 30;
                    const y = FLOOR + 16 + hash(q * 7) * 40;
                    ctx.moveTo(x + rad, y);
                    ctx.ellipse(x, y, rad, rad * 0.14, 0, 0, TAU);
                }
                ctx.globalAlpha = 0.35;
                ctx.stroke();

                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = 'rgba(255,220,170,1)';
                ctx.beginPath();
                for (let q = 0; q < GLINTS.length; q += 4) {
                    const x = GLINTS[q];
                    if (x < x0 || x > x1) continue;
                    const k = fract(t / GLINTS[q + 3] + GLINTS[q + 2]);
                    if (k > 0.3) continue;
                    const y = GLINTS[q + 1];
                    const s = Math.sin(Math.PI * k / 0.3) * (1 + (y - FLOOR) / 180);
                    ctx.moveTo(x + s * 1.8, y);
                    ctx.ellipse(x, y, s * 1.8, s * 0.5, 0, 0, TAU);
                }
                ctx.globalAlpha = 0.6;
                ctx.fill();
                ctx.globalCompositeOperation = 'source-over';
            }
            ctx.globalAlpha = 1;
            ctx.restore();

            ctx.fillStyle = 'rgba(200,190,255,0.2)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        ctx.fillStyle = shadowGrad(ctx, c);
        for (let i = 1; i < n; i++) {
            if (SLABS[i].h > 40 || KIND[i] === 'bridge') continue;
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
            if (!inCull(game, x0 - 4, yy - 4, x1 - x0 + 8, DECK_T + BEAM_T + 8)) continue;
            drawDeck(ctx, x0, x1, yy, DECK_T);
            if (KIND[i] === 'bridge') drawBeam(ctx, x0, x1, yy);
        }
        drawLamps(ctx, game, t);


        ctx.strokeStyle = 'rgba(12,12,20,0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (const L of LINES) {
            const [ax, ay, bx, by, sag] = L;
            if (!inCull(game, Math.min(ax, bx), Math.min(ay, by) - 10, Math.abs(bx - ax), Math.abs(by - ay) + sag + 80)) continue;
            const sw = Math.sin(t * 0.8 + ax * 0.01) * 5;
            ctx.moveTo(ax, ay);
            ctx.quadraticCurveTo((ax + bx) / 2 + sw, (ay + by) / 2 + sag * 2, bx, by);
        }
        ctx.stroke();
        for (const L of LINES) {
            const kind = L[5];
            if (!kind) continue;
            const [ax, ay, bx, by, sag] = L;
            if (!inCull(game, Math.min(ax, bx), Math.min(ay, by) - 10, Math.abs(bx - ax), Math.abs(by - ay) + sag + 80)) continue;
            const sw = Math.sin(t * 0.8 + ax * 0.01) * 5;
            if (kind === 1) {

                for (let k = 1; k <= 7; k++) {
                    const [x, y] = onLine(L, k / 8, sw);
                    const col = CLOTHES[(k + (ax > MID ? 3 : 0)) % CLOTHES.length];
                    const fl = Math.sin(t * 2.2 + k * 1.7 + ax) * 0.12;
                    const w = 18 + (k % 3) * 6,
                        h = 22 + (k % 2) * 12;
                    ctx.save();
                    ctx.translate(x, y);
                    ctx.transform(1, 0, fl, 1, 0, 0);
                    ctx.fillStyle = `rgb(${col[0] * 0.62 | 0},${col[1] * 0.62 | 0},${col[2] * 0.7 | 0})`;
                    ctx.fillRect(-w / 2, 0, w, h);
                    ctx.fillStyle = 'rgba(0,0,10,0.25)';
                    ctx.fillRect(-w / 2, h * 0.6, w, h * 0.4);
                    ctx.fillStyle = 'rgba(30,26,30,1)';
                    ctx.fillRect(-w / 2 + 2, -2, 2, 4);
                    ctx.fillRect(w / 2 - 4, -2, 2, 4);
                    ctx.restore();
                }
            } else if (kind === 3) {

                for (let k = 1; k <= 14; k++) {
                    const [x, y] = onLine(L, k / 15, sw);
                    const col = FLAGS[k % 4];
                    const fl = Math.sin(t * 2.6 + k * 0.9 + ax * 0.01) * 3;
                    ctx.fillStyle = `rgb(${col[0] * 0.6 | 0},${col[1] * 0.6 | 0},${col[2] * 0.66 | 0})`;
                    ctx.beginPath();
                    ctx.moveTo(x - 9, y);
                    ctx.lineTo(x + 9, y);
                    ctx.lineTo(x + fl, y + 20);
                    ctx.closePath();
                    ctx.fill();
                }
            } else if (kind === 2) {

                ctx.globalCompositeOperation = 'lighter';
                for (let k = 1; k <= 6; k++) {
                    const [x, y] = onLine(L, k / 7, sw);
                    const f = hum(t, k + ax * 0.01);
                    ctx.globalAlpha = 0.95 * f;
                    ctx.fillStyle = 'rgba(255,214,140,1)';
                    ctx.fillRect(x - 2.5, y + 2, 5, 6);
                    if (tier < 2) {
                        ctx.globalAlpha = 0.45 * f;
                        blob(ctx, colGlow(ctx, c, GOLD), x, y + 5, 34, 34);
                    }
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }
    },




    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        const v = viewOf(game);
        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (L.c !== GOLD && L.c !== SODIUM) continue;
            if (!inCull(game, L.x - 120, L.y - 120, 240, 240)) continue;
            ctx.globalAlpha = 0.36 * (L.id >= 0 ? hum(t, L.id) : 1);
            blob(ctx, colGlow(ctx, c, L.c), L.x, L.y, 64, 64);
        }

        const NR = tier === 0 ? 120 : tier === 1 ? 60 : 0;
        if (NR) {
            const vw = v.x1 - v.x0,
                vh = v.y1 - v.y0;
            ctx.strokeStyle = 'rgba(190,205,240,1)';
            ctx.lineWidth = 1.2;
            ctx.globalAlpha = 0.17;
            ctx.beginPath();
            for (let q = 0; q < NR * 4; q += 4) {
                const x = v.x0 + fract(RAIN[q] + t * 0.012) * vw;
                const y = v.y0 + fract(RAIN[q + 1] + t * RAIN[q + 2] / Math.max(600, vh)) * vh;
                const l = RAIN[q + 3];
                ctx.moveTo(x, y);
                ctx.lineTo(x - l * 0.12, y + l);
            }
            ctx.stroke();
            ctx.globalAlpha = 1;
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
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

let _seed = 0xF0D7E1 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ffb050',
    slab: '#3a3d42',
    slabShade: '#121417',
    sky: '#242938',
    floor: '#0b0c0f',
    floorDeep: '#030304',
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
    x: 440,
    y: 2020,
    w: 260,
    h: 180
}, 'box');
pair({
    x: 260,
    y: 1840,
    w: 180,
    h: 30
}, 'deck');
pair({
    x: 0,
    y: 1660,
    w: 260,
    h: 180
}, 'box');
pair({
    x: 960,
    y: 2020,
    w: 440,
    h: 180
}, 'box');
pair({
    x: 1260,
    y: 1840,
    w: 140,
    h: 180
}, 'box');
single({
    x: 1800,
    y: 2020,
    w: 800,
    h: 180
}, 'box');
single({
    x: 2040,
    y: 1840,
    w: 320,
    h: 30
}, 'deck');
pair({
    x: 1440,
    y: 1660,
    w: 560,
    h: 24
}, 'deck');
single({
    x: 2120,
    y: 1480,
    w: 160,
    h: 24
}, 'deck');





const SPR = {
    pulpit: [-200, 1200, 918, 1000],
    car: [937.8, 1839.4, 502.2, 360.6],
    leg: [1421.7, 1791.2, 166.9, 408.8],
    girder: [1438.6, 1657.6, 561.4, 139.4],
    carc: [1775.7, 2015.8, 848.6, 181.2],
    beam: [2040, 1610.5, 320, 296.8],
    hook: [2065.9, 1258.9, 268.2, 357.6],
};

const RIDE = {
    pulpit: 5,
    car: 7,
    leg: 13,
    girder: 13,
    carc: 11,
    beam: 12,
    hook: 15
};
const PAIRS = ['pulpit', 'car', 'leg', 'girder'];
const KIT = ['pulpit', 'leg', 'car', 'carc', 'girder', 'beam', 'hook'];
const IMGS = {};
for (const k of ['plate', 'refl', 'pour', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/foundry-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const iw = (im) => im.naturalWidth || im.width;
const ih = (im) => im.naturalHeight || im.height;


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1714 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;

const POUR = [0.4758, 0.0, 0.169, 0.6599];
const STREAM = 0.5573,
    LIP = [0.5479, 0.1505],
    LAND = [0.5487, 0.64];
const MIR_H = 300;
const DECK_T = 26;




const SOD = [255, 176, 90],
    WARM = [255, 190, 110],
    POURC = [255, 150, 50],
    HOT = [255, 226, 160];
const RED = [255, 80, 30];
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
lightPair(130, 1750, 200, WARM, 0.5, 0);
lightPair(1700, 1815, 220, SOD, 0.6, 1);
lightPair(340, 1890, 150, SOD, 0.45, 2);

const HOTTOPS = [
    [1330, 1878],
    [W - 1330, 1878]
];


const EMBERS = [];
for (let q = 0; q < 90; q++) EMBERS.push(rnd(), rr(0.6, 1.4), rnd() * TAU, rr(0.6, 1.4));

const SPARKS = [];
for (let q = 0; q < 120; q++) SPARKS.push(rr(0.08, 0.92) * Math.PI, rr(0.45, 1), rnd(), rr(0.7, 1.4));

const GLINTS = [];
for (let q = 0; q < 80; q++) GLINTS.push(rr(-200, W + 200), rnd() ** 1.5, rnd(), rr(1.6, 4));
const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);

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
        rg.addColorStop(0, 'rgba(3,3,6,0)');
        rg.addColorStop(1, 'rgba(3,3,6,0.5)');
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

function surge(t) {
    return 0.88 + 0.05 * Math.sin(t * 11.3) + 0.04 * Math.sin(t * 27.1 + 1.3) + 0.05 * Math.sin(t * 0.9);
}

function hum(t, id) {
    if (id < 0) return 1;
    const bucket = Math.floor(t * 0.5 + id * 0.61);
    if (hash(bucket * 613 + id * 97) < 0.07) return 0.75 + 0.25 * Math.abs(Math.sin(t * 31 + id));
    return 0.95 + 0.05 * Math.sin(t * 2 + id);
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

const STAND = {
    pulpit: [
        [0, 1690, 260, 150, '#3b3f45'],
        [440, 2050, 260, 150, '#4a3426']
    ],
    car: [
        [960, 2050, 440, 120, '#26272a'],
        [1260, 1870, 140, 150, '#2e2b29']
    ],
    leg: [
        [1440, 1790, 30, 410, '#1c1e22'],
        [1560, 1790, 30, 410, '#1c1e22']
    ],
    girder: [
        [1440, 1686, 560, 100, '#2e3136']
    ],
    carc: [
        [1800, 2050, 800, 120, '#26272a']
    ],
    beam: [
        [2040, 1866, 320, 40, '#8a7420']
    ],
    hook: [
        [2120, 1504, 160, 110, '#8a7420']
    ],
};

function drawSpr(ctx, game, map, k) {
    const im = img(k);
    const [x, y, w, h] = SPR[k];
    const two = PAIRS.includes(k);
    for (let side = 0; side < (two ? 2 : 1); side++) {
        const sl = slideOf(map, RIDE[k] + side);
        const xx = (side ? W - x - w : x) + sl.ox,
            yy = y + sl.oy;
        if (game && !inCull(game, xx, yy, w, h)) continue;
        if (im) blit(ctx, im, xx, yy, w, h, side === 1);
        else {
            for (const [sx, sy, sw, sh, col] of STAND[k]) {
                ctx.fillStyle = col;
                ctx.fillRect((side ? W - sx - sw : sx) + sl.ox, sy + sl.oy, sw, sh);
            }
        }
    }
}


function treadCanvas(c) {
    if (c.tr) return c.tr;
    if (c.trFail || typeof document === 'undefined') return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = 240;
        cv.height = 52;
        const g = cv.getContext('2d');
        const lg = g.createLinearGradient(0, 0, 0, 52);
        lg.addColorStop(0, '#6a6d72');
        lg.addColorStop(0.25, '#43464c');
        lg.addColorStop(1, '#202226');
        g.fillStyle = lg;
        g.fillRect(0, 0, 240, 52);

        for (let x = 2; x < 240; x += 12) {
            for (let y = 12; y < 46; y += 11) {
                const o = ((y / 11) | 0) % 2 ? 6 : 0;
                g.fillStyle = 'rgba(10,10,12,0.55)';
                g.fillRect(x + o, y + 1, 7, 2);
                g.fillStyle = 'rgba(190,195,205,0.16)';
                g.fillRect(x + o, y, 7, 1);
            }
        }

        for (let k = 0; k < 14; k++) {
            g.fillStyle = k % 2 ? 'rgba(120,60,30,0.22)' : 'rgba(20,16,14,0.3)';
            g.fillRect((k * 71) % 230, 8 + (k * 13) % 34, 10 + (k * 17) % 24, 3 + (k * 5) % 5);
        }

        g.fillStyle = '#7b7d82';
        g.fillRect(0, 0, 240, 7);
        g.fillStyle = 'rgba(20,20,24,0.7)';
        for (let x = 10; x < 240; x += 30) g.fillRect(x, 2, 3, 3);
        g.fillStyle = 'rgba(8,8,10,0.9)';
        g.fillRect(0, 48, 240, 4);
        c.tr = cv;
        return cv;
    } catch (e) {
        c.trFail = true;
        return null;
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

function drawDeck(ctx, c, x0, x1, y) {
    vFill(ctx, vGrad(ctx, c, 'shad', [
        [0, 'rgba(2,2,4,0.62)'],
        [1, 'rgba(2,2,4,0)']
    ]), x0, y + DECK_T, x1 - x0, 30);
    const tr = treadCanvas(c);
    if (tr) tileRun(ctx, tr, 120, x0, x1, y, DECK_T, 0);
    else {
        ctx.fillStyle = PAL.slab;
        ctx.fillRect(x0, y, x1 - x0, DECK_T);
    }
    ctx.fillStyle = 'rgba(4,4,6,0.92)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, DECK_T + 2);
    ctx.fillRect(x1, y, 2, DECK_T + 2);
    ctx.fillRect(x0 - 2, y + DECK_T, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(255,206,140,0.92)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(150,180,240,0.28)';
    ctx.fillRect(x0 + 1, y + 3, x1 - x0 - 2, 1);
}




const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of KIT)
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, -MIR_X * MIR_S, FLOOR * MIR_S);
        for (const k of KIT) drawSpr(g, null, null, k);
        bakeFade(g, cv, 0.45, 0.85);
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
    lg.addColorStop(0, 'rgba(3,3,5,0.15)');
    lg.addColorStop(0.5, `rgba(3,3,5,${mid})`);
    lg.addColorStop(1, `rgba(3,3,5,${end})`);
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
        bakeFade(g, cv, 0.25, 0.6);
        c.refl = cv;
        return cv;
    } catch (e) {
        c.reflFail = true;
        return null;
    }
}


function shaftCanvas(c) {
    if (c.sh) return c.sh;
    if (c.shFail || typeof document === 'undefined') return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = 220;
        cv.height = 116;
        const g = cv.getContext('2d');
        for (const side of [0, 1]) {
            g.save();
            if (side) {
                g.translate(220, 0);
                g.scale(-1, 1);
            }
            const lg = g.createLinearGradient(0, 0, 0, 116);
            lg.addColorStop(0, 'rgba(120,160,230,0)');
            lg.addColorStop(0.15, 'rgba(120,160,230,0.5)');
            lg.addColorStop(0.75, 'rgba(120,160,230,0.2)');
            lg.addColorStop(1, 'rgba(120,160,230,0)');
            g.fillStyle = lg;

            for (const [k, a] of [
                    [0, 0.5],
                    [3, 0.3],
                    [6, 0.2]
                ]) {
                g.globalAlpha = a;
                g.beginPath();
                g.moveTo(14 - k, 4);
                g.lineTo(34 + k, 4);
                g.lineTo(96 + k * 1.5, 100);
                g.lineTo(62 - k * 1.5, 100);
                g.closePath();
                g.fill();
            }
            g.restore();
        }
        c.sh = cv;
        return cv;
    } catch (e) {
        c.shFail = true;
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
            } else if (Math.abs(p.x - f.x) > 0.8 && t - f.last > 0.22) {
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


export default {
    name: N_('THE FOUNDRY'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 570,
            y: 2020 - 54 - 6
        },
        {
            x: W - 570,
            y: 2020 - 54 - 6
        },
    ],

    stims: [{
        x: 1600,
        y: FLOOR
    }, {
        x: W - 1600,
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
        const v = viewOf(game);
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
        const S = surge(t);

        if (tier < 2) {
            const sh = shaftCanvas(c);
            if (sh) {
                ctx.globalAlpha = 0.16 + 0.03 * Math.sin(t * 0.4);
                ctx.drawImage(sh, -200 + px * 0.5, -60, W + 400, 2300);
            }
        }

        const sx = X0 + STREAM * PLATE_W,
            ly = Y0 + LIP[1] * PLATE_H,
            gy = Y0 + LAND[1] * PLATE_H;
        if (inCull(game, sx - 600, ly - 300, 1200, gy - ly + 700)) {
            const pour = img('pour');
            if (pour) {
                ctx.globalAlpha = 0.34 * S;
                ctx.drawImage(pour, X0 + POUR[0] * PLATE_W, Y0 + POUR[1] * PLATE_H, POUR[2] * PLATE_W, POUR[3] * PLATE_H);
            }

            ctx.fillStyle = 'rgba(255,240,200,1)';
            const n = tier === 0 ? 16 : 8;
            for (let q = 0; q < n; q++) {
                const u = fract(t * 0.9 + q / n);
                const y = ly + 30 + u * u * (gy - ly - 40);
                ctx.globalAlpha = 0.22 * Math.sin(Math.PI * u);
                ctx.fillRect(sx - 6 + u * 2, y, 12, 30 + u * 60);
            }
            ctx.globalAlpha = 0.45 * S;
            blob(ctx, colGlow(ctx, c, POURC), sx, gy - 60, 520, 360);
            ctx.globalAlpha = 0.55 * S;
            blob(ctx, colGlow(ctx, c, HOT), sx, gy - 10, 150, 90);
            ctx.globalAlpha = 0.3 * S;
            blob(ctx, colGlow(ctx, c, POURC), sx - 40, ly + 40, 300, 200);

            if (tier < 2) {
                ctx.strokeStyle = 'rgba(255,214,130,1)';
                ctx.lineWidth = 2.2;
                ctx.globalAlpha = 0.85;
                ctx.beginPath();
                const N = tier === 0 ? SPARKS.length : SPARKS.length / 2;
                for (let q = 0; q < N; q += 4) {
                    const per = SPARKS[q + 3];
                    const u = fract(t / per + SPARKS[q + 2]);
                    const cyc = Math.floor(t / per + SPARKS[q + 2]);
                    const a = SPARKS[q] + (hash(q * 7 + cyc * 13) - 0.5) * 0.4;
                    const sp = 380 * SPARKS[q + 1] * (0.7 + 0.6 * hash(q + cyc * 31));
                    const T = u * per * 0.9;
                    const x = sx + Math.cos(a) * sp * T,
                        y = gy - Math.sin(a) * sp * T + 520 * T * T;
                    const vx = Math.cos(a) * sp,
                        vy = -Math.sin(a) * sp + 1040 * T;
                    ctx.moveTo(x, y);
                    ctx.lineTo(x - vx * 0.03, y - vy * 0.03);
                }
                ctx.stroke();
            }
        }

        if (tier < 2) {
            ctx.fillStyle = 'rgba(255,170,80,1)';
            ctx.beginPath();
            const NE = tier === 0 ? EMBERS.length : EMBERS.length / 2;
            const vw = v.x1 - v.x0 + 200,
                vh = v.y1 - v.y0 + 200;
            for (let q = 0; q < NE; q += 4) {
                const fy = fract(EMBERS[q] * 7.3 - t * 0.035 * EMBERS[q + 1]);
                const y = v.y0 - 100 + fy * vh;
                const x = v.x0 - 100 + fract(EMBERS[q] + Math.sin(t * 0.7 + EMBERS[q + 2]) * 0.01) * vw;
                const s = 2.2 * EMBERS[q + 3];
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.globalAlpha = 0.5;
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        const hs = slideOf(map, 15);
        ctx.fillStyle = 'rgba(70,70,76,0.9)';
        for (const x of [2163, 2232]) ctx.fillRect(x + hs.ox, -200, 3, 1460 + hs.oy);

        drawSpr(ctx, game, map, 'pulpit');

        ctx.globalCompositeOperation = 'lighter';
        for (const Lt of LIGHTS) {
            if (!inCull(game, Lt.x - Lt.r, Lt.y - Lt.r, Lt.r * 2, Lt.r * 2)) continue;
            ctx.globalAlpha = Lt.k * 0.75 * hum(t, Lt.id);
            blob(ctx, colGlow(ctx, c, Lt.c), Lt.x, Lt.y, Lt.r * 0.6, Lt.r * 0.55);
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
        const S = surge(t);


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        const reflB = reflCanvas(c);
        if (!reflB) {
            ctx.fillStyle = PAL.floor;
            ctx.fillRect(-500 + sox, FLOOR, W + 1000, H + 300 - FLOOR);
        } else if (!(game && game.cull && game.cull.on) || game.cull.y1 > FLOOR + MIR_H) {
            ctx.fillStyle = PAL.floorDeep;
            ctx.fillRect(-500 + sox, FLOOR + MIR_H - 2, W + 1000, H + 300 - FLOOR - MIR_H);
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
                    const wob = Math.sin(t * 2.3 + q * 1.7) * (0.5 + q * 0.18) + Math.sin(t * 5.9 + q * 2.9) * 0.4;
                    ctx.drawImage(reflB, 0, q * rh, reflB.width, rh, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const mh = mir.height / STRIPS;
                ctx.globalAlpha = 0.62;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 2.1 + q * 1.1) * (0.3 + q * 0.12);
                    ctx.drawImage(mir, 0, q * mh, mir.width, mh, MIR_X + wob, FLOOR + q * sh, MIR_W, sh + 0.6);
                }
                ctx.globalAlpha = 1;
            }

            ctx.globalCompositeOperation = 'lighter';

            const fxw = PLATE_X + ppx + STREAM * PLATE_W;
            if (fxw > x0 - 400 && fxw < x1 + 400) {
                ctx.globalAlpha = 0.5 * S;
                blob(ctx, colGlow(ctx, c, POURC), fxw, FLOOR + 160, 110, 170);
                if (tier === 0) {
                    ctx.globalAlpha = 0.4 * S;
                    blob(ctx, colGlow(ctx, c, HOT), fxw + Math.sin(t * 3.7) * 5, FLOOR + 140, 24, 140);
                }
            }
            for (const Lt of LIGHTS) {
                if (Lt.x < x0 - 80 || Lt.x > x1 + 80) continue;
                const d = FLOOR - Lt.y;
                const len = Math.min(MIR_H, 70 + d * 0.35);
                const wob = Math.sin(t * 2.7 + Lt.x * 0.01) * 3;
                ctx.globalAlpha = Math.min(1, Lt.k * 1.1) * hum(t, Lt.id);
                blob(ctx, colGlow(ctx, c, Lt.c), Lt.x + wob, FLOOR + len * 0.5, 20 + d * 0.015, len * 0.55);
            }
            for (const [hx] of HOTTOPS) {
                if (hx < x0 - 80 || hx > x1 + 80) continue;
                ctx.globalAlpha = 0.5;
                blob(ctx, colGlow(ctx, c, RED), hx, FLOOR + 120, 40, 110);
            }

            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    ctx.globalAlpha = 0.85 * (1 - gap / 600);
                    blob(ctx, colGlow(ctx, c, p.index === 1 ? TEAM_BLUE : TEAM_ORANGE), p.x + Math.sin(t * 5 + p.x * 0.02) * 2, Math.min(H - 10, FLOOR + gap + r), r * 0.55, r * 1.2);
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
                ctx.globalAlpha = 0.55;
                ctx.fill();
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1;
            }
            ctx.restore();

            ctx.fillStyle = 'rgba(255,190,110,0.26)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        for (const k of KIT)
            if (k !== 'pulpit') drawSpr(ctx, game, map, k);

        ctx.globalCompositeOperation = 'lighter';
        for (let side = 0; side < 2; side++) {
            const [hx, hy] = HOTTOPS[side];
            const sl = slideOf(map, 9 + side);
            if (!inCull(game, hx - 120 + sl.ox, hy - 80, 240, 160)) continue;
            ctx.globalAlpha = 0.8 + 0.12 * Math.sin(t * 1.3 + side);
            blob(ctx, colGlow(ctx, c, RED), hx + sl.ox, hy + sl.oy, 110, 34);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        for (const i of ORDER) {
            if (i >= n) continue;
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            const x0 = a + sl.ox,
                x1 = b + sl.ox,
                yy = y + sl.oy;
            if (!inCull(game, x0 - 30, yy - 10, x1 - x0 + 60, 80)) continue;
            drawDeck(ctx, c, x0, x1, yy);
        }

        ctx.globalCompositeOperation = 'lighter';
        for (const Lt of LIGHTS) {
            if (Lt.c !== SOD || !inCull(game, Lt.x - 200, Lt.y - 40, 400, 300)) continue;
            ctx.globalAlpha = 0.3 * hum(t, Lt.id);
            blob(ctx, colGlow(ctx, c, SOD), Lt.x, Lt.y + 50, 190, 100);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        const R = c.rings;
        if (R.length) {
            ctx.fillStyle = 'rgba(200,190,175,1)';
            ctx.beginPath();
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 2];
                if (age < 0 || age > 0.7) continue;
                const x = R[q],
                    y = R[q + 1],
                    big = R[q + 3];
                const nb = big > 0.8 ? 12 : 4;
                for (let b = 0; b < nb; b++) {
                    const hb = hash(x * 7 + R[q + 2] * 131 + b * 17);
                    const ang = Math.PI * (0.1 + 0.8 * hb);
                    const sp = (80 + 170 * hash(b * 31 + R[q + 2] * 7)) * (0.5 + big * 0.5);
                    const ex = x + Math.cos(ang) * sp * age * (b % 2 ? 1 : -1);
                    const ey = y - Math.sin(ang) * sp * age * 1.1 + 700 * age * age;
                    if (ey > y + 2) continue;
                    const s = 2 * (1 - age / 0.7);
                    ctx.moveTo(ex + s, ey);
                    ctx.arc(ex, ey, s, 0, TAU);
                }
            }
            ctx.globalAlpha = 0.6;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    },




    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        const v = viewOf(game);
        ctx.globalCompositeOperation = 'lighter';
        for (const Lt of LIGHTS) {
            if (Lt.c !== SOD) continue;
            if (!inCull(game, Lt.x - 120, Lt.y - 120, 240, 240)) continue;
            ctx.globalAlpha = 0.4 * hum(t, Lt.id);
            blob(ctx, colGlow(ctx, c, Lt.c), Lt.x, Lt.y, 60, 60);
        }

        if (tier === 0) {
            ctx.fillStyle = 'rgba(255,190,110,1)';
            ctx.beginPath();
            const vw = v.x1 - v.x0 + 200,
                vh = v.y1 - v.y0 + 200;
            for (let q = 0; q < 24 * 4; q += 4) {
                const fy = fract(EMBERS[q + 1] * 3.1 - t * 0.07 * EMBERS[q + 1]);
                const y = v.y0 - 100 + fy * vh;
                const x = v.x0 - 100 + fract(EMBERS[q] * 1.7 + Math.sin(t * 0.9 + EMBERS[q + 2]) * 0.012) * vw;
                const s = 3.2 * EMBERS[q + 3];
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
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
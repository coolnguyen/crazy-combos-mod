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

let _seed = 0x6D1E05 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ff9a2a',
    slab: '#cdb9a0',
    slabShade: '#3a2a3a',
    sky: '#291b4c',
    stone: '#24182e',
    stoneDeep: '#0c0712',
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
}, 'plaza');
pair({
    x: 0,
    y: 1660,
    w: 420,
    h: FLOOR - 1660
}, 'terrace');
pair({
    x: 120,
    y: 1480,
    w: 180,
    h: 24
}, 'belfry');
pair({
    x: 420,
    y: 1840,
    w: 580,
    h: FLOOR - 1840
}, 'terrace');
pair({
    x: 660,
    y: 1660,
    w: 180,
    h: 180
}, 'crypt');
pair({
    x: 1000,
    y: 2020,
    w: 320,
    h: 180
}, 'terrace');
pair({
    x: 1640,
    y: 2020,
    w: 200,
    h: 180
}, 'tomb');
single({
    x: 1980,
    y: 1840,
    w: 440,
    h: 24
}, 'lintel');





const SPR = {
    side: [-200, 1481.8, 1527.2, 718.2],
    tomb: [1604.5, 2019.9, 295.5, 180.1],
    gate: [1966.5, 1839.5, 467, 360.5],
};
const IMGS = {};
for (const k of ['plate', 'refl', 'deck', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/muertos-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const iw = (im) => im.naturalWidth || im.width;
const ih = (im) => im.naturalHeight || im.height;



const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1714 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;


const WHEELS = [
    [0.500, 0.095 / 0.8, 0.028, 0.55],
    [0.502, 0.260 / 0.8, 0.018, -0.9],
    [0.505, 0.336 / 0.8, 0.018, 0.8],
    [0.502, 0.431 / 0.8, 0.018, -0.85],
    [0.469, 0.517 / 0.8, 0.018, 1.0],
    [0.534, 0.517 / 0.8, 0.018, -1.0],
    [0.502, 0.593 / 0.8, 0.022, 0.7],
];
const CAST_X = PLATE_X + 0.502 * PLATE_W;
const MIR_H = 300;
const DECK_T = 34;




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
    light(W - x, y, r, c, k, id < 0 ? -1 : id + 20);
}
const CANDLE = [255, 176, 92],
    GOLD = [255, 206, 120],
    MARI = [255, 140, 40],
    PINK = [255, 70, 170],
    TEAL = [60, 230, 220];
lightPair(750, 1790, 200, CANDLE, 0.6, 0);
lightPair(540, 1812, 170, CANDLE, 0.5, 1);
lightPair(940, 1812, 150, CANDLE, 0.45, 2);
lightPair(1170, 1994, 190, CANDLE, 0.5, 3);
lightPair(1720, 2170, 170, CANDLE, 0.5, 4);
for (let r = 0; r < 4; r++)
    for (let q = 0; q < 3; q++) {
        lightPair(-150 + q * 200 + (r & 1) * 100, 1745 + r * 108, 120, CANDLE, 0.32, 5 + ((r * 3 + q) % 9));
    }
for (let r = 0; r < 3; r++)
    for (let q = 0; q < 3; q++) {
        lightPair(470 + q * 190 + (r & 1) * 90, 1930 + r * 98, 110, CANDLE, 0.3, 6 + ((r * 3 + q) % 9));
    }
light(MID, 1880, 220, GOLD, 0.75, 15);
light(MID, 2178, 240, CANDLE, 0.6, 16);


const STRINGS = [];

function string2(x0, y0, x1, y1, sag, n) {
    STRINGS.push([x0, y0, x1, y1, sag, n]);
    STRINGS.push([W - x0, y0, W - x1, y1, sag, n]);
}
string2(-80, 1560, 128, 1486, 30, 4);
string2(296, 1486, 664, 1664, 46, 7);
string2(836, 1664, 1986, 1846, 110, 17);
const FLAGC = ['#ff2d95', '#ff8a1c', '#18c8c0', '#ffd23a', '#8be04e', '#a35cff'];


const PETALS = [];
for (let q = 0; q < 90; q++) PETALS.push(rr(-200, W + 200), rr(0, H), rr(30, 70), rnd() * TAU, rr(0.7, 1.4));

const GLINTS = [];
for (let q = 0; q < 90; q++) GLINTS.push(rr(-200, W + 200), FLOOR + 6 + rr(0, 1) ** 1.3 * 280, rnd(), rr(1.8, 4.6));

const STARS = [];
for (let q = 0; q < 60; q++) STARS.push(rr(-400, W + 400), rr(-300, 700), rnd(), rr(1.2, 2.4));



const TOPS = SLABS.map((s) => [s.x - (s.x === 0 ? 110 : 0), s.x + s.w + (s.x + s.w === W ? 110 : 0), s.y]);





const BURST_DT = 0.85,
    RISE = 0.7,
    LIFE = 2.2;
const FWC = [
    [255, 60, 170],
    [60, 235, 220],
    [255, 205, 90],
    [190, 120, 255],
    [150, 255, 110],
    [255, 240, 225]
];
const FW = {
    x: 0,
    y: 0,
    x0: 0,
    age: 0,
    c: FWC[0],
    n: 0,
    big: 0
};

function burst(k) {
    const h = hash(k * 7919 + 13);
    FW.x = -200 + hash(k * 131 + 7) * (W + 400);
    if (Math.abs(FW.x - CAST_X) < 380) FW.x += FW.x < CAST_X ? -420 : 420;
    FW.y = 120 + hash(k * 977 + 3) * 760;
    FW.x0 = FW.x + (hash(k * 53 + 1) - 0.5) * 220;
    FW.c = FWC[Math.floor(hash(k * 29 + 5) * FWC.length) % FWC.length];
    FW.big = 0.75 + 0.5 * h;
    FW.n = 26 + Math.floor(h * 14);
    return FW;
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

function stoneGrad(ctx, c) {
    return grad(ctx, c, 'stoneG', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#3a2742');
        lg.addColorStop(0.25, PAL.stone);
        lg.addColorStop(1, PAL.stoneDeep);
        return lg;
    });
}

function plateFoot(ctx, c) {
    return grad(ctx, c, 'pfoot', (g) => {
        const lg = g.createLinearGradient(0, FLOOR - 360, 0, FLOOR);
        lg.addColorStop(0, 'rgba(60,32,70,0)');
        lg.addColorStop(1, 'rgba(60,32,70,0.4)');
        return lg;
    });
}

function shadowGrad(ctx, c) {
    return grad(ctx, c, 'shad', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, 'rgba(10,4,16,0.6)');
        lg.addColorStop(1, 'rgba(10,4,16,0)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1600, 800, MID, 1600, 3200);
        rg.addColorStop(0, 'rgba(8,2,14,0)');
        rg.addColorStop(1, 'rgba(8,2,14,0.42)');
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
    const b = 0.9 + 0.06 * Math.sin(t * 2.3 + id * 2.1) + 0.04 * Math.sin(t * 8.1 + id * 4.7);
    const bucket = Math.floor(t * 0.5 + id * 0.61);
    if (hash(bucket * 613 + id * 97) < 0.12) return b * (0.8 + 0.2 * Math.abs(Math.sin(t * 23 + id)));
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

function drawSide(ctx, game) {
    const im = img('side');
    if (!im) return false;
    const [x, y, w, h] = SPR.side;
    if (!game || inCull(game, x, y, w, h)) ctx.drawImage(im, x, y, w, h);
    if (!game || inCull(game, W - x - w, y, w, h)) blit(ctx, im, W - x - w, y, w, h, true);
    return true;
}

function drawProp(ctx, game, map, i, k, flip) {
    const im = img(k);
    if (!im) return false;
    const [x, y, w, h] = SPR[k];
    const sl = map ? slideOf(map, i) : SLIDE;
    const ox = map ? sl.ox : 0,
        oy = map ? sl.oy : 0;
    const xx = flip ? W - x - w : x;
    if (game && !inCull(game, xx + ox, y + oy, w, h)) return true;
    blit(ctx, im, xx + ox, y + oy, w, h, flip);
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
    ctx.fillStyle = 'rgba(30,14,26,0.9)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, t + 2);
    ctx.fillRect(x1, y, 2, t + 2);
    ctx.fillRect(x0 - 2, y + t, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(255,226,180,0.85)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(214,190,255,0.25)';
    ctx.fillRect(x0 + 1, y + 3, x1 - x0 - 2, 1);
}



function wheelDiscs(c) {
    if (c.wheels) return c.wheels;
    const plate = img('plate');
    if (c.wheelFail || !plate || typeof document === 'undefined') return null;
    try {
        const pw = iw(plate),
            phh = ih(plate);
        c.wheels = WHEELS.map(([fx, fy, fr]) => {
            const R = Math.ceil(fr * pw * 1.08);
            const cv = document.createElement('canvas');
            cv.width = cv.height = R * 2;
            const g = cv.getContext('2d');
            g.drawImage(plate, fx * pw - R, fy * phh - R, R * 2, R * 2, 0, 0, R * 2, R * 2);
            g.globalCompositeOperation = 'destination-in';
            const rg = g.createRadialGradient(R, R, R * 0.55, R, R, R);
            rg.addColorStop(0, 'rgba(0,0,0,1)');
            rg.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = rg;
            g.fillRect(0, 0, R * 2, R * 2);
            return cv;
        });
        return c.wheels;
    } catch (e) {
        c.wheelFail = true;
        return null;
    }
}




const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['side', 'tomb', 'gate', 'deck'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, -MIR_X * MIR_S, FLOOR * MIR_S);
        drawSide(g, null);
        drawProp(g, null, null, 0, 'tomb', false);
        drawProp(g, null, null, 0, 'tomb', true);
        drawProp(g, null, null, 0, 'gate', false);
        for (let i = 1; i < SLABS.length; i++) {
            const [a, b, y] = TOPS[i];
            if (FLOOR - y > MIR_H) continue;
            drawDeck(g, a, b, y, DECK_T);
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
    lg.addColorStop(0, 'rgba(12,6,20,0.1)');
    lg.addColorStop(0.55, 'rgba(12,6,20,0.38)');
    lg.addColorStop(1, 'rgba(12,6,20,0.7)');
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
        lg.addColorStop(0, '#3a2742');
        lg.addColorStop(0.25, PAL.stone);
        lg.addColorStop(1, PAL.stoneDeep);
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



function stoneCanvas(c) {
    if (c.stone) return c.stone;
    if (c.stoneFail || typeof document === 'undefined') return null;
    try {
        const S = 0.5;
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * S);
        cv.height = Math.ceil(MIR_H * S);
        const g = cv.getContext('2d');
        g.setTransform(S, 0, 0, S, -MIR_X * S, -FLOOR * S);
        let s = 0x51A7E;
        const r = () => hash((s = (s + 0x9E3779B9) | 0));

        for (let q = 0; q < 140; q++) {
            const x = -200 + r() * (W + 400),
                d = r() ** 1.2;
            const y = FLOOR + 6 + d * (MIR_H - 10);
            const rx = 40 + r() * 170 * (0.5 + d),
                ry = 5 + r() * 18 * (0.4 + d);
            g.fillStyle = `rgba(${44 + r() * 14 | 0},${32 + r() * 10 | 0},${50 + r() * 12 | 0},${0.45 + r() * 0.35})`;
            g.beginPath();
            g.ellipse(x, y, rx, ry, 0, 0, TAU);
            g.fill();
        }

        g.strokeStyle = 'rgba(8,4,12,0.55)';
        g.lineWidth = 2;
        let y = FLOOR + 4,
            row = 0,
            hgt = 14;
        while (y < FLOOR + MIR_H) {
            g.beginPath();
            g.moveTo(-200, y);
            g.lineTo(W + 200, y);
            g.stroke();
            const step = 90 + row * 22;
            for (let x = -200 + (row % 2) * step * 0.5 + r() * 20; x < W + 200; x += step * (0.8 + r() * 0.4)) {
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x + (x - MID) * 0.02, y + hgt);
                g.stroke();
            }
            y += hgt;
            hgt *= 1.35;
            row++;
        }
        g.strokeStyle = 'rgba(255,220,200,0.07)';
        g.lineWidth = 1;
        y = FLOOR + 6;
        hgt = 14;
        while (y < FLOOR + MIR_H) {
            g.beginPath();
            g.moveTo(-200, y);
            g.lineTo(W + 200, y);
            g.stroke();
            y += hgt;
            hgt *= 1.35;
        }

        for (let q = 0; q < 640; q++) {
            const onPath = q < 380;
            const x = onPath ? MID + (r() - 0.5) * (460 + r() * 900) * r() : -200 + r() * (W + 400);
            const d = r() ** (onPath ? 1.6 : 1.1);
            const yy = FLOOR + 4 + d * (MIR_H - 8);
            const sz = 2.2 + d * 4 + r() * 2;
            g.fillStyle = r() < 0.7 ? `rgba(255,${120 + r() * 60 | 0},${20 + r() * 20 | 0},${0.55 + r() * 0.35})` : `rgba(255,205,60,${0.5 + r() * 0.3})`;
            g.beginPath();
            g.ellipse(x, yy, sz, sz * 0.45, r() * TAU, 0, TAU);
            g.fill();
        }
        c.stone = cv;
        return cv;
    } catch (e) {
        c.stoneFail = true;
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
        const onStone = Math.abs(p.y + r - FLOOR) < 6;
        if (onStone) {
            const moved = Math.abs(p.x - f.x);
            if (f.air) {
                R.push(p.x, t, r * 1.5, 1);
                f.last = t;
            } else if (moved > 0.8 && t - f.last > 0.2) {
                R.push(p.x, t, r * 0.7, 0.45);
                f.last = t;
            }
        }
        f.air = !onStone;
        f.x = p.x;
        f.y = p.y;
    }
    let k = 0;
    while (k < R.length && t - R[k + 1] > 2.0) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 160) R.splice(0, R.length - 160);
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

function flag(ctx, x, y, rot, col) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.lineTo(17, 0);
    ctx.lineTo(17, 38);
    for (let k = 0; k < 6; k++) ctx.lineTo(17 - (k + 0.5) * 34 / 6, k % 2 ? 38 : 44);
    ctx.lineTo(-17, 38);
    ctx.closePath();

    ctx.moveTo(0, 12);
    ctx.lineTo(6, 19);
    ctx.lineTo(0, 26);
    ctx.lineTo(-6, 19);
    ctx.closePath();
    ctx.moveTo(-10, 6);
    ctx.lineTo(-7, 9);
    ctx.lineTo(-10, 12);
    ctx.lineTo(-13, 9);
    ctx.closePath();
    ctx.moveTo(10, 6);
    ctx.lineTo(13, 9);
    ctx.lineTo(10, 12);
    ctx.lineTo(7, 9);
    ctx.closePath();
    ctx.moveTo(-10, 28);
    ctx.lineTo(-7, 31);
    ctx.lineTo(-10, 34);
    ctx.lineTo(-13, 31);
    ctx.closePath();
    ctx.moveTo(10, 28);
    ctx.lineTo(13, 31);
    ctx.lineTo(10, 34);
    ctx.lineTo(7, 31);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill('evenodd');
    ctx.restore();
}


export default {
    name: N_('MUERTOS'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 500,
            y: 1840 - 54 - 6
        },
        {
            x: W - 500,
            y: 1840 - 54 - 6
        },
    ],

    stims: [{
        x: 1480,
        y: FLOOR
    }, {
        x: W - 1480,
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
            ctx.fillStyle = 'rgba(235,225,255,1)';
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
            ctx.globalAlpha = 1;
        }


        const kNow = Math.floor(t / BURST_DT);
        const NB = tier === 0 ? 1 : tier === 1 ? 0.7 : 0.45;
        for (let k = kNow - Math.ceil((RISE + LIFE) / BURST_DT); k <= kNow; k++) {
            if (k < 0) continue;
            const age = t - k * BURST_DT - hash(k * 17 + 2) * 0.4;
            if (age < 0 || age > RISE + LIFE) continue;
            const b = burst(k);
            const bx = b.x + px * 0.8,
                by = b.y + py;
            if (!inCull(game, bx - 420, by - 420, 840, 1800)) continue;
            if (age < RISE) {

                const u = age / RISE,
                    e = 1 - (1 - u) * (1 - u);
                const x = b.x0 + px * 0.8 + (bx - b.x0 - px * 0.8) * e,
                    y = 1650 + (by - 1650) * e;
                ctx.globalAlpha = 0.9;
                blob(ctx, colGlow(ctx, c, GOLD), x, y, 26, 26);
                ctx.fillStyle = 'rgba(255,230,180,0.7)';
                ctx.fillRect(x - 1.5, y, 3, 120 * (1 - u) + 20);
                continue;
            }
            const a = age - RISE,
                u = a / LIFE;
            const R = 300 * b.big * (1 - Math.exp(-a * 3.2));
            const fall = 70 * a * a;

            ctx.globalAlpha = Math.max(0, 1 - a * 2.2) * 0.9;
            if (ctx.globalAlpha > 0.01) blob(ctx, colGlow(ctx, c, b.c), bx, by, 420 * b.big, 420 * b.big);
            ctx.globalAlpha = (1 - u) * 0.35;
            blob(ctx, colGlow(ctx, c, b.c), bx, by + fall * 0.5, R * 1.3 + 1, R * 1.3 + 1);

            const n = Math.max(10, Math.round(b.n * NB));
            ctx.fillStyle = rgba(b.c, 1);
            ctx.beginPath();
            for (let s = 0; s < n; s++) {
                const ang = (s / n) * TAU + hash(k * 41 + s) * 0.25;
                const v = 0.75 + 0.3 * hash(k * 73 + s * 3);
                const x = bx + Math.cos(ang) * R * v,
                    y = by + Math.sin(ang) * R * v + fall;
                if (u > 0.6 && hash(s * 13 + Math.floor(t * 14)) < 0.45) continue;
                const sz = (4.2 - u * 2.6) * (tier === 2 ? 1.2 : 1);
                ctx.moveTo(x + sz, y);
                ctx.arc(x, y, sz, 0, TAU);
                if (tier < 2) {
                    const x2 = bx + Math.cos(ang) * R * v * 0.82,
                        y2 = by + Math.sin(ang) * R * v * 0.82 + fall * 0.8;
                    ctx.moveTo(x2 + sz * 0.6, y2);
                    ctx.arc(x2, y2, sz * 0.6, 0, TAU);
                }
            }
            ctx.globalAlpha = Math.min(1, (1 - u) * 1.5);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        const discs = wheelDiscs(c);
        if (discs) {
            for (let q = 0; q < WHEELS.length; q++) {
                const [fx, fy, fr, spin] = WHEELS[q];
                const x = X0 + fx * PLATE_W,
                    y = Y0 + fy * PLATE_H,
                    R = fr * PLATE_W * 1.08;
                if (!inCull(game, x - R * 2, y - R * 2, R * 4, R * 4)) continue;
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(t * spin * TAU);
                ctx.drawImage(discs[q], -R, -R, R * 2, R * 2);
                ctx.restore();
            }
        }
        ctx.globalCompositeOperation = 'lighter';

        ctx.globalAlpha = 0.12 + 0.05 * Math.sin(t * 3.1) + 0.03 * Math.sin(t * 11.3);
        blob(ctx, colGlow(ctx, c, GOLD), CAST_X + px, Y0 + 0.5 * PLATE_H, 380, 820);
        if (tier < 2) {
            ctx.fillStyle = 'rgba(255,224,150,1)';
            ctx.beginPath();
            const NS = tier === 0 ? 10 : 5;
            for (let q = 0; q < WHEELS.length; q++) {
                const [fx, fy, fr, spin] = WHEELS[q];
                const cx = X0 + fx * PLATE_W,
                    cy = Y0 + fy * PLATE_H,
                    R = fr * PLATE_W;
                if (!inCull(game, cx - R * 3, cy - R * 3, R * 6, R * 7)) continue;
                for (let s = 0; s < NS; s++) {
                    const ph = fract(t * 1.6 + s / NS + q * 0.37);
                    const a0 = (s / NS) * TAU + Math.floor(t * 1.6 + s / NS + q * 0.37) * 2.4 + t * spin * TAU;
                    const d = R * (1 + ph * 1.6);
                    const x = cx + Math.cos(a0 + Math.sign(spin) * ph * 0.9) * d;
                    const y = cy + Math.sin(a0 + Math.sign(spin) * ph * 0.9) * d + 160 * ph * ph;
                    const sz = 3.2 * (1 - ph);
                    ctx.moveTo(x + sz, y);
                    ctx.arc(x, y, sz, 0, TAU);
                }
            }
            ctx.globalAlpha = 0.9;
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = plateFoot(ctx, c);
        ctx.fillRect(-500, FLOOR - 360, W + 1000, 366);



        if (!drawSide(ctx, game)) {
            ctx.fillStyle = '#6a5a62';
            for (const [x, y, w, h] of [
                    [-200, 1660, 620, 540],
                    [420, 1840, 580, 360],
                    [660, 1660, 180, 180],
                    [1000, 2020, 320, 180]
                ]) {
                ctx.fillRect(x, y, w, h);
                ctx.fillRect(W - x - w, y, w, h);
            }
        }


        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (!inCull(game, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2)) continue;
            ctx.globalAlpha = L.k * 0.75 * (L.id >= 0 ? flame(t, L.id) : 1);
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
            ctx.fillStyle = stoneGrad(ctx, c);
            ctx.fillRect(-500 + sox, FLOOR, W + 1000, H + 300 - FLOOR);
        } else if (!(game && game.cull && game.cull.on) || game.cull.y1 > H) {
            ctx.fillStyle = PAL.stoneDeep;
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
                    const wob = Math.sin(t * 0.9 + q * 0.7) * (0.4 + q * 0.12) + Math.sin(t * 2.1 + q * 1.9) * 0.4;
                    ctx.drawImage(reflB, 0, q * rh, reflB.width, rh, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const mh = mir.height / STRIPS;
                ctx.globalAlpha = 0.7;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 0.8 + q * 0.8) * (0.3 + q * 0.1) + Math.sin(t * 1.9 + q * 1.7) * 0.35;
                    ctx.drawImage(mir, 0, q * mh, mir.width, mh, MIR_X + wob, FLOOR + q * sh, MIR_W, sh + 0.6);
                }
                ctx.globalAlpha = 1;
            }

            ctx.globalCompositeOperation = 'lighter';

            const cx = CAST_X + ppx;
            if (cx > x0 - 400 && cx < x1 + 400) {
                ctx.globalAlpha = 0.5 + 0.12 * Math.sin(t * 3.1) + 0.08 * Math.sin(t * 11.3);
                blob(ctx, colGlow(ctx, c, GOLD), cx, FLOOR + 130, 150, 170);
                ctx.globalAlpha *= 0.7;
                blob(ctx, colGlow(ctx, c, MARI), cx, FLOOR + 60, 420, 70);
            }

            const kNow = Math.floor(t / BURST_DT);
            for (let k = kNow - Math.ceil((RISE + LIFE) / BURST_DT); k <= kNow; k++) {
                if (k < 0) continue;
                const a = t - k * BURST_DT - hash(k * 17 + 2) * 0.4 - RISE;
                if (a < 0 || a > LIFE) continue;
                const b = burst(k);
                const bx = b.x + ppx * 0.8;
                if (bx < x0 - 700 || bx > x1 + 700) continue;
                const f = Math.max(0, 1 - a * 1.6);
                if (f <= 0) continue;
                ctx.globalAlpha = f * 0.5 * b.big;
                blob(ctx, colGlow(ctx, c, b.c), bx, FLOOR + 40 + (b.y / 900) * 120, 700, 120);
                if (tier < 2) {
                    ctx.globalAlpha = f * 0.7;
                    blob(ctx, colGlow(ctx, c, b.c), bx, FLOOR + 90 + (b.y / 900) * 140, 70, 90);
                }
            }

            for (const L of LIGHTS) {
                if (L.x < x0 - 80 || L.x > x1 + 80) continue;
                const f = L.id >= 0 ? flame(t, L.id) : 1;
                const d = FLOOR - L.y;
                const len = Math.min(H - FLOOR, 70 + d * 0.45);
                const wob = Math.sin(t * 1.7 + L.x * 0.01) * 2;
                ctx.globalAlpha = Math.min(1, L.k * 1.1) * f;
                blob(ctx, colGlow(ctx, c, L.c), L.x + wob, FLOOR + len * 0.5, 18 + d * 0.02, len * 0.55);
                if (tier) continue;
                ctx.globalAlpha *= 0.7;
                blob(ctx, colGlow(ctx, c, L.c), L.x - wob, FLOOR + len * 0.4, 5, len * 0.45);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';


            const sc = stoneCanvas(c);
            if (sc) ctx.drawImage(sc, MIR_X + sox, FLOOR, MIR_W, MIR_H);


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
            ctx.lineWidth = 2;
            ctx.strokeStyle = 'rgba(235,215,255,0.8)';
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 1];
                if (age < 0 || age > 2.0) continue;
                const k = age / 2.0,
                    big = R[q + 3];
                const rad = R[q + 2] * (0.3 + age * 1.2);
                const y = FLOOR + 8 + age * 3;
                ctx.globalAlpha = (1 - k) * (1 - k) * big;
                ctx.beginPath();
                ctx.ellipse(R[q], y, rad, rad * 0.14, 0, 0, TAU);
                if (age > 0.25) ctx.ellipse(R[q], y, rad * 0.6, rad * 0.6 * 0.14, 0, 0, TAU);
                ctx.stroke();
                if (age < 0.9 && tier < 2) {

                    ctx.beginPath();
                    const nb = big > 0.8 ? 12 : 5;
                    for (let b = 0; b < nb; b++) {
                        const hb = hash(R[q] * 7 + R[q + 1] * 131 + b * 17);
                        const ang = Math.PI * (0.15 + 0.7 * hb);
                        const sp = (big > 0.8 ? 160 : 90) + 140 * hash(b * 31 + R[q + 1] * 7);
                        const x = R[q] + Math.cos(ang) * sp * age * (b % 2 ? 1 : -1);
                        const yy = FLOOR - Math.sin(ang) * sp * age + 520 * age * age;
                        if (yy > FLOOR + 4) continue;
                        ctx.moveTo(x + 3, yy);
                        ctx.ellipse(x, yy, 3.4, 1.6, hb * 6 + age * 9, 0, TAU);
                    }
                    ctx.fillStyle = 'rgba(255,150,40,1)';
                    ctx.globalAlpha = 0.95 * (1 - age / 0.9);
                    ctx.fill();
                }
            }
            ctx.globalAlpha = 1;

            if (tier < 2) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = 'rgba(255,220,200,1)';
                ctx.beginPath();
                for (let q = 0; q < GLINTS.length; q += 4) {
                    const x = GLINTS[q];
                    if (x < x0 || x > x1) continue;
                    const k = fract(t / GLINTS[q + 3] + GLINTS[q + 2]);
                    if (k > 0.25) continue;
                    const y = GLINTS[q + 1];
                    const s = Math.sin(Math.PI * k / 0.25) * (1 + (y - FLOOR) / 160);
                    ctx.moveTo(x + s * 2, y);
                    ctx.ellipse(x, y, s * 2, s * 0.6, 0, 0, TAU);
                }
                ctx.globalAlpha = 0.75;
                ctx.fill();
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
            ctx.restore();

            ctx.fillStyle = 'rgba(255,200,170,0.2)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        let any = false;
        for (let i = 1; i < n; i++) {
            if (KIND[i] === 'tomb') any = drawProp(ctx, game, map, i, 'tomb', SIDE[i] === 1) || any;
            else if (KIND[i] === 'lintel') any = drawProp(ctx, game, map, i, 'gate', false) || any;
        }
        if (!any) {
            ctx.fillStyle = '#d8d0c4';
            for (let i = 1; i < n; i++) {
                if (KIND[i] !== 'tomb') continue;
                const s = SLABS[i],
                    sl = slideOf(map, i);
                ctx.fillRect(s.x + sl.ox, s.y + sl.oy, s.w, s.h);
            }
            ctx.fillStyle = '#9a8c80';
            ctx.fillRect(1980, 1864, 60, 336);
            ctx.fillRect(2360, 1864, 60, 336);
        }


        ctx.fillStyle = shadowGrad(ctx, c);
        for (let i = 1; i < n; i++) {
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            if (!inCull(game, a + sl.ox, y, b - a, 80)) continue;
            ctx.save();
            ctx.translate(a + sl.ox, y + sl.oy + DECK_T - 4);
            ctx.scale(b - a, 26);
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


        ctx.strokeStyle = 'rgba(30,18,26,0.85)';
        ctx.lineWidth = 2;
        for (let si = 0; si < STRINGS.length; si++) {
            const s = STRINGS[si];
            const [ax, ay, bx, by, sag, cnt] = s;
            if (!inCull(game, Math.min(ax, bx), Math.min(ay, by) - 10, Math.abs(bx - ax), Math.abs(by - ay) + sag + 120)) continue;
            const sw = Math.sin(t * 0.8 + ax * 0.01) * 5;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.quadraticCurveTo((ax + bx) / 2 + sw, (ay + by) / 2 + sag * 2, bx, by);
            ctx.stroke();
            for (let k = 1; k <= cnt; k++) {
                const [x, y] = onString(s, k / (cnt + 1), sw);
                const rot = Math.sin(t * 1.6 + k * 1.3 + ax * 0.003) * 0.14 + Math.sin(t * 3.7 + k) * 0.04;
                flag(ctx, x, y, rot, FLAGC[(k + (si >> 1)) % FLAGC.length]);
            }
        }

        if (tier === 0) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.16;
            for (const s of STRINGS) {
                const cnt = s[5];
                for (let k = 1; k <= cnt; k += 2) {
                    const [x, y] = onString(s, k / (cnt + 1), 0);
                    if (!inCull(game, x - 40, y - 10, 80, 80)) continue;
                    blob(ctx, colGlow(ctx, c, k % 4 === 1 ? PINK : k % 4 === 3 ? TEAL : MARI), x, y + 22, 44, 40);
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
        const v = viewOf(game);
        if (tier < 2) {
            const NP = tier === 0 ? PETALS.length : PETALS.length / 2;
            ctx.fillStyle = 'rgba(255,140,36,0.9)';
            ctx.beginPath();
            for (let q = 0; q < NP; q += 5) {
                const span = W + 600;
                const x = -300 + fract((PETALS[q] + t * PETALS[q + 2] * 0.6) / span) * span + Math.sin(t * 0.9 + PETALS[q + 3]) * 40;
                const y = fract((PETALS[q + 1] + t * PETALS[q + 2]) / (H + 200)) * (H + 200) - 100;
                if (x < v.x0 - 20 || x > v.x1 + 20 || y < v.y0 - 20 || y > v.y1 + 20) continue;
                const s = 4.5 * PETALS[q + 4];
                const turn = Math.abs(Math.sin(t * 2.4 + PETALS[q + 3] * 3));
                ctx.moveTo(x + s, y);
                ctx.ellipse(x, y, s, s * (0.25 + 0.4 * turn), t * 1.3 + PETALS[q + 3], 0, TAU);
            }
            ctx.fill();
        }
        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (L.c !== GOLD) continue;
            if (!inCull(game, L.x - 120, L.y - 120, 240, 240)) continue;
            ctx.globalAlpha = (0.4 + 0.05 * Math.sin(t * 2 + L.x)) * (L.id >= 0 ? flame(t, L.id) : 1);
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
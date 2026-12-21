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

let _seed = 0xC10C4 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200,
    PIT = 2380;
const PIT_X0 = 1960,
    PIT_X1 = 2440;

const PAL = {
    accent: '#ffc46a',
    slab: '#6b4a2e',
    slabShade: '#24160c',
    sky: '#171a21',
    floor: '#1c120c',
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

pair({
    x: 0,
    y: FLOOR,
    w: PIT_X0,
    h: H - FLOOR
}, 'floor');
single({
    x: PIT_X0,
    y: PIT,
    w: PIT_X1 - PIT_X0,
    h: H - PIT
}, 'pit');
single({
    x: 1880,
    y: 2020,
    w: 640,
    h: 30
}, 'bed');
pair({
    x: 760,
    y: 2020,
    w: 160,
    h: 180
}, 'weight');
pair({
    x: 0,
    y: 2020,
    w: 260,
    h: 30
}, 'deck');
pair({
    x: 340,
    y: 1840,
    w: 240,
    h: 30
}, 'deck');
pair({
    x: 0,
    y: 1660,
    w: 260,
    h: 30
}, 'deck');
pair({
    x: 340,
    y: 1480,
    w: 240,
    h: 30
}, 'deck');
pair({
    x: 0,
    y: 1300,
    w: 300,
    h: 30
}, 'deck');
pair({
    x: 1000,
    y: 1840,
    w: 300,
    h: 30
}, 'deck');
pair({
    x: 1360,
    y: 1660,
    w: 280,
    h: 24
}, 'deck');
pair({
    x: 1700,
    y: 1480,
    w: 260,
    h: 24
}, 'deck');
single({
    x: 2100,
    y: 1300,
    w: 200,
    h: 24
}, 'deck');
pair({
    x: 400,
    y: 1120,
    w: 800,
    h: 30
}, 'beam');




const SPR = {
    stair: [-200, 1000, 1200, 1200],
    centre: [992.2, 1295.3, 2415.6, 910.9],
};
const IMGS = {};
for (const k of ['plate', 'refl', 'deck', 'bell', 'pendulum', 'gear', 'pinion', 'minute', 'hour', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/clock-${k}.webp`;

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
const DIAL_X = MID,
    DIAL_Y = PLATE_Y + 0.5975 * PLATE_H,
    DIAL_R = 690;
const MIR_H = 300;
const SQ = 0.5;
const DECK_T = 28;


const BELL_X = 1000,
    BELL_Y = 1150,
    BELL_H = 330;

const WHEELS = [
    [1290, 960, 150, 'gear', 0.16],
    [1129, 799, 92, 'pinion', -0.16 * 150 / 92]
];

const PEN_X = MID,
    PEN_Y = 2050,
    PEN_L = 330;

const STEP = 6,
    START_MIN = 11 * 60 + 58;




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
    GOLD = [255, 204, 128],
    AMBER = [255, 170, 80],
    MOONC = [150, 190, 235];
lightPair(130, 1556, 200, WARM, 0.7, 0);
light(MID, 1362, 160, GOLD, 0.35);


const DUST = [];
for (let q = 0; q < 160; q++) DUST.push(rr(800, 3600), rr(500, 2150), rnd(), rr(4, 14), rr(1.2, 2.8));

const MDUST = [];
for (let q = 0; q < 50; q++) MDUST.push(rnd(), rnd(), rr(0.01, 0.03), rr(1.2, 2.4));

const RAYS = [];
for (let q = 0; q < 14; q++) RAYS.push(q / 14 * TAU + rr(-0.1, 0.1), rr(0.05, 0.11), rnd() * TAU);

const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

function cache(map) {
    return once(map, () => ({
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
        lg.addColorStop(0, '#3a2a1c');
        lg.addColorStop(0.3, PAL.floor);
        lg.addColorStop(1, '#07050a');
        return lg;
    });
}

function pitGrad(ctx, c) {
    return grad(ctx, c, 'pit', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, PIT);
        lg.addColorStop(0, '#0b0c12');
        lg.addColorStop(1, '#040407');
        return lg;
    });
}

function shadowGrad(ctx, c) {
    return grad(ctx, c, 'shad', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, 'rgba(4,6,12,0.6)');
        lg.addColorStop(1, 'rgba(4,6,12,0)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1500, 900, MID, 1500, 3200);
        rg.addColorStop(0, 'rgba(3,4,10,0)');
        rg.addColorStop(1, 'rgba(3,4,10,0.45)');
        return rg;
    });
}

function rayGrad(ctx, c) {
    return grad(ctx, c, 'ray', (g) => {
        const lg = g.createLinearGradient(0, 0, 1, 0);
        lg.addColorStop(0, 'rgba(255,196,120,0.0)');
        lg.addColorStop(0.08, 'rgba(255,196,120,0.22)');
        lg.addColorStop(0.45, 'rgba(255,186,110,0.07)');
        lg.addColorStop(1, 'rgba(255,180,100,0)');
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



const CLK = {
    min: 0,
    sinceTwelve: 99
};

function clockAt(t) {
    const n = Math.floor(t / STEP),
        f = t / STEP - n;

    const u = Math.min(1, f / 0.05);
    const settle = f < 0.05 ? u : 1 + 0.25 * Math.exp(-(f - 0.05) * 30) * Math.sin((f - 0.05) * 60);
    CLK.min = START_MIN + n - 1 + settle;

    const total = START_MIN + n;
    const lastTwelve = Math.floor(total / 60) * 60;
    const nAt = lastTwelve - START_MIN;
    CLK.sinceTwelve = nAt >= 0 ? t - nAt * STEP : 99;
    return CLK;
}


function wheelImg(c, nm) {
    const key = 'wh_' + nm;
    if (c[key]) return c[key];
    const im = img(nm);
    if (!im) return null;
    if (typeof document === 'undefined') return im;
    try {
        const cv = document.createElement('canvas');
        cv.width = iw(im);
        cv.height = ih(im);
        const g = cv.getContext('2d');
        g.drawImage(im, 0, 0);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = 'rgba(14,24,40,0.42)';
        g.fillRect(0, 0, cv.width, cv.height);
        c[key] = cv;
    } catch (e) {
        c[key] = im;
    }
    return c[key];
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

function drawStairs(ctx, game) {
    const im = img('stair');
    if (!im) return false;
    const [x, y, w, h] = SPR.stair;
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

function drawBell(ctx, x, y, ang, flip) {
    const im = img('bell');
    const h = BELL_H,
        w = im ? h * iw(im) / ih(im) : 260;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    if (flip) ctx.scale(-1, 1);
    if (im) ctx.drawImage(im, -w / 2, 0, w, h);
    else {
        ctx.fillStyle = '#5b4a30';
        ctx.beginPath();
        ctx.moveTo(-50, 40);
        ctx.lineTo(50, 40);
        ctx.lineTo(110, h - 30);
        ctx.lineTo(-110, h - 30);
        ctx.fill();
    }
    ctx.restore();
}

function bellAngle(t, side) {
    const s = clockAt(t).sinceTwelve;
    const idle = Math.sin(t * 0.7 + side * 1.3) * 0.012;
    if (s < 0 || s > 14) return idle;

    const env = Math.min(1, s / 1.2) * Math.exp(-s * 0.22);
    return idle + 0.42 * env * Math.sin(s * 2.4 + side * Math.PI);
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
    ctx.fillStyle = 'rgba(18,10,6,0.92)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, t + 2);
    ctx.fillRect(x1, y, 2, t + 2);
    ctx.fillRect(x0 - 2, y + t, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(255,222,160,0.88)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(160,200,240,0.28)';
    ctx.fillRect(x0 + 1, y + 3, x1 - x0 - 2, 1);
}




const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['stair', 'centre', 'deck'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S * SQ, -MIR_X * MIR_S, FLOOR * MIR_S * SQ);
        drawStairs(g, null);
        drawCentre(g, null);
        for (let i = 0; i < SLABS.length; i++) {
            const k = KIND[i];
            if (k === 'floor' || k === 'pit') continue;
            const [a, b, y] = TOPS[i];
            if (FLOOR - y > MIR_H / SQ + 40) continue;
            drawDeck(g, a, b, y, DECK_T);
        }
        bakeFade(g, cv, 0.25, 0.75);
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
    lg.addColorStop(0, `rgba(14,8,6,${a0})`);
    lg.addColorStop(1, `rgba(8,5,6,${a1})`);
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
        bakeFade(g, cv, 0.0, 0.55);
        c.refl = cv;
        return cv;
    } catch (e) {
        c.reflFail = true;
        return null;
    }
}


export default {
    name: N_('CLOCK TOWER'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 470,
            y: FLOOR - 54 - 6
        },
        {
            x: W - 470,
            y: FLOOR - 54 - 6
        },
    ],

    stims: [{
        x: 2050,
        y: PIT
    }, {
        x: W - 2050,
        y: PIT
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
        const dx = DIAL_X + px,
            dy = DIAL_Y + py;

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
            ctx.fillStyle = '#d9a860';
            ctx.beginPath();
            ctx.arc(dx, dy, DIAL_R, 0, TAU);
            ctx.fill();
        }


        const k = clockAt(t);
        const visDial = !game || inCull(game, dx - DIAL_R, dy - DIAL_R, DIAL_R * 2, DIAL_R * 2);
        if (visDial) {
            const mAng = (k.min % 60) / 60 * TAU,
                hAng = ((k.min / 60) % 12) / 12 * TAU;
            ctx.globalAlpha = 0.86;
            for (const [nm, ang, len] of [
                    ['hour', hAng, 400],
                    ['minute', mAng, 590]
                ]) {
                const im = img(nm);
                ctx.save();
                ctx.translate(dx, dy);
                ctx.rotate(ang);
                if (im) {
                    const w = len * iw(im) / ih(im);
                    ctx.drawImage(im, -w / 2, -len + len * 0.035, w, len);
                } else {
                    ctx.fillStyle = '#1a1410';
                    ctx.fillRect(-8, -len, 16, len);
                }
                ctx.restore();
            }
            ctx.globalAlpha = 1;
            ctx.fillStyle = '#17110d';
            ctx.beginPath();
            ctx.arc(dx, dy, 26, 0, TAU);
            ctx.fill();
        }

        ctx.globalCompositeOperation = 'lighter';

        if (visDial) {
            ctx.globalAlpha = 0.22 + 0.04 * Math.sin(t * 0.6) + 0.02 * Math.sin(t * 2.3);
            blob(ctx, colGlow(ctx, c, AMBER), dx, dy, DIAL_R * 1.35, DIAL_R * 1.35);
        }

        if (tier < 2) {
            const rg = rayGrad(ctx, c);
            const L = DIAL_R * 2.3;
            const nr = tier === 0 ? RAYS.length : 8;
            for (let q = 0; q < nr * 3; q += 3) {
                const a = RAYS[q] + t * 0.012;
                const br = 0.55 + 0.45 * Math.sin(t * 0.35 + RAYS[q + 2]);
                ctx.globalAlpha = br;
                ctx.save();
                ctx.translate(dx, dy);
                ctx.rotate(a);
                ctx.fillStyle = rg;
                ctx.beginPath();
                const wdt = RAYS[q + 1];
                ctx.moveTo(DIAL_R * 0.55, -DIAL_R * 0.55 * wdt * 0.5);
                ctx.lineTo(L, -L * wdt);
                ctx.lineTo(L, L * wdt);
                ctx.lineTo(DIAL_R * 0.55, DIAL_R * 0.55 * wdt * 0.5);
                ctx.closePath();
                ctx.scale(L, 1);
                ctx.fill();
                ctx.restore();
            }
        }

        if (tier < 2) {
            ctx.fillStyle = 'rgba(200,225,255,1)';
            ctx.beginPath();
            for (let q = 0; q < MDUST.length; q += 4) {
                const u = fract(MDUST[q] + t * MDUST[q + 2]);
                for (const side of [0, 1]) {
                    const sx = 500 + u * 1100,
                        sy = 300 + u * 1700;
                    const x = (side ? W - sx : sx) + Math.sin(t * 0.7 + q) * 30 + px,
                        y = sy + Math.cos(t * 0.5 + q) * 20 + py;
                    const s = MDUST[q + 3] * Math.sin(Math.PI * u);
                    ctx.moveTo(x + s, y);
                    ctx.arc(x, y, s, 0, TAU);
                }
            }
            ctx.globalAlpha = 0.45;
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        for (const side of [0, 1]) {
            for (const [x0, y, r, nm, sp] of WHEELS) {
                const x = side ? W - x0 : x0;
                if (game && !inCull(game, x - r, y - r, r * 2, r * 2)) continue;
                const im = wheelImg(c, nm);
                if (!im) continue;
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(t * sp * (side ? -1 : 1));
                ctx.drawImage(im, -r, -r, r * 2, r * 2);
                ctx.restore();
            }
        }
        ctx.globalAlpha = 1;


        if (!drawStairs(ctx, game)) {
            ctx.fillStyle = '#3a2a1c';
            for (const x of [14, 236, 350, 556]) {
                ctx.fillRect(x, 1300, 16, 900);
                ctx.fillRect(W - x - 16, 1300, 16, 900);
            }
        }
        if (!drawCentre(ctx, game)) {
            ctx.fillStyle = '#2a2c30';
            ctx.fillRect(1990, 1720, 420, 300);
            ctx.fillRect(2192, 1324, 16, 400);
        }

        for (const side of [0, 1]) {
            const x = side ? W - BELL_X : BELL_X;
            if (game && !inCull(game, x - 200, BELL_Y, 400, BELL_H + 40)) continue;
            drawBell(ctx, x, BELL_Y, bellAngle(t, side) * (side ? -1 : 1), side === 1);
        }


        ctx.globalCompositeOperation = 'lighter';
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


        if (v.y1 > FLOOR) {
            const x0 = Math.max(-300, v.x0),
                x1 = Math.min(W + 300, v.x1);

            if (x1 > PIT_X0 - 20 && x0 < PIT_X1 + 20) {
                ctx.fillStyle = pitGrad(ctx, c);
                ctx.fillRect(PIT_X0, FLOOR, PIT_X1 - PIT_X0, PIT - FLOOR + 4);
                ctx.fillStyle = 'rgba(255,200,130,0.06)';
                for (let y = FLOOR + 30; y < PIT; y += 30) ctx.fillRect(PIT_X0, y, PIT_X1 - PIT_X0, 1);
                ctx.fillStyle = '#06060a';
                ctx.fillRect(PIT_X0, PIT, PIT_X1 - PIT_X0, H + 300 - PIT);
            }
            const reflB = reflCanvas(c);
            const fs = slabs[0],
                fox = (fs && fs.ox) || 0;
            ctx.save();
            ctx.beginPath();
            ctx.rect(Math.max(x0, -500), FLOOR, PIT_X0 + fox - Math.max(x0, -500), H + 300 - FLOOR);
            ctx.rect(W - PIT_X0 - fox, FLOOR, Math.min(x1, W + 500) - (W - PIT_X0 - fox), H + 300 - FLOOR);
            ctx.clip();
            if (reflB) {
                ctx.drawImage(reflB, 0, 0, reflB.width, reflB.height, PLATE_X + ppx, FLOOR, PLATE_W, MIR_H);
                ctx.fillStyle = '#0a0608';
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
                ctx.globalAlpha = 0.3;
                ctx.translate(0, FLOOR);
                ctx.scale(1, -SQ);
                ctx.drawImage(plate, 0, sy, iw(plate), sh, X0, -(D - 6), PLATE_W, D);
                ctx.restore();
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                ctx.globalAlpha = tier === 2 ? 0.34 : 0.4;
                ctx.drawImage(mir, MIR_X, FLOOR, MIR_W, MIR_H);
                if (tier === 0) {
                    ctx.globalAlpha = 0.16;
                    ctx.drawImage(mir, MIR_X, FLOOR + 6, MIR_W, MIR_H);
                }
                ctx.globalAlpha = 1;
            }
            ctx.globalCompositeOperation = 'lighter';

            ctx.globalAlpha = 0.3 + 0.05 * Math.sin(t * 0.6);
            blob(ctx, colGlow(ctx, c, AMBER), MID + ppx, FLOOR + 90, 900, 120);

            for (const L of LIGHTS) {
                if (L.x < x0 - 80 || L.x > x1 + 80 || L.y > FLOOR) continue;
                const f = L.id >= 0 ? flame(t, L.id) : 1;
                const d = FLOOR - L.y;
                const len = Math.min(MIR_H, 80 + d * 0.3);
                ctx.globalAlpha = Math.min(1, L.k * 0.9) * f;
                blob(ctx, colGlow(ctx, c, L.c), L.x, FLOOR + len * 0.45, 26, len * 0.5);
            }

            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 500 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    if (p.x > PIT_X0 - r * 0.5 && p.x < PIT_X1 + r * 0.5 && gap < 0) continue;
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    ctx.globalAlpha = 0.7 * (1 - gap / 500);
                    blob(ctx, colGlow(ctx, c, col), p.x, Math.min(H - 10, FLOOR + gap + r), r * 0.6, r * 1.15);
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
                    const gap = FLOOR - b.y;
                    if (gap < 0 || gap > 280 || b.x < x0 || b.x > x1) continue;
                    ctx.moveTo(b.x + 5, FLOOR + gap);
                    ctx.ellipse(b.x, FLOOR + gap, 5, 7, 0, 0, TAU);
                    any = true;
                }
                if (any) ctx.fill();
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
            ctx.restore();

            ctx.fillStyle = 'rgba(255,214,160,0.5)';
            ctx.fillRect(x0, FLOOR, Math.min(x1, PIT_X0) - x0, 2);
            ctx.fillRect(Math.max(x0, W - PIT_X0), FLOOR, x1 - Math.max(x0, W - PIT_X0), 2);
            ctx.fillStyle = 'rgba(10,6,4,0.9)';
            ctx.fillRect(PIT_X0 - 3, FLOOR, 3, PIT - FLOOR);
            ctx.fillRect(PIT_X1, FLOOR, 3, PIT - FLOOR);
        }


        if (!game || inCull(game, PEN_X - 200, PEN_Y, 400, PEN_L + 60)) {
            const im = img('pendulum');
            const ang = 0.2 * Math.sin(t * Math.PI);
            ctx.save();
            ctx.translate(PEN_X, PEN_Y);
            ctx.rotate(ang);
            if (im) {
                const w = PEN_L * iw(im) / ih(im);
                ctx.drawImage(im, -w / 2, 0, w, PEN_L);
            } else {
                ctx.fillStyle = '#b08a40';
                ctx.fillRect(-4, 0, 8, PEN_L - 40);
                ctx.beginPath();
                ctx.arc(0, PEN_L - 30, 30, 0, TAU);
                ctx.fill();
            }
            ctx.restore();

            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.25 + 0.2 * Math.abs(Math.sin(t * Math.PI));
            blob(ctx, colGlow(ctx, c, GOLD), PEN_X + Math.sin(ang) * (PEN_L - 30), PEN_Y + Math.cos(ang) * (PEN_L - 30), 70, 70);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        ctx.fillStyle = shadowGrad(ctx, c);
        for (let i = 0; i < n; i++) {
            const k = KIND[i];
            if (k === 'floor' || k === 'pit' || k === 'weight') continue;
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            if (game && !inCull(game, a + sl.ox, y, b - a, 80)) continue;
            ctx.save();
            ctx.translate(a + sl.ox, y + sl.oy + DECK_T - 2);
            ctx.scale(b - a, 34);
            ctx.fillRect(0, 0, 1, 1);
            ctx.restore();
        }
        for (let i = 0; i < n; i++) {
            const k = KIND[i];
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            const x0 = a + sl.ox,
                x1 = b + sl.ox,
                yy = y + sl.oy;
            if (k === 'floor') continue;
            if (game && !inCull(game, x0 - 4, yy - 4, x1 - x0 + 8, (k === 'weight' ? 180 : DECK_T) + 8)) continue;
            if (k === 'pit') {
                drawDeck(ctx, x0, x1, yy, DECK_T);
                continue;
            }
            if (k === 'weight' && !img('stair')) {
                ctx.fillStyle = '#26282c';
                ctx.fillRect(x0 + 10, yy, x1 - x0 - 20, FLOOR - yy);
            }
            drawDeck(ctx, x0, x1, yy, DECK_T);
        }


        if (players && tier < 2) {
            ctx.globalCompositeOperation = 'lighter';
            const ddx = DIAL_X + ppx;
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                const d = Math.hypot(p.x - ddx, p.y - DIAL_Y);
                if (d > DIAL_R * 1.05) continue;
                const r = p.radius || 54;
                ctx.globalAlpha = 0.55 * (1 - d / (DIAL_R * 1.05));
                blob(ctx, colGlow(ctx, c, GOLD), p.x, p.y, r * 1.9, r * 1.9);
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
            const nd = tier === 0 ? DUST.length : 80 * 5;
            ctx.fillStyle = 'rgba(255,214,150,1)';
            ctx.beginPath();
            for (let q = 0; q < nd; q += 5) {
                const x = DUST[q] + Math.sin(t * 0.13 + q) * 60;
                const y = DUST[q + 1] - fract(DUST[q + 2] + t * DUST[q + 3] / 1600) * 300 + 150;
                if (game && !inCull(game, x - 4, y - 4, 8, 8)) continue;
                const d = Math.hypot(x - DIAL_X, y - DIAL_Y) / (DIAL_R * 1.8);
                if (d > 1) continue;
                const s = DUST[q + 4] * (0.6 + 0.4 * Math.sin(t * 1.3 + q));
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.globalAlpha = 0.5;
            ctx.fill();
        }
        for (const L of LIGHTS) {
            if (L.id < 0) continue;
            if (game && !inCull(game, L.x - 120, L.y - 120, 240, 240)) continue;
            ctx.globalAlpha = 0.4 * flame(t, L.id);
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
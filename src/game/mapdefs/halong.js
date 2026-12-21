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

let _seed = 0x4A1086 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200,
    RAFT = 2020;

const PAL = {
    accent: '#ffb25a',
    slab: '#a8743f',
    slabShade: '#3a2414',
    sky: '#1e1f42',
    water: '#0c1430',
    waterDeep: '#03060f',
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
}, 'lagoon');
pair({
    x: 0,
    y: RAFT,
    w: 720,
    h: 180
}, 'raft');
pair({
    x: 0,
    y: 1840,
    w: 520,
    h: 24
}, 'eave');
pair({
    x: 120,
    y: 1660,
    w: 230,
    h: 30
}, 'roof');
pair({
    x: 960,
    y: RAFT,
    w: 440,
    h: 180
}, 'raft');
pair({
    x: 960,
    y: 1840,
    w: 120,
    h: 180
}, 'baskets');
pair({
    x: 1140,
    y: 1660,
    w: 220,
    h: 30
}, 'hut');
pair({
    x: 1420,
    y: 1480,
    w: 220,
    h: 24
}, 'boom');
pair({
    x: 1660,
    y: 1300,
    w: 160,
    h: 24
}, 'lookout');
single({
    x: 1620,
    y: RAFT,
    w: 1160,
    h: 180
}, 'raft');
single({
    x: 1890,
    y: 1840,
    w: 620,
    h: 24
}, 'eave');
single({
    x: 2010,
    y: 1660,
    w: 380,
    h: 30
}, 'roof');
single({
    x: 2100,
    y: 1480,
    w: 200,
    h: 30
}, 'ridge');





const SPR = {
    home: [-107.5, 1620.5, 702, 403.5],
    net: [919.5, 1235.2, 968.3, 964.8],
    temple: [1656, 1380.5, 1088, 643.5],
};
const IMGS = {};
for (const k of ['plate', 'refl', 'deck', 'raft', 'lantern0', 'lantern1', 'lantern2', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/halong-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const iw = (im) => im.naturalWidth || im.width;
const ih = (im) => im.naturalHeight || im.height;


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1714 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;
const MOON_X = PLATE_X + 0.503 * PLATE_W,
    MOON_Y = PLATE_Y + 0.266 * PLATE_H;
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
    light(W - x, y, r, c, k, id < 0 ? -1 : id + 10);
}
const WARM = [255, 182, 100],
    GOLD = [255, 204, 128],
    RED = [255, 96, 64],
    CYAN = [70, 215, 255],
    MOONC = [190, 205, 255];
lightPair(330, 1912, 230, WARM, 0.55, 0);
lightPair(404, 1892, 200, RED, 0.6, 1);
lightPair(240, 1744, 200, WARM, 0.5, 2);
lightPair(1303, 1588, 260, GOLD, 0.7, 3);
lightPair(1704, 1272, 280, GOLD, 0.75, 4);
lightPair(1986, 1880, 220, RED, 0.6, 5);
lightPair(2120, 1744, 180, WARM, 0.45, 6);
light(MID, 1960, 300, GOLD, 0.8, 9);


const STRINGS = [];

function string2(x0, y0, x1, y1, sag, n) {
    STRINGS.push([x0, y0, x1, y1, sag, n]);
    STRINGS.push([W - x0, y0, W - x1, y1, sag, n]);
}
string2(-60, 1600, 1296, 1566, 110, 9);
string2(1826, 1296, 2118, 1396, 46, 2);

const FAR = [];
for (let q = 0; q < 16; q++) FAR.push(-100 + q * 140 + (q > 7 ? 1500 : 0));


const GLINTS = [];
for (let q = 0; q < 110; q++) GLINTS.push(rr(-200, W + 200), FLOOR + 8 + rr(0, 1) ** 1.4 * 280, rnd(), rr(1.6, 4.2));

const GLIT = [];
for (let q = 0; q < 140; q++) GLIT.push(rnd() * 2 - 1, rnd() ** 1.3, rnd(), rr(0.6, 1.8));

const LOTUS = [];
for (let q = 0; q < 7; q++) LOTUS.push(rr(0, W), FLOOR + 30 + rr(0, 1) ** 1.2 * 230, rr(6, 14) * (q & 1 ? 1 : -1), rnd() * TAU);

const MIST = [];
for (let q = 0; q < 9; q++) MIST.push(rr(1500, 2150), rr(400, 900), rr(40, 90), rr(5, 14) * (q & 1 ? 1 : -1), rnd() * 6000);

const STARS = [];
for (let q = 0; q < 70; q++) STARS.push(rr(-400, W + 400), rr(-300, 900), rnd(), rr(1.2, 2.6));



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

function waterGrad(ctx, c) {
    return grad(ctx, c, 'water', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#1a2448');
        lg.addColorStop(0.25, PAL.water);
        lg.addColorStop(1, PAL.waterDeep);
        return lg;
    });
}

function depthFade(ctx, c) {
    return grad(ctx, c, 'dfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(3,6,16,0)');
        lg.addColorStop(0.55, 'rgba(3,6,16,0.28)');
        lg.addColorStop(1, 'rgba(3,6,16,0.6)');
        return lg;
    });
}

function plateFoot(ctx, c) {
    return grad(ctx, c, 'pfoot', (g) => {
        const lg = g.createLinearGradient(0, FLOOR - 420, 0, FLOOR);
        lg.addColorStop(0, 'rgba(40,48,86,0)');
        lg.addColorStop(1, 'rgba(40,48,86,0.38)');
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
        rg.addColorStop(0, 'rgba(2,3,12,0)');
        rg.addColorStop(1, 'rgba(2,3,12,0.42)');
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

function drawTemple(ctx, game) {
    const im = img('temple');
    if (!im) return false;
    const [x, y, w, h] = SPR.temple;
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

function drawRaftSide(ctx, x0, x1) {
    const im = img('raft');
    const y = RAFT + DECK_T - 6,
        h = FLOOR + 4 - y;
    if (im) tileRun(ctx, im, h * iw(im) / ih(im), x0, x1, y, h, x0 * 0.37);
    else {
        ctx.fillStyle = '#1d3d78';
        ctx.fillRect(x0, y, x1 - x0, h);
    }
}

function drawDeck(ctx, x0, x1, y, t) {
    const im = img('deck');
    if (im) tileRun(ctx, im, t * iw(im) / ih(im), x0, x1, y, t, y * 0.73);
    else {
        ctx.fillStyle = PAL.slab;
        ctx.fillRect(x0, y, x1 - x0, t);
    }
    ctx.fillStyle = 'rgba(28,14,6,0.9)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, t + 2);
    ctx.fillRect(x1, y, 2, t + 2);
    ctx.fillRect(x0 - 2, y + t, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(255,228,176,0.85)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(200,214,255,0.25)';
    ctx.fillRect(x0 + 1, y + 3, x1 - x0 - 2, 1);
}




const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['home', 'net', 'temple', 'deck', 'raft'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');

        g.setTransform(MIR_S, 0, 0, -MIR_S, -MIR_X * MIR_S, FLOOR * MIR_S);
        drawPair(g, null, 'net');
        drawPair(g, null, 'home');
        drawTemple(g, null);
        for (let i = 1; i < SLABS.length; i++) {
            if (KIND[i] !== 'raft') continue;
            const [a, b] = TOPS[i];
            drawRaftSide(g, a, b);
            drawDeck(g, a, b, RAFT, DECK_T);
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
    lg.addColorStop(0, 'rgba(3,6,16,0)');
    lg.addColorStop(0.55, 'rgba(3,6,16,0.28)');
    lg.addColorStop(1, 'rgba(3,6,16,0.6)');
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
        lg.addColorStop(0, '#1a2448');
        lg.addColorStop(0.25, PAL.water);
        lg.addColorStop(1, PAL.waterDeep);
        g.fillStyle = lg;
        g.fillRect(0, 0, cv.width, cv.height);
        g.globalAlpha = 0.92;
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
    while (k < R.length && t - R[k + 1] > 2.6) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 160) R.splice(0, R.length - 160);
}


function lantern(ctx, k, x, y, sway) {
    const im = img('lantern' + (k % 3));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.fillStyle = 'rgba(20,14,10,0.9)';
    ctx.fillRect(-0.8, 0, 1.6, 10);
    if (im) ctx.drawImage(im, -20, 9, 40, 40 * ih(im) / iw(im));
    else {
        ctx.fillStyle = k % 3 === 1 ? '#e8a530' : '#c8352a';
        ctx.beginPath();
        ctx.ellipse(0, 32, 19, 22, 0, 0, TAU);
        ctx.fill();
    }
    ctx.fillStyle = k % 3 === 1 ? 'rgba(230,170,40,0.9)' : 'rgba(200,40,30,0.9)';
    ctx.fillRect(-1.5, 66, 3, 16);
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


export default {
    name: N_('HA LONG'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 600,
            y: RAFT - 54 - 6
        },
        {
            x: W - 600,
            y: RAFT - 54 - 6
        },
    ],


    stims: [{
        x: 1510,
        y: FLOOR
    }, {
        x: W - 1510,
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
                if (Math.abs(x - MOON_X) < 260 && Math.abs(y - MOON_Y) < 260) continue;
                const k = 0.5 + 0.5 * Math.sin(t * (1.3 + STARS[q + 2] * 2) + STARS[q + 2] * 40);
                const s = STARS[q + 3] * (0.5 + 0.5 * k);
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.globalAlpha = 0.55;
            ctx.fill();
        }

        ctx.globalAlpha = 0.5 + 0.08 * Math.sin(t * 0.5);
        blob(ctx, colGlow(ctx, c, MOONC), MOON_X + px, MOON_Y + py, 520, 520);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        if (tier === 0) {
            ctx.globalAlpha = 0.5;
            for (let q = 0; q < MIST.length; q += 5) {
                const span = W + 2400;
                const x = -1200 + fract((MIST[q + 4] + t * MIST[q + 3]) / span) * span + px * 0.5;
                const y = MIST[q] + py;
                if (!inCull(game, x - MIST[q + 1], y - MIST[q + 2], MIST[q + 1] * 2, MIST[q + 2] * 2)) continue;
                blob(ctx, colGlow(ctx, c, [150, 165, 205]), x, y, MIST[q + 1], MIST[q + 2]);
            }
            ctx.globalAlpha = 1;
        }
        ctx.fillStyle = plateFoot(ctx, c);
        ctx.fillRect(-500, FLOOR - 420, W + 1000, 426);



        if (!drawPair(ctx, game, 'net')) {
            ctx.fillStyle = '#4c4a3c';
            for (const x of [1150, 1340, 1430, 1580, 1670, 1800]) {
                ctx.fillRect(x, 1300, 10, 900);
                ctx.fillRect(W - x - 10, 1300, 10, 900);
            }
        }
        if (!drawPair(ctx, game, 'home')) {
            ctx.fillStyle = '#3c6a78';
            ctx.fillRect(-100, 1864, 560, 156);
            ctx.fillRect(W - 460, 1864, 560, 156);
            ctx.fillRect(110, 1690, 250, 150);
            ctx.fillRect(W - 360, 1690, 250, 150);
        }
        if (!drawTemple(ctx, game)) {
            ctx.fillStyle = '#6e1e18';
            ctx.fillRect(1890, 1864, 620, 156);
            ctx.fillRect(2040, 1690, 320, 150);
            ctx.fillRect(2100, 1510, 200, 150);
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

            const refl = reflB;
            if (refl) {
                const rh = refl.height / STRIPS;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.2 + q * 0.7) * (1 + q * 0.3) + Math.sin(t * 2.7 + q * 1.9) * 0.9;
                    ctx.drawImage(refl, 0, q * rh, refl.width, rh, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
                ctx.globalAlpha = 1;
            }

            const mx = MOON_X + ppx;
            if (mx > x0 - 300 && mx < x1 + 300) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = 'rgba(220,228,255,1)';
                const NG = tier === 0 ? GLIT.length / 4 : tier === 1 ? 80 : 30;
                ctx.beginPath();
                for (let q = 0; q < NG * 4; q += 4) {
                    const d = GLIT[q + 1];
                    const on = fract(t / GLIT[q + 3] + GLIT[q + 2]);
                    if (on > 0.5) continue;
                    const y = FLOOR + 6 + d * (MIR_H - 20);
                    const x = mx + GLIT[q] * (40 + d * 150) + Math.sin(t * 1.5 + q) * 6;
                    const len = (6 + d * 22) * Math.sin(Math.PI * on * 2);
                    ctx.rect(x - len, y, len * 2, 1.4 + d * 1.6);
                }
                ctx.globalAlpha = 0.7;
                ctx.fill();
                ctx.globalAlpha = 0.28;
                blob(ctx, colGlow(ctx, c, MOONC), mx, FLOOR + 120, 170, 160);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const mh = mir.height / STRIPS;
                ctx.globalAlpha = 0.66;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.1 + q * 0.8) * (0.8 + q * 0.35) + Math.sin(t * 2.3 + q * 1.7) * 0.9;
                    ctx.drawImage(mir, 0, q * mh, mir.width, mh, MIR_X + wob, FLOOR + q * sh, MIR_W, sh + 0.6);
                }
                ctx.globalAlpha = 1;
            }
            if (!reflB) {
                ctx.fillStyle = depthFade(ctx, c);
                ctx.fillRect(x0, FLOOR, x1 - x0, H + 200 - FLOOR);
            }

            ctx.globalCompositeOperation = 'lighter';

            for (const L of LIGHTS) {
                if (L.x < x0 - 80 || L.x > x1 + 80) continue;
                const f = L.id >= 0 ? flame(t, L.id) : 1;
                const d = FLOOR - L.y;
                const len = Math.min(H - FLOOR, 110 + d * 0.5);
                const wob = Math.sin(t * 2.1 + L.x * 0.01) * 4;
                ctx.globalAlpha = Math.min(1, L.k * 1.1) * f;
                blob(ctx, colGlow(ctx, c, L.c), L.x + wob, FLOOR + len * 0.5, 22 + d * 0.02, len * 0.55);
                if (tier) continue;
                ctx.globalAlpha *= 0.8;
                blob(ctx, colGlow(ctx, c, L.c), L.x - wob, FLOOR + len * 0.45, 6 + d * 0.004, len * 0.48);
            }

            ctx.globalAlpha = 0.4;
            for (const fx of FAR) {
                const x = fx + ppx;
                if (x < x0 - 30 || x > x1 + 30) continue;
                blob(ctx, colGlow(ctx, c, WARM), x + Math.sin(t * 1.7 + fx) * 2, FLOOR + 60, 7, 60);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';


            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    const my = Math.min(H - 10, FLOOR + gap + r);
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;


                    const a = 0.9 * (1 - gap / 600);
                    const wob = Math.sin(t * 5 + p.x * 0.02) * 2;
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.globalAlpha = a;
                    blob(ctx, colGlow(ctx, c, col), p.x + wob, my, r * 0.55, r * 1.25);
                    ctx.globalCompositeOperation = 'source-over';
                }
                ctx.globalAlpha = 1;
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



            ctx.globalCompositeOperation = 'lighter';
            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 160 || gap < -6 || p.x < x0 - 200 || p.x > x1 + 200) continue;
                    ctx.globalAlpha = (0.75 + 0.25 * Math.sin(t * 6 + i)) * (1 - Math.max(0, gap) / 160);
                    blob(ctx, colGlow(ctx, c, CYAN), p.x, FLOOR + 10, r * 2.4, 26);
                }
            }
            if (bullets && bullets.length && tier < 2) {
                for (let i = 0; i < bullets.length && i < 60; i++) {
                    const b = bullets[i];
                    if (!b || b.dead) continue;
                    const gap = FLOOR - b.y;
                    if (gap < 0 || gap > 90 || b.x < x0 || b.x > x1) continue;
                    ctx.globalAlpha = 0.8 * (1 - gap / 90);
                    blob(ctx, colGlow(ctx, c, CYAN), b.x, FLOOR + 8, 70, 14);
                }
            }
            const R = c.rings;
            ctx.lineWidth = 2.2;
            ctx.strokeStyle = 'rgba(90,225,255,0.9)';
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 1];
                if (age < 0 || age > 2.6) continue;
                const k = age / 2.6,
                    big = R[q + 3];
                const rad = R[q + 2] * (0.35 + age * 1.5);
                const y = FLOOR + 8 + age * 4;
                ctx.globalAlpha = (1 - k) * (1 - k) * big;
                ctx.beginPath();
                ctx.ellipse(R[q], y, rad, rad * 0.16, 0, 0, TAU);
                if (age > 0.3) ctx.ellipse(R[q], y, rad * 0.6, rad * 0.6 * 0.16, 0, 0, TAU);
                ctx.stroke();
                ctx.globalAlpha *= 0.7;
                blob(ctx, colGlow(ctx, c, CYAN), R[q], y, rad * 1.1, rad * 0.24);

                if (big > 0.8 && age < 1.1 && tier < 2) {
                    ctx.fillStyle = 'rgba(150,240,255,1)';
                    ctx.beginPath();
                    for (let b = 0; b < 10; b++) {
                        const hb = hash(R[q] * 7 + R[q + 1] * 131 + b * 17);
                        const ang = Math.PI * (0.12 + 0.76 * hb);
                        const sp = 120 + 200 * hash(b * 31 + R[q + 1] * 7);
                        const x = R[q] + Math.cos(ang) * sp * age * (b % 2 ? 1 : -1);
                        const yy = FLOOR - Math.sin(ang) * sp * age + 420 * age * age;
                        if (yy > FLOOR + 4) continue;
                        const s = 2.4 * (1 - age);
                        ctx.moveTo(x + s, yy);
                        ctx.arc(x, yy, s, 0, TAU);
                    }
                    ctx.globalAlpha = 0.9 * (1 - age / 1.1);
                    ctx.fill();
                }
            }

            if (tier < 2) {
                ctx.fillStyle = 'rgba(110,230,255,1)';
                ctx.beginPath();
                for (let q = 0; q < GLINTS.length; q += 4) {
                    const x = GLINTS[q];
                    if (x < x0 || x > x1) continue;
                    const k = fract(t / GLINTS[q + 3] + GLINTS[q + 2]);
                    if (k > 0.3) continue;
                    const y = GLINTS[q + 1];
                    const s = Math.sin(Math.PI * k / 0.3) * (1 + (y - FLOOR) / 160);
                    ctx.moveTo(x + s * 1.6, y);
                    ctx.ellipse(x, y, s * 1.6, s * 0.6, 0, 0, TAU);
                }
                ctx.globalAlpha = 0.85;
                ctx.fill();

                for (let i = 1; i < n; i++) {
                    if (KIND[i] !== 'raft') continue;
                    const [a, b] = TOPS[i];
                    const sl = slideOf(map, i);
                    for (let x = a + 40; x < b; x += 110) {
                        const xx = x + sl.ox;
                        if (xx < x0 - 80 || xx > x1 + 80) continue;
                        const k = 0.5 + 0.5 * Math.sin(t * 1.6 - x * 0.013 + i);
                        ctx.globalAlpha = 0.18 + 0.5 * k * k;
                        blob(ctx, colGlow(ctx, c, CYAN), xx, FLOOR + 6, 70, 9);
                    }
                }
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';


            if (tier < 2) {
                for (let q = 0; q < LOTUS.length; q += 4) {
                    const span = W + 600;
                    const x = -300 + fract((LOTUS[q] + t * LOTUS[q + 2]) / span) * span;
                    if (x < x0 - 40 || x > x1 + 40) continue;
                    const y = LOTUS[q + 1] + Math.sin(t * 0.9 + LOTUS[q + 3]) * 1.5;
                    const s = 0.6 + (y - FLOOR) / 300 * 0.6;
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.globalAlpha = 0.55 * flame(t, q);
                    blob(ctx, colGlow(ctx, c, GOLD), x, y - 6 * s, 60 * s, 34 * s);
                    blob(ctx, colGlow(ctx, c, GOLD), x, y + 40 * s, 10 * s, 50 * s);
                    ctx.globalCompositeOperation = 'source-over';
                    ctx.globalAlpha = 0.95;
                    ctx.fillStyle = '#e9a6b8';
                    ctx.beginPath();
                    ctx.ellipse(x, y, 20 * s, 6 * s, 0, 0, TAU);
                    ctx.fill();
                    ctx.fillStyle = '#f7d0da';
                    ctx.beginPath();
                    ctx.moveTo(x - 14 * s, y - 1);
                    ctx.lineTo(x - 7 * s, y - 13 * s);
                    ctx.lineTo(x - 2 * s, y - 2);
                    ctx.moveTo(x + 14 * s, y - 1);
                    ctx.lineTo(x + 7 * s, y - 13 * s);
                    ctx.lineTo(x + 2 * s, y - 2);
                    ctx.moveTo(x - 5 * s, y - 2);
                    ctx.lineTo(x, y - 16 * s);
                    ctx.lineTo(x + 5 * s, y - 2);
                    ctx.fill();
                    ctx.fillStyle = '#fff1c8';
                    ctx.fillRect(x - 1.5 * s, y - 9 * s, 3 * s, 4 * s);
                }
                ctx.globalAlpha = 1;
            }
            ctx.restore();

            ctx.fillStyle = 'rgba(190,205,255,0.22)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }



        ctx.fillStyle = shadowGrad(ctx, c);
        for (let i = 1; i < n; i++) {
            if (KIND[i] === 'raft') continue;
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
            if (!inCull(game, x0 - 4, yy - 4, x1 - x0 + 8, KIND[i] === 'raft' ? FLOOR - yy + 8 : DECK_T + 8)) continue;
            if (KIND[i] === 'raft') drawRaftSide(ctx, x0, x1);
            drawDeck(ctx, x0, x1, yy, DECK_T);

            if (KIND[i] === 'eave' && SIDE[i] !== 2) {
                const px = SIDE[i] === 0 ? x1 - 16 : x0 + 4;
                ctx.fillStyle = '#2b1a10';
                ctx.fillRect(px, yy + DECK_T, 12, RAFT - yy - DECK_T);
                ctx.fillStyle = 'rgba(255,214,160,0.18)';
                ctx.fillRect(px + (SIDE[i] === 0 ? 0 : 9), yy + DECK_T, 3, RAFT - yy - DECK_T);
            }
        }


        ctx.strokeStyle = 'rgba(16,12,10,0.85)';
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
                    const y = y0 + 38;
                    if (!inCull(game, x - 60, y - 60, 120, 120)) continue;
                    ctx.globalAlpha = 0.5 * flame(t, k + s[0]);
                    blob(ctx, colGlow(ctx, c, (k + (s[0] > MID ? 1 : 0)) % 3 === 1 ? GOLD : RED), x, y, 60, 60);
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
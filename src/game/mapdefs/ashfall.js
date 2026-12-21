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

let _seed = 0xA5F411 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ff8a3a',
    slab: '#3a3740',
    slabShade: '#141016',
    sky: '#251b30',
    glass: '#0b080d',
    glassDeep: '#020103',
    edge: 'rgba(255,170,120,0.10)',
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
}, 'field');
pair({
    x: 540,
    y: 1660,
    w: 200,
    h: 30
}, 'shelf');
pair({
    x: 380,
    y: 2020,
    w: 260,
    h: 180
}, 'col');
pair({
    x: 640,
    y: 1840,
    w: 280,
    h: 360
}, 'col');
pair({
    x: 920,
    y: 2020,
    w: 260,
    h: 180
}, 'col');
pair({
    x: 1360,
    y: 2020,
    w: 260,
    h: 180
}, 'col');
pair({
    x: 1620,
    y: 1840,
    w: 200,
    h: 360
}, 'col');
single({
    x: 1820,
    y: 2020,
    w: 760,
    h: 180
}, 'col');
single({
    x: 1980,
    y: 1840,
    w: 440,
    h: 180
}, 'col');
single({
    x: 2120,
    y: 1660,
    w: 160,
    h: 180
}, 'col');
pair({
    x: 1440,
    y: 1660,
    w: 240,
    h: 30
}, 'shelf');
pair({
    x: 1300,
    y: 1480,
    w: 200,
    h: 30
}, 'shelf');




const IMGS = {};
for (const k of ['plate', 'refl', 'glow', 'bolts', 'face', 'cap', 'shelf0', 'shelf1', 'shelf2']) IMGS[k] = `assets/maps/ashfall-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const iw = (im) => im.naturalWidth || im.width;
const ih = (im) => im.naturalHeight || im.height;


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1718 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;
const FOUNT_X = PLATE_X + 0.4995 * PLATE_W,
    FOUNT_Y = PLATE_Y + 0.415 * PLATE_H;

const BOLT = [0.3781, 0.0308, 0.2945, 0.4627];
const MIR_H = 300;

const CAP_T = 30;
const FACE_H = 540;




const SHADE = [4, 2, 6];
const LAVA = [255, 120, 40],
    HOT = [255, 210, 120],
    VIOLET = [170, 140, 255],
    STEAM = [150, 140, 160];
const LIGHTS = [];

function light(x, y, r, c, k, id) {
    LIGHTS.push({
        x,
        y,
        r,
        c,
        k,
        id
    });
}

function lightPair(x, y, r, c, k, id) {
    light(x, y, r, c, k, id);
    light(W - x, y, r, c, k, id + 10);
}

lightPair(1270, FLOOR, 260, LAVA, 0.7, 0);
lightPair(190, FLOOR, 200, LAVA, 0.45, 1);
light(MID, 1700, 200, LAVA, 0.6, 9);



const CRACKS = [];

function crack(x, y, n, ang, w, depth) {
    const pts = [w, x, y];
    let cx = x,
        cy = y,
        a = ang;
    for (let k = 0; k < n; k++) {
        a += rr(-0.9, 0.9);
        const step = rr(14, 40) * (1 + (cy - FLOOR) / 160);
        const flat = 0.22 + (cy - FLOOR) / MIR_H * 0.3;
        cx += Math.cos(a) * step;
        cy += Math.sin(a) * step * flat;
        cy = Math.max(FLOOR + 4, Math.min(FLOOR + MIR_H - 6, cy));
        pts.push(cx, cy);
        if (depth < 2 && rnd() < 0.18) crack(cx, cy, 2 + ((rnd() * 4) | 0), a + (rnd() < 0.5 ? 1 : -1) * rr(0.6, 1.3), w * 0.6, depth + 1);
    }
    CRACKS.push(pts);
}
for (let q = 0; q < 28; q++) {
    const x = rr(-150, W + 150),
        y = FLOOR + 8 + rr(0, 1) ** 1.4 * 200;
    crack(x, y, 5 + ((rnd() * 7) | 0), rnd() < 0.5 ? 0 : Math.PI, rr(0.8, 1.4), 0);
}

const ASH = [];
for (let q = 0; q < 180; q++) ASH.push(rnd(), rr(40, 110), rr(-30, 30), rr(1.4, 3.2), rnd());
const EMB = [];
for (let q = 0; q < 70; q++) EMB.push(rr(-100, W + 100), rr(60, 160), rnd(), rr(1.2, 2.6));

const SPARK = [];
for (let q = 0; q < 40; q++) SPARK.push(rr(-1.25, 1.25), rr(120, 300), rnd(), rr(1.2, 2.4));

const STEAMS = [1270, W - 1270];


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
        rg.addColorStop(0, 'rgba(6,2,8,0)');
        rg.addColorStop(1, 'rgba(6,2,8,0.45)');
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

function breath(t, id) {
    const b = 0.82 + 0.1 * Math.sin(t * 0.9 + id * 2.1) + 0.06 * Math.sin(t * 2.3 + id * 4.7);
    const u = t * 0.25 + id * 0.37;
    if (hash(Math.floor(u) * 613 + id * 97) < 0.2) return b + 0.18 * Math.sin(Math.PI * fract(u));
    return b;
}



let LSIDE = 0;

function lightning(t) {
    const SLOT = 1.1;
    const k = Math.floor(t / SLOT);
    for (let j = k; j >= k - 1; j--) {
        const h = hash(j * 7919 + 13);
        if (h > 0.27) continue;
        const u = t - (j * SLOT + hash(j * 31 + 7) * 0.5);
        if (u < 0 || u > 0.7) continue;
        LSIDE = h < 0.1 ? 0 : h < 0.2 ? 1 : 2;
        if (u < 0.05) return 1;
        if (u < 0.1) return 0.25;
        if (u < 0.16) return 0.9;
        return (0.9 * (1 - (u - 0.16) / 0.54)) ** 2;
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



function tileRun(ctx, im, tile, x0, x1, y, h, phase, sy0f, sy1f) {
    const w0 = iw(im),
        h0 = ih(im);
    const sy = h0 * sy0f,
        sh = h0 * (sy1f - sy0f);
    let u = x0 - ((((x0 + phase) % tile) + tile) % tile);
    for (; u < x1; u += tile) {
        const a = Math.max(u, x0),
            b = Math.min(u + tile, x1);
        if (b <= a) continue;
        const f0 = (a - u) / tile,
            f1 = (b - u) / tile;
        ctx.drawImage(im, f0 * w0, sy, (f1 - f0) * w0, sh, a, y, b - a, h);
    }
}



function drawFace(ctx, c, x0, x1, y, bottom) {
    const im = img('face');
    const top = y + CAP_T - 4,
        h = bottom - top;
    if (h <= 0) return;
    if (im) {
        const tile = FACE_H * iw(im) / ih(im);


        const span = Math.min(1, h / FACE_H),
            a = Math.max(0, 0.42 - span * 0.5);
        tileRun(ctx, im, tile, x0, x1, top, h, x0 * 0.61 + y * 0.37, a, a + span);
    } else {
        ctx.fillStyle = PAL.slab;
        ctx.fillRect(x0, top, x1 - x0, h);
    }
    vFill(ctx, vGrad(ctx, c, 'fshade', [
        [0, 'rgba(8,5,12,0.72)'],
        [0.14, 'rgba(8,5,12,0.35)'],
        [1, 'rgba(8,5,12,0.05)']
    ]), x0, top, x1 - x0, Math.min(h, 260));
    ctx.fillStyle = 'rgba(150,160,230,0.13)';
    ctx.fillRect(x0, top, 7, h);
    ctx.fillStyle = 'rgba(6,3,8,0.9)';
    ctx.fillRect(x0 - 2, top, 2, h);
    ctx.fillRect(x1, top, 2, h);
}

function drawCap(ctx, x0, x1, y) {
    const im = img('cap');
    if (im) tileRun(ctx, im, CAP_T * iw(im) / ih(im) * 0.75, x0, x1, y, CAP_T, x0 * 0.53, 0, 1);
    else {
        ctx.fillStyle = '#4a4650';
        ctx.fillRect(x0, y, x1 - x0, CAP_T);
    }
    ctx.fillStyle = 'rgba(10,5,8,0.92)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, CAP_T + 2);
    ctx.fillRect(x1, y, 2, CAP_T + 2);
    ctx.fillRect(x0 - 2, y + CAP_T, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(255,184,120,0.9)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(190,180,255,0.22)';
    ctx.fillRect(x0 + 1, y + 3, x1 - x0 - 2, 1);
}

function drawShelf(ctx, i, x0, x1, y) {
    const im = img('shelf' + (i % 3));
    const w = x1 - x0 + 24;
    if (im) {
        const h = w * ih(im) / iw(im);
        if (SIDE[i] === 1) {
            ctx.save();
            ctx.translate(x1 + 12, y);
            ctx.scale(-1, 1);
            ctx.drawImage(im, 0, -4, w, h);
            ctx.restore();
        } else ctx.drawImage(im, x0 - 12, y - 4, w, h);
    }
    drawCap(ctx, x0, x1, y);
}




const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['face', 'cap'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, -MIR_X * MIR_S, FLOOR * MIR_S);
        for (const i of ORDER) {
            if (KIND[i] !== 'col') continue;
            const [a, b, y] = TOPS[i];
            const s = SLABS[i];
            drawFace(g, c, a, b, y, s.y + s.h);
            drawCap(g, a, b, y);
        }
        bakeFade(g, cv, 0.35, 0.75);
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
    lg.addColorStop(0, 'rgba(3,1,4,0.1)');
    lg.addColorStop(0.5, `rgba(3,1,4,${mid})`);
    lg.addColorStop(1, `rgba(3,1,4,${end})`);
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
        g.fillStyle = PAL.glass;
        g.fillRect(0, 0, cv.width, cv.height);
        g.globalAlpha = 0.95;
        g.drawImage(im, 0, 0, cv.width, cv.height);
        g.globalAlpha = 1;
        bakeFade(g, cv, 0.25, 0.6);
        c.refl = cv;
        return cv;
    } catch (e) {
        c.reflFail = true;
        return null;
    }
}


function crackCanvas(c) {
    if (c.cr) return c.cr;
    if (c.crFail || typeof document === 'undefined') return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, MIR_S, -MIR_X * MIR_S, -FLOOR * MIR_S);
        g.lineCap = 'round';
        g.lineJoin = 'round';
        for (const [w, col] of [
                [12, 'rgba(255,80,20,0.16)'],
                [5, 'rgba(255,120,40,0.45)'],
                [1.8, 'rgba(255,214,140,0.9)']
            ]) {
            g.strokeStyle = col;
            for (const p of CRACKS) {
                g.lineWidth = w * p[0];
                g.beginPath();
                for (let k = 1; k < p.length; k += 2) {
                    if (k > 1) g.lineTo(p[k], p[k + 1]);
                    else g.moveTo(p[k], p[k + 1]);
                }
                g.stroke();
            }
        }

        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'destination-out';
        const lg = g.createLinearGradient(0, 0, 0, cv.height);
        lg.addColorStop(0, 'rgba(0,0,0,0)');
        lg.addColorStop(1, 'rgba(0,0,0,0.7)');
        g.fillStyle = lg;
        g.fillRect(0, 0, cv.width, cv.height);
        g.globalCompositeOperation = 'source-over';
        c.cr = cv;
        return cv;
    } catch (e) {
        c.crFail = true;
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
            } else if (on === FLOOR && Math.abs(p.x - f.x) > 0.8 && t - f.last > 0.22) {
                R.push(p.x, on, t, 0.4);
                f.last = t;
            }
        }
        f.air = on < 0;
        f.x = p.x;
    }
    let k = 0;
    while (k < R.length && t - R[k + 2] > 1.6) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 160) R.splice(0, R.length - 160);
}

function drawBolts(ctx, bolts, bx, by, bw, bh) {
    const w0 = iw(bolts),
        h0 = ih(bolts);
    if (LSIDE !== 1) ctx.drawImage(bolts, 0, 0, w0 * 0.45, h0, bx, by, bw * 0.45, bh);
    if (LSIDE !== 0) ctx.drawImage(bolts, w0 * 0.45, 0, w0 * 0.55, h0, bx + bw * 0.45, by, bw * 0.55, bh);
}


export default {
    name: N_('ASHFALL'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 840,
            y: 1840 - 54 - 6
        },
        {
            x: W - 840,
            y: 1840 - 54 - 6
        },
    ],

    stims: [{
        x: 1270,
        y: FLOOR
    }, {
        x: W - 1270,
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
            ctx.fillStyle = '#1c1418';
            ctx.beginPath();
            ctx.moveTo(MID - 2600, FLOOR);
            ctx.lineTo(MID - 110, 900);
            ctx.lineTo(MID + 110, 900);
            ctx.lineTo(MID + 2600, FLOOR);
            ctx.fill();
        }

        ctx.globalCompositeOperation = 'lighter';

        const glow = img('glow');
        if (glow && tier < 2) {
            ctx.globalAlpha = 0.3 * breath(t, 3);
            ctx.drawImage(glow, X0, Y0, PLATE_W, PLATE_H);
        }
        ctx.globalAlpha = 0.45 + 0.12 * Math.sin(t * 3.1) + 0.06 * Math.sin(t * 7.3);
        blob(ctx, colGlow(ctx, c, HOT), FOUNT_X + px, FOUNT_Y + py, 260, 300);

        if (tier < 2) {
            ctx.fillStyle = 'rgba(255,190,90,1)';
            ctx.beginPath();
            for (let q = 0; q < SPARK.length; q += 4) {
                const u = fract(t / SPARK[q + 3] + SPARK[q + 2]);
                const a = SPARK[q],
                    sp = SPARK[q + 1];
                const x = FOUNT_X + px + Math.sin(a) * sp * u * 1.2;
                const y = FOUNT_Y + 40 + py - Math.cos(a) * sp * 2.2 * u + 520 * u * u;
                const s = 3.2 * (1 - u);
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.globalAlpha = 0.85;
            ctx.fill();
        }

        const L = lightning(t);
        if (L > 0.01) {
            const bolts = img('bolts');
            const bx = X0 + BOLT[0] * PLATE_W,
                by = Y0 + BOLT[1] * PLATE_H,
                bw = BOLT[2] * PLATE_W,
                bh = BOLT[3] * PLATE_H;
            if (bolts) {
                ctx.globalAlpha = Math.min(1, L * 1.2);
                drawBolts(ctx, bolts, bx, by, bw, bh);
            }

            ctx.globalAlpha = L * 0.55;
            const cx = LSIDE === 0 ? bx + bw * 0.25 : LSIDE === 1 ? bx + bw * 0.72 : bx + bw * 0.5;
            blob(ctx, colGlow(ctx, c, VIOLET), cx, by + bh * 0.4, bw * (LSIDE === 2 ? 0.8 : 0.5), bh * 0.6);
        }

        for (const Lt of LIGHTS) {
            if (!inCull(game, Lt.x - Lt.r, Lt.y - Lt.r, Lt.r * 2, Lt.r * 2)) continue;
            ctx.globalAlpha = Lt.k * breath(t, Lt.id);
            blob(ctx, colGlow(ctx, c, Lt.c), Lt.x, Lt.y - Lt.r * 0.25, Lt.r * 0.8, Lt.r * 0.6);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        if (tier < 2) {
            for (let s = 0; s < STEAMS.length; s++) {
                const sx = STEAMS[s];
                if (!inCull(game, sx - 300, FLOOR - 900, 600, 900)) continue;
                for (let k = 0; k < 6; k++) {
                    const u = fract(t * 0.12 + k / 6 + s * 0.37);
                    const y = FLOOR - 20 - u * 820;
                    const x = sx + Math.sin(t * 0.7 + k * 1.9) * 30 + u * u * 120 * (s ? -1 : 1);
                    ctx.globalAlpha = 0.34 * Math.sin(Math.PI * u) * (1 - u * 0.4);
                    blob(ctx, colGlow(ctx, c, STEAM), x, y, 70 + u * 220, 50 + u * 160);
                }
            }
            ctx.globalAlpha = 1;
        }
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


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        const reflB = reflCanvas(c);
        if (!reflB) {
            ctx.fillStyle = PAL.glass;
            ctx.fillRect(-500 + sox, FLOOR, W + 1000, H + 300 - FLOOR);
        } else if (!(game && game.cull && game.cull.on) || game.cull.y1 > FLOOR + MIR_H) {
            ctx.fillStyle = PAL.glassDeep;
            ctx.fillRect(-500 + sox, FLOOR + MIR_H - 2, W + 1000, H + 300 - FLOOR - MIR_H);
        }
        trackFeet(c, game, t);
        if (v.y1 > FLOOR) {
            const x0 = Math.max(-300, v.x0),
                x1 = Math.min(W + 300, v.x1);
            const ppx = (camX - MID) * 0.1;
            const STRIPS = tier === 0 ? 14 : tier === 1 ? 8 : 4;
            const sh = MIR_H / STRIPS;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H + 200 - FLOOR);
            ctx.clip();

            if (reflB) {
                const rh = reflB.height / STRIPS;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 2.2 + q * 1.3) * (0.5 + q * 0.18);
                    ctx.drawImage(reflB, 0, q * rh, reflB.width, rh, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }
            ctx.globalCompositeOperation = 'lighter';

            const fx = FOUNT_X + ppx;
            if (fx > x0 - 400 && fx < x1 + 400) {
                ctx.globalAlpha = 0.34 + 0.08 * Math.sin(t * 3.1);
                blob(ctx, colGlow(ctx, c, LAVA), fx, FLOOR + 110, 200, 150);
            }
            if (L > 0.01) {
                const bolts = img('bolts');
                if (bolts && tier < 2) {
                    ctx.globalAlpha = L * 0.45;
                    ctx.save();
                    ctx.translate(0, FLOOR + 6);
                    ctx.scale(1, -0.22);

                    const bh = BOLT[3] * PLATE_H,
                        top = FLOOR - (PLATE_Y + BOLT[1] * PLATE_H);
                    drawBolts(ctx, bolts, PLATE_X + ppx + BOLT[0] * PLATE_W, -top, BOLT[2] * PLATE_W, bh);
                    ctx.restore();
                }
                ctx.globalAlpha = L * 0.3;
                blob(ctx, colGlow(ctx, c, VIOLET), MID + ppx, FLOOR + 40, 1400, 120);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const mh = mir.height / STRIPS;
                ctx.globalAlpha = 0.62;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 2.0 + q * 0.9) * (0.4 + q * 0.15);
                    ctx.drawImage(mir, 0, q * mh, mir.width, mh, MIR_X + wob, FLOOR + q * sh, MIR_W, sh + 0.6);
                }
                ctx.globalAlpha = 1;
            }

            ctx.globalCompositeOperation = 'lighter';

            const cr = crackCanvas(c);
            if (cr) {
                ctx.globalAlpha = Math.min(1, 0.2 + 0.4 * breath(t, 5));
                ctx.drawImage(cr, MIR_X, FLOOR, MIR_W, MIR_H);
            }

            for (const Lt of LIGHTS) {
                if (Lt.y !== FLOOR || Lt.x < x0 - 300 || Lt.x > x1 + 300) continue;
                ctx.globalAlpha = Lt.k * breath(t, Lt.id);
                blob(ctx, colGlow(ctx, c, Lt.c), Lt.x, FLOOR + 30, Lt.r * 0.9, 50);
            }

            if (MID > x0 - 200 && MID < x1 + 200) {
                ctx.globalAlpha = 0.5 * breath(t, 9);
                blob(ctx, colGlow(ctx, c, HOT), MID, FLOOR + 140, 46, 150);
            }


            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    ctx.globalAlpha = 0.9 * (1 - gap / 600);
                    blob(ctx, colGlow(ctx, c, p.index === 1 ? TEAM_BLUE : TEAM_ORANGE), p.x, Math.min(H - 10, FLOOR + gap + r), r * 0.55, r * 1.25);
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
            ctx.restore();

            ctx.fillStyle = 'rgba(255,150,90,0.22)';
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
            const col = KIND[i] === 'col';
            const bottom = col ? s.y + s.h + sl.oy : yy + CAP_T;
            if (!inCull(game, x0 - 30, yy - 10, x1 - x0 + 60, (col ? bottom - yy : 160) + 20)) continue;
            if (col) {
                drawFace(ctx, c, x0, x1, yy, bottom);
                drawCap(ctx, x0, x1, yy);
            } else {

                blob(ctx, colGlow(ctx, c, SHADE), (x0 + x1) / 2, yy + CAP_T + 64, (x1 - x0) * 0.62, 56);
                drawShelf(ctx, i, x0, x1, yy);
            }
        }

        ctx.globalCompositeOperation = 'lighter';
        const foot = vGrad(ctx, c, 'foot', [
            [0, 'rgba(255,90,30,0)'],
            [1, 'rgba(255,110,40,0.26)']
        ]);
        for (const i of ORDER) {
            if (KIND[i] !== 'col' || i >= n) continue;
            const s = SLABS[i];
            if (s.y + s.h !== FLOOR) continue;
            const sl = slideOf(map, i);
            if (!inCull(game, s.x + sl.ox, FLOOR - 110, s.w, 110)) continue;
            ctx.globalAlpha = 0.6 * breath(t, i);
            vFill(ctx, foot, s.x + sl.ox, FLOOR - 110, s.w, 110);
        }
        if (inCull(game, MID - 200, 1500, 400, 300)) {
            const sl = slideOf(map, 15);
            ctx.globalAlpha = 0.65 * breath(t, 9);
            blob(ctx, colGlow(ctx, c, HOT), MID + sl.ox, 1660, 120, 70);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        const R = c.rings;
        if (R.length) {
            ctx.globalCompositeOperation = 'lighter';
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 2];
                if (age < 0 || age > 1.6) continue;
                const k = age / 1.6,
                    big = R[q + 3];
                const x = R[q],
                    y = R[q + 1];
                ctx.globalAlpha = (1 - k) * (1 - k) * big;
                blob(ctx, colGlow(ctx, c, LAVA), x, y + 4, 90 * (0.5 + age * 1.2) * (0.5 + big * 0.5), 16);
                if (big > 0.8 && age < 1 && tier < 2) {
                    ctx.fillStyle = 'rgba(255,190,100,1)';
                    ctx.beginPath();
                    for (let b = 0; b < 12; b++) {
                        const hb = hash(x * 7 + R[q + 2] * 131 + b * 17);
                        const ang = Math.PI * (0.15 + 0.7 * hb);
                        const sp = 140 + 220 * hash(b * 31 + R[q + 2] * 7);
                        const ex = x + Math.cos(ang) * sp * age * (b % 2 ? 1 : -1);
                        const ey = y - Math.sin(ang) * sp * age + 460 * age * age;
                        if (ey > y + 4) continue;
                        const s = 2.6 * (1 - age);
                        ctx.moveTo(ex + s, ey);
                        ctx.arc(ex, ey, s, 0, TAU);
                    }
                    ctx.globalAlpha = 0.95 * (1 - age);
                    ctx.fill();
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
        const NA = tier === 0 ? 180 : tier === 1 ? 90 : 0;
        if (NA) {

            const span = H + 400;
            ctx.fillStyle = 'rgba(150,140,150,1)';
            ctx.globalAlpha = 0.5;
            ctx.beginPath();
            for (let q = 0; q < NA * 5; q += 5) {
                const y = -200 + fract(ASH[q] * 7.3 + t * ASH[q + 1] / span) * span;
                const x = -200 + fract(ASH[q] + (Math.sin(t * 0.6 + q) * 30 + ASH[q + 2] * t) / (W + 400)) * (W + 400);
                if (x < v.x0 - 10 || x > v.x1 + 10 || y < v.y0 - 10 || y > v.y1 + 10) continue;
                const s = ASH[q + 3];
                ctx.moveTo(x + s, y);
                ctx.ellipse(x, y, s, s * 0.7, 0, 0, TAU);
            }
            ctx.fill();

            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(255,150,60,1)';
            ctx.beginPath();
            const NE = tier === 0 ? EMB.length : EMB.length / 2;
            for (let q = 0; q < NE; q += 4) {
                const u = fract(t * EMB[q + 1] / 1400 + EMB[q + 2]);
                const y = FLOOR - u * 1400;
                const x = EMB[q] + Math.sin(t * 1.3 + q) * 26 * u;
                if (x < v.x0 - 10 || x > v.x1 + 10 || y < v.y0 - 10 || y > v.y1 + 10) continue;
                const s = EMB[q + 3] * (1 - u * 0.7);
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.globalAlpha = 0.8;
            ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
        }

        const L = lightning(t);
        if (L > 0.02 && tier < 2) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = L * 0.07;
            ctx.fillStyle = 'rgba(170,150,255,1)';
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
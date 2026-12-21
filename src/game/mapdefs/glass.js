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

let _seed = 0x61A55 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ffe7a0',
    slab: '#c9b48e',
    slabShade: '#5d5140',
    sky: '#8f948c',
    water: '#2c5850',
    waterDeep: '#0c1c19',
    lip: 'rgba(255,248,225,0.7)',
    edge: 'rgba(255,240,190,0.10)',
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
    x: 300,
    y: FLOOR,
    w: W - 600,
    h: 300
}, 'pond');
pair({
    x: 140,
    y: 2020,
    w: 160,
    h: 480
}, 'steps');
pair({
    x: 300,
    y: 1840,
    w: 420,
    h: 360
}, 'terrace');
pair({
    x: 820,
    y: 2020,
    w: 280,
    h: 180
}, 'trough');
pair({
    x: 780,
    y: 1660,
    w: 260,
    h: 24
}, 'gallery');
pair({
    x: 360,
    y: 1480,
    w: 240,
    h: 30
}, 'balcony');
pair({
    x: 1080,
    y: 1480,
    w: 260,
    h: 24
}, 'gallery');
pair({
    x: 600,
    y: 1300,
    w: 240,
    h: 30
}, 'lookout');
single({
    x: 1720,
    y: 2020,
    w: 960,
    h: 180
}, 'basin');
pair({
    x: 1790,
    y: 1840,
    w: 160,
    h: 22
}, 'tray');
single({
    x: 2035,
    y: 1660,
    w: 330,
    h: 24
}, 'bowl');
single({
    x: 2100,
    y: 1480,
    w: 200,
    h: 24
}, 'bowl');

const SPAWN_TOP = 1840;
const FOUNT = new Set(['basin', 'bowl']);






const SPR = {
    side: {
        r: [-200, 700, 1189.7, 1500]
    },
    gallery: {
        r: [740, 1480.1, 640, 722.9]
    },
    basin: {
        r: [1714.8, 1864.7, 968.8, 341.2]
    },
    bowls: {
        r: [2028.7, 1410.8, 342.6, 483.3]
    },
    terrace: {
        r: [300.4, 1840, 419.1, 365.9],
        at: [300, 1840]
    },
    trough: {
        r: [818.9, 1997.8, 282.2, 208.1],
        at: [820, 2020]
    },
    steps: {
        r: [130, 1996.7, 180, 503.3],
        at: [140, 2020]
    },
    balcony: {
        r: [355.3, 1473.6, 250, 145.6],
        at: [360, 1480]
    },
    lookout: {
        r: [588.5, 1298, 262.8, 907.8],
        at: [600, 1300]
    },
    tray: {
        r: [1789, 1744.2, 161.9, 125.9],
        at: [1790, 1840]
    },
};
const IMGS = {};
for (const k of ['plate', 'refl', 'bloom', 'caustic', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/glass-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const SPRITE_KIND = {
    steps: 'steps',
    terrace: 'terrace',
    trough: 'trough',
    balcony: 'balcony',
    lookout: 'lookout',
    tray: 'tray'
};
const PLACE = SLABS.map((s, i) => {
    const k = SPRITE_KIND[KIND[i]];
    if (!k) return null;
    const {
        r,
        at
    } = SPR[k];
    const dx = r[0] - at[0],
        dy = r[1] - at[1];
    if (SIDE[i] === 1) {
        const lx = mirror(s).x + dx;
        return {
            k,
            x: W - (lx + r[2]),
            y: s.y + dy,
            w: r[2],
            h: r[3],
            flip: true
        };
    }
    return {
        k,
        x: s.x + dx,
        y: s.y + dy,
        w: r[2],
        h: r[3],
        flip: false
    };
});


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 0.51328;
const PLATE_Y = FLOOR + 4 - PLATE_H;






const SUN_S = 0.42;
const ROOF = -200;
const SHAFTS = [];
for (const [x, w, k] of [
        [-420, 170, 0.75],
        [120, 260, 1],
        [720, 110, 0.55],
        [1080, 200, 0.9],
        [1700, 300, 1],
        [2380, 140, 0.7],
        [2820, 230, 0.95],
        [3450, 150, 0.7]
    ]) {
    SHAFTS.push({
        x,
        w,
        k,
        ph: rnd() * TAU
    });
}

function inShaft(x, y) {
    const x0 = x - (y - ROOF) * SUN_S;
    let best = 0;
    for (const s of SHAFTS) {
        const u = (x0 - s.x) / s.w;
        if (u > 0 && u < 1) {
            const e = Math.sin(Math.PI * u) * s.k;
            if (e > best) best = e;
        }
    }
    return best;
}

function sunOf(t) {
    const u = t / 23,
        cyc = Math.floor(u),
        k = u - cyc;
    const cloud = hash(cyc * 41) < 0.45 ? Math.sin(Math.PI * Math.min(1, k * 1.6)) ** 2 : 0;
    return 1 - 0.55 * cloud;
}


const DUST = [];
for (let q = 0; q < 200; q++) DUST.push(rr(-200, W + 200), rr(300, FLOOR), rr(4, 14), rr(6, 22), rnd() * TAU, rr(1.2, 2.6));

const GLINTS = [];
for (let q = 0; q < 90; q++) GLINTS.push(rr(320, W - 320), FLOOR + 6 + rr(0, 1) ** 1.6 * 280, rnd(), rr(1.2, 3.2));

const FALLS = [
    [2042, 1668, 16],
    [2097, 1744, 24],
    [2303, 1744, 24],
    [2358, 1668, 16]
];
const FALL_FOOT = 1990;

const SPOUTS = [
    [510, FLOOR],
    [W - 510, FLOOR]
];

const CAUSTIC = [
    [300, 1990, 720, 2200],
    [W - 720, 1990, W - 300, 2200],
    [820, 2050, 1100, 2200],
    [W - 1100, 2050, W - 820, 2200],
    [140, 2050, 300, 2200],
    [W - 300, 2050, W - 140, 2200],
    [1740, 2060, 2660, 2200]
];


const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

function cache(map) {
    return once(map, () => ({
        ripples: [],
        feet: [],
        lbAt: -1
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
const SUN = [255, 236, 186],
    SUNW = [255, 250, 225];

function waterGrad(ctx, c) {
    return grad(ctx, c, 'water', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#3d6c60');
        lg.addColorStop(0.3, PAL.water);
        lg.addColorStop(1, PAL.waterDeep);
        return lg;
    });
}

function depthFade(ctx, c) {
    return grad(ctx, c, 'dfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(8,24,20,0)');
        lg.addColorStop(0.6, 'rgba(8,24,20,0.28)');
        lg.addColorStop(1, 'rgba(8,24,20,0.6)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1600, 900, MID, 1600, 3300);
        rg.addColorStop(0, 'rgba(12,22,14,0)');
        rg.addColorStop(1, 'rgba(12,22,14,0.34)');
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
        VIEW.x0 = 0;
        VIEW.y0 = 0;
        VIEW.x1 = W;
        VIEW.y1 = H;
    }
    return VIEW;
}
const tierOf = (game) => (game && game.q && game.q.tier) || 0;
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

function drawPair(ctx, k) {
    const im = img(k);
    if (!im) return false;
    const [x, y, w, h] = SPR[k].r;
    ctx.drawImage(im, x, y, w, h);
    blit(ctx, im, W - x - w, y, w, h, true);
    return true;
}

function drawOne(ctx, k) {
    const im = img(k);
    if (!im) return false;
    const [x, y, w, h] = SPR[k].r;
    ctx.drawImage(im, x, y, w, h);
    return true;
}


function sunlit(map, x, y) {
    const slabs = map.slabs;
    for (let i = 1; i < slabs.length; i++) {
        const s = slabs[i];
        if (s.y >= y) continue;
        const yb = Math.min(y, s.y + s.h);
        const xt = x - (y - s.y) * SUN_S,
            xb = x - (y - yb) * SUN_S;
        const sx = s.x + (s.ox || 0);
        if (xb >= sx && xt <= sx + s.w) return false;
    }
    return true;
}

function groundUnder(map, x, y) {
    const slabs = map.slabs;
    let best = FLOOR;
    for (let i = 1; i < slabs.length; i++) {
        const s = slabs[i],
            sx = s.x + (s.ox || 0);
        if (x >= sx && x <= sx + s.w && s.y >= y - 2 && s.y < best) best = s.y;
    }
    return best;
}





const LB_S = 1 / 8;
const LW = Math.ceil(W * LB_S),
    LH = Math.ceil(H * LB_S);

function lightBuffer(c, game, map, t, tier) {
    if (c.lbFail || typeof document === 'undefined') return null;
    if (!c.lb) {
        try {
            const cv = document.createElement('canvas');
            cv.width = LW;
            cv.height = LH;
            c.lb = cv;
            c.lbg = cv.getContext('2d');
        } catch (e) {
            c.lbFail = true;
            return null;
        }
    }

    const still = landed(map);
    const every = tier === 0 ? 0 : tier === 1 || !(still && c.lbStill) ? 1 / 30 : Infinity;
    if (c.lbAt >= 0 && t >= c.lbAt && t - c.lbAt <= every) return c.lb;
    c.lbAt = t;
    c.lbStill = still;
    const g = c.lbg;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, LW, LH);
    g.setTransform(LB_S, 0, 0, LB_S, 0, 0);
    const sun = sunOf(t);
    if (!c.lbGrad || c.lbGradCtx !== g) {
        const lg = g.createLinearGradient(0, ROOF, 0, FLOOR);
        lg.addColorStop(0, 'rgba(255,238,190,0.2)');
        lg.addColorStop(0.25, 'rgba(255,238,190,1)');
        lg.addColorStop(0.75, 'rgba(255,238,190,0.75)');
        lg.addColorStop(1, 'rgba(255,238,190,0.55)');
        c.lbGrad = lg;
        c.lbGradCtx = g;
    }
    g.fillStyle = c.lbGrad;
    const L = FLOOR + 300 - ROOF;
    for (const s of SHAFTS) {

        const f = (0.78 + 0.22 * Math.sin(t * 0.37 + s.ph)) * (0.86 + 0.14 * Math.sin(t * 1.3 + s.ph * 3) * Math.sin(t * 0.71 + s.ph));
        g.globalAlpha = Math.min(1, s.k * f * sun);
        g.beginPath();
        g.moveTo(s.x, ROOF);
        g.lineTo(s.x + s.w, ROOF);
        g.lineTo(s.x + s.w + L * SUN_S, ROOF + L);
        g.lineTo(s.x + L * SUN_S, ROOF + L);
        g.fill();
    }

    g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = 'rgba(0,0,0,0.9)';
    g.beginPath();
    const slabs = map.slabs;
    for (let i = 1; i < slabs.length; i++) {
        const s = slabs[i];
        const x = s.x + (s.ox || 0),
            y = s.y + (s.oy || 0);
        const d = FLOOR + 300 - y,
            tx = d * SUN_S;
        g.moveTo(x, y);
        g.lineTo(x + s.w, y);
        g.lineTo(x + s.w + tx, y + d);
        g.lineTo(x + tx, y + d);
        g.closePath();
    }
    g.fill();

    const players = tier < 2 && game && game.players;
    if (players) {
        g.fillStyle = 'rgba(0,0,0,0.8)';
        g.beginPath();
        for (let i = 0; i < players.length; i++) {
            const p = players[i];
            if (!p || p.dead || p.hidden) continue;
            const r = (p.radius || 54) * 0.92;
            const nx = 0.922 * r,
                ny = -0.388 * r;
            const d = FLOOR + 40 - p.y,
                tx = d * SUN_S;
            if (d <= 0) continue;
            g.moveTo(p.x + r, p.y);
            g.arc(p.x, p.y, r, 0, TAU);
            g.moveTo(p.x + nx, p.y + ny);
            g.lineTo(p.x - nx, p.y - ny);
            g.lineTo(p.x - nx + tx, p.y - ny + d);
            g.lineTo(p.x + nx + tx, p.y + ny + d);
            g.closePath();
        }
        g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    return c.lb;
}


function causSrc(c, im) {
    if (c.causCv) return c.causCv;
    try {
        const cv = document.createElement('canvas');
        cv.width = im.naturalWidth;
        cv.height = im.naturalHeight;
        cv.getContext('2d').drawImage(im, 0, 0);
        c.causCv = cv;
    } catch (e) {
        c.causCv = im;
    }
    return c.causCv;
}



const MIR_S = 0.5,
    MIR_H = 300;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['side', 'gallery', 'basin', 'bowls', 'terrace', 'trough', 'steps', 'lookout', 'tray'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, 0, FLOOR * MIR_S);
        drawPair(g, 'side');
        drawPair(g, 'gallery');
        drawOne(g, 'bowls');
        drawOne(g, 'basin');
        for (let i = 0; i < SLABS.length; i++) {
            const P = PLACE[i];
            if (!P || P.k === 'balcony') continue;
            const im = img(P.k);
            if (P.k === 'steps') {
                g.save();
                g.beginPath();
                g.rect(P.x, P.y, P.w, FLOOR - P.y);
                g.clip();
                blit(g, im, P.x, P.y, P.w, P.h, P.flip);
                g.restore();
            } else blit(g, im, P.x, P.y, P.w, P.h, P.flip);
        }
        c.mir = cv;
        return cv;
    } catch (e) {
        c.mirFail = true;
        return null;
    }
}


function trackFeet(c, game, t) {
    const players = game && game.players;
    if (!players) return;
    const R = c.ripples;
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
        const onWater = Math.abs(p.y + r - FLOOR) < 6 && p.x > 300 && p.x < W - 300;
        if (onWater) {
            const moved = Math.abs(p.x - f.x);
            if (f.air) {
                R.push(p.x, t, r * 1.6, 1);
                f.last = t;
            } else if (moved > 0.8 && t - f.last > 0.16) {
                R.push(p.x, t, r * 0.8, 0.55);
                f.last = t;
            }
        }
        f.air = !onWater;
        f.x = p.x;
        f.y = p.y;
    }
    let k = 0;
    while (k < R.length && t - R[k + 1] > 3) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 192) R.splice(0, R.length - 192);
}






function blitLight(ctx, c, lb, v, K) {
    const x0 = Math.max(-200, v.x0),
        x1 = Math.min(W + 200, v.x1);
    const y0 = Math.max(0, v.y0),
        y1 = Math.min(H, v.y1);
    if (x1 > x0 && y1 > y0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.24;
        const sx = Math.max(0, x0 * LB_S),
            sy = y0 * LB_S;
        const sw = Math.min(LW, x1 * LB_S) - sx,
            shh = (y1 - y0) * LB_S;
        if (sw > 0) ctx.drawImage(lb, sx, sy, sw, shh, sx / LB_S, y0, sw / LB_S, y1 - y0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    }
}


function lowLight(ctx, game, map) {
    if (tierOf(game) !== 2) return;
    const c = cache(map);
    const t = (game && game.time && game.time.elapsed) || 0;
    const lb = lightBuffer(c, game, map, t, 2);
    if (lb) blitLight(ctx, c, lb, viewOf(game), c.sunK);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}

export default {
    name: N_('GLASSHOUSE'),
    images: Object.values(IMGS),
    music: 'garden',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 510,
            y: SPAWN_TOP - 54 - 6
        },
        {
            x: W - 510,
            y: SPAWN_TOP - 54 - 6
        },
    ],

    stims: [{
        x: 1520,
        y: FLOOR
    }, {
        x: W - 1520,
        y: FLOOR
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,
    opaqueBack: true,





    drawBack(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX, camY] = camOf(game);
        const px = (camX - MID) * 0.1,
            py = (camY - H * 0.5) * 0.02;
        const X0 = PLATE_X + px,
            Y0 = PLATE_Y + py;

        const plate = img('plate');
        ctx.fillStyle = PAL.sky;
        if (plate) {
            const yb = Y0 + PLATE_H - 40;
            ctx.fillStyle = '#26362d';
            ctx.fillRect(-500, yb, W + 1000, H + 300 - yb);
            ctx.fillStyle = PAL.sky;
            ctx.fillRect(-500, -600, W + 1000, Y0 + 602);
            ctx.drawImage(plate, X0, Y0, PLATE_W, PLATE_H);
            const bloom = img('bloom');
            if (bloom) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.22 * (0.6 + 0.4 * sunOf(t));
                ctx.drawImage(bloom, X0, Y0, PLATE_W, PLATE_H);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        } else {
            ctx.fillRect(-500, -600, W + 1000, H + 1000);
        }


        if (!drawPair(ctx, 'side')) {
            ctx.fillStyle = '#6d8a74';
            ctx.fillRect(-200, 1200, 700, 1000);
            ctx.fillRect(W - 500, 1200, 700, 1000);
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


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        ctx.fillStyle = waterGrad(ctx, c);
        ctx.fillRect(300 + sox, FLOOR, W - 600, H - FLOOR);


        if (!drawPair(ctx, 'gallery')) {
            ctx.fillStyle = '#e8e6dc';
            for (let i = 0; i < n; i++)
                if (KIND[i] === 'gallery') ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }

        const hasBasin = drawOne(ctx, 'basin');
        const hasBowls = drawOne(ctx, 'bowls');
        if (!hasBasin || !hasBowls) {
            ctx.fillStyle = '#c9b48e';
            for (let i = 0; i < n; i++)
                if (FOUNT.has(KIND[i])) ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }


        if (inCull(game, 2000, 1640, 400, 380)) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';
            for (const [fx, top, fw] of FALLS) {
                const len = FALL_FOOT - top;
                const dir = fx < MID ? -1 : 1;
                for (let s = 0; s < 4; s++) {
                    const u = (s + 0.5) / 4 - 0.5;
                    const x0 = fx + u * fw - dir * 4;
                    const x1 = x0 + dir * (7 + s * 2.5) + Math.sin(t * 3.3 + s * 1.7 + fx) * 1.4;
                    ctx.strokeStyle = s % 2 ? 'rgba(210,235,240,0.28)' : 'rgba(235,248,250,0.36)';
                    ctx.lineWidth = s % 2 ? 2.2 : 1.4;
                    ctx.beginPath();
                    ctx.moveTo(x0, top);
                    ctx.quadraticCurveTo(x1, top + len * 0.12, x1, FALL_FOOT);
                    ctx.stroke();
                }

                ctx.fillStyle = 'rgba(255,255,245,0.8)';
                ctx.beginPath();
                for (let b = 0; b < 5; b++) {
                    const k = fract(t * 0.85 + b * 0.2 + fx * 0.013);
                    const y = top + k * k * len;
                    const x = fx + dir * (3 + 9 * Math.min(1, k * 4)) + (hash(b * 7 + fx) - 0.5) * fw * 0.7;
                    ctx.rect(x - 0.9, y, 1.8, 6 + k * 16);
                }
                ctx.fill();

                ctx.globalAlpha = 0.45 + 0.2 * Math.sin(t * 9 + fx);
                ctx.save();
                ctx.translate(fx + dir * 9, FALL_FOOT);
                ctx.scale(fw * 1.4, 8);
                ctx.fillStyle = colGlow(ctx, c, SUNW);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
                ctx.globalAlpha = 1;
            }
            ctx.lineCap = 'butt';
            ctx.globalCompositeOperation = 'source-over';
        }

        for (let i = 1; i < n; i++) {
            const P = PLACE[i];
            if (!P) continue;
            const sl = slideOf(map, i);
            const x = P.x + sl.ox,
                y = P.y + sl.oy;
            if (!inCull(game, x, y, P.w, P.h)) continue;
            const im = img(P.k);
            if (im) blit(ctx, im, x, y, P.w, P.h, P.flip);
            else {
                ctx.fillStyle = '#b8a37e';
                ctx.fillRect(SLABS[i].x + sl.ox, SLABS[i].y, SLABS[i].w, SLABS[i].h);
            }
        }


        const caus = tier < 2 ? img('caustic') : null;
        if (caus) {
            const pat = c.causPat && c.causCtx === ctx ? c.causPat : (c.causPat = ctx.createPattern(causSrc(c, caus), 'repeat'), c.causCtx = ctx, c.causPat);
            if (pat) {
                ctx.globalCompositeOperation = 'lighter';
                const layers = tier === 0 ? 2 : 1;
                for (let layer = 0; layer < layers; layer++) {
                    const k = layer ? 0.42 : 0.3;
                    const ox = t * (layer ? -9 : 13),
                        oy = t * (layer ? 5 : -7);
                    for (const [x0, y0, x1, y1] of CAUSTIC) {
                        if (!inCull(game, x0, y0, x1 - x0, y1 - y0)) continue;
                        for (let b = 0; b < 3; b++) {
                            const yb1 = y1 - b * 55,
                                yb0 = Math.max(y0, yb1 - 55);
                            if (yb1 <= y0) break;
                            ctx.save();
                            ctx.globalAlpha = (0.2 - b * 0.06) * (layer ? 0.8 : 1);
                            ctx.beginPath();
                            ctx.rect(x0, yb0, x1 - x0, yb1 - yb0);
                            ctx.clip();
                            ctx.translate(ox, oy);
                            ctx.scale(k, k * 0.7);
                            ctx.fillStyle = pat;
                            ctx.fillRect((x0 - ox) / k, (yb0 - oy) / (k * 0.7), (x1 - x0) / k, (yb1 - yb0) / (k * 0.7));
                            ctx.restore();
                        }
                    }
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }



        const lb = lightBuffer(c, game, map, t, tier);
        if (lb) {
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 1; i < n; i++) {
                const [a, b, y] = TOPS[i];
                const sl = slideOf(map, i);
                const xa = Math.max(a + sl.ox, v.x0),
                    xb = Math.min(b + sl.ox, v.x1);
                if (xb <= xa || y < v.y0 - 20 || y > v.y1 + 20) continue;
                const row = Math.max(0, Math.floor((y - 6) * LB_S));
                ctx.globalAlpha = 0.5;
                ctx.drawImage(lb, xa * LB_S, row, (xb - xa) * LB_S, 1, xa, y + sl.oy - 1, xb - xa, 5);
                ctx.globalAlpha = 0.22;
                ctx.drawImage(lb, xa * LB_S, row, (xb - xa) * LB_S, 1, xa, y + sl.oy - 2, xb - xa, 20);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        if (v.y1 > FLOOR && inCull(game, 300 + sox, FLOOR, W - 600, H - FLOOR)) {
            const x0 = Math.max(300 + sox, v.x0),
                x1 = Math.min(W - 300 + sox, v.x1);
            const ppx = (camX - MID) * 0.1;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H - FLOOR - 2);
            ctx.clip();
            const STRIPS = tier === 0 ? 18 : tier === 1 ? 12 : 6;
            const sh = MIR_H / STRIPS;

            const refl = img('refl');
            if (refl) {
                const ih = refl.naturalHeight / STRIPS;
                ctx.globalAlpha = 0.9;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.3 + q * 0.7) * (1 + q * 0.2) + Math.sin(t * 2.9 + q * 1.9) * 0.7;
                    ctx.drawImage(refl, 0, q * ih, refl.naturalWidth, ih, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const ih = mir.height / STRIPS;
                ctx.globalAlpha = 0.78;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.1 + q * 0.8) * (0.8 + q * 0.25) + Math.sin(t * 2.3 + q * 1.7) * 0.8;
                    ctx.drawImage(mir, 0, q * ih, mir.width, ih, wob, FLOOR + q * sh, W, sh + 0.6);
                }
            }
            ctx.globalAlpha = 1;
            ctx.fillStyle = depthFade(ctx, c);
            ctx.fillRect(x0, FLOOR, x1 - x0, H - FLOOR);


            if (lb) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.16;
                ctx.save();
                ctx.translate(0, FLOOR);
                ctx.scale(1, -0.32);
                const ya = FLOOR - 940;
                ctx.drawImage(lb, x0 * LB_S, ya * LB_S, (x1 - x0) * LB_S, 940 * LB_S, x0, -FLOOR, x1 - x0, 940);
                ctx.restore();
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }


            const players = game && game.players;
            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    const my = FLOOR + gap + r;
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    const a = 0.58 * (1 - gap / 600);
                    ctx.globalAlpha = a;
                    ctx.fillStyle = rgba(col, 0.55);
                    ctx.beginPath();
                    const wob = Math.sin(t * 5 + p.x * 0.02) * 2;
                    ctx.ellipse(p.x + wob, Math.min(H - 10, my), r * 0.98, r * 0.95, 0, 0, TAU);
                    ctx.fill();
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.save();
                    ctx.translate(p.x, Math.min(H - 10, my));
                    ctx.scale(r * 1.5, r * 1.4);
                    ctx.globalAlpha = a * 0.5;
                    ctx.fillStyle = colGlow(ctx, c, col);
                    ctx.fillRect(-1, -1, 2, 2);
                    ctx.restore();
                    ctx.globalCompositeOperation = 'source-over';
                }
                ctx.globalAlpha = 1;
            }
            const bullets = game && game.bullets;
            if (bullets && bullets.length) {
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = 'rgba(255,240,205,0.85)';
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


            trackFeet(c, game, t);
            const R = c.ripples;
            ctx.strokeStyle = 'rgba(225,245,235,0.5)';
            ctx.lineWidth = 1.6;
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 1];
                if (age < 0 || age > 3) continue;
                const k = age / 3;
                const rad = R[q + 2] * (0.3 + age * 1.6);
                ctx.globalAlpha = (1 - k) * (1 - k) * R[q + 3];
                ctx.beginPath();
                ctx.ellipse(R[q], FLOOR + 6 + age * 4, rad, rad * 0.14, 0, 0, TAU);
                if (age > 0.25) ctx.ellipse(R[q], FLOOR + 6 + age * 4, rad * 0.62, rad * 0.62 * 0.14, 0, 0, TAU);
                ctx.stroke();
            }
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (const [sx, sy] of SPOUTS) {
                if (sx < x0 - 120 || sx > x1 + 120) continue;
                for (let q = 0; q < 3; q++) {
                    const age = fract(t * 0.8 + q / 3) * 1.25;
                    const rad = 6 + age * 70;
                    ctx.moveTo(sx + rad, sy + 6);
                    ctx.ellipse(sx, sy + 6, rad, rad * 0.16, 0, 0, TAU);
                }
            }
            const AMB = tier === 2 ? 5 : 12;
            for (let q = 0; q < AMB; q++) {
                const per = 2.6 + hash(q * 31) * 2.8;
                const u = t / per + hash(q * 7);
                const cyc = Math.floor(u),
                    age = (u - cyc) * per;
                const x = 320 + hash(cyc * 131 + q * 17) * (W - 640);
                if (x < x0 - 60 || x > x1 + 60) continue;
                const y = FLOOR + 14 + hash(cyc * 71 + q) ** 1.5 * 270;
                const rad = 3 + age * 18 * (0.6 + (y - FLOOR) / 300);
                ctx.moveTo(x + rad, y);
                ctx.ellipse(x, y, rad, rad * 0.16, 0, 0, TAU);
            }
            ctx.globalAlpha = 0.32;
            ctx.stroke();
            ctx.globalAlpha = 1;


            if (tier < 2) {
                const sun = sunOf(t);
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = 'rgba(255,252,230,1)';
                ctx.beginPath();
                for (let q = 0; q < GLINTS.length; q += 4) {
                    const x = GLINTS[q];
                    if (x < x0 || x > x1) continue;
                    const k = fract(t / GLINTS[q + 3] + GLINTS[q + 2]);
                    if (k > 0.2) continue;
                    const lit = inShaft(x, FLOOR) * sun;
                    if (lit < 0.25) continue;
                    const y = GLINTS[q + 1];
                    const s = Math.sin(Math.PI * k / 0.2) * (1.3 + (y - FLOOR) / 120) * lit;
                    ctx.moveTo(x - s * 4, y);
                    ctx.lineTo(x, y - s * 0.7);
                    ctx.lineTo(x + s * 4, y);
                    ctx.lineTo(x, y + s * 0.7);
                    ctx.moveTo(x - s * 0.5, y - s * 2.4);
                    ctx.lineTo(x + s * 0.5, y);
                    ctx.lineTo(x - s * 0.5, y + s * 2.4);
                }
                ctx.globalAlpha = 0.9;
                ctx.fill();
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
            ctx.restore();

            ctx.fillStyle = 'rgba(255,250,220,0.22)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }



        const players = game && game.players;
        if (players) {
            const sun = sunOf(t);
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                const r = p.radius || 54;
                const foot = p.y + r;
                const gy = groundUnder(map, p.x, foot);
                const d = gy - foot;
                if (d > 520 || !inCull(game, p.x - 200, gy - 20, 400, 40)) continue;
                const k = 1 - d / 520;
                ctx.fillStyle = 'rgba(20,24,12,1)';
                ctx.globalAlpha = 0.34 * k;
                ctx.beginPath();
                ctx.ellipse(p.x, gy + 2, r * (0.9 - 0.3 * (1 - k)), 7 * k + 2, 0, 0, TAU);
                ctx.fill();
                if (tier < 2) {
                    const lit = inShaft(p.x, p.y) * sun;
                    if (lit > 0.2 && sunlit(map, p.x, p.y)) {
                        const sx = p.x + (gy - p.y) * SUN_S;
                        ctx.globalAlpha = 0.3 * lit * k;
                        ctx.beginPath();
                        ctx.ellipse(sx, gy + 3, r * 1.25, 6 + 3 * k, 0, 0, TAU);
                        ctx.fill();
                    }
                }
            }
            ctx.globalAlpha = 1;
        }


        ctx.fillStyle = PAL.lip;
        ctx.globalAlpha = 0.4;
        for (let i = 1; i < n; i++) {
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            if (!inCull(game, a + sl.ox, y - 2, b - a, 4)) continue;
            ctx.fillRect(a + sl.ox + 3, y + sl.oy, b - a - 6, 2);
        }
        ctx.globalAlpha = 1;
        lowLight(ctx, game, map);
    },





    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        const v = viewOf(game);
        const sun = sunOf(t);

        const lb = lightBuffer(c, game, map, t, tier);
        if (lb && tier < 2) blitLight(ctx, c, lb, v, 1);


        const players = tier < 2 && game && game.players;
        if (players) {
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                const lit = inShaft(p.x, p.y) * sun;
                if (lit < 0.2 || !sunlit(map, p.x, p.y)) continue;
                const r = p.radius || 54;
                ctx.save();
                ctx.translate(p.x - r * 0.38, p.y - r * 0.5);
                ctx.scale(r * 0.95, r * 0.9);
                ctx.globalAlpha = 0.55 * lit;
                ctx.fillStyle = colGlow(ctx, c, SUNW);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        const ND = tier === 0 ? DUST.length / 6 : tier === 1 ? DUST.length / 12 : 0;
        if (ND) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(255,246,215,1)';
            ctx.globalAlpha = 0.75 * sun;
            ctx.beginPath();
            const SW = W + 400;
            for (let q = 0; q < ND * 6; q += 6) {
                const x = ((DUST[q] + t * DUST[q + 2] + Math.sin(t * 0.4 + DUST[q + 4]) * DUST[q + 3]) % SW + SW) % SW - 200;
                const y = DUST[q + 1] + Math.sin(t * 0.3 + DUST[q + 4] * 2) * 30 - fract(t * 0.004 + DUST[q + 4]) * 60;
                if (x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1) continue;
                const lit = inShaft(x, y);
                if (lit < 0.3) continue;
                const s = DUST[q + 5] * lit;
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }

        if (tier < 2) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(0, 0, W, H);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
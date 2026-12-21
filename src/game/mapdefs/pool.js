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

let _seed = 0x9001CA | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#43e6e0',
    slab: '#3a3c48',
    slabShade: '#14151c',
    sky: '#050513',
    water: '#0b3440',
    waterDeep: '#031017',
    lip: 'rgba(230,250,250,0.55)',
    edge: 'rgba(120,240,235,0.10)',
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
}, 'pool');
pair({
    x: 140,
    y: 2020,
    w: 160,
    h: 480
}, 'planter');
pair({
    x: 300,
    y: 1840,
    w: 420,
    h: 360
}, 'cabana');
pair({
    x: 820,
    y: 2020,
    w: 280,
    h: 180
}, 'bar');
pair({
    x: 780,
    y: 1660,
    w: 260,
    h: 24
}, 'pergola');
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
}, 'pergola');
pair({
    x: 600,
    y: 1300,
    w: 240,
    h: 30
}, 'saucer');
single({
    x: 1760,
    y: 2020,
    w: 880,
    h: 180
}, 'island');
single({
    x: 2100,
    y: 1840,
    w: 200,
    h: 24
}, 'shade');
pair({
    x: 1860,
    y: 1660,
    w: 140,
    h: 20
}, 'board');
single({
    x: 2140,
    y: 1480,
    w: 120,
    h: 24
}, 'platform');

const SPAWN_TOP = 1840;
const TOWER = new Set(['island', 'shade', 'board', 'platform']);






const SPR = {
    side: {
        r: [-200, 700, 1191.6, 1500]
    },
    tower: {
        r: [1696.1, 1400.4, 1007.8, 805.3]
    },
    pergola: {
        r: [781, 1478.3, 559, 725.3]
    },
    cabana: {
        r: [280, 1840.1, 460, 361.8],
        at: [300, 1840]
    },
    bar: {
        r: [816, 2020.2, 287.9, 181.8],
        at: [820, 2020]
    },
    planter: {
        r: [78.6, 1570.1, 243.9, 949.9],
        at: [140, 2020]
    },
    balcony: {
        r: [359.7, 1475.4, 240.9, 68.1],
        at: [360, 1480]
    },
    saucer: {
        r: [599.7, 1217.6, 241.2, 986.2],
        at: [600, 1300]
    },
};
const IMGS = {};
for (const k of ['plate', 'refl', 'bloom', 'caustic', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/pool-${k}.webp`;
const imgs = {};

function img(key) {
    let im = imgs[key];
    if (im === undefined) {
        im = imgs[key] = false;
        if (typeof Image !== 'undefined') {
            try {
                im = imgs[key] = new Image();
                im.decoding = 'async';
                im.src = IMGS[key];
            } catch (e) {
                imgs[key] = false;
            }
        }
    }
    return im && im.complete && im.naturalWidth > 0 ? im : null;
}
const SPRITE_KIND = {
    planter: 'planter',
    cabana: 'cabana',
    bar: 'bar',
    balcony: 'balcony',
    saucer: 'saucer'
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
const PLATE_H = PLATE_W * 1709 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;


const BEAMS = [
    [0.33, 0.86, -0.12, 0.34, 0.21, 0.0],
    [0.60, 0.90, 0.10, 0.30, 0.17, 2.1],
    [0.80, 0.84, -0.05, 0.38, 0.25, 4.0],
];
const BEAMS_BY_TIER = [3, 2, 1];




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
const WARM = [255, 180, 100],
    GOLD = [255, 208, 140],
    TEAL = [70, 235, 230];
lightPair(40, 1360, 340, WARM, 0.45, 0);
lightPair(40, 1680, 360, WARM, 0.45, 1);
lightPair(510, 2020, 300, WARM, 0.55, 2);
lightPair(960, 2186, 220, WARM, 0.45);
lightPair(910, 1740, 230, GOLD, 0.5, 3);
lightPair(1210, 1560, 230, GOLD, 0.5, 4);
lightPair(100, 1590, 280, GOLD, 0.7);
lightPair(820, 1236, 260, GOLD, 0.7);
lightPair(720, 1330, 220, TEAL, 0.45);
light(MID, 1410, 320, GOLD, 0.7);

const UNDER = [640, 1240, 1750, 2650, 3160, 3760];


const CAUSTIC = [
    [820, 2040, 1100, 2200],
    [W - 1100, 2040, W - 820, 2200],
    [1740, 2030, 2660, 2200],
    [2100, 1862, 2300, 1900],
    [140, 2030, 300, 2200],
    [W - 300, 2030, W - 140, 2200],
];


const STARS = [];
for (let q = 0; q < 60; q++) STARS.push(rr(-200, W + 200), rr(-160, 620), rr(0.8, 2), rnd());

const STEAM = [];
for (let q = 0; q < 9; q++) STEAM.push([rr(2130, 2195), rr(24, 50), rr(420, 900), rr(10, 24), rnd(), rr(0.05, 0.085)]);

const FLOATS = [];
for (let q = 0; q < 5; q++) FLOATS.push(rr(400, W - 400), rr(2240, 2440), rr(-7, 7), rnd());


const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

function cache(map) {
    return once(map, () => ({
        ripples: [],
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

function waterGrad(ctx, c) {
    return grad(ctx, c, 'water', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#0d2a3a');
        lg.addColorStop(0.45, PAL.water);
        lg.addColorStop(1, '#0f4a52');
        return lg;
    });
}


function depthFade(ctx, c) {
    return grad(ctx, c, 'dfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(4,20,28,0)');
        lg.addColorStop(0.6, 'rgba(4,20,28,0.22)');
        lg.addColorStop(1, 'rgba(4,20,28,0.5)');
        return lg;
    });
}

function beamGrad(ctx, c) {
    return grad(ctx, c, 'beam', (g) => {
        const lg = g.createLinearGradient(0, 0, 1, 0);
        lg.addColorStop(0, 'rgba(255,236,205,0.5)');
        lg.addColorStop(0.2, 'rgba(235,230,255,0.2)');
        lg.addColorStop(0.7, 'rgba(210,215,255,0.06)');
        lg.addColorStop(1, 'rgba(210,215,255,0)');
        return lg;
    });
}

function steamGrad(ctx, c) {
    return grad(ctx, c, 'steam', (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, 'rgba(190,225,235,1)');
        rg.addColorStop(1, 'rgba(190,225,235,0)');
        return rg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1650, 800, MID, 1650, 3200);
        rg.addColorStop(0, 'rgba(2,2,12,0)');
        rg.addColorStop(1, 'rgba(2,2,12,0.45)');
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

function breath(t, id) {
    return 0.9 + 0.07 * Math.sin(t * 1.3 + id * 2.1) + 0.03 * Math.sin(t * 5.1 + id * 4.7);
}

function beamAngle(B, t) {
    return B[2] + B[3] * Math.sin(t * B[4] + B[5]) + 0.05 * Math.sin(t * B[4] * 2.7 + B[5] * 3);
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

function drawPair(ctx, k) {
    const im = img(k);
    if (!im) return false;
    const [x, y, w, h] = SPR[k].r;
    ctx.drawImage(im, x, y, w, h);
    blit(ctx, im, W - x - w, y, w, h, true);
    return true;
}

function drawTower(ctx) {
    const im = img('tower');
    if (!im) return false;
    const [x, y, w, h] = SPR.tower.r;
    ctx.drawImage(im, x, y, w, h);
    return true;
}


function drawBeam(ctx, c, x, y, ang, len, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang - Math.PI / 2);
    ctx.scale(len, 1);
    ctx.fillStyle = beamGrad(ctx, c);
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(1, -95);
    ctx.lineTo(1, 95);
    ctx.lineTo(0, 6);
    ctx.fill();
    ctx.restore();
}




const MIR_S = 0.5,
    MIR_H = 300;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['side', 'tower', 'pergola', 'cabana', 'bar', 'planter', 'saucer'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');

        g.setTransform(MIR_S, 0, 0, -MIR_S, 0, FLOOR * MIR_S);
        drawPair(g, 'side');
        drawPair(g, 'pergola');
        drawTower(g);
        for (let i = 0; i < SLABS.length; i++) {
            const P = PLACE[i];
            if (!P || P.y + P.h < FLOOR - 4 || KIND[i] === 'balcony') continue;
            const im = img(P.k);
            if (P.k === 'planter') {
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

function causPat(ctx, c) {
    const im = img('caustic');
    if (!im) return null;
    if (c.causPat && c.causCtx === ctx) return c.causPat;
    c.causPat = ctx.createPattern(causSrc(c, im), 'repeat');
    c.causCtx = ctx;
    return c.causPat;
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


export default {
    name: N_('INFINITY POOL'),
    music: 'venice',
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
        const c = cache(map);
        const tier = tierOf(game);
        const px = (camX - MID) * 0.1,
            py = (camY - H * 0.5) * 0.02;
        const X0 = PLATE_X + px,
            Y0 = PLATE_Y + py;

        const plate = img('plate');
        ctx.fillStyle = PAL.sky;
        if (plate) {
            const yb = Y0 + PLATE_H - 40;
            ctx.fillRect(-500, yb, W + 1000, H + 300 - yb);
            ctx.fillRect(-500, -400, W + 1000, Y0 + 402);
            ctx.drawImage(plate, X0, Y0, PLATE_W, PLATE_H);
            const bloom = img('bloom');
            if (bloom) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.32 + 0.05 * Math.sin(t * 0.6);
                ctx.drawImage(bloom, X0, Y0, PLATE_W, PLATE_H);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        } else {
            ctx.fillRect(-500, -400, W + 1000, H + 800);
        }


        if (tier < 2) {
            ctx.fillStyle = 'rgba(235,235,255,0.85)';
            ctx.beginPath();
            for (let q = 0; q < STARS.length; q += 4) {
                const x = STARS[q] + px,
                    y = STARS[q + 1] + py;
                if (!inCull(game, x - 4, y - 4, 8, 8)) continue;
                const tw = 0.5 + 0.5 * Math.sin(t * (1.2 + STARS[q + 3] * 2) + STARS[q + 3] * 40);
                const r = STARS[q + 2] * (0.45 + 0.55 * tw);
                ctx.moveTo(x + r, y);
                ctx.arc(x, y, r, 0, TAU);
            }
            ctx.fill();
        }



        {
            const NB = BEAMS_BY_TIER[tier];
            ctx.globalCompositeOperation = 'lighter';
            for (let q = 0; q < NB; q++) {
                const B = BEAMS[q];
                const bx = X0 + B[0] * PLATE_W,
                    by = Y0 + B[1] * PLATE_H;
                const ang = beamAngle(B, t);
                const len = 2500;
                const ex = bx + Math.sin(ang) * len;
                if (!inCull(game, Math.min(bx, ex) - 200, by - len, Math.abs(ex - bx) + 400, len + 60)) continue;
                drawBeam(ctx, c, bx, by, ang, len, 0.75);
                ctx.save();
                ctx.translate(bx, by);
                ctx.scale(40, 26);
                ctx.globalAlpha = 0.8;
                ctx.fillStyle = colGlow(ctx, c, GOLD);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        if (!drawPair(ctx, 'side')) {
            ctx.fillStyle = '#23252c';
            ctx.fillRect(-200, 1200, 540, 1000);
            ctx.fillRect(W - 340, 1200, 540, 1000);
        }


        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (!inCull(game, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2)) continue;
            const f = L.id >= 0 ? breath(t, L.id) : 1;
            ctx.save();
            ctx.translate(L.x, L.y);
            ctx.scale(L.r * 0.55, L.r * 0.5);
            ctx.globalAlpha = L.k * 0.7 * f;
            ctx.fillStyle = colGlow(ctx, c, L.c);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    },







    drawSlabs(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX, camY] = camOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        ctx.fillStyle = waterGrad(ctx, c);
        ctx.fillRect(300 + sox, FLOOR, W - 600, H - FLOOR);


        if (!drawPair(ctx, 'pergola')) {
            ctx.fillStyle = '#6b5040';
            for (let i = 0; i < n; i++)
                if (KIND[i] === 'pergola') ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }
        if (!drawTower(ctx)) {
            ctx.fillStyle = '#b8b0a2';
            for (let i = 0; i < n; i++)
                if (TOWER.has(KIND[i])) ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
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
                ctx.fillStyle = '#c8c0b0';
                ctx.fillRect(SLABS[i].x + sl.ox, SLABS[i].y, SLABS[i].w, SLABS[i].h);
            }
        }


        const pat = tier < 2 && landed(map) ? causPat(ctx, c) : null;
        if (pat) {
            ctx.globalCompositeOperation = 'lighter';
            const k = 0.8;
            const ox = t * 11,
                oy = t * -6;
            for (const [x0, y0, x1, y1] of CAUSTIC) {
                if (!inCull(game, x0, y0, x1 - x0, y1 - y0)) continue;
                for (let b = 0; b < 2; b++) {
                    const yb1 = y1 - b * 60,
                        yb0 = Math.max(y0, yb1 - 60);
                    if (yb1 <= y0) break;
                    ctx.save();
                    ctx.globalAlpha = 0.16 - b * 0.07;
                    ctx.beginPath();
                    ctx.rect(x0, yb0, x1 - x0, yb1 - yb0);
                    ctx.clip();
                    ctx.translate(ox, oy);
                    ctx.scale(k, k * 0.6);
                    ctx.fillStyle = pat;
                    ctx.fillRect((x0 - ox) / k, (yb0 - oy) / (k * 0.6), (x1 - x0) / k, (yb1 - yb0) / (k * 0.6));
                    ctx.restore();
                }
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        const v = viewOf(game);
        if (v.y1 > FLOOR && inCull(game, 300 + sox, FLOOR, W - 600, H - FLOOR)) {
            const x0 = Math.max(300 + sox, v.x0),
                x1 = Math.min(W - 300 + sox, v.x1);
            const ppx = (camX - MID) * 0.1,
                ppy = (camY - H * 0.5) * 0.02;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H - FLOOR - 2);
            ctx.clip();



            ctx.globalCompositeOperation = 'lighter';
            for (const ux of UNDER) {
                if (ux + 520 < x0 || ux - 520 > x1) continue;
                ctx.save();
                ctx.translate(ux, H - 20);
                ctx.scale(520, 230);
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = colGlow(ctx, c, TEAL);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }
            if (pat) {
                const NL = tier === 0 ? 2 : 1;
                for (let layer = 0; layer < NL; layer++) {
                    const k = layer ? 0.55 : 0.42;
                    const ox = t * (layer ? -14 : 17),
                        oy = t * (layer ? 4 : -3);
                    for (let b = 0; b < 2; b++) {
                        const yb0 = FLOOR + 140 + b * 80,
                            yb1 = b === 1 ? H : yb0 + 80;
                        ctx.save();
                        ctx.globalAlpha = (0.08 + b * 0.07) * (layer ? 0.7 : 1);
                        ctx.beginPath();
                        ctx.rect(x0, yb0, x1 - x0, yb1 - yb0);
                        ctx.clip();
                        ctx.translate(ox, FLOOR + oy);
                        ctx.scale(k, k * 0.32);
                        ctx.fillStyle = pat;
                        ctx.fillRect((x0 - ox) / k, (yb0 - FLOOR - oy) / (k * 0.32), (x1 - x0) / k, (yb1 - yb0) / (k * 0.32));
                        ctx.restore();
                    }
                }
            }
            ctx.globalCompositeOperation = 'source-over';


            const STRIPS = tier === 0 ? 18 : tier === 1 ? 12 : 6;
            const sh = MIR_H / STRIPS;
            const refl = img('refl');
            if (refl) {
                const ih = refl.naturalHeight / STRIPS;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.2 + q * 0.7) * (0.8 + q * 0.22) + Math.sin(t * 2.7 + q * 1.9) * 0.7;
                    ctx.globalAlpha = 0.95 - 0.45 * q / STRIPS;
                    ctx.drawImage(refl, 0, q * ih, refl.naturalWidth, ih, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const ih = mir.height / STRIPS;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.1 + q * 0.8) * (0.8 + q * 0.3) + Math.sin(t * 2.3 + q * 1.7) * 0.9;
                    ctx.globalAlpha = 0.85 - 0.35 * q / STRIPS;
                    ctx.drawImage(mir, 0, q * ih, mir.width, ih, wob, FLOOR + q * sh, W, sh + 0.6);
                }
            }
            ctx.globalAlpha = 1;

            ctx.strokeStyle = 'rgba(160,240,240,0.06)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let q = 1; q < 10; q++) {
                const y = FLOOR + 300 * (q / 10) ** 1.6;
                ctx.moveTo(x0, y);
                ctx.lineTo(x1, y);
            }
            const vy = FLOOR - 900;
            for (let xx = Math.floor((x0 - 400) / 140) * 140; xx < x1 + 400; xx += 140) {
                const kx = (xx - MID) * ((H - vy) / (FLOOR - vy));
                ctx.moveTo(xx, FLOOR);
                ctx.lineTo(MID + kx, H);
            }
            ctx.stroke();
            ctx.fillStyle = depthFade(ctx, c);
            ctx.fillRect(x0, FLOOR, x1 - x0, H - FLOOR);

            ctx.globalCompositeOperation = 'lighter';

            if (tier < 2) {
                const NB = BEAMS_BY_TIER[tier];
                for (let q = 0; q < NB; q++) {
                    const B = BEAMS[q];
                    const bx = PLATE_X + ppx + B[0] * PLATE_W;
                    if (bx < x0 - 900 || bx > x1 + 900) continue;
                    ctx.save();
                    ctx.translate(0, FLOOR);
                    ctx.scale(1, -0.34);
                    drawBeam(ctx, c, bx, PLATE_Y + ppy + B[1] * PLATE_H - FLOOR, beamAngle(B, t), 1600, 0.3);
                    ctx.restore();
                }
            }

            for (const L of LIGHTS) {
                if (L.k < 0.45 || L.x < x0 - 80 || L.x > x1 + 80) continue;
                const f = L.id >= 0 ? breath(t, L.id) : 1;
                const d = FLOOR - L.y;
                const hw = 14 + d * 0.035;
                const len = Math.min(H - FLOOR, 90 + d * 0.5);
                const sx = L.x + Math.sin(t * 1.6 + L.x) * 2.5;
                ctx.globalAlpha = Math.min(1, L.k * 1.2) * f;
                ctx.fillStyle = colGlow(ctx, c, L.c);
                ctx.save();
                ctx.translate(sx, FLOOR);
                ctx.scale(hw * 2.2, len);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
                ctx.save();
                ctx.translate(sx, FLOOR);
                ctx.scale(hw * 0.7, len * 1.15);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
            }

            ctx.globalAlpha = 0.4;
            for (const fx of [0.30, 0.325, 0.345, 0.365]) {
                const x = PLATE_X + ppx + fx * PLATE_W;
                if (x < x0 - 30 || x > x1 + 30) continue;
                ctx.save();
                ctx.translate(x + Math.sin(t * 1.9 + fx * 50) * 2, FLOOR);
                ctx.scale(16, 200);
                ctx.fillStyle = colGlow(ctx, c, WARM);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';


            const players = game && game.players;
            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    const my = Math.min(H - 10, FLOOR + gap + r);
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    const a = 0.6 * (1 - gap / 600);
                    ctx.globalAlpha = a;
                    ctx.fillStyle = rgba(col, 0.55);
                    ctx.beginPath();
                    const wob = Math.sin(t * 5 + p.x * 0.02) * 2;
                    ctx.ellipse(p.x + wob, my, r * 0.98, r * 0.95, 0, 0, TAU);
                    ctx.fill();
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.save();
                    ctx.translate(p.x, my);
                    ctx.scale(r * 1.5, r * 1.4);
                    ctx.globalAlpha = a * 0.6;
                    ctx.fillStyle = colGlow(ctx, c, col);
                    ctx.fillRect(-1, -1, 2, 2);
                    ctx.restore();
                    ctx.globalCompositeOperation = 'source-over';
                }
                ctx.globalAlpha = 1;
            }
            const bullets = game && game.bullets;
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
                    const my = FLOOR + gap;
                    ctx.moveTo(b.x + 5, my);
                    ctx.ellipse(b.x, my, 5, 7, 0, 0, TAU);
                    any = true;
                }
                if (any) ctx.fill();
                ctx.globalAlpha = 1;
            }


            trackFeet(c, game, t);
            const R = c.ripples;
            ctx.strokeStyle = 'rgba(200,250,250,0.5)';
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
            const AMB = tier === 2 ? 5 : 12;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let q = 0; q < AMB; q++) {
                const per = 2.4 + hash(q * 31) * 2.4;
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
            ctx.globalAlpha = 0.2;
            ctx.stroke();
            ctx.globalAlpha = 1;


            if (tier < 2) {
                for (let q = 0; q < FLOATS.length; q += 4) {
                    const span = W - 700;
                    const x = 350 + fract((FLOATS[q] - 350) / span + t * FLOATS[q + 2] / span + FLOATS[q + 3]) * span;
                    if (x < x0 - 40 || x > x1 + 40) continue;
                    const y = FLOATS[q + 1] + Math.sin(t * 0.8 + q) * 1.5;
                    const s = 0.7 + (y - FLOOR) / 300 * 0.6;
                    const f = breath(t, q + 20);
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.save();
                    ctx.translate(x, y);
                    ctx.scale(60 * s, 22 * s);
                    ctx.globalAlpha = 0.7 * f;
                    ctx.fillStyle = colGlow(ctx, c, GOLD);
                    ctx.fillRect(-1, -1, 2, 2);
                    ctx.restore();
                    ctx.globalCompositeOperation = 'source-over';
                    ctx.globalAlpha = 1;
                    ctx.fillStyle = 'rgba(245,228,200,0.9)';
                    ctx.beginPath();
                    ctx.ellipse(x, y - 4 * s, 9 * s, 5 * s, 0, 0, TAU);
                    ctx.fill();
                    ctx.fillStyle = 'rgba(255,214,140,1)';
                    ctx.beginPath();
                    ctx.ellipse(x, y - 8 * s, 2.2 * s, 4 * s, 0, 0, TAU);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }
            ctx.restore();

            ctx.fillStyle = 'rgba(190,250,245,0.3)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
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
    },




    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (L.c !== GOLD) continue;
            if (!inCull(game, L.x - 120, L.y - 120, 240, 240)) continue;
            ctx.save();
            ctx.translate(L.x, L.y);
            ctx.scale(64, 64);
            ctx.globalAlpha = 0.4 + 0.05 * Math.sin(t * 2 + L.x);
            ctx.fillStyle = colGlow(ctx, c, L.c);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }

        if (tier < 2) {
            const NS = tier === 0 ? STEAM.length : 5;
            for (let q = 0; q < NS; q++) {
                const [y, hh, len, sp, ph, a] = STEAM[q];
                const span = W + len * 2;
                const u = fract(ph + t * sp / span);
                const x = -len + u * span;
                const yy = y - 30 * fract(u * 3 + ph);
                if (!inCull(game, x - len, yy - hh, len * 2, hh * 2)) continue;
                ctx.save();
                ctx.translate(x, yy);
                ctx.scale(len, hh);
                ctx.globalAlpha = a * Math.sin(Math.PI * u);
                ctx.fillStyle = steamGrad(ctx, c);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';

        if (tier < 2) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(0, 0, W, H);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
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

let _seed = 0xD4EAD | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200,
    LOWER = 1840,
    MAIN = 1480,
    WX = 1120;
const FT = 40;

const PAL = {
    accent: '#ffb347',
    slab: '#6d737a',
    slabShade: '#24282d',
    sky: '#e08a5a',
    edge: 'rgba(255,210,170,0.10)',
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
    y: LOWER,
    w: 1080,
    h: FT
}, 'deck');
pair({
    x: 660,
    y: FLOOR - 90,
    w: 120,
    h: 90
}, 'cart');
pair({
    x: 1260,
    y: FLOOR - 180,
    w: 500,
    h: 180
}, 'turbine');
single({
    x: 1860,
    y: LOWER,
    w: 680,
    h: FT
}, 'grating');
single({
    x: 2020,
    y: LOWER - 180,
    w: 360,
    h: 180
}, 'gear');
pair({
    x: 450,
    y: LOWER - 180,
    w: 220,
    h: 180
}, 'lockers');

pair({
    x: 0,
    y: MAIN,
    w: 300,
    h: FT
}, 'deck');
pair({
    x: 820,
    y: MAIN,
    w: 1020,
    h: FT
}, 'deck');
pair({
    x: 1500,
    y: MAIN - 90,
    w: 140,
    h: 90
}, 'casemate');
pair({
    x: 1190,
    y: MAIN - 180,
    w: 220,
    h: 180
}, 'ammo');

pair({
    x: 0,
    y: WX,
    w: 1040,
    h: FT
}, 'teak');
single({
    x: 1560,
    y: WX,
    w: 1280,
    h: FT
}, 'teak');


pair({
    x: 0,
    y: WX - 360,
    w: 300,
    h: 360
}, 'turret');
pair({
    x: 420,
    y: WX - 180,
    w: 360,
    h: 30
}, 'troof');

single({
    x: 1760,
    y: WX - 180,
    w: 880,
    h: 180
}, 'house');
single({
    x: 1940,
    y: WX - 360,
    w: 520,
    h: 180
}, 'bridge');
single({
    x: 2090,
    y: WX - 540,
    w: 220,
    h: 180
}, 'fctop');

const SPAWN_X = 940;





const R = {
    hull: [0, 1160, 2200, 1340],
    super: [1555.3, 117.5, 1325.3, 1002.9],
    turret: [-0.2, 665.7, 442.7, 454.7],
    turretx: [419.8, 838.8, 673.4, 282.6],
    magazine: [0, 1880, 600, 320],
    wardroom: [0, 1160, 300, 320],
};
const GRATING_H = 68.1,
    GRATING_LIFT = 10;
const DECK_TILE = 400;

const HZ_K = 0.463,
    SEA_ASPECT = 2.3571;
const SKY_TOP = 'rgb(83,64,113)',
    SEA_DEEP = 'rgb(60,62,92)';
const HZ = 1000;
const SEA_W = 5800,
    SEA_H = SEA_W / SEA_ASPECT;

const IMGS = {};
for (const k of ['sea', 'hull', 'super', 'turret', 'turretx', 'teak', 'steel', 'grating', 'turbine', 'gear',
        'lockers', 'ammo', 'cart', 'magazine', 'wardroom'
    ]) IMGS[k] = `assets/maps/dread-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const PROP = {
    turbine: 'turbine',
    gear: 'gear',
    lockers: 'lockers',
    ammo: 'ammo',
    cart: 'cart'
};
const FLIP_LEFT = {};


const MUZZLES = [
    [
        [393.6, 672.5],
        [431, 683.6],
        [435.7, 708]
    ],
    [
        [1015.5, 845.5],
        [1066, 869],
        [1083, 884.5]
    ],
];
const BDX = 0.9,
    BDY = -0.44;

const TX_CUT = 972;


const FUNNELS = [
    [1667, 566],
    [2793, 566]
];



const WALL_LAMPS = [
    [605, 1283],
    [1202, 1283],
    [1799, 1283],
    [432, 1514],
    [1065, 1514],
    [1768, 1514],
    [79, 1658],
    [259, 1874],
    [864, 1874]
];
const HUNG = [
    [1550, 1520],
    [2200, 1520]
];
const ENGINE = [
    [1380, 1950],
    [1680, 1950],
    [1950, 1690]
];
const LAMPS = [];
for (const [x, y] of WALL_LAMPS) {
    LAMPS.push([x, y, 0]);
    LAMPS.push([W - x, y, 0]);
}
for (const [x, y] of ENGINE) {
    LAMPS.push([x, y, 2]);
    LAMPS.push([W - x, y, 2]);
}
for (const [x, y] of HUNG) {
    LAMPS.push([x, y + 70, 1]);
    if (x !== MID) LAMPS.push([W - x, y + 70, 1]);
}
LAMPS.push([150, 1220, 0], [W - 150, 1220, 0]);
const ROPE = 40;

const PORTHOLES = [
    [322, 1307],
    [927, 1311],
    [1532, 1311],
    [2082, 1311],
    [715, 1666],
    [1013, 1666]
];


const ROOMS = [{
        k: 'magazine',
        x: 0,
        y: 1880,
        w: 600,
        h: 320,
        flip: false
    },
    {
        k: 'magazine',
        x: W - 600,
        y: 1880,
        w: 600,
        h: 320,
        flip: true
    },
    {
        k: 'wardroom',
        x: 0,
        y: 1160,
        w: 300,
        h: 320,
        flip: false
    },
    {
        k: 'wardroom',
        x: W - 300,
        y: 1160,
        w: 300,
        h: 320,
        flip: true
    },
    {
        k: 'turretx',
        x: 420,
        y: TX_CUT,
        w: 360,
        h: WX - TX_CUT,
        flip: false
    },
    {
        k: 'turretx',
        x: W - 780,
        y: TX_CUT,
        w: 360,
        h: WX - TX_CUT,
        flip: true
    },
];


const SHAFTS = [
    [1040, 1560],
    [W - 1560, W - 1040]
];
const SH_Y0 = WX + FT,
    SH_Y1 = MAIN;


const SALVO = 9,
    SALVO_AT = 3.5,
    LOW_LAG = 0.38,
    SPLASH_LAG = 2.6;

const PUFFS = [];
for (let q = 0; q < 10; q++) PUFFS.push(rr(120, 900), rr(-0.35, 0.35), rr(0.7, 1.3), rnd());

const SMOKE = [];
for (let q = 0; q < 28; q++) SMOKE.push(q / 28 + rr(-0.012, 0.012), rnd() * TAU, rr(0.8, 1.25));




function cache(map) {
    return once(map, () => ({
        lbAt: -1,
        wa: ROOMS.map(() => 1),
        waT: -1
    }));
}
const tierOf = (game) => (game && game.q && game.q.tier) || 0;
const timeOf = (game) => (game && game.time && game.time.elapsed) || 0;


function rollOf(t) {
    return 0.032 * Math.sin(t * TAU / 10.5) + 0.009 * Math.sin(t * TAU / 4.1 + 0.7);
}

function flicker(t, k) {
    return 0.9 + 0.06 * Math.sin(t * 5.3 + k * 1.9) + 0.04 * Math.sin(t * 11.1 + k * 3.1);
}

const slantOf = (t) => -0.42 + rollOf(t) * 3;


function salvoOf(t) {
    const u = t - SALVO_AT;
    if (u < 0) return null;
    const n = Math.floor(u / SALVO);
    return {
        n,
        side: n & 1,
        e: u - n * SALVO
    };
}

const flashOf = (e) => (e < 0 || e > 0.32 ? 0 : (1 - e / 0.32) * (1 - e / 0.32));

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

function blitRows(ctx, im, r, x, y0, y1, flip) {
    const [, ry, rw, rh] = r;
    const ih = im.naturalHeight || im.height,
        iw = im.naturalWidth || im.width;
    const s0 = (y0 - ry) / rh * ih,
        s1 = (y1 - ry) / rh * ih;
    if (!flip) {
        ctx.drawImage(im, 0, s0, iw, s1 - s0, x, y0, rw, y1 - y0);
        return;
    }
    ctx.save();
    ctx.translate(x + rw, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(im, 0, s0, iw, s1 - s0, 0, y0, rw, y1 - y0);
    ctx.restore();
}

function grad(ctx, c, key, build) {
    const stamp = key + '$ctx';
    if (c[stamp] !== ctx) {
        c[key] = build(ctx);
        c[stamp] = ctx;
    }
    return c[key];
}

function unitGlow(ctx, c, key, stops) {
    return grad(ctx, c, key, (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        for (const [k, col] of stops) rg.addColorStop(k, col);
        return rg;
    });
}

function blob(g, fill, x, y, r, sy = 1) {
    g.save();
    g.translate(x, y);
    g.scale(r, r * sy);
    g.fillStyle = fill;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
}

function tileRun(ctx, im, tile, x0, x1, y, h) {
    const iw = im.naturalWidth || im.width,
        ih = im.naturalHeight || im.height;
    let u = x0 - (((x0 % tile) + tile) % tile);
    for (; u < x1; u += tile) {
        const a = Math.max(u, x0),
            b = Math.min(u + tile, x1);
        if (b <= a) continue;
        const f0 = (a - u) / tile,
            f1 = (b - u) / tile;
        ctx.drawImage(im, f0 * iw, 0, (f1 - f0) * iw, ih, a, y, b - a, h);
    }
}

const TURRETS = [
    ['turret', R.turret[0], R.turret[1], R.turret[2], R.turret[3], true],
    ['turret', W - R.turret[0] - R.turret[2], R.turret[1], R.turret[2], R.turret[3], false],
    ['turretx', R.turretx[0], R.turretx[1], R.turretx[2], R.turretx[3], false],
    ['turretx', W - R.turretx[0] - R.turretx[2], R.turretx[1], R.turretx[2], R.turretx[3], true],
];







const LB_S = 1 / 8,
    LB_Y = 1120,
    LB_H = 1400;
const LW = Math.ceil(W * LB_S),
    LH = Math.ceil(LB_H * LB_S);
const AMB = 'rgb(46,46,58)';
const AMB_L = 0.2;

function mkCanvas(w, h) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
}

function buildBase(c) {
    const cv = mkCanvas(LW, LH);
    const g = cv.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, LW, LH);
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);

    g.fillStyle = AMB;
    g.fillRect(0, WX + 44, W, H + 100 - WX);

    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.fillRect(1260, MAIN + 20, W - 2520, FLOOR - MAIN - 20);

    const lg = g.createLinearGradient(0, WX + 6, 0, WX + 50);
    lg.addColorStop(0, '#fff');
    lg.addColorStop(1, AMB);
    g.fillStyle = lg;
    g.fillRect(0, WX + 6, W, 44);

    const dusk = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    dusk.addColorStop(0, 'rgba(255,190,140,0.8)');
    dusk.addColorStop(0.35, 'rgba(200,130,100,0.35)');
    dusk.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'lighter';
    for (const [x, y] of PORTHOLES) {
        for (const px of [x, W - x]) {
            blob(g, dusk, px, y, 130);
            blob(g, dusk, px, (y < MAIN ? MAIN : LOWER) - 4, 150, 0.16);
        }
    }
    g.globalCompositeOperation = 'source-over';
    c.base = cv;
}

function lightBuffer(c, t, tier) {
    if (c.lbFail || typeof document === 'undefined') return null;
    if (!c.lb) {
        try {
            buildBase(c);
            c.lb = mkCanvas(LW, LH);
            c.lbg = c.lb.getContext('2d');
        } catch (e) {
            c.lbFail = true;
            return null;
        }
    }

    const sv = salvoOf(t);
    const fl = sv ? Math.max(flashOf(sv.e), flashOf(sv.e - LOW_LAG)) : 0;
    const every = tier === 0 ? 0 : tier === 1 ? 1 / 30 : 1 / 15;
    if (!fl && c.lbAt >= 0 && t >= c.lbAt && t - c.lbAt <= every) return c.lb;
    c.lbAt = t;
    const g = c.lbg;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.drawImage(c.base, 0, 0);
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);
    g.globalCompositeOperation = 'lighter';


    const sl = slantOf(t),
        dy = SH_Y1 - SH_Y0;
    for (const [a, b] of SHAFTS) {
        for (let k = 0; k < 3; k++) {
            const inset = (k - 1) * 46;
            g.fillStyle = k === 0 ? 'rgba(150,100,70,0.45)' : k === 1 ? 'rgba(170,115,80,0.5)' : 'rgba(170,120,90,0.45)';
            g.beginPath();
            g.moveTo(a + inset, SH_Y0);
            g.lineTo(b - inset, SH_Y0);
            g.lineTo(b - inset + sl * dy, SH_Y1);
            g.lineTo(a + inset + sl * dy, SH_Y1);
            g.closePath();
            g.fill();
        }
        g.globalAlpha = 0.85;
        blob(g, unitGlow(g, c, 'pool', [
                [0, 'rgba(255,200,150,0.8)'],
                [0.5, 'rgba(200,130,90,0.35)'],
                [1, 'rgba(0,0,0,0)']
            ]),
            (a + b) / 2 + sl * dy, SH_Y1 - 10, 380, 0.3);
        g.globalAlpha = 1;
    }

    const lamp = unitGlow(g, c, 'lamp', [
        [0, 'rgba(255,215,150,0.95)'],
        [0.18, 'rgba(235,175,105,0.7)'],
        [0.5, 'rgba(150,105,60,0.3)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    for (let k = 0; k < LAMPS.length; k++) {
        g.globalAlpha = flicker(t, k);
        blob(g, lamp, LAMPS[k][0], LAMPS[k][1] + 30, 380);
    }

    if (fl > 0) {
        const [a, b] = SHAFTS[sv.side];
        g.globalAlpha = fl;
        blob(g, unitGlow(g, c, 'flash', [
                [0, 'rgba(255,220,170,1)'],
                [0.4, 'rgba(230,150,90,0.6)'],
                [1, 'rgba(0,0,0,0)']
            ]),
            (a + b) / 2, SH_Y0 + 120, 900, 0.7);
        g.globalAlpha = fl * 0.35;
        g.fillStyle = 'rgb(255,190,140)';
        g.fillRect(0, LB_Y, W, LB_H);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return c.lb;
}

function lightAt(x, y, t) {
    if (y < WX + 30) return 1;
    let l = AMB_L;
    for (let k = 0; k < LAMPS.length; k++) {
        const dx = x - LAMPS[k][0],
            dy = y - LAMPS[k][1] - 60;
        if (dx > 380 || dx < -380 || dy > 380 || dy < -380) continue;
        const d = Math.sqrt(dx * dx + dy * dy) / 380;
        if (d < 1) l += 0.75 * (1 - d) * (1 - d);
    }
    if (y > SH_Y0 && y < SH_Y1) {
        const sh = slantOf(t) * (y - SH_Y0);
        for (const [a, b] of SHAFTS)
            if (x > a + sh && x < b + sh) {
                l += 0.6;
                break;
            }
    }
    const sv = salvoOf(t);
    if (sv) l += 0.5 * Math.max(flashOf(sv.e), flashOf(sv.e - LOW_LAG));
    return l > 1 ? 1 : l;
}



function eyes(game) {
    const players = game && game.players;
    if (!players) return null;
    const net = game.online && game.net && game.net.playing ? game.net : null;
    if (net && typeof net.slot === 'number') return [players[net.slot | 0]];
    return players;
}

function inside(p, r) {
    return p && !p.dead && p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h + 4;
}


function lip(ctx, x, y, w, a) {
    ctx.fillStyle = 'rgba(16,14,18,0.85)';
    ctx.fillRect(x - 1, y - 2, w + 2, 2);
    ctx.fillStyle = `rgba(255,214,168,${a})`;
    ctx.fillRect(x + 1, y, w - 2, 3);
}


export default {
    name: N_('DREADNOUGHT'),
    images: Object.values(IMGS),
    music: 'galleon',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: SPAWN_X,
            y: MAIN - 54 - 6
        },
        {
            x: W - SPAWN_X,
            y: MAIN - 54 - 6
        },
    ],

    stims: [{
        x: 1940,
        y: LOWER
    }, {
        x: W - 1940,
        y: LOWER
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,
    opaqueBack: true,





    drawBack(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const th = rollOf(t);
        ctx.save();
        ctx.translate(MID, HZ);
        ctx.rotate(th);
        ctx.fillStyle = SKY_TOP;
        ctx.fillRect(-3400, -2400, 6800, 2400);
        ctx.fillStyle = SEA_DEEP;
        ctx.fillRect(-3400, -2, 6800, 2400);
        const sea = img('sea');
        if (sea) ctx.drawImage(sea, -SEA_W / 2, -HZ_K * SEA_H, SEA_W, SEA_H);
        else {
            ctx.fillStyle = 'rgb(230,150,100)';
            ctx.fillRect(-3400, -300, 6800, 300);
        }

        const sv = salvoOf(t);
        if (sv && tier < 2) {
            const e = sv.e - SPLASH_LAG;
            if (e > 0 && e < 2.4) {
                const sx = (hash(sv.n * 7919 + 13) - 0.5) * 4200;
                const col = unitGlow(ctx, c, 'splash', [
                    [0, 'rgba(255,240,225,0.9)'],
                    [0.6, 'rgba(240,215,200,0.4)'],
                    [1, 'rgba(240,215,200,0)']
                ]);
                const up = Math.min(1, e / 0.5),
                    fade = 1 - Math.max(0, (e - 0.6) / 1.8);
                ctx.globalAlpha = fade;
                for (let q = 0; q < 3; q++) {
                    const hgt = (34 + 10 * q) * up;
                    blob(ctx, col, sx + (q - 1) * 26, -hgt * 0.5, 13, hgt / 13 * 0.55);
                }
                ctx.globalAlpha = 1;
            }
        }
        ctx.restore();


        const NS = tier === 0 ? 28 : tier === 1 ? 16 : 8;
        const puff = unitGlow(ctx, c, 'fsmoke', [
            [0, 'rgba(66,58,66,0.6)'],
            [0.55, 'rgba(76,66,74,0.34)'],
            [1, 'rgba(80,70,76,0)']
        ]);
        for (let f = 0; f < FUNNELS.length; f++) {
            const [fx, fy] = FUNNELS[f];
            if (!inCull(game, fx - 1200, fy - 700, 1400, 760)) continue;
            for (let q = 0; q < NS; q++) {
                const j = q * (SMOKE.length / NS) | 0;
                const age = ((t * 0.075 + SMOKE[j * 3] + f * 0.37) % 1 + 1) % 1;
                const x = fx - age * 1050 + Math.sin(t * 0.5 + SMOKE[j * 3 + 1]) * 20 * age;
                const y = fy - 30 - Math.sqrt(age) * 520;
                const r = (50 + age * 280) * SMOKE[j * 3 + 2];
                ctx.globalAlpha = (1 - age) * Math.min(1, age * 12);
                blob(ctx, puff, x, y, r, 0.8);
            }
        }
        ctx.globalAlpha = 1;


        const sup = img('super');
        if (sup) {
            if (inCull(game, R.super[0], R.super[1], R.super[2], R.super[3])) ctx.drawImage(sup, R.super[0], R.super[1], R.super[2], R.super[3]);
        } else {
            ctx.fillStyle = '#5d636b';
            for (let i = 0; i < SLABS.length; i++) {
                const k = KIND[i];
                if (k === 'house' || k === 'bridge' || k === 'fctop') ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
            }
        }
        for (const [k, x, y, w, h, flip] of TURRETS) {
            if (!inCull(game, x, y, w, h)) continue;
            const im = img(k);
            if (!im) {
                ctx.fillStyle = '#5d636b';
                if (k === 'turret') ctx.fillRect(flip ? 0 : W - 300, WX - 360, 300, 360);
                continue;
            }
            if (k === 'turret') blit(ctx, im, x, y, w, h, flip);
            else {


                blitRows(ctx, im, R.turretx, x, y, TX_CUT, flip);
                const hx = flip ? W - 780 : 420;
                ctx.fillStyle = '#1b1d22';
                ctx.fillRect(hx + 8, TX_CUT, 344, WX - TX_CUT);
                ctx.fillStyle = '#2c2f36';
                for (let q = 0; q < 3; q++) ctx.fillRect(hx + 60 + q * 90, TX_CUT + 30, 54, 90);
                ctx.fillStyle = 'rgba(255,90,60,0.5)';
                ctx.fillRect(hx + 176, TX_CUT + 10, 8, 8);
            }
        }


        ctx.fillStyle = '#121418';
        ctx.fillRect(-900, WX, 900, H + 400 - WX);
        ctx.fillRect(W, WX, 900, H + 400 - WX);



        const hull = img('hull');
        const [hx, hy, hw, hh] = R.hull;
        if (hull) {
            const sh = (hy - WX) / hh * (hull.naturalHeight || hull.height),
                sw = hull.naturalWidth || hull.width;
            if (inCull(game, hx, WX, hw, hh + hy - WX)) {
                ctx.drawImage(hull, 0, 0, sw, sh, hx, WX, hw, hy - WX);
                ctx.drawImage(hull, hx, hy, hw, hh);
            }
            if (inCull(game, W - hx - hw, WX, hw, hh + hy - WX)) {
                ctx.save();
                ctx.translate(W, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(hull, 0, 0, sw, sh, hx, WX, hw, hy - WX);
                ctx.drawImage(hull, hx, hy, hw, hh);
                ctx.restore();
            }
        } else {
            ctx.fillStyle = '#5a6068';
            ctx.fillRect(0, hy, W, hh);
        }
    },





    drawSlabs(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        const steel = img('steel'),
            teak = img('teak'),
            grating = img('grating');


        for (let i = 0; i < n; i++) {
            const k = KIND[i];
            if (k !== 'deck' && k !== 'teak' && k !== 'floor') continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            const h = k === 'floor' ? FT : s.h;
            const x0 = k === 'floor' ? -900 : x,
                x1 = k === 'floor' ? W + 900 : x + s.w;
            if (!inCull(game, x0, y - 2, x1 - x0, h + 24)) continue;
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.fillRect(x0, y + h, x1 - x0, 10);
            ctx.fillRect(x0, y + h, x1 - x0, 20);
            ctx.fillStyle = '#121216';
            ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, h + 4);
            const im = k === 'teak' ? teak : steel;
            if (im) tileRun(ctx, im, DECK_TILE, x0, x1, y, h);
            else {
                ctx.fillStyle = k === 'teak' ? '#9a7048' : '#6a4a3e';
                ctx.fillRect(x0, y, x1 - x0, h);
            }
        }

        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (k === 'grating') {
                if (!inCull(game, x, y - GRATING_LIFT, s.w, GRATING_H)) continue;

                ctx.fillStyle = '#25282e';
                for (const px of [x + 30, x + s.w / 2 - 8, x + s.w - 46]) ctx.fillRect(px, y + 30, 16, FLOOR - y - 30);
                if (grating) ctx.drawImage(grating, x, y - GRATING_LIFT, s.w, GRATING_H);
                else {
                    ctx.fillStyle = '#50565e';
                    ctx.fillRect(x, y, s.w, s.h);
                }
                continue;
            }
            if (k === 'casemate') {

                if (!inCull(game, x - 80, y - 40, s.w + 160, s.h + 40)) continue;
                const out = SIDE[i] === 1 ? -1 : 1;
                ctx.strokeStyle = '#2b2e34';
                ctx.lineWidth = 12;
                ctx.beginPath();
                ctx.moveTo(x + s.w / 2, y + 30);
                ctx.lineTo(x + s.w / 2 + out * 140, y - 18);
                ctx.stroke();
                ctx.fillStyle = '#121216';
                ctx.fillRect(x - 2, y - 2, s.w + 4, s.h + 2);
                ctx.fillStyle = grad(ctx, c, 'shield', (g) => {
                    const lg = g.createLinearGradient(0, MAIN - 90, 0, MAIN);
                    lg.addColorStop(0, '#7b828b');
                    lg.addColorStop(1, '#4a4f57');
                    return lg;
                });
                ctx.fillRect(x, y, s.w, s.h);
                ctx.fillStyle = '#2b2e34';
                ctx.fillRect(x + s.w / 2 - 14, y + 22, 28, 16);
                ctx.fillStyle = 'rgba(20,20,26,0.6)';
                for (let u = x + 12; u < x + s.w - 6; u += 22) {
                    ctx.fillRect(u, y + 8, 4, 4);
                    ctx.fillRect(u, y + s.h - 12, 4, 4);
                }
                continue;
            }
            const pk = PROP[k];
            if (!pk) continue;
            if (!inCull(game, x, y - 20, s.w, s.h + 20)) continue;
            const im = img(pk);
            if (im) blit(ctx, im, x, y, s.w, s.h, SIDE[i] === 1 ? !FLIP_LEFT[pk] : SIDE[i] === 0 && !!FLIP_LEFT[pk]);
            else {
                ctx.fillStyle = '#5d636b';
                ctx.fillRect(x, y, s.w, s.h);
            }
            if (pk === 'turbine' && grating) ctx.drawImage(grating, x, y - GRATING_LIFT, s.w, s.w * GRATING_H / 680);
            if (pk === 'ammo') {

                ctx.fillStyle = '#121216';
                ctx.fillRect(x - 2, y - 2, s.w + 4, 16);
                ctx.fillStyle = '#5c626a';
                ctx.fillRect(x, y, s.w, 12);
            }
        }


        const lb = lightBuffer(c, t, tier);
        if (lb) {
            ctx.globalCompositeOperation = 'multiply';
            ctx.drawImage(lb, 0, LB_Y, W, LB_H);
            ctx.globalCompositeOperation = 'source-over';
        }


        for (let i = 0; i < n; i++) {
            const k = KIND[i];
            if (k === 'floor') continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x, y - 2, s.w, 6)) continue;
            lip(ctx, x, y, s.w, s.y <= WX ? 0.75 : 0.45);
        } {
            const s = slabs[0];
            if (s) lip(ctx, -900, s.y + (s.oy || 0), W + 1800, 0.35);
        }


        const halo = unitGlow(ctx, c, 'halo', [
            [0, 'rgba(255,220,160,0.55)'],
            [0.3, 'rgba(255,180,100,0.16)'],
            [1, 'rgba(255,160,70,0)']
        ]);
        for (let k = 0; k < LAMPS.length; k++) {
            const [lx, ly, hung] = LAMPS[k];
            if (!inCull(game, lx - 150, ly - 150, 300, 300)) continue;
            if (hung === 2) {

                ctx.fillStyle = '#2a2a30';
                ctx.fillRect(lx - 12, ly - 22, 24, 6);
                ctx.fillStyle = '#ffd890';
                ctx.fillRect(lx - 8, ly - 16, 16, 22);
                ctx.fillStyle = '#2a2a30';
                ctx.fillRect(lx - 9, ly - 6, 18, 2);
                ctx.fillRect(lx - 1, ly - 16, 2, 22);
            } else if (hung) {
                ctx.fillStyle = '#16161a';
                ctx.fillRect(lx - 1.5, ly - ROPE - 30, 3, ROPE);
                ctx.fillStyle = '#2a2a30';
                ctx.fillRect(lx - 14, ly - 34, 28, 8);
                ctx.fillStyle = '#ffd890';
                ctx.fillRect(lx - 9, ly - 26, 18, 24);
                ctx.fillStyle = '#2a2a30';
                ctx.fillRect(lx - 10, ly - 18, 20, 2);
                ctx.fillRect(lx - 1, ly - 26, 2, 24);
            }
            if (tier < 2) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = flicker(t, k) * 0.85;
                blob(ctx, halo, lx, hung === 1 ? ly - 14 : ly, 120);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }


        {
            const sl = slantOf(t),
                dy = SH_Y1 - SH_Y0;
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = grad(ctx, c, 'beam', (g) => {
                const lg = g.createLinearGradient(0, SH_Y0, 0, SH_Y1);
                lg.addColorStop(0, 'rgba(255,190,140,0.16)');
                lg.addColorStop(0.6, 'rgba(255,170,120,0.06)');
                lg.addColorStop(1, 'rgba(255,160,110,0.02)');
                return lg;
            });
            for (const [a, b] of SHAFTS) {
                if (!inCull(game, a + sl * dy, SH_Y0, b - a - sl * dy, dy)) continue;
                for (const inset of [0, 60]) {
                    ctx.beginPath();
                    ctx.moveTo(a + inset, SH_Y0);
                    ctx.lineTo(b - inset, SH_Y0);
                    ctx.lineTo(b - inset + sl * dy, SH_Y1);
                    ctx.lineTo(a + inset + sl * dy, SH_Y1);
                    ctx.closePath();
                    ctx.fill();
                }
            }
            ctx.globalCompositeOperation = 'source-over';
        }


        const sv = salvoOf(t);
        if (sv && sv.e < 4.5) {
            const dir = sv.side ? -1 : 1;
            const NP = tier === 0 ? 10 : tier === 1 ? 6 : 3;
            const smoke = unitGlow(ctx, c, 'gsmoke', [
                [0, 'rgba(196,172,156,0.5)'],
                [0.55, 'rgba(160,140,130,0.26)'],
                [1, 'rgba(140,124,118,0)']
            ]);
            const fire = unitGlow(ctx, c, 'mflash', [
                [0, 'rgba(255,250,220,1)'],
                [0.25, 'rgba(255,200,110,0.85)'],
                [0.6, 'rgba(255,120,40,0.35)'],
                [1, 'rgba(255,90,20,0)']
            ]);
            for (let g = 0; g < 2; g++) {
                const e = sv.e - (g ? LOW_LAG : 0);
                if (e < 0) continue;
                for (const [mx0, my] of MUZZLES[g]) {
                    const mx = sv.side ? W - mx0 : mx0;
                    const dx = BDX * dir,
                        dy = BDY;

                    if (e < 4.5) {
                        for (let q = 0; q < NP; q++) {
                            const sp = PUFFS[q * 4],
                                spr = PUFFS[q * 4 + 1],
                                sz = PUFFS[q * 4 + 2];
                            const go = sp * (1 - Math.exp(-e * 2.4)) / 2.4;
                            const px = mx + (dx - dy * spr) * go - 30 * e;
                            const py = my + (dy + dx * spr) * go - 18 * e;
                            const r = (16 + 52 * Math.sqrt(e)) * sz;
                            ctx.globalAlpha = Math.max(0, 1 - e / 4.5) * Math.min(1, e * 8 + 0.2);
                            blob(ctx, smoke, px, py, r);
                        }
                        ctx.globalAlpha = 1;
                    }
                    const f = flashOf(e);
                    if (f > 0) {
                        ctx.globalCompositeOperation = 'lighter';
                        ctx.globalAlpha = f;
                        blob(ctx, fire, mx + dx * 60, my + dy * 60, 90 + 110 * f);
                        ctx.save();
                        ctx.translate(mx + dx * 150, my + dy * 150);
                        ctx.rotate(Math.atan2(dy, dx));
                        ctx.scale(240 * f + 60, 55 * f + 16);
                        ctx.fillStyle = fire;
                        ctx.fillRect(-1, -1, 2, 2);
                        ctx.restore();
                        ctx.globalAlpha = 1;
                        ctx.globalCompositeOperation = 'source-over';
                    }
                }
            }

            const f = Math.max(flashOf(sv.e), flashOf(sv.e - LOW_LAG));
            if (f > 0 && tier < 2) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = f * 0.5;
                blob(ctx, unitGlow(ctx, c, 'wash', [
                        [0, 'rgba(255,170,100,0.5)'],
                        [1, 'rgba(255,120,60,0)']
                    ]),
                    sv.side ? W - 700 : 700, 900, 1300, 0.6);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }
    },




    drawFront(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const players = game && game.players;


        if (players && tier < 2) {
            const shade = unitGlow(ctx, c, 'shade', [
                [0, 'rgba(52,50,62,1)'],
                [0.75, 'rgba(52,50,62,0.85)'],
                [1, 'rgba(255,255,255,0)']
            ]);
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                const r = p.radius || 54;
                if (!inCull(game, p.x - r * 2, p.y - r * 2, r * 4, r * 4)) continue;
                const l = lightAt(p.x, p.y, t);
                if (l >= 0.95) continue;
                ctx.globalCompositeOperation = 'multiply';
                ctx.globalAlpha = 0.5 * (1 - l);
                blob(ctx, shade, p.x, p.y, r * 1.3);
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1;
            }
        }


        const ey = eyes(game);
        let dt = c.waT < 0 ? 0 : t - c.waT;
        if (!(dt >= 0) || dt > 0.25) dt = 0.25;
        c.waT = t;
        const sv = salvoOf(t);
        const fl = sv ? Math.max(flashOf(sv.e), flashOf(sv.e - LOW_LAG)) : 0;
        for (let k = 0; k < ROOMS.length; k++) {
            const rm = ROOMS[k];
            let inRoom = false;
            if (ey)
                for (let i = 0; i < ey.length; i++)
                    if (inside(ey[i], rm)) {
                        inRoom = true;
                        break;
                    }
            const to = inRoom ? 0.3 : 1;
            c.wa[k] += (to - c.wa[k]) * Math.min(1, dt * 9);
            if (!inCull(game, rm.x, rm.y, rm.w, rm.h)) continue;
            const im = img(rm.k);
            ctx.globalAlpha = c.wa[k];
            if (rm.k === 'turretx') {
                const x = rm.flip ? W - R.turretx[0] - R.turretx[2] : R.turretx[0];
                if (im) blitRows(ctx, im, R.turretx, x, TX_CUT, WX, rm.flip);
                else {
                    ctx.fillStyle = '#5d636b';
                    ctx.fillRect(rm.x, rm.y, rm.w, rm.h);
                }
            } else {
                if (im) blit(ctx, im, rm.x, rm.y, rm.w, rm.h, rm.flip);
                else {
                    ctx.fillStyle = '#4a4e56';
                    ctx.fillRect(rm.x, rm.y, rm.w, rm.h);
                }

                ctx.globalCompositeOperation = 'multiply';
                ctx.fillStyle = rm.k === 'magazine' ? 'rgb(80,78,96)' : 'rgb(88,84,100)';
                ctx.globalAlpha = c.wa[k] * (1 - fl * 0.5);
                ctx.fillRect(rm.x, rm.y, rm.w, rm.h);
                ctx.globalCompositeOperation = 'source-over';
                if (rm.k === 'wardroom') {

                    ctx.globalCompositeOperation = 'lighter';
                    ctx.globalAlpha = c.wa[k] * 0.7;
                    const wx = rm.flip ? rm.x + rm.w - 80 : rm.x + 80;
                    blob(ctx, unitGlow(ctx, c, 'wwin', [
                        [0, 'rgba(255,170,110,0.5)'],
                        [1, 'rgba(255,120,60,0)']
                    ]), wx, rm.y + 99, 70);
                    ctx.globalCompositeOperation = 'source-over';
                }
            }
            ctx.globalAlpha = 1;
        }

        frame(ctx, W, H, PAL.edge);
    },
};
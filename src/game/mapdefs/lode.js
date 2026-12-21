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

let _seed = 0x10DE | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const S = 1120,
    L1 = 1480,
    L2 = 1840,
    L3 = 2200;
const T = 80;

const PAL = {
    accent: '#ffc861',
    slab: '#8a6a48',
    slabShade: '#2a1f18',
    sky: '#a9bfd8',
    edge: 'rgba(255,230,190,0.10)',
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
    y: L3,
    w: W,
    h: H - L3
}, 'floor');
pair({
    x: 0,
    y: L3 - 180,
    w: 370,
    h: 180
}, 'crib');
single({
    x: 2020,
    y: L3 - 180,
    w: 360,
    h: 180
}, 'cage');
pair({
    x: 1300,
    y: L3 - 90,
    w: 120,
    h: 90
}, 'truck');
pair({
    x: 520,
    y: L2,
    w: 1320,
    h: T
}, 'slate');
pair({
    x: 860,
    y: L2 - 90,
    w: 120,
    h: 90
}, 'truck');
pair({
    x: 1250,
    y: L2 - 180,
    w: 220,
    h: 180
}, 'crib');
pair({
    x: 0,
    y: L1,
    w: 1100,
    h: T
}, 'clay');
single({
    x: 1620,
    y: L1,
    w: 1160,
    h: T
}, 'clay');
pair({
    x: 0,
    y: L1 - 180,
    w: 370,
    h: 180
}, 'pile');
single({
    x: 2020,
    y: L1 - 180,
    w: 360,
    h: 180
}, 'cage');
pair({
    x: 520,
    y: S,
    w: 1320,
    h: T
}, 'soil');
pair({
    x: 1150,
    y: S - 90,
    w: 120,
    h: 90
}, 'truck');
single({
    x: 1760,
    y: S - 180,
    w: 880,
    h: 30
}, 'beam');
single({
    x: 2000,
    y: S - 360,
    w: 400,
    h: 30
}, 'beam');

const SPAWN_X = 720;




const IMGS = {};
for (const k of ['surface', 'under', 'soil', 'clay', 'slate', 'bed', 'beam', 'post', 'cage', 'crib',
        'pile', 'truck', 'sheave'
    ]) IMGS[k] = `assets/maps/lode-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}


const SURF = [0, -120, 4400, 1240];
const UNDER = [0, S, 2200, 1380];
const SKY_TOP = 'rgb(176,192,214)';
const STRIP_TILE = 640;
const BEAM_TILE = 350;
const STRIP = {
    soil: 'soil',
    clay: 'clay',
    slate: 'slate',
    floor: 'bed'
};
const PROP = {
    crib: 'crib',
    pile: 'pile',
    truck: 'truck',
    cage: 'cage'
};


const DEPTH = (yBottom) => (yBottom <= S + 1 ? 0 : yBottom <= L1 + 1 ? 0.16 : yBottom <= L2 + 1 ? 0.26 : 0.34);


const CANDLES = [
    [697, 1318],
    [1149, 1338],
    [1499, 1330],
    [296, 1675],
    [895, 1690],
    [1395, 1712],
    [1802, 1670],
    [295, 2048],
    [1099, 2061],
    [1805, 2042]
];
const LAMPS = [];
for (const [x, y] of CANDLES) {
    LAMPS.push([x, y]);
    LAMPS.push([W - x, y]);
}


const SHAFTS = [
    [0, 520, L1],
    [1840, 2560, L1],
    [W - 520, W, L1]
];


const LEGS = [
    [1772, 1802, S - 150, S],
    [W - 1802, W - 1772, S - 150, S],
    [2012, 2040, S - 330, S - 180],
    [W - 2040, W - 2012, S - 330, S - 180]
];
const WHEEL_R = 100,
    WHEEL_Y = S - 360 - WHEEL_R - 8;
const WHEELS = [MID - WHEEL_R, MID + WHEEL_R];

const SHEAR = {
    a: [-30, S],
    b: [545, S],
    top: [258, 600]
};


const CHIMNEY = [729, 352];


const SMOKE = [];
for (let q = 0; q < 22; q++) SMOKE.push(q / 22 + rr(-0.015, 0.015), rnd() * TAU, rr(0.8, 1.25));

const DUST = [];
for (let q = 0; q < 20; q++) DUST.push(rnd(), rnd(), rr(0.4, 1), rr(1.4, 3));




function cache(map) {
    return once(map, () => ({
        lbAt: -1,
        tint: {}
    }));
}
const tierOf = (game) => (game && game.q && game.q.tier) || 0;
const timeOf = (game) => (game && game.time && game.time.elapsed) || 0;

function flicker(t, k) {
    return 0.88 + 0.07 * Math.sin(t * 6.1 + k * 1.9) + 0.05 * Math.sin(t * 13.3 + k * 3.1);
}

const WIND_P = 16,
    WIND_D = 7,
    WIND_TURNS = 2.5;

function windOf(t) {
    const n = Math.floor(t / WIND_P),
        u = t - n * WIND_P;
    const f = u < WIND_D ? (1 - Math.cos(Math.PI * u / WIND_D)) / 2 : 1;
    return WIND_TURNS * TAU * ((n & 1) ? 1 - f : f);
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

function timber(ctx, im, x0, y0, x1, y1, w) {
    const dx = x1 - x0,
        dy = y1 - y0,
        len = Math.sqrt(dx * dx + dy * dy);
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.fillStyle = '#1a120c';
    ctx.fillRect(-1, -w / 2 - 2, len + 2, w + 4);
    if (im) {
        const iw = im.naturalWidth || im.width,
            ih = im.naturalHeight || im.height;
        const sw = Math.min(iw, len / w * ih);
        ctx.drawImage(im, 0, 0, sw, ih, 0, -w / 2, len, w);
    } else {
        ctx.fillStyle = '#6e4c2e';
        ctx.fillRect(0, -w / 2, len, w);
    }
    ctx.restore();
}

function tinted(c, key, im, d) {
    if (!d || typeof document === 'undefined') return im;
    const k = key + '|' + d;
    let cv = c.tint[k];
    if (cv && cv.src === im) return cv;
    try {
        cv = document.createElement('canvas');
        cv.width = im.naturalWidth || im.width;
        cv.height = im.naturalHeight || im.height;
        const g = cv.getContext('2d');
        g.drawImage(im, 0, 0, cv.width, cv.height);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = `rgba(14,12,20,${d})`;
        g.fillRect(0, 0, cv.width, cv.height);
        cv.src = im;
        c.tint[k] = cv;
        return cv;
    } catch (e) {
        return im;
    }
}







const LB_S = 1 / 8,
    LB_Y = S,
    LB_H = 1400;
const LW = Math.ceil(W * LB_S),
    LH = Math.ceil(LB_H * LB_S);
const AMB = 'rgb(58,60,82)';
const AMB_L = 0.24;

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
    g.fillRect(-20, S, W + 40, H + 100 - S);

    g.fillStyle = 'rgb(30,30,42)';
    g.fillRect(560, L2 + T, 420, L3 - L2 - T);
    g.fillRect(W - 980, L2 + T, 420, L3 - L2 - T);


    g.globalCompositeOperation = 'lighter';
    for (const [a, b, y1] of SHAFTS) {
        const lg = g.createLinearGradient(0, S, 0, y1 + 40);
        lg.addColorStop(0, 'rgba(200,198,176,1)');
        lg.addColorStop(0.55, 'rgba(120,124,118,0.7)');
        lg.addColorStop(1, 'rgba(60,62,66,0)');
        g.fillStyle = lg;
        g.fillRect(a, S, b - a, y1 + 40 - S);
        const sp = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        sp.addColorStop(0, 'rgba(120,124,124,0.75)');
        sp.addColorStop(1, 'rgba(0,0,0,0)');
        for (const x of [a, b])
            if (x > 0 && x < W) blob(g, sp, x, y1 - 60, 300, 0.55);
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

    const every = tier === 0 ? 0 : tier === 1 ? 1 / 30 : 1 / 15;
    if (c.lbAt >= 0 && t >= c.lbAt && t - c.lbAt <= every) return c.lb;
    c.lbAt = t;
    const g = c.lbg;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.drawImage(c.base, 0, 0);
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);
    g.globalCompositeOperation = 'lighter';
    const lamp = unitGlow(g, c, 'lamp', [
        [0, 'rgba(255,205,140,0.95)'],
        [0.2, 'rgba(225,160,95,0.62)'],
        [0.55, 'rgba(140,96,58,0.26)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    for (let k = 0; k < LAMPS.length; k++) {
        g.globalAlpha = flicker(t, k);
        blob(g, lamp, LAMPS[k][0], LAMPS[k][1] + 20, 330);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return c.lb;
}

function lightAt(x, y, t) {
    if (y < S + 30) return 1;
    let l = AMB_L;
    for (const [a, b, y1] of SHAFTS) {
        if (x > a - 120 && x < b + 120 && y < y1) {
            l += 0.75 * (1 - (y - S) / (y1 - S)) + 0.2;
            break;
        }
    }
    for (let k = 0; k < LAMPS.length; k++) {
        const dx = x - LAMPS[k][0],
            dy = y - LAMPS[k][1] - 40;
        if (dx > 330 || dx < -330 || dy > 330 || dy < -330) continue;
        const d = Math.sqrt(dx * dx + dy * dy) / 330;
        if (d < 1) l += 0.7 * (1 - d) * (1 - d);
    }
    return l > 1 ? 1 : l;
}


function lip(ctx, x, y, w, a) {
    ctx.fillStyle = 'rgba(16,12,10,0.85)';
    ctx.fillRect(x - 1, y - 2, w + 2, 2);
    ctx.fillStyle = `rgba(255,224,176,${a})`;
    ctx.fillRect(x + 1, y, w - 2, 3);
}


export default {
    name: N_('THE MOTHER LODE'),
    images: Object.values(IMGS),
    music: 'forge',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: SPAWN_X,
            y: L1 - 54 - 6
        },
        {
            x: W - SPAWN_X,
            y: L1 - 54 - 6
        },
    ],

    stims: [{
        x: 1150,
        y: L2
    }, {
        x: W - 1150,
        y: L2
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,
    opaqueBack: true,





    drawBack(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);


        ctx.fillStyle = SKY_TOP;
        ctx.fillRect(-900, -2400, W + 1800, 2400 + SURF[1] + 4);
        const sf = img('surface');
        if (sf) {
            const sw = sf.naturalWidth || sf.width,
                sh = sf.naturalHeight || sf.height;
            if (inCull(game, SURF[0], SURF[1], SURF[2], SURF[3])) ctx.drawImage(sf, SURF[0], SURF[1], SURF[2], SURF[3]);
            if (inCull(game, -900, SURF[1], 900, SURF[3])) ctx.drawImage(sf, 0, 0, 2, sh, -900, SURF[1], 900, SURF[3]);
            if (inCull(game, W, SURF[1], 900, SURF[3])) ctx.drawImage(sf, sw - 2, 0, 2, sh, W, SURF[1], 900, SURF[3]);
        } else {
            const lg = grad(ctx, c, 'skyfb', (g) => {
                const l = g.createLinearGradient(0, -200, 0, S);
                l.addColorStop(0, '#9ab6d8');
                l.addColorStop(1, '#ecdcc0');
                return l;
            });
            ctx.fillStyle = lg;
            ctx.fillRect(-900, SURF[1], W + 1800, S - SURF[1]);
        }


        if (inCull(game, CHIMNEY[0] - 200, CHIMNEY[1] - 900, 1500, 1000)) {
            const NS = tier === 0 ? 22 : tier === 1 ? 12 : 6;
            const puff = unitGlow(ctx, c, 'smoke', [
                [0, 'rgba(206,208,214,0.55)'],
                [0.55, 'rgba(200,202,210,0.3)'],
                [1, 'rgba(196,200,210,0)']
            ]);
            for (let q = 0; q < NS; q++) {
                const j = q * (SMOKE.length / NS) | 0;
                const age = ((t * 0.06 + SMOKE[j * 3]) % 1 + 1) % 1;
                const x = CHIMNEY[0] + age * 900 + Math.sin(t * 0.4 + SMOKE[j * 3 + 1]) * 18 * age;
                const y = CHIMNEY[1] - 10 - Math.sqrt(age) * 560;
                const r = (24 + age * 190) * SMOKE[j * 3 + 2];
                ctx.globalAlpha = (1 - age) * Math.min(1, age * 10);
                blob(ctx, puff, x, y, r, 0.8);
            }
            ctx.globalAlpha = 1;
        }


        const post = img('post'),
            sheave = img('sheave');
        for (let side = 0; side < 2; side++) {
            const fx = (x) => (side ? W - x : x);
            if (!inCull(game, fx(side ? SHEAR.b[0] : SHEAR.a[0]) - 20, SHEAR.top[1] - 60, 620, S - SHEAR.top[1] + 200)) continue;
            timber(ctx, post, fx(SHEAR.a[0]), SHEAR.a[1], fx(SHEAR.top[0]), SHEAR.top[1], 24);
            timber(ctx, post, fx(SHEAR.b[0]), SHEAR.b[1], fx(SHEAR.top[0]), SHEAR.top[1], 24);
            if (sheave) {
                ctx.save();
                ctx.translate(fx(SHEAR.top[0]), SHEAR.top[1]);
                ctx.rotate(side ? -windOf(t + 5) * 2 : windOf(t + 5) * 2);
                ctx.drawImage(sheave, -36, -36, 72, 72);
                ctx.restore();
            }
        }



        if (inCull(game, 1700, WHEEL_Y - WHEEL_R - 20, 1000, S - WHEEL_Y + WHEEL_R + 200)) {
            for (const [x0, x1, y0, y1] of LEGS) timber(ctx, post, (x0 + x1) / 2, y1, (x0 + x1) / 2, y0, x1 - x0);

            for (const wx of WHEELS) timber(ctx, post, wx, S - 360, wx, WHEEL_Y, 22);
            const a = windOf(t);
            for (let k = 0; k < 2; k++) {
                const wx = WHEELS[k];
                if (sheave) {
                    ctx.save();
                    ctx.translate(wx, WHEEL_Y);
                    ctx.rotate(k ? -a : a);
                    ctx.drawImage(sheave, -WHEEL_R, -WHEEL_R, WHEEL_R * 2, WHEEL_R * 2);
                    ctx.restore();
                } else {
                    ctx.strokeStyle = '#3a3634';
                    ctx.lineWidth = 10;
                    ctx.beginPath();
                    ctx.arc(wx, WHEEL_Y, WHEEL_R - 6, 0, TAU);
                    ctx.stroke();
                }
            }
        }



        ctx.fillStyle = '#100e12';
        ctx.fillRect(-900, S, 900, H + 400 - S);
        ctx.fillRect(W, S, 900, H + 400 - S);
        const un = img('under');
        const [ux, uy, uw, uh] = UNDER;
        if (un) {
            if (inCull(game, ux, uy, uw, uh)) ctx.drawImage(un, ux, uy, uw, uh);
            if (inCull(game, W - ux - uw, uy, uw, uh)) {
                ctx.save();
                ctx.translate(W, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(un, ux, uy, uw, uh);
                ctx.restore();
            }
        } else {
            ctx.fillStyle = '#3a3640';
            ctx.fillRect(0, uy, W, uh);
        }


        const mist = grad(ctx, c, 'mist', (g) => {
            const lg = g.createLinearGradient(0, S - 40, 0, S + 120);
            lg.addColorStop(0, 'rgba(176,186,200,0)');
            lg.addColorStop(0.25, 'rgba(176,186,200,0.75)');
            lg.addColorStop(1, 'rgba(120,128,140,0)');
            return lg;
        });
        ctx.fillStyle = mist;
        for (const [a, b] of SHAFTS)
            if (inCull(game, a, S - 40, b - a, 160)) ctx.fillRect(a, S - 40, b - a, 160);


        ctx.fillStyle = '#20180f';
        if (inCull(game, MID - 4, WHEEL_Y, 8, L3 - WHEEL_Y)) {
            ctx.fillRect(MID - 2, WHEEL_Y, 4, L1 - 180 - WHEEL_Y);
            ctx.fillRect(MID - 2, L1 + T, 4, L3 - 180 - L1 - T);
        }
        for (const x of [SHEAR.top[0], W - SHEAR.top[0]]) {
            if (inCull(game, x - 4, SHEAR.top[1], 8, L1 - 180 - SHEAR.top[1])) ctx.fillRect(x - 1.5, SHEAR.top[1] + 30, 3, L1 - 180 - SHEAR.top[1] - 30);
        }


        const lb = lightBuffer(c, t, tier);
        if (lb) {
            ctx.globalCompositeOperation = 'multiply';
            ctx.drawImage(lb, 0, LB_Y, W, LB_H);
            ctx.globalCompositeOperation = 'source-over';
        }
    },





    drawSlabs(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);


        for (let i = 0; i < n; i++) {
            const k = KIND[i];
            const sk = STRIP[k];
            if (!sk) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            const fl = k === 'floor';
            const x0 = fl ? -900 : x,
                x1 = fl ? W + 900 : x + s.w;
            if (!inCull(game, x0, y - 2, x1 - x0, (fl ? H + 400 - y : T + 26))) continue;
            if (fl) {

                ctx.fillStyle = grad(ctx, c, 'deep', (g) => {
                    const lg = g.createLinearGradient(0, y + T, 0, H);
                    lg.addColorStop(0, '#2a2628');
                    lg.addColorStop(1, '#0e0c0e');
                    return lg;
                });
                ctx.fillRect(x0, y + T, x1 - x0, H + 400 - y - T);
            } else {
                ctx.fillStyle = 'rgba(0,0,0,0.3)';
                ctx.fillRect(x0, y + T, x1 - x0, 10);
                ctx.fillRect(x0, y + T, x1 - x0, 22);
            }
            ctx.fillStyle = '#120e0c';
            ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, fl ? T + 2 : T + 4);
            const im = img(sk);
            if (im) tileRun(ctx, im, STRIP_TILE, x0, x1, y, T);
            else {
                ctx.fillStyle = k === 'soil' ? '#6a3a26' : k === 'clay' ? '#a8763a' : k === 'slate' ? '#5c6470' : '#3a3a40';
                ctx.fillRect(x0, y, x1 - x0, T);
            }
            const d = DEPTH(y);
            if (d) {
                ctx.fillStyle = `rgba(14,12,20,${d})`;
                ctx.fillRect(x0, y, x1 - x0, T);
            }
        }

        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            const pk = PROP[k];
            if (!pk) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x - 4, y - 4, s.w + 8, s.h + 8)) continue;
            const d = DEPTH(y + s.h);
            if (pk === 'cage') {

                ctx.fillStyle = 'rgba(12,10,12,0.78)';
                ctx.fillRect(x + 4, y + 4, s.w - 8, s.h - 6);
            }
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.fillRect(x - 6, y + s.h - 6, s.w + 12, 8);
            const im = img(pk);
            if (im) {
                const ti = tinted(c, pk, im, d);

                const nc = s.w > 300 ? 2 : 1,
                    cw = s.w / nc;
                for (let q = 0; q < nc; q++) {
                    if (SIDE[i] === 1 && pk !== 'cage') {
                        ctx.save();
                        ctx.translate(x + (q + 1) * cw, y);
                        ctx.scale(-1, 1);
                        ctx.drawImage(ti, 0, 0, cw, s.h);
                        ctx.restore();
                    } else ctx.drawImage(ti, x + q * cw, y, cw, s.h);
                }
            } else {
                ctx.fillStyle = pk === 'truck' ? '#5a4a40' : pk === 'cage' ? '#4a4a50' : '#7a5a3a';
                ctx.fillRect(x, y, s.w, s.h);
            }
        }

        const beam = img('beam');
        for (let i = 0; i < n; i++) {
            if (KIND[i] !== 'beam') continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x - 4, y - 4, s.w + 8, s.h + 30)) continue;
            ctx.fillStyle = 'rgba(30,24,20,0.25)';
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 14);
            ctx.fillStyle = '#16100b';
            ctx.fillRect(x - 2, y - 2, s.w + 4, s.h + 4);
            if (beam) tileRun(ctx, beam, BEAM_TILE, x, x + s.w, y, s.h);
            else {
                ctx.fillStyle = '#7a5434';
                ctx.fillRect(x, y, s.w, s.h);
            }

            ctx.fillStyle = '#2a2420';
            for (const [x0, x1] of LEGS) {
                const bx = (x0 + x1) / 2;
                if (bx > x && bx < x + s.w) ctx.fillRect(bx - 4, y + s.h / 2 - 4, 8, 8);
            }
        }


        for (let i = 1; i < n; i++) {
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x, y - 2, s.w, 6)) continue;
            lip(ctx, x, y, s.w, y <= S ? 0.8 : 0.5);
        } {
            const s = slabs[0];
            if (s) lip(ctx, -900, s.y + (s.oy || 0), W + 1800, 0.4);
        }


        if (tier < 2) {
            const halo = unitGlow(ctx, c, 'halo', [
                [0, 'rgba(255,214,150,0.5)'],
                [0.3, 'rgba(255,176,96,0.15)'],
                [1, 'rgba(255,150,70,0)']
            ]);
            ctx.globalCompositeOperation = 'lighter';
            for (let k = 0; k < LAMPS.length; k++) {
                const [lx, ly] = LAMPS[k];
                if (!inCull(game, lx - 130, ly - 130, 260, 260)) continue;
                ctx.globalAlpha = flicker(t, k) * 0.8;
                blob(ctx, halo, lx, ly - 6, 110);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        {
            const haze = grad(ctx, c, 'haze', (g) => {
                const lg = g.createLinearGradient(0, S, 0, L1);
                lg.addColorStop(0, 'rgba(236,232,214,0.13)');
                lg.addColorStop(1, 'rgba(236,232,214,0)');
                return lg;
            });
            ctx.globalCompositeOperation = 'lighter';
            for (const [a, b, y1] of SHAFTS) {
                if (!inCull(game, a, S, b - a, y1 - S)) continue;
                ctx.fillStyle = haze;
                ctx.fillRect(a, S, b - a, y1 - S);
                if (tier === 0) {
                    ctx.fillStyle = 'rgba(255,246,220,0.5)';
                    for (let q = 0; q < DUST.length; q += 4) {
                        const u = DUST[q],
                            ph = DUST[q + 1],
                            sp = DUST[q + 2],
                            sz = DUST[q + 3];
                        const yy = S + ((ph * (y1 - S) + t * 14 * sp) % (y1 - S));
                        const xx = a + 20 + u * (b - a - 40) + Math.sin(t * 0.7 * sp + q) * 14;
                        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.3 + q);
                        ctx.fillRect(xx, yy, sz, sz);
                    }
                    ctx.globalAlpha = 1;
                }
            }
            ctx.globalCompositeOperation = 'source-over';
        }
    },




    drawFront(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const players = game && game.players;
        if (players && tier < 2) {
            const shade = unitGlow(ctx, c, 'shade', [
                [0, 'rgba(56,56,74,1)'],
                [0.75, 'rgba(56,56,74,0.85)'],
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
                ctx.globalAlpha = 0.4 * (1 - l);
                blob(ctx, shade, p.x, p.y, r * 1.3);
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1;
            }
        }
        frame(ctx, W, H, PAL.edge);
    },
};
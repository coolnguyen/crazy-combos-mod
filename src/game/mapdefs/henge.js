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

let _seed = 0x4E6E | 0;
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
    accent: '#ffcf7a',
    slab: '#8c8780',
    slabShade: '#2a2622',
    sky: '#e8b884',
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
}, 'chalk');
pair({
    x: 0,
    y: L3 - 180,
    w: 370,
    h: 180
}, 'sled');
single({
    x: 2020,
    y: L3 - 180,
    w: 360,
    h: 180
}, 'altar');
pair({
    x: 1300,
    y: L3 - 90,
    w: 120,
    h: 90
}, 'bluestone');
pair({
    x: 520,
    y: L2,
    w: 1320,
    h: T
}, 'lintel');
pair({
    x: 860,
    y: L2 - 90,
    w: 120,
    h: 90
}, 'bluestone');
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
}, 'lintel');
single({
    x: 1620,
    y: L1,
    w: 1160,
    h: T
}, 'lintel');
pair({
    x: 0,
    y: L1 - 180,
    w: 370,
    h: 180
}, 'crib');
single({
    x: 2020,
    y: L1 - 180,
    w: 360,
    h: 180
}, 'altar');
pair({
    x: 520,
    y: S,
    w: 1320,
    h: T
}, 'lintel');
pair({
    x: 1150,
    y: S - 90,
    w: 120,
    h: 90
}, 'bluestone');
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



const FIRES = [{
        type: 'lava',
        x: 700,
        y: L3 - 36,
        w: 90,
        h: 36,
        draw: false
    },
    {
        type: 'lava',
        x: W - 790,
        y: L3 - 36,
        w: 90,
        h: 36,
        draw: false
    },
];




const IMGS = {};
for (const k of ['plain', 'lintel', 'chalk', 'beam', 'sled', 'altar', 'crib', 'bluestone', 'upright',
        'mammoth'
    ]) IMGS[k] = `assets/maps/henge-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const PLATE = [0, -433.3, 4400, 2933.3];
const SKY_TOP = 'rgb(80,101,132)';
const STRIP_TILE = 560;
const STRIP = {
    lintel: 'lintel',
    beam: 'beam'
};
const PROP = {
    sled: 'sled',
    altar: 'altar',
    crib: 'crib',
    bluestone: 'bluestone'
};
const FLAT_TOP = {
    sled: true,
    altar: true,
    crib: true
};
const ASPECT = {
    upright: 0.2418,
    mammoth: 1.5396
};
const HAZE = 'rgba(236,200,150,';


const SUN = [2200, 1812];

const UPRIGHTS = [
    [540, L2 + T, L3],
    [1740, L2 + T, L3],
    [1000, L1 + T, L2],
    [1640, L1 + T, L2],
    [540, S + T, L1],
    [1740, S + T, L1]
];
const UP_W = 84;

const HERD = [
    [0, 300],
    [-330, 250],
    [-560, 210]
];
const HERD_P = 80,
    HERD_WALK = 56;

const SMOKE = [];
for (let q = 0; q < 12; q++) SMOKE.push(q / 12 + rr(-0.02, 0.02), rnd() * TAU, rr(0.8, 1.25));
const SPARKS = [];
for (let q = 0; q < 10; q++) SPARKS.push(rnd(), rr(-1, 1), rr(0.7, 1.3));

const TONGUES = [
    [-26, 0.7, 0.3],
    [-8, 1, 1.7],
    [12, 0.85, 4.1],
    [28, 0.6, 2.6]
];




function cache(map) {
    return once(map, () => ({
        tint: {}
    }));
}
const tierOf = (game) => (game && game.q && game.q.tier) || 0;
const timeOf = (game) => (game && game.time && game.time.elapsed) || 0;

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

function hazed(c, key, im, d) {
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
        g.fillStyle = HAZE + d + ')';
        g.fillRect(0, 0, cv.width, cv.height);
        cv.src = im;
        c.tint[k] = cv;
        return cv;
    } catch (e) {
        return im;
    }
}

function sprite(ctx, im, x, yb, w, aspect, flip) {
    const h = w / aspect;
    if (flip) {
        ctx.save();
        ctx.translate(x + w, yb - h);
        ctx.scale(-1, 1);
        ctx.drawImage(im, 0, 0, w, h);
        ctx.restore();
    } else ctx.drawImage(im, x, yb - h, w, h);
}

function lip(ctx, x, y, w, a) {
    ctx.fillStyle = 'rgba(24,18,14,0.85)';
    ctx.fillRect(x - 1, y - 3, w + 2, 3);
    ctx.fillStyle = `rgba(255,232,190,${a})`;
    ctx.fillRect(x + 1, y, w - 2, 3);
}

function herdAt(t) {
    const n = Math.floor(t / HERD_P),
        u = t - n * HERD_P;
    if (u > HERD_WALK) return null;
    const f = u / HERD_WALK;
    const x0 = -400,
        x1 = W + 1000;
    return (n & 1) ? [W - (x0 + (x1 - x0) * f), true] : [x0 + (x1 - x0) * f, false];
}


export default {
    name: N_('STONEHENGE'),
    images: Object.values(IMGS),
    music: 'garden',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,
    zones: FIRES,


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
        ctx.fillRect(-900, -2400, W + 1800, 2400 + PLATE[1] + 4);
        const pl = img('plain');
        if (pl) {
            const sw = pl.naturalWidth || pl.width,
                sh = pl.naturalHeight || pl.height;
            if (inCull(game, PLATE[0], PLATE[1], PLATE[2], PLATE[3])) ctx.drawImage(pl, PLATE[0], PLATE[1], PLATE[2], PLATE[3]);
            if (inCull(game, -900, PLATE[1], 900, PLATE[3])) ctx.drawImage(pl, 0, 0, 2, sh, -900, PLATE[1], 900, PLATE[3]);
            if (inCull(game, W, PLATE[1], 900, PLATE[3])) ctx.drawImage(pl, sw - 2, 0, 2, sh, W, PLATE[1], 900, PLATE[3]);
        } else {
            const lg = grad(ctx, c, 'skyfb', (g) => {
                const l = g.createLinearGradient(0, -400, 0, H);
                l.addColorStop(0, '#50658a');
                l.addColorStop(0.75, '#f0b67a');
                l.addColorStop(1, '#c8b08a');
                return l;
            });
            ctx.fillStyle = lg;
            ctx.fillRect(-900, PLATE[1], W + 1800, H + 400 - PLATE[1]);
        }


        if (inCull(game, SUN[0] - 1400, SUN[1] - 1400, 2800, 1800)) {
            ctx.globalCompositeOperation = 'lighter';
            const glow = unitGlow(ctx, c, 'sun', [
                [0, 'rgba(255,236,190,0.55)'],
                [0.18, 'rgba(255,200,130,0.22)'],
                [0.5, 'rgba(255,170,100,0.07)'],
                [1, 'rgba(255,150,90,0)']
            ]);
            ctx.globalAlpha = 0.9 + 0.1 * Math.sin(t * 0.5);
            blob(ctx, glow, SUN[0], SUN[1], 900, 0.6);
            if (tier === 0) {
                const ray = grad(ctx, c, 'ray', (g) => {
                    const l = g.createLinearGradient(0, 0, 1, 0);
                    l.addColorStop(0, 'rgba(255,226,170,0.16)');
                    l.addColorStop(1, 'rgba(255,210,150,0)');
                    return l;
                });
                ctx.fillStyle = ray;
                for (let k = 0; k < 7; k++) {
                    const a = Math.PI + 0.25 + k * (Math.PI - 0.5) / 6 + 0.04 * Math.sin(t * 0.13 + k * 1.7);
                    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 0.21 + k * 2.3);
                    ctx.save();
                    ctx.translate(SUN[0], SUN[1]);
                    ctx.rotate(a);
                    ctx.scale(1500, 1500);
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.lineTo(1, -0.035);
                    ctx.lineTo(1, 0.035);
                    ctx.closePath();
                    ctx.fill();
                    ctx.restore();
                }
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        const mm = img('mammoth');
        const at = herdAt(t);
        if (mm && at && tier < 2) {
            const hz = hazed(c, 'mammoth', mm, 0.42);
            for (let k = 0; k < HERD.length; k++) {
                const [off, w] = HERD[k];
                const x = at[1] ? at[0] - off - w : at[0] + off;
                const h = w / ASPECT.mammoth;
                if (!inCull(game, x, L3 - h - 20, w, h + 40)) continue;
                const bob = Math.abs(Math.sin(t * 1.6 + k * 1.3)) * -4;
                sprite(ctx, hz, x, L3 + 10 - k * 6 + bob, w, ASPECT.mammoth, at[1]);
            }
        }


        const up = img('upright');
        for (const [ux, y0, y1] of UPRIGHTS) {
            for (const side of [0, 1]) {
                const x = side ? W - ux - UP_W : ux;
                if (!inCull(game, x, y0, UP_W, y1 - y0)) continue;
                if (up) {
                    const im = hazed(c, 'upright', up, 0.3);
                    if (side) {
                        ctx.save();
                        ctx.translate(x + UP_W, y0);
                        ctx.scale(-1, 1);
                        ctx.drawImage(im, 0, 0, UP_W, y1 - y0 + 6);
                        ctx.restore();
                    } else ctx.drawImage(im, x, y0, UP_W, y1 - y0 + 6);
                } else {
                    ctx.fillStyle = 'rgba(150,140,128,0.8)';
                    ctx.fillRect(x, y0, UP_W, y1 - y0);
                }
            }
        }
    },





    drawSlabs(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);


        {
            const s = slabs[0];
            const y = s.y + (s.oy || 0);
            if (inCull(game, -900, y - 3, W + 1800, H + 400 - y)) {
                ctx.fillStyle = grad(ctx, c, 'deep', (g) => {
                    const lg = g.createLinearGradient(0, y + T, 0, H);
                    lg.addColorStop(0, '#a49c8a');
                    lg.addColorStop(1, '#4a4438');
                    return lg;
                });
                ctx.fillRect(-900, y + T, W + 1800, H + 400 - y - T);
                const ch = img('chalk');
                if (ch) tileRun(ctx, ch, STRIP_TILE, -900, W + 900, y, T);
                else {
                    ctx.fillStyle = '#d8d2c0';
                    ctx.fillRect(-900, y, W + 1800, T);
                }
            }
        }



        for (let f = 0; f < FIRES.length; f++) {
            const z = FIRES[f];
            const cx = z.x + z.w / 2,
                y = L3;
            if (!inCull(game, cx - 260, y - 900, 520, 920)) continue;

            ctx.globalCompositeOperation = 'lighter';
            const fl = 0.85 + 0.1 * Math.sin(t * 9.3 + f) + 0.05 * Math.sin(t * 17.1 + f * 2);
            ctx.globalAlpha = fl;
            blob(ctx, unitGlow(ctx, c, 'fglow', [
                    [0, 'rgba(255,170,80,0.5)'],
                    [0.4, 'rgba(255,120,50,0.16)'],
                    [1, 'rgba(255,90,30,0)']
                ]),
                cx, y - 20, 240, 0.7);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';

            ctx.fillStyle = '#3a2416';
            ctx.save();
            ctx.translate(cx, y - 6);
            ctx.rotate(0.28);
            ctx.fillRect(-52, -7, 104, 14);
            ctx.rotate(-0.56);
            ctx.fillRect(-52, -7, 104, 14);
            ctx.restore();

            for (let pass = 0; pass < 2; pass++) {
                ctx.fillStyle = pass ? 'rgba(255,228,140,0.95)' : 'rgba(255,128,40,0.92)';
                for (const [ox, hk, ph] of TONGUES) {
                    const hh = (pass ? 40 : 66) * hk * (0.8 + 0.2 * Math.sin(t * 11 + ph + f));
                    const sway = Math.sin(t * 5.3 + ph * 2 + f) * 7;
                    const bw = pass ? 9 : 14;
                    const bx = cx + ox * (pass ? 0.6 : 1);
                    ctx.beginPath();
                    ctx.moveTo(bx - bw, y - 8);
                    ctx.quadraticCurveTo(bx - bw * 0.8, y - 8 - hh * 0.55, bx + sway, y - 8 - hh);
                    ctx.quadraticCurveTo(bx + bw * 0.8, y - 8 - hh * 0.55, bx + bw, y - 8);
                    ctx.closePath();
                    ctx.fill();
                }
            }

            ctx.fillStyle = '#4a4a50';
            for (let k = 0; k < 7; k++) {
                const sx = z.x - 10 + k * (z.w + 20) / 6;
                ctx.beginPath();
                ctx.ellipse(sx, y - 4, 11, 8, 0, 0, TAU);
                ctx.fill();
            }
            ctx.fillStyle = 'rgba(255,200,140,0.35)';
            for (let k = 0; k < 7; k++) ctx.fillRect(z.x - 16 + k * (z.w + 20) / 6, y - 11, 9, 2);
            if (tier < 2) {

                ctx.fillStyle = 'rgba(255,210,120,0.9)';
                for (let q = 0; q < SPARKS.length; q += 3) {
                    const u = ((t * 0.5 * SPARKS[q + 2] + SPARKS[q] + f * 0.37) % 1 + 1) % 1;
                    const sx = cx + SPARKS[q + 1] * 30 * u + Math.sin(t * 3 + q) * 8;
                    ctx.globalAlpha = 1 - u;
                    ctx.fillRect(sx, y - 40 - u * 260, 3, 3);
                }
                ctx.globalAlpha = 1;

                const NS = tier === 0 ? 12 : 6;
                const puff = unitGlow(ctx, c, 'smoke', [
                    [0, 'rgba(120,112,108,0.36)'],
                    [0.6, 'rgba(140,132,126,0.18)'],
                    [1, 'rgba(150,140,130,0)']
                ]);
                for (let q = 0; q < NS; q++) {
                    const j = q * (SMOKE.length / NS) | 0;
                    const age = ((t * 0.09 + SMOKE[j * 3] + f * 0.5) % 1 + 1) % 1;
                    const x = cx + age * 160 + Math.sin(t * 0.6 + SMOKE[j * 3 + 1]) * 16 * age;
                    ctx.globalAlpha = (1 - age) * Math.min(1, age * 6);
                    blob(ctx, puff, x, y - 90 - age * 640, (20 + age * 110) * SMOKE[j * 3 + 2], 0.85);
                }
                ctx.globalAlpha = 1;
            }
        }


        for (let i = 1; i < n; i++) {
            const sk = STRIP[KIND[i]];
            if (!sk) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x - 4, y - 4, s.w + 8, s.h + 30)) continue;
            ctx.fillStyle = 'rgba(30,20,12,0.25)';
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 10);
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 22);
            ctx.fillStyle = '#1c1612';
            ctx.fillRect(x - 3, y - 3, s.w + 6, s.h + 6);
            const im = img(sk);
            if (im) tileRun(ctx, im, STRIP_TILE, x, x + s.w, y, s.h);
            else {
                ctx.fillStyle = sk === 'beam' ? '#7a5434' : '#8c8780';
                ctx.fillRect(x, y, s.w, s.h);
            }
        }

        for (let i = 1; i < n; i++) {
            const pk = PROP[KIND[i]];
            if (!pk) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x - 6, y - 4, s.w + 12, s.h + 10)) continue;
            ctx.fillStyle = 'rgba(30,20,12,0.3)';
            ctx.fillRect(x - 6, y + s.h - 6, s.w + 12, 8);
            const im = img(pk);
            if (im) {

                const nc = s.w > 300 && pk !== 'altar' ? 2 : 1,
                    cw = s.w / nc;
                for (let q = 0; q < nc; q++) {
                    if (SIDE[i] === 1) {
                        ctx.save();
                        ctx.translate(x + (q + 1) * cw, y);
                        ctx.scale(-1, 1);
                        ctx.drawImage(im, 0, 0, cw, s.h);
                        ctx.restore();
                    } else ctx.drawImage(im, x + q * cw, y, cw, s.h);
                }
            } else {
                ctx.fillStyle = pk === 'crib' ? '#7a5a3a' : pk === 'bluestone' ? '#6e7a8a' : '#8c8780';
                ctx.fillRect(x, y, s.w, s.h);
            }
        }


        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            if (PROP[k] && !FLAT_TOP[k]) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x, y - 3, s.w, 6)) continue;
            lip(ctx, x, y, s.w, PROP[k] ? 0.45 : 0.85);
        } {
            const s = slabs[0];
            if (s) {
                const y = s.y + (s.oy || 0);
                const a = FIRES[0],
                    b = FIRES[1];
                lip(ctx, -900, y, a.x - 20 + 900, 0.7);
                lip(ctx, a.x + a.w + 20, y, b.x - 40 - a.x - a.w, 0.7);
                lip(ctx, b.x + b.w + 20, y, W + 900 - b.x - b.w - 20, 0.7);
            }
        }
    },

    drawFront(ctx, game, map) {
        frame(ctx, W, H, PAL.edge);
    },
};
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

let _seed = 0x1500 | 0;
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
    slab: '#9aa0a8',
    slabShade: '#2a2a30',
    sky: '#91b4e3',
    edge: 'rgba(255,236,206,0.10)',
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
}, 'bales');
single({
    x: 2020,
    y: L3 - 180,
    w: 360,
    h: 180
}, 'block');
pair({
    x: 1300,
    y: L3 - 90,
    w: 120,
    h: 90
}, 'cassone');
pair({
    x: 520,
    y: L2,
    w: 1320,
    h: T
}, 'pietra');
pair({
    x: 860,
    y: L2 - 90,
    w: 120,
    h: 90
}, 'cassone');
pair({
    x: 1250,
    y: L2 - 180,
    w: 220,
    h: 180
}, 'bales');
pair({
    x: 0,
    y: L1,
    w: 1100,
    h: T
}, 'pietra');
single({
    x: 1620,
    y: L1,
    w: 1160,
    h: T
}, 'pietra');
pair({
    x: 0,
    y: L1 - 180,
    w: 370,
    h: 180
}, 'bales');
single({
    x: 2020,
    y: L1 - 180,
    w: 360,
    h: 180
}, 'block');
pair({
    x: 520,
    y: S,
    w: 1320,
    h: T
}, 'pietra');
pair({
    x: 1150,
    y: S - 90,
    w: 120,
    h: 90
}, 'cassone');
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



const PITS = [{
        type: 'water',
        x: 660,
        y: L3 - 150,
        w: 560,
        h: 150,
        draw: false
    },
    {
        type: 'water',
        x: W - 1220,
        y: L3 - 150,
        w: 560,
        h: 150,
        draw: false
    },
];

const DYE = [
    ['rgba(60,90,170,0.95)', 'rgba(22,30,80,0.98)', 'rgba(150,180,255,0.4)'],
    ['rgba(170,40,50,0.95)', 'rgba(70,14,20,0.98)', 'rgba(255,160,160,0.4)']
];




const IMGS = {};
for (const k of ['plate', 'pietra', 'floor', 'beam', 'bales', 'cassone', 'marble', 'column', 'ornithopter',
        'pigeon', 'easel'
    ]) IMGS[k] = `assets/maps/firenze-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const PLATE = [0, -433.3, 4400, 2933.3];
const SKY_TOP = 'rgb(145,180,227)';
const STRIP_TILE = 560;
const STRIP = {
    pietra: 'pietra',
    beam: 'beam'
};
const PROP = {
    bales: 'bales',
    block: 'marble',
    cassone: 'cassone'
};
const FLAT_TOP = {};
const ASPECT = {
    column: 0.373,
    ornithopter: 1.8254,
    pigeon: 0.9774,
    easel: 0.6291
};
const HAZE = 'rgba(236,214,180,';


const COLUMNS = [
    [540, L2 + T, L3],
    [1740, L2 + T, L3],
    [1000, L1 + T, L2],
    [1640, L1 + T, L2],
    [540, S + T, L1],
    [1740, S + T, L1]
];
const COL_W = 96;

const EASEL = [1560, 230];

const ORN_P = 40,
    ORN_FLY = 22,
    ORN_W = 300;

const BIRDS = [];
for (let q = 0; q < 4; q++) BIRDS.push(rr(500, 3900), rr(150, 800), rr(300, 700), rr(60, 180), rr(0.2, 0.35) * (q & 1 ? 1 : -1), rnd() * TAU);

const RIPPLES = [];
for (let q = 0; q < 8; q++) RIPPLES.push(rnd(), rr(2.5, 4.5), rnd(), rr(40, 110));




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
    ctx.fillStyle = 'rgba(30,26,30,0.85)';
    ctx.fillRect(x - 1, y - 3, w + 2, 3);
    ctx.fillStyle = `rgba(255,240,214,${a})`;
    ctx.fillRect(x + 1, y, w - 2, 3);
}

function ornAt(t) {
    const n = Math.floor(t / ORN_P),
        u = t - n * ORN_P;
    if (u > ORN_FLY) return null;
    const f = u / ORN_FLY;
    const x = -ORN_W - 200 + (W + ORN_W + 400) * f;
    return [(n & 1) ? W - x : x, 300 + 120 * Math.sin(f * Math.PI * 2) + 20 * Math.sin(t * 2.2), !!(n & 1)];
}


export default {
    name: N_('FIRENZE'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,
    zones: PITS,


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
        const pl = img('plate');
        if (pl) {
            const sw = pl.naturalWidth || pl.width,
                sh = pl.naturalHeight || pl.height;
            if (inCull(game, PLATE[0], PLATE[1], PLATE[2], PLATE[3])) ctx.drawImage(pl, PLATE[0], PLATE[1], PLATE[2], PLATE[3]);
            if (inCull(game, -900, PLATE[1], 900, PLATE[3])) ctx.drawImage(pl, 0, 0, 2, sh, -900, PLATE[1], 900, PLATE[3]);
            if (inCull(game, W, PLATE[1], 900, PLATE[3])) ctx.drawImage(pl, sw - 2, 0, 2, sh, W, PLATE[1], 900, PLATE[3]);
        } else {
            const lg = grad(ctx, c, 'skyfb', (g) => {
                const l = g.createLinearGradient(0, -400, 0, H);
                l.addColorStop(0, '#91b4e3');
                l.addColorStop(0.55, '#e8d0a8');
                l.addColorStop(1, '#e0b890');
                return l;
            });
            ctx.fillStyle = lg;
            ctx.fillRect(-900, PLATE[1], W + 1800, H + 400 - PLATE[1]);
        }


        const pg = img('pigeon');
        if (pg && tier < 2) {
            const hz = hazed(c, 'pigeon', pg, 0.2);
            for (let q = 0; q < BIRDS.length; q += 6) {
                const a = t * BIRDS[q + 4] + BIRDS[q + 5];
                const x = BIRDS[q] + Math.cos(a) * BIRDS[q + 2],
                    y = BIRDS[q + 1] + Math.sin(a * 2) * BIRDS[q + 3];
                const w = 60;
                if (!inCull(game, x - w, y - w, w * 2, w * 2)) continue;
                const left = -Math.sin(a) * BIRDS[q + 4] < 0;
                ctx.save();
                ctx.translate(x, y);
                ctx.scale(left ? 1 : -1, 0.75 + 0.25 * Math.sin(t * 8 + q));
                ctx.drawImage(hz, -w / 2, -w / ASPECT.pigeon / 2, w, w / ASPECT.pigeon);
                ctx.restore();
            }
        }


        const or = img('ornithopter');
        const at = ornAt(t);
        if (or && at) {
            const h = ORN_W / ASPECT.ornithopter;
            if (inCull(game, at[0] - ORN_W, at[1] - h, ORN_W * 2, h * 2)) {
                ctx.save();
                ctx.translate(at[0], at[1]);
                ctx.rotate((at[2] ? -1 : 1) * 0.08 * Math.sin(t * 1.3));
                ctx.scale(at[2] ? -1 : 1, 0.7 + 0.3 * Math.abs(Math.sin(t * 3.1)));
                ctx.drawImage(hazed(c, 'orn', or, 0.15), -ORN_W / 2, -h / 2, ORN_W, h);
                ctx.restore();
            }
        }


        const col = img('column');
        for (const [cx, y0, y1] of COLUMNS) {
            for (const side of [0, 1]) {
                const x = side ? W - cx - COL_W : cx;
                if (!inCull(game, x, y0, COL_W, y1 - y0)) continue;
                if (col) ctx.drawImage(hazed(c, 'column', col, 0.18), x, y0, COL_W, y1 - y0 + 4);
                else {
                    ctx.fillStyle = 'rgba(140,146,152,0.85)';
                    ctx.fillRect(x, y0, COL_W, y1 - y0);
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
                    lg.addColorStop(0, '#5a5c62');
                    lg.addColorStop(1, '#1e1e24');
                    return lg;
                });
                ctx.fillRect(-900, y + T, W + 1800, H + 400 - y - T);
                const fl = img('floor');
                if (fl) tileRun(ctx, fl, STRIP_TILE, -900, W + 900, y, T);
                else {
                    ctx.fillStyle = '#b06a48';
                    ctx.fillRect(-900, y, W + 1800, T);
                }
            }

            for (let b = 0; b < PITS.length; b++) {
                const P = PITS[b];
                if (!inCull(game, P.x - 30, y - 10, P.w + 60, T + 20)) continue;
                const [c0, c1, sheen] = DYE[b];
                ctx.fillStyle = '#3a3a40';
                ctx.fillRect(P.x - 16, y, P.w + 32, T - 4);
                ctx.fillStyle = grad(ctx, c, 'dyeg' + b, (g) => {
                    const lg = g.createLinearGradient(0, y, 0, y + T);
                    lg.addColorStop(0, c0);
                    lg.addColorStop(1, c1);
                    return lg;
                });
                ctx.fillRect(P.x, y + 2, P.w, T - 10);
                ctx.fillStyle = sheen;
                ctx.fillRect(P.x + 20, y + 3, P.w - 40, 3);
                if (tier < 2) {
                    for (let q = 0; q < RIPPLES.length; q += 4) {
                        const u = ((t / RIPPLES[q + 1] + RIPPLES[q + 2] + b * 0.3) % 1 + 1) % 1;
                        const rw = RIPPLES[q + 3] * (0.6 + 0.4 * Math.sin(u * Math.PI));
                        const rx = P.x + 50 + RIPPLES[q] * (P.w - 100);
                        ctx.globalAlpha = Math.sin(u * Math.PI);
                        ctx.fillRect(rx - rw / 2, y + 12 + u * 30, rw, 2);
                    }
                    ctx.globalAlpha = 1;
                }
            }
        }


        const ea = img('easel');
        if (ea) {
            const [px, ph] = EASEL;
            const w = ph * ASPECT.easel;
            for (const side of [0, 1]) {
                const x = side ? W - px - w / 2 : px - w / 2;
                if (!inCull(game, x, L3 - ph, w, ph)) continue;
                sprite(ctx, ea, x, L3 + 4, w, ASPECT.easel, false);
            }
        }


        for (let i = 1; i < n; i++) {
            const sk = STRIP[KIND[i]];
            if (!sk) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x - 4, y - 4, s.w + 8, s.h + 30)) continue;
            ctx.fillStyle = 'rgba(40,30,30,0.22)';
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 10);
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 22);
            ctx.fillStyle = '#22222a';
            ctx.fillRect(x - 3, y - 3, s.w + 6, s.h + 6);
            const im = img(sk);
            if (im) tileRun(ctx, im, STRIP_TILE, x, x + s.w, y, s.h);
            else {
                ctx.fillStyle = sk === 'beam' ? '#7a5434' : '#9aa0a8';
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
            ctx.fillStyle = 'rgba(40,30,30,0.3)';
            ctx.fillRect(x - 6, y + s.h - 6, s.w + 12, 8);
            const im = img(pk);
            if (im) {

                const nc = s.w > 300 && pk === 'bales' ? 2 : 1,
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
                ctx.fillStyle = pk === 'bales' ? '#e0d4b0' : pk === 'cassone' ? '#a07030' : '#ececea';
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
            lip(ctx, x, y, s.w, PROP[k] ? 0.5 : 0.85);
        } {
            const s = slabs[0];
            if (s) {
                const y = s.y + (s.oy || 0);
                const [a, b] = PITS;
                lip(ctx, -900, y, a.x - 16 + 900, 0.7);
                lip(ctx, a.x + a.w + 16, y, b.x - 32 - a.x - a.w, 0.7);
                lip(ctx, b.x + b.w + 16, y, W + 900 - b.x - b.w - 16, 0.7);
            }
        }
    },




    drawFront(ctx, game, map) {
        const players = game && game.players;
        if (players) {
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden || !p.inWater) continue;
                const r = p.radius || 54;
                const top = Math.max(p.y + r * 0.2, L3 - r * 0.9);
                if (top >= L3) continue;
                const red = p.x > MID;
                const lg = ctx.createLinearGradient(0, top, 0, L3);
                lg.addColorStop(0, red ? 'rgba(170,40,50,0)' : 'rgba(60,90,170,0)');
                lg.addColorStop(1, red ? 'rgba(170,40,50,0.75)' : 'rgba(60,90,170,0.75)');
                ctx.fillStyle = lg;
                ctx.fillRect(p.x - r * 1.1, top, r * 2.2, L3 - top);
            }
        }
        frame(ctx, W, H, PAL.edge);
    },
};
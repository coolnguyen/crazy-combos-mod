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

let _seed = 0x6124 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200,
    BERTH = 1840,
    GUN = 1480,
    TOP = 1120,
    QD = 760,
    NEST = 580;
const FT = 40;
const GT = 80;

const PAL = {
    accent: '#ffc86a',
    slab: '#d8c8a0',
    slabShade: '#3a2a18',
    sky: '#22305a',
    edge: 'rgba(255,226,180,0.10)',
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

const HX = 1080,
    HW = 520,
    BX = HX + 150,
    BW = 220;
single({
    x: 0,
    y: FLOOR,
    w: W,
    h: H - FLOOR
}, 'sand');
pair({
    x: 0,
    y: BERTH,
    w: HX,
    h: FT
}, 'block');
single({
    x: HX + HW,
    y: BERTH,
    w: W - 2 * (HX + HW),
    h: FT
}, 'cedar');
pair({
    x: BX,
    y: FLOOR - 180,
    w: BW,
    h: 180
}, 'sledge');
pair({
    x: 640,
    y: FLOOR - 90,
    w: 120,
    h: 90
}, 'jars');
pair({
    x: 0,
    y: GUN,
    w: 1840,
    h: FT
}, 'cedar');
single({
    x: 2020,
    y: BERTH - 180,
    w: 360,
    h: 180
}, 'granite');
pair({
    x: 420,
    y: GUN - 90,
    w: 140,
    h: 90
}, 'baskets');
pair({
    x: 0,
    y: TOP,
    w: HX,
    h: FT
}, 'block');
single({
    x: HX + HW,
    y: TOP,
    w: W - 2 * (HX + HW),
    h: FT
}, 'cedar');
pair({
    x: BX,
    y: GUN - 180,
    w: BW,
    h: 180
}, 'sledge');
pair({
    x: 0,
    y: QD,
    w: 640,
    h: FT
}, 'block');
pair({
    x: 720,
    y: TOP - 180,
    w: 180,
    h: 30
}, 'pole');
pair({
    x: 180,
    y: NEST,
    w: 220,
    h: 26
}, 'block');
single({
    x: 1760,
    y: TOP - 180,
    w: 880,
    h: 24
}, 'pole');
single({
    x: 2000,
    y: QD,
    w: 400,
    h: 28
}, 'pole');

const SPAWN_X = 820;



const CANAL_W = 560;
const CANALS = [{
        type: 'water',
        x: 0,
        y: FLOOR - 150,
        w: CANAL_W,
        h: 150,
        draw: false
    },
    {
        type: 'water',
        x: W - CANAL_W,
        y: FLOOR - 150,
        w: CANAL_W,
        h: 150,
        draw: false
    },
];




const IMGS = {};
for (const k of ['plate', 'cedar', 'block', 'sand', 'sledge', 'granite', 'jars', 'baskets', 'obelisk',
        'felucca', 'palm', 'papyrus', 'ibis'
    ]) IMGS[k] = `assets/maps/giza-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const PLATE = [0, -433.3, 4400, 2933.3];
const SKY_TOP = 'rgb(34,45,83)';
const STRIP_TILE = 420;
const STRIP = {
    cedar: 'cedar',
    block: 'block',
    pole: 'cedar'
};
const PROP = {
    sledge: 'sledge',
    granite: 'granite',
    jars: 'jars',
    baskets: 'baskets'
};
const ASPECT = {
    obelisk: 0.0778,
    felucca: 1.1077,
    palm: 0.5981,
    papyrus: 1.4747,
    ibis: 1.7891
};
const HAZE = 'rgba(52,64,104,';


const BOATS = [
    [1990, 260, 22, 0.1],
    [1960, 210, -15, 0.55],
    [2010, 280, 12, 0.8]
];
const NILE_SPAN = W + 1200;

const IBIS_P = 45,
    IBIS_FLY = 16;

const TWINKLE = [];
for (let q = 0; q < 26; q++) TWINKLE.push(rr(0, W), rr(-420, 950), rnd() * TAU, rr(2, 4.5));

const TORCHES = [
    [60, BERTH],
    [1020, TOP],
    [1790, GUN],
    [580, QD],
    [1000, GUN]
];


const PLANTS = [
    [CANAL_W - 40, 'papyrus', 150],
    [900, 'palm', 300],
    [1680, 'palm', 280]
];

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
    ctx.fillStyle = 'rgba(30,18,8,0.85)';
    ctx.fillRect(x - 1, y - 3, w + 2, 3);
    ctx.fillStyle = `rgba(255,230,180,${a})`;
    ctx.fillRect(x + 1, y, w - 2, 3);
}

function flicker(t, k) {
    return 0.86 + 0.08 * Math.sin(t * 7.3 + k * 1.9) + 0.06 * Math.sin(t * 15.1 + k * 3.7);
}

function ibisAt(t) {
    const n = Math.floor(t / IBIS_P),
        u = t - n * IBIS_P;
    if (u > IBIS_FLY) return null;
    const f = u / IBIS_FLY;
    const x = -300 + (W + 600) * f;
    return [(n & 1) ? W - x : x, 420 + 160 * Math.sin(f * Math.PI) + 30 * Math.sin(t * 0.9), !!(n & 1)];
}


export default {
    name: N_('GIZA'),
    images: Object.values(IMGS),
    music: 'upbeat',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,
    zones: CANALS,

    spawns: [{
            x: SPAWN_X,
            y: GUN - 54 - 6
        },
        {
            x: W - SPAWN_X,
            y: GUN - 54 - 6
        },
    ],

    stims: [{
        x: 1720,
        y: BERTH
    }, {
        x: W - 1720,
        y: BERTH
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
                l.addColorStop(0, '#141e40');
                l.addColorStop(0.6, '#3a4878');
                l.addColorStop(1, '#4a5680');
                return l;
            });
            ctx.fillStyle = lg;
            ctx.fillRect(-900, PLATE[1], W + 1800, H + 400 - PLATE[1]);
        }


        if (tier === 0) {
            ctx.fillStyle = '#eef2ff';
            for (let q = 0; q < TWINKLE.length; q += 4) {
                const x = TWINKLE[q],
                    y = TWINKLE[q + 1];
                if (!inCull(game, x - 8, y - 8, 16, 16)) continue;
                const a = 0.5 + 0.5 * Math.sin(t * 1.7 + TWINKLE[q + 2]);
                const s = TWINKLE[q + 3] * (0.6 + 0.6 * a);
                ctx.globalAlpha = a;
                ctx.fillRect(x - s / 2, y - 0.75, s, 1.5);
                ctx.fillRect(x - 0.75, y - s / 2, 1.5, s);
            }
            ctx.globalAlpha = 1;
        }


        const fe = img('felucca');
        if (fe && tier < 2) {
            const hz = hazed(c, 'felucca', fe, 0.5);
            for (const [yb, w, sp, ph] of BOATS) {
                const x = ((ph * NILE_SPAN + t * sp) % NILE_SPAN + NILE_SPAN) % NILE_SPAN - 600;
                const h = w / ASPECT.felucca;
                if (!inCull(game, x, yb - h, w, h)) continue;
                sprite(ctx, hz, x, yb + Math.sin(t * 1.3 + ph * 9) * 2, w, ASPECT.felucca, sp < 0);
            }
        }


        const ib = img('ibis');
        const at = ibisAt(t);
        if (ib && at && tier < 2) {
            const w = 130,
                h = w / ASPECT.ibis;
            if (inCull(game, at[0] - w, at[1] - h, w * 2, h * 2)) {
                ctx.save();
                ctx.translate(at[0], at[1]);
                ctx.scale(at[2] ? -1 : 1, 0.8 + 0.2 * Math.sin(t * 5));
                ctx.drawImage(hazed(c, 'ibis', ib, 0.35), -w / 2, -h / 2, w, h);
                ctx.restore();
            }
        }


        const ob = img('obelisk');
        const OW = 124,
            OH = ob ? OW / ASPECT.obelisk : 1540;
        if (inCull(game, MID - OW / 2, FLOOR - OH, OW, OH)) {
            if (ob) ctx.drawImage(hazed(c, 'obelisk', ob, 0.18), MID - OW / 2, FLOOR - OH + 6, OW, OH);
            else {
                ctx.fillStyle = '#8a4a3a';
                ctx.fillRect(MID - OW / 2, FLOOR - OH, OW, OH);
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
                    const lg = g.createLinearGradient(0, y + GT, 0, H);
                    lg.addColorStop(0, '#6a4428');
                    lg.addColorStop(1, '#24160c');
                    return lg;
                });
                ctx.fillRect(-900, y + GT, W + 1800, H + 400 - y - GT);
                const sd = img('sand');
                if (sd) tileRun(ctx, sd, STRIP_TILE, -900, W + 900, y, GT);
                else {
                    ctx.fillStyle = '#c89a5a';
                    ctx.fillRect(-900, y, W + 1800, GT);
                }
            }

            for (let k = 0; k < CANALS.length; k++) {
                const z = CANALS[k];
                const x0 = k ? z.x - 20 : -900,
                    x1 = k ? W + 900 : z.x + z.w + 20;
                if (!inCull(game, x0, y - 10, x1 - x0, GT + 20)) continue;
                ctx.fillStyle = grad(ctx, c, 'water', (g) => {
                    const lg = g.createLinearGradient(0, y, 0, y + GT);
                    lg.addColorStop(0, '#24345e');
                    lg.addColorStop(1, '#0e1428');
                    return lg;
                });
                ctx.beginPath();
                if (k) {
                    ctx.moveTo(x0, y);
                    ctx.quadraticCurveTo(x0 + 50, y + GT - 6, x0 + 150, y + GT - 4);
                    ctx.lineTo(x1, y + GT - 4);
                    ctx.lineTo(x1, y);
                } else {
                    ctx.moveTo(x0, y);
                    ctx.lineTo(x0, y + GT - 4);
                    ctx.lineTo(x1 - 150, y + GT - 4);
                    ctx.quadraticCurveTo(x1 - 50, y + GT - 6, x1, y);
                }
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = 'rgba(210,225,255,0.22)';
                ctx.fillRect(x0 + 40, y + 3, x1 - x0 - 80, 3);
                if (tier < 2) {
                    ctx.fillStyle = 'rgba(220,232,255,0.3)';
                    for (let q = 0; q < RIPPLES.length; q += 4) {
                        const u = ((t / RIPPLES[q + 1] + RIPPLES[q + 2]) % 1 + 1) % 1;
                        const rw = RIPPLES[q + 3] * (0.6 + 0.4 * Math.sin(u * Math.PI));
                        const rx = z.x + 40 + RIPPLES[q] * (z.w - 80);
                        ctx.globalAlpha = Math.sin(u * Math.PI);
                        ctx.fillRect(rx - rw / 2, y + 12 + u * 30, rw, 2);
                    }
                    ctx.globalAlpha = 1;
                }
            }
        }


        for (const [px, kind, ph] of PLANTS) {
            const im = img(kind);
            if (!im) continue;
            const w = ph * ASPECT[kind];
            for (const side of [0, 1]) {
                const x = side ? W - px - w / 2 : px - w / 2;
                if (!inCull(game, x, FLOOR - ph, w, ph)) continue;
                sprite(ctx, im, x, FLOOR + 8, w, ASPECT[kind], side === 1);
            }
        }


        for (let i = 1; i < n; i++) {
            const sk = STRIP[KIND[i]];
            if (!sk) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x - 4, y - 4, s.w + 8, s.h + 30)) continue;
            ctx.fillStyle = 'rgba(10,12,24,0.3)';
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 10);
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 22);
            ctx.fillStyle = '#1c1008';
            ctx.fillRect(x - 3, y - 3, s.w + 6, s.h + 6);
            const im = img(sk);
            if (im) tileRun(ctx, im, s.h < FT ? STRIP_TILE * 0.6 : STRIP_TILE, x, x + s.w, y, s.h);
            else {
                ctx.fillStyle = sk === 'cedar' ? '#8a4a2a' : '#e0d4b4';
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
            ctx.fillStyle = 'rgba(10,12,24,0.35)';
            ctx.fillRect(x - 6, y + s.h - 6, s.w + 12, 8);
            const im = img(pk);
            if (im) {
                if (SIDE[i] === 1) {
                    ctx.save();
                    ctx.translate(x + s.w, y);
                    ctx.scale(-1, 1);
                    ctx.drawImage(im, 0, 0, s.w, s.h);
                    ctx.restore();
                } else ctx.drawImage(im, x, y, s.w, s.h);
            } else {
                ctx.fillStyle = pk === 'granite' ? '#9a4a3a' : '#c8a878';
                ctx.fillRect(x, y, s.w, s.h);
            }
        }


        {
            const glow = unitGlow(ctx, c, 'torch', [
                [0, 'rgba(255,200,120,0.42)'],
                [0.35, 'rgba(255,150,70,0.13)'],
                [1, 'rgba(255,120,50,0)']
            ]);
            for (let k = 0; k < TORCHES.length; k++) {
                const [tx, ty] = TORCHES[k];
                for (const side of [0, 1]) {
                    const x = side ? W - tx : tx;
                    if (!inCull(game, x - 200, ty - 300, 400, 400)) continue;
                    const f = flicker(t, k * 2 + side);
                    ctx.fillStyle = '#3a2414';
                    ctx.fillRect(x - 3, ty - 70, 6, 70);
                    ctx.fillStyle = '#5a3a20';
                    ctx.fillRect(x - 7, ty - 80, 14, 12);
                    if (tier < 2) {
                        ctx.globalCompositeOperation = 'lighter';
                        ctx.globalAlpha = f;
                        blob(ctx, glow, x, ty - 92, 190);
                        ctx.globalAlpha = 1;
                        ctx.globalCompositeOperation = 'source-over';
                    }
                    const fh = 26 * f,
                        sway = Math.sin(t * 6.1 + k * 2 + side) * 4;
                    ctx.fillStyle = 'rgba(255,130,40,0.95)';
                    ctx.beginPath();
                    ctx.moveTo(x - 9, ty - 80);
                    ctx.quadraticCurveTo(x - 8, ty - 80 - fh * 0.6, x + sway, ty - 80 - fh);
                    ctx.quadraticCurveTo(x + 8, ty - 80 - fh * 0.6, x + 9, ty - 80);
                    ctx.fill();
                    ctx.fillStyle = 'rgba(255,230,150,0.95)';
                    ctx.beginPath();
                    ctx.moveTo(x - 4, ty - 80);
                    ctx.quadraticCurveTo(x - 4, ty - 80 - fh * 0.4, x + sway * 0.6, ty - 80 - fh * 0.62);
                    ctx.quadraticCurveTo(x + 4, ty - 80 - fh * 0.4, x + 4, ty - 80);
                    ctx.fill();
                }
            }
        }


        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            if (PROP[k]) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x, y - 3, s.w, 6)) continue;
            lip(ctx, x, y, s.w, 0.85);
        } {
            const s = slabs[0];
            if (s) lip(ctx, CANAL_W + 20, s.y + (s.oy || 0), W - 2 * CANAL_W - 40, 0.7);
        }
    },




    drawFront(ctx, game, map) {
        const players = game && game.players;
        if (players) {
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden || !p.inWater) continue;
                const r = p.radius || 54;
                const top = Math.max(p.y + r * 0.2, FLOOR - r * 0.9);
                if (top >= FLOOR) continue;
                const lg = ctx.createLinearGradient(0, top, 0, FLOOR);
                lg.addColorStop(0, 'rgba(20,30,60,0)');
                lg.addColorStop(1, 'rgba(20,30,60,0.8)');
                ctx.fillStyle = lg;
                ctx.fillRect(p.x - r * 1.1, top, r * 2.2, FLOOR - top);
            }
        }
        frame(ctx, W, H, PAL.edge);
    },
};
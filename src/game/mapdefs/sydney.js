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

let _seed = 0x2026 | 0;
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
    slab: '#d8a868',
    slabShade: '#3a2414',
    sky: '#14183d',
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
}, 'speakers');
single({
    x: 2020,
    y: L3 - 180,
    w: 360,
    h: 180
}, 'dj');
pair({
    x: 1300,
    y: L3 - 90,
    w: 120,
    h: 90
}, 'esky');
pair({
    x: 520,
    y: L2,
    w: 1320,
    h: T
}, 'ledge');
pair({
    x: 860,
    y: L2 - 90,
    w: 120,
    h: 90
}, 'esky');
pair({
    x: 1250,
    y: L2 - 180,
    w: 220,
    h: 180
}, 'speakers');
pair({
    x: 0,
    y: L1,
    w: 1100,
    h: T
}, 'ledge');
single({
    x: 1620,
    y: L1,
    w: 1160,
    h: T
}, 'ledge');
pair({
    x: 0,
    y: L1 - 180,
    w: 370,
    h: 180
}, 'speakers');
single({
    x: 2020,
    y: L1 - 180,
    w: 360,
    h: 180
}, 'dj');
pair({
    x: 520,
    y: S,
    w: 1320,
    h: T
}, 'ledge');
pair({
    x: 1150,
    y: S - 90,
    w: 120,
    h: 90
}, 'esky');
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



const POOLS = [{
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




const IMGS = {};
for (const k of ['plate', 'ledge', 'floor', 'beam', 'speakers', 'esky', 'dj', 'pillar', 'ferry', 'bat',
        'boards'
    ]) IMGS[k] = `assets/maps/sydney-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const PLATE = [0, -433.3, 4400, 2933.3];
const SKY_TOP = 'rgb(20,24,61)';
const STRIP_TILE = 560;
const STRIP = {
    ledge: 'ledge',
    beam: 'beam'
};
const PROP = {
    speakers: 'speakers',
    dj: 'dj',
    esky: 'esky'
};
const ASPECT = {
    pillar: 0.2095,
    ferry: 2.5904,
    bat: 2.0871,
    boards: 0.9772
};
const HAZE = 'rgba(24,40,70,';


const COLUMNS = [
    [540, L2 + T, L3],
    [1740, L2 + T, L3],
    [1000, L1 + T, L2],
    [1640, L1 + T, L2],
    [540, S + T, L1],
    [1740, S + T, L1]
];
const COL_W = 72;

const BOARDS = [1560, 200];

const FERRY_P = 50,
    FERRY_Y = 1790,
    FERRY_W = 330;

const BATS = [];
for (let q = 0; q < 4; q++) BATS.push(rr(500, 3900), rr(150, 800), rr(300, 800), rr(60, 180), rr(0.15, 0.28) * (q & 1 ? 1 : -1), rnd() * TAU);

const FESTOON = [
    [520, 1840, L2 + T],
    [0, 1100, L1 + T],
    [520, 1840, S + T]
];
const BULB = 44,
    SPAN = 330,
    SAG = 34;
const BULB_COL = ['255,214,140', '255,170,120', '255,236,180'];

const RIPPLES = [];
for (let q = 0; q < 8; q++) RIPPLES.push(rnd(), rr(2.5, 4.5), rnd(), rr(40, 110));

const FW_P = 0.6,
    FW_UP = 0.7,
    FW_BURST = 2.4;
const FW_COL = ['255,214,110', '255,90,90', '120,255,160', '120,190,255', '255,255,255', '255,120,220', '255,160,60'];
const FW_N = 30;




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

function sprite(ctx, im, x, yb, w, aspect) {
    const h = w / aspect;
    ctx.drawImage(im, x, yb - h, w, h);
}

function lip(ctx, x, y, w, a) {
    ctx.fillStyle = 'rgba(34,18,8,0.85)';
    ctx.fillRect(x - 1, y - 3, w + 2, 3);
    ctx.fillStyle = `rgba(255,232,190,${a})`;
    ctx.fillRect(x + 1, y, w - 2, 3);
}


function firework(ctx, game, c, t, k, tier) {
    const h0 = hash(k * 7 + 1),
        h1 = hash(k * 7 + 2),
        h2 = hash(k * 7 + 3),
        h3 = hash(k * 7 + 4);
    const a = t - (k * FW_P + h0 * 0.5);
    if (a < 0 || a > FW_UP + FW_BURST) return;
    const cx = 300 + h1 * 3800,
        cy = 20 + h2 * 640;
    const col = FW_COL[Math.floor(h3 * FW_COL.length) % FW_COL.length];
    const R = 270 + 190 * hash(k * 7 + 5);
    if (!inCull(game, cx - R - 40, cy - R - 40, R * 2 + 80, 1720 - cy + R + 80)) return;
    if (a < FW_UP) {
        const f = a / FW_UP,
            e = 1 - (1 - f) * (1 - f);
        const y = 1700 + (cy - 1700) * e;
        ctx.fillStyle = `rgba(${col},0.9)`;
        ctx.fillRect(cx - 3, y, 6, 14);
        ctx.fillStyle = `rgba(${col},0.3)`;
        ctx.fillRect(cx - 2, y + 14, 4, 80);
        return;
    }
    const u = (a - FW_UP) / FW_BURST;
    const r = R * (1 - (1 - u) * (1 - u) * (1 - u));
    const fall = 180 * u * u;
    const al = Math.pow(1 - u, 1.4);
    if (u < 0.3) {
        ctx.globalAlpha = (1 - u / 0.3) * 0.8;
        blob(ctx, unitGlow(ctx, c, 'flash', [
            [0, 'rgba(255,240,210,0.55)'],
            [0.4, 'rgba(255,220,180,0.12)'],
            [1, 'rgba(255,200,160,0)']
        ]), cx, cy, R * 1.3);
    }
    const n = tier < 2 ? FW_N : 12;
    const twinkle = hash(k * 7 + 6) > 0.6;
    for (let i = 0; i < n; i++) {
        const ang = (i / n) * TAU + hash(k * 131 + i) * 0.2;
        const rk = r * (0.85 + 0.15 * hash(k * 173 + i));
        const x = cx + Math.cos(ang) * rk,
            y = cy + Math.sin(ang) * rk + fall;
        let aa = al;
        if (twinkle && u > 0.4) aa *= 0.5 + 0.5 * Math.sin(t * 40 + i * 2.1);
        ctx.globalAlpha = aa;
        ctx.fillStyle = `rgba(${col},1)`;
        ctx.fillRect(x - 5, y - 5, 10, 10);
        if (tier < 2) {
            ctx.globalAlpha = aa * 0.45;
            const x2 = cx + Math.cos(ang) * rk * 0.78,
                y2 = cy + Math.sin(ang) * rk * 0.78 + fall * 0.8;
            ctx.fillRect((x + x2) / 2 - 4, (y + y2) / 2 - 4, 8, 8);
            ctx.globalAlpha = aa * 0.2;
            ctx.fillRect(x2 - 3, y2 - 3, 6, 6);
        }
    }

    if (hash(k * 7 + 8) > 0.5) {
        const col2 = FW_COL[(Math.floor(h3 * FW_COL.length) + 3) % FW_COL.length];
        ctx.fillStyle = `rgba(${col2},1)`;
        const m = n >> 1;
        for (let i = 0; i < m; i++) {
            const ang = (i / m) * TAU + 0.3;
            ctx.globalAlpha = al;
            ctx.fillRect(cx + Math.cos(ang) * r * 0.5 - 4, cy + Math.sin(ang) * r * 0.5 + fall - 4, 8, 8);
        }
    }
    ctx.globalAlpha = 1;
}


export default {
    name: N_('SYDNEY'),
    images: Object.values(IMGS),
    music: 'upbeat',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,
    zones: POOLS,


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
                l.addColorStop(0, '#14183d');
                l.addColorStop(0.6, '#1e4a5a');
                l.addColorStop(1, '#16304a');
                return l;
            });
            ctx.fillStyle = lg;
            ctx.fillRect(-900, PLATE[1], W + 1800, H + 400 - PLATE[1]);
        }


        ctx.globalCompositeOperation = 'lighter';
        const k1 = Math.floor(t / FW_P);
        for (let k = k1 - Math.ceil((FW_UP + FW_BURST + 0.5) / FW_P); k <= k1; k++) firework(ctx, game, c, t, k, tier);
        ctx.globalCompositeOperation = 'source-over';


        const fe = img('ferry');
        if (fe) {
            const n = Math.floor(t / FERRY_P),
                u = (t - n * FERRY_P) / FERRY_P;
            const left = (n & 1) === 1;
            const x = left ? W + 600 - u * (W + 1200) - FERRY_W / 2 : -600 + u * (W + 1200) - FERRY_W / 2;
            const fh = FERRY_W / ASPECT.ferry;
            if (inCull(game, x, FERRY_Y - fh, FERRY_W, fh)) {
                const bob = Math.sin(t * 1.1) * 2;
                const im = hazed(c, 'ferry', fe, 0.35);
                if (left) {
                    ctx.save();
                    ctx.translate(x + FERRY_W, FERRY_Y - fh + bob);
                    ctx.scale(-1, 1);
                    ctx.drawImage(im, 0, 0, FERRY_W, fh);
                    ctx.restore();
                } else ctx.drawImage(im, x, FERRY_Y - fh + bob, FERRY_W, fh);
            }
        }


        const bt = img('bat');
        if (bt && tier < 2) {
            const hz = hazed(c, 'bat', bt, 0.3);
            for (let q = 0; q < BATS.length; q += 6) {
                const a = t * BATS[q + 4] + BATS[q + 5];
                const x = BATS[q] + Math.cos(a) * BATS[q + 2],
                    y = BATS[q + 1] + Math.sin(a * 2) * BATS[q + 3];
                const w = 110;
                if (!inCull(game, x - w, y - w, w * 2, w * 2)) continue;
                const left = -Math.sin(a) * BATS[q + 4] < 0;
                ctx.save();
                ctx.translate(x, y);
                ctx.scale(left ? -1 : 1, 0.55 + 0.45 * Math.abs(Math.sin(t * 4 + q)));
                ctx.drawImage(hz, -w / 2, -w / ASPECT.bat / 2, w, w / ASPECT.bat);
                ctx.restore();
            }
        }


        const col = img('pillar');
        for (const [cx, y0, y1] of COLUMNS) {
            for (const side of [0, 1]) {
                const x = side ? W - cx - COL_W : cx;
                if (!inCull(game, x, y0, COL_W, y1 - y0)) continue;
                if (col) ctx.drawImage(hazed(c, 'pillar', col, 0.3), x, y0, COL_W, y1 - y0 + 4);
                else {
                    ctx.fillStyle = 'rgba(140,110,70,0.85)';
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
                    lg.addColorStop(0, '#6a4a2a');
                    lg.addColorStop(1, '#1e140c');
                    return lg;
                });
                ctx.fillRect(-900, y + T, W + 1800, H + 400 - y - T);
                const fl = img('floor');
                if (fl) tileRun(ctx, fl, STRIP_TILE, -900, W + 900, y, T);
                else {
                    ctx.fillStyle = '#c89058';
                    ctx.fillRect(-900, y, W + 1800, T);
                }
            }

            for (let b = 0; b < POOLS.length; b++) {
                const P = POOLS[b];
                if (!inCull(game, P.x - 30, y - 120, P.w + 60, T + 140)) continue;
                ctx.fillStyle = '#e8e4da';
                ctx.fillRect(P.x - 16, y, P.w + 32, T - 4);
                ctx.fillStyle = grad(ctx, c, 'pool', (g) => {
                    const lg = g.createLinearGradient(0, y, 0, y + T);
                    lg.addColorStop(0, 'rgba(90,230,240,0.98)');
                    lg.addColorStop(1, 'rgba(10,110,160,0.98)');
                    return lg;
                });
                ctx.fillRect(P.x, y + 2, P.w, T - 10);
                ctx.fillStyle = 'rgba(220,255,255,0.55)';
                ctx.fillRect(P.x + 20, y + 3, P.w - 40, 3);
                if (tier < 2) {
                    ctx.globalCompositeOperation = 'lighter';
                    blob(ctx, unitGlow(ctx, c, 'pglow', [
                            [0, 'rgba(80,220,255,0.22)'],
                            [1, 'rgba(80,220,255,0)']
                        ]),
                        P.x + P.w / 2, y, P.w * 0.62, 0.22);
                    ctx.globalCompositeOperation = 'source-over';
                    ctx.fillStyle = 'rgba(230,255,255,0.6)';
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


        const bd = img('boards');
        if (bd) {
            const [px, ph] = BOARDS;
            const w = ph * ASPECT.boards;
            for (const side of [0, 1]) {
                const x = side ? W - px - w / 2 : px - w / 2;
                if (!inCull(game, x, L3 - ph, w, ph)) continue;
                sprite(ctx, bd, x, L3 + 4, w, ASPECT.boards);
            }
        }


        if (tier < 2) {
            for (let f = 0; f < FESTOON.length; f++) {
                const [a0, a1, fy] = FESTOON[f];
                for (const side of [0, 1]) {
                    const x0 = side ? W - a1 : a0,
                        x1 = side ? W - a0 : a1;
                    if (!inCull(game, x0, fy, x1 - x0, SAG + 20)) continue;
                    ctx.strokeStyle = 'rgba(30,20,14,0.7)';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    for (let u = x0; u < x1; u += SPAN) {
                        const v = Math.min(u + SPAN, x1);
                        ctx.moveTo(u, fy + 4);
                        ctx.quadraticCurveTo((u + v) / 2, fy + 4 + SAG * 2, v, fy + 4);
                    }
                    ctx.stroke();
                    let q = 0;
                    for (let u = x0 + BULB / 2; u < x1; u += BULB, q++) {
                        const s0 = x0 + Math.floor((u - x0) / SPAN) * SPAN,
                            s1 = Math.min(s0 + SPAN, x1);
                        const k = (u - s0) / (s1 - s0);
                        const by = fy + 4 + SAG * 4 * k * (1 - k);
                        const tw = 0.75 + 0.25 * Math.sin(t * 2.5 + q * 1.7 + f);
                        ctx.fillStyle = `rgba(${BULB_COL[q % 3]},${0.25 * tw})`;
                        ctx.fillRect(u - 7, by - 4, 14, 14);
                        ctx.fillStyle = `rgba(${BULB_COL[q % 3]},${tw})`;
                        ctx.fillRect(u - 3, by, 6, 7);
                    }
                }
            }
        }


        for (let i = 1; i < n; i++) {
            const sk = STRIP[KIND[i]];
            if (!sk) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x - 4, y - 4, s.w + 8, s.h + 30)) continue;
            ctx.fillStyle = 'rgba(8,12,30,0.3)';
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 10);
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 22);
            ctx.fillStyle = '#24160c';
            ctx.fillRect(x - 3, y - 3, s.w + 6, s.h + 6);
            const im = img(sk);
            if (im) tileRun(ctx, im, STRIP_TILE, x, x + s.w, y, s.h);
            else {
                ctx.fillStyle = sk === 'beam' ? '#d0a870' : '#d8a868';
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
            ctx.fillStyle = 'rgba(8,12,30,0.32)';
            ctx.fillRect(x - 6, y + s.h - 6, s.w + 12, 8);
            const im = img(pk);
            if (im) {

                const nc = s.w > 300 && pk === 'speakers' ? 2 : 1,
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
                ctx.fillStyle = pk === 'esky' ? '#3060b0' : '#2a2a30';
                ctx.fillRect(x, y, s.w, s.h);
            }

            if (pk === 'speakers' && tier < 2) {
                const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 2)), 8);
                if (beat > 0.05) {
                    ctx.fillStyle = `rgba(255,220,170,${0.12 * beat})`;
                    ctx.fillRect(x, y, s.w, s.h);
                }
            }
        }


        for (let i = 1; i < n; i++) {
            if (PROP[KIND[i]]) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x, y - 3, s.w, 6)) continue;
            lip(ctx, x, y, s.w, 0.85);
        } {
            const s = slabs[0];
            if (s) {
                const y = s.y + (s.oy || 0);
                const [a, b] = POOLS;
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
                const lg = ctx.createLinearGradient(0, top, 0, L3);
                lg.addColorStop(0, 'rgba(60,210,235,0)');
                lg.addColorStop(1, 'rgba(60,210,235,0.7)');
                ctx.fillStyle = lg;
                ctx.fillRect(p.x - r * 1.1, top, r * 2.2, L3 - top);
            }
        }
        frame(ctx, W, H, PAL.edge);
    },
};
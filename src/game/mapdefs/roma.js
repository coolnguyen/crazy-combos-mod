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

let _seed = 0x50A | 0;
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
    slab: '#e8e2d6',
    slabShade: '#3a2a22',
    sky: '#c8a0a0',
    edge: 'rgba(255,230,200,0.10)',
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
}, 'mosaic');
pair({
    x: 0,
    y: L3 - 180,
    w: 370,
    h: 180
}, 'rack');
single({
    x: 2020,
    y: L3 - 180,
    w: 360,
    h: 180
}, 'fountain');
pair({
    x: 1300,
    y: L3 - 90,
    w: 120,
    h: 90
}, 'amphorae');
pair({
    x: 520,
    y: L2,
    w: 1320,
    h: T
}, 'marble');
pair({
    x: 860,
    y: L2 - 90,
    w: 120,
    h: 90
}, 'amphorae');
pair({
    x: 1250,
    y: L2 - 180,
    w: 220,
    h: 180
}, 'plinth');
pair({
    x: 0,
    y: L1,
    w: 1100,
    h: T
}, 'marble');
single({
    x: 1620,
    y: L1,
    w: 1160,
    h: T
}, 'marble');
pair({
    x: 0,
    y: L1 - 180,
    w: 370,
    h: 180
}, 'rack');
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
}, 'marble');
pair({
    x: 1150,
    y: S - 90,
    w: 120,
    h: 90
}, 'amphorae');
single({
    x: 1760,
    y: S - 180,
    w: 880,
    h: 30
}, 'timber');
single({
    x: 2000,
    y: S - 360,
    w: 400,
    h: 30
}, 'timber');

const SPAWN_X = 720;






const BATHS = [{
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
for (const k of ['plate', 'marble', 'mosaic', 'timber', 'plinth', 'rack', 'fountain', 'altar', 'amphorae',
        'column', 'bird', 'banner', 'oleander'
    ]) IMGS[k] = `assets/maps/roma-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const PLATE = [0, -433.3, 4400, 2933.3];
const SKY_TOP = 'rgb(123,123,153)';
const STRIP_TILE = 560;
const STRIP = {
    marble: 'marble',
    timber: 'timber'
};
const PROP = {
    rack: 'rack',
    fountain: 'fountain',
    amphorae: 'amphorae',
    plinth: 'plinth',
    altar: 'altar'
};
const FLAT_TOP = {
    rack: true,
    plinth: true,
    altar: true
};
const ASPECT = {
    column: 0.3921,
    bird: 1.4564,
    banner: 0.7009,
    oleander: 0.9921
};
const HAZE = 'rgba(232,196,186,';


const SUN = [3616, 1065];

const COLUMNS = [
    [540, L2 + T, L3],
    [1740, L2 + T, L3],
    [1000, L1 + T, L2],
    [1640, L1 + T, L2],
    [540, S + T, L1],
    [1740, S + T, L1]
];
const COL_W = 96;

const BANNERS = [
    [620, S],
    [1680, L1]
];
const BAN_H = 230;

const PLANTS = [
    [1580, 150]
];

const BIRDS = [];
for (let q = 0; q < 5; q++) BIRDS.push(rr(500, 3900), rr(100, 800), rr(300, 800), rr(60, 200), rr(0.25, 0.45) * (q & 1 ? 1 : -1), rnd() * TAU);

const STEAM = [];
for (let q = 0; q < 14; q++) STEAM.push(rnd(), rnd(), rr(0.8, 1.3));

const RIPPLES = [];
for (let q = 0; q < 10; q++) RIPPLES.push(rnd(), rr(2.5, 4.5), rnd(), rr(40, 120));

const DROPS = 16;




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
    ctx.fillStyle = 'rgba(40,24,18,0.85)';
    ctx.fillRect(x - 1, y - 3, w + 2, 3);
    ctx.fillStyle = `rgba(255,236,206,${a})`;
    ctx.fillRect(x + 1, y, w - 2, 3);
}


export default {
    name: N_('ROMA'),
    images: Object.values(IMGS),
    music: 'upbeat',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,
    zones: BATHS,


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
                l.addColorStop(0, '#7b7b99');
                l.addColorStop(0.5, '#f0b890');
                l.addColorStop(1, '#d8b0a0');
                return l;
            });
            ctx.fillStyle = lg;
            ctx.fillRect(-900, PLATE[1], W + 1800, H + 400 - PLATE[1]);
        }


        if (inCull(game, SUN[0] - 900, SUN[1] - 600, 1800, 1200)) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.9 + 0.1 * Math.sin(t * 0.4);
            blob(ctx, unitGlow(ctx, c, 'sun', [
                    [0, 'rgba(255,230,170,0.5)'],
                    [0.2, 'rgba(255,190,120,0.2)'],
                    [1, 'rgba(255,160,110,0)']
                ]),
                SUN[0], SUN[1], 800, 0.65);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        const bd = img('bird');
        if (bd && tier < 2) {
            const hz = hazed(c, 'bird', bd, 0.3);
            for (let q = 0; q < BIRDS.length; q += 6) {
                const a = t * BIRDS[q + 4] + BIRDS[q + 5];
                const x = BIRDS[q] + Math.cos(a) * BIRDS[q + 2],
                    y = BIRDS[q + 1] + Math.sin(a * 2) * BIRDS[q + 3];
                const w = 70;
                if (!inCull(game, x - w, y - w, w * 2, w * 2)) continue;
                const right = -Math.sin(a) * BIRDS[q + 4] > 0;
                ctx.save();
                ctx.translate(x, y);
                ctx.scale(right ? -1 : 1, 0.75 + 0.25 * Math.sin(t * 9 + q));
                ctx.drawImage(hz, -w / 2, -w / ASPECT.bird / 2, w, w / ASPECT.bird);
                ctx.restore();
            }
        }


        const col = img('column');
        for (const [cx, y0, y1] of COLUMNS) {
            for (const side of [0, 1]) {
                const x = side ? W - cx - COL_W : cx;
                if (!inCull(game, x, y0, COL_W, y1 - y0)) continue;
                if (col) ctx.drawImage(hazed(c, 'column', col, 0.22), x, y0, COL_W, y1 - y0 + 4);
                else {
                    ctx.fillStyle = 'rgba(232,224,212,0.85)';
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
                    lg.addColorStop(0, '#7a3a28');
                    lg.addColorStop(1, '#2a140e');
                    return lg;
                });
                ctx.fillRect(-900, y + T, W + 1800, H + 400 - y - T);
                const mo = img('mosaic');
                if (mo) tileRun(ctx, mo, STRIP_TILE, -900, W + 900, y, T);
                else {
                    ctx.fillStyle = '#3a7a8a';
                    ctx.fillRect(-900, y, W + 1800, T);
                }
            }

            for (let b = 0; b < BATHS.length; b++) {
                const BATH = BATHS[b];
                if (!inCull(game, BATH.x - 30, y - 300, BATH.w + 60, T + 320)) continue;
                ctx.fillStyle = grad(ctx, c, 'water', (g) => {
                    const lg = g.createLinearGradient(0, y, 0, y + T);
                    lg.addColorStop(0, 'rgba(70,170,180,0.92)');
                    lg.addColorStop(1, 'rgba(24,80,100,0.96)');
                    return lg;
                });
                ctx.beginPath();
                ctx.moveTo(BATH.x - 14, y);
                ctx.lineTo(BATH.x + 30, y + T - 6);
                ctx.lineTo(BATH.x + BATH.w - 30, y + T - 6);
                ctx.lineTo(BATH.x + BATH.w + 14, y);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = 'rgba(255,236,210,0.35)';
                ctx.fillRect(BATH.x + 20, y + 2, BATH.w - 40, 3);
                if (tier < 2) {
                    ctx.fillStyle = 'rgba(255,240,220,0.4)';
                    for (let q = 0; q < RIPPLES.length; q += 4) {
                        const u = ((t / RIPPLES[q + 1] + RIPPLES[q + 2]) % 1 + 1) % 1;
                        const rw = RIPPLES[q + 3] * (0.6 + 0.4 * Math.sin(u * Math.PI));
                        const rx = BATH.x + 50 + RIPPLES[q] * (BATH.w - 100);
                        ctx.globalAlpha = Math.sin(u * Math.PI);
                        ctx.fillRect(rx - rw / 2, y + 10 + u * 34, rw, 2);
                    }
                    ctx.globalAlpha = 1;

                    const puff = unitGlow(ctx, c, 'steam', [
                        [0, 'rgba(255,248,240,0.22)'],
                        [0.6, 'rgba(255,246,236,0.1)'],
                        [1, 'rgba(255,244,232,0)']
                    ]);
                    const NS = tier === 0 ? STEAM.length / 6 : STEAM.length / 12;
                    for (let q = 0; q < NS; q++) {
                        const j = (q * 2 + b) * 3 % STEAM.length;
                        const age = ((t * 0.07 + STEAM[j + 1] + b * 0.5) % 1 + 1) % 1;
                        const sx = BATH.x + 60 + STEAM[j] * (BATH.w - 120) + Math.sin(t * 0.5 + j) * 20;
                        ctx.globalAlpha = (1 - age) * Math.min(1, age * 5);
                        blob(ctx, puff, sx, y - 10 - age * 260, (40 + age * 90) * STEAM[j + 2], 0.7);
                    }
                    ctx.globalAlpha = 1;
                }
            }


            if (inCull(game, 2020, L3 - 400, 360, 220)) {
                const top = L3 - 196,
                    h = 150 + 6 * Math.sin(t * 5);
                ctx.fillStyle = 'rgba(220,242,250,0.75)';
                ctx.beginPath();
                ctx.moveTo(MID - 9, top);
                ctx.quadraticCurveTo(MID - 3, top - h * 0.7, MID, top - h - 40);
                ctx.quadraticCurveTo(MID + 3, top - h * 0.7, MID + 9, top);
                ctx.fill();
                ctx.strokeStyle = 'rgba(220,242,250,0.5)';
                ctx.lineWidth = 5;
                ctx.lineCap = 'round';
                for (const dir of [-1, 1]) {
                    ctx.beginPath();
                    ctx.moveTo(MID + dir * 20, top);
                    ctx.quadraticCurveTo(MID + dir * 95, top - h * 2, MID + dir * 165, top);
                    ctx.stroke();
                }
                ctx.fillStyle = 'rgba(240,252,255,0.95)';
                for (const dir of [-1, 1]) {
                    for (let q = 0; q < DROPS; q += 2) {
                        const u = ((t * 0.9 + q / DROPS) % 1 + 1) % 1;
                        const x = MID + dir * (20 + u * 145);
                        const yy = top - h * 4 * u * (1 - u);
                        ctx.beginPath();
                        ctx.arc(x, yy, 4.5 - u * 1.5, 0, TAU);
                        ctx.fill();
                    }
                }
            }
        }


        const ol = img('oleander');
        if (ol) {
            for (const [px, ph] of PLANTS) {
                const w = ph * ASPECT.oleander;
                for (const side of [0, 1]) {
                    const x = side ? W - px - w / 2 : px - w / 2;
                    if (!inCull(game, x, L3 - ph, w, ph)) continue;
                    sprite(ctx, ol, x, L3 + 4, w, ASPECT.oleander, side === 1);
                }
            }
        }


        const bn = img('banner');
        if (bn) {
            const bw = BAN_H * ASPECT.banner;
            for (let k = 0; k < BANNERS.length; k++) {
                const [bx, by] = BANNERS[k];
                for (const side of [0, 1]) {
                    const x = side ? W - bx - bw : bx;
                    if (!inCull(game, x - 20, by - BAN_H, bw + 40, BAN_H)) continue;
                    const sk = 0.04 * Math.sin(t * 1.3 + k * 2 + side);
                    ctx.save();
                    ctx.translate(x + (side ? bw : 0), by - BAN_H);
                    ctx.transform(side ? -1 : 1, 0, sk, 1, 0, 0);
                    ctx.drawImage(bn, 0, 0, bw, BAN_H + 4);
                    ctx.restore();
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
            ctx.fillStyle = 'rgba(60,30,30,0.22)';
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 10);
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 22);
            ctx.fillStyle = '#2a1a14';
            ctx.fillRect(x - 3, y - 3, s.w + 6, s.h + 6);
            const im = img(sk);
            if (im) tileRun(ctx, im, STRIP_TILE, x, x + s.w, y, s.h);
            else {
                ctx.fillStyle = sk === 'timber' ? '#9a3a2a' : '#e8e2d6';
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
            if (pk !== 'fountain') {
                ctx.fillStyle = 'rgba(60,30,30,0.3)';
                ctx.fillRect(x - 6, y + s.h - 6, s.w + 12, 8);
            }
            const im = img(pk);
            if (im) {

                const nc = s.w > 300 && pk === 'rack' ? 2 : 1,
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
                ctx.fillStyle = pk === 'rack' ? '#6a4028' : pk === 'amphorae' ? '#b06a40' : '#e0dace';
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
                const [a, b] = BATHS;
                lip(ctx, -900, y, a.x - 20 + 900, 0.7);
                lip(ctx, a.x + a.w + 20, y, b.x - 40 - a.x - a.w, 0.7);
                lip(ctx, b.x + b.w + 20, y, W + 900 - b.x - b.w - 20, 0.7);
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
                lg.addColorStop(0, 'rgba(40,140,160,0)');
                lg.addColorStop(1, 'rgba(40,140,160,0.7)');
                ctx.fillStyle = lg;
                ctx.fillRect(p.x - r * 1.1, top, r * 2.2, L3 - top);
            }
        }
        frame(ctx, W, H, PAL.edge);
    },
};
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

let _seed = 0x1250 | 0;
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
    accent: '#ffc861',
    slab: '#d8c09a',
    slabShade: '#3a2a18',
    sky: '#8a96b0',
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

const HX = 1080,
    HW = 520,
    BX = HX + 150,
    BW = 220;
single({
    x: 0,
    y: FLOOR,
    w: W,
    h: H - FLOOR
}, 'cobbles');
pair({
    x: 0,
    y: BERTH,
    w: HX,
    h: FT
}, 'stone');
single({
    x: HX + HW,
    y: BERTH,
    w: W - 2 * (HX + HW),
    h: FT
}, 'oak');
pair({
    x: BX,
    y: FLOOR - 180,
    w: BW,
    h: 180
}, 'cart');
pair({
    x: 640,
    y: FLOOR - 90,
    w: 120,
    h: 90
}, 'barrels');
pair({
    x: 0,
    y: GUN,
    w: 1840,
    h: FT
}, 'oak');
single({
    x: 2020,
    y: BERTH - 180,
    w: 360,
    h: 180
}, 'altar');
pair({
    x: 420,
    y: GUN - 90,
    w: 140,
    h: 90
}, 'gargoyle');
pair({
    x: 0,
    y: TOP,
    w: HX,
    h: FT
}, 'stone');
single({
    x: HX + HW,
    y: TOP,
    w: W - 2 * (HX + HW),
    h: FT
}, 'oak');
pair({
    x: BX,
    y: GUN - 180,
    w: BW,
    h: 180
}, 'cart');
pair({
    x: 0,
    y: QD,
    w: 640,
    h: FT
}, 'stone');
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
}, 'stone');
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



const PIT = {
    type: 'lava',
    x: 2080,
    y: FLOOR - 36,
    w: 240,
    h: 36,
    draw: false
};




const IMGS = {};
for (const k of ['plate', 'oak', 'stone', 'cobbles', 'cart', 'altar', 'barrels', 'gargoyle', 'pillar',
        'treadwheel', 'crow', 'banner', 'bell'
    ]) IMGS[k] = `assets/maps/notre-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const PLATE = [0, -433.3, 4400, 2933.3];
const SKY_TOP = 'rgb(127,136,165)';
const STRIP_TILE = 420;
const STRIP = {
    oak: 'oak',
    stone: 'stone',
    pole: 'oak'
};
const PROP = {
    cart: 'cart',
    altar: 'altar',
    barrels: 'barrels',
    gargoyle: 'gargoyle'
};
const FLAT_TOP = {
    altar: true
};
const FIT = {
    gargoyle: true
};
const ASPECT = {
    gargoyle: 1.1137,
    pillar: 0.1438,
    treadwheel: 1.0051,
    crow: 1.1262,
    banner: 0.6078,
    bell: 0.7804
};
const HAZE = 'rgba(120,132,160,';


const WHEEL = [330, 1310, 140];

const BELL = [290, 250];
const BELL_W = 96;

const CROWS = [];
for (let q = 0; q < 4; q++) CROWS.push(rr(600, 3800), rr(150, 650), rr(400, 900), rr(60, 160), rr(0.12, 0.22) * (q & 1 ? 1 : -1), rnd() * TAU);

const BANNERS = [
    [560, TOP],
    [1500, GUN]
];
const BAN_H = 210;

const BUBBLES = [];
for (let q = 0; q < 6; q++) BUBBLES.push(rnd(), rr(1.4, 2.8), rnd(), rr(6, 12));
const SPARKS = [];
for (let q = 0; q < 12; q++) SPARKS.push(rnd(), rr(-1, 1), rr(0.6, 1.4));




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

function lip(ctx, x, y, w, a) {
    ctx.fillStyle = 'rgba(30,18,8,0.85)';
    ctx.fillRect(x - 1, y - 3, w + 2, 3);
    ctx.fillStyle = `rgba(255,232,186,${a})`;
    ctx.fillRect(x + 1, y, w - 2, 3);
}

function bellSwing(t, k) {
    const u = ((t + k * 3) % 24 + 24) % 24;
    if (u > 7) return 0;
    return 0.42 * Math.sin(u * 3.2) * (1 - u / 7);
}


export default {
    name: N_('NOTRE-DAME'),
    images: Object.values(IMGS),
    music: 'castle',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,
    zones: [PIT],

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
                l.addColorStop(0, '#7f88a5');
                l.addColorStop(1, '#aab4c8');
                return l;
            });
            ctx.fillStyle = lg;
            ctx.fillRect(-900, PLATE[1], W + 1800, H + 400 - PLATE[1]);
        }


        const cr = img('crow');
        if (cr && tier < 2) {
            const hz = hazed(c, 'crow', cr, 0.25);
            for (let q = 0; q < CROWS.length; q += 6) {
                const a = t * CROWS[q + 4] + CROWS[q + 5];
                const x = CROWS[q] + Math.cos(a) * CROWS[q + 2],
                    y = CROWS[q + 1] + Math.sin(a * 2) * CROWS[q + 3];
                const w = 80;
                if (!inCull(game, x - w, y - w, w * 2, w * 2)) continue;
                const right = -Math.sin(a) * CROWS[q + 4] > 0;
                ctx.save();
                ctx.translate(x, y);
                ctx.scale(right ? 1 : -1, 0.7 + 0.3 * Math.sin(t * 6 + q));
                ctx.drawImage(hz, -w / 2, -w / ASPECT.crow / 2, w, w / ASPECT.crow);
                ctx.restore();
            }
        }


        const pi = img('pillar');
        const PW = 130,
            PY = QD + 28;
        if (inCull(game, MID - PW / 2, PY, PW, FLOOR - PY)) {
            if (pi) ctx.drawImage(hazed(c, 'pillar', pi, 0.2), MID - PW / 2, PY, PW, FLOOR - PY + 6);
            else {
                ctx.fillStyle = '#b8aa90';
                ctx.fillRect(MID - PW / 2, PY, PW, FLOOR - PY);
            }
        }


        const tw = img('treadwheel');
        if (tw) {
            const [wx, wy, wr] = WHEEL;
            const im = hazed(c, 'wheel', tw, 0.22);
            for (const side of [0, 1]) {
                const x = side ? W - wx : wx;
                if (!inCull(game, x - wr, wy - wr, wr * 2, wr * 2)) continue;
                ctx.save();
                ctx.translate(x, wy);
                ctx.rotate((side ? -1 : 1) * t * 0.35);
                ctx.drawImage(im, -wr, -wr, wr * 2, wr * 2);
                ctx.restore();
            }
        }


        const bl = img('bell');
        for (const side of [0, 1]) {
            const bx = side ? W - BELL[0] : BELL[0],
                top = BELL[1];
            if (!inCull(game, bx - 120, top - 40, 240, NEST - top + 40)) continue;
            ctx.fillStyle = '#5a3c22';
            ctx.fillRect(bx - 104, top - 30, 12, NEST - top + 30);
            ctx.fillRect(bx + 92, top - 30, 12, NEST - top + 30);
            ctx.fillRect(bx - 116, top - 40, 232, 16);
            const sw = bellSwing(t, side);
            const bh = BELL_W / ASPECT.bell;
            ctx.save();
            ctx.translate(bx, top - 24);
            ctx.rotate(sw);
            ctx.fillStyle = '#2a2420';
            ctx.fillRect(-2, 0, 4, 16);
            if (bl) ctx.drawImage(bl, -BELL_W / 2, 14, BELL_W, bh);
            else {
                ctx.fillStyle = '#9a7a40';
                ctx.fillRect(-BELL_W / 2, 14, BELL_W, bh);
            }
            ctx.restore();

            if (sw !== 0 && tier < 2) {
                const u = ((t + side * 3) % 24 + 24) % 24;
                ctx.strokeStyle = `rgba(255,236,190,${0.3 * (1 - u / 7)})`;
                ctx.lineWidth = 3;
                for (let k = 0; k < 2; k++) {
                    const r = 70 + ((u * 120 + k * 60) % 120);
                    ctx.beginPath();
                    ctx.arc(bx, top + 60, r, 0, TAU);
                    ctx.stroke();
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
                    const lg = g.createLinearGradient(0, y + GT, 0, H);
                    lg.addColorStop(0, '#5a4a3a');
                    lg.addColorStop(1, '#1e1812');
                    return lg;
                });
                ctx.fillRect(-900, y + GT, W + 1800, H + 400 - y - GT);
                const cb = img('cobbles');
                if (cb) tileRun(ctx, cb, STRIP_TILE, -900, W + 900, y, GT);
                else {
                    ctx.fillStyle = '#8a7a66';
                    ctx.fillRect(-900, y, W + 1800, GT);
                }
            }

            if (inCull(game, PIT.x - 260, y - 400, PIT.w + 520, GT + 420)) {
                const fl = 0.85 + 0.1 * Math.sin(t * 5.3) + 0.05 * Math.sin(t * 13.1);
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = fl;
                blob(ctx, unitGlow(ctx, c, 'pglow', [
                        [0, 'rgba(255,170,70,0.5)'],
                        [0.4, 'rgba(255,110,40,0.16)'],
                        [1, 'rgba(255,80,20,0)']
                    ]),
                    PIT.x + PIT.w / 2, y - 10, 330, 0.75);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
                ctx.fillStyle = '#2a2420';
                ctx.fillRect(PIT.x - 14, y, PIT.w + 28, GT - 10);
                ctx.fillStyle = grad(ctx, c, 'bronze', (g) => {
                    const lg = g.createLinearGradient(0, y, 0, y + GT - 20);
                    lg.addColorStop(0, '#ffe08a');
                    lg.addColorStop(0.3, '#ff9a30');
                    lg.addColorStop(1, '#a03a10');
                    return lg;
                });
                ctx.fillRect(PIT.x, y + 2, PIT.w, GT - 24);
                if (tier < 2) {
                    for (let q = 0; q < BUBBLES.length; q += 4) {
                        const u = ((t / BUBBLES[q + 1] + BUBBLES[q + 2]) % 1 + 1) % 1;
                        if (u > 0.5) continue;
                        const r = BUBBLES[q + 3] * Math.sin(u / 0.5 * Math.PI);
                        const bx = PIT.x + 20 + BUBBLES[q] * (PIT.w - 40);
                        ctx.fillStyle = '#ffd070';
                        ctx.beginPath();
                        ctx.arc(bx, y + 3, r, Math.PI, TAU);
                        ctx.fill();
                    }
                    ctx.fillStyle = 'rgba(255,214,120,0.95)';
                    for (let q = 0; q < SPARKS.length; q += 3) {
                        const u = ((t * 0.6 * SPARKS[q + 2] + SPARKS[q]) % 1 + 1) % 1;
                        const sx = PIT.x + PIT.w / 2 + SPARKS[q + 1] * 90 * (0.3 + u) + Math.sin(t * 3 + q) * 8;
                        ctx.globalAlpha = 1 - u;
                        ctx.fillRect(sx, y - 10 - u * 300, 3, 3);
                    }
                    ctx.globalAlpha = 1;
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
                    const sk = 0.04 * Math.sin(t * 1.2 + k * 2 + side);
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
            ctx.fillStyle = 'rgba(20,24,40,0.28)';
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 10);
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 22);
            ctx.fillStyle = '#1c1008';
            ctx.fillRect(x - 3, y - 3, s.w + 6, s.h + 6);
            const im = img(sk);
            if (im) tileRun(ctx, im, s.h < FT ? STRIP_TILE * 0.6 : STRIP_TILE, x, x + s.w, y, s.h);
            else {
                ctx.fillStyle = sk === 'oak' ? '#9a6a3a' : '#d8c8a0';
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
            ctx.fillStyle = 'rgba(20,24,40,0.32)';
            ctx.fillRect(x - 6, y + s.h - 6, s.w + 12, 8);
            const im = img(pk);
            if (im) {
                let dx = x,
                    dw = s.w;
                if (FIT[pk]) {
                    dw = s.h * ASPECT[pk];
                    dx = x + (s.w - dw) / 2;
                }
                if (SIDE[i] === 1) {
                    ctx.save();
                    ctx.translate(dx + dw, y);
                    ctx.scale(-1, 1);
                    ctx.drawImage(im, 0, 0, dw, s.h);
                    ctx.restore();
                } else ctx.drawImage(im, dx, y, dw, s.h);
            } else {
                ctx.fillStyle = pk === 'barrels' ? '#8a5a30' : '#d8c8a0';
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
                lip(ctx, -900, y, PIT.x - 14 + 900, 0.7);
                lip(ctx, PIT.x + PIT.w + 14, y, W + 900 - PIT.x - PIT.w - 14, 0.7);
            }
        }
    },

    drawFront(ctx, game, map) {
        frame(ctx, W, H, PAL.edge);
    },
};
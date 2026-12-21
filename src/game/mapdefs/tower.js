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

let _seed = 0x1894 | 0;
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
    slab: '#c89a6a',
    slabShade: '#3a1e12',
    sky: '#5a6494',
    edge: 'rgba(255,220,170,0.10)',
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
}, 'setts');
pair({
    x: 0,
    y: BERTH,
    w: HX,
    h: FT
}, 'brick');
single({
    x: HX + HW,
    y: BERTH,
    w: W - 2 * (HX + HW),
    h: FT
}, 'girder');
pair({
    x: BX,
    y: FLOOR - 180,
    w: BW,
    h: 180
}, 'crates');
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
}, 'girder');
single({
    x: 2020,
    y: BERTH - 180,
    w: 360,
    h: 180
}, 'case');
pair({
    x: 420,
    y: GUN - 90,
    w: 140,
    h: 90
}, 'coil');
pair({
    x: 0,
    y: TOP,
    w: HX,
    h: FT
}, 'brick');
single({
    x: HX + HW,
    y: TOP,
    w: W - 2 * (HX + HW),
    h: FT
}, 'girder');
pair({
    x: BX,
    y: GUN - 180,
    w: BW,
    h: 180
}, 'crates');
pair({
    x: 0,
    y: QD,
    w: 640,
    h: FT
}, 'brick');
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
}, 'brick');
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



const RIVER_W = 560;
const RIVER = [{
        type: 'water',
        x: 0,
        y: FLOOR - 150,
        w: RIVER_W,
        h: 150,
        draw: false
    },
    {
        type: 'water',
        x: W - RIVER_W,
        y: FLOOR - 150,
        w: RIVER_W,
        h: 150,
        draw: false
    },
];




const IMGS = {};
for (const k of ['plate', 'girder', 'brick', 'setts', 'crates', 'case', 'barrels', 'coil', 'column',
        'flywheel', 'gull', 'lamp', 'hook', 'barge'
    ]) IMGS[k] = `assets/maps/tower-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const PLATE = [0, -433.3, 4400, 2933.3];
const SKY_TOP = 'rgb(67,78,133)';
const STRIP_TILE = 420;
const STRIP = {
    girder: 'girder',
    brick: 'brick',
    pole: 'girder'
};
const PROP = {
    crates: 'crates',
    case: 'case',
    barrels: 'barrels',
    coil: 'coil'
};
const FIT = {
    coil: true
};
const ASPECT = {
    coil: 1.9205,
    column: 0.1396,
    flywheel: 1,
    gull: 2.2,
    lamp: 0.2591,
    hook: 0.2693,
    barge: 1.2642
};
const HAZE = 'rgba(70,80,130,';


const WHEEL = [330, 1310, 140];

const HOOK = [290, 250];
const HOOK_W = 56;

const GULLS = [];
for (let q = 0; q < 5; q++) GULLS.push(rr(500, 3900), rr(100, 700), rr(400, 900), rr(60, 160), rr(0.12, 0.22) * (q & 1 ? 1 : -1), rnd() * TAU);

const LAMPS = [
    [560, TOP],
    [1500, GUN],
    [60, BERTH]
];
const LAMP_H = 230;

const BARGE_P = 55,
    BARGE_Y = 1800,
    BARGE_W = 300;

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

function lip(ctx, x, y, w, a) {
    ctx.fillStyle = 'rgba(30,14,8,0.85)';
    ctx.fillRect(x - 1, y - 3, w + 2, 3);
    ctx.fillStyle = `rgba(255,226,176,${a})`;
    ctx.fillRect(x + 1, y, w - 2, 3);
}


export default {
    name: N_('TOWER BRIDGE'),
    images: Object.values(IMGS),
    music: 'forge',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,
    zones: RIVER,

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
                l.addColorStop(0, '#434e85');
                l.addColorStop(1, '#8a8cb0');
                return l;
            });
            ctx.fillStyle = lg;
            ctx.fillRect(-900, PLATE[1], W + 1800, H + 400 - PLATE[1]);
        }


        const bg = img('barge');
        if (bg) {
            const u = (t % BARGE_P) / BARGE_P;
            const x = -600 + u * (W + 1200) - BARGE_W / 2;
            const bh = BARGE_W / ASPECT.barge;
            if (inCull(game, x, BARGE_Y - bh, BARGE_W, bh)) {
                const bob = Math.sin(t * 1.3) * 3;
                ctx.drawImage(hazed(c, 'barge', bg, 0.42), x, BARGE_Y - bh + bob, BARGE_W, bh);
            }
        }


        const gl = img('gull');
        if (gl && tier < 2) {
            const hz = hazed(c, 'gull', gl, 0.15);
            for (let q = 0; q < GULLS.length; q += 6) {
                const a = t * GULLS[q + 4] + GULLS[q + 5];
                const x = GULLS[q] + Math.cos(a) * GULLS[q + 2],
                    y = GULLS[q + 1] + Math.sin(a * 2) * GULLS[q + 3];
                const w = 90;
                if (!inCull(game, x - w, y - w, w * 2, w * 2)) continue;
                const right = -Math.sin(a) * GULLS[q + 4] > 0;
                ctx.save();
                ctx.translate(x, y);
                ctx.scale(right ? -1 : 1, 0.75 + 0.25 * Math.sin(t * 5 + q));
                ctx.drawImage(hz, -w / 2, -w / ASPECT.gull / 2, w, w / ASPECT.gull);
                ctx.restore();
            }
        }


        const co = img('column');
        const PW = 130,
            PY = QD + 28;
        if (inCull(game, MID - PW / 2, PY, PW, FLOOR - PY)) {
            if (co) ctx.drawImage(hazed(c, 'column', co, 0.22), MID - PW / 2, PY, PW, FLOOR - PY + 6);
            else {
                ctx.fillStyle = '#3a4a48';
                ctx.fillRect(MID - PW / 2, PY, PW, FLOOR - PY);
            }
        }


        const fw = img('flywheel');
        if (fw) {
            const [wx, wy, wr] = WHEEL;
            const im = hazed(c, 'wheel', fw, 0.25);
            for (const side of [0, 1]) {
                const x = side ? W - wx : wx;
                if (!inCull(game, x - wr, wy - wr, wr * 2, wr * 2)) continue;
                ctx.save();
                ctx.translate(x, wy);
                ctx.rotate((side ? -1 : 1) * t * 0.9);
                ctx.drawImage(im, -wr, -wr, wr * 2, wr * 2);
                ctx.restore();
            }
        }


        const hk = img('hook');
        for (const side of [0, 1]) {
            const bx = side ? W - HOOK[0] : HOOK[0],
                top = HOOK[1];
            if (!inCull(game, bx - 120, top - 40, 240, NEST - top + 40)) continue;
            ctx.fillStyle = '#4a2c22';
            ctx.fillRect(bx - 104, top - 30, 12, NEST - top + 30);
            ctx.fillRect(bx + 92, top - 30, 12, NEST - top + 30);
            ctx.fillRect(bx - 116, top - 40, 232, 16);
            ctx.fillStyle = 'rgba(255,200,150,0.35)';
            for (let k = -108; k < 112; k += 18) ctx.fillRect(bx + k, top - 36, 3, 3);
            const sw = 0.12 * Math.sin(t * 0.9 + side * 1.7);
            const hh = HOOK_W / ASPECT.hook;
            ctx.save();
            ctx.translate(bx, top - 24);
            ctx.rotate(sw);
            if (hk) ctx.drawImage(hk, -HOOK_W / 2, 0, HOOK_W, hh);
            else {
                ctx.fillStyle = '#3a3634';
                ctx.fillRect(-6, 0, 12, hh);
            }
            ctx.restore();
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
                    lg.addColorStop(0, '#5a3426');
                    lg.addColorStop(1, '#1c100c');
                    return lg;
                });
                ctx.fillRect(-900, y + GT, W + 1800, H + 400 - y - GT);
                const st = img('setts');
                if (st) tileRun(ctx, st, STRIP_TILE, -900, W + 900, y, GT);
                else {
                    ctx.fillStyle = '#8a8480';
                    ctx.fillRect(-900, y, W + 1800, GT);
                }
            }

            for (let k = 0; k < RIVER.length; k++) {
                const z = RIVER[k];
                const x0 = k ? z.x - 20 : -900,
                    x1 = k ? W + 900 : z.x + z.w + 20;
                if (!inCull(game, x0, y - 10, x1 - x0, GT + 20)) continue;
                ctx.fillStyle = grad(ctx, c, 'water', (g) => {
                    const lg = g.createLinearGradient(0, y, 0, y + GT);
                    lg.addColorStop(0, '#3e4a62');
                    lg.addColorStop(1, '#141824');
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
                ctx.fillStyle = 'rgba(255,214,150,0.22)';
                ctx.fillRect(x0 + 40, y + 3, x1 - x0 - 80, 3);
                if (tier < 2) {
                    ctx.fillStyle = 'rgba(255,224,170,0.3)';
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


        const lm = img('lamp');
        const lw = LAMP_H * ASPECT.lamp;
        for (let k = 0; k < LAMPS.length; k++) {
            const [lx, ly] = LAMPS[k];
            for (const side of [0, 1]) {
                const x = side ? W - lx - lw : lx;
                if (!inCull(game, x - 160, ly - LAMP_H - 160, lw + 320, LAMP_H + 160)) continue;
                if (lm) ctx.drawImage(lm, x, ly - LAMP_H, lw, LAMP_H);
                else {
                    ctx.fillStyle = '#2a2622';
                    ctx.fillRect(x + lw / 2 - 4, ly - LAMP_H, 8, LAMP_H);
                }
                if (tier < 2) {
                    const fl = 0.9 + 0.06 * Math.sin(t * 7 + k * 3 + side) + 0.04 * Math.sin(t * 17 + k);
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.globalAlpha = fl;
                    blob(ctx, unitGlow(ctx, c, 'lglow', [
                            [0, 'rgba(255,200,110,0.5)'],
                            [0.35, 'rgba(255,170,80,0.14)'],
                            [1, 'rgba(255,140,60,0)']
                        ]),
                        x + lw / 2, ly - LAMP_H * 0.84, 150);
                    ctx.globalAlpha = 1;
                    ctx.globalCompositeOperation = 'source-over';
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
            ctx.fillStyle = 'rgba(16,18,40,0.3)';
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 10);
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 22);
            ctx.fillStyle = '#1c0e08';
            ctx.fillRect(x - 3, y - 3, s.w + 6, s.h + 6);
            const im = img(sk);
            if (im) tileRun(ctx, im, s.h < FT ? STRIP_TILE * 0.6 : STRIP_TILE, x, x + s.w, y, s.h);
            else {
                ctx.fillStyle = sk === 'girder' ? '#9a4a30' : '#d0b070';
                ctx.fillRect(x, y, s.w, s.h);
            }
        }

        for (let i = 1; i < n; i++) {
            const pk = PROP[KIND[i]];
            if (!pk) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x - 30, y - 4, s.w + 60, s.h + 10)) continue;
            ctx.fillStyle = 'rgba(16,18,40,0.32)';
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
                ctx.fillStyle = pk === 'barrels' ? '#8a5a30' : '#b08050';
                ctx.fillRect(x, y, s.w, s.h);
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
            if (s) lip(ctx, RIVER_W + 20, s.y + (s.oy || 0), W - 2 * RIVER_W - 40, 0.7);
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
                lg.addColorStop(0, 'rgba(40,44,52,0)');
                lg.addColorStop(1, 'rgba(40,44,52,0.8)');
                ctx.fillStyle = lg;
                ctx.fillRect(p.x - r * 1.1, top, r * 2.2, FLOOR - top);
            }
        }
        frame(ctx, W, H, PAL.edge);
    },
};
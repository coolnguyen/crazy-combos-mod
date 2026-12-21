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

let _seed = 0x57EE1 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;
const GT = 40;

const PAL = {
    accent: '#ff8a3c',
    slab: '#a8442a',
    slabShade: '#3a1a10',
    sky: '#7fb2e0',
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
    y: FLOOR,
    w: W,
    h: H - FLOOR
}, 'deck');
pair({
    x: 620,
    y: FLOOR - 180,
    w: 220,
    h: 180
}, 'bricks');
pair({
    x: 1300,
    y: FLOOR - 90,
    w: 130,
    h: 90
}, 'forge');
pair({
    x: 0,
    y: 1840,
    w: 520,
    h: GT
}, 'girder');
pair({
    x: 700,
    y: 1660,
    w: 480,
    h: GT
}, 'girder');
pair({
    x: 0,
    y: 1480,
    w: 520,
    h: GT
}, 'girder');
pair({
    x: 1380,
    y: 1660,
    w: 300,
    h: GT
}, 'girder');
single({
    x: 1740,
    y: FLOOR - 180,
    w: 920,
    h: 180
}, 'bundle');
single({
    x: 1860,
    y: 1480,
    w: 680,
    h: GT
}, 'hung');
single({
    x: 2110,
    y: 1300,
    w: 180,
    h: 180
}, 'crate');

const SPAWN_X = 1060;




const IMGS = {};
for (const k of ['plate', 'girder', 'deck', 'bundle', 'bricks', 'crate', 'forge', 'hook']) IMGS[k] = `assets/maps/steel-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const PLATE = [-600, 99, 5600, 2376];
const SKY_TOP = 'rgb(97,141,189)';
const HAZE = 'rgb(176,196,214)';
const GIRDER_TILE = 400;
const DECK_TILE = 600,
    DECK_Y = FLOOR - 30,
    DECK_H = 150;

const LIFT = {
    bundle: 14,
    bricks: 16,
    crate: 18,
    forge: 10
};
const HOOK_W = 100,
    HOOK_H = 208.2,
    HOOK_Y = 1110 - 208.2;



const MAST_X = 2620,
    MAST_TOP = 380;
const BOOM_FOOT = [2604, 2150],
    BOOM_TIP = [2208, 560];

function lattice(x0, y0, x1, y1, half, step) {
    const dx = x1 - x0,
        dy = y1 - y0,
        len = Math.hypot(dx, dy);
    const ux = dx / len,
        uy = dy / len,
        nx = -uy * half,
        ny = ux * half;
    const chords = [
        [x0 + nx, y0 + ny, x1 + nx, y1 + ny],
        [x0 - nx, y0 - ny, x1 - nx, y1 - ny]
    ];
    const lace = [];
    let side = 1;
    for (let d = 0; d + step <= len; d += step) {
        const ax = x0 + ux * d + nx * side,
            ay = y0 + uy * d + ny * side;
        const bx = x0 + ux * (d + step) - nx * side,
            by = y0 + uy * (d + step) - ny * side;
        lace.push([ax, ay, bx, by]);
        side = -side;
    }
    return {
        chords,
        lace
    };
}
const MAST = lattice(MAST_X, 2200, MAST_X, MAST_TOP, 20, 60);
const BOOM = lattice(BOOM_FOOT[0], BOOM_FOOT[1], BOOM_TIP[0], BOOM_TIP[1], 16, 54);
const GUYS = [
    [MAST_X, MAST_TOP, 5200, 1500],
    [MAST_X, MAST_TOP, 3900, -300],
    [MAST_X, MAST_TOP, 1500, -400]
];


const FORGE_X = 1365,
    FORGE_Y = FLOOR - 86;

const SPARK = [];
for (let q = 0; q < 14; q++) SPARK.push(rnd(), rr(-40, 40), rr(0.9, 1.7), rr(1.6, 3.2));

const GLINT = [];
for (let q = 0; q < 26; q++) GLINT.push(rr(-200, W + 200), rr(0, 1), rr(0.6, 1.4));

const GRIT = [];
for (let q = 0; q < 40; q++) GRIT.push(rnd(), rnd(), rr(0.6, 1.4), rr(1.2, 2.6));

const BIRDS = [];
for (let q = 0; q < 8; q++) BIRDS.push(q / 8 + rr(-0.03, 0.03), rr(0.85, 1.15), rnd());




function cache(map) {
    return once(map, () => ({}));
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

function strokeLines(ctx, list) {
    ctx.beginPath();
    for (const [a, b, c2, d] of list) {
        ctx.moveTo(a, b);
        ctx.lineTo(c2, d);
    }
    ctx.stroke();
}


export default {
    name: N_('HIGH STEEL'),
    images: Object.values(IMGS),
    music: 'steel',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,

    spawns: [{
            x: SPAWN_X,
            y: FLOOR - 54 - 6
        },
        {
            x: W - SPAWN_X,
            y: FLOOR - 54 - 6
        },
    ],

    stims: [{
        x: 1600,
        y: FLOOR
    }, {
        x: W - 1600,
        y: FLOOR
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
        ctx.fillRect(-1400, -1200, W + 2800, PLATE[1] + 1210);
        const pl = img('plate');
        ctx.fillStyle = HAZE;
        if (pl) ctx.drawImage(pl, PLATE[0], PLATE[1], PLATE[2], PLATE[3]);
        else ctx.fillRect(PLATE[0], PLATE[1], PLATE[2], PLATE[3]);
        ctx.fillRect(-1400, PLATE[1], PLATE[0] + 1400, FLOOR + 400 - PLATE[1]);
        ctx.fillRect(PLATE[0] + PLATE[2], PLATE[1], 1400, FLOOR + 400 - PLATE[1]);

        if (tier < 2) {

            const k = ((t / 150) % 1 + 1) % 1;
            const ax = -900 + k * (W + 1800),
                ay = 760 + Math.sin(t * 0.21) * 8;
            if (inCull(game, ax - 220, ay - 60, 420, 140)) {
                ctx.fillStyle = 'rgba(112,128,150,0.62)';
                ctx.beginPath();
                ctx.ellipse(ax, ay, 170, 38, 0, 0, TAU);
                ctx.moveTo(ax - 150, ay - 8);
                ctx.lineTo(ax - 205, ay - 46);
                ctx.lineTo(ax - 196, ay);
                ctx.lineTo(ax - 205, ay + 44);
                ctx.lineTo(ax - 150, ay + 8);
                ctx.fill();
                ctx.fillRect(ax - 30, ay + 34, 56, 14);
                ctx.fillStyle = 'rgba(235,225,205,0.35)';
                ctx.beginPath();
                ctx.ellipse(ax + 10, ay - 16, 130, 12, 0, 0, TAU);
                ctx.fill();
            }

            if (inCull(game, 3000, 820, 1000, 400)) {
                ctx.strokeStyle = 'rgba(58,66,82,0.6)';
                ctx.lineWidth = 3;
                ctx.beginPath();
                for (let q = 0; q < BIRDS.length; q += 3) {
                    const a = (BIRDS[q] + t / 26) * TAU;
                    const bx = 3500 + Math.cos(a) * 380 * BIRDS[q + 1],
                        by = 1020 + Math.sin(a) * 110 * BIRDS[q + 1];
                    const f = Math.sin(t * 9 + BIRDS[q + 2] * TAU) * 7;
                    ctx.moveTo(bx - 11, by - f);
                    ctx.lineTo(bx, by + 2);
                    ctx.lineTo(bx + 11, by - f);
                }
                ctx.stroke();
            }
        }



        if (inCull(game, 1400, -400, 3900, 2600)) {
            ctx.strokeStyle = 'rgba(70,78,90,0.45)';
            ctx.lineWidth = 2;
            strokeLines(ctx, GUYS);
            ctx.strokeStyle = 'rgba(58,66,78,0.92)';
            ctx.lineWidth = 7;
            strokeLines(ctx, MAST.chords);
            strokeLines(ctx, BOOM.chords);
            ctx.lineWidth = 3;
            strokeLines(ctx, MAST.lace);
            strokeLines(ctx, BOOM.lace);

            ctx.fillStyle = 'rgba(58,66,78,0.95)';
            ctx.beginPath();
            ctx.arc(BOOM_TIP[0], BOOM_TIP[1], 22, 0, TAU);
            ctx.fill();
            ctx.strokeStyle = 'rgba(40,44,52,0.95)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(MID - 4, BOOM_TIP[1] + 18);
            ctx.lineTo(MID - 4, HOOK_Y + 20);
            ctx.moveTo(MID + 4, BOOM_TIP[1] + 18);
            ctx.lineTo(MID + 4, HOOK_Y + 20);
            ctx.stroke();

            ctx.fillStyle = 'rgba(58,66,78,0.95)';
            ctx.fillRect(MAST_X - 3, MAST_TOP - 120, 6, 120);
            ctx.fillStyle = '#c8402a';
            ctx.beginPath();
            ctx.moveTo(MAST_X + 3, MAST_TOP - 118);
            for (let k = 1; k <= 6; k++) {
                const u = k / 6;
                ctx.lineTo(MAST_X + 3 + u * 130, MAST_TOP - 118 + u * 24 + Math.sin(t * 5 - u * 5) * 10 * u);
            }
            for (let k = 6; k >= 0; k--) {
                const u = k / 6;
                ctx.lineTo(MAST_X + 3 + u * 130, MAST_TOP - 70 - u * 24 + Math.sin(t * 5 - u * 5) * 10 * u);
            }
            ctx.closePath();
            ctx.fill();
        }


        for (const x of [-14, W - 46]) {
            if (!inCull(game, x - 6, 1030, 72, FLOOR - 1030)) continue;
            ctx.fillStyle = grad(ctx, c, 'col' + x, (g) => {
                const lg = g.createLinearGradient(x, 0, x + 60, 0);
                lg.addColorStop(0, '#5a2416');
                lg.addColorStop(0.3, '#9a4a30');
                lg.addColorStop(0.7, '#7a3420');
                lg.addColorStop(1, '#3e180e');
                return lg;
            });
            ctx.fillRect(x, 1040, 60, FLOOR - 1040);
            ctx.fillStyle = '#4a1c10';
            for (let y = 1060; y < FLOOR; y += 44) {
                ctx.fillRect(x + 8, y, 5, 5);
                ctx.fillRect(x + 47, y, 5, 5);
            }
            ctx.fillStyle = '#c8704c';
            ctx.fillRect(x - 6, 1030, 72, 12);
        }
    },






    drawSlabs(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        const deck = slabs[0];
        const doy = (deck && deck.oy) || 0;


        if (inCull(game, -900, DECK_Y + doy, W + 1800, 600)) {
            ctx.fillStyle = '#2c3038';
            ctx.fillRect(-900, FLOOR + doy, W + 1800, 600);
            ctx.fillStyle = '#5a2a1c';
            for (let x = -14; x < W + 600; x += 550) ctx.fillRect(x, FLOOR + 100 + doy, 60, 500);
            const dk = img('deck');
            if (dk) tileRun(ctx, dk, DECK_TILE, -900, W + 900, DECK_Y + doy, DECK_H);
            else {
                ctx.fillStyle = '#a8a39a';
                ctx.fillRect(-900, DECK_Y + doy, W + 1800, DECK_H);
            }

            ctx.fillStyle = 'rgba(255,240,215,0.5)';
            ctx.fillRect(-900, FLOOR - 2 + doy, W + 1800, 3);

            ctx.fillStyle = 'rgba(28,30,44,0.16)';
            for (let i = 1; i < n; i++) {
                const k = KIND[i];
                if (k !== 'girder' && k !== 'hung') continue;
                const s = slabs[i];
                const off = (FLOOR - s.y) * 0.16 + (s.ox || 0);
                ctx.fillRect(s.x + off + 20, FLOOR + doy - 4, s.w - 10, 14);
            }

            if (tier < 2) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = 'rgba(255,248,230,1)';
                for (let q = 0; q < GLINT.length; q += 3) {
                    const a = Math.sin(t * 1.3 * GLINT[q + 2] + GLINT[q + 1] * TAU);
                    if (a < 0.6) continue;
                    ctx.globalAlpha = (a - 0.6) * 1.1;
                    ctx.fillRect(GLINT[q] - 10, FLOOR - 9 + doy, 20, 2);
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }


        const hs = slabs[KIND.indexOf('hung')];
        if (hs) {
            const hx = hs.x + (hs.ox || 0),
                hy = hs.y + (hs.oy || 0);
            if (inCull(game, hx, HOOK_Y, hs.w, hy - HOOK_Y)) {
                ctx.strokeStyle = '#2a2a2e';
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.moveTo(MID - 6, HOOK_Y + HOOK_H - 14);
                ctx.lineTo(hx + 50, hy + 4);
                ctx.moveTo(MID + 6, HOOK_Y + HOOK_H - 14);
                ctx.lineTo(hx + hs.w - 50, hy + 4);
                ctx.stroke();
                const hk = img('hook');
                if (hk) ctx.drawImage(hk, MID - HOOK_W / 2, HOOK_Y, HOOK_W, HOOK_H);
                else {
                    ctx.fillStyle = '#3a3a40';
                    ctx.fillRect(MID - 40, HOOK_Y, 80, HOOK_H);
                }
            }
        }


        const gi = img('girder');
        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            if (k !== 'girder' && k !== 'hung') continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x - 4, y - 4, s.w + 8, s.h + 24)) continue;
            ctx.fillStyle = 'rgba(16,10,8,0.3)';
            ctx.fillRect(x + 6, y + s.h, s.w - 6, 12);
            ctx.fillStyle = '#1e0e08';
            ctx.fillRect(x - 2, y - 2, s.w + 4, s.h + 4);
            if (gi) tileRun(ctx, gi, GIRDER_TILE, x, x + s.w, y, s.h);
            else {
                ctx.fillStyle = PAL.slab;
                ctx.fillRect(x, y, s.w, s.h);
            }
            ctx.fillStyle = 'rgba(255,226,184,0.75)';
            ctx.fillRect(x, y, s.w, 3);
        }


        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            const lift = LIFT[k];
            if (lift === undefined) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x - 10, y - lift, s.w + 40, s.h + lift + 14)) continue;

            if (s.y + s.h >= FLOOR - 1) {
                ctx.fillStyle = 'rgba(28,30,44,0.2)';
                ctx.fillRect(x + 10, FLOOR - 4 + doy, s.w + 26, 12);
            }
            const im = img(k);
            if (im) blit(ctx, im, x, y - lift, s.w, s.h + lift, SIDE[i] === 1);
            else {
                ctx.fillStyle = '#8a5a3a';
                ctx.fillRect(x, y, s.w, s.h);
            }
            ctx.fillStyle = 'rgba(255,236,206,0.55)';
            ctx.fillRect(x + 3, y - 1, s.w - 6, 3);
        }


        for (const side of [0, 1]) {
            const fx = side ? W - FORGE_X : FORGE_X,
                fy = FORGE_Y + doy;
            if (!inCull(game, fx - 160, fy - 300, 320, 380)) continue;
            const fl = 0.8 + 0.12 * Math.sin(t * 9.1 + side * 2) + 0.08 * Math.sin(t * 23.7 + side);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = fl;
            blob(ctx, unitGlow(ctx, c, 'coal', [
                [0, 'rgba(255,170,70,0.75)'],
                [0.35, 'rgba(255,110,30,0.25)'],
                [1, 'rgba(255,80,20,0)']
            ]), fx, fy, 110, 0.7);
            ctx.globalAlpha = 1;
            if (tier < 2) {
                ctx.fillStyle = 'rgba(255,190,90,1)';
                for (let q = 0; q < SPARK.length; q += 4) {
                    const life = SPARK[q + 2];
                    const a = ((t / life + SPARK[q] + side * 0.37) % 1 + 1) % 1;
                    ctx.globalAlpha = (1 - a) * 0.9;
                    const sx = fx + SPARK[q + 1] * a + Math.sin(a * 9 + q) * 6,
                        sy = fy - 10 - a * 230;
                    const r = SPARK[q + 3] * (1 - a * 0.6);
                    ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
                }
                ctx.globalAlpha = 1;
            }
            ctx.globalCompositeOperation = 'source-over';
            if (tier === 0) {
                ctx.fillStyle = 'rgba(120,118,122,1)';
                for (let q = 0; q < 5; q++) {
                    const a = ((t / 4 + q / 5 + side * 0.5) % 1 + 1) % 1;
                    ctx.globalAlpha = 0.14 * (1 - a);
                    ctx.beginPath();
                    ctx.arc(fx + a * 70 + Math.sin(t + q) * 8, fy - 30 - a * 260, 16 + a * 50, 0, TAU);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }
        }
    },




    drawFront(ctx, game, map) {
        const t = timeOf(game);
        const tier = tierOf(game);
        const NG = tier === 0 ? 40 : tier === 1 ? 20 : 0;
        if (NG) {
            ctx.fillStyle = 'rgba(235,225,205,0.5)';
            ctx.beginPath();
            for (let q = 0; q < NG * 4; q += 4) {
                const u = ((GRIT[q] + t * 0.03 * GRIT[q + 2]) % 1 + 1) % 1;
                const x = -200 + u * (W + 400),
                    y = 900 + GRIT[q + 1] * 1300 + Math.sin(t * 1.7 + q) * 30;
                if (!inCull(game, x - 3, y - 3, 6, 6)) continue;
                ctx.moveTo(x + GRIT[q + 3], y);
                ctx.arc(x, y, GRIT[q + 3], 0, TAU);
            }
            ctx.fill();
        }
        frame(ctx, W, H, PAL.edge);
    },
};
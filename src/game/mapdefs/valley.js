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

let _seed = 0x7E4 | 0;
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
    accent: '#ffcf7a',
    slab: '#8a5a36',
    slabShade: '#2a1a10',
    sky: '#a8bdc3',
    edge: 'rgba(255,236,200,0.10)',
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
}, 'ground');
pair({
    x: 0,
    y: BERTH,
    w: HX,
    h: FT
}, 'ledge');
single({
    x: HX + HW,
    y: BERTH,
    w: W - 2 * (HX + HW),
    h: FT
}, 'log');
pair({
    x: BX,
    y: FLOOR - 180,
    w: BW,
    h: 180
}, 'boulders');
pair({
    x: 640,
    y: FLOOR - 90,
    w: 120,
    h: 90
}, 'nest');
pair({
    x: 0,
    y: GUN,
    w: 1840,
    h: FT
}, 'log');
single({
    x: 2020,
    y: BERTH - 180,
    w: 360,
    h: 180
}, 'bigrock');
pair({
    x: 420,
    y: GUN - 90,
    w: 140,
    h: 90
}, 'skull');
pair({
    x: 0,
    y: TOP,
    w: HX,
    h: FT
}, 'ledge');
single({
    x: HX + HW,
    y: TOP,
    w: W - 2 * (HX + HW),
    h: FT
}, 'log');
pair({
    x: BX,
    y: GUN - 180,
    w: BW,
    h: 180
}, 'boulders');
pair({
    x: 0,
    y: QD,
    w: 640,
    h: FT
}, 'ledge');
pair({
    x: 720,
    y: TOP - 180,
    w: 180,
    h: 30
}, 'branch');
pair({
    x: 180,
    y: NEST,
    w: 220,
    h: 26
}, 'ledge');
single({
    x: 1760,
    y: TOP - 180,
    w: 880,
    h: 24
}, 'branch');
single({
    x: 2000,
    y: QD,
    w: 400,
    h: 28
}, 'branch');

const SPAWN_X = 820;


const TAR = {
    type: 'water',
    x: 1700,
    y: FLOOR - 150,
    w: 1000,
    h: 150,
    draw: false
};




const IMGS = {};
for (const k of ['valley', 'log', 'ledge', 'ground', 'boulders', 'bigrock', 'nest', 'skull', 'sauropod',
        'trex', 'ptero', 'fern', 'cycad'
    ]) IMGS[k] = `assets/maps/valley-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const PLATE = [0, -433.3, 4400, 2933.3];
const SKY_TOP = 'rgb(168,189,195)';
const STRIP_TILE = 420;
const STRIP = {
    log: 'log',
    ledge: 'ledge',
    branch: 'log'
};
const PROP = {
    boulders: 'boulders',
    bigrock: 'bigrock',
    nest: 'nest',
    skull: 'skull'
};
const FLIP_LEFT = {
    skull: false
};
const ASPECT = {
    sauropod: 2.1159,
    trex: 1.6393,
    ptero: 2.4276,
    fern: 1.4854,
    cycad: 0.7129
};
const HAZE = 'rgba(160,186,192,';


const CRATER = [2228, 300];
const SMOKE = [];
for (let q = 0; q < 18; q++) SMOKE.push(q / 18 + rr(-0.02, 0.02), rnd() * TAU, rr(0.8, 1.3));

const PTERO = [];
for (let q = 0; q < 4; q++) PTERO.push(rr(600, 3800), rr(150, 700), rr(500, 1100), rr(0.05, 0.09) * (q & 1 ? 1 : -1), rnd() * TAU, rr(110, 170));

const PLANTS = [
    [150, 'cycad', 300],
    [330, 'fern', 150],
    [990, 'fern', 170],
    [1560, 'cycad', 260],
    [1620, 'fern', 120]
];

const BUBBLES = [];
for (let q = 0; q < 9; q++) BUBBLES.push(rnd(), rr(2.2, 4.5), rnd(), rr(8, 18));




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
    ctx.fillStyle = 'rgba(30,16,8,0.85)';
    ctx.fillRect(x - 1, y - 3, w + 2, 3);
    ctx.fillStyle = `rgba(255,236,190,${a})`;
    ctx.fillRect(x + 1, y, w - 2, 3);
}



const REX_P = 60,
    REX_WALK = 34,
    REX_W = 620;

function rexAt(t) {
    const n = Math.floor(t / REX_P),
        u = t - n * REX_P;
    if (u > REX_WALK) return null;
    const f = u / REX_WALK;
    const x0 = -REX_W - 200,
        x1 = W + 200;
    return (n & 1) ? [x1 - (x1 - x0) * f, true] : [x0 + (x1 - x0) * f, false];
}


export default {
    name: N_('LOST VALLEY'),
    images: Object.values(IMGS),
    music: 'garden',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,
    zones: [TAR],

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
        const pl = img('valley');
        if (pl) {
            const sw = pl.naturalWidth || pl.width,
                sh = pl.naturalHeight || pl.height;
            if (inCull(game, PLATE[0], PLATE[1], PLATE[2], PLATE[3])) ctx.drawImage(pl, PLATE[0], PLATE[1], PLATE[2], PLATE[3]);
            if (inCull(game, -900, PLATE[1], 900, PLATE[3])) ctx.drawImage(pl, 0, 0, 2, sh, -900, PLATE[1], 900, PLATE[3]);
            if (inCull(game, W, PLATE[1], 900, PLATE[3])) ctx.drawImage(pl, sw - 2, 0, 2, sh, W, PLATE[1], 900, PLATE[3]);
        } else {
            const lg = grad(ctx, c, 'skyfb', (g) => {
                const l = g.createLinearGradient(0, -400, 0, H);
                l.addColorStop(0, '#a8bdc3');
                l.addColorStop(1, '#5a7a74');
                return l;
            });
            ctx.fillStyle = lg;
            ctx.fillRect(-900, PLATE[1], W + 1800, H + 400 - PLATE[1]);
        }


        if (inCull(game, CRATER[0] - 400, CRATER[1] - 1400, 1400, 1450)) {
            const NS = tier === 0 ? 18 : tier === 1 ? 10 : 5;
            const puff = unitGlow(ctx, c, 'smoke', [
                [0, 'rgba(120,126,130,0.5)'],
                [0.6, 'rgba(130,136,140,0.26)'],
                [1, 'rgba(140,146,150,0)']
            ]);
            for (let q = 0; q < NS; q++) {
                const j = q * (SMOKE.length / NS) | 0;
                const age = ((t * 0.035 + SMOKE[j * 3]) % 1 + 1) % 1;
                const x = CRATER[0] + age * 380 + Math.sin(t * 0.3 + SMOKE[j * 3 + 1]) * 30 * age;
                const y = CRATER[1] - Math.sqrt(age) * 1100;
                ctx.globalAlpha = (1 - age) * Math.min(1, age * 8);
                blob(ctx, puff, x, y, (40 + age * 260) * SMOKE[j * 3 + 2], 0.8);
            }
            ctx.globalAlpha = 1;
        }


        const pt = img('ptero');
        if (pt && tier < 2) {
            const ph = hazed(c, 'ptero', pt, 0.45);
            for (let q = 0; q < PTERO.length; q += 6) {
                const a = t * PTERO[q + 3] + PTERO[q + 4];
                const x = PTERO[q] + Math.cos(a) * PTERO[q + 2],
                    y = PTERO[q + 1] + Math.sin(a * 2) * 60;
                const w = PTERO[q + 5];
                if (!inCull(game, x - w, y - w, w * 2, w)) continue;
                const goingRight = -Math.sin(a) * PTERO[q + 3] > 0;
                const flap = 0.8 + 0.2 * Math.sin(t * 2.2 + q);
                ctx.save();
                ctx.translate(x, y);
                ctx.scale(goingRight ? -1 : 1, flap);
                ctx.drawImage(ph, -w / 2, -w / ASPECT.ptero / 2, w, w / ASPECT.ptero);
                ctx.restore();
            }
        }


        const sp = img('sauropod');
        if (sp && tier < 2) {
            const sh = hazed(c, 'sauro', sp, 0.55);
            for (let k = 0; k < 2; k++) {
                const u = Math.sin(t * 0.012 + k * 2.4);
                const x = (k ? 3000 : 700) + u * 380,
                    w = 300 - k * 60;
                if (!inCull(game, x, 1150 - w, w, w)) continue;
                sprite(ctx, sh, x, 1290 - k * 40 + Math.sin(t * 1.4 + k) * 2, w, ASPECT.sauropod, Math.cos(t * 0.012 + k * 2.4) > 0);
            }
        }



        if (inCull(game, MID - 70, QD, 140, FLOOR - QD)) {
            const TW = 116,
                x0 = MID - TW / 2,
                y0 = QD + 28;
            const bark = img('log');
            if (bark) {
                const iw = bark.naturalWidth || bark.width,
                    ih = bark.naturalHeight || bark.height;
                for (let y = y0; y < FLOOR; y += STRIP_TILE) {
                    const len = Math.min(STRIP_TILE, FLOOR - y);
                    ctx.save();
                    ctx.translate(x0 + TW, y);
                    ctx.rotate(Math.PI / 2);
                    ctx.drawImage(bark, 0, 0, iw * len / STRIP_TILE, ih, 0, 0, len, TW);
                    ctx.restore();
                }
            } else {
                ctx.fillStyle = '#5a3c26';
                ctx.fillRect(x0, y0, TW, FLOOR - y0);
            }
            ctx.fillStyle = grad(ctx, c, 'trunk', (g) => {
                const l = g.createLinearGradient(x0, 0, x0 + TW, 0);
                l.addColorStop(0, 'rgba(20,14,10,0.75)');
                l.addColorStop(0.35, 'rgba(120,150,156,0.18)');
                l.addColorStop(0.75, 'rgba(40,40,44,0.35)');
                l.addColorStop(1, 'rgba(20,14,10,0.8)');
                return l;
            });
            ctx.fillRect(x0, y0, TW, FLOOR - y0);
        }


        const rx = img('trex');
        const at = rexAt(t);
        if (rx && at) {
            const rh = REX_W / ASPECT.trex;
            if (inCull(game, at[0], FLOOR - rh - 20, REX_W, rh + 40)) {
                const step = Math.sin(t * 3.1);
                sprite(ctx, hazed(c, 'rex', rx, 0.38), at[0], FLOOR + 16 + Math.abs(step) * -8, REX_W, ASPECT.trex, at[1]);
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
                    lg.addColorStop(0, '#4a3220');
                    lg.addColorStop(1, '#1c120a');
                    return lg;
                });
                ctx.fillRect(-900, y + GT, W + 1800, H + 400 - y - GT);
                const gr = img('ground');
                if (gr) tileRun(ctx, gr, STRIP_TILE, -900, W + 900, y, GT);
                else {
                    ctx.fillStyle = '#6a4a2c';
                    ctx.fillRect(-900, y, W + 1800, GT);
                }
            }

            if (inCull(game, TAR.x - 30, y - 20, TAR.w + 60, GT + 30)) {
                ctx.fillStyle = '#0c0a08';
                ctx.beginPath();
                ctx.moveTo(TAR.x - 20, y);
                ctx.quadraticCurveTo(TAR.x + 40, y + 70, TAR.x + 160, y + 72);
                ctx.lineTo(TAR.x + TAR.w - 160, y + 72);
                ctx.quadraticCurveTo(TAR.x + TAR.w - 40, y + 70, TAR.x + TAR.w + 20, y);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = 'rgba(255,240,210,0.16)';
                ctx.fillRect(TAR.x + 40, y + 3, TAR.w - 80, 4);
                ctx.fillStyle = 'rgba(255,240,210,0.08)';
                ctx.fillRect(TAR.x + 120, y + 12, TAR.w - 240, 3);
                if (tier < 2) {
                    for (let q = 0; q < BUBBLES.length; q += 4) {
                        const u = ((t / BUBBLES[q + 1] + BUBBLES[q + 2]) % 1 + 1) % 1;
                        if (u > 0.5) continue;
                        const r = BUBBLES[q + 3] * Math.sin(u / 0.5 * Math.PI);
                        const bx = TAR.x + 60 + BUBBLES[q] * (TAR.w - 120);
                        ctx.fillStyle = '#16120e';
                        ctx.beginPath();
                        ctx.arc(bx, y + 2, r, Math.PI, TAU);
                        ctx.fill();
                        ctx.fillStyle = 'rgba(255,240,210,0.22)';
                        ctx.fillRect(bx - r * 0.5, y + 2 - r * 0.75, r * 0.35, 2);
                    }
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
            ctx.fillStyle = 'rgba(20,12,6,0.25)';
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 10);
            ctx.fillRect(x + 4, y + s.h, s.w - 8, 22);
            ctx.fillStyle = '#1c1008';
            ctx.fillRect(x - 3, y - 3, s.w + 6, s.h + 6);
            const im = img(sk);
            if (im) tileRun(ctx, im, s.h < FT ? STRIP_TILE * 0.6 : STRIP_TILE, x, x + s.w, y, s.h);
            else {
                ctx.fillStyle = sk === 'log' ? '#7a4a2a' : '#b08a5a';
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
            ctx.fillStyle = 'rgba(20,12,6,0.3)';
            ctx.fillRect(x - 6, y + s.h - 6, s.w + 12, 8);
            const im = img(pk);
            if (im) {
                const flip = (SIDE[i] === 1) !== !!FLIP_LEFT[pk];
                if (flip) {
                    ctx.save();
                    ctx.translate(x + s.w, y);
                    ctx.scale(-1, 1);
                    ctx.drawImage(im, 0, 0, s.w, s.h);
                    ctx.restore();
                } else ctx.drawImage(im, x, y, s.w, s.h);
            } else {
                ctx.fillStyle = '#a08060';
                ctx.fillRect(x, y, s.w, s.h);
            }
        }


        for (let i = 1; i < n; i++) {
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x, y - 3, s.w, 6)) continue;

            if (PROP[KIND[i]]) continue;
            lip(ctx, x, y, s.w, 0.85);
        } {
            const s = slabs[0];
            if (s) {
                const y = s.y + (s.oy || 0);
                lip(ctx, -900, y, TAR.x + 900 - 20, 0.7);
                lip(ctx, TAR.x + TAR.w + 20, y, W + 900 - TAR.x - TAR.w - 20, 0.7);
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
                const top = Math.max(p.y + r * 0.2, FLOOR - r * 0.9);
                if (top >= FLOOR) continue;
                const lg = ctx.createLinearGradient(0, top, 0, FLOOR);
                lg.addColorStop(0, 'rgba(12,10,8,0)');
                lg.addColorStop(1, 'rgba(12,10,8,0.85)');
                ctx.fillStyle = lg;
                ctx.fillRect(p.x - r * 1.1, top, r * 2.2, FLOOR - top);
            }
        }
        frame(ctx, W, H, PAL.edge);
    },
};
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

let _seed = 0x1932 | 0;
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
    accent: '#e8e4da',
    slab: '#3a3c44',
    slabShade: '#141418',
    sky: '#c9c0b1',
    edge: 'rgba(240,236,226,0.10)',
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
}, 'bundle');
single({
    x: 2020,
    y: L3 - 180,
    w: 360,
    h: 180
}, 'hoist');
pair({
    x: 1300,
    y: L3 - 90,
    w: 120,
    h: 90
}, 'drum');
pair({
    x: 520,
    y: L2,
    w: 1320,
    h: T
}, 'girder');
pair({
    x: 860,
    y: L2 - 90,
    w: 120,
    h: 90
}, 'kegs');
pair({
    x: 1250,
    y: L2 - 180,
    w: 220,
    h: 180
}, 'crates');
pair({
    x: 0,
    y: L1,
    w: 1100,
    h: T
}, 'girder');
single({
    x: 1620,
    y: L1,
    w: 1160,
    h: T
}, 'girder');
pair({
    x: 0,
    y: L1 - 180,
    w: 370,
    h: 180
}, 'bundle');
single({
    x: 2020,
    y: L1 - 180,
    w: 360,
    h: 180
}, 'hoist');
pair({
    x: 520,
    y: S,
    w: 1320,
    h: T
}, 'girder');
pair({
    x: 1150,
    y: S - 90,
    w: 120,
    h: 90
}, 'forge');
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
for (const k of ['city', 'girder', 'bundle', 'crates', 'hoist', 'forge', 'kegs', 'drum', 'hook',
        'lunch', 'gull'
    ]) IMGS[k] = `assets/maps/lunch-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}


const CITY = [0, -433.3, 4400, 2933.3];
const SKY_TOP = 'rgb(201,192,177)';
const GIRDER_TILE = 410;
const PROP = {
    bundle: 'bundle',
    crates: 'crates',
    hoist: 'hoist',
    forge: 'forge',
    kegs: 'kegs',
    drum: 'drum'
};
const PROP_H = {};
const ROUND = {
    forge: true,
    kegs: true,
    drum: true
};
const LUNCH_H = 30,
    LUNCH_ASPECT = 3.8286;
const HOOK_W = 110,
    HOOK_H = 221;


const COLS = [600, 1700];
const COL_W = 34;

const DERRICK = {
    a: [-30, S],
    b: [545, S],
    top: [258, 600]
};

const HOOK_Y = S - 360 - 34;
const CHAINS = [2060, 2340];


const GULLS = [];
for (let q = 0; q < 7; q++) GULLS.push(rr(500, 3900), rr(1350, 2300), rr(120, 320), rr(0.08, 0.16) * (q & 1 ? 1 : -1), rnd() * TAU);

const SMOKE = [];
for (let q = 0; q < 10; q++) SMOKE.push(q / 10 + rr(-0.03, 0.03), rnd() * TAU, rr(0.8, 1.2));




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

function lattice(ctx, x0, y0, x1, y1, w) {
    const dx = x1 - x0,
        dy = y1 - y0,
        len = Math.sqrt(dx * dx + dy * dy);
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.fillStyle = '#1c1d22';
    ctx.fillRect(0, -w / 2, len, 5);
    ctx.fillRect(0, w / 2 - 5, len, 5);
    ctx.strokeStyle = '#2a2b31';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const step = w * 1.1;
    for (let u = 0, k = 0; u < len - 1; u += step, k++) {
        ctx.moveTo(u, k & 1 ? w / 2 - 3 : -w / 2 + 3);
        ctx.lineTo(Math.min(len, u + step), k & 1 ? -w / 2 + 3 : w / 2 - 3);
    }
    ctx.stroke();
    ctx.restore();
}

function cable(ctx, x0, y0, x1, y1, w) {
    ctx.strokeStyle = '#18181c';
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
}

function lip(ctx, x, y, w, a) {
    ctx.fillStyle = 'rgba(8,8,10,0.9)';
    ctx.fillRect(x - 1, y - 3, w + 2, 3);
    ctx.fillStyle = `rgba(246,244,236,${a})`;
    ctx.fillRect(x + 1, y, w - 2, 3);
}




const GRAIN = 192;

function grainTile(c) {
    if (c.grain !== undefined) return c.grain;
    c.grain = null;
    if (typeof document === 'undefined') return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = GRAIN;
        cv.height = GRAIN;
        const g = cv.getContext('2d');
        const id = g.createImageData(GRAIN, GRAIN);
        const d = id.data;
        for (let i = 0, p = 0; i < GRAIN * GRAIN; i++, p += 4) {
            const v = hash(i * 7919 + 1932);
            const light = v > 0.5;
            const a = Math.abs(v - 0.5) * 2;
            d[p] = d[p + 1] = d[p + 2] = light ? 255 : 0;
            d[p + 3] = Math.round(a * a * 255);
        }
        g.putImageData(id, 0, 0);
        c.grain = cv;
    } catch (e) {
        c.grain = null;
    }
    return c.grain;
}



const FILM_N = 4,
    FILM_PAD = 24;

function filmFrames(ctx, c, w, h, grain) {
    const key = w + 'x' + h + (grain ? 'g' : '');
    if (c.filmKey === key) return c.film;
    c.filmKey = key;
    c.film = null;
    try {
        const fw = Math.ceil(w / 2) + FILM_PAD,
            fh = Math.ceil(h / 2) + FILM_PAD;
        const gt = grain ? grainTile(c) : null;
        const out = [];
        for (let k = 0; k < (gt ? FILM_N : 1); k++) {
            const cv = document.createElement('canvas');
            cv.width = fw;
            cv.height = fh;
            const g = cv.getContext('2d');
            if (gt) {
                const pat = g.createPattern(gt, 'repeat');
                const gs = Math.max(1, h / 1440);
                g.save();
                g.scale(gs, gs);
                g.translate(-hash(k * 17 + 3) * GRAIN, -hash(k * 23 + 5) * GRAIN);
                g.globalAlpha = 0.14;
                g.fillStyle = pat;
                g.fillRect(0, 0, fw / gs + GRAIN, fh / gs + GRAIN);
                g.restore();
            }
            const cx = fw / 2,
                cy = fh / 2;
            const rg = g.createRadialGradient(cx, cy, Math.min(fw, fh) * 0.32, cx, cy, Math.sqrt(fw * fw + fh * fh) * 0.56);
            rg.addColorStop(0, 'rgba(0,0,0,0)');
            rg.addColorStop(0.6, 'rgba(10,8,6,0.16)');
            rg.addColorStop(1, 'rgba(10,8,6,0.55)');
            g.fillStyle = rg;
            g.fillRect(0, 0, fw, fh);
            out.push(cv);
        }
        c.film = out;
    } catch (e) {
        c.film = null;
    }
    return c.film;
}

function film(ctx, c, t, tier) {
    const cv = ctx.canvas;
    if (!cv || !cv.width || typeof document === 'undefined') return;
    const w = cv.width,
        h = cv.height;
    const n = Math.floor(t * 24);
    const gs = h / 720;
    const frames = filmFrames(ctx, c, w, h, tier < 2);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    if (frames) {

        const fr = frames[n % frames.length];
        const jx = Math.floor(hash(n * 17 + 3) * FILM_PAD),
            jy = Math.floor(hash(n * 23 + 5) * FILM_PAD);
        const smooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.globalAlpha = 0.86 + 0.14 * hash(n * 131 + 7);
        ctx.drawImage(fr, jx, jy, fr.width - FILM_PAD, fr.height - FILM_PAD, 0, 0, w, h);
        ctx.imageSmoothingEnabled = smooth;
        ctx.globalAlpha = 1;
    }
    if (tier < 2) {

        for (let k = 0; k < 2; k++) {
            const slot = Math.floor(t * 1.25 + k * 0.43);
            if (hash(slot * 17 + k * 101) > 0.4) continue;
            const x = (hash(slot * 29 + k) * 0.9 + 0.05) * w + (hash(n * 7 + k) - 0.5) * 4 * gs;
            const y0 = hash(slot * 31 + k) * h * 0.4;
            ctx.fillStyle = `rgba(236,232,222,${0.12 + 0.12 * hash(n * 11 + k)})`;
            ctx.fillRect(x, y0, Math.max(1, 1.3 * gs), h - y0);
        }

        if (tier === 0) {
            for (let j = 0; j < 3; j++) {
                if (hash(n * 3 + j * 977) > 0.3) continue;
                const x = hash(n * 5 + j * 13) * w,
                    y = hash(n * 7 + j * 19) * h;
                const r = (1 + 2.5 * hash(n * 9 + j)) * gs;
                ctx.fillStyle = hash(n + j * 3) > 0.3 ? 'rgba(14,12,10,0.55)' : 'rgba(240,236,226,0.5)';
                ctx.beginPath();
                ctx.arc(x, y, r, 0, TAU);
                ctx.fill();
            }
        }
    }
    ctx.restore();
}


export default {
    name: N_('LUNCH HOUR'),
    images: Object.values(IMGS),
    music: 'upbeat',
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
        ctx.fillRect(-900, -2400, W + 1800, 2400 + CITY[1] + 4);
        const city = img('city');
        if (city) {
            const sw = city.naturalWidth || city.width,
                sh = city.naturalHeight || city.height;
            if (inCull(game, CITY[0], CITY[1], CITY[2], CITY[3])) ctx.drawImage(city, CITY[0], CITY[1], CITY[2], CITY[3]);
            if (inCull(game, -900, CITY[1], 900, CITY[3])) ctx.drawImage(city, 0, 0, 2, sh, -900, CITY[1], 900, CITY[3]);
            if (inCull(game, W, CITY[1], 900, CITY[3])) ctx.drawImage(city, sw - 2, 0, 2, sh, W, CITY[1], 900, CITY[3]);
        } else {
            const lg = grad(ctx, c, 'skyfb', (g) => {
                const l = g.createLinearGradient(0, -400, 0, H);
                l.addColorStop(0, '#c9c0b1');
                l.addColorStop(0.38, '#d8d2c6');
                l.addColorStop(1, '#8e887e');
                return l;
            });
            ctx.fillStyle = lg;
            ctx.fillRect(-900, CITY[1], W + 1800, H + 400 - CITY[1]);
        }


        const gull = img('gull');
        if (gull && tier < 2) {
            for (let q = 0; q < GULLS.length; q += 5) {
                const a = t * GULLS[q + 3] + GULLS[q + 4];
                const x = GULLS[q] + Math.cos(a) * GULLS[q + 2],
                    y = GULLS[q + 1] + Math.sin(a) * GULLS[q + 2] * 0.35;
                if (!inCull(game, x - 30, y - 30, 60, 60)) continue;
                const flap = 0.75 + 0.25 * Math.sin(t * 5 + q);
                ctx.save();
                ctx.translate(x, y);
                ctx.scale(Math.cos(a) * GULLS[q + 3] > 0 ? -1 : 1, flap);
                ctx.globalAlpha = 0.6;
                ctx.drawImage(gull, -22, -21, 44, 42);
                ctx.restore();
            }
            ctx.globalAlpha = 1;
        }


        for (const cx of COLS) {
            for (const x of [cx, W - cx]) {
                if (!inCull(game, x - COL_W, S, COL_W * 2, H + 400 - S)) continue;
                ctx.fillStyle = '#121216';
                ctx.fillRect(x - COL_W / 2 - 2, S, COL_W + 4, H + 400 - S);
                ctx.fillStyle = '#2c2e35';
                ctx.fillRect(x - COL_W / 2, S, COL_W, H + 400 - S);
                ctx.fillStyle = '#41444d';
                ctx.fillRect(x - COL_W / 2 + 3, S, 5, H + 400 - S);
                ctx.fillStyle = '#18191d';
                for (let y = S + 30; y < H; y += 46) ctx.fillRect(x - 3, y, 6, 6);
            }
        }


        for (let side = 0; side < 2; side++) {
            const fx = (x) => (side ? W - x : x);
            if (!inCull(game, fx(side ? DERRICK.b[0] : DERRICK.a[0]) - 30, DERRICK.top[1] - 60, 640, L1 - DERRICK.top[1] + 60)) continue;
            lattice(ctx, fx(DERRICK.a[0]), DERRICK.a[1], fx(DERRICK.top[0]), DERRICK.top[1], 30);
            lattice(ctx, fx(DERRICK.b[0]), DERRICK.b[1], fx(DERRICK.top[0]), DERRICK.top[1], 30);
            const sway = Math.sin(t * 0.7 + side * 2) * 6;
            const hy = L1 - 180 - 70;
            cable(ctx, fx(DERRICK.top[0]), DERRICK.top[1] + 10, fx(DERRICK.top[0]) + sway, hy - 40, 3);
            const hook = img('hook');
            if (hook) ctx.drawImage(hook, fx(DERRICK.top[0]) + sway - 22, hy - 44, 44, 88);
        }



        if (inCull(game, 1900, -1500, 600, S + 1500)) {
            cable(ctx, MID, -1500, MID, HOOK_Y - HOOK_H + 30, 5);
            const hook = img('hook');
            if (hook) ctx.drawImage(hook, MID - HOOK_W / 2, HOOK_Y - HOOK_H, HOOK_W, HOOK_H);
            cable(ctx, MID - 6, HOOK_Y - 20, 2030, S - 360 + 2, 4);
            cable(ctx, MID + 6, HOOK_Y - 20, 2370, S - 360 + 2, 4);
            for (const x of CHAINS) cable(ctx, x, S - 330, x, S - 180, 5);
        }
    },




    drawSlabs(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        const gir = img('girder');


        for (let i = 0; i < n; i++) {
            const k = KIND[i];
            if (k !== 'girder' && k !== 'floor') continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            const fl = k === 'floor';
            const x0 = fl ? -900 : x,
                x1 = fl ? W + 900 : x + s.w;
            if (!inCull(game, x0, y - 3, x1 - x0, (fl ? H + 400 - y : T + 30))) continue;
            if (fl) {

                ctx.fillStyle = grad(ctx, c, 'deep', (g) => {
                    const lg = g.createLinearGradient(0, y + T, 0, H);
                    lg.addColorStop(0, '#2a2b30');
                    lg.addColorStop(1, '#141418');
                    return lg;
                });
                ctx.fillRect(x0, y + T, x1 - x0, H + 400 - y - T);
            } else {
                ctx.fillStyle = 'rgba(20,18,16,0.28)';
                ctx.fillRect(x0, y + T, x1 - x0, 10);
                ctx.fillRect(x0, y + T, x1 - x0, 24);
            }
            ctx.fillStyle = '#0a0a0c';
            ctx.fillRect(x0 - 3, y - 3, x1 - x0 + 6, T + 6);
            if (gir) tileRun(ctx, gir, GIRDER_TILE, x0, x1, y, T);
            else {
                ctx.fillStyle = '#3a3c44';
                ctx.fillRect(x0, y, x1 - x0, T);
            }
        }

        for (let i = 1; i < n; i++) {
            const pk = PROP[KIND[i]];
            if (!pk) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            const ph = s.h * (PROP_H[pk] || 1);
            if (!inCull(game, x - 6, y + s.h - ph - 4, s.w + 12, ph + 10)) continue;
            if (pk === 'hoist') {

                ctx.fillStyle = 'rgba(14,14,16,0.82)';
                ctx.fillRect(x + 4, y + 4, s.w - 8, s.h - 6);
            }
            ctx.fillStyle = 'rgba(20,18,16,0.3)';
            ctx.fillRect(x - 6, y + s.h - 6, s.w + 12, 8);
            const im = img(pk);
            if (im) {
                const nc = s.w > 300 && pk !== 'hoist' ? 2 : 1,
                    cw = s.w / nc;
                for (let q = 0; q < nc; q++) {
                    if (SIDE[i] === 1 && pk !== 'hoist') {
                        ctx.save();
                        ctx.translate(x + (q + 1) * cw, y + s.h - ph);
                        ctx.scale(-1, 1);
                        ctx.drawImage(im, 0, 0, cw, ph);
                        ctx.restore();
                    } else ctx.drawImage(im, x + q * cw, y + s.h - ph, cw, ph);
                }
            } else {
                ctx.fillStyle = '#4a4c54';
                ctx.fillRect(x, y, s.w, s.h);
            }
        }

        for (let i = 0; i < n; i++) {
            if (KIND[i] !== 'beam') continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x - 4, y - 4, s.w + 8, s.h + 30)) continue;
            ctx.fillStyle = 'rgba(20,18,16,0.22)';
            ctx.fillRect(x + 6, y + s.h, s.w - 12, 14);
            ctx.fillStyle = '#0a0a0c';
            ctx.fillRect(x - 3, y - 3, s.w + 6, s.h + 6);
            if (gir) tileRun(ctx, gir, GIRDER_TILE * 0.5, x, x + s.w, y, s.h);
            else {
                ctx.fillStyle = '#3a3c44';
                ctx.fillRect(x, y, s.w, s.h);
            }

            ctx.fillStyle = '#18181c';
            for (const cx of (s.y === S - 180 ? CHAINS : [2030, 2370, ...CHAINS])) {
                if (cx > x && cx < x + s.w) ctx.fillRect(cx - 7, y + 8, 14, 12);
            }
        }

        const lunch = img('lunch');
        if (lunch && inCull(game, 1760, S - 180 - LUNCH_H, 880, LUNCH_H)) {
            const lw = LUNCH_H * LUNCH_ASPECT;
            ctx.drawImage(lunch, 1790, S - 180 - LUNCH_H, lw, LUNCH_H);
            ctx.save();
            ctx.translate(W - 1790, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(lunch, 0, S - 180 - LUNCH_H, lw, LUNCH_H);
            ctx.restore();
        }


        for (let i = 1; i < n; i++) {
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x, y - 3, s.w, 6)) continue;
            lip(ctx, x, y, s.w, ROUND[KIND[i]] ? 0.3 : 0.85);
        } {
            const s = slabs[0];
            if (s) lip(ctx, -900, s.y + (s.oy || 0), W + 1800, 0.7);
        }


        if (tier < 2) {
            const puff = unitGlow(ctx, c, 'smoke', [
                [0, 'rgba(70,68,66,0.42)'],
                [0.6, 'rgba(90,88,86,0.2)'],
                [1, 'rgba(110,108,106,0)']
            ]);
            for (const fx of [1150 + 45, W - 1150 - 45]) {
                if (!inCull(game, fx - 200, S - 700, 500, 620)) continue;
                for (let q = 0; q < SMOKE.length; q += 3) {
                    const age = ((t * 0.16 + SMOKE[q]) % 1 + 1) % 1;
                    const x = fx + age * 140 + Math.sin(t * 0.9 + SMOKE[q + 1]) * 10 * age;
                    const y = S - 100 - Math.sqrt(age) * 480;
                    ctx.globalAlpha = (1 - age) * Math.min(1, age * 8);
                    blob(ctx, puff, x, y, (14 + age * 90) * SMOKE[q + 2], 0.85);
                }
                ctx.globalAlpha = 1;
            }
        }
    },




    drawFront(ctx, game, map) {
        frame(ctx, W, H, PAL.edge);
        try {
            film(ctx, cache(map), timeOf(game), tierOf(game));
        } catch (e) {}
    },
};
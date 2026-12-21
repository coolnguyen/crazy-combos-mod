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

let _seed = 0xD4A60E | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ffa040',
    slab: '#5a5064',
    slabShade: '#221d2a',
    sky: '#2a2248',
    water: '#1c1a33',
    waterDeep: '#08070f',
    lip: 'rgba(255,200,150,0.5)',
    edge: 'rgba(255,150,70,0.10)',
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
    x: 300,
    y: FLOOR,
    w: W - 600,
    h: 300
}, 'flood');
pair({
    x: 140,
    y: 2020,
    w: 160,
    h: 480
}, 'well');
pair({
    x: 300,
    y: 1840,
    w: 400,
    h: 360
}, 'tower');
pair({
    x: 840,
    y: 2020,
    w: 300,
    h: 180
}, 'cart');
pair({
    x: 760,
    y: 1660,
    w: 260,
    h: 24
}, 'scaffold');
pair({
    x: 360,
    y: 1480,
    w: 240,
    h: 30
}, 'rampart');
pair({
    x: 1080,
    y: 1480,
    w: 260,
    h: 24
}, 'hoist');
pair({
    x: 600,
    y: 1300,
    w: 240,
    h: 30
}, 'watch');
single({
    x: 1720,
    y: 2020,
    w: 960,
    h: 24
}, 'bridge');
pair({
    x: 1760,
    y: 1840,
    w: 160,
    h: 180
}, 'gatetower');
single({
    x: 1900,
    y: 1660,
    w: 600,
    h: 30
}, 'gate');
single({
    x: 2100,
    y: 1480,
    w: 200,
    h: 24
}, 'belfry');

const SPAWN_TOP = 1840;






const SPR = {
    side: {
        r: [-200, 1343.4, 500, 864.6]
    },
    rig: {
        r: [359.2, 1180, 1064.6, 1027.7]
    },
    center: {
        r: [1712.2, 1406.5, 975.3, 801.3]
    },
    tower: {
        r: [283.3, 1791.2, 424, 416.7],
        at: [300, 1840]
    },
    cart: {
        r: [815.1, 2016.8, 376, 191.2],
        at: [840, 2020]
    },
    well: {
        r: [132, 1882.7, 168.2, 325.3],
        at: [140, 2020]
    },
};
const IMGS = {};
for (const k of ['plate', 'refl', 'bloom', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/dragon-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const SPRITE_KIND = {
    well: 'well',
    tower: 'tower',
    cart: 'cart'
};
const PLACE = SLABS.map((s, i) => {
    const k = SPRITE_KIND[KIND[i]];
    if (!k) return null;
    const {
        r,
        at
    } = SPR[k];
    const dx = r[0] - at[0],
        dy = r[1] - at[1];
    if (SIDE[i] === 1) {
        const lx = mirror(s).x + dx;
        return {
            k,
            x: W - (lx + r[2]),
            y: s.y + dy,
            w: r[2],
            h: r[3],
            flip: true
        };
    }
    return {
        k,
        x: s.x + dx,
        y: s.y + dy,
        w: r[2],
        h: r[3],
        flip: false
    };
});



const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 0.43695;
const PLATE_Y = FLOOR + 4 - PLATE_H;


const MOUTH = [2214, 415];
const EYES = [
    [2178, 351],
    [2262, 351]
];
const CHEST = [2231, 960];
const NOSTRILS = [
    [2196, 300],
    [2236, 300]
];

const FIRE_Y = 330;


const TORCHES = [
    [188, 1926],
    [607, 1927],
    [833, 1926],
    [1445, 1923],
    [1684, 1927],
    [1980, 1965],
    [2416, 1965],
    [2715, 1927],
    [2956, 1924],
    [3554, 1927],
    [3970, 1926],
    [4204, 1924]
];
const FLAMES = [
    [366, 1808, 1.2],
    [826, 2080, 0.7],
    [12, 1497, 1.1]
];
const LANTERN = [2201, 1456];





const PER = 17,
    CHARGE = 1.5,
    FIRE = 2.8,
    EMBER_T = 9;

function breathOf(t, B) {
    const u = (t + 9) % PER;
    B.u = u;
    B.charge = u < CHARGE ? u / CHARGE : u < CHARGE + FIRE ? 1 : 0;
    const f = u - CHARGE;
    let L = 0;
    if (f >= 0 && f < FIRE) {
        const rise = Math.min(1, f / 0.22),
            fall = Math.min(1, (FIRE - f) / 0.9);
        L = rise * fall * (0.86 + 0.08 * Math.sin(t * 31) + 0.06 * Math.sin(t * 13.7));
    }
    B.L = L;
    B.fire = f;
    B.after = u - CHARGE - FIRE;
    return B;
}

const COLUMN = [];
for (let q = 0; q < 90; q++) COLUMN.push(rnd(), rr(-1, 1), rnd(), rnd());

const EMBERS = [];
for (let q = 0; q < 150; q++) EMBERS.push(rr(500, W - 500), rr(200, 1500), rr(110, 220), rr(0.6, 1.8));

const ASH = [];
for (let q = 0; q < 70; q++) ASH.push(rr(-200, W + 200), rnd(), rr(30, 70), rr(0.4, 1.2));

const DRIPS = [];
for (let q = 0; q < 26; q++) DRIPS.push(rr(320, W - 320), FLOOR + 10 + rr(0, 1) ** 1.5 * 260, rnd(), rr(2.5, 6));

const MIST = [];
for (let q = 0; q < 9; q++) MIST.push(rr(0, 1), rr(12, 30), rr(420, 820), rr(0.6, 1));

const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

function cache(map) {
    return once(map, () => ({
        ripples: [],
        feet: [],
        lbAt: -1,
        B: {},
        light: [MOUTH[0], FIRE_Y]
    }));
}

function grad(ctx, c, key, build) {
    const stamp = key + '$ctx';
    if (c[stamp] !== ctx) {
        c[key] = build(ctx);
        c[stamp] = ctx;
    }
    return c[key];
}

function colGlow(ctx, c, col) {
    const key = col.gk || (col.gk = 'g' + col.join('_'));
    return grad(ctx, c, key, (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, rgba(col, 0.6));
        rg.addColorStop(0.35, rgba(col, 0.2));
        rg.addColorStop(1, rgba(col, 0));
        return rg;
    });
}

function softDisc(ctx, c, col) {
    const key = 'd' + col.join('_');
    return grad(ctx, c, key, (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, rgba(col, 1));
        rg.addColorStop(0.5, rgba(col, 0.55));
        rg.addColorStop(1, rgba(col, 0));
        return rg;
    });
}
const WHITE = [255, 244, 205],
    YELLOW = [255, 205, 110],
    ORANGE = [255, 140, 50],
    RED = [220, 60, 25];
const EMBER = [255, 150, 60],
    TORCH = [255, 160, 70],
    SMOKE = [40, 30, 38],
    MISTC = [150, 140, 185];

function waterGrad(ctx, c) {
    return grad(ctx, c, 'water', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#2b2644');
        lg.addColorStop(0.35, PAL.water);
        lg.addColorStop(1, PAL.waterDeep);
        return lg;
    });
}

function depthFade(ctx, c) {
    return grad(ctx, c, 'dfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(12,10,24,0)');
        lg.addColorStop(0.55, 'rgba(12,10,24,0.3)');
        lg.addColorStop(1, 'rgba(12,10,24,0.66)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1500, 900, MID, 1500, 3300);
        rg.addColorStop(0, 'rgba(14,6,20,0)');
        rg.addColorStop(1, 'rgba(14,6,20,0.42)');
        return rg;
    });
}

function camOf(game) {
    const cam = game && game.camera;
    return [cam && typeof cam.x === 'number' ? cam.x : MID, cam && typeof cam.y === 'number' ? cam.y : H * 0.5];
}
const VIEW = {
    x0: 0,
    y0: 0,
    x1: W,
    y1: H
};

function viewOf(game) {
    const c = game && game.cull;
    if (c && c.on) {
        VIEW.x0 = c.x0;
        VIEW.y0 = c.y0;
        VIEW.x1 = c.x1;
        VIEW.y1 = c.y1;
    } else {
        VIEW.x0 = 0;
        VIEW.y0 = 0;
        VIEW.x1 = W;
        VIEW.y1 = H;
    }
    return VIEW;
}
const tierOf = (game) => (game && game.q && game.q.tier) || 0;
const SLIDE = {
    ox: 0,
    oy: 0
};

function slideOf(map, i) {
    const s = map.slabs[i];
    SLIDE.ox = (s && s.ox) || 0;
    SLIDE.oy = (s && s.oy) || 0;
    return SLIDE;
}

function landed(map) {
    const s = map && map.slabs;
    if (!s) return true;
    for (let i = 0; i < s.length; i++)
        if (s[i].ox || s[i].oy) return false;
    return true;
}
const TEAM_ORANGE = [255, 90, 54],
    TEAM_BLUE = [58, 160, 255];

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

function drawPair(ctx, k) {
    const im = img(k);
    if (!im) return false;
    const [x, y, w, h] = SPR[k].r;
    ctx.drawImage(im, x, y, w, h);
    blit(ctx, im, W - x - w, y, w, h, true);
    return true;
}

function drawOne(ctx, k) {
    const im = img(k);
    if (!im) return false;
    const [x, y, w, h] = SPR[k].r;
    ctx.drawImage(im, x, y, w, h);
    return true;
}

function glow(ctx, c, col, x, y, rx, ry, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    ctx.globalAlpha = a;
    ctx.fillStyle = colGlow(ctx, c, col);
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

function disc(ctx, c, col, x, y, r, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r, r);
    ctx.globalAlpha = a;
    ctx.fillStyle = softDisc(ctx, c, col);
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

const flick = (t, k) => 0.8 + 0.1 * Math.sin(t * 9.1 + k * 3.7) + 0.1 * Math.sin(t * 23.3 + k * 1.9) * Math.sin(t * 3.1 + k);


function seen(c, map, x, y) {
    const [lx, ly] = c.light;
    const slabs = map.slabs;
    const dx = lx - x,
        dy = ly - y;
    for (let i = 1; i < slabs.length; i++) {
        const s = slabs[i];
        const sx = s.x + (s.ox || 0),
            sy = s.y + (s.oy || 0);
        if (sy >= y) continue;
        let t0 = 0,
            t1 = 1,
            ok = true;
        const P = [-dx, dx, -dy, dy],
            Q = [x - sx, sx + s.w - x, y - sy, sy + s.h - y];
        for (let k = 0; k < 4 && ok; k++) {
            if (P[k] === 0) {
                if (Q[k] < 0) ok = false;
                continue;
            }
            const r = Q[k] / P[k];
            if (P[k] < 0) {
                if (r > t1) ok = false;
                else if (r > t0) t0 = r;
            } else {
                if (r < t0) ok = false;
                else if (r < t1) t1 = r;
            }
        }
        if (ok && t1 > t0 && t0 < 1 && t1 > 0.002) return false;
    }
    return true;
}

function groundUnder(map, x, y) {
    const slabs = map.slabs;
    let best = FLOOR;
    for (let i = 1; i < slabs.length; i++) {
        const s = slabs[i],
            sx = s.x + (s.ox || 0);
        if (x >= sx && x <= sx + s.w && s.y >= y - 2 && s.y < best) best = s.y;
    }
    return best;
}





const LB_S = 1 / 8;
const LW = Math.ceil(W * LB_S),
    LH = Math.ceil(H * LB_S);
const REACH = 3400;
const HULL = new Float64Array(16);
const IDX = [0, 1, 2, 3, 4, 5, 6, 7];

function shadowRect(g, lx, ly, x, y, w, h) {

    const cs = [x, y, x + w, y, x + w, y + h, x, y + h];
    let n = 0;
    for (let k = 0; k < 8; k += 2) {
        const px = cs[k],
            py = cs[k + 1];
        const dx = px - lx,
            dy = py - ly,
            d = Math.hypot(dx, dy) || 1;
        const f = REACH * 1.4 / d;
        HULL[n++] = px;
        HULL[n++] = py;
        HULL[n++] = px + dx * f;
        HULL[n++] = py + dy * f;
    }

    const idx = IDX.slice().sort((a, b) => HULL[a * 2] - HULL[b * 2] || HULL[a * 2 + 1] - HULL[b * 2 + 1]);
    const cross = (o, a, b) => (HULL[a * 2] - HULL[o * 2]) * (HULL[b * 2 + 1] - HULL[o * 2 + 1]) - (HULL[a * 2 + 1] - HULL[o * 2 + 1]) * (HULL[b * 2] - HULL[o * 2]);
    const lo = [],
        up = [];
    for (const p of idx) {
        while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
        lo.push(p);
    }
    for (let q = idx.length - 1; q >= 0; q--) {
        const p = idx[q];
        while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
        up.push(p);
    }
    lo.pop();
    up.pop();
    const hull = lo.concat(up);
    g.moveTo(HULL[hull[0] * 2], HULL[hull[0] * 2 + 1]);
    for (let q = 1; q < hull.length; q++) g.lineTo(HULL[hull[q] * 2], HULL[hull[q] * 2 + 1]);
    g.closePath();
}

function lightBuffer(c, game, map, t, tier) {
    if (!(c.B.L > 0)) return null;
    if (c.lbFail || typeof document === 'undefined') return null;
    if (!c.lb) {
        try {
            const cv = document.createElement('canvas');
            cv.width = LW;
            cv.height = LH;
            c.lb = cv;
            c.lbg = cv.getContext('2d');
        } catch (e) {
            c.lbFail = true;
            return null;
        }
    }

    const every = tier === 0 ? 0 : tier === 1 ? 1 / 30 : 1 / 15;
    if (c.lbAt >= 0 && t >= c.lbAt && t - c.lbAt <= every) return c.lb;
    c.lbAt = t;
    const g = c.lbg;
    const [lx, ly] = c.light;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, LW, LH);
    g.setTransform(LB_S, 0, 0, LB_S, 0, 0);


    const rg = g.createRadialGradient(lx, ly, 0, lx, ly, REACH);
    rg.addColorStop(0, 'rgba(255,215,150,1)');
    rg.addColorStop(0.3, 'rgba(255,170,90,0.85)');
    rg.addColorStop(0.65, 'rgba(255,130,60,0.5)');
    rg.addColorStop(1, 'rgba(255,100,40,0.18)');
    g.fillStyle = rg;
    g.fillRect(-200, -200, W + 400, H + 400);

    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = 'rgba(0,0,0,0.9)';
    g.beginPath();
    const slabs = map.slabs;
    for (let i = 1; i < slabs.length; i++) {
        const s = slabs[i];
        if (s.y + (s.oy || 0) < ly) continue;
        shadowRect(g, lx, ly, s.x + (s.ox || 0), s.y + (s.oy || 0), s.w, s.h);
    }
    g.fill();
    const players = tier < 2 && game && game.players;
    if (players) {
        g.fillStyle = 'rgba(0,0,0,0.85)';
        g.beginPath();
        for (let i = 0; i < players.length; i++) {
            const p = players[i];
            if (!p || p.dead || p.hidden) continue;
            const r = (p.radius || 54) * 0.92;
            const dx = p.x - lx,
                dy = p.y - ly,
                d = Math.hypot(dx, dy) || 1;
            const nx = -dy / d * r,
                ny = dx / d * r,
                f = REACH * 1.4 / d;
            g.moveTo(p.x + r, p.y);
            g.arc(p.x, p.y, r, 0, TAU);
            g.moveTo(p.x + nx, p.y + ny);
            g.lineTo(p.x - nx, p.y - ny);
            g.lineTo(p.x - nx + dx * f, p.y - ny + dy * f);
            g.lineTo(p.x + nx + dx * f, p.y + ny + dy * f);
            g.closePath();
        }
        g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    return c.lb;
}



const MIR_S = 0.5,
    MIR_H = 300;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['side', 'rig', 'center', 'tower', 'cart', 'well'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, 0, FLOOR * MIR_S);
        drawPair(g, 'side');
        drawPair(g, 'rig');
        drawOne(g, 'center');
        for (let i = 0; i < SLABS.length; i++) {
            const P = PLACE[i];
            if (!P) continue;
            const im = img(P.k);
            g.save();
            g.beginPath();
            g.rect(P.x - 4, P.y - 4, P.w + 8, FLOOR - P.y + 4);
            g.clip();
            blit(g, im, P.x, P.y, P.w, P.h, P.flip);
            g.restore();
        }
        c.mir = cv;
        return cv;
    } catch (e) {
        c.mirFail = true;
        return null;
    }
}


function trackFeet(c, game, t) {
    const players = game && game.players;
    if (!players) return;
    const R = c.ripples;
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        const f = c.feet[i] || (c.feet[i] = {
            x: 0,
            y: 0,
            air: true,
            last: -9
        });
        if (!p || p.dead || p.hidden) {
            f.air = true;
            continue;
        }
        const r = p.radius || 54;
        const onWater = Math.abs(p.y + r - FLOOR) < 6 && p.x > 300 && p.x < W - 300;
        if (onWater) {
            const moved = Math.abs(p.x - f.x);
            if (f.air) {
                R.push(p.x, t, r * 1.5, 1);
                f.last = t;
            } else if (moved > 0.8 && t - f.last > 0.16) {
                R.push(p.x, t, r * 0.7, 0.55);
                f.last = t;
            }
        }
        f.air = !onWater;
        f.x = p.x;
        f.y = p.y;
    }
    let k = 0;
    while (k < R.length && t - R[k + 1] > 2.4) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 192) R.splice(0, R.length - 192);
}


export default {
    name: N_('DRAGONKEEP'),
    images: Object.values(IMGS),
    music: 'castle',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 500,
            y: SPAWN_TOP - 54 - 6
        },
        {
            x: W - 500,
            y: SPAWN_TOP - 54 - 6
        },
    ],

    stims: [{
        x: 1480,
        y: FLOOR
    }, {
        x: W - 1480,
        y: FLOOR
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,
    opaqueBack: true,





    drawBack(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX, camY] = camOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const B = breathOf(t, c.B);
        const px = (camX - MID) * 0.1,
            py = (camY - H * 0.5) * 0.02;
        const X0 = PLATE_X + px,
            Y0 = PLATE_Y + py;
        c.px = px;
        c.py = py;
        c.light = [MOUTH[0] + px, FIRE_Y + py];

        const plate = img('plate');
        if (plate) {
            ctx.fillStyle = PAL.sky;
            ctx.fillRect(-500, -600, W + 1000, Y0 + 602);
            const yb = Y0 + PLATE_H - 20;
            ctx.fillStyle = PAL.waterDeep;
            ctx.fillRect(-500, yb, W + 1000, H + 300 - yb);
            ctx.drawImage(plate, X0, Y0, PLATE_W, PLATE_H);
            const bloom = img('bloom');
            if (bloom) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.26 * (0.88 + 0.12 * Math.sin(t * 2.3)) + 0.25 * B.L + 0.12 * B.charge;
                ctx.drawImage(bloom, X0, Y0, PLATE_W, PLATE_H);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        } else {
            ctx.fillStyle = PAL.sky;
            ctx.fillRect(-500, -600, W + 1000, H + 1000);
        }

        ctx.globalCompositeOperation = 'lighter';

        for (let q = 0; q < TORCHES.length; q++) {
            const x = TORCHES[q][0] + px,
                y = TORCHES[q][1] + py;
            if (!inCull(game, x - 90, y - 90, 180, 200)) continue;
            const f = flick(t, q);
            glow(ctx, c, TORCH, x, y - 6, 34, 46, 0.55 * f);
            if (tier < 2) glow(ctx, c, TORCH, x, y + 30, 120, 110, 0.22 * f);
        }



        const mx = MOUTH[0] + px,
            my = MOUTH[1] + py;
        if (inCull(game, mx - 700, my - 800, 1400, 1500)) {
            const br = 0.5 + 0.5 * Math.sin(t * 1.35);
            const ch = B.charge;
            glow(ctx, c, ORANGE, mx, my + 10, 60 + 60 * ch, 70 + 60 * ch, 0.45 + 0.25 * br + 0.5 * ch);
            glow(ctx, c, YELLOW, mx, my + 6, 24 + 20 * ch, 28 + 20 * ch, 0.35 + 0.2 * br + 0.6 * ch);
            glow(ctx, c, ORANGE, CHEST[0] + px, CHEST[1] + py, 150, 230, 0.16 + 0.12 * br + 0.3 * ch + 0.2 * B.L);
            for (const [ex, ey] of EYES) glow(ctx, c, YELLOW, ex + px, ey + py, 18, 12, 0.7 + 0.3 * ch);

            if (tier < 2 && !B.L) {
                ctx.globalCompositeOperation = 'source-over';
                for (let s = 0; s < 2; s++) {
                    const [nx, ny] = NOSTRILS[s];
                    for (let q = 0; q < 4; q++) {
                        const k = fract(t * 0.22 + q / 4 + s * 0.13);
                        ctx.globalAlpha = 0.12 * Math.sin(Math.PI * k);
                        ctx.fillStyle = 'rgba(70,60,75,1)';
                        ctx.beginPath();
                        ctx.arc(nx + px + (s ? 1 : -1) * k * 30 + Math.sin(t * 0.9 + q * 2) * 8 * k, ny + py - k * 220, 10 + k * 40, 0, TAU);
                        ctx.fill();
                    }
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'lighter';
            }
        }



        if (B.L > 0 || (B.fire > 0 && B.fire < FIRE + 1.6)) {
            const f = B.fire;

            if (inCull(game, mx - 1400, my - 1100, 2800, 1500)) glow(ctx, c, ORANGE, mx, my - 100, 1900, 1400, 0.45 * B.L);
            const N = tier === 0 ? COLUMN.length : tier === 1 ? COLUMN.length * 0.6 : COLUMN.length * 0.35;

            ctx.globalCompositeOperation = 'source-over';
            for (let q = 0; q < N * 4 && q < COLUMN.length; q += 4) {
                const a = f - COLUMN[q] * FIRE;
                if (a < 0.5 || a > 1.6) continue;
                const k = (a - 0.5) / 1.1;
                const y = my - 40 - a * (900 + COLUMN[q + 2] * 500);
                const x = mx + COLUMN[q + 1] * a * 300 + Math.sin(a * 4 + q) * 30 * a;
                const r = 80 + a * (220 + COLUMN[q + 3] * 120);
                if (!inCull(game, x - r, y - 80 - r, r * 2, r * 2)) continue;
                disc(ctx, c, SMOKE, x, y - 80, r, 0.34 * Math.sin(Math.PI * k));
            }
            ctx.globalCompositeOperation = 'lighter';
            for (let q = 0; q < N * 4 && q < COLUMN.length; q += 4) {
                const a = f - COLUMN[q] * FIRE;
                if (a < 0 || a > 1.2) continue;
                const k = a / 1.2;
                const y = my - 30 - a * (900 + COLUMN[q + 2] * 500);
                const x = mx + COLUMN[q + 1] * a * 300 + Math.sin(a * 4 + q) * 30 * a;
                const r = 34 + a * (210 + COLUMN[q + 3] * 130);
                if (!inCull(game, x - r, y - r, r * 2, r * 2)) continue;
                const col = k < 0.18 ? WHITE : k < 0.45 ? YELLOW : k < 0.75 ? ORANGE : RED;
                disc(ctx, c, col, x, y, r, 0.7 * (1 - k * 0.65));
            }
            if (B.L > 0) {

                ctx.globalAlpha = 0.9 * B.L;
                ctx.fillStyle = 'rgba(255,236,180,1)';
                ctx.beginPath();
                const wob = Math.sin(t * 17) * 6;
                ctx.moveTo(mx - 14, my);
                ctx.lineTo(mx + 14, my);
                ctx.lineTo(mx + 46 + wob, my - 560);
                ctx.lineTo(mx - 46 + wob, my - 560);
                ctx.closePath();
                ctx.fill();
                ctx.globalAlpha = 1;
                if (inCull(game, mx - 700, my - 620, 1400, 1400)) {
                    glow(ctx, c, WHITE, mx, my, 130, 110, B.L);
                    glow(ctx, c, YELLOW, mx, my - 200, 200, 420, 0.9 * B.L);

                    glow(ctx, c, ORANGE, mx, my + 250, 700, 520, 0.4 * B.L);
                }
            }
        }
        ctx.globalCompositeOperation = 'source-over';


        if (!drawPair(ctx, 'side')) {
            ctx.fillStyle = '#3a3448';
            ctx.fillRect(-200, 1350, 500, 860);
            ctx.fillRect(W - 300, 1350, 500, 860);
        }
    },






    drawSlabs(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX] = camOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const B = c.B.u === undefined ? breathOf(t, c.B) : c.B;
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        const v = viewOf(game);


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        ctx.fillStyle = waterGrad(ctx, c);
        ctx.fillRect(-500, FLOOR, W + 1000, H + 300 - FLOOR);


        if (!drawPair(ctx, 'rig')) {
            ctx.fillStyle = '#5a4a3c';
            for (let i = 0; i < n; i++)
                if (/^(scaffold|rampart|hoist|watch)$/.test(KIND[i])) ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }
        if (!drawOne(ctx, 'center')) {
            ctx.fillStyle = '#5a4a3c';
            for (let i = 0; i < n; i++)
                if (/^(bridge|gatetower|gate|belfry)$/.test(KIND[i])) ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }

        for (let i = 1; i < n; i++) {
            const P = PLACE[i];
            if (!P) continue;
            const sl = slideOf(map, i);
            const x = P.x + sl.ox,
                y = P.y + sl.oy;
            if (!inCull(game, x, y, P.w, P.h + 90)) continue;
            const im = img(P.k);
            if (im) {
                if (P.k === 'well') {
                    ctx.save();
                    ctx.beginPath();
                    ctx.rect(x - 4, y - 4, P.w + 8, FLOOR + 6 - y);
                    ctx.clip();
                    blit(ctx, im, x, y, P.w, P.h, P.flip);
                    ctx.restore();
                } else blit(ctx, im, x, y, P.w, P.h, P.flip);
            } else {
                ctx.fillStyle = '#5a5064';
                ctx.fillRect(SLABS[i].x + sl.ox, SLABS[i].y + sl.oy, SLABS[i].w, SLABS[i].h);
            }
        }



        ctx.globalCompositeOperation = 'lighter';
        for (let q = 0; q < FLAMES.length; q++) {
            const [fx0, fy, s] = FLAMES[q];
            for (const side of [0, 1]) {
                const fx = side ? W - fx0 : fx0;
                if (!inCull(game, fx - 160, fy - 160, 320, 320)) continue;
                const f = flick(t, q * 2 + side);
                glow(ctx, c, TORCH, fx, fy, 30 * s, 40 * s, 0.7 * f);
                glow(ctx, c, TORCH, fx, fy + 20, 150 * s, 130 * s, 0.25 * f);
            }
        }
        if (inCull(game, LANTERN[0] - 160, LANTERN[1] - 160, 320, 320)) {
            const f = flick(t, 11);
            glow(ctx, c, TORCH, LANTERN[0], LANTERN[1], 26, 34, 0.7 * f);
            glow(ctx, c, TORCH, LANTERN[0], LANTERN[1] + 30, 170, 120, 0.25 * f);
        }

        if (inCull(game, 1720, 1900, 960, 140)) {
            const g = 0.18 + 0.08 * Math.sin(t * 1.9) + 0.35 * B.L;
            glow(ctx, c, YELLOW, 1880, 1985, 110, 40, g);
            glow(ctx, c, YELLOW, W - 1880, 1985, 110, 40, g);
        }
        ctx.globalCompositeOperation = 'source-over';


        if (tier < 2) {
            ctx.fillStyle = 'rgba(255,190,110,1)';
            for (const side of [0, 1]) {
                const bx = side ? W - FLAMES[0][0] : FLAMES[0][0],
                    by = FLAMES[0][1] - 10;
                if (!inCull(game, bx - 80, by - 260, 160, 270)) continue;
                for (let q = 0; q < 7; q++) {
                    const k = fract(t * 0.5 + q / 7 + side * 0.31);
                    ctx.globalAlpha = 0.8 * (1 - k);
                    ctx.fillRect(bx + Math.sin(t * 2 + q * 2.3) * 16 * k + (hash(q * 7 + side) - 0.5) * 30 * k, by - k * 240, 3, 3);
                }
            }
            ctx.globalAlpha = 1;
        }


        const lb = lightBuffer(c, game, map, t, tier);
        if (lb) {
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 1; i < n; i++) {
                const [a, b, y] = TOPS[i];
                const sl = slideOf(map, i);
                const xa = Math.max(a + sl.ox, v.x0),
                    xb = Math.min(b + sl.ox, v.x1);
                if (xb <= xa || y < v.y0 - 20 || y > v.y1 + 20) continue;
                const row = Math.max(0, Math.floor((y - 6) * LB_S));
                ctx.globalAlpha = 0.6 * B.L;
                ctx.drawImage(lb, xa * LB_S, row, (xb - xa) * LB_S, 1, xa, y + sl.oy - 1, xb - xa, 5);
                ctx.globalAlpha = 0.24 * B.L;
                ctx.drawImage(lb, xa * LB_S, row, (xb - xa) * LB_S, 1, xa, y + sl.oy - 2, xb - xa, 24);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        if (v.y1 > FLOOR && inCull(game, -500, FLOOR, W + 1000, H - FLOOR)) {
            const x0 = Math.max(-500, v.x0),
                x1 = Math.min(W + 500, v.x1);
            const ppx = c.px || (camX - MID) * 0.1;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H + 300 - FLOOR);
            ctx.clip();
            const STRIPS = tier === 0 ? 20 : tier === 1 ? 12 : 6;
            const sh = MIR_H / STRIPS;

            const refl = img('refl');
            if (refl) {
                const ih = refl.naturalHeight / STRIPS;
                ctx.globalAlpha = 0.8;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.3 + q * 0.9) * (0.5 + q * 0.14) + Math.sin(t * 3.1 + q * 2.3) * 0.5;
                    ctx.drawImage(refl, 0, q * ih, refl.naturalWidth, ih, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const ih = mir.height / STRIPS;
                ctx.globalAlpha = 0.72;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.1 + q * 0.8) * (0.5 + q * 0.16) + Math.sin(t * 2.9 + q * 1.7) * 0.6;
                    ctx.drawImage(mir, 0, q * ih, mir.width, ih, wob, FLOOR + q * sh, W, sh + 0.6);
                }
            }
            ctx.globalAlpha = 1;
            ctx.fillStyle = depthFade(ctx, c);
            ctx.fillRect(x0, FLOOR, x1 - x0, H + 300 - FLOOR);



            if (lb) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.24 * B.L;
                ctx.save();
                ctx.translate(0, FLOOR);
                ctx.scale(1, -0.3);
                const ya = FLOOR - 1000;
                ctx.drawImage(lb, x0 * LB_S, ya * LB_S, (x1 - x0) * LB_S, 1000 * LB_S, x0, -FLOOR, x1 - x0, 1000);
                ctx.restore();
                const row = Math.floor((FLOOR - 8) * LB_S);
                ctx.globalAlpha = 0.2 * B.L;
                ctx.drawImage(lb, x0 * LB_S, row, (x1 - x0) * LB_S, 1, x0, FLOOR, x1 - x0, 24);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }

            ctx.globalCompositeOperation = 'lighter';
            for (let q = 0; q < FLAMES.length; q++) {
                const [fx0, fy, s] = FLAMES[q];
                const gy = FLOOR + (FLOOR - fy) * 0.3 + 8;
                if (gy > H - 10) continue;
                for (const side of [0, 1]) {
                    const fx = side ? W - fx0 : fx0;
                    if (fx < x0 - 60 || fx > x1 + 60) continue;
                    glow(ctx, c, TORCH, fx + Math.sin(t * 2 + q) * 3, gy, 16 * s, 40 * s, 0.4 * flick(t, q * 2 + side));
                }
            }
            ctx.globalCompositeOperation = 'source-over';


            const players = game && game.players;
            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    const my = FLOOR + gap + r;
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    const a = 0.55 * (1 - gap / 600);
                    ctx.globalAlpha = a;
                    ctx.fillStyle = rgba(col, 0.55);
                    ctx.beginPath();
                    const wob = Math.sin(t * 5 + p.x * 0.02) * 1.4;
                    ctx.ellipse(p.x + wob, Math.min(H - 10, my), r * 0.98, r * 0.95, 0, 0, TAU);
                    ctx.fill();
                    ctx.globalCompositeOperation = 'lighter';
                    glow(ctx, c, col, p.x, Math.min(H - 10, my), r * 1.5, r * 1.4, a * 0.5);
                    ctx.globalCompositeOperation = 'source-over';
                }
                ctx.globalAlpha = 1;
            }
            const bullets = game && game.bullets;
            if (bullets && bullets.length) {
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = 'rgba(255,230,210,0.85)';
                ctx.beginPath();
                let any = false;
                for (let i = 0; i < bullets.length && i < 60; i++) {
                    const b = bullets[i];
                    if (!b || b.dead) continue;
                    const gap = FLOOR - b.y;
                    if (gap < 0 || gap > 300 || b.x < x0 || b.x > x1) continue;
                    ctx.moveTo(b.x + 5, FLOOR + gap);
                    ctx.ellipse(b.x, FLOOR + gap, 5, 7, 0, 0, TAU);
                    any = true;
                }
                if (any) ctx.fill();
                ctx.globalAlpha = 1;
            }


            trackFeet(c, game, t);
            const R = c.ripples;
            ctx.strokeStyle = 'rgba(220,210,255,0.5)';
            ctx.lineWidth = 1.5;
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 1];
                if (age < 0 || age > 2.4) continue;
                const k = age / 2.4;
                const rad = R[q + 2] * (0.3 + age * 1.8);
                ctx.globalAlpha = (1 - k) * (1 - k) * R[q + 3];
                ctx.beginPath();
                ctx.ellipse(R[q], FLOOR + 6 + age * 4, rad, rad * 0.13, 0, 0, TAU);
                if (age > 0.25) ctx.ellipse(R[q], FLOOR + 6 + age * 4, rad * 0.6, rad * 0.6 * 0.13, 0, 0, TAU);
                ctx.stroke();
            }
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            const ND = tier === 2 ? DRIPS.length / 3 : DRIPS.length;
            for (let q = 0; q < ND * 4 && q < DRIPS.length; q += 4) {
                const per = DRIPS[q + 3];
                const u = t / per + DRIPS[q + 2];
                const cyc = Math.floor(u),
                    k = u - cyc;
                if (k > 0.35) continue;
                const x = 320 + fract(DRIPS[q] * 0.000731 + cyc * 0.618) * (W - 640);
                if (x < x0 - 30 || x > x1 + 30) continue;
                const y = DRIPS[q + 1];
                const rad = 2 + (k / 0.35) * 26 * (0.5 + (y - FLOOR) / 300);
                ctx.moveTo(x + rad, y);
                ctx.ellipse(x, y, rad, rad * 0.15, 0, 0, TAU);
            }
            ctx.globalAlpha = 0.25;
            ctx.stroke();

            if (B.after > 0 && B.after < EMBER_T + 1.5) {
                ctx.strokeStyle = 'rgba(255,190,140,1)';
                ctx.beginPath();
                const NE = tier === 0 ? EMBERS.length : tier === 1 ? EMBERS.length * 0.6 : EMBERS.length * 0.3;
                for (let q = 0; q < NE * 4 && q < EMBERS.length; q += 4) {
                    const hit = (FLOOR - EMBERS[q + 1]) / EMBERS[q + 2];
                    const age = B.after - hit;
                    if (age < 0 || age > 1.2 || hit > EMBER_T) continue;
                    const x = EMBERS[q] + Math.sin(hit * EMBERS[q + 3] + q) * 40;
                    if (x < x0 - 30 || x > x1 + 30 || x < 320 || x > W - 320) continue;
                    const rad = 3 + age * 30;
                    ctx.moveTo(x + rad, FLOOR + 8);
                    ctx.ellipse(x, FLOOR + 8, rad, rad * 0.14, 0, 0, TAU);
                }
                ctx.globalAlpha = 0.3;
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
            ctx.restore();

            ctx.fillStyle = 'rgba(255,170,110,0.2)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        if (tier < 2) {
            ctx.fillStyle = rgba(MISTC, 1);
            for (let q = 0; q < MIST.length; q += 4) {
                const x = -600 + fract(MIST[q] + t / (MIST[q + 1] * 30)) * (W + 1200);
                const w = MIST[q + 2];
                if (!inCull(game, x - w, FLOOR - 90, w * 2, 140)) continue;
                ctx.globalAlpha = 0.05 * MIST[q + 3];
                ctx.beginPath();
                ctx.ellipse(x, FLOOR - 14, w, 46, 0, 0, TAU);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }



        const players = game && game.players;
        if (players) {
            const [lx, ly] = c.light;
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                const r = p.radius || 54;
                const foot = p.y + r;
                const gy = groundUnder(map, p.x, foot);
                const d = gy - foot;
                if (d > 520 || !inCull(game, p.x - 260, gy - 20, 520, 40)) continue;
                const k = 1 - d / 520;
                ctx.fillStyle = 'rgba(8,5,12,1)';
                ctx.globalAlpha = 0.4 * k;
                ctx.beginPath();
                ctx.ellipse(p.x, gy + 2, r * (0.9 - 0.3 * (1 - k)), 7 * k + 2, 0, 0, TAU);
                ctx.fill();
                if (tier < 2 && B.L > 0.1 && p.y > ly + 20 && seen(c, map, p.x, p.y)) {
                    const sx = p.x + (gy - p.y) * (p.x - lx) / (p.y - ly);
                    const len = Math.min(260, Math.abs(sx - p.x) + r);
                    ctx.globalAlpha = 0.45 * B.L * k;
                    ctx.beginPath();
                    ctx.ellipse((p.x + sx) * 0.5, gy + 3, len * 0.6 + r * 0.5, 6 + 3 * k, 0, 0, TAU);
                    ctx.fill();
                }
            }
            ctx.globalAlpha = 1;
        }


        ctx.fillStyle = PAL.lip;
        ctx.globalAlpha = 0.3;
        for (let i = 1; i < n; i++) {
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            if (!inCull(game, a + sl.ox, y - 2, b - a, 4)) continue;
            ctx.fillRect(a + sl.ox + 3, y + sl.oy, b - a - 6, 2);
        }
        ctx.globalAlpha = 1;
    },





    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        const v = viewOf(game);
        const B = c.B.u === undefined ? breathOf(t, c.B) : c.B;
        const [lx, ly] = c.light;


        const lb = tier < 2 ? lightBuffer(c, game, map, t, tier) : null;
        if (lb) {
            const x0 = Math.max(-200, v.x0),
                x1 = Math.min(W + 200, v.x1);
            const y0 = Math.max(0, v.y0),
                y1 = Math.min(H, v.y1);
            if (x1 > x0 && y1 > y0) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.42 * B.L;
                const sx = Math.max(0, x0 * LB_S),
                    sy = y0 * LB_S;
                const sw = Math.min(LW, x1 * LB_S) - sx,
                    shh = (y1 - y0) * LB_S;
                if (sw > 0) ctx.drawImage(lb, sx, sy, sw, shh, sx / LB_S, y0, sw / LB_S, y1 - y0);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }

        ctx.globalCompositeOperation = 'lighter';

        const players = tier < 2 && B.L > 0.1 && game && game.players;
        if (players) {
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden || p.y < ly + 20 || !seen(c, map, p.x, p.y)) continue;
                const r = p.radius || 54;
                const dx = lx - p.x,
                    dy = ly - p.y,
                    d = Math.hypot(dx, dy) || 1;
                glow(ctx, c, YELLOW, p.x + dx / d * r * 0.45, p.y + dy / d * r * 0.45, r * 0.95, r * 0.9, 0.6 * B.L);
            }
        }


        if (B.after > 0 && B.after < EMBER_T) {
            const NE = tier === 0 ? EMBERS.length : tier === 1 ? EMBERS.length * 0.6 : EMBERS.length * 0.3;
            const fade = 1 - B.after / EMBER_T;
            ctx.fillStyle = rgba(EMBER, 1);
            for (let q = 0; q < NE * 4 && q < EMBERS.length; q += 4) {
                const a = B.after;
                const y = EMBERS[q + 1] + a * EMBERS[q + 2];
                if (y > FLOOR + 4) continue;
                const x = EMBERS[q] + Math.sin(a * EMBERS[q + 3] + q) * 40 + (c.px || 0) * 0.5;
                if (x < v.x0 - 20 || x > v.x1 + 20 || y < v.y0 - 20 || y > v.y1 + 20) continue;
                const tw = 0.6 + 0.4 * Math.sin(t * 11 + q);
                const sz = 3 + (q % 3) * 1.5;
                ctx.globalAlpha = 0.9 * fade * tw;
                ctx.fillRect(x - sz * 0.5, y - sz * 0.5, sz, sz);
                if (tier < 2) glow(ctx, c, EMBER, x, y, 18, 18, 0.6 * fade * tw);
            }
        }

        const NA = tier === 0 ? ASH.length : tier === 1 ? ASH.length * 0.6 : ASH.length * 0.3;
        ctx.fillStyle = 'rgba(255,170,90,1)';
        const SPH = H + 300;
        for (let q = 0; q < NA * 4 && q < ASH.length; q += 4) {
            const y = H + 100 - fract(ASH[q + 1] + t * ASH[q + 2] / SPH) * SPH;
            const x = ASH[q] + Math.sin(t * ASH[q + 3] + q) * 30;
            if (x < v.x0 - 10 || x > v.x1 + 10 || y < v.y0 - 10 || y > v.y1 + 10) continue;
            ctx.globalAlpha = 0.35 * (0.5 + 0.5 * Math.sin(t * 5 + q * 1.7));
            ctx.fillRect(x, y, 2.5, 2.5);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';

        if (tier < 2) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(0, 0, W, H);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
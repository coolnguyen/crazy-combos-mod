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

let _seed = 0x3A11A9 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ffc860',
    slab: '#8a7560',
    slabShade: '#4a3a2c',
    sky: '#a8c4e4',
    water: '#6f8ea8',
    waterDeep: '#2c3e52',
    lip: 'rgba(255,245,210,0.6)',
    edge: 'rgba(255,220,150,0.10)',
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
}, 'meadow');
pair({
    x: 140,
    y: 2020,
    w: 160,
    h: 480
}, 'sluice');
pair({
    x: 300,
    y: 1840,
    w: 420,
    h: 360
}, 'boathouse');
pair({
    x: 820,
    y: 2020,
    w: 280,
    h: 180
}, 'cart');
pair({
    x: 780,
    y: 1660,
    w: 260,
    h: 24
}, 'loft');
pair({
    x: 360,
    y: 1480,
    w: 240,
    h: 30
}, 'balcony');
pair({
    x: 1080,
    y: 1480,
    w: 260,
    h: 24
}, 'pump');
pair({
    x: 600,
    y: 1300,
    w: 240,
    h: 30
}, 'stork');
single({
    x: 1760,
    y: 2020,
    w: 880,
    h: 180
}, 'barge');
single({
    x: 2100,
    y: 1840,
    w: 200,
    h: 24
}, 'awning');
pair({
    x: 1860,
    y: 1660,
    w: 140,
    h: 20
}, 'yard');
single({
    x: 2140,
    y: 1480,
    w: 120,
    h: 24
}, 'nest');

const SPAWN_TOP = 1840;






const SPR = {
    side: {
        r: [-200, 1266.5, 760.4, 941.5]
    },
    rig: {
        r: [361.5, 1172.3, 996.9, 1035.4]
    },
    center: {
        r: [1760.3, 1391.6, 879.3, 771]
    },
    boathouse: {
        r: [295.5, 1801.1, 429.4, 406.7],
        at: [300, 1840]
    },
    cart: {
        r: [757.1, 2019.9, 371.6, 168.5],
        at: [820, 2020]
    },
    sluice: {
        r: [139.7, 1841.3, 160.8, 366.6],
        at: [140, 2020]
    },
};
const IMGS = {};
for (const k of ['plate', 'refl', 'sails', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/mill-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const SPRITE_KIND = {
    sluice: 'sluice',
    boathouse: 'boathouse',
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
const PLATE_H = PLATE_W * 0.52144;
const PLATE_Y = FLOOR + 4 - PLATE_H;


const HUB = [2200, 484];
const SUN = [2200, 185];
const SAILS_R = 700;
const SAILS_S = 1474.9;
const SPIN = 0.3;

function sailAngle(t) {
    return t * SPIN + Math.sin(t * 0.11) * 1.2 + Math.sin(t * 0.37) * 0.15;
}


const BLADE_R0 = 70,
    BLADE_W0 = -18,
    BLADE_W1 = 118;


const SHADOW_R0 = 380;


const LANTERN = [349, 1825];


const CLOUDS = [
    [0.1, 26, 1500, 1500, 700],
    [0.62, 19, 1850, 1900, 600]
];

const POLLEN = [];
for (let q = 0; q < 140; q++) POLLEN.push(rr(-300, W + 300), rr(300, FLOOR), rr(14, 40), rr(0.3, 1.1));

const PETALS = [];
const PETAL_COLS = ['rgba(230,50,60,1)', 'rgba(250,205,60,1)', 'rgba(240,120,170,1)', 'rgba(250,245,235,1)', 'rgba(245,110,40,1)'];
for (let q = 0; q < 34; q++) PETALS.push(rr(900, FLOOR - 20), rnd(), rr(90, 170), q % PETAL_COLS.length);

const GLINTS = [];
for (let q = 0; q < 90; q++) GLINTS.push(MID + (rnd() - 0.5) * (rnd() * 2600 + 300), FLOOR + 6 + rnd() ** 1.6 * 280, rnd());

const DRIPS = [];
for (let q = 0; q < 26; q++) DRIPS.push(rr(320, W - 320), FLOOR + 10 + rr(0, 1) ** 1.5 * 260, rnd(), rr(2.5, 6));

const BIRDS = [];
for (let q = 0; q < 6; q++) BIRDS.push(rr(250, 800), rnd(), rr(40, 80), rr(0.6, 1.1));

const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

function cache(map) {
    return once(map, () => ({
        ripples: [],
        feet: [],
        lbAt: -1,
        light: SUN.slice(),
        ang: 0,
        sunK: 1,
        px: 0,
        py: 0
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
const SUNC = [255, 236, 190],
    GOLD = [255, 214, 140],
    LAMP = [255, 200, 110],
    SHADE = [40, 60, 90],
    WHITE = [255, 252, 240];

function waterGrad(ctx, c) {
    return grad(ctx, c, 'water', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#8fb0c8');
        lg.addColorStop(0.35, PAL.water);
        lg.addColorStop(1, PAL.waterDeep);
        return lg;
    });
}

function depthFade(ctx, c) {
    return grad(ctx, c, 'dfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(30,50,70,0)');
        lg.addColorStop(0.55, 'rgba(30,50,70,0.2)');
        lg.addColorStop(1, 'rgba(30,50,70,0.5)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1400, 1000, MID, 1400, 3300);
        rg.addColorStop(0, 'rgba(40,30,20,0)');
        rg.addColorStop(1, 'rgba(40,30,20,0.25)');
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

function disc(ctx, c, col, x, y, rx, ry, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    ctx.globalAlpha = a;
    ctx.fillStyle = softDisc(ctx, c, col);
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}


const BLADES = new Float64Array(32);
const BLADE_COVER = [0, 0, 0, 0];

function blades(c) {
    const hx = HUB[0] + c.px,
        hy = HUB[1] + c.py;
    for (let k = 0; k < 4; k++) {
        const a = c.ang + k * Math.PI / 2;
        const ux = Math.cos(a),
            uy = Math.sin(a),
            vx = -uy,
            vy = ux;
        const o = k * 8;
        BLADES[o] = hx + ux * SHADOW_R0 + vx * BLADE_W0;
        BLADES[o + 1] = hy + uy * SHADOW_R0 + vy * BLADE_W0;
        BLADES[o + 2] = hx + ux * SAILS_R + vx * BLADE_W0;
        BLADES[o + 3] = hy + uy * SAILS_R + vy * BLADE_W0;
        BLADES[o + 4] = hx + ux * SAILS_R + vx * BLADE_W1;
        BLADES[o + 5] = hy + uy * SAILS_R + vy * BLADE_W1;
        BLADES[o + 6] = hx + ux * SHADOW_R0 + vx * BLADE_W1;
        BLADES[o + 7] = hy + uy * SHADOW_R0 + vy * BLADE_W1;
    }
    return BLADES;
}

function sunCover(c) {
    const dx = SUN[0] - HUB[0],
        dy = SUN[1] - HUB[1];
    const d = Math.hypot(dx, dy),
        sa = Math.atan2(dy, dx);
    const half = Math.atan2((BLADE_W1 - BLADE_W0) * 0.5, d);
    const mid = (BLADE_W0 + BLADE_W1) * 0.5;
    let best = 0;
    for (let k = 0; k < 4; k++) {

        const a = c.ang + k * Math.PI / 2 + Math.atan2(mid, d);
        let e = Math.abs(((a - sa) % TAU + TAU + Math.PI) % TAU - Math.PI);
        const k1 = 1 - Math.min(1, Math.max(0, (e - half * 0.6) / (half * 0.8)));
        BLADE_COVER[k] = k1;
        if (k1 > best) best = k1;
    }
    return best;
}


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

const SB_S = 1 / 24;
const SW = Math.ceil(W * SB_S),
    SH = Math.ceil(H * SB_S);
const REACH = 3600;
const HULL = new Float64Array(16);
const IDX = [0, 1, 2, 3, 4, 5, 6, 7];

function shadowQuad(g, lx, ly, cs) {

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
const RECT = [0, 0, 0, 0, 0, 0, 0, 0];

function shadowRect(g, lx, ly, x, y, w, h) {
    RECT[0] = x;
    RECT[1] = y;
    RECT[2] = x + w;
    RECT[3] = y;
    RECT[4] = x + w;
    RECT[5] = y + h;
    RECT[6] = x;
    RECT[7] = y + h;
    shadowQuad(g, lx, ly, RECT);
}
const QUAD = [0, 0, 0, 0, 0, 0, 0, 0];

function lightBuffer(c, game, map, t, tier) {
    if (c.lbFail || typeof document === 'undefined') return null;
    if (!c.lb) {
        try {
            const cv = document.createElement('canvas');
            cv.width = LW;
            cv.height = LH;
            c.lb = cv;
            c.lbg = cv.getContext('2d');
            const sv = document.createElement('canvas');
            sv.width = SW;
            sv.height = SH;
            c.sb = sv;
            c.sbg = sv.getContext('2d');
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
    rg.addColorStop(0, 'rgba(255,240,200,1)');
    rg.addColorStop(0.25, 'rgba(255,225,165,0.85)');
    rg.addColorStop(0.6, 'rgba(255,205,135,0.55)');
    rg.addColorStop(1, 'rgba(255,190,120,0.25)');
    g.fillStyle = rg;
    g.fillRect(-200, -200, W + 400, H + 400);
    g.globalCompositeOperation = 'destination-out';




    const B = blades(c);
    const sg = c.sbg;
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.clearRect(0, 0, SW, SH);
    sg.setTransform(SB_S, 0, 0, SB_S, 0, 0);
    const cov = BLADE_COVER;
    g.fillStyle = 'rgba(0,0,0,0.78)';
    g.beginPath();
    sg.beginPath();
    for (let k = 0; k < 4; k++) {
        if (cov[k] > 0.2) continue;
        for (let j = 0; j < 8; j++) QUAD[j] = B[k * 8 + j];
        shadowQuad(g, lx, ly, QUAD);
        shadowQuad(sg, lx, ly, QUAD);
    }
    g.fill();
    sg.fillStyle = 'rgba(38,30,52,0.3)';
    sg.fill();

    sg.globalCompositeOperation = 'destination-out';
    const fg = sg.createLinearGradient(0, 0, 0, 1350);
    fg.addColorStop(0, 'rgba(0,0,0,1)');
    fg.addColorStop(0.55, 'rgba(0,0,0,0.75)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    sg.fillStyle = fg;
    sg.fillRect(-100, -100, W + 200, 1450);


    sg.globalCompositeOperation = 'destination-over';
    const wg = sg.createRadialGradient(lx, ly, 0, lx, ly, REACH);
    wg.addColorStop(0, 'rgba(255,236,190,0.12)');
    wg.addColorStop(0.5, 'rgba(255,222,165,0.1)');
    wg.addColorStop(1, 'rgba(255,210,150,0.05)');
    sg.fillStyle = wg;
    sg.fillRect(-100, -100, W + 200, H + 200);
    sg.globalCompositeOperation = 'source-over';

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
    for (const k of ['side', 'rig', 'center', 'boathouse', 'cart', 'sluice'])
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






function blitLight(ctx, c, lb, v, K) {
    const x0 = Math.max(-200, v.x0),
        x1 = Math.min(W + 200, v.x1);
    const y0 = Math.max(0, v.y0),
        y1 = Math.min(H, v.y1);
    if (x1 > x0 && y1 > y0) {
        const sx = Math.max(0, x0 * LB_S),
            sy = y0 * LB_S;
        const sw = Math.min(LW, x1 * LB_S) - sx,
            shh = (y1 - y0) * LB_S;
        if (sw > 0) {

            ctx.globalAlpha = 0.5 + 0.5 * K;
            ctx.drawImage(c.sb, sx * SB_S / LB_S, sy * SB_S / LB_S, sw * SB_S / LB_S, shh * SB_S / LB_S, sx / LB_S, y0, sw / LB_S, y1 - y0);
            ctx.globalAlpha = 1;
        }
    }
}


function lowLight(ctx, game, map) {
    if (tierOf(game) !== 2) return;
    const c = cache(map);
    const t = (game && game.time && game.time.elapsed) || 0;
    const lb = lightBuffer(c, game, map, t, 2);
    if (lb) blitLight(ctx, c, lb, viewOf(game), c.sunK);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}

export default {
    name: N_('WINDMILL MEADOW'),
    images: Object.values(IMGS),
    music: 'upbeat',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 510,
            y: SPAWN_TOP - 54 - 6
        },
        {
            x: W - 510,
            y: SPAWN_TOP - 54 - 6
        },
    ],

    stims: [{
        x: 1520,
        y: FLOOR
    }, {
        x: W - 1520,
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
        const px = (camX - MID) * 0.1,
            py = (camY - H * 0.5) * 0.02;
        const X0 = PLATE_X + px,
            Y0 = PLATE_Y + py;
        c.px = px;
        c.py = py;
        c.ang = sailAngle(t);
        c.light = [SUN[0] + px, SUN[1] + py];
        c.sunK = 1 - 0.6 * sunCover(c);

        const plate = img('plate');
        if (plate) {
            ctx.fillStyle = PAL.sky;
            ctx.fillRect(-500, -600, W + 1000, Y0 + 602);
            const yb = Y0 + PLATE_H - 20;
            ctx.fillStyle = PAL.waterDeep;
            ctx.fillRect(-500, yb, W + 1000, H + 300 - yb);
            ctx.drawImage(plate, X0, Y0, PLATE_W, PLATE_H);
        } else {
            ctx.fillStyle = PAL.sky;
            ctx.fillRect(-500, -600, W + 1000, H + 1000);
        }


        ctx.strokeStyle = 'rgba(60,55,60,0.7)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let q = 0; q < BIRDS.length; q += 4) {
            const span = W + 1400;
            const x = -700 + fract(BIRDS[q + 1] + t * BIRDS[q + 2] / span) * span + px * 0.6;
            const y = BIRDS[q] + Math.sin(t * 0.5 + q) * 20 + py;
            const s = 14 * BIRDS[q + 3],
                f = Math.sin(t * 7 + q * 3) * 0.6;
            if (!inCull(game, x - 30, y - 30, 60, 60)) continue;
            ctx.moveTo(x - s, y - s * f);
            ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.5, x, y);
            ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.5, x + s, y - s * f);
        }
        ctx.stroke();


        const sx = SUN[0] + px,
            sy = SUN[1] + py;
        const hx = HUB[0] + px,
            hy = HUB[1] + py;
        const K = c.sunK;
        if (inCull(game, sx - 900, sy - 900, 1800, 1800)) {
            ctx.globalCompositeOperation = 'lighter';
            glow(ctx, c, SUNC, sx, sy, 460, 460, 0.26 * K);
            disc(ctx, c, WHITE, sx, sy, 70, 70, 0.95 * K);
            ctx.globalCompositeOperation = 'source-over';
        }

        if (K < 0.99 && inCull(game, sx - 700, sy - 700, 1400, 1400)) disc(ctx, c, [150, 140, 150], sx, sy, 700, 620, (1 - K) * 0.5);


        if (inCull(game, hx - SAILS_R - 60, hy - SAILS_R - 60, (SAILS_R + 60) * 2, (SAILS_R + 60) * 2)) {
            const sails = img('sails');
            ctx.save();
            ctx.translate(hx, hy);
            ctx.rotate(c.ang);
            if (sails) ctx.drawImage(sails, -SAILS_S / 2, -SAILS_S / 2, SAILS_S, SAILS_S);
            else {
                ctx.fillStyle = '#5a4838';
                for (let k = 0; k < 4; k++) {
                    ctx.rotate(Math.PI / 2);
                    ctx.fillRect(BLADE_R0, BLADE_W0, SAILS_R - BLADE_R0, BLADE_W1 - BLADE_W0);
                }
            }
            ctx.restore();

            ctx.globalCompositeOperation = 'lighter';
            glow(ctx, c, GOLD, sx, sy + 40, 260, 260, 0.28 * K);
            ctx.globalCompositeOperation = 'source-over';
        }


        if (!drawPair(ctx, 'side')) {
            ctx.fillStyle = '#6a7a50';
            ctx.fillRect(-200, 1300, 700, 900);
            ctx.fillRect(W - 500, 1300, 700, 900);
        }
    },





    drawSlabs(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX] = camOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        const v = viewOf(game);
        const K = c.sunK;


        ctx.fillStyle = waterGrad(ctx, c);
        ctx.fillRect(-500, FLOOR, W + 1000, H + 300 - FLOOR);

        if (!drawPair(ctx, 'rig')) {
            ctx.fillStyle = '#7a6048';
            for (let i = 0; i < n; i++)
                if (/^(loft|balcony|pump|stork)$/.test(KIND[i])) ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }
        if (!drawOne(ctx, 'center')) {
            ctx.fillStyle = '#6a5040';
            for (let i = 0; i < n; i++)
                if (/^(barge|awning|yard|nest)$/.test(KIND[i])) ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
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
                if (P.k === 'sluice') {
                    ctx.save();
                    ctx.beginPath();
                    ctx.rect(x - 4, y - 4, P.w + 8, FLOOR + 6 - y);
                    ctx.clip();
                    blit(ctx, im, x, y, P.w, P.h, P.flip);
                    ctx.restore();
                } else blit(ctx, im, x, y, P.w, P.h, P.flip);
            } else {
                ctx.fillStyle = '#8a7560';
                ctx.fillRect(SLABS[i].x + sl.ox, SLABS[i].y + sl.oy, SLABS[i].w, SLABS[i].h);
            }
        }

        ctx.globalCompositeOperation = 'lighter';
        for (const side of [0, 1]) {
            const lx = side ? W - LANTERN[0] : LANTERN[0];
            if (!inCull(game, lx - 60, LANTERN[1] - 60, 120, 120)) continue;
            glow(ctx, c, LAMP, lx, LANTERN[1], 22, 26, 0.5 + 0.08 * Math.sin(t * 7 + side));
        }
        ctx.globalCompositeOperation = 'source-over';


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
                ctx.globalAlpha = 0.45 * K;
                ctx.drawImage(lb, xa * LB_S, row, (xb - xa) * LB_S, 1, xa, y + sl.oy - 1, xb - xa, 5);
                ctx.globalAlpha = 0.16 * K;
                ctx.drawImage(lb, xa * LB_S, row, (xb - xa) * LB_S, 1, xa, y + sl.oy - 2, xb - xa, 22);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        if (v.y1 > FLOOR && inCull(game, -500, FLOOR, W + 1000, H - FLOOR)) {
            const x0 = Math.max(-500, v.x0),
                x1 = Math.min(W + 500, v.x1);
            const ppx = c.px;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H + 300 - FLOOR);
            ctx.clip();
            const STRIPS = tier === 0 ? 20 : tier === 1 ? 12 : 6;
            const sh = MIR_H / STRIPS;

            const refl = img('refl');
            if (refl) {
                const ih = refl.naturalHeight / STRIPS;
                ctx.globalAlpha = 0.85;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.4 + q * 0.9) * (0.6 + q * 0.16) + Math.sin(t * 3.3 + q * 2.3) * 0.6;
                    ctx.drawImage(refl, 0, q * ih, refl.naturalWidth, ih, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const ih = mir.height / STRIPS;
                ctx.globalAlpha = 0.72;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.2 + q * 0.8) * (0.5 + q * 0.16) + Math.sin(t * 3.1 + q * 1.7) * 0.6;
                    ctx.drawImage(mir, 0, q * ih, mir.width, ih, wob, FLOOR + q * sh, W, sh + 0.6);
                }
            }
            ctx.globalAlpha = 1;
            ctx.fillStyle = depthFade(ctx, c);
            ctx.fillRect(x0, FLOOR, x1 - x0, H + 300 - FLOOR);



            if (lb) {
                ctx.globalCompositeOperation = 'lighter';
                const row = Math.floor((FLOOR - 8) * LB_S);
                ctx.globalAlpha = 0.22 * K;
                ctx.drawImage(lb, Math.max(0, x0 * LB_S), row, (Math.min(W, x1) - Math.max(0, x0)) * LB_S, 1, Math.max(0, x0), FLOOR, Math.min(W, x1) - Math.max(0, x0), 60);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(255,250,225,1)';
            const NG = tier === 0 ? GLINTS.length : tier === 1 ? GLINTS.length * 0.6 : GLINTS.length * 0.3;
            for (let q = 0; q < NG * 3 && q < GLINTS.length; q += 3) {
                const x = GLINTS[q] + ppx * 0.5,
                    y = GLINTS[q + 1];
                if (x < x0 || x > x1) continue;
                const k = Math.sin(t * (2.2 + GLINTS[q + 2] * 2) + GLINTS[q + 2] * 40);
                if (k < 0.55) continue;
                const a = (k - 0.55) / 0.45 * K * (1 - Math.abs(x - MID) / 2400);
                if (a <= 0) continue;
                ctx.globalAlpha = a;
                ctx.fillRect(x - 5, y - 0.8, 10, 1.6);
                ctx.fillRect(x - 0.8, y - 2.5, 1.6, 5);
            }
            ctx.globalAlpha = 1;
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
                    ctx.fillStyle = rgba(col, 0.6);
                    ctx.beginPath();
                    const wob = Math.sin(t * 5 + p.x * 0.02) * 1.4;
                    ctx.ellipse(p.x + wob, Math.min(H - 10, my), r * 0.98, r * 0.95, 0, 0, TAU);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }
            const bullets = game && game.bullets;
            if (bullets && bullets.length) {
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = 'rgba(255,245,220,0.85)';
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
            ctx.strokeStyle = 'rgba(245,250,255,0.6)';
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
            ctx.globalAlpha = 0.3;
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.restore();

            ctx.fillStyle = 'rgba(255,250,230,0.35)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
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
                ctx.fillStyle = 'rgba(30,35,40,1)';
                ctx.globalAlpha = 0.35 * k;
                ctx.beginPath();
                ctx.ellipse(p.x, gy + 2, r * (0.9 - 0.3 * (1 - k)), 7 * k + 2, 0, 0, TAU);
                ctx.fill();
                if (tier < 2 && p.y > ly + 20 && seen(c, map, p.x, p.y)) {
                    const sx = p.x + (gy - p.y) * (p.x - lx) / (p.y - ly);
                    const len = Math.min(260, Math.abs(sx - p.x) + r);
                    ctx.globalAlpha = 0.3 * K * k;
                    ctx.beginPath();
                    ctx.ellipse((p.x + sx) * 0.5, gy + 3, len * 0.6 + r * 0.5, 6 + 3 * k, 0, 0, TAU);
                    ctx.fill();
                }
            }
            ctx.globalAlpha = 1;
        }


        ctx.fillStyle = PAL.lip;
        ctx.globalAlpha = 0.35;
        for (let i = 1; i < n; i++) {
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            if (!inCull(game, a + sl.ox, y - 2, b - a, 4)) continue;
            ctx.fillRect(a + sl.ox + 3, y + sl.oy, b - a - 6, 2);
        }
        ctx.globalAlpha = 1;
        lowLight(ctx, game, map);
    },






    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        const v = viewOf(game);
        const K = c.sunK;
        const [lx, ly] = c.light;

        const lb = lightBuffer(c, game, map, t, tier);
        if (lb && tier < 2) blitLight(ctx, c, lb, v, K);

        ctx.globalCompositeOperation = 'lighter';

        const players = tier < 2 && game && game.players;
        if (players) {
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden || p.y < ly + 20 || !seen(c, map, p.x, p.y)) continue;
                const r = p.radius || 54;
                const dx = lx - p.x,
                    dy = ly - p.y,
                    d = Math.hypot(dx, dy) || 1;
                glow(ctx, c, GOLD, p.x + dx / d * r * 0.45, p.y + dy / d * r * 0.45, r * 0.95, r * 0.9, 0.5 * K);
            }
        }


        const NP = tier === 0 ? POLLEN.length : tier === 1 ? POLLEN.length * 0.6 : POLLEN.length * 0.3;
        const B = tier < 2 ? blades(c) : null;
        ctx.fillStyle = 'rgba(255,248,220,1)';
        for (let q = 0; q < NP * 4 && q < POLLEN.length; q += 4) {
            const span = W + 600;
            const x = -300 + fract((POLLEN[q] + 300) / span + t * POLLEN[q + 2] / span) * span;
            const y = POLLEN[q + 1] + Math.sin(t * POLLEN[q + 3] + q) * 40 - fract(t * 0.01 + q * 0.37) * 60;
            if (x < v.x0 - 10 || x > v.x1 + 10 || y < v.y0 - 10 || y > v.y1 + 10) continue;
            let lit = 0.35;
            if (B) {

                const a = Math.atan2(y - ly, x - lx);
                lit = 1;
                for (let k = 0; k < 4; k++) {
                    const o = k * 8;
                    const a1 = Math.atan2(B[o + 1] - ly, B[o] - lx),
                        a2 = Math.atan2(B[o + 5] - ly, B[o + 4] - lx);
                    const lo = Math.min(a1, a2),
                        hi = Math.max(a1, a2);
                    if (hi - lo < Math.PI && a > lo && a < hi && Math.hypot(x - lx, y - ly) > 300) {
                        lit = 0.25;
                        break;
                    }
                }
            }
            ctx.globalAlpha = 0.55 * lit * K * (0.6 + 0.4 * Math.sin(t * 3 + q));
            ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        const NT = tier === 2 ? PETALS.length / 3 : PETALS.length;
        for (let q = 0; q < NT * 4 && q < PETALS.length; q += 4) {
            const span = W + 800;
            const u = fract(PETALS[q + 1] + t * PETALS[q + 2] / span);
            const x = -400 + u * span;
            const y = PETALS[q] + Math.sin(t * 1.3 + q) * 60 + u * 120;
            if (x < v.x0 - 20 || x > v.x1 + 20 || y < v.y0 - 20 || y > v.y1 + 20) continue;
            const spin = t * 3 + q;
            ctx.fillStyle = PETAL_COLS[PETALS[q + 3]];
            ctx.globalAlpha = 0.9;
            ctx.beginPath();
            ctx.ellipse(x, y, 7, 4 * Math.abs(Math.cos(spin)) + 1, spin * 0.4, 0, TAU);
            ctx.fill();
        }
        ctx.globalAlpha = 1;


        if (tier < 2) {
            for (let q = 0; q < CLOUDS.length; q++) {
                const [ph, sp, cy, rx, ry] = CLOUDS[q];
                const span = W + rx * 4;
                const x = -rx * 2 + fract(ph + t * sp / span) * span;
                if (!inCull(game, x - rx, cy - ry, rx * 2, ry * 2)) continue;
                disc(ctx, c, SHADE, x, cy, rx, ry, 0.14);
            }
        }

        if (tier < 2) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(0, 0, W, H);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
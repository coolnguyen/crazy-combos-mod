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

let _seed = 0x11B7A | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ffd89a',
    slab: '#8a5d38',
    slabShade: '#3b2717',
    sky: '#1c2034',
    water: '#3a3c40',
    waterDeep: '#141418',
    lip: 'rgba(255,236,200,0.7)',
    edge: 'rgba(255,220,160,0.10)',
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
}, 'floor');
pair({
    x: 140,
    y: 2020,
    w: 160,
    h: 480
}, 'stair');
pair({
    x: 300,
    y: 1840,
    w: 400,
    h: 360
}, 'cabinet');
pair({
    x: 840,
    y: 2020,
    w: 300,
    h: 180
}, 'desk');
pair({
    x: 760,
    y: 1660,
    w: 320,
    h: 26
}, 'gallery');
pair({
    x: 340,
    y: 1480,
    w: 280,
    h: 26
}, 'gallery');
pair({
    x: 1140,
    y: 1480,
    w: 280,
    h: 26
}, 'gallery');
pair({
    x: 660,
    y: 1300,
    w: 220,
    h: 30
}, 'loft');
single({
    x: 1600,
    y: 2020,
    w: 1200,
    h: 180
}, 'dais');
pair({
    x: 1810,
    y: 1840,
    w: 170,
    h: 24
}, 'lectern');
single({
    x: 1980,
    y: 1660,
    w: 440,
    h: 180
}, 'drum');
single({
    x: 2070,
    y: 1480,
    w: 260,
    h: 180
}, 'drum');

const SPAWN_TOP = 1840;






const SPR = {
    side: {
        r: [-200, 707.8, 1189, 1492.2]
    },
    gallery: {
        r: [333.8, 1408.5, 1092.8, 793.3]
    },
    dais: {
        r: [1590.2, 2020, 1219.6, 185.9]
    },
    drum: {
        r: [1973.1, 1479.5, 454.3, 540.3]
    },
    chandelier: {
        r: [-196.8, -220, 393.4, 366.4]
    },
    cabinet: {
        r: [288.4, 1840, 422.9, 360.9],
        at: [300, 1840]
    },
    stair: {
        r: [125.9, 2018.6, 188.9, 481.3],
        at: [140, 2020]
    },
    desk: {
        r: [833.1, 1933.6, 313.9, 269.4],
        at: [840, 2020]
    },
    loft: {
        r: [90.5, 1168.3, 239.1, 353.4],
        at: [100, 1300]
    },
    lectern: {
        r: [1779.5, 1777.4, 171.2, 242.7],
        at: [1780, 1840]
    },
};
const IMGS = {};
for (const k of ['plate', 'glow', 'refl', 'floor', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/biblio-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const SPRITE_KIND = {
    stair: 'stair',
    cabinet: 'cabinet',
    desk: 'desk',
    loft: 'loft',
    lectern: 'lectern'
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
const PLATE_H = PLATE_W * 0.54297;
const PLATE_Y = FLOOR + 2 - PLATE_H;







const PIVOT_X = MID,
    PIVOT_Y = -420;
const HOOK = 1420;
const CH_K = 1.7;
const LIGHT_DY = -50 * CH_K;
const SWAY = 0.05,
    OMEGA = TAU / 8.4;
const ZETA = 0.035;
const CH_R = [-196.8 * CH_K, -220 * CH_K, 393.4 * CH_K, 366.4 * CH_K];

const CH_FLAMES = [
    [-100, -105],
    [-60, -105],
    [-20, -105],
    [20, -105],
    [60, -105],
    [100, -105],
    [-181, -25],
    [-141, -25],
    [-101, -25],
    [-61, -25],
    [-20, -25],
    [20, -25],
    [61, -25],
    [100, -25],
    [141, -25],
    [181, -25]
];

const CANDLES = [
    [0.4, 1551],
    [30.2, 1550],
    [59.3, 1552],
    [W - 0.4, 1551],
    [W - 30.2, 1550],
    [W - 59.3, 1552],
    [1085, 1941],
    [W - 1085, 1941]
];
const POOLS = [
    [30, 1560, 300, 0.9],
    [W - 30, 1560, 300, 0.9],
    [1085, 1945, 240, 0.8],
    [W - 1085, 1945, 240, 0.8]
];

function swingOf(c, game, t) {
    if (c.swT === t) return c.th;
    let dt = c.swT < 0 ? 0 : t - c.swT;
    if (!(dt > 0) || dt > 0.25) dt = dt > 0.25 ? 0.25 : 0;
    c.swT = t;

    const bullets = game && game.bullets;
    if (bullets && bullets.length && c.th !== undefined) {
        const cx = PIVOT_X + HOOK * Math.sin(c.th),
            cy = PIVOT_Y + HOOK * Math.cos(c.th);
        for (let i = 0; i < bullets.length && i < 80; i++) {
            const b = bullets[i];
            if (!b || b.dead || c.hit.has(b)) continue;
            if (Math.abs(b.x - cx) < 170 * CH_K && b.y > cy - 150 * CH_K && b.y < cy + 130 * CH_K) {
                c.hit.add(b);
                c.w += Math.max(-0.12, Math.min(0.12, (b.vx || 0) * 0.00004 * (1 + (b.damage || 20) / 40)));
                c.tink = t;
                c.tinkX = b.x;
                c.tinkY = b.y;
            }
        }
    }

    const n = Math.ceil(dt / 0.02);
    for (let k = 0; k < n; k++) {
        const h = dt / n;
        c.w += (-OMEGA * OMEGA * c.p - 2 * ZETA * OMEGA * c.w) * h;
        c.p += c.w * h;
    }
    if (c.p > 0.32) {
        c.p = 0.32;
        c.w = 0;
    } else if (c.p < -0.32) {
        c.p = -0.32;
        c.w = 0;
    }
    c.th = SWAY * Math.sin(OMEGA * t) + c.p;
    return c.th;
}

const LP = {
    x: MID,
    y: PIVOT_Y + HOOK + LIGHT_DY,
    ax: 1,
    ay: 0,
    cx: MID,
    cy: PIVOT_Y + HOOK
};

function lightOf(c, game, t) {
    const th = swingOf(c, game, t);
    const s = Math.sin(th),
        co = Math.cos(th);
    LP.cx = PIVOT_X + HOOK * s;
    LP.cy = PIVOT_Y + HOOK * co;
    LP.x = PIVOT_X + (HOOK + LIGHT_DY) * s;
    LP.y = PIVOT_Y + (HOOK + LIGHT_DY) * co;
    LP.ax = co;
    LP.ay = -s;
    return LP;
}

function flickerOf(t, k) {
    return 0.9 + 0.06 * Math.sin(t * 7.3 + k * 1.7) + 0.04 * Math.sin(t * 13.1 + k * 2.9);
}


const DUST = [];
for (let q = 0; q < 160; q++) DUST.push(rr(900, W - 900), rr(500, FLOOR - 60), rr(-6, 6), rr(8, 26), rnd() * TAU, rr(1.1, 2.4));


const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function cache(map) {
    return once(map, () => ({
        lbAt: -1,
        swT: -1,
        th: undefined,
        p: 0,
        w: 0,
        hit: new WeakSet(),
        tink: -9,
        tinkX: 0,
        tinkY: 0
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
        rg.addColorStop(0, rgba(col, 0.55));
        rg.addColorStop(0.4, rgba(col, 0.17));
        rg.addColorStop(1, rgba(col, 0));
        return rg;
    });
}
const WARM = [255, 214, 150],
    FLAME = [255, 236, 190];

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1500, 900, MID, 1500, 3300);
        rg.addColorStop(0, 'rgba(8,8,16,0)');
        rg.addColorStop(1, 'rgba(8,8,16,0.4)');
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
        VIEW.x0 = -400;
        VIEW.y0 = -300;
        VIEW.x1 = W + 400;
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


function blocked(map, x0, y0, x1, y1) {
    const slabs = map.slabs;
    const dx = x1 - x0,
        dy = y1 - y0;
    for (let i = 1; i < slabs.length; i++) {
        const s = slabs[i];
        const sx = s.x + (s.ox || 0),
            sy = s.y + (s.oy || 0);
        let t0 = 0,
            t1 = 1;
        const p = [-dx, dx, -dy, dy],
            q = [x0 - sx, sx + s.w - x0, y0 - sy, sy + s.h - y0];
        let ok = true;
        for (let k = 0; k < 4; k++) {
            if (p[k] === 0) {
                if (q[k] < 0) {
                    ok = false;
                    break;
                }
                continue;
            }
            const r = q[k] / p[k];
            if (p[k] < 0) {
                if (r > t1) {
                    ok = false;
                    break;
                }
                if (r > t0) t0 = r;
            } else {
                if (r < t0) {
                    ok = false;
                    break;
                }
                if (r < t1) t1 = r;
            }
        }
        if (ok && t0 < t1 && t1 > 0.001 && t0 < 0.999) return true;
    }
    return false;
}

function seen(map, L, x, y, n) {
    if (n === 1) return blocked(map, x, y, L.x, L.y) ? 0 : 1;
    let k = 0;
    for (let s = 0; s < n; s++) {
        const u = (s / (n - 1) - 0.5) * 260;
        if (!blocked(map, x, y, L.x + L.ax * u, L.y + L.ay * u)) k++;
    }
    return k / n;
}

function falloff(d) {
    const u = Math.min(1, d / 3000);
    return (1 - u) * (1 - u);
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






const LB_S = 1 / 8,
    LB_X = -400,
    LB_Y = -300;
const LW = Math.ceil(5200 * LB_S),
    LH = Math.ceil((H - LB_Y) * LB_S);
const AMB = 'rgb(88,94,132)';
const RL = 3000;
const FAR = 7000;


const RCX = [0, 1, 1, 0],
    RCY = [0, 0, 1, 1];

function shadowRect(g, L, x, y, w, h) {
    const cx = x + w * 0.5 - L.x,
        cy = y + h * 0.5 - L.y;
    let amin = Infinity,
        amax = -Infinity,
        ia = 0,
        ib = 0;
    for (let k = 0; k < 4; k++) {
        const px = x + RCX[k] * w - L.x,
            py = y + RCY[k] * h - L.y;
        const an = Math.atan2(cx * py - cy * px, cx * px + cy * py);
        if (an < amin) {
            amin = an;
            ia = k;
        }
        if (an > amax) {
            amax = an;
            ib = k;
        }
    }
    const ax = x + RCX[ia] * w,
        ay = y + RCY[ia] * h;
    const bx = x + RCX[ib] * w,
        by = y + RCY[ib] * h;
    const da = Math.hypot(ax - L.x, ay - L.y) || 1,
        db = Math.hypot(bx - L.x, by - L.y) || 1;
    g.moveTo(ax, ay);
    g.lineTo(ax + (ax - L.x) / da * FAR, ay + (ay - L.y) / da * FAR);
    g.lineTo(bx + (bx - L.x) / db * FAR, by + (by - L.y) / db * FAR);
    g.lineTo(bx, by);


    const far = (step) => {
        let d = 0,
            m = 0;
        for (let k = (ib + step) & 3; k !== ia; k = (k + step) & 3) {
            d += Math.hypot(x + RCX[k] * w - L.x, y + RCY[k] * h - L.y);
            m++;
        }
        return m ? d / m : -1;
    };
    const step = far(1) >= far(3) ? 1 : 3;
    for (let k = (ib + step) & 3; k !== ia; k = (k + step) & 3) g.lineTo(x + RCX[k] * w, y + RCY[k] * h);
    g.closePath();
}

function shadowBall(g, L, px, py, r) {
    const dx = px - L.x,
        dy = py - L.y,
        d = Math.hypot(dx, dy);
    if (d < r + 20) return;
    const ux = dx / d,
        uy = dy / d,
        nx = -uy * r,
        ny = ux * r,
        k = (d + FAR) / d;
    g.moveTo(px + nx, py + ny);
    g.lineTo(px + ux * FAR + nx * k, py + uy * FAR + ny * k);
    g.lineTo(px + ux * FAR - nx * k, py + uy * FAR - ny * k);
    g.lineTo(px - nx, py - ny);
    g.closePath();
    g.moveTo(px + r, py);
    g.arc(px, py, r, 0, TAU);
}

function lightBuffer(c, game, map, t, tier, L) {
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
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.fillStyle = AMB;
    g.fillRect(0, 0, LW, LH);
    g.setTransform(LB_S, 0, 0, LB_S, -LB_X * LB_S, -LB_Y * LB_S);
    if (!c.lbGrad || c.lbGradCtx !== g) {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, RL);
        rg.addColorStop(0, 'rgba(255,232,196,1)');
        rg.addColorStop(0.09, 'rgba(250,208,156,1)');
        rg.addColorStop(0.26, 'rgba(206,154,104,0.95)');
        rg.addColorStop(0.5, 'rgba(160,114,70,0.8)');
        rg.addColorStop(0.76, 'rgba(92,62,38,0.6)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        const cg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        cg.addColorStop(0, 'rgba(255,196,120,0.9)');
        cg.addColorStop(0.45, 'rgba(200,130,70,0.4)');
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        c.lbGrad = rg;
        c.lbCandle = cg;
        c.lbGradCtx = g;
    }

    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = flickerOf(t, 0) * 0.97 + 0.03;
    g.save();
    g.translate(L.x, L.y);
    g.fillStyle = c.lbGrad;
    g.fillRect(-RL, -RL, 2 * RL, 2 * RL);
    g.restore();

    g.globalCompositeOperation = 'source-over';
    g.fillStyle = AMB;
    const SAMP = tier === 0 ? [-130, 0, 130] : tier === 1 ? [-95, 95] : [0];
    g.globalAlpha = SAMP.length === 3 ? 0.56 : SAMP.length === 2 ? 0.7 : 0.92;
    const slabs = map.slabs;
    const players = tier < 2 && game && game.players;
    const P = {
        x: 0,
        y: 0
    };
    for (const u of SAMP) {
        P.x = L.x + L.ax * u;
        P.y = L.y + L.ay * u;
        g.beginPath();
        for (let i = 1; i < slabs.length; i++) {
            const s = slabs[i];
            shadowRect(g, P, s.x + (s.ox || 0), s.y + (s.oy || 0), s.w, s.h);
        }
        if (players) {
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                shadowBall(g, P, p.x, p.y, (p.radius || 54) * 0.9);
            }
        }
        g.fill();
    }

    g.globalCompositeOperation = 'lighter';
    g.fillStyle = c.lbCandle;
    for (let k = 0; k < POOLS.length; k++) {
        const [x, y, r, a] = POOLS[k];
        g.globalAlpha = a * flickerOf(t, k + 3);
        g.save();
        g.translate(x, y);
        g.scale(r, r);
        g.fillRect(-1, -1, 2, 2);
        g.restore();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return c.lb;
}



const MIR_S = 0.35,
    MIR_H = 300;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined') return null;
    const s = map && map.slabs;
    if (s)
        for (let i = 0; i < s.length; i++)
            if (s[i].ox || s[i].oy) return null;
    for (const k of ['side', 'gallery', 'dais', 'drum', 'cabinet', 'stair', 'desk', 'lectern'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, 0, FLOOR * MIR_S);
        drawPair(g, 'side');
        drawPair(g, 'gallery');
        drawOne(g, 'dais');
        drawOne(g, 'drum');
        for (let i = 0; i < SLABS.length; i++) {
            const P = PLACE[i];
            if (!P || P.k === 'loft') continue;
            const im = img(P.k);
            if (P.k === 'stair') {
                g.save();
                g.beginPath();
                g.rect(P.x, P.y, P.w, FLOOR - P.y);
                g.clip();
                blit(g, im, P.x, P.y, P.w, P.h, P.flip);
                g.restore();
            } else blit(g, im, P.x, P.y, P.w, P.h, P.flip);
        }
        c.mir = cv;
        return cv;
    } catch (e) {
        c.mirFail = true;
        return null;
    }
}

function drawChandelier(ctx, c, L, t, alpha) {

    const th = Math.atan2(L.cx - PIVOT_X, L.cy - PIVOT_Y);
    ctx.save();
    ctx.translate(PIVOT_X, PIVOT_Y);
    ctx.rotate(-th);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#5a4424';
    ctx.strokeStyle = '#b08a44';
    ctx.lineWidth = 3;
    const top = HOOK + CH_R[1] + 6;
    ctx.fillRect(-3, 0, 6, top);
    ctx.beginPath();
    for (let y = 0; y < top; y += 26) {
        ctx.moveTo(7, y + 12);
        ctx.ellipse(0, y + 12, 7, 12, 0, 0, TAU);
    }
    ctx.stroke();
    const im = img('chandelier');
    if (im) ctx.drawImage(im, CH_R[0], HOOK + CH_R[1], CH_R[2], CH_R[3]);
    else {
        ctx.fillStyle = '#c9a24c';
        ctx.fillRect(-180, HOOK - 40, 360, 30);
        ctx.fillRect(-20, HOOK - 180, 40, 250);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
}


export default {
    name: N_('BIBLIOTHECA'),
    images: Object.values(IMGS),
    music: 'venice',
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




    drawBack(ctx, game) {
        const [camX, camY] = camOf(game);
        const px = (camX - MID) * 0.1,
            py = (camY - H * 0.5) * 0.02;
        const X0 = PLATE_X + px,
            Y0 = PLATE_Y + py;
        const plate = img('plate');
        ctx.fillStyle = '#b9b7b0';
        ctx.fillRect(-600, -700, W + 1200, FLOOR + 700);
        ctx.fillStyle = '#15100d';
        ctx.fillRect(-600, FLOOR - 4, W + 1200, H - FLOOR + 704);
        if (plate) ctx.drawImage(plate, X0, Y0, PLATE_W, PLATE_H);
        if (!drawPair(ctx, 'side')) {
            ctx.fillStyle = '#6e4a2c';
            ctx.fillRect(-200, 800, 700, 1400);
            ctx.fillRect(W - 500, 800, 700, 1400);
        }
    },






    drawSlabs(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX, camY] = camOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        const v = viewOf(game);
        const L = lightOf(c, game, t);
        const f0 = flickerOf(t, 0);
        const players = game && game.players;


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        const fx0 = Math.max(300 + sox, v.x0),
            fx1 = Math.min(W - 300 + sox, v.x1);
        if (v.y1 > FLOOR && fx1 > fx0) {
            const fl = img('floor');
            if (fl) {
                const sx = (fx0 + 400) / 5200 * fl.naturalWidth,
                    sw = (fx1 - fx0) / 5200 * fl.naturalWidth;
                ctx.drawImage(fl, sx, 0, sw, fl.naturalHeight, fx0, FLOOR, fx1 - fx0, H - FLOOR);
            } else {
                ctx.fillStyle = '#c9c2b3';
                ctx.fillRect(fx0, FLOOR, fx1 - fx0, H - FLOOR);
            }
            ctx.save();
            ctx.beginPath();
            ctx.rect(fx0, FLOOR + 1, fx1 - fx0, H - FLOOR);
            ctx.clip();

            const refl = img('refl');
            if (refl) {
                ctx.globalAlpha = 0.34;
                ctx.drawImage(refl, PLATE_X + (camX - MID) * 0.1, FLOOR, PLATE_W, 320);
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                ctx.globalAlpha = 0.4;
                ctx.drawImage(mir, 0, FLOOR, W, MIR_H);
            }

            if (players) {
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 420 || gap < -4 || p.x < fx0 - r || p.x > fx1 + r) continue;
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    ctx.globalAlpha = 0.42 * (1 - gap / 420);
                    ctx.fillStyle = rgba(col, 0.6);
                    ctx.beginPath();
                    ctx.ellipse(p.x, FLOOR + gap + r, r * 0.96, r * 0.92, 0, 0, TAU);
                    ctx.fill();
                }
            }
            const bullets = game && game.bullets;
            if (bullets && bullets.length) {
                ctx.globalAlpha = 0.4;
                ctx.fillStyle = 'rgba(255,236,200,0.9)';
                ctx.beginPath();
                let any = false;
                for (let i = 0; i < bullets.length && i < 60; i++) {
                    const b = bullets[i];
                    if (!b || b.dead) continue;
                    const gap = FLOOR - b.y;
                    if (gap < 0 || gap > 300 || b.x < fx0 || b.x > fx1) continue;
                    ctx.moveTo(b.x + 5, FLOOR + gap);
                    ctx.ellipse(b.x, FLOOR + gap, 5, 6, 0, 0, TAU);
                    any = true;
                }
                if (any) ctx.fill();
            }
            ctx.globalAlpha = 1;
            ctx.restore();
        }


        if (!drawPair(ctx, 'gallery')) {
            ctx.fillStyle = '#8a5d38';
            for (let i = 0; i < n; i++)
                if (KIND[i] === 'gallery') ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }
        const hasDais = drawOne(ctx, 'dais');
        const hasDrum = drawOne(ctx, 'drum');
        if (!hasDais || !hasDrum) {
            ctx.fillStyle = '#b8ad98';
            for (let i = 0; i < n; i++)
                if (KIND[i] === 'dais' || KIND[i] === 'drum') ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }

        for (let i = 1; i < n; i++) {
            const P = PLACE[i];
            if (!P) continue;
            const sl = slideOf(map, i);
            const x = P.x + sl.ox,
                y = P.y + sl.oy;
            if (!inCull(game, x, y, P.w, P.h)) continue;
            const im = img(P.k);
            if (im) blit(ctx, im, x, y, P.w, P.h, P.flip);
            else {
                ctx.fillStyle = '#8a5d38';
                ctx.fillRect(SLABS[i].x + sl.ox, SLABS[i].y, SLABS[i].w, SLABS[i].h);
            }
        }


        const lb = lightBuffer(c, game, map, t, tier, L);
        const vx0 = Math.max(LB_X, v.x0),
            vx1 = Math.min(LB_X + 5200, v.x1);
        const vy0 = Math.max(LB_Y, v.y0),
            vy1 = Math.min(H, v.y1);
        if (lb && vx1 > vx0 && vy1 > vy0) {
            ctx.globalCompositeOperation = 'multiply';
            const sx = (vx0 - LB_X) * LB_S,
                sy = (vy0 - LB_Y) * LB_S;
            ctx.drawImage(lb, sx, sy, (vx1 - vx0) * LB_S, (vy1 - vy0) * LB_S, vx0, vy0, vx1 - vx0, vy1 - vy0);
            ctx.globalCompositeOperation = 'source-over';
        }


        ctx.globalCompositeOperation = 'lighter';
        const glow = img('glow');
        if (glow) {
            const px = (camX - MID) * 0.1,
                py = (camY - H * 0.5) * 0.02;
            ctx.globalAlpha = 0.95;
            ctx.drawImage(glow, PLATE_X + px, PLATE_Y + py, PLATE_W, PLATE_H);
        }
        ctx.globalAlpha = 1;

        if (v.y1 > FLOOR && fx1 > fx0) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(fx0, FLOOR + 1, fx1 - fx0, H - FLOOR);
            ctx.clip();
            const lights = [
                [L.x, 170, 0.95 * f0],
                [30, 50, 0.5 * flickerOf(t, 3)],
                [W - 30, 50, 0.5 * flickerOf(t, 4)],
                [1085, 40, 0.42 * flickerOf(t, 5)],
                [W - 1085, 40, 0.42 * flickerOf(t, 6)]
            ];
            for (const [x, w, a] of lights) {
                if (x + w < fx0 || x - w > fx1) continue;
                ctx.globalAlpha = a * 0.8;
                ctx.save();
                ctx.translate(x, FLOOR);
                ctx.scale(w * 0.55, H - FLOOR);
                ctx.fillStyle = colGlow(ctx, c, WARM);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
                ctx.globalAlpha = a * 0.5;
                ctx.save();
                ctx.translate(x, FLOOR + 30);
                ctx.scale(w * 1.6, 40);
                ctx.fillStyle = colGlow(ctx, c, WARM);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }
            ctx.restore();
            ctx.globalAlpha = 1;
        }

        for (let k = 0; k < CANDLES.length; k++) {
            const [x, y] = CANDLES[k];
            if (!inCull(game, x - 60, y - 60, 120, 120)) continue;
            const f = flickerOf(t, k + 7);
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(34 * f, 40 * f);
            ctx.globalAlpha = 0.7;
            ctx.fillStyle = colGlow(ctx, c, FLAME);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        if (inCull(game, L.cx - 420, PIVOT_Y, 840, HOOK + 420)) {
            drawChandelier(ctx, c, L, t, 1);
            ctx.globalCompositeOperation = 'lighter';

            ctx.save();
            ctx.translate(L.x, L.y);
            ctx.scale(700, 600);
            ctx.globalAlpha = 0.42 * f0;
            ctx.fillStyle = colGlow(ctx, c, WARM);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();

            const th = Math.atan2(L.cx - PIVOT_X, L.cy - PIVOT_Y);
            const cs = Math.cos(th),
                sn = Math.sin(th);
            ctx.fillStyle = colGlow(ctx, c, FLAME);
            for (let k = 0; k < CH_FLAMES.length; k++) {
                const fx = CH_FLAMES[k][0] * CH_K,
                    fy = CH_FLAMES[k][1] * CH_K;
                const x = L.cx + fx * cs + fy * sn,
                    y = L.cy - fx * sn + fy * cs;
                const f = flickerOf(t, k + 20);
                ctx.save();
                ctx.translate(x, y);
                ctx.scale(26 * f, 32 * f);
                ctx.globalAlpha = 0.85;
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }

            const age = t - c.tink;
            if (age >= 0 && age < 0.5) {
                ctx.save();
                ctx.translate(c.tinkX, c.tinkY);
                ctx.scale(90 * (1 - age), 90 * (1 - age));
                ctx.globalAlpha = 0.9 * (1 - age * 2);
                ctx.fillStyle = colGlow(ctx, c, [235, 245, 255]);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        if (players) {
            ctx.fillStyle = 'rgba(10,8,14,1)';
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                const r = p.radius || 54;
                const foot = p.y + r;
                const gy = groundUnder(map, p.x, foot);
                const d = gy - foot;
                if (d > 520 || !inCull(game, p.x - 300, gy - 20, 600, 40)) continue;
                const k = 1 - d / 520;
                ctx.globalAlpha = 0.36 * k;
                ctx.beginPath();
                ctx.ellipse(p.x, gy + 2, r * (0.9 - 0.3 * (1 - k)), 7 * k + 2, 0, 0, TAU);
                ctx.fill();
                if (tier < 2 && p.y > L.y + 40) {
                    const lit = seen(map, L, p.x, p.y, 1) * falloff(Math.hypot(p.x - L.x, p.y - L.y));
                    if (lit > 0.05) {
                        const sx = p.x + (p.x - L.x) * (gy - p.y) / (p.y - L.y);
                        const len = Math.min(260, Math.abs(sx - p.x) + r);
                        ctx.globalAlpha = Math.min(0.42, 0.7 * lit) * k;
                        ctx.beginPath();
                        ctx.ellipse((sx + p.x) * 0.5, gy + 3, len * 0.6 + r * 0.4, 5 + 3 * k, 0, 0, TAU);
                        ctx.fill();
                    }
                }
            }
            ctx.globalAlpha = 1;
        }


        for (let i = 1; i < n; i++) {
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            if (!inCull(game, a + sl.ox, y - 2, b - a, 6)) continue;
            const lx = (a + b) * 0.5 + sl.ox;
            const k = falloff(Math.hypot(lx - L.x, y - L.y));
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = 'rgba(20,12,6,1)';
            ctx.fillRect(a + sl.ox + 2, y + sl.oy + 3, b - a - 4, 2);
            ctx.globalAlpha = 0.45 + 0.45 * k;
            ctx.fillStyle = PAL.lip;
            ctx.fillRect(a + sl.ox + 2, y + sl.oy, b - a - 4, 3);
        }
        ctx.globalAlpha = 1;
    },




    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        const v = viewOf(game);
        const L = lightOf(c, game, t);
        const f0 = flickerOf(t, 0);


        const players = tier < 2 && game && game.players;
        if (players) {
            const NS = tier === 0 ? 3 : 1;
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                const r = p.radius || 54;
                if (!inCull(game, p.x - r * 2, p.y - r * 2, r * 4, r * 4)) continue;
                const vis = seen(map, L, p.x, p.y, NS);
                const fo = falloff(Math.hypot(p.x - L.x, p.y - L.y));
                const dx = L.x - p.x,
                    dy = L.y - p.y,
                    dl = Math.hypot(dx, dy) || 1;
                if (vis > 0) {
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.save();
                    ctx.translate(p.x + dx / dl * r * 0.45, p.y + dy / dl * r * 0.45);
                    ctx.scale(r * 0.95, r * 0.95);
                    ctx.globalAlpha = Math.min(0.75, 0.9 * vis * fo * f0);
                    ctx.fillStyle = colGlow(ctx, c, WARM);
                    ctx.fillRect(-1, -1, 2, 2);
                    ctx.restore();
                }
                if (vis < 1) {
                    ctx.globalCompositeOperation = 'multiply';
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.scale(r * 1.25, r * 1.25);
                    ctx.globalAlpha = 0.55 * (1 - vis) * (0.4 + 0.6 * fo);
                    ctx.fillStyle = grad(ctx, c, 'shade', (g) => {
                        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
                        rg.addColorStop(0, 'rgba(70,78,120,1)');
                        rg.addColorStop(0.75, 'rgba(70,78,120,0.9)');
                        rg.addColorStop(1, 'rgba(255,255,255,0)');
                        return rg;
                    });
                    ctx.fillRect(-1, -1, 2, 2);
                    ctx.restore();
                }
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        const ND = tier === 0 ? 60 : tier === 1 ? 30 : 0;
        if (ND) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(255,232,190,1)';
            ctx.globalAlpha = 0.7 * f0;
            ctx.beginPath();
            for (let q = 0; q < ND * 6; q += 6) {
                const x = DUST[q] + t * DUST[q + 2] + Math.sin(t * 0.4 + DUST[q + 4]) * DUST[q + 3];
                const y = DUST[q + 1] + Math.sin(t * 0.3 + DUST[q + 4] * 2) * 30;
                if (x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1) continue;
                const lit = falloff(Math.hypot(x - L.x, y - L.y));
                if (lit < 0.2 || blocked(map, x, y, L.x, L.y)) continue;
                const s = DUST[q + 5] * (0.4 + lit);
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }

        if (tier < 2) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(0, 0, W, H);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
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

let _seed = 0x5A1A12 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#c8b0ff',
    slab: '#3d3148',
    slabShade: '#17121e',
    sky: '#0d0b2b',
    salt: '#2c2346',
    saltDeep: '#120e24',
    lip: 'rgba(255,232,215,0.55)',
    edge: 'rgba(210,180,255,0.10)',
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
}, 'salt');
pair({
    x: 140,
    y: 2020,
    w: 160,
    h: 480
}, 'bricks');
pair({
    x: 300,
    y: 1840,
    w: 420,
    h: 360
}, 'wagon');
pair({
    x: 820,
    y: 2020,
    w: 280,
    h: 180
}, 'hopper');
pair({
    x: 760,
    y: 1660,
    w: 220,
    h: 24
}, 'signal');
pair({
    x: 360,
    y: 1480,
    w: 240,
    h: 30
}, 'catwalk');
pair({
    x: 1080,
    y: 1480,
    w: 240,
    h: 20
}, 'pole');
pair({
    x: 600,
    y: 1300,
    w: 240,
    h: 180
}, 'tank');
single({
    x: 1600,
    y: 2020,
    w: 1200,
    h: 180
}, 'frame');
pair({
    x: 1730,
    y: 1840,
    w: 470,
    h: 180
}, 'loco');
single({
    x: 1980,
    y: 1660,
    w: 440,
    h: 24
}, 'gantry');
single({
    x: 2140,
    y: 1480,
    w: 120,
    h: 24
}, 'lamp');

const SPAWN_TOP = 1840;
const LOCO = new Set(['frame', 'loco', 'gantry', 'lamp']);






const SPR = {
    loco: {
        r: [1580.8, 1360.0, 1238.9, 845.9]
    },
    wagon: {
        r: [270.0, 1840.6, 480.0, 365.2],
        at: [300, 1840]
    },
    hopper: {
        r: [800.0, 2020.0, 320.0, 185.9],
        at: [820, 2020]
    },
    bricks: {
        r: [60.0, 1557.9, 250.0, 942.1],
        at: [140, 2020]
    },
    catwalk: {
        r: [353.4, 1297.0, 244.6, 292.2],
        at: [360, 1480]
    },
    tank: {
        r: [598.1, 1214.2, 255.2, 985.8],
        at: [600, 1300]
    },
    signal: {
        r: [758.1, 1502.0, 224.0, 698.0],
        at: [760, 1660]
    },
    pole: {
        r: [1080.8, 1441.3, 242.4, 758.7],
        at: [1080, 1480]
    },
};
const IMGS = {};
for (const k of ['plate', 'refl', 'bloom', 'storm', 'hex', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/salar-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const SPRITE_KIND = {
    bricks: 'bricks',
    wagon: 'wagon',
    hopper: 'hopper',
    signal: 'signal',
    catwalk: 'catwalk',
    pole: 'pole',
    tank: 'tank'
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

const ORDER = [];
for (const k of ['pole', 'signal', 'tank', 'catwalk', 'hopper', 'wagon', 'bricks'])
    for (let i = 0; i < SLABS.length; i++)
        if (PLACE[i] && PLACE[i].k === k) ORDER.push(i);


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1892 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;

const CELL = {
    x0: 0.12,
    x1: 0.62,
    base: 0.79,
    top: 0.2
};
const STORM_CROP = {
    x: 0,
    y: 0.14,
    w: 0.72,
    h: 0.86
};




const LIGHTS = [];

function light(x, y, r, c, k, id = -1) {
    LIGHTS.push({
        x,
        y,
        r,
        c,
        k,
        id
    });
}

function lightPair(x, y, r, c, k, id = -1) {
    light(x, y, r, c, k, id);
    light(W - x, y, r, c, k, id < 0 ? -1 : id + 10);
}
const GOLD = [255, 206, 132],
    CANDLE = [255, 170, 90],
    RED = [255, 70, 50];
lightPair(726, 1928, 260, CANDLE, 0.55, 0);
lightPair(180, 1675, 300, CANDLE, 0.6, 1);
lightPair(835, 1264, 280, GOLD, 0.6);
lightPair(864, 1549, 160, RED, 0.5);
lightPair(1793, 1911, 240, CANDLE, 0.5, 2);
lightPair(2168, 1878, 240, GOLD, 0.7);
light(MID, 1419, 380, GOLD, 0.75);


const STARS = [];
for (let q = 0; q < 60; q++) {
    const x = rr(2700, W + 400);
    STARS.push(x, rr(-300, 700 + (x - 2700) * 0.12), rr(0.8, 2), rnd());
}

const CATS = [];
for (let q = 0; q < 9; q++) CATS.push(rr(2214, 2480), rr(160, 420), rr(18, 46) * (q % 2 ? 1 : -1), rnd());

const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

function cache(map) {
    return once(map, () => ({
        ripples: [],
        feet: [],
        bolt: [],
        boltCyc: -1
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
const FLASH = [214, 206, 255];

function saltGrad(ctx, c) {
    return grad(ctx, c, 'salt', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#5a4470');
        lg.addColorStop(0.3, PAL.salt);
        lg.addColorStop(1, PAL.saltDeep);
        return lg;
    });
}


function depthFade(ctx, c) {
    return grad(ctx, c, 'dfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(22,14,40,0)');
        lg.addColorStop(0.55, 'rgba(22,14,40,0.22)');
        lg.addColorStop(1, 'rgba(22,14,40,0.5)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1650, 800, MID, 1650, 3200);
        rg.addColorStop(0, 'rgba(8,4,20,0)');
        rg.addColorStop(1, 'rgba(8,4,20,0.42)');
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

function candle(t, id) {
    const b = 0.9 + 0.06 * Math.sin(t * 1.7 + id * 2.1) + 0.04 * Math.sin(t * 7.3 + id * 4.7);
    const bucket = Math.floor(t * 0.4 + id * 0.61);
    if (hash(bucket * 613 + id * 97) < 0.15) return b * (0.82 + 0.18 * Math.abs(Math.sin(t * 23 + id)));
    return b;
}




const STRIKE = {
    k: 0,
    cyc: -1,
    age: 0,
    fx: 0,
    fy: 0,
    ground: false
};
const PULSE = (a, c, w) => Math.exp(-(((a - c) / w) ** 2));

function strike(t) {
    const P = 1.9,
        cyc = Math.floor(t / P);
    const S = STRIKE;
    S.k = 0;
    S.cyc = cyc;
    if (hash(cyc * 53 + 7) > 0.46) return S;
    const a = t - cyc * P - hash(cyc * 19) * 0.9;
    if (a < 0 || a > 0.75) return S;
    const big = hash(cyc * 41) < 0.35;
    S.age = a;
    S.k = Math.min(1, Math.max(Math.exp(-a * 9), 0.85 * PULSE(a, 0.17, 0.035), (big ? 0.7 : 0.35) * PULSE(a, 0.36, 0.05)) * (big ? 1 : 0.7));
    S.fx = CELL.x0 + hash(cyc * 7) * (CELL.x1 - CELL.x0);
    S.fy = CELL.top + 0.25 + hash(cyc * 13) * (CELL.base - CELL.top - 0.25);
    S.ground = hash(cyc * 31) < 0.5;
    return S;
}


function bolt(c, S) {
    if (c.boltCyc === S.cyc) return c.bolt;
    const B = c.bolt;
    B.length = 0;
    let x = S.fx,
        y = CELL.base - 0.02;
    const n = 11;
    for (let i = 0; i <= n; i++) {
        B.push(x, y);
        y += (1 - (CELL.base - 0.02)) / n;
        x += (hash(S.cyc * 97 + i * 13) - 0.5) * 0.012;
    }
    B.push(NaN, NaN);
    const j = 2 + Math.floor(hash(S.cyc * 3) * 4);
    x = B[j * 2];
    y = B[j * 2 + 1];
    const dir = hash(S.cyc * 5) < 0.5 ? -1 : 1;
    for (let i = 0; i < 5; i++) {
        B.push(x, y);
        x += dir * (0.004 + hash(S.cyc * 11 + i) * 0.008);
        y += 0.022;
    }
    c.boltCyc = S.cyc;
    return B;
}

function strokeBolt(ctx, B, X0, Y0, flipY) {
    ctx.beginPath();
    let pen = false;
    for (let i = 0; i < B.length; i += 2) {
        if (B[i] !== B[i]) {
            pen = false;
            continue;
        }
        const x = X0 + B[i] * PLATE_W;
        let y = Y0 + B[i + 1] * PLATE_H;
        if (flipY !== undefined) y = 2 * flipY - y;
        if (pen) ctx.lineTo(x, y);
        else {
            ctx.moveTo(x, y);
            pen = true;
        }
    }
    ctx.stroke();
}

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

function drawLoco(ctx) {
    const im = img('loco');
    if (!im) return false;
    const [x, y, w, h] = SPR.loco.r;
    ctx.drawImage(im, x, y, w, h);
    return true;
}




const MIR_S = 0.5,
    MIR_H = 300;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['loco', 'wagon', 'hopper', 'bricks', 'tank', 'signal', 'pole'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');

        g.setTransform(MIR_S, 0, 0, -MIR_S, 0, FLOOR * MIR_S);
        for (const i of ORDER) {
            const P = PLACE[i];
            if (P.k === 'catwalk') continue;
            const im = img(P.k);
            if (P.k === 'bricks') {
                g.save();
                g.beginPath();
                g.rect(P.x, P.y, P.w, FLOOR - P.y);
                g.clip();
                blit(g, im, P.x, P.y, P.w, P.h, P.flip);
                g.restore();
            } else blit(g, im, P.x, P.y, P.w, P.h, P.flip);
        }
        drawLoco(g);
        c.mir = cv;
        return cv;
    } catch (e) {
        c.mirFail = true;
        return null;
    }
}



function hexSrc(c, im) {
    if (c.hexCv) return c.hexCv;
    try {
        const cv = document.createElement('canvas');
        cv.width = im.naturalWidth;
        cv.height = im.naturalHeight;
        cv.getContext('2d').drawImage(im, 0, 0);
        c.hexCv = cv;
    } catch (e) {
        c.hexCv = im;
    }
    return c.hexCv;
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
                R.push(p.x, t, r * 1.6, 1);
                f.last = t;
            } else if (moved > 0.8 && t - f.last > 0.16) {
                R.push(p.x, t, r * 0.8, 0.55);
                f.last = t;
            }
        }
        f.air = !onWater;
        f.x = p.x;
        f.y = p.y;
    }
    let k = 0;
    while (k < R.length && t - R[k + 1] > 3) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 192) R.splice(0, R.length - 192);
}


export default {
    name: N_('SALAR'),
    images: Object.values(IMGS),
    music: 'venice',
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
        const px = (camX - MID) * 0.1,
            py = (camY - H * 0.5) * 0.02;
        const X0 = PLATE_X + px,
            Y0 = PLATE_Y + py;

        const plate = img('plate');
        ctx.fillStyle = PAL.sky;
        if (plate) {
            const yb = Y0 + PLATE_H - 40;
            ctx.fillStyle = PAL.saltDeep;
            ctx.fillRect(-500, yb, W + 1000, H + 300 - yb);
            ctx.fillStyle = PAL.sky;
            ctx.fillRect(-500, -400, W + 1000, Y0 + 402);
            ctx.drawImage(plate, X0, Y0, PLATE_W, PLATE_H);
            const bloom = img('bloom');
            if (bloom) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.3 + 0.04 * Math.sin(t * 0.6);
                ctx.drawImage(bloom, X0, Y0, PLATE_W, PLATE_H);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        } else {
            ctx.fillRect(-500, -400, W + 1000, H + 800);
        }


        if (tier < 2) {
            ctx.fillStyle = 'rgba(245,240,255,0.85)';
            ctx.beginPath();
            for (let q = 0; q < STARS.length; q += 4) {
                const x = STARS[q] + px,
                    y = STARS[q + 1] + py;
                if (!inCull(game, x - 4, y - 4, 8, 8)) continue;
                const tw = 0.5 + 0.5 * Math.sin(t * (1.3 + STARS[q + 3] * 2) + STARS[q + 3] * 40);
                const r = STARS[q + 2] * (0.45 + 0.55 * tw);
                ctx.moveTo(x + r, y);
                ctx.arc(x, y, r, 0, TAU);
            }
            ctx.fill();
        }


        const S = strike(t);
        if (S.k > 0.01) {
            const sx = X0 + S.fx * PLATE_W,
                sy = Y0 + S.fy * PLATE_H;
            ctx.globalCompositeOperation = 'lighter';
            const storm = img('storm');
            const cx = X0 + STORM_CROP.x * PLATE_W,
                cy = Y0 + STORM_CROP.y * PLATE_H;
            const cw = STORM_CROP.w * PLATE_W,
                ch = STORM_CROP.h * PLATE_H;
            if (storm && inCull(game, cx, cy, cw, ch)) {
                ctx.globalAlpha = 0.55 * S.k;
                const iw = storm.naturalWidth,
                    ih = storm.naturalHeight;
                ctx.drawImage(storm, STORM_CROP.x * iw, STORM_CROP.y * ih, STORM_CROP.w * iw, STORM_CROP.h * ih, cx, cy, cw, ch);
            }

            if (tier < 2 && inCull(game, sx - 520, sy - 440, 1040, 880)) {
                ctx.save();
                ctx.translate(sx, sy);
                ctx.scale(520, 440);
                ctx.globalAlpha = 0.9 * S.k;
                ctx.fillStyle = colGlow(ctx, c, FLASH);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }
            if (S.ground && S.age < 0.5) {
                const B = bolt(c, S);
                ctx.lineJoin = 'round';
                if (tier === 0) {
                    ctx.globalAlpha = 0.3 * S.k;
                    ctx.strokeStyle = 'rgba(190,170,255,1)';
                    ctx.lineWidth = 14;
                    strokeBolt(ctx, B, X0, Y0);
                }
                ctx.globalAlpha = Math.min(1, 1.2 * S.k);
                ctx.strokeStyle = 'rgba(250,246,255,1)';
                ctx.lineWidth = 3.2;
                strokeBolt(ctx, B, X0, Y0);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (!inCull(game, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2)) continue;
            const f = L.id >= 0 ? candle(t, L.id) : 1;
            ctx.save();
            ctx.translate(L.x, L.y);
            ctx.scale(L.r * 0.55, L.r * 0.5);
            ctx.globalAlpha = L.k * 0.7 * f;
            ctx.fillStyle = colGlow(ctx, c, L.c);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    },






    drawSlabs(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX, camY] = camOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        ctx.fillStyle = saltGrad(ctx, c);
        ctx.fillRect(300 + sox, FLOOR, W - 600, H - FLOOR);


        for (const i of ORDER) {
            if (i >= n) continue;
            const P = PLACE[i];
            const sl = slideOf(map, i);
            const x = P.x + sl.ox,
                y = P.y + sl.oy;
            if (!inCull(game, x, y, P.w, P.h)) continue;
            const im = img(P.k);
            if (im) blit(ctx, im, x, y, P.w, P.h, P.flip);
            else {
                ctx.fillStyle = '#6a4a40';
                ctx.fillRect(SLABS[i].x + sl.ox, SLABS[i].y + sl.oy, SLABS[i].w, SLABS[i].h);
            }
        }

        if (!drawLoco(ctx)) {
            ctx.fillStyle = '#5a3a30';
            for (let i = 0; i < n; i++)
                if (LOCO.has(KIND[i])) ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }


        const v = viewOf(game);
        if (v.y1 > FLOOR && inCull(game, 300 + sox, FLOOR, W - 600, H - FLOOR)) {
            const x0 = Math.max(300 + sox, v.x0),
                x1 = Math.min(W - 300 + sox, v.x1);
            const ppx = (camX - MID) * 0.1,
                ppy = (camY - H * 0.5) * 0.02;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H - FLOOR - 2);
            ctx.clip();

            const STRIPS = tier === 0 ? 14 : tier === 1 ? 8 : 1;
            const sh = MIR_H / STRIPS;

            const refl = img('refl');
            if (refl) {
                const ih = refl.naturalHeight / STRIPS;
                ctx.globalAlpha = 0.95;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = STRIPS === 1 ? 0 : Math.sin(t * 0.9 + q * 0.7) * (0.3 + q * 0.12) + Math.sin(t * 2.1 + q * 1.9) * 0.4;
                    ctx.drawImage(refl, 0, q * ih, refl.naturalWidth, ih, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const S = strike(t);
            if (S.k > 0.01) {
                const X0 = PLATE_X + ppx,
                    Y0 = PLATE_Y + ppy,
                    hy = Y0 + PLATE_H;
                ctx.globalCompositeOperation = 'lighter';
                const storm = img('storm');
                if (storm) {

                    const f0 = 0.75,
                        iw = storm.naturalWidth,
                        ih = storm.naturalHeight;
                    ctx.save();
                    ctx.translate(0, 2 * hy);
                    ctx.scale(1, -1);
                    ctx.globalAlpha = 0.5 * S.k;
                    ctx.drawImage(storm, 0, f0 * ih, STORM_CROP.w * iw, (1 - f0) * ih, X0, Y0 + f0 * PLATE_H, STORM_CROP.w * PLATE_W, (1 - f0) * PLATE_H);
                    ctx.restore();
                }
                const sx = X0 + S.fx * PLATE_W;
                if (tier < 2 && sx > x0 - 600 && sx < x1 + 600) {
                    ctx.save();
                    ctx.translate(sx, FLOOR + 40);
                    ctx.scale(520, 150);
                    ctx.globalAlpha = 0.6 * S.k;
                    ctx.fillStyle = colGlow(ctx, c, FLASH);
                    ctx.fillRect(-1, -1, 2, 2);
                    ctx.restore();
                }
                if (S.ground && S.age < 0.5) {
                    ctx.lineJoin = 'round';
                    ctx.globalAlpha = 0.7 * S.k;
                    ctx.strokeStyle = 'rgba(235,228,255,1)';
                    ctx.lineWidth = 2.6;
                    strokeBolt(ctx, bolt(c, S), X0, Y0, hy);
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const ih = mir.height / STRIPS;
                ctx.globalAlpha = 0.85;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = STRIPS === 1 ? 0 : Math.sin(t * 0.8 + q * 0.8) * (0.3 + q * 0.1) + Math.sin(t * 1.9 + q * 1.7) * 0.4;
                    ctx.drawImage(mir, 0, q * ih, mir.width, ih, wob, FLOOR + q * sh, W, sh + 0.6);
                }
                ctx.globalAlpha = 1;
            }

            const hx = tier < 2 ? img('hex') : null;
            if (hx) {
                const pat = c.hxPat && c.hxCtx === ctx ? c.hxPat : (c.hxPat = ctx.createPattern(hexSrc(c, hx), 'repeat'), c.hxCtx = ctx, c.hxPat);
                if (pat) {
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.globalAlpha = 0.09;
                    ctx.save();
                    ctx.translate(0, FLOOR);
                    ctx.scale(1.2, 0.36);
                    ctx.fillStyle = pat;
                    ctx.fillRect(x0 / 1.2, 0, (x1 - x0) / 1.2, (H - FLOOR) / 0.36);
                    ctx.restore();
                    ctx.globalAlpha = 1;
                    ctx.globalCompositeOperation = 'source-over';
                }
            }
            ctx.fillStyle = depthFade(ctx, c);
            ctx.fillRect(x0, FLOOR, x1 - x0, H - FLOOR);
            ctx.globalCompositeOperation = 'lighter';

            for (const L of LIGHTS) {
                if (L.k < 0.45 || L.x < x0 - 80 || L.x > x1 + 80) continue;
                const f = L.id >= 0 ? candle(t, L.id) : 1;
                const d = FLOOR - L.y;
                const len = Math.min(H - FLOOR, 80 + d * 0.5);
                ctx.fillStyle = colGlow(ctx, c, L.c);
                ctx.globalAlpha = Math.min(1, L.k * 1.25) * f;
                ctx.save();
                ctx.translate(L.x, FLOOR);
                ctx.scale(24 + d * 0.03, len);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
                ctx.save();
                ctx.translate(L.x, FLOOR);
                ctx.scale(6 + d * 0.006, len * 1.05);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
            }

            if (tier < 2) {
                ctx.fillStyle = 'rgba(255,225,215,1)';
                for (let q = 0; q < CATS.length; q += 4) {
                    const span = W + 800;
                    const u = fract(CATS[q + 3] + t * CATS[q + 2] / span);
                    const x = -400 + u * span,
                        hl = CATS[q + 1];
                    if (x + hl < x0 || x - hl > x1) continue;
                    ctx.globalAlpha = 0.05 * Math.sin(Math.PI * u);
                    ctx.fillRect(x - hl, CATS[q], hl * 2, 2);
                }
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
                    const my = Math.min(H - 10, FLOOR + gap + r);
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    const a = 0.65 * (1 - gap / 600);
                    ctx.globalAlpha = a;
                    ctx.fillStyle = rgba(col, 0.6);
                    ctx.beginPath();
                    ctx.ellipse(p.x, my, r * 0.98, r * 0.96, 0, 0, TAU);
                    ctx.fill();
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.save();
                    ctx.translate(p.x, my);
                    ctx.scale(r * 1.5, r * 1.4);
                    ctx.globalAlpha = a * 0.55;
                    ctx.fillStyle = colGlow(ctx, c, col);
                    ctx.fillRect(-1, -1, 2, 2);
                    ctx.restore();
                    ctx.globalCompositeOperation = 'source-over';
                }
                ctx.globalAlpha = 1;
            }
            const bullets = game && game.bullets;
            if (bullets && bullets.length) {
                ctx.globalAlpha = 0.55;
                ctx.fillStyle = 'rgba(255,236,210,0.9)';
                ctx.beginPath();
                let any = false;
                for (let i = 0; i < bullets.length && i < 60; i++) {
                    const b = bullets[i];
                    if (!b || b.dead) continue;
                    const gap = FLOOR - b.y;
                    if (gap < 0 || gap > 300 || b.x < x0 || b.x > x1) continue;
                    const my = FLOOR + gap;
                    ctx.moveTo(b.x + 5, my);
                    ctx.ellipse(b.x, my, 5, 6, 0, 0, TAU);
                    any = true;
                }
                if (any) ctx.fill();
                ctx.globalAlpha = 1;
            }


            trackFeet(c, game, t);
            const R = c.ripples;
            ctx.strokeStyle = 'rgba(240,225,255,0.5)';
            ctx.lineWidth = 1.6;
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 1];
                if (age < 0 || age > 3) continue;
                const k = age / 3;
                const rad = R[q + 2] * (0.3 + age * 1.6);
                ctx.globalAlpha = (1 - k) * (1 - k) * R[q + 3];
                ctx.beginPath();
                ctx.ellipse(R[q], FLOOR + 6 + age * 4, rad, rad * 0.14, 0, 0, TAU);
                if (age > 0.25) ctx.ellipse(R[q], FLOOR + 6 + age * 4, rad * 0.62, rad * 0.62 * 0.14, 0, 0, TAU);
                ctx.stroke();
            }
            const AMB = tier === 0 ? 12 : tier === 1 ? 8 : 4;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let q = 0; q < AMB; q++) {
                const per = 2.6 + hash(q * 31) * 2.8;
                const u = t / per + hash(q * 7);
                const cyc = Math.floor(u),
                    age = (u - cyc) * per;
                const x = 320 + hash(cyc * 131 + q * 17) * (W - 640);
                if (x < x0 - 60 || x > x1 + 60) continue;
                const y = FLOOR + 14 + hash(cyc * 71 + q) ** 1.5 * 270;
                const rad = 3 + age * 16 * (0.6 + (y - FLOOR) / 300);
                ctx.moveTo(x + rad, y);
                ctx.ellipse(x, y, rad, rad * 0.16, 0, 0, TAU);
            }
            ctx.globalAlpha = 0.2;
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.restore();

            ctx.fillStyle = 'rgba(255,205,170,0.3)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        ctx.fillStyle = PAL.lip;
        ctx.globalAlpha = 0.42;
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
        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (L.c !== GOLD) continue;
            if (!inCull(game, L.x - 120, L.y - 120, 240, 240)) continue;
            ctx.save();
            ctx.translate(L.x, L.y);
            ctx.scale(64, 64);
            ctx.globalAlpha = 0.42 + 0.05 * Math.sin(t * 2 + L.x);
            ctx.fillStyle = colGlow(ctx, c, L.c);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }

        if (tier === 0) {
            const S = strike(t);
            if (S.k > 0.05) {
                const v = viewOf(game);
                ctx.globalAlpha = 0.06 * S.k;
                ctx.fillStyle = 'rgb(200,190,255)';
                ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
            }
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
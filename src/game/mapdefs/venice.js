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

let _seed = 0x5A11CE | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#ffb35c',
    slab: '#3a3340',
    slabShade: '#16121c',
    sky: '#141a33',
    water: '#0d1626',
    waterDeep: '#060a14',
    lip: 'rgba(255,236,210,0.55)',
    edge: 'rgba(255,200,140,0.10)',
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
}, 'quay');
pair({
    x: 300,
    y: 1840,
    w: 400,
    h: 360
}, 'kiosk');
pair({
    x: 780,
    y: 2020,
    w: 400,
    h: 180
}, 'barge');
pair({
    x: 700,
    y: 1660,
    w: 240,
    h: 40
}, 'balcony');
pair({
    x: 400,
    y: 1480,
    w: 240,
    h: 40
}, 'balcony');
pair({
    x: 1120,
    y: 1480,
    w: 240,
    h: 40
}, 'balcony');
pair({
    x: 820,
    y: 1300,
    w: 240,
    h: 40
}, 'balcony');
pair({
    x: 480,
    y: 1120,
    w: 240,
    h: 30
}, 'altana');
pair({
    x: 1300,
    y: 2020,
    w: 180,
    h: 180
}, 'steps');
pair({
    x: 1480,
    y: 1840,
    w: 220,
    h: 30
}, 'landing');
single({
    x: 1700,
    y: 1660,
    w: 1000,
    h: 40
}, 'deck');
single({
    x: 2000,
    y: 2020,
    w: 400,
    h: 180
}, 'gondola');
single({
    x: 2080,
    y: 1480,
    w: 240,
    h: 180
}, 'portico');
pair({
    x: 1880,
    y: 1300,
    w: 140,
    h: 20
}, 'lamp');

const SPAWN_TOP = 1840;
const BRIDGE = new Set(['steps', 'landing', 'deck', 'portico', 'lamp']);






const SPR = {
    facade: {
        r: [-200, 905, 1640, 1295]
    },
    bridge: {
        r: [1299.7, 1296.0, 1800.6, 907.0]
    },
    kiosk: {
        r: [299.3, 1839.7, 401.5, 360.3],
        at: [300, 1840]
    },
    balcony: {
        r: [687.5, 1591.4, 272.5, 193.6],
        at: [700, 1660]
    },
    altana: {
        r: [475.4, 1040.0, 249.7, 165.9],
        at: [480, 1120]
    },
    barge: {
        r: [740.0, 2019.9, 480.0, 184.2],
        at: [780, 2020]
    },
    gondola: {
        r: [1758.7, 2019.7, 881.2, 280.2],
        at: [2000, 2020]
    },
    quay: {
        r: [93.9, 1540.0, 206.1, 960.0],
        at: [140, 2020]
    },
};
const IMGS = {
    plate: 'assets/maps/venice-plate.webp',
    refl: 'assets/maps/venice-refl.webp',
    bloom: 'assets/maps/venice-bloom.webp',
    caustic: 'assets/maps/venice-caustic.webp',
};
for (const k of Object.keys(SPR)) IMGS[k] = `assets/maps/venice-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}


function hidden(map, i) {
    return !!(map && map.hideKinds && map.hideKinds.indexOf(KIND[i]) >= 0);
}

const SPRITE_KIND = {
    quay: 'quay',
    kiosk: 'kiosk',
    barge: 'barge',
    balcony: 'balcony',
    altana: 'altana',
    gondola: 'gondola'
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


const PLATE_W = W + 400;
const PLATE_H = PLATE_W * 1928 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;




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
const WARM = [255, 186, 104],
    GOLD = [255, 206, 130],
    CANDLE = [255, 170, 90],
    COOL = [150, 190, 255];

const DOORS = [
    [820, 1590],
    [520, 1410],
    [1240, 1410],
    [940, 1230]
];
DOORS.forEach(([x, y], q) => {
    light(x, y, 300, CANDLE, 0.5, q);
    light(W - x, y, 300, CANDLE, 0.5, 10 + q);
});
light(95, 1865, 320, WARM, 0.55);
light(W - 95, 1865, 320, WARM, 0.55);

for (const x of [1852, 2029]) {
    light(x, 1415, 420, GOLD, 0.7);
    light(W - x, 1415, 420, GOLD, 0.7);
}
light(500, 1965, 300, [255, 214, 150], 0.45);
light(W - 500, 1965, 300, [255, 214, 150], 0.45);
light(1150, 2104, 220, WARM, 0.5);
light(W - 1150, 2104, 220, WARM, 0.5);
light(MID, 2080, 300, [255, 120, 110], 0.4);

const FAR = [];
for (let q = 0; q < 9; q++) FAR.push(1450 + q * 190);


const CAUSTIC = [
    [-200, 1880, 1424, 2200],
    [W - 1424, 1880, W + 200, 2200],
    [1300, 2020, 1700, 2200],
    [W - 1700, 2020, W - 1300, 2200],
    [1700, 1700, 1812, 2200],
    [W - 1812, 1700, W - 1700, 2200],
    [1790, 1700, 2610, 1760],
];


const STARS = [];
for (let q = 0; q < 70; q++) STARS.push(rr(-200, W + 200), rr(-180, 700), rr(0.8, 2.2), rnd());


const MIST = [];
for (let q = 0; q < 10; q++) MIST.push([rr(1990, 2190), rr(26, 60), rr(600, 1300), rr(8, 20), rnd(), rr(0.05, 0.09)]);


const FLOATS = [];
const FLOAT_COL = ['#c9452f', '#e58a3a', '#7e8f3a', '#d9c7a0'];
for (let q = 0; q < 22; q++) FLOATS.push(rr(300, W - 300), rr(2212, 2480), rr(-6, 6), rnd(), rr(3, 6), FLOAT_COL[q % 4]);


const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

function cache(map) {
    return once(map, () => ({
        ripples: [],
        feet: []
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

function waterGrad(ctx, c) {
    return grad(ctx, c, 'water', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#1a2440');
        lg.addColorStop(0.35, PAL.water);
        lg.addColorStop(1, PAL.waterDeep);
        return lg;
    });
}


function depthFade(ctx, c) {
    return grad(ctx, c, 'dfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(5,9,18,0)');
        lg.addColorStop(0.55, 'rgba(5,9,18,0.35)');
        lg.addColorStop(1, 'rgba(5,9,18,0.7)');
        return lg;
    });
}

function mistGrad(ctx, c) {
    return grad(ctx, c, 'mist', (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, 'rgba(170,180,230,1)');
        rg.addColorStop(1, 'rgba(170,180,230,0)');
        return rg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1650, 800, MID, 1650, 3200);
        rg.addColorStop(0, 'rgba(2,4,14,0)');
        rg.addColorStop(1, 'rgba(2,4,14,0.45)');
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

function drawFacades(ctx) {
    const im = img('facade');
    if (!im) return false;
    const [x, y, w, h] = SPR.facade.r;
    ctx.drawImage(im, x, y, w, h);
    blit(ctx, im, W - x - w, y, w, h, true);
    return true;
}

function drawBridge(ctx) {
    const im = img('bridge');
    if (!im) return false;
    const [x, y, w, h] = SPR.bridge.r;
    ctx.drawImage(im, x, y, w, h);
    return true;
}




const MIR_S = 0.5,
    MIR_H = 300;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    const need = ['facade', 'bridge', 'kiosk', 'barge', 'gondola', 'quay'];
    for (const k of need)
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');

        g.setTransform(MIR_S, 0, 0, -MIR_S, 0, FLOOR * MIR_S);
        drawFacades(g);
        drawBridge(g);
        for (let i = 0; i < SLABS.length; i++) {
            const P = PLACE[i];
            if (!P || P.y + P.h < FLOOR - 4 || KIND[i] === 'balcony' || KIND[i] === 'altana' || hidden(map, i)) continue;
            const im = img(P.k);
            if (P.k === 'quay') {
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


function causSrc(c, im) {
    if (c.causCv) return c.causCv;
    try {
        const cv = document.createElement('canvas');
        cv.width = im.naturalWidth;
        cv.height = im.naturalHeight;
        cv.getContext('2d').drawImage(im, 0, 0);
        c.causCv = cv;
    } catch (e) {
        c.causCv = im;
    }
    return c.causCv;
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
    name: N_('ACQUA ALTA'),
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
        x: 1860,
        y: FLOOR
    }, {
        x: W - 1860,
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

        const plate = img('plate');
        ctx.fillStyle = PAL.sky;
        if (plate) {
            const yb = PLATE_Y + PLATE_H + py - 40;
            ctx.fillRect(-500, yb, W + 1000, H + 300 - yb);
            ctx.fillRect(-500, -400, W + 1000, PLATE_Y + py + 402);
            ctx.drawImage(plate, -200 + px, PLATE_Y + py, PLATE_W, PLATE_H);
            const bloom = img('bloom');
            if (bloom) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.34 + 0.04 * Math.sin(t * 0.7);
                ctx.drawImage(bloom, -200 + px, PLATE_Y + py, PLATE_W, PLATE_H);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        } else {
            ctx.fillRect(-500, -400, W + 1000, H + 800);
        }


        if (tier < 2) {
            ctx.fillStyle = 'rgba(235,240,255,0.9)';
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


        if (tier < 2) {
            ctx.globalCompositeOperation = 'lighter';
            for (const m of MIST) {
                const [y, hh, len, sp, ph, a] = m;
                const span = W + len * 2;
                const u = fract(ph + t * sp / span);
                const x = -len + u * span;
                if (!inCull(game, x - len, y - hh, len * 2, hh * 2)) continue;
                ctx.save();
                ctx.translate(x, y);
                ctx.scale(len, hh);
                ctx.globalAlpha = a * Math.sin(Math.PI * u);
                ctx.fillStyle = mistGrad(ctx, c);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        if (!drawFacades(ctx)) {
            ctx.fillStyle = '#5a3a3c';
            ctx.fillRect(-200, 1200, 1624, 1000);
            ctx.fillRect(W - 1424, 1200, 1624, 1000);
        }


        const caus = tier < 2 ? img('caustic') : null;
        if (caus) {



            const pat = c.causPat && c.causCtx === ctx ? c.causPat : (c.causPat = ctx.createPattern(causSrc(c, caus), 'repeat'), c.causCtx = ctx, c.causPat);
            if (pat) {
                ctx.globalCompositeOperation = 'lighter';
                for (let layer = 0; layer < 2; layer++) {
                    const k = layer ? 0.42 : 0.3;
                    const ox = t * (layer ? -9 : 13),
                        oy = t * (layer ? 5 : -7);
                    for (const [x0, y0, x1, y1] of CAUSTIC) {
                        if (!inCull(game, x0, y0, x1 - x0, y1 - y0)) continue;

                        for (let b = 0; b < 3; b++) {
                            const yb1 = y1 - b * 70,
                                yb0 = Math.max(y0, yb1 - 70);
                            if (yb1 <= y0) break;
                            ctx.save();
                            ctx.globalAlpha = (0.16 - b * 0.05) * (layer ? 0.8 : 1);
                            ctx.beginPath();
                            ctx.rect(x0, yb0, x1 - x0, yb1 - yb0);
                            ctx.clip();
                            ctx.translate(ox, oy);
                            ctx.scale(k, k * 0.7);
                            ctx.fillStyle = pat;
                            ctx.fillRect((x0 - ox) / k, (yb0 - oy) / (k * 0.7), (x1 - x0) / k, (yb1 - yb0) / (k * 0.7));
                            ctx.restore();
                        }
                    }
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }


        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (L.y > 2050) continue;
            if (!inCull(game, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2)) continue;
            const f = L.id >= 0 ? candle(t, L.id) : 1;
            ctx.save();
            ctx.translate(L.x, L.y);
            ctx.scale(L.r * 0.55, L.r * 0.5);
            ctx.globalAlpha = L.k * 0.75 * f;
            ctx.fillStyle = colGlow(ctx, c, L.c);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    },





    drawSlabs(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const [camX] = camOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        ctx.fillStyle = waterGrad(ctx, c);
        ctx.fillRect(300 + sox, FLOOR, W - 600, H - FLOOR);


        if (!drawBridge(ctx)) {
            ctx.fillStyle = '#8a8580';
            for (let i = 0; i < n; i++)
                if (BRIDGE.has(KIND[i])) ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }

        for (let i = 1; i < n; i++) {
            const P = PLACE[i];
            if (!P || hidden(map, i)) continue;
            const sl = slideOf(map, i);
            const x = P.x + sl.ox,
                y = P.y + sl.oy;
            if (!inCull(game, x, y, P.w, P.h)) continue;
            const im = img(P.k);
            if (im) blit(ctx, im, x, y, P.w, P.h, P.flip);
            else {
                ctx.fillStyle = '#77706a';
                ctx.fillRect(SLABS[i].x + sl.ox, SLABS[i].y, SLABS[i].w, SLABS[i].h);
            }
        }


        const v = viewOf(game);
        if (v.y1 > FLOOR && inCull(game, 300 + sox, FLOOR, W - 600, H - FLOOR)) {
            const x0 = Math.max(300 + sox, v.x0),
                x1 = Math.min(W - 300 + sox, v.x1);
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H - FLOOR - 2);
            ctx.clip();
            const STRIPS = tier === 0 ? 18 : tier === 1 ? 12 : 6;
            const sh = MIR_H / STRIPS;

            const refl = img('refl');
            if (refl) {
                const ppx = (camX - MID) * 0.1;
                const ih = refl.naturalHeight / STRIPS;
                ctx.globalAlpha = 0.9;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.3 + q * 0.7) * (1 + q * 0.25) + Math.sin(t * 2.9 + q * 1.9) * 0.8;
                    ctx.drawImage(refl, 0, q * ih, refl.naturalWidth, ih, -200 + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const ih = mir.height / STRIPS;
                ctx.globalAlpha = 0.8;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 1.1 + q * 0.8) * (0.8 + q * 0.3) + Math.sin(t * 2.3 + q * 1.7) * 0.9;
                    ctx.drawImage(mir, 0, q * ih, mir.width, ih, wob, FLOOR + q * sh, W, sh + 0.6);
                }
            }
            ctx.globalAlpha = 1;

            ctx.strokeStyle = 'rgba(190,200,220,0.07)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let q = 1; q < 9; q++) {
                const y = FLOOR + 300 * (q / 9) ** 1.7;
                ctx.moveTo(x0, y);
                ctx.lineTo(x1, y);
            }
            const vy = FLOOR - 900;
            for (let xx = Math.floor((x0 - 400) / 160) * 160; xx < x1 + 400; xx += 160) {
                const kx = (xx - MID) * ((H - vy) / (FLOOR - vy));
                ctx.moveTo(MID + (xx - MID), FLOOR);
                ctx.lineTo(MID + kx, H);
            }
            ctx.stroke();

            ctx.strokeStyle = 'rgba(235,235,225,0.06)';
            ctx.lineWidth = 5;
            ctx.beginPath();
            for (const xx of [800, 1600, MID, W - 1600, W - 800]) {
                const kx = (xx - MID) * ((H - vy) / (FLOOR - vy));
                ctx.moveTo(xx, FLOOR);
                ctx.lineTo(MID + kx, H);
            }
            ctx.stroke();
            ctx.fillStyle = depthFade(ctx, c);
            ctx.fillRect(x0, FLOOR, x1 - x0, H - FLOOR);

            ctx.globalCompositeOperation = 'lighter';

            for (const L of LIGHTS) {
                if (L.k < 0.4 || L.x < x0 - 80 || L.x > x1 + 80) continue;
                const f = L.id >= 0 ? candle(t, L.id) : 1;
                const d = FLOOR - L.y;
                const hw = 14 + d * 0.035;
                const len = Math.min(H - FLOOR, 90 + d * 0.5);
                const sx = L.x + Math.sin(t * 1.6 + L.x) * 2.5;
                ctx.globalAlpha = Math.min(1, L.k * 1.3) * f;
                ctx.fillStyle = colGlow(ctx, c, L.c);
                ctx.save();
                ctx.translate(sx, FLOOR);
                ctx.scale(hw * 2.2, len);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
                ctx.save();
                ctx.translate(sx, FLOOR);
                ctx.scale(hw * 0.7, len * 1.15);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
            }

            const ppx = (camX - MID) * 0.1;
            ctx.globalAlpha = 0.5;
            for (const fx of FAR) {
                const x = fx + ppx;
                if (x < x0 - 30 || x > x1 + 30) continue;
                ctx.save();
                ctx.translate(x + Math.sin(t * 1.9 + fx) * 2, FLOOR);
                ctx.scale(12, 170);
                ctx.fillStyle = colGlow(ctx, c, WARM);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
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
                    const a = 0.6 * (1 - gap / 600);
                    ctx.globalAlpha = a;
                    ctx.fillStyle = rgba(col, 0.55);
                    ctx.beginPath();
                    const wob = Math.sin(t * 5 + p.x * 0.02) * 2;
                    ctx.ellipse(p.x + wob, Math.min(H - 10, my), r * 0.98, r * 0.95, 0, 0, TAU);
                    ctx.fill();
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.save();
                    ctx.translate(p.x, Math.min(H - 10, my));
                    ctx.scale(r * 1.5, r * 1.4);
                    ctx.globalAlpha = a * 0.6;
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
                ctx.fillStyle = 'rgba(255,232,190,0.85)';
                ctx.beginPath();
                let any = false;
                for (let i = 0; i < bullets.length && i < 60; i++) {
                    const b = bullets[i];
                    if (!b || b.dead) continue;
                    const gap = FLOOR - b.y;
                    if (gap < 0 || gap > 300 || b.x < x0 || b.x > x1) continue;
                    const my = FLOOR + gap;
                    ctx.moveTo(b.x + 5, my);
                    ctx.ellipse(b.x, my, 5, 7, 0, 0, TAU);
                    any = true;
                }
                if (any) ctx.fill();
                ctx.globalAlpha = 1;
            }


            trackFeet(c, game, t);
            const R = c.ripples;
            ctx.strokeStyle = 'rgba(210,225,255,0.5)';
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
            const AMB = tier === 2 ? 6 : 16;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let q = 0; q < AMB; q++) {
                const per = 2.2 + hash(q * 31) * 2.4;
                const u = t / per + hash(q * 7);
                const cyc = Math.floor(u),
                    age = (u - cyc) * per;
                const x = 320 + hash(cyc * 131 + q * 17) * (W - 640);
                if (x < x0 - 60 || x > x1 + 60) continue;
                const y = FLOOR + 14 + hash(cyc * 71 + q) ** 1.5 * 270;
                const rad = 3 + age * 18 * (0.6 + (y - FLOOR) / 300);
                ctx.moveTo(x + rad, y);
                ctx.ellipse(x, y, rad, rad * 0.16, 0, 0, TAU);
            }
            ctx.globalAlpha = 0.22;
            ctx.stroke();
            ctx.globalAlpha = 1;


            if (tier < 2) {
                for (let q = 0; q < FLOATS.length; q += 6) {
                    const span = W - 600;
                    const x = 300 + fract((FLOATS[q] - 300) / span + t * FLOATS[q + 2] / span + FLOATS[q + 3]) * span;
                    if (x < x0 - 10 || x > x1 + 10) continue;
                    const y = FLOATS[q + 1] + Math.sin(t * 0.8 + q) * 1.5;
                    ctx.fillStyle = FLOATS[q + 5];
                    ctx.globalAlpha = 0.75;
                    ctx.beginPath();
                    ctx.ellipse(x, y, FLOATS[q + 4], FLOATS[q + 4] * 0.35, Math.sin(t * 0.3 + q) * 0.4, 0, TAU);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }
            ctx.restore();

            ctx.fillStyle = 'rgba(200,210,255,0.22)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        ctx.fillStyle = PAL.lip;
        ctx.globalAlpha = 0.45;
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
        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (L.c !== GOLD) continue;
            if (!inCull(game, L.x - 120, L.y - 120, 240, 240)) continue;
            ctx.save();
            ctx.translate(L.x, L.y);
            ctx.scale(70, 70);
            ctx.globalAlpha = 0.45 + 0.05 * Math.sin(t * 2 + L.x);
            ctx.fillStyle = colGlow(ctx, c, L.c);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        if (tierOf(game) < 2) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(0, 0, W, H);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
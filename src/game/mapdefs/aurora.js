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

let _seed = 0xA0B0EA | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#7dffc4',
    slab: '#2c3444',
    slabShade: '#10141d',
    sky: '#0a0d1b',
    ice: '#0b1624',
    iceDeep: '#040810',
    lip: 'rgba(225,240,255,0.6)',
    edge: 'rgba(140,255,210,0.10)',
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
}, 'ice');
pair({
    x: 140,
    y: 2020,
    w: 160,
    h: 480
}, 'shore');
pair({
    x: 300,
    y: 1840,
    w: 420,
    h: 360
}, 'pier');
pair({
    x: 820,
    y: 2020,
    w: 280,
    h: 180
}, 'crates');
pair({
    x: 780,
    y: 1660,
    w: 260,
    h: 24
}, 'rack');
pair({
    x: 360,
    y: 1480,
    w: 240,
    h: 30
}, 'loft');
pair({
    x: 1080,
    y: 1480,
    w: 260,
    h: 24
}, 'rack');
pair({
    x: 600,
    y: 1300,
    w: 240,
    h: 30
}, 'lookout');
single({
    x: 1760,
    y: 2020,
    w: 880,
    h: 180
}, 'hull');
single({
    x: 2100,
    y: 1840,
    w: 200,
    h: 24
}, 'shelter');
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
const BOAT = new Set(['hull', 'shelter', 'yard', 'nest']);






const SPR = {
    side: {
        r: [-200, 700, 1190.9, 1500]
    },
    boat: {
        r: [1662.5, 1391.4, 1075, 814.6]
    },
    rack: {
        r: [740, 1469.7, 640, 736.1]
    },
    pier: {
        r: [295.3, 1810.4, 428.1, 395.5],
        at: [300, 1840]
    },
    crates: {
        r: [800, 1998.7, 320, 207.3],
        at: [820, 2020]
    },
    shore: {
        r: [62.5, 1532.4, 265.8, 968.6],
        at: [140, 2020]
    },
    loft: {
        r: [353.4, 1420, 252.9, 155.9],
        at: [360, 1480]
    },
    lookout: {
        r: [593.4, 1163.3, 254.3, 1042.4],
        at: [600, 1300]
    },
};
const IMGS = {};
for (const k of ['plate', 'refl', 'bloom', 'sky', 'cracks', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/aurora-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const SPRITE_KIND = {
    shore: 'shore',
    pier: 'pier',
    crates: 'crates',
    loft: 'loft',
    lookout: 'lookout'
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
const PLATE_H = PLATE_W * 1682 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;

const LH_X = PLATE_X + 0.5651 * PLATE_W,
    LH_Y = PLATE_Y + 0.7979 * PLATE_H;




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
const WARM = [255, 186, 104],
    GOLD = [255, 204, 128],
    CANDLE = [255, 172, 92];
lightPair(370, 1605, 250, CANDLE, 0.5, 0);
lightPair(550, 1605, 250, CANDLE, 0.5, 1);
lightPair(-25, 1736, 250, CANDLE, 0.45, 2);
lightPair(645, 1945, 280, GOLD, 0.65);
lightPair(100, 1590, 320, GOLD, 0.7);
lightPair(780, 1218, 300, GOLD, 0.7);
light(MID, 1411, 360, GOLD, 0.75);
light(MID, 1905, 320, GOLD, 0.7);

const FAR = [];
for (let q = 0; q < 14; q++) FAR.push(250 + q * 150 + (q > 6 ? 700 : 0));


const DRIFTS = [];
for (let q = 0; q < 7; q++) {
    const x = rr(420, 1650),
        y = rr(2240, 2440),
        hl = rr(120, 320),
        hd = rr(8, 22);
    DRIFTS.push([x, y, hl, hd], [W - x, y, hl, hd]);
}

const GLINTS = [];
for (let q = 0; q < 60; q++) GLINTS.push(rr(320, W - 320), FLOOR + 6 + rr(0, 1) ** 1.6 * 280, rnd(), rr(2.5, 6));

const FLAKES = [];
for (let q = 0; q < 180; q++) FLAKES.push(rr(0, W + 800), rr(0, H + 200), rr(38, 95), rr(8, 26), rnd() * TAU, q % 3 === 0 ? rr(2.6, 4) : rr(1.1, 2.2));


const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

function cache(map) {
    return once(map, () => ({
        puffs: [],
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
const POWDER = [225, 240, 255];

function iceGrad(ctx, c) {
    return grad(ctx, c, 'ice', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#14263a');
        lg.addColorStop(0.3, PAL.ice);
        lg.addColorStop(1, PAL.iceDeep);
        return lg;
    });
}


function depthFade(ctx, c) {
    return grad(ctx, c, 'dfade', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, 'rgba(3,7,14,0)');
        lg.addColorStop(0.6, 'rgba(3,7,14,0.3)');
        lg.addColorStop(1, 'rgba(3,7,14,0.62)');
        return lg;
    });
}

function beamGrad(ctx, c) {
    return grad(ctx, c, 'beam', (g) => {
        const lg = g.createLinearGradient(0, 0, 1, 0);
        lg.addColorStop(0, 'rgba(255,240,200,0.55)');
        lg.addColorStop(0.25, 'rgba(255,236,190,0.2)');
        lg.addColorStop(1, 'rgba(255,236,190,0)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1650, 800, MID, 1650, 3200);
        rg.addColorStop(0, 'rgba(1,3,10,0)');
        rg.addColorStop(1, 'rgba(1,3,10,0.45)');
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

function aurora(t, u) {
    return 0.5 + 0.28 * Math.sin(t * 0.42 + u * 9.5 + Math.sin(t * 0.11 + u * 3) * 2.2) +
        0.22 * Math.sin(t * 0.9 - u * 23 + Math.sin(t * 0.23) * 1.5);
}
const AUR_STRIPS = [14, 8, 1];
const AUR_TOP = 0.62;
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

function drawBoat(ctx) {
    const im = img('boat');
    if (!im) return false;
    const [x, y, w, h] = SPR.boat.r;
    ctx.drawImage(im, x, y, w, h);
    return true;
}




const MIR_S = 0.5,
    MIR_H = 300;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['side', 'boat', 'rack', 'pier', 'crates', 'shore', 'lookout'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');

        g.setTransform(MIR_S, 0, 0, -MIR_S, 0, FLOOR * MIR_S);
        drawPair(g, 'side');
        drawPair(g, 'rack');
        drawBoat(g);
        for (let i = 0; i < SLABS.length; i++) {
            const P = PLACE[i];
            if (!P || P.y + P.h < FLOOR - 4 || KIND[i] === 'loft') continue;
            const im = img(P.k);
            if (P.k === 'shore') {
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



function crackSrc(c, im) {
    if (c.crCv) return c.crCv;
    try {
        const cv = document.createElement('canvas');
        cv.width = im.naturalWidth;
        cv.height = im.naturalHeight;
        cv.getContext('2d').drawImage(im, 0, 0);
        c.crCv = cv;
    } catch (e) {
        c.crCv = im;
    }
    return c.crCv;
}



function trackFeet(c, game, t) {
    const players = game && game.players;
    if (!players) return;
    const P = c.puffs;
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        const f = c.feet[i] || (c.feet[i] = {
            x: 0,
            y: 0,
            down: true,
            last: -9
        });
        if (!p || p.dead || p.hidden) {
            f.down = true;
            continue;
        }
        const r = p.radius || 54;
        const foot = p.y + r;
        const down = typeof p.grounded === 'boolean' ? p.grounded : Math.abs(foot - FLOOR) < 6;
        if (down && !f.down) {
            P.push(p.x, foot, t, 1);
            f.last = t;
        } else if (down && Math.abs(p.x - f.x) > 1.2 && t - f.last > 0.22 && foot > FLOOR - 4) {
            P.push(p.x, foot, t, 0.4);
            f.last = t;
        }
        f.down = down;
        f.x = p.x;
        f.y = p.y;
    }
    let k = 0;
    while (k < P.length && t - P[k + 2] > 1.4) k += 4;
    if (k) P.splice(0, k);
    if (P.length > 160) P.splice(0, P.length - 160);
}


export default {
    name: N_('AURORA'),
    images: Object.values(IMGS),
    music: 'aurora',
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

        const plate = img('plate');
        ctx.fillStyle = PAL.sky;
        if (plate) {
            const yb = Y0 + PLATE_H - 40;
            ctx.fillRect(-500, yb, W + 1000, H + 300 - yb);
            ctx.fillRect(-500, -400, W + 1000, Y0 + 402);
            ctx.drawImage(plate, X0, Y0, PLATE_W, PLATE_H);
            const bloom = img('bloom');
            if (bloom) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.3 + 0.04 * Math.sin(t * 0.7);
                ctx.drawImage(bloom, X0, Y0, PLATE_W, PLATE_H);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        } else {
            ctx.fillRect(-500, -400, W + 1000, H + 800);
        }



        const sky = img('sky');
        if (sky) {
            const N = AUR_STRIPS[tier];
            const sw = sky.naturalWidth / N,
                ww = PLATE_W / N;
            ctx.globalCompositeOperation = 'lighter';
            for (let q = 0; q < N; q++) {
                const x = X0 + q * ww;
                if (!inCull(game, x - 20, Y0, ww + 40, PLATE_H * AUR_TOP)) continue;
                const u = (q + 0.5) / N;
                ctx.globalAlpha = N === 1 ? 0.35 : Math.max(0, 0.62 * aurora(t, u));
                const sway = N === 1 ? 0 : Math.sin(t * 0.5 + u * 11) * 14;
                ctx.drawImage(sky, q * sw, 0, sw, sky.naturalHeight * AUR_TOP, x, Y0 + sway, ww + 0.8, PLATE_H * AUR_TOP);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        if (tier < 2) {
            const per = 9,
                cyc = Math.floor(t / per),
                age = t - cyc * per;
            if (age < 0.9 && hash(cyc * 37) < 0.6) {
                const sx = PLATE_X + 600 + hash(cyc * 11) * 3800 + px,
                    sy = 40 + hash(cyc * 17) * 500 + py;
                const k = age / 0.9,
                    dir = hash(cyc * 23) < 0.5 ? -1 : 1;
                const hx = sx + dir * k * 520,
                    hy = sy + k * 190;
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = Math.sin(Math.PI * k) * 0.85;
                ctx.strokeStyle = 'rgba(235,250,255,0.9)';
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.moveTo(hx - dir * 150, hy - 55);
                ctx.lineTo(hx, hy);
                ctx.stroke();
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }



        {
            const lx = LH_X + px,
                ly = LH_Y + py;
            if (inCull(game, lx - 1400, ly - 300, 2800, 600)) {
                const a = t * 0.7;
                const face = Math.cos(a),
                    side = Math.sin(a);
                ctx.globalCompositeOperation = 'lighter';
                if (tier < 2) {
                    const len = 1300 * Math.abs(side) + 60;
                    ctx.save();
                    ctx.translate(lx, ly);
                    ctx.scale(side < 0 ? -len : len, 1);
                    ctx.fillStyle = beamGrad(ctx, c);
                    ctx.globalAlpha = 0.5 + 0.5 * Math.abs(side);
                    ctx.beginPath();
                    ctx.moveTo(0, -5);
                    ctx.lineTo(1, -46);
                    ctx.lineTo(1, 46);
                    ctx.lineTo(0, 5);
                    ctx.fill();
                    ctx.restore();
                }
                const flash = Math.max(0, face) ** 8;
                ctx.save();
                ctx.translate(lx, ly);
                ctx.scale(60 + flash * 260, 60 + flash * 220);
                ctx.globalAlpha = 0.5 + flash * 0.5;
                ctx.fillStyle = colGlow(ctx, c, GOLD);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }


        if (!drawPair(ctx, 'side')) {
            ctx.fillStyle = '#7a2a28';
            ctx.fillRect(300, 1420, 320, 420);
            ctx.fillRect(W - 620, 1420, 320, 420);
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
        ctx.fillStyle = iceGrad(ctx, c);
        ctx.fillRect(300 + sox, FLOOR, W - 600, H - FLOOR);


        if (!drawPair(ctx, 'rack')) {
            ctx.fillStyle = '#6b5a48';
            for (let i = 0; i < n; i++)
                if (KIND[i] === 'rack') ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
        }
        if (!drawBoat(ctx)) {
            ctx.fillStyle = '#2a2a30';
            for (let i = 0; i < n; i++)
                if (BOAT.has(KIND[i])) ctx.fillRect(SLABS[i].x, SLABS[i].y, SLABS[i].w, SLABS[i].h);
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
                ctx.fillStyle = '#5d5048';
                ctx.fillRect(SLABS[i].x + sl.ox, SLABS[i].y, SLABS[i].w, SLABS[i].h);
            }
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

            const refl = img('refl');
            if (refl) {
                ctx.globalAlpha = 0.95;
                ctx.drawImage(refl, PLATE_X + ppx, FLOOR, PLATE_W, MIR_H);
            }


            const sky = img('sky');
            if (sky) {
                const N = Math.max(1, AUR_STRIPS[tier] >> 1);
                const sw = sky.naturalWidth / N,
                    ww = PLATE_W / N;
                const sh = sky.naturalHeight * AUR_TOP;
                ctx.globalCompositeOperation = 'lighter';
                for (let q = 0; q < N; q++) {
                    const x = PLATE_X + ppx + q * ww;
                    if (x + ww < x0 || x > x1) continue;
                    const u = (q + 0.5) / N;
                    ctx.globalAlpha = N === 1 ? 0.3 : Math.max(0, 0.5 * aurora(t, u));
                    ctx.save();
                    ctx.translate(0, FLOOR + 40 + ppy);
                    ctx.scale(1, -0.36);
                    ctx.drawImage(sky, q * sw, 0, sw, sh, x, -PLATE_H * AUR_TOP - 80, ww + 0.8, PLATE_H * AUR_TOP);
                    ctx.restore();
                }
                ctx.globalCompositeOperation = 'source-over';
            }

            const mir = mirrorCanvas(c, map);
            if (mir) {
                ctx.globalAlpha = 0.72;
                ctx.drawImage(mir, 0, FLOOR, W, MIR_H);
            }
            ctx.globalAlpha = 1;

            const cr = tier < 2 ? img('cracks') : null;
            if (cr) {
                const pat = c.crPat && c.crCtx === ctx ? c.crPat : (c.crPat = ctx.createPattern(crackSrc(c, cr), 'repeat'), c.crCtx = ctx, c.crPat);
                if (pat) {
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.globalAlpha = 0.16;
                    ctx.save();
                    ctx.translate(0, FLOOR);
                    ctx.scale(1.3, 0.42);
                    ctx.fillStyle = pat;
                    ctx.fillRect(x0 / 1.3, 0, (x1 - x0) / 1.3, (H - FLOOR) / 0.42);
                    ctx.restore();
                    ctx.globalAlpha = 1;
                    ctx.globalCompositeOperation = 'source-over';
                }
            }
            ctx.fillStyle = depthFade(ctx, c);
            ctx.fillRect(x0, FLOOR, x1 - x0, H - FLOOR);

            ctx.fillStyle = colGlow(ctx, c, POWDER);
            ctx.globalAlpha = 0.5;
            for (const [x, y, hl, hd] of DRIFTS) {
                if (x + hl < x0 || x - hl > x1) continue;
                ctx.save();
                ctx.translate(x, y);
                ctx.scale(hl, hd * 1.6);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }
            ctx.globalAlpha = 1;

            ctx.globalCompositeOperation = 'lighter';

            for (const L of LIGHTS) {
                if (L.k < 0.4 || L.x < x0 - 80 || L.x > x1 + 80) continue;
                const f = L.id >= 0 ? candle(t, L.id) : 1;
                const d = FLOOR - L.y;
                const len = Math.min(H - FLOOR, 70 + d * 0.42);
                ctx.fillStyle = colGlow(ctx, c, L.c);
                ctx.globalAlpha = Math.min(1, L.k * 1.2) * f;
                ctx.save();
                ctx.translate(L.x, FLOOR);
                ctx.scale(26 + d * 0.03, len);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
                ctx.save();
                ctx.translate(L.x, FLOOR + len * 0.04);
                ctx.scale(6 + d * 0.006, len * 0.9);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
            }

            ctx.globalAlpha = 0.45;
            for (const fx of FAR) {
                const x = fx + ppx;
                if (x < x0 - 30 || x > x1 + 30) continue;
                ctx.save();
                ctx.translate(x, FLOOR);
                ctx.scale(8, 120);
                ctx.fillStyle = colGlow(ctx, c, WARM);
                ctx.fillRect(-1, 0, 2, 1);
                ctx.restore();
            }
            const flash = Math.max(0, Math.cos(t * 0.7)) ** 8;
            const lx = LH_X + ppx;
            if (lx > x0 - 60 && lx < x1 + 60) {
                ctx.globalAlpha = 0.35 + flash * 0.65;
                ctx.save();
                ctx.translate(lx, FLOOR);
                ctx.scale(14 + flash * 30, 170 + flash * 80);
                ctx.fillStyle = colGlow(ctx, c, GOLD);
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
                    const my = Math.min(H - 10, FLOOR + gap + r);
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    const a = 0.62 * (1 - gap / 600);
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
                ctx.fillStyle = 'rgba(255,236,200,0.9)';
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


            if (tier < 2) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = 'rgba(220,255,245,1)';
                ctx.beginPath();
                for (let q = 0; q < GLINTS.length; q += 4) {
                    const x = GLINTS[q];
                    if (x < x0 || x > x1) continue;
                    const k = fract(t / GLINTS[q + 3] + GLINTS[q + 2]);
                    if (k > 0.14) continue;
                    const y = GLINTS[q + 1];
                    const s = Math.sin(Math.PI * k / 0.14) * (1.2 + (y - FLOOR) / 140);
                    ctx.moveTo(x - s * 3, y);
                    ctx.lineTo(x, y - s * 0.7);
                    ctx.lineTo(x + s * 3, y);
                    ctx.lineTo(x, y + s * 0.7);
                    ctx.moveTo(x - s * 0.5, y - s * 2.2);
                    ctx.lineTo(x + s * 0.5, y);
                    ctx.lineTo(x - s * 0.5, y + s * 2.2);
                }
                ctx.globalAlpha = 0.8;
                ctx.fill();
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
            ctx.restore();

            ctx.fillStyle = 'rgba(170,255,220,0.2)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        if (tier < 2 && v.y1 > FLOOR - 60) {
            ctx.globalCompositeOperation = 'lighter';
            for (let q = 0; q < 5; q++) {
                const per = 5 + hash(q * 13) * 4;
                const u = t / per + hash(q * 5);
                const cyc = Math.floor(u),
                    k = u - cyc;
                const dir = hash(cyc * 29 + q) < 0.5 ? -1 : 1;
                const cx = dir > 0 ? -300 + k * (W + 600) : W + 300 - k * (W + 600);
                const y = FLOOR - 8 - hash(cyc * 7 + q) * 26;
                const len = 260 + hash(cyc * 3 + q) * 300;
                if (cx + len < v.x0 || cx - len > v.x1) continue;
                ctx.save();
                ctx.translate(cx, y);
                ctx.scale(len, 16);
                ctx.globalAlpha = 0.16 * Math.sin(Math.PI * k);
                ctx.fillStyle = colGlow(ctx, c, POWDER);
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        trackFeet(c, game, t);
        const P = c.puffs;
        if (P.length) {
            ctx.fillStyle = 'rgba(235,244,255,1)';
            for (let q = 0; q < P.length; q += 4) {
                const age = t - P[q + 2];
                if (age < 0 || age > 1.4) continue;
                const big = P[q + 3],
                    k = age / 1.4;
                const bits = big > 0.5 ? 9 : 4;
                ctx.globalAlpha = (1 - k) * (1 - k) * 0.8 * big + 0.1 * (1 - k);
                ctx.beginPath();
                for (let b = 0; b < bits; b++) {
                    const hb = hash(P[q] * 7 + P[q + 2] * 131 + b * 17);
                    const ang = Math.PI * (0.08 + 0.84 * hb);
                    const sp = (90 + 160 * hash(b * 31 + P[q + 2] * 7)) * (big > 0.5 ? 1 : 0.55);
                    const x = P[q] + Math.cos(ang) * sp * age * (b % 2 ? 1 : -1);
                    const y = P[q + 1] - Math.sin(ang) * sp * age + 260 * age * age;
                    if (y > P[q + 1] + 2) continue;
                    const s = (2.6 + hb * 2.4) * (1 - k * 0.5);
                    ctx.moveTo(x + s, y);
                    ctx.arc(x, y, s, 0, TAU);
                }
                ctx.fill();

                ctx.globalAlpha = (1 - k) * 0.28 * big;
                ctx.beginPath();
                ctx.ellipse(P[q], P[q + 1] - 8 - age * 12, 30 + age * 70 * big, 10 + age * 14, 0, 0, TAU);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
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
        const tier = tierOf(game);
        ctx.globalCompositeOperation = 'lighter';
        for (const L of LIGHTS) {
            if (L.c !== GOLD) continue;
            if (!inCull(game, L.x - 120, L.y - 120, 240, 240)) continue;
            ctx.save();
            ctx.translate(L.x, L.y);
            ctx.scale(66, 66);
            ctx.globalAlpha = 0.42 + 0.05 * Math.sin(t * 2 + L.x);
            ctx.fillStyle = colGlow(ctx, c, L.c);
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        const NF = tier === 0 ? FLAKES.length / 6 : tier === 1 ? FLAKES.length / 12 : 0;
        if (NF) {
            const v = viewOf(game);
            const SW = W + 800,
                SH = H + 200;
            for (let pass = 0; pass < 2; pass++) {
                ctx.fillStyle = pass ? 'rgba(240,248,255,0.85)' : 'rgba(220,235,255,0.45)';
                ctx.beginPath();
                for (let q = 0; q < NF * 6; q += 6) {
                    const big = FLAKES[q + 5] > 2.5;
                    if (big !== (pass === 1)) continue;
                    const sp = FLAKES[q + 2] * (big ? 1.4 : 1);
                    const x = ((FLAKES[q] + t * (big ? 34 : 22) + Math.sin(t * 0.9 + FLAKES[q + 4]) * FLAKES[q + 3]) % SW + SW) % SW - 400;
                    const y = (FLAKES[q + 1] + t * sp) % SH - 100;
                    if (x < v.x0 - 8 || x > v.x1 + 8 || y < v.y0 - 8 || y > v.y1 + 8) continue;
                    const s = FLAKES[q + 5];
                    ctx.moveTo(x + s, y);
                    ctx.arc(x, y, s, 0, TAU);
                }
                ctx.fill();
            }
        }

        if (tier < 2) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(0, 0, W, H);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
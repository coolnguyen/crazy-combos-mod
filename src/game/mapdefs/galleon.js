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

let _seed = 0x6A11E0 | 0;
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

const PAL = {
    accent: '#ffc35a',
    slab: '#5a3b22',
    slabShade: '#24160c',
    sky: '#8cc4ee',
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




const HX = 1080,
    HW = 520,
    BX = HX + 150,
    BW = 220;
single({
    x: 0,
    y: FLOOR,
    w: W,
    h: H - FLOOR
}, 'hold');
pair({
    x: 0,
    y: BERTH,
    w: HX,
    h: FT
}, 'deck');
single({
    x: HX + HW,
    y: BERTH,
    w: W - 2 * (HX + HW),
    h: FT
}, 'deck');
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
}, 'barrel');
pair({
    x: 0,
    y: GUN,
    w: 1840,
    h: FT
}, 'deck');
single({
    x: 2020,
    y: BERTH - 180,
    w: 360,
    h: 180
}, 'capstan');
pair({
    x: 420,
    y: GUN - 90,
    w: 140,
    h: 90
}, 'cannon');
pair({
    x: 0,
    y: TOP,
    w: HX,
    h: FT
}, 'deck');
single({
    x: HX + HW,
    y: TOP,
    w: W - 2 * (HX + HW),
    h: FT
}, 'deck');
pair({
    x: BX,
    y: GUN - 180,
    w: BW,
    h: 180
}, 'companion');
pair({
    x: 0,
    y: QD,
    w: 640,
    h: FT
}, 'qdeck');
pair({
    x: 720,
    y: TOP - 180,
    w: 180,
    h: 30
}, 'step');
pair({
    x: 180,
    y: NEST,
    w: 220,
    h: 26
}, 'top');
single({
    x: 1760,
    y: TOP - 180,
    w: 880,
    h: 24
}, 'yard');
single({
    x: 2000,
    y: QD,
    w: 400,
    h: 28
}, 'top');

const SPAWN_X = 820;





const R = {
    hull: [0, 740, 2200, 1471.9],
    main: [1638.8, -148.1, 1121.9, 1268.1],
    mizzen: [-17, -60.1, 549, 821.1],
    cannon: [420, 1390, 140, 90],
    lantern: [-22, 0, 44, 108.5],
    step: [720, 940, 180, 42],
    cabin: [0, 800, 640, 320],
    magazine: [0, 1880, 600, 320],
    crates: [1230, 2020, 220, 180],
    hearth: [2020, 1660, 360, 180],
    chest: [1230, 1300, 220, 180],
    keg: [640, 2110, 120, 90],
};
const DECK_TILE = 360;

const HZ_K = 0.4628,
    SEA_ASPECT = 2.3571;
const SKY_TOP = 'rgb(110,174,218)',
    SEA_DEEP = 'rgb(14,85,120)';
const HZ = 990;
const SEA_W = 5800,
    SEA_H = SEA_W / SEA_ASPECT;

const IMGS = {};
for (const k of ['sea', 'deck', ...Object.keys(R)]) IMGS[k] = `assets/maps/galleon-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}

const PROP = {
    crates: 'crates',
    barrel: 'keg',
    capstan: 'hearth',
    cannon: 'cannon',
    companion: 'chest',
    step: 'step'
};
const FLIP_LEFT = {
    cannon: true
};


const GUNPORTS = [
    [455, 1316, 84, 92],
    [871, 1318, 93, 91],
    [1682, 1316, 91, 92],
    [2085, 1316, 84, 92]
];
const PORTHOLES = [
    [268, 1618, 52, 55],
    [980, 1618, 53, 55],
    [1725, 1618, 53, 55],
    [2101, 1618, 25, 53]
];
const STERN = [
    [103, 928],
    [266, 928],
    [430, 928],
    [592, 928]
];


const LANTERNS = [
    [320, 800],
    [330, 1160],
    [800, 1160],
    [1700, 1160],
    [1990, 1160],
    [420, 1520],
    [880, 1520],
    [1340, 1520],
    [300, 1880],
    [860, 1880],
    [1760, 1880],
    [2060, 1880],
];
const LAMPS = [];
for (const [x, y] of LANTERNS) {
    LAMPS.push([x, y]);
    LAMPS.push([W - x, y]);
}
const ROPE = 34;
const FIRES = [
    [2110, 1785],
    [2290, 1785]
];


const ROOMS = [{
        k: 'cabin',
        x: 0,
        y: 800,
        w: 640,
        h: 320,
        flip: false
    },
    {
        k: 'cabin',
        x: W - 640,
        y: 800,
        w: 640,
        h: 320,
        flip: true
    },
    {
        k: 'magazine',
        x: 0,
        y: 1880,
        w: 600,
        h: 320,
        flip: false
    },
    {
        k: 'magazine',
        x: W - 600,
        y: 1880,
        w: 600,
        h: 320,
        flip: true
    },
];


const SHAFTS = [
    [HX, HX + HW],
    [W - HX - HW, W - HX]
];
const SH_Y0 = TOP + 20,
    SH_Y1 = GUN;


const DUST = [];
for (let q = 0; q < 70; q++) DUST.push(rnd(), rnd(), rr(-0.02, 0.02), rr(1.4, 3.2), rnd() * TAU, q & 1);




const BG = {};

function cache(map) {
    return once(map, () => ({
        lbAt: -1,
        wa: [1, 1, 1, 1],
        waT: -1
    }));
}
const tierOf = (game) => (game && game.q && game.q.tier) || 0;
const timeOf = (game) => (game && game.time && game.time.elapsed) || 0;


function rollOf(t) {
    return 0.038 * Math.sin(t * TAU / 9.5) + 0.011 * Math.sin(t * TAU / 3.7 + 1.3);
}


function lampAngle(t, k) {
    return -rollOf(t - 0.35) * 1.3 + 0.035 * Math.sin(t * 1.9 + k * 1.37);
}

function flicker(t, k) {
    return 0.88 + 0.07 * Math.sin(t * 7.1 + k * 1.9) + 0.05 * Math.sin(t * 12.7 + k * 3.1);
}

const slantOf = (t) => 0.3 + rollOf(t) * 3.2;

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







const LB_S = 1 / 8,
    LB_Y = 760,
    LB_H = 1840;
const LW = Math.ceil(W * LB_S),
    LH = Math.ceil(LB_H * LB_S);
const AMB = 'rgb(50,42,40)';
const AMB_L = 0.19;

function mkCanvas(w, h) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
}

function buildBase(c) {
    const cv = mkCanvas(LW, LH);
    const g = cv.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, LW, LH);
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);

    g.fillStyle = AMB;
    g.fillRect(0, TOP + 44, W, H + 100 - TOP);
    g.fillRect(0, QD + FT, 640, TOP + 44 - QD - FT);
    g.fillRect(W - 640, QD + FT, 640, TOP + 44 - QD - FT);

    const lg = g.createLinearGradient(0, TOP + 6, 0, TOP + 46);
    lg.addColorStop(0, '#fff');
    lg.addColorStop(1, AMB);
    g.fillStyle = lg;
    g.fillRect(640, TOP + 6, W - 1280, 40);


    const day = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    day.addColorStop(0, 'rgba(235,240,245,0.85)');
    day.addColorStop(0.35, 'rgba(190,195,200,0.4)');
    day.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'lighter';
    const both = (list, fn) => {
        for (const p of list) {
            fn(p[0], p[1], p[2], p[3]);
            fn(W - p[0] - p[2], p[1], p[2], p[3]);
        }
    };
    both(GUNPORTS, (x, y, w, h) => {
        blob(g, day, x + w / 2, y + h / 2, 230, 0.9);
        blob(g, day, x + w / 2 + 40, GUN - 4, 210, 0.16);
    });
    both(PORTHOLES, (x, y, w, h) => {
        blob(g, day, x + w / 2, y + h / 2, 130);
        blob(g, day, x + w / 2 + 30, BERTH - 4, 150, 0.16);
    });
    for (const [x, y] of STERN) {
        blob(g, day, x, y, 210, 1.1);
        blob(g, day, W - x, y, 210, 1.1);
    }
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#fff';
    both(GUNPORTS, (x, y, w, h) => g.fillRect(x, y, w, h));
    both(PORTHOLES, (x, y, w, h) => g.fillRect(x, y, w, h));
    c.base = cv;
}

function lightBuffer(c, t, tier) {
    if (c.lbFail || typeof document === 'undefined') return null;
    if (!c.lb) {
        try {
            buildBase(c);
            c.lb = mkCanvas(LW, LH);
            c.lbg = c.lb.getContext('2d');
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
    g.drawImage(c.base, 0, 0);
    g.setTransform(LB_S, 0, 0, LB_S, 0, -LB_Y * LB_S);
    g.globalCompositeOperation = 'lighter';


    const sl = slantOf(t),
        dy = SH_Y1 - SH_Y0;
    for (const [a, b] of SHAFTS) {
        for (let k = 0; k < 3; k++) {
            const inset = (k - 1) * 46;
            g.fillStyle = k === 0 ? 'rgba(150,130,100,0.5)' : k === 1 ? 'rgba(170,150,120,0.55)' : 'rgba(170,155,130,0.5)';
            g.beginPath();
            g.moveTo(a + inset, SH_Y0);
            g.lineTo(b - inset, SH_Y0);
            g.lineTo(b - inset + sl * dy, SH_Y1);
            g.lineTo(a + inset + sl * dy, SH_Y1);
            g.closePath();
            g.fill();
        }
        g.globalAlpha = 0.9;
        blob(g, unitGlow(g, c, 'pool', [
                [0, 'rgba(255,235,200,0.8)'],
                [0.5, 'rgba(200,170,120,0.35)'],
                [1, 'rgba(0,0,0,0)']
            ]),
            (a + b) / 2 + sl * dy, SH_Y1 - 10, 380, 0.3);
        g.globalAlpha = 1;
    }

    const lamp = unitGlow(g, c, 'lamp', [
        [0, 'rgba(255,200,130,0.95)'],
        [0.18, 'rgba(235,160,90,0.7)'],
        [0.5, 'rgba(150,90,45,0.32)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    for (let k = 0; k < LAMPS.length; k++) {
        const [hx, hy] = LAMPS[k];
        const an = lampAngle(t, k);
        const L = ROPE + 62;
        g.globalAlpha = flicker(t, k);
        blob(g, lamp, hx + Math.sin(an) * L, hy + Math.cos(an) * L, 400);
    }

    const fire = unitGlow(g, c, 'fire', [
        [0, 'rgba(255,170,80,1)'],
        [0.3, 'rgba(220,110,40,0.55)'],
        [1, 'rgba(0,0,0,0)']
    ]);
    for (let k = 0; k < FIRES.length; k++) {
        g.globalAlpha = flicker(t * 1.6, k + 40);
        blob(g, fire, FIRES[k][0], FIRES[k][1], 430, 0.85);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return c.lb;
}

function lightAt(x, y, t) {
    if (y < TOP + 20 && !((x < 640 || x > W - 640) && y > QD + FT)) return 1;
    let l = AMB_L;
    for (let k = 0; k < LAMPS.length; k++) {
        const [hx, hy] = LAMPS[k];
        const dx = x - hx,
            dy = y - hy - 90;
        if (dx > 420 || dx < -420 || dy > 420 || dy < -420) continue;
        const d = Math.sqrt(dx * dx + dy * dy) / 420;
        if (d < 1) l += 0.75 * (1 - d) * (1 - d);
    }
    if (y > SH_Y0 && y < SH_Y1) {
        const sh = slantOf(t) * (y - SH_Y0);
        for (const [a, b] of SHAFTS)
            if (x > a + sh && x < b + sh) {
                l += 0.7;
                break;
            }
    }
    for (const [fx, fy] of FIRES) {
        const d = Math.hypot(x - fx, y - fy) / 430;
        if (d < 1) l += 0.6 * (1 - d) * (1 - d);
    }
    return l > 1 ? 1 : l;
}



function eyes(game) {
    const players = game && game.players;
    if (!players) return null;
    const net = game.online && game.net && game.net.playing ? game.net : null;
    if (net && typeof net.slot === 'number') return [players[net.slot | 0]];
    return players;
}

function inside(p, r) {
    return p && !p.dead && p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h + 4;
}


export default {
    name: N_('THE GALLEON'),
    images: Object.values(IMGS),
    music: 'galleon',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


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




    drawBack(ctx, game) {
        const t = timeOf(game);
        const th = rollOf(t);
        ctx.save();
        ctx.translate(MID, HZ);
        ctx.rotate(th);
        ctx.fillStyle = SKY_TOP;
        ctx.fillRect(-3400, -2400, 6800, 2400);
        ctx.fillStyle = SEA_DEEP;
        ctx.fillRect(-3400, -2, 6800, 2400);
        const sea = img('sea');
        if (sea) ctx.drawImage(sea, -SEA_W / 2, -HZ_K * SEA_H, SEA_W, SEA_H);
        else {
            ctx.fillStyle = 'rgb(60,140,180)';
            ctx.fillRect(-3400, 0, 6800, 600);
        }
        ctx.restore();


        const miz = img('mizzen'),
            main = img('main');
        if (miz) {
            const [x, y, w, h] = R.mizzen;
            if (inCull(game, x, y, w, h)) ctx.drawImage(miz, x, y, w, h);
            if (inCull(game, W - x - w, y, w, h)) blit(ctx, miz, W - x - w, y, w, h, true);
        }
        if (main) ctx.drawImage(main, R.main[0], R.main[1], R.main[2], R.main[3]);


        const hull = img('hull');
        const [hx, hy, hw, hh] = R.hull;
        if (hull) {
            if (inCull(game, hx, hy, hw, hh)) ctx.drawImage(hull, hx, hy, hw, hh);
            if (inCull(game, W - hx - hw, hy, hw, hh)) blit(ctx, hull, W - hx - hw, hy, hw, hh, true);
        } else {
            ctx.fillStyle = '#5b3c22';
            ctx.fillRect(0, 1036, W, FLOOR - 1036);
            ctx.fillRect(0, QD, 640, TOP - QD);
            ctx.fillRect(W - 640, QD, 640, TOP - QD);
        }

        ctx.fillStyle = '#20150c';
        ctx.fillRect(-900, 760, 900, H + 400 - 760);
        ctx.fillRect(W, 760, 900, H + 400 - 760);

        if (inCull(game, MID - 40, TOP, 80, FLOOR - TOP)) {
            ctx.fillStyle = grad(ctx, BG, 'mast', (g) => {
                const lg = g.createLinearGradient(MID - 36, 0, MID + 36, 0);
                lg.addColorStop(0, '#2e1d10');
                lg.addColorStop(0.35, '#6a4527');
                lg.addColorStop(0.6, '#55371f');
                lg.addColorStop(1, '#24170c');
                return lg;
            });
            ctx.fillRect(MID - 36, TOP, 72, FLOOR - TOP);
            ctx.fillStyle = '#2a2a2e';
            for (const y of [1240, 1600, 1960]) ctx.fillRect(MID - 39, y, 78, 16);
        }
    },





    drawSlabs(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const slabs = map.slabs;
        const n = Math.min(SLABS.length, slabs.length);
        const deck = img('deck');


        const hold = slabs[0];
        const hoy = (hold && hold.oy) || 0;
        if (inCull(game, -400, FLOOR + hoy, W + 800, 400)) {
            ctx.fillStyle = '#251c14';
            ctx.fillRect(-900, FLOOR + hoy, W + 1800, 500);
            const hull = img('hull');
            if (hull && tier < 2) {
                const sy = 1960 - R.hull[1];
                ctx.save();
                ctx.globalAlpha = 0.45;
                ctx.translate(0, 2 * (FLOOR + hoy));
                ctx.scale(1, -1);
                ctx.drawImage(hull, 0, sy, 2200, 240, 0, 1960 + hoy, 2200, 240);
                ctx.translate(W, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(hull, 0, sy, 2200, 240, 0, 1960 + hoy, 2200, 240);
                ctx.restore();
                ctx.globalAlpha = 1;
            }
            ctx.fillStyle = grad(ctx, c, 'bilge', (g) => {
                const lg = g.createLinearGradient(0, FLOOR, 0, FLOOR + 300);
                lg.addColorStop(0, 'rgba(14,20,18,0)');
                lg.addColorStop(0.5, 'rgba(14,20,18,0.5)');
                lg.addColorStop(1, 'rgba(10,12,10,0.95)');
                return lg;
            });
            ctx.fillRect(-900, FLOOR + hoy, W + 1800, 500);
            ctx.fillStyle = 'rgba(190,200,180,0.35)';
            ctx.fillRect(-900, FLOOR + hoy, W + 1800, 3);
        }


        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            if (k !== 'deck' && k !== 'qdeck') continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x, y, s.w, s.h + 20)) continue;
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(x, y + s.h, s.w, 8);
            ctx.fillRect(x, y + s.h, s.w, 16);
            if (deck) {
                const iw = deck.naturalWidth,
                    ih = deck.naturalHeight;

                let u = x - (((x % DECK_TILE) + DECK_TILE) % DECK_TILE);
                for (; u < x + s.w; u += DECK_TILE) {
                    const a = Math.max(u, x),
                        b = Math.min(u + DECK_TILE, x + s.w);
                    if (b <= a) continue;
                    const f0 = (a - u) / DECK_TILE,
                        f1 = (b - u) / DECK_TILE;
                    ctx.drawImage(deck, f0 * iw, 0, (f1 - f0) * iw, ih, a, y, b - a, s.h);
                }
            } else {
                ctx.fillStyle = '#6b4a2c';
                ctx.fillRect(x, y, s.w, s.h);
                ctx.fillStyle = '#a07850';
                ctx.fillRect(x, y, s.w, 6);
            }
        }

        ctx.fillStyle = '#3a2614';
        for (const side of [0, 1]) {
            const s = slabs[SIDE.indexOf(side, KIND.indexOf('qdeck'))];
            if (!s) continue;
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x, y - 50, s.w, 50)) continue;
            const x0 = side ? x + 30 : x,
                x1 = side ? x + s.w : x + s.w - 30;
            ctx.fillRect(x0, y - 44, x1 - x0, 8);
            for (let u = x0 + 10; u < x1; u += 42) ctx.fillRect(u, y - 38, 6, 38);
        }
        for (let i = 0; i < n; i++) {
            if (KIND[i] !== 'step') continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (!inCull(game, x, y, s.w, TOP - y)) continue;
            ctx.fillStyle = '#3d2815';
            ctx.fillRect(x + 30, y + 20, 14, TOP - y - 20);
            ctx.fillRect(x + s.w - 44, y + 20, 14, TOP - y - 20);
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.fillRect(x + 40, y + 20, 4, TOP - y - 20);
            ctx.fillRect(x + s.w - 34, y + 20, 4, TOP - y - 20);
        }


        if (!img('main') || !img('mizzen')) {
            ctx.fillStyle = '#7a5634';
            for (let i = 1; i < n; i++) {
                if (KIND[i] !== 'top' && KIND[i] !== 'yard') continue;
                const s = slabs[i];
                ctx.fillRect(s.x + (s.ox || 0), s.y + (s.oy || 0), s.w, s.h);
            }
        }

        for (let i = 1; i < n; i++) {
            const k = PROP[KIND[i]];
            if (!k) continue;
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            const r = R[k];
            if (!inCull(game, x, y, r[2], r[3])) continue;
            const im = img(k);
            if (im) blit(ctx, im, x, y, r[2], r[3], SIDE[i] === 1 ? !FLIP_LEFT[k] : SIDE[i] === 0 && !!FLIP_LEFT[k]);
            else {
                ctx.fillStyle = '#8a6a44';
                ctx.fillRect(x, y, s.w, s.h);
            }
        }

        if (tier === 0) {
            ctx.save();
            ctx.globalAlpha = 0.28;
            ctx.translate(0, 2 * (FLOOR + hoy));
            ctx.scale(1, -1);
            for (let i = 1; i < n; i++) {
                const k = PROP[KIND[i]];
                if (k !== 'crates' && k !== 'keg') continue;
                const s = slabs[i],
                    im = img(k);
                const x = s.x + (s.ox || 0),
                    y = s.y + (s.oy || 0);
                if (im && inCull(game, x, 2 * FLOOR - y - s.h, s.w, s.h)) blit(ctx, im, x, y, s.w, s.h, SIDE[i] === 1);
            }
            ctx.restore();
            ctx.globalAlpha = 1;
        }


        const lb = lightBuffer(c, t, tier);
        if (lb) {
            ctx.globalCompositeOperation = 'multiply';
            ctx.drawImage(lb, 0, LB_Y, W, LB_H);
            ctx.globalCompositeOperation = 'source-over';
        }


        {
            const sl = slantOf(t),
                dy = SH_Y1 - SH_Y0;
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = grad(ctx, c, 'beam', (g) => {
                const lg = g.createLinearGradient(0, SH_Y0, 0, SH_Y1);
                lg.addColorStop(0, 'rgba(255,236,196,0.2)');
                lg.addColorStop(0.6, 'rgba(255,226,180,0.08)');
                lg.addColorStop(1, 'rgba(255,220,170,0.03)');
                return lg;
            });
            for (const [a, b] of SHAFTS) {
                if (!inCull(game, a, SH_Y0, b - a + sl * dy, dy)) continue;
                for (const inset of [0, 60]) {
                    ctx.beginPath();
                    ctx.moveTo(a + inset, SH_Y0);
                    ctx.lineTo(b - inset, SH_Y0);
                    ctx.lineTo(b - inset + sl * dy, SH_Y1);
                    ctx.lineTo(a + inset + sl * dy, SH_Y1);
                    ctx.closePath();
                    ctx.fill();
                }
            }
            ctx.globalCompositeOperation = 'source-over';
        }



        ctx.fillStyle = 'rgba(255,214,160,0.22)';
        for (let i = 1; i < n; i++) {
            const k = KIND[i];
            if (k === 'top' || k === 'yard' || k === 'qdeck' || k === 'step') continue;
            const s = slabs[i];
            if (s.y <= TOP) continue;
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (inCull(game, x, y, s.w, 4)) ctx.fillRect(x + 2, y, s.w - 4, 3);
        }


        const lan = img('lantern');
        const halo = unitGlow(ctx, c, 'halo', [
            [0, 'rgba(255,214,150,0.55)'],
            [0.3, 'rgba(255,170,90,0.18)'],
            [1, 'rgba(255,150,60,0)']
        ]);
        for (let k = 0; k < LAMPS.length; k++) {
            const [hx, hy] = LAMPS[k];
            if (!inCull(game, hx - 160, hy, 320, 300)) continue;
            const an = lampAngle(t, k);
            ctx.save();
            ctx.translate(hx, hy);
            ctx.rotate(-an);
            ctx.fillStyle = '#1c130b';
            ctx.fillRect(-1.5, 0, 3, ROPE + 4);
            if (lan) ctx.drawImage(lan, R.lantern[0], ROPE, R.lantern[2], R.lantern[3]);
            else {
                ctx.fillStyle = '#ffc35a';
                ctx.fillRect(-14, ROPE + 20, 28, 50);
            }
            ctx.restore();
            if (tier < 2) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = flicker(t, k) * 0.9;
                blob(ctx, halo, hx + Math.sin(an) * (ROPE + 62), hy + Math.cos(an) * (ROPE + 62), 150);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }

            if (hy === 1880 && tier < 2 && inCull(game, hx - 40, FLOOR, 80, 220)) {
                const lx = hx + Math.sin(an) * (ROPE + 62);
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 0.5 * flicker(t, k);
                blob(ctx, halo, lx + Math.sin(t * 1.3 + k) * 6, FLOOR + 70, 46 + Math.sin(t * 2.1 + k) * 4, 2.4);
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
        }

        if (inCull(game, 2020, 1660, 360, 180)) {
            ctx.globalCompositeOperation = 'lighter';
            const fl = unitGlow(ctx, c, 'flame', [
                [0, 'rgba(255,190,90,0.6)'],
                [0.5, 'rgba(255,120,40,0.2)'],
                [1, 'rgba(255,90,20,0)']
            ]);
            for (let k = 0; k < FIRES.length; k++) {
                ctx.globalAlpha = flicker(t * 1.6, k + 40);
                blob(ctx, fl, FIRES[k][0], FIRES[k][1], 110, 0.8);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }
    },





    drawFront(ctx, game, map) {
        const t = timeOf(game);
        const c = cache(map);
        const tier = tierOf(game);
        const players = game && game.players;


        if (players && tier < 2) {
            const shade = unitGlow(ctx, c, 'shade', [
                [0, 'rgba(60,48,44,1)'],
                [0.75, 'rgba(60,48,44,0.85)'],
                [1, 'rgba(255,255,255,0)']
            ]);
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p || p.dead || p.hidden) continue;
                const r = p.radius || 54;
                if (!inCull(game, p.x - r * 2, p.y - r * 2, r * 4, r * 4)) continue;
                const l = lightAt(p.x, p.y, t);
                if (l >= 0.95) continue;
                ctx.globalCompositeOperation = 'multiply';
                ctx.globalAlpha = 0.5 * (1 - l);
                blob(ctx, shade, p.x, p.y, r * 1.3);
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1;
            }
        }


        const ND = tier === 0 ? 70 : tier === 1 ? 34 : 0;
        if (ND) {
            const sl = slantOf(t),
                dy = SH_Y1 - SH_Y0;
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(255,236,200,1)';
            ctx.globalAlpha = 0.55;
            ctx.beginPath();
            for (let q = 0; q < ND * 6; q += 6) {
                const [a, b] = SHAFTS[DUST[q + 5]];
                const v = (DUST[q + 1] + t * 0.012 + Math.sin(t * 0.3 + DUST[q + 4]) * 0.02) % 1;
                const u = DUST[q] + Math.sin(t * 0.45 + DUST[q + 4] * 3) * 0.05 + DUST[q + 2] * t % 1;
                const uu = ((u % 1) + 1) % 1;
                const y = SH_Y0 + v * dy;
                const x = a + 40 + uu * (b - a - 80) + sl * (y - SH_Y0);
                if (!inCull(game, x - 4, y - 4, 8, 8)) continue;
                const s = DUST[q + 3] * (0.5 + Math.sin(v * Math.PI));
                ctx.moveTo(x + s, y);
                ctx.arc(x, y, s, 0, TAU);
            }
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        const ey = eyes(game);
        let dt = c.waT < 0 ? 0 : t - c.waT;
        if (!(dt >= 0) || dt > 0.25) dt = 0.25;
        c.waT = t;
        for (let k = 0; k < ROOMS.length; k++) {
            const rm = ROOMS[k];
            let inRoom = false;
            if (ey)
                for (let i = 0; i < ey.length; i++)
                    if (inside(ey[i], rm)) {
                        inRoom = true;
                        break;
                    }
            const to = inRoom ? 0.3 : 1;
            c.wa[k] += (to - c.wa[k]) * Math.min(1, dt * 9);
            if (!inCull(game, rm.x, rm.y, rm.w, rm.h)) continue;
            const im = img(rm.k);
            ctx.globalAlpha = c.wa[k];
            if (im) blit(ctx, im, rm.x, rm.y, rm.w, rm.h, rm.flip);
            else {
                ctx.fillStyle = '#4a3020';
                ctx.fillRect(rm.x, rm.y, rm.w, rm.h);
            }
            if (rm.k === 'magazine') {

                ctx.fillStyle = 'rgba(22,16,12,0.55)';
                ctx.fillRect(rm.x, rm.y, rm.w, rm.h);
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha *= flicker(t, k + 60) * 0.8;
                const wx = rm.flip ? rm.x + rm.w - 165 : rm.x + 165;
                blob(ctx, unitGlow(ctx, c, 'mwin', [
                    [0, 'rgba(255,150,70,0.5)'],
                    [1, 'rgba(255,110,40,0)']
                ]), wx, rm.y + 127, 120, 0.6);
                ctx.globalCompositeOperation = 'source-over';
            }
            ctx.globalAlpha = 1;
        }

        frame(ctx, W, H, PAL.edge);
    },
};
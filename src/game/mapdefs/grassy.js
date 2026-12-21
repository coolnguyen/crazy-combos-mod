/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













































import {
    N_
} from '../../i18n.js';

const TAU = Math.PI * 2;



const P = {
    accent: '#9fe08a',
    skyTop: '#6f9fc4',
    skyMid: '#a9cadd',
    skyHaze: '#e7d6b4',
    sun: 'rgba(255,244,206,0.30)',
    sunCore: 'rgba(255,250,226,0.55)',
    cloud: 'rgba(255,255,255,0.46)',
    cloudShade: 'rgba(214,230,240,0.40)',
    hillFar: '#9db9c2',
    hillMid: '#8aa87c',
    hillNear: '#6d9160',
    meadowTop: '#6f8f5e',
    meadowLow: '#4c6a44',
    turf: '#79b45e',
    turfDeep: '#4f7a44',
    turfLight: '#9fd078',
    earthTop: '#8d6d4c',
    earthDeep: '#55402f',
    earthLip: '#4a3828',
    wallShade: 'rgba(40,26,16,0.20)',
    strata: 'rgba(58,38,22,0.09)',
    pebble: 'rgba(244,226,196,0.22)',
    sand: '#b39d77',
    sandDeep: '#8f7a5a',
    bark: '#6d4c34',
    barkHi: '#8a6445',
    barkDark: '#4c3424',
    barkLine: 'rgba(38,24,16,0.32)',
    leaf: '#5f9a4f',
    leafDark: '#457a3c',
    leafLight: '#86c066',
    crownDark: '#4e7f47',
    crown: '#63985a',
    crownLight: '#7db06c',
    rock: '#a1a89e',
    rockShade: '#7d847b',
    rockHi: '#c3c9be',
    moss: '#7fae5c',
    bladeDark: 'rgba(78,124,66,0.90)',
    bladeLight: 'rgba(166,214,118,0.85)',
    stem: 'rgba(92,138,70,0.85)',
    petalWhite: '#fbf4e4',
    petalYellow: '#ffd45e',
    petalPoppy: '#ef7076',
    petalTulip: '#e795c6',
    petalBlue: '#93b4ef',
    lily: '#5f9a55',
    lilyLip: '#7cb96a',
    reed: 'rgba(96,140,76,0.85)',
    cattail: '#8a6a44',
    glint: 'rgba(255,255,255,0.55)',
    wing: ['rgba(255,236,150,0.85)', 'rgba(255,190,210,0.85)', 'rgba(190,225,255,0.85)'],
    pollen: 'rgba(255,246,198,0.55)',
};




const GROUND_N = 11;
const BEDS = {
    3: 1,
    5: 1,
    7: 1
};
const ROCKS = [11, 12];
const TRUNKS = [13, 17];
const CROWNS = [14, 18];
const LIMBS = [15, 16, 19, 20];
const LEDGE0 = 21;
const role = (i) => (i < GROUND_N ? (BEDS[i] ? 'bed' : 'ground') :
    ROCKS.includes(i) ? 'rock' : TRUNKS.includes(i) ? 'trunk' :
    CROWNS.includes(i) ? 'crown' : LIMBS.includes(i) ? 'limb' : 'ledge');
const tierOf = (game) => (game && game.q && game.q.tier) || 0;


function rrPath(ctx, x, y, w, h, tl, tr, br, bl) {
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    ctx.arcTo(x + w, y, x + w, y + tr, tr);
    ctx.lineTo(x + w, y + h - br);
    ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
    ctx.lineTo(x + bl, y + h);
    ctx.arcTo(x, y + h, x, y + h - bl, bl);
    ctx.lineTo(x, y + tl);
    ctx.arcTo(x, y, x + tl, y, tl);
    ctx.closePath();
}

const HORIZON = 1520;


function mkRand(seed) {
    let s = seed >>> 0;
    return function() {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}
const rr = (rand, a, b) => a + (b - a) * rand();


let D = null;
const VR = {
    x0: 0,
    y0: 0,
    x1: 0,
    y1: 0
};

function viewRect(game, map) {
    const cam = game && game.camera;
    if (!cam || typeof cam.x !== 'number') {
        VR.x0 = 0;
        VR.y0 = 0;
        VR.x1 = map.world.w;
        VR.y1 = map.world.h;
        return VR;
    }
    const z = cam.zoomEff || cam.zoom || 1;
    const vw = ((game.view && game.view.w) || 1920) / (2 * z) + 220;
    const vh = ((game.view && game.view.h) || 1080) / (2 * z) + 220;
    VR.x0 = cam.x - vw;
    VR.x1 = cam.x + vw;
    VR.y0 = cam.y - vh;
    VR.y1 = cam.y + vh;
    return VR;
}

function deco(map) {
    const key = map.slabs.length + ':' + map.world.w + ':' + (map.zones ? map.zones.length : 0);
    if (D && D.key === key) return D;
    D = build(map, key);
    return D;
}

function build(map, key) {
    const rand = mkRand(0x51a55);
    const W = map.world.w,
        H = map.world.h;
    const d = {
        key,
        gctx: null,
        sky: null,
        sun: null,
        meadow: null
    };


    d.hills = [];
    const HILL = [{
            amp: 84,
            amp2: 34,
            f: 0.00085,
            f2: 0.0027,
            base: 1338,
            k: 0.06,
            fill: P.hillFar
        },
        {
            amp: 96,
            amp2: 40,
            f: 0.00110,
            f2: 0.0034,
            base: 1412,
            k: 0.11,
            fill: P.hillMid
        },
        {
            amp: 70,
            amp2: 30,
            f: 0.00150,
            f2: 0.0046,
            base: 1478,
            k: 0.18,
            fill: P.hillNear
        },
    ];
    for (let L = 0; L < HILL.length; L++) {
        const cfg = HILL[L];
        const x0 = -500,
            step = 70,
            n = Math.ceil((W + 1000) / step) + 1;
        const ys = new Float32Array(n);
        const ph = rr(rand, 0, TAU),
            ph2 = rr(rand, 0, TAU);
        for (let i = 0; i < n; i++) {
            const x = x0 + i * step;
            ys[i] = cfg.base -
                Math.sin(x * cfg.f + ph) * cfg.amp -
                Math.sin(x * cfg.f2 + ph2) * cfg.amp2;
        }
        d.hills.push({
            x0,
            step,
            ys,
            k: cfg.k,
            fill: cfg.fill
        });
    }

    {
        const x0 = -500,
            step = 60,
            n = Math.ceil((W + 1000) / step) + 1;
        const ys = new Float32Array(n);
        const ph = rr(rand, 0, TAU);
        for (let i = 0; i < n; i++) {
            const x = x0 + i * step;
            ys[i] = HORIZON - 6 - Math.sin(x * 0.0021 + ph) * 12 - Math.sin(x * 0.0063 + ph * 2) * 5;
        }
        d.meadowEdge = {
            x0,
            step,
            ys,
            k: 0.24
        };
    }


    const NC = 8;
    d.clouds = [];
    for (let i = 0; i < NC; i++) {
        const np = 4 + ((rand() * 3) | 0);
        const puffs = new Float32Array(np * 3);
        let px = 0;
        for (let p = 0; p < np; p++) {
            const r = rr(rand, 34, 74);
            puffs[p * 3] = px;
            puffs[p * 3 + 1] = rr(rand, -16, 14);
            puffs[p * 3 + 2] = r;
            px += r * rr(rand, 0.75, 1.05);
        }
        d.clouds.push({
            x: rr(rand, -400, W + 400),
            y: rr(rand, 180, 1000),
            spd: rr(rand, 5, 15),
            sc: rr(rand, 0.7, 1.35),
            puffs,
        });
    }



    d.slabs = [];
    for (let i = 0; i < map.slabs.length; i++) {
        const s = map.slabs[i];
        const ro = role(i);

        const grassy = ro === 'ground' || ro === 'ledge' || ro === 'rock';
        const stations = grassy ? Math.max(1, Math.floor(s.w / 38)) : 0;

        const tufts = new Float32Array(stations * 2 * 5);
        for (let k = 0; k < stations; k++) {
            const bx = 8 + (s.w - 16) * ((k + rr(rand, 0.15, 0.85)) / stations);
            for (let b = 0; b < 2; b++) {
                const o = (k * 2 + b) * 5;
                tufts[o] = bx + rr(rand, -7, 7);
                tufts[o + 1] = rr(rand, 11, 24) * (b ? 0.86 : 1);
                tufts[o + 2] = rr(rand, -7, 7);
                tufts[o + 3] = rr(rand, 0, TAU);
                tufts[o + 4] = b;
            }
        }

        const nf = grassy && s.w >= 150 ? Math.max(1, Math.round(s.w / 155)) : 0;
        const flowers = new Float32Array(nf * 5);
        for (let k = 0; k < nf; k++) {
            const o = k * 5;
            flowers[o] = 16 + (s.w - 32) * ((k + rr(rand, 0.2, 0.8)) / Math.max(1, nf));
            flowers[o + 1] = rr(rand, 17, 33);
            flowers[o + 2] = (rand() * 5) | 0;
            flowers[o + 3] = rr(rand, 5.2, 8.4);
            flowers[o + 4] = rr(rand, 0, TAU);
        }


        let exL = true,
            exR = true;
        if (i < GROUND_N) {
            exL = i === 0 || map.slabs[i - 1].y > s.y;
            exR = i === GROUND_N - 1 || map.slabs[i + 1].y > s.y;
        }
        const np = ro === 'ground' || ro === 'bed' ? Math.round((s.w * Math.min(s.h, 420)) / 9000) :
            ro === 'ledge' ? Math.max(1, Math.round(s.w / 70)) : 0;
        const pebbles = new Float32Array(np * 3);
        for (let k = 0; k < np; k++) {
            pebbles[k * 3] = rr(rand, 10, s.w - 10);
            pebbles[k * 3 + 1] = ro === 'ledge' ? rr(rand, 20, Math.max(21, s.h - 4)) : rr(rand, 34, Math.min(s.h, 420) - 8);
            pebbles[k * 3 + 2] = rr(rand, 2.2, 5.2);
        }
        d.slabs.push({
            tufts,
            flowers,
            ro,
            exL,
            exR,
            pebbles
        });
    }


    d.strata = new Float32Array(7 * 2);
    for (let k = 0; k < 7; k++) {
        d.strata[k * 2] = 1790 + k * 58 + rr(rand, -14, 14);
        d.strata[k * 2 + 1] = rr(rand, 5, 11);
    }


    d.bark = new Float32Array(3 * 2);
    for (let k = 0; k < 3; k++) {
        d.bark[k * 2] = 14 + k * 13 + rr(rand, -3, 3);
        d.bark[k * 2 + 1] = rr(rand, 0, TAU);
    }


    const NCL = 9;
    d.crown = new Float32Array(NCL * 3);
    for (let k = 0; k < NCL; k++) {
        const f = (k + 0.5) / NCL;
        d.crown[k * 3] = 340 * (0.04 + f * 0.92) + rr(rand, -10, 10);
        d.crown[k * 3 + 1] = -Math.sin(f * Math.PI) * 74 + rr(rand, -8, 18);
        d.crown[k * 3 + 2] = rr(rand, 46, 64) * (0.75 + Math.sin(f * Math.PI) * 0.35);
    }


    const NS = 120;
    d.speck = new Float32Array(NS * 4);
    for (let i = 0; i < NS; i++) {
        const o = i * 4;
        d.speck[o] = rr(rand, 40, W - 40);
        d.speck[o + 1] = rr(rand, HORIZON + 14, 1690);
        d.speck[o + 2] = rr(rand, 2.2, 4.6);
        d.speck[o + 3] = (rand() * 5) | 0;
    }


    const zones = (map.zones || []).filter((z) => z.type === 'water');
    let nl = 0,
        nr = 0,
        ng = 0;
    for (const z of zones) {
        nl += Math.max(1, Math.round(z.w / 115));
        nr += 10;
        ng += Math.max(3, Math.round(z.w / 58));
    }
    d.lilies = new Float32Array(nl * 5);
    d.reeds = new Float32Array(nr * 5);
    d.glints = new Float32Array(ng * 4);
    let li = 0,
        ri = 0,
        gi = 0;
    for (const z of zones) {
        const pads = Math.max(1, Math.round(z.w / 115));
        for (let k = 0; k < pads; k++) {
            const o = li * 5;
            li++;
            d.lilies[o] = z.x + 40 + (z.w - 80) * ((k + rr(rand, 0.2, 0.8)) / pads);
            d.lilies[o + 1] = z.y + rr(rand, 3, 10);
            d.lilies[o + 2] = rr(rand, 19, 31);
            d.lilies[o + 3] = rr(rand, -0.06, 0.06);
            d.lilies[o + 4] = rr(rand, 0, TAU);
        }
        for (let k = 0; k < 10; k++) {
            const o = ri * 5;
            ri++;
            const leftSide = k < 5;
            d.reeds[o] = leftSide ? z.x + rr(rand, -14, 34) : z.x + z.w + rr(rand, -34, 14);
            d.reeds[o + 1] = z.y + rr(rand, 0, 10);
            d.reeds[o + 2] = rr(rand, 54, 118);
            d.reeds[o + 3] = rr(rand, 0, TAU);
            d.reeds[o + 4] = rand() < 0.45 ? 1 : 0;
        }
        const gl = Math.max(3, Math.round(z.w / 58));
        for (let k = 0; k < gl; k++) {
            const o = gi * 4;
            gi++;
            d.glints[o] = z.x + 18 + (z.w - 36) * ((k + rr(rand, 0.1, 0.9)) / gl);
            d.glints[o + 1] = z.y + rr(rand, 2, 9);
            d.glints[o + 2] = rr(rand, 9, 22);
            d.glints[o + 3] = rr(rand, 0, TAU);
        }
    }


    const HOMES = [
        [880, 1560],
        [1470, 1500],
        [1900, 1330],
        [2380, 1560],
        [3020, 1530]
    ];
    d.flies = new Float32Array(HOMES.length * 7);
    for (let i = 0; i < HOMES.length; i++) {
        const o = i * 7;
        d.flies[o] = HOMES[i][0];
        d.flies[o + 1] = HOMES[i][1];
        d.flies[o + 2] = rr(rand, 70, 150);
        d.flies[o + 3] = rr(rand, 38, 78);
        d.flies[o + 4] = rr(rand, 0.45, 0.85);
        d.flies[o + 5] = rr(rand, 0, TAU);
        d.flies[o + 6] = (rand() * 3) | 0;
    }


    const NM = 26;
    d.motes = new Float32Array(NM * 5);
    for (let i = 0; i < NM; i++) {
        const o = i * 5;
        d.motes[o] = rr(rand, 0, W);
        d.motes[o + 1] = rr(rand, 1080, 1980);
        d.motes[o + 2] = rr(rand, 2.2, 5.0);
        d.motes[o + 3] = rr(rand, 9, 26);
        d.motes[o + 4] = rr(rand, 0, TAU);
    }

    return d;
}


function petalColor(kind) {
    return kind === 0 ? P.petalWhite :
        kind === 1 ? P.petalPoppy :
        kind === 2 ? P.petalTulip :
        kind === 3 ? P.petalYellow :
        P.petalBlue;
}


function flowerHead(ctx, x, y, r, kind, t) {
    if (kind === 0) {
        ctx.fillStyle = P.petalWhite;
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * TAU + t * 0.05;
            ctx.beginPath();
            ctx.arc(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, r * 0.46, 0, TAU);
            ctx.fill();
        }
        ctx.fillStyle = P.petalYellow;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.42, 0, TAU);
        ctx.fill();
    } else if (kind === 1) {
        ctx.fillStyle = P.petalPoppy;
        for (let i = 0; i < 4; i++) {
            const a = (i / 4) * TAU + 0.4;
            ctx.beginPath();
            ctx.ellipse(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5,
                r * 0.72, r * 0.52, a, 0, TAU);
            ctx.fill();
        }
        ctx.fillStyle = 'rgba(60,40,44,0.75)';
        ctx.beginPath();
        ctx.arc(x, y, r * 0.24, 0, TAU);
        ctx.fill();
    } else if (kind === 2) {
        ctx.fillStyle = P.petalTulip;
        ctx.beginPath();
        ctx.moveTo(x - r * 0.62, y + r * 0.18);
        ctx.quadraticCurveTo(x - r * 0.72, y - r * 0.95, x, y - r * 1.15);
        ctx.quadraticCurveTo(x + r * 0.72, y - r * 0.95, x + r * 0.62, y + r * 0.18);
        ctx.quadraticCurveTo(x, y + r * 0.72, x - r * 0.62, y + r * 0.18);
        ctx.fill();
    } else if (kind === 3) {
        ctx.fillStyle = P.petalYellow;
        for (let i = 0; i < 5; i++) {
            const a = (i / 5) * TAU;
            ctx.beginPath();
            ctx.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.40, 0, TAU);
            ctx.fill();
        }
        ctx.fillStyle = 'rgba(250,238,180,0.95)';
        ctx.beginPath();
        ctx.arc(x, y, r * 0.26, 0, TAU);
        ctx.fill();
    } else {
        ctx.fillStyle = P.petalBlue;
        for (let i = 0; i < 3; i++) {
            const bx = x + (i - 1) * r * 0.52;
            const by = y + Math.abs(i - 1) * r * 0.34;
            ctx.beginPath();
            ctx.moveTo(bx - r * 0.34, by - r * 0.25);
            ctx.quadraticCurveTo(bx, by + r * 0.95, bx + r * 0.34, by - r * 0.25);
            ctx.quadraticCurveTo(bx, by - r * 0.62, bx - r * 0.34, by - r * 0.25);
            ctx.fill();
        }
    }
}

export default {
    name: N_('GRASSY'),
    music: 'upbeat',
    world: {
        w: 3800,
        h: 2200
    },






    slabs: [

        {
            x: 120,
            y: 1820,
            w: 380,
            h: 380
        },
        {
            x: 500,
            y: 1700,
            w: 520,
            h: 500
        },
        {
            x: 1020,
            y: 1780,
            w: 300,
            h: 420
        },
        {
            x: 1320,
            y: 1860,
            w: 260,
            h: 340
        },
        {
            x: 1580,
            y: 1780,
            w: 140,
            h: 420
        },
        {
            x: 1720,
            y: 1900,
            w: 360,
            h: 300
        },
        {
            x: 2080,
            y: 1780,
            w: 140,
            h: 420
        },
        {
            x: 2220,
            y: 1860,
            w: 260,
            h: 340
        },
        {
            x: 2480,
            y: 1780,
            w: 300,
            h: 420
        },
        {
            x: 2780,
            y: 1700,
            w: 520,
            h: 500
        },
        {
            x: 3300,
            y: 1820,
            w: 380,
            h: 380
        },


        {
            x: 1040,
            y: 1700,
            w: 90,
            h: 80
        },
        {
            x: 2670,
            y: 1700,
            w: 90,
            h: 80
        },


        {
            x: 1180,
            y: 1372,
            w: 56,
            h: 408
        },
        {
            x: 1030,
            y: 1330,
            w: 340,
            h: 42
        },
        {
            x: 1250,
            y: 1620,
            w: 170,
            h: 28
        },
        {
            x: 1030,
            y: 1490,
            w: 145,
            h: 28
        },


        {
            x: 2564,
            y: 1372,
            w: 56,
            h: 408
        },
        {
            x: 2430,
            y: 1330,
            w: 340,
            h: 42
        },
        {
            x: 2380,
            y: 1620,
            w: 170,
            h: 28
        },
        {
            x: 2625,
            y: 1490,
            w: 145,
            h: 28
        },


        {
            x: 1760,
            y: 1620,
            w: 280,
            h: 34
        },
        {
            x: 1780,
            y: 1440,
            w: 240,
            h: 34
        },


        {
            x: 260,
            y: 1660,
            w: 230,
            h: 32
        },
        {
            x: 120,
            y: 1480,
            w: 220,
            h: 30
        },
        {
            x: 3310,
            y: 1660,
            w: 230,
            h: 32
        },
        {
            x: 3460,
            y: 1480,
            w: 220,
            h: 30
        },


        {
            x: 640,
            y: 1520,
            w: 240,
            h: 32
        },
        {
            x: 2920,
            y: 1520,
            w: 240,
            h: 32
        },
    ],


    spawns: [{
            x: 700,
            y: 1640
        },
        {
            x: 3100,
            y: 1640
        },
    ],


    stims: [{
        x: 1650,
        y: 1780
    }, {
        x: 3800 - 1650,
        y: 1780
    }],






    zones: [{
            type: 'water',
            x: 1320,
            y: 1780,
            w: 260,
            h: 80
        },
        {
            type: 'water',
            x: 1720,
            y: 1780,
            w: 360,
            h: 120
        },
        {
            type: 'water',
            x: 2220,
            y: 1780,
            w: 260,
            h: 80
        },
    ],

    cannons: [],
    occlusion: false,
    beaconInterval: 0,
    palette: P,
    opaqueBack: true,


    drawBack(ctx, game, map) {
        const W = map.world.w,
            H = map.world.h;
        const d = deco(map);
        const t = (game && game.time && game.time.elapsed) || 0;
        const v = viewRect(game, map);
        const camX = (game && game.camera && typeof game.camera.x === 'number') ?
            game.camera.x : W * 0.5;
        const par = camX - W * 0.5;


        if (d.gctx !== ctx) {
            d.gctx = ctx;
            const sky = ctx.createLinearGradient(0, 0, 0, H);
            sky.addColorStop(0, P.skyTop);
            sky.addColorStop(0.42, P.skyMid);
            sky.addColorStop(0.66, P.skyHaze);
            sky.addColorStop(0.70, P.meadowTop);
            sky.addColorStop(1, P.meadowLow);
            d.sky = sky;
            const sun = ctx.createRadialGradient(2960, 360, 30, 2960, 360, 560);
            sun.addColorStop(0, P.sunCore);
            sun.addColorStop(0.45, P.sun);
            sun.addColorStop(1, 'rgba(255,244,206,0)');
            d.sun = sun;
            const md = ctx.createLinearGradient(0, HORIZON - 30, 0, H);
            md.addColorStop(0, P.meadowTop);
            md.addColorStop(1, P.meadowLow);
            d.meadow = md;
        }



        ctx.fillStyle = d.sky;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = d.sun;
        ctx.fillRect(2280, 0, 1360, 960);


        const span = W + 1200;
        for (let i = 0; i < d.clouds.length; i++) {
            const c = d.clouds[i];
            let cx = c.x + t * c.spd;
            cx = ((cx + 600) % span + span) % span - 600;
            cx += par * 0.04;
            if (cx < v.x0 - 400 || cx > v.x1 + 400) continue;
            const pf = c.puffs,
                np = pf.length / 3;
            ctx.fillStyle = P.cloudShade;
            ctx.beginPath();
            for (let p = 0; p < np; p++) {
                ctx.moveTo(cx + pf[p * 3] * c.sc + pf[p * 3 + 2] * c.sc, c.y + pf[p * 3 + 1] * c.sc + 12);
                ctx.arc(cx + pf[p * 3] * c.sc, c.y + pf[p * 3 + 1] * c.sc + 12, pf[p * 3 + 2] * c.sc, 0, TAU);
            }
            ctx.fill();
            ctx.fillStyle = P.cloud;
            ctx.beginPath();
            for (let p = 0; p < np; p++) {
                ctx.moveTo(cx + pf[p * 3] * c.sc + pf[p * 3 + 2] * c.sc, c.y + pf[p * 3 + 1] * c.sc);
                ctx.arc(cx + pf[p * 3] * c.sc, c.y + pf[p * 3 + 1] * c.sc, pf[p * 3 + 2] * c.sc, 0, TAU);
            }
            ctx.fill();
        }


        for (let L = 0; L < d.hills.length; L++) {
            const hl = d.hills[L];
            const off = par * hl.k;
            ctx.fillStyle = hl.fill;
            ctx.beginPath();
            ctx.moveTo(hl.x0 + off, H);
            for (let i = 0; i < hl.ys.length; i++) ctx.lineTo(hl.x0 + i * hl.step + off, hl.ys[i]);
            ctx.lineTo(hl.x0 + (hl.ys.length - 1) * hl.step + off, H);
            ctx.closePath();
            ctx.fill();
        }


        {
            const me = d.meadowEdge,
                off = par * me.k;
            ctx.fillStyle = d.meadow;
            ctx.beginPath();
            ctx.moveTo(me.x0 + off, H);
            for (let i = 0; i < me.ys.length; i++) ctx.lineTo(me.x0 + i * me.step + off, me.ys[i]);
            ctx.lineTo(me.x0 + (me.ys.length - 1) * me.step + off, H);
            ctx.closePath();
            ctx.fill();
        }

        for (let i = 0; i < d.speck.length; i += 4) {
            const x = d.speck[i],
                y = d.speck[i + 1];
            if (x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1) continue;
            ctx.fillStyle = petalColor(d.speck[i + 3] | 0);
            ctx.beginPath();
            ctx.arc(x, y, d.speck[i + 2], 0, TAU);
            ctx.fill();
        }



        const slabs = map.slabs;
        for (let c = 0; c < CROWNS.length; c++) {
            const s = slabs[CROWNS[c]];
            if (!s) continue;
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (x > v.x1 + 80 || x + s.w < v.x0 - 80 || y - 160 > v.y1 || y + 90 < v.y0) continue;
            const a = d.crown,
                sx = s.w / 340;
            for (let pass = 0; pass < 3; pass++) {
                ctx.fillStyle = pass === 0 ? P.crownDark : pass === 1 ? P.crown : P.crownLight;
                ctx.beginPath();
                for (let k = 0; k < a.length; k += 3) {
                    const cx = x + (c ? s.w - a[k] * sx : a[k] * sx);
                    const r = a[k + 2] * (pass === 2 ? 0.55 : pass === 1 ? 0.9 : 1);
                    const cy = y + a[k + 1] + (pass === 0 ? 10 : pass === 2 ? -r * 0.55 : 0);
                    if (pass === 2 && a[k + 1] > -30) continue;
                    ctx.moveTo(cx + r, cy);
                    ctx.arc(cx, cy, r, 0, TAU);
                }
                ctx.fill();
            }
        }


        for (let pass = 0; pass < 2; pass++) {
            ctx.strokeStyle = pass === 0 ? P.bladeDark : P.bladeLight;
            ctx.lineWidth = pass === 0 ? 4 : 3;
            ctx.beginPath();
            for (let i = 0; i < slabs.length; i++) {
                const s = slabs[i],
                    sd = d.slabs[i];
                if (!sd) continue;
                const x = s.x + (s.ox || 0),
                    y = s.y + (s.oy || 0);
                if (x > v.x1 || x + s.w < v.x0 || y > v.y1 || y < v.y0 - 80) continue;
                const a = sd.tufts;
                for (let k = 0; k < a.length; k += 5) {
                    if ((a[k + 4] | 0) !== pass) continue;
                    const bx = x + a[k],
                        h = a[k + 1];
                    const sw = a[k + 2] + Math.sin(t * 1.6 + a[k + 3]) * 4.5;
                    ctx.moveTo(bx, y + 4);
                    ctx.quadraticCurveTo(bx + sw * 0.4, y - h * 0.55, bx + sw, y - h);
                }
            }
            ctx.stroke();
        }


        ctx.strokeStyle = P.stem;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < slabs.length; i++) {
            const s = slabs[i],
                sd = d.slabs[i];
            if (!sd || !sd.flowers.length) continue;
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (x > v.x1 || x + s.w < v.x0 || y > v.y1 || y < v.y0 - 90) continue;
            const f = sd.flowers;
            for (let k = 0; k < f.length; k += 5) {
                const bx = x + f[k],
                    st = f[k + 1];
                const sw = Math.sin(t * 1.3 + f[k + 4]) * 3.4;
                ctx.moveTo(bx, y + 3);
                ctx.quadraticCurveTo(bx + sw * 0.5, y - st * 0.5, bx + sw, y - st);
            }
        }
        ctx.stroke();
        for (let i = 0; i < slabs.length; i++) {
            const s = slabs[i],
                sd = d.slabs[i];
            if (!sd || !sd.flowers.length) continue;
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (x > v.x1 || x + s.w < v.x0 || y > v.y1 || y < v.y0 - 90) continue;
            const f = sd.flowers;
            for (let k = 0; k < f.length; k += 5) {
                const sw = Math.sin(t * 1.3 + f[k + 4]) * 3.4;
                flowerHead(ctx, x + f[k] + sw, y - f[k + 1], f[k + 3], f[k + 2] | 0, t);
            }
        }


        ctx.strokeStyle = P.reed;
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < d.reeds.length; i += 5) {
            const x = d.reeds[i],
                y = d.reeds[i + 1],
                h = d.reeds[i + 2];
            if (x < v.x0 - 20 || x > v.x1 + 20) continue;
            const sw = Math.sin(t * 1.15 + d.reeds[i + 3]) * 9;
            ctx.moveTo(x, y + 6);
            ctx.quadraticCurveTo(x + sw * 0.35, y - h * 0.55, x + sw, y - h);
        }
        ctx.stroke();
        ctx.fillStyle = P.cattail;
        for (let i = 0; i < d.reeds.length; i += 5) {
            if (!d.reeds[i + 4]) continue;
            const x = d.reeds[i],
                y = d.reeds[i + 1],
                h = d.reeds[i + 2];
            if (x < v.x0 - 20 || x > v.x1 + 20) continue;
            const sw = Math.sin(t * 1.15 + d.reeds[i + 3]) * 9;
            ctx.beginPath();
            ctx.ellipse(x + sw, y - h - 4, 4.2, 11, sw * 0.02, 0, TAU);
            ctx.fill();
        }
        for (let i = 0; i < d.lilies.length; i += 5) {
            const x = d.lilies[i];
            if (x < v.x0 - 40 || x > v.x1 + 40) continue;
            const y = d.lilies[i + 1] + Math.sin(t * 0.9 + d.lilies[i + 4]) * 2.2;
            const r = d.lilies[i + 2],
                rot = d.lilies[i + 3] + Math.sin(t * 0.3 + x) * 0.03;

            ctx.fillStyle = P.lily;
            ctx.beginPath();
            ctx.ellipse(x, y, r, r * 0.3, rot, 1.75, TAU + 1.4);
            ctx.lineTo(x, y);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = P.lilyLip;
            ctx.beginPath();
            ctx.ellipse(x, y - 1.5, r * 0.74, r * 0.18, rot, 0, TAU);
            ctx.fill();
        }


        for (let i = 0; i < d.flies.length; i += 7) {
            const spd = d.flies[i + 4],
                ph = d.flies[i + 5];
            const bx = d.flies[i] + Math.cos(t * spd + ph) * d.flies[i + 2];
            const by = d.flies[i + 1] + Math.sin(t * spd * 1.7 + ph) * d.flies[i + 3];
            if (bx < v.x0 || bx > v.x1 || by < v.y0 || by > v.y1) continue;
            const flap = Math.abs(Math.sin(t * 9 + ph));
            ctx.fillStyle = P.wing[d.flies[i + 6] | 0];
            ctx.beginPath();
            ctx.ellipse(bx - 5, by - 1, 3.5 + flap * 5, 7, -0.45, 0, TAU);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(bx + 5, by - 1, 3.5 + flap * 5, 7, 0.45, 0, TAU);
            ctx.fill();
            ctx.fillStyle = 'rgba(60,52,44,0.8)';
            ctx.fillRect(bx - 1, by - 6, 2, 12);
        }
        ctx.fillStyle = P.pollen;
        for (let i = 0; i < d.motes.length; i += 5) {
            const spd = d.motes[i + 3],
                ph = d.motes[i + 4];
            let mx = d.motes[i] + t * spd;
            mx = ((mx % W) + W) % W;
            const my = d.motes[i + 1] - ((t * spd * 0.42) % 620) + Math.sin(t * 0.8 + ph) * 22;
            if (mx < v.x0 || mx > v.x1 || my < v.y0 || my > v.y1) continue;
            ctx.beginPath();
            ctx.arc(mx, my, d.motes[i + 2], 0, TAU);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
        ctx.lineCap = 'butt';
    },


    drawFront(ctx, game, map) {
        const d = deco(map);
        const t = (game && game.time && game.time.elapsed) || 0;
        const v = viewRect(game, map);


        for (let i = 0; i < d.glints.length; i += 4) {
            const x = d.glints[i];
            if (x < v.x0 || x > v.x1) continue;
            const ph = d.glints[i + 3];
            const k = Math.sin(t * 2.1 + ph);
            if (k <= 0) continue;
            const w = d.glints[i + 2] * (0.45 + k * 0.55);
            ctx.globalAlpha = k * 0.8;
            ctx.fillStyle = P.glint;
            ctx.fillRect(x - w * 0.5 + Math.sin(t * 0.6 + ph) * 7, d.glints[i + 1], w, 2.6);
        }
        ctx.globalAlpha = 1;
    },



    drawSlabs(ctx, game, map) {
        const d = deco(map);
        const v = viewRect(game, map);
        const slabs = map.slabs;
        const lite = tierOf(game) === 2;
        if (d.sctx !== ctx) {
            d.sctx = ctx;
            const g = ctx.createLinearGradient(0, 1690, 0, 2200);
            g.addColorStop(0, P.earthTop);
            g.addColorStop(1, P.earthDeep);
            d.earth = g;
        }
        const n = Math.min(slabs.length, d.slabs.length);
        const vis = d.vis || (d.vis = new Uint8Array(n));
        for (let i = 0; i < n; i++) {
            const s = slabs[i];
            const x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            vis[i] = s && (s.alpha === undefined || s.alpha > 0.003) &&
                !(x > v.x1 + 60 || x + s.w < v.x0 - 60 || y > v.y1 + 60 || y + s.h < v.y0 - 60) ? 1 : 0;
        }
        const X = (s) => s.x + (s.ox || 0),
            Y = (s) => s.y + (s.oy || 0);


        for (let pass = 0; pass < 3; pass++) {
            ctx.fillStyle = pass === 0 ? P.bark : pass === 1 ? P.barkHi : P.barkDark;
            ctx.beginPath();
            for (let k = 0; k < TRUNKS.length; k++) {
                const i = TRUNKS[k];
                if (!vis[i]) continue;
                const s = slabs[i],
                    x = X(s),
                    y = Y(s),
                    b = y + s.h;
                if (pass === 0) {
                    ctx.moveTo(x - 20, b + 8);
                    ctx.quadraticCurveTo(x, b - 6, x + 2, b - 54);
                    ctx.lineTo(x + s.w - 2, b - 54);
                    ctx.quadraticCurveTo(x + s.w, b - 6, x + s.w + 20, b + 8);
                    ctx.closePath();
                    ctx.rect(x, y, s.w, s.h);
                } else if (pass === 1) {
                    ctx.rect(x + 6, y, 11, s.h - 4);
                } else {
                    ctx.rect(x + s.w - 12, y, 12, s.h);
                }
            }
            ctx.fill();
        }
        if (!lite) {
            ctx.strokeStyle = P.barkLine;
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (let k = 0; k < TRUNKS.length; k++) {
                const i = TRUNKS[k];
                if (!vis[i]) continue;
                const s = slabs[i],
                    x = X(s),
                    y = Y(s);
                for (let j = 0; j < d.bark.length; j += 2) {
                    const bx = x + d.bark[j],
                        ph = d.bark[j + 1];
                    ctx.moveTo(bx, y + 50);
                    for (let q = 1; q <= 6; q++) ctx.lineTo(bx + Math.sin(ph + q * 1.3) * 3, y + 50 + q * (s.h - 90) / 6);
                }
            }
            ctx.stroke();
        }



        ctx.fillStyle = P.bark;
        ctx.beginPath();
        for (let k = 0; k < LIMBS.length; k++) {
            const i = LIMBS[k];
            if (!vis[i]) continue;
            const s = slabs[i],
                x = X(s),
                y = Y(s);
            const tr = slabs[TRUNKS[k < 2 ? 0 : 1]];
            const tx = X(tr),
                right = x > tx;
            const x0 = right ? Math.min(x, tx + tr.w - 4) : x,
                x1 = right ? x + s.w : Math.max(x + s.w, tx + 4);
            rrPath(ctx, x0, y, x1 - x0, s.h, right ? 0 : 12, right ? 12 : 0, right ? 14 : 4, right ? 4 : 14);
        }
        ctx.fill();
        for (let pass = 0; pass < 3; pass++) {
            ctx.fillStyle = pass === 0 ? P.leafDark : pass === 1 ? P.leaf : P.leafLight;
            ctx.beginPath();
            for (let k = 0; k < LIMBS.length; k++) {
                const i = LIMBS[k];
                if (!vis[i]) continue;
                const s = slabs[i],
                    x = X(s),
                    y = Y(s);
                const right = x > X(slabs[TRUNKS[k < 2 ? 0 : 1]]);
                const ex = right ? x + s.w - 6 : x + 6;
                if (pass === 0) {
                    for (let q = 0; q < 3; q++) {
                        const cx = ex + (right ? -q * 18 : q * 18),
                            cy = y + s.h + 4 - q * 3,
                            r = 19 - q * 3;
                        ctx.moveTo(cx + r, cy);
                        ctx.arc(cx, cy, r, 0, TAU);
                    }
                } else if (pass === 1) {
                    rrPath(ctx, x, y, s.w, 10, 5, 5, 0, 0);
                } else {
                    ctx.rect(x + 4, y, s.w - 8, 3);
                }
            }
            ctx.fill();
        }


        ctx.fillStyle = d.earth;
        ctx.beginPath();
        for (let i = 0; i < GROUND_N && i < n; i++) {
            if (!vis[i]) continue;
            const s = slabs[i],
                sd = d.slabs[i];
            rrPath(ctx, X(s), Y(s), s.w, s.h, sd.exL ? 8 : 0, sd.exR ? 8 : 0, 0, 0);
        }
        ctx.fill();
        ctx.fillStyle = P.earthLip;
        ctx.beginPath();
        for (let i = LEDGE0; i < n; i++) {
            if (!vis[i]) continue;
            const s = slabs[i];
            rrPath(ctx, X(s) + 3, Y(s) + 7, s.w - 6, s.h, 8, 8, 12, 12);
        }
        ctx.fill();
        ctx.fillStyle = P.earthTop;
        ctx.beginPath();
        for (let i = LEDGE0; i < n; i++) {
            if (!vis[i]) continue;
            const s = slabs[i];
            rrPath(ctx, X(s), Y(s), s.w, s.h, 8, 8, 10, 10);
        }
        ctx.fill();


        ctx.fillStyle = P.wallShade;
        ctx.beginPath();
        for (let i = 0; i < GROUND_N && i < n; i++) {
            if (!vis[i]) continue;
            const s = slabs[i],
                sd = d.slabs[i],
                x = X(s),
                y = Y(s);
            if (sd.exL) {
                const lo = i > 0 ? Math.min(Y(slabs[i - 1]), y + s.h) : y + s.h;
                ctx.rect(x, y + 16, 7, Math.max(0, lo - y - 16));
            }
            if (sd.exR) {
                const lo = i < GROUND_N - 1 ? Math.min(Y(slabs[i + 1]), y + s.h) : y + s.h;
                ctx.rect(x + s.w - 7, y + 16, 7, Math.max(0, lo - y - 16));
            }
        }
        ctx.fill();


        if (!lite) {
            ctx.fillStyle = P.strata;
            ctx.beginPath();
            for (let i = 0; i < GROUND_N && i < n; i++) {
                if (!vis[i]) continue;
                const s = slabs[i],
                    x = X(s),
                    y = Y(s),
                    oy = s.oy || 0;
                for (let k = 0; k < d.strata.length; k += 2) {
                    const sy = d.strata[k] + oy;
                    if (sy < y + 30 || sy > y + s.h) continue;
                    ctx.rect(x, sy, s.w, d.strata[k + 1]);
                }
            }
            ctx.fill();
            ctx.fillStyle = P.pebble;
            ctx.beginPath();
            for (let i = 0; i < n; i++) {
                if (!vis[i]) continue;
                const sd = d.slabs[i],
                    p = sd.pebbles;
                if (!p.length) continue;
                const s = slabs[i],
                    x = X(s),
                    y = Y(s);
                for (let k = 0; k < p.length; k += 3) {
                    const px = x + p[k],
                        py = y + p[k + 1],
                        r = p[k + 2];
                    if (py < v.y0 || py > v.y1) continue;
                    ctx.moveTo(px + r * 1.4, py);
                    ctx.ellipse(px, py, r * 1.4, r, 0, 0, TAU);
                }
            }
            ctx.fill();
        }


        ctx.fillStyle = P.sandDeep;
        ctx.beginPath();
        for (const i of [3, 5, 7]) {
            if (i >= n || !vis[i]) continue;
            const s = slabs[i];
            ctx.rect(X(s), Y(s), s.w, 16);
        }
        ctx.fill();
        ctx.fillStyle = P.sand;
        ctx.beginPath();
        for (const i of [3, 5, 7]) {
            if (i >= n || !vis[i]) continue;
            const s = slabs[i];
            ctx.rect(X(s), Y(s), s.w, 10);
        }
        ctx.fill();



        for (let pass = 0; pass < 3; pass++) {
            ctx.fillStyle = pass === 0 ? P.turfDeep : pass === 1 ? P.turf : P.turfLight;
            ctx.beginPath();
            for (let i = 0; i < n; i++) {
                if (!vis[i]) continue;
                const sd = d.slabs[i];
                if (sd.ro !== 'ground' && sd.ro !== 'ledge') continue;
                const s = slabs[i],
                    x = X(s),
                    y = Y(s);
                const l = sd.exL ? 3 : 0,
                    r = sd.exR ? 3 : 0;
                const x0 = x - l,
                    w = s.w + l + r;
                const capH = Math.min(15, s.h * 0.5);
                if (pass === 0) {
                    rrPath(ctx, x0, y, w, capH + 5, sd.exL ? 9 : 0, sd.exR ? 9 : 0, 0, 0);

                    const n2 = Math.max(1, Math.round((w - 10) / 14));
                    const step = (w - 10) / n2;
                    for (let q = 0; q <= n2; q++) {
                        const cx = x0 + 5 + q * step,
                            cy = y + capH + 5;
                        ctx.moveTo(cx + 6, cy);
                        ctx.arc(cx, cy, 6, 0, Math.PI);
                    }
                } else if (pass === 1) {
                    rrPath(ctx, x0, y, w, capH, sd.exL ? 9 : 0, sd.exR ? 9 : 0, 3, 3);
                } else {
                    rrPath(ctx, x0 + (sd.exL ? 5 : 0), y, w - (sd.exL ? 5 : 0) - (sd.exR ? 5 : 0), 4, 2, 2, 0, 0);
                }
            }
            ctx.fill();
        }


        for (let pass = 0; pass < 4; pass++) {
            ctx.fillStyle = pass === 0 ? P.rock : pass === 1 ? P.rockShade : pass === 2 ? P.rockHi : P.moss;
            ctx.beginPath();
            for (let k = 0; k < ROCKS.length; k++) {
                const i = ROCKS[k];
                if (!vis[i]) continue;
                const s = slabs[i],
                    x = X(s),
                    y = Y(s),
                    w = s.w,
                    h = s.h;
                if (pass === 0) rrPath(ctx, x, y, w, h + 4, 30, 34, 10, 10);
                else if (pass === 1) {
                    ctx.moveTo(x + w * 0.62, y + 6);
                    ctx.quadraticCurveTo(x + w + 2, y + 6, x + w, y + h * 0.55);
                    ctx.lineTo(x + w, y + h - 6);
                    ctx.quadraticCurveTo(x + w, y + h + 4, x + w - 12, y + h + 4);
                    ctx.lineTo(x + w * 0.5, y + h + 4);
                    ctx.quadraticCurveTo(x + w * 0.72, y + h * 0.5, x + w * 0.62, y + 6);
                    ctx.closePath();
                } else if (pass === 2) {
                    ctx.moveTo(x + 22 + 18, y + 26);
                    ctx.ellipse(x + 26, y + 24, 16, 9, -0.4, 0, TAU);
                } else {
                    rrPath(ctx, x + 10, y - 1, w - 22, 9, 5, 5, 5, 5);
                    for (let q = 0; q < 4; q++) {
                        const cx = x + 18 + q * (w - 38) / 3;
                        ctx.moveTo(cx + 5, y + 7);
                        ctx.arc(cx, y + 7, 5, 0, Math.PI);
                    }
                }
            }
            ctx.fill();
        }


        for (let pass = 0; pass < 3; pass++) {
            ctx.fillStyle = pass === 0 ? P.leafDark : pass === 1 ? P.leaf : P.leafLight;
            ctx.beginPath();
            for (let k = 0; k < CROWNS.length; k++) {
                const i = CROWNS[k];
                if (!vis[i]) continue;
                const s = slabs[i],
                    x = X(s),
                    y = Y(s);
                if (pass === 0) {
                    rrPath(ctx, x, y, s.w, s.h, 14, 14, 18, 18);
                    const n2 = Math.max(1, Math.round((s.w - 24) / 22));
                    const step = (s.w - 24) / n2;
                    for (let q = 0; q <= n2; q++) {
                        const cx = x + 12 + q * step,
                            cy = y + s.h - 4,
                            r = 11 + ((q * 7) % 5);
                        ctx.moveTo(cx + r, cy);
                        ctx.arc(cx, cy, r, 0, Math.PI);
                    }
                } else if (pass === 1) {
                    rrPath(ctx, x, y, s.w, s.h - 12, 14, 14, 10, 10);
                } else {
                    rrPath(ctx, x + 8, y, s.w - 16, 5, 3, 3, 0, 0);
                }
            }
            ctx.fill();
        }
        ctx.lineCap = 'butt';
    },
};
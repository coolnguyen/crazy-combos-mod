/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

































import {
    N_
} from '../../i18n.js';
import {
    bakedLayer,
    inCull
} from '../../render/bake.js';

const GROUND_Y = 1900;
const WORLD_W = 4000;
const WORLD_H = 2300;


function hash(n) {
    let x = (n | 0) ^ 0x2f1b3c5d;
    x = (x ^ (x >>> 15)) | 0;
    x = Math.imul(x, 0x27d4eb2d);
    x = (x ^ (x >>> 13)) | 0;
    x = Math.imul(x, 0x165667b1);
    x = (x ^ (x >>> 16)) | 0;
    return (x >>> 0) / 4294967296;
}




let CACHE = null;
let CACHE_KEY = null;

function buildCache(map) {
    const W = map.world.w,
        H = map.world.h;
    const slabs = map.slabs;


    const mono = [];
    for (let i = 0; i < 5; i++) {
        const w = 200 + hash(i * 7 + 1) * 280;
        const hh = 640 + hash(i * 11 + 3) * 960;
        const x = 60 + i * 330 + hash(i * 5 + 9) * 80;
        const y = GROUND_Y + 70 - hh;
        mono.push(x, y, w, hh);
        mono.push(W - x - w, y, w, hh);
    }


    const far = [];
    for (let i = 0; i < 6; i++) {
        const w = 180 + hash(i * 17 + 2) * 240;
        const hh = 24 + hash(i * 19 + 6) * 42;
        const x = 120 + i * 270 + hash(i * 23 + 4) * 110;
        const y = 170 + hash(i * 29 + 8) * 700;
        far.push(x, y, w, hh);
        far.push(W - x - w, y, w, hh);
    }



    const dust = [];
    for (let i = 0; i < 14; i++) {
        dust.push(
            140 + hash(i * 31 + 11) * (W - 280),
            200 + hash(i * 37 + 13) * (H - 520),
            40 + hash(i * 41 + 17) * 130,
            24 + hash(i * 43 + 19) * 95,
            0.08 + hash(i * 47 + 23) * 0.22,
            hash(i * 53 + 29) * 6.2831853,
            1.5 + hash(i * 59 + 31) * 3.6,
        );
    }


    const seamV = [];
    const seamH = [];
    for (let i = 0; i < slabs.length; i++) {
        const s = slabs[i];
        const vs = [];
        const hs = [];
        if (s.w >= 190) {
            const n = Math.max(1, Math.round(s.w / 190));
            for (let k = 1; k < n; k++) {
                vs.push(Math.round((s.w * k) / n + (hash(i * 101 + k) - 0.5) * 22));
            }
        }
        if (s.h >= 170) {
            const n = Math.max(1, Math.round(s.h / 165));
            for (let k = 1; k < n; k++) {
                hs.push(Math.round((s.h * k) / n + (hash(i * 211 + k) - 0.5) * 18));
            }
        }
        seamV.push(vs);
        seamH.push(hs);
    }

    return {
        W,
        H,
        mono,
        far,
        dust,
        seamV,
        seamH,
        gctx: null,
        gband: null,
        gglow: null,
    };
}

function cache(map) {
    if (CACHE && CACHE_KEY === map) return CACHE;
    CACHE = buildCache(map);
    CACHE_KEY = map;
    return CACHE;
}


function gradients(ctx, c) {
    if (c.gctx === ctx) return;
    const band = ctx.createLinearGradient(0, GROUND_Y - 1020, 0, GROUND_Y + 240);
    band.addColorStop(0.00, 'rgba(26,31,40,0)');
    band.addColorStop(0.58, 'rgba(40,47,60,0.24)');
    band.addColorStop(0.86, 'rgba(20,24,32,0.44)');
    band.addColorStop(1.00, 'rgba(9,11,15,0.58)');
    const glow = ctx.createRadialGradient(2000, 1440, 80, 2000, 1440, 1280);
    glow.addColorStop(0.00, 'rgba(172,190,218,0.085)');
    glow.addColorStop(0.42, 'rgba(122,138,168,0.034)');
    glow.addColorStop(1.00, 'rgba(88,102,128,0)');
    c.gband = band;
    c.gglow = glow;
    c.gctx = ctx;
}


function drawHaze(ctx, c, W) {

    ctx.fillStyle = c.gband;
    ctx.fillRect(0, GROUND_Y - 1020, W, 1260);


    ctx.fillStyle = C_FAR;
    for (let i = 0; i < c.far.length; i += 4) {
        ctx.fillRect(c.far[i], c.far[i + 1], c.far[i + 2], c.far[i + 3]);
    }


    ctx.fillStyle = C_MONO;
    for (let i = 0; i < c.mono.length; i += 4) {
        ctx.fillRect(c.mono[i], c.mono[i + 1], c.mono[i + 2], c.mono[i + 3]);
    }
    ctx.fillStyle = C_MONO_TOP;
    for (let i = 0; i < c.mono.length; i += 4) {
        ctx.fillRect(c.mono[i], c.mono[i + 1], c.mono[i + 2], 9);
    }


    ctx.fillStyle = c.gglow;
    ctx.fillRect(720, 160, 2560, 2140);
}

function drawHazeCached(ctx) {
    drawHaze(ctx, CACHE, CACHE.W);
}


const C_MONO = 'rgba(126,138,160,0.042)';
const C_MONO_TOP = 'rgba(160,174,198,0.055)';
const C_FAR = 'rgba(138,152,176,0.055)';
const C_DUST_NEAR = 'rgba(206,216,232,0.115)';
const C_DUST_FAR = 'rgba(176,188,208,0.055)';
const C_SEAT = 'rgba(5,6,9,0.42)';
const C_RIM = 'rgba(196,208,226,0.085)';
const C_STRIP = 'rgba(178,200,226,0.16)';
const C_COLUMN = 'rgba(150,172,202,0.055)';
const C_SEAM = 'rgba(52,60,74,0.30)';
const C_EDGE_HI = 'rgba(226,234,246,0.115)';
const C_FRAME = 'rgba(178,190,210,0.055)';



const STRIPS = [
    1772, 1052, 2228, 1052,
    1772, 992, 2228, 992,
    1848, 1338, 2152, 1338,
    1848, 1284, 2152, 1284,
    1892, 1454, 2108, 1454,
    1812, 1614, 2188, 1614,
    1692, 1774, 2308, 1774,
];

export default {
    name: N_('GENERAL'),
    music: 'general',
    world: {
        w: WORLD_W,
        h: WORLD_H
    },







    slabs: [



        {
            x: 200,
            y: 1900,
            w: 1200,
            h: 200
        },
        {
            x: 2600,
            y: 1900,
            w: 1200,
            h: 200
        },
        {
            x: 1560,
            y: 1900,
            w: 880,
            h: 200
        },


        {
            x: 1180,
            y: 1800,
            w: 220,
            h: 100
        },
        {
            x: 2600,
            y: 1800,
            w: 220,
            h: 100
        },
        {
            x: 1560,
            y: 1800,
            w: 140,
            h: 100
        },
        {
            x: 2300,
            y: 1800,
            w: 140,
            h: 100
        },


        {
            x: 1700,
            y: 1780,
            w: 600,
            h: 120
        },
        {
            x: 1820,
            y: 1620,
            w: 360,
            h: 160
        },
        {
            x: 1900,
            y: 1460,
            w: 200,
            h: 160
        },
        {
            x: 1840,
            y: 1290,
            w: 320,
            h: 40
        },
        {
            x: 1760,
            y: 1000,
            w: 480,
            h: 44
        },





        {
            x: 600,
            y: 1260,
            w: 130,
            h: 640
        },
        {
            x: 3270,
            y: 1260,
            w: 130,
            h: 640
        },
        {
            x: 600,
            y: 1220,
            w: 260,
            h: 40
        },
        {
            x: 3140,
            y: 1220,
            w: 260,
            h: 40
        },






        {
            x: 200,
            y: 1760,
            w: 120,
            h: 140
        },
        {
            x: 3680,
            y: 1760,
            w: 120,
            h: 140
        },
        {
            x: 330,
            y: 1580,
            w: 120,
            h: 40
        },
        {
            x: 3550,
            y: 1580,
            w: 120,
            h: 40
        },
        {
            x: 200,
            y: 1400,
            w: 120,
            h: 40
        },
        {
            x: 3680,
            y: 1400,
            w: 120,
            h: 40
        },
        {
            x: 330,
            y: 1220,
            w: 120,
            h: 40
        },
        {
            x: 3550,
            y: 1220,
            w: 120,
            h: 40
        },






        {
            x: 980,
            y: 1720,
            w: 300,
            h: 40
        },
        {
            x: 2720,
            y: 1720,
            w: 300,
            h: 40
        },
        {
            x: 1160,
            y: 1540,
            w: 300,
            h: 40
        },
        {
            x: 2540,
            y: 1540,
            w: 300,
            h: 40
        },
        {
            x: 1420,
            y: 1360,
            w: 300,
            h: 40
        },
        {
            x: 2280,
            y: 1360,
            w: 300,
            h: 40
        },
        {
            x: 1500,
            y: 1180,
            w: 220,
            h: 36
        },
        {
            x: 2280,
            y: 1180,
            w: 220,
            h: 36
        },
        {
            x: 1000,
            y: 1140,
            w: 340,
            h: 44
        },
        {
            x: 2660,
            y: 1140,
            w: 340,
            h: 44
        },
    ],


    spawns: [{
            x: 800,
            y: 1840
        },
        {
            x: 3200,
            y: 1840
        },
    ],


    stims: [{
        x: 1255,
        y: 1540
    }, {
        x: 4000 - 1255,
        y: 1540
    }],

    zones: [],
    cannons: [],
    occlusion: false,
    beaconInterval: 0,

    palette: {
        accent: '#b2c8e2',
        slab: '#c9cfd8',
        void: '#07080b',
        strip: 'rgba(178,200,226,0.16)',
    },



    drawBack(ctx, game, map) {
        const c = cache(map);
        gradients(ctx, c);
        const t = (game && game.time && game.time.elapsed) || 0;
        const W = c.W,
            H = c.H;



        bakedLayer(ctx, game, map && map.name, 'haze', 0, 0, W, H, 0.5, drawHazeCached);


        ctx.fillStyle = C_COLUMN;
        ctx.fillRect(1928, 1044, 10, 246);
        ctx.fillRect(2062, 1044, 10, 246);


        ctx.strokeStyle = C_STRIP;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < STRIPS.length; i += 4) {
            ctx.moveTo(STRIPS[i], STRIPS[i + 1]);
            ctx.lineTo(STRIPS[i + 2], STRIPS[i + 3]);
        }
        ctx.stroke();




        const slabs = map.slabs;
        ctx.fillStyle = C_SEAT;
        for (let i = 0; i < slabs.length; i++) {
            const s = slabs[i];
            const ox = s.ox || 0;
            if (!inCull(game, s.x + ox - 8, s.y - 7, s.w + 16, s.h + 22)) continue;
            ctx.fillRect(s.x + ox - 8, s.y - 7, s.w + 16, s.h + 22);
        }
        ctx.strokeStyle = C_RIM;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < slabs.length; i++) {
            const s = slabs[i];
            const ox = s.ox || 0;
            if (!inCull(game, s.x + ox - 4, s.y - 4, s.w + 8, s.h + 8)) continue;
            ctx.rect(s.x + ox - 2.5, s.y - 2.5, s.w + 5, s.h + 5);
        }
        ctx.stroke();


        const d = c.dust;
        ctx.fillStyle = C_DUST_FAR;
        ctx.beginPath();
        for (let i = 0; i < d.length; i += 7) {
            const sp = d[i + 4],
                ph = d[i + 5];
            const x = d[i] + Math.sin(t * sp + ph) * d[i + 2];
            const y = d[i + 1] + Math.cos(t * sp * 0.73 + ph * 1.7) * d[i + 3];
            const r = d[i + 6] * 0.7;
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, 6.2831853);
        }
        ctx.fill();
        ctx.fillStyle = C_DUST_NEAR;
        ctx.beginPath();
        for (let i = 0; i < d.length; i += 7) {
            const sp = d[i + 4] * 1.35,
                ph = d[i + 5] + 2.1;
            const x = d[i] + Math.cos(t * sp + ph) * d[i + 2] * 1.25;
            const y = d[i + 1] - 140 + Math.sin(t * sp * 0.61 + ph) * d[i + 3];
            const r = d[i + 6];
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, 6.2831853);
        }
        ctx.fill();
    },





    drawFront(ctx, game, map) {
        const c = cache(map);
        const slabs = map.slabs;

        ctx.strokeStyle = C_SEAM;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < slabs.length; i++) {
            const s = slabs[i];
            const ox = s.ox || 0;
            const vs = c.seamV[i];
            for (let k = 0; k < vs.length; k++) {
                const x = s.x + ox + vs[k];
                ctx.moveTo(x, s.y + 7);
                ctx.lineTo(x, s.y + s.h - 7);
            }
            const hs = c.seamH[i];
            for (let k = 0; k < hs.length; k++) {
                const y = s.y + hs[k];
                ctx.moveTo(s.x + ox + 7, y);
                ctx.lineTo(s.x + ox + s.w - 7, y);
            }
        }
        ctx.stroke();

        ctx.strokeStyle = C_EDGE_HI;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < slabs.length; i++) {
            const s = slabs[i];
            const ox = s.ox || 0;
            ctx.moveTo(s.x + ox + 8, s.y + 1.5);
            ctx.lineTo(s.x + ox + s.w - 8, s.y + 1.5);
        }
        ctx.stroke();


        ctx.strokeStyle = C_FRAME;
        ctx.lineWidth = 2;
        ctx.strokeRect(14, 14, c.W - 28, c.H - 28);
    },
};
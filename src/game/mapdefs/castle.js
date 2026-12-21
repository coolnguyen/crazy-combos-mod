/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























import {
    N_
} from '../../i18n.js';
import {
    bakedLayer,
    inCull
} from '../../render/bake.js';




function mulberry32(a) {
    return function() {
        a |= 0;
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}




const W = 4400,
    H = 2500;
const MID = W * 0.5;
const GROUND = 2280;
const BATT = 1020;
const TOWER_IN_L = 770,
    TOWER_IN_R = 1330;
const RIGHT_IN_L = W - TOWER_IN_R,
    RIGHT_IN_R = W - TOWER_IN_L;





const PAL = {
    accent: '#c9a227',
    skyTop: '#070910',
    skyLow: '#161c28',
    ridgeFar: '#141b2a',
    ridgeNear: '#0c1017',
    backWall: '#10141d',
    mortar: '#0b0e15',
    merlon: '#161c27',
    stub: '#131924',
    bannerA: '#7a2f3f',
    bannerB: '#2c4a68',
    bannerTrim: '#9a8032',
    chain: 'rgba(150,158,172,0.34)',
    rib: 'rgba(120,132,152,0.20)',
    slit: '#05070b',
    torchCore: 'rgba(255,222,160,0.85)',
    torchBody: 'rgba(255,150,62,0.55)',
    fg: '#05070c',
};




const SLABS = [

    {
        x: 500,
        y: 2280,
        w: 3400,
        h: 220
    },
    {
        x: 200,
        y: 2400,
        w: 300,
        h: 100
    },
    {
        x: 3900,
        y: 2400,
        w: 300,
        h: 100
    },
    {
        x: 420,
        y: 2340,
        w: 80,
        h: 60
    },
    {
        x: 3900,
        y: 2340,
        w: 80,
        h: 60
    },


    {
        x: 700,
        y: 1020,
        w: 70,
        h: 1260
    },
    {
        x: 1330,
        y: 1776,
        w: 70,
        h: 324
    },
    {
        x: 990,
        y: 2100,
        w: 340,
        h: 30
    },
    {
        x: 770,
        y: 1920,
        w: 340,
        h: 30
    },
    {
        x: 990,
        y: 1740,
        w: 830,
        h: 36
    },
    {
        x: 770,
        y: 1560,
        w: 340,
        h: 30
    },
    {
        x: 990,
        y: 1380,
        w: 340,
        h: 30
    },
    {
        x: 770,
        y: 1200,
        w: 340,
        h: 30
    },
    {
        x: 990,
        y: 1020,
        w: 410,
        h: 40
    },


    {
        x: 3630,
        y: 1020,
        w: 70,
        h: 1260
    },
    {
        x: 3000,
        y: 1776,
        w: 70,
        h: 324
    },
    {
        x: 3070,
        y: 2100,
        w: 340,
        h: 30
    },
    {
        x: 3290,
        y: 1920,
        w: 340,
        h: 30
    },
    {
        x: 2580,
        y: 1740,
        w: 830,
        h: 36
    },
    {
        x: 3290,
        y: 1560,
        w: 340,
        h: 30
    },
    {
        x: 3070,
        y: 1380,
        w: 340,
        h: 30
    },
    {
        x: 3290,
        y: 1200,
        w: 340,
        h: 30
    },
    {
        x: 3000,
        y: 1020,
        w: 410,
        h: 40
    },


    {
        x: 2060,
        y: 1560,
        w: 70,
        h: 720
    },
    {
        x: 2270,
        y: 1560,
        w: 70,
        h: 720
    },
    {
        x: 1990,
        y: 1520,
        w: 420,
        h: 40
    },
    {
        x: 2140,
        y: 1340,
        w: 120,
        h: 180
    },
    {
        x: 1850,
        y: 1660,
        w: 140,
        h: 30
    },
    {
        x: 2410,
        y: 1660,
        w: 140,
        h: 30
    },
    {
        x: 1560,
        y: 2100,
        w: 220,
        h: 180
    },
    {
        x: 2620,
        y: 2100,
        w: 220,
        h: 180
    },
    {
        x: 1800,
        y: 1920,
        w: 210,
        h: 36
    },
    {
        x: 2390,
        y: 1920,
        w: 210,
        h: 36
    },
];




const R0 = mulberry32(0x0CA57E1);


const BRICK_TONES = ['#171d28', '#121722', '#1d2431', '#0f141d'];
const BRICKS = [
    [],
    [],
    [],
    []
];
const REGIONS = [];

function bricks(x0, y0, w, h, bw, bh, gap) {
    REGIONS.push(x0, y0, w, h);
    const rows = Math.max(1, Math.round(h / bh));
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
        const y = y0 + r * rh;
        const off = (r & 1) ? bw * 0.5 : 0;
        for (let x = x0 - off; x < x0 + w; x += bw) {
            const bx = Math.max(x0, x);
            const bxe = Math.min(x0 + w, x + bw - gap);
            if (bxe - bx < 8) continue;
            BRICKS[(R0() * 4) | 0].push(bx, y + gap * 0.5, bxe - bx, rh - gap);
        }
    }
}


bricks(380, 1180, 3640, 1320, 148, 68, 7);

bricks(TOWER_IN_L, BATT, TOWER_IN_R - TOWER_IN_L, GROUND - BATT, 96, 46, 6);
bricks(RIGHT_IN_L, BATT, RIGHT_IN_R - RIGHT_IN_L, GROUND - BATT, 96, 46, 6);

bricks(2130, 1560, 140, 720, 74, 44, 6);

bricks(1330, 1596, 70, 180, 74, 44, 6);
bricks(3000, 1596, 70, 180, 74, 44, 6);


const MERLONS = [];

function crenel(x0, x1, yTop, hh, mw, gapw) {
    for (let x = x0; x + mw <= x1; x += mw + gapw) MERLONS.push(x, yTop, mw, hh);
}
crenel(700, 1400, BATT - 82, 82, 54, 38);
crenel(3000, 3700, BATT - 82, 82, 54, 38);
crenel(1990, 2410, 1520 - 62, 62, 46, 32);
crenel(2140, 2260, 1340 - 46, 46, 30, 20);
crenel(380, 4020, 1180 - 64, 64, 62, 46);


const STARS = [];
for (let i = 0; i < 96; i++) {
    STARS.push(
        R0() * W,
        40 + R0() * 1000,
        0.8 + R0() * 2.0,
        R0() * 6.283,
    );
}


function ridge(seed, base, pkMin, pkMax, wMin, wMax) {
    const r = mulberry32(seed);
    const pts = [-700, base];
    let x = -700;
    while (x < W + 700) {
        const ww = wMin + r() * (wMax - wMin);
        const pk = pkMin + r() * (pkMax - pkMin);
        pts.push(x + ww * 0.5, base - pk);
        x += ww;
        pts.push(x, base - pk * (0.12 + r() * 0.34));
    }
    pts.push(W + 900, base);
    return pts;
}
const RIDGE_FAR = ridge(0x51DE01, 1160, 240, 620, 430, 900);
const RIDGE_NEAR = ridge(0x51DE02, 1252, 110, 300, 300, 640);


const SLITS = []; {
    const levels = [2280, 2100, 1920, 1740, 1560, 1380, 1200];
    for (let i = 0; i < levels.length; i++) {
        const yy = levels[i] - 134;
        for (const bx of [862, 1238]) {
            const glow = ((i + (bx > 1000 ? 1 : 0)) & 1) ? 1 : 0;
            SLITS.push(bx, yy, 78, glow);
            SLITS.push(W - bx, yy, 78, glow);
        }
    }

    SLITS.push(2160, 1740, 66, 1);
    SLITS.push(2240, 1900, 66, 0);
}


const WINDOWS = [];
for (let i = 0; i < 26; i++) {
    const x = 400 + R0() * 3560;
    const y = 1300 + R0() * 820;
    WINDOWS.push(x, y, 13 + R0() * 7, 26 + R0() * 16, R0() * 6.283);
}


const TORCHES = [
    930, 1986, 0.4,
    1170, 1626, 2.1,
    930, 1266, 3.9,
    W - 930, 1986, 1.3,
    W - 1170, 1626, 5.0,
    W - 930, 1266, 2.7,
    2158, 2140, 0.9,
    2242, 2140, 4.4,
    2012, 1502, 3.1,
    2388, 1502, 1.7,
];


const BANNERS = [
    1050, 1800, 128, 300, 0, 0.0,
    1050, 1240, 128, 280, 1, 1.4,
    W - 1050, 1800, 128, 300, 1, 2.6,
    W - 1050, 1240, 128, 280, 0, 3.8,
    2200, 1600, 116, 400, 0, 5.1,
];


const MOTES = [];
for (let i = 0; i < 44; i++) {
    MOTES.push(
        120 + R0() * (W - 240),
        R0() * 1600,
        1500 + R0() * 700,
        26 + R0() * 44,
        18 + R0() * 40,
        R0() * 6.283,
        1.1 + R0() * 2.0,
    );
}


const FG_RUBBLE = [];
for (let i = 0; i < 26; i++) {
    const left = i < 13;
    const x = left ? R0() * 140 : W - 150 + R0() * 140;
    const y = 1500 + R0() * 980;
    FG_RUBBLE.push(x, y, 26 + R0() * 66, 20 + R0() * 54);
}




let gctx = null;
let GRAD_SKY = null,
    GRAD_WARM = null,
    GRAD_MOON = null,
    GRAD_WATER = null;

function ensureGrads(ctx) {
    if (gctx === ctx) return;
    gctx = ctx;

    GRAD_SKY = ctx.createLinearGradient(0, 0, 0, H);
    GRAD_SKY.addColorStop(0, PAL.skyTop);
    GRAD_SKY.addColorStop(0.46, '#0c1119');
    GRAD_SKY.addColorStop(0.62, PAL.skyLow);
    GRAD_SKY.addColorStop(1, '#090c12');

    GRAD_WARM = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    GRAD_WARM.addColorStop(0, 'rgba(255,176,96,0.30)');
    GRAD_WARM.addColorStop(0.38, 'rgba(255,138,58,0.11)');
    GRAD_WARM.addColorStop(1, 'rgba(255,120,40,0)');

    GRAD_MOON = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    GRAD_MOON.addColorStop(0, 'rgba(196,208,228,0.26)');
    GRAD_MOON.addColorStop(0.22, 'rgba(150,166,192,0.10)');
    GRAD_MOON.addColorStop(1, 'rgba(120,140,170,0)');

    GRAD_WATER = ctx.createLinearGradient(0, 2300, 0, 2400);
    GRAD_WATER.addColorStop(0, 'rgba(96,148,178,0.16)');
    GRAD_WATER.addColorStop(1, 'rgba(20,44,62,0.02)');
}


function glow(ctx, x, y, r, grad) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r, r);
    ctx.fillStyle = grad;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

function fillFlat(ctx, arr, stride, colour) {
    if (!arr.length) return;
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (let i = 0; i < arr.length; i += stride) ctx.rect(arr[i], arr[i + 1], arr[i + 2], arr[i + 3]);
    ctx.fill();
}





const STONE_X = 372,
    STONE_Y = 930,
    STONE_W = 4028 - 372,
    STONE_H = H - 930;

function drawStone(ctx) {

    fillFlat(ctx, REGIONS, 4, PAL.mortar);
    for (let b = 0; b < 4; b++) fillFlat(ctx, BRICKS[b], 4, BRICK_TONES[b]);


    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    for (let i = 0; i < REGIONS.length; i += 4) {
        ctx.rect(REGIONS[i] + 7, REGIONS[i + 1] + 7, REGIONS[i + 2] - 14, REGIONS[i + 3] - 14);
    }
    ctx.stroke();


    fillFlat(ctx, MERLONS, 4, PAL.merlon);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    for (let i = 0; i < MERLONS.length; i += 4) {
        ctx.rect(MERLONS[i], MERLONS[i + 1], MERLONS[i + 2], 9);
    }
    ctx.fill();


    ctx.strokeStyle = 'rgba(120,132,152,0.10)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (let x = 470; x < 3960; x += 214) {
        ctx.moveTo(x, 2260);
        ctx.lineTo(x, 1940);
        ctx.arc(x + 74, 1940, 74, Math.PI, 0);
        ctx.lineTo(x + 148, 2260);
    }
    ctx.stroke();
}

function ridgePath(ctx, pts, floorY) {
    ctx.beginPath();
    ctx.moveTo(pts[0], floorY);
    for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.lineTo(pts[pts.length - 2], floorY);
    ctx.closePath();
    ctx.fill();
}


export default {
    name: N_('CASTLE'),
    music: 'castle',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 1180,
            y: 2100 - 54 - 6
        },
        {
            x: W - 1180,
            y: 2100 - 54 - 6
        },
    ],



    stims: [{
        x: 1645,
        y: 2100
    }, {
        x: W - 1645,
        y: 2100
    }],



    zones: [{
            type: 'water',
            x: 220,
            y: 2300,
            w: 270,
            h: 100
        },
        {
            type: 'water',
            x: W - 490,
            y: 2300,
            w: 270,
            h: 100
        },
    ],




    cannons: [{
            x: 1395,
            y: 940,
            baseAngle: 0.55,
            arc: 0.90,
            period: 7
        },
        {
            x: W - 1395,
            y: 940,
            baseAngle: Math.PI - 0.55,
            arc: 0.90,
            period: 7
        },
    ],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,
    opaqueBack: true,




    drawBack(ctx, game, map) {
        ensureGrads(ctx);
        const t = (game && game.time && game.time.elapsed) || 0;
        const cam = game && game.camera;
        const camX = cam ? cam.x : MID;
        const camY = cam ? cam.y : H * 0.5;


        ctx.fillStyle = GRAD_SKY;
        ctx.fillRect(0, 0, W, H);


        ctx.fillStyle = 'rgba(206,218,240,0.55)';
        ctx.beginPath();
        for (let i = 0; i < STARS.length; i += 4) {
            const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + STARS[i + 3]);
            const r = STARS[i + 2] * tw;
            ctx.moveTo(STARS[i] + r, STARS[i + 1]);
            ctx.arc(STARS[i], STARS[i + 1], r, 0, 6.28318);
        }
        ctx.fill();


        if (inCull(game, 3460 - 380, 336 - 380, 760, 760)) glow(ctx, 3460, 336, 380, GRAD_MOON);
        ctx.fillStyle = 'rgba(214,224,240,0.30)';
        ctx.beginPath();
        ctx.arc(3460, 336, 56, 0, 6.28318);
        ctx.fill();
        ctx.fillStyle = 'rgba(150,164,190,0.16)';
        ctx.beginPath();
        ctx.arc(3438, 318, 13, 0, 6.28318);
        ctx.arc(3486, 356, 9, 0, 6.28318);
        ctx.arc(3452, 372, 7, 0, 6.28318);
        ctx.fill();


        ctx.save();
        ctx.translate((camX - MID) * 0.46, (camY - H * 0.5) * 0.18);
        ctx.fillStyle = PAL.ridgeFar;
        ridgePath(ctx, RIDGE_FAR, H);
        ctx.restore();

        ctx.save();
        ctx.translate((camX - MID) * 0.24, (camY - H * 0.5) * 0.10);
        ctx.fillStyle = PAL.ridgeNear;
        ridgePath(ctx, RIDGE_NEAR, H);
        ctx.restore();


        if (inCull(game, STONE_X, STONE_Y, STONE_W, STONE_H)) {
            bakedLayer(ctx, game, map && map.name, 'stone', STONE_X, STONE_Y, STONE_W, STONE_H, 1, drawStone);
        }


        for (let i = 0; i < WINDOWS.length; i += 5) {
            const f = 0.72 + 0.28 * Math.sin(t * 2.3 + WINDOWS[i + 4]) * Math.sin(t * 1.1 + WINDOWS[i + 4] * 2);
            const cx = WINDOWS[i] + WINDOWS[i + 2] * 0.5,
                cy = WINDOWS[i + 1] + WINDOWS[i + 3] * 0.5;
            const r = 96 * f;
            if (inCull(game, cx - r, cy - r, r * 2, r * 2)) glow(ctx, cx, cy, r, GRAD_WARM);
        }
        ctx.fillStyle = 'rgba(255,178,102,0.20)';
        ctx.beginPath();
        for (let i = 0; i < WINDOWS.length; i += 5) ctx.rect(WINDOWS[i], WINDOWS[i + 1], WINDOWS[i + 2], WINDOWS[i + 3]);
        ctx.fill();


        ctx.strokeStyle = PAL.rib;
        ctx.lineWidth = 10;
        ctx.beginPath();
        for (const b of [1, -1]) {
            const x0 = b > 0 ? 1400 : W - 1400;
            for (let k = 0; k < 2; k++) {
                const cx = x0 + b * (150 + k * 300);
                ctx.moveTo(cx - 120, GROUND);
                ctx.lineTo(cx - 120, 1980);
                ctx.arc(cx, 1980, 120, Math.PI, 0);
                ctx.lineTo(cx + 120, GROUND);
            }
        }
        ctx.stroke();

        ctx.fillStyle = PAL.stub;
        for (const b of [1, -1]) {
            const e = b > 0 ? 1820 : W - 1820;
            ctx.beginPath();
            ctx.moveTo(e, 1776);
            ctx.lineTo(e + b * 66, 1812);
            ctx.lineTo(e + b * 18, 1854);
            ctx.lineTo(e + b * 92, 1902);
            ctx.lineTo(e + b * 30, 1938);
            ctx.lineTo(e - b * 40, 1880);
            ctx.closePath();
            ctx.fill();
        }


        for (let i = 0; i < SLITS.length; i += 4) {
            const x = SLITS[i],
                y = SLITS[i + 1],
                hh = SLITS[i + 2];
            if (!inCull(game, x - 140, y + hh * 0.5 - 140, 280, 280)) continue;
            if (SLITS[i + 3]) {
                const f = 0.78 + 0.22 * Math.sin(t * 3.1 + x * 0.013);
                glow(ctx, x + 6, y + hh * 0.5, 132 * f, GRAD_WARM);
            }
            ctx.fillStyle = PAL.slit;
            ctx.fillRect(x, y, 13, hh);
            ctx.fillRect(x - 11, y + hh * 0.42, 35, 13);
            if (SLITS[i + 3]) {
                ctx.fillStyle = 'rgba(255,186,112,0.26)';
                ctx.fillRect(x + 4, y + 5, 5, hh - 10);
            }
        }


        for (let i = 0; i < BANNERS.length; i += 6) {
            const bx = BANNERS[i],
                by = BANNERS[i + 1],
                bw = BANNERS[i + 2];
            const bh = BANNERS[i + 3],
                seed = BANNERS[i + 5];
            if (!inCull(game, bx - bw * 0.5 - 40, by - 12, bw + 80, bh + 12)) continue;
            const sway = Math.sin(t * 1.05 + seed) * 0.62 + Math.sin(t * 1.83 + seed * 1.7) * 0.34;
            const col = BANNERS[i + 4] ? PAL.bannerB : PAL.bannerA;


            ctx.fillStyle = '#1c222d';
            ctx.fillRect(bx - bw * 0.5 - 12, by - 12, bw + 24, 13);

            ctx.fillStyle = col;
            ctx.globalAlpha = 0.62;
            ctx.beginPath();
            ctx.moveTo(bx - bw * 0.5, by);
            ctx.lineTo(bx + bw * 0.5, by);
            for (let s = 1; s <= 6; s++) {
                const k = s / 6;
                ctx.lineTo(bx + bw * 0.5 + sway * 20 * k * k, by + bh * k);
            }
            ctx.lineTo(bx + sway * 12, by + bh * 0.84);
            for (let s = 6; s >= 1; s--) {
                const k = s / 6;
                ctx.lineTo(bx - bw * 0.5 + sway * 20 * k * k, by + bh * k);
            }
            ctx.closePath();
            ctx.fill();


            ctx.globalAlpha = 0.42;
            ctx.strokeStyle = PAL.bannerTrim;
            ctx.lineWidth = 9;
            ctx.beginPath();
            ctx.moveTo(bx - bw * 0.28 + sway * 5, by + bh * 0.46);
            ctx.lineTo(bx + sway * 7, by + bh * 0.30);
            ctx.lineTo(bx + bw * 0.28 + sway * 9, by + bh * 0.46);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }


        for (let i = 0; i < TORCHES.length; i += 3) {
            const x = TORCHES[i],
                y = TORCHES[i + 1],
                s = TORCHES[i + 2];
            if (!inCull(game, x - 190, y - 216, 380, 382)) continue;
            const f = 0.80 + 0.20 * Math.sin(t * 11.3 + s) * Math.sin(t * 6.7 + s * 1.9);
            glow(ctx, x, y - 26, 186 * f, GRAD_WARM);
            ctx.fillStyle = '#242a35';
            ctx.fillRect(x - 5, y - 4, 10, 26);
            ctx.fillRect(x - 13, y + 18, 26, 8);
            ctx.fillStyle = PAL.torchBody;
            ctx.beginPath();
            ctx.ellipse(x, y - 20 * f, 11 * f, 25 * f, 0, 0, 6.28318);
            ctx.fill();
            ctx.fillStyle = PAL.torchCore;
            ctx.beginPath();
            ctx.ellipse(x, y - 23 * f, 5 * f, 13 * f, 0, 0, 6.28318);
            ctx.fill();
        }


        ctx.fillStyle = '#1a212c';
        for (const c of [
                [1395, 1020],
                [W - 1395, 1020],
                [MID, 1340]
            ]) {
            ctx.beginPath();
            ctx.moveTo(c[0] - 52, c[1]);
            ctx.lineTo(c[0] + 52, c[1]);
            ctx.lineTo(c[0] + 34, c[1] + 46);
            ctx.lineTo(c[0] - 34, c[1] + 46);
            ctx.closePath();
            ctx.fill();
        }


        ctx.fillStyle = GRAD_WATER;
        ctx.fillRect(220, 2300, 270, 100);
        ctx.fillRect(W - 490, 2300, 270, 100);
        ctx.strokeStyle = 'rgba(150,196,220,0.13)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let k = 0; k < 9; k++) {
            const yy = 2316 + (k % 3) * 26;
            const ph = Math.sin(t * 1.4 + k) * 16;
            ctx.moveTo(232 + (k % 3) * 84 + ph, yy);
            ctx.lineTo(288 + (k % 3) * 84 + ph, yy);
            ctx.moveTo(W - 288 - (k % 3) * 84 - ph, yy);
            ctx.lineTo(W - 232 - (k % 3) * 84 - ph, yy);
        }
        ctx.stroke();
    },





    drawFront(ctx, game, map) {
        ensureGrads(ctx);
        const t = (game && game.time && game.time.elapsed) || 0;


        const drop = 1560 + 250 + Math.sin(t * 0.55) * 16;
        ctx.strokeStyle = PAL.chain;
        ctx.lineWidth = 7;
        ctx.beginPath();
        for (let x = 2144; x <= 2262; x += 29) {
            ctx.moveTo(x, 1560);
            ctx.lineTo(x, drop);
        }
        for (let y = 1590; y <= drop - 10; y += 44) {
            ctx.moveTo(2136, y);
            ctx.lineTo(2266, y);
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(170,178,192,0.30)';
        ctx.fillRect(2130, drop - 12, 140, 14);
        ctx.fillStyle = 'rgba(120,128,142,0.34)';
        for (let x = 2144; x <= 2262; x += 29) {
            ctx.beginPath();
            ctx.moveTo(x - 8, drop + 2);
            ctx.lineTo(x + 8, drop + 2);
            ctx.lineTo(x, drop + 22);
            ctx.closePath();
            ctx.fill();
        }



        ctx.fillStyle = PAL.chain;
        ctx.beginPath();
        for (let side = 0; side < 2; side++) {
            const b = side === 0 ? 1 : -1;
            const e = b > 0 ? 1826 : W - 1826;
            if (!inCull(game, e - 70, 1780, 140, 300)) continue;
            for (let k = 0; k < 2; k++) {
                const cx = e + b * (14 + k * 34);
                const len = 190 + k * 86;
                const sw = Math.sin(t * 0.9 + k * 2.1 + b) * 9;
                for (let y = 1790; y < 1790 + len; y += 21) {
                    const kk = (y - 1790) / len;
                    const lx = cx + sw * kk * kk;
                    ctx.moveTo(lx + 5, y);
                    ctx.ellipse(lx, y, 5, 9, 0, 0, 6.28318);
                }
            }
        }
        ctx.fill();


        ctx.fillStyle = 'rgba(255,186,118,0.16)';
        ctx.beginPath();
        for (let i = 0; i < MOTES.length; i += 7) {
            const span = MOTES[i + 2];
            const y = H - 160 - ((MOTES[i + 1] + t * MOTES[i + 3]) % span);
            const x = MOTES[i] + Math.sin(t * 0.7 + MOTES[i + 5]) * MOTES[i + 4];
            ctx.moveTo(x + MOTES[i + 6], y);
            ctx.arc(x, y, MOTES[i + 6], 0, 6.28318);
        }
        ctx.fill();


        ctx.fillStyle = PAL.fg;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.lineTo(0, 1180);
        ctx.lineTo(86, 1320);
        ctx.lineTo(46, 1610);
        ctx.lineTo(132, 1880);
        ctx.lineTo(96, 2180);
        ctx.lineTo(156, H);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(W, H);
        ctx.lineTo(W, 1180);
        ctx.lineTo(W - 86, 1320);
        ctx.lineTo(W - 46, 1610);
        ctx.lineTo(W - 132, 1880);
        ctx.lineTo(W - 96, 2180);
        ctx.lineTo(W - 156, H);
        ctx.closePath();
        ctx.fill();
        fillFlat(ctx, FG_RUBBLE, 4, PAL.fg);
        ctx.globalAlpha = 1;
    },
};
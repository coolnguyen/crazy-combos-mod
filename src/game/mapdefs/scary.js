/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */














































import {
    N_
} from '../../i18n.js';
import {
    bakedLayer,
    inCull
} from '../../render/bake.js';

const WORLD_W = 4000;
const WORLD_H = 2400;






const PAL = {
    accent: '#8fa6c8',
    void: 'rgba(4,6,11,1)',
    roomFar: 'rgba(14,18,27,1)',
    roomNear: 'rgba(20,25,36,1)',
    skirt: 'rgba(7,9,15,0.85)',
    mortar: 'rgba(150,168,200,0.085)',
    crack: 'rgba(8,10,16,0.55)',
    grime: 'rgba(6,8,13,0.40)',
    moon: 'rgba(176,200,244,0.10)',
    moonCore: 'rgba(196,216,255,0.17)',
    glass: 'rgba(120,150,196,0.22)',
    web: 'rgba(188,204,228,0.13)',
    webFront: 'rgba(196,212,236,0.10)',
    drape: 'rgba(30,20,28,0.66)',
    drapeEdge: 'rgba(96,80,96,0.22)',
    root: 'rgba(24,30,26,0.70)',
    prop: 'rgba(8,10,16,0.78)',
    frame: 'rgba(112,126,152,0.20)',
    face: 'rgba(150,164,190,0.09)',
    lamp: 'rgba(255,176,104,1)',
    beam: 'rgba(6,8,13,0.55)',
    dust: 'rgba(198,212,236,0.30)',
};


















const SLABS = [

    {
        x: 180,
        y: 2120,
        w: 3640,
        h: 160
    },
    {
        x: 820,
        y: 1756,
        w: 48,
        h: 196
    },
    {
        x: 1620,
        y: 1932,
        w: 48,
        h: 188
    },
    {
        x: 2200,
        y: 1756,
        w: 48,
        h: 196
    },
    {
        x: 3320,
        y: 1940,
        w: 56,
        h: 180
    },


    {
        x: 180,
        y: 1700,
        w: 980,
        h: 56
    },
    {
        x: 1480,
        y: 1700,
        w: 1220,
        h: 56
    },
    {
        x: 3020,
        y: 1700,
        w: 800,
        h: 56
    },
    {
        x: 330,
        y: 1512,
        w: 48,
        h: 188
    },
    {
        x: 1020,
        y: 1336,
        w: 48,
        h: 196
    },
    {
        x: 1700,
        y: 1512,
        w: 48,
        h: 188
    },
    {
        x: 2160,
        y: 1336,
        w: 48,
        h: 196
    },
    {
        x: 3300,
        y: 1336,
        w: 48,
        h: 196
    },


    {
        x: 180,
        y: 1280,
        w: 420,
        h: 56
    },
    {
        x: 920,
        y: 1280,
        w: 1520,
        h: 56
    },
    {
        x: 2760,
        y: 1280,
        w: 1060,
        h: 56
    },
    {
        x: 380,
        y: 1092,
        w: 48,
        h: 188
    },
    {
        x: 1150,
        y: 916,
        w: 48,
        h: 196
    },
    {
        x: 1560,
        y: 1092,
        w: 48,
        h: 188
    },
    {
        x: 2200,
        y: 1100,
        w: 56,
        h: 180
    },
    {
        x: 2660,
        y: 916,
        w: 48,
        h: 196
    },
    {
        x: 3300,
        y: 1092,
        w: 48,
        h: 188
    },


    {
        x: 560,
        y: 860,
        w: 1220,
        h: 56
    },
    {
        x: 2080,
        y: 860,
        w: 1320,
        h: 56
    },
    {
        x: 1300,
        y: 680,
        w: 48,
        h: 180
    },
    {
        x: 2280,
        y: 680,
        w: 48,
        h: 180
    },
    {
        x: 2820,
        y: 690,
        w: 200,
        h: 44
    },
    {
        x: 2440,
        y: 520,
        w: 380,
        h: 44
    },




    {
        x: 1160,
        y: 1950,
        w: 180,
        h: 170
    },
    {
        x: 1340,
        y: 1780,
        w: 140,
        h: 46
    },
    {
        x: 2700,
        y: 1950,
        w: 180,
        h: 170
    },
    {
        x: 2880,
        y: 1780,
        w: 140,
        h: 46
    },
    {
        x: 600,
        y: 1530,
        w: 180,
        h: 170
    },
    {
        x: 780,
        y: 1360,
        w: 140,
        h: 46
    },
    {
        x: 2440,
        y: 1530,
        w: 180,
        h: 170
    },
    {
        x: 2620,
        y: 1360,
        w: 140,
        h: 46
    },
    {
        x: 1780,
        y: 1110,
        w: 180,
        h: 170
    },
    {
        x: 1960,
        y: 940,
        w: 120,
        h: 46
    },
];

const SPAWNS = [{
        x: 400,
        y: 2060
    },
    {
        x: 3620,
        y: 1220
    },
];



const ROOMS = [
    180, 1756, 3640, 364,
    180, 1336, 3640, 364,
    180, 916, 3640, 364,
    560, 560, 2840, 300,
];







let CACHE = null;


function seeded(seed) {
    let a = seed >>> 0;
    return function() {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function build() {
    const r = seeded(0x5ca12a1e);
    const c = {
        tex: [],
        cracks: [],
        windows: [],
        lamps: [],
        webs: [],
        drapes: [],
        roots: [],
        props: [],
        arches: [],
        motes: [],
        fWebs: [],
        fBeams: [],
    };


    for (let i = 0; i < SLABS.length; i++) {
        const s = SLABS[i];
        const seg = [];
        const crk = [];
        const vertical = s.w <= 80 && s.h >= 120;
        if (vertical) {

            let rowN = 0;
            for (let y = 30; y < s.h - 8; y += 32) {
                seg.push(2, y, s.w - 2, y);
                const jx = rowN & 1 ? s.w * 0.34 : s.w * 0.66;
                seg.push(jx, y, jx, Math.min(s.h - 4, y + 32));
                rowN++;
            }
        } else {

            seg.push(3, 5, s.w - 3, 5);
            if (s.h > 70) seg.push(3, s.h * 0.58, s.w - 3, s.h * 0.58);
            const step = s.w > 1200 ? 128 : 96;
            for (let x = step * 0.5; x < s.w - 10; x += step) {
                seg.push(x, 5, x + (r() * 10 - 5), s.h - 4);
            }
        }

        const nCrack = s.w * s.h > 90000 ? 3 : 1;
        for (let k = 0; k < nCrack; k++) {
            let px = 8 + r() * (s.w - 16);
            let py = 6 + r() * (s.h - 12);
            for (let j = 0; j < 4; j++) {
                const nx = px + (r() * 2 - 1) * Math.min(70, s.w * 0.3);
                const ny = py + (r() * 2 - 1) * Math.min(40, s.h * 0.3);
                crk.push(px, py, nx, ny);
                px = nx;
                py = ny;
            }
        }
        c.tex.push(seg);
        c.cracks.push(crk);
    }



    const win = [
        [196, 1800, 124, 200, 1, 2120],
        [3684, 1790, 120, 210, -1, 2120],
        [200, 1390, 118, 190, 1, 1700],
        [3690, 1380, 118, 196, -1, 1700],
        [196, 962, 124, 206, 1, 1280],
        [3690, 958, 118, 206, -1, 1280],
        [612, 600, 132, 200, 1, 860],
        [3234, 596, 134, 206, -1, 860],
    ];
    for (let i = 0; i < win.length; i++) {
        const w = win[i];
        c.windows.push(w[0], w[1], w[2], w[3], w[4], w[5]);
    }




    const lamp = [
        [520, 1870],
        [1560, 1866],
        [2400, 1874],
        [3500, 1868],
        [480, 1472],
        [1400, 1468],
        [1900, 1476],
        [2900, 1470],
        [300, 1048],
        [1000, 1054],
        [1700, 1046],
        [2350, 1052],
        [3000, 1050],
        [900, 782],
        [2150, 778],
        [3150, 784],
    ];
    for (let i = 0; i < lamp.length; i++) {
        c.lamps.push(lamp[i][0], lamp[i][1], r() * 6.283);
    }


    for (let i = 0; i < SLABS.length; i++) {
        const s = SLABS[i];
        if (!(s.w <= 80 && s.h >= 120)) continue;
        const rad = 58 + r() * 40;
        c.webs.push(s.x - 2, s.y + 2, rad, 0);
        c.webs.push(s.x + s.w + 2, s.y + 2, rad * 0.86, Math.PI * 0.5);
    }

    c.webs.push(2300, 1760, 96, 0, 3812, 1760, 92, Math.PI * 0.5);
    c.webs.push(1000, 920, 88, 0, 3300, 920, 84, Math.PI * 0.5);



    const dr = [
        [430, 1756, 210],
        [960, 1756, 168],
        [2340, 1756, 240],
        [3500, 1756, 196],
        [420, 1336, 190],
        [1600, 1336, 232],
        [2100, 1336, 176],
        [3400, 1336, 214],
        [1260, 916, 220],
        [2400, 916, 186],
        [3100, 916, 236],
    ];
    for (let i = 0; i < dr.length; i++) {
        c.drapes.push(dr[i][0], dr[i][1], dr[i][2], 22 + r() * 16, r() * 6.283);
    }


    const rt = [
        [300, 1756, 120],
        [560, 1756, 168],
        [700, 1756, 96],
        [1000, 1756, 142],
        [1100, 1756, 110],
        [1560, 1756, 158],
        [1900, 1756, 124],
        [2500, 1756, 104],
        [3100, 1756, 150],
        [3300, 1756, 118],
        [3600, 1756, 92],
    ];
    for (let i = 0; i < rt.length; i++) {
        c.roots.push(rt[i][0], rt[i][1], rt[i][2], r() * 6.283, (r() * 2 - 1) * 18);
    }




    const pr = [
        [300, 1830, 88, 118, 0],
        [1900, 1810, 104, 136, 0],
        [3500, 1800, 96, 126, 0],
        [520, 1400, 84, 112, 0],
        [1850, 1396, 92, 122, 0],
        [1350, 976, 96, 126, 0],
        [2900, 984, 90, 118, 0],
        [1000, 1858, 74, 262, 1],
        [1900, 1438, 70, 262, 1],
        [1050, 1018, 72, 262, 1],
        [250, 1988, 132, 132, 2],
        [3600, 1996, 156, 124, 2],
        [2300, 1152, 128, 128, 2],
        [1000, 1572, 118, 128, 2],
        [3150, 1580, 112, 120, 2],
        [700, 780, 78, 80, 2],
        [2900, 780, 96, 80, 2],
    ];
    for (let i = 0; i < pr.length; i++) {
        const p = pr[i];
        c.props.push(p[0], p[1], p[2], p[3], p[4]);
    }




    const ar = [
        [844, 2120, 80, 166],
        [2224, 2120, 80, 166],
        [1044, 1700, 80, 166],
        [2184, 1700, 80, 166],
        [3324, 1700, 80, 166],
        [1174, 1280, 80, 166],
        [2684, 1360, 80, 166],
    ];
    for (let i = 0; i < ar.length; i++) {
        c.arches.push(ar[i][0], ar[i][1], ar[i][2], ar[i][3]);
    }


    for (let i = 0; i < 22; i++) {
        const x = 260 + r() * 3480;
        const y0 = 480 + r() * 1500;
        c.motes.push(x, y0, 260 + r() * 340, 14 + r() * 26, r() * 6.283, 1.4 + r() * 1.8);
    }


    c.fWebs.push(1500, 1762, 150, 0);
    c.fWebs.push(2620, 922, 138, Math.PI * 0.5);
    c.fWebs.push(3250, 1342, 128, 0);
    c.fBeams.push(1500, 1720, 900, 16);
    c.fBeams.push(2800, 1302, 780, 14);
    c.fBeams.push(640, 878, 640, 12);

    return c;
}

function cache() {
    if (!CACHE) CACHE = build();
    return CACHE;
}


function strokeSegs(ctx, segs) {
    ctx.beginPath();
    for (let i = 0; i < segs.length; i += 4) {
        ctx.moveTo(segs[i], segs[i + 1]);
        ctx.lineTo(segs[i + 2], segs[i + 3]);
    }
    ctx.stroke();
}


function flicker(t, ph) {
    const fast = Math.sin(t * 13.1 + ph) * 0.5 + 0.5;
    const slow = Math.sin(t * 2.7 + ph * 1.7);
    const gutter = slow < -0.72 ? 0.3 : 1;
    return (0.46 + 0.54 * fast) * gutter;
}



function drawHouse(ctx) {
    const C = cache();
    const W = WORLD_W,
        H = WORLD_H;


    ctx.fillStyle = PAL.void;
    ctx.fillRect(0, 0, W, H);



    for (let i = 0; i < ROOMS.length; i += 4) {
        ctx.fillStyle = i === 12 ? PAL.roomFar : PAL.roomNear;
        ctx.fillRect(ROOMS[i], ROOMS[i + 1], ROOMS[i + 2], ROOMS[i + 3]);

        ctx.fillStyle = PAL.skirt;
        ctx.fillRect(ROOMS[i], ROOMS[i + 1] + ROOMS[i + 3] - 30, ROOMS[i + 2], 30);
    }


    const win = C.windows;
    for (let i = 0; i < win.length; i += 6) {
        const x = win[i],
            y = win[i + 1],
            w = win[i + 2],
            h = win[i + 3];
        const dir = win[i + 4],
            fy = win[i + 5];
        const arch = w * 0.5;

        const drop = fy - (y + h);
        const slide = dir * 210;
        ctx.fillStyle = PAL.moon;
        ctx.beginPath();
        ctx.moveTo(x - 6, y + h);
        ctx.lineTo(x + w + 6, y + h);
        ctx.lineTo(x + w + slide + 96, y + h + drop);
        ctx.lineTo(x + slide - 96, y + h + drop);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PAL.moonCore;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.24, y + h);
        ctx.lineTo(x + w * 0.76, y + h);
        ctx.lineTo(x + w * 0.76 + slide + 22, y + h + drop);
        ctx.lineTo(x + w * 0.24 + slide - 22, y + h + drop);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = PAL.glass;
        ctx.beginPath();
        ctx.moveTo(x, y + h);
        ctx.lineTo(x, y + arch);
        ctx.quadraticCurveTo(x + arch, y - arch * 0.4, x + w, y + arch);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = PAL.frame;
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = PAL.prop;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5, y + arch * 0.2);
        ctx.lineTo(x + w * 0.5, y + h);
        ctx.moveTo(x, y + h * 0.62);
        ctx.lineTo(x + w, y + h * 0.62);
        ctx.moveTo(x + 4, y + h * 0.34);
        ctx.lineTo(x + w * 0.62, y + h * 0.5);
        ctx.stroke();
    }


    const ar = C.arches;
    ctx.strokeStyle = PAL.frame;
    ctx.lineWidth = 8;
    ctx.beginPath();
    for (let i = 0; i < ar.length; i += 4) {
        const cx = ar[i],
            fy = ar[i + 1],
            hw = ar[i + 2],
            hh = ar[i + 3];
        ctx.moveTo(cx - hw, fy);
        ctx.lineTo(cx - hw, fy - hh * 0.62);
        ctx.quadraticCurveTo(cx, fy - hh * 1.24, cx + hw, fy - hh * 0.62);
        ctx.lineTo(cx + hw, fy);
    }
    ctx.stroke();


    const pr = C.props;
    for (let i = 0; i < pr.length; i += 5) {
        const x = pr[i],
            y = pr[i + 1],
            w = pr[i + 2],
            h = pr[i + 3],
            kind = pr[i + 4];
        ctx.fillStyle = PAL.prop;
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = PAL.frame;
        ctx.lineWidth = kind === 0 ? 7 : 5;
        ctx.strokeRect(x, y, w, h);
        if (kind === 0) {

            ctx.fillStyle = PAL.face;
            ctx.beginPath();
            ctx.ellipse(x + w * 0.5, y + h * 0.42, w * 0.22, h * 0.2, 0, 0, 6.283);
            ctx.fill();
        } else if (kind === 1) {

            ctx.strokeStyle = PAL.frame;
            ctx.lineWidth = 9;
            ctx.beginPath();
            ctx.moveTo(x - 8, y + h * 0.3);
            ctx.lineTo(x + w + 8, y + h * 0.42);
            ctx.moveTo(x - 8, y + h * 0.72);
            ctx.lineTo(x + w + 8, y + h * 0.6);
            ctx.stroke();
        } else {
            ctx.strokeStyle = PAL.frame;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + w, y + h);
            ctx.moveTo(x + w, y);
            ctx.lineTo(x, y + h);
            ctx.stroke();
        }
    }
}


export default {
    name: N_('THE HOLLOW'),
    music: 'scary',
    world: {
        w: WORLD_W,
        h: WORLD_H
    },
    slabs: SLABS,
    spawns: SPAWNS,




    stims: [{
        x: 1480,
        y: 2120
    }, {
        x: 2095,
        y: 1700
    }],
    zones: [],
    cannons: [],

    occlusion: true,
    beaconInterval: 10,
    opaqueBack: true,

    palette: {
        accent: PAL.accent,
        fog: '#0a0d15',
        lamp: '#ffb068',
        moon: '#b6cbf2',
    },







    drawBack(ctx, game, map) {
        const C = cache();
        const t = (game && game.time && game.time.elapsed) || 0;
        const W = map.world.w,
            H = map.world.h;

        ctx.save();



        bakedLayer(ctx, game, map && map.name, 'house', 0, 0, W, H, 1, drawHouse);


        const rts = C.roots;
        ctx.strokeStyle = PAL.root;
        ctx.lineCap = 'round';
        for (let i = 0; i < rts.length; i += 5) {
            const x = rts[i],
                y = rts[i + 1],
                len = rts[i + 2];
            const kink = rts[i + 4];
            const reach = Math.abs(kink) + 60;
            if (!inCull(game, x - reach, y - 10, reach * 2, len + 20)) continue;
            const sway = Math.sin(t * 0.5 + rts[i + 3]) * 9;
            ctx.lineWidth = 9;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.quadraticCurveTo(x + kink, y + len * 0.55, x + sway + kink * 0.4, y + len);
            ctx.stroke();
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(x + kink * 0.5, y + len * 0.5);
            ctx.lineTo(x + kink * 0.5 + sway * 1.4 - 16, y + len * 0.86);
            ctx.stroke();
        }
        ctx.lineCap = 'butt';


        const dp = C.drapes;
        for (let i = 0; i < dp.length; i += 5) {
            const x = dp[i],
                y = dp[i + 1],
                len = dp[i + 2],
                hw = dp[i + 3];
            if (!inCull(game, x - hw - 12, y - 4, hw * 2 + 24, len + 8)) continue;
            const sway = Math.sin(t * 0.42 + dp[i + 4]) * 7;
            ctx.fillStyle = PAL.drape;
            ctx.beginPath();
            ctx.moveTo(x - hw, y);
            ctx.lineTo(x + hw, y);
            ctx.lineTo(x + hw * 0.7 + sway, y + len * 0.72);
            ctx.lineTo(x + hw * 0.2 + sway, y + len * 0.52);
            ctx.lineTo(x - hw * 0.1 + sway, y + len);
            ctx.lineTo(x - hw * 0.8 + sway * 0.6, y + len * 0.64);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = PAL.drapeEdge;
            ctx.lineWidth = 3;
            ctx.stroke();
        }


        const wb = C.webs;
        ctx.strokeStyle = PAL.web;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < wb.length; i += 4) {
            const x = wb[i],
                y = wb[i + 1],
                rad = wb[i + 2],
                a0 = wb[i + 3];
            if (!inCull(game, x - rad - 2, y - rad - 2, rad * 2 + 4, rad * 2 + 4)) continue;
            for (let k = 1; k <= 3; k++) {
                const rr = rad * (k / 3);
                ctx.moveTo(x + Math.cos(a0) * rr, y + Math.sin(a0) * rr);
                ctx.arc(x, y, rr, a0, a0 + Math.PI * 0.5);
            }
            for (let k = 0; k <= 4; k++) {
                const a = a0 + (Math.PI * 0.5) * (k / 4);
                ctx.moveTo(x, y);
                ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
            }
        }
        ctx.stroke();



        const lp = C.lamps;
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < lp.length; i += 3) {
            const x = lp[i],
                y = lp[i + 1];
            if (!inCull(game, x - 134, y - 134, 268, 268)) continue;
            const f = flicker(t, lp[i + 2]);
            ctx.fillStyle = PAL.lamp;
            ctx.globalAlpha = 0.05 * f;
            ctx.beginPath();
            ctx.arc(x, y, 132, 0, 6.283);
            ctx.fill();
            ctx.globalAlpha = 0.08 * f;
            ctx.beginPath();
            ctx.arc(x, y, 66, 0, 6.283);
            ctx.fill();
            ctx.globalAlpha = 0.30 * f;
            ctx.beginPath();
            ctx.arc(x, y, 13, 0, 6.283);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';

        ctx.strokeStyle = PAL.prop;
        ctx.lineWidth = 6;
        ctx.beginPath();
        for (let i = 0; i < lp.length; i += 3) {
            ctx.moveTo(lp[i] - 16, lp[i + 1] + 16);
            ctx.lineTo(lp[i], lp[i + 1] + 4);
            ctx.lineTo(lp[i] + 16, lp[i + 1] + 16);
        }
        ctx.stroke();

        ctx.restore();
    },










    drawFront(ctx, game, map) {
        const C = cache();
        const t = (game && game.time && game.time.elapsed) || 0;
        const slabs = map.slabs;

        ctx.save();


        ctx.strokeStyle = PAL.mortar;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < slabs.length && i < C.tex.length; i++) {
            const s = slabs[i];
            if (!s) continue;
            const bx = s.x + (s.ox || 0),
                by = s.y + (s.oy || 0);
            const seg = C.tex[i];
            for (let j = 0; j < seg.length; j += 4) {
                ctx.moveTo(bx + seg[j], by + seg[j + 1]);
                ctx.lineTo(bx + seg[j + 2], by + seg[j + 3]);
            }
        }
        ctx.stroke();


        ctx.strokeStyle = PAL.crack;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < slabs.length && i < C.cracks.length; i++) {
            const s = slabs[i];
            if (!s) continue;
            const bx = s.x + (s.ox || 0),
                by = s.y + (s.oy || 0);
            const crk = C.cracks[i];
            for (let j = 0; j < crk.length; j += 4) {
                ctx.moveTo(bx + crk[j], by + crk[j + 1]);
                ctx.lineTo(bx + crk[j + 2], by + crk[j + 3]);
            }
        }
        ctx.stroke();


        ctx.fillStyle = PAL.grime;
        for (let i = 0; i < slabs.length; i++) {
            const s = slabs[i];
            if (!s || s.h < 40) continue;
            const bx = s.x + (s.ox || 0),
                by = s.y + (s.oy || 0);
            ctx.fillRect(bx + 2, by + s.h - 14, s.w - 4, 12);
        }


        const fb = C.fBeams;
        ctx.fillStyle = PAL.beam;
        for (let i = 0; i < fb.length; i += 4) {
            ctx.fillRect(fb[i], fb[i + 1], fb[i + 2], fb[i + 3]);
        }


        const fw = C.fWebs;
        ctx.strokeStyle = PAL.webFront;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < fw.length; i += 4) {
            const x = fw[i],
                y = fw[i + 1],
                rad = fw[i + 2],
                a0 = fw[i + 3];
            for (let k = 1; k <= 4; k++) {
                const rr = rad * (k / 4);
                ctx.moveTo(x + Math.cos(a0) * rr, y + Math.sin(a0) * rr);
                ctx.arc(x, y, rr, a0, a0 + Math.PI * 0.5);
            }
            for (let k = 0; k <= 5; k++) {
                const a = a0 + (Math.PI * 0.5) * (k / 5);
                ctx.moveTo(x, y);
                ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
            }
        }
        ctx.stroke();


        const mo = C.motes;
        ctx.fillStyle = PAL.dust;
        ctx.beginPath();
        for (let i = 0; i < mo.length; i += 6) {
            const span = mo[i + 2];
            const fall = (t * 21 + mo[i + 4] * 90) % span;
            const x = mo[i] + Math.sin(t * 0.55 + mo[i + 4]) * mo[i + 3];
            const y = mo[i + 1] + fall;
            ctx.moveTo(x + mo[i + 5], y);
            ctx.arc(x, y, mo[i + 5], 0, 6.283);
        }
        ctx.fill();

        ctx.restore();
    },
};
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */







































import {
    N_
} from '../../i18n.js';
import {
    hash,
    once,
    sky,
    glow,
    motes,
    makeMotes,
    frame,
} from './vanilla-kit.js';
import {
    bakedLayer
} from '../../render/bake.js';




let _seed = 0x1D0D5 | 0;

const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4000,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;
const GUTTER = 220;
const SUN_X = MID,
    SUN_Y = 300;
const BRK0 = 1700,
    BRK1 = 2300;
const BRK_R = (BRK1 - BRK0) * 1.63;








const PAL = {
    accent: '#7fc4e8',
    slab: '#cfe0ea',
    slabShade: '#8fa7bb',

    skyZenith: '#0b2545',
    skyHigh: '#1d527d',
    skyMid: '#4682a8',
    skyLow: '#7fadc6',
    skyHaze: '#b8cbd0',
    skyFloor: '#d8c9ac',

    sunCore: 'rgba(255,250,228,0.95)',
    sunHalo: 'rgba(255,232,176,0.30)',





    farShade: 'rgba(150,174,196,0.42)',
    farBody: 'rgba(178,198,214,0.48)',
    farLit: 'rgba(206,222,234,0.40)',
    midShade: 'rgba(126,152,178,0.55)',
    midBody: 'rgba(170,192,210,0.62)',
    midLit: 'rgba(210,226,238,0.55)',
    nearShade: 'rgba(104,134,164,0.72)',
    nearBody: 'rgba(160,184,205,0.80)',
    nearLit: 'rgba(206,224,238,0.72)',

    seat: 'rgba(96,130,162,0.40)',
    gulf: 'rgba(10,36,68,0.62)',
    chasm: 'rgba(8,26,50,0.78)',

    body: '#d2e6f2',
    bodyDeep: '#a4c0d2',
    bodyDark: '#5d7c96',
    lip: '#ffffff',
    lipWarm: '#fff8e6',
    lipUnder: 'rgba(58,88,116,0.92)',
    billow: 'rgba(255,255,255,0.16)',
    billowShade: 'rgba(122,152,178,0.55)',
    billowIn: 'rgba(126,158,186,0.13)',
    rime: 'rgba(255,255,255,0.85)',
    vapour: 'rgba(240,249,254,0.18)',
    fall: 'rgba(226,240,250,0.20)',

    wisp: 'rgba(238,247,252,0.9)',
    mote: 'rgba(255,250,224,0.42)',
    bird: 'rgba(30,54,80,0.50)',
    fore: 'rgba(230,242,250,0.10)',
    edge: 'rgba(255,214,150,0.16)',
};














const SLABS = [];
const KIND = [];
const mirror = (s) => ({
    x: W - s.x - s.w,
    y: s.y,
    w: s.w,
    h: s.h
});

function pair(s, kind) {
    SLABS.push({
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h
    });
    KIND.push(kind);
    SLABS.push(mirror(s));
    KIND.push(kind);
    return SLABS.length - 2;
}

function single(s, kind) {
    SLABS.push({
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h
    });
    KIND.push(kind);
    return SLABS.length - 1;
}

single({
    x: GUTTER,
    y: FLOOR,
    w: W - GUTTER * 2,
    h: 300
}, 'floor');
pair({
    x: 220,
    y: 1120,
    w: 140,
    h: 1080
}, 'spire');
pair({
    x: 420,
    y: 1840,
    w: 580,
    h: 360
}, 'deck');
pair({
    x: 380,
    y: 1660,
    w: 280,
    h: 30
}, 'shelf');
pair({
    x: 780,
    y: 1480,
    w: 280,
    h: 30
}, 'shelf');
pair({
    x: 380,
    y: 1300,
    w: 280,
    h: 30
}, 'shelf');
pair({
    x: 720,
    y: 1120,
    w: 540,
    h: 40
}, 'terrace');
pair({
    x: 1060,
    y: 2020,
    w: 200,
    h: 180
}, 'block');
pair({
    x: 1100,
    y: 1660,
    w: 320,
    h: 30
}, 'shelf');
pair({
    x: 1280,
    y: 1840,
    w: 200,
    h: 30
}, 'shelf');
pair({
    x: 1300,
    y: 1480,
    w: 240,
    h: 30
}, 'shelf');
pair({
    x: 1440,
    y: 1300,
    w: 260,
    h: 30
}, 'shelf');
pair({
    x: 1500,
    y: 2020,
    w: 200,
    h: 180
}, 'block');
single({
    x: 1740,
    y: 1120,
    w: 520,
    h: 44
}, 'bridge');

const SPAWN_TOP = 1840;












const CLEAR = 1320;


function mass(out, cx, cy, rw, rh, n, rMin, rMax) {
    for (let i = 0; i < n; i++) {
        const a = rnd() * TAU,
            u = Math.sqrt(rnd());
        let x = cx + Math.cos(a) * rw * u;
        if (x > CLEAR) x = CLEAR - (x - CLEAR) * 0.5;
        out.push(x, cy + Math.sin(a) * rh * u * 0.8 - rh * 0.1, rr(rMin, rMax));
    }
}

function bothWays(half) {
    const out = half.slice();
    for (let i = 0; i < half.length; i += 3) out.push(W - half[i], half[i + 1], half[i + 2]);
    return new Float32Array(out);
}






const BANK_FAR = (() => {
    const a = [];
    for (let i = 0; i < 4; i++) mass(a, 40 + i * 400, 1620 + rr(-70, 70), 300, 130, 15, 72, 150);
    mass(a, 660, 1170, 210, 400, 22, 62, 128);
    mass(a, 1180, 1390, 160, 300, 16, 58, 116);
    mass(a, 200, 1400, 150, 250, 12, 56, 108);
    return bothWays(a);
})();


const BANK_MID = (() => {
    const a = [];
    for (let i = 0; i < 4; i++) mass(a, -40 + i * 420, 1900 + rr(-60, 60), 290, 135, 15, 66, 140);
    mass(a, 400, 1440, 240, 450, 25, 64, 136);
    mass(a, 1060, 1690, 170, 320, 17, 58, 120);
    return bothWays(a);
})();


const BANK_NEAR = (() => {
    const a = [];
    mass(a, 520, 1700, 290, 580, 38, 66, 142);
    for (let i = 0; i < 3; i++) mass(a, 40 + i * 520, 2160 + rr(-40, 40), 300, 125, 15, 68, 140);
    mass(a, CLEAR - 120, 2100, 180, 120, 12, 56, 112);
    return bothWays(a);
})();





const RAYS = new Float32Array([
    0.00, 76, 620, 1.00, 0.0,
    0.13, 44, 330, 0.60, 1.2,
    0.28, 34, 260, 0.46, 2.5,
    0.44, 28, 210, 0.36, 3.8,
    0.60, 22, 170, 0.28, 5.1,
    0.78, 18, 140, 0.20, 6.0,
]);



const WISPS = (() => {
    const a = [];
    for (let i = 0; i < 22; i++) {
        a.push(
            200 + rnd() * 2020,
            170 + rnd() * 380,
            6 + rnd() * 13,
            14 + rnd() * 34,
            rnd(),
            0.05 + rnd() * 0.11,
            0.15 + rnd() * 0.85,
        );
    }
    return new Float32Array(a);
})();


const FALLS = (() => {
    const a = [];
    for (let i = 0; i < SLABS.length; i++) {
        const k = KIND[i];
        if (k === 'floor' || k === 'spire') continue;
        const n = k === 'shelf' ? 2 : 3;
        for (let q = 0; q < n; q++) {
            a.push(i, 0.12 + (q + rnd() * 0.6) / (n + 0.4), 62 + rnd() * 72, 46 + rnd() * 74,
                3.4 + rnd() * 3.6, rnd() * 8);
        }
    }
    return new Float32Array(a);
})();


const FLOCKS = (() => {
    const a = [];
    for (let q = 0; q < 2; q++) {
        const x = 760 + q * 520,
            y = 700 + q * 330;
        for (const sx of [x, W - x]) a.push(sx, y, 420 + rnd() * 260, 60 + rnd() * 70, 0.08 + rnd() * 0.07, rnd() * TAU, 4 + ((rnd() * 3) | 0));
    }
    return new Float32Array(a);
})();


const MOTES = makeMotes(W, H, 64, 0x0C10D5, 1.4, 4.2);


const SPILL = (() => {
    const a = [];
    for (let i = 0; i < 14; i++) {
        const left = i < 7;
        a.push(left ? rr(60, GUTTER - 10) : rr(W - GUTTER + 10, W - 60),
            rr(2180, 2320), rr(14, 46), rr(120, 420), rr(2.4, 5.6), rnd() * 8);
    }
    return new Float32Array(a);
})();













const SURF = SLABS.map((s, i) => {
    const k = KIND[i];
    const thin = s.h <= 46;
    const d = {};




    if (k !== 'floor') {
        const a = [];
        const step = thin ? 40 : 62;
        for (let x = step * 0.5; x < s.w + step * 0.4; x += step * (0.72 + rnd() * 0.36)) {
            a.push(Math.min(x, s.w + 6), (thin ? 20 : 36) * (0.78 + rnd() * 0.5));
        }
        d.belly = new Float32Array(a);
    } else d.belly = new Float32Array(0);



    if (s.h >= 150) {
        const a = [];
        for (let y = 42; y < s.h - 14; y += 56 * (0.76 + rnd() * 0.4)) a.push(y, 22 * (0.7 + rnd() * 0.7));
        d.flank = new Float32Array(a);
    } else d.flank = new Float32Array(0);



    {
        const a = [];
        for (let x = 16; x < s.w + 10; x += 44 * (0.7 + rnd() * 0.5)) a.push(Math.min(x, s.w + 4), 6 + rnd() * 7);
        d.crown = new Float32Array(a);
    }



    {
        const a = [];
        const n = k === 'floor' ? 26 : k === 'spire' ? 12 : k === 'deck' ? 9 : thin ? Math.max(2, (s.w / 140) | 0) : 4;
        const deep = Math.min(s.h, k === 'floor' ? 250 : s.h);
        for (let q = 0; q < n; q++) {
            const r = thin ? rr(9, Math.max(10, s.h * 0.5)) : rr(24, Math.min(74, Math.max(25, deep * 0.4)));
            a.push(rr(r * 0.4, Math.max(r * 0.4 + 1, s.w - r * 0.4)),
                rr(16 + r * 0.3, Math.max(18 + r * 0.3, deep - r * 0.3)), r);
        }
        d.lobes = new Float32Array(a);
    }


    {
        const a = [];
        for (let x = 10; x < s.w - 8; x += 24 * (0.6 + rnd() * 0.9)) a.push(x, 5 + rnd() * 7, 1 + rnd() * 2.4);
        d.rime = new Float32Array(a);
    }
    return d;
});


const SUNLIT = SLABS.map((s) => {
    const cx = s.x + s.w * 0.5;
    const reach = 300 + (s.y - SUN_Y) * 0.22;
    return Math.max(0, 1 - Math.abs(cx - MID) / reach);
});






const SKY_STOPS = [
    [0, PAL.skyZenith],
    [0.14, PAL.skyHigh],
    [0.38, PAL.skyMid],
    [0.62, PAL.skyLow],
    [0.84, PAL.skyHaze],
    [1, PAL.skyFloor],
];

function cache(map) {
    return once(map, () => ({}));
}

function grad(ctx, c, key, build) {
    const stamp = key + '$ctx';
    if (c[stamp] !== ctx) {
        c[key] = build(ctx);
        c[stamp] = ctx;
    }
    return c[key];
}

function rayGrad(ctx, c) {
    return grad(ctx, c, 'ray', (g) => {
        const lg = g.createLinearGradient(0, SUN_Y, 0, FLOOR + 60);
        lg.addColorStop(0, 'rgba(255,248,224,0.00)');
        lg.addColorStop(0.08, 'rgba(255,246,222,0.30)');
        lg.addColorStop(0.42, 'rgba(255,240,206,0.20)');
        lg.addColorStop(1, 'rgba(255,240,206,0)');
        return lg;
    });
}

function gulfGrad(ctx, c) {
    return grad(ctx, c, 'gulf', (g) => {
        const rg = g.createRadialGradient(MID, 1760, 0, MID, 1760, BRK_R);
        rg.addColorStop(0, PAL.gulf);
        rg.addColorStop(0.55, 'rgba(14,44,78,0.30)');
        rg.addColorStop(1, 'rgba(14,44,78,0)');
        return rg;
    });
}


function bodyGrad(ctx, c) {
    return grad(ctx, c, 'body', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, 'rgba(255,255,255,0.72)');
        lg.addColorStop(0.16, 'rgba(240,250,255,0.26)');
        lg.addColorStop(0.55, 'rgba(150,180,204,0.16)');
        lg.addColorStop(1, 'rgba(78,108,138,0.48)');
        return lg;
    });
}

function poolGrad(ctx, c) {
    return grad(ctx, c, 'pool', (g) => {
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        rg.addColorStop(0, 'rgba(255,246,214,0.42)');
        rg.addColorStop(0.45, 'rgba(255,238,190,0.13)');
        rg.addColorStop(1, 'rgba(255,232,176,0)');
        return rg;
    });
}

function chasmGrad(ctx, c, side) {
    return grad(ctx, c, 'chasm' + side, (g) => {
        const lg = side ?
            g.createLinearGradient(W - GUTTER, 0, W, 0) :
            g.createLinearGradient(GUTTER, 0, 0, 0);
        lg.addColorStop(0, 'rgba(10,30,56,0)');
        lg.addColorStop(0.55, 'rgba(10,30,56,0.42)');
        lg.addColorStop(1, PAL.chasm);
        return lg;
    });
}










function lobePath(ctx, a, ox, oy, k, cx0, cx1) {
    const cull = cx1 !== undefined;
    ctx.beginPath();
    for (let i = 0; i < a.length; i += 3) {
        const r = a[i + 2] * k,
            x = ox + a[i];
        if (cull && (x + r < cx0 || x - r > cx1)) continue;
        const y = oy + a[i + 1];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
    }
}













function drawBank(ctx, game, map, key, a, v, camX, p, t, phase, shade, body, lit) {
    const dx = (camX - MID) * p + Math.sin(t * 0.045 + phase) * (26 + p * 90);
    const dy = Math.sin(t * 0.031 + phase * 1.7) * (5 + p * 14);
    const rise = 22 + p * 150;
    const b = bankBox(a, rise);
    ctx.save();
    ctx.translate(dx, dy);
    bakedLayer(ctx, game, map && map.name, key, b.x, b.y, b.w, b.h, 0.75, (c) => {
        c.fillStyle = shade;
        lobePath(c, a, 0, 0, 1);
        c.fill();
        c.fillStyle = body;
        lobePath(c, a, 0, -rise, 1);
        c.fill();
        c.fillStyle = lit;
        lobePath(c, a, 0, -rise * 2.4, 0.97);
        c.fill();
    });
    ctx.restore();
}


const _bankBox = new Map();

function bankBox(a, rise) {
    let b = _bankBox.get(a);
    if (b) return b;
    let x0 = 1e9,
        y0 = 1e9,
        x1 = -1e9,
        y1 = -1e9;
    for (let i = 0; i < a.length; i += 3) {
        const r = a[i + 2];
        x0 = Math.min(x0, a[i] - r);
        x1 = Math.max(x1, a[i] + r);
        y0 = Math.min(y0, a[i + 1] - r - rise * 2.4);
        y1 = Math.max(y1, a[i + 1] + r);
    }
    b = {
        x: Math.floor(x0) - 4,
        y: Math.floor(y0) - 4,
        w: Math.ceil(x1 - x0) + 8,
        h: Math.ceil(y1 - y0) + 8
    };
    _bankBox.set(a, b);
    return b;
}





function paintRays(c) {
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = rayGrad(c, {});
    for (let i = 0; i < RAYS.length; i += 5) {
        const w0 = RAYS[i + 1],
            w1 = RAYS[i + 2],
            a0 = RAYS[i];
        c.globalAlpha = RAYS[i + 3];
        c.beginPath();
        for (let sgn = 1; sgn >= -1; sgn -= 2) {
            const a = sgn * a0;
            const L = (FLOOR + 60 - SUN_Y) / Math.cos(a);
            const ex = SUN_X + Math.sin(a) * L,
                ey = FLOOR + 60;
            const px = Math.cos(a),
                py = -Math.sin(a);
            c.moveTo(SUN_X - px * w0 * 0.5, SUN_Y - py * w0 * 0.5);
            c.lineTo(SUN_X + px * w0 * 0.5, SUN_Y + py * w0 * 0.5);
            c.lineTo(ex + px * w1 * 0.5, ey + py * w1 * 0.5);
            c.lineTo(ex - px * w1 * 0.5, ey - py * w1 * 0.5);
            c.closePath();
            if (a0 === 0) break;
        }
        c.fill();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
}







function scallopH(ctx, b, x, yFlat, yBump, up) {
    if (!b.length) return;
    ctx.beginPath();
    ctx.moveTo(x + b[0] - b[1], yFlat);
    ctx.lineTo(x + b[b.length - 2] + b[b.length - 1], yFlat);
    for (let i = b.length - 2; i >= 0; i -= 2) {
        ctx.arc(x + b[i], yBump, b[i + 1], 0, Math.PI, up);
    }
    ctx.closePath();
}


function scallopV(ctx, b, xFlat, xBump, y, side) {
    if (!b.length) return;
    ctx.beginPath();
    ctx.moveTo(xFlat, y + b[0] - b[1]);
    ctx.lineTo(xFlat, y + b[b.length - 2] + b[b.length - 1]);
    for (let i = b.length - 2; i >= 0; i -= 2) {
        ctx.arc(xBump, y + b[i], b[i + 1], Math.PI * 0.5, Math.PI * 1.5, side > 0);
    }
    ctx.closePath();
}


function streak(ctx, x, y, len, h) {
    ctx.moveTo(x + len, y);
    ctx.ellipse(x, y, len, h, 0, 0, TAU);
}

const VR = {
    x0: 0,
    y0: 0,
    x1: W,
    y1: H
};

function viewRect(game) {
    const cam = game && game.camera;
    if (!cam || typeof cam.x !== 'number') {
        VR.x0 = 0;
        VR.y0 = 0;
        VR.x1 = W;
        VR.y1 = H;
        return VR;
    }
    const z = cam.zoomEff || cam.zoom || 1;
    const vw = ((game.view && game.view.w) || 1920) / (2 * z) + 240;
    const vh = ((game.view && game.view.h) || 1080) / (2 * z) + 240;
    VR.x0 = cam.x - vw;
    VR.x1 = cam.x + vw;
    VR.y0 = cam.y - vh;
    VR.y1 = cam.y + vh;
    return VR;
}









const SC_PAD = 80;

function slabSeat(ctx, s, x, y) {
    ctx.fillStyle = PAL.seat;
    ctx.fillRect(x - 9, y - 6, s.w + 18, s.h + 26);
}



function slabMass(ctx, d, s, x, y) {
    const bot = y + s.h;
    if (d.belly.length) {
        ctx.fillStyle = PAL.billowShade;
        scallopH(ctx, d.belly, x, y + s.h * 0.4, bot + 4, false);
        ctx.fill();
        ctx.fillStyle = PAL.bodyDeep;
        scallopH(ctx, d.belly, x, y + s.h * 0.4, bot - 6, false);
        ctx.fill();
    }
    if (d.flank.length) {
        ctx.fillStyle = PAL.billowShade;
        scallopV(ctx, d.flank, x + s.w * 0.6, x + 2, y, -1);
        ctx.fill();
        scallopV(ctx, d.flank, x + s.w * 0.4, x + s.w - 2, y, 1);
        ctx.fill();
        ctx.fillStyle = PAL.bodyDeep;
        scallopV(ctx, d.flank, x + s.w * 0.6, x + 10, y, -1);
        ctx.fill();
        scallopV(ctx, d.flank, x + s.w * 0.4, x + s.w - 10, y, 1);
        ctx.fill();
    }
}

function drawSlabClouds(ctx, game, map, t) {
    const slabs = map.slabs;
    const n = Math.min(SLABS.length, map.staticSlabCount || SLABS.length, slabs.length);
    const v = viewRect(game);




    if (map.transition && map.transition.done) {
        const owner = map.name;
        for (let i = 0; i < n; i++) {
            const s = slabs[i];
            if (s.x > v.x1 + 140 || s.x + s.w < v.x0 - 140 || s.y > v.y1 + 140 || s.y + s.h < v.y0 - 140) continue;
            bakedLayer(ctx, game, owner, 'sc' + i, s.x - SC_PAD, s.y - SC_PAD, s.w + 2 * SC_PAD, s.h + 2 * SC_PAD, 1,
                (c) => {
                    slabSeat(c, s, s.x, s.y);
                    slabMass(c, SURF[i], s, s.x, s.y);
                });
        }
    } else {
        ctx.fillStyle = PAL.seat;
        for (let i = 0; i < n; i++) {
            const s = slabs[i],
                x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (x > v.x1 || x + s.w < v.x0 || y > v.y1 || y + s.h < v.y0) continue;
            ctx.fillRect(x - 9, y - 6, s.w + 18, s.h + 26);
        }
        for (let i = 0; i < n; i++) {
            const s = slabs[i],
                x = s.x + (s.ox || 0),
                y = s.y + (s.oy || 0);
            if (x > v.x1 + 140 || x + s.w < v.x0 - 140 || y > v.y1 + 140 || y + s.h < v.y0 - 140) continue;
            slabMass(ctx, SURF[i], s, x, y);
        }
    }


    ctx.fillStyle = PAL.vapour;
    for (let i = 0; i < n; i++) {
        const s = slabs[i],
            x = s.x + (s.ox || 0),
            y = s.y + (s.oy || 0);
        if (x > v.x1 || x + s.w < v.x0 || y > v.y1 || y < v.y0 - 80) continue;
        const d = SURF[i];
        const breathe = 0.86 + 0.14 * Math.sin(t * 0.6 + i);
        scallopH(ctx, d.crown, x, y + 10, y + 2, true);
        ctx.globalAlpha = breathe;
        ctx.fill();
    }
    ctx.globalAlpha = 1;


    ctx.fillStyle = PAL.fall;
    ctx.beginPath();
    for (let q = 0; q < FALLS.length; q += 6) {
        const s = slabs[FALLS[q] | 0];
        if (!s) continue;
        const x = s.x + (s.ox || 0) + s.w * FALLS[q + 1];
        if (x < v.x0 - 60 || x > v.x1 + 60) continue;
        const y0 = s.y + (s.oy || 0) + s.h - 4;
        const ph = ((t + FALLS[q + 5]) % FALLS[q + 4]) / FALLS[q + 4];
        const len = FALLS[q + 3] * Math.sin(Math.PI * ph);
        const w0 = FALLS[q + 2] * (0.5 + 0.5 * Math.sin(Math.PI * ph));
        ctx.moveTo(x - w0 * 0.5, y0);
        ctx.lineTo(x + w0 * 0.5, y0);
        ctx.quadraticCurveTo(x + w0 * 0.44, y0 + len * 0.78, x + w0 * 0.17, y0 + len);
        ctx.quadraticCurveTo(x, y0 + len + w0 * 0.16, x - w0 * 0.17, y0 + len);
        ctx.quadraticCurveTo(x - w0 * 0.44, y0 + len * 0.78, x - w0 * 0.5, y0);
        ctx.closePath();
    }
    ctx.fill();
}









function drawSlabTops(ctx, game, map, t) {
    const slabs = map.slabs;
    const n = Math.min(SLABS.length, map.staticSlabCount || SLABS.length, slabs.length);
    const v = viewRect(game);
    const c = cache(map);
    const pool = poolGrad(ctx, c);

    for (let i = 0; i < n; i++) {
        const s = slabs[i];
        const x = s.x + (s.ox || 0),
            y = s.y + (s.oy || 0);
        if (y > H || x > v.x1 || x + s.w < v.x0 || y > v.y1 || y + s.h < v.y0) continue;
        const k = KIND[i],
            d = SURF[i],
            w = s.w,
            h = s.h;
        const thin = h <= 46;


        ctx.fillStyle = PAL.body;
        ctx.fillRect(x, y + 3, w, h - 3);


        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y + 3, w, h - 3);
        ctx.clip();



        ctx.fillStyle = PAL.billowIn;
        lobePath(ctx, d.lobes, x, y, 1);
        ctx.fill();
        ctx.fillStyle = PAL.billow;
        lobePath(ctx, d.lobes, x, y - (thin ? 5 : 20), 1);
        ctx.fill();


        ctx.save();
        ctx.translate(x, y + 3);
        ctx.scale(1, h - 3);
        ctx.fillStyle = bodyGrad(ctx, c);
        ctx.fillRect(0, 0, w, 1);
        ctx.restore();

        if (k === 'floor') {

            ctx.fillStyle = 'rgba(146,176,200,0.24)';
            for (let q = 0; q < 6; q++) ctx.fillRect(x, y + 44 + q * 40, w, 12 + q * 4);
            ctx.fillStyle = 'rgba(70,104,136,0.30)';
            ctx.fillRect(x, y + 210, w, h - 210);
        } else if (k === 'spire') {

            ctx.fillStyle = 'rgba(255,255,255,0.30)';
            ctx.fillRect(x + 6, y + 8, w * 0.34, h - 12);
            ctx.fillStyle = 'rgba(120,152,180,0.26)';
            ctx.fillRect(x + w * 0.66, y + 8, w * 0.34, h - 12);
            ctx.fillStyle = 'rgba(96,130,160,0.16)';
            for (let q = 1; q < 8; q++) ctx.fillRect(x, y + q * 136, w, 6);
        } else if (k === 'deck') {

            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.fillRect(x + 8, y + 10, w - 16, 26);
            ctx.fillStyle = 'rgba(94,128,160,0.24)';
            ctx.fillRect(x, y + h - 96, w, 96);
        } else if (k === 'bridge') {


            ctx.fillStyle = 'rgba(255,255,255,0.34)';
            ctx.fillRect(x + 10, y + 8, w - 20, h - 20);
            ctx.fillStyle = 'rgba(128,160,188,0.22)';
            for (let bx = x + 46; bx < x + w - 30; bx += 66) ctx.fillRect(bx, y + 12, 7, h - 20);
        } else if (k === 'block') {
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.fillRect(x + 8, y + 10, w - 16, 22);
            ctx.fillStyle = 'rgba(94,128,160,0.22)';
            ctx.fillRect(x, y + h - 60, w, 60);
        }
        ctx.restore();


        ctx.fillStyle = PAL.bodyDark;
        ctx.fillRect(x, y + h - (thin ? 4 : 7), w, thin ? 4 : 7);


        ctx.fillStyle = PAL.lipUnder;
        ctx.fillRect(x, y + 3 + (thin ? 7 : 8), w, 3);



        ctx.fillStyle = SUNLIT[i] > 0.45 ? PAL.lipWarm : PAL.lip;
        ctx.fillRect(x, y + 3, w, thin ? 7 : 8);


        ctx.fillStyle = PAL.rime;
        ctx.beginPath();
        for (let q = 0; q < d.rime.length; q += 3) {
            const rx = x + d.rime[q],
                ry = y + 3 + d.rime[q + 1] * 0.5;
            ctx.moveTo(rx + d.rime[q + 2], ry);
            ctx.arc(rx, ry, d.rime[q + 2], 0, TAU);
        }
        ctx.fill();


        if (SUNLIT[i] > 0.04 && x < v.x1 && x + w > v.x0) {
            const f = SUNLIT[i] * (0.86 + 0.14 * Math.sin(t * 0.5 + i));
            ctx.globalCompositeOperation = 'lighter';
            ctx.save();
            ctx.translate(x + w * 0.5, y + 4);
            ctx.scale(Math.max(90, w * 0.7), 26);
            ctx.globalAlpha = f;
            ctx.fillStyle = pool;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }
    }
}


export default {
    name: N_('CLOUDBREAK'),
    music: 'upbeat',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 880,
            y: SPAWN_TOP - 54 - 6
        },
        {
            x: W - 880,
            y: SPAWN_TOP - 54 - 6
        },
    ],


    stims: [{
        x: 1380,
        y: 2200
    }, {
        x: W - 1380,
        y: 2200
    }],

    occlusion: false,
    beaconInterval: 0,
    palette: PAL,





    drawBack(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const cam = game && game.camera;
        const camX = cam && typeof cam.x === 'number' ? cam.x : MID;
        const c = cache(map);
        const v = viewRect(game);


        sky(ctx, c, W, H, SKY_STOPS);


        ctx.globalCompositeOperation = 'lighter';
        glow(ctx, c, 'sunHalo', SUN_X, SUN_Y, 860, PAL.sunHalo);
        glow(ctx, c, 'sunCore', SUN_X, SUN_Y, 230, PAL.sunCore);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(255,252,238,0.85)';
        ctx.beginPath();
        ctx.arc(SUN_X, SUN_Y, 96, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,240,196,0.30)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(SUN_X, SUN_Y, 128 + Math.sin(t * 0.4) * 4, 0, TAU);
        ctx.stroke();



        drawBank(ctx, game, map, 'bankFar', BANK_FAR, v, camX, 0.04, t, 0.0, PAL.farShade, PAL.farBody, PAL.farLit);
        drawBank(ctx, game, map, 'bankMid', BANK_MID, v, camX, 0.09, t, 2.1, PAL.midShade, PAL.midBody, PAL.midLit);
        drawBank(ctx, game, map, 'bankNear', BANK_NEAR, v, camX, 0.17, t, 4.3, PAL.nearShade, PAL.nearBody, PAL.nearLit);




        ctx.fillStyle = gulfGrad(ctx, c);
        ctx.fillRect(MID - BRK_R, 1760 - BRK_R, BRK_R * 2, BRK_R * 2);





        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.82 + 0.18 * Math.sin(t * 0.23);
        bakedLayer(ctx, game, map && map.name, 'rays', -100, SUN_Y - 60, W + 200, FLOOR + 120 - SUN_Y, 0.3, paintRays);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        for (let i = 0; i < WISPS.length; i += 7) {
            const y = WISPS[i],
                len = WISPS[i + 1],
                hh = WISPS[i + 2];
            const sp = WISPS[i + 3],
                dep = WISPS[i + 6];
            const span = W + len * 2;
            const u = ((t * sp + WISPS[i + 4] * span) % span) / span;
            const x = -len + u * span + (camX - MID) * dep * 0.1;
            const yy = y + Math.sin(t * 0.2 + i) * 6;
            const al = WISPS[i + 5] * Math.sin(Math.PI * u) * (0.45 + dep * 0.55);
            ctx.fillStyle = PAL.wisp;

            ctx.globalAlpha = al * 0.45;
            ctx.beginPath();
            streak(ctx, x, yy, len, hh * 2.1);
            ctx.fill();
            ctx.globalAlpha = al;
            ctx.beginPath();
            streak(ctx, x, yy, len * 0.74, hh);
            ctx.fill();
        }
        ctx.globalAlpha = 1;


        ctx.strokeStyle = PAL.bird;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < FLOCKS.length; i += 7) {
            const cx = FLOCKS[i],
                cy = FLOCKS[i + 1],
                ax = FLOCKS[i + 2],
                ay = FLOCKS[i + 3];
            const sp = FLOCKS[i + 4],
                ph = FLOCKS[i + 5],
                cnt = FLOCKS[i + 6] | 0;
            for (let b = 0; b < cnt; b++) {
                const q = ph + b * 0.34;
                const bx = cx + Math.sin(t * sp + q) * ax;
                const by = cy + Math.sin(t * sp * 1.7 + q * 1.3) * ay + b * 16;
                const flap = 4 + Math.sin(t * 6 + b * 1.1) * 4;
                ctx.moveTo(bx - 9, by + flap);
                ctx.lineTo(bx, by);
                ctx.lineTo(bx + 9, by + flap);
            }
        }
        ctx.stroke();


        ctx.fillStyle = chasmGrad(ctx, c, 0);
        ctx.fillRect(0, 1180, GUTTER, H - 1180);
        ctx.fillStyle = chasmGrad(ctx, c, 1);
        ctx.fillRect(W - GUTTER, 1180, GUTTER, H - 1180);
        ctx.fillStyle = PAL.fall;
        ctx.beginPath();
        for (let q = 0; q < SPILL.length; q += 6) {
            const x = SPILL[q],
                y0 = SPILL[q + 1],
                w0 = SPILL[q + 2];
            const ph = ((t + SPILL[q + 5]) % SPILL[q + 4]) / SPILL[q + 4];
            const len = SPILL[q + 3] * Math.sin(Math.PI * ph);
            ctx.moveTo(x - w0 * 0.5, y0);
            ctx.lineTo(x + w0 * 0.5, y0);
            ctx.quadraticCurveTo(x + w0 * 0.42, y0 + len * 0.78, x + w0 * 0.16, y0 + len);
            ctx.quadraticCurveTo(x, y0 + len + w0 * 0.2, x - w0 * 0.16, y0 + len);
            ctx.quadraticCurveTo(x - w0 * 0.42, y0 + len * 0.78, x - w0 * 0.5, y0);
            ctx.closePath();
        }
        ctx.fill();


        ctx.globalCompositeOperation = 'lighter';
        ctx.save();
        ctx.translate(MID, FLOOR + 6);
        ctx.scale((BRK1 - BRK0) * 0.6, 70);
        ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 0.6);
        ctx.fillStyle = poolGrad(ctx, c);
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        drawSlabClouds(ctx, game, map, t);


        frame(ctx, W, H, PAL.edge);
    },





    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const cam = game && game.camera;
        const camX = cam && typeof cam.x === 'number' ? cam.x : MID;


        drawSlabTops(ctx, game, map, t);


        ctx.globalCompositeOperation = 'lighter';
        motes(ctx, MOTES, t, PAL.mote, 34);
        ctx.globalCompositeOperation = 'source-over';




        ctx.save();
        ctx.translate((camX - MID) * 0.28, 0);
        ctx.fillStyle = PAL.fore;
        ctx.beginPath();
        streak(ctx, MID - 700 + Math.sin(t * 0.06) * 240, 620, 900, 90);
        streak(ctx, MID + 800 + Math.sin(t * 0.05 + 2) * 260, 780, 760, 70);
        streak(ctx, MID - 1100 + Math.sin(t * 0.04 + 4) * 300, 2420, 1000, 80);
        streak(ctx, MID + 1150 + Math.sin(t * 0.045 + 1) * 280, 2460, 900, 70);
        ctx.fill();
        ctx.restore();
    },
};
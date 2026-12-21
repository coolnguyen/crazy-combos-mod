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

let _seed = 0xA4C4E5 | 0;
const rnd = () => hash((_seed = (_seed + 0x9E3779B9) | 0));
const rr = (a, b) => a + (b - a) * rnd();

const TAU = Math.PI * 2;
const W = 4400,
    H = 2500;
const MID = W * 0.5;
const FLOOR = 2200;

const PAL = {
    accent: '#39ffb0',
    slab: '#24252e',
    slabShade: '#0e0e16',
    sky: '#0d0f22',
    floor: '#14151f',
    floorDeep: '#06070d',
    edge: 'rgba(190,210,255,0.10)',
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
    x: 0,
    y: FLOOR,
    w: W,
    h: H - FLOOR
}, 'floor');
pair({
    x: 0,
    y: 2020,
    w: 400,
    h: 180
}, 'bar');
pair({
    x: 0,
    y: 1840,
    w: 250,
    h: 24
}, 'shelf');
pair({
    x: 760,
    y: 2020,
    w: 180,
    h: 180
}, 'cases');
pair({
    x: 1180,
    y: 1840,
    w: 220,
    h: 360
}, 'stack');
single({
    x: 1400,
    y: 2020,
    w: 1600,
    h: 180
}, 'stage');
single({
    x: 1960,
    y: 1840,
    w: 480,
    h: 180
}, 'booth');
single({
    x: 1560,
    y: 1660,
    w: 1280,
    h: 24
}, 'bridge');
pair({
    x: 1480,
    y: 1480,
    w: 140,
    h: 24
}, 'cap');





const SPR = {
    side: [-200, 1505, 1605.5, 695.5],
    centre: [1400, 1477.5, 1600, 722.5],
};
const IMGS = {};
for (const k of ['plate', 'refl', ...Object.keys(SPR)]) IMGS[k] = `assets/maps/arches-${k}.webp`;

function img(key) {
    return mapImage(IMGS[key]);
}
const iw = (im) => im.naturalWidth || im.width;
const ih = (im) => im.naturalHeight || im.height;


const PLATE_X = -400,
    PLATE_W = 5200;
const PLATE_H = PLATE_W * 1714 / 3840;
const PLATE_Y = FLOOR + 6 - PLATE_H;
const PX = (f) => PLATE_X + f * PLATE_W;
const PY = (f) => PLATE_Y + f * PLATE_H;

const LED = [PX(0.3766) + 8, PY(0.4252) + 8, PX(0.6270) - 8, PY(0.7877) - 8];
const LED_W = LED[2] - LED[0],
    LED_H = LED[3] - LED[1];
const LCX = 64,
    LCY = Math.round(LCX * LED_H / LED_W);

const HEADS = [0.2216, 0.2991, 0.3745, 0.4447, 0.5197, 0.5889, 0.6645, 0.7421].map(PX);
const HEAD_Y = PY(0.3685) + 8;
const BALL_X = PX(0.5),
    BALL_Y = PY(0.193),
    BALL_R = 64;

const VAULT = {
    cx: MID,
    cy: 1300,
    a: 2750,
    b: 1430
};
const MIR_H = 300;
const DECK_T = 26;


const BEAT = 60 / 126,
    BAR = BEAT * 4,
    SECTION = BAR * 8;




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
    light(W - x, y, r, c, k, id < 0 ? -1 : id + 20);
}
const AMBER = [255, 172, 80],
    WARM = [255, 200, 130],
    MAG = [255, 60, 170],
    ORANGE = [255, 130, 40];
const GREEN = [70, 255, 120],
    CYAN = [60, 220, 255],
    ICE = [190, 215, 255],
    TEAL = [40, 210, 200];
lightPair(185, 1975, 230, AMBER, 0.55, 0);
lightPair(73, 1895, 150, WARM, 0.6, 1);
lightPair(200, 2036, 260, AMBER, 0.45);
lightPair(1385, 1888, 40, [255, 40, 40], 0.5, 2);


const HAZE = [];
for (let q = 0; q < 9; q++) HAZE.push(rr(-200, W + 200), rr(500, 1700), rr(500, 900), rr(180, 320), rr(8, 20), rnd() * TAU);

const SPECKS = [];
for (let q = 0; q < 90; q++) SPECKS.push(rnd() * TAU, (rnd() - 0.5) * 2.4, rr(2.5, 5.5));

const GLINTS = [];
for (let q = 0; q < 80; q++) GLINTS.push(rr(-200, W + 200), FLOOR + 6 + rr(0, 1) ** 1.3 * 280, rnd(), rr(1.8, 4.6));


const TOPS = SLABS.map((s) => [s.x, s.x + s.w, s.y]);




const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fract = (v) => v - Math.floor(v);

function cache(map) {
    return once(map, () => ({
        rings: [],
        feet: [],
        ledT: -1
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

function beamGrad(ctx, c, col) {
    const key = col.bk || (col.bk = 'b' + col.join('_'));
    return grad(ctx, c, key, (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, rgba(col, 0.9));
        lg.addColorStop(0.25, rgba(col, 0.45));
        lg.addColorStop(1, rgba(col, 0));
        return lg;
    });
}

function blob(ctx, fill, x, y, rx, ry) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    ctx.fillStyle = fill;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

function floorGrad(ctx, c) {
    return grad(ctx, c, 'floorG', (g) => {
        const lg = g.createLinearGradient(0, FLOOR, 0, H);
        lg.addColorStop(0, '#20212e');
        lg.addColorStop(0.25, PAL.floor);
        lg.addColorStop(1, PAL.floorDeep);
        return lg;
    });
}

function plateFoot(ctx, c) {
    return grad(ctx, c, 'pfoot', (g) => {
        const lg = g.createLinearGradient(0, FLOOR - 380, 0, FLOOR);
        lg.addColorStop(0, 'rgba(24,28,58,0)');
        lg.addColorStop(1, 'rgba(24,28,58,0.45)');
        return lg;
    });
}

function shadowGrad(ctx, c) {
    return grad(ctx, c, 'shad', (g) => {
        const lg = g.createLinearGradient(0, 0, 0, 1);
        lg.addColorStop(0, 'rgba(4,4,12,0.65)');
        lg.addColorStop(1, 'rgba(4,4,12,0)');
        return lg;
    });
}

function vignette(ctx, c) {
    return grad(ctx, c, 'vig', (g) => {
        const rg = g.createRadialGradient(MID, 1500, 800, MID, 1500, 3200);
        rg.addColorStop(0, 'rgba(4,4,14,0)');
        rg.addColorStop(1, 'rgba(4,4,14,0.45)');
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
        VIEW.x0 = -200;
        VIEW.y0 = 0;
        VIEW.x1 = W + 200;
        VIEW.y1 = H;
    }
    return VIEW;
}
const tierOf = (game) => (game && game.q && game.q.tier) || 0;

function hum(t, id) {
    const b = 0.94 + 0.04 * Math.sin(t * 2.3 + id * 2.1);
    const bucket = Math.floor(t * 0.7 + id * 0.61);
    if (hash(bucket * 613 + id * 97) < 0.06) return b * 0.8;
    return b;
}

const kick = (t) => Math.exp(-fract(t / BEAT) * 5);

function strobe(t) {
    const u = t % (BAR * 4);
    if (u > BEAT * 2) return 0;
    const p = u % BEAT;
    return Math.exp(-p * 14);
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

function drawSide(ctx, game) {
    const im = img('side');
    if (!im) return false;
    const [x, y, w, h] = SPR.side;
    if (!game || inCull(game, x, y, w, h)) ctx.drawImage(im, x, y, w, h);
    if (!game || inCull(game, W - x - w, y, w, h)) blit(ctx, im, W - x - w, y, w, h, true);
    return true;
}

function drawCentre(ctx, game) {
    const im = img('centre');
    if (!im) return false;
    const [x, y, w, h] = SPR.centre;
    if (!game || inCull(game, x, y, w, h)) ctx.drawImage(im, x, y, w, h);
    return true;
}

function drawDeck(ctx, x0, x1, y, t) {
    ctx.fillStyle = PAL.slab;
    ctx.fillRect(x0, y, x1 - x0, t);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for (let x = x0 + 118 - ((x0 * 0.37) % 40); x < x1 - 8; x += 122) ctx.fillRect(x, y + 4, 2, t - 4);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x0, y + 6, x1 - x0, 2);
    ctx.fillStyle = 'rgba(6,6,12,0.95)';
    ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, 2);
    ctx.fillRect(x0 - 2, y, 2, t + 2);
    ctx.fillRect(x1, y, 2, t + 2);
    ctx.fillRect(x0 - 2, y + t, x1 - x0 + 4, 2);
    ctx.fillStyle = 'rgba(205,218,245,0.9)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 1);
    ctx.fillStyle = 'rgba(255,110,200,0.22)';
    ctx.fillRect(x0 + 1, y + 3, x1 - x0 - 2, 1);
}






const LEDCOL = {
    r: 255,
    g: 90,
    b: 140
};

function ledCanvases(c) {
    if (c.led) return c.led;
    if (c.ledFail || typeof document === 'undefined') return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = LCX;
        cv.height = LCY;
        const S = 6;
        const gv = document.createElement('canvas');
        gv.width = LCX * S;
        gv.height = LCY * S;
        const g = gv.getContext('2d');
        g.fillStyle = 'rgba(4,2,10,0.55)';
        for (let x = 0; x < LCX; x++) g.fillRect(x * S, 0, 1, gv.height);
        for (let y = 0; y < LCY; y++) g.fillRect(0, y * S, gv.width, 1);
        const dv = document.createElement('canvas');
        dv.width = gv.width;
        dv.height = gv.height;
        const dctx = dv.getContext('2d');
        dctx.imageSmoothingEnabled = false;
        c.led = {
            cv,
            ctx: cv.getContext('2d'),
            grid: gv,
            dv,
            dctx
        };
        return c.led;
    } catch (e) {
        c.ledFail = true;
        return null;
    }
}
const SUNSET = ['#ff2a8a', '#ff3f6c', '#ff5a4a', '#ff7a2e', '#ff9e22', '#ffc23a'];

function paintLed(g, t, tier) {
    const sec = Math.floor(t / SECTION) % 4;
    const k = kick(t);
    const lvl = 0.78 + 0.22 * k;
    g.globalAlpha = 1;
    g.fillStyle = '#12051a';
    g.fillRect(0, 0, LCX, LCY);
    let r = 255,
        gg = 90,
        b = 140;
    if (sec === 0) {

        const n = 16,
            bw = LCX / n;
        for (let i = 0; i < n; i++) {
            const hgt = (0.25 + 0.55 * Math.abs(Math.sin(t * 1.7 + i * 0.9) * Math.sin(t * 0.6 + i * 0.35)) + 0.2 * k) * LCY;
            g.fillStyle = SUNSET[Math.min(5, Math.floor(i / n * 6))];
            g.globalAlpha = lvl;
            g.fillRect(i * bw + 0.5, LCY - hgt, bw - 1, hgt);
            g.globalAlpha = lvl * 0.5;
            g.fillRect(i * bw + 0.5, LCY - hgt - 2, bw - 1, 1);
        }
        r = 255;
        gg = 100;
        b = 90;
    } else if (sec === 1) {

        for (let q = 5; q >= 0; q--) {
            const u = fract(t * 0.45 + q / 6);
            const w = u * LCX * 1.2,
                h = u * LCY * 1.2;
            g.fillStyle = q % 2 ? '#ff2f9a' : '#ff8a2a';
            g.globalAlpha = lvl * (0.35 + 0.65 * u);
            g.fillRect(LCX / 2 - w / 2, LCY / 2 - h / 2, w, h);
            g.fillStyle = '#12051a';
            g.globalAlpha = 1;
            g.fillRect(LCX / 2 - w / 2 + 2, LCY / 2 - h / 2 + 2, Math.max(0, w - 4), Math.max(0, h - 4));
        }
        r = 255;
        gg = 80;
        b = 150;
    } else if (sec === 2) {

        const off = (t * 22) % 16;
        for (let x = -LCY - 16 + off; x < LCX + 16; x += 16) {
            g.fillStyle = (Math.floor((x - off) / 16) & 1) ? '#ff3d8f' : '#ffb03a';
            g.globalAlpha = lvl * 0.85;
            g.beginPath();
            g.moveTo(x, LCY);
            g.lineTo(x + 5, LCY);
            g.lineTo(x + 5 + LCY, 0);
            g.lineTo(x + LCY, 0);
            g.closePath();
            g.fill();
        }
        r = 255;
        gg = 120;
        b = 110;
    } else {

        for (let y = 0; y < LCY; y += 4) {
            g.fillStyle = SUNSET[Math.min(5, Math.floor(y / LCY * 6))];
            g.globalAlpha = lvl * 0.45;
            g.fillRect(0, y, LCX, 4);
        }
        const sy = LCY * (0.62 + 0.08 * Math.sin(t * 0.5)),
            R = LCY * 0.38 * (0.96 + 0.06 * k);
        g.globalAlpha = lvl;
        g.fillStyle = '#ffd04a';
        g.beginPath();
        g.arc(LCX / 2, sy, R, 0, TAU);
        g.fill();
        g.fillStyle = '#ff7a2e';
        g.beginPath();
        g.arc(LCX / 2, sy + R * 0.35, R * 0.85, 0, TAU);
        g.fill();
        g.fillStyle = '#12051a';
        for (let q = 0; q < 6; q++) {
            const yy = sy + R * (0.1 + q * 0.17) + ((t * 6) % 3);
            g.fillRect(0, yy, LCX, 1 + q * 0.4);
        }
        g.fillRect(0, LCY * 0.86, LCX, LCY);
        r = 255;
        gg = 140;
        b = 70;
    }

    const s = strobe(t);
    if (s > 0.02) {
        g.globalAlpha = s * 0.35;
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, LCX, LCY);
    }
    g.globalAlpha = 1;
    LEDCOL.r = r;
    LEDCOL.g = gg;
    LEDCOL.b = b;
}



const MIR_S = 0.5,
    MIR_X = -200,
    MIR_W = W + 400;

function mirrorCanvas(c, map) {
    if (c.mir) return c.mir;
    if (c.mirFail || typeof document === 'undefined' || !landed(map)) return null;
    for (const k of ['side', 'centre'])
        if (!img(k)) return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * MIR_S);
        cv.height = Math.ceil(MIR_H * MIR_S);
        const g = cv.getContext('2d');
        g.setTransform(MIR_S, 0, 0, -MIR_S, -MIR_X * MIR_S, FLOOR * MIR_S);
        drawSide(g, null);
        drawCentre(g, null);
        for (let i = 1; i < SLABS.length; i++) {
            const [a, b, y] = TOPS[i];
            if (FLOOR - y > MIR_H) continue;
            drawDeck(g, a, b, y, DECK_T);
        }
        bakeFade(g, cv);
        c.mir = cv;
        return cv;
    } catch (e) {
        c.mirFail = true;
        return null;
    }
}

function bakeFade(g, cv) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    const lg = g.createLinearGradient(0, 0, 0, cv.height);
    lg.addColorStop(0, 'rgba(6,6,14,0.12)');
    lg.addColorStop(0.55, 'rgba(6,6,14,0.4)');
    lg.addColorStop(1, 'rgba(6,6,14,0.72)');
    g.fillStyle = lg;
    g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'source-over';
}


function reflCanvas(c) {
    if (c.refl) return c.refl;
    const im = img('refl');
    if (c.reflFail || !im || typeof document === 'undefined') return null;
    try {
        const cv = document.createElement('canvas');
        cv.width = iw(im);
        cv.height = ih(im);
        const g = cv.getContext('2d');
        const lg = g.createLinearGradient(0, 0, 0, cv.height);
        lg.addColorStop(0, '#20212e');
        lg.addColorStop(0.25, PAL.floor);
        lg.addColorStop(1, PAL.floorDeep);
        g.fillStyle = lg;
        g.fillRect(0, 0, cv.width, cv.height);
        g.globalAlpha = 0.85;
        g.drawImage(im, 0, 0, cv.width, cv.height);
        g.globalAlpha = 1;
        bakeFade(g, cv);
        c.refl = cv;
        return cv;
    } catch (e) {
        c.reflFail = true;
        return null;
    }
}


function concreteCanvas(c) {
    if (c.conc) return c.conc;
    if (c.concFail || typeof document === 'undefined') return null;
    try {
        const S = 0.5;
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(MIR_W * S);
        cv.height = Math.ceil(MIR_H * S);
        const g = cv.getContext('2d');
        g.setTransform(S, 0, 0, S, -MIR_X * S, -FLOOR * S);
        let s = 0xC0C2E7;
        const r = () => hash((s = (s + 0x9E3779B9) | 0));
        for (let q = 0; q < 130; q++) {
            const x = -200 + r() * (W + 400),
                d = r() ** 1.2;
            const y = FLOOR + 6 + d * (MIR_H - 10);
            const rx = 50 + r() * 190 * (0.5 + d),
                ry = 5 + r() * 18 * (0.4 + d);
            g.fillStyle = `rgba(${30 + r() * 10 | 0},${31 + r() * 10 | 0},${42 + r() * 12 | 0},${0.5 + r() * 0.35})`;
            g.beginPath();
            g.ellipse(x, y, rx, ry, 0, 0, TAU);
            g.fill();
        }

        g.strokeStyle = 'rgba(2,2,6,0.5)';
        g.lineWidth = 2;
        let y = FLOOR + 30,
            hgt = 40;
        while (y < FLOOR + MIR_H) {
            g.beginPath();
            g.moveTo(-200, y);
            g.lineTo(W + 200, y);
            g.stroke();
            y += hgt;
            hgt *= 1.6;
        }
        for (let x = -200; x < W + 200; x += 360) {
            g.beginPath();
            g.moveTo(x, FLOOR + 4);
            g.lineTo(x + (x - MID) * 0.12, FLOOR + MIR_H);
            g.stroke();
        }

        g.strokeStyle = 'rgba(0,0,0,0.4)';
        g.lineWidth = 1.2;
        for (let q = 0; q < 26; q++) {
            let x = -200 + r() * (W + 400),
                yy = FLOOR + 8 + r() * (MIR_H - 20);
            g.beginPath();
            g.moveTo(x, yy);
            for (let k = 0; k < 5; k++) {
                x += 20 + r() * 40;
                yy += (r() - 0.5) * 12;
                g.lineTo(x, yy);
            }
            g.stroke();
        }

        const CONF = ['#ff3d9a', '#ffd23a', '#3dffb0', '#58c8ff', '#ffffff', '#ff8a2a'];
        for (let q = 0; q < 400; q++) {
            const x = -200 + r() * (W + 400),
                d = r() ** 1.1;
            const yy = FLOOR + 4 + d * (MIR_H - 8);
            const sz = 1.6 + d * 3 + r() * 1.6;
            g.fillStyle = CONF[q % CONF.length];
            g.globalAlpha = 0.28 + r() * 0.35;
            g.save();
            g.translate(x, yy);
            g.rotate(r() * TAU);
            g.fillRect(-sz, -sz * 0.4, sz * 2, sz * 0.8);
            g.restore();
        }
        g.globalAlpha = 1;
        for (let q = 0; q < 16; q++) {
            const x = -100 + r() * (W + 200),
                d = 0.2 + r() * 0.7,
                yy = FLOOR + 10 + d * (MIR_H - 30);
            g.fillStyle = r() < 0.6 ? 'rgba(200,40,50,0.8)' : 'rgba(220,225,235,0.75)';
            g.save();
            g.translate(x, yy);
            g.rotate((r() - 0.5) * 0.8);
            g.fillRect(-9 - d * 6, -4 - d * 2, 18 + d * 12, 8 + d * 4);
            g.restore();
        }
        c.conc = cv;
        return cv;
    } catch (e) {
        c.concFail = true;
        return null;
    }
}


function trackFeet(c, game, t) {
    const players = game && game.players;
    if (!players) return;
    const R = c.rings;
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
        const onFloor = Math.abs(p.y + r - FLOOR) < 6;
        if (onFloor) {
            const moved = Math.abs(p.x - f.x);
            if (f.air) {
                R.push(p.x, t, r * 1.5, 1);
                f.last = t;
            } else if (moved > 0.8 && t - f.last > 0.2) {
                R.push(p.x, t, r * 0.7, 0.45);
                f.last = t;
            }
        }
        f.air = !onFloor;
        f.x = p.x;
        f.y = p.y;
    }
    let k = 0;
    while (k < R.length && t - R[k + 1] > 2.0) k += 4;
    if (k) R.splice(0, k);
    if (R.length > 160) R.splice(0, R.length - 160);
}


function toVault(x, y, dx, dy, vx, vy) {
    const a = VAULT.a,
        b = VAULT.b;
    const ox = (x - VAULT.cx - vx) / a,
        oy = (y - VAULT.cy - vy) / b;
    const ux = dx / a,
        uy = dy / b;
    const A = ux * ux + uy * uy,
        B = 2 * (ox * ux + oy * uy),
        C = ox * ox + oy * oy - 1;
    const D = B * B - 4 * A * C;
    if (D < 0) return 2000;
    return Math.max(60, (-B + Math.sqrt(D)) / (2 * A));
}


const HEAD_COLS = [ICE, MAG, CYAN, ICE];

function headAim(t, q) {
    const sec = Math.floor(t / SECTION);
    const side = q < 4 ? -1 : 1;
    const k = q < 4 ? q : 7 - q;
    const mode = sec % 3;
    if (mode === 0) return side * (0.25 + 0.45 * Math.sin(t * 0.9 + k * 0.5));
    if (mode === 1) return side * 0.55 * Math.sin(t * 1.3) * (k % 2 ? 1 : -1);
    return side * (0.15 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.7 - k * 0.8)));
}


export default {
    name: N_('THE ARCHES'),
    images: Object.values(IMGS),
    music: 'venice',
    world: {
        w: W,
        h: H
    },

    slabs: SLABS,


    spawns: [{
            x: 220,
            y: 2020 - 54 - 6
        },
        {
            x: W - 220,
            y: 2020 - 54 - 6
        },
    ],

    stims: [{
        x: 1060,
        y: FLOOR
    }, {
        x: W - 1060,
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
            ctx.fillRect(-500, -400, W + 1000, Y0 + 402);
            ctx.fillRect(-500, Y0 + PLATE_H - 40, W + 1000, H + 300 - (Y0 + PLATE_H - 40));
            if (X0 > -500) ctx.fillRect(-500, Y0, X0 + 501, PLATE_H);
            if (X0 + PLATE_W < W + 500) ctx.fillRect(X0 + PLATE_W - 1, Y0, W + 501 - X0 - PLATE_W, PLATE_H);
            ctx.drawImage(plate, X0, Y0, PLATE_W, PLATE_H);
        } else {
            ctx.fillRect(-500, -400, W + 1000, H + 800);
        }


        const lx = LED[0] + px,
            ly = LED[1] + py;
        const L = ledCanvases(c);
        if (L && inCull(game, lx, ly, LED_W, LED_H)) {

            const step = tier === 0 ? 0 : 1 / 30;
            if (Math.abs(t - c.ledT) > step || t < c.ledT) {
                paintLed(L.ctx, t, tier);
                c.ledT = t;


                const d = L.dctx,
                    dw = L.dv.width,
                    dh = L.dv.height;
                d.globalAlpha = 1;
                d.fillStyle = '#6a2c5a';
                d.fillRect(0, 0, dw, dh);
                d.globalAlpha = 0.72;
                d.drawImage(L.cv, 0, 0, dw, dh);
                d.globalAlpha = 1;
                d.drawImage(L.grid, 0, 0);
                d.fillStyle = 'rgba(40,46,90,0.2)';
                d.fillRect(0, 0, dw, dh);
            }
            ctx.drawImage(L.dv, lx, ly, LED_W, LED_H);
        }
        ctx.globalCompositeOperation = 'lighter';

        const k = kick(t);
        const spill = c.spill || (c.spill = [255, 90, 140]);
        spill[0] = LEDCOL.r;
        spill[1] = LEDCOL.g;
        spill[2] = LEDCOL.b;
        spill.gk = 'g' + (spill[0] >> 4) + '_' + (spill[1] >> 4) + '_' + (spill[2] >> 4);
        ctx.globalAlpha = 0.32 + 0.12 * k;
        blob(ctx, colGlow(ctx, c, spill), lx + LED_W / 2, ly + LED_H / 2, LED_W * 0.62, LED_H * 0.72);


        if (tier === 0) {
            for (let q = 0; q < HAZE.length; q += 6) {
                const x = -400 + fract((HAZE[q] + t * HAZE[q + 4]) / (W + 800)) * (W + 800) + px * 0.5;
                const y = HAZE[q + 1] + Math.sin(t * 0.2 + HAZE[q + 5]) * 40 + py;
                if (!inCull(game, x - HAZE[q + 2], y - HAZE[q + 3], HAZE[q + 2] * 2, HAZE[q + 3] * 2)) continue;
                ctx.globalAlpha = 0.18;
                blob(ctx, colGlow(ctx, c, q % 12 ? ICE : MAG), x, y, HAZE[q + 2], HAZE[q + 3]);
            }
        }


        const sec = Math.floor(t / SECTION);
        const bc = HEAD_COLS[sec % HEAD_COLS.length];
        const LEN = 1250;
        for (let q = 0; q < HEADS.length; q++) {
            if (tier === 2 && q % 2) continue;
            const hx = HEADS[q] + px,
                hy = HEAD_Y + py;
            const a = headAim(t, q);
            const col = (q + sec) % 3 === 0 ? MAG : bc;
            ctx.save();
            ctx.translate(hx, hy);
            ctx.rotate(-a);
            ctx.scale(1, LEN);
            ctx.fillStyle = beamGrad(ctx, c, col);
            ctx.globalAlpha = 0.16 + 0.06 * k;
            ctx.beginPath();
            ctx.moveTo(-0.006 * LEN, 0);
            ctx.lineTo(0.006 * LEN, 0);
            ctx.lineTo(0.13 * LEN, 1);
            ctx.lineTo(-0.13 * LEN, 1);
            ctx.closePath();
            ctx.fill();
            if (tier === 0) {
                ctx.globalAlpha = 0.22;
                ctx.beginPath();
                ctx.moveTo(-0.003 * LEN, 0);
                ctx.lineTo(0.003 * LEN, 0);
                ctx.lineTo(0.035 * LEN, 0.8);
                ctx.lineTo(-0.035 * LEN, 0.8);
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();
            ctx.globalAlpha = 0.8;
            blob(ctx, colGlow(ctx, c, col), hx, hy + 6, 34, 26);
        }


        {
            const mode = sec % 2;
            const NB = tier === 2 ? 5 : 9;
            const lcol = sec % 4 === 3 ? CYAN : GREEN;
            const on = fract(t / BAR) < 0.94;
            if (on) {
                const em = mode === 0 ? [
                    [LED[0] + 30, LED[1] - 14, -1],
                    [LED[2] - 30, LED[1] - 14, 1]
                ] : [
                    [MID, LED[1] - 20, 0]
                ];
                ctx.lineCap = 'round';
                for (const [ex0, ey0, sd] of em) {
                    const ex = ex0 + px * 0.9,
                        ey = ey0 + py;
                    const spread = mode === 0 ? 0.9 : 2.2;
                    const centre = mode === 0 ? sd * (0.55 + 0.4 * Math.sin(t * 0.8)) : 0.25 * Math.sin(t * 0.5);

                    const open = mode === 0 ? 0.6 + 0.4 * Math.sin(t * 1.1) : 0.75 + 0.25 * Math.sin(t * 0.9);
                    ctx.beginPath();
                    const DOTS = c.dots || (c.dots = []);
                    DOTS.length = 0;
                    for (let i = 0; i < NB; i++) {
                        const u = NB === 1 ? 0 : i / (NB - 1) - 0.5;
                        const ang = centre + u * spread * open;
                        const dx = Math.sin(ang),
                            dy = -Math.cos(ang);
                        const len = toVault(ex, ey, dx, dy, px, py);
                        ctx.moveTo(ex, ey);
                        ctx.lineTo(ex + dx * len, ey + dy * len);
                        DOTS.push(ex + dx * len, ey + dy * len);
                    }
                    if (tier < 2) {
                        ctx.strokeStyle = rgba(lcol, 0.12);
                        ctx.lineWidth = 12;
                        ctx.globalAlpha = 1;
                        ctx.stroke();
                    }
                    ctx.strokeStyle = rgba(lcol, 0.55);
                    ctx.lineWidth = 2.4;
                    ctx.stroke();

                    for (let i = 0; i < DOTS.length; i += 2) {
                        ctx.globalAlpha = 0.8;
                        blob(ctx, colGlow(ctx, c, lcol), DOTS[i], DOTS[i + 1], 26, 26);
                    }

                    ctx.globalAlpha = 0.9;
                    blob(ctx, colGlow(ctx, c, lcol), ex, ey, 46, 46);
                }
                ctx.lineCap = 'butt';
            }
        }


        const bx = BALL_X + px,
            by = BALL_Y + py;
        if (tier < 2) {
            const NS = tier === 0 ? SPECKS.length : SPECKS.length / 2;
            const spin = t * 0.35;
            ctx.fillStyle = 'rgba(235,240,255,1)';
            ctx.beginPath();
            for (let q = 0; q < NS; q += 3) {
                const lon = SPECKS[q] + spin,
                    lat = SPECKS[q + 1];
                const z = Math.cos(lon);
                if (z < 0.05) continue;
                const x = bx + Math.sin(lon) * 2600 * Math.cos(lat * 0.6);
                const y = by + 300 + Math.sin(lat * 0.6) * 1100 * 0.9;
                if (y > 1450 || (x > lx && x < lx + LED_W && y > ly && y < ly + LED_H)) continue;
                const s = SPECKS[q + 2] * (0.6 + 0.6 * z);
                ctx.moveTo(x + s * 1.6, y);
                ctx.ellipse(x, y, s * 1.6, s, 0, 0, TAU);
            }
            ctx.globalAlpha = 0.4;
            ctx.fill();
        }

        ctx.globalAlpha = 0.4 + 0.15 * Math.sin(t * 3.3);
        blob(ctx, colGlow(ctx, c, ICE), bx, by, BALL_R * 2.2, BALL_R * 2.2);
        ctx.fillStyle = 'rgba(255,255,255,1)';
        ctx.beginPath();
        for (let q = 0; q < 7; q++) {
            const ph = fract(t * 0.9 + q * 0.37);
            if (ph > 0.3) continue;
            const ang = q * 2.1 + Math.floor(t * 0.9 + q * 0.37) * 1.7;
            const x = bx + Math.cos(ang) * BALL_R * 0.7,
                y = by + Math.sin(ang) * BALL_R * 0.7;
            const s = 5 * Math.sin(Math.PI * ph / 0.3);
            ctx.moveTo(x + s, y);
            ctx.lineTo(x, y + s * 0.25);
            ctx.lineTo(x - s, y);
            ctx.lineTo(x, y - s * 0.25);
            ctx.moveTo(x + s * 0.25, y);
            ctx.lineTo(x, y + s);
            ctx.lineTo(x - s * 0.25, y);
            ctx.lineTo(x, y - s);
        }
        ctx.globalAlpha = 0.9;
        ctx.fill();


        const st = strobe(t);
        if (st > 0.02) {
            ctx.globalAlpha = st * (tier === 2 ? 0.06 : 0.1);
            blob(ctx, colGlow(ctx, c, ICE), MID + px, 900 + py, 2600, 1100);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = plateFoot(ctx, c);
        ctx.fillRect(-500, FLOOR - 380, W + 1000, 386);


        if (!drawSide(ctx, game)) {
            ctx.fillStyle = '#2a2430';
            for (const [x, y, w, h] of [
                    [0, 2020, 400, 180],
                    [760, 2020, 180, 180],
                    [1180, 1840, 220, 360]
                ]) {
                ctx.fillRect(x, y, w, h);
                ctx.fillRect(W - x - w, y, w, h);
            }
        }

        ctx.globalCompositeOperation = 'lighter';
        for (const Lt of LIGHTS) {
            if (!inCull(game, Lt.x - Lt.r, Lt.y - Lt.r, Lt.r * 2, Lt.r * 2)) continue;
            ctx.globalAlpha = Lt.k * 0.75 * (Lt.id >= 0 ? hum(t, Lt.id) : 1);
            blob(ctx, colGlow(ctx, c, Lt.c), Lt.x, Lt.y, Lt.r * 0.6, Lt.r * 0.45);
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
        const v = viewOf(game);
        const players = game && game.players;
        const bullets = game && game.bullets;
        const k = kick(t);


        const st = slabs[0];
        const sox = (st && st.ox) || 0;
        const reflB = reflCanvas(c);
        if (!reflB) {
            ctx.fillStyle = floorGrad(ctx, c);
            ctx.fillRect(-500 + sox, FLOOR, W + 1000, H + 300 - FLOOR);
        } else if (!(game && game.cull && game.cull.on) || game.cull.y1 > H) {
            ctx.fillStyle = PAL.floorDeep;
            ctx.fillRect(-500 + sox, H - 2, W + 1000, 302);
        }
        trackFeet(c, game, t);
        if (v.y1 > FLOOR) {
            const x0 = Math.max(-300, v.x0),
                x1 = Math.min(W + 300, v.x1);
            const ppx = (camX - MID) * 0.1,
                ppy = (camY - H * 0.5) * 0.02;
            const STRIPS = tier === 0 ? 14 : tier === 1 ? 9 : 5;
            const sh = MIR_H / STRIPS;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0, FLOOR + 2, x1 - x0, H + 200 - FLOOR);
            ctx.clip();

            if (reflB) {
                const rh = reflB.height / STRIPS;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 0.9 + q * 0.7) * (0.4 + q * 0.12) + Math.sin(t * 2.1 + q * 1.9) * 0.4;
                    ctx.drawImage(reflB, 0, q * rh, reflB.width, rh, PLATE_X + ppx + wob, FLOOR + q * sh, PLATE_W, sh + 0.6);
                }
            }
            ctx.globalCompositeOperation = 'lighter';

            const L = c.led;
            if (L) {
                const lx = LED[0] + ppx;
                if (lx < x1 && lx + LED_W > x0) {
                    ctx.save();
                    ctx.translate(0, FLOOR + 4);
                    ctx.scale(1, -1);
                    ctx.globalAlpha = 0.5;
                    ctx.drawImage(L.cv, 0, 0, LCX, LCY * 0.7, lx, -280, LED_W, 280);
                    if (tier === 0) {
                        ctx.globalAlpha = 0.22;
                        ctx.drawImage(L.cv, 0, 0, LCX, LCY, lx - 120, -300, LED_W + 240, 300);
                    }
                    ctx.restore();
                }
            }
            ctx.globalCompositeOperation = 'source-over';

            const mir = mirrorCanvas(c, map);
            if (mir) {
                const mh = mir.height / STRIPS;
                ctx.globalAlpha = 0.72;
                for (let q = 0; q < STRIPS; q++) {
                    const wob = Math.sin(t * 0.8 + q * 0.8) * (0.3 + q * 0.1) + Math.sin(t * 1.9 + q * 1.7) * 0.35;
                    ctx.drawImage(mir, 0, q * mh, mir.width, mh, MIR_X + wob, FLOOR + q * sh, MIR_W, sh + 0.6);
                }
                ctx.globalAlpha = 1;
            }

            ctx.globalCompositeOperation = 'lighter';

            const sp = c.spill;
            if (sp) {
                ctx.globalAlpha = 0.35 + 0.15 * k;
                blob(ctx, colGlow(ctx, c, sp), MID + ppx, FLOOR + 70, 900, 110);
            }

            const sec = Math.floor(t / SECTION);
            const bc = HEAD_COLS[sec % HEAD_COLS.length];
            for (let q = 0; q < HEADS.length; q++) {
                if (tier === 2 && q % 2) continue;
                const a = headAim(t, q);
                const fx = HEADS[q] + ppx + Math.tan(a) * (FLOOR - HEAD_Y - ppy) * 0.35;
                if (fx < x0 - 200 || fx > x1 + 200) continue;
                const col = (q + sec) % 3 === 0 ? MAG : bc;
                ctx.globalAlpha = 0.22 + 0.08 * k;
                blob(ctx, colGlow(ctx, c, col), fx, FLOOR + 40, 150, 26);
                if (tier < 2) {
                    ctx.globalAlpha = 0.18;
                    blob(ctx, colGlow(ctx, c, col), fx, FLOOR + 120, 30, 110);
                }
            }

            for (const Lt of LIGHTS) {
                if (Lt.x < x0 - 80 || Lt.x > x1 + 80) continue;
                const f = Lt.id >= 0 ? hum(t, Lt.id) : 1;
                const d = FLOOR - Lt.y;
                const len = Math.min(H - FLOOR, 70 + d * 0.45);
                const wob = Math.sin(t * 1.7 + Lt.x * 0.01) * 2;
                ctx.globalAlpha = Math.min(1, Lt.k * 1.1) * f;
                blob(ctx, colGlow(ctx, c, Lt.c), Lt.x + wob, FLOOR + len * 0.5, 18 + d * 0.02, len * 0.55);
                if (tier) continue;
                ctx.globalAlpha *= 0.7;
                blob(ctx, colGlow(ctx, c, Lt.c), Lt.x - wob, FLOOR + len * 0.4, 5, len * 0.45);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';


            const cc = concreteCanvas(c);
            if (cc) ctx.drawImage(cc, MIR_X + sox, FLOOR, MIR_W, MIR_H);


            if (players) {
                ctx.globalCompositeOperation = 'lighter';
                for (let i = 0; i < players.length; i++) {
                    const p = players[i];
                    if (!p || p.dead || p.hidden) continue;
                    const r = p.radius || 54;
                    const gap = FLOOR - (p.y + r);
                    if (gap > 600 || gap < -4 || p.x < x0 - r || p.x > x1 + r) continue;
                    const my = Math.min(H - 10, FLOOR + gap + r);
                    const col = p.index === 1 ? TEAM_BLUE : TEAM_ORANGE;
                    ctx.globalAlpha = 0.85 * (1 - gap / 600);
                    blob(ctx, colGlow(ctx, c, col), p.x + Math.sin(t * 4 + p.x * 0.02) * 1.5, my, r * 0.55, r * 1.25);
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
            if (bullets && bullets.length) {
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = 'rgba(255,236,220,0.9)';
                ctx.beginPath();
                let any = false;
                for (let i = 0; i < bullets.length && i < 60; i++) {
                    const b = bullets[i];
                    if (!b || b.dead) continue;
                    const gap = FLOOR - b.y;
                    if (gap < 0 || gap > 300 || b.x < x0 || b.x > x1) continue;
                    ctx.moveTo(b.x + 5, FLOOR + gap);
                    ctx.ellipse(b.x, FLOOR + gap, 5, 7, 0, 0, TAU);
                    any = true;
                }
                if (any) ctx.fill();
                ctx.globalAlpha = 1;
            }


            const R = c.rings;
            ctx.lineWidth = 2;
            ctx.strokeStyle = 'rgba(215,225,255,0.8)';
            for (let q = 0; q < R.length; q += 4) {
                const age = t - R[q + 1];
                if (age < 0 || age > 2.0) continue;
                const kk = age / 2.0,
                    big = R[q + 3];
                const rad = R[q + 2] * (0.3 + age * 1.2);
                const y = FLOOR + 8 + age * 3;
                ctx.globalAlpha = (1 - kk) * (1 - kk) * big;
                ctx.beginPath();
                ctx.ellipse(R[q], y, rad, rad * 0.14, 0, 0, TAU);
                if (age > 0.25) ctx.ellipse(R[q], y, rad * 0.6, rad * 0.6 * 0.14, 0, 0, TAU);
                ctx.stroke();
                if (age < 0.9 && tier < 2) {
                    ctx.beginPath();
                    const nb = big > 0.8 ? 12 : 5;
                    for (let b = 0; b < nb; b++) {
                        const hb = hash(R[q] * 7 + R[q + 1] * 131 + b * 17);
                        const ang = Math.PI * (0.15 + 0.7 * hb);
                        const sp2 = (big > 0.8 ? 160 : 90) + 140 * hash(b * 31 + R[q + 1] * 7);
                        const x = R[q] + Math.cos(ang) * sp2 * age * (b % 2 ? 1 : -1);
                        const yy = FLOOR - Math.sin(ang) * sp2 * age + 520 * age * age;
                        if (yy > FLOOR + 4) continue;
                        ctx.moveTo(x + 2.5, yy);
                        ctx.ellipse(x, yy, 2.5, 2.5, 0, 0, TAU);
                    }
                    ctx.fillStyle = 'rgba(200,220,255,1)';
                    ctx.globalAlpha = 0.8 * (1 - age / 0.9);
                    ctx.fill();
                }
            }
            ctx.globalAlpha = 1;

            if (tier < 2) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = 'rgba(230,220,255,1)';
                ctx.beginPath();
                for (let q = 0; q < GLINTS.length; q += 4) {
                    const x = GLINTS[q];
                    if (x < x0 || x > x1) continue;
                    const kk = fract(t / GLINTS[q + 3] + GLINTS[q + 2]);
                    if (kk > 0.25) continue;
                    const y = GLINTS[q + 1];
                    const s = Math.sin(Math.PI * kk / 0.25) * (1 + (y - FLOOR) / 160);
                    ctx.moveTo(x + s * 2, y);
                    ctx.ellipse(x, y, s * 2, s * 0.6, 0, 0, TAU);
                }
                ctx.globalAlpha = 0.7;
                ctx.fill();
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
            }
            ctx.restore();

            ctx.fillStyle = 'rgba(220,200,255,0.18)';
            ctx.fillRect(x0, FLOOR, x1 - x0, 2);
        }


        if (!drawCentre(ctx, game)) {
            ctx.fillStyle = '#1a1a22';
            ctx.fillRect(1400, 2020, 1600, 180);
            ctx.fillRect(1960, 1840, 480, 180);
            ctx.fillStyle = '#7a7e8a';
            ctx.fillRect(1500, 1504, 100, 516);
            ctx.fillRect(2800, 1504, 100, 516);
            ctx.fillRect(1560, 1684, 1280, 30);
        }

        if (inCull(game, 1960, 1880, 480, 130)) {
            const sp = c.spill || MAG;
            ctx.fillStyle = rgba(sp, 0.55 + 0.4 * k);
            ctx.fillRect(1983, 1891, 435, 6);
            ctx.fillRect(1983, 1991, 435, 6);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.5 + 0.4 * k;
            blob(ctx, colGlow(ctx, c, sp), MID, 1894, 260, 22);
            blob(ctx, colGlow(ctx, c, sp), MID, 1994, 260, 22);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }


        ctx.fillStyle = shadowGrad(ctx, c);
        for (let i = 1; i < n; i++) {
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            if (!inCull(game, a + sl.ox, y, b - a, 80)) continue;
            ctx.save();
            ctx.translate(a + sl.ox, y + sl.oy + DECK_T - 4);
            ctx.scale(b - a, 24);
            ctx.fillRect(0, 0, 1, 1);
            ctx.restore();
        }
        for (let i = 1; i < n; i++) {
            const [a, b, y] = TOPS[i];
            const sl = slideOf(map, i);
            const x0 = a + sl.ox,
                x1 = b + sl.ox,
                yy = y + sl.oy;
            if (!inCull(game, x0 - 4, yy - 4, x1 - x0 + 8, DECK_T + 8)) continue;
            drawDeck(ctx, x0, x1, yy, DECK_T);
        }
    },




    drawFront(ctx, game, map) {
        const t = (game && game.time && game.time.elapsed) || 0;
        const c = cache(map);
        const tier = tierOf(game);
        if (tier < 2) {
            ctx.globalCompositeOperation = 'lighter';
            for (const Lt of LIGHTS) {
                if (Lt.c !== WARM) continue;
                if (!inCull(game, Lt.x - 80, Lt.y - 80, 160, 160)) continue;
                ctx.globalAlpha = 0.35 * hum(t, Lt.id);
                blob(ctx, colGlow(ctx, c, Lt.c), Lt.x, Lt.y, 46, 46);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }
        if (tier === 0) {
            ctx.fillStyle = vignette(ctx, c);
            ctx.fillRect(-200, -200, W + 400, H + 400);
        }
        frame(ctx, W, H, PAL.edge);
    },
};
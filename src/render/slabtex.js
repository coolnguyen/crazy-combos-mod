/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






































import {
    mulberry32
} from '../shared.js';
import {
    PALETTE
} from './fx.js';




const THEMES = {
    castle: {
        key: 'castle',
        base: '#bdb8ac',
        shade: '#948f84'
    },
    upbeat: {
        key: 'upbeat',
        base: '#9a7450',
        shade: '#75593e'
    },
    forge: {
        key: 'forge',
        base: '#6e6871',
        shade: '#4c4750'
    },
    scary: {
        key: 'scary',
        base: '#8d857b',
        shade: '#6b645c'
    },
    default: {
        key: 'default',
        base: PALETTE.slab,
        shade: PALETTE.slabShade
    },
};

const themeCache = new WeakMap();






export function getSlabTheme(map) {
    if (!map) return THEMES.default;
    const hit = themeCache.get(map);
    if (hit) return hit;

    const t = THEMES[map.music] || THEMES.default;
    const pal = map.palette;
    let theme = t;
    if (pal && (typeof pal.slab === 'string' || typeof pal.slabShade === 'string')) {
        theme = {
            key: t.key,
            base: typeof pal.slab === 'string' ? pal.slab : t.base,
            shade: typeof pal.slabShade === 'string' ? pal.slabShade : t.shade,
        };
    }
    themeCache.set(map, theme);
    return theme;
}


const hasDOM = () => (
    typeof document !== 'undefined' && typeof document.createElement === 'function'
);

function mkTile(w, h) {
    if (!hasDOM()) return null;
    let c = null;
    try {
        c = document.createElement('canvas');
    } catch (e) {
        return null;
    }
    if (!c) return null;
    c.width = w;
    c.height = h;
    let g = null;
    try {
        g = c.getContext('2d');
    } catch (e) {
        return null;
    }
    if (!g) return null;
    return {
        c,
        g,
        w,
        h
    };
}




function wrap9(t, fn) {
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) {
                fn(t.g);
                continue;
            }
            t.g.save();
            t.g.translate(dx * t.w, dy * t.h);
            fn(t.g);
            t.g.restore();
        }
    }
}



function wrapX(t, fn) {
    for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0) {
            fn(t.g);
            continue;
        }
        t.g.save();
        t.g.translate(dx * t.w, 0);
        fn(t.g);
        t.g.restore();
    }
}

const lerp = (a, b, k) => a + (b - a) * k;


function speckle(t, rnd, count, maxA) {
    wrap9(t, (g) => {
        for (let i = 0; i < count; i++) {
            const x = rnd() * t.w,
                y = rnd() * t.h;
            const r = 0.6 + rnd() * 1.7;
            const dark = rnd() < 0.55;
            const a = maxA * (0.35 + rnd() * 0.65);
            g.fillStyle = dark ? `rgba(0,0,0,${a.toFixed(3)})` : `rgba(255,255,255,${a.toFixed(3)})`;
            g.beginPath();
            g.arc(x, y, r, 0, Math.PI * 2);
            g.fill();
        }
    });
}





function buildCastle() {
    const T = mkTile(128, 128);
    if (!T) return null;
    const g = T.g;
    const rnd = mulberry32(0xca57_1e01);
    const COURSE = 32,
        BRICK = 64;


    for (let row = 0; row < 4; row++) {
        const y = row * COURSE;
        const off = (row % 2) * (BRICK * 0.5);
        for (let i = -1; i < 3; i++) {
            const x = off + i * BRICK;
            const k = rnd();
            const a = (0.018 + rnd() * 0.042).toFixed(3);
            g.fillStyle = k < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`;
            g.fillRect(x, y, BRICK, COURSE);
        }
    }


    for (let row = 0; row < 4; row++) {
        const y = row * COURSE;
        g.fillStyle = 'rgba(24,20,14,0.17)';
        g.fillRect(0, y, T.w, 3);
        g.fillStyle = 'rgba(255,255,255,0.085)';
        g.fillRect(0, y + 3, T.w, 1.5);
        const off = (row % 2) * (BRICK * 0.5);
        for (let i = 0; i < 2; i++) {
            const x = (off + i * BRICK) % T.w;
            g.fillStyle = 'rgba(24,20,14,0.15)';
            g.fillRect(x, y, 3, COURSE);
            g.fillStyle = 'rgba(255,255,255,0.055)';
            g.fillRect(x + 3, y + 3, 1.5, COURSE - 3);
        }
    }


    wrap9(T, (gg) => {
        for (let i = 0; i < 26; i++) {
            const x = rnd() * T.w,
                y = rnd() * T.h;
            const w = 3 + rnd() * 9,
                h = 2 + rnd() * 5;
            gg.fillStyle = `rgba(0,0,0,${(0.03 + rnd() * 0.05).toFixed(3)})`;
            gg.beginPath();
            gg.ellipse(x, y, w * 0.5, h * 0.5, rnd() * Math.PI, 0, Math.PI * 2);
            gg.fill();
        }
    });
    speckle(T, rnd, 240, 0.05);
    return {
        body: T.c,
        edge: null,
        edgeH: 0
    };
}


function buildEarth() {
    const T = mkTile(96, 96);
    if (!T) return null;
    const rnd = mulberry32(0x6a55_4001);


    wrap9(T, (g) => {
        for (let i = 0; i < 34; i++) {
            const x = rnd() * T.w,
                y = rnd() * T.h;
            const r = 4 + rnd() * 13;
            g.fillStyle = rnd() < 0.62 ?
                `rgba(0,0,0,${(0.022 + rnd() * 0.042).toFixed(3)})` :
                `rgba(255,236,200,${(0.018 + rnd() * 0.030).toFixed(3)})`;
            g.beginPath();
            g.ellipse(x, y, r, r * (0.45 + rnd() * 0.4), rnd() * Math.PI, 0, Math.PI * 2);
            g.fill();
        }

        for (let i = 0; i < 10; i++) {
            const y = rnd() * T.h;
            const x = rnd() * T.w;
            g.fillStyle = `rgba(0,0,0,${(0.02 + rnd() * 0.025).toFixed(3)})`;
            g.fillRect(x, y, 22 + rnd() * 40, 1.5 + rnd() * 1.5);
        }

        for (let i = 0; i < 24; i++) {
            const x = rnd() * T.w,
                y = rnd() * T.h;
            const r = 1.2 + rnd() * 2.2;
            g.fillStyle = 'rgba(0,0,0,0.07)';
            g.beginPath();
            g.arc(x, y + r * 0.6, r, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = 'rgba(255,242,214,0.10)';
            g.beginPath();
            g.arc(x, y, r, 0, Math.PI * 2);
            g.fill();
        }
    });
    speckle(T, rnd, 170, 0.04);


    const E = mkTile(64, 22);
    if (!E) return {
        body: T.c,
        edge: null,
        edgeH: 0
    };
    const eg = E.g;
    const ernd = mulberry32(0x79b4_5e02);
    const TURF = 'rgba(95,143,76,0.94)';
    const TURF_HI = 'rgba(133,186,99,0.92)';
    const TURF_LO = 'rgba(62,101,52,0.90)';

    eg.fillStyle = TURF;
    eg.fillRect(0, 0, E.w, 11);
    eg.fillStyle = TURF_HI;
    eg.fillRect(0, 0, E.w, 3.5);


    wrapX(E, (g) => {
        for (let i = 0; i < 9; i++) {
            const x = ernd() * E.w;
            const w = 3 + ernd() * 6;
            const d = 3 + ernd() * 8;
            g.fillStyle = ernd() < 0.4 ? TURF_LO : TURF;
            g.beginPath();
            g.moveTo(x - w * 0.5, 9);
            g.lineTo(x, 11 + d);
            g.lineTo(x + w * 0.5, 9);
            g.closePath();
            g.fill();
        }
    });
    eg.fillStyle = 'rgba(0,0,0,0.10)';
    eg.fillRect(0, 11, E.w, 2);
    return {
        body: T.c,
        edge: E.c,
        edgeH: 19
    };
}


function buildBasalt() {
    const T = mkTile(128, 128);
    if (!T) return null;
    const rnd = mulberry32(0xf0_9e2603);


    wrap9(T, (g) => {
        for (let i = 0; i < 16; i++) {
            const x = rnd() * T.w,
                y = rnd() * T.h;
            const r = 12 + rnd() * 26;
            g.fillStyle = rnd() < 0.55 ?
                `rgba(0,0,0,${(0.03 + rnd() * 0.05).toFixed(3)})` :
                `rgba(255,255,255,${(0.014 + rnd() * 0.026).toFixed(3)})`;
            g.beginPath();
            const n = 4 + ((rnd() * 2) | 0);
            for (let k = 0; k < n; k++) {
                const a = (k / n) * Math.PI * 2 + rnd() * 0.5;
                const rr = r * (0.55 + rnd() * 0.45);
                const px = x + Math.cos(a) * rr,
                    py = y + Math.sin(a) * rr * 0.72;
                if (k === 0) g.moveTo(px, py);
                else g.lineTo(px, py);
            }
            g.closePath();
            g.fill();
        }

        g.lineCap = 'round';
        for (let i = 0; i < 13; i++) {
            const x0 = rnd() * T.w,
                y0 = rnd() * T.h;
            const a = rnd() * Math.PI * 2;
            const len = 16 + rnd() * 44;
            const x1 = x0 + Math.cos(a) * len,
                y1 = y0 + Math.sin(a) * len;
            const mx = lerp(x0, x1, 0.5) + (rnd() - 0.5) * 12;
            const my = lerp(y0, y1, 0.5) + (rnd() - 0.5) * 12;
            const ember = rnd() < 0.34;
            g.strokeStyle = 'rgba(0,0,0,0.22)';
            g.lineWidth = 2.4;
            g.beginPath();
            g.moveTo(x0, y0);
            g.quadraticCurveTo(mx, my, x1, y1);
            g.stroke();
            if (ember) {
                g.strokeStyle = 'rgba(255,128,44,0.15)';
                g.lineWidth = 1.2;
                g.beginPath();
                g.moveTo(x0, y0 + 1.4);
                g.quadraticCurveTo(mx, my + 1.4, x1, y1 + 1.4);
                g.stroke();
            }
        }
    });
    speckle(T, rnd, 280, 0.055);


    const E = mkTile(64, 20);
    if (!E) return {
        body: T.c,
        edge: null,
        edgeH: 0
    };
    const eg = E.g;
    const ernd = mulberry32(0xff78_2604);
    let grad = null;
    try {
        grad = eg.createLinearGradient(0, 0, 0, E.h);
        grad.addColorStop(0, 'rgba(255,120,38,0.26)');
        grad.addColorStop(0.45, 'rgba(255,120,38,0.09)');
        grad.addColorStop(1, 'rgba(255,120,38,0)');
    } catch (e) {
        grad = null;
    }
    eg.fillStyle = grad || 'rgba(255,120,38,0.12)';
    eg.fillRect(0, 0, E.w, E.h);
    eg.fillStyle = 'rgba(255,178,87,0.30)';
    eg.fillRect(0, 0, E.w, 2);
    wrapX(E, (g) => {
        for (let i = 0; i < 5; i++) {
            const x = ernd() * E.w,
                y = ernd() * (E.h * 0.7);
            g.fillStyle = `rgba(255,200,124,${(0.12 + ernd() * 0.18).toFixed(3)})`;
            g.beginPath();
            g.arc(x, y, 0.8 + ernd() * 1.4, 0, Math.PI * 2);
            g.fill();
        }
    });
    return {
        body: T.c,
        edge: E.c,
        edgeH: 18
    };
}


function buildTimber() {
    const T = mkTile(128, 96);
    if (!T) return null;
    const g = T.g;
    const rnd = mulberry32(0x5ca8_7005);
    const PLANK = 24;

    for (let row = 0; row < 4; row++) {
        const y = row * PLANK;

        const a = (0.012 + rnd() * 0.030).toFixed(3);
        g.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`;
        g.fillRect(0, y, T.w, PLANK);

        g.fillStyle = 'rgba(0,0,0,0.17)';
        g.fillRect(0, y, T.w, 2);
        g.fillStyle = 'rgba(255,255,255,0.040)';
        g.fillRect(0, y + 2, T.w, 1);

        const bx = (18 + row * 37) % T.w;
        g.fillStyle = 'rgba(0,0,0,0.13)';
        g.fillRect(bx, y, 2, PLANK);


        g.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
            const gy = y + 3 + rnd() * (PLANK - 5);
            g.strokeStyle = `rgba(0,0,0,${(0.030 + rnd() * 0.035).toFixed(3)})`;
            g.beginPath();
            g.moveTo(0, gy);
            g.quadraticCurveTo(T.w * 0.5, gy + (rnd() - 0.5) * 5, T.w, gy);
            g.stroke();
        }
    }


    wrap9(T, (gg) => {
        for (let i = 0; i < 3; i++) {
            const row = (rnd() * 4) | 0;
            const x = 12 + rnd() * (T.w - 24);
            const y = row * PLANK + PLANK * 0.5;
            for (let k = 3; k >= 1; k--) {
                gg.strokeStyle = `rgba(0,0,0,${(0.030 + k * 0.012).toFixed(3)})`;
                gg.lineWidth = 1.2;
                gg.beginPath();
                gg.ellipse(x, y, k * 2.2, k * 1.5, 0, 0, Math.PI * 2);
                gg.stroke();
            }
        }
        for (let i = 0; i < 12; i++) {
            const x = rnd() * T.w,
                y = rnd() * T.h;
            gg.fillStyle = `rgba(0,0,0,${(0.018 + rnd() * 0.028).toFixed(3)})`;
            gg.beginPath();
            gg.ellipse(x, y, 4 + rnd() * 11, 2 + rnd() * 4, 0, 0, Math.PI * 2);
            gg.fill();
        }
    });
    speckle(T, rnd, 150, 0.030);
    return {
        body: T.c,
        edge: null,
        edgeH: 0
    };
}


function buildPanel() {
    const T = mkTile(128, 128);
    if (!T) return null;
    const g = T.g;
    const rnd = mulberry32(0xc8c8_cd06);
    g.fillStyle = 'rgba(0,0,0,0.035)';
    g.fillRect(0, 0, T.w, 2);
    g.fillRect(0, 0, 2, T.h);
    g.fillStyle = 'rgba(255,255,255,0.045)';
    g.fillRect(0, 2, T.w, 1);
    g.fillRect(2, 0, 1, T.h);
    speckle(T, rnd, 110, 0.022);
    return {
        body: T.c,
        edge: null,
        edgeH: 0
    };
}

const BUILDERS = {
    castle: buildCastle,
    upbeat: buildEarth,
    forge: buildBasalt,
    scary: buildTimber,
    default: buildPanel,
};


const tiles = Object.create(null);

function getTiles(key) {
    if (key in tiles) return tiles[key];
    const build = BUILDERS[key] || BUILDERS.default;
    let out = null;
    try {
        out = build();
    } catch (e) {
        out = null;
    }
    tiles[key] = out;
    return out;
}









export function slabPatterns(ctx, theme) {
    if (!ctx || typeof ctx.createPattern !== 'function') return null;
    const key = (theme && theme.key) || 'default';
    let store = ctx.__brSlabPat;
    if (!store) {
        store = Object.create(null);
        ctx.__brSlabPat = store;
    }
    if (key in store) return store[key];

    let entry = null;
    const t = getTiles(key);
    if (t) {
        try {
            const body = t.body ? ctx.createPattern(t.body, 'repeat') : null;
            const edge = t.edge ? ctx.createPattern(t.edge, 'repeat-x') : null;
            if (body || edge) entry = {
                body,
                edge,
                edgeH: t.edgeH || 0
            };
        } catch (e) {
            entry = null;
        }
    }
    store[key] = entry;
    return entry;
}


export function _resetSlabTex() {
    for (const k of Object.keys(tiles)) delete tiles[k];
}






export function prewarmSlabTex() {
    if (!hasDOM()) return;
    const keys = Object.keys(BUILDERS).filter((k) => !(k in tiles));
    const idle = (typeof requestIdleCallback === 'function') ?
        (fn) => requestIdleCallback(fn) :
        (fn) => setTimeout(fn, 50);
    const step = () => {
        const k = keys.shift();
        if (k === undefined) return;
        if (!(k in tiles)) getTiles(k);
        if (keys.length) idle(step);
    };
    if (keys.length) idle(step);
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















import {
    N_
} from '../i18n.js';
import {
    SPRITES
} from './wearsprites.js';
import {
    faceOfCode,
    hex15,
    HAIR_STYLES,
    BEARD_STYLES,
    SKIN_FX
} from './look.js';

const TAU = Math.PI * 2;
const INK = '#141018';

export const WEAR_SLOTS = [{
        key: 'hat',
        label: N_('HAT')
    },
    {
        key: 'hair',
        label: N_('HAIR')
    },
    {
        key: 'beard',
        label: N_('FACIAL HAIR')
    },
    {
        key: 'eyes',
        label: N_('GLASSES')
    },
    {
        key: 'iris',
        label: N_('EYE COLOUR')
    },
    {
        key: 'skin',
        label: N_('SKIN')
    },
    {
        key: 'neck',
        label: N_('CHAIN')
    },
    {
        key: 'belt',
        label: N_('BELT')
    },
    {
        key: 'shoes',
        label: N_('SHOES')
    },
];
export const WEAR_KEYS = WEAR_SLOTS.map((s) => s.key);



const hexCache = new Map();

function hsl(h, s, l) {
    const key = ((h | 0) * 1000000 + (s | 0) * 1000 + (l | 0));
    let c = hexCache.get(key);
    if (c) return c;
    const S = s / 100,
        L = l / 100;
    const k = (n) => (n + h / 30) % 12;
    const a = S * Math.min(L, 1 - L);
    const f = (n) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const to = (x) => Math.round(x * 255).toString(16).padStart(2, '0');
    c = `#${to(f(0))}${to(f(8))}${to(f(4))}`;
    hexCache.set(key, c);
    return c;
}
const mixCache = new Map();

function mixHex(a, b, k) {
    const q = Math.round(Math.max(0, Math.min(1, k)) * 16);
    const key = a + b + q;
    let c = mixCache.get(key);
    if (c) return c;
    const x = parseInt(a.slice(1), 16),
        y = parseInt(b.slice(1), 16);
    const m = (sh) => Math.round(((x >> sh) & 255) + ((((y >> sh) & 255) - ((x >> sh) & 255)) * q) / 16);
    c = '#' + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1);
    mixCache.set(key, c);
    return c;
}







function hairInk(F, own, k = 0, key = 'hc') {
    const c = F && F[key];
    if (!c) return own;
    if (!k) return c;
    return k > 0 ? mixHex(c, '#ffffff', k) : mixHex(c, '#000000', -k);
}
const rgbaCache = new Map();

function hexA(hex, a) {
    const key = hex + a;
    let c = rgbaCache.get(key);
    if (!c) {
        const n = parseInt(hex.slice(1), 16);
        c = 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
        rgbaCache.set(key, c);
    }
    return c;
}








const ATLAS = {
    hi: null,
    lo: null
};
let atlasAsked = false;

function wantAtlas() {
    if (atlasAsked) return;
    atlasAsked = true;
    if (typeof Image === 'undefined') return;
    for (const tier of ['hi', 'lo']) {
        try {
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => {
                ATLAS[tier] = img;
            };
            img.onerror = () => {};
            img.src = `assets/cosmetics/wear-${tier}.webp`;
        } catch (e) {}
    }
}


export function preloadWearArt() {
    wantAtlas();
}


export function setWearAtlas(hi, lo) {
    atlasAsked = true;
    ATLAS.hi = hi || null;
    ATLAS.lo = lo || null;
}







function sprite(ctx, name, u, ox = 0, oy = 0, kx = 1, ky = 1, flip = false, tint = null, shade = false) {
    const s = SPRITES[name];
    if (!s) return false;
    wantAtlas();
    let tier = u > 24 ? 'hi' : 'lo';
    let img = ATLAS[tier];
    if (!img) {
        tier = tier === 'hi' ? 'lo' : 'hi';
        img = ATLAS[tier];
    }
    if (!img) return false;
    let c = s[tier];
    const b = s.b;

    if (tint) {
        const tc = tinted(img, name, tier, c, tint, s.l);
        if (!tc) return false;
        img = tc;
        c = [0, 0, tc.width, tc.height];
    }
    if (shade) {
        const sc = shaded(img, name, tier, c);
        if (sc) {
            img = sc;
            c = [0, 0, sc.width, sc.height];
        }
    }
    const x = b[0] * u * kx,
        y = oy + b[1] * u * ky,
        w = b[2] * u * kx,
        h = b[3] * u * ky;
    if (flip) {
        ctx.save();
        ctx.translate(ox, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, c[0], c[1], c[2], c[3], x, y, w, h);
        ctx.restore();
    } else {
        ctx.drawImage(img, c[0], c[1], c[2], c[3], ox + x, y, w, h);
    }
    return true;
}










const tintCache = new Map();
const lastTint = new Map();
let tintT = 0,
    tintMs = 0;
const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function tinted(img, name, tier, c, hex, L = 0) {
    const key = name + '|' + tier + '|' + hex;
    let cv = tintCache.get(key);
    if (cv !== undefined) return cv;
    const t0 = clock();
    if (t0 - tintT > 16) {
        tintT = t0;
        tintMs = 0;
    }
    if (tintMs > 6) return lastTint.get(name + '|' + tier) || null;
    cv = null;
    try {
        if (typeof document !== 'undefined') {
            const w = Math.max(1, c[2] | 0),
                h = Math.max(1, c[3] | 0);
            const el = document.createElement('canvas');
            el.width = w;
            el.height = h;
            const x = el.getContext('2d', {
                willReadFrequently: true
            });
            x.drawImage(img, c[0], c[1], c[2], c[3], 0, 0, w, h);
            const data = x.getImageData(0, 0, w, h);
            const d = data.data;
            let base = L;
            if (!base) {
                let sum = 0,
                    n = 0;
                for (let i = 0; i < d.length; i += 4) {
                    if (d[i + 3] < 200) continue;
                    const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
                    if (l < 48) continue;
                    sum += l;
                    n++;
                }
                base = n ? sum / n : 128;
            }
            const t = parseInt(hex.slice(1), 16);
            const tr = (t >> 16) & 255,
                tg = (t >> 8) & 255,
                tb = t & 255;
            const tl = Math.max(24, 0.299 * tr + 0.587 * tg + 0.114 * tb);
            for (let i = 0; i < d.length; i += 4) {
                if (!d[i + 3]) continue;
                const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
                const k = l / base;


                const up = k > 1 ? Math.min(1, ((k - 1) * base) / Math.max(1, 255 - tl)) : 0;
                const m = Math.min(1, k);
                d[i] = Math.min(255, tr * m + (255 - tr) * up);
                d[i + 1] = Math.min(255, tg * m + (255 - tg) * up);
                d[i + 2] = Math.min(255, tb * m + (255 - tb) * up);
            }
            x.putImageData(data, 0, 0);
            cv = el;
        }
    } catch (e) {
        cv = null;
    }
    tintMs += clock() - t0;
    tintCache.set(key, cv);
    if (cv) lastTint.set(name + '|' + tier, cv);

    if (tintCache.size > 128) tintCache.delete(tintCache.keys().next().value);
    return cv;
}




const shadeCache = new Map();

function shaded(img, name, tier, c) {
    const key = name + '|' + tier;
    let cv = shadeCache.get(key);
    if (cv !== undefined) return cv;
    cv = null;
    try {
        if (typeof document !== 'undefined') {
            const el = document.createElement('canvas');
            el.width = Math.max(1, c[2] | 0);
            el.height = Math.max(1, c[3] | 0);
            const x = el.getContext('2d');
            x.drawImage(img, c[0], c[1], c[2], c[3], 0, 0, el.width, el.height);
            x.globalCompositeOperation = 'source-atop';
            x.fillStyle = 'rgba(0,0,0,0.34)';
            x.fillRect(0, 0, el.width, el.height);
            cv = el;
        }
    } catch (e) {
        cv = null;
    }
    shadeCache.set(key, cv);
    return cv;
}

function circle(ctx, x, y, r) {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, TAU);
}

function rrect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function lw(ctx, w) {
    ctx.lineWidth = Math.max(1, w);
}


function twinkle(ctx, x, y, r, alpha, colour = '#fffbe6') {
    if (alpha <= 0.02 || r <= 0.3) return;
    const A = ctx.globalAlpha;
    ctx.globalAlpha = A * alpha;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
    ctx.globalAlpha = A;
}

function glint(ctx, x, y, r, t, period, phase) {
    const g = ((t + phase) % period) / 0.5;
    if (g < 1) twinkle(ctx, x, y, r * Math.sin(g * Math.PI), 1);
}


function capPath(ctx, u, r, sideY, ctrlY) {
    const x = Math.sqrt(Math.max(0.01, r * r - sideY * sideY));
    ctx.beginPath();
    ctx.arc(0, 0, r * u, Math.atan2(sideY, -x), Math.atan2(sideY, x));
    ctx.quadraticCurveTo(0, ctrlY * u, -x * u, sideY * u);
    ctx.closePath();
}

function spike(ctx, u, a, rb, len, w, lean) {
    const ap = a + lean;
    ctx.moveTo(Math.cos(a - w) * rb * u, Math.sin(a - w) * rb * u);
    ctx.lineTo(Math.cos(ap) * (rb + len) * u, Math.sin(ap) * (rb + len) * u);
    ctx.lineTo(Math.cos(a + w) * rb * u, Math.sin(a + w) * rb * u);
}


function hairTie(ctx, u, x, y, a, r = 0.16) {
    ctx.fillStyle = '#ff4f9a';
    ctx.beginPath();
    ctx.ellipse(x, y, r * u, r * 0.6 * u, a, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#b8236a';
    lw(ctx, 0.035 * u);
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.55 * u, r * 0.3 * u, a, 0, TAU);
    ctx.stroke();
}





const G_LIGHT = '#ffe07a',
    G_MID = '#f2c443',
    G_DARK = '#a8741a',
    G_DEEP = '#7a5210';

const HATS = [{
        id: 'party',
        name: N_('PARTY HAT'),
        price: 100,
        tier: 'COMMON',
        cover: false,
        blurb: N_('It is always somebody\'s birthday.'),
        draw(ctx, u, F) {
            const tip = F.t * 1.3;
            const ax = 0.28 * u + Math.sin(tip) * 0.04 * u,
                ay = -2.15 * u;
            const lx = -0.62 * u,
                rx = 0.66 * u,
                by = -0.72 * u;
            ctx.fillStyle = '#ff5ab4';
            ctx.beginPath();
            ctx.moveTo(lx, by);
            ctx.lineTo(ax, ay);
            ctx.lineTo(rx, by - 0.12 * u);
            ctx.quadraticCurveTo(0, by + 0.1 * u, lx, by);
            ctx.fill();

            ctx.fillStyle = '#ffe45a';
            for (const [a, b] of [
                    [0.2, 0.34],
                    [0.52, 0.64]
                ]) {
                const p = (s) => [lx + (ax - lx) * s, by + (ay - by) * s];
                const q = (s) => [rx + (ax - rx) * s, by - 0.12 * u + (ay - by + 0.12 * u) * s];
                const [x1, y1] = p(a), [x2, y2] = p(b), [x3, y3] = q(b), [x4, y4] = q(a);
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.lineTo(x3, y3);
                ctx.lineTo(x4, y4);
                ctx.fill();
            }
            ctx.strokeStyle = 'rgba(0,0,0,0.3)';
            lw(ctx, 0.05 * u);
            ctx.beginPath();
            ctx.moveTo(lx, by);
            ctx.lineTo(ax, ay);
            ctx.lineTo(rx, by - 0.12 * u);
            ctx.stroke();
            ctx.fillStyle = '#7fe0ff';
            ctx.beginPath();
            circle(ctx, ax, ay, 0.2 * u);
            ctx.fill();
        },
    },
    {
        id: 'cap',
        name: N_('SNAPBACK'),
        price: 150,
        tier: 'COMMON',
        cover: true,
        blurb: N_('Brim forward. Mean it.'),
        draw(ctx, u, F) {
            const d = F.facing;
            ctx.fillStyle = '#2f6fe0';
            capPath(ctx, u, 1.07, -0.42, -0.62);
            ctx.fill();
            ctx.fillStyle = '#4a86f0';
            ctx.beginPath();
            ctx.arc(0, -0.42 * u, 0.62 * u, Math.PI * 1.15, Math.PI * 1.85);
            ctx.lineTo(0, -0.5 * u);
            ctx.fill();
            ctx.fillStyle = '#f2f2f5';
            ctx.beginPath();
            circle(ctx, F.fx * 0.6, -0.78 * u, 0.15 * u);
            ctx.fill();
            ctx.fillStyle = '#1b3f8a';
            ctx.beginPath();
            circle(ctx, 0, -1.06 * u, 0.08 * u);
            ctx.fill();

            ctx.fillStyle = '#1d4ca8';
            ctx.beginPath();
            if (d) ctx.ellipse(d * 0.72 * u, -0.56 * u, 0.78 * u, 0.14 * u, d * 0.08, 0, TAU);
            else ctx.ellipse(0, -0.52 * u, 1.12 * u, 0.17 * u, 0, 0, Math.PI);
            ctx.fill();
        },
    },
    {
        id: 'beanie',
        name: N_('BEANIE'),
        price: 200,
        tier: 'COMMON',
        cover: true,
        blurb: N_('Cosy. Slightly too big.'),
        draw(ctx, u, F) {
            ctx.fillStyle = '#d8453b';
            ctx.beginPath();
            ctx.arc(0, -0.6 * u, 0.98 * u, Math.PI, TAU);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#b3342c';
            lw(ctx, 0.06 * u);
            ctx.beginPath();
            ctx.arc(0, -0.6 * u, 0.62 * u, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, -1.56 * u);
            ctx.lineTo(0, -0.66 * u);
            ctx.stroke();

            ctx.fillStyle = '#b8352d';
            ctx.fillRect(-1.06 * u, -0.8 * u, 2.12 * u, 0.32 * u);
            if (F.hq) {
                ctx.strokeStyle = 'rgba(0,0,0,0.18)';
                lw(ctx, 0.04 * u);
                ctx.beginPath();
                for (let i = -4; i <= 4; i++) {
                    ctx.moveTo(i * 0.23 * u, -0.77 * u);
                    ctx.lineTo(i * 0.23 * u, -0.51 * u);
                }
                ctx.stroke();
            }
            ctx.fillStyle = '#f4ecdc';
            ctx.beginPath();
            circle(ctx, 0, -1.62 * u, 0.27 * u);
            ctx.fill();
        },
    },
    {
        id: 'catears',
        name: N_('CAT EARS'),
        price: 350,
        tier: 'RARE',
        cover: false,
        blurb: N_('Twitch included.'),
        draw(ctx, u, F) {
            const cyc = F.t % 3.4;
            for (const s of [-1, 1]) {
                const tw = s === 1 && cyc < 0.22 ? Math.sin((cyc / 0.22) * Math.PI) * 0.22 : 0;
                const a = -Math.PI / 2 + s * 0.62 + s * tw;
                const bx1 = Math.cos(a - 0.3) * 0.94 * u,
                    by1 = Math.sin(a - 0.3) * 0.94 * u;
                const bx2 = Math.cos(a + 0.3) * 0.94 * u,
                    by2 = Math.sin(a + 0.3) * 0.94 * u;
                const tx = Math.cos(a) * 1.78 * u,
                    ty = Math.sin(a) * 1.78 * u;
                ctx.fillStyle = '#2a2a33';
                ctx.beginPath();
                ctx.moveTo(bx1, by1);
                ctx.quadraticCurveTo(tx * 0.9, ty * 0.9, tx, ty);
                ctx.lineTo(bx2, by2);
                ctx.fill();
                ctx.fillStyle = '#ff9ec7';
                const mx = (bx1 + bx2) / 2,
                    my = (by1 + by2) / 2;
                ctx.beginPath();
                ctx.moveTo(mx + (bx1 - mx) * 0.55, my + (by1 - my) * 0.55 - 0.06 * u);
                ctx.lineTo(mx + (tx - mx) * 0.78, my + (ty - my) * 0.78);
                ctx.lineTo(mx + (bx2 - mx) * 0.55, my + (by2 - my) * 0.55 - 0.06 * u);
                ctx.fill();
            }
            ctx.strokeStyle = '#2a2a33';
            lw(ctx, 0.14 * u);
            ctx.beginPath();
            ctx.arc(0, 0, 0.98 * u, Math.PI * 1.08, Math.PI * 1.92);
            ctx.stroke();
        },
    },
    {
        id: 'propeller',
        name: N_('PROPELLER CAP'),
        price: 450,
        tier: 'RARE',
        cover: true,
        blurb: N_('Does not fly. We checked.'),
        draw(ctx, u, F) {
            const cols = ['#e8342c', '#ffd23c', '#2f7fe8', '#3fc26a'];
            for (let i = 0; i < 4; i++) {
                ctx.fillStyle = cols[i];
                ctx.beginPath();
                ctx.moveTo(0, -0.55 * u);
                ctx.arc(0, -0.55 * u, 0.96 * u, Math.PI + (i * Math.PI) / 4, Math.PI + ((i + 1) * Math.PI) / 4);
                ctx.closePath();
                ctx.fill();
            }
            ctx.fillStyle = '#e8e8f0';
            ctx.fillRect(-1.0 * u, -0.66 * u, 2.0 * u, 0.16 * u);
            ctx.strokeStyle = '#3a3a44';
            lw(ctx, 0.08 * u);
            ctx.beginPath();
            ctx.moveTo(0, -1.5 * u);
            ctx.lineTo(0, -1.86 * u);
            ctx.stroke();
            const a = F.t * 16;
            const half = (0.12 + 0.95 * Math.abs(Math.cos(a))) * u;
            ctx.fillStyle = 'rgba(232,232,240,0.28)';
            ctx.beginPath();
            ctx.ellipse(0, -1.9 * u, 1.05 * u, 0.1 * u, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#ff5a3c';
            ctx.beginPath();
            ctx.ellipse(0, -1.9 * u, half, 0.1 * u, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#3a3a44';
            ctx.beginPath();
            circle(ctx, 0, -1.9 * u, 0.08 * u);
            ctx.fill();
        },
    },
    {
        id: 'cowboy',
        name: N_('COWBOY HAT'),
        price: 550,
        tier: 'RARE',
        cover: true,
        blurb: N_('This arena ain\'t big enough.'),
        draw(ctx, u) {
            ctx.fillStyle = '#a06a34';
            ctx.beginPath();
            ctx.moveTo(-0.78 * u, -0.6 * u);
            ctx.quadraticCurveTo(-0.9 * u, -1.35 * u, -0.66 * u, -1.6 * u);
            ctx.quadraticCurveTo(-0.3 * u, -1.38 * u, 0, -1.46 * u);
            ctx.quadraticCurveTo(0.3 * u, -1.38 * u, 0.66 * u, -1.6 * u);
            ctx.quadraticCurveTo(0.9 * u, -1.35 * u, 0.78 * u, -0.6 * u);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#3a2414';
            ctx.fillRect(-0.84 * u, -0.86 * u, 1.68 * u, 0.2 * u);
            ctx.fillStyle = '#8a5a2b';
            ctx.beginPath();
            ctx.moveTo(-1.9 * u, -1.0 * u);
            ctx.quadraticCurveTo(-1.3 * u, -0.38 * u, 0, -0.44 * u);
            ctx.quadraticCurveTo(1.3 * u, -0.38 * u, 1.9 * u, -1.0 * u);
            ctx.quadraticCurveTo(1.3 * u, -0.6 * u, 0, -0.68 * u);
            ctx.quadraticCurveTo(-1.3 * u, -0.6 * u, -1.9 * u, -1.0 * u);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.25)';
            lw(ctx, 0.05 * u);
            ctx.stroke();
        },
    },
    {
        id: 'viking',
        name: N_('VIKING HELM'),
        price: 750,
        tier: 'EPIC',
        cover: true,
        blurb: N_('Horns up. Always.'),
        draw(ctx, u, F) {
            for (const s of [-1, 1]) {
                ctx.fillStyle = '#efe3c2';
                ctx.beginPath();
                ctx.moveTo(s * 0.9 * u, -0.9 * u);
                ctx.quadraticCurveTo(s * 1.85 * u, -0.95 * u, s * 1.95 * u, -1.95 * u);
                ctx.quadraticCurveTo(s * 1.5 * u, -1.1 * u, s * 0.86 * u, -0.5 * u);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = '#b9a67a';
                lw(ctx, 0.07 * u);
                ctx.beginPath();
                ctx.moveTo(s * 1.28 * u, -1.05 * u);
                ctx.lineTo(s * 1.16 * u, -0.66 * u);
                ctx.stroke();
            }
            ctx.fillStyle = '#9aa3ad';
            ctx.beginPath();
            ctx.arc(0, -0.42 * u, 1.04 * u, Math.PI, TAU);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.45)';
            lw(ctx, 0.1 * u);
            ctx.beginPath();
            ctx.arc(0, -0.42 * u, 0.74 * u, Math.PI * 1.2, Math.PI * 1.45);
            ctx.stroke();
            ctx.fillStyle = '#6d757f';
            ctx.fillRect(-1.08 * u, -0.6 * u, 2.16 * u, 0.26 * u);
            ctx.fillRect(F.fx - 0.1 * u, -0.46 * u, 0.2 * u, 0.5 * u);
            ctx.fillStyle = '#c9d0d8';
            ctx.beginPath();
            for (let i = -2; i <= 2; i++) circle(ctx, i * 0.42 * u, -0.47 * u, 0.06 * u);
            ctx.fill();
        },
    },
    {
        id: 'tophat',
        name: N_('TOP HAT'),
        price: 850,
        tier: 'EPIC',
        cover: true,
        blurb: N_('Distinguished violence.'),
        draw(ctx, u) {
            ctx.fillStyle = '#15151b';
            ctx.beginPath();
            ctx.ellipse(0, -0.7 * u, 1.22 * u, 0.2 * u, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#1f1f28';
            ctx.beginPath();
            ctx.moveTo(-0.76 * u, -0.72 * u);
            ctx.lineTo(-0.84 * u, -2.25 * u);
            ctx.lineTo(0.84 * u, -2.25 * u);
            ctx.lineTo(0.76 * u, -0.72 * u);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#2c2c38';
            ctx.beginPath();
            ctx.ellipse(0, -2.25 * u, 0.84 * u, 0.15 * u, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#c0303a';
            ctx.beginPath();
            ctx.moveTo(-0.77 * u, -1.06 * u);
            ctx.lineTo(0.77 * u, -1.06 * u);
            ctx.lineTo(0.76 * u, -0.8 * u);
            ctx.lineTo(-0.76 * u, -0.8 * u);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.14)';
            lw(ctx, 0.08 * u);
            ctx.beginPath();
            ctx.moveTo(-0.52 * u, -2.1 * u);
            ctx.lineTo(-0.5 * u, -1.14 * u);
            ctx.stroke();
        },
    },
    {
        id: 'halo',
        name: N_('HALO'),
        price: 1200,
        tier: 'LEGENDARY',
        cover: false,
        blurb: N_('Innocent. Allegedly.'),
        draw(ctx, u, F) {
            const y = (-1.5 + Math.sin(F.t * 2.2) * 0.07) * u;
            const A = ctx.globalAlpha;
            ctx.globalAlpha = A * (0.28 + 0.1 * Math.sin(F.t * 3.1));
            ctx.strokeStyle = '#ffe16a';
            lw(ctx, 0.46 * u);
            ctx.beginPath();
            ctx.ellipse(0, y, 0.9 * u, 0.24 * u, 0, 0, TAU);
            ctx.stroke();
            ctx.globalAlpha = A;
            ctx.strokeStyle = '#fff4b8';
            lw(ctx, 0.16 * u);
            ctx.beginPath();
            ctx.ellipse(0, y, 0.9 * u, 0.24 * u, 0, 0, TAU);
            ctx.stroke();
            glint(ctx, 0.7 * u, y - 0.12 * u, 0.3 * u, F.t, 2.6, 0.3);
        },
    },
    {
        id: 'knight',
        name: N_('KNIGHT HELM'),
        price: 1300,
        tier: 'LEGENDARY',
        cover: true,
        blurb: N_('Chivalry is not dead.'),

        plume(ctx, u) {
            ctx.fillStyle = '#c4162c';
            ctx.beginPath();
            ctx.moveTo(-0.12 * u, -1.12 * u);
            ctx.bezierCurveTo(-0.3 * u, -1.75 * u, -0.05 * u, -2.2 * u, -0.55 * u, -2.3 * u);
            ctx.bezierCurveTo(-1.0 * u, -2.36 * u, -1.32 * u, -2.0 * u, -1.36 * u, -1.6 * u);
            ctx.bezierCurveTo(-1.1 * u, -1.86 * u, -0.72 * u, -1.8 * u, -0.6 * u, -1.5 * u);
            ctx.bezierCurveTo(-0.5 * u, -1.3 * u, -0.3 * u, -1.2 * u, 0.12 * u, -1.12 * u);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ff5a6a';
            lw(ctx, 0.05 * u);
            ctx.beginPath();
            ctx.moveTo(-0.1 * u, -1.3 * u);
            ctx.quadraticCurveTo(-0.2 * u, -2.0 * u, -0.7 * u, -2.16 * u);
            ctx.moveTo(-0.4 * u, -1.5 * u);
            ctx.quadraticCurveTo(-0.7 * u, -1.95 * u, -1.15 * u, -1.86 * u);
            ctx.stroke();
            ctx.strokeStyle = '#8c1020';
            lw(ctx, 0.04 * u);
            ctx.beginPath();
            ctx.moveTo(-0.3 * u, -1.4 * u);
            ctx.quadraticCurveTo(-0.55 * u, -1.95 * u, -1.0 * u, -2.0 * u);
            ctx.stroke();
        },
        draw(ctx, u, F) {
            ctx.save();
            ctx.translate(0, -1.22 * u);
            ctx.rotate(Math.sin(F.t * 1.9) * 0.05);
            ctx.translate(0, 1.22 * u);
            this.plume(ctx, u);
            ctx.restore();

            ctx.fillStyle = '#a9b2bc';
            ctx.beginPath();
            ctx.moveTo(-0.74 * u, 0.62 * u);
            ctx.lineTo(-1.04 * u, 0.5 * u);
            ctx.lineTo(-1.1 * u, -0.1 * u);
            ctx.arc(0, -0.1 * u, 1.1 * u, Math.PI, TAU);
            ctx.lineTo(1.04 * u, 0.5 * u);
            ctx.lineTo(0.74 * u, 0.62 * u);
            ctx.lineTo(0.76 * u, -0.3 * u);
            ctx.quadraticCurveTo(0, -0.66 * u, -0.76 * u, -0.3 * u);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#5f6772';
            lw(ctx, 0.06 * u);
            ctx.stroke();

            ctx.fillStyle = '#c9d0d8';
            ctx.beginPath();
            ctx.moveTo(-0.1 * u, -1.18 * u);
            ctx.lineTo(0.1 * u, -1.18 * u);
            ctx.lineTo(0.08 * u, -0.5 * u);
            ctx.lineTo(-0.08 * u, -0.5 * u);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.55)';
            lw(ctx, 0.1 * u);
            ctx.beginPath();
            ctx.arc(0, -0.1 * u, 0.82 * u, Math.PI * 1.18, Math.PI * 1.4);
            ctx.stroke();

            ctx.strokeStyle = G_MID;
            lw(ctx, 0.08 * u);
            ctx.beginPath();
            ctx.moveTo(-0.74 * u, 0.6 * u);
            ctx.lineTo(-0.76 * u, -0.3 * u);
            ctx.quadraticCurveTo(0, -0.66 * u, 0.76 * u, -0.3 * u);
            ctx.lineTo(0.74 * u, 0.6 * u);
            ctx.stroke();
            ctx.fillStyle = G_LIGHT;
            ctx.beginPath();
            for (const [x, y] of [
                    [-0.93, 0.36],
                    [-0.95, 0.04],
                    [-0.88, -0.6],
                    [0.88, -0.6],
                    [0.95, 0.04],
                    [0.93, 0.36]
                ]) circle(ctx, x * u, y * u, 0.06 * u);
            ctx.fill();
            glint(ctx, -0.5 * u, -0.85 * u, 0.3 * u, F.t, 2.5, 0.4);
        },
    },
    {
        id: 'crown',
        name: N_('GOLD CROWN'),
        price: 2200,
        tier: 'GOLD',
        set: 'gold',
        cover: false,
        blurb: N_('Heavy is the head. Part of the GOLD SET.'),
        draw(ctx, u, F) {
            ctx.fillStyle = G_MID;
            ctx.beginPath();
            ctx.moveTo(-0.86 * u, -0.56 * u);
            ctx.lineTo(-0.98 * u, -1.58 * u);
            ctx.lineTo(-0.48 * u, -1.1 * u);
            ctx.lineTo(0, -1.8 * u);
            ctx.lineTo(0.48 * u, -1.1 * u);
            ctx.lineTo(0.98 * u, -1.58 * u);
            ctx.lineTo(0.86 * u, -0.56 * u);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = G_DARK;
            lw(ctx, 0.06 * u);
            ctx.stroke();
            ctx.fillStyle = G_LIGHT;
            ctx.fillRect(-0.88 * u, -0.84 * u, 1.76 * u, 0.24 * u);
            ctx.fillStyle = '#e8263a';
            ctx.beginPath();
            circle(ctx, 0, -0.72 * u, 0.11 * u);
            ctx.fill();
            ctx.fillStyle = '#2fa8ff';
            ctx.beginPath();
            circle(ctx, -0.5 * u, -0.72 * u, 0.08 * u);
            circle(ctx, 0.5 * u, -0.72 * u, 0.08 * u);
            ctx.fill();
            ctx.fillStyle = '#fff3b0';
            ctx.beginPath();
            circle(ctx, -0.98 * u, -1.58 * u, 0.1 * u);
            circle(ctx, 0, -1.8 * u, 0.12 * u);
            circle(ctx, 0.98 * u, -1.58 * u, 0.1 * u);
            ctx.fill();
            glint(ctx, 0, -1.8 * u, 0.38 * u, F.t, 2.2, 0);
            glint(ctx, -0.6 * u, -0.95 * u, 0.28 * u, F.t, 2.2, 1.1);
        },
    },
];





const HAIR = [{
        id: 'buzz',
        name: N_('BUZZ CUT'),
        price: 100,
        tier: 'COMMON',
        lift: 0.05,
        blurb: N_('Low maintenance, high aggression.'),
        front(ctx, u, F) {
            ctx.fillStyle = F && F.hc ? hexA(F.hc, 0.6) : 'rgba(28,22,20,0.6)';
            capPath(ctx, u, 1.04, -0.3, -0.92);
            ctx.fill();
        },
    },
    {
        id: 'bowlcut',
        name: N_('BOWL CUT'),
        price: 150,
        tier: 'COMMON',
        lift: 0.12,
        blurb: N_('Cut round an actual bowl.'),
        front(ctx, u, F) {
            const p = F.fx * 0.5;
            ctx.fillStyle = hairInk(F, '#5a3a22');
            ctx.beginPath();
            ctx.arc(0, 0, 1.1 * u, Math.atan2(0.2, -1.08), Math.atan2(0.2, 1.08));
            ctx.lineTo(0.84 * u + p, 0.2 * u);
            ctx.lineTo(0.8 * u + p, -0.38 * u);
            ctx.quadraticCurveTo(p, -0.32 * u, -0.8 * u + p, -0.38 * u);
            ctx.lineTo(-0.84 * u + p, 0.2 * u);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = hairInk(F, '#8a5a34', 0.25);
            lw(ctx, 0.08 * u);
            ctx.beginPath();
            ctx.arc(0, 0, 0.86 * u, Math.PI * 1.14, Math.PI * 1.4);
            ctx.stroke();
            if (!F.hq) return;
            ctx.strokeStyle = hairInk(F, '#3a2414', -0.3);
            lw(ctx, 0.035 * u);
            ctx.beginPath();
            for (let i = -3; i <= 3; i++) {
                const x = i * 0.2 * u + p;
                ctx.moveTo(x, -0.56 * u);
                ctx.lineTo(x, -0.42 * u);
            }
            ctx.stroke();
        },
    },
    {
        id: 'bob',
        name: N_('BOB'),
        price: 200,
        tier: 'COMMON',
        lift: 0.14,
        blurb: N_('Chin length. Zero nonsense.'),
        back(ctx, u, F) {
            const bx = -F.facing * 0.12 * u,
                y0 = -0.05 * u,
                R = 1.14 * u;
            const ex = Math.cos(Math.PI * 0.18) * R,
                ey = y0 + Math.sin(Math.PI * 0.18) * R;
            ctx.fillStyle = hairInk(F, '#4a3426', -0.14);
            ctx.beginPath();
            ctx.arc(bx, y0, R, Math.PI * 0.82, Math.PI * 2.18);

            ctx.quadraticCurveTo(bx + ex + 0.04 * u, ey + 0.22 * u, bx + ex - 0.2 * u, ey + 0.18 * u);
            ctx.lineTo(bx - ex + 0.2 * u, ey + 0.18 * u);
            ctx.quadraticCurveTo(bx - ex - 0.04 * u, ey + 0.22 * u, bx - ex, ey);
            ctx.closePath();
            ctx.fill();
        },
        front(ctx, u, F) {
            const p = F.fx * 0.45;
            ctx.fillStyle = hairInk(F, '#4a3426');
            ctx.beginPath();
            ctx.arc(0, 0, 1.12 * u, Math.atan2(0.5, -1.0), Math.atan2(0.5, 1.0));
            ctx.quadraticCurveTo(0.96 * u, 0.68 * u, 0.8 * u + p * 0.5, 0.58 * u);
            ctx.quadraticCurveTo(0.86 * u + p, 0.05 * u, 0.74 * u + p, -0.38 * u);
            ctx.quadraticCurveTo(p, -0.33 * u, -0.74 * u + p, -0.38 * u);
            ctx.quadraticCurveTo(-0.86 * u + p, 0.05 * u, -0.8 * u + p * 0.5, 0.58 * u);
            ctx.quadraticCurveTo(-0.96 * u, 0.68 * u, -1.0 * u, 0.5 * u);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = hairInk(F, '#7a5a40', 0.25);
            lw(ctx, 0.08 * u);
            ctx.beginPath();
            ctx.arc(0, 0, 0.88 * u, Math.PI * 1.12, Math.PI * 1.38);
            ctx.stroke();
            if (!F.hq) return;
            ctx.strokeStyle = hairInk(F, '#2e2018', -0.3);
            lw(ctx, 0.035 * u);
            ctx.beginPath();
            for (let i = -3; i <= 3; i++) {
                const x = i * 0.19 * u + p;
                ctx.moveTo(x, -0.58 * u);
                ctx.lineTo(x, -0.42 * u);
            }
            ctx.stroke();
        },
    },
    {
        id: 'middlepart',
        name: N_('MIDDLE PART'),
        price: 250,
        tier: 'COMMON',
        lift: 0.18,
        blurb: N_('Curtains, 1998 edition.'),
        front(ctx, u, F) {
            const c = hairInk(F, '#4a2f1d'),
                hi = hairInk(F, '#7a4e30', 0.25);
            ctx.fillStyle = c;
            capPath(ctx, u, 1.1, -0.2, -0.95);
            ctx.fill();
            const p = F.fx * 0.4;
            for (const s of [-1, 1]) {
                ctx.fillStyle = c;
                ctx.beginPath();
                ctx.moveTo(p, -1.08 * u);
                ctx.quadraticCurveTo(s * 0.62 * u, -1.02 * u, s * 1.1 * u, -0.08 * u);
                ctx.quadraticCurveTo(s * 0.86 * u, -0.46 * u, s * 0.32 * u, -0.5 * u);
                ctx.quadraticCurveTo(s * 0.12 * u + p, -0.68 * u, p, -0.86 * u);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = hi;
                lw(ctx, 0.07 * u);
                ctx.beginPath();
                ctx.moveTo(p + s * 0.14 * u, -0.98 * u);
                ctx.quadraticCurveTo(s * 0.66 * u, -0.9 * u, s * 0.98 * u, -0.34 * u);
                ctx.stroke();
            }
        },
    },
    {
        id: 'ponytail',
        name: N_('PONYTAIL'),
        price: 250,
        tier: 'COMMON',
        lift: 0.1,
        blurb: N_('Swishes when you dodge.'),

        tie(F) {
            const s = F.facing === -1 ? -1 : 1;
            return {
                s,
                x: -s * 0.98,
                y: -0.66,
                a: Math.sin(F.t * 2.6) * 0.08
            };
        },
        back(ctx, u, F) {
            const T = this.tie(F);
            ctx.save();
            ctx.translate(T.x * u, T.y * u);
            ctx.rotate(T.a);
            ctx.scale(T.s, 1);
            ctx.fillStyle = hairInk(F, '#6b4226', -0.06);
            ctx.beginPath();
            ctx.moveTo(0.1 * u, -0.14 * u);
            ctx.quadraticCurveTo(-0.5 * u, -0.22 * u, -0.56 * u, 0.4 * u);
            ctx.quadraticCurveTo(-0.58 * u, 1.0 * u, -0.22 * u, 1.48 * u);
            ctx.quadraticCurveTo(-0.3 * u, 0.9 * u, -0.06 * u, 0.48 * u);
            ctx.quadraticCurveTo(0.1 * u, 0.2 * u, 0.12 * u, 0.12 * u);
            ctx.closePath();
            ctx.fill();
            if (F.hq) {
                ctx.strokeStyle = hairInk(F, '#9a6a40', 0.2);
                lw(ctx, 0.05 * u);
                ctx.beginPath();
                ctx.moveTo(-0.22 * u, 0.05 * u);
                ctx.quadraticCurveTo(-0.42 * u, 0.6 * u, -0.26 * u, 1.1 * u);
                ctx.stroke();
            }
            ctx.restore();
        },
        front(ctx, u, F) {
            const T = this.tie(F);
            ctx.fillStyle = hairInk(F, '#6b4226');
            capPath(ctx, u, 1.07, -0.1, -1.04);
            ctx.fill();

            ctx.strokeStyle = hairInk(F, '#9a6a40', 0.25);
            lw(ctx, 0.06 * u);
            ctx.beginPath();
            for (const k of [0, 1, 2]) {
                const x0 = (0.55 - k * 0.45) * u * T.s + F.fx * 0.4;
                ctx.moveTo(x0, (-0.62 - k * 0.05) * u);
                ctx.quadraticCurveTo(x0 - T.s * 0.4 * u, -1.0 * u, -T.s * 0.86 * u, -0.7 * u);
            }
            ctx.stroke();
            hairTie(ctx, u, T.x * u, T.y * u, T.s * 0.94 + T.a);
        },
    },
    {
        id: 'long',
        name: N_('LONG HAIR'),
        price: 300,
        tier: 'RARE',
        lift: 0.12,
        blurb: N_('Always blowing in some wind.'),
        back(ctx, u, F) {
            const bx = -F.facing * 0.14 * u,
                sw = Math.sin(F.t * 1.7) * 0.05 * u;
            const R = 1.12 * u,
                ax = Math.cos(Math.PI * 0.06) * R,
                ay = Math.sin(Math.PI * 0.06) * R;
            ctx.fillStyle = hairInk(F, '#4a2f1d', -0.14);
            ctx.beginPath();
            ctx.arc(bx, 0, R, Math.PI * 0.94, Math.PI * 2.06);

            ctx.quadraticCurveTo(bx + 1.26 * u, 1.0 * u, bx + 1.2 * u + sw, 1.86 * u);
            ctx.lineTo(bx + 1.02 * u + sw, 1.7 * u);
            ctx.lineTo(bx + 0.9 * u + sw, 1.94 * u);
            ctx.lineTo(bx + 0.74 * u + sw, 1.68 * u);
            ctx.quadraticCurveTo(bx + 0.6 * u, 1.0 * u, bx + 0.6 * u, 0.5 * u);
            ctx.lineTo(bx - 0.6 * u, 0.5 * u);
            ctx.quadraticCurveTo(bx - 0.6 * u, 1.0 * u, bx - 0.74 * u + sw, 1.68 * u);
            ctx.lineTo(bx - 0.9 * u + sw, 1.94 * u);
            ctx.lineTo(bx - 1.02 * u + sw, 1.7 * u);
            ctx.lineTo(bx - 1.2 * u + sw, 1.86 * u);
            ctx.quadraticCurveTo(bx - 1.26 * u, 1.0 * u, bx - ax, ay);
            ctx.closePath();
            ctx.fill();
            if (!F.hq) return;
            ctx.strokeStyle = hairInk(F, '#2e1c10', -0.35);
            lw(ctx, 0.04 * u);
            ctx.beginPath();
            for (const s of [-1, 1]) {
                ctx.moveTo(bx + s * 1.0 * u, 0.9 * u);
                ctx.quadraticCurveTo(bx + s * 1.06 * u, 1.3 * u, bx + s * 1.0 * u + sw, 1.66 * u);
                ctx.moveTo(bx + s * 0.8 * u, 1.0 * u);
                ctx.quadraticCurveTo(bx + s * 0.82 * u, 1.3 * u, bx + s * 0.86 * u + sw, 1.6 * u);
            }
            ctx.stroke();
        },
        front(ctx, u, F) {

            const s = F.facing === -1 ? -1 : 1,
                q = F.fx * 0.45 * s;
            ctx.save();
            ctx.scale(s, 1);
            ctx.fillStyle = hairInk(F, '#4a2f1d');
            ctx.beginPath();
            ctx.arc(0, 0, 1.1 * u, Math.atan2(0.3, -1.06), Math.atan2(0.3, 1.06));
            ctx.lineTo(1.1 * u, 0.66 * u);
            ctx.quadraticCurveTo(1.0 * u, 0.74 * u, 0.9 * u + q * 0.5, 0.68 * u);
            ctx.quadraticCurveTo(0.88 * u + q, 0.1 * u, 0.84 * u + q, -0.18 * u);
            ctx.quadraticCurveTo(0.32 * u + q, -0.3 * u, -0.16 * u + q, -0.66 * u);
            ctx.quadraticCurveTo(-0.6 * u + q, -0.62 * u, -0.82 * u + q, -0.3 * u);
            ctx.quadraticCurveTo(-0.9 * u + q, 0.1 * u, -0.88 * u + q * 0.5, 0.68 * u);
            ctx.quadraticCurveTo(-1.0 * u, 0.74 * u, -1.1 * u, 0.66 * u);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = hairInk(F, '#7a4e30', 0.25);
            lw(ctx, 0.07 * u);
            ctx.beginPath();
            ctx.moveTo(-0.12 * u + q, -0.88 * u);
            ctx.quadraticCurveTo(0.5 * u + q, -0.78 * u, 0.86 * u, -0.32 * u);
            if (F.hq) {
                ctx.moveTo(-0.3 * u + q, -0.95 * u);
                ctx.quadraticCurveTo(-0.7 * u, -0.8 * u, -0.92 * u, -0.2 * u);
            }
            ctx.stroke();
            ctx.restore();
        },
    },
    {
        id: 'mullet',
        name: N_('MULLET'),
        price: 350,
        tier: 'RARE',
        lift: 0.08,
        blurb: N_('Business up front, party in the back.'),
        back(ctx, u, F) {
            const bx = -F.facing * 0.18 * u;
            ctx.fillStyle = hairInk(F, '#7a4a24');
            ctx.beginPath();
            ctx.moveTo(bx - 0.9 * u, -0.3 * u);
            ctx.quadraticCurveTo(bx - 1.2 * u, 0.8 * u, bx - 0.88 * u, 1.38 * u);
            ctx.lineTo(bx - 0.56 * u, 1.14 * u);
            ctx.lineTo(bx - 0.3 * u, 1.46 * u);
            ctx.lineTo(bx, 1.18 * u);
            ctx.lineTo(bx + 0.3 * u, 1.46 * u);
            ctx.lineTo(bx + 0.56 * u, 1.14 * u);
            ctx.lineTo(bx + 0.88 * u, 1.38 * u);
            ctx.quadraticCurveTo(bx + 1.2 * u, 0.8 * u, bx + 0.9 * u, -0.3 * u);
            ctx.closePath();
            ctx.fill();
        },
        front(ctx, u, F) {
            ctx.fillStyle = hairInk(F, '#7a4a24');
            capPath(ctx, u, 1.08, -0.22, -0.88);
            ctx.fill();
            ctx.strokeStyle = hairInk(F, '#a0662f', 0.2);
            lw(ctx, 0.07 * u);
            ctx.beginPath();
            ctx.arc(0, 0.1 * u, 0.9 * u, Math.PI * 1.25, Math.PI * 1.5);
            ctx.stroke();
        },
    },
    {
        id: 'pigtails',
        name: N_('PIGTAILS'),
        price: 400,
        tier: 'RARE',
        lift: 0.1,
        blurb: N_('Bounce included.'),

        tie(F, s) {
            return {
                x: -F.facing * 0.08 + s * 1.06,
                y: -0.34,
                a: Math.sin(F.t * 2.8 + (s > 0 ? 0 : 1.7)) * 0.1
            };
        },
        back(ctx, u, F) {
            for (const s of [-1, 1]) {
                const T = this.tie(F, s);
                ctx.save();
                ctx.translate(T.x * u, T.y * u);
                ctx.rotate(T.a);
                ctx.scale(s, 1);
                ctx.fillStyle = hairInk(F, '#7a4a24', -0.06);
                ctx.beginPath();
                ctx.moveTo(-0.04 * u, -0.16 * u);
                ctx.quadraticCurveTo(0.5 * u, -0.32 * u, 0.6 * u, 0.18 * u);
                ctx.quadraticCurveTo(0.68 * u, 0.62 * u, 0.4 * u, 1.0 * u);
                ctx.quadraticCurveTo(0.34 * u, 0.52 * u, 0.02 * u, 0.16 * u);
                ctx.closePath();
                ctx.fill();
                if (F.hq) {
                    ctx.strokeStyle = hairInk(F, '#a8703c', 0.2);
                    lw(ctx, 0.05 * u);
                    ctx.beginPath();
                    ctx.moveTo(0.22 * u, -0.02 * u);
                    ctx.quadraticCurveTo(0.48 * u, 0.3 * u, 0.42 * u, 0.7 * u);
                    ctx.stroke();
                }
                ctx.restore();
            }
        },
        front(ctx, u, F) {
            const p = F.fx * 0.4;
            ctx.fillStyle = hairInk(F, '#7a4a24');
            capPath(ctx, u, 1.08, -0.08, -0.9);
            ctx.fill();
            ctx.strokeStyle = hairInk(F, '#4a2a14', -0.35);
            lw(ctx, 0.05 * u);
            ctx.beginPath();
            ctx.moveTo(p, -1.06 * u);
            ctx.lineTo(p, -0.58 * u);
            ctx.stroke();
            ctx.strokeStyle = hairInk(F, '#a8703c', 0.25);
            lw(ctx, 0.06 * u);
            ctx.beginPath();
            for (const s of [-1, 1]) {
                ctx.moveTo(p + s * 0.12 * u, -0.9 * u);
                ctx.quadraticCurveTo(p + s * 0.6 * u, -0.86 * u, s * 0.9 * u, -0.4 * u);
            }
            ctx.stroke();
            for (const s of [-1, 1]) {
                const T = this.tie(F, s);
                hairTie(ctx, u, T.x * u, T.y * u, s * 2.0 + T.a);
            }
        },
    },
    {
        id: 'curls',
        name: N_('CURLS'),
        price: 450,
        tier: 'RARE',
        lift: 0.36,
        blurb: N_('Springy. Just like you.'),
        back(ctx, u, F) {
            const bx = -F.facing * 0.1 * u;
            ctx.fillStyle = hairInk(F, '#4a2e1c', -0.14);
            ctx.beginPath();
            circle(ctx, bx, -0.1 * u, 1.1 * u);

            for (let i = 0; i <= 12; i++) {
                const a = Math.PI * (0.72 + i * 0.13);
                circle(ctx, bx + Math.cos(a) * 1.14 * u, -0.08 * u + Math.sin(a) * 1.14 * u, 0.27 * u);
            }
            for (const s of [-1, 1]) {
                circle(ctx, bx + s * 1.0 * u, 0.62 * u, 0.25 * u);
                circle(ctx, bx + s * 0.8 * u, 0.82 * u, 0.22 * u);
            }
            ctx.fill();
        },
        front(ctx, u, F) {
            const p = F.fx * 0.4;
            const at = (i) => {
                const k = i / 6;
                return [(-0.78 + k * 1.56) * u + p, (-0.5 - 0.16 * Math.sin(k * Math.PI)) * u];
            };
            ctx.fillStyle = hairInk(F, '#4a2e1c');
            capPath(ctx, u, 1.08, -0.12, -0.86);
            ctx.fill();
            ctx.beginPath();
            for (let i = 0; i < 7; i++) {
                const [x, y] = at(i);
                circle(ctx, x, y, 0.17 * u);
            }
            ctx.fill();
            if (!F.hq) return;
            ctx.strokeStyle = hairInk(F, '#7a5032', 0.3);
            lw(ctx, 0.045 * u);
            ctx.beginPath();
            for (let i = 0; i < 7; i++) {
                const [x, y] = at(i);
                ctx.moveTo(x + 0.09 * u, y - 0.03 * u);
                ctx.arc(x, y - 0.03 * u, 0.09 * u, 0, Math.PI * 1.3);
            }
            ctx.stroke();
        },
    },
    {
        id: 'afro',
        name: N_('AFRO'),
        price: 450,
        tier: 'RARE',
        lift: 0.75,
        blurb: N_('Volume: maximum.'),
        back(ctx, u, F, capped) {
            const cx = -F.facing * 0.1 * u;
            const cy = (capped ? -0.1 : -0.45) * u;
            const R = (capped ? 1.32 : 1.58) * u;
            ctx.fillStyle = hairInk(F, '#2a1c14');
            ctx.beginPath();
            circle(ctx, cx, cy, R * 0.86);
            for (let i = 0; i < 16; i++) {
                const a = (i / 16) * TAU;
                circle(ctx, cx + Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8, R * 0.24);
            }
            ctx.fill();
            ctx.fillStyle = hairInk(F, '#3d2a1f', 0.15);
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const a = Math.PI * (1.1 + i * 0.13);
                circle(ctx, cx + Math.cos(a) * R * 0.66, cy + Math.sin(a) * R * 0.66, R * 0.12);
            }
            ctx.fill();
        },
        front(ctx, u, F) {
            ctx.fillStyle = hairInk(F, '#2a1c14');
            capPath(ctx, u, 1.05, -0.35, -0.85);
            ctx.fill();
        },
    },
    {
        id: 'bun',
        name: N_('TOP BUN'),
        price: 500,
        tier: 'RARE',
        lift: 0.62,
        blurb: N_('Productivity: maximum.'),
        front(ctx, u, F, capped) {
            const c = hairInk(F, '#5a3a22'),
                hi = hairInk(F, '#8a5a34', 0.25);
            ctx.fillStyle = c;
            capPath(ctx, u, 1.07, -0.14, -1.02);
            ctx.fill();
            ctx.strokeStyle = hi;
            lw(ctx, 0.06 * u);
            ctx.beginPath();
            for (const s of [-1, 1]) {
                ctx.moveTo(s * 0.62 * u, -0.56 * u);
                ctx.quadraticCurveTo(s * 0.5 * u, -0.92 * u, s * 0.16 * u, -1.0 * u);
            }
            ctx.stroke();
            if (capped) return;
            const bx = F.fx * 0.15,
                by = -1.24 * u,
                R = 0.4 * u;
            ctx.fillStyle = c;
            ctx.beginPath();
            circle(ctx, bx, by, R);
            ctx.fill();
            ctx.strokeStyle = hi;
            lw(ctx, 0.06 * u);
            ctx.beginPath();
            ctx.arc(bx - 0.04 * u, by - 0.02 * u, R * 0.56, Math.PI * 0.95, Math.PI * 1.85);
            ctx.stroke();
            if (F.hq) {
                ctx.strokeStyle = hairInk(F, '#3a2414', -0.3);
                lw(ctx, 0.035 * u);
                ctx.beginPath();
                ctx.arc(bx + 0.06 * u, by + 0.04 * u, R * 0.7, Math.PI * 0.05, Math.PI * 0.6);
                ctx.stroke();
            }
            hairTie(ctx, u, bx, by + R * 0.88, 0, 0.26);
        },
    },
    {
        id: 'quiff',
        name: N_('QUIFF'),
        price: 550,
        tier: 'RARE',
        lift: 0.62,
        blurb: N_('Half a can of hairspray, minimum.'),
        front(ctx, u, F, capped) {
            ctx.fillStyle = hairInk(F, '#3a2616');
            capPath(ctx, u, 1.05, -0.28, -0.74);
            ctx.fill();
            if (capped) return;

            const s = F.facing === -1 ? -1 : 1;
            ctx.save();
            ctx.translate(F.fx * 0.4, 0);
            ctx.scale(s, 1);
            ctx.beginPath();
            ctx.moveTo(-0.66 * u, -0.6 * u);
            ctx.quadraticCurveTo(-0.76 * u, -1.32 * u, -0.08 * u, -1.52 * u);
            ctx.quadraticCurveTo(0.6 * u, -1.7 * u, 0.88 * u, -1.24 * u);
            ctx.quadraticCurveTo(1.0 * u, -0.96 * u, 0.64 * u, -0.88 * u);
            ctx.quadraticCurveTo(0.42 * u, -1.06 * u, 0.3 * u, -0.86 * u);
            ctx.quadraticCurveTo(0.44 * u, -0.7 * u, 0.58 * u, -0.56 * u);
            ctx.quadraticCurveTo(0, -0.72 * u, -0.66 * u, -0.6 * u);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = hairInk(F, '#6a4a30', 0.3);
            lw(ctx, 0.07 * u);
            ctx.beginPath();
            ctx.moveTo(-0.5 * u, -0.8 * u);
            ctx.quadraticCurveTo(-0.4 * u, -1.36 * u, 0.36 * u, -1.44 * u);
            ctx.moveTo(-0.2 * u, -0.8 * u);
            ctx.quadraticCurveTo(-0.06 * u, -1.2 * u, 0.5 * u, -1.24 * u);
            ctx.stroke();
            ctx.restore();
        },
    },
    {
        id: 'mohawk',
        name: N_('MOHAWK'),
        price: 600,
        tier: 'RARE',
        lift: 0.95,
        blurb: N_('Punk is not dead. You might be.'),
        front(ctx, u, F, capped) {
            ctx.fillStyle = F && F.hc ? hexA(hairInk(F, '', -0.45), 0.34) : 'rgba(40,20,35,0.34)';
            capPath(ctx, u, 1.03, -0.35, -0.9);
            ctx.fill();
            if (capped) return;
            const lens = [0.55, 0.82, 0.98, 0.82, 0.55];
            ctx.fillStyle = hairInk(F, '#ff3fa4');
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const a = -2.3 + i * 0.365;
                spike(ctx, u, a, 0.9, lens[i], 0.17, (a + Math.PI / 2) * 0.3);
            }
            ctx.fill();
            ctx.strokeStyle = hairInk(F, '#b3246f', -0.3);
            lw(ctx, 0.05 * u);
            ctx.stroke();
            ctx.strokeStyle = hairInk(F, '#ff3fa4');
            lw(ctx, 0.3 * u);
            ctx.beginPath();
            ctx.arc(0, 0, 0.9 * u, -2.2, -0.94);
            ctx.stroke();
        },
    },
];



function moustache(ctx, u, F, colour, size, curl) {
    const x = F.fx,
        y = F.mouthY - 0.15 * u * size;
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (const s of [-1, 1]) {
        ctx.moveTo(x, y - 0.1 * u * size);
        ctx.quadraticCurveTo(x + s * 0.36 * u * size, y - 0.26 * u * size, x + s * 0.56 * u * size, y);
        if (curl) {
            ctx.quadraticCurveTo(x + s * 0.74 * u, y + 0.14 * u, x + s * 0.8 * u, y - 0.16 * u);
            ctx.quadraticCurveTo(x + s * 0.64 * u, y + 0.08 * u, x + s * 0.5 * u, y + 0.08 * u);
        } else {
            ctx.quadraticCurveTo(x + s * 0.5 * u * size, y + 0.12 * u * size, x + s * 0.36 * u * size, y + 0.08 * u * size);
        }
        ctx.quadraticCurveTo(x + s * 0.2 * u * size, y + 0.02 * u, x, y + 0.02 * u);
        ctx.closePath();
    }
    ctx.fill();
}


function beardPath(ctx, u, F, chin, width) {
    const x = F.fx,
        my = F.mouthY;
    ctx.beginPath();
    ctx.moveTo(-0.97 * u, -0.25 * u);
    ctx.quadraticCurveTo(-1.08 * width * u, 0.9 * u, x, chin * u);
    ctx.quadraticCurveTo(1.08 * width * u, 0.9 * u, 0.97 * u, -0.25 * u);
    ctx.lineTo(0.8 * u, -0.25 * u);
    ctx.quadraticCurveTo(0.62 * u, my, x + 0.36 * u, my + 0.02 * u);
    ctx.quadraticCurveTo(x, my + 0.36 * u, x - 0.36 * u, my + 0.02 * u);
    ctx.quadraticCurveTo(-0.62 * u, my, -0.8 * u, -0.25 * u);
    ctx.closePath();
}

const BEARDS = [{
        id: 'pencil',
        name: N_('PENCIL MOUSTACHE'),
        price: 150,
        tier: 'COMMON',
        blurb: N_('Drawn on with a ruler.'),
        draw(ctx, u, F) {
            const x = F.fx,
                y = F.mouthY - 0.1 * u;
            ctx.strokeStyle = hairInk(F, '#2a1a10', 0, 'bc');
            lw(ctx, 0.065 * u);
            ctx.beginPath();
            for (const s of [-1, 1]) {
                ctx.moveTo(x + s * 0.04 * u, y - 0.03 * u);
                ctx.quadraticCurveTo(x + s * 0.18 * u, y - 0.05 * u, x + s * 0.32 * u, y + 0.02 * u);
            }
            ctx.stroke();
        },
    },
    {
        id: 'soulpatch',
        name: N_('SOUL PATCH'),
        price: 150,
        tier: 'COMMON',
        blurb: N_('Plays bass. Probably.'),
        draw(ctx, u, F) {
            const x = F.fx,
                y = F.mouthY + 0.18 * u;
            ctx.fillStyle = hairInk(F, '#2e1f14', 0, 'bc');
            ctx.beginPath();
            ctx.moveTo(x - 0.1 * u, y);
            ctx.quadraticCurveTo(x, y - 0.05 * u, x + 0.1 * u, y);
            ctx.quadraticCurveTo(x + 0.06 * u, y + 0.2 * u, x, y + 0.27 * u);
            ctx.quadraticCurveTo(x - 0.06 * u, y + 0.2 * u, x - 0.1 * u, y);
            ctx.fill();
        },
    },
    {
        id: 'moustache',
        name: N_('HANDLEBAR'),
        price: 200,
        tier: 'COMMON',
        blurb: N_('Waxed to perfection.'),
        draw(ctx, u, F) {
            moustache(ctx, u, F, hairInk(F, '#3a2616', 0, 'bc'), 1, true);
        },
    },
    {
        id: 'chinstrap',
        name: N_('CHINSTRAP'),
        price: 300,
        tier: 'RARE',
        blurb: N_('A beard on a strict budget.'),
        draw(ctx, u, F) {

            ctx.fillStyle = hairInk(F, '#3a2616', 0, 'bc');
            ctx.beginPath();
            ctx.arc(0, 0, 0.99 * u, Math.PI * 0.02, Math.PI * 0.98);
            ctx.arc(F.fx * 0.5, -0.12 * u, 0.9 * u, Math.PI * 0.96, Math.PI * 0.04, true);
            ctx.closePath();
            ctx.fill();
        },
    },
    {
        id: 'goatee',
        name: N_('GOATEE'),
        price: 300,
        tier: 'RARE',
        blurb: N_('Villain in training.'),
        draw(ctx, u, F) {
            ctx.fillStyle = hairInk(F, '#2e1f14', 0, 'bc');
            ctx.beginPath();
            ctx.moveTo(F.fx - 0.24 * u, F.mouthY + 0.16 * u);
            ctx.quadraticCurveTo(F.fx - 0.2 * u, F.mouthY + 0.5 * u, F.fx, F.mouthY + 0.72 * u);
            ctx.quadraticCurveTo(F.fx + 0.2 * u, F.mouthY + 0.5 * u, F.fx + 0.24 * u, F.mouthY + 0.16 * u);
            ctx.quadraticCurveTo(F.fx, F.mouthY + 0.26 * u, F.fx - 0.24 * u, F.mouthY + 0.16 * u);
            ctx.fill();
            moustache(ctx, u, F, hairInk(F, '#2e1f14', 0, 'bc'), 0.75, false);
        },
    },
    {
        id: 'muttonchops',
        name: N_('MUTTON CHOPS'),
        price: 400,
        tier: 'RARE',
        blurb: N_('Victorian. Still fighting.'),
        draw(ctx, u, F) {


            const c = hairInk(F, '#5a3a22', 0, 'bc');
            ctx.fillStyle = c;
            for (const s of [-1, 1]) {
                const q = F.fx * s;
                ctx.save();
                ctx.scale(s, 1);
                ctx.beginPath();
                ctx.arc(0, 0, 0.99 * u, -Math.PI * 0.12, Math.PI * 0.22);
                ctx.quadraticCurveTo(0.55 * u, 0.7 * u, 0.34 * u + q, F.mouthY + 0.02 * u);
                ctx.quadraticCurveTo(0.58 * u + q * 0.5, 0.14 * u, 0.74 * u, -0.34 * u);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
            moustache(ctx, u, F, c, 0.95, false);
        },
    },
    {
        id: 'lumberjack',
        name: N_('LUMBERJACK'),
        price: 500,
        tier: 'RARE',
        blurb: N_('Smells faintly of pine.'),
        draw(ctx, u, F) {
            ctx.fillStyle = hairInk(F, '#b5522a', 0, 'bc');
            beardPath(ctx, u, F, 1.4, 1.08);
            ctx.fill();
            if (F.hq) {
                ctx.strokeStyle = hairInk(F, '#8a3a1c', -0.25, 'bc');
                lw(ctx, 0.05 * u);
                ctx.beginPath();
                for (const s of [-1, 1]) {
                    ctx.moveTo(s * 0.7 * u, 0.2 * u);
                    ctx.quadraticCurveTo(s * 0.62 * u, 0.8 * u, s * 0.34 * u, 1.1 * u);
                    ctx.moveTo(s * 0.45 * u, 0.7 * u);
                    ctx.quadraticCurveTo(s * 0.3 * u, 1.05 * u, F.fx + s * 0.1 * u, 1.25 * u);
                }
                ctx.stroke();
            }
            moustache(ctx, u, F, hairInk(F, '#9a4322', -0.12, 'bc'), 1.05, false);
        },
    },
    {
        id: 'wizard',
        name: N_('WIZARD BEARD'),
        price: 800,
        tier: 'EPIC',
        blurb: N_('Grown over three hundred years.'),
        draw(ctx, u, F) {
            const sway = Math.sin(F.t * 1.3) * 0.16 * u;
            ctx.fillStyle = hairInk(F, '#e9e9f2', 0, 'bc');
            beardPath(ctx, u, F, 1.2, 1.05);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-0.9 * u, 0.4 * u);
            ctx.quadraticCurveTo(-0.95 * u, 1.9 * u, F.fx + sway, 3.0 * u);
            ctx.quadraticCurveTo(0.95 * u, 1.9 * u, 0.9 * u, 0.4 * u);
            ctx.quadraticCurveTo(F.fx, F.mouthY + 0.5 * u, -0.9 * u, 0.4 * u);
            ctx.fill();
            ctx.strokeStyle = hairInk(F, '#b9b9c8', -0.2, 'bc');
            lw(ctx, 0.05 * u);
            ctx.beginPath();
            ctx.moveTo(F.fx - 0.3 * u, 1.0 * u);
            ctx.quadraticCurveTo(F.fx - 0.35 * u, 2.0 * u, F.fx + sway * 0.8, 2.7 * u);
            ctx.moveTo(F.fx + 0.34 * u, 1.0 * u);
            ctx.quadraticCurveTo(F.fx + 0.3 * u, 2.0 * u, F.fx + sway * 0.9, 2.8 * u);
            ctx.stroke();
            moustache(ctx, u, F, hairInk(F, '#f4f4fa', 0.15, 'bc'), 1.15, false);
        },
    },
];



function eyesOf(F) {
    return [F.fx - F.eyeSep, F.fx + F.eyeSep];
}

function temples(ctx, u, F, colour, w) {
    ctx.strokeStyle = colour;
    lw(ctx, w);
    ctx.beginPath();
    const [l, r] = eyesOf(F);
    const er = F.eyeR;
    ctx.moveTo(l - er * 1.4, F.eyeY - er * 0.3);
    ctx.lineTo(-0.98 * u, F.eyeY - 0.1 * u);
    ctx.moveTo(r + er * 1.4, F.eyeY - er * 0.3);
    ctx.lineTo(0.98 * u, F.eyeY - 0.1 * u);
    ctx.stroke();
}

function heart(ctx, cx, cy, s) {
    ctx.moveTo(cx, cy + s * 0.95);
    ctx.bezierCurveTo(cx - s * 1.7, cy - s * 0.1, cx - s * 0.75, cy - s * 1.35, cx, cy - s * 0.45);
    ctx.bezierCurveTo(cx + s * 0.75, cy - s * 1.35, cx + s * 1.7, cy - s * 0.1, cx, cy + s * 0.95);
}

const GLASSES = [{
        id: 'nerd',
        name: N_('NERD GLASSES'),
        price: 150,
        tier: 'COMMON',
        blurb: N_('+10 intelligence (not really).'),
        draw(ctx, u, F) {
            const [l, r] = eyesOf(F), er = F.eyeR * 1.45, y = F.eyeY;
            temples(ctx, u, F, '#15151b', 0.08 * u);
            ctx.fillStyle = 'rgba(200,230,255,0.18)';
            ctx.beginPath();
            circle(ctx, l, y, er);
            circle(ctx, r, y, er);
            ctx.fill();
            ctx.strokeStyle = '#15151b';
            lw(ctx, 0.13 * u);
            ctx.beginPath();
            circle(ctx, l, y, er);
            circle(ctx, r, y, er);
            ctx.moveTo(l + er, y - er * 0.2);
            ctx.quadraticCurveTo((l + r) / 2, y - er * 0.6, r - er, y - er * 0.2);
            ctx.stroke();
            if (F.hq) {
                ctx.strokeStyle = 'rgba(255,255,255,0.6)';
                lw(ctx, 0.05 * u);
                ctx.beginPath();
                ctx.arc(l, y, er * 0.7, Math.PI * 1.1, Math.PI * 1.4);
                ctx.moveTo(r + er * 0.7 * Math.cos(Math.PI * 1.1), y + er * 0.7 * Math.sin(Math.PI * 1.1));
                ctx.arc(r, y, er * 0.7, Math.PI * 1.1, Math.PI * 1.4);
                ctx.stroke();
            }
        },
    },
    {
        id: 'shades',
        name: N_('SHADES'),
        price: 250,
        tier: 'COMMON',
        blurb: N_('The future\'s so bright.'),
        draw(ctx, u, F) {
            const [l, r] = eyesOf(F), er = F.eyeR, y = F.eyeY;
            temples(ctx, u, F, '#101014', 0.08 * u);
            ctx.fillStyle = '#101014';
            ctx.beginPath();
            for (const cx of [l, r]) {
                ctx.moveTo(cx - er * 1.6, y - er * 1.1);
                ctx.lineTo(cx + er * 1.6, y - er * 1.1);
                ctx.quadraticCurveTo(cx + er * 1.6, y + er * 1.5, cx, y + er * 1.35);
                ctx.quadraticCurveTo(cx - er * 1.6, y + er * 1.5, cx - er * 1.6, y - er * 1.1);
            }
            ctx.fill();
            ctx.fillRect(l, y - er * 1.15, r - l, er * 0.4);
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            lw(ctx, 0.05 * u);
            ctx.beginPath();
            for (const cx of [l, r]) {
                ctx.moveTo(cx - er * 0.9, y - er * 0.5);
                ctx.lineTo(cx - er * 0.3, y - er * 0.5);
            }
            ctx.stroke();
        },
    },
    {
        id: 'hearts',
        name: N_('HEART SHADES'),
        price: 400,
        tier: 'RARE',
        blurb: N_('Love at first headshot.'),
        draw(ctx, u, F) {
            const [l, r] = eyesOf(F), er = F.eyeR, y = F.eyeY;
            const beat = 1 + Math.max(0, Math.sin(F.t * 7)) ** 8 * 0.12;
            temples(ctx, u, F, '#c21e6a', 0.07 * u);
            ctx.fillStyle = '#ff4f9a';
            ctx.beginPath();
            heart(ctx, l, y, er * 1.25 * beat);
            heart(ctx, r, y, er * 1.25 * beat);
            ctx.fill();
            ctx.strokeStyle = '#c21e6a';
            lw(ctx, 0.07 * u);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(l + er * 0.9, y - er * 0.5);
            ctx.lineTo(r - er * 0.9, y - er * 0.5);
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.65)';
            ctx.beginPath();
            circle(ctx, l - er * 0.55, y - er * 0.45, er * 0.22);
            circle(ctx, r - er * 0.55, y - er * 0.45, er * 0.22);
            ctx.fill();
        },
    },
    {
        id: 'threed',
        name: N_('3D GLASSES'),
        price: 450,
        tier: 'RARE',
        blurb: N_('Everything pops now.'),


        lens(F, u) {
            const [l, r] = eyesOf(F), er = F.eyeR;
            const hw = Math.max(er * 0.8, Math.min(er * 1.35, (r - l) / 2 - 0.04 * u));
            return {
                l,
                r,
                hw,
                y0: F.eyeY - er * 0.85,
                h: er * 1.7
            };
        },
        body(ctx, u, F) {
            const L = this.lens(F, u),
                er = F.eyeR,
                y = F.eyeY,
                mx = (L.l + L.r) / 2;
            const x0 = L.l - L.hw - 0.1 * u,
                x1 = L.r + L.hw + 0.1 * u,
                y0 = y - er * 1.2,
                y1 = y + er * 1.25;
            ctx.fillStyle = '#f4f4f6';
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y0);
            ctx.lineTo(x1, y1);
            ctx.lineTo(mx + er * 0.55, y1);
            ctx.quadraticCurveTo(mx, y1 - er * 1.0, mx - er * 0.55, y1);
            ctx.lineTo(x0, y1);
            ctx.closePath();
            for (const cx of [L.l, L.r]) ctx.rect(cx - L.hw, L.y0, L.hw * 2, L.h);
            ctx.fill('evenodd');
            ctx.strokeStyle = '#b9b9c4';
            lw(ctx, 0.04 * u);
            ctx.stroke();
        },
        tint(ctx, u, F) {
            const L = this.lens(F, u),
                A = ctx.globalAlpha;
            ctx.globalAlpha = A * 0.58;
            ctx.fillStyle = '#ff2d3c';
            ctx.fillRect(L.l - L.hw, L.y0, L.hw * 2, L.h);
            ctx.fillStyle = '#19d3f0';
            ctx.fillRect(L.r - L.hw, L.y0, L.hw * 2, L.h);
            ctx.globalAlpha = A;
        },
        draw(ctx, u, F) {
            temples(ctx, u, F, '#e9e9ee', 0.08 * u);
            this.tint(ctx, u, F);
            this.body(ctx, u, F);
        },
    },
    {
        id: 'monocle',
        name: N_('MONOCLE'),
        price: 550,
        tier: 'RARE',
        blurb: N_('Indubitably.'),
        draw(ctx, u, F) {
            const cx = F.fx + (F.facing || 1) * F.eyeSep,
                y = F.eyeY,
                er = F.eyeR * 1.5;
            ctx.fillStyle = 'rgba(210,235,255,0.2)';
            ctx.beginPath();
            circle(ctx, cx, y, er);
            ctx.fill();
            ctx.strokeStyle = '#e2b340';
            lw(ctx, 0.1 * u);
            ctx.beginPath();
            circle(ctx, cx, y, er);
            ctx.stroke();
            const sway = Math.sin(F.t * 1.7) * 0.1 * u;
            ctx.strokeStyle = '#c99a2e';
            lw(ctx, 0.04 * u);
            ctx.beginPath();
            ctx.moveTo(cx + er * 0.6, y + er * 0.8);
            ctx.quadraticCurveTo(cx + er * 1.2 + sway, 0.95 * u, cx + 0.5 * u + sway, 1.25 * u);
            ctx.stroke();
            if (F.hq) {
                ctx.strokeStyle = 'rgba(255,255,255,0.7)';
                lw(ctx, 0.05 * u);
                ctx.beginPath();
                ctx.arc(cx, y, er * 0.68, Math.PI * 1.1, Math.PI * 1.4);
                ctx.stroke();
            }
        },
    },
    {
        id: 'pixel',
        name: N_('DEAL WITH IT'),
        price: 750,
        tier: 'EPIC',
        blurb: N_('Pixel-perfect attitude.'),
        draw(ctx, u, F) {
            const [l, r] = eyesOf(F), y = F.eyeY;
            const p = Math.max(1, F.eyeR * 0.52);
            const x0 = l - p * 3,
                y0 = y - p * 1.5;
            ctx.fillStyle = '#0b0b0f';

            ctx.fillRect(Math.min(x0, -0.98 * u), y0, Math.max(r + p * 3, 0.98 * u) - Math.min(x0, -0.98 * u), p);
            for (const cx of [l, r]) {
                const bx = cx - p * 3;
                ctx.fillRect(bx, y0 + p, p * 6, p);
                ctx.fillRect(bx + p, y0 + p * 2, p * 5, p);
                ctx.fillRect(bx + p * 2, y0 + p * 3, p * 3, p);
            }
            ctx.fillStyle = '#f4f4f8';
            for (const cx of [l, r]) {
                ctx.fillRect(cx - p * 2, y0 + p, p, p);
                ctx.fillRect(cx - p, y0 + p * 2, p, p);
            }
        },
    },
    {
        id: 'goggles',
        name: N_('SKI GOGGLES'),
        price: 850,
        tier: 'EPIC',
        blurb: N_('Black runs only.'),


        strap(ctx, u, F) {
            const y = F.eyeY;
            ctx.fillStyle = '#2b2b33';
            ctx.fillRect(-0.99 * u, y - 0.15 * u, 1.98 * u, 0.3 * u);
            ctx.fillStyle = '#ff5a8a';
            ctx.fillRect(-0.99 * u, y - 0.05 * u, 1.98 * u, 0.1 * u);
        },
        body(ctx, u, F) {
            const [l, r] = eyesOf(F), er = F.eyeR, y = F.eyeY, mx = (l + r) / 2;
            const x0 = l - er * 1.9,
                x1 = r + er * 1.9,
                h = er * 1.55;
            const shape = (k) => {
                ctx.beginPath();
                ctx.moveTo(x0 + k, y - h + k);
                ctx.quadraticCurveTo(mx, y - h * 1.35 + k, x1 - k, y - h + k);
                ctx.quadraticCurveTo(x1 + er * 0.35 - k, y, x1 - k, y + h - k);
                ctx.lineTo(mx + er * 0.6, y + h - k);
                ctx.quadraticCurveTo(mx, y + h * 0.35 - k, mx - er * 0.6, y + h - k);
                ctx.lineTo(x0 + k, y + h - k);
                ctx.quadraticCurveTo(x0 - er * 0.35 + k, y, x0 + k, y - h + k);
                ctx.closePath();
            };
            ctx.fillStyle = '#1c1c24';
            shape(0);
            ctx.fill();
            const g = ctx.createLinearGradient(0, y - h, 0, y + h);
            g.addColorStop(0, '#ffb03c');
            g.addColorStop(0.5, '#ff4fa3');
            g.addColorStop(1, '#6b4dff');
            ctx.fillStyle = g;
            shape(0.07 * u);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.7)';
            lw(ctx, 0.07 * u);
            ctx.beginPath();
            ctx.moveTo(x0 + er * 0.7, y - h * 0.45);
            ctx.lineTo(x0 + er * 1.7, y - h * 0.62);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x0 + er * 0.75, y - h * 0.12);
            ctx.lineTo(x0 + er * 1.15, y - h * 0.18);
            ctx.stroke();
        },
        draw(ctx, u, F) {
            this.strap(ctx, u, F);
            this.body(ctx, u, F);
        },
    },
    {
        id: 'visor',
        name: N_('CYBER VISOR'),
        price: 1100,
        tier: 'LEGENDARY',
        blurb: N_('Target acquired.'),
        draw(ctx, u, F) {
            const [l, r] = eyesOf(F), er = F.eyeR, y = F.eyeY;
            const x0 = l - er * 1.9,
                x1 = r + er * 1.9,
                h = er * 2.3;
            temples(ctx, u, F, '#5a6570', 0.1 * u);
            ctx.fillStyle = '#5a6570';
            ctx.fillRect(x0 - 0.05 * u, y - h / 2 - 0.05 * u, x1 - x0 + 0.1 * u, h + 0.1 * u);
            ctx.fillStyle = 'rgba(14,22,30,0.95)';
            ctx.fillRect(x0, y - h / 2, x1 - x0, h);
            const A = ctx.globalAlpha;
            ctx.fillStyle = '#35e8ff';
            ctx.globalAlpha = A * (0.3 + 0.08 * Math.sin(F.t * 9));
            ctx.fillRect(x0, y - er * 0.7, x1 - x0, er * 1.4);
            ctx.globalAlpha = A * 0.95;
            ctx.fillRect(x0, y - er * 0.22, x1 - x0, er * 0.44);
            const sx = x0 + (x1 - x0) * (0.5 + 0.46 * Math.sin(F.t * 2.6));
            ctx.fillStyle = '#e8fdff';
            ctx.fillRect(sx - er * 0.35, y - er * 0.6, er * 0.7, er * 1.2);
            ctx.globalAlpha = A;
        },
    },
    {
        id: 'cybereye',
        name: N_('CYBER EYE'),
        price: 1300,
        tier: 'LEGENDARY',
        blurb: N_('Half robot. All attitude.'),


        eye(F) {
            const s = F.facing === -1 ? -1 : 1;
            return {
                s,
                x: F.fx + s * F.eyeSep,
                y: F.eyeY
            };
        },
        body(ctx, u, F) {
            const E = this.eye(F),
                er = F.eyeR,
                R = er * 1.6;
            ctx.fillStyle = '#3a4048';
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const a = Math.PI / 6 + (i * TAU) / 6;
                const x = E.x + Math.cos(a) * R,
                    y = E.y + Math.sin(a) * R;
                if (i) ctx.lineTo(x, y);
                else ctx.moveTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#7d8793';
            lw(ctx, 0.05 * u);
            ctx.stroke();
            ctx.fillStyle = '#9aa5b1';
            ctx.beginPath();
            for (const a of [0.5, 2.6, 4.7]) circle(ctx, E.x + Math.cos(a) * R * 0.8, E.y + Math.sin(a) * R * 0.8, er * 0.12);
            ctx.fill();
            ctx.fillStyle = '#16181c';
            ctx.beginPath();
            circle(ctx, E.x, E.y, er * 1.05);
            ctx.fill();
            ctx.fillStyle = '#ff2d55';
            ctx.beginPath();
            circle(ctx, E.x, E.y, er * 0.7);
            ctx.fill();
            ctx.fillStyle = '#ffd0d8';
            ctx.beginPath();
            circle(ctx, E.x - er * 0.15, E.y - er * 0.15, er * 0.26);
            ctx.fill();
        },
        wire(ctx, u, F) {
            const E = this.eye(F),
                er = F.eyeR;
            ctx.strokeStyle = '#2a2f36';
            lw(ctx, 0.07 * u);
            ctx.beginPath();
            ctx.moveTo(E.x + E.s * er * 1.4, E.y + er * 0.4);
            ctx.quadraticCurveTo(E.s * 0.9 * u, E.y + 0.35 * u, E.s * 0.98 * u, E.y + 0.1 * u);
            ctx.stroke();
        },
        glow(ctx, u, F) {
            const E = this.eye(F),
                er = F.eyeR,
                A = ctx.globalAlpha;
            ctx.globalAlpha = A * (0.28 + 0.14 * Math.sin(F.t * 5));
            ctx.fillStyle = '#ff2d55';
            ctx.beginPath();
            circle(ctx, E.x, E.y, er * 1.1);
            ctx.fill();
            ctx.globalAlpha = A;

            const a = F.t * 3;
            ctx.strokeStyle = '#ffd0d8';
            lw(ctx, 0.04 * u);
            ctx.beginPath();
            ctx.arc(E.x, E.y, er * 0.88, a, a + 0.9);
            ctx.stroke();
        },
        draw(ctx, u, F) {
            this.wire(ctx, u, F);
            this.body(ctx, u, F);
            this.glow(ctx, u, F);
        },
    },
    {
        id: 'aviators',
        name: N_('GOLD AVIATORS'),
        price: 1500,
        tier: 'GOLD',
        set: 'gold',
        blurb: N_('Tinted by money. Part of the GOLD SET.'),
        draw(ctx, u, F) {
            const [l, r] = eyesOf(F), er = F.eyeR, y = F.eyeY;
            temples(ctx, u, F, G_MID, 0.07 * u);
            ctx.beginPath();
            for (const cx of [l, r]) {
                ctx.moveTo(cx - er * 1.55, y - er * 1.0);
                ctx.lineTo(cx + er * 1.55, y - er * 1.0);
                ctx.quadraticCurveTo(cx + er * 1.7, y + er * 1.7, cx, y + er * 1.55);
                ctx.quadraticCurveTo(cx - er * 1.7, y + er * 1.5, cx - er * 1.55, y - er * 1.0);
            }
            ctx.fillStyle = 'rgba(160,96,24,0.82)';
            ctx.fill();
            ctx.strokeStyle = G_MID;
            lw(ctx, 0.08 * u);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(l + er * 1.2, y - er * 1.0);
            ctx.lineTo(r - er * 1.2, y - er * 1.0);
            ctx.moveTo(l + er * 1.3, y - er * 0.45);
            ctx.quadraticCurveTo((l + r) / 2, y - er * 0.8, r - er * 1.3, y - er * 0.45);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(255,240,190,0.7)';
            lw(ctx, 0.05 * u);
            ctx.beginPath();
            for (const cx of [l, r]) {
                ctx.moveTo(cx - er * 0.95, y - er * 0.45);
                ctx.lineTo(cx - er * 0.4, y - er * 0.45);
            }
            ctx.stroke();
            glint(ctx, r + er * 1.3, y - er * 0.9, 0.3 * u, F.t, 2.8, 1.4);
        },
    },
];



const IRISES = [{
        id: 'ice',
        name: N_('ICE BLUE'),
        price: 100,
        tier: 'COMMON',
        colour: '#5ec8ff',
        blurb: N_('Cold stare.')
    },
    {
        id: 'emerald',
        name: N_('EMERALD'),
        price: 100,
        tier: 'COMMON',
        colour: '#3fd07a',
        blurb: N_('Green with envy.')
    },
    {
        id: 'amber',
        name: N_('AMBER'),
        price: 150,
        tier: 'COMMON',
        colour: '#ffa726',
        blurb: N_('Warm, like a lit fuse.')
    },
    {
        id: 'crimson',
        name: N_('CRIMSON GLOW'),
        price: 500,
        tier: 'RARE',
        colour: '#ff2a3a',
        glow: true,
        blurb: N_('The eyes of a bad idea.')
    },
    {
        id: 'galaxy',
        name: N_('GALAXY EYES'),
        price: 1000,
        tier: 'LEGENDARY',
        glow: true,
        blurb: N_('A whole universe in there.'),
        anim: (t) => hsl((Math.round((250 + 70 * Math.sin(t * 1.4)) / 6) * 6) % 360, 95, 66),
    },
];



const SKINS = [{
        id: 'peach',
        name: N_('PEACH'),
        price: 150,
        tier: 'COMMON',
        colour: '#ffb592',
        blurb: N_('Soft on the outside.')
    },
    {
        id: 'mint',
        name: N_('MINT'),
        price: 150,
        tier: 'COMMON',
        colour: '#86ebc6',
        blurb: N_('Fresh.')
    },
    {
        id: 'lilac',
        name: N_('LILAC'),
        price: 200,
        tier: 'COMMON',
        colour: '#c7a6ff',
        blurb: N_('Pastel menace.')
    },
    {
        id: 'snow',
        name: N_('SNOW'),
        price: 350,
        tier: 'RARE',
        colour: '#eef0f6',
        blurb: N_('Clean white. Shows the blood.')
    },
    {
        id: 'stealth',
        name: N_('STEALTH'),
        price: 450,
        tier: 'RARE',
        colour: '#6c7182',
        blurb: N_('Tactical grey.')
    },
    {
        id: 'molten',
        name: N_('MOLTEN'),
        price: 900,
        tier: 'EPIC',
        blurb: N_('Glows hotter when it\'s moving.'),
        anim: (t) => mixHex('#ff4a1c', '#ffb52e', 0.5 + 0.5 * Math.sin(t * 2.4)),
    },
    {
        id: 'prism',
        name: N_('PRISM'),
        price: 1400,
        tier: 'LEGENDARY',
        blurb: N_('Every colour. At once. Eventually.'),
        anim: (t) => hsl((Math.round((t * 45) / 8) * 8) % 360, 82, 64),
    },
    {
        id: 'goldskin',
        name: N_('SOLID GOLD'),
        price: 2500,
        tier: 'GOLD',
        set: 'gold',
        colour: '#f2c443',
        sheen: true,
        blurb: N_('Twenty-four karat blob. Part of the GOLD SET.'),
    },
];




const _pt = {
    x: 0,
    y: 0
};

function chainAt(s, u, halfW, depth) {
    const ax = -halfW * u,
        ay = 0.05 * u,
        bx = halfW * u,
        by = 0.05 * u,
        cx = 0,
        cy = depth * 2 * u;
    const m = 1 - s;
    _pt.x = m * m * ax + 2 * s * m * cx + s * s * bx;
    _pt.y = m * m * ay + 2 * s * m * cy + s * s * by;
    return _pt;
}

function chainStroke(ctx, u, halfW, depth) {
    ctx.beginPath();
    ctx.moveTo(-halfW * u, 0.05 * u);
    ctx.quadraticCurveTo(0, depth * 2 * u, halfW * u, 0.05 * u);
}


const evenCache = new Map();

function chainEven(halfW, depth, n) {
    const key = halfW + '|' + depth + '|' + n;
    let pts = evenCache.get(key);
    if (pts) return pts;
    const N = 96,
        xs = [],
        ys = [],
        len = [0];
    for (let i = 0; i <= N; i++) {
        const p = chainAt(i / N, 1, halfW, depth);
        xs.push(p.x);
        ys.push(p.y);
        if (i) len.push(len[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]));
    }
    pts = [];
    for (let k = 0, j = 0; k <= n; k++) {
        const want = (k / n) * len[N];
        while (j < N - 1 && len[j + 1] < want) j++;
        const f = (want - len[j]) / Math.max(1e-9, len[j + 1] - len[j]);
        pts.push([xs[j] + (xs[j + 1] - xs[j]) * f, ys[j] + (ys[j + 1] - ys[j]) * f]);
    }
    evenCache.set(key, pts);
    return pts;
}

const NECKS = [{
        id: 'bowtie',
        name: N_('BOW TIE'),
        price: 150,
        tier: 'COMMON',
        collar: true,
        blurb: N_('Classy. Slightly crooked.'),
        draw(ctx, u, t, hq) {
            ctx.save();
            ctx.translate(0, 0.12 * u);
            ctx.rotate(0.12 + Math.sin(t * 2.1) * 0.03);
            ctx.fillStyle = '#e8263a';
            ctx.beginPath();
            for (const s of [-1, 1]) {
                ctx.moveTo(s * 0.06 * u, -0.07 * u);
                ctx.quadraticCurveTo(s * 0.3 * u, -0.27 * u, s * 0.52 * u, -0.21 * u);
                ctx.quadraticCurveTo(s * 0.6 * u, 0, s * 0.52 * u, 0.21 * u);
                ctx.quadraticCurveTo(s * 0.3 * u, 0.27 * u, s * 0.06 * u, 0.07 * u);
                ctx.closePath();
            }
            ctx.fill();
            ctx.strokeStyle = '#8c1020';
            lw(ctx, 0.04 * u);
            ctx.stroke();
            if (hq) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                for (const s of [-1, 1])
                    for (const [x, y] of [
                            [0.36, -0.1],
                            [0.24, 0.08],
                            [0.46, 0.09]
                        ]) circle(ctx, s * x * u, y * u, 0.04 * u);
                ctx.fill();
            }
            ctx.fillStyle = '#b8162c';
            ctx.beginPath();
            ctx.ellipse(0, 0, 0.1 * u, 0.12 * u, 0, 0, TAU);
            ctx.fill();
            ctx.strokeStyle = '#8c1020';
            ctx.stroke();
            ctx.restore();
        },
    },
    {
        id: 'dogtags',
        name: N_('DOG TAGS'),
        price: 200,
        tier: 'COMMON',
        blurb: N_('Name, rank, kill count.'),
        draw(ctx, u, t, hq) {
            ctx.strokeStyle = '#b8bec8';
            lw(ctx, 0.05 * u);
            chainStroke(ctx, u, 0.38, 0.62);
            ctx.stroke();
            const sw = Math.sin(t * 1.9) * 0.12;
            for (const [dx, a] of [
                    [-0.06, -0.18 + sw],
                    [0.1, 0.14 + sw]
                ]) {
                ctx.save();
                ctx.translate(dx * u, 0.64 * u);
                ctx.rotate(a);
                ctx.fillStyle = '#cfd4dc';
                ctx.fillRect(-0.14 * u, 0, 0.28 * u, 0.42 * u);
                ctx.strokeStyle = '#7d848f';
                lw(ctx, 0.04 * u);
                ctx.strokeRect(-0.14 * u, 0, 0.28 * u, 0.42 * u);
                if (hq) {
                    ctx.beginPath();
                    ctx.moveTo(-0.07 * u, 0.14 * u);
                    ctx.lineTo(0.07 * u, 0.14 * u);
                    ctx.moveTo(-0.07 * u, 0.24 * u);
                    ctx.lineTo(0.05 * u, 0.24 * u);
                    ctx.stroke();
                }
                ctx.restore();
            }
        },
    },
    {
        id: 'lei',
        name: N_('FLOWER LEI'),
        price: 250,
        tier: 'COMMON',
        blurb: N_('Aloha, then violence.'),
        draw(ctx, u, t, hq) {
            const cols = ['#ff5a8a', '#ffd23c', '#ff9130', '#ffffff', '#b56bff'];
            for (let i = 0; i <= 8; i++) {
                const p = chainAt(i / 8, u, 0.5, 0.58);
                const x = p.x,
                    y = p.y;
                ctx.fillStyle = cols[i % cols.length];
                ctx.beginPath();
                if (hq) {
                    for (let k = 0; k < 5; k++) {
                        const a = (k / 5) * TAU + i;
                        circle(ctx, x + Math.cos(a) * 0.1 * u, y + Math.sin(a) * 0.1 * u, 0.09 * u);
                    }
                } else circle(ctx, x, y, 0.17 * u);
                ctx.fill();
                ctx.fillStyle = '#ffe45a';
                ctx.beginPath();
                circle(ctx, x, y, 0.05 * u);
                ctx.fill();
            }
        },
    },
    {
        id: 'scarf',
        name: N_('SCARF'),
        price: 350,
        tier: 'RARE',
        collar: true,
        trail: true,
        blurb: N_('Dramatic in the wind.'),

        tail(ctx, u) {
            ctx.fillStyle = '#d8453b';
            ctx.beginPath();
            rrect(ctx, 0.08 * u, 0.2 * u, 0.28 * u, 0.82 * u, 0.06 * u);
            ctx.fill();
            ctx.fillStyle = '#f4ecdc';
            for (const y of [0.42, 0.62, 0.82]) ctx.fillRect(0.08 * u, y * u, 0.28 * u, 0.08 * u);
            ctx.strokeStyle = '#d8453b';
            lw(ctx, 0.045 * u);
            ctx.beginPath();
            for (let i = 0; i < 4; i++) {
                const x = (0.11 + i * 0.073) * u;
                ctx.moveTo(x, 1.0 * u);
                ctx.lineTo(x, 1.12 * u);
            }
            ctx.stroke();
        },
        draw(ctx, u, t, hq) {
            ctx.save();
            ctx.translate(0.22 * u, 0.3 * u);
            ctx.rotate(Math.sin(t * 2.3) * 0.08);
            ctx.translate(-0.22 * u, -0.3 * u);
            this.tail(ctx, u);
            ctx.restore();
            ctx.fillStyle = '#d8453b';
            ctx.beginPath();
            rrect(ctx, -0.42 * u, -0.08 * u, 0.84 * u, 0.32 * u, 0.15 * u);
            ctx.fill();
            ctx.save();
            ctx.clip();
            ctx.fillStyle = '#f4ecdc';
            for (const x of [-0.26, -0.02]) ctx.fillRect(x * u, -0.08 * u, 0.09 * u, 0.32 * u);
            ctx.restore();
            ctx.fillStyle = '#c23a31';
            ctx.beginPath();
            ctx.ellipse(0.22 * u, 0.18 * u, 0.15 * u, 0.12 * u, 0.3, 0, TAU);
            ctx.fill();
            if (hq) {
                ctx.strokeStyle = 'rgba(0,0,0,0.18)';
                lw(ctx, 0.03 * u);
                ctx.beginPath();
                ctx.moveTo(0.12 * u, 0.12 * u);
                ctx.quadraticCurveTo(0.22 * u, 0.24 * u, 0.32 * u, 0.14 * u);
                ctx.stroke();
            }
        },
    },
    {
        id: 'silver',
        name: N_('SILVER CHAIN'),
        price: 500,
        tier: 'RARE',
        blurb: N_('Subtle flex.'),
        draw(ctx, u, t, hq) {
            ctx.strokeStyle = '#8d96a2';
            lw(ctx, 0.14 * u);
            chainStroke(ctx, u, 0.42, 0.62);
            ctx.stroke();
            ctx.strokeStyle = '#e1e7ee';
            lw(ctx, 0.07 * u);
            chainStroke(ctx, u, 0.42, 0.62);
            ctx.stroke();
            ctx.fillStyle = '#dfe5ec';
            ctx.fillRect(-0.06 * u, 0.62 * u, 0.12 * u, 0.4 * u);
            ctx.fillRect(-0.16 * u, 0.72 * u, 0.32 * u, 0.1 * u);
            if (hq) glint(ctx, 0.05 * u, 0.7 * u, 0.2 * u, t, 3.1, 0.8);
        },
    },
    {
        id: 'pearls',
        name: N_('PEARLS'),
        price: 800,
        tier: 'EPIC',
        blurb: N_('Elegant. Deadly. Mostly elegant.'),
        draw(ctx, u, t, hq) {
            for (const [hw, d, n, r] of [
                    [0.4, 0.46, 11, 0.062],
                    [0.47, 0.7, 13, 0.072]
                ]) {
                const pts = chainEven(hw, d, n);
                ctx.fillStyle = '#cdbfae';
                ctx.beginPath();
                for (const [x, y] of pts) circle(ctx, x * u, y * u, r * u);
                ctx.fill();
                ctx.fillStyle = '#fbf7ef';
                ctx.beginPath();
                for (const [x, y] of pts) circle(ctx, (x - r * 0.15) * u, (y - r * 0.15) * u, r * 0.8 * u);
                ctx.fill();
                if (hq) {
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    for (const [x, y] of pts) circle(ctx, (x - r * 0.35) * u, (y - r * 0.35) * u, r * 0.3 * u);
                    ctx.fill();
                }
            }

            const y = 0.76 * u;
            ctx.fillStyle = '#e2b340';
            ctx.fillRect(-0.05 * u, y, 0.1 * u, 0.06 * u);
            ctx.fillStyle = '#cdbfae';
            ctx.beginPath();
            ctx.moveTo(0, y + 0.04 * u);
            ctx.quadraticCurveTo(0.17 * u, y + 0.24 * u, 0, y + 0.32 * u);
            ctx.quadraticCurveTo(-0.17 * u, y + 0.24 * u, 0, y + 0.04 * u);
            ctx.fill();
            ctx.fillStyle = '#fbf7ef';
            ctx.beginPath();
            ctx.ellipse(-0.02 * u, y + 0.2 * u, 0.08 * u, 0.09 * u, 0, 0, TAU);
            ctx.fill();
            glint(ctx, -0.03 * u, y + 0.16 * u, 0.22 * u, t, 2.7, 0.5);
        },
    },
    {
        id: 'medal',
        name: N_('PRIZE MEDAL'),
        price: 900,
        tier: 'EPIC',
        blurb: N_('Second place never looked so good.'),
        draw(ctx, u, t, hq) {
            ctx.save();
            ctx.rotate(Math.sin(t * 1.8) * 0.06);

            for (const s of [-1, 1]) {
                ctx.fillStyle = s < 0 ? '#2f6fe0' : '#2559b8';
                ctx.beginPath();
                ctx.moveTo((s * 0.35 - 0.09) * u, 0);
                ctx.lineTo((s * 0.35 + 0.09) * u, 0);
                ctx.lineTo((s * 0.02 + 0.09) * u, 0.82 * u);
                ctx.lineTo((s * 0.02 - 0.09) * u, 0.82 * u);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#f4f4f6';
                ctx.beginPath();
                ctx.moveTo((s * 0.35 - 0.03) * u, 0);
                ctx.lineTo((s * 0.35 + 0.03) * u, 0);
                ctx.lineTo((s * 0.02 + 0.03) * u, 0.82 * u);
                ctx.lineTo((s * 0.02 - 0.03) * u, 0.82 * u);
                ctx.closePath();
                ctx.fill();
            }
            ctx.fillStyle = '#8d96a2';
            ctx.fillRect(-0.13 * u, 0.78 * u, 0.26 * u, 0.1 * u);

            const cy = 1.14 * u;
            ctx.fillStyle = '#8d96a2';
            ctx.beginPath();
            circle(ctx, 0, cy, 0.31 * u);
            ctx.fill();
            ctx.fillStyle = '#d3d9e0';
            ctx.beginPath();
            circle(ctx, 0, cy, 0.25 * u);
            ctx.fill();
            ctx.strokeStyle = '#a9b2bd';
            lw(ctx, 0.025 * u);
            ctx.beginPath();
            circle(ctx, 0, cy, 0.19 * u);
            ctx.stroke();
            ctx.fillStyle = '#f4f7fa';
            ctx.beginPath();
            for (let i = 0; i < 10; i++) {
                const a = -Math.PI / 2 + (i / 10) * TAU,
                    rr = (i % 2 ? 0.065 : 0.15) * u;
                if (i) ctx.lineTo(Math.cos(a) * rr, cy + Math.sin(a) * rr);
                else ctx.moveTo(Math.cos(a) * rr, cy + Math.sin(a) * rr);
            }
            ctx.closePath();
            ctx.fill();
            glint(ctx, 0.12 * u, cy - 0.12 * u, 0.3 * u, t, 2.4, 0.7);
            ctx.restore();
        },
    },
    {
        id: 'iced',
        name: N_('ICED OUT'),
        price: 1300,
        tier: 'LEGENDARY',
        blurb: N_('Brrr.'),
        draw(ctx, u, t) {
            ctx.strokeStyle = '#d6efff';
            lw(ctx, 0.09 * u);
            chainStroke(ctx, u, 0.44, 0.6);
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            for (let i = 0; i <= 10; i++) {
                const p = chainAt(i / 10, u, 0.44, 0.6);
                circle(ctx, p.x, p.y, 0.065 * u);
            }
            ctx.fill();
            const y = 0.62 * u;
            ctx.fillStyle = '#bfefff';
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(0.26 * u, y + 0.26 * u);
            ctx.lineTo(0, y + 0.62 * u);
            ctx.lineTo(-0.26 * u, y + 0.26 * u);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#6fc3ea';
            lw(ctx, 0.04 * u);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-0.26 * u, y + 0.26 * u);
            ctx.lineTo(0.26 * u, y + 0.26 * u);
            ctx.moveTo(0, y);
            ctx.lineTo(0, y + 0.62 * u);
            ctx.stroke();
            for (let i = 0; i < 4; i++) {
                const p = chainAt((i * 0.29 + 0.1) % 1, u, 0.44, 0.6);
                glint(ctx, p.x, p.y, 0.24 * u, t, 1.6, i * 0.4);
            }
            glint(ctx, 0.12 * u, y + 0.2 * u, 0.32 * u, t, 1.6, 1.0);
        },
    },
    {
        id: 'goldchain',
        name: N_('GOLD CHAIN'),
        price: 2000,
        tier: 'GOLD',
        set: 'gold',
        blurb: N_('Cuban links, big medallion. Part of the GOLD SET.'),
        draw(ctx, u, t, hq) {
            ctx.strokeStyle = G_DARK;
            lw(ctx, 0.22 * u);
            chainStroke(ctx, u, 0.46, 0.66);
            ctx.stroke();
            ctx.strokeStyle = G_MID;
            lw(ctx, 0.14 * u);
            chainStroke(ctx, u, 0.46, 0.66);
            ctx.stroke();
            if (hq) {
                ctx.strokeStyle = G_LIGHT;
                lw(ctx, 0.04 * u);
                ctx.beginPath();
                for (let i = 0; i < 12; i++) {
                    const p = chainAt((i + 0.5) / 12, u, 0.46, 0.66);
                    ctx.moveTo(p.x - 0.05 * u, p.y - 0.04 * u);
                    ctx.lineTo(p.x + 0.05 * u, p.y + 0.04 * u);
                }
                ctx.stroke();
            }
            const cy = 0.98 * u;
            ctx.fillStyle = G_DARK;
            ctx.beginPath();
            circle(ctx, 0, cy, 0.44 * u);
            ctx.fill();
            ctx.fillStyle = G_MID;
            ctx.beginPath();
            circle(ctx, 0, cy, 0.37 * u);
            ctx.fill();
            ctx.fillStyle = G_DARK;
            ctx.beginPath();
            for (let i = 0; i < 10; i++) {
                const a = -Math.PI / 2 + (i / 10) * TAU;
                const rr = (i % 2 ? 0.1 : 0.24) * u;
                if (i === 0) ctx.moveTo(Math.cos(a) * rr, cy + Math.sin(a) * rr);
                else ctx.lineTo(Math.cos(a) * rr, cy + Math.sin(a) * rr);
            }
            ctx.closePath();
            ctx.fill();
            glint(ctx, 0.2 * u, cy - 0.2 * u, 0.36 * u, t, 2.4, 0.2);
        },
    },
];




const BELTS = [{
        id: 'leather',
        name: N_('LEATHER BELT'),
        price: 100,
        tier: 'COMMON',
        blurb: N_('Holds things up. Mostly.'),
        draw(ctx, u) {
            ctx.fillStyle = '#6b4526';
            ctx.fillRect(-0.5 * u, -0.14 * u, 1.0 * u, 0.28 * u);
            ctx.strokeStyle = '#d6d9de';
            lw(ctx, 0.07 * u);
            ctx.strokeRect(-0.17 * u, -0.18 * u, 0.34 * u, 0.36 * u);
            ctx.beginPath();
            ctx.moveTo(0, -0.1 * u);
            ctx.lineTo(0, 0.1 * u);
            ctx.stroke();
        },
    },
    {
        id: 'rope',
        name: N_('ROPE BELT'),
        price: 150,
        tier: 'COMMON',
        blurb: N_('Held up by hope.'),
        draw(ctx, u, t, hq) {
            const tan = '#c8a165',
                dark = '#8a6534',
                light = '#ead2a2';
            const sw = Math.sin(t * 2.4) * 0.03 * u;

            ctx.beginPath();
            ctx.moveTo(0.16 * u, 0.04 * u);
            ctx.quadraticCurveTo(0.2 * u, 0.3 * u, 0.1 * u + sw, 0.5 * u);
            ctx.moveTo(0.27 * u, 0.04 * u);
            ctx.quadraticCurveTo(0.36 * u, 0.26 * u, 0.36 * u + sw, 0.44 * u);
            ctx.strokeStyle = dark;
            lw(ctx, 0.12 * u);
            ctx.stroke();
            ctx.strokeStyle = tan;
            lw(ctx, 0.07 * u);
            ctx.stroke();
            ctx.strokeStyle = light;
            lw(ctx, 0.025 * u);
            ctx.beginPath();
            for (const [x, y] of [
                    [0.1, 0.5],
                    [0.36, 0.44]
                ]) {
                for (const a of [-0.45, 0, 0.45]) {
                    ctx.moveTo(x * u + sw, y * u);
                    ctx.lineTo(x * u + sw + Math.sin(a) * 0.06 * u, y * u + Math.cos(a) * 0.08 * u);
                }
            }
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(-0.5 * u, 0);
            ctx.lineTo(0.5 * u, 0);
            ctx.strokeStyle = dark;
            lw(ctx, 0.2 * u);
            ctx.stroke();
            ctx.strokeStyle = tan;
            lw(ctx, 0.14 * u);
            ctx.stroke();
            if (hq) {
                ctx.strokeStyle = dark;
                lw(ctx, 0.025 * u);
                ctx.beginPath();
                for (let x = -0.46; x < 0.44; x += 0.08) {
                    ctx.moveTo(x * u, -0.07 * u);
                    ctx.lineTo((x + 0.05) * u, 0.07 * u);
                }
                ctx.stroke();
            }
            ctx.fillStyle = tan;
            ctx.beginPath();
            ctx.ellipse(0.22 * u, 0.02 * u, 0.13 * u, 0.11 * u, 0.2, 0, TAU);
            ctx.fill();
            ctx.strokeStyle = dark;
            lw(ctx, 0.03 * u);
            ctx.stroke();
        },
    },
    {
        id: 'utility',
        name: N_('UTILITY BELT'),
        price: 400,
        tier: 'RARE',
        blurb: N_('Pockets for your pockets.'),
        draw(ctx, u, t, hq) {
            ctx.fillStyle = '#8a7a4a';
            ctx.fillRect(-0.56 * u, -0.14 * u, 1.12 * u, 0.28 * u);
            for (const s of [-1, 1]) {
                ctx.fillStyle = '#6e6038';
                ctx.fillRect((s < 0 ? -0.86 : 0.44) * u, -0.1 * u, 0.42 * u, 0.5 * u);
                ctx.fillStyle = '#5a4e2c';
                ctx.fillRect((s < 0 ? -0.86 : 0.44) * u, -0.1 * u, 0.42 * u, 0.16 * u);
                if (hq) {
                    ctx.fillStyle = '#c9c1a2';
                    ctx.beginPath();
                    circle(ctx, (s < 0 ? -0.65 : 0.65) * u, 0.02 * u, 0.04 * u);
                    ctx.fill();
                }
            }
            ctx.fillStyle = '#26262c';
            ctx.fillRect(-0.15 * u, -0.17 * u, 0.3 * u, 0.34 * u);
        },
    },
    {
        id: 'hippack',
        name: N_('HIP PACK'),
        price: 450,
        tier: 'RARE',
        blurb: N_('Snacks, secured.'),
        draw(ctx, u, t, hq) {

            ctx.fillStyle = '#26262c';
            ctx.fillRect(-0.56 * u, -0.07 * u, 1.12 * u, 0.12 * u);
            ctx.fillStyle = '#3a3a44';
            ctx.fillRect(0.4 * u, -0.11 * u, 0.14 * u, 0.2 * u);

            ctx.fillStyle = '#7b4dff';
            ctx.beginPath();
            rrect(ctx, -0.46 * u, -0.16 * u, 0.74 * u, 0.42 * u, 0.16 * u);
            ctx.fill();
            ctx.fillStyle = '#2ec4b6';
            ctx.beginPath();
            rrect(ctx, -0.38 * u, 0.03 * u, 0.58 * u, 0.19 * u, 0.09 * u);
            ctx.fill();

            ctx.strokeStyle = '#ffd23c';
            lw(ctx, 0.03 * u);
            ctx.beginPath();
            ctx.moveTo(-0.38 * u, -0.05 * u);
            ctx.quadraticCurveTo(-0.09 * u, -0.11 * u, 0.2 * u, -0.05 * u);
            ctx.moveTo(-0.32 * u, 0.06 * u);
            ctx.lineTo(0.14 * u, 0.06 * u);
            ctx.stroke();
            ctx.fillStyle = '#ff5a8a';
            ctx.fillRect(0.13 * u, -0.07 * u, 0.06 * u, 0.13 * u);
            ctx.fillRect(0.12 * u, 0.06 * u, 0.06 * u, 0.12 * u);
            if (hq) {
                ctx.fillStyle = 'rgba(255,255,255,0.3)';
                ctx.beginPath();
                ctx.ellipse(-0.26 * u, -0.09 * u, 0.12 * u, 0.035 * u, -0.1, 0, TAU);
                ctx.fill();
            }
        },
    },
    {
        id: 'blackbelt',
        name: N_('BLACK BELT'),
        price: 800,
        tier: 'EPIC',
        blurb: N_('Hi-yah! Form optional.'),
        draw(ctx, u, t, hq) {

            for (const [x, a, len] of [
                    [-0.04, 0.38, 0.6],
                    [0.06, -0.48, 0.52]
                ]) {
                ctx.save();
                ctx.translate(x * u, 0.02 * u);
                ctx.rotate(a + Math.sin(t * 2.6 + x * 9) * 0.05);
                ctx.fillStyle = '#17171c';
                ctx.fillRect(-0.08 * u, 0, 0.16 * u, len * u);
                ctx.fillStyle = '#e2b340';
                ctx.fillRect(-0.08 * u, (len - 0.16) * u, 0.16 * u, 0.04 * u);
                ctx.fillRect(-0.08 * u, (len - 0.09) * u, 0.16 * u, 0.04 * u);
                ctx.restore();
            }
            ctx.fillStyle = '#17171c';
            ctx.fillRect(-0.52 * u, -0.12 * u, 1.04 * u, 0.24 * u);
            if (hq) {
                ctx.strokeStyle = '#3a3a44';
                lw(ctx, 0.02 * u);
                ctx.beginPath();
                ctx.moveTo(-0.5 * u, -0.06 * u);
                ctx.lineTo(0.5 * u, -0.06 * u);
                ctx.moveTo(-0.5 * u, 0.06 * u);
                ctx.lineTo(0.5 * u, 0.06 * u);
                ctx.stroke();
            }
            ctx.fillStyle = '#26262e';
            ctx.beginPath();
            rrect(ctx, -0.13 * u, -0.15 * u, 0.26 * u, 0.3 * u, 0.06 * u);
            ctx.fill();
            ctx.strokeStyle = '#0b0b0f';
            lw(ctx, 0.03 * u);
            ctx.beginPath();
            ctx.moveTo(-0.1 * u, -0.1 * u);
            ctx.lineTo(0.1 * u, 0.1 * u);
            ctx.stroke();
        },
    },
    {
        id: 'candy',
        name: N_('CANDY BANDOLIER'),
        price: 900,
        tier: 'EPIC',
        blurb: N_('Fully loaded. With sugar.'),
        draw(ctx, u, t, hq) {
            const cols = ['#ff5a8a', '#ffd23c', '#2ec4b6', '#b56bff', '#ff9130', '#5ec8ff'];
            const xs = [-0.54, -0.37, -0.2, 0.2, 0.37, 0.54];

            xs.forEach((x, i) => {
                ctx.fillStyle = cols[i];
                ctx.beginPath();
                rrect(ctx, (x - 0.055) * u, -0.36 * u, 0.11 * u, 0.4 * u, 0.055 * u);
                ctx.fill();
                if (hq) {
                    ctx.save();
                    ctx.clip();
                    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
                    lw(ctx, 0.03 * u);
                    ctx.beginPath();
                    for (let y = -0.4; y < 0.04; y += 0.09) {
                        ctx.moveTo((x - 0.07) * u, y * u);
                        ctx.lineTo((x + 0.07) * u, (y - 0.06) * u);
                    }
                    ctx.stroke();
                    ctx.restore();
                }
            });

            ctx.fillStyle = '#8a4b2a';
            ctx.fillRect(-0.64 * u, -0.13 * u, 1.28 * u, 0.26 * u);
            ctx.fillStyle = '#6b3a20';
            for (const x of xs) ctx.fillRect((x - 0.075) * u, -0.1 * u, 0.15 * u, 0.2 * u);

            ctx.fillStyle = '#ff5a8a';
            ctx.beginPath();
            circle(ctx, 0, 0, 0.19 * u);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            lw(ctx, 0.035 * u);
            ctx.beginPath();
            for (let i = 0; i <= 40; i++) {
                const k = i / 40,
                    a = k * 3 * TAU,
                    rr = 0.17 * u * k;
                if (i) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
                else ctx.moveTo(0, 0);
            }
            ctx.stroke();
            glint(ctx, -0.08 * u, -0.08 * u, 0.24 * u, t, 2.2, 0.3);
        },
    },
    {
        id: 'champ',
        name: N_('CHAMPION BELT'),
        price: 1200,
        tier: 'LEGENDARY',
        blurb: N_('Undisputed.'),
        draw(ctx, u, t) {
            ctx.fillStyle = '#1b1b22';
            ctx.fillRect(-0.62 * u, -0.16 * u, 1.24 * u, 0.32 * u);
            ctx.fillStyle = G_MID;
            ctx.fillRect(-0.6 * u, -0.12 * u, 0.14 * u, 0.24 * u);
            ctx.fillRect(0.46 * u, -0.12 * u, 0.14 * u, 0.24 * u);
            ctx.fillStyle = G_DARK;
            ctx.beginPath();
            ctx.ellipse(0, 0, 0.46 * u, 0.36 * u, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = G_MID;
            ctx.beginPath();
            ctx.ellipse(0, 0, 0.4 * u, 0.3 * u, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#dfe4ea';
            ctx.beginPath();
            ctx.ellipse(0, 0, 0.27 * u, 0.2 * u, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#e8263a';
            ctx.beginPath();
            circle(ctx, 0, 0, 0.1 * u);
            ctx.fill();
            glint(ctx, -0.22 * u, -0.14 * u, 0.3 * u, t, 2.5, 0.6);
        },
    },
    {
        id: 'goldbelt',
        name: N_('GOLD BELT'),
        price: 1800,
        tier: 'GOLD',
        set: 'gold',
        blurb: N_('Solid gold, solid flex. Part of the GOLD SET.'),
        draw(ctx, u, t) {
            ctx.fillStyle = G_DARK;
            ctx.fillRect(-0.56 * u, -0.16 * u, 1.12 * u, 0.32 * u);
            ctx.fillStyle = G_MID;
            ctx.fillRect(-0.56 * u, -0.12 * u, 1.12 * u, 0.22 * u);
            ctx.fillStyle = G_LIGHT;
            ctx.fillRect(-0.56 * u, -0.12 * u, 1.12 * u, 0.05 * u);
            ctx.fillStyle = G_DEEP;
            ctx.fillRect(-0.26 * u, -0.24 * u, 0.52 * u, 0.48 * u);
            ctx.fillStyle = G_MID;
            ctx.fillRect(-0.21 * u, -0.19 * u, 0.42 * u, 0.38 * u);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(0, -0.12 * u);
            ctx.lineTo(0.11 * u, 0);
            ctx.lineTo(0, 0.12 * u);
            ctx.lineTo(-0.11 * u, 0);
            ctx.closePath();
            ctx.fill();
            glint(ctx, 0.05 * u, -0.06 * u, 0.3 * u, t, 2.3, 1.7);
        },
    },
];





function lowSil(ctx, u, top = -0.3) {
    ctx.beginPath();
    ctx.moveTo(-0.3 * u, top * u);
    ctx.lineTo(0.1 * u, top * u);
    ctx.quadraticCurveTo(0.28 * u, -0.12 * u, 0.6 * u, -0.1 * u);
    ctx.quadraticCurveTo(0.86 * u, -0.04 * u, 0.82 * u, 0.14 * u);
    ctx.lineTo(-0.34 * u, 0.14 * u);
    ctx.quadraticCurveTo(-0.42 * u, -0.05 * u, -0.3 * u, top * u);
    ctx.closePath();
}

function soleBar(ctx, u, colour, y0 = 0.05, h = 0.12) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(-0.36 * u, y0 * u);
    ctx.lineTo(0.84 * u, y0 * u);
    ctx.quadraticCurveTo(0.9 * u, (y0 + h) * u, 0.78 * u, (y0 + h) * u);
    ctx.lineTo(-0.34 * u, (y0 + h) * u);
    ctx.closePath();
    ctx.fill();
}


function springCoil(ctx, u, air) {
    const top = 0.2 * u,
        len = (air ? 0.4 : 0.2) * u,
        cx = 0.25 * u,
        rx = 0.22 * u;
    const turns = 3,
        ry = (len / turns) * 0.5;
    for (const half of [0, 1]) {
        for (let i = 0; i < turns; i++) {
            const cy = top + (i + 0.5) * (len / turns);
            for (const [col, w] of [
                    [INK, 0.08],
                    [half ? '#dfe5ec' : '#8d96a3', 0.04]
                ]) {
                ctx.strokeStyle = col;
                lw(ctx, w * u);
                ctx.beginPath();
                ctx.ellipse(cx, cy, rx, ry, 0, half ? 0 : Math.PI, half ? Math.PI : TAU);
                ctx.stroke();
            }
        }
    }
    ctx.fillStyle = '#26262c';
    ctx.beginPath();
    ctx.ellipse(cx, top + len + 0.03 * u, 0.28 * u, 0.06 * u, 0, 0, TAU);
    ctx.fill();
}

const SHOES = [{
        id: 'sneakers',
        name: N_('WHITE SNEAKERS'),
        price: 120,
        tier: 'COMMON',
        blurb: N_('Box fresh. Not for long.'),
        sil: (ctx, u) => lowSil(ctx, u),
        draw(ctx, u, t, hq) {
            ctx.fillStyle = '#f2f2f5';
            lowSil(ctx, u);
            ctx.fill();
            soleBar(ctx, u, '#c9c9d2');
            ctx.strokeStyle = '#9a9aa6';
            lw(ctx, 0.05 * u);
            ctx.beginPath();
            ctx.moveTo(-0.2 * u, -0.02 * u);
            ctx.quadraticCurveTo(0.2 * u, 0.02 * u, 0.5 * u, -0.08 * u);
            ctx.stroke();
            if (hq) {
                ctx.beginPath();
                ctx.moveTo(0.02 * u, -0.26 * u);
                ctx.lineTo(0.18 * u, -0.2 * u);
                ctx.moveTo(0.1 * u, -0.2 * u);
                ctx.lineTo(0.26 * u, -0.14 * u);
                ctx.stroke();
            }
        },
    },
    {
        id: 'clown',
        name: N_('CLOWN SHOES'),
        price: 250,
        tier: 'COMMON',
        blurb: N_('Honk honk.'),
        sil(ctx, u) {
            ctx.beginPath();
            ctx.ellipse(0.62 * u, -0.06 * u, 0.62 * u, 0.26 * u, 0, 0, TAU);
            circle(ctx, -0.1 * u, -0.08 * u, 0.24 * u);
        },
        draw(ctx, u) {
            ctx.fillStyle = '#ffd23c';
            ctx.beginPath();
            circle(ctx, -0.1 * u, -0.08 * u, 0.24 * u);
            ctx.fill();
            ctx.fillStyle = '#e8342c';
            ctx.beginPath();
            ctx.ellipse(0.62 * u, -0.06 * u, 0.62 * u, 0.26 * u, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.beginPath();
            ctx.ellipse(0.72 * u, -0.16 * u, 0.2 * u, 0.07 * u, -0.2, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#f2f2f5';
            ctx.fillRect(-0.3 * u, 0.12 * u, 1.3 * u, 0.08 * u);
        },
    },
    {
        id: 'boots',
        name: N_('COMBAT BOOTS'),
        price: 350,
        tier: 'RARE',
        blurb: N_('Stomp-rated.'),
        sil(ctx, u) {
            ctx.beginPath();
            ctx.moveTo(-0.3 * u, -0.72 * u);
            ctx.lineTo(0.14 * u, -0.72 * u);
            ctx.lineTo(0.16 * u, -0.24 * u);
            ctx.quadraticCurveTo(0.72 * u, -0.22 * u, 0.82 * u, 0.16 * u);
            ctx.lineTo(-0.34 * u, 0.16 * u);
            ctx.closePath();
        },
        draw(ctx, u, t, hq) {
            ctx.fillStyle = '#23252b';
            this.sil(ctx, u);
            ctx.fill();
            soleBar(ctx, u, '#0e0e12', 0.04, 0.14);
            if (hq) {
                ctx.strokeStyle = '#8a8f99';
                lw(ctx, 0.04 * u);
                ctx.beginPath();
                for (let i = 0; i < 4; i++) {
                    const y = (-0.62 + i * 0.13) * u;
                    ctx.moveTo(0.02 * u, y);
                    ctx.lineTo(0.16 * u, y + 0.08 * u);
                    ctx.moveTo(0.16 * u, y);
                    ctx.lineTo(0.02 * u, y + 0.08 * u);
                }
                ctx.stroke();
            }
            ctx.fillStyle = 'rgba(255,255,255,0.12)';
            ctx.beginPath();
            ctx.ellipse(0.55 * u, -0.08 * u, 0.18 * u, 0.06 * u, 0.3, 0, TAU);
            ctx.fill();
        },
    },
    {
        id: 'hightops',
        name: N_('HIGH TOPS'),
        price: 450,
        tier: 'RARE',
        blurb: N_('Classic canvas.'),
        sil(ctx, u) {
            lowSil(ctx, u, -0.62);
        },
        draw(ctx, u) {
            ctx.fillStyle = '#d83a3a';
            lowSil(ctx, u, -0.62);
            ctx.fill();
            ctx.fillStyle = '#f4f4f6';
            ctx.beginPath();
            ctx.ellipse(0.66 * u, 0.0, 0.2 * u, 0.12 * u, 0, 0, TAU);
            ctx.fill();
            soleBar(ctx, u, '#f4f4f6', 0.02, 0.14);
            ctx.fillStyle = '#15151b';
            ctx.fillRect(-0.34 * u, 0.09 * u, 1.14 * u, 0.03 * u);
            ctx.fillStyle = '#f4f4f6';
            ctx.beginPath();
            circle(ctx, -0.12 * u, -0.38 * u, 0.1 * u);
            ctx.fill();
        },
    },
    {
        id: 'jays',
        name: N_('AIR JAYS'),
        price: 850,
        tier: 'EPIC',
        blurb: N_('Red, black, legendary hang time.'),
        sil(ctx, u) {
            lowSil(ctx, u, -0.56);
        },
        draw(ctx, u, t, hq) {
            ctx.fillStyle = '#17171c';
            lowSil(ctx, u, -0.56);
            ctx.fill();

            ctx.fillStyle = '#d8262c';
            ctx.beginPath();
            ctx.moveTo(0.16 * u, -0.2 * u);
            ctx.quadraticCurveTo(0.6 * u, -0.14 * u, 0.82 * u, 0.06 * u);
            ctx.lineTo(0.12 * u, 0.06 * u);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-0.33 * u, -0.5 * u);
            ctx.lineTo(-0.06 * u, -0.5 * u);
            ctx.lineTo(-0.1 * u, 0.06 * u);
            ctx.lineTo(-0.38 * u, 0.06 * u);
            ctx.quadraticCurveTo(-0.42 * u, -0.2 * u, -0.33 * u, -0.5 * u);
            ctx.fill();
            ctx.fillRect(-0.3 * u, -0.6 * u, 0.42 * u, 0.1 * u);
            ctx.strokeStyle = '#f4f4f6';
            lw(ctx, 0.06 * u);
            ctx.beginPath();
            ctx.moveTo(-0.2 * u, -0.06 * u);
            ctx.quadraticCurveTo(0.22 * u, 0.02 * u, 0.56 * u, -0.22 * u);
            ctx.stroke();
            soleBar(ctx, u, '#f4f4f6', 0.04, 0.1);
            ctx.fillStyle = '#d8262c';
            ctx.fillRect(-0.34 * u, 0.12 * u, 1.14 * u, 0.04 * u);
            if (hq) {
                ctx.fillStyle = '#f4f4f6';
                ctx.beginPath();
                ctx.moveTo(-0.26 * u, -0.34 * u);
                ctx.lineTo(-0.1 * u, -0.42 * u);
                ctx.lineTo(-0.14 * u, -0.3 * u);
                ctx.closePath();
                ctx.fill();
            }
        },
    },
    {
        id: 'skates',
        name: N_('ROLLER SKATES'),
        price: 900,
        tier: 'EPIC',
        blurb: N_('Four wheels, zero brakes.'),
        sil(ctx, u) {
            lowSil(ctx, u, -0.62);
            circle(ctx, -0.1 * u, 0.25 * u, 0.12 * u);
            circle(ctx, 0.6 * u, 0.25 * u, 0.12 * u);
        },
        draw(ctx, u, t, hq) {

            ctx.fillStyle = '#5a626c';
            ctx.fillRect(-0.3 * u, 0.1 * u, 1.04 * u, 0.09 * u);
            for (const x of [-0.1, 0.6]) {
                ctx.fillStyle = '#2ec4b6';
                ctx.beginPath();
                circle(ctx, x * u, 0.25 * u, 0.12 * u);
                ctx.fill();
                ctx.fillStyle = '#d9f6f2';
                ctx.beginPath();
                circle(ctx, x * u, 0.25 * u, 0.05 * u);
                ctx.fill();
            }
            ctx.fillStyle = '#ff5a8a';
            ctx.beginPath();
            ctx.ellipse(0.84 * u, 0.2 * u, 0.08 * u, 0.1 * u, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#f4f4f6';
            lowSil(ctx, u, -0.62);
            ctx.fill();
            ctx.fillStyle = '#ff5a8a';
            ctx.beginPath();
            ctx.moveTo(0.48 * u, -0.12 * u);
            ctx.quadraticCurveTo(0.86 * u, -0.08 * u, 0.82 * u, 0.14 * u);
            ctx.lineTo(0.46 * u, 0.14 * u);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#2ec4b6';
            ctx.fillRect(-0.32 * u, -0.68 * u, 0.46 * u, 0.13 * u);
            soleBar(ctx, u, '#dcdce4', 0.05, 0.09);
            if (hq) {

                ctx.strokeStyle = '#ff5a8a';
                lw(ctx, 0.04 * u);
                ctx.beginPath();
                for (let i = 0; i < 4; i++) {
                    const x = (0.02 + i * 0.1) * u,
                        y = (-0.5 + i * 0.11) * u;
                    ctx.moveTo(x - 0.05 * u, y - 0.04 * u);
                    ctx.lineTo(x + 0.05 * u, y + 0.04 * u);
                    ctx.moveTo(x + 0.05 * u, y - 0.04 * u);
                    ctx.lineTo(x - 0.05 * u, y + 0.04 * u);
                }
                ctx.stroke();
            }
        },
    },
    {
        id: 'rocket',
        name: N_('ROCKET BOOTS'),
        price: 1200,
        tier: 'LEGENDARY',
        blurb: N_('Warranty void if used.'),
        sil(ctx, u) {
            lowSil(ctx, u, -0.6);
        },
        draw(ctx, u, t, hq, air) {
            const f = 0.75 + 0.25 * Math.sin(t * 43) + 0.15 * Math.sin(t * 71);
            const len = (air ? 0.62 : 0.3) * f * u;
            ctx.fillStyle = '#ff9130';
            ctx.beginPath();
            ctx.moveTo(-0.24 * u, 0.16 * u);
            ctx.lineTo(-0.08 * u, 0.16 * u + len);
            ctx.lineTo(0.08 * u, 0.16 * u);
            ctx.fill();
            ctx.fillStyle = '#ffe45a';
            ctx.beginPath();
            ctx.moveTo(-0.16 * u, 0.16 * u);
            ctx.lineTo(-0.08 * u, 0.16 * u + len * 0.6);
            ctx.lineTo(0, 0.16 * u);
            ctx.fill();
            ctx.fillStyle = '#9aa3ad';
            lowSil(ctx, u, -0.6);
            ctx.fill();
            ctx.fillStyle = '#5a626c';
            ctx.fillRect(-0.34 * u, -0.64 * u, 0.5 * u, 0.14 * u);
            ctx.fillRect(-0.26 * u, 0.1 * u, 0.36 * u, 0.1 * u);
            ctx.fillStyle = '#ff9130';
            ctx.fillRect(-0.34 * u, -0.34 * u, 0.5 * u, 0.07 * u);
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            ctx.beginPath();
            ctx.ellipse(0.55 * u, -0.06 * u, 0.16 * u, 0.05 * u, 0.2, 0, TAU);
            ctx.fill();
        },
    },
    {
        id: 'springs',
        name: N_('SPRING SHOES'),
        price: 1300,
        tier: 'LEGENDARY',
        blurb: N_('Boing. Boing. Boing.'),
        sil(ctx, u) {
            lowSil(ctx, u, -0.5);
        },


        body(ctx, u, hq) {
            ctx.fillStyle = '#4a4f58';
            ctx.fillRect(-0.08 * u, 0.12 * u, 0.66 * u, 0.08 * u);
            ctx.fillStyle = '#2f7dff';
            lowSil(ctx, u, -0.5);
            ctx.fill();
            ctx.fillStyle = '#ffd23c';
            ctx.beginPath();
            ctx.moveTo(0.5 * u, -0.12 * u);
            ctx.quadraticCurveTo(0.86 * u, -0.08 * u, 0.82 * u, 0.12 * u);
            ctx.lineTo(0.48 * u, 0.12 * u);
            ctx.closePath();
            ctx.fill();
            ctx.fillRect(-0.3 * u, -0.54 * u, 0.42 * u, 0.1 * u);
            soleBar(ctx, u, '#f4f4f6', 0.02, 0.12);

            ctx.fillStyle = '#ffd23c';
            ctx.beginPath();
            for (const [x, y] of [
                    [-0.12, -0.36],
                    [0.1, -0.36],
                    [0.0, -0.2],
                    [0.16, -0.2],
                    [-0.14, 0.04],
                    [-0.04, -0.13],
                    [-0.2, -0.13]
                ]) ctx.lineTo(x * u, y * u);
            ctx.closePath();
            ctx.fill();
            if (hq) {
                ctx.fillStyle = 'rgba(255,255,255,0.35)';
                ctx.beginPath();
                ctx.ellipse(0.6 * u, -0.06 * u, 0.14 * u, 0.05 * u, 0.2, 0, TAU);
                ctx.fill();
            }
        },
        draw(ctx, u, t, hq, air) {
            springCoil(ctx, u, air);
            this.body(ctx, u, hq);
        },
    },
    {
        id: 'goldkicks',
        name: N_('GOLD KICKS'),
        price: 1800,
        tier: 'GOLD',
        set: 'gold',
        blurb: N_('Walk on money. Part of the GOLD SET.'),
        sil(ctx, u) {
            lowSil(ctx, u, -0.5);
        },
        draw(ctx, u, t) {
            ctx.fillStyle = G_MID;
            lowSil(ctx, u, -0.5);
            ctx.fill();
            soleBar(ctx, u, G_DARK, 0.04, 0.12);
            ctx.strokeStyle = '#fff3b0';
            lw(ctx, 0.05 * u);
            ctx.beginPath();
            ctx.moveTo(-0.24 * u, -0.3 * u);
            ctx.quadraticCurveTo(-0.28 * u, -0.05 * u, 0.1 * u, -0.02 * u);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            lw(ctx, 0.04 * u);
            ctx.beginPath();
            ctx.moveTo(0.02 * u, -0.4 * u);
            ctx.lineTo(0.16 * u, -0.3 * u);
            ctx.moveTo(0.1 * u, -0.26 * u);
            ctx.lineTo(0.26 * u, -0.18 * u);
            ctx.stroke();
            glint(ctx, 0.5 * u, -0.1 * u, 0.3 * u, t, 2.6, 0.9);
        },
    },
];







const atlasIn = () => {
    wantAtlas();
    return !!(ATLAS.hi || ATLAS.lo);
};
const hatArt = (name) => (ctx, u, F) => sprite(ctx, name, u, 0, 0, 1, 1, F.facing === -1);

const hairPart = (ctx, name, u, F, fl = false) => sprite(ctx, name, u, 0, 0, 1, 1, fl, F && F.hc);

const hairArt = (id) => ({
    back: (ctx, u, F) => hairPart(ctx, id + '.back', u, F),
    front: (ctx, u, F) => hairPart(ctx, id + '.front', u, F),
});

function swing(ctx, u, F, name, fl, a) {
    const s = SPRITES[name];
    if (!s || !atlasIn()) return false;
    const px = (fl ? -s.p[0] : s.p[0]) * u,
        py = s.p[1] * u;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(fl ? -a : a);
    ctx.translate(-px, -py);
    const ok = hairPart(ctx, name, u, F, fl);
    ctx.restore();
    return ok;
}

const shoeArt = (name) => (ctx, u, t, hq, air, far) => sprite(ctx, name, u, 0, 0, 1, 1, false, null, far);

const ART = {
    cap: {
        draw: (ctx, u, F) => sprite(ctx, F.facing ? 'capside' : 'cap', u, 0, 0, 1, 1, F.facing === -1)
    },
    catears: {
        draw: hatArt('catears')
    },
    cowboy: {
        draw: hatArt('cowboy')
    },
    viking: {
        draw: hatArt('viking')
    },
    crown: {
        draw(ctx, u, F) {
            if (!sprite(ctx, 'crown', u)) return false;
            glint(ctx, 0, -2.0 * u, 0.38 * u, F.t, 2.2, 0);
            glint(ctx, -0.6 * u, -0.85 * u, 0.28 * u, F.t, 2.2, 1.1);
            return true;
        },
    },
    middlepart: hairArt('middlepart'),
    mullet: hairArt('mullet'),
    bowlcut: hairArt('bowlcut'),
    bob: hairArt('bob'),
    curls: hairArt('curls'),

    long: {
        back(ctx, u, F) {
            const s = SPRITES['long.ends'];
            if (!s || !atlasIn()) return false;
            const fl = F.facing === -1,
                k = Math.sin(F.t * 1.7) * 0.05,
                y0 = s.p[1] * u;
            ctx.save();
            ctx.transform(1, 0, k, 1, -k * y0, 0);
            const ok = hairPart(ctx, 'long.ends', u, F, fl);
            ctx.restore();
            return ok && hairPart(ctx, 'long.back', u, F, fl);
        },
        front: (ctx, u, F) => hairPart(ctx, 'long.front', u, F, F.facing === -1),
    },


    ponytail: {
        back(ctx, u, F) {
            const fl = F.facing === -1;
            return swing(ctx, u, F, 'ponytail.tail', fl, Math.sin(F.t * 2.6) * 0.08) && hairPart(ctx, 'ponytail.back', u, F, fl);
        },
        front(ctx, u, F) {
            const fl = F.facing === -1;
            if (!hairPart(ctx, 'ponytail.front', u, F, fl)) return false;
            sprite(ctx, 'ponytail.tie', u, 0, 0, 1, 1, fl);
            return true;
        },
    },

    pigtails: {
        back(ctx, u, F) {
            return swing(ctx, u, F, 'pigtails.left', false, Math.sin(F.t * 2.8 + 1.7) * 0.1) &&
                swing(ctx, u, F, 'pigtails.right', false, Math.sin(F.t * 2.8) * 0.1) &&
                hairPart(ctx, 'pigtails.back', u, F);
        },
        front(ctx, u, F) {
            if (!hairPart(ctx, 'pigtails.front', u, F)) return false;
            sprite(ctx, 'pigtails.tie', u);
            return true;
        },
    },

    bun: {
        back: (ctx, u, F) => hairPart(ctx, 'bun.back', u, F),
        front(ctx, u, F, capped) {
            if (!hairPart(ctx, 'bun.front', u, F)) return false;
            if (!capped && hairPart(ctx, 'bun.bun', u, F)) sprite(ctx, 'bun.tie', u);
            return true;
        },
    },
    quiff: {
        back: (ctx, u, F) => hairPart(ctx, 'quiff.back', u, F, F.facing === -1),
        front(ctx, u, F, capped) {
            const fl = F.facing === -1;
            if (!hairPart(ctx, 'quiff.front', u, F, fl)) return false;
            if (!capped) hairPart(ctx, 'quiff.roll', u, F, fl);
            return true;
        },
    },

    lumberjack: {
        draw: (ctx, u, F) => sprite(ctx, 'lumberjack', u, F.fx, 0, 1, 1, F.facing === -1, F && F.bc)
    },

    aviators: {
        draw(ctx, u, F) {
            const kx = F.eyeSep / (0.40 * u),
                ky = F.eyeR / (0.26 * u);
            if (!sprite(ctx, 'aviators', u, F.fx, F.eyeY + 0.10 * u * ky, kx, ky, F.facing === -1)) return false;
            glint(ctx, F.fx + F.eyeSep + F.eyeR * 1.2, F.eyeY - F.eyeR * 0.9, 0.3 * u, F.t, 2.8, 1.4);
            return true;
        },
    },
    lei: {
        draw: (ctx, u) => sprite(ctx, 'lei', u)
    },
    utility: {
        draw: (ctx, u) => sprite(ctx, 'utility', u)
    },
    sneakers: {
        draw: shoeArt('sneakers')
    },
    clown: {
        draw: shoeArt('clown')
    },
    boots: {
        draw: shoeArt('boots')
    },
    hightops: {
        draw: shoeArt('hightops')
    },
    jays: {
        draw: shoeArt('jays')
    },
    skates: {
        draw: shoeArt('skates')
    },
    rocket: {
        draw(ctx, u, t, hq, air, far) {
            if (!atlasIn()) return false;
            const f = 0.75 + 0.25 * Math.sin(t * 43) + 0.15 * Math.sin(t * 71);
            const len = (air ? 0.62 : 0.3) * f * u;
            ctx.fillStyle = '#ff9130';
            ctx.beginPath();
            ctx.moveTo(-0.3 * u, 0.2 * u);
            ctx.lineTo(-0.18 * u, 0.2 * u + len);
            ctx.lineTo(-0.06 * u, 0.2 * u);
            ctx.fill();
            ctx.fillStyle = '#ffe45a';
            ctx.beginPath();
            ctx.moveTo(-0.24 * u, 0.2 * u);
            ctx.lineTo(-0.18 * u, 0.2 * u + len * 0.6);
            ctx.lineTo(-0.12 * u, 0.2 * u);
            ctx.fill();
            return sprite(ctx, 'rocket', u, 0, 0, 1, 1, false, null, far);
        },
    },

    springs: {
        draw(ctx, u, t, hq, air, far) {
            if (!atlasIn()) return false;
            springCoil(ctx, u, air);
            return sprite(ctx, 'springs', u, 0, 0, 1, 1, false, null, far);
        },
    },
    goldkicks: {
        draw(ctx, u, t, hq, air, far) {
            if (!sprite(ctx, 'goldkicks', u, 0, 0, 1, 1, false, null, far)) return false;
            glint(ctx, 0.5 * u, -0.1 * u, 0.3 * u, t, 2.6, 0.9);
            return true;
        },
    },



    knight: {
        draw(ctx, u, F) {
            const pl = SPRITES['knight.plume'];
            if (!pl || !SPRITES.knight || !atlasIn()) return false;
            const fl = F.facing === -1,
                px = (fl ? -pl.p[0] : pl.p[0]) * u,
                py = pl.p[1] * u;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(Math.sin(F.t * 1.9) * (fl ? -0.05 : 0.05));
            ctx.translate(-px, -py);
            sprite(ctx, 'knight.plume', u, 0, 0, 1, 1, fl);
            ctx.restore();
            sprite(ctx, 'knight', u, 0, 0, 1, 1, fl);
            glint(ctx, (fl ? 0.55 : -0.55) * u, -0.9 * u, 0.3 * u, F.t, 2.5, 0.4);
            return true;
        },
    },


    threed: {
        draw(ctx, u, F) {
            if (!SPRITES.threed || !atlasIn()) return false;
            const kx = F.eyeSep / (0.40 * u),
                ky = F.eyeR / (0.26 * u),
                A = ctx.globalAlpha;
            temples(ctx, u, F, '#e9e9ee', 0.08 * u);
            const y0 = F.eyeY - 0.16 * u * ky,
                h = 0.34 * u * ky,
                x0 = 0.2 * u * kx,
                w = 0.51 * u * kx;
            ctx.globalAlpha = A * 0.58;
            ctx.fillStyle = '#ff2d3c';
            ctx.fillRect(F.fx - x0 - w, y0, w, h);
            ctx.fillStyle = '#19d3f0';
            ctx.fillRect(F.fx + x0, y0, w, h);
            ctx.globalAlpha = A;
            return sprite(ctx, 'threed', u, F.fx, F.eyeY + 0.10 * u * ky, kx, ky, F.facing === -1);
        },
    },

    goggles: {
        draw(ctx, u, F) {
            if (!SPRITES.goggles || !atlasIn()) return false;
            this.strap(ctx, u, F);
            const kx = (F.eyeSep + 1.9 * F.eyeR) / (0.894 * u),
                ky = F.eyeR / (0.26 * u);
            return sprite(ctx, 'goggles', u, F.fx, F.eyeY + 0.10 * u * ky, kx, ky, F.facing === -1);
        },
    },


    cybereye: {
        draw(ctx, u, F) {
            if (!SPRITES.cybereye || !atlasIn()) return false;
            this.wire(ctx, u, F);
            const E = this.eye(F),
                k = F.eyeR / (0.26 * u);
            sprite(ctx, 'cybereye', u, E.x - E.s * 0.40 * u * k, E.y + 0.10 * u * k, k, k, E.s < 0);
            this.glow(ctx, u, F);
            return true;
        },
    },

    bowtie: {
        draw(ctx, u, t) {
            ctx.save();
            ctx.translate(0, 0.12 * u);
            ctx.rotate(Math.sin(t * 2.1) * 0.03);
            ctx.translate(0, -0.12 * u);
            const ok = sprite(ctx, 'bowtie', u);
            ctx.restore();
            return ok;
        },
    },

    scarf: {
        draw(ctx, u, t) {
            const tl = SPRITES['scarf.tail'];
            if (!tl || !SPRITES.scarf || !atlasIn()) return false;
            const px = tl.p[0] * u,
                py = tl.p[1] * u;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(Math.sin(t * 2.3) * 0.08);
            ctx.translate(-px, -py);
            sprite(ctx, 'scarf.tail', u);
            ctx.restore();
            return sprite(ctx, 'scarf', u);
        },
    },
    pearls: {
        draw(ctx, u, t) {
            if (!sprite(ctx, 'pearls', u)) return false;
            glint(ctx, -0.04 * u, 0.86 * u, 0.24 * u, t, 2.7, 0.5);
            return true;
        },
    },
    medal: {
        draw(ctx, u, t) {
            ctx.save();
            ctx.rotate(Math.sin(t * 1.8) * 0.06);
            const ok = sprite(ctx, 'medal', u);
            if (ok) glint(ctx, 0.13 * u, 0.92 * u, 0.3 * u, t, 2.4, 0.7);
            ctx.restore();
            return ok;
        },
    },
    rope: {
        draw: (ctx, u) => sprite(ctx, 'rope', u)
    },
    hippack: {
        draw: (ctx, u) => sprite(ctx, 'hippack', u)
    },
    blackbelt: {
        draw: (ctx, u) => sprite(ctx, 'blackbelt', u)
    },
    candy: {
        draw(ctx, u, t) {
            if (!sprite(ctx, 'candy', u)) return false;
            glint(ctx, -0.08 * u, -0.08 * u, 0.24 * u, t, 2.2, 0.3);
            return true;
        },
    },
};

function tag(list, cat) {
    for (const d of list) {
        d.cat = cat;
        const art = ART[d.id];
        if (!art) continue;
        d.art = true;
        for (const fn of ['draw', 'front', 'back']) {
            if (!art[fn]) continue;
            const old = d[fn],
                paint = art[fn];

            d[fn] = function(a, b, c, e, f, g) {
                if (paint.call(this, a, b, c, e, f, g)) return true;
                if (old) old.call(this, a, b, c, e, f, g);
                return false;
            };
        }
    }
    return list;
}

export const WEARABLES = [
    ...tag(HATS, 'hat'), ...tag(HAIR, 'hair'), ...tag(BEARDS, 'beard'), ...tag(GLASSES, 'eyes'),
    ...tag(IRISES, 'iris'), ...tag(SKINS, 'skin'), ...tag(NECKS, 'neck'), ...tag(BELTS, 'belt'), ...tag(SHOES, 'shoes'),
];

const BY_ID = new Map(WEARABLES.map((w) => [w.id, w]));
export function wearById(id) {
    return (typeof id === 'string' && BY_ID.get(id)) || null;
}






export const RETIRED = {
    spikes: {
        name: N_('SUPER SPIKES'),
        price: 900
    },
    stubble: {
        name: N_('STUBBLE'),
        price: 100
    },
    bomb: {
        name: N_('BOMB BELT'),
        price: 800
    },
};

export const GOLD_SET = WEARABLES.filter((w) => w.set === 'gold').map((w) => w.id);

export function slotLabel(cat) {
    const s = WEAR_SLOTS.find((x) => x.key === cat);
    return s ? s.label : '';
}



const EMPTY = Object.freeze({
    hat: null,
    hair: null,
    beard: null,
    eyes: null,
    iris: null,
    skin: null,
    neck: null,
    belt: null,
    shoes: null,
    gold: false,
    any: false,
    face: null,
    hairCol: null,
    beardCol: null,
});


const lookDefs = new Map();

function lookDef(cat, v, glow) {
    const key = cat + v + (glow ? 'g' : '');
    let d = lookDefs.get(key);
    if (!d) {
        d = Object.freeze({
            id: '',
            cat,
            colour: hex15(v),
            glow: !!glow
        });
        lookDefs.set(key, d);
    }
    return d;
}
const resolved = new WeakMap();






export function resolveWear(cos) {
    if (!cos || typeof cos !== 'object') return EMPTY;
    let w = resolved.get(cos);
    if (w) return w;
    w = {
        gold: false,
        any: false,
        face: null,
        hairCol: null,
        beardCol: null
    };
    for (const k of WEAR_KEYS) {
        const d = wearById(cos[k]);
        w[k] = d && d.cat === k ? d : null;
    }



    const f = typeof cos.lk === 'string' ? faceOfCode(cos.lk) : null;
    if (f) {
        const L = f.look;
        w.face = f;
        w.skin = L.skinFx ? wearById(SKIN_FX[L.skinFx]) : L.skinOn ? lookDef('skin', L.skin) : null;
        w.iris = L.irisFx === 2 ? wearById('galaxy') : L.irisOn ? lookDef('iris', L.iris, L.irisFx === 1) : null;
        w.hair = L.hair ? wearById(HAIR_STYLES[L.hair - 1]) : null;
        w.hairCol = w.hair ? hex15(L.hairCol) : null;
        w.beard = L.beard ? wearById(BEARD_STYLES[L.beard - 1]) : null;
        w.beardCol = w.beard ? hex15(L.beardCol) : null;
    }
    let gold = 0;
    for (const k of WEAR_KEYS)
        if (w[k]) {
            w.any = true;
            if (w[k].set === 'gold') gold++;
        }

    w.gold = gold === GOLD_SET.length || cos.goldSet === 1;
    resolved.set(cos, w);
    return w;
}


export function skinCss(def, t) {
    if (!def) return null;
    return def.anim ? def.anim(t || 0) : def.colour;
}




export function drawHeadBack(ctx, W, u, F) {
    const h = W.hair;
    if (!h || !h.back) return;
    F.hc = W.hairCol || null;
    try {
        h.back(ctx, u, F, !!(W.hat && W.hat.cover));
    } catch (e) {}
}


export function drawHeadSkin(ctx, W, u) {
    if (!W.skin || !W.skin.sheen) return;
    const A = ctx.globalAlpha;
    ctx.globalAlpha = A * 0.5;
    ctx.strokeStyle = '#fff6cc';
    lw(ctx, 0.12 * u);
    ctx.beginPath();
    ctx.arc(0, 0, 0.8 * u, Math.PI * 1.12, Math.PI * 1.38);
    ctx.stroke();
    ctx.globalAlpha = A;
}


export function drawHeadFront(ctx, W, u, F) {
    F.hc = W.hairCol || null;
    F.bc = W.beardCol || null;
    try {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (W.beard) W.beard.draw(ctx, u, F);
        if (W.eyes) W.eyes.draw(ctx, u, F);
        const capped = !!(W.hat && W.hat.cover);
        if (W.hair && W.hair.front) W.hair.front(ctx, u, F, capped);
        if (W.hat) {
            const lift = !W.hat.cover && W.hair ? (W.hair.lift || 0) : 0;
            if (lift) {
                ctx.save();
                ctx.translate(0, -lift * u);
            }
            W.hat.draw(ctx, u, F);
            if (lift) ctx.restore();
        }
    } catch (e) {}
}


export function hasIris(W) {
    return !!W.iris;
}


export function drawIris(ctx, W, px, py, pupR, eyeR, t) {
    const d = W.iris;
    const c = d.anim ? d.anim(t || 0) : d.colour;
    if (d.glow) {
        const A = ctx.globalAlpha;
        ctx.globalAlpha = A * (0.3 + 0.08 * Math.sin((t || 0) * 4));
        ctx.fillStyle = c;
        ctx.beginPath();
        circle(ctx, px, py, eyeR * 1.05);
        ctx.fill();
        ctx.globalAlpha = A;
    }
    ctx.fillStyle = c;
    ctx.beginPath();
    circle(ctx, px, py, pupR * 1.38);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    circle(ctx, px, py, pupR * 0.62);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    circle(ctx, px - pupR * 0.5, py - pupR * 0.5, Math.max(0.6, pupR * 0.3));
    ctx.fill();
}







export function drawNeckwear(ctx, W, nx, ny, dx, dy, u, t, hq, layer = 'all', facing = 0) {
    const n = W.neck;
    if (!n || (layer !== 'all' && !!n.collar !== (layer === 'over'))) return;
    ctx.save();
    ctx.translate(nx, ny);
    ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
    if (n.trail && facing === 1) ctx.scale(-1, 1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    try {
        W.neck.draw(ctx, u, t, hq);
    } catch (e) {}
    ctx.restore();
}


export function drawBeltwear(ctx, W, hx, hy, dx, dy, u, t, hq) {
    if (!W.belt) return;
    ctx.save();
    ctx.translate(hx - dx * 0.3 * u, hy - dy * 0.3 * u);
    ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    try {
        W.belt.draw(ctx, u, t, hq);
    } catch (e) {}
    ctx.restore();
}


export function drawShoe(ctx, W, x, y, dir, u, t, hq, far, air) {
    const s = W.shoes;
    if (!s) return;
    ctx.save();

    ctx.translate(x, y + 0.12 * u);
    const k = s.id === 'clown' ? 1 : 0.85;
    ctx.scale(dir < 0 ? -k : k, k);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    try {

        const art = s.draw(ctx, u, t, hq, air, far);
        if (far && art !== true) {
            ctx.fillStyle = 'rgba(0,0,0,0.34)';
            s.sil(ctx, u);
            ctx.fill();
        }
    } catch (e) {}
    ctx.restore();
}


export function drawGoldAura(ctx, x, y, h, t) {
    for (let i = 0; i < 4; i++) {
        const cyc = 1.7 + i * 0.23;
        const ph = (t + i * 0.61) % cyc;
        const k = ph / 0.7;
        if (k >= 1) continue;
        const n = Math.floor((t + i * 0.61) / cyc) + i * 13;
        const hx = Math.sin(n * 12.9898) * 43758.5453;
        const hy = Math.sin(n * 78.233) * 12345.678;
        const px = x + ((hx - Math.floor(hx)) - 0.5) * h * 0.75;
        const py = y - (hy - Math.floor(hy)) * h;
        twinkle(ctx, px, py - k * h * 0.06, h * 0.045 * Math.sin(k * Math.PI), 1, '#ffe9a8');
    }
}
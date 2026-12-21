/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












































import {
    font
} from './uitheme.js';
import {
    glyphs
} from '../render/textw.js';

const W = 252,
    H = 408,
    R = 20;
const FRAME = 11.5;
const ART = {
    x: 16,
    y: 18,
    w: 220,
    h: 354
};
const GLOSS = 0.085;
const IDLE = 5.2;
const IDLE_PASS = 1.3;
const RARITIES = {
    common: 1,
    uncommon: 1,
    rare: 1
};
const LINE_BACKS = {
    curses: 1,
    mobility: 1,
    gamble: 1
};
const LINES = {
    stack: 1,
    curses: 1,
    mobility: 1,
    gamble: 1
};
const BASE = 'assets/cardback/';
const PRINTS = 'assets/packart/';





const IMG = Object.create(null);
const ASKED = Object.create(null);
let started = false;
let mkCanvas = (w, h) => {
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
};


function want(key) {
    if (!key || ASKED[key]) return;
    ASKED[key] = 1;
    if (typeof Image === 'undefined') return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
        IMG[key] = img;
    };
    img.onerror = () => {};
    img.src = key.indexOf('print:') === 0 ? `${PRINTS}${key.slice(6)}.webp` : `${BASE}${key}.webp`;
}


export function preloadCardBacks() {
    if (started) return;
    started = true;
    for (const r of Object.keys(RARITIES)) want(r);
}


export function preloadLineArt(line) {
    if (!LINES[line]) return;
    want('print:' + line);
    if (LINE_BACKS[line]) want(line);
}


export function registerCardBack(key, img) {
    IMG[key] = img;
    ASKED[key] = 1;
    BAKED.clear();
    PRINT_BAKED.clear();
}
export function setCardBackCanvas(fn) {
    mkCanvas = fn;
    BAKED.clear();
    PRINT_BAKED.clear();
}


export function backArt(card) {
    if (!card) return null;
    return LINE_BACKS[card.pack] ? card.pack : card.rarity;
}











export function drawCardBack(ctx, t, rgb = '190,196,214', art = null, glow = 0, sweep = NaN) {
    preloadCardBacks();
    const key = RARITIES[art] || LINE_BACKS[art] ? art : null;
    want(key);
    let g = clamp01(+glow || 0);
    let sw = +sweep;
    let sheen = 0.5;


    const m = xform(ctx);
    if (m) {
        const turn = clamp01(1 - Math.abs(m.a) / m.sy);
        if (turn > 0.04) {
            g = Math.max(g, clamp01(turn * 1.7));
            sw = turn;
            sheen = 0.7;
        }
    }

    if (!(sw === sw)) {
        const ph = ((((+t || 0) % IDLE) + IDLE) % IDLE) / IDLE_PASS;
        if (ph < 1) {
            sw = ph;
            sheen = 0.28;
        }
    }

    drawStock(ctx);
    const a0 = ctx.globalAlpha;
    const L = key && IMG[key] ? layers(ctx, key, rgb) : null;
    if (!L) {
        drawPlain(ctx, rgb, g);
        return;
    }


    ctx.globalAlpha = a0 * GLOSS;
    ctx.drawImage(L.mask, 0, 0, W, H);
    ctx.globalAlpha = a0;


    if (g > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const amb = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * 0.62);
        amb.addColorStop(0, `rgba(${rgb},${(0.13 * g).toFixed(3)})`);
        amb.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = amb;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = a0 * g * 0.75;
        ctx.drawImage(L.halo, 0, 0, W, H);
        ctx.globalAlpha = a0 * g * 0.95;
        ctx.drawImage(L.color, 0, 0, W, H);
        ctx.restore();
    }



    if (sw === sw && sw > -0.2 && sw < 1.2) {
        const bx = -0.25 * W + sw * 1.5 * W;
        for (const [bw, k] of [
                [92, 0.45],
                [34, 1]
            ]) {
            ctx.save();
            band(ctx, bx, bw);
            ctx.clip();
            ctx.fillStyle = `rgba(255,255,255,${(0.025 * k * sheen).toFixed(3)})`;
            ctx.fillRect(0, 0, W, H);
            ctx.globalAlpha = a0 * Math.min(1, 0.55 * k * sheen);
            ctx.drawImage(L.mask, 0, 0, W, H);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = a0 * Math.min(1, (0.25 + g) * k * sheen);
            ctx.drawImage(L.color, 0, 0, W, H);
            ctx.restore();
        }
    }
}


function band(ctx, bx, bw) {
    const lean = 0.42 * H / 2;
    ctx.beginPath();
    ctx.moveTo(bx - bw / 2 + lean, 0);
    ctx.lineTo(bx + bw / 2 + lean, 0);
    ctx.lineTo(bx + bw / 2 - lean, H);
    ctx.lineTo(bx - bw / 2 - lean, H);
    ctx.closePath();
}

function drawStock(ctx) {
    const stock = ctx.createLinearGradient(0, 0, W * 0.4, H);
    stock.addColorStop(0, '#17181d');
    stock.addColorStop(1, '#0c0d11');
    rr(ctx, 0, 0, W, H, R);
    ctx.fillStyle = stock;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    rr(ctx, 1.5, 1.5, W - 3, H - 3, R - 1.5);
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    ctx.stroke();
}


function drawPlain(ctx, rgb, g) {
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = g > 0.01 ?
        `rgba(${rgb},${(GLOSS * 1.6 + 0.6 * g).toFixed(3)})` :
        `rgba(255,255,255,${(GLOSS * 1.6).toFixed(3)})`;
    frameAndMark(ctx);
    ctx.restore();
}


function frameAndMark(ctx) {
    rr(ctx, FRAME, FRAME, W - FRAME * 2, H - FRAME * 2, 12);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.font = font(600, 8.5);
    const text = 'CRAZY COMBOS',
        track = 2.4;
    let tw = -track;
    for (const ch of glyphs(text)) tw += ctx.measureText(ch).width + track;
    const y = H - 21;
    let x = W / 2 - tw / 2;
    ctx.textAlign = 'left';
    for (const ch of glyphs(text)) {
        ctx.fillText(ch, x, y);
        x += ctx.measureText(ch).width + track;
    }
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(FRAME + 22, y - 3);
    ctx.lineTo(W / 2 - tw / 2 - 8, y - 3);
    ctx.moveTo(W / 2 + tw / 2 + 8, y - 3);
    ctx.lineTo(W - FRAME - 22, y - 3);
    ctx.stroke();
}



const BAKED = new Map();

function layers(ctx, key, rgb) {
    const m = xform(ctx);
    const q = m ? Math.min(2, Math.max(1, Math.ceil(m.sy * 2) / 2)) : 1;
    const id = key + '|' + rgb + '|' + q;
    let L = BAKED.get(id);
    if (L !== undefined) return L;
    L = null;
    try {
        L = bake(key, rgb, q);
    } catch (e) {
        L = null;
    }
    if (BAKED.size >= 6) BAKED.delete(BAKED.keys().next().value);
    BAKED.set(id, L);
    return L;
}

function bake(key, rgb, q) {
    const img = IMG[key];
    const cw = Math.ceil(W * q),
        ch = Math.ceil(H * q);
    const mask = mkCanvas(cw, ch);
    const color = mkCanvas(cw, ch);
    const hw = Math.ceil(cw / 2),
        hh = Math.ceil(ch / 2);
    const halo = mkCanvas(hw, hh);
    if (!mask || !color || !halo) return null;


    const g = mask.getContext('2d');
    g.scale(q, q);
    const iw = img.naturalWidth || img.width,
        ih = img.naturalHeight || img.height;
    const s = Math.min(ART.w / iw, ART.h / ih);
    g.drawImage(img, ART.x + (ART.w - iw * s) / 2, ART.y + (ART.h - ih * s) / 2, iw * s, ih * s);
    g.strokeStyle = g.fillStyle = '#ffffff';
    frameAndMark(g);

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-in';
    const sh = g.createLinearGradient(0, 0, cw * 0.7, ch);
    sh.addColorStop(0, '#ffffff');
    sh.addColorStop(1, '#8c8e98');
    g.fillStyle = sh;
    g.fillRect(0, 0, cw, ch);


    const c = color.getContext('2d');
    c.drawImage(mask, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = `rgb(${rgb})`;
    c.fillRect(0, 0, cw, ch);


    const h = halo.getContext('2d');
    h.shadowColor = `rgb(${rgb})`;
    h.shadowBlur = 5 * q;
    h.shadowOffsetX = hw + 40;
    for (let i = 0; i < 2; i++) h.drawImage(color, -(hw + 40), 0, hw, hh);
    return {
        mask,
        color,
        halo
    };
}



const PRINT_BAKED = new Map();







export function drawLinePrint(ctx, line, cx, cy, size, ink, a = 1) {
    if (!LINES[line]) return false;
    const key = 'print:' + line;
    want(key);
    if (!IMG[key]) return false;
    const id = line + '|' + ink;
    let P = PRINT_BAKED.get(id);
    if (P === undefined) {
        P = null;
        try {
            P = bakePrint(IMG[key], ink);
        } catch (e) {
            P = null;
        }
        if (PRINT_BAKED.size >= 8) PRINT_BAKED.delete(PRINT_BAKED.keys().next().value);
        PRINT_BAKED.set(id, P);
    }
    if (!P) return false;
    const s = size / Math.max(P.w, P.h);
    const w = P.w * s,
        h = P.h * s;
    const a0 = ctx.globalAlpha;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a0 * a * 0.55;
    ctx.drawImage(P.halo, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
    ctx.globalAlpha = a0 * a;
    ctx.drawImage(P.color, cx - w / 2, cy - h / 2, w, h);
    ctx.globalAlpha = a0;
    return true;
}

function bakePrint(img, ink) {
    const w = img.naturalWidth || img.width,
        h = img.naturalHeight || img.height;
    const color = mkCanvas(w, h);
    const hw = Math.ceil(w / 2),
        hh = Math.ceil(h / 2);
    const halo = mkCanvas(hw, hh);
    if (!color || !halo) return null;
    const c = color.getContext('2d');
    c.drawImage(img, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = `rgb(${ink})`;
    c.fillRect(0, 0, w, h);
    const g = halo.getContext('2d');
    g.shadowColor = `rgb(${ink})`;
    g.shadowBlur = 7;
    g.shadowOffsetX = hw + 40;
    for (let i = 0; i < 2; i++) g.drawImage(color, -(hw + 40), 0, hw, hh);
    return {
        color,
        halo,
        w,
        h
    };
}










export function drawLineEmblem(ctx, line, cx, cy, r, rgb, hole = 'rgba(12,10,18,0.95)') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const fill = `rgb(${rgb})`;
    const dark = 'rgba(8,8,14,0.9)';
    if (line === 'stack') {
        for (const [lw, st] of [
                [r * 0.46, dark],
                [r * 0.26, fill]
            ]) {
            ctx.strokeStyle = st;
            ctx.lineWidth = lw;
            ctx.beginPath();
            for (let i = -1; i <= 1; i++) {
                const y = i * r * 0.52 + r * 0.14;
                ctx.moveTo(-r * 0.66, y + r * 0.3);
                ctx.lineTo(0, y - r * 0.3);
                ctx.lineTo(r * 0.66, y + r * 0.3);
            }
            ctx.stroke();
        }
    } else if (line === 'curses') {
        skullPath(ctx, r);
        ctx.strokeStyle = dark;
        ctx.lineWidth = r * 0.22;
        ctx.stroke();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.fillStyle = hole;
        ctx.beginPath();
        ctx.ellipse(-r * 0.29, -r * 0.02, r * 0.19, r * 0.22, 0.25, 0, Math.PI * 2);
        ctx.ellipse(r * 0.29, -r * 0.02, r * 0.19, r * 0.22, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, r * 0.2);
        ctx.lineTo(-r * 0.09, r * 0.34);
        ctx.lineTo(r * 0.09, r * 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = hole;
        ctx.lineWidth = r * 0.07;
        ctx.beginPath();
        for (let i = -1; i <= 1; i++) {
            ctx.moveTo(i * r * 0.15, r * 0.5);
            ctx.lineTo(i * r * 0.15, r * 0.68);
        }
        ctx.stroke();
    } else if (line === 'mobility') {


        ctx.translate(-r * 0.04, r * 0.08);
        ctx.beginPath();
        ctx.moveTo(-0.86 * r, 0.1 * r);
        ctx.bezierCurveTo(-0.94 * r, -0.44 * r, -0.5 * r, -0.76 * r, -0.02 * r, -0.72 * r);
        ctx.bezierCurveTo(0.36 * r, -0.69 * r, 0.7 * r, -0.84 * r, 0.96 * r, -0.76 * r);
        ctx.quadraticCurveTo(0.96 * r, -0.4 * r, 0.56 * r, -0.34 * r);
        ctx.quadraticCurveTo(0.76 * r, 0.0, 0.3 * r, 0.02 * r);
        ctx.quadraticCurveTo(0.48 * r, 0.36 * r, 0.02 * r, 0.34 * r);
        ctx.quadraticCurveTo(0.14 * r, 0.66 * r, -0.3 * r, 0.56 * r);
        ctx.quadraticCurveTo(-0.76 * r, 0.52 * r, -0.86 * r, 0.1 * r);
        ctx.closePath();
        ctx.strokeStyle = dark;
        ctx.lineWidth = r * 0.22;
        ctx.stroke();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = hole;
        ctx.lineWidth = r * 0.07;
        ctx.beginPath();
        ctx.moveTo(0.56 * r, -0.34 * r);
        ctx.quadraticCurveTo(0.3 * r, -0.4 * r, 0.12 * r, -0.54 * r);
        ctx.moveTo(0.3 * r, 0.02 * r);
        ctx.quadraticCurveTo(0.02 * r, -0.12 * r, -0.14 * r, -0.4 * r);
        ctx.moveTo(0.02 * r, 0.34 * r);
        ctx.quadraticCurveTo(-0.26 * r, 0.16 * r, -0.4 * r, -0.2 * r);
        ctx.stroke();
    } else if (line === 'gamble') {
        ctx.rotate(-0.18);
        const s = r * 0.66;
        rr(ctx, -s, -s, s * 2, s * 2, s * 0.32);
        ctx.strokeStyle = dark;
        ctx.lineWidth = r * 0.2;
        ctx.stroke();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.fillStyle = hole;
        ctx.beginPath();
        for (const [px, py] of [
                [-1, -1],
                [1, -1],
                [0, 0],
                [-1, 1],
                [1, 1]
            ]) {
            ctx.moveTo(px * s * 0.52 + s * 0.15, py * s * 0.52);
            ctx.arc(px * s * 0.52, py * s * 0.52, s * 0.15, 0, Math.PI * 2);
        }
        ctx.fill();
    }
    ctx.restore();
}


function skullPath(ctx, r) {
    ctx.beginPath();

    ctx.moveTo(-r * 0.46, -r * 0.46);
    ctx.quadraticCurveTo(-r * 0.86, -r * 0.62, -r * 0.8, -r * 1.02);
    ctx.quadraticCurveTo(-r * 0.62, -r * 0.7, -r * 0.3, -r * 0.62);
    ctx.closePath();
    ctx.moveTo(r * 0.46, -r * 0.46);
    ctx.quadraticCurveTo(r * 0.86, -r * 0.62, r * 0.8, -r * 1.02);
    ctx.quadraticCurveTo(r * 0.62, -r * 0.7, r * 0.3, -r * 0.62);
    ctx.closePath();

    ctx.moveTo(-r * 0.4, r * 0.42);
    ctx.bezierCurveTo(-r * 0.78, r * 0.2, -r * 0.8, -r * 0.62, 0, -r * 0.64);
    ctx.bezierCurveTo(r * 0.8, -r * 0.62, r * 0.78, r * 0.2, r * 0.4, r * 0.42);
    ctx.lineTo(r * 0.36, r * 0.74);
    ctx.lineTo(-r * 0.36, r * 0.74);
    ctx.closePath();
}







export function drawRaritySeal(ctx, cx, cy, r, rarity, rgb, t) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(4,4,7,0.9)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const disc = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    disc.addColorStop(0, '#202127');
    disc.addColorStop(1, '#0d0e12');
    ctx.fillStyle = disc;
    ctx.fill();
    ctx.strokeStyle = `rgba(${rgb},0.55)`;
    ctx.lineWidth = 1;
    ctx.stroke();

    const pulse = 0.22 + 0.06 * Math.sin((+t || 0) * 2.2);
    ctx.translate(cx, cy - r * 0.04);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const lr = r * 0.62;
    for (const [lw, a] of [
            [r * 0.28, pulse],
            [r * 0.1, 0.95]
        ]) {
        ctx.strokeStyle = `rgba(${rgb},${a.toFixed(3)})`;
        ctx.lineWidth = lw;
        emblemPath(ctx, rarity, lr);
        ctx.stroke();
        stemPath(ctx, rarity, lr);
        ctx.stroke();
    }
    ctx.restore();
}


function heart(ctx, r) {
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-0.14 * r, -0.26 * r, -0.64 * r, -0.44 * r, -0.56 * r, -0.8 * r);
    ctx.bezierCurveTo(-0.5 * r, -1.06 * r, -0.12 * r, -1.1 * r, 0, -0.84 * r);
    ctx.bezierCurveTo(0.12 * r, -1.1 * r, 0.5 * r, -1.06 * r, 0.56 * r, -0.8 * r);
    ctx.bezierCurveTo(0.64 * r, -0.44 * r, 0.14 * r, -0.26 * r, 0, 0);
    ctx.closePath();
}


function leaf(ctx, len, wid) {
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wid, -len * 0.3, -wid * 0.8, -len * 0.85, 0, -len);
    ctx.bezierCurveTo(wid * 0.8, -len * 0.85, wid, -len * 0.3, 0, 0);
    ctx.closePath();
}

function emblemPath(ctx, rarity, r) {
    ctx.beginPath();
    if (rarity === 'uncommon' || rarity === 'rare') {
        const n = rarity === 'rare' ? 4 : 3;
        const a0 = n === 4 ? Math.PI / 4 : 0;
        const lr = n === 4 ? 0.62 * r : 0.66 * r;
        for (let i = 0; i < n; i++) {
            ctx.save();
            ctx.rotate(a0 + (i / n) * Math.PI * 2);
            heart(ctx, lr);
            ctx.restore();
        }
        return;
    }

    ctx.save();
    ctx.translate(0, -0.08 * r);
    ctx.rotate(-0.95);
    leaf(ctx, 0.78 * r, 0.3 * r);
    ctx.restore();
    ctx.save();
    ctx.translate(0, -0.08 * r);
    ctx.rotate(0.95);
    leaf(ctx, 0.78 * r, 0.3 * r);
    ctx.restore();
}

function stemPath(ctx, rarity, r) {
    ctx.beginPath();
    if (rarity === 'uncommon' || rarity === 'rare') {
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(0.12 * r, 0.55 * r, 0.42 * r, 0.98 * r);
    } else {
        ctx.moveTo(0, 0.95 * r);
        ctx.quadraticCurveTo(0.06 * r, 0.4 * r, 0, -0.08 * r);
    }
}





function xform(ctx) {
    try {
        const m = ctx.getTransform && ctx.getTransform();
        if (m && typeof m.a === 'number') return {
            a: Math.hypot(m.a, m.b),
            sy: Math.hypot(m.c, m.d) || 1
        };
    } catch (e) {}
    return null;
}

function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
}

function rr(ctx, x, y, w, h, r) {
    const k = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + k, y);
    ctx.arcTo(x + w, y, x + w, y + h, k);
    ctx.arcTo(x + w, y + h, x, y + h, k);
    ctx.arcTo(x, y + h, x, y, k);
    ctx.arcTo(x, y, x + w, y, k);
    ctx.closePath();
}
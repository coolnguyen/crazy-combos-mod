/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















import {
    PACK_W,
    PACK_H
} from './cardpack.js';
import {
    font
} from './uitheme.js';
import {
    clamp
} from '../shared.js';

const FILES = {
    chain: 'chain',
    chainShadow: 'chain-shadow',
    lock: 'lock',
    lockOpen: 'lock-open',
    lockShadow: 'lock-shadow',
};
const IMG = Object.create(null);
let asked = false;


export function preloadLockArt() {
    if (asked) return;
    asked = true;
    if (typeof Image === 'undefined') return;
    for (const k of Object.keys(FILES)) {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
            IMG[k] = img;
        };
        img.onerror = () => {};
        img.src = `assets/packart/${FILES[k]}.webp`;
    }
}


export function registerLockArt(key, img) {
    IMG[key] = img;
    asked = true;
}


const BAND = 96,
    BAND_PAD = 8;
const LINK = [142.1, 137.7, 144, 144, 144.9];
const LOCK_CX = 122.4,
    LOCK_CY = 260.8,
    LOCK_R = 120;


const CX = PACK_W / 2,
    CY = 191;
const UX = 0.892,
    UY = 0.451;
const CHAIN = 45;
const LINKS = 6;
const BODY = 60;
const HANG = BODY * 1.6;


export const POP = 0.28;
export const BREAK_DUR = 1.1;

export const LOCK_VEIL = 0.4;


export function lockVeil(brk) {
    if (!(brk >= 0)) return LOCK_VEIL;
    return LOCK_VEIL * (1 - clamp((brk - POP) / 0.3, 0, 1));
}


function chain(ctx, cx, cy, ux, uy, first, img, dx, dy) {
    const k = CHAIN / BAND;
    let len = 0,
        from = 0;
    for (let i = 0; i < LINKS; i++) len += LINK[(first + i) % LINK.length] * k;
    for (let i = 0; i < first; i++) from += LINK[i] * k;
    const step = img.width * k,
        hh = img.height * k;
    ctx.save();
    ctx.translate(cx - ux * len / 2, cy - uy * len / 2);
    const a = Math.atan2(uy, ux);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.rect(0, -hh, len, hh * 2);
    ctx.clip();

    const ox = dx * Math.cos(a) + dy * Math.sin(a),
        oy = -dx * Math.sin(a) + dy * Math.cos(a);
    for (let x = -from; x < len; x += step) ctx.drawImage(img, x + ox, -hh / 2 + oy, step, hh);
    ctx.restore();
}


function lockImage(ctx, img) {
    const s = BODY / LOCK_R;
    ctx.drawImage(img, -LOCK_CX * s, -LOCK_CY * s, img.width * s, img.height * s);
}









export function drawPackLock(ctx, x, y, w, h, level, o = {}) {
    if (!IMG.chain || !IMG.lock) return;
    const brk = o.brk >= 0 ? o.brk : -1;
    if (brk >= BREAK_DUR) return;
    const u = brk >= POP ? brk - POP : -1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w / PACK_W, h / PACK_H);
    const a0 = ctx.globalAlpha;


    const pre = brk >= 0 && u < 0 ? brk / POP : 0;
    for (const [side, first] of [
            [1, 0],
            [-1, 2]
        ]) {
        const ux = UX * side,
            uy = UY;
        let cx = CX,
            cy = CY,
            al = 1,
            rot = 0;
        if (pre > 0) {
            cx += Math.sin(brk * 71 + side) * 1.6 * pre;
            cy += Math.cos(brk * 63) * 1.2 * pre;
        }
        if (u >= 0) {
            const d = 120 * u + 420 * u * u;
            cx += ux * d;
            cy += uy * d + 500 * u * u;
            rot = 0.35 * u * side;
            al = 1 - Math.pow(clamp(u / 0.55, 0, 1), 1.5);
        }
        if (al <= 0.01) continue;
        ctx.save();
        if (rot) {
            ctx.translate(cx, cy);
            ctx.rotate(rot);
            ctx.translate(-cx, -cy);
        }
        if (IMG.chainShadow && u < 0) {
            ctx.globalAlpha = a0 * 0.55;
            chain(ctx, cx, cy, ux, uy, first, IMG.chainShadow, 4, 7);
        }
        ctx.globalAlpha = a0 * al;
        chain(ctx, cx, cy, ux, uy, first, IMG.chain, 0, 0);
        ctx.restore();
    }
    ctx.globalAlpha = a0;


    if (u >= 0 && u < 0.45 && o.rgb) {
        const k = u / 0.45;
        ctx.strokeStyle = `rgba(${o.rgb},${0.9 * (1 - k)})`;
        ctx.lineWidth = 10 * (1 - k) + 1;
        ctx.beginPath();
        ctx.arc(CX, CY, BODY * (1.1 + 2.6 * Math.sqrt(k)), 0, Math.PI * 2);
        ctx.stroke();
    }


    let lx = CX,
        ly = CY,
        rot = Math.sin((o.tm || 0) * 1.8) * 0.03,
        sc = 1,
        al = 1;
    const sh = o.shake >= 0 && o.shake < 0.45 ? o.shake : -1;
    if (sh >= 0) {
        const k = 1 - sh / 0.45;
        rot += Math.sin(sh * 38) * 0.2 * k;
        lx += Math.sin(sh * 52) * 3 * k;
    }
    if (pre > 0) {
        rot += Math.sin(brk * 46) * 0.22 * pre;
        sc = 1 + 0.08 * pre;
    }
    if (u >= 0) {
        lx += 40 * u;
        ly += -150 * u + 750 * u * u;
        rot += 2.2 * u;
        sc = 1.08;
        al = 1 - clamp((u - 0.3) / 0.4, 0, 1);
    }
    if (al > 0.01) {
        ctx.save();
        ctx.translate(lx, ly - HANG);
        ctx.rotate(rot);
        ctx.translate(0, HANG);
        ctx.scale(sc, sc);
        if (IMG.lockShadow && u < 0) {
            ctx.save();
            ctx.globalAlpha = a0 * 0.6;
            ctx.translate(5, 8);
            lockImage(ctx, IMG.lockShadow);
            ctx.restore();
        }
        ctx.globalAlpha = a0 * al;
        lockImage(ctx, u >= 0 && IMG.lockOpen ? IMG.lockOpen : IMG.lock);

        const n = String(level | 0);
        ctx.font = font(800, Math.round(BODY * (n.length > 1 ? 0.66 : 0.82)));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillText(n, 1.5, BODY * 0.05 + 2.5);
        ctx.fillStyle = '#f6d47e';
        ctx.fillText(n, 0, BODY * 0.05);
        ctx.textBaseline = 'alphabetic';
        ctx.restore();
    }
    ctx.globalAlpha = a0;
    ctx.restore();
}
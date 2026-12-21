/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























import {
    hitchNote,
    hitchWork
} from './hitch.js';

let group = null;
const layers = new Map();

function dropAll() {
    for (const L of layers.values()) {
        if (L.canvas) {
            L.canvas.width = 0;
            L.canvas.height = 0;
        }
    }
    layers.clear();
}











export function bakedLayer(ctx, game, owner, key, x, y, w, h, cap, draw) {
    if (typeof document === 'undefined' || !ctx || typeof ctx.drawImage !== 'function') {
        draw(ctx);
        return;
    }
    if (group !== owner) {
        dropAll();
        group = owner;
    }





    let a = 0,
        e = 0,
        f = 0,
        aligned = false;
    if (typeof ctx.getTransform === 'function') {
        const m = ctx.getTransform();
        aligned = m.a > 0 && Math.abs(m.b) < 1e-9 && Math.abs(m.c) < 1e-9 && Math.abs(m.a - m.d) < 1e-9;
        a = m.a;
        e = m.e;
        f = m.f;
    }
    const pk = (game && game.pixelScale) || 1;
    const want = Math.max(0.05, Math.min(cap, pk));

    let L = layers.get(key);
    if (L && L.failed) {
        draw(ctx);
        return;
    }
    if (L && Math.abs(L.s - want) > 1e-3) {


        if (L.pendS !== undefined && Math.abs(L.pendS - want) <= 1e-3) L.pendN++;
        else {
            L.pendS = want;
            L.pendN = 1;
        }
        if (L.pendN >= 20) {
            if (L.canvas) {
                L.canvas.width = 0;
                L.canvas.height = 0;
            }
            L = null;
        }
    }
    if (!L) {
        L = {
            canvas: null,
            s: want,
            x,
            y,
            w,
            h,
            failed: false,
            pendS: undefined,
            pendN: 0
        };
        layers.set(key, L);
        const t0 = performance.now();
        hitchNote('bake');
        try {
            const cw = Math.max(1, Math.ceil(w * want));
            const ch = Math.max(1, Math.ceil(h * want));
            const cv = document.createElement('canvas');
            cv.width = cw;
            cv.height = ch;
            const c = cv.getContext('2d');
            if (!c) throw new Error('no 2d context');
            c.setTransform(want, 0, 0, want, -x * want, -y * want);
            draw(c);
            L.canvas = cv;
            L.dw = cw / want;
            L.dh = ch / want;
            hitchWork('bake', performance.now() - t0);
        } catch (e2) {
            L.failed = true;
            hitchNote('bakefail');
            draw(ctx);
            return;
        }
    }
    if (aligned && Math.abs(L.s - a) <= 1e-3) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(L.canvas, Math.round(a * L.x + e), Math.round(a * L.y + f));
        ctx.restore();
    } else {
        ctx.drawImage(L.canvas, L.x, L.y, L.dw, L.dh);
    }
}


export function inCull(game, x, y, w, h) {
    const c = game && game.cull;
    if (!c || !c.on) return true;
    return x + w >= c.x0 && x <= c.x1 && y + h >= c.y0 && y <= c.y1;
}
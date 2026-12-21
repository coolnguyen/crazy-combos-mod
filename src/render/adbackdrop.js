/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















import {
    drawMenuBackground
} from './menubg.js';

let el = null,
    ctx = null;
let shownAt = -1;
let frameNo = 0;

function ensure() {
    if (el) return ctx;
    if (typeof document === 'undefined' || !document.body) return null;
    el = document.createElement('canvas');
    el.id = 'adbg';

    el.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:29;pointer-events:none;display:none';
    document.body.appendChild(el);
    ctx = el.getContext('2d');
    return ctx;
}


export function stripUnits(game) {
    const px = game && game.adTopPx > 0 ? game.adTopPx : 0;
    const k = game && game.res && game.res.cssScale > 0 ? game.res.cssScale : 0;
    return px > 0 && k > 0 ? px / k : 0;
}







export function drawMenuBackdrop(game, c, W, H, t, clear) {
    const su = stripUnits(game);
    if (!(su > 0)) {
        drawMenuBackground(c, W, H, t, clear);
        return;
    }
    c.save();
    c.translate(0, -su);
    drawMenuBackground(c, W, H + su, t, clear);
    c.restore();
    const b = ensure();
    if (!b) return;
    const cssW = Math.max(1, window.innerWidth || 1);
    const cssH = Math.max(1, Math.round(game.adTopPx));

    const dpr = Math.min(1.5, window.devicePixelRatio > 0 ? window.devicePixelRatio : 1);
    const bw = Math.max(1, Math.round(cssW * dpr)),
        bh = Math.max(1, Math.round(cssH * dpr));
    if (el.width !== bw) el.width = bw;
    if (el.height !== bh) el.height = bh;
    if (el.style.width !== cssW + 'px') el.style.width = cssW + 'px';
    if (el.style.height !== cssH + 'px') el.style.height = cssH + 'px';
    const k = bw / W;
    b.setTransform(k, 0, 0, k, 0, 0);
    drawMenuBackground(b, W, H + su, t, clear);
    b.setTransform(1, 0, 0, 1, 0, 0);
    if (el.style.display !== 'block') el.style.display = 'block';
    shownAt = frameNo;
}





export function adBackdropFrame(game) {
    frameNo++;
    if (!el) return;

    const live = game && game.adTopPx > 0 && game.state === 'menu' && shownAt >= 0;
    if (!live && el.style.display !== 'none') el.style.display = 'none';
}
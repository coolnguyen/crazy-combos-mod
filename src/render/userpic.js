/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */










import {
    TAU
} from '../shared.js';
import {
    cleanAvatar
} from '../game/names.js';

const SIZE = 128;
const MAX = 40;
const cache = new Map();
const NONE = {
    pic: null
};
const INK = '#0d0d12';
const EYE = '#f6f6fa';

function load(url) {
    if (!cleanAvatar(url) || typeof Image === 'undefined' || typeof document === 'undefined') {
        cache.set(url, NONE);
        return NONE;
    }
    const e = {
        pic: null
    };
    cache.set(url, e);
    if (cache.size > MAX) cache.delete(cache.keys().next().value);
    try {
        const img = new Image();


        img.crossOrigin = 'anonymous';
        img.decoding = 'async';
        img.onload = () => {
            try {
                const w = img.naturalWidth,
                    h = img.naturalHeight;
                if (!w || !h) return;
                const c = document.createElement('canvas');
                c.width = SIZE;
                c.height = SIZE;
                const g = c.getContext('2d');
                if (!g) return;
                g.imageSmoothingQuality = 'high';
                g.beginPath();
                g.arc(SIZE / 2, SIZE / 2, SIZE / 2, 0, TAU);
                g.clip();
                const s = Math.min(w, h);
                g.drawImage(img, (w - s) / 2, (h - s) / 2, s, s, 0, 0, SIZE, SIZE);
                e.pic = c;
            } catch (err) {}
        };
        img.src = url;
    } catch (err) {}
    return e;
}


export function userPicReady(av) {
    const e = av ? cache.get(av) : null;
    return !!(e && e.pic);
}







export function drawUserPic(ctx, av, x, y, r, colour) {
    if (!ctx || !(r > 0)) return;
    const e = av ? (cache.get(av) || load(av)) : null;
    if (e && e.pic) {
        ctx.drawImage(e.pic, x - r, y - r, r * 2, r * 2);
        if (colour) {
            ctx.strokeStyle = colour;
            ctx.lineWidth = Math.max(1.5, r * 0.13);
            ctx.beginPath();
            ctx.arc(x, y, r, 0, TAU);
            ctx.stroke();
        }
        return;
    }
    drawDefaultPic(ctx, x, y, r, colour);
}


export function drawDefaultPic(ctx, x, y, r, colour) {
    ctx.fillStyle = colour || '#8a8a96';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    if (r < 10) return;
    const er = r * 0.25,
        ex = r * 0.4,
        ey = y - r * 0.12;
    for (let i = -1; i <= 1; i += 2) {
        ctx.fillStyle = EYE;
        ctx.beginPath();
        ctx.arc(x + i * ex, ey, er, 0, TAU);
        ctx.fill();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(x + i * ex + er * 0.2, ey + er * 0.1, er * 0.46, 0, TAU);
        ctx.fill();
    }
}
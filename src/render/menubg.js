/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


















export const MENU_BG = ['sniper', 'minigun', 'matrix', 'lamp', 'balloons', 'pack', 'bomb', 'launch', 'selfie'];








export const SEARCH_BUSY = ['minigun', 'lamp', 'launch', 'selfie'];

const SRC = (n) => 'assets/menubg/' + n + '.webp';
const HOLD = 14;
const FADE = 1.6;
const PREFETCH = 5;
const PUSH = 0.04;
const WASH = 'rgba(4,6,12,0.42)';

const SKY_0 = '#080d1a';
const SKY_1 = '#101828';
const SKY_2 = '#070810';

let clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
let order = null;
const slots = new Map();
let cur = -1;
let prev = -1;
let shownAt = 0;
let prevAt = 0;
let grad = null,
    gradKey = '';

function load(n) {
    let s = slots.get(n);
    if (s) return s;
    s = {
        img: null,
        ok: false,
        bad: false
    };
    slots.set(n, s);
    if (typeof Image === 'undefined') {
        s.bad = true;
        return s;
    }
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => {
        s.ok = true;
    };
    im.onerror = () => {
        s.bad = true;
    };
    im.src = SRC(n);
    s.img = im;
    return s;
}

const busy = (clear, n) => clear && SEARCH_BUSY.includes(n);


function nextGood(i, clear) {
    for (let k = 1; k <= order.length; k++) {
        const j = (i + k) % order.length;
        const s = slots.get(order[j]);
        if ((!s || !s.bad) && !busy(clear, order[j])) return j;
    }
    return i;
}


function step(now, clear) {
    if (!order) {
        const r = Math.floor(Math.random() * MENU_BG.length);
        order = MENU_BG.slice(r).concat(MENU_BG.slice(0, r));
    }
    if (cur < 0) {

        for (let j = 0; j < order.length; j++) {
            if (busy(clear, order[j])) continue;
            const s = load(order[j]);
            if (s.ok) {
                cur = j;
                shownAt = now;
                return;
            }
            if (!s.bad) return;
        }
        return;
    }
    const age = now - shownAt;

    const off = busy(clear, order[cur]) && age >= FADE;
    if (age < HOLD - PREFETCH && !off) return;
    const nx = nextGood(cur, clear);
    if (nx === cur) return;
    const s = load(order[nx]);
    if ((age < HOLD && !off) || !s.ok) return;
    prev = cur;
    prevAt = shownAt;
    cur = nx;
    shownAt = now;
}

function drawCover(ctx, img, W, H, age, alpha) {
    const k = 1 + PUSH * Math.min(1, Math.max(0, age) / (HOLD + FADE));
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * k;
    const w = img.naturalWidth * s,
        h = img.naturalHeight * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    ctx.globalAlpha = 1;
}


export function drawMenuBackground(ctx, W, H, t, clear = false) {
    const now = clock();
    step(now, clear);

    const key = W + 'x' + H;
    if (!grad || gradKey !== key || grad.ctx !== ctx) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, SKY_0);
        g.addColorStop(0.55, SKY_1);
        g.addColorStop(1, SKY_2);
        grad = {
            g,
            ctx
        };
        gradKey = key;
    }
    ctx.fillStyle = grad.g;
    ctx.fillRect(0, 0, W, H);

    if (cur >= 0) {
        const fade = Math.min(1, (now - shownAt) / FADE);
        if (prev >= 0 && fade < 1) drawCover(ctx, slots.get(order[prev]).img, W, H, now - prevAt, 1);
        else prev = -1;
        drawCover(ctx, slots.get(order[cur]).img, W, H, now - shownAt, fade);
    }

    ctx.fillStyle = WASH;
    ctx.fillRect(0, 0, W, H);
}


export function _menuBgTest(fn) {
    if (fn) clock = fn;
    return {
        reset() {
            order = null;
            slots.clear();
            cur = -1;
            prev = -1;
            grad = null;
        },
        fetched: () => [...slots.keys()],
        shown: () => (cur >= 0 ? order[cur] : null),
        order: () => order && order.slice(),
    };
}
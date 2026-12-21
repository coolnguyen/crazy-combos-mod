/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















const FADE = 0.5;
const MAX_UNROUTED = 10;
const DOTS_AFTER = 0.4;

const cover = {
    t: 0,
    routedAt: -1,
    level: 1,
    black: 0,
    done: false
};


export function bootRouted() {
    if (cover.routedAt < 0) cover.routedAt = cover.t;
}

function stillCovering() {
    return cover.routedAt < 0 && cover.t < MAX_UNROUTED;
}





export function bootGate(game) {
    if (cover.done || !game) return;
    const dt = Math.min(0.1, (game.time && game.time.realDt) || 0);
    cover.t += dt;
    const want = stillCovering() ? 1 : 0;
    cover.level = want ? Math.min(1, cover.level + dt / FADE) : Math.max(0, cover.level - dt / FADE);
    cover.black = cover.level >= 1 ? cover.black + dt : 0;

    if (cover.level <= 0 && cover.routedAt >= 0) {
        cover.done = true;
        return;
    }
    if (cover.level < 0.5) return;
    const inp = game.input;
    if (!inp) return;
    if (inp.pointer) inp.pointer.clicked = false;
    for (const s of inp.players || []) {
        if (!s) continue;
        for (const k of Object.keys(s))
            if (k.endsWith('Pressed') && s[k] === true) s[k] = false;
    }
    if (Array.isArray(inp.typedFrame)) inp.typedFrame.length = 0;
    if (Array.isArray(inp.codesFrame)) inp.codesFrame.length = 0;
}


export function renderBootCover(game, ctx) {
    const a = cover.done ? 0 : cover.level;
    if (a <= 0 || !ctx) return;
    const c = ctx.canvas;
    const w = (c && c.width) || 1920,
        h = (c && c.height) || 1080;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#0a0a0e';
    ctx.fillRect(0, 0, w, h);
    if (cover.black > DOTS_AFTER) {

        const r = Math.max(3, h * 0.006),
            gap = r * 4.2;
        for (let i = 0; i < 3; i++) {
            const k = 0.5 + 0.5 * Math.sin(cover.t * 4.2 - i * 0.9);
            ctx.globalAlpha = a * (0.2 + 0.55 * k) * Math.min(1, (cover.black - DOTS_AFTER) / 0.4);
            ctx.fillStyle = '#e8e8f0';
            ctx.beginPath();
            ctx.arc(w / 2 + (i - 1) * gap, h / 2, r, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.restore();
}


export function _resetBootCover() {
    Object.assign(cover, {
        t: 0,
        routedAt: -1,
        level: 1,
        black: 0,
        done: false
    });
}

export function bootCoverState() {
    return { ...cover,
        level: cover.done ? 0 : cover.level
    };
}
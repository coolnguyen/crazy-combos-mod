/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















import {
    t
} from '../i18n.js';
import {
    isTouch
} from './device.js';
import {
    padActive
} from '../core/pad.js';
import {
    font,
    fitFont,
    surfacePk
} from './uitheme.js';
import {
    tracked
} from './cardpick.js';

const STATES = {
    fighting: true,
    spawning: true,
    roundEnd: true,
    tutorial: true
};
const DELAY_MS = 400;
const FADE_MS = 200;

let lostAt = 0;

function focusGone() {
    try {
        return typeof document !== 'undefined' && !document.hidden && !document.hasFocus();
    } catch (e) {
        return false;
    }
}


export function renderFocusHint(game, ctx) {
    const now = performance.now();
    if (!focusGone()) {
        lostAt = 0;
        return;
    }
    if (!lostAt) lostAt = now;
    if (isTouch() || padActive() || !STATES[game.state]) return;


    if (game.uiModal || (game.pauseMenu && game.pauseMenu.active)) return;
    const co = game.tutorial;
    if (co && co.modal) return;
    const age = now - lostAt - DELAY_MS;
    if (age <= 0) return;

    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const pk = surfacePk(game, ctx);
    const text = t('CLICK THE GAME TO USE YOUR KEYBOARD');

    ctx.save();
    ctx.setTransform(pk, 0, 0, pk, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(1, age / FADE_MS);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.font = font(500, 30);
    const tw = fitFont(ctx, text, W - 240, 6) + 96;
    const bh = 76;
    const cy = H * 0.3;
    ctx.fillStyle = 'rgba(8,8,12,0.84)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(W / 2 - tw / 2, cy - bh / 2, tw, bh, bh / 2);
    else ctx.rect(W / 2 - tw / 2, cy - bh / 2, tw, bh);
    ctx.fill();

    const pulse = 0.55 + 0.45 * Math.sin(now / 260);
    ctx.strokeStyle = `rgba(255,209,102,${0.5 + 0.5 * pulse})`;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    tracked(ctx, text, W / 2, cy + 11, 6);
    ctx.restore();
}
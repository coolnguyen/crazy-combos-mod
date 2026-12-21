/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























import {
    font,
    floorPx,
    floorWeight,
    cssScale
} from '../uitheme.js';
import {
    tracked
} from '../cardpick.js';
import {
    charW,
    glyphs
} from '../../render/textw.js';
import {
    t,
    N_,
    currentLang
} from '../../i18n.js';
import {
    padActive,
    padText
} from '../../core/pad.js';
import {
    actionLabel
} from '../../core/bindings.js';

export const CUE = {
    pop: 0.28,
    out: 0.3,
    wave: 1.8,
    tray: 3.0,
    trayOut: 0.4,
};

const SHOOT_WORD = N_('SHOOT!');
const CAP_FILL = 'rgba(10,12,18,0.82)';
const CAP_EDGE = '255,226,176';
const CAP_INK = '#fff3dc';
const EMBER = '255,178,87';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const easeBack = (x) => {
    x = clamp01(x);
    const c = 1.9;
    return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};







export function popShoot(co, hold) {
    co.shootCue = {
        t: 0,
        hold: !!hold,
        shots0: co.shots | 0,
        out: -1
    };
}


export function noteTray(co, row) {
    co.trayCue = {
        row,
        t: 0
    };
}


export function tickCues(co, rdt) {
    const s = co.shootCue;
    if (s) {
        s.t += rdt;
        const live = co.beat === 'A' || co.beat === 'W1' || co.beat === 'W2';

        if (s.out < 0 && ((co.shots | 0) > s.shots0 || !live || (!s.hold && s.t >= CUE.wave))) s.out = 0;
        if (s.out >= 0) {
            s.out += rdt;
            if (s.out >= CUE.out) co.shootCue = null;
        }
    }
    const c = co.trayCue;
    if (c) {
        c.t += rdt;
        if (c.t >= CUE.tray + CUE.trayOut) co.trayCue = null;
    }
}


export function trayNameK(co, row) {
    const c = co && co.trayCue;
    if (!c || c.row !== row) return 0;
    return clamp01(c.t / 0.2) * (1 - clamp01((c.t - CUE.tray) / CUE.trayOut));
}





export function trayCueA(co, row) {
    return clamp01(2 * trayNameK(co, row) - 1);
}

export function trayNameA(co, row) {
    return clamp01(1 - 2 * trayNameK(co, row));
}



function widthOf(ctx, text, track) {
    let w = 0;
    const chars = glyphs(text);
    for (const ch of chars) w += charW(ctx, ch) + track;
    return chars.length ? w - track : 0;
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}


function rtl(ctx, on) {
    try {
        ctx.direction = on && currentLang() === 'ar' ? 'rtl' : 'inherit';
    } catch (e) {}
}


function shootKey(co) {
    if (co.touch) return '';
    try {
        if (padActive()) return padText('[@shoot]');
        return actionLabel(0, 'shoot') || '';
    } catch (e) {
        return '';
    }
}


function toView(game, W, H, x, y) {
    const cam = game.camera;
    if (!cam || !Number.isFinite(cam.x)) return null;
    const z = cam.zoomEff || cam.zoom || 1;
    return {
        x: (x - cam.x) * z + W / 2,
        y: (y - cam.y) * z + H / 2,
        z
    };
}







export function drawShootCue(game, ctx, W, H, co, time) {
    const s = co.shootCue;
    if (!s || co.modal) {
        co.cueBox = co.cueBox || {};
        co.cueBox.shoot = null;
        return;
    }
    const me = game.players && game.players[0];
    const sc = cssScale(game);
    const kIn = clamp01(s.t / 0.12);
    const kOut = s.out >= 0 ? 1 - clamp01(s.out / CUE.out) : 1;
    const a = kIn * kOut;
    if (a <= 0.01) return;
    const pop = s.out >= 0 ? 1 : 0.62 + 0.38 * easeBack(s.t / CUE.pop);
    const breath = s.hold && s.out < 0 && s.t > CUE.pop ? 1 + 0.035 * Math.sin(time * 4.2) : 1;
    const k = pop * breath;

    const word = t(SHOOT_WORD);
    const key = shootKey(co);
    const size = floorPx(game, 40, 18);
    const ksize = floorPx(game, 15, 11);
    const track = 6,
        ktrack = 3;
    ctx.font = font(floorWeight(game, 600), size);
    const ww = widthOf(ctx, word, track);
    ctx.font = font(floorWeight(game, 400), ksize);
    const kw = key ? widthOf(ctx, key, ktrack) : 0;
    const padX = Math.round(size * 0.7);
    const bw = Math.min(W - 32, Math.max(ww, kw) + padX * 2);
    const bh = Math.round(size * 1.55 + (key ? ksize * 1.5 : 0));
    const tail = Math.max(10, Math.round(7 / sc));


    const v = me ? toView(game, W, H, me.x, me.y - 165) : null;
    let tipX = v ? v.x : W * 0.5,
        tipY = v ? v.y : H * 0.46;

    if (s.out >= 0) tipY -= easeOut(s.out / CUE.out) * 14;
    let bx = tipX - bw / 2,
        by = tipY - tail - bh;

    const top = Math.max(16, (co.stackEnd || 0) + 12);
    if (by < top) by = top;
    if (co.trayAt && co.picks && co.picks.length) {
        const r0 = co.trayAt(0),
            rl = co.trayAt(co.picks.length - 1);
        const trayL = r0.x - 24,
            trayB = rl.y + rl.h + 12;
        if (bx + bw > trayL && by < trayB) by = trayB;
    }
    bx = Math.max(16, Math.min(W - 16 - bw, bx));
    co.cueBox = co.cueBox || {};
    co.cueBox.shoot = {
        x: bx,
        y: by,
        w: bw,
        h: bh,
        word,
        key
    };

    ctx.save();
    ctx.globalAlpha *= a;

    const cx = Math.max(bx + 12, Math.min(bx + bw - 12, tipX)),
        cy = by + bh + tail;
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.translate(-cx, -cy);
    const lw = Math.max(2, 1.5 / sc);
    ctx.fillStyle = CAP_FILL;
    roundRect(ctx, bx, by, bw, bh, Math.max(6, 5 / sc));
    ctx.fill();
    ctx.strokeStyle = `rgba(${CAP_EDGE},0.9)`;
    ctx.lineWidth = lw;
    ctx.stroke();

    if (by + bh < cy) {
        ctx.beginPath();
        ctx.moveTo(cx - tail * 0.8, by + bh - 1);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + tail * 0.8, by + bh - 1);
        ctx.closePath();
        ctx.fillStyle = `rgba(${CAP_EDGE},0.9)`;
        ctx.fill();
    }
    rtl(ctx, true);
    ctx.fillStyle = CAP_INK;
    ctx.font = font(floorWeight(game, 600), size);
    tracked(ctx, word, bx + bw / 2, by + size * 1.12, track);
    if (key) {
        ctx.fillStyle = `rgba(${CAP_EDGE},0.85)`;
        ctx.font = font(floorWeight(game, 400), ksize);
        tracked(ctx, key, bx + bw / 2, by + size * 1.12 + ksize * 1.45, ktrack);
    }
    rtl(ctx, false);
    ctx.restore();
}






export function drawTrayCue(game, ctx, co, time) {
    const c = co.trayCue;
    co.cueBox = co.cueBox || {};
    co.cueBox.tray = null;
    if (!c || !co.trayAt) return;
    const k = trayCueA(co, c.row);
    if (k <= 0.01) return;
    const r = co.trayAt(c.row);
    if (!r) return;
    const sc = cssScale(game);
    const px = floorPx(game, 18, 11);
    const track = 3;
    const label = t('YOUR CARDS');
    ctx.font = font(floorWeight(game, 400), px);
    const lw = widthOf(ctx, label, track);
    const arrow = Math.round(px * 1.6);
    const gap = Math.round(px * 0.5);
    const nudge = 3 * (0.5 + 0.5 * Math.sin(time * 6)) / Math.max(0.35, sc);
    const x1 = r.x - 14 + nudge;
    const ax0 = x1 - arrow;
    const tx = ax0 - gap;
    const base = r.y + r.h / 2 + px * 0.36;
    const mid = r.y + r.h / 2;
    co.cueBox.tray = {
        x: tx - lw,
        y: base - px * 0.8,
        w: x1 - (tx - lw),
        h: px * 1.1
    };

    ctx.save();
    ctx.globalAlpha *= k;
    ctx.fillStyle = `rgba(${EMBER},0.95)`;
    rtl(ctx, true);
    tracked(ctx, label, tx, base, track, 'right');
    rtl(ctx, false);
    ctx.strokeStyle = `rgba(${EMBER},0.95)`;
    ctx.lineWidth = Math.max(2, 1.6 / sc);
    ctx.lineCap = 'round';
    const hd = Math.max(6, px * 0.42);
    ctx.beginPath();
    ctx.moveTo(ax0, mid);
    ctx.lineTo(x1, mid);
    ctx.moveTo(x1 - hd, mid - hd * 0.8);
    ctx.lineTo(x1, mid);
    ctx.lineTo(x1 - hd, mid + hd * 0.8);
    ctx.stroke();
    ctx.restore();
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




























import {
    clickIdx,
    hoverMovedIdx,
    consumeClick
} from './pointer.js';
import {
    font,
    fitFont,
    drawItems,
    hint,
    surfacePk
} from './uitheme.js';
import {
    tracked
} from './cardpick.js';
import {
    hintFor
} from './hints.js';
import {
    exitMatch
} from './pausemenu.js';
import {
    track,
    trackOnce
} from '../analytics.js';
import {
    t
} from '../i18n.js';

export const SOLO_AFTER = 8;
const MOVED = 1.0;
const STILL = 0.15;

const S = {
    key: null,
    fightT: 0,
    moved: [0, 0],
    shown: false,
    never: false,
    open: false,
    sel: 0,
    t: 0,
};


export function localSoloOpen() {
    return S.open;
}

function isLocal(game) {
    const m = game && game.match;
    return !!(m && m.localMeta) && !game.online && !game.tutorial;
}






export function soloSide(moved, fightT) {
    if (!(fightT >= SOLO_AFTER)) return -1;
    const a = moved[0] || 0,
        b = moved[1] || 0;
    if (a >= MOVED && b < STILL) return 1;
    if (b >= MOVED && a < STILL) return 0;
    return -1;
}


export function updateLocalSolo(game) {
    if (!isLocal(game)) {
        S.open = false;
        S.key = null;
        return;
    }
    const m = game.match;
    if (S.key !== m.localMeta) {
        S.key = m.localMeta;
        S.fightT = 0;
        S.moved = [0, 0];
        S.shown = false;
        S.open = false;
    }
    const rdt = (game.time && game.time.realDt) || 0;
    if (S.open) {
        S.t += rdt;
        drive(game);
        return;
    }
    if (S.shown || S.never || game.state !== 'fighting') return;
    if (game.pauseMenu && game.pauseMenu.active) return;
    S.fightT += rdt;
    const P = (game.input && game.input.players) || [];
    for (let i = 0; i < 2; i++) {
        const s = P[i];
        if (s && (Math.abs(s.moveX || 0) > 0.3 || s.jumpHeld || s.jumpPressed)) S.moved[i] += rdt;
    }
    const idle = soloSide(S.moved, S.fightT);
    if (idle < 0) return;
    S.open = true;
    S.shown = true;
    S.sel = 0;
    S.t = 0;
    try {
        track('local_solo', {
            idle: idle + 1,
            t: Math.round(S.fightT)
        });
    } catch (e) {}


    if (idle === 0) {
        try {
            trackOnce('p2_solo', {
                t: Math.round(S.fightT)
            });
        } catch (e) {}
    }
}

function drive(game) {
    const P = (game.input && game.input.players) || [];
    const typed = (game.input && game.input.typedFrame) || [];
    let step = 0,
        confirm = false;
    for (let i = 0; i < 2; i++) {
        const s = P[i];
        if (!s) continue;
        if (s.leftPressed || s.rightPressed) step++;
        if (s.confirmPressed) confirm = true;
    }
    if (step % 2) S.sel = 1 - S.sel;
    const hov = hoverMovedIdx(game, 'solo');
    if (hov >= 0) S.sel = hov;
    const click = clickIdx(game, 'solo');
    if (click >= 0) {
        S.sel = click;
        confirm = true;
        consumeClick(game);
    }
    if (typed.includes('Backspace')) {
        S.sel = 1;
        confirm = true;
    }

    for (const s of P) {
        if (!s) continue;
        s.confirmPressed = false;
        s.leftPressed = false;
        s.rightPressed = false;
        s.pausePressed = false;
        s.jumpPressed = false;
        s.shootPressed = false;
        s.blockPressed = false;
    }
    if (confirm) choose(game, S.sel);
}

function choose(game, sel) {
    S.open = false;
    if (sel === 0) {
        try {
            track('local_solo_online');
        } catch (e) {}
        exitMatch(game);
        const net = game.net;
        if (net && typeof net.requestOnline === 'function') {
            try {
                net.requestOnline('quick');
            } catch (e) {}
        }
    } else {
        S.never = true;
        try {
            track('local_solo_keep');
        } catch (e) {}
    }
}


export function renderLocalSolo(game, ctx) {
    if (!S.open) return;
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const pk = surfacePk(game, ctx);
    ctx.save();
    ctx.setTransform(pk, 0, 0, pk, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(8,8,12,0.82)';
    ctx.fillRect(0, 0, W, H);

    const y0 = H * 0.36;
    ctx.fillStyle = '#eeeef4';
    ctx.font = font(200, 72);
    const title = t('ONE PLAYER?');
    fitFont(ctx, title, W - 120, 18);
    tracked(ctx, title, W / 2, y0, 18);

    ctx.fillStyle = 'rgba(214,214,224,0.86)';
    ctx.font = font(300, 24);
    const l1 = t('THIS MODE IS FOR TWO PEOPLE AT ONE COMPUTER');
    fitFont(ctx, l1, W - 120, 6);
    tracked(ctx, l1, W / 2, y0 + 74, 6);
    ctx.fillStyle = '#ffd166';
    ctx.font = font(300, 22);
    const l2 = t('ALONE? A QUICK MATCH FINDS YOU AN OPPONENT — A PLAYER, OR THE AI');
    fitFont(ctx, l2, W - 120, 5);
    tracked(ctx, l2, W / 2, y0 + 118, 5);

    drawItems(ctx, W, y0 + 214, [t('PLAY ONLINE'), t('KEEP PLAYING')], S.sel, S.t, 'solo');
    hint(ctx, W, y0 + 300, hintFor('choose'), S.t);
    ctx.restore();
}


export function _resetLocalSolo() {
    S.key = null;
    S.fightT = 0;
    S.moved = [0, 0];
    S.shown = false;
    S.never = false;
    S.open = false;
    S.sel = 0;
    S.t = 0;
}
export function _localSolo() {
    return S;
}
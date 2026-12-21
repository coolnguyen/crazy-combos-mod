/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















import {
    onCrazyGames
} from '../sdk.js';
import {
    isTouch
} from './device.js';
import {
    addHit,
    hoverIdx,
    clickIdx,
    consumeClick
} from './pointer.js';
import {
    font,
    fitLine,
    floorPx,
    frameOf
} from './uitheme.js';
import {
    tracked
} from './cardpick.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    t
} from '../i18n.js';
import {
    track
} from '../analytics.js';






export const CG_PANEL_EDGE = 'ne';

const SHOW_S = 7;
const IN_S = 0.28,
    OUT_S = 0.2;
const BOB_S = 0.5,
    BOBS = 3,
    BOB_PX = 6;
const HOVER_RESUME_S = 0.6;
const ACC = '77,227,220';
const GREEN = '#43d675';
const RED = '#ff9a9d';
const INK = '#e8e8f0';
const BG = 'rgba(14,14,20,0.96)';

const DIRS = {
    ne: {
        x: Math.SQRT1_2,
        y: -Math.SQRT1_2
    },
    e: {
        x: 1,
        y: 0
    },
    se: {
        x: Math.SQRT1_2,
        y: Math.SQRT1_2
    },
    s: {
        x: 0,
        y: 1
    },
};

const TIP = {
    on: false,
    t0: 0,
    used: 0,
    ok: true,
    src: '',
    out: 0,
    hoverAt: -10,
    lastTn: 0,
    game: null
};

const nowS = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function easeOutBack(k, s = 1.4) {
    const c = s + 1;
    const x = k - 1;
    return 1 + c * x * x * x + s * x * x;
}

let urlPanel = null;

function urlCgPanel() {
    if (urlPanel !== null) return urlPanel;
    urlPanel = false;
    try {
        urlPanel = new URLSearchParams(location.search).get('cgpanel') === '1';
    } catch (e) {
        urlPanel = false;
    }
    return urlPanel;
}


function fullScreen() {
    try {
        if (document.fullscreenElement || document.webkitFullscreenElement) return true;
        const sw = screen.width,
            sh = screen.height;
        return sw > 0 && innerWidth >= sw - 2 && innerHeight >= sh - 2;
    } catch (e) {
        return false;
    }
}

function localHost() {
    try {
        return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    } catch (e) {
        return false;
    }
}


export function cgPanelHere() {
    try {
        if (isTouch() || fullScreen()) return false;
    } catch (e) {}
    return onCrazyGames() || urlCgPanel();
}


function retell() {
    const net = TIP.game && TIP.game.net;
    try {
        if (net && typeof net.cgRoomRetell === 'function') net.cgRoomRetell();
    } catch (e) {}
}


function cgJoinable() {
    const net = TIP.game && TIP.game.net;
    try {
        return !!(net && typeof net.cgRoomState === 'function' && net.cgRoomState().isJoinable);
    } catch (e) {
        return false;
    }
}





export function linkCopied(ok, src = '') {
    const here = cgPanelHere();
    if (here) retell();


    if (here && (urlCgPanel() || cgJoinable())) {
        TIP.on = true;
        TIP.t0 = nowS();
        TIP.used = 0;
        TIP.ok = !!ok;
        TIP.src = src;
        TIP.out = 0;
        try {
            track('so_cg_tip', {
                src,
                ok: ok ? 1 : 0
            });
        } catch (e) {}
        return '';
    }
    if (!ok) return t("COULDN'T COPY THE LINK");
    if (localHost()) return t('LINK COPIED · PASTE IT IN THE OTHER TAB');
    if (onCrazyGames()) return t('LINK COPIED · PASTE IT TO A FRIEND');
    return t('INVITE LINK COPIED: SEND IT TO A FRIEND');
}


export function inviteTipShown() {
    return TIP.on;
}





export function updateInviteTip(game) {
    TIP.game = game;
    const tn = nowS();
    const dt = TIP.lastTn ? Math.min(1, Math.max(0, tn - TIP.lastTn)) : 0;
    TIP.lastTn = tn;
    if (TIP.out && tn - TIP.out > OUT_S) {
        TIP.on = false;
        TIP.out = 0;
    }
    if (!TIP.on || TIP.out) return false;
    if (hoverIdx(game, 'ftip') >= 0) TIP.hoverAt = tn;
    if (tn - TIP.hoverAt >= HOVER_RESUME_S && tn - TIP.t0 >= IN_S) TIP.used += dt;
    if (TIP.used >= SHOW_S) {
        TIP.out = tn;
        return false;
    }
    if (clickIdx(game, 'ftip') >= 0) {
        consumeClick(game);
        TIP.out = tn;
        return true;
    }
    return false;
}

function rrect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
}

function lineW(ctx, s, tr) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + tr * Math.max(0, g.length - 1);
}

const CJK = /[぀-ヿ㐀-鿿가-힯＀-￯]/;

const NO_START = /[ー・、。！？）」』ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ々…,.!?)\]]/;








function subLines(ctx, s, tw, px) {
    ctx.font = font(500, px);
    if (lineW(ctx, s, 1) <= tw) return [s];
    const cuts = [];
    const words = s.split(' ');
    if (words.length > 1) {
        for (let i = 1; i < words.length; i++) cuts.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
    } else {
        const g = glyphs(s);
        for (let i = 1; i < g.length; i++) {
            if ((CJK.test(g[i - 1]) || CJK.test(g[i])) && !NO_START.test(g[i])) cuts.push([g.slice(0, i).join(''), g.slice(i).join('')]);
        }
    }
    let best = null;
    for (const [a, b] of cuts) {
        const m = Math.max(lineW(ctx, a, 1), lineW(ctx, b, 1));
        if (!best || m < best.m) best = {
            a,
            b,
            m
        };
    }
    if (!best) return [s];
    if (best.m <= tw || words.length < 3) return [best.a, best.b];
    const out = [];
    let line = '';
    for (const word of words) {
        const next = line ? line + ' ' + word : word;
        if (line && lineW(ctx, next, 1) > tw) {
            out.push(line);
            line = word;
        } else line = next;
    }
    if (line) out.push(line);
    return out;
}


function drawArrow(ctx, cx, cy, d, len) {
    const hx = cx + d.x * len / 2,
        hy = cy + d.y * len / 2;
    const tx = cx - d.x * len / 2,
        ty = cy - d.y * len / 2;
    const px = -d.y,
        py = d.x;
    const hl = len * 0.42,
        hw = len * 0.3;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hx - d.x * hl * 0.5, hy - d.y * hl * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx - d.x * hl + px * hw, hy - d.y * hl + py * hw);
    ctx.lineTo(hx - d.x * hl - px * hw, hy - d.y * hl - py * hw);
    ctx.closePath();
    ctx.fill();
}


export function renderInviteTip(ctx, game) {
    if (!TIP.on) return;
    const tn = nowS();
    const W = (game && game.view && game.view.w) || 1920;
    const H = (game && game.view && game.view.h) || 1080;
    const sf = (game && game.safe) || {
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
    };
    const small = frameOf(game).w <= 1280;
    const mainPx = floorPx(game, 19, 11),
        subPx = floorPx(game, 14, 10);


    const grow = Math.max(mainPx / 19, subPx / 14);
    const lift = Math.max(0, (mainPx - 19) * 0.72 + (subPx - 14) * 1.25);
    const w = Math.min(Math.round((small ? 500 : 560) * Math.min(grow, 1.3)), W - 32);
    const h0 = (small ? 84 : 92) + Math.round(lift);
    const aw = 64;
    const tw = w - 22 - aw - 18;
    const subs = subLines(ctx, t('OR INVITE FROM YOUR CRAZYGAMES FRIENDS LIST'), tw, subPx);
    const h = h0 + (subs.length - 1) * (subPx + 4);
    const edge = DIRS[CG_PANEL_EDGE] ? CG_PANEL_EDGE : 'ne';
    const d = DIRS[edge];
    let x = W - 16 - (sf.right || 0) - w;
    let y = 16 + (sf.top || 0);
    if (edge === 'e') y = Math.round(H / 2 - h / 2);
    else if (edge === 'se') y = H - 16 - (sf.bottom || 0) - h;
    else if (edge === 's') {
        x = Math.round(W / 2 - w / 2);
        y = H - 16 - (sf.bottom || 0) - h;
    }

    const age = tn - TIP.t0;
    let k, alpha;
    if (TIP.out) {
        const o = clamp01((tn - TIP.out) / OUT_S);
        k = 1 - o * o * o;
        alpha = 1 - o;
    } else {
        k = easeOutBack(clamp01(age / IN_S));
        alpha = clamp01(age / 0.12);
    }
    if (alpha <= 0.01) return;
    if (edge === 's') y += (1 - k) * 24;
    else x += (1 - k) * 32;
    x = Math.round(x);
    y = Math.round(y);
    const live = !TIP.out;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 8;
    rrect(ctx, x, y, w, h, 22);
    ctx.fillStyle = BG;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = `rgba(${ACC},0.6)`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    if (live) addHit('ftip', 0, x, y, w, h);

    const acx = x + w - aw / 2 - 8,
        acy = y + h / 2;
    const ba = age - IN_S;
    const bob = ba > 0 && ba < BOBS * BOB_S ? Math.abs(Math.sin(Math.PI * ba / BOB_S)) * BOB_PX : 0;
    ctx.beginPath();
    ctx.arc(acx, acy, 24, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${ACC},0.12)`;
    ctx.fill();
    ctx.strokeStyle = `rgb(${ACC})`;
    ctx.fillStyle = `rgb(${ACC})`;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    drawArrow(ctx, acx + d.x * bob, acy + d.y * bob, d, 26);




    const tx = x + 22,
        ty = Math.round(y + h0 / 2 - Math.max(0, (subPx - 14) * 1.25 - (mainPx - 19) * 0.72) / 2);
    ctx.fillStyle = TIP.ok ? GREEN : RED;
    const main = TIP.ok ? '✓ ' + t('LINK COPIED') : t("COULDN'T COPY THE LINK");
    tracked(ctx, fitLine(ctx, game, main, tw, 1.5, mainPx, 700, 9), tx, ty - 4, 1.5, 'left');
    ctx.fillStyle = INK;
    subs.forEach((s, i) => {
        tracked(ctx, fitLine(ctx, game, s, tw, 1, subPx, 500, 9), tx, ty + subPx + 6 + i * (subPx + 4), 1, 'left');
    });

    if (live) {
        const held = tn - TIP.hoverAt < HOVER_RESUME_S;
        ctx.fillStyle = `rgba(${ACC},${held ? 0.9 : 0.55})`;
        ctx.fillRect(x + 22, y + h - 4, (w - 44) * clamp01(1 - TIP.used / SHOW_S), 2);
    }
    ctx.restore();
}


export function _resetInviteTip() {
    TIP.on = false;
    TIP.t0 = 0;
    TIP.used = 0;
    TIP.ok = true;
    TIP.src = '';
    TIP.out = 0;
    TIP.hoverAt = -10;
    TIP.lastTn = 0;
    urlPanel = null;
}

export function _tip() {
    return {
        on: TIP.on,
        ok: TIP.ok,
        src: TIP.src,
        used: TIP.used,
        out: !!TIP.out
    };
}

export function _ageTip(s) {
    TIP.t0 -= s;
    if (TIP.out) TIP.out -= s;
    TIP.hoverAt -= s;
    TIP.used += Math.max(0, s - IN_S);
}
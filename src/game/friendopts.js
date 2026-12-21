/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















import {
    social,
    setOption,
    forgetMe
} from '../social.js';
import {
    font,
    fitLine
} from './uitheme.js';
import {
    tracked
} from './cardpick.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    t,
    isCJK
} from '../i18n.js';
import {
    track
} from '../analytics.js';
import {
    onlineAlerts,
    setOnlineAlerts
} from './friendnotice.js';
import {
    pressSfx
} from './friendfx.js';

const ACC = '77,227,220';
const RED_RGB = '255,90,95';
const INK = '#e8e8f0';
const DIM = 'rgba(200,200,210,0.62)';

const SLIDE_S = 0.16;
const HOLD_S = 1.5;
const DRAIN_S = 0.25;


export const optHooks = {
    forgotten: null
};

const SW = new Map();
const HOLD = {
    k: 0,
    key: '',
    done: false
};

const nowS = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (k) => 1 - (1 - k) ** 3;

function textW(ctx, s, tr = 0) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + tr * Math.max(0, g.length - 1);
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


export function optRows() {
    return [{
            key: 'off',
            label: t('APPEAR OFFLINE'),
            sub: t('FRIENDS SEE YOU AS OFFLINE'),
            on: !!social.opt.off
        },
        {
            key: 'nofr',
            label: t('FRIEND REQUESTS'),
            sub: t('LET PLAYERS SEND YOU REQUESTS'),
            on: !social.opt.nofr
        },
        {
            key: 'alerts',
            label: t('ONLINE ALERTS'),
            sub: t('A CARD WHEN A FRIEND COMES ONLINE'),
            on: onlineAlerts()
        },
        {
            key: 'forget',
            label: t('FORGET MY FRIENDS DATA'),
            sub: t("REMOVES YOUR FRIENDS, PARTY AND REQUESTS · CAN'T BE UNDONE"),
            hold: true
        },
    ];
}


export function toggleOpt(key, src = '') {
    if (key === 'off') setOption('off', !social.opt.off);
    else if (key === 'nofr') setOption('nofr', !social.opt.nofr);
    else if (key === 'alerts') setOnlineAlerts(!onlineAlerts());
    else return;
    pressSfx('cardHover', {
        gain: 0.8
    });
    try {
        track('set', {
            k: 'friends',
            v: key,
            src
        });
    } catch (e) {}
}






export function holdForget(holding, dt) {
    if (holding && !HOLD.done) {
        HOLD.k = Math.min(1, HOLD.k + dt / HOLD_S);
        if (HOLD.k >= 1) {
            HOLD.done = true;
            forgetFriends();
            return true;
        }
    } else if (!holding) {
        HOLD.done = false;
        HOLD.k = Math.max(0, HOLD.k - dt / DRAIN_S);
    }
    return false;
}


export function forgetHeld() {
    return HOLD.k;
}


export function forgetFriends() {
    try {
        track('set', {
            k: 'friends',
            v: 'forget'
        });
    } catch (e) {}
    pressSfx('partyLeave', {});
    forgetMe();
    if (optHooks.forgotten) {
        try {
            optHooks.forgotten();
        } catch (e) {}
    }
}


export function drawSwitch(ctx, key, on, x, y, w, h, hot = false) {
    const tn = nowS();
    const tgt = on ? 1 : 0;
    let s = SW.get(key);
    if (!s) {
        s = {
            v: tgt,
            from: tgt,
            to: tgt,
            at: 0
        };
        SW.set(key, s);
    }
    if (s.to !== tgt) {
        s.from = s.v;
        s.to = tgt;
        s.at = tn;
    }
    s.v = s.from + (s.to - s.from) * easeOut(clamp01((tn - s.at) / SLIDE_S));
    const k = s.v;
    ctx.save();
    rrect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = `rgba(${ACC},${(0.85 * k).toFixed(3)})`;
    ctx.fill();
    ctx.strokeStyle = k > 0.5 ? `rgba(${ACC},1)` : hot ? 'rgba(232,232,240,0.7)' : 'rgba(200,200,210,0.42)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    const r = h / 2 - 3;
    const kx = x + 3 + r + (w - 6 - 2 * r) * k;
    ctx.beginPath();
    ctx.arc(kx, y + h / 2, r, 0, Math.PI * 2);
    ctx.fillStyle = k > 0.5 ? '#0e1116' : 'rgba(220,220,228,0.9)';
    ctx.fill();
    ctx.restore();
}









function optText(px, subPx) {
    const cjk = isCJK();
    const top = (cjk ? 0.88 : 0.74) * px;
    const gap = Math.max(subPx + 7, Math.round(0.3 * px + (cjk ? 1.2 : 1.05) * subPx));
    return {
        top,
        gap,
        block: top + gap
    };
}






export function optRowH(px, subPx, min) {
    const T = optText(px, subPx);
    return Math.max(min, Math.ceil(T.block + 0.9 * px + (isCJK() ? 0.12 * subPx : 0)));
}







export function drawOptRow(ctx, game, row, x, y, w, h, o = {}) {
    const px = o.px || 16,
        subPx = o.subPx || 12;
    const swH = Math.max(o.swH || 26, Math.round(subPx * 1.35));
    const swW = Math.max(o.swW || 46, Math.round(swH * 1.77));
    const pad = o.pad == null ? 14 : o.pad;
    const T = optText(px, subPx);
    const ly = y + h / 2 + 0.58 - T.block / 2 + T.top;
    ctx.save();
    if (row.hold) {

        const k = forgetHeld();
        rrect(ctx, x, y + 2, w, h - 4, 12);
        ctx.fillStyle = `rgba(${RED_RGB},${o.hot || o.focus ? 0.1 : 0.04})`;
        ctx.fill();
        if (k > 0) {
            ctx.save();
            rrect(ctx, x, y + 2, w, h - 4, 12);
            ctx.clip();
            ctx.fillStyle = `rgba(${RED_RGB},0.42)`;
            ctx.fillRect(x, y + 2, w * k, h - 4);
            ctx.restore();
        }
        ctx.strokeStyle = `rgba(${RED_RGB},${o.focus || o.hot ? 0.85 : 0.45})`;
        ctx.lineWidth = o.focus ? 2 : 1;
        rrect(ctx, x, y + 2, w, h - 4, 12);
        ctx.stroke();
    } else if (o.focus || o.hot) {
        rrect(ctx, x, y + 2, w, h - 4, 12);
        ctx.fillStyle = 'rgba(232,232,240,0.06)';
        ctx.fill();
        if (o.focus) {
            ctx.strokeStyle = `rgba(${ACC},0.7)`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }
    const tx = x + pad;

    ctx.font = font(700, subPx);
    const holdW = row.hold ? Math.max(swW, Math.ceil(textW(ctx, t('HOLD'), 1.5) + 22)) : 0;
    const room = w - 2 * pad - (row.hold ? holdW : swW) - 14;
    ctx.fillStyle = row.hold ? (o.focus || o.hot ? '#ffd6d7' : '#ff9a9d') : INK;
    ctx.font = font(600, px);
    const label = row.hold && forgetHeld() > 0 ? t('KEEP HOLDING…') : row.label;
    tracked(ctx, fitLine(ctx, game, label, room, 2, px, 600, 9), tx, ly, 2, 'left');
    ctx.fillStyle = row.hold ? 'rgba(255,154,157,0.7)' : DIM;
    ctx.font = font(400, subPx);


    let sub = fitLine(ctx, game, row.sub, room, 1, subPx, 400, 9);
    if (sub !== row.sub && row.sub.includes(' · ')) sub = fitLine(ctx, game, row.sub.split(' · ').pop(), room, 1, subPx, 400, 9);
    tracked(ctx, sub, tx, ly + T.gap, 1, 'left');
    if (!row.hold) drawSwitch(ctx, row.key, row.on, x + w - pad - swW, y + (h - swH) / 2, swW, swH, o.hot);
    else {
        const hx = x + w - pad - holdW,
            hy = y + (h - swH) / 2;
        rrect(ctx, hx, hy, holdW, swH, swH / 2);
        ctx.strokeStyle = `rgba(${RED_RGB},${o.focus || o.hot ? 0.95 : 0.6})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = o.focus || o.hot ? '#ffd6d7' : '#ff9a9d';
        ctx.font = font(700, subPx);
        tracked(ctx, t('HOLD'), hx + holdW / 2, hy + swH / 2 + subPx * 0.36, 1.5, 'center');
    }
    ctx.restore();
}


export function _resetOpts() {
    SW.clear();
    HOLD.k = 0;
    HOLD.done = false;
}

export function _hold() {
    return {
        k: HOLD.k,
        done: HOLD.done
    };
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















import {
    getCp,
    addCp,
    takeCp,
    godMode,
    loadProgress,
    saveProgress
} from './progression.js';
import {
    payout,
    registerPayoutKind
} from './payout.js';
import {
    track
} from '../analytics.js';
import {
    t
} from '../i18n.js';

export const CP = '#7dffd8';
export const CP_RGB = '125,255,216';
const RIM = '#1f8f78';
const DEEP = '#0b3f36';





export const STARTER_CP = 120;


export function cpBalance() {
    return getCp();
}


export function canAffordCp(n) {
    return godMode() || getCp() >= Math.floor(Number(n) || 0);
}










export function grantCp(n, from = '', fly = {}, meta = null) {
    const v = Math.max(0, Math.floor(Number(n) || 0));
    if (!v) return getCp();
    const bal = addCp(v);
    try {
        const ev = {
            n: v,
            from: String(from || ''),
            bal
        };
        if (meta && typeof meta === 'object') {
            for (const k of Object.keys(meta))
                if (!(k in ev)) ev[k] = meta[k];
        }
        track('cp_earn', ev);
    } catch (e) {}
    if (fly) {
        try {
            payout(Object.assign({
                cp: v,
                from: String(from || '')
            }, fly));
        } catch (e) {}
    }
    return bal;
}


export function spendCp(n, what = '') {
    const v = Math.max(0, Math.floor(Number(n) || 0));
    if (!takeCp(v)) return false;
    try {
        track('cp_spend', {
            n: v,
            what: String(what || ''),
            bal: getCp()
        });
    } catch (e) {}
    return true;
}







export function cpStarter(fly = {}) {
    const p = loadProgress();
    if (p.cpStart) return 0;
    p.cpStart = 1;
    saveProgress();
    grantCp(STARTER_CP, 'starter', fly);
    return STARTER_CP;
}





export function drawCp(ctx, x, y, r, alpha = 1) {
    if (!(r > 0)) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = RIM;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
    ctx.fillStyle = CP;
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const rr = (i % 2 ? 0.26 : 0.6) * r;
        const px = x + Math.cos(a) * rr,
            py = y + Math.sin(a) * rr;
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = DEEP;
    ctx.fill();
    ctx.restore();
}



registerPayoutKind('cp', {
    get: cpBalance,
    icon: (ctx, x, y, r) => drawCp(ctx, x, y, r),
    add: (n) => addCp(n),
    label: () => t('STARS'),
});
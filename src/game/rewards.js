/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





























import {
    tracked
} from './cardpick.js';
import {
    font,
    floorPx,
    cssScale,
    frameOf
} from './uitheme.js';
import {
    clamp
} from '../shared.js';
import {
    getProgress,
    levelFromXp,
    tierOf,
    tierProgress,
    levelStyle,
    TIERS,
    XP_SHOW_UP,
    XP_WIN,
    XP_PER_ROUND,
    LOCAL_XP_MUL,
    PLACEMENT_GAMES,
    PLACEMENT_MULT,
} from './progression.js';
import {
    shopGoal
} from './cosmetics.js';
import {
    packGoal,
    packsUnlockedBetween
} from './cardshop.js';
import {
    dailyList
} from './dailies.js';
import {
    gradient
} from '../render/gradcache.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    t,
    upper,
    isCJK
} from '../i18n.js';
import {
    SOUL,
    drawSoul
} from '../render/soul.js';
import {
    adDoubleOn,
    adDoubleState,
    adDoubleNote
} from './addouble.js';
import {
    payout,
    payWallet
} from './payout.js';
import {
    adBlockText
} from './adrules.js';
import {
    adsOn
} from '../ads/ads.js';



const BRIGHT = '#e8e8f0';
const INK = '#c8c8cd';
const DIM = 'rgba(200,200,210,0.74)';
const FAINT = 'rgba(200,200,210,0.5)';
const GOOD = '#63d98a';
const BAD = '#e2564a';
const COIN = '#f2c443';
const GAIN = '#ffd166';
const MULT = '#ff9de2';
const PANEL = 'rgba(16,16,23,0.82)';
const EDGE = 'rgba(200,200,210,0.16)';







let RS = 1;

function rf(base, css = 9) {
    return Math.max(base, Math.ceil((css + (isCJK() ? 1 : 0)) / RS));
}
const rw = (weight) => (RS < 0.6 && weight < 400 ? 400 : weight);

const ease3 = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);

function easeBack(x) {
    const k = clamp(x, 0, 1),
        c1 = 1.9,
        c3 = c1 + 1;
    return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
}

const punch = (d, len) => (d >= 0 && d < len ? Math.pow(1 - d / len, 2) : 0);


export function fmtInt(n) {
    const s = String(Math.round(Math.abs(Number(n) || 0)));
    return (n < 0 ? '-' : '') + s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function sfx(game, name, opts) {
    try {
        if (game && game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}



export function rrect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
}


function panel(ctx, x, y, w, h, flash, flashColour) {
    ctx.fillStyle = PANEL;
    rrect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = EDGE;
    ctx.stroke();
    if (flash > 0) {
        const a = ctx.globalAlpha;
        ctx.globalAlpha = a * flash;
        ctx.strokeStyle = flashColour || GAIN;
        ctx.lineWidth = 2;
        rrect(ctx, x, y, w, h, 14);
        ctx.stroke();
        ctx.globalAlpha = a;
    }
}



function label(ctx, text, x, y, align = 'left', colour = DIM, maxW = 0) {
    ctx.fillStyle = colour;
    let sp = 6;
    if (maxW > 0) sp = fitTight(ctx, text, maxW, 6, 400, rf(15));
    else ctx.font = font(400, rf(15));
    tracked(ctx, text, x, y, sp, align);
    return sp;
}


function textW(ctx, text, spacing) {


    let w = 0;
    for (const ch of glyphs(text)) w += charW(ctx, ch) + spacing;
    return Math.max(0, w - spacing);
}






export function fitFont(ctx, text, maxW, spacing, weight, size, min = 9) {
    let s = size;
    ctx.font = font(weight, s);
    while (s > min && textW(ctx, text, spacing) > maxW) ctx.font = font(weight, --s);
    return s;
}





function fitTight(ctx, text, maxW, spacing, weight, size, minCss = 9) {
    ctx.font = font(weight, size);
    const n = glyphs(text).length;
    const room = n > 1 ? (maxW - textW(ctx, text, 0)) / (n - 1) - 0.01 : spacing;
    const sp = Math.max(1, Math.min(spacing, room));
    fitFont(ctx, text, maxW, sp, weight, size, Math.min(size, rf(0, minCss)));
    return sp;
}


function clipTo(ctx, text, maxW, sp) {
    if (textW(ctx, text, sp) <= maxW) return text;
    const s = Array.from(String(text));
    while (s.length > 1 && textW(ctx, s.join('') + '…', sp) > maxW) s.pop();
    return s.join('') + '…';
}



const NO_START = 'ーッァィゥェォャュョヮヵヶっぁぃぅぇぉゃゅょゎ、。，．！？）」』】〕・：；';






export function split2(text) {
    const s = String(text);
    let best = -1;
    for (let i = 1; i < s.length - 1; i++) {
        if (s[i] === ' ' && (best < 0 || Math.abs(i - s.length / 2) < Math.abs(best - s.length / 2))) best = i;
    }
    if (best > 0) return [s.slice(0, best).trim(), s.slice(best + 1).trim()];
    if (!/[぀-ヿ㐀-鿿]/.test(s)) return null;
    const a = Array.from(s);
    let cut = -1;
    for (let i = 1; i < a.length; i++) {
        if (!NO_START.includes(a[i]) && (cut < 0 || Math.abs(i - a.length / 2) < Math.abs(cut - a.length / 2))) cut = i;
    }
    return cut > 0 ? [a.slice(0, cut).join(''), a.slice(cut).join('')] : null;
}


const lineText = (l) => t(l.key || l.label, l.vars);


export function coinIcon(ctx, x, y, r, t) {
    ctx.fillStyle = '#b8862a';
    ctx.beginPath();
    ctx.arc(x, y + r * 0.12, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COIN;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,20,0.55)';
    ctx.lineWidth = Math.max(1, r * 0.14);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    const g = ((t || 0) * 0.6) % 1;
    if (g < 0.25) {
        ctx.strokeStyle = `rgba(255,255,255,${0.8 * Math.sin((g / 0.25) * Math.PI)})`;
        ctx.lineWidth = Math.max(1, r * 0.18);
        ctx.beginPath();
        ctx.moveTo(x - r * 0.35, y - r * 0.55);
        ctx.lineTo(x - r * 0.05, y - r * 0.2);
        ctx.stroke();
    }
}

function glow(ctx, x, y, r, colour, a) {
    if (!(a > 0)) return;
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * clamp(a, 0, 1);
    ctx.fillStyle = gradient(ctx, `glow|${x}|${y}|${r}|${colour}`, (c) => {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, colour);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        return g;
    });
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = prev;
}






export function fatBar(ctx, x, y, w, h, o) {
    const b = clamp(o.base == null ? o.now : o.base, 0, 1);
    const n = clamp(o.now, 0, 1);
    const lo = Math.min(b, n),
        hi = Math.max(b, n);
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    rrect(ctx, x, y, w, h, h / 2);
    ctx.fill();
    ctx.clip();
    if (lo > 0) {
        ctx.fillStyle = o.fill || 'rgba(232,232,240,0.9)';
        ctx.fillRect(x, y, w * lo, h);
    }
    if (hi > lo) {
        ctx.fillStyle = n >= b ? (o.gain || GAIN) : (o.ghost || 'rgba(226,86,74,0.45)');
        ctx.fillRect(x + w * lo, y, w * (hi - lo), h);
    }

    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(x, y, w * n, Math.max(1, h * 0.3));

    if (o.t != null && n > 0.02) {
        const p = ((o.t * 0.35) % 1.6) - 0.3;
        const sx = x + p * w;
        const sg = ctx.createLinearGradient(sx - 40, 0, sx + 40, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.5, 'rgba(255,255,255,0.22)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(Math.max(x, sx - 40), y, Math.max(0, Math.min(x + w * n, sx + 40) - Math.max(x, sx - 40)), h);
    }

    ctx.fillStyle = 'rgba(7,7,11,0.45)';
    for (let q = 1; q < 4; q++) ctx.fillRect(Math.round(x + (w * q) / 4) - 1, y, 2, h);
    ctx.restore();

    if (n > 0.005 && n < 0.999) {
        const ex = x + w * n;
        glow(ctx, ex, y + h / 2, h * 2.2, o.edgeGlow || 'rgba(255,233,168,0.9)', o.moving ? 0.9 : 0.35);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex - 1.5, y - 3, 3, h + 6);
    }
}

function hexPath(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3;
        const px = x + Math.cos(a) * r,
            py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
}





export function levelBadge(ctx, x, y, r, level, lit = 0) {
    const st = levelStyle(level);
    glow(ctx, x, y, r * 2.1, st.colour, 0.22 + 0.6 * lit);
    ctx.fillStyle = gradient(ctx, `badge|${y}|${r}`, (c) => {
        const g = c.createLinearGradient(0, y - r, 0, y + r);
        g.addColorStop(0, 'rgba(46,46,60,0.98)');
        g.addColorStop(1, 'rgba(14,14,20,0.98)');
        return g;
    });
    hexPath(ctx, x, y, r);
    ctx.fill();
    ctx.strokeStyle = st.colour;
    ctx.lineWidth = Math.max(2, r * 0.075);
    ctx.stroke();
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * 0.35;
    ctx.lineWidth = 1;
    hexPath(ctx, x, y, r * 0.82);
    ctx.stroke();
    ctx.globalAlpha = a;
    if (lit > 0) {
        ctx.globalAlpha = a * lit * 0.5;
        ctx.fillStyle = st.colour;
        hexPath(ctx, x, y, r);
        ctx.fill();
        ctx.globalAlpha = a;
    }
    ctx.fillStyle = BRIGHT;
    const s = String(level);
    ctx.font = font(300, Math.round(r * (s.length > 2 ? 0.62 : 0.8)));
    ctx.textAlign = 'center';
    ctx.fillText(s, x, y + r * (s.length > 2 ? 0.22 : 0.28));
    ctx.textAlign = 'left';
}





export function rankGem(ctx, x, y, r, tier, t, lit = 0, dim = 0) {
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * (1 - 0.6 * dim);
    glow(ctx, x, y, r * 2.2, tier.colour, 0.28 + 0.6 * lit);
    const top = y - r * 0.78,
        gird = y - r * 0.2,
        bot = y + r;
    const tw = r * 0.5,
        gw = r * 0.92;
    const shape = () => {
        ctx.beginPath();
        ctx.moveTo(x - tw, top);
        ctx.lineTo(x + tw, top);
        ctx.lineTo(x + gw, gird);
        ctx.lineTo(x, bot);
        ctx.lineTo(x - gw, gird);
        ctx.closePath();
    };
    shape();
    ctx.fillStyle = tier.colour;
    ctx.fill();
    ctx.fillStyle = gradient(ctx, `gem|${top}|${bot}`, (c) => {
        const g = c.createLinearGradient(0, top, 0, bot);
        g.addColorStop(0, 'rgba(255,255,255,0.55)');
        g.addColorStop(0.4, 'rgba(255,255,255,0.05)');
        g.addColorStop(1, 'rgba(0,0,0,0.42)');
        return g;
    });
    shape();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.38)';
    ctx.lineWidth = Math.max(1, r * 0.04);
    ctx.beginPath();
    ctx.moveTo(x - gw, gird);
    ctx.lineTo(x + gw, gird);
    ctx.moveTo(x - tw, top);
    ctx.lineTo(x - tw * 0.4, gird);
    ctx.lineTo(x, bot);
    ctx.moveTo(x + tw, top);
    ctx.lineTo(x + tw * 0.4, gird);
    ctx.lineTo(x, bot);
    ctx.moveTo(x - tw * 0.4, gird);
    ctx.lineTo(x, top);
    ctx.lineTo(x + tw * 0.4, gird);
    ctx.stroke();
    shape();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.stroke();
    if (lit > 0) {
        ctx.globalAlpha = a0 * lit * 0.55;
        ctx.fillStyle = '#ffffff';
        shape();
        ctx.fill();
        ctx.globalAlpha = a0 * (1 - 0.6 * dim);
    }

    const gp = ((t || 0) * 0.45) % 1;
    if (gp < 0.2 && dim < 1) {
        const k = Math.sin((gp / 0.2) * Math.PI);
        const sx = x - tw * 0.55,
            sy = top + r * 0.25,
            s = r * 0.32 * k;
        ctx.fillStyle = `rgba(255,255,255,${0.9 * k})`;
        ctx.beginPath();
        ctx.moveTo(sx, sy - s);
        ctx.lineTo(sx + s * 0.22, sy);
        ctx.lineTo(sx, sy + s);
        ctx.lineTo(sx - s * 0.22, sy);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(sx - s, sy);
        ctx.lineTo(sx, sy + s * 0.22);
        ctx.lineTo(sx + s, sy);
        ctx.lineTo(sx, sy - s * 0.22);
        ctx.closePath();
        ctx.fill();
    }
    ctx.globalAlpha = a0;
}


function tierPips(ctx, cx, y, tier, s = 6) {
    const idx = TIERS.indexOf(tier);
    const step = s * 2.6;
    let x = cx - ((TIERS.length - 1) * step) / 2;
    for (let i = 0; i < TIERS.length; i++, x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y - s);
        ctx.lineTo(x + s * 0.8, y);
        ctx.lineTo(x, y + s);
        ctx.lineTo(x - s * 0.8, y);
        ctx.closePath();
        if (i <= idx) {
            ctx.fillStyle = TIERS[i].colour;
            ctx.fill();
        } else {
            ctx.strokeStyle = 'rgba(200,200,210,0.3)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }
}


function ribbon(ctx, cx, y, text, colour, d) {
    if (d < 0 || d > 2.2) return;
    const inK = easeBack(d / 0.3);
    const out = clamp((2.2 - d) / 0.4, 0, 1);
    ctx.save();
    ctx.globalAlpha *= clamp(d / 0.1, 0, 1) * out;
    ctx.font = font(500, 22);
    const tw = textW(ctx, text, 6);
    const w = tw + 56,
        h = 40;
    ctx.translate(cx, y);
    ctx.scale(inK, inK);
    glow(ctx, 0, 0, w * 0.7, colour, 0.35);
    ctx.fillStyle = colour;
    rrect(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = '#16161e';
    tracked(ctx, text, 0, 8, 6);
    ctx.restore();
}


function burst(ctx, x, y, r, colour, d, seed) {
    if (d < 0 || d > 0.9) return;
    const k = d / 0.9;
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * (1 - k);
    ctx.strokeStyle = colour;
    ctx.lineWidth = 3 * (1 - k) + 1;
    ctx.beginPath();
    ctx.arc(x, y, r * (1 + 1.3 * ease3(k)), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = colour;
    for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + seed * 1.7;
        const sp = r * (1.2 + 0.9 * (((i * 7 + seed * 3) % 5) / 5));
        const dist = r * 0.9 + sp * ease3(k);
        const s = 3.2 * (1 - k) + 0.6;
        ctx.fillRect(x + Math.cos(ang) * dist - s / 2, y + Math.sin(ang) * dist - s / 2, s, s);
    }
    ctx.globalAlpha = a0;
}



export const REVEAL = {
    xp0: 0.55,
    chip: 0.3,
    chipFill: 0.34,
    rankLag: 0.15,
    rankDur: 1.0,
    coinLag: 0.4,
    coinRow: 0.15,
    walletDur: 0.7,
    tail: 0.2,
};










export const END_HOLD = 5.5;


function holdFor(game) {
    if (game && game.tutMatch) return 0;
    try {
        return adsOn() ? END_HOLD : 0;
    } catch (e) {
        return 0;
    }
}


export function revealPlan(a) {
    const n = a.lines.length;
    const k = a.coinLines.length;
    const xpEnd = REVEAL.xp0 + Math.max(0, n - 1) * REVEAL.chip + REVEAL.chipFill;
    const rank0 = xpEnd + REVEAL.rankLag;
    const rankEnd = rank0 + (a.rated ? REVEAL.rankDur : 0.3);
    const coin0 = xpEnd + REVEAL.coinLag;



    let row = REVEAL.coinRow,
        rowEase = 0.2,
        walletDur = REVEAL.walletDur;
    const avail = (a.hold > 0 ? a.hold : 0) - REVEAL.tail - coin0;
    if (avail > k * row + walletDur) {
        if (k > 0) {
            row = Math.min(0.8, (avail * 0.5) / k);
            rowEase = Math.max(0.2, row * 1.1);
        }
        walletDur = avail - k * row;
    }
    const wallet0 = coin0 + k * row;
    const coinEnd = wallet0 + walletDur;
    return {
        xpEnd,
        rank0,
        rankEnd,
        coin0,
        wallet0,
        coinEnd,
        row,
        rowEase,
        walletDur,
        done: Math.max(rankEnd, coinEnd) + REVEAL.tail,
    };
}

const lineAt = (i) => REVEAL.xp0 + i * REVEAL.chip;


export function xpShownAt(a, t) {
    let x = a.xpBefore;
    for (let i = 0; i < a.lines.length; i++) x += a.lines[i].xp * ease3((t - lineAt(i)) / REVEAL.chipFill);
    return x;
}


export function coinsShownAt(a, t, plan) {
    let c = 0;
    for (let i = 0; i < a.coinLines.length; i++) {
        c += a.coinLines[i].coins * ease3((t - (plan.coin0 + i * plan.row)) / plan.rowEase);
    }
    return c;
}






export function walletShownAt(a, t, plan) {
    const u = (t - plan.wallet0) / plan.walletDur;
    const k = plan.walletDur > 1 ? clamp(u, 0, 1) : ease3(u);
    return a.coinsBefore + (a.coinsAfter - a.coinsBefore) * k;
}


export function awardRevealing(award) {
    return !!(award && award.a && (award.t || 0) < revealPlan(award.a).done);
}






export function skipReveal(award, game) {
    if (!award || !award.a) return;
    const plan = revealPlan(award.a);
    if (award.t >= plan.done) return;
    const a = award.a;

    if (a.hold > 0) return;
    const lv0 = levelFromXp(a.xpBefore).level,
        lv1 = levelFromXp(a.xpAfter).level;
    const f = award.fired || (award.fired = {});
    for (let i = 0; i < 16; i++) {
        f['x' + i] = 1;
        f['c' + i] = 1;
    }
    f.rank = 1;
    f.wallet = 1;
    f.promo = 1;
    award.t = plan.done;
    if (lv1 > lv0 && (award.lastLv || lv0) < lv1) {
        award.lastLv = lv1;
        award.lvT = plan.done;
        sfx(game, 'levelUp', {});
    }
    if (a.rated && tierOf(a.eloAfter) !== tierOf(a.eloBefore) && award.promoT == null) {
        award.promoT = plan.done;
        if (a.eloAfter > a.eloBefore && !(lv1 > lv0)) sfx(game, 'levelUp', {
            rate: 0.89
        });
    }
}


function winXp(online) {
    return Math.round((XP_SHOW_UP + XP_WIN + 5 * XP_PER_ROUND) * (online ? 1 : LOCAL_XP_MUL));
}


let lastGain = null;







export function initAward(award, game) {
    const a = award && award.a;
    if (!a || award.init) return;
    award.init = true;
    award.fired = award.fired || {};


    award.revealing = () => awardRevealing(award);
    award.skip = (g) => skipReveal(award, g);


    const pg = packGoal(a.coinsAfter);
    award.goal = pg ? Object.assign({
        pack: true
    }, pg) : shopGoal(a.coinsAfter);
    if (award.lastLv == null) award.lastLv = levelFromXp(a.xpBefore).level;
    let peak = a.eloAfter;
    try {
        peak = getProgress().peak;
    } catch (e) {}
    award.peak = peak;
    lastGain = {
        xpBefore: a.xpBefore,
        xpAfter: a.xpAfter,
        shown: false
    };


    payout({
        coins: a.coinsGained,
        souls: a.soulsGained,
        from: 'match',
        menu: true
    });
    try {
        if (game && game.audio && game.audio.prewarm) game.audio.prewarm(['levelUp', 'coin', 'cardSelect']);
    } catch (e) {}
}





let toView = null;
const vx = (n) => (toView ? toView.x + n * toView.k : n);
const vy = (n) => (toView ? toView.y + n * toView.k : n);
const vk = (n) => (toView ? n * toView.k : n);






export function drawRewards(ctx, box, award, game) {
    const a = award.a;
    if (!a) return box.y;
    toView = box.view || null;
    RS = (toView ? toView.k : 1) * cssScale(game);
    const rdt = (game && game.time && game.time.realDt) || 0;
    if (a.hold == null) a.hold = holdFor(game);
    initAward(award, game);
    award.t = (award.t || 0) + rdt;
    const at = award.t;
    const plan = revealPlan(a);

    const {
        x,
        w
    } = box;
    const gap = 20;
    const xpH = 200,
        lowH = 244;
    const half = (w - gap) / 2;
    drawXpCard(ctx, x, box.y, w, xpH, award, game, at, plan);
    const y2 = box.y + xpH + gap;
    drawRankCard(ctx, x, y2, half, lowH, award, game, at, plan);
    drawCoinCard(ctx, x + half + gap, y2, half, lowH, award, game, at, plan);
    return y2 + lowH;
}

function cardIn(ctx, at, delay) {
    const k = ease3((at - delay) / 0.35);
    ctx.globalAlpha *= k;
    ctx.translate(0, (1 - k) * 22);
}

function drawXpCard(ctx, x, y, w, h, award, game, at, plan) {
    const a = award.a;
    const online = !!(award.s && award.s.online);
    ctx.save();
    cardIn(ctx, at, 0.02);

    const xpNow = xpShownAt(a, at);
    const lv = levelFromXp(xpNow);
    const st = levelStyle(lv.level);
    const lv0 = levelFromXp(a.xpBefore);


    for (let i = 0; i < a.lines.length; i++) {
        if (at >= lineAt(i) && !award.fired['x' + i]) {
            award.fired['x' + i] = 1;
            sfx(game, 'cardHover', {
                rate: 0.92 + 0.09 * i,
                gain: 1
            });
        }
    }
    if (lv.level > award.lastLv) {
        award.lastLv = lv.level;
        award.lvT = at;
        sfx(game, 'levelUp', {});
    }
    const dLv = award.lvT == null ? -1 : at - award.lvT;
    const lit = punch(dLv, 0.6);

    panel(ctx, x, y, w, h, lit, st.colour);


    const bx = x + 112,
        by = y + 92;
    const br = 60 * (1 + 0.22 * punch(dLv, 0.45));
    burst(ctx, bx, by, 60, st.colour, dLv, lv.level);
    levelBadge(ctx, bx, by, br, lv.level, lit);
    ctx.fillStyle = st.colour;
    tracked(ctx, t(st.name), bx, y + 178, fitTight(ctx, t(st.name), 200, 6, 500, rf(14)));

    const cx0 = x + 228,
        cx1 = x + w - 32;
    const head = online ? t('EXPERIENCE') : t('EXPERIENCE  ·  COUCH MATCH, HALF XP');
    const hsp = label(ctx, head, cx0, y + 44, 'left', DIM, cx1 - cx0 - 200);

    const ups = lv.level - lv0.level;
    if (ups > 0 && dLv > 1.8) {
        const lw = textW(ctx, head, hsp);
        label(ctx, ups > 1 ? t('·  LEVEL UP ×{n}', {
                n: ups
            }) : t('·  LEVEL UP'), cx0 + lw + 14, y + 44, 'left', GAIN,
            Math.max(40, cx1 - cx0 - lw - 214));
    }


    const gained = Math.round(xpNow - a.xpBefore);
    const done = at >= plan.xpEnd;
    ctx.fillStyle = done ? GAIN : BRIGHT;
    ctx.font = font(400, 34);
    tracked(ctx, t('+{n} XP', {
        n: fmtInt(gained)
    }), cx1, y + 52, 3, 'right');


    drawXpChips(ctx, cx0, y + 70, cx1 - cx0, a, at);


    const base = lv.level === lv0.level ? lv0.into / lv0.need : 0;
    const now = lv.into / lv.need;
    const moving = at > lineAt(0) && at < plan.xpEnd + 0.1;
    fatBar(ctx, cx0, y + 124, cx1 - cx0, 18, {
        base,
        now,
        t: at,
        moving
    });


    const into = Math.floor(lv.into),
        toNext = lv.need - into;
    ctx.fillStyle = DIM;
    ctx.font = font(rw(300), rf(17));
    const fw = tracked(ctx, t('{a} / {b} XP', {
        a: fmtInt(into),
        b: fmtInt(lv.need)
    }), cx0, y + 172, 3, 'left');
    const nv = {
        n: fmtInt(toNext),
        level: lv.level + 1
    };

    const nextPack = packsUnlockedBetween(lv.level, lv.level + 1)[0];
    const goal = nextPack ?
        t('{n} XP TO LEVEL {level}  ·  UNLOCKS THE {pack}', { ...nv,
            pack: t(nextPack.name)
        }) :
        toNext <= winXp(online) ?
        t('{n} XP TO LEVEL {level}  ·  ONE WIN AWAY', nv) :
        t('{n} XP TO LEVEL {level}', nv);
    const gsp = fitTight(ctx, goal, cx1 - cx0 - fw - 24, 3, 400, rf(17));
    ctx.fillStyle = BRIGHT;
    tracked(ctx, clipTo(ctx, goal, cx1 - cx0 - fw - 24, gsp), cx1, y + 172, gsp, 'right');


    const newTitle = lv.level > lv0.level && levelStyle(lv0.level).name !== st.name;
    const opened = lv.level > lv0.level ? packsUnlockedBetween(lv0.level, lv.level) : [];
    const shout = opened.length ? t('LEVEL UP!  ·  {pack} UNLOCKED', {
            pack: t(opened[opened.length - 1].name)
        }) :
        newTitle ? t('LEVEL UP!  ·  {title}', {
            title: t(st.name)
        }) : t('LEVEL UP!');
    ribbon(ctx, x + w / 2, y, shout, GAIN, dLv);
    ctx.restore();
}

function drawXpChips(ctx, x, y, availW, a, at) {


    const lp = rf(14),
        vp = rf(16);
    const measureRow = (padX, inner, gapX, sp) => {
        const parts = a.lines.map((l) => {
            ctx.font = font(rw(300), lp);
            const lw = textW(ctx, lineText(l), sp);
            ctx.font = font(500, vp);
            const vw = textW(ctx, `+${l.xp}`, 2);
            return {
                l,
                lw,
                vw,
                w: padX * 2 + lw + inner + vw
            };
        });
        const total = parts.reduce((s, p) => s + p.w, 0) + gapX * Math.max(0, parts.length - 1);
        return {
            parts,
            total,
            padX,
            gapX,
            sp
        };
    };
    let row = measureRow(14, 10, 10, 3);
    if (lp > 14 && row.total > availW) row = measureRow(9, 6, 6, 1.5);
    const {
        parts,
        total,
        padX,
        gapX,
        sp
    } = row;
    const H = Math.max(32, vp + 14);
    const s = Math.min(1, availW / Math.max(1, total));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    let cx = 0;
    parts.forEach((p, i) => {
        const d = at - lineAt(i);
        if (d >= 0) {
            const k = easeBack(d / 0.24);
            const mult = /DOUBLE|×2/.test(p.l.label) && !/^(ROUNDS|KILLS)/.test(p.l.label);
            const col = mult ? MULT : GAIN;
            const flash = punch(d, 0.35);
            ctx.save();
            ctx.globalAlpha *= clamp(d / 0.1, 0, 1);
            ctx.translate(cx + p.w / 2, H / 2);
            ctx.scale(k, k);
            ctx.fillStyle = mult ? `rgba(255,157,226,${0.1 + 0.2 * flash})` : `rgba(255,209,102,${0.09 + 0.2 * flash})`;
            rrect(ctx, -p.w / 2, -H / 2, p.w, H, H / 2);
            ctx.fill();
            ctx.strokeStyle = mult ? 'rgba(255,157,226,0.5)' : 'rgba(255,209,102,0.42)';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = 'rgba(232,232,240,0.86)';
            ctx.font = font(rw(300), lp);
            tracked(ctx, lineText(p.l), -p.w / 2 + padX, Math.round(lp * 0.36), sp, 'left');
            ctx.fillStyle = col;
            ctx.font = font(500, vp);
            tracked(ctx, `+${p.l.xp}`, p.w / 2 - padX, Math.round(vp * 0.37), 2, 'right');
            ctx.restore();
        }
        cx += p.w + gapX;
    });
    ctx.restore();
}

function drawRankCard(ctx, x, y, w, h, award, game, at, plan) {
    const a = award.a;
    ctx.save();
    cardIn(ctx, at, 0.14);

    if (!a.rated) {
        panel(ctx, x, y, w, h, 0);
        label(ctx, t('RATING'), x + 28, y + 44, 'left', DIM, w - 56);
        let pr = null;
        try {
            pr = getProgress();
        } catch (e) {}
        const tier = pr ? pr.tier : TIERS[0];
        rankGem(ctx, x + 100, y + 128, 46, tier, at, 0, 1);
        ctx.fillStyle = BRIGHT;
        fitFont(ctx, t('UNRATED'), w - 216, 6, 300, 34);
        tracked(ctx, t('UNRATED'), x + 186, y + 124, 6, 'left');
        ctx.fillStyle = DIM;




        const gm = game && game.match;
        const why = gm && gm.ltm === 'twos' ? t('2V2 MATCHES NEVER MOVE YOUR RATING') :
            gm && gm.ltm ? t('LIMITED-TIME MODES NEVER MOVE YOUR RATING') :
            gm && gm.meta && gm.meta.ur ? t('A BOT IS PLAYING · THIS ROOM IS UNRATED') :
            t('COUCH MATCHES NEVER MOVE YOUR RATING');

        const wp = rf(16);
        const wsp = fitTight(ctx, why, w - 216, 2, rw(300), wp);
        const two = textW(ctx, why, wsp) > w - 216 ? split2(why) : null;
        if (two) {
            tracked(ctx, clipTo(ctx, two[0], w - 216, 1), x + 188, y + 156, 1, 'left');
            tracked(ctx, clipTo(ctx, two[1], w - 216, 1), x + 188, y + 160 + wp, 1, 'left');
        } else tracked(ctx, clipTo(ctx, why, w - 216, wsp), x + 188, y + 160, wsp, 'left');
        ctx.fillStyle = INK;
        const you = pr ? t('YOU ARE {tier}  ·  {elo}', {
            tier: t(pr.tier.name),
            elo: fmtInt(pr.elo)
        }) : '';
        const ysp = fitTight(ctx, you, w - 216, 3, 400, rf(16));
        tracked(ctx, clipTo(ctx, you, w - 216, ysp), x + 188, two ? y + 172 + 2 * wp : y + 196, ysp, 'left');
        ctx.restore();
        return;
    }

    const rk = ease3((at - plan.rank0) / REVEAL.rankDur);
    const eloNow = a.eloBefore + (a.eloAfter - a.eloBefore) * rk;
    const tp = tierProgress(eloNow);
    const tp0 = tierProgress(a.eloBefore);
    const up = a.eloDelta >= 0;

    if (at >= plan.rank0 && !award.fired.rank) {
        award.fired.rank = 1;
        sfx(game, 'cardSelect', up ? {
            rate: 1.08
        } : {
            rate: 0.78,
            gain: 0.6
        });
    }
    if (tp.tier !== tp0.tier && award.promoT == null) {
        award.promoT = at;
        if (up && !award.fired.promo) {
            award.fired.promo = 1;
            sfx(game, 'levelUp', {
                rate: 0.89
            });
        }
    }
    const dPro = award.promoT == null ? -1 : at - award.promoT;
    const promoted = award.promoT != null && up;
    const lit = promoted ? punch(dPro, 0.6) : 0;

    panel(ctx, x, y, w, h, lit, tp.tier.colour);
    const rsp = label(ctx, t('RATING'), x + 28, y + 44, 'left', DIM, w / 2 - 40);
    if (award.promoT != null && dPro > 1.8) {
        const lw = textW(ctx, t('RATING'), rsp);
        label(ctx, up ? t('·  PROMOTED') : t('·  DOWN A TIER'), x + 28 + lw + 14, y + 44, 'left', up ? tp.tier.colour : FAINT,
            Math.max(40, w / 2 - lw - 54));
    }

    if (a.placement > 0) {
        label(ctx, t('PLACEMENT {i}/{n}  ·  ×{mult}', {
                i: PLACEMENT_GAMES - a.placement + 1,
                n: PLACEMENT_GAMES,
                mult: PLACEMENT_MULT
            }),
            x + w - 28, y + 44, 'right', GAIN, w / 2 - 40);
    }


    const gx = x + 100,
        gy = y + 122;
    if (promoted) burst(ctx, gx, gy, 46, tp.tier.colour, dPro, 3);
    rankGem(ctx, gx, gy, 46 * (1 + 0.2 * (promoted ? punch(dPro, 0.45) : 0)), tp.tier, at, lit);
    tierPips(ctx, gx, y + 198, tp.tier, 5);


    const tx = x + 186;
    ctx.fillStyle = tp.tier.colour;
    fitFont(ctx, t(tp.tier.name), x + w - 28 - tx, 7, 500, 22);
    tracked(ctx, t(tp.tier.name), tx, y + 96, 7, 'left');
    ctx.fillStyle = BRIGHT;
    ctx.font = font(200, 58);
    const eloStr = fmtInt(Math.round(eloNow));
    const ew = tracked(ctx, eloStr, tx - 2, y + 152, 2, 'left');
    ctx.fillStyle = DIM;
    ctx.font = font(400, rf(15));
    tracked(ctx, t('ELO'), tx + ew + 12, y + 150, 4, 'left');


    const dd = at - plan.rank0;
    if (dd >= 0) {
        const k = easeBack(dd / 0.28);
        const text = `${up ? '▲' : '▼'} ${up ? '+' : '−'}${Math.abs(a.eloDelta)}`;
        ctx.save();
        ctx.globalAlpha *= clamp(dd / 0.1, 0, 1);
        ctx.font = font(500, 24);
        const pw = textW(ctx, text, 2) + 30;
        const px = x + w - 28 - pw,
            py = y + 116;
        ctx.translate(px + pw / 2, py + 20);
        ctx.scale(k, k);
        ctx.fillStyle = up ? 'rgba(99,217,138,0.14)' : 'rgba(226,86,74,0.14)';
        rrect(ctx, -pw / 2, -20, pw, 40, 20);
        ctx.fill();
        ctx.strokeStyle = up ? 'rgba(99,217,138,0.5)' : 'rgba(226,86,74,0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = up ? GOOD : BAD;
        tracked(ctx, text, 0, 8, 2);
        ctx.restore();
    }


    const bx = tx,
        bw = x + w - 28 - tx,
        byy = y + 176;
    const sameTier = tp0.tier === tp.tier;
    const base = sameTier ? tp0.frac : (up ? 0 : 1);
    fatBar(ctx, bx, byy, bw, 12, {
        base,
        now: tp.frac,
        t: at,
        moving: rk > 0 && rk < 1,
        fill: tp.tier.colour,
        gain: GOOD,
        edgeGlow: tp.tier.colour,
        ghost: `rgba(226,86,74,${0.55 * (1 - clamp((at - plan.rankEnd) / 2.5, 0, 0.7))})`,
    });
    const peak = t('PEAK {n}', {
        n: fmtInt(Math.max(award.peak || 0, Math.round(eloNow)))
    });
    const psp = fitTight(ctx, peak, bw / 2 - 8, 3, rw(300), rf(15));
    ctx.fillStyle = DIM;
    tracked(ctx, clipTo(ctx, peak, bw / 2 - 8, psp), bx, y + 216, psp, 'left');
    const toTier = tp.next ? t('{n} TO {tier}', {
        n: fmtInt(tp.toNext),
        tier: t(tp.next.name)
    }) : t('TOP TIER');
    ctx.fillStyle = tp.next ? tp.next.colour : tp.tier.colour;
    const tsp = fitTight(ctx, toTier, bw / 2 - 8, 3, 400, rf(15));
    tracked(ctx, clipTo(ctx, toTier, bw / 2 - 8, tsp), x + w - 28, y + 216, tsp, 'right');

    if (award.promoT != null) {
        ribbon(ctx, x + w / 2, y, up ? t('PROMOTED  ·  {tier}', {
                tier: t(tp.tier.name)
            }) : t('DOWN TO {tier}', {
                tier: t(tp.tier.name)
            }),
            up ? tp.tier.colour : 'rgba(200,200,210,0.85)', dPro);
    }
    ctx.restore();
}







const DBL_W = 140;

function drawDoubleNote(ctx, x, y, w, award, at) {
    const st = adDoubleState(award);
    const note = st === 'blocked' ? adBlockText() : adDoubleNote(award, at);
    if (!note) return;
    ctx.save();
    ctx.globalAlpha *= clamp((at - revealPlan(award.a).done) / 0.3, 0, 1);
    ctx.fillStyle = 'rgba(255,190,150,0.9)';

    const nsp = fitTight(ctx, note, w / 2 - 44, 2, 400, rf(12), 7);
    tracked(ctx, clipTo(ctx, note, w / 2 - 44, nsp), x + 28, y + 150, nsp, 'left');
    ctx.restore();
}







function goalLine(ctx, text, gx, gw, y) {
    const px = rf(14);
    const sp = fitTight(ctx, text, gw, 2, 400, px);
    const two = textW(ctx, text, sp) > gw ? split2(text) : null;
    if (!two) {
        tracked(ctx, clipTo(ctx, text, gw, sp), gx, y + 212, sp, 'left');
        return;
    }

    const lo = Math.min(px, rf(0, 9));
    let size = px,
        pair = two,
        tk = 1;
    for (;;) {
        ctx.font = font(400, size);
        pair = splitWide(ctx, text, tk) || two;
        if (Math.max(textW(ctx, pair[0], tk), textW(ctx, pair[1], tk)) <= gw) break;
        if (size - 0.5 >= lo) {
            size -= 0.5;
            continue;
        }
        if (tk > 0) {
            tk = 0;
            continue;
        }
        break;
    }
    tracked(ctx, clipTo(ctx, pair[0], gw, tk), gx, y + 202, tk, 'left');
    tracked(ctx, clipTo(ctx, pair[1], gw, tk), gx, y + 206 + px, tk, 'left');
}


function splitWide(ctx, text, tk = 1) {
    const s = String(text);
    let best = null,
        bw = Infinity;
    for (let i = 1; i < s.length - 1; i++) {
        if (s[i] !== ' ') continue;
        const a = s.slice(0, i).trim(),
            b = s.slice(i + 1).trim();
        const w = Math.max(textW(ctx, a, tk), textW(ctx, b, tk));
        if (w < bw) {
            bw = w;
            best = [a, b];
        }
    }
    return best;
}








function nextLine(ctx, item, room) {
    const full = t('NEXT: {item}', {
        item
    });
    if (textW(ctx, full, 2) <= room) return [full, 2];
    if (textW(ctx, full, 1) <= room) return [full, 1];
    return [clipTo(ctx, item, room, 1), 1];
}

function drawCoinCard(ctx, x, y, w, h, award, game, at, plan) {
    const a = award.a;
    ctx.save();
    cardIn(ctx, at, 0.26);

    for (let i = 0; i < a.coinLines.length; i++) {
        if (at >= plan.coin0 + i * plan.row && !award.fired['c' + i]) {
            award.fired['c' + i] = 1;
            sfx(game, 'coin', {
                rate: 1 + 0.035 * i
            });
        }
    }
    const settled = at >= plan.coinEnd;
    if (settled && !award.fired.wallet) {
        award.fired.wallet = 1;
        sfx(game, 'coin', {
            rate: 1.3,
            gain: 0.9
        });
    }
    const dSet = settled ? at - plan.coinEnd : -1;

    panel(ctx, x, y, w, h, punch(dSet, 0.5) * 0.8, COIN);
    const dblUp = at >= plan.done && adDoubleOn(game, award);
    label(ctx, t('COINS'), x + 28, y + 44, 'left', DIM, w / 2 - 40);



    const souls = a.soulsGained | 0;
    if (souls > 0 && at >= plan.wallet0) {
        const ds = at - plan.wallet0;
        if (!award.fired.souls) {
            award.fired.souls = 1;
            sfx(game, 'rare', {
                rate: 0.8,
                gain: 0.45
            });
        }
        ctx.save();
        ctx.globalAlpha *= clamp(ds / 0.2, 0, 1);
        const txt = souls === 1 ? t('+1 SOUL') : t('+{n} SOULS', {
            n: souls
        });
        const k = 1 + 0.18 * punch(ds, 0.35);
        fitFont(ctx, txt, w / 2 - 70, 4, 500, rf(18));
        const tw = textW(ctx, txt, 4);
        const rx = x + w - 28;
        ctx.translate(rx - tw / 2, y + 38);
        ctx.scale(k, k);
        drawSoul(ctx, -tw / 2 - 16, -1, 8);
        ctx.fillStyle = SOUL;
        tracked(ctx, txt, tw / 2, 6, 4, 'right');
        ctx.restore();
    }





    const dbl = award.dbl && award.dbl.state === 'done' ? award.dbl : null;
    const dD = dbl ? at - dbl.t0 : -1;
    let bonus = 0,
        dk = 0;
    if (dbl) {

        const wait = !(game && game.endDblAt) && !award.fired.dblWait;
        if (wait) award.fired.dblWait = 1;
        if (!award.fired.dblPay && !wait) {
            award.fired.dblPay = 1;


            const bx = x + w / 2 - 24 - DBL_W,
                by = y + 20;
            const at0 = game && game.endDblAt;
            payout({
                coins: dbl.base,
                from: 'double',
                to: 'end',
                origin: at0 ? { ...at0
                } : {
                    x: vx(bx + DBL_W / 2),
                    y: vy(by + 17),
                    top: vy(by)
                }
            });
            payout({
                coins: dbl.base,
                from: 'double',
                menu: true
            });
        }
        const got = payWallet('coins', dbl.base, {
            x: vx(x + 28),
            y: vy(y + 70),
            w: vk(w / 2 - 56),
            h: vk(76),
            ix: vx(x + 60),
            iy: vy(y + 108),
            where: 'end',
            strict: true,
        });
        bonus = got.n;
        dk = got.kick;
    }


    const shown = Math.round(coinsShownAt(a, at, plan) + bonus);
    const pop = 1 + 0.12 * punch(dSet, 0.35) + 0.12 * dk;
    ctx.save();
    ctx.translate(x + 60, y + 108);
    ctx.scale(pop, pop);
    glow(ctx, 0, 0, 70, 'rgba(242,196,67,0.9)', 0.18 + 0.4 * punch(dSet, 0.6));
    coinIcon(ctx, 0, 0, 24, at);
    ctx.fillStyle = COIN;
    ctx.font = font(300, 54);
    tracked(ctx, `+${fmtInt(shown)}`, 40, 19, 2, 'left');
    if (dbl) {
        const tw = textW(ctx, `+${fmtInt(shown)}`, 2);
        ctx.globalAlpha *= clamp(dD / 0.25, 0, 1);
        ctx.fillStyle = GOOD;
        ctx.font = font(500, 22);
        tracked(ctx, '×2', 40 + tw + 12, 14, 2, 'left');
    }
    ctx.restore();

    const wallet = Math.round(walletShownAt(a, at, plan) + bonus);
    ctx.fillStyle = DIM;

    const wsp = fitTight(ctx, t('WALLET'), rf(14) > 14 ? 150 : 90, 5, 400, rf(14));
    const wlw = tracked(ctx, t('WALLET'), x + 28, y + 172, wsp, 'left');
    ctx.fillStyle = BRIGHT;
    ctx.font = font(400, 24);
    tracked(ctx, fmtInt(wallet), Math.max(x + 126, x + 28 + wlw + 12), y + 174, 2, 'left');


    const g = award.goal;
    if (g && at >= plan.wallet0) {
        ctx.save();
        ctx.globalAlpha *= clamp((at - plan.wallet0) / 0.3, 0, 1);
        const gx = x + 28,
            gw = w / 2 - 36;
        if (g.pack && (g.stored > 0 || g.affordable > 0)) {

            ctx.fillStyle = GAIN;
            const ready = g.stored > 0 ?
                (g.stored === 1 ? t('1 PACK WAITING IN THE SHOP') : t('{n} PACKS WAITING IN THE SHOP', {
                    n: g.stored
                })) :
                (g.affordable === 1 ? t('1 CARD PACK READY IN THE SHOP') : t('{n} CARD PACKS READY IN THE SHOP', {
                    n: g.affordable
                }));
            goalLine(ctx, ready, gx, gw, y);
        } else if (g.pack) {
            const more = t('{n} MORE', {
                n: fmtInt(Math.max(0, g.price - wallet))
            });
            ctx.font = font(rw(300), rf(13));
            const mw = textW(ctx, more, 2);
            ctx.fillStyle = DIM;
            tracked(ctx, more, gx + gw, y + 206, 2, 'right');
            ctx.font = font(rw(300), rf(14));
            const [nm, nsp] = nextLine(ctx, t('BASIC PACK'), gw - mw - 14);
            ctx.fillStyle = INK;
            tracked(ctx, nm, gx, y + 206, nsp, 'left');
            fatBar(ctx, gx, y + 216, gw, 7, {
                now: wallet / Math.max(1, g.price),
                fill: COIN,
                edgeGlow: COIN
            });
        } else if (g.affordable > 0) {
            ctx.fillStyle = GAIN;
            const ready = g.affordable === 1 ? t('1 ITEM READY IN THE SHOP') : t('{n} ITEMS READY IN THE SHOP', {
                n: g.affordable
            });
            goalLine(ctx, ready, gx, gw, y);
        } else if (g.next) {
            const more = t('{n} MORE', {
                n: fmtInt(Math.max(0, g.next.price - wallet))
            });
            ctx.font = font(rw(300), rf(13));
            const mw = textW(ctx, more, 2);
            ctx.fillStyle = DIM;
            tracked(ctx, more, gx + gw, y + 206, 2, 'right');

            ctx.font = font(rw(300), rf(14));
            const [nm, nsp] = nextLine(ctx, upper(t(g.next.name)), gw - mw - 14);
            ctx.fillStyle = INK;
            tracked(ctx, nm, gx, y + 206, nsp, 'left');
            fatBar(ctx, gx, y + 216, gw, 7, {
                now: wallet / g.next.price,
                fill: COIN,
                edgeGlow: COIN
            });
        }
        ctx.restore();
    }

    if (dblUp) drawDoubleNote(ctx, x, y, w, award, at);


    const rx0 = x + w / 2 + 8,
        rx1 = x + w - 28;
    ctx.fillStyle = 'rgba(200,200,210,0.12)';
    ctx.fillRect(x + w / 2 - 12, y + 64, 1, h - 96);
    const blp = rf(14),
        bvp = rf(16);
    let ry = y + 78;
    for (let i = 0; i < a.coinLines.length; i++, ry += Math.max(23, bvp + 6)) {
        const d = at - (plan.coin0 + i * plan.row);
        if (d < 0) continue;
        const l = a.coinLines[i];
        ctx.save();
        ctx.globalAlpha *= clamp(d / 0.15, 0, 1);
        ctx.translate((1 - ease3(d / 0.2)) * 16, 0);
        const mult = /DOUBLE/.test(l.label);



        ctx.font = font(500, bvp);
        const room = rx1 - rx0 - Math.max(40, textW(ctx, `+${l.coins}`, 2) + 16);
        ctx.fillStyle = 'rgba(225,225,235,0.8)';
        let bsp = fitTight(ctx, lineText(l), room, 3, rw(300), blp);
        if (textW(ctx, lineText(l), bsp) > room) bsp = fitTight(ctx, lineText(l), room, 3, rw(300), blp, 7);
        tracked(ctx, clipTo(ctx, lineText(l), room, bsp), rx0, ry, bsp, 'left');
        ctx.fillStyle = mult ? MULT : l.label === 'FIRST WIN TODAY' ? GAIN : COIN;
        ctx.font = font(500, bvp);
        tracked(ctx, `+${l.coins}`, rx1, ry + 1, 2, 'right');
        ctx.restore();
    }
    ctx.restore();
}




export function drawDailies(ctx, cx, y, now, game = null) {
    RS = cssScale(game);
    let list = null;
    try {
        list = dailyList();
    } catch (e) {
        return y;
    }
    if (!list || !list.length) return y;
    const w = 360,
        h = 58,
        gap = 16;
    const total = list.length * w + (list.length - 1) * gap;
    let x = cx - total / 2;
    ctx.save();
    label(ctx, t('DAILY CHALLENGES'), cx, y - 12, 'center', FAINT);
    for (const d of list) {
        ctx.fillStyle = d.done ? 'rgba(99,217,138,0.08)' : 'rgba(16,16,23,0.7)';
        rrect(ctx, x, y, w, h, 10);
        ctx.fill();
        ctx.strokeStyle = d.done ? 'rgba(99,217,138,0.4)' : EDGE;
        ctx.lineWidth = 1;
        ctx.stroke();




        ctx.font = font(400, rf(15));
        const count = d.done ? t('DONE ✓') : `${d.prog} / ${d.target}`;
        const cw = textW(ctx, count, 2);
        ctx.fillStyle = d.done ? GOOD : 'rgba(232,232,240,0.88)';
        let dsp = fitTight(ctx, d.text, w - 36, 3, 400, rf(14));
        if (textW(ctx, d.text, dsp) > w - 36) dsp = fitTight(ctx, d.text, w - 36, 3, 400, rf(14), 7);
        tracked(ctx, clipTo(ctx, d.text, w - 36, dsp), x + 18, y + 25, dsp, 'left');
        ctx.fillStyle = d.done ? GOOD : BRIGHT;
        ctx.font = font(400, rf(15));
        tracked(ctx, count, x + w - 18, y + 41.5 + rf(15) * 0.36, 2, 'right');
        fatBar(ctx, x + 18, y + 38, w - 36 - cw - 12, 7, {
            now: d.target ? d.prog / d.target : 0,
            fill: d.done ? GOOD : 'rgba(232,232,240,0.85)',
            edgeGlow: GAIN,
        });
        x += w + gap;
    }
    ctx.restore();
    return y + h;
}



export const DOCK = {
    h: 92,
    bottom: 36,
    side: 56
};



const DOCK_LV = 300,
    DOCK_RK = 470;
const DOCK_LV_C = 250,
    DOCK_RK_C = 410;
let dockFrom = -1;


export function resetDock() {
    dockFrom = -1;
}


export function dockTop(H, safe) {
    return H - DOCK.bottom - ((safe && safe.bottom) || 0) - DOCK.h;
}







export function drawProfileDock(ctx, W, H, now, safe, game) {
    let pr;
    try {
        pr = getProgress();
    } catch (e) {
        return;
    }
    if (dockFrom < 0 || now < dockFrom) dockFrom = now;
    const since = now - dockFrom;


    const sf = safe || {
        left: 0,
        right: 0,
        bottom: 0
    };
    RS = cssScale(game);
    const x = DOCK.side + sf.left;
    const w = W - DOCK.side * 2 - sf.left - sf.right;
    const h = DOCK.h,
        y = dockTop(H, sf);



    const g = lastGain && !lastGain.shown ? lastGain : null;
    const fk = ease3((since - 0.25) / (g ? 1.5 : 1.0));
    let lv, base = null,
        gained = 0;
    if (g) {
        const xpNow = g.xpBefore + (pr.xp - g.xpBefore) * fk;
        lv = levelFromXp(xpNow);
        const lv0 = levelFromXp(g.xpBefore);
        base = lv.level === lv0.level ? lv0.into / lv0.need : 0;
        gained = Math.round(xpNow - g.xpBefore);
        if (since > 4) g.shown = true;
    } else {
        lv = {
            level: pr.level,
            into: pr.into * fk,
            need: pr.need
        };
    }
    const st = levelStyle(lv.level);
    const narrow = frameOf(game).w <= 1280;
    const LV = narrow ? DOCK_LV_C : DOCK_LV,
        RK = narrow ? DOCK_RK_C : DOCK_RK;
    const fp = (base, min) => floorPx(game, base, min);

    ctx.save();
    ctx.globalAlpha = clamp(since / 0.5, 0, 1);
    ctx.translate(0, (1 - ease3(since / 0.5)) * 16);
    panel(ctx, x, y, w, h, 0);


    levelBadge(ctx, x + 60, y + h / 2, 34, lv.level, 0);



    const title = t(st.name);
    const tsp = fitTight(ctx, title, LV - 124, 5, 500, fp(13, 10));
    const title2 = textW(ctx, title, tsp) > LV - 124 ? split2(title) : null;
    ctx.fillStyle = BRIGHT;
    const lvText = t('LEVEL {n}', {
        n: lv.level
    });
    tracked(ctx, lvText, x + 112, y + (title2 ? 38 : 42), fitTight(ctx, lvText, LV - 124, 5, 400, 22, 10), 'left');
    ctx.fillStyle = st.colour;
    if (title2) {
        for (const [k, part] of title2.entries()) {
            tracked(ctx, part, x + 113, y + (k ? 78 : 60), fitTight(ctx, part, LV - 144, 5, 500, fp(13, 10)), 'left');
        }
    } else tracked(ctx, title, x + 113, y + 66, tsp, 'left');


    const bx = x + LV,
        bw = w - LV - RK;
    label(ctx, t('EXPERIENCE'), bx, y + 30, 'left', DIM, bw / 3);
    ctx.fillStyle = INK;
    ctx.font = font(300, fp(16, 7));
    tracked(ctx, t('{a} / {b} XP', {
        a: fmtInt(Math.floor(lv.into)),
        b: fmtInt(lv.need)
    }), bx + bw, y + 30, 3, 'right');
    if (g && gained > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp((4 - since) / 0.6, 0, 1);
        ctx.fillStyle = GAIN;
        fitFont(ctx, t('+{n} XP LAST MATCH', {
            n: fmtInt(gained)
        }), bw / 3, 3, 500, 16);
        tracked(ctx, t('+{n} XP LAST MATCH', {
            n: fmtInt(gained)
        }), bx + bw / 2, y + 30, 3, 'center');
        ctx.restore();
    }
    fatBar(ctx, bx, y + 40, bw, 16, {
        base,
        now: lv.into / lv.need,
        t: now,
        moving: fk > 0 && fk < 1
    });
    const toNext = Math.max(0, lv.need - Math.floor(lv.into));
    ctx.fillStyle = BRIGHT;
    const toLv = t('{n} XP TO LEVEL {level}', {
        n: fmtInt(toNext),
        level: lv.level + 1
    });
    const lsp = fitTight(ctx, toLv, bw / 2 - 8, 3, 400, fp(14, 10));
    const lvY = y + underBar(ctx, 56, 78);
    tracked(ctx, clipTo(ctx, toLv, bw / 2 - 8, lsp), bx + bw, lvY, lsp, 'right');
    if (st.next) {
        ctx.fillStyle = FAINT;
        const nextTitle = t('{title} AT LEVEL {level}', {
            title: t(st.next.name),
            level: st.next.min
        });
        const nsp = fitTight(ctx, nextTitle, bw / 2 - 8, 3, 300, fp(13, 10));
        tracked(ctx, clipTo(ctx, nextTitle, bw / 2 - 8, nsp), bx, lvY, nsp, 'left');
    }


    const rx = x + w - RK + 30;
    ctx.fillStyle = EDGE;
    ctx.fillRect(rx - 30, y + 16, 1, h - 32);
    const tp = tierProgress(pr.elo);
    rankGem(ctx, rx + 26, y + h / 2 - 2, 27, tp.tier, now);
    const tx = rx + 72;
    ctx.fillStyle = tp.tier.colour;

    const tierSp = fitTight(ctx, t(tp.tier.name), narrow ? 150 : 210, 6, 500, rf(18));
    tracked(ctx, clipTo(ctx, t(tp.tier.name), narrow ? 150 : 210, tierSp), tx, y + 38, tierSp, 'left');

    const eloPx = fp(12, 9);
    ctx.font = font(400, 12);
    const elo12 = textW(ctx, t('ELO'), 3);
    ctx.font = font(400, eloPx);
    const eloShift = textW(ctx, t('ELO'), 3) - elo12;
    ctx.fillStyle = BRIGHT;
    ctx.font = font(300, 26);
    tracked(ctx, fmtInt(pr.elo), x + w - 64 - eloShift, y + 40, 2, 'right');
    ctx.fillStyle = DIM;
    ctx.font = font(400, eloPx);
    tracked(ctx, t('ELO'), x + w - 28, y + 38, 3, 'right');
    fatBar(ctx, tx, y + 50, x + w - 28 - tx, 9, {
        now: tp.frac * fk,
        fill: tp.tier.colour,
        edgeGlow: tp.tier.colour
    });
    ctx.fillStyle = tp.next ? tp.next.colour : tp.tier.colour;
    const toTier = tp.next ? t('{n} TO {tier}', {
        n: fmtInt(tp.toNext),
        tier: t(tp.next.name)
    }) : t('TOP TIER');
    const ttsp = fitTight(ctx, toTier, x + w - 28 - tx, 3, 400, fp(13, 10));


    tracked(ctx, clipTo(ctx, toTier, x + w - 28 - tx, ttsp), x + w - 28, y + underBar(ctx, 59, 78), ttsp, 'right');
    ctx.restore();

    drawCoinPill(ctx, W, now, pr.coins, since, game);
}






function underBar(ctx, barBottom, base) {
    const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font || '');
    const px = m ? parseFloat(m[1]) : 12;
    return Math.max(base, Math.ceil(barBottom + 5 + px * 0.74));
}







const COIN_PILL = {
    x: 0,
    y: 30,
    w: 0,
    h: 54
};
const coinsPx = (game) => floorPx(game, 11, 9);
export function coinPill(ctx, W, coins, game) {
    ctx.font = font(400, 28);
    const tw = textW(ctx, fmtInt(coins), 2);
    ctx.font = font(400, coinsPx(game));
    const lw = textW(ctx, t('COINS'), 3);
    COIN_PILL.w = 56 + tw + 16 + lw + 20;


    const sr = (game && game.safe && game.safe.right) || 0;
    COIN_PILL.x = W - DOCK.side - sr - COIN_PILL.w;
    return COIN_PILL;
}


export function coinPillBox() {
    return COIN_PILL;
}






function drawCoinPill(ctx, W, now, coins, since, game) {
    ctx.save();
    ctx.globalAlpha = clamp(since / 0.5, 0, 1);


    const box = coinPill(ctx, W, coins, game);
    const x = box.x,
        y = box.y,
        w = box.w,
        h = box.h;
    const pay = payWallet('coins', coins, {
        x,
        y,
        w,
        h,
        ix: x + 30,
        iy: y + h / 2,
        where: 'hub'
    });
    const k = pay.kick;
    if (k > 0) {
        const sc = 1 + 0.08 * k * k;
        ctx.translate(x + w / 2, y + h / 2);
        ctx.scale(sc, sc);
        ctx.translate(-(x + w / 2), -(y + h / 2));
    }
    ctx.fillStyle = PANEL;
    rrect(ctx, x, y, w, h, h / 2);
    ctx.fill();
    if (k > 0) {
        ctx.fillStyle = `rgba(242,196,67,${0.16 * k})`;
        ctx.fill();
    }
    ctx.strokeStyle = `rgba(242,196,67,${0.3 + 0.6 * k})`;
    ctx.lineWidth = 1;
    ctx.stroke();
    coinIcon(ctx, x + 30, y + h / 2, 15, now);
    ctx.fillStyle = '#ffe7a3';
    ctx.font = font(400, 28);
    tracked(ctx, fmtInt(pay.n), x + 56, y + 37, 2, 'left');
    ctx.fillStyle = DIM;
    const lpx = coinsPx(game);
    ctx.font = font(400, lpx);
    tracked(ctx, t('COINS'), x + w - 20, y + h / 2 + Math.round(lpx * 0.36), 3, 'right');
    ctx.restore();
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
























import {
    t,
    upper,
    N_,
    currentLang
} from '../i18n.js';
import {
    track
} from '../analytics.js';
import {
    cardById
} from '../combat/cards.js';
import {
    drawCardFace,
    CARD_BOX,
    tracked,
    FACE_READ_CSS
} from './cardpick.js';
import {
    drawCardBack,
    backArt
} from './cardback.js';
import {
    rarityRgb,
    drawPackArt,
    packBusy,
    PACK_W,
    PACK_H
} from './cardpack.js';
import {
    showPack
} from './shopcards.js';
import {
    coinIcon
} from './rewards.js';
import {
    payout
} from './payout.js';
import {
    drawSoul
} from '../render/soul.js';
import {
    packById,
    openStoredPack
} from './cardshop.js';
import {
    font,
    fitFont,
    fitTrack,
    floorPx,
    pxOf,
    splitName
} from './uitheme.js';
import {
    addHit,
    clickIdx,
    hoverIdx
} from './pointer.js';
import {
    loadStats
} from './stats.js';
import {
    tutorialDone
} from './progress.js';
import {
    litAction
} from './shopguide.js';
import {
    hubPackOn,
    drawHubPackTile,
    hubPackPress
} from './hubpack.js';
import {
    adStreakOn,
    adStreakLoading,
    adStreakWatch,
    adStreakDecline
} from './adstreak.js';
import {
    adBlockText
} from './adrules.js';
import {
    adBlocked
} from '../ads/ads.js';
import {
    leaderboard,
    pollLeaderboard
} from './leaderboard.js';
import {
    shopScreen
} from './shop.js';
import {
    dailyList,
    dailyResetIn,
    dailyBonus
} from './dailies.js';
import {
    weeklyList,
    weeklySummary,
    _resetWeekly
} from './weeklies.js';
import {
    pollNews,
    newsList,
    newsLoading,
    newsBase,
    onNews,
    markPostRead,
    postRead,
    unreadCount
} from './newsweb.js';
import {
    pollDailyMaps,
    loadBox,
    dmBox,
    dailyMaps
} from './dailymap/load.js';
import {
    dmTile,
    drawDmTile
} from './dailymap/tile.js';
import {
    newsPreview
} from '../netconfig.js';
import {
    pollFeed,
    dailyToday,
    msToReset,
    serverNow,
    onFeed,
} from './dailyfeed.js';
import {
    dailyOn,
    todaysCards,
    trialView,
    seenToday,
    noteSeen,
    noteTry,
    streakView,
    rewardText,
    rewardFor,
    _resetDaily,
    popupShownToday,
    notePopupShown,
    streakClaimable,
    streakReward,
    claimStreak,
} from './dailygift.js';

const GOLD = '255,211,90';
const DWELL = 1.2;

const H = {
    ui: null,
    dwell: 0,
    matches0: -1,
    test: false,
};


export function hubBusy() {
    return !!H.ui;
}


export function hubTab() {
    return H.ui ? H.ui.tab || '' : '';
}










export function hubNeed() {
    const ui = H.ui;
    if (!ui || !ui.body || typeof document === 'undefined') return 0;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - (ui.needAt || -1e9) < 250) return ui.need || 0;
    ui.needAt = now;
    ui.need = 0;
    try {
        const b = ui.body,
            panel = b.parentElement;
        if (!panel || !b.isConnected || !b.firstElementChild) return 0;
        const cs = getComputedStyle(b);



        const r = document.createRange();
        r.selectNodeContents(b);
        let content = r.getBoundingClientRect().height;
        if (b.dataset.tab !== 'today') content += parseFloat(getComputedStyle(b.lastElementChild).marginBottom) || 0;
        const inner = b.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
        const ph = panel.getBoundingClientRect().height;
        if (!(ph > 0) || !(inner > 0)) return 0;
        ui.need = Math.ceil(ph - (inner - content));
    } catch (e) {
        ui.need = 0;
    }
    return ui.need;
}








import {
    HUB_PANEL
} from './later.js';
export {
    HUB_PANEL
};

function finishedMatches() {
    try {
        return loadStats().matches | 0;
    } catch (e) {
        return 0;
    }
}


function domPopupOpen() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return false;
    try {
        for (const el of document.querySelectorAll('[data-freetext]')) {
            if (el.classList && el.classList.contains('cbx-root')) continue;
            if (el.isConnected === false) continue;
            const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
            if (r && r.width > 2 && r.height > 2) return true;
        }
    } catch (e) {
        return false;
    }
    return false;
}








export function updateHubMain(game, free = true) {
    if (H.matches0 < 0) H.matches0 = finishedMatches();
    if (!H._urlRead) hubTestFromUrl(game);
    try {
        pollFeed();
    } catch (e) {}
    try {
        pollNews();
    } catch (e) {}
    try {
        pollDailyMaps(game);
    } catch (e) {}
    if (H.ui) return true;
    const tile = clickIdx(game, 'hubtile');

    if (tile === 3) {
        hubPackPress(game);
        return true;
    }
    if (tile >= 0) {
        openHub(game, {
            tab: tile === 2 ? 'maps' : tile === 1 ? 'streak' : 'today',
            from: 'tile'
        });
        return true;
    }
    if (dailyDue(game, free)) {
        H.dwell += (game && game.time && game.time.realDt) || 0;
        if (H.dwell >= DWELL) {
            H.dwell = 0;
            if (!H.force) notePopupShown();
            H.force = false;
            openHub(game, {
                tab: 'today',
                from: 'auto'
            });
            return true;
        }
    } else H.dwell = 0;
    return false;
}


export function dailyDue(game, free = true) {
    if (!free || !dailyOn() || seenToday()) return false;
    if (popupShownToday() && !H.force) return false;
    if (!tutorialDone() && !H.force) return false;

    if (!H.force && !(finishedMatches() > Math.max(0, H.matches0))) return false;
    if (game && (game.tutorial || (game.state && game.state !== 'menu'))) return false;
    if (game && game.socialOpen) return false;
    const menu = game && game.net && game.net.menu;
    if (menu && (menu.screen !== 'main' || menu.pending)) return false;
    try {
        if (litAction('main') || litAction('play')) return false;
    } catch (e) {}
    if (domPopupOpen()) return false;
    return true;
}


export function hubAway() {
    H.dwell = 0;
}



let tileT = 0;
let dmIn = 0;
const SQ_W = 240,
    SQ_H = 224;
const WIDE_W = 400;
const WIDE_EDGE = 24;
const TILE_GROUND = 'rgba(12,13,20,0.8)';












export function drawHubTiles(ctx, W, y, tm, game, room = SQ_H) {
    const dt = Math.max(0, Math.min(0.1, tm - tileT));
    tileT = tm;
    const today = dailyOn();
    let dm = null;
    try {
        dm = dmTile();
    } catch (e) {
        dm = null;
    }
    dmIn = dm ? Math.min(1, dmIn + dt * 4) : 0;
    const wide = room < SQ_H;
    const pack = hubPackOn();
    const n = (today ? 1 : 0) + 1 + (pack ? 1 : 0) + (dm ? 1 : 0);
    const gap = 22;
    const tw = wide ? Math.min(WIDE_W, Math.floor((W - 2 * WIDE_EDGE - (n - 1) * gap) / n)) : SQ_W;
    const th = wide ? Math.max(92, Math.min(124, Math.floor(room))) : SQ_H;
    const span = n - (dm ? 1 - dmIn : 0);
    const x0 = W / 2 - (span * tw + (span - 1) * gap) / 2;
    const top = y - th / 2;
    const fs = (base, min) => floorPx(game, base, min);
    let x = x0;
    if (today) {
        (wide ? drawTodayWide : drawToday)(ctx, x, top, tw, th, tm, game, fs);
        addHit('hubtile', 0, x, top, tw, th);
        x += tw + gap;
    }
    (wide ? drawStreakWide : drawStreakTile)(ctx, x, top, tw, th, tm, game, fs);
    if (today && streakClaimable()) claimBadge(ctx, x, top, tw, th, tm);
    addHit('hubtile', 1, x, top, tw, th);
    if (pack) {

        x += tw + gap;
        try {
            drawHubPackTile(ctx, x, top, tw, th, tm, game, {
                tileBox,
                tileCap,
                fitLines,
                fs,
                hot: hotOf(game, 3),
                wide
            });
        } catch (e) {}
        addHit('hubtile', 3, x, top, tw, th);
    }
    if (dm) {
        x += tw + gap;
        ctx.save();
        ctx.globalAlpha *= dmIn;
        try {
            drawDmTile(ctx, x, top, tw, th, tm, dm, {
                tileBox,
                tileCap,
                fs,
                hot: hotOf(game, 2),
                wide
            });
        } catch (e) {}
        ctx.restore();
        addHit('hubtile', 2, x, top, tw, th);
    }
    return th;
}






function tileBox(ctx, x, y, w, h, hot, rgb, glow = 0) {
    ctx.fillStyle = TILE_GROUND;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = `rgba(${rgb},${hot ? 0.10 : 0.045 + glow * 0.05})`;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = `rgba(${rgb},${hot ? 0.75 : 0.30 + glow * 0.35})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}


function claimBadge(ctx, x, y, w, h, tm) {
    const p = 0.5 + 0.5 * Math.sin(tm * 4.2);
    ctx.save();
    ctx.strokeStyle = `rgba(${GOLD},${0.55 + p * 0.4})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    const r = 15 + p * 2,
        cx = x + w - 4,
        cy = y + 4;
    ctx.shadowColor = `rgba(${GOLD},0.8)`;
    ctx.shadowBlur = 10 + p * 10;
    ctx.fillStyle = '#ffd35a';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#15151c';
    ctx.font = font(900, 22);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', cx, cy + 1);
    ctx.restore();
}

function hotOf(game, idx) {
    try {
        return hoverIdx(game, 'hubtile') === idx;
    } catch (e) {
        return false;
    }
}

function fmtLeft(ms) {
    const m = Math.max(0, Math.round(ms / 60000));
    const h = Math.floor(m / 60);
    if (h >= 48) return t('{d}D {h}H', {
        d: Math.floor(h / 24),
        h: h % 24
    });
    return h > 0 ? t('{h}H {m}M', {
        h,
        m: m % 60
    }) : t('{m}M', {
        m: Math.max(1, m)
    });
}








function fitLines(ctx, text, w, wt, px, track, minPx) {
    ctx.font = font(wt, px);
    let tr = fitTrack(ctx, text, w, track, 1);
    fitFont(ctx, text, w, tr);
    if (pxOf(ctx) >= minPx) return {
        lines: [text],
        px: pxOf(ctx),
        tr
    };
    const dot = String(text).split(' · ');
    const two = dot.length === 2 ? dot : splitName(ctx, text, 0);
    if (!two) return {
        lines: [text],
        px: pxOf(ctx),
        tr
    };
    ctx.font = font(wt, px);
    tr = Math.min(fitTrack(ctx, two[0], w, track, 1), fitTrack(ctx, two[1], w, track, 1));
    let p = px;
    for (const line of two) {
        ctx.font = font(wt, px);
        fitFont(ctx, line, w, tr);
        p = Math.min(p, pxOf(ctx));
    }
    ctx.font = font(wt, p);
    return {
        lines: two,
        px: p,
        tr
    };
}






function tileCap(ctx, text, cx, y, w, fs, rgba = 'rgba(200,200,210,0.75)', two = false) {
    ctx.fillStyle = rgba;
    const f = fitLines(ctx, text, w, 500, fs(22, 10), 4, two ? fs(1, 8) : 0);
    if (f.lines.length < 2) {
        tracked(ctx, text, cx, y, f.tr);
        return y + f.px / 2;
    }
    tracked(ctx, f.lines[0], cx, y - Math.round(f.px * 0.5), f.tr);
    tracked(ctx, f.lines[1], cx, y + Math.round(f.px * 0.65), f.tr);
    return y + Math.round(f.px * 0.65) + f.px / 2;
}

function drawToday(ctx, x, y, w, h, tm, game, fs) {
    const hot = hotOf(game, 0);
    const fresh = !seenToday();
    const pulse = fresh ? 0.5 + 0.5 * Math.sin(tm * 3) : 0;
    tileBox(ctx, x, y, w, h, hot, fresh ? GOLD : '232,232,240', pulse);
    const cx = x + w / 2;
    ctx.textAlign = 'center';
    const capFoot = tileCap(ctx, t('FREE CARDS'), cx, y + 36, w - 24, fs, fresh ? `rgba(${GOLD},0.95)` : undefined, true);
    ctx.textAlign = 'center';
    const sub = todaySub(ctx, fresh, pulse);

    const f = fitLines(ctx, sub, w - 20, 500, fs(22, 10), 3, fs(1, 8));
    const subTop = f.lines.length < 2 ? y + h - 22 - f.px / 2 : y + h - 22 - Math.round(f.px * 1.15) - f.px / 2;


    if (capFoot <= y + 50 && subTop >= y + 182) drawFan(ctx, cx, y + 112, 104, fresh, tm, pulse);
    else {
        const a = capFoot + 6,
            b = subTop - 6;
        const ch = Math.min(104, Math.floor((b - a) / 1.12));
        drawFan(ctx, cx, a + ch * 0.52 + ((b - a) - ch * 1.12) / 2, ch, fresh, tm, pulse);
    }
    ctx.textAlign = 'center';
    ctx.font = font(500, f.px);
    if (f.lines.length < 2) tracked(ctx, sub, cx, y + h - 22, f.tr);
    else {
        tracked(ctx, f.lines[0], cx, y + h - 22 - Math.round(f.px * 1.15), f.tr);
        tracked(ctx, f.lines[1], cx, y + h - 22, f.tr);
    }
}


function drawTodayWide(ctx, x, y, w, h, tm, game, fs) {
    const hot = hotOf(game, 0);
    const fresh = !seenToday();
    const pulse = fresh ? 0.5 + 0.5 * Math.sin(tm * 3) : 0;
    tileBox(ctx, x, y, w, h, hot, fresh ? GOLD : '232,232,240', pulse);
    const ch = h - 32,
        cw = ch * (CARD_BOX.w / CARD_BOX.h);
    const fanR = cw * 1.25;
    drawFan(ctx, x + 18 + fanR, y + h / 2 - 1, ch, fresh, tm, pulse);
    const tx = x + 18 + fanR * 2 + 16,
        tw = x + w - 16 - tx,
        cx = tx + tw / 2;
    ctx.textAlign = 'center';
    tileCap(ctx, t('FREE CARDS'), cx, y + h * 0.44, tw, fs, fresh ? `rgba(${GOLD},0.95)` : undefined);
    ctx.font = font(500, fs(20, 10));
    const sub = todaySub(ctx, fresh, pulse);
    const str = fitTrack(ctx, sub, tw, 3, 1);
    fitFont(ctx, sub, tw, str);
    tracked(ctx, sub, cx, y + h * 0.77, str);
}


function drawFan(ctx, cx, cy, ch, fresh, tm, pulse) {
    const cards = fresh ? null : todaysCards();
    const cw = ch * (CARD_BOX.w / CARD_BOX.h);
    for (let i = 0; i < 3; i++) {
        const k = i - 1;
        ctx.save();
        ctx.translate(cx + k * cw * 0.62, cy + Math.abs(k) * 3 + (fresh ? Math.sin(tm * 2.2 + i) * 2 : 0));
        ctx.rotate(k * 0.18);
        const s = cw / CARD_BOX.w;
        ctx.scale(s, s);
        ctx.translate(-CARD_BOX.w / 2, -CARD_BOX.h / 2);
        try {
            if (cards && cards[i + 2]) {
                const c = cardById(cards[i + 2].id);
                const rgb = rarityRgb(cards[i + 2].rarity);
                drawCardFace(ctx, c, `rgb(${rgb})`, rgb, tm);
            } else drawCardBack(ctx, tm + i, i === 1 ? rarityRgb('rare') : '190,196,214', i === 1 ? 'rare' : 'common', fresh ? 0.3 + 0.3 * pulse : 0);
        } catch (e) {}
        ctx.restore();
    }
}


function todaySub(ctx, fresh, pulse) {
    if (fresh) {
        ctx.fillStyle = `rgba(${GOLD},${0.65 + 0.35 * pulse})`;
        return t('NEW · TRY THEM');
    }
    ctx.fillStyle = 'rgba(200,200,210,0.75)';
    return t('ENDS IN {time}', {
        time: fmtLeft(msToReset())
    });
}

function drawStreakTile(ctx, x, y, w, h, tm, game, fs) {
    const hot = hotOf(game, 1);
    const sv = dailyOn() ? streakView() : null;
    const risk = !!(sv && sv.risk);
    tileBox(ctx, x, y, w, h, hot, risk ? '255,160,90' : '232,232,240', risk ? 0.5 : 0);
    const cx = x + w / 2;
    ctx.textAlign = 'center';
    tileCap(ctx, sv ? t('STREAK') : t('CHALLENGES'), cx, y + 36, w - 24, fs, undefined, true);







    const f = fs(20, 10);
    ctx.font = font(500, f);
    const line = challengesLine();
    const ltr = fitTrack(ctx, line, w - 20, 2, 0.5);
    fitFont(ctx, line, w - 20, ltr);
    const lineFont = ctx.font;
    const parts = pxOf(ctx) < fs(0, 9) ? line.split(/\s*·\s*/) : null;
    const two = !!(parts && parts.length === 2);
    const pitch = Math.round(f * 1.45);
    const ly = sv ? y + h - Math.round(f * 0.45) - 10 : y + h / 2 + 20;
    const dayY = sv && two ? ly - 2 * pitch : y + 152;
    if (sv) {

        ctx.font = font(400, f);
        const dl = t('DAY {n} OF {m}', {
            n: sv.day,
            m: (sv.cycle && sv.cycle.length) || 7
        });
        fitFont(ctx, dl, w - 20, 3);
        const dayFont = ctx.font;
        const asc = two ? ctx.measureText(dl).actualBoundingBoxAscent : 0;
        const up = two ? Math.max(0, 116 - (dayY - y - (asc > 0 ? asc : f) - 4)) : 0;

        ctx.font = font(300, fs(64, 24));
        const num = String(sv.n);
        const nw = ctx.measureText(num).width;
        const fr = 22,
            gap = 14;
        const total = fr * 2 + gap + nw;
        const fx = cx - total / 2 + fr;
        drawFlame(ctx, fx, y + 94 - up, fr, tm, risk);
        ctx.fillStyle = risk ? 'rgba(255,170,100,0.98)' : sv.n > 0 ? '#ffd35a' : 'rgba(232,232,240,0.6)';
        ctx.textAlign = 'left';
        ctx.fillText(num, fx + fr + gap, y + 116 - up);
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(200,200,210,0.7)';
        ctx.font = dayFont;
        tracked(ctx, dl, cx, dayY, 3);
    }
    ctx.fillStyle = 'rgba(90,190,255,0.92)';
    if (two) {
        for (const [k, part] of parts.entries()) {
            ctx.font = font(500, f);
            const ptr = fitTrack(ctx, part, w - 20, 2, 0.5);
            fitFont(ctx, part, w - 20, ptr);
            tracked(ctx, part, cx, ly - (k ? 0 : pitch), ptr);
        }
    } else {
        ctx.font = lineFont;
        tracked(ctx, line, cx, sv ? y + h - 22 : y + h / 2 + 8, ltr);
    }
}






function drawStreakWide(ctx, x, y, w, h, tm, game, fs) {
    const hot = hotOf(game, 1);
    const sv = dailyOn() ? streakView() : null;
    const risk = !!(sv && sv.risk);
    tileBox(ctx, x, y, w, h, hot, risk ? '255,160,90' : '232,232,240', risk ? 0.5 : 0);
    const cx = x + w / 2;
    ctx.textAlign = 'center';
    if (sv) {
        const midY = y + h * 0.36;
        ctx.font = font(300, fs(46, 24));
        const num = String(sv.n);
        const nw = ctx.measureText(num).width;
        const fr = 16,
            gap = 10,
            gx = x + 22;
        drawFlame(ctx, gx + fr, midY, fr, tm, risk);
        ctx.fillStyle = risk ? 'rgba(255,170,100,0.98)' : sv.n > 0 ? '#ffd35a' : 'rgba(232,232,240,0.6)';
        ctx.textAlign = 'left';
        ctx.fillText(num, gx + fr * 2 + gap, midY + 16);
        const tx = gx + fr * 2 + gap + nw + 20,
            tw = x + w - 16 - tx,
            tcx = tx + tw / 2;
        ctx.textAlign = 'center';
        tileCap(ctx, t('STREAK'), tcx, midY - 3, tw, fs);
        ctx.fillStyle = 'rgba(200,200,210,0.7)';
        ctx.font = font(400, fs(18, 10));
        const dl = t('DAY {n} OF {m}', {
            n: sv.day,
            m: (sv.cycle && sv.cycle.length) || 7
        });
        fitFont(ctx, dl, tw, 3);
        tracked(ctx, dl, tcx, midY + 23, 3);
    } else {
        tileCap(ctx, t('CHALLENGES'), cx, y + h * 0.42, w - 32, fs);
    }
    ctx.font = font(500, fs(18, 10));
    ctx.fillStyle = 'rgba(90,190,255,0.92)';
    const line = challengesLine();
    fitFont(ctx, line, w - 32, 2);
    tracked(ctx, line, cx, sv ? y + h - 14 : y + h * 0.76, 2);
}


function challengesLine() {
    let dd = 0,
        dn = 3,
        wd = 0;
    try {
        const l = dailyList();
        dn = l.length;
        dd = l.filter((c) => c.done).length;
    } catch (e) {}
    try {
        wd = weeklySummary().done;
    } catch (e) {}
    return t('DAILY {a}/{b}  ·  WEEKLY {c}/5', {
        a: dd,
        b: dn,
        c: wd
    });
}


function drawFlame(ctx, x, y, r, tm, risk = false) {
    const flick = Math.sin(tm * 9) * 0.06 + Math.sin(tm * 13.7) * 0.04;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1 + flick * 0.5, 1 - flick);
    const g = ctx.createLinearGradient(0, -r * 1.4, 0, r);
    g.addColorStop(0, risk ? 'rgba(255,120,60,0.95)' : 'rgba(255,90,60,0.95)');
    g.addColorStop(1, risk ? 'rgba(255,190,90,1)' : 'rgba(255,211,90,1)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.45);
    ctx.bezierCurveTo(r * 0.55, -r * 0.7, r * 1.05, -r * 0.15, r * 0.82, r * 0.42);
    ctx.bezierCurveTo(r * 0.62, r * 0.98, -r * 0.62, r * 0.98, -r * 0.82, r * 0.42);
    ctx.bezierCurveTo(-r * 1.0, -r * 0.1, -r * 0.35, -r * 0.45, 0, -r * 1.45);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,245,200,0.9)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.38, r * 0.34, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}



const CSS = `
/* THE HUB is a page of the hub, not a box over it: the stage stays (the canvas
   draws only its backdrop while the page is up: hud.js drawMenu), dimmed like
   the shop's, and the page is the menu's own ink on it (game/uitheme.js): thin
   wide-tracked type, a hairline under the selection, no fills, no rounded
   cards. Its content keeps to the middle column (HUB_PANEL), so the ads'
   'hubnews' banners still have the sides. */
.hub-root{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;
  background:rgba(8,9,15,.74);touch-action:auto;cursor:auto;padding:12px;padding-top:calc(12px + var(--cc-adband,0px));box-sizing:border-box;
  padding-left:calc(12px + var(--safe-area-inset-left,env(safe-area-inset-left,0px)));
  padding-right:calc(12px + var(--safe-area-inset-right,env(safe-area-inset-right,0px)));
  padding-bottom:calc(12px + var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#e8e8f0}
.hub-panel{position:relative;width:min(${HUB_PANEL.w}px,100%);height:min(${HUB_PANEL.h}px,100%);box-sizing:border-box;display:flex;flex-direction:column;
  background:transparent;overflow:hidden}
.hub-top{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(max-content,1fr);align-items:end;column-gap:16px;
  padding:clamp(6px,2.4vh,26px) 0 0;flex:none}
.hub-tabs{display:flex;align-items:flex-end;gap:calc(clamp(10px,4vh,44px) * var(--tk,1));white-space:nowrap}
/* the tabs: the main menu's row (PLAY  MODES  SHOP …), the one showing bright with its hairline */
.hub-tab{position:relative;padding:0 2px clamp(6px,1.2vh,12px);border:0;background:transparent;color:rgba(200,200,210,.5);font:inherit;
  font-weight:300;font-size:calc(clamp(15px,3.1vh,30px) * var(--tk,1));letter-spacing:.24em;cursor:pointer;white-space:nowrap;transition:color .15s}
.hub-tab::after{content:"";position:absolute;left:0;right:.24em;bottom:0;height:1px;background:#e8e8f0;transform:scaleX(0);transition:transform .2s}
.hub-tab:hover,.hub-tab:focus-visible{color:rgba(232,232,240,.85);outline:none}
.hub-tab:focus-visible::after{transform:scaleX(.6);background:rgba(232,232,240,.5)}
.hub-tab.on{color:#e8e8f0}
.hub-tab.on::after{transform:scaleX(1);background:#e8e8f0}
/* the count rides the tab's end: from its right edge, as its own em (11 px) doesn't grow with the tab's */
.hub-tab .dot{position:absolute;top:-.45em;left:calc(100% + 1px);min-width:18px;height:18px;border-radius:9px;background:#62d884;color:#0d0d14;font-size:11px;
  letter-spacing:0;line-height:18px;text-align:center;font-weight:800}
.hub-sp{min-width:0}
/* BACK, where the menu's own BACK is: the end of the row's line, quiet */
.hub-x{justify-self:end;margin-bottom:clamp(6px,1.2vh,12px);border:0;background:transparent;color:rgba(200,200,210,.55);cursor:pointer;padding:4px 2px;
  font:inherit;font-weight:300;font-size:clamp(12px,1.9vh,18px);letter-spacing:.3em;white-space:nowrap}
.hub-x:hover,.hub-x:focus-visible{color:#e8e8f0;outline:none;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:6px}
.hub-top::after{content:"";position:absolute;left:50%;bottom:-1px;width:min(560px,70%);height:1px;transform:translateX(-50%);
  background:linear-gradient(90deg,transparent,rgba(200,200,210,.2),transparent)}
.hub-body{flex:1;min-height:0;overflow:auto;padding:14px 18px 18px;overscroll-behavior:contain;container:hubbody/size}
/* a thin dark scrollbar (Firefox: the standard properties; Chrome would draw arrows with those) */
@supports not selector(::-webkit-scrollbar){.hub-body{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent}}
.hub-body::-webkit-scrollbar{width:8px}
.hub-body::-webkit-scrollbar-track{background:transparent}
.hub-body::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:4px}
.hub-body::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,.3)}
.hub-body::-webkit-scrollbar-button{display:none;height:0}
.hub-h{font-weight:400;font-size:13px;letter-spacing:.34em;color:rgba(200,200,210,.55);margin:0 0 10px;display:flex;align-items:baseline;gap:12px}
.hub-h b{color:#ffd35a;font-weight:500}
.hub-h span{margin-left:auto;font-size:12px;letter-spacing:.2em;color:rgba(200,200,210,.5);font-weight:400}
.hub-sec{margin:0 0 18px}
.hub-cards{display:flex;justify-content:center;gap:14px;margin:4px 0 6px;flex-wrap:nowrap}
.hub-card{position:relative;width:clamp(86px,16%,164px);aspect-ratio:252/408;flex:none}
.hub-card canvas{position:absolute;inset:-12%;width:124%;height:124%}
/* the tag hangs under its card, over the frame only (-4%: the face's last row ends 8% of the width above its
   foot), so the text stays whole. Wider than its card (most languages at 800x450) it wraps, the card + 10 wide
   at most (4 px between two), and the row below moves down for it; fitTag closes up a word that still runs
   long (keep-all: 先行プレビュー is one word, not 先行プレビュ + ー) */
.hub-tag{position:relative;z-index:1;margin-top:-4%;width:max-content;max-width:calc(100% + 10px);box-sizing:border-box;
  white-space:normal;word-break:keep-all;text-align:center;line-height:14px;font-weight:800;font-size:11px;letter-spacing:.12em;
  padding:3px 8px;border-radius:6px;background:#62d884;color:#0d0d14;opacity:0;transition:opacity .25s}
.hub-tag.dupe{background:rgba(255,255,255,.14);color:#e8e8f0}
.hub-tag.peek{background:#b98cff;color:#0d0d14}
.hub-tag.on{opacity:1}
.hub-cc{display:flex;flex-direction:column;align-items:center;flex:none;width:clamp(86px,min(17%,26cqh),190px)}
/* FREE CARDS sits in the middle of a tall panel (auto margins: safe when it scrolls) */
.hub-body[data-tab=today]{display:flex;flex-direction:column}
.hub-body[data-tab=today]>:first-child{margin-top:auto}
.hub-body[data-tab=today]>:last-child{margin-bottom:auto}
.hub-cc .hub-card{width:100%}
.hub-claimrow{display:flex;align-items:center;justify-content:center;gap:16px;min-height:48px}
/* in a row with a note (LET'S GO, the strip's CLAIM) the note gives up the room: a min-width
   lets a flex item shrink under its words (BẮT ĐẦU NÀO ran over its outline) */
.hub-go{flex:none;min-width:180px;height:48px;border-radius:0;border:1px solid rgba(255,211,90,.7);background:rgba(255,211,90,.06);color:#ffd35a;font:inherit;font-weight:400;
  font-size:16px;letter-spacing:.32em;cursor:pointer;padding:0 22px 0 calc(22px + .32em);white-space:nowrap}
.hub-go:hover,.hub-go:focus-visible{background:rgba(255,211,90,.16);border-color:#ffd35a;color:#ffe08a;outline:none}
.hub-btn{height:42px;border-radius:0;border:1px solid rgba(200,200,210,.3);background:transparent;color:#f2f2f5;font:inherit;font-weight:600;
  font-size:13px;letter-spacing:.14em;cursor:pointer;padding:0 16px}
.hub-btn:hover,.hub-btn:focus-visible{background:rgba(255,255,255,.08);outline:none}
.hub-note{font-size:13px;letter-spacing:.16em;color:rgba(200,200,210,.62);text-align:center;font-weight:400}
.hub-note b{color:#ffd35a;font-weight:500}
.hub-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:18px}
@media (max-width:700px){.hub-grid{grid-template-columns:1fr}}
.hub-streak{display:grid;grid-template-columns:repeat(6,1fr) 1.3fr;gap:8px;align-items:stretch}
.hub-day{position:relative;display:flex;flex-direction:column;align-items:center;border:1px solid rgba(255,211,90,.18);border-radius:0;
  padding:8px 4px 10px;background:rgba(12,13,20,.55);min-width:0;
  height:clamp(132px,34cqh,300px);box-sizing:border-box;opacity:.72}
/* on a touch screen never shorter than its words (a phone's short page: +30
   sank under CLAIM, CrazyGames' review of build 16). Not with a mouse: a
   short desktop window (800x450) takes the few px off the pictures instead
   (--hub-trim), and the page never scrolls */
@media (pointer:coarse){.hub-day{min-height:min-content}}
.hub-day i{display:block;font-style:normal;font-size:12px;letter-spacing:.26em;color:rgba(200,200,210,.6);font-weight:400;white-space:nowrap}
.hub-day canvas{display:block;width:100%;flex:1;min-height:0;margin:4px 0}
.hub-amt{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:20px;width:100%;padding:0 3px;box-sizing:border-box}
.hub-amt b{display:block;font-size:clamp(14px,2.6vh,20px);font-weight:800;letter-spacing:.04em;white-space:nowrap;line-height:1.05}
.hub-amt .c{color:#ffd35a}
.hub-amt .s{color:#c9a8ff}
.hub-amt .p{color:#e8e8f0;font-size:clamp(11px,2vh,14px);letter-spacing:.08em;max-width:100%;white-space:normal;text-align:center;overflow:hidden}
.hub-day.done{opacity:1;border-color:rgba(98,216,132,.45);background:rgba(98,216,132,.05)}
.hub-day.done canvas{opacity:.6}
.hub-day.done::after{content:"✓";position:absolute;left:-9px;top:-9px;transform:rotate(-10deg);width:28px;height:28px;border-radius:50%;
  background:#62d884;color:#0d0d14;font-size:17px;font-weight:900;line-height:28px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.45)}
.hub-day.now{opacity:1;border:1px solid #ffd35a;background:rgba(255,211,90,.07);
  box-shadow:0 0 0 1px rgba(255,211,90,.3),0 14px 40px rgba(255,226,150,.12)}
.hub-day.now i{color:#ffd35a}
.hub-day.now:has(.hub-today){padding-top:13px}
.hub-today{position:absolute;top:0;left:50%;transform:translate(-50%,-50%);background:#0c0d14;color:#ffd35a;font-size:11px;font-weight:500;
  letter-spacing:.26em;padding:1px 8px;border-radius:0;white-space:nowrap}
.hub-day.jack{opacity:1;border-color:rgba(185,140,255,.6);background:rgba(185,140,255,.08);
  animation:hubjack 2.4s ease-in-out infinite}
.hub-day.jack i{color:#e0ccff}
.hub-day.jack.now{border-color:#ffd35a}
@keyframes hubjack{0%,100%{box-shadow:0 0 10px rgba(185,140,255,.35)}50%{box-shadow:0 0 26px rgba(185,140,255,.7)}}
@media (prefers-reduced-motion:reduce){.hub-day.jack{animation:none}}
/* the pack's ribbon names it; the words under it only where the tile is too narrow to read the ribbon */
.hub-day{container:hubday/inline-size}
@container hubday (min-width:128px){.hub-amt .p{display:none}}
.hub-day.claim{cursor:pointer;animation:hubclaim 1.3s ease-in-out infinite}
@keyframes hubclaim{0%,100%{box-shadow:0 0 14px rgba(255,211,90,.35),0 0 0 1px rgba(255,211,90,.3) inset;transform:scale(1)}
  50%{box-shadow:0 0 34px rgba(255,211,90,.8),0 0 0 1px rgba(255,211,90,.5) inset;transform:scale(1.03)}}
@media (prefers-reduced-motion:reduce){.hub-day.claim{animation:none}}
/* CLAIM straddles the tile's bottom edge (as TODAY does its top), so the picture keeps its room;
   on TODAY's dark ground, or the edge runs through the word */
.hub-go.hub-claim{position:absolute;left:50%;bottom:-15px;transform:translateX(-50%);z-index:2;min-width:78%;max-width:calc(100% + 6px);
  height:32px;padding:0 10px;font-size:14px;letter-spacing:.12em;white-space:nowrap;box-shadow:0 3px 12px rgba(0,0,0,.55);
  background:linear-gradient(rgba(255,211,90,.06),rgba(255,211,90,.06)),#0c0d14}
.hub-go.hub-claim:hover,.hub-go.hub-claim:focus-visible{background:linear-gradient(rgba(255,211,90,.16),rgba(255,211,90,.16)),#0c0d14}
.hub-streak.has-claim{margin-bottom:18px}
.hub-day.claim{padding-bottom:19px}
.hub-got{position:absolute;left:50%;top:40%;transform:translate(-50%,0);font-weight:900;font-size:22px;color:#ffd35a;white-space:nowrap;
  text-shadow:0 2px 8px rgba(0,0,0,.7);pointer-events:none;animation:hubgot 1.6s ease-out forwards}
@keyframes hubgot{0%{opacity:0;transform:translate(-50%,10px) scale(.8)}15%{opacity:1;transform:translate(-50%,0) scale(1.1)}
  70%{opacity:1}100%{opacity:0;transform:translate(-50%,-46px) scale(1)}}
.hub-cstrip{display:flex;align-items:center;justify-content:center;gap:22px;margin:0 auto 18px;padding:10px 18px;border-radius:0;max-width:760px;
  border:0;border-top:1px solid rgba(255,211,90,.45);border-bottom:1px solid rgba(255,211,90,.45);background:rgba(255,211,90,.05);animation:hubclaim2 1.6s ease-in-out infinite}
@keyframes hubclaim2{0%,100%{background:rgba(255,211,90,.04)}50%{background:rgba(255,211,90,.12)}}
@media (prefers-reduced-motion:reduce){.hub-cstrip{animation:none}}
.hub-cstrip .tx{font-size:14px;letter-spacing:.2em;color:#e8e8f0;font-weight:400}
.hub-cstrip .tx b{color:#ffd35a}
.hub-cstrip .hub-go{min-width:150px;height:42px}
.hub-dstrip{gap:14px}
.hub-dstrip .hub-go{min-width:170px}
.hub-dpair{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:center}
.hub-dstrip .hub-dnote{color:#ffbe96;letter-spacing:.12em}
@container hubbody (max-height:540px){
  .hub-cstrip{padding:5px 12px;margin-bottom:10px;gap:14px}
  .hub-cstrip .tx{font-size:12px}
  .hub-cstrip .hub-go{height:32px;min-width:120px;font-size:13px}
  .hub-dstrip .hub-go{min-width:130px}
}
.hub-sline{margin:10px 0 0;font-size:13px;letter-spacing:.08em;color:#b4b4c2;line-height:1.45}
.hub-sline b{color:#ffd35a;font-weight:600}
.hub-ch{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)}
.hub-ch:last-child{border-bottom:0}
.hub-ch .tx{flex:1;min-width:0;font-weight:400;font-size:14px;letter-spacing:.14em}
.hub-ch .bar{height:2px;border-radius:0;background:rgba(255,255,255,.1);margin-top:7px;overflow:hidden}
.hub-ch .bar i{display:block;height:100%;background:#5abeff;border-radius:0}
.hub-ch.done .bar i{background:#62d884}
.hub-ch .n{min-width:84px;text-align:right;font-size:13px;color:#b4b4c2;letter-spacing:.06em;white-space:nowrap;font-variant-numeric:tabular-nums}
.hub-ch.done .n{color:#62d884}
.hub-chest{display:flex;align-items:center;gap:12px;margin-top:10px;padding:8px 12px;border:0;border-top:1px solid rgba(255,211,90,.3);border-bottom:1px solid rgba(255,211,90,.3);border-radius:0;background:rgba(255,211,90,.04)}
.hub-chest canvas{width:30px;height:42px;flex:none}
.hub-chest .tx{flex:1;min-width:0;font-size:13px;letter-spacing:.08em;color:#e8e8f0}
.hub-chest .tx b{color:#ffd35a;font-weight:700}
.hub-chest .sub{font-size:12px;color:#9a9aab;margin-top:3px}
.hub-chest .n{font-size:13px;color:#ffd35a;font-variant-numeric:tabular-nums;white-space:nowrap}
.hub-chest.done{border-color:rgba(98,216,132,.45);background:rgba(98,216,132,.07)}
.hub-ch .tier{display:inline-block;font-size:10px;font-weight:500;letter-spacing:.2em;padding:1px 6px;border-radius:0;margin-right:8px;vertical-align:1px;border:1px solid}
.hub-ch .tier.easy{color:#62d884;border-color:rgba(98,216,132,.45)}
.hub-ch .tier.medium{color:#5abeff;border-color:rgba(90,190,255,.45)}
.hub-ch .tier.grind{color:#ff9a4a;border-color:rgba(255,154,74,.5)}
.hub-ch .tx .cp{float:right;margin-left:8px;font-size:11px;font-weight:600;color:#7fe0c4;letter-spacing:.08em}
.hub-ch.done .tx .cp{color:#62d884}
.hub-chest .cp{color:#7fe0c4;font-weight:700}
.hub-sec.hub-daily{display:flex;flex-direction:column}
.hub-spend{margin-top:auto;padding-top:12px;display:flex;justify-content:flex-end}
.hub-spend .hub-go{font-size:12px;height:30px;padding:0 14px;letter-spacing:.24em}
/* a short panel: tighter rows so the STREAK view still fits */
@container hubbody (max-height:720px){
  .hub-ch{padding:5px 0}
  .hub-ch .bar{margin-top:4px}
  .hub-sline{margin-top:6px;line-height:1.35}
  .hub-day{height:calc(clamp(118px,24cqh,236px) - var(--hub-trim,0px));padding:6px 4px 7px}
}
/* a short page (CrazyGames' embed sizes, 1024x624, a banner under it): STREAK whole, never scrolled.
   The week one short row (the reward small, a pack's name on one line), the line under it in small type,
   the headers on one line, each challenge its words and count on one line with its bar and STARS on a
   short one under them, the chest in small type. Full HD keeps the rest */
@container hubbody (max-height:600px){
  .hub-body[data-tab=streak] .hub-h{margin-bottom:4px;font-size:11px;letter-spacing:.16em}
  .hub-body[data-tab=streak] .hub-h span{font-size:10px;letter-spacing:.08em;white-space:nowrap}
  .hub-body[data-tab=streak] .hub-sec{margin-bottom:6px}
  .hub-streak{gap:6px}
  .hub-day{height:calc(clamp(64px,calc(64px + (100cqh - 353px) * .7),132px) - var(--hub-trim,0px));padding:4px 3px 5px}
  .hub-day i{font-size:10px;letter-spacing:.18em}
  .hub-day canvas{margin:2px 0}
  .hub-amt{min-height:0;gap:1px;padding:0}
  .hub-amt b{font-size:13px}
  .hub-body .hub-amt .p{display:block;width:100%;font-size:10px;letter-spacing:.04em;white-space:nowrap;text-overflow:ellipsis}
  .hub-day.now:has(.hub-today){padding-top:8px}
  .hub-today{font-size:9px;letter-spacing:.18em;padding:0 5px}
  .hub-day.done::after{left:-6px;top:-6px;width:18px;height:18px;font-size:11px;line-height:18px}
  .hub-go.hub-claim{height:22px;bottom:-10px;font-size:12px;min-width:92%}
  .hub-streak.has-claim{margin-bottom:11px}
  .hub-day.claim{padding-bottom:12px}
  .hub-got{font-size:16px}
  .hub-sline{margin-top:5px;font-size:11px;line-height:1.3}
  .hub-sline br{display:none}
  .hub-sline>span::after{content:" "}
  .hub-grid{gap:14px}
  .hub-ch{padding:clamp(2px,calc(2px + (100cqh - 353px) * .04),7px) 0 clamp(1px,calc(1px + (100cqh - 353px) * .04),6px);gap:8px;align-items:flex-start}
  .hub-ch .tx{display:flex;flex-wrap:wrap;align-items:center;font-size:12px;letter-spacing:.1em;line-height:1.15}
  .hub-ch .tx::after{content:"";order:1;flex-basis:100%}
  .hub-ch .tier{font-size:9px;letter-spacing:.14em;padding:0 4px;margin:0;margin-inline-end:6px}
  .hub-ch .bar{order:2;flex:1 1 0;min-width:30px;margin:0}
  .hub-ch .tx .cp{order:3;float:none;margin:0;margin-inline-start:8px;font-size:10px;line-height:10px}
  .hub-ch .n{min-width:0;font-size:11px;line-height:14px}
  .hub-chest{margin-top:4px;padding:2px 8px;gap:8px}
  .hub-chest canvas{width:18px;height:25px}
  .hub-chest .tx{font-size:11px;line-height:1.25}
  .hub-chest .tx>div{display:inline}
  .hub-chest .sub{margin:0;margin-inline-start:8px;font-size:10px}
  .hub-chest .n{font-size:11px}
  .hub-spend{padding-top:6px}
  .hub-spend .hub-go{height:24px;font-size:11px}
}
.hub-unread{display:inline-block;width:8px;height:8px;border-radius:50%;background:#5abeff;margin-right:9px;vertical-align:3px}
.hub-back{margin:0 0 12px}
kbd.hub-k{display:inline-block;min-width:22px;padding:1px 7px;border:1px solid rgba(255,255,255,.35);border-bottom-width:3px;border-radius:6px;
  font:inherit;font-weight:700;font-size:.85em;letter-spacing:.06em;color:#fff;background:rgba(255,255,255,.06);text-align:center;margin:0 1px}
.hn-list,.hn-read{max-width:760px;margin:0 auto}
.hn-item{padding:0 0 22px;margin:0 0 22px;border-bottom:1px solid rgba(255,255,255,.09)}
.hn-item:last-child{border-bottom:0;margin-bottom:0}
.hn-hero{display:block;width:100%;aspect-ratio:32/11;padding:0;border:1px solid rgba(255,211,90,.22);border-radius:0;overflow:hidden;cursor:pointer;background:#0b0b11;position:relative}
.hn-hero:hover,.hn-hero:focus-visible{border-color:rgba(255,211,90,.6);outline:none}
.hn-hero img,.hn-bigh img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.hn-title{font-size:22px;font-weight:400;color:#f2f2f5;line-height:1.3;margin:12px 0 3px;letter-spacing:.04em}
.hn-meta{font-size:13px;color:#82828f;letter-spacing:.03em}
.hn-prev{margin-left:10px;padding:1px 6px;border-radius:0;background:rgba(255,211,90,.15);color:#ffd35a;font-size:11px;font-weight:700;letter-spacing:.1em}
.hn-ex{font-size:15px;line-height:1.55;color:#bdbdc9;margin:9px 0 12px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
.hn-more{height:34px;padding:0 16px 0 calc(16px + .26em);border-radius:0;border:1px solid rgba(200,200,210,.3);background:transparent;color:#e8e8f0;
  font:inherit;font-weight:400;font-size:13px;letter-spacing:.26em;cursor:pointer}
.hn-more:hover,.hn-more:focus-visible{background:rgba(255,255,255,.07);border-color:rgba(232,232,240,.7);outline:none}
.hn-bigh{width:100%;aspect-ratio:32/11;border-radius:0;border:1px solid rgba(255,211,90,.22);box-sizing:border-box;overflow:hidden;background:#0b0b11;position:relative;margin:0 0 14px}
.hn-rtitle{font-size:28px;font-weight:300;color:#f2f2f5;line-height:1.25;margin:0 0 4px;letter-spacing:.01em}
.hn-frame{margin:14px 0 0;min-height:60px}
.hn-frame iframe{display:block;width:100%;border:0;background:transparent;color-scheme:dark}
/* short windows: the banner sits beside the text, as a store's compact list does */
@media (max-height:640px){
  .hn-item{display:grid;grid-template-columns:minmax(0,42%) minmax(0,1fr);column-gap:18px;align-items:start;padding-bottom:16px;margin-bottom:16px}
  .hn-item>*:not(.hn-hero){grid-column:2}
  .hn-hero{grid-column:1;grid-row:1/span 4;align-self:start}
  .hn-title{margin-top:0;font-size:18px}
  .hn-ex{font-size:14px;margin:6px 0 10px}
  .hn-more{justify-self:start}
  .hn-bigh{max-width:62%;margin-left:auto;margin-right:auto}
  .hn-rtitle{font-size:22px}
  .hn-item:not(:has(.hn-hero)){display:block}
}
.hub-empty{padding:40px 10px;text-align:center;color:rgba(200,200,210,.6);letter-spacing:.24em;font-size:14px;font-weight:300}
.hub-banner{margin:0 0 14px;padding:9px 14px;border-radius:0;background:rgba(200,140,255,.06);border:0;border-top:1px solid rgba(200,140,255,.35);
  border-bottom:1px solid rgba(200,140,255,.35);font-weight:400;font-size:14px;letter-spacing:.2em;text-align:center;color:#e6d4ff}
`;

function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
}

function canShow() {
    return typeof document !== 'undefined' && !!document.body && typeof document.createElement === 'function';
}

function ensureCss() {
    if (document.getElementById('hub-css')) return;
    const st = el('style');
    st.id = 'hub-css';
    st.textContent = CSS;
    document.head.appendChild(st);
}

function dpr() {
    try {
        return Math.min(2, window.devicePixelRatio || 1);
    } catch (e) {
        return 1;
    }
}


function richText(parent, text) {
    const re = /\*\*(.+?)\*\*|\[([^\]\n]{1,14})\]/g;
    let last = 0,
        m;
    const s = String(text || '');
    while ((m = re.exec(s))) {
        if (m.index > last) parent.appendChild(document.createTextNode(s.slice(last, m.index)));
        if (m[1] != null) parent.appendChild(el('b', '', m[1]));
        else parent.appendChild(el('kbd', 'hub-k', m[2]));
        last = re.lastIndex;
    }
    if (last < s.length) parent.appendChild(document.createTextNode(s.slice(last)));
    return parent;
}




function cardSlot(id, faceUp = true) {
    const card = cardById(id);
    const wrap = el('div', 'hub-card');
    const cv = el('canvas');
    wrap.appendChild(cv);
    const rgb = rarityRgb(card && card.rarity);
    const slot = {
        el: wrap,
        cv,
        card,
        rgb,
        flip: faceUp ? 1 : 0,
        from: faceUp ? 1 : 0,
        to: faceUp ? 1 : 0,
        at: 0,
        dur: 0.5,
        glow: 0
    };
    return slot;
}

function sizeCanvas(cv) {
    const r = cv.getBoundingClientRect();
    const k = dpr();
    const w = Math.max(2, Math.round(r.width * k)),
        h = Math.max(2, Math.round(r.height * k));
    if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
    }
    return {
        w,
        h
    };
}






function fitTag(tag) {
    const st = tag.style;
    st.letterSpacing = st.fontSize = st.paddingLeft = st.paddingRight = '';
    for (const [ls, fs, pad] of [
            ['.06em', '', ''],
            ['0', '', '5px'],
            ['0', '10px', '5px'],
            ['0', '9px', '4px']
        ]) {
        if (tag.scrollWidth <= tag.clientWidth + 0.5) return;
        st.letterSpacing = ls;
        st.fontSize = fs;
        st.paddingLeft = st.paddingRight = pad;
    }
}

function paintSlot(s, tm) {
    const {
        w,
        h
    } = sizeCanvas(s.cv);
    if (s.tag && s.tagFor !== w) {
        s.tagFor = w;
        fitTag(s.tag);
    }
    const ctx = s.cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const s0 = (w / 1.24) / CARD_BOX.w;
    let u = 1;
    if (s.dur > 0 && s.at > 0) u = Math.max(0, Math.min(1, (tm - s.at) / s.dur));
    const f = s.from + (s.to - s.from) * (u * u * (3 - 2 * u));
    s.flip = f;
    const ang = f * Math.PI;
    const sx = Math.abs(Math.cos(ang)) || 0.001;
    const face = ang > Math.PI / 2;

    const land = face && u >= 1 && s.at > 0 ? Math.max(0, 1 - (tm - s.at - s.dur) / 0.8) : 0;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    if (land > 0 || (face && s.card && s.card.rarity === 'rare')) {
        const a = face && s.card && s.card.rarity === 'rare' ? 0.18 + 0.1 * Math.sin(tm * 2.4) + land * 0.5 : land * 0.45;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.62);
        g.addColorStop(0, `rgba(${s.rgb},${a})`);
        g.addColorStop(1, `rgba(${s.rgb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(-w / 2, -h / 2, w, h);
    }
    const pop = 1 + land * 0.06;
    ctx.scale(s0 * sx * pop, s0 * pop);
    ctx.translate(-CARD_BOX.w / 2, -CARD_BOX.h / 2);
    try {

        if (face) drawCardFace(ctx, s.card, `rgb(${s.rgb})`, s.rgb, tm, FACE_READ_CSS / (s0 / dpr()), true);
        else drawCardBack(ctx, tm, s.rgb, backArt(s.card) || 'common', s.glow);
    } catch (e) {}
    ctx.restore();
}


function packCanvas(tier) {
    const cv = el('canvas');
    cv._paint = (tm) => {
        const {
            w,
            h
        } = sizeCanvas(cv);
        const ctx = cv.getContext('2d');
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const ph = h,
            pw = ph * (PACK_W / PACK_H);
        try {
            drawPackArt(ctx, (w - pw) / 2, 0, pw, ph, tier, tm, ph >= 70 ? undefined : {
                mark: false
            });
        } catch (e) {}
    };
    return cv;
}






function rewardCanvas(r, i, len) {
    const cv = el('canvas');
    cv._paint = (tm) => {
        const {
            w,
            h
        } = sizeCanvas(cv);
        const ctx = cv.getContext('2d');
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const hasC = r.coins > 0,
            hasS = r.souls > 0;
        try {
            if (i === len) sparkle(ctx, w, h, tm);
            if (r.pack && packById(r.pack)) {
                const extra = hasS || hasC;
                const ph = Math.min(h * (extra ? 0.86 : 0.94), (w * (extra ? 0.6 : 0.86)) * (PACK_H / PACK_W));
                const pw = ph * (PACK_W / PACK_H);
                const px = extra ? w * 0.08 : (w - pw) / 2;
                drawPackArt(ctx, px, extra ? h * 0.02 : (h - ph) / 2, pw, ph, r.pack, tm);
                const rr = Math.min(w * 0.15, h * 0.16);
                if (hasS) soulPile(ctx, w - rr * 1.25, h - rr * 1.05, rr, r.souls, tm, true);
                else if (hasC) coinPile(ctx, w - rr * 1.3, h * 0.94, rr, r.coins, tm);
            } else if (hasC && hasS) {
                coinPile(ctx, w * 0.3, h * 0.92, Math.min(w * 0.17, h * 0.14), r.coins, tm);
                soulPile(ctx, w * 0.7, h * 0.5, Math.min(w * 0.19, h * 0.19), r.souls, tm, true);
            } else if (hasC) coinPile(ctx, w / 2, h * 0.9, Math.min(w * 0.21, h * 0.17), r.coins, tm);
            else if (hasS) soulPile(ctx, w / 2, h * 0.55, Math.min(w * 0.24, h * 0.24), r.souls, tm);
        } catch (e) {}
    };
    return cv;
}


function coinPile(ctx, cx, by, r, n, tm) {
    const tokens = Math.max(2, Math.min(15, Math.round(n / 7)));
    const stacks = tokens <= 5 ? 1 : tokens <= 10 ? 2 : 3;
    const th = r * 0.36;

    const spots = stacks === 1 ? [
        [0, 0]
    ] : stacks === 2 ? [
        [-0.6, -0.1],
        [0.6, 0]
    ] : [
        [-1.1, -0.15],
        [1.1, -0.15],
        [0, 0.1]
    ];
    const per = Math.ceil(tokens / stacks);
    let left = tokens,
        top = by;
    spots.forEach(([ox, oy], k) => {
        const c = Math.max(1, Math.min(k === spots.length - 1 ? left : per, left));
        left -= c;
        const x = cx + ox * r,
            base = by + oy * r;
        for (let j = 0; j < c; j++) {
            const y = base - j * th;
            ctx.fillStyle = '#9a6d1e';
            ctx.beginPath();
            ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI);
            ctx.fill();
            ctx.fillRect(x - r, y - th, r * 2, th);
            ctx.strokeStyle = 'rgba(70,45,10,0.5)';
            ctx.lineWidth = Math.max(1, r * 0.05);
            ctx.beginPath();
            ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI);
            ctx.stroke();
        }
        const ty = base - c * th;
        ctx.fillStyle = '#ffd35a';
        ctx.beginPath();
        ctx.ellipse(x, ty, r, r * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(120,80,20,0.6)';
        ctx.lineWidth = Math.max(1, r * 0.1);
        ctx.beginPath();
        ctx.ellipse(x, ty, r * 0.62, r * 0.26, 0, 0, Math.PI * 2);
        ctx.stroke();
        top = Math.min(top, ty);
    });

    coinIcon(ctx, cx + r * 0.15, top - r * 0.75, r * 0.8, tm);
}


function soulPile(ctx, cx, cy, r, n, tm, tight) {
    const k = n >= 25 ? 3 : n >= 10 ? 2 : 1;
    const sp = tight ? 0.7 : 0.95;
    const bob = (o) => Math.sin(tm * 2.2 + o) * r * 0.08;
    if (k >= 3) drawSoul(ctx, cx + r * sp, cy - r * 0.9 + bob(2), r * 0.58);
    if (k >= 2) drawSoul(ctx, cx - r * sp, cy - r * (tight ? 1.5 : 0.7) + bob(1), r * 0.66);
    drawSoul(ctx, cx, cy + bob(0), r);
}


function sparkle(ctx, w, h, tm) {
    for (let k = 0; k < 6; k++) {
        const a = (Math.sin(tm * 2 + k * 1.7) + 1) / 2;
        if (a < 0.4) continue;
        const x = w * (0.1 + ((k * 0.37) % 0.8)),
            y = h * (0.08 + ((k * 0.53) % 0.8)),
            s = h * 0.03 * a;
        ctx.fillStyle = `rgba(255,236,170,${a * 0.9})`;
        ctx.beginPath();
        ctx.moveTo(x, y - s * 2);
        ctx.lineTo(x + s * 0.5, y - s * 0.5);
        ctx.lineTo(x + s * 2, y);
        ctx.lineTo(x + s * 0.5, y + s * 0.5);
        ctx.lineTo(x, y + s * 2);
        ctx.lineTo(x - s * 0.5, y + s * 0.5);
        ctx.lineTo(x - s * 2, y);
        ctx.lineTo(x - s * 0.5, y - s * 0.5);
        ctx.closePath();
        ctx.fill();
    }
}








export function openHub(game, {
    tab = 'today',
    post = '',
    from = 'tile',
    test = false
} = {}) {
    if (H.ui || !canShow()) return false;
    ensureCss();
    H.test = test;
    try {
        track(from === 'auto' ? 'daily_show' : 'hub_open', {
            from,
            tab,
            seen: seenToday() ? 1 : 0
        });
    } catch (e) {}

    const root = el('div', 'hub-root');
    root.setAttribute('data-freetext', '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    for (const ev of ['mousedown', 'pointerdown', 'wheel', 'touchstart']) root.addEventListener(ev, (e) => e.stopPropagation(), {
        passive: true
    });
    const panel = el('div', 'hub-panel');
    root.appendChild(panel);
    const top = el('div', 'hub-top');
    const tToday = el('button', 'hub-tab', dailyOn() ? t('FREE CARDS') : t('TODAY'));
    const tStreak = el('button', 'hub-tab', dailyOn() ? t('STREAK') : t('CHALLENGES'));
    const tMaps = el('button', 'hub-tab', t('MAPS'));
    const tNews = el('button', 'hub-tab', t('NEWS'));
    const x = el('button', 'hub-x', t('BACK'));
    x.setAttribute('aria-label', t('CLOSE'));

    let mapsOn = tab === 'maps';
    try {
        mapsOn = mapsOn || !!dmTile();
    } catch (e) {}
    const tabs = el('div', 'hub-tabs');
    if (dailyOn()) tabs.append(tToday);
    tabs.append(tStreak);
    if (mapsOn) tabs.append(tMaps);
    tabs.append(tNews);
    top.append(el('div', 'hub-sp'), tabs, x);
    const body = el('div', 'hub-body');
    panel.append(top, body);

    const ui = {
        root,
        body,
        game,
        tab: '',
        open: tab,
        slots: [],
        paints: [],
        raf: 0,
        t0: 0,
        tm: 0,
        from,
        hasMaps: mapsOn,
        top,
        tabs,
        x,
        tw: 0,
        close: (why = 'x') => close(why),
    };
    H.ui = ui;

    function setDot() {
        const n = unreadCount();
        tNews.textContent = t('NEWS');
        if (n > 0) tNews.appendChild(el('span', 'dot', String(Math.min(9, n))));
    }

    function show(which, postId = '') {
        ui.tab = which;
        ui.slots = [];
        ui.paints = [];
        ui.onTick = null;
        body.textContent = '';
        body.scrollTop = 0;
        body.dataset.tab = which;
        if (which === 'today' && !dailyOn()) which = ui.tab = 'streak';
        tToday.classList.toggle('on', which === 'today');
        tStreak.classList.toggle('on', which === 'streak');
        tMaps.classList.toggle('on', which === 'maps');
        tNews.classList.toggle('on', which === 'news' || which === 'post');
        if (which === 'today') renderToday(ui);
        else if (which === 'streak') renderStreakTab(ui);
        else if (which === 'maps') renderMaps(ui);
        else if (postId) renderPost(ui, postId, () => show('news'));
        else renderNews(ui, (id) => show('post', id));
        setDot();
    }
    ui.show = show;
    tToday.addEventListener('click', () => show('today'));
    tStreak.addEventListener('click', () => show('streak'));
    tMaps.addEventListener('click', () => show('maps'));
    tNews.addEventListener('click', () => show('news'));
    x.addEventListener('click', () => close('x'));
    root.addEventListener('click', (e) => {
        if (e.target === root) close('outside');
    });
    root.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' || (e.key === 'Backspace' && ui.tab === 'post')) {
            e.preventDefault();
            e.stopPropagation();
            if (ui.tab === 'post') show('news');
            else close('esc');
        }
    });

    onFeed(() => {
        if (H.ui === ui && ui.tab !== 'post') show(ui.tab);
    });
    onNews(() => {
        if (H.ui !== ui) return;
        if (ui.tab === 'news') show('news');
        else if (ui.tab === 'post' && ui.waitPost) show('post', ui.waitPost);
        else setDot();
    });
    try {
        pollNews(true);
    } catch (e) {}

    document.body.appendChild(root);
    show(tab === 'news' && post ? 'post' : tab, post);
    try {
        (body.querySelector('.hub-go, .dm-opt:not([disabled])') || top.querySelector('.hub-tab.on') || tNews).focus({
            preventScroll: true
        });
    } catch (e) {}


    const tick = (now) => {
        if (H.ui !== ui) return;
        if (!ui.t0) ui.t0 = now;
        ui.tm = (now - ui.t0) / 1000;
        for (const s of ui.slots) {
            try {
                if (s.cv.isConnected) paintSlot(s, ui.tm);
            } catch (e) {}
        }
        for (const cv of ui.paints) {
            try {
                if (cv.isConnected) cv._paint(ui.tm);
            } catch (e) {}
        }

        if (ui.onTick) {
            try {
                ui.onTick(ui.tm);
            } catch (e) {}
        }
        adRoom(ui);
        fitTabs(ui);
        ui.raf = requestAnimationFrame(tick);
    };
    ui.raf = requestAnimationFrame(tick);
    return true;
}







function fitTabs(ui) {
    const w = ui.top.clientWidth;
    if (!w || w === ui.tw) return;
    ui.tw = w;
    const room = () => w - 2 * (ui.x.offsetWidth + 16);
    let k = 1;
    ui.top.style.setProperty('--tk', '1');
    while (k > 0.56 && ui.tabs.scrollWidth > room()) {
        k -= 0.04;
        ui.top.style.setProperty('--tk', k.toFixed(2));
    }
}








function adRoom(ui) {
    const pb = HUB_PANEL.pad;

    if (ui.pb !== pb) {
        ui.pb = pb;
        ui.root.style.paddingBottom = `calc(${pb}px + var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)))`;
    }
}

function close(why) {
    const ui = H.ui;
    if (!ui) return;
    H.ui = null;
    try {
        cancelAnimationFrame(ui.raf);
    } catch (e) {}
    try {
        ui.root.remove();
    } catch (e) {}
    try {
        if (ui.onClose) ui.onClose();
    } catch (e) {}
    try {
        track('hub_close', {
            why,
            tab: ui.tab,
            from: ui.from
        });
    } catch (e) {}
}


export function closeHub() {
    close('away');
}



function renderToday(ui) {
    const b = ui.body;
    const feed = dailyToday();

    const first = dailyOn() && !seenToday();
    let streak = null;
    if (dailyOn()) {
        try {
            streak = noteSeen(ui.from === 'auto' ? 'popup' : 'hub');
        } catch (e) {
            streak = null;
        }
    }
    if (feed.note) b.appendChild(el('div', 'hub-banner', feed.note));
    if (dailyOn() && streakClaimable()) b.appendChild(claimStrip(ui));
    else if (dailyOn() && adStreakOn()) b.appendChild(doubleStrip(ui));
    if (dailyOn()) renderCards(ui, b, first, streak);
    renderYesterday(ui);
}






function renderYesterday(ui) {
    const put = (box) => {
        if (H.ui !== ui || ui.tab !== 'today' || !box || !box.yesterdayEl) return;
        const y = box.yesterdayEl(ui, {
            el,
            richText
        }, ui.hasMaps ? () => ui.show('maps') : null);
        if (!y) return;
        ui.body.appendChild(y.el);
        const prev = ui.onTick;
        ui.onTick = (tm) => {
            if (prev) prev(tm);
            y.tick(tm);
        };
    };
    const box = dmBox();
    if (box) {
        put(box);
        return;
    }
    if (!dailyMaps()) return;
    loadBox().then(put, () => {});
}





function renderMaps(ui) {
    const box = dmBox();
    if (box) {
        box.renderMapsTab(ui, {
            el,
            richText
        });
        return;
    }
    ui.body.appendChild(el('div', 'hub-empty', t('LOADING…')));
    loadBox().then(() => {
        if (H.ui !== ui || ui.tab !== 'maps') return;
        ui.show('maps');
        try {
            const a = document.activeElement;
            const f = ui.body.querySelector('.dm-opt:not([disabled])');
            if (f && (!a || a === document.body || !ui.body.contains(a))) f.focus({
                preventScroll: true
            });
        } catch (e) {}
    }, () => {
        if (H.ui !== ui || ui.tab !== 'maps') return;
        ui.body.textContent = '';
        ui.body.appendChild(el('div', 'hub-empty', t("CAN'T REACH THE MAP VOTE. CHECK YOUR CONNECTION.")));
    });
}


function renderStreakTab(ui) {
    const b = ui.body;
    const dbl = dailyOn() && adStreakOn() ? doubleStrip(ui) : null;
    if (dbl) b.appendChild(dbl);
    if (dailyOn()) b.appendChild(renderStreak(ui));
    const grid = el('div', 'hub-grid');
    grid.append(renderChallenges(ui), renderWeekly(ui));
    b.appendChild(grid);




    setTimeout(() => {
        const row = b.querySelector('.hub-streak');
        if (!row || !row.isConnected) return;


        if (dbl && dbl.isConnected && b.scrollHeight - b.clientHeight > 12) dbl.remove();
        const over = b.scrollHeight - b.clientHeight;
        if (over > 0) row.style.setProperty('--hub-trim', Math.min(over, 12) + 'px');
    }, 0);
}






function renderCards(ui, b, first, streak) {
    const sec = el('div', 'hub-sec');
    const h = el('div', 'hub-h');
    h.append(el('b', '', t("TODAY'S FREE CARDS")), document.createTextNode(t('TRY THEM OUT')));
    h.appendChild(el('span', '', t('ENDS IN {time}', {
        time: fmtLeft(msToReset())
    })));
    sec.appendChild(h);
    const row = el('div', 'hub-cards');
    const list = trialView();
    const t0 = ui.tm + 0.35;
    list.forEach((c, i) => {
        const col = el('div', 'hub-cc');
        const s = cardSlot(c.id, !first);
        s.tag = el('div', 'hub-tag');
        s.tag.textContent = c.owned ? t('OWNED') : c.peek ? t('SNEAK PEEK') : t('FREE TODAY');
        if (c.owned) s.tag.classList.add('dupe');
        else if (c.peek) s.tag.classList.add('peek');
        s.glow = 0.25;
        if (first) {

            const last = i === list.length - 1;
            s.from = 0;
            s.to = 1;
            s.at = t0 + i * 0.32 + (last ? 0.25 : 0);
            s.dur = last ? 0.7 : 0.45;
            setTimeout(() => {
                try {
                    s.tag.classList.add('on');
                } catch (e) {}
            }, (s.at - ui.tm + s.dur) * 1000);
        } else s.tag.classList.add('on');
        col.append(s.el, s.tag);
        row.appendChild(col);
        ui.slots.push(s);
    });
    sec.appendChild(row);
    const act = el('div', 'hub-claimrow');
    const note = el('div', 'hub-note');
    note.appendChild(richText(el('span'), t('**THEY ARE IN YOUR MATCHES UNTIL MIDNIGHT.** 5 NEW ONES TOMORROW.')));

    const go = el('button', 'hub-go', t("LET'S GO"));
    go.addEventListener('click', () => letsGo(ui));
    act.append(note, go);
    sec.appendChild(act);
    b.appendChild(sec);
}


function claimStrip(ui) {
    const sv = streakView();
    const r = streakReward();
    const strip = el('div', 'hub-cstrip');
    const tx = el('div', 'tx');
    tx.append(el('b', '', t('DAY {n} STREAK', {
        n: sv.n
    })), document.createTextNode('  ' + rewardText(r, t)));
    const btn = el('button', 'hub-go', t('CLAIM'));
    btn.addEventListener('click', () => doClaim(ui, ui.from === 'auto' ? 'popup' : 'hub'));
    strip.append(tx, btn);
    return strip;
}









function doubleStrip(ui) {
    const sv = streakView();
    const r = streakReward();
    const strip = el('div', 'hub-cstrip hub-dstrip');
    const tx = el('div', 'tx');
    const msg = ui.dblMsg && ui.dblMsg.until > Date.now() ? ui.dblMsg.text : '';
    tx.append(el('b', '', t('DAY {n} STREAK', {
        n: sv.n
    })), document.createTextNode('  ' + (msg || rewardText(r, t))));
    strip.appendChild(tx);

    const pair = el('div', 'hub-dpair');
    if (adBlocked()) {
        pair.appendChild(el('div', 'tx hub-dnote', adBlockText()));
    } else {
        const go = el('button', 'hub-go hub-dbl', adStreakLoading() ? t('LOADING…') : t('▶ DOUBLE IT'));
        go.disabled = adStreakLoading();
        go.addEventListener('click', () => doDouble(ui));
        pair.appendChild(go);
    }
    const no = el('button', 'hub-go hub-dno', t('NO THANKS'));
    no.addEventListener('click', () => {
        adStreakDecline();
        ui.show(ui.tab);
    });
    pair.appendChild(no);
    strip.appendChild(pair);
    return strip;
}

function doDouble(ui) {
    if (adStreakLoading()) return;
    const say = (text) => {
        ui.dblMsg = {
            text,
            until: Date.now() + 3000
        };
    };
    adStreakWatch(ui.game, say, (r) => {
        if (r) {
            const g = ui.game;
            payout({
                coins: r.coins,
                souls: r.souls,
                from: 'streak',
                origin: {
                    hit: 'hubtile',
                    idx: 1
                },
                hold: () => !!H.ui || packBusy(g)
            });
            try {
                if (g && g.audio && g.audio.sfx) g.audio.sfx('coin', {});
            } catch (e) {}
            ui.got = {
                slot: streakView().day,
                text: rewardText(r, t)
            };
        }
        if (H.ui === ui) ui.show(ui.tab);
    });
    if (H.ui === ui && adStreakLoading()) ui.show(ui.tab);
}







function doClaim(ui, how) {
    if (ui.claiming) return;
    ui.claiming = true;
    setTimeout(() => {
        ui.claiming = false;
    }, 400);
    const res = claimStreak(how);
    if (!res) return;
    const r = res.reward;
    const g = ui.game;


    payout({
        coins: r.coins,
        souls: r.souls,
        from: 'streak',
        origin: {
            hit: 'hubtile',
            idx: 1
        },
        hold: () => !!H.ui || packBusy(g)
    });
    try {
        if (g && g.audio && g.audio.sfx) g.audio.sfx('coin', {});
    } catch (e) {}
    if (r.pack && openClaimedPack(g, r.pack)) return;
    ui.got = {
        slot: streakView().day,
        text: rewardText(r, t)
    };
    ui.show(ui.tab === 'today' ? 'today' : 'streak');
}







function openClaimedPack(game, tier) {
    const menu = game && game.net && game.net.menu;
    if (!menu) return false;
    close('claim');
    menu.screen = 'shop';
    try {
        shopScreen.enter(game, 'inv', 'packs', 'streak');
    } catch (e) {}
    if (packBusy(game)) return true;
    const res = openStoredPack(tier);
    if (res && res.ok) {
        try {
            showPack(game, res, {});
        } catch (e) {}
    }
    return true;
}


function letsGo(ui) {
    try {
        noteTry(ui.from === 'auto' ? 'popup' : 'hub');
    } catch (e) {}
    close('go');
    quickMatch(ui.game, 'daily');
}


function quickMatch(g, via) {
    const net = g && g.net;
    if (!net || typeof net.requestOnline !== 'function') return;
    try {
        track('online_open', {
            via
        });
    } catch (e) {}
    net.message = null;
    try {
        net.requestOnline('quick');
    } catch (e) {}
}




const VOWEL = /[AEIOUYƏАЕЁИОУЫЭЮЯІЇЄӘӨҮҰ]/;
const isVowel = (c) => !!c && VOWEL.test(c.toUpperCase().normalize('NFD')[0]);
const isConsonant = (c) => !!c && /\p{L}/u.test(c) && !isVowel(c) && !/[ЬЪьъ]/.test(c);
const syllableEdge = (w, j) => isVowel(w[j - 2]) && isConsonant(w[j - 1]) && isConsonant(w[j]);

function renderStreak(ui) {
    const sec = el('div', 'hub-sec');
    const sv = streakView();
    const h = el('div', 'hub-h');
    h.append(el('b', '', t('LOGIN STREAK')));
    h.appendChild(el('span', '', sv.n > 1 ? t('{n} DAYS', {
        n: sv.n
    }) : sv.n === 1 ? t('1 DAY') : t('START TODAY')));
    sec.appendChild(h);
    const row = el('div', 'hub-streak');
    const len = sv.cycle.length || 7;
    row.style.gridTemplateColumns = `repeat(${len - 1}, 1fr) 1.3fr`;

    const nowSlot = sv.day;
    for (let i = 1; i <= len; i++) {
        const r = rewardFor(i, sv.cycle);
        const d = el('div', 'hub-day');
        const claimNow = sv.claim && i === nowSlot;
        const done = sv.counted ? (i < nowSlot || (i === nowSlot && !sv.claim)) : i < nowSlot;
        if (done) d.classList.add('done');
        else if (i === nowSlot) d.classList.add('now');
        if (claimNow) d.classList.add('claim');
        if (i === len && !done) d.classList.add('jack');
        d.appendChild(el('i', '', t('DAY {n}', {
            n: i
        })));
        if (i === nowSlot && !done) d.appendChild(el('span', 'hub-today', t('TODAY')));
        const cv = rewardCanvas(r, i, len);
        ui.paints.push(cv);
        d.appendChild(cv);
        const amt = el('div', 'hub-amt');
        if (r.pack && packById(r.pack)) amt.appendChild(el('b', 'p', t(packById(r.pack).short || 'PACK')));
        if (r.coins > 0) amt.appendChild(el('b', 'c', `+${r.coins}`));
        if (r.souls > 0) amt.appendChild(el('b', 's', `+${r.souls}`));
        d.appendChild(amt);
        d.title = rewardText(r, t);
        if (claimNow) {
            const btn = el('button', 'hub-go hub-claim', t('CLAIM'));
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                doClaim(ui, 'hub');
            });
            d.appendChild(btn);
            d.addEventListener('click', () => doClaim(ui, 'hub'));
            row.classList.add('has-claim');
        }
        if (ui.got && ui.got.slot === i) {
            d.appendChild(el('div', 'hub-got', ui.got.text));
            ui.got = null;
        }
        row.appendChild(d);
    }
    sec.appendChild(row);

    const fit = () => {



        const over = (b) => {
            const cs = getComputedStyle(b);
            const r = document.createRange();
            r.selectNodeContents(b);
            const k = b.offsetWidth ? b.getBoundingClientRect().width / b.offsetWidth : 1;
            return r.getBoundingClientRect().width / (k || 1) > b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + 0.5;
        };
        for (const b of row.querySelectorAll('.hub-claim')) {
            if (!b.isConnected || !over(b)) continue;
            b.style.letterSpacing = '0.02em';
            let px = parseFloat(getComputedStyle(b).fontSize) || 14;
            while (over(b) && px > 9) {
                px -= 1;
                b.style.fontSize = px + 'px';
            }
        }
        for (const b of row.querySelectorAll('.hub-amt .p')) {
            if (!b.isConnected) continue;


            if (getComputedStyle(b).textOverflow === 'ellipsis') {
                if (b.scrollWidth > b.clientWidth + 1) b.style.letterSpacing = '0';
                let px = parseFloat(getComputedStyle(b).fontSize) || 10;
                while (b.scrollWidth > b.clientWidth + 1 && px > 8) {
                    px -= 1;
                    b.style.fontSize = px + 'px';
                }
                continue;
            }
            const px0 = parseFloat(getComputedStyle(b).fontSize) || 14;
            let px = px0;
            while (b.scrollWidth > b.clientWidth + 1 && px > 11) {
                px -= 1;
                b.style.fontSize = px + 'px';
            }
            if (b.scrollWidth <= b.clientWidth + 1) continue;



            b.style.fontSize = Math.max(11, px0 - 2) + 'px';
            const word = b.textContent;
            const keep = b.style.whiteSpace;
            b.style.whiteSpace = 'nowrap';
            const fits = (s) => {
                b.textContent = s;
                return b.scrollWidth <= b.clientWidth + 1;
            };
            let cut = 0;
            for (let j = 3; j <= word.length - 3 && !cut; j++) {
                if (syllableEdge(word, j) && fits(word.slice(0, j) + '-') && fits(word.slice(j))) cut = j;
            }
            if (!cut)
                for (let j = word.length - 2; j > 3; j--)
                    if (fits(word.slice(0, j) + '-')) {
                        cut = j;
                        break;
                    }
            b.style.whiteSpace = 'pre';
            b.textContent = cut ? word.slice(0, cut) + '-\n' + word.slice(cut) : word;
            if (b.scrollWidth > b.clientWidth + 1) {
                b.style.whiteSpace = keep;
                b.style.fontSize = '10px';
                b.textContent = word;
            }
        }
    };
    setTimeout(fit, 0);
    const line = el('div', 'hub-sline');
    if (sv.claim) line.appendChild(richText(el('span'), t("**TODAY COUNTS.** CLAIM TODAY'S REWARD BEFORE MIDNIGHT.")));
    else if (sv.counted) line.appendChild(richText(el('span'), t("**TODAY COUNTS.** COME BACK TOMORROW TO KEEP IT GOING.")));
    else line.appendChild(richText(el('span'), t('**LOOK AT YOUR FREE CARDS OR FINISH A MATCH** TO COUNT TODAY.')));
    line.appendChild(el('br'));
    line.appendChild(document.createTextNode(sv.risk ?
        t('YOU MISSED YESTERDAY: YOUR STREAK SAVER WILL COVER IT.') :
        sv.saver ? t('STREAK SAVER READY: ONE MISSED DAY WON’T RESET IT.') :
        t('STREAK SAVER RECHARGES IN {n} DAYS.', {
            n: sv.saverIn
        })));
    sec.appendChild(line);
    return sec;
}

const TIER_WORD = {
    easy: N_('EASY'),
    medium: N_('MEDIUM'),
    grind: N_('GRIND')
};
const TIER_ORDER = {
    easy: 0,
    medium: 1,
    grind: 2
};

function byTier(list) {
    return list.map((c, i) => [c, i]).sort((a, b) => ((TIER_ORDER[a[0].tier] ?? 1) - (TIER_ORDER[b[0].tier] ?? 1)) || a[1] - b[1]).map((x) => x[0]);
}

function renderChallenges(ui) {
    const sec = el('div', 'hub-sec hub-daily');
    const h = el('div', 'hub-h');
    h.append(el('b', '', t('DAILY CHALLENGES')));
    let bonus = null;
    try {
        bonus = dailyBonus();
    } catch (e) {
        bonus = null;
    }
    if (bonus && bonus.cp > 0) h.appendChild(el('span', '', bonus.paid ? t('ALL 3 DONE ✓') : t('ALL 3: +{n} STARS', {
        n: bonus.cp
    })));
    sec.appendChild(h);
    let list = [];
    try {
        list = byTier(dailyList());
    } catch (e) {
        list = [];
    }
    for (const c of list) sec.appendChild(challengeRow(c));

    const sp = el('div', 'hub-spend');
    const go = el('button', 'hub-go', t('SPEND STARS'));
    go.type = 'button';
    go.addEventListener('click', () => spendCp(ui));
    sp.appendChild(go);
    sec.appendChild(sp);
    return sec;
}


function spendCp(ui) {
    const g = ui && ui.game;
    const menu = g && g.net && g.net.menu;
    if (!menu) return;
    close('spend');
    menu.screen = 'shop';
    try {
        shopScreen.enter(g, 'cos', '', 'hub');
    } catch (e) {}
}

function challengeRow(c) {
    const r = el('div', 'hub-ch' + (c.done ? ' done' : ''));
    const tx = el('div', 'tx');
    if (c.cp > 0) tx.appendChild(el('span', 'cp', t('+{n} STARS', {
        n: c.cp
    })));
    if (c.tier && TIER_WORD[c.tier]) tx.appendChild(el('span', 'tier ' + c.tier, t(TIER_WORD[c.tier])));
    tx.appendChild(document.createTextNode(c.text));
    const bar = el('div', 'bar');
    const fill = el('i');
    fill.style.width = `${Math.round(Math.min(1, c.prog / Math.max(1, c.target)) * 100)}%`;
    bar.appendChild(fill);
    tx.appendChild(bar);
    r.append(tx, el('div', 'n', c.done ? t('DONE ✓') : `${c.prog} / ${c.target}`));
    return r;
}

function renderWeekly(ui) {
    const sec = el('div', 'hub-sec');
    const h = el('div', 'hub-h');
    let sum = null;
    try {
        sum = weeklySummary();
    } catch (e) {
        sum = null;
    }
    h.append(el('b', '', t('WEEKLY CHALLENGES')));
    if (sum) h.appendChild(el('span', '', t('ENDS IN {time}', {
        time: fmtLeft(sum.endsIn)
    })));
    sec.appendChild(h);
    let list = [];
    try {
        list = byTier(weeklyList());
    } catch (e) {
        list = [];
    }
    for (const c of list) sec.appendChild(challengeRow(c));
    if (sum) {

        const chest = el('div', 'hub-chest' + (sum.paid ? ' done' : ''));
        const pk = packById(sum.chest);
        if (pk) {
            const cv = packCanvas(sum.chest);
            ui.paints.push(cv);
            chest.appendChild(cv);
        }
        const tx = el('div', 'tx');
        tx.appendChild(richText(el('div'), sum.paid ?
            t('**ALL 5 DONE!** THE {pack} IS YOURS.', {
                pack: t(pk ? pk.name : 'PACK')
            }) :
            t('**FINISH ALL 5:** +1 {pack}', {
                pack: t(pk ? pk.name : 'PACK')
            })));
        if (sum.cpAll > 0) tx.appendChild(el('div', 'sub cp', t('+{n} BONUS STARS', {
            n: sum.cpAll
        })));
        chest.appendChild(tx);
        chest.appendChild(el('div', 'n', `${sum.done} / 5`));
        sec.appendChild(chest);
    }
    return sec;
}




function dateText(ms) {
    if (!ms) return '';
    try {
        return new Intl.DateTimeFormat(currentLang() || 'en', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(new Date(ms));
    } catch (e) {
        try {
            return new Date(ms).toISOString().slice(0, 10);
        } catch (e2) {
            return '';
        }
    }
}






function renderNews(ui, openPost) {
    try {
        pollNews();
    } catch (e) {}
    const posts = newsList();
    if (!posts.length) {
        ui.body.appendChild(el('div', 'hub-empty', newsLoading() ? t('LOADING…') : t('NO NEWS RIGHT NOW. CHECK BACK SOON!')));
        return;
    }
    const list = el('div', 'hn-list');
    for (const p of posts) {
        const item = el('article', 'hn-item');
        if (p.hero) {
            const hero = el('button', 'hn-hero');
            hero.tabIndex = -1;
            hero.setAttribute('aria-hidden', 'true');
            const im = el('img');
            im.alt = '';
            im.loading = 'lazy';
            im.onerror = () => hero.remove();
            im.src = p.hero;
            hero.appendChild(im);
            hero.addEventListener('click', () => openPost(p.id));
            item.appendChild(hero);
        }
        const title = el('div', 'hn-title');
        if (!postRead(p.id)) title.appendChild(el('span', 'hub-unread'));
        title.appendChild(document.createTextNode(p.title));
        const meta = el('div', 'hn-meta', [dateText(p.date), t(TAG_WORDS[p.tag] || p.tag)].filter(Boolean).join('  ·  '));
        if (p.draft || p.scheduled) meta.appendChild(el('span', 'hn-prev', p.draft ? 'DRAFT' : 'SCHEDULED'));
        const more = el('button', 'hn-more', t('READ MORE'));
        more.addEventListener('click', () => openPost(p.id));
        item.append(title, meta, el('p', 'hn-ex', p.excerpt), more);
        list.appendChild(item);
    }
    ui.body.appendChild(list);
}


const TAG_WORDS = {
    UPDATE: N_('UPDATE'),
    MAPS: N_('MAPS'),
    STORY: N_('STORY'),
    TIPS: N_('TIPS'),
    EVENT: N_('EVENT'),
    'TOP PLAYERS': N_('TOP PLAYERS'),
};

function getText(url, ms = 6000) {
    let ctl = null;
    try {
        ctl = typeof AbortController === 'function' ? new AbortController() : null;
    } catch (e) {
        ctl = null;
    }
    const timer = setTimeout(() => {
        try {
            if (ctl) ctl.abort();
        } catch (e) {}
    }, ms);
    return fetch(url, {
            cache: newsPreview() ? 'no-store' : 'default',
            signal: ctl ? ctl.signal : undefined
        })
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error('http ' + r.status))))
        .finally(() => clearTimeout(timer));
}






function frameDoc(html, p) {
    let origin = '';
    try {
        origin = new URL(p.folder).origin;
    } catch (e) {
        origin = '';
    }
    const csp = [
        "default-src 'none'", `img-src ${origin} data: blob:`, `media-src ${origin} blob:`,
        `style-src ${origin} 'unsafe-inline'`, `font-src ${origin} data:`, `script-src ${origin} 'unsafe-inline'`,
        `connect-src ${origin}`, "form-action 'none'", `base-uri ${origin}`,
    ].join('; ');
    const head = `<base href="${p.folder}"><meta http-equiv="Content-Security-Policy" content="${csp}">` +
        '<meta name="referrer" content="no-referrer"><meta name="color-scheme" content="dark">' +
        `<script src="${newsBase()}/_kit/kit.js"></script>`;
    if (/<head\b[^>]*>/i.test(html)) return html.replace(/<head\b[^>]*>/i, (m) => m + head);
    return `<!doctype html><html><head>${head}</head><body>${html}</body></html>`;
}


function loopback(url) {
    try {
        const h = new URL(url).hostname;
        return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h.endsWith('.localhost');
    } catch (e) {
        return false;
    }
}


function cardPicture(id) {
    const card = cardById(id);
    if (!card) return Promise.resolve(null);
    const cv = document.createElement('canvas');
    cv.width = Math.round(CARD_BOX.w * 1.5);
    cv.height = Math.round(CARD_BOX.h * 1.5);
    const rgb = rarityRgb(card.rarity);
    const draw = () => {
        const ctx = cv.getContext('2d');
        ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
        ctx.clearRect(0, 0, CARD_BOX.w, CARD_BOX.h);
        try {
            drawCardFace(ctx, card, `rgb(${rgb})`, rgb, 0);
        } catch (e) {}
    };
    draw();

    return new Promise((res) => setTimeout(() => {
        draw();
        try {
            res(cv.toDataURL('image/png'));
        } catch (e) {
            res(null);
        }
    }, 500));
}

function renderPost(ui, id, back) {
    const p = newsList().find((x) => x.id === id);
    ui.waitPost = '';
    if (!p && newsLoading()) {

        ui.waitPost = id;
        ui.body.appendChild(el('div', 'hub-empty', t('LOADING…')));
        return;
    }
    if (!p) {
        back();
        return;
    }
    markPostRead(p.id);
    try {
        track('news_open', {
            post: p.id,
            tag: p.tag
        });
    } catch (e) {}
    const wrap = el('div', 'hn-read');
    const bk = el('button', 'hub-btn hub-back', '‹  ' + t('ALL NEWS'));
    bk.addEventListener('click', back);
    wrap.appendChild(bk);
    if (p.hero) {
        const hero = el('div', 'hn-bigh');
        const im = el('img');
        im.alt = '';
        im.onerror = () => hero.remove();
        im.src = p.hero;
        hero.appendChild(im);
        wrap.appendChild(hero);
    }
    wrap.append(el('div', 'hn-rtitle', p.title), el('div', 'hn-meta', [dateText(p.date), t(TAG_WORDS[p.tag] || p.tag)].filter(Boolean).join('  ·  ')));
    const holder = el('div', 'hn-frame');
    holder.appendChild(el('div', 'hub-empty', t('LOADING…')));
    wrap.appendChild(holder);
    ui.body.appendChild(wrap);


    getText(p.page).catch(() => (p.page === p.en ? Promise.reject(new Error('gone')) : getText(p.en)))
        .then((html) => {
            if (!holder.isConnected) return;
            const fr = el('iframe');



            fr.setAttribute('sandbox', loopback(p.folder) ? 'allow-scripts allow-same-origin' : 'allow-scripts');
            fr.setAttribute('referrerpolicy', 'no-referrer');
            fr.setAttribute('title', p.title);
            fr.style.height = '360px';
            fr.srcdoc = frameDoc(html, p);
            holder.textContent = '';
            holder.appendChild(fr);
            const onMsg = (e) => {
                if (!fr.isConnected) {
                    window.removeEventListener('message', onMsg);
                    return;
                }
                if (e.source !== fr.contentWindow) return;
                const d = e.data;
                if (!d || d.cc !== 1) return;
                const reply = (value) => {
                    try {
                        fr.contentWindow.postMessage({
                            cc: 1,
                            type: 'reply',
                            req: d.req,
                            value
                        }, '*');
                    } catch (err) {}
                };
                if (d.type === 'height') fr.style.height = `${Math.max(60, Math.min(30000, Math.ceil(Number(d.h) || 0)))}px`;
                else if (d.type === 'action') postAction(ui, p, String(d.action || ''));
                else if (d.type === 'key' && (d.key === 'Escape' || d.key === 'Backspace')) back();
                else if (d.type === 'need' && d.what === 'card') cardPicture(String(d.id || '')).then(reply);
                else if (d.type === 'need' && d.what === 'top') reply(topPlayers(Math.max(1, Math.min(20, d.n | 0 || 5))));
            };
            window.addEventListener('message', onMsg);
        })
        .catch(() => {
            if (!holder.isConnected) return;
            holder.textContent = '';
            holder.appendChild(el('div', 'hub-empty', t('NO NEWS RIGHT NOW. CHECK BACK SOON!')));
        });
}


function topPlayers(n) {
    let lb = null;
    try {
        pollLeaderboard(loadStats().wins | 0);
        lb = leaderboard();
    } catch (e) {
        lb = null;
    }
    const top = (lb && lb.top) || [];
    return top.slice(0, n).map((r) => ({
        n: upper(String(r.n || '')),
        label: t('{n} WINS', {
            n: r.w | 0
        })
    }));
}


function postAction(ui, p, action) {
    const ok = ['play', 'shop', 'cards', 'cosmetics', 'guns', 'inventory', 'daily', 'streak', 'news', 'settings'];
    if (!ok.includes(action)) return;
    try {
        track('news_cta', {
            post: p.id,
            action
        });
    } catch (e) {}
    if (action === 'daily') {
        ui.show('today');
        return;
    }
    if (action === 'streak') {
        ui.show('streak');
        return;
    }
    if (action === 'news') {
        ui.show('news');
        return;
    }
    const g = ui.game;
    close('cta');
    const net = g && g.net;
    const menu = net && net.menu;
    if (!menu) return;
    if (action === 'play') {
        quickMatch(g, 'news');
        return;
    }
    if (action === 'settings') {
        menu.screen = 'settings';
        return;
    }
    const tab = {
        shop: '',
        cards: 'cards',
        cosmetics: 'cos',
        guns: 'guns',
        inventory: 'inv'
    }[action];
    menu.screen = 'shop';
    try {
        shopScreen.enter(g, tab, '', 'news');
    } catch (e) {}
}







export function hubTestFromUrl(game) {
    if (H._urlRead) return;
    H._urlRead = true;
    try {
        const host = location.hostname;
        if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(host)) return;
        const q = new URLSearchParams(location.search);
        const v = q.get('hub');
        if (q.get('daily') === 'due') H.force = true;

        if (q.get('dailyreset') === '1') {
            try {
                _resetDaily();
            } catch (e) {}
            try {
                _resetWeekly();
            } catch (e) {}
        }
        if (v) setTimeout(() => openHub(game, v === 'today' || v === 'news' || v === 'streak' || v === 'maps' ? {
            tab: v,
            from: 'test'
        } : {
            tab: 'news',
            post: v,
            from: 'test'
        }), 600);
    } catch (e) {}
}


export function _hubState() {
    return H;
}
export {
    drawFlame
};
void tileT;
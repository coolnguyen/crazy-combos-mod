/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





























import {
    renderPick,
    drawCardFace,
    tracked,
    hexToRgbStr,
    CARD_BOX,
    pickViewH,
    FACE_READ_CSS,
    pickHandScale,
    setPickAdRoom
} from './cardpick.js';
import {
    drawCardBack,
    backArt
} from './cardback.js';
import {
    REVEAL_SECS,
    paCard
} from './pickall.js';
import {
    addHit,
    hoverIdx
} from './pointer.js';
import {
    floorPx,
    cssScale,
    fitLine
} from './uitheme.js';
import {
    isPickEnemy
} from './ltm.js';
import {
    t as tr,
    upper
} from '../i18n.js';
import {
    clamp
} from '../shared.js';
import {
    drawFriendChip,
    seatPerson,
    chipWanted,
    chipFits,
    chipWidth,
    relOf
} from './friendchip.js';
import {
    glyphs,
    charW
} from '../render/textw.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const font = (w, px) => `${w} ${px}px ${FONT}`;
const TEAM = ['#ff5a36', '#3aa0ff'];
const TEAM_RGB = ['255,90,54', '58,160,255'];
const INK = '#c8c8cd';
const CW = CARD_BOX.w,
    CH = CARD_BOX.h;
const FLIP = 0.35;
const GAP = 10;


export const _miniCards = {
    on: false,
    list: []
};


export function renderPickScreen(game, ctx) {
    const m = game.match;
    const pa = m && m.pa;
    if (!pa) {
        renderPick(game, ctx);
        return;
    }
    const now = pa.t;
    noteArrivals(pa, now);
    if (pa.reveal) {
        drawReveal(game, ctx, pa);
        return;
    }
    if (game.pick) renderPick(game, ctx);
    else drawWaiting(game, ctx, pa, now);
}



function netSlot(game) {
    const net = game.online && game.net && game.net.playing ? game.net : null;
    return net ? net.slot | 0 : -1;
}

function seatLook(game, s) {
    const p = game.players && game.players[s];
    const colour = (p && p.colour) || TEAM[s % 2] || INK;
    const rgb = (p && p.colour && hexToRgbStr(p.colour)) || TEAM_RGB[s % 2] || '204,204,216';
    const name = p && p.name ? upper(p.name) : tr('PLAYER {n}', {
        n: s + 1
    });
    return {
        colour,
        rgb,
        name
    };
}

function teamOf(game, s) {
    const net = game.net;
    const meta = net && net.matchMeta;
    if (!meta || meta.mode !== 'teams') return -1;
    const mem = net.members ? net.members.find((x) => (x.slot | 0) === s) : null;
    return mem ? mem.team | 0 : -1;
}





function hiddenSeat(game, s, me, myTeam) {
    return s !== me && !(myTeam >= 0 && teamOf(game, s) === myTeam);
}


function noteArrivals(pa, now) {
    const seen = pa.seen || (pa.seen = {});
    for (const k of Object.keys(pa.got)) {
        const got = pa.got[k];
        for (let i = 0; i < got.length; i++) {
            const key = k + ':' + i;
            if (seen[key] === undefined) seen[key] = now;
        }
    }
}


function seatsOf(game, pa, all) {
    const me = netSlot(game);
    const myTeam = teamOf(game, me);
    const seats = Object.keys(pa.per).map((v) => v | 0).filter((s) => all || s !== me);
    const rank = (s) => (s === me ? 0 : myTeam >= 0 && teamOf(game, s) === myTeam ? 1 : 2);
    return seats.sort((a, b) => rank(a) - rank(b) || a - b);
}







function miniCard(ctx, card, x, y, sc, look, flipU, t, readPx = 0, hidden = false) {
    const sx = Math.max(0.04, Math.abs(Math.cos(flipU * Math.PI)));
    const faceUp = !!card && !hidden && flipU >= 0.5;
    const art = card && !hidden ? backArt(card) : null;
    if (_miniCards.on) _miniCards.list.push({
        x,
        y,
        w: CW * sc,
        h: CH * sc,
        card: !!card,
        face: faceUp,
        art,
        hidden
    });
    ctx.save();
    ctx.translate(x + (CW * sc) / 2, y + (CH * sc) / 2);
    ctx.scale(sc * sx, sc);
    ctx.translate(-CW / 2, -CH / 2);
    if (faceUp) drawCardFace(ctx, card, look.colour, look.rgb, t, readPx, readPx > 0);
    else drawCardBack(ctx, t, look.rgb, art, card && hidden ? 1 : 0);
    ctx.restore();
}

function textW(ctx, s, tr = 0) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + tr * Math.max(0, g.length - 1);
}

function dots(ctx, x, y, t, rgb) {
    for (let i = 0; i < 3; i++) {
        const a = 0.3 + 0.7 * Math.max(0, Math.sin(t * 5 - i * 0.9));
        ctx.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x + i * 10, y, 2.6, 0, Math.PI * 2);
        ctx.fill();
    }
}






function drawZoom(ctx, game, hv, H, side) {

    const b = game.adBand;
    if (b && b.id === 'pick' && b.bottom > 0) H -= b.bottom;
    const css = cssScale(game);
    const sc = clamp(FACE_READ_CSS / (14.5 * css), 0.78, (H - 40) / CH);
    const w = CW * sc,
        h = CH * sc;

    if (w <= hv.w * 1.15) return;
    const x = side === 'left' ? hv.x - w - 24 : hv.x + hv.w + 24;
    const y = clamp(hv.y + hv.h / 2 - h / 2, 20, H - h - 20);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    drawCardFace(ctx, hv.card, hv.look.colour, hv.look.rgb, 0, FACE_READ_CSS / (sc * css));
    ctx.restore();
}















const WAIT_TWO = 0.5;
const COL_GAP = 64;

function drawWaiting(game, ctx, pa, now) {
    const VW = (game.view && game.view.w) || 1920;
    const VH = (game.view && game.view.h) || 1080;
    const H = pickViewH(game);
    ctx.save();
    ctx.fillStyle = 'rgba(6,6,10,0.72)';
    ctx.fillRect(0, 0, VW, VH);

    let wait = -1;
    for (const s of seatsOf(game, pa, false)) {
        if ((pa.got[s] || []).length < (pa.per[s] | 0)) {
            wait = s;
            break;
        }
    }
    const titlePx = floorPx(game, 34, 16);
    const title = wait >= 0 ? tr('WAITING FOR {name}…', {
        name: seatLook(game, wait).name
    }) : tr('ALL IN');
    ctx.fillStyle = wait >= 0 ? seatLook(game, wait).colour : '#63d08a';
    ctx.font = font(200, titlePx);
    tracked(ctx, title, VW / 2, Math.max(64, H * 0.14), 12, 'center');
    const seats = seatsOf(game, pa, true);
    const bw = VW - 160;
    const hv = drawCols(ctx, game, pa, seats, {
        x: (VW - bw) / 2,
        y: H * 0.2,
        w: bw,
        h: H * 0.72
    }, now, floorPx(game, 19, 12));
    colsRoom(game, H);
    if (hv) drawZoom(ctx, game, hv, H, hv.x > VW / 2 ? 'left' : 'right');
    ctx.restore();
}






const COLS = {
    bottom: 0
};

function colsRoom(game, H) {
    const keep = Math.round(floorPx(game, 19, 12) * 0.8) + 16;
    setPickAdRoom(COLS.bottom > 0 ? H - (COLS.bottom + keep) : 0);
}














function drawCols(ctx, game, pa, seats, box, now, namePx, rv = null) {
    COLS.bottom = 0;
    if (!seats.length) return null;
    const {
        x,
        y,
        w,
        h
    } = box;
    const WAIT_MAX = pickHandScale(game, ctx);
    const me = netSlot(game);
    const myTeam = teamOf(game, me);
    const nameH = Math.round(namePx * 1.9);
    const chipH = Math.round(namePx * 1.6),
        chipPx = Math.max(10, Math.round(namePx * 0.8));
    const chipLine = chipH + 8;
    const markW = Math.round(namePx * 1.3),
        markGap = Math.round(namePx * 0.5);
    const groupH = myTeam >= 0 ? Math.round(namePx * 1.2) : 0;
    const cols = seats.map((s) => {
        const look = seatLook(game, s);
        const p = s === me ? null : seatPerson(game, s);
        const fp = p && chipWanted(p.pid) ? p : null;
        const who = s === me ? tr('YOU') : look.name;

        const label = !(rv && rv.enemy) ? who : s === me ? tr('YOU GAVE') : tr('{name} GAVE YOU', {
            name: who
        });
        ctx.font = font(600, namePx);
        const need = Math.max(textW(ctx, label, 3) + markGap + markW, fp ? chipWidth(ctx, relOf(fp.pid), chipPx, chipH) : 0);
        const group = s === me ? 'you' : myTeam >= 0 ? (teamOf(game, s) === myTeam ? 'mate' : 'foe') : null;
        const shown = rv ? rv.bySeat[s] || [] : null;
        const down = hiddenSeat(game, s, me, myTeam);
        const n = Math.max(pa.per[s] | 0, shown ? shown.length : 0);
        return {
            s,
            look,
            fp,
            label,
            need,
            group,
            n,
            shown,
            down,
            hide: down && !rv
        };
    });
    const foe = (c) => c.group === 'foe';
    const gaps = cols.map((c, i) => (i === 0 ? 0 : myTeam >= 0 && foe(c) !== foe(cols[i - 1]) ? Math.round(COL_GAP * 1.75) : COL_GAP));
    const gapSum = gaps.reduce((a, b) => a + b, 0);
    const chips = cols.some((c) => c.fp);
    const fixedH = groupH + nameH + (chips ? chipLine : 0);
    const perLine = (c, lines) => Math.ceil(c.n / lines);
    const cardsW = (c, sc, lines) => {
        const k = perLine(c, lines);
        return k > 0 ? k * CW * sc + (k - 1) * GAP : 0;
    };

    const fit = (lines) => {
        const L = cols.some((c) => c.n > 1) ? lines : 1;
        const K = cols.reduce((a, c) => a + perLine(c, L), 0);
        const inner = GAP * cols.reduce((a, c) => a + Math.max(0, perLine(c, L) - 1), 0);
        const fitW = K > 0 ? (w - gapSum - inner) / (K * CW) : WAIT_MAX;
        const fitH = (h - fixedH - (L - 1) * GAP) / (L * CH);
        return {
            lines: L,
            sc: clamp(Math.min(fitW, fitH), 0.12, WAIT_MAX)
        };
    };
    const one = fit(1),
        two = fit(2);
    const lay = one.sc < WAIT_TWO && two.lines > 1 && two.sc > one.sc * 1.05 ? two : one;
    const sc = lay.sc;
    const readPx = FACE_READ_CSS / (sc * cssScale(game));

    const base = cols.map((c) => cardsW(c, sc, lay.lines));
    const extra = cols.map((c, i) => Math.max(0, c.need - base[i]));
    const spare = Math.max(0, w - gapSum - base.reduce((a, b) => a + b, 0));
    const extraSum = extra.reduce((a, b) => a + b, 0);
    const give = extraSum > spare ? spare / extraSum : 1;
    const colW = base.map((b, i) => b + extra[i] * give);
    const total = gapSum + colW.reduce((a, b) => a + b, 0);
    const blockH = fixedH + lay.lines * CH * sc + (lay.lines - 1) * GAP;
    const top = y + Math.max(0, (h - blockH) / 2);
    COLS.bottom = top + blockH;
    let cx = x + Math.max(0, (w - total) / 2);
    let hovered = null;
    let hi = 0;
    let flips = 0;
    cols.forEach((c, i) => {
        cx += gaps[i];
        const cw = colW[i];
        const mid = cx + cw / 2;
        const got = pa.got[c.s] || [];
        const done = !!rv || got.length >= c.n;

        if (c.group === 'mate' || c.group === 'foe') {
            ctx.fillStyle = 'rgba(214,214,224,0.5)';
            const g = fitLine(ctx, game, c.group === 'mate' ? tr('TEAMMATE') : tr('ENEMY'), cw, 4, Math.round(namePx * 0.7), 500);
            tracked(ctx, g, mid, top + groupH - 6, 4, 'center');
        }

        const name = fitLine(ctx, game, c.label, Math.max(20, cw - markGap - markW), 3, namePx, 600);
        const lw = textW(ctx, name, 3);
        const nx = mid - (lw + markGap + markW) / 2;
        const ny = top + groupH + namePx + 6;
        ctx.fillStyle = c.look.colour;
        tracked(ctx, name, nx, ny, 3, 'left');
        if (done) {
            ctx.fillStyle = '#63d08a';
            ctx.font = font(700, namePx);
            ctx.textAlign = 'left';
            ctx.fillText('✓', nx + lw + markGap, ny);
        } else if (c.s !== me) {
            dots(ctx, nx + lw + markGap + 3, top + groupH + namePx * 0.62 + 6, now, c.look.rgb);
        }
        let yy = top + groupH + nameH;
        if (c.fp) {

            const o = chipFits(ctx, game, c.fp.pid, chipPx, chipH, cw) ? {
                maxW: cw
            } : {
                mini: true,
                tip: 'up'
            };
            drawFriendChip(ctx, game, c.fp.pid, c.fp, mid, yy, {
                h: chipH,
                px: chipPx,
                src: 'pick',
                align: 'center',
                ...o
            });
        }
        if (chips) yy += chipLine;
        const k = Math.max(1, Math.ceil(c.n / lay.lines));
        const bx = mid - cardsW(c, sc, lay.lines) / 2;
        for (let j = 0; j < c.n; j++) {
            const qx = bx + (j % k) * (CW * sc + GAP);
            const qy = yy + Math.floor(j / k) * (CH * sc + GAP);
            let card, flipU, hide = c.hide;
            if (c.shown) {


                card = c.shown[j] || null;
                flipU = c.down ? clamp((rv.t - Math.min(0.45, flips++ * 0.06)) / FLIP, 0, 1) : 1;
                hide = flipU < 0.5;
            } else {
                card = got[j] ? paCard(got[j]) : null;
                const at = card ? pa.seen[c.s + ':' + j] : undefined;
                flipU = card ? (c.s === me ? 1 : clamp((now - (at || 0)) / FLIP, 0, 1)) : 0;
            }
            miniCard(ctx, card, qx, qy, sc, c.look, flipU, now, readPx, hide);
            if (card && !hide) {
                addHit('railcard', hi, qx, qy, CW * sc, CH * sc);
                if (hoverIdx(game, 'railcard') === hi) hovered = {
                    card,
                    look: c.look,
                    x: qx,
                    y: qy,
                    w: CW * sc,
                    h: CH * sc
                };
            }
            hi++;
        }
        cx += cw;
    });
    return hovered;
}







function drawReveal(game, ctx, pa) {
    const VW = (game.view && game.view.w) || 1920;
    const VH = (game.view && game.view.h) || 1080;
    const H = pickViewH(game);
    const t = pa.reveal.t;
    const out = clamp((REVEAL_SECS - t) / 0.25, 0, 1);

    const bySeat = {};
    for (const r of pa.res || [])(bySeat[r.s] || (bySeat[r.s] = [])).push(r.card);
    const seats = seatsOf(game, pa, true);
    ctx.save();
    ctx.globalAlpha = out;
    ctx.fillStyle = 'rgba(6,6,10,0.72)';
    ctx.fillRect(0, 0, VW, VH);
    if (!seats.length) {
        ctx.restore();
        return;
    }
    const titlePx = floorPx(game, 34, 16);
    ctx.fillStyle = 'rgba(232,232,240,0.92)';
    ctx.font = font(200, titlePx);
    tracked(ctx, tr('NEW CARDS'), VW / 2, Math.max(64, H * 0.14), 12, 'center');
    const bw = VW - 160;
    const hv = drawCols(ctx, game, pa, seats, {
        x: (VW - bw) / 2,
        y: H * 0.2,
        w: bw,
        h: H * 0.72
    }, pa.t, floorPx(game, 19, 12), {
        t,
        bySeat,
        enemy: isPickEnemy(game)
    });
    colsRoom(game, H);
    ctx.globalAlpha = out;
    if (hv) drawZoom(ctx, game, hv, H, hv.x > VW / 2 ? 'left' : 'right');
    ctx.restore();
}
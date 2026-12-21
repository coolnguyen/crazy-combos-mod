/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












import {
    tracked
} from './cardpick.js';
import {
    font,
    fitFont,
    floorPx,
    pxOf,
    unitsForCss
} from './uitheme.js';
import {
    addHit
} from './pointer.js';
import {
    t,
    upper
} from '../i18n.js';
import {
    ltmById,
    isLtm,
    GG_KILLS,
    ggNextGun
} from './ltm.js';
import {
    ggLevelOf
} from './gungame.js';
import {
    ltmNow,
    clockText,
    ltmLocked,
    ltmMinsLeft,
    ltmPlayedSecs,
    ltmFresh,
    LTM_UNLOCK_SECS
} from './ltmmenu.js';
import {
    gunById,
    partById
} from '../combat/guns.js';
import {
    CARDS
} from '../combat/cards.js';
import {
    fitSprite
} from '../render/gunart.js';
import {
    clamp
} from '../shared.js';

const INK = '#c8c8cd';
const BRIGHT = '#e8e8f0';
const CARD_BY = new Map(CARDS.map((c) => [c.id, c]));

function rgbOf(hex) {
    const h = String(hex || '#ffffff').replace('#', '');
    return `${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)}`;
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

function blob(ctx, x, y, r, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
    }
    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.stroke();
    }

    ctx.fillStyle = 'rgba(12,12,18,0.85)';
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.1, r * 0.13, 0, Math.PI * 2);
    ctx.arc(x + r * 0.3, y - r * 0.1, r * 0.13, 0, Math.PI * 2);
    ctx.fill();
}

function miniCard(ctx, x, y, w, h, rot, colour, lit) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    roundRect(ctx, -w / 2, -h / 2, w, h, w * 0.12);
    ctx.fillStyle = lit ? 'rgba(28,28,38,0.96)' : 'rgba(22,22,30,0.94)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = colour;
    ctx.stroke();

    ctx.fillStyle = `rgba(${rgbOf(colour)},0.28)`;
    ctx.beginPath();
    ctx.arc(0, -h * 0.14, w * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(${rgbOf(colour)},0.55)`;
    ctx.fillRect(-w * 0.3, h * 0.16, w * 0.6, 2);
    ctx.fillRect(-w * 0.22, h * 0.27, w * 0.44, 2);
    ctx.restore();
}





export function drawLtmIcon(ctx, id, cx, cy, size, colour, tm = 0) {
    const s = size / 100;
    ctx.save();
    ctx.lineWidth = 2;

    const g = ctx.createRadialGradient(cx, cy, 4 * s, cx, cy, 52 * s);
    g.addColorStop(0, `rgba(${rgbOf(colour)},0.30)`);
    g.addColorStop(1, `rgba(${rgbOf(colour)},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(cx - 55 * s, cy - 55 * s, 110 * s, 110 * s);
    ctx.strokeStyle = `rgba(${rgbOf(colour)},0.75)`;
    ctx.beginPath();
    ctx.arc(cx, cy, 46 * s, 0, Math.PI * 2);
    ctx.stroke();
    switch (id) {
        case 'twos':
            {

                const bob = Math.sin(tm * 3) * 2 * s;
                blob(ctx, cx - 26 * s, cy + 8 * s + bob, 13 * s, '#ff5a3c');
                blob(ctx, cx - 12 * s, cy - 10 * s - bob, 11 * s, '#ff9130');
                blob(ctx, cx + 26 * s, cy + 8 * s - bob, 13 * s, '#3aa0ff');
                blob(ctx, cx + 12 * s, cy - 10 * s + bob, 11 * s, '#35d6d0');
                break;
            }
        case 'gungame':
            {

                const ids = ['ak', 'shotgun', 'sniper', 'smg', 'revolver', 'mg', 'minigun'];
                const gid = ids[Math.floor(tm / 0.9) % ids.length];
                let sp = null;
                try {
                    sp = fitSprite({
                        g: gid
                    }, 64 * s, 34 * s, 'plain');
                } catch (e) {
                    sp = null;
                }
                if (sp && sp.main) {
                    const w = sp.main.width,
                        h = sp.main.height;
                    if (sp.mag) ctx.drawImage(sp.mag, cx - w / 2, cy - h / 2);
                    ctx.drawImage(sp.main, cx - w / 2, cy - h / 2);
                } else {
                    ctx.fillStyle = colour;
                    ctx.fillRect(cx - 26 * s, cy - 5 * s, 44 * s, 10 * s);
                    ctx.fillRect(cx - 18 * s, cy + 3 * s, 9 * s, 16 * s);
                }
                ctx.strokeStyle = colour;
                ctx.lineWidth = 3 * s;
                const a0 = tm * 1.4;
                ctx.beginPath();
                ctx.arc(cx, cy, 36 * s, a0, a0 + Math.PI * 1.45);
                ctx.stroke();
                const ax = cx + Math.cos(a0 + Math.PI * 1.45) * 36 * s,
                    ay = cy + Math.sin(a0 + Math.PI * 1.45) * 36 * s;
                const ang = a0 + Math.PI * 1.45 + Math.PI / 2;
                ctx.fillStyle = colour;
                ctx.beginPath();
                ctx.moveTo(ax + Math.cos(ang) * 8 * s, ay + Math.sin(ang) * 8 * s);
                ctx.lineTo(ax + Math.cos(ang + 2.3) * 7 * s, ay + Math.sin(ang + 2.3) * 7 * s);
                ctx.lineTo(ax + Math.cos(ang - 2.3) * 7 * s, ay + Math.sin(ang - 2.3) * 7 * s);
                ctx.closePath();
                ctx.fill();
                break;
            }
        case 'doublecards':
            {
                const wob = Math.sin(tm * 2.2) * 0.04;
                miniCard(ctx, cx - 11 * s, cy + 2 * s, 34 * s, 50 * s, -0.22 + wob, colour, false);
                miniCard(ctx, cx + 11 * s, cy - 2 * s, 34 * s, 50 * s, 0.18 - wob, colour, true);
                ctx.fillStyle = BRIGHT;

                ctx.font = font(700, Math.max(Math.round(18 * s), unitsForCss(ctx, 8)));
                tracked(ctx, '×2', cx + 24 * s, cy + 36 * s, 0);
                break;
            }
        case 'pickenemy':
            {

                const k = (tm * 0.6) % 1;
                blob(ctx, cx - 28 * s, cy + 16 * s, 11 * s, '#43d675');
                blob(ctx, cx + 28 * s, cy + 16 * s, 11 * s, '#ff5a3c');
                ctx.strokeStyle = `rgba(${rgbOf(colour)},0.6)`;
                ctx.setLineDash([4 * s, 4 * s]);
                ctx.beginPath();
                ctx.moveTo(cx - 20 * s, cy + 2 * s);
                ctx.quadraticCurveTo(cx, cy - 30 * s, cx + 20 * s, cy + 2 * s);
                ctx.stroke();
                ctx.setLineDash([]);
                const u = k,
                    px = (1 - u) * (1 - u) * (cx - 20 * s) + 2 * (1 - u) * u * cx + u * u * (cx + 20 * s);
                const py = (1 - u) * (1 - u) * (cy + 2 * s) + 2 * (1 - u) * u * (cy - 30 * s) + u * u * (cy + 2 * s);
                miniCard(ctx, px, py - 8 * s, 18 * s, 26 * s, (u - 0.5) * 0.9, colour, true);
                break;
            }
        default:
            break;
    }
    ctx.restore();
}



export const LTM_CARD_W = 860;
export const LTM_CARD_H = 124;









const CARD_MIN_CSS = 10;
const NAME_ROOM = 320;
let cardHalf = LTM_CARD_W / 2;

export function ltmCardHalf() {
    return cardHalf;
}


function partW(ctx, p, px) {
    ctx.font = font(p.wt, px);
    return fitFont(ctx, p.text, 1e9, p.tr);
}










function fitParts(ctx, parts, room, floor) {
    let k = 1,
        sum = 0;
    for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < 6; i++) {
            sum = 0;
            for (const p of parts) {
                p.fpx = k < 1 ? Math.max(Math.min(floor, p.px), Math.floor(p.px * k * 10) / 10) : p.px;
                p.w = partW(ctx, p, p.fpx);
                sum += p.w;
            }
            if (sum <= room + 0.5) return;
            k *= room / sum;
        }
        if (pass === 0) {
            for (const p of parts) p.tr = Math.min(p.tr, 1.5);
            k = 1;
        }
    }
    for (const p of parts) {
        ctx.font = font(p.wt, p.fpx);
        p.w = fitFont(ctx, p.text, (p.w / sum) * room, p.tr);
        p.fpx = pxOf(ctx);
    }
}


function needAt(ctx, parts, floor, extra) {
    let w = extra;
    for (const p of parts) w += partW(ctx, p, Math.min(p.px, floor));
    return w;
}





function splitRow(ctx, W, a, b, floor) {
    return needAt(ctx, [a, b], floor, 30) + 164 > W - 80;
}

function rowsFor(top, topGaps, a, b, split) {
    return split ? [
        [top, topGaps],
        [
            [a], 0
        ],
        [
            [b], NAME_ROOM
        ]
    ] : [
        [top, topGaps],
        [
            [a, b], 30
        ]
    ];
}


function cardWidth(ctx, W, rows, floor) {
    let need = 0;
    for (const [parts, extra] of rows) need = Math.max(need, needAt(ctx, parts, floor, extra));

    const w = Math.min(W - 40, Math.max(LTM_CARD_W, Math.min(Math.ceil(need) + 164, W - 80)));
    cardHalf = w / 2;
    return w;
}







function cardGround(ctx, x, y, w, h) {
    if (w <= LTM_CARD_W) return;
    roundRect(ctx, x, y, w, h, 16);
    ctx.fillStyle = 'rgba(12,13,20,0.8)';
    ctx.fill();
}


function drawPart(ctx, p, x, y, align) {
    ctx.font = font(p.wt, p.fpx);
    tracked(ctx, p.text, x, y, p.tr, align);
}






function drawPadlock(ctx, cx, cy, s, ink) {

    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(2, s * 0.13);
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.12, s * 0.28, Math.PI, 0);
    ctx.lineTo(cx + s * 0.28, cy + s * 0.05);
    ctx.moveTo(cx - s * 0.28, cy - s * 0.12);
    ctx.lineTo(cx - s * 0.28, cy + s * 0.05);
    ctx.stroke();

    roundRect(ctx, cx - s * 0.42, cy + s * 0.02, s * 0.84, s * 0.62, s * 0.1);
    ctx.fillStyle = ink;
    ctx.fill();
    ctx.fillStyle = 'rgba(12,12,18,0.9)';
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.27, s * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - s * 0.035, cy + s * 0.3, s * 0.07, s * 0.18);
}







function drawLockedCard(ctx, W, y, tm, net, sel, hitIdx, live) {
    const mode = live.mode;
    const col = mode.colour;
    const rgb = rgbOf(col);
    const game = net && net.game;
    const floor = floorPx(game, 1, CARD_MIN_CSS);
    const fp = (base) => floorPx(game, base, CARD_MIN_CSS);

    const played = ltmPlayedSecs();
    const total = Math.round(LTM_UNLOCK_SECS / 60);
    const tag = {
        text: t('LIMITED TIME'),
        wt: 600,
        px: fp(15),
        tr: 5
    };
    const lk = {
        text: t('LOCKED'),
        wt: 500,
        px: fp(15),
        tr: 5
    };
    const line = {
        text: t('UNLOCKS AFTER {mins} MIN OF PLAY  ·  {left} MIN TO GO', {
            mins: total,
            left: ltmMinsLeft()
        }),
        wt: 600,
        px: fp(16),
        tr: 3
    };
    const got = {
        text: t('{played} / {total} MIN', {
            played: Math.floor(played / 60),
            total
        }),
        wt: 400,
        px: fp(14),
        tr: 2
    };
    const split = splitRow(ctx, W, line, got, floor);
    const w = cardWidth(ctx, W, rowsFor([tag, lk], 30, line, got, split), floor),
        h = LTM_CARD_H;
    const since = net && net.ltmNudgeAt ? (performance.now() - net.ltmNudgeAt) / 1000 : 9;
    const nudge = since < 0.5 ? 1 - since / 0.5 : 0;
    const x = W / 2 - w / 2 + Math.sin(since * 42) * 9 * nudge;
    ctx.save();
    cardGround(ctx, x, y, w, h);
    roundRect(ctx, x, y, w, h, 16);
    const bg = ctx.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, `rgba(${rgb},${sel ? 0.10 : 0.06})`);
    bg.addColorStop(0.55, 'rgba(14,14,20,0.84)');
    bg.addColorStop(1, 'rgba(10,10,16,0.88)');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = sel ? 2 : 1.25;
    ctx.strokeStyle = sel ? 'rgba(232,232,240,0.45)' : 'rgba(200,200,210,0.22)';
    ctx.stroke();


    ctx.globalAlpha = 0.28;
    drawLtmIcon(ctx, mode.id, x + 70, y + h / 2, 100, col, tm);
    ctx.globalAlpha = 1;
    drawPadlock(ctx, x + 70, y + h / 2 - 12, 46, nudge > 0 ? '#ffffff' : 'rgba(232,232,240,0.92)');

    const tx = x + 140;
    const right = x + w - 24;
    fitParts(ctx, [tag, lk], right - tx - 30, floor);
    ctx.fillStyle = 'rgba(200,200,210,0.70)';
    drawPart(ctx, tag, tx, y + 31, 'left');
    ctx.fillStyle = 'rgba(200,200,210,0.60)';
    drawPart(ctx, lk, right, y + 31, 'right');

    let nameRoom = right - tx;
    if (split) {
        fitParts(ctx, [got], right - tx - NAME_ROOM, floor);
        ctx.fillStyle = 'rgba(200,200,210,0.66)';
        drawPart(ctx, got, right, y + 70, 'right');
        nameRoom = right - tx - got.w - 30;
    }

    ctx.fillStyle = 'rgba(232,232,240,0.50)';
    ctx.font = font(300, 34);
    const name = t(mode.name);
    fitFont(ctx, name, nameRoom, 9);
    tracked(ctx, name, tx, y + 70, 9, 'left');

    const k = clamp(played / LTM_UNLOCK_SECS, 0, 1);
    if (split) fitParts(ctx, [line], right - tx, floor);
    else fitParts(ctx, [line, got], right - tx - 30, floor);
    ctx.fillStyle = nudge > 0 ? '#ffffff' : col;
    drawPart(ctx, line, tx, y + 98, 'left');
    if (!split) {
        ctx.fillStyle = 'rgba(200,200,210,0.66)';
        drawPart(ctx, got, right, y + 98, 'right');
    }
    ctx.fillStyle = 'rgba(200,200,210,0.16)';
    ctx.fillRect(tx, y + 108, right - tx, 4);
    ctx.fillStyle = col;
    ctx.fillRect(tx, y + 108, (right - tx) * k, 4);
    ctx.restore();
    if (hitIdx >= 0) addHit('online', hitIdx, x, y, w, h);
}

export function drawLtmCard(ctx, W, y, tm, net, sel, hitIdx) {
    const live = ltmNow(net);
    const mode = live.mode;
    if (!mode) return;
    if (ltmLocked()) {
        drawLockedCard(ctx, W, y, tm, net, sel, hitIdx, live);
        return;
    }
    const fresh = ltmFresh();
    const col = mode.colour;
    const rgb = rgbOf(col);
    const game = net && net.game;
    const floor = floorPx(game, 1, CARD_MIN_CSS);
    const fp = (base) => floorPx(game, base, CARD_MIN_CSS);


    const tag = {
        text: live.forced ? t('LIMITED TIME  ·  TEST') : t('LIMITED TIME'),
        wt: 600,
        px: fp(15),
        tr: 5
    };
    const pill = {
        text: t('UNLOCKED'),
        wt: 700,
        px: fp(13),
        tr: 3
    };
    const ends = {
        text: t('ENDS IN {time}', {
            time: clockText(live.leftMs)
        }),
        wt: 300,
        px: fp(15),
        tr: 4
    };
    const rule = {
        text: t(mode.rule),
        wt: 300,
        px: fp(15),
        tr: 3
    };
    const next = {
        text: t('NEXT: {mode}', {
            mode: t(live.next.name)
        }),
        wt: 500,
        px: fp(14),
        tr: 3
    };
    const top = fresh ? [tag, pill, ends] : [tag, ends];
    const topGaps = 18 + 30 + (fresh ? 14 + 18 : 0);
    const split = splitRow(ctx, W, rule, next, floor);
    const w = cardWidth(ctx, W, rowsFor(top, topGaps, rule, next, split), floor),
        h = LTM_CARD_H;
    const x = W / 2 - w / 2;
    ctx.save();

    cardGround(ctx, x, y, w, h);
    roundRect(ctx, x, y, w, h, 16);
    const bg = ctx.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, `rgba(${rgb},${sel ? 0.22 : 0.12})`);
    bg.addColorStop(0.55, 'rgba(14,14,20,0.82)');
    bg.addColorStop(1, 'rgba(10,10,16,0.86)');
    ctx.fillStyle = bg;
    ctx.fill();
    const pulse = 0.5 + 0.5 * Math.sin(tm * 3);
    ctx.lineWidth = sel ? 2.5 : 1.5;
    ctx.strokeStyle = `rgba(${rgb},${sel ? 0.75 + 0.25 * pulse : 0.45})`;
    ctx.stroke();

    drawLtmIcon(ctx, mode.id, x + 70, y + h / 2, 100, col, tm);

    const tx = x + 140;
    const right = x + w - 24;

    ctx.fillStyle = col;
    ctx.globalAlpha = 0.55 + 0.45 * pulse;
    ctx.beginPath();
    ctx.arc(tx + 5, y + 26, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    fitParts(ctx, top, right - tx - topGaps, floor);
    drawPart(ctx, tag, tx + 18, y + 31, 'left');
    if (fresh) {

        const pw = pill.w + 18,
            ph = Math.round(pill.fpx * 1.6);
        const px = tx + 18 + tag.w + 14;
        roundRect(ctx, px, y + 31 - pill.fpx * 0.36 - ph / 2, pw, ph, ph / 2);
        ctx.fillStyle = `rgba(98,216,132,${0.75 + 0.25 * pulse})`;
        ctx.fill();
        ctx.fillStyle = '#0c1a10';
        drawPart(ctx, pill, px + pw / 2, y + 31);
    }

    ctx.fillStyle = 'rgba(200,200,210,0.78)';
    drawPart(ctx, ends, right, y + 31, 'right');

    let nameRoom = right - tx;
    const nextInk = `rgba(${rgbOf(live.next.colour)},0.85)`;
    if (split) {
        fitParts(ctx, [next], right - tx - NAME_ROOM, floor);
        ctx.fillStyle = nextInk;
        drawPart(ctx, next, right, y + 74, 'right');
        nameRoom = right - tx - next.w - 30;
    }

    ctx.fillStyle = BRIGHT;
    ctx.font = font(300, 38);
    const name = t(mode.name);
    fitFont(ctx, name, nameRoom, 9);
    tracked(ctx, name, tx, y + 74, 9, 'left');

    if (split) fitParts(ctx, [rule], right - tx, floor);
    else fitParts(ctx, [rule, next], right - tx - 30, floor);
    ctx.fillStyle = 'rgba(200,200,210,0.80)';
    drawPart(ctx, rule, tx, y + 104, 'left');
    if (!split) {
        ctx.fillStyle = nextInk;
        drawPart(ctx, next, right, y + 104, 'right');
    }
    ctx.restore();
    if (hitIdx >= 0) addHit('online', hitIdx, x, y, w, h);
}


export function ltmSearchLine(net) {
    const mode = net && net.searchLtm ? ltmById(net.searchLtm) : null;


    if (mode && (net.searchDuo || !isLtm(mode.id))) return net.searchDuo === 'pq' ? `${t(mode.name)}  ·  ${t('PARTY')}` : t(mode.name);
    return mode ? t('LIMITED TIME  ·  {mode}', {
        mode: t(mode.name)
    }) : '';
}


export function ltmSearchColour(net) {
    const mode = net && net.searchLtm ? ltmById(net.searchLtm) : null;
    return mode ? mode.colour : null;
}



function mySlot(game) {
    const net = game.online && game.net && game.net.playing ? game.net : null;
    return net ? net.slot : 0;
}

function gunName(id) {
    const g = gunById(id);
    return g ? t(g.name) : upper(String(id || ''));
}

function cardName(id) {
    const c = CARD_BY.get(id);
    return c ? upper(t(c.name)) : upper(String(id || ''));
}






export function drawGunGameHud(ctx, W, game, m, tm) {
    const players = game.players || [];
    const me = mySlot(game);
    const need = (m.meta && m.meta.kills) || GG_KILLS;
    const seats = [];
    for (let s = 0; s < players.length; s++) {
        const p = players[s];
        if (!p || p.vacant) continue;
        seats.push({
            s,
            p,
            k: (m.points && m.points[s]) | 0
        });
    }
    ctx.save();
    ctx.font = font(400, 24);
    const gw = 250,
        gap = 26;
    const total = seats.length * gw + (seats.length - 1) * gap;
    let x = W / 2 - total / 2;
    const y = 58;

    const bg = ctx.createLinearGradient(0, 0, 0, y + 64);
    bg.addColorStop(0, 'rgba(8,8,12,0.55)');
    bg.addColorStop(1, 'rgba(8,8,12,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(x - 60, 0, total + 120, y + 64);
    for (const st of seats) {
        const col = st.p.colour || INK;
        const mine = st.s === me;
        ctx.globalAlpha = st.p.dead ? 0.45 : 1;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x + 10, y - 7, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = mine ? BRIGHT : 'rgba(200,200,210,0.78)';
        ctx.font = font(mine ? 500 : 300, 17);
        const nm = upper(String(st.p.name || t('PLAYER {n}', {
            n: st.s + 1
        })));
        fitFont(ctx, nm, 130, 2);
        tracked(ctx, nm, x + 26, y - 1, 2, 'left');
        ctx.font = font(mine ? 600 : 400, 24);
        ctx.fillStyle = mine ? BRIGHT : INK;
        tracked(ctx, `${st.k}/${need}`, x + gw, y + 1, 1, 'right');

        for (let i = 0; i < need; i++) {
            const bx = x + (gw / need) * i;
            ctx.fillStyle = i < st.k ? col : 'rgba(200,200,210,0.18)';
            ctx.fillRect(bx, y + 10, gw / need - 3, 4);
        }
        x += gw + gap;
    }
    ctx.globalAlpha = 1;

    const p = players[me];
    if (p && !p.vacant) {

        const lv = ggLevelOf(m.points);
        const now = p.gear ? p.gear.g : '';
        const last = ((m.points && m.points[me]) | 0) >= need - 1;
        let line;
        if (last) line = t('LAST KILL WINS  ·  {gun}', {
            gun: gunName(now)
        });
        else line = t('{gun}  ·  NEXT: {next}', {
            gun: gunName(now),
            next: gunName(ggNextGun(game.seed >>> 0, 0, lv))
        });
        ctx.font = font(last ? 600 : 300, 18);
        ctx.fillStyle = last ? `rgba(255,145,48,${0.75 + 0.25 * Math.sin(tm * 6)})` : 'rgba(200,200,210,0.82)';
        fitFont(ctx, line, W - 120, 5);
        tracked(ctx, line, W / 2, y + 44, 5);
    }
    ctx.restore();
}





export function drawGunGameBanner(ctx, W, H, game, m, tm) {
    const me = mySlot(game);
    const p = (game.players || [])[me];
    if (!p) return;
    const hud = game.hud || (game.hud = {});
    const lv = p.ggLevel | 0;
    if (hud.ggSeen === undefined || hud.ggMatch !== m.startedAt) {
        hud.ggSeen = lv;
        hud.ggMatch = m.startedAt;
        hud.ggBannerT = lv === 0 ? 2.4 : 0;
    }
    if (lv !== hud.ggSeen) {
        hud.ggSeen = lv;
        hud.ggBannerT = 2.2;
    }
    if (!(hud.ggBannerT > 0)) return;
    hud.ggBannerT -= (game.time && game.time.realDt) || 1 / 60;
    const a = clamp(hud.ggBannerT / 0.4, 0, 1) * clamp((2.4 - hud.ggBannerT) / 0.2 + 0.2, 0, 1);
    const mode = ltmById('gungame');
    ctx.save();
    ctx.globalAlpha = a;
    const cy = H * 0.24;
    let sp = null;
    try {
        sp = p.gear ? fitSprite(p.gear, 220, 90, 'plain') : null;
    } catch (e) {
        sp = null;
    }
    if (sp && sp.main) {
        const w = sp.main.width,
            h = sp.main.height;
        if (sp.mag) ctx.drawImage(sp.mag, W / 2 - w / 2, cy - 70 - h / 2);
        ctx.drawImage(sp.main, W / 2 - w / 2, cy - 70 - h / 2);
    }
    ctx.fillStyle = mode.colour;
    ctx.font = font(600, 18);
    tracked(ctx, lv === 0 ? t('THE SAME GUN FOR BOTH') : t('NEW GUN FOR BOTH'), W / 2, cy - 2, 8);
    ctx.fillStyle = BRIGHT;
    ctx.font = font(200, 46);
    tracked(ctx, gunName(p.gear && p.gear.g), W / 2, cy + 48, 12);

    const parts = ['m', 'a', 'z'].map((k) => p.gear && p.gear[k] ? partById(p.gear[k]) : null)
        .filter(Boolean).map((q) => upper(t(q.name))).join('  ·  ');
    let ly = cy + 82;
    if (parts) {
        ctx.fillStyle = `rgba(255,145,48,0.85)`;
        ctx.font = font(400, 16);
        fitFont(ctx, parts, W - 160, 4);
        tracked(ctx, parts, W / 2, ly, 4);
        ly += 30;
    }
    ctx.fillStyle = 'rgba(200,200,210,0.85)';
    ctx.font = font(300, 18);
    const cards = (p.cards || []).map((c) => cardName(typeof c === 'string' ? c : c && c.id)).join('  ·  ');
    fitFont(ctx, cards, W - 160, 4);
    tracked(ctx, cards, W / 2, ly, 4);
    ctx.restore();
}


export function drawGunGameWin(ctx, W, H, game, m) {
    const s = m.winner >= 0 ? m.winner : m.lastKillWinner;
    const p = (game.players || [])[s];
    if (!p) return;
    const a = clamp(m.timer / 1.4, 0, 1);
    ctx.save();
    ctx.globalAlpha = 0.45 + 0.55 * (1 - a);
    ctx.fillStyle = p.colour || INK;
    ctx.font = font(200, 38);
    const label = t('{who} WINS THE GUN GAME', {
        who: upper(String(p.name || t('PLAYER {n}', {
            n: s + 1
        })))
    });
    fitFont(ctx, label, W - 80, 12);
    tracked(ctx, label, W / 2, H * 0.30, 12);
    ctx.restore();
}






export function drawPickEnemyNotes(ctx, W, H, game, m, tm) {
    const me = mySlot(game);
    const players = game.players || [];
    const hud = game.hud || (game.hud = {});
    const st = hud.pe && hud.pe.match === m.startedAt ? hud.pe : (hud.pe = {
        match: m.startedAt,
        n: {},
        got: [],
        gave: [],
        shownT: 0
    });
    const picking = game.state === 'cardPick';
    for (let s = 0; s < players.length; s++) {
        const p = players[s];
        if (!p) continue;
        const n = (p.cards || []).length;
        const was = st.n[s];
        st.n[s] = n;
        if (was === undefined || n <= was) continue;
        if (st.shownT > 0 && picking) {
            st.got = [];
            st.gave = [];
            st.shownT = 0;
        }
        const added = (p.cards || []).slice(was).map((c) => (typeof c === 'string' ? c : c && c.id));
        if (s === me) st.got.push(...added);
        else st.gave.push(...added);
    }
    if (game.state === 'spawning' || (game.state === 'fighting' && (m.fightT || 0) < 3.5)) {
        if (!st.got.length && !st.gave.length) return;
        st.shownT += (game.time && game.time.realDt) || 1 / 60;
        const foe = players.find((p, i) => p && i !== me && !p.vacant);
        const foeName = upper(String((foe && foe.name) || t('OPPONENT')));
        const mode = ltmById('pickenemy');
        const k = game.state === 'fighting' ? clamp((3.5 - (m.fightT || 0)) / 0.6, 0, 1) : 1;
        ctx.save();
        ctx.globalAlpha = k;
        let y = H * 0.20;
        if (st.got.length) {
            ctx.fillStyle = mode.colour;
            ctx.font = font(500, 20);
            const l1 = t('{name} GAVE YOU: {cards}', {
                name: foeName,
                cards: st.got.map(cardName).join(', ')
            });
            fitFont(ctx, l1, W - 120, 5);
            tracked(ctx, l1, W / 2, y, 5);
            y += 34;
        }
        if (st.gave.length) {
            ctx.fillStyle = 'rgba(200,200,210,0.80)';
            ctx.font = font(300, 18);
            const l2 = t('YOU GAVE {name}: {cards}', {
                name: foeName,
                cards: st.gave.map(cardName).join(', ')
            });
            fitFont(ctx, l2, W - 120, 4);
            tracked(ctx, l2, W / 2, y, 4);
        }
        ctx.restore();
    } else if (!picking && game.state !== 'roundEnd') {
        st.got = [];
        st.gave = [];
        st.shownT = 0;
    }
}


export function drawLtmTag(ctx, W, y, m) {
    const mode = ltmById(m && m.ltm);
    if (!mode) return;
    ctx.save();
    ctx.fillStyle = mode.colour;
    ctx.globalAlpha = 0.8;
    ctx.font = font(500, 14);
    tracked(ctx, t('LIMITED TIME  ·  {mode}', {
        mode: t(mode.name)
    }), W / 2, y, 5);
    ctx.restore();
}
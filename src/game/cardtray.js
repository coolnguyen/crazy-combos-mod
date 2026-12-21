/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















import {
    CARDS,
    victimView
} from '../combat/cards.js';
import {
    trayIds,
    trayIsBuild
} from './cardresolve.js';
import {
    drawCardFace,
    tracked,
    hexToRgbStr,
    CARD_BOX,
    PICK_TIMING,
    TRAY_TOP,
    TRAY_ROW_H,
    FACE_READ_CSS,
    FACE_MAX
} from './cardpick.js';
import {
    addHit,
    hoverIdx
} from './pointer.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    floorPx,
    cssScale
} from './uitheme.js';
import {
    clamp,
    lerp
} from '../shared.js';
import {
    t,
    upper
} from '../i18n.js';

const TEAM = ['#ff5a36', '#3aa0ff'];
const TEAM_RGB = ['255,90,54', '58,160,255'];
const INK = '#c8c8cd';
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const font = (weight, size) => `${weight} ${size}px ${FONT}`;
const LABEL_PX = 13;
const LABEL_TRACK = 3;


const labelPx = (game) => floorPx(game, LABEL_PX, 10);

const SHOW = {
    fighting: 1,
    spawning: 1,
    roundEnd: 1,
    paused: 1,
    cardPick: 1
};


const RIGHT = 34;
const TOP = TRAY_TOP;
const ROW_H = TRAY_ROW_H;
const TILE_H = 28;
const TILE_W = Math.round(TILE_H * CARD_BOX.w / CARD_BOX.h);
const TILE_GAP = 6;
const MAX_TILES_W = 340;
const NAME_GAP = 14;


const OPEN_S = 0.42;
const CLOSE_S = 0.26;




const PANEL_SCALE = 0.5;
const PANEL_SIDE = 40;
const PANEL_GAP = 14;
const PANEL_PAD = 18;
const PANEL_HEAD = 34;


const POP_S = 0.36;

let cardById = null;

function cardOf(id) {
    if (!cardById) {
        cardById = new Map();
        for (const c of CARDS)
            if (c && c.id) cardById.set(c.id, c);
    }
    return cardById.get(id) || null;
}

function stateOf(game) {
    if (!game.cardTray) {
        game.cardTray = {
            rows: [],
            bottom: 0,
            active: -1,
            rv: 0,
            panel: null,
            hideRow: -1,
            pop: null,
            t: 0,
            tile(pi, ci) {
                return tileRect(this, pi, ci);
            },
        };
    }
    return game.cardTray;
}

function tileRect(tray, pi, ci) {
    for (const r of tray.rows) {
        if (r.i !== pi) continue;
        const c = clamp(ci | 0, 0, Math.max(0, r.n - 1));
        return {
            x: r.x0 + c * r.step,
            y: r.y + (ROW_H - TILE_H) / 2,
            w: TILE_W,
            h: TILE_H
        };
    }
    return null;
}

function labelOf(game, p, i) {
    const net = game.online && game.net && game.net.playing ? game.net : null;
    if (net && i === net.slot) return t('YOU');
    if (net && p.name) return upper(p.name).slice(0, 14);
    return t('P{n}', {
        n: i + 1
    });
}

function trackedW(ctx, text, tr) {
    let w = 0;
    for (const ch of glyphs(text)) w += charW(ctx, ch) + tr;
    return Math.max(0, w - tr);
}

function measure(ctx, text) {
    let w = 0;
    for (const ch of glyphs(text)) w += charW(ctx, ch) + LABEL_TRACK;
    return Math.max(0, w - LABEL_TRACK);
}

function layoutRows(game, ctx, W, tray) {
    const players = game.players || [];
    const rows = tray.rows;
    rows.length = 0;
    ctx.font = font(400, labelPx(game));
    const build = trayIsBuild(game);
    let y = TOP;
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p || p.vacant) continue;
        const ids = trayIds(game, p);
        const n = ids.length;
        let step = TILE_W + TILE_GAP;
        if (n > 1 && (n - 1) * step + TILE_W > MAX_TILES_W) step = (MAX_TILES_W - TILE_W) / (n - 1);
        const tilesW = n ? (n - 1) * step + TILE_W : TILE_W;

        const x1 = W - RIGHT - ((game.safe && game.safe.right) || 0);
        const x0 = x1 - tilesW;
        const colour = p.colour || TEAM[i] || INK;
        const rgb = (p.colour && hexToRgbStr(p.colour)) || TEAM_RGB[i] || '204,204,216';
        const label = labelOf(game, p, i);
        const labelW = measure(ctx, label);
        const hx = x0 - NAME_GAP - labelW - 10;
        rows.push({
            i,
            ids,
            n,
            step,
            x0,
            x1,
            y,
            colour,
            rgb,
            label,
            hx,
            hw: x1 + 10 - hx,
            build
        });
        y += ROW_H;
    }
    tray.bottom = rows.length ? y : 0;
    tray.rowH = ROW_H;
    return rows;
}


export function renderCardTray(game, ctx, W, H) {
    const tray = stateOf(game);
    const state = game.state || (game.match && game.match.state) || 'menu';
    const rdt = (game.time && game.time.realDt) || 0;
    tray.t += rdt;
    if (!SHOW[state] || !game.players) {
        tray.rows.length = 0;
        tray.bottom = 0;
        tray.active = -1;
        tray.rv = 0;
        tray.panel = null;
        tray.pop = null;
        tray.hideRow = -1;
        return;
    }

    const rows = layoutRows(game, ctx, W, tray);
    if (!rows.length) return;


    const pk = game.pick;


    const landAt = PICK_TIMING.FLOURISH + (pk && pk.hold > 0 ? pk.hold : PICK_TIMING.HOLD) + PICK_TIMING.FLY * 0.8;
    const hideRow = (state === 'cardPick' && pk && !pk.pa && pk.locked && !pk.done && pk.flourishT < landAt) ?
        pk.player : -1;
    if (tray.hideRow >= 0 && hideRow !== tray.hideRow) tray.pop = {
        row: tray.hideRow,
        t: 0
    };
    tray.hideRow = hideRow;
    if (tray.pop) {
        tray.pop.t += rdt;
        if (tray.pop.t >= POP_S) tray.pop = null;
    }


    for (const r of rows) addHit('tray', r.i, r.hx, r.y, r.hw, ROW_H);
    if (tray.panel && tray.active >= 0 && tray.rv > 0.3) {
        const P = tray.panel;
        addHit('trayPanel', tray.active, P.x, P.y, P.w, P.h);
    }
    let hov = hoverIdx(game, 'tray');
    if (hov < 0) hov = hoverIdx(game, 'trayPanel');
    if (hov >= 0 && !rows.some((r) => r.i === hov)) hov = -1;
    if (hov >= 0 && hov !== tray.active) {

        tray.active = hov;
        tray.rv = 0;
    }
    if (hov >= 0) tray.rv = Math.min(1, tray.rv + rdt / OPEN_S);
    else tray.rv = Math.max(0, tray.rv - rdt / CLOSE_S);
    if (tray.rv <= 0 && hov < 0) {
        tray.active = -1;
        tray.panel = null;
    }

    ctx.save();
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';


    const lpx = labelPx(game);
    for (const r of rows) {
        ctx.font = font(400, lpx);
        ctx.fillStyle = r.colour;
        ctx.globalAlpha = 0.9;
        tracked(ctx, r.label, r.x0 - NAME_GAP, r.y + ROW_H / 2 + Math.round(lpx * 0.38), LABEL_TRACK, 'right');
        ctx.globalAlpha = 1;

        const lifted = r.i === tray.active && tray.rv > 0;
        const ty = r.y + (ROW_H - TILE_H) / 2;
        if (!r.n) {
            ctx.strokeStyle = `rgba(${r.rgb},0.22)`;
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 3]);
            rr(ctx, r.x0 + 0.5, ty + 0.5, TILE_W - 1, TILE_H - 1, 4);
            ctx.stroke();
            ctx.setLineDash([]);
            continue;
        }
        if (lifted) continue;
        for (let c = 0; c < r.n; c++) {
            if (r.i === hideRow && c === r.n - 1) continue;
            let k = 1;
            let ring = 0;
            if (tray.pop && tray.pop.row === r.i && c === r.n - 1) {
                const u = tray.pop.t / POP_S;
                k = 1 + 0.42 * (1 - u) * (1 - u);
                ring = 1 - u;
            }
            drawTile(ctx, r.x0 + c * r.step, ty, r.rgb, k, ring);
        }
    }


    const row = tray.active >= 0 ? rows.find((r) => r.i === tray.active) : null;
    if (row && tray.rv > 0) drawReveal(ctx, game, tray, row, W, H);
    else tray.panel = null;

    ctx.restore();
}


function drawTile(ctx, x, y, rgb, k, ring) {
    const w = TILE_W * k,
        h = TILE_H * k;
    const cx = x + TILE_W / 2,
        cy = y + TILE_H / 2;
    const x0 = cx - w / 2,
        y0 = cy - h / 2;
    ctx.fillStyle = '#14141c';
    rr(ctx, x0, y0, w, h, 4 * k);
    ctx.fill();
    ctx.strokeStyle = `rgba(${rgb},0.62)`;
    ctx.lineWidth = 1;
    rr(ctx, x0 + 0.5, y0 + 0.5, w - 1, h - 1, 4 * k);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(x0 + 3, y0 + 2, w - 6, 1);
    if (ring > 0) {
        const g = (1 - ring) * 9;
        ctx.strokeStyle = `rgba(${rgb},${(ring * 0.85).toFixed(3)})`;
        ctx.lineWidth = 2;
        rr(ctx, x0 - g, y0 - g, w + g * 2, h + g * 2, 5 + g);
        ctx.stroke();
    }
}

function easeInOut(u) {
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function easeOut(u) {
    const k = 1 - u;
    return 1 - k * k * k;
}









function drawReveal(ctx, game, tray, row, W, H) {
    const n = row.n;
    const css = cssScale(game);
    const top = tray.bottom + 12;
    const hpx0 = floorPx(game, 15, 10);
    const headH = Math.max(PANEL_HEAD, Math.round(hpx0 * 2.3));
    const availH = H - top - 28 - headH - PANEL_PAD * 2;


    const sl = (game.safe && game.safe.left) || 0,
        sr = (game.safe && game.safe.right) || 0;
    const availW = W - PANEL_SIDE * 2 - PANEL_PAD * 2 - sl - sr;
    const want = Math.max(PANEL_SCALE, FACE_READ_CSS / (FACE_MAX * css));

    let ps = 0,
        cols = 1;
    for (let r = 1; r <= Math.max(1, n); r++) {
        const c = Math.max(1, Math.ceil(n / r));
        if (r > 1 && Math.ceil(n / (r - 1)) === c) continue;
        const s = Math.min(want,
            (availW - (c - 1) * PANEL_GAP) / (c * CARD_BOX.w),
            (availH - (r - 1) * PANEL_GAP) / (r * CARD_BOX.h));
        if (s > ps + 1e-6) {
            ps = s;
            cols = c;
        }
    }
    ps = Math.max(0.16, ps);
    const rowsN = Math.max(1, Math.ceil(n / cols));
    const gridH = (s) => rowsN * CARD_BOX.h * s + (rowsN - 1) * PANEL_GAP;
    const readPx = FACE_READ_CSS / (ps * css);
    const cw = CARD_BOX.w * ps,
        ch = CARD_BOX.h * ps;
    const gridW = n ? cols * cw + (cols - 1) * PANEL_GAP : 220;
    const pw = gridW + PANEL_PAD * 2;
    const ph = headH + PANEL_PAD * 2 + (n ? gridH(ps) : 10);
    const px = Math.max(PANEL_SIDE + sl, W - RIGHT + 10 - sr - pw);
    const py = top;
    tray.panel = {
        x: px,
        y: py,
        w: pw,
        h: ph,
        s: ps
    };


    const a = easeOut(clamp(tray.rv * 1.7, 0, 1));
    const dy = (1 - a) * -10;
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(7,7,11,0.86)';
    rr(ctx, px, py + dy, pw, ph, 14);
    ctx.fill();
    ctx.strokeStyle = `rgba(${row.rgb},0.30)`;
    ctx.lineWidth = 1;
    rr(ctx, px + 0.5, py + dy + 0.5, pw - 1, ph - 1, 14);
    ctx.stroke();
    ctx.fillStyle = row.colour;
    const head = !n ? t('{who}  ·  NO CARDS YET', {
            who: row.label
        }) :
        n === 1 ? t('{who}  ·  1 CARD', {
            who: row.label
        }) :
        t('{who}  ·  {n} CARDS', {
            who: row.label,
            n
        });


    const hMin = Math.min(hpx0, floorPx(game, 9, 9));
    let hpx = hpx0;
    ctx.font = font(300, hpx);
    while (hpx > hMin && trackedW(ctx, head, 5) > pw - 16) {
        hpx -= 1;
        ctx.font = font(300, hpx);
    }
    tracked(ctx, head, px + pw / 2, py + dy + PANEL_PAD + Math.round(headH * 0.47), 5);
    ctx.globalAlpha = 1;
    if (!n) return;



    const st = n > 1 ? Math.min(0.07, 0.42 / (n - 1)) : 0;
    const span = 1 - st * (n - 1);
    const ty = row.y + (ROW_H - TILE_H) / 2;
    const k0 = TILE_H / CARD_BOX.h;
    const gx = px + PANEL_PAD,
        gy = py + PANEL_PAD + headH;
    for (let i = 0; i < n; i++) {
        const card = cardOf(row.ids[i]);
        const u = clamp((tray.rv - i * st) / span, 0, 1);
        const e = easeInOut(u);
        const fromX = row.x0 + i * row.step + TILE_W / 2,
            fromY = ty + TILE_H / 2;
        const toX = gx + (i % cols) * (cw + PANEL_GAP) + cw / 2;
        const toY = gy + Math.floor(i / cols) * (ch + PANEL_GAP) + ch / 2;
        const cx = lerp(fromX, toX, e);
        const cy = lerp(fromY, toY, e) - Math.sin(u * Math.PI) * 26;
        const k = lerp(k0, ps, e);
        const flip = Math.max(0.03, Math.abs(Math.cos(u * Math.PI)));
        if (u < 0.5 || !card) {

            const w = CARD_BOX.w * k * flip,
                h = CARD_BOX.h * k;
            const x0 = cx - w / 2,
                y0 = cy - h / 2;
            const r = Math.max(3, CARD_BOX.r * k);
            ctx.fillStyle = '#14141c';
            rr(ctx, x0, y0, w, h, Math.min(r, w / 2));
            ctx.fill();
            ctx.strokeStyle = `rgba(${row.rgb},0.62)`;
            ctx.lineWidth = 1;
            rr(ctx, x0 + 0.5, y0 + 0.5, Math.max(0, w - 1), h - 1, Math.min(r, w / 2));
            ctx.stroke();
        } else {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(k * flip, k);
            ctx.translate(-CARD_BOX.w / 2, -CARD_BOX.h / 2);




            drawCardFace(ctx, row.build ? victimView(card) : card, row.colour, row.rgb, tray.t, readPx, true);
            ctx.restore();
        }
    }
}

function rr(ctx, x, y, w, h, r) {
    const k = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + k, y);
    ctx.lineTo(x + w - k, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + k);
    ctx.lineTo(x + w, y + h - k);
    ctx.quadraticCurveTo(x + w, y + h, x + w - k, y + h);
    ctx.lineTo(x + k, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - k);
    ctx.lineTo(x, y + k);
    ctx.quadraticCurveTo(x, y, x + k, y);
    ctx.closePath();
}
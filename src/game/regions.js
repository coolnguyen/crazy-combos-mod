/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












import {
    REGIONS,
    liveRegions,
    AREAS
} from '../netconfig.js';
import {
    screenFrame,
    relayout,
    frameDy
} from './browse.js';
import {
    addHit,
    clickIdx,
    hoverMovedIdx
} from './pointer.js';
import {
    uiCompact,
    isTouch
} from './device.js';
import {
    hintFor
} from './hints.js';
import {
    drawItems,
    fitFont,
    fitTrack,
    floorPx,
    hint
} from './uitheme.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    t
} from '../i18n.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const font = (weight, size) => `${weight} ${size}px ${FONT}`;

const INK = '#e8e8f0';
const INK_DIM = 'rgba(200,200,210,0.62)';
const INK_FAINT = 'rgba(200,200,210,0.44)';
const HAIR = 'rgba(200,200,210,0.10)';
const ACCENT = '#4de3dc';
const ACCENT_SOFT = 'rgba(77,227,220,0.10)';
const ACCENT_LINE = 'rgba(77,227,220,0.55)';
const GOOD = '#43d675';
const OK = '#ffd23c';
const FAR = '#ff9130';




let W = 1920;
let H = 1080;
let ROW_H = 74;
let TOP = 250;
let SUB_Y = 194;
let HINT_Y = 990;

function fit(game) {
    relayout(game);
    const view = (game && game.view) || {
        w: 1920,
        h: 1080
    };
    W = view.w || 1920;
    H = view.h || 1080;




    if (uiCompact()) {
        SUB_Y = 116;
        TOP = 172;
        ROW_H = 56;
        HINT_Y = H - 56;
    } else {
        SUB_Y = 194;
        TOP = 250;
        ROW_H = 74;
        HINT_Y = H - 90;
    }

    const fd = frameDy();
    SUB_Y += fd;
    TOP += fd;


    const sf = (game && game.safe) || {};
    SX = Math.max(sf.left || 0, sf.right || 0);
}
let SX = 0;









function grid(n, wide = false) {
    const lastY = HINT_Y - 100;
    const fits = Math.floor((lastY - TOP) / ROW_H) + 1;
    if (n <= fits) {
        return {
            cols: 1,
            per: n,
            rowH: ROW_H,
            k: 1,
            x0: W / 2 - 460,
            colW: 920,
            gap: 0
        };
    }
    const cols = 2;
    const per = Math.ceil(n / cols);
    const rowH = Math.min(ROW_H, Math.floor((lastY - TOP) / Math.max(1, per - 1)));
    const half = wide ? W / 2 - 40 - SX : Math.min(780, W / 2 - 50 - SX);
    const gap = 40;
    return {
        cols,
        per,
        rowH,
        k: Math.max(0.6, rowH / ROW_H),
        x0: W / 2 - half,
        colW: (2 * half - gap) / cols,
        gap
    };
}


function pingColour(ms) {
    if (!ms) return INK_FAINT;
    if (ms < 80) return GOOD;
    if (ms < 140) return OK;
    return FAR;
}

function tracked(ctx, text, x, y, tracking, align) {
    const s = glyphs(text);
    let total = 0;
    for (let i = 0; i < s.length; i++) total += charW(ctx, s[i]) + tracking;
    total -= tracking;
    let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    const prevAlign = ctx.textAlign;
    ctx.textAlign = 'left';
    for (let i = 0; i < s.length; i++) {
        ctx.fillText(s[i], cx, y);
        cx += charW(ctx, s[i]) + tracking;
    }
    ctx.textAlign = prevAlign;
    return total;
}

function hairline(ctx, x0, x1, y, style) {
    ctx.strokeStyle = style || HAIR;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, y + 0.5);
    ctx.lineTo(x1, y + 0.5);
    ctx.stroke();
}

const state = {
    sel: 0,
    rows: [],
    probeT: 0,
    t: 0
};

function netOf(game) {
    return game && game.net;
}


function edgeOn(net) {
    return !!(net && net.edge && typeof net.setArea === 'function');
}


function hereId(net) {
    if (edgeOn(net)) {
        const a = net.playArea();
        return a ? a.id : null;
    }
    return net && net.region ? net.region.id : null;
}


function probeRows(net) {
    if (!edgeOn(net)) return;
    net.probeAreas().then(() => {
        state.rows = buildRows(net);
    }).catch(() => {});
}


function buildRows(net) {
    const rows = edgeOn(net) ?
        AREAS.map((a) => ({
            id: a.id,
            label: a.label,
            short: a.id,
            ms: net.areaPings[a.id] || 0
        })) :
        liveRegions().map((r) => ({
            id: r.id,
            label: r.label,
            short: r.short,
            ms: (net && net.regionPings[r.id]) || 0,
        }));
    rows.sort((a, b) => {
        const am = a.ms || 1e9;
        const bm = b.ms || 1e9;
        return am - bm;
    });
    return rows;
}

export const regionScreen = {
    enter(game) {
        fit(game);
        const net = netOf(game);
        state.rows = buildRows(net);
        state.probeT = 15;
        const here = hereId(net);
        const i = state.rows.findIndex((r) => r.id === here);
        state.sel = i >= 0 ? i : 0;
        if (net) probeRows(net);
    },

    update(game) {
        fit(game);
        const net = netOf(game);
        const inp = game.input && game.input.players && game.input.players[0];
        if (!net || !inp) return;



        const rdt = (game.time && game.time.realDt) || 0;
        state.t += rdt;
        state.probeT -= rdt;
        if (state.probeT <= 0) {
            state.probeT = 15;
            probeRows(net);
        }

        const typed = (game.input && game.input.typedFrame) || [];
        for (const key of typed) {
            if (key === 'Backspace') {
                net.backToMenu();
                return;
            }
        }

        if (clickIdx(game, 'regionback') === 0) {
            net.backToMenu();
            return;
        }

        const n = state.rows.length;
        if (!n) return;
        if (inp.leftPressed) state.sel = (state.sel + n - 1) % n;
        if (inp.rightPressed) state.sel = (state.sel + 1) % n;

        const hov = hoverMovedIdx(game, 'region');
        if (hov >= 0) state.sel = Math.min(n - 1, hov);
        let confirm = inp.confirmPressed;
        const click = clickIdx(game, 'region');
        if (click >= 0) {
            state.sel = Math.min(n - 1, click);
            confirm = true;
        }

        if (confirm) {
            const row = state.rows[state.sel];
            if (row && edgeOn(net)) {
                net.setArea(row.id);
                net.message = null;
            }
            net.backToMenu();
        }
    },

    render(game, ctx) {
        fit(game);
        const net = netOf(game);
        const tt = state.t;


        screenFrame(ctx, t('REGION'), tt);

        ctx.fillStyle = INK_DIM;
        ctx.font = font(300, 19);
        const sub = t('PRIVATE ROOM CODES STILL WORK ACROSS REGIONS — PUBLIC ROOMS ARE PER REGION');
        fitFont(ctx, sub, W - 80, 4);
        tracked(ctx, sub, W / 2, SUB_Y, 4, 'center');


        const tagPx = (k) => floorPx(game, Math.round(16 * k), 7);
        const g = grid(state.rows.length, tagPx(1) > 16);
        const x0 = g.x0;
        const x1 = g.x0 + g.cols * g.colW + (g.cols - 1) * g.gap;
        const k = g.k;
        const here = hereId(net);

        const home = !edgeOn(net) && net && net.homeRegion ? net.homeRegion.id : null;

        hairline(ctx, x0, x1, TOP - 26);

        state.rows.forEach((row, i) => {
            const col = Math.floor(i / g.per);
            const y = TOP + (i % g.per) * g.rowH;
            const cx0 = x0 + col * (g.colW + g.gap);
            const cx1 = cx0 + g.colW;
            const cw = g.colW;

            const on = i === state.sel && !isTouch();
            const boxT = y - Math.round(34 * k);
            addHit('region', i, cx0, boxT, cw, g.rowH - 6);
            if (on) {
                ctx.fillStyle = ACCENT_SOFT;
                ctx.fillRect(cx0, boxT, cw, g.rowH - 6);
                ctx.fillStyle = ACCENT_LINE;
                ctx.fillRect(cx0, boxT, 3, g.rowH - 6);
            }



            ctx.font = font(300, Math.round(26 * k));
            const ping = row.ms ? t('{ms} MS', {
                ms: row.ms
            }) : '—';
            const pingL = cx1 - 30 * k - fitFont(ctx, ping, 1e9, 5);
            const tag = row.id === here ? t('CONNECTED') : row.id === home ? t('YOUR REGION') : '';
            let tagW = 0;
            if (tag) {
                ctx.font = font(300, tagPx(k));
                tagW = fitFont(ctx, tag, 1e9, 5);
            }
            const lx = cx0 + 30 * k;
            const tagCol = g.cols > 1 ? cx0 + cw * 0.57 : cx0 + 560;
            const end = (tag ? pingL - 24 - tagW - 20 : pingL - 24) - lx;
            ctx.fillStyle = on ? INK : INK_DIM;
            ctx.font = font(on ? 300 : 200, Math.round(28 * k));
            const label = t(row.label);
            const room = Math.max(60, end);
            const ltr = fitTrack(ctx, label, room, 6, 2);
            const lw = fitFont(ctx, label, room, ltr);
            tracked(ctx, label, lx, y, ltr);

            if (tag) {
                ctx.fillStyle = ACCENT;
                ctx.font = font(300, tagPx(k));

                const tx = Math.max(lx + lw + 20, Math.min(tagCol, pingL - 24 - tagW));
                fitFont(ctx, tag, pingL - 24 - tx, 5);
                tracked(ctx, tag, tx, y - 2, 5);
            }

            ctx.fillStyle = pingColour(row.ms);
            ctx.font = font(300, Math.round(26 * k));
            tracked(ctx, ping, cx1 - 30 * k, y, 5, 'right');
            hairline(ctx, cx0, cx1, y + g.rowH - Math.round(40 * k));
        });

        if (!state.rows.length) {
            ctx.fillStyle = INK_FAINT;
            ctx.font = font(300, 24);
            tracked(ctx, t('NO REGIONS AVAILABLE'), W / 2, TOP + 40, 6, 'center');
        }

        if (isTouch()) {
            drawItems(ctx, W, HINT_Y, [t('BACK')], -1, tt, 'regionback');
        } else {
            hint(ctx, W, HINT_Y, hintFor('chooseBack'), tt);
        }
    },
};

export {
    REGIONS
};
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */














import {
    tracked
} from './cardpick.js';
import {
    font,
    fitFont,
    floorPx,
    floorWeight
} from './uitheme.js';
import {
    t,
    N_
} from '../i18n.js';
import {
    glyphs
} from '../render/textw.js';
import {
    frameView
} from './pointer.js';

const INK = '#e8e8f0';
const DIM = 'rgba(200,200,210,0.62)';

export const BAND_H = 158;
export const SPEAKER = N_('THE SMITH');

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);






const WRAPS = new Map();
const WRAPS_MAX = 24;
const docFonts = (typeof document !== 'undefined' && document.fonts) || null;







export function wrap(ctx, text, max, tracking) {
    const key = `${ctx.font}|${max}|${tracking}|${text}`;
    const kept = WRAPS.get(key);
    if (kept) return kept;
    const lines = wrapLines(ctx, text, max, tracking);
    if (!docFonts || docFonts.status === 'loaded') {
        if (WRAPS.size >= WRAPS_MAX) WRAPS.clear();
        WRAPS.set(key, lines);
    }
    return lines;
}

function wrapLines(ctx, text, max, tracking) {
    const words = String(text).split(' ');
    const width = (s) => {
        let w = 0;
        for (const ch of glyphs(s)) w += ctx.measureText(ch).width + tracking;
        return s.length ? w - tracking : 0;
    };
    const lines = [];
    let line = '';
    for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (line && width(next) > max) {
            lines.push(line);
            line = word;
        } else line = next;
        while (width(line) > max && Array.from(line).length > 1) {
            const chars = Array.from(line);
            let n = chars.length - 1;
            while (n > 1 && width(chars.slice(0, n).join('')) > max) n--;
            lines.push(chars.slice(0, n).join(''));
            line = chars.slice(n).join('');
        }
    }
    if (line) lines.push(line);
    return lines;
}


function capK(cap) {
    return easeOut(cap.t / 0.18) * clamp01((cap.dur - cap.t) / 0.22 + 0.35);
}





function bandOf(ctx, W, cap, game, maxW = 0) {
    const px = game ? floorPx(game, 27, 16) : 27;
    const spx = game ? floorPx(game, 15, 10) : 15;
    const weight = game ? floorWeight(game, 300) : 300;
    const big = px > 27;
    ctx.font = font(weight, px);
    let lw = big ? W - 120 : Math.min(1180, W - 200);
    if (maxW > 0) lw = Math.max(px * 8, Math.min(lw, maxW));
    const lines = wrap(ctx, cap.text, lw, 1.5);
    const lh = big ? Math.round(px * 1.3) : 36;
    const bandH = big ? Math.max(BAND_H, 22 + spx + 14 + px + (lines.length - 1) * lh + 26) : BAND_H;
    return {
        px,
        spx,
        weight,
        big,
        lines,
        lh,
        bandH
    };
}














function laneOf(game) {
    const pk = game && game.pick;
    const l = pk && pk.lane;
    if (!l || l.t !== pk.t) return null;


    if ((game.versus && game.versus.active) || (game.spin && game.spin.active)) return null;
    return l;
}







const PAGES = new Map();

function lanePages(ctx, text, maxW, minW, fit) {
    const key = `${ctx.font}|${maxW}|${fit}|${text}`;
    const kept = PAGES.get(key);
    if (kept) return kept;
    let lines = wrapLines(ctx, text, maxW, 1.5);
    let per = fit;
    if (lines.length > fit) {
        const n = Math.ceil(lines.length / fit);
        per = Math.ceil(lines.length / n);
        let lo = minW,
            hi = maxW;
        while (hi - lo > 2) {
            const mid = (lo + hi) / 2;
            if (wrapLines(ctx, text, mid, 1.5).length <= n * per) hi = mid;
            else lo = mid;
        }
        lines = wrapLines(ctx, text, hi, 1.5);
    }
    const pages = [];
    for (let i = 0; i < lines.length; i += per) pages.push(lines.slice(i, i + per));
    if (!docFonts || docFonts.status === 'loaded') {
        if (PAGES.size >= WRAPS_MAX) PAGES.clear();
        PAGES.set(key, pages);
    }
    return pages;
}

function drawLane(ctx, cap, game, lane, k) {
    const px = floorPx(game, 27, 16);
    const weight = floorWeight(game, 300);
    ctx.font = font(weight, px);
    const lh = Math.round(px * 1.22);
    const first = lane.y0 + Math.round(px * 0.78);
    const last = lane.y1 - Math.max(8, Math.round(px * 0.3));
    const fit = first > last ? 0 : 1 + Math.floor((last - first) / lh);
    if (fit < 1) {
        cap.held = true;
        return 0;
    }
    cap.held = false;


    const pages = lanePages(ctx, cap.text, Math.max(px * 8, lane.w - 160), px * 8, fit);
    let page = pages[0] || [],
        a = 1;
    if (pages.length > 1) {
        const len = pages.map((p) => p.join(' ').length + 4);
        const mean = len.reduce((x, v) => x + v, 0) / len.length;
        const w = len.map((v) => Math.max(v, mean * 0.5));
        const tot = w.reduce((x, v) => x + v, 0);
        const per = Math.max(0.1, cap.dur) / tot;
        let at = 0,
            i = 0;
        while (i < pages.length - 1 && cap.t >= at + w[i] * per) {
            at += w[i] * per;
            i++;
        }
        page = pages[i];
        if (i > 0) a = clamp01((cap.t - at) / 0.15);
    }
    const room = last - first - (page.length - 1) * lh;
    let y = first + Math.max(0, Math.round(room / 2));
    const top = lane.y0 - 6;
    const g = ctx.createLinearGradient(0, top, 0, lane.y1);
    g.addColorStop(0, 'rgba(4,4,7,0)');
    g.addColorStop(0.35, `rgba(4,4,7,${0.6 * k})`);
    g.addColorStop(1, `rgba(4,4,7,${0.8 * k})`);
    ctx.fillStyle = g;
    ctx.fillRect(lane.cx - lane.w / 2, top, lane.w, lane.y1 - top);
    ctx.globalAlpha = k * a;
    ctx.fillStyle = INK;
    for (const line of page) {
        tracked(ctx, line, lane.cx, y, 1.5);
        y += lh;
    }
    ctx.globalAlpha = 1;
    return lane.y1 - top;
}

















export function drawCaption(ctx, W, H, safe, cap, game = null, o = null) {
    if (!cap || !cap.text) return 0;
    const k = capK(cap);
    if (k <= 0.01) return 0;
    const lane = game ? laneOf(game) : null;
    if (lane) return drawLane(ctx, cap, game, lane, k);
    cap.held = false;

    const {
        px,
        spx,
        weight,
        big,
        lines,
        lh,
        bandH
    } = bandOf(ctx, W, cap, game, (o && o.maxW) || 0);


    const low = game ? frameView().low : Infinity;
    const bottom = Math.min(H - ((safe && safe.bottom) || 0), low - 10);
    const top = bottom - bandH;



    const g = ctx.createLinearGradient(0, top - 40, 0, bottom);
    g.addColorStop(0, 'rgba(4,4,7,0)');
    g.addColorStop(0.45, `rgba(4,4,7,${0.72 * k})`);
    g.addColorStop(1, `rgba(4,4,7,${0.88 * k})`);
    ctx.fillStyle = g;
    const keep = o && o.keep;
    if (keep) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, top - 40, W, bandH + 40);
        ctx.rect(keep.x - 8, keep.y - 8, keep.w + 16, keep.h + 16);
        ctx.clip('evenodd');
    }
    ctx.fillRect(0, top - 40, W, bandH + 40);
    if (keep) ctx.restore();

    ctx.globalAlpha = k;
    ctx.fillStyle = DIM;
    ctx.font = font(weight, spx);
    fitFont(ctx, t(SPEAKER), W - 200, 9);
    tracked(ctx, t(SPEAKER), W / 2, big ? top + 22 + spx : top + 40, 9);

    ctx.fillStyle = INK;
    ctx.font = font(weight, px);
    let y = big ? top + 22 + spx + 14 + px : top + 86 - (lines.length - 1) * lh * 0.5;
    for (const line of lines) {
        tracked(ctx, line, W / 2, y, 1.5);
        y += lh;
    }
    ctx.globalAlpha = 1;
    return bandH;
}







export function renderSpeech(game, ctx) {
    if (!game || !game.vo) return;
    if (game.tutorial && game.tutorial.overlay) return;
    const cap = game.vo.caption;
    if (!cap || !cap.text) return;
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const safe = game.safe || {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
    };
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    drawCaption(ctx, W, H, safe, cap, game);
    ctx.restore();
}
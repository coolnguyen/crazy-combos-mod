/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



import {
    tracked
} from './cardpick.js';
import {
    addHit,
    addKeep,
    frameView,
    lowestAbove
} from './pointer.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    isCJK
} from '../i18n.js';
import {
    deviceClass
} from './device.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
export const font = (weight, size) => `${weight} ${size}px ${FONT}`;








export function cssPerUnit(ctx) {
    try {
        const cv = ctx.canvas;
        const t = ctx.getTransform();
        const k = cv && cv.clientWidth > 0 && cv.width > 0 ? cv.clientWidth / cv.width : 0;
        return k * Math.hypot(t.a, t.b);
    } catch (e) {
        return 0;
    }
}
export function unitsForCss(ctx, css) {
    const k = cssPerUnit(ctx);
    return k > 0 ? Math.ceil((css / k) * 10) / 10 : 0;
}








export function fitFont(ctx, text, maxW, tracking = 0) {
    const s = glyphs(text);
    if (!s.length || !(maxW > 0)) return 0;
    let inked = 0;
    for (const ch of s) inked += charW(ctx, ch);
    const gaps = tracking * (s.length - 1);
    if (inked + gaps <= maxW || inked <= 0) return inked + gaps;
    const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font);
    if (!m) return inked + gaps;
    const k = Math.max(0.45, (maxW - gaps) / inked);
    ctx.font = ctx.font.replace(m[0], `${Math.floor(parseFloat(m[1]) * k * 10) / 10}px`);
    return inked * k + gaps;
}


const ICON_H = 40,
    ICON_GAP = 12,
    NOTE_PX = 21,
    NOTE_GAP = 10;
const GOLD = '242,196,67';



const BOX_PAD = 24,
    BOX_UP = 36,
    BOX_DOWN = 14,
    BOX_R = 12;
































export function drawItems(ctx, W, y, items, sel, t, hitId, room = W - 80, opts = null) {
    let k = 1;
    let gap = 96;
    let track = 6;
    const labels = items.map((it) => (typeof it === 'string' ? it : it.label));
    const measure = () => items.map((it, i) => {
        ctx.font = font(300, Math.floor(30 * k));
        let tw = 0;
        for (const ch of labels[i]) tw += ctx.measureText(ch).width + track;
        tw -= track;
        let iw = 0,
            nw = 0;
        if (typeof it !== 'string') {
            if (it.icon) iw = Math.round(iconH(it) * k * it.icon.ratio) + Math.round(ICON_GAP * k);
            if (it.note) {
                ctx.font = font(500, Math.floor(NOTE_PX * k));
                nw = Math.round(NOTE_GAP * k) + trackedWidth(ctx, it.note, 2);
            }
        }
        return {
            tw,
            iw,
            nw,
            w: iw + tw + nw,
            off: 0
        };
    });
    const even = (ps) => {
        if (!(opts && opts.equal)) return ps;
        const m = Math.max(...ps.map((p) => p.w));
        for (const p of ps) {
            p.off = (m - p.w) / 2;
            p.w = m;
        }
        return ps;
    };
    let parts = even(measure());
    const sum = () => parts.reduce((a, p) => a + p.w, 0) + gap * (items.length - 1);
    let total = sum();

    if (total > room && total > 0) {
        k = Math.max(0.5, room / total);
        gap = Math.round(gap * k);


        track = Math.round(6 * k * 10) / 10;
        parts = even(measure());
        total = sum();
    }
    const labelFont = font(300, Math.floor(30 * k));
    let x = W / 2 - total / 2;
    for (let i = 0; i < items.length; i++) {
        const it = typeof items[i] === 'string' ? null : items[i];
        const P = parts[i];
        const isSel = i === sel;
        const dim = it && it.dim;
        const glow = (it && it.glow) | 0;
        const glowA = glow ? (it.glowA == null ? 1 : it.glowA) : 0;
        const tint = (it && it.tint) || '';
        if (glowA > 0) guideGlow(ctx, x, y, P.w, t, glow, glowA, k, it.icon ? iconH(it) - 7 : 24);



        const padX = Math.round(BOX_PAD * k);
        const up = Math.round(Math.max(BOX_UP, it && it.icon ? iconH(it) - 4 : 0) * k);
        const bx0 = x - padX,
            by0 = y - up,
            bw0 = P.w + padX * 2,
            bh0 = up + Math.round(BOX_DOWN * k);

        if (it) it.drawn = {
            x: bx0,
            y: by0,
            w: bw0,
            h: bh0,
            base: y,
            cx: x + P.off + P.iw + P.tw / 2
        };
        ctx.save();
        roundRect(ctx, bx0, by0, bw0, bh0, BOX_R * k);
        const breath = 0.5 + 0.5 * Math.sin(t * 3);
        if (!glowA) {
            ctx.fillStyle = isSel ? (dim ? 'rgba(232,232,240,0.08)' : 'rgba(232,232,240,0.15)') : 'rgba(10,10,16,0.55)';
            ctx.fill();
            if (tint) {
                ctx.fillStyle = `rgba(${tint},${dim ? 0.06 : isSel ? 0.24 : 0.1 + 0.07 * breath})`;
                ctx.fill();
            }
        }
        ctx.lineWidth = isSel ? 2 : 1.5;
        ctx.strokeStyle = glowA > 0 ? `rgba(${GOLD},${(0.45 + 0.4 * (isSel ? breath : 0)) * glowA})` :
            tint ? `rgba(${tint},${dim ? 0.35 : isSel ? 0.75 + 0.25 * breath : 0.55 + 0.3 * breath})` :
            isSel ? `rgba(232,232,240,${dim ? 0.4 : 0.7 + 0.25 * breath})` :
            dim ? 'rgba(200,200,210,0.16)' : 'rgba(200,200,210,0.4)';
        ctx.stroke();
        ctx.restore();
        if (it && it.icon) {
            const ih = iconH(it) * k;
            ctx.save();
            if (!isSel && !glowA) ctx.globalAlpha *= 0.85;
            it.icon.draw(ctx, x + P.off, y + 7 * k - ih, ih * it.icon.ratio, ih, t, glowA > 0 ? glow : 0);
            ctx.restore();
        }
        ctx.font = labelFont;
        ctx.fillStyle = isSel ?
            (dim ? 'rgba(232,232,240,0.70)' : '#e8e8f0') :
            (dim ? 'rgba(200,200,210,0.38)' : 'rgba(214,214,224,0.86)');

        if (glowA > 0) ctx.fillStyle = mixGold(ctx.fillStyle, glow, glowA);
        else if (tint) ctx.fillStyle = `rgba(${tint},${dim ? 0.6 : isSel ? 1 : 0.92})`;
        const tx = x + P.off + P.iw;
        tracked(ctx, labels[i], tx + P.tw / 2, y, track);
        if (it && it.note) {
            ctx.save();
            ctx.font = font(500, Math.floor(NOTE_PX * k));
            ctx.fillStyle = `rgba(${GOLD},${(it.noteA == null ? 1 : it.noteA) * (isSel || glowA > 0 ? 1 : 0.8)})`;
            tracked(ctx, it.note, tx + P.tw + Math.round(NOTE_GAP * k), y, 2, 'left');
            ctx.restore();
            ctx.font = labelFont;
        }


        const badge = it && it.badge;
        if (badge) {
            const f0 = ctx.font;
            const bs = it.bpx || 14;
            ctx.font = font(700, bs);
            const bw = Math.max(bs * 1.6, ctx.measureText(String(badge)).width + 12),
                bh = bs * 1.5;
            const bx = bx0 + bw0 - bw * 0.6,
                by = by0 - bh * 0.45;
            ctx.fillStyle = 'rgba(98,216,132,0.95)';
            ctx.beginPath();
            ctx.arc(bx + bh / 2, by + bh / 2, bh / 2, Math.PI / 2, Math.PI * 1.5);
            ctx.arc(bx + bw - bh / 2, by + bh / 2, bh / 2, -Math.PI / 2, Math.PI / 2);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#0c1a10';
            tracked(ctx, String(badge), bx + bw / 2, by + bh * 0.74, 0);
            ctx.font = f0;
        }
        if (hitId && !(it && it.noHit)) {
            addHit((it && it.hitId) || hitId, it && it.hitIdx != null ? it.hitIdx : i, x - gap / 2 + 4, y - 44, P.w + gap - 8, 70);
        }
        x += P.w + gap;
    }
    return total;
}


function iconH(it) {
    return (it.icon && it.icon.h) || ICON_H;
}


function mixGold(base, lvl, a) {
    const m = /rgba?\(([^)]+)\)/.exec(base);
    let r = 232,
        g = 232,
        b = 240,
        al = 1;
    if (m) {
        const v = m[1].split(',').map(Number);
        [r, g, b] = v;
        al = v.length > 3 ? v[3] : 1;
    } else if (/^#[0-9a-f]{6}$/i.test(base)) {
        r = parseInt(base.slice(1, 3), 16);
        g = parseInt(base.slice(3, 5), 16);
        b = parseInt(base.slice(5, 7), 16);
    }

    const to = lvl >= 2 ? [255, 209, 102] : [255, 236, 186];
    const f = a * (lvl >= 2 ? 1 : 0.9);
    const mix = (p, q) => Math.round(p + (q - p) * f);
    const alpha = al + (Math.max(al, lvl >= 2 ? 1 : 0.92) - al) * a;
    return `rgba(${mix(r, to[0])},${mix(g, to[1])},${mix(b, to[2])},${alpha})`;
}









export function guideGlow(ctx, x, y, w, t, lvl, a = 1, k = 1, top = 24) {
    const loud = lvl >= 2;
    const padX = 22 * k;
    const x0 = x - padX,
        w0 = w + padX * 2;
    const y0 = y - (top + 12) * k,
        h0 = (top + 12 + 28) * k;
    const r = 12 * k;
    const breath = 0.5 + 0.5 * Math.sin(t * (loud ? 4.2 : 2.8));
    const ph = (t * (loud ? 0.8 : 0.42)) % 1;
    const g = ph * 18 * k;
    ctx.save();
    ctx.lineWidth = loud ? 3 : 2;
    ctx.strokeStyle = `rgba(${GOLD},${a * (loud ? 0.7 : 0.5) * (1 - ph) * (1 - ph)})`;
    roundRect(ctx, x0 - g, y0 - g, w0 + g * 2, h0 + g * 2, r + g);
    ctx.stroke();
    ctx.fillStyle = `rgba(${GOLD},${a * (loud ? 0.12 + 0.12 * breath : 0.07 + 0.07 * breath)})`;
    roundRect(ctx, x0, y0, w0, h0, r);
    ctx.fill();
    ctx.lineWidth = loud ? 2.5 : 1.5;
    ctx.strokeStyle = `rgba(${GOLD},${a * (loud ? 0.65 + 0.35 * breath : 0.4 + 0.3 * breath)})`;
    roundRect(ctx, x0, y0, w0, h0, r);
    ctx.stroke();
    ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
    const q = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + q, y);
    ctx.arcTo(x + w, y, x + w, y + h, q);
    ctx.arcTo(x + w, y + h, x, y + h, q);
    ctx.arcTo(x, y + h, x, y, q);
    ctx.arcTo(x, y, x + w, y, q);
    ctx.closePath();
}








export function hint(ctx, W, y, text, t, maxW = W - 80, minPx = 0, at = null) {

    if (!(minPx > 0)) minPx = phoneFloor(10);
    const pairs = controlPairs(text);
    if (pairs) return controls(ctx, W, y, pairs, maxW, minPx, at);
    ctx.fillStyle = 'rgba(200,200,210,0.70)';


    const px0 = Math.max(19, minPx);
    ctx.font = font(300, px0);
    const track = fitTrack(ctx, text, maxW, 7, 3);
    fitFont(ctx, text, maxW, track);
    ctx.globalAlpha = 0.86 + 0.14 * Math.sin(t * 3.2);



    const two = minPx > 0 && pxOf(ctx) < minPx ? halves(text) : null;
    if (two) {
        ctx.font = font(300, px0);
        const tk = Math.min(fitTrack(ctx, two[0], maxW, 7, 3), fitTrack(ctx, two[1], maxW, 7, 3));
        let px = px0;
        for (const line of two) {
            ctx.font = font(300, px0);
            fitFont(ctx, line, maxW, tk);
            px = Math.min(px, pxOf(ctx));
        }
        ctx.font = font(300, px);
        const half = Math.round(px * 0.7);
        tracked(ctx, two[0], W / 2, y - half, tk);
        tracked(ctx, two[1], W / 2, y + half, tk);
        const hw = Math.max(trackedWidth(ctx, two[0], tk), trackedWidth(ctx, two[1], tk));
        addKeep(W / 2 - hw / 2 - 8, y - half - px, hw + 16, 2 * half + px * 1.35);
        ctx.globalAlpha = 1;
        return y + half + px * 0.35;
    }
    tracked(ctx, text, W / 2, y, track);

    const hw = trackedWidth(ctx, text, track),
        px = pxOf(ctx);
    addKeep(W / 2 - hw / 2 - 8, y - px, hw + 16, px * 1.35);
    ctx.globalAlpha = 1;
    return y + px * 0.35;
}
















const CONTROLS_CSS = 10;
const CONTROLS_GAP_CSS = 14;

const PAIR_SEP = /\s+·\s+|\s{3,}/;
const PAD_GLYPH = /[ⒶⒷⓍⓎ✕○△□]|\b[LR][BT]\b|\bSTART\b/;
const INK_EDGE = '122,170,255';






export function controlPairs(text) {
    const parts = String(text || '').trim().split(PAIR_SEP).map((p) => p.trim()).filter((p) => p && p !== '·');
    let keyed = 0;
    const out = parts.map((p) => {
        const i = p.indexOf('  ');
        if (i <= 0) return {
            key: '',
            verb: p
        };
        keyed++;
        return {
            key: p.slice(0, i).trim(),
            verb: p.slice(i).trim()
        };
    });
    return keyed ? out : null;
}


function controlRows(items, gap, room) {
    const widest = Math.max(...items.map((it) => it.w));
    const total = items.reduce((a, it) => a + it.w, 0) + gap * (items.length - 1);
    for (let n = 1; n <= items.length; n++) {
        for (let lim = Math.max(widest, total / n); lim <= room + 0.5; lim *= 1.05) {
            const rows = [
                []
            ];
            let w = 0;
            for (const it of items) {
                const add = rows[rows.length - 1].length ? gap + it.w : it.w;
                if (rows[rows.length - 1].length && w + add > lim) {
                    rows.push([it]);
                    w = it.w;
                } else {
                    rows[rows.length - 1].push(it);
                    w += add;
                }
            }
            if (rows.length <= n) return rows;
        }
    }
    return items.map((it) => [it]);
}


function controlsMark(ctx, x, cy, s, pad, lw) {
    ctx.strokeStyle = `rgba(${INK_EDGE},0.9)`;
    ctx.fillStyle = `rgba(${INK_EDGE},0.9)`;
    ctx.lineWidth = lw;
    if (pad) {
        const w = s * 1.5,
            h = s * 0.9;
        roundRect(ctx, x, cy - h / 2, w, h, h * 0.45);
        ctx.stroke();
        const a = h * 0.16;
        ctx.fillRect(x + w * 0.27 - a * 1.5, cy - a / 2, a * 3, a);
        ctx.fillRect(x + w * 0.27 - a / 2, cy - a * 1.5, a, a * 3);
        for (const [dx, dy] of [
                [0.68, -0.14],
                [0.8, 0.12]
            ]) {
            ctx.beginPath();
            ctx.arc(x + w * dx, cy + h * dy, a * 0.7, 0, Math.PI * 2);
            ctx.fill();
        }
        return w;
    }
    const w = s * 1.45,
        h = s * 0.95;
    roundRect(ctx, x, cy - h / 2, w, h, h * 0.18);
    ctx.stroke();
    const k = w / 6.2,
        dot = k * 0.62;
    for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 5; c++) ctx.fillRect(x + k * (0.6 + c * 1.05), cy - h * 0.3 + r * h * 0.24, dot, dot);
    }
    ctx.fillRect(x + w * 0.27, cy + h * 0.2, w * 0.46, dot);
    return w;
}


function measureControls(ctx, pairs, maxW, minPx) {
    const css = frameView().css;
    const px = Math.max(19, minPx, Math.ceil((CONTROLS_CSS + (isCJK() ? 1 : 0)) / css));
    const capPad = Math.round(px * 0.42),
        capH = Math.round(px * 1.5);
    const kv = Math.round(px * 0.5),
        gap = Math.round(px * 1.3),
        rowGap = Math.round(px * 0.3);
    const padX = Math.round(px * 0.75),
        padY = Math.round(px * 0.35);
    const lw = Math.max(1.5, 1.2 / css);
    const pad = pairs.some((p) => PAD_GLYPH.test(p.key));
    const markW = Math.round(px * (pad ? 1.5 : 1.45)),
        markGap = Math.round(px * 0.8);
    const items = pairs.map((p) => {
        ctx.font = font(600, px);
        const kw = p.key ? trackedWidth(ctx, p.key, 2) : 0;
        ctx.font = font(400, px);
        const vw = trackedWidth(ctx, p.verb, 3);
        return { ...p,
            kw,
            vw,
            w: (p.key ? kw + capPad * 2 + (p.verb ? kv : 0) : 0) + vw
        };
    });
    const room = Math.max(40, maxW - padX * 2 - markW - markGap);
    const rows = controlRows(items, gap, room);
    const rowW = rows.map((r) => r.reduce((a, it) => a + it.w, 0) + gap * (r.length - 1));
    const inner = Math.max(...rowW);

    const k = inner > room ? room / inner : 1;
    const w = Math.round((inner * k) + padX * 2 + markW + markGap);
    const h = Math.round(rows.length * capH + (rows.length - 1) * rowGap + padY * 2);
    const gapV = Math.max(14, Math.ceil(CONTROLS_GAP_CSS / css));
    return {
        px,
        capPad,
        capH,
        kv,
        gap,
        rowGap,
        padX,
        padY,
        lw,
        pad,
        markW,
        items,
        rows,
        rowW,
        inner,
        k,
        w,
        h,
        gapV
    };
}










export function controlsBox(ctx, text, maxW, minPx = 0) {
    const pairs = controlPairs(text);
    if (!pairs) return null;
    ctx.save();
    const m = measureControls(ctx, pairs, maxW, minPx);
    ctx.restore();
    const up = Math.round(m.px * 0.36 + m.h / 2);
    return {
        up,
        down: m.h - up,
        gap: m.gapV
    };
}






function controls(ctx, W, y, pairs, maxW, minPx, at) {
    const F = frameView();
    const {
        px,
        capPad,
        capH,
        kv,
        gap,
        rowGap,
        padX,
        padY,
        lw,
        pad,
        markW,
        rows,
        rowW,
        inner,
        k,
        w,
        h,
        gapV
    } =
    measureControls(ctx, pairs, maxW, minPx);
    const markGap = Math.round(px * 0.8);
    const x = at ? Math.round(at.left) : Math.round(W / 2 - w / 2);
    let top = at ? Math.round(at.bottom - h) : Math.round(y - px * 0.36 - h / 2);

    const low = at ? -Infinity : lowestAbove(x, w, top + h / 2, top + h);
    if (low + gapV > top) top = Math.round(Math.max(top, Math.min(low + gapV, F.h - F.foot - 6 - h)));
    ctx.save();
    roundRect(ctx, x, top, w, h, Math.round(px * 0.55));
    ctx.fillStyle = 'rgba(9,11,19,0.84)';
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = `rgba(${INK_EDGE},0.45)`;
    ctx.stroke();
    controlsMark(ctx, x + padX, top + h / 2, px, pad, lw);
    const x0 = x + padX + markW + markGap;
    rows.forEach((row, ri) => {
        const ry = top + padY + ri * (capH + rowGap);
        const base = ry + capH / 2 + px * 0.36;
        let cx = x0 + (at ? 0 : ((inner - rowW[ri]) * k) / 2);

        ctx.save();
        if (k < 1) {
            ctx.translate(cx, 0);
            ctx.scale(k, 1);
            cx = 0;
        }
        for (const it of row) {
            if (it.key) {
                const cw = it.kw + capPad * 2;
                roundRect(ctx, cx, ry + 2, cw, capH, px * 0.28);
                ctx.fillStyle = 'rgba(0,0,0,0.45)';
                ctx.fill();
                roundRect(ctx, cx, ry, cw, capH - 2, px * 0.28);
                ctx.fillStyle = 'rgba(214,224,255,0.13)';
                ctx.fill();
                ctx.lineWidth = lw;
                ctx.strokeStyle = 'rgba(214,224,255,0.62)';
                ctx.stroke();
                ctx.fillStyle = '#f2f5ff';
                ctx.font = font(600, px);
                tracked(ctx, it.key, cx + capPad, base - 1, 2, 'left');
                cx += cw + (it.verb ? kv : 0);
            }
            if (it.verb) {
                ctx.fillStyle = 'rgba(200,208,230,0.94)';
                ctx.font = font(400, px);
                tracked(ctx, it.verb, cx, base, 3, 'left');
                cx += it.vw;
            }
            cx += gap;
        }
        ctx.restore();
    });
    ctx.restore();
    addKeep(x, top, w, h);

    if (!at && top + h > (F.h - F.foot) * 0.8) F.low = Math.min(F.low, top);
    return top + h;
}

const SHY = '\u00ad';










export function splitName(ctx, text, maxW, inWord = false) {
    const s = String(text);
    const flat = s.split(SHY).join('');
    let w = 0;
    for (const ch of glyphs(flat)) w += charW(ctx, ch);
    if (w <= maxW) return null;
    let best = -1;
    for (let i = 1; i < flat.length - 1; i++) {
        if (flat[i] === ' ' && (best < 0 || Math.abs(i - flat.length / 2) < Math.abs(best - flat.length / 2))) best = i;
    }
    if (best > 0) return [flat.slice(0, best).trim(), flat.slice(best + 1).trim()];
    if (!inWord) return null;

    let cut = null,
        seen = 0;
    for (let i = 0; i < s.length - 1; i++) {
        const shy = s[i] === SHY;
        if (!shy) seen++;
        if (seen < 2 || (!shy && s[i] !== '-' && s[i] !== '・')) continue;
        if (!cut || Math.abs(seen - flat.length / 2) < Math.abs(cut.seen - flat.length / 2)) cut = {
            seen,
            at: i,
            shy
        };
    }
    if (!cut) return null;
    const a = s.slice(0, cut.shy ? cut.at : cut.at + 1).split(SHY).join('') + (cut.shy ? '-' : '');
    const b = s.slice(cut.at + 1).split(SHY).join('');
    return b ? [a, b] : null;
}


export function pxOf(ctx) {
    const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font);
    return m ? parseFloat(m[1]) : 0;
}


function halves(text) {
    const s = String(text);
    let best = null;
    for (const m of s.matchAll(/ {3,}/g)) {
        const mid = m.index + m[0].length / 2;
        if (!best || Math.abs(mid - s.length / 2) < Math.abs(best.mid - s.length / 2)) best = {
            at: m.index,
            len: m[0].length,
            mid
        };
    }
    return best ? [s.slice(0, best.at), s.slice(best.at + best.len)] : null;
}









export function fitTrack(ctx, text, maxW, track, min) {
    const s = glyphs(text);
    if (s.length < 2) return track;
    let inked = 0;
    for (const ch of s) inked += charW(ctx, ch);
    const room = (maxW - inked) / (s.length - 1);
    return room >= track ? track : Math.max(min, room);
}


















export function surfacePk(game, ctx) {
    const W = (game && game.view && game.view.w) || 1920;
    const cw = ctx && ctx.canvas && ctx.canvas.width;
    return cw > 0 ? cw / W : ((game && game.pixelScale) || 1);
}







export function frameOf(game) {
    const fr = game && game.frame;
    if (fr && fr.w > 0 && fr.h > 0) return fr;
    const v = (game && game.view) || {
        w: 1920,
        h: 1080
    };
    return {
        x: 0,
        y: 0,
        w: v.w || 1920,
        h: v.h || 1080
    };
}










let readK = 0,
    realDepth = 0;

function phoneReadK() {
    return realDepth > 0 ? 1 : readingK();
}

export function readingK() {
    if (readK) return readK;
    let k = deviceClass() === 'mobile' ? PHONE_READ_K : 1;
    try {
        const q = typeof location !== 'undefined' && location && location.search ?
            new URLSearchParams(location.search).get('textk') : null;
        const v = q == null ? NaN : parseFloat(q);
        if (v >= 1 && v <= 2) k = v;
    } catch (e) {}
    readK = k;
    return k;
}
export const PHONE_READ_K = 1.25;







export function atRealScale(fn) {
    realDepth++;
    try {
        return fn();
    } finally {
        realDepth--;
    }
}


let seenGame = null;

export function phoneFloor(minCss) {
    return seenGame && phoneReadK() > 1 ? floorOf(seenGame, minCss) : 0;
}







export function cssScale(game) {
    const r = game && game.res;
    if (r) seenGame = game;
    const s = r ? r.cssScale : 1;
    return typeof s === 'number' && s > 0 ? Math.min(1, s / phoneReadK()) : 1;
}


function floorOf(game, minCss) {

    const min = (phoneReadK() > 1 ? Math.max(8, minCss) : minCss) + (isCJK() ? 1 : 0);
    return Math.ceil(min / cssScale(game));
}


export function floorPx(game, base, minCss) {
    return Math.max(base, floorOf(game, minCss));
}







export function fitLine(ctx, game, text, maxW, tracking = 0, px = 16, weight = 400, minCss = 9) {
    const floor = floorOf(game, minCss);
    let size = Math.max(px, floor);
    ctx.font = font(weight, size);
    const s = String(text == null ? '' : text);
    const w = lineW(ctx, s, tracking);
    if (w <= maxW || !(maxW > 0)) return s;
    const g = glyphs(s);
    const gaps = tracking * Math.max(0, g.length - 1);
    size = Math.max(floor, Math.floor(size * Math.max(0.1, (maxW - gaps) / Math.max(1, w - gaps)) * 10) / 10);
    ctx.font = font(weight, size);
    if (lineW(ctx, s, tracking) <= maxW) return s;




    const u = g.length > 1 ? g : Array.from(s);
    let n = u.length - 1;
    while (n > 1 && lineW(ctx, u.slice(0, n).join('') + '…', tracking) > maxW) n--;
    return u.slice(0, n).join('').trimEnd() + '…';
}

function lineW(ctx, s, tracking) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + tracking * Math.max(0, g.length - 1);
}


export function floorWeight(game, weight) {
    return cssScale(game) < 0.6 && weight < 400 ? 400 : weight;
}

function trackedWidth(ctx, text, tracking) {
    let w = 0;
    const chars = glyphs(text);
    for (const ch of chars) w += charW(ctx, ch) + tracking;
    return chars.length ? w - tracking : 0;
}


function wrapTracked(ctx, text, max, tracking) {
    const lines = [];
    let line = '';
    for (const word of String(text).split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (line && trackedWidth(ctx, next, tracking) > max) {
            lines.push(line);
            line = word;
        } else line = next;
        while (trackedWidth(ctx, line, tracking) > max && Array.from(line).length > 1) {
            const chars = Array.from(line);
            let n = chars.length - 1;
            while (n > 1 && trackedWidth(ctx, chars.slice(0, n).join(''), tracking) > max) n--;
            lines.push(chars.slice(0, n).join(''));
            line = chars.slice(n).join('');
        }
    }
    if (line) lines.push(line);
    return lines;
}












export function drawFloored(ctx, game, text, x, y, o) {
    const L = floorLines(ctx, game, text, o);
    if (!L) return 0;
    const track = o.track == null ? 6 : o.track;
    const lh = L.px * (o.lh || 1.28);
    for (let i = 0; i < L.lines.length; i++) tracked(ctx, L.lines[i], x, y + i * lh, track, o.align || 'center');
    return L.px + (L.lines.length - 1) * lh;
}






export function floorLines(ctx, game, text, o) {
    const s = String(text || '');
    const paras = s.split('\n').map((p) => p.trim()).filter(Boolean);
    if (!paras.length) return null;
    const track = o.track == null ? 6 : o.track;
    const weight = floorWeight(game, o.weight || 300);
    const floor = floorOf(game, o.min);
    let px = Math.max(o.base, floor);
    ctx.font = font(weight, px);
    const w = Math.max(...paras.map((p) => trackedWidth(ctx, p, track)));
    if (w > o.maxW && px > floor) {
        px = Math.max(floor, Math.floor(px * (o.maxW / w)));
        ctx.font = font(weight, px);
    }
    let lines = [];
    for (const p of paras) lines.push(...(trackedWidth(ctx, p, track) > o.maxW ? wrapTracked(ctx, p, o.maxW, track) : [p]));
    const most = Math.max(1, o.lines || 2);
    if (lines.length > most) {
        let last = lines.slice(most - 1).join(' ');
        while (Array.from(last).length > 1 && trackedWidth(ctx, last + '…', track) > o.maxW) {
            last = Array.from(last).slice(0, -1).join('');
        }
        lines = [...lines.slice(0, most - 1), last + '…'];
    }
    return {
        px,
        lines
    };
}
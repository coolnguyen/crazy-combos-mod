/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















import {
    addHit
} from '../pointer.js';
import {
    tracked,
    renderPick
} from '../cardpick.js';
import {
    font,
    floorPx,
    floorWeight,
    cssScale,
    drawFloored
} from '../uitheme.js';
import {
    t,
    N_,
    LANGS,
    currentLang
} from '../../i18n.js';
import {
    CARDS
} from '../../combat/cards.js';
import {
    drawFlag
} from '../../render/flags.js';
import {
    charW
} from '../../render/textw.js';
import {
    textFor
} from './script.js';
import {
    padActive,
    padText
} from '../../core/pad.js';
import {
    RANGE,
    BEATS
} from './range.js';
import {
    starterBusy,
    drawStarter,
    starterFinaleY,
    starterStackBox
} from '../starterpacks.js';
import {
    drawCaption,
    wrap
} from '../caption.js';
import {
    drawShootCue,
    drawTrayCue,
    trayNameA
} from './cues.js';

const INK = '#e8e8f0';
const DIM = 'rgba(200,200,210,0.62)';
const EMBER = '255,178,87';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);

function safeOf(game) {
    return (game && game.safe) || {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
    };
}

function widthOf(ctx, text, track) {
    let w = 0;
    const chars = Array.from(String(text));
    for (const ch of chars) w += charW(ctx, ch) + track;
    return chars.length ? w - track : 0;
}


function flashText(f) {
    return typeof f.text === 'string' ? t(f.text) : t(f.text.key, f.text.vars);
}








function drawSkip(game, ctx, W, safe, co, time) {
    const label = co.done ? t('MENU') : t('SKIP TUTORIAL');
    const size = floorPx(game, 24, 13);
    const track = 5;
    ctx.font = font(floorWeight(game, 400), size);
    const w = widthOf(ctx, label, track);
    const padX = Math.round(size * 1.15),
        h = Math.round(size * 2.3);
    const bw = w + padX * 2;
    const bx = W - safe.right - 32 - bw;
    const by = safe.top + 26;
    const hot = co.skipHot;


    const urgent = (!co.started && co.t > 40) || (co.beat === 'A' && co.E >= RANGE.skipPulse);
    const breath = 0.5 + 0.5 * Math.sin((time || 0) * (urgent ? 6 : 2.4));

    ctx.fillStyle = hot ? 'rgba(232,232,240,0.95)' : 'rgba(8,8,12,0.62)';
    ctx.fillRect(bx, by, bw, h);
    ctx.strokeStyle = hot ? INK : `rgba(232,232,240,${(urgent ? 0.45 : 0.55) + (urgent ? 0.55 : 0.3) * breath})`;
    ctx.lineWidth = Math.max(2, 1.5 / cssScale(game));
    ctx.strokeRect(bx + 1, by + 1, bw - 2, h - 2);

    ctx.fillStyle = hot ? '#0a0a0e' : INK;
    tracked(ctx, label, bx + bw / 2, by + h / 2 + size * 0.36, track);

    let bottom = by + h;
    if (!co.touch) {
        const k = floorPx(game, 14, 10);
        ctx.fillStyle = DIM;
        ctx.font = font(floorWeight(game, 300), k);
        tracked(ctx, t('BACKSPACE'), bx + bw / 2, by + h + k + 10, 4);
        bottom = by + h + k + 16;
    }
    addHit('tutskip', 0, bx - 8, by - 8, bw + 16, h + 16);
    return {
        x: bx,
        y: by,
        w: bw,
        h,
        bottom
    };
}





function drawChip(game, ctx, safe, co, stripH) {
    const size = Math.max(48, Math.round(stripH * 0.86));
    const x = safe.left + 28,
        y = safe.top + 26 + (stripH - size) / 2;
    const code = currentLang();
    const hot = co.chipHot || co.modal === 'lang';
    ctx.strokeStyle = `rgba(232,232,240,${hot ? 0.9 : 0.42})`;
    ctx.lineWidth = Math.max(1.5, 1.2 / cssScale(game));
    ctx.strokeRect(x + 0.5, y + 0.5, size * 1.9 - 1, size - 1);
    const fh = size * 0.44,
        fw = fh * 1.5;
    try {
        drawFlag(ctx, code, x + size * 0.2, y + (size - fh) / 2, fw, fh);
    } catch (e) {}
    const k = floorPx(game, 18, 12);
    ctx.font = font(floorWeight(game, 400), k);
    ctx.fillStyle = hot ? INK : DIM;
    tracked(ctx, String(code).toUpperCase(), x + size * 0.2 + fw + (size * 1.9 - size * 0.2 - fw) / 2, y + size / 2 + k * 0.36, 2);
    if (co.modal !== 'pick') addHit('tutchip', 0, x - 6, y - 6, size * 1.9 + 12, size + 12);
}


function drawDots(game, ctx, W, y, co, time) {
    const s = cssScale(game);
    const r = Math.max(7, 4 / s);
    const gap = r * 3.4;
    const n = BEATS.length;
    const x0 = W / 2 - ((n - 1) * gap) / 2;
    ctx.lineWidth = Math.max(1.5, 1.5 / s);
    for (let i = 0; i < n; i++) {
        const x = x0 + i * gap;
        const filled = i < co.dots;
        const live = i === co.dots && co.dots < n;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        if (filled) {
            ctx.fillStyle = 'rgba(232,232,240,0.85)';
            ctx.fill();
        } else {
            ctx.strokeStyle = live ?
                `rgba(232,232,240,${0.55 + 0.35 * Math.sin(time * 3.4)})` :
                'rgba(200,200,210,0.32)';
            ctx.stroke();
        }
    }
}




function drawStack(game, ctx, W, y0, co, time) {
    const maxW = W - 160;
    let y = y0;
    const obj = co.obj ? textFor(co.obj) : '';
    if (obj) {


        const idle = !co.started && co.t > 15;
        ctx.globalAlpha = idle ? 0.6 + 0.4 * Math.sin(time * 5) : 0.86 + 0.14 * Math.sin(time * 3.2);
        ctx.fillStyle = INK;
        const px = floorPx(game, 34, 16);
        y += px;
        y += drawFloored(ctx, game, obj, W / 2, y, {
            base: 34,
            min: 16,
            weight: 300,
            track: 7,
            maxW,
            lines: 4
        }) - px;
        ctx.globalAlpha = 1;
        y += 14;
    }

    if (co.beat === 'W2' && co.timer > 0) {
        const s = cssScale(game);
        const bw = 420,
            lw = Math.max(3, 3 / s);
        const x = W / 2 - bw / 2;
        y += 10;
        ctx.fillStyle = 'rgba(200,200,210,0.18)';
        ctx.fillRect(x, y, bw, lw);
        ctx.fillStyle = `rgba(${EMBER},0.85)`;
        ctx.fillRect(x + (bw - bw * co.timer) / 2, y, bw * co.timer, lw);
        y += lw + 12;
        if (co.combo >= 2) {
            const px = floorPx(game, 40, 18);
            ctx.fillStyle = INK;
            ctx.font = font(200, px);
            tracked(ctx, `×${co.combo}`, W / 2, y + px, 8);
            y += px + 12;
        }
    }
    if (co.why) {
        const text = textFor(co.why);
        const px = floorPx(game, 24, 12);
        y += px + 4;
        ctx.fillStyle = `rgba(${EMBER},0.9)`;
        y += drawFloored(ctx, game, text, W / 2, y, {
            base: 24,
            min: 12,
            weight: 400,
            track: 6,
            maxW,
            lines: 4
        }) - px;
        y += 12;
    }



    const cap = co.caption;
    if (cap && cap.text && co.modal !== 'pick' && !cap.low) {
        const px = floorPx(game, 22, 15);
        const a = cssScale(game) < 0.6 ? 0.94 : 0.72;
        const k = clamp01(cap.t / 0.25) * clamp01((cap.dur - cap.t) / 0.3 + 0.2);
        ctx.globalAlpha = k;
        ctx.fillStyle = `rgba(214,214,224,${a})`;
        ctx.font = font(floorWeight(game, 300), px);
        const lines = wrap(ctx, cap.text, maxW, 3);
        const lh = Math.round(px * 1.28);
        y += 6;
        for (const line of lines) {
            y += px;
            tracked(ctx, line, W / 2, y, 3);
            y += lh - px;
        }
        ctx.globalAlpha = 1;
    }
    return y;
}


function drawTextPlate(ctx, W, y0, y1) {
    const top = y0 - 10,
        h = y1 - y0 + 26;
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(8,10,16,0)');
    g.addColorStop(0.22, 'rgba(8,10,16,0.62)');
    g.addColorStop(0.78, 'rgba(8,10,16,0.62)');
    g.addColorStop(1, 'rgba(8,10,16,0)');
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(0, top + 8, W, Math.max(0, h - 16));

    ctx.globalAlpha = 0.5;
    ctx.fillRect(0, top, W, 8);
    ctx.fillRect(0, top + h - 8, W, 8);
    ctx.restore();
}


function drawFlash(game, ctx, W, H, co) {
    const f = co.flash;
    if (!f) return;
    const dur = f.dur || 1.2;
    const k = clamp01(f.t / 0.1) * clamp01((dur - f.t) / 0.45);
    if (k <= 0.01) return;
    const rise = easeOut(f.t / 0.5) * 34;


    const px = floorPx(game, 64, 24);
    const y = Math.max(H * 0.36, (co.stackEnd || 0) + Math.round(px * 0.8) + Math.max(14, 10 / cssScale(game)) + 34);
    ctx.globalAlpha = k;
    ctx.fillStyle = INK;
    drawFloored(ctx, game, flashText(f), W / 2, y - rise, {
        base: 64,
        min: 24,
        weight: 200,
        track: 16,
        maxW: W - 120
    });
    ctx.globalAlpha = 1;
}









function drawTaken(game, ctx, W, H, safe, co, top) {
    const s = cssScale(game);
    const tileH = Math.max(40, 22 / s),
        tileW = tileH * 0.62;
    const rowH = tileH + Math.max(12, 6 / s);
    const x1 = W - safe.right - 32;
    const tx = x1 - tileW;
    co.trayAt = (i) => ({
        x: tx,
        y: top + i * rowH,
        w: tileW,
        h: tileH
    });
    const pk = game.pick;
    const flying = !!(pk && pk.locked && !pk.done);
    const n = co.picks.length - (flying ? 1 : 0);
    const px = floorPx(game, 18, 11);

    const hb = headlineBand(game, ctx, W, H, co);
    ctx.font = font(floorWeight(game, 300), px);
    const rows = [];
    let over = 0;
    for (let i = 0; i < n; i++) {
        const card = CARDS.find((c) => c.id === co.picks[i]);
        const y = top + i * rowH;
        const name = card ? t(card.name).toUpperCase() : '';
        const base = y + tileH / 2 + px * 0.36;
        rows.push({
            y,
            name,
            base
        });
        if (!name || !hb) continue;
        const left = tx - 14 - widthOf(ctx, name, 3),
            right = tx - 14;
        if (left < hb.right + 24 && right > hb.left - 24 &&
            base - px * 0.74 < hb.bottom && base + 2 + 8 > hb.top) over = hb.k;
    }


    const names = 1 - over;
    const a0 = ctx.globalAlpha;
    for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        ctx.strokeStyle = `rgba(${EMBER},0.75)`;
        ctx.lineWidth = Math.max(1.5, 1.2 / s);
        ctx.strokeRect(tx + 0.5, r.y + 0.5, tileW - 1, tileH - 1);

        const nk = names * trayNameA(co, i);
        if (!r.name || nk <= 0.01) continue;
        ctx.globalAlpha = a0 * nk;
        ctx.fillStyle = INK;
        ctx.font = font(floorWeight(game, 300), px);
        tracked(ctx, r.name, tx - 14, r.base, 3, 'right');
    }
    ctx.globalAlpha = a0;
    drawTrayCue(game, ctx, co, co.t);
}








function drawGhostThumb(game, ctx, W, H, safe, co) {
    if (!co.touch || co.beat !== 'A' || co.shots > 0 || co.modal) return;
    const u = (co.t % 1.8) / 1.8;
    const ox = W - safe.right - 210,
        oy = H * 0.66 - safe.bottom * 0.5;
    const drag = easeOut(Math.min(1, u / 0.55));
    const lift = u > 0.75 ? clamp01((u - 0.75) / 0.2) : 0;
    const x = ox - 70 * drag,
        y = oy - 38 * drag;
    const a = 0.5 * (1 - lift) * clamp01(u / 0.08);
    if (a <= 0.01) return;
    ctx.globalAlpha = a;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ox, oy, 86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(232,232,240,0.55)';
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
}




const HEAD = {
    base: 44,
    min: 18,
    weight: 200,
    track: 12,
    y: 0.30
};


const choiceK = (c) => easeOut(c.t / 0.4);












function headlineBand(game, ctx, W, H, co) {
    const c = co.choice;
    if (co.beat !== 'Q' || !c || co.q.state === 'queued' || starterBusy()) return null;
    const k = choiceK(c);
    if (k <= 0.01) return null;
    const hpx = floorPx(game, HEAD.base, HEAD.min);
    const y0 = H * HEAD.y;
    ctx.font = font(floorWeight(game, HEAD.weight), hpx);
    const w = Math.min(W - 160, widthOf(ctx, t('READY FOR A REAL MATCH?'), HEAD.track));
    return {
        left: W / 2 - w / 2,
        right: W / 2 + w / 2,
        top: y0 - hpx * 0.74,
        bottom: y0 + hpx * 0.3,
        k
    };
}









function drawChoice(game, ctx, W, H, safe, co, time) {
    const c = co.choice;
    const k = choiceK(c);
    if (k <= 0.01) return;
    const s = cssScale(game);
    const maxW = W - 160;
    ctx.globalAlpha = k;



    const hpx = floorPx(game, HEAD.base, HEAD.min);
    const y0 = H * HEAD.y + (1 - k) * 16;
    const under = starterBusy() ? starterFinaleY(game) + (1 - k) * 16 : 0;
    ctx.fillStyle = INK;
    const hh = under ? 0 : drawFloored(ctx, game, t('READY FOR A REAL MATCH?'), W / 2, y0, {
        base: HEAD.base,
        min: HEAD.min,
        weight: HEAD.weight,
        track: HEAD.track,
        maxW
    });



    const play = t('PLAY A MATCH');
    const out = t('LEAVE');
    const edge = 48;
    const room = W - safe.left - safe.right - edge * 2;
    const ptrack = 10,
        ltrack = 6;
    const lsize = floorPx(game, 22, 12);
    ctx.font = font(floorWeight(game, 400), lsize);
    const lw = widthOf(ctx, out, ltrack);
    const lbw = lw + Math.round(lsize * 1.8);
    let size = floorPx(game, 34, 16);
    ctx.font = font(floorWeight(game, 400), size);
    let pw = widthOf(ctx, play, ptrack);
    const fits = () => pw + Math.round(size * 2.6) + Math.round(size * 1.6) + lbw <= room;
    if (!fits()) {
        const want = room - lbw - Math.round(size * 4.2);
        size = Math.max(floorPx(game, 1, 16), Math.floor(size * Math.max(0.1, want / pw)));
        ctx.font = font(floorWeight(game, 400), size);
        pw = widthOf(ctx, play, ptrack);
    }
    const stacked = !fits();
    const padX = Math.round(size * 1.3),
        bh = Math.round(size * 2.3);
    const gap = Math.round(size * 1.6);
    const bw = pw + padX * 2;
    const kp = floorPx(game, 14, 10);
    const keyRow = co.touch ? 0 : kp + 16;
    const by = Math.round(under || (y0 + (hh - hpx) + hpx * 0.3 + Math.max(26, Math.ceil(10 / s))));
    let bx = W / 2 - bw / 2;
    let lx, ly, lh;
    if (stacked) {
        lx = W / 2 - lbw / 2;
        ly = by + bh + keyRow + 12;
        lh = Math.round(lsize * 2.4);
    } else {
        lx = bx + bw + gap;
        ly = by;
        lh = bh;
        const over = lx + lbw - (W - safe.right - edge);
        if (over > 0) {
            bx -= over;
            lx -= over;
        }
    }


    const on = c.sel === 0;
    const lwid = Math.max(2, 1.5 / s);
    if (on) {

        const u = (time % 1.8) / 1.8;
        const o = 4 + u * 20;
        ctx.strokeStyle = `rgba(${EMBER},${0.7 * (1 - u)})`;
        ctx.lineWidth = lwid;
        ctx.strokeRect(bx - o, by - o, bw + o * 2, bh + o * 2);
        ctx.fillStyle = 'rgba(232,232,240,0.95)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#0a0a0e';
    } else {
        ctx.fillStyle = 'rgba(8,8,12,0.62)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = 'rgba(232,232,240,0.55)';
        ctx.lineWidth = lwid;
        ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
        ctx.fillStyle = INK;
    }
    ctx.font = font(floorWeight(game, 400), size);
    tracked(ctx, play, bx + bw / 2, by + bh / 2 + size * 0.36, ptrack);
    addHit('tutend', 0, bx - 8, by - 8, bw + 16, bh + 16);


    const lon = c.sel === 1;
    const lbase = ly + lh / 2 + lsize * 0.36;
    ctx.font = font(floorWeight(game, lon ? 400 : 300), lsize);
    ctx.fillStyle = lon ? INK : DIM;
    tracked(ctx, out, lx + lbw / 2, lbase, ltrack);
    if (lon) {

        const uy = lbase + Math.max(10, 5 / s);
        ctx.strokeStyle = `rgba(232,232,240,${0.5 + 0.3 * Math.sin(time * 3)})`;
        ctx.lineWidth = Math.max(1, 1.2 / s);
        ctx.beginPath();
        ctx.moveTo(lx + lbw / 2 - lw / 2, uy);
        ctx.lineTo(lx + lbw / 2 + lw / 2, uy);
        ctx.stroke();
    }
    addHit('tutend', 1, lx, ly - 8, lbw, lh + 16);


    if (!co.touch) {
        ctx.font = font(floorWeight(game, 300), kp);
        ctx.fillStyle = DIM;
        const key = padActive() ? padText('[A]') : t('SPACE');
        if (on) tracked(ctx, key, bx + bw / 2, by + bh + kp + 12, 4);
        else tracked(ctx, key, lx + lbw / 2, ly + lh + kp + (stacked ? 4 : 12), 4);
    }
    ctx.globalAlpha = 1;
}














function drawQueue(game, ctx, W, H, co, time) {
    const q = co.q;
    const k = easeOut(q.t / 0.3);
    const net = game.net;
    const maxW = W - 160;
    const s = cssScale(game);
    const grid = starterBusy();


    if (!grid) {
        ctx.fillStyle = `rgba(6,6,10,${0.9 * k})`;
        ctx.fillRect(0, 0, W, H);
    }

    let line;
    if (net && net.code) line = t('OPPONENT FOUND · CONNECTING {dots}', {
        dots: ''
    });
    else if (!net || net.status !== 'connected') line = t('CONNECTING TO SERVER {dots}', {
        dots: ''
    });
    else if (q.t > RANGE.still) line = t('STILL LOOKING {dots}', {
        dots: ''
    });
    else line = t('FINDING AN OPPONENT {dots}', {
        dots: ''
    });
    line = line.trim();


    let size = floorPx(game, 30, 14);
    const trk = 9;
    ctx.font = font(floorWeight(game, 300), size);
    let tw = widthOf(ctx, line, trk);
    const room = maxW - Math.round(size * 2.6);
    if (tw > room) {
        size = Math.max(floorPx(game, 1, 14), Math.floor(size * room / tw));
        ctx.font = font(floorWeight(game, 300), size);
        tw = widthOf(ctx, line, trk);
    }
    const dotW = widthOf(ctx, '···', trk) + trk;
    const padX = Math.round(size * 1.3),
        bh = Math.round(size * 2.3 * 1.1);
    const bw = Math.min(maxW, Math.max(tw + dotW + padX * 2, 560));
    const bx = W / 2 - bw / 2;
    let by;
    if (grid) by = Math.round(starterFinaleY(game));
    else {
        ctx.globalAlpha = k;
        ctx.fillStyle = DIM;
        const ky = H * 0.36;
        drawFloored(ctx, game, t('STRAIGHT INTO A REAL MATCH'), W / 2, ky, {
            base: 20,
            min: 12,
            weight: 300,
            track: 10,
            maxW
        });
        by = Math.round(ky + floorPx(game, 20, 12) + 30);
    }

    ctx.globalAlpha = k;
    const lwid = Math.max(1, 1.5 / s);
    ctx.fillStyle = 'rgba(8,8,12,0.72)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = 'rgba(232,232,240,0.28)';
    ctx.lineWidth = lwid;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

    const u = (time * 0.45) % 1;
    const seg = 0.28;
    const x0 = bx + bw * Math.max(0, u - seg),
        x1 = bx + bw * Math.min(1, u);
    ctx.fillStyle = `rgba(${EMBER},0.9)`;
    ctx.fillRect(x0, by + bh - Math.max(2, 2 / s), Math.max(0, x1 - x0), Math.max(2, 2 / s));


    ctx.fillStyle = INK;
    ctx.font = font(floorWeight(game, 300), size);
    const cx = W / 2 - dotW / 2;
    const base = by + bh / 2 + size * 0.36;
    tracked(ctx, line, cx, base, trk);
    const n = 1 + (Math.floor(time * 2) % 3);
    ctx.textAlign = 'left';
    tracked(ctx, '·'.repeat(n), cx + tw / 2 + trk, base, trk, 'left');
    ctx.textAlign = 'center';


    let y = by + bh + floorPx(game, 20, 12) + 26;
    ctx.fillStyle = 'rgba(232,232,240,0.78)';
    const rules = `${t('EVERYONE PICKS 2 CARDS TO START')}  ·  ${t('LOSE A ROUND, PICK A CARD')}`;
    y += drawFloored(ctx, game, rules, W / 2, y, {
        base: 20,
        min: 12,
        weight: 300,
        track: 6,
        maxW,
        lines: 4
    });
    y += 14 + floorPx(game, 18, 12);
    ctx.fillStyle = DIM;
    drawFloored(ctx, game, textFor('legend'), W / 2, y, {
        base: 18,
        min: 12,
        weight: 300,
        track: 5,
        maxW,
        lines: 4
    });
    ctx.globalAlpha = 1;
}


function drawEnd(game, ctx, W, H, safe, co, time) {
    if (co.beat !== 'Q') return;
    if (co.q.state === 'queued') drawQueue(game, ctx, W, H, co, time);
    else if (co.choice) drawChoice(game, ctx, W, H, safe, co, time);
}




function drawSpinner(ctx, cx, cy, r, time, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = 'rgba(232,232,240,0.18)';
    ctx.lineWidth = Math.max(2, r * 0.16);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    const a = time * 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a, a + Math.PI * 0.6);
    ctx.stroke();
    ctx.restore();
}






function drawLangPick(game, ctx, W, H, co, time) {
    const k = easeOut(co.langK);
    if (k <= 0.01) return;
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(4,4,7,0.86)';
    ctx.fillRect(0, 0, W, H);

    const cols = 4;
    const rows = Math.ceil(LANGS.length / cols);
    const cellW = Math.min(330, (W - 120) / cols);
    const cellH = Math.min(170, (H - 240) / rows);
    const x0 = W / 2 - (cellW * cols) / 2;
    const y0 = H / 2 - (cellH * rows) / 2 + 30;

    ctx.fillStyle = 'rgba(200,200,210,0.70)';
    ctx.font = font(floorWeight(game, 300), floorPx(game, 22, 12));
    tracked(ctx, t('LANGUAGE'), W / 2, y0 - 40, 12);

    const cur = currentLang();
    const namePx = floorPx(game, 24, 12);
    const fh = Math.min(64, cellH * 0.42, Math.max(20, cellH - namePx * 1.6 - 24)),
        fw = fh * 1.5;
    for (let i = 0; i < LANGS.length; i++) {
        const c = i % cols,
            r = Math.floor(i / cols);
        const x = x0 + c * cellW,
            y = y0 + r * cellH;
        const on = i === co.langSel;
        const bx = x + 8,
            by = y + 6,
            bw = cellW - 16,
            bh = cellH - 12;

        const back = co.loading && !on ? 0.35 : 1;
        ctx.globalAlpha = k * back;
        if (on) {
            ctx.fillStyle = 'rgba(232,232,240,0.10)';
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeStyle = `rgba(232,232,240,${0.65 + 0.25 * Math.sin(time * 4)})`;
            ctx.lineWidth = 2;
            ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
        }
        const fx = x + cellW / 2 - fw / 2,
            fy = by + bh * 0.12;
        ctx.globalAlpha = k * back * (on ? 1 : 0.78);
        try {
            drawFlag(ctx, LANGS[i].code, fx, fy, fw, fh);
        } catch (e) {}
        if (on && co.loading) {
            ctx.globalAlpha = k * 0.55;
            ctx.fillStyle = 'rgba(4,4,7,1)';
            ctx.fillRect(fx, fy, fw, fh);
            ctx.globalAlpha = k;
            drawSpinner(ctx, fx + fw / 2, fy + fh / 2, fh * 0.3, time);
        }
        ctx.globalAlpha = k * back;
        ctx.fillStyle = on || LANGS[i].code === cur ? INK : DIM;
        drawFloored(ctx, game, LANGS[i].name, x + cellW / 2, fy + fh + namePx + 10, {
            base: 24,
            min: 12,
            weight: on ? 400 : 300,
            track: 4,
            maxW: bw - 12
        });
        if (co.modal === 'lang' && !co.loading) addHit('tutlang', i, bx, by, bw, bh);
    }
    ctx.globalAlpha = 1;
}








export function renderTutorialUI(game, ctx) {
    if (game && game.pick) renderPick(game, ctx);
}





export function renderCoach(game, ctx) {
    const co = game && game.tutorial;
    if (!co || !co.overlay) return;
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const safe = safeOf(game);
    const time = co.t;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    if (co.modal === 'lang' || co.langK > 0.01) drawLangPick(game, ctx, W, H, co, time);


    else if (co.loading && co.loadT > 0.25) drawSpinner(ctx, W / 2, H / 2, 26, time, Math.min(1, (co.loadT - 0.25) * 4));




    const packs = starterBusy() && co.modal !== 'lang';
    if (packs) drawStarter(ctx, W, H, game, time);

    const skip = drawSkip(game, ctx, W, safe, co, time);
    if (!packs) {
        drawChip(game, ctx, safe, co, skip.h);
        drawDots(game, ctx, W, skip.y + skip.h / 2, co, time);
    }





    const cap = co.caption;
    if (cap && cap.text && co.beat === 'M') cap.low = true;
    const low = !!(cap && cap.text && cap.low);

    if (co.modal !== 'lang') {
        if (!packs) drawTaken(game, ctx, W, H, safe, co, skip.bottom + 22);
        if (co.modal !== 'pick') {
            if (!packs) {


                const y0 = skip.bottom + 22;
                if (co.arena && co.arena.textPlate && co.stackEnd > y0) drawTextPlate(ctx, W, y0, co.stackEnd);
                co.stackEnd = drawStack(game, ctx, W, y0, co, time);
                drawFlash(game, ctx, W, H, co);
                drawShootCue(game, ctx, W, H, co, time);
            }
            drawEnd(game, ctx, W, H, safe, co, time);
            drawGhostThumb(game, ctx, W, H, safe, co);
        }




        if ((packs || co.modal === 'pick' || low) && co.caption && co.caption.text) {


            const stack = packs ? starterStackBox(game, ctx) : null;
            drawCaption(ctx, W, H, safe, co.caption, game,
                stack ? {
                    maxW: 2 * (stack.x - 24 - W / 2),
                    keep: stack
                } : null);
        }
    }

    ctx.restore();
}

export {
    N_
};
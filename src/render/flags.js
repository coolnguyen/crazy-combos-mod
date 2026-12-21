/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











import {
    LANGS,
    currentLang
} from '../i18n.js';

function stripesH(ctx, x, y, w, h, cols, weights) {
    const sum = weights ? weights.reduce((a, b) => a + b, 0) : cols.length;
    let yy = y;
    for (let i = 0; i < cols.length; i++) {
        const hh = h * (weights ? weights[i] : 1) / sum;
        ctx.fillStyle = cols[i];
        ctx.fillRect(x, yy, w, hh + 0.5);
        yy += hh;
    }
}

function stripesV(ctx, x, y, w, h, cols) {
    const ww = w / cols.length;
    for (let i = 0; i < cols.length; i++) {
        ctx.fillStyle = cols[i];
        ctx.fillRect(x + i * ww, y, ww + 0.5, h);
    }
}

function disc(ctx, cx, cy, r, col) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
}

function star(ctx, cx, cy, r, col, rot = 0) {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const a = rot - Math.PI / 2 + i * Math.PI / 5;
        const rr = i % 2 ? r * 0.4 : r;
        const px = cx + Math.cos(a) * rr,
            py = cy + Math.sin(a) * rr;
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
}

function band(ctx, x0, y0, x1, y1, width, col) {
    ctx.strokeStyle = col;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
}

export function drawFlag(ctx, code, x, y, w, h) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const cx = x + w / 2,
        cy = y + h / 2;
    switch (code) {
        case 'en':
            {
                ctx.fillStyle = '#012169';ctx.fillRect(x, y, w, h);
                band(ctx, x, y, x + w, y + h, h * 0.2, '#fff');
                band(ctx, x + w, y, x, y + h, h * 0.2, '#fff');
                band(ctx, x, y, x + w, y + h, h * 0.07, '#c8102e');
                band(ctx, x + w, y, x, y + h, h * 0.07, '#c8102e');
                ctx.fillStyle = '#fff';
                ctx.fillRect(cx - h * 0.17, y, h * 0.34, h);ctx.fillRect(x, cy - h * 0.17, w, h * 0.34);
                ctx.fillStyle = '#c8102e';
                ctx.fillRect(cx - h * 0.1, y, h * 0.2, h);ctx.fillRect(x, cy - h * 0.1, w, h * 0.2);
                break;
            }
        case 'es':
            stripesH(ctx, x, y, w, h, ['#aa151b', '#f1bf00', '#aa151b'], [1, 2, 1]);
            break;
        case 'pt':
            {
                ctx.fillStyle = '#009c3b';ctx.fillRect(x, y, w, h);
                ctx.fillStyle = '#ffdf00';
                ctx.beginPath();
                ctx.moveTo(cx, y + h * 0.1);ctx.lineTo(x + w * 0.92, cy);
                ctx.lineTo(cx, y + h * 0.9);ctx.lineTo(x + w * 0.08, cy);
                ctx.closePath();ctx.fill();
                disc(ctx, cx, cy, h * 0.24, '#002776');
                break;
            }
        case 'fr':
            stripesV(ctx, x, y, w, h, ['#0055a4', '#ffffff', '#ef4135']);
            break;
        case 'de':
            stripesH(ctx, x, y, w, h, ['#000000', '#dd0000', '#ffce00']);
            break;
        case 'it':
            stripesV(ctx, x, y, w, h, ['#009246', '#ffffff', '#ce2b37']);
            break;
        case 'nl':
            stripesH(ctx, x, y, w, h, ['#ae1c28', '#ffffff', '#21468b']);
            break;
        case 'pl':
            stripesH(ctx, x, y, w, h, ['#ffffff', '#dc143c']);
            break;
        case 'ru':
            stripesH(ctx, x, y, w, h, ['#ffffff', '#0039a6', '#d52b1e']);
            break;
        case 'uk':
            stripesH(ctx, x, y, w, h, ['#0057b7', '#ffd700']);
            break;
        case 'tr':
            {
                ctx.fillStyle = '#e30a17';ctx.fillRect(x, y, w, h);
                disc(ctx, x + w * 0.36, cy, h * 0.25, '#fff');
                disc(ctx, x + w * 0.40, cy, h * 0.2, '#e30a17');
                star(ctx, x + w * 0.56, cy, h * 0.12, '#fff', -Math.PI / 10);
                break;
            }
        case 'az':
            {
                stripesH(ctx, x, y, w, h, ['#00b5e2', '#ef3340', '#509e2f']);
                disc(ctx, cx - w * 0.03, cy, h * 0.15, '#fff');
                disc(ctx, cx, cy, h * 0.12, '#ef3340');
                star(ctx, cx + w * 0.09, cy, h * 0.07, '#fff');
                break;
            }
        case 'uz':
            {
                stripesH(ctx, x, y, w, h, ['#0099b5', '#ce1126', '#ffffff', '#ce1126', '#1eb53a'], [10, 0.6, 9, 0.6, 10]);
                disc(ctx, x + w * 0.14, y + h * 0.16, h * 0.11, '#fff');
                disc(ctx, x + w * 0.17, y + h * 0.16, h * 0.1, '#0099b5');
                for (let i = 0; i < 3; i++) star(ctx, x + w * (0.3 + i * 0.09), y + h * 0.16, h * 0.04, '#fff');
                break;
            }
        case 'kk':
            {
                ctx.fillStyle = '#00afca';ctx.fillRect(x, y, w, h);
                disc(ctx, cx + w * 0.04, cy - h * 0.06, h * 0.2, '#fec50c');
                ctx.fillStyle = '#fec50c';
                for (let i = 0; i < 5; i++) ctx.fillRect(x + w * 0.06, y + h * (0.1 + i * 0.17), w * 0.05, h * 0.1);
                break;
            }
        case 'th':
            stripesH(ctx, x, y, w, h, ['#a51931', '#f4f5f8', '#2d2a4a', '#f4f5f8', '#a51931'], [1, 1, 2, 1, 1]);
            break;
        case 'hi':
            {
                stripesH(ctx, x, y, w, h, ['#ff9933', '#ffffff', '#138808']);
                ctx.strokeStyle = '#000080';
                ctx.lineWidth = Math.max(1, h * 0.03);
                ctx.beginPath();ctx.arc(cx, cy, h * 0.12, 0, Math.PI * 2);ctx.stroke();
                disc(ctx, cx, cy, h * 0.03, '#000080');
                break;
            }
        case 'ar':
            {
                ctx.fillStyle = '#006c35';ctx.fillRect(x, y, w, h);
                band(ctx, x + w * 0.24, y + h * 0.7, x + w * 0.76, y + h * 0.7, h * 0.05, '#fff');
                band(ctx, x + w * 0.3, y + h * 0.64, x + w * 0.3, y + h * 0.76, h * 0.04, '#fff');
                ctx.fillStyle = '#fff';
                for (let i = 0; i < 4; i++) ctx.fillRect(x + w * (0.27 + i * 0.13), y + h * 0.36, w * 0.08, h * 0.06);
                break;
            }
        case 'id':
            stripesH(ctx, x, y, w, h, ['#ce1126', '#ffffff']);
            break;
        case 'vi':
            {
                ctx.fillStyle = '#da251d';ctx.fillRect(x, y, w, h);
                star(ctx, cx, cy + h * 0.02, h * 0.3, '#ffcd00');
                break;
            }
        case 'ja':
            {
                ctx.fillStyle = '#ffffff';ctx.fillRect(x, y, w, h);
                disc(ctx, cx, cy, h * 0.3, '#bc002d');
                break;
            }
        case 'ko':
            {
                ctx.fillStyle = '#ffffff';ctx.fillRect(x, y, w, h);
                const r = h * 0.24;
                ctx.fillStyle = '#cd2e3a';
                ctx.beginPath();ctx.arc(cx, cy, r, Math.PI, 0);ctx.fill();
                ctx.fillStyle = '#0047a0';
                ctx.beginPath();ctx.arc(cx, cy, r, 0, Math.PI);ctx.fill();
                disc(ctx, cx - r / 2, cy, r / 2, '#cd2e3a');
                disc(ctx, cx + r / 2, cy, r / 2, '#0047a0');
                const bw = h * 0.07;
                band(ctx, x + w * 0.12, y + h * 0.3, x + w * 0.22, y + h * 0.12, bw, '#000');
                band(ctx, x + w * 0.78, y + h * 0.12, x + w * 0.88, y + h * 0.3, bw, '#000');
                band(ctx, x + w * 0.12, y + h * 0.7, x + w * 0.22, y + h * 0.88, bw, '#000');
                band(ctx, x + w * 0.78, y + h * 0.88, x + w * 0.88, y + h * 0.7, bw, '#000');
                break;
            }
        case 'zh':
            {
                ctx.fillStyle = '#de2910';ctx.fillRect(x, y, w, h);
                const s = h / 10;
                star(ctx, x + s * 2.5, y + s * 2.6, s * 1.6, '#ffde00');
                star(ctx, x + s * 5, y + s * 1.1, s * 0.5, '#ffde00', 0.4);
                star(ctx, x + s * 6, y + s * 2.1, s * 0.5, '#ffde00', 0.9);
                star(ctx, x + s * 6, y + s * 3.6, s * 0.5, '#ffde00', 0);
                star(ctx, x + s * 5, y + s * 4.6, s * 0.5, '#ffde00', 0.4);
                break;
            }
        default:
            ctx.fillStyle = '#555';
            ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
}

const HOLD = 1.1;
const FLIP = 0.22;





export function drawLangButton(ctx, x, cy, t, sel) {
    const w = 54,
        h = 36;
    const n = LANGS.length;
    const start = Math.max(0, LANGS.findIndex((l) => l.code === currentLang()));
    const step = Math.floor(t / HOLD);
    const into = t - step * HOLD;
    const flipping = into > HOLD - FLIP;

    const f = flipping ? (into - (HOLD - FLIP)) / FLIP : 0;
    const idx = (start + step + (f >= 0.5 ? 1 : 0)) % n;
    const sx = flipping ? Math.abs(Math.cos(f * Math.PI)) : 1;

    ctx.save();
    ctx.globalAlpha = sel ? 1 : 0.8;
    const fw = Math.max(1, w * sx);
    const fx = x + (w - fw) / 2;
    drawFlag(ctx, LANGS[idx].code, fx, cy - h / 2, fw, h);
    ctx.strokeStyle = sel ? 'rgba(232,232,240,0.9)' : 'rgba(200,200,210,0.35)';
    ctx.lineWidth = sel ? 2 : 1;
    ctx.strokeRect(fx + 0.5, cy - h / 2 + 0.5, fw - 1, h - 1);
    if (sel) {
        const pulse = 0.5 + 0.3 * Math.sin(t * 3);
        ctx.strokeStyle = `rgba(232,232,240,${pulse})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, cy + h / 2 + 12);
        ctx.lineTo(x + w, cy + h / 2 + 12);
        ctx.stroke();
    }
    ctx.restore();
    return {
        w,
        h
    };
}
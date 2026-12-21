/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









const TAU = Math.PI * 2;
const TEETH = '#f6f6fa';
const TONGUE = '#ff6f8e';
const BLUSH = 'rgba(255,110,135,0.42)';
const FRECKLE = 'rgba(120,62,40,0.55)';
const CLOWN = '#ff3446';
const PIG = '#ff9fb8';
const PIG_HOLE = '#b8475f';
const BEAK = '#ffb21f';
const WOOD = '#e2a26e';






export function eyeK(L, dirn, facing) {
    const o = L && L.eyeOdd;
    return o ? 1 + o * 0.42 * (dirn === facing ? 1 : -1) : 1;
}






export function pupilDx(L, dirn, er, look) {
    const c = L && L.cross;
    if (!c) return look;
    const dx = look - dirn * c * er * 0.42;
    const lim = er * 0.62;
    return dx < -lim ? -lim : dx > lim ? lim : dx;
}






export function drawNose(ctx, shape, x, y, hr, facing = 1) {
    if (!shape) return;
    const ink = ctx.strokeStyle,
        fill = ctx.fillStyle,
        lw = ctx.lineWidth;
    const f = facing < 0 ? -1 : 1;
    ctx.lineWidth = Math.max(1, hr * 0.055);
    ctx.beginPath();
    switch (shape) {
        case 'dot':
            ctx.fillStyle = ink;
            ctx.arc(x, y, Math.max(1.2, hr * 0.075), 0, TAU);
            ctx.fill();
            break;
        case 'button':
            ctx.arc(x, y - hr * 0.05, hr * 0.1, 0.12 * Math.PI, 0.88 * Math.PI);
            ctx.stroke();
            break;
        case 'long':
            ctx.moveTo(x - f * hr * 0.04, y - hr * 0.08);
            ctx.lineTo(x + f * hr * 0.78, y + hr * 0.01);
            ctx.lineTo(x - f * hr * 0.04, y + hr * 0.08);
            ctx.closePath();
            ctx.fillStyle = WOOD;
            ctx.fill();
            ctx.stroke();
            break;
        case 'clown':
            {
                const r = hr * 0.16;
                ctx.arc(x, y, r, 0, TAU);
                ctx.fillStyle = CLOWN;
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(x - r * 0.35, y - r * 0.38, r * 0.26, 0, TAU);
                ctx.fillStyle = 'rgba(255,255,255,0.75)';
                ctx.fill();
                break;
            }
        case 'pig':
            {
                const rx = hr * 0.17,
                    ry = hr * 0.12;
                ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
                ctx.fillStyle = PIG;
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.ellipse(x - rx * 0.38, y, rx * 0.17, ry * 0.4, 0, 0, TAU);
                ctx.ellipse(x + rx * 0.38, y, rx * 0.17, ry * 0.4, 0, 0, TAU);
                ctx.fillStyle = PIG_HOLE;
                ctx.fill();
                break;
            }
        case 'hook':
            ctx.moveTo(x, y - hr * 0.2);
            ctx.quadraticCurveTo(x + f * hr * 0.34, y - hr * 0.02, x + f * hr * 0.12, y + hr * 0.1);
            ctx.lineTo(x - f * hr * 0.02, y + hr * 0.06);
            ctx.stroke();
            break;
        case 'beak':
            ctx.moveTo(x - f * hr * 0.05, y - hr * 0.1);
            ctx.lineTo(x + f * hr * 0.36, y + hr * 0.03);
            ctx.lineTo(x - f * hr * 0.05, y + hr * 0.1);
            ctx.closePath();
            ctx.fillStyle = BEAK;
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x - f * hr * 0.03, y + hr * 0.015);
            ctx.lineTo(x + f * hr * 0.24, y + hr * 0.03);
            ctx.stroke();
            break;
        default:
            break;
    }
    ctx.strokeStyle = ink;
    ctx.fillStyle = fill;
    ctx.lineWidth = lw;
}






export function drawMouth(ctx, shape, x, y, w, smile, hr) {
    const ink = ctx.fillStyle;
    const half = w * 0.5;
    const lift = smile * w * 0.18;
    const sag = smile * w * 0.42;
    ctx.beginPath();
    switch (shape) {
        case 'line':
            ctx.moveTo(x - half, y - lift * 0.4);
            ctx.quadraticCurveTo(x, y + sag * 0.3, x + half, y - lift * 0.4);
            ctx.stroke();
            break;
        case 'grin':
            {
                const d = Math.max(0.2, Math.abs(smile)) * w * 0.55 * (smile < 0 ? -1 : 1);
                ctx.moveTo(x - half, y - lift);
                ctx.quadraticCurveTo(x, y - lift + d * 2, x + half, y - lift);
                ctx.closePath();
                ctx.fill();
                break;
            }
        case 'open':
            ctx.ellipse(x, y + w * 0.04, w * 0.3, w * 0.4, 0, 0, TAU);
            ctx.fill();
            break;
        case 'teeth':
            {
                const h = Math.max(3, w * 0.34);
                ctx.rect(x - half, y - h / 2, w, h);
                ctx.fillStyle = TEETH;
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                const lw = ctx.lineWidth;
                ctx.lineWidth = Math.max(1, lw * 0.5);
                ctx.moveTo(x - half, y);ctx.lineTo(x + half, y);
                ctx.moveTo(x - w / 6, y - h / 2);ctx.lineTo(x - w / 6, y + h / 2);
                ctx.moveTo(x + w / 6, y - h / 2);ctx.lineTo(x + w / 6, y + h / 2);
                ctx.stroke();
                ctx.lineWidth = lw;
                ctx.fillStyle = ink;
                break;
            }
        case 'wavy':
            {
                const amp = w * 0.09;
                ctx.moveTo(x - half, y - lift * 0.3);
                for (let i = 1; i <= 8; i++) {
                    const k = i / 8;
                    ctx.lineTo(x - half + w * k, y - lift * 0.3 + Math.sin(k * TAU * 2) * amp);
                }
                ctx.stroke();
                break;
            }
        case 'tongue':
            {
                ctx.moveTo(x - half, y - lift);
                ctx.quadraticCurveTo(x, y - lift + Math.max(w * 0.12, sag), x + half, y - lift);
                ctx.stroke();
                const tx = x + w * 0.16,
                    ty = y - lift + Math.max(w * 0.06, sag * 0.5);
                const tr = Math.max(2, Math.min(w * 0.2, hr * 0.14));
                ctx.beginPath();
                ctx.moveTo(tx - tr, ty);
                ctx.lineTo(tx - tr, ty + tr * 0.9);
                ctx.arc(tx, ty + tr * 0.9, tr, Math.PI, 0, true);
                ctx.lineTo(tx + tr, ty);
                ctx.closePath();
                ctx.fillStyle = TONGUE;
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = ink;
                break;
            }
        case 'cat':
            {
                const r = half * 0.5;
                ctx.arc(x - r, y - r * 0.2, r, 0.1 * Math.PI, 0.95 * Math.PI, false);
                ctx.moveTo(x + r * 2, y - r * 0.2);
                ctx.arc(x + r, y - r * 0.2, r, 0.05 * Math.PI, 0.9 * Math.PI, false);
                ctx.stroke();
                break;
            }
        default:
            ctx.moveTo(x - half, y - lift);
            ctx.quadraticCurveTo(x, y - lift + sag * 2, x + half, y - lift);
            ctx.stroke();
    }
}





export function drawCheeks(ctx, L, fx, eyeY, gap, eyeR, hr) {
    const fill = ctx.fillStyle;
    const cy = eyeY + Math.max(eyeR * 1.35, hr * 0.3);
    for (let i = -1; i <= 1; i += 2) {
        const cx = fx + i * Math.max(gap + eyeR * 0.3, hr * 0.42);
        if (L.blush) {
            ctx.fillStyle = BLUSH;
            ctx.beginPath();
            ctx.ellipse(cx, cy, hr * 0.17, hr * 0.1, 0, 0, TAU);
            ctx.fill();
        }
        if (L.freckles) {
            ctx.fillStyle = FRECKLE;
            const r = Math.max(0.8, hr * 0.028);
            ctx.beginPath();
            for (const [dx, dy] of [
                    [-0.09, -0.03],
                    [0.02, 0.03],
                    [0.1, -0.04]
                ]) {
                ctx.moveTo(cx + dx * hr + r, cy + dy * hr);
                ctx.arc(cx + dx * hr, cy + dy * hr, r, 0, TAU);
            }
            ctx.fill();
        }
    }
    ctx.fillStyle = fill;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




export const SOUL = '#b98cff';
export const SOUL_RGB = '185,140,255';


export function drawSoul(ctx, x, y, r, a = 1) {
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.fillStyle = `rgba(${SOUL_RGB},0.22)`;
    ctx.beginPath();
    ctx.arc(x, y + r * 0.1, r * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = SOUL;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 1.15);
    ctx.bezierCurveTo(x + r * 0.55, y - r * 0.55, x + r * 0.75, y - r * 0.05, x + r * 0.62, y + r * 0.42);
    ctx.bezierCurveTo(x + r * 0.5, y + r * 0.85, x - r * 0.5, y + r * 0.85, x - r * 0.62, y + r * 0.42);
    ctx.bezierCurveTo(x - r * 0.75, y - r * 0.05, x - r * 0.55, y - r * 0.55, x, y - r * 1.15);
    ctx.fill();
    ctx.fillStyle = '#170b28';
    ctx.beginPath();
    ctx.arc(x - r * 0.24, y + r * 0.22, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + r * 0.24, y + r * 0.22, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}
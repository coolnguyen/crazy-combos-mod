/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















import {
    TAU,
    clamp
} from '../shared.js';
import {
    turretMount,
    turretTarget,
    KINETIC_MAX,
    PANIC_FLASH
} from '../combat/gadgets.js';

const ARC_T = 0.22,
    PUFF_T = 0.5,
    FLASH_T = 0.09,
    SPARK_T = 0.3;
const MAX_FX = 48;
const fx = [];
let bus = null;
let clock = 0;

function add(o) {
    if (fx.length >= MAX_FX) fx.shift();
    fx.push(o);
}

function wire(game) {
    if (!game.events || bus === game.events) return;
    bus = game.events;
    fx.length = 0;
    bus.on('teslaZap', (e) => {
        if (!e || !e.target) return;
        add({
            kind: 'arc',
            t: 0,
            life: ARC_T,
            x: e.x,
            y: e.y,
            target: e.target,
            seed: Math.random() * 1000
        });
    });
    bus.on('rocket', (e) => {
        const p = e && e.player;
        if (!p) return;
        const x = Number.isFinite(p.rRailX) ? p.rRailX : p.x,
            y = Number.isFinite(p.rRailY) ? p.rRailY : p.y;
        add({
            kind: 'puff',
            t: 0,
            life: PUFF_T,
            x,
            y,
            dx: e.dirX,
            dy: e.dirY,
            r: (p.radius || 54)
        });
    });
    bus.on('turretShot', (e) => {
        if (!e || !e.player) return;
        add({
            kind: 'flash',
            t: 0,
            life: FLASH_T,
            x: e.x + e.dirX * 26,
            y: e.y + e.dirY * 26,
            dx: e.dirX,
            dy: e.dirY
        });
    });
    bus.on('kineticCharge', (e) => {
        const p = e && e.player;
        if (!p) return;
        add({
            kind: 'spark',
            t: 0,
            life: SPARK_T,
            p
        });
    });
}


export function drawGadgets(game, ctx) {
    wire(game);
    const rdt = clamp((game.time && game.time.realDt) || 0, 0, 0.1);
    clock += rdt;
    const players = game.players || [];
    for (let i = 0; i < players.length; i++) {
        const p = players[i];

        if (!p || p.dead || p.hidden || !p.stats || !Number.isFinite(p.rMuzzleX)) continue;
        const s = p.stats;
        if (s.turret > 0) drawTurret(ctx, game, p, rdt);
        if (s.kinetic > 0 && p.kinCharge > 0) drawCharge(ctx, p);
        if (p.panicT > 0) drawPanic(ctx, p);
    }
    let w = 0;
    for (let i = 0; i < fx.length; i++) {
        const f = fx[i];
        f.t += rdt;
        if (f.t >= f.life) continue;
        fx[w++] = f;
        if (f.kind === 'arc') drawArc(ctx, f);
        else if (f.kind === 'puff') drawPuff(ctx, f);
        else if (f.kind === 'flash') drawFlash(ctx, f);
        else if (f.kind === 'spark') drawSpark(ctx, f);
    }
    fx.length = w;
}



const OLIVE = '#7d8a5a',
    OLIVE_D = '#4b5634',
    INK = '#0b0d11',
    STEEL = '#3a3f47';

function drawTurret(ctx, game, p, rdt) {
    const r = p.radius || 54;
    const m = turretMount(p);

    const q = turretTarget(game, p, m.x, m.y);
    let want = Number.isFinite(p.turAng) ? p.turAng : ((p.aimX || 1) >= 0 ? 0 : Math.PI);
    if (q) want = Math.atan2(q.y - m.y, q.x - m.x);
    let a = Number.isFinite(p.rTurAng) ? p.rTurAng : want;
    let d = want - a;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    a += d * clamp(rdt * 12, 0, 1);
    p.rTurAng = a;
    const k = (r / 54) * 1.6;
    const kick = p.turFireT > 0 ? (p.turFireT / 0.18) * 5 * k : 0;
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.lineJoin = 'round';

    ctx.fillStyle = STEEL;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5 * k;
    ctx.beginPath();
    ctx.ellipse(0, 9 * k, 13 * k, 6 * k, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(a);
    const flip = Math.cos(a) < 0 ? -1 : 1;
    ctx.scale(1, flip);
    ctx.fillStyle = '#20242b';
    for (const y of [-4.5, 1.5]) {
        ctx.beginPath();
        ctx.rect(6 * k - kick, y * k, 20 * k, 4 * k);
        ctx.fill();
        ctx.stroke();
    }
    ctx.fillStyle = OLIVE;
    ctx.beginPath();
    ctx.moveTo(-12 * k, 7 * k);
    ctx.lineTo(-12 * k, -2 * k);
    ctx.quadraticCurveTo(-10 * k, -11 * k, 0, -11 * k);
    ctx.lineTo(7 * k, -10 * k);
    ctx.quadraticCurveTo(12 * k, -8 * k, 12 * k, 0);
    ctx.lineTo(12 * k, 7 * k);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OLIVE_D;
    ctx.fillRect(-10 * k, 3 * k, 18 * k, 3 * k);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-7 * k, -8.5 * k, 9 * k, 1.6 * k);

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(4 * k, -3 * k, 3.6 * k, 0, TAU);
    ctx.fill();
    ctx.fillStyle = q ? `rgba(255,70,50,${0.8 + 0.2 * Math.sin(clock * 14)})` : 'rgba(150,40,30,0.9)';
    ctx.beginPath();
    ctx.arc(4 * k, -3 * k, 2 * k, 0, TAU);
    ctx.fill();
    ctx.restore();
}

function drawFlash(ctx, f) {
    const u = 1 - f.t / f.life;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255,214,120,${0.75 * u})`;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 9 * u + 3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(255,255,230,${0.9 * u})`;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 4 * u + 1.5, 0, TAU);
    ctx.fill();
    ctx.restore();
}



function drawArc(ctx, f) {
    const q = f.target;
    if (!q || q.dead || q.hidden) return;
    const u = 1 - f.t / f.life;

    const x0 = f.x,
        y0 = f.y,
        x1 = q.x,
        y1 = q.y;
    const dx = x1 - x0,
        dy = y1 - y0;
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L,
        ny = dx / L;
    const n = Math.max(4, Math.min(12, Math.round(L / 18)));
    const jag = Math.min(16, 4 + L * 0.08);
    const pts = [x0, y0];
    for (let i = 1; i < n; i++) {
        const t = i / n;
        const o = (Math.random() * 2 - 1) * jag * Math.sin(t * Math.PI);
        pts.push(x0 + dx * t + nx * o, y0 + dy * t + ny * o);
    }
    pts.push(x1, y1);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const stroke = (w, col) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
        ctx.stroke();
    };
    stroke(9, `rgba(80,200,255,${0.22 * u})`);
    stroke(4, `rgba(127,243,255,${0.7 * u})`);
    stroke(1.6, `rgba(255,255,255,${0.95 * u})`);

    ctx.fillStyle = `rgba(127,243,255,${0.35 * u})`;
    ctx.beginPath();
    ctx.arc(x1, y1, (q.radius || 54) * (0.9 + 0.2 * (1 - u)), 0, TAU);
    ctx.fill();
    ctx.restore();
}



function drawPuff(ctx, f) {
    const u = f.t / f.life;
    const k = f.r / 54;
    ctx.save();
    if (u < 0.2) {
        const a = 1 - u / 0.2;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = `rgba(255,150,60,${0.8 * a})`;
        ctx.beginPath();
        ctx.arc(f.x + f.dx * 14 * k, f.y + f.dy * 14 * k, 16 * k * (0.6 + a), 0, TAU);
        ctx.fill();
        ctx.fillStyle = `rgba(255,240,200,${0.9 * a})`;
        ctx.beginPath();
        ctx.arc(f.x + f.dx * 10 * k, f.y + f.dy * 10 * k, 7 * k, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }

    for (let i = 0; i < 4; i++) {
        const s = (i + 1) / 4;
        const d = (12 + 46 * s) * k * (0.4 + 0.6 * Math.min(1, u * 2.2));
        const side = (i % 2 ? 1 : -1) * 8 * s * k * u;
        const x = f.x + f.dx * d - f.dy * side,
            y = f.y + f.dy * d + f.dx * side - 10 * u * k;
        ctx.fillStyle = `rgba(200,200,210,${0.4 * (1 - u) * (1 - s * 0.4)})`;
        ctx.beginPath();
        ctx.arc(x, y, (6 + 10 * s + 14 * u) * k, 0, TAU);
        ctx.fill();
    }
    ctx.restore();
}



function drawCharge(ctx, p) {
    const n = Math.min(KINETIC_MAX, p.kinCharge | 0);
    const x = Number.isFinite(p.rRailX) ? p.rRailX : p.rMuzzleX,
        y = Number.isFinite(p.rRailY) ? p.rRailY : p.rMuzzleY;
    const r = (p.radius || 54) / 54;
    const pulse = 0.75 + 0.25 * Math.sin(clock * 9);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [R, A] of [
            [30, 0.08],
            [20, 0.14],
            [11, 0.3]
        ]) {
        ctx.fillStyle = `rgba(86,230,255,${A * pulse * (0.55 + 0.15 * n)})`;
        ctx.beginPath();
        ctx.arc(x, y, R * r * (0.8 + 0.12 * n), 0, TAU);
        ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';

    const py = p.y - (p.radius || 54) * 1.45;
    const pr = r * 1.4;
    for (let i = 0; i < KINETIC_MAX; i++) {
        const px = p.x + (i - (KINETIC_MAX - 1) / 2) * 13 * pr;
        ctx.fillStyle = INK;
        ctx.fillRect(px - 5 * pr, py - 4 * pr, 10 * pr, 8 * pr);
        ctx.fillStyle = i < n ? `rgba(120,240,255,${0.85 + 0.15 * pulse})` : 'rgba(60,90,100,0.7)';
        ctx.fillRect(px - 3.5 * pr, py - 2.5 * pr, 7 * pr, 5 * pr);
    }
    ctx.restore();
}

function drawSpark(ctx, f) {
    const p = f.p;
    if (!p || !Number.isFinite(p.rMuzzleX)) return;
    const u = f.t / f.life;
    const x = Number.isFinite(p.rRailX) ? p.rRailX : p.rMuzzleX,
        y = Number.isFinite(p.rRailY) ? p.rRailY : p.rMuzzleY;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(127,243,255,${0.9 * (1 - u)})`;
    ctx.lineWidth = 3 * (1 - u) + 1;
    ctx.beginPath();
    ctx.arc(x, y, 8 + 30 * u, 0, TAU);
    ctx.stroke();
    ctx.restore();
}



function drawPanic(ctx, p) {
    const u = 1 - p.panicT / PANIC_FLASH;
    const r = p.radius || 54;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,70,50,${0.85 * (1 - u)})`;
    ctx.lineWidth = 6 * (1 - u) + 1.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * (1.05 + 1.1 * u), 0, TAU);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,60,40,${0.22 * (1 - u)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 1.05, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    const a = u < 0.15 ? u / 0.15 : 1 - Math.max(0, (u - 0.6) / 0.4);
    const y = p.y - r * (2.6 + 0.4 * u);
    const k = (r / 54) * 1.6;
    ctx.globalAlpha = a;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(p.x, y, 13 * k, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ff4a3a';
    ctx.beginPath();
    ctx.arc(p.x, y, 10.5 * k, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(p.x - 1.8 * k, y - 6.5 * k, 3.6 * k, 8 * k);
    ctx.fillRect(p.x - 1.8 * k, y + 3 * k, 3.6 * k, 3.4 * k);
    ctx.restore();
}


export function _resetGadgetFx() {
    fx.length = 0;
    bus = null;
    clock = 0;
}
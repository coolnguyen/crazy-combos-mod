/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






















import {
    clamp
} from '../shared.js';
import {
    drawStickman
} from './stickman.js';

const LASER_MAX = 2600;
const AIM_MAX = 1500;
const AIM_STEP = 26;
const BEAM_LEN = 760;
const BEAM_HALF = 0.34;
const BEAM_RAYS = 22;
const SPOT_T = 1.5;
const SPOT_FADE = 0.45;

const spotUntil = [];
let clock = 0;


function viewerIndex(game) {
    const n = game.net;
    if (game.online && n && n.playing) return n.slot | 0;
    return 0;
}

function fighting(game) {
    return game.state === 'fighting' || game.state === 'spawning' || game.state === 'tutorial' ||
        game.state === 'roundEnd' || game.state === 'paused';
}


function dark(game) {
    return !!(game.occl && game.occl.active);
}


function aimOf(p) {
    const l = Math.hypot(p.aimX || 0, p.aimY || 0);
    return l < 1e-4 ? null : [p.aimX / l, p.aimY / l];
}


function muzzleOf(p) {
    if (typeof p.rMuzzleX === 'number' && typeof p.rMuzzleY === 'number') return [p.rMuzzleX, p.rMuzzleY];
    const a = aimOf(p);
    if (!a) return null;
    const r = p.radius || 54;
    return [p.x + a[0] * r * 1.25, p.y - r * 0.12 + a[1] * r * 1.25];
}


function rayHit(slabs, x, y, dx, dy, tMax) {
    let best = tMax;
    for (let i = 0; i < slabs.length; i++) {
        const s = slabs[i];
        let t0 = 0,
            t1 = best;
        if (Math.abs(dx) < 1e-9) {
            if (x < s.x || x > s.x + s.w) continue;
        } else {
            let a = (s.x - x) / dx,
                b = (s.x + s.w - x) / dx;
            if (a > b) {
                const q = a;
                a = b;
                b = q;
            }
            if (a > t0) t0 = a;
            if (b < t1) t1 = b;
            if (t0 > t1) continue;
        }
        if (Math.abs(dy) < 1e-9) {
            if (y < s.y || y > s.y + s.h) continue;
        } else {
            let a = (s.y - y) / dy,
                b = (s.y + s.h - y) / dy;
            if (a > b) {
                const q = a;
                a = b;
                b = q;
            }
            if (a > t0) t0 = a;
            if (b < t1) t1 = b;
            if (t0 > t1) continue;
        }
        if (t0 > 0 && t0 < best) best = t0;
    }
    return best;
}



function drawLaser(ctx, p, slabs) {
    const m = muzzleOf(p),
        a = aimOf(p);
    if (!m || !a) return;
    const t = rayHit(slabs, m[0], m[1], a[0], a[1], LASER_MAX);
    const ex = m[0] + a[0] * t,
        ey = m[1] + a[1] * t;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,40,40,0.16)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(m[0], m[1]);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,70,60,0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(m[0], m[1]);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    if (t < LASER_MAX) {
        ctx.fillStyle = 'rgba(255,90,80,0.9)';
        ctx.beginPath();
        ctx.arc(ex, ey, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,60,50,0.22)';
        ctx.beginPath();
        ctx.arc(ex, ey, 11, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}



function drawAimLine(ctx, p, slabs) {
    const m = muzzleOf(p),
        a = aimOf(p);
    if (!m || !a) return;
    const t = rayHit(slabs, m[0], m[1], a[0], a[1], AIM_MAX);
    ctx.save();
    for (let d = AIM_STEP; d < t; d += AIM_STEP) {
        const k = clamp(1 - d / AIM_MAX, 0.15, 1);
        const x = m[0] + a[0] * d,
            y = m[1] + a[1] * d;

        ctx.fillStyle = `rgba(8,20,32,${(0.45 * k).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 3.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(160,236,255,${(0.95 * k).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, Math.PI * 2);
        ctx.fill();
    }
    if (t < AIM_MAX) {

        const x = m[0] + a[0] * t,
            y = m[1] + a[1] * t;
        ctx.strokeStyle = 'rgba(8,20,32,0.45)';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(160,236,255,0.95)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();
}




function beamPoly(p, slabs) {
    const m = muzzleOf(p),
        a = aimOf(p);
    if (!m || !a) return null;
    const base = Math.atan2(a[1], a[0]);
    const pts = [m[0], m[1]];
    for (let i = 0; i <= BEAM_RAYS; i++) {
        const ang = base - BEAM_HALF + (2 * BEAM_HALF * i) / BEAM_RAYS;
        const dx = Math.cos(ang),
            dy = Math.sin(ang);
        const t = rayHit(slabs, m[0], m[1], dx, dy, BEAM_LEN);
        pts.push(m[0] + dx * t, m[1] + dy * t);
    }
    return {
        m,
        pts
    };
}

function drawBeam(ctx, p, slabs) {
    const b = beamPoly(p, slabs);
    if (!b) return;
    const [mx, my] = b.m;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(mx, my, 6, mx, my, BEAM_LEN);
    g.addColorStop(0, 'rgba(255,244,210,0.42)');
    g.addColorStop(0.45, 'rgba(255,236,190,0.18)');
    g.addColorStop(1, 'rgba(255,230,180,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(b.pts[0], b.pts[1]);
    for (let i = 2; i < b.pts.length; i += 2) ctx.lineTo(b.pts[i], b.pts[i + 1]);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255,248,225,0.9)';
    ctx.beginPath();
    ctx.arc(mx, my, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}


function inBeam(p, x, slabs) {
    const m = muzzleOf(p),
        a = aimOf(p);
    if (!m || !a) return false;
    const dx = x.x - m[0],
        dy = x.y - m[1];
    const d = Math.hypot(dx, dy);
    if (d > BEAM_LEN + (x.radius || 54) || d < 1) return false;
    const cos = (dx * a[0] + dy * a[1]) / d;
    const half = BEAM_HALF + Math.atan2(x.radius || 54, d);
    if (cos < Math.cos(half)) return false;
    return rayHit(slabs, m[0], m[1], dx / d, dy / d, d) >= d - (x.radius || 54) * 0.5;
}


export function spottedAlpha(i) {
    const u = spotUntil[i] || 0;
    return clamp((u - clock) / SPOT_FADE, 0, 1);
}


function spot(game, slabs) {
    const players = game.players || [];
    const n = game.net;
    const online = game.online && n && n.playing;
    for (let e = 0; e < players.length; e++) {
        const eye = players[e];
        if (!eye || eye.dead || eye.hidden || !eye.stats || !eye.stats.flashlight) continue;
        if (online && e !== (n.slot | 0)) continue;
        for (let i = 0; i < players.length; i++) {
            const x = players[i];
            if (i === e || !x || x.dead || x.hidden) continue;
            if (inBeam(eye, x, slabs)) spotUntil[i] = clock + SPOT_T;
        }
    }
}




export function drawGunAids(game, ctx) {
    const players = game.players;
    if (!players || !players.length) return;
    const slabs = (game.map && game.map.slabs) || [];
    const me = viewerIndex(game);
    const lit = !dark(game);
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p || p.dead || p.hidden || !p.stats) continue;
        if (p.stats.laser && lit) drawLaser(ctx, p, slabs);
        if (p.stats.aimLine && i === me && fighting(game)) drawAimLine(ctx, p, slabs);
    }
}





export function drawGunAidsOver(game, ctx) {
    clock += clamp((game.time && game.time.realDt) || 0, 0, 0.1);
    if (!dark(game)) return;
    const players = game.players;
    if (!players || !players.length) return;
    const slabs = (game.map && game.map.slabs) || [];
    const occl = game.occl;
    spot(game, slabs);
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p || p.dead || p.hidden || occl.playerVisible[i]) continue;
        const a = spottedAlpha(i);
        if (a <= 0) continue;
        ctx.save();
        ctx.globalAlpha *= a;
        try {
            drawStickman(p, game, ctx);
        } catch (e) {}
        ctx.restore();
    }
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p || p.dead || p.hidden || !p.stats) continue;
        if (p.stats.flashlight) drawBeam(ctx, p, slabs);
        if (p.stats.laser) drawLaser(ctx, p, slabs);
    }
}


export function _resetGunAids() {
    spotUntil.length = 0;
    clock = 0;
}
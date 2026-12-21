/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


















import {
    PALETTE
} from '../game/identity.js';
import {
    resolveWear,
    skinCss,
    drawHeadBack,
    drawHeadSkin,
    drawHeadFront,
    drawIris,
    drawNeckwear,
    drawBeltwear,
    drawShoe,
    drawGoldAura,
} from '../game/wearables.js';
import {
    drawMouth,
    drawCheeks,
    drawNose,
    eyeK,
    pupilDx
} from './face.js';

const TAU = Math.PI * 2;
export const R = 128;
export const HEAD_R = R * 0.32;
export const HEAD_D = R * 0.32 * 1.15;
export const SPINE = R * 0.50;
const THIGH = R * 0.46;
const SHIN = R * 0.46;
export const UPARM = R * 0.34;
export const FOREARM = R * 0.33;
const LIMB_W = R * (7.5 / 54);
export const HIP = 116;

export const AVATAR_H = HIP + SPINE + HEAD_D + HEAD_R;

const INK = '#141018';



const darkCache = new Map();

function cssOf(colour) {
    if (typeof colour === 'number') return PALETTE[((colour | 0) % 8 + 8) % 8];
    return typeof colour === 'string' && /^#[0-9a-f]{6}$/i.test(colour) ? colour : PALETTE[0];
}

function darkOf(css) {
    let d = darkCache.get(css);
    if (!d) {
        const n = parseInt(css.slice(1), 16);
        const k = 0.52;
        d = `rgb(${Math.round(((n >> 16) & 255) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`;
        darkCache.set(css, d);
    }
    return d;
}




export function createPose() {
    return {
        hipX: 0,
        hipY: 0,
        lean: 0,
        headTilt: 0,

        lhx: -34,
        lhy: 8,
        rhx: 34,
        rhy: 8,

        lfx: -20,
        lfy: 0,
        rfx: 20,
        rfy: 0,
        kneeOut: 1,
        lElbow: 1,
        rElbow: 1,


        mouth: 'smile',
        eyes: 'open',
        brows: 'none',
        look: 0,
        blush: 0,
        squash: 1,
    };
}

function resetPose(P) {
    P.hipX = 0;
    P.hipY = 0;
    P.lean = 0;
    P.headTilt = 0;
    P.lhx = -34;
    P.lhy = 8;
    P.rhx = 34;
    P.rhy = 8;
    P.lfx = -20;
    P.lfy = 0;
    P.rfx = 20;
    P.rfy = 0;
    P.kneeOut = 1;
    P.lElbow = 1;
    P.rElbow = 1;
    P.mouth = 'smile';
    P.eyes = 'open';
    P.brows = 'none';
    P.look = 0;
    P.blush = 0;
    P.squash = 1;
}


function idlePose(P, t, seed) {
    const ph = (seed % 97) * 0.37;
    const breath = Math.sin(t * 1.6 + ph);
    P.hipY = breath * 1.2;
    P.hipX = Math.sin(t * 0.5 + ph) * 2.5;
    P.lean = Math.sin(t * 0.5 + ph) * 0.025;
    P.lhx = -32 + Math.sin(t * 1.1 + ph) * 1.5;
    P.lhy = 10 + breath * 1.5;
    P.rhx = 32 - Math.sin(t * 1.3 + ph) * 1.5;
    P.rhy = 10 - breath * 1.2;
    const q = Math.sin(t * 0.61 + ph) * 0.62 + Math.sin(t * 0.27 + ph * 2.3) * 0.38;
    P.look = q > 0.5 ? (q - 0.5) * 2 : q < -0.5 ? (q + 0.5) * 2 : 0;
    if (Math.sin(t * 1.7 + ph * 4.1) > 0.985) P.eyes = 'closed';
}



const _ik = {
    mx: 0,
    my: 0,
    ex: 0,
    ey: 0
};

function ik2(ax, ay, bx, by, l1, l2, side, out) {
    let dx = bx - ax,
        dy = by - ay;
    let d = Math.hypot(dx, dy);
    const maxD = (l1 + l2) * 0.999;
    const minD = Math.abs(l1 - l2) * 1.001 + 1e-4;
    if (d < 1e-6) {
        dx = 0;
        dy = minD;
        d = minD;
    } else if (d > maxD) {
        const k = maxD / d;
        dx *= k;
        dy *= k;
        d = maxD;
    } else if (d < minD) {
        const k = minD / d;
        dx *= k;
        dy *= k;
        d = minD;
    }
    bx = ax + dx;
    by = ay + dy;
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h2 = l1 * l1 - a * a;
    const h = h2 > 0 ? Math.sqrt(h2) : 0;
    const ux = dx / d,
        uy = dy / d;
    out.mx = ax + ux * a - uy * h * side;
    out.my = ay + uy * a + ux * h * side;
    out.ex = bx;
    out.ey = by;
}



const P0 = createPose();
const PE = createPose();

const J = {
    hipX: 0,
    hipY: 0,
    neckX: 0,
    neckY: 0,
    headX: 0,
    headY: 0,
    lhX: 0,
    lhY: 0,
    rhX: 0,
    rhY: 0,
    shX: 0,
    shY: 0,
    lfX: 0,
    lfY: 0,
    rfX: 0,
    rfY: 0
};

const mix = (a, b, k) => a + (b - a) * k;

const F = {
    fx: 0,
    eyeSep: HEAD_R * 0.40,
    eyeY: -HEAD_R * 0.10,
    eyeR: HEAD_R * 0.26,
    mouthY: HEAD_R * 0.40,
    facing: 0,
    t: 0,
    hq: true
};

export function drawAvatar(ctx, x, footY, scale, colour, opts = {}) {
    const t = opts.t || 0;
    const seed = (opts.seed | 0) >>> 0;
    const alpha = opts.alpha == null ? 1 : opts.alpha;
    if (alpha <= 0.01 || !(scale > 0)) return;
    const W = resolveWear(opts.cos);
    const col = W.skin && !opts.noSkin ? cssOf(skinCss(W.skin, t)) : cssOf(colour);
    const dark = darkOf(col);

    resetPose(P0);
    idlePose(P0, t, seed);
    const em = opts.emote || null;
    let k = 0,
        u = 0;
    if (em && typeof em.pose === 'function') {
        const et = Math.max(0, opts.emoteT || 0);
        const dur = em.dur || 2;
        u = em.loop ? (et % dur) / dur : Math.min(1, et / dur);

        k = Math.min(1, et / 0.18);
        if (!em.loop && opts.emoteOut !== false) k = Math.min(k, Math.max(0, (dur - et) / 0.25));
        if (opts.emoteHold) k = Math.min(1, et / 0.18);
        resetPose(PE);
        PE.look = P0.look;
        em.pose(PE, u, t, k);
    }
    const P = P0;
    if (k > 0) {
        P.hipX = mix(P0.hipX, PE.hipX, k);
        P.hipY = mix(P0.hipY, PE.hipY, k);
        P.lean = mix(P0.lean, PE.lean, k);
        P.headTilt = mix(P0.headTilt, PE.headTilt, k);
        P.lhx = mix(P0.lhx, PE.lhx, k);
        P.lhy = mix(P0.lhy, PE.lhy, k);
        P.rhx = mix(P0.rhx, PE.rhx, k);
        P.rhy = mix(P0.rhy, PE.rhy, k);
        P.lfx = mix(P0.lfx, PE.lfx, k);
        P.lfy = mix(P0.lfy, PE.lfy, k);
        P.rfx = mix(P0.rfx, PE.rfx, k);
        P.rfy = mix(P0.rfy, PE.rfy, k);
        P.look = mix(P0.look, PE.look, k);
        P.blush = mix(P0.blush, PE.blush, k);
        P.squash = mix(P0.squash, PE.squash, k);
        if (k > 0.5) {
            P.mouth = PE.mouth;
            P.eyes = PE.eyes;
            P.brows = PE.brows;
            P.kneeOut = PE.kneeOut;
            P.lElbow = PE.lElbow;
            P.rElbow = PE.rElbow;
        }
    }

    ctx.save();
    ctx.translate(x, footY);
    ctx.scale(scale * (opts.facing === -1 ? -1 : 1), scale);
    if (alpha < 0.999) ctx.globalAlpha *= alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';


    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    const lift = Math.max(0, -Math.min(P.lfy, P.rfy));
    const sh = Math.max(0.45, 1 - lift / 160);
    ctx.ellipse(P.hipX * 0.5, 2, 58 * sh, 9 * sh, 0, 0, TAU);
    ctx.fill();

    const hx = P.hipX,
        hy = -HIP + P.hipY;
    const neckX = hx + Math.sin(P.lean) * SPINE;
    const neckY = hy - Math.cos(P.lean) * SPINE;
    const hl = P.lean * 0.6 + P.headTilt;
    const headX = neckX + Math.sin(hl) * HEAD_D;
    const headY = neckY - Math.cos(hl) * HEAD_D;
    const shX = neckX,
        shY = neckY + R * 0.05;
    J.hipX = hx;
    J.hipY = hy;
    J.neckX = neckX;
    J.neckY = neckY;
    J.headX = headX;
    J.headY = headY;
    J.shX = shX;
    J.shY = shY;


    for (let i = 0; i < 2; i++) {
        const sgn = i === 0 ? -1 : 1;
        const fx = i === 0 ? P.lfx : P.rfx;
        const fy = i === 0 ? P.lfy : P.rfy;
        ik2(hx + sgn * 5, hy, fx, fy, THIGH, SHIN, -sgn * P.kneeOut, _ik);
        if (i === 0) {
            J.lfX = _ik.ex;
            J.lfY = _ik.ey;
        } else {
            J.rfX = _ik.ex;
            J.rfY = _ik.ey;
        }
        ctx.strokeStyle = i === 0 ? dark : col;
        ctx.lineWidth = LIMB_W;
        ctx.beginPath();
        ctx.moveTo(hx + sgn * 5, hy);
        ctx.lineTo(_ik.mx, _ik.my);
        ctx.lineTo(_ik.ex, _ik.ey);
        ctx.stroke();
        if (W.shoes) {
            drawShoe(ctx, W, _ik.ex, _ik.ey, sgn, HEAD_R, t, true, i === 0, lift > 3);
        } else {
            ctx.lineWidth = LIMB_W * 0.9;
            ctx.beginPath();
            ctx.moveTo(_ik.ex - 4 * sgn, _ik.ey);
            ctx.lineTo(_ik.ex + 11 * sgn, _ik.ey);
            ctx.stroke();
        }
    }


    ik2(shX, shY, hx + P.lhx, hy + P.lhy, UPARM, FOREARM, P.lElbow, _ik);
    ctx.strokeStyle = dark;
    ctx.lineWidth = LIMB_W * 0.92;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(_ik.mx, _ik.my);
    ctx.lineTo(_ik.ex, _ik.ey);
    ctx.stroke();
    J.lhX = _ik.ex;
    J.lhY = _ik.ey;


    ctx.strokeStyle = col;
    ctx.lineWidth = LIMB_W * 1.35;
    ctx.beginPath();
    ctx.moveTo(neckX, neckY);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    if (W.any) {
        const dx = (hx - neckX) / SPINE,
            dy = (hy - neckY) / SPINE;
        drawBeltwear(ctx, W, hx, hy, dx, dy, HEAD_R, t, true);
        drawNeckwear(ctx, W, shX, shY, dx, dy, HEAD_R, t, true, 'under', 1);
        F.fx = P.look * HEAD_R * 0.14;
        F.t = t;
        faceFrame(W);
        if (W.hair) {


            ctx.save();
            ctx.translate(headX, headY);
            ctx.rotate(hl);
            ctx.scale(1, P.squash);
            drawHeadBack(ctx, W, HEAD_R, F);
            ctx.restore();
        }
    }


    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(headX, headY, HEAD_R, HEAD_R * P.squash, hl, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.32)';
    ctx.lineWidth = HEAD_R * 0.10;
    ctx.stroke();
    drawFace(ctx, headX, headY, hl, P, W, t);
    if (W.any) {
        ctx.save();
        ctx.translate(headX, headY);
        ctx.rotate(hl);
        ctx.scale(1, P.squash);
        drawHeadSkin(ctx, W, HEAD_R);
        drawHeadFront(ctx, W, HEAD_R, F);
        ctx.restore();
    }


    ik2(shX, shY, hx + P.rhx, hy + P.rhy, UPARM, FOREARM, -P.rElbow, _ik);
    ctx.strokeStyle = col;
    ctx.lineWidth = LIMB_W;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(_ik.mx, _ik.my);
    ctx.lineTo(_ik.ex, _ik.ey);
    ctx.stroke();
    J.rhX = _ik.ex;
    J.rhY = _ik.ey;

    if (W.neck && W.neck.collar) drawNeckwear(ctx, W, shX, shY, (hx - neckX) / SPINE, (hy - neckY) / SPINE, HEAD_R, t, true, 'over', 1);

    if (em && k > 0 && typeof em.fx === 'function') {
        try {
            em.fx(ctx, J, u, t, k, Math.max(0, opts.emoteT || 0), opts.facing === -1 ? -1 : 1, col);
        } catch (e) {}
    }

    if (W.gold) drawGoldAura(ctx, hx, 0, AVATAR_H, t);

    ctx.restore();
}


export function lastJoints() {
    return J;
}


function faceFrame(W) {
    const L = W && W.face;
    F.eyeSep = HEAD_R * (L ? L.eyeGap : 0.40);
    F.eyeY = L ? HEAD_R * L.eyeY : -HEAD_R * 0.10;
    F.eyeR = HEAD_R * (L ? L.eyeR : 0.26);
    F.mouthY = L ? HEAD_R * (L.eyeY + L.mouthY) : HEAD_R * 0.40;
}

function drawFace(ctx, hx, hy, tilt, P, W, t) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(tilt);


    const L = W && W.face;
    const eyeR0 = HEAD_R * (L ? L.eyeR : 0.26);
    const ex = HEAD_R * (L ? L.eyeGap : 0.40);
    const ey = L ? HEAD_R * L.eyeY : -HEAD_R * 0.10;
    const ox = P.look * HEAD_R * 0.14;
    const tall = L ? L.tall : 1;
    const facing = P.look < 0 ? -1 : 1;
    faceFrame(W);

    if (P.blush > 0.01) {
        ctx.globalAlpha *= P.blush;
        ctx.fillStyle = 'rgba(255,120,140,0.55)';
        ctx.beginPath();
        ctx.arc(-HEAD_R * 0.58 + ox, HEAD_R * 0.26, HEAD_R * 0.16, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(HEAD_R * 0.58 + ox, HEAD_R * 0.26, HEAD_R * 0.16, 0, TAU);
        ctx.fill();
        ctx.globalAlpha /= P.blush;
    }
    if (L && (L.blush || L.freckles)) drawCheeks(ctx, L, ox, ey, ex, eyeR0, HEAD_R);

    ctx.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
        const s = i === 0 ? -1 : 1;
        const cx = ox + s * ex,
            cy = ey;
        const eyeR = L ? eyeR0 * eyeK(L, s, facing) : eyeR0;
        if (P.eyes === 'closed') {
            ctx.strokeStyle = INK;
            ctx.lineWidth = eyeR * 0.45;
            ctx.beginPath();
            ctx.moveTo(cx - eyeR * 0.8, cy);
            ctx.lineTo(cx + eyeR * 0.8, cy);
            ctx.stroke();
        } else if (P.eyes === 'happy') {
            ctx.strokeStyle = INK;
            ctx.lineWidth = eyeR * 0.42;
            ctx.beginPath();
            ctx.arc(cx, cy + eyeR * 0.35, eyeR * 0.75, Math.PI * 1.15, Math.PI * 1.85);
            ctx.stroke();
        } else if (P.eyes === 'squint') {
            ctx.strokeStyle = INK;
            ctx.lineWidth = eyeR * 0.45;
            ctx.beginPath();
            ctx.moveTo(cx - eyeR * 0.8 * s, cy - eyeR * 0.4);
            ctx.lineTo(cx + eyeR * 0.7 * s, cy);
            ctx.lineTo(cx - eyeR * 0.8 * s, cy + eyeR * 0.4);
            ctx.stroke();
        } else {
            const big = P.eyes === 'wide' ? 1.2 : 1;
            ctx.fillStyle = '#f6f6fa';
            ctx.beginPath();
            ctx.ellipse(cx, cy, eyeR * big, eyeR * big * tall, 0, 0, TAU);
            ctx.fill();
            const px = cx + (L ? pupilDx(L, s, eyeR, P.look * eyeR * 0.45) : P.look * eyeR * 0.45),
                py = cy + eyeR * 0.12 * tall;
            const pk = L ? L.pupil : 0.46;
            const pr = eyeR * (P.eyes === 'wide' ? pk * 0.78 : pk);
            if (W && W.iris) drawIris(ctx, W, px, py, pr, eyeR * big, t);
            else {
                ctx.fillStyle = INK;
                ctx.beginPath();
                ctx.arc(px, py, pr, 0, TAU);
                ctx.fill();
            }
        }


        if (P.brows !== 'none' || L) {
            ctx.strokeStyle = INK;
            ctx.lineWidth = L ? HEAD_R * L.browW : eyeR * 0.38;
            ctx.beginPath();
            const by = cy - eyeR * (L ? L.browY * Math.max(1, tall) : 1.45);
            const hl = eyeR * (L ? L.browLen * 0.8 : 0.95);
            const inX = cx - s * hl,
                outX = cx + s * hl;
            if (P.brows === 'angry') {
                ctx.moveTo(inX, by + eyeR * 0.65);
                ctx.lineTo(outX, by - eyeR * 0.2);
            } else if (P.brows === 'sad') {
                ctx.moveTo(inX, by - eyeR * 0.35);
                ctx.lineTo(outX, by + eyeR * 0.4);
            } else if (L) {

                const k = L.browTilt * 0.5 * hl;
                ctx.moveTo(inX, by + k);
                ctx.lineTo(outX, by - k);
            } else {
                ctx.moveTo(cx - eyeR * 0.8, by - eyeR * 0.2);
                ctx.quadraticCurveTo(cx, by - eyeR * 0.7, cx + eyeR * 0.8, by - eyeR * 0.2);
            }
            ctx.stroke();
        }
    }


    const my = L ? ey + HEAD_R * L.mouthY : HEAD_R * 0.40;
    const w = L ? HEAD_R * L.mouthW * 0.6 : HEAD_R * 0.28;
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    if (L && L.nose) drawNose(ctx, L.nose, ox, ey + HEAD_R * L.mouthY * 0.5, HEAD_R, facing);
    ctx.lineWidth = HEAD_R * 0.09;
    if (L && (!P.mouth || P.mouth === 'smile')) {
        drawMouth(ctx, L.mouth, ox, my, w * 2, L.smile, HEAD_R);
        ctx.restore();
        return;
    }
    ctx.beginPath();
    switch (P.mouth) {
        case 'grin':
            ctx.moveTo(ox - w * 1.25, my - 4);
            ctx.quadraticCurveTo(ox, my + 14, ox + w * 1.25, my - 4);
            ctx.closePath();
            ctx.fill();
            break;
        case 'frown':
            ctx.moveTo(ox - w, my + 4);
            ctx.quadraticCurveTo(ox, my - 6, ox + w, my + 4);
            ctx.stroke();
            break;
        case 'flat':
            ctx.moveTo(ox - w * 0.8, my);
            ctx.lineTo(ox + w * 0.8, my);
            ctx.stroke();
            break;
        case 'open':
            ctx.ellipse(ox, my, w * 0.55, w * 0.7, 0, 0, TAU);
            ctx.fill();
            break;
        case 'o':
            ctx.arc(ox, my, w * 0.4, 0, TAU);
            ctx.stroke();
            break;
        case 'wail':
            ctx.moveTo(ox - w * 0.9, my + 8);
            ctx.quadraticCurveTo(ox, my - 12, ox + w * 0.9, my + 8);
            ctx.closePath();
            ctx.fill();
            break;
        case 'gritted':
            ctx.fillStyle = '#f6f6fa';
            ctx.fillRect(ox - w, my - 5, w * 2, 10);
            ctx.strokeRect(ox - w, my - 5, w * 2, 10);
            ctx.beginPath();
            ctx.lineWidth = HEAD_R * 0.05;
            ctx.moveTo(ox - w * 0.33, my - 5);
            ctx.lineTo(ox - w * 0.33, my + 5);
            ctx.moveTo(ox + w * 0.33, my - 5);
            ctx.lineTo(ox + w * 0.33, my + 5);
            ctx.moveTo(ox - w, my);
            ctx.lineTo(ox + w, my);
            ctx.stroke();
            break;
        default:
            ctx.moveTo(ox - w, my - 1);
            ctx.quadraticCurveTo(ox, my + 6, ox + w, my - 1);
            ctx.stroke();
    }
    ctx.restore();
}
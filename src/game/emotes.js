/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











import {
    HEAD_R
} from '../render/avatar.js';
import {
    withDances
} from './dances.js';
import {
    t as tr,
    N_
} from '../i18n.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => {
    const k = clamp((x - a) / (b - a), 0, 1);
    return k * k * (3 - 2 * k);
};
const bump = (a, b, c, d, x) => sstep(a, b, x) * (1 - sstep(c, d, x));
const hash = (i) => {
    const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
};
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';


function text(ctx, str, x, y, size, colour, alpha, facing, weight = 700) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    if (facing === -1) ctx.scale(-1, 1);
    ctx.globalAlpha *= alpha;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.22;
    ctx.strokeStyle = 'rgba(10,8,14,0.85)';
    ctx.strokeText(str, 0, 0);
    ctx.fillStyle = colour;
    ctx.fillText(str, 0, 0);
    ctx.restore();
}

function star(ctx, x, y, r, colour, alpha) {
    if (alpha <= 0.01) return;
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU - Math.PI / 2;
        const rr = i % 2 === 0 ? r : r * 0.32;
        if (i === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha /= alpha;
}


const wave = {
    id: 'wave',
    name: N_('WAVE'),
    price: 0,
    tier: 'STARTER',
    dur: 1.9,
    blurb: N_('A friendly hello.'),
    pose(P, u, t) {
        const up = bump(0, 0.14, 0.82, 1, u);
        P.rhx = 34 + (48 - 34) * up + Math.sin(u * TAU * 3.2) * 16 * up;
        P.rhy = 8 + (-112 - 8) * up;
        P.rElbow = -1;
        P.lean = -0.05 * up;
        P.headTilt = 0.08 * up;
        P.mouth = 'grin';
        P.eyes = up > 0.5 ? 'happy' : 'open';
    },
};


const thumbs = {
    id: 'thumbs',
    name: N_('THUMBS UP'),
    price: 120,
    tier: 'COMMON',
    dur: 1.7,
    blurb: N_('Good game. Probably.'),
    pose(P, u, t) {
        const up = bump(0, 0.16, 0.84, 1, u);
        P.rhx = 34 + (46 - 34) * up;
        P.rhy = 8 + (-66 - 8) * up;
        P.rElbow = -1;
        P.headTilt = Math.sin(u * TAU * 2) * 0.06 * up;
        P.mouth = 'grin';
        P.eyes = u > 0.3 && u < 0.5 ? 'happy' : 'open';
    },
    fx(ctx, J, u) {
        const up = bump(0.08, 0.2, 0.8, 0.95, u);
        if (up <= 0.01) return;



        ctx.save();
        ctx.globalAlpha *= up;
        ctx.fillStyle = '#f6f6fa';
        ctx.strokeStyle = 'rgba(10,8,14,0.9)';
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        const x = J.rhX,
            y = J.rhY;
        const top = y - 8,
            fh = 6,
            fx = x + 7;

        ctx.beginPath();
        ctx.roundRect(x - 14, y - 29, 12, 26, 6);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - 10.5, y - 24.5);
        ctx.quadraticCurveTo(x - 8, y - 27, x - 5.5, y - 24.5);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(x - 14, top + 5);
        ctx.quadraticCurveTo(x - 14, top, x - 9, top);
        ctx.lineTo(fx, top);
        for (let i = 0; i < 4; i++) ctx.arc(fx, top + fh * (i + 0.5), fh / 2 + 0.4, -Math.PI / 2, Math.PI / 2);
        ctx.lineTo(x - 8, top + fh * 4);
        ctx.quadraticCurveTo(x - 14, top + fh * 4, x - 14, top + fh * 4 - 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 1; i < 4; i++) {
            ctx.moveTo(fx + 1, top + fh * i);
            ctx.lineTo(x - 3, top + fh * i);
        }
        ctx.stroke();
        ctx.restore();
        const pop = bump(0.2, 0.3, 0.45, 0.6, u);
        star(ctx, J.rhX + 22, J.rhY - 34, 10 * pop, '#ffe9a8', pop);
        star(ctx, J.rhX - 18, J.rhY - 42, 6 * pop, '#ffffff', pop);
    },
};


const shrug = {
    id: 'shrug',
    name: N_('SHRUG'),
    price: 180,
    tier: 'COMMON',
    dur: 1.8,
    blurb: N_('Whatever happened, it was not your fault.'),
    pose(P, u) {
        const k = bump(0, 0.2, 0.78, 1, u);
        P.lhx = -34 + (-66 + 34) * k;
        P.lhy = 8 + (-52 - 8) * k;
        P.rhx = 34 + (66 - 34) * k;
        P.rhy = 8 + (-52 - 8) * k;
        P.lElbow = -1;
        P.rElbow = -1;
        P.hipY = -3 * k;
        P.headTilt = 0.2 * k;
        P.mouth = 'flat';
        P.brows = 'raised';
        P.look = 0.6 * k;
    },
    fx(ctx, J, u, t, k, et, facing) {
        const a = bump(0.18, 0.3, 0.75, 0.9, u);
        text(ctx, '?', J.headX + 44, J.headY - 50 - u * 16, 40, '#e8e8f0', a, facing);
    },
};


const laugh = {
    id: 'laugh',
    name: N_('LAUGH'),
    price: 280,
    tier: 'COMMON',
    dur: 2.3,
    blurb: N_('Point. Laugh. Repeat.'),
    pose(P, u, t) {
        const k = bump(0, 0.1, 0.9, 1, u);
        const shake = Math.abs(Math.sin(u * TAU * 7)) * k;
        P.lhx = -34 + (-20 + 34) * k;
        P.lhy = 8 + (-18 - 8) * k;
        P.rhx = 34 + (20 - 34) * k;
        P.rhy = 8 + (-16 - 8) * k;
        P.hipY = 6 * k - shake * 5;
        P.lean = Math.sin(u * TAU * 3.5) * 0.08 * k;
        P.headTilt = -0.12 * k + Math.sin(u * TAU * 7) * 0.05 * k;
        P.mouth = 'open';
        P.eyes = 'happy';
        P.squash = 1 - shake * 0.06;
    },
    fx(ctx, J, u, t, k, et, facing) {
        for (let i = 0; i < 4; i++) {
            const b = 0.08 + i * 0.2;
            const p = clamp((u - b) / 0.3, 0, 1);
            if (p <= 0 || p >= 1) continue;
            const side = i % 2 === 0 ? 1 : -1;
            text(ctx, tr(N_('HA')), J.headX + side * (54 + p * 24), J.headY - 20 - p * 60, 24 + (i % 2) * 6,
                '#ffe9a8', Math.sin(p * Math.PI), facing, 800);
        }
    },
};


const sad = {
    id: 'sad',
    name: N_('CRY'),
    price: 350,
    tier: 'RARE',
    dur: 3.0,
    blurb: N_('Hands to the eyes and a fountain of tears.'),
    pose(P, u) {
        const k = bump(0, 0.12, 0.88, 1, u);
        const sob = Math.max(0, Math.sin(u * TAU * 6)) * k;
        P.lhx = -34 + (-15 + 34) * k;
        P.lhy = 8 + (-108 - 8) * k + sob * 4;
        P.rhx = 34 + (15 - 34) * k;
        P.rhy = 8 + (-108 - 8) * k + sob * 4;
        P.lElbow = -1;
        P.rElbow = -1;
        P.hipY = 8 * k + sob * 3;
        P.headTilt = Math.sin(u * TAU * 1.5) * 0.06 * k;
        P.eyes = 'closed';
        P.brows = 'sad';
        P.mouth = 'wail';
    },
    fx(ctx, J, u, t, k) {
        const on = bump(0.1, 0.2, 0.85, 0.97, u);
        if (on <= 0.01) return;
        const ex = HEAD_R * 0.95,
            ey = -HEAD_R * 0.05;
        ctx.save();
        const A = ctx.globalAlpha;

        for (let side = -1; side <= 1; side += 2) {
            for (let i = 0; i < 14; i++) {
                const life = 0.55;
                const ph = ((u * 3.0 / life) + i / 14) % 1;
                const vx = side * (70 + hash(i * 3 + side) * 50);
                const vy = -60 - hash(i * 7 + side) * 40;
                const tt = ph * life;
                const x = J.headX + side * ex + vx * tt;
                const y = J.headY + ey + vy * tt + 0.5 * 520 * tt * tt;
                if (y > -2) continue;
                ctx.globalAlpha = A * on * (0.55 + 0.45 * (1 - ph));
                ctx.fillStyle = '#7fc6ff';
                ctx.beginPath();
                ctx.ellipse(x, y, 4.2, 5.8, Math.atan2(vy + 520 * tt, vx) + Math.PI / 2, 0, TAU);
                ctx.fill();
            }
        }

        const pud = sstep(0.15, 0.8, u) * on;
        ctx.globalAlpha = A * 0.55 * pud;
        ctx.fillStyle = '#5aa9ea';
        ctx.beginPath();
        ctx.ellipse(-70, 1, 26 * pud, 5 * pud, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(72, 2, 30 * pud, 5.5 * pud, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
    },
};


const angry = {
    id: 'angry',
    name: N_('FUMING'),
    price: 450,
    tier: 'RARE',
    dur: 3.0,
    blurb: N_('Arms crossed, foot tapping, steam out of both ears.'),
    pose(P, u, t) {
        const k = bump(0, 0.12, 0.9, 1, u);

        P.lhx = -34 + (22 + 34) * k;
        P.lhy = 8 + (-30 - 8) * k;
        P.rhx = 34 + (-22 - 34) * k;
        P.rhy = 8 + (-26 - 8) * k;

        const tap = Math.max(0, Math.sin(u * TAU * 7)) * k;
        P.rfy = -tap * 12;
        P.rfx = 20 + tap * 6;
        P.headTilt = Math.sin(u * TAU * 11) * 0.03 * k;
        P.hipX = Math.sin(u * TAU * 11) * 1.2 * k;
        P.brows = 'angry';
        P.mouth = 'gritted';
        P.eyes = 'open';
        P.look = 0;
        P.blush = 0.9 * k;
    },
    fx(ctx, J, u, t, k) {
        const on = bump(0.08, 0.2, 0.86, 0.98, u);
        if (on <= 0.01) return;
        ctx.save();
        const A = ctx.globalAlpha;

        for (let side = -1; side <= 1; side += 2) {
            const ex = J.headX + side * HEAD_R * 1.02,
                ey = J.headY + HEAD_R * 0.05;
            for (let i = 0; i < 9; i++) {
                const ph = ((u * 3.0 * 1.6) + i / 9 + (side > 0 ? 0.05 : 0)) % 1;
                const r = 5 + ph * 17;
                const x = ex + side * (8 + ph * 40 + Math.sin(ph * 9 + i) * 5);
                const y = ey - ph * 70 - Math.sin(ph * Math.PI) * 6;
                ctx.globalAlpha = A * on * 0.8 * (1 - ph) * (0.6 + 0.4 * hash(i + side));
                ctx.fillStyle = '#f2f2f6';
                ctx.beginPath();
                ctx.arc(x, y, r, 0, TAU);
                ctx.fill();
            }

            ctx.globalAlpha = A * on * (0.5 + 0.5 * Math.abs(Math.sin(u * 60)));
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(ex, ey);
            ctx.lineTo(ex + side * 18, ey - 10);
            ctx.moveTo(ex + side * 2, ey + 6);
            ctx.lineTo(ex + side * 20, ey + 2);
            ctx.stroke();
        }

        const pulse = 0.85 + 0.25 * Math.abs(Math.sin(u * 30));
        ctx.globalAlpha = A * on;
        ctx.strokeStyle = '#ff3b3b';
        ctx.lineWidth = 3.5;
        const vx = J.headX + HEAD_R * 0.55,
            vy = J.headY - HEAD_R * 0.72;
        const s = 7 * pulse;
        ctx.beginPath();
        ctx.moveTo(vx - s, vy - s * 0.4);
        ctx.quadraticCurveTo(vx - s * 0.3, vy - s * 0.3, vx - s * 0.4, vy - s);
        ctx.moveTo(vx + s, vy - s * 0.4);
        ctx.quadraticCurveTo(vx + s * 0.3, vy - s * 0.3, vx + s * 0.4, vy - s);
        ctx.moveTo(vx - s, vy + s * 0.4);
        ctx.quadraticCurveTo(vx - s * 0.3, vy + s * 0.3, vx - s * 0.4, vy + s);
        ctx.moveTo(vx + s, vy + s * 0.4);
        ctx.quadraticCurveTo(vx + s * 0.3, vy + s * 0.3, vx + s * 0.4, vy + s);
        ctx.stroke();
        ctx.restore();
    },
};


const CONFETTI = ['#ffd23c', '#35d6d0', '#ff6bd0', '#43d675', '#ff9130', '#a06bff'];
const joy = {
    id: 'joy',
    name: N_('JUMP FOR JOY'),
    price: 550,
    tier: 'EPIC',
    dur: 2.4,
    blurb: N_('Two big leaps, arms in the air, confetti.'),
    pose(P, u) {
        const k = bump(0, 0.06, 0.94, 1, u);
        const h = (u * 2) % 1;
        const air = sstep(0.18, 0.3, h) * (1 - sstep(0.72, 0.84, h));
        const height = Math.sin(clamp((h - 0.2) / 0.62, 0, 1) * Math.PI) * 78;
        const crouch = (1 - air) * (bump(0, 0.14, 0.14, 0.22, h) + bump(0.8, 0.88, 0.95, 1, h)) * 16;
        P.hipY = (-height + crouch) * k;
        const tuck = Math.sin(clamp((h - 0.2) / 0.62, 0, 1) * Math.PI) * 26;
        P.lfy = (-height - tuck) * k;
        P.rfy = (-height - tuck) * k;
        P.lfx = -20 - 10 * air * k;
        P.rfx = 20 + 10 * air * k;
        const arms = Math.max(air, 0.35);
        P.lhx = -34 + (-46 + 34) * arms * k;
        P.lhy = 8 + (-128 - 8) * arms * k;
        P.rhx = 34 + (46 - 34) * arms * k;
        P.rhy = 8 + (-128 - 8) * arms * k;
        P.lElbow = -1;
        P.rElbow = -1;
        P.mouth = 'grin';
        P.eyes = 'happy';
        P.blush = 0.6 * k;
        P.squash = 1 + (air - 0.5) * 0.04;
    },
    fx(ctx, J, u) {
        ctx.save();
        const A = ctx.globalAlpha;
        for (let burst = 0; burst < 2; burst++) {
            const b0 = burst * 0.5 + 0.2;
            const p = (u - b0) / 0.55;
            if (p <= 0 || p >= 1) continue;
            const tt = p * 1.3;
            for (let i = 0; i < 22; i++) {
                const a = -Math.PI / 2 + (hash(i * 5 + burst) - 0.5) * 2.4;
                const sp = 170 + hash(i * 11 + burst) * 150;
                const x = J.headX + Math.cos(a) * sp * tt;
                const y = J.headY - 30 + Math.sin(a) * sp * tt + 0.5 * 420 * tt * tt;
                ctx.globalAlpha = A * (1 - p * p);
                ctx.fillStyle = CONFETTI[i % CONFETTI.length];
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(tt * (6 + hash(i) * 8));
                ctx.fillRect(-4, -2.5, 8, 5);
                ctx.restore();
            }
        }
        ctx.restore();
    },
};


const splits = {
    id: 'splits',
    name: N_('THE SPLITS'),
    price: 750,
    tier: 'LEGENDARY',
    dur: 2.8,
    blurb: N_('A leap, a full split landing and a ta-da.'),
    pose(P, u) {
        const k = bump(0, 0.05, 0.95, 1, u);
        const jump = bump(0.04, 0.14, 0.14, 0.26, u);
        const down = sstep(0.2, 0.3, u) * (1 - sstep(0.8, 0.92, u));
        const hop = Math.sin(clamp((u - 0.04) / 0.22, 0, 1) * Math.PI) * 54;
        P.hipY = (-hop * (1 - down) + 100 * down) * k;
        const spread = down;
        P.lfx = -20 - 92 * spread;
        P.rfx = 20 + 92 * spread;
        P.lfy = (-hop * (1 - down) - 14 * jump) * k;
        P.rfy = P.lfy;
        P.kneeOut = 1;

        const tada = sstep(0.28, 0.38, u) * (1 - sstep(0.82, 0.92, u));
        P.lhx = -34 + (-76 + 34) * tada * k;
        P.lhy = 8 + (-96 - 8) * tada * k;
        P.rhx = 34 + (76 - 34) * tada * k;
        P.rhy = 8 + (-96 - 8) * tada * k;
        P.lElbow = -1;
        P.rElbow = -1;
        P.lean = Math.sin(u * TAU * 2) * 0.04 * tada;
        P.headTilt = 0.1 * tada;
        P.mouth = tada > 0.5 ? 'grin' : (down > 0.5 ? 'o' : 'smile');
        P.eyes = tada > 0.5 ? 'happy' : 'wide';
    },
    fx(ctx, J, u, t, k, et, facing) {
        const land = bump(0.27, 0.31, 0.36, 0.5, u);
        if (land > 0.01) {

            ctx.save();
            ctx.globalAlpha *= land * 0.8;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(0, 2, 60 + 90 * (1 - land), 8 + 6 * (1 - land), 0, 0, TAU);
            ctx.stroke();
            ctx.restore();
        }
        const tada = bump(0.34, 0.42, 0.78, 0.9, u);
        if (tada > 0.01) {
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * TAU + u * 3;
                const r = 110 + Math.sin(u * 20 + i) * 8;
                star(ctx, J.headX + Math.cos(a) * r, J.headY + 10 + Math.sin(a) * r * 0.6,
                    7 + 4 * Math.abs(Math.sin(u * 14 + i)), i % 2 ? '#ffe9a8' : '#ffffff', tada);
            }
            text(ctx, tr(N_('TA-DA!')), J.headX, J.headY - 78, 34, '#ffe9a8', tada, facing, 800);
        }
    },
};



export const EMOTES = withDances([wave, thumbs, shrug, laugh, sad, angry, joy, splits]);
export const DEFAULT_EMOTE = 'wave';

const BY_ID = new Map(EMOTES.map((e) => [e.id, e]));
export function emoteById(id) {
    return (typeof id === 'string' && BY_ID.get(id)) || null;
}

export const TIER_COLOUR = {
    STARTER: '#c8c8cd',
    COMMON: '#9fd0ff',
    RARE: '#7fe0b0',
    EPIC: '#c89bff',
    LEGENDARY: '#ffcf5a',
};


N_('STARTER');
N_('COMMON');
N_('RARE');
N_('EPIC');
N_('LEGENDARY');
N_('GOLD SET');
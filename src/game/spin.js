/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */














import {
    modById,
    TIERS,
    DOUBLE_SPIN_P,
    spinPool,
    activeMods
} from './modifiers.js';
import {
    hintFor
} from './hints.js';
import {
    tracked
} from './cardpick.js';
import {
    font,
    frameOf
} from './uitheme.js';
import {
    addHit,
    clickIdx,
    consumeClick
} from './pointer.js';
import {
    clamp,
    mulberry32
} from '../shared.js';
import {
    gradient
} from '../render/gradcache.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    t as tr
} from '../i18n.js';

const INTRO = 0.55;
const ROLL = 4.0;
const LAND = 1.9;
const DOUBLE = 2.6;
const SUMMARY = 2.3;
const FADE = 0.35;
const ROLL_SKIP_AFTER = 0.9;

const TILE_W = 216;
const TILE_H = 236;
const PITCH = 232;
const STRIP = 62;
const WIN_AT = 52;

const enabled = (game) => !!(game && (game.versusEnabled || game.forceVersus));

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}






export function queueSpin(game, list, seed = 1, opts = {}) {
    if (!game) return null;
    if (!Array.isArray(list) || !list.length) {
        game.spin = null;
        return null;
    }
    const s = game.spin = {
        list: list.slice(0, 2),
        double: list.length > 1,
        seed: seed >>> 0,
        online: opts.online !== false,
        active: false,
        done: !enabled(game),
        phase: 'wait',
        t: 0,
        total: 0,
        reel: 0,
        strips: [],
        jitter: [],
        lastTile: -1,
    };

    const rng = mulberry32((s.seed ^ 0x3c6ef372) >>> 0);
    const pool = spinPool({
        online: s.online
    });
    for (let r = 0; r < s.list.length; r++) {
        const strip = [];
        const reelPool = r === 0 ? pool : pool.filter((e) => e.key);
        for (let i = 0; i < STRIP; i++) strip.push(i === WIN_AT ? s.list[r] : weighted(rng, reelPool));

        if (rng() < 0.45) strip[WIN_AT + 1] = 'rounds10';
        s.strips.push(strip);
        s.jitter.push((rng() - 0.5) * TILE_W * 0.72);
    }
    return s;
}

function weighted(rng, pool) {
    let total = 0;
    for (const e of pool) total += e.w;
    let r = rng() * total;
    for (const e of pool) {
        r -= e.w;
        if (r < 0) return e.key;
    }
    return pool[pool.length - 1].key;
}


export function spinBlocksInput(game) {
    const s = game && game.spin;
    return !!(s && !s.done && (s.active ? s.phase !== 'out' || s.t < FADE * 0.5 : true));
}


export function tickSpin(game) {
    const s = game && game.spin;
    if (!s || s.done) return;
    if (!enabled(game)) {
        s.done = true;
        return;
    }
    const rdt = (game.time && game.time.realDt) || 0;
    if (!s.active) {
        const v = game.versus;
        if (v && v.active) return;
        s.active = true;
        go(s, 'intro');
    }
    s.t += rdt;
    s.total += rdt;

    const skip = wantsSkip(game);
    switch (s.phase) {
        case 'intro':
            if (s.t >= INTRO || skip) go(s, 'roll');
            break;
        case 'roll':
            {
                const tile = Math.floor((reelPos(s) + PITCH / 2) / PITCH);
                if (tile !== s.lastTile) {
                    if (s.lastTile >= 0) sfx(game, 'cardHover', {
                        rate: 1.35 + Math.min(0.5, s.t * 0.05),
                        gain: 0.55
                    });
                    s.lastTile = tile;
                }
                if (s.t >= ROLL || (skip && s.t >= ROLL_SKIP_AFTER)) {
                    go(s, 'land');
                    const m = modById(s.list[s.reel]);
                    const big = m && (m.tier === 'rare' || m.tier === 'ultra');
                    sfx(game, big ? 'roundWin' : 'cardSelect', big ? {} : {
                        rate: m && m.key ? 1 : 0.7
                    });
                }
                break;
            }
        case 'land':
            if (s.t >= LAND || skip) {
                if (s.reel === 0 && s.double) {
                    go(s, 'double');
                    sfx(game, 'roundWin', {
                        rate: 1.2
                    });
                } else go(s, 'summary');
            }
            break;
        case 'double':
            if (s.t >= DOUBLE || (skip && s.t >= 0.8)) {
                s.reel = 1;
                s.lastTile = -1;
                go(s, 'roll');
            }
            break;
        case 'summary':
            if (s.t >= SUMMARY || skip) go(s, 'out');
            break;
        case 'out':
            if (s.t >= FADE) {
                s.active = false;
                s.done = true;
            }
            break;
    }
}

function go(s, phase) {
    s.phase = phase;
    s.t = 0;
}

function wantsSkip(game) {
    const P = (game.input && game.input.players) || [];
    const net = game.online && game.net && game.net.playing ? game.net : null;
    const pads = net ? [P[net.slot]] : P;
    let hit = false;
    for (const p of pads)
        if (p && p.confirmPressed) {
            p.confirmPressed = false;
            hit = true;
        }
    if (clickIdx(game, 'spin') >= 0) {
        consumeClick(game);
        hit = true;
    }
    return hit;
}


const easeReel = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 4.2);

function reelPos(s) {
    const final = WIN_AT * PITCH + s.jitter[s.reel];
    if (s.phase === 'roll') return final * easeReel(s.t / ROLL);
    if (s.phase === 'intro' || s.phase === 'wait') return 0;
    return final;
}



const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const easeBack = (x) => {
    x = clamp(x, 0, 1);
    const c = 2.2;
    return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};




const VW = 1920,
    VH = 1080;

export function renderSpin(game, ctx) {
    const s = game && game.spin;
    if (!s || !s.active) return;
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const fadeIn = clamp(s.total / 0.25, 0, 1);
    const out = s.phase === 'out' ? 1 - clamp(s.t / FADE, 0, 1) : 1;
    const a = fadeIn * out;

    ctx.save();
    ctx.textBaseline = 'alphabetic';
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(6,6,10,0.94)';
    ctx.fillRect(0, 0, W, H);
    addHit('spin', 0, 0, 0, W, H);

    const fr = frameOf(game);
    if (fr.x || fr.y) ctx.translate(fr.x, fr.y);
    if (fr.w !== VW) ctx.scale(fr.w / VW, fr.w / VW);


    const second = s.reel === 1 && s.phase !== 'double';
    ctx.fillStyle = second ? '#ffd166' : 'rgba(232,232,240,0.9)';
    const head = second ? tr('BONUS SPIN  ·  2 / 2') : tr('MODIFIER SPIN');
    fitW(ctx, head, 12, VW - 120, 300, 22);
    tracked(ctx, head, VW / 2, 150, 12);
    ctx.fillStyle = 'rgba(214,214,224,0.62)';
    const every = tr('EVERY MATCH ROLLS FOR A MODIFIER');
    fitW(ctx, every, 6, VW - 120, 300, 16);
    tracked(ctx, every, VW / 2, 184, 6);

    if (s.phase === 'double') drawDouble(ctx, VW, VH, s, a);
    else if (s.phase === 'summary' || s.phase === 'out') drawSummary(ctx, VW, VH, s, a);
    else drawReel(ctx, VW, VH, s, a);


    if ((s.reel === 1 || s.phase === 'double') && s.phase !== 'summary' && s.phase !== 'out') {
        const m = modById(s.list[0]);
        ctx.globalAlpha = a * (s.phase === 'double' ? clamp(s.t / 0.4, 0, 1) : 1);
        chip(ctx, VW / 2, 246, m, tr('SPIN 1'), false);
    }


    ctx.globalAlpha = a * (0.55 + 0.25 * Math.sin(s.total * 3.2));
    ctx.fillStyle = 'rgba(214,214,224,1)';
    ctx.font = font(300, 18);
    tracked(ctx, hintFor(s.phase === 'roll' ? 'spinStop' : 'spinGo'), VW / 2, VH - 70, 7);
    ctx.restore();
}

function drawReel(ctx, W, H, s, a) {
    const cy = 470;
    const viewW = Math.min(1500, W - 120);
    const x0 = W / 2 - viewW / 2;
    const pos = reelPos(s);
    const strip = s.strips[s.reel] || [];
    const intro = s.phase === 'intro' ? easeOut(s.t / INTRO) : 1;
    const landed = s.phase === 'land';
    const lk = landed ? clamp(s.t / 0.5, 0, 1) : 0;


    ctx.globalAlpha = a * intro;
    ctx.fillStyle = 'rgba(14,14,20,1)';
    ctx.fillRect(x0, cy - TILE_H / 2 - 22, viewW, TILE_H + 44);
    ctx.strokeStyle = 'rgba(214,214,224,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x0 + 0.5, cy - TILE_H / 2 - 21.5, viewW - 1, TILE_H + 43);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x0 + 1, cy - TILE_H / 2 - 21, viewW - 2, TILE_H + 42);
    ctx.clip();
    const centre = W / 2;
    const first = Math.max(0, Math.floor((pos - viewW / 2) / PITCH) - 1);
    const last = Math.min(strip.length - 1, Math.ceil((pos + viewW / 2) / PITCH) + 1);
    for (let i = first; i <= last; i++) {
        const tx = centre + i * PITCH - pos;
        const win = landed && i === WIN_AT;
        const dist = Math.abs(tx - centre) / (viewW / 2);
        let alpha = clamp(1.25 - dist * dist, 0.08, 1);
        if (landed && !win) alpha *= 1 - lk * 0.7;
        const sc = win ? 1 + 0.08 * easeBack(s.t / 0.45) : 1;
        ctx.globalAlpha = a * intro * alpha;
        drawTile(ctx, tx, cy, modById(strip[i]), sc, win ? lk : 0);
    }
    ctx.restore();


    ctx.globalAlpha = a * intro;
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(centre - 1.5, cy - TILE_H / 2 - 30, 3, TILE_H + 60);
    tri(ctx, centre, cy - TILE_H / 2 - 30, 12, 1);
    tri(ctx, centre, cy + TILE_H / 2 + 30, 12, -1);


    if (landed) {
        const m = modById(s.list[s.reel]);
        const tier = TIERS[m.tier] || TIERS.none;
        const k = easeOut(s.t / 0.35);
        ctx.globalAlpha = a * k;
        if (m.key) {
            ctx.fillStyle = tier.colour;
            const tn = tr(tier.name);
            fitW(ctx, tn, 8, W - 120, 400, 17);
            tracked(ctx, tn, W / 2, 668, 8);
        }
        ctx.fillStyle = m.key ? '#f0f0f6' : 'rgba(214,214,224,0.85)';
        const mn = tr(m.name);
        fitW(ctx, mn, 12, W - 120, 200, 70);
        tracked(ctx, mn, W / 2, 742 + (1 - k) * 16, 12);
        ctx.fillStyle = 'rgba(214,214,224,0.78)';
        const mb = tr(m.blurb);
        fitW(ctx, mb, 6, W - 120, 300, 22);
        tracked(ctx, mb, W / 2, 790 + (1 - k) * 16, 6);
    }
}

function drawDouble(ctx, W, H, s, a) {
    const t = s.t;
    const pop = easeBack(t / 0.45);
    ctx.save();
    ctx.globalAlpha = a * clamp(t / 0.15, 0, 1);


    const flareA = ctx.globalAlpha;
    ctx.globalAlpha = flareA * (0.22 + 0.08 * Math.sin(t * 9));
    ctx.fillStyle = gradient(ctx, `spinFlare|${W}`, (c) => {
        const g = c.createRadialGradient(W / 2, 470, 20, W / 2, 470, 620);
        g.addColorStop(0, 'rgba(255,209,102,1)');
        g.addColorStop(1, 'rgba(255,209,102,0)');
        return g;
    });
    ctx.fillRect(0, 150, W, 700);
    ctx.globalAlpha = flareA;
    ctx.translate(W / 2, 480);
    ctx.scale(Math.max(0.01, pop), Math.max(0.01, pop));
    ctx.fillStyle = '#ffd166';
    const ds = tr('DOUBLE SPIN!');
    fitW(ctx, ds, 16, W - 160, 300, 118);
    tracked(ctx, ds, 0, 0, 16, 'center', (i) => ({
        dy: Math.sin(t * 7 + i * 0.6) * 5
    }));
    ctx.restore();

    const k = easeOut((t - 0.35) / 0.4);
    ctx.globalAlpha = a * k;
    ctx.fillStyle = '#f0f0f6';
    const lucky = tr('LUCKY 1-IN-{n} BONUS ROLL', {
        n: Math.round(1 / DOUBLE_SPIN_P)
    });
    fitW(ctx, lucky, 9, W - 120, 300, 28);
    tracked(ctx, lucky, W / 2, 580, 9);
    ctx.fillStyle = 'rgba(214,214,224,0.8)';
    const chance = tr('EVERY MATCH HAS A {pct}% CHANCE TO SPIN TWICE', {
        pct: Math.round(DOUBLE_SPIN_P * 100)
    });
    fitW(ctx, chance, 6, W - 120, 300, 21);
    tracked(ctx, chance, W / 2, 628, 6);
    const second = tr('THIS MATCH GETS A SECOND MODIFIER ON TOP');
    fitW(ctx, second, 6, W - 120, 300, 21);
    tracked(ctx, second, W / 2, 662, 6);
}

function drawSummary(ctx, W, H, s, a) {
    const k = easeOut(s.t / 0.4);
    ctx.globalAlpha = a * k;
    ctx.fillStyle = 'rgba(214,214,224,0.8)';
    const tm = tr('THIS MATCH');
    fitW(ctx, tm, 12, W - 120, 300, 20);
    tracked(ctx, tm, W / 2, 330, 12);
    const mods = s.list.map((key) => modById(key)).filter((m) => m.key);
    if (!mods.length) {
        ctx.fillStyle = '#f0f0f6';
        const nm = tr('NO MODIFIER');
        fitW(ctx, nm, 12, W - 120, 200, 72);
        tracked(ctx, nm, W / 2, 470, 12);
        ctx.fillStyle = 'rgba(214,214,224,0.78)';
        const gl = tr('A CLASSIC MATCH  ·  GOOD LUCK');
        fitW(ctx, gl, 6, W - 120, 300, 22);
        tracked(ctx, gl, W / 2, 520, 6);
        return;
    }
    const n = mods.length;
    const gap = 60;
    const tw = TILE_W * 1.15;
    for (let i = 0; i < n; i++) {
        const x = W / 2 + (i - (n - 1) / 2) * (tw + gap);
        const e = easeBack((s.t - i * 0.12) / 0.45);
        ctx.globalAlpha = a * clamp(e, 0, 1);
        drawTile(ctx, x, 500, mods[i], 1.15 * Math.max(0.01, e), 1);
        ctx.fillStyle = '#f0f0f6';

        const colW = n > 1 ? tw + gap - 12 : W - 120;
        const nmi = tr(mods[i].name);
        fitW(ctx, nmi, 5, colW, 300, 26);
        tracked(ctx, nmi, x, 690, 5);
        ctx.fillStyle = 'rgba(214,214,224,0.78)';
        const bl = tr(mods[i].blurb);
        fitW(ctx, bl, 3, colW, 300, 17);
        tracked(ctx, bl, x, 724, 3);
    }
    if (n > 1) {
        ctx.globalAlpha = a * k;
        ctx.fillStyle = '#ffd166';
        ctx.font = font(200, 60);
        tracked(ctx, '+', W / 2, 520, 0);
        const dsp = tr('DOUBLE SPIN');
        fitW(ctx, dsp, 8, W - 120, 400, 17);
        tracked(ctx, dsp, W / 2, 790, 8);
    }
}

function tri(ctx, x, y, s, dir) {
    ctx.beginPath();
    ctx.moveTo(x - s, y - dir * s);
    ctx.lineTo(x + s, y - dir * s);
    ctx.lineTo(x, y + dir * s * 0.6);
    ctx.closePath();
    ctx.fill();
}

const rgbCache = new Map();

function rgba(hex, al) {
    let rgb = rgbCache.get(hex);
    if (!rgb) {
        const v = parseInt(String(hex).slice(1), 16) || 0;
        rgb = `${(v >> 16) & 255},${(v >> 8) & 255},${v & 255}`;
        rgbCache.set(hex, rgb);
    }
    return `rgba(${rgb},${al})`;
}


export function drawTile(ctx, cx, cy, m, scale = 1, glow = 0) {
    const tier = TIERS[m.tier] || TIERS.none;
    const w = TILE_W,
        h = TILE_H;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    if (glow > 0) {
        ctx.fillStyle = rgba(tier.colour, 0.16 * glow);
        ctx.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28);
    }
    ctx.fillStyle = '#17171f';
    ctx.fillRect(-w / 2, -h / 2, w, h);

    ctx.fillStyle = gradient(ctx, `spinWash|${h}|${tier.colour}|${m.key ? 1 : 0}`, (c) => {
        const g = c.createLinearGradient(0, h / 2, 0, -h / 2);
        g.addColorStop(0, rgba(tier.colour, m.key ? 0.34 : 0.14));
        g.addColorStop(0.55, rgba(tier.colour, 0.04));
        g.addColorStop(1, rgba(tier.colour, 0));
        return g;
    });
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = tier.colour;
    ctx.fillRect(-w / 2, h / 2 - 6, w, 6);
    ctx.strokeStyle = glow > 0 ? rgba(tier.colour, 0.5 + 0.4 * glow) : 'rgba(214,214,224,0.10)';
    ctx.lineWidth = glow > 0 ? 2 : 1;
    ctx.strokeRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1);

    drawModIcon(ctx, m.key, 0, -30, 58, m.key ? '#eeeef4' : 'rgba(214,214,224,0.45)', tier.colour);

    ctx.fillStyle = m.key ? '#eeeef4' : 'rgba(214,214,224,0.6)';
    ctx.font = font(400, 17);
    const name = fitText(ctx, tr(m.name), w - 20, 2);
    tracked(ctx, name, 0, h / 2 - 34, 2);
    ctx.restore();
}



function fitText(ctx, text, maxW, tracking) {
    for (let size = 17; size >= 9; size--) {
        ctx.font = font(400, size);
        let wsum = -tracking;
        for (const ch of glyphs(text)) wsum += charW(ctx, ch) + tracking;
        if (wsum <= maxW) break;
    }
    return text;
}



function fitW(ctx, text, tracking, maxW, weight, size) {
    let px = size;
    for (;;) {
        ctx.font = font(weight, px);
        let wsum = -tracking;
        for (const ch of glyphs(text)) wsum += charW(ctx, ch) + tracking;
        if (wsum <= maxW || px <= Math.max(9, size * 0.4)) return px;
        px = Math.max(9, Math.floor(px * 0.93));
    }
}


export function chip(ctx, cx, cy, m, label, compact) {
    const tier = TIERS[m.tier] || TIERS.none;
    ctx.save();
    ctx.font = font(400, compact ? 14 : 16);
    const text = label ? tr('{label}  ·  {name}', {
        label,
        name: tr(m.name)
    }) : tr(m.name);
    let tw = 0;
    for (const ch of glyphs(text)) tw += ctx.measureText(ch).width + 3;
    const h = compact ? 28 : 34;
    const w = tw + h + 18;
    const x = cx - w / 2;
    ctx.fillStyle = 'rgba(16,16,22,0.88)';
    ctx.fillRect(x, cy - h / 2, w, h);
    ctx.fillStyle = tier.colour;
    ctx.fillRect(x, cy + h / 2 - 3, w, 3);
    drawModIcon(ctx, m.key, x + h / 2 + 2, cy - 1, h * 0.52, '#eeeef4', tier.colour);
    ctx.fillStyle = '#eeeef4';
    tracked(ctx, text, x + h + 4, cy + (compact ? 5 : 6), 3, 'left');
    ctx.restore();
    return w;
}





export function drawModChips(ctx, W, y, game) {
    const m = game.match;
    const rounds = m && m.meta && m.spinRounds ? m.spinRounds : 0;
    const list = activeMods(game.mods, rounds);
    if (!list.length) return;
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.font = font(400, 14);
    const widths = list.map((mm) => {
        let tw = 0;
        for (const ch of tr(mm.name)) tw += ctx.measureText(ch).width + 3;
        return tw + 28 + 18;
    });
    const gap = 10;
    const total = widths.reduce((acc, v) => acc + v, 0) + gap * (list.length - 1);
    let x = W / 2 - total / 2;
    for (let i = 0; i < list.length; i++) {
        chip(ctx, x + widths[i] / 2, y, list[i], '', true);
        x += widths[i] + gap;
    }
    ctx.restore();
}




export function drawModIcon(ctx, key, x, y, size, ink, accent) {
    const u = size / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.5, u * 0.12);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const x2 = () => {
        ctx.save();
        ctx.fillStyle = accent;
        ctx.font = font(700, Math.round(u * 0.62));
        ctx.textAlign = 'center';
        ctx.fillText('×2', u * 0.72, u * 0.92);
        ctx.restore();
    };
    switch (key) {
        case 'doublehp':
            heart(ctx, -u * 0.12, -u * 0.05, u * 0.8);
            ctx.fill();
            x2();
            break;
        case 'doublespeed':
            for (const dx of [-0.45, 0.2]) {
                ctx.beginPath();
                ctx.moveTo((dx - 0.3) * u, -0.6 * u);
                ctx.lineTo((dx + 0.25) * u, 0);
                ctx.lineTo((dx - 0.3) * u, 0.6 * u);
                ctx.stroke();
            }
            break;
        case 'doublecards':
            cardShape(ctx, -u * 0.22, -u * 0.08, u, -0.2, true);
            cardShape(ctx, u * 0.2, u * 0.02, u, 0.14, false);
            break;
        case 'randomcards':
            {
                ctx.save();
                ctx.rotate(-0.18);
                ctx.strokeRect(-u * 0.62, -u * 0.62, u * 1.24, u * 1.24);
                for (const [px, py] of [
                        [-0.3, -0.3],
                        [0.3, -0.3],
                        [0, 0],
                        [-0.3, 0.3],
                        [0.3, 0.3]
                    ]) {
                    ctx.beginPath();
                    ctx.arc(px * u, py * u, u * 0.1, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
                break;
            }
        case 'rounds3':
        case 'rounds7':
        case 'rounds10':
            {
                ctx.beginPath();ctx.arc(0, 0, u * 0.82, 0, Math.PI * 2);ctx.stroke();
                ctx.font = font(300, Math.round(u * (key === 'rounds10' ? 0.85 : 1.05)));
                ctx.textAlign = 'center';
                ctx.fillText(key.slice(6), 0, u * 0.36);
                break;
            }
        case 'noreload':
            ctx.lineWidth = Math.max(2, u * 0.16);
            ctx.beginPath();
            for (let i = 0; i <= 40; i++) {
                const a = (i / 40) * Math.PI * 2;
                const d = 1 + Math.sin(a) * Math.sin(a);
                const px = (u * 0.78 * Math.cos(a)) / d;
                const py = (u * 0.78 * Math.sin(a) * Math.cos(a)) / d;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
            break;
        case 'noblock':
            shield(ctx, u);
            ctx.stroke();
            ctx.strokeStyle = '#e2564a';
            ctx.lineWidth = Math.max(2, u * 0.14);
            ctx.beginPath();
            ctx.moveTo(-u * 0.7, u * 0.7);
            ctx.lineTo(u * 0.7, -u * 0.7);
            ctx.stroke();
            break;
        case 'oneammo':
            ctx.beginPath();
            ctx.moveTo(-u * 0.22, u * 0.75);
            ctx.lineTo(-u * 0.22, -u * 0.25);
            ctx.quadraticCurveTo(0, -u * 0.95, u * 0.22, -u * 0.25);
            ctx.lineTo(u * 0.22, u * 0.75);
            ctx.closePath();
            ctx.fill();
            break;
        case 'instareload':
            ctx.beginPath();
            ctx.moveTo(u * 0.15, -u * 0.85);
            ctx.lineTo(-u * 0.45, u * 0.08);
            ctx.lineTo(-u * 0.02, u * 0.08);
            ctx.lineTo(-u * 0.18, u * 0.85);
            ctx.lineTo(u * 0.45, -u * 0.12);
            ctx.lineTo(u * 0.02, -u * 0.12);
            ctx.closePath();
            ctx.fill();
            break;
        case 'lowgrav':
            ctx.beginPath();
            ctx.arc(0, u * 0.12, u * 0.62, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(-u * 0.2, u * 0.0, u * 0.13, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(u * 0.22, u * 0.36, u * 0.09, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-u * 0.3, -u * 0.72);
            ctx.lineTo(0, -u * 0.98);
            ctx.lineTo(u * 0.3, -u * 0.72);
            ctx.stroke();
            break;
        case 'halfdmg':
            ctx.font = font(700, Math.round(u * 0.9));
            ctx.textAlign = 'center';
            ctx.fillText('½', 0, u * 0.32);
            break;
        case 'luck':
            for (let i = 0; i < 4; i++) {
                ctx.beginPath();
                ctx.arc(Math.cos(i * Math.PI / 2) * u * 0.32, Math.sin(i * Math.PI / 2) * u * 0.32, u * 0.3, 0, Math.PI * 2);
                ctx.fill();
            }
            break;
        default:

            ctx.beginPath();
            ctx.arc(0, 0, u * 0.7, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-u * 0.32, 0);
            ctx.lineTo(u * 0.32, 0);
            ctx.stroke();
    }
    ctx.restore();
}

function heart(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.75);
    ctx.bezierCurveTo(x - s * 1.1, y + s * 0.05, x - s * 0.7, y - s * 0.85, x, y - s * 0.3);
    ctx.bezierCurveTo(x + s * 0.7, y - s * 0.85, x + s * 1.1, y + s * 0.05, x, y + s * 0.75);
    ctx.closePath();
}

function shield(ctx, u) {
    ctx.beginPath();
    ctx.moveTo(0, -u * 0.8);
    ctx.lineTo(u * 0.62, -u * 0.52);
    ctx.quadraticCurveTo(u * 0.6, u * 0.45, 0, u * 0.82);
    ctx.quadraticCurveTo(-u * 0.6, u * 0.45, -u * 0.62, -u * 0.52);
    ctx.closePath();
}

function cardShape(ctx, x, y, u, rot, back) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = back ? 'rgba(23,23,31,1)' : 'rgba(23,23,31,1)';
    ctx.fillRect(-u * 0.36, -u * 0.52, u * 0.72, u * 1.04);
    ctx.strokeRect(-u * 0.36, -u * 0.52, u * 0.72, u * 1.04);
    ctx.restore();
}
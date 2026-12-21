/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */










import {
    getEmote,
    equipped,
    loadoutFor
} from './cosmetics.js';
import {
    drawAvatar
} from '../render/avatar.js';
import {
    clamp
} from '../shared.js';
import {
    keysOf,
    isDefault
} from '../core/bindings.js';
import {
    isTouch
} from './device.js';



const LIVE_STATES = {
    fighting: true,
    spawning: true,
    roundEnd: true,
    tutorial: true
};
const GAP = 0.6;
const POP = 0.2;

function emotesOf(game) {
    return game.emotes || (game.emotes = {});
}

function localSlot(game) {
    const net = game.net;
    return game.online && net && net.playing && net.slot >= 0 ? net.slot : 0;
}


export function playEmote(game, slot, id) {
    const em = getEmote(id);
    if (!em) return false;
    const E = emotesOf(game);
    const cur = E[slot];
    if (cur) {
        const ce = getEmote(cur.id);
        if (ce && cur.t < ce.dur + GAP) return false;
    }
    E[slot] = {
        id,
        t: 0
    };
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx('cardHover', {
            rate: 1.25,
            gain: 0.8
        });
    } catch (e) {}
    return true;
}


export function wireEmotes(net, game) {
    net.on('emote', (d) => {
        const slot = typeof d.s === 'number' ? d.s | 0 : (net.slot === 0 ? 1 : 0);
        if (slot === net.slot || typeof d.id !== 'string') return;
        playEmote(game, slot, d.id);
    });
}


export function updateEmotes(game) {
    const E = emotesOf(game);
    const rdt = (game.time && game.time.realDt) || 0;
    const state = game.state;
    for (const k in E) {
        const e = E[k];
        e.t += rdt;
        const em = getEmote(e.id);
        if (!em || e.t > em.dur + GAP + 0.5) delete E[k];
    }
    if (!LIVE_STATES[state]) {
        if (state === 'menu')
            for (const k in E) delete E[k];
        game._emoteRound = null;
        return;
    }
    if (game.pauseMenu && game.pauseMenu.active) return;




    const typed = (game.input && game.input.typedFrame) || [];
    const codes = (game.input && game.input.codesFrame) || [];
    const mine = keysOf(0, 'emote');
    const byKey = codes.some((c) => c && mine.includes(c.code));
    const byChar = (typed.includes('e') || typed.includes('E')) && (isTouch() || isDefault(0, ['emote']));

    const P = (game.input && game.input.players) || [];
    const mineIn = P[localSlot(game)];
    const byPad = !!(mineIn && mineIn.emotePressed);
    if (byKey || byChar || byPad) {
        const me = localSlot(game);
        const p = (game.players || [])[me];
        const id = equipped().emote;
        if (p && !p.dead && playEmote(game, me, id)) {
            const net = game.net;
            if (game.online && net && net.playing) net.send({
                k: 'emote',
                id
            });
        }
    }

    aiFlourish(game, state);
}

function aiFlourish(game, state) {
    const v = game.versus;
    const net = game.net;
    const m = game.match;
    if (!v || !net || !net.playing || !m) return;
    if (state !== 'roundEnd') {
        game._emoteRound = null;
        return;
    }
    const key = `${m.round | 0}:${m.roundsPlayed | 0}:${(m.points || []).join(',')}`;
    if (game._emoteRound === key) return;
    game._emoteRound = key;
    const w = m.lastKillWinner;
    if (typeof w !== 'number' || w < 0 || w === net.slot || v.real[w] !== false) return;
    const prof = v.profiles[w];
    if (!prof || !prof.cos || !prof.cos.emote) return;

    const h = Math.sin(((v.seed >>> 0) % 100000) * 0.0137 + key.length * 3.1 + (m.points[w] | 0) * 7.7) * 43758.5;
    if (h - Math.floor(h) < 0.3) {
        game._aiEmoteAt = {
            slot: w,
            id: prof.cos.emote,
            delay: 0.45
        };
    }
}


function tickPending(game) {
    const pe = game._aiEmoteAt;
    if (!pe) return;
    pe.delay -= (game.time && game.time.realDt) || 0;
    if (pe.delay <= 0) {
        playEmote(game, pe.slot, pe.id);
        game._aiEmoteAt = null;
    }
}



const easeBack = (x) => {
    x = clamp(x, 0, 1);
    const c = 1.9;
    return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};


export function renderEmotes(game, ctx) {
    tickPending(game);
    const E = game.emotes;
    if (!E) return;
    const state = game.state;
    if (!LIVE_STATES[state]) return;
    const cam = game.camera;
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    for (const k in E) {
        const e = E[k];
        const em = getEmote(e.id);
        const slot = k | 0;
        const p = (game.players || [])[slot];
        if (!em || !p || p.dead || p.hidden) continue;
        if (e.t > em.dur + 0.25) continue;
        const z = cam ? (cam.zoomEff || 1) : 1;
        const sx = cam ? (p.x - cam.x) * z + W / 2 + (cam.shakeX || 0) : p.x;
        const sy = cam ? (p.y - (p.radius || 54) - cam.y) * z + H / 2 + (cam.shakeY || 0) : p.y - 60;
        const inK = easeBack(e.t / POP);
        const outK = clamp((em.dur + 0.25 - e.t) / POP, 0, 1);
        const s = Math.min(inK, 1.2) * outK;
        if (s <= 0.02) continue;
        const bw = 150,
            bh = 172;
        const bx = clamp(sx, bw / 2 + 12, W - bw / 2 - 12);
        const by = clamp(sy - 30 - bh, 12, H - bh - 40);
        ctx.save();
        ctx.translate(bx, by + bh);
        ctx.scale(s, s);
        ctx.translate(-bx, -(by + bh));
        ctx.globalAlpha = outK;
        const colour = p.colour || '#e8e8f0';

        ctx.fillStyle = 'rgba(13,13,19,0.9)';
        ctx.strokeStyle = colour;
        ctx.lineWidth = 2;
        ctx.beginPath();
        const x0 = bx - bw / 2,
            r = 14;
        ctx.moveTo(x0 + r, by);
        ctx.lineTo(x0 + bw - r, by);
        ctx.quadraticCurveTo(x0 + bw, by, x0 + bw, by + r);
        ctx.lineTo(x0 + bw, by + bh - r);
        ctx.quadraticCurveTo(x0 + bw, by + bh, x0 + bw - r, by + bh);
        const tx = clamp(sx, x0 + 24, x0 + bw - 24);
        ctx.lineTo(tx + 11, by + bh);
        ctx.lineTo(tx, by + bh + 16);
        ctx.lineTo(tx - 11, by + bh);
        ctx.lineTo(x0 + r, by + bh);
        ctx.quadraticCurveTo(x0, by + bh, x0, by + bh - r);
        ctx.lineTo(x0, by + r);
        ctx.quadraticCurveTo(x0, by, x0 + r, by);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = outK * 0.7;
        ctx.stroke();
        ctx.globalAlpha = outK;

        ctx.beginPath();
        ctx.rect(x0 + 2, by + 2, bw - 4, bh - 4);
        ctx.clip();
        drawAvatar(ctx, bx, by + bh - 16, 0.42, colour, {
            t: e.t,
            seed: slot * 13 + 5,
            emote: em,
            emoteT: e.t,
            cos: loadoutFor(game, +slot),
        });
        ctx.restore();
    }
}
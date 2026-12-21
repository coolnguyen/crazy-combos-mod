/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























import {
    isTouch
} from './device.js';
import {
    tipSeen,
    markTip
} from './progress.js';
import {
    loadStats
} from './stats.js';
import {
    floorPx,
    drawFloored
} from './uitheme.js';
import {
    track
} from '../analytics.js';
import {
    t,
    N_
} from '../i18n.js';


const FIRST_MATCHES = 3;
const QUIET = 3;
const MOVE_AFTER = 5;
const JUMP_AFTER = 12;
const DUR = 4.5;
const FADE = 0.35;


const TIPS = {

    move: [N_('A / D  WALK LEFT AND RIGHT'), N_('PUSH THE LEFT STICK LEFT AND RIGHT TO MOVE')],
    block: [N_('RMB  OR  SHIFT  TO BLOCK'), N_('TAP BLOCK')],
    jump: [N_('HOLD SPACE TO JUMP'), N_('PUSH THE LEFT STICK UP TO JUMP')],
};
const ORDER = ['move', 'block', 'jump'];
const saveId = (id) => 'ft_' + id;

function safeTouch() {
    try {
        return isTouch();
    } catch (e) {
        return false;
    }
}


function localSlot(game) {
    const net = game && game.net;
    if (!game || !game.online || !net || !net.playing) return -1;
    return typeof net.slot === 'number' && net.slot >= 0 ? net.slot : -1;
}

function playedMatches() {
    try {
        return loadStats().matches | 0;
    } catch (e) {
        return 0;
    }
}

function eligible(game) {
    if (game.tutorial) return false;
    const m = game.match;
    if (!m || m.sandbox) return false;
    return playedMatches() < FIRST_MATCHES;
}

function newState(game) {
    const learned = {};
    for (const id of ORDER) {
        try {
            learned[id] = tipSeen(saveId(id));
        } catch (e) {
            learned[id] = false;
        }
    }
    return {
        on: eligible(game),
        learned,
        state: '',
        rt: 0,
        shown: false,
        moved: false,
        jumped: false,
        hit: false,
        hp: -1,
    };
}

function learn(fs, game, id) {
    if (fs.learned[id]) return;
    fs.learned[id] = true;
    try {
        markTip(saveId(id));
    } catch (e) {}
    const tip = game.firstTip;
    const shown = !!(tip && tip.id === id);
    track('tip_learn', {
        id,
        shown
    });
    if (shown && tip.out == null) tip.out = tip.t;
}





export function updateFirstTips(game) {
    const slot = localSlot(game);
    if (slot < 0) {
        game.firstTips = null;
        game.firstTip = null;
        return;
    }
    const fs = game.firstTips || (game.firstTips = newState(game));
    const m = game.match;
    const state = (m && m.state) || game.state;
    const rdt = (game.time && game.time.realDt) || 0;
    const me = game.players && game.players[slot];
    const inp = game.input && game.input.players && game.input.players[slot];



    if (state !== fs.state) {
        if (state === 'fighting') {
            fs.on = eligible(game);
            fs.rt = 0;
            fs.shown = false;
            fs.moved = false;
            fs.jumped = false;
            fs.hit = false;
            fs.hp = me ? me.hp : -1;
        }
        fs.state = state;
    }
    if (!fs.on) {
        game.firstTip = null;
        return;
    }


    if (inp && state === 'fighting' && me && !me.dead) {
        if (Math.abs(inp.moveX || 0) > 0.3) {
            fs.moved = true;
            learn(fs, game, 'move');
        }
        if (inp.jumpPressed) {
            fs.jumped = true;
            learn(fs, game, 'jump');
        }
        if (inp.blockPressed) learn(fs, game, 'block');
    }

    const tip = game.firstTip;
    if (tip) {
        tip.t += rdt;
        const end = tip.out != null ? tip.out + FADE : tip.dur;
        if (state !== 'fighting' || tip.t >= end) game.firstTip = null;
    }
    if (state !== 'fighting' || !me || me.dead) return;

    fs.rt += rdt;
    if (fs.hp >= 0 && me.hp < fs.hp - 0.5) fs.hit = true;
    fs.hp = me.hp;

    if (fs.shown || game.firstTip || fs.rt < QUIET) return;
    let id = null;
    if (!fs.learned.move && !fs.moved && fs.rt >= MOVE_AFTER) id = 'move';
    else if (!fs.learned.block && fs.hit) id = 'block';
    else if (!fs.learned.jump && !fs.jumped && fs.rt >= JUMP_AFTER) id = 'jump';
    if (!id) return;
    fs.shown = true;
    game.firstTip = {
        id,
        t: 0,
        dur: DUR,
        out: null
    };
    track('tip_show', {
        id,
        matches: playedMatches(),
        rsecs: Math.round(fs.rt)
    });
}





export function renderFirstTip(game, ctx, W, top) {
    const tip = game && game.firstTip;
    if (!tip) return;
    const pair = TIPS[tip.id];
    if (!pair) return;
    const text = t(safeTouch() ? pair[1] : pair[0]);
    const inK = Math.min(1, tip.t / 0.25);
    const outK = tip.out != null ?
        Math.max(0, 1 - (tip.t - tip.out) / FADE) :
        Math.min(1, (tip.dur - tip.t) / 0.6);
    const k = Math.max(0, Math.min(inK, outK));
    if (k <= 0.01) return;
    const px = floorPx(game, 30, 15);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.globalAlpha = k;

    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#e8e8f0';
    drawFloored(ctx, game, text, W / 2, top + px, {
        base: 30,
        min: 15,
        weight: 400,
        track: 6,
        maxW: W - 200,
        lines: 4
    });
    ctx.restore();
}

export {
    TIPS as _TIPS
};
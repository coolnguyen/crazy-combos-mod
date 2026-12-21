/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
































import {
    clamp
} from '../shared.js';




export const COMBO_TIMEOUT = 4;



export const COMBO_BREAK_MIN = 3;



const STEP_LOCK = 0.085;

export function createCombo(game) {
    const c = {
        streak: [0, 0],
        since: [0, 0],

        pending: 0,
        pendingX: 0,
        pendingY: 0,
        pendingP: null,
        stepLock: 0,
    };
    if (game) game.combo = c;
    return c;
}


export function comboOf(game, p) {
    const c = game && game.combo;
    if (!c || !p) return 0;
    return c.streak[p.index | 0] || 0;
}






export function noteComboHit(game, attacker, damage, x, y) {
    const c = game && game.combo;
    if (!c || !attacker || !(damage > 0)) return 0;
    const i = attacker.index | 0;
    const n = (c.streak[i] || 0) + 1;
    c.streak[i] = n;
    c.since[i] = 0;
    if (n > c.pending) {
        c.pending = n;
        c.pendingX = x;
        c.pendingY = y;
        c.pendingP = attacker;
    }
    return n;
}






export function breakCombo(game, p) {
    const c = game && game.combo;
    if (!c || !p) return;
    const i = p.index | 0;
    const n = c.streak[i] || 0;
    c.streak[i] = 0;
    c.since[i] = 0;


    if (c.pendingP === p) {
        c.pending = 0;
        c.pendingP = null;
    }
    if (n >= COMBO_BREAK_MIN && game.events) {
        game.events.emit('comboBreak', {
            player: p,
            streak: n,
            x: p.x,
            y: p.y
        });
    }
}


export function resetCombos(game) {
    const c = game && game.combo;
    if (!c) return;
    for (let i = 0; i < c.streak.length; i++) {
        c.streak[i] = 0;
        c.since[i] = 0;
    }
    c.pending = 0;
    c.pendingP = null;
}


export function updateCombo(game) {
    const c = game && game.combo;
    if (!c) return;
    const time = game.time;
    const dt = clamp((time && time.dt) || 0, 0, 1 / 20);
    const rdt = clamp((time && time.realDt) || 0, 0, 1 / 20);

    if (c.stepLock > 0) c.stepLock -= rdt;

    const fighting = game.state === 'fighting' || game.state === 'tutorial';
    const players = game.players || [];
    for (let i = 0; i < players.length; i++) {
        if (!c.streak[i]) {
            c.since[i] = 0;
            continue;
        }
        const p = players[i];



        if (!fighting || !p || p.dead || p.hidden) {
            c.streak[i] = 0;
            c.since[i] = 0;
            continue;
        }
        c.since[i] += dt;
        if (c.since[i] >= COMBO_TIMEOUT) {
            c.streak[i] = 0;
            c.since[i] = 0;
        }
    }

    if (c.pending > 0 && c.stepLock <= 0) {
        if (game.events) {
            game.events.emit('comboStep', {
                player: c.pendingP,
                streak: c.pending,
                x: c.pendingX,
                y: c.pendingY,
            });
        }
        c.pending = 0;
        c.pendingP = null;
        c.stepLock = STEP_LOCK;
    }
}
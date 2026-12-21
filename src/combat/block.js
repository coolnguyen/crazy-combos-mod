/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





import {
    BASE_BLOCK_COOLDOWN
} from './rounds.js';
import {
    kineticBlock,
    panicCheck
} from './gadgets.js';

export const BLOCK_WINDOW = 0.3;

export function updateBlock(p, game) {
    const b = p.block;
    const dt = game.time.dt;

    if (b.active === undefined) {
        b.active = false;
        b.cooldownT = 0;
        b.sinceBlock = 999;
        b.activeT = 0;
        b.raiseNext = false;
    }

    b.sinceBlock += dt;
    b.cooldownT = Math.max(0, b.cooldownT - dt);

    if (b.raiseNext) {
        b.raiseNext = false;
        b.active = true;
        b.activeT = BLOCK_WINDOW;
        b.sinceBlock = 0;
        game.events.emit('block', {
            player: p
        });
    } else if (b.active) {
        b.activeT -= dt;
        if (b.activeT <= 0) {
            b.active = false;
            b.activeT = 0;
            b.cooldownT = p.stats ? p.stats.blockCooldown : BASE_BLOCK_COOLDOWN;
        }
    }

    if (p.dead || p.hidden) {
        if (p.dead) b.active = false;
        b.raiseNext = false;
        return;
    }

    panicCheck(p, game);

    const inp = game.input.players[p.index];
    const stunned = p.stunT > 0 || p.freezeT > 0;
    if (game.mods && game.mods.noblock) return;
    if (inp && inp.blockPressed && !stunned && !b.active && !b.raiseNext && b.cooldownT <= 0) {
        b.raiseNext = true;
    }
}








function autoRaise(p, game) {
    const s = p.stats;
    if (!s || !s.autoBlock) return false;
    const b = p.block;
    if (b.cooldownT > 0 || b.raiseNext) return false;
    if (p.stunT > 0 || p.freezeT > 0) return false;
    if (game.mods && game.mods.noblock) return false;
    b.active = true;
    b.activeT = BLOCK_WINDOW;
    b.sinceBlock = 0;
    game.events.emit('block', {
        player: p
    });
    return true;
}



export function tryParry(p, bullet, game) {
    if (p.dead || !p.block) return false;
    if (!p.block.active && !autoRaise(p, game)) return false;
    p.block.activeT = BLOCK_WINDOW;
    game.events.emit('parry', {
        player: p,
        bullet
    });
    kineticBlock(p, game);
    return true;
}
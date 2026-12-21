/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




import {
    dealDamage,
    checkDeath,
    applySlow,
    applyStun,
    addDot,
    attachDazzle,
    attachThruster,
    updateStatus,
} from './status.js';
import {
    impulseToPx,
    pushPlayer,
    isBlocking,
    targetable
} from './rounds.js';
import {
    noteComboHit
} from './combo.js';
import {
    godDamageMultiplier
} from '../game/godstate.js';

export {
    absorb,
    heal,
    tryRevive,
    killSelf,
    dealDamage,
    checkDeath,
    applySlow,
    applyStun,
    addDot,
    attachDazzle,
    attachThruster,
    statusMoveMul,
    statusJumpMul,
    effectiveSlow,
    updateStatus,
    resolveDeath,
}
from './status.js';

const FLOAT_KB = 800;

export const WALL_SPLAT_TAG = 1;




export const OVERTIME_DAMAGE = 2;

export function roomDamageScale(game) {
    return game && game.mods && game.mods.halfdmg ? 0.5 : 1;
}











export function applyHit(game, target, hit) {
    if (!targetable(target)) return;



    if (target.invulnT > 0) return;
    if (isBlocking(target)) {
        if (game.events) game.events.emit('blocked', {
            target,
            attacker: hit.attacker || null,
            x: hit.x,
            y: hit.y
        });
        return;
    }
    const attacker = hit.attacker || null;
    const dirX = +hit.dirX || 0,
        dirY = +hit.dirY || 0;




    const kbTaken = target.stats && target.stats.knockbackTaken >= 0 ?
        target.stats.knockbackTaken : 1;
    let kb = 0;
    if (hit.force > 0 && kbTaken > 0) {
        const want = impulseToPx(hit.force, target.mass) * kbTaken;
        kb = pushPlayer(target, dirX * want, dirY * want);
        if (dirY < -0.5 && kb > FLOAT_KB) target.sinceGrounded = -0.25;



        const as = attacker && attacker !== target ? attacker.stats : null;
        if (as && as.wallSplat > 0) {
            target.knockBy = attacker;
            target.knockT = WALL_SPLAT_TAG;
        }
    }
    if (hit.slow > 0) applySlow(target, hit.slow, false);
    if (hit.slowFast > 0) applySlow(target, hit.slowFast, true);
    if (hit.stun > 0) applyStun(target, hit.stun);
    const dots = hit.dots;
    if (dots && dots.length) {
        for (let i = 0; i < dots.length; i++) {
            const d = dots[i];
            if (d) addDot(target, attacker, +d[0] || 0, +d[1] || 0, +d[2] || 0, false);
        }
    }
    if (hit.dazzle > 0) attachDazzle(target, hit.dazzle);
    if (hit.thrust > 0 && kbTaken > 0) attachThruster(target, hit.thrust * kbTaken, dirX, dirY);

    const dmg = (hit.damage > 0 ? hit.damage : 0) * godDamageMultiplier(game, attacker);




    const combo = noteComboHit(game, attacker, dmg, hit.x, hit.y);
    if (dmg > 0) dealDamage(game, target, attacker, dmg, {
        nonLethal: !!hit.nonLethal,
        deferDeath: true
    });

    game.events.emit('hit', {
        target,
        attacker,
        damage: dmg,
        combo,
        x: hit.x,
        y: hit.y,
        dirX,
        dirY,
        kind: hit.kind || 'bullet',
        parried: false,
    });

    checkDeath(game, target, attacker, 'bullet', dmg, kb, dirX, dirY);
}




export function hitPayload(targetIndex, h) {
    const d = {
        k: 'hit',
        target: targetIndex,
        damage: h.damage || 0,
        dirX: h.dirX || 0,
        dirY: h.dirY || 0,
        x: h.x || 0,
        y: h.y || 0,
    };
    if (h.force > 0) d.f = h.force;
    if (h.slow > 0) d.sl = h.slow;
    if (h.slowFast > 0) d.sf = h.slowFast;
    if (h.stun > 0) d.st = h.stun;
    if (h.dots && h.dots.length) d.dots = h.dots.map((e) => [e[0], e[1], e[2]]);
    if (h.dazzle > 0) d.dz = h.dazzle;
    if (h.thrust > 0) d.th = h.thrust;
    if (h.nonLethal) d.nl = 1;
    if (h.kind && h.kind !== 'bullet') d.kd = h.kind;


    if (h.vs) d.vs = 1;
    return d;
}


export function hitFromPayload(d, attacker) {
    return {
        attacker: attacker || null,
        damage: +d.damage || 0,
        dirX: +d.dirX || 0,
        dirY: +d.dirY || 0,
        x: +d.x || 0,
        y: +d.y || 0,
        force: +d.f || 0,
        slow: +d.sl || 0,
        slowFast: +d.sf || 0,
        stun: +d.st || 0,
        dots: Array.isArray(d.dots) ? d.dots : null,
        dazzle: +d.dz || 0,
        thrust: +d.th || 0,
        nonLethal: !!d.nl,
        kind: typeof d.kd === 'string' ? d.kd : 'bullet',
    };
}


export function updateDamage(game) {
    updateStatus(game);
}



export function edgeDamage(game, p, amount) {
    if (p.dead || p.hidden) return;
    amount *= roomDamageScale(game);
    dealDamage(game, p, null, amount, {
        cause: amount >= 30 ? 'edge' : 'splat'
    });
}
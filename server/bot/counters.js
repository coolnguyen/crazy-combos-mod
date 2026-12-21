/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















import {
    U
} from '../../src/combat/rounds.js';
import {
    STAB_REACH
} from '../../src/combat/gun.js';
import {
    reach,
    eyeLine
} from './shot.js';
import {
    buildProfile
} from './combat.js';

const num = (v, d) => (typeof v === 'number' && v === v ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);


export const CHILL_RANGE_U = 4.5;
export const STEAL_RANGE_U = 4;
export const RING_REACH_U = 9 * 0.74;
export const HOMING_CONE_DEG = 70;
const BASE_BODY_SCALE = 1.244;


export function flightSpeed(s) {
    return num(s && s.speedMul, 1) * num(s && s.simSpeed, 1);
}


export function isSpam(s) {
    if (!s) return false;
    const pellets = Math.max(1, num(s.pellets, 1));
    const bursts = Math.max(1, num(s.bursts, 1) | 0);
    const perSec = (pellets * bursts) / Math.max(0.05, num(s.shotCooldown, 0.3));
    return pellets >= 3 || bursts >= 3 || num(s.spread, 0) >= 0.3 ||
        (num(s.ammo, 3) >= 6 && perSec >= 6);
}

export function counterPlan(foe, me) {
    const dials = {};
    const flags = {};
    const tags = [];
    if (!foe) return {
        dials,
        flags,
        tags
    };
    const mul = (k, v) => {
        dials[k] = (dials[k] === undefined ? 1 : dials[k]) * v;
    };
    const add = (k, v) => {
        dials[k] = (dials[k] || 0) + v;
    };
    const myClose = me ? buildProfile(me).rangeMul < 0.8 : false;


    if (num(foe.drill, 0) > 0) {


        flags.noCover = true;
        mul('holdMul', 0);
        mul('stillMul', 0);
        mul('coverMul', 0.25);
        mul('hideMul', 0.2);
        mul('rangeMul', 0.6);
        add('aggressionAdd', 0.18);
        mul('punishMul', 1.5);
        tags.push('drill: no cover, rush');
    }
    if (num(foe.sneaky, 0) > 0) {
        mul('coverMul', 0.5);
        mul('stillMul', 0.4);
        mul('holdMul', 0.6);
        tags.push('sneaky: cover leaks, keep moving');
    }
    if (num(foe.homing, 0) > 0) {

        flags.homing = true;
        mul('coverMul', 1.6);
        mul('exposureMul', 1.4);
        mul('stillMul', 0.6);
        tags.push('homing: break line of sight on incoming rounds');
    }
    if (num(foe.remote, 0) > 0) {

        flags.remote = true;
        mul('stillMul', 0);
        mul('hopMul', 1.8);
        mul('strafeMul', 0.6);
        mul('holdMul', 0.5);
        tags.push('remote: juke late, never stand still');
    }
    if (num(foe.bounces, 0) >= 2 || num(foe.targetBounce, 0) > 0) {
        mul('coverMul', 0.6);
        mul('holdMul', 0.6);
        mul('exposureMul', 0.7);
        mul('stillMul', 0.6);
        tags.push('ricochet: stay out of pockets');
    }


    const fast = flightSpeed(foe) >= 1.5;
    const heavy = num(foe.damage, 55) * Math.max(1, num(foe.pellets, 1)) >= 100 && Math.max(1, num(foe.pellets, 1)) < 3;





    if (fast) flags.fast = true;
    if (heavy) {
        flags.heavy = true;
        mul('coverMul', 1.4);
        mul('exposureMul', 1.4);
        add('fireMinPAdd', 0.04);
        if (num(foe.shotCooldown, 0.3) >= 0.45) flags.baitBlock = true;
        tags.push('heavy shots: don\'t trade in the open');
    }
    if (num(foe.sizeAdd, 0) >= 0.5) {
        mul('lineDodgeMul', 1.3);
        mul('coverMul', 1.2);
        tags.push('big rounds: dodge early');
    }


    if (isSpam(foe)) {
        flags.spam = true;
        if (myClose) {


            mul('hopMul', 1.5);
            add('aggressionAdd', 0.1);
            tags.push('spam vs our close build: get in hopping');
        } else {
            mul('rangeMul', 1.5);
            mul('heightMul', 1.3);
            mul('punishMul', 0.5);
            tags.push('spam: keep distance');
        }
    }
    if (num(foe.lifetime, 15) <= 0.5) {
        flags.shortReach = reach(foe);
        tags.push(`short-lived rounds: stay past ${Math.round(flags.shortReach)}px`);
    }
    if (num(foe.grow, 0) > 0) {

        mul('rangeMul', 0.65);
        add('aggressionAdd', 0.08);
        tags.push('grow: fight close');
    }


    if (num(foe.explosive, 0) > 0 || num(foe.timedDetonation, 0) > 0) {

        flags.explosive = true;
        mul('coverMul', 0.7);
        mul('holdMul', 0.7);
        tags.push('explosive: don\'t hug walls');
    }
    if (num(foe.toxicCloud, 0) > 0) {
        flags.clouds = true;
        mul('holdMul', 0.5);
        tags.push('toxic clouds: step out of them');
    }


    if (num(foe.bayonet, 0) > 0 && !(num(me && me.bayonet, 0) > 0)) {
        flags.stab = true;
        tags.push('bayonet: keep out of stabbing range');
    }
    if (num(foe.chilling, 0) > 0) {
        flags.auraU = Math.max(flags.auraU || 0, CHILL_RANGE_U);
        tags.push('chilling presence: stay outside the aura');
    }
    if (num(foe.lifeStealer, 0) > 0) {
        flags.auraU = Math.max(flags.auraU || 0, STEAL_RANGE_U);
        tags.push('life stealer: stay outside the tether');
    }
    if (num(foe.radiance, 0) > 0) {


        flags.radiance = true;
        mul('punishMul', 0);
        tags.push('radiance: hide during their reload, never rush it');
    }
    if (num(foe.thruster, 0) > 0) {
        flags.thruster = true;
        tags.push('thruster: keep away from the map edges');
    }
    if (num(foe.dazzle, 0) > 0) {
        mul('lineDodgeMul', 1.3);
        mul('rangeMul', 1.15);
        tags.push('dazzle: don\'t get stunned up close');
    }
    if (num(foe.slow, 0) > 0) {
        mul('lineDodgeMul', 1.2);
        tags.push('slowing rounds: dodge first');
    }
    if (num(foe.poison, 0) > 0 || num(foe.parasite, 0) > 0) {
        mul('coverMul', 1.2);
        mul('hideMul', 1.3);
        tags.push('damage over time: avoid chip hits');
    }
    if (num(foe.demonic, 0) > 0 || num(foe.hpCostPerShot, 0) > 0) {

        mul('stillMul', 0.3);
        mul('hopMul', 1.6);
        mul('rangeMul', 1.2);
        add('fireMinPAdd', 0.04);
        tags.push('demonic pact: bait shots, dodge');
    }
    if (num(foe.lifesteal, 0) > 0) {
        mul('coverMul', 1.3);
        mul('punishMul', 1.4);
        tags.push('lifesteal: no even trades');
    }
    if (num(foe.chase, 0) > 0) {

        if (dials.rangeMul > 1.1) dials.rangeMul = 1.1;
        add('aggressionAdd', 0.08);
        tags.push('chase: kiting fails, stand and fight');
    }


    if (num(foe.reloadTime, 2) >= 3) {
        mul('punishMul', 2);
        tags.push('slow reload: punish it');
    }
    if (num(foe.maxHp, 100) <= 70) {
        add('aggressionAdd', 0.15);
        mul('rangeMul', 0.85);
        tags.push('fragile: press');
    }
    if (num(foe.pristine, 0) > 0) {

        add('fireMinPAdd', -0.05);
        add('aggressionAdd', 0.1);
        tags.push('pristine: chip them early');
    }
    if (num(foe.maxHp, 100) >= 180 || num(foe.brawler, 0) > 0) {
        mul('coverMul', 1.2);
        tags.push('tanky: long fight, stay covered');
    }

    if (dials.rangeMul !== undefined) dials.rangeMul = clamp(dials.rangeMul, 0.4, 1.8);
    return {
        dials,
        flags,
        tags
    };
}


export function mergeDials(base, plan) {
    const out = { ...base
    };
    if (!plan) return out;
    for (const [k, v] of Object.entries(plan.dials)) {
        if (/Add$/.test(k)) out[k] = (out[k] || 0) + v;
        else if (out[k] !== undefined && typeof out[k] === 'number') out[k] *= v;
    }
    if (plan.flags.baitBlock) out.baitBlock = true;
    if (out.rangeMul !== undefined) out.rangeMul = clamp(out.rangeMul, 0.35, 2.2);
    return out;
}






export function minFoeDist(plan, foe, me) {
    if (!plan || !foe) return 0;
    const f = plan.flags;
    const myR = (me && me.radius) || 54;
    let d = 0;
    if (f.auraU) d = Math.max(d, f.auraU * (foe.bodyScale || BASE_BODY_SCALE) * U + myR + 60);
    if (f.shortReach) d = Math.max(d, f.shortReach + myR + 110);
    if (f.stab) d = Math.max(d, STAB_REACH + ((foe && foe.radius) || 54) + myR + 90);
    if (f.radiance && foe.gun && foe.gun.reloading) {
        const sc = 1 + 0.7 * (num(foe.stats && foe.stats.radiance, 1) - 1);
        d = Math.max(d, RING_REACH_U * U * sc + myR + 40);
    }
    return d;
}






export function homingThreat(game, me, isFoe, maxD = 1100) {
    const cosCone = Math.cos(HOMING_CONE_DEG * Math.PI / 180);
    let best = null;
    for (const b of game.bullets || []) {
        if (!b || b.dead || !(b.homing > 0) || !b.owner || !isFoe(b.owner)) continue;
        const dx = me.x - b.x,
            dy = me.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d > maxD || (best && d >= best.d)) continue;
        const sp = Math.hypot(b.vx, b.vy);
        if (sp < 1 || d < 1) continue;
        if ((b.vx * dx + b.vy * dy) / (sp * d) < cosCone) continue;
        if (!eyeLine(game.map, b.x, b.y, me.x, me.y)) continue;
        best = {
            b,
            d
        };
    }
    return best;
}






export function hideFrom(map, me, sx, sy, walkable) {
    for (const off of [140, 260, 400]) {
        for (const sgn of [1, -1]) {
            const x = me.x + sgn * off;
            if (!walkable(x)) continue;
            if (!eyeLine(map, sx, sy, x, me.y)) return x;
        }
    }
    return null;
}


export function cloudAt(game, me, isFoe, pad = 30) {
    const P = game.proj;
    if (!P || !P.clouds) return null;
    for (const c of P.clouds) {
        if (!c.active || !c.owner || !isFoe(c.owner)) continue;
        if (Math.hypot(me.x - c.x, me.y - c.y) < c.r + me.radius + pad) return c;
    }
    return null;
}
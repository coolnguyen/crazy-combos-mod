/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */










import {
    mulberry32
} from '../../src/shared.js';
import {
    traceShot,
    reach,
    splashRadius
} from './shot.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;







export function rollCombatStyle(seed, baseSkill) {
    const r = mulberry32(((((seed == null ? 0x1234 : seed) >>> 0) ^ 0x6c8e9cf5) >>> 0) || 0x85ebca6b);
    r();
    const q = clamp((baseSkill - 0.15) / 0.75, 0, 1);
    const spread = (w) => (r() * 2 - 1) * w;
    return {
        q,


        fireMinP: clamp(0.16 + 0.2 * q + spread(0.06), 0.08, 0.45),

        maxFireDist: clamp(1050 + spread(250) + 200 * q, 800, 1600),

        settle: clamp(1.2 - 0.5 * q + spread(0.2), 0.4, 1.4),

        aimSlew: clamp(8 + 12 * q + spread(2), 6, 24),

        reloadPunish: clamp(0.15 + 0.45 * q + spread(0.1), 0.05, 0.75),
        blockAware: clamp(0.2 + 0.7 * q + spread(0.1), 0, 1),

        hpSlope: clamp(0.3 + 0.6 * r() + 0.2 * q, 0.2, 1.1),

        reloadHide: clamp(0.1 + 0.6 * q + spread(0.1), 0.05, 0.8),


        spotTemp: clamp(0.9 - 0.8 * q + spread(0.08), 0.06, 1),
        spotEvery: 4 + 4 * r(),

        w: {
            line: 1,
            cover: 0.25 + 0.4 * r(),
            height: 0.1 + 0.35 * r(),
            range: 0.3 + 0.5 * r(),
            travel: 0.5 + 0.5 * r(),
            exposure: 0.3 + 0.5 * r(),
        },
    };
}



const QS = [-1.5, -0.6, 0, 0.6, 1.5];
const QW = [0.13, 0.22, 0.3, 0.22, 0.13];







export function hitChance(map, x, y, radius, angle, s, tx, ty, tR, sigma, nb, samples = 5) {
    let p = 0,
        wsum = 0;
    for (let i = 0; i < 5; i++) {
        if (samples === 3 && (i === 0 || i === 4)) continue;
        const a = angle + QS[i] * sigma;
        if (traceShot(map, x, y, radius, Math.cos(a), Math.sin(a), s, tx, ty, tR, nb) >= 0) p += QW[i];
        wsum += QW[i];
    }
    return p / wsum;
}







export function buildProfile(s) {
    if (!s) return {
        rangeMul: 1,
        minRange: 0,
        tags: []
    };
    let m = 1;
    const tags = [];

    if (s.pellets > 1) {
        m *= 0.65;
        tags.push(`${s.pellets} pellets`);
    }
    if ((s.lifetime || 15) <= 0.5) {
        m *= 0.55;
        tags.push('very short range');
    }
    if (s.spread >= 0.3) {
        m *= 0.8;
        tags.push('wide spread');
    }
    if ((s.bursts | 0) > 1) tags.push(`${s.bursts}-shot bursts`);
    if (s.bounces > 0) tags.push(`${s.bounces} bounce${s.bounces > 1 ? 's' : ''}${s.edgeBounce ? ' (map edges too)' : ''}`);
    if (s.drill > 0) tags.push('drills through walls');
    if (s.sneaky > 0) tags.push('curves around walls');
    if (s.homing > 0) tags.push('homing');
    if (s.remote > 0) tags.push('remote-steered bullets');
    if (s.targetBounce > 0) tags.push('bounces retarget');
    if (s.explosive > 0) tags.push('explosive');
    if (s.timedDetonation > 0) tags.push('timed bombs');
    if (s.toxicCloud > 0) tags.push('poison clouds');
    if (s.demonic > 0) tags.push('demonic pact (hp per shot)');
    if (s.poison > 0 || s.parasite > 0) tags.push('damage over time');
    if (s.grow > 0) {
        m *= 1.2;
        tags.push('grows with distance');
    }
    if (s.chilling > 0 || s.radiance > 0 || s.lifeStealer > 0) {
        m *= 0.6;
        tags.push('close-range aura');
    }
    if (s.lifesteal > 0) tags.push('lifesteal');
    if (s.slow > 0) tags.push('slows');
    if (s.dazzle > 0) tags.push('stuns');
    if (s.thruster > 0) tags.push('huge knockback');
    if (s.respawnCharges > 0) tags.push('revive');
    if (s.pellets <= 1 && (s.speedMul || 1) >= 2 && s.damage >= 80) {
        m *= 1.2;
        tags.push('fast heavy shots');
    }
    const r = reach(s);
    if (r < 800) {
        m *= 0.75;
        tags.push('short arc');
    }
    if (s.ammo >= 6) tags.push('big mag');
    if (s.maxHp >= 150 || s.brawler > 0 || s.pristine > 0) tags.push('tanky');

    const minRange = splashRadius(s) * 1.2;
    return {
        rangeMul: clamp(m, 0.45, 1.3),
        minRange,
        tags
    };
}





export function pressure(me, foe, style, punishing) {
    if (punishing) return 1;
    const mine = me.hp / Math.max(1, me.maxHp || 100);
    const theirs = foe.hp / Math.max(1, foe.maxHp || 100);
    return clamp((mine - theirs) * style.hpSlope * 1.6, -1, 1);
}

export {
    clamp,
    lerp
};


export function reactionDelay(rng, median, sigma = 0.35) {
    let u = 0;
    while (u <= 1e-12) u = rng();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
    return clamp(median * Math.exp(z * sigma), 0.12, 1.8);
}
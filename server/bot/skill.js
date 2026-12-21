/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






import {
    clamp,
    lerp,
    mulberry32
} from '../../src/shared.js';
import {
    rollCombatStyle
} from './combat.js';











const BASE_MEAN = 0.5;
const BASE_SIGMA = 0.15;



const BASE_MIN = 0.05;
const ROLL_MIN = 0.15;
const BASE_MAX = 0.9;

export function sampleBaseSkill(seed) {
    const r = typeof seed === 'number' ?
        mulberry32((((seed >>> 0) ^ 0x51ed270b) >>> 0) || 0x9e3779b9) :
        Math.random;
    let u = 0;
    while (u <= 1e-12) u = r();
    const v = r();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return clamp(BASE_MEAN + z * BASE_SIGMA, ROLL_MIN, BASE_MAX);
}












const ARCHETYPES = {


    rusher: {
        preferredRange: 300,
        aggression: 0.22,
        blockBias: 0.35,
        mobility: 0.10,
        lowHpPush: 0.9,
        coverBias: 0.15,
        routeStyle: -0.06,
        techLove: 0.15
    },

    duelist: {
        preferredRange: 520,
        aggression: 0.00,
        blockBias: 0.50,
        mobility: 0.00,
        lowHpPush: 0.0,
        coverBias: 0.50,
        routeStyle: 0.00,
        techLove: 0.00
    },


    zoner: {
        preferredRange: 800,
        aggression: -0.20,
        blockBias: 0.68,
        mobility: -0.05,
        lowHpPush: -0.9,
        coverBias: 0.85,
        routeStyle: 0.07,
        techLove: -0.10
    },
};
export const ARCHETYPE_NAMES = Object.keys(ARCHETYPES);


export function sampleArchetype(seed) {
    if (typeof seed !== 'number') return 'duelist';
    const r = mulberry32(((((seed >>> 0) ^ 0x2545f491) >>> 0)) || 0x27d4eb2f);
    r();
    const u = r();
    return u < 0.34 ? 'rusher' : u < 0.68 ? 'duelist' : 'zoner';
}







export function createSkill(log = () => {}, seed = null, baseSkillOverride = null, archetypeOverride = null) {
    const baseSkill = typeof baseSkillOverride === 'number' ?
        clamp(baseSkillOverride, BASE_MIN, BASE_MAX) :
        sampleBaseSkill(seed);
    const archetype = ARCHETYPES[archetypeOverride] ? archetypeOverride : sampleArchetype(seed);
    const traits = ARCHETYPES[archetype];

    const roll = (baseSkill - 0.5) * 2;

    const rollTighten = clamp(roll, 0, 1);








    const dn = roll < 0 ? roll * 2 : roll;

    const params = {
        aimJitterDeg: clamp(6 - dn * 4.0, 1.8, 13),
        reactionMs: clamp(260 - dn * 110, 150, 500),
        blockSkill: clamp(0.45 + dn * 0.28, 0.08, 0.88),


        mobility: clamp(0.55 + dn * 0.28 + traits.mobility, 0.25, 0.98),
        aggression: clamp(0.55 + dn * 0.22 + traits.aggression, 0.22, 0.93),
        preferredRange: traits.preferredRange,
        blockBias: traits.blockBias,
    };




    const anchor = { ...params
    };





    const BAND_SCALE = 0.5;
    const BAND = {
        aimJitterDeg: 3.4 * BAND_SCALE,
        reactionMs: 105 * BAND_SCALE,
        blockSkill: 0.22 * BAND_SCALE,
        mobility: 0.2 * BAND_SCALE,
        aggression: 0.16 * BAND_SCALE,
    };
    const SPRING = 0.2;



    const HARD = {
        aimJitterDeg: [1.5, 14],
        reactionMs: [140, 520],
        blockSkill: [0.08, 0.92],
        mobility: [0.25, 1.0],
        aggression: [0.2, 0.95],
        preferredRange: [280, 900],
        blockBias: [0.15, 0.85],
    };


    let volleysHeard = 0;
    let hitsTaken = 0;
    let accEma = 0.22;
    let speedEma = 250;
    let speedVarEma = 90;


    function humanCeiling() {
        const acc = clamp((accEma - 0.12) / 0.45, 0, 1);
        const mob = clamp((speedVarEma - 60) / 240, 0, 1);
        return clamp(acc * 0.75 + mob * 0.25, 0, 1);
    }

    function lo(key, easyLo) {




        return lerp(easyLo, HARD[key][0], Math.max(humanCeiling(), rollTighten));
    }

    function hi(key, easyHi) {
        return lerp(easyHi, HARD[key][1], Math.max(humanCeiling(), rollTighten));
    }

    function settle(key, nudged, floor, ceil) {
        const v = lerp(nudged, anchor[key], SPRING);
        const b = BAND[key];
        return clamp(clamp(v, anchor[key] - b, anchor[key] + b), floor, ceil);
    }


    let lastScore2 = [0, 0];

    const skill = {
        params,

        baseSkill,

        archetype,

        traits,

        anchor,

        combat: rollCombatStyle(seed, baseSkill),

        noteVolleyHeard() {
            volleysHeard++;
        },
        noteHitTaken() {
            hitsTaken++;
        },

        sampleHumanSpeed(v) {
            const dev = Math.abs(v - speedEma);
            speedEma = lerp(speedEma, v, 0.05);
            speedVarEma = lerp(speedVarEma, dev, 0.03);
        },


        _foldAccuracy() {
            if (volleysHeard >= 4) {
                const acc = clamp(hitsTaken / volleysHeard, 0, 1);
                accEma = lerp(accEma, acc, 0.25);
            }
            volleysHeard = 0;
            hitsTaken = 0;
        },





        onFlow(f) {
            if (!f || !Array.isArray(f.points) || !Array.isArray(f.half)) return;
            const s2 = [
                (f.points[0] | 0) * 2 + (f.half[0] | 0),
                (f.points[1] | 0) * 2 + (f.half[1] | 0),
            ];

            if (s2[0] + s2[1] < lastScore2[0] + lastScore2[1]) lastScore2 = [0, 0];
            let scorer = -1;
            if (s2[0] > lastScore2[0]) scorer = 0;
            else if (s2[1] > lastScore2[1]) scorer = 1;
            if (scorer === -1) {
                lastScore2 = s2;
                return;
            }
            lastScore2 = s2;
            skill._foldAccuracy();


            const lead = s2[1] - s2[0];

            const dir = scorer === 1 ? 1 : -1;
            const gap = clamp(Math.abs(lead) / 3, 0.5, 1.6);
            const k = dir * gap;




            params.aimJitterDeg = settle('aimJitterDeg', params.aimJitterDeg + 1.15 * k, lo('aimJitterDeg', 3.2), HARD.aimJitterDeg[1]);
            params.reactionMs = settle('reactionMs', params.reactionMs + 38 * k, lo('reactionMs', 210), HARD.reactionMs[1]);
            params.blockSkill = settle('blockSkill', params.blockSkill - 0.07 * k, HARD.blockSkill[0], hi('blockSkill', 0.62));
            params.mobility = settle('mobility', params.mobility - 0.055 * k, HARD.mobility[0], hi('mobility', 0.78));
            params.aggression = settle('aggression', params.aggression - 0.04 * k, HARD.aggression[0], HARD.aggression[1]);

            log(
                `skill: ${scorer === 1 ? 'bot' : 'human'} scored (lead ${lead}) → ` +
                `jitter=${params.aimJitterDeg.toFixed(1)}° react=${params.reactionMs | 0}ms ` +
                `block=${params.blockSkill.toFixed(2)} mob=${params.mobility.toFixed(2)} ` +
                `aggr=${params.aggression.toFixed(2)} ceil=${humanCeiling().toFixed(2)} ` +
                `base=${baseSkill.toFixed(2)}`
            );
        },


        applyTactics(t, smooth = 0.35) {
            if (!t) return;
            if (typeof t.aggression === 'number') {
                params.aggression = clamp(lerp(params.aggression, t.aggression, smooth), HARD.aggression[0], HARD.aggression[1]);
            }
            if (typeof t.preferredRange === 'number') {
                params.preferredRange = clamp(lerp(params.preferredRange, t.preferredRange, smooth), HARD.preferredRange[0], HARD.preferredRange[1]);
            }
            if (typeof t.blockBias === 'number') {
                params.blockBias = clamp(lerp(params.blockBias, t.blockBias, smooth), HARD.blockBias[0], HARD.blockBias[1]);
            }
        },
    };

    return skill;
}






export function skillFromEnv() {
    const v = typeof process !== 'undefined' && process.env ? process.env.BOT_SKILL : undefined;
    if (v === 'max') return BASE_MAX;
    const n = Number(v);
    return v && Number.isFinite(n) ? n : null;
}








export function unleash(skill) {
    const best = {
        aimJitterDeg: 0,
        reactionMs: 0,
        blockSkill: 1,
        mobility: 1.0,
        aggression: 0.95
    };
    Object.assign(skill.params, best);
    Object.assign(skill.anchor, best);
    skill.onFlow = () => {};
    skill.maxed = true;
    skill.unleashed = true;
    return skill;
}

export function maxOut(skill) {
    const best = {
        aimJitterDeg: 1.5,
        reactionMs: 140,
        blockSkill: 0.92,
        mobility: 1.0,
        aggression: Math.max(skill.params.aggression, 0.8)
    };
    Object.assign(skill.params, best);
    Object.assign(skill.anchor, best);
    skill.onFlow = () => {};
    skill.maxed = true;
    return skill;
}
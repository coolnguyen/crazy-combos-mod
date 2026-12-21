/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























import * as ENT from '../../src/game/entities.js';
import {
    reactionDelay
} from './combat.js';

const FAR_S = 4.5;
const FAR_CALM = 8;
const CALM_PX = 1100;
const SWITCH_S = 1.2;
const DENY_S = 3;
const HURT_FOE = 0.5;
const CAMP_S = 2.5;
const RENOTICE = [3, 6];


let source = null;

export function setStimSource(fn) {
    source = fn || null;
}





export function readStims(game) {
    try {
        const fn = source || ENT.stimSpots;
        const out = typeof fn === 'function' ? fn(game) : null;
        return Array.isArray(out) ? out : [];
    } catch (e) {
        return [];
    }
}












export function createStimMind({
    rng = Math.random,
    q = 0.5,
    archetype = 'duelist',
    ease = null
} = {}) {
    const lowHp = Math.min(0.65, Math.max(0.25, 0.3 + rng() * 0.25 + (archetype === 'zoner' ? 0.05 : archetype === 'rusher' ? -0.05 : 0)));
    const greed = 0.6 + rng() * 1.0;
    const aware = Math.min(0.97, (0.55 + 0.4 * q) * (ease && ease.dodge !== undefined ? 0.6 + 0.4 * ease.dodge : 1));
    const timer = q > 0.6 && rng() < q;
    const react = () => reactionDelay(rng, 0.45 - 0.2 * q);

    const seen = new Map();
    let goal = null;

    function notice(i, up, now) {
        let s = seen.get(i);
        if (!s || s.up !== up) {

            s = {
                up,
                noticed: rng() < aware,
                lookAt: now,
                actAt: now + react()
            };
            seen.set(i, s);
        } else if (!s.noticed && now >= s.lookAt) {
            s.noticed = rng() < aware;
            s.lookAt = now + RENOTICE[0] + rng() * (RENOTICE[1] - RENOTICE[0]);
            if (s.noticed) s.actAt = now + react();
        }
        return s;
    }

    function want(sp, ctx) {
        const hpF = ctx.hp / Math.max(1, ctx.maxHp);
        const foeF = ctx.foeDead ? 1 : ctx.foeHp / Math.max(1, ctx.foeMaxHp);
        const {
            myT,
            foeT
        } = sp;
        if (!Number.isFinite(myT)) return null;
        const wait = sp.up ? 0 : sp.readyIn;

        if (!sp.up && !(timer && wait <= CAMP_S && myT <= wait + 0.5)) return null;
        const eta = Math.max(myT, wait);
        const foeEta = ctx.foeDead ? Infinity : Math.max(foeT, wait);

        if (myT <= greed && eta <= foeEta + 0.4) return 'near';


        const far = ctx.foeDist >= CALM_PX || ctx.foeDead ? FAR_CALM : FAR_S;
        if (hpF <= lowHp && myT <= far && (eta <= foeEta + 1.2 || foeF <= HURT_FOE)) return 'low';

        if (foeF <= HURT_FOE && foeT <= DENY_S && eta <= foeEta + 0.3 && myT <= FAR_S) return 'deny';
        return null;
    }

    return {
        get goal() {
            return goal;
        },
        get traits() {
            return {
                lowHp,
                greed,
                aware,
                timer
            };
        },
        decide(ctx) {
            const now = ctx.now;
            const spots = ctx.spots || [];



            if (goal) {
                const sp = spots.find((s) => s.i === goal.i);
                const still = sp && Number.isFinite(sp.myT) && now < goal.until && (sp.up || (timer && sp.readyIn <= CAMP_S + 1));
                let why = still ? want(sp, ctx) : null;


                if (!why && still && goal.why === 'near' && sp.myT <= greed * 1.8 + 0.5) why = 'near';
                if (!why) goal = null;
                else goal.why = why;
            }
            let best = null,
                bestT = Infinity;
            for (const sp of spots) {
                const s = notice(sp.i, !!sp.up, now);
                if (!s.noticed) continue;
                const why = want(sp, ctx);
                if (!why) continue;
                const t = Math.max(sp.myT, sp.up ? 0 : sp.readyIn);
                if (t < bestT) {
                    bestT = t;
                    best = {
                        i: sp.i,
                        why,
                        until: now + 2 + 2 * t,
                        actAt: s.actAt
                    };
                }
            }

            if (goal && best && best.i !== goal.i) {
                const cur = spots.find((x) => x.i === goal.i);
                const curT = cur ? Math.max(cur.myT, cur.up ? 0 : cur.readyIn) : Infinity;
                if (bestT <= curT - SWITCH_S) goal = best;
            }
            if (!goal) goal = best;
            return goal && now >= goal.actAt ? goal : null;
        },
        taken(i) {
            if (goal && goal.i === i) goal = null;
            seen.delete(i);
        },
        reset() {
            goal = null;
            seen.clear();
        },
    };
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











import {
    clamp
} from '../../src/shared.js';

const INTERVAL_MS = 2500;

export function createTactics({
    skill,
    getContext,
    log = () => {}
}) {
    let lastAt = 0;
    let stopped = false;

    function coded(ctx) {
        const hpDiff = clamp(ctx.myHpRatio - ctx.foeHpRatio, -1, 1);




        const a = skill.anchor || {
            aggression: 0.55,
            preferredRange: 520,
            blockBias: 0.5
        };
        skill.applyTactics({
            aggression: a.aggression + 0.35 * hpDiff,
            preferredRange: a.preferredRange - 200 * hpDiff,
            blockBias: a.blockBias - 0.3 * hpDiff,
        }, 0.35);
    }

    return {

        update(nowMs, fighting) {
            if (stopped || !fighting) return;
            if (nowMs - lastAt < INTERVAL_MS) return;
            lastAt = nowMs;
            const ctx = getContext();
            if (ctx) coded(ctx);
        },
        stop() {
            stopped = true;
        },
    };
}
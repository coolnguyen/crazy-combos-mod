/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


import {
    clamp,
    lerp
} from '../shared.js';

const BASE_SCALE = 0.85;


export const MAX_REAL_DT = 1 / 20;

export function createTime() {
    let slowmoFactor = 1;
    let slowmoDur = 0;
    let slowmoLeft = 0;
    let hitstopLeft = 0;

    const time = {
        dt: 0,
        realDt: 0,
        elapsed: 0,





        steady: false,

        update(realDtSec) {
            const realDt = clamp(realDtSec || 0, 0, MAX_REAL_DT);
            time.realDt = realDt;
            if (time.steady) hitstopLeft = 0;



            const frozen = hitstopLeft > 0;
            if (frozen) hitstopLeft -= realDt;




            let slow = 1;
            if (slowmoLeft > 0) {
                slowmoLeft -= realDt;
                const u = clamp(1 - slowmoLeft / slowmoDur, 0, 1);
                slow = lerp(slowmoFactor, 1, u * u * u);
            }

            time.dt = frozen ? 0 : realDt * BASE_SCALE * slow;
            time.elapsed += time.dt;
        },


        slowmo(factor, durationSec) {
            slowmoFactor = factor;
            slowmoDur = Math.max(durationSec, 1e-4);
            slowmoLeft = slowmoDur;
        },


        hitstop(durationSec) {
            if (time.steady) return;
            hitstopLeft = Math.max(hitstopLeft, durationSec);
        },
    };

    return time;
}
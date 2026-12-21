/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















export const TEAR = {
    file: 'pack-tear.wav',
    build: [0.04, 0.29],
    snap: 0.29,
    grain: 0.075,
    every: 0.028,
    ahead: 0.06,
    jitter: 0.012,
    still: 0.04,
    gain: 0.62,
    snapGain: 0.9,
};







export function scrubGrains(st, now, pos, speed, rnd, emit) {
    if (!(speed > TEAR.still)) return 0;


    if (!(st.next >= now)) st.next = now + 0.004;
    const b0 = TEAR.build[0],
        b1 = TEAR.build[1];
    const at = b0 + Math.max(0, Math.min(1, pos)) * (b1 - b0);
    const loud = Math.min(1.15, 0.38 + 0.55 * speed);
    const rate = Math.min(1.22, 0.94 + 0.1 * speed);
    let n = 0;
    while (st.next < now + TEAR.ahead) {
        const off = Math.max(0, Math.min(b1, at + (rnd() * 2 - 1) * TEAR.jitter));
        emit(st.next, off, loud * (0.85 + 0.3 * rnd()), rate * (1 + (rnd() * 2 - 1) * 0.03));
        st.next += TEAR.every;
        n++;
    }
    return n;
}
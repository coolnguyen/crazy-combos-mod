/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */










const E6 = 1318.51;
const B5 = 987.77;

const pluck = (at, f, gain, dur) => ({
    src: 'sine',
    at,
    dur,
    gain,
    freq: [
        [0, f * 1.008],
        [0.014, f, 'exp'],
        [dur, f * 0.996]
    ],
    phase: 0.25,
    env: {
        a: 0.0026,
        d: dur * 0.75
    },
});

export const sfx = {
    desc: 'partyLeave — two soft notes falling E6 to B5',
    dur: 0.4,
    peak: 0.45,
    layers: [{
            src: 'noise',
            dur: 0.012,
            gain: 0.3,
            filter: {
                type: 'bp',
                cut: {
                    from: 4200,
                    to: 2200,
                    shape: 'exp'
                },
                q: 1.3
            },
            env: {
                a: 0.0026,
                d: 0.008
            },
        },
        pluck(0, E6, 0.9, 0.16),
        pluck(0.09, B5, 1, 0.3),
        pluck(0.09, B5 / 2, 0.2, 0.24),
    ],
    post: {
        hp: 240,
        lp: 11000,
        reverb: {
            decay: 0.3,
            size: 0.7,
            mix: 0.1
        }
    },
    play: {
        variants: 2,
        rate: 0.015,
        gain: 0.03,
        dedupe: 0.3,
        priority: 2,
        maxVoices: 1
    },
};
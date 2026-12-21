/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













const G6 = 1567.98;
const G5 = 783.99;

export const sfx = {
    desc: 'friendOnline — one soft glass pluck on G6, a breath of tick',
    dur: 0.18,
    peak: 0.38,
    layers: [{

            src: 'noise',
            dur: 0.006,
            gain: 0.3,
            filter: {
                type: 'bp',
                cut: 6500,
                q: 1.4
            },
            env: {
                a: 0.001,
                d: 0.005
            },
        },
        {

            src: 'sine',
            dur: 0.18,
            gain: 0.8,
            freq: [
                [0, G6 * 0.97],
                [0.012, G6, 'exp'],
                [0.18, G6 * 1.003]
            ],
            phase: 0.25,
            env: {
                a: 0.002,
                d: 0.14
            },
        },
        {

            src: 'sine',
            dur: 0.12,
            gain: 0.16,
            freq: G6 * 2.76,
            phase: 0.25,
            env: {
                a: 0.001,
                d: 0.06
            },
        },
        {

            src: 'tri',
            dur: 0.14,
            gain: 0.22,
            freq: [
                [0, G5 * 0.99],
                [0.015, G5, 'exp'],
                [0.14, G5]
            ],
            phase: 0.25,
            env: {
                a: 0.003,
                d: 0.1
            },
        },
    ],
    post: {
        hp: 300,
        lp: 12500,
        reverb: {
            decay: 0.22,
            size: 0.6,
            mix: 0.1
        }
    },
    play: {
        variants: 2,
        rate: 0.02,
        gain: 0.03,
        dedupe: 0.3,
        priority: 1,
        maxVoices: 1
    },
};
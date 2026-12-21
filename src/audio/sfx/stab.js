/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













export const sfx = {
    desc: 'bayonet thrust — rising swish, a glint of steel, a small thud',
    dur: 0.14,
    peak: 0.62,
    layers: [{
            src: 'noise',
            dur: 0.07,
            gain: 1,
            filter: {
                type: 'bp',
                cut: {
                    from: 700,
                    to: 3400,
                    shape: 'exp'
                },
                q: 1.4
            },
            env: {
                a: 0.006,
                d: 0.05
            },
        },
        {
            src: 'sine',
            at: 0.03,
            dur: 0.06,
            gain: 0.22,
            freq: [
                [0, 3100],
                [0.06, 3000]
            ],
            env: {
                a: 0.001,
                d: 0.04
            },
        },
        {
            src: 'sine',
            at: 0.03,
            dur: 0.05,
            gain: 0.14,
            freq: [
                [0, 4300],
                [0.05, 4200]
            ],
            env: {
                a: 0.001,
                d: 0.03
            },
        },
        {
            src: 'sine',
            at: 0.05,
            dur: 0.08,
            gain: 0.7,
            phase: 0.25,
            freq: [
                [0, 220],
                [0.03, 90, 'exp'],
                [0.08, 70]
            ],
            env: {
                a: 0.001,
                d: 0.05
            },
            drive: 1.6,
        },
    ],
    post: {
        drive: 1.15,
        hp: 110,
        lp: 6500
    },
    play: {
        variants: 3,
        rate: 0.05,
        gain: 0.06,
        dedupe: 0.05,
        priority: 2,
        maxVoices: 3
    },
};
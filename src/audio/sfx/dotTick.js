/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












export const sfx = {
    desc: 'poison tick — a dry click with a short acid fizz behind it',
    dur: 0.11,
    peak: 0.5,
    layers: [{

            src: 'noise',
            dur: 0.008,
            gain: 0.7,
            filter: {
                type: 'bp',
                cut: 3800,
                q: 1.6
            },
            env: {
                a: 0.0003,
                d: 0.006
            },
        },
        {

            src: 'tri',
            dur: 0.06,
            gain: 0.8,
            phase: 0.25,
            freq: [
                [0, 980],
                [0.06, 520, 'exp']
            ],
            env: {
                a: 0.001,
                d: 0.04
            },
        },
        {

            src: 'noise',
            at: 0.006,
            dur: 0.09,
            gain: 0.36,
            filter: {
                type: 'bp',
                cut: {
                    from: 6200,
                    to: 2400,
                    shape: 'exp'
                },
                q: 2.2
            },
            env: [
                [0, 0],
                [0.006, 1],
                [0.09, 0, 'exp']
            ],
        },
    ],
    post: {
        hp: 260,
        lp: 11000
    },

    play: {
        variants: 4,
        rate: 0.04,
        gain: 0.06,
        dedupe: 0.05,
        priority: 2,
        maxVoices: 3
    },
};
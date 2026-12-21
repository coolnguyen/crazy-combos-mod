/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























export const sfx = {
    desc: 'combo rung — a small bell tick that climbs the scale as the streak grows',
    dur: 0.14,
    peak: 0.42,
    layers: [{


            src: 'noise',
            dur: 0.006,
            gain: 0.45,
            filter: {
                type: 'hp',
                cut: 3200
            },
            env: {
                a: 0.0002,
                d: 0.004
            },
        },
        {


            src: 'sine',
            dur: 0.14,
            gain: 1,
            phase: 0.25,
            freq: [
                [0, 352],
                [0.014, 440, 'exp'],
                [0.14, 424]
            ],
            env: {
                a: 0.001,
                d: 0.062
            },
        },
        {


            src: 'sine',
            dur: 0.075,
            gain: 0.26,
            freq: [
                [0, 880],
                [0.075, 858]
            ],
            env: {
                a: 0.0008,
                d: 0.03
            },
        },
    ],
    post: {
        hp: 300
    },





    play: {
        variants: 1,
        rate: 0,
        gain: 0.05,
        dedupe: 0.04,
        priority: 2,
        maxVoices: 4
    },
};
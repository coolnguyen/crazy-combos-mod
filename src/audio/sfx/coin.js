/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












export const sfx = {
    desc: 'coin — bright two-partial ching with a metallic wobble, 0.2 s',
    dur: 0.2,
    peak: 0.6,
    layers: [{

            src: 'noise',
            dur: 0.012,
            gain: 0.5,
            filter: {
                type: 'bp',
                cut: {
                    from: 7500,
                    to: 4000,
                    shape: 'exp'
                },
                q: 1.4
            },
            env: {
                a: 0.0026,
                d: 0.008
            },
        },
        {
            src: 'sine',
            dur: 0.2,
            gain: 1,
            freq: [
                [0, 1976 * 1.01],
                [0.012, 1976, 'exp'],
                [0.2, 1972]
            ],
            phase: 0.25,
            env: {
                a: 0.0028,
                d: 0.15
            },
        },
        {

            src: 'sine',
            at: 0.028,
            dur: 0.17,
            gain: 0.7,
            freq: [
                [0, 2960 * 1.008],
                [0.01, 2960, 'exp'],
                [0.17, 2954]
            ],
            phase: 0.25,
            fm: {
                src: 'sine',
                freq: 37,
                amount: {
                    from: 24,
                    to: 0
                }
            },
            env: {
                a: 0.0025,
                d: 0.13
            },
        },
    ],
    post: {
        hp: 700,
        lp: 15000
    },


    play: {
        variants: 4,
        rate: 0.04,
        gain: 0.06,
        dedupe: 0.05,
        priority: 1,
        maxVoices: 3
    },
};
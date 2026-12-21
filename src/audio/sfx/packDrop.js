/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












export const sfx = {
    desc: 'packDrop — a foil pack landing: slap, 190->64 Hz thud, paper rustle, 0.24 s',
    dur: 0.24,
    peak: 0.6,
    layers: [{




            src: 'noise',
            dur: 0.018,
            gain: 0.62,
            filter: {
                type: 'bp',
                cut: {
                    from: 3400,
                    to: 900,
                    shape: 'exp'
                },
                q: 1.0
            },
            env: {
                a: 0.002,
                d: 0.014
            },
        },
        {



            src: 'sine',
            dur: 0.19,
            gain: 1,
            freq: [
                [0, 190],
                [0.05, 92, 'exp'],
                [0.19, 64, 'exp']
            ],
            phase: 0.25,
            env: {
                a: 0.0025,
                d: 0.17
            },
        },
        {



            src: 'pink',
            at: 0.012,
            dur: 0.22,
            gain: 0.3,
            filter: {
                type: 'bp',
                cut: {
                    from: 1800,
                    to: 620,
                    shape: 'exp'
                },
                q: 0.8
            },
            env: [
                [0, 0],
                [0.01, 1, 'log'],
                [0.22, 0, 'exp']
            ],
        },
    ],


    post: {
        hp: 50,
        lp: 11000
    },

    play: {
        variants: 2,
        rate: 0.02,
        gain: 0.04,
        dedupe: 0.25,
        priority: 3,
        maxVoices: 1
    },
};
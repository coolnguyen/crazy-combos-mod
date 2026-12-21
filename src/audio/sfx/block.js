/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















export const sfx = {
    desc: 'guard up — damped woody thunk, dry, no ring',
    dur: 0.12,
    peak: 0.6,
    layers: [{


            src: 'noise',
            dur: 0.01,
            gain: 0.8,
            filter: {
                type: 'lp',
                cut: {
                    from: 1400,
                    to: 500,
                    shape: 'exp'
                },
                q: 0.8
            },
            env: {
                a: 0.0006,
                d: 0.008
            },
        },
        {




            src: 'square',
            dur: 0.075,
            gain: 0.9,
            phase: 0.25,
            freq: [
                [0, 300],
                [0.025, 96, 'exp'],
                [0.075, 78]
            ],
            filter: {
                type: 'lp',
                cut: {
                    from: 1500,
                    to: 320,
                    shape: 'exp'
                },
                q: 0.9
            },
            env: {
                a: 0.001,
                d: 0.05
            },
            drive: 1.9,
        },
        {


            src: 'pink',
            at: 0.003,
            dur: 0.06,
            gain: 0.5,
            filter: {
                type: 'lp',
                cut: {
                    from: 800,
                    to: 260,
                    shape: 'exp'
                },
                q: 0.7
            },
            env: {
                a: 0.003,
                d: 0.045
            },
        },
    ],
    post: {
        drive: 1.25,
        hp: 125,
        lp: 2000
    },


    play: {
        variants: 3,
        rate: 0.06,
        gain: 0.07,
        dedupe: 0.06,
        priority: 2,
        maxVoices: 3
    },
};
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















const GLASS = 1180;

export const sfx = {
    desc: 'stimTake — a noise snatch, glass into the fist, then the cap snapping off',
    dur: 0.16,
    peak: 0.75,
    layers: [{



            src: 'noise',
            dur: 0.028,
            gain: 0.62,
            filter: {
                type: 'bp',
                cut: {
                    from: 5600,
                    to: 2200,
                    shape: 'exp'
                },
                q: 1.0
            },
            env: {
                a: 0.0008,
                d: 0.018
            },
        },
        {



            src: 'square',
            dur: 0.05,
            gain: 0.55,
            freq: [
                [0, GLASS * 0.92],
                [0.012, GLASS, 'log'],
                [0.05, GLASS * 1.14]
            ],
            phase: 0.25,
            filter: {
                type: 'lp',
                cut: {
                    from: 5200,
                    to: 2400,
                    shape: 'exp'
                },
                q: 0.7
            },
            env: {
                a: 0.001,
                d: 0.038
            },
        },
        {



            src: 'sine',
            dur: 0.06,
            gain: 0.30,
            freq: [
                [0, GLASS * 2.41],
                [0.06, GLASS * 2.62, 'log']
            ],
            phase: 0.25,
            env: {
                a: 0.0012,
                d: 0.042
            },
        },
        {


            src: 'noise',
            at: 0.062,
            dur: 0.026,
            gain: 0.46,
            filter: {
                type: 'bp',
                cut: {
                    from: 3400,
                    to: 7800,
                    shape: 'log'
                },
                q: 2.4
            },
            env: [
                [0, 0],
                [0.002, 1],
                [0.026, 0, 'exp']
            ],
        },
        {


            src: 'tri',
            at: 0.064,
            dur: 0.02,
            gain: 0.34,
            freq: [
                [0, 2300],
                [0.02, 3150, 'log']
            ],
            phase: 0.25,
            env: {
                a: 0.0008,
                d: 0.014
            },
        },
        {



            src: 'pink',
            at: 0.05,
            dur: 0.1,
            gain: 0.16,
            filter: {
                type: 'bp',
                cut: {
                    from: 900,
                    to: 3300,
                    shape: 'log'
                },
                q: 1.7
            },
            env: [
                [0, 0],
                [0.025, 1, 'log'],
                [0.1, 0, 'exp']
            ],
        },
    ],
    post: {
        hp: 240,
        lp: 12500
    },



    play: {
        variants: 3,
        rate: 0.025,
        gain: 0.06,
        dedupe: 0.12,
        priority: 3,
        maxVoices: 2
    },
};
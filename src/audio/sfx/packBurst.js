/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


















export const sfx = {
    desc: 'packBurst — the pack opens: impact into a 0.9 s rising shimmer',
    dur: 0.9,
    peak: 0.95,
    layers: [{


            src: 'sine',
            dur: 0.3,
            gain: 1,
            freq: [
                [0, 126],
                [0.09, 62, 'exp'],
                [0.3, 44, 'exp']
            ],
            phase: 0.25,
            env: {
                a: 0.003,
                d: 0.26
            },
        },
        {



            src: 'saw',
            dur: 0.44,
            gain: 0.5,
            freq: [
                [0, 300],
                [0.1, 470, 'log'],
                [0.44, 620, 'log']
            ],
            filter: {
                type: 'lp',
                cut: {
                    from: 5200,
                    to: 900,
                    shape: 'exp'
                },
                q: 0.9
            },
            env: {
                a: 0.004,
                d: 0.4
            },
        },
        {


            src: 'noise',
            dur: 0.38,
            gain: 0.68,
            filter: {
                type: 'bp',
                cut: {
                    from: 600,
                    to: 9000,
                    shape: 'log'
                },
                q: 0.65
            },
            env: [
                [0, 1],
                [0.05, 0.62, 'exp'],
                [0.38, 0, 'exp']
            ],
        },
        {




            src: 'tri',
            at: 0.055,
            dur: 0.62,
            gain: 0.46,
            freq: [
                [0, 1245],
                [0.62, 1320, 'log']
            ],
            phase: 0.25,
            env: [
                [0, 0],
                [0.012, 1, 'log'],
                [0.62, 0, 'exp']
            ],
        },
        {




            src: 'pink',
            at: 0.11,
            dur: 0.78,
            gain: 0.3,
            filter: {
                type: 'bp',
                cut: {
                    from: 4000,
                    to: 11000,
                    shape: 'log'
                },
                q: 1.5
            },
            env: [
                [0, 0],
                [0.09, 1, 'log'],
                [0.78, 0, 'exp']
            ],
        },
    ],


    post: {
        drive: 1.5,
        hp: 38,
        lp: 15500,
        reverb: {
            decay: 0.45,
            size: 1.1,
            mix: 0.16
        }
    },


    play: {
        variants: 2,
        rate: 0.015,
        gain: 0.03,
        dedupe: 0.4,
        priority: 4,
        maxVoices: 1
    },
};
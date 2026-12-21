/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




















export const sfx = {
    desc: 'life drain tick — dull pluck sucking upward over a sagging sub',
    dur: 0.135,
    peak: 0.32,
    layers: [



        {
            src: 'noise',
            dur: 0.02,
            gain: 2.2,
            filter: {
                type: 'bp',
                cut: {
                    from: 1400,
                    to: 700,
                    shape: 'exp'
                },
                q: 2.2
            },
            env: {
                a: 0.0006,
                d: 0.011
            },
        },





        {
            src: 'tri',
            at: 0.002,
            dur: 0.13,
            gain: 0.46,
            freq: {
                from: 190,
                to: 430,
                shape: 'log'
            },
            env: [
                [0, 0],
                [0.004, 1],
                [0.035, 0.22, 'exp'],
                [0.13, 0, 'exp']
            ],
            filter: {
                type: 'lp',
                cut: {
                    from: 900,
                    to: 2400,
                    shape: 'log'
                },
                q: 1.6
            },
            drive: 1.5,
            vary: {
                freq: 0.03,
                gain: 0.05,
                at: 0
            },
        },


        {
            src: 'sine',
            dur: 0.12,
            gain: 0.4,
            freq: [
                [0, 96],
                [0.05, 66, 'exp'],
                [0.12, 58]
            ],
            env: [
                [0, 0],
                [0.006, 0.85],
                [0.12, 0, 'exp']
            ],
        },



        {
            src: 'pink',
            at: 0.008,
            dur: 0.125,
            gain: 0.15,
            filter: {
                type: 'bp',
                cut: {
                    from: 500,
                    to: 1800,
                    shape: 'log'
                },
                q: 2.4
            },
            env: [
                [0, 0],
                [0.03, 0.6],
                [0.09, 0.45],
                [0.125, 0, 'exp']
            ],
        },
    ],


    post: {
        hp: 50,
        lp: 4200
    },




    play: {
        variants: 4,
        rate: 0.06,
        gain: 0.08,
        dedupe: 0.12,
        priority: 1,
        maxVoices: 2
    },
};
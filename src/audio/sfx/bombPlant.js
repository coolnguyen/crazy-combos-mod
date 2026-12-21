/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















export const sfx = {
    desc: 'bomb plant — hard clack, metallic casing drop, short arming whine up',
    dur: 0.115,
    peak: 0.6,
    layers: [


        {
            src: 'noise',
            dur: 0.012,
            gain: 0.85,
            filter: {
                type: 'hp',
                cut: 2600,
                q: 0.8
            },
            env: {
                a: 0.0003,
                d: 0.007
            },
        },


        {
            src: 'square',
            dur: 0.065,
            gain: 0.5,
            freq: [
                [0, 640],
                [0.02, 300, 'exp'],
                [0.065, 240]
            ],
            fm: {
                src: 'sine',
                freq: 190,
                amount: [
                    [0, 260],
                    [0.05, 40, 'exp']
                ]
            },
            env: {
                a: 0.0008,
                d: 0.038
            },
            drive: 2.4,
            filter: {
                type: 'bp',
                cut: {
                    from: 2200,
                    to: 900,
                    shape: 'exp'
                },
                q: 2.0
            },
        },



        {
            src: 'sine',
            dur: 0.09,
            gain: 0.9,
            freq: [
                [0, 190],
                [0.035, 82, 'exp'],
                [0.09, 70]
            ],
            env: {
                a: 0.001,
                d: 0.07
            },
            drive: 1.7,
        },


        {
            src: 'tri',
            at: 0.028,
            dur: 0.072,
            gain: 0.33,
            freq: {
                from: 900,
                to: 1750,
                shape: 'log'
            },
            env: [
                [0, 0],
                [0.012, 0.8],
                [0.04, 0.42],
                [0.072, 0, 'exp']
            ],
        },
    ],
    post: {
        drive: 1.5,
        hp: 70
    },


    play: {
        variants: 4,
        rate: 0.05,
        gain: 0.06,
        dedupe: 0.04,
        priority: 3,
        maxVoices: 4
    },
};
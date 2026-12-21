/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























export const sfx = {
    desc: 'toxic cloud — pressurised release billowing down into a dark, unwell settle',
    dur: 0.44,
    peak: 0.42,
    layers: [





        {
            src: 'noise',
            dur: 0.05,
            gain: 1.9,
            filter: {
                type: 'bp',
                cut: {
                    from: 1500,
                    to: 500,
                    shape: 'exp'
                },
                q: 1.3
            },
            env: {
                a: 0.0015,
                d: 0.03
            },
            drive: 1.6,
        },



        {
            src: 'pink',
            at: 0.004,
            dur: 0.42,
            gain: 0.44,
            filter: {
                type: 'lp',
                cut: [
                    [0, 3200],
                    [0.09, 1100, 'exp'],
                    [0.42, 260, 'exp']
                ],
                q: 1.0
            },
            env: [
                [0, 0],
                [0.01, 0.8],
                [0.045, 1],
                [0.16, 0.3, 'exp'],
                [0.42, 0, 'exp']
            ],
        },


        {
            src: 'sine',
            at: 0.006,
            dur: 0.4,
            gain: 0.46,
            freq: [
                [0, 110],
                [0.1, 58, 'exp'],
                [0.4, 42]
            ],
            env: [
                [0, 0],
                [0.015, 0.95],
                [0.11, 0.4, 'exp'],
                [0.4, 0, 'exp']
            ],
            drive: 1.5,
        },



        {
            src: 'tri',
            at: 0.03,
            dur: 0.38,
            gain: 0.2,
            freq: {
                from: 300,
                to: 132,
                shape: 'exp'
            },
            fm: {
                src: 'sine',
                freq: 7,
                amount: [
                    [0, 4],
                    [0.38, 26, 'log']
                ]
            },
            env: [
                [0, 0],
                [0.035, 0.8],
                [0.38, 0, 'exp']
            ],
            filter: {
                type: 'lp',
                cut: {
                    from: 1400,
                    to: 380,
                    shape: 'exp'
                },
                q: 1.4
            },
        },
    ],



    post: {
        hp: 30,
        lp: 5200,
        reverb: {
            decay: 0.5,
            size: 1.6,
            mix: 0.2
        }
    },



    play: {
        variants: 3,
        rate: 0.05,
        gain: 0.06,
        dedupe: 0.1,
        priority: 1,
        maxVoices: 2
    },
};
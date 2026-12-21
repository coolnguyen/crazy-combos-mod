/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























































export const sfx = {
    desc: 'thruster — retriggerable 0.52 s jet cell: ignite, wobbling burn, release',
    dur: 0.52,
    peak: 0.5,
    layers: [{
            src: 'noise',
            dur: 0.05,
            gain: 1.3,
            filter: {
                type: 'hp',
                cut: 520,
                q: 0.7
            },
            env: {
                a: 0.001,
                d: 0.04
            },
            vary: {
                freq: 0,
                gain: 0.16,
                at: 0.001
            },
        },
        {
            src: 'noise',
            dur: 0.52,
            gain: 0.62,
            filter: {
                type: 'bp',


                cut: [
                    [0, 1350],
                    [0.11, 1700],
                    [0.26, 1200],
                    [0.39, 1600],
                    [0.52, 1300]
                ],
                q: 1.05,
            },






            env: {
                a: 0.008,
                d: 0.05,
                s: 0.34,
                r: 0.09
            },
            drive: 1.15,
            vary: {
                freq: 0.05,
                gain: 0.08,
                at: 0
            },
        },
        {
            src: 'saw',
            dur: 0.52,
            gain: 0.62,
            freq: [
                [0, 66],
                [0.05, 76],
                [0.52, 71]
            ],


            fm: {
                src: 'sine',
                freq: 38,
                amount: [
                    [0, 10],
                    [0.06, 30],
                    [0.52, 22]
                ]
            },
            filter: {
                type: 'lp',
                cut: {
                    from: 1100,
                    to: 620,
                    shape: 'exp'
                },
                q: 1
            },
            env: {
                a: 0.012,
                d: 0.06,
                s: 0.38,
                r: 0.1
            },
            drive: 1.5,
            vary: {
                freq: 0.06,
                gain: 0.1,
                at: 0
            },
        },
        {
            src: 'pink',
            at: 0.004,
            dur: 0.5,
            gain: 0.1,
            filter: {
                type: 'hp',
                cut: 3200,
                q: 0.7
            },
            env: {
                a: 0.02,
                d: 0.08,
                s: 0.3,
                r: 0.12
            },
            vary: {
                freq: 0,
                gain: 0.16,
                at: 0.002
            },
        },
    ],
    post: {
        drive: 1.08,
        hp: 55,
        lp: 6200
    },





    play: {
        variants: 4,
        rate: 0.025,
        gain: 0.07,
        dedupe: 0.3,
        priority: 1,
        maxVoices: 2
    },
};
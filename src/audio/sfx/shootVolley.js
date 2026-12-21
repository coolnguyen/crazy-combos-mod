/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















































export const sfx = {
    desc: 'shotgun volley — smeared snap, flammed pellets, heavy body drop, rough wash',
    dur: 0.26,
    peak: 0.85,
    layers: [{
            src: 'noise',
            dur: 0.03,
            gain: 0.85,
            filter: {
                type: 'hp',
                cut: {
                    from: 2200,
                    to: 1000,
                    shape: 'exp'
                },
                q: 0.8
            },
            env: {
                a: 0.0005,
                d: 0.018
            },
        },
        {



            src: 'noise',
            at: 0.0035,
            dur: 0.016,
            gain: 0.5,
            filter: {
                type: 'bp',
                cut: {
                    from: 4000,
                    to: 1800,
                    shape: 'exp'
                },
                q: 1.6
            },
            env: {
                a: 0.0004,
                d: 0.011
            },
            vary: {
                at: 0.002,
                freq: 0.05,
                gain: 0.1
            },
        },
        {
            src: 'saw',
            dur: 0.12,
            gain: 0.9,
            freq: [
                [0, 900],
                [0.05, 70, 'exp'],
                [0.12, 48]
            ],
            env: {
                a: 0.0012,
                d: 0.1
            },
            drive: 3,
            filter: {
                type: 'lp',
                cut: {
                    from: 5200,
                    to: 520,
                    shape: 'exp'
                },
                q: 1.2
            },
        },
        {




            src: 'sine',
            dur: 0.13,
            gain: 0.7,
            phase: 0.25,
            freq: [
                [0, 170],
                [0.05, 52, 'exp'],
                [0.13, 40]
            ],
            env: {
                a: 0.001,
                d: 0.1
            },
            drive: 1.8,
        },
        {
            src: 'pink',
            at: 0.006,
            dur: 0.22,
            gain: 0.55,
            bits: 7,
            filter: {
                type: 'lp',
                cut: [
                    [0, 4600],
                    [0.05, 1500, 'exp'],
                    [0.22, 300, 'exp']
                ],
                q: 0.9
            },
            env: [
                [0, 0],
                [0.003, 1],
                [0.06, 0.4, 'exp'],
                [0.22, 0, 'exp']
            ],
        },
    ],
    post: {
        drive: 1.7,
        hp: 70,
        lp: 9000
    },
    play: {
        variants: 4,
        rate: 0.05,
        gain: 0.07,
        dedupe: 0.04,
        priority: 3,
        maxVoices: 4
    },
};
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























export const sfx = {
    desc: 'explosion — sub drop under a decaying noise blast, small room tail',
    dur: 0.7,
    peak: 0.95,
    layers: [


        {
            src: 'noise',
            dur: 0.012,
            gain: 0.8,
            filter: {
                type: 'hp',
                cut: 1800,
                q: 0.7
            },
            env: {
                a: 0.0003,
                d: 0.009
            },
        },
        {
            src: 'sine',
            dur: 0.6,
            gain: 1,
            freq: [
                [0, 140],
                [0.12, 55, 'exp'],
                [0.6, 34, 'exp']
            ],
            env: {
                a: 0.002,
                d: 0.42
            },
            drive: 2.2,
        },
        {
            src: 'noise',
            dur: 0.66,
            gain: 0.75,
            filter: {
                type: 'lp',
                cut: [
                    [0, 7000],
                    [0.06, 2200, 'exp'],
                    [0.66, 260, 'exp']
                ],
                q: 0.8
            },
            env: [
                [0, 0],
                [0.004, 1],
                [0.1, 0.4, 'exp'],
                [0.26, 0.11, 'exp'],
                [0.66, 0, 'exp']
            ],
            drive: 1.8,
        },
        {
            src: 'pink',
            at: 0.02,
            dur: 0.45,
            gain: 0.3,
            bits: 5,
            filter: {
                type: 'bp',
                cut: {
                    from: 2400,
                    to: 700,
                    shape: 'exp'
                },
                q: 2.2
            },
            env: {
                a: 0.01,
                d: 0.4
            },
        },



        {
            src: 'noise',
            at: 0.075,
            dur: 0.34,
            gain: 0.26,
            bits: 5,
            crush: 4,
            filter: {
                type: 'bp',
                cut: [
                    [0, 1500],
                    [0.34, 520, 'exp']
                ],
                q: 3.0
            },
            env: [
                [0, 0],
                [0.004, 0.9],
                [0.05, 0, 'exp'],
                [0.088, 0],
                [0.092, 0.7],
                [0.14, 0, 'exp'],
                [0.185, 0],
                [0.189, 0.5],
                [0.23, 0, 'exp'],
                [0.272, 0],
                [0.276, 0.34],
                [0.34, 0, 'exp'],
            ],
            vary: {
                freq: 0,
                gain: 0.08,
                at: 0.004
            },
        },
    ],
    post: {
        drive: 1.5,
        hp: 28,
        reverb: {
            decay: 0.7,
            size: 1.7,
            mix: 0.25
        }
    },
    play: {
        variants: 3,
        rate: 0.04,
        gain: 0.05,
        dedupe: 0.05,
        priority: 4,
        maxVoices: 3
    },
};
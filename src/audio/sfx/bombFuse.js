/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























export const sfx = {
    desc: 'bomb fuse — ignition strike, sizzle bed, accelerating ticks rising into the blast',
    dur: 0.48,
    peak: 0.62,
    layers: [



        {
            src: 'noise',
            dur: 0.03,
            gain: 1.3,
            filter: {
                type: 'bp',
                cut: {
                    from: 1200,
                    to: 3400,
                    shape: 'lin'
                },
                q: 1.1
            },
            env: {
                a: 0.0005,
                d: 0.018
            },
            drive: 1.8,
        },



        {
            src: 'pink',
            at: 0.006,
            dur: 0.45,
            gain: 0.2,
            filter: {
                type: 'bp',
                cut: [
                    [0, 600],
                    [0.3, 1500],
                    [0.44, 2600, 'log']
                ],
                q: 3.4
            },
            env: [
                [0, 0],
                [0.02, 0.35],
                [0.24, 0.5],
                [0.4, 0.8, 'log'],
                [0.45, 0, 'exp']
            ],
            crush: 2,
        },



        {
            src: 'square',
            dur: 0.46,
            gain: 0.62,
            freq: [
                [0, 820],
                [0.12, 820],
                [0.125, 940],
                [0.22, 940],
                [0.225, 1080],
                [0.295, 1080],
                [0.3, 1250],
                [0.35, 1250],
                [0.355, 1450],
                [0.39, 1450],
                [0.395, 1680],
                [0.425, 1680],
                [0.43, 1950],
            ],
            env: [
                [0, 0],
                [0.0012, 0.5],
                [0.013, 0, 'exp'],
                [0.1238, 0],
                [0.125, 0.55],
                [0.137, 0, 'exp'],
                [0.2238, 0],
                [0.225, 0.62],
                [0.237, 0, 'exp'],
                [0.2988, 0],
                [0.3, 0.7],
                [0.312, 0, 'exp'],
                [0.3538, 0],
                [0.355, 0.78],
                [0.367, 0, 'exp'],
                [0.3938, 0],
                [0.395, 0.87],
                [0.407, 0, 'exp'],
                [0.4288, 0],
                [0.43, 0.96],
                [0.443, 0, 'exp'],
            ],
            filter: {
                type: 'bp',
                cut: {
                    from: 1600,
                    to: 3000,
                    shape: 'lin'
                },
                q: 3.2
            },
            drive: 1.5,
            vary: {
                freq: 0.012,
                gain: 0.04,
                at: 0
            },
        },



        {
            src: 'sine',
            at: 0.01,
            dur: 0.44,
            gain: 0.3,
            freq: {
                from: 44,
                to: 78,
                shape: 'log'
            },
            env: [
                [0, 0],
                [0.05, 0.4],
                [0.36, 0.9, 'log'],
                [0.44, 0, 'exp']
            ],
            drive: 1.4,
        },
    ],
    post: {
        drive: 1.4,
        hp: 34
    },



    play: {
        variants: 3,
        rate: 0.03,
        gain: 0.05,
        dedupe: 0.12,
        priority: 3,
        maxVoices: 2
    },
};
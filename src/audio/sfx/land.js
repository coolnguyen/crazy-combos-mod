/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




























export const sfx = {
    desc: 'landing — soft-body thud, deep drop, short squelch and dust',
    dur: 0.185,
    peak: 0.6,
    layers: [{
            src: 'noise',
            dur: 0.01,
            gain: 0.5,
            filter: {
                type: 'hp',
                cut: 1500,
                q: 0.7
            },
            env: {
                a: 0.0003,
                d: 0.006
            },
            vary: {
                freq: 0,
                gain: 0.12,
                at: 0.0008
            },
        },
        {
            src: 'sine',
            dur: 0.14,
            gain: 1,
            freq: [
                [0, 128],
                [0.035, 58, 'exp'],
                [0.14, 41, 'exp']
            ],
            phase: 0.25,
            env: {
                a: 0.0015,
                d: 0.12
            },
            drive: 2.1,
            vary: {
                freq: 0.05,
                gain: 0.07,
                at: 0
            },
        },
        {
            src: 'pink',
            at: 0.006,
            dur: 0.1,
            gain: 0.46,
            filter: {
                type: 'bp',
                cut: {
                    from: 1500,
                    to: 380,
                    shape: 'exp'
                },
                q: 1.7
            },
            env: [
                [0, 0],
                [0.006, 1],
                [0.04, 0.3, 'exp'],
                [0.1, 0, 'exp']
            ],
            vary: {
                freq: 0.06,
                gain: 0.16,
                at: 0.0015
            },
        },
        {
            src: 'noise',
            at: 0.012,
            dur: 0.12,
            gain: 0.16,
            filter: {
                type: 'lp',
                cut: {
                    from: 2600,
                    to: 400,
                    shape: 'exp'
                },
                q: 0.8
            },
            env: {
                a: 0.004,
                d: 0.11
            },
            vary: {
                freq: 0,
                gain: 0.2,
                at: 0.002
            },
        },
    ],
    post: {
        drive: 1.35,
        hp: 42
    },



    play: {
        variants: 4,
        rate: 0.07,
        gain: 0.08,
        dedupe: 0.05,
        priority: 2,
        maxVoices: 4
    },
};
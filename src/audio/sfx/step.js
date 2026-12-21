/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























export const sfx = {
    desc: 'footstep — soft dark pat, low body drop, short scuff',
    dur: 0.078,
    peak: 0.45,
    layers: [{
            src: 'noise',
            dur: 0.012,
            gain: 0.42,
            filter: {
                type: 'hp',
                cut: 1100,
                q: 0.7
            },
            env: {
                a: 0.0004,
                d: 0.0055
            },
            vary: {
                freq: 0,
                gain: 0.22,
                at: 0.0012
            },
        },
        {
            src: 'tri',
            dur: 0.05,
            gain: 1,
            freq: [
                [0, 172],
                [0.018, 92, 'exp'],
                [0.05, 74]
            ],
            phase: 0.25,
            env: {
                a: 0.0012,
                d: 0.038
            },
            drive: 1.9,
            filter: {
                type: 'lp',
                cut: {
                    from: 1500,
                    to: 420,
                    shape: 'exp'
                },
                q: 0.9
            },
            vary: {
                freq: 0.07,
                gain: 0.1,
                at: 0
            },
        },
        {
            src: 'pink',
            at: 0.002,
            dur: 0.06,
            gain: 0.34,
            filter: {
                type: 'lp',
                cut: {
                    from: 2400,
                    to: 520,
                    shape: 'exp'
                },
                q: 0.9
            },
            env: {
                a: 0.0015,
                d: 0.05
            },
            vary: {
                freq: 0,
                gain: 0.2,
                at: 0.0015
            },
        },
    ],
    post: {
        drive: 1.3,
        hp: 95
    },


    play: {
        variants: 6,
        rate: 0.11,
        gain: 0.14,
        dedupe: 0.06,
        priority: 0,
        maxVoices: 3
    },
};
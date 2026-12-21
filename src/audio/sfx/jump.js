/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























export const sfx = {
    desc: 'jump — soft push-off tick into a rising body sweep with a cloth puff',
    dur: 0.11,
    peak: 0.6,
    layers: [{
            src: 'noise',
            dur: 0.008,
            gain: 0.3,
            filter: {
                type: 'bp',
                cut: 1900,
                q: 1.1
            },
            env: {
                a: 0.0003,
                d: 0.0025
            },
            vary: {
                freq: 0,
                gain: 0.18,
                at: 0.0008
            },
        },
        {
            src: 'tri',
            dur: 0.09,
            gain: 1,
            freq: {
                from: 180,
                to: 470,
                shape: 'log'
            },
            phase: 0.25,
            env: {
                a: 0.0015,
                d: 0.08
            },
            vary: {
                freq: 0.04,
                gain: 0.06,
                at: 0
            },
        },
        {
            src: 'sine',
            dur: 0.09,
            gain: 0.35,
            freq: {
                from: 360,
                to: 940,
                shape: 'log'
            },
            env: {
                a: 0.004,
                d: 0.05
            },
            vary: {
                freq: 0.04,
                gain: 0.06,
                at: 0
            },
        },
        {
            src: 'pink',
            dur: 0.06,
            gain: 0.28,
            filter: {
                type: 'bp',
                cut: {
                    from: 900,
                    to: 2600,
                    shape: 'lin'
                },
                q: 1.4
            },
            env: {
                a: 0.003,
                d: 0.05
            },
            vary: {
                freq: 0,
                gain: 0.16,
                at: 0.001
            },
        },
    ],
    post: {
        hp: 120
    },
    play: {
        variants: 4,
        rate: 0.06,
        gain: 0.06,
        dedupe: 0.06,
        priority: 1,
        maxVoices: 3
    },
};
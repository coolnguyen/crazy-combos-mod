/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











export const sfx = {
    desc: 'default gunshot — snap, pitched body drop, short air tail',
    dur: 0.17,
    peak: 0.85,
    layers: [{
            src: 'noise',
            dur: 0.02,
            gain: 0.9,
            filter: {
                type: 'hp',
                cut: 2200,
                q: 0.8
            },
            env: {
                a: 0.0004,
                d: 0.012
            },
        },
        {
            src: 'saw',
            dur: 0.09,
            gain: 0.85,
            freq: [
                [0, 1200],
                [0.04, 90, 'exp'],
                [0.09, 62]
            ],
            env: {
                a: 0.001,
                d: 0.075
            },
            drive: 2.6,
            filter: {
                type: 'lp',
                cut: {
                    from: 6000,
                    to: 700,
                    shape: 'exp'
                },
                q: 1.1
            },
        },
        {
            src: 'pink',
            at: 0.004,
            dur: 0.14,
            gain: 0.5,
            filter: {
                type: 'lp',
                cut: {
                    from: 5200,
                    to: 380,
                    shape: 'exp'
                },
                q: 0.9
            },
            env: {
                a: 0.002,
                d: 0.12
            },
        },
    ],
    post: {
        drive: 1.6,
        hp: 90
    },
    play: {
        variants: 4,
        rate: 0.05,
        gain: 0.07,
        dedupe: 0.02,
        priority: 3,
        maxVoices: 5
    },
};
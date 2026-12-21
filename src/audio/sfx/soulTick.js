/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













export const sfx = {
    desc: 'soulTick — a soft rising shimmer: detuned glass sines and a breath, 0.26 s',
    dur: 0.26,
    peak: 0.45,
    layers: [{
            src: 'sine',
            dur: 0.2,
            gain: 1,
            freq: [
                [0, 880],
                [0.07, 1320, 'log'],
                [0.2, 1350]
            ],
            phase: 0.25,
            env: {
                a: 0.004,
                d: 0.13
            },
        },
        {

            src: 'sine',
            dur: 0.2,
            gain: 0.7,
            freq: [
                [0, 885],
                [0.07, 1327, 'log'],
                [0.2, 1358]
            ],
            phase: 0.75,
            env: {
                a: 0.004,
                d: 0.13
            },
        },
        {

            src: 'sine',
            at: 0.008,
            dur: 0.15,
            gain: 0.3,
            freq: [
                [0, 1980],
                [0.06, 1990, 'log'],
                [0.15, 2025]
            ],
            phase: 0.25,
            env: {
                a: 0.004,
                d: 0.09
            },
        },
        {

            src: 'pink',
            dur: 0.12,
            gain: 0.32,
            filter: {
                type: 'bp',
                cut: {
                    from: 1400,
                    to: 4200,
                    shape: 'log'
                },
                q: 1.1
            },
            env: {
                a: 0.008,
                d: 0.08
            },
        },
    ],
    post: {
        hp: 320,
        lp: 9500,
        reverb: {
            decay: 0.4,
            size: 1.3,
            mix: 0.26
        }
    },

    play: {
        variants: 4,
        rate: 0.05,
        gain: 0.06,
        dedupe: 0.05,
        priority: 1,
        maxVoices: 3
    },
};
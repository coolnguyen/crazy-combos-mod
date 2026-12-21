/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















export const sfx = {
    desc: 'kaching — a soft till: a dry clack, then a small bell ringing out, 0.62 s',
    dur: 0.62,
    peak: 0.6,
    layers: [{

            src: 'noise',
            dur: 0.026,
            gain: 0.9,
            filter: {
                type: 'bp',
                cut: {
                    from: 3600,
                    to: 1500,
                    shape: 'exp'
                },
                q: 2.4
            },
            env: {
                a: 0.0018,
                d: 0.016
            },
        },
        {

            src: 'sine',
            dur: 0.07,
            gain: 0.75,
            freq: [
                [0, 520],
                [0.05, 260, 'exp'],
                [0.07, 240]
            ],
            phase: 0.25,
            env: {
                a: 0.0018,
                d: 0.045
            },
        },
        {

            src: 'noise',
            at: 0.055,
            dur: 0.012,
            gain: 0.4,
            filter: {
                type: 'bp',
                cut: {
                    from: 8500,
                    to: 5200,
                    shape: 'exp'
                },
                q: 1.5
            },
            env: {
                a: 0.0018,
                d: 0.008
            },
        },
        {

            src: 'sine',
            at: 0.055,
            dur: 0.565,
            gain: 0.62,
            freq: [
                [0, 1568 * 1.01],
                [0.012, 1568, 'exp'],
                [0.565, 1565]
            ],
            phase: 0.25,
            env: {
                a: 0.0025,
                d: 0.36
            },
        },
        {

            src: 'sine',
            at: 0.057,
            dur: 0.5,
            gain: 0.42,
            freq: [
                [0, 3150 * 1.006],
                [0.01, 3150, 'exp'],
                [0.5, 3146]
            ],
            phase: 0.25,
            fm: {
                src: 'sine',
                freq: 5.5,
                amount: {
                    from: 7,
                    to: 2
                }
            },
            env: {
                a: 0.0025,
                d: 0.26
            },
        },
        {

            src: 'sine',
            at: 0.058,
            dur: 0.32,
            gain: 0.24,
            freq: [
                [0, 4330],
                [0.32, 4322]
            ],
            phase: 0.25,
            env: {
                a: 0.0025,
                d: 0.16
            },
        },
    ],
    post: {
        hp: 200,
        lp: 14000,
        reverb: {
            decay: 0.45,
            size: 1.0,
            mix: 0.16
        }
    },

    play: {
        variants: 2,
        rate: 0.02,
        gain: 0.04,
        dedupe: 0.25,
        priority: 2,
        maxVoices: 2
    },
};
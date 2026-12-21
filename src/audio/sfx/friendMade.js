/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













const D5 = 587.33;
const FS5 = 739.99;
const A5 = 880.0;
const D6 = 1174.66;
const FS6 = 1479.98;
const FS7 = 2959.96;

export const sfx = {
    desc: 'friendMade — two voices scooping up into a D major chord, a sparkle on top',
    dur: 0.7,
    peak: 0.62,
    layers: [{

            src: 'noise',
            dur: 0.012,
            gain: 0.3,
            filter: {
                type: 'bp',
                cut: 4200,
                q: 1.2
            },
            env: {
                a: 0.0015,
                d: 0.009
            },
        },
        {

            src: 'tri',
            dur: 0.6,
            gain: 0.62,
            freq: [
                [0, D5],
                [0.07, A5, 'exp'],
                [0.6, A5 * 1.002]
            ],
            phase: 0.25,
            env: {
                a: 0.004,
                d: 0.46
            },
        },
        {

            src: 'sine',
            dur: 0.5,
            gain: 0.24,
            freq: [
                [0, D5 * 2],
                [0.07, A5 * 2, 'exp'],
                [0.5, A5 * 2]
            ],
            phase: 0.25,
            env: {
                a: 0.004,
                d: 0.32
            },
        },
        {

            src: 'sine',
            at: 0.02,
            dur: 0.56,
            gain: 0.6,
            freq: [
                [0, FS5],
                [0.07, D6, 'exp'],
                [0.56, D6 * 1.002]
            ],
            phase: 0.25,
            env: {
                a: 0.004,
                d: 0.42
            },
        },
        {

            src: 'sine',
            at: 0.1,
            dur: 0.42,
            gain: 0.32,
            freq: [
                [0, FS6 * 0.99],
                [0.012, FS6, 'exp'],
                [0.42, FS6]
            ],
            phase: 0.25,
            env: {
                a: 0.003,
                d: 0.34
            },
        },
        {

            src: 'pink',
            at: 0.1,
            dur: 0.42,
            gain: 0.12,
            filter: {
                type: 'bp',
                cut: {
                    from: 4000,
                    to: 9000,
                    shape: 'log'
                },
                q: 2
            },
            env: [
                [0, 0],
                [0.06, 1, 'log'],
                [0.42, 0, 'exp']
            ],
        },
        {

            src: 'sine',
            at: 0.16,
            dur: 0.16,
            gain: 0.1,
            freq: FS7,
            phase: 0.25,
            env: {
                a: 0.002,
                d: 0.12
            },
        },
    ],
    post: {
        hp: 180,
        lp: 13000,
        reverb: {
            decay: 0.4,
            size: 0.9,
            mix: 0.16
        }
    },
    play: {
        variants: 2,
        rate: 0.01,
        gain: 0.03,
        dedupe: 0.4,
        priority: 3,
        maxVoices: 1
    },
};
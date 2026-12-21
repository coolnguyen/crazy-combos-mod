/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















const E6 = 1318.5;
const B6 = 1975.5;

export const sfx = {
    desc: 'stimReady — a small glass chime, E up to B, no transient to flinch at',
    dur: 0.26,
    peak: 0.42,
    layers: [{



            src: 'noise',
            dur: 0.014,
            gain: 0.34,
            filter: {
                type: 'bp',
                cut: {
                    from: 6800,
                    to: 3600,
                    shape: 'exp'
                },
                q: 1.4
            },
            env: {
                a: 0.001,
                d: 0.009
            },
        },
        {


            src: 'sine',
            dur: 0.17,
            gain: 1,
            freq: [
                [0, E6 * 0.985],
                [0.014, E6, 'log'],
                [0.17, E6 * 1.008]
            ],
            phase: 0.25,
            env: {
                a: 0.004,
                d: 0.13
            },
        },
        {


            src: 'sine',
            at: 0.055,
            dur: 0.16,
            gain: 0.6,
            freq: [
                [0, B6 * 0.99],
                [0.016, B6, 'log'],
                [0.16, B6 * 1.01]
            ],
            phase: 0.25,
            env: {
                a: 0.004,
                d: 0.12
            },
        },
        {



            src: 'sine',
            at: 0.008,
            dur: 0.12,
            gain: 0.22,
            freq: [
                [0, E6 * 3.72],
                [0.12, E6 * 3.68]
            ],
            phase: 0.25,
            env: {
                a: 0.002,
                d: 0.085
            },
        },
        {



            src: 'pink',
            dur: 0.13,
            gain: 0.13,
            filter: {
                type: 'bp',
                cut: {
                    from: 1400,
                    to: 4200,
                    shape: 'log'
                },
                q: 1.8
            },
            env: [
                [0, 0],
                [0.02, 1, 'log'],
                [0.13, 0, 'exp']
            ],
        },
    ],


    post: {
        hp: 420,
        lp: 13000
    },


    play: {
        variants: 2,
        rate: 0.015,
        gain: 0.05,
        dedupe: 0.2,
        priority: 1,
        maxVoices: 2
    },
};
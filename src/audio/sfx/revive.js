/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















const C5 = 523.25;
const G5 = 783.99;
const C6 = 1046.5;

export const sfx = {
    desc: 'revive — soft chiff into a rising C-G fifth with an octave shimmer over it',
    dur: 0.34,
    peak: 0.6,
    layers: [{


            src: 'noise',
            dur: 0.02,
            gain: 0.5,
            filter: {
                type: 'bp',
                cut: {
                    from: 4200,
                    to: 1800,
                    shape: 'exp'
                },
                q: 1.1
            },
            env: {
                a: 0.0008,
                d: 0.01
            },
        },
        {



            src: 'tri',
            dur: 0.2,
            gain: 1,
            freq: [
                [0, C5 * 0.97],
                [0.012, C5, 'log'],
                [0.2, C5 * 1.01]
            ],
            phase: 0.25,
            env: {
                a: 0.0015,
                d: 0.16
            },
        },
        {


            src: 'tri',
            at: 0.07,
            dur: 0.19,
            gain: 0.55,
            freq: [
                [0, G5 * 0.985],
                [0.014, G5, 'log'],
                [0.19, G5 * 1.01]
            ],
            phase: 0.25,
            env: {
                a: 0.0018,
                d: 0.15
            },
        },
        {


            src: 'sine',
            at: 0.115,
            dur: 0.13,
            gain: 0.3,
            freq: [
                [0, C6],
                [0.13, C6 * 1.02]
            ],
            phase: 0.25,
            env: {
                a: 0.003,
                d: 0.1
            },
        },
        {



            src: 'pink',
            dur: 0.15,
            gain: 0.2,
            filter: {
                type: 'bp',
                cut: {
                    from: 700,
                    to: 2600,
                    shape: 'log'
                },
                q: 1.6
            },
            env: [
                [0, 0],
                [0.02, 1, 'log'],
                [0.15, 0, 'exp']
            ],
        },
    ],
    post: {
        hp: 180,
        lp: 11000
    },



    play: {
        variants: 2,
        rate: 0.02,
        gain: 0.05,
        dedupe: 0.25,
        priority: 3,
        maxVoices: 2
    },
};
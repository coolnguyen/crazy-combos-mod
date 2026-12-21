/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























const G3 = 196.0;
const D4 = 293.66;
const G4 = 392.0;

export const sfx = {
    desc: 'roundStart — soft mallet hit rising G-D-G with a bright air swell over it',
    dur: 0.36,
    peak: 0.6,
    layers: [{


            src: 'noise',
            dur: 0.016,
            gain: 0.7,
            filter: {
                type: 'bp',
                cut: {
                    from: 3400,
                    to: 1100,
                    shape: 'exp'
                },
                q: 1.0
            },





            env: {
                a: 0.0024,
                d: 0.009
            },
        },
        {




            src: 'sine',
            dur: 0.09,
            gain: 0.3,
            freq: [
                [0, G3 * 2.01],
                [0.09, G3 * 2]
            ],
            phase: 0.25,
            env: {
                a: 0.001,
                d: 0.07
            },
        },
        {




            src: 'tri',
            dur: 0.24,
            gain: 1,
            freq: [
                [0, G3 * 1.015],
                [0.02, G3, 'exp'],
                [0.24, G3 * 0.995]
            ],
            phase: 0.25,
            env: {
                a: 0.003,
                d: 0.19
            },
            drive: 1.6,
        },
        {
            src: 'tri',
            at: 0.075,
            dur: 0.2,
            gain: 0.5,
            freq: [
                [0, D4 * 1.01],
                [0.018, D4, 'exp'],
                [0.2, D4 * 0.996]
            ],
            phase: 0.25,
            env: {
                a: 0.0018,
                d: 0.16
            },
        },
        {


            src: 'sine',
            at: 0.14,
            dur: 0.17,
            gain: 0.34,
            freq: [
                [0, G4],
                [0.17, G4 * 1.006]
            ],
            phase: 0.25,
            env: {
                a: 0.0025,
                d: 0.14
            },
        },
        {




            src: 'pink',
            dur: 0.2,
            gain: 0.22,
            filter: {
                type: 'bp',
                cut: {
                    from: 600,
                    to: 3200,
                    shape: 'log'
                },
                q: 1.4
            },
            env: [
                [0, 0],
                [0.03, 1, 'log'],
                [0.2, 0, 'exp']
            ],
        },
    ],
    post: {
        hp: 120,
        lp: 12000
    },




    play: {
        variants: 2,
        rate: 0.015,
        gain: 0.04,
        dedupe: 0.5,
        priority: 3,
        maxVoices: 1
    },
};
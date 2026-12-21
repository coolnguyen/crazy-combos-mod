/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






















export const sfx = {
    desc: 'bullet deflected — bright inharmonic clang with a short sweetened ring',
    dur: 0.17,
    peak: 0.75,
    layers: [{


            src: 'noise',
            dur: 0.008,
            gain: 0.95,
            filter: {
                type: 'hp',
                cut: {
                    from: 3400,
                    to: 5200,
                    shape: 'lin'
                },
                q: 0.9
            },
            env: {
                a: 0.0002,
                d: 0.006
            },
        },
        {


            src: 'sine',
            dur: 0.16,
            gain: 1,
            phase: 0.25,
            freq: {
                from: 1240,
                to: 1150,
                shape: 'exp'
            },
            fm: {
                src: 'sine',
                freq: {
                    from: 1825,
                    to: 1693,
                    shape: 'exp'
                },
                amount: [
                    [0, 1400],
                    [0.04, 60, 'exp'],
                    [0.16, 10]
                ],
            },
            env: {
                a: 0.0006,
                d: 0.11
            },
            drive: 1.4,
        },
        {


            src: 'sine',
            at: 0.004,
            dur: 0.155,
            gain: 0.38,
            freq: {
                from: 3320,
                to: 3140,
                shape: 'exp'
            },
            env: {
                a: 0.002,
                d: 0.15
            },
        },
        {



            src: 'tri',
            dur: 0.05,
            gain: 0.6,
            phase: 0.25,
            freq: {
                from: 420,
                to: 150,
                shape: 'exp'
            },
            env: {
                a: 0.001,
                d: 0.035
            },
        },
    ],
    post: {
        drive: 1.15,
        hp: 240,
        reverb: {
            decay: 0.35,
            size: 0.8,
            mix: 0.14
        }
    },



    play: {
        variants: 3,
        rate: 0.05,
        gain: 0.06,
        dedupe: 0.1,
        priority: 3,
        maxVoices: 3
    },
};
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















export const sfx = {
    desc: 'cardHover — tiny bright tick rising 1150-1520 Hz, gone in 45 ms',
    dur: 0.045,
    peak: 0.45,
    layers: [{



            src: 'noise',
            dur: 0.01,
            gain: 0.62,
            filter: {
                type: 'bp',
                cut: {
                    from: 5400,
                    to: 2600,
                    shape: 'exp'
                },
                q: 1.3
            },
            env: {
                a: 0.0026,
                d: 0.006
            },
        },
        {



            src: 'sine',
            dur: 0.045,
            gain: 1,
            freq: {
                from: 1150,
                to: 1520,
                shape: 'log'
            },
            phase: 0.25,
            env: {
                a: 0.0028,
                d: 0.032
            },
        },
        {


            src: 'pink',
            dur: 0.028,
            gain: 0.16,
            filter: {
                type: 'bp',
                cut: {
                    from: 2600,
                    to: 4600,
                    shape: 'log'
                },
                q: 1.8
            },
            env: {
                a: 0.002,
                d: 0.018
            },
        },
    ],


    post: {
        hp: 500
    },





    play: {
        variants: 4,
        rate: 0.07,
        gain: 0.07,
        dedupe: 0.035,
        priority: 0,
        maxVoices: 3
    },
};
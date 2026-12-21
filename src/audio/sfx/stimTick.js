/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















const BODY = 330;

export const sfx = {
    desc: 'stimTick — a soft liquid push into a click at the end of the travel',
    dur: 0.14,
    peak: 0.55,
    layers: [{


            src: 'tri',
            dur: 0.08,
            gain: 1,
            freq: [
                [0, BODY * 1.45],
                [0.02, BODY, 'exp'],
                [0.08, BODY * 0.82, 'exp']
            ],
            phase: 0.25,
            env: {
                a: 0.0022,
                d: 0.055
            },
        },
        {


            src: 'noise',
            dur: 0.045,
            gain: 0.34,
            filter: {
                type: 'lp',
                cut: {
                    from: 2100,
                    to: 560,
                    shape: 'exp'
                },
                q: 1.3
            },
            env: [
                [0, 0],
                [0.004, 1],
                [0.045, 0, 'exp']
            ],
        },
        {


            src: 'noise',
            at: 0.055,
            dur: 0.018,
            gain: 0.5,
            filter: {
                type: 'bp',
                cut: {
                    from: 4600,
                    to: 2600,
                    shape: 'exp'
                },
                q: 2.1
            },
            env: {
                a: 0.0006,
                d: 0.012
            },
        },
        {


            src: 'sine',
            at: 0.056,
            dur: 0.05,
            gain: 0.36,
            freq: [
                [0, 1420],
                [0.05, 1690, 'log']
            ],
            phase: 0.25,
            env: {
                a: 0.001,
                d: 0.034
            },
        },
    ],


    post: {
        hp: 190,
        lp: 9500
    },


    play: {
        variants: 4,
        rate: 0.03,
        gain: 0.07,
        dedupe: 0.05,
        priority: 2,
        maxVoices: 4
    },
};
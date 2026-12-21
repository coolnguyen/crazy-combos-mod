/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















































export const sfx = {
    desc: 'dry fire — empty-chamber click, sear tick and hammer clack, no pitch, no body',
    dur: 0.032,
    peak: 0.45,
    layers: [{
            src: 'noise',
            dur: 0.006,
            gain: 0.7,
            filter: {
                type: 'hp',
                cut: 2800,
                q: 0.7
            },
            env: {
                a: 0.0002,
                d: 0.004
            },
        },
        {


            src: 'noise',
            at: 0.0045,
            dur: 0.018,
            gain: 1,
            filter: {
                type: 'bp',
                cut: {
                    from: 2100,
                    to: 1300,
                    shape: 'exp'
                },
                q: 3.2
            },
            env: {
                a: 0.0003,
                d: 0.009
            },
            vary: {
                freq: 0.05,
                gain: 0.08,
                at: 0.0012
            },
        },
        {
            src: 'noise',
            at: 0.005,
            dur: 0.026,
            gain: 0.35,
            filter: {
                type: 'lp',
                cut: {
                    from: 900,
                    to: 260,
                    shape: 'exp'
                },
                q: 0.8
            },
            env: {
                a: 0.0006,
                d: 0.018
            },
        },
    ],
    post: {
        drive: 1.2,
        hp: 260,
        lp: 7500
    },
    play: {
        variants: 4,
        rate: 0.09,
        gain: 0.1,
        dedupe: 0.1,
        priority: 0,
        maxVoices: 2
    },
};
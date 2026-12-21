/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


















export const sfx = {
    desc: 'a blob dies — wet burst, splattering pitch drop, falling doom tone',
    dur: 0.40,
    peak: 0.95,
    layers: [{


            src: 'noise',
            dur: 0.045,
            gain: 1,
            filter: {
                type: 'lp',
                cut: {
                    from: 6000,
                    to: 600,
                    shape: 'exp'
                },
                q: 1.2
            },
            env: {
                a: 0.0004,
                d: 0.038
            },
        },
        {



            src: 'saw',
            dur: 0.2,
            gain: 0.95,
            freq: [
                [0, 480],
                [0.06, 48, 'exp'],
                [0.2, 36]
            ],
            filter: {
                type: 'lp',
                cut: {
                    from: 3200,
                    to: 260,
                    shape: 'exp'
                },
                q: 1
            },
            env: {
                a: 0.0012,
                d: 0.13
            },
            drive: 3.4,
        },
        {



            src: 'tri',
            at: 0.02,
            dur: 0.33,
            gain: 0.5,
            freq: {
                from: 620,
                to: 130,
                shape: 'exp'
            },
            env: {
                a: 0.01,
                d: 0.3
            },
            drive: 1.4,
        },
        {

            src: 'sine',
            dur: 0.22,
            gain: 0.7,
            phase: 0.25,
            freq: {
                from: 110,
                to: 34,
                shape: 'exp'
            },
            env: {
                a: 0.003,
                d: 0.17
            },
        },
        {


            src: 'pink',
            at: 0.01,
            dur: 0.3,
            gain: 0.6,
            filter: {
                type: 'lp',
                cut: {
                    from: 4000,
                    to: 220,
                    shape: 'exp'
                },
                q: 0.8
            },
            env: {
                a: 0.004,
                d: 0.25
            },
        },
    ],



    post: {
        drive: 1.2,
        hp: 32,
        reverb: {
            decay: 0.5,
            size: 1.2,
            mix: 0.18
        }
    },



    play: {
        variants: 2,
        rate: 0.04,
        gain: 0.05,
        dedupe: 0.3,
        priority: 4,
        maxVoices: 2
    },
};
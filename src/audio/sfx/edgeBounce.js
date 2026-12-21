/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















export const sfx = {
    desc: 'block-bounce off the edge — rubbery compress, then a rising launch',
    dur: 0.13,
    peak: 0.6,
    layers: [{




            src: 'noise',
            dur: 0.012,
            gain: 1.25,
            filter: {
                type: 'bp',
                cut: {
                    from: 1700,
                    to: 3800,
                    shape: 'log'
                },
                q: 1.8
            },
            env: {
                a: 0.0004,
                d: 0.01
            },
        },
        {


            src: 'tri',
            dur: 0.026,
            gain: 0.8,
            phase: 0.25,
            freq: {
                from: 380,
                to: 175,
                shape: 'exp'
            },
            env: {
                a: 0.0008,
                d: 0.02
            },
            drive: 1.8,
        },
        {




            src: 'tri',
            at: 0.014,
            dur: 0.095,
            gain: 1,
            freq: {
                from: 330,
                to: 1180,
                shape: 'log'
            },
            fm: {
                src: 'sine',
                freq: {
                    from: 495,
                    to: 1770,
                    shape: 'log'
                },
                amount: {
                    from: 90,
                    to: 20,
                    shape: 'exp'
                }
            },
            env: {
                a: 0.003,
                d: 0.08
            },
            drive: 1.5,
        },
        {


            src: 'sine',
            at: 0.016,
            dur: 0.08,
            gain: 0.44,
            freq: {
                from: 660,
                to: 2360,
                shape: 'log'
            },
            env: {
                a: 0.006,
                d: 0.06
            },
        },
    ],
    post: {
        drive: 1.05,
        hp: 170
    },


    play: {
        variants: 3,
        rate: 0.07,
        gain: 0.07,
        dedupe: 0.14,
        priority: 1,
        maxVoices: 2
    },
};
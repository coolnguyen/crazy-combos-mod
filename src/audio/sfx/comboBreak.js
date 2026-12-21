/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















export const sfx = {
    desc: 'streak lost — a falling, closing scrape; the inverse of comboStep',
    dur: 0.3,
    peak: 0.6,
    layers: [{



            src: 'tri',
            dur: 0.3,
            gain: 1,
            freq: [
                [0, 540],
                [0.05, 300, 'exp'],
                [0.3, 92, 'exp']
            ],
            filter: {
                type: 'lp',
                cut: {
                    from: 3400,
                    to: 680,
                    shape: 'exp'
                },
                q: 0.8
            },
            env: {
                a: 0.002,
                d: 0.155
            },
            drive: 1.6,
        },
        {

            src: 'sine',
            dur: 0.26,
            gain: 0.5,
            phase: 0.25,
            freq: [
                [0, 268],
                [0.26, 58, 'exp']
            ],
            env: {
                a: 0.0012,
                d: 0.115
            },
        },
        {


            src: 'pink',
            at: 0.004,
            dur: 0.15,
            gain: 0.3,
            filter: {
                type: 'bp',
                cut: {
                    from: 2300,
                    to: 520,
                    shape: 'exp'
                },
                q: 1.3
            },
            env: {
                a: 0.003,
                d: 0.075
            },
        },
    ],
    post: {
        drive: 1.2,
        hp: 55
    },



    play: {
        variants: 2,
        rate: 0.03,
        gain: 0.06,
        dedupe: 0.12,
        priority: 3,
        maxVoices: 2
    },
};
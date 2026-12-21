/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















export const sfx = {
    desc: 'wave — soft outward energy pulse, body dropping under a darkening noise ring',
    dur: 0.15,
    peak: 0.45,
    layers: [{



            src: 'noise',
            dur: 0.014,
            gain: 0.75,
            filter: {
                type: 'bp',
                cut: {
                    from: 3400,
                    to: 1600,
                    shape: 'exp'
                },
                q: 1.2
            },
            env: {
                a: 0.0006,
                d: 0.008
            },
        },
        {



            src: 'sine',
            dur: 0.1,
            gain: 1,
            freq: [
                [0, 540],
                [0.055, 160, 'exp']
            ],
            phase: 0.25,
            env: {
                a: 0.001,
                d: 0.075
            },
        },
        {



            src: 'pink',
            dur: 0.12,
            gain: 0.42,
            filter: {
                type: 'bp',
                cut: {
                    from: 2000,
                    to: 450,
                    shape: 'exp'
                },
                q: 1.5
            },
            env: [
                [0, 0],
                [0.008, 1, 'log'],
                [0.12, 0, 'exp']
            ],
        },
    ],
    post: {
        drive: 1.15,
        hp: 110
    },





    play: {
        variants: 4,
        rate: 0.05,
        gain: 0.07,
        dedupe: 0.085,
        priority: 1,
        maxVoices: 3
    },
};
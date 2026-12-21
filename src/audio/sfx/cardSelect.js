/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























export const sfx = {
    desc: 'cardSelect — snap into a bright two-note rise, 1050 -> 1760 Hz, 0.15 s',
    dur: 0.15,
    peak: 0.6,
    layers: [{





            src: 'noise',
            dur: 0.016,
            gain: 0.68,
            filter: {
                type: 'bp',
                cut: {
                    from: 4200,
                    to: 1500,
                    shape: 'exp'
                },
                q: 1.1
            },
            env: {
                a: 0.0025,
                d: 0.01
            },
        },
        {




            src: 'tri',
            dur: 0.14,
            gain: 1,
            freq: [
                [0, 1050],
                [0.04, 1300, 'exp'],
                [0.12, 1760, 'log']
            ],
            phase: 0.25,



            env: {
                a: 0.0028,
                d: 0.13
            },
        },
        {



            src: 'sine',
            dur: 0.05,
            gain: 0.42,
            freq: [
                [0, 525],
                [0.05, 440, 'exp']
            ],
            phase: 0.25,
            env: {
                a: 0.002,
                d: 0.038
            },
        },
        {





            src: 'pink',
            at: 0.042,
            dur: 0.105,
            gain: 0.24,
            filter: {
                type: 'bp',
                cut: {
                    from: 2800,
                    to: 5600,
                    shape: 'log'
                },
                q: 2.0
            },
            env: [
                [0, 0],
                [0.028, 1, 'log'],
                [0.105, 0, 'exp']
            ],
        },
    ],




    post: {
        hp: 280,
        lp: 14000
    },



    play: {
        variants: 3,
        rate: 0.03,
        gain: 0.05,
        dedupe: 0.2,
        priority: 3,
        maxVoices: 2
    },
};
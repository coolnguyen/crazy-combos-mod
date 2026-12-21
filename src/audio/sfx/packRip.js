/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















export const sfx = {
    desc: 'packRip — one fibre of foil letting go, 2400 -> 6200 Hz, 0.055 s',
    dur: 0.055,
    peak: 0.45,
    layers: [{


            src: 'noise',
            dur: 0.022,
            gain: 1,
            filter: {
                type: 'bp',
                cut: {
                    from: 2400,
                    to: 6200,
                    shape: 'log'
                },
                q: 2.2
            },
            env: {
                a: 0.0015,
                d: 0.02
            },
        },
        {



            src: 'pink',
            dur: 0.05,
            gain: 0.34,
            bits: 6,
            filter: {
                type: 'hp',
                cut: 1400,
                q: 0.7
            },
            env: [
                [0, 0.9],
                [0.05, 0, 'exp']
            ],
        },
    ],


    post: {
        hp: 900,
        lp: 15000
    },



    play: {
        variants: 4,
        rate: 0.12,
        gain: 0.1,
        dedupe: 0.028,
        priority: 1,
        maxVoices: 3
    },
};
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


















export const sfx = {
    desc: 'body scuffing the death edge — dull dry scrape, no ring, no weight',
    dur: 0.075,
    peak: 0.45,
    layers: [{




            src: 'noise',
            dur: 0.055,
            gain: 1,
            filter: {
                type: 'bp',
                cut: {
                    from: 980,
                    to: 360,
                    shape: 'exp'
                },
                q: 2.2
            },
            env: {
                a: 0.001,
                d: 0.042
            },
        },
        {


            src: 'tri',
            dur: 0.045,
            gain: 0.62,
            phase: 0.25,
            freq: {
                from: 240,
                to: 130,
                shape: 'exp'
            },
            env: {
                a: 0.0012,
                d: 0.03
            },
            drive: 1.6,
        },
        {

            src: 'pink',
            at: 0.004,
            dur: 0.05,
            gain: 0.45,
            filter: {
                type: 'lp',
                cut: {
                    from: 900,
                    to: 320,
                    shape: 'exp'
                },
                q: 0.7
            },
            env: {
                a: 0.004,
                d: 0.038
            },
        },
    ],


    post: {
        hp: 150,
        lp: 1500
    },



    play: {
        variants: 4,
        rate: 0.09,
        gain: 0.09,
        dedupe: 0.14,
        priority: 0,
        maxVoices: 2
    },
};
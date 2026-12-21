/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















export const sfx = {
    desc: 'bullet into a body — dull snap, pitched thock, wet squelch, sub weight',
    dur: 0.12,
    peak: 0.75,
    layers: [{
            src: 'noise',
            dur: 0.012,
            gain: 1.15,
            filter: {
                type: 'bp',
                cut: {
                    from: 2400,
                    to: 900,
                    shape: 'exp'
                },
                q: 1.1
            },
            env: {
                a: 0.0003,
                d: 0.009
            },
        },
        {


            src: 'sine',
            dur: 0.1,
            gain: 1,
            phase: 0.25,
            freq: [
                [0, 330],
                [0.03, 84, 'exp'],
                [0.1, 62]
            ],
            env: {
                a: 0.0008,
                d: 0.055
            },
            drive: 2.2,
        },
        {


            src: 'pink',
            at: 0.002,
            dur: 0.07,
            gain: 0.55,
            filter: {
                type: 'bp',
                cut: {
                    from: 1700,
                    to: 420,
                    shape: 'exp'
                },
                q: 1.6
            },
            env: {
                a: 0.002,
                d: 0.055
            },
        },
        {
            src: 'sine',
            dur: 0.12,
            gain: 0.42,
            phase: 0.25,
            freq: {
                from: 120,
                to: 52,
                shape: 'exp'
            },
            env: {
                a: 0.004,
                d: 0.07
            },
        },
    ],
    post: {
        drive: 1.15,
        hp: 40
    },


    play: {
        variants: 4,
        rate: 0.07,
        gain: 0.08,
        dedupe: 0.035,
        priority: 3,
        maxVoices: 4
    },
};
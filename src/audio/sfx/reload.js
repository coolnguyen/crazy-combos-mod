/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















const CLACK = 0.125;

export const sfx = {
    desc: 'reload — bright mag-release click, then a lower seated clack with a spring rattle',
    dur: 0.3,
    peak: 0.45,
    layers: [

        {
            src: 'noise',
            dur: 0.012,
            gain: 1,
            filter: {
                type: 'hp',
                cut: 3200,
                q: 0.9
            },
            env: {
                a: 0.0003,
                d: 0.006
            },
        },
        {



            src: 'square',
            dur: 0.035,
            gain: 0.45,
            freq: [
                [0, 1150],
                [0.025, 430, 'exp']
            ],
            env: {
                a: 0.0005,
                d: 0.022
            },
            filter: {
                type: 'bp',
                cut: {
                    from: 2600,
                    to: 1500,
                    shape: 'exp'
                },
                q: 3.2
            },
        },


        {
            src: 'noise',
            at: CLACK,
            dur: 0.022,
            gain: 0.7,
            filter: {
                type: 'bp',
                cut: {
                    from: 2200,
                    to: 1100,
                    shape: 'exp'
                },
                q: 1.3
            },
            env: {
                a: 0.0006,
                d: 0.013
            },
        },
        {



            src: 'tri',
            at: CLACK,
            dur: 0.07,
            gain: 0.62,
            freq: [
                [0, 430],
                [0.045, 145, 'exp']
            ],
            env: {
                a: 0.0012,
                d: 0.05
            },
            drive: 2.1,
        },





        {
            src: 'pink',
            at: CLACK + 0.016,
            dur: 0.085,
            gain: 0.16,
            bits: 6,
            filter: {
                type: 'bp',
                cut: {
                    from: 3000,
                    to: 1250,
                    shape: 'exp'
                },
                q: 2.6
            },
            env: {
                a: 0.004,
                d: 0.07
            },
        },
    ],
    post: {
        drive: 1.25,
        hp: 200
    },



    play: {
        variants: 4,
        rate: 0.045,
        gain: 0.06,
        dedupe: 0.12,
        priority: 2,
        maxVoices: 3
    },
};
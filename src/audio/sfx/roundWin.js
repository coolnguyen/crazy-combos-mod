/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























const A4 = 440.0;
const CS5 = 554.37;
const E5 = 659.26;
const A5 = 880.0;

export const sfx = {
    desc: 'roundWin — bright chime rising A-C#-E-A over a short room tail',
    dur: 0.5,
    peak: 0.6,
    layers: [{




            src: 'noise',
            dur: 0.018,
            gain: 0.5,
            filter: {
                type: 'bp',
                cut: {
                    from: 5200,
                    to: 2100,
                    shape: 'exp'
                },
                q: 1.1
            },
            env: {
                a: 0.0026,
                d: 0.012
            },
        },
        {



            src: 'tri',
            dur: 0.3,
            gain: 1,
            freq: [
                [0, A4 * 1.012],
                [0.018, A4, 'exp'],
                [0.3, A4 * 0.997]
            ],
            phase: 0.25,
            env: {
                a: 0.003,
                d: 0.24
            },
        },
        {


            src: 'sine',
            at: 0.07,
            dur: 0.26,
            gain: 0.6,
            freq: [
                [0, CS5 * 1.008],
                [0.016, CS5, 'exp'],
                [0.26, CS5 * 0.998]
            ],
            phase: 0.25,
            env: {
                a: 0.0025,
                d: 0.21
            },
        },
        {
            src: 'sine',
            at: 0.135,
            dur: 0.24,
            gain: 0.44,
            freq: [
                [0, E5 * 1.006],
                [0.014, E5, 'exp'],
                [0.24, E5 * 0.998]
            ],
            phase: 0.25,
            env: {
                a: 0.0025,
                d: 0.19
            },
        },
        {



            src: 'sine',
            at: 0.2,
            dur: 0.25,
            gain: 0.3,
            freq: [
                [0, A5],
                [0.25, A5 * 1.004]
            ],
            phase: 0.25,
            env: {
                a: 0.003,
                d: 0.2
            },
        },
        {



            src: 'pink',
            dur: 0.24,
            gain: 0.16,
            filter: {
                type: 'bp',
                cut: {
                    from: 900,
                    to: 4400,
                    shape: 'log'
                },
                q: 1.5
            },
            env: [
                [0, 0],
                [0.025, 1, 'log'],
                [0.24, 0, 'exp']
            ],
        },
    ],


    post: {
        hp: 150,
        lp: 13000,
        reverb: {
            decay: 0.32,
            size: 0.85,
            mix: 0.15
        }
    },



    play: {
        variants: 2,
        rate: 0.012,
        gain: 0.04,
        dedupe: 0.5,
        priority: 3,
        maxVoices: 1
    },
};
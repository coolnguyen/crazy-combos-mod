/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















const C5 = 523.25;
const E5 = 659.26;
const G5 = 783.99;
const C6 = 1046.5;
const E6 = 1318.51;


const note = (at, f, gain, dur) => ({
    src: 'sine',
    at,
    dur,
    gain,
    freq: [
        [0, f * 1.012],
        [0.016, f, 'exp'],
        [dur, f * 0.998]
    ],
    phase: 0.25,
    env: {
        a: 0.0026,
        d: dur * 0.85
    },
});

export const sfx = {
    desc: 'levelUp — struck-bar run C-E-G-C-E climbing into a held shimmer',
    dur: 0.95,
    peak: 0.75,
    layers: [{

            src: 'noise',
            dur: 0.02,
            gain: 0.55,
            filter: {
                type: 'bp',
                cut: {
                    from: 6000,
                    to: 2400,
                    shape: 'exp'
                },
                q: 1.1
            },
            env: {
                a: 0.0026,
                d: 0.013
            },
        },
        {

            src: 'tri',
            dur: 0.32,
            gain: 1,
            freq: [
                [0, C5 * 1.012],
                [0.018, C5, 'exp'],
                [0.32, C5 * 0.997]
            ],
            phase: 0.25,
            env: {
                a: 0.003,
                d: 0.26
            },
        },
        note(0.065, E5, 0.72, 0.28),
        note(0.13, G5, 0.6, 0.28),
        note(0.195, C6, 0.52, 0.34),

        note(0.27, E6, 0.46, 0.62),
        {

            src: 'sine',
            at: 0.27,
            dur: 0.6,
            gain: 0.22,
            freq: [
                [0, C6],
                [0.6, C6 * 1.003]
            ],
            phase: 0.25,
            env: [
                [0, 0],
                [0.02, 1],
                [0.6, 0, 'exp']
            ],
        },
        {

            src: 'pink',
            at: 0.05,
            dur: 0.7,
            gain: 0.2,
            filter: {
                type: 'bp',
                cut: {
                    from: 1200,
                    to: 7000,
                    shape: 'log'
                },
                q: 2.2
            },
            env: [
                [0, 0],
                [0.18, 1, 'log'],
                [0.7, 0, 'exp']
            ],
        },
    ],
    post: {
        hp: 160,
        lp: 14000,
        reverb: {
            decay: 0.4,
            size: 0.9,
            mix: 0.16
        }
    },

    play: {
        variants: 2,
        rate: 0.01,
        gain: 0.03,
        dedupe: 0.3,
        priority: 3,
        maxVoices: 2
    },
};
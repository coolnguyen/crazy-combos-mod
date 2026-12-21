/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











const G5 = 783.99;
const C6 = 1046.5;
const E6 = 1318.51;

const pluck = (at, f, gain, dur) => ({
    src: 'sine',
    at,
    dur,
    gain,
    freq: [
        [0, f * 0.985],
        [0.012, f, 'exp'],
        [dur, f * 1.002]
    ],
    phase: 0.25,
    env: {
        a: 0.0026,
        d: dur * 0.75
    },
});

export const sfx = {
    desc: 'partyJoin — bubble pop into a quick rising G5-C6-E6 run',
    dur: 0.55,
    peak: 0.65,
    layers: [{

            src: 'sine',
            dur: 0.04,
            gain: 0.7,
            freq: {
                from: 380,
                to: 1500,
                shape: 'exp'
            },
            phase: 0.25,
            env: {
                a: 0.0026,
                d: 0.03
            },
        },
        {
            src: 'noise',
            dur: 0.012,
            gain: 0.35,
            filter: {
                type: 'bp',
                cut: {
                    from: 4800,
                    to: 2400,
                    shape: 'exp'
                },
                q: 1.3
            },
            env: {
                a: 0.0026,
                d: 0.008
            },
        },
        {

            src: 'tri',
            at: 0.035,
            dur: 0.2,
            gain: 0.5,
            freq: [
                [0, G5 * 0.99],
                [0.015, G5, 'exp'],
                [0.2, G5]
            ],
            phase: 0.25,
            env: {
                a: 0.003,
                d: 0.15
            },
        },
        pluck(0.035, G5, 0.8, 0.18),
        pluck(0.1, C6, 0.72, 0.2),
        pluck(0.165, E6, 0.66, 0.36),
        {

            src: 'pink',
            at: 0.16,
            dur: 0.32,
            gain: 0.14,
            filter: {
                type: 'bp',
                cut: {
                    from: 3000,
                    to: 7500,
                    shape: 'log'
                },
                q: 2
            },
            env: [
                [0, 0],
                [0.05, 1, 'log'],
                [0.32, 0, 'exp']
            ],
        },
    ],
    post: {
        hp: 200,
        lp: 14000,
        reverb: {
            decay: 0.32,
            size: 0.8,
            mix: 0.12
        }
    },
    play: {
        variants: 2,
        rate: 0.015,
        gain: 0.03,
        dedupe: 0.25,
        priority: 3,
        maxVoices: 2
    },
};
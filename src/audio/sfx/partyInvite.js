/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












const E6 = 1318.51;
const C6 = 1046.5;
const G5 = 783.99;

const bar = (at, f, gain, dur) => ({
    src: 'sine',
    at,
    dur,
    gain,
    freq: [
        [0, f * 1.01],
        [0.014, f, 'exp'],
        [dur, f * 0.998]
    ],
    phase: 0.25,
    env: {
        a: 0.0026,
        d: dur * 0.8
    },
});

export const sfx = {
    desc: 'partyInvite — two-note doorbell E6 then C6, a knock that waits',
    dur: 0.62,
    peak: 0.6,
    layers: [{

            src: 'noise',
            dur: 0.016,
            gain: 0.5,
            filter: {
                type: 'bp',
                cut: {
                    from: 6500,
                    to: 3000,
                    shape: 'exp'
                },
                q: 1.2
            },
            env: {
                a: 0.0026,
                d: 0.011
            },
        },
        bar(0, E6, 1, 0.3),

        bar(0, G5, 0.22, 0.22),
        {

            src: 'noise',
            at: 0.15,
            dur: 0.014,
            gain: 0.3,
            filter: {
                type: 'bp',
                cut: {
                    from: 5200,
                    to: 2600,
                    shape: 'exp'
                },
                q: 1.2
            },
            env: {
                a: 0.0026,
                d: 0.01
            },
        },
        bar(0.15, C6, 0.86, 0.46),
        bar(0.15, C6 / 2, 0.18, 0.4),
    ],
    post: {
        hp: 260,
        lp: 13000,
        reverb: {
            decay: 0.35,
            size: 0.8,
            mix: 0.14
        }
    },

    play: {
        variants: 2,
        rate: 0.01,
        gain: 0.03,
        dedupe: 0.4,
        priority: 3,
        maxVoices: 1
    },
};
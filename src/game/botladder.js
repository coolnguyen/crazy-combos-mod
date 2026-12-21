/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


























import {
    mulberry32,
    clamp
} from '../shared.js';

















































const tac = (t) => ({
    go: t,
    micro: t,
    shot: t
});

export const RUNGS = [{
        id: 'r0',
        weights: 'ppo-v7.json',
        skill: 0.05,
        temp: tac(8),
        hold: 7,
        elo: 1045
    },
    {
        id: 'r1',
        weights: 'ppo-v7.json',
        skill: 0.05,
        temp: 1,
        hold: 0,
        elo: 1115
    },
    {
        id: 'r2',
        weights: 'ppo-v7.json',
        skill: 0.20,
        temp: 1,
        hold: 0,
        elo: 1185
    },
    {
        id: 'r3',
        weights: 'ppo-v7.json',
        skill: 0.35,
        temp: 1,
        hold: 0,
        elo: 1240
    },
    {
        id: 'r4',
        weights: 'ppo-v7.json',
        skill: 0.50,
        temp: 1,
        hold: 0,
        elo: 1295
    },
    {
        id: 'r5',
        weights: 'ppo-v7.json',
        skill: 0.90,
        temp: 1,
        hold: 0,
        elo: 1335
    },
];




























const RUNG_LO = RUNGS[0];
const RUNG_MID = RUNGS[Math.floor((RUNGS.length - 1) / 2)];
const RUNG_HI = RUNGS[RUNGS.length - 1];
const elo = (r) => Math.round(r.elo);




const N_ = (s) => s;

export const SANDBOX_TIERS = [{
        id: 'noarms',
        label: N_('NO ARMS'),
        rung: RUNG_LO.id,
        noArms: true,
        blurb: N_('MOVES AND DODGES, NEVER SHOOTS')
    },
    {
        id: 'easy',
        label: N_('EASY'),
        rung: RUNG_LO.id,
        elo: elo(RUNG_LO),
        blurb: N_('~{elo} ELO')
    },
    {
        id: 'medium',
        label: N_('MEDIUM'),
        rung: RUNG_MID.id,
        elo: elo(RUNG_MID),
        blurb: N_('~{elo} ELO')
    },
    {
        id: 'hard',
        label: N_('HARD'),
        rung: RUNG_HI.id,
        elo: elo(RUNG_HI),
        blurb: N_('~{elo} ELO — THE TOP MATCHMADE RUNG')
    },
    {
        id: 'extreme',
        label: N_('EXTREME'),
        rung: RUNG_HI.id,
        max: true,
        blurb: N_('NO PARITY EASING')
    },
    {
        id: 'inhuman',
        label: N_('INHUMAN'),
        rung: RUNG_HI.id,
        max: true,
        unleash: true,
        blurb: N_('NO JITTER, NO REACTION TIME, PERFECT BLOCKS')
    },
];

export const SANDBOX_TIER_IDS = SANDBOX_TIERS.map((t) => t.id);


export function sandboxTier(id) {
    return SANDBOX_TIERS.find((t) => t.id === id) || SANDBOX_TIERS[2];
}





export function sandboxTierTest(id) {
    const tier = sandboxTier(id);
    const rung = RUNGS.find((r) => r.id === tier.rung) || RUNGS[3];



    return {
        rung: rung.id,
        weights: rung.weights,
        skill: tier.max ? 'max' : String(rung.skill),
        archetype: '',
        picks: [],
        noArms: !!tier.noArms,
        unleash: !!tier.unleash,
        sandbox: true,
    };
}

export const ELO_LO = RUNGS[0].elo;
export const ELO_HI = RUNGS[RUNGS.length - 1].elo;















export const EXT_RUNGS = [{
        id: 'r-2',
        rx: -2,
        ease: [0.85, 0.85],
        elo: 844
    },
    {
        id: 'r-1',
        rx: -1,
        ease: [0.40, 0.60],
        elo: 935
    },
];

export function extRung(rx) {
    return EXT_RUNGS.find((r) => r.rx === rx) || null;
}




export function ladderOf(ext = false) {
    const base = RUNGS.map((r, index) => ({
        index,
        elo: r.elo
    }));
    return ext ? EXT_RUNGS.map((r) => ({
        index: r.rx,
        elo: r.elo
    })).concat(base) : base;
}


function gauss(r) {
    let u = 0;
    while (u <= 1e-12) u = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}






export function rungIndexFromSeed(seed) {
    const r = mulberry32((((seed >>> 0) ^ 0x7f4a7c15) >>> 0) || 0x9e3779b9);
    r();
    const mid = (RUNGS.length - 1) / 2;
    return clamp(Math.round(mid + gauss(r) * (RUNGS.length / 5)), 0, RUNGS.length - 1);
}
export function rungFromSeed(seed) {
    return RUNGS[rungIndexFromSeed(seed)];
}


export function rungNearest(elo) {
    let best = 0;
    for (let i = 1; i < RUNGS.length; i++)
        if (Math.abs(RUNGS[i].elo - elo) < Math.abs(RUNGS[best].elo - elo)) best = i;
    return best;
}





export function targetElo(playerElo, form = '', rng = Math.random) {
    const r = typeof rng === 'function' ? rng : Math.random;
    const u = r();

    if (u < 0.08) return playerElo - 300 - r() * 120;
    if (u < 0.14) return playerElo + 230 + r() * 120;

    let t = playerElo - 25 + clamp(gauss(r) * 90, -220, 220);
    const tail = String(form || '').slice(-3);
    if (tail.endsWith('LL')) t -= 70;
    if (tail === 'WWW') t += 60;
    return t;
}




export function pickRung(playerElo, form = '', rng = Math.random) {
    const index = rungNearest(targetElo(playerElo, form, rng));
    return {
        index,
        rung: RUNGS[index]
    };
}






export function seedForRung(index, rng = Math.random) {
    const r = typeof rng === 'function' ? rng : Math.random;
    for (let i = 0; i < 3000; i++) {
        const s = (r() * 0x100000000) >>> 0;
        if (s && rungIndexFromSeed(s) === index) return s;
    }
    return null;
}


export function expected(a, b) {
    return 1 / (1 + Math.pow(10, (b - a) / 400));
}
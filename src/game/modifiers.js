/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


















import {
    N_
} from '../i18n.js';

export const SPIN_NONE_P = 0.40;
export const DOUBLE_SPIN_P = 0.20;


export const TIERS = {
    none: {
        name: '',
        colour: '#5c5c68'
    },
    common: {
        name: N_('COMMON'),
        colour: '#4b69ff'
    },
    uncommon: {
        name: N_('UNCOMMON'),
        colour: '#8847ff'
    },
    rare: {
        name: N_('RARE'),
        colour: '#d32ce6'
    },
    ultra: {
        name: N_('ULTRA RARE'),
        colour: '#e4ae39'
    },
};






export const MODIFIERS = [

    {
        key: 'halfdmg',
        name: N_('HALF DAMAGE'),
        blurb: N_('EVERYTHING HITS SOFTER'),
        letter: 'H',
        tier: 'common',
        w: 0,
        spin: false,
        custom: true
    },
    {
        key: 'oneammo',
        name: N_('ONE AMMO'),
        blurb: N_('ONE SHOT PER MAG'),
        letter: 'A',
        tier: 'uncommon',
        w: 2.5,
        spin: true,
        custom: true
    },
    {
        key: 'instareload',
        name: N_('INSTANT RELOAD'),
        blurb: N_('RELOADS IN A BLINK'),
        letter: 'I',
        tier: 'common',
        w: 4.5,
        spin: true,
        custom: true
    },
    {
        key: 'doublehp',
        name: N_('DOUBLE HEALTH'),
        blurb: N_('TWICE THE HEALTH'),
        letter: 'P',
        tier: 'common',
        w: 4.5,
        spin: true,
        custom: true
    },
    {
        key: 'doublecards',
        name: N_('DOUBLE CARDS'),
        blurb: N_('PICK TWICE EVERY TIME'),
        letter: 'C',
        tier: 'uncommon',
        w: 2.5,
        spin: true,
        custom: true
    },
    {
        key: 'luck',
        name: N_('LUCKY CARDS'),
        blurb: N_('RARER CARDS SHOW UP'),
        letter: 'L',
        tier: 'uncommon',
        w: 0,
        spin: false,
        custom: true
    },
    {
        key: 'lowgrav',
        name: N_('MOON GRAVITY'),
        blurb: N_('FLOATY JUMPS'),
        letter: 'G',
        tier: 'common',
        w: 4.5,
        spin: true,
        custom: true
    },

    {
        key: 'doublespeed',
        name: N_('DOUBLE SPEED'),
        blurb: N_('RUN TWICE AS FAST'),
        letter: 'S',
        tier: 'common',
        w: 4.5,
        spin: true,
        custom: true
    },
    {
        key: 'noreload',
        name: N_('NO RELOAD'),
        blurb: N_('INFINITE AMMO'),
        letter: 'R',
        tier: 'common',
        w: 4.5,
        spin: true,
        custom: true
    },
    {
        key: 'noblock',
        name: N_('NO BLOCK'),
        blurb: N_('SHIELDS ARE OFF'),
        letter: 'B',
        tier: 'common',
        w: 4.5,
        spin: true,
        custom: true
    },
    {
        key: 'randomcards',
        name: N_('RANDOM CARDS'),
        blurb: N_('THE DECK PICKS FOR YOU'),
        letter: 'D',
        tier: 'uncommon',
        w: 2.5,
        spin: true,
        custom: true
    },

    {
        key: 'rounds3',
        name: N_('3 ROUNDS'),
        blurb: N_('SHORT MATCH · MOST ROUND WINS'),
        letter: '',
        tier: 'uncommon',
        w: 2.5,
        spin: true,
        custom: false,
        rounds: 3
    },
    {
        key: 'rounds7',
        name: N_('7 ROUNDS'),
        blurb: N_('SEVEN ROUNDS · MOST WINS TAKES IT'),
        letter: '',
        tier: 'uncommon',
        w: 2.5,
        spin: true,
        custom: false,
        rounds: 7
    },
    {
        key: 'rounds10',
        name: N_('10 ROUNDS'),
        blurb: N_('ULTRA RARE · A 10 ROUND MARATHON'),
        letter: '',
        tier: 'ultra',
        w: 0.5,
        spin: true,
        custom: false,
        rounds: 10
    },
];

export const NONE = {
    key: '',
    name: N_('NO MODIFIER'),
    blurb: N_('A CLASSIC MATCH'),
    letter: '',
    tier: 'none',
    w: 0
};

const BY_KEY = new Map(MODIFIERS.map((m) => [m.key, m]));
export const modById = (key) => (key ? BY_KEY.get(key) || null : NONE);


export const CUSTOM_MOD_KEYS = MODIFIERS.filter((m) => m.custom).map((m) => m.key);





export const SOCIAL_CV = 40;

const ROUND_KEYS = ['rounds3', 'rounds7', 'rounds10'];


export function modsClash(a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    if (ROUND_KEYS.includes(a) && ROUND_KEYS.includes(b)) return true;
    const pair = (x, y) => (a === x && b === y) || (a === y && b === x);
    return pair('noreload', 'instareload') || pair('noreload', 'oneammo');
}


export function spinPool({
    online = true
} = {}) {
    const list = MODIFIERS.filter((m) => m.spin && m.w > 0 && (online || !m.online));
    const total = list.reduce((a, m) => a + m.w, 0);
    const pool = list.map((m) => ({
        key: m.key,
        w: m.w
    }));
    pool.unshift({
        key: '',
        w: total * SPIN_NONE_P / (1 - SPIN_NONE_P)
    });
    return pool;
}

function pickWeighted(rng, pool) {
    let total = 0;
    for (const e of pool) total += e.w;
    let r = rng() * total;
    for (const e of pool) {
        r -= e.w;
        if (r < 0) return e.key;
    }
    return pool[pool.length - 1].key;
}






export function rollSpin(rng, opts = {}) {
    const pool = spinPool(opts);
    const first = pickWeighted(rng, pool);
    const double = rng() < DOUBLE_SPIN_P;
    const spin = [first];
    if (double) {
        const second = pool.filter((e) => e.key && !modsClash(first, e.key));
        spin.push(pickWeighted(rng, second));
    }
    return {
        spin,
        double,
        ...spinEffect(spin)
    };
}


export function spinEffect(spin) {
    const mods = {};
    let rounds = 0;
    for (const k of spin || []) {
        const m = k ? BY_KEY.get(k) : null;
        if (!m) continue;
        if (m.rounds) rounds = m.rounds;
        else mods[m.key] = true;
    }
    return {
        mods,
        rounds
    };
}


export function cleanSpin(spin) {
    if (!Array.isArray(spin)) return null;
    const out = [];
    for (const k of spin.slice(0, 2)) {
        if (k === '' || (typeof k === 'string' && BY_KEY.has(k) && BY_KEY.get(k).spin)) out.push(k);
    }
    return out.length ? out : null;
}


export function activeMods(mods, rounds = 0) {
    const out = [];
    if (mods)
        for (const m of MODIFIERS)
            if (!m.rounds && mods[m.key]) out.push(m);
    if (rounds) {
        const r = MODIFIERS.find((m) => m.rounds === rounds);
        if (r) out.push(r);
    }
    return out;
}


export const CLASSIC_POINTS = 4;
export const pointsToWin = () => CLASSIC_POINTS;

export const OPENING_PICKS = 2;






export function quickMeta(roll) {
    return {
        mode: 'ffa',
        rounds: roll.rounds | 0,
        pickCount: 5,
        mods: { ...roll.mods
        },
        spin: roll.spin.slice()
    };
}
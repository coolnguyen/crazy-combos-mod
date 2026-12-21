/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











export const DAY_MS = 86400000;


export function utcDay(ms) {
    const d = new Date(ms);
    const m = d.getUTCMonth() + 1,
        dd = d.getUTCDate();
    return `${d.getUTCFullYear()}-${m < 10 ? '0' : ''}${m}-${dd < 10 ? '0' : ''}${dd}`;
}


export function localDay(ms) {
    let off = 0;
    try {
        off = new Date(ms).getTimezoneOffset();
    } catch (e) {
        off = 0;
    }
    return utcDay(ms - off * 60000);
}


export function localDayEnd(key) {
    const guess = dayStart(key) + DAY_MS;
    let off = 0;
    try {
        off = new Date(guess).getTimezoneOffset();
    } catch (e) {
        off = 0;
    }
    return guess + off * 60000;
}


export function weekday(key) {
    return (new Date(dayStart(key)).getUTCDay() + 6) % 7;
}


export function weekOf(key) {
    return dayAdd(key, -weekday(key));
}


export function dayStart(key) {
    return Date.parse(key + 'T00:00:00Z');
}


export function dayAdd(key, n) {
    return utcDay(dayStart(key) + n * DAY_MS + DAY_MS / 2);
}


export function dayDiff(a, b) {
    return Math.round((dayStart(b) - dayStart(a)) / DAY_MS);
}


export function hash32(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
}


export function daySeed(key) {
    return hash32('cc-daily:' + key);
}


export function seededRng(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}


export const DEFAULT_MIX = {
    common: 2,
    uncommon: 2,
    rare: 1
};






export const DEFAULT_CYCLE = [{
        coins: 30
    }, {
        souls: 10
    }, {
        pack: 'lucky'
    }, {
        coins: 50,
        souls: 10
    },
    {
        pack: 'super'
    }, {
        coins: 100
    }, {
        pack: 'super',
        souls: 25
    },
];


export const CHALLENGE_IDS = ['kills', 'wins', 'matches', 'rounds', 'parries', 'picks', 'hits', 'damage'];









export const CH_TIERS = ['easy', 'medium', 'grind'];
export const DAY_SLOTS = ['easy', 'medium', 'grind'];
export const WEEK_SLOTS = ['easy', 'easy', 'medium', 'medium', 'grind'];


export const DAILY_TIER_TARGETS = {
    matches: [1, 3, 6],
    wins: [0, 2, 4],
    rounds: [2, 6, 12],
    kills: [3, 8, 16],
    hits: [15, 40, 80],
    damage: [500, 1500, 3000],
    parries: [2, 4, 8],
    picks: [2, 6, 12],
};


export const WEEKLY_TIER_TARGETS = {
    matches: [10, 20, 40],
    wins: [5, 10, 20],
    rounds: [12, 25, 50],
    kills: [30, 60, 120],
    hits: [200, 400, 800],
    damage: [7500, 15000, 30000],
    parries: [12, 25, 50],
    picks: [20, 40, 80],
    ltm: [3, 5, 10],
    'gunkills:pistol': [15, 30, 60],
};


export const CP_DEFAULTS = {
    daily: [10, 20, 35],
    dailyAll: 15,
    weekly: [60, 100, 175],
    weeklyAll: 150
};


export const tierOk = (x) => (CH_TIERS.includes(x) ? x : 'medium');


export function tierTarget(kind, id, tier, table = null) {
    const T = table || (kind === 'week' ? WEEKLY_TIER_TARGETS : DAILY_TIER_TARGETS);
    const row = T[id] || (/^gunkills:/.test(String(id)) ? T['gunkills:pistol'] : null);
    if (!Array.isArray(row)) return 0;
    const i = CH_TIERS.indexOf(tierOk(tier));
    return (row[i] > 0 ? row[i] : row[1]) | 0;
}


export function tierCp(kind, tier, cp = CP_DEFAULTS) {
    const row = (cp && cp[kind === 'week' ? 'weekly' : 'daily']) || CP_DEFAULTS[kind === 'week' ? 'weekly' : 'daily'];
    return row[CH_TIERS.indexOf(tierOk(tier))] | 0;
}





export function slotTiers(ids, slots) {
    const tiers = slots.slice(0, ids.length);
    while (tiers.length < ids.length) tiers.push('medium');
    const w = ids.indexOf('wins');
    if (w >= 0 && tiers[w] === 'easy') {
        const m = tiers.indexOf('medium');
        if (m >= 0) {
            tiers[w] = 'medium';
            tiers[m] = 'easy';
        }
    }
    return tiers;
}


export function pickChallenges(key, ids = CHALLENGE_IDS) {
    let h = hash32('blob-dailies:' + key);
    const out = [];
    let guard = 0;
    while (out.length < 3 && guard++ < 64) {
        h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
        const id = ids[h % ids.length];
        if (out.includes(id)) continue;
        if ((id === 'wins' && out.includes('matches')) || (id === 'matches' && out.includes('wins'))) continue;
        out.push(id);
    }
    for (let i = 0; out.length < 3 && i < ids.length; i++)
        if (!out.includes(ids[i])) out.push(ids[i]);
    return out;
}









export const WEEKLY_DEFAULTS = {
    wins: 10,
    matches: 20,
    kills: 60,
    rounds: 25,
    parries: 25,
    picks: 40,
    hits: 400,
    damage: 15000,
    ltm: 5,
    'gunkills:pistol': 30,
};
export const WEEKLY_IDS = Object.keys(WEEKLY_DEFAULTS);

export const weeklyIdOk = (id) => WEEKLY_IDS.includes(id) || /^gunkills:[a-z0-9]{1,16}$/.test(String(id));


export function pickWeekly(weekKey, n = 5) {
    const rng = seededRng(hash32('cc-weekly:' + weekKey));
    const out = [];
    let guard = 0;
    while (out.length < n && guard++ < 128) {
        const id = WEEKLY_IDS[Math.floor(rng() * WEEKLY_IDS.length)];
        if (out.includes(id)) continue;
        if ((id === 'wins' && out.includes('matches')) || (id === 'matches' && out.includes('wins'))) continue;
        out.push(id);
    }
    for (let i = 0; out.length < n && i < WEEKLY_IDS.length; i++)
        if (!out.includes(WEEKLY_IDS[i])) out.push(WEEKLY_IDS[i]);
    return out;
}


export const WEEKLY_REWARD = {
    each: 'lucky',
    chest: 'super'
};
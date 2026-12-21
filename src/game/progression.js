/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















import {
    saveGet,
    saveSet,
    saveDel
} from '../save.js';
import {
    lookCodeOk
} from './look.js';
import {
    mulberry32,
    clamp
} from '../shared.js';
import {
    CARDS
} from '../combat/cards.js';
import {
    rungFromSeed,
    extRung
} from './botladder.js';
import {
    N_
} from '../i18n.js';

const KEY = 'br_prog';
const LOCAL_KEY = 'br_prog_local';

export const START_ELO = 1000;
export const ELO_FLOOR = 100;

export const XP_SHOW_UP = 50;
export const XP_PER_ROUND = 20;
export const XP_PER_KILL = 10;
export const XP_WIN = 60;
export const LOCAL_XP_MUL = 0.5;

export const COIN_MATCH = 5;
export const COIN_PER_KILL = 2;
export const COIN_PER_ROUND = 3;
export const COIN_WIN = 15;
export const COIN_PER_MARGIN = 4;
export const COIN_FIRST_WIN = 25;
export const COIN_MAX = 9999999;
export const LEVEL_MAX = 999;
export const ELO_MAX = 5000;
export const PROFILE_LIMITS = {
    elo: [ELO_FLOOR, ELO_MAX],
    level: [1, LEVEL_MAX],
    coins: [0, COIN_MAX],
    cp: [0, COIN_MAX],
    souls: [0, COIN_MAX],
};




export function xpToNext(level) {
    return 100 + 50 * (Math.max(1, level | 0) - 1);
}


export function levelFromXp(total) {
    let xp = Math.max(0, Math.floor(total || 0));
    let level = 1;
    while (level < LEVEL_MAX) {
        const need = xpToNext(level);
        if (xp < need) return {
            level,
            into: xp,
            need
        };
        xp -= need;
        level++;
    }
    return {
        level,
        into: 0,
        need: xpToNext(level)
    };
}


export function xpAtLevel(level) {
    let s = 0;
    for (let l = 1; l < level; l++) s += xpToNext(l);
    return s;
}



export const TIERS = [{
        name: N_('BRONZE'),
        min: 0,
        colour: '#c98552'
    },
    {
        name: N_('SILVER'),
        min: 900,
        colour: '#c3cad6'
    },
    {
        name: N_('GOLD'),
        min: 1100,
        colour: '#f2c443'
    },
    {
        name: N_('PLATINUM'),
        min: 1300,
        colour: '#5fd8c9'
    },
    {
        name: N_('DIAMOND'),
        min: 1500,
        colour: '#7fa9ff'
    },
    {
        name: N_('CHAMPION'),
        min: 1750,
        colour: '#ff6fd2'
    },
];

export function tierOf(elo) {
    let t = TIERS[0];
    for (const x of TIERS)
        if (elo >= x.min) t = x;
    return t;
}



const BRONZE_SPAN = 200;






export function tierProgress(elo) {
    const e = Math.round(nn(elo, START_ELO));
    const tier = tierOf(e);
    const i = TIERS.indexOf(tier);
    const next = TIERS[i + 1] || null;
    if (!next) return {
        tier,
        next: null,
        lo: tier.min,
        hi: tier.min,
        frac: 1,
        toNext: 0
    };
    const hi = next.min;
    const lo = i === 0 ? hi - BRONZE_SPAN : tier.min;
    return {
        tier,
        next,
        lo,
        hi,
        frac: clamp((e - lo) / (hi - lo), 0, 1),
        toNext: Math.max(0, hi - e)
    };
}



export const LEVEL_STYLES = [{
        min: 1,
        name: N_('ROOKIE'),
        colour: '#c8c8cd'
    },
    {
        min: 5,
        name: N_('SCRAPPER'),
        colour: '#63d98a'
    },
    {
        min: 10,
        name: N_('DUELIST'),
        colour: '#5fb8ff'
    },
    {
        min: 20,
        name: N_('VETERAN'),
        colour: '#b48cff'
    },
    {
        min: 35,
        name: N_('ELITE'),
        colour: '#f2a444'
    },
    {
        min: 50,
        name: N_('LEGEND'),
        colour: '#ff6fd2'
    },
];


export function levelStyle(level) {
    const lv = Math.max(1, level | 0);
    let i = 0;
    for (let k = 0; k < LEVEL_STYLES.length; k++)
        if (lv >= LEVEL_STYLES[k].min) i = k;
    return { ...LEVEL_STYLES[i],
        next: LEVEL_STYLES[i + 1] || null
    };
}



export function expectedScore(my, opp) {
    return 1 / (1 + Math.pow(10, (opp - my) / 400));
}

export function kFactor(ratedGames) {
    return ratedGames < 10 ? 48 : ratedGames < 30 ? 32 : 24;
}






export const PLACEMENT_GAMES = 5;
export const PLACEMENT_MULT = 3;

export const placementsLeft = (ratedGames) => Math.max(0, PLACEMENT_GAMES - (ratedGames | 0));





export function eloDelta({
    elo,
    games = 0,
    results = [],
    margin = 1
}) {
    if (!results.length) return 0;
    const K = kFactor(games);
    let sum = 0,
        anyWin = false,
        anyLoss = false;
    for (const r of results) {
        sum += r.score - expectedScore(elo, r.opp);
        if (r.score > 0.5) anyWin = true;
        if (r.score < 0.5) anyLoss = true;
    }
    let d = K * sum / results.length;
    if (games < PLACEMENT_GAMES) d *= PLACEMENT_MULT;
    if (results.length === 1) d *= clamp(1 + 0.125 * (Math.max(1, margin) - 1), 1, 1.5);
    else d *= 1 + 0.1 * Math.min(4, results.length - 1);
    let out = Math.round(d);
    if (out === 0 && results.length === 1) out = anyWin ? 1 : anyLoss ? -1 : 0;
    if (out === 0 && results.length > 1) out = d > 0 ? 1 : d < 0 ? -1 : 0;
    return out;
}















export const SEASON = 3;

function blank() {
    return {
        xp: 0,
        elo: START_ELO,
        rated: 0,
        peak: START_ELO,
        coins: 0,
        coinsEarned: 0,
        souls: 0,
        soulsEarned: 0,
        cp: 0,
        cpEarned: 0,
        lastWinDay: '',
        form: '',
        season: SEASON
    };
}

let cache = null;
// The editor works on a separate copy. The original stays available for matchmaking.
// The copy is kept under LOCAL_KEY so edits survive a page reload; Reset deletes it.
let localProfile = null;
let localLoaded = false;
const nn = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);


function normSavedProfile(o) {
    if (!o || typeof o !== 'object') return null;
    const p = blank();
    p.xp = Math.max(0, Math.floor(nn(o.xp, 0)));
    p.elo = Math.min(ELO_MAX, Math.max(ELO_FLOOR, Math.round(nn(o.elo, START_ELO))));
    p.rated = Math.max(0, Math.floor(nn(o.rated, 0)));
    p.peak = Math.max(p.elo, Math.round(nn(o.peak, p.elo)));
    p.coins = Math.min(COIN_MAX, Math.max(0, Math.floor(nn(o.coins, 0))));
    p.coinsEarned = Math.max(0, Math.floor(nn(o.coinsEarned, 0)));
    p.souls = Math.min(COIN_MAX, Math.max(0, Math.floor(nn(o.souls, 0))));
    p.soulsEarned = Math.max(0, Math.floor(nn(o.soulsEarned, 0)));
    p.cp = Math.min(COIN_MAX, Math.max(0, Math.floor(nn(o.cp, 0))));
    p.cpEarned = Math.max(0, Math.floor(nn(o.cpEarned, 0)));
    p.lastWinDay = typeof o.lastWinDay === 'string' ? o.lastWinDay.slice(0, 10) : '';
    p.form = typeof o.form === 'string' ? o.form.replace(/[^WL]/g, '').slice(-8) : '';
    for (const k of Object.keys(o))
        if (!(k in p)) p[k] = o[k];
    p.season = SEASON;
    return p;
}

function loadSavedLocalProfile() {
    try {
        const raw = saveGet(LOCAL_KEY);
        if (!raw) return null;
        return normSavedProfile(JSON.parse(raw));
    } catch (e) {
        return null;
    }
}

function ensureLocalProfile() {
    if (localLoaded) return;
    localLoaded = true;
    if (!localProfile) localProfile = loadSavedLocalProfile();
}

function persistLocalProfile() {
    try {
        if (localProfile) saveSet(LOCAL_KEY, JSON.stringify(localProfile));
        else saveDel(LOCAL_KEY);
    } catch (e) {}
}











const GOD_LEVEL = 12;
let godFlag = null;

export function godMode() {
    if (godFlag === null) {
        godFlag = false;
        try {
            if (typeof location !== 'undefined' && location &&
                /^(localhost|127\.0\.0\.1|\[::1\])$/.test(String(location.hostname || '')) &&
                /[?&]god=1(?:&|$)/.test(String(location.search || ''))) godFlag = true;
        } catch (e) {
            godFlag = false;
        }
    }
    return godFlag;
}


export function setGodMode(on) {
    godFlag = on == null ? null : !!on;
    cache = null;
    localProfile = null;
    localLoaded = false;
}

function baseProgress() {
    if (cache) return cache;
    const p = blank();
    try {
        const raw = saveGet(KEY);
        if (raw) {
            const o = JSON.parse(raw);
            if (o && typeof o === 'object') {
                p.xp = Math.max(0, Math.floor(nn(o.xp, 0)));
                p.elo = Math.max(ELO_FLOOR, Math.round(nn(o.elo, START_ELO)));
                p.rated = Math.max(0, Math.floor(nn(o.rated, 0)));
                p.peak = Math.max(p.elo, Math.round(nn(o.peak, p.elo)));
                p.coins = Math.max(0, Math.floor(nn(o.coins, 0)));
                p.coinsEarned = Math.max(0, Math.floor(nn(o.coinsEarned, 0)));
                p.souls = Math.max(0, Math.floor(nn(o.souls, 0)));
                p.soulsEarned = Math.max(0, Math.floor(nn(o.soulsEarned, 0)));
                p.cp = Math.max(0, Math.floor(nn(o.cp, 0)));
                p.cpEarned = Math.max(0, Math.floor(nn(o.cpEarned, 0)));
                p.lastWinDay = typeof o.lastWinDay === 'string' ? o.lastWinDay.slice(0, 10) : '';


                p.form = typeof o.form === 'string' ? o.form.replace(/[^WL]/g, '').slice(-8) : '';
                for (const k of Object.keys(o))
                    if (!(k in p)) p[k] = o[k];


                if (Math.floor(nn(o.season, 1)) !== SEASON) {
                    p.elo = START_ELO;
                    p.peak = START_ELO;
                    p.rated = 0;
                    p.form = '';
                }
                p.season = SEASON;
            }
        }
    } catch (e) {}
    if (godMode()) {
        p.coins = COIN_MAX;
        p.souls = COIN_MAX;
        p.cp = COIN_MAX;
        p.xp = Math.max(p.xp, xpAtLevel(GOD_LEVEL));
    }
    cache = p;
    return p;
}

export function loadProgress() {
    ensureLocalProfile();
    return localProfile || baseProgress();
}

export function hasLocalProfile() {
    ensureLocalProfile();
    return localProfile !== null;
}

export function applyLocalProfile(changes) {
    const values = Object.entries(changes);
    if (!values.length) return;
    const next = {...loadProgress()};
    for (const [key, n] of values) {
        if (!Object.hasOwn(PROFILE_LIMITS, key)) throw new RangeError(key);
        const [min, max] = PROFILE_LIMITS[key];
        if (!Number.isInteger(n) || n < min || n > max) throw new RangeError(key);
        if (key === 'level') next.xp = xpAtLevel(n);
        else next[key] = n;
    }
    next.peak = Math.max(next.peak, next.elo);
    localProfile = next;
    localLoaded = true;
    persistLocalProfile();
}

export function clearLocalProfile() {
    localProfile = null;
    localLoaded = true;
    persistLocalProfile();
}


export function reloadProgress() {
    cache = null;
    return loadProgress();
}

export function saveProgress() {
    if (localProfile) {
        // Keep spend/earn changes to the edited copy across reloads too,
        // without ever writing them over the real (matchmaking) profile.
        persistLocalProfile();
        return;
    }
    if (godMode()) return;
    if (!cache) return;
    try {
        saveSet(KEY, JSON.stringify(cache));
    } catch (e) {}
}


export function resetProgress(over = null) {
    localProfile = null;
    localLoaded = true;
    persistLocalProfile();
    cache = Object.assign(blank(), over || {});
    saveProgress();
    return cache;
}


export function getProgress() {
    return describeProgress(loadProgress());
}

export function getRankedProgress() {
    return describeProgress(baseProgress());
}

function describeProgress(p) {
    const lv = levelFromXp(p.xp);
    return { ...lv,
        xp: p.xp,
        elo: p.elo,
        tier: tierOf(p.elo),
        rated: p.rated,
        peak: p.peak,
        coins: p.coins
    };
}



export function getCoins() {
    return loadProgress().coins;
}


export function spendCoins(n) {
    const p = loadProgress();
    const cost = Math.floor(Number(n));
    if (!(cost >= 0)) return false;
    if (godMode()) return true;
    if (p.coins < cost) return false;
    p.coins -= cost;
    saveProgress();
    return true;
}





export function takeCoins(n) {
    const p = loadProgress();
    const want = Math.max(0, Math.floor(Number(n) || 0));
    if (godMode()) return want;
    const v = Math.min(want, Math.max(0, p.coins | 0));
    if (v > 0) {
        p.coins -= v;
        saveProgress();
    }
    return v;
}


export function addCoins(n) {
    const p = loadProgress();
    const v = Math.max(0, Math.floor(Number(n) || 0));
    p.coins = Math.min(COIN_MAX, p.coins + v);
    p.coinsEarned += v;
    saveProgress();
    return p.coins;
}






export function refundCoins(n) {
    const p = loadProgress();
    const v = Math.max(0, Math.floor(Number(n) || 0));
    p.coins = Math.min(COIN_MAX, p.coins + v);
    saveProgress();
    return p.coins;
}






export function getSouls() {
    return loadProgress().souls || 0;
}


export function spendSouls(n) {
    const p = loadProgress();
    const cost = Math.floor(Number(n));
    if (!(cost >= 0)) return false;
    if (godMode()) return true;
    if ((p.souls || 0) < cost) return false;
    p.souls -= cost;
    saveProgress();
    return true;
}


export function addSouls(n) {
    const p = loadProgress();
    const v = Math.max(0, Math.floor(Number(n) || 0));
    p.souls = Math.min(COIN_MAX, (p.souls || 0) + v);
    p.soulsEarned = (p.soulsEarned || 0) + v;
    saveProgress();
    return p.souls;
}







export function getCp() {
    return loadProgress().cp || 0;
}


export function addCp(n) {
    const p = loadProgress();
    const v = Math.max(0, Math.floor(Number(n) || 0));
    p.cp = Math.min(COIN_MAX, (p.cp || 0) + v);
    p.cpEarned = (p.cpEarned || 0) + v;
    saveProgress();
    return p.cp;
}


export function takeCp(n) {
    const p = loadProgress();
    const cost = Math.floor(Number(n));
    if (!(cost >= 0)) return false;
    if (godMode()) return true;
    if ((p.cp || 0) < cost) return false;
    p.cp -= cost;
    saveProgress();
    return true;
}

export function dayKey(d = new Date()) {
    const m = d.getMonth() + 1,
        dd = d.getDate();
    return `${d.getFullYear()}-${m < 10 ? '0' : ''}${m}-${dd < 10 ? '0' : ''}${dd}`;
}











export function computeAward(prog, s) {
    const mul = s.online ? 1 : LOCAL_XP_MUL;
    const lines = [];
    const add = (label, xp, key, vars) => {
        const v = Math.round(xp * mul);
        if (v > 0) lines.push(key ? {
            label,
            xp: v,
            key,
            vars
        } : {
            label,
            xp: v
        });
    };
    add(N_('MATCH'), XP_SHOW_UP);
    if (s.roundsWon > 0) add(`ROUNDS ×${s.roundsWon}`, XP_PER_ROUND * s.roundsWon, N_('ROUNDS ×{n}'), {
        n: s.roundsWon
    });
    if (s.kills > 0) add(`KILLS ×${s.kills}`, XP_PER_KILL * s.kills, N_('KILLS ×{n}'), {
        n: s.kills
    });
    if (s.won) add(N_('WIN'), XP_WIN);

    const double = (label) => {
        const sum = lines.reduce((a, l) => a + l.xp, 0);
        if (sum > 0) lines.push({
            label,
            xp: sum
        });
    };

    if (s.quit) double(N_('OPPONENT LEFT ×2'));
    const xpGained = lines.reduce((a, l) => a + l.xp, 0);
    const rated = !!s.online && Array.isArray(s.results) && s.results.length > 0;
    const d = rated ? eloDelta({
        elo: prog.elo,
        games: prog.rated,
        results: s.results,
        margin: s.margin
    }) : 0;
    const eloAfter = Math.max(ELO_FLOOR, prog.elo + d);

    const coinLines = [];
    const coin = (label, c, key, vars) => {
        const v = Math.round(c * mul);
        if (v > 0) coinLines.push(key ? {
            label,
            coins: v,
            key,
            vars
        } : {
            label,
            coins: v
        });
    };
    coin(N_('MATCH'), COIN_MATCH);
    if (s.kills > 0) coin(`KILLS ×${s.kills}`, COIN_PER_KILL * s.kills, N_('KILLS ×{n}'), {
        n: s.kills
    });
    if (s.roundsWon > 0) coin(`ROUNDS ×${s.roundsWon}`, COIN_PER_ROUND * s.roundsWon, N_('ROUNDS ×{n}'), {
        n: s.roundsWon
    });
    if (s.won) {
        coin(N_('WIN'), COIN_WIN);
        const by = Math.max(0, Math.floor(s.wonBy == null ? s.margin || 0 : s.wonBy));
        if (by > 0) coin(`WON BY ${by}`, COIN_PER_MARGIN * by, N_('WON BY {n}'), {
            n: by
        });
    }
    const firstWin = !!(s.won && s.online && s.today && prog.lastWinDay !== s.today);
    if (firstWin) coinLines.push({
        label: N_('FIRST WIN TODAY'),
        coins: COIN_FIRST_WIN
    });
    const coinsGained = coinLines.reduce((a, l) => a + l.coins, 0);
    const coinsBefore = prog.coins || 0;


    const soulsGained = s.online ? Math.max(0, Math.floor(s.kills || 0)) : 0;
    const soulsBefore = prog.souls || 0;
    return {
        xpGained,
        lines,
        xpBefore: prog.xp,
        xpAfter: prog.xp + xpGained,
        eloBefore: prog.elo,
        eloAfter,
        eloDelta: eloAfter - prog.elo,
        rated,
        placement: rated && prog.rated < PLACEMENT_GAMES ? placementsLeft(prog.rated) : 0,
        coinsGained,
        coinLines,
        coinsBefore,
        coinsAfter: Math.min(COIN_MAX, coinsBefore + coinsGained),
        firstWin,
        soulsGained,
        soulsBefore,
        soulsAfter: Math.min(COIN_MAX, soulsBefore + soulsGained),
    };
}


export function awardMatch(summary) {
    const p = loadProgress();
    const a = computeAward(p, {
        today: dayKey(),
        ...summary
    });
    p.xp = a.xpAfter;
    p.coins = a.coinsAfter;
    p.coinsEarned += a.coinsGained;
    p.souls = a.soulsAfter;
    p.soulsEarned = (p.soulsEarned || 0) + a.soulsGained;
    if (a.firstWin) p.lastWinDay = summary.today || dayKey();
    if (a.rated) {
        p.elo = a.eloAfter;
        p.rated++;
        if (p.elo > p.peak) p.peak = p.elo;
        p.form = `${p.form || ''}${summary.won ? 'W' : 'L'}`.slice(-8);
    }
    saveProgress();
    return a;
}



const str = (v, max) => String(v == null ? '' : v).replace(/[^A-Za-z0-9 ]/g, '').slice(0, max);
const int = (v, lo, hi) => {
    const n = Math.round(Number(v));
    return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : lo;
};


export function sanitizeProfile(o) {
    if (!o || typeof o !== 'object') return null;
    const fav = typeof o.f === 'string' && CARDS.some((c) => c.id === o.f) ? o.f : null;
    return {
        n: str(o.n, 14) || 'PLAYER',
        lv: int(o.lv, 1, LEVEL_MAX),
        e: int(o.e, 0, ELO_MAX),
        w: int(o.w, 0, 1e6),
        l: int(o.l, 0, 1e6),
        m: int(o.m, 0, 2e6),
        k: int(o.k, 0, 1e7),
        d: int(o.d, 0, 1e7),
        bs: int(o.bs, 0, 1e5),
        f: fav,
        c: int(o.c, 0, 7),
        cos: o.cos && typeof o.cos === 'object' ? sanitizeCos(o.cos) : {},
    };
}

function sanitizeCos(c) {
    const out = {};
    for (const k of ['emJoin', 'emWin', 'emote', 'hat', 'hair', 'beard', 'eyes', 'iris', 'skin', 'neck', 'belt', 'shoes']) {
        if (typeof c[k] === 'string' && /^[a-z0-9]{1,24}$/.test(c[k])) out[k] = c[k];
    }

    if (typeof c.lk === 'string' && c.lk.length <= 32 && lookCodeOk(c.lk)) out.lk = c.lk;
    return out;
}


export function myProfile({
    name,
    colour,
    stats,
    cos
}) {
    const pr = getRankedProgress();
    let fav = null,
        favN = 0;
    if (stats && stats.picks) {
        for (const id of Object.keys(stats.picks))
            if (stats.picks[id] > favN) {
                fav = id;
                favN = stats.picks[id];
            }
    }
    return sanitizeProfile({
        n: name,
        lv: pr.level,
        e: pr.elo,
        w: stats ? stats.wins : 0,
        l: stats ? stats.losses : 0,
        m: stats ? stats.matches : 0,
        k: stats ? stats.kills : 0,
        d: stats ? stats.deaths : 0,
        bs: stats ? stats.bestStreak : 0,
        f: fav,
        c: colour,
        cos: cos || {},
    });
}




export function botSkillSeed(seed, slot) {
    return slot === 1 ? (seed >>> 0) : ((seed >>> 0) ^ ((slot + 1) * 0x85ebca6b)) >>> 0;
}

export function botBaseSkill(seed) {
    const r = mulberry32((((seed >>> 0) ^ 0x51ed270b) >>> 0) || 0x9e3779b9);
    let u = 0;
    while (u <= 1e-12) u = r();
    const v = r();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return clamp(0.5 + z * 0.15, 0.15, 0.9);
}

function strHash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}







export function botProfile({
    seed = 1,
    slot = 1,
    name = 'PLAYER',
    colour = 1,
    myElo = START_ELO,
    myLevel = 1,
    skill = null,
    rx = 0
}) {
    const rung = rungFromSeed(botSkillSeed(seed, slot));
    const sk = typeof skill === 'number' ? clamp(skill, 0, 1) : rung.skill;
    const r = mulberry32(((seed >>> 0) ^ Math.imul(slot + 1, 0x9e3779b1) ^ strHash(String(name))) >>> 0 || 1);
    r();
    const h = () => r();


    const elo = Math.round(clamp((typeof skill === 'number' ? myElo + (sk - 0.5) * 480 : rung.elo) + (h() - 0.5) * 24, 250, 2600));

    const expLevel = 2 + Math.max(0, elo - 700) / 30;
    const lv = Math.max(1, Math.round(0.35 * expLevel + 0.65 * (myLevel + 2) + (h() - 0.5) * 7));
    const avgXp = 150 + 60 * sk;
    const m = Math.max(3, Math.round(xpAtLevel(lv) / avgXp * (0.8 + 0.4 * h())) + 2);
    const wr = clamp(0.5 + (sk - 0.5) * 0.6 + (h() - 0.5) * 0.08, 0.26, 0.8);
    const w = Math.round(m * wr);
    const k = Math.round(m * (4.5 + 4.5 * sk) * (0.85 + 0.3 * h()));
    const kd = clamp(0.6 + sk * 1.1 + (h() - 0.5) * 0.2, 0.45, 2.4);
    const d = Math.max(1, Math.round(k / kd));
    const bs = Math.max(1, Math.min(w, Math.round(1 + sk * 8 * (0.5 + h()))));
    const pool = CARDS.filter((c) => c.rarity !== 'rare');
    const f = pool.length ? pool[Math.floor(h() * pool.length)].id : null;




    const xr = typeof skill === 'number' ? null : extRung(rx);
    const e = xr ? Math.round(clamp(xr.elo + (elo - rung.elo), 250, 2600)) : elo;
    return sanitizeProfile({
        n: name,
        lv,
        e,
        w,
        l: m - w,
        m,
        k,
        d,
        bs,
        f,
        c: colour,
        cos: {}
    });
}

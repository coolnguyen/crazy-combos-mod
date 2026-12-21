/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */































import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    cardById
} from '../combat/cards.js';
import {
    PACK_CARD_IDS,
    copiesOf,
    cardShopOn,
    rarityOf,
    setTrialSource
} from './unlocks.js';
import {
    grantPack,
    packById,
    packLocked,
    lineOf,
    LINE_PACKS,
    RARITIES
} from './cardshop.js';
import {
    addCoins,
    addSouls
} from './progression.js';
import {
    cardReleased,
    menuLevel
} from './update.js';
import {
    track
} from '../analytics.js';
import {
    seededRng,
    dayAdd,
    dayDiff
} from './dailyday.js';
import {
    dailyToday,
    todayKey
} from './dailyfeed.js';

const KEY = 'br_daily';

let st = null;

function state() {
    if (st) return st;
    const s = saveGetJson(KEY, null) || {};
    st = {
        seen: typeof s.seen === 'string' ? s.seen : '',
        last: typeof s.last === 'string' ? s.last : '',
        streak: Math.max(0, s.streak | 0),
        best: Math.max(0, s.best | 0),
        saverUsed: typeof s.saverUsed === 'string' ? s.saverUsed : '',
        saved: typeof s.saved === 'string' ? s.saved : '',
        popup: typeof s.popup === 'string' ? s.popup : '',
        tries: Math.max(0, s.tries | 0),
        claimed: typeof s.claimed === 'string' ? s.claimed : '',
        dbl: typeof s.dbl === 'string' ? s.dbl : '',
        dblNo: typeof s.dblNo === 'string' ? s.dblNo : '',
    };

    if (typeof s.claimed !== 'string' && st.last) st.claimed = st.last;
    return st;
}

function save() {
    saveSetJson(KEY, st);
}


export function dailyOn() {
    try {
        return cardShopOn();
    } catch (e) {
        return false;
    }
}



const ORDER = {
    common: 0,
    uncommon: 1,
    rare: 2
};


export const DAILY_SKIP_LINES = ['stack'];

const LINE_CAP = 2;

const dpools = {};

export function dailyPool() {
    const lv = (() => {
        try {
            return menuLevel();
        } catch (e) {
            return 0;
        }
    })();
    if (dpools[lv]) return dpools[lv];
    const out = {
        common: [],
        uncommon: [],
        rare: []
    };
    for (const id of PACK_CARD_IDS) {
        if (!cardById(id) || DAILY_SKIP_LINES.indexOf(lineOf(id)) !== -1) continue;
        let ok = true;
        try {
            ok = cardReleased(id, lv);
        } catch (e) {
            ok = true;
        }
        if (!ok) continue;
        (out[rarityOf(id)] || out.common).push(id);
    }
    dpools[lv] = out;
    return out;
}


export function peekPack(id) {
    const line = lineOf(id);
    if (line === 'core') return null;
    const lp = LINE_PACKS.find((p) => p.line === line);
    try {
        return lp && packLocked(lp.id) ? lp : null;
    } catch (e) {
        return null;
    }
}





export function cardsFor(daily) {
    const lv = (() => {
        try {
            return menuLevel();
        } catch (e) {
            return 0;
        }
    })();
    const pool = dailyPool();
    const rng = seededRng((daily && daily.seed) >>> 0);
    const out = [];
    const used = new Set();
    const mix = { ...(daily && daily.mix)
    };


    for (const id of (daily && daily.pinned) || []) {
        if (out.length >= 5 || used.has(id)) continue;
        if (PACK_CARD_IDS.indexOf(id) === -1 || !cardById(id)) continue;
        let ok = true;
        try {
            ok = cardReleased(id, lv);
        } catch (e) {
            ok = true;
        }
        if (!ok) continue;
        const r = rarityOf(id);
        used.add(id);
        out.push({
            id,
            rarity: r
        });
        if (mix[r] > 0) mix[r]--;
        else
            for (const k of ['common', 'uncommon', 'rare'])
                if (mix[k] > 0) {
                    mix[k]--;
                    break;
                }
    }
    for (const r of RARITIES) {
        let n = Math.max(0, mix[r] | 0);
        const ids = (pool[r] || []).filter((id) => !used.has(id));
        while (n > 0 && out.length < 5) {

            const any = ids.length ? ids : (pool.common || []).filter((id) => !used.has(id));
            if (!any.length) break;

            const capped = any.filter((id) => {
                const l = lineOf(id);
                return l === 'core' || out.filter((o) => lineOf(o.id) === l).length < LINE_CAP;
            });
            const from = capped.length ? capped : any;
            const i = Math.min(from.length - 1, Math.floor(rng() * from.length));
            const id = from[i];
            used.add(id);
            const k = ids.indexOf(id);
            if (k >= 0) ids.splice(k, 1);
            out.push({
                id,
                rarity: rarityOf(id)
            });
            n--;
        }
    }
    out.sort((a, b) => (ORDER[a.rarity] - ORDER[b.rarity]));
    return out;
}


export function todaysCards() {
    return cardsFor(dailyToday());
}


export function trialIds() {
    if (!dailyOn()) return [];
    try {
        return todaysCards().map((c) => c.id);
    } catch (e) {
        return [];
    }
}
try {
    setTrialSource(trialIds);
} catch (e) {}


export function onTrial(id) {
    if (!dailyOn() || copiesOf(id) > 0) return false;
    return trialIds().indexOf(id) !== -1;
}


export function trialView() {
    return todaysCards().map((c) => ({ ...c,
        owned: copiesOf(c.id) > 0,
        peek: !!peekPack(c.id)
    }));
}


export function seenToday() {
    return state().seen === todayKey();
}





export function noteSeen(how = 'hub') {
    if (!dailyOn()) return null;
    const s = state();
    const day = todayKey();
    if (s.seen !== day) {
        s.seen = day;
        save();
    }
    return countDay(how);
}


export function noteTry(how = 'hub') {
    const s = state();
    s.tries++;
    save();
    try {
        track('daily_try', {
            cards: trialIds().join(','),
            how,
            n: s.tries
        });
    } catch (e) {}
}



function saverReady(s, day, every) {
    if (!s.saverUsed) return true;
    return dayDiff(s.saverUsed, day) >= Math.max(1, every);
}






export function countDay(how = 'match') {
    if (!dailyOn()) return null;
    const s = state();
    const day = todayKey();
    if (s.last === day) return null;
    const feed = dailyToday();
    const every = feed.saverEvery || 7;
    let saved = false;
    if (s.last && s.last === dayAdd(day, -1)) s.streak++;
    else if (s.last && s.last === dayAdd(day, -2) && s.streak > 0 && saverReady(s, day, every)) {
        s.streak++;
        s.saverUsed = day;
        s.saved = dayAdd(day, -1);
        saved = true;
    } else s.streak = 1;
    s.last = day;
    s.best = Math.max(s.best, s.streak);
    const reward = rewardFor(s.streak, feed.cycle);
    save();
    try {
        track('streak_day', {
            n: s.streak,
            how,
            saved: saved ? 1 : 0,
            coins: reward.coins || 0,
            souls: reward.souls || 0,
            pack: reward.pack || ''
        });
    } catch (e) {}
    return {
        n: s.streak,
        reward,
        saved
    };
}


export function rewardFor(n, cycle) {
    const cy = Array.isArray(cycle) && cycle.length ? cycle : [{
        coins: 20
    }];
    const r = cy[(Math.max(1, n) - 1) % cy.length] || {};
    return {
        coins: r.coins > 0 ? r.coins | 0 : 0,
        souls: r.souls > 0 ? r.souls | 0 : 0,
        pack: r.pack && packById(r.pack) ? r.pack : '',
    };
}

function pay(r) {
    if (!r) return;
    try {
        if (r.coins > 0) addCoins(r.coins);
    } catch (e) {}
    try {
        if (r.souls > 0) addSouls(r.souls);
    } catch (e) {}
    try {
        if (r.pack) grantPack(r.pack, false);
    } catch (e) {}
}


export function streakClaimable() {
    if (!dailyOn()) return false;
    const s = state();
    const day = todayKey();
    return s.last === day && s.claimed !== day;
}


export function streakReward() {
    const s = state();
    if (s.last !== todayKey()) return null;
    return rewardFor(s.streak, dailyToday().cycle);
}






export function claimStreak(how = 'hub') {
    if (!streakClaimable()) return null;
    const s = state();
    s.claimed = todayKey();
    const reward = rewardFor(s.streak, dailyToday().cycle);
    save();
    pay(reward);
    try {
        track('streak_claim', {
            n: s.streak,
            how,
            coins: reward.coins || 0,
            souls: reward.souls || 0,
            pack: reward.pack || ''
        });
    } catch (e) {}
    return {
        n: s.streak,
        reward
    };
}





export function streakDoubleOpen() {
    if (!dailyOn()) return false;
    const s = state();
    const day = todayKey();
    return s.last === day && s.claimed === day && s.dbl !== day && s.dblNo !== day;
}





export function doubleStreak() {
    if (!streakDoubleOpen()) return null;
    const s = state();
    s.dbl = todayKey();
    const reward = rewardFor(s.streak, dailyToday().cycle);
    save();
    pay(reward);
    return reward;
}


export function declineStreakDouble() {
    if (!streakDoubleOpen()) return;
    state().dblNo = todayKey();
    save();
}







export function streakView() {
    const s = state();
    const day = todayKey();
    const feed = dailyToday();
    const every = feed.saverEvery || 7;
    const cycle = feed.cycle || [];
    let n = 0,
        risk = false;
    if (s.last === day || s.last === dayAdd(day, -1)) n = s.streak;
    else if (s.last === dayAdd(day, -2) && s.streak > 0 && saverReady(s, day, every)) {
        n = s.streak;
        risk = true;
    }
    const ready = saverReady(s, day, every);
    const len = cycle.length || 7;

    const next = s.last === day ? n : n + 1;
    return {
        n,
        today: s.last === day,
        risk,
        saver: ready,
        saverIn: ready ? 0 : Math.max(0, every - dayDiff(s.saverUsed, day)),
        day: ((Math.max(1, next) - 1) % len) + 1,
        counted: s.last === day,
        claim: s.last === day && s.claimed !== day,
        cycle,
        best: s.best,
    };
}




export function popupShownToday() {
    return state().popup === todayKey() || seenToday();
}
export function notePopupShown() {
    state().popup = todayKey();
    save();
}


export function _resetDaily(over = null) {
    st = null;
    saveSetJson(KEY, over || {});
    st = null;
}
export function _dailyState() {
    return state();
}


export function rewardText(r, tr = (s, v) => s) {
    const parts = [];
    if (r && r.coins > 0) parts.push(tr('+{n} COINS', {
        n: r.coins
    }));
    if (r && r.souls > 0) parts.push(tr('+{n} SOULS', {
        n: r.souls
    }));
    if (r && r.pack) {
        const pk = packById(r.pack);
        parts.push(tr('+1 {pack}', {
            pack: tr(pk ? pk.name : 'PACK')
        }));
    }
    return parts.join('  ·  ');
}
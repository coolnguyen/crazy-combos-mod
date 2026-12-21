/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */








































import {
    mulberry32
} from '../shared.js';
import {
    CARDS,
    cardById
} from '../combat/cards.js';
import {
    PACK_CARD_IDS,
    TOTAL_CARDS,
    rarityOf,
    copiesOf,
    addCopy,
    removeCopies,
    addPacks,
    takePack,
    packsOf,
    totalPacks,
    notePackOpened,
    ownedCount,
    cardShopOn,
} from './unlocks.js';
import {
    getCoins,
    spendCoins,
    refundCoins,
    getProgress
} from './progression.js';
import {
    track
} from '../analytics.js';
import {
    N_
} from '../i18n.js';
import {
    menuLevel,
    cardReleased
} from './update.js';

export const RARITIES = ['common', 'uncommon', 'rare'];





const SHELF_DEALS = ['core', 'stack'];

export const PACKS = [{
        id: 'basic',
        name: N_('BASIC PACK'),
        short: N_('BASIC'),
        price: 15,
        luck: 1,
        deals: SHELF_DEALS,
        odds: {
            common: 0.51,
            uncommon: 0.43,
            rare: 0.06
        }
    },
    {
        id: 'lucky',
        name: N_('LUCKY PACK'),
        short: N_('LUCKY'),
        price: 35,
        luck: 2,
        deals: SHELF_DEALS,
        odds: {
            common: 0.30,
            uncommon: 0.54,
            rare: 0.16
        }
    },
    {
        id: 'super',
        name: N_('SUPER LUCKY PACK'),
        short: N_('SUPER LUCKY'),
        price: 80,
        luck: 3,
        deals: SHELF_DEALS,
        odds: {
            common: 0.08,
            uncommon: 0.52,
            rare: 0.40
        }
    },
    {
        id: 'legendary',
        name: N_('LEGENDARY PACK'),
        short: N_('LEGENDARY'),
        price: 180,
        luck: 4,
        deals: SHELF_DEALS,
        odds: {
            common: 0,
            uncommon: 0,
            rare: 1
        }
    },
];


export const LINES = ['stack', 'curses', 'mobility', 'gamble'];


const LINE_ODDS = {
    common: 0.30,
    uncommon: 0.54,
    rare: 0.16
};







export const LINE_PACKS = [{
        id: 'mobility',
        line: 'mobility',
        name: N_('MOBILITY PACK'),
        short: N_('MOBILITY'),
        price: 45,
        luck: 2,
        level: 3,
        deals: ['mobility'],
        odds: LINE_ODDS
    },
    {
        id: 'gamble',
        line: 'gamble',
        name: N_('GAMBLE PACK'),
        short: N_('GAMBLE'),
        price: 45,
        luck: 2,
        level: 4,
        deals: ['gamble'],
        odds: LINE_ODDS
    },
    {
        id: 'curses',
        line: 'curses',
        name: N_('CURSES PACK'),
        short: N_('CURSES'),
        price: 45,
        luck: 2,
        level: 6,
        deals: ['curses'],
        odds: LINE_ODDS
    },
    {
        id: 'stack',
        line: 'stack',
        name: N_('STACK PACK'),
        short: N_('STACK'),
        price: 45,
        luck: 2,
        level: 8,
        deals: ['stack'],
        odds: LINE_ODDS
    },
];


export const STARTER_PACK = {
    id: 'starter',
    name: N_('STARTER PACK'),
    short: N_('STARTER'),
    price: 0,
    luck: 0,
    odds: null
};

const BY_ID = {};
for (const p of PACKS) BY_ID[p.id] = p;
for (const p of LINE_PACKS) BY_ID[p.id] = p;
BY_ID.starter = STARTER_PACK;


export function packById(id) {
    return BY_ID[id] || null;
}


export const SELL = {
    common: 2,
    uncommon: 5,
    rare: 25
};


export const REROLL = true;


const LINE_OF = new Map();
for (const c of CARDS)
    if (c && c.id) LINE_OF.set(c.id, c.pack || 'core');
export const lineOf = (id) => LINE_OF.get(id) || 'core';

const pools = {};







export function poolOf(tier) {
    const lv = menuLevel();
    const key = tier + '@' + lv;
    if (pools[key]) return pools[key];
    const out = {
        common: [],
        uncommon: [],
        rare: []
    };
    const pk = packById(tier);
    if (pk && pk.deals) {
        for (const id of PACK_CARD_IDS) {
            if (pk.deals.indexOf(lineOf(id)) === -1) continue;
            if (!cardReleased(id, lv)) continue;
            const r = rarityOf(id);
            (out[r] || out.common).push(id);
        }
    }
    pools[key] = out;
    return out;
}


function hasCards(tier) {
    const q = poolOf(tier);
    return q.common.length + q.uncommon.length + q.rare.length > 0;
}


export const POOL = {};
for (const r of RARITIES) Object.defineProperty(POOL, r, {
    enumerable: true,
    get: () => poolOf('basic')[r]
});


export function openLines() {
    return LINE_PACKS.filter((p) => hasCards(p.id));
}


export function playerLevel() {
    try {
        return getProgress().level || 1;
    } catch (e) {
        return 1;
    }
}


export function packLevel(tier) {
    const pk = packById(tier);
    return (pk && pk.level) || 0;
}


export function packLocked(tier) {
    const n = packLevel(tier);
    return n > 1 && playerLevel() < n;
}


export function packsUnlockedBetween(a, b) {
    if (!cardShopOn() || !(b > a)) return [];
    return openLines().filter((p) => p.level > a && p.level <= b);
}

const owns = (id) => copiesOf(id) > 0;








export function cardOdds(tier) {
    const pk = packById(tier);
    const out = [];
    if (!pk || !pk.odds) return out;
    const odds = rarityOdds(tier);
    const pool = poolOf(tier);
    for (const r of RARITIES) {
        const pr = odds[r] || 0;
        const ids = pool[r];
        const n = ids.length;
        if (!(pr > 0) || !n) continue;
        let k = 0;
        for (const id of ids)
            if (owns(id)) k++;
        const kn = REROLL ? k / n : 0;
        for (const id of ids) {
            const c = copiesOf(id);
            const p = c > 0 ? (REROLL ? pr * k / (n * n) : pr / n) : pr * (1 / n) * (1 + kn);
            out.push({
                id,
                rarity: r,
                p,
                owned: c > 0,
                copies: c
            });
        }
    }
    return out;
}






export function rarityOdds(tier) {
    const pk = packById(tier);
    const out = {
        common: 0,
        uncommon: 0,
        rare: 0
    };
    if (!pk || !pk.odds) return out;
    const pool = poolOf(tier);
    let s = 0;
    for (const r of RARITIES)
        if (pool[r].length) s += pk.odds[r] || 0;
    if (!(s > 0)) return out;
    const whole = Math.abs(s - 1) < 1e-9;
    for (const r of RARITIES)
        if (pool[r].length) out[r] = whole ? (pk.odds[r] || 0) : (pk.odds[r] || 0) / s;
    return out;
}


export function newCardChance(tier) {
    const pk = packById(tier);
    if (!pk || !pk.odds) return 0;
    const odds = rarityOdds(tier);
    const pool = poolOf(tier);
    let s = 0;
    for (const r of RARITIES) {
        const pr = odds[r] || 0;
        const ids = pool[r];
        const n = ids.length;
        if (!(pr > 0) || !n) continue;
        let k = 0;
        for (const id of ids)
            if (owns(id)) k++;
        const miss = (n - k) / n;
        s += pr * miss * (REROLL ? 1 + k / n : 1);
    }
    return Math.min(1, s);
}


export function missingOf(rarity, tier = 'basic') {
    let m = 0;
    for (const id of poolOf(tier)[rarity] || [])
        if (!owns(id)) m++;
    return m;
}





export function rollCard(tier, rng = Math.random) {
    const pk = packById(tier);
    if (!pk || !pk.odds) return null;
    const odds = rarityOdds(tier);
    const pool = poolOf(tier);
    let u = rng();
    let rarity = null;
    for (const r of RARITIES) {
        const pr = odds[r] || 0;
        if (!(pr > 0)) continue;
        rarity = r;
        if (u < pr) break;
        u -= pr;
    }
    if (!rarity) return null;
    const ids = pool[rarity];
    let id = ids[Math.min(ids.length - 1, (rng() * ids.length) | 0)];
    let rerolled = false;
    if (REROLL && owns(id)) {
        rerolled = true;
        id = ids[Math.min(ids.length - 1, (rng() * ids.length) | 0)];
    }
    return {
        id,
        rarity,
        rerolled
    };
}



function deal(tier, rng, how, pick = '') {
    const roll = pick ? {
        id: pick,
        rarity: rarityOf(pick),
        rerolled: false
    } : rollCard(tier, rng);
    if (!roll) return null;
    const card = cardById(roll.id);
    const had = copiesOf(roll.id);
    const copies = addCopy(roll.id);
    const opened = notePackOpened();
    const dupe = had > 0;
    const n = ownedCount();
    try {
        track('pack_open', {
            card: roll.id,
            rarity: roll.rarity,
            tier,
            dupe: dupe ? 1 : 0,
            how
        });
        if (!dupe) track('unlock', {
            card: roll.id,
            rarity: roll.rarity,
            n: n - (TOTAL_CARDS - PACK_CARD_IDS.length)
        });
    } catch (e) {}
    return {
        ok: true,
        tier,
        card,
        id: roll.id,
        rarity: roll.rarity,
        rerolled: roll.rerolled,
        dupe,
        copies,
        owned: n,
        total: TOTAL_CARDS,
        opened,
        sell: SELL[roll.rarity] || 0,
    };
}






export function buyPack(tier, rng = Math.random) {
    const pk = packById(tier);
    if (!pk || !pk.odds || !(pk.price > 0) || !hasCards(tier)) return {
        ok: false,
        why: 'unknown'
    };
    if (!cardShopOn()) return {
        ok: false,
        why: 'off'
    };
    if (packLocked(tier)) return {
        ok: false,
        why: 'locked'
    };
    if (getCoins() < pk.price || !spendCoins(pk.price)) return {
        ok: false,
        why: 'poor'
    };
    const res = deal(tier, rng, 'buy');
    try {
        track('pack_buy', {
            tier,
            price: pk.price,
            coins: getCoins(),
            bal: getCoins()
        });
    } catch (e) {}
    res.price = pk.price;
    return res;
}


export function canAfford(tier) {
    const pk = packById(tier);
    return !!pk && pk.price > 0 && getCoins() >= pk.price;
}









export function openStoredPack(tier, rng = Math.random, how = 'stored', pick = '') {
    const pk = packById(tier);
    if (!pk || !pk.odds || !hasCards(tier)) return null;
    if (!takePack(tier)) return null;
    const res = deal(tier, rng, how, pick && canDeal(tier, pick) ? pick : '');
    res.price = 0;
    return res;
}


export function canDeal(tier, id) {
    const r = rarityOf(id);
    return (rarityOdds(tier)[r] || 0) > 0 && (poolOf(tier)[r] || []).indexOf(id) !== -1;
}


export function storedPacks() {
    const out = [];
    for (const p of PACKS) {
        const n = packsOf(p.id);
        if (n > 0) out.push({
            tier: p.id,
            n
        });
    }
    for (const p of LINE_PACKS) {
        const n = packsOf(p.id);
        if (n > 0) out.push({
            tier: p.id,
            n
        });
    }
    const s = packsOf('starter');
    if (s > 0) out.push({
        tier: 'starter',
        n: s
    });
    return out;
}




export function sellValue(id) {
    if (PACK_CARD_IDS.indexOf(id) === -1) return 0;
    return SELL[rarityOf(id)] || 0;
}


export function dupesOf(id) {
    if (PACK_CARD_IDS.indexOf(id) === -1) return 0;
    return Math.max(0, copiesOf(id) - 1);
}


export function sellDupes(id, n = 1) {
    const v = sellValue(id);
    if (!v) return 0;
    const took = removeCopies(id, Math.min(n, dupesOf(id)));
    if (!took) return 0;
    const coins = took * v;
    refundCoins(coins);
    try {
        track('card_sell', {
            card: id,
            n: took,
            coins,
            bal: getCoins()
        });
    } catch (e) {}
    return coins;
}


export function dupeTotals() {
    let cards = 0,
        copies = 0,
        coins = 0;
    for (const id of PACK_CARD_IDS) {
        const d = dupesOf(id);
        if (!d) continue;
        cards++;
        copies += d;
        coins += d * sellValue(id);
    }
    return {
        cards,
        copies,
        coins
    };
}


export function sellAllDupes() {
    let coins = 0,
        copies = 0;
    for (const id of PACK_CARD_IDS) {
        const d = dupesOf(id);
        if (!d) continue;
        const v = sellValue(id);
        const took = removeCopies(id, d);
        copies += took;
        coins += took * v;
    }
    if (coins > 0) {
        refundCoins(coins);
        try {
            track('card_sell', {
                card: '*',
                n: copies,
                coins,
                bal: getCoins()
            });
        } catch (e) {}
    }
    return coins;
}








const matchQ = [];


export function grantPack(tier, inMatch = false) {
    if (!cardShopOn() || !packById(tier)) return false;
    addPacks(tier, 1);
    if (inMatch) matchQ.push(tier);
    return true;
}


export function nextMatchPack() {
    while (matchQ.length) {
        const tier = matchQ.shift();
        if (packsOf(tier) > 0) return tier;
    }
    return null;
}

export function matchPacksQueued() {
    return matchQ.length;
}
export function clearMatchPacks() {
    matchQ.length = 0;
}













export function packGoal(coins) {
    if (!cardShopOn()) return null;
    let missing = 0;
    for (const r of RARITIES) missing += missingOf(r, PACKS[0].id);
    if (missing <= 0) return null;
    const c = Math.max(0, Math.floor(Number(coins) || 0));
    const price = PACKS[0].price;
    const affordable = Math.floor(c / price);
    return {
        stored: totalPacks(),
        affordable,
        left: affordable > 0 ? 0 : price - c,
        missing,
        price
    };
}


export function rngFor(seed) {
    return mulberry32(seed >>> 0);
}
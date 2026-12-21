/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */










































import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    mulberry32,
    clamp
} from '../shared.js';
import {
    CARDS,
    cardById
} from '../combat/cards.js';
import {
    levelFromXp,
    xpAtLevel,
    getProgress,
    godMode
} from './progression.js';

const KEY = 'br_unlocks';
const VERSION = 1;











export const STARTER_CARDS = [
    'bigBullet',
    'huge',
    'quickShot',
    'burst',
    'combine',
    'tank',
    'poison',
    'timedDetonation',
    'quickReload',
    'spray',
    'ricochet',
    'buckshot',
    'explosiveBullets',
    'barrage',
];









export const UNLOCK_ORDER = [
    'homing',
    'glassCannon',
    'dazzle',
    'phoenix',
    'targetBounce',
    'coldBullets',
    'parasite',
    'remote',
    'scavenger',
    'fastForward',
    'thruster',
    'lifeStealer',
    'tasteOfBlood',
    'windUp',
    'mayhem',
    'drillAmmo',
    'grow',
    'steadyShot',
    'brawler',
    'chillingPresence',
    'sneaky',
    'leech',
    'carefulPlanning',
    'radiance',
    'chase',
    'fastball',
    'demonicPact',
    'pristinePerseverance',
    'decay',
    'trickster',
];

export const UNLOCK_COUNT = UNLOCK_ORDER.length;






export const collectible = (c) => !!(c && c.id && !c.variantOf);







export const PACK_CARD_IDS = CARDS
    .filter((c) => collectible(c) && STARTER_CARDS.indexOf(c.id) === -1)
    .map((c) => c.id);


export const TOTAL_CARDS = STARTER_CARDS.length + PACK_CARD_IDS.length;


export const TRACK_TOTAL = STARTER_CARDS.length + UNLOCK_COUNT;




const PINNED = new Set([1, 2, 4, 30]);



const BANDS = [
    [1, 10],
    [11, 20],
    [21, 30]
];



export const CARD_COST_BASE = 150;
export const CARD_COST_STEP = 27;


export function cardCost(n) {
    return CARD_COST_BASE + CARD_COST_STEP * (Math.max(1, n | 0) - 1);
}


export function cumCost(n) {
    const k = clamp(n | 0, 0, UNLOCK_COUNT);
    return CARD_COST_BASE * k + CARD_COST_STEP * (k * (k - 1)) / 2;
}


export function unlocksAtLevel(level) {
    const xp = xpAtLevel(Math.max(1, level | 0));
    let n = 0;
    while (n < UNLOCK_COUNT && cumCost(n + 1) <= xp) n++;
    return n;
}




export const MATCH_XP_EST = 240;



const RARITY_OF = new Map();
for (const c of CARDS)
    if (c && c.id) RARITY_OF.set(c.id, c.rarity || 'common');


export function rarityOf(id) {
    return RARITY_OF.get(id) || 'common';
}

const orderCache = new Map();









export function orderFor(seed) {
    const s = seed >>> 0;
    const hit = orderCache.get(s);
    if (hit) return hit;
    const out = UNLOCK_ORDER.slice();
    for (let b = 0; b < BANDS.length; b++) {
        const [lo, hi] = BANDS[b];
        const byRarity = new Map();
        for (let slot = lo; slot <= hi; slot++) {
            if (PINNED.has(slot)) continue;
            const r = rarityOf(out[slot - 1]);
            if (!byRarity.has(r)) byRarity.set(r, []);
            byRarity.get(r).push(slot);
        }


        const rarities = [...byRarity.keys()].sort();
        for (let ri = 0; ri < rarities.length; ri++) {
            const slots = byRarity.get(rarities[ri]);
            if (slots.length < 2) continue;
            const rng = mulberry32((s ^ (b + 1) * 0x9e3779b9 ^ (ri + 1) * 0x85ebca6b) >>> 0);
            const cards = slots.map((slot) => out[slot - 1]);
            for (let i = cards.length - 1; i > 0; i--) {
                const j = (rng() * (i + 1)) | 0;
                const t = cards[i];
                cards[i] = cards[j];
                cards[j] = t;
            }
            for (let i = 0; i < slots.length; i++) out[slots[i] - 1] = cards[i];
        }
    }
    orderCache.set(s, out);
    return out;
}



let st = null;

function freshSeed() {

    const a = (Date.now() & 0xffffffff) >>> 0;
    const b = (Math.random() * 0x100000000) >>> 0;
    return ((a ^ b) >>> 0) || 1;
}







function migrate() {
    let level = 1;
    try {
        level = levelFromXp(getProgress().xp).level;
    } catch (e) {
        level = 1;
    }
    const n = unlocksAtLevel(level);
    let xp = 0;
    try {
        xp = Math.max(0, xpAtLevel(level) - cumCost(n));
    } catch (e) {
        xp = 0;
    }
    return {
        v: VERSION,
        seed: freshSeed(),
        n,
        xp
    };
}

function load() {
    if (st) return st;
    const raw = saveGetJson(KEY, null);
    if (raw && (raw.v | 0) === VERSION) {
        st = {
            v: VERSION,
            seed: (raw.seed >>> 0) || freshSeed(),
            n: clamp(raw.n | 0, 0, UNLOCK_COUNT),
            xp: Math.max(0, Math.floor(raw.xp || 0)),
        };
    } else {
        st = migrate();
        save();
    }
    return st;
}

function save() {
    if (st) saveSetJson(KEY, st);
}


export function resetUnlocks(seed = 1) {
    st = {
        v: VERSION,
        seed: seed >>> 0,
        n: 0,
        xp: 0
    };
    save();
    return st;
}


export function myOrder() {
    return orderFor(load().seed);
}


export function unlockedCount() {
    return cardShopOn() ? ownedCount() - STARTER_CARDS.length : load().n;
}


export function unlockedIds() {
    if (cardShopOn()) {
        const c = loadCards();
        return STARTER_CARDS.concat(PACK_CARD_IDS.filter((id) => (c.own[id] | 0) > 0));
    }
    const s = load();
    return STARTER_CARDS.concat(orderFor(s.seed).slice(0, s.n));
}






export function myPool(withTrial = true) {
    if (deckAll()) return new Set(STARTER_CARDS.concat(PACK_CARD_IDS));
    const out = new Set(unlockedIds());

    if (withTrial && trialSource) {
        try {
            for (const id of trialSource() || [])
                if (PACK_CARD_IDS.indexOf(id) !== -1) out.add(id);
        } catch (e) {}
    }
    return out;
}



let trialSource = null;

export function setTrialSource(fn) {
    trialSource = typeof fn === 'function' ? fn : null;
}

let deckFlag = null;






export function deckAll() {
    if (deckFlag === null) {
        deckFlag = false;
        try {
            if (typeof location !== 'undefined' && location &&
                /^(localhost|127\.0\.0\.1|\[::1\])$/.test(String(location.hostname || '')) &&
                /[?&]deck=all(?:&|$)/.test(String(location.search || ''))) deckFlag = true;
        } catch (e) {
            deckFlag = false;
        }
    }
    return deckFlag;
}


export function setDeckAll(on) {
    deckFlag = on == null ? null : !!on;
}

export function isUnlocked(id) {
    if (STARTER_CARDS.indexOf(id) !== -1) return true;
    if (cardShopOn()) return (loadCards().own[id] | 0) > 0;
    const s = load();
    return orderFor(s.seed).slice(0, s.n).indexOf(id) !== -1;
}








export function poolForLevel(level) {
    const n = unlocksAtLevel(level);
    return new Set(STARTER_CARDS.concat(UNLOCK_ORDER.slice(0, n)));
}







export function creditMatch(xp) {

    if (cardShopOn()) {
        const n = ownedCount() - STARTER_CARDS.length;
        return {
            card: null,
            n,
            banked: 0,
            cost: 0,
            remaining: PACK_CARD_IDS.length - n
        };
    }
    const s = load();
    s.xp += Math.max(0, Math.round(xp || 0));
    let card = null;
    if (s.n < UNLOCK_COUNT) {
        const cost = cardCost(s.n + 1);
        if (s.xp >= cost) {
            s.xp -= cost;
            const id = orderFor(s.seed)[s.n];
            s.n++;
            card = cardById(id);
        }
    } else {
        s.xp = 0;
    }
    save();
    return {
        card,
        n: s.n,
        banked: s.xp,
        cost: s.n < UNLOCK_COUNT ? cardCost(s.n + 1) : 0,
        remaining: UNLOCK_COUNT - s.n,
    };
}


export function matchesToNext() {
    const s = load();
    if (s.n >= UNLOCK_COUNT) return 0;
    const left = cardCost(s.n + 1) - s.xp;
    return Math.max(1, Math.ceil(left / MATCH_XP_EST));
}





export function collectionStats() {
    const owned = new Set(unlockedIds());

    const shop = cardShopOn();
    const total = shop ? TOTAL_CARDS : TRACK_TOTAL;
    const byRarity = {};
    for (const c of CARDS) {
        if (!collectible(c) || (!shop && c.pack)) continue;
        const r = c.rarity || 'common';
        if (!byRarity[r]) byRarity[r] = {
            owned: 0,
            total: 0
        };
        byRarity[r].total++;
        if (owned.has(c.id)) byRarity[r].owned++;
    }
    return {
        owned: owned.size,
        total,
        frac: owned.size / total,
        byRarity,
        complete: owned.size >= total,
    };
}


export function trackProgress() {
    const s = load();
    if (s.n >= UNLOCK_COUNT) return 1;
    return clamp(s.xp / cardCost(s.n + 1), 0, 1);
}


























const KEY_CARDS = 'br_cards';


export const PACK_TIERS = ['basic', 'lucky', 'super', 'legendary', 'stack', 'curses', 'mobility', 'gamble', 'starter'];


export const SHOP_GIFT = {
    basic: 2,
    lucky: 1
};

const COPY_MAX = 999;
const PACK_MAX = 999;

let shopFlag = null;

function detectShop() {
    try {
        if (typeof location === 'undefined' || !location) return false;
        return !/[?&]shop=0(?:&|$)/.test(String(location.search || ''));
    } catch (e) {
        return false;
    }
}


export function cardShopOn() {
    if (shopFlag === null) shopFlag = detectShop();
    return shopFlag;
}


export function setCardShopOn(on) {
    shopFlag = on == null ? null : !!on;
    cards = null;
}

let cards = null;
let cardsVer = 1;

function blankCards() {
    const packs = {};
    for (const k of PACK_TIERS) packs[k] = 0;
    return {
        v: 1,
        own: {},
        packs,
        gift: 0,
        giftSeen: 0,
        opened: 0
    };
}

const intIn = (v, lo, hi) => {
    const n = Math.floor(Number(v));
    return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : lo;
};

function loadCards() {
    if (cards) return cards;
    const raw = saveGetJson(KEY_CARDS, null);
    if (raw && typeof raw === 'object' && (raw.v | 0) === 1) {
        const c = blankCards();
        const own = raw.own && typeof raw.own === 'object' ? raw.own : {};
        for (const id of PACK_CARD_IDS) {
            const n = intIn(own[id], 0, COPY_MAX);
            if (n > 0) c.own[id] = n;
        }
        const packs = raw.packs && typeof raw.packs === 'object' ? raw.packs : {};
        for (const k of PACK_TIERS) c.packs[k] = intIn(packs[k], 0, PACK_MAX);
        c.gift = raw.gift ? 1 : 0;
        c.giftSeen = raw.giftSeen ? 1 : 0;
        c.opened = intIn(raw.opened, 0, 1e9);
        cards = c;
    } else {
        cards = migrateCards();
        saveCards();
    }
    if (godMode()) godCards(cards);
    return cards;
}

function saveCards() {
    cardsVer++;
    if (godMode()) return;
    if (cards) saveSetJson(KEY_CARDS, cards);
}






function godCards(c) {
    for (const id of PACK_CARD_IDS) c.own[id] = Math.max(c.own[id] | 0, 3);
    for (const k of PACK_TIERS)
        if (k !== 'starter') c.packs[k] = Math.max(c.packs[k] | 0, 5);
    return c;
}

function migrateCards() {
    const c = blankCards();
    let ids = [];
    let played = false;
    const old = saveGetJson(KEY, null);
    if (old && typeof old === 'object' && (old.v | 0) === VERSION) {
        const n = clamp(old.n | 0, 0, UNLOCK_COUNT);
        ids = orderFor((old.seed >>> 0) || 1).slice(0, n);
        if (n > 0 || (old.xp | 0) > 0) played = true;
    } else {
        let level = 1;
        try {
            level = levelFromXp(getProgress().xp).level;
        } catch (e) {
            level = 1;
        }
        ids = UNLOCK_ORDER.slice(0, unlocksAtLevel(level));
    }
    try {
        if ((getProgress().xp | 0) > 0) played = true;
    } catch (e) {}
    for (const id of ids) c.own[id] = 1;
    if (played) {
        for (const k of Object.keys(SHOP_GIFT)) c.packs[k] += SHOP_GIFT[k];
        c.gift = 1;
    }
    return c;
}


export function cardsVersion() {
    return cardsVer;
}


export function copiesOf(id) {
    if (STARTER_CARDS.indexOf(id) !== -1) return 1;
    return loadCards().own[id] | 0;
}


export function ownedCount() {
    const c = loadCards();
    let n = STARTER_CARDS.length;
    for (const id of PACK_CARD_IDS)
        if ((c.own[id] | 0) > 0) n++;
    return n;
}


export function addCopy(id) {
    if (PACK_CARD_IDS.indexOf(id) === -1) return copiesOf(id);
    const c = loadCards();
    c.own[id] = Math.min(COPY_MAX, (c.own[id] | 0) + 1);
    saveCards();
    return c.own[id];
}





export function removeCopies(id, n) {
    if (PACK_CARD_IDS.indexOf(id) === -1) return 0;
    const c = loadCards();
    const have = c.own[id] | 0;
    const take = Math.max(0, Math.min(Math.floor(n) || 0, have - 1));
    if (!take) return 0;
    c.own[id] = have - take;
    saveCards();
    return take;
}


export function packsOf(tier) {
    return loadCards().packs[tier] | 0;
}


export function totalPacks() {
    const c = loadCards();
    let n = 0;
    for (const k of PACK_TIERS) n += c.packs[k] | 0;
    return n;
}

export function addPacks(tier, n = 1) {
    if (PACK_TIERS.indexOf(tier) === -1) return 0;
    const c = loadCards();
    c.packs[tier] = Math.min(PACK_MAX, (c.packs[tier] | 0) + Math.max(0, Math.floor(n) || 0));
    saveCards();
    return c.packs[tier];
}


export function takePack(tier) {
    const c = loadCards();
    if (!((c.packs[tier] | 0) > 0)) return false;
    c.packs[tier]--;
    saveCards();
    return true;
}


export function notePackOpened() {
    const c = loadCards();
    c.opened++;
    saveCards();
    return c.opened;
}


export function packsOpened() {
    return loadCards().opened | 0;
}


export function giftUnseen() {
    const c = loadCards();
    return !!(c.gift && !c.giftSeen);
}

export function markGiftSeen() {
    const c = loadCards();
    if (c.giftSeen) return;
    c.giftSeen = 1;
    saveCards();
}


export function resetCards(over = null) {
    const c = blankCards();
    if (over && typeof over === 'object') {
        if (over.own)
            for (const id of Object.keys(over.own)) c.own[id] = over.own[id] | 0;
        if (over.packs)
            for (const k of Object.keys(over.packs)) c.packs[k] = over.packs[k] | 0;
        for (const k of ['gift', 'giftSeen', 'opened'])
            if (k in over) c[k] = over[k] | 0;
    }
    cards = c;
    saveCards();
    return c;
}


export function reloadCards() {
    cards = null;
}
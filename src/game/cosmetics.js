/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





























import {
    saveGet,
    saveSet
} from '../save.js';
import {
    refundCoins,
    xpAtLevel,
    COIN_MATCH,
    COIN_PER_KILL,
    COIN_PER_ROUND,
    COIN_WIN,
    COIN_PER_MARGIN
} from './progression.js';
import {
    EMOTES,
    DEFAULT_EMOTE,
    emoteById
} from './emotes.js';
import {
    WEARABLES,
    WEAR_KEYS,
    wearById,
    RETIRED,
    resolveWear
} from './wearables.js';
import {
    WEAR_CATS,
    WEAR_CV,
    RARITY_TIER,
    cleanTiers
} from '../combat/wear.js';
import {
    defaultLook,
    decodeLook,
    encodeLook,
    lookCodeOk,
    rgb15,
    hex15,
    botLook,
    finishIds,
    HAIR_STYLES,
    BEARD_STYLES,
    SKIN_FX,
    HAIR_NATIVE,
    BEARD_NATIVE,
} from './look.js';
import {
    spendCp,
    canAffordCp,
    cpStarter
} from './cp.js';
import {
    N_
} from '../i18n.js';
import {
    track
} from '../analytics.js';

const KEY = 'br_cos';
const PAID_KEY = 'br_cos_rf';
const BOUGHT_KEY = 'br_wear';
const LOOK_KEY = 'br_look';

export const SLOTS = [{
        key: 'emote',
        label: N_('IN-GAME'),
        short: 'E'
    },
    {
        key: 'emJoin',
        label: N_('JOIN'),
        short: 'J'
    },
    {
        key: 'emWin',
        label: N_('WIN'),
        short: 'W'
    },
];


const LOOK_SLOTS = ['hair', 'beard', 'iris', 'skin'];


export function itemById(id) {
    return emoteById(id) || wearById(id);
}




export const TIER_CP = [0, 120, 300, 600, 1000];
export const GOLD_CP = 1400;

export const MOVE_CP = {
    STARTER: 0,
    COMMON: 80,
    RARE: 160,
    EPIC: 280,
    LEGENDARY: 400
};

export const FINISH_CP = {
    crimson: 160,
    molten: 280,
    galaxy: 400,
    prism: 400,
    goldskin: 600
};


export function cpPriceOf(id) {
    const e = emoteById(id);
    if (e) return MOVE_CP[e.tier] != null ? MOVE_CP[e.tier] : MOVE_CP.LEGENDARY;
    const w = wearById(id);
    if (!w) return 0;
    if (FINISH_CP[id] != null) return FINISH_CP[id];
    if (!WEAR_CATS.includes(w.cat)) return 0;
    return w.tier === 'GOLD' ? GOLD_CP : TIER_CP[RARITY_TIER[w.tier] || 1];
}






export const FREE_NOW = WEARABLES.filter((w) => !WEAR_CATS.includes(w.cat) && FINISH_CP[w.id] == null).map((w) => w.id);
const FREE_SET = new Set(FREE_NOW);



function blank() {
    const c = {
        owned: [DEFAULT_EMOTE],
        emote: DEFAULT_EMOTE,
        emJoin: DEFAULT_EMOTE,
        emWin: DEFAULT_EMOTE
    };
    for (const k of WEAR_KEYS) c[k] = '';
    return c;
}

let cache = null;
let bought = null;
let lookStr = null;
let snap = null;
let refunds = [];
let news = null;

function readPaid() {
    let paid = [];
    try {
        const raw = saveGet(PAID_KEY);
        if (raw) paid = JSON.parse(raw) || [];
    } catch (e) {
        paid = [];
    }
    return Array.isArray(paid) ? paid : [];
}

function writePaid(paid) {
    try {
        saveSet(PAID_KEY, JSON.stringify(paid));
    } catch (e) {}
}


function payRetired(id) {
    const r = RETIRED[id];
    if (!r) return false;
    const paid = readPaid();
    if (paid.includes(id)) return false;
    paid.push(id);
    writePaid(paid);
    refundCoins(r.price);
    refunds.push({
        id,
        name: r.name,
        price: r.price
    });
    return true;
}


export function takeRetiredRefunds() {
    if (!refunds.length) return refunds;
    const out = refunds;
    refunds = [];
    return out;
}

function load() {
    if (cache) return cache;
    const c = blank();
    let dirty = false;
    try {
        const raw = saveGet(KEY);
        if (raw) {
            const o = JSON.parse(raw);
            if (o && typeof o === 'object') {
                if (Array.isArray(o.owned)) {
                    for (const id of o.owned) {
                        if (RETIRED[id]) {
                            payRetired(id);
                            dirty = true;
                            continue;
                        }
                        if (itemById(id) && !c.owned.includes(id)) c.owned.push(id);
                    }
                }
                cache = c;
                for (const s of SLOTS) {
                    if (typeof o[s.key] === 'string' && emoteById(o[s.key]) && owns(o[s.key])) c[s.key] = o[s.key];
                }
                for (const k of WEAR_KEYS) {
                    const w = wearById(o[k]);
                    if (w && w.cat === k && owns(w.id)) c[k] = w.id;
                }
            }
        }
    } catch (e) {}
    cache = c;
    snap = null;
    migrate(c);
    if (dirty) save();
    return c;
}

function save() {
    snap = null;
    try {
        saveSet(KEY, JSON.stringify(cache));
    } catch (e) {}
}

function loadBought() {
    if (bought) return bought;
    bought = new Set();
    try {
        const raw = saveGet(BOUGHT_KEY);
        const o = raw ? JSON.parse(raw) : null;
        if (o && Array.isArray(o.owned))
            for (const id of o.owned)
                if (itemById(id)) bought.add(id);
    } catch (e) {}
    return bought;
}

function saveBought() {
    snap = null;
    try {
        saveSet(BOUGHT_KEY, JSON.stringify({
            v: 1,
            owned: [...loadBought()]
        }));
    } catch (e) {}
}










function migrate(c) {
    const paid = readPaid();
    let changed = false,
        coins = 0,
        look = false;
    const freed = [];
    for (const id of c.owned) {
        if (!FREE_SET.has(id) || paid.includes('free:' + id)) continue;
        const w = wearById(id);
        paid.push('free:' + id);
        changed = true;
        if (w && w.price > 0) {
            coins += w.price;
            freed.push(id);
        }
    }
    if (!paid.includes('look')) {
        paid.push('look');
        changed = true;
        if (!lookCode()) {
            const L = lookFromSlots(c);
            if (L) {
                writeLook(encodeLook(L));
                look = true;
            }
        }
    }
    if (changed) {
        writePaid(paid);
        try {
            track('cos_migrate', {
                coins,
                freed: freed.length,
                look: look ? 1 : 0,
                owned: c.owned.length
            });
        } catch (e) {}
    }
    if (coins) refundCoins(coins);
    if (coins || look) news = {
        coins: ((news && news.coins) || 0) + coins,
        freed: ((news && news.freed) || []).concat(freed),
        look: look || !!(news && news.look)
    };
}


function lookFromSlots(c) {
    const L = defaultLook();
    let any = false;
    const skin = wearById(c.skin);
    if (skin && skin.cat === 'skin') {
        any = true;
        const fx = SKIN_FX.indexOf(skin.id);
        if (fx > 0) L.skinFx = fx;
        else if (skin.colour) {
            L.skinOn = 1;
            L.skin = rgb15(skin.colour);
        }
    }
    const iris = wearById(c.iris);
    if (iris && iris.cat === 'iris') {
        any = true;
        if (iris.id === 'galaxy') L.irisFx = 2;
        else if (iris.colour) {
            L.irisOn = 1;
            L.iris = rgb15(iris.colour);
            if (iris.glow) L.irisFx = 1;
        }
    }
    const h = HAIR_STYLES.indexOf(c.hair);
    if (h >= 0) {
        any = true;
        L.hair = h + 1;
        L.hairCol = rgb15(HAIR_NATIVE[c.hair] || '#4a2f1d');
    }
    const b = BEARD_STYLES.indexOf(c.beard);
    if (b >= 0) {
        any = true;
        L.beard = b + 1;
        L.beardCol = rgb15(BEARD_NATIVE[c.beard] || '#3a2616');
    }
    return any ? L : null;
}
















export function takeWardrobeNews(cv = 0) {
    load();
    let cp = 0;
    try {
        cp = cpStarter(null);
    } catch (e) {
        cp = 0;
    }
    const n = news;
    news = null;
    if (!cp && !n) return null;
    const had = load().owned.some((id) => {
        const e = emoteById(id);
        return e ? e.tier !== 'STARTER' && e.price > 0 : !!wearById(id);
    });
    return {
        buffs: cv >= WEAR_CV,
        coins: n ? n.coins : 0,
        cp,
        freed: n ? n.freed : [],
        look: !!(n && n.look),
        had
    };
}


export function reloadCosmetics() {
    flushLook();
    cache = null;
    bought = null;
    lookStr = null;
    snap = null;
}


export function resetCosmetics(over = null) {
    cache = Object.assign(blank(), over || {});
    bought = new Set();
    saveBought();
    writeLook('');
    save();
    return cache;
}








const LOOK_SAVE_MS = 1000;
let lookDue = false;
let lookTimer = 0;

function writeLook(code, later = false) {
    lookStr = code || '';
    snap = null;
    lookDue = true;
    if (lookTimer) {
        clearTimeout(lookTimer);
        lookTimer = 0;
    }
    if (later) lookTimer = setTimeout(flushLook, LOOK_SAVE_MS);
    else flushLook();
}


export function flushLook() {
    if (lookTimer) {
        clearTimeout(lookTimer);
        lookTimer = 0;
    }
    if (!lookDue) return;
    lookDue = false;
    try {
        saveSet(LOOK_KEY, lookStr);
    } catch (e) {}
}
try {
    if (typeof addEventListener === 'function') addEventListener('pagehide', flushLook);
    if (typeof document !== 'undefined' && document && document.addEventListener) {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) flushLook();
        });
    }
} catch (e) {}


export function lookCode() {
    if (lookStr == null) {
        let raw = null;
        try {
            raw = saveGet(LOOK_KEY);
        } catch (e) {
            raw = null;
        }
        lookStr = raw && lookCodeOk(raw) ? raw : '';
    }
    return lookStr;
}


export function currentLook() {
    return decodeLook(lookCode()) || defaultLook();
}


export function setLook(look) {
    const code = encodeLook(look);
    if (code !== lookCode()) writeLook(code, true);
    return code;
}


function wornLook(L) {
    const fx = finishIds(L);
    if ((!fx.skin || owns(fx.skin)) && (!fx.iris || owns(fx.iris))) return L;
    const o = Object.assign({}, L);
    if (fx.skin && !owns(fx.skin)) o.skinFx = 0;
    if (fx.iris && !owns(fx.iris)) o.irisFx = 0;
    return o;
}


function nearest(defs, v) {
    const c = parseInt(hex15(v).slice(1), 16);
    let best = null,
        bd = 40 * 40;
    for (const d of defs) {
        if (!d.colour) continue;
        const n = parseInt(d.colour.slice(1), 16);
        const dr = ((c >> 16) & 255) - ((n >> 16) & 255),
            dg = ((c >> 8) & 255) - ((n >> 8) & 255),
            db = (c & 255) - (n & 255);
        const dd = dr * dr + dg * dg + db * db;
        if (dd < bd) {
            bd = dd;
            best = d.id;
        }
    }
    return best;
}
const PLAIN_SKINS = WEARABLES.filter((w) => w.cat === 'skin' && FREE_SET.has(w.id));
const PLAIN_IRISES = WEARABLES.filter((w) => w.cat === 'iris' && FREE_SET.has(w.id));






function legacyIds(L, o) {
    if (L.hair) o.hair = HAIR_STYLES[L.hair - 1];
    if (L.beard) o.beard = BEARD_STYLES[L.beard - 1];
    if (L.skinFx) o.skin = SKIN_FX[L.skinFx];
    else if (L.skinOn) {
        const s = nearest(PLAIN_SKINS, L.skin);
        if (s) o.skin = s;
    }
    if (L.irisFx === 2) o.iris = 'galaxy';
    else if (L.irisFx === 1 && L.irisOn) o.iris = 'crimson';
    else if (L.irisOn) {
        const i = nearest(PLAIN_IRISES, L.iris);
        if (i) o.iris = i;
    }
}










export function equipped() {
    const c = load();
    if (snap) return snap;
    const o = {
        emote: c.emote,
        emJoin: c.emJoin,
        emWin: c.emWin
    };
    for (const k of WEAR_CATS)
        if (c[k]) o[k] = c[k];
    const code = lookCode();
    const L = code ? decodeLook(code) : null;
    if (L) {
        const W = wornLook(L);
        o.lk = W === L ? code : encodeLook(W);
        legacyIds(W, o);
    } else {
        for (const k of LOOK_SLOTS)
            if (c[k]) o[k] = c[k];
    }
    snap = o;
    return o;
}





export function pieceTier(id) {
    const w = wearById(id);
    return w && WEAR_CATS.includes(w.cat) ? (RARITY_TIER[w.tier] || 0) : 0;
}


export function equippedTiers() {
    const e = equipped();
    return WEAR_CATS.map((k) => pieceTier(e[k]));
}


export function getEmote(id) {
    return emoteById(id);
}


export function owns(id) {
    const e = itemById(id);
    if (!e) return false;
    if (cpPriceOf(id) <= 0) return true;
    return load().owned.includes(id) || loadBought().has(id);
}






export function shopGoal() {
    return {
        affordable: 0,
        next: null,
        left: 0
    };
}


export function buy(id) {
    const e = itemById(id);
    if (!e) return 'unknown';
    if (owns(id)) return 'owned';
    const n = cpPriceOf(id);
    if (!canAffordCp(n)) return 'poor';
    if (!spendCp(n, id)) return 'poor';
    loadBought().add(id);
    saveBought();
    return 'ok';
}






export function equip(slotKey, id) {
    if (SLOTS.some((s) => s.key === slotKey)) {
        if (!emoteById(id) || !owns(id)) return false;
        load()[slotKey] = id;
        save();
        return true;
    }
    if (WEAR_KEYS.includes(slotKey)) {
        if (!id) {
            load()[slotKey] = '';
            save();
            return true;
        }
        const w = wearById(id);
        if (!w || w.cat !== slotKey || !owns(id)) return false;
        load()[slotKey] = id;
        save();
        return true;
    }
    return false;
}


export function toggleWear(id) {
    const w = wearById(id);
    if (!w || !owns(id)) return false;
    const c = load();
    if (c[w.cat] === id) {
        c[w.cat] = '';
        save();
        return 'off';
    }
    c[w.cat] = id;
    save();
    return 'on';
}


export function wearing(id) {
    const w = wearById(id);
    return !!w && load()[w.cat] === id;
}


export function slotsHolding(id) {
    const c = load();
    return SLOTS.filter((s) => c[s.key] === id);
}

const dressed = new WeakMap();
const dressedBare = new Map();
const tierPools = new Map();







function piecesAt(cat, tier) {
    const k = cat + ':' + tier;
    let pool = tierPools.get(k);
    if (!pool) {
        pool = [];
        for (let d = 0; d < 4 && !pool.length; d++) {
            for (const t of d ? [tier - d, tier + d] : [tier]) {
                if (pool.length) break;
                const all = WEARABLES.filter((w) => w.cat === cat && RARITY_TIER[w.tier] === t);
                const plain = all.filter((w) => w.set !== 'gold');
                pool = (plain.length ? plain : all).map((w) => w.id);
            }
        }
        tierPools.set(k, pool);
    }
    return pool;
}















export function dressSeat(game, slot, cos) {
    const g = game && game.gearBySlot ? game.gearBySlot[slot] : null;
    const base = cos && typeof cos === 'object' ? cos : null;
    const t = g && g.w != null ? cleanTiers(g.w) : null;
    if (!t) return base;
    const seed = (game.versus && game.versus.seed) >>> 0;
    const key = t.join('') + ':' + seed;
    const hit = base ? dressed.get(base) : null;
    if (hit && hit.key === key) return hit.cos;
    const bareKey = slot + ':' + key;
    if (!base && dressedBare.has(bareKey)) return dressedBare.get(bareKey);
    const out = Object.assign({}, base || {});
    for (let i = 0; i < WEAR_CATS.length; i++) {
        const cat = WEAR_CATS[i],
            tier = t[i];
        if (!tier) {
            if (cat !== 'shoes') delete out[cat];
            continue;
        }
        const own = wearById(out[cat]);
        if (own && own.cat === cat && pieceTier(own.id) === tier) continue;
        const pool = piecesAt(cat, tier);
        if (!pool.length) {
            delete out[cat];
            continue;
        }
        const h = Math.imul((seed ^ Math.imul(slot + 1, 0x9e3779b1)) + Math.imul(i + 1, 0x85ebca6b), 0x2c1b3c6d) >>> 0;
        out[cat] = pool[((h ^ (h >>> 15)) >>> 0) % pool.length];
    }
    if (base) dressed.set(base, {
        key,
        cos: out
    });
    else dressedBare.set(bareKey, out);
    return out;
}


















export function roomColours(game) {
    const net = game && game.online ? game.net : null;
    const meta = net && net.playing ? net.matchMeta : null;
    return !!meta && !meta.ltm && !meta.sandbox && !meta.pq;
}

const unskinned = new WeakMap();






export function withoutSkin(cos) {
    if (!cos || typeof cos !== 'object') return cos;
    const hit = unskinned.get(cos);
    if (hit) return hit;
    let out = cos;
    const L = typeof cos.lk === 'string' ? decodeLook(cos.lk) : null;
    if ((L && (L.skinOn || L.skinFx)) || cos.skin) {
        const gold = resolveWear(cos).gold;
        out = Object.assign({}, cos);
        delete out.skin;
        if (L && (L.skinOn || L.skinFx)) out.lk = encodeLook(Object.assign({}, L, {
            skinOn: 0,
            skinFx: 0
        }));
        if (gold) out.goldSet = 1;
    }
    unskinned.set(cos, out);
    return out;
}


export function roomWear(game, cos) {
    return roomColours(game) ? withoutSkin(cos) : cos;
}







export function loadoutFor(game, slot) {
    if (!game) return null;
    const net = game.net;
    if (game.online && net && net.playing) {
        const p = game.versus && game.versus.profiles && game.versus.profiles[slot];
        return roomWear(game, dressSeat(game, slot, (p && p.cos) || null));
    }
    if (slot === 0) {
        try {
            return equipped();
        } catch (e) {
            return null;
        }
    }
    return null;
}








export function botLifetimeCoins(level, elo = null, stats = null) {
    const lv = Math.max(1, level | 0);
    if (lv <= 1) return 0;
    const t = botTaste(elo, lv);
    if (stats && stats.m > 0) {
        const m = stats.m,
            w = Math.max(0, Math.min(m, stats.w | 0)),
            k = Math.max(0, stats.k | 0);
        const rounds = w * 3 + (m - w) * 1.3;
        return Math.round(COIN_MATCH * m + COIN_PER_KILL * k + COIN_PER_ROUND * rounds + (COIN_WIN + COIN_PER_MARGIN * 1.6) * w);
    }
    const matches = xpAtLevel(lv) / 165;
    const wr = 0.3 + 0.45 * t;
    const perMatch = COIN_MATCH + COIN_PER_KILL * (3 + 5 * t) + COIN_PER_ROUND * (1.3 + 1.7 * wr) + (COIN_WIN + COIN_PER_MARGIN * 1.6) * wr;
    return Math.round(matches * perMatch);
}


function botTaste(elo, level) {
    const e = typeof elo === 'number' && isFinite(elo) ? elo : 700 + 30 * Math.max(0, level - 2);
    return Math.max(0, Math.min(1, (e - 750) / 1150));
}









export function botCosmetics(seed, level, elo = null, stats = null) {
    let h = (seed >>> 0) ^ 0x2c1b3c6d;
    const next = () => {
        h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
        h = (h ^ (h + Math.imul(h ^ (h >>> 7), 0x297a2d39))) >>> 0;
        return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
    };
    const t = botTaste(elo, level);

    const lean = 0.35 + 1.4 * t;
    const choose = (opts) => {
        if (!opts.length) return null;
        let sum = 0;
        const wts = opts.map((o) => {
            const x = Math.pow(o.price + 60, lean);
            sum += x;
            return x;
        });
        let r = next() * sum;
        for (let i = 0; i < opts.length; i++) {
            r -= wts[i];
            if (r <= 0) return opts[i];
        }
        return opts[opts.length - 1];
    };

    const earned = botLifetimeCoins(level, elo, stats);
    let wallet = earned * Math.min(1, 0.45 + 0.45 * t + 0.2 * (next() - 0.5));

    const mainDef = choose(EMOTES.filter((e) => e.price <= wallet * 0.4 + 1));
    const main = mainDef ? mainDef.id : DEFAULT_EMOTE;
    wallet -= mainDef ? mainDef.price : 0;
    const sideDef = choose(EMOTES.filter((e) => e.price <= Math.min(wallet * 0.25, mainDef ? mainDef.price : 0) && e.id !== main));
    const side = sideDef ? sideDef.id : main;
    wallet -= sideDef ? sideDef.price : 0;
    const out = {
        emote: next() < 0.55 ? main : side,
        emJoin: main,
        emWin: next() < 0.45 ? main : side,
    };

    const order = WEAR_CATS.slice();
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
    }
    const wealth = Math.min(1, earned / 6000);
    for (const k of order) {
        const base = k === 'hat' || k === 'shoes' ? 0.65 : 0.45;
        const want = Math.min(0.95, base * (0.7 + 0.5 * t + 0.5 * wealth));
        if (next() >= want) continue;

        const w = choose(WEARABLES.filter((x) => x.cat === k && x.price <= wallet * 0.55 + 1));
        if (!w) continue;
        out[k] = w.id;
        wallet -= w.price;
    }

    const look = botLook((seed ^ 0x6c8e9cf5) >>> 0, t > 0.55 && wealth > 0.6 && next() < 0.3);
    out.lk = encodeLook(look);
    legacyIds(look, out);
    return out;
}
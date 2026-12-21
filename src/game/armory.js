/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    GUNS,
    PARTS,
    SLOTS,
    SLOT_KEY,
    DEFAULT_GUN,
    gunById,
    partById,
    fits,
    sanitizeGear,
} from '../combat/guns.js';
import {
    getSouls,
    spendSouls,
    godMode
} from './progression.js';
import {
    track
} from '../analytics.js';

const KEY = 'br_guns';


export const SHOP_GUNS = GUNS.filter((g) => g.id !== DEFAULT_GUN).sort((a, b) => a.price - b.price).map((g) => g.id);

let cache = null;

function blank() {
    return {
        v: 1,
        guns: {},
        parts: {},
        eq: DEFAULT_GUN,
        load: {},
        seen: {}
    };
}

function load() {
    if (cache) return cache;
    const s = blank();
    try {
        const o = saveGetJson(KEY, null);
        if (o && typeof o === 'object') {
            if (o.guns && typeof o.guns === 'object')
                for (const id in o.guns)
                    if (gunById(id) && o.guns[id]) s.guns[id] = 1;
            if (o.parts && typeof o.parts === 'object')
                for (const id in o.parts)
                    if (partById(id) && o.parts[id]) s.parts[id] = 1;
            if (typeof o.eq === 'string' && gunById(o.eq)) s.eq = o.eq;
            if (o.load && typeof o.load === 'object') {
                for (const id in o.load) {
                    if (!gunById(id) || !o.load[id] || typeof o.load[id] !== 'object') continue;
                    const b = o.load[id],
                        out = {};
                    for (const slot of SLOTS) {
                        const k = SLOT_KEY[slot];
                        if (typeof b[k] === 'string') out[k] = b[k];
                    }
                    s.load[id] = out;
                }
            }
            if (o.seen && typeof o.seen === 'object')
                for (const id in o.seen)
                    if (o.seen[id]) s.seen[id] = 1;
        }
    } catch (e) {}
    cache = s;
    return s;
}

function save() {
    if (godMode()) return;
    if (!cache) return;
    try {
        saveSetJson(KEY, cache);
    } catch (e) {}
}


export function resetArmory(over = null) {
    cache = Object.assign(blank(), over || {});
    save();
    return cache;
}

export function reloadArmory() {
    cache = null;
    return load();
}



export function ownsGun(id) {
    if (id === DEFAULT_GUN) return true;
    if (!gunById(id)) return false;
    return godMode() || !!load().guns[id];
}
export function ownsPart(id) {
    if (!partById(id)) return false;
    return godMode() || !!load().parts[id];
}
export function ownedGunIds() {
    return GUNS.map((g) => g.id).filter(ownsGun);
}
export function ownedCount() {
    return ownedGunIds().length;
}


export function markSeen(id) {
    const s = load();
    if (!s.seen[id]) {
        s.seen[id] = 1;
        save();
    }
}
export function isNew(id) {
    return id !== DEFAULT_GUN && ownsGun(id) && !load().seen[id];
}



export function equippedGunId() {
    const s = load();
    return ownsGun(s.eq) ? s.eq : DEFAULT_GUN;
}

export function equipGun(id) {
    if (!ownsGun(id)) return false;
    const s = load();
    if (s.eq !== id) {
        s.eq = id;
        save();
        try {
            track('gear_equip', {
                gun: id
            });
        } catch (e) {}
    }
    return true;
}


export function loadoutOf(gunId) {
    const s = load();
    const b = s.load[gunId] || {};
    const out = {
        m: '',
        a: '',
        z: ''
    };
    for (const slot of SLOTS) {
        const k = SLOT_KEY[slot];
        const id = b[k];
        if (id && ownsPart(id) && fits(gunId, id) && partById(id).slot === slot) out[k] = id;
    }
    return out;
}


export function partOn(gunId, slot) {
    return loadoutOf(gunId)[SLOT_KEY[slot]] || '';
}





export function setPart(gunId, slot, partId) {
    if (!gunById(gunId) || SLOTS.indexOf(slot) < 0) return false;
    const k = SLOT_KEY[slot];
    if (partId) {
        const p = partById(partId);
        if (!p || p.slot !== slot || !ownsPart(partId) || !fits(gunId, partId)) return false;
    }
    const s = load();
    const b = s.load[gunId] || (s.load[gunId] = {});
    if ((b[k] || '') === (partId || '')) return true;
    if (partId) b[k] = partId;
    else delete b[k];
    save();
    if (partId) {
        try {
            track('gear_part', {
                gun: gunId,
                part: partId
            });
        } catch (e) {}
    }
    return true;
}


export function equippedGear() {
    const g = equippedGunId();
    return sanitizeGear({
        g,
        ...loadoutOf(g)
    });
}



export function canAfford(price) {
    return godMode() || getSouls() >= price;
}


export function buyPart(id) {
    const p = partById(id);
    if (!p) return {
        ok: false,
        why: 'unknown'
    };
    if (ownsPart(id)) return {
        ok: false,
        why: 'owned'
    };
    if (!spendSouls(p.price)) return {
        ok: false,
        why: 'souls'
    };
    load().parts[id] = 1;
    save();
    try {
        track('part_buy', {
            part: id,
            price: p.price,
            souls: getSouls(),
            bal: getSouls()
        });
    } catch (e) {}
    return {
        ok: true
    };
}


export function buyGun(id) {
    const g = gunById(id);
    if (!g || id === DEFAULT_GUN || !(g.price > 0)) return {
        ok: false,
        why: 'unknown'
    };
    if (ownsGun(id)) return {
        ok: false,
        why: 'owned'
    };
    if (!spendSouls(g.price)) return {
        ok: false,
        why: 'souls'
    };
    load().guns[id] = 1;
    save();
    try {
        track('gun_buy', {
            gun: id,
            price: g.price,
            souls: getSouls(),
            bal: getSouls()
        });
    } catch (e) {}
    return {
        ok: true
    };
}





export function nextGun() {
    if (godMode()) return null;
    const souls = getSouls();
    let best = null;
    for (const id of SHOP_GUNS) {
        const g = gunById(id);
        if (!ownsGun(id) && g.price <= souls && (!best || g.price > best.price)) best = g;
    }
    return best;
}




export function shopParts(slot) {
    return PARTS.filter((p) => p.slot === slot);
}
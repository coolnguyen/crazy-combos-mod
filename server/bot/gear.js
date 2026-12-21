/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





































import {
    mulberry32
} from '../../src/shared.js';
import {
    GUNS,
    PARTS,
    SLOTS,
    SLOT_KEY,
    fits,
    sanitizeGear,
    pistolGear
} from '../../src/combat/guns.js';
import {
    WEAR_CATS,
    WEAR_TOP,
    bareTiers,
    cleanTiers
} from '../../src/combat/wear.js';

const BOT_GUNS = ['smg', 'shotgun', 'ak', 'revolver', 'sniper', 'mg'];
const TOP_GUNS = [...BOT_GUNS, 'minigun'];

const TOP_ONLY = {
    smg: ['magnum'],
    sniper: ['magnum']
};

const SCARY = [
    ['mg', {
        m: 'longbarrel'
    }],
    ['smg', {
        z: 'magnum'
    }],
    ['sniper', {
        z: '*'
    }]
];

const ONE_SHOT = ['sniper', 'revolver', 'shotgun'];


export const GEAR_BY_RUNG = [{
        pistol: 0.80,
        guns: ['smg', 'revolver'],
        parts: [0, 0]
    },
    {
        pistol: 0.65,
        guns: ['smg', 'revolver', 'shotgun'],
        parts: [0, 1],
        pMore: 0.4
    },
    {
        pistol: 0.50,
        guns: ['smg', 'revolver', 'shotgun', 'ak'],
        parts: [1, 1]
    },
    {
        pistol: 0.35,
        guns: ['smg', 'revolver', 'shotgun', 'ak', 'sniper', 'mg'],
        parts: [1, 2],
        pMore: 0.5
    },
    {
        pistol: 0.20,
        guns: TOP_GUNS,
        parts: [2, 2]
    },
    {
        pistol: 0.10,
        guns: TOP_GUNS,
        parts: [3, 3],
        scary: 0.5
    },
];








export function botGear(seed, slot = 1, how = 1) {
    let rung, pistol;
    const gadgets = !!(how && typeof how === 'object' && how.gadgets);
    if (typeof how === 'number') {
        const lv = Math.max(1, how | 0);
        pistol = lv < 3;
        rung = Math.min(5, Math.floor((lv - 1) / 4));
    } else {
        rung = Math.max(0, Math.min(5, (how && how.rung) | 0));
        pistol = !!(how && how.pistol);
    }
    if (pistol) return pistolGear();
    const T = GEAR_BY_RUNG[rung];
    const rng = mulberry32(((seed >>> 0) ^ Math.imul((slot | 0) + 11, 0x9e3779b1) ^ 0x6a09e667) >>> 0);
    let g = rng() < T.pistol ? 'pistol' : T.guns[Math.floor(rng() * T.guns.length) % T.guns.length];
    const out = {
        g,
        m: '',
        a: '',
        z: ''
    };

    if (T.scary && g !== 'pistol' && rng() < T.scary) {
        const [sg, fixed] = SCARY[Math.floor(rng() * SCARY.length) % SCARY.length];
        g = out.g = sg;
        for (const k of Object.keys(fixed)) {
            const s = SLOTS.find((x) => SLOT_KEY[x] === k);
            const opts = PARTS.filter((p) => p.slot === s && fits(g, p) && (fixed[k] === '*' || p.id === fixed[k]) && p.kind !== 'gadget');
            if (opts.length) out[k] = opts[Math.floor(rng() * opts.length) % opts.length].id;
        }
    }
    const banned = rung >= 4 ? [] : (TOP_ONLY[g] || []);
    const want = T.parts[0] + (T.parts[1] > T.parts[0] && rng() < (T.pMore ?? 1) ? T.parts[1] - T.parts[0] : 0);
    const order = SLOTS.slice();
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const t = order[i];
        order[i] = order[j];
        order[j] = t;
    }
    let got = ['m', 'a', 'z'].filter((k) => out[k]).length;
    for (const s of order) {
        if (got >= want) break;
        if (out[SLOT_KEY[s]]) continue;
        const opts = PARTS.filter((p) => p.slot === s && fits(g, p) && !banned.includes(p.id) &&
            (p.kind !== 'gadget' || (gadgets && (p.id !== 'rocket' || ONE_SHOT.includes(g)))));
        if (!opts.length) continue;
        out[SLOT_KEY[s]] = opts[Math.floor(rng() * opts.length) % opts.length].id;
        got++;
    }
    return sanitizeGear(out);
}

























export const BOT_WEAR_CATS = WEAR_CATS.filter((c) => c !== 'shoes');

const BOT_CAT_WEIGHT = {
    hat: 3,
    eyes: 2,
    neck: 2,
    belt: 2
};






export function botWear(seed, slot = 1, how = {}) {
    const out = bareTiers();
    const humans = how && Array.isArray(how.mirror) ? how.mirror.map(cleanTiers).filter(Boolean) : [];
    if (!how || how.plain || !humans.length) return out;
    const rng = mulberry32(((seed >>> 0) ^ Math.imul((slot | 0) + 29, 0x85ebca6b) ^ 0x3c6ef372) >>> 0);
    let sum = 0;
    for (const t of humans)
        for (const v of t) sum += v;
    const p = Math.round(sum / humans.length);


    const r = rng();
    const j = r < 0.1 ? -2 : r < 0.35 ? -1 : r < 0.65 ? 0 : r < 0.9 ? 1 : 2;
    const span = Math.min(2, Math.ceil(p / 4));
    let budget = Math.max(0, Math.min(BOT_WEAR_CATS.length * WEAR_TOP, p + Math.max(-span, Math.min(span, j))));

    while (budget > 0) {
        let total = 0;
        for (const c of BOT_WEAR_CATS)
            if (out[WEAR_CATS.indexOf(c)] < WEAR_TOP) total += BOT_CAT_WEIGHT[c];
        if (!total) break;
        let r = rng() * total,
            i = -1;
        for (const c of BOT_WEAR_CATS) {
            const k = WEAR_CATS.indexOf(c);
            if (out[k] >= WEAR_TOP) continue;
            r -= BOT_CAT_WEIGHT[c];
            i = k;
            if (r <= 0) break;
        }
        const room = Math.min(budget, WEAR_TOP - out[i]);
        const chunk = 1 + Math.floor(rng() * room);
        out[i] += chunk;
        budget -= chunk;
    }
    return out;
}

export const _BOT_GUNS = BOT_GUNS;
export const _ALL_GUNS = GUNS.map((x) => x.id);
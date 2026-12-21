/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
































export const WEAR_CV = 36;


export const WEAR_CATS = ['hat', 'eyes', 'neck', 'belt', 'shoes'];


export const WEAR_TOP = 4;


export const RARITY_TIER = {
    COMMON: 1,
    RARE: 2,
    EPIC: 3,
    LEGENDARY: 4,
    GOLD: 4
};






export const WEAR_BUFF = {
    hat: {
        kind: 'hp',
        by: [5, 10, 15, 20],
        show: [5, 10, 15, 20]
    },
    neck: {
        kind: 'hp',
        by: [5, 10, 15, 20],
        show: [5, 10, 15, 20]
    },
    belt: {
        kind: 'hp',
        by: [5, 10, 15, 20],
        show: [5, 10, 15, 20]
    },
    shoes: {
        kind: 'jump',
        by: [1.053, 1.105, 1.157, 1.209],
        show: [5, 10, 15, 20]
    },
    eyes: {
        kind: 'spread',
        by: [0.95, 0.90, 0.85, 0.80],
        show: [5, 10, 15, 20]
    },
};

const N = WEAR_CATS.length;


export function bareTiers() {
    return [0, 0, 0, 0, 0];
}






export function cleanTiers(raw) {
    if (typeof raw === 'string') {
        if (!/^[0-4]{5,12}$/.test(raw)) return null;
        const out = new Array(N);
        for (let i = 0; i < N; i++) out[i] = raw.charCodeAt(i) - 48;
        return out;
    }
    if (Array.isArray(raw) && raw.length >= N) {
        const out = new Array(N);
        for (let i = 0; i < N; i++) {
            const v = raw[i];
            if (!Number.isInteger(v) || v < 0 || v > WEAR_TOP) return null;
            out[i] = v;
        }
        return out;
    }
    return null;
}


export function tiersCode(t) {
    return (cleanTiers(t) || bareTiers()).join('');
}


export function isBare(t) {
    const c = cleanTiers(t);
    return !c || c.every((v) => v === 0);
}


export function sameTiers(a, b) {
    return tiersCode(a) === tiersCode(b);
}


export function tiersAtLevel(t, level) {
    if (!(level >= WEAR_CV)) return null;
    const c = cleanTiers(t);
    return c && !isBare(c) ? c : null;
}


export function tierIn(t, cat) {
    const c = cleanTiers(t);
    const i = WEAR_CATS.indexOf(cat);
    return c && i >= 0 ? c[i] : 0;
}







export function applyWear(s, tiers) {
    const t = s ? cleanTiers(tiers) : null;
    if (!t) return s;
    for (let i = 0; i < N; i++) {
        if (!t[i]) continue;
        const b = WEAR_BUFF[WEAR_CATS[i]];
        const v = b.by[t[i] - 1];
        if (b.kind === 'hp') {
            s._wearHp = (s._wearHp || 0) + v;
            s.maxHp += v;
        } else if (b.kind === 'jump') s.jumpMul *= v;
        else if (b.kind === 'spread') {
            s.spreadMul *= v;
            s._wearSpread = (s._wearSpread > 0 ? s._wearSpread : 1) * v;
        }
    }
    return s;
}


export function buffShow(cat, tier) {
    const b = WEAR_BUFF[cat];
    return b && tier > 0 ? b.show[Math.min(WEAR_TOP, tier) - 1] : 0;
}


export function wearTotals(tiers) {
    const out = {
        hp: 0,
        jump: 0,
        spread: 0
    };
    const t = cleanTiers(tiers);
    if (!t) return out;
    for (let i = 0; i < N; i++) {
        if (t[i]) out[WEAR_BUFF[WEAR_CATS[i]].kind] += buffShow(WEAR_CATS[i], t[i]);
    }
    return out;
}










export function gearMsg(gear) {
    const g = gear || {};
    const out = {
        k: 'gear',
        g: g.g,
        m: g.m,
        a: g.a,
        z: g.z
    };
    if (g.w != null) out.w = tiersCode(g.w);
    return out;
}





export function wearOfMsg(d) {
    if (!d || typeof d.w !== 'string') return null;
    return cleanTiers(d.w) || bareTiers();
}






export function wearLines(tiers) {
    const t = wearTotals(tiers);
    const out = [];
    if (t.hp) out.push(`+${t.hp} max HP`);
    if (t.jump) out.push(`+${t.jump}% jump height`);
    if (t.spread) out.push(`-${t.spread}% spread`);
    return out;
}
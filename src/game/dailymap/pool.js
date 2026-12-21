/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















import {
    ID_RE,
    POOL_MAX,
    FLOOR,
    PROTECTED_MAPS,
    FRESH_MS,
    DM_BASE
} from './format.js';

const PROTECTED = new Set(PROTECTED_MAPS);
export const HOLD_MAX = 64;
const REMOVED_MAX = 64;
const NAME_RE = /^[A-Z0-9][A-Z0-9 '&.-]{0,31}$/;


export function parseHold(h) {
    if (!Array.isArray(h) || h.length > HOLD_MAX) return null;
    const out = [];
    for (const id of h) {
        if (typeof id !== 'string' || !ID_RE.test(id)) return null;
        if (!out.includes(id)) out.push(id);
    }
    return out;
}


export function parseHello(msg) {
    const dm = msg && msg.dm;
    if (!dm || typeof dm !== 'object' || dm.v !== 1) return null;
    return parseHold(dm.h);
}












export function dailyPool({
    active,
    seats,
    allowed
}) {
    if (!allowed || !Array.isArray(active) || !Array.isArray(seats)) return null;
    const humans = seats.filter((s) => s && !s.bot);
    if (!humans.length || humans.some((s) => !Array.isArray(s.dm))) return null;
    const out = [];
    for (const id of active) {
        if (out.length >= POOL_MAX) break;
        if (humans.every((s) => s.dm.includes(id))) out.push(id);
    }
    return out;
}


export function freshCount(pool, atOf, now = Date.now()) {
    let n = 0;
    for (const id of pool) {
        const at = atOf(id);
        if (!Number.isFinite(at) || now - at >= FRESH_MS) break;
        n++;
    }
    return n;
}


export function startDm({
    ver,
    pool,
    removed,
    fresh
}) {
    return {
        v: Number.isInteger(ver) && ver >= 0 ? ver : 0,
        p: pool.slice(0, POOL_MAX),
        r: (removed || []).filter((n) => typeof n === 'string' && NAME_RE.test(n)).slice(0, REMOVED_MAX),
        f: Math.max(0, Math.min(fresh | 0, pool.length)),
    };
}


export function parseStartDm(dm) {
    if (!dm || typeof dm !== 'object' || Array.isArray(dm)) return null;
    const p = dm.p === undefined ? [] : parseHold(dm.p);
    if (!p || p.length > POOL_MAX) return null;
    const r = dm.r === undefined ? [] : dm.r;
    if (!Array.isArray(r) || r.length > REMOVED_MAX || !r.every((n) => typeof n === 'string' && NAME_RE.test(n))) return null;
    const v = Number.isInteger(dm.v) && dm.v >= 0 ? dm.v : 0;
    const f = Number.isInteger(dm.f) ? Math.max(0, Math.min(dm.f, p.length)) : 0;
    return {
        v,
        p,
        r: r.slice(),
        f
    };
}


export const dailyIndex = (k) => DM_BASE + k;
export function isDailyIndex(i) {
    return Number.isInteger(i) && i >= DM_BASE && i < DM_BASE + POOL_MAX;
}
export function poolIdAt(pool, i) {
    return isDailyIndex(i) && Array.isArray(pool) ? pool[i - DM_BASE] || null : null;
}








export function applyRemovals(rot, removed, nameOf, extra = 0) {
    if (!Array.isArray(rot) || !Array.isArray(removed) || !removed.length) return rot;
    const out = rot.slice();
    for (const name of removed) {
        if (PROTECTED.has(name)) continue;
        if (out.length - 1 + extra < FLOOR) break;
        const i = out.findIndex((idx) => nameOf(idx) === name);
        if (i >= 0) out.splice(i, 1);
    }
    return out;
}

export function isProtected(name) {
    return PROTECTED.has(name);
}
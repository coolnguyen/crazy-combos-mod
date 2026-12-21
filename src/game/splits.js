/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























import {
    saveGet,
    saveSet
} from '../save.js';
import {
    isPlaygama
} from '../platform.js';







export const TESTS = {




    tut: {
        arms: {
            a: 0.25,
            b: 0.75
        },
        since: '2026-09-29',
        off: true
    },




    tut2: {
        arms: {
            a: 0.5,
            b: 0.5
        },
        since: '2026-09-30',
        off: true
    },





    tut3: {
        arms: {
            a: 0.5,
            b: 0.5
        },
        since: '2026-10-01',
        off: true
    },




    tut4: {
        arms: {
            a: 0.5,
            b: 0.5
        },
        since: '2026-10-01',
        off: true
    },






    tut5: {
        arms: {
            a: 0.5,
            b: 0.5
        },
        since: '2026-10-02',
        off: true
    },






    wr: {
        arms: {
            w50: 0.5,
            w75: 0.5
        },
        since: '2026-09-29',
        off: true
    },




    adg1: {
        arms: {
            off: 0.5,
            on: 0.5
        },
        since: '2026-10-01',
        off: true
    },
};

const KEY = 'br_splits';
const V = 1;

let rec = null;
let loaded = false;


let paramOf = null;


export function setSplitParams(fn) {
    paramOf = typeof fn === 'function' ? fn : null;
}

function local() {
    if (isPlaygama()) return null;
    try {
        return typeof localStorage !== 'undefined' && localStorage ? localStorage : null;
    } catch (e) {
        return null;
    }
}

function valid(r) {
    return r && typeof r === 'object' && r.v === V && r.arms && typeof r.arms === 'object';
}

function read() {
    if (loaded) return rec;
    loaded = true;
    let raw = null;
    try {
        raw = saveGet(KEY);
    } catch (e) {
        raw = null;
    }
    if (!raw) {
        const ls = local();
        try {
            raw = ls ? ls.getItem(KEY) : null;
        } catch (e) {
            raw = null;
        }
    }
    try {
        const r = raw ? JSON.parse(raw) : null;
        rec = valid(r) ? r : null;
    } catch (e) {
        rec = null;
    }
    return rec;
}

function write(r) {
    rec = r;
    loaded = true;
    const s = JSON.stringify(r);
    try {
        saveSet(KEY, s);
    } catch (e) {}
    const ls = local();
    if (ls) {
        try {
            ls.setItem(KEY, s);
        } catch (e) {}
    }
}


export function armFor(test, u) {
    const def = TESTS[test];
    if (!def) return '';
    const names = Object.keys(def.arms);
    let acc = 0;
    for (const a of names) {
        acc += def.arms[a];
        if (u < acc) return a;
    }
    return names[names.length - 1];
}


export function drawArms(rng = Math.random) {
    const out = {};
    for (const id of Object.keys(TESTS)) {
        if (TESTS[id].off) continue;
        out[id] = armFor(id, rng());
    }
    return out;
}







export function splitOverrides(search, params) {
    const out = {};
    let q = null;
    try {
        const loc = typeof location !== 'undefined' ? location : null;
        q = new URLSearchParams(search != null ? search : (loc ? loc.search : ''));
    } catch (e) {
        q = null;
    }
    const from = params !== undefined ? params : paramOf;
    const get = (k) => {
        let v = null;
        try {
            v = q ? q.get(k) : null;
        } catch (e) {
            v = null;
        }
        if (!v && typeof from === 'function') {
            try {
                v = from(k);
            } catch (e) {
                v = null;
            }
        }
        return typeof v === 'string' && v ? v : null;
    };
    for (const id of Object.keys(TESTS)) {
        const v = get('ab_' + id) || (id === TUT ? get('tut') : null);
        if (v && Object.prototype.hasOwnProperty.call(TESTS[id].arms, v)) out[id] = v;
    }
    return out;
}







export function assignSplits(isNew, opts = {}) {
    let r = read();
    let fresh = false;
    if (!r) {
        r = {
            v: V,
            at: Date.now(),
            n: isNew ? 1 : 0,
            arms: isNew ? drawArms(opts.rng) : {}
        };
        fresh = true;
    }

    const ov = splitOverrides(opts.search, opts.params);
    const forced = Object.keys(ov).filter((id) => r.arms[id] !== ov[id]);
    const any = Object.keys(ov).length > 0;
    let dirty = fresh;
    if (forced.length || (any && !r.ov)) {
        r = { ...r,
            arms: { ...r.arms,
                ...ov
            },
            ov: 1
        };
        dirty = true;
    }
    if (dirty) write(r);
    return {
        arms: { ...r.arms
        },
        fresh,
        ov: any
    };
}


export function arm(test) {
    const r = read();
    const a = r && r.arms[test];
    return typeof a === 'string' ? a : '';
}


export function enrolled(test) {
    return arm(test) !== '';
}


export const TUT = 'tut5';







export function tutMap() {
    return 'galleon';
}


export function splitStamp() {
    const r = read();
    if (!r) return null;
    let out = null;
    for (const id of Object.keys(r.arms)) {
        if (typeof r.arms[id] !== 'string') continue;
        (out || (out = {}))['ab_' + id] = r.arms[id];
    }
    return out;
}


export function splitRecord() {
    const r = read();
    return r ? JSON.parse(JSON.stringify(r)) : null;
}


export function _resetSplits() {
    rec = null;
    loaded = false;
}
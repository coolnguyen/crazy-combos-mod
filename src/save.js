/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























import {
    sdkData
} from './sdk.js';
import {
    hitchWork
} from './render/hitch.js';

const mem = new Map();
let fenced = false;
const got = new Map();
const held = new Map();
let gotFrom = null;


function store() {
    const d = sdkData();
    if (d !== gotFrom) {
        got.clear();
        held.clear();
        gotFrom = d;
    }
    return d;
}







export function fenceSave() {
    fenced = true;
}
export function saveFenced() {
    return fenced;
}

function local() {
    try {
        if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
    } catch (e) {}
    return null;
}


export function saveGet(key) {
    const d = store();
    if (d && got.has(key)) return got.get(key);
    const v = readThrough(d, key);
    if (d) got.set(key, v);
    return v;
}

function readThrough(d, key) {
    if (d) {
        try {
            const v = d.getItem(key);
            if (v != null) {
                held.set(key, String(v));
                return String(v);
            }
        } catch (e) {}
    }
    const ls = local();
    if (ls) {
        try {
            const v = ls.getItem(key);
            if (v != null) {
                if (d) {
                    try {
                        d.setItem(key, v);
                        held.set(key, v);
                    } catch (e) {}
                }
                return v;
            }
        } catch (e) {}
    }
    return mem.has(key) ? mem.get(key) : null;
}


export function saveSet(key, value) {
    if (fenced) return;
    const t0 = now();
    try {
        setNow(key, value);
    } finally {
        hitchWork('save', now() - t0);
    }
}

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

function setNow(key, value) {
    const v = String(value);
    mem.set(key, v);
    const d = store();
    if (d && held.get(key) === v) return;
    if (d) got.set(key, v);
    if (d) {
        try {
            d.setItem(key, v);
            held.set(key, v);
            return;
        } catch (e) {
            held.delete(key);
        }
    }
    const ls = local();
    if (ls) {
        try {
            ls.setItem(key, v);
        } catch (e) {}
    }
}


export function saveGetJson(key, fallback = null) {
    const raw = saveGet(key);
    if (!raw) return fallback;
    try {
        const o = JSON.parse(raw);
        return o && typeof o === 'object' ? o : fallback;
    } catch (e) {
        return fallback;
    }
}

export function saveSetJson(key, obj) {
    try {
        saveSet(key, JSON.stringify(obj));
    } catch (e) {}
}


export function saveDel(key) {
    if (fenced) return;
    mem.delete(key);
    const d = store();
    if (d) {
        got.delete(key);
        held.delete(key);
        try {
            if (typeof d.removeItem === 'function') d.removeItem(key);
            else if (typeof d.setItem === 'function') d.setItem(key, '');
        } catch (e) {}
    }
    const ls = local();
    if (ls) {
        try {
            ls.removeItem(key);
        } catch (e) {}
    }
}


export function _saveCacheSize() {
    return got.size;
}
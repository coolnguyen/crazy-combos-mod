/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















import {
    saveGet,
    saveSet
} from '../save.js';
import {
    sdkData
} from '../sdk.js';
import {
    track
} from '../analytics.js';

const KEY = 'br_cardText';
const RECHECK_MS = 2000;

let stats = null;
let missAt = -Infinity;

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());


export function cardStatsOn() {
    if (stats !== null) return stats;
    const store = sdkData();
    const tm = now();
    if (!store && tm - missAt < RECHECK_MS) return false;
    let raw = null;
    try {
        raw = saveGet(KEY);
    } catch (e) {
        raw = null;
    }
    if (raw == null) {
        if (store) stats = false;
        else missAt = tm;
        return false;
    }
    stats = raw === 'stats';
    return stats;
}


export function toggleCardStats() {
    stats = !cardStatsOn();
    try {
        saveSet(KEY, stats ? 'stats' : 'simple');
    } catch (e) {}
    track('card_text', {
        mode: stats ? 'stats' : 'simple'
    });
    return stats;
}


export function resetCardText() {
    stats = null;
    missAt = -Infinity;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */







































import {
    MAPS
} from './maps.js';
import {
    FIRST_MATCH_MAPS
} from './intro.js';
import {
    saveGet,
    saveSet
} from '../save.js';
import {
    isDailyIndex
} from './dailymap/pool.js';
import {
    DM_BASE
} from './dailymap/format.js';


export const TOUR_FIRST = [
    ...FIRST_MATCH_MAPS,
    'WINDMILL MEADOW', 'THE GALLEON', 'NEON SPRAWL', 'BIBLIOTHECA', 'THE STORM DRAIN',

    'GLASSHOUSE', 'DRAGONKEEP', 'HIGH STEEL', 'SALAR', 'THE BLOCK',

    'LOST VALLEY', 'DREADNOUGHT', 'GIZA', 'NOTRE-DAME', 'SYDNEY', 'THE MOTHER LODE',
    'FIRENZE', 'STONEHENGE', 'ROMA', 'TOWER BRIDGE',
];

export const TOUR_LAST = ['HIGH NOON', 'THE PAGODA', 'THE HIGH ROLLER'];

const SAVE_KEY = 'br_map_tour';

const nameOf = (k) => (MAPS[k] ? MAPS[k].name : '');





export function tourMatch(game, m) {
    if (m && m.intro >= 1) return true;
    const net = game && game.online && game.net && game.net.playing ? game.net : null;
    if (!net) return false;
    return !!net.vsBot || net.startLb === 1 || net.startLb === 2;
}


export function tourOrder(pool) {
    const rank = (k) => {
        if (isDailyIndex(k)) return 1500 + (k - DM_BASE);
        const n = nameOf(k);
        const a = TOUR_FIRST.indexOf(n);
        if (a >= 0) return a;
        const b = TOUR_LAST.indexOf(n);
        if (b >= 0) return 2000 + b;
        return 1000 + k;
    };
    return pool.slice().sort((x, y) => rank(x) - rank(y));
}

function loadTour() {
    try {
        const v = JSON.parse(saveGet(SAVE_KEY) || '[]');
        if (Array.isArray(v)) return {
            lap: 0,
            seen: new Set(v.map(String))
        };
        if (v && typeof v === 'object') {
            return {
                lap: Math.max(0, v.lap | 0),
                seen: new Set(Array.isArray(v.seen) ? v.seen.map(String) : [])
            };
        }
    } catch (e) {}
    return {
        lap: 0,
        seen: new Set()
    };
}

function saveTour(st) {
    try {
        saveSet(SAVE_KEY, JSON.stringify({
            lap: st.lap,
            seen: [...st.seen]
        }));
    } catch (e) {}
}







export function tourNext(pool, last = -1, rng = Math.random, keyOf = nameOf) {
    if (!pool.length) return 0;
    const order = tourOrder(pool);
    const st = loadTour();
    let cand = order.filter((k) => k !== last && !st.seen.has(keyOf(k)));
    if (!cand.length) {


        st.lap++;
        st.seen = new Set();
        cand = order.filter((k) => k !== last);
        if (!cand.length) cand = [order[0]];
    }
    const r = typeof rng === 'function' ? rng() : Math.random();
    const next = st.lap === 0 ? cand[0] : cand[Math.min(cand.length - 1, Math.floor(r * cand.length))];
    st.seen.add(keyOf(next));
    saveTour(st);
    return next;
}


export function tourReset() {
    saveTour({
        lap: 0,
        seen: new Set()
    });
}


export function tourInfo() {
    const st = loadTour();
    return {
        lap: st.lap,
        seen: [...st.seen]
    };
}






let urlRead = false;
export function tourFromUrl() {
    if (urlRead) return;
    urlRead = true;
    try {
        if (typeof location === 'undefined') return;
        const q = new URLSearchParams(location.search);
        if (q.get('tour') === 'reset') tourReset();
    } catch (e) {}
}
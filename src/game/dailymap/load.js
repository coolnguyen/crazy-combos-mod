/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */














import {
    track
} from '../../analytics.js';

let mod = null;
let askedAt = -1e9;

function query() {
    try {
        return typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
    } catch (e) {
        return null;
    }
}

function localhost() {
    try {
        return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    } catch (e) {
        return false;
    }
}

function perfNow() {
    try {
        return performance.now();
    } catch (e) {
        return Date.now();
    }
}


export function dmEnabled() {
    if (typeof indexedDB === 'undefined') return false;
    const q = query();
    return !(q && q.get('dm') === '0');
}





export function pollDailyMaps(game) {
    if (mod) {
        mod.pollDm(game);
        return;
    }
    if (!dmEnabled()) return;
    const now = perfNow();
    if (now - askedAt < 30_000) return;
    askedAt = now;
    import ('./store.js').then(async (m) => {
        const q = query();
        const opts = {};
        if (dmChannel() === 'stage') opts.ch = 'stage';
        if (q && localhost()) {
            if (q.get('dmfast') === '1') opts.fast = true;
            const key = q.get('dmkey');
            if (key) {
                const sig = await
                import ('./sig.js');
                sig.addTrustedKeyForTests(q.get('dmkid') || 'tr1', key);
            }
        }
        m.onDmEvent((name, props) => {
            try {
                track(name, props);
            } catch (e) {}
        });
        m.startDm(opts);
        mod = m;
        m.pollDm(game);

        loadBox().catch(() => {});
    }, () => {});
}


export function dailyMaps() {
    return mod;
}


export function dmChannel() {
    const q = query();
    return q && q.get('dmch') === 'stage' ? 'stage' : 'live';
}

let boxMod = null;
let boxP = null;

export function loadBox() {
    if (boxMod) return Promise.resolve(boxMod);
    if (!boxP) boxP =
        import ('./box.js').then((m) => {
            boxMod = m;
            return m;
        }, (e) => {
            boxP = null;
            throw e;
        });
    return boxP;
}


export function dmBox() {
    return boxMod;
}


export function _setDailyMapsForTests(m) {
    mod = m;
}
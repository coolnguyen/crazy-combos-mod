/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */














import {
    edgeApi
} from './edge.js';
import {
    edgeCfg
} from './edgecfg.js';

const BUSY_MAX = 10 * 60_000;
const ANALYTICS_PATH = '/e';







export function busyMs(x) {
    let ms = 0;
    try {
        if (x && typeof x.retry === 'number') ms = x.retry;
        else if (x && x.headers && x.headers.get) ms = (parseFloat(x.headers.get('retry-after')) || 0) * 1000;
    } catch (e) {
        ms = 0;
    }
    return Number.isFinite(ms) && ms > 0 ? Math.min(BUSY_MAX, Math.round(ms)) : 0;
}


export function backoffMs(n, lo = 1000, hi = 60_000) {
    const cap = Math.min(hi, lo * 2 ** Math.max(0, Math.min(20, n | 0)));
    return Math.round(Math.max(lo / 2, Math.random() * cap));
}


export function svcBase() {
    return edgeApi();
}


function onlineOff(path) {
    const c = edgeCfg();
    return !!c && c.on === false && path !== ANALYTICS_PATH;
}


const callerAborted = (init) => !!(init && init.signal && init.signal.aborted);

function timed(url, init, timeout) {
    if (typeof fetch !== 'function' || callerAborted(init)) return Promise.resolve(null);
    let ctl = null,
        timer = 0;
    try {
        ctl = typeof AbortController === 'function' ? new AbortController() : null;
    } catch (e) {
        ctl = null;
    }
    const abort = () => {
        try {
            ctl.abort();
        } catch (e) {}
    };
    if (ctl && timeout > 0) timer = setTimeout(abort, timeout);

    const caller = init && init.signal;
    if (ctl && caller && caller.addEventListener) caller.addEventListener('abort', abort, {
        once: true
    });
    let p;
    try {
        p = fetch(url, { ...(init || {}),
            signal: ctl ? ctl.signal : caller
        });
    } catch (e) {
        p = Promise.reject(e);
    }
    return Promise.resolve(p).then((r) => r || null, () => null).finally(() => {
        if (timer) clearTimeout(timer);
        if (ctl && caller && caller.removeEventListener) caller.removeEventListener('abort', abort);
    });
}






export async function svcFetch(path, init, {
    timeout = 10_000
} = {}) {
    if (onlineOff(path)) return null;
    return timed(svcBase() + path, init, timeout);
}


export function svcBeacon(path, body) {
    try {
        if (typeof navigator === 'undefined' || !navigator.sendBeacon || onlineOff(path)) return false;
        return navigator.sendBeacon(svcBase() + path, body);
    } catch (e) {
        return false;
    }
}
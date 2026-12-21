/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













import {
    saveGet,
    saveSet
} from './save.js';
import {
    svcFetch,
    svcBeacon,
    backoffMs,
    busyMs
} from './svcnet.js';
import {
    edgeApi
} from './edge.js';
import {
    BUILD
} from './buildid.js';
import {
    isPlaygama
} from './platform.js';
import {
    deviceClass
} from './game/device.js';

const VERSION = '1';
const AID_KEY = 'br_aid';
const FIRST_KEY = 'br_first';
const VISITS_KEY = 'br_visits';

const FLUSH_MS = 15000;
const HEARTBEAT_MS = 60000;
const MAX_QUEUE = 120;
const MAX_BATCH = 100;
const KEEP_MAX = 400;
const ANALYTICS_PATH = '/e';

const S = {
    on: false,
    aid: '',
    sid: '',
    region: '',
    url: '',
    t0: 0,
    queue: [],
    once: new Set(),
    matches: 0,
    flushT: null,
    beatT: null,
    sending: false,
    fixed: false,
    fails: 0,
    holdUntil: 0,
};

const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function rid() {
    try {
        if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
            const b = new Uint8Array(8);
            crypto.getRandomValues(b);
            return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
        }
    } catch (e) {}
    return (Math.random().toString(16).slice(2) + Math.random().toString(16).slice(2)).slice(0, 16);
}

function anonId() {
    let id = '';
    try {
        id = saveGet(AID_KEY) || '';
    } catch (e) {
        id = '';
    }
    if (!/^[a-f0-9]{8,24}$/.test(id)) {
        id = rid();
        try {
            saveSet(AID_KEY, id);
        } catch (e) {}
    }
    return id;
}


function host() {
    try {
        return (typeof location !== 'undefined' && location.hostname) || '';
    } catch (e) {
        return '';
    }
}


export function isLocalHost(h, protocol = '') {
    if (protocol === 'file:') return true;
    const s = String(h || '').toLowerCase().replace(/^\[|\]$/g, '');
    if (!s) return false;
    return s === 'localhost' || s === '::1' || s === '0.0.0.0' ||
        /^127\./.test(s) || /^10\./.test(s) || /^192\.168\./.test(s) || /^172\.(1[6-9]|2\d|3[01])\./.test(s) ||
        /\.(localhost|test|local)$/.test(s);
}


function automated() {
    try {
        return typeof navigator !== 'undefined' && navigator.webdriver === true;
    } catch (e) {
        return false;
    }
}






function onY8Page() {
    try {
        if (typeof window === 'undefined') return false;
        if (window.y8 && typeof window.y8.sdk === 'function') return true;
        const seen = [location.hostname, document.referrer];
        const ao = location.ancestorOrigins;
        if (ao)
            for (let i = 0; i < ao.length; i++) seen.push(ao[i]);
        return seen.some((h) => /(^|[./])y8\.com(?=$|[/:])/i.test(String(h || '')));
    } catch (e) {
        return false;
    }
}

export function platform() {
    try {
        if (automated()) return 'bot';
        let protocol = '';
        try {
            protocol = (typeof location !== 'undefined' && location.protocol) || '';
        } catch (e) {
            protocol = '';
        }
        if (isLocalHost(host(), protocol)) return 'local';
        if (typeof window !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK) return 'crazygames';
        if (onY8Page()) return 'y8';
        if (typeof window !== 'undefined' && window.parent !== window) return 'iframe';
        return 'web';
    } catch (e) {
        return 'other';
    }
}

function lang() {
    try {
        return (navigator.language || '').slice(0, 5);
    } catch (e) {
        return '';
    }
}

function tzOffset() {
    try {
        return -new Date().getTimezoneOffset() / 60;
    } catch (e) {
        return null;
    }
}


function envelope(events) {
    return {
        v: 1,
        aid: S.aid,
        sid: S.sid,
        region: S.region || 'unknown',
        platform: platform(),
        lang: lang(),
        tz: tzOffset(),
        ver: VERSION,
        ev: events,
    };
}






function keep(batch, at, r) {
    for (const ev of batch) {
        ev._at = at - (ev.qa || 0);
        delete ev.qa;
    }
    S.queue.unshift(...batch);
    if (S.queue.length > KEEP_MAX) S.queue.splice(0, S.queue.length - KEEP_MAX);
    S.fails++;
    S.holdUntil = nowMs() + Math.max(backoffMs(S.fails - 1, FLUSH_MS, 300_000), busyMs(r));
}





function send(body, beacon, batch, at) {
    if (!S.url) return;
    try {
        if (beacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {

            const blob = new Blob([body], {
                type: 'text/plain;charset=UTF-8'
            });
            if (S.fixed) navigator.sendBeacon(S.url, blob);
            else svcBeacon(ANALYTICS_PATH, blob);
            return;
        }
        if (typeof fetch === 'function') {
            const init = {
                method: 'POST',
                headers: {
                    'content-type': 'text/plain;charset=UTF-8'
                },
                body,
                keepalive: true,
                mode: 'cors',
            };
            const p = S.fixed ? fetch(S.url, init).then((r) => r, () => null) : svcFetch(ANALYTICS_PATH, init, {
                timeout: 15000
            });
            p.then((r) => {

                if (r && (r.ok || r.status === 400 || r.status === 413)) {
                    S.fails = 0;
                    return;
                }
                keep(batch, at, r);
            }).catch(() => {});
        }
    } catch (e) {}
}


export function flush(beacon) {
    if (!S.on || !S.queue.length || !S.url) return;
    if (!beacon && nowMs() < S.holdUntil) return;
    const at = nowMs();
    const batch = S.queue.splice(0, MAX_BATCH);
    for (const ev of batch) {


        ev.qa = Math.max(0, Math.round(at - ev._at));
        delete ev._at;
    }
    let body = '';
    try {
        body = JSON.stringify(envelope(batch));
    } catch (e) {
        return;
    }
    send(body, beacon, batch, at);
}


export function track(name, props) {
    try {
        if (!S.on) return;
        if (typeof name !== 'string' || !name) return;

        const ev = {
            t: name,
            _at: nowMs(),
            bid: BUILD
        };


        if (stamp) {
            try {
                const s = stamp();
                if (s)
                    for (const k of Object.keys(s))
                        if (typeof s[k] === 'string' || typeof s[k] === 'number') ev[k] = s[k];
            } catch (e) {}
        }
        if (props) {
            for (const [k, v] of Object.entries(props)) {
                if (v === undefined || v === null) continue;
                if (typeof v === 'number' && !Number.isFinite(v)) continue;
                ev[k] = typeof v === 'string' ? v.slice(0, 120) : v;
            }
        }
        if (name === 'match_start') S.matches++;
        S.queue.push(ev);
        if (observer) {
            try {
                observer(name, ev);
            } catch (e) {}
        }
        if (S.queue.length >= MAX_QUEUE) flush(false);
        if (S.queue.length > KEEP_MAX) S.queue.splice(0, S.queue.length - KEEP_MAX);
    } catch (e) {}
}





let observer = null;
export function setTrackObserver(fn) {
    observer = typeof fn === 'function' ? fn : null;
}






export function amend(name, props) {
    try {
        if (!S.on || !props) return false;
        for (let i = S.queue.length - 1; i >= 0; i--) {
            const ev = S.queue[i];
            if (ev.t !== name) continue;
            for (const [k, v] of Object.entries(props)) {
                if (v === undefined || v === null || (typeof v === 'number' && !Number.isFinite(v))) continue;
                ev[k] = typeof v === 'string' ? v.slice(0, 120) : v;
            }
            return true;
        }
    } catch (e) {}
    return false;
}







let context = null;
export function setTrackContext(fn) {
    context = typeof fn === 'function' ? fn : null;
}






let stamp = null;
export function setTrackStamp(fn) {
    stamp = typeof fn === 'function' ? fn : null;
}

function withContext(props) {
    if (!context) return props;
    try {
        return { ...props,
            ...context()
        };
    } catch (e) {
        return props;
    }
}


export function trackOnce(name, props) {
    if (!S.on || S.once.has(name)) return;
    S.once.add(name);
    track(name, props);
}


export function noteRegion(id) {
    const next = String(id || '');
    if (next && next !== S.region) {
        const from = S.region;
        S.region = next;
        if (from) track('region_switch', {
            from,
            to: next
        });
    }
}

export function sessionSecs() {
    return Math.round((nowMs() - S.t0) / 1000);
}


export function sessionId() {
    return S.sid;
}


export function playerId() {
    return S.aid || anonId();
}

function localPage() {
    try {
        return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    } catch (e) {
        return false;
    }
}






export function analyticsUrl() {
    try {
        if (typeof location !== 'undefined' && location.search && localPage()) {
            const qs = new URLSearchParams(location.search);
            const q = qs.get('analytics') || qs.get('an');
            if (q && /^https?:\/\/[^\s'"<>]+$/.test(q)) return q;
        }
    } catch (e) {}
    return edgeApi() + ANALYTICS_PATH;
}






export function startAnalytics(opts = {}) {
    if (S.on) return;



    if (isPlaygama()) return;
    try {
        S.url = opts.url || analyticsUrl();
        if (!S.url) return;
        S.fixed = !!opts.url || S.url !== edgeApi() + ANALYTICS_PATH;
        S.on = true;
        S.aid = anonId();


        let early = '';
        try {
            early = (typeof window !== 'undefined' && window.__brSid) || '';
        } catch (e) {
            early = '';
        }
        S.sid = /^[a-z0-9]{8,24}$/i.test(early) ? early : rid();
        S.t0 = nowMs();
        S.region = opts.region || S.region || '';

        let visits = 0;
        let first = '';
        try {
            visits = (parseInt(saveGet(VISITS_KEY), 10) || 0) + 1;
            saveSet(VISITS_KEY, String(visits));
            first = saveGet(FIRST_KEY) || '';
            if (!first) {
                first = new Date().toISOString().slice(0, 10);
                saveSet(FIRST_KEY, first);
            }
        } catch (e) {}

        track('boot', {
            visits,
            returning: visits > 1,
            first,
            load: Math.round(opts.loadMs || 0),
            w: typeof innerWidth === 'number' ? innerWidth : 0,
            h: typeof innerHeight === 'number' ? innerHeight : 0,
            touch: typeof navigator !== 'undefined' && 'maxTouchPoints' in navigator ? navigator.maxTouchPoints > 0 : false,
            dev: (() => {
                try {
                    return deviceClass();
                } catch (e) {
                    return '';
                }
            })(),
            host: host().slice(0, 60),
            wd: automated(),
        });

        S.flushT = setInterval(() => flush(false), FLUSH_MS);
        S.beatT = setInterval(() => {
            track('heartbeat', withContext({
                secs: sessionSecs(),
                matches: S.matches
            }));
            flush(false);
        }, HEARTBEAT_MS);

        if (typeof addEventListener === 'function') {
            const end = () => {
                track('session_end', withContext({
                    secs: sessionSecs(),
                    matches: S.matches
                }));
                flush(true);
            };
            addEventListener('pagehide', end);
            addEventListener('visibilitychange', () => {
                try {
                    if (document.visibilityState === 'hidden') {
                        track('hidden', withContext({
                            secs: sessionSecs()
                        }));
                        flush(true);
                    } else track('visible', {
                        secs: sessionSecs()
                    });
                } catch (e) {}
            });
            addEventListener('error', (e) => {
                try {
                    track('error', {
                        kind: 'js',
                        msg: String((e && e.message) || 'error').slice(0, 120),
                        where: String((e && e.filename) || '').split('/').pop().slice(0, 40) + ':' + ((e && e.lineno) || 0),
                    });
                } catch (x) {}
            });
            addEventListener('unhandledrejection', (e) => {
                try {
                    const r = e && e.reason;
                    const msg = String((r && r.message) || r || 'rejection').slice(0, 120);
                    track('error', {
                        kind: 'promise',
                        msg,
                        where: 'promise'
                    });


                    if (/dynamically imported module|Importing a module script failed|error loading dynamically/i.test(msg)) {
                        track('load_fail', {
                            what: 'import',
                            msg
                        });
                    }
                } catch (x) {}
            });
        }
    } catch (e) {
        S.on = false;
    }
}


export function stopAnalytics() {
    if (S.flushT) clearInterval(S.flushT);
    if (S.beatT) clearInterval(S.beatT);
    S.flushT = S.beatT = null;
    S.on = false;
    S.queue.length = 0;
    S.once.clear();
}



export function analyticsOn() {
    return !!S.on;
}

export function _state() {
    return S;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    currentLang
} from '../i18n.js';
import {
    newsUrl,
    newsPreview
} from '../netconfig.js';
import {
    serverNow
} from './dailyfeed.js';
import {
    menuLevel
} from './update.js';

const KEY = 'br_news2';
const TIMEOUT_MS = 3500;
const EVERY_MS = 10 * 60_000;
const RETRY_MS = 45_000;
const UNREAD_DAYS = 14;

const N = {
    loaded: false,
    base: '',
    posts: null,
    at: 0,
    busy: false,
    failed: false,
    listeners: []
};

function perfNow() {
    try {
        if (typeof performance !== 'undefined' && performance.now) return performance.now();
    } catch (e) {}
    return Date.now();
}

function load() {
    if (N.loaded) return;
    N.loaded = true;
    const s = saveGetJson(KEY, null);

    if (s && Array.isArray(s.posts) && s.base === base()) N.posts = s.posts;
}

function base() {
    try {
        return newsUrl();
    } catch (e) {
        return '';
    }
}

function lang() {
    try {
        return currentLang() || 'en';
    } catch (e) {
        return 'en';
    }
}

function getJson(url) {
    if (typeof fetch !== 'function') return Promise.reject(new Error('no fetch'));
    let ctl = null;
    try {
        ctl = typeof AbortController === 'function' ? new AbortController() : null;
    } catch (e) {
        ctl = null;
    }
    const timer = setTimeout(() => {
        try {
            if (ctl) ctl.abort();
        } catch (e) {}
    }, TIMEOUT_MS);

    return fetch(url, {
            cache: newsPreview() ? 'no-store' : 'default',
            signal: ctl ? ctl.signal : undefined
        })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error('http ' + r.status))))
        .finally(() => clearTimeout(timer));
}


export function pollNews(force = false) {
    load();
    if (N.busy) return;
    const b = base();
    if (!b) return;
    const now = perfNow();
    const wait = N.failed ? RETRY_MS : EVERY_MS;
    if (!force && N.at && now - N.at < wait) return;
    N.at = now;
    N.busy = true;
    getJson(`${b}/index.json`)
        .then((j) => {
            if (!j || !Array.isArray(j.posts)) throw new Error('bad list');
            N.posts = j.posts.slice(0, 60);
            N.base = b;
            N.failed = false;
            saveSetJson(KEY, {
                base: b,
                posts: N.posts,
                at: Date.now()
            });
            for (const fn of N.listeners) {
                try {
                    fn();
                } catch (e) {}
            }
        })
        .catch(() => {
            N.failed = true;
        })
        .finally(() => {
            N.busy = false;
        });
}

export function onNews(fn) {
    if (typeof fn === 'function') N.listeners.push(fn);
}

export function newsDown() {
    load();
    return N.failed && !N.posts;
}
export function newsLoading() {
    load();
    return !N.posts && !N.failed;
}





export function newsList() {
    load();
    const all = N.posts || [];
    const b = base();
    const lg = lang();
    const preview = newsPreview();
    const now = serverNow();
    let cv = 0;
    try {
        cv = menuLevel() | 0;
    } catch (e) {
        cv = 0;
    }



    const pretty = !loopbackHost(b);
    const out = [];
    for (const p of all) {
        if (!p || typeof p.id !== 'string' || !/^[\w-]+$/.test(p.id)) continue;
        if (!preview) {
            if (p.draft) continue;
            if (!(p.date <= now)) continue;
            if (p.expire && now >= p.expire) continue;
            if (cv && ((p.mincv && cv < p.mincv) || (p.maxcv && cv > p.maxcv))) continue;
        }
        const has = Array.isArray(p.langs) && p.langs.includes(lg);
        const tr = has && p.t && p.t[lg] ? p.t[lg] : null;
        out.push({
            id: p.id,
            title: String((tr && tr.title) || p.title || ''),
            excerpt: String((tr && tr.excerpt) || p.excerpt || ''),
            date: Number(p.date) || 0,
            tag: String(p.tag || 'UPDATE'),
            hero: p.hero ? `${b}/${p.hero}` : '',
            page: has ? `${b}/${p.id}/${pretty ? lg : `${lg}.html`}` : `${b}/${p.id}/${pretty ? '' : 'index.html'}`,
            en: `${b}/${p.id}/${pretty ? '' : 'index.html'}`,
            folder: `${b}/${p.id}/`,
            pinned: !!p.pinned,
            draft: !!p.draft,
            scheduled: !(p.date <= now),
        });
    }
    return out;
}

function loopbackHost(url) {
    try {
        const h = new URL(url).hostname;
        return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h.endsWith('.localhost');
    } catch (e) {
        return false;
    }
}


export function newsBase() {
    return base();
}



const SEEN_KEY = 'br_news_seen';
let seen = null;

function seenSet() {
    if (!seen) {
        const a = saveGetJson(SEEN_KEY, null);
        seen = new Set(Array.isArray(a) ? a.slice(-200) : []);
    }
    return seen;
}
export function markPostRead(id) {
    const s = seenSet();
    if (s.has(id)) return;
    s.add(id);
    saveSetJson(SEEN_KEY, [...s].slice(-200));
}
export function postRead(id) {
    return seenSet().has(id);
}

export function unreadCount() {
    const t = serverNow();
    let n = 0;
    for (const p of newsList())
        if (!postRead(p.id) && t - (p.date || 0) < UNREAD_DAYS * 86400000) n++;
    return n;
}


export function _resetNews() {
    N.loaded = true;
    N.posts = null;
    N.at = 0;
    N.failed = false;
    seen = new Set();
}
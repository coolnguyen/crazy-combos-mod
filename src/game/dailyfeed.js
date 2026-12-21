/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























import {
    svcFetch,
    svcBase,
    backoffMs
} from '../svcnet.js';
import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    currentLang
} from '../i18n.js';
import {
    localDay,
    localDayEnd,
    dayDiff,
    daySeed,
    DAY_MS,
    DEFAULT_MIX,
    DEFAULT_CYCLE,
    pickChallenges
} from './dailyday.js';




let FAKE = null;

function fakeDay() {
    if (FAKE === null) {
        FAKE = '';
        try {
            if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
                const v = new URLSearchParams(location.search).get('day') || '';
                if (/^\d{4}-\d{2}-\d{2}$/.test(v)) FAKE = v;
            }
        } catch (e) {
            FAKE = '';
        }
    }
    return FAKE;
}
let fakeShift = null;
import {
    menuLevel
} from './update.js';

const KEY = 'br_feed';
const TIMEOUT_MS = 3500;
const DAILY_EVERY_MS = 10 * 60_000;
const RETRY_MS = 45_000;

const F = {
    loaded: false,
    daily: null,
    skew: 0,
    maxDay: '',
    anchor: null,
    dailyAt: 0,
    busy: 0,
    failed: false,
    listeners: [],
};

function perfNow() {
    try {
        if (typeof performance !== 'undefined' && performance.now) return performance.now();
    } catch (e) {}
    return Date.now();
}

function load() {
    if (F.loaded) return;
    F.loaded = true;
    const s = saveGetJson(KEY, null);
    if (!s) return;
    if (s.daily && typeof s.daily.day === 'string') F.daily = s.daily;
    if (Number.isFinite(s.skew) && Math.abs(s.skew) < 400 * DAY_MS) F.skew = s.skew;
    if (typeof s.maxDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.maxDay)) F.maxDay = s.maxDay;
}

function persist() {
    saveSetJson(KEY, {
        daily: F.daily,
        skew: F.skew,
        maxDay: F.maxDay
    });
}


export function noteServerClock(ms) {
    if (!Number.isFinite(ms) || ms < 1.6e12) return;
    load();
    F.anchor = {
        server: ms,
        perf: perfNow()
    };
    const skew = ms - Date.now();
    if (Math.abs(skew - F.skew) > 1000) {
        F.skew = skew;
        persist();
    }
}


export function serverNow() {
    load();
    const real = F.anchor ? F.anchor.server + (perfNow() - F.anchor.perf) : Date.now() + F.skew;
    if (!fakeDay()) return real;
    if (fakeShift === null) fakeShift = dayDiff(localDay(real), fakeDay()) * DAY_MS;
    return real + fakeShift;
}


export function todayKey() {
    load();
    const k = localDay(serverNow());
    if (fakeDay()) return k;
    if (!F.maxDay || k > F.maxDay || dayDiff(k, F.maxDay) > 2) {
        if (k !== F.maxDay) {
            F.maxDay = k;
            persist();
        }
        return k;
    }
    return F.maxDay;
}


export function msToReset() {
    return Math.max(0, localDayEnd(todayKey()) - serverNow());
}


function feedDay(day) {
    const d = F.daily;
    if (!d) return null;
    if (d.days && d.days[day]) return d.days[day];
    if (d.day === day && !d.days) return d;
    return null;
}


export function dailyToday() {
    load();
    const day = todayKey();
    const o = feedDay(day);
    const cycle = (F.daily && F.daily.cycle) || DEFAULT_CYCLE;
    const saverEvery = (F.daily && F.daily.saverEvery) || 7;
    if (o) {
        return {
            ok: true,
            day,
            seed: o.seed >>> 0,
            mix: o.mix || { ...DEFAULT_MIX
            },
            pinned: o.pinned || [],
            challenges: o.challenges || pickChallenges(day).map((id) => ({
                id,
                target: 0
            })),
            cycle,
            saverEvery,
            note: o.note || '',
            weekly: F.daily.weekly || null,
            cpAll: o.cpAll >= 0 ? o.cpAll | 0 : null,
        };
    }
    return {
        ok: true,
        day,
        fallback: true,
        seed: daySeed(day),
        mix: { ...DEFAULT_MIX
        },
        pinned: [],
        challenges: pickChallenges(day).map((id) => ({
            id,
            target: 0
        })),
        cycle,
        saverEvery,
        note: '',
        weekly: null,
        cpAll: null,
    };
}

export function onFeed(fn) {
    if (typeof fn === 'function') F.listeners.push(fn);
}

function changed() {
    for (const fn of F.listeners) {
        try {
            fn();
        } catch (e) {}
    }
}


function getJson(path) {
    if (typeof fetch !== 'function') return Promise.reject(new Error('no fetch'));
    return svcFetch(path, {
            cache: 'no-store'
        }, {
            timeout: TIMEOUT_MS
        })
        .then((r) => (r && r.ok ? r.json() : Promise.reject(new Error('http ' + (r ? r.status : 'net')))));
}

function base() {
    try {
        return svcBase();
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

function level() {
    try {
        return menuLevel() | 0;
    } catch (e) {
        return 0;
    }
}







export function pollFeed() {
    load();
    if (F.busy > 0) return;
    const now = perfNow();
    const b = base();
    if (!b) return;
    const stale = !feedDay(todayKey());

    const wait = F.failed ? F.retryIn || RETRY_MS : (stale && fakeDay()) ? RETRY_MS : stale ? 0 : DAILY_EVERY_MS;
    if (F.dailyAt && now - F.dailyAt < wait) return;
    F.dailyAt = now;
    F.busy++;
    getJson(`/daily.json?cv=${level()}&lang=${lang()}${fakeDay() ? `&day=${fakeDay()}` : ''}`)
        .then((j) => {
            if (!j || !j.ok || typeof j.day !== 'string') throw new Error('bad daily');
            noteServerClock(j.now);
            const had = !!feedDay(todayKey());
            F.daily = j;
            const dayChanged = !had && !!feedDay(todayKey());
            F.failed = false;
            F.fails = 0;
            persist();
            if (dayChanged) changed();
        })
        .catch(() => {
            F.failed = true;
            F.retryIn = backoffMs(F.fails = (F.fails || 0) + 1, RETRY_MS, 10 * 60_000);
        })
        .finally(() => {
            F.busy--;
        });
}


export function _resetFeed() {
    F.loaded = true;
    F.daily = null;
    F.skew = 0;
    F.anchor = null;
    F.maxDay = '';
    F.dailyAt = 0;
    F.busy = 0;
    F.failed = false;
    F.fails = 0;
    F.retryIn = 0;
}
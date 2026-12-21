/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























import {
    edgeApi
} from './edge.js';
import {
    levelAt,
    menuLevel
} from './game/update.js';
import {
    AREAS,
    guessRegion
} from './netconfig.js';

export const CFG_TTL_MS = 30_000;
const CFG_TIMEOUT_MS = 3000;
export const ONLINE_TTL_MS = 15_000;
export const PROBE_GAP_MS = 30_000;
const PROBE_TIMEOUT_MS = 3000;
const PROBE_PINGS = 3;

const PING = '{"t":"ping"}';
const PONG = '{"t":"pong"}';

let cfg = null;
let cfgAt = 0;
let skew = 0;
let cfgFlight = null;
const cfgWaiters = new Set();
const online = new Map();
const probes = new Map();

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const now = () => Date.now();


export function edgeWsBase() {
    return edgeApi().replace(/^http/, 'ws');
}







export function cleanCfg(j) {
    if (!isObj(j) || j.ok !== true || !Number.isFinite(j.t) || j.t <= 0) return null;
    const d = isObj(j.dials) ? j.dials : {};
    const pvp = {};
    if (isObj(d.pvp))
        for (const [k, v] of Object.entries(d.pvp))
            if (/^[a-z]{2}$/.test(k) && (v === 'on' || v === 'off')) pvp[k] = v;
    const pct = (v, dflt) => (Number.isInteger(v) && v >= 0 && v <= 100 ? v : dflt);
    return {
        v: Number.isInteger(j.v) ? j.v : 0,
        on: j.on !== false,
        t: j.t,
        cvMax: Number.isInteger(j.cvMax) && j.cvMax > 0 ? j.cvMax : 0,
        dials: {
            pvp,
            rooms: d.rooms === 'off' ? 'off' : 'on',
            ai: d.ai === 'lite' || d.ai === 'coded' ? d.ai : 'full',
            rec: pct(d.rec, 5),
            lag: isObj(d.lag) ? { ...d.lag
            } : null,
            tiers: d.tiers === 'off' ? 'off' : 'on',
            pair: isObj(d.pair) && Number.isFinite(d.pair.maxRtt) ? {
                maxRtt: d.pair.maxRtt
            } : {
                maxRtt: 180
            },
            queue: d.queue === 'off' ? 'off' : 'on',
        },

        ar: typeof j.ar === 'string' && AREAS.some((x) => x.id === j.ar) ? j.ar : '',
    };
}


export function edgeCfg() {
    return cfg;
}


export function edgeNow() {
    return now() + skew;
}


export function edgeLevel() {
    if (!cfg) return menuLevel();
    const lv = levelAt(edgeNow());
    return cfg.cvMax > 0 ? Math.min(lv, cfg.cvMax) : lv;
}


export function edgePvpOn(area) {
    if (!cfg) return true;
    return cfg.on && cfg.dials.pvp[area] !== 'off';
}


export function onEdgeCfg(cb) {
    cfgWaiters.add(cb);
    return () => cfgWaiters.delete(cb);
}

function getJson(url, timeoutMs) {
    return new Promise((resolve) => {
        if (typeof fetch !== 'function') {
            resolve(null);
            return;
        }
        const ctl = typeof AbortController === 'function' ? new AbortController() : null;
        const timer = setTimeout(() => {
            try {
                if (ctl) ctl.abort();
            } catch (e) {}
            resolve(null);
        }, timeoutMs);
        fetch(url, {
                cache: 'no-store',
                signal: ctl ? ctl.signal : undefined
            })
            .then((r) => (r.ok ? r.json() : null))
            .then((j) => {
                clearTimeout(timer);
                resolve(j);
            }, () => {
                clearTimeout(timer);
                resolve(null);
            });
    });
}


export function loadEdgeCfg({
    force = false
} = {}) {
    if (!force && cfg && now() - cfgAt < CFG_TTL_MS) return Promise.resolve(cfg);
    if (cfgFlight) return cfgFlight;
    const t0 = now();
    cfgFlight = getJson(`${edgeApi()}/v1/cfg`, CFG_TIMEOUT_MS).then((j) => {
        const c = cleanCfg(j);
        if (!c) return null;
        const t1 = now();

        skew = Math.round(c.t - (t0 + t1) / 2);
        cfg = c;
        cfgAt = t1;
        for (const cb of [...cfgWaiters]) {
            try {
                cb(c);
            } catch (e) {}
        }
        return c;
    }).finally(() => {
        cfgFlight = null;
    });
    return cfgFlight;
}


export function loadEdgeOnline(area) {
    const a = String(area || '');
    if (!/^[a-z]{2}$/.test(a)) return Promise.resolve(null);
    const e = online.get(a);
    if (e && e.flight) return e.flight;
    if (e && now() - e.at < ONLINE_TTL_MS) return Promise.resolve(e.v);
    const flight = getJson(`${edgeApi()}/v1/online?area=${a}`, CFG_TIMEOUT_MS).then((j) => {
        const v = isObj(j) && j.ok === true ? {
            on: Number.isInteger(j.on) && j.on >= 0 ? j.on : 0,
            med: isObj(j.med) ? j.med : {},
        } : null;
        online.set(a, {
            at: now(),
            v
        });
        return v;
    });
    online.set(a, {
        at: now(),
        flight
    });
    return flight;
}


export function loadEdgeRooms(area) {
    const a = String(area || '');
    if (!/^[a-z]{2}$/.test(a)) return Promise.resolve(null);
    return getJson(`${edgeApi()}/v1/rooms?area=${a}`, CFG_TIMEOUT_MS)
        .then((j) => (isObj(j) && j.ok === true && Array.isArray(j.rooms) ? j.rooms : null));
}









export function probeEdge({
    force = false,
    area = '',
    timeoutMs = PROBE_TIMEOUT_MS
} = {}) {
    const key = /^[a-z]{2}$/.test(area) ? area : '';
    let slot = probes.get(key);
    if (!slot) {
        slot = {
            at: 0,
            ms: 0,
            flight: null
        };
        probes.set(key, slot);
    }
    if (slot.flight) return slot.flight;
    if (!force && slot.at && now() - slot.at < PROBE_GAP_MS) return Promise.resolve(slot.ms);
    const WS = (typeof globalThis !== 'undefined' && globalThis.WebSocket) || null;
    if (!WS) return Promise.resolve(0);
    slot.at = now();
    const url = `${edgeWsBase()}/probe${key ? `/${key}` : ''}`;
    slot.flight = new Promise((resolve) => {
        let ws = null;
        let best = 0;
        let n = 0;
        let sentAt = 0;
        let done = false;
        const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
        const finish = () => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            if (ws) {
                ws.onopen = null;
                ws.onmessage = null;
                ws.onclose = null;
                ws.onerror = () => {};
                try {
                    ws.close();
                } catch (e) {}
            }
            resolve(best);
        };
        const ping = () => {
            sentAt = clock();
            try {
                ws.send(PING);
            } catch (e) {
                finish();
            }
        };
        const timer = setTimeout(finish, timeoutMs);
        try {
            ws = new WS(url);
        } catch (err) {
            finish();
            return;
        }
        ws.onopen = ping;
        ws.onmessage = (ev) => {
            const data = typeof ev.data === 'string' ? ev.data : '';
            if (data !== PONG || !sentAt) return;
            const ms = Math.max(1, Math.round(clock() - sentAt));
            best = best ? Math.min(best, ms) : ms;
            sentAt = 0;
            if (++n >= PROBE_PINGS) finish();
            else ping();
        };
        ws.onclose = finish;
        ws.onerror = () => {};
    }).then((ms) => {
        if (ms > 0) slot.ms = ms;
        return ms;
    }).finally(() => {
        slot.flight = null;
    });
    return slot.flight;
}


export function areaOfRegion(regionId) {
    const a = AREAS.find((x) => x.regions.includes(regionId));
    return a ? a.id : '';
}












export function pickEdgeArea(savedArea, tz = null, hint = '') {
    let a = AREAS.some((x) => x.id === savedArea) ? savedArea : '';
    if (!a && AREAS.some((x) => x.id === hint)) a = hint;
    if (!a) {
        let z = tz;
        if (typeof z !== 'string') {
            try {
                z = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
            } catch (e) {
                z = '';
            }
        }
        a = areaOfRegion(guessRegion(z, -new Date().getTimezoneOffset()));
    }
    return a || AREAS[0].id;
}

let area = '';

export function edgeArea() {
    return area;
}

export function setEdgeArea(a) {
    area = typeof a === 'string' && /^[a-z]{2}$/.test(a) ? a : '';
}


export function _resetEdgeCfg() {
    cfg = null;
    cfgAt = 0;
    skew = 0;
    cfgFlight = null;
    cfgWaiters.clear();
    online.clear();
    probes.clear();
    area = '';
}
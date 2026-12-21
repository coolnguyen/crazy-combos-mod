/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
























export const LAG_DEFAULTS = Object.freeze({
    view: true,
    sense: false,
    min: 20,
    max: 90
});

export const SHIM_SNAP_HZ = 20;

export const SHIM_JITTER_MS = 8;


export const SHIM_SPIKE_EVERY = 600;
export const SHIM_SPIKE_MS = Object.freeze([30, 110]);

export const AREA_RTT_DEFAULT_MS = 60;
const RTT_MAX_MS = 2000;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);


export function cleanLag(x) {
    const o = x && typeof x === 'object' && !Array.isArray(x) ? x : {};
    const min = clamp(num(o.min, LAG_DEFAULTS.min), 0, 500);
    const max = clamp(num(o.max, LAG_DEFAULTS.max), min, 1000);
    return {
        view: typeof o.view === 'boolean' ? o.view : LAG_DEFAULTS.view,
        sense: typeof o.sense === 'boolean' ? o.sense : LAG_DEFAULTS.sense,
        min,
        max,
    };
}


export function shimDelayMs(rttAreaMs, lag, rng = Math.random) {
    const L = lag || LAG_DEFAULTS;
    let j = (rng() * 2 - 1) * SHIM_JITTER_MS;
    if (rng() < 1 / SHIM_SPIKE_EVERY) j += SHIM_SPIKE_MS[0] + rng() * (SHIM_SPIKE_MS[1] - SHIM_SPIKE_MS[0]);
    return clamp(clamp(num(rttAreaMs, AREA_RTT_DEFAULT_MS), 0, RTT_MAX_MS) / 2 + j, L.min, L.max);
}


export function shimRttMs(rttAreaMs, lag) {
    const L = lag || LAG_DEFAULTS;
    return 2 * clamp(clamp(num(rttAreaMs, AREA_RTT_DEFAULT_MS), 0, RTT_MAX_MS) / 2, L.min, L.max);
}

const defaultNow = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());







export function createLagLink({
    delay,
    now = defaultNow,
    setTimer = (f, ms) => setTimeout(f, ms),
    clearTimer = (t) => clearTimeout(t)
} = {}) {
    const q = [];
    let timer = null;
    let lastAt = -Infinity;

    function arm() {
        if (timer === null && q.length) timer = setTimer(pump, Math.max(0, q[0].at - now()));
    }

    function pump() {
        timer = null;
        const t = now();

        while (q.length && q[0].at <= t + 0.5) {
            const e = q.shift();
            try {
                e.fn();
            } catch (err) {}
        }
        arm();
    }
    return {
        push(fn) {
            const at = Math.max(lastAt, now() + Math.max(0, num(delay(), 0)));
            lastAt = at;
            q.push({
                at,
                fn
            });
            arm();
        },
        clear() {
            q.length = 0;
            lastAt = -Infinity;
            if (timer !== null) {
                clearTimer(timer);
                timer = null;
            }
        },
        get size() {
            return q.length;
        },
    };
}













export function createShim({
    rng = Math.random,
    now = defaultNow,
    setTimer,
    clearTimer
} = {}) {
    let lag = null;
    let areaRtt = AREA_RTT_DEFAULT_MS;
    const delay = () => shimDelayMs(areaRtt, lag, rng);
    const down = createLagLink({
        delay,
        now,
        setTimer,
        clearTimer
    });
    const up = createLagLink({
        delay,
        now,
        setTimer,
        clearTimer
    });
    const shim = {
        set(cfg) {
            const L = cfg && cfg.lag !== undefined ? cleanLag(cfg.lag) : cfg ? cleanLag(null) : null;
            lag = L && L.view ? L : null;
            if (!lag) shim.clear();
        },
        get view() {
            return !!lag;
        },
        get sense() {
            return !!lag && lag.sense;
        },
        get areaRtt() {
            return areaRtt;
        },
        setAreaRtt(ms) {
            const v = Number(ms);
            if (Number.isFinite(v) && v >= 0) areaRtt = clamp(v, 0, RTT_MAX_MS);
        },
        get rtt() {
            return lag ? shimRttMs(areaRtt, lag) : 0;
        },
        down(fn) {
            if (lag) down.push(fn);
            else fn();
        },
        up(fn) {
            if (lag && lag.sense) up.push(fn);
            else fn();
        },
        clear() {
            down.clear();
            up.clear();
        },
        get inFlight() {
            return down.size + up.size;
        },
    };
    return shim;
}
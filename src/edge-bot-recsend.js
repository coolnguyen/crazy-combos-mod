/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




















export const REC_DAY_KEY = 'br_edgerec';

export const REC_RETRY_MS = 15_000;

export const REC_GIVE_UP_MS = 10 * 60_000;

export const REC_WAIT_MS = 60_000;
const TK_MAX = 2048;
const TICKETS = 4;

export const utcDay = (t) => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');









export function createRecSender({
    now = () => Date.now(),
    rng = Math.random,
    desktop = () => false,
    saveData = () => false,
    analytics = () => false,
    readDay = () => '',
    writeDay = () => {},
    fetchFn = (u, i) => fetch(u, i),
    base = () => '',
    idle = () => true,
    later = (fn, ms) => setTimeout(fn, ms),
    clear = (t) => clearTimeout(t),
    log = () => {},
} = {}) {


    let cur = null;
    const tickets = new Map();
    let sent = 0;

    function stop(why) {
        if (!cur) return;
        if (cur.timer != null) clear(cur.timer);
        if (why) log(`recording: ${why}`);
        cur = null;
    }

    function arm(ms, fn) {
        if (!cur) return;
        if (cur.timer != null) clear(cur.timer);
        cur.timer = later(fn, ms);
    }

    function whenIdle(fn) {
        if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, {
            timeout: 5000
        });
        else fn();
    }

    function attempt() {
        const c = cur;
        if (!c || !c.gz || c.sending) return;
        c.timer = null;
        if (now() - c.gotAt > REC_GIVE_UP_MS) {
            stop('not sent in time, let go');
            return;
        }
        if (!idle()) {
            arm(REC_RETRY_MS, attempt);
            return;
        }
        const tk = tickets.get(c.seed);
        if (!tk) {
            stop('no ticket for its match, not sent');
            return;
        }
        const url = base();
        if (!url) {
            stop('no edge, not sent');
            return;
        }
        c.sending = true;
        whenIdle(() => {
            if (cur !== c) return;
            let p;
            try {
                p = Promise.resolve(fetchFn(`${url}/v1/rec`, {
                    method: 'POST',
                    headers: {
                        'content-type': 'application/octet-stream',
                        'x-edge-ticket': tk
                    },
                    body: c.gz,
                }));
            } catch (e) {
                p = Promise.reject(e);
            }
            p.then((res) => {
                if (cur !== c) return;
                c.sending = false;
                const st = res && typeof res.status === 'number' ? res.status : 0;

                if (st === 200 || st === 409) {
                    sent++;
                    stop(`sent (${c.gz.length} B)`);
                    return;
                }
                if (st === 429 || st >= 500 || st === 0) {
                    arm(REC_RETRY_MS, attempt);
                    return;
                }
                stop(`refused (${st}), let go`);
            }, () => {
                if (cur !== c) return;
                c.sending = false;
                arm(REC_RETRY_MS, attempt);
            });
        });
    }

    return {

        get state() {
            return !cur ? 'off' : cur.gz ? 'waiting' : cur.ended ? 'ended' : 'recording';
        },

        get sent() {
            return sent;
        },




        want(pct, seed) {
            if (cur) return false;
            const p = Number(pct);
            if (!(p > 0)) return false;
            try {
                if (!desktop() || saveData() || !analytics()) return false;
                if (readDay() === utcDay(now())) return false;
            } catch (e) {
                return false;
            }
            if (!(rng() * 100 < Math.min(100, p))) return false;
            cur = {
                seed: seed >>> 0,
                ended: false,
                gz: null,
                endedAt: 0,
                gotAt: 0,
                timer: null,
                sending: false
            };
            log('recording this match (training data, docs/CF-MOVE.md §4.5)');
            return true;
        },

        ticket(tk, seed) {
            if (typeof tk !== 'string' || !tk || tk.length > TK_MAX) return;
            const k = seed >>> 0;
            tickets.delete(k);
            tickets.set(k, tk);
            while (tickets.size > TICKETS) tickets.delete(tickets.keys().next().value);
        },

        ended() {
            if (!cur || cur.ended) return;
            cur.ended = true;
            cur.endedAt = now();
            arm(REC_WAIT_MS, () => {
                if (cur && !cur.gz) stop('the recording never came');
            });
        },

        bytes(gz, why) {
            if (!cur || cur.gz) return;
            if (!(gz instanceof Uint8Array) || !gz.length) {
                stop(`nothing to send (${why || '?'})`);
                return;
            }
            cur.gz = gz;
            cur.ended = true;
            cur.gotAt = now();

            try {
                writeDay(utcDay(now()));
            } catch (e) {}
            arm(0, attempt);
        },

        workerGone() {
            if (cur && !cur.gz) stop('the worker is gone');
        },
    };
}
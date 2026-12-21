/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















































export const BEAT_MS = 2000;

export const FRESH_MS = 8000;

export const GONE_MS = 90000;

export const WHO_MS = 250;
export const WHO_COLD_MS = 100;

export const NO_MS = 100;


export const TAKE_FRESH_MS = 1000;

export const FREED_MS = 1500;

const LOOK_MS = 1000;


const TAKE_KEY = 'br_tab_take';

function safeStore(kind) {
    try {
        const s = typeof globalThis !== 'undefined' ? globalThis[kind] : null;
        if (s && typeof s.getItem === 'function') {
            s.getItem(TAKE_KEY);
            return s;
        }
    } catch (e) {}
    return null;
}

function randomId() {
    let s = '';
    try {
        const a = new Uint8Array(10);
        crypto.getRandomValues(a);
        for (const b of a) s += (b % 36).toString(36);
    } catch (e) {}
    while (s.length < 10) s += Math.floor(Math.random() * 36).toString(36);
    return s;
}


export function tabScope() {
    try {
        if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return 'br_tab';
        const sid = (new URLSearchParams(location.search).get('sid') || '').replace(/[^a-z0-9]/gi, '').slice(0, 8);
        return sid ? 'br_tab_' + sid : 'br_tab';
    } catch (e) {
        return 'br_tab';
    }
}


export function makeBus(name, store) {
    try {
        if (typeof BroadcastChannel === 'function') {
            const ch = new BroadcastChannel(name);
            let fn = null;
            ch.onmessage = (e) => {
                if (fn) fn(e && e.data);
            };
            return {
                kind: 'channel',
                post(m) {
                    try {
                        ch.postMessage(m);
                    } catch (e) {}
                },
                listen(f) {
                    fn = f;
                },
                close() {
                    fn = null;
                    try {
                        ch.close();
                    } catch (e) {}
                },
            };
        }
    } catch (e) {}
    if (store && typeof addEventListener === 'function') {

        const key = name + '_msg';
        let fn = null;
        const on = (e) => {
            if (!fn || !e || e.key !== key || !e.newValue) return;
            let m = null;
            try {
                m = JSON.parse(e.newValue);
            } catch (x) {
                return;
            }
            fn(m);
        };
        addEventListener('storage', on);
        return {
            kind: 'storage',
            post(m) {
                try {
                    store.setItem(key, JSON.stringify({ ...m,
                        n: Math.random()
                    }));
                } catch (e) {}
            },
            listen(f) {
                fn = f;
            },
            close() {
                fn = null;
                try {
                    removeEventListener('storage', on);
                } catch (e) {}
            },
        };
    }
    return null;
}













export function createTabLock(o = {}) {
    const name = o.scope || 'br_tab';
    const store = o.store !== undefined ? o.store : safeStore('localStorage');
    const session = o.session !== undefined ? o.session : safeStore('sessionStorage');
    const bus = o.bus !== undefined ? o.bus : makeBus(name, store);
    const clock = o.now || (() => Date.now());
    const later = o.setTimeout || ((f, ms) => setTimeout(f, ms));
    const cancel = o.clearTimeout || ((h) => clearTimeout(h));
    const busyFn = o.busy || (() => false);
    const onLose = o.onLose || (() => {});
    const onChange = o.onChange || (() => {});
    const id = o.id || randomId();

    const lock = {
        id,

        state: 'start',

        why: '',

        forced: false,

        other: null,
        kind: bus ? bus.kind : 'none',
    };
    let liveAt = 0;
    let liveForced = false;
    let lastBeat = 0;
    let lastLook = 0;
    let lastBusy = false;
    let answers = null;
    let freed = null;

    const busyNow = () => {
        try {
            return !!busyFn();
        } catch (e) {
            return false;
        }
    };

    const newer = (at1, id1, at2, id2) => at1 > at2 || (at1 === at2 && String(id1) > String(id2));
    const changed = () => {
        try {
            onChange();
        } catch (e) {}
    };

    function post(m) {
        if (bus) bus.post({
            v: 1,
            from: id,
            ...m
        });
    }

    function readRecord() {
        if (!store) return null;
        try {
            const r = JSON.parse(store.getItem(name) || 'null');
            return r && typeof r === 'object' && typeof r.id === 'string' ? r : null;
        } catch (e) {
            return null;
        }
    }

    function writeRecord() {
        if (!store) return;
        const r = {
            id,
            at: liveAt,
            beat: clock(),
            busy: lastBusy
        };
        if (liveForced) r.f = 1;
        try {
            store.setItem(name, JSON.stringify(r));
        } catch (e) {}
    }
    const age = (r) => clock() - (Number(r && r.beat) || 0);

    const fresh = (at) => clock() - at < TAKE_FRESH_MS;

    function noteOther(from, busy) {
        const p = lock.other;
        if (p && p.id === from && p.busy === busy && !p.gone) return;
        lock.other = {
            id: from,
            busy,
            gone: false
        };
        changed();
    }

    function goLive(force) {
        liveAt = clock();
        liveForced = !!force;
        lock.state = 'live';
        lock.why = '';
        lastBusy = busyNow();
        lastBeat = liveAt;
        writeRecord();
        post({
            k: 'take',
            at: liveAt,
            force: !!force
        });
        changed();
    }

    function park(why, by, busy) {
        lock.state = 'parked';
        lock.why = why;
        lock.other = {
            id: by || '',
            busy: !!busy,
            gone: false
        };
        changed();
    }


    function lose(why, by) {
        if (lock.state !== 'live') return;
        park(why, by, why === 'busy');
        try {
            onLose(why);
        } catch (e) {}
        post({
            k: 'freed',
            to: by || ''
        });
    }


    function refuse(to, at) {
        liveAt = Math.max(clock(), at + 1);
        liveForced = false;
        writeRecord();
        post({
            k: 'no',
            to,
            at: liveAt
        });
    }

    function onMsg(m) {
        if (!m || typeof m !== 'object' || typeof m.from !== 'string' || m.from === id) return;
        switch (m.k) {
            case 'who':
                if (lock.state === 'live') post({
                    k: 'here',
                    to: m.from,
                    at: liveAt,
                    busy: busyNow()
                });
                break;
            case 'here':
                if (m.to !== id) break;
                if (answers) answers.push(m);
                noteOther(m.from, !!m.busy);
                break;
            case 'take':
                {
                    const at = Number(m.at) || 0;
                    if (lock.state === 'live') {
                        if (!newer(at, m.from, liveAt, id)) break;
                        if (!m.force && busyNow() && fresh(at)) {
                            refuse(m.from, at);
                            break;
                        }
                        lose('taken', m.from);
                        break;
                    }
                    if (lock.state === 'parked') noteOther(m.from, false);
                    break;
                }
            case 'no':


                if (m.to === id && lock.state === 'live' && !liveForced && fresh(liveAt)) lose('busy', m.from);
                break;
            case 'busy':
                if (lock.state === 'parked') noteOther(m.from, !!m.busy);
                break;
            case 'freed':
                if (m.to === id && freed) freed();
                break;
            case 'bye':
                if (lock.other && lock.other.id === m.from && !lock.other.gone) {
                    lock.other.gone = true;
                    changed();
                }
                break;
            default:
                break;
        }
    }






    lock.start = function start() {
        if (lock.state !== 'start') return Promise.resolve(lock.state);
        if (!bus) {
            goLive(false);
            return Promise.resolve(lock.state);
        }
        bus.listen(onMsg);
        let flag = false;
        try {
            flag = !!(session && session.getItem(TAKE_KEY));
            if (flag) session.removeItem(TAKE_KEY);
        } catch (e) {
            flag = false;
        }
        if (flag) {
            lock.forced = true;
            goLive(true);
            return Promise.resolve(lock.state);
        }
        const r = readRecord();
        const wait = r && r.id !== id && age(r) < FRESH_MS ? WHO_MS : WHO_COLD_MS;
        answers = [];
        post({
            k: 'who'
        });
        return new Promise((res) => {
            later(() => {
                const got = answers || [];
                answers = null;
                if (lock.state !== 'start') {
                    res(lock.state);
                    return;
                }
                const busyOne = got.find((a) => a.busy);
                if (busyOne) {
                    park('busy', busyOne.from, true);
                    res(lock.state);
                    return;
                }
                goLive(false);
                later(() => res(lock.state), NO_MS);
            }, wait);
        });
    };







    lock.tick = function tick() {
        const now = clock();
        if (lock.state === 'live') {
            const b = busyNow();
            if (b !== lastBusy) {
                lastBusy = b;
                post({
                    k: 'busy',
                    busy: b
                });
            } else if (now - lastBeat < BEAT_MS) return;
            lastBeat = now;
            const r = readRecord();
            const rAt = Number(r && r.at) || 0;
            if (r && r.id !== id && newer(rAt, r.id, liveAt, id)) {

                if (!r.f && b && fresh(rAt)) refuse(r.id, rAt);
                else {
                    lose('taken', r.id);
                    return;
                }
            }
            writeRecord();
            return;
        }
        if (lock.state !== 'parked' || now - lastLook < LOOK_MS || !store) return;
        lastLook = now;
        const r = readRecord();
        const p = lock.other;
        if (r && r.id !== id && age(r) < GONE_MS) {
            if (!p || p.id !== r.id) noteOther(r.id, !!r.busy);
            else if (!p.gone && p.busy !== !!r.busy) {
                p.busy = !!r.busy;
                changed();
            }
        } else if (p && !p.gone) {
            p.gone = true;
            changed();
        }
    };






    lock.playHere = function playHere() {
        if (lock.state === 'live' || lock.state === 'going') return Promise.resolve();
        lock.state = 'going';
        changed();
        try {
            if (session) session.setItem(TAKE_KEY, '1');
        } catch (e) {}
        liveAt = clock();
        liveForced = true;
        lastBusy = false;
        writeRecord();
        post({
            k: 'take',
            at: liveAt,
            force: true
        });
        const nobody = !lock.other || lock.other.gone;
        return new Promise((res) => {
            let h = 0;
            const done = () => {
                freed = null;
                if (h) cancel(h);
                res();
            };
            freed = done;
            h = later(done, nobody ? 0 : FREED_MS);
        });
    };


    lock.close = function close() {
        if (lock.state !== 'live') return;
        post({
            k: 'bye'
        });
        const r = readRecord();
        if (r && r.id === id) {
            try {
                store.removeItem(name);
            } catch (e) {}
        }
    };


    lock.resume = function resume() {
        if (lock.state === 'live') goLive(false);
    };


    lock.dispose = function dispose() {
        if (bus) bus.close();
    };

    return lock;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




























































import {
    registerData,
    hasData
} from './env.js';
import {
    BAKED_FILE_BY_MAP,
    registerBake,
    unregisterBake,
    onNavMiss
} from './nav/baked.js';
import {
    PROGRAMS
} from './nav/programs.js';
import {
    validatePkg,
    readNav
} from '../../src/game/dailymap/validate.js';
import {
    packageToDef
} from '../../src/game/dailymap/pkgdef.js';
import * as dmRegistry from '../../src/game/dailymap/registry.js';
import {
    ID_RE
} from '../../src/game/dailymap/format.js';
import {
    createBot
} from './index.js';
import {
    createBotSim
} from './sim.js';
import {
    tierOf,
    bodyTier
} from './tiers.js';
import {
    ALL_MAPS,
    getSpawns,
    loadAllMapDefs
} from '../../src/game/maps.js';


export const LOCAL_BOT_VERSION = 2;




const WEIGHTS = 'brain/weights/ppo-v7.json';
// Required for the trained AI only. The scripted bot can run without these files.
export const REQUIRED_FILES = [WEIGHTS, 'brain/cardvalue.json'];
export const OPTIONAL_FILES = [...new Set(ALL_MAPS.map((m) => BAKED_FILE_BY_MAP[m.name]).filter(Boolean))]
    .map((f) => `nav/baked/${f}.json`);

const ORACLE_TIMEOUT_MS = 3200;
const DM_NAVS = 4;
const clock = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

const snapHzOf = (v) => (typeof v === 'number' && v >= 1 && v <= 60 ? v : 60);

const roomSnapHzOf = (v) => (typeof v === 'number' && v >= 1 && v <= 60 ? v : 20);
const isSlot = (v) => Number.isInteger(v) && v >= 0 && v < 16;

function snapFrame(s) {
    if (typeof s === 'string') return s;
    if (s instanceof Uint8Array) return s;
    if (s && typeof s.b === 'string') {
        try {
            const bin = atob(s.b);
            const u8 = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
            return u8;
        } catch {
            return null;
        }
    }
    return null;
}










export function createWorkerHost({
    post,
    fetchJSON,
    gunzip = gunzipStream,
    makeRecorder = null
}) {
    let loading = null;
    let bot = null;
    let recNow = null;
    let debug = false;
    let oracleQ = 0;
    const oracles = new Map();



    const dmNavs = [];
    const dmAsked = new Set();
    const dmNone = new Set();
    const dmLog = (line) => {
        if (debug) post({
            type: 'log',
            line
        });
    };
    onNavMiss((key) => {
        const id = key.slice(3);
        if (!ID_RE.test(id) || dmAsked.has(id) || dmNone.has(id) || !dmRegistry.has(id)) return;
        dmAsked.add(id);
        post({
            type: 'dmneed',
            id
        });
    });

    function dmDrop(id) {
        dmRegistry.drop(id);
        unregisterBake(`dm:${id}`);
        const k = dmNavs.indexOf(id);
        if (k >= 0) dmNavs.splice(k, 1);
        dmAsked.delete(id);
        dmNone.delete(id);
    }

    function dmDef(m) {
        if (typeof m.id !== 'string' || !ID_RE.test(m.id) || dmRegistry.has(m.id)) return;
        const res = validatePkg(m.pkg, {
            mode: 'game'
        });
        if (!res.ok) {
            dmLog(`dm ${m.id}: ${res.errs[0]}`);
            return;
        }
        dmRegistry.hold(m.id, packageToDef(res.pkg, m.id), {
            pkg: res.pkg
        });
    }
    async function dmNav(m) {
        const id = m.id;
        if (typeof id !== 'string' || !ID_RE.test(id)) return;
        dmAsked.delete(id);
        const pkg = dmRegistry.pkgOf(id);
        const gz = m.gz instanceof ArrayBuffer ? new Uint8Array(m.gz) : m.gz;
        if (!pkg) return;
        if (!(gz instanceof Uint8Array)) {
            dmNone.add(id);
            dmLog(`dm ${id}: no nav, scripted`);
            return;
        }
        const r = await readNav(gz, pkg, {
            gunzip,
            programs: PROGRAMS.length
        });
        if (dmRegistry.pkgOf(id) !== pkg) return;
        if (!r.ok) {
            dmNone.add(id);
            dmLog(`dm ${id}: nav ${r.errs[0]}, scripted`);
            return;
        }
        registerBake(`dm:${id}`, r.nav);
        const k = dmNavs.indexOf(id);
        if (k >= 0) dmNavs.splice(k, 1);
        dmNavs.push(id);
        while (dmNavs.length > DM_NAVS) unregisterBake(`dm:${dmNavs.shift()}`);
    }

    function load() {
        if (loading) return loading;
        const t0 = clock();
        const get = async (key) => {
            if (hasData(key)) return;
            const data = await fetchJSON(key);
            if (data != null) registerData(key, data);
        };
        loading = (async () => {
            await Promise.all(REQUIRED_FILES.map(get));
            // Without weights the simulator uses its scripted bot, which needs no baked paths.
            if (hasData(WEIGHTS)) await Promise.allSettled(OPTIONAL_FILES.map(get));
            await loadAllMapDefs();
            return {
                files: REQUIRED_FILES.filter(hasData).length + OPTIONAL_FILES.filter(hasData).length,
                ms: Math.round(clock() - t0)
            };
        })();
        loading.catch(() => {
            loading = null;
        });
        return loading;
    }

    function oracle(req, slot) {
        return new Promise((resolve) => {
            const q = ++oracleQ;
            const timer = setTimeout(() => settle(q, null), ORACLE_TIMEOUT_MS);
            oracles.set(q, (r) => {
                clearTimeout(timer);
                resolve(r);
            });

            post(isSlot(slot) ? {
                type: 'oracle',
                q,
                req,
                slot
            } : {
                type: 'oracle',
                q,
                req
            });
        });
    }

    function settle(q, r) {
        const f = oracles.get(q);
        if (!f) return;
        oracles.delete(q);
        f(r && typeof r.id === 'string' ? r : null);
    }

    function end() {
        if (!bot) return;
        const b = bot;
        bot = null;

        post({
            type: 'stats',
            ...b.stats,
            shadow: !!(b.sim && b.sim.shadowing)
        });
        b.destroy();
        recEnd();
    }

    function recEnd() {
        const r = recNow;
        recNow = null;
        if (r) r.close();
    }


    function recFor(opts, shadow) {
        if (!makeRecorder || shadow || !opts || opts.rec !== 1) return undefined;
        let r = null;
        try {
            r = makeRecorder({
                done: (gz, why) => {
                    if (gz) post({
                        type: 'rec',
                        gz
                    }, [gz.buffer]);
                    else post({
                        type: 'rec',
                        gz: null,
                        why: why || '?'
                    });
                },
            });
        } catch {
            r = null;
        }
        recNow = r || null;
        return r || undefined;
    }

    function begin(raw, shadow, opts = null) {
        end();
        recEnd();
        const T = tierOf(opts && opts.tier);
        const recorder = recFor(opts, shadow);
        let intro = null;
        try {
            const f = JSON.parse(raw);


            const n = f && f.intro | 0;
            if (n > 0) intro = {
                match: n
            };


            if (f && (f.ew === 1 || f.np === 1)) intro = {
                match: n > 0 ? n : 0,
                win: f.ew === 1 ? 1 : 0,
                pistol: f.np === 1 ? 1 : 0
            };

            if (f && (f.rx === -1 || f.rx === -2)) intro = { ...(intro || {
                    match: 0,
                    win: 0,
                    pistol: 0
                }),
                rx: f.rx
            };

            const pool = f && f.dm && Array.isArray(f.dm.p) ? f.dm.p : [];
            for (const id of dmRegistry.heldIds())
                if (!pool.includes(id)) dmDrop(id);
        } catch {}
        const me = createBot({
            send: (d) => {
                if (bot === me) post({
                    type: 'out',
                    d
                });
            },
            onFatal: () => {
                if (bot === me) {
                    bot = null;
                    post({
                        type: 'stats',
                        ...me.stats
                    });
                    post({
                        type: 'fatal'
                    });
                    recEnd();
                }
            },
            onDrop: (n) => {
                if (bot === me && !(me.sim && me.sim.shadowing)) post({
                    type: 'drop',
                    drops: n
                });
            },
            log: debug ? (...a) => post({
                type: 'log',
                line: a.join(' ')
            }) : () => {},
            intro,
            pickOracle: oracle,
            shadow: !!shadow,



            snapHz: T ? Math.min(snapHzOf(opts && opts.snapHz), T.stepHz) : snapHzOf(opts && opts.snapHz),

            stepHz: T ? T.stepHz : 60,
            tier: bodyTier(T),

            recorder,
        });
        bot = me;
        me.onFrame(raw);
    }






    const seats = new Map();
    const seatTicks = new Set();
    let seatTimer = null;
    const seatTicker = {
        add(fn) {
            seatTicks.add(fn);
            if (!seatTimer) seatTimer = setInterval(() => {
                for (const f of seatTicks) {
                    try {
                        f();
                    } catch {}
                }
            }, 1000 / 60);
        },
        remove(fn) {
            seatTicks.delete(fn);
            if (!seatTicks.size && seatTimer) {
                clearInterval(seatTimer);
                seatTimer = null;
            }
        },
    };

    function seatBot(slot, m, extra = null) {
        const T = tierOf(m.tier);
        let me = null;
        me = createBot({
            slot,
            send: (d) => {
                if (seats.get(slot) === me) seatOut(slot, d);
            },
            onDrop: (n) => {
                if (seats.get(slot) === me) post({
                    type: 'drop',
                    drops: n,
                    slot
                });
            },
            onFatal: () => {
                if (seats.get(slot) !== me) return;
                seats.delete(slot);
                post({
                    type: 'stats',
                    ...me.stats,
                    shadow: false,
                    slot
                });
                post({
                    type: 'fatal',
                    slot
                });
            },
            log: m.debug ? (...a) => post({
                type: 'log',
                line: `[${slot}] ${a.join(' ')}`
            }) : () => {},
            pickOracle: (req) => oracle(req, slot),
            snapHz: T ? Math.min(roomSnapHzOf(m.snapHz), T.stepHz) : roomSnapHzOf(m.snapHz),
            stepHz: T ? T.stepHz : 60,
            tier: bodyTier(T),
            ticker: seatTicker,
            ...(extra || {}),
        });
        return me;
    }



    function seatOut(slot, d) {
        post({
            type: 'out',
            d,
            slot
        });
        if (seats.size < 2) return;
        const masterOnly = slot !== 0 && !!d && d.k === 'sync';
        let raw = null;
        for (const [s, b] of seats) {
            if (s === slot || (masterOnly && s !== 0)) continue;
            b.onFrame(raw || (raw = JSON.stringify({
                t: 'relay',
                s: slot,
                d
            })));
        }
    }

    function seatEnd(slot) {
        const b = seats.get(slot);
        if (!b) return;
        seats.delete(slot);
        post({
            type: 'stats',
            ...b.stats,
            shadow: !!(b.sim && b.sim.shadowing),
            slot
        });
        b.destroy();
    }


    function seatPool(raw) {
        try {
            const f = JSON.parse(raw);
            const pool = f && f.dm && Array.isArray(f.dm.p) ? f.dm.p : [];
            for (const id of dmRegistry.heldIds())
                if (!pool.includes(id)) dmDrop(id);
        } catch {}
    }

    function seatBegin(m) {
        if (typeof m.raw !== 'string') return;
        seatEnd(m.slot);
        if (!seats.size) seatPool(m.raw);
        const me = seatBot(m.slot, m);
        seats.set(m.slot, me);
        me.onFrame(m.raw);
    }







    function seatAdopt(m) {
        const log = Array.isArray(m.log) ? m.log : [];
        const snaps = Array.isArray(m.snaps) ? m.snaps : [];
        for (const slot of m.slots) {
            seatEnd(slot);
            const me = seatBot(slot, m, {
                shadow: true,
                seat: true
            });

            seats.set(slot, me);
            let ok = false;
            try {
                for (const raw of log)
                    if (typeof raw === 'string') me.onFrame(raw);
                for (const s of snaps) {
                    const f = snapFrame(s);
                    if (f) me.onFrame(f);
                }
                ok = me.takeOver() && me.running;
            } catch {
                ok = false;
            }
            if (!ok && seats.get(slot) === me) {
                seats.delete(slot);
                try {
                    me.destroy();
                } catch {}
            }
            post({
                type: 'took',
                ok,
                slot
            });
        }
    }

    return {
        onMessage(m) {
            if (!m || typeof m.type !== 'string') return;
            switch (m.type) {
                case 'warm':
                    load().then((r) => post({
                        type: 'ready',
                        ...r
                    }), (e) => post({
                        type: 'fail',
                        why: String((e && e.message) || e)
                    }));
                    return;
                case 'bench':
                    load().then(() => post({
                        type: 'bench',
                        ...bench()
                    }), (e) => post({
                        type: 'fail',
                        why: String((e && e.message) || e)
                    }));
                    return;
                case 'begin':
                    if (isSlot(m.slot)) {
                        seatBegin(m);
                        return;
                    }
                    debug = !!m.debug;
                    begin(m.raw, m.shadow, m);
                    return;
                case 'frame':
                    if (Array.isArray(m.to)) {
                        for (const s of m.to) {
                            const b = seats.get(s);
                            if (b) b.onFrame(m.raw);
                        }
                        return;
                    }
                    if (bot) bot.onFrame(m.raw);
                    return;
                case 'adopt':
                    if (Array.isArray(m.slots)) seatAdopt({ ...m,
                        slots: m.slots.filter(isSlot)
                    });
                    return;
                case 'mirror':
                    if (bot) bot.mirror(m.d);
                    return;
                case 'takeover':
                    post({
                        type: 'took',
                        ok: !!(bot && bot.takeOver())
                    });
                    return;
                case 'oracle':
                    settle(m.q, m.r);
                    return;
                case 'end':
                    if (isSlot(m.slot)) {
                        seatEnd(m.slot);
                        return;
                    }
                    if (m.room) {
                        for (const s of [...seats.keys()]) seatEnd(s);
                        return;
                    }
                    end();
                    return;
                case 'dmdef':
                    dmDef(m);
                    return;
                case 'dmnav':
                    dmNav(m).catch(() => {});
                    return;
                default:
            }
        },

        get bot() {
            return bot;
        },

        get seats() {
            return seats;
        },
    };
}


async function gunzipStream(bytes, max) {
    const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
    const parts = [];
    let n = 0;
    for (;;) {
        const {
            done,
            value
        } = await reader.read();
        if (done) break;
        n += value.length;
        if (n > max) {
            try {
                await reader.cancel();
            } catch (e) {}
            throw new Error('too big');
        }
        parts.push(value);
    }
    const out = new Uint8Array(n);
    let o = 0;
    for (const p of parts) {
        out.set(p, o);
        o += p.length;
    }
    return out;
}







export function bench({
    warm = 90,
    steps = 240
} = {}) {
    const t0 = clock();
    const mapIndex = Math.max(0, ALL_MAPS.findIndex((m) => m.name === 'GRASSY'));
    const sp = getSpawns(ALL_MAPS[mapIndex], 2);
    const sim = createBotSim({
        seed: 0x5eed,
        send: () => {},
        log: () => {},
        slot: 1,
        recordDir: null
    });
    const flow = (n, state) => sim.enqueue({
        k: 'flow',
        n,
        state,
        mapIndex,
        points: [0, 0],
        half: [0, 0],
        round: 1,
        winner: -1,
        lastKillWinner: -1,
        pending: null,
        reload: state === 'spawning',
    }, 0);
    const dt = 1 / 60;
    let seq = 0;
    const feed = (f) => {
        const x = sp[0].x + (sp[1].x - sp[0].x) * 0.35 + Math.sin(f / 40) * 160;
        sim.enqueue({
            k: 'state',
            seq: ++seq,
            x,
            y: sp[0].y,
            vx: Math.cos(f / 40) * 240,
            vy: 0,
            aimX: 1,
            aimY: 0,
            facing: 1,
            crouching: false,
            sliding: false,
            slideDir: 1,
            grounded: true,
            sinceGrounded: 0,
            hp: 100,
        }, 0);
    };
    const times = [];
    try {
        flow(1, 'spawning');
        for (let f = 0; f < 6; f++) sim.step(dt);
        flow(2, 'fighting');
        for (let f = 0; f < warm + steps; f++) {
            if (f % 3 === 0) feed(f);
            const a = clock();
            sim.step(dt);
            if (f >= warm) times.push(clock() - a);
        }
    } finally {
        try {
            sim.destroy();
        } catch {}
    }
    times.sort((a, b) => a - b);
    const mean = times.reduce((a, b) => a + b, 0) / Math.max(1, times.length);
    const r = (v) => Math.round(v * 1000) / 1000;
    return {
        mean: r(mean),
        p95: r(times[Math.floor(times.length * 0.95)] || 0),
        max: r(times[times.length - 1] || 0),
        steps: times.length,
        ms: Math.round(clock() - t0),
    };
}

/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























import {
    saveGet,
    saveSet,
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    track,
    analyticsOn
} from '../analytics.js';
import * as dmRegistry from './dailymap/registry.js';
import {
    dailyMaps
} from './dailymap/load.js';
import {
    createShim
} from '../edgelag.js';
import {
    tierOfScore,
    tierLiveOk,
    stepDown,
    botCapacity,
    TIER_SHIM_HZ,
    TIERS,
    TIER_FULL_MAX_MS
} from '../edge-bot.js';
import {
    createBotHost
} from '../edge-bot-host.js';
import {
    createRecSender,
    REC_DAY_KEY
} from '../edge-bot-recsend.js';
import {
    edgeApi
} from '../edge.js';
import {
    deviceClass
} from './device.js';


export const LOCAL_BOT_VERSION = 2;
const SCORE_KEY = 'br_localbot';
const SCORE_TTL_MS = 14 * 24 * 3600 * 1000;
const WARM_DELAY_MS = 4000;



export const SCORE_MAX_MEAN_MS = 2.5;
export const SCORE_MAX_P95_MS = 8;







export const REALTIME_MAX_MEAN_MS = 4;

const LIVE_MAX_DROPS = 3;
const LIVE_MAX_MEAN_MS = 5;


export function readScore(now = Date.now()) {
    let s = null;
    try {
        s = saveGetJson(SCORE_KEY, null);
    } catch (e) {
        s = null;
    }
    if (!s || s.v !== LOCAL_BOT_VERSION || !(now - (s.at || 0) < SCORE_TTL_MS)) return null;
    return s;
}

function writeScore(s) {
    try {
        saveSetJson(SCORE_KEY, { ...s,
            v: LOCAL_BOT_VERSION
        });
    } catch (e) {}
}

export function scoreOk(b) {
    return !!b && b.mean > 0 && b.mean <= SCORE_MAX_MEAN_MS && b.p95 <= SCORE_MAX_P95_MS;
}

export function realtimeOk(s) {

    return !!s && (!!s.forced || (!s.slow && s.mean > 0 && s.mean <= REALTIME_MAX_MEAN_MS));
}

export function liveOk(st) {
    if (!st || !(st.steps > 600)) return true;
    return st.drops <= LIVE_MAX_DROPS && st.workMs / st.steps <= LIVE_MAX_MEAN_MS;
}

function urlFlag(name) {
    try {
        if (typeof location === 'undefined' || !location.search) return null;
        return new URLSearchParams(location.search).get(name);
    } catch (e) {
        return null;
    }
}





export function onCrazyGames() {
    try {
        const host = (typeof location !== 'undefined' && location.hostname) || '';
        if (/(^|\.)crazygames\.[a-z.]+$/i.test(host)) return true;
        const sdk = typeof window !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK;
        return !!(sdk && sdk.environment === 'crazygames');
    } catch (e) {
        return false;
    }
}












export function createLocalBotHook(net, {
    deliver,
    makeWorker = null,
    now = () => Date.now(),
    clock = null,
    log = null,
    autoWarm = !makeWorker,
    warmDelayMs = WARM_DELAY_MS,
    dailyMaps: dmStoreOf = dailyMaps,
    rec: recOpts = null,
    render = null
} = {}) {
    const flag = urlFlag('lb');
    const debug = urlFlag('lbdebug') === '1';

    const tierFlag = TIERS.includes(urlFlag('lbtier')) ? urlFlag('lbtier') : null;
    const say = log || (debug ? (...a) => console.log('[localbot]', ...a) : () => {});
    const clk = clock || (() => (typeof performance !== 'undefined' ? performance.now() : Date.now()));
    const canWorker = typeof Worker !== 'undefined' || !!makeWorker;


    let edge = null;
    let edgeNext;
    const shim = createShim();
    const hook = {

        state: flag === '0' || !canWorker ? 'off' : 'idle',
        score: flag === '1' ? {
            ok: true,
            forced: true
        } : flag === '2' ? {
            ok: false,
            forced: true
        } : readScore(now()),
        active: false,
        floorDrops: 0,
        debug,
        lastStats: null,

        get edgeOn() {
            return !!edge;
        },



        get crisp() {
            return hook.active && !shim.view;
        },


        get shimRtt() {
            return hook.active ? shim.rtt : 0;
        },

        get tier() {
            return edgeTier();
        },


        get pingRtt() {
            return edge ? (shim.view ? shim.rtt : shim.areaRtt) : 0;
        },
        matchTier: null,

        get hosting() {
            return rooms.size;
        },
        hasSeat(slot) {
            return rooms.has(slot);
        },

        get recState() {
            return recs.state;
        },
    };
    let worker = null;






    const dmSent = new Set();



    const WATCH_MS = 100,
        LATE_MS = 60,
        LATE_SHARE = 0.1;
    let watch = null;

    function startWatch() {
        stopWatch();
        hook.floorDrops = 0;
        const w = {
            t: clk(),
            n: 0,
            late: 0,
            worst: 0,
            id: 0
        };
        w.id = setInterval(() => {
            const t = clk(),
                over = t - w.t - WATCH_MS;
            w.t = t;
            w.n++;
            if (over > LATE_MS) w.late++;
            if (over > w.worst) w.worst = over;
        }, WATCH_MS);
        watch = w;
    }

    function stopWatch() {
        if (!watch) return null;
        clearInterval(watch.id);
        const w = watch;
        watch = null;
        return w;
    }
    const bootAt = clk();
    let warmQueued = false;



    const rooms = createBotHost({
        post: (m) => {
            if (!worker) return false;
            try {
                worker.postMessage(m);
                return true;
            } catch (e) {
                return false;
            }
        },

        deliverBot: (m) => shim.down(() => {
            if (rooms.has(m.s)) deliver(m);
        }),
        deliver: (m) => deliver(m),
        toRoom: (o) => toSocket(o),
        slot: () => (Number.isInteger(net.slot) ? net.slot : -1),
        up: (fn) => shim.up(fn),
        log: say,
    });



    const recs = createRecSender({
        now,
        desktop: () => deviceClass() === 'desktop',
        saveData: () => typeof navigator !== 'undefined' && !!navigator.connection && !!navigator.connection.saveData,
        analytics: () => analyticsOn(),
        readDay: () => saveGet(REC_DAY_KEY) || '',
        writeDay: (d) => saveSet(REC_DAY_KEY, d),
        base: () => edgeApi(),

        idle: () => !net.playing || hook.active,
        log: say,
        ...(recOpts || {}),
    });

    function spawn() {
        dmSent.clear();
        try {
            worker = makeWorker ? makeWorker() :
                new Worker(new URL('../../server/bot/worker.js',
                    import.meta.url), {
                    type: 'module'
                });
        } catch (e) {
            say('no worker', e && e.message);
            hook.state = 'failed';
            return false;
        }
        worker.onmessage = (e) => onWorker(e.data);
        worker.onerror = (e) => {
            say('worker error', e && e.message, e && e.filename, e && e.lineno,
                e && e.error && e.error.stack);
            if (e && e.preventDefault) e.preventDefault();
            fail();
        };
        return true;
    }


    function toSocket(obj) {
        const ws = net.ws;
        if (!ws || ws.readyState !== 1) return false;
        try {
            ws.send(JSON.stringify(obj));
            return true;
        } catch (e) {
            return false;
        }
    }


    function feedDaily(msg) {
        const p = msg && msg.dm && Array.isArray(msg.dm.p) ? msg.dm.p : [];
        for (const id of dmSent)
            if (!p.includes(id)) dmSent.delete(id);
        for (const id of p) {
            if (typeof id !== 'string' || dmSent.has(id)) continue;
            const pkg = dmRegistry.pkgOf(id);
            if (!pkg) continue;
            let text;
            try {
                text = JSON.stringify(pkg);
            } catch (e) {
                continue;
            }
            try {
                worker.postMessage({
                    type: 'dmdef',
                    id,
                    pkg: text
                });
            } catch (e) {
                return;
            }
            dmSent.add(id);
        }
    }


    function sendNav(id) {
        const w = worker;
        const answer = (gz) => {
            if (!w || w !== worker) return;
            try {
                if (gz instanceof Uint8Array && gz.length) {
                    const copy = new Uint8Array(gz);
                    w.postMessage({
                        type: 'dmnav',
                        id,
                        gz: copy
                    }, [copy.buffer]);
                } else w.postMessage({
                    type: 'dmnav',
                    id,
                    gz: null
                });
            } catch (e) {}
        };
        let store = null;
        try {
            store = dmStoreOf();
        } catch (e) {
            store = null;
        }
        if (typeof id !== 'string' || !store || typeof store.navGz !== 'function') {
            answer(null);
            return;
        }
        Promise.resolve().then(() => store.navGz(id)).then(answer, () => answer(null));
    }

    function fail() {
        const wasActive = hook.active;
        stopWatch();
        hook.state = 'failed';
        hook.active = false;
        shim.clear();
        try {
            if (worker) worker.terminate();
        } catch (e) {}
        worker = null;
        if (rooms.size) rooms.lostAll('worker');
        recs.workerGone();



        if (wasActive) setTimeout(() => deliver({
            t: 'peer-left'
        }), 0);
    }

    function onWorker(m) {
        if (!m || typeof m.type !== 'string') return;
        switch (m.type) {
            case 'ready':
                say(`data ready: ${m.files} files in ${m.ms} ms`);
                if (hook.score) {
                    hook.state = 'ready';
                    return;
                }
                worker.postMessage({
                    type: 'bench'
                });
                return;
            case 'bench':
                {
                    const ok = scoreOk(m);
                    hook.score = {
                        ok,
                        mean: m.mean,
                        p95: m.p95,
                        at: now()
                    };
                    writeScore(hook.score);
                    say(`bench mean ${m.mean} ms p95 ${m.p95} ms → ${ok ? 'fast' : realtimeOk(hook.score) ? 'slow' : 'too slow for real time'}`);
                    hook.state = 'ready';
                    return;
                }
            case 'fail':
                say('data failed:', m.why);
                fail();
                return;
            case 'out':
                if (Number.isInteger(m.slot)) {
                    rooms.fromBot(m.slot, m.d);
                    return;
                }

                if (hook.active && m.d) {
                    const d = m.d;
                    shim.down(() => {
                        if (hook.active) deliver({
                            t: 'relay',
                            d
                        });
                    });
                }
                return;
            case 'took':
                if (Number.isInteger(m.slot)) rooms.took(m.slot, !!m.ok);
                return;
            case 'dmneed':
                sendNav(m.id);
                return;
            case 'rec':

                recs.bytes(m.gz instanceof Uint8Array ? m.gz : null, m.why);
                return;
            case 'oracle':
                {



                    const reply = (r) => {
                        try {
                            if (worker) worker.postMessage({
                                type: 'oracle',
                                q: m.q,
                                r: r || null
                            });
                        } catch (e) {}
                    };
                    if (typeof net.aiPick === 'function') {

                        try {
                            net.aiPick({ ...m.req,
                                bot: true,
                                ...(Number.isInteger(m.slot) ? {
                                    as: m.slot
                                } : {})
                            }, reply);
                        } catch (e) {
                            reply(null);
                        }
                    } else reply(null);
                    return;
                }
            case 'drop':
                {



                    if (hook.pageWatch === false) return;
                    let gave = false;
                    try {
                        const r = render && render();
                        gave = !!(r && r.shed && r.shed('bot'));
                    } catch (e) {}
                    if (!gave) hook.floorDrops++;
                    return;
                }
            case 'stats':
                {
                    hook.lastStats = m;
                    const w = stopWatch();
                    if (!hook.score || hook.score.forced) return;
                    const late = w && w.n > 0 ? w.late / w.n : 0;

                    try {
                        const props = {
                            steps: m.steps | 0,
                            drops: m.drops | 0,
                            mean: m.steps ? +(m.workMs / m.steps).toFixed(2) : 0,
                            max: +(+m.maxMs || 0).toFixed(1),
                            late: +late.toFixed(3),
                            worst: w ? Math.round(w.worst) : 0,
                            bench: hook.score.mean,
                            fast: hook.score.ok ? 1 : 0,
                        };
                        if (edge) props.tier = hook.matchTier || 'full';
                        if (Number.isInteger(m.slot)) props.room = 1;
                        props.fd = hook.floorDrops | 0;
                        track('lb_stats', props);
                    } catch (e) {}



                    const judged = hook.pageWatch !== false;
                    const pageSlow = judged && !!w && w.n >= 300 && late > LATE_SHARE;


                    let rr = null;
                    try {
                        rr = render && render();
                    } catch (e) {
                        rr = null;
                    }
                    const auto = !!(rr && rr.shed && rr.mode === 'auto');
                    const atFloor = !auto || rr.rung >= rr.rungs - 1;
                    const mj = auto ? { ...m,
                        drops: hook.floorDrops | 0
                    } : m;
                    if (edge) {


                        const t = hook.matchTier || 'full';
                        if (judged && t !== 'min' && atFloor && (!tierLiveOk(mj, t) || pageSlow)) {
                            hook.score = { ...hook.score,
                                etier: stepDown(t),
                                live: {
                                    steps: m.steps,
                                    drops: m.drops,
                                    mean: +(m.workMs / m.steps).toFixed(3),
                                    late: +late.toFixed(3)
                                },
                                at: now()
                            };
                            writeScore(hook.score);
                            say(`fell behind in play at ${t} → ${hook.score.etier} from now on`, JSON.stringify(m), `late ${late.toFixed(2)}`);
                        }
                        return;
                    }
                    if (judged && atFloor && (!liveOk(mj) || pageSlow)) {


                        hook.score = { ...hook.score,
                            ok: false,
                            slow: true,
                            live: {
                                steps: m.steps,
                                drops: m.drops,
                                mean: +(m.workMs / m.steps).toFixed(3),
                                late: +late.toFixed(3)
                            },
                            at: now()
                        };
                        writeScore(hook.score);
                        say('fell behind in play → slow from now on', JSON.stringify(m), `late ${late.toFixed(2)}`);
                    }
                    return;
                }
            case 'fatal':
                if (Number.isInteger(m.slot)) {
                    say(`room bot ${m.slot} fatal`);
                    rooms.lost(m.slot, 'fatal');
                    return;
                }
                say('bot fatal');
                if (hook.active) {
                    hook.active = false;
                    shim.clear();
                    deliver({
                        t: 'peer-left'
                    });
                }
                return;
            case 'log':
                say(m.line);
                return;
            default:
        }
    }





    hook.warm = function warm(opts) {
        if (hook.state !== 'idle') return;


        if (!(opts && opts.force) && hook.score && !realtimeOk(hook.score)) return;
        if (!spawn()) return;
        hook.state = 'warming';
        worker.postMessage({
            type: 'warm'
        });
    };




    hook.capable = () => hook.state === 'ready' && !!worker && !!hook.score && (!!edge || realtimeOk(hook.score));

    hook.wantsLocal = () => hook.capable() && (!!edge || !!hook.score.ok);

    hook.loaded = () => hook.state === 'ready' && !!worker;

    hook.hopeless = () => hook.state === 'off' || hook.state === 'failed';

    function end() {
        if (hook.active) {
            hook.active = false;
            shim.clear();
            recs.ended();
            try {
                worker.postMessage({
                    type: 'end'
                });
            } catch (e) {}
        }
        if (rooms.size || rooms.planned) {
            rooms.forget();
            shim.clear();
        }
        if (edgeNext !== undefined) applyEdge();
    }


    hook.out = function out(obj) {
        if (!obj) return false;
        switch (obj.t) {
            case 'relay':
                if (hook.active) {
                    if (shim.sense) {

                        const raw = JSON.stringify({
                            t: 'relay',
                            d: obj.d
                        });
                        shim.up(() => {
                            if (!hook.active || !worker) return;
                            try {
                                worker.postMessage({
                                    type: 'frame',
                                    raw
                                });
                            } catch (e) {
                                fail();
                            }
                        });
                        return true;
                    }
                    try {
                        worker.postMessage({
                            type: 'frame',
                            raw: JSON.stringify({
                                t: 'relay',
                                d: obj.d
                            })
                        });
                    } catch (e) {
                        fail();
                    }
                    return true;
                }


                if (rooms.size) return rooms.out(obj.d);
                return false;
            case 'cancel':
            case 'leave':
            case 'afk-out':
                end();
                return false;
            case 'relobby':

                if (rooms.size || rooms.planned) end();
                return false;
            default:
                return false;
        }
    };



    hook.in = function inbound(msg, raw) {
        if (!msg) return;
        switch (msg.t) {
            case 'relay':
                if (rooms.size) rooms.inbound(msg, raw);
                return;
            case 'bh':


                if (edge) {
                    const canRun = !!worker && hook.state === 'ready';
                    const added = rooms.bh(msg, {
                        canRun,
                        opts: roomOpts()
                    });
                    if (added && added.length && !watch) {
                        hook.matchTier = edgeTier();
                        startWatch();
                    }
                }
                return;
            case 'left':
                if (rooms.size) rooms.inbound(msg, raw);
                return;
            case 'typing':
                if (rooms.size && rooms.inbound(msg, raw)) return;

                if (hook.active && worker) {
                    try {
                        worker.postMessage({
                            type: 'frame',
                            raw: JSON.stringify({
                                t: 'typing',
                                ms: Number(msg.ms) || 0
                            })
                        });
                    } catch (e) {}
                }
                return;
            case 'start':
                {
                    const plan = edge ? rooms.take() : null;
                    end();
                    if (plan) {
                        beginRoom(msg, raw, plan);
                        return;
                    }
                    const ready = !!worker && hook.state === 'ready';
                    if (msg.lb === 1 && ready) {
                        hook.active = true;
                        startWatch();
                        feedDaily(msg);
                        worker.postMessage(edgeBegin({
                            type: 'begin',
                            raw: typeof raw === 'string' ? raw : JSON.stringify(msg),
                            debug
                        }, msg));
                        say('hosting the bot here', msg.intro ? `(intro ${msg.intro})` : '');
                    } else if (msg.lb === 1) {

                        hook.active = true;
                        fail();
                    }
                    return;
                }
            case 'peer-left':
                end();
                return;
            case 'welcome':
                if (msg.lb === 1) queueWarm();
                return;
            default:
        }
    };

    hook.closed = function closed() {
        end();
    };











    hook.setEdge = function setEdge(cfg) {
        edgeNext = cfg && typeof cfg === 'object' ? { ...cfg
        } : null;
        if (!hook.active && !rooms.size) applyEdge();
    };

    function applyEdge() {
        edge = edgeNext === undefined ? edge : edgeNext;
        edgeNext = undefined;
        shim.set(edge);
    }

    hook.setAreaRtt = (ms) => shim.setAreaRtt(ms);




    function edgeBegin(m, start) {
        if (!edge) return m;
        const t = edgeTier();
        hook.matchTier = t;
        if (t !== 'full') m.tier = t;
        if (shim.view) m.snapHz = TIER_SHIM_HZ[t];
        if (recs.want(edge.rec, start && start.seed)) m.rec = 1;
        return m;
    }


    hook.edgeTicket = (tk, seed) => recs.ticket(tk, seed);


    function edgeTier() {
        if (!edge || edge.tiers === 'off') return 'full';
        if (tierFlag) return tierFlag;
        return hook.score && !hook.score.forced ? tierOfScore(hook.score) : 'full';
    }








    hook.edgeBoot = function edgeBoot() {
        if (!edge || hook.state !== 'idle') return false;
        const go = () => hook.warm({
            force: true
        });
        const idle = () => (typeof requestIdleCallback === 'function' ? requestIdleCallback(go, {
            timeout: 3000
        }) : setTimeout(go, 0));
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(idle);
        else idle();
        return true;
    };


    hook.capacity = function capacity() {
        if (!edge || !hook.loaded() || !hook.score) return 0;
        if (hook.score.forced) return hook.score.ok ? 1 : 0;
        return botCapacity(edgeTier(), hook.score.mean);
    };








    hook.botTierFields = function botTierFields() {
        if (!edge) return {};
        if (hook.hopeless()) return {
            bt: 'min'
        };
        if (!hook.score) return {};

        if (hook.score.forced) return {
            bt: tierFlag || (hook.score.ok ? 'full' : 'min')
        };
        const t = edgeTier();
        if (t !== 'full') return {
            bt: t
        };
        const n = Math.max(1, botCapacity('full', hook.score.mean));
        return {
            bt: 'full',
            bm: Math.floor((TIER_FULL_MAX_MS / n) * 100) / 100
        };
    };


    function roomOpts() {
        const t = edgeTier();
        const o = {
            snapHz: TIER_SHIM_HZ[t],
            debug
        };
        if (t !== 'full') o.tier = t;
        return o;
    }

    function beginRoom(msg, raw, plan) {
        const canRun = !!worker && hook.state === 'ready';
        const text = typeof raw === 'string' ? raw : JSON.stringify(msg);
        const opts = roomOpts();
        if (canRun && plan.slots.length) feedDaily(msg);
        const slots = rooms.begin(plan, canRun, (slot) => ({
            type: 'begin',
            raw: text,
            slot,
            ...opts
        }));
        if (!slots.length) return;
        hook.matchTier = edgeTier();
        startWatch();
        say(`hosting room bots ${slots.join(',')}${rooms.local ? ' (the only human: every frame stays here)' : ''}`);
    }




    function queueWarm() {
        if (warmQueued || hook.state !== 'idle' || !autoWarm) return;
        warmQueued = true;
        setTimeout(() => {
            if (typeof requestIdleCallback === 'function') requestIdleCallback(() => hook.warm(), {
                timeout: 5000
            });
            else hook.warm();
        }, Math.max(0, warmDelayMs - (clk() - bootAt)));
    }
    return hook;
}

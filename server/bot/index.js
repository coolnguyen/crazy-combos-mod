/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */










import {
    createBotSim
} from './sim.js';
import {
    asU8,
    decodeSnap
} from '../../src/wire.js';

const TICK_MS = 1000 / 60;
const MAX_CATCHUP_STEPS = 5;
const clock = typeof performance !== 'undefined' && performance.now ? () => performance.now() : () => Date.now();



























export function createBot({
    send,
    onFatal = () => {},
    log = () => {},
    slot = 1,
    test = null,
    intro = null,
    pickOracle = null,
    shadow = false,
    snapHz = 20,
    seat = false,
    ticker = null,
    stepHz = 60,
    tier = null,
    recorder = undefined,
    onDrop = null
}) {
    let sim = null;
    let interval = null;
    let destroyed = false;
    let lastMs = 0;
    let accMs = 0;
    const stats = {
        steps: 0,
        drops: 0,
        workMs: 0,
        maxMs: 0
    };

    const tickMs = stepHz === 30 ? 1000 / 30 : TICK_MS;

    function fatal(err) {
        if (destroyed) return;
        log(`fatal: ${(err && err.stack) || err}`);
        destroy();
        try {
            onFatal();
        } catch {}
    }

    function tick() {
        if (destroyed || !sim) return;
        const now = Date.now();
        accMs += now - lastMs;
        lastMs = now;
        let steps = 0;
        const t0 = clock();
        try {
            while (accMs >= tickMs && steps < MAX_CATCHUP_STEPS) {
                sim.step(tickMs / 1000);
                accMs -= tickMs;
                steps++;
            }
            if (steps >= MAX_CATCHUP_STEPS) {
                accMs = 0;
                stats.drops++;
                if (onDrop) {
                    try {
                        onDrop(stats.drops);
                    } catch {}
                }
            }
        } catch (err) {
            fatal(err);
            return;
        }
        if (steps) {
            const ms = clock() - t0;
            stats.steps += steps;
            stats.workMs += ms;
            if (ms / steps > stats.maxMs) stats.maxMs = ms / steps;
        }
    }

    function start(seed, meta = null, members = null, dm = null, wire = 1) {
        if (destroyed || sim) return;
        try {
            sim = createBotSim({
                seed: seed >>> 0,
                send,
                log,
                slot,
                meta,
                members,
                test,
                intro,
                pickOracle,
                shadow,
                snapHz,
                seat,
                dm,
                wire,
                tier,
                recorder
            });
        } catch (err) {
            fatal(err);
            return;
        }
        lastMs = Date.now();
        accMs = 0;
        if (ticker) {
            ticker.add(tick);
            interval = true;
        } else {
            interval = setInterval(tick, tickMs);
            if (interval.unref) interval.unref();
        }
        log(`sim started seed=${seed >>> 0}`);
    }

    function destroy() {
        if (destroyed) return;
        destroyed = true;
        if (interval) {
            if (ticker) ticker.remove(tick);
            else clearInterval(interval);
            interval = null;
        }
        if (sim) {
            try {
                sim.destroy();
            } catch {}
            sim = null;
        }
    }

    return {
        get running() {
            return !destroyed && !!sim;
        },
        get stats() {
            return { ...stats
            };
        },


        onFrame(raw) {
            if (destroyed) return;
            if (typeof raw !== 'string') {

                const f = decodeSnap(asU8(raw));
                if (f) {
                    if (!sim) return;
                    try {
                        sim.enqueue(f.d, f.slot);
                        if (f.riders)
                            for (const d of f.riders) sim.enqueue(d, f.slot);
                    } catch (err) {
                        fatal(err);
                    }
                    return;
                }
            }
            let msg;
            try {
                msg = JSON.parse(typeof raw === 'string' ? raw : raw.toString('utf8'));
            } catch {
                return;
            }
            if (!msg || typeof msg.t !== 'string') return;
            try {
                switch (msg.t) {
                    case 'start':


                        start(msg.seed >>> 0, msg.meta || null, msg.members || null, msg.dm || null, msg.w === 2 ? 2 : 1);
                        return;
                    case 'relay':


                        if (sim && msg.d && msg.d.k) {
                            sim.enqueue(msg.d, typeof msg.s === 'number' ? msg.s : undefined);
                        }
                        return;
                    case 'left':
                        if (sim && typeof msg.slot === 'number') sim.memberLeft(msg.slot);
                        return;
                    case 'typing':


                        if (sim) sim.typing(msg.ms);
                        return;
                    case 'peer-left':
                        log('peer left — tearing down');
                        destroy();
                        return;
                    default:
                        return;
                }
            } catch (err) {
                fatal(err);
            }
        },


        typing(ms) {
            if (destroyed || !sim) return;
            try {
                sim.typing(ms);
            } catch {}
        },


        mirror(d) {
            if (destroyed || !sim || !d || typeof d.k !== 'string') return;
            try {
                sim.enqueue(d, slot);
            } catch (err) {
                fatal(err);
            }
        },

        takeOver() {
            if (destroyed || !sim) return false;
            try {
                return sim.takeOver();
            } catch (err) {
                fatal(err);
                return false;
            }
        },

        destroy,

        get sim() {
            return sim;
        },
    };
}
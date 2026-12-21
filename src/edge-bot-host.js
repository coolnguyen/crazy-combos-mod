/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





























export function masterOnly(from, d) {
    return from !== 0 && !!d && typeof d === 'object' && d.k === 'sync';
}












export function beginOrder(slots) {
    return slots.filter((s) => s !== 0).concat(slots.includes(0) ? [0] : []);
}

const SLOT_MAX = 16;

function slotsOf(v) {
    if (!Array.isArray(v)) return [];
    const out = [];
    for (const s of v)
        if (Number.isInteger(s) && s >= 0 && s < SLOT_MAX && !out.includes(s)) out.push(s);
    return out;
}











export function createBotHost({
    post,
    deliverBot,
    deliver,
    toRoom,
    slot: mySlot,
    up = (fn) => fn(),
    later = (fn) => setTimeout(fn, 0),
    log = () => {}
}) {
    let plan = null;
    const seats = new Set();
    let local = false;


    function targets(from, d) {
        const mo = masterOnly(from, d);
        const out = [];
        for (const s of seats)
            if (s !== from && (!mo || s === 0)) out.push(s);
        return out;
    }

    function drop(slots, why) {
        if (!slots.length) return;
        log(`room bots ${slots.join(',')} can't play here (${why})`);
        if (local) {
            for (const k of slots) {
                later(() => deliver({
                    t: 'left',
                    slot: k
                }));
                const to = [...seats].filter((s) => s !== k);
                if (to.length) post({
                    type: 'frame',
                    raw: JSON.stringify({
                        t: 'left',
                        slot: k
                    }),
                    to
                });
            }
        }
        toRoom({
            t: 'bh',
            drop: slots,
            why
        });
    }

    const host = {

        get size() {
            return seats.size;
        },

        get local() {
            return local && seats.size > 0;
        },

        get planned() {
            return !!plan;
        },
        slots() {
            return [...seats];
        },
        has(s) {
            return seats.has(s);
        },


        bh(msg, {
            canRun,
            opts
        }) {
            if (!msg || typeof msg !== 'object') return;
            if (Array.isArray(msg.set)) {
                const me = mySlot();
                plan = {
                    slots: slotsOf(msg.set).filter((s) => s !== me),
                    local: msg.local === 1
                };
                return;
            }
            if (Array.isArray(msg.add)) return host.adopt(msg, canRun, opts);
            return undefined;
        },

        take() {
            const p = plan;
            plan = null;
            return p;
        },


        begin(p, canRun, begin) {
            if (!p) return [];
            local = p.local;
            if (!p.slots.length) return [];
            if (!canRun) {
                drop(p.slots, 'no bot');
                return [];
            }
            for (const s of beginOrder(p.slots)) {
                seats.add(s);
                if (!post(begin(s))) {
                    seats.delete(s);
                    drop([s], 'no bot');
                }
            }
            return [...seats];
        },

        adopt(msg, canRun, opts) {
            const me = mySlot();
            const add = slotsOf(msg.add).filter((s) => s !== me && !seats.has(s));
            if (!add.length) return [];
            if (!canRun || !Array.isArray(msg.log) || !msg.log.length) {
                drop(add, 'no bot');
                return [];
            }
            for (const s of add) seats.add(s);
            if (!post({
                    type: 'adopt',
                    slots: add,
                    log: msg.log,
                    snaps: Array.isArray(msg.snaps) ? msg.snaps : [],
                    ...opts
                })) {
                for (const s of add) seats.delete(s);
                drop(add, 'no bot');
                return [];
            }
            log(`room bots ${add.join(',')} move here (${msg.why || '?'}, ${msg.log.length} frames)`);
            return add;
        },

        took(slot, ok) {
            if (ok) {
                log(`room bot ${slot} took over here`);
                return;
            }
            host.lost(slot, 'replay');
        },


        out(d) {
            if (!seats.size || !d) return false;
            const me = mySlot();
            const to = targets(me, d);
            if (to.length) {
                const raw = JSON.stringify({
                    t: 'relay',
                    s: me,
                    d
                });
                up(() => {
                    const live = to.filter((s) => seats.has(s));
                    if (live.length) post({
                        type: 'frame',
                        raw,
                        to: live
                    });
                });
            }
            return local;
        },

        inbound(msg, raw) {
            if (!seats.size || !msg) return false;
            switch (msg.t) {
                case 'relay':
                    {
                        if (!msg.d || typeof msg.s !== 'number') return false;
                        const to = targets(msg.s, msg.d);
                        if (to.length) post({
                            type: 'frame',
                            raw: typeof raw === 'string' ? raw : JSON.stringify({
                                t: 'relay',
                                s: msg.s,
                                d: msg.d
                            }),
                            to
                        });
                        return false;
                    }
                case 'left':
                    {
                        const k = msg.slot;
                        if (!Number.isInteger(k)) return false;
                        if (seats.delete(k)) post({
                            type: 'end',
                            slot: k
                        });
                        if (seats.size) post({
                            type: 'frame',
                            raw: JSON.stringify({
                                t: 'left',
                                slot: k
                            }),
                            to: [...seats]
                        });
                        return false;
                    }
                case 'typing':

                    if (!seats.has(msg.s)) return false;
                    post({
                        type: 'frame',
                        raw: JSON.stringify({
                            t: 'typing',
                            ms: Number(msg.ms) || 0
                        }),
                        to: [msg.s]
                    });
                    return true;
                default:
                    return false;
            }
        },

        fromBot(k, d) {
            if (!seats.has(k) || !d || typeof d.k !== 'string') return;
            if (!masterOnly(k, d) || mySlot() === 0) deliverBot({
                t: 'relay',
                s: k,
                d
            });

            if (!local) toRoom({
                t: 'relay',
                as: k,
                d
            });
        },

        lost(k, why) {
            if (!seats.delete(k)) return;
            post({
                type: 'end',
                slot: k
            });
            drop([k], why);
        },

        lostAll(why) {
            const all = [...seats];
            seats.clear();
            drop(all, why);
        },

        end() {
            local = false;
            if (!seats.size) return;
            seats.clear();
            post({
                type: 'end',
                room: 1
            });
        },

        forget() {
            plan = null;
            host.end();
        },
    };
    return host;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











































import {
    TAG_POOL
} from './game/bottags.js';
import {
    cleanPlayerName,
    cleanAvatar
} from './game/names.js';
import {
    pickRung,
    seedForRung,
    rungIndexFromSeed
} from './game/botladder.js';
import {
    INTRO_MATCHES
} from './game/intro.js';
import {
    START_ELO
} from './game/progression.js';
import {
    menuLevel
} from './game/update.js';
import * as dmRegistry from './game/dailymap/registry.js';
import {
    startDm,
    freshCount
} from './game/dailymap/pool.js';
import {
    dailyMaps
} from './game/dailymap/load.js';
import {
    createOnline,
    LOBBY_PACE
} from './edge-pocket.js';

const PALETTE_SIZE = 8;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const POCKET_SEARCH_MS = 3000;

export const POCKET_SEARCH_JITTER_MS = 3500;








export const POCKET_G2_MIN_MS = 8000;
export const POCKET_G2_JITTER_MS = 1500;

export const POCKET_LOAD_MS = 25000;

export const POCKET_QAD_MAX_MS = 60000;
const POLL_MS = 150;
const NET_DELAY_MS = 20;

const BOT_REMATCH_PCT = 70;
const BOT_REMATCH_MARGIN = 2;








function pocketDm(room, storeOf) {


    if (room.intro > 0 || (room.ew && !room.sew) || room.np || room.ltm) return null;
    try {
        const store = storeOf();
        const daily = store ? store.dmView().daily : [];
        const at = new Map(daily.map((e) => [e.id, e.at]));
        const pool = daily.filter((e) => dmRegistry.has(e.id)).map((e) => e.id);
        return startDm({
            ver: 0,
            pool,
            removed: store ? store.dmOff() : [],
            fresh: freshCount(pool, (id) => at.get(id))
        });
    } catch (e) {
        return null;
    }
}
















export function createPocketSocket({
    hook = null,
    letters = '',
    rng = Math.random,
    now = () => Date.now(),
    level = menuLevel,
    log = null,
    searchMs = POCKET_SEARCH_MS,
    jitterMs = POCKET_SEARCH_JITTER_MS,
    loadMs = POCKET_LOAD_MS,
    rematchPct = BOT_REMATCH_PCT,
    dailyMaps: dmStoreOf = dailyMaps,
    online = null,
    pace = searchMs === POCKET_SEARCH_MS ? LOBBY_PACE : null,
    qadMaxMs = POCKET_QAD_MAX_MS,
    g2Ms = searchMs === POCKET_SEARCH_MS ? POCKET_G2_MIN_MS : 0,
} = {}) {
    const r = typeof rng === 'function' ? rng : Math.random;
    const say = (...a) => {
        if (typeof log === 'function') {
            try {
                log('[pocket]', ...a);
            } catch (e) {}
        }
    };
    const timers = new Set();
    let search = null;
    let room = null;
    const ol = online ? createOnline({
        pace,
        ...(typeof online === 'object' ? online : {}),
        io: {
            deliver,
            later,
            room: () => room
        },
        hook,
        rng: r,
        now,
        log: say,
    }) : null;

    const sock = {
        pocket: ol ? 2 : true,
        url: 'pocket:',
        CONNECTING: 0,
        OPEN: 1,
        CLOSING: 2,
        CLOSED: 3,
        readyState: 0,
        bufferedAmount: 0,
        onopen: null,
        onmessage: null,
        onclose: null,
        onerror: null,
        id: 'p' + Math.floor(r() * 0x7fffffff).toString(36),
        send,
        close,

        get searching() {
            return !!search;
        },
        get room() {
            return room;
        },
    };

    function later(fn, ms) {
        const t = setTimeout(() => {
            timers.delete(t);
            if (sock.readyState === 1) fn();
        }, ms);
        timers.add(t);
        return t;
    }

    function deliver(obj, ms = NET_DELAY_MS) {
        later(() => {
            if (typeof sock.onmessage === 'function') sock.onmessage({
                data: JSON.stringify(obj)
            });
        }, ms);
    }


    setTimeout(() => {
        if (sock.readyState !== 0) return;
        sock.readyState = 1;
        if (typeof sock.onopen === 'function') sock.onopen({});
    }, 0);

    function send(raw) {
        if (sock.readyState !== 1) return;
        if (typeof raw !== 'string') return;
        let msg;
        try {
            msg = JSON.parse(String(raw));
        } catch (e) {
            return;
        }
        if (!msg || typeof msg !== 'object' || typeof msg.t !== 'string') return;
        if (ol && onlineVerb(msg)) return;
        switch (msg.t) {
            case 'hello':
                deliver({
                    t: 'welcome',
                    id: sock.id,
                    lb: 1,
                    lbu: 1,
                    pocket: 1
                });
                return;
            case 'ping':
                deliver({
                    t: 'pong',
                    ts: msg.ts
                });
                return;
            case 'quick':
            case 'bot':
                if (search || room) {
                    deliver({
                        t: 'error',
                        code: 'bad',
                        msg: 'already in a room or queue'
                    });
                    return;
                }
                begin(msg, msg.t === 'bot');
                return;
            case 'cancel':
            case 'leave':
                if (ol && room) ol.left(room);
                drop();
                return;
            case 'qad':

                deliver(msg.on === 1 || msg.on === true ? {
                    t: 'qad',
                    on: 1,
                    ok: 0
                } : {
                    t: 'qad',
                    on: 0,
                    ok: 1
                });
                return;
            case 'rematch':
                rematch(msg);
                return;
            case 'aipick':
                deliver({
                    t: 'aipick',
                    q: typeof msg.q === 'number' ? msg.q : -1,
                    error: 'offline'
                });
                return;
            case 'lb':
            case 'lbtake':
            case 'relay':
            case 'rtc':
            case 'typing':
            case 'chat':
            case 'botsay':
                return;
            default:
                deliver({
                    t: 'error',
                    code: 'offline',
                    msg: 'no relay'
                });
        }
    }


    function onlineVerb(msg) {
        switch (msg.t) {
            case 'hello':
                deliver(ol.welcome(sock.id));
                return true;
            case 'ping':

                deliver({
                    t: 'pong',
                    ts: msg.ts
                }, Math.max(NET_DELAY_MS, ol.pingMs()));
                return true;
            case 'aipick':
                ol.aipick(msg);
                return true;
            case 'chat':
                ol.chat(msg);
                return true;
            case 'botsay':
                ol.botsay(msg);
                return true;
            case 'away':


                return true;
            case 'qad':
                qad(msg);
                return true;
            case 'afk-out':


                if (room) {
                    deliver({
                        t: 'kicked',
                        why: 'afk',
                        kind: msg.kind === 'away' ? 'away' : 'idle'
                    });
                    drop();
                }
                return true;
            default:
                return false;
        }
    }

    function close() {
        if (sock.readyState === 3) return;
        if (ol && room) ol.left(room);
        const was = sock.readyState;
        sock.readyState = 3;
        for (const t of timers) clearTimeout(t);
        timers.clear();
        search = null;
        room = null;
        if (was !== 3 && typeof sock.onclose === 'function') {
            const cb = sock.onclose;
            setTimeout(() => {
                try {
                    cb({
                        code: 1000
                    });
                } catch (e) {}
            }, 0);
        }
    }



    function begin(msg, vsAi) {
        const fm = msg.fm;
        const intro = !vsAi && Number.isInteger(fm) && fm >= 0 && fm < INTRO_MATCHES ? fm + 1 : 0;
        const elo = Number.isFinite(msg.elo) ? Math.max(100, Math.min(3000, Math.round(msg.elo))) : START_ELO;
        const form = typeof msg.form === 'string' ? msg.form.replace(/[^WL]/g, '').slice(-8) : '';
        let wait = vsAi ? 0 : searchMs + Math.floor(r() * (jitterMs + 1));
        const t = now();
        search = {
            vsAi,
            intro,
            r0: intro > 0 || (fm === undefined && elo === START_ELO && form === ''),
            ew: !vsAi && msg.ew === 1 ? 1 : 0,
            np: !vsAi && (msg.np === 1 || intro > 0) ? 1 : 0,
            elo,
            form,


            name: cleanPlayerName(msg.name),
            av: cleanAvatar(msg.av),
            colour: Number.isInteger(msg.colour) && msg.colour >= 0 && msg.colour < PALETTE_SIZE ? msg.colour : 0,
            due: t + wait,
            loadBy: t + loadMs,
            timer: 0,
        };
        if (ol) {


            ol.search(search, msg, t);
            const w = ol.wait(search, wait);
            if (w !== null) {
                wait = w;
                search.due = t + wait;
            }
        }


        if (!vsAi && msg.g2 === 1 && g2Ms > 0) {
            const floor = g2Ms + Math.floor(r() * (POCKET_G2_JITTER_MS + 1)) - (search.lobbyMs | 0);
            if (wait < floor) {
                wait = floor;
                search.due = t + wait;
            }
        }
        if (!vsAi) deliver({
            t: 'queued',
            eta: wait
        });


        if (hook && typeof hook.loaded === 'function' && !hook.loaded() && !hook.hopeless()) {
            try {
                hook.warm({
                    force: true
                });
            } catch (e) {}
        }
        say(`search${intro ? ` intro ${intro}` : ''}${search.ew ? ' ew' : ''} (${wait} ms)`);
        poll();
    }











    function qad(msg) {
        const s = search;
        if (msg.on === 1 || msg.on === true) {
            if (!s || s.vsAi || room) {
                deliver({
                    t: 'qad',
                    on: 1,
                    ok: 0
                });
                return;
            }
            if (!s.held) {
                const t = now();
                s.held = true;
                s.heldAt = t;
                s.left = Math.max(0, s.due - t);
                say(`hold (${s.left} ms left)`);
            }
            deliver({
                t: 'qad',
                on: 1,
                ok: 1
            });
            return;
        }
        if (s && s.held) release(s, 'done');
        deliver({
            t: 'qad',
            on: 0,
            ok: 1
        });
    }

    function release(s, why) {
        const t = now();
        const held = Math.max(0, t - s.heldAt);
        s.held = false;
        s.heldAt = 0;
        s.heldMs = (s.heldMs || 0) + held;
        s.due = t + s.left;
        s.loadBy += held;
        say(`release (${why}, held ${held} ms)`);
        if (why === 'timeout') deliver({
            t: 'qad',
            on: 0,
            why
        });
        deliver({
            t: 'queued',
            eta: s.left
        });
    }

    function poll() {
        const s = search;
        if (!s) return;
        s.timer = 0;
        if (s.held) {
            if (now() - s.heldAt < qadMaxMs) {
                s.timer = later(poll, POLL_MS);
                return;
            }
            release(s, 'timeout');
        }
        const t = now();
        const loaded = !!hook && typeof hook.loaded === 'function' && hook.loaded();
        const hopeless = !hook || typeof hook.hopeless !== 'function' || hook.hopeless();
        if (!loaded && (hopeless || t >= s.loadBy)) {
            search = null;
            say('local bot unavailable');
            deliver({
                t: 'error',
                code: 'bot_unavailable'
            });
            return;
        }
        if (loaded && t >= s.due) {
            seat(s);
            return;
        }
        s.timer = later(poll, POLL_MS);
    }

    function drop() {
        if (search && search.timer) {
            clearTimeout(search.timer);
            timers.delete(search.timer);
        }
        search = null;
        room = null;
    }



    function seat(s) {
        if (ol) {
            seatOnline(s);
            return;
        }
        search = null;


        let seed;
        if (s.vsAi) {
            seed = newSeed();
        } else {
            let index = s.r0 ? 0 : pickRung(s.elo, s.form, r).index;
            if (s.ew && index > 2) index = 2;
            seed = seedForRung(index, r) || newSeed();
        }
        const botColour = s.colour === 1 ? (s.colour + 1) % PALETTE_SIZE : 1;
        room = {
            code: s.vsAi ? 'BOT' : newCode(),
            vsAi: s.vsAi,
            seed,
            members: s.vsAi ? null : [
                s.av ? {
                    slot: 0,
                    name: s.name || botTag(''),
                    colour: s.colour,
                    team: 0,
                    av: s.av
                } :
                {
                    slot: 0,
                    name: s.name || botTag(''),
                    colour: s.colour,
                    team: 0
                },
                {
                    slot: 1,
                    name: botTag(s.name),
                    colour: botColour,
                    team: 0
                },
            ],
            intro: s.intro,
            ew: s.ew,
            ewN: s.ew ? 1 : 0,
            np: s.np,
            cv: null,
            botSays: undefined,
        };
        say(`room ${room.code} seed ${seed}${room.intro ? ` intro ${room.intro}` : ''}`);
        deliver({
            t: 'room',
            code: room.code,
            slot: 0
        });
        start();
    }








    function seatOnline(s) {
        search = null;
        let seed = s.vsAi ? newSeed() : s.seed || 0;
        if (!seed) {
            let index = s.r0 ? 0 : pickRung(s.elo, s.form, r).index;
            if (s.ew && index > 2) index = 2;
            seed = seedForRung(index, r) || newSeed();
        }
        let members = null;
        if (!s.vsAi) {
            const me = {
                slot: 0,
                name: s.name || botTag(''),
                colour: s.colour,
                team: 0
            };
            if (s.av) me.av = s.av;
            me.pid = s.pid;
            if (s.dg) me.dg = s.dg;
            const b = s.bot || {};
            let colour = b.colour >= 0 && b.colour < PALETTE_SIZE ? b.colour : 1;
            if (colour === s.colour) colour = (s.colour + 1) % PALETTE_SIZE;
            members = [me, {
                slot: 1,
                name: b.name || botTag(s.name),
                colour,
                team: 0,
                pid: b.pid || ol.newPid()
            }];
        } else {
            s.vsAiName = botTag(s.name);
        }
        room = {
            code: s.vsAi ? 'BOT' : newCode(),
            vsAi: s.vsAi,
            seed,
            members,
            intro: s.intro,
            ew: s.ew,
            ewN: s.ew ? 1 : 0,
            np: s.np,
            cv: null,
            botSays: undefined,

            ltm: s.ltm || '',
            meta: s.meta || null,


            rx: s.rx || 0,
            sew: s.sew || 0,
            mh: s.mh || '',
        };
        ol.seated(room, s, now());
        say(`room ${room.code} seed ${seed}${room.intro ? ` intro ${room.intro}` : ''}${s.bonly ? ' (the Lobby\'s)' : ''}`);
        deliver({
            t: 'room',
            code: room.code,
            slot: 0
        });
        start();
    }

    function start() {
        room.botSays = undefined;
        const f = {
            t: 'start',
            seed: room.seed
        };
        if (room.members) f.members = room.members.map((m) => ({ ...m
        }));
        if (room.meta) f.meta = { ...room.meta,
            mods: { ...(room.meta.mods || {})
            }
        };
        if (room.intro) f.intro = room.intro;
        if (room.ew) f.ew = 1;
        if (room.np) f.np = 1;
        if (room.rx) f.rx = room.rx;
        const dm = pocketDm(room, dmStoreOf);
        if (dm) f.dm = dm;
        f.lb = 1;
        let cv = room.cv;
        if (!Number.isFinite(cv)) {
            try {
                cv = level();
            } catch (e) {
                cv = 1;
            }
        }
        f.cv = cv;
        if (ol) f.pk = 2;
        deliver(f);
        if (ol) ol.started(room);
    }

    function rematch(msg) {
        if (!room) return;


        if (room.ltm) {
            deliver({
                t: 'rematch',
                n: 0,
                of: 2,
                declined: 0
            });
            return;
        }

        if (msg.cancel) {
            deliver({
                t: 'rematch',
                n: 1,
                of: 2,
                declined: 0
            });
            return;
        }
        if (ol) ol.voted(room, msg.margin);
        if (room.botSays === undefined) {
            room.botSays = (msg.margin | 0) > BOT_REMATCH_MARGIN ? false : r() * 100 < rematchPct;
            say(`bot ${room.botSays ? 'accepts' : 'declines'} a rematch (margin ${msg.margin | 0})`);
        }
        if (!room.botSays) {
            deliver({
                t: 'rematch',
                n: 1,
                of: 2,
                declined: 1
            });
            return;
        }



        if (room.intro > 0) room.intro = room.intro >= INTRO_MATCHES ? 0 : room.intro + 1;
        if (room.ew) {
            room.ewN = (room.ewN | 0) + 1;
            if (room.ewN > 2) room.ew = 0;
        }
        if (room.sew) {
            room.sew = 0;
            room.ew = 0;
        }
        if (room.np && !(room.intro > 0)) room.np = 0;
        room.seed = seedForRung(rungIndexFromSeed(room.seed), r) || newSeed();
        if (ol) ol.rematch(room);
        start();
    }



    function botTag(avoid) {
        const not = String(avoid || '').toLowerCase();
        for (let i = 0; i < 8; i++) {
            const tag = TAG_POOL[Math.floor(r() * TAG_POOL.length)];
            if (tag.toLowerCase() !== not) return tag;
        }
        return TAG_POOL[0];
    }

    function newCode() {
        const first = typeof letters === 'string' && letters ? letters : CODE_CHARS;
        let s = first[Math.floor(r() * first.length)];
        for (let i = 0; i < 3; i++) s += CODE_CHARS[Math.floor(r() * CODE_CHARS.length)];
        return s;
    }

    function newSeed() {
        return ((Math.floor(r() * 0x100000000) >>> 0) || 1) >>> 0;
    }

    return sock;
}

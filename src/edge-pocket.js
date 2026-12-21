/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









































import {
    edgeApi
} from './edge.js';
import {
    track as trackEvent
} from './analytics.js';
import {
    cleanLine
} from './game/chat/chat.js';
import {
    personaFor,
    asksIfBot,
    BANTER_V
} from './game/chat/personas.js';
import {
    ltmMeta
} from './game/ltm.js';
import {
    MM_DEFAULTS,
    playerState,
    searchPlan,
    waitMs
} from './game/mmpolicy.js';


export const EDGE_CALL_MS = 5000;

export const AIPICK_CALL_MS = 2800;

export const SAY_CALL_MS = 7500;

export const BONLY_BEAT_MS = [300, 1000];








export const LOBBY_PACE = Object.freeze({
    introMs: 3000,
    introJitter: 3000,
    quickMs: 10000,
    quickJitter: 5000,
    minMs: 5000,
    beat: BONLY_BEAT_MS,
});




















export function lobbyPace(s, pace, rng = Math.random) {
    if (!pace || !s || s.vsAi || s.bonly || s.intro > 0 || s.ew || s.np) return null;
    const q = {
        elo: s.elo,
        form: s.form,
        fm: Number.isInteger(s.fm) ? s.fm : undefined,
        ew: false,
        np: false,
        intro: false,
        cv: MM_DEFAULTS.V2_CV,
        rx: true,
    };
    const plan = searchPlan(playerState(q, null, MM_DEFAULTS, 0), {
        thin: true,
        rookieSeen: false
    }, MM_DEFAULTS);
    const ms = Math.max(waitMs(plan.wait, pace, rng), pace.minMs | 0);
    const b = Array.isArray(pace.beat) ? pace.beat : [0, 0];
    return ms + b[0] + Math.floor(rng() * (b[1] - b[0] + 1));
}
const PID_RE = /^[a-z2-7]{10}$/;
const PID_B32 = 'abcdefghijklmnopqrstuvwxyz234567';
const TK_MAX = 2048;
const LTM_RE = /^[a-z0-9]{1,16}$/;

export const MH_RE = /^[0-9a-z]{6,16}$/;

export const MML_MAX = 32;
const MML_KEY = 'br_mml';

function localStore() {
    try {
        if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
    } catch (e) {}
    return null;
}
















export function createMmLog({
    store = localStore()
} = {}) {
    let mem = null;

    function read() {
        let o = mem;
        if (store) {
            try {
                const v = store.getItem(MML_KEY);
                o = v ? JSON.parse(v) : null;
            } catch (e) {
                o = mem;
            }
        }
        if (!o || typeof o !== 'object' || !MH_RE.test(String(o.mh)) || !Array.isArray(o.r) || !o.r.length) return null;
        return o;
    }

    function write(o) {
        mem = o;
        if (!store) return;
        try {
            if (o) store.setItem(MML_KEY, JSON.stringify(o));
            else store.removeItem(MML_KEY);
        } catch (e) {}
    }

    function open(mh) {
        const o = mh ? read() : null;
        return o && o.mh === mh && !o.la ? o : null;
    }
    return {

        start(mh, t) {
            if (MH_RE.test(String(mh))) write({
                mh,
                r: [0],
                sa: t,
                la: 0
            });
        },

        vote(mh, margin) {
            const o = open(mh);
            if (!o || !Number.isInteger(margin) || !margin) return;
            const i = o.r.length - 1;
            if (o.r[i]) return;
            o.r[i] = Math.max(-99, Math.min(99, margin));
            write(o);
        },

        go(mh, t) {
            const o = open(mh);
            if (!o) return;
            if (o.r.length >= MML_MAX) o.r.splice(1, 1);
            o.r.push(0);
            o.sa = t;
            write(o);
        },

        left(mh, t) {
            const o = open(mh);
            if (!o) return;
            o.la = t;
            write(o);
        },

        take(t) {
            const o = read();
            if (!o) return null;
            write(null);
            const age = (x) => Math.max(0, Math.round(t - (Number(x) || t)));
            return {
                mh: o.mh,
                r: o.r.slice(0, MML_MAX).map((m) => (Number.isInteger(m) ? m : 0)),
                sa: age(o.sa),
                ...(o.la ? {
                    la: age(o.la)
                } : {})
            };
        },

        peek() {
            return read();
        },
    };
}


export const mmLog = createMmLog();


let hiddenApi = null;
let hiddenHooked = false;

function hookPageHide(api) {
    hiddenApi = api;
    if (hiddenHooked) return;
    hiddenHooked = true;
    try {
        if (typeof addEventListener === 'function') addEventListener('pagehide', () => {
            if (hiddenApi) hiddenApi.leftNow();
        });
    } catch (e) {}
}









export function ltmStartMeta(given, id) {
    const m = ltmMeta(id);
    if (!m || m.rounds > 0 || (m.maxPlayers | 0) > 2) return null;
    if (given && typeof given === 'object' && typeof given.ltm === 'string' && given.ltm !== id) return null;
    return { ...m,
        mods: { ...(m.mods || {})
        }
    };
}








export function edgeCaller({
    base = edgeApi,
    fetchFn = null
} = {}) {
    return async function call(path, body, {
        tk = '',
        ms = EDGE_CALL_MS
    } = {}) {
        const f = fetchFn || (typeof fetch === 'function' ? fetch : null);
        if (!f) return null;
        let timer = 0;
        try {
            const ctl = typeof AbortController === 'function' ? new AbortController() : null;
            if (ctl) timer = setTimeout(() => ctl.abort(), Math.max(1, ms));
            const headers = {
                'content-type': 'application/json'
            };
            if (tk) headers['x-edge-ticket'] = tk;
            const res = await f(`${typeof base === 'function' ? base() : base}${path}`, {
                method: 'POST',
                headers,
                body: JSON.stringify(body || {}),
                signal: ctl ? ctl.signal : undefined,
            });
            if (!res || !res.ok) return null;
            const j = await res.json();
            return j && typeof j === 'object' ? j : null;
        } catch (e) {
            return null;
        } finally {
            if (timer) clearTimeout(timer);
        }
    };
}


export function randomPid(rng = Math.random) {
    let out = '';
    try {
        if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
            const b = crypto.getRandomValues(new Uint8Array(10));
            for (let i = 0; i < 10; i++) out += PID_B32[b[i] & 31];
            return out;
        }
    } catch (e) {
        out = '';
    }
    for (let i = 0; i < 10; i++) out += PID_B32[Math.floor(rng() * 32) & 31];
    return out;
}


export function ticketKind(room) {
    if (!room || room.vsAi) return 'ai';
    if (room.intro > 0) return 'intro';
    if (room.ew) return 'ew';
    if (room.np) return 'np';
    return 'q';
}





const AIPICK_GAP_MS = 1000;
const AIPICK_WINDOW_MS = 10 * 60 * 1000;
const AIPICK_WINDOW_MAX = 60;
export function createAiPickLimiter() {
    let busy = false;
    let last = -Infinity;
    const times = [];
    return {
        take(now = Date.now()) {
            if (busy || now - last < AIPICK_GAP_MS) return false;
            while (times.length && now - times[0] >= AIPICK_WINDOW_MS) times.shift();
            if (times.length >= AIPICK_WINDOW_MAX) return false;
            busy = true;
            last = now;
            times.push(now);
            return true;
        },
        release() {
            busy = false;
        },
    };
}





const GAP_MS = 600;
const BURST = [
    [10_000, 5],
    [60_000, 20]
];
const REPEAT_MS = 20_000;
const STRIKES = 3;
const STRIKE_WINDOW_MS = 60_000;
const MUTE_MS = 30_000;
const BOT_GAP_MS = 3000;
const BOT_ROOM_BUSY = 2;
const BOT_ROOM_PER_MIN = 12;
export const BOT_MATCH_MAX = 12;
export const OWN_BOT_MAX = 2;
export const OWN_ROOM_MAX = 3;
const OWN_BOT_GAP_MS = 40_000;
const OWN_ROOM_GAP_MS = 20_000;
const OWN_END_GAP_MS = 2_000;
const OWN_END = {
    won_match: true,
    lost_match: true
};
export const OLD_KEEP = {
    start: 0.55,
    pick_them: 0.2,
    pick_you: 0.25,
    won_battle: 0.25,
    lost_battle: 0.25,
    won_round: 0.16,
    lost_round: 0.17,
    lead: 0.55,
    comeback: 0.55,
    won_match: 0.58,
    lost_match: 0.53,
};
const OLD_KEEP_OTHER = 0.4;
const PROMPT_MS = 60_000;
const LOG_MAX = 12;
const ACCUSE_LINES = 3;
const ACCUSE_MS = 30_000;
export const TYPED_BEAT_MS = 350;

const normText = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const intIn = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);


export function createChatLimiter(clock = () => Date.now()) {
    const times = [];
    const strikes = [];
    let last = -Infinity;
    let lastText = '';
    let lastTextAt = -Infinity;
    let mutedUntil = 0;
    return {
        check(text, now = clock()) {
            if (now < mutedUntil) return {
                no: 'muted',
                ms: mutedUntil - now
            };
            if (now - last < GAP_MS) return {
                no: 'slow'
            };
            for (const [win, max] of BURST) {
                let n = 0;
                for (const t of times)
                    if (now - t < win) n++;
                if (n >= max) return {
                    no: 'slow'
                };
            }
            if (now - lastTextAt < REPEAT_MS && normText(text) && normText(text) === lastText) return {
                no: 'repeat'
            };
            return null;
        },
        sent(text, now = clock()) {
            last = now;
            times.push(now);
            while (times.length && now - times[0] >= BURST[BURST.length - 1][0]) times.shift();
            lastText = normText(text);
            lastTextAt = now;
        },
        strike(now = clock()) {
            strikes.push(now);
            while (strikes.length && now - strikes[0] >= STRIKE_WINDOW_MS) strikes.shift();
            if (strikes.length >= STRIKES) {
                strikes.length = 0;
                mutedUntil = now + MUTE_MS;
                return true;
            }
            return false;
        },
        get mutedMs() {
            return Math.max(0, mutedUntil - clock());
        },
    };
}


export function seatName(room, slot) {
    const n = room && room.seatNames && room.seatNames[slot];
    if (n) return n;
    const m = room && room.clients ? room.clients[slot] : null;
    return (m && m.name) || 'player';
}


export function noteSeatNames(room, members) {
    if (!room) return;
    const names = {};
    const teams = {};
    if (Array.isArray(members)) {
        for (const m of members) {
            if (!m || !Number.isInteger(m.slot)) continue;
            if (typeof m.name === 'string') names[m.slot] = m.name;
            teams[m.slot] = m.team | 0;
        }
    }
    room.seatNames = names;
    room.seatTeams = new Set(Object.values(teams)).size > 1 ? teams : null;
}


export function logLine(room, s, x, at = Date.now(), asked = 0) {
    const log = room.chatLog || (room.chatLog = []);
    const m = room.clients ? room.clients[s] : null;
    const l = {
        s,
        x,
        at,
        bot: !!(m && m.isBot)
    };
    if (asked) l.asked = asked;
    log.push(l);
    if (log.length > LOG_MAX) log.splice(0, log.length - LOG_MAX);
}


export function recentLines(room) {
    return (room.chatLog || []).slice(-4).map((l) => seatName(room, l.s) + ': ' + l.x);
}

function accusedIn(log, s, now) {
    let n = 0;
    for (let i = log.length - 1; i >= 0 && n < ACCUSE_LINES; i--) {
        const l = log[i];
        if (l.s === s) return false;
        if (l.at && now - l.at > ACCUSE_MS) return false;
        if (l.bot) continue;
        n++;
        if (asksIfBot(l.x)) return true;
    }
    return false;
}


export function ownLine(room, s, ev, now = Date.now()) {
    if (ev !== 'reply' && ev !== 'accused') return true;
    const log = room.chatLog || [];
    let since = null;
    for (let i = log.length - 1; i >= 0; i--) {
        const l = log[i];
        if (l.at && now - l.at > PROMPT_MS) return true;
        if (l.s === s) {
            if (since !== null || !l.asked) return true;
            since = l.asked;
            continue;
        }
        if (l.bot) continue;
        return since !== null && !(l.at > since);
    }
    return true;
}


export function quietOf(room) {
    const key = room.startedAt || room.seed || 0;
    if (!room.botQuiet || room.botQuiet.key !== key) room.botQuiet = {
        key,
        n: 0,
        at: -Infinity,
        own: {},
        ownAt: {},
        lines: 0
    };
    return room.botQuiet;
}


export function quietWhy(room, s, msg, now = Date.now(), rng = Math.random) {
    const q = quietOf(room);
    const end = !!OWN_END[msg.ev];
    if ((q.own[s] || 0) >= OWN_BOT_MAX) return 'bot';
    if (q.n >= OWN_ROOM_MAX) return 'room';
    if (now - q.at < (end ? OWN_END_GAP_MS : OWN_ROOM_GAP_MS)) return 'gap';
    if (!end && now - (s in q.ownAt ? q.ownAt[s] : -Infinity) < OWN_BOT_GAP_MS) return 'gap';
    if (!(Number(msg.v) >= BANTER_V) && !(rng() < (OLD_KEEP[msg.ev] ?? OLD_KEEP_OTHER))) return 'roll';
    return null;
}


export function spendOwn(room, s, now) {
    const q = quietOf(room);
    q.n++;
    q.at = now;
    q.own[s] = (q.own[s] || 0) + 1;
    q.ownAt[s] = now;
    return q;
}
export function refundOwn(room, s, q) {
    if (room.botQuiet !== q) return;
    q.n = Math.max(0, q.n - 1);
    q.own[s] = Math.max(0, (q.own[s] || 0) - 1);
}


export function botContext(room, s, msg, now = Date.now()) {
    const slots = [];
    for (const m of room.clients)
        if (m && Number.isInteger(m.slot)) slots.push(m.slot);
    const pts = msg.pts && typeof msg.pts === 'object' ? msg.pts : {};
    const cards = msg.cards && typeof msg.cards === 'object' ? msg.cards : {};
    const ptsOf = (slot) => intIn(pts[slot], 0, 99) || 0;
    const cardsOf = (slot) => (Array.isArray(cards[slot]) ? cards[slot] : []);
    const teams = room.seatTeams;
    const side = teams && s in teams ? teams[s] : -1;
    const mates = side < 0 ? [] : slots.filter((x) => x !== s && teams[x] === side);
    const rivals = side < 0 ? [] : slots.filter((x) => x in teams && teams[x] !== side);
    let them = intIn(msg.them, 0, 15);
    if (them === null || them === s || !room.clients[them]) {
        them = (rivals.length ? rivals : slots.filter((x) => x !== s)).slice().sort((a, b) => ptsOf(b) - ptsOf(a))[0];
    }
    const botName = seatName(room, s);
    const log = room.chatLog || [];
    let event = msg.ev;
    if (event === 'reply' || event === 'accused') event = accusedIn(log, s, now) ? 'accused' : 'reply';
    const chat = log.filter((l) => !(l.at && now - l.at > ACCUSE_MS && asksIfBot(l.x))).slice(-8);
    return {
        persona: personaFor(botName).id,
        event,
        card: msg.card,
        name: botName,
        lang: msg.lang,
        fresh: !!msg.fresh,
        short: msg.play === 1 || msg.play === true,
        score: {
            you: ptsOf(s),
            them: ptsOf(them),
            to: intIn(msg.to, 0, 99) || 0,
            rounds: intIn(msg.rounds, 0, 99) || 0
        },
        you: {
            cards: cardsOf(s)
        },
        them: {
            name: seatName(room, them),
            cards: cardsOf(them)
        },
        others: slots.filter((x) => x !== s && x !== them).map((x) => ({
            name: seatName(room, x),
            score: ptsOf(x),
            cards: cardsOf(x)
        })),
        chat: chat.map((l) => ({
            me: l.s === s,
            from: seatName(room, l.s),
            x: l.x
        })),
        team: rivals.length ? {
            mates: mates.map((x) => seatName(room, x)),
            rivals: rivals.map((x) => seatName(room, x)),
            us: Math.max(ptsOf(s), ...mates.map(ptsOf)),
            them: Math.max(...rivals.map(ptsOf)),
        } : null,
    };
}


export const TYPING_MS_MAX = 9000;
export function reactMs(event, rng = Math.random) {
    let ms = 700 + 700 * rng();
    if (event === 'accused') ms += 800 + 1700 * rng();
    return Math.round(ms);
}
export function typingMs(text, rng = Math.random, persona = '') {
    const n = [...String(text || '')].length;
    const ms = (250 + 170 * n) * (0.8 + 0.6 * rng()) * (persona === 'kid' ? 1.3 : 1);
    return Math.round(Math.min(TYPING_MS_MAX, ms));
}










export function createOnline({
    io,
    hook = null,
    call = null,
    track = trackEvent,
    rng = Math.random,
    now = () => Date.now(),
    log = null,
    react = reactMs,
    typing = typingMs,
    mml = mmLog,
    pace = LOBBY_PACE,
} = {}) {
    const r = typeof rng === 'function' ? rng : Math.random;
    const go = typeof call === 'function' ? call : edgeCaller();
    const say = typeof log === 'function' ? log : () => {};
    const chatLim = createChatLimiter(now);
    const lanes = {
        me: createAiPickLimiter(),
        bot: createAiPickLimiter()
    };
    let chain = Promise.resolve();
    let selfPid = '';


    function ticket(m, given) {
        if (given !== undefined) {
            const tk = typeof given === 'string' && given.length <= TK_MAX ? given : '';
            return {
                tk,
                done: true,
                p: Promise.resolve(tk)
            };
        }
        const t = {
            tk: '',
            done: false,
            p: null
        };
        t.p = Promise.resolve()
            .then(() => go('/v1/t', {
                m
            }))
            .then((j) => (j && j.ok && typeof j.tk === 'string' && j.tk.length <= TK_MAX ? j.tk : ''), () => '')
            .then((tk) => {
                t.tk = tk;
                t.done = true;
                if (!tk) say(`no ticket (${m}): this match plays without the AI calls`);
                return tk;
            });
        return t;
    }

    function ticketOf(room, ms) {
        const t = room && room.ticket;
        if (!t) return Promise.resolve('');
        if (t.done) return Promise.resolve(t.tk);
        return new Promise((res) => {
            const timer = setTimeout(() => res(''), Math.max(0, ms));
            t.p.then((tk) => {
                clearTimeout(timer);
                res(tk);
            }, () => {
                clearTimeout(timer);
                res('');
            });
        });
    }

    const api = {
        welcome(id) {

            return {
                t: 'welcome',
                id,
                lb: 1,
                lbu: 1,
                pocket: 2,
                chat: 1,
                afk: 1,
                qad: 1
            };
        },

        pingMs() {
            const v = hook && Number(hook.pingRtt);
            return Number.isFinite(v) && v > 0 ? Math.round(v + (r() * 2 - 1) * 4) : 0;
        },


        search(s, msg, t) {
            if (!selfPid) selfPid = randomPid(r);
            s.at = t;
            s.fm = Number.isInteger(msg.fm) && msg.fm >= 0 ? msg.fm : undefined;
            s.pid = typeof msg.pid === 'string' && PID_RE.test(msg.pid) ? msg.pid : selfPid;
            s.dg = msg.dg === 1 || msg.dg === 2 || msg.dg === 3 ? msg.dg : 0;
            s.wt = msg.wr === 75 ? 75 : msg.wr === 50 ? 50 : 0;
            s.lobbyMs = 0;
            s.rx = 0;
            s.sew = 0;
            s.mh = '';
            s.pad = false;
            s.bonly = !s.vsAi && msg.bonly === 1;
            if (s.bonly) {


                s.lobbyMs = Number.isFinite(msg.w) && msg.w > 0 ? Math.min(120_000, Math.round(msg.w)) : 0;
                s.seed = (Number(msg.seed) >>> 0) || 0;
                const b = msg.bot && typeof msg.bot === 'object' ? msg.bot : {};
                s.bot = {
                    name: typeof b.name === 'string' ? b.name.trim().slice(0, 16) : '',
                    colour: Number.isInteger(b.colour) ? b.colour : -1,
                    pid: typeof b.pid === 'string' && PID_RE.test(b.pid) ? b.pid : '',
                };
                s.ticket = ticket('', typeof msg.tk === 'string' ? msg.tk : '');


                s.ltm = typeof msg.ltm === 'string' && LTM_RE.test(msg.ltm) ? msg.ltm : '';
                s.meta = s.ltm ? ltmStartMeta(msg.meta, s.ltm) : null;
                if (!s.meta) s.ltm = '';




                s.rx = msg.rx === -1 || msg.rx === -2 ? msg.rx : 0;
                s.sew = msg.sew === 1 ? 1 : 0;
                if (s.sew) s.ew = 1;
                s.mh = typeof msg.mh === 'string' && MH_RE.test(msg.mh) ? msg.mh : '';
                s.pad = msg.pad === 1;
            } else {
                s.ticket = ticket(ticketKind(s));
            }
        },





        wait(s, own) {
            if (!s.bonly) return lobbyPace(s, pace, r);
            const beat = BONLY_BEAT_MS[0] + Math.floor(r() * (BONLY_BEAT_MS[1] - BONLY_BEAT_MS[0] + 1));
            return s.pad && (s.intro > 0 || s.ew || s.np) ? Math.max(beat, own - s.lobbyMs) : beat;
        },
        newPid: () => randomPid(r),


        seated(room, s, t) {
            room.ticket = s.ticket || ticket(ticketKind(room));
            room.chat = {
                clients: [{
                    slot: 0,
                    isBot: false,
                    name: s.name
                }, {
                    slot: 1,
                    isBot: true,
                    name: room.members ? room.members[1].name : s.vsAiName || 'bot'
                }],
                chatLog: [],
                botQuiet: null,
                botChat: null,
                seatNames: {},
                seatTeams: null,
                startedAt: 0,
                seed: 0,
                started: false,
            };

            if (!s.vsAi && (!s.bonly || s.intro > 0 || (s.ew && !s.sew) || s.np)) {
                try {

                    track('match_pair', {
                        kind: 'device',
                        waitms: Math.max(0, t - s.at - (s.heldMs || 0)) + s.lobbyMs,
                        med: 0,
                        intro: s.intro | 0,
                        ew: s.ew | 0,
                        wt: s.wt | 0,
                        np: s.np | 0,
                        pk: 2,
                    });
                } catch (e) {}
            }
            if (room.mh) mml.start(room.mh, t);
        },

        rematch(room) {
            room.ticket = ticket(ticketKind(room));
            if (room.mh) mml.go(room.mh, now());
        },

        voted(room, margin) {
            if (room && room.mh) mml.vote(room.mh, margin);
        },

        left(room) {
            if (room && room.mh) mml.left(room.mh, now());
        },
        leftNow() {
            api.left(io.room());
        },

        started(room) {
            const cr = room.chat;
            if (cr) {
                cr.started = true;
                cr.startedAt = now();
                cr.seed = room.seed;
                noteSeatNames(cr, room.members);
            }
            api.handTicket(room);
        },
        handTicket(room) {
            const t = room.ticket;
            if (!t || !hook || typeof hook.edgeTicket !== 'function') return;

            t.p.then((tk) => {
                if (tk && io.room() === room) {
                    try {
                        hook.edgeTicket(tk, room.seed);
                    } catch (e) {}
                }
            });
        },




        aipick(msg) {
            const q = typeof msg.q === 'number' ? msg.q : -1;
            const no = () => io.deliver({
                t: 'aipick',
                q,
                error: 'offline'
            });
            const room = io.room();
            const lane = msg.bot === 1 ? lanes.bot : lanes.me;
            const t0 = now();
            if (!room || !lane.take(t0)) {
                no();
                return;
            }
            const body = {
                hand: msg.hand,
                mine: msg.mine,
                foe: msg.foe,
                map: msg.map,
                pts: msg.pts
            };
            if (msg.bot === 1) body.bot = 1;
            ticketOf(room, AIPICK_CALL_MS)
                .then((tk) => (tk ? go('/v1/ai/pick', body, {
                    tk,
                    ms: Math.max(1, AIPICK_CALL_MS - (now() - t0))
                }) : null))
                .then((j) => {
                    if (!j || !j.ok || typeof j.id !== 'string' || !j.id) {
                        no();
                        return;
                    }
                    const out = {
                        t: 'aipick',
                        q,
                        id: j.id,
                        via: j.via === 'jev' ? 'jev' : 'fallback'
                    };
                    if (typeof j.p === 'number' && Number.isFinite(j.p)) out.p = j.p;
                    io.deliver(out);
                })
                .catch(no)
                .finally(() => lane.release());
        },


        chat(msg) {
            const q = Number.isInteger(msg.q) ? msg.q : null;
            const refuse = (no, extra) => io.deliver({
                t: 'chat',
                q,
                no,
                ...(extra || {})
            });
            const room = io.room();
            if (!room || !room.chat) {
                refuse('room');
                return;
            }
            if (typeof msg.x !== 'string' || msg.x.length > 1000) {
                refuse('bad');
                return;
            }
            const text = cleanLine(msg.x);
            if (!text) {
                refuse('empty');
                return;
            }
            const t = now();
            const no = chatLim.check(text, t);
            if (no) {
                refuse(no.no, no.ms ? {
                    ms: no.ms
                } : null);
                return;
            }
            chatLim.sent(text, t);
            const cr = room.chat;
            const recent = recentLines(cr);

            chain = chain.then(async () => {
                const tk = await ticketOf(room, EDGE_CALL_MS);
                const j = tk ? await go('/v1/ai/mod', {
                    x: text,
                    recent
                }, {
                    tk
                }) : null;
                if (io.room() !== room) return;
                if (!j) {
                    refuse('off');
                    return;
                }
                if (!j.ok) {
                    const muted = j.why !== 'empty' && chatLim.strike(now());
                    refuse(typeof j.why === 'string' ? j.why : 'blocked', muted ? {
                        ms: chatLim.mutedMs
                    } : null);
                    return;
                }
                const x = typeof j.text === 'string' && j.text ? j.text : text;
                logLine(cr, 0, x, now());
                io.deliver({
                    t: 'chat',
                    q,
                    s: 0,
                    x
                });
            }).catch(() => {});
        },


        botsay(msg) {
            const q = Number.isInteger(msg.q) ? msg.q : null;
            const answer = (o) => io.deliver({
                t: 'botsay',
                q,
                ...o
            });
            const room = io.room();
            const cr = room && room.chat;
            if (!cr || !cr.started) {
                answer({
                    ok: 0,
                    no: 'room'
                });
                return;
            }

            const s = intIn(msg.s, 0, 15);
            const bot = s === null ? null : cr.clients[s];
            if (!bot || !bot.isBot) {
                answer({
                    ok: 0,
                    no: 'notbot'
                });
                return;
            }
            if (typeof msg.ev !== 'string') {
                answer({
                    ok: 0,
                    no: 'bad'
                });
                return;
            }
            const t = now();
            const st = cr.botChat || (cr.botChat = {
                busy: new Set(),
                last: {},
                times: []
            });
            while (st.times.length && t - st.times[0] >= 60_000) st.times.shift();
            if (st.busy.has(s) || st.busy.size >= BOT_ROOM_BUSY) {
                answer({
                    ok: 0,
                    no: 'busy'
                });
                return;
            }
            if (t - (st.last[s] || 0) < BOT_GAP_MS || st.times.length >= BOT_ROOM_PER_MIN) {
                answer({
                    ok: 0,
                    no: 'limit'
                });
                return;
            }
            const own = ownLine(cr, s, msg.ev, t);
            if (own && quietWhy(cr, s, msg, t, r)) {
                answer({
                    ok: 0,
                    no: 'quiet'
                });
                return;
            }
            const ctx = botContext(cr, s, msg, t);
            const match = ctx.event === 'accused' ? null : quietOf(cr);
            if (match && match.lines >= BOT_MATCH_MAX) {
                answer({
                    ok: 0,
                    no: 'quiet'
                });
                return;
            }
            st.busy.add(s);
            st.last[s] = t;
            st.times.push(t);
            const quiet = own ? spendOwn(cr, s, t) : null;
            if (match) match.lines++;
            const done = (said = false) => {
                st.busy.delete(s);
                if (!said && quiet) refundOwn(cr, s, quiet);
            };
            const gone = () => io.room() !== room || !cr.started;
            ticketOf(room, EDGE_CALL_MS)
                .then((tk) => (tk ? go('/v1/ai/say', {
                    ctx
                }, {
                    tk,
                    ms: SAY_CALL_MS
                }).then((j) => j || {
                    ok: false,
                    why: 'model',
                    tries: 0
                }) : {
                    ok: false,
                    why: 'off',
                    tries: 0
                }))
                .then((res) => {

                    if (match && !(res.tries > 0) && cr.botQuiet === match) match.lines = Math.max(0, match.lines - 1);
                    if (!res.ok || typeof res.text !== 'string' || !res.text) {
                        done();
                        answer({
                            ok: 0,
                            no: typeof res.why === 'string' ? res.why : 'model'
                        });
                        return;
                    }
                    const wait = Math.max(0, react(ctx.event, r) - (now() - t));
                    const typed = typing(res.text, r, ctx.persona);
                    io.later(() => {
                        if (gone()) {
                            done();
                            answer({
                                ok: 0,
                                no: 'gone'
                            });
                            return;
                        }
                        io.deliver({
                            t: 'typing',
                            s,
                            ms: typed + TYPED_BEAT_MS
                        });
                        io.later(() => {
                            const left = gone();
                            done(!left);
                            if (left) {
                                io.deliver({
                                    t: 'typing',
                                    s,
                                    ms: 0
                                });
                                answer({
                                    ok: 0,
                                    no: 'gone'
                                });
                                return;
                            }
                            st.last[s] = now();
                            logLine(cr, s, res.text, now(), t);
                            io.deliver({
                                t: 'chat',
                                s,
                                x: res.text
                            });
                            io.deliver({
                                t: 'typing',
                                s,
                                ms: TYPED_BEAT_MS
                            });
                            answer({
                                ok: 1
                            });
                        }, typed);
                    }, wait);
                })
                .catch(() => {
                    done();
                    answer({
                        ok: 0,
                        no: 'model'
                    });
                });
        },
    };
    hookPageHide(api);
    return api;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



































































import {
    tierFor,
    asksIfBot,
    BANTER_V
} from './personas.js';
import {
    chatEnabled,
    onChatLine
} from './chat.js';
import {
    currentLang
} from '../../i18n.js';
import {
    isCurseId
} from '../../combat/cards.js';
import {
    ltmOfGame
} from '../ltm.js';


export const EVENT_CHANCE = {
    start: 0.4,
    pick_them: 0.05,
    pick_you: 0.03,
    won_battle: 0.08,
    lost_battle: 0.06,
    won_round: 0.12,
    lost_round: 0.1,
    lead: 0.25,
    comeback: 0.35,
    won_match: 0.55,
    lost_match: 0.45,
};

const PRIORITY = {
    reply: 9,
    won_match: 7,
    lost_match: 7,
    won_round: 5,
    lost_round: 5,
    comeback: 5,
    lead: 4,
    start: 4,
    won_battle: 3,
    lost_battle: 3,
    pick_them: 2,
    pick_you: 1,
};

const STALE = {
    reply: 12,
    won_match: 6,
    lost_match: 6,
    start: 6
};
const STALE_OTHER = 3.5;

export const ROOM_MAX = 3;

export const ROOM_GAP = 25;

const END = {
    won_match: true,
    lost_match: true
};
const END_GAP = 3;

const OWN_AFTER = 12;

const URGENT_GAP = 3.2;
const URGENT = {
    reply: true
};

export const REPLY_MAX = 12;
const ANSWER_WAIT = 20;
const TRUST_AFTER = 1.6;
const ROUND_HOLD = 0.35;

export const IN_PLAY_CHANCE = 0.1;
const DEFER_MAX = 40;


const NEVER_WAITS = {
    start: true
};

const TRIVIAL = /^(?:lol|ok|k|xd|\?+|a+|jaja+|kkk+|haha|hah|lel|lmao)$/i;
const TRIVIAL_CHANCE = 0.3;





const DIRECT = /\?|^(?:what|wat|why|how|who|where|when|are|r|do|did|does|can|could|will|would|is|was|wanna|want)\b|\b(?:you|u|ur|your|youre|yours|tu|te|vc|voce|eres|toi|vous|dich|dir|sen|seni|sana|kamu|lu|kau|ty|ciebie)\b|(?:^|[\s,.!])(?:ты|вы|тебя|тебе)(?:$|[\s,.!?])/;
const REPLY_RUN = 3;
const RUN_DAMP = 0.6;

export const BOT_REPLY_CHANCE = 0.12;

const FOE_HUMAN = 0.6;

const PLAY = {
    spawning: true,
    fighting: true,
    roundEnd: true
};

const FIGHT = {
    spawning: true,
    fighting: true
};

function rng01() {
    return Math.random();
}

function banterOf(game) {
    return game.banter || (game.banter = {
        key: '',
        t: 0,
        bots: {},
        prev: null,
        off: false,
        started: false,
        q: 0,
        asks: new Map(),
        unsub: null,
        lead: {},
        play: false,
        fight: false,
        pointEnd: false,
        own: 0,
        ownAt: -Infinity,
    });
}

function reset(b, key) {
    b.key = key;
    b.bots = {};
    b.prev = null;
    b.off = false;
    b.started = false;
    b.asks.clear();
    b.lead = {};
    b.play = false;
    b.fight = false;
    b.pointEnd = false;
    b.own = 0;
    b.ownAt = -Infinity;
}






function inPlay(game, b) {
    if (!PLAY[game.state]) return false;
    return !(game.state === 'roundEnd' && b.pointEnd);
}


function mates(game, a, c) {
    const net = game.net;
    const meta = net && net.matchMeta;
    if (a === c || !meta || meta.mode !== 'teams' || !Array.isArray(net.members)) return false;
    const team = (s) => {
        const m = net.members.find((x) => (x.slot | 0) === s);
        return m ? m.team | 0 : -1;
    };
    return team(a) >= 0 && team(a) === team(c);
}


function rivals(game, st, s) {
    return [...st.humans, ...st.bots].filter((x) => x !== s && !mates(game, s, x));
}


function ahead(game, st, s) {
    const pts = pointsOf(game.match);
    const others = rivals(game, st, s);
    if (!others.length) return false;
    return (pts[s] | 0) > Math.max(...others.map((x) => pts[x] | 0));
}


function release(b) {
    for (const k in b.bots) releaseBot(b, b.bots[k]);
}

function releaseBot(b, r) {
    if (!r.later.length) return;
    for (const e of r.later) {
        if (b.t - e.first > DEFER_MAX) continue;
        const at = b.t + 0.3 + rng01() * 0.9;
        r.queue.push({ ...e,
            at,
            born: at,
            go: undefined
        });
    }
    r.later = [];
}





function down(game, s) {
    const p = (game.players || [])[s];
    return !!(p && p.dead);
}

function seatName(game, s) {
    const net = game.net;
    const m = net && Array.isArray(net.members) ? net.members.find((x) => x.slot === s) : null;
    if (m && m.name) return m.name;
    const p = (game.players || [])[s];
    return (p && p.name) || '';
}

function cardIdsOf(p) {
    const out = [];
    for (const c of (p && p.cards) || []) {
        const id = c && typeof c === 'object' ? c.id : c;
        if (typeof id === 'string' && id) out.push(id);
    }
    return out;
}


function seats(game) {
    const v = game.versus;
    const net = game.net;
    if (!v || !Array.isArray(v.slots) || !v.slots.length) return null;
    if (v.t < TRUST_AFTER && v.active) return null;
    const bots = [];
    const humans = [];
    for (const s of v.slots) {
        if (s === net.slot) {
            humans.push(s);
            continue;
        }

        if (net.departed && net.departed[s]) continue;
        if (v.real[s] === false) bots.push(s);
        else if (v.real[s] === true) humans.push(s);
        else return null;
    }
    return {
        bots,
        humans
    };
}


function amHost(game, st) {
    return st.humans.length > 0 && Math.min(...st.humans) === game.net.slot;
}

function botRec(game, b, s) {
    let r = b.bots[s];
    if (r) return r;
    const name = seatName(game, s) || `seat${s}`;




    r = {
        name,
        tier: tierFor(name),
        said: 0,
        own: 0,
        answers: 0,
        lastAt: -Infinity,
        ownAt: -Infinity,
        busy: false,
        queue: [],
        later: [],
        run: 0
    };
    b.bots[s] = r;
    return r;
}


function ownLeft(b, r) {
    return r.own < r.tier.max && b.own < ROOM_MAX;
}


function isDirect(x) {
    return DIRECT.test(String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''));
}


function replyChance(r, extra) {
    const direct = !!(extra.sure || extra.direct);
    let p = direct ? r.tier.direct : r.tier.reply;
    if (!direct && TRIVIAL.test(String(extra.x || '').trim())) p *= TRIVIAL_CHANCE;
    if (r.run >= REPLY_RUN) p *= RUN_DAMP;
    return p;
}






function offer(game, b, s, ev, extra = {}) {
    const r = botRec(game, b, s);
    const tier = r.tier;
    if (!tier) return;
    const own = ev !== 'reply' || !!extra.bot;
    if (own && !(tier.chance > 0)) return;
    const p = typeof extra.p === 'number' ? extra.p : own ? (EVENT_CHANCE[ev] || 0) * tier.chance : replyChance(r, extra);
    if (!(rng01() < p)) return;
    if (own ? !ownLeft(b, r) : r.answers >= REPLY_MAX) return;
    const delay = extra.delay != null ? extra.delay : 0;
    r.queue.push({
        ev,
        own,
        at: b.t + delay,
        born: b.t + delay,
        first: b.t,
        card: extra.card || '',
        them: extra.them,
        hold: !!extra.hold
    });
}

function pointsOf(m) {
    return (m && Array.isArray(m.points)) ? m.points : [];
}






function foeFor(game, st, s, prefer) {
    if (typeof prefer === 'number' && prefer !== s) return prefer;
    const pts = pointsOf(game.match);
    const others = rivals(game, st, s);
    if (!others.length) return -1;
    const humans = others.filter((x) => st.humans.includes(x));
    const rest = others.filter((x) => !st.humans.includes(x));
    const pool = humans.length && (!rest.length || rng01() < FOE_HUMAN) ? humans : rest;
    return pool.sort((a, c) => (pts[c] | 0) - (pts[a] | 0))[0];
}


function snapshot(game) {
    const m = game.match;
    const P = game.players || [];
    return {
        state: game.state,
        points: pointsOf(m).slice(),
        cards: P.map((p) => ((p && p.cards) || []).length),
    };
}

function watchMatch(game, b, st) {
    const m = game.match;
    const cur = snapshot(game);
    const prev = b.prev;
    b.prev = cur;
    if (!prev || !m) return;
    const P = game.players || [];


    if (!b.started && !(game.versus && game.versus.active)) {
        b.started = true;
        for (const s of st.bots) offer(game, b, s, 'start', {
            delay: 0.6 + rng01() * 2.2,
            them: foeFor(game, st, s)
        });
    }





    const ltm = ltmOfGame(game);
    const picks = ltm !== 'pickenemy' && ltm !== 'gungame';
    for (let s = 0; picks && s < cur.cards.length; s++) {
        if (!((cur.cards[s] | 0) > (prev.cards[s] | 0))) continue;
        const ids = cardIdsOf(P[s]);
        const card = ids[ids.length - 1];
        if (!card || isCurseId(card)) continue;
        if (st.bots.includes(s)) offer(game, b, s, 'pick_you', {
            card,
            delay: 0.5 + rng01(),
            them: foeFor(game, st, s)
        });
        else if (st.humans.includes(s)) {



            const pool = st.bots.filter((x) => !mates(game, x, s));
            if (!pool.length) continue;
            const bs = pool[Math.floor(rng01() * pool.length) % pool.length];
            offer(game, b, bs, 'pick_them', {
                card,
                them: s,
                delay: 0.7 + rng01() * 1.2
            });
        }
    }


    if (prev.state !== 'roundEnd' && cur.state === 'roundEnd') {
        const winners = m.meta ?
            (Array.isArray(m.lastRoundWinners) ? m.lastRoundWinners.slice() : []) :
            (typeof m.lastKillWinner === 'number' && m.lastKillWinner >= 0 ? [m.lastKillWinner] : []);
        let pointMoved = false;
        for (let s = 0; s < cur.points.length; s++)
            if ((cur.points[s] | 0) > (prev.points[s] | 0)) pointMoved = true;


        const kind = m.meta ? (m.battleOnly ? 'battle' : 'round') : pointMoved ? 'round' : 'battle';
        b.pointEnd = kind === 'round';
        if (winners.length) {
            for (const s of st.bots) {
                const won = winners.includes(s);
                const them = won ? foeFor(game, st, s) : winners.find((w) => w !== s);
                offer(game, b, s, `${won ? 'won' : 'lost'}_${kind}`, {
                    them,
                    delay: ROUND_HOLD + 0.3 + rng01() * 0.8,
                    hold: true
                });
            }
        }
        if (pointMoved) watchLead(game, b, st, cur.points);
    }


    if (prev.state !== 'matchEnd' && cur.state === 'matchEnd') {
        const w = typeof m.winner === 'number' ? m.winner : -1;
        const rq = m.rageQuit;
        for (const s of st.bots) {
            const r = botRec(game, b, s);

            const keep = (e) => !e.hold && e.ev !== 'lead' && e.ev !== 'comeback';
            r.queue = r.queue.filter(keep);
            r.later = r.later.filter(keep);
            if (rq && rq.slot === s) continue;
            if (w < 0) continue;
            const won = w === s || mates(game, w, s);
            offer(game, b, s, won ? 'won_match' : 'lost_match', {
                them: won ? foeFor(game, st, s) : w,
                delay: 0.8 + rng01() * 1.5
            });
        }
    }
}

function watchLead(game, b, st, pts) {
    for (const s of st.bots) {
        const others = rivals(game, st, s);
        if (!others.length) continue;
        const best = Math.max(...others.map((x) => pts[x] | 0));
        const diff = (pts[s] | 0) - best;
        const L = b.lead[s] || (b.lead[s] = {
            said: false,
            wasDown: false
        });
        if (diff <= -2) L.wasDown = true;
        if (diff >= 2 && !L.said) {
            L.said = true;
            offer(game, b, s, 'lead', {
                them: foeFor(game, st, s),
                delay: ROUND_HOLD + 1 + rng01(),
                hold: true
            });
        }
        if (diff === 0 && L.wasDown) {
            L.wasDown = false;
            offer(game, b, s, 'comeback', {
                them: foeFor(game, st, s),
                delay: ROUND_HOLD + 1 + rng01(),
                hold: true
            });
        }
    }
}


function answerer(game, b, bots) {
    const w = bots.map((s) => Math.max(0.05, botRec(game, b, s).tier.reply));
    let x = rng01() * w.reduce((a, c) => a + c, 0);
    for (let i = 0; i < bots.length; i++) {
        x -= w[i];
        if (x < 0) return bots[i];
    }
    return bots[bots.length - 1];
}


function onLine(game, line) {
    const b = game.banter;
    if (!b || b.off || !b.live) return;
    const st = b.live;
    const low = line.x.toLowerCase();
    const named = (s) => {
        const n = (botRec(game, b, s).name || '').toLowerCase();
        return n.length >= 3 && low.includes(n);
    };
    const fromBot = st.bots.includes(line.s);
    let who;
    if (fromBot) {

        who = st.bots.filter((s) => s !== line.s && named(s));
    } else if (st.humans.includes(line.s)) {
        who = st.bots.slice();
        if (who.length > 1) {

            const hit = who.filter(named);
            who = hit.length ? hit : [answerer(game, b, who)];
        }
    } else return;
    const sure = !fromBot && asksIfBot(line.x);
    const direct = !fromBot && isDirect(line.x);
    for (const s of who) {
        const r = botRec(game, b, s);

        r.queue = r.queue.filter((e) => e.ev !== 'reply');
        r.later = r.later.filter((e) => e.ev !== 'reply');
        offer(game, b, s, 'reply', {
            them: line.s,
            delay: 0.4 + rng01() * 0.9,
            x: line.x,
            bot: fromBot,
            p: fromBot ? BOT_REPLY_CHANCE : undefined,
            sure,
            direct: direct || (!fromBot && named(s)),
        });
    }
}

function matchContext(game) {
    const m = game.match;
    const net = game.net;
    const P = game.players || [];
    const pts = {};
    const cards = {};
    const v = game.versus;
    const slots = (v && Array.isArray(v.slots) && v.slots.length) ? v.slots : P.map((_, i) => i);
    for (const s of slots) {
        pts[s] = pointsOf(m)[s] | 0;
        cards[s] = cardIdsOf(P[s]).slice(-12);
    }
    return {
        pts,
        cards,
        to: m ? (m.meta ? m.firstTo | 0 : m.pointsToWin | 0) : 0,
        rounds: m && m.meta && !m.firstTo ? m.roundsTotal | 0 : 0,
        lang: currentLang(),
        fresh: !!(net && net.intro > 0),
    };
}


function liveFor(game, b, ev, s) {
    return ev === 'reply' ? !!FIGHT[game.state] && !down(game, s) : inPlay(game, b);
}

function ask(game, b, s, r, e) {
    const net = game.net;
    if (typeof net.botSay !== 'function') return false;
    const q = ++b.q;

    const frame = {
        q,
        s,
        ev: e.ev,
        them: typeof e.them === 'number' && e.them >= 0 ? e.them : undefined,
        ...matchContext(game),
        v: BANTER_V
    };
    if (e.card) frame.card = e.card;


    if (liveFor(game, b, e.ev, s) || (e.ev === 'reply' && FIGHT[game.state])) frame.play = 1;


    if (e.own) {
        r.own++;
        b.own++;
        r.ownAt = b.t;
        b.ownAt = b.t;
    } else r.answers++;
    r.busy = true;
    b.asks.set(q, {
        slot: s,
        at: b.t,
        e
    });
    net.botSay(frame);
    return true;
}

function pump(game, b) {
    for (const k in b.bots) {
        const s = k | 0;
        const r = b.bots[k];

        if (r.later.length && FIGHT[game.state] && down(game, s)) releaseBot(b, r);
        if (!r.queue.length) continue;



        let wait = false;
        for (const e of r.queue) {
            if (e.at > b.t || e.go !== undefined || NEVER_WAITS[e.ev] || !liveFor(game, b, e.ev, s)) continue;
            e.go = ahead(game, b.live, s) || rng01() < IN_PLAY_CHANCE;
            if (!e.go) wait = true;
        }
        if (wait) {
            r.later.push(...r.queue.filter((e) => e.go === false && e.ev === 'reply'));
            r.queue = r.queue.filter((e) => e.go !== false);
            if (!r.queue.length) continue;
        }

        r.queue = r.queue.filter((e) => b.t - e.born <= (STALE[e.ev] || STALE_OTHER));
        if (r.busy || !r.queue.length) continue;
        let best = null;
        for (const e of r.queue) {
            if (e.at > b.t) continue;
            if (!best || (PRIORITY[e.ev] || 0) > (PRIORITY[best.ev] || 0)) best = e;
        }
        if (!best) continue;
        const end = !!END[best.ev];
        if (b.t - r.lastAt < (best.own && !end ? OWN_AFTER : URGENT_GAP)) continue;
        if (best.own) {


            if (!ownLeft(b, r)) {
                r.queue = r.queue.filter((e) => e !== best);
                continue;
            }
            if (!end && b.t - r.ownAt < r.tier.gap) continue;
            if (b.t - b.ownAt < (end ? END_GAP : ROOM_GAP)) continue;
            r.queue = r.queue.filter((e) => e !== best);
        } else {
            if (r.answers >= REPLY_MAX) {
                r.queue = r.queue.filter((e) => e !== best);
                continue;
            }

            r.queue = r.queue.filter((e) => e !== best && !e.own);
        }
        ask(game, b, s, r, best);
    }
}





export function receiveBotSay(game, msg) {
    const b = game.banter;
    if (!b || !msg || typeof msg.q !== 'number') return;
    const a = b.asks.get(msg.q);
    if (!a) return;
    b.asks.delete(msg.q);
    const r = b.bots[a.slot];
    if (!r) return;
    r.busy = false;
    if (msg.ok) {
        r.said++;
        r.lastAt = b.t;
        r.run = a.e.own ? 0 : r.run + 1;
        return;
    }


    if (a.e.own) {
        r.own = Math.max(0, r.own - 1);
        b.own = Math.max(0, b.own - 1);
    } else r.answers = Math.max(0, r.answers - 1);
    if (msg.no === 'host' || msg.no === 'off' || msg.no === 'room') {
        b.off = true;
    } else if (msg.no === 'limit' || msg.no === 'busy') {


        if (URGENT[a.e.ev]) {
            r.lastAt = Math.max(r.lastAt, b.t - URGENT_GAP + 1.5);
            r.queue.push({ ...a.e,
                at: b.t + 1.5
            });
        }
    }
}


export function updateBanter(game, rdt) {
    const b = banterOf(game);
    b.t += rdt || 0;
    const net = game.net;
    const playing = !!(game.online && net && net.playing && net.chatCap && net.slot >= 0);
    if (!playing || !chatEnabled(game) || (game.match && game.match.sandbox)) {
        if (b.key) reset(b, '');
        b.live = null;
        return;
    }
    if (!b.unsub) b.unsub = onChatLine(game, (line) => onLine(game, line));
    const key = `${net.code || ''}:${net.seed >>> 0}`;
    if (key !== b.key) reset(b, key);
    const st = seats(game);
    b.live = null;
    if (!st || !st.bots.length || b.off || !amHost(game, st)) return;

    for (const k in b.bots)
        if (!st.bots.includes(k | 0)) delete b.bots[k];
    b.live = st;
    watchMatch(game, b, st);

    const fight = !!FIGHT[game.state];
    if (b.fight && !fight) release(b);
    b.fight = fight;
    b.play = inPlay(game, b);

    for (const [q, a] of b.asks) {
        if (b.t - a.at > ANSWER_WAIT) {
            b.asks.delete(q);
            const r = b.bots[a.slot];
            if (r) r.busy = false;
        }
    }
    pump(game, b);
}


export function _banter(game) {
    return game.banter || null;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

































import {
    startPick,
    updatePick,
    pickLimitSecs,
    autoCardFor
} from './cardpick.js';
import {
    applyPicked
} from './cardresolve.js';
import {
    awaySecs
} from './afk.js';
import {
    CARDS
} from '../combat/cards.js';
import {
    mulberry32
} from '../shared.js';
import {
    contentLevel
} from './update.js';
import {
    track
} from '../analytics.js';


export const FASTPICK_CV = 8;

export const REVEAL_SECS = 1.5;


const GRACE = 12;
const ANIM = 2.2;




export const AWAY_WAIT = 4;

let urlOff = null;

function urlDisabled() {
    if (urlOff !== null) return urlOff;
    urlOff = false;

    if (typeof process !== 'undefined' && process.env && process.env.BLOB_FASTPICK === '0') return (urlOff = true);
    try {
        if (typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
            urlOff = new URLSearchParams(location.search).get('fastpick') === '0';
        }
    } catch (e) {
        urlOff = false;
    }
    return urlOff;
}

function netOf(game) {
    return (game && game.online && game.net && game.net.playing) ? game.net : null;
}

let CARD_BY_ID = null;
export function paCard(id) {
    if (!CARD_BY_ID) {
        CARD_BY_ID = new Map();
        for (const c of CARDS)
            if (c && c.id) CARD_BY_ID.set(c.id, c);
    }
    return CARD_BY_ID.get(id) || null;
}


export function paSeed(seed, slot, k) {
    let h = (seed >>> 0) ^ Math.imul((slot | 0) + 1, 0x9e3779b1) ^ Math.imul((k | 0) + 1, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
    return (h ^ (h >>> 16)) >>> 0;
}






export function pickAllWanted(game, queue) {
    if (!netOf(game) || urlDisabled()) return false;
    if (contentLevel(game) < FASTPICK_CV) return false;
    const m = game.match;
    if (m && m.sandbox) return false;
    const gone = (game.net && game.net.departed) || {};
    const seats = new Set();
    for (const s of queue)
        if (!gone[s]) seats.add(s);
    return seats.size > 1;
}

function newPa(seed, order) {
    const per = {};
    const got = {};
    for (const s of order) {
        per[s] = (per[s] | 0) + 1;
        got[s] = got[s] || [];
    }
    return {
        seed: seed >>> 0,
        order: order.slice(),
        per,
        got,
        opened: 0,
        t: 0,
        list: null,
        res: null,
        reveal: null
    };
}






export function beginPickAll(game, m, queue) {
    const at = (i) => (game.players && game.players[i]) || null;
    const gone = (game.net && game.net.departed) || {};
    const order = [];
    for (const s of queue) {
        const p = at(s);
        if (!p || gone[s]) continue;
        if ((p.pickSkip | 0) > 0) {
            p.pickSkip = (p.pickSkip | 0) - 1;
            if (game.events) game.events.emit('pickSkipped', {
                player: p
            });
            continue;
        }
        order.push(s);
        if ((p.pickTwo | 0) > 0) {
            p.pickTwo = (p.pickTwo | 0) - 1;
            order.push(s);
            if (game.events) game.events.emit('pickDoubled', {
                player: p
            });
        }
    }
    m.pickQueue = [];
    if (!order.length) return false;
    m.picker = -1;
    m.pa = newPa((game.rng() * 0x100000000) >>> 0, order);
    const net = netOf(game);
    if (net) net.barrier();
    openOwn(game, m);
    track('pick_all', {
        seats: Object.keys(m.pa.per).length,
        picks: order.length
    });
    return true;
}


export function applyPaFlow(game, m, f) {
    const seed = (f.pa.seed >>> 0);
    if (!m.pa || m.pa.seed !== seed) {
        m.pa = newPa(seed, Array.isArray(f.pa.order) ? f.pa.order.map((v) => v | 0) : []);
        m.picker = -1;
        openOwn(game, m);
    }
    if (Array.isArray(f.pl) && !m.pa.list) startReveal(game, m, f.pl);
}


function mySlot(game) {
    const net = netOf(game);
    return net ? net.slot | 0 : -1;
}







function openOwn(game, m) {
    const pa = m.pa;
    const me = mySlot(game);
    const k = pa.opened;
    if (me < 0 || !pa.per[me] || k >= pa.per[me] || pa.list) {
        game.pick = null;
        return;
    }
    pa.opened = k + 1;
    const s = paSeed(pa.seed, me, k);
    const count = pickCountOf(m);
    const pk = startPick(game, me, count, mulberry32(s), s, {
        extra: pa.got[me].slice()
    });
    pk.pa = true;
    pk.paK = k;
    pk.paOf = pa.per[me];
    pk.paLock = (card) => ownLocked(game, m, pk, card);
}

function pickCountOf(m) {
    const c = m.meta && (m.meta.pickCount | 0);
    return c >= 3 && c <= 8 ? c : 5;
}


function ownLocked(game, m, pk, card) {
    const pa = m.pa;
    if (!pa || pa.list || !card) return;
    const me = pk.player;
    const got = pa.got[me] || (pa.got[me] = []);
    if (got.length >= (pa.per[me] | 0)) return;
    got.push(card.id);
    const net = netOf(game);
    if (net) {
        try {
            net.send({
                k: 'pick',
                cardId: card.id,
                n: pk.paK | 0
            });
        } catch (e) {}
    }
}





export function lockOwnPa(game, card) {
    const pk = game.pick;
    const m = game.match;
    if (!pk || !pk.pa || !m || !m.pa || pk.locked || pk.done || !card) return false;
    const i = pk.hand.findIndex((c) => c && c.id === card.id);
    if (i >= 0) pk.cursor = i;
    pk.locked = true;
    pk.flourishT = 0;
    if (pk.paLock) pk.paLock(card);
    return true;
}






export function paRemote(game, from, cardId) {
    const m = game.match;
    const pa = m && m.pa;
    if (!pa) return false;
    if (pa.list) return true;
    const s = from | 0;
    if (!pa.per[s]) return true;
    const got = pa.got[s] || (pa.got[s] = []);
    if (got.length >= pa.per[s]) return true;
    if (!paCard(cardId)) return true;
    got.push(String(cardId));


    const pk = game.pick;
    if (pk && pk.pa && pk.player === s && !pk.locked && !pk.done) {
        const i = pk.hand.findIndex((c) => c && c.id === cardId);
        if (i >= 0) pk.cursor = i;
        pk.locked = true;
        pk.flourishT = 0;
    }
    return true;
}





export function tickPickAll(game, m, rdt, master) {
    const pa = m.pa;
    if (!pa) return null;
    pa.t += rdt;
    if (pa.reveal) {
        pa.reveal.t += rdt;
        return master && pa.reveal.t >= REVEAL_SECS ? 'spawn' : null;
    }
    if (game.pick) {
        updatePick(game);
        if (game.pick && game.pick.pa && game.pick.done) openOwn(game, m);
    }
    if (master && allIn(game, m)) {
        startReveal(game, m, canonicalList(pa));
        return 'reveal';
    }
    return null;
}


function allIn(game, m) {
    const pa = m.pa;
    const me = mySlot(game);
    const gone = (game.net && game.net.departed) || {};
    for (const k of Object.keys(pa.per)) {
        const s = k | 0;
        const need = pa.per[s];
        const have = (pa.got[s] || []).length;
        if (s === me) {

            if (have < need || game.pick) return false;
            continue;
        }
        if (have >= need || gone[s]) continue;
        const away = awaySecs(game, s);
        const limit = away >= 0 && away >= AWAY_WAIT ? AWAY_WAIT : need * (pickLimitSecs(game) + ANIM) + GRACE;
        if (pa.t < limit) return false;
        fillPicks(game, m, s);
    }
    return true;
}






function fillPicks(game, m, s) {
    const pa = m.pa;
    const got = pa.got[s] || (pa.got[s] = []);
    const count = pickCountOf(m);
    while (got.length < (pa.per[s] | 0)) {
        let card = null;
        try {
            card = autoCardFor(game, s, count, paSeed(pa.seed, s, got.length), got.slice());
        } catch (e) {
            card = null;
        }
        if (!card) break;
        got.push(card.id);
    }
}


function canonicalList(pa) {
    const used = {};
    const list = [];
    for (const s of pa.order) {
        const k = used[s] | 0;
        used[s] = k + 1;
        const id = (pa.got[s] || [])[k];
        if (id) list.push([s, id, k]);
    }
    return list;
}





function startReveal(game, m, list) {
    const pa = m.pa;
    pa.list = list.map((e) => [e[0] | 0, String(e[1]), e[2] | 0]);
    pa.res = [];
    game.pick = null;
    const P = game.players || [];
    for (const [s, id, k] of pa.list) {
        const p = P[s];
        const card = paCard(id);
        if (!p || !card) continue;
        let res = null;
        try {
            res = applyPicked(game, p, card, {
                seed: paSeed(pa.seed, s, k),
                player: s
            });
        } catch (e) {
            res = null;
        }
        pa.res.push({
            s,
            card: (res && res.card) || card,
            offered: card
        });
    }
    pa.reveal = {
        t: 0
    };
}
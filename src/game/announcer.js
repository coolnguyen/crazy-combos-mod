/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






































import {
    LINES
} from './tutorial/script.js';
import {
    soundAudible
} from './sound.js';

const BASE = 'assets/voice/';










const MUTED = true;






const CQ_DIST = 260;


const LAND_ABOVE = 40;
const LAND_BELOW = 420;

const LAND_X = 180;

const LAND_VY = 140;







const MIN_GAP = 0.45;











export const CALLS = [{
        id: 'koFirst',
        when: (c) => c.firstKill
    },
    {
        id: 'koDouble',
        when: (c) => c.myStreak >= 2
    },
    {
        id: 'koDisgrace',
        when: (c) => c.landing
    },
    {
        id: 'koDogfight',
        when: (c) => c.closeQuarters
    },
];




export function pickCall(c, lastId) {
    for (let i = 0; i < CALLS.length; i++) {
        let ok = false;
        try {
            ok = !!CALLS[i].when(c);
        } catch (e) {
            ok = false;
        }
        if (!ok) continue;
        return CALLS[i].id === lastId ? null : CALLS[i].id;
    }
    return null;
}


function gap(a, b) {
    if (!a || !b) return Infinity;
    return Math.hypot((a.x || 0) - (b.x || 0), (a.y || 0) - (b.y || 0));
}










export function buildCall(e, st, me, twoPlayer) {
    const ev = e || {};
    const target = ev.target || null;
    const attacker = ev.attacker || null;
    const vi = target && typeof target.index === 'number' ? target.index | 0 : -1;
    const ai = attacker && attacker !== target && typeof attacker.index === 'number' ?
        attacker.index | 0 : -1;




    const killer = ai >= 0 ? ai : (twoPlayer && vi >= 0 ? 1 - vi : -1);
    const selfInflicted = ai < 0;

    const kills = (st.kills | 0) + 1;
    const streakN = st.streakSide === killer ? (st.streakN | 0) + 1 : 1;




    const dy = attacker && target ? (target.y || 0) - (attacker.y || 0) : 0;
    const dx = attacker && target ? Math.abs((target.x || 0) - (attacker.x || 0)) : Infinity;
    const landing = !selfInflicted &&
        dy >= LAND_ABOVE && dy <= LAND_BELOW &&
        dx <= LAND_X &&
        (attacker.vy || 0) >= LAND_VY;

    return {
        victim: vi,
        killer,
        selfInflicted,
        involvesMe: vi === me || killer === me,
        kills,
        firstKill: kills === 1,
        streakSide: killer,
        streakN,

        myStreak: killer === me ? streakN : 0,
        landing,
        closeQuarters: !selfInflicted && gap(attacker, target) <= CQ_DIST,
    };
}



function meSlot(game) {
    const net = game && game.net;
    if (net && net.playing && typeof net.slot === 'number' && net.slot >= 0) return net.slot;
    return 0;
}






function smithTalking(game) {
    return !!(game && (game.tutorial || game.mentor));
}






function inRealMatch(game) {
    const m = game && game.match;
    if (!m) return false;
    if (m.sandbox) return false;
    const s = m.state;
    return s === 'fighting' || s === 'roundEnd';
}



function freshState() {
    return {
        kills: 0,
        streakSide: -1,
        streakN: 0,
        lastId: null,
        since: MIN_GAP,
        wired: false,
        playing: null,
        shouts: 0,
        scored: 0,
    };
}







export function initAnnouncer(game) {
    if (!game) return null;
    let a = game.announcer;
    if (!a) {
        a = freshState();
        game.announcer = a;
    }
    if (!a.wired && game.events && typeof game.events.on === 'function') {
        a.wired = true;
        game.events.on('kill', (e) => onKill(game, e));
    }
    return a;
}









const els = new Map();

function elementFor(id) {
    if (typeof Audio === 'undefined') return null;
    if (els.has(id)) return els.get(id);
    let el = null;
    try {
        el = new Audio(`${BASE}${id}.mp3`);
        el.preload = 'auto';
    } catch (e) {
        el = null;
    }
    els.set(id, el);
    return el;
}


function audible(game) {
    if (MUTED) return false;
    if (typeof Audio === 'undefined') return false;

    try {
        if (!soundAudible()) return false;
    } catch (e) {}
    const au = game && game.audio;
    if (!au) return true;
    if (au.hushed) return false;
    return au.dead !== true && au.unlocked !== false;
}


export function shout(game, id) {
    const a = game && game.announcer;
    if (!a || !(id in LINES)) return false;
    a.lastId = id;
    a.since = 0;
    a.playing = id;
    a.shouts++;
    if (!audible(game)) return true;
    const el = elementFor(id);
    if (!el) return true;
    for (const other of els.values()) {
        if (other && other !== el) {
            try {
                other.pause();
            } catch (e) {}
        }
    }
    try {
        el.pause();
        el.currentTime = 0;
        const p = el.play();

        if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
    return true;
}

function onKill(game, e) {
    const a = game && game.announcer;
    if (!a) return;
    if (smithTalking(game) || !inRealMatch(game)) return;
    if (a.since < MIN_GAP) return;

    const c = buildCall(e, a, meSlot(game), (game.players || []).length <= 2);


    a.kills = c.kills;
    a.streakSide = c.streakSide;
    a.streakN = c.streakN;



    if (!c.involvesMe) return;

    const id = pickCall(c, a.lastId);
    if (id) shout(game, id);
}












export function updateAnnouncer(game) {
    const a = game && game.announcer;
    if (!a) return;
    a.since += (game.time && game.time.realDt) || 0;

    const m = game.match;
    if (!m) return;

    const points = m.points || [];
    const half = m.half || [];
    let total = 0;
    for (let i = 0; i < points.length; i++) total += points[i] | 0;
    for (let i = 0; i < half.length; i++) total += half[i] | 0;


    if ((total === 0 && a.scored > 0) || m.state === 'menu') forget(a);
    a.scored = total;
}


function forget(a) {
    a.kills = 0;
    a.streakSide = -1;
    a.streakN = 0;
    a.lastId = null;
}


export function stopAnnouncer(game) {
    const a = game && game.announcer;
    if (a) a.playing = null;
    for (const el of els.values()) {
        if (el) {
            try {
                el.pause();
                el.currentTime = 0;
            } catch (e) {}
        }
    }
}


export function _resetAudioCache() {
    els.clear();
}
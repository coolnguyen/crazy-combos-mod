/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






































import {
    t,
    upper
} from '../i18n.js';
import {
    lsGet,
    lsSet
} from '../render/quality.js';
import {
    isFirstTo,
    longestMatch,
    FIRST_MIN
} from './winrule.js';

export const G_NONE = 0,
    G_WEAK = 1,
    G_OK = 2,
    G_STRONG = 3;



export const W_WEAK = 10,
    W_OK = 4.5;

export const FPS_WEAK = 40,
    FPS_OK = 52;


export const CAPS = {
    [G_WEAK]: [0, 0, 99, 0, 0, 0, 0],
    [G_OK]: [0, 0, 99, 99, 99, 99, 16],
};


const LOAD_PER_PLAYER = 0.35,
    LOAD_PER_CARD = 0.006;

const TIER_LOAD = [1.25, 1.25, 1];

const KEY = 'br_devgrade';
const MATCHES = 5;
const MAX_AGE_MS = 30 * 86400e3;
export const GRADE_MIN_S = 20;
const SMALL_N = 2;


const W_BINS = new Uint16Array(256);
const F_BINS = new Uint16Array(128);
const TIER_S = new Float64Array(3);
let frames = 0,
    fightS = 0,
    lastAt = 0,
    prevState = '';
let sumN = 0,
    sumK = 0,
    loadN = 0,
    loadT = 0;
let grade = -1;

function median(bins, scale) {
    let half = 0;
    for (let i = 0; i < bins.length; i++) half += bins[i];
    half /= 2;
    let acc = 0;
    for (let i = 0; i < bins.length; i++) {
        acc += bins[i];
        if (acc >= half) return (i + 0.5) * scale;
    }
    return bins.length * scale;
}

function resetMatch() {
    W_BINS.fill(0);
    F_BINS.fill(0);
    TIER_S.fill(0);
    frames = 0;
    fightS = 0;
    sumN = 0;
    sumK = 0;
    loadN = 0;
    loadT = 0;
}


export function noteDevWork(game, workMs) {
    const now = performance.now();
    const dt = lastAt ? (now - lastAt) / 1000 : 0;
    lastAt = now;
    const state = game.state;
    if (state === 'fighting' && dt > 0 && dt < 0.5 && !(typeof document !== 'undefined' && document.hidden)) {
        W_BINS[Math.min(255, (workMs * 4) | 0)]++;
        F_BINS[Math.min(127, (dt * 1000) | 0)]++;
        const tier = game.res ? game.res.tier | 0 : 2;
        TIER_S[tier < 0 || tier > 2 ? 2 : tier] += dt;
        frames++;
        fightS += dt;

        loadT -= dt;
        if (loadT <= 0) {
            loadT = 1;
            let n = 0,
                k = 0;
            const ps = game.players || [];
            for (let i = 0; i < ps.length; i++) {
                const p = ps[i];
                if (!p) continue;
                n++;
                k += p.cards ? p.cards.length : 0;
            }
            if (n) {
                sumN += n;
                sumK += k / n;
                loadN++;
            }
        }
    }
    if (state !== prevState) {
        if (state === 'matchEnd' || state === 'menu') flushMatch();
        prevState = state;
    }
}


export function loadFactor(n, k) {
    return 1 + LOAD_PER_PLAYER * Math.max(0, n - 2) + LOAD_PER_CARD * Math.max(0, k - 2) * n / 2;
}

function flushMatch() {
    if (fightS < GRADE_MIN_S || !loadN) {
        resetMatch();
        return;
    }
    const work = median(W_BINS, 0.25),
        dtMs = median(F_BINS, 1);
    const n = sumN / loadN,
        k = sumK / loadN;
    let tier = 2;
    for (let i = 0; i < 3; i++)
        if (TIER_S[i] > TIER_S[tier]) tier = i;
    const w = work / loadFactor(n, k) / TIER_LOAD[tier];
    const rec = {
        w: Math.round(w * 100) / 100,
        f: Math.round(1000 / Math.max(1, dtMs)),
        n: Math.round(n),
        at: Date.now()
    };
    resetMatch();
    const o = readStore();
    o.m.push(rec);
    while (o.m.length > MATCHES) o.m.shift();
    o.g = gradeOf(o.m);
    grade = o.g;
    try {
        lsSet(KEY, JSON.stringify(o));
    } catch (e) {}
}

function readStore() {
    try {
        const o = JSON.parse(lsGet(KEY) || 'null');
        if (o && Array.isArray(o.m)) {
            const cut = Date.now() - MAX_AGE_MS;
            o.m = o.m.filter((r) => r && r.at > cut && r.w > 0 && r.f > 0).slice(-MATCHES);
            return o;
        }
    } catch (e) {}
    return {
        m: [],
        g: 0
    };
}

function med(a) {
    if (!a.length) return 0;
    const s = a.slice().sort((x, y) => x - y);
    const h = s.length >> 1;
    return s.length & 1 ? s[h] : (s[h - 1] + s[h]) / 2;
}


export function gradeOf(list, nav) {
    if (!list || !list.length) return G_NONE;
    const w = med(list.map((r) => r.w));
    let g = w >= W_WEAK ? G_WEAK : w >= W_OK ? G_OK : G_STRONG;
    const small = list.filter((r) => r.n <= SMALL_N);
    if (small.length) {
        const f = med(small.map((r) => r.f));
        if (f < FPS_WEAK) g = G_WEAK;
        else if (f < FPS_OK && g > G_OK) g = G_OK;
    }
    const nv = nav || (typeof navigator !== 'undefined' ? navigator : {});
    const cores = nv.hardwareConcurrency | 0,
        mem = +nv.deviceMemory || 0;
    if (g === G_STRONG && ((cores > 0 && cores <= 2) || (mem > 0 && mem <= 2))) g = G_OK;
    return g;
}


export function deviceGrade() {
    if (grade < 0) {
        const f = urlGrade();
        grade = f >= 0 ? f : gradeOf(readStore().m);
    }
    return grade;
}


function urlGrade() {
    try {
        if (typeof location === 'undefined') return -1;
        const h = location.hostname;
        if (h !== 'localhost' && h !== '127.0.0.1') return -1;
        const v = new URLSearchParams(location.search).get('devgrade');
        return v !== null && /^[0-3]$/.test(v) ? +v : -1;
    } catch (e) {
        return -1;
    }
}


export function setDeviceGradeForTest(g) {
    grade = g | 0;
}



export function lateCards(n, rounds) {
    return 2 + Math.ceil(rounds * (n - 1) / n);
}

function fits(g, n, rounds) {
    if (g === G_STRONG || g === G_NONE) return true;
    const cap = CAPS[g] && CAPS[g][n];
    return !!cap && lateCards(n, rounds) <= cap;
}


export function maxPlayersFor(g, rounds) {
    for (let n = 6; n >= 2; n--)
        if (fits(g, n, rounds)) return n;
    return 0;
}


export function maxRoundsFor(g, n) {
    for (let r = 50; r >= 3; r--)
        if (fits(g, n, r)) return r;
    return 0;
}



export const advice = {
    who: '',
    rec: '',
    seats: false,
    rounds: false,
    grade: 0,
    tip: '',
    weak: new Uint8Array(8),
    tag: new Array(8).fill(''),
};
let _sig = '';

function whoOne(name, mine) {
    return mine ? t('YOUR DEVICE MAY STRUGGLE') : t("{name}'S DEVICE MAY STRUGGLE", {
        name: upper(name)
    });
}






export function buildAdvice(meta, members, mySlot, tipOk) {
    const n = meta ? meta.maxPlayers | 0 : 0;

    const first = isFirstTo(meta),
        teams = !!meta && meta.mode === 'teams';
    const target = meta ? meta.rounds | 0 : 0;
    const rounds = first ? longestMatch(target, n, teams) : target;
    let sig = n + ':' + rounds + ':' + (first ? 'f' : 'm') + ':' + mySlot + ':' + (tipOk ? 1 : 0) + ':' + t('PLAYERS');
    for (let i = 0; i < members.length; i++) {
        const m = members[i];
        sig += '|' + m.slot + ',' + (m.dg | 0) + ',' + m.name;
    }
    if (sig === _sig) return advice;
    _sig = sig;
    advice.who = '';
    advice.rec = '';
    advice.seats = false;
    advice.rounds = false;
    advice.tip = '';
    advice.grade = 0;
    advice.weak.fill(0);
    for (let i = 0; i < 8; i++) advice.tag[i] = '';
    if (n < 2 || rounds < 1) return advice;

    let worst = G_STRONG,
        count = 0,
        name = '',
        mine = false;
    for (let i = 0; i < members.length; i++) {
        const m = members[i],
            g = m.dg | 0;
        if (g < G_WEAK || g > G_OK || fits(g, n, rounds)) continue;
        const s = m.slot & 7;
        advice.weak[s] = 1;
        advice.tag[s] = whoOne(m.name, m.slot === mySlot);
        if (g < worst) {
            worst = g;
            count = 0;
        }
        if (g === worst) {
            count++;
            name = m.name;
            mine = m.slot === mySlot;
        }
    }
    if (!count) return advice;
    const maxN = maxPlayersFor(worst, rounds);
    let maxR = maxRoundsFor(worst, n);

    if (first) maxR = Math.floor((maxR - 1) / (teams ? 2 : Math.max(2, n))) + 1;
    advice.seats = maxN >= 2 && maxN < n;
    advice.rounds = first ? maxR >= FIRST_MIN && maxR < target : maxR >= 3 && maxR < rounds;
    if (!advice.seats && !advice.rounds) {

        advice.weak.fill(0);
        for (let i = 0; i < 8; i++) advice.tag[i] = '';
        return advice;
    }
    advice.grade = worst;
    advice.who = count > 1 ? t("{n} PLAYERS' DEVICES MAY STRUGGLE", {
        n: count
    }) : whoOne(name, mine);
    advice.rec = first ?
        (advice.seats && advice.rounds ? t('RECOMMENDED: UP TO {p} PLAYERS OR FIRST TO {r}', {
                p: maxN,
                r: maxR
            }) :
            advice.seats ? t('RECOMMENDED: UP TO {n} PLAYERS', {
                n: maxN
            }) :
            t('RECOMMENDED: FIRST TO {n} OR FEWER', {
                n: maxR
            })) :
        advice.seats && advice.rounds ? t('RECOMMENDED: UP TO {p} PLAYERS OR {r} ROUNDS', {
            p: maxN,
            r: maxR
        }) :
        advice.seats ? t('RECOMMENDED: UP TO {n} PLAYERS', {
            n: maxN
        }) :
        t('RECOMMENDED: UP TO {n} ROUNDS', {
            n: maxR
        });
    if (mySlot >= 0 && advice.weak[mySlot & 7] && tipOk) advice.tip = t('TRY QUALITY LOW AND ARENA VIEW IN SETTINGS');
    return advice;
}
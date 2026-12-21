/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




















import {
    expected,
    ladderOf
} from './botladder.js';
import {
    clamp
} from '../shared.js';

export const MM_DEFAULTS = {
    V2_CV: 48,
    T_ROOKIE: 0.65,
    T_VET: 0.60,
    ROOKIE_IDX: 10,
    GAIN: 0.6,
    PRIOR: 4,
    P_MIN: 0.45,
    P_MAX: 0.90,
    CALIB: 45,
    SIGMA: 60,
    SIGMA_CAP: 150,
    BREATHER: 0.08,
    SHARK: 0.04,
    SHARK_IDX: 15,
    P_BOUNCE: 0.80,
    P_RESCUE: 0.90,
    RETURN_MS: 12 * 3600_000,
    RETURN_P: 0.05,

    MINP_ROOKIE: 0.45,
    MINP_BOUNCE: 0.50,
    MINP_NORMAL: 0.35,
    MINP_HOT: 0.20,
    RTT_SOFT: 140,
    RTT_HARD: 180,

    ROOKIE_GAP: 150,
    ABOVE_LADDER: 1385,
    SLAM: 3,
    QUIT_HUMAN_N: 2,
    QUIT_HUMAN_OF: 5,
    QUIT_COOL_MS: 15 * 60_000,
    THIN_N: 3,
    THIN_MS: 120_000,
    THIN_GAP: 300,
};


export function mmConfig(env = {}) {
    const cfg = { ...MM_DEFAULTS
    };
    for (const k of Object.keys(MM_DEFAULTS)) {
        const raw = env['MM_' + k];
        if (raw === undefined || raw === null || raw === '') continue;
        const n = Number(raw);
        if (Number.isFinite(n)) cfg[k] = n;
    }
    const pol = String(env.MM_POLICY || '').trim().toLowerCase();
    cfg.policy = ['shadow', 'on', 'ab'].includes(pol) ? pol : 'off';
    const pct = Number(env.MM_PCT);
    cfg.pct = Number.isFinite(pct) ? clamp(Math.round(pct), 0, 100) : 50;
    cfg.salt = String(env.MM_SALT || '');
    cfg.protect = String(env.MM_PROTECT || '').trim().toLowerCase() !== 'off';
    return cfg;
}




export function devKey(self) {
    if (!self) return '';
    let a = '';
    for (const t of self) {
        if (typeof t !== 'string') continue;
        if (t.startsWith('d:')) return t;
        if (!a && t.startsWith('a:')) a = t;
    }
    return a;
}

function fnv1a(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
}


function h53(str, seed) {
    let h1 = 0xdeadbeef ^ seed,
        h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
        const ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}





export function armOf(key, cfg) {
    if (!key || cfg.policy === 'off') return '';
    if (cfg.policy === 'shadow') return 'sh';
    if (cfg.policy === 'on') return 'v2';
    return fnv1a(cfg.salt + ':' + key) % 100 < cfg.pct ? 'v2' : 'ctl';
}








export function mmHash(key, salt) {
    if (!key || !salt) return '';
    const a = h53('mm|' + salt + '|' + key, 11).toString(16).padStart(14, '0');
    return a.slice(-12);
}



export function newMemory(now) {
    return {
        n: 0,
        res: [],
        elo: 0,
        form: '',
        at: now,
        pend: null,
        sew: [],
        hq: [],
        lastQuitAt: 0,
    };
}

const RES_MAX = 10;

function pushRes(rec, r) {
    rec.res.push(r);
    if (rec.res.length > RES_MAX) rec.res.splice(0, rec.res.length - RES_MAX);
}


export function noteSeat(rec, {
    opp = 0,
    eased = false,
    human = false,
    sew = false,
    now = Date.now()
} = {}) {
    rec.n++;
    rec.pend = {
        opp: opp | 0,
        e: !!eased,
        h: !!human,
        at: now,
        left: 0
    };
    if (sew) rec.sew.push(rec.n);
    if (rec.sew.length > 8) rec.sew.splice(0, rec.sew.length - 8);
}


export function noteResult(rec, {
    w,
    m = 0,
    quit = false
} = {}, cfg = MM_DEFAULTS, now = Date.now()) {
    const p = rec.pend;
    if (!p) return null;
    rec.pend = null;
    const r = {
        w: quit ? 0 : (w ? 1 : 0),
        m: Math.max(0, Math.min(9, Math.abs(m | 0))),
        h: p.h ? 1 : 0,
        e: p.e ? 1 : 0,
        q: quit ? 1 : 0
    };
    pushRes(rec, r);
    if (p.h) {
        rec.hq.push(quit ? 1 : 0);
        if (rec.hq.length > cfg.QUIT_HUMAN_OF) rec.hq.splice(0, rec.hq.length - cfg.QUIT_HUMAN_OF);
    }
    if (quit) rec.lastQuitAt = now;
    return r;
}


export function noteLeft(rec, now = Date.now()) {
    if (rec.pend && !rec.pend.left) rec.pend.left = now;
}









export function marginFromDelta(delta, elo, opp, won, fm = 99) {
    const base = Math.abs((won ? 1 : 0) - expected(elo, opp));
    const d = Math.abs(delta);
    if (!(base > 0.02) || !d) return 0;
    const ks = fm < 10 ? [
        [48, 3],
        [48, 1]
    ] : fm < 30 ? [
        [48, 1],
        [32, 1]
    ] : [
        [32, 1],
        [24, 1]
    ];
    let best = 0;
    for (const [K, P] of ks) {
        const f = d / (K * P * base);
        if (f < 0.9 || f > 1.6) continue;
        const m = clamp(Math.round(8 * Math.min(f, 1.5) - 7), 1, 5);
        if (!best || m < best) best = m;
    }
    return best;
}











export function inferLast(rec, q, cfg = MM_DEFAULTS, now = Date.now()) {
    const p = rec.pend;
    if (!p) return null;
    const oldF = rec.form || '',
        newF = q.form || '';
    const grew = (x) => (oldF + x).slice(-8) === newF && newF !== '' && (oldF.length < 8 ? newF.length === oldF.length + 1 : true);
    let won = null;
    if (newF !== oldF || (rec.elo && q.elo !== rec.elo)) {
        if (grew('W') && !grew('L')) won = true;
        else if (grew('L') && !grew('W')) won = false;
        else if (oldF.length === 8 && newF.length === 8 && newF.slice(0, 7) === oldF.slice(1)) won = newF.endsWith('W');
        if (won === null) {
            rec.pend = null;
            return null;
        }
        if ((won && q.elo < rec.elo) || (!won && q.elo > rec.elo)) {
            rec.pend = null;
            return null;
        }
        const m = p.opp ? marginFromDelta(q.elo - rec.elo, rec.elo, p.opp, won, q.fm) : 0;
        return noteResult(rec, {
            w: won,
            m
        }, cfg, now);
    }
    if (p.left) {
        if (!p.e) return noteResult(rec, {
            w: false,
            quit: true
        }, cfg, now);
        if (p.left - p.at < 150_000) return noteResult(rec, {
            w: false,
            quit: true
        }, cfg, now);
        return noteResult(rec, {
            w: true
        }, cfg, now);
    }
    return null;
}








export function matchIndex(q, rec) {
    if (!q.np && !q.intro && Number.isInteger(q.fm) && q.fm >= 3) return {
        idx: q.fm + 1,
        sure: true
    };
    if (q.np && !q.ew && !q.intro) return {
        idx: 3,
        sure: true
    };
    if (q.np || q.intro) return rec ? {
        idx: 1 + Math.min(2, rec.n),
        sure: true
    } : {
        idx: 1,
        sure: false
    };
    return rec ? {
        idx: rec.n + 1,
        sure: false
    } : {
        idx: 11,
        sure: false
    };
}


function history(rec, form) {
    if (rec && rec.res.length >= 2) return rec.res.map((r) => (r.w ? 'W' : 'L')).join('');
    return String(form || '');
}

function tail(s, ch) {
    let n = 0;
    for (let i = s.length - 1; i >= 0 && s[i] === ch; i--) n++;
    return n;
}






export function sewAllowed(rec, idx, below = false) {
    if (!rec) return true;
    const next = rec.n + 1;
    if (rec.sew.length && rec.sew[rec.sew.length - 1] === rec.n) return false;
    const recent = rec.sew.filter((x) => x > next - 5).length;
    return idx <= 10 || below ? recent < 2 : recent < 1;
}





export function playerState(q, rec, cfg = MM_DEFAULTS, now = Date.now()) {
    const {
        idx,
        sure
    } = matchIndex(q, rec);
    const rookie = idx <= cfg.ROOKIE_IDX;
    const T = rookie ? cfg.T_ROOKIE : cfg.T_VET;
    const h = history(rec, q.form);
    const n = h.length;
    let W = 0;
    for (const ch of h)
        if (ch === 'W') W++;
    const rhat = (W + cfg.PRIOR * T) / (n + cfg.PRIOR);
    const tailL = tail(h, 'L'),
        tailW = tail(h, 'W');
    const last = rec && rec.res.length ? rec.res[rec.res.length - 1] : null;
    const quitLast = !!(last && last.q);
    const slam = !!(last && !last.w && !last.q && last.m >= cfg.SLAM);
    const hq = rec ? rec.hq : [];
    let quits = 0;
    for (const x of hq) quits += x;
    const quitter = quits >= cfg.QUIT_HUMAN_N && rec && now - rec.lastQuitAt < cfg.QUIT_COOL_MS;
    const returning = !!(rec && rec.at && now - rec.at > cfg.RETURN_MS);

    let st = 'normal';
    if (idx >= 3 && (quitLast || tailL >= 3 || (rookie && tailL >= 2))) st = 'rescue';
    else if (idx >= 3 && (slam || tailL >= 2)) st = 'bounce';
    else if (tailW >= 5 || (n >= 4 && rhat > T + 0.15)) st = 'hot2';
    else if (tailW >= 3) st = 'hot';

    let p = clamp(T + cfg.GAIN * (T - rhat), cfg.P_MIN, cfg.P_MAX);
    if (st === 'rescue') p = cfg.P_RESCUE;
    else if (st === 'bounce') p = Math.max(p, cfg.P_BOUNCE);
    else if (st === 'hot') p = T - 0.08;
    else if (st === 'hot2') p = T - 0.15;
    if (returning && st !== 'rescue') p += cfg.RETURN_P;
    p = clamp(p, cfg.P_MIN, cfg.P_MAX);

    const minP = rookie ? cfg.MINP_ROOKIE :
        st === 'bounce' || st === 'rescue' ? cfg.MINP_BOUNCE :
        st === 'hot' || st === 'hot2' ? cfg.MINP_HOT :
        cfg.MINP_NORMAL;
    const rttSoft = rookie || st === 'bounce' || st === 'rescue';
    const rttCap = rttSoft ? cfg.RTT_SOFT : cfg.RTT_HARD;
    return {
        idx,
        sure,
        rookie,
        T,
        rhat,
        n,
        tailL,
        tailW,
        slam,
        quitLast,
        quitter,
        returning,
        st,
        p,
        minP: Math.max(minP, rookie && st === 'bounce' ? cfg.MINP_BOUNCE : 0),
        rttCap,
        rttSoft,
        elo: q.elo | 0,
        ew: !!q.ew,
        intro: !!q.intro,
        rx: !!q.rx,
        sewOk: (q.cv | 0) >= cfg.V2_CV && sewAllowed(rec, idx, expected((q.elo || 1000) + cfg.CALIB, ladderOf(!!q.rx)[0].elo) < p - 0.10),
    };
}











export function searchPlan(ps, ctx = {}, cfg = MM_DEFAULTS) {
    const protect = cfg.protect !== false;
    if (ps.idx <= 1) return {
        human: 'none',
        wait: 'intro',
        why: 'm1'
    };
    if (ps.idx === 2) return {
        human: 'rookie',
        wait: ctx.rookieSeen ? 'rookie' : 'intro',
        why: 'm2'
    };
    if (ps.ew) return {
        human: 'none',
        wait: 'intro',
        why: 'ew'
    };
    if (ps.st === 'rescue') return {
        human: protect ? 'none' : 'open',
        wait: 'rescue',
        why: 'rescue'
    };
    if (ps.quitter && protect) return {
        human: 'none',
        wait: ctx.thin ? 'thin' : 'base',
        why: 'quitter'
    };
    if (ctx.thin) return {
        human: 'open',
        wait: 'thin',
        why: ps.st
    };
    if (ps.elo >= cfg.ABOVE_LADDER || ps.st === 'hot' || ps.st === 'hot2') return {
        human: 'open',
        wait: 'long',
        why: ps.st
    };
    return {
        human: 'open',
        wait: 'base',
        why: ps.st
    };
}


export function waitMs(kind, t, rng = Math.random) {
    const u = (a, b) => a + Math.floor(rng() * (b + 1));
    const q = t.quickMs,
        j = t.quickJitter;
    switch (kind) {
        case 'intro':
            return u(t.introMs, t.introJitter);
        case 'rookie':
            return u(Math.round(t.introMs * 2), t.introJitter);
        case 'rescue':
            return u(Math.round(q / 2), Math.round(q * 0.4));
        case 'thin':
            return u(Math.round(q * 0.7), Math.round(q * 0.3));
        case 'long':
            return u(Math.round(q * 1.5), j);
        default:
            return u(q, j);
    }
}

















export function pairOk(a, b, gap, cfg = MM_DEFAULTS, rttMax = undefined) {
    const A = a.mm,
        B = b.mm;
    if (!A && !B) return true;
    const protect = cfg.protect !== false;
    if ((A && A.plan.human === 'none') || (B && B.plan.human === 'none')) return false;
    const rookieOk = (X, Y) => {
        if (!X || X.plan.human !== 'rookie') return true;
        return !!(Y && Y.ps.sure && Y.ps.idx >= 2 && Y.ps.idx <= 3 && gap <= cfg.ROOKIE_GAP);
    };
    if (!rookieOk(A, B) || !rookieOk(B, A)) return false;
    const dial = Number.isFinite(rttMax) ? Math.max(0, rttMax) : null;
    const capOf = (X) => dial === null ? (X ? X.ps.rttCap : cfg.RTT_HARD) :
        X && X.ps.rttSoft ? Math.round(dial * cfg.RTT_SOFT / cfg.RTT_HARD) : dial;
    const cap = Math.min(capOf(A), capOf(B));
    if (cap && a.rtt && b.rtt && a.rtt + b.rtt > cap) return false;
    if (!protect) return true;

    const fresh = (X) => X && X.ps.sure && X.ps.idx <= 3;
    if (fresh(A) && fresh(B)) return true;
    const ea = a.elo || 1000,
        eb = b.elo || 1000;
    if (A && expected(ea, eb) < A.ps.minP) return false;
    if (B && expected(eb, ea) < B.ps.minP) return false;
    return true;
}



function gauss(r) {
    let u = 0;
    while (u <= 1e-12) u = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}


export function eloForP(elo, p, cfg = MM_DEFAULTS) {
    return elo + cfg.CALIB - 400 * Math.log10(p / (1 - p));
}








export function botPlan(ps, cfg = MM_DEFAULTS, rng = Math.random) {
    const r = typeof rng === 'function' ? rng : Math.random;
    const elo = ps.elo || 1000;
    const ladder = ladderOf(!!ps.rx);
    const eloOf = (i) => (ladder.find((x) => x.index === i) || ladder[0]).elo;
    const pOf = (i) => expected(elo + cfg.CALIB, eloOf(i));
    const bottom = ladder[0].index;
    const nearest = (t) => ladder.reduce((b, x) => (Math.abs(x.elo - t) < Math.abs(b.elo - t) ? x : b)).index;
    if (ps.st === 'rescue') {
        if (ps.sewOk) return {
            index: Math.max(0, Math.min(2, nearest(eloForP(elo, cfg.P_RESCUE, cfg)))),
            sew: 1,
            why: 'rescue',
            pExp: 0.95
        };
        return {
            index: bottom,
            sew: 0,
            why: 'rescue',
            pExp: pOf(bottom)
        };
    }
    let p = ps.p;
    let why = ps.st;

    const u = r();
    const breather = ps.st === 'normal' ? cfg.BREATHER : 0;
    const shark = ps.st !== 'bounce' && ps.idx >= cfg.SHARK_IDX && ps.rhat >= ps.T && ps.tailW >= 1 ?
        (ps.st === 'hot2' ? cfg.SHARK * 2.5 : cfg.SHARK) : 0;
    let target;
    if (u < breather) {
        target = elo + cfg.CALIB - 300 - r() * 120;
        why = 'breather';
    } else if (u < breather + shark) {
        target = elo + cfg.CALIB + 230 + r() * 120;
        why = 'shark';
    } else {
        target = eloForP(elo, p, cfg) + clamp(gauss(r) * cfg.SIGMA, -cfg.SIGMA_CAP, cfg.SIGMA_CAP);
    }
    const index = nearest(target);
    const pExp = pOf(index);


    if (why !== 'shark' && why !== 'breather' && pOf(bottom) < p - 0.10 && ps.sewOk) {
        return {
            index: Math.max(0, Math.min(index, 2)),
            sew: 1,
            why: 'floor',
            pExp: 0.95
        };
    }
    return {
        index,
        sew: 0,
        why,
        pExp
    };
}
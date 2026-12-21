/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    happytime
} from '../sdk.js';
import {
    grantCp
} from './cp.js';
import {
    pickChallenges,
    slotTiers,
    DAY_SLOTS,
    tierTarget,
    tierCp,
    tierOk,
    CP_DEFAULTS
} from './dailyday.js';
import {
    t
} from '../i18n.js';
import {
    todayKey,
    msToReset,
    dailyToday
} from './dailyfeed.js';
import {
    streakView
} from './dailygift.js';
import {
    weeklyAdd
} from './weeklies.js';

const KEY = 'br_dailies';






const POOL = [{
        id: 'kills',
        metric: 'kills',
        text: (n) => t('GET {n} KILLS', {
            n
        })
    },
    {
        id: 'wins',
        metric: 'wins',
        text: (n) => (n === 1 ? t('WIN 1 MATCH') : t('WIN {n} MATCHES', {
            n
        }))
    },
    {
        id: 'matches',
        metric: 'matches',
        text: (n) => (n === 1 ? t('FINISH 1 MATCH') : t('FINISH {n} MATCHES', {
            n
        }))
    },
    {
        id: 'rounds',
        metric: 'rounds',
        text: (n) => t('WIN {n} ROUNDS', {
            n
        })
    },
    {
        id: 'parries',
        metric: 'parries',
        text: (n) => t('BLOCK {n} BULLETS', {
            n
        })
    },
    {
        id: 'picks',
        metric: 'picks',
        text: (n) => t('PICK {n} CARDS', {
            n
        })
    },
    {
        id: 'hits',
        metric: 'hits',
        text: (n) => t('LAND {n} HITS', {
            n
        })
    },
    {
        id: 'damage',
        metric: 'damage',
        text: (n) => t('DEAL {n} DAMAGE', {
            n
        })
    },
];

let st = null;
const toasts = [];


function todayOf() {
    return todayKey();
}




const FLUSH_MS = 3000;
let dirty = false;
let flushTimer = null;

function flush() {
    if (flushTimer) {
        clearTimeout(flushTimer);
        flushTimer = null;
    }
    if (!dirty || !st) return;
    dirty = false;
    saveSetJson(KEY, st);
}

function markDirty() {
    dirty = true;
    if (flushTimer) return;
    flushTimer = setTimeout(flush, FLUSH_MS);
    if (flushTimer && typeof flushTimer.unref === 'function') flushTimer.unref();
}
try {
    if (typeof document !== 'undefined' && document.addEventListener) {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) flush();
        });
    }
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('pagehide', flush);
} catch (e) {}


function feedPicks() {
    let list = [];
    try {
        list = (dailyToday().challenges || []).filter((c) => c && POOL.some((p) => p.id === c.id));
    } catch (e) {
        list = [];
    }
    if (list.length !== 3) list = pickChallenges(todayOf()).map((id) => ({
        id,
        target: 0
    }));

    const auto = slotTiers(list.map((c) => c.id), DAY_SLOTS);
    return list.map((c, i) => {
        const tier = c.tier ? tierOk(c.tier) : auto[i];
        return {
            id: c.id,
            target: c.target | 0,
            tier,
            cp: c.cp >= 0 ? c.cp | 0 : tierCp('day', tier)
        };
    });
}


function feedCpAll() {
    let n = null;
    try {
        n = dailyToday().cpAll;
    } catch (e) {
        n = null;
    }
    return n != null && n >= 0 ? n | 0 : CP_DEFAULTS.dailyAll;
}

function state() {
    const today = todayOf();
    if (st && st.day === today) {


        if (st.local && !st.prog.some((v) => v > 0)) {
            let fb = true;
            try {
                fb = !!dailyToday().fallback;
            } catch (e) {
                fb = true;
            }
            if (!fb) {
                const picks = feedPicks();
                st.ids = picks.map((p) => p.id);
                st.targets = picks.map((p) => p.target | 0);
                st.tiers = picks.map((p) => p.tier);
                st.cps = picks.map((p) => p.cp);
                st.cpAll = feedCpAll();
                st.local = false;
                saveSetJson(KEY, st);
            }
        }
        return st;
    }
    const saved = st || saveGetJson(KEY, null);
    const picks = feedPicks();
    const base = {
        day: today,
        ids: picks.map((p) => p.id),
        targets: picks.map((p) => p.target | 0),
        tiers: picks.map((p) => p.tier),
        cps: picks.map((p) => p.cp),
        cpAll: feedCpAll(),
        allPaid: false,
        prog: [0, 0, 0],
        done: [false, false, false],
        streak: 0,
        lastClear: '',
        cleared: 0,
        local: (() => {
            try {
                return !!dailyToday().fallback;
            } catch (e) {
                return true;
            }
        })(),
    };
    if (saved && typeof saved === 'object') {
        base.streak = saved.streak | 0;
        base.lastClear = typeof saved.lastClear === 'string' ? saved.lastClear : '';
        base.cleared = saved.cleared | 0;
        if (saved.day === today && Array.isArray(saved.ids) && saved.ids.length === 3) {


            base.ids = saved.ids.slice();
            base.targets = Array.isArray(saved.targets) ? saved.targets.map((v) => v | 0) : [0, 0, 0];

            if (Array.isArray(saved.tiers) && saved.tiers.length === 3) {
                base.tiers = saved.tiers.map(tierOk);
                base.cps = Array.isArray(saved.cps) ? saved.cps.map((v) => Math.max(0, v | 0)) : base.tiers.map((x) => tierCp('day', x));
                base.cpAll = saved.cpAll >= 0 ? saved.cpAll | 0 : base.cpAll;
                base.allPaid = !!saved.allPaid;
            } else {
                base.tiers = ['medium', 'medium', 'medium'];
                base.cps = base.tiers.map((x) => tierCp('day', x));
                base.targets = base.ids.map((id, i) => base.targets[i] || OLD_TARGET[id] || 0);
                base.allPaid = !!(saved.done && saved.done.length === 3 && saved.done.every(Boolean));
            }
            base.local = !!saved.local;
        }
        if (saved.day === today && Array.isArray(saved.prog) && Array.isArray(saved.done)) {
            for (let i = 0; i < 3; i++) {
                base.prog[i] = Math.max(0, saved.prog[i] | 0);
                base.done[i] = !!saved.done[i];
            }
        }
    }
    st = base;
    dirty = false;
    saveSetJson(KEY, st);
    return st;
}


const OLD_TARGET = {
    kills: 8,
    wins: 2,
    matches: 3,
    rounds: 6,
    parries: 4,
    picks: 6,
    hits: 40,
    damage: 1500
};

function defOf(id) {
    return POOL.find((p) => p.id === id) || POOL[0];
}

function tierOf(s, i) {
    return tierOk(s.tiers && s.tiers[i]);
}

function cpOf(s, i) {
    return s.cps && s.cps[i] >= 0 ? s.cps[i] | 0 : tierCp('day', tierOf(s, i));
}

function targetOf(s, i) {
    return (s.targets && s.targets[i] > 0) ? s.targets[i] : tierTarget('day', s.ids[i], tierOf(s, i));
}


function payCp(n, from, meta) {
    if (!(n > 0)) return '';
    try {
        grantCp(n, from, {
            menu: true
        }, meta);
    } catch (e) {}
    return t('+{n} STARS', {
        n
    });
}


export function dailyAdd(metric, n = 1) {
    if (!(n > 0)) return;

    try {
        weeklyAdd(metric, n);
    } catch (e) {}
    const s = state();
    let changed = false,
        completed = false;
    for (let i = 0; i < 3; i++) {
        const def = defOf(s.ids[i]);
        if (def.metric !== metric || s.done[i]) continue;
        const target = targetOf(s, i);
        s.prog[i] = Math.min(target, s.prog[i] + Math.round(n));
        changed = true;
        if (s.prog[i] >= target) {
            s.done[i] = true;
            completed = true;
            const tier = tierOf(s, i);
            const got = payCp(cpOf(s, i), 'daily', {
                id: s.ids[i],
                tier
            });
            toasts.push({
                text: def.text(target),
                sub: t('DAILY CHALLENGE COMPLETE'),
                t: 0,
                pack: '',
                got
            });
            if (s.done[0] && s.done[1] && s.done[2]) {
                s.lastClear = s.day;
                s.cleared++;
                let n = 0;
                try {
                    n = streakView().n;
                } catch (e) {
                    n = 0;
                }
                let bonus = '';
                if (!s.allPaid) {
                    s.allPaid = true;
                    bonus = payCp(s.cpAll >= 0 ? s.cpAll : CP_DEFAULTS.dailyAll, 'dailyAll', {
                        id: 'all',
                        tier: ''
                    });
                }
                toasts.push({
                    text: t('ALL DAILIES CLEARED'),
                    sub: n > 1 ? t('{n} DAY STREAK — SEE YOU TOMORROW', {
                        n
                    }) : t('SEE YOU TOMORROW'),
                    t: 0,
                    pack: '',
                    got: bonus
                });
                try {
                    happytime();
                } catch (e) {}
            }
        }
    }
    if (!changed) return;
    if (completed) {
        dirty = true;
        flush();
    } else markDirty();
}


export function dailyList() {
    const s = state();
    return s.ids.map((id, i) => {
        const def = defOf(id);
        const target = targetOf(s, i);
        return {
            id,
            text: def.text(target),
            prog: s.prog[i],
            target,
            done: s.done[i],
            tier: tierOf(s, i),
            cp: cpOf(s, i)
        };
    });
}


export function dailyBonus() {
    const s = state();
    return {
        cp: s.cpAll >= 0 ? s.cpAll | 0 : CP_DEFAULTS.dailyAll,
        paid: !!s.allPaid
    };
}


export function dailyStreak() {
    try {
        return streakView().n;
    } catch (e) {
        return 0;
    }
}


export function dailyResetIn() {
    try {
        return msToReset() / 1000;
    } catch (e) {
        return 0;
    }
}


export function pushDailyToast(text, sub, pack = '', got = '') {
    toasts.push({
        text,
        sub,
        t: 0,
        pack,
        got
    });
}


export function dailyToasts() {
    return toasts;
}







export function pushToast(o) {
    if (!o || !o.text) return;
    toasts.push({
        text: String(o.text),
        sub: String(o.sub || ''),
        t: 0,
        pack: o.pack || '',
        got: o.got || ''
    });
}
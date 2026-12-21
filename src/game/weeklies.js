/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    grantPack,
    packById
} from './cardshop.js';
import {
    grantCp
} from './cp.js';
import {
    gunById
} from '../combat/guns.js';
import {
    t
} from '../i18n.js';
import {
    track
} from '../analytics.js';
import {
    weekOf,
    dayAdd,
    localDayEnd,
    pickWeekly,
    WEEKLY_DEFAULTS,
    WEEKLY_REWARD,
    weeklyIdOk,
    slotTiers,
    WEEK_SLOTS,
    tierTarget,
    tierCp,
    tierOk,
    CP_DEFAULTS
} from './dailyday.js';
import {
    todayKey,
    dailyToday,
    serverNow
} from './dailyfeed.js';
import {
    pushToast
} from './dailies.js';

const KEY = 'br_weekly';


function textOf(id, n) {
    switch (id) {
        case 'wins':
            return n === 1 ? t('WIN 1 MATCH') : t('WIN {n} MATCHES', {
                n
            });
        case 'matches':
            return n === 1 ? t('FINISH 1 MATCH') : t('FINISH {n} MATCHES', {
                n
            });
        case 'kills':
            return t('GET {n} KILLS', {
                n
            });
        case 'rounds':
            return t('WIN {n} ROUNDS', {
                n
            });
        case 'parries':
            return t('BLOCK {n} BULLETS', {
                n
            });
        case 'picks':
            return t('PICK {n} CARDS', {
                n
            });
        case 'hits':
            return t('LAND {n} HITS', {
                n
            });
        case 'damage':
            return t('DEAL {n} DAMAGE', {
                n
            });
        case 'ltm':
            return t('PLAY {n} LIMITED TIME MATCHES', {
                n
            });
        default:
            {
                const m = /^gunkills:(.+)$/.exec(id);
                const g = m && gunById(m[1]);
                return g ? t('GET {n} KILLS WITH THE {gun}', {
                    n,
                    gun: t(g.name)
                }) : t('GET {n} KILLS', {
                    n
                });
            }
    }
}

function defaultTarget(id, tier) {
    return tierTarget('week', id, tier) || WEEKLY_DEFAULTS[id] || (/^gunkills:/.test(id) ? 30 : 10);
}


function withTiers(list) {
    const auto = slotTiers(list.map((x) => x.id), WEEK_SLOTS);
    return list.map((x, i) => {
        const tier = x.tier ? tierOk(x.tier) : auto[i];
        return {
            id: x.id,
            target: x.target > 0 ? x.target | 0 : 0,
            tier,
            cp: x.cp >= 0 ? x.cp | 0 : tierCp('week', tier)
        };
    });
}


function weekRules() {
    const key = weekOf(todayKey());
    let w = null;
    try {
        const d = dailyToday();
        w = d.weekly && d.weekly[key];
    } catch (e) {
        w = null;
    }
    const tasks = w && Array.isArray(w.tasks) ? w.tasks.filter((x) => x && weeklyIdOk(x.id)) : [];
    if (tasks.length === 5) {
        return {
            key,
            tasks: withTiers(tasks),
            cpAll: w.cpAll >= 0 ? w.cpAll | 0 : CP_DEFAULTS.weeklyAll,
            chest: packById(w.chest) ? w.chest : WEEKLY_REWARD.chest,
            fallback: false,
        };
    }
    return {
        key,
        tasks: withTiers(pickWeekly(key).map((id) => ({
            id,
            target: 0
        }))),
        cpAll: CP_DEFAULTS.weeklyAll,
        chest: WEEKLY_REWARD.chest,
        fallback: true,
    };
}

let st = null;

function save() {
    saveSetJson(KEY, st);
}

function state() {
    const r = weekRules();
    if (st && st.week === r.key) {

        if (st.local && !r.fallback && !st.prog.some((v) => v > 0)) {
            st.ids = r.tasks.map((x) => x.id);
            st.targets = r.tasks.map((x) => x.target);
            st.tiers = r.tasks.map((x) => x.tier);
            st.cps = r.tasks.map((x) => x.cp);
            st.cpAll = r.cpAll;
            st.chest = r.chest;
            st.local = false;
            save();
        }
        return st;
    }
    const saved = st || saveGetJson(KEY, null);
    if (saved && saved.week === r.key && Array.isArray(saved.ids) && saved.ids.length === 5) {
        const tiered = Array.isArray(saved.tiers) && saved.tiers.length === 5;
        const ids = saved.ids.slice();

        const tiers = tiered ? saved.tiers.map(tierOk) : ids.map(() => 'medium');
        st = {
            week: r.key,
            ids,
            targets: ids.map((id, i) => ((saved.targets || [])[i] | 0) || (tiered ? 0 : WEEKLY_DEFAULTS[id] || 0)),
            tiers,
            cps: tiered && Array.isArray(saved.cps) ? saved.cps.map((v) => Math.max(0, v | 0)) : tiers.map((x) => tierCp('week', x)),
            cpAll: saved.cpAll >= 0 ? saved.cpAll | 0 : r.cpAll,
            prog: [0, 1, 2, 3, 4].map((i) => Math.max(0, (saved.prog || [])[i] | 0)),
            done: [0, 1, 2, 3, 4].map((i) => !!(saved.done || [])[i]),
            chest: saved.chest || r.chest,
            paid: !!saved.paid,
            local: !!saved.local,
        };
        return st;
    }
    st = {
        week: r.key,
        ids: r.tasks.map((x) => x.id),
        targets: r.tasks.map((x) => x.target),
        tiers: r.tasks.map((x) => x.tier),
        cps: r.tasks.map((x) => x.cp),
        cpAll: r.cpAll,
        prog: [0, 0, 0, 0, 0],
        done: [false, false, false, false, false],
        chest: r.chest,
        paid: false,
        local: r.fallback,
    };
    save();
    return st;
}


function gotText(tier) {
    const pk = tier && packById(tier);
    return pk ? t('+1 {pack}', {
        pack: t(pk.name)
    }) : '';
}

function tierOf(s, i) {
    return tierOk(s.tiers && s.tiers[i]);
}

function cpOf(s, i) {
    return s.cps && s.cps[i] >= 0 ? s.cps[i] | 0 : tierCp('week', tierOf(s, i));
}

function targetOf(s, i) {
    return s.targets[i] > 0 ? s.targets[i] : defaultTarget(s.ids[i], tierOf(s, i));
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


export function weeklyAdd(metric, n = 1) {
    if (!(n > 0)) return;
    let s;
    try {
        s = state();
    } catch (e) {
        return;
    }
    let changed = false;
    for (let i = 0; i < 5; i++) {
        if (s.ids[i] !== metric || s.done[i]) continue;
        const target = targetOf(s, i);
        const before = s.prog[i];
        s.prog[i] = Math.min(target, before + Math.round(n));
        changed = true;
        if (before < target / 2 && s.prog[i] >= target / 2 && s.prog[i] < target) {
            try {
                track('weekly_progress', {
                    id: metric,
                    prog: s.prog[i],
                    target,
                    half: 1
                });
            } catch (e) {}
        }
        if (s.prog[i] >= target) {
            s.done[i] = true;
            const tier = tierOf(s, i);
            const got = payCp(cpOf(s, i), 'weekly', {
                id: metric,
                tier
            });
            const nDone = s.done.filter(Boolean).length;
            try {
                track('weekly_progress', {
                    id: metric,
                    prog: target,
                    target,
                    done: nDone,
                    tier
                });
            } catch (e) {}
            pushToast({
                text: textOf(metric, target),
                sub: t('WEEKLY CHALLENGE COMPLETE'),
                pack: '',
                got
            });
            if (nDone === 5 && !s.paid) {
                s.paid = true;
                const bonus = payCp(s.cpAll >= 0 ? s.cpAll : CP_DEFAULTS.weeklyAll, 'weeklyAll', {
                    id: 'all',
                    tier: ''
                });
                let chest = '';
                try {
                    if (grantPack(s.chest, true)) chest = s.chest;
                } catch (e) {}
                try {
                    track('weekly_done', {
                        week: s.week,
                        chest
                    });
                } catch (e) {}
                const gotChest = gotText(chest);
                pushToast({
                    text: t('ALL WEEKLY CHALLENGES DONE'),
                    sub: t('SEE YOU NEXT WEEK'),
                    pack: chest,
                    got: [bonus, gotChest].filter(Boolean).join(' · ')
                });
            }
        }
    }
    if (changed) save();
}


export function weeklyList() {
    const s = state();
    return s.ids.map((id, i) => {
        const target = targetOf(s, i);
        return {
            id,
            text: textOf(id, target),
            prog: s.prog[i],
            target,
            done: s.done[i],
            tier: tierOf(s, i),
            cp: cpOf(s, i)
        };
    });
}


export function weeklySummary() {
    const s = state();
    let endsIn = 0;
    try {
        endsIn = Math.max(0, localDayEnd(dayAdd(s.week, 6)) - serverNow());
    } catch (e) {
        endsIn = 0;
    }
    return {
        done: s.done.filter(Boolean).length,
        total: 5,
        cpAll: s.cpAll >= 0 ? s.cpAll | 0 : CP_DEFAULTS.weeklyAll,
        chest: s.chest,
        paid: s.paid,
        endsIn
    };
}


export function _resetWeekly(over = null) {
    st = null;
    saveSetJson(KEY, over || null);
    st = null;
}
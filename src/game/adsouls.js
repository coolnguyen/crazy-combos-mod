/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









import {
    adRules,
    adFailText,
    rewardedShown
} from './adrules.js';
import {
    canVideo,
    showRewarded,
    lastAdResult,
    afterAd
} from '../ads/ads.js';
import {
    addSouls,
    dayKey
} from './progression.js';
import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    track
} from '../analytics.js';
import {
    t
} from '../i18n.js';
import {
    payout
} from './payout.js';

const KEY = 'br_adsouls';

let rec = null;

function record() {
    if (!rec) {
        const o = saveGetJson(KEY, null);
        rec = {
            day: o && typeof o.day === 'string' ? o.day : '',
            n: o && typeof o.n === 'number' ? o.n : 0,
            at: o && typeof o.at === 'number' ? o.at : 0,
        };
    }
    return rec;
}


function today() {
    const r = record();
    const d = dayKey();
    if (r.day !== d) {
        r.day = d;
        r.n = 0;
    }
    return r;
}

let pending = false;


function rules() {
    return adRules().souls || {};
}


export function adSoulsAmount() {
    return Math.max(1, rules().amount | 0);
}


export function adSoulsOn() {
    if (!rewardedShown()) return false;
    const R = rules();
    if (R.on === false) return false;
    const r = today();
    if (R.dailyCap > 0 && r.n >= R.dailyCap) return false;
    if (R.cooldownSec > 0 && Date.now() - r.at < R.cooldownSec * 1000) return false;
    return true;
}


export function adSoulsRestSec() {
    const R = rules();
    if (!(R.cooldownSec > 0)) return 0;
    return Math.max(0, Math.ceil((record().at + R.cooldownSec * 1000 - Date.now()) / 1000));
}


export function adSoulsShown() {
    if (!rewardedShown()) return false;
    const R = rules();
    if (R.on === false) return false;
    return !(R.dailyCap > 0 && today().n >= R.dailyCap);
}


export function adSoulsLoading() {
    return pending;
}








export function adSoulsWatch(game, say, opts) {
    const o = opts || {};
    const done = (paid) => {
        try {
            if (o.done) o.done(!!paid);
        } catch (e) {}
    };
    if (pending || !adSoulsOn()) {
        done(false);
        return;
    }
    const placement = o.at === 'queue' ? 'q_souls' : 'souls';
    if (!canVideo('rewarded', placement)) {
        sfx(game, 'dryFire');
        if (say) say(adFailText('unavailable'), true);
        done(false);
        return;
    }
    pending = true;
    showRewarded(placement).then((ok) => afterAd(() => {
        pending = false;
        if (!ok) {
            if (say) say(adFailText(lastAdResult()), true);
            done(false);
            return;
        }
        const n = adSoulsAmount();
        addSouls(n);
        const r = today();
        r.n += 1;
        r.at = Date.now();
        saveSetJson(KEY, r);

        payout({
            souls: n,
            from: 'ad',
            origin: o.origin || null
        });
        if (say) say(t('+{n} SOULS', {
            n
        }));
        try {
            track('ad_reward', o.at ? {
                p: 'souls',
                n,
                at: o.at
            } : {
                p: 'souls',
                n
            });
        } catch (e) {}
        done(true);
    }));
}

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}


export function _forgetAdSouls() {
    rec = null;
    pending = false;
}
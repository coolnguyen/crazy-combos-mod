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
    addCoins,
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
    payout
} from './payout.js';

const KEY = 'br_adcoins';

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
    return adRules().coins || {};
}


export function adCoinsAmount() {
    return Math.max(1, rules().amount | 0);
}


export function adCoinsRestSec() {
    const R = rules();
    if (!(R.cooldownSec > 0)) return 0;
    return Math.max(0, Math.ceil((record().at + R.cooldownSec * 1000 - Date.now()) / 1000));
}


export function adCoinsOn() {
    if (!rewardedShown()) return false;
    const R = rules();
    if (R.on === false) return false;
    if (R.dailyCap > 0 && today().n >= R.dailyCap) return false;
    return true;
}


export function adCoinsReady() {
    return adCoinsOn() && adCoinsRestSec() === 0;
}


export function adCoinsLoading() {
    return pending;
}








export function adCoinsWatch(game, say, opts) {
    const o = opts || {};
    const done = (paid) => {
        try {
            if (o.done) o.done(!!paid);
        } catch (e) {}
    };
    if (pending || !adCoinsReady()) {
        done(false);
        return;
    }
    const placement = o.at === 'queue' ? 'q_coins' : o.at === 'shop' ? 's_coins' : 'coins';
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
        const n = adCoinsAmount();
        addCoins(n);
        const r = today();
        r.n += 1;
        r.at = Date.now();
        saveSetJson(KEY, r);

        payout({
            coins: n,
            from: 'ad',
            origin: o.origin || null
        });
        try {
            track('ad_reward', o.at ? {
                p: 'coins',
                n,
                at: o.at
            } : {
                p: 'coins',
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


export function _forgetAdCoins() {
    rec = null;
    pending = false;
}
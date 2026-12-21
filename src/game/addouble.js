/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















import {
    adRules,
    matchesPlayed,
    adFailText,
    rewardedShown
} from './adrules.js';
import {
    canVideo,
    showRewarded,
    lastAdResult,
    afterAd,
    adBlocked
} from '../ads/ads.js';
import {
    addCoins
} from './progression.js';
import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    track
} from '../analytics.js';

const KEY = 'br_addouble';

let rec = null;

function record() {
    if (!rec) {
        const o = saveGetJson(KEY, null);
        rec = {
            m: o && typeof o.m === 'number' ? o.m : -1e9
        };
    }
    return rec;
}


function rules() {
    return adRules().double || {};
}

let lastDouble = null;








export function adDoubleOn(game, award) {
    if (!award || !award.a) return false;
    if (award.dbl && award.dbl.state === 'done') return true;
    if (!rewardedShown()) return false;
    const R = rules();
    if (R.on === false) return false;
    if (game && game.tutMatch) return false;
    if ((award.a.coinsGained | 0) <= 0) return false;
    const every = Math.max(0, R.everyMatches | 0);
    return matchesPlayed() - record().m >= every;
}


export function adDoubleState(award) {
    const d = award && award.dbl;
    if (d && (d.state === 'pending' || d.state === 'done')) return d.state;
    return adBlocked() ? 'blocked' : 'ready';
}


export function adDoublePending(award) {
    return !!(award && award.dbl && award.dbl.state === 'pending');
}


export function adDoubleNote(award, now) {
    const d = award && award.dbl;
    return d && d.note && now < d.noteUntil ? d.note : '';
}







export function adDoubleWatch(game, award) {
    if (!award || !award.a || !adDoubleOn(game, award)) return;
    const d = award.dbl || (award.dbl = {
        state: 'ready',
        base: 0,
        t0: 0,
        note: '',
        noteUntil: 0
    });
    if (d.state !== 'ready') return;
    const now = (award.t || 0);


    if (adBlocked() || !canVideo('rewarded', 'double')) {
        sfx(game, 'dryFire');
        d.note = adFailText('unavailable');
        d.noteUntil = now + 3;
        return;
    }
    d.state = 'pending';
    d.note = '';
    showRewarded('double').then((ok) => afterAd(() => {
        if (!ok) {
            d.state = 'ready';
            d.note = adFailText(lastAdResult());
            d.noteUntil = (award.t || 0) + 3;
            return;
        }
        const base = Math.max(0, award.a.coinsGained | 0);
        addCoins(base);
        const r = record();
        r.m = matchesPlayed();
        saveSetJson(KEY, r);
        d.state = 'done';
        d.base = base;
        d.t0 = award.t || 0;
        lastDouble = award;
        try {
            track('ad_reward', {
                p: 'double',
                n: base
            });
        } catch (e) {}
    }));
}





export function doubledJust(award) {
    return !!award && lastDouble === award;
}

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}


export function _forgetAdDouble() {
    rec = null;
    lastDouble = null;
}
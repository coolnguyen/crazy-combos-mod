/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */














import {
    isLocalHost
} from '../analytics.js';
import {
    adSettings,
    adBlocked,
    adsOn,
    hasVideo
} from '../ads/ads.js';
import {
    t
} from '../i18n.js';

export const AD_DEFAULTS = {
    banners: {


        at: {
            mm: 2,
            pick: {
                desktop: 2,
                tablet: 2,
                mobile: 0
            },
        },
        fromGame: 2,
        tutorial: false,
        inPlay: false,
        minAge: 0,

    },
    video: {



        fromGame: 1,
        tutorial: false,



        leave: ['again', 'auto', 'shop', 'menu'],


        carry: false,


        first: false,



        search: false,



        room: false,
    },
    pack: {


        on: true,
        ladder: ['basic', 'lucky', 'super'],
        everyMatches: 1,
    },
    double: {


        on: true,
        everyMatches: 1,
    },
    streak: {


        on: true,
    },
    coins: {

        on: true,
        amount: 20,
        cooldownSec: 0,
        dailyCap: 0,
    },
    queue: {



        on: true,
        maxPerSearch: 0,
    },
    souls: {
        on: true,
        amount: 10,
        cooldownSec: 0,
        dailyCap: 0,
    },
};


export function adRules() {
    return adSettings() || AD_DEFAULTS;
}

let graceFlag = null;

export function graceOff() {
    if (graceFlag === null) {
        try {
            graceFlag = isLocalHost(location.hostname, location.protocol) &&
                new URLSearchParams(location.search).get('adgrace') === '0';
        } catch (e) {
            graceFlag = false;
        }
    }
    return graceFlag;
}


export function graceSettings() {
    if (!graceOff()) return null;
    return {
        banners: {
            fromGame: 1,
            tutorial: true,
            minAge: 0,
            minAgeAt: null
        },
        video: {
            fromGame: 1,
            tutorial: true
        },
    };
}

let countMatches = () => 0;

export function setMatchCounter(fn) {
    if (typeof fn === 'function') countMatches = fn;
}


export function matchesPlayed() {
    try {
        return countMatches() | 0;
    } catch (e) {
        return 0;
    }
}






export function adBlockText() {
    return t('UNAVAILABLE WITH AN AD BLOCKER');
}


export function rewardedShown() {
    return adsOn() && (hasVideo('rewarded') || adBlocked());
}


export function adFailText(r) {
    if (adBlocked()) return adBlockText();
    return r === 'skipped' ? t('AD CLOSED EARLY · NO REWARD') : t('NO AD RIGHT NOW · TRY AGAIN LATER');
}
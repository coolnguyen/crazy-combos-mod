/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






















import {
    saveGet,
    saveSet
} from '../save.js';
import {
    sdkData,
    audioMutedBySdk
} from '../sdk.js';
import {
    sharedDancePlayer
} from '../audio/danceplayer.js';
import {
    t
} from '../i18n.js';

const KEY = 'br_sound';

const RECHECK_MS = 2000;

let on = null;
let missAt = -Infinity;

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());













export function soundOn() {
    if (on !== null) return on;
    const store = sdkData();
    const tm = now();
    if (!store && tm - missAt < RECHECK_MS) return true;
    let raw = null;
    try {
        raw = saveGet(KEY);
    } catch (e) {
        raw = null;
    }
    if (raw == null) {
        if (store) on = true;
        else missAt = tm;
        return true;
    }
    on = raw !== '0';
    return on;
}


export function _resetSound() {
    on = null;
    missAt = -Infinity;
}


let hushed = false;








export function soundAudible() {
    return !hushed && soundOn() && !audioMutedBySdk();
}


export function applySound(game) {
    const v = soundAudible();
    try {
        const a = game && game.audio;
        if (a && a.setMasterVolume) a.setMasterVolume(v ? 1 : 0);
        if (a && a.setMuted) a.setMuted(!v);
    } catch (e) {}
    try {
        sharedDancePlayer().setMuted(!v);
    } catch (e) {}
}






export function hushSound(game) {
    hushed = true;
    applySound(game);
}


export function setSound(game, next) {
    on = !!next;
    try {
        saveSet(KEY, on ? '1' : '0');
    } catch (e) {}
    applySound(game);
    return on;
}

export function toggleSound(game) {
    return setSound(game, !soundOn());
}


export function soundLabel() {
    return soundOn() ? t('SOUND: ON') : t('SOUND: OFF');
}
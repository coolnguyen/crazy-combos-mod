/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













import {
    saveGet,
    saveSet
} from '../save.js';

const KEY_TIME = 'br_playtime';
const KEY_TUT = 'br_tutorial';
const KEY_MENTOR = 'br_mentor';
const KEY_TIPS = 'br_tips';
const KEY_TUT_HOW = 'br_tut_how';
const KEY_TUT_BEAT = 'br_tut_beat';
const KEY_TUT_N = 'br_tut_n';
const KEY_TUT_FOUGHT = 'br_tut_fought';
const MENTOR_TRIES = 3;
const SAVE_EVERY = 10;

let playtime = null;
let unsaved = 0;
let lastState = 'menu';

function load() {
    if (playtime !== null) return playtime;
    const v = parseFloat(saveGet(KEY_TIME) || '0');
    playtime = isFinite(v) && v > 0 ? v : 0;
    stampLtmGate();
    return playtime;
}






const KEY_LTM_GATE = 'br_ltm_gate';

function stampLtmGate() {
    if (saveGet(KEY_LTM_GATE)) return;
    saveSet(KEY_LTM_GATE, playtime > 0 || tutorialDone() ? 'old' : 'new');
}

export function ltmGate() {
    load();
    return saveGet(KEY_LTM_GATE) || 'new';
}

function flush() {
    if (playtime === null) return;
    saveSet(KEY_TIME, String(Math.floor(playtime)));
    unsaved = 0;
}

export function getPlaytime() {
    return load();
}


export function tickProgress(game, frozen) {
    const state = (game && game.state) || 'menu';
    const dt = (game && game.time && game.time.realDt) || 0;
    const hidden = typeof document !== 'undefined' && document.hidden;
    if (state !== 'menu' && !frozen && !hidden && dt > 0 && dt < 0.5) {
        load();
        playtime += dt;
        unsaved += dt;
        if (unsaved >= SAVE_EVERY) flush();
    }
    if (state === 'menu' && lastState !== 'menu' && unsaved > 0) flush();
    lastState = state;
}

export function tutorialDone() {
    return saveGet(KEY_TUT) === '1';
}
export function markTutorialDone() {
    saveSet(KEY_TUT, '1');
}






export function tutHow() {
    return saveGet(KEY_TUT_HOW) || '';
}
export function setTutHow(how) {
    saveSet(KEY_TUT_HOW, String(how || ''));
}







export function tutBeat() {
    return saveGet(KEY_TUT_BEAT) || '';
}
export function setTutBeat(beat) {
    saveSet(KEY_TUT_BEAT, String(beat || ''));
}








export function tutFought() {
    return saveGet(KEY_TUT_FOUGHT) === '1';
}
export function markTutFought() {
    saveSet(KEY_TUT_FOUGHT, '1');
}
export function tutStarts() {
    return parseInt(saveGet(KEY_TUT_N), 10) || 0;
}
export function noteTutStart() {
    saveSet(KEY_TUT_N, String(tutStarts() + 1));
}







export function mentorDone() {
    const v = saveGet(KEY_MENTOR);
    return v === 'done' || (parseInt(v, 10) || 0) >= MENTOR_TRIES;
}
export function markMentorStart() {
    if (saveGet(KEY_MENTOR) === 'done') return;
    saveSet(KEY_MENTOR, String((parseInt(saveGet(KEY_MENTOR), 10) || 0) + 1));
}
export function markMentorDone() {
    saveSet(KEY_MENTOR, 'done');
}






function tipList() {
    const raw = saveGet(KEY_TIPS) || '';
    return raw ? raw.split(',') : [];
}
export function tipSeen(id) {
    return tipList().indexOf(id) >= 0;
}
export function markTip(id) {
    const seen = tipList();
    if (seen.indexOf(id) >= 0) return;
    seen.push(id);
    saveSet(KEY_TIPS, seen.join(','));
}
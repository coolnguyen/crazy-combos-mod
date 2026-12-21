/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






























import {
    BTN,
    padActive,
    padBinds,
    glyph
} from '../core/pad.js';
import {
    isBound,
    keyLabel
} from '../core/bindings.js';
import {
    chatBoxOpen
} from './chat/chatbox.js';

const GAP_MS = 1200;
const HEARD_MS = 8000;
const KEY_CHIP_S = 0.15;

const nowS = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000);

const FX = {
    sink: null,
    at: 0,
    pri: 0,
    heard: new Map(),
    fight: false,
    fightEnd: -1e9,
    padKey: true,
    noteUp: false,
    noteLive: false,
    chip: null,
    fightLive: false,
};


const FIGHT_PAD = ['B', 'RS', 'LS'];







export function setFxSink(fn, fight, padKey = true) {
    FX.sink = typeof fn === 'function' ? fn : null;
    const f = !!fight;
    if (FX.fight && !f) FX.fightEnd = nowS();
    FX.fight = f;
    FX.padKey = !!padKey;
}


export function sinceFight() {
    return FX.fight ? 0 : nowS() - FX.fightEnd;
}




export function heard(key, ms = HEARD_MS) {
    if (!key) return false;
    const t = FX.heard.get(key);
    return !!(t && Date.now() - t < ms);
}


export function markHeard(key) {
    if (!key) return;
    FX.heard.set(key, Date.now());
    if (FX.heard.size > 64) {
        const cut = Date.now() - HEARD_MS;
        for (const [k, t] of FX.heard)
            if (t < cut) FX.heard.delete(k);
    }
}





export function friendSfx(name, opt = {}, o = {}) {
    if (!FX.sink || FX.fight) return false;
    const now = Date.now();
    if (o.key && heard(o.key, o.keyMs || HEARD_MS)) return false;
    const pri = o.pri | 0;
    if (now - FX.at < GAP_MS && pri <= FX.pri) return false;
    try {
        FX.sink(name, opt);
    } catch (e) {
        return false;
    }
    FX.at = now;
    FX.pri = pri;
    markHeard(o.key);
    return true;
}


export function pressSfx(name, opt = {}) {
    if (!FX.sink || FX.fight) return;
    try {
        FX.sink(name, opt);
    } catch (e) {}
}




export function keyOn() {
    try {
        return !isBound('KeyI');
    } catch (e) {
        return true;
    }
}


export function socialKeyCap() {
    if (padActive()) return FX.padKey ? glyph('RB') : '';
    return keyOn() ? (keyLabel('KeyI') || 'I') : '';
}





export function takeSocialKey(game) {
    const inp = game && game.input;
    if (!inp || game.textEntry) return false;
    try {
        if (chatBoxOpen()) return false;
    } catch (e) {}
    const typed = Array.isArray(inp.typedFrame) ? inp.typedFrame : [];
    let i = typed.indexOf('i');
    if (i < 0) i = typed.indexOf('I');
    if (i >= 0) {

        if (!keyOn() && !padActive()) return false;
        typed.splice(i, 1);
        return true;
    }
    if (!keyOn()) return false;

    const codes = Array.isArray(inp.codesFrame) ? inp.codesFrame : [];
    const k = codes.findIndex((c) => c && c.code === 'KeyI' && !/^[a-z]$/i.test(c.key || ''));
    if (k < 0) return false;
    codes.splice(k, 1);
    return true;
}


export function setNoteKey(up, live) {
    FX.noteUp = !!up;
    FX.noteLive = !!live;
}

export function noteKeyUp() {
    return FX.noteUp;
}





export function setKeyChip(c) {
    FX.chip = c ? { ...c,
        at: nowS()
    } : null;
}

export function keyChip() {
    const c = FX.chip;
    return c && nowS() - c.at <= KEY_CHIP_S ? c : null;
}


export function socialKeyLive() {
    if (FX.fight || sinceFight() < 1) return false;
    if (FX.noteLive) return true;
    if (FX.noteUp) return false;
    const c = keyChip();
    return !!(c && c.press && nowS() >= c.armedAt);
}




export function fightPadButton() {
    const used = new Set();
    try {
        const m = padBinds();
        for (const a in m)
            for (const b of m[a] || []) used.add(b);
    } catch (e) {}
    for (const name of FIGHT_PAD)
        if (!used.has(BTN[name])) return name;
    return '';
}


export function fightKeyCap() {
    if (padActive()) {
        const b = fightPadButton();
        return b ? glyph(b) : '';
    }
    return keyOn() ? (keyLabel('KeyI') || 'I') : '';
}


export function setFightKey(live) {
    FX.fightLive = !!live;
}

export function fightKeyLive() {
    return FX.fightLive;
}




export function _resetFx() {
    FX.at = 0;
    FX.pri = 0;
    FX.heard.clear();
    FX.fight = false;
    FX.fightEnd = -1e9;
    FX.padKey = true;
    FX.noteUp = false;
    FX.noteLive = false;
    FX.chip = null;
    FX.fightLive = false;
}

export function _fx() {
    return {
        at: FX.at,
        pri: FX.pri,
        heard: [...FX.heard.keys()],
        fight: FX.fight
    };
}

export function _ageFight(s) {
    FX.fightEnd -= s;
}
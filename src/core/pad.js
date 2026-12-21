/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    sdkData
} from '../sdk.js';
import {
    N_
} from '../i18n.js';


export const BTN = {
    A: 0,
    B: 1,
    X: 2,
    Y: 3,
    LB: 4,
    RB: 5,
    LT: 6,
    RT: 7,
    VIEW: 8,
    START: 9,
    LS: 10,
    RS: 11,
    UP: 12,
    DOWN: 13,
    LEFT: 14,
    RIGHT: 15,
};
const NAME_OF = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'START', 'LS', 'RS', 'UP', 'DOWN', 'LEFT', 'RIGHT'];



const GLYPH = {
    xbox: {
        A: 'Ⓐ',
        B: 'Ⓑ',
        X: 'Ⓧ',
        Y: 'Ⓨ',
        LB: 'LB',
        RB: 'RB',
        LT: 'LT',
        RT: 'RT',
        START: '☰',
        VIEW: 'VIEW',
        LS: 'LS',
        RS: 'RS',
        UP: 'D-PAD ▲',
        DOWN: 'D-PAD ▼',
        LEFT: 'D-PAD ◀',
        RIGHT: 'D-PAD ▶',
        DPAD: '✚',
        LSTICK: 'Ⓛ',
        RSTICK: 'Ⓡ',
    },
    ps: {
        A: '✕',
        B: '○',
        X: '□',
        Y: '△',
        LB: 'L1',
        RB: 'R1',
        LT: 'L2',
        RT: 'R2',
        START: 'OPTIONS',
        VIEW: 'SHARE',
        LS: 'L3',
        RS: 'R3',
        UP: 'D-PAD ▲',
        DOWN: 'D-PAD ▼',
        LEFT: 'D-PAD ◀',
        RIGHT: 'D-PAD ▶',
        DPAD: '✚',
        LSTICK: 'Ⓛ',
        RSTICK: 'Ⓡ',
    },
};
const TOKEN = /\[(A|B|X|Y|LB|RB|LT|RT|START|VIEW|LS|RS|DPAD|LSTICK|RSTICK)\]/g;






export function kindOf(id) {
    const s = String(id || '');
    if (/xbox|xinput|045e/i.test(s)) return 'xbox';
    return /054c|playstation|dualsense|dualshock|wireless controller/i.test(s) ? 'ps' : 'xbox';
}

let forced = '';
try {
    const q = typeof location !== 'undefined' && location && location.search ? location.search : '';
    const m = /[?&]pad=(xbox|ps)\b/i.exec(q);
    if (m) forced = m[1].toLowerCase();
} catch (e) {
    forced = '';
}

let last = forced ? 'pad' : 'kbm';
let kind = forced || 'xbox';


export function padActive() {
    return last === 'pad';
}

export function lastDevice() {
    return last;
}

export function padKind() {
    return kind;
}


export function notePad(id) {
    last = 'pad';
    if (!forced) kind = kindOf(id);
}

export function noteKbm() {
    if (forced) return;
    last = 'kbm';
}


export function glyph(name, k = kind) {
    const g = GLYPH[k] || GLYPH.xbox;
    return g[name] || name;
}

export function glyphOf(i, k = kind) {
    return glyph(NAME_OF[i] || '?', k);
}

const ACTION_TOKEN = /\[@(jump|down|shoot|block|grapple|emote)\]/g;






export function padText(s, k = kind) {
    return String(s == null ? '' : s)
        .replace(ACTION_TOKEN, (m, a) => {
            const b = padButtonsOf(a);
            return b.length ? glyphOf(b[0], k) : '—';
        })
        .replace(TOKEN, (m, n) => glyph(n, k));
}







export const PAD_ACTIONS = [{
        id: 'jump',
        name: N_('JUMP')
    },
    {
        id: 'down',
        name: N_('CROUCH / SLIDE')
    },
    {
        id: 'shoot',
        name: N_('SHOOT')
    },
    {
        id: 'block',
        name: N_('BLOCK')
    },
    {
        id: 'grapple',
        name: N_('GRAPPLE')
    },
    {
        id: 'emote',
        name: N_('EMOTE')
    },
];


export const PAD_DEFAULTS = {
    jump: [BTN.A],
    down: [],
    shoot: [BTN.RT, BTN.RB],
    block: [BTN.LB, BTN.LT],
    grapple: [BTN.X],
    emote: [BTN.Y],
};


export const PAD_BINDABLE = [BTN.A, BTN.B, BTN.X, BTN.Y, BTN.LB, BTN.RB, BTN.LT, BTN.RT, BTN.LS, BTN.RS];
const MAX_BTNS = 2;
const PAD_KEY = 'br_pad';
const RECHECK_MS = 2000;

const clonePad = (m) => {
    const o = {};
    for (const k in m) o[k] = m[k].slice();
    return o;
};


export function sanitizePad(saved) {
    const out = {};
    const taken = new Set();
    const src = saved && typeof saved === 'object' ? saved : null;
    const place = (a, list) => {
        const keep = [];
        for (const b of list) {
            const i = b | 0;
            if (b !== i || keep.length >= MAX_BTNS || !PAD_BINDABLE.includes(i) || taken.has(i)) continue;
            keep.push(i);
            taken.add(i);
        }
        out[a] = keep;
    };
    if (src)
        for (const a of PAD_ACTIONS)
            if (Array.isArray(src[a.id])) place(a.id, src[a.id]);
    for (const a of PAD_ACTIONS)
        if (!out[a.id]) place(a.id, PAD_DEFAULTS[a.id]);
    return out;
}

const PAD_DEFAULT_MAP = sanitizePad(null);
let padCur = null;
let padMissAt = -Infinity;
let padVer = 1;
const clock = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());


export function padBinds() {
    if (padCur) return padCur;
    const store = sdkData();
    const tm = clock();
    if (!store && tm - padMissAt < RECHECK_MS) return PAD_DEFAULT_MAP;
    let raw = null;
    try {
        raw = saveGetJson(PAD_KEY, null);
    } catch (e) {
        raw = null;
    }
    if (!raw || !raw.m) {
        if (store) {
            padCur = clonePad(PAD_DEFAULT_MAP);
            padVer++;
        } else padMissAt = tm;
        return padCur || PAD_DEFAULT_MAP;
    }
    padCur = sanitizePad(raw.m);
    padVer++;
    return padCur;
}


export function padBindVersion() {
    padBinds();
    return padVer;
}


export function padButtonsOf(action) {
    return padBinds()[action] || [];
}


export function padIsDefault(actions) {
    const m = padBinds();
    const ids = actions || PAD_ACTIONS.map((a) => a.id);
    return ids.every((id) => {
        const a = m[id] || [],
            d = PAD_DEFAULT_MAP[id] || [];
        return a.length === d.length && a.every((c, i) => c === d[i]);
    });
}






export function setPadButton(action, btn) {
    if (!PAD_ACTIONS.some((a) => a.id === action) || !PAD_BINDABLE.includes(btn)) return null;
    const m = clonePad(padBinds());
    const emptied = [];
    for (const a of PAD_ACTIONS) {
        if (a.id === action) continue;
        const i = m[a.id].indexOf(btn);
        if (i < 0) continue;
        m[a.id].splice(i, 1);
        if (!m[a.id].length && a.id !== 'down') emptied.push(a.id);
    }
    m[action] = [btn];
    padCur = m;
    padVer++;
    try {
        saveSetJson(PAD_KEY, {
            v: 1,
            m
        });
    } catch (e) {}
    return emptied;
}


export function resetPadButtons() {
    padCur = clonePad(PAD_DEFAULT_MAP);
    padVer++;
    try {
        saveSetJson(PAD_KEY, {
            v: 1,
            m: padCur
        });
    } catch (e) {}
}


export function padActionLabel(action, k = kind) {
    const list = padButtonsOf(action);
    return list.length ? list.map((b) => glyphOf(b, k)).join(' / ') : '';
}


export function _resetPad({
    device = 'kbm',
    layout = 'xbox'
} = {}) {
    padCur = null;
    padMissAt = -Infinity;
    padVer++;
    last = device;
    kind = layout;
}
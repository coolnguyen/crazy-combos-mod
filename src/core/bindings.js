/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






























import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    sdkData
} from '../sdk.js';
import {
    t,
    N_
} from '../i18n.js';

const KEY = 'br_keys';
const RECHECK_MS = 2000;
const MAX_KEYS = 3;








export const ACTIONS = [{
        id: 'left',
        name: N_('MOVE LEFT'),
        use: 'both'
    },
    {
        id: 'right',
        name: N_('MOVE RIGHT'),
        use: 'both'
    },
    {
        id: 'jump',
        name: N_('JUMP'),
        use: 'fight',
        mouse: true
    },
    {
        id: 'down',
        name: N_('CROUCH / SLIDE'),
        use: 'both'
    },
    {
        id: 'shoot',
        name: N_('SHOOT'),
        use: 'fight',
        mouse: true
    },
    {
        id: 'block',
        name: N_('BLOCK'),
        use: 'fight',
        mouse: true
    },
    {
        id: 'grapple',
        name: N_('GRAPPLE'),
        use: 'fight',
        mouse: true
    },
    {
        id: 'emote',
        name: N_('EMOTE'),
        use: 'fight',
        mouse: true,
        p1: true
    },
    {
        id: 'up',
        name: N_('MENU UP'),
        use: 'menu'
    },
    {
        id: 'select',
        name: N_('SELECT / READY'),
        use: 'menu'
    },
    {
        id: 'pause',
        name: N_('PAUSE'),
        use: 'both'
    },
];

const BY_ID = {};
for (const a of ACTIONS) BY_ID[a.id] = a;


export const DEFAULT_KEYS = [{
        left: ['KeyA'],
        right: ['KeyD'],
        jump: ['Space'],
        down: ['KeyS'],
        shoot: ['Mouse0'],
        block: ['Mouse2', 'ShiftLeft'],
        grapple: ['KeyQ'],
        emote: ['KeyE'],
        up: ['KeyW'],
        select: ['Space'],
        pause: ['KeyP'],
    },
    {
        left: ['ArrowLeft'],
        right: ['ArrowRight'],
        jump: ['ArrowUp'],
        down: ['ArrowDown'],
        shoot: ['ControlRight'],
        block: ['ShiftRight'],
        grapple: ['Slash'],
        emote: [],
        up: ['ArrowUp'],
        select: ['Enter'],
        pause: [],
    },
];



const MOUSE = /^Mouse[012]$/;





const RESERVED = /^(Escape|Backspace|Meta|OS|ContextMenu|F\d+$|CapsLock|NumLock|ScrollLock|PrintScreen|Fn|Browser|Audio|Media|Launch|Volume|Power|Sleep|WakeUp|Eject|Lang\d|KanaMode|Convert|NonConvert|Unidentified)/;


export function canBind(code) {
    if (typeof code !== 'string' || !code || code.length > 32) return false;
    if (code.startsWith('Mouse')) return MOUSE.test(code);
    return /^[A-Za-z][A-Za-z0-9]*$/.test(code) && !RESERVED.test(code);
}

export const isMouse = (code) => typeof code === 'string' && MOUSE.test(code);


function fits(p, action, code) {
    const a = BY_ID[action];
    if (!a || !canBind(code)) return false;
    if (p === 1 && a.p1) return false;
    return !isMouse(code) || !!a.mouse;
}


function mayShare(a, b) {
    const ua = BY_ID[a].use,
        ub = BY_ID[b].use;
    return (ua === 'menu' && ub === 'fight') || (ua === 'fight' && ub === 'menu');
}



const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

function blank() {
    return [{}, {}];
}







export function sanitize(saved) {
    const out = blank();
    const taken = [];
    const clashes = (p, a, code) => taken.some((x) => x.code === code &&
        !(x.p === p && x.a === a) && (x.p !== p || !mayShare(x.a, a)));
    const place = (p, a, list) => {
        const keep = [];
        for (const code of list) {
            if (keep.length >= MAX_KEYS || keep.includes(code) || !fits(p, a, code) || clashes(p, a, code)) continue;
            keep.push(code);
            taken.push({
                p,
                a,
                code
            });
        }
        out[p][a] = keep;
    };
    const src = (p) => (Array.isArray(saved) && saved[p] && typeof saved[p] === 'object' ? saved[p] : null);

    for (let p = 0; p < 2; p++) {
        const s = src(p);
        if (!s) continue;
        for (const a of ACTIONS)
            if (Array.isArray(s[a.id])) place(p, a.id, s[a.id].filter((c) => typeof c === 'string'));
    }

    for (let p = 0; p < 2; p++) {
        for (const a of ACTIONS)
            if (!out[p][a.id]) place(p, a.id, DEFAULT_KEYS[p][a.id]);
    }
    return out;
}

const DEFAULTS = sanitize(null);
const clone = (b) => b.map((m) => {
    const o = {};
    for (const k in m) o[k] = m[k].slice();
    return o;
});

let cur = null;
let missAt = -Infinity;
let ver = 1;
let boundVer = 0;
let bound = new Set();





export function bindings() {
    if (cur) return cur;
    const store = sdkData();
    const tm = now();
    if (!store && tm - missAt < RECHECK_MS) return DEFAULTS;
    let raw = null;
    try {
        raw = saveGetJson(KEY, null);
    } catch (e) {
        raw = null;
    }
    if (!raw || !Array.isArray(raw.p)) {
        if (store) {
            cur = clone(DEFAULTS);
            ver++;
        } else missAt = tm;
        return cur || DEFAULTS;
    }
    cur = sanitize(raw.p);
    ver++;
    return cur;
}


export function bindVersion() {
    bindings();
    return ver;
}


export function keysOf(p, action) {
    const m = bindings()[p];
    return (m && m[action]) || [];
}


export function ownsKey(p, code) {
    const m = bindings()[p];
    for (const k in m)
        if (m[k].includes(code)) return true;
    return false;
}


export function isBound(code) {
    if (boundVer !== bindVersion()) {
        boundVer = ver;
        bound = new Set();
        for (const m of bindings())
            for (const k in m)
                for (const c of m[k]) bound.add(c);
    }
    return bound.has(code);
}


export function isDefault(p, actions) {
    const m = bindings()[p];
    const ids = actions || ACTIONS.map((a) => a.id);
    return ids.every((id) => {
        const a = m[id] || [],
            d = DEFAULTS[p][id] || [];
        return a.length === d.length && a.every((c, i) => c === d[i]);
    });
}


export function allDefault() {
    return isDefault(0) && isDefault(1);
}

function persist() {
    try {
        saveSetJson(KEY, {
            v: 1,
            p: cur
        });
    } catch (e) {}
}







export function setKey(p, action, code) {
    if (p !== 0 && p !== 1) return null;
    if (!fits(p, action, code)) return null;
    const b = clone(bindings());
    const emptied = [];
    for (let q = 0; q < 2; q++) {
        for (const a of ACTIONS) {
            if (q === p && a.id === action) continue;
            const list = b[q][a.id];
            const i = list.indexOf(code);
            if (i < 0) continue;
            if (q === p && mayShare(action, a.id)) continue;
            list.splice(i, 1);
            if (!list.length) emptied.push({
                p: q,
                a: a.id
            });
        }
    }
    b[p][action] = [code];
    cur = b;
    ver++;
    persist();
    return emptied;
}






export function resetKeys(p) {
    let b;
    if (p !== 0 && p !== 1) b = clone(DEFAULTS);
    else {
        b = clone(bindings());
        b[p] = clone(DEFAULTS)[p];
        const need = new Set();
        for (const k in b[p])
            for (const c of b[p][k]) need.add(c);
        const o = b[1 - p];
        for (const k in o) o[k] = o[k].filter((c) => !need.has(c));
    }
    cur = b;
    ver++;
    persist();
}


export function _resetBindings() {
    cur = null;
    missAt = -Infinity;
    ver++;
    learned.clear();
    layout = null;
    layoutAsked = false;
}







const NAMED = {
    Space: N_('SPACE'),
    Enter: N_('ENTER'),
    Tab: N_('TAB'),
    ShiftLeft: N_('LEFT SHIFT'),
    ShiftRight: N_('RIGHT SHIFT'),
    ControlLeft: N_('LEFT CTRL'),
    ControlRight: N_('RIGHT CTRL'),
    AltLeft: N_('LEFT ALT'),
    AltRight: N_('RIGHT ALT'),
    Mouse0: N_('LEFT CLICK'),
    Mouse1: N_('MIDDLE CLICK'),
    Mouse2: N_('RIGHT CLICK'),
};

const SYMBOL = {
    ArrowLeft: '◀',
    ArrowRight: '▶',
    ArrowUp: '▲',
    ArrowDown: '▼'
};
const PLAIN = {
    Insert: 'INSERT',
    Delete: 'DELETE',
    Home: 'HOME',
    End: 'END',
    PageUp: 'PAGE UP',
    PageDown: 'PAGE DOWN',
    Pause: 'PAUSE',
    NumpadEnter: 'NUM ENTER',
    NumpadAdd: 'NUM +',
    NumpadSubtract: 'NUM -',
    NumpadMultiply: 'NUM *',
    NumpadDivide: 'NUM /',
    NumpadDecimal: 'NUM .',
    NumpadEqual: 'NUM =',
    NumpadComma: 'NUM ,',
};

const US = {
    Minus: '-',
    Equal: '=',
    BracketLeft: '[',
    BracketRight: ']',
    Backslash: '\\',
    IntlBackslash: '\\',
    Semicolon: ';',
    Quote: "'",
    Backquote: '`',
    Comma: ',',
    Period: '.',
    Slash: '/',
    IntlRo: '\\',
    IntlYen: '¥',
};
const CHAR_KEY = /^(Key[A-Z]|Digit\d|Minus|Equal|BracketLeft|BracketRight|Backslash|IntlBackslash|Semicolon|Quote|Backquote|Comma|Period|Slash|IntlRo|IntlYen)$/;








const learned = new Map();
let layout = null;
let layoutAsked = false;

function latin(ch) {
    if (typeof ch !== 'string' || [...ch].length !== 1 || ch === ' ') return '';
    const up = ch.toUpperCase();
    if ([...up].length !== 1) return '';
    return /^[\x21-\x7E¡-ɏ]$/.test(up) ? up : '';
}


export function learnKey(code, key) {
    if (!CHAR_KEY.test(code || '')) return;
    const ch = latin(key);
    if (ch) learned.set(code, ch);
}

function askLayout() {
    if (layoutAsked) return;
    layoutAsked = true;
    try {
        const kb = typeof navigator !== 'undefined' && navigator.keyboard;
        if (!kb || typeof kb.getLayoutMap !== 'function') return;

        kb.getLayoutMap().then((m) => {
            layout = m;
        }, () => {});
    } catch (e) {}
}

function charOf(code) {
    const l = learned.get(code);
    if (l) return l;
    if (layout) {
        let ch = '';
        try {
            ch = latin(layout.get(code));
        } catch (e) {
            ch = '';
        }
        if (ch) return ch;
    }
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit\d$/.test(code)) return code.slice(5);
    return US[code] || '';
}


export function keyLabel(code) {
    if (typeof code !== 'string' || !code) return '';
    askLayout();
    if (NAMED[code]) return t(NAMED[code]);
    if (SYMBOL[code]) return SYMBOL[code];
    if (CHAR_KEY.test(code)) return charOf(code) || code;
    if (PLAIN[code]) return PLAIN[code];
    const np = /^Numpad(\d)$/.exec(code);
    if (np) return 'NUM ' + np[1];

    return code.replace(/([a-z])([A-Z0-9])/g, '$1 $2').toUpperCase();
}


export function actionLabel(p, action) {
    return keysOf(p, action).map(keyLabel).join(' / ');
}


export function actionName(action) {
    const a = BY_ID[action];
    return a ? t(a.name) : '';
}

export function actionInfo(action) {
    return BY_ID[action] || null;
}
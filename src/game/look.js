/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
























import {
    mulberry32
} from '../shared.js';

export const LOOK_VERSION = 1;
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';


export function rgb15(hex) {
    const n = parseInt(String(hex).replace('#', ''), 16) || 0;
    const r = (n >> 16) & 255,
        g = (n >> 8) & 255,
        b = n & 255;
    return ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
}

export function hex15(v) {
    const r5 = (v >> 10) & 31,
        g5 = (v >> 5) & 31,
        b5 = v & 31;
    const x = (c) => ((c << 3) | (c >> 2)).toString(16).padStart(2, '0');
    return '#' + x(r5) + x(g5) + x(b5);
}













export const LOOK_FIELDS = [
    ['skinOn', 1, 0],
    ['skin', 15, rgb15('#ffb592')],
    ['skinFx', 3, 0],
    ['irisOn', 1, 0],
    ['iris', 15, rgb15('#5ec8ff')],
    ['irisFx', 2, 0],
    ['hair', 5, 0],
    ['hairCol', 15, rgb15('#4a2f1d')],
    ['beard', 4, 0],
    ['beardCol', 15, rgb15('#3a2616')],
    ['eyeGap', 4, 7],
    ['eyeSize', 4, 7],
    ['eyeY', 4, 6],
    ['pupil', 4, 7],
    ['eyeTall', 4, 7],
    ['browW', 4, 5],
    ['browTilt', 4, 7],
    ['browLen', 4, 5],
    ['browY', 4, 4],
    ['mouthY', 4, 6],
    ['mouthW', 4, 6],
    ['smile', 4, 10],
    ['mouth', 3, 1],
    ['blush', 1, 0],
    ['freckles', 1, 0],
    ['eyeOdd', 4, 7],
    ['cross', 4, 7],
    ['nose', 3, 0],
];
const FIELD_COUNT = {
    1: LOOK_FIELDS.length
};






export const HAIR_STYLES = ['buzz', 'middlepart', 'mullet', 'afro', 'mohawk', 'bowlcut', 'bob', 'long', 'ponytail', 'pigtails', 'curls', 'bun', 'quiff'];
export const BEARD_STYLES = ['moustache', 'goatee', 'lumberjack', 'wizard', 'pencil', 'soulpatch', 'chinstrap', 'muttonchops'];
export const SKIN_FX = ['', 'molten', 'prism', 'goldskin'];
export const IRIS_FX = ['', 'crimson', 'galaxy'];

export const MOUTHS = ['line', 'smile', 'grin', 'open', 'teeth', 'wavy', 'tongue', 'cat'];

export const NOSES = ['', 'dot', 'button', 'long', 'clown', 'pig', 'hook', 'beak'];


export function defaultLook() {
    const o = {};
    for (const [k, , d] of LOOK_FIELDS) o[k] = d;
    return o;
}

const maxOf = (bits) => (1 << bits) - 1;


export function cleanLook(raw) {
    const o = defaultLook();
    if (!raw || typeof raw !== 'object') return o;
    for (const [k, bits] of LOOK_FIELDS) {
        const v = Math.floor(Number(raw[k]));
        if (Number.isFinite(v)) o[k] = Math.max(0, Math.min(maxOf(bits), v));
    }
    if (o.hair > HAIR_STYLES.length) o.hair = 0;
    if (o.beard > BEARD_STYLES.length) o.beard = 0;
    if (o.skinFx >= SKIN_FX.length) o.skinFx = 0;
    if (o.irisFx >= IRIS_FX.length) o.irisFx = 0;
    if (o.mouth >= MOUTHS.length) o.mouth = 0;
    if (o.nose >= NOSES.length) o.nose = 0;
    return o;
}


export function encodeLook(look) {
    const o = cleanLook(look);
    let out = B64[LOOK_VERSION];
    let acc = 0,
        n = 0;
    for (const [k, bits] of LOOK_FIELDS) {
        for (let b = bits - 1; b >= 0; b--) {
            acc = (acc << 1) | ((o[k] >> b) & 1);
            if (++n === 6) {
                out += B64[acc];
                acc = 0;
                n = 0;
            }
        }
    }
    if (n) out += B64[acc << (6 - n)];
    return out;
}


export function lookCodeOk(code) {
    return typeof code === 'string' && /^[A-Za-z0-9_-]{2,40}$/.test(code) && B64.indexOf(code[0]) >= 1;
}






export function decodeLook(code) {
    if (!lookCodeOk(code)) return null;
    const ver = B64.indexOf(code[0]);
    const count = FIELD_COUNT[ver] || LOOK_FIELDS.length;
    const o = defaultLook();
    let ci = 1,
        acc = 0,
        left = 0;
    const bit = () => {
        if (!left) {
            if (ci >= code.length) return -1;
            acc = B64.indexOf(code[ci++]);
            left = 6;
        }
        left--;
        return (acc >> left) & 1;
    };
    for (let f = 0; f < count && f < LOOK_FIELDS.length; f++) {
        const [k, bits] = LOOK_FIELDS[f];
        let v = 0;
        for (let b = 0; b < bits; b++) {
            const x = bit();
            if (x < 0) return cleanLook(o);
            v = (v << 1) | x;
        }
        o[k] = v;
    }
    return cleanLook(o);
}





export function randomLook(seed) {
    const rng = mulberry32((seed >>> 0) || 0x2545f491);
    const pick = (n) => Math.floor(rng() * n) % n;
    const slider = () => {
        const r = rng();
        if (r < 0.18) return pick(16);
        return Math.max(0, Math.min(15, Math.round(7.5 + (rng() + rng() + rng() - 1.5) * 5)));
    };
    const hue = rng(),
        sat = 0.35 + rng() * 0.6,
        lit = 0.45 + rng() * 0.35;
    const o = defaultLook();
    o.skinOn = rng() < 0.75 ? 1 : 0;
    o.skin = rgb15(hslHex(hue, sat, lit));
    o.skinFx = rng() < 0.06 ? 1 + pick(SKIN_FX.length - 1) : 0;
    o.irisOn = rng() < 0.6 ? 1 : 0;
    o.iris = rgb15(hslHex(rng(), 0.7, 0.55));
    o.irisFx = rng() < 0.08 ? 1 + pick(IRIS_FX.length - 1) : 0;
    o.hair = rng() < 0.7 ? 1 + pick(HAIR_STYLES.length) : 0;
    o.hairCol = rgb15(rng() < 0.65 ? NATURAL[pick(NATURAL.length)] : hslHex(rng(), 0.8, 0.55));
    o.beard = rng() < 0.3 ? 1 + pick(BEARD_STYLES.length) : 0;
    o.beardCol = rng() < 0.8 ? o.hairCol : rgb15(NATURAL[pick(NATURAL.length)]);
    for (const k of ['eyeGap', 'eyeSize', 'eyeY', 'pupil', 'eyeTall', 'browW', 'browTilt', 'browLen', 'browY', 'mouthY', 'mouthW', 'smile']) o[k] = slider();
    o.mouth = pick(MOUTHS.length);
    o.blush = rng() < 0.25 ? 1 : 0;
    o.freckles = rng() < 0.15 ? 1 : 0;

    o.eyeOdd = rng() < 0.12 ? pick(16) : 7;
    o.cross = rng() < 0.08 ? pick(16) : 7;
    o.nose = rng() < 0.35 ? 1 + pick(NOSES.length - 1) : 0;
    return cleanLook(o);
}


export const NATURAL = ['#1c1410', '#3a2616', '#4a2f1d', '#7a4a24', '#a0662f', '#d9a95b', '#f0d58c', '#b5522a', '#e9e9f2', '#8a8a96'];






export const SKIN_SWATCHES = ['#ffe0cc', '#ffb592', '#e9a27c', '#c98256', '#99603a', '#6b4128', '#86ebc6', '#c7a6ff', '#ff9ec7', '#7cc4ff', '#eef0f6', '#6c7182'];
export const IRIS_SWATCHES = ['#5ec8ff', '#3a7bd5', '#3fd07a', '#2e8b57', '#ffa726', '#8a5a2b', '#a05cff', '#ff2a3a', '#ffd23f', '#e9e9f2', '#7a8a96', '#1c1410'];
export const HAIR_SWATCHES = ['#1c1410', '#3a2616', '#4a2f1d', '#7a4a24', '#d9a95b', '#f0d58c', '#b5522a', '#e9e9f2', '#ff3fa4', '#3fa9ff', '#7dffd8', '#b06cff'];






export const HAIR_NATIVE = {
    buzz: '#1c1614',
    middlepart: '#4a2f1d',
    mullet: '#7a4a24',
    afro: '#2a1c14',
    mohawk: '#ff3fa4'
};
export const BEARD_NATIVE = {
    moustache: '#3a2616',
    goatee: '#2e1f14',
    lumberjack: '#b5522a',
    wizard: '#e9e9f2'
};


export const FACE_SLIDERS = ['eyeGap', 'eyeSize', 'eyeY', 'eyeTall', 'pupil', 'eyeOdd', 'cross', 'browW', 'browTilt', 'browLen', 'browY', 'mouthY', 'mouthW', 'smile'];













export function rollLook(seed, mood = 'moderate', opts = {}) {
    let o;
    if (mood === 'subtle' || mood === 'silly') {
        const silly = mood === 'silly';
        const rng = mulberry32((((seed >>> 0) ^ (silly ? 0x5111e5 : 0x50b71e)) >>> 0) || 0x2545f491);
        const pick = (n) => Math.floor(rng() * n) % n;
        const from = (list) => list[pick(list.length)];
        const near = (d) => Math.max(0, Math.min(15, Math.round(d + (rng() + rng() + rng() - 1.5) * 2.4)));
        o = defaultLook();
        for (const k of FACE_SLIDERS) {
            if (k === 'eyeOdd' || k === 'cross') continue;
            o[k] = silly ? pick(16) : near(o[k]);
        }
        if (silly) {
            o.eyeOdd = rng() < 0.6 ? pick(16) : 7;
            o.cross = rng() < 0.5 ? pick(16) : 7;
            o.mouth = MOUTHS.indexOf(from(['open', 'teeth', 'wavy', 'tongue', 'cat', 'tongue', 'grin', 'line']));
            o.nose = rng() < 0.85 ? NOSES.indexOf(from(['clown', 'pig', 'beak', 'long', 'hook', 'clown', 'pig', 'dot'])) : 0;
            o.blush = rng() < 0.45 ? 1 : 0;
            o.freckles = rng() < 0.35 ? 1 : 0;
        } else {
            o.mouth = MOUTHS.indexOf(from(['smile', 'smile', 'smile', 'line', 'grin', 'open', 'teeth']));
            o.nose = rng() < 0.3 ? 1 + pick(3) : 0;
            o.blush = rng() < 0.15 ? 1 : 0;
            o.freckles = rng() < 0.12 ? 1 : 0;
        }
        o.skinOn = rng() < (silly ? 0.6 : 0.45) ? 1 : 0;
        o.skin = rgb15(silly && rng() < 0.6 ? hslHex(rng(), 0.5 + rng() * 0.5, 0.45 + rng() * 0.35) : from(SKIN_SWATCHES));
        o.irisOn = rng() < (silly ? 0.7 : 0.5) ? 1 : 0;
        o.iris = rgb15(silly && rng() < 0.5 ? hslHex(rng(), 0.8, 0.55) : from(IRIS_SWATCHES));
        o.hair = rng() < (silly ? 0.85 : 0.75) ? 1 + pick(HAIR_STYLES.length) : 0;
        o.hairCol = rgb15(silly && rng() < 0.6 ? hslHex(rng(), 0.85, 0.55) : from(silly ? HAIR_SWATCHES : NATURAL));
        o.beard = rng() < (silly ? 0.45 : 0.22) ? 1 + pick(BEARD_STYLES.length) : 0;
        o.beardCol = rng() < 0.8 ? o.hairCol : rgb15(from(NATURAL));
        o = cleanLook(o);
    } else {
        o = randomLook(seed);
    }
    if (opts && opts.keep) {
        o.skinFx = opts.keep.skinFx | 0;
        o.irisFx = opts.keep.irisFx | 0;
    } else if (!(opts && opts.finishes)) {
        o.skinFx = 0;
        o.irisFx = 0;
    }
    return cleanLook(o);
}







export function botLook(seed, finishes = false) {
    const h = Math.imul((seed >>> 0) ^ 0x7f4a7c15, 0x2c1b3c6d) >>> 0;
    const r = ((h ^ (h >>> 13)) >>> 0) % 100;
    const mood = r < 50 ? 'subtle' : r < 85 ? 'moderate' : 'silly';
    const o = rollLook(seed, mood, {
        finishes
    });
    const keepColour = {
        subtle: 0.8,
        moderate: 0.65,
        silly: 0.5
    }[mood];
    if (((Math.imul(h, 0x9e3779b1) >>> 0) % 1000) / 1000 < keepColour) o.skinOn = 0;
    return o;
}


export function finishIds(look) {
    const o = look || defaultLook();
    return {
        skin: SKIN_FX[o.skinFx] || '',
        iris: o.irisFx ? IRIS_FX[o.irisFx] || '' : ''
    };
}

function hslHex(h, s, l) {
    const f = (n) => {
        const k = (n + h * 12) % 12;
        const a = s * Math.min(l, 1 - l);
        const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
        return Math.round(c * 255).toString(16).padStart(2, '0');
    };
    return '#' + f(0) + f(8) + f(4);
}
export {
    hslHex
};




const span = (i, lo, hi) => lo + (hi - lo) * (i / 15);

const mid = (i) => (i <= 7 ? (i - 7) / 7 : (i - 7) / 8);











export function faceOf(look) {
    const o = look || defaultLook();
    return {
        eyeR: span(o.eyeSize, 0.13, 0.43),
        eyeGap: span(o.eyeGap, 0.15, 0.66),
        eyeY: -span(o.eyeY, -0.08, 0.36),
        pupil: span(o.pupil, 0.2, 0.86),
        tall: span(o.eyeTall, 0.55, 1.5),
        browW: span(o.browW, 0.035, 0.26),
        browTilt: span(o.browTilt, -1, 1),
        browLen: span(o.browLen, 0.45, 2.0),
        browY: span(o.browY, 1.05, 2.6),
        mouthY: span(o.mouthY, 0.3, 1.0),
        mouthW: span(o.mouthW, 0.12, 0.9),
        smile: span(o.smile, -1, 1),
        mouth: MOUTHS[o.mouth] || 'smile',
        blush: !!o.blush,
        freckles: !!o.freckles,
        eyeOdd: mid(o.eyeOdd),
        cross: mid(o.cross),
        nose: NOSES[o.nose] || '',
    };
}

const FACE_CACHE = new Map();

export function faceOfCode(code) {
    if (!code) return null;
    let f = FACE_CACHE.get(code);
    if (f !== undefined) return f;
    const look = decodeLook(code);
    f = look ? Object.freeze(Object.assign(faceOf(look), {
        look: Object.freeze(look)
    })) : null;
    FACE_CACHE.set(code, f);
    if (FACE_CACHE.size > 96) FACE_CACHE.delete(FACE_CACHE.keys().next().value);
    return f;
}
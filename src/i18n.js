/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























import {
    saveGet,
    saveSet
} from './save.js';
import {
    sdkLocale
} from './sdk.js';
import {
    noShy
} from './textbreaks.js';


export const LANGS = [{
        code: 'en',
        name: 'ENGLISH'
    },
    {
        code: 'es',
        name: 'ESPAÑOL'
    },
    {
        code: 'pt',
        name: 'PORTUGUÊS'
    },
    {
        code: 'fr',
        name: 'FRANÇAIS'
    },
    {
        code: 'de',
        name: 'DEUTSCH'
    },
    {
        code: 'it',
        name: 'ITALIANO'
    },
    {
        code: 'nl',
        name: 'NEDERLANDS'
    },
    {
        code: 'pl',
        name: 'POLSKI'
    },
    {
        code: 'ru',
        name: 'РУССКИЙ'
    },
    {
        code: 'uk',
        name: 'УКРАЇНСЬКА'
    },
    {
        code: 'tr',
        name: 'TÜRKÇE'
    },
    {
        code: 'az',
        name: 'AZƏRBAYCAN'
    },
    {
        code: 'uz',
        name: 'OʻZBEKCHA'
    },
    {
        code: 'kk',
        name: 'ҚАЗАҚША'
    },
    {
        code: 'id',
        name: 'INDONESIA'
    },
    {
        code: 'vi',
        name: 'TIẾNG VIỆT'
    },
    {
        code: 'th',
        name: 'ไทย'
    },
    {
        code: 'hi',
        name: 'हिन्दी'
    },
    {
        code: 'ar',
        name: 'العربية'
    },
    {
        code: 'ja',
        name: '日本語'
    },
    {
        code: 'ko',
        name: '한국어'
    },
    {
        code: 'zh',
        name: '简体中文'
    },
];

const KEY = 'br_lang';
const CODES = new Set(LANGS.map((l) => l.code));

let lang = 'en';
let table = null;
let loading = 0;


const extra = new Map();
const EXTRA_MAX = 400;


export function matchLocale(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const base = raw.toLowerCase().replace('_', '-').split('-')[0];
    if (base === 'ua') return 'uk';
    if (base === 'in') return 'id';
    return CODES.has(base) ? base : null;
}

export function currentLang() {
    return lang;
}
export function langName(code) {
    const l = LANGS.find((x) => x.code === (code || lang));
    return l ? l.name : 'ENGLISH';
}


export function isCJK() {
    return lang === 'ja' || lang === 'ko' || lang === 'zh';
}

function fill(s, vars) {
    if (!vars) return s;
    return s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] == null ? m : String(vars[k])));
}







export function t(key, vars) {
    if (key == null) return '';
    const k = String(key);
    const hit = table && table[k];
    if (typeof hit === 'string' && hit) return fill(noShy(hit), vars);
    const row = extra.get(k);
    const more = row && row[lang];
    return fill(typeof more === 'string' && more ? more : k, vars);
}


export function tBreaks(key) {
    const hit = key != null && table && table[String(key)];
    return typeof hit === 'string' && hit ? hit : t(key);
}







export function addStrings(tables) {
    if (!tables || typeof tables !== 'object') return;
    for (const k of Object.keys(tables)) {
        const tr = tables[k];
        if (!k || k.length > 200 || !tr || typeof tr !== 'object') continue;
        const row = {};
        for (const code of Object.keys(tr)) {
            const s = tr[code];
            if (CODES.has(code) && typeof s === 'string' && s && s.length <= 200 && !/[\u0000-\u001f\u007f<>]/.test(s)) row[code] = s;
        }
        extra.delete(k);
        extra.set(k, row);
    }
    while (extra.size > EXTRA_MAX) extra.delete(extra.keys().next().value);
}


export function N_(s) {
    return s;
}


export function upper(s) {
    try {
        return String(s).toLocaleUpperCase(lang);
    } catch (e) {
        return String(s).toUpperCase();
    }
}


export async function setLang(code, persist = true) {
    const c = CODES.has(code) ? code : 'en';
    if (persist) {
        try {
            saveSet(KEY, c);
        } catch (e) {}
    }
    const my = ++loading;
    if (c === 'en') {
        lang = 'en';
        table = null;
    } else {
        try {
            const mod = await
            import (`./i18n/${c}.js`);
            if (my !== loading) return lang;
            table = (mod && mod.default) || null;
            lang = c;
        } catch (e) {
            if (my !== loading) return lang;
            lang = 'en';
            table = null;
        }
    }
    try {
        if (typeof document !== 'undefined') document.documentElement.lang = lang;
    } catch (e) {}
    return lang;
}


export function langSaved() {
    try {
        return CODES.has(saveGet(KEY));
    } catch (e) {
        return false;
    }
}


export function initLang() {
    let saved = null;
    try {
        saved = saveGet(KEY);
    } catch (e) {
        saved = null;
    }
    let code = CODES.has(saved) ? saved : null;
    if (!code) code = matchLocale(sdkLocale());
    if (!code && typeof navigator !== 'undefined') {
        const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
        for (const l of list) {
            code = matchLocale(l);
            if (code) break;
        }
    }
    return setLang(code || 'en', false);
}
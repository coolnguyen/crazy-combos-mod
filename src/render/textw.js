/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









const MAX_FONTS = 96;
const fonts = new Map();



const docFonts = (typeof document !== 'undefined' && document.fonts) || null;
if (docFonts && docFonts.addEventListener) {
    try {
        docFonts.addEventListener('loadingdone', () => fonts.clear());
    } catch (e) {}
}





const JOINED = /[֐-ࣿऀ-෿฀-໿က-႟יִ-﷿ﹰ-﻿]/;


export function glyphs(s) {
    const str = String(s);
    if (JOINED.test(str)) return str ? [str] : [];
    const out = Array.from(str);
    if (!/[︎️]/.test(str)) return out;

    const kept = [];
    for (const ch of out) {
        if (kept.length && (ch === '︎' || ch === '️')) kept[kept.length - 1] += ch;
        else kept.push(ch);
    }
    return kept;
}


export function charW(ctx, ch) {
    if (docFonts && docFonts.status !== 'loaded') return ctx.measureText(ch).width;
    const f = ctx.font;
    let m = fonts.get(f);
    if (!m) {
        if (fonts.size >= MAX_FONTS) fonts.clear();
        m = new Map();
        fonts.set(f, m);
    }
    let w = m.get(ch);
    if (w === undefined) {
        if (m.size >= 4096) m.clear();
        w = ctx.measureText(ch).width;
        m.set(ch, w);
    }
    return w;
}
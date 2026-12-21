/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























import {
    currentLang
} from '../i18n.js';


const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

let installed = false;


export function rtlText(text) {
    return typeof text === 'string' && currentLang() === 'ar' && ARABIC.test(text);
}

function wrap(draw) {
    return function bidiDraw(text, x, y, maxWidth) {
        if (!rtlText(text) || this.direction === 'rtl') {
            return maxWidth === undefined ? draw.call(this, text, x, y) : draw.call(this, text, x, y, maxWidth);
        }
        const dir = this.direction,
            align = this.textAlign;
        this.direction = 'rtl';
        if (align === 'start') this.textAlign = 'left';
        else if (align === 'end') this.textAlign = 'right';
        try {
            return maxWidth === undefined ? draw.call(this, text, x, y) : draw.call(this, text, x, y, maxWidth);
        } finally {
            this.direction = dir;
            this.textAlign = align;
        }
    };
}


export function installBidi() {
    if (installed || typeof window === 'undefined') return;
    installed = true;
    try {
        const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(String(location.hostname || ''));
        if (local && /[?&]bidi=0(?:&|$)/.test(String(location.search || ''))) return;
    } catch (e) {}
    for (const C of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) {
        const P = C && C.prototype;
        if (!P || typeof P.fillText !== 'function') continue;
        P.fillText = wrap(P.fillText);
        if (typeof P.strokeText === 'function') P.strokeText = wrap(P.strokeText);
    }
}
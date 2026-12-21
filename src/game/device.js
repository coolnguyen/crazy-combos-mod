/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























const CLASSES = {
    desktop: 1,
    mobile: 1,
    tablet: 1
};



const TABLET_MIN_SHORT = 900;




const VIEWS = {
    desktop: {
        w: 1920,
        h: 1080
    },


    tablet: {
        w: 1280,
        h: 720
    },
    mobile: {
        w: 1280,
        h: 720
    },
};








const SMALL_FIT = 1200;

let resolved = null;
let resolvedView = null;

function fromQuery() {
    try {
        const q = new URLSearchParams(location.search).get('device');
        return q && CLASSES[q] ? q : null;
    } catch (e) {
        return null;
    }
}






export function sdkDeviceType() {
    try {
        const info = window.CrazyGames.SDK.user.systemInfo;
        const t = info && info.device && info.device.type;
        return t && CLASSES[t] ? t : null;
    } catch (e) {
        return null;
    }
}

function fromMedia() {
    try {
        const coarse = typeof matchMedia === 'function' &&
            matchMedia('(pointer: coarse)').matches;
        const touches = (navigator.maxTouchPoints || 0) > 0;
        if (!coarse || !touches) return 'desktop';
        const short = Math.min(window.innerWidth || 0, window.innerHeight || 0);
        return short >= TABLET_MIN_SHORT ? 'tablet' : 'mobile';
    } catch (e) {
        return 'desktop';
    }
}


export function deviceClass() {
    if (resolved) return resolved;
    resolved = fromQuery() || fromMedia();
    return resolved;
}


export function isTouch() {
    return deviceClass() !== 'desktop';
}

function viewFromQuery() {
    try {
        const q = new URLSearchParams(location.search).get('view');
        return q && CLASSES[q] ? q : null;
    } catch (e) {
        return null;
    }
}






export function desktopViewFor(w, h) {
    if (!(w > 0) || !(h > 0)) return 'desktop';
    const fitW = Math.min(w, h * 16 / 9);
    return fitW < SMALL_FIT ? 'mobile' : 'desktop';
}












export function viewClass() {
    if (resolvedView) return resolvedView;
    const v = viewFromQuery() || (isTouch() ? deviceClass() : 'desktop');




    resolvedView = v === 'tablet' ? 'mobile' : v;
    return resolvedView;
}








export function uiCompact() {
    return viewClass() === 'mobile';
}







export function viewFor(cls) {
    return { ...(VIEWS[cls || viewClass()] || VIEWS.desktop)
    };
}











let probe = null;

let qInsets;

function insetsFromQuery() {
    if (qInsets !== undefined) return qInsets;
    qInsets = null;
    try {
        const v = new URLSearchParams(location.search).get('insets');
        const n = v ? v.split(',').map((x) => Math.max(0, parseFloat(x) || 0)) : null;
        if (n && n.length === 4) qInsets = {
            top: n[0],
            right: n[1],
            bottom: n[2],
            left: n[3]
        };
    } catch (e) {
        qInsets = null;
    }
    return qInsets;
}

function ensureProbe() {
    if (probe || typeof document === 'undefined' || !document.body) return probe;
    probe = document.createElement('div');
    const s = probe.style;
    s.position = 'fixed';
    s.left = '0';
    s.top = '0';
    s.width = '0';
    s.height = '0';
    s.pointerEvents = 'none';
    s.visibility = 'hidden';







    s.paddingTop = 'var(--safe-area-inset-top, env(safe-area-inset-top, 0px))';
    s.paddingRight = 'var(--safe-area-inset-right, env(safe-area-inset-right, 0px))';
    s.paddingBottom = 'var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))';
    s.paddingLeft = 'var(--safe-area-inset-left, env(safe-area-inset-left, 0px))';
    document.body.appendChild(probe);
    return probe;
}






export function pageInsets() {
    const zero = {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
    };
    if (!isTouch()) return zero;


    const q = insetsFromQuery();
    if (q) return q;
    try {
        const el = ensureProbe();
        if (!el) return zero;
        const cs = getComputedStyle(el);
        const px = (v) => Math.max(0, parseFloat(v) || 0);
        return {
            top: px(cs.paddingTop),
            right: px(cs.paddingRight),
            bottom: px(cs.paddingBottom),
            left: px(cs.paddingLeft),
        };
    } catch (e) {
        return zero;
    }
}









export function readSafeArea(canvas, view) {
    const zero = {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
    };
    if (!isTouch()) return zero;
    try {
        const insets = pageInsets();
        const r = canvas.getBoundingClientRect();
        if (!(r.width > 0) || !(r.height > 0)) return zero;

        const overX = (i, edge) => Math.max(0, i - edge);
        const kx = view.w / r.width;
        const ky = view.h / r.height;
        const vw = window.innerWidth || r.width;
        const vh = window.innerHeight || r.height;
        return {
            top: overX(insets.top, r.top) * ky,
            bottom: overX(insets.bottom, vh - r.bottom) * ky,
            left: overX(insets.left, r.left) * kx,
            right: overX(insets.right, vw - r.right) * kx,
        };
    } catch (e) {
        return zero;
    }
}
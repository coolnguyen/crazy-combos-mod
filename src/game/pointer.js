/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















const pool = [];
let count = 0;
let hoverId = null;



const keeps = [];
let nKeep = 0;






let shiftX = 0,
    shiftY = 0,
    shiftK = 1;





const FRAME = {
    css: 1,
    h: 1080,
    foot: 0,
    low: Infinity
};

function ptrOf(game) {
    const p = game && game.input && game.input.pointer;
    return p && p.seen ? p : null;
}

function topAt(x, y) {
    for (let i = count - 1; i >= 0; i--) {
        const h = pool[i];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
}


export function beginHits(game) {
    const p = ptrOf(game);
    const h = p ? topAt(p.x, p.y) : null;
    hoverId = h ? h.id : null;
    count = 0;
    nKeep = 0;
    shiftX = 0;
    shiftY = 0;
    shiftK = 1;
    const r = game && game.res;
    FRAME.css = r && typeof r.cssScale === 'number' && r.cssScale > 0 ? Math.min(1, r.cssScale) : 1;
    FRAME.h = (game && game.view && game.view.h) || 1080;
    const b = game && game.adBand,
        sf = game && game.safe;
    FRAME.foot = Math.max(b && b.bottom > 0 ? b.bottom : 0, (sf && sf.bottom) || 0);
    FRAME.low = Infinity;
}


export function shiftHits(dx, dy, k = 1) {
    shiftX = dx || 0;
    shiftY = dy || 0;
    shiftK = k > 0 ? k : 1;
}


export function frameView() {
    return FRAME;
}






export function lowestAbove(x, w, top, bottom) {
    let low = -Infinity;
    x = x * shiftK + shiftX;
    w *= shiftK;
    top = top * shiftK + shiftY;
    bottom = bottom * shiftK + shiftY;
    for (let i = 0; i < count; i++) {
        const r = pool[i];
        if (x < r.x + r.w && r.x < x + w && r.y < top && r.y + r.h < bottom) low = Math.max(low, r.y + r.h);
    }
    return low === -Infinity ? low : (low - shiftY) / shiftK;
}


export function addKeep(x, y, w, h) {
    let r = keeps[nKeep];
    if (!r) {
        r = {
            x: 0,
            y: 0,
            w: 0,
            h: 0
        };
        keeps[nKeep] = r;
    }
    r.x = x * shiftK + shiftX;
    r.y = y * shiftK + shiftY;
    r.w = w * shiftK;
    r.h = h * shiftK;
    nKeep++;
}





export function blockedBy(x, y, w, h, skip = '') {
    x = x * shiftK + shiftX;
    y = y * shiftK + shiftY;
    w *= shiftK;
    h *= shiftK;
    for (let i = 0; i < count; i++) {
        const r = pool[i];
        if (r.id !== skip && x < r.x + r.w && r.x < x + w && y < r.y + r.h && r.y < y + h) return r;
    }
    for (let i = 0; i < nKeep; i++) {
        const r = keeps[i];
        if (x < r.x + r.w && r.x < x + w && y < r.y + r.h && r.y < y + h) return r;
    }
    return null;
}


export function _keepsNow() {
    return keeps.slice(0, nKeep).map((r) => ({
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h
    }));
}

export function _hitsNow() {
    return pool.slice(0, count).map((r) => ({
        id: r.id,
        idx: r.idx,
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        field: !!r.field
    }));
}


export function addHit(id, idx, x, y, w, h) {
    let r = pool[count];
    if (!r) {
        r = {
            id: '',
            idx: 0,
            x: 0,
            y: 0,
            w: 0,
            h: 0,
            field: false
        };
        pool[count] = r;
    }
    r.id = id;
    r.idx = idx | 0;
    r.x = x * shiftK + shiftX;
    r.y = y * shiftK + shiftY;
    r.w = w * shiftK;
    r.h = h * shiftK;
    r.field = false;
    count++;
}








export function markField(id, idx) {
    const r = count > 0 ? pool[count - 1] : null;
    if (r && r.id === id && r.idx === (idx | 0)) r.field = true;
}


export function fieldAt(x, y) {
    const h = topAt(x, y);
    return !!(h && h.field);
}


export function hoverIdx(game, id) {
    const p = ptrOf(game);
    if (!p) return -1;
    const h = topAt(p.x, p.y);
    return h && h.id === id ? h.idx : -1;
}





export function hoverMovedIdx(game, id) {
    const p = ptrOf(game);
    return p && p.moved ? hoverIdx(game, id) : -1;
}


export function clickIdx(game, id) {
    const p = ptrOf(game);
    if (!p || !p.clicked) return -1;
    return hoverIdx(game, id);
}


export function consumeClick(game) {
    const p = game && game.input && game.input.pointer;
    if (p) p.clicked = false;
}


export function overAnyHit() {
    return hoverId !== null;
}













export function rectOf(id, idx) {
    for (let i = count - 1; i >= 0; i--) {
        const h = pool[i];
        if (h.id === id && h.idx === (idx | 0)) return h;
    }
    return null;
}







export function hitList() {
    const out = [];
    for (let i = 0; i < count; i++) {
        const h = pool[i];
        out.push({
            id: h.id,
            idx: h.idx,
            x: h.x,
            y: h.y,
            w: h.w,
            h: h.h
        });
    }
    return out;
}


export function hitAt(x, y) {
    return topAt(x, y);
}
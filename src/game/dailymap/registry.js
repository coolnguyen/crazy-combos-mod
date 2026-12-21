/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









const held = new Map();
const listeners = new Set();

function changed() {
    for (const fn of [...listeners]) {
        try {
            fn(heldIds());
        } catch (e) {}
    }
}


export function hold(id, def, extra = {}) {
    if (typeof id !== 'string' || !def) return;
    const had = held.has(id);
    held.set(id, {
        def,
        pkg: extra.pkg || null,
        nav: extra.nav || null
    });
    if (!had) changed();
}


export function def(id) {
    const h = held.get(id);
    return h ? h.def : null;
}

export function pkgOf(id) {
    const h = held.get(id);
    return h ? h.pkg : null;
}

export function navOf(id) {
    const h = held.get(id);
    return h ? h.nav : null;
}


export function setNav(id, nav) {
    const h = held.get(id);
    if (h) h.nav = nav;
}

export function has(id) {
    return held.has(id);
}


export function heldIds() {
    return [...held.keys()];
}


export function onHeldChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

export function drop(id) {
    if (held.delete(id)) changed();
}




let onList = [];
export function setOn(names) {
    onList = Array.isArray(names) ? names.filter((n) => typeof n === 'string').slice(0, 64) : [];
}
export function onNames() {
    return onList.slice();
}

export function clearForTests() {
    held.clear();
    listeners.clear();
    onList = [];
}
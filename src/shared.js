/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

export const TAU = Math.PI * 2;

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const len = (x, y) => Math.hypot(x, y);
export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const angleTo = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);

export function norm(x, y) {
    const l = Math.hypot(x, y);
    return l > 1e-6 ? {
        x: x / l,
        y: y / l
    } : {
        x: 1,
        y: 0
    };
}



export function mulberry32(seed) {
    let a = seed >>> 0;
    return function() {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export class EventBus {
    constructor() {
        this.map = new Map();
    }
    on(name, fn) {
        if (!this.map.has(name)) this.map.set(name, []);
        this.map.get(name).push(fn);
        return () => this.off(name, fn);
    }
    off(name, fn) {
        const arr = this.map.get(name);
        if (arr) {
            const i = arr.indexOf(fn);
            if (i >= 0) arr.splice(i, 1);
        }
    }
    emit(name, payload) {
        const arr = this.map.get(name);
        if (arr)
            for (const fn of arr.slice()) fn(payload);
    }
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




export function slabHash(slabs) {
    let h = 2166136261 >>> 0;
    for (const s of slabs) {
        for (const v of [s.x, s.y, s.w, s.h]) {
            h ^= Math.round(v) & 0xffff;
            h = Math.imul(h, 16777619) >>> 0;
        }
    }
    return h;
}
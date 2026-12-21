/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











const MAX = 128;
const tables = new WeakMap();

export function gradient(ctx, key, build) {
    let cache = tables.get(ctx);
    if (!cache) {
        cache = new Map();
        tables.set(ctx, cache);
    }
    let g = cache.get(key);
    if (g) return g;
    g = build(ctx);
    if (!g) return g;
    if (cache.size >= MAX) cache.clear();
    cache.set(key, g);
    return g;
}
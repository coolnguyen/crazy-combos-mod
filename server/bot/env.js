/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















export const ENV = (typeof process !== 'undefined' && process && process.env) ? process.env : {};
export const IS_NODE = typeof process !== 'undefined' && !!(process.versions && process.versions.node);

let fsMod = null;
if (IS_NODE) {
    try {
        fsMod = await
        import ('node:fs');
    } catch {
        fsMod = null;
    }
}

export const nodeFs = () => fsMod;

const DATA = new Map();

export function registerData(key, obj) {
    DATA.set(key, obj);
}
export function hasData(key) {
    return DATA.has(key);
}






export function readJSON(key) {
    if (DATA.has(key)) return DATA.get(key);
    if (!fsMod) return null;
    try {
        return JSON.parse(fsMod.readFileSync(new URL(`./${key}`,
            import.meta.url), 'utf8'));
    } catch {
        return null;
    }
}
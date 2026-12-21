/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
























export const TIERS = Object.freeze({
    full: Object.freeze({
        stepHz: 60,
        snapHz: 20,
        brainEvery: 6,
        predictEvery: 1
    }),
    lite: Object.freeze({
        stepHz: 60,
        snapHz: 20,
        brainEvery: 8,
        predictEvery: 2
    }),
    min: Object.freeze({
        stepHz: 30,
        snapHz: 15,
        brainEvery: 18,
        predictEvery: 0
    }),
});


export function tierOf(name) {
    return name === 'lite' || name === 'min' ? TIERS[name] : null;
}



export function bodyTier(t) {
    if (!t) return null;
    return {
        fs: Math.max(1, Math.round(60 / t.stepHz)),
        brainEvery: t.brainEvery,
        predictEvery: t.predictEvery
    };
}
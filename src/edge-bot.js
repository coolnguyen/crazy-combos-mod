/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















export const TIERS = Object.freeze(['full', 'lite', 'min']);

export const TIER_FULL_MAX_MS = 4;
export const TIER_LITE_MAX_MS = 8;

export const TIER_SHIM_HZ = Object.freeze({
    full: 20,
    lite: 20,
    min: 15
});

export const HOST_MAX_BOTS = 5;
const LIVE_MAX_DROPS = 3;
const LIVE_MIN_STEPS = 600;

const isTier = (t) => TIERS.includes(t);


export function tierForBench(mean) {
    if (!(mean > 0) || mean <= TIER_FULL_MAX_MS) return 'full';
    return mean <= TIER_LITE_MAX_MS ? 'lite' : 'min';
}


export function lowerTier(a, b) {
    const i = Math.max(TIERS.indexOf(isTier(a) ? a : 'full'), TIERS.indexOf(isTier(b) ? b : 'full'));
    return TIERS[i];
}


export function stepDown(t) {
    return t === 'full' ? 'lite' : 'min';
}



export function tierOfScore(score) {
    if (!score) return 'full';
    return lowerTier(tierForBench(score.mean), score.etier);
}


export function tierLiveOk(st, t) {
    if (!st || !(st.steps > LIVE_MIN_STEPS)) return true;
    if (st.drops > LIVE_MAX_DROPS) return false;
    const line = t === 'full' ? TIER_FULL_MAX_MS : t === 'lite' ? TIER_LITE_MAX_MS : Infinity;
    return st.workMs / st.steps <= line;
}



export function botCapacity(tier, mean) {
    if (tier === 'min' || !(mean > 0)) return 0;
    if (tier === 'lite') return 1;
    return Math.max(1, Math.min(HOST_MAX_BOTS, Math.floor(TIER_FULL_MAX_MS / mean)));
}
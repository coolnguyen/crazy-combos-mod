/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












export const WIN_FIRST = 'first';
export const FIRST_MIN = 2;
export const FIRST_MAX = 10;
export const FIRST_DEFAULT = 5;
export const ROUNDS_MIN = 3;

export const ROUND_CAP = {
    2: 30,
    3: 35,
    4: 40,
    5: 45,
    6: 50
};


export const isFirstTo = (meta) => !!meta && meta.win === WIN_FIRST;


export function roundsRange(first, seats) {
    return first ? [FIRST_MIN, FIRST_MAX] : [ROUNDS_MIN, ROUND_CAP[seats | 0] || 30];
}


export function clampRounds(v, first, seats) {
    const [lo, hi] = roundsRange(first, seats);
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : (first ? FIRST_DEFAULT : 5);
}





export function longestMatch(target, seats, teams) {
    const sides = teams ? 2 : Math.max(2, seats | 0);
    return sides * (Math.max(1, target | 0) - 1) + 1;
}
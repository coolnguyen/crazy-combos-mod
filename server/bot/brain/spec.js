/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






import {
    baseStats
} from '../../../src/combat/stats.js';

export const VERSION = 1;


export const EVERY = 6;






















export const CARD_IDS = [
    'bigBullet', 'quickShot', 'poison', 'huge', 'tank', 'burst', 'coldBullets',
    'combine', 'dazzle', 'fastball', 'fastForward', 'steadyShot',
    'timedDetonation', 'windUp', 'leech', 'grow', 'buckshot', 'spray',
    'glassCannon', 'quickReload', 'barrage', 'carefulPlanning',
    'explosiveBullets', 'mayhem', 'parasite', 'ricochet', 'targetBounce',
    'homing', 'thruster', 'brawler', 'chase', 'scavenger', 'decay', 'sneaky',
    'pristinePerseverance', 'tasteOfBlood', 'demonicPact', 'drillAmmo',
    'remote', 'toxicCloud', 'trickster', 'chillingPresence', 'lifeStealer',
    'phoenix', 'radiance',
];
export const N_CARDS = CARD_IDS.length;












const STATS = [
    ['maxHp', 100],
    ['moveSpeedMul', 1],
    ['lifesteal', 0],
    ['damage', 55],
    ['ammo', 3],
    ['shotCooldown', 0.3],
    ['reloadAdd', 0],
    ['reloadMul', 1],
    ['blockAdd', 0],
    ['blockMul', 1],
    ['pellets', 1],
    ['bursts', 0],
    ['burstGap', 0],
    ['spread', 0],
    ['knockbackMul', 1],
    ['noAutoFire', 0],
    ['hpCostPerShot', 0],
    ['speedMul', 1],
    ['gravityMul', 1],
    ['simSpeed', 1],
    ['drag', 0],
    ['dragMinSpeed', 0],
    ['lifetime', 15],
    ['sizeAdd', 0],
    ['bounces', 0],
    ['edgeBounce', 0],
    ['bounceDamageMul', 1],
    ['bounceSpeedMul', 1],
    ['targetBounce', 0],
    ['homing', 0],
    ['sneaky', 0],
    ['remote', 0],
    ['grow', 0],
    ['drill', 0],
    ['slow', 0],
    ['poison', 0],
    ['parasite', 0],
    ['dazzle', 0],
    ['thruster', 0],
    ['explosive', 0],
    ['timedDetonation', 0],
    ['toxicCloud', 0],
    ['demonic', 0],
    ['brawler', 0],
    ['chase', 0],
    ['chilling', 0],
    ['decay', 0],
    ['lifeStealer', 0],
    ['pristine', 0],
    ['radiance', 0],
    ['tasteOfBlood', 0],
    ['scavenger', 0],
    ['respawnCharges', 0],
    ['reloadTime', 2],
    ['blockCooldown', 4],
    ['bulletSpeed', 2700],
    ['bulletGravity', 5400],
    ['bulletSize', 20.270446533812606],
    ['range', 40500],
];

export const STAT_KEYS = STATS.map((s) => s[0]);
export const STAT_BASE = STATS.map((s) => s[1]);
export const N_STATS = STAT_KEYS.length;

export function unseenStats() {
    const base = baseStats();
    const known = new Set(STAT_KEYS);
    return Object.keys(base).filter((k) => !k.startsWith('_') && (typeof base[k] === 'number' || typeof base[k] === 'boolean') && !known.has(k));
}

export const K_SPOTS = 24;
export const F_SPOT = 28;
export const K_SHOTS = 4;
export const F_SHOT = 8;
export const K_THREATS = 32;
export const F_THREAT = 14;
export const S_DIM = 144;


export const GO_N = K_SPOTS + 1;
export const MICRO_N = 9;
export const CROUCH_N = 2;
export const AIM_BINS_DEG = [-12, -6, -3, -1, 0, 1, 3, 6, 12];
export const AIM_N = AIM_BINS_DEG.length;
export const AIM_CENTER = 4;
export const FIRE_N = 2;
export const BLOCK_N = 3;

export const MICRO = K_SPOTS;

export function specJSON() {
    return {
        VERSION,
        EVERY,
        CARD_IDS,
        N_CARDS,
        STAT_KEYS,
        STAT_BASE,
        N_STATS,
        K_SPOTS,
        F_SPOT,
        K_SHOTS,
        F_SHOT,
        K_THREATS,
        F_THREAT,
        S_DIM,
        GO_N,
        MICRO_N,
        CROUCH_N,
        AIM_BINS_DEG,
        AIM_N,
        AIM_CENTER,
        FIRE_N,
        BLOCK_N,
        MICRO,
    };
}
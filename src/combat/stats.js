/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




















import {
    clamp
} from '../shared.js';
import {
    cardById
} from './cards.js';
import {
    gunById,
    gearParts,
    gearReach,
    DEFAULT_GUN
} from './guns.js';
import {
    applyWear
} from './wear.js';
import {
    U,
    BASE_DAMAGE,
    BASE_COOLDOWN,
    BASE_RELOAD,
    BASE_BLOCK_COOLDOWN,
    BASE_AMMO,
    BASE_SPEED_U,
    BULLET_GRAVITY_U,
    BULLET_LIFETIME,
    bodyScale,
    bodyMass,
    BASE_BODY_SCALE,
    hitRadiusPx,
} from './rounds.js';

const BASE_RADIUS = 54;
const MAX_SIZE = 1.3;

export function baseStats(gameMods = null) {
    const s = {

        maxHp: 100,
        _wearHp: 0,



        moveSpeedMul: 1,
        lifesteal: 0,
        overheal: 0,





        jumpMul: 1,
        bodyGravityMul: 1,
        slideMul: 1,
        jumpChainMul: 1,
        featherFall: false,
        noWallSplat: false,
        noSlide: false,
        wallCling: false,
        airJumps: 0,
        dash: 0,
        dashCdAdd: 0,
        blink: false,
        slam: 0,
        slideTackle: 0,
        bayonet: 0,
        grapple: 0,


        damageTakenMul: 1,
        knockbackTaken: 1,
        invulnOnRevive: 0,





        blessed: 0,
        curseReturn: 0,
        marked: false,

        luckyDraw: false,


        damage: BASE_DAMAGE,
        ammo: BASE_AMMO,
        shotCooldown: BASE_COOLDOWN,
        reloadAdd: 0,
        reloadMul: 1,
        blockAdd: 0,
        blockMul: 1,
        pellets: 1,
        bursts: 0,
        burstGap: 0,
        spread: 0,
        knockbackMul: 1,
        noAutoFire: false,
        hpCostPerShot: 0,


        speedMul: 1,
        gravityMul: 1,
        simSpeed: 1,
        drag: 0,
        dragMinSpeed: 0,
        lifetime: BULLET_LIFETIME,
        sizeAdd: 0,
        bounces: 0,
        edgeBounce: false,
        bounceDamageMul: 1,
        bounceSpeedMul: 1,
        targetBounce: 0,
        homing: 0,
        sneaky: 0,
        remote: 0,
        grow: 0,
        drill: 0,
        slow: 0,
        poison: 0,
        parasite: 0,
        dazzle: 0,
        thruster: 0,
        explosive: 0,
        timedDetonation: 0,
        toxicCloud: 0,
        demonic: 0,

        shatter: 0,
        rapidSpread: 0,
        wallSplat: 0,
        smartSeeker: 0,
        rocketJump: 0,
        cluster: 0,
        luckyShot: 0,
        roulette: 0,
        momentum: 0,
        recoil: 0,
        backfire: 0,
        detonate: false,
        autoBlock: false,

        slideNoSpread: false,
        slideDamageMul: 1,



        spreadMul: 1,
        _wearSpread: 1,

        muzzleReach: 0,
        farDist: 0,
        farMul: 1,
        nearDist: 0,
        nearMul: 1,
        stealthT: 0,
        laser: false,
        aimLine: false,
        flashlight: false,
        tracer: false,
        spinUp: 0,
        spinSlow: 0,

        kinetic: 0,
        panicBlock: 0,
        airKick: 0,
        idleReload: 0,
        tesla: 0,
        turret: 0,


        brawler: 0,
        chase: 0,
        chilling: 0,
        decay: 0,
        lifeStealer: 0,
        pristine: 0,
        radiance: 0,
        tasteOfBlood: 0,
        scavenger: false,
        respawnCharges: 0,


        reloadTime: BASE_RELOAD,
        blockCooldown: BASE_BLOCK_COOLDOWN,
        bulletSpeed: 0,
        bulletGravity: 0,
        bulletSize: 0,
        range: 0,
        _baseDamage: BASE_DAMAGE,
    };


    if (gameMods) {
        if (gameMods.halfdmg) {
            s.damage *= 0.5;
            s._baseDamage *= 0.5;
        }
        if (gameMods.doublehp) s.maxHp *= 2;
        if (gameMods.doublespeed) s.moveSpeedMul *= 2;
    }
    deriveStats(s, gameMods);
    return s;
}









export function applyGear(s, gear, gameMods = null) {
    if (!gear) return s;
    const g = gunById(gear.g);
    const bags = [];
    if (g && g.id !== DEFAULT_GUN) bags.push(g.mods);
    for (const p of gearParts(gear)) bags.push(p.mods);
    if (!bags.length) return s;
    const d0 = s.damage;
    for (const mods of bags) {
        if (!mods) continue;
        if (mods.mul)
            for (const k in mods.mul)
                if (typeof s[k] === 'number') s[k] *= mods.mul[k];
        if (mods.add)
            for (const k in mods.add)
                if (typeof s[k] === 'number') s[k] += mods.add[k];
        if (mods.min)
            for (const k in mods.min)
                if (typeof s[k] === 'number') s[k] = Math.min(s[k], mods.min[k]);
        if (mods.flags)
            for (const k in mods.flags) s[k] = !!(s[k] || mods.flags[k]);
    }
    if (d0 > 0) s._baseDamage *= s.damage / d0;
    s.muzzleReach = gearReach(gear);
    s.ammo = Math.max(1, Math.round(s.ammo));
    s.pellets = Math.max(1, Math.round(s.pellets));
    s.bounces = Math.max(0, Math.round(s.bounces));
    s.spread = Math.max(0, s.spread);
    s.shotCooldown = Math.max(0, s.shotCooldown);
    deriveStats(s, gameMods);
    return s;
}





export function statsFor(player) {
    const s = baseStats((player && player.gameMods) || null);
    if (player && player.gear) applyGear(s, player.gear, player.gameMods || null);
    if (player && player.wear) {
        applyWear(s, player.wear);
        deriveStats(s, player.gameMods || null);
    }
    return s;
}


export function applyModClamps(stats, gameMods) {
    if (!gameMods) return;
    if (gameMods.oneammo) stats.ammo = 1;
    if (gameMods.instareload) stats.reloadTime = 0.15;
}


export function deriveStats(s, gameMods = null) {
    s.reloadTime = Math.max(0, (BASE_RELOAD + s.reloadAdd) * s.reloadMul);
    s.blockCooldown = Math.max(0, (BASE_BLOCK_COOLDOWN + s.blockAdd) * s.blockMul);
    s.bulletSpeed = BASE_SPEED_U * U * s.speedMul;
    s.bulletGravity = BULLET_GRAVITY_U * U * s.gravityMul;
    s.bulletSize = hitRadiusPx(s.damage, s.sizeAdd);
    s.range = s.bulletSpeed * Math.max(0.05, s.simSpeed) * s.lifetime;
    applyModClamps(s, gameMods);
}


const GUN_KEYS = new Set([
    'damage', 'ammo', 'shotCooldown', 'reloadAdd', 'reloadMul', 'pellets', 'bursts',
    'burstGap', 'spread', 'knockbackMul', 'noAutoFire', 'hpCostPerShot', 'speedMul',
    'gravityMul', 'simSpeed', 'drag', 'lifetime', 'sizeAdd', 'bounces', 'edgeBounce',
    'bounceDamageMul', 'bounceSpeedMul', 'targetBounce', 'homing', 'sneaky', 'remote',
    'grow', 'drill', 'slow', 'poison', 'parasite', 'dazzle', 'thruster', 'explosive',
    'timedDetonation', 'toxicCloud', 'demonic', 'scavenger',

    'shatter', 'rapidSpread', 'wallSplat', 'smartSeeker', 'rocketJump', 'cluster',
    'detonate',
    'luckyShot', 'roulette', 'momentum', 'recoil', 'backfire',
    'slideNoSpread', 'slideDamageMul',
]);

function touchesGun(mods) {
    if (mods.bullets) return true;
    for (const bucket of ['mul', 'add', 'min', 'flags']) {
        const o = mods[bucket];
        if (o)
            for (const k in o)
                if (GUN_KEYS.has(k)) return true;
    }
    return false;
}











export function mergeMods(stats, mods, gameMods = null) {
    fillMissing(stats);
    if (!mods) return;
    const bl = mods.bullets;
    if (bl && bl.add > 0) {
        const old = stats.pellets;
        const w = old === 1 ? 1 : bl.add / (bl.add + old);
        if (bl.damageMul !== undefined) {
            const floor = 0.25 * (stats._baseDamage || BASE_DAMAGE);
            const next = stats.damage * (1 - w * (1 - bl.damageMul));
            stats.damage = Math.max(next, Math.min(stats.damage, floor));
        }
        if (bl.knockbackMul !== undefined) {
            stats.knockbackMul *= 1 - w * (1 - bl.knockbackMul);
        }
        stats.pellets = old + bl.add;
    }


    const wearHp = stats._wearHp > 0 ? stats._wearHp : 0;
    stats.maxHp -= wearHp;
    if (mods.mul)
        for (const k in mods.mul) stats[k] *= mods.mul[k];
    if (mods.add)
        for (const k in mods.add) stats[k] += mods.add[k];
    if (mods.min)
        for (const k in mods.min) stats[k] = Math.min(stats[k], mods.min[k]);
    if (mods.flags)
        for (const k in mods.flags) stats[k] = !!(stats[k] || mods.flags[k]);
    if (touchesGun(mods)) stats.dragMinSpeed += 1;



    stats.ammo = Math.max(1, Math.round(stats.ammo));
    stats.pellets = Math.max(1, Math.round(stats.pellets));
    stats.bursts = Math.max(0, Math.round(stats.bursts));
    stats.bounces = Math.max(0, Math.round(stats.bounces));
    stats.maxHp = Math.max(1, stats.maxHp) + wearHp;
    stats.spread = Math.max(0, stats.spread);
    stats.shotCooldown = Math.max(0, stats.shotCooldown);
    stats.respawnCharges = Math.max(0, Math.round(stats.respawnCharges));
    deriveStats(stats, gameMods);
}



let _defaults = null;

function fillMissing(stats) {
    if (!_defaults) _defaults = baseStats();
    for (const k in _defaults) {
        if (stats[k] === undefined) stats[k] = _defaults[k];
    }
}


export function cardCount(player, id) {
    let n = 0;
    const c = player.cards || [];
    for (let i = 0; i < c.length; i++)
        if (c[i] === id) n++;
    return n;
}

export function applyCard(player, card) {
    if (!player.stats) player.stats = statsFor(player);
    mergeMods(player.stats, card.mods, player.gameMods || null);
    player.cards.push(card.id);
    recomputeDerived(player);
    refill(player);
}


function refill(player) {
    player.hp = player.maxHp;
    if (player.reviveLeft < player.stats.respawnCharges) player.reviveLeft = player.stats.respawnCharges;
    if (player.gun) {
        player.gun.ammo = player.stats.ammo;
        player.gun.reloading = false;
        player.gun.reloadT = 0;
        player.gun.cooldown = 0;
    }
}












export function rebuildCards(player, ids) {
    if (!player) return;
    player.stats = statsFor(player);
    if (!player.cards) player.cards = [];
    player.cards.length = 0;
    for (const id of ids || []) {
        const card = cardById(id);
        if (!card) continue;
        mergeMods(player.stats, card.mods, player.gameMods || null);
        player.cards.push(card.id);
    }
    recomputeDerived(player);
    refill(player);
}

















export const SANDBOX_MAX_COPIES = 9;
export const SANDBOX_MAX_CARDS = 40;

export function setCards(player, build) {
    if (!player) return;
    player.stats = statsFor(player);
    if (!player.cards) player.cards = [];
    player.cards.length = 0;
    let total = 0;
    for (const entry of (build || [])) {
        const id = Array.isArray(entry) ? entry[0] : entry;
        const want = Array.isArray(entry) ? (entry[1] | 0) : 1;
        const card = cardById(id);
        if (!card || want <= 0) continue;
        const n = Math.min(want, SANDBOX_MAX_COPIES, SANDBOX_MAX_CARDS - total);
        for (let i = 0; i < n; i++) {
            mergeMods(player.stats, card.mods, player.gameMods || null);
            player.cards.push(card.id);
        }
        total += n;
        if (total >= SANDBOX_MAX_CARDS) break;
    }
    recomputeDerived(player);
    player.hp = player.maxHp;
    if (player.reviveLeft < player.stats.respawnCharges) player.reviveLeft = player.stats.respawnCharges;
    if (player.gun) {
        player.gun.ammo = player.stats.ammo;
        player.gun.reloading = false;
        player.gun.reloadT = 0;
        player.gun.cooldown = 0;
    }
}

export function recomputeDerived(player) {
    const s = player.stats;
    if (!s) return;
    if (!(player.hpFactor > 0)) player.hpFactor = 1;
    if (!(player.sizeFactor > 0)) player.sizeFactor = 1;
    const ratio = player.maxHp > 0 ? clamp(player.hp / player.maxHp, 0, 1) : 1;

    const w = s._wearHp > 0 ? s._wearHp : 0;
    player.maxHp = (s.maxHp - w) * player.hpFactor + w;
    player.hp = ratio * player.maxHp;
    updateBody(player);
    if (player.reviveLeft === undefined) player.reviveLeft = s.respawnCharges || 0;
}


export function updateBody(player) {
    const sf = player.sizeFactor > 0 ? player.sizeFactor : 1;


    const sc = Math.min(bodyScale(player.maxHp), BASE_BODY_SCALE * MAX_SIZE);
    player.bodyScale = sc * sf;
    player.radius = BASE_RADIUS * (sc / BASE_BODY_SCALE) * sf;
    player.mass = bodyMass(player.maxHp);
}






export function scaleHp(player, f, sizeMul = 1) {
    const w = player.stats && player.stats._wearHp > 0 ? player.stats._wearHp : 0;
    const was = player.maxHp;
    player.maxHp = w ? (player.maxHp - w) * f + w : player.maxHp * f;
    player.hp *= w && was > 0 ? player.maxHp / was : f;
    player.hpFactor = (player.hpFactor > 0 ? player.hpFactor : 1) * f;
    player.sizeFactor = (player.sizeFactor > 0 ? player.sizeFactor : 1) * sizeMul;
    updateBody(player);
}
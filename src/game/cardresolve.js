/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




























import {
    mulberry32
} from '../shared.js';
import {
    isPickEnemy,
    isGunGame
} from './ltm.js';
import {
    CARDS,
    cardById,
    cardAllowed,
    isCurseId,
    variantsOf,
} from '../combat/cards.js';
import {
    applyCard,
    rebuildCards
} from '../combat/stats.js';

export const ROLL_GOOD = 0.6;
export const MYSTERY_RARE = 0.25;
export const HEX_CURSES = 2;


export const CLOVER_WEIGHT = {
    common: 10,
    uncommon: 6,
    rare: 2
};





function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function mix(h, v) {
    let x = (h ^ (v | 0)) >>> 0;
    x = Math.imul(x, 2246822519) >>> 0;
    return (((x << 13) | (x >>> 19)) >>> 0);
}







export function pickStream(game, pk, picker, card) {
    const seed = ((pk && pk.seed) | 0) >>> 0;
    let h = mix(seed, 0x85ebca6b);
    h = mix(h, (game && game.match ? game.match.round : 0) | 0);
    h = mix(h, picker ? (picker.index | 0) : 0);
    h = mix(h, picker && picker.cards ? picker.cards.length : 0);
    h = mix(h, hashStr(String((card && card.id) || '')));
    return mulberry32(h >>> 0);
}

















export function cardTargets(game, picker, card) {


    if (!card || (!card.curse && !isPickEnemy(game))) return picker ? [picker] : [];
    const players = (game && game.players) || [];
    const teams = isTeams(game);
    const mine = teams ? teamOf(game, picker) : -1;
    const out = [];
    for (let i = 0; i < players.length; i++) {
        const q = players[i];
        if (!q || q === picker) continue;
        if (teams && teamOf(game, q) === mine) continue;
        out.push(q);
    }
    return out;
}

function isTeams(game) {
    const meta = game && game.online && game.net && game.net.matchMeta;
    return !!(meta && meta.mode === 'teams');
}

function teamOf(game, p) {
    if (!p) return -1;
    const net = game && game.net;
    const mem = net && net.members ? net.members.find((x) => (x.slot | 0) === (p.index | 0)) : null;
    return mem ? (mem.team | 0) : (p.team | 0);
}






export function facesOf(card) {
    if (!card || card.variantOf) return null;
    const v = variantsOf(card.id);
    return v.length >= 2 ? v : null;
}






export function resolveFace(rng, card) {
    const faces = facesOf(card);
    if (!faces) return card;
    const id = rng() < ROLL_GOOD ? faces[0] : faces[1];
    return cardById(id) || card;
}


function plain(card) {
    return !!card && !card.variantOf && !card.curse && !card.mystery &&
        card.special !== 'reroll' && !facesOf(card);
}


function drawOne(rng, player, pool, weights) {
    let total = 0;
    for (const c of pool) total += weights[c.rarity] || 1;
    if (total <= 0) return null;
    let r = rng() * total;
    for (let i = 0; i < pool.length; i++) {
        r -= weights[pool[i].rarity] || 1;
        if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1] || null;
}







export function mysteryPick(rng, player) {
    const want = rng() < MYSTERY_RARE ? 'rare' : 'uncommon';
    const other = want === 'rare' ? 'uncommon' : 'rare';
    const allowed = CARDS.filter((c) => plain(c) && cardAllowed(c, player));
    for (const rarity of [want, other]) {
        const pool = allowed.filter((c) => c.rarity === rarity);
        if (pool.length) return pool[(rng() * pool.length) | 0];
    }
    return null;
}






function hex(game, victim, rng) {
    const pool = CARDS.filter((c) => c.curse && c.rarity === 'common');
    const dealt = [];
    for (let i = 0; i < HEX_CURSES && pool.length; i++) {
        const c = pool.splice((rng() * pool.length) | 0, 1)[0];
        applyCard(victim, c);
        dealt.push(c.id);
    }
    return dealt;
}


function cleanse(player, card) {
    const keep = (player.cards || []).filter((id) => !isCurseId(id));
    keep.push(card.id);
    rebuildCards(player, keep);
}







function reroll(player, card, rng) {
    const n = ((player.cards && player.cards.length) | 0) + 1;
    const weights = player.stats && player.stats.luckyDraw ? CLOVER_WEIGHT : null;
    rebuildCards(player, []);
    const drawn = [];
    for (let i = 0; i < n; i++) {
        const pool = CARDS.filter((c) => plain(c) && cardAllowed(c, player));
        if (!pool.length) break;
        const c = drawOne(rng, player, pool, weights || {
            common: 10,
            uncommon: 4,
            rare: 1
        });
        if (!c) break;
        applyCard(player, c);
        drawn.push(c.id);
    }
    return drawn;
}






function spend(player, key, usedKey) {
    const have = (player.stats && player.stats[key]) | 0;
    const used = player[usedKey] | 0;
    if (used >= have) return false;
    player[usedKey] = used + 1;
    return true;
}


export const wardsLeft = (p) => Math.max(0, ((p && p.stats && p.stats.blessed) | 0) - ((p && p.wardUsed) | 0));
export const bouncesLeft = (p) => Math.max(0, ((p && p.stats && p.stats.curseReturn) | 0) - ((p && p.bounceUsed) | 0));












export const trayIsBuild = (game) => isPickEnemy(game) || isGunGame(game);
export function trayIds(game, p) {
    if (!p) return [];
    if (!trayIsBuild(game) && Array.isArray(p.taken)) return p.taken;
    return Array.isArray(p.cards) ? p.cards : [];
}






function land(game, player, card, rng) {
    switch (card.special) {
        case 'hex':
            return {
                hex: hex(game, player, rng)
            };
        case 'cleanse':
            cleanse(player, card);
            return null;
        case 'reroll':
            return {
                reroll: reroll(player, card, rng)
            };


        case 'pickTwo':
            player.pickTwo = (player.pickTwo | 0) + 1;
            break;
        case 'pickSkip':
            player.pickSkip = (player.pickSkip | 0) + 1;
            break;
        default:
            break;
    }
    applyCard(player, card);
    return null;
}












export function applyPicked(game, picker, card, pk = null) {
    const out = {
        card: card || null,
        faces: null,
        landed: null,
        warded: [],
        bounced: [],
        dealt: null
    };
    if (!card || !picker) return out;
    const rng = pickStream(game, pk, picker, card);


    let real = card;
    const faces = facesOf(card);
    if (faces) {
        real = resolveFace(rng, card);
        out.faces = faces;
        out.landed = real.id;
    } else if (card.special === 'mystery') {
        real = mysteryPick(rng, picker) || card;
        if (real !== card) out.landed = real.id;
    }
    out.card = real;

    (Array.isArray(picker.taken) ? picker.taken : (picker.taken = [])).push(real.id);


    const targets = cardTargets(game, picker, real);
    for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        try {
            if (real.curse) {



                if (spend(t, 'curseReturn', 'bounceUsed')) {
                    out.bounced.push(t.index);
                    land(game, picker, real, rng);
                    if (game && game.events) game.events.emit('curseBounce', {
                        from: t,
                        to: picker,
                        card: real
                    });
                    continue;
                }
                if (spend(t, 'blessed', 'wardUsed')) {
                    out.warded.push(t.index);
                    if (game && game.events) game.events.emit('curseWard', {
                        player: t,
                        card: real
                    });
                    continue;
                }
            }
            const info = land(game, t, real, rng);
            if (info) out.dealt = info;
        } catch (e) {}
    }
    return out;
}
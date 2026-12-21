/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */








import {
    baseStats,
    mergeMods
} from '../../src/combat/stats.js';
import {
    CARDS
} from '../../src/combat/cards.js';
import {
    buildProfile
} from './combat.js';
import {
    reach,
    splashRadius
} from './shot.js';
import {
    decideChoice
} from '../jev.js';
import {
    wearLines,
    isBare
} from '../../src/combat/wear.js';
import {
    ENV,
    readJSON
} from './env.js';




let CARD_VALUE = null;

function cardValues() {
    if (CARD_VALUE === null) {
        const f = readJSON('brain/cardvalue.json');
        if (!f) return {};
        CARD_VALUE = f.values || {};
    }
    return CARD_VALUE;
}


const ARCHES = {
    spray: ['spray', 'barrage', 'buckshot', 'burst', 'quickReload', 'scavenger', 'poison', 'coldBullets', 'tasteOfBlood'],
    sniper: ['fastball', 'quickShot', 'steadyShot', 'windUp', 'carefulPlanning', 'combine', 'glassCannon', 'bigBullet', 'fastForward', 'grow'],
    bounce: ['ricochet', 'mayhem', 'trickster', 'targetBounce'],
    wall: ['drillAmmo', 'homing', 'remote', 'sneaky'],
    area: ['explosiveBullets', 'timedDetonation', 'toxicCloud', 'demonicPact'],
    tank: ['huge', 'tank', 'brawler', 'pristinePerseverance', 'decay', 'leech', 'parasite', 'phoenix'],
    aura: ['chillingPresence', 'lifeStealer', 'radiance', 'chase', 'thruster', 'dazzle'],
};
const ARCH_OF = new Map();
for (const [a, ids] of Object.entries(ARCHES))
    for (const id of ids) ARCH_OF.set(id, a);
const THEMES = Object.keys(ARCHES);
const META = new Set(['spray', 'area']);


const CORE_SPAM = new Set(['spray', 'barrage', 'buckshot', 'explosiveBullets', 'timedDetonation', 'toxicCloud']);
const THEME_W = {
    spray: 2,
    area: 2
};
const THEME_W_SUM = THEMES.reduce((a, t) => a + (THEME_W[t] || 1), 0);








export function scoreHandBrain(hand, botCards = [], rng = Math.random) {
    const have = {};
    for (const id of botCards) {
        const a = ARCH_OF.get(id);
        if (a) have[a] = (have[a] || 0) + 1;
    }


    let theme = null;
    if (!botCards.length) {
        let r = rng() * THEME_W_SUM;
        theme = THEMES.find((t) => (r -= THEME_W[t] || 1) <= 0) || THEMES[0];
    }
    const T = 0.6;
    const sc = hand.map((c) => {
        if (!c) return -Infinity;
        const a = ARCH_OF.get(c.id);
        const v = Math.max(-1, Math.min(1, cardValues()[c.id] ?? 0));
        return 0.6 * v + (META.has(a) ? 0.3 : 0) + (CORE_SPAM.has(c.id) ? 0.5 : 0) + (a && a === theme ? 1.2 : 0) + (a ? 0.6 * Math.min(2, have[a] || 0) : 0) + (RARITY_BONUS[c.rarity] || 0);
    });
    const mx = Math.max(...sc);
    const w = sc.map((x) => (Number.isFinite(x) ? Math.exp((x - mx) / T) : 0));
    let r = rng() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < hand.length; i++) {
        r -= w[i];
        if (r <= 0 && hand[i]) return hand[i];
    }
    return hand.find(Boolean);
}

const CARD_BY_ID = new Map(CARDS.map((c) => [c.id, c]));
export const cardName = (id) => (CARD_BY_ID.get(id) || {
    name: id
}).name;



export function statDiff(s) {
    if (!s) return {};
    const b = baseStats();
    const out = {};
    for (const k of Object.keys(s)) {
        if (k.startsWith('_')) continue;
        const v = s[k];
        if (typeof v === 'boolean') {
            if (v !== !!b[k]) out[k] = v;
        } else if (typeof v === 'number' && Math.abs(v - (b[k] || 0)) > 1e-6) out[k] = Math.round(v * 100) / 100;
    }
    return out;
}

const RARITY_BONUS = {
    common: 0,
    uncommon: 0.06,
    rare: 0.12
};




function sustainedDps(s) {
    const pellets = Math.max(1, s.pellets | 0);
    const volley = Math.max(1, s.bursts | 0) * pellets;
    let perBullet = s.damage * (1 + 0.8 * (s.grow || 0));
    if (s.explosive > 0 || s.timedDetonation > 0) perBullet += 30 * Math.min(2.5, splashRadius({ ...s,
        explosive: Math.max(s.explosive || 0, s.timedDetonation || 0)
    }) / 216);
    const pulls = Math.max(1, Math.ceil(Math.max(1, s.ammo) / volley));

    const cd = s.noAutoFire ? Math.max(0.16, s.shotCooldown) : Math.max(0.04, s.shotCooldown);
    const clipTime = pulls * cd + Math.max(0.1, s.reloadTime);
    return (perBullet * volley * pulls) / clipTime * hitEase(s);
}


function hitEase(s) {
    let k = 1 + 0.6 * (s.sizeAdd || 0);
    k *= Math.pow(Math.max(0.2, s.speedMul || 1), 0.2);
    if (s.homing > 0 || s.remote > 0) k *= 1.6;
    if (s.bounces > 0) k *= 1.05;
    if (s.spread > 0.25 && (s.pellets | 0) <= 1) k *= 0.85;
    const r = reach(s);
    if (r < 800) k *= 0.6 + 0.4 * r / 800;
    return Math.min(1.6, Math.max(0.4, k));
}






export function scoreHand(hand, stats, points, rng = Math.random) {
    const s0 = stats || baseStats();
    const dps0 = sustainedDps(s0);
    const deficit = ((points && points[0]) | 0) - ((points && points[1]) | 0);

    const wDps = 1.0;
    const wHp = deficit >= 2 ? 1.5 : deficit >= 1 ? 1.1 : 0.7;
    const wUtil = 0.12;

    let best = hand[0];
    let bestScore = -Infinity;
    for (const card of hand) {
        if (!card) continue;
        const s = { ...s0
        };
        try {
            mergeMods(s, card.mods || {});
        } catch {
            continue;
        }
        if (card.curse) {



            const hurt = (1 - sustainedDps(s) / Math.max(1e-6, dps0)) + wHp * (1 - s.maxHp / Math.max(1, s0.maxHp));
            const cs = 0.6 * hurt + (RARITY_BONUS[card.rarity] || 0) + rng() * 0.09;
            if (cs > bestScore) {
                bestScore = cs;
                best = card;
            }
            continue;
        }
        const score =
            wDps * (sustainedDps(s) / Math.max(1e-6, dps0) - 1) +
            wHp * (s.maxHp / Math.max(1, s0.maxHp) - 1) +
            wHp * 0.5 * ((s.lifesteal || 0) - (s0.lifesteal || 0)) +
            (Math.abs(sustainedDps(s) - dps0) < 1e-6 && s.maxHp === s0.maxHp ? wUtil : 0) -
            1.2 * ((s.hpCostPerShot || 0) * s.ammo / Math.max(1, s.maxHp) - (s0.hpCostPerShot || 0) * s0.ammo / Math.max(1, s0.maxHp)) +
            (RARITY_BONUS[card.rarity] || 0) +
            rng() * 0.09;
        if (score > bestScore) {
            bestScore = score;
            best = card;
        }
    }
    return best;
}









export function worstForEnemy(hand, foeStats, rng = Math.random) {
    const s0 = foeStats || baseStats();
    const dps0 = sustainedDps(s0);
    let best = null,
        bestScore = Infinity;
    for (const card of hand) {
        if (!card) continue;
        const s = { ...s0
        };
        try {
            mergeMods(s, card.mods || {});
        } catch {
            continue;
        }

        const gain = (sustainedDps(s) / Math.max(1e-6, dps0) - 1) + 0.8 * (s.maxHp / Math.max(1, s0.maxHp) - 1) +
            0.4 * ((s.lifesteal || 0) - (s0.lifesteal || 0));


        const utility = Math.abs(sustainedDps(s) - dps0) < 1e-6 && s.maxHp === s0.maxHp ? 0.08 : 0;
        const score = (card.curse ? -1 + Math.min(0, gain) : gain + utility) + (RARITY_BONUS[card.rarity] || 0) * 0.5 + rng() * 0.05;
        if (score < bestScore) {
            bestScore = score;
            best = card;
        }
    }
    return best || hand.find(Boolean) || null;
}


export function pickPayload({
    hand,
    stats,
    humanCards = [],
    botCards = [],
    foeStats = null,
    mapName = '',
    style = '',
    points = [0, 0]
}) {
    const s = stats || baseStats();
    return {
        score: {
            human: points[0] | 0,
            bot: points[1] | 0
        },
        botStats: {
            maxHp: +s.maxHp.toFixed(1),
            damage: +s.damage.toFixed(1),
            pellets: s.pellets,
            ammo: s.ammo,
            shotCooldown: +s.shotCooldown.toFixed(3),
            reloadTime: +s.reloadTime.toFixed(2),
            bulletSpeed: Math.round(s.bulletSpeed),
            reachPx: Math.round(reach(s)),
            bursts: s.bursts | 0,
            spread: s.spread,
            sustainedDps: +sustainedDps(s).toFixed(1),
        },
        botCards: botCards.map(cardName),
        botBuild: buildProfile(s).tags.join(', ') || 'stock pistol',
        botStatChanges: statDiff(s),
        botStyle: style || 'duelist',
        map: mapName,
        opponentCards: humanCards.map(cardName),
        opponentBuild: foeStats ? (buildProfile(foeStats).tags.join(', ') || 'stock pistol') : 'unknown',
        opponentStatChanges: statDiff(foeStats),
        hand: hand.map((c) => ({
            id: c.id,
            name: c.name,
            rarity: c.rarity,
            effects: (c.deltas || []).map((d) => d.label),
        })),
    };
}


const FAMILY_NAME = {
    spray: 'spray',
    sniper: 'sniper',
    bounce: 'ricochet',
    wall: 'wall-ignoring',
    area: 'explosive',
    tank: 'tank',
    aura: 'aura/brawler'
};
const effectsOf = (c) => (c && c.deltas ? c.deltas.map((d) => d.label).filter(Boolean).join(', ') : '');
const describe = (id) => {
    const c = CARD_BY_ID.get(id);
    const fx = effectsOf(c);
    return `${c ? c.name : id}${fx ? ` (${fx})` : ''}`;
};
const JEV_INSTRUCTIONS = [
    'Pick ONE upgrade card for my player in a 1v1 platform shooter duel (a card-combo arena game).',
    'Build the strongest, most fun combo with my_cards against opponent_cards: stack the family I already hold',
    '(bounces for a bouncy gun, on-hit effects for spray, damage and speed for a sniper), counter the opponent',
    '(vs a sniper: HP, spray or wall-ignoring rounds; vs spray: HP and range; vs tanks: damage over time or burst;',
    'vs brawlers: range and knockback), and prefer survivability when behind on score. Avoid anti-synergy',
    '(Wind Up or Careful Planning on a spray gun, Buckshot on a sniper, Glass Cannon when already fragile).',
    'Spray and explosive builds are strong right now: with no clear build yet, lean into them.',
].join(' ');


export function jevQuestion({
    hand,
    botCards = [],
    humanCards = [],
    stats = null,
    foeStats = null,
    mapName = '',
    points = [0, 0],
    mySlot = 1,
    wear = null,
    foeWear = null
}) {
    const options = {};
    for (const c of hand) {
        if (!c || options[c.id]) continue;
        const fam = ARCH_OF.get(c.id);
        options[c.id] = `${c.name} — ${effectsOf(c) || 'no stat change'}. Family: ${fam ? FAMILY_NAME[fam] : 'none'}.`;
    }
    let foePts = 0;
    for (let i = 0; i < points.length; i++)
        if (i !== mySlot) foePts = Math.max(foePts, points[i] | 0);
    const state = {
        my_cards: botCards.map(describe),
        my_build: stats ? (buildProfile(stats).tags.join(', ') || 'stock pistol') : 'stock pistol',
        opponent_cards: humanCards.map(describe),
        opponent_build: foeStats ? (buildProfile(foeStats).tags.join(', ') || 'stock pistol') : 'unknown',
        score: {
            me: points[mySlot] | 0,
            opponent: foePts
        },
        map: mapName || 'unknown',
    };

    if (wear && !isBare(wear)) state.my_outfit = wearLines(wear);
    if (foeWear && !isBare(foeWear)) state.opponent_outfit = wearLines(foeWear);
    return {
        options,
        state
    };
}






export function sampleJev(hand, probabilities, rng = Math.random, brain = true) {
    const cards = hand.filter((c) => c && Number.isFinite(probabilities[c.id]));
    if (!cards.length) return null;
    const V = brain ? cardValues() : {};
    const w = cards.map((c) => Math.pow(Math.max(0, probabilities[c.id]) + 1e-6, 1 / 0.7) * Math.exp(0.6 * Math.max(-1, Math.min(1, V[c.id] ?? 0))));
    let r = rng() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < cards.length; i++) {
        r -= w[i];
        if (r <= 0) return cards[i];
    }
    return cards[cards.length - 1];
}













export const BOT_SKIP_CARDS = new Set([
    'moonBoots', 'bunnyHop', 'slickSlides', 'featherFall', 'rocketJump', 'momentum', 'sprinter', 'allIn',

    'wallCling', 'dash', 'doubleJump', 'slam', 'slideTackle', 'blink', 'grapple',


    'wildLegs', 'mysteryCard', 'reroll',
]);

export async function choosePick({
    hand,
    stats,
    humanCards = [],
    botCards = [],
    foeStats = null,
    mapName = '',
    points = [0, 0],
    rng = Math.random,
    log = () => {},
    brain = false,
    mySlot = 1,
    jev = true,
    timeoutMs = 2500,
    oracle = null,
    wear = null,
    foeWear = null
}) {
    const fallback = () => (brain ?
        {
            card: scoreHandBrain(hand, botCards, rng),
            via: 'brain-values'
        } :
        {
            card: scoreHand(hand, stats, points, rng),
            via: 'heuristic'
        });
    if (!hand || !hand.length) return {
        card: null,
        via: 'empty'
    };
    if (!jev || new Set(hand.filter(Boolean).map((c) => c.id)).size < 2) return fallback();
    if (!ENV.OPENROUTER_API_KEY) {




        if (!oracle) return fallback();
        let r = null;
        try {
            let foePts = 0;
            for (let i = 0; i < points.length; i++)
                if (i !== mySlot) foePts = Math.max(foePts, points[i] | 0);
            const ask = {
                hand: hand.map((c) => c.id),
                mine: botCards,
                foe: humanCards,
                map: mapName,
                pts: [points[mySlot] | 0, foePts]
            };
            if (wear) ask.wt = wear.join('');
            if (foeWear) ask.fwt = foeWear.join('');
            r = await oracle(ask);
        } catch {
            r = null;
        }
        const card = r && r.via === 'jev' ? hand.find((c) => c && c.id === r.id) : null;
        if (card) return r.p === undefined ? {
            card,
            via: 'jev-relay'
        } : {
            card,
            via: 'jev-relay',
            p: r.p
        };
        log('pick: no Jev answer through the relay — falling back');
        return fallback();
    }

    const q = jevQuestion({
        hand,
        botCards,
        humanCards,
        stats,
        foeStats,
        mapName,
        points,
        mySlot,
        wear,
        foeWear
    });
    let ans = null;
    try {
        ans = await decideChoice({
            state: q.state,
            instructions: JEV_INSTRUCTIONS,
            options: q.options,
            timeoutMs
        });
    } catch {
        ans = null;
    }
    if (ans && ans.probabilities) {
        const card = sampleJev(hand, ans.probabilities, rng, brain);
        if (card) return {
            card,
            via: 'jev',
            p: +(ans.probabilities[card.id] || 0).toFixed(2)
        };
    }
    log('pick: jev gave no answer — falling back');
    return fallback();
}
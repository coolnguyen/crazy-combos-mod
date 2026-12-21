/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









const N_ = (s) => s;

export const FAMILIES = {
    spray: ['spray', 'barrage', 'buckshot', 'burst', 'quickReload', 'scavenger', 'poison', 'coldBullets', 'tasteOfBlood'],
    sniper: ['fastball', 'quickShot', 'steadyShot', 'windUp', 'carefulPlanning', 'combine', 'glassCannon', 'bigBullet', 'fastForward', 'grow'],
    bounce: ['ricochet', 'mayhem', 'trickster', 'targetBounce'],
    wall: ['drillAmmo', 'homing', 'remote', 'sneaky'],
    area: ['explosiveBullets', 'timedDetonation', 'toxicCloud', 'demonicPact'],
    tank: ['huge', 'tank', 'brawler', 'pristinePerseverance', 'decay', 'leech', 'parasite', 'phoenix'],
    aura: ['chillingPresence', 'lifeStealer', 'radiance', 'chase', 'thruster', 'dazzle'],
};

const FAMILY_OF = new Map();
for (const [f, ids] of Object.entries(FAMILIES))
    for (const id of ids) FAMILY_OF.set(id, f);


export function familyOf(id) {
    return FAMILY_OF.get(id) || '';
}


export const FAMILY_LINE = {
    spray: N_('MORE BULLETS, MORE CHAOS'),
    sniper: N_('EVERY SHOT HITS HARDER'),
    bounce: N_('BULLETS BOUNCE INTO THEM'),
    wall: N_('HITS THEM BEHIND COVER'),
    area: N_('MORE BOOM'),
    tank: N_('MORE HEALTH, MORE TIME'),
    aura: N_('A NASTY SURPRISE UP CLOSE'),
};
export const LINE_STACKS = N_('STACKS WITH {card}');
export const LINE_START = N_('A STRONG START');


const META = new Set(['spray', 'area']);
const CORE = new Set(['spray', 'barrage', 'buckshot', 'explosiveBullets', 'timedDetonation', 'toxicCloud']);
const RARITY = {
    common: 0,
    uncommon: 0.1,
    rare: 0.2
};








export function comboReason(cardId, mineIds = [], nameOf = (id) => id) {
    const fam = familyOf(cardId);
    const mine = Array.isArray(mineIds) ? mineIds : [];
    for (let i = mine.length - 1; i >= 0; i--) {
        if (fam && familyOf(mine[i]) === fam && mine[i] !== cardId) {
            return {
                key: LINE_STACKS,
                vars: {
                    card: nameOf(mine[i])
                }
            };
        }
    }
    if (!mine.length) return {
        key: LINE_START,
        vars: {}
    };
    return {
        key: FAMILY_LINE[fam] || LINE_START,
        vars: {}
    };
}








export function localAiPick(hand, mineIds = [], rarityOf = () => 'common') {
    const ids = (hand || []).map((c) => (c && typeof c === 'object' ? c.id : c)).filter(Boolean);
    if (!ids.length) return null;
    const have = {};
    for (const id of mineIds || []) {
        const f = familyOf(id);
        if (f) have[f] = (have[f] || 0) + 1;
    }
    let best = ids[0],
        bestS = -Infinity;
    for (const id of ids) {
        const f = familyOf(id);
        const s = (f ? 0.6 * Math.min(2, have[f] || 0) : 0) +
            (META.has(f) ? 0.3 : 0) +
            (CORE.has(id) ? 0.5 : 0) +
            (RARITY[rarityOf(id)] || 0);
        if (s > bestS) {
            bestS = s;
            best = id;
        }
    }
    return best;
}
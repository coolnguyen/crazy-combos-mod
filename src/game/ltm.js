/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

































import {
    N_
} from '../i18n.js';
import {
    mulberry32
} from '../shared.js';
import {
    CARDS,
    isCurseId
} from '../combat/cards.js';
import {
    GUNS,
    PARTS,
    SLOTS,
    SLOT_KEY,
    fits,
    gunById,
    cardBanned
} from '../combat/guns.js';


export const LTM_PERIOD_MS = 10 * 60 * 1000;






export const LTM_MODES = [{
        id: 'twos',
        name: N_('2V2'),
        rule: N_('TEAMS OF TWO  ·  YOUR TEAMMATE FIGHTS BESIDE YOU'),
        seats: 4,
        icon: 'twos',
        colour: '#3aa0ff',
        always: true,
    },
    {
        id: 'gungame',
        name: N_('GUN GAME'),
        rule: N_('SAME GUN FOR BOTH  ·  EVERY KILL SWAPS IT  ·  FIRST TO 10'),
        seats: 2,
        icon: 'gungame',
        colour: '#ff9130',
    },
    {
        id: 'doublecards',
        name: N_('DOUBLE CARDS'),
        rule: N_('PICK TWO CARDS EVERY TIME  ·  1V1'),
        seats: 2,
        icon: 'doublecards',
        colour: '#43d675',
    },
    {
        id: 'pickenemy',
        name: N_("PICK ENEMY'S BUILD"),
        rule: N_('YOU CHOOSE THEIR CARDS  ·  THEY CHOOSE YOURS'),
        seats: 2,
        icon: 'pickenemy',
        colour: '#a06bff',
    },
];

export const LTM_IDS = LTM_MODES.map((m) => m.id);
const BY_ID = new Map(LTM_MODES.map((m) => [m.id, m]));


export const LTM_ROTATION = Object.freeze(['gungame', 'doublecards', 'pickenemy']);

export const LTM_ROTATION_V1 = Object.freeze(['twos', 'gungame', 'doublecards', 'pickenemy']);


export function ltmById(id) {
    return BY_ID.get(id) || null;
}


export function isLtm(id) {
    const m = BY_ID.get(id);
    return !!m && !m.always;
}





export function ltmProps(id) {
    return id === 'twos' ? {
        ltm: '',
        duo: 1
    } : {
        ltm: isLtm(id) ? id : ''
    };
}


export function ltmSlot(nowMs) {
    return Math.floor(nowMs / LTM_PERIOD_MS);
}


export function ltmForSlot(slot, rot = LTM_ROTATION) {
    const n = rot.length;
    return BY_ID.get(rot[((slot % n) + n) % n]);
}






export function ltmAt(nowMs, rot = LTM_ROTATION) {
    const slot = ltmSlot(nowMs);
    const endsAt = (slot + 1) * LTM_PERIOD_MS;
    return {
        mode: ltmForSlot(slot, rot),
        next: ltmForSlot(slot + 1, rot),
        slot,
        endsAt,
        leftMs: Math.max(0, endsAt - nowMs)
    };
}








export function ltmOfGame(game) {
    if (!game) return '';
    const net = game.online && game.net ? game.net : null;
    const meta = (net && net.matchMeta) || game.meta || null;
    const id = meta && typeof meta.ltm === 'string' ? meta.ltm : '';
    return BY_ID.has(id) ? id : '';
}

export const isGunGame = (game) => ltmOfGame(game) === 'gungame';
export const isPickEnemy = (game) => ltmOfGame(game) === 'pickenemy';








export const PE_CURSE_CAP = 2;
export const PE_HAND_CURSES = 1;
export const cursesHeld = (p) => ((p && p.cards) || []).filter(isCurseId).length;
export function peDealOpts(target, opts = null) {
    return { ...(opts || {}),
        handCurses: PE_HAND_CURSES,
        noCurse: cursesHeld(target) >= PE_CURSE_CAP
    };
}








export function ltmMeta(id) {
    switch (id) {
        case 'twos':

            return {
                name: '2V2',
                maxPlayers: 4,
                mode: 'teams',
                rounds: 5,
                ppr: 2,
                pickCount: 5,
                mods: {},
                public: false,
                ltm: 'twos'
            };
        case 'gungame':



            return {
                name: 'GUN GAME',
                maxPlayers: 2,
                mode: 'ffa',
                rounds: 1,
                pickCount: 3,
                mods: {},
                public: false,
                ltm: 'gungame',
                kills: GG_KILLS
            };
        case 'doublecards':
            return {
                mode: 'ffa',
                rounds: 0,
                pickCount: 5,
                mods: {
                    doublecards: true
                },
                ltm: 'doublecards'
            };
        case 'pickenemy':
            return {
                mode: 'ffa',
                rounds: 0,
                pickCount: 5,
                mods: {},
                ltm: 'pickenemy'
            };
        default:
            return null;
    }
}




export const GG_KILLS = 10;

export const GG_RESPAWN = 1.6;

export const GG_SHIELD = 1.2;

export const GG_TIME_LIMIT = 6 * 60;

export const GG_HAND = 3;


export const GG_GUNS = GUNS.filter((g) => g.id !== 'pistol').map((g) => g.id);







const GG_SKIP = new Set([
    'moonBoots', 'bunnyHop', 'slickSlides', 'featherFall', 'rocketJump', 'momentum', 'sprinter', 'allIn',
    'wallCling', 'dash', 'doubleJump', 'slam', 'slideTackle', 'blink', 'grapple',
    'wildLegs', 'mysteryCard', 'reroll',
    'phoenix', 'secondWind', 'brawler',
]);
const HAS_FACES = new Set(CARDS.filter((c) => c && c.variantOf).map((c) => c.variantOf));
const GG_WEIGHT = {
    common: 10,
    uncommon: 5,
    rare: 2
};


export const GG_CARDS = CARDS.filter((c) => c && !c.curse && !c.special && !c.mystery && !c.variantOf &&
    !c.requires && !c.requiresCurse && !HAS_FACES.has(c.id) && !GG_SKIP.has(c.id) &&
    !(c.mods && c.mods.add && c.mods.add.respawnCharges)).map((c) => c.id);

const CARD_BY = new Map(CARDS.map((c) => [c.id, c]));

function mix(a, b) {
    let h = (a ^ Math.imul(b + 0x9e3779b9, 0x85ebca6b)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0;
    return (h ^ (h >>> 15)) >>> 0;
}








export function ggLoadout(seed, slot, level, allowed = null) {
    const lv = Math.max(0, level | 0);
    const gunAt = (k) => {
        const r = mulberry32(mix(mix(seed >>> 0, (slot | 0) + 1), k * 2 + 1));
        return GG_GUNS[Math.floor(r() * GG_GUNS.length) % GG_GUNS.length];
    };


    let g = gunAt(0);
    for (let k = 1; k <= lv; k++) {
        const d = gunAt(k);
        g = d === g ? GG_GUNS[(GG_GUNS.indexOf(d) + 1) % GG_GUNS.length] : d;
    }
    const gear = {
        g,
        m: '',
        a: '',
        z: ''
    };




    const prng = mulberry32(mix(mix(seed >>> 0, (slot | 0) + 201), lv * 2 + 2));
    const gun = gunById(g);
    for (const s of SLOTS) {
        const opts = PARTS.filter((p) => p.slot === s && fits(gun, p) && p.kind !== 'gadget');
        if (!opts.length) continue;
        let total = 0;
        for (const p of opts) total += GG_WEIGHT[p.rarity] || 1;
        let r = prng() * total;
        let pick = opts[opts.length - 1];
        for (const p of opts) {
            r -= GG_WEIGHT[p.rarity] || 1;
            if (r <= 0) {
                pick = p;
                break;
            }
        }
        gear[SLOT_KEY[s]] = pick.id;
    }
    const rng = mulberry32(mix(mix(seed >>> 0, (slot | 0) + 101), lv * 2 + 2));
    const pool = GG_CARDS.filter((id) => (!allowed || allowed.has(id)) && !cardBanned(gear, id));
    const cards = [];
    while (cards.length < GG_HAND && pool.length) {
        let total = 0;
        for (const id of pool) total += GG_WEIGHT[(CARD_BY.get(id) || {}).rarity] || 1;
        let r = rng() * total;
        let k = 0;
        for (; k < pool.length - 1; k++) {
            r -= GG_WEIGHT[(CARD_BY.get(pool[k]) || {}).rarity] || 1;
            if (r <= 0) break;
        }
        cards.push(pool[k]);
        pool.splice(k, 1);
    }
    return {
        gear,
        cards
    };
}





export function ggNextGun(seed, slot, level) {
    return ggLoadout(seed, slot, (level | 0) + 1).gear.g;
}
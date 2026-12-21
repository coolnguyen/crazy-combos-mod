/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
































import {
    saveGet,
    saveSet
} from '../save.js';


export const CONTENT = [{

        cv: 1,
        id: 'base',
        maps: 5,
        cards: [
            'bigBullet', 'quickShot', 'poison', 'huge', 'tank', 'burst', 'coldBullets', 'combine',
            'dazzle', 'fastball', 'fastForward', 'steadyShot', 'timedDetonation', 'windUp', 'leech',
            'grow', 'buckshot', 'spray', 'glassCannon', 'quickReload', 'barrage', 'carefulPlanning',
            'explosiveBullets', 'mayhem', 'parasite', 'ricochet', 'targetBounce', 'homing', 'thruster',
            'brawler', 'chase', 'scavenger', 'decay', 'sneaky', 'pristinePerseverance', 'tasteOfBlood',
            'demonicPact', 'drillAmmo', 'remote', 'trickster', 'chillingPresence', 'lifeStealer',
            'phoenix', 'radiance',
        ],
    },
    {


        cv: 2,
        id: 'update2',

        at: '2026-09-27T16:00:00+10:00',
        maps: 9,
        cards: [
            'quickBlock', 'shatter', 'rapidSpread', 'immovable', 'secondWind', 'doubleMag',
            'smartSeeker', 'wallSplat', 'rocketJump', 'autoBlock', 'cluster', 'detonate', 'overheal',
            'curseBlunt', 'curseButter', 'curseBoots', 'curseRusty', 'curseShaky', 'curseWet',
            'curseShield', 'curseKnees', 'curseJaw', 'curseHalf', 'curseKick', 'curseBackfire',
            'curseMarked', 'curseHex', 'cleanse', 'blessed', 'returnToSender', 'slickSlides',
            'moonBoots', 'bunnyHop', 'featherFall', 'rubberBody', 'sprinter', 'slideShot', 'momentum',
            'wallCling', 'dash', 'doubleJump', 'slam', 'slideTackle', 'blink', 'grapple', 'allIn',
            'luckyShot', 'roulette', 'mysteryCard', 'luckyClover', 'reroll', 'loadedDice',
            'loadedDiceA', 'loadedDiceB', 'coinFlip', 'coinFlipA', 'coinFlipB', 'wildLegs', 'wildLegsA',
            'wildLegsB', 'doubleOrNothing', 'doubleOrNothingA', 'doubleOrNothingB',
        ],
    },
];

CONTENT.push({





    cv: 3,
    id: 'guns',
    maps: 9,
    cards: [],
});

CONTENT.push({



    cv: 4,
    id: 'pagoda',
    maps: 10,
    cards: [],
});

CONTENT.push({


    cv: 5,
    id: 'neon',
    maps: 11,
    cards: [],
});

CONTENT.push({


    cv: 6,
    id: 'highnoon',
    maps: 12,
    cards: [],
});

CONTENT.push({


    cv: 7,
    id: 'venice',
    maps: 13,
    cards: [],
});

CONTENT.push({




    cv: 8,
    id: 'fastpick',
    maps: 13,
    cards: [],
});

CONTENT.push({


    cv: 9,
    id: 'aurora',
    maps: 14,
    cards: [],
});

CONTENT.push({


    cv: 10,
    id: 'salar',
    maps: 15,
    cards: [],
});

CONTENT.push({


    cv: 11,
    id: 'glass',
    maps: 16,
    cards: [],
});

CONTENT.push({



    cv: 12,
    id: 'pool',
    maps: 17,
    cards: [],
});

CONTENT.push({







    cv: 13,
    id: 'update5',
    maps: 17,
    cards: [],
    off: ['THE FORGE', 'THE HOLLOW', 'CLOUDBREAK', 'INFINITY POOL'],
});

CONTENT.push({



    cv: 14,
    id: 'biblio',
    maps: 18,
    cards: [],
});

CONTENT.push({



    cv: 15,
    id: 'sprawl',
    maps: 19,
    cards: [],
    off: ['NEON ALLEY'],
});

CONTENT.push({




    cv: 16,
    id: 'dragon',
    maps: 20,
    cards: [],
});

CONTENT.push({




    cv: 17,
    id: 'mill',
    maps: 21,
    cards: [],
});

CONTENT.push({





    cv: 18,
    id: 'galleon',
    maps: 22,
    cards: [],
    off: ['GRASSY'],
});

CONTENT.push({




    cv: 19,
    id: 'subway',
    maps: 23,
    cards: [],
});

CONTENT.push({



    cv: 20,
    id: 'block',
    maps: 24,
    cards: [],
});

CONTENT.push({




    cv: 21,
    id: 'drain',
    maps: 25,
    cards: [],
});

CONTENT.push({



    cv: 22,
    id: 'steel',
    maps: 26,
    cards: [],
});

CONTENT.push({



    cv: 23,
    id: 'dread',
    maps: 27,
    cards: [],
});

CONTENT.push({






    cv: 24,
    id: 'lode',
    maps: 28,
    cards: [],
    off: ['DREADNOUGHT'],
});

CONTENT.push({





    cv: 25,
    id: 'lunch',
    maps: 29,
    cards: [],
});

CONTENT.push({




    cv: 26,
    id: 'valley',
    maps: 30,
    cards: [],
});

CONTENT.push({




    cv: 27,
    id: 'henge',
    maps: 31,
    cards: [],
});

CONTENT.push({




    cv: 28,
    id: 'giza',
    maps: 32,
    cards: [],
});

CONTENT.push({




    cv: 29,
    id: 'roma',
    maps: 33,
    cards: [],
});

CONTENT.push({




    cv: 30,
    id: 'notre',
    maps: 34,
    cards: [],
});

CONTENT.push({



    cv: 31,
    id: 'firenze',
    maps: 35,
    cards: [],
});

CONTENT.push({




    cv: 32,
    id: 'tower',
    maps: 36,
    cards: [],
});

CONTENT.push({



    cv: 33,
    id: 'sydney',
    maps: 37,
    cards: [],
});

CONTENT.push({






    cv: 34,
    id: 'gadgets',
    maps: 37,
    cards: [],
});

CONTENT.push({



    cv: 35,
    id: 'halong',
    maps: 38,
    cards: [],
});

CONTENT.push({






    cv: 36,
    id: 'wardrobe',
    maps: 38,
    cards: [],
});

CONTENT.push({


    cv: 37,
    id: 'clock',
    maps: 39,
    cards: [],
});

CONTENT.push({



    cv: 38,
    id: 'ashfall',
    maps: 40,
    cards: [],
});

CONTENT.push({



    cv: 39,
    id: 'orbital',
    maps: 41,
    cards: [],
});

CONTENT.push({





    cv: 40,
    id: 'social',
    maps: 41,
    cards: [],
});

CONTENT.push({



    cv: 41,
    id: 'rig',
    maps: 42,
    cards: [],
});

CONTENT.push({



    cv: 42,
    id: 'muertos',
    maps: 43,
    cards: [],
});

CONTENT.push({



    cv: 43,
    id: 'rio',
    maps: 44,
    cards: [],
});

CONTENT.push({



    cv: 44,
    id: 'bazaar',
    maps: 45,
    cards: [],
});

CONTENT.push({



    cv: 45,
    id: 'fenghuang',
    maps: 46,
    cards: [],
});

CONTENT.push({


    cv: 46,
    id: 'curtain',
    maps: 47,
    cards: [],
});

CONTENT.push({



    cv: 47,
    id: 'foundry',
    maps: 48,
    cards: [],
});

CONTENT.push({



    cv: 48,
    id: 'arches',
    maps: 49,
    cards: [],
});


export const CONTENT_VERSION = CONTENT[CONTENT.length - 1].cv;

const SAVE_KEY = 'br_cv';


const CV_OF = new Map();
for (const e of CONTENT)
    for (const id of e.cards) CV_OF.set(id, e.cv);


export function cardVersion(id) {
    return CV_OF.get(id) || CONTENT_VERSION;
}


export function cardReleased(id, level = menuLevel()) {
    return cardVersion(id) <= clampLevel(level);
}

const heldCache = new Map();




export function heldCards(level) {
    const lv = clampLevel(level);
    if (lv >= CONTENT_VERSION) return null;
    if (!heldCache.has(lv)) {
        const out = new Set();
        for (const [id, cv] of CV_OF)
            if (cv > lv) out.add(id);

        heldCache.set(lv, out.size ? out : null);
    }
    return heldCache.get(lv);
}





export function capPool(pool, level, allIds = null) {
    const held = heldCards(level);
    if (!held) return pool;
    if (pool) {
        const out = new Set();
        for (const id of pool)
            if (!held.has(id)) out.add(id);
        return out;
    }
    const out = new Set();
    for (const id of allIds || CV_OF.keys())
        if (!held.has(id)) out.add(id);
    return out;
}


export function rotationSize(level, total) {
    const lv = clampLevel(level);
    if (lv >= CONTENT_VERSION) return total;
    let n = total;
    for (const e of CONTENT)
        if (e.cv <= lv && e.maps > 0) n = e.maps;
    return Math.max(1, Math.min(total, n));
}






export function mapsOff(level) {
    const lv = clampLevel(level);
    const out = new Set();
    for (const e of CONTENT) {
        if (e.cv > lv) continue;
        for (const name of e.off || []) out.add(name);
        for (const name of e.on || []) out.delete(name);
    }
    return out;
}

function clampLevel(v) {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) ? Math.max(1, Math.min(CONTENT_VERSION, n)) : 1;
}







const UNKNOWN_LEVEL = typeof window === 'undefined' ? CONTENT_VERSION : 1;

let sessionCv = 0;
let savedCv = null;
let matchCv = UNKNOWN_LEVEL;
let levelSource = null;
let testCv = 0;

function saved() {
    if (savedCv === null) {
        let v = 0;
        try {
            v = parseInt(saveGet(SAVE_KEY), 10) || 0;
        } catch (e) {
            v = 0;
        }
        savedCv = v;
    }
    return savedCv;
}






export function noteRelayCv(cv) {
    const v = testCv || (Number.isFinite(cv) && cv >= 1 ? Math.floor(cv) : 1);
    sessionCv = v;
    if (v > saved()) {
        savedCv = v;
        try {
            saveSet(SAVE_KEY, String(v));
        } catch (e) {}
    }
}


export function menuLevel() {
    if (testCv) return clampLevel(testCv);
    return clampLevel(sessionCv || saved() || UNKNOWN_LEVEL);
}


export function setMatchLevel(cv) {
    matchCv = clampLevel(Number.isFinite(cv) ? cv : 1);
}





export function setLevelSource(fn) {
    levelSource = typeof fn === 'function' ? fn : null;
}





export function contentLevel(game) {
    if (levelSource) {
        let v;
        try {
            v = levelSource(game);
        } catch (e) {
            v = undefined;
        }
        return v === undefined ? CONTENT_VERSION : clampLevel(v);
    }
    if (game && game.online) return matchCv;
    return menuLevel();
}











export function levelAt(now = Date.now()) {
    let lv = 1;
    for (const e of CONTENT) {
        if (e.at && !(Date.parse(e.at) <= now)) break;
        lv = e.cv;
    }
    return lv;
}








export function pendingUpdate() {
    const lv = menuLevel();
    if (lv >= CONTENT_VERSION) return null;


    let top = null;
    for (const e of CONTENT)
        if (e.cv > lv && e.at) top = e;
    if (!top) return null;
    const at = testAt || Date.parse(top.at || '');
    if (!Number.isFinite(at)) return null;
    const maps = Math.max(0, top.maps - rotationSize(lv, top.maps));
    return {
        cv: top.cv,
        id: top.id,
        at,
        maps
    };
}



const DUE_SLACK = 2 * 60 * 1000;


export function updateDue(now = Date.now()) {
    const u = pendingUpdate();
    return !!(u && now >= u.at - DUE_SLACK);
}


export function updateMsLeft(now = Date.now()) {
    const u = pendingUpdate();
    return u ? Math.max(0, u.at - now) : -1;
}

let testAt = 0;
let urlRead = false;





export function updateTestFromUrl() {
    if (urlRead) return;
    urlRead = true;
    try {
        if (typeof location === 'undefined') return;
        if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
        const q = new URLSearchParams(location.search);
        const cv = parseInt(q.get('cv') || '', 10);
        if (cv >= 1) testCv = cv;
        const s = parseFloat(q.get('soon') || '');
        if (Number.isFinite(s) && s >= 0) {
            testAt = Date.now() + s * 1000;
            if (!testCv) testCv = 1;
        }
    } catch (e) {}
}

updateTestFromUrl();


export function _resetUpdate({
    cv = 0,
    at = 0
} = {}) {
    sessionCv = 0;
    savedCv = 0;
    matchCv = UNKNOWN_LEVEL;
    testCv = cv;
    testAt = at;
    levelSource = null;
}
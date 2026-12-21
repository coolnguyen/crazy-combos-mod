/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












































const N_ = (s) => s;


export const INTRO_MATCHES = 3;





export function introMatchOf(game) {
    const net = game && game.online && game.net && game.net.playing ? game.net : null;
    const n = net ? (net.intro | 0) : 0;
    return n >= 1 && n <= INTRO_MATCHES ? n : 0;
}


export const FIRST_MATCH = {
    pointsToWin: 3,



    openingPicks: [0, 0, 1, 1],

    laterPicks: 2,


    allCards: true,
};






export function introFm(matches) {
    const n = Math.max(0, matches | 0);
    return n === 0 ? 1 : n;
}







export function localIntro(serverIntro, matches) {
    if (!((serverIntro | 0) >= 1 && (serverIntro | 0) <= INTRO_MATCHES)) return 0;
    return Math.min(INTRO_MATCHES, Math.max(0, matches | 0) + 1);
}














export const FIRST_MATCH_MAPS = ['LAST STOP', 'AURORA', 'ACQUA ALTA', 'LUNCH HOUR'];
export const FIRST_MATCH_MAPS_OLD = ['GRASSY', 'CASTLE', 'GENERAL', 'THE FORGE'];
export const SECOND_MATCH_FIRST_MAP = 'THE HOLLOW';






const DEG = Math.PI / 180;
export const AIM_ASSIST_CONE = [0, 12 * DEG, 8 * DEG, 4 * DEG];
export function aimAssistCone(game) {
    return AIM_ASSIST_CONE[introMatchOf(game)] || 0;
}





















export const FIRST_MATCH_HANDS = [

    {
        cards: ['spray', 'buckshot', 'bigBullet', 'poison', 'huge'],
        suggest: [{
            card: 'spray',
            why: N_('A GOOD BASE FOR A COMBO BUILD')
        }, ],
    },

    {
        cards: ['explosiveBullets', 'timedDetonation', 'quickReload', 'burst', 'tank'],
        suggest: [{
                has: ['spray'],
                card: 'explosiveBullets',
                why: N_('IT WORKS WELL WITH MACHINE GUN · EVERY BULLET EXPLODES')
            },
            {
                has: ['buckshot'],
                card: 'explosiveBullets',
                why: N_('EVERY PELLET EXPLODES')
            },
            {
                has: ['bigBullet'],
                card: 'explosiveBullets',
                why: N_('BIGGER BULLETS, BIGGER BLASTS')
            },
            {
                card: 'explosiveBullets',
                why: N_('EXPLOSIONS HIT EVEN WHEN YOU MISS')
            },
        ],
    },

    {
        cards: ['quickReload', 'timedDetonation', 'barrage', 'huge', 'combine'],
        suggest: [{
                has: ['spray'],
                card: 'quickReload',
                why: N_('RELOADS YOUR BIG MAGAZINE IN A BLINK')
            },
            {
                has: ['explosiveBullets'],
                card: 'timedDetonation',
                why: N_('EVEN MORE BOMBS · EVERY BULLET LEAVES ONE BEHIND')
            },
            {
                card: 'huge',
                why: N_('EXTRA HEALTH KEEPS YOU IN THE FIGHT')
            },
        ],
    },

    {
        cards: ['huge', 'tank', 'barrage', 'poison', 'burst'],
        suggest: [{
                has: ['huge'],
                card: 'poison',
                why: N_('EVERY HIT KEEPS HURTING')
            },
            {
                card: 'huge',
                why: N_('EXTRA HEALTH KEEPS YOU IN THE FIGHT')
            },
        ],
    },

    {
        cards: ['tank', 'poison', 'bigBullet', 'burst', 'combine'],
        suggest: [{
                has: ['poison'],
                card: 'tank',
                why: N_('EXTRA HEALTH KEEPS YOU IN THE FIGHT')
            },
            {
                card: 'poison',
                why: N_('EVERY HIT KEEPS HURTING')
            },
        ],
    },

    {
        cards: ['huge', 'tank', 'quickReload', 'bigBullet', 'combine'],
        suggest: [{
                has: ['huge'],
                card: 'tank',
                why: N_('EXTRA HEALTH KEEPS YOU IN THE FIGHT')
            },
            {
                card: 'huge',
                why: N_('EXTRA HEALTH KEEPS YOU IN THE FIGHT')
            },
        ],
    },
];


export const SUGGESTION_LINE = N_('SUGGESTION: {card}');







export function introHand(pickNo, heldIds = []) {
    const h = FIRST_MATCH_HANDS[pickNo | 0];
    if (!h) return null;
    const held = new Set(heldIds || []);
    let rule = null;
    for (const r of h.suggest) {
        if (!r.has || r.has.some((id) => held.has(id))) {
            rule = r;
            break;
        }
    }
    return {
        cards: h.cards.slice(),
        suggest: rule ? {
            card: rule.card,
            why: rule.why
        } : null
    };
}
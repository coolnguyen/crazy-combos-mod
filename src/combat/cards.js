/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















































import {
    N_
} from '../i18n.js';
import {
    cardBanned
} from './guns.js';

const R025 = 0.25;

export const CARDS = [

    {
        id: 'bigBullet',
        name: N_('Big Bullets'),
        rarity: 'common',
        pros: [N_('Huge bullets')],
        cons: [N_('Slower reload')],
        mods: {
            add: {
                sizeAdd: 0.5,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('+Bullet size'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'quickShot',
        name: N_('Sniper Rounds'),
        rarity: 'common',
        pros: [N_('Much faster bullets')],
        cons: [N_('Slower reload')],
        mods: {
            mul: {
                speedMul: 2.5
            },
            add: {
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('+150% Bullet speed'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'poison',
        name: N_('Poison Bullets'),
        rarity: 'common',
        pros: [N_('Poison: more total damage'), N_('Faster reload')],
        cons: [N_('Poison takes time to hurt'), N_('Less ammo')],
        mods: {
            mul: {
                damage: 1.7,
                reloadMul: 0.7
            },
            add: {
                poison: 1,
                ammo: -1
            }
        },
        deltas: [{
                label: N_('+70% DMG'),
                good: true
            },
            {
                label: N_('Damage dealt over 3s'),
                good: true
            },
            {
                label: N_('-30% Reload time'),
                good: true
            },
            {
                label: N_('-1 Ammo'),
                good: false
            },
        ],
    },
    {
        id: 'huge',
        name: N_('Health Boost'),
        rarity: 'common',
        pros: [N_('Much more health')],
        cons: [],
        mods: {
            mul: {
                maxHp: 1.8
            }
        },
        deltas: [{
            label: N_('+80% HP'),
            good: true
        }, ],
    },
    {
        id: 'tank',
        name: N_('Tank'),
        rarity: 'common',
        pros: [N_('Much more health')],
        cons: [N_('Slower shooting'), N_('Much slower reload')],
        mods: {
            mul: {
                maxHp: 1.8,
                shotCooldown: 1.25
            },
            add: {
                reloadAdd: 0.5
            }
        },
        deltas: [{
                label: N_('+80% HP'),
                good: true
            },
            {
                label: N_('-20% Fire rate'),
                good: false
            },
            {
                label: N_('+0.5s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'burst',
        name: N_('Burst Fire'),
        rarity: 'common',
        pros: [N_('Shoots in bursts'), N_('More ammo')],
        cons: [N_('Weaker bullets'), N_('Slower reload')],
        mods: {
            mul: {
                damage: 0.6
            },
            add: {
                bursts: 3,
                burstGap: 0.025,
                spread: 0.04,
                ammo: 3,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('+3 Bursts'),
                good: true
            },
            {
                label: N_('+3 Ammo'),
                good: true
            },
            {
                label: N_('-40% DMG'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'coldBullets',
        name: N_('Ice Bullets'),
        rarity: 'common',
        pros: [N_('Slows enemies you hit')],
        cons: [N_('Slower reload')],
        mods: {
            add: {
                slow: 0.7,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('+70% Slow on hit'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'combine',
        name: N_('Heavy Hitter'),
        rarity: 'common',
        pros: [N_('Much more damage')],
        cons: [N_('Much less ammo'), N_('Much slower reload')],
        mods: {
            mul: {
                damage: 2
            },
            add: {
                ammo: -2,
                reloadAdd: 0.5
            }
        },
        deltas: [{
                label: N_('+100% DMG'),
                good: true
            },
            {
                label: N_('-2 Ammo'),
                good: false
            },
            {
                label: N_('+0.5s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'dazzle',
        name: N_('Stun Bullets'),
        rarity: 'common',
        pros: [N_('Stuns enemies you hit')],
        cons: [N_('Slower reload')],
        mods: {
            add: {
                dazzle: 1,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('Bullets stun repeatedly'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'fastball',
        name: N_('Railgun'),
        rarity: 'common',
        pros: [N_('Super fast bullets')],
        cons: [N_('Slower shooting'), N_('Slower reload')],
        mods: {
            mul: {
                speedMul: 3.5,
                shotCooldown: 1.5
            },
            add: {
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('+250% Bullet speed'),
                good: true
            },
            {
                label: N_('-33% Fire rate'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'fastForward',
        name: N_('Fast Forward'),
        rarity: 'common',
        pros: [N_('Faster bullets'), N_('Faster reload')],
        cons: [],
        mods: {
            mul: {
                simSpeed: 2,
                reloadMul: 0.7
            }
        },
        deltas: [{
                label: N_('+100% Bullet simulation speed'),
                good: true
            },
            {
                label: N_('-30% Reload time'),
                good: true
            },
        ],
    },
    {
        id: 'steadyShot',
        name: N_('Steady Shot'),
        rarity: 'common',
        pros: [N_('More health'), N_('Faster bullets')],
        cons: [N_('Slower reload')],
        mods: {
            mul: {
                maxHp: 1.4,
                speedMul: 2
            },
            add: {
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('+40% HP'),
                good: true
            },
            {
                label: N_('+100% Bullet speed'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'timedDetonation',
        name: N_('Sticky Bombs'),
        rarity: 'common',
        pros: [N_('Bullets leave sticky bombs')],
        cons: [N_('Less damage'), N_('Slower reload')],
        mods: {
            mul: {
                damage: 0.85
            },
            add: {
                timedDetonation: 1,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('Bullets spawn sticky bombs'),
                good: true
            },
            {
                label: N_('-15% DMG'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'windUp',
        name: N_("Don't Miss"),
        rarity: 'common',
        pros: [N_('More damage'), N_('Faster bullets')],
        cons: [N_('Much slower shooting'), N_('Much slower reload')],
        mods: {
            mul: {
                speedMul: 2,
                damage: 1.6,
                shotCooldown: 2
            },
            add: {
                reloadAdd: 0.5
            }
        },
        deltas: [{
                label: N_('+100% Bullet speed'),
                good: true
            },
            {
                label: N_('+60% DMG'),
                good: true
            },
            {
                label: N_('-50% Fire rate'),
                good: false
            },
            {
                label: N_('+0.5s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'leech',
        name: N_('Life Steal'),
        rarity: 'common',
        pros: [N_('Hits heal you'), N_('More health')],
        cons: [],
        mods: {
            mul: {
                maxHp: 1.3
            },
            add: {
                lifesteal: 0.75
            }
        },
        deltas: [{
                label: N_('+75% Life steal'),
                good: true
            },
            {
                label: N_('+30% HP'),
                good: true
            },
        ],
    },


    {
        id: 'grow',
        name: N_('Long Shot'),
        rarity: 'uncommon',
        category: 'Range dependant',
        pros: [N_('Hits harder from far away')],
        cons: [N_('Slower reload')],
        mods: {
            add: {
                grow: 1,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('Bullets grow in damage with range'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'buckshot',
        name: N_('Shotgun'),
        rarity: 'uncommon',
        blacklist: ['Range dependant', 'Bounces'],
        pros: [N_('Fires a wide blast'), N_('More ammo'), N_('Big knockback')],
        cons: [N_('Much weaker bullets'), N_('Short range'), N_('Slower reload')],
        mods: {
            bullets: {
                add: 4,
                damageMul: 0.4,
                knockbackMul: 2.5
            },
            mul: {
                speedMul: 3.5,
                gravityMul: 0
            },
            add: {
                ammo: 5,
                drag: 10,
                spread: 0.5,
                reloadAdd: R025
            },
            min: {
                lifetime: 0.2
            },
        },
        deltas: [{
                label: N_('+4 Bullets'),
                good: true
            },
            {
                label: N_('+5 Ammo'),
                good: true
            },
            {
                label: N_('+150% Knockback'),
                good: true
            },
            {
                label: N_('-60% DMG'),
                good: false
            },
            {
                label: N_('Short range'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'spray',
        name: N_('Machine Gun'),
        rarity: 'uncommon',
        pros: [N_('Super fast shooting'), N_('Lots more ammo')],
        cons: [N_('Much weaker bullets'), N_('Slower reload')],
        mods: {
            mul: {
                shotCooldown: 1 / 11,
                damage: 0.25
            },
            add: {
                ammo: 12,
                spread: 0.1,
                reloadAdd: R025
            },
        },
        deltas: [{
                label: N_('+1000% Fire rate'),
                good: true
            },
            {
                label: N_('+12 Ammo'),
                good: true
            },
            {
                label: N_('-75% DMG'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'glassCannon',
        name: N_('Glass Cannon'),
        rarity: 'uncommon',
        pros: [N_('Much more damage')],
        cons: [N_('Much less health'), N_('Slower reload')],
        mods: {
            mul: {
                damage: 2,
                maxHp: 0.5
            },
            add: {
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('+100% DMG'),
                good: true
            },
            {
                label: N_('-50% HP'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'quickReload',
        name: N_('Fast Reload'),
        rarity: 'uncommon',
        pros: [N_('Much faster reload')],
        cons: [],
        mods: {
            mul: {
                reloadMul: 0.3
            }
        },
        deltas: [{
            label: N_('-70% Reload time'),
            good: true
        }, ],
    },
    {
        id: 'barrage',
        name: N_('Spread Shot'),
        rarity: 'uncommon',
        pros: [N_('Fires several bullets'), N_('More ammo')],
        cons: [N_('Much weaker bullets'), N_('Slower reload')],
        mods: {
            bullets: {
                add: 4,
                damageMul: 0.3
            },
            add: {
                ammo: 5,
                spread: 0.13,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('+4 Bullets'),
                good: true
            },
            {
                label: N_('+5 Ammo'),
                good: true
            },
            {
                label: N_('-70% DMG'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'carefulPlanning',
        name: N_('Marksman'),
        rarity: 'uncommon',
        pros: [N_('Much more damage')],
        cons: [N_('Much slower shooting'), N_('Much slower reload')],
        mods: {
            mul: {
                damage: 2,
                shotCooldown: 2.5
            },
            add: {
                reloadAdd: 0.5
            }
        },
        deltas: [{
                label: N_('+100% DMG'),
                good: true
            },
            {
                label: N_('-60% Fire rate'),
                good: false
            },
            {
                label: N_('+0.5s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'explosiveBullets',
        name: N_('Boom!'),
        rarity: 'uncommon',
        pros: [N_('Bullets explode')],
        cons: [N_('Much slower shooting'), N_('Slower reload')],
        mods: {
            mul: {
                shotCooldown: 2
            },
            add: {
                explosive: 1,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('Bullets explode on impact'),
                good: true
            },
            {
                label: N_('-50% Fire rate'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'mayhem',
        name: N_('Pinball'),
        rarity: 'uncommon',
        category: 'Bounces',
        pros: [N_('Bullets bounce a lot')],
        cons: [N_('Can bounce back at you'), N_('Less damage'), N_('Much slower reload')],
        mods: {
            mul: {
                damage: 0.85
            },
            add: {
                bounces: 5,
                reloadAdd: 0.5
            },
            flags: {
                edgeBounce: true
            }
        },
        deltas: [{
                label: N_('+5 Bounces'),
                good: true
            },
            {
                label: N_('-15% DMG'),
                good: false
            },
            {
                label: N_('+0.5s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'parasite',
        name: N_('Parasite'),
        rarity: 'uncommon',
        pros: [N_('Poisons enemies'), N_('Hits heal you'), N_('More health and damage')],
        cons: [N_('Poison takes time to hurt'), N_('Slower reload')],
        mods: {
            mul: {
                maxHp: 1.25,
                damage: 1.25
            },
            add: {
                parasite: 1,
                lifesteal: 0.5,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('Damage dealt over 5s'),
                good: true
            },
            {
                label: N_('+50% Life steal'),
                good: true
            },
            {
                label: N_('+25% HP'),
                good: true
            },
            {
                label: N_('+25% DMG'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'ricochet',
        name: N_('Ricochet'),
        rarity: 'uncommon',
        category: 'Bounces',
        pros: [N_('Bullets bounce'), N_('Faster shooting')],
        cons: [N_('Bullets slow after bouncing'), N_('Slower reload')],
        mods: {
            mul: {
                bounceSpeedMul: 0.5,
                shotCooldown: 0.75
            },
            add: {
                bounces: 2,
                reloadAdd: R025
            },
            flags: {
                edgeBounce: true
            }
        },
        deltas: [{
                label: N_('+2 Bounces'),
                good: true
            },
            {
                label: N_('+33% Fire rate'),
                good: true
            },
            {
                label: N_('-50% Bullet speed per bounce'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'targetBounce',
        name: N_('Bank Shot'),
        rarity: 'uncommon',
        category: 'Bounces',
        pros: [N_('Bounces toward enemies')],
        cons: [N_('Less damage'), N_('Slower reload')],
        mods: {
            mul: {
                damage: 0.8
            },
            add: {
                bounces: 1,
                targetBounce: 1,
                reloadAdd: R025
            },
            flags: {
                edgeBounce: true
            }
        },
        deltas: [{
                label: N_('+1 Bounce'),
                good: true
            },
            {
                label: N_('Bullets aim at the closest player after bouncing'),
                good: true
            },
            {
                label: N_('-20% DMG'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'homing',
        name: N_('Heat Seeker'),
        rarity: 'uncommon',
        category: 'Arch modifiers',
        pros: [N_('Bullets home in on enemies')],
        cons: [N_('Less damage'), N_('Slower shooting'), N_('Slower bullets'), N_('Slower reload')],
        mods: {
            mul: {
                damage: 0.75,
                shotCooldown: 1.5,
                speedMul: 0.7,
                gravityMul: 0.5
            },
            add: {
                homing: 1,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('Bullets home in on players'),
                good: true
            },
            {
                label: N_('-25% DMG'),
                good: false
            },
            {
                label: N_('-33% Fire rate'),
                good: false
            },
            {
                label: N_('-30% Bullet speed'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'thruster',
        name: N_('Big Knockback'),
        rarity: 'uncommon',
        pros: [N_('Hits push enemies far')],
        cons: [N_('Slower reload')],
        mods: {
            add: {
                thruster: 1,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('Bullets attach a thruster'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'brawler',
        name: N_('Brawler'),
        rarity: 'uncommon',
        allowMultiple: false,
        pros: [N_('Hitting makes you tanky for a bit')],
        cons: [],
        mods: {
            add: {
                brawler: 1
            }
        },
        deltas: [{
            label: N_('+200% HP for 3s after dealing damage'),
            good: true
        }, ],
    },
    {
        id: 'chase',
        name: N_('Chaser'),
        rarity: 'uncommon',
        pros: [N_('Faster when running at enemies')],
        cons: [],
        mods: {
            add: {
                chase: 1
            }
        },
        deltas: [{
            label: N_('+60% Movement speed toward the enemy'),
            good: true
        }, ],
    },
    {
        id: 'scavenger',
        name: N_('Free Refills'),
        rarity: 'uncommon',
        pros: [N_('Hits refill your ammo')],
        cons: [N_('Much slower reload')],
        mods: {
            flags: {
                scavenger: true
            },
            add: {
                reloadAdd: 0.5
            }
        },
        deltas: [{
                label: N_('Dealing damage refills your ammo'),
                good: true
            },
            {
                label: N_('+0.5s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'decay',
        name: N_('Feel It Later'),
        rarity: 'uncommon',
        pros: [N_('Damage hurts you slowly'), N_('More health')],
        cons: [],
        mods: {
            mul: {
                maxHp: 1.5
            },
            add: {
                decay: 1
            }
        },
        deltas: [{
                label: N_('Damage you take is dealt over 4s'),
                good: true
            },
            {
                label: N_('+50% HP'),
                good: true
            },
        ],
    },
    {
        id: 'sneaky',
        name: N_('Wall Dodger'),
        rarity: 'uncommon',
        category: 'Arch modifiers',
        pros: [N_('Bullets steer around walls')],
        cons: [N_('Slower reload')],
        mods: {
            add: {
                sneaky: 1,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('Bullets avoid the ground'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'pristinePerseverance',
        name: N_('First Hit Shield'),
        rarity: 'uncommon',
        pros: [N_('The first hit barely hurts'), N_('Works again once healed')],
        cons: [],
        mods: {
            add: {
                pristine: 1
            }
        },
        deltas: [{
            label: N_('+400% HP while above 90% HP'),
            good: true
        }, ],
    },
    {
        id: 'tasteOfBlood',
        name: N_('Hit and Run'),
        rarity: 'uncommon',
        pros: [N_('Speed boost after you hit'), N_('Hits heal you a bit')],
        cons: [],
        mods: {
            add: {
                tasteOfBlood: 1,
                lifesteal: 0.3
            }
        },
        deltas: [{
                label: N_('+50% Movement speed for 3s after dealing damage'),
                good: true
            },
            {
                label: N_('+30% Life steal'),
                good: true
            },
        ],
    },


    {
        id: 'demonicPact',
        name: N_('Blood Bullets'),
        rarity: 'rare',
        pros: [N_('Fire as fast as you click'), N_('Lots more ammo'), N_('Bullets splash')],
        cons: [N_('Every shot costs health'), N_('Slower reload')],
        mods: {
            mul: {
                shotCooldown: 0.025
            },
            add: {
                demonic: 1,
                ammo: 9,
                hpCostPerShot: 10,
                reloadAdd: R025
            },
            flags: {
                noAutoFire: true
            }
        },
        deltas: [{
                label: N_('+9 Ammo'),
                good: true
            },
            {
                label: N_('+Fire rate'),
                good: true
            },
            {
                label: N_('Bullets splash'),
                good: true
            },
            {
                label: N_('Shooting costs 10 HP'),
                good: false
            },
            {
                label: N_('No automatic fire'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'drillAmmo',
        name: N_('Drill Bullets'),
        rarity: 'rare',
        pros: [N_('Bullets drill through walls')],
        cons: [N_('Slower reload')],
        mods: {
            add: {
                drill: 7,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('Bullets drill through walls'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'remote',
        name: N_('Remote Control'),
        rarity: 'rare',
        category: 'Arch modifiers',
        pros: [N_('Steer bullets with your aim')],
        cons: [N_('Slower bullets'), N_('Slower reload')],
        mods: {
            mul: {
                speedMul: 0.6
            },
            add: {
                remote: 1,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('Control your bullets'),
                good: true
            },
            {
                label: N_('-40% Bullet speed'),
                good: false
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'trickster',
        name: N_('Power Bounce'),
        rarity: 'rare',
        category: 'Bounces',
        pros: [N_('Bullets bounce'), N_('Each bounce hits harder')],
        cons: [N_('Weaker before bouncing'), N_('Much slower reload')],
        mods: {
            mul: {
                damage: 0.8,
                bounceDamageMul: 1.8
            },
            add: {
                bounces: 2,
                reloadAdd: 0.5
            },
            flags: {
                edgeBounce: true
            }
        },
        deltas: [{
                label: N_('+DMG per bounce'),
                good: true
            },
            {
                label: N_('+2 Bounces'),
                good: true
            },
            {
                label: N_('-20% DMG'),
                good: false
            },
            {
                label: N_('+0.5s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'chillingPresence',
        name: N_('Frost Aura'),
        rarity: 'rare',
        pros: [N_('Slows enemies near you'), N_('More health')],
        cons: [],
        mods: {
            mul: {
                maxHp: 1.25
            },
            add: {
                chilling: 1
            }
        },
        deltas: [{
                label: N_('Slows the closest enemy'),
                good: true
            },
            {
                label: N_('+25% HP'),
                good: true
            },
        ],
    },
    {
        id: 'lifeStealer',
        name: N_('Drain Aura'),
        rarity: 'rare',
        pros: [N_('Drains enemies near you'), N_('More health')],
        cons: [],
        mods: {
            mul: {
                maxHp: 1.25
            },
            add: {
                lifeStealer: 1
            }
        },
        deltas: [{
                label: N_('Steal health from the closest enemy'),
                good: true
            },
            {
                label: N_('+25% HP'),
                good: true
            },
        ],
    },
    {
        id: 'phoenix',
        name: N_('Extra Life'),
        rarity: 'rare',
        pros: [N_('Come back once after dying')],
        cons: [N_('Less health')],
        mods: {
            mul: {
                maxHp: 0.65
            },
            add: {
                respawnCharges: 1
            }
        },
        deltas: [{
                label: N_('Revive once when you die'),
                good: true
            },
            {
                label: N_('-35% HP'),
                good: false
            },
        ],
    },
    {
        id: 'radiance',
        name: N_('Reload Blast'),
        rarity: 'rare',
        pros: [N_('Reloading blasts enemies nearby'), N_('More health')],
        cons: [],
        mods: {
            mul: {
                maxHp: 1.3
            },
            add: {
                radiance: 1
            }
        },
        deltas: [{
                label: N_('Emit damaging waves while reloading'),
                good: true
            },
            {
                label: N_('+30% HP'),
                good: true
            },
        ],
    },




    {
        id: 'quickBlock',
        name: N_('Quick Block'),
        rarity: 'common',
        pack: 'stack',

        pros: [N_('Block comes back faster'), N_('More health')],
        cons: [],
        mods: {
            mul: {
                blockMul: 0.7,
                maxHp: 1.3
            }
        },
        deltas: [{
                label: N_('-30% Block cooldown'),
                good: true
            },
            {
                label: N_('+30% HP'),
                good: true
            },
        ],
    },
    {
        id: 'shatter',
        name: N_('Shatter'),
        rarity: 'uncommon',
        pack: 'stack',
        requires: ['coldBullets'],
        pros: [N_('Hits on slowed enemies do much more damage')],
        cons: [],
        mods: {
            add: {
                shatter: 1
            }
        },
        deltas: [{
            label: N_('+50% DMG to slowed enemies'),
            good: true
        }],
    },
    {
        id: 'rapidSpread',
        name: N_('Rapid Spread'),
        rarity: 'uncommon',
        pack: 'stack',
        requires: ['poison'],
        allowMultiple: false,
        pros: [N_('Poison hurts much sooner')],
        cons: [],
        mods: {
            add: {
                rapidSpread: 1
            }
        },
        deltas: [{
            label: N_('Poison damage is dealt over 1s instead of 3s'),
            good: true
        }],
    },
    {
        id: 'immovable',
        name: N_('Immovable'),
        rarity: 'uncommon',
        pack: 'stack',
        requires: ['tank'],
        allowMultiple: false,
        pros: [N_('Nothing pushes you around')],
        cons: [N_('Slightly slower')],



        mods: {
            mul: {
                knockbackTaken: 0,
                moveSpeedMul: 0.9
            }
        },
        deltas: [{
                label: N_('Immune to knockback'),
                good: true
            },
            {
                label: N_('-10% Movement speed'),
                good: false
            },
        ],
    },
    {
        id: 'secondWind',
        name: N_('Second Wind'),
        rarity: 'rare',
        pack: 'stack',
        requires: ['phoenix'],
        allowMultiple: false,



        pros: [N_('Untouchable for a moment after reviving')],
        cons: [],
        mods: {
            add: {
                invulnOnRevive: 2
            }
        },
        deltas: [{
            label: N_('2s Invulnerable after reviving'),
            good: true
        }],
    },
    {
        id: 'doubleMag',
        name: N_('Double Mag'),
        rarity: 'uncommon',
        pack: 'stack',
        requires: ['spray'],
        pros: [N_('Twice the ammo')],
        cons: [N_('Slower reload')],


        mods: {
            mul: {
                ammo: 2
            },
            add: {
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('x2 Ammo'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'smartSeeker',
        name: N_('Smart Seeker'),
        rarity: 'uncommon',
        pack: 'stack',
        requires: ['homing'],
        allowMultiple: false,
        pros: [N_('Homing never comes back at you'), N_('Homing turns harder')],
        cons: [],
        mods: {
            add: {
                smartSeeker: 1
            }
        },
        deltas: [{
                label: N_('Homing ignores you'),
                good: true
            },
            {
                label: N_('+30% Homing turn'),
                good: true
            },
        ],
    },
    {
        id: 'wallSplat',
        name: N_('Wall Splat'),
        rarity: 'uncommon',
        pack: 'stack',
        requires: ['thruster'],
        pros: [N_('Enemies you knock into walls take damage')],
        cons: [],


        mods: {
            add: {
                wallSplat: 1
            }
        },
        deltas: [{
            label: N_('+30 DMG when you slam an enemy into a wall'),
            good: true
        }],
    },
    {
        id: 'rocketJump',
        name: N_('Rocket Jump'),
        rarity: 'uncommon',
        pack: 'stack',
        requires: ['explosiveBullets', 'timedDetonation'],
        allowMultiple: false,
        pros: [N_('Your explosions never hurt you'), N_('Your explosions launch you')],
        cons: [],
        mods: {
            add: {
                rocketJump: 1
            }
        },
        deltas: [{
                label: N_('No self-damage from your explosions'),
                good: true
            },
            {
                label: N_('+50% Self-knockback from explosions'),
                good: true
            },
        ],
    },
    {
        id: 'autoBlock',
        name: N_('Auto Block'),
        rarity: 'rare',
        pack: 'stack',
        requires: ['quickBlock'],
        allowMultiple: false,
        pros: [N_('Blocks a bullet for you whenever block is ready')],
        cons: [N_('Block comes back slower')],
        mods: {
            flags: {
                autoBlock: true
            },
            add: {
                blockAdd: 1
            }
        },
        deltas: [{
                label: N_('Blocks for you when block is ready'),
                good: true
            },
            {
                label: N_('+1s Block cooldown'),
                good: false
            },
        ],
    },
    {
        id: 'cluster',
        name: N_('Cluster'),
        rarity: 'uncommon',
        pack: 'stack',
        requires: ['explosiveBullets'],
        pros: [N_('Explosions throw mini bombs')],
        cons: [N_('Slower reload')],

        mods: {
            add: {
                cluster: 1,
                reloadAdd: R025
            }
        },
        deltas: [{
                label: N_('+3 Bomblets per explosion (25% DMG each)'),
                good: true
            },
            {
                label: N_('+0.25s Reload time'),
                good: false
            },
        ],
    },
    {
        id: 'detonate',
        name: N_('Detonate'),
        rarity: 'uncommon',
        pack: 'stack',
        requires: ['remote'],
        allowMultiple: false,
        pros: [N_('Shoot again to blow up your bullets in the air')],
        cons: [],
        mods: {
            flags: {
                detonate: true
            }
        },
        deltas: [{
            label: N_('Shooting explodes your flying bullets (60% DMG)'),
            good: true
        }],
    },
    {
        id: 'overheal',
        name: N_('Overheal'),
        rarity: 'uncommon',
        pack: 'stack',
        requires: ['leech'],
        allowMultiple: false,
        pros: [N_('Healing past full becomes a shield')],
        cons: [],
        mods: {
            add: {
                overheal: 1
            }
        },
        deltas: [{
            label: N_('Healing past max HP becomes a shield (up to +50% HP)'),
            good: true
        }],
    },








    {
        id: 'curseBlunt',
        name: N_('Blunt Rounds'),
        rarity: 'common',
        pack: 'curses',
        curse: true,
        pros: [N_('Enemy bullets do less damage')],
        cons: [],
        mods: {
            mul: {
                damage: 0.8
            }
        },
        deltas: [{
            label: N_('Enemy: -20% DMG'),
            good: true
        }],
        victim: {
            cons: [N_('Weaker bullets')],
            deltas: [{
                label: N_('-20% DMG'),
                good: false
            }]
        },
    },
    {
        id: 'curseButter',
        name: N_('Butterfingers'),
        rarity: 'common',
        pack: 'curses',
        curse: true,
        pros: [N_('Enemy carries less ammo')],
        cons: [],


        mods: {
            add: {
                ammo: -1
            }
        },
        deltas: [{
            label: N_('Enemy: -1 Ammo'),
            good: true
        }],
        victim: {
            cons: [N_('Less ammo')],
            deltas: [{
                label: N_('-1 Ammo'),
                good: false
            }]
        },
    },
    {
        id: 'curseBoots',
        name: N_('Heavy Boots'),
        rarity: 'common',
        pack: 'curses',
        curse: true,
        pros: [N_('Enemy moves slower')],
        cons: [],
        mods: {
            mul: {
                moveSpeedMul: 0.8
            }
        },
        deltas: [{
            label: N_('Enemy: -20% Movement speed'),
            good: true
        }],
        victim: {
            cons: [N_('Slower movement')],
            deltas: [{
                label: N_('-20% Movement speed'),
                good: false
            }, ],
        },
    },
    {
        id: 'curseRusty',
        name: N_('Rusty Barrel'),
        rarity: 'common',
        pack: 'curses',
        curse: true,
        pros: [N_('Enemy reloads slower')],
        cons: [],
        mods: {
            add: {
                reloadAdd: 0.5
            }
        },
        deltas: [{
            label: N_('Enemy: +0.5s Reload time'),
            good: true
        }],
        victim: {
            cons: [N_('Slower reload')],
            deltas: [{
                label: N_('+0.5s Reload time'),
                good: false
            }]
        },
    },
    {
        id: 'curseShaky',
        name: N_('Shaky Hands'),
        rarity: 'common',
        pack: 'curses',
        curse: true,
        pros: [N_('Enemy bullets fly wide')],
        cons: [],
        mods: {
            add: {
                spread: 0.15
            }
        },
        deltas: [{
            label: N_('Enemy: +Bullet spread'),
            good: true
        }],
        victim: {
            cons: [N_('Bullets fly wide')],
            deltas: [{
                label: N_('+Bullet spread'),
                good: false
            }]
        },
    },
    {
        id: 'curseWet',
        name: N_('Wet Powder'),
        rarity: 'common',
        pack: 'curses',
        curse: true,
        pros: [N_('Enemy bullets fly slower')],
        cons: [],
        mods: {
            mul: {
                speedMul: 0.7
            }
        },
        deltas: [{
            label: N_('Enemy: -30% Bullet speed'),
            good: true
        }],
        victim: {
            cons: [N_('Slower bullets')],
            deltas: [{
                label: N_('-30% Bullet speed'),
                good: false
            }]
        },
    },
    {
        id: 'curseShield',
        name: N_('Slow Shield'),
        rarity: 'common',
        pack: 'curses',
        curse: true,
        pros: [N_('Enemy block comes back slower')],
        cons: [],
        mods: {
            add: {
                blockAdd: 1.5
            }
        },
        deltas: [{
            label: N_('Enemy: +1.5s Block cooldown'),
            good: true
        }],
        victim: {
            cons: [N_('Block comes back slower')],
            deltas: [{
                label: N_('+1.5s Block cooldown'),
                good: false
            }, ],
        },
    },
    {
        id: 'curseKnees',
        name: N_('Weak Knees'),
        rarity: 'common',
        pack: 'curses',
        curse: true,
        pros: [N_('Enemy cannot jump as high')],
        cons: [],
        mods: {
            mul: {
                jumpMul: 0.8
            }
        },
        deltas: [{
            label: N_('Enemy: -20% Jump height'),
            good: true
        }],
        victim: {
            cons: [N_('Lower jump')],
            deltas: [{
                label: N_('-20% Jump height'),
                good: false
            }]
        },
    },
    {
        id: 'curseJaw',
        name: N_('Glass Jaw'),
        rarity: 'rare',
        pack: 'curses',
        curse: true,
        pros: [N_('Enemy takes more damage from everything')],
        cons: [],
        mods: {
            mul: {
                damageTakenMul: 1.25
            }
        },
        deltas: [{
            label: N_('Enemy: +25% DMG taken'),
            good: true
        }],
        victim: {
            cons: [N_('More damage taken from everything')],
            deltas: [{
                label: N_('+25% DMG taken'),
                good: false
            }, ],
        },
    },
    {
        id: 'curseHalf',
        name: N_('Half Health'),
        rarity: 'rare',
        pack: 'curses',
        curse: true,
        pros: [N_('Enemy has much less health')],
        cons: [],
        mods: {
            mul: {
                maxHp: 0.5
            }
        },
        deltas: [{
            label: N_('Enemy: -50% HP'),
            good: true
        }],
        victim: {
            cons: [N_('Much less health')],
            deltas: [{
                label: N_('-50% HP'),
                good: false
            }]
        },
    },
    {
        id: 'curseKick',
        name: N_('Kickback'),
        rarity: 'uncommon',
        pack: 'curses',
        curse: true,
        pros: [N_('Every enemy shot shoves them backwards')],
        cons: [],


        mods: {
            add: {
                recoil: 1
            }
        },
        deltas: [{
            label: N_('Enemy: their own shots kick them back'),
            good: true
        }],
        victim: {
            cons: [N_('Every shot shoves you backwards')],
            deltas: [{
                label: N_('Your own shots kick you back'),
                good: false
            }, ],
        },
    },
    {
        id: 'curseBackfire',
        name: N_('Backfire'),
        rarity: 'rare',
        pack: 'curses',
        curse: true,
        pros: [N_('Enemy guns blow up in their face')],
        cons: [],
        mods: {
            add: {
                backfire: 1
            }
        },
        deltas: [{
            label: N_('Enemy: 1 shot in 8 bursts for 25% DMG'),
            good: true
        }],
        victim: {
            cons: [N_('The gun blows up in your face')],
            deltas: [{
                label: N_('1 shot in 8 bursts for 25% DMG'),
                good: false
            }, ],
        },
    },

    {
        id: 'curseMarked',
        name: N_('Marked'),
        rarity: 'uncommon',
        pack: 'curses',
        curse: true,
        allowMultiple: false,
        pros: [N_('You always see the enemy'), N_('Your homing never loses them')],
        cons: [],
        mods: {
            flags: {
                marked: true
            }
        },
        deltas: [{
                label: N_('Enemy: outlined red, even in the dark'),
                good: true
            },
            {
                label: N_('Enemy: your homing finds them at any angle'),
                good: true
            },
        ],
        victim: {
            cons: [N_('The enemy always sees you'), N_('Their homing never loses you')],
            deltas: [{
                    label: N_('Outlined red, even in the dark'),
                    good: false
                },
                {
                    label: N_('Enemy homing finds you at any angle'),
                    good: false
                },
            ],
        },
    },
    {
        id: 'curseHex',
        name: N_('Hex'),
        rarity: 'rare',
        pack: 'curses',
        curse: true,
        special: 'hex',
        pros: [N_('Two random curses at once')],
        cons: [],


        mods: {},
        deltas: [{
            label: N_('Enemy: 2 random common curses'),
            good: true
        }],
        victim: {
            cons: [N_('Two random curses at once')],
            deltas: [{
                label: N_('2 random common curses'),
                good: false
            }, ],
        },
    },




    {
        id: 'cleanse',
        name: N_('Cleanse'),
        rarity: 'common',
        pack: 'curses',
        requiresCurse: 'self',
        special: 'cleanse',
        pros: [N_('Removes all your curses'), N_('More health')],
        cons: [],


        mods: {
            mul: {
                maxHp: 1.2
            }
        },
        deltas: [{
                label: N_('Remove all curses'),
                good: true
            },
            {
                label: N_('+20% HP'),
                good: true
            },
        ],
    },
    {
        id: 'blessed',
        name: N_('Blessed'),
        rarity: 'uncommon',
        pack: 'curses',
        requiresCurse: 'any',
        pros: [N_('Blocks the next curse'), N_('More health')],
        cons: [],
        mods: {
            mul: {
                maxHp: 1.15
            },
            add: {
                blessed: 1
            }
        },
        deltas: [{
                label: N_('Immune to the next curse'),
                good: true
            },
            {
                label: N_('+15% HP'),
                good: true
            },
        ],
    },
    {
        id: 'returnToSender',
        name: N_('Return to Sender'),
        rarity: 'rare',
        pack: 'curses',
        requiresCurse: 'any',
        pros: [N_('The next curse on you bounces back')],
        cons: [],


        mods: {
            add: {
                curseReturn: 1
            }
        },
        deltas: [{
            label: N_('Next curse goes to the enemy instead'),
            good: true
        }],
    },







    {
        id: 'slickSlides',
        name: N_('Slick Slides'),
        rarity: 'common',
        pack: 'mobility',
        pros: [N_('Slides go much faster and further')],
        cons: [],
        mods: {
            mul: {
                slideMul: 2
            }
        },
        deltas: [{
            label: N_('+100% Slide speed'),
            good: true
        }],
    },
    {
        id: 'moonBoots',
        name: N_('Moon Boots'),
        rarity: 'common',
        pack: 'mobility',
        pros: [N_('Jump higher'), N_('Fall slower')],
        cons: [],
        mods: {
            mul: {
                jumpMul: 1.25,
                bodyGravityMul: 0.65
            }
        },
        deltas: [{
                label: N_('+25% Jump height'),
                good: true
            },
            {
                label: N_('-35% Gravity'),
                good: true
            },
        ],
    },
    {
        id: 'bunnyHop',
        name: N_('Bunny Hop'),
        rarity: 'common',
        pack: 'mobility',
        pros: [N_('Chained jumps build more speed')],
        cons: [],
        mods: {
            mul: {
                jumpChainMul: 2
            }
        },
        deltas: [{
                label: N_('+100% Jump chain speed'),
                good: true
            },
            {
                label: N_('+40% Top chain speed'),
                good: true
            },
        ],
    },
    {
        id: 'featherFall',
        name: N_('Feather Fall'),
        rarity: 'common',
        pack: 'mobility',
        allowMultiple: false,
        pros: [N_('Hold jump to glide')],
        cons: [],
        mods: {
            flags: {
                featherFall: true
            }
        },
        deltas: [{
            label: N_('Hold jump while falling to glide'),
            good: true
        }],
    },
    {
        id: 'rubberBody',
        name: N_('Rubber Body'),
        rarity: 'common',
        pack: 'mobility',
        allowMultiple: false,
        pros: [N_('Bounce off walls instead of splatting')],
        cons: [],
        mods: {
            flags: {
                noWallSplat: true
            }
        },
        deltas: [{
                label: N_('No wall-splat stun'),
                good: true
            },
            {
                label: N_('Bounce off walls at full speed'),
                good: true
            },
        ],
    },
    {
        id: 'sprinter',
        name: N_('Sprinter'),
        rarity: 'common',
        pack: 'mobility',
        pros: [N_('Much faster running')],
        cons: [N_('Less health')],
        mods: {
            mul: {
                moveSpeedMul: 1.5,
                maxHp: 0.75
            }
        },
        deltas: [{
                label: N_('+50% Movement speed'),
                good: true
            },
            {
                label: N_('-25% HP'),
                good: false
            },
        ],
    },
    {
        id: 'slideShot',
        name: N_('Slide Shot'),
        rarity: 'uncommon',
        pack: 'mobility',
        pros: [N_('Perfect aim while sliding'), N_('More damage while sliding')],
        cons: [],
        mods: {
            flags: {
                slideNoSpread: true
            },
            mul: {
                slideDamageMul: 1.25
            }
        },
        deltas: [{
                label: N_('No spread while sliding'),
                good: true
            },
            {
                label: N_('+25% DMG while sliding'),
                good: true
            },
        ],
    },
    {
        id: 'momentum',
        name: N_('Momentum'),
        rarity: 'uncommon',
        pack: 'mobility',
        pros: [N_('Hit harder the faster you move')],
        cons: [],

        mods: {
            add: {
                momentum: 1
            }
        },
        deltas: [{
            label: N_('Up to +50% DMG at full speed'),
            good: true
        }],
    },

    {
        id: 'wallCling',
        name: N_('Wall Cling'),
        rarity: 'common',
        pack: 'mobility',
        allowMultiple: false,
        pros: [N_('Stick to walls')],
        cons: [],
        mods: {
            flags: {
                wallCling: true
            }
        },
        deltas: [{
            label: N_('Hold toward a wall to stick for 1s'),
            good: true
        }],
    },
    {
        id: 'dash',
        name: N_('Dash'),
        rarity: 'uncommon',
        pack: 'mobility',
        pros: [N_('Double-tap a direction to dash')],
        cons: [],


        mods: {
            add: {
                dash: 1
            }
        },
        deltas: [{
                label: N_('Dash: double-tap left or right'),
                good: true
            },
            {
                label: N_('Ready every 2s, -0.5s per copy'),
                good: true
            },
        ],
    },
    {
        id: 'doubleJump',
        name: N_('Double Jump'),
        rarity: 'uncommon',
        pack: 'mobility',
        pros: [N_('Jump again in the air')],
        cons: [],
        mods: {
            add: {
                airJumps: 1
            }
        },
        deltas: [{
            label: N_('+1 Air jump'),
            good: true
        }],
    },
    {
        id: 'slam',
        name: N_('Slam'),
        rarity: 'uncommon',
        pack: 'mobility',
        pros: [N_('Crouch in the air to slam down')],
        cons: [],
        mods: {
            add: {
                slam: 1
            }
        },
        deltas: [{
                label: N_('Slam: crouch in the air'),
                good: true
            },
            {
                label: N_('+15 DMG and knockback on landing'),
                good: true
            },
        ],
    },
    {
        id: 'slideTackle',
        name: N_('Slide Tackle'),
        rarity: 'uncommon',
        pack: 'mobility',
        pros: [N_('Sliding into enemies knocks them away')],
        cons: [],
        mods: {
            add: {
                slideTackle: 1
            }
        },
        deltas: [{
                label: N_('Slides knock enemies back'),
                good: true
            },
            {
                label: N_('+10 DMG on a slide hit'),
                good: true
            },
        ],
    },
    {
        id: 'blink',
        name: N_('Blink'),
        rarity: 'rare',
        pack: 'mobility',
        requires: ['dash'],
        allowMultiple: false,
        pros: [N_('Your dash teleports, even through walls')],
        cons: [N_('The dash takes longer to come back')],
        mods: {
            flags: {
                blink: true
            },
            add: {
                dashCdAdd: 1
            }
        },
        deltas: [{
                label: N_('Dash becomes a teleport through walls'),
                good: true
            },
            {
                label: N_('+1s Dash cooldown'),
                good: false
            },
        ],
    },
    {
        id: 'grapple',
        name: N_('Grapple'),
        rarity: 'rare',
        pack: 'mobility',
        allowMultiple: false,
        pros: [N_('Fire a hook and reel yourself in')],
        cons: [],


        mods: {
            add: {
                grapple: 1
            }
        },
        deltas: [{
                label: N_('Grapple: Q fires a hook where you aim'),
                good: true
            },
            {
                label: N_('Ready every 3s'),
                good: true
            },
        ],
    },


    {
        id: 'allIn',
        name: N_('All In'),
        rarity: 'rare',
        pack: 'gamble',
        pros: [N_('Better at everything')],
        cons: [N_('Half health')],


        mods: {
            mul: {
                damage: 1.25,
                shotCooldown: 0.8,
                moveSpeedMul: 1.25,
                speedMul: 1.25,
                reloadMul: 0.75,
                maxHp: 0.5
            }
        },
        deltas: [{
                label: N_('+25% DMG'),
                good: true
            },
            {
                label: N_('+25% Fire rate'),
                good: true
            },
            {
                label: N_('+25% Movement speed'),
                good: true
            },
            {
                label: N_('+25% Bullet speed'),
                good: true
            },
            {
                label: N_('-25% Reload time'),
                good: true
            },
            {
                label: N_('-50% HP'),
                good: false
            },
        ],
    },
    {
        id: 'luckyShot',
        name: N_('Lucky Shot'),
        rarity: 'common',
        pack: 'gamble',
        pros: [N_('Some shots do double damage')],
        cons: [],

        mods: {
            add: {
                luckyShot: 1
            }
        },
        deltas: [{
            label: N_('15% chance: x2 DMG'),
            good: true
        }],
    },
    {
        id: 'roulette',
        name: N_('Russian Roulette'),
        rarity: 'uncommon',
        pack: 'gamble',
        pros: [N_('One bullet in six hits enormously hard')],
        cons: [N_('Every other bullet is weaker')],
        mods: {
            add: {
                roulette: 1
            }
        },
        deltas: [{
                label: N_('1 shot in 6: x4 DMG'),
                good: true
            },
            {
                label: N_('-25% DMG on the rest'),
                good: false
            },
        ],
    },
    {
        id: 'mysteryCard',
        name: N_('Mystery Card'),
        rarity: 'common',
        pack: 'gamble',
        mystery: true,
        special: 'mystery',
        pros: [N_('A random better card')],
        cons: [],
        mods: {},
        deltas: [{
            label: N_('Becomes a random uncommon or rare'),
            good: true
        }],
    },
    {
        id: 'luckyClover',
        name: N_('Lucky Clover'),
        rarity: 'uncommon',
        pack: 'gamble',
        allowMultiple: false,
        pros: [N_('More rare cards for the rest of the match')],
        cons: [],


        mods: {
            flags: {
                luckyDraw: true
            }
        },
        deltas: [{
                label: N_('x2 Rare card chance'),
                good: true
            },
            {
                label: N_('x1.5 Uncommon card chance'),
                good: true
            },
        ],
    },
    {
        id: 'reroll',
        name: N_('Reroll'),
        rarity: 'rare',
        pack: 'gamble',
        special: 'reroll',
        pros: [N_('Swap every card you own for random ones')],
        cons: [],
        mods: {},
        deltas: [{
            label: N_('Replace all your cards with random cards'),
            good: true
        }],
    },




    {
        id: 'loadedDice',
        name: N_('Loaded Dice'),
        rarity: 'common',
        pack: 'gamble',
        pros: [N_('Usually double damage')],
        cons: [N_('Sometimes much slower shooting')],
        mods: {},
        deltas: [{
                label: N_('60%: +100% DMG'),
                good: true
            },
            {
                label: N_('40%: -33% Fire rate'),
                good: false
            },
        ],
    },
    {
        id: 'loadedDiceA',
        variantOf: 'loadedDice',
        name: N_('Loaded Dice'),
        rarity: 'common',
        pack: 'gamble',
        pros: [N_('Double damage')],
        cons: [],
        mods: {
            mul: {
                damage: 2
            }
        },
        deltas: [{
            label: N_('+100% DMG'),
            good: true
        }],
    },
    {
        id: 'loadedDiceB',
        variantOf: 'loadedDice',
        name: N_('Loaded Dice'),
        rarity: 'common',
        pack: 'gamble',
        pros: [],
        cons: [N_('Much slower shooting')],
        mods: {
            mul: {
                shotCooldown: 1.5
            }
        },
        deltas: [{
            label: N_('-33% Fire rate'),
            good: false
        }],
    },
    {
        id: 'coinFlip',
        name: N_('Coin Flip'),
        rarity: 'common',
        pack: 'gamble',
        pros: [N_('Usually double health')],
        cons: [N_('Sometimes less health')],
        mods: {},
        deltas: [{
                label: N_('60%: +100% HP'),
                good: true
            },
            {
                label: N_('40%: -30% HP'),
                good: false
            },
        ],
    },
    {
        id: 'coinFlipA',
        variantOf: 'coinFlip',
        name: N_('Coin Flip'),
        rarity: 'common',
        pack: 'gamble',
        pros: [N_('Double health')],
        cons: [],
        mods: {
            mul: {
                maxHp: 2
            }
        },
        deltas: [{
            label: N_('+100% HP'),
            good: true
        }],
    },
    {
        id: 'coinFlipB',
        variantOf: 'coinFlip',
        name: N_('Coin Flip'),
        rarity: 'common',
        pack: 'gamble',
        pros: [],
        cons: [N_('Less health')],
        mods: {
            mul: {
                maxHp: 0.7
            }
        },
        deltas: [{
            label: N_('-30% HP'),
            good: false
        }],
    },
    {
        id: 'wildLegs',
        name: N_('Wild Legs'),
        rarity: 'common',
        pack: 'gamble',
        pros: [N_('Usually double speed')],
        cons: [N_('Sometimes no sliding')],
        mods: {},
        deltas: [{
                label: N_('60%: +100% Movement speed'),
                good: true
            },
            {
                label: N_("40%: Can't slide"),
                good: false
            },
        ],
    },
    {
        id: 'wildLegsA',
        variantOf: 'wildLegs',
        name: N_('Wild Legs'),
        rarity: 'common',
        pack: 'gamble',
        pros: [N_('Double speed')],
        cons: [],
        mods: {
            mul: {
                moveSpeedMul: 2
            }
        },
        deltas: [{
            label: N_('+100% Movement speed'),
            good: true
        }],
    },
    {
        id: 'wildLegsB',
        variantOf: 'wildLegs',
        name: N_('Wild Legs'),
        rarity: 'common',
        pack: 'gamble',
        pros: [],
        cons: [N_('No sliding')],

        mods: {
            flags: {
                noSlide: true
            }
        },
        deltas: [{
            label: N_("Can't slide"),
            good: false
        }],
    },
    {
        id: 'doubleOrNothing',
        name: N_('Double or Nothing'),
        rarity: 'uncommon',
        pack: 'gamble',
        pros: [N_('Usually pick two cards next time')],
        cons: [N_('Sometimes skip your next pick')],
        mods: {},
        deltas: [{
                label: N_('60%: Next pick, choose 2'),
                good: true
            },
            {
                label: N_('40%: Skip your next pick'),
                good: false
            },
        ],
    },
    {
        id: 'doubleOrNothingA',
        variantOf: 'doubleOrNothing',
        name: N_('Double or Nothing'),
        rarity: 'uncommon',
        pack: 'gamble',
        special: 'pickTwo',
        pros: [N_('Pick two cards next time')],
        cons: [],


        mods: {},
        deltas: [{
            label: N_('Next pick, choose 2'),
            good: true
        }],
    },
    {
        id: 'doubleOrNothingB',
        variantOf: 'doubleOrNothing',
        name: N_('Double or Nothing'),
        rarity: 'uncommon',
        pack: 'gamble',
        special: 'pickSkip',
        pros: [],
        cons: [N_('Skip your next pick')],
        mods: {},
        deltas: [{
            label: N_('Skip your next pick'),
            good: false
        }],
    },
];

const RARITY_WEIGHT = {
    common: 10,
    uncommon: 4,
    rare: 1
};

const byId = new Map(CARDS.map((c) => [c.id, c]));
export const cardById = (id) => byId.get(id) || null;


export function isCurseId(id) {
    const c = byId.get(id);
    return !!(c && c.curse);
}














const victimViews = new WeakMap();
export function victimView(card) {
    if (!card || !card.victim) return card;
    let v = victimViews.get(card);
    if (!v) {
        const {
            victim,
            ...rest
        } = card;
        v = {
            ...rest,
            pros: victim.pros || [],
            cons: victim.cons || [],
            deltas: victim.deltas || [],
            victimOf: card.id,
        };
        victimViews.set(card, v);
    }
    return v;
}


export function curseInPlay(players) {
    for (const p of players || []) {
        const owned = (p && p.cards) || [];
        for (let i = 0; i < owned.length; i++)
            if (isCurseId(owned[i])) return true;
    }
    return false;
}


export const curseIds = () => CARDS.filter((c) => c.curse).map((c) => c.id);


export const variantsOf = (id) => CARDS.filter((c) => c.variantOf === id).map((c) => c.id);






export const collectible = (card) => !!card && !card.variantOf;


export function cardAllowed(card, player, opts = null) {




    if (card.variantOf) return false;





    const pool = player && player.cardPool;
    if (pool && !pool.has(card.id)) return false;


    if (player && player.gear && cardBanned(player.gear, card.id)) return false;
    const owned = (player && player.cards) || [];
    if (card.allowMultiple === false && owned.indexOf(card.id) !== -1) return false;


    if (card.requires && !card.requires.some((id) => owned.indexOf(id) !== -1)) return false;


    if (card.requiresCurse === 'self' && !owned.some(isCurseId)) return false;




    if (card.requiresCurse === 'any' && !owned.some(isCurseId) &&
        !(opts && opts.curseInPlay)) return false;
    if (card.category) {
        for (let i = 0; i < owned.length; i++) {
            const o = byId.get(owned[i]);
            if (o && o.blacklist && o.blacklist.indexOf(card.category) !== -1) return false;
        }
    }
    return true;
}





export function drawHand(rng, player, count = 5, weights = RARITY_WEIGHT, opts = null) {
    let pool = CARDS.filter((c) => cardAllowed(c, player, opts) && !(c.curse && opts && opts.noCurse));
    const maxCurses = opts && opts.handCurses != null ? opts.handCurses : Infinity;
    let curses = 0;
    const hand = [];
    while (hand.length < count && pool.length > 0) {
        let total = 0;
        for (const c of pool) total += weights[c.rarity] || 1;
        let r = rng() * total;
        let pick = pool.length - 1;
        for (let i = 0; i < pool.length; i++) {
            r -= weights[pool[i].rarity] || 1;
            if (r <= 0) {
                pick = i;
                break;
            }
        }
        const card = pool[pick];
        hand.push(card);
        pool.splice(pick, 1);
        if (card.curse && ++curses >= maxCurses) pool = pool.filter((c) => !c.curse);
    }
    return hand;
}
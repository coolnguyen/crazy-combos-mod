/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























import {
    N_
} from '../i18n.js';

export const SLOTS = ['muzzle', 'rail', 'mag'];

export const SLOT_KEY = {
    muzzle: 'm',
    rail: 'a',
    mag: 'z'
};
export const SLOT_NAME = {
    muzzle: N_('MUZZLE'),
    rail: N_('ATTACHMENT'),
    mag: N_('MAGAZINE')
};
const SIZE_RANK = {
    S: 1,
    M: 2,
    L: 3
};




const D = 55,
    CD = 0.3;



















const BOMBS = ['explosiveBullets', 'timedDetonation', 'cluster', 'detonate'];
export const GUNS = [{
        id: 'pistol',
        name: N_('PISTOL'),
        cls: N_('SIDEARM'),
        model: 'Glock 17',
        rarity: 'default',
        blurb: N_('The gun you started with. Light and quick: it takes a muzzle and a small sight, and its grip holds its own magazine.'),
        slots: {
            muzzle: true,
            rail: 'S',
            mag: false
        },
        arena: 46,
        reach: 0,
        mmPx: 46 / 196,
        dev: 0.65,
        mods: {},
    },
    {
        id: 'smg',
        name: N_('SMG'),
        cls: N_('SUBMACHINE GUN'),
        model: 'MP5',
        rarity: 'uncommon',
        price: 70,
        blurb: N_('A bullet hose. Tiny hits, a lot of them, and the lightest gun there is.'),
        bans: [
            ...BOMBS, 'spray', 'demonicPact', 'burst', 'barrage', 'buckshot', 'mayhem',
            'dazzle', 'coldBullets', 'shatter', 'thruster', 'wallSplat', 'homing', 'smartSeeker', 'drillAmmo',
        ],
        slots: {
            muzzle: true,
            rail: 'M',
            mag: true
        },
        arena: 62,
        reach: 6,
        mmPx: 62 / 680,
        dev: 0.85,
        mods: {
            mul: {
                damage: 18 / D,
                shotCooldown: 0.07 / CD,
                moveSpeedMul: 1.05
            },
            add: {
                ammo: 11,
                reloadAdd: -0.3,
                spread: 0.05
            },
        },
    },
    {
        id: 'shotgun',
        name: N_('SHOTGUN'),
        cls: N_('PUMP ACTION'),
        model: 'Remington 870',
        rarity: 'common',
        price: 45,
        blurb: N_('Six pellets a pump. Brutal up close, a shove that sends people flying, useless far away.'),
        bans: [...BOMBS, 'barrage', 'buckshot', 'dazzle', 'thruster', 'wallSplat'],

        noParts: ['choke'],
        slots: {
            muzzle: true,
            rail: 'M',
            mag: false
        },
        arena: 80,
        reach: 26,
        mmPx: 80 / 960,
        dev: 1,
        mods: {
            mul: {
                damage: 17 / D,
                shotCooldown: 0.5 / CD,
                speedMul: 2.2,
                gravityMul: 0.3,
                knockbackMul: 4.5,
                moveSpeedMul: 0.95
            },
            add: {
                pellets: 5,
                ammo: 9,
                reloadAdd: 0.4,
                drag: 8,
                spread: 0.32
            },
            min: {
                lifetime: 0.4
            },
        },
    },
    {
        id: 'ak',
        name: N_('ASSAULT RIFLE'),
        cls: N_('ASSAULT RIFLE'),
        model: 'AK-47',
        rarity: 'uncommon',
        price: 140,
        blurb: N_('Full auto, hits hard, flies flat. Every part fits it.'),
        bans: [
            'spray', 'demonicPact', 'burst', 'barrage', 'buckshot', 'mayhem',
            'dazzle', 'coldBullets', 'shatter', 'thruster', 'wallSplat', 'homing', 'smartSeeker', 'drillAmmo',
        ],
        slots: {
            muzzle: true,
            rail: 'L',
            mag: true
        },
        arena: 76,
        reach: 22,
        mmPx: 76 / 880,
        dev: 1,
        mods: {
            mul: {
                damage: 27 / D,
                shotCooldown: 0.12 / CD,
                speedMul: 1.2,
                gravityMul: 0.8,
                moveSpeedMul: 0.95
            },
            add: {
                ammo: 5,
                reloadAdd: 0.3,
                spread: 0.065
            },
        },
    },
    {
        id: 'revolver',
        name: N_('REVOLVER'),
        cls: N_('HAND CANNON'),
        model: 'Model 29',
        rarity: 'common',
        price: 30,
        blurb: N_('Six huge rounds and a big shove. No thread, no magazine: just a short rail.'),
        slots: {
            muzzle: false,
            rail: 'S',
            mag: false
        },
        arena: 53,
        reach: 11,
        mmPx: 53 / 300,
        dev: 0.65,
        mods: {
            mul: {
                damage: 75 / D,
                shotCooldown: 0.6 / CD,
                knockbackMul: 1.2
            },
            add: {
                ammo: 3,
                reloadAdd: 1.3
            },
        },
    },
    {
        id: 'sniper',
        name: N_('SNIPER'),
        cls: N_('BOLT ACTION'),
        model: 'AWM',
        rarity: 'uncommon',
        price: 105,
        blurb: N_('Fast, flat and heavy. Three shots a magazine, and every one of them counts.'),
        bans: ['drillAmmo'],
        slots: {
            muzzle: true,
            rail: 'L',
            mag: true
        },
        arena: 88,
        reach: 34,
        mmPx: 88 / 1230,
        dev: 1,
        mods: {
            mul: {
                damage: 95 / D,
                shotCooldown: 1.4 / CD,
                speedMul: 1.8,
                gravityMul: 0.2,
                knockbackMul: 0.8,
                moveSpeedMul: 0.9
            },
            add: {
                reloadAdd: 0.3
            },
        },
    },
    {
        id: 'mg',
        name: N_('MACHINE GUN'),
        cls: N_('LIGHT MACHINE GUN'),
        model: 'M249',
        rarity: 'rare',
        price: 420,
        blurb: N_('A thirty round belt box that never seems to end. Heavy to carry, slow to reload.'),
        bans: [
            ...BOMBS, 'spray', 'demonicPact', 'burst', 'barrage', 'buckshot', 'mayhem',
            'dazzle', 'coldBullets', 'shatter', 'thruster', 'wallSplat', 'homing', 'smartSeeker', 'drillAmmo',
            'doubleMag', 'scavenger',
        ],
        slots: {
            muzzle: true,
            rail: 'L',
            mag: true
        },
        arena: 82,
        reach: 27,
        mmPx: 82 / 1040,
        dev: 1,
        mods: {
            mul: {
                damage: 20 / D,
                shotCooldown: 0.085 / CD,
                speedMul: 1.2,
                moveSpeedMul: 0.8
            },
            add: {
                ammo: 27,
                reloadAdd: 3,
                spread: 0.14
            },
        },
    },
    {
        id: 'minigun',
        name: N_('MINIGUN'),
        cls: N_('ROTARY CANNON'),
        model: 'M134',
        rarity: 'legend',
        price: 700,
        blurb: N_('Hold the trigger and it spins up. Once it is spinning, nothing stands in front of it.'),
        bans: [
            ...BOMBS, 'spray', 'demonicPact', 'burst', 'barrage', 'buckshot', 'mayhem',
            'dazzle', 'coldBullets', 'shatter', 'thruster', 'wallSplat', 'homing', 'smartSeeker', 'drillAmmo',
            'doubleMag', 'scavenger',
        ],
        slots: {
            muzzle: false,
            rail: 'S',
            mag: false
        },
        arena: 74,
        reach: 38,
        mmPx: 74 / 800,
        dev: 1,
        mods: {
            mul: {
                damage: 16 / D,
                shotCooldown: 0.04 / CD,
                speedMul: 1.25,
                moveSpeedMul: 0.85
            },
            add: {
                ammo: 77,
                reloadAdd: 3,
                spread: 0.1,
                spinUp: 0.9,
                spinSlow: 0.35
            },
        },
    },
];








export const AIM_HELP = {
    pistol: 1.2,
    revolver: 1.2,
    sniper: 1.3,
    shotgun: 1,
    smg: 0.6,
    ak: 0.6,
    mg: 0.5,
    minigun: 0.45,
};
export function aimHelp(gunId) {
    const h = AIM_HELP[gunId];
    return h > 0 ? h : 1;
}






export const PARTS = [

    {
        id: 'suppressor',
        slot: 'muzzle',
        name: N_('SUPPRESSOR'),
        rarity: 'uncommon',
        price: 60,
        extMm: 180,
        pros: [N_('Your rounds are invisible for their first moment')],
        cons: [N_('-10% fire rate')],
        mods: {
            mul: {
                shotCooldown: 1.1
            },
            add: {
                stealthT: 0.12
            }
        }
    },
    {
        id: 'compensator',
        slot: 'muzzle',
        name: N_('COMPENSATOR'),
        rarity: 'common',
        price: 30,
        extMm: 55,
        pros: [N_('Bullets fly straighter: half the spread')],
        cons: [N_('-10% fire rate')],
        mods: {
            mul: {
                spreadMul: 0.5,
                shotCooldown: 1.1
            }
        }
    },
    {
        id: 'brake',
        slot: 'muzzle',
        name: N_('BLAST BRAKE'),
        rarity: 'common',
        price: 30,
        extMm: 80,
        pros: [N_('+60% knockback')],
        cons: [N_('The blast shoves you back too')],
        mods: {
            mul: {
                knockbackMul: 1.6
            },
            add: {
                recoil: 1
            }
        }
    },
    {
        id: 'longbarrel',
        slot: 'muzzle',
        name: N_('LONG BARREL'),
        rarity: 'uncommon',
        price: 60,
        extMm: 150,
        pros: [N_('+15% bullet speed'), N_('Half the bullet drop')],
        cons: [N_('+0.8s reload')],
        mods: {
            mul: {
                speedMul: 1.15,
                gravityMul: 0.5
            },
            add: {
                reloadAdd: 0.8
            }
        }
    },
    {
        id: 'choke',
        slot: 'muzzle',
        name: N_('FULL CHOKE'),
        rarity: 'common',
        price: 25,
        extMm: 30,
        pros: [N_('Tighter spread, rounds fly further')],
        cons: [N_('-10% damage')],
        mods: {
            mul: {
                spreadMul: 0.35,
                lifetime: 1.6,
                damage: 0.9
            }
        }
    },
    {
        id: 'bayonet',
        slot: 'muzzle',
        name: N_('BAYONET'),
        rarity: 'uncommon',
        price: 50,
        extMm: 0,
        behind: true,


        pros: [N_('Up close, the trigger stabs'), N_('Stabs even mid-reload')],
        cons: [N_('No shooting up close')],
        mods: {
            add: {
                bayonet: 1
            }
        }
    },

    {
        id: 'reddot',
        slot: 'rail',
        size: 'S',
        name: N_('RED DOT'),
        rarity: 'common',
        price: 25,
        pros: [N_('-30% spread')],
        cons: [N_('+0.3s reload')],
        mods: {
            mul: {
                spreadMul: 0.7
            },
            add: {
                reloadAdd: 0.3
            }
        }
    },
    {
        id: 'laser',
        slot: 'rail',
        size: 'S',
        name: N_('LASER'),
        rarity: 'common',
        price: 35,
        pros: [N_('A laser shows where you aim'), N_('-30% spread')],
        cons: [N_('The enemy sees your laser too, even through the dark')],
        mods: {
            mul: {
                spreadMul: 0.7
            },
            flags: {
                laser: true
            }
        }
    },
    {
        id: 'flashlight',
        slot: 'rail',
        size: 'S',
        name: N_('FLASHLIGHT'),
        rarity: 'common',
        price: 30,
        pros: [N_('Dark maps: your beam lights the way'), N_('Whoever it catches stays lit a moment')],
        cons: [N_('Dark maps: the enemy sees your beam through the dark')],
        mods: {
            flags: {
                flashlight: true
            }
        }
    },
    {
        id: 'holo',
        slot: 'rail',
        size: 'M',
        name: N_('HOLO SIGHT'),
        rarity: 'rare',
        price: 120,
        pros: [N_('An aim line only you can see'), N_('-20% spread')],
        cons: [N_('-10% fire rate')],
        mods: {
            mul: {
                shotCooldown: 1.1,
                spreadMul: 0.8
            },
            flags: {
                aimLine: true
            }
        }
    },
    {
        id: 'acog',
        slot: 'rail',
        size: 'M',
        name: N_('ACOG 4X'),
        rarity: 'uncommon',
        price: 60,
        pros: [N_('+30% damage on long shots')],
        cons: [N_('-15% damage up close')],
        mods: {
            add: {
                farDist: 500,
                nearDist: 250
            },
            mul: {
                farMul: 1.3,
                nearMul: 0.85
            }
        }
    },
    {
        id: 'scope',
        slot: 'rail',
        size: 'L',
        name: N_('SNIPER SCOPE'),
        rarity: 'rare',
        price: 100,
        pros: [N_('+60% damage on very long shots')],
        cons: [N_('-30% damage up close'), N_('-5% move speed')],
        mods: {
            add: {
                farDist: 900,
                nearDist: 300
            },
            mul: {
                farMul: 1.6,
                nearMul: 0.7,
                moveSpeedMul: 0.95
            }
        }
    },




    {
        id: 'kinetic',
        slot: 'rail',
        kind: 'gadget',
        size: 'S',
        name: N_('KINETIC BATTERY'),
        rarity: 'uncommon',
        price: 70,
        pros: [N_('Every round you block charges your next shot'), N_('+10% damage a charge, up to +30%')],
        cons: [N_('The charge goes with your next shot, hit or miss')],
        mods: {
            add: {
                kinetic: 0.1
            }
        }
    },
    {
        id: 'panic',
        slot: 'rail',
        kind: 'gadget',
        size: 'S',
        name: N_('PANIC BUTTON'),
        rarity: 'uncommon',
        price: 55,
        pros: [N_('Under 25% health your block comes back at once')],
        cons: [N_('Once a round')],
        mods: {
            add: {
                panicBlock: 0.25
            }
        }
    },
    {
        id: 'rocket',
        slot: 'rail',
        kind: 'gadget',
        size: 'S',
        name: N_('RECOIL ROCKET'),
        rarity: 'common',
        price: 35,
        pros: [N_('Shooting in the air pushes you backwards'), N_('Ideal for one-shot guns: sniper, revolver, shotgun')],
        cons: [N_('Rapid-fire guns get a much weaker push')],
        mods: {
            add: {
                airKick: 360
            }
        }
    },
    {
        id: 'autoloader',
        slot: 'rail',
        kind: 'gadget',
        size: 'S',
        name: N_('AUTO-LOADER'),
        rarity: 'common',
        price: 45,
        pros: [N_('-20% reload time'), N_('Refills your magazine after 1.5s without firing')],
        cons: [N_('-5% fire rate')],
        mods: {
            mul: {
                reloadMul: 0.8,
                shotCooldown: 1.05
            },
            add: {
                idleReload: 1.5
            }
        }
    },
    {
        id: 'tesla',
        slot: 'rail',
        kind: 'gadget',
        size: 'S',
        name: N_('TESLA COIL'),
        rarity: 'rare',
        price: 95,
        pros: [N_('Near misses zap the enemy'), N_('A hit arcs to anyone standing close')],
        cons: [N_('A zap does a fifth of the damage, 10 at most')],
        mods: {
            add: {
                tesla: 0.2
            }
        }
    },
    {
        id: 'turret',
        slot: 'rail',
        kind: 'gadget',
        size: 'S',
        name: N_('AUTO TURRET'),
        rarity: 'rare',
        price: 110,
        pros: [N_('A shoulder turret shoots enemies that come close')],
        cons: [N_('Weak: 6 damage a shot, one shot a second')],
        mods: {
            add: {
                turret: 1
            }
        }
    },

    {
        id: 'extended',
        slot: 'mag',
        name: N_('EXTENDED MAG'),
        rarity: 'common',
        price: 30,
        pros: [N_('+50% ammo')],
        cons: [N_('+0.8s reload'), N_('-5% move speed')],
        mods: {
            mul: {
                ammo: 1.5,
                moveSpeedMul: 0.95
            },
            add: {
                reloadAdd: 0.8
            }
        }
    },
    {
        id: 'drum',
        slot: 'mag',
        name: N_('DRUM MAG'),
        rarity: 'uncommon',
        price: 70,
        pros: [N_('+150% ammo')],
        cons: [N_('+0.8s reload'), N_('Heavy: -10% move speed')],
        mods: {
            mul: {
                ammo: 2.5,
                moveSpeedMul: 0.9
            },
            add: {
                reloadAdd: 0.8
            }
        }
    },
    {
        id: 'jungle',
        slot: 'mag',
        name: N_('JUNGLE MAG'),
        rarity: 'uncommon',
        price: 50,
        pros: [N_('Reloads twice as fast')],
        cons: [N_('-10% fire rate')],
        mods: {
            mul: {
                reloadMul: 0.5,
                shotCooldown: 1.1
            }
        }
    },
    {
        id: 'hotloads',
        slot: 'mag',
        name: N_('HOT LOADS'),
        rarity: 'uncommon',
        price: 60,
        pros: [N_('+40% fire rate'), N_('+15% bullet speed')],
        cons: [N_('It kicks: more spread')],
        mods: {
            mul: {
                shotCooldown: 0.7,
                speedMul: 1.15
            },
            add: {
                spread: 0.15
            }
        }
    },
    {
        id: 'magnum',
        slot: 'mag',
        name: N_('MAGNUM ROUNDS'),
        rarity: 'uncommon',
        price: 60,
        pros: [N_('Bigger bullets'), N_('+20% damage')],
        cons: [N_('-40% ammo'), N_('-20% fire rate')],
        mods: {
            mul: {
                damage: 1.2,
                ammo: 0.6,
                shotCooldown: 1.2
            },
            add: {
                sizeAdd: 0.35
            }
        }
    },
    {
        id: 'rubber',
        slot: 'mag',
        name: N_('RUBBER ROUNDS'),
        rarity: 'common',
        price: 30,
        pros: [N_('Bullets bounce once'), N_('+40% knockback')],
        cons: [N_('-10% damage')],
        mods: {
            mul: {
                damage: 0.9,
                knockbackMul: 1.4
            },
            add: {
                bounces: 1
            },
            flags: {
                edgeBounce: true
            }
        }
    },
    {
        id: 'tracer',
        slot: 'mag',
        name: N_('TRACER ROUNDS'),
        rarity: 'common',
        price: 25,
        pros: [N_('Your rounds glow and leave a long streak')],
        cons: [N_('The enemy sees them too, even through the dark')],
        mods: {
            flags: {
                tracer: true
            }
        }
    },
];

const GUN_BY = new Map(GUNS.map((g) => [g.id, g]));
const PART_BY = new Map(PARTS.map((p) => [p.id, p]));

export const DEFAULT_GUN = 'pistol';
export const GUN_IDS = GUNS.map((g) => g.id);
export const PART_IDS = PARTS.map((p) => p.id);

export function gunById(id) {
    return GUN_BY.get(id) || null;
}
export function partById(id) {
    return PART_BY.get(id) || null;
}
export function partsFor(slot) {
    return PARTS.filter((p) => p.slot === slot);
}


export function hasSlot(gun, slot) {
    const g = typeof gun === 'string' ? gunById(gun) : gun;
    return !!(g && g.slots && g.slots[slot]);
}






export function whyNot(gun, part) {
    const g = typeof gun === 'string' ? gunById(gun) : gun;
    const p = typeof part === 'string' ? partById(part) : part;
    if (!g || !p) return 'slot';
    const s = g.slots[p.slot];
    if (!s) return 'slot';
    if (p.slot === 'rail' && (SIZE_RANK[p.size] || 1) > (SIZE_RANK[s] || 0)) return 'rail';
    if (g.noParts && g.noParts.includes(p.id)) return 'gun';
    return '';
}
export function fits(gun, part) {
    return whyNot(gun, part) === '';
}


export function pistolGear() {
    return {
        g: DEFAULT_GUN,
        m: '',
        a: '',
        z: ''
    };
}






export function sanitizeGear(raw) {
    const out = pistolGear();
    if (!raw || typeof raw !== 'object') return out;
    const g = typeof raw.g === 'string' ? gunById(raw.g) : null;
    if (g) out.g = g.id;
    for (const slot of SLOTS) {
        const k = SLOT_KEY[slot];
        const id = typeof raw[k] === 'string' ? raw[k] : '';
        const p = id ? partById(id) : null;
        if (p && p.slot === slot && fits(out.g, p)) out[k] = p.id;
    }
    return out;
}


export function isPlainGear(gear) {
    return !gear || ((gear.g || DEFAULT_GUN) === DEFAULT_GUN && !gear.m && !gear.a && !gear.z);
}


export function sameGear(a, b) {
    const x = sanitizeGear(a),
        y = sanitizeGear(b);
    return x.g === y.g && x.m === y.m && x.a === y.a && x.z === y.z;
}


export function gearParts(gear) {
    const out = [];
    if (!gear) return out;
    const g = gunById(gear.g) ? gear.g : DEFAULT_GUN;
    for (const slot of SLOTS) {
        const id = gear[SLOT_KEY[slot]];
        const p = id ? partById(id) : null;

        if (p && p.slot === slot && fits(g, p)) out.push(p);
    }
    return out;
}





export function gearReach(gear) {
    const g = gunById(gear && gear.g) || GUN_BY.get(DEFAULT_GUN);
    const m = gear && gear.m ? partById(gear.m) : null;
    const on = m && m.slot === 'muzzle' && fits(g, m);
    return g.reach + (on && m.extMm ? m.extMm * g.mmPx * (g.dev || 1) : 0);
}




export const GEAR_CV = 3;





export const GADGET_CV = 34;


export function isGadget(id) {
    const p = id ? PART_BY.get(id) : null;
    return !!(p && p.kind === 'gadget');
}


export function gearAtLevel(gear, level) {
    if (!gear || !(level < GADGET_CV) || !isGadget(gear.a)) return gear;
    return { ...gear,
        a: ''
    };
}













export const BAN_WHY = {

    explosiveBullets: 'boom',
    timedDetonation: 'boom',
    cluster: 'boom',
    detonate: 'boom',


    spray: 'rate',
    demonicPact: 'rate',


    burst: 'swarm',
    barrage: 'swarm',
    buckshot: 'swarm',
    mayhem: 'swarm',



    dazzle: 'lock',
    coldBullets: 'lock',
    shatter: 'lock',


    thruster: 'juggle',
    wallSplat: 'juggle',
    homing: 'seek',
    smartSeeker: 'seek',
    drillAmmo: 'walls',

    doubleMag: 'dry',
    scavenger: 'dry',
};

export const BAN_REASONS = [
    ['lock', N_('STUN AND SLOW LOCKS')],
    ['juggle', N_('KNOCKBACK JUGGLING')],
    ['seek', N_('BULLETS YOU CAN NOT DODGE')],
    ['swarm', N_('TOO MANY BULLETS')],
    ['walls', N_('NO COVER FROM IT')],
    ['dry', N_('NEVER HAS TO RELOAD')],
    ['rate', N_('FIRE RATE PAST THE LIMIT')],
    ['boom', N_('AN EXPLOSION EVERY BULLET')],
];

const banCache = new Map();

export function gearBans(gear) {
    const g = gear && GUN_BY.get(gear.g);
    const key = g ? g.id : '';
    let set = banCache.get(key);
    if (!set) {
        set = new Set((g && g.bans) || []);
        banCache.set(key, set);
    }
    return set;
}


export function banGroups(gunId) {
    const g = GUN_BY.get(gunId);
    const out = [];
    for (const [why, name] of BAN_REASONS) {
        const ids = ((g && g.bans) || []).filter((id) => BAN_WHY[id] === why);
        if (ids.length) out.push({
            why,
            name,
            ids
        });
    }
    return out;
}

export function cardBanned(gear, id) {
    return !!gear && gearBans(gear).has(id);
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












export const FMT = 'ccmap';
export const FMT_V = 1;




export const GEO = 1;




export const CUTOVER_UTC_HOUR = 14;



export const DM_BASE = 1000;

export const POOL_MAX = 32;

export const DM_ACTIVE_MAX = 24;


export const FLOOR = 20;

export const FRESH_MS = 48 * 3600 * 1000;

export const REMOVABLE_AFTER_MS = 7 * 24 * 3600 * 1000;


export const MIN_PLAYS_TO_REMOVE = 0;


export const MUSIC_IDS = Object.freeze(['castle', 'forge', 'general', 'scary', 'upbeat', 'western', 'pagoda',
    'neon', 'venice', 'garden', 'galleon', 'steel', 'aurora', 'drain', 'subway', 'highroller'
]);


export const LANGS = Object.freeze(['en', 'es', 'pt', 'fr', 'de', 'it', 'nl', 'pl', 'ru', 'uk', 'tr', 'az', 'uz',
    'kk', 'id', 'vi', 'th', 'hi', 'ar', 'ja', 'ko', 'zh'
]);



export const BUILTIN_NAMES = Object.freeze(['CASTLE', 'GRASSY', 'THE FORGE', 'GENERAL', 'THE HOLLOW',
    'THE CHAINWORKS', 'CLOUDBREAK', 'THE MINESHAFT', 'THE HIGH ROLLER', 'THE PAGODA', 'NEON ALLEY', 'HIGH NOON',
    'ACQUA ALTA', 'AURORA', 'SALAR', 'GLASSHOUSE', 'INFINITY POOL', 'BIBLIOTHECA', 'NEON SPRAWL', 'DRAGONKEEP',
    'WINDMILL MEADOW', 'THE GALLEON', 'LAST STOP', 'THE BLOCK', 'THE STORM DRAIN', 'HIGH STEEL', 'DREADNOUGHT',
    'THE MOTHER LODE', 'LUNCH HOUR', 'LOST VALLEY', 'STONEHENGE', 'GIZA', 'ROMA', 'NOTRE-DAME', 'FIRENZE',
    'TOWER BRIDGE', 'SYDNEY', 'HA LONG', 'CLOCK TOWER', 'ASHFALL', 'ORBITAL', 'THE RIG', 'MUERTOS', 'RIO',
    'GRAND BAZAAR', 'FENGHUANG', 'CURTAIN CALL', 'THE FOUNDRY', 'THE ARCHES',
    'THE AQUEDUCT', 'THE CANOPY', 'THE UNDERPASS', 'THE ZIGGURAT', 'THE HARBOR', 'THE QUARRY', 'THE LIBRARY'
]);




export const PROTECTED_MAPS = Object.freeze(['THE GALLEON', 'LAST STOP', 'AURORA', 'ACQUA ALTA']);


export const NAV_VARIANTS = Object.freeze(['r46', 'r46g', 'r54', 'r54g', 'r62', 'r62g', 'r70', 'r70g']);


export const PALETTE_KEYS = Object.freeze(['accent', 'slab', 'slabShade', 'sky', 'floor', 'floorDeep', 'edge']);


export const ZONE_TYPES = Object.freeze(['water', 'lava']);




export const CAPS = Object.freeze({
    pkgBytes: 65536,
    worldW: [1920, 6400],
    worldH: [1080, 3600],
    slabs: [1, 64],
    slabMin: 20,
    spawns: 2,
    stims: 4,
    zones: 8,
    zoneMin: 40,
    spawnR: 54,
    files: 24,
    imgSide: 4096,
    imgPx: 9000000,
    imgBytes: 786432,
    imgPxTotal: 20000000,
    imgBytesTotal: 1572864,
    shotW: 640,
    shotH: 360,
    shotBytes: 122880,
    navGzBytes: 1048576,
    navRawBytes: 4194304,
    navSegs: 400,
    navNodes: 1500,
    navEdges: 20000,
    navFrames: 1200,
    nameEn: 24,
    nameOther: 32,
    blurbEn: 80,
    blurbOther: 100,
    theme: 200,
    layout: 40,
    by: 24,
    slug: 32,
    rev: 999,
});


export const FILE_KEY_RE = /^[a-z][a-z0-9_]{0,23}$/;

export const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,31}$/;

export const ID_RE = /^[0-9a-f]{16}$/;

export const SHA_RE = /^[0-9a-f]{64}$/;

export const NAME_EN_RE = /^[A-Z0-9][A-Z0-9 '&.-]*$/;

export const COLOUR_RE = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/;



export const SIG_PKG = 'ccmap1:';
export const SIG_POLICY = 'ccpol1:';
export const SIG_OP = 'ccop1:';
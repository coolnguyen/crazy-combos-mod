/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























import {
    N_
} from '../i18n.js';
import testbed from './mapdefs/testbed.js';
import {
    MANIFEST
} from './mapdefs/manifest.js';
import {
    DEFS,
    loadDef
} from './mapdefs/lazy.js';
import {
    normalizeMechanics,
    installMechanics
} from './mechanics.js';
import {
    setHotImages,
    mapImagesBusy
} from '../render/mapimg.js';
import {
    FIRST_MATCH_MAPS,
    FIRST_MATCH_MAPS_OLD,
    SECOND_MATCH_FIRST_MAP
} from './intro.js';
import {
    isDailyIndex,
    poolIdAt
} from './dailymap/pool.js';
import {
    def as dailyDef,
    onNames
} from './dailymap/registry.js';





const V2_ROTATION_ONLY = true;


const SLIDE_FROM = 1100;
const SLIDE_STAGGER = 55;
const SLIDE_DUR = 0.7;
const SLIDE_DELAY_MAX = 0.25;
const SLIDE_SCALE_MAX = 2.0;


const R = 54;
const SPAWN_MARGIN = 6;


const on = (x, slabTop) => ({
    x,
    y: slabTop - R - SPAWN_MARGIN
});









const LEGACY_DEFS = [{

        name: N_('STANDOFF'),
        slabs: [{
                x: 200,
                y: 860,
                w: 1520,
                h: 120
            },
            {
                x: 930,
                y: 612,
                w: 60,
                h: 248
            },
            {
                x: 820,
                y: 568,
                w: 280,
                h: 44
            },
            {
                x: 400,
                y: 668,
                w: 240,
                h: 36
            },
            {
                x: 1280,
                y: 668,
                w: 240,
                h: 36
            },
            {
                x: 200,
                y: 764,
                w: 110,
                h: 96
            },
            {
                x: 1610,
                y: 764,
                w: 110,
                h: 96
            },
        ],
        spawns: [on(360, 860), on(1560, 860)],
    },
    {

        name: N_('TWIN TOWERS'),
        slabs: [{
                x: 220,
                y: 620,
                w: 300,
                h: 360
            },
            {
                x: 1400,
                y: 620,
                w: 300,
                h: 360
            },
            {
                x: 220,
                y: 520,
                w: 90,
                h: 100
            },
            {
                x: 1610,
                y: 520,
                w: 90,
                h: 100
            },
            {
                x: 860,
                y: 740,
                w: 200,
                h: 44
            },
            {
                x: 640,
                y: 660,
                w: 140,
                h: 32
            },
            {
                x: 1140,
                y: 660,
                w: 140,
                h: 32
            },
            {
                x: 800,
                y: 560,
                w: 320,
                h: 36
            },
        ],
        spawns: [on(370, 620), on(1550, 620)],
    },
    {

        name: N_('THE BOWL'),
        slabs: [{
                x: 260,
                y: 900,
                w: 1400,
                h: 80
            },
            {
                x: 160,
                y: 700,
                w: 150,
                h: 280
            },
            {
                x: 310,
                y: 800,
                w: 140,
                h: 180
            },
            {
                x: 1610,
                y: 700,
                w: 150,
                h: 280
            },
            {
                x: 1470,
                y: 800,
                w: 140,
                h: 180
            },
            {
                x: 880,
                y: 840,
                w: 160,
                h: 60
            },
            {
                x: 500,
                y: 600,
                w: 220,
                h: 36
            },
            {
                x: 1200,
                y: 600,
                w: 220,
                h: 36
            },
            {
                x: 860,
                y: 500,
                w: 200,
                h: 36
            },
        ],
        spawns: [on(380, 800), on(1540, 800)],
    },
    {

        name: N_('SHELVES'),
        slabs: [{
                x: 900,
                y: 880,
                w: 820,
                h: 100
            },
            {
                x: 160,
                y: 760,
                w: 240,
                h: 34
            },
            {
                x: 420,
                y: 660,
                w: 220,
                h: 34
            },
            {
                x: 160,
                y: 560,
                w: 240,
                h: 34
            },
            {
                x: 760,
                y: 476,
                w: 56,
                h: 404
            },
            {
                x: 660,
                y: 576,
                w: 100,
                h: 26
            },
            {
                x: 600,
                y: 820,
                w: 180,
                h: 30
            },
            {
                x: 1240,
                y: 700,
                w: 360,
                h: 34
            },
            {
                x: 1620,
                y: 600,
                w: 140,
                h: 34
            },
            {
                x: 1620,
                y: 780,
                w: 140,
                h: 100
            },
        ],
        spawns: [on(280, 760), on(1560, 880)],
    },
    {

        name: N_('THE SPAN'),
        slabs: [{
                x: 160,
                y: 820,
                w: 420,
                h: 160
            },
            {
                x: 1340,
                y: 820,
                w: 420,
                h: 160
            },
            {
                x: 580,
                y: 780,
                w: 760,
                h: 36
            },
            {
                x: 420,
                y: 640,
                w: 56,
                h: 180
            },
            {
                x: 1444,
                y: 640,
                w: 56,
                h: 180
            },
            {
                x: 476,
                y: 728,
                w: 96,
                h: 92
            },
            {
                x: 1348,
                y: 728,
                w: 96,
                h: 92
            },
            {
                x: 700,
                y: 540,
                w: 520,
                h: 36
            },
        ],
        spawns: [on(300, 820), on(1620, 820)],
    },
    {

        name: N_('THE CROSS'),
        slabs: [{
                x: 460,
                y: 640,
                w: 1000,
                h: 52
            },
            {
                x: 934,
                y: 540,
                w: 52,
                h: 440
            },
            {
                x: 200,
                y: 880,
                w: 420,
                h: 100
            },
            {
                x: 1300,
                y: 880,
                w: 420,
                h: 100
            },
            {
                x: 330,
                y: 540,
                w: 120,
                h: 34
            },
            {
                x: 1470,
                y: 540,
                w: 120,
                h: 34
            },
            {
                x: 320,
                y: 780,
                w: 130,
                h: 100
            },
            {
                x: 180,
                y: 700,
                w: 120,
                h: 26
            },
            {
                x: 1470,
                y: 780,
                w: 130,
                h: 100
            },
            {
                x: 1620,
                y: 700,
                w: 120,
                h: 26
            },
        ],
        spawns: [on(550, 880), on(1370, 880)],
    },
    {

        name: N_('ARCHIPELAGO'),
        slabs: [{
                x: 200,
                y: 800,
                w: 300,
                h: 44
            },
            {
                x: 1420,
                y: 800,
                w: 300,
                h: 44
            },
            {
                x: 700,
                y: 880,
                w: 240,
                h: 40
            },
            {
                x: 1000,
                y: 780,
                w: 220,
                h: 40
            },
            {
                x: 500,
                y: 700,
                w: 200,
                h: 40
            },
            {
                x: 1230,
                y: 680,
                w: 180,
                h: 40
            },
            {
                x: 860,
                y: 500,
                w: 180,
                h: 40
            },
            {
                x: 300,
                y: 600,
                w: 160,
                h: 36
            },
            {
                x: 1560,
                y: 580,
                w: 160,
                h: 36
            },
            {
                x: 720,
                y: 600,
                w: 120,
                h: 32
            },
        ],
        spawns: [on(350, 800), on(1570, 800)],
    },
    {

        name: N_('THE BOX'),
        slabs: [{
                x: 300,
                y: 900,
                w: 1320,
                h: 80
            },
            {
                x: 300,
                y: 120,
                w: 1320,
                h: 70
            },
            {
                x: 300,
                y: 190,
                w: 70,
                h: 710
            },
            {
                x: 1550,
                y: 190,
                w: 70,
                h: 710
            },
            {
                x: 934,
                y: 560,
                w: 52,
                h: 340
            },
            {
                x: 440,
                y: 640,
                w: 240,
                h: 34
            },
            {
                x: 1240,
                y: 640,
                w: 240,
                h: 34
            },
            {
                x: 640,
                y: 190,
                w: 120,
                h: 160
            },
            {
                x: 1160,
                y: 190,
                w: 120,
                h: 160
            },
            {
                x: 370,
                y: 800,
                w: 110,
                h: 100
            },
            {
                x: 700,
                y: 700,
                w: 120,
                h: 28
            },
            {
                x: 1440,
                y: 800,
                w: 110,
                h: 100
            },
            {
                x: 1100,
                y: 700,
                w: 120,
                h: 28
            },
        ],
        spawns: [on(560, 900), on(1360, 900)],
    },
];


function normalizeDef(def) {
    return {
        name: def.name || N_('UNNAMED'),
        music: def.music || 'general',
        world: def.world ? {
            w: def.world.w,
            h: def.world.h
        } : {
            w: 1920,
            h: 1080
        },
        slabs: def.slabs,
        spawns: def.spawns,
        zones: def.zones || [],
        cannons: def.cannons || [],


        stims: def.stims || [],

        ...normalizeMechanics(def),
        occlusion: !!def.occlusion,
        beaconInterval: def.beaconInterval || 0,
        palette: def.palette || null,


        opaqueBack: !!def.opaqueBack,
        drawBack: typeof def.drawBack === 'function' ? def.drawBack : null,
        drawFront: typeof def.drawFront === 'function' ? def.drawFront : null,


        drawSlabs: typeof def.drawSlabs === 'function' ? def.drawSlabs : null,


        images: Array.isArray(def.images) ? def.images.slice() : null,


        ...(def.daily ? {
            key: def.key,
            navKey: def.navKey,
            names: def.names,
            blurb: def.blurb,
            daily: def.daily,
            render: def.render
        } : {}),
    };
}

const isMapDef = (m) => !!(m && Array.isArray(m.slabs) && Array.isArray(m.spawns));

export const LEGACY_MAPS = LEGACY_DEFS.map(normalizeDef);





const LAZY = new Map();

function entryOf([file, name, music]) {
    const def = DEFS[file];
    if (isMapDef(def)) return normalizeDef(def);
    const stub = {
        name,
        music,
        images: null,
        lazy: true
    };
    LAZY.set(stub, {
        file,
        p: null,
        fails: 0
    });
    return stub;
}
const BATCH2 = MANIFEST.map(entryOf);
const TESTBED = normalizeDef(testbed);









const LEGACY_PIN = typeof process !== 'undefined' && process.env &&
    process.env.BLOB_LEGACY_ROTATION === '1';

export const LEGACY_ROTATION = !!LEGACY_PIN;

export const MAPS = LEGACY_PIN ?
    [...LEGACY_MAPS] :
    V2_ROTATION_ONLY && BATCH2.length ?
    BATCH2 :
    [...LEGACY_MAPS, TESTBED, ...BATCH2];





































export const EXTRA_MAPS = [];
export const ALL_MAPS = [...MAPS, ...EXTRA_MAPS];







export function testMapPool() {
    try {
        if (typeof location === 'undefined' || !location.search) return null;
        const v = new URLSearchParams(location.search).get('maps');
        if (v === 'new' && EXTRA_MAPS.length) return EXTRA_MAPS.map((_, k) => MAPS.length + k);

        if (v === 'new') {
            const idx = ['THE PAGODA', 'NEON ALLEY', 'HIGH NOON', 'ACQUA ALTA', 'AURORA', 'SALAR', 'GLASSHOUSE', 'INFINITY POOL', 'BIBLIOTHECA', 'NEON SPRAWL', 'DRAGONKEEP', 'WINDMILL MEADOW', 'THE GALLEON', 'LAST STOP', 'THE BLOCK', 'THE STORM DRAIN', 'HIGH STEEL', 'DREADNOUGHT', 'THE MOTHER LODE', 'LUNCH HOUR', 'LOST VALLEY', 'STONEHENGE', 'GIZA', 'ROMA', 'NOTRE-DAME', 'FIRENZE', 'TOWER BRIDGE', 'SYDNEY', 'HA LONG', 'CLOCK TOWER', 'THE RIG', 'MUERTOS', 'GRAND BAZAAR', 'FENGHUANG', 'CURTAIN CALL', 'THE FOUNDRY', 'THE ARCHES'].map((n) => ALL_MAPS.findIndex((m) => m && m.name === n)).filter((k) => k >= 0);
            return idx.length ? idx : null;
        }
        if (v === 'all') return ALL_MAPS.map((_, k) => k);



        if (v) {
            const k = mapByName(v);
            if (k >= 0) return [k];
        }
    } catch (e) {}
    return null;
}


const MAP_FILES = Object.fromEntries(MANIFEST.map(([file, name]) => [file, name]));
const squash = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

export function mapByName(v) {
    const dashed = String(v).toLowerCase();
    let k = ALL_MAPS.findIndex((m) => m && m.name.toLowerCase().replace(/ /g, '-') === dashed);
    if (k >= 0) return k;
    const q = squash(v);
    if (!q) return -1;
    k = ALL_MAPS.findIndex((m) => m && (squash(m.name) === q || squash(m.name) === 'the' + q));
    if (k >= 0) return k;
    for (let i = ALL_MAPS.length - 1; i >= 0; i--)
        if (ALL_MAPS[i] && squash(ALL_MAPS[i].name).includes(q)) return i;
    const name = Object.prototype.hasOwnProperty.call(MAP_FILES, q) ? MAP_FILES[q] : '';
    return name ? ALL_MAPS.findIndex((m) => m && m.name === name) : -1;
}


export function extraMapIndex(name) {
    const k = EXTRA_MAPS.findIndex((m) => m && m.name === name);
    return k < 0 ? -1 : MAPS.length + k;
}








export const SANDBOX_MAP_NAME = 'GRASSY';
export const SANDBOX_MAP_INDEX = (() => {
    const k = MAPS.findIndex((m) => m && m.name === SANDBOX_MAP_NAME);
    return k >= 0 ? k : 0;
})();












export function pickMapIndex(prev, rng, opts = null) {
    const n = (opts && opts.n > 0) ? opts.n | 0 : MAPS.length;
    if (!(n > 1)) return 0;
    const hasPrev = typeof prev === 'number' && prev >= 0 && prev < n;
    if (LEGACY_PIN) return hasPrev && !(opts && opts.opening) ? (prev + 1) % n : 0;
    const r = typeof rng === 'function' ? rng() : Math.random();
    const u = r >= 0 && r < 1 ? r : 0;
    if (!hasPrev) return Math.floor(u * n);
    const k = Math.floor(u * (n - 1));
    return k >= prev ? k + 1 : k;
}











export function mapIndexByName(name) {
    return MAPS.findIndex((m) => m && m.name === name);
}







export function newMapBag(rng, n = MAPS.length, avoid = -1) {
    const r = typeof rng === 'function' ? rng : Math.random;
    const roll = () => {
        const u = r();
        return u >= 0 && u < 1 ? u : 0;
    };
    const size = n > 0 ? n | 0 : 0;
    const bag = [];
    for (let i = 0; i < size; i++) bag.push(i);
    for (let i = size - 1; i > 0; i--) {
        const j = Math.floor(roll() * (i + 1));
        const t = bag[i];
        bag[i] = bag[j];
        bag[j] = t;
    }
    if (size > 1 && bag[0] === avoid) {
        const j = 1 + Math.floor(roll() * (size - 1));
        bag[0] = bag[j];
        bag[j] = avoid;
    }
    return bag;
}













export function introMapBag(intro, rng, n = MAPS.length) {
    const pool = Array.isArray(n) ? n : rotationPool(n);
    const inPool = (k) => k >= 0 && pool.includes(k);
    if (intro === 1) {
        const now = FIRST_MATCH_MAPS.map(mapIndexByName);
        const seq = now.every(inPool) ? now : FIRST_MATCH_MAPS_OLD.map(mapIndexByName).filter(inPool);
        return seq.length ? seq : null;
    }
    if (intro === 2) {
        const first = mapIndexByName(SECOND_MATCH_FIRST_MAP);
        if (!inPool(first)) return null;
        return [first, ...poolMapBag(rng, pool).filter((k) => k !== first)];
    }
    return null;
}






export function rotationPool(n = MAPS.length, off = null) {
    const size = n > 0 ? n | 0 : 0;
    const all = [];
    for (let k = 0; k < size; k++) all.push(k);
    if (!off || !off.size) return all;
    const kept = all.filter((k) => !(MAPS[k] && off.has(MAPS[k].name)));
    return kept.length ? kept : all;
}























export const SHELVED_MAPS = new Set([
    'CASTLE', 'GRASSY', 'THE FORGE', 'GENERAL', 'THE HOLLOW',
    'THE CHAINWORKS', 'CLOUDBREAK', 'THE MINESHAFT',
    'THE MOTHER LODE', 'LOST VALLEY', 'STONEHENGE', 'GIZA', 'ROMA', 'NOTRE-DAME',
    'FIRENZE', 'TOWER BRIDGE', 'SYDNEY',
    'ASHFALL', 'ORBITAL', 'RIO',
    'THE HIGH ROLLER', 'HIGH STEEL', 'THE STORM DRAIN', 'GLASSHOUSE', 'THE PAGODA', 'GRAND BAZAAR',
]);

const SHELF_MIN = 4;










export function unshelvedPool(pool, current = null) {
    const unshelved = (p) => p.filter((k) => !(MAPS[k] && SHELVED_MAPS.has(MAPS[k].name)));
    const kept = unshelved(pool);
    if (kept.length >= SHELF_MIN) return kept;
    const now = Array.isArray(current) ? unshelved(current) : [];
    return now.length ? now : pool;
}


export function poolMapBag(rng, pool, avoid = -1) {
    return newMapBag(rng, pool.length, pool.indexOf(avoid)).map((k) => pool[k]);
}










export function loadMap(game, i) {
    if (isDailyIndex(i)) {
        const def = mapDefAt(game, i);
        if (def) return installMap(game, def, i);


        const ev = game && game.events;
        if (ev && typeof ev.emit === 'function') {
            try {
                ev.emit('dm_miss', {
                    index: i,
                    id: poolIdAt(game.dm && game.dm.p, i)
                });
            } catch (e) {}
        }
        return installMap(game, ALL_MAPS[galleonIndex()], i);
    }
    const n = ALL_MAPS.length;
    const idx = ((i % n) + n) % n;
    const src = ALL_MAPS[idx];
    return LAZY.has(src) ? installStandIn(game, src, idx) : installMap(game, src, idx);
}












const DEF_TRIES = 3;
let defRetryMs = 800;
let defLoader = loadDef;
const STAND_HOLD = 1.5;
const SWAP_STATES = new Set(['menu', 'ready', 'cardPick', 'spawning']);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));


function fetchDef(e) {
    const rec = LAZY.get(e);
    if (!rec) return Promise.resolve(e);
    if (rec.p) return rec.p;
    rec.p = (async () => {
        for (let t = 0; t < DEF_TRIES; t++) {
            if (t) await wait(defRetryMs * 2 ** (t - 1));
            let def = null;
            try {
                def = await defLoader(rec.file, rec.fails + t);
            } catch (err) {
                def = null;
            }
            if (isMapDef(def)) {

                delete e.lazy;
                Object.assign(e, normalizeDef(def));
                LAZY.delete(e);
                return e;
            }
        }
        rec.fails += DEF_TRIES;
        rec.p = null;
        return null;
    })();
    return rec.p;
}


function builtinAt(i) {
    if (!Number.isInteger(i) || isDailyIndex(i)) return null;
    const n = ALL_MAPS.length;
    return n ? ALL_MAPS[((i % n) + n) % n] || null : null;
}


export function mapDefReady(i) {
    const e = builtinAt(i);
    return !e || !LAZY.has(e);
}


export function ensureMapDef(i) {
    const e = builtinAt(i);
    return e ? fetchDef(e) : Promise.resolve(null);
}






export function heldMapIndex(i) {
    return mapDefReady(i) ? i : galleonIndex();
}


export function loadAllMapDefs() {
    return Promise.all([...LAZY.keys()].map(fetchDef)).then((r) => r.filter((x) => !x).length);
}






















const PREFETCH_AFTER_MS = 10000;
const PREFETCH_POLL_MS = 500;
const PREFETCH_STATES = new Set(['menu', 'tutorial']);
let prefetching = null;


function prefetchQuiet(game, hold) {
    if (game && !PREFETCH_STATES.has(game.state)) return false;
    if (mapImagesBusy()) return false;
    try {
        return !(hold && hold());
    } catch (e) {
        return true;
    }
}


function prefetchRank(e, on) {
    const f = FIRST_MATCH_MAPS.indexOf(e.name);
    if (f >= 0) return f;
    return FIRST_MATCH_MAPS.length + (SHELVED_MAPS.has(e.name) && !on.has(e.name) ? 1 : 0);
}


function prefetchOrder() {
    const on = new Set(onNames());
    return ALL_MAPS.filter((e) => LAZY.has(e))
        .map((e, k) => [prefetchRank(e, on), k, e])
        .sort((a, b) => a[0] - b[0] || a[1] - b[1])
        .map((r) => r[2]);
}


function nextInQueue(queue) {
    const on = new Set(onNames());
    let best = 0;
    for (let k = 1; k < queue.length; k++)
        if (prefetchRank(queue[k], on) < prefetchRank(queue[best], on)) best = k;
    return queue.splice(best, 1)[0];
}

function idleCall(fn) {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(() => fn(), {
        timeout: 1000
    });
    else setTimeout(fn, 16);
}






function prefetchRun(queue, stat, quiet = () => true, idle = idleCall, poll = PREFETCH_POLL_MS) {
    return new Promise((resolve) => {
        const step = () => {
            if (!queue.length) {
                resolve(stat);
                return;
            }
            if (!quiet()) {
                stat.held++;
                setTimeout(() => idle(step), poll);
                return;
            }
            const e = nextInQueue(queue);
            if (!stat.at) stat.at = typeof performance !== 'undefined' ? performance.now() : Date.now();
            fetchDef(e).then((got) => {
                if (got) stat.done++;
                else stat.failed++;
                idle(step);
            });
        };
        idle(step);
    });
}










export function prefetchMapDefs(game, after = null, hold = null) {
    if (prefetching || !LAZY.size) return prefetching;
    const queue = prefetchOrder();
    const stat = {
        at: 0,
        total: queue.length,
        done: 0,
        failed: 0,
        held: 0
    };
    if (game) game.mapPrefetch = stat;
    prefetching = new Promise((resolve) => {
        const t = setTimeout(resolve, PREFETCH_AFTER_MS);
        const go = () => {
            clearTimeout(t);
            resolve();
        };
        Promise.resolve(after).then(go, go);
    }).then(() => prefetchRun(queue, stat, () => prefetchQuiet(game, hold)));
    return prefetching;
}








function installStandIn(game, e, idx) {
    let stand = ALL_MAPS[galleonIndex()];
    if (LAZY.has(stand)) stand = ALL_MAPS.find((m) => !LAZY.has(m)) || LEGACY_MAPS[0];
    const map = installMap(game, stand, idx);
    map.standIn = true;
    map.transition.hold = STAND_HOLD;
    const t0 = Date.now();
    fetchDef(e).then((got) => {
        if (!game || game.map !== map) return;
        if (got && SWAP_STATES.has(game.state)) {
            const real = installMap(game, got, idx);
            if (map.preloaded) real.preloaded = true;
            real.swapped = true;
            return;
        }
        if (!got) map.transition.hold = 0;
        const ev = game.events;
        if (ev && typeof ev.emit === 'function') {
            try {
                ev.emit('map_late', {
                    index: idx,
                    name: e.name,
                    ok: got ? 1 : 0,
                    ms: Date.now() - t0,
                    state: game.state || ''
                });
            } catch (err) {}
        }
    });
    return map;
}





const dailyNorm = new WeakMap();
let galleonAt = -1;

function galleonIndex() {
    if (galleonAt < 0) galleonAt = Math.max(0, ALL_MAPS.findIndex((m) => m.name === 'THE GALLEON'));
    return galleonAt;
}







export function mapDefAt(game, i) {
    if (isDailyIndex(i)) {
        const id = poolIdAt(game && game.dm && game.dm.p, i);
        const raw = id ? dailyDef(id) : null;
        if (!raw) return null;
        let d = dailyNorm.get(raw);
        if (!d) {
            d = normalizeDef(raw);
            dailyNorm.set(raw, d);
        }
        return d;
    }
    if (!Number.isInteger(i)) return null;
    const n = ALL_MAPS.length;
    return ALL_MAPS[((i % n) + n) % n] || null;
}





export function loadMapDef(game, def) {
    return installMap(game, normalizeDef(def), -1);
}

function installMap(game, src, idx) {
    const rng = (game && typeof game.rng === 'function') ? game.rng : Math.random;


    const slideScale = Math.min(SLIDE_SCALE_MAX, Math.max(1, src.world.w / 1920));



    const slabDefs = (src.movers.length || src.panels.length) ?
        src.slabs.concat(
            src.movers.map((m) => ({
                x: m.path[0].x,
                y: m.path[0].y,
                w: m.w,
                h: m.h
            })),
            src.panels.map((p) => ({
                x: p.x,
                y: p.y,
                w: p.w,
                h: p.h
            }))) :
        src.slabs;
    const slabs = slabDefs.map((s, k) => {
        const from = (SLIDE_FROM + k * SLIDE_STAGGER) * slideScale;
        return {
            x: s.x,
            y: s.y,
            w: s.w,
            h: s.h,
            vx: 0,
            vy: 0,
            ox: from,
            oy: 0,
            from,
            delay: rng() * SLIDE_DELAY_MAX,
        };
    });

    game.map = {
        name: src.name,
        index: idx,
        music: src.music,
        world: {
            w: src.world.w,
            h: src.world.h
        },
        slabs,
        spawns: src.spawns.map((p) => ({
            x: p.x,
            y: p.y
        })),

        zones: src.zones.map((z) => ({
            type: z.type,
            x: z.x,
            y: z.y,
            w: z.w,
            h: z.h,
            draw: z.draw !== false
        })),
        cannons: src.cannons.map((c, k) => ({
            id: k,
            x: c.x,
            y: c.y,
            baseAngle: c.baseAngle || 0,
            arc: c.arc || 0,
            period: c.period || 6,
        })),
        stims: src.stims.map((s, k) => ({
            i: k,
            x: s.x,
            y: s.y
        })),
        occlusion: src.occlusion,
        beaconInterval: src.beaconInterval,
        palette: src.palette,
        opaqueBack: src.opaqueBack,
        drawBack: src.drawBack,
        drawFront: src.drawFront,
        drawSlabs: src.drawSlabs,
        images: src.images || null,
        ready: false,

        transition: {
            t: 0,
            dur: SLIDE_DUR,
            done: false,
            skipNext: false,
            hold: 0
        },
    };


    if (src.daily) {
        game.map.key = src.key;
        game.map.navKey = src.navKey;
        game.map.names = src.names;
        game.map.blurb = src.blurb;
        game.map.daily = src.daily;
        game.map.render = src.render;
    }
    installMechanics(game.map, src, src.slabs.length);
    return game.map;
}












export function warmMapAssets(game) {
    if (!game) return;
    if (game.state === 'menu') {
        setHotImages(null, null);
        return;
    }


    if (game.state === 'tutorial') {
        setHotImages(game.map ? game.map.images : null, null);
        return;
    }
    const m = game.match;
    const next = m && typeof m.mapIndex === 'number' ? mapDefAt(game, m.mapIndex) : null;
    if (next && LAZY.has(next)) fetchDef(next);
    setHotImages(game.map ? game.map.images : null, next ? next.images : null);
}






export function updateMapTransition(game) {
    const tr = game && game.map && game.map.transition;
    if (!tr || tr.done) return;
    if (tr.skipNext) {
        tr.skipNext = false;
        return;
    }
    advance(game);
}







export function advanceMapTransition(game) {
    const tr = game && game.map && game.map.transition;
    if (!tr || tr.done) return;
    advance(game);
    if (!tr.done) tr.skipNext = true;
}

function advance(game) {
    const m = game.map;
    const dt = (game.time && game.time.realDt) || 0;
    const tr = m.transition;
    if (tr.hold > 0) {
        tr.hold -= dt;
        if (tr.hold > 0) return;
        tr.hold = 0;
    }
    tr.t += dt;

    let allLanded = true;
    for (let i = 0; i < m.slabs.length; i++) {
        const s = m.slabs[i];
        const local = tr.t - s.delay;
        if (local >= SLIDE_DUR) {
            s.ox = 0;
            s.oy = 0;
        } else {
            allLanded = false;
            const k = local <= 0 ? 0 : local / SLIDE_DUR;
            const e = 1 - Math.pow(1 - k, 3);
            s.ox = s.from * (1 - e);
            s.oy = 0;
        }
    }

    if (allLanded) {
        tr.done = true;
        m.ready = true;
    }
}














function standSpots(map) {
    const slabs = (map && Array.isArray(map.slabs)) ? map.slabs : [];
    const base = (map && map.spawns) || [];
    const topY = base.length ? Math.min(...base.map((b) => b.y)) - 700 : -Infinity;
    const out = [];
    for (const s of slabs) {
        if (!s || s.w < 2 * R + 40) continue;
        const y = s.y - R - SPAWN_MARGIN;
        if (y < topY) continue;
        const x = s.x + s.w / 2;

        const blocked = slabs.some((o) => o !== s && x + R > o.x && x - R < o.x + o.w && o.y < s.y && o.y + o.h > s.y - 2 * R - 10);

        const wet = ((map && map.zones) || []).some((z) => z && x + R > z.x && x - R < z.x + z.w && y + R + 40 > z.y && y - R < z.y + z.h);
        if (!blocked && !wet) out.push({
            x,
            y
        });
    }
    return out;
}













export function getSpawns(map, n, layout = null) {
    if (layout && layout.ffa && n > 2) {
        const two = getSpawns(map, 2);
        const cand = standSpots(map);
        if (cand.length) {
            const out = two.slice(0, Math.min(2, n));
            while (out.length < n) {
                let best = null,
                    bestD = -1;
                for (const c of cand) {
                    let d = Infinity;
                    for (const o of out) d = Math.min(d, Math.hypot(c.x - o.x, c.y - o.y));
                    if (d > bestD) {
                        bestD = d;
                        best = c;
                    }
                }
                out.push({
                    x: best.x,
                    y: best.y
                });
            }
            return out;
        }
    }
    if (layout && Array.isArray(layout.teams) && n > 2) {
        const fan = getSpawns(map, Math.max(2, n) * 2);
        const left = fan.filter((_, i) => i % 2 === 0),
            right = fan.filter((_, i) => i % 2 === 1);
        const used = [0, 0];
        const out = [];
        for (let i = 0; i < n; i++) {
            const side = (layout.teams[i] | 0) % 2;
            out.push((side === 0 ? left : right)[used[side]++] || fan[i]);
        }
        return out;
    }
    return fanSpawns(map, n);
}

function fanSpawns(map, n) {
    const base = (map && map.spawns && map.spawns.length) ? map.spawns :
        [{
            x: 500,
            y: 700
        }, {
            x: 1420,
            y: 700
        }];
    const w = (map && map.world && map.world.w) || 1920;
    const slabs = (map && Array.isArray(map.slabs)) ? map.slabs : [];



    const groundOf = (pt) => {
        let best = null,
            bestDy = Infinity;
        for (const s of slabs) {
            if (!s || pt.x < s.x - 1 || pt.x > s.x + s.w + 1) continue;
            const dy = s.y - pt.y;
            if (dy >= -1 && dy < bestDy) {
                bestDy = dy;
                best = s;
            }
        }
        return best;
    };

    const out = [];
    for (let i = 0; i < n; i++) {
        const side = i % base.length;
        const b = base[side];
        const ring = Math.floor(i / base.length);
        const dir = side === 0 ? 1 : -1;
        let x = b.x + dir * 250 * ring;
        let y = b.y;

        const slab = groundOf(b);
        if (slab) {
            const margin = Math.max(4, Math.min(R, slab.w / 2 - 2));
            x = Math.max(slab.x + margin, Math.min(slab.x + slab.w - margin, x));
            y = slab.y - R - SPAWN_MARGIN;


            for (let guard = 0; guard < 8; guard++) {
                const clash = out.some((o) => Math.abs(o.x - x) < 70 && Math.abs(o.y - y) < 70);
                if (!clash) break;
                x = Math.max(slab.x + margin, Math.min(slab.x + slab.w - margin, x - dir * 90));
            }
        }
        x = Math.max(120, Math.min(w - 120, x));
        out.push({
            x,
            y
        });
    }
    return out;
}



const lazySaved = new Map();








export const _mapsTest = {
    lazy(files, loader, retryMs = 0) {
        for (const file of files) {
            const k = MANIFEST.findIndex((r) => r[0] === file);
            const e = k >= 0 ? BATCH2[k] : null;
            if (!e || LAZY.has(e)) continue;
            lazySaved.set(e, { ...e
            });
            for (const key of Object.keys(e)) delete e[key];
            Object.assign(e, {
                name: MANIFEST[k][1],
                music: MANIFEST[k][2],
                images: null,
                lazy: true
            });
            LAZY.set(e, {
                file,
                p: null,
                fails: 0
            });
        }
        defLoader = loader;
        defRetryMs = retryMs;
    },
    restore() {
        for (const [e, full] of lazySaved) {
            for (const key of Object.keys(e)) delete e[key];
            Object.assign(e, full);
            LAZY.delete(e);
        }
        lazySaved.clear();
        defLoader = loadDef;
        defRetryMs = 800;
        prefetching = null;
    },
    prefetch: (quiet, idle = (fn) => setTimeout(fn, 0), poll = 5) =>
        prefetchRun(prefetchOrder(), {
            at: 0,
            total: 0,
            done: 0,
            failed: 0,
            held: 0
        }, quiet, idle, poll),
    prefetchOrder: () => prefetchOrder().map((e) => e.name),
    prefetchQuiet,
    isStub: (e) => LAZY.has(e),
    STAND_HOLD,
    PREFETCH_AFTER_MS,
};

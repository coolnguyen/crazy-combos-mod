/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









import {
    PROGRAMS
} from './programs.js';
import {
    IS_NODE,
    readJSON
} from '../env.js';
import {
    slabHash
} from '../../../src/game/dailymap/slabhash.js';

export const RADII = [46, 54, 62, 70];
const FILES = {
    GENERAL: 'general',
    GRASSY: 'grassy',
    CASTLE: 'castle',
    'THE FORGE': 'forge',
    'THE HOLLOW': 'scary',
    'THE CHAINWORKS': 'chains',
    'THE AQUEDUCT': 'aqueduct',
    'THE CANOPY': 'canopy',
    'THE UNDERPASS': 'underpass',
    'THE ZIGGURAT': 'ziggurat',
    'THE HARBOR': 'harbor',
    'THE QUARRY': 'quarry',
    'THE LIBRARY': 'library',
    'CLOUDBREAK': 'clouds',
    'THE MINESHAFT': 'mineshaft',
    'THE HIGH ROLLER': 'highroller',
    'THE PAGODA': 'pagoda',
    'NEON ALLEY': 'neon',
    'HIGH NOON': 'highnoon',
    'ACQUA ALTA': 'venice',
    'AURORA': 'aurora',
    'SALAR': 'salar',
    'GLASSHOUSE': 'glass',
    'INFINITY POOL': 'pool',
    'BIBLIOTHECA': 'biblio',
    'NEON SPRAWL': 'sprawl',
    'DRAGONKEEP': 'dragon',
    'WINDMILL MEADOW': 'mill',
    'THE GALLEON': 'galleon',
    'LAST STOP': 'subway',
    'THE BLOCK': 'block',
    'THE STORM DRAIN': 'drain',
    'HIGH STEEL': 'steel',
    'DREADNOUGHT': 'dread',
    'THE MOTHER LODE': 'lode',
    'LUNCH HOUR': 'lunch',
    'LOST VALLEY': 'valley',
    'STONEHENGE': 'henge',
    'GIZA': 'giza',
    'ROMA': 'roma',
    'NOTRE-DAME': 'notre',
    'FIRENZE': 'firenze',
    'TOWER BRIDGE': 'tower',
    'SYDNEY': 'sydney',
    'HA LONG': 'halong',
    'CLOCK TOWER': 'clock',
    'ASHFALL': 'ashfall',
    'ORBITAL': 'orbital',
    'THE RIG': 'rig',
    'MUERTOS': 'muertos',
    'RIO': 'rio',
    'GRAND BAZAAR': 'bazaar',
    'FENGHUANG': 'fenghuang',
    'CURTAIN CALL': 'curtain',
    'THE FOUNDRY': 'foundry',
    'THE ARCHES': 'arches'
};

export const BAKED_FILE_BY_MAP = Object.freeze({ ...FILES
});
const RUN_PX_PER_FRAME = (620 * 0.85) / 60;

const fileCache = new Map();
const graphCache = new Map();





const EXTRA = new Map();
const LAZY = new Map();
const LOADED = new Map();
const LAZY_MAX = 12;
let missHook = null;



export const navKeyOf = (map) => (map ? map.navKey || map.name || '' : '');

export function registerBake(name, data) {
    EXTRA.set(name, data);
    dropGraphs(name);
}

export function registerBakeLoader(name, load) {
    LAZY.set(name, load);
    LOADED.delete(name);
    dropGraphs(name);
}
export function unregisterBake(name) {
    EXTRA.delete(name);
    LAZY.delete(name);
    LOADED.delete(name);
    dropGraphs(name);
}


export function onNavMiss(fn) {
    missHook = typeof fn === 'function' ? fn : null;
}

export function bakeStats(prefix = '') {
    let lazy = 0,
        loaded = 0;
    for (const k of LAZY.keys())
        if (k.startsWith(prefix)) lazy++;
    for (const [k, v] of LOADED)
        if (v && k.startsWith(prefix)) loaded++;
    for (const k of EXTRA.keys())
        if (k.startsWith(prefix)) loaded++;
    return {
        lazy,
        loaded
    };
}

function dropGraphs(name) {
    for (const k of [...graphCache.keys()])
        if (k.startsWith(`@${name}|`)) graphCache.delete(k);
}

function lazyData(name) {
    if (LOADED.has(name)) {
        const d = LOADED.get(name);
        LOADED.delete(name);
        LOADED.set(name, d);
        return d;
    }
    let d = null;
    try {
        d = LAZY.get(name)() || null;
    } catch (e) {
        d = null;
    }
    LOADED.set(name, d);
    while (LOADED.size > LAZY_MAX) {
        const old = LOADED.keys().next().value;
        LOADED.delete(old);
        dropGraphs(old);
    }
    return d;
}

function extraData(name) {
    if (EXTRA.has(name)) return EXTRA.get(name);
    if (LAZY.has(name)) return lazyData(name);
    if (missHook && name.startsWith('dm:')) {
        try {
            missHook(name);
        } catch (e) {}
    }
    return null;
}



export function hasNav(map) {
    if (!map) return false;
    const nk = navKeyOf(map);
    return !!(FILES[nk] || extraData(nk));
}


export {
    slabHash
};

export function radiusBucket(r) {
    for (const b of RADII)
        if (b >= r - 3) return b;
    return RADII[RADII.length - 1];
}

function readFile(key) {
    if (fileCache.has(key)) return fileCache.get(key);


    const data = readJSON(`nav/baked/${key}.json`);
    if (data || IS_NODE) fileCache.set(key, data);
    return data;
}


export function getBakedGraph(map, radius, lowgrav) {
    if (!map || !map.slabs) return null;
    const nk = navKeyOf(map);
    const extra = FILES[nk] ? null : extraData(nk);
    const key = FILES[nk] || (extra ? `@${nk}` : null);
    if (!key) return null;
    const b = radiusBucket(radius);
    const vkey = `r${b}${lowgrav ? 'g' : ''}`;
    const ck = `${key}|${vkey}`;
    if (graphCache.has(ck)) {
        const g = graphCache.get(ck);
        if (g) g.slabs = map.slabs;
        return g && g.hash === slabHash(map.slabs) ? g : null;
    }
    const file = extra || readFile(key);
    const v = file && file.variants && file.variants[vkey];
    let g = null;
    if (v && (file.slabHash === undefined || file.slabHash === slabHash(map.slabs))) g = buildGraph(v, file.slabHash);
    graphCache.set(ck, g);
    if (g) g.slabs = map.slabs;
    return g && (g.hash === undefined || g.hash === slabHash(map.slabs)) ? g : null;
}

export function buildGraph(v, hash) {
    const nodes = v.nodes.map(([x, y, seg], i) => ({
        i,
        x,
        y,
        seg
    }));
    const segs = v.segs.map(([x0, x1, y]) => ({
        x0,
        x1,
        y
    }));
    const segNodes = segs.map(() => []);
    for (const n of nodes) segNodes[n.seg].push(n.i);
    for (const list of segNodes) list.sort((a, b) => nodes[a].x - nodes[b].x);
    const out = nodes.map(() => []);
    const inn = nodes.map(() => []);
    for (const [from, to, prog, frames, land, flags = 0] of v.edges) {

        const fly = (flags & 1) === 1;
        const e = {
            from,
            to,
            prog,
            cost: fly ? frames + 8 : frames,
            land,
            fly,
            slide: !!(PROGRAMS[prog] && PROGRAMS[prog].slide),
            chim: !!(PROGRAMS[prog] && PROGRAMS[prog].air === 'chimney')
        };
        out[from].push(e);
        inn[to].push(e);
    }
    return {
        r: v.r,
        lowgrav: v.lowgrav,
        hash,
        nodes,
        segs,
        segNodes,
        out,
        inn
    };
}


export function segAtBody(g, x, y, r, slack = 10) {
    let best = -1,
        bd = Infinity;
    for (let i = 0; i < g.segs.length; i++) {
        const s = g.segs[i];
        const dy = Math.abs(y - (s.y - r));
        if (dy > slack + r * 0.12) continue;
        const dx = x < s.x0 ? s.x0 - x : x > s.x1 ? x - s.x1 : 0;


        if (dx > Math.max(8, r * 0.2)) continue;
        if (dy + dx < bd) {
            bd = dy + dx;
            best = i;
        }
    }
    return best;
}


export function nodeOnSeg(g, seg, x) {
    let best = -1,
        bd = Infinity;
    for (const j of g.segNodes[seg] || []) {
        const d = Math.abs(g.nodes[j].x - x);
        if (d < bd) {
            bd = d;
            best = j;
        }
    }
    return best;
}


export function nearestNode(g, x, y, filter = null) {
    let best = -1,
        bd = Infinity;
    for (const n of g.nodes) {
        if (filter && !filter(n.i)) continue;
        const d = Math.hypot(n.x - x, (n.y - y) * 1.5);
        if (d < bd) {
            bd = d;
            best = n.i;
        }
    }
    return best;
}




const walkCache = new WeakMap();

function walkInfo(g) {
    let w = walkCache.get(g);
    if (w) return w;
    const n = g.nodes.length;
    const pos = new Int32Array(n);
    for (const list of g.segNodes)
        if (list)
            for (let k = 0; k < list.length; k++) pos[list[k]] = k;
    const fw = new Array(n),
        rv = new Array(n);
    for (let i = 0; i < n; i++) {
        fw[i] = {
            walk: true,
            from: i,
            to: undefined
        };
        rv[i] = {
            walk: true,
            from: undefined,
            to: i
        };
    }
    w = {
        pos,
        fw,
        rv
    };
    walkCache.set(g, w);
    return w;
}
let HD = new Float64Array(1024),
    HI = new Int32Array(1024),
    hn = 0;

function push(d, i) {
    if (hn === HD.length) {
        const d2 = new Float64Array(hn * 2),
            i2 = new Int32Array(hn * 2);
        d2.set(HD);
        i2.set(HI);
        HD = d2;
        HI = i2;
    }
    let k = hn++;
    HD[k] = d;
    HI[k] = i;
    while (k > 0) {
        const p = (k - 1) >> 1;
        if (HD[p] <= HD[k]) break;
        const td = HD[p],
            ti = HI[p];
        HD[p] = HD[k];
        HI[p] = HI[k];
        HD[k] = td;
        HI[k] = ti;
        k = p;
    }
}


function relaxAll(g, start, forward, banned, costOf, out = null) {
    const n = g.nodes.length;
    const dist = (out && out.length === n ? out : new Float64Array(n)).fill(Infinity);
    const via = out ? null : new Array(n).fill(null);
    const W = walkInfo(g),
        links = forward ? W.fw : W.rv;
    hn = 0;
    if (Array.isArray(start)) {
        for (const s of start) {
            dist[s] = 0;
            push(0, s);
        }
    } else {
        dist[start] = 0;
        push(0, start);
    }
    while (hn > 0) {
        const d = HD[0],
            i = HI[0];
        hn--;
        if (hn > 0) {
            HD[0] = HD[hn];
            HI[0] = HI[hn];
            let k = 0;
            for (;;) {
                const l = 2 * k + 1,
                    r = l + 1;
                let m = k;
                if (l < hn && HD[l] < HD[m]) m = l;
                if (r < hn && HD[r] < HD[m]) m = r;
                if (m === k) break;
                const td = HD[m],
                    ti = HI[m];
                HD[m] = HD[k];
                HI[m] = HI[k];
                HD[k] = td;
                HI[k] = ti;
                k = m;
            }
        }
        if (d > dist[i]) continue;
        const node = g.nodes[i];

        const list = g.segNodes[node.seg];
        const k = W.pos[i];
        for (let q = k - 1; q <= k + 1; q += 2) {
            if (q < 0 || q >= list.length) continue;
            const j = list[q];
            const nd = d + Math.abs(g.nodes[j].x - node.x) / RUN_PX_PER_FRAME;
            if (nd < dist[j]) {
                dist[j] = nd;
                if (via) via[j] = links[i];
                push(nd, j);
            }
        }
        const es = forward ? g.out[i] : g.inn[i];
        for (let q = 0; q < es.length; q++) {
            const e = es[q];
            if (banned && banned(e)) continue;
            const j = forward ? e.to : e.from;
            const nd = d + (costOf ? costOf(e) : e.cost);
            if (nd < dist[j]) {
                dist[j] = nd;
                if (via) via[j] = e;
                push(nd, j);
            }
        }
    }
    return {
        dist,
        via
    };
}



export function dijkstraFrom(g, from, banned = null, costOf = null) {
    return relaxAll(g, from, true, banned, costOf);
}

export function dijkstraTo(g, goal, banned = null, costOf = null) {
    return relaxAll(g, goal, false, banned, costOf);
}

export function distFrom(g, from, banned = null, out = null) {
    return relaxAll(g, from, true, banned, null, out || new Float64Array(g.nodes.length)).dist;
}





export function routeTo(g, D, goal) {
    if (!Number.isFinite(D.dist[goal])) return null;
    const rev = [];
    let i = goal;
    let guard = 0;
    while (D.via[i] && guard++ < 10000) {
        const v = D.via[i];
        if (v.walk) {
            rev.push({
                kind: 'walk',
                to: i
            });
            i = v.from;
        } else {
            rev.push({
                kind: 'edge',
                e: v
            });
            i = v.from;
        }
    }
    rev.reverse();
    const steps = [];
    for (const s of rev) {
        const last = steps[steps.length - 1];
        if (s.kind === 'walk' && last && last.kind === 'walk') last.to = s.to;
        else steps.push({ ...s
        });
    }
    return steps;
}






const metaCache = new WeakMap();
const metaWork = new WeakMap();

export function nodeMeta(g) {
    const m = metaCache.get(g);
    if (m) return m;
    metaSlice(g, Infinity);
    return metaCache.get(g);
}

function metaSlice(g, until) {
    if (metaCache.has(g)) return true;
    let w = metaWork.get(g);
    if (!w) {
        const n = g.nodes.length;
        const segDeg = g.segs.map(() => new Set());
        for (let i = 0; i < n; i++)
            for (const e of g.out[i]) segDeg[g.nodes[i].seg].add(g.nodes[e.to].seg);
        w = {
            reach: new Array(n).fill(0),
            segDeg,
            s: 0
        };
        metaWork.set(g, w);
    }
    const n = g.nodes.length;

    for (; w.s < g.segs.length; w.s++) {
        if (until !== Infinity && performance.now() > until) return false;
        const list = g.segNodes[w.s];
        if (!list.length) continue;
        const D = dijkstraFrom(g, list[0]);
        let c = 0;
        for (let i = 0; i < n; i++)
            if (Number.isFinite(D.dist[i])) c++;
        for (const j of list) w.reach[j] = c;
    }
    const maxReach = Math.max(1, ...w.reach);
    metaCache.set(g, {
        trapped: w.reach.map((c) => c < maxReach * 0.5),
        segDeg: w.segDeg.map((x) => x.size)
    });
    metaWork.delete(g);
    return true;
}









export function prewarmSlice(map, until) {
    if (!map || !map.slabs) return true;
    const key = FILES[navKeyOf(map)];
    if (!key) return true;
    if (!readFile(key)) return false;
    for (const r of RADII) {
        for (const lg of [false, true]) {
            if (performance.now() > until) return false;
            const g = getBakedGraph(map, r, lg);
            if (g && !metaSlice(g, until)) return false;
        }
    }
    return true;
}


const tunnelCache = new WeakMap();







export function tunnelInfo(g, slabs = g.slabs) {
    let t = tunnelCache.get(g);
    if (t) return t;
    const n = g.nodes.length;
    const mouth = new Uint8Array(n),
        roof = new Float32Array(n).fill(400);
    for (let i = 0; i < n; i++) {
        if (g.out[i].some((e) => e.slide)) mouth[i] = 1;
        const nd = g.nodes[i],
            head = nd.y - g.r;
        for (const s of slabs || []) {
            if (s.x > nd.x + g.r || s.x + s.w < nd.x - g.r) continue;
            const b = s.y + s.h;
            if (b <= head + 1 && head - b < roof[i]) roof[i] = Math.max(0, head - b);
        }
    }
    t = {
        mouth,
        roof
    };
    tunnelCache.set(g, t);
    return t;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















import {
    FMT,
    FMT_V,
    GEO,
    CAPS,
    MUSIC_IDS,
    LANGS,
    BUILTIN_NAMES,
    NAV_VARIANTS,
    PALETTE_KEYS,
    ZONE_TYPES,
    FILE_KEY_RE,
    SLUG_RE,
    SHA_RE,
    NAME_EN_RE,
    COLOUR_RE,
} from './format.js';
import {
    slabHash
} from './slabhash.js';
import * as fx from './fx-schema.js';

const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);


const badChar = (c) => c < 0x20 || (c >= 0x7f && c <= 0x9f) || (c >= 0x202a && c <= 0x202e) ||
    (c >= 0x2066 && c <= 0x2069) || c === 0x200b || c === 0x2028 || c === 0x2029 || c === 0xfeff;
const URL_RE = /(:\/\/|www\.|\.(com|net|org|io|gg|xyz|ru|cn|co|me|app|dev|link|ly|to|tk|ml|ga|cf|gq|info|biz|site|online|top|club|shop|store|live|tv)\b)/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TOOL_RE = /^[A-Za-z0-9_.-]{1,40}$/;
const BY_RE = /^[A-Za-z0-9_.-]+$/;
const LANG_SET = new Set(LANGS);
const MUSIC_SET = new Set(MUSIC_IDS);
const BUILTIN_SET = new Set(BUILTIN_NAMES);
const TOP_KEYS = ['fmt', 'v', 'slug', 'rev', 'name', 'blurb', 'meta', 'geo', 'music', 'world', 'slabs', 'spawns',
    'stims', 'zones', 'palette', 'navHash', 'files', 'render'
];
const MAX_DEPTH = 24;
const MAX_NODES = 60000;

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const cpLen = (s) => [...s].length;


function scan(root) {
    let nodes = 0;
    const stack = [
        [root, 0]
    ];
    while (stack.length) {
        const [v, d] = stack.pop();
        if (++nodes > MAX_NODES) return 'json.size';
        if (d > MAX_DEPTH) return 'json.depth';
        if (Array.isArray(v)) {
            for (const x of v)
                if (x && typeof x === 'object') stack.push([x, d + 1]);
        } else if (v && typeof v === 'object') {
            for (const k of Object.keys(v)) {
                if (BAD_KEYS.has(k)) return 'json.key';
                const x = v[k];
                if (x && typeof x === 'object') stack.push([x, d + 1]);
            }
        }
    }
    return null;
}


export function textError(s, max) {
    if (typeof s !== 'string') return 'type';
    const n = cpLen(s);
    if (n < 1 || n > max) return 'length';
    if (s !== s.normalize('NFC')) return 'nfc';
    if ([...s].some((ch) => badChar(ch.codePointAt(0))) || /[<>]/.test(s)) return 'chars';
    if (URL_RE.test(s)) return 'url';
    if (s !== s.trim() || /\s{2,}/.test(s)) return 'space';
    return null;
}


const kn = (k) => (k.length > 40 ? `${k.slice(0, 40)}...` : k);

function onlyKeys(o, allowed, path, errs) {
    for (const k of Object.keys(o))
        if (!allowed.includes(k)) errs.push(`${path}.${kn(k)}.unknown`);
}

function langTable(t, path, enMax, otherMax, errs, enExtra) {
    if (!isObj(t)) {
        errs.push(path);
        return;
    }
    if (typeof t.en !== 'string') errs.push(`${path}.en`);
    for (const [k, v] of Object.entries(t)) {
        if (!LANG_SET.has(k)) {
            errs.push(`${path}.${k}.unknown`);
            continue;
        }
        const e = textError(v, k === 'en' ? enMax : otherMax);
        if (e) errs.push(`${path}.${k}.${e}`);
    }
    if (typeof t.en === 'string' && enExtra) enExtra(t.en);
}

function rectIn(r, W, H) {
    return r.x >= 0 && r.y >= 0 && r.x + r.w <= W && r.y + r.h <= H;
}

function circleHits(cx, cy, rad, s) {
    const qx = Math.max(s.x, Math.min(cx, s.x + s.w));
    const qy = Math.max(s.y, Math.min(cy, s.y + s.h));
    return (cx - qx) ** 2 + (cy - qy) ** 2 < rad * rad;
}

function validDate(s) {
    if (typeof s !== 'string' || !DATE_RE.test(s)) return false;
    const t = Date.parse(`${s}T00:00:00Z`);
    return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === s;
}

function parseInput(input, errs) {
    let text = input;
    if (input instanceof ArrayBuffer) input = new Uint8Array(input);
    if (input instanceof Uint8Array) {
        if (input.length > CAPS.pkgBytes) {
            errs.push('pkg.size');
            return null;
        }

        try {
            text = new TextDecoder('utf-8', {
                fatal: true,
                ignoreBOM: true
            }).decode(input);
        } catch (e) {
            errs.push('pkg.utf8');
            return null;
        }
    } else if (typeof input === 'string') {

        if (input.length > CAPS.pkgBytes) {
            errs.push('pkg.size');
            return null;
        }
        if (typeof input.isWellFormed === 'function' && !input.isWellFormed()) {
            errs.push('pkg.utf8');
            return null;
        }
        if (new TextEncoder().encode(input).length > CAPS.pkgBytes) {
            errs.push('pkg.size');
            return null;
        }
    } else {
        errs.push('pkg.type');
        return null;
    }
    if (text.charCodeAt(0) === 0xfeff) {
        errs.push('pkg.bom');
        return null;
    }
    let o;
    try {
        o = JSON.parse(text);
    } catch (e) {
        errs.push('pkg.json');
        return null;
    }
    if (!isObj(o)) {
        errs.push('pkg.object');
        return null;
    }
    const bad = scan(o);
    if (bad) {
        errs.push(bad);
        return null;
    }
    return o;
}









export function validatePkg(input, opts = {}) {
    const errs = [];
    try {
        const mode = opts.mode === 'game' ? 'game' : 'strict';
        const FX = opts.fx || fx;
        const o = parseInput(input, errs);
        if (!o) return result(errs, null);


        if (o.fmt === FMT && Number.isInteger(o.v) && o.v > FMT_V) return result(['v.new'], null);
        for (const k of Object.keys(o))
            if (!TOP_KEYS.includes(k)) errs.push(`${kn(k)}.unknown`);
        for (const k of TOP_KEYS)
            if (o[k] === undefined) errs.push(`${k}.missing`);
        if (errs.length) return result(errs, null);

        if (o.fmt !== FMT) errs.push('fmt');
        if (!Number.isInteger(o.v) || o.v < 1 || o.v > FMT_V) errs.push('v');
        if (typeof o.slug !== 'string' || !SLUG_RE.test(o.slug)) errs.push('slug');
        if (!isInt(o.rev, 1, CAPS.rev)) errs.push('rev');

        langTable(o.name, 'name', CAPS.nameEn, CAPS.nameOther, errs, (en) => {
            if (!NAME_EN_RE.test(en)) errs.push('name.en.style');
            if (BUILTIN_SET.has(en.toUpperCase())) errs.push('name.en.builtin');
        });
        langTable(o.blurb, 'blurb', CAPS.blurbEn, CAPS.blurbOther, errs);


        if (!isObj(o.meta)) errs.push('meta');
        else {
            const m = o.meta;
            onlyKeys(m, ['theme', 'layout', 'made', 'by', 'gates'], 'meta', errs);
            for (const [k, max] of [
                    ['theme', CAPS.theme],
                    ['layout', CAPS.layout]
                ]) {
                const e = textError(m[k], max);
                if (e) errs.push(`meta.${k}.${e}`);
            }
            if (!validDate(m.made)) errs.push('meta.made');
            if (typeof m.by !== 'string' || !m.by.length || m.by.length > CAPS.by || !BY_RE.test(m.by)) errs.push('meta.by');
            if (m.gates !== undefined) {
                const g = m.gates;
                if (!isObj(g)) errs.push('meta.gates');
                else {
                    onlyKeys(g, ['ok', 'diagnose', 'mapexam', 'tool', 'perf'], 'meta.gates', errs);
                    if (typeof g.ok !== 'boolean') errs.push('meta.gates.ok');
                    if (g.diagnose !== undefined && !isInt(g.diagnose, 0, 1000)) errs.push('meta.gates.diagnose');
                    if (g.mapexam !== undefined && (typeof g.mapexam !== 'string' || !TOOL_RE.test(g.mapexam))) errs.push('meta.gates.mapexam');
                    if (g.tool !== undefined && (typeof g.tool !== 'string' || !TOOL_RE.test(g.tool))) errs.push('meta.gates.tool');
                    if (g.perf !== undefined && !(Array.isArray(g.perf) && g.perf.length === 3 && g.perf.every((x) => Number.isFinite(x) && x >= 0 && x <= 1000))) errs.push('meta.gates.perf');
                }
            }
            if (opts.requireGates && !(isObj(m.gates) && m.gates.ok === true)) errs.push('meta.gates.required');
        }

        if (!Number.isInteger(o.geo) || o.geo < 1) errs.push('geo');
        else if (o.geo > GEO) errs.push('geo.new');
        if (typeof o.music !== 'string' || !MUSIC_SET.has(o.music)) errs.push('music');


        let W = 0,
            H = 0;
        if (!isObj(o.world)) errs.push('world');
        else {
            onlyKeys(o.world, ['w', 'h'], 'world', errs);
            if (!isInt(o.world.w, CAPS.worldW[0], CAPS.worldW[1])) errs.push('world.w');
            if (!isInt(o.world.h, CAPS.worldH[0], CAPS.worldH[1])) errs.push('world.h');
            W = o.world.w;
            H = o.world.h;
        }
        const geomOk = isInt(W, CAPS.worldW[0], CAPS.worldW[1]) && isInt(H, CAPS.worldH[0], CAPS.worldH[1]);

        const slabsOk = Array.isArray(o.slabs) && o.slabs.length >= CAPS.slabs[0] && o.slabs.length <= CAPS.slabs[1];
        if (!slabsOk) errs.push('slabs');
        else {
            o.slabs.forEach((s, i) => {
                const p = `slabs[${i}]`;
                if (!isObj(s)) {
                    errs.push(p);
                    return;
                }
                onlyKeys(s, ['x', 'y', 'w', 'h'], p, errs);
                for (const k of ['x', 'y'])
                    if (!isInt(s[k], 0, 65535)) errs.push(`${p}.${k}`);
                for (const k of ['w', 'h'])
                    if (!isInt(s[k], CAPS.slabMin, 65535)) errs.push(`${p}.${k}`);
                if (geomOk && [s.x, s.y, s.w, s.h].every(Number.isInteger) && !rectIn(s, W, H)) errs.push(`${p}.outside`);
            });
        }
        const slabsClean = slabsOk && o.slabs.every((s) => isObj(s) && ['x', 'y', 'w', 'h'].every((k) => Number.isInteger(s[k])));

        if (!Array.isArray(o.spawns) || o.spawns.length !== CAPS.spawns) errs.push('spawns');
        else {
            o.spawns.forEach((sp, i) => {
                const p = `spawns[${i}]`;
                if (!isObj(sp)) {
                    errs.push(p);
                    return;
                }
                onlyKeys(sp, ['x', 'y'], p, errs);
                if (!isInt(sp.x, 0, W) || !isInt(sp.y, 0, H)) {
                    errs.push(`${p}.outside`);
                    return;
                }
                if (slabsClean && o.slabs.some((s) => circleHits(sp.x, sp.y, CAPS.spawnR, s))) errs.push(`${p}.inslab`);
            });
        }

        if (!Array.isArray(o.stims) || o.stims.length > CAPS.stims) errs.push('stims');
        else {
            o.stims.forEach((st, i) => {
                const p = `stims[${i}]`;
                if (!isObj(st)) {
                    errs.push(p);
                    return;
                }
                onlyKeys(st, ['x', 'y'], p, errs);
                if (!isInt(st.x, 0, W) || !isInt(st.y, 0, H)) errs.push(`${p}.outside`);
            });
        }

        if (!Array.isArray(o.zones) || o.zones.length > CAPS.zones) errs.push('zones');
        else {
            o.zones.forEach((z, i) => {
                const p = `zones[${i}]`;
                if (!isObj(z)) {
                    errs.push(p);
                    return;
                }
                onlyKeys(z, ['type', 'x', 'y', 'w', 'h', 'draw'], p, errs);
                if (!ZONE_TYPES.includes(z.type)) errs.push(`${p}.type`);
                for (const k of ['x', 'y'])
                    if (!isInt(z[k], 0, 65535)) errs.push(`${p}.${k}`);
                for (const k of ['w', 'h'])
                    if (!isInt(z[k], CAPS.zoneMin, 65535)) errs.push(`${p}.${k}`);
                if (z.draw !== undefined && typeof z.draw !== 'boolean') errs.push(`${p}.draw`);
                if (geomOk && [z.x, z.y, z.w, z.h].every(Number.isInteger) && !rectIn(z, W, H)) errs.push(`${p}.outside`);
            });
        }

        if (!isObj(o.palette)) errs.push('palette');
        else {
            onlyKeys(o.palette, PALETTE_KEYS, 'palette', errs);
            for (const k of PALETTE_KEYS) {
                if (typeof o.palette[k] !== 'string' || !COLOUR_RE.test(o.palette[k])) errs.push(`palette.${k}`);
            }
        }

        if (!isInt(o.navHash, 0, 0xffffffff)) errs.push('navHash');
        else if (slabsClean && o.navHash !== slabHash(o.slabs)) errs.push('navHash.slabs');


        const files = o.files;
        if (!isObj(files)) errs.push('files');
        else {
            const keys = Object.keys(files);
            if (keys.length > CAPS.files) errs.push('files.count');
            let px = 0,
                bytes = 0;
            for (const k of keys) {
                const f = files[k];
                const p = `files.${kn(k)}`;
                if (!FILE_KEY_RE.test(k)) {
                    errs.push(`${p}.key`);
                    continue;
                }
                if (!isObj(f)) {
                    errs.push(p);
                    continue;
                }
                if (typeof f.sha !== 'string' || !SHA_RE.test(f.sha)) errs.push(`${p}.sha`);
                if (k === 'nav' || f.type === 'nav') {
                    if (k !== 'nav' || f.type !== 'nav') {
                        errs.push(`${p}.type`);
                        continue;
                    }
                    onlyKeys(f, ['sha', 'bytes', 'type'], p, errs);
                    if (!isInt(f.bytes, 1, CAPS.navGzBytes)) errs.push(`${p}.bytes`);
                    continue;
                }
                onlyKeys(f, ['sha', 'bytes', 'type', 'w', 'h'], p, errs);
                if (f.type !== 'webp' && f.type !== 'png') {
                    errs.push(`${p}.type`);
                    continue;
                }
                if (!isInt(f.bytes, 1, CAPS.imgBytes)) errs.push(`${p}.bytes`);
                if (!isInt(f.w, 1, CAPS.imgSide) || !isInt(f.h, 1, CAPS.imgSide)) {
                    errs.push(`${p}.size`);
                    continue;
                }
                if (f.w * f.h > CAPS.imgPx) errs.push(`${p}.px`);
                px += f.w * f.h;
                bytes += Number.isInteger(f.bytes) ? f.bytes : 0;
                if (k === 'shot' && (f.type !== 'webp' || f.w !== CAPS.shotW || f.h !== CAPS.shotH || !(f.bytes <= CAPS.shotBytes))) errs.push(`${p}.shot`);
            }
            if (px > CAPS.imgPxTotal) errs.push('files.px');
            if (bytes > CAPS.imgBytesTotal) errs.push('files.bytes');
            if (!isObj(files.nav)) errs.push('files.nav.missing');
            if (!isObj(files.shot)) errs.push('files.shot.missing');
        }


        if (!isObj(o.render)) errs.push('render');
        else if (mode === 'strict') {
            const lib = o.render.lib;
            if (Number.isInteger(lib) && lib > FX.LIB) errs.push('render.lib.new');
            else if (isObj(files)) {
                const game = geomOk && slabsClean ? {
                    world: {
                        w: W,
                        h: H
                    },
                    slabs: o.slabs
                } : null;
                const re = FX.checkRender(o.render, files, game);
                for (const e of re) errs.push(e.startsWith('render') ? e : `render: ${e}`);
                if (!re.length) {
                    const used = FX.renderRefs(o.render);
                    for (const k of Object.keys(files))
                        if (k !== 'nav' && k !== 'shot' && !used.has(k)) errs.push(`files.${k}.unused`);
                }
            }
        }

        if (errs.length) return result(errs, null);
        return result(errs, mode === 'game' ? { ...o,
            render: null
        } : o);
    } catch (e) {
        errs.push('error');
        return result(errs, null);
    }
}

function result(errs, pkg) {
    const newer = errs.length > 0 && errs.every((e) => e.endsWith('.new'));
    return {
        ok: errs.length === 0,
        errs: errs.slice(0, 64),
        pkg: errs.length ? null : pkg,
        newer
    };
}


export function isTooNew(res) {
    return !!(res && res.newer);
}









export function validateNav(nav, pkg, {
    programs
}) {
    const errs = [];
    try {
        if (!isObj(nav)) return ['nav'];
        if (scan(nav)) return ['nav.json'];
        onlyKeys(nav, ['map', 'programs', 'slabHash', 'variants'], 'nav', errs);
        if (nav.map !== undefined && (typeof nav.map !== 'string' || nav.map.length > 64)) errs.push('nav.map');
        if (!isInt(nav.programs, 1, programs)) errs.push('nav.programs');
        if (nav.slabHash !== pkg.navHash) errs.push('nav.slabHash');
        if (!isObj(nav.variants)) return [...errs, 'nav.variants'];
        const vk = Object.keys(nav.variants);
        if (vk.length !== NAV_VARIANTS.length || !NAV_VARIANTS.every((k) => vk.includes(k))) errs.push('nav.variants.set');
        if (errs.length) return errs;
        const W = pkg.world.w,
            H = pkg.world.h;
        for (const k of NAV_VARIANTS) {
            const v = nav.variants[k];
            const p = `nav.${k}`;
            if (!isObj(v)) {
                errs.push(p);
                continue;
            }
            onlyKeys(v, ['r', 'lowgrav', 'segs', 'nodes', 'edges'], p, errs);
            if (v.r !== Number(k.slice(1, 3)) || v.lowgrav !== k.endsWith('g')) errs.push(`${p}.kind`);
            const {
                segs,
                nodes,
                edges
            } = v;
            if (!Array.isArray(segs) || !segs.length || segs.length > CAPS.navSegs) {
                errs.push(`${p}.segs`);
                continue;
            }
            if (!Array.isArray(nodes) || !nodes.length || nodes.length > CAPS.navNodes) {
                errs.push(`${p}.nodes`);
                continue;
            }
            if (!Array.isArray(edges) || !edges.length || edges.length > CAPS.navEdges) {
                errs.push(`${p}.edges`);
                continue;
            }
            const num = (x, lo, hi) => Number.isFinite(x) && x >= lo && x <= hi;
            for (let i = 0; i < segs.length; i++) {
                const s = segs[i];
                if (!Array.isArray(s) || s.length !== 3 || !num(s[0], 0, W) || !num(s[1], s[0], W) || !num(s[2], 0, H)) {
                    errs.push(`${p}.segs[${i}]`);
                    break;
                }
            }
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                if (!Array.isArray(n) || n.length !== 3 || !num(n[0], 0, W) || !num(n[1], 0, H) || !isInt(n[2], 0, segs.length - 1)) {
                    errs.push(`${p}.nodes[${i}]`);
                    break;
                }
            }
            const nn = nodes.length - 1;
            for (let i = 0; i < edges.length; i++) {
                const e = edges[i];
                if (!Array.isArray(e) || e.length < 5 || e.length > 6 || !isInt(e[0], 0, nn) || !isInt(e[1], 0, nn) ||
                    !isInt(e[2], 0, nav.programs - 1) || !isInt(e[3], 1, CAPS.navFrames) || !num(e[4], 0, W) ||
                    (e.length === 6 && !isInt(e[5], 0, 255))) {
                    errs.push(`${p}.edges[${i}]`);
                    break;
                }
            }
        }
    } catch (e) {
        errs.push('nav.error');
    }
    return errs;
}







export async function readNav(gzBytes, pkg, {
    gunzip,
    programs
}) {
    try {
        if (!(gzBytes instanceof Uint8Array) || gzBytes.length !== pkg.files.nav.bytes) return {
            ok: false,
            errs: ['nav.bytes'],
            nav: null
        };
        let raw;
        try {
            raw = await gunzip(gzBytes, CAPS.navRawBytes);
        } catch (e) {
            return {
                ok: false,
                errs: ['nav.gzip'],
                nav: null
            };
        }
        if (!(raw instanceof Uint8Array) || raw.length > CAPS.navRawBytes) return {
            ok: false,
            errs: ['nav.gzip'],
            nav: null
        };
        let nav;
        try {
            nav = JSON.parse(new TextDecoder('utf-8', {
                fatal: true
            }).decode(raw));
        } catch (e) {
            return {
                ok: false,
                errs: ['nav.json'],
                nav: null
            };
        }
        const errs = validateNav(nav, pkg, {
            programs
        });
        return {
            ok: !errs.length,
            errs,
            nav: errs.length ? null : nav
        };
    } catch (e) {
        return {
            ok: false,
            errs: ['nav.error'],
            nav: null
        };
    }
}



const u16le = (b, o) => b[o] | (b[o + 1] << 8);
const u24le = (b, o) => b[o] | (b[o + 1] << 8) | (b[o + 2] << 16);
const u32le = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
const u32be = (b, o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
const tag = (b, o) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);



function webpSize(b) {
    if (b.length < 20 || tag(b, 0) !== 'RIFF' || tag(b, 8) !== 'WEBP') return 'webp.magic';
    if (u32le(b, 4) + 8 !== b.length) return 'webp.riff';
    let o = 12,
        canvas = null,
        stream = null,
        streams = 0,
        alph = 0;
    while (o < b.length) {
        if (o + 8 > b.length) return 'webp.chunk';
        const cc = tag(b, o),
            size = u32le(b, o + 4),
            d = o + 8;
        const next = d + size + (size & 1);
        if (next > b.length) return 'webp.chunk';
        if (o === 12 && cc !== 'VP8X' && cc !== 'VP8 ' && cc !== 'VP8L') return 'webp.first';
        if (cc === 'VP8X') {
            if (o !== 12 || size < 10) return 'webp.vp8x';
            if (b[d] & (0x20 | 0x08 | 0x04 | 0x02)) return 'webp.flags';
            canvas = {
                w: 1 + u24le(b, d + 4),
                h: 1 + u24le(b, d + 7)
            };
        } else if (cc === 'ALPH') {
            if (!canvas || streams || alph) return 'webp.alph';
            alph++;
        } else if (cc === 'VP8 ') {
            if (size < 10 || b[d + 3] !== 0x9d || b[d + 4] !== 0x01 || b[d + 5] !== 0x2a) return 'webp.vp8';
            stream = {
                w: u16le(b, d + 6) & 0x3fff,
                h: u16le(b, d + 8) & 0x3fff
            };
            streams++;
        } else if (cc === 'VP8L') {
            if (size < 5 || b[d] !== 0x2f || alph) return 'webp.vp8l';
            const bits = u32le(b, d + 1);
            stream = {
                w: (bits & 0x3fff) + 1,
                h: ((bits >>> 14) & 0x3fff) + 1
            };
            streams++;
        } else return 'webp.chunk';
        o = next;
    }
    if (streams !== 1) return 'webp.stream';
    if (canvas && (canvas.w !== stream.w || canvas.h !== stream.h)) return 'webp.dims';
    return canvas || stream;
}

const PNG_SIG = [137, 80, 78, 71, 13, 10, 26, 10];


function pngSize(b) {
    if (b.length < 45 || PNG_SIG.some((x, i) => b[i] !== x)) return 'png.magic';
    let o = 8,
        dims = null,
        idat = 0,
        end = false;
    while (o < b.length) {
        if (end) return 'png.trailing';
        if (o + 12 > b.length) return 'png.chunk';
        const len = u32be(b, o),
            type = tag(b, o + 4),
            d = o + 8;
        if (len > b.length || d + len + 4 > b.length) return 'png.chunk';
        if (o === 8) {
            if (type !== 'IHDR' || len !== 13) return 'png.ihdr';
            if (b[d + 10] !== 0 || b[d + 11] !== 0 || b[d + 12] > 1) return 'png.ihdr';
            dims = {
                w: u32be(b, d),
                h: u32be(b, d + 4)
            };
        } else if (type === 'IDAT') idat++;
        else if (type === 'IEND') end = true;
        else if (type !== 'PLTE' && type !== 'tRNS') return 'png.chunk';
        o = d + len + 4;
    }
    if (!end || !idat) return 'png.chunk';
    return dims;
}







export function checkImage(bytes, decl) {
    try {
        if (!(bytes instanceof Uint8Array) || !decl || bytes.length !== decl.bytes) return ['img.bytes'];
        const size = decl.type === 'webp' ? webpSize(bytes) : decl.type === 'png' ? pngSize(bytes) : 'img.type';
        if (typeof size === 'string') return [size];
        if (size.w !== decl.w || size.h !== decl.h) return ['img.dims'];
        return [];
    } catch (e) {
        return ['img.error'];
    }
}
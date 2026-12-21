/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















































import {
    DM_ACTIVE_MAX,
    CAPS,
    ID_RE,
    SHA_RE,
    NAME_EN_RE,
    BUILTIN_NAMES
} from './format.js';
import * as sig from './sig.js';
import {
    validatePkg,
    isTooNew,
    checkImage,
    textError
} from './validate.js';
import {
    packageToDef
} from './pkgdef.js';
import * as registry from './registry.js';
import {
    openCache
} from './idb.js';
import {
    primeMapImage,
    dropMapImages,
    probeImage
} from '../../render/mapimg.js';
import {
    addStrings
} from '../../i18n.js';
import {
    svcBase
} from '../../svcnet.js';
import {
    noteServerClock,
    serverNow
} from '../dailyfeed.js';
import {
    loadStats
} from '../stats.js';



const MAN_EVERY_MS = 10 * 60_000;
const MAN_RETRY_MS = [45_000, 120_000, 300_000, 600_000];
const MAN_TIMEOUT_MS = 8000;
const MAN_MAX = 262144;
const CUT_JITTER_MS = 90_000;
const CUT_FAST_MS = 15 * 60_000;
const FRESH_WAIT_MS = 10 * 60_000;
const DL_SESSION_MAX = 8;
const MATCHES_FIRST = 2;
const GAP_MS = 250;
const FILE_TIMEOUT_MS = 15_000;
const RETRY_MS = [30_000, 120_000, 600_000];
const TRIES_MAX = 6;
const FAIL_SAY_MAX = 24;
const DECODE_TRIES = 3;
const KEEP_MS = 14 * 24 * 3600_000;
const CACHE_MAX_BYTES = 48 << 20;
const PROBE_V = 1;
const FX_SAY_MAX = 12;
const BACK_JITTER_MS = 3000;
const BACK_GAP_MS = 30_000;
const KID_RE = /^[a-z0-9][a-z0-9_-]{0,23}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const BUILTIN = new Set(BUILTIN_NAMES);



const DEFAULTS = () => ({
    cache: null,
    fetch: (...a) => fetch(...a),
    probe: probeImage,




    svc: () => svcBase(),
    ch: 'live',
    now: () => serverNow(),
    perf: () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()),
    random: Math.random,
    matches: () => {
        try {
            return loadStats().matches | 0;
        } catch (e) {
            return 0;
        }
    },
    noteClock: noteServerClock,
    prime: primeMapImage,
    dropImages: dropMapImages,
    render: () =>
        import ('./render.js'),
    fast: false,
    timers: true,

    online: () => {
        try {
            return typeof navigator === 'undefined' || navigator.onLine !== false;
        } catch (e) {
            return true;
        }
    },
});

const S = {
    on: false,
    boot: null,
    booted: false,
    cfg: DEFAULTS(),
    cache: null,
    man: null,
    etag: '',
    manP: null,
    manNext: 0,
    manFails: 0,
    manAt: -1e12,
    manState: 'none',
    pk: new Map(),
    cached: new Set(),
    busy: false,
    jobP: null,
    ctl: null,
    watch: null,
    game: null,
    dl: 0,
    jitter: 0,
    cutJitter: 0,
    manSaid: false,
    fxSaid: 0,
    failSaid: 0,
    wasOn: true,
    dropDue: false,
    ver: 0,
    view: null,
    listeners: new Set(),
    onEvent: null,
};







function P0(id) {
    let P = S.pk.get(id);
    if (!P) {
        P = {
            id,
            sha: '',
            sig: '',
            kid: '',
            at: 0,
            daily: false,
            opt: false,
            pkg: null,
            bytes: null,
            shot: null,
            nav: null,
            state: '',
            why: '',
            tries: 0,
            next: 0,
            policy: -1
        };
        S.pk.set(id, P);
    }
    return P;
}

function emit(name, props) {
    if (!S.onEvent) return;
    try {
        S.onEvent(name, props || {});
    } catch (e) {}
}

function changed() {
    S.ver++;
    S.dropDue = true;
    for (const fn of [...S.listeners]) {
        try {
            fn();
        } catch (e) {}
    }
}

const perf = () => S.cfg.perf();
const m0 = (m) => (m ? m.daily.length : 0);



const isStr = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);


export function safeName(n) {
    return typeof n === 'string' && (BUILTIN.has(n) || (NAME_EN_RE.test(n) && !textError(n, CAPS.nameEn))) ? n : '';
}

function cleanEntry(e) {
    if (!e || typeof e !== 'object') return null;
    if (!SHA_RE.test(e.sha) || e.id !== String(e.sha).slice(0, 16) || !ID_RE.test(e.id)) return null;
    if (!isStr(e.sig, 200) || !KID_RE.test(String(e.kid))) return null;
    return {
        id: e.id,
        sha: e.sha,
        sig: e.sig,
        kid: e.kid
    };
}

function cleanOpt(o, side) {
    if (!o || typeof o !== 'object') return null;
    if (o.k === 'b') return BUILTIN.has(o.name) ? {
        k: 'b',
        name: o.name
    } : null;
    if (o.k === 'p' && side === 'add') {
        const e = cleanEntry(o);
        return e ? {
            k: 'p',
            ...e,
            name: safeName(o.name)
        } : null;
    }
    if (o.k === 'd' && side === 'rem' && ID_RE.test(o.id)) return {
        k: 'd',
        id: o.id,
        name: safeName(o.name)
    };
    return null;
}

const idxList = (v, n) => (Array.isArray(v) ? v.filter((i) => Number.isInteger(i) && i >= 0 && i < n) : []);



export function cleanManifest(j) {
    if (!j || typeof j !== 'object' || j.fmt !== 'ccdm' || j.v !== 1) return null;
    const daily = [];
    const seen = new Set();
    for (const e of Array.isArray(j.daily) ? j.daily.slice(0, 64) : []) {
        const c = cleanEntry(e);
        if (!c || seen.has(c.id)) continue;
        seen.add(c.id);
        daily.push({ ...c,
            at: isNum(e.at) ? e.at : 0,
            name: safeName(e.name)
        });
    }
    let ballot = null;
    const b = j.ballot;
    if (b && typeof b === 'object' && DATE_RE.test(b.id) && isNum(b.closes)) {
        const add = (Array.isArray(b.add) ? b.add.slice(0, 3) : []).map((o) => cleanOpt(o, 'add'));
        const rem = (Array.isArray(b.rem) ? b.rem.slice(0, 3) : []).map((o) => cleanOpt(o, 'rem'));

        const offA = [...new Set([...idxList(b.offA, add.length), ...add.map((o, i) => (o ? -1 : i)).filter((i) => i >= 0)])];
        const offR = [...new Set([...idxList(b.offR, rem.length), ...rem.map((o, i) => (o ? -1 : i)).filter((i) => i >= 0)])];
        ballot = {
            id: b.id,
            opens: isNum(b.opens) ? b.opens : 0,
            closes: b.closes,
            add: add.map((o) => o || {
                k: 'x'
            }),
            rem: rem.map((o) => o || {
                k: 'x'
            }),
            offA,
            offR,
            voidA: !!b.voidA || add.length - offA.length < 2,
            voidR: !!b.voidR || (rem.length > 0 && rem.length - offR.length < 2),
        };
    }
    const label = (l) => (l && typeof l === 'object' ?
        {
            k: l.k === 'b' || l.k === 'p' || l.k === 'd' ? l.k : 'x',
            id: ID_RE.test(l.id) ? l.id : '',
            name: safeName(l.name),
            pct: Number.isInteger(l.pct) && l.pct >= 0 && l.pct <= 100 ? l.pct : null
        } :
        {
            k: 'x',
            id: '',
            name: '',
            pct: null
        });
    let last = null;
    if (j.last && typeof j.last === 'object' && DATE_RE.test(j.last.b)) {
        const add = (Array.isArray(j.last.add) ? j.last.add.slice(0, 3) : []).map(label);
        const rem = (Array.isArray(j.last.rem) ? j.last.rem.slice(0, 3) : []).map(label);
        last = {
            b: j.last.b,
            add,
            rem,
            win: Number.isInteger(j.last.win) && j.last.win >= 0 && j.last.win < add.length ? j.last.win : null,
            out: Number.isInteger(j.last.out) && j.last.out >= 0 && j.last.out < rem.length ? j.last.out : null,
        };
    }
    const hist = (Array.isArray(j.hist) ? j.hist.slice(0, 7) : [])
        .filter((h) => h && DATE_RE.test(h.b))
        .map((h) => ({
            b: h.b,
            win: safeName(h.win) || null,
            out: safeName(h.out) || null
        }));
    const pol = j.policy && typeof j.policy === 'object' && typeof j.policy.doc === 'string' ? {
        doc: j.policy.doc,
        sig: j.policy.sig,
        kid: j.policy.kid
    } : null;
    return {
        ver: Number.isInteger(j.ver) ? j.ver : 0,
        ch: j.ch === 'stage' ? 'stage' : 'live',
        now: isNum(j.now) ? j.now : 0,
        today: DATE_RE.test(j.today) ? j.today : '',
        cutoverAt: isNum(j.cutoverAt) ? j.cutoverAt : 0,
        paused: !!j.paused,
        policy: pol,
        daily,
        off: (Array.isArray(j.off) ? j.off : []).filter((n) => BUILTIN.has(n)),
        on: (Array.isArray(j.on) ? j.on : []).filter((n) => BUILTIN.has(n)).slice(0, 64),
        ballot,
        last,
        hist,
    };
}


function fetchManifest() {
    if (!S.manP) S.manP = loadManifest().finally(() => {
        S.manP = null;
    });
    return S.manP;
}

async function loadManifest() {
    S.manAt = perf();
    const t0 = perf();
    let ctl = null;
    try {
        ctl = typeof AbortController === 'function' ? new AbortController() : null;
    } catch (e) {
        ctl = null;
    }
    const timer = setTimeout(() => {
        try {
            if (ctl) ctl.abort();
        } catch (e) {}
    }, MAN_TIMEOUT_MS);
    try {
        const base = S.cfg.svc();
        if (!base) throw new Error('no svc');



        const r = await S.cfg.fetch(`${base}/dm/manifest.json${S.cfg.ch === 'stage' ? '?ch=stage' : ''}`, {
            cache: 'no-cache',
            signal: ctl ? ctl.signal : undefined
        });
        const xnow = Number(r.headers.get('x-now'));
        if (Number.isFinite(xnow) && xnow > 0) S.cfg.noteClock(xnow);
        const etag = r.headers.get('etag') || '';
        if (r.status === 304 && S.man) {

        } else if (!r.ok) {
            throw new Error(`http ${r.status}`);
        } else if (etag && etag === S.etag && S.man && S.manState === 'ok') {


            await readCapped(r, MAN_MAX);
        } else {
            const text = new TextDecoder().decode(await readCapped(r, MAN_MAX));
            const m = cleanManifest(JSON.parse(text));
            if (!m) throw new Error('shape');
            if (m.now) S.cfg.noteClock(m.now);
            S.etag = etag;
            await applyManifest(m);
            await S.cache.set('man', {
                m: JSON.parse(text),
                etag
            });
        }
        const was = S.manState;
        S.manState = 'ok';
        S.manFails = 0;
        S.manNext = perf() + MAN_EVERY_MS;

        if (!S.manSaid) {
            S.manSaid = true;
            emit('dm_man', {
                ok: 1,
                dur: Math.round(perf() - t0),
                n: m0(S.man)
            });
        }
        if (was !== 'ok') changed();
    } catch (e) {
        S.manFails++;
        S.manNext = perf() + MAN_RETRY_MS[Math.min(S.manFails, MAN_RETRY_MS.length) - 1];
        const st = S.man ? 'stale' : 'offline';
        if (S.manState !== st) {
            S.manState = st;
            changed();
        }
        if (S.manFails === 1) emit('dm_man', {
            ok: 0,
            why: String((e && e.message) || e).slice(0, 40)
        });
    } finally {
        clearTimeout(timer);
    }
}


async function applyManifest(m) {
    const pr = await sig.applyPolicy(m.policy);
    if (pr.ok && pr.changed) {
        await S.cache.set('pol', sig.policyDoc());
        emit('dm_policy', {
            seq: sig.policySeq()
        });
    }
    S.man = m;
    registry.setOn(m.on);
    const want = m.daily.slice(0, DM_ACTIVE_MAX);
    const wantIds = new Set(want.map((e) => e.id));
    for (const e of want) {
        const P = P0(e.id);

        if (P.sig !== e.sig || P.kid !== e.kid) {
            P.sig = e.sig;
            P.kid = e.kid;
            if (P.state === 'untrusted') P.state = '';
        }
        P.sha = e.sha;
        P.at = e.at;
        P.daily = true;
    }
    const opts = new Set();
    const b = m.ballot;
    if (b) {
        b.add.forEach((o) => {
            if (o.k !== 'p') return;
            const P = P0(o.id);
            if (!P.sha) {
                P.sha = o.sha;
            }
            if (!P.daily) {
                P.sig = o.sig;
                P.kid = o.kid;
            }
            opts.add(o.id);
        });
        b.rem.forEach((o) => {
            if (o.k !== 'd') return;
            const e = m.daily.find((x) => x.id === o.id);
            if (!e) return;
            const P = P0(o.id);
            P.sha = e.sha;
            P.sig = e.sig;
            P.kid = e.kid;
            opts.add(o.id);
        });
    }
    for (const P of S.pk.values()) {
        if (!wantIds.has(P.id)) P.daily = false;
        P.opt = opts.has(P.id);
    }

    if (pr.ok && pr.changed) await recheckHeld();

    for (const P of S.pk.values())
        if (P.state === 'untrusted' && P.policy !== sig.policySeq()) P.state = '';
    changed();
    kick();
}

async function recheckHeld() {
    for (const id of registry.heldIds()) {
        const P = S.pk.get(id);
        if (!P || !P.bytes) continue;
        const v = await sig.verifyDetail(P.bytes, P.sig, P.kid);
        if (v.ok) continue;
        P.state = v.why === 'kid' ? 'untrusted' : 'bad';
        P.why = `sig.${v.why}`;
        P.policy = sig.policySeq();
        emit('dm_bad', {
            id,
            why: P.why
        });
    }
}



class Paused extends Error {}
class Failed extends Error {}

function canWork() {
    const g = S.game;
    return !!(S.on && g && g.state === 'menu' && !g.tutorial);
}


export function idleInHub(g) {
    try {
        if (!g || g.state !== 'menu' || g.tutorial) return false;
        const net = g.net,
            menu = net && net.menu;
        if (!menu || menu.screen !== 'main' || menu.pending) return false;
        if (net.playing || net.code || net.roomState || (net.ws && net.ws.searching)) return false;
        return true;
    } catch (e) {
        return false;
    }
}

async function readCapped(r, max) {
    const len = Number(r.headers.get('content-length'));
    if (Number.isFinite(len) && len > max) throw new Failed('size');
    if (r.body && typeof r.body.getReader === 'function') {
        const rd = r.body.getReader();
        const parts = [];
        let n = 0;
        for (;;) {
            const {
                done,
                value
            } = await rd.read();
            if (done) break;
            n += value.length;
            if (n > max) {
                try {
                    rd.cancel();
                } catch (e) {}
                throw new Failed('size');
            }
            parts.push(value);
        }
        const out = new Uint8Array(n);
        let o = 0;
        for (const p of parts) {
            out.set(p, o);
            o += p.length;
        }
        return out;
    }
    const out = new Uint8Array(await r.arrayBuffer());
    if (out.length > max) throw new Failed('size');
    return out;
}


function bases() {
    const own = S.cfg.svc();
    return [...sig.mirrors(), ...(own ? [`${own}/dm/b`] : [])];
}


async function fetchFile(sha, bytes, max = bytes) {
    let why = 'net';
    for (const base of bases()) {
        if (!canWork()) throw new Paused();
        let ctl = null;
        try {
            ctl = typeof AbortController === 'function' ? new AbortController() : null;
        } catch (e) {
            ctl = null;
        }
        S.ctl = ctl;
        const timer = setTimeout(() => {
            try {
                if (ctl) ctl.abort();
            } catch (e) {}
        }, FILE_TIMEOUT_MS + (bytes || max) / 40);
        try {
            const r = await S.cfg.fetch(`${base}/${sha}`, {
                signal: ctl ? ctl.signal : undefined
            });
            if (!r.ok) {
                why = `http${r.status}`;
                continue;
            }
            const len = Number(r.headers.get('content-length'));
            if (bytes && Number.isFinite(len) && len > 0 && len !== bytes) {
                why = 'size';
                try {
                    r.body && r.body.cancel && r.body.cancel();
                } catch (e) {}
                continue;
            }
            const b = await readCapped(r, max);
            if (bytes && b.length !== bytes) {
                why = 'size';
                continue;
            }
            if ((await sig.sha256Hex(b)) !== sha) {
                why = 'sha';
                continue;
            }
            return b;
        } catch (e) {
            if (!canWork()) throw new Paused();
            why = e instanceof Failed ? e.message : 'net';
        } finally {
            clearTimeout(timer);
            S.ctl = null;
        }
    }
    throw new Failed(why);
}


async function cachedFile(sha, bytes) {
    const b = await S.cache.blob(sha);
    if (!b) return null;
    if ((bytes && b.length !== bytes) || (await sig.sha256Hex(b)) !== sha) {
        await S.cache.delBlob(sha);
        return null;
    }
    return b;
}

const isImg = (f) => f && (f.type === 'webp' || f.type === 'png');
const blobOf = (b, f) => new Blob([b], {
    type: `image/${f.type}`
});


async function checkPkgJson(P, bytes) {
    const v = await sig.verifyDetail(bytes, P.sig, P.kid);
    if (!v.ok) return {
        ok: false,
        state: v.why === 'kid' ? 'untrusted' : 'bad',
        why: `sig.${v.why}`
    };
    if (v.id !== P.id) return {
        ok: false,
        state: 'bad',
        why: 'id'
    };
    const res = validatePkg(bytes, {
        mode: 'strict'
    });
    if (isTooNew(res)) return {
        ok: false,
        state: 'newer',
        why: res.errs[0] || 'new'
    };
    if (!res.ok) return {
        ok: false,
        state: 'bad',
        why: `pkg.${res.errs[0] || '?'}`
    };
    return {
        ok: true,
        pkg: res.pkg
    };
}

function refuse(P, r) {
    P.state = r.state;
    P.why = r.why;
    P.policy = sig.policySeq();
    if (r.state === 'newer') emit('dm_new', {
        id: P.id
    });
    else emit('dm_bad', {
        id: P.id,
        why: r.why
    });
    changed();
}

async function pkgBytes(P, net) {
    let b = await cachedFile(P.sha, 0);
    if (b && b.length > CAPS.pkgBytes) b = null;
    if (b) return b;
    if (!net) return null;
    b = await fetchFile(P.sha, 0, CAPS.pkgBytes);
    await S.cache.putBlob(P.sha, b);
    return b;
}







async function imageError(P, b, f, probed) {
    const errs = checkImage(b, f);
    if (errs.length) return `img.${errs[0]}`;
    if (probed) return '';
    const d = await S.cfg.probe(blobOf(b, f));
    if (!d || !(d.w > 0) || !(d.h > 0)) {
        if (P.tries + 1 >= DECODE_TRIES) return 'img.decode';
        throw new Failed('decode');
    }
    if (d.w !== f.w || d.h !== f.h) return 'img.decoded';
    return '';
}




async function obtain(P, net) {
    const t0 = perf();
    const bytes = await pkgBytes(P, net);
    if (!bytes) return false;
    const c = await checkPkgJson(P, bytes);
    if (!c.ok) {
        refuse(P, c);
        return false;
    }
    const pkg = c.pkg;
    P.pkg = pkg;
    P.bytes = bytes;
    const rec = await S.cache.get(`pk:${P.id}`);
    const probed = !!(rec && rec.probe === PROBE_V);
    const blobs = {};
    let got = 0,
        files = 0;

    const keys = Object.keys(pkg.files).sort((a, b) => (a === 'shot' ? -1 : b === 'shot' ? 1 : a === 'nav' ? 1 : b === 'nav' ? -1 : 0));
    for (const key of keys) {
        const f = pkg.files[key];
        let b = await cachedFile(f.sha, f.bytes);
        const fetched = !b;
        if (!b) {
            if (!net) return false;
            b = await fetchFile(f.sha, f.bytes);
            got += b.length;
            files++;


            if (!(await S.cache.putBlob(f.sha, b)) && key === 'nav') P.nav = b;
        }
        if (isImg(f)) {

            const e = await imageError(P, b, f, probed && !fetched);
            if (e) {
                refuse(P, {
                    state: 'bad',
                    why: `${key}.${e}`
                });
                return false;
            }
            blobs[key] = blobOf(b, f);
        }
    }
    await S.cache.set(`pk:${P.id}`, {
        id: P.id,
        sha: P.sha,
        sig: P.sig,
        kid: P.kid,
        probe: PROBE_V,
        used: Date.now(),
        shas: [P.sha, ...Object.values(pkg.files).map((f) => f.sha)],
        bytes: bytes.length + Object.values(pkg.files).reduce((s, f) => s + f.bytes, 0),
    });
    S.cached.add(P.id);
    if (blobs.shot) P.shot = blobs.shot;
    if (files) {
        S.dl++;
        emit('dm_get', {
            id: P.id,
            kb: Math.round(got / 1024),
            files,
            dur: Math.round(perf() - t0)
        });
    }
    await hold(P, pkg, blobs);
    return true;
}

async function hold(P, pkg, blobs) {
    const R = await renderMod();
    for (const [key, blob] of Object.entries(blobs)) S.cfg.prime(`dm/${P.id}/${key}`, blob);
    names(pkg);
    const def = R.attachRender(packageToDef(pkg, P.id), pkg);
    registry.hold(P.id, def, {
        pkg
    });
    P.state = 'held';
    P.why = '';
    changed();
}

let renderP = null;

function renderMod() {
    if (!renderP) {
        renderP = S.cfg.render().then((R) => {
            if (R && typeof R.setFxFailHandler === 'function') R.setFxFailHandler(fxFail);
            return R;
        }).catch((e) => {
            renderP = null;
            throw e;
        });
    }
    return renderP;
}






function fxFail(id, fx, msg, info) {
    if (S.fxSaid >= FX_SAY_MAX) return;
    S.fxSaid++;
    const I = info || {};
    emit('dm_fx_fail', {
        id,
        fx,
        i: I.i,
        at: I.at,
        tier: I.tier,
        msg
    });
}


function names(pkg) {
    try {
        const tables = {
            [pkg.name.en]: pkg.name
        };
        if (pkg.blurb && pkg.blurb.en) tables[pkg.blurb.en] = pkg.blurb;
        addStrings(tables);
    } catch (e) {}
}


async function preview(P) {
    const bytes = await pkgBytes(P, true);
    const c = await checkPkgJson(P, bytes);
    if (!c.ok) {
        refuse(P, c);
        return;
    }
    const f = c.pkg.files.shot;
    let b = await cachedFile(f.sha, f.bytes);
    const fresh = !b;
    if (!b) {
        b = await fetchFile(f.sha, f.bytes);
        await S.cache.putBlob(f.sha, b);
    }
    const e = await imageError(P, b, f, false);
    if (e) {
        refuse(P, {
            state: 'bad',
            why: `shot.${e}`
        });
        return;
    }
    P.pkg = c.pkg;
    P.bytes = bytes;
    P.shot = blobOf(b, f);
    await S.cache.set(`pv:${P.id}`, {
        id: P.id,
        shas: [P.sha, f.sha],
        used: Date.now()
    });
    names(c.pkg);
    if (fresh) emit('dm_shot', {
        id: P.id,
        kb: Math.round(b.length / 1024)
    });
    changed();
}


function mayDownload() {
    if (S.cfg.fast) return true;
    return S.dl < DL_SESSION_MAX && S.cfg.matches() >= MATCHES_FIRST;
}

const live = (P) => !P.state || P.state === '';


function nextJob() {
    if (!S.man) return null;
    const now = perf();
    const ready = (P) => live(P) && P.next <= now;

    for (const e of S.man.daily.slice(0, DM_ACTIVE_MAX)) {
        const P = S.pk.get(e.id);
        if (P && ready(P) && S.cached.has(P.id) && !registry.has(P.id)) return () => run(P, () => obtain(P, false).then((ok) => {
            if (!ok && live(P)) S.cached.delete(P.id);
        }));
    }

    if (!S.cfg.online()) return null;

    for (const P of S.pk.values()) {
        if (P.opt && ready(P) && !P.shot && !registry.has(P.id)) return () => run(P, () => preview(P));
    }

    if (!mayDownload()) return null;
    const t = S.cfg.now();
    for (const e of S.man.daily.slice(0, DM_ACTIVE_MAX)) {
        const P = S.pk.get(e.id);
        if (!P || !ready(P) || registry.has(P.id)) continue;

        if (!S.cfg.fast && P.at && t - P.at < FRESH_WAIT_MS && t < P.at + S.jitter) continue;
        return () => run(P, () => obtain(P, true));
    }
    return null;
}


async function run(P, fn) {
    try {
        await fn();
    } catch (e) {
        if (e instanceof Paused) return;
        P.tries++;

        P.next = P.tries >= TRIES_MAX ? Infinity : perf() + RETRY_MS[Math.min(P.tries, RETRY_MS.length) - 1];
        const why = e instanceof Failed ? e.message : `error.${String((e && e.message) || e).slice(0, 40)}`;
        P.why = why;
        if (P.tries <= 3 && S.failSaid < FAIL_SAY_MAX) {
            S.failSaid++;
            emit('dm_fail', {
                id: P.id,
                why,
                n: P.tries
            });
        }
    }
}


function runNext() {
    if (S.busy) return S.jobP;
    if (!S.booted || !canWork()) return null;
    const job = nextJob();
    if (!job) return null;
    S.busy = true;
    startWatch();
    S.jobP = (async () => {
        try {
            await job();
        } finally {
            S.busy = false;
            S.jobP = null;
            stopWatch();
        }
    })();
    return S.jobP;
}


function step() {
    if (S.busy) return;
    const p = runNext();
    if (p && S.cfg.timers) p.then(() => {
        setTimeout(step, GAP_MS);
    });
}

function kick() {
    if (S.cfg.timers) setTimeout(() => {
        step();
    }, 0);
}


function startWatch() {
    if (!S.cfg.timers || S.watch) return;
    S.watch = setInterval(() => {
        if (!canWork() && S.ctl) {
            try {
                S.ctl.abort();
            } catch (e) {}
        }
    }, 250);
}

function stopWatch() {
    if (S.watch) {
        clearInterval(S.watch);
        S.watch = null;
    }
}



function doDrops() {
    S.dropDue = false;
    let n = 0;
    for (const id of registry.heldIds()) {
        const P = S.pk.get(id);
        if (P && P.daily && P.state === 'held') continue;
        registry.drop(id);
        S.cfg.dropImages(`dm/${id}/`);
        if (P) P.nav = null;
        if (P && P.state === 'held') P.state = '';
        emit('dm_drop', {
            id,
            why: (P && P.why) || 'out'
        });
        n++;
    }
    if (n) changed();
    S.dropDue = false;
}






async function evict() {
    if (S.manState !== 'ok') return;
    try {
        const keep = new Set();
        for (const P of S.pk.values()) {
            if (P.daily || P.opt || registry.has(P.id)) {
                keep.add(P.sha);
                if (P.pkg)
                    for (const f of Object.values(P.pkg.files)) keep.add(f.sha);
            }
        }
        const recs = [];
        for (const k of [...await S.cache.keys('pk:'), ...await S.cache.keys('pv:')]) {
            const r = await S.cache.get(k);
            if (r && Array.isArray(r.shas)) recs.push({
                k,
                r,
                id: k.slice(3)
            });
        }
        const inUse = (x) => x.k.startsWith('pk:') ? (S.pk.get(x.id) && (S.pk.get(x.id).daily || registry.has(x.id))) : (S.pk.get(x.id) && S.pk.get(x.id).opt);
        let total = recs.reduce((s, x) => s + (x.r.bytes || 0), 0);
        const now = Date.now();
        for (const x of recs.sort((a, b) => (a.r.used || 0) - (b.r.used || 0))) {
            if (inUse(x)) {
                for (const s of x.r.shas) keep.add(s);

                if (now - (x.r.used || 0) > 86400_000) {
                    x.r.used = now;
                    await S.cache.set(x.k, x.r);
                }
                continue;
            }
            if (now - (x.r.used || 0) > KEEP_MS || total > CACHE_MAX_BYTES) {
                await S.cache.del(x.k);
                if (x.k.startsWith('pk:')) S.cached.delete(x.id);
                total -= x.r.bytes || 0;
            } else
                for (const s of x.r.shas) keep.add(s);
        }
        for (const sha of await S.cache.blobShas())
            if (!keep.has(sha)) await S.cache.delBlob(sha);
    } catch (e) {}
}








export function startDm(opts = {}) {
    if (S.on) return S.boot;
    S.cfg = { ...DEFAULTS(),
        ...opts
    };
    S.on = true;
    S.jitter = S.cfg.random() * FRESH_WAIT_MS;
    S.cutJitter = S.cfg.random() * CUT_JITTER_MS;
    S.boot = (async () => {
        try {
            S.cache = S.cfg.cache || await openCache();
            const pol = await S.cache.get('pol');
            if (pol) await sig.applyPolicy(pol);
            for (const k of await S.cache.keys('pk:')) S.cached.add(k.slice(3));
            const saved = await S.cache.get('man');
            const m = saved && cleanManifest(saved.m);
            if (m) {
                S.etag = '';
                S.manState = 'stale';
                await applyManifest(m);
            }
        } catch (e) {}
        S.booted = true;
        changed();
    })();
    return S.boot;
}


export function pollDm(game) {
    if (!S.on) return;
    S.game = game || S.game;
    if (!S.booted) return;
    if (S.dropDue && idleInHub(S.game)) doDrops();
    const now = perf();
    const on = S.cfg.online();
    if (on !== S.wasOn) {
        S.wasOn = on;
        if (on) backOnline(now);
    }
    if (!on) noNet();
    else if (!S.manP) {




        const cut = S.man && S.man.cutoverAt;
        const t = cut ? S.cfg.now() : 0;
        const due = now >= S.manNext || (cut && t >= cut + 2000 + S.cutJitter && t < cut + CUT_FAST_MS && now - S.manAt > 30_000);
        if (due) fetchManifest().then(() => evict());
    }
    if (!S.busy) step();
}


function noNet() {
    const st = S.man ? 'stale' : 'offline';
    if (S.manState !== st) {
        S.manState = st;
        changed();
    }
}







function backOnline(now) {
    const soon = now + S.cfg.random() * BACK_JITTER_MS;
    S.manFails = 0;
    const manAt = Math.max(soon, S.manAt + BACK_GAP_MS);
    if (S.manNext > manAt) S.manNext = manAt;
    for (const P of S.pk.values())
        if (live(P) && P.why === 'net' && P.tries < TRIES_MAX && P.next > soon) P.next = soon;
}


export function onDmChange(fn) {
    S.listeners.add(fn);
    return () => S.listeners.delete(fn);
}


export function onDmEvent(fn) {
    S.onEvent = typeof fn === 'function' ? fn : null;
}







export function dmPaused() {
    return !!(S.man && S.man.paused);
}





export function dmRefresh() {
    if (!S.on) return;
    const at = Math.max(S.manAt + 30_000, perf());
    if (at < S.manNext) S.manNext = at;
}


export function dmOff() {
    return S.man ? S.man.off.slice() : [];
}


export async function navGz(id) {
    try {
        const P = S.pk.get(id);
        const pkg = registry.pkgOf(id) || (P && P.pkg);
        const f = pkg && pkg.files && pkg.files.nav;
        if (!f || !S.cache) return null;
        return (await cachedFile(f.sha, f.bytes)) || (P && P.nav) || null;
    } catch (e) {
        return null;
    }
}


function optView(o, off) {
    if (o.k === 'b') return {
        k: 'b',
        name: o.name,
        off
    };
    if (o.k !== 'p' && o.k !== 'd') return {
        k: 'x',
        name: '',
        off: true
    };
    const P = S.pk.get(o.id);
    const pkg = (P && P.pkg) || registry.pkgOf(o.id);
    return {
        k: o.k,
        id: o.id,
        off,
        name: pkg ? pkg.name.en : o.name,
        names: pkg ? pkg.name : null,
        blurb: pkg && pkg.blurb ? pkg.blurb.en : '',
        blurbs: pkg && pkg.blurb ? pkg.blurb : null,
        shot: (P && P.shot) || null,
        ready: !!(P && P.shot),
        bad: !!(P && P.state && P.state !== 'held'),
    };
}


function signedNames(l) {
    if (!l || (l.k !== 'p' && l.k !== 'd') || !l.id) return l;
    const P = S.pk.get(l.id);
    const pkg = (P && P.pkg) || registry.pkgOf(l.id);
    return pkg ? { ...l,
        name: pkg.name.en,
        names: pkg.name
    } : l;
}






export function dmView() {
    if (S.view && S.view.v === S.ver) return S.view;
    const m = S.man;
    const b = m && m.ballot;
    S.view = {
        v: S.ver,
        on: S.on,
        ready: S.booted,
        net: S.manState,
        paused: !!(m && m.paused),
        today: m ? m.today : '',
        cutoverAt: m ? m.cutoverAt : 0,
        ballot: b ? {
            id: b.id,
            opens: b.opens,
            closes: b.closes,
            voidA: b.voidA,
            voidR: b.voidR,
            add: b.add.map((o, i) => optView(o, b.offA.includes(i))),
            rem: b.rem.map((o, i) => optView(o, b.offR.includes(i))),
        } : null,
        last: m && m.last ? { ...m.last,
            add: m.last.add.map(signedNames),
            rem: m.last.rem.map(signedNames)
        } : null,
        hist: m ? m.hist : [],
        daily: m ? m.daily.slice(0, DM_ACTIVE_MAX).map((e) => {
            const P = S.pk.get(e.id);
            return {
                id: e.id,
                at: e.at,
                name: (P && P.pkg && P.pkg.name.en) || e.name,
                names: (P && P.pkg && P.pkg.name) || null,
                held: registry.has(e.id),
                state: P ? P.state : '',
                shot: (P && P.shot) || null
            };
        }) : [],
        held: registry.heldIds().length,
        dl: S.dl,
    };
    return S.view;
}




export const _dmTest = {
    S,
    nextJob,

    async drain(max = 200) {
        if (S.jobP) await S.jobP;
        let n = 0;
        for (; n < max; n++) {
            const p = runNext();
            if (!p) break;
            await p;
        }
        return n;
    },
    fetchManifest,
    evict,
    doDrops,
    reset() {
        stopWatch();
        S.on = false;
        S.boot = null;
        S.booted = false;
        S.cfg = DEFAULTS();
        S.cache = null;
        S.man = null;
        S.etag = '';
        S.manP = null;
        S.manNext = 0;
        S.manFails = 0;
        S.manAt = -1e12;
        S.manState = 'none';
        S.manSaid = false;
        S.fxSaid = 0;
        S.failSaid = 0;
        S.wasOn = true;
        S.pk.clear();
        S.cached.clear();
        S.busy = false;
        S.jobP = null;
        S.ctl = null;
        S.game = null;
        S.dl = 0;
        S.dropDue = false;
        S.ver = 0;
        S.view = null;
        S.listeners.clear();
        S.onEvent = null;
        renderP = null;
    },
};
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



































































import {
    ADS_TARGET
} from './target.js';
import {
    chooseNetwork
} from './adapters/index.js';
import {
    track,
    isLocalHost
} from '../analytics.js';
import {
    pageInsets,
    deviceClass
} from '../game/device.js';

const START_MS = 10000;
const START_MS_REWARDED = 20000;
const CAPPED_RETRY_MS = 3000;
const PLAY_MS = 180000;
const NOFILL_REST_MS = 20000;
const TALLY_MS = 60000;

const ZERO_BAND = Object.freeze({
    top: 0,
    bottom: 0,
    side: 0,
    id: ''
});
const BAND = {
    top: 0,
    bottom: 0,
    side: 0,
    id: ''
};









const KEPT = {
    id: '',
    on: false,
    top: 0,
    bottom: 0,
    side: 0
};

let G = null;
let policy = null;
let adapter = null;
let settings = null;
let live = false;
let busy = null;
let lastResult = '';
const restUntil = Object.create(null);
const after = [];

let rect = null;

function nowMs() {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function log(msg) {
    try {
        console.info(`[ads] ${msg}`);
    } catch (e) {}
}



const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v);


function copy(v) {
    if (Array.isArray(v)) return v.map(copy);
    if (!plain(v)) return v;
    const o = {};
    for (const k of Object.keys(v)) o[k] = copy(v[k]);
    return o;
}


function merge(base, over) {
    if (!plain(over)) return over === undefined ? base : copy(over);
    const o = plain(base) ? base : {};
    for (const k of Object.keys(over)) o[k] = merge(o[k], over[k]);
    return o;
}

function freeze(v) {
    if (v && typeof v === 'object' && !Object.isFrozen(v)) {
        Object.freeze(v);
        for (const k of Object.keys(v)) freeze(v[k]);
    }
    return v;
}







function settle(pol, ad) {
    let s = copy((pol && pol.defaults) || {});
    if (ad && plain(ad.settings)) s = merge(s, ad.settings);
    if (pol && plain(pol.test)) s = merge(s, pol.test);
    return freeze(s);
}


export function adSettings() {
    return adsOn() ? settings : null;
}






export function initAds(game, pol) {
    G = game;
    policy = pol || null;
    game.adBand = ZERO_BAND;
    let param = '',
        local = false;
    try {
        param = new URLSearchParams(location.search).get('ads') || '';
        local = isLocalHost(location.hostname, location.protocol);
    } catch (e) {}
    const pick = chooseNetwork({
        target: ADS_TARGET,
        param,
        local
    });
    if (!pick) return Promise.resolve(false);
    try {
        adapter = pick.create({
            game,
            log,
            note: noteBanner,
            seen: seenBanner
        });
    } catch (e) {
        adapter = null;
    }
    if (!adapter) return Promise.resolve(false);
    try {
        settings = settle(policy, adapter);
    } catch (e) {
        settings = freeze(copy((policy && policy.defaults) || {}));
    }
    watchRect(game);
    watchClicks();
    let init;
    try {
        init = Promise.resolve(adapter.init());
    } catch (e) {
        init = Promise.resolve(false);
    }
    return init.then((ok) => {
        live = ok !== false;
        if (live) {
            try {
                document.addEventListener('visibilitychange', () => {
                    if (document.hidden) sendTally();
                });
            } catch (e) {}

            try {
                addEventListener('pagehide', sendTally);
            } catch (e) {}

            if (typeof adapter.adblock === 'function') {
                Promise.resolve(adapter.adblock()).then((blocked) => {
                    if (blocked) {
                        blockSeen = true;
                        adTrack('ad_block', {
                            a: adapter.id
                        });
                    }
                }, () => {});
            }
        }
        adTrack('ad_init', {
            a: adapter.id,
            ok: live ? 1 : 0
        });
        log(`${adapter.id} ${live ? 'live' : 'failed to start'}`);
        return live;
    }, () => {
        live = false;
        adTrack('ad_init', {
            a: adapter.id,
            ok: 0
        });
        return false;
    });
}











const TALLY = new Map();
let tallyT = 0;

function tallyOf(p) {
    let q = TALLY.get(p);
    if (!q) TALLY.set(p, q = {
        n: 0,
        ok: 0,
        sz: Object.create(null),
        ms: 0,
        msN: 0,
        ref: 0,
        ec: Object.create(null),
        vis: 0
    });
    if (!tallyT) tallyT = setTimeout(sendTally, TALLY_MS);
    return q;
}

function noteBanner(p, sz, fill, ms, x) {
    if (!p) return;
    const q = tallyOf(p);
    q.n++;
    if (x && x.ref) q.ref++;
    if (fill) {
        q.ok++;
        q.sz[sz] = (q.sz[sz] || 0) + 1;
        if (typeof ms === 'number' && ms >= 0 && ms < 600000) {
            q.ms += ms;
            q.msN++;
        }
    } else if (x && x.ec) {
        const c = ecOf(x.ec);
        q.ec[c] = (q.ec[c] || 0) + 1;
    }
}


function seenBanner(p, ms) {
    if (!p || !(ms > 0) || ms > 600000) return;
    tallyOf(p).vis += ms;
}


function ecOf(c) {
    const s = String(c || '').replace(/[^A-Za-z]/g, '').slice(0, 24);
    return s || 'other';
}


export function _noteBannerForTest(p, sz, fill, ms, x) {
    noteBanner(p, sz, fill, ms, x);
}
export function _seenBannerForTest(p, ms) {
    seenBanner(p, ms);
}
export function _sendBannerTally() {
    sendTally();
}

export function _momentForTest(want, now) {
    clockOf(want, now);
    const m = momentOf(want, now);
    return {
        banners: m.banners,
        covered: m.covered,
        age: m.age,
        subAge: m.subAge
    };
}

function sendTally() {
    if (tallyT) {
        clearTimeout(tallyT);
        tallyT = 0;
    }
    for (const [p, q] of TALLY) {
        const sz = Object.keys(q.sz).map((k) => `${k}:${q.sz[k]}`).join(' ');
        const ev = {
            p,
            a: adapter ? adapter.id : '',
            n: q.n,
            ok: q.ok,
            sz
        };
        if (q.msN) ev.fms = Math.round(q.ms / q.msN);
        if (q.ref) ev.ref = q.ref;
        const ec = Object.keys(q.ec).map((k) => `${k}:${q.ec[k]}`).join(' ');
        if (ec) ev.ec = ec;
        if (q.vis >= 50) ev.vis = Math.round(q.vis / 100) / 10;
        if (q.n || ev.vis) adTrack('ad_banner', ev);
    }
    TALLY.clear();
}


function adTrack(t, props) {
    let dc = 'desktop';
    try {
        dc = deviceClass();
    } catch (e) {}
    track(t, { ...props,
        dc
    });
}

let blockSeen = false;







export function adBlocked() {
    if (!adsOn()) return false;
    if (blockSeen) return true;
    try {
        return adapter.blocked === true;
    } catch (e) {
        return false;
    }
}


export function adsOn() {
    return live && !!adapter;
}


export function adNetwork() {
    return adsOn() ? adapter.id : '';
}








export function adStamp() {
    if (!adsOn()) return null;
    let tag = '';
    try {
        tag = String(adapter.tag || adapter.id);
    } catch (e) {
        tag = adapter.id;
    }
    return {
        ads: tag.slice(0, 24)
    };
}

export function hasVideo(kind) {
    if (!adsOn()) return false;
    try {
        return !!adapter.has(kind);
    } catch (e) {
        return false;
    }
}







export function canVideo(kind, placement) {
    if (!hasVideo(kind) || busy) return false;
    if (restUntil[kind] > nowMs() && !askAlways(kind, placement)) return false;
    if (typeof adapter.ready !== 'function') return true;
    try {
        return adapter.ready(kind, placement || '') !== false;
    } catch (e) {
        return false;
    }
}


function keepTillStart() {
    try {
        return !!(adapter && adapter.keepBannersTillStart === true);
    } catch (e) {
        return false;
    }
}

function askAlways(kind, placement) {
    try {
        return typeof adapter.askAlways === 'function' && adapter.askAlways(kind, placement || '') === true;
    } catch (e) {
        return false;
    }
}

export function adBusy() {
    return !!busy;
}







export function bannersAway() {
    if (!adsOn() || typeof adapter.update !== 'function') return;
    try {
        adapter.update(null, ENV);
    } catch (e) {}
}


export function afterAd(fn) {
    if (typeof fn === 'function') after.push(fn);
}

const watchers = [];

export function onVideo(fn) {
    if (typeof fn === 'function' && !watchers.includes(fn)) watchers.push(fn);
}

function tell(ev) {
    for (const fn of watchers) {
        try {
            fn(ev);
        } catch (e) {}
    }
}

export function showRewarded(placement) {
    return video('rewarded', placement).then((r) => r === 'done');
}


export function lastAdResult() {
    return lastResult;
}

export function showInterstitial(placement) {
    return video('interstitial', placement);
}

const shownAt = {
    interstitial: -1e12,
    rewarded: -1e12
};


export function sinceVideo(kind) {
    return nowMs() - (shownAt[kind] == null ? -1e12 : shownAt[kind]);
}

function video(kind, placement) {
    if (!canVideo(kind, placement)) {
        lastResult = 'unavailable';
        return Promise.resolve('unavailable');
    }
    const job = {
        kind,
        placement,
        started: false,
        t0: nowMs(),
        ts: 0
    };
    busy = job;




    if (!keepTillStart()) bannersAway();
    adTrack('ad_req', {
        p: placement,
        k: kind
    });
    return new Promise((resolve) => {
        let settled = false;
        let timer = 0;
        const finish = (r) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            if (job.started) {
                quiet(false);
                shownAt[kind] = nowMs();
            }
            if (busy === job) busy = null;
            lastResult = r;
            if (r === 'nofill') restUntil[kind] = nowMs() + NOFILL_REST_MS;
            const ev = {
                p: placement,
                k: kind,
                r,
                a: adapter ? adapter.id : '',
                s: job.started ? Math.round((nowMs() - job.ts) / 100) / 10 : 0,
            };
            if (hooks.ec) ev.ec = ecOf(hooks.ec);
            if (job.retried) ev.rt = 1;
            adTrack('ad_end', ev);
            if (job.started) tell({
                phase: 'e',
                kind,
                placement,
                r
            });
            resolve(r);
        };

        const hooks = {
            onStart: () => onStart(),
            placement,
            ec: ''
        };
        const onStart = () => {
            if (settled || job.started) return;
            job.started = true;
            if (keepTillStart()) bannersAway();
            job.ts = nowMs();
            quiet(true);
            adTrack('ad_start', {
                p: placement,
                k: kind
            });
            tell({
                phase: 's',
                kind,
                placement
            });
            clearTimeout(timer);
            timer = setTimeout(() => finish('timeout'), PLAY_MS);
        };
        const startMs = kind === 'rewarded' ? START_MS_REWARDED : START_MS;
        timer = setTimeout(() => finish('timeout'), startMs);




        const askOnce = () => {
            let ask;
            try {
                ask = Promise.resolve(adapter.video(kind, hooks));
            } catch (e) {
                ask = Promise.resolve('error');
            }
            ask.then((r) => {
                const n = norm(r);
                if (n === 'capped' && kind === 'rewarded' && !job.started && !job.retried && !settled) {
                    job.retried = true;
                    hooks.ec = '';
                    clearTimeout(timer);
                    setTimeout(() => {
                        if (settled) return;
                        timer = setTimeout(() => finish('timeout'), startMs);
                        askOnce();
                    }, CAPPED_RETRY_MS);
                    return;
                }
                finish(n);
            }, () => finish('error'));
        };
        askOnce();
    });
}

function norm(r) {
    if (r === 'done' || r === 'skipped' || r === 'nofill' || r === 'capped' || r === 'error') return r;
    return r === true ? 'done' : 'error';
}


function quiet(on) {
    try {
        if (policy && policy.hush) policy.hush(G, on);
    } catch (e) {}
}


export function swallowInput(game) {
    swallow(game);
}


function swallow(game) {
    const inp = game && game.input;
    if (!inp) return;
    for (const s of inp.players || []) {
        if (!s) continue;
        s.jumpPressed = false;
        s.shootPressed = false;
        s.blockPressed = false;
        s.crouchPressed = false;
        s.dashPressed = false;
        s.grapplePressed = false;
        s.emotePressed = false;
        s.confirmPressed = false;
        s.leftPressed = false;
        s.rightPressed = false;
        s.pausePressed = false;
        if (typeof s.moveX === 'number') s.moveX = 0;
        if (typeof s.moveY === 'number') s.moveY = 0;
    }
    if (inp.pointer) inp.pointer.clicked = false;
    if (Array.isArray(inp.typedFrame)) inp.typedFrame = [];
    if (Array.isArray(inp.codesFrame)) inp.codesFrame = [];
    if (typeof inp.wheelFrame === 'number') inp.wheelFrame = 0;
    if (typeof inp.wheelXFrame === 'number') inp.wheelXFrame = 0;
}



function watchRect(game) {
    if (typeof window === 'undefined') return;
    const drop = () => {
        rect = null;
    };
    try {
        window.addEventListener('resize', drop);
        window.addEventListener('orientationchange', drop);
        if (typeof ResizeObserver === 'function' && game && game.canvas) new ResizeObserver(drop).observe(game.canvas);
    } catch (e) {}
}












export function pageRect(game) {
    return canvasRect(game);
}

function canvasRect(game) {
    if (rect) return rect;
    const c = game && game.canvas;
    if (!c || !c.getBoundingClientRect) return null;
    const r = c.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return null;
    let iw = r.left + r.width,
        ih = r.top + r.height;
    try {
        iw = window.innerWidth || iw;
        ih = window.innerHeight || ih;
    } catch (e) {}
    const ins = pageInsets();
    rect = {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        out: {
            left: Math.max(0, r.left - ins.left),
            top: Math.max(0, r.top - ins.top),
            right: Math.max(0, iw - r.left - r.width - ins.right),
            bottom: Math.max(0, ih - r.top - r.height - ins.bottom),
        },
    };
    return rect;
}



const NO_HOOKS = Object.freeze([]);
const MOMENT = {
    id: '',
    sub: '',
    banners: 0,
    room: null,
    covered: false,
    video: '',
    hooks: NO_HOOKS,
    matches: 0,
    game: 1,
    first: true,
    tut: false,
    device: 'desktop',
    inPlay: false,
    over: false,
    keep: false,
    age: 0,
    subAge: 0,
};
const ENV = {
    s: 0,
    rect: null,
    w: 1920,
    h: 1080,
    now: 0,
    out: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
    },



    click: {
        x: NaN,
        y: NaN,
        t: -1e12
    },
};

function watchClicks() {
    try {
        addEventListener('pointerdown', (e) => {
            ENV.click.x = e.clientX;
            ENV.click.y = e.clientY;
            ENV.click.t = nowMs();
        }, {
            passive: true,
            capture: true
        });
    } catch (e) {}
}

function measure(game) {
    const r = canvasRect(game);
    const vw = (game.view && game.view.w) || 1920;
    const vh = (game.view && game.view.h) || 1080;
    const s = r ? r.width / vw : 0;
    if (!(s > 0)) return null;
    ENV.s = s;
    ENV.rect = r;
    ENV.w = vw;
    ENV.h = vh;
    ENV.now = nowMs();
    ENV.out.top = r.out.top / s;
    ENV.out.right = r.out.right / s;
    ENV.out.bottom = r.out.bottom / s;
    ENV.out.left = r.out.left / s;
    return ENV;
}



const AGE = {
    id: '',
    sub: '',
    t: 0,
    ts: 0
};

function clockOf(want, now) {
    const id = want ? String(want.id) : '';
    const sub = id ? `${id}|${want.sub || ''}` : '';
    if (id !== AGE.id) {
        AGE.id = id;
        AGE.t = now;
    }
    if (sub !== AGE.sub) {
        AGE.sub = sub;
        AGE.ts = now;
    }
}







function allowed(m, want) {
    const B = settings && settings.banners;
    if (!B) return 0;
    if (m.inPlay && !B.inPlay) return 0;
    if (m.tut && !B.tutorial) return 0;
    if (m.game < (B.fromGame | 0)) return 0;
    const at = B.at && B.at[m.id];
    const n = typeof at === 'number' ? at : plain(at) ? at[m.device] : 0;

    const only = B.subs && B.subs[m.id];
    if (Array.isArray(only) && !only.includes(m.sub)) return 0;
    const most = want.most >= 0 ? want.most | 0 : 2;
    return Math.max(0, Math.min(n | 0, most));
}





function minAgeOf(id) {
    const B = settings && settings.banners;
    if (!B) return 0;
    const at = B.minAgeAt && B.minAgeAt[id];
    const v = typeof at === 'number' ? at : B.minAge;
    return v > 0 ? v : 0;
}


function momentOf(want, now) {
    const m = MOMENT;
    m.id = String(want.id);
    m.sub = want.sub ? String(want.sub) : '';
    m.room = want.room || null;
    m.video = want.video || '';
    m.hooks = Array.isArray(want.hooks) ? want.hooks : NO_HOOKS;
    m.matches = Math.max(0, want.matches | 0);
    m.game = Math.max(1, want.game | 0);
    m.first = m.game === 1;
    m.tut = !!want.tut;
    m.device = want.device || 'desktop';
    m.inPlay = !!want.inPlay;
    m.over = !!want.over;
    m.keep = !!want.keep;
    m.adUp = !!(busy && busy.started);
    m.age = (now - AGE.t) / 1000;
    m.subAge = (now - AGE.ts) / 1000;
    m.banners = allowed(m, want);




    const B = settings && settings.banners;
    const age = B && B.subs && B.subs[m.id] ? m.subAge : m.age;
    const young = age < minAgeOf(m.id);
    m.covered = !!want.covered || !!busy || young;
    return m;
}


export function updateAds(game) {
    if (busy) swallow(game);
    while (after.length) {
        const fn = after.shift();
        try {
            fn();
        } catch (e) {}
    }
    if (!adsOn() || typeof adapter.update !== 'function') {
        game.adBand = ZERO_BAND;
        setTopStrip(game, 0);
        setTopBox(game, null, 0);
        return;
    }


    let want = null;
    try {
        want = policy && policy.moment ? policy.moment(game) : null;
    } catch (e) {
        want = null;
    }
    if (want && !want.id) want = null;
    const now = nowMs();
    clockOf(want, now);
    const env = measure(game);
    const m = want && env ? momentOf(want, now) : null;



    const B = settings && settings.banners;
    const kid = m ? (B && B.subs && B.subs[m.id] ? `${m.id}|${m.sub}` : m.id) : '';
    if (kid !== KEPT.id) {
        KEPT.id = kid;
        KEPT.on = false;
    }
    if (m && m.keep && KEPT.on) cutRoom(m.room, KEPT);

    let res = null;
    try {
        res = adapter.update(m, env || ENV) || null;
    } catch (e) {
        res = null;
    }
    let b = res && res.band;
    if (m && m.keep) {
        if (!KEPT.on) {
            KEPT.on = true;
            KEPT.top = Math.max(0, (b && +b.top) || 0);
            KEPT.bottom = Math.max(0, (b && +b.bottom) || 0);
            KEPT.side = Math.max(0, (b && +b.side) || 0);
        }
        b = KEPT;
    }
    if (m && b && (b.top > 0 || b.bottom > 0 || b.side > 0)) {
        BAND.top = Math.max(0, +b.top || 0);
        BAND.bottom = Math.max(0, +b.bottom || 0);
        BAND.side = Math.max(0, +b.side || 0);
        BAND.id = m.id;
        game.adBand = BAND;
    } else {
        game.adBand = ZERO_BAND;
    }
    let top = 0;
    try {
        top = typeof adapter.topStrip === 'function' ? Math.max(0, adapter.topStrip() | 0) : 0;
    } catch (e) {
        top = 0;
    }
    setTopStrip(game, top);
    let box = null;
    try {
        box = typeof adapter.topBox === 'function' ? adapter.topBox() : null;
    } catch (e) {
        box = null;
    }
    setTopBox(game, box && box.bottom > 0 ? box : null, env ? env.s : 0);
}








function setTopStrip(game, px) {
    if (!game || (game.adTopPx | 0) === px) return;
    game.adTopPx = px;
    try {
        document.documentElement.style.setProperty('--cc-adtop', `${px}px`);
    } catch (e) {}
    try {
        if (game.res && typeof game.res.fit === 'function') game.res.fit();
    } catch (e) {}
    rect = null;
}









const TOP_BOX = {
    x0: 0,
    x1: 0,
    bottom: 0
};
let bandCss = -1;

function setTopBox(game, box, s) {
    if (!game) return;
    if (box) {
        TOP_BOX.x0 = box.x0;
        TOP_BOX.x1 = box.x1;
        TOP_BOX.bottom = box.bottom;
        game.adTop = TOP_BOX;
    } else game.adTop = null;
    const css = box && s > 0 ? Math.round(box.bottom * s) : 0;
    if (css === bandCss) return;
    bandCss = css;
    try {
        document.documentElement.style.setProperty('--cc-adband', `${css}px`);
    } catch (e) {}
}


function cutRoom(r, k) {
    if (!r) return;
    if (typeof r.top === 'number') r.top = Math.min(r.top, k.top);
    if (typeof r.bottom === 'number') r.bottom = Math.min(r.bottom, k.bottom);
    if (r.side && typeof r.side.w === 'number') r.side.w = Math.min(r.side.w, k.side);
    if (r.left && typeof r.left.w === 'number') r.left.w = Math.min(r.left.w, k.side);
}
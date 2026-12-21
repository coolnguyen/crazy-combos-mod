/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











































import {
    slotBanners
} from '../kit/slots.js';
import {
    KINDS_BOX
} from '../kit/layout.js';






export const CG_TAG = 'cg2';


export const CG = {






    pace: 'box',
    gapMs: 30000,








    askGapMs: 36000,
    cap: 120,
    refreshMs: 35000,






    strip: true,



    responsive: true,






    firstGame: true,




    idleSec: 0,



    clearOnHide: false,
};



const STATIC = [
    [728, 90],
    [300, 250],
    [468, 60]
];
const RESPONSIVE = [
    [300, 600],
    [160, 600],
    [120, 600],
    [970, 90]
];









const STRIP_SIZES = [
    [728, 90, 1100, 900],
    [468, 60, 700, 560],
    [320, 50, 340, 260]
];


const STRIP_CLEAR = 26;


const STRIP_HOLD_MS = 400;

const FILL_TIMEOUT_MS = 15000;

const isStatic = (w, h) => STATIC.some((s) => s[0] === w && s[1] === h) ||
    STRIP_SIZES.some((s) => s[0] === w && s[1] === h);


function stripSize() {
    let iw = 0,
        ih = 0;
    try {
        iw = window.innerWidth || 0;
        ih = window.innerHeight || 0;
    } catch (e) {
        return null;
    }
    for (const s of STRIP_SIZES)
        if (iw >= s[2] && ih >= s[3]) return s;
    return null;
}









const BANNER_PACED = {
    bannerCooldown: 1,
    videoAdPlaying: 1
};


const BANNER_OFF = {
    bannersDisabled: 1,
    bannersDisabledBasicLaunch: 1,
    bannersDisabledMobileApp: 1
};







const DESKTOP2 = {
    desktop: 2,
    tablet: 1,
    mobile: 1
};





export const CG_SETTINGS = {
    banners: {








        at: {
            mm: 2,
            pick: 0,
            settings: DESKTOP2,
            rooms: DESKTOP2,
            menu: DESKTOP2,
            shop: DESKTOP2,







            lobby: {
                desktop: 1,
                tablet: 1,
                mobile: 0
            },
            end: DESKTOP2,
            hubnews: DESKTOP2,




            hub: DESKTOP2,





        },


        fromGame: 1,
        tutorial: false,
        inPlay: false,



        minAge: 0,








        minAgeAt: {},


    },
    video: {


        leave: ['again', 'auto'],



        carry: true,




        first: true,




        search: true,




        rewardGapMs: 0,
        postGapMs: 0,
        afterDouble: true,




        room: true,
    },


    souls: {
        cooldownSec: 120
    },

    coins: {
        cooldownSec: 120
    },
};

function sdkOf() {
    try {
        const s = window.CrazyGames && window.CrazyGames.SDK;
        if (!s || !s.ad || !s.banner) return null;
        const env = s.environment;
        return env === 'crazygames' || env === 'local' ? s : null;
    } catch (e) {
        return null;
    }
}


function basicLaunch(s) {
    try {
        const flow = (s.ad && s.ad.initInfo && s.ad.initInfo.launchFlow) ||
            (s.banner && s.banner.initInfo && s.banner.initInfo.launchFlow);
        return flow === 'basic';
    } catch (e) {
        return false;
    }
}


export function crazyGamesDetected() {
    return !!sdkOf();
}

function params() {
    try {
        return new URLSearchParams(location.search);
    } catch (e) {
        return new URLSearchParams('');
    }
}


function knobs(local) {
    const k = { ...CG
    };
    if (!local) return k;
    const q = params();
    const v = (n) => q.get(n);
    if (v('cgpace') === 'box' || v('cgpace') === 'size') k.pace = v('cgpace');
    if (v('cgresp') != null) k.responsive = v('cgresp') !== '0';
    if (v('cgfirst') != null) k.firstGame = v('cgfirst') === '1';
    if (v('cgidle') != null) k.idleSec = Math.max(0, Number(v('cgidle')) || 0);
    if (v('cgclear') != null) k.clearOnHide = v('cgclear') === '1';
    if (v('cgstrip') != null) k.strip = v('cgstrip') !== '0';
    return k;
}

const code = (e) => String((e && (e.code || e.message)) || e || 'other');
const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());






export function crazyGamesAdapter(ctx) {
    const game = (ctx && ctx.game) || null;
    const log = (ctx && ctx.log) || (() => {});
    const note = (ctx && ctx.note) || (() => {});
    const K = knobs(!!(ctx && ctx.local));
    let sdk = null;
    let videosOff = false;
    let blocked = false;
    let lastInput = nowMs();



    try {
        const poke = () => {
            lastInput = nowMs();
        };
        for (const ev of ['keydown', 'pointerdown', 'pointermove', 'wheel', 'touchstart']) {
            window.addEventListener(ev, poke, {
                passive: true,
                capture: true
            });
        }
    } catch (e) {}






    function blockedNow() {
        if (!blocked) log('ad blocker: banners off');
        blocked = true;
        stopBanners();
    }

    function bannerFail(e) {
        const c = code(e);
        if (c === 'adblock') {
            blockedNow();
            return {
                ec: c
            };
        }
        if (BANNER_PACED[c]) return 'paced';
        if (c === 'maxRefreshReached') return 'spent';
        if (BANNER_OFF[c]) {
            log(`banners off: ${c}`);
            stopBanners();
            if (c === 'bannersDisabledBasicLaunch') videosOff = true;
        }
        return {
            ec: c
        };
    }




    const GATE = {
        gapMs: K.askGapMs,
        last: -Infinity
    };




    const RETURN_HOLD_MS = 1500;
    try {
        if (typeof document !== 'undefined' && document.addEventListener) {
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState !== 'visible' || !(GATE.gapMs > 0)) return;
                GATE.last = Math.max(GATE.last, nowMs() - GATE.gapMs + RETURN_HOLD_MS);
            });
        }
    } catch (e) {}














    const PARK_IDS = true;
    const PARK = '-cc-parked';
    const boxId = (el) => el.__ccId || el.id;

    function unpark(el) {
        if (!el.__ccId) el.__ccId = el.id;
        if (el.id !== el.__ccId) el.id = el.__ccId;
    }

    function park(el) {
        if (PARK_IDS && el && el.__ccId && el.id === el.__ccId) el.id = el.__ccId + PARK;
    }

    function fill(el, w, h) {
        if (!sdk) return Promise.resolve(false);
        if (el) el.__ccHad = false;
        unpark(el);
        const id = el.id;
        let p;
        try {
            p = isStatic(w, h) ?
                sdk.banner.requestBanner({
                    id,
                    width: w,
                    height: h
                }) :
                sdk.banner.requestResponsiveBanner(id);
        } catch (e) {
            park(el);
            return Promise.resolve(bannerFail(e));
        }


        let timer = 0;
        const late = new Promise((res) => {
            timer = setTimeout(() => res({
                ec: 'timeout'
            }), FILL_TIMEOUT_MS);
        });


        return Promise.race([Promise.resolve(p).then(() => true, bannerFail), late]).then((r) => {
            clearTimeout(timer);
            park(el);
            return r;
        });
    }

    function clear(el) {
        if (!K.clearOnHide || !sdk) return false;
        try {
            sdk.banner.clearBanner(boxId(el));
            return true;
        } catch (e) {
            return false;
        }
    }






    const holds = (el) => {
        if (!el) return true;
        if (el.firstElementChild) {
            el.__ccHad = true;
            return true;
        }
        return !el.__ccHad;
    };



    const strips = new Map();
    let stripPx = 0;


    let stripBox = null;
    const STRIP_BOX = {
        x0: 0,
        x1: 0,
        bottom: 0
    };
    let stripWant = -Infinity;
    let stripKey = '';
    let bannersOff = false;
    const STRIP_ROOM = {
        w: 1920,
        h: 1080,
        side: null,
        top: 0,
        bottom: null,
        safe: null
    };
    const STRIP_M = {
        id: '',
        sub: '',
        banners: 1,
        room: STRIP_ROOM,
        covered: false,
        over: false
    };

    function stripOf(sz) {
        const k = `${sz[0]}x${sz[1]}`;
        let sb = strips.get(k);
        if (!sb) {
            sb = slotBanners({
                sizes: [
                    [sz[0], sz[1]]
                ],
                fill,
                clear,
                holds,
                kinds: ['top1'],
                pace: {
                    by: 'box',
                    gapMs: K.gapMs,
                    cap: K.cap
                },
                gate: GATE,
                refreshMs: K.refreshMs,
                pool: 1,
                shared: true,


                pacedRetryMs: 5000,
                note,
                seen: ctx && ctx.seen,
            });
            strips.set(k, sb);
        }
        return sb;
    }






    function afterVideo(started) {
        if (!started || !K.strip) return;
        for (const sb of strips.values()) sb.hurry();
    }


    function stopBanners() {
        bannersOff = true;
        banners.stop();
        for (const sb of strips.values()) sb.stop();
        stripPx = 0;
        stripBox = null;
    }









    function stripUpdate(m, env) {
        const now = nowMs();
        const sz = !bannersOff && sdk && !videosOff && !blocked ? stripSize() : null;





        const want = !!(m && !m.inPlay && !m.tut && m.sub !== 'tutorial' && m.banners > 0 &&
            m.id !== 'end' &&
            !(m.first && !(K.firstGame || armOf('adg1') === 'on')));


        if (want) stripWant = now;
        else if (m) stripWant = -Infinity;
        const key = sz ? `${sz[0]}x${sz[1]}` : '';
        if (key !== stripKey) {
            const old = strips.get(stripKey);
            if (old) old.update(null, env);
            stripKey = key;
        }
        const sb = sz ? stripOf(sz) : null;
        const on = !!sb && sb.live() && now - stripWant < STRIP_HOLD_MS;
        stripPx = on ? sz[1] + STRIP_CLEAR : 0;

        if (!on) stripBox = null;
        if (!on || !want || !env) {
            if (sb) sb.update(null, env);
            return null;
        }
        const room = m.room;
        STRIP_ROOM.w = (room && room.w) || (env.w || 1920);
        STRIP_ROOM.h = (room && room.h) || (env.h || 1080);
        STRIP_ROOM.safe = (room && room.safe) || null;





        STRIP_ROOM.top = Math.round(STRIP_ROOM.h / 3);
        STRIP_M.id = m.id;
        STRIP_M.sub = m.sub;
        STRIP_M.covered = !!m.adUp;


        STRIP_M.over = true;
        const res = sb.update(STRIP_M, env);
        if (res && res.band.top > 0 && env.s > 0) {





            const fr = res.frames && res.frames[0];
            const m = (4 + 16) / env.s;
            if (fr && fr.w > 0) {
                STRIP_BOX.x0 = fr.x - m;
                STRIP_BOX.x1 = fr.x + fr.w + m;
            } else {
                const half = (sz[0] / 2 + 4 + 16) / env.s;
                const cx = STRIP_ROOM.w / 2;
                STRIP_BOX.x0 = cx - half;
                STRIP_BOX.x1 = cx + half;
            }
            STRIP_BOX.bottom = res.band.top;
            stripBox = STRIP_BOX;
        } else if (!res) stripBox = null;


        if (res) {
            res.band.top = 0;
            res.band.bottom = 0;
            res.band.side = 0;
        }
        return res;
    }

    const banners = slotBanners({
        sizes: K.responsive ? STATIC.concat(RESPONSIVE) : STATIC,
        fill,
        clear,
        holds,
        kinds: KINDS_BOX,
        pace: {
            by: K.pace === 'box' ? 'box' : 'size',
            gapMs: K.gapMs,
            cap: K.cap
        },
        refreshMs: K.refreshMs,
        note,
        seen: ctx && ctx.seen,
    });


    function wanted(m, now) {
        if (!m || m.inPlay) return null;
        if (m.first && !(K.firstGame || armOf('adg1') === 'on')) return null;
        if (K.idleSec > 0 && now - lastInput > K.idleSec * 1000) m.covered = true;
        return m;
    }


    function armOf(test) {
        try {
            return game && typeof game.abArm === 'function' ? String(game.abArm(test) || '') : '';
        } catch (e) {
            return '';
        }
    }

    function videoFail(e, started, hooks) {
        const c = code(e);
        if (hooks) hooks.ec = c;
        if (c === 'adsDisabledBasicLaunch') {
            videosOff = true;
            stopBanners();
            log('ads off: Basic Launch');
            return 'error';
        }
        if (c === 'adblock') {
            blockedNow();
            return 'nofill';
        }
        if (c === 'unfilled') return 'nofill';
        if (c === 'adCooldown') return 'capped';
        return started ? 'skipped' : 'error';
    }

    return {
        id: 'crazygames',

        get blocked() {
            return blocked;
        },
        get tag() {
            return videosOff ? `${CG_TAG}-off` : blocked ? `${CG_TAG}-ab` : CG_TAG;
        },
        settings: CG_SETTINGS,

        init() {
            sdk = sdkOf();
            if (!sdk || !(ctx && ctx.live)) {
                stopBanners();
                return Promise.resolve(false);
            }




            if (basicLaunch(sdk)) {
                videosOff = true;
                stopBanners();
                log('Basic Launch: ads off');
                return Promise.resolve(false);
            }

            try {
                if (typeof sdk.banner.isBannerAdsEnabled === 'function' && !sdk.banner.isBannerAdsEnabled()) {
                    stopBanners();
                    log('banners off on this page (mobile app)');
                }
            } catch (e) {}
            return Promise.resolve(true);
        },

        has(kind) {
            if (!sdk || videosOff) return false;
            if (kind === 'rewarded') return !blocked;
            return kind === 'interstitial';
        },


        askAlways(kind) {
            return kind === 'interstitial';
        },


        ready() {
            return true;
        },

        video(kind, hooks = {}) {
            if (!sdk) return Promise.resolve('error');
            return new Promise((resolve) => {
                let started = false;
                const cb = {
                    adStarted: () => {
                        if (started) return;
                        started = true;
                        try {
                            if (hooks.onStart) hooks.onStart();
                        } catch (e) {}
                    },
                    adFinished: () => {
                        afterVideo(started);
                        resolve('done');
                    },
                    adError: (e) => {
                        afterVideo(started);
                        resolve(videoFail(e, started, hooks));
                    },
                };
                try {
                    sdk.ad.requestAd(kind === 'interstitial' ? 'midgame' : 'rewarded', cb);
                } catch (e) {
                    resolve(videoFail(e, false, hooks));
                }
            });
        },

        update(m, env) {
            if (K.strip) return stripUpdate(m, env);
            return banners.update(wanted(m, env ? env.now : nowMs()), env);
        },


        get keepBannersTillStart() {
            return !!K.strip;
        },






        topStrip() {
            return 0;
        },


        _stripPx() {
            return stripPx;
        },


        topBox() {
            return K.strip ? stripBox : null;
        },

        adblock() {
            if (!sdk || typeof sdk.ad.hasAdblock !== 'function') return Promise.resolve(false);
            return Promise.resolve(sdk.ad.hasAdblock()).then((b) => {


                if (b) blockedNow();
                return !!b;
            }, () => false);
        },
    };
}
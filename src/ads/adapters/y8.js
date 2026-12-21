/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























import {
    slotBanners
} from '../kit/slots.js';



export const Y8_IDS = {
    appId: '',
    gameId: ''
};


export const Y8_SWITCHES = {


    inPlay: false,


    bannerGapSec: 180,


    videoGapSec: 180,


    firstGame: 'ab',


    minAge: 1,
};

const SDK_URL = 'https://cdn.y8.com/minimal-sdk/2-0/y8.min.js';
const SIZES = [
    [728, 90],
    [300, 250],
    [468, 60],
    [320, 100],
    [320, 50]
];


export function onY8() {
    try {
        if (window.y8 && typeof window.y8.sdk === 'function') return true;
        const seen = [location.hostname, document.referrer];
        const ao = location.ancestorOrigins;
        if (ao)
            for (let i = 0; i < ao.length; i++) seen.push(ao[i]);
        return seen.some((h) => /(^|[./])y8\.com(?=$|[/:])/i.test(String(h || '')));
    } catch (e) {
        return false;
    }
}


function loadSdk() {
    return new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(new Error('y8 sdk load timeout')), 15000);
        const ok = () => {
            clearTimeout(t);
            if (window.y8 && typeof window.y8.sdk === 'function') resolve(window.y8);
            else reject(new Error('y8 sdk missing'));
        };
        window.addEventListener('y8sdk.ready', ok, {
            once: true
        });
        if (!document.querySelector(`script[src="${SDK_URL}"]`)) {
            const s = document.createElement('script');
            s.src = SDK_URL;
            s.async = true;
            s.onerror = () => {
                clearTimeout(t);
                reject(new Error('y8 sdk load failed'));
            };
            (document.head || document.body).appendChild(s);
        }

        if (window.y8 && typeof window.y8.emitReadyEvent === 'function') window.y8.emitReadyEvent();
    });
}


function y8Settings(sw) {
    return {
        banners: {
            at: {
                hub: 2,
                shop: 2,
                rooms: 2,
                lobby: 2,
                settings: 2,
                mm: 2,
                ready: 2,
                pick: {
                    desktop: 2,
                    tablet: 2,
                    mobile: 0
                },
                fight: 1,
                pause: 2,
                end: 2,

            },

            fromGame: sw.firstGame === 'off' ? 2 : 1,
            tutorial: false,
            inPlay: !!sw.inPlay,
            minAge: sw.minAge,
        },


    };
}


function resultOf(status, kind, seen) {
    if (kind === 'rewarded' && seen.viewed) return 'done';
    switch (status) {
        case 'viewed':
            return kind === 'rewarded' ? (seen.dismissed ? 'skipped' : 'done') : 'done';
        case 'dismissed':
            return 'skipped';
        case 'frequencyCapped':
            return 'capped';
        case 'noAdPreloaded':
        case 'ignored':
        case 'notReady':
        case 'other':
            return 'nofill';
        default:
            return seen.shown ? (seen.dismissed ? 'skipped' : 'done') : 'error';
    }
}

export function y8Adapter(ctx = {}) {
    const game = ctx.game;
    const log = typeof ctx.log === 'function' ? ctx.log : () => {};
    const sw = Y8_SWITCHES;
    const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    let sdk = null;
    let adReady = false;
    let lastVideo = -Infinity;
    let bannersOff = false;

    function stopBanners(why) {
        if (bannersOff) return;
        bannersOff = true;
        if (banners) banners.stop();
        log(`y8 banners off: ${why}`);
    }


    function fill(el, w, h) {
        if (!sdk || bannersOff) return Promise.resolve(false);
        if (typeof sdk.requestBanner !== 'function') {
            stopBanners('no requestBanner (SDK < 2.13)');
            return Promise.resolve(false);
        }
        let p;
        try {
            p = sdk.requestBanner({
                id: el.id,
                width: w,
                height: h
            });
        } catch (e) {
            return Promise.resolve(false);
        }
        return Promise.resolve(p).then(() => true, (e) => {
            switch (e && e.code) {

                case 'bannerCooldown':
                case 'videoAdPlaying':
                case 'notVisible':
                    return 'paced';

                case 'maxRefreshReached':
                    return 'spent';

                case 'bannersUnavailable':
                    stopBanners('bannersUnavailable');
                    return false;
                default:
                    return false;
            }
        });
    }

    const banners = slotBanners({
        sizes: SIZES,
        fill,

        pace: {
            by: 'size',
            gapMs: Math.max(30, sw.bannerGapSec) * 1000,
            cap: 0
        },
        refreshMs: Math.max(30, sw.bannerGapSec) * 1000,
        maxMisses: 8,
        note: ctx.note,
        seen: ctx.seen,
    });


    function firstGameOn() {
        if (sw.firstGame === 'on') return true;
        if (sw.firstGame !== 'ab') return false;
        try {
            return !!(game && typeof game.abArm === 'function' && game.abArm('adg1') === 'on');
        } catch (e) {
            return false;
        }
    }

    function video(kind, hooks = {}) {
        if (!sdk || typeof sdk.showAd !== 'function') return Promise.resolve('error');
        const reward = kind === 'rewarded';
        return new Promise((resolve) => {
            const seen = {
                shown: false,
                viewed: false,
                dismissed: false
            };
            let settled = false;
            const end = (r) => {
                if (!settled) {
                    settled = true;
                    resolve(r);
                }
            };
            const opts = {
                type: reward ? 'reward' : 'next',
                name: String(hooks.placement || (reward ? 'reward' : 'postgame')),
                beforeAd: () => {
                    seen.shown = true;
                    if (!reward) lastVideo = now();
                    try {
                        if (hooks.onStart) hooks.onStart();
                    } catch (e) {}
                },
                afterAd: () => {},
                adBreakDone: (info) => end(resultOf(info && info.breakStatus, kind, seen)),
            };
            if (reward) {
                opts.beforeReward = (showAdFn) => {
                    try {
                        showAdFn();
                    } catch (e) {
                        end('error');
                    }
                };
                opts.adViewed = () => {
                    seen.viewed = true;
                    lastVideo = now();
                };
                opts.adDismissed = () => {
                    seen.dismissed = true;
                };
            }
            let p;
            try {
                p = sdk.showAd(opts);
            } catch (e) {
                end('error');
                return;
            }
            if (p && typeof p.catch === 'function') {
                p.catch(() => end(seen.viewed ? 'done' : seen.shown ? 'skipped' : 'error'));
            }
        });
    }

    return {
        id: 'y8',
        settings: y8Settings(sw),

        init() {
            if (!Y8_IDS.appId || !Y8_IDS.gameId) {
                log('y8: no App ID / Game ID in ads/adapters/y8.js, ads stay off');
                return Promise.resolve(false);
            }
            return loadSdk().then((y8) => new Promise((resolve) => {
                let done = false;
                const fin = (v) => {
                    if (!done) {
                        done = true;
                        resolve(v);
                    }
                };
                try {
                    sdk = y8.sdk();
                    sdk.init({
                        appId: Y8_IDS.appId,
                        autoLogin: false
                    }, {
                        gameId: Y8_IDS.gameId,
                        preloadAdBreaks: 'on',
                        sound: 'on',
                        onReady: () => {
                            adReady = true;
                            fin(true);
                        },
                    });
                } catch (e) {
                    sdk = null;
                    fin(false);
                    return;
                }


                setTimeout(() => {
                    adReady = true;
                    fin(true);
                }, 8000);
            }), () => false);
        },

        has(kind) {
            return kind === 'rewarded' || kind === 'interstitial';
        },



        ready(kind) {
            if (!sdk || !adReady) return false;
            if (kind === 'interstitial') return now() - lastVideo >= sw.videoGapSec * 1000;
            return true;
        },

        video,

        update(m, env) {
            if (bannersOff) return null;
            if (m && m.first && !firstGameOn()) m = null;
            return banners.update(m, env);
        },
    };
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

































import {
    edgeBand
} from '../kit/layout.js';
import {
    bridgeUp,
    bridgeGameReady
} from '../../bridge.js';

export {
    bridgeOnPage
}
from '../../bridge.js';









export const PLAYGAMA_SETTINGS = {
    banners: {
        at: {
            hub: 2,
            shop: 2,
            rooms: 2,
            lobby: 2,
            settings: 2,
            mm: 2,
            ready: 2,
            pause: 2,
            end: 2,
            pick: {
                desktop: 2,
                tablet: 2,
                mobile: 0
            },
        },
        fromGame: 2,
        tutorial: false,
        inPlay: false,
        minAge: 1,
    },
    video: {
        fromGame: 2,
        tutorial: false
    },
};





export const PG = {

    interGapSec: 60,
    interAfterRewardSec: 30,
    interFirstSec: 30,
    rewardGraceMs: 60000,

    maxBanners: 2,
    minAgeSec: 0,
    showGapMs: 1500,
    refreshSec: 0,
    failOff: 4,
    minBox: {
        w: 320,
        h: 50,
        vw: 120,
        vh: 240
    },
    analytics: true,
    platformHush: true,

    platforms: {
        playgama: {
            banner: 'advanced'
        },
        msn: {
            banner: 'advanced'
        },
        crazy_games: {
            banner: 'advanced'
        },
        game_distribution: {
            banner: 'standard',
            strip: 90
        },
        yandex: {
            banner: 'standard',
            strip: 0
        },
        y8: {
            banner: 'none'
        },
        lagged: {
            banner: 'none'
        },
        poki: {
            banner: 'none'
        },
    },
};






export const PLACEMENTS = {
    cc_sides: [{
            width: '14%',
            height: '64%',
            top: '18%',
            left: '1%'
        },
        {
            width: '14%',
            height: '64%',
            top: '18%',
            right: '1%'
        },
    ],
    cc_sides_n: [{
            width: '9%',
            height: '64%',
            top: '18%',
            left: '0.5%'
        },
        {
            width: '9%',
            height: '64%',
            top: '18%',
            right: '0.5%'
        },
    ],
    cc_topbottom: [{
            width: '46%',
            height: '11%',
            top: '0%',
            left: '27%'
        },
        {
            width: '46%',
            height: '11%',
            bottom: '0%',
            left: '27%'
        },
    ],
    cc_bottom2: [{
            width: '34%',
            height: '11%',
            bottom: '0%',
            left: '14%'
        },
        {
            width: '34%',
            height: '11%',
            bottom: '0%',
            right: '14%'
        },
    ],
    cc_top2: [{
            width: '34%',
            height: '11%',
            top: '0%',
            left: '14%'
        },
        {
            width: '34%',
            height: '11%',
            top: '0%',
            right: '14%'
        },
    ],
    cc_bottom: [{
        width: '46%',
        height: '11%',
        bottom: '0%',
        left: '27%'
    }],
    cc_bottom_s: [{
        width: '34%',
        height: '8%',
        bottom: '0%',
        left: '33%'
    }],
    cc_bottom_l: [{
        width: '60%',
        height: '15%',
        bottom: '0%',
        left: '20%'
    }],
    cc_top: [{
        width: '46%',
        height: '11%',
        top: '0%',
        left: '27%'
    }],
    cc_top_s: [{
        width: '34%',
        height: '8%',
        top: '0%',
        left: '33%'
    }],
};
const ORDER = ['cc_sides', 'cc_sides_n', 'cc_topbottom', 'cc_bottom2', 'cc_top2',
    'cc_bottom', 'cc_bottom_s', 'cc_bottom_l', 'cc_top', 'cc_top_s'
];

const EDGE = 8;

const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const pct = (v) => (typeof v === 'string' && v.endsWith('%') ? parseFloat(v) / 100 : (v === 0 || v === '0' ? 0 : NaN));
const offered = (v) => typeof v === 'number' && v >= 0;


function windowSize() {
    try {
        return {
            w: window.innerWidth || 0,
            h: window.innerHeight || 0
        };
    } catch (e) {
        return {
            w: 0,
            h: 0
        };
    }
}





function boxesOf(list, env, win) {
    const r = env.rect,
        s = env.s;
    const out = [];
    for (const b of list) {
        const w = pct(b.width) * win.w,
            h = pct(b.height) * win.h;
        let x = b.left != null ? pct(b.left) * win.w : win.w - pct(b.right) * win.w - w;
        let y = b.top != null ? pct(b.top) * win.h : win.h - pct(b.bottom) * win.h - h;
        if (![w, h, x, y].every(Number.isFinite)) return null;
        const upright = h > w;
        const m = PG.minBox;
        if (upright ? (w < m.vw || h < m.vh) : (w < m.w || h < m.h)) return null;
        out.push({
            x: (x - r.left) / s,
            y: (y - r.top) / s,
            w: w / s,
            h: h / s,
            edge: b.left != null && b.top != null && upright ? 'left' :
                b.right != null && b.top != null && upright ? 'right' :
                b.bottom != null ? 'bottom' : 'top',
        });
    }
    return out;
}





function fit(boxes, room) {
    const sf = room.safe || {};
    const band = {
        top: 0,
        bottom: 0,
        side: 0
    };
    for (const b of boxes) {
        if (b.edge === 'left' || b.edge === 'right') {
            const g = room.side;
            if (!g || !offered(g.w)) return null;
            if (g.y0 != null && b.y < g.y0) return null;
            if (g.y1 != null && b.y + b.h > g.y1) return null;
            if (b.edge === 'left') {
                const inner = (sf.left || 0) + g.w;
                if (b.x + b.w > inner) return null;
                band.side = Math.max(band.side, b.x + b.w + (g.w > 0 ? b.clear : 0));
            } else {
                const inner = room.w - (sf.right || 0) - g.w;
                if (b.x < inner) return null;
                band.side = Math.max(band.side, room.w - b.x + (g.w > 0 ? b.clear : 0));
            }
        } else if (b.edge === 'bottom') {
            if (!offered(room.bottom)) return null;
            const lim = room.h - room.bottom;
            if (b.y - (room.bottom > 0 ? b.clear : 0) < lim) return null;
            band.bottom = Math.max(band.bottom, room.h - b.y + b.clear);
        } else {
            if (!offered(room.top)) return null;
            if (b.y + b.h + (room.top > 0 ? b.clear : 0) > room.top) return null;
            band.top = Math.max(band.top, b.y + b.h + b.clear);
        }
    }
    band.top = Math.max(0, band.top);
    band.bottom = Math.max(0, band.bottom);
    band.side = Math.max(0, band.side);
    return band;
}

export function playgamaAdapter(ctx) {
    const game = ctx && ctx.game;
    const log = (ctx && ctx.log) || (() => {});
    const note = (ctx && ctx.note) || (() => {});
    let B = null;
    let ad = null;
    let pid = '';
    let rule = {
        banner: 'none'
    };



    const BT = new Map();
    let btT = 0;

    function send(name, data) {
        if (!PG.analytics || !B || !B.analytics || typeof B.analytics.send !== 'function') return;
        try {
            B.analytics.send(name, data);
        } catch (e) {}
    }

    function sendBanners() {
        if (btT) {
            clearTimeout(btT);
            btT = 0;
        }
        for (const [m, q] of BT) send('ad_banner', {
            p: m,
            n: q.n,
            ok: q.ok,
            layout: q.layout
        });
        BT.clear();
    }

    function noteBanner(m, layout, filled) {
        note(m, layout, filled);
        let q = BT.get(m);
        if (!q) BT.set(m, q = {
            n: 0,
            ok: 0,
            layout
        });
        q.n++;
        if (filled) q.ok++;
        q.layout = layout;
        if (!btT) btT = setTimeout(sendBanners, 60000);
    }



    let job = null;
    let lastInterClose = -Infinity;
    let lastRewardClose = -Infinity;
    let readyAt = Infinity;

    function finish(r) {
        const j = job;
        if (!j) return;
        job = null;
        clearTimeout(j.t);
        send('ad_end', {
            p: j.hooks.placement || '',
            k: j.kind,
            r,
            a: pid
        });
        j.resolve(r);
    }




    function arm(ms) {
        clearTimeout(job.t);
        const j = job;
        j.t = setTimeout(() => {
            if (job === j) finish('error');
        }, ms);
    }

    function opened() {
        if (job.opened) return;
        job.opened = true;
        if (!job.paid) arm(185000);
        try {
            if (job.hooks.onStart) job.hooks.onStart();
        } catch (e) {}
    }

    function onInter(state) {
        if (state === 'closed') lastInterClose = nowMs();
        if (!job || job.kind !== 'interstitial') return;
        if (state === 'opened') {
            opened();
        } else if (state === 'closed') {
            finish(job.opened ? 'done' : 'nofill');
        } else if (state === 'failed') {
            finish(job.opened ? 'error' : 'nofill');
        }
    }

    function onReward(state) {
        if (state === 'closed' || state === 'failed') lastRewardClose = nowMs();
        if (!job || job.kind !== 'rewarded') return;
        if (state === 'opened') {
            opened();
        } else if (state === 'rewarded') {
            job.paid = true;

            clearTimeout(job.t);
            const j = job;
            j.t = setTimeout(() => {
                if (job === j) finish('done');
            }, PG.rewardGraceMs);
        } else if (state === 'closed') {
            finish(job.paid ? 'done' : job.opened ? 'skipped' : 'nofill');
        } else if (state === 'failed') {
            finish(job.paid ? 'done' : job.opened ? 'error' : 'nofill');
        }
    }

    const busyState = (s) => s === 'loading' || s === 'opened' || s === 'rewarded';

    function inProgress() {
        return !!job || busyState(ad && ad.interstitialState) || busyState(ad && ad.rewardedState);
    }



    let held = false;

    function platformHold(paused, audioOff) {
        if (!PG.platformHush || job) return;
        const want = !!(paused || audioOff);
        if (want === held) return;
        held = want;
        try {
            if (game && game.audio && game.audio.hush) game.audio.hush(want);
        } catch (e) {}
    }
    let pausedNow = false,
        audioOffNow = false;



    const RES = {
        band: {
            top: 0,
            bottom: 0,
            side: 0
        },
        frames: []
    };
    const ban = {
        dead: false,
        misses: 0,
        key: '',
        plan: '',
        planBand: null,
        planFrames: null,
        state: 'hidden',
        shownAt: 0,
        lastCall: -Infinity,
        moment: '',
        winKey: '',
    };

    function hideBanners() {
        if (!ban.key) return;
        try {
            if (rule.banner === 'advanced') ad.hideAdvancedBanners();
            else ad.hideBanner();
        } catch (e) {}
        ban.key = '';
        ban.state = 'hidden';
    }

    function showBanners(key, momentId, now) {
        if (now - ban.lastCall < PG.showGapMs) return;
        if (ban.key) hideBanners();
        ban.lastCall = now;
        ban.key = key;
        ban.moment = momentId;
        ban.state = 'loading';
        ban.shownAt = now;
        try {
            if (rule.banner === 'advanced') ad.showAdvancedBanners(key);
            else ad.showBanner(key.slice(4), momentId);
        } catch (e) {
            ban.state = 'failed';
        }
    }

    function onBannerState(state) {
        if (!ban.key) return;
        if (state === 'shown') {
            if (ban.state !== 'shown') noteBanner(ban.moment, ban.key, true);
            ban.state = 'shown';
            ban.misses = 0;
        } else if (state === 'failed') {
            noteBanner(ban.moment, ban.key, false);
            ban.state = 'failed';
            ban.key = '';
            if (++ban.misses >= PG.failOff) {
                ban.dead = true;
                log('playgama banners off: they keep failing');
            }
        } else if (state === 'hidden' && ban.state === 'shown') {

        }
    }


    function choose(m, env) {
        const win = windowSize();
        if (!(win.w > 0 && win.h > 0)) return null;
        const max = Math.min(m.banners, PG.maxBanners);
        const clear = EDGE / env.s;

        if (rule.banner === 'advanced') {
            const tryKey = (k) => {
                const list = PLACEMENTS[k];
                if (!list || list.length > max) return null;
                const boxes = boxesOf(list, env, win);
                if (!boxes) return null;
                for (const b of boxes) b.clear = clear;
                const band = fit(boxes, m.room);
                return band ? {
                    key: k,
                    band,
                    frames: boxes.map(({
                        x,
                        y,
                        w,
                        h
                    }) => ({
                        x,
                        y,
                        w,
                        h
                    }))
                } : null;
            };

            if (ban.plan) {
                const keep = tryKey(ban.plan);
                if (keep) return keep;
            }
            for (const k of ORDER) {
                const r = tryKey(k);
                if (r) return r;
            }
            return null;
        }


        const strip = rule.strip == null ? 90 : rule.strip;
        if (!(strip > 0)) {

            return {
                key: 'std:bottom',
                band: {
                    top: 0,
                    bottom: 0,
                    side: 0
                },
                frames: []
            };
        }
        const w = rule.w || Math.max(1, win.w - 2);
        for (const edge of ['bottom', 'top']) {
            const f = edgeBand(edge, w, rule.h || strip, m.room, env.s, env.out);
            if (f) return {
                key: `std:${edge}`,
                band: f.band,
                frames: [f.frame]
            };
        }
        return null;
    }

    function update(m, env) {
        if (!B || !ad || rule.banner === 'none' || ban.dead) return null;
        const now = env ? env.now : nowMs();
        const want = !!(m && m.banners > 0 && m.room && env && env.s > 0 && env.rect);
        let pick = null;
        if (want) {
            const win = windowSize();
            const wk = `${win.w}x${win.h}`;
            if (wk !== ban.winKey) {
                ban.winKey = wk;
                ban.plan = '';
            }
            pick = choose(m, env);
        }
        if (!pick) {
            ban.plan = '';
            hideBanners();
            return null;
        }
        ban.plan = pick.key;
        RES.band.top = pick.band.top;
        RES.band.bottom = pick.band.bottom;
        RES.band.side = pick.band.side;
        RES.frames.length = 0;

        const young = PG.minAgeSec > 0 && m.age < PG.minAgeSec;
        if (m.covered || young) {
            hideBanners();
            return RES;
        }
        if (ban.key !== pick.key) showBanners(pick.key, m.id, now);
        else if (PG.refreshSec > 0 && ban.state === 'shown' && now - ban.shownAt >= PG.refreshSec * 1000) {
            const k = ban.key;
            hideBanners();
            showBanners(k, m.id, now);
        }
        if (ban.key && ban.state === 'shown')
            for (const f of pick.frames) RES.frames.push(f);
        return RES;
    }



    return {
        id: 'playgama',
        settings: PLAYGAMA_SETTINGS,

        init() {
            return bridgeUp().then((b) => {
                if (!b || !b.advertisement) return false;
                B = b;
                ad = b.advertisement;
                try {
                    pid = String((b.platform && b.platform.id) || '');
                } catch (e) {
                    pid = '';
                }
                const known = PG.platforms[pid];
                let bannerOk = false,
                    advOk = false;
                try {
                    bannerOk = !!ad.isBannerSupported;
                    advOk = !!ad.isAdvancedBannersSupported;
                } catch (e) {}
                rule = known ? { ...known
                } : {
                    banner: bannerOk ? 'standard' : 'none',
                    strip: 90
                };
                if (rule.banner === 'advanced' && !advOk) rule = bannerOk ? {
                    banner: 'standard',
                    strip: 90
                } : {
                    banner: 'none'
                };
                if (rule.banner === 'standard' && !bannerOk) rule = {
                    banner: 'none'
                };
                const EV = b.EVENT_NAME || {};
                try {
                    ad.on(EV.INTERSTITIAL_STATE_CHANGED || 'interstitial_state_changed', onInter);
                    ad.on(EV.REWARDED_STATE_CHANGED || 'rewarded_state_changed', onReward);
                    ad.on(EV.BANNER_STATE_CHANGED || 'banner_state_changed', (s) => {
                        if (rule.banner === 'standard') onBannerState(s);
                    });
                    ad.on(EV.ADVANCED_BANNERS_STATE_CHANGED || 'advanced_banners_state_changed', (s) => {
                        if (rule.banner === 'advanced') onBannerState(s);
                    });
                } catch (e) {
                    log('playgama: could not listen to ad states');
                    return false;
                }
                try {
                    if (typeof ad.setMinimumDelayBetweenInterstitial === 'function') ad.setMinimumDelayBetweenInterstitial(PG.interGapSec);
                } catch (e) {}
                try {
                    const P = b.platform;
                    P.on(EV.PAUSE_STATE_CHANGED || 'pause_state_changed', (v) => {
                        pausedNow = !!v;
                        platformHold(pausedNow, audioOffNow);
                    });
                    P.on(EV.AUDIO_STATE_CHANGED || 'audio_state_changed', (v) => {
                        audioOffNow = !v;
                        platformHold(pausedNow, audioOffNow);
                    });
                    audioOffNow = P.isAudioEnabled === false;
                    platformHold(pausedNow, audioOffNow);
                } catch (e) {}


                bridgeGameReady(b);
                readyAt = nowMs();
                try {
                    document.addEventListener('visibilitychange', () => {
                        if (document.hidden) sendBanners();
                    });
                } catch (e) {}
                log(`playgama on ${pid || '?'}: banners ${rule.banner}, interstitial ${ad.isInterstitialSupported ? 'yes' : 'no'}, rewarded ${ad.isRewardedSupported ? 'yes' : 'no'}`);
                return true;
            });
        },

        has(kind) {
            if (!ad) return false;
            try {
                if (kind === 'rewarded') return !!ad.isRewardedSupported;
                if (kind === 'interstitial') return !!ad.isInterstitialSupported;
            } catch (e) {}
            return false;
        },

        adblock() {
            if (!ad || typeof ad.checkAdBlock !== 'function') return Promise.resolve(false);
            return Promise.resolve(ad.checkAdBlock()).then((r) => !!r, () => false);
        },



        ready(kind) {
            if (!ad || inProgress()) return false;
            if (kind !== 'interstitial') return true;
            const now = nowMs();
            if (now - readyAt < PG.interFirstSec * 1000) return false;
            if (now - lastInterClose < PG.interGapSec * 1000) return false;
            if (now - lastRewardClose < PG.interAfterRewardSec * 1000) return false;
            return true;
        },

        video(kind, hooks = {}) {
            if (!ad) return Promise.resolve('error');
            if (inProgress()) return Promise.resolve('capped');
            return new Promise((resolve) => {
                job = {
                    kind,
                    hooks,
                    opened: false,
                    paid: false,
                    resolve,
                    t: 0
                };
                arm(12000);

                try {
                    if (kind === 'rewarded') ad.showRewarded(hooks.placement || 'reward');
                    else ad.showInterstitial(hooks.placement || 'postgame');
                } catch (e) {
                    finish('error');
                }
            });
        },

        update,
    };
}
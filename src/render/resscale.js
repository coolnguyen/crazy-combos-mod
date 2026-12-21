/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
































































import {
    deviceClass
} from '../game/device.js';
import {
    TIERS,
    ladderFor,
    nearestRung,
    qualityMode,
    setQualityMode,
    startRung,
    createQualityStats,
    statFrame,
    statTierChange,
    statStart,
} from './quality.js';






const CAPS = {
    desktop: {
        w: 1920,
        h: 1080
    },
    tablet: {
        w: 1600,
        h: 900
    },
    mobile: {
        w: 1280,
        h: 720
    },
};







const UI_CAPS = {
    desktop: {
        w: 2560,
        h: 1440
    },
    tablet: {
        w: 2560,
        h: 1440
    },
    mobile: {
        w: 2560,
        h: 1440
    },
};


const TYPE_STATES = {
    menu: true,
    cardPick: true,
    matchEnd: true,
    ready: true
};

const MEASURE = {
    fighting: true,
    spawning: true,
    roundEnd: true,
    tutorial: true
};
const WINDOW_S = 1.0;
const SLOW_DT = 1 / 42;
const DOWN_HOLD_S = 4;
const FAST_DT = 1 / 57;
const UP_HOLD_S = 6;
const COOLDOWN_S = 8;
const STALL_DT = 0.25;
const SETTLE_S = 0.75;
const GRACE_S = 3;
const UPGRADE_TRIAL_S = 8;
const BACKOFF_START = 15;
const BACKOFF_MAX = 120;
const URGENT_DT = 1 / 25;
const URGENT_HOLD_S = 2;



const BOT_SHED_GAP_S = 3;
const BOT_HOLD_S = 300;

export function createResScaler(canvas, game) {
    const view = (game && game.view) || {
        w: 1920,
        h: 1080
    };


    const BASE = {
        w: view.w,
        h: view.h
    };
    const cls = deviceClass();
    const cap = CAPS[cls] || CAPS.desktop;
    const CAP_AREA = cap.w * cap.h;
    const uiCap = UI_CAPS[cls] || UI_CAPS.desktop;
    const UI_AREA = uiCap.w * uiCap.h;
    const uiBase = {
        w: view.w,
        h: view.h
    };
    const box = {
        left: 0,
        top: 0,
        w: view.w,
        h: view.h
    };
    if (game) {
        game.frame = {
            x: 0,
            y: 0,
            w: BASE.w,
            h: BASE.h
        };
        if (!(game.viewGen > 0)) game.viewGen = 0;
    }
    let mode = qualityMode();
    let STEPS = ladderFor(cls, mode);
    const base = {
        w: view.w,
        h: view.h,
        cssW: view.w,
        cssH: view.h
    };
    const start = mode === 'auto' ? startRung(STEPS, cls) : {
        rung: 0,
        why: {
            src: 'manual',
            probe: 0
        }
    };
    let step = start.rung;
    const stats = createQualityStats();
    let lastMean = 0;
    let tier = -1;
    let acc = 0,
        n = 0,
        settle = SETTLE_S,
        fastFor = 0,
        slowFor = 0,
        urgentFor = 0;
    const win = [];
    let lastMap = null,
        wasAway = false;
    let lastChangeAt = -1e9;
    if (typeof window !== 'undefined' && window && window.addEventListener) {
        try {
            window.addEventListener('focus', () => {
                wasAway = true;
            });
        } catch (e) {}
    }
    let lastUpAt = -1e9,
        upBlockUntil = 0,
        backoff = BACKOFF_START;
    let pending = -1;
    let fightT = 0;
    let floorSlow = 0;
    let lastShedAt = -1e9;

    let ui = null,
        uiCtx = null,
        uiShown = false;

    function applyScale(why) {
        const R = STEPS[step];
        const q = R.s;
        if (R.t !== tier) {
            if (tier >= 0) statTierChange(stats, tier, R.t, q, lastMean > 0 ? 1 / lastMean : 0, why || 'slow');
            tier = R.t;
            game.q = TIERS[tier];
            game.qTier = tier;
            if (game.audio && game.audio.setVoiceCap) {
                try {
                    game.audio.setVoiceCap(game.q.voices);
                } catch (e) {}
            }
        }
        const bw = Math.max(1, Math.round(base.w * q));
        const bh = Math.max(1, Math.round(base.h * q));


        if (canvas.width !== bw) canvas.width = bw;
        if (canvas.height !== bh) canvas.height = bh;
        game.pixelScale = canvas.width / view.w;
        if (game.camera) game.camera.pixelScale = game.pixelScale;
        game.renderScale = q;
        settle = Math.max(settle, SETTLE_S);
        acc = 0;
        n = 0;
        win.length = 0;
        fastFor = 0;
        slowFor = 0;
        urgentFor = 0;
    }







    function reshape(devW, devH) {
        const a = devW / devH;
        let vw = BASE.w,
            vh = BASE.h;
        if (a >= BASE.w / BASE.h) vw = Math.max(BASE.w, Math.round(BASE.h * a));
        else vh = Math.max(BASE.h, Math.round(BASE.w / a));
        if (vw === view.w && vh === view.h) return;
        view.w = vw;
        view.h = vh;
        if (game) {
            const fr = game.frame || (game.frame = {
                x: 0,
                y: 0,
                w: BASE.w,
                h: BASE.h
            });
            fr.w = BASE.w;
            fr.h = BASE.h;
            fr.x = (vw - BASE.w) / 2;
            fr.y = (vh - BASE.h) / 2;
            game.viewGen = (game.viewGen | 0) + 1;
        }
    }


    function place(el) {
        const st = el.style;
        st.left = `${box.left}px`;
        st.top = `${box.top}px`;
        st.width = `${box.w}px`;
        st.height = `${box.h}px`;
        st.transform = 'none';
    }

    function fit() {
        const iw = window.innerWidth,
            ih = window.innerHeight;

        if (!(iw > 0 && ih > 0)) return;
        const dev = window.devicePixelRatio > 0 ? window.devicePixelRatio : 1;



        const devW = Math.max(1, Math.floor(iw * dev));

        const strip = game && game.adTopPx > 0 ? game.adTopPx : 0;
        const devTop = Math.min(Math.round(strip * dev), Math.floor(ih * dev / 2));
        const devH = Math.max(1, Math.floor(ih * dev) - devTop);
        reshape(devW, devH);
        const cssW = devW / dev;
        const cssH = devH / dev;
        box.w = cssW;
        box.h = cssH;
        box.left = 0;
        box.top = devTop / dev;


        const dpr = Math.min(dev, Math.sqrt(CAP_AREA / (cssW * cssH)));
        base.w = Math.max(1, Math.round(cssW * dpr));
        base.h = Math.max(1, Math.round(cssH * dpr));
        base.cssW = cssW;
        base.cssH = cssH;
        const uiK = Math.min(1, Math.sqrt(UI_AREA / (devW * devH)));
        uiBase.w = Math.max(1, Math.round(devW * uiK));
        uiBase.h = Math.max(1, Math.round(devH * uiK));
        place(canvas);
        if (ui) place(ui);
        applyScale();
    }


    function sample(dt, state) {
        statFrame(stats, dt, state, tier, api);




        const away = typeof document !== 'undefined' && !!document && !!document.hidden;
        if (!MEASURE[state] || away) {
            acc = 0;
            n = 0;
            win.length = 0;
            fastFor = 0;
            slowFor = 0;
            urgentFor = 0;
            if (away) wasAway = true;
            if (pending >= 0 && !MEASURE[state]) {
                const up = pending < step;
                if (up) lastUpAt = fightT;
                step = pending;
                pending = -1;
                lastChangeAt = fightT;
                applyScale(up ? 'fast' : 'slow');
            }
            return;
        }
        if (wasAway) {
            wasAway = false;
            settle = Math.max(settle, GRACE_S);
        }

        const mp = game && game.map;
        if (mp !== lastMap) {
            lastMap = mp;
            settle = Math.max(settle, GRACE_S);
            acc = 0;
            n = 0;
            win.length = 0;
        }
        if (pending >= 0) return;
        if (!(dt > 0) || dt > STALL_DT) return;
        fightT += dt;
        if (settle > 0) {
            settle -= dt;
            return;
        }
        acc += dt;
        n++;
        win.push(dt);
        if (acc < WINDOW_S) return;
        win.sort((a, b) => a - b);
        const med = win[win.length >> 1];
        const span = acc;
        lastMean = acc / n;
        acc = 0;
        n = 0;
        win.length = 0;
        const now = fightT;


        if (med > SLOW_DT && step === STEPS.length - 1 && state !== 'tutorial') floorSlow += span;
        if (med > SLOW_DT) {
            fastFor = 0;
            slowFor += span;
            urgentFor = med > URGENT_DT ? urgentFor + span : 0;
            if (step < STEPS.length - 1 && now - lastChangeAt >= COOLDOWN_S) {
                if (urgentFor >= URGENT_HOLD_S || slowFor >= DOWN_HOLD_S) {
                    if (now - lastUpAt < UPGRADE_TRIAL_S) {
                        backoff = Math.min(BACKOFF_MAX, backoff * 2);
                        upBlockUntil = now + backoff;
                    }
                    if (urgentFor >= URGENT_HOLD_S) {
                        lastUpAt = -1e9;
                        step++;
                        lastChangeAt = now;
                        applyScale('urgent');
                    } else {
                        pending = step + 1;
                    }
                    slowFor = 0;
                    urgentFor = 0;
                }
            }
        } else if (med < FAST_DT) {
            slowFor = 0;
            urgentFor = 0;
            fastFor += span;
            if (step > 0 && fastFor >= UP_HOLD_S && now >= upBlockUntil) {
                pending = step - 1;
                fastFor = 0;
            }
        } else {
            fastFor = 0;
            slowFor = 0;
            urgentFor = 0;
        }
    }

    function ensureUi() {
        if (ui) return uiCtx;
        if (typeof document === 'undefined' || !canvas.parentNode) return null;
        ui = document.createElement('canvas');
        ui.id = 'ui';
        const st = ui.style;
        st.position = 'absolute';
        st.pointerEvents = 'none';
        st.display = 'none';
        place(ui);
        canvas.parentNode.insertBefore(ui, canvas.nextSibling);
        uiCtx = ui.getContext('2d');
        return uiCtx;
    }







    function uiTarget(state) {
        const small = STEPS[step].s < 1;


        const typed = !!TYPE_STATES[state] || !!(game && game.uiLayer);


        const tip = state === 'fighting' && !!(game && game.firstTip);
        const want = typed ? (small || uiBase.w > base.w) : (state === 'tutorial' || tip) && small;
        if (!want) {
            if (uiShown) {
                ui.style.display = 'none';
                uiShown = false;
            }
            return null;
        }
        const c = ensureUi();
        if (!c) return null;
        const bw = typed ? uiBase.w : base.w,
            bh = typed ? uiBase.h : base.h;
        if (ui.width !== bw) ui.width = bw;
        if (ui.height !== bh) ui.height = bh;
        if (!uiShown) {
            ui.style.display = '';
            uiShown = true;
        }
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
        c.clearRect(0, 0, ui.width, ui.height);
        const pk = ui.width / view.w;
        c.setTransform(pk, 0, 0, pk, 0, 0);
        return c;
    }








    function shed(why = 'bot') {
        if (mode !== 'auto' || step >= STEPS.length - 1) return false;
        upBlockUntil = Math.max(upBlockUntil, fightT + BOT_HOLD_S);
        if (fightT - lastShedAt < BOT_SHED_GAP_S) return true;
        lastShedAt = fightT;
        pending = -1;
        lastUpAt = -1e9;
        step++;
        lastChangeAt = fightT;
        applyScale(why);
        return true;
    }







    function setMode(m, why = 'manual') {
        setQualityMode(m);
        const next = qualityMode();
        if (next === mode) return;
        const cur = STEPS[step];
        mode = next;
        STEPS = ladderFor(cls, mode);
        step = mode === 'auto' ? nearestRung(STEPS, cur.t, cur.s) : nearestRung(STEPS, STEPS[0].t, cur.s);
        pending = -1;
        lastUpAt = -1e9;
        upBlockUntil = 0;
        backoff = BACKOFF_START;
        applyScale(why);
    }

    const api = {
        fit,
        sample,
        uiTarget,
        setMode,
        shed,
        get scale() {
            return STEPS[step].s;
        },

        get tier() {
            return STEPS[step].t;
        },
        get rung() {
            return step;
        },
        get rungs() {
            return STEPS.length;
        },
        get pendingRung() {
            return pending;
        },

        uiOverlay() {
            return uiShown ? uiCtx : null;
        },

        get floorSlow() {
            return floorSlow;
        },

        get fps() {
            return lastMean > 0 ? 1 / lastMean : 0;
        },
        get mode() {
            return mode;
        },
        get device() {
            return cls;
        },

        get cssScale() {
            return base.cssW / view.w;
        },
    };

    api.reportStart = () => statStart(api, start.why);
    return api;
}
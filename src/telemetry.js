/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















import {
    track,
    setTrackObserver,
    flush,
    amend
} from './analytics.js';
import {
    lastDevice
} from './core/pad.js';
import {
    isTouch
} from './game/device.js';
import {
    rungIndexFromSeed
} from './game/botladder.js';
import {
    arm
} from './game/splits.js';
import {
    arenaOn
} from './render/arenaview.js';
import {
    ltmProps
} from './game/ltm.js';

const SLOW_S = 1 / 30;
const LATE_MS = 150;

const T = {
    on: false,
    game: null,

    b: {
        frames: 0,
        time: 0,
        slow: 0,
        worst: 0,
        rttN: 0,
        rttS: 0,
        rttQ: 0,
        late: 0,
        rs: 0
    },
    battleKey: '',
    battleT: 1e15,

    tut: {
        frames: 0,
        time: 0,
        slow: 0,
        tier: 0
    },

    inMatch: false,
    inp: {
        kb: 0,
        pad: 0,
        touch: 0
    },
    hiddenAt: 0,
    tutPanel: null,
    fsOn: -1,
    escAt: 0,
};

const TIER = ['high', 'medium', 'low'];




export function teleFrame(dt, state, tier) {
    if (!T.on || !(dt > 0) || dt > 0.5) return;
    if (state === 'fighting') {
        const b = T.b;
        b.frames++;
        b.time += dt;
        if (dt > SLOW_S) b.slow++;
        if (dt > b.worst) b.worst = dt;
        const d = lastDevice();
        if (d === 'pad') T.inp.pad++;
        else if (touchDev) T.inp.touch++;
        else T.inp.kb++;
    } else if (state === 'tutorial') {
        const u = T.tut;
        u.frames++;
        u.time += dt;
        if (dt > SLOW_S) u.slow++;
        u.tier = tier | 0;
    }
}
let touchDev = false;



export function teleRtt(ms) {
    if (!T.on || !(ms >= 0) || ms > 10000) return;
    const b = T.b;
    b.rttN++;
    b.rttS += ms;
    b.rttQ += ms * ms;
}





export function teleSnap(prev, at) {
    if (!T.on || !(prev >= T.battleT)) return;
    const g = T.game;
    if (!g || g.state !== 'fighting') return;
    if (at - prev > LATE_MS) T.b.late++;
}

export function teleResync() {
    if (T.on) T.b.rs++;
}



function netOf(game) {
    return game && game.net;
}

function lbOf(game) {
    const n = netOf(game);
    return n && (n.startLb === 1 || n.startLb === 2) ? n.startLb : 0;
}


export function dmField(game) {
    const d = game && game.map && game.map.daily;
    return d && typeof d.id === 'string' ? d.id : undefined;
}


export function teleState(m, s) {
    if (!T.on || s !== 'fighting' || !m) return;
    try {
        const key = (m.startedAt || 0) + ':' + (m.round | 0);
        if (key === T.battleKey) return;
        T.battleKey = key;
        T.battleT = typeof performance !== 'undefined' ? performance.now() : 0;
        const b = T.b;
        b.frames = 0;
        b.time = 0;
        b.slow = 0;
        b.worst = 0;
        b.rttN = 0;
        b.rttS = 0;
        b.rttQ = 0;
        b.late = 0;
        b.rs = 0;
        const game = m.game;
        track('battle_start', {
            n: m.round | 0,
            map: (game && game.map && game.map.name) || '',
            dm: dmField(game),
            intro: m.intro | 0,
            ...ltmProps(m.ltm || ''),
            lb: lbOf(game),

            pk: netOf(game) && netOf(game).startPk === 2 ? 2 : undefined,
        });
    } catch (e) {}
}



function botMatch(net) {
    return !!net && (net.startLb === 1 || net.startLb === 2 || !!net.vsBot);
}


export function battleFields(m) {
    const out = {};
    if (!T.on) return out;
    try {
        const b = T.b;
        const game = m && m.game;
        if (b.frames > 0 && b.time > 0) {
            out.fps = Math.round(b.frames / b.time);
            out.slow = Math.round((100 * b.slow) / b.frames);
            out.worst = Math.round(b.worst * 1000);
        }
        out.tier = TIER[(game && game.qTier) | 0] || 'high';
        if (arenaOn()) out.av = 1;
        const net = netOf(game);
        if (game && game.online && net && !net.pocket) {
            if (b.rttN > 0) {
                const mean = b.rttS / b.rttN;
                out.ping = Math.round(mean);
                out.jit = Math.round(Math.sqrt(Math.max(0, b.rttQ / b.rttN - mean * mean)));
            }
            out.late = b.late;
            out.rs = b.rs;
        }
        if (botMatch(net)) {
            out.lb = lbOf(game);
            try {
                out.bd = rungIndexFromSeed(net.seed >>> 0);
            } catch (e) {}
            out.ease = net.eased ? 1 : 0;
            let wt = 0;
            try {
                const w = arm('wr');
                wt = w === 'w75' ? 75 : w === 'w50' ? 50 : 0;
            } catch (e) {
                wt = 0;
            }
            out.wt = wt;
        }
    } catch (e) {}
    return out;
}




export function matchEndFields() {
    const out = {};
    if (!T.on) return out;
    const i = T.inp;
    const n = i.kb + i.pad + i.touch;
    if (n > 0) out.inp = i.pad >= i.kb && i.pad >= i.touch ? 'pad' : i.touch >= i.kb ? 'touch' : 'kb';
    return out;
}

const ST = {
    fighting: 'fight',
    cardPick: 'pick',
    spawning: 'spawn',
    roundEnd: 'between',
    paused: 'fight'
};







export function matchQuit(game, why) {
    if (!T.on || !T.inMatch) return;
    T.inMatch = false;
    try {
        game = game || T.game;
        const m = game && game.match;
        const net = netOf(game);
        const me = net && net.slot >= 0 ? net.slot : 0;
        const pts = m && Array.isArray(m.points) ? m.points : [];
        let best = 0;
        for (let s = 0; s < pts.length; s++)
            if (s !== me) best = Math.max(best, pts[s] | 0);
        track('match_quit', {
            why,
            st: (m && ST[m.state]) || 'between',
            n: m ? m.round | 0 : 0,
            pts: (pts[me] | 0) + '-' + best,
            bs: m && m.battleAt && m.state === 'fighting' ? Math.round((Date.now() - m.battleAt) / 1000) : 0,
            map: (game && game.map && game.map.name) || '',
            dm: dmField(game),
            lb: lbOf(game),
            intro: m ? m.intro | 0 : 0,
            ...ltmProps((m && m.ltm) || ''),
            mode: (m && m.meta && m.meta.mode) || (game && game.online ? 'ffa' : 'local'),
            online: game && game.online ? 1 : 0,
        });
    } catch (e) {}
}




export function tutPerf() {
    const u = T.tut;
    if (!T.on || !(u.frames > 0) || !(u.time > 0)) return {};
    return {
        fps: Math.round(u.frames / u.time),
        slow: Math.round((100 * u.slow) / u.frames),
        tier: TIER[u.tier] || 'high',
    };
}


export function tutPanelOpen(co) {
    T.tutPanel = co || null;
}


export function tutPanel(pick, secs) {
    if (!T.on || !T.tutPanel) return;
    T.tutPanel = null;
    track('tut_panel', {
        pick,
        s: Math.round((secs || 0) * 10) / 10
    });
}



function observe(name) {
    if (name === 'match_start') {
        T.inMatch = true;
        T.inp.kb = T.inp.pad = T.inp.touch = 0;
    } else if (name === 'match_end') {
        T.inMatch = false;
    } else if (name === 'tutorial_start' || name === 'tut_start') {
        T.tut.frames = 0;
        T.tut.time = 0;
        T.tut.slow = 0;
    }
}

function fullscreenNow() {
    try {
        if (document.fullscreenElement || document.webkitFullscreenElement) return 1;

        const sw = screen.width,
            sh = screen.height;
        return sw > 0 && innerWidth >= sw - 2 && innerHeight >= sh - 2 ? 1 : 0;
    } catch (e) {
        return 0;
    }
}





export function startTelemetry(game) {
    if (T.on) return;
    try {
        T.on = true;
        T.game = game;
        touchDev = !!isTouch();
        setTrackObserver(observe);


        if (game && game.events && typeof game.events.on === 'function') {
            game.events.on('dm_miss', (e) => {
                const net = netOf(game);
                track('dm_miss', {
                    i: e ? e.index | 0 : 0,
                    id: (e && e.id) || '',
                    host: !net || net.slot === 0 ? 1 : 0
                });
            });


            game.events.on('map_late', (e) => {
                const net = netOf(game);
                track('map_late', {
                    i: e ? e.index | 0 : 0,
                    ok: e && e.ok ? 1 : 0,
                    ms: e ? Math.max(0, Math.round(e.ms) || 0) : 0,
                    st: String((e && e.state) || '').slice(0, 12),
                    host: !net || net.slot === 0 ? 1 : 0,
                });
            });
        }
        if (typeof addEventListener !== 'function') return;


        addEventListener('pagehide', () => {
            try {
                if (T.inMatch) {
                    matchQuit(game, T.hiddenAt ? 'hidden' : 'pagehide');
                    flush(true);
                }
                if (T.tutPanel) {
                    tutPanel('closed', T.tutPanel.choice ? T.tutPanel.choice.t : 0);
                    flush(true);
                }
            } catch (e) {}
        });
        addEventListener('visibilitychange', () => {
            try {
                T.hiddenAt = document.visibilityState === 'hidden' ? Date.now() : 0;
            } catch (e) {}
        });

        addEventListener('keydown', (e) => {
            if (e && e.key === 'Escape') T.escAt = Date.now();
        }, true);
        const fsCheck = () => {
            const on = fullscreenNow();
            if (on === T.fsOn) return;
            const first = T.fsOn < 0;
            T.fsOn = on;
            if (first) return;
            const why = !on && Date.now() - T.escAt < 1500 ? 'esc' : on ? 'enter' : 'exit';
            track('fs', {
                on,
                why
            });
        };
        addEventListener('resize', fsCheck);
        try {
            document.addEventListener('fullscreenchange', fsCheck);
        } catch (e) {}
        fsCheck();

        const cv = game && game.canvas;
        if (cv && cv.addEventListener) {
            cv.addEventListener('contextlost', () => track('error', {
                kind: 'ctx',
                msg: 'canvas context lost',
                where: 'canvas'
            }));
            cv.addEventListener('webglcontextlost', () => track('error', {
                kind: 'webgl',
                msg: 'webgl context lost',
                where: 'canvas'
            }));
        }
    } catch (e) {}
}






export function teleFirstFrame() {
    if (!T.on || T.fpfDone) return;
    T.fpfDone = true;
    try {
        const ms = Math.round(typeof performance !== 'undefined' ? performance.now() : 0);
        if (!amend('boot', {
                fpf: ms
            })) track('fpf', {
            ms
        });
    } catch (e) {}
}


export function _tele() {
    return T;
}
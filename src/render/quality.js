/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












































import {
    track,
    trackOnce
} from '../analytics.js';
import {
    teleFrame
} from '../telemetry.js';
import {
    saveGet,
    saveSet
} from '../save.js';
import {
    isPlaygama
} from '../platform.js';
import {
    noteFpsFrame
} from '../game/fpsprompt.js';
import {
    takeHitchStats,
    hitchLine
} from './hitch.js';

export const HIGH = 0,
    MEDIUM = 1,
    LOW = 2;
export const TIER_NAMES = ['HIGH', 'MEDIUM', 'LOW'];
const TIER_IDS = ['high', 'medium', 'low'];



export const TIERS = [{
        tier: HIGH,
        id: 'high',
        backEvery: 1,
        backRes: 1,
        pKeep: 1,
        trailPasses: 2,
        haloMax: 24,
        glowMid: true,
        flashFills: 2,
        streakCore: true,
        tracerBands: 4,
        tracerCore: true,
        voices: 24,
        slabsInBack: false,
        backBands: 1,
        killVignette: true,
    },
    {
        tier: MEDIUM,
        id: 'medium',
        backEvery: 2,
        backRes: 1,
        pKeep: 0.6,
        trailPasses: 1,
        haloMax: 8,
        glowMid: true,
        flashFills: 2,
        streakCore: true,
        tracerBands: 4,
        tracerCore: false,
        voices: 18,
        slabsInBack: false,
        backBands: 1,
        killVignette: true,
    },
    {
        tier: LOW,
        id: 'low',
        backEvery: 3,
        backRes: 0.7,
        pKeep: 0.35,
        trailPasses: 0,
        haloMax: 0,
        glowMid: false,
        flashFills: 1,
        streakCore: false,
        tracerBands: 2,
        tracerCore: false,
        voices: 12,
        slabsInBack: true,
        backBands: 3,
        killVignette: false,
    },
];


export function qOf(game) {
    return (game && game.q) || TIERS[HIGH];
}




const SCALES = {
    desktop: [1, 0.9, 0.8, 0.7, 0.6],
    tablet: [1, 0.9, 0.8, 0.7, 0.6, 0.5],
    mobile: [1, 0.9, 0.8, 0.7, 0.6, 0.5],
};

const LOW_EXTRA = {
    desktop: [0.5, 0.42],
    tablet: [],
    mobile: []
};











export function ladderFor(cls, mode) {
    const sc = SCALES[cls] || SCALES.desktop;
    const all = sc.concat(LOW_EXTRA[cls] || []);
    if (mode === 'high') return sc.map((s) => ({
        t: HIGH,
        s
    }));
    if (mode === 'medium') return sc.map((s) => ({
        t: MEDIUM,
        s
    }));
    if (mode === 'low') return all.map((s) => ({
        t: LOW,
        s
    }));
    const L = [{
        t: HIGH,
        s: all[0]
    }, {
        t: HIGH,
        s: all[1]
    }, {
        t: MEDIUM,
        s: all[1]
    }];
    for (let i = 2; i <= 3 && i < all.length; i++) L.push({
        t: MEDIUM,
        s: all[i]
    });
    for (let i = 3; i < all.length; i++) L.push({
        t: LOW,
        s: all[i]
    });
    return L;
}


export function nearestRung(ladder, t, s) {
    let best = 0,
        bd = 1e9;
    for (let i = 0; i < ladder.length; i++) {
        const r = ladder[i];
        const d = Math.abs(r.t - t) * 10 + Math.abs(r.s - s);
        if (d < bd) {
            bd = d;
            best = i;
        }
    }
    return best;
}


const MODES = {
    auto: 1,
    high: 1,
    medium: 1,
    low: 1
};
const KEY_MODE = 'br_quality';



const KEY_AUTO = 'br_quality_auto2';
const AUTO_TTL_MS = 7 * 86400e3;
const SAVE_MIN_FPS = 45;
const SAVE_MAX_SLOW = 15;

function urlParam(k) {
    try {
        return typeof location === 'undefined' ? null : new URLSearchParams(location.search).get(k);
    } catch (e) {
        return null;
    }
}

export function lsGet(k) {
    if (isPlaygama()) {
        try {
            return saveGet(k);
        } catch (e) {
            return null;
        }
    }
    try {
        return typeof localStorage === 'undefined' ? null : localStorage.getItem(k);
    } catch (e) {
        return null;
    }
}
export function lsSet(k, v) {
    if (isPlaygama()) {
        try {
            saveSet(k, v);
        } catch (e) {}
        return;
    }
    try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(k, v);
    } catch (e) {}
}

let urlMode = null; {
    const u = String(urlParam('quality') || '').toLowerCase();
    if (MODES[u]) urlMode = u;
}


export function qualityMode() {
    if (urlMode) return urlMode;
    const s = lsGet(KEY_MODE);
    return s && MODES[s] ? s : 'auto';
}


export function setQualityMode(m) {
    if (!MODES[m]) return;
    urlMode = null;
    lsSet(KEY_MODE, m);
}

export const QUALITY_CYCLE = ['auto', 'high', 'medium', 'low'];


function savedAuto() {
    try {
        const o = JSON.parse(lsGet(KEY_AUTO) || 'null');
        if (!o || typeof o.t !== 'number' || typeof o.s !== 'number') return null;
        if (!(Date.now() - (o.at || 0) < AUTO_TTL_MS)) return null;
        return o;
    } catch (e) {
        return null;
    }
}
export function saveAuto(t, s) {
    lsSet(KEY_AUTO, JSON.stringify({
        t,
        s,
        at: Date.now()
    }));
}










let probeMs = -1;
export function bootProbe() {
    if (probeMs >= 0) return probeMs;
    probeMs = 0;
    try {
        if (typeof document === 'undefined') return probeMs;
        const cv = document.createElement('canvas');
        cv.width = 960;
        cv.height = 540;
        const c = cv.getContext('2d');
        if (!c) return probeMs;
        const runs = [];
        let sink = 0;
        for (let r = 0; r < 4; r++) {
            const t0 = performance.now();
            for (let k = 0; k < 10; k++) {
                c.globalCompositeOperation = k & 1 ? 'lighter' : 'source-over';
                c.globalAlpha = 0.25;
                c.fillStyle = k & 1 ? '#3aa0ff' : '#ff5a36';
                c.fillRect(0, 0, 960, 540);
            }
            c.globalCompositeOperation = 'source-over';
            for (let k = 0; k < 60; k++) {
                c.beginPath();
                c.arc((k * 37) % 960, (k * 53) % 540, 8 + (k % 30), 0, 6.283);
                c.fill();
            }
            c.globalAlpha = 1;
            c.drawImage(cv, 0, 0, 960, 540, -12, -6, 984, 552);
            for (let k = 0; k < 20000; k++) sink = (sink + Math.sqrt(k * 1.5)) % 1e6;
            c.getImageData(0, 0, 1, 1);
            runs.push(performance.now() - t0);
        }
        runs.shift();
        runs.sort((a, b) => a - b);
        probeMs = runs[1] + (sink < 0 ? 1 : 0);
        cv.width = 0;
        cv.height = 0;
    } catch (e) {
        probeMs = 0;
    }
    return probeMs;
}






let softGpu = null;
let gpuName = '';
export function softwareGpu() {
    if (softGpu !== null) return softGpu;
    softGpu = false;
    try {
        if (typeof document === 'undefined') return softGpu;
        const cv = document.createElement('canvas');
        const gl = cv.getContext('webgl') || cv.getContext('experimental-webgl');
        if (!gl) {
            softGpu = true;
            gpuName = 'none';
            return softGpu;
        }
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || '');
        softGpu = /swiftshader|basic render|llvmpipe|software|softpipe/i.test(name);
        gpuName = name.slice(0, 60);
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
    } catch (e) {
        softGpu = false;
    }
    return softGpu;
}






export function startRung(ladder, cls) {
    const why = {
        src: 'probe',
        probe: 0
    };
    const forced = parseInt(urlParam('qstart'), 10);
    if (forced >= 0) {
        why.src = 'url';
        return {
            rung: Math.min(ladder.length - 1, forced),
            why
        };
    }


    const sv = savedAuto();
    if (sv) {
        why.src = 'saved';
        return {
            rung: Math.max(0, nearestRung(ladder, sv.t, sv.s) - 1),
            why
        };
    }
    const ms = bootProbe();
    const soft = softwareGpu();
    why.probe = Math.round(ms * 10) / 10;
    why.soft = soft ? 1 : 0;






    let t = HIGH,
        s = 1;
    if (soft) {
        if (ms > 20) {
            t = LOW;
            s = 0.5;
        } else if (ms > 10) {
            t = LOW;
            s = 0.6;
        } else if (ms > 5) {
            t = LOW;
            s = 0.7;
        } else {
            t = MEDIUM;
            s = 0.8;
        }
    } else if (ms > 45) {
        t = LOW;
        s = 0.7;
    } else if (ms > 30) {
        t = MEDIUM;
        s = 0.9;
    }

    let floor = 0;
    try {
        const cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 4;
        const mem = (typeof navigator !== 'undefined' && navigator.deviceMemory) || 8;
        if (cores <= 2 || mem <= 2) floor = Math.max(floor, nearestRung(ladder, MEDIUM, 0.9));
    } catch (e) {}
    if (cls === 'mobile') floor = Math.max(floor, 1);
    return {
        rung: Math.max(floor, nearestRung(ladder, t, s)),
        why
    };
}


const FIGHT = {
    fighting: true,
    spawning: true,
    roundEnd: true
};

export function createQualityStats() {
    const st = {
        frames: 0,
        time: 0,
        slow: 0,
        tierT: [0, 0, 0],
        changes: 0,
        startTier: -1,
        prevState: '',
    };
    return st;
}


export function statFrame(st, dt, state, tier, res) {
    teleFrame(dt, state, tier);
    noteFpsFrame(dt, state, res.mode, tier);
    if (FIGHT[state] && dt > 0 && dt < 0.5) {
        st.frames++;
        st.time += dt;
        if (dt > 1 / 30) st.slow++;
        st.tierT[tier] += dt;
    }
    if (state === 'matchEnd' && st.prevState !== 'matchEnd') flushMatch(st, res, 'end');
    st.prevState = state;
}

function flushMatch(st, res, why) {

    try {
        const h = takeHitchStats();
        if (h) track('hitch', { ...h,
            tier: TIER_IDS[res.tier],
            dev: res.device
        });
    } catch (e) {}
    if (st.frames < 120 || !(st.time > 0)) {
        resetMatch(st);
        return;
    }
    try {
        const nav = typeof navigator !== 'undefined' ? navigator : {};
        let settled = 0;
        for (let i = 1; i < 3; i++)
            if (st.tierT[i] > st.tierT[settled]) settled = i;
        track('perf', {
            tier: TIER_IDS[res.tier],
            most: TIER_IDS[settled],
            s: Math.round(res.scale * 100),
            fps: Math.round(st.frames / st.time),
            slow: Math.round((100 * st.slow) / st.frames),
            secs: Math.round(st.time),
            mode: res.mode,
            chg: st.changes,
            dev: res.device,
            cores: nav.hardwareConcurrency || 0,
            mem: nav.deviceMemory || 0,
            why,
        });
    } catch (e) {}


    if (res.mode === 'auto') {
        const fps = st.frames / st.time,
            slow = (100 * st.slow) / st.frames;
        if ((fps >= SAVE_MIN_FPS && slow <= SAVE_MAX_SLOW) || res.rung === res.rungs - 1) saveAuto(res.tier, res.scale);
    }
    resetMatch(st);
}

function resetMatch(st) {
    st.frames = 0;
    st.time = 0;
    st.slow = 0;
    st.tierT[0] = st.tierT[1] = st.tierT[2] = 0;
    st.changes = 0;
}

export function statTierChange(st, from, to, scale, fps, why) {
    st.changes++;
    try {
        track('q_change', {
            from: TIER_IDS[from],
            to: TIER_IDS[to],
            s: Math.round(scale * 100),
            fps: Math.round(fps),
            why
        });
    } catch (e) {}
}


function deviceFields() {
    const out = {};
    try {
        softwareGpu();
        out.gpu = softGpu ? 'sw' : gpuName;
        out.dpr = typeof devicePixelRatio === 'number' ? Math.round(devicePixelRatio * 100) / 100 : 1;
        const cv = typeof document !== 'undefined' && document.getElementById && document.getElementById('game');
        if (cv) {
            out.cw = cv.width;
            out.ch = cv.height;
        }
    } catch (e) {}
    return out;
}

export function statStart(res, why) {
    try {
        trackOnce('q_start', {
            tier: TIER_IDS[res.tier],
            s: Math.round(res.scale * 100),
            mode: res.mode,
            src: why.src,
            probe: why.probe,
            soft: why.soft || 0,
            dev: res.device,
            ...deviceFields(),
        });
    } catch (e) {}
}


const OVERLAY = urlParam('perf') === '1';
const _ov = {
    t: 0,
    n: 0,
    acc: 0,
    worst: 0,
    fps: 0,
    ms: 0,
    worstMs: 0,
    line: ''
};


export function renderPerfOverlay(game, ctx) {
    if (!OVERLAY || !ctx || !game || !game.res) return;
    const dt = (game.time && game.time.realDt) || 0;
    _ov.n++;
    _ov.acc += dt;
    if (dt > _ov.worst) _ov.worst = dt;
    _ov.t += dt;
    const r = game.res;
    if (_ov.t >= 0.5 || !_ov.line) {
        _ov.fps = _ov.acc > 0 ? _ov.n / _ov.acc : 0;
        _ov.ms = _ov.n ? (1000 * _ov.acc) / _ov.n : 0;
        _ov.worstMs = _ov.worst * 1000;
        _ov.t = 0;
        _ov.n = 0;
        _ov.acc = 0;
        _ov.worst = 0;
        _ov.hitch = hitchLine();
        _ov.line = `${_ov.fps.toFixed(0)} fps  ${_ov.ms.toFixed(1)} ms (worst ${_ov.worstMs.toFixed(0)})  ` +
            `${TIER_NAMES[r.tier]} ${Math.round(r.scale * 100)}%  rung ${r.rung + 1}/${r.rungs}  ${r.mode.toUpperCase()}` +
            `${r.pendingRung >= 0 ? `  → ${r.pendingRung + 1}` : ''}  ${game.canvas ? game.canvas.width + '×' + game.canvas.height : ''}`;
    }

    const cw = ctx.canvas && ctx.canvas.width;
    const pk = cw > 0 ? cw / ((game.view && game.view.w) || 1920) : (game.pixelScale || 1);
    ctx.setTransform(pk, 0, 0, pk, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const w = ctx.measureText(_ov.line).width;
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.fillRect(8, (game.view ? game.view.h : 1080) - 38, w + 16, 30);
    ctx.fillStyle = _ov.fps >= 50 ? '#7dff9a' : _ov.fps >= 30 ? '#ffd166' : '#ff6b6b';
    ctx.fillText(_ov.line, 16, (game.view ? game.view.h : 1080) - 33);

    if (_ov.hitch) {
        const hw = ctx.measureText(_ov.hitch).width;
        ctx.fillStyle = 'rgba(0,0,0,0.62)';
        ctx.fillRect(8, (game.view ? game.view.h : 1080) - 72, hw + 16, 30);
        ctx.fillStyle = '#ffb36b';
        ctx.fillText(_ov.hitch, 16, (game.view ? game.view.h : 1080) - 67);
    }
    ctx.textBaseline = 'alphabetic';
}
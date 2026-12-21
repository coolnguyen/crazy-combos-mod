/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























const HITCH_MS = 50;
const HITCH_X = 2.5;
const EVENT_WINDOW = 1000;
const IGNORE_MS = 3000;
const GRACE_MS = 1000;
const WARM_FRAMES = 60;
const RING = 60;
const MAX_TAGS = 3;

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());


const cur = {
    bake: 0,
    save: 0
};
const prev = {
    js: 0,
    sim: 0,
    draw: 0,
    bake: 0,
    save: 0
};

let typical = 1 / 60;
let frames = 0;
let graceUntil = 0;
let lastState = '';
let evTag = '',
    evAt = -1e9;
let listening = false;


let agg = null;

function freshAgg() {
    return {
        n: 0,
        n100: 0,
        tot: 0,
        worst: null,
        tags: new Map()
    };
}
agg = freshAgg();

const ring = [];
let last = null;

const debug = (() => {
    try {
        return typeof location !== 'undefined' && /[?&]perf=1(&|$)/.test(location.search);
    } catch (e) {
        return false;
    }
})();

function listen() {
    listening = true;
    try {
        if (typeof document === 'undefined' || !document.addEventListener) return;
        const back = () => {
            graceUntil = now() + GRACE_MS;
        };
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) back();
        });
        if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('focus', back);
    } catch (e) {}
}


export function hitchNote(tag) {
    evTag = tag;
    evAt = now();
}


export function hitchWork(kind, ms) {
    if (kind in cur && ms > 0) cur[kind] += ms;
}





export function hitchFrameStart(game, realDtSec) {
    if (!listening) listen();
    const state = (game && game.state) || '';
    if (state !== lastState) {
        if (lastState) hitchNote('>' + state);
        lastState = state;
    }
    frames++;
    const ms = realDtSec * 1000;
    if (!(ms > 0)) return;
    const t = now();
    const isHitch = ms > HITCH_MS && ms > HITCH_X * typical * 1000 &&
        ms < IGNORE_MS && frames > WARM_FRAMES && t > graceUntil &&
        !(typeof document !== 'undefined' && document.hidden);

    if (!isHitch && ms < IGNORE_MS) typical += (Math.min(realDtSec, 0.25) - typical) * 0.05;
    if (!isHitch) return;

    const ago = t - ms - evAt;
    const tag = evTag && ago < EVENT_WINDOW ? evTag : '@' + state;
    const h = {
        ms: Math.round(ms),
        tag,
        ago: tag[0] === '@' ? -1 : Math.max(0, Math.round(ago)),
        st: state,
        js: Math.round(prev.js),
        sim: Math.round(prev.sim),
        draw: Math.round(prev.draw),
        bake: Math.round(prev.bake),
        save: Math.round(prev.save),
    };
    agg.n++;
    if (ms > 100) agg.n100++;
    agg.tot += ms;
    if (!agg.worst || ms > agg.worst.ms) agg.worst = h;
    agg.tags.set(tag, (agg.tags.get(tag) || 0) + 1);
    last = h;
    ring.push(h);
    if (ring.length > RING) ring.shift();
    if (debug) {
        try {
            window.__hitches = ring;
        } catch (e) {}
    }
}


export function hitchFrameEnd(js, sim, draw) {
    prev.js = js;
    prev.sim = sim;
    prev.draw = draw;
    prev.bake = cur.bake;
    prev.save = cur.save;
    cur.bake = 0;
    cur.save = 0;
}


export function takeHitchStats() {
    const a = agg;
    agg = freshAgg();
    if (!a.n) return null;
    const w = a.worst;
    const out = {
        n: a.n,
        n100: a.n100,
        tot: Math.round(a.tot),
        worst: w.ms,
        wtag: w.tag,
        wago: w.ago,
        wjs: w.js,
        wsim: w.sim,
        wdraw: w.draw,
        wbake: w.bake,
        wsave: w.save,
    };
    const top = [...a.tags.entries()].sort((x, y) => y[1] - x[1]).slice(0, MAX_TAGS);
    top.forEach(([tag, c], i) => {
        out['t' + (i + 1)] = tag;
        out['c' + (i + 1)] = c;
    });
    return out;
}


export function hitchLine() {
    const h = last;
    if (!h) return '';
    const when = h.ago >= 0 ? `${h.tag} +${h.ago}` : h.tag;
    return `hitch ${h.ms} ms  ${when}  js ${h.js} (sim ${h.sim} draw ${h.draw} bake ${h.bake} save ${h.save})  ×${agg.n}`;
}
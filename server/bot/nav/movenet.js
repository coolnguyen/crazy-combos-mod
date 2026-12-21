/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















import {
    segAtBody
} from './baked.js';
import {
    readJSON
} from '../env.js';

let weightsCache;

export function loadMoveNet() {
    if (weightsCache !== undefined) return weightsCache;
    weightsCache = null;
    try {
        const w = readJSON('nav/movenet-weights.json');
        if (w.N_OBS === N_OBS && w.theta.length === paramCount()) weightsCache = Float64Array.from(w.theta);
    } catch {
        weightsCache = null;
    }
    return weightsCache;
}
import {
    PROGRAMS
} from './programs.js';

export const GRID_X = [-300, -200, -130, -70, 0, 70, 130, 200, 300];
export const GRID_Y = [-240, -150, -80, 0, 80, 150, 240];
export const N_OBS = 17 + 3 + 8 + 9 + 2 + GRID_X.length * GRID_Y.length;
export const HIDDEN = [40, 40];
export const N_ACT = 3;
const AIRS = ['hold', 'stop', 'back', 'late', 'climb'];


export function paramCount(nIn = N_OBS, hidden = HIDDEN, nOut = N_ACT) {
    let n = 0,
        prev = nIn;
    for (const h of [...hidden, nOut]) {
        n += prev * h + h;
        prev = h;
    }
    return n;
}


const scratch = new WeakMap();
export function forward(theta, x, out) {
    let bufs = scratch.get(theta);
    if (!bufs) {
        bufs = HIDDEN.map((h) => new Float64Array(h));
        scratch.set(theta, bufs);
    }
    let off = 0,
        inp = x,
        nIn = N_OBS;
    const layers = [...HIDDEN, N_ACT];
    for (let l = 0; l < layers.length; l++) {
        const nOut = layers[l];
        const y = l < HIDDEN.length ? bufs[l] : out;
        for (let o = 0; o < nOut; o++) {
            let s = theta[off + nIn * nOut + o];
            const row = off + o * nIn;
            for (let i = 0; i < nIn; i++) s += theta[row + i] * inp[i];
            y[o] = Math.tanh(s);
        }
        off += nIn * nOut + nOut;
        inp = y;
        nIn = nOut;
    }
    return out;
}


const occCache = new WeakMap();
export function occupancy(map) {
    let o = occCache.get(map.slabs);
    if (o) return o;
    const C = 10;
    const W = Math.ceil(map.world.w / C),
        H = Math.ceil(map.world.h / C);
    const a = new Uint8Array(W * H);
    for (const z of map.zones || []) {
        if (z.type !== 'lava') continue;
        for (let cy = Math.max(0, Math.floor(z.y / C)); cy < Math.min(H, Math.ceil((z.y + z.h) / C)); cy++)
            for (let cx = Math.max(0, Math.floor(z.x / C)); cx < Math.min(W, Math.ceil((z.x + z.w) / C)); cx++) a[cy * W + cx] = 2;
    }
    for (const s of map.slabs) {
        for (let cy = Math.max(0, Math.floor(s.y / C)); cy < Math.min(H, Math.ceil((s.y + s.h) / C)); cy++)
            for (let cx = Math.max(0, Math.floor(s.x / C)); cx < Math.min(W, Math.ceil((s.x + s.w) / C)); cx++) a[cy * W + cx] = 1;
    }
    o = {
        a,
        W,
        H,
        C
    };
    occCache.set(map.slabs, o);
    return o;
}

function occAt(o, x, y) {
    const cx = Math.floor(x / o.C),
        cy = Math.floor(y / o.C);
    if (cx < 0 || cy < 0 || cx >= o.W || cy >= o.H) return 1;
    return o.a[cy * o.W + cx];
}



export function routePath(g, startNode, steps) {
    const P = [startNode],
        H = [];
    const push = (n, hint) => {
        if (P[P.length - 1] === n) return;
        H.push(hint);
        P.push(n);
    };
    for (const s of steps) {
        if (s.kind === 'walk') push(s.to, -1);
        else {
            push(s.e.from, -1);
            H.push(s.e.prog);
            P.push(s.e.to);
        }
    }
    H.push(-1);
    return {
        P,
        H,
        k: Math.min(1, P.length - 1)
    };
}





export function trackRoute(g, tr, me) {
    const goal = g.nodes[tr.P[tr.P.length - 1]];
    if (Math.abs(me.x - goal.x) < 45 && Math.abs(me.y - goal.y) < 50) return 'goal';
    if (!me.grounded) return 'ok';
    const sg = segAtBody(g, me.x, me.y, me.radius);
    if (sg < 0) return 'ok';
    let j = -1;
    for (let i = Math.max(0, tr.k - 1); i < tr.P.length; i++)
        if (g.nodes[tr.P[i]].seg === sg) j = i;
    if (j < 0) return 'lost';
    tr.k = Math.min(j + 1, tr.P.length - 1);
    return 'ok';
}


export function buildObs(x, g, tr, me, game, ctx) {
    const map = game.map;
    const s = me.stats || {};
    let i = 0;
    x[i++] = me.vx / 800;
    x[i++] = me.vy / 800;
    x[i++] = me.grounded ? 1 : 0;
    x[i++] = me.wallTouch || 0;
    x[i++] = me.jumpsLeft > 0 ? 1 : 0;
    x[i++] = Math.min(1, Math.max(-1, me.sinceGrounded || 0));
    x[i++] = (me.jumpHoldT || 0) * 5;
    x[i++] = me.sliding ? 1 : 0;
    x[i++] = me.inWater ? 1 : 0;
    x[i++] = (s.moveSpeedMul || 1) - 1;
    x[i++] = game.mods && game.mods.lowgrav ? 1 : 0;
    x[i++] = (me.radius - 54) / 12;
    x[i++] = ctx.h;
    x[i++] = Math.min(2, ctx.airF / 60);
    x[i++] = ctx.prev[0];
    x[i++] = ctx.prev[1];
    x[i++] = ctx.prev[2];
    const ex = ctx.exec;
    x[i++] = ex ? ex.moveX : 0;
    x[i++] = ex ? (ex.jumpHeld ? 1 : -1) : 0;
    x[i++] = ex ? (ex.running ? 1 : -1) : 0;
    const last = tr.P.length - 1;
    for (let w = -1; w < 3; w++) {
        const n = g.nodes[tr.P[Math.max(0, Math.min(last, tr.k + w))]];
        x[i++] = Math.max(-3, Math.min(3, (n.x - me.x) / 600));
        x[i++] = Math.max(-3, Math.min(3, (n.y - me.y) / 300));
    }
    const hint = tr.H[tr.k - 1];
    if (hint >= 0) {
        const p = PROGRAMS[hint];
        x[i++] = 1;
        x[i++] = p.d;
        x[i++] = p.run / 27;
        x[i++] = p.jump / 16;
        for (const a of AIRS) x[i++] = p.air === a ? 1 : 0;
    } else {
        for (let k = 0; k < 9; k++) x[i++] = 0;
    }
    const goal = g.nodes[tr.P[last]];
    x[i++] = Math.max(-2, Math.min(2, (goal.x - me.x) / 2000));
    x[i++] = Math.max(-2, Math.min(2, (goal.y - me.y) / 1000));
    const o = occupancy(map);
    for (const dy of GRID_Y)
        for (const dx of GRID_X) {
            const v = occAt(o, me.x + dx, me.y + dy);
            x[i++] = v === 1 ? 1 : v === 2 ? -1 : 0;
        }
    return x;
}











export function handicap(h) {
    return {
        residual: 1 - h,
        pauseF: Math.round(h * 24)
    };
}


export function createNetDriver(theta, h) {
    const hc = handicap(h);
    const ctx = {
        h,
        airF: 0,
        prev: [0, 0, 0],
        exec: null
    };
    const obs = new Float64Array(N_OBS);
    const out = new Float64Array(N_ACT);
    return {
        handicap: hc,

        step(g, tr, me, game, exec) {
            ctx.exec = exec;
            ctx.airF = me.grounded ? 0 : ctx.airF + 1;
            buildObs(obs, g, tr, me, game, ctx);
            const ex = exec || {
                moveX: 0,
                jumpHeld: false
            };
            if (hc.residual > 0) forward(theta, obs, out);
            else out.fill(0);
            const k = hc.residual;
            const jump = (ex.jumpHeld ? 0.5 : -0.5) + out[1] * k > 0;
            const mx = Math.max(-1, Math.min(1, ex.moveX + out[0] * k));
            const act = {
                moveX: Math.abs(mx) < 0.02 ? 0 : mx,
                jumpHeld: jump,
                crouch: out[2] * k > 0.5
            };
            ctx.prev[0] = act.moveX;
            ctx.prev[1] = jump ? 1 : -1;
            ctx.prev[2] = act.crouch ? 1 : -1;
            return act;
        },
    };
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















import {
    VERSION,
    N_CARDS,
    N_STATS,
    K_SPOTS,
    F_SPOT,
    K_SHOTS,
    F_SHOT,
    K_THREATS,
    F_THREAT,
    S_DIM,
    GO_N,
    MICRO_N,
    CROUCH_N,
    AIM_N,
    FIRE_N,
    BLOCK_N,
    MICRO,
} from './spec.js';
import {
    weightStore,
    linRef
} from './kernel.js';

export const ARCH = {
    EMB: 16,
    TOK: 64,
    BUILD: 128,
    THR: 64,
    STATE: 128,
    TRUNK: 128,
    H: 256,
    HEAD: 128,
    SPOT: 64,
    SHOT: 32
};

const LE = new Uint8Array(new Float32Array([1]).buffer)[3] === 0x3f;

function b64bytes(b64) {
    if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64');
    const bin = atob(b64),
        out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
}

function bytesInto(bytes, dst) {
    if (bytes.length !== dst.length * 4) throw new Error(`brain weights: tensor is ${bytes.length} bytes, expected ${dst.length * 4}`);
    if (LE) {
        new Uint8Array(dst.buffer, dst.byteOffset, dst.byteLength).set(bytes);
        return;
    }
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let i = 0; i < dst.length; i++) dst[i] = dv.getFloat32(i * 4, true);
}

function decodeInto(b64, dst) {
    bytesInto(b64bytes(b64), dst);
}



const STORE = Symbol('brain.kernel');






export function loadWeights(obj) {
    if (obj.version !== VERSION) throw new Error(`brain weights are layout v${obj.version}, this build reads v${VERSION}`);
    for (const [k, v] of Object.entries(ARCH)) {
        if (obj.arch && obj.arch[k] !== undefined && obj.arch[k] !== v) throw new Error(`brain weights arch ${k}=${obj.arch[k]}, expected ${v}`);
    }
    const sizes = {};
    for (const [name, t] of Object.entries(obj.tensors)) sizes[name] = t.shape.reduce((a, b) => a * b, 1);
    const store = weightStore(sizes);
    const W = {};


    for (const [name, t] of Object.entries(obj.tensors)) {
        if (t.bytes) bytesInto(t.bytes, store.tensors[name]);
        else decodeInto(t.b64, store.tensors[name]);
        W[name] = store.tensors[name];
    }
    Object.defineProperty(W, STORE, {
        value: store
    });

    if (obj.meta && obj.meta.feat) Object.defineProperty(W, 'feat', {
        value: obj.meta.feat
    });
    return W;
}

export function weightsKernel(W) {
    return W[STORE] ? W[STORE].kind : 'ref';
}





const kernelOf = (W) => (W[STORE] ? W[STORE].lin : linRef);
const relu = (a, o, n) => {
    for (let i = o; i < o + n; i++)
        if (a[i] < 0) a[i] = 0;
};
const sigm = (v) => 1 / (1 + Math.exp(-v));

export function createBrainNet(W0) {
    let W = W0;
    let linear = kernelOf(W);
    const A = ARCH;
    const h = new Float32Array(A.H);

    const tokIn = new Float32Array(A.EMB + 2),
        tok = new Float32Array(A.TOK);
    const buildIn = new Float32Array(4 * A.TOK + 2 * N_STATS);
    const b1 = new Float32Array(A.BUILD),
        bvec = new Float32Array(A.BUILD);
    const film = new Float32Array(2 * A.TRUNK);
    const thr1 = new Float32Array(A.THR),
        thr2 = new Float32Array(A.THR);
    const trunkIn = new Float32Array(A.STATE + 2 * A.THR + A.BUILD);
    const x = new Float32Array(A.TRUNK);
    const gi = new Float32Array(3 * A.H),
        gh = new Float32Array(3 * A.H);
    const z = new Float32Array(A.HEAD);
    const qs = new Float32Array(A.SPOT),
        es = new Float32Array(A.SPOT);
    const qh = new Float32Array(A.SHOT),
        eh = new Float32Array(A.SHOT);
    const one = new Float32Array(1);
    const out = {
        go: new Float32Array(GO_N),
        shot: new Float32Array(K_SHOTS),
        micro: new Float32Array(MICRO_N),
        crouch: new Float32Array(CROUCH_N),
        aim: new Float32Array(AIM_N),
        fire: new Float32Array(FIRE_N),
        block: new Float32Array(BLOCK_N),
        value: 0,
    };
    const lastCards = new Float32Array(2 * N_CARDS).fill(NaN),
        lastStats = new Float32Array(2 * N_STATS).fill(NaN);

    function sameAs(a, last) {
        for (let i = 0; i < last.length; i++)
            if (a[i] !== last[i]) return false;
        return true;
    }

    function buildEncoder(obs) {

        if (sameAs(obs.cards, lastCards) && sameAs(obs.stats, lastStats)) return;
        lastCards.set(obs.cards.subarray ? obs.cards.subarray(0, lastCards.length) : obs.cards.slice(0, lastCards.length));
        lastStats.set(obs.stats.subarray ? obs.stats.subarray(0, lastStats.length) : obs.stats.slice(0, lastStats.length));
        buildIn.fill(0);
        for (let owner = 0; owner < 2; owner++) {
            let n = 0;
            const meanO = owner * 2 * A.TOK,
                maxO = meanO + A.TOK;
            for (let c = 0; c < N_CARDS; c++) {
                const cnt = obs.cards[owner * N_CARDS + c];
                if (!(cnt > 0)) continue;
                for (let e = 0; e < A.EMB; e++) tokIn[e] = W['emb'][c * A.EMB + e];
                tokIn[A.EMB] = cnt;
                tokIn[A.EMB + 1] = owner === 0 ? 1 : 0;
                linear(W['tok.w'], W['tok.b'], tokIn, 0, A.EMB + 2, A.TOK, tok);
                relu(tok, 0, A.TOK);
                for (let e = 0; e < A.TOK; e++) {
                    buildIn[meanO + e] += tok[e];
                    if (n === 0 || tok[e] > buildIn[maxO + e]) buildIn[maxO + e] = tok[e];
                }
                n++;
            }
            if (n > 0)
                for (let e = 0; e < A.TOK; e++) buildIn[meanO + e] /= n;
        }
        for (let k = 0; k < 2 * N_STATS; k++) buildIn[4 * A.TOK + k] = obs.stats[k];
        linear(W['build1.w'], W['build1.b'], buildIn, 0, buildIn.length, A.BUILD, b1);
        relu(b1, 0, A.BUILD);
        linear(W['build2.w'], W['build2.b'], b1, 0, A.BUILD, A.BUILD, bvec);
        relu(bvec, 0, A.BUILD);
        linear(W['film.w'], W['film.b'], bvec, 0, A.BUILD, 2 * A.TRUNK, film);
    }

    function forward(obs) {
        buildEncoder(obs);

        linear(W['state.w'], W['state.b'], obs.state, 0, S_DIM, A.STATE, trunkIn, 0);
        relu(trunkIn, 0, A.STATE);

        const tMax = A.STATE,
            tMean = A.STATE + A.THR;
        for (let e = 0; e < 2 * A.THR; e++) trunkIn[tMax + e] = 0;
        const nT = obs.nThreat;
        for (let k = 0; k < nT; k++) {
            linear(W['thr1.w'], W['thr1.b'], obs.threats, k * F_THREAT, F_THREAT, A.THR, thr1);
            relu(thr1, 0, A.THR);
            linear(W['thr2.w'], W['thr2.b'], thr1, 0, A.THR, A.THR, thr2);
            relu(thr2, 0, A.THR);
            for (let e = 0; e < A.THR; e++) {
                if (k === 0 || thr2[e] > trunkIn[tMax + e]) trunkIn[tMax + e] = thr2[e];
                trunkIn[tMean + e] += thr2[e] / nT;
            }
        }
        for (let e = 0; e < A.BUILD; e++) trunkIn[A.STATE + 2 * A.THR + e] = bvec[e];

        linear(W['trunk.w'], W['trunk.b'], trunkIn, 0, trunkIn.length, A.TRUNK, x);
        for (let e = 0; e < A.TRUNK; e++) {
            const v = x[e] * (1 + film[e]) + film[A.TRUNK + e];
            x[e] = v > 0 ? v : 0;
        }

        linear(W['gru.w_ih'], W['gru.b_ih'], x, 0, A.TRUNK, 3 * A.H, gi);
        linear(W['gru.w_hh'], W['gru.b_hh'], h, 0, A.H, 3 * A.H, gh);
        for (let e = 0; e < A.H; e++) {
            const r = sigm(gi[e] + gh[e]);
            const u = sigm(gi[A.H + e] + gh[A.H + e]);
            const n = Math.tanh(gi[2 * A.H + e] + r * gh[2 * A.H + e]);
            h[e] = (1 - u) * n + u * h[e];
        }

        linear(W['head.w'], W['head.b'], h, 0, A.H, A.HEAD, z);
        relu(z, 0, A.HEAD);
        linear(W['micro.w'], W['micro.b'], z, 0, A.HEAD, MICRO_N, out.micro);
        linear(W['crouch.w'], W['crouch.b'], z, 0, A.HEAD, CROUCH_N, out.crouch);
        linear(W['aim.w'], W['aim.b'], z, 0, A.HEAD, AIM_N, out.aim);
        linear(W['fire.w'], W['fire.b'], z, 0, A.HEAD, FIRE_N, out.fire);
        linear(W['block.w'], W['block.b'], z, 0, A.HEAD, BLOCK_N, out.block);
        linear(W['value.w'], W['value.b'], z, 0, A.HEAD, 1, one);
        out.value = one[0];

        linear(W['spotq.w'], W['spotq.b'], h, 0, A.H, A.SPOT, qs);
        for (let k = 0; k < K_SPOTS; k++) {
            if (!obs.spotMask[k]) {
                out.go[k] = -Infinity;
                continue;
            }
            linear(W['spote.w'], null, obs.spots, k * F_SPOT, F_SPOT, A.SPOT, es);
            for (let e = 0; e < A.SPOT; e++) {
                const t = es[e] + qs[e];
                es[e] = t > 0 ? t : 0;
            }
            linear(W['spots.w'], W['spots.b'], es, 0, A.SPOT, 1, one);
            out.go[k] = one[0];
        }
        linear(W['gomicro.w'], W['gomicro.b'], z, 0, A.HEAD, 1, one);
        out.go[MICRO] = one[0];

        linear(W['shotq.w'], W['shotq.b'], h, 0, A.H, A.SHOT, qh);
        for (let k = 0; k < K_SHOTS; k++) {
            if (!obs.shotMask[k]) {
                out.shot[k] = -Infinity;
                continue;
            }
            linear(W['shote.w'], null, obs.shots, k * F_SHOT, F_SHOT, A.SHOT, eh);
            for (let e = 0; e < A.SHOT; e++) {
                const t = eh[e] + qh[e];
                eh[e] = t > 0 ? t : 0;
            }
            linear(W['shots.w'], W['shots.b'], eh, 0, A.SHOT, 1, one);
            out.shot[k] = one[0];
        }
        return out;
    }

    return {
        forward,
        out,
        h,
        reset() {
            h.fill(0);
        },

        setWeights(W2) {
            W = W2;
            linear = kernelOf(W);
            lastCards.fill(NaN);
            lastStats.fill(NaN);
        },
    };
}


export function sampleLogits(logits, rng, T = 1) {
    let best = 0;
    for (let i = 1; i < logits.length; i++)
        if (logits[i] > logits[best]) best = i;
    if (!(T > 0)) return best;
    let sum = 0;
    const p = new Float64Array(logits.length);
    for (let i = 0; i < logits.length; i++) {
        p[i] = logits[i] === -Infinity ? 0 : Math.exp((logits[i] - logits[best]) / T);
        sum += p[i];
    }
    let u = rng() * sum;
    for (let i = 0; i < logits.length; i++) {
        u -= p[i];
        if (u <= 0 && p[i] > 0) return i;
    }
    return best;
}










export function temps(T) {
    if (T && typeof T === 'object') return {
        go: 1,
        micro: 1,
        crouch: 1,
        shot: 1,
        aim: 1,
        fire: 1,
        block: 1,
        ...T
    };
    const t = T === undefined ? 1 : T;
    return {
        go: t,
        micro: t,
        crouch: t,
        shot: t,
        aim: t,
        fire: t,
        block: t
    };
}


export function sampleAction(out, obs, rng, T = 1) {
    const t = temps(T);
    const gi = sampleLogits(out.go, rng, t.go);
    return {
        goIdx: gi,
        go: gi === MICRO ? -1 : obs.spotNode[gi],
        micro: sampleLogits(out.micro, rng, t.micro),
        crouch: sampleLogits(out.crouch, rng, t.crouch),
        shot: sampleLogits(out.shot, rng, t.shot),
        aim: sampleLogits(out.aim, rng, t.aim),
        fire: sampleLogits(out.fire, rng, t.fire),
        block: sampleLogits(out.block, rng, t.block),
    };
}


export function brainDriver(W, rng, {
    T = 1,
    hold = 0,
    onStep = null,
    novelty = null,
    height = null
} = {}) {
    let last = null,
        heldFor = 0;
    const net = createBrainNet(W);







    const nv = novelty ? {
        beta: 0.25,
        cap: 1.5,
        sigma: 260,
        half: 25,
        beta2: 0.12,
        cap2: 1.2,
        half2: 240,
        ...novelty
    } : null;
    let heat = [],
        heat2 = [],
        heatG = null;
    const decay = nv ? Math.pow(0.5, 0.1 / nv.half) : 1;
    const decay2 = nv ? Math.pow(0.5, 0.1 / nv.half2) : 1;

    function applyNovelty(o, obs) {
        const g = obs.g;
        if (!g) return;
        if (g !== heatG) {
            heat = [];
            heat2 = [];
            heatG = g;
        }
        for (const h of heat) h.w *= decay;
        for (const h of heat2) h.w *= decay2;
        if (heat.length && heat[0].w < 0.02) heat = heat.filter((h) => h.w >= 0.02);
        const s2 = 2 * nv.sigma * nv.sigma;
        for (let k = 0; k < obs.spotMask.length; k++) {
            if (!obs.spotMask[k] || !(o.go[k] > -Infinity)) continue;
            const n = g.nodes[obs.spotNode[k]];
            if (!n) continue;
            let q = 0;
            for (const h of heat) {
                const dx = n.x - h.x,
                    dy = n.y - h.y;
                q += h.w * Math.exp(-(dx * dx + dy * dy) / s2);
            }
            let q2 = 0;
            for (const h of heat2) {
                const dx = n.x - h.x,
                    dy = n.y - h.y;
                q2 += h.w * Math.exp(-(dx * dx + dy * dy) / s2);
            }
            o.go[k] -= Math.min(nv.cap, nv.beta * q) + Math.min(nv.cap2, nv.beta2 * q2);
        }
    }














    const ht = height ? {
        up: 0.8,
        foe: 0.8,
        micro: 0,
        commit: 0,
        ...height
    } : null;
    let htG = null,
        htFloor = 0,
        climb = null;

    const kOf = (obs, id) => {
        for (let k = 0; k < obs.spotMask.length; k++)
            if (obs.spotMask[k] && obs.spotNode[k] === id) return k;
        return -1;
    };

    function foeAbove(obs) {
        for (let k = 0; k < obs.spotMask.length; k++)
            if (obs.spotMask[k] && obs.spots[k * F_SPOT] === 1) return -obs.spots[k * F_SPOT + 5] * 1000;
        return 0;
    }

    function commitClimb(a, obs) {
        const up = foeAbove(obs);
        if (climb) {
            const k = kOf(obs, climb.node);
            climb.t -= 0.1;
            const there = k >= 0 && Math.abs(obs.spots[k * F_SPOT + 2]) < 0.06 && Math.abs(obs.spots[k * F_SPOT + 3]) < 0.06;
            if (k < 0 || there || climb.t <= 0 || up < 150) climb = null;
            else if (a.go !== climb.node) return { ...a,
                go: climb.node
            };
            return a;
        }
        if (up > 250 && a.go >= 0) {
            const k = kOf(obs, a.go);

            if (k >= 0 && obs.spots[k * F_SPOT + 5] > -0.12) climb = {
                node: a.go,
                t: ht.commit
            };
        }
        return a;
    }

    function applyHeight(o, obs) {
        const g = obs.g;
        if (!g) return;
        if (g !== htG) {
            htG = g;
            htFloor = -Infinity;
            for (const n of g.nodes)
                if (n.y > htFloor) htFloor = n.y;
        }
        for (let k = 0; k < obs.spotMask.length; k++) {
            if (!obs.spotMask[k] || !(o.go[k] > -Infinity)) continue;
            const n = g.nodes[obs.spotNode[k]];
            if (!n) continue;
            const up = Math.min(1.2, Math.max(0, (htFloor - n.y) / 1000));

            const rel = obs.spots[k * F_SPOT + 5] * 1000 / 600;
            o.go[k] += ht.up * up + ht.foe * (rel > 0 ? Math.min(1, rel) : 0.5 * Math.max(-1, rel));
        }
        if (ht.micro) {
            const above = foeAbove(obs);
            if (above > 250) o.go[MICRO] -= ht.micro * Math.min(1, above / 600);
        }
    }

    function noteSpot(a, obs) {
        const n = a.go >= 0 && obs.g ? obs.g.nodes[a.go] : null;
        if (n) {
            heat.push({
                x: n.x,
                y: n.y,
                w: 0.1
            });

            const b = heat2.find((h) => Math.abs(h.x - n.x) < 100 && Math.abs(h.y - n.y) < 100);
            if (b) b.w += 0.1;
            else heat2.push({
                x: n.x,
                y: n.y,
                w: 0.1
            });
        }
        if (heat.length > 400) heat.splice(0, heat.length - 400);
    }
    const self = {
        mode: 'drive',
        net,



        cancelClimb() {
            climb = null;
        },

        feat: W.feat || null,
        openMask: null,
        onTick(obs) {
            const o = net.forward(obs);
            if (nv) applyNovelty(o, obs);
            if (ht) applyHeight(o, obs);


            const om = self.openMask;
            if (om && obs.g) {
                let any = false;
                for (let k = 0; k < obs.spotMask.length; k++) {
                    const n = obs.spotMask[k] ? obs.g.nodes[obs.spotNode[k]] : null;
                    if (n && Math.hypot(om.x - n.x, om.y - n.y) < om.d - 350 && o.go[k] > -Infinity) any = true;
                }
                if (any) {
                    for (let k = 0; k < o.go.length; k++) {
                        const n = k < obs.spotMask.length && obs.spotMask[k] ? obs.g.nodes[obs.spotNode[k]] : null;
                        if (!n || !(Math.hypot(om.x - n.x, om.y - n.y) < om.d - 350)) o.go[k] = -Infinity;
                    }
                }
            }
            let a = sampleAction(o, obs, rng, T);
            if (ht && ht.commit > 0) a = commitClimb(a, obs);





            if (hold > 0 && last && heldFor < hold) {
                heldFor++;
                return { ...last,
                    aim: a.aim,
                    fire: a.fire
                };
            }
            last = a;
            heldFor = 0;
            if (nv) noteSpot(a, obs);
            if (onStep) onStep(obs, o, a);
            return a;
        },
    };
    return self;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























import {
    mulberry32
} from '../../shared.js';

const TAU = Math.PI * 2;





export const MIN_DUR = 0.005;
export const MAX_DUR = 2.5;
export const MAX_LAYERS = 12;
export const MAX_VARIANTS = 8;
export const DEFAULT_PEAK = 0.8;




export const MAX_PEAK = 0.95;
export const DEFAULT_SR = 44100;
const TAPER = 0.0015;
const EXP_K = 5;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

















function toPoints(curve, dur) {
    if (typeof curve === 'number') return [
        [0, curve, 'lin']
    ];
    if (Array.isArray(curve)) {
        const out = [];
        for (const p of curve) out.push([+p[0] || 0, +p[1] || 0, p[2] || 'lin']);
        out.sort((a, b) => a[0] - b[0]);
        return out.length ? out : [
            [0, 0, 'lin']
        ];
    }
    if (curve && typeof curve === 'object' && 'from' in curve) {
        return [
            [0, +curve.from || 0, 'lin'],
            [dur, +curve.to || 0, curve.shape || 'lin']
        ];
    }
    return [
        [0, 0, 'lin']
    ];
}

function shaped(u, shape) {
    if (shape === 'exp') {

        return (Math.exp(-EXP_K * u) - Math.exp(-EXP_K)) / (1 - Math.exp(-EXP_K));
    }
    if (shape === 'log') {

        return 1 - (Math.exp(-EXP_K * (1 - u)) - Math.exp(-EXP_K)) / (1 - Math.exp(-EXP_K));
    }
    return 1 - u;
}


export function curveBuf(curve, n, sr, dur, scale) {
    const pts = toPoints(curve, dur);
    const out = new Float32Array(n);
    const s = scale === undefined ? 1 : scale;
    let seg = 0;
    for (let i = 0; i < n; i++) {
        const t = i / sr;
        while (seg < pts.length - 1 && t >= pts[seg + 1][0]) seg++;
        if (seg >= pts.length - 1) {
            out[i] = pts[pts.length - 1][1] * s;
            continue;
        }
        const [t0, v0] = pts[seg];
        const [t1, v1, shape] = pts[seg + 1];
        const span = t1 - t0;
        if (span <= 1e-9) {
            out[i] = v1 * s;
            continue;
        }
        const u = clamp((t - t0) / span, 0, 1);

        const w = shape === 'lin' ? 1 - u : shaped(u, shape);
        out[i] = (v1 + (v0 - v1) * w) * s;
    }
    return out;
}









export function envBuf(env, n, sr, dur) {
    let curve = env;
    if (!env || (typeof env === 'object' && !Array.isArray(env) && !('from' in env))) {
        const a = clamp(env && env.a !== undefined ? +env.a : Math.min(0.002, dur * 0.1), 0, dur);
        if (env && env.s !== undefined) {
            const d = clamp(+env.d || 0, 0, dur);
            const s = clamp(+env.s, 0, 1);
            const r = clamp(env.r !== undefined ? +env.r : dur * 0.2, 0, dur);
            const hold = Math.max(a + d, dur - r);
            curve = [
                [0, 0],
                [a, 1],
                [Math.min(a + d, hold), s],
                [hold, s],
                [dur, 0, 'exp']
            ];
        } else {
            const d = clamp(env && env.d !== undefined ? +env.d : dur - a, 0, dur);
            curve = [
                [0, 0],
                [a, 1],
                [Math.min(a + d, dur), 0, 'exp']
            ];
            if (a + d < dur) curve.push([dur, 0]);
        }
    }
    return curveBuf(curve, n, sr, dur, 1);
}








function polyBlep(t, dt) {
    if (dt <= 0) return 0;
    if (t < dt) {
        const x = t / dt;
        return x + x - x * x - 1;
    }
    if (t > 1 - dt) {
        const x = (t - 1) / dt;
        return x * x + x + x + 1;
    }
    return 0;
}


export function pinkState() {
    return {
        b0: 0,
        b1: 0,
        b2: 0
    };
}
export function pinkStep(st, w) {
    st.b0 = 0.99765 * st.b0 + w * 0.0990460;
    st.b1 = 0.96300 * st.b1 + w * 0.2965164;
    st.b2 = 0.57000 * st.b2 + w * 1.0526913;
    return (st.b0 + st.b1 + st.b2 + w * 0.1848) * 0.5;
}

const SOURCES = {
    sine: 1,
    tri: 1,
    saw: 1,
    square: 1,
    noise: 1,
    pink: 1
};





export function osc(src, n, sr, freqBuf, phase0, rng) {
    const out = new Float32Array(n);
    if (src === 'noise') {
        for (let i = 0; i < n; i++) out[i] = rng() * 2 - 1;
        return out;
    }
    if (src === 'pink') {
        const st = pinkState();
        for (let i = 0; i < n; i++) out[i] = pinkStep(st, rng() * 2 - 1);
        return out;
    }
    let ph = phase0 || 0;
    const nyq = sr * 0.5;
    for (let i = 0; i < n; i++) {
        const f = clamp(freqBuf[i], 0, nyq * 0.98);
        const dt = f / sr;
        let v;
        if (src === 'sine') v = Math.sin(TAU * ph);
        else if (src === 'tri') v = 2 * Math.abs(2 * ph - 1) - 1;
        else if (src === 'saw') v = 2 * ph - 1 - polyBlep(ph, dt);
        else v = (ph < 0.5 ? 1 : -1) + polyBlep(ph, dt) - polyBlep((ph + 0.5) % 1, dt);
        out[i] = v;
        ph += dt;
        if (ph >= 1) ph -= Math.floor(ph);
    }
    return out;
}






export function onePole(buf, cutBuf, sr, hp) {
    let y = 0;
    for (let i = 0; i < buf.length; i++) {
        const fc = clamp(typeof cutBuf === 'number' ? cutBuf : cutBuf[i], 1, sr * 0.49);
        const a = 1 - Math.exp(-TAU * fc / sr);
        y += (buf[i] - y) * a;
        buf[i] = hp ? buf[i] - y : y;
    }
    return buf;
}








export function svf(buf, cutBuf, q, type, sr) {
    const q1 = clamp(1 / (q || 0.707), 0.05, 2);
    let low = 0,
        band = 0,
        hp = 0;
    for (let i = 0; i < buf.length; i++) {
        const fc = clamp(typeof cutBuf === 'number' ? cutBuf : cutBuf[i], 5, sr * 0.33);
        const f = Math.min(2 * Math.sin(Math.PI * fc / (2 * sr)), 1.2);
        const x = buf[i];
        for (let k = 0; k < 2; k++) {
            low += f * band;
            hp = x - low - q1 * band;
            band += f * hp;
        }
        if (!(low > -8 && low < 8)) low = 0;
        if (!(band > -8 && band < 8)) band = 0;
        buf[i] = type === 'hp' ? hp : type === 'bp' ? band : low;
    }
    return buf;
}






export function softClip(buf, drive) {
    const d = clamp(+drive || 1, 0.01, 50);
    const k = Math.tanh(d);
    for (let i = 0; i < buf.length; i++) buf[i] = Math.tanh(buf[i] * d) / k;
    return buf;
}


export function bitcrush(buf, bits) {
    const b = clamp(Math.round(+bits || 16), 1, 16);
    const step = 2 / (Math.pow(2, b) - 1);
    for (let i = 0; i < buf.length; i++) buf[i] = Math.round(buf[i] / step) * step;
    return buf;
}


export function sampleReduce(buf, factor) {
    const f = clamp(Math.round(+factor || 1), 1, 64);
    if (f < 2) return buf;
    let held = 0;
    for (let i = 0; i < buf.length; i++) {
        if (i % f === 0) held = buf[i];
        buf[i] = held;
    }
    return buf;
}







export function delay(buf, opt, sr) {
    const t = clamp(+opt.time || 0.08, 0.001, 1);
    const fb = clamp(opt.feedback === undefined ? 0.3 : +opt.feedback, 0, 0.85);
    const mix = clamp(opt.mix === undefined ? 0.3 : +opt.mix, 0, 1);
    const d = Math.max(1, Math.round(t * sr));
    const line = new Float32Array(d);
    let w = 0;
    for (let i = 0; i < buf.length; i++) {
        const wet = line[w];
        line[w] = buf[i] + wet * fb;
        w = (w + 1) % d;
        buf[i] = buf[i] * (1 - mix * 0.5) + wet * mix;
    }
    return buf;
}



const COMB = [0.0297, 0.0371, 0.0411, 0.0437];
const ALLP = [0.0050, 0.0017];


export function reverb(buf, opt, sr) {
    const decay = clamp(opt.decay === undefined ? 0.5 : +opt.decay, 0, 0.9);
    const size = clamp(opt.size === undefined ? 1 : +opt.size, 0.2, 2.5);
    const mix = clamp(opt.mix === undefined ? 0.25 : +opt.mix, 0, 1);
    const n = buf.length;
    const wet = new Float32Array(n);
    for (const ct of COMB) {
        const d = Math.max(2, Math.round(ct * size * sr));
        const line = new Float32Array(d);
        let w = 0,
            lp = 0;
        for (let i = 0; i < n; i++) {
            const v = line[w];
            lp += (v - lp) * 0.45;
            line[w] = buf[i] + lp * decay;
            w = (w + 1) % d;
            wet[i] += v * 0.25;
        }
    }
    for (const at of ALLP) {
        const d = Math.max(2, Math.round(at * size * sr));
        const line = new Float32Array(d);
        let w = 0;
        const g = 0.5;
        for (let i = 0; i < n; i++) {
            const v = line[w];
            const out = -g * wet[i] + v;
            line[w] = wet[i] + g * out;
            w = (w + 1) % d;
            wet[i] = out;
        }
    }
    for (let i = 0; i < n; i++) buf[i] = buf[i] + wet[i] * mix;
    return buf;
}








export function dcBlock(buf, sr) {
    const r = 1 - TAU * 20 / sr;
    let x1 = 0,
        y1 = 0;
    for (let i = 0; i < buf.length; i++) {
        const x = buf[i];
        y1 = x - x1 + r * y1;
        x1 = x;
        buf[i] = y1;
    }
    return buf;
}


export function limit(buf, ceiling) {
    const c = clamp(+ceiling || 1, 0.05, 1);
    const knee = c * 0.7;
    const span = c - knee;
    for (let i = 0; i < buf.length; i++) {
        const x = buf[i];
        const a = x < 0 ? -x : x;
        if (a <= knee) continue;
        const over = (a - knee) / span;
        buf[i] = (x < 0 ? -1 : 1) * (knee + span * Math.tanh(over));
    }
    return buf;
}


export function normalize(buf, target) {
    let peak = 0;
    for (let i = 0; i < buf.length; i++) {
        const a = buf[i] < 0 ? -buf[i] : buf[i];
        if (a > peak) peak = a;
    }
    if (peak < 1e-9) return buf;
    const g = clamp(+target || DEFAULT_PEAK, 0, MAX_PEAK) / peak;
    for (let i = 0; i < buf.length; i++) buf[i] *= g;
    return buf;
}



export function taper(buf, sr) {
    const n = Math.min(Math.round(TAPER * sr), buf.length >> 1);
    for (let i = 0; i < n; i++) {
        const g = i / n;
        buf[i] *= g;
        buf[buf.length - 1 - i] *= g;
    }
    return buf;
}







const SPEC_KEYS = {
    name: 1,
    desc: 1,
    dur: 1,
    peak: 1,
    layers: 1,
    post: 1,
    play: 1
};
const LAYER_KEYS = {
    src: 1,
    at: 1,
    dur: 1,
    gain: 1,
    freq: 1,
    phase: 1,
    env: 1,
    filter: 1,
    drive: 1,
    bits: 1,
    crush: 1,
    fm: 1,
    vary: 1,
};
const POST_KEYS = {
    drive: 1,
    bits: 1,
    crush: 1,
    lp: 1,
    hp: 1,
    delay: 1,
    reverb: 1
};
const PLAY_KEYS = {
    variants: 1,
    rate: 1,
    gain: 1,
    dedupe: 1,
    priority: 1,
    maxVoices: 1
};
const FILTER_TYPES = {
    lp: 1,
    hp: 1,
    bp: 1,
    'onepole-lp': 1,
    'onepole-hp': 1
};

function unknown(obj, allowed, where, errs) {
    for (const k of Object.keys(obj || {})) {
        if (!allowed[k]) errs.push(`${where}: unknown key '${k}'`);
    }
}

function checkCurve(c, where, errs) {
    if (c === undefined) return;
    if (typeof c === 'number') {
        if (!Number.isFinite(c)) errs.push(`${where}: not finite`);
        return;
    }
    if (Array.isArray(c)) {
        if (!c.length) {
            errs.push(`${where}: empty breakpoint list`);
            return;
        }
        for (const p of c) {
            if (!Array.isArray(p) || p.length < 2) {
                errs.push(`${where}: breakpoint must be [t, v]`);
                return;
            }
            if (!Number.isFinite(+p[0]) || !Number.isFinite(+p[1])) errs.push(`${where}: non-finite breakpoint`);
        }
        return;
    }
    if (c && typeof c === 'object' && 'from' in c && 'to' in c) return;
    errs.push(`${where}: expected number | {from,to} | [[t,v],...]`);
}


export function validateSpec(spec) {
    const errs = [];
    if (!spec || typeof spec !== 'object') return ['spec: not an object'];
    unknown(spec, SPEC_KEYS, 'spec', errs);

    const dur = +spec.dur;
    if (!Number.isFinite(dur)) errs.push('spec.dur: required, in seconds');
    else if (dur < MIN_DUR || dur > MAX_DUR) errs.push(`spec.dur: ${dur} outside ${MIN_DUR}..${MAX_DUR}`);

    if (spec.peak !== undefined) {
        const p = +spec.peak;
        if (!(p >= 0.05 && p <= MAX_PEAK)) errs.push(`spec.peak: ${spec.peak} outside 0.05..${MAX_PEAK}`);
    }

    if (!Array.isArray(spec.layers) || !spec.layers.length) errs.push('spec.layers: at least one layer');
    else if (spec.layers.length > MAX_LAYERS) errs.push(`spec.layers: ${spec.layers.length} > ${MAX_LAYERS}`);
    else spec.layers.forEach((L, i) => {
        const w = `layers[${i}]`;
        if (!L || typeof L !== 'object') {
            errs.push(`${w}: not an object`);
            return;
        }
        unknown(L, LAYER_KEYS, w, errs);
        if (!SOURCES[L.src]) errs.push(`${w}.src: '${L.src}' not in ${Object.keys(SOURCES).join('|')}`);
        if (L.at !== undefined && !(+L.at >= 0 && +L.at < MAX_DUR)) errs.push(`${w}.at: ${L.at} out of range`);
        if (L.dur !== undefined && !(+L.dur > 0 && +L.dur <= MAX_DUR)) errs.push(`${w}.dur: ${L.dur} out of range`);
        if (L.gain !== undefined && !(+L.gain >= 0 && +L.gain <= 8)) errs.push(`${w}.gain: ${L.gain} outside 0..8`);
        const pitched = L.src !== 'noise' && L.src !== 'pink';
        if (pitched && L.freq === undefined) errs.push(`${w}.freq: required for a pitched source`);
        checkCurve(L.freq, `${w}.freq`, errs);
        if (L.env !== undefined && (Array.isArray(L.env) || typeof L.env !== 'object')) {
            checkCurve(L.env, `${w}.env`, errs);
        }
        if (L.filter) {
            if (!FILTER_TYPES[L.filter.type]) errs.push(`${w}.filter.type: '${L.filter.type}' not in ${Object.keys(FILTER_TYPES).join('|')}`);
            if (L.filter.cut === undefined) errs.push(`${w}.filter.cut: required`);
            checkCurve(L.filter.cut, `${w}.filter.cut`, errs);
            if (L.filter.q !== undefined && !(+L.filter.q >= 0.2 && +L.filter.q <= 20)) errs.push(`${w}.filter.q: outside 0.2..20`);
        }
        if (L.fm) {
            checkCurve(L.fm.freq, `${w}.fm.freq`, errs);
            checkCurve(L.fm.amount, `${w}.fm.amount`, errs);
        }
    });

    if (spec.post) unknown(spec.post, POST_KEYS, 'spec.post', errs);
    if (spec.play) {
        unknown(spec.play, PLAY_KEYS, 'spec.play', errs);
        const v = spec.play.variants;
        if (v !== undefined && !(v >= 1 && v <= MAX_VARIANTS)) errs.push(`spec.play.variants: outside 1..${MAX_VARIANTS}`);
        if (spec.play.dedupe !== undefined && !(+spec.play.dedupe >= 0 && +spec.play.dedupe <= 1)) errs.push('spec.play.dedupe: outside 0..1');
    }
    return errs;
}





const DEFAULT_VARY = {
    freq: 0.02,
    gain: 0.05,
    at: 0
};

function varyOf(L, rng) {




    if (L.vary === false) return {
        freq: 1,
        gain: 1,
        at: 0
    };
    const v = L.vary || DEFAULT_VARY;
    const f = v.freq === undefined ? DEFAULT_VARY.freq : +v.freq;
    const g = v.gain === undefined ? DEFAULT_VARY.gain : +v.gain;
    const a = v.at === undefined ? DEFAULT_VARY.at : +v.at;
    return {
        freq: 1 + (rng() * 2 - 1) * f,
        gain: 1 + (rng() * 2 - 1) * g,
        at: (rng() * 2 - 1) * a,
    };
}

function renderLayer(L, sr, specDur, rng) {
    const vary = varyOf(L, rng);
    const at = Math.max(0, (+L.at || 0) + vary.at);
    const dur = clamp(L.dur !== undefined ? +L.dur : specDur - at, MIN_DUR, MAX_DUR);
    const n = Math.max(1, Math.round(dur * sr));

    const pitched = L.src !== 'noise' && L.src !== 'pink';
    let freq = null;
    if (pitched) {
        freq = curveBuf(L.freq, n, sr, dur, vary.freq);
        if (L.fm) {
            const fmFreq = curveBuf(L.fm.freq === undefined ? 100 : L.fm.freq, n, sr, dur, 1);
            const fmAmt = curveBuf(L.fm.amount === undefined ? 100 : L.fm.amount, n, sr, dur, 1);
            const mod = osc(L.fm.src || 'sine', n, sr, fmFreq, 0, rng);
            for (let i = 0; i < n; i++) freq[i] = Math.max(0, freq[i] + mod[i] * fmAmt[i]);
        }
    }

    const buf = osc(L.src, n, sr, freq, L.phase, rng);

    if (L.filter) {
        const cut = curveBuf(L.filter.cut, n, sr, dur, 1);
        const t = L.filter.type;
        if (t === 'onepole-lp') onePole(buf, cut, sr, false);
        else if (t === 'onepole-hp') onePole(buf, cut, sr, true);
        else svf(buf, cut, L.filter.q, t, sr);
    }

    if (L.drive) softClip(buf, L.drive);
    if (L.bits) bitcrush(buf, L.bits);
    if (L.crush) sampleReduce(buf, L.crush);


    const env = envBuf(L.env, n, sr, dur);
    const g = (L.gain === undefined ? 1 : +L.gain) * vary.gain;
    for (let i = 0; i < n; i++) buf[i] *= env[i] * g;
    taper(buf, sr);

    return {
        buf,
        start: Math.round(at * sr)
    };
}










export function render(spec, sampleRate, seed) {
    const errs = validateSpec(spec);
    if (errs.length) throw new Error(`sfx spec invalid: ${errs.join('; ')}`);

    const sr = sampleRate || DEFAULT_SR;
    const dur = +spec.dur;
    const n = Math.max(1, Math.round(dur * sr));
    const rng = mulberry32((seed === undefined ? 1 : seed) | 0);
    const mix = new Float32Array(n);

    for (const L of spec.layers) {
        const {
            buf,
            start
        } = renderLayer(L, sr, dur, rng);
        const end = Math.min(n, start + buf.length);
        for (let i = start; i < end; i++) mix[i] += buf[i - start];
    }

    const post = spec.post || {};
    if (post.drive) softClip(mix, post.drive);
    if (post.bits) bitcrush(mix, post.bits);
    if (post.crush) sampleReduce(mix, post.crush);
    if (post.lp) onePole(mix, +post.lp, sr, false);
    if (post.hp) onePole(mix, +post.hp, sr, true);
    if (post.delay) delay(mix, post.delay, sr);
    if (post.reverb) reverb(mix, post.reverb, sr);

    dcBlock(mix, sr);
    const peak = spec.peak === undefined ? DEFAULT_PEAK : +spec.peak;
    limit(mix, peak);
    normalize(mix, peak);
    taper(mix, sr);


    for (let i = 0; i < n; i++)
        if (!Number.isFinite(mix[i])) mix[i] = 0;
    return mix;
}


export function renderVariants(spec, sampleRate, baseSeed) {
    const count = clamp(Math.round((spec.play && spec.play.variants) || 3), 1, MAX_VARIANTS);
    const base = (baseSeed === undefined ? 0x5f0d : baseSeed) | 0;
    const out = [];
    for (let i = 0; i < count; i++) out.push(render(spec, sampleRate, (base + i * 0x9e3779b9) | 0));
    return out;
}








function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) {
            let t = re[i];
            re[i] = re[j];
            re[j] = t;
            t = im[i];
            im[i] = im[j];
            im[j] = t;
        }
    }
    for (let len = 2; len <= n; len <<= 1) {
        const ang = -TAU / len;
        const wr = Math.cos(ang),
            wi = Math.sin(ang);
        for (let i = 0; i < n; i += len) {
            let cr = 1,
                ci = 0;
            for (let k = 0; k < len / 2; k++) {
                const ur = re[i + k],
                    ui = im[i + k];
                const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
                const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
                re[i + k] = ur + vr;
                im[i + k] = ui + vi;
                re[i + k + len / 2] = ur - vr;
                im[i + k + len / 2] = ui - vi;
                const ncr = cr * wr - ci * wi;
                ci = cr * wi + ci * wr;
                cr = ncr;
            }
        }
    }
}

export const BANDS = [
    ['sub', 0, 120],
    ['low', 120, 400],
    ['lowmid', 400, 1200],
    ['mid', 1200, 3000],
    ['hi', 3000, 8000],
    ['air', 8000, 22050],
];

const FRAME = 1024;













export function measure(buf, sampleRate) {
    const sr = sampleRate || DEFAULT_SR;
    const n = buf.length;
    let peak = 0,
        sum = 0,
        sq = 0,
        clipped = 0,
        peakAt = 0;
    for (let i = 0; i < n; i++) {
        const v = buf[i];
        const a = v < 0 ? -v : v;
        if (a > peak) {
            peak = a;
            peakAt = i;
        }
        if (a >= 0.999) clipped++;
        sum += v;
        sq += v * v;
    }
    const rms = Math.sqrt(sq / Math.max(1, n));

    let attack = 0;
    for (let i = 0; i <= peakAt; i++) {
        if ((buf[i] < 0 ? -buf[i] : buf[i]) >= peak * 0.9) {
            attack = i / sr;
            break;
        }
    }


    const SLICES = 20;
    const env = new Array(SLICES).fill(0);
    for (let s = 0; s < SLICES; s++) {
        const a = Math.floor(n * s / SLICES),
            b = Math.floor(n * (s + 1) / SLICES);
        let e = 0;
        for (let i = a; i < b; i++) e += buf[i] * buf[i];
        env[s] = Math.sqrt(e / Math.max(1, b - a));
    }
    const envMax = Math.max(...env, 1e-12);
    const envN = env.map((v) => v / envMax);


    const bandE = new Array(BANDS.length).fill(0);
    const centroid = [];
    let total = 0;


    const lastOff = Math.max(0, n - FRAME);
    for (let off = 0; off <= lastOff; off += FRAME / 2) {
        const re = new Float64Array(FRAME),
            im = new Float64Array(FRAME);
        for (let i = 0; i < FRAME; i++) {
            const s = off + i < n ? buf[off + i] : 0;
            re[i] = s * (0.5 - 0.5 * Math.cos(TAU * i / (FRAME - 1)));
        }
        fft(re, im);
        let cNum = 0,
            cDen = 0;
        for (let k = 1; k < FRAME / 2; k++) {
            const mag = Math.sqrt(re[k] * re[k] + im[k] * im[k]);
            const hz = k * sr / FRAME;
            cNum += mag * hz;
            cDen += mag;
            total += mag;
            for (let b = 0; b < BANDS.length; b++) {
                if (hz >= BANDS[b][1] && hz < BANDS[b][2]) {
                    bandE[b] += mag;
                    break;
                }
            }
        }
        centroid.push(cDen > 1e-9 ? cNum / cDen : 0);
    }
    const bands = {};
    for (let b = 0; b < BANDS.length; b++) bands[BANDS[b][0]] = total > 1e-9 ? bandE[b] / total : 0;

    const meanCentroid = centroid.length ?
        centroid.reduce((a, b) => a + b, 0) / centroid.length :
        0;

    return {
        dur: n / sr,
        samples: n,
        sampleRate: sr,
        peak,
        rms,
        clipped: clipped > 0,
        clippedSamples: clipped,
        dc: sum / Math.max(1, n),
        attack,
        bands,
        centroid,
        meanCentroid,
        attackCentroid: centroid.length ? centroid[0] : 0,
        env: envN,
        envAbs: env,
    };
}
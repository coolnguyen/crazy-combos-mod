/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






























const IO = 4096;
const HEAD = 16;


function wasmBytes() {
    const uleb = (n) => {
        const o = [];
        do {
            let b = n & 0x7f;
            n >>>= 7;
            if (n) b |= 0x80;
            o.push(b);
        } while (n);
        return o;
    };
    const sleb = (n) => {
        const o = [];
        for (;;) {
            const b = n & 0x7f;
            n >>= 7;
            if ((n === 0 && !(b & 0x40)) || (n === -1 && (b & 0x40))) {
                o.push(b);
                return o;
            }
            o.push(b | 0x80);
        }
    };
    const vec = (items) => [...uleb(items.length), ...items.flat()];
    const str = (s) => vec([...s].map((c) => c.charCodeAt(0)));
    const section = (id, bytes) => [id, ...uleb(bytes.length), ...bytes];
    const I32 = 0x7f,
        F64 = 0x7c,
        V128 = 0x7b,
        VOID = 0x40;
    const get = (i) => [0x20, ...uleb(i)],
        set = (i) => [0x21, ...uleb(i)],
        tee = (i) => [0x22, ...uleb(i)];
    const i32 = (v) => [0x41, ...sleb(v)];
    const f64zero = [0x44, 0, 0, 0, 0, 0, 0, 0, 0];
    const simd = (op) => [0xfd, ...uleb(op)];
    const mem = (align, off) => [...uleb(align), ...uleb(off)];
    const f32load = [0x2a, ...mem(2, 0)],
        f32store = [0x38, ...mem(2, 0)];
    const pair = (off) => [...simd(0x5d), ...mem(3, off), ...simd(0x5f)];
    const xpair = (off) => [...simd(0x00), ...mem(4, off)];
    const f64load = [0x2b, ...mem(3, 0)];
    const vmul = simd(0xf2),
        vadd = simd(0xf0),
        vzero = [...simd(0x0c), ...new Array(16).fill(0)];
    const lane = (k) => [...simd(0x21), k];
    const add = 0x6a,
        mul = 0x6c,
        and = 0x71,
        geu = 0x4f;
    const fadd = 0xa0,
        fmul = 0xa2,
        promote = 0xbb,
        demote = 0xb6;
    const BLOCK = 0x02,
        LOOP = 0x03,
        IF = 0x04,
        ELSE = 0x05,
        END = 0x0b,
        BR = 0x0c,
        BRIF = 0x0d;


    const w = 0,
        b = 1,
        x = 2,
        nIn = 3,
        nOut = 4,
        y = 5;


    const o = 6,
        i = 7,
        n4 = 8,
        wp = 9,
        wq = 10,
        xp = 11,
        A = 12,
        B = 13,
        C = 14,
        D = 15,
        XL = 16,
        XH = 17;
    const a = [18, 19, 20, 21],
        c = [22, 23, 24, 25],
        s = 26,
        t = 27;
    const bump = (l, n) => [...get(l), ...i32(n), add, ...set(l)];
    const acc = (V, ptr, off, X) => [...get(V), ...get(ptr), ...pair(off), ...(X === null ? get(xp).concat(xpair(2 * off)) : get(X)), ...vmul, ...vadd, ...set(V)];
    const lanes = (V, W2, r) => [...get(V), ...lane(0), ...set(r[0]), ...get(V), ...lane(1), ...set(r[1]), ...get(W2), ...lane(0), ...set(r[2]), ...get(W2), ...lane(1), ...set(r[3])];
    const sum = (r, into) => [...get(r[0]), ...get(r[1]), fadd, ...get(r[2]), ...get(r[3]), fadd, fadd, ...set(into)];

    const store = (k, v) => [
        ...get(y), ...get(o), ...i32(k), add, ...i32(4), mul, add,
        ...get(b), IF, F64, ...get(b), ...get(o), ...i32(k), add, ...i32(4), mul, add, ...f32load, promote, ELSE, ...f64zero, END,
        ...get(v), fadd, demote, ...f32store,
    ];
    const rowStart = [...get(w), ...get(o), ...get(nIn), mul, ...i32(4), mul, add];
    const loopWhile = (cond, bodyOps) => [BLOCK, VOID, LOOP, VOID, ...cond, BRIF, 1, ...bodyOps, BR, 0, END, END];

    const body = [
        ...get(nIn), ...i32(-4), and, ...set(n4),
        ...i32(0), ...set(o),

        ...loopWhile([...get(o), ...i32(1), add, ...get(nOut), geu], [
            ...vzero, ...set(A), ...vzero, ...set(B), ...vzero, ...set(C), ...vzero, ...set(D),
            ...rowStart, ...tee(wp), ...get(nIn), ...i32(4), mul, add, ...set(wq),
            ...get(x), ...set(xp), ...i32(0), ...set(i),
            ...loopWhile([...get(i), ...get(n4), geu], [
                ...get(xp), ...xpair(0), ...set(XL), ...get(xp), ...xpair(16), ...set(XH),
                ...acc(A, wp, 0, XL), ...acc(B, wp, 8, XH), ...acc(C, wq, 0, XL), ...acc(D, wq, 8, XH),
                ...bump(wp, 16), ...bump(wq, 16), ...bump(xp, 32), ...bump(i, 4),
            ]),
            ...lanes(A, B, a), ...lanes(C, D, c),
            ...loopWhile([...get(i), ...get(nIn), geu], [
                ...get(xp), ...f64load, ...set(t),
                ...get(a[0]), ...get(wp), ...f32load, promote, ...get(t), fmul, fadd, ...set(a[0]),
                ...get(c[0]), ...get(wq), ...f32load, promote, ...get(t), fmul, fadd, ...set(c[0]),
                ...bump(wp, 4), ...bump(wq, 4), ...bump(xp, 8), ...bump(i, 1),
            ]),
            ...sum(a, s), ...store(0, s), ...sum(c, s), ...store(1, s),
            ...bump(o, 2),
        ]),

        ...loopWhile([...get(o), ...get(nOut), geu], [
            ...vzero, ...set(A), ...vzero, ...set(B),
            ...rowStart, ...set(wp), ...get(x), ...set(xp), ...i32(0), ...set(i),
            ...loopWhile([...get(i), ...get(n4), geu], [
                ...acc(A, wp, 0, null), ...acc(B, wp, 8, null),
                ...bump(wp, 16), ...bump(xp, 32), ...bump(i, 4),
            ]),
            ...lanes(A, B, a),
            ...loopWhile([...get(i), ...get(nIn), geu], [
                ...get(a[0]), ...get(wp), ...f32load, promote, ...get(xp), ...f64load, fmul, fadd, ...set(a[0]),
                ...bump(wp, 4), ...bump(xp, 8), ...bump(i, 1),
            ]),
            ...sum(a, s), ...store(0, s),
            ...bump(o, 1),
        ]),
    ];
    const locals = vec([
        [...uleb(6), I32],
        [...uleb(6), V128],
        [...uleb(10), F64]
    ]);
    const func = [...locals, ...body, END];
    return new Uint8Array([
        0x00, 0x61, 0x73, 0x6d, 1, 0, 0, 0,
        ...section(1, vec([
            [0x60, ...vec([
                [I32],
                [I32],
                [I32],
                [I32],
                [I32],
                [I32]
            ]), ...vec([])]
        ])),
        ...section(2, vec([
            [...str('e'), ...str('m'), 0x02, 0x00, 0x00]
        ])),
        ...section(3, vec([
            [0]
        ])),
        ...section(7, vec([
            [...str('lin'), 0x00, 0]
        ])),
        ...section(10, vec([
            [...uleb(func.length), ...func]
        ])),
    ]);
}

let wasmModule;

function getModule() {
    if (wasmModule !== undefined) return wasmModule;
    wasmModule = null;
    try {
        const flag = typeof process !== 'undefined' && process.env && process.env.BRAIN_KERNEL;
        if (flag !== 'js' && typeof WebAssembly === 'object') {
            const bytes = wasmBytes();
            if (WebAssembly.validate(bytes)) wasmModule = new WebAssembly.Module(bytes);
        }
    } catch {
        wasmModule = null;
    }
    return wasmModule;
}


let XD = new Float64Array(IO);

function linJS(W, b, x, xo, nIn, nOut, y, yo = 0) {
    if (nIn > XD.length) XD = new Float64Array(nIn);
    for (let i = 0; i < nIn; i++) XD[i] = x[xo + i];
    const n4 = nIn & ~3;
    let o = 0;
    for (; o + 1 < nOut; o += 2) {
        const r = o * nIn,
            q = r + nIn;
        let a0 = 0,
            a1 = 0,
            a2 = 0,
            a3 = 0,
            c0 = 0,
            c1 = 0,
            c2 = 0,
            c3 = 0;
        let i = 0;
        for (; i < n4; i += 4) {
            const x0 = XD[i],
                x1 = XD[i + 1],
                x2 = XD[i + 2],
                x3 = XD[i + 3];
            a0 += W[r + i] * x0;
            a1 += W[r + i + 1] * x1;
            a2 += W[r + i + 2] * x2;
            a3 += W[r + i + 3] * x3;
            c0 += W[q + i] * x0;
            c1 += W[q + i + 1] * x1;
            c2 += W[q + i + 2] * x2;
            c3 += W[q + i + 3] * x3;
        }
        for (; i < nIn; i++) {
            const xi = XD[i];
            a0 += W[r + i] * xi;
            c0 += W[q + i] * xi;
        }
        y[yo + o] = (b ? b[o] : 0) + ((a0 + a1) + (a2 + a3));
        y[yo + o + 1] = (b ? b[o + 1] : 0) + ((c0 + c1) + (c2 + c3));
    }
    for (; o < nOut; o++) {
        const r = o * nIn;
        let a0 = 0,
            a1 = 0,
            a2 = 0,
            a3 = 0;
        let i = 0;
        for (; i < n4; i += 4) {
            a0 += W[r + i] * XD[i];
            a1 += W[r + i + 1] * XD[i + 1];
            a2 += W[r + i + 2] * XD[i + 2];
            a3 += W[r + i + 3] * XD[i + 3];
        }
        for (; i < nIn; i++) a0 += W[r + i] * XD[i];
        y[yo + o] = (b ? b[o] : 0) + ((a0 + a1) + (a2 + a3));
    }
}


export function linRef(W, b, x, xo, nIn, nOut, y, yo = 0) {
    const n4 = nIn & ~3;
    for (let o = 0; o < nOut; o++) {
        const r = o * nIn;
        let a0 = 0,
            a1 = 0,
            a2 = 0,
            a3 = 0;
        let i = 0;
        for (; i < n4; i += 4) {
            a0 += W[r + i] * x[xo + i];
            a1 += W[r + i + 1] * x[xo + i + 1];
            a2 += W[r + i + 2] * x[xo + i + 2];
            a3 += W[r + i + 3] * x[xo + i + 3];
        }
        for (; i < nIn; i++) a0 += W[r + i] * x[xo + i];
        y[yo + o] = (b ? b[o] : 0) + ((a0 + a1) + (a2 + a3));
    }
}







export function weightStore(sizes, force = null) {
    let off = HEAD;
    const at = {};
    for (const [name, n] of Object.entries(sizes)) {
        at[name] = off;
        off += ((n * 4 + 15) & ~15);
    }
    const ioX = off,
        ioY = ioX + IO * 8;
    const bytes = ioY + IO * 4;
    const mod = force === 'js' ? null : getModule();
    if (mod) {
        const memory = new WebAssembly.Memory({
            initial: Math.ceil(bytes / 65536)
        });
        const lin = new WebAssembly.Instance(mod, {
            e: {
                m: memory
            }
        }).exports.lin;
        const buf = memory.buffer,
            F = new Float32Array(buf),
            D = new Float64Array(buf);
        const tensors = {};
        for (const [name, n] of Object.entries(sizes)) tensors[name] = new Float32Array(buf, at[name], n);
        const fx = ioX >> 3,
            fy = ioY >> 2;
        return {
            kind: 'wasm',
            tensors,
            lin(Wt, bt, x, xo, nIn, nOut, y, yo = 0) {
                if (nIn > IO || nOut > IO) throw new Error(`brain kernel: ${nIn}→${nOut} exceeds the I/O region`);
                for (let k = 0; k < nIn; k++) D[fx + k] = Math.fround(x[xo + k]);
                lin(Wt.byteOffset, bt ? bt.byteOffset : 0, ioX, nIn, nOut, ioY);
                for (let k = 0; k < nOut; k++) y[yo + k] = F[fy + k];
            },
        };
    }
    const tensors = {};
    for (const [name, n] of Object.entries(sizes)) tensors[name] = new Float32Array(n);
    return {
        kind: 'js',
        tensors,
        lin: linJS
    };
}


export function kernelKind() {
    return getModule() ? 'wasm' : 'js';
}
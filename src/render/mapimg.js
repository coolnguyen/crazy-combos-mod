/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













































































import {
    isTouch
} from '../game/device.js';

const recs = new Map();
const owner = new WeakMap();
const EAGER = 2;

const canBitmap = () => typeof fetch === 'function' && typeof createImageBitmap === 'function' &&
    typeof Blob !== 'undefined';

function rec(src) {
    let r = recs.get(src);
    if (!r) {
        r = {
            src,
            blob: null,
            bm: null,
            el: null,
            objUrl: null,
            busy: false,
            failed: false,
            owned: false,
            hot: true,
            lv: [],
            used: 0,
            lo: 0,
            fw: 0,
            fh: 0
        };
        recs.set(src, r);
    }
    return r;
}


const DM = 'dm/';
const isDm = (src) => typeof src === 'string' && src.startsWith(DM);


function viaImg(r) {
    if (r.el !== null || typeof Image === 'undefined') return;
    let url = r.src;
    if (isDm(r.src)) {

        if (!r.blob || typeof URL === 'undefined' || !URL.createObjectURL) {
            r.el = false;
            return;
        }
        try {
            url = r.objUrl = URL.createObjectURL(r.blob);
        } catch (e) {
            r.el = false;
            return;
        }
    }
    try {
        r.el = new Image();
        r.el.decoding = 'async';
        r.el.src = url;
    } catch (e) {
        r.el = false;
    }
}

function drop(bm) {
    try {
        bm.close();
    } catch (e) {}
}








const WORKER = `onmessage = async (e) => {
  const { id, blob, from, to } = e.data;
  let { w, h } = e.data;
  const out = [];
  try {
    if (from === 0 || !w) { const b0 = await createImageBitmap(blob); w = b0.width; h = b0.height; if (from === 0) out.push(b0); else b0.close(); }
    const half = (s, k) => createImageBitmap(s, { resizeWidth: Math.max(1, Math.ceil(w / 2 ** k)), resizeHeight: Math.max(1, Math.ceil(h / 2 ** k)), resizeQuality: 'low' });
    let prev = null;
    for (let k = 1; k <= to; k++) {
      let b = null;
      try { b = await half(k === 1 ? blob : prev, k); } catch (err) { b = null; }
      if (prev && k - 1 < from) prev.close();
      if (!b) break;
      if (k >= from) out.push(b);
      prev = b;
    }
  } catch (err) { /* whatever was made goes back */ }
  postMessage({ id, out, w, h }, out);
};`;
let worker = null;
let nextId = 1;
const pending = new Map();

function getWorker() {
    if (worker !== null) return worker;
    worker = false;
    try {
        if (typeof Worker !== 'function' || typeof URL === 'undefined' || !URL.createObjectURL) return worker;
        const w = new Worker(URL.createObjectURL(new Blob([WORKER], {
            type: 'text/javascript'
        })));
        w.onmessage = (e) => {
            const {
                id,
                out,
                w: fw,
                h: fh
            } = e.data || {};
            const cb = pending.get(id);
            pending.delete(id);
            if (cb) cb(out || [], fw, fh);
            else
                for (const b of out || []) drop(b);
        };
        w.onerror = () => {
            worker = false;
            const cbs = [...pending.values()];
            pending.clear();
            for (const cb of cbs) cb([]);
        };
        worker = w;
    } catch (e) {
        worker = false;
    }
    return worker;
}

function ask(msg, cb) {
    const w = getWorker();
    if (!w) return false;
    const id = nextId++;
    pending.set(id, cb);
    try {
        w.postMessage(Object.assign({
            id
        }, msg));
    } catch (e) {
        pending.delete(id);
        return false;
    }
    return true;
}



function decode(r) {
    if (r.busy || r.bm || r.failed) return;
    if (!r.blob && isDm(r.src)) return;
    if (!canBitmap()) {
        r.failed = true;
        viaImg(r);
        return;
    }
    r.busy = true;
    const got = r.blob ? Promise.resolve(r.blob) :
        fetch(r.src).then((res) => {
            if (!res.ok) throw new Error('http ' + res.status);
            return res.blob();
        });
    got.then((blob) => {
        r.blob = blob;
        let to = EAGER;
        for (let l = EAGER + 1; l < 8; l++)
            if (r.used & (1 << l)) to = l;
        const here = () => createImageBitmap(blob).then((b) => ({
            set: [b],
            lo: 0
        }));
        const full = () => new Promise((res) => {
                if (!ask({
                        blob,
                        from: 0,
                        to
                    }, (set) => res(set))) res(null);
            })
            .then((set) => (set && set[0] ? {
                set,
                lo: 0
            } : here()));
        if (!isTouch() || !getWorker()) return full();

        return new Promise((res) => {
            if (!ask({
                    blob,
                    from: 1,
                    to
                }, (set, fw, fh) => res({
                    set,
                    lo: 1,
                    fw,
                    fh
                }))) res(null);
        }).then((got1) => {
            if (got1 && got1.set[0] && got1.fw > 0 && got1.fh > 0) return got1;
            if (got1)
                for (const b of got1.set) drop(b);
            return full();
        });
    }).then(({
        set,
        lo,
        fw,
        fh
    }) => {
        r.busy = false;
        const bm = set[0];
        if (!bm) throw new Error('no bitmap');
        if (!r.hot) {
            for (const b of set) drop(b);
            return;
        }
        const nw = lo ? fw : bm.width,
            nh = lo ? fh : bm.height;
        try {
            bm.naturalWidth = nw;
            bm.naturalHeight = nh;
        } catch (e) {}
        if (lo && (bm.naturalWidth !== nw || bm.naturalHeight !== nh)) {

            for (const b of set) drop(b);
            throw new Error('size not settable');
        }
        r.lo = lo;
        r.fw = nw;
        r.fh = nh;
        r.lv = [];
        for (let l = 1; l < set.length; l++) r.lv[l + lo] = set[l];
        r.bm = bm;
        owner.set(bm, r);
        hookDraw();
    }).catch(() => {
        r.busy = false;
        r.failed = true;
        viaImg(r);
    });
}



function level(r, l) {
    const v = r.lv[l];
    if (v === 'busy') return undefined;
    if (v !== undefined) return v;
    const bm = r.bm;
    r.used |= 1 << l;
    r.lv[l] = 'busy';
    const sent = ask({
        blob: r.blob,
        from: l,
        to: l,
        w: r.lo ? r.fw : bm.width,
        h: r.lo ? r.fh : bm.height
    }, (out) => {
        const b = out[0];
        if (r.bm !== bm) {
            if (b) drop(b);
            return;
        }
        if (r.lv[l] !== 'busy') {
            if (b) drop(b);
            return;
        }
        r.lv[l] = b || false;
    });
    if (!sent) {
        r.lv[l] = false;
        return false;
    }
    return undefined;
}

function closeLevels(r) {
    for (let l = 1; l < r.lv.length; l++) {
        const v = r.lv[l];
        if (v && v !== 'busy') drop(v);
    }
    r.lv = [];
}



let hooked = false;

function hookDraw() {
    if (hooked || typeof CanvasRenderingContext2D === 'undefined' || !getWorker()) return;
    hooked = true;
    const P = CanvasRenderingContext2D.prototype;
    const raw = P.drawImage;
    P.drawImage = function(im, a, b, c, d, e, f, g, h) {
        const r = im && owner.get(im);
        const n = arguments.length;
        const lo = r ? r.lo : 0;
        if (!r || r.bm !== im || (!lo && !this.imageSmoothingEnabled) || (n !== 3 && n !== 5 && n !== 9)) return raw.apply(this, arguments);
        const W = lo ? r.fw : im.width,
            H = lo ? r.fh : im.height;
        let sx = 0,
            sy = 0,
            sw = W,
            sh = H,
            dx = a,
            dy = b,
            dw = W,
            dh = H;
        if (n === 5) {
            dw = c;
            dh = d;
        } else if (n === 9) {
            sx = a;
            sy = b;
            sw = c;
            sh = d;
            dx = e;
            dy = f;
            dw = g;
            dh = h;
        }
        let l = 0;
        if (this.imageSmoothingEnabled) {
            const t = this.getTransform();
            const tw = Math.round(Math.abs(dw) * Math.hypot(t.a, t.b)),
                th = Math.round(Math.abs(dh) * Math.hypot(t.c, t.d));
            while (l < 7 && Math.ceil(sw / 2 ** (l + 1)) >= tw && Math.ceil(sh / 2 ** (l + 1)) >= th) l++;
        }
        if (l < lo) l = lo;
        if (!l) return raw.apply(this, arguments);
        let src = null;
        for (let k = l; k >= 1 && !src; k--) {
            const v = k === lo ? im : k === l ? level(r, k) : r.lv[k];
            if (v && v !== 'busy') src = v;
        }
        if (!src) return raw.apply(this, arguments);
        const kx = src.width / W,
            ky = src.height / H;
        return raw.call(this, src, sx * kx, sy * ky, sw * kx, sh * ky, dx, dy, dw, dh);
    };
}







export function mapImage(src) {
    const r = rec(src);
    if (r.bm) return r.bm;
    if (!r.failed) {
        r.hot = true;
        decode(r);
        return null;
    }
    const el = r.el;
    return el && el.complete && el.naturalWidth > 0 ? el : null;
}







let lastA = null,
    lastB = null;
export function setHotImages(a, b) {
    if (a === lastA && b === lastB) return;
    lastA = a;
    lastB = b;
    if (typeof document === 'undefined') return;
    const hot = new Set();
    if (a)
        for (const s of a) hot.add(s);
    if (b)
        for (const s of b) hot.add(s);
    for (const r of recs.values()) {
        if (!r.owned || hot.has(r.src)) continue;
        r.hot = false;
        if (r.bm) {
            drop(r.bm);
            r.bm = null;
        }
        closeLevels(r);
    }
    for (const s of hot) {
        const r = rec(s);
        r.owned = true;
        r.hot = true;
        decode(r);
    }
}







export function primeMapImage(src, blob) {
    if (!isDm(src) || !blob) return;
    const r = rec(src);
    if (r.blob) return;
    r.blob = blob;
    r.failed = false;
    r.el = null;
}


export function dropMapImages(prefix) {
    if (!isDm(prefix)) return;
    for (const [src, r] of [...recs]) {
        if (!src.startsWith(prefix)) continue;
        r.hot = false;
        if (r.bm) {
            drop(r.bm);
            r.bm = null;
        }
        closeLevels(r);
        if (r.objUrl) {
            try {
                URL.revokeObjectURL(r.objUrl);
            } catch (e) {}
        }
        r.blob = null;
        recs.delete(src);
    }
    if (lastA && lastA.some((s) => s.startsWith(prefix))) lastA = null;
    if (lastB && lastB.some((s) => s.startsWith(prefix))) lastB = null;
}






export function probeImage(blob) {
    if (!blob || typeof createImageBitmap !== 'function') return Promise.resolve(null);
    const here = () => createImageBitmap(blob).then((b) => {
        const out = {
            w: b.width,
            h: b.height
        };
        drop(b);
        return out;
    }, () => null);
    return new Promise((res) => {
        const sent = ask({
            blob,
            from: 0,
            to: 0
        }, (out) => {
            const b = out && out[0];

            const d = b && b.width > 0 && b.height > 0 ? {
                w: b.width,
                h: b.height
            } : null;
            for (const x of out || []) drop(x);
            res(d);
        });
        if (!sent) here().then(res);
    });
}






export function mapImagesBusy() {
    for (const r of recs.values())
        if (r.busy || (r.el && !r.el.complete)) return true;
    return false;
}


export function mapImageInfo() {
    let n = 0,
        px = 0,
        blobs = 0,
        lv = 0;
    for (const r of recs.values()) {
        if (r.bm) {
            n++;
            px += r.bm.width * r.bm.height;
        }
        for (const v of r.lv)
            if (v && v !== 'busy') {
                lv++;
                px += v.width * v.height;
            }
        if (r.blob) blobs += r.blob.size;
    }
    return {
        decoded: n,
        levels: lv,
        mpx: +(px / 1e6).toFixed(1),
        blobKB: Math.round(blobs / 1024)
    };
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */














import {
    createRecordWriter
} from '../server/bot/recformat.js';


export const REC_MAX_GZ = 1 << 20;

export const REC_RAW_CAP = 4 * 1024 * 1024;

export const REC_MIN_RAW = 4096;


export class RecBuf extends Uint8Array {
    static alloc(n) {
        return new RecBuf(n);
    }
    static allocUnsafe(n) {
        return new RecBuf(n);
    }

    static from(s, enc = 'utf8') {
        const str = String(s);
        if (enc === 'ascii' || enc === 'latin1') {
            const out = new RecBuf(str.length);
            for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
            return out;
        }
        const u8 = new TextEncoder().encode(str);
        const out = new RecBuf(u8.length);
        out.set(u8);
        return out;
    }
    static concat(list, total) {
        const n = total === undefined ? list.reduce((a, b) => a + b.length, 0) : total;
        const out = new RecBuf(n);
        let o = 0;
        for (const b of list) {
            if (o >= n) break;
            const k = Math.min(b.length, n - o);
            out.set(k === b.length ? b : b.subarray(0, k), o);
            o += k;
        }
        return out;
    }
    writeUInt8(v, o) {
        this[o] = v & 0xff;
        return o + 1;
    }
    writeInt8(v, o) {
        this[o] = v & 0xff;
        return o + 1;
    }
    writeUInt16LE(v, o) {
        this[o] = v & 0xff;
        this[o + 1] = (v >>> 8) & 0xff;
        return o + 2;
    }
    writeInt16LE(v, o) {
        this[o] = v & 0xff;
        this[o + 1] = (v >> 8) & 0xff;
        return o + 2;
    }
    writeUInt32LE(v, o) {
        const u = v >>> 0;
        this[o] = u & 0xff;
        this[o + 1] = (u >>> 8) & 0xff;
        this[o + 2] = (u >>> 16) & 0xff;
        this[o + 3] = u >>> 24;
        return o + 4;
    }

    copy(target, targetStart = 0, sourceStart = 0, sourceEnd = this.length) {
        const n = Math.max(0, Math.min(sourceEnd - sourceStart, target.length - targetStart));
        if (n > 0) target.set(this.subarray(sourceStart, sourceStart + n), targetStart);
        return n;
    }
}


export async function gzipBytes(bytes) {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
}







export function createDeviceRecorder({
    done = () => {},
    now = Date.now,
    cap = REC_RAW_CAP,
    maxGz = REC_MAX_GZ,
    minRaw = REC_MIN_RAW,
    gzip = gzipBytes
} = {}) {
    const day = new Date(now()).toISOString().slice(0, 10).replace(/-/g, '');
    const w = createRecordWriter({
        now,
        day,
        cap,
        Buf: RecBuf
    });
    if (!w) return null;
    let closing = null;

    const rec = (fn) => (...a) => {
        if (!closing) fn(...a);
    };
    return {
        get bytes() {
            return w.bytes;
        },
        meta: rec(w.meta),
        state: rec(w.state),
        bot: rec(w.bot),
        shoot: rec(w.shoot),
        block: rec(w.block),
        jump: rec(w.jump),
        hit: rec(w.hit),
        kill: rec(w.kill),
        pick: rec(w.pick),
        flow: rec(w.flow),
        hand: rec(w.hand),
        cards: rec(w.cards),
        flush() {
            return null;
        },
        close() {
            if (closing) return closing;
            closing = (async () => {
                const raw = w.take();
                if (raw.length < minRaw) {
                    done(null, 'short');
                    return;
                }
                let gz = null;
                try {
                    gz = await gzip(raw);
                } catch (e) {
                    done(null, 'gzip');
                    return;
                }
                if (!(gz instanceof Uint8Array) || !gz.length) {
                    done(null, 'gzip');
                    return;
                }
                if (gz.length > maxGz) {
                    done(null, 'big');
                    return;
                }
                done(gz);
            })().catch(() => {});
            return closing;
        },
    };
}
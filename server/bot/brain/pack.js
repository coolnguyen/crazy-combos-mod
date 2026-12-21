/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























const MAGIC = [0x42, 0x52, 0x57, 0x31];




const K_HI = 0x9e37,
    K_LO = 0x79b9;
const KEY = (((K_HI << 16) >>> 0) | K_LO) >>> 0;


function keystream(seed) {
    let a = (seed ^ 0x6d2b79f5) >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) & 0xff;
    };
}


function scramble(bytes, salt) {
    const next = keystream((KEY ^ (salt >>> 0)) >>> 0);
    for (let i = 0; i < bytes.length; i++) bytes[i] ^= next();
    return bytes;
}

const LE = new Uint8Array(new Float32Array([1]).buffer)[3] === 0x3f;

function b64ToBytes(b64) {
    if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(b64, 'base64'));
    const bin = atob(b64),
        out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
}


export function isPacked(bytes) {
    return bytes && bytes.length >= 4 && bytes[0] === MAGIC[0] && bytes[1] === MAGIC[1] && bytes[2] === MAGIC[2] && bytes[3] === MAGIC[3];
}





export function packWeights(obj) {
    if (!LE) throw new Error('pack: big-endian host unsupported');
    const names = Object.keys(obj.tensors);
    const t = [],
        chunks = [];
    let salt = 0,
        total = 0;
    for (const name of names) {
        const ten = obj.tensors[name];
        const raw = b64ToBytes(ten.b64);
        const n = ten.shape.reduce((a, b) => a * b, 1);
        if (raw.length !== n * 4) throw new Error(`pack: ${name} is ${raw.length} bytes, expected ${n * 4}`);
        scramble(raw, salt++);
        t.push([name, ten.shape, n]);
        chunks.push(raw);
        total += raw.length;
    }
    const header = JSON.stringify({
        version: obj.version,
        arch: obj.arch || null,
        meta: obj.meta || null,
        t
    });
    const hbytes = new TextEncoder().encode(header);
    const out = new Uint8Array(4 + 4 + hbytes.length + total);
    out.set(MAGIC, 0);
    new DataView(out.buffer).setUint32(4, hbytes.length, true);
    out.set(hbytes, 8);
    let at = 8 + hbytes.length;
    for (const c of chunks) {
        out.set(c, at);
        at += c.length;
    }
    return out;
}






export function unpackWeights(bytes) {
    if (!isPacked(bytes)) throw new Error('unpack: not a packed brain blob');
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const hlen = dv.getUint32(4, true);
    const header = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + hlen)));
    const tensors = {};
    let at = 8 + hlen,
        salt = 0;
    for (const [name, shape, n] of header.t) {
        const raw = bytes.slice(at, at + n * 4);
        scramble(raw, salt++);
        tensors[name] = {
            shape,
            bytes: raw
        };
        at += n * 4;
    }
    const obj = {
        version: header.version,
        tensors
    };
    if (header.arch) obj.arch = header.arch;
    if (header.meta) obj.meta = header.meta;
    return obj;
}
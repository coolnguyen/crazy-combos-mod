/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















import {
    SIG_PKG,
    SIG_POLICY,
    SIG_OP,
    ID_RE,
    SHA_RE
} from './format.js';
import {
    ROOTS
} from './keys.js';

const enc = new TextEncoder();
const KID_RE = /^[a-z0-9][a-z0-9_-]{0,23}$/;
const B64U_RE = /^[A-Za-z0-9_-]+$/;
const MIRROR_RE = /^https:\/\/[a-z0-9.-]+(:\d{2,5})?(\/[A-Za-z0-9._~\/-]*)?$/;
const POLICY_MAX = 16384;
const OP_MAX = 65536;



export function toB64u(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}


export function fromB64u(s) {
    if (typeof s !== 'string' || !s || s.length > 4096 || !B64U_RE.test(s) || s.length % 4 === 1) return null;
    try {
        const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out;
    } catch (e) {
        return null;
    }
}

function asBytes(x) {
    if (x instanceof Uint8Array) return x;
    if (x instanceof ArrayBuffer) return new Uint8Array(x);
    if (typeof x === 'string') return enc.encode(x);
    return null;
}

function cat(a, b) {
    const out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
}

const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');



const SPKI_ED25519 = Uint8Array.from([0x30, 0x2a, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x03, 0x21, 0x00]);
let nodeCrypto = null;
let native = null;
let fallback = null;
let forceFallback = false;


export function useNodeCrypto(c) {
    nodeCrypto = c || null;
}

function subtle() {
    const c = globalThis.crypto;
    return c && c.subtle ? c.subtle : null;
}

export async function sha256Hex(bytes) {
    const b = asBytes(bytes);
    if (nodeCrypto) return nodeCrypto.createHash('sha256').update(b).digest('hex');
    return hex(new Uint8Array(await subtle().digest('SHA-256', b)));
}


export async function idOf(bytes) {
    return (await sha256Hex(bytes)).slice(0, 16);
}

async function edVerify(pub, msg, sig) {
    if (nodeCrypto && !forceFallback) {
        try {
            return nodeCrypto.verify(null, msg, {
                key: cat(SPKI_ED25519, pub),
                format: 'der',
                type: 'spki'
            }, sig);
        } catch (e) {
            return false;
        }
    }
    const s = subtle();
    if (native !== false && !forceFallback && s) {
        let key = null;
        try {
            key = await s.importKey('raw', pub, {
                name: 'Ed25519'
            }, false, ['verify']);
        } catch (e) {
            if (native === true) return false;
            native = false;
        }
        if (key) {
            native = true;
            try {
                return await s.verify({
                    name: 'Ed25519'
                }, key, sig, msg);
            } catch (e) {
                return false;
            }
        }
    }
    if (!fallback) fallback = (await
        import ('./ed25519.js')).verify;
    const sha512 = nodeCrypto ?
        async (m) => new Uint8Array(nodeCrypto.createHash('sha512').update(m).digest()) :
        async (m) => new Uint8Array(await s.digest('SHA-512', m));
    return fallback(pub, msg, sig, sha512);
}



const roots = new Map();
for (const [kid, b] of Object.entries(ROOTS)) {
    const k = fromB64u(b);
    if (KID_RE.test(kid) && k && k.length === 32) roots.set(kid, k);
}
const testRoots = new Map();
let pol = null;



export function addTrustedKeyForTests(kid, pubB64u) {
    const k = fromB64u(pubB64u);
    if (!KID_RE.test(String(kid)) || !k || k.length !== 32) return false;
    testRoots.set(kid, k);
    return true;
}

export function resetTrustForTests({
    fallbackOnly = false
} = {}) {
    testRoots.clear();
    pol = null;
    native = null;
    forceFallback = !!fallbackOnly;
}

function rootKey(kid) {
    if (pol && pol.revoke.has(kid)) return null;
    return roots.get(kid) || testRoots.get(kid) || null;
}


function signerKey(kid) {
    if (typeof kid !== 'string' || !KID_RE.test(kid)) return null;
    if (pol && pol.revoke.has(kid)) return null;
    return roots.get(kid) || testRoots.get(kid) || (pol && pol.keys.get(kid)) || null;
}

export function isRootKid(kid) {
    return !!rootKey(kid);
}







export async function verifyDetail(bytes, sig, kid) {
    try {
        const b = asBytes(bytes);
        if (!b || !b.length) return {
            ok: false,
            why: 'shape'
        };
        const sha = await sha256Hex(b);
        const id = sha.slice(0, 16);
        if (pol && pol.bad.has(id)) return {
            ok: false,
            id,
            sha,
            why: 'bad'
        };
        if (pol && pol.grand.has(sha)) return {
            ok: true,
            id,
            sha
        };
        const s = fromB64u(sig);
        if (!s || s.length !== 64) return {
            ok: false,
            id,
            sha,
            why: 'shape'
        };
        const key = signerKey(kid);
        if (!key) return {
            ok: false,
            id,
            sha,
            why: 'kid'
        };
        const ok = await edVerify(key, cat(enc.encode(SIG_PKG), b), s);
        return ok ? {
            ok: true,
            id,
            sha
        } : {
            ok: false,
            id,
            sha,
            why: 'sig'
        };
    } catch (e) {
        return {
            ok: false,
            why: 'error'
        };
    }
}


export async function verify(bytes, sig, kid) {
    return (await verifyDetail(bytes, sig, kid)).ok;
}


export function isBad(id) {
    return !!(pol && pol.bad.has(id));
}

function cleanPolicy(doc) {
    let o;
    try {
        o = JSON.parse(doc);
    } catch (e) {
        return null;
    }
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    const allowed = new Set(['seq', 'ts', 'keys', 'revoke', 'grandfather', 'bad', 'mirrors', 'note']);
    for (const k of Object.keys(o))
        if (!allowed.has(k)) return null;
    if (!Number.isInteger(o.seq) || o.seq < 1 || o.seq > 1e12) return null;
    if (o.ts !== undefined && (typeof o.ts !== 'string' || o.ts.length > 40)) return null;
    if (o.note !== undefined && (typeof o.note !== 'string' || o.note.length > 200)) return null;
    const keys = new Map();
    if (o.keys !== undefined) {
        if (!o.keys || typeof o.keys !== 'object' || Array.isArray(o.keys)) return null;
        const ents = Object.entries(o.keys);
        if (ents.length > 16) return null;
        for (const [kid, b] of ents) {
            const k = fromB64u(b);
            if (!KID_RE.test(kid) || !k || k.length !== 32) return null;
            keys.set(kid, k);
        }
    }
    const list = (v, re, max) => {
        if (v === undefined) return [];
        if (!Array.isArray(v) || v.length > max || !v.every((x) => typeof x === 'string' && re.test(x))) return null;
        return v;
    };
    const revoke = list(o.revoke, KID_RE, 64);
    const grand = list(o.grandfather, SHA_RE, 512);
    const bad = list(o.bad, ID_RE, 1024);
    const mirrors = list(o.mirrors, MIRROR_RE, 4);
    if (!revoke || !grand || !bad || !mirrors) return null;
    return {
        seq: o.seq,
        keys,
        revoke: new Set(revoke),
        grand: new Set(grand),
        bad: new Set(bad),
        mirrors: mirrors.map((u) => u.replace(/\/+$/, '')),
    };
}








export async function applyPolicy(p) {
    try {
        if (!p) return {
            ok: true,
            changed: false
        };
        const {
            doc,
            sig,
            kid
        } = p;
        if (typeof doc !== 'string' || !doc || doc.length > POLICY_MAX) return {
            ok: false,
            changed: false,
            why: 'shape'
        };
        const s = fromB64u(sig);
        if (!s || s.length !== 64) return {
            ok: false,
            changed: false,
            why: 'shape'
        };
        const key = rootKey(kid);
        if (!key) return {
            ok: false,
            changed: false,
            why: 'kid'
        };
        if (!(await edVerify(key, enc.encode(SIG_POLICY + doc), s))) return {
            ok: false,
            changed: false,
            why: 'sig'
        };
        const c = cleanPolicy(doc);
        if (!c) return {
            ok: false,
            changed: false,
            why: 'shape'
        };
        if (pol) {
            if (c.seq < pol.seq) return {
                ok: false,
                changed: false,
                why: 'old'
            };
            if (c.seq === pol.seq) return doc === pol.raw.doc ? {
                ok: true,
                changed: false
            } : {
                ok: false,
                changed: false,
                why: 'fork'
            };
            for (const k of pol.revoke)
                if (!c.revoke.has(k)) return {
                    ok: false,
                    changed: false,
                    why: 'shrink'
                };
            for (const k of pol.bad)
                if (!c.bad.has(k)) return {
                    ok: false,
                    changed: false,
                    why: 'shrink'
                };
        }
        if (c.revoke.has(kid)) return {
            ok: false,
            changed: false,
            why: 'self'
        };
        pol = { ...c,
            raw: {
                doc,
                sig,
                kid
            }
        };
        return {
            ok: true,
            changed: true
        };
    } catch (e) {
        return {
            ok: false,
            changed: false,
            why: 'error'
        };
    }
}


export function policyDoc() {
    return pol ? { ...pol.raw
    } : null;
}
export function policySeq() {
    return pol ? pol.seq : 0;
}

export function mirrors() {
    return pol ? pol.mirrors.slice() : [];
}






export async function verifyOp(p) {
    try {
        const {
            doc,
            sig,
            kid
        } = p || {};
        if (typeof doc !== 'string' || !doc || doc.length > OP_MAX) return {
            ok: false,
            why: 'shape'
        };
        const s = fromB64u(sig);
        if (!s || s.length !== 64) return {
            ok: false,
            why: 'shape'
        };
        const key = signerKey(kid);
        if (!key) return {
            ok: false,
            why: 'kid'
        };
        if (!(await edVerify(key, enc.encode(SIG_OP + doc), s))) return {
            ok: false,
            why: 'sig'
        };
        let op;
        try {
            op = JSON.parse(doc);
        } catch (e) {
            return {
                ok: false,
                why: 'shape'
            };
        }
        if (!op || typeof op !== 'object' || Array.isArray(op) || typeof op.op !== 'string') return {
            ok: false,
            why: 'shape'
        };
        return {
            ok: true,
            op,
            kid
        };
    } catch (e) {
        return {
            ok: false,
            why: 'error'
        };
    }
}
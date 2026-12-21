/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











const NAME = 'cc-dm';
const VERSION = 1;



export function memCache(shared = null) {
    const kv = (shared && shared.kv) || new Map();
    const blob = (shared && shared.blob) || new Map();
    const copy = (b) => (b instanceof Uint8Array ? new Uint8Array(b) : b);
    return {
        kind: 'mem',
        kv,
        blobs: blob,
        get: async (k) => (kv.has(k) ? structuredCloneSafe(kv.get(k)) : undefined),
        set: async (k, v) => {
            kv.set(k, structuredCloneSafe(v));
            return true;
        },
        del: async (k) => {
            kv.delete(k);
        },
        keys: async (prefix = '') => [...kv.keys()].filter((k) => k.startsWith(prefix)),
        blob: async (sha) => (blob.has(sha) ? copy(blob.get(sha)) : null),
        putBlob: async (sha, bytes) => {
            blob.set(sha, copy(bytes));
            return true;
        },
        delBlob: async (sha) => {
            blob.delete(sha);
        },
        blobShas: async () => [...blob.keys()],
    };
}

function structuredCloneSafe(v) {
    try {
        return typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v));
    } catch (e) {
        return v;
    }
}

function req(r) {
    return new Promise((res, rej) => {
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
    });
}

function openDb(idb) {
    return new Promise((res) => {
        let r;
        try {
            r = idb.open(NAME, VERSION);
        } catch (e) {
            res(null);
            return;
        }
        const timer = setTimeout(() => res(null), 5000);
        r.onupgradeneeded = () => {
            const db = r.result;
            if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
            if (!db.objectStoreNames.contains('blob')) db.createObjectStore('blob');
        };
        r.onsuccess = () => {
            clearTimeout(timer);
            res(r.result);
        };
        r.onerror = () => {
            clearTimeout(timer);
            res(null);
        };
        r.onblocked = () => {
            clearTimeout(timer);
            res(null);
        };
    });
}





export async function openCache({
    idb = (typeof indexedDB !== 'undefined' ? indexedDB : null)
} = {}) {
    let db = null;
    if (idb) {
        try {
            db = await openDb(idb);
        } catch (e) {
            db = null;
        }
    }
    if (!db) return memCache();

    let mem = null;
    db.onversionchange = () => {
        try {
            db.close();
        } catch (e) {}
        mem = memCache();
    };
    db.onclose = () => {
        mem = memCache();
    };
    const run = async (store, mode, fn, fallback) => {
        if (mem) return fallback(mem);
        try {
            const tx = db.transaction(store, mode);


            const done = mode === 'readwrite' ?
                new Promise((res, rej) => {
                    tx.oncomplete = res;
                    tx.onerror = () => rej(tx.error);
                    tx.onabort = () => rej(tx.error);
                }) :
                null;
            if (done) done.catch(() => {});
            const out = await fn(tx.objectStore(store));
            if (done) await done;
            return out;
        } catch (e) {
            return undefined;
        }
    };
    return {
        kind: 'idb',
        get: (k) => run('kv', 'readonly', (s) => req(s.get(k)), (m) => m.get(k)),
        set: async (k, v) => (await run('kv', 'readwrite', (s) => req(s.put(v, k)).then(() => true), (m) => m.set(k, v))) === true,
        del: (k) => run('kv', 'readwrite', (s) => req(s.delete(k)), (m) => m.del(k)),
        keys: async (prefix = '') => {
            const all = await run('kv', 'readonly', (s) => req(s.getAllKeys()), (m) => m.keys(prefix));
            return Array.isArray(all) ? all.filter((k) => typeof k === 'string' && k.startsWith(prefix)) : [];
        },
        blob: async (sha) => {
            const v = await run('blob', 'readonly', (s) => req(s.get(sha)), (m) => m.blob(sha));
            if (v instanceof Uint8Array) return v;
            if (v instanceof ArrayBuffer) return new Uint8Array(v);
            return null;
        },
        putBlob: async (sha, bytes) => (await run('blob', 'readwrite', (s) => req(s.put(bytes, sha)).then(() => true), (m) => m.putBlob(sha, bytes))) === true,
        delBlob: (sha) => run('blob', 'readwrite', (s) => req(s.delete(sha)), (m) => m.delBlob(sha)),
        blobShas: async () => {
            const all = await run('blob', 'readonly', (s) => req(s.getAllKeys()), (m) => m.blobShas());
            return Array.isArray(all) ? all.filter((k) => typeof k === 'string') : [];
        },
    };
}
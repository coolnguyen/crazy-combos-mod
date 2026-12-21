/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















































import {
    ENV,
    nodeFs
} from './env.js';

import {
    createRecordWriter,
    MAGIC
} from './recformat.js';
export {
    REC,
    FLOW_STATES,
    HIT_KINDS,
    DAILY_MAP,
    readRecording,
    createRecordWriter
}
from './recformat.js';

const FLUSH_BYTES = 64 * 1024;


const SWEEPS = new Map();
const MADE = new Set();
const OPEN = new Set();
const ROTATE_MS = Number(ENV.BOT_RECORD_ROTATE_MS) >= 0 && ENV.BOT_RECORD_ROTATE_MS !== undefined && ENV.BOT_RECORD_ROTATE_MS !== '' ? Number(ENV.BOT_RECORD_ROTATE_MS) : 60_000;


function sweep(fs, dir, maxMB, every) {
    const s = SWEEPS.get(dir) || {
        at: -Infinity,
        busy: null
    };
    SWEEPS.set(dir, s);
    const t = Date.now();
    if (s.busy || t - s.at < every) return s.busy;
    s.at = t;
    s.busy = (async () => {
        const cap = maxMB * 1024 * 1024;
        const names = (await fs.promises.readdir(dir)).filter((f) => f.endsWith('.brr'));
        const files = [];
        for (const f of names) {
            const p = `${dir}/${f}`;
            try {
                const st = await fs.promises.stat(p);
                files.push({
                    p,
                    size: st.size,
                    t: st.mtimeMs
                });
            } catch {}
        }
        files.sort((a, b) => a.t - b.t);
        let total = files.reduce((a, f) => a + f.size, 0);
        for (const f of files) {
            if (total <= cap) break;
            if (OPEN.has(f.p)) continue;
            try {
                await fs.promises.unlink(f.p);
                total -= f.size;
            } catch {}
        }
    })().catch(() => {}).finally(() => {
        s.busy = null;
    });
    return s.busy;
}


export function createRecorder({
    dir = ENV.BOT_RECORD_DIR,
    maxMB = Number(ENV.BOT_RECORD_MAX_MB) || 500,
    now = Date.now,
    rng = Math.random,
    prefix = 's',
    rotateMs = ROTATE_MS
} = {}) {
    const fs = nodeFs();
    if (!dir || !fs || !MAGIC) return null;
    if (!MADE.has(dir)) {
        try {
            fs.mkdirSync(dir, {
                recursive: true
            });
        } catch {
            return null;
        }
        MADE.add(dir);
    }
    const day = new Date(now()).toISOString().slice(0, 10).replace(/-/g, '');
    const id = Array.from({
        length: 12
    }, () => ((rng() * 16) | 0).toString(16)).join('');
    const file = `${dir}/${prefix}-${day}-${id}.brr`;
    const w = createRecordWriter({
        now,
        day
    });
    let dead = false;
    let writing = null;
    OPEN.add(file);
    const rotation = sweep(fs, dir, maxMB, rotateMs);

    function flush() {
        if (dead || !w.pending || writing) return writing;
        const buf = w.take();
        writing = fs.promises.appendFile(file, buf).then(() => {
                writing = null;
            })
            .catch(() => {
                dead = true;
                writing = null;
            });
        return writing;
    }

    const rec = (fn) => (...a) => {
        if (dead) return;
        fn(...a);
        if (w.pending >= FLUSH_BYTES) flush();
    };

    return {
        file,

        rotation,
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
        flush,
        async close() {
            await writing;
            await flush();
            await writing;
            OPEN.delete(file);
        },
    };
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */







import {
    isDailyIndex
} from '../../src/game/dailymap/pool.js';
import {
    ID_RE
} from '../../src/game/dailymap/format.js';

export const REC = {
    STATE: 1,
    BOT: 2,
    SHOOT: 3,
    BLOCK: 4,
    JUMP: 5,
    HIT: 6,
    KILL: 7,
    PICK: 8,
    FLOW: 9,
    CARDS: 10,
    META: 11,
    DRIVE: 12,
    HAND: 13
};
export const FLOW_STATES = ['?', 'cardPick', 'spawning', 'fighting', 'roundEnd', 'matchEnd'];
export const HIT_KINDS = ['bullet', 'cloud', 'explosion', 'radiance', 'bomb', 'cannon', 'edge', 'other'];

export const DAILY_MAP = 254;
export const FILE_CAP = 16 * 1024 * 1024;
export const MAGIC = typeof Buffer !== 'undefined' ? Buffer.from('BRR1') : null;
const CHUNK = 16 * 1024;

const clampI = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v) | 0;









export function createRecordWriter({
    now = Date.now,
    day = '',
    cap = FILE_CAP,
    Buf = typeof Buffer !== 'undefined' ? Buffer : null
} = {}) {
    if (!Buf) return null;
    const magic = MAGIC && Buf === Buffer ? MAGIC : Buf.from('BRR1');
    const t0 = now();
    let chunks = [magic];
    let pending = magic.length;
    let total = magic.length;
    const scratch = Buf.alloc(512);
    let cur = Buf.allocUnsafe(CHUNK),
        curN = 0;


    function push(n) {
        if (total + n > cap) return;
        if (curN + n > CHUNK) {
            chunks.push(cur.subarray(0, curN));
            cur = Buf.allocUnsafe(CHUNK);
            curN = 0;
        }
        scratch.copy(cur, curN, 0, n);
        curN += n;
        pending += n;
        total += n;
    }
    const head = (type) => {
        scratch.writeUInt8(type, 0);
        scratch.writeUInt32LE(Math.max(0, now() - t0) >>> 0, 1);
        return 5;
    };
    const str = (o, s) => {
        const b = Buf.from(String(s).slice(0, 64), 'ascii');
        scratch.writeUInt8(b.length, o);
        b.copy(scratch, o + 1);
        return o + 1 + b.length;
    };

    function body(o, slot, p) {
        scratch.writeUInt8(slot & 255, o);
        scratch.writeInt16LE(clampI(p.x, -32768, 32767), o + 1);
        scratch.writeInt16LE(clampI(p.y, -32768, 32767), o + 3);
        scratch.writeInt16LE(clampI(p.vx, -32768, 32767), o + 5);
        scratch.writeInt16LE(clampI(p.vy, -32768, 32767), o + 7);
        scratch.writeInt8(clampI(Math.round((+p.aimX || 0) * 127), -127, 127), o + 9);
        scratch.writeInt8(clampI(Math.round((+p.aimY || 0) * 127), -127, 127), o + 10);
        const fl = (p.grounded ? 1 : 0) | (p.crouching ? 2 : 0) | (p.sliding ? 4 : 0) | ((p.facing | 0) >= 0 ? 8 : 0) | (p.hid || p.hidden ? 16 : 0);
        scratch.writeUInt8(fl, o + 11);
        scratch.writeUInt16LE(clampI((+p.hp || 0) * 10, 0, 65535), o + 12);
        scratch.writeUInt16LE(clampI((+(p.mh ?? p.maxHp) || 0) * 10, 0, 65535), o + 14);
        return o + 16;
    }

    return {

        get bytes() {
            return total;
        },

        get pending() {
            return pending;
        },

        take() {
            if (curN) {
                chunks.push(cur.subarray(0, curN));
                cur = Buf.allocUnsafe(CHUNK);
                curN = 0;
            }
            const buf = chunks.length === 1 ? chunks[0] : Buf.concat(chunks, pending);
            chunks = [];
            pending = 0;
            return buf;
        },
        meta(m) {
            const safe = {
                v: 1,
                map: m.map || '',
                mods: m.mods || {},
                skill: m.skill,
                archetype: m.archetype || '',
                day
            };
            if (typeof m.dm === 'string' && ID_RE.test(m.dm)) safe.dm = m.dm;
            const b = Buf.from(JSON.stringify(safe), 'utf8').subarray(0, 400);
            const o = head(REC.META);
            scratch.writeUInt16LE(b.length, o);
            b.copy(scratch, o + 2);
            push(o + 2 + b.length);
        },

        state(slot, d) {
            push(body(head(REC.STATE), slot, d));
            const mx = +d.mx || 0;
            if (mx) {
                const o = head(REC.DRIVE);
                scratch.writeUInt8(slot & 255, o);
                scratch.writeInt8(clampI(Math.round(mx * 127), -127, 127), o + 1);
                push(o + 2);
            }
        },
        bot(slot, p) {
            push(body(head(REC.BOT), slot, p));
        },
        shoot(slot, x, y, ax, ay) {
            const o = head(REC.SHOOT);
            scratch.writeUInt8(slot & 255, o);
            scratch.writeInt16LE(clampI(x, -32768, 32767), o + 1);
            scratch.writeInt16LE(clampI(y, -32768, 32767), o + 3);
            scratch.writeInt16LE(clampI((+ax || 0) * 1e4, -32768, 32767), o + 5);
            scratch.writeInt16LE(clampI((+ay || 0) * 1e4, -32768, 32767), o + 7);
            push(o + 9);
        },
        block(slot) {
            const o = head(REC.BLOCK);
            scratch.writeUInt8(slot & 255, o);
            push(o + 1);
        },
        jump(slot, wall) {
            const o = head(REC.JUMP);
            scratch.writeUInt8(slot & 255, o);
            scratch.writeUInt8(wall ? 1 : 0, o + 1);
            push(o + 2);
        },
        hit(target, attacker, damage, kind) {
            const o = head(REC.HIT);
            scratch.writeUInt8(target & 255, o);
            scratch.writeUInt8(attacker == null ? 255 : attacker & 255, o + 1);
            scratch.writeUInt16LE(clampI((+damage || 0) * 10, 0, 65535), o + 2);
            const k = HIT_KINDS.indexOf(kind);
            scratch.writeUInt8(k < 0 ? HIT_KINDS.length - 1 : k, o + 4);
            push(o + 5);
        },
        kill(target, attacker) {
            const o = head(REC.KILL);
            scratch.writeUInt8(target & 255, o);
            scratch.writeUInt8(attacker == null ? 255 : attacker & 255, o + 1);
            push(o + 2);
        },
        pick(slot, id) {
            const o = head(REC.PICK);
            scratch.writeUInt8(slot & 255, o);
            push(str(o + 1, id));
        },
        flow(f) {
            const o = head(REC.FLOW);
            const si = FLOW_STATES.indexOf(f.state);
            scratch.writeUInt8(si < 0 ? 0 : si, o);
            scratch.writeUInt8(isDailyIndex(f.mapIndex) ? DAILY_MAP : clampI(f.mapIndex ?? 255, 0, 255), o + 1);
            scratch.writeUInt8(clampI(f.round ?? 0, 0, 255), o + 2);
            const pts = Array.isArray(f.points) ? f.points.slice(0, 8) : [];
            scratch.writeUInt8(pts.length, o + 3);
            pts.forEach((v, i) => scratch.writeUInt8(clampI(v, 0, 255), o + 4 + i));
            push(o + 4 + pts.length);
        },

        hand(slot, ids) {
            let o = head(REC.HAND);
            const list = ids.slice(0, 12);
            scratch.writeUInt8(slot & 255, o);
            scratch.writeUInt8(list.length, o + 1);
            o += 2;
            for (const id of list) o = str(o, id);
            push(o);
        },
        cards(slot, ids) {
            let o = head(REC.CARDS);
            const list = ids.slice(0, 24);
            scratch.writeUInt8(slot & 255, o);
            scratch.writeUInt8(list.length, o + 1);
            o += 2;
            for (const id of list) o = str(o, id);
            push(o);
        },
    };
}






export function recordPayload(w, from, d) {
    if (!w || !d || typeof d.k !== 'string') return;
    switch (d.k) {
        case 'state':
            w.state(from, d);
            break;
        case 'shoot':
            w.shoot(from, d.x, d.y, d.aimX, d.aimY);
            break;

        case 'hit':
            w.hit(d.target | 0, typeof d.a === 'number' ? d.a | 0 : from, d.damage, 'bullet');
            break;
        case 'kill':
            w.kill(d.target | 0, (d.target | 0) === from ? null : from);
            break;
        case 'block':
            w.block(from);
            break;
        case 'jump':
            w.jump(from, d.wall);
            break;
        case 'pick':
            w.pick(from, d.cardId);
            break;
        case 'flow':
            w.flow(d);
            break;
        default:
            break;
    }
}


export function readRecording(buf) {
    if (buf.subarray(0, 4).toString('ascii') !== 'BRR1') throw new Error('not a BRR1 file');
    const out = [];
    let o = 4;
    const rstr = () => {
        const n = buf.readUInt8(o);
        const s = buf.subarray(o + 1, o + 1 + n).toString('ascii');
        o += 1 + n;
        return s;
    };
    const rbody = () => {
        const r = {
            slot: buf.readUInt8(o),
            x: buf.readInt16LE(o + 1),
            y: buf.readInt16LE(o + 3),
            vx: buf.readInt16LE(o + 5),
            vy: buf.readInt16LE(o + 7),
            aimX: buf.readInt8(o + 9) / 127,
            aimY: buf.readInt8(o + 10) / 127,
            flags: buf.readUInt8(o + 11),
            hp: buf.readUInt16LE(o + 12) / 10,
            maxHp: buf.readUInt16LE(o + 14) / 10,
        };
        o += 16;
        return r;
    };
    while (o < buf.length) {
        const type = buf.readUInt8(o);
        const t = buf.readUInt32LE(o + 1);
        o += 5;
        const r = {
            type,
            t
        };
        switch (type) {
            case REC.STATE:
            case REC.BOT:
                Object.assign(r, rbody());
                break;
            case REC.SHOOT:
                Object.assign(r, {
                    slot: buf.readUInt8(o),
                    x: buf.readInt16LE(o + 1),
                    y: buf.readInt16LE(o + 3),
                    aimX: buf.readInt16LE(o + 5) / 1e4,
                    aimY: buf.readInt16LE(o + 7) / 1e4
                });
                o += 9;
                break;
            case REC.BLOCK:
                r.slot = buf.readUInt8(o);
                o += 1;
                break;
            case REC.JUMP:
                r.slot = buf.readUInt8(o);
                r.wall = !!buf.readUInt8(o + 1);
                o += 2;
                break;
            case REC.HIT:
                Object.assign(r, {
                    target: buf.readUInt8(o),
                    attacker: buf.readUInt8(o + 1),
                    damage: buf.readUInt16LE(o + 2) / 10,
                    kind: HIT_KINDS[buf.readUInt8(o + 4)]
                });
                o += 5;
                break;
            case REC.KILL:
                r.target = buf.readUInt8(o);
                r.attacker = buf.readUInt8(o + 1);
                o += 2;
                break;
            case REC.PICK:
                r.slot = buf.readUInt8(o);
                o += 1;
                r.id = rstr();
                break;
            case REC.FLOW:
                {
                    r.state = FLOW_STATES[buf.readUInt8(o)];r.mapIndex = buf.readUInt8(o + 1);r.round = buf.readUInt8(o + 2);
                    const n = buf.readUInt8(o + 3);r.points = [];
                    for (let i = 0; i < n; i++) r.points.push(buf.readUInt8(o + 4 + i));
                    o += 4 + n;
                    break;
                }
            case REC.CARDS:
                {
                    r.slot = buf.readUInt8(o);
                    const n = buf.readUInt8(o + 1);o += 2;r.ids = [];
                    for (let i = 0; i < n; i++) r.ids.push(rstr());
                    break;
                }
            case REC.DRIVE:
                r.slot = buf.readUInt8(o);
                r.mx = buf.readInt8(o + 1) / 127;
                o += 2;
                break;
            case REC.HAND:
                {
                    r.slot = buf.readUInt8(o);
                    const n = buf.readUInt8(o + 1);o += 2;r.ids = [];
                    for (let i = 0; i < n; i++) r.ids.push(rstr());
                    break;
                }
            case REC.META:
                {
                    const n = buf.readUInt16LE(o);r.meta = JSON.parse(buf.subarray(o + 2, o + 2 + n).toString('utf8'));o += 2 + n;
                    break;
                }
            default:
                throw new Error(`bad record type ${type} at ${o - 5}`);
        }
        out.push(r);
    }
    return out;
}
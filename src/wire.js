/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */































export const WIRE = 2;
export const SNAP_KIND = 0x53;
export const SNAP_HEAD = 13;




export const RIDE_KINDS = new Set(['shoot', 'jump', 'block', 'hit', 'parried', 'stab', 'tur', 'stim', 'cannonfire', 'mapclock']);

const U32 = 1,
    U16 = 2,
    R1 = 3,
    R3 = 4,
    M3 = 5,
    BOOL = 6,
    SIGN = 7,
    ONE = 8;
const SIZE = [0, 4, 2, 4, 2, 4, 0, 0, 0];



export const FIELDS = [
    ['seq', U32],
    ['ep', U16],
    ['x', R1],
    ['y', R1],
    ['vx', R1],
    ['vy', R1],
    ['mx', R3],
    ['aimX', R3],
    ['aimY', R3],
    ['awx', R1],
    ['awy', R1],
    ['ssx', R3],
    ['ssy', R3],
    ['facing', SIGN],
    ['crouching', BOOL],
    ['sliding', BOOL],
    ['slideDir', SIGN],
    ['grounded', BOOL],
    ['sinceGrounded', M3],
    ['hp', R1],
    ['mh', R1],
    ['hid', ONE],
    ['hx', R1],
    ['hy', R1],
    ['hs', ONE],
];

const r1 = (v) => Math.round(v * 10) / 10;
const clamp16 = (n) => (n > 32767 ? 32767 : n < -32767 ? -32767 : n);
const clamp32 = (n) => (n > 2147483647 ? 2147483647 : n < -2147483647 ? -2147483647 : n);

let te = null,
    td = null;
const enc = () => te || (te = new TextEncoder());
const dec = () => td || (td = new TextDecoder());


export function asU8(data) {
    if (data instanceof Uint8Array) return data;
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    return null;
}




export const STATE_TEXT = '{"t":"relay","d":{"k":"state",';


const KEY = 0,
    KEY_OR_END = 1,
    VALUE = 2,
    VALUE_OR_END = 3,
    NEXT = 4;
const MAX_DEPTH = 30;















export function plainStateText(raw) {
    const n = raw.length;
    if (!raw.startsWith(STATE_TEXT)) return false;
    let depth = 1;
    let objs = 1;
    let want = KEY;
    for (let i = STATE_TEXT.length; i < n;) {
        const ch = raw.charCodeAt(i);
        if (want === NEXT || (want === KEY_OR_END && ch === 125) || (want === VALUE_OR_END && ch === 93)) {
            const inObj = ((objs >>> (depth - 1)) & 1) === 1;
            if (ch === 44 && want === NEXT) {
                want = inObj ? KEY : VALUE;
                i++;
                continue;
            }
            if (ch !== (inObj ? 125 : 93)) return false;
            objs &= ~(1 << --depth);
            i++;
            if (depth === 0) return i === n - 1 && raw.charCodeAt(i) === 125;
            want = NEXT;
        } else if (want === KEY || want === KEY_OR_END) {
            if (ch !== 34) return false;
            const j = stringEnd(raw, i + 1);
            if (j < 0 || raw.charCodeAt(j + 1) !== 58) return false;
            if (depth === 1 && j === i + 2 && raw.charCodeAt(i + 1) === 107) return false;
            i = j + 2;
            want = VALUE;
        } else {
            if (ch === 34) {
                const j = stringEnd(raw, i + 1);
                if (j < 0) return false;
                i = j + 1;
            } else if (ch === 123 || ch === 91) {
                if (depth >= MAX_DEPTH) return false;
                if (ch === 123) objs |= 1 << depth;
                depth++;
                i++;
                want = ch === 123 ? KEY_OR_END : VALUE_OR_END;
                continue;
            } else if (ch === 45 || isDigit(ch)) {
                i = numberEnd(raw, i);
                if (i < 0) return false;
            } else if (raw.startsWith('true', i)) i += 4;
            else if (raw.startsWith('false', i)) i += 5;
            else if (raw.startsWith('null', i)) i += 4;
            else return false;
            want = NEXT;
        }
    }
    return false;
}

function isDigit(c) {
    return c >= 48 && c <= 57;
}


function stringEnd(raw, i) {
    for (const n = raw.length; i < n; i++) {
        const c = raw.charCodeAt(i);
        if (c === 34) return i;
        if (c === 92 || c < 32) return -1;
    }
    return -1;
}


function numberEnd(raw, i) {
    if (raw.charCodeAt(i) === 45) i++;
    const c = raw.charCodeAt(i);
    if (c === 48) i++;
    else if (c >= 49 && c <= 57) {
        do i++; while (isDigit(raw.charCodeAt(i)));
    } else return -1;
    if (raw.charCodeAt(i) === 46) {
        i++;
        if (!isDigit(raw.charCodeAt(i))) return -1;
        do i++; while (isDigit(raw.charCodeAt(i)));
    }
    const e = raw.charCodeAt(i);
    if (e === 101 || e === 69) {
        i++;
        const sign = raw.charCodeAt(i);
        if (sign === 43 || sign === 45) i++;
        if (!isDigit(raw.charCodeAt(i))) return -1;
        do i++; while (isDigit(raw.charCodeAt(i)));
    }
    return i;
}


export function isSnap(u8) {
    return !!u8 && u8.length >= SNAP_HEAD && u8[0] === SNAP_KIND;
}


export function hasRiders(u8) {
    return (u8[2] & 1) === 1;
}


export function stampSlot(u8, slot) {
    u8[1] = slot & 255;
    return u8;
}



export function snapOnly(u8) {
    if (!hasRiders(u8)) return u8;
    const end = Math.min(u8.length, SNAP_HEAD + u8[12]);
    const out = new Uint8Array(end);
    out.set(u8.subarray(0, end));
    out[2] &= ~1;
    return out;
}






export function encodeSnap(d, riders = null, dt = 0, slot = 0) {
    let has = 0,
        bits = 0,
        n = 0;
    for (let i = 0; i < FIELDS.length; i++) {
        const v = d[FIELDS[i][0]];
        if (v === undefined || v === null) continue;
        const type = FIELDS[i][1];
        if (type === BOOL) {
            if (typeof v !== 'boolean' && typeof v !== 'number') continue;
            if (v) bits |= 1 << i;
        } else if (type === SIGN) {
            if (typeof v !== 'number') continue;
            if (v >= 0) bits |= 1 << i;
        } else if (type === ONE) {
            if (!v) continue;
        } else if (typeof v !== 'number') continue;
        has |= 1 << i;
        n += SIZE[type];
    }
    const tail = riders && riders.length ? enc().encode(JSON.stringify(riders)) : null;
    const out = new Uint8Array(SNAP_HEAD + n + (tail ? tail.length : 0));
    const view = new DataView(out.buffer);
    out[0] = SNAP_KIND;
    out[1] = slot & 255;
    out[2] = (tail ? 1 : 0) | (d.il ? 2 : 0);
    out[3] = dt > 0 ? Math.min(255, Math.round(dt)) : 0;
    view.setUint32(4, has >>> 0, true);
    view.setUint32(8, bits >>> 0, true);
    out[12] = n;
    let o = SNAP_HEAD;
    for (let i = 0; i < FIELDS.length; i++) {
        if (!((has >>> i) & 1)) continue;
        const v = d[FIELDS[i][0]];
        switch (FIELDS[i][1]) {
            case U32:
                view.setUint32(o, v >>> 0, true);
                o += 4;
                break;
            case U16:
                view.setUint16(o, v & 0xffff, true);
                o += 2;
                break;
            case R1:
                view.setFloat32(o, v, true);
                o += 4;
                break;
            case R3:
                view.setInt16(o, clamp16(Math.round(v * 1000)) | 0, true);
                o += 2;
                break;
            case M3:
                view.setInt32(o, clamp32(Math.round(v * 1000)) | 0, true);
                o += 4;
                break;
            default:
                break;
        }
    }
    if (tail) out.set(tail, o);
    return out;
}






export function decodeSnap(u8) {
    if (!isSnap(u8)) return null;
    const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const has = view.getUint32(4, true);
    const bits = view.getUint32(8, true);
    const end = SNAP_HEAD + u8[12];
    if (end > u8.length) return null;
    const d = {
        k: 'state'
    };
    let o = SNAP_HEAD;
    for (let i = 0; i < FIELDS.length; i++) {
        if (!((has >>> i) & 1)) continue;
        const type = FIELDS[i][1];
        if (o + SIZE[type] > end) return null;
        const key = FIELDS[i][0];
        switch (type) {
            case U32:
                d[key] = view.getUint32(o, true);
                break;
            case U16:
                d[key] = view.getUint16(o, true);
                break;
            case R1:
                {

                    const v = view.getFloat32(o, true);
                    d[key] = Number.isFinite(v) ? r1(v) : null;
                    break;
                }
            case R3:
                d[key] = view.getInt16(o, true) / 1000;
                break;
            case M3:
                d[key] = view.getInt32(o, true) / 1000;
                break;
            case BOOL:
                d[key] = ((bits >>> i) & 1) === 1;
                break;
            case SIGN:
                d[key] = ((bits >>> i) & 1) === 1 ? 1 : -1;
                break;
            case ONE:
                d[key] = 1;
                break;
            default:
                break;
        }
        o += SIZE[type];
    }
    if (u8[3]) d.dt = u8[3];
    if (u8[2] & 2) d.il = 1;
    let riders = null;
    if (u8[2] & 1) {
        try {
            const list = JSON.parse(dec().decode(u8.subarray(end)));
            if (Array.isArray(list)) {
                riders = list.filter((r) => r && typeof r === 'object' && !Array.isArray(r) && RIDE_KINDS.has(r.k));
                if (!riders.length) riders = null;
            }
        } catch (e) {
            riders = null;
        }
    }
    return {
        slot: u8[1],
        d,
        riders
    };
}
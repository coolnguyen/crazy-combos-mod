/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























































export const KINDS = ['leftbottom', 'lefttop', 'left1', 'sides', 'topbottom', 'bottom2', 'top2', 'bottom1', 'top1'];




export const KINDS_BOX = [...KINDS, 'box2', 'box1'];


export const LAYOUT_SIZES = {
    sides: [
        [300, 600],
        [300, 250],
        [160, 600],
        [120, 600]
    ],

    left: [
        [300, 600],
        [160, 600],
        [300, 250],
        [120, 600]
    ],
    left1: [
        [300, 600],
        [160, 600],
        [300, 250],
        [120, 600]
    ],
    leftbottom: [
        [970, 90],
        [728, 90],
        [468, 60],
        [320, 100],
        [320, 50]
    ],
    lefttop: [
        [970, 90],
        [728, 90],
        [468, 60],
        [320, 100],
        [320, 50]
    ],
    topbottom: [
        [970, 90],
        [728, 90],
        [468, 60],
        [320, 100],
        [320, 50]
    ],
    bottom2: [
        [728, 90],
        [468, 60],
        [320, 100],
        [320, 50]
    ],
    top2: [
        [728, 90],
        [468, 60],
        [320, 100],
        [320, 50]
    ],
    bottom1: [
        [970, 90],
        [728, 90],
        [468, 60],
        [320, 100],
        [320, 50]
    ],
    top1: [
        [970, 90],
        [728, 90],
        [468, 60],
        [320, 100],
        [320, 50]
    ],
    box1: [
        [970, 90],
        [728, 90],
        [468, 60],
        [320, 100],
        [320, 50]
    ],
    box2: [
        [970, 90],
        [728, 90],
        [468, 60],
        [320, 100],
        [320, 50]
    ],
};

const BOXES = {
    leftbottom: 2,
    lefttop: 2,
    left1: 1,
    sides: 2,
    topbottom: 2,
    bottom2: 2,
    top2: 2,
    bottom1: 1,
    top1: 1,
    box1: 1,
    box2: 2
};

const PAD = 4;
const EDGE = 8;
const GAP = 14;

const ZERO = {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
};

const same = (a, b) => a[0] === b[0] && a[1] === b[1];



































export function solveLayout(kinds, room, s, sizes, out, opts) {
    if (!(s > 0) || !room || !(room.w > 0) || !(room.h > 0) || !sizes || !sizes.length) return null;
    const max = opts && opts.max > 0 ? opts.max : 2;
    const distinct = !!(opts && opts.distinct);
    const can = (sz) => sizes.some((q) => q && same(q, sz));
    const E = edges(room, out || ZERO);
    for (const kind of kinds || KINDS) {
        const solve = SOLVERS[kind];
        if (!solve || BOXES[kind] > max) continue;
        const list = (LAYOUT_SIZES[kind] || []).filter(can);
        if (!list.length) continue;
        const r = solve(list, room, s, E, distinct, LAYOUT_SIZES.left.filter(can));
        if (r) {
            r.kind = kind;
            return r;
        }
    }
    return null;
}


export function layoutKey(r) {
    if (!r) return '';
    return r.kind + '|' + r.slots.map((q) => `${q.key}:${q.w}x${q.h}@${Math.round(q.x)},${Math.round(q.y)}`).join(';');
}







export function edgeBand(edge, w, h, room, s, out) {
    if (!(s > 0) || !room || !(room.w > 0) || !(room.h > 0)) return null;
    const E = edges(room, out || ZERO);
    const vw = w / s,
        vh = h / s,
        clear = EDGE / s;
    if (vw > E.R - E.L) return null;
    const x = (E.L + E.R - vw) / 2;
    if (edge === 'top') {
        if (vh + clear > topRoom(room, E)) return null;
        return {
            frame: {
                x,
                y: E.T,
                w: vw,
                h: vh
            },
            band: {
                top: Math.max(0, E.T + vh + clear),
                bottom: 0,
                side: 0
            }
        };
    }
    if (vh + clear > bottomRoom(room, E)) return null;
    return {
        frame: {
            x,
            y: E.B - vh,
            w: vw,
            h: vh
        },
        band: {
            top: 0,
            bottom: Math.max(0, room.h - (E.B - vh - clear)),
            side: 0
        }
    };
}







function edges(room, out) {
    const sf = room.safe || ZERO;
    return {
        L: (sf.left || 0) - (out.left || 0),
        R: room.w - (sf.right || 0) + (out.right || 0),
        T: (sf.top || 0) - (out.top || 0),
        B: room.h - (sf.bottom || 0) + (out.bottom || 0),

        gutter: Math.min(out.left || 0, out.right || 0),
    };
}

function sides(list, room, s, E, distinct) {
    const g = room.side;
    if (!g || !offered(g.w)) return null;
    const pad = PAD / s,
        edge = EDGE / s;
    const gw = g.w + E.gutter;
    const y0 = g.y0 == null ? E.T + edge : g.y0;
    const y1 = g.y1 == null ? E.B - edge : g.y1;
    if (!(y1 > y0)) return null;

    const ok = list.filter(([w, h]) => edge + pad + w / s + pad + edge <= gw && h / s + 2 * pad <= y1 - y0);
    if (!ok.length) return null;
    let a = ok[0],
        b = ok[0];
    if (distinct) {
        b = ok.find((q) => !same(q, a));
        if (!b) return null;
    }
    const box = (sz, key, left) => {
        const vw = sz[0] / s,
            vh = sz[1] / s;
        return {
            key,
            w: sz[0],
            h: sz[1],
            x: left ? E.L + edge + pad : E.R - edge - pad - vw,
            y: y0 + (y1 - y0 - vh) / 2,
            vw,
            vh
        };
    };
    const A = box(a, 'a', true),
        B = box(b, 'b', false);

    const into = Math.max(0, A.x + A.vw + pad + edge, room.w - (B.x - pad - edge));
    return {
        slots: [A, B],
        band: {
            top: 0,
            bottom: 0,
            side: into
        }
    };
}









function leftCol(col, room, s, E, band, not) {
    const g = room.left;
    if (!g || typeof g.w !== 'number' || !(col && col.length)) return null;
    const pad = PAD / s,
        edge = EDGE / s;
    const gw = g.w + Math.max(0, -E.L + ((room.safe && room.safe.left) || 0));
    const Y0 = g.y0 == null ? E.T + edge : g.y0;
    const Y1 = g.y1 == null ? E.B - edge : g.y1;
    let pick = null,
        y0 = 0,
        y1 = 0;
    for (const sz of col) {
        if (not && same(not, sz)) continue;
        if (!(edge + pad + sz[0] / s + pad + edge <= gw)) continue;

        const under = band && E.L + edge + pad + sz[0] / s + pad + edge > band.x0;
        const a = under && band.top != null ? Math.max(Y0, band.top + edge) : Y0;
        const b = under && band.bottom != null ? Math.min(Y1, band.bottom - edge) : Y1;
        if (b > a && sz[1] / s + 2 * pad <= b - a) {
            pick = sz;
            y0 = a;
            y1 = b;
            break;
        }
    }
    if (!pick) return null;
    const [w, h] = pick;
    const vw = w / s,
        vh = h / s;
    const box = {
        key: 'l',
        w,
        h,
        x: E.L + edge + pad,
        y: y0 + (y1 - y0 - vh) / 2,
        vw,
        vh
    };
    return {
        box,
        into: Math.max(0, box.x + vw + pad + edge)
    };
}

function left1(list, room, s, E, distinct, col) {
    const c = leftCol(col, room, s, E, null, null);
    return c ? {
        slots: [c.box],
        band: {
            top: 0,
            bottom: 0,
            side: c.into
        }
    } : null;
}

function leftBand(edgeName) {
    return (list, room, s, E, distinct, col) => {
        if (!room.left) return null;
        const bottom = edgeName === 'bottom';
        const maxH = bottom ? bottomRoom(room, E) : topRoom(room, E);


        let f = null,
            b = null,
            c = null;
        for (let j = 0; j < col.length && !c; j++) {
            for (let i = 0; i < list.length && !c; i++) {
                if (bottom) f = bandFit([list[i]], s, maxH, 1, E);
                else {
                    const tf = topFit([list[i]], s, room, E, 1);
                    f = tf && tf.f;
                    if (tf) b = row(f, E.T + f.edge + f.pad, tf.E, 98);
                }
                if (!f) continue;
                if (bottom) b = row(f, E.B - f.edge - f.pad - f.vh, E, 98);
                const x0 = b[0].x - f.pad;
                const band = bottom ? {
                    top: null,
                    bottom: E.B - f.bandH + f.edge,
                    x0
                } : {
                    top: E.T + f.bandH - f.edge,
                    bottom: null,
                    x0
                };
                c = leftCol([col[j]], room, s, E, band, distinct ? f.szs[0] : null);
            }
        }
        if (!c) return null;
        return {
            slots: [c.box, ...b],
            band: bottom ? {
                    top: 0,
                    bottom: Math.max(0, room.h - (E.B - f.bandH)),
                    side: c.into
                } :
                {
                    top: Math.max(0, E.T + f.bandH),
                    bottom: 0,
                    side: c.into
                },
        };
    };
}





function bandFit(list, s, maxH, n, E, distinct) {
    if (!(maxH > 0)) return null;
    const pad = PAD / s,
        edge = EDGE / s,
        gap = GAP / s;
    const across = E.R - E.L - 2 * edge;
    const fit = (szs) => {
        let w = (szs.length - 1) * gap,
            vh = 0;
        for (const [bw, bh] of szs) {
            w += bw / s + 2 * pad;
            vh = Math.max(vh, bh / s);
        }
        const bandH = vh + 2 * pad + 2 * edge;
        return bandH <= maxH && w <= across ? {
            szs,
            s,
            vh,
            bandH,
            pad,
            edge,
            gap
        } : null;
    };
    if (n < 2 || !distinct) {
        for (const sz of list) {
            const f = fit(n < 2 ? [sz] : [sz, sz]);
            if (f) return f;
        }
        return null;
    }
    for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
            if (same(list[i], list[j])) continue;
            const f = fit([list[i], list[j]]);
            if (f) return f;
        }
    }
    return null;
}


function row(f, yTop, E, key0) {
    const n = f.szs.length;
    let total = (n - 1) * (f.gap + 2 * f.pad);
    for (const [w] of f.szs) total += w / f.s;
    let x = (E.L + E.R) / 2 - total / 2;
    const out = [];
    for (let i = 0; i < n; i++) {
        const [w, h] = f.szs[i];
        const vw = w / f.s,
            vh = h / f.s;

        out.push({
            key: String.fromCharCode(key0 + i),
            w,
            h,
            x,
            y: yTop + (f.vh - vh) / 2,
            vw,
            vh
        });
        x += vw + f.gap + 2 * f.pad;
    }
    return out;
}


const offered = (v) => typeof v === 'number' && v >= 0;


function topRoom(room, E) {
    return offered(room.top) ? room.top - E.T : 0;
}

function bottomRoom(room, E) {
    return offered(room.bottom) ? E.B - (room.h - room.bottom) : 0;
}






function topFit(list, s, room, E, n, distinct) {
    const maxH = topRoom(room, E);
    const full = bandFit(list, s, maxH, n, E, distinct);
    const sp = room.topSpan;
    if (!sp) return full ? {
        f: full,
        E
    } : null;

    if (full && E.T + full.bandH - full.edge <= 0) return {
        f: full,
        E
    };
    const E2 = { ...E,
        L: Math.max(E.L, sp.x0),
        R: Math.min(E.R, sp.x1)
    };
    if (!(E2.R > E2.L)) return null;
    const f = bandFit(list, s, maxH, n, E2, distinct);
    return f ? {
        f,
        E: E2
    } : null;
}

const without = (list, sz) => list.filter((q) => !same(q, sz));

function topbottom(list, room, s, E, distinct) {
    let tf = topFit(list, s, room, E, 1);
    let t = tf && tf.f;
    let b = t ? bandFit(distinct ? without(list, t.szs[0]) : list, s, bottomRoom(room, E), 1, E) : null;
    if (distinct && !b) {

        b = bandFit(list, s, bottomRoom(room, E), 1, E);
        tf = b ? topFit(without(list, b.szs[0]), s, room, E, 1) : null;
        t = tf && tf.f;
    }
    if (!t || !b) return null;
    return {
        slots: [
            ...row(t, E.T + t.edge + t.pad, tf.E, 97),
            ...row(b, E.B - b.edge - b.pad - b.vh, E, 98),
        ],
        band: {
            top: Math.max(0, E.T + t.bandH),
            bottom: Math.max(0, room.h - (E.B - b.bandH)),
            side: 0
        },
    };
}

function bottomN(n) {
    return (list, room, s, E, distinct) => {
        const b = bandFit(list, s, bottomRoom(room, E), n, E, distinct);
        if (!b) return null;
        return {
            slots: row(b, E.B - b.edge - b.pad - b.vh, E, 97),
            band: {
                top: 0,
                bottom: Math.max(0, room.h - (E.B - b.bandH)),
                side: 0
            },
        };
    };
}

function topN(n) {
    return (list, room, s, E, distinct) => {
        const tf = topFit(list, s, room, E, n, distinct);
        if (!tf) return null;
        const t = tf.f;
        return {
            slots: row(t, E.T + t.edge + t.pad, tf.E, 97),
            band: {
                top: Math.max(0, E.T + t.bandH),
                bottom: 0,
                side: 0
            },
        };
    };
}






function box1(list, room, s) {
    const minW = room.boxMinW > 0 ? room.boxMinW : 0;
    let best = null;
    for (const b of [room.box, room.box2]) {
        const f = inBox(list, b, s, minW, null);
        if (f && (!best || f.rank < best.rank)) best = f;
    }
    if (!best) return null;
    best.key = 'm';
    return {
        slots: [best],
        band: {
            top: 0,
            bottom: 0,
            side: 0
        }
    };
}






function box2(list, room, s, E, distinct) {
    const minW = room.boxMinW > 0 ? room.boxMinW : 0;
    let a = inBox(list, room.box, s, minW, null);
    let b = inBox(list, room.box2, s, minW, null);
    if (!a || !b) return null;
    if (distinct && a.w === b.w && a.h === b.h) {
        const b2 = inBox(list, room.box2, s, minW, [a.w, a.h]);
        const a2 = b2 ? null : inBox(list, room.box, s, minW, [b.w, b.h]);
        if (b2) b = b2;
        else if (a2) a = a2;
        else return null;
    }
    a.key = 'm';
    b.key = 'n';
    return {
        slots: [a, b],
        band: {
            top: 0,
            bottom: 0,
            side: 0
        }
    };
}






function inBox(list, b, s, minW, not) {
    if (!b || !(b.x1 > b.x0) || !(b.y1 > b.y0)) return null;
    const pad = PAD / s,
        edge = EDGE / s;
    for (let i = 0; i < list.length; i++) {
        const [w, h] = list[i];
        if (w < minW || (not && not[0] === w && not[1] === h)) continue;
        const vw = w / s,
            vh = h / s;
        if (vw + 2 * (pad + edge) > b.x1 - b.x0 || vh + 2 * (pad + edge) > b.y1 - b.y0) continue;
        return {
            key: 'm',
            w,
            h,
            x: (b.x0 + b.x1 - vw) / 2,
            y: (b.y0 + b.y1 - vh) / 2,
            vw,
            vh,
            rank: i
        };
    }
    return null;
}

const SOLVERS = {
    leftbottom: leftBand('bottom'),
    lefttop: leftBand('top'),
    left1,
    sides,
    topbottom,
    bottom2: bottomN(2),
    top2: topN(2),
    bottom1: bottomN(1),
    top1: topN(1),
    box1,
    box2,
};
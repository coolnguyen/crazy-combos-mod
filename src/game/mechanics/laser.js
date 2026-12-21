/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
































const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);


export function normalizeSweep(l) {
    const s = l && l.sweep;
    if (!s || typeof s !== 'object') return null;
    const dx = num(s.dx, 0),
        dy = num(s.dy, 0);
    if (dx === 0 && dy === 0) return null;
    return {
        ax1: num(l.x1, 0),
        ay1: num(l.y1, 0),
        ax2: num(l.x2, 0),
        ay2: num(l.y2, 0),
        dx,
        dy,
        mode: s.mode === 'once' ? 'once' : 'ping',
    };
}







export function sweepStateAt(l, t, out) {
    const sw = l.sweep;
    if (!sw || !(l.period > 0)) {
        out.u = 0;
        out.dir = 1;
        return out;
    }
    const T = l.period;
    const raw = t + l.offset;
    const cyc = Math.floor(raw / T);
    const lt = raw - cyc * T;
    const fwd = sw.mode === 'once' || (cyc & 1) === 0;
    const burnStart = l.off + l.warn;
    let k;
    if (lt < burnStart) k = 0;
    else k = l.on > 0 ? Math.min(1, (lt - burnStart) / l.on) : 1;
    out.u = fwd ? k : 1 - k;
    out.dir = fwd ? 1 : -1;
    return out;
}

const _st = {
    u: 0,
    dir: 1
};


export function laserSegAt(l, t, out) {
    const sw = l.sweep;
    if (!sw) {
        out.x1 = l.x1;
        out.y1 = l.y1;
        out.x2 = l.x2;
        out.y2 = l.y2;
        out.u = 0;
        out.dir = 1;
        return out;
    }
    sweepStateAt(l, t, _st);
    const ox = sw.dx * _st.u,
        oy = sw.dy * _st.u;
    out.x1 = sw.ax1 + ox;
    out.y1 = sw.ay1 + oy;
    out.x2 = sw.ax2 + ox;
    out.y2 = sw.ay2 + oy;
    out.u = _st.u;
    out.dir = _st.dir;
    return out;
}


export function sweepLaser(l, t) {
    const sw = l.sweep;
    if (!sw) return;
    sweepStateAt(l, t, _st);
    const ox = sw.dx * _st.u,
        oy = sw.dy * _st.u;
    l.x1 = sw.ax1 + ox;
    l.y1 = sw.ay1 + oy;
    l.x2 = sw.ax2 + ox;
    l.y2 = sw.ay2 + oy;
    l.sweepU = _st.u;
    l.sweepDir = _st.dir;
}
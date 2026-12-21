/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */








export function hash(n) {
    let x = (n | 0) ^ 0x2f1b3c5d;
    x = (x ^ (x >>> 15)) | 0;
    x = Math.imul(x, 0x27d4eb2d);
    x = (x ^ (x >>> 13)) | 0;
    x = Math.imul(x, 0x165667b1);
    x = (x ^ (x >>> 16)) | 0;
    return (x >>> 0) / 4294967296;
}

const caches = new WeakMap();

export function once(map, build) {
    let c = caches.get(map);
    if (!c) {
        c = build(map);
        caches.set(map, c);
    }
    return c;
}


export function sky(ctx, c, W, H, stops) {
    if (c.skyCtx !== ctx) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        for (const [k, col] of stops) g.addColorStop(k, col);
        c.sky = g;
        c.skyCtx = ctx;
    }
    ctx.fillStyle = c.sky;
    ctx.fillRect(0, 0, W, H);
}


export function glow(ctx, c, key, x, y, r, inner, outer = 'rgba(0,0,0,0)') {
    const k = key + 'Ctx';
    if (c[k] !== ctx) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, inner);
        g.addColorStop(1, outer);
        c[key] = g;
        c[k] = ctx;
    }
    ctx.fillStyle = c[key];
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
}


export function rects(ctx, list, fill) {
    ctx.fillStyle = fill;
    for (let i = 0; i < list.length; i += 4) ctx.fillRect(list[i], list[i + 1], list[i + 2], list[i + 3]);
}


export function ridge(ctx, pts, base, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(pts[0], base);
    for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.lineTo(pts[pts.length - 2], base);
    ctx.closePath();
    ctx.fill();
}


export function ridgePoints(W, yBase, amp, step, seed) {
    const half = [];
    for (let x = 0, i = 0; x <= W / 2; x += step, i++) {
        half.push(x, yBase - hash(seed + i * 13) * amp - Math.sin(i * 0.7 + seed) * amp * 0.25);
    }
    const pts = half.slice();
    for (let i = half.length - 4; i >= 0; i -= 2) pts.push(W - half[i], half[i + 1]);
    return pts;
}


export function slabSeats(ctx, slabs, seat, rim) {
    ctx.fillStyle = seat;
    for (let i = 0; i < slabs.length; i++) {
        const s = slabs[i],
            ox = s.ox || 0;
        ctx.fillRect(s.x + ox - 8, s.y - 7, s.w + 16, s.h + 22);
    }
    if (!rim) return;
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < slabs.length; i++) {
        const s = slabs[i],
            ox = s.ox || 0;
        ctx.rect(s.x + ox - 2.5, s.y - 2.5, s.w + 5, s.h + 5);
    }
    ctx.stroke();
}


export function slabEdges(ctx, slabs, hi, lip = null) {
    ctx.strokeStyle = hi;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < slabs.length; i++) {
        const s = slabs[i],
            ox = s.ox || 0;
        ctx.moveTo(s.x + ox + 8, s.y + 1.5);
        ctx.lineTo(s.x + ox + s.w - 8, s.y + 1.5);
    }
    ctx.stroke();
    if (!lip) return;
    ctx.strokeStyle = lip;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < slabs.length; i++) {
        const s = slabs[i],
            ox = s.ox || 0;
        if (s.h < 30) continue;
        ctx.moveTo(s.x + ox + 6, s.y + s.h - 2);
        ctx.lineTo(s.x + ox + s.w - 6, s.y + s.h - 2);
    }
    ctx.stroke();
}


export function makeMotes(W, H, n, seed, rMin = 1.5, rMax = 5) {
    const d = [];
    for (let i = 0; i < n; i++) {
        d.push(
            120 + hash(seed + i * 31) * (W - 240),
            150 + hash(seed + i * 37) * (H - 450),
            40 + hash(seed + i * 41) * 130,
            24 + hash(seed + i * 43) * 90,
            0.07 + hash(seed + i * 47) * 0.2,
            hash(seed + i * 53) * 6.2831853,
            rMin + hash(seed + i * 59) * (rMax - rMin),
        );
    }
    return d;
}
export function motes(ctx, d, t, fill, rise = 0) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (let i = 0; i < d.length; i += 7) {
        const sp = d[i + 4],
            ph = d[i + 5];
        const x = d[i] + Math.sin(t * sp + ph) * d[i + 2];
        let y = d[i + 1] + Math.cos(t * sp * 0.73 + ph * 1.7) * d[i + 3];
        if (rise) y = d[i + 1] - ((t * rise * (0.6 + sp * 2) + ph * 300) % 1400) + 700;
        const r = d[i + 6];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, 6.2831853);
    }
    ctx.fill();
}


export function frame(ctx, W, H, col) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, W - 28, H - 28);
}



export function mirrorSlabs(W, left) {
    const out = [];
    for (const s of left) {
        const {
            mid,
            ...r
        } = s;
        out.push(r);
        if (!mid) out.push({
            x: W - s.x - s.w,
            y: s.y,
            w: s.w,
            h: s.h
        });
    }
    return out;
}
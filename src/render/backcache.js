/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


































const PAD = 0.06;
const PAD_BANDS = 0.08;

const S = {
    cv: null,
    c: null,
    age: 1e9,
    map: null,
    k: 0,
    key: 0,
    vg: -1,
    z: 1,
    tx: 0,
    ty: 0,
    padX: 0,
    padY: 0,
};



const N = {
    cv: null,
    c: null,
    band: -1,
    cam: {
        x: 0,
        y: 0,
        zoomEff: 1,
        shakeX: 0,
        shakeY: 0
    },
    cull: {
        x0: 0,
        y0: 0,
        x1: 0,
        y1: 0
    },
    z: 1,
    tx: 0,
    ty: 0,
};
const CAM_KEYS = ['x', 'y', 'zoomEff', 'shakeX', 'shakeY'];
const CULL_KEYS = ['x0', 'y0', 'x1', 'y1'];
const _liveCam = {},
    _liveCull = {};


export function releaseBackCache() {
    if (N.cv) {
        N.cv.width = 0;
        N.cv.height = 0;
        N.cv = null;
        N.c = null;
    }
    N.band = -1;
    if (!S.cv) return;
    S.cv.width = 0;
    S.cv.height = 0;
    S.cv = null;
    S.c = null;
    S.map = null;
    S.age = 1e9;
}


export function backCacheInfo() {
    return S.cv ? {
        w: S.cv.width,
        h: S.cv.height,
        age: S.age
    } : null;
}











export function drawBackCached(game, ctx, cam, q, paint, key = 0) {
    if (typeof document === 'undefined' || !cam || !cam.applyTransform || !ctx.drawImage) return false;
    const view = game.view || {
        w: 1920,
        h: 1080
    };
    const pk = game.pixelScale || 1;
    const r = q.backRes || 1;
    const k = pk * r;
    const bands = Math.max(1, q.backBands | 0);
    const pad = bands > 1 ? PAD_BANDS : PAD;
    const padX = view.w * pad,
        padY = view.h * pad;
    const ow = Math.max(1, Math.ceil((view.w + 2 * padX) * k));
    const oh = Math.max(1, Math.ceil((view.h + 2 * padY) * k));
    const z1 = cam.zoomEff || 1;
    const t1x = view.w * 0.5 + (cam.shakeX || 0) - cam.x * z1;
    const t1y = view.h * 0.5 + (cam.shakeY || 0) - cam.y * z1;
    const W = ctx.canvas ? ctx.canvas.width : view.w * pk;
    const H = ctx.canvas ? ctx.canvas.height : view.h * pk;

    let fresh = !S.cv || (bands <= 1 && S.age + 1 >= (q.backEvery | 0)) || S.map !== game.map ||
        Math.abs(S.k - k) > 1e-6 || S.cv.width !== ow || S.cv.height !== oh || S.key !== key ||
        S.vg !== (game.viewGen | 0);
    let A = 0,
        E = 0,
        F = 0;

    if (!fresh && bands > 1 && paintBand(game, cam, paint, bands, k, ow, oh, padX, padY, z1, t1x, t1y)) {
        const t = S.cv;
        S.cv = N.cv;
        N.cv = t;
        const tc = S.c;
        S.c = N.c;
        N.c = tc;
        S.z = N.z;
        S.tx = N.tx;
        S.ty = N.ty;
        S.padX = padX;
        S.padY = padY;
        S.age = 0;
    }
    if (!fresh) {
        A = z1 / (S.z * r);
        E = pk * (t1x - (z1 * (S.padX + S.tx)) / S.z);
        F = pk * (t1y - (z1 * (S.padY + S.ty)) / S.z);

        if (E > 0.5 || F > 0.5 || E + A * ow < W - 0.5 || F + A * oh < H - 0.5) fresh = true;
    }

    if (fresh) {
        try {
            if (!S.cv) {
                S.cv = document.createElement('canvas');
                S.c = S.cv.getContext('2d', {
                    alpha: false
                });
                if (!S.c) {
                    S.cv = null;
                    return false;
                }
            }
            if (S.cv.width !== ow) S.cv.width = ow;
            if (S.cv.height !== oh) S.cv.height = oh;
        } catch (e) {
            releaseBackCache();
            return false;
        }
        const c = S.c;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
        c.imageSmoothingEnabled = true;
        paint(c, k, padX * k, padY * k, padX, padY);
        cam.restore(c);
        N.band = -1;
        S.map = game.map;
        S.k = k;
        S.age = 0;
        S.key = key;
        S.vg = game.viewGen | 0;
        S.z = z1;
        S.tx = t1x;
        S.ty = t1y;
        S.padX = padX;
        S.padY = padY;
        A = 1 / r;
        E = -pk * padX;
        F = -pk * padY;
    } else {
        S.age++;
    }

    ctx.setTransform(A, 0, 0, A, E, F);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const sm = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(S.cv, 0, 0);
    ctx.imageSmoothingEnabled = sm;
    return true;
}



function paintBand(game, cam, paint, bands, k, ow, oh, padX, padY, z1, t1x, t1y) {
    try {
        if (!N.cv) {
            N.cv = document.createElement('canvas');
            N.c = N.cv.getContext('2d', {
                alpha: false
            });
            if (!N.c) {
                N.cv = null;
                return false;
            }
        }
        if (N.cv.width !== ow) N.cv.width = ow;
        if (N.cv.height !== oh) N.cv.height = oh;
    } catch (e) {
        N.cv = null;
        N.c = null;
        N.band = -1;
        return false;
    }
    const cull = game.cull;
    if (N.band < 0) {
        for (const key of CAM_KEYS) N.cam[key] = cam[key] || 0;
        if (cull)
            for (const key of CULL_KEYS) N.cull[key] = cull[key];
        N.z = z1;
        N.tx = t1x;
        N.ty = t1y;
        N.band = 0;
    }
    for (const key of CAM_KEYS) {
        _liveCam[key] = cam[key];
        cam[key] = N.cam[key];
    }
    if (cull)
        for (const key of CULL_KEYS) {
            _liveCull[key] = cull[key];
            cull[key] = N.cull[key];
        }
    const c = N.c;
    const y0 = Math.floor(oh * N.band / bands),
        y1 = Math.ceil(oh * (N.band + 1) / bands);
    try {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.save();
        c.beginPath();
        c.rect(0, y0, ow, y1 - y0);
        c.clip();
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
        c.imageSmoothingEnabled = true;
        paint(c, k, padX * k, padY * k, padX, padY);
        cam.restore(c);
        c.restore();
    } finally {
        for (const key of CAM_KEYS) cam[key] = _liveCam[key];
        if (cull)
            for (const key of CULL_KEYS) cull[key] = _liveCull[key];
    }
    N.band++;
    if (N.band < bands) return false;
    N.band = -1;
    return true;
}
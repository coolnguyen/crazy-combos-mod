/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


























import {
    RIG
} from './gunrig.js';
import {
    gunById,
    partById,
    hasSlot,
    DEFAULT_GUN
} from '../combat/guns.js';

const BASE = 'assets/guns/';
const OUTLINE = 5;
const INK = '#0b0d11';
const HAS_DOM = typeof document !== 'undefined' && typeof Image !== 'undefined';

const images = new Map();

function image(src) {
    if (!HAS_DOM || !src) return null;
    let e = images.get(src);
    if (!e) {
        e = {
            img: new Image(),
            ok: false,
            bad: false
        };
        e.img.onload = () => {
            e.ok = true;
        };
        e.img.onerror = () => {
            e.bad = true;
        };
        e.img.decoding = 'async';
        e.img.src = BASE + src;
        images.set(src, e);
    }
    return e;
}


export function rigOf(gunId) {
    return RIG.guns[gunId] || RIG.guns[DEFAULT_GUN];
}


function norm(gear) {
    const g = gear && RIG.guns[gear.g] ? gear.g : DEFAULT_GUN;
    const R = RIG.guns[g];
    const part = (id) => (id && RIG.parts[id] ? id : '');


    return {
        g,
        m: R.muzzle && hasSlot(g, 'muzzle') ? part(gear && gear.m) : '',
        a: R.rail && hasSlot(g, 'rail') ? part(gear && gear.a) : '',
        z: R.magwell && hasSlot(g, 'mag') ? (part(gear && gear.z) || R.stockMag || '') : '',
    };
}

function srcsOf(n) {
    const out = [RIG.guns[n.g].src];
    for (const id of [n.m, n.a, n.z])
        if (id) out.push(RIG.parts[id].src);
    return out;
}


export function preloadGear(gear) {
    if (!HAS_DOM) return;
    for (const s of srcsOf(norm(gear))) image(s);
}


export function preloadAll() {
    if (!HAS_DOM) return;
    for (const id in RIG.guns) image(RIG.guns[id].src);
    for (const id in RIG.parts) image(RIG.parts[id].src);
}

function ready(n) {
    for (const s of srcsOf(n)) {
        const e = image(s);
        if (!e || !e.ok) return false;
    }
    return true;
}



function devOf(gunId) {
    const g = gunById(gunId);
    return (g && g.dev) || 1;
}






function layersOf(n) {
    const g = RIG.guns[n.g];
    const gpx = (g.tip - g.butt) / g.mm;
    const dev = devOf(n.g);
    const out = [{
        id: n.g,
        src: g.src,
        k: 1,
        ax: 0,
        ay: 0,
        tx: 0,
        ty: 0,
        ang: 0,
        z: 1,
        w: g.w,
        h: g.h,
        body: true
    }];
    if (n.z && g.magwell) {
        const p = RIG.parts[n.z],
            w = g.magwell;
        const k = w.depth / p.depth;
        const sink = Math.min(w.sink, p.feed * k);
        const ang = w.angle || 0;
        out.push({
            id: n.z,
            src: p.src,
            k,
            ax: p.anchor[0],
            ay: p.anchor[1],
            tx: w.x + sink * Math.sin(ang),
            ty: w.y - sink * Math.cos(ang),
            ang,
            z: 0,
            mag: true
        });
    }
    if (n.m && g.muzzle) {
        const p = RIG.parts[n.m];
        const k = gpx / (p.lenPx / p.mm) * dev;
        out.push({
            id: n.m,
            src: p.src,
            k,
            ax: p.anchor[0],
            ay: p.anchor[1],
            tx: g.muzzle[0],
            ty: g.muzzle[1],
            ang: 0,
            z: p.behind ? 0.5 : 2,
            muzzle: true
        });
    }
    if (n.a && g.rail) {
        const p = RIG.parts[n.a];
        const k = gpx / (p.lenPx / p.mm) * dev;
        out.push({
            id: n.a,
            src: p.src,
            k,
            ax: p.anchor[0],
            ay: p.anchor[1],
            tx: (g.rail[0] + g.rail[1]) / 2,
            ty: g.rail[2] + 2,
            ang: 0,
            z: 3
        });
    }
    out.sort((a, b) => a.z - b.z);
    return out;
}


function boxOf(L, img) {
    const w = img.naturalWidth || img.width,
        h = img.naturalHeight || img.height;
    const c = Math.cos(L.ang),
        s = Math.sin(L.ang);
    let x0 = Infinity,
        y0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity;
    for (const [px, py] of [
            [0, 0],
            [w, 0],
            [0, h],
            [w, h]
        ]) {
        const dx = (px - L.ax) * L.k,
            dy = (py - L.ay) * L.k;
        const x = L.tx + dx * c - dy * s,
            y = L.ty + dx * s + dy * c;
        if (x < x0) x0 = x;
        if (y < y0) y0 = y;
        if (x > x1) x1 = x;
        if (y > y1) y1 = y;
    }
    return [x0, y0, x1, y1];
}







export function gearGeom(gear) {
    const n = norm(gear);
    const g = RIG.guns[n.g];
    const gx = g.grip[0],
        gy = g.grip[1];
    let tipX = g.tip;
    if (n.m && g.muzzle) {
        const p = RIG.parts[n.m];
        const k = (g.tip - g.butt) / g.mm / (p.lenPx / p.mm) * devOf(n.g);
        if (!p.behind) tipX = Math.max(tipX, g.muzzle[0] + p.lenPx * k);
    }
    const mw = g.magwell ? [g.magwell.x - gx, g.magwell.y - gy] : [g.grip[0] - gx + (g.support[0] - g.grip[0]) * 0.35, g.support[1] - gy + 30];
    const rack = g.rail ? [(g.rail[0] + g.rail[1]) / 2 - gx, g.rail[2] - gy] : [g.support[0] - gx, g.bore - gy - 20];
    return {
        gun: n.g,
        len: g.tip - g.butt,
        tip: [tipX - gx, g.bore - gy],
        support: [g.support[0] - gx, g.support[1] - gy],
        magwell: mw,
        rack,
        spin: g.spin ? [g.spin[0] - gx, g.spin[1] - gy, g.spin[2] - gx, g.spin[3] - gy] : null,
        hasMag: !!n.z,
    };
}








export function gearEnvelope(gunId, fitsPart) {
    if (!HAS_DOM) return null;
    const g = rigOf(gunId);
    const id = RIG.guns[gunId] ? gunId : DEFAULT_GUN;
    const body = image(g.src);
    if (!body || !body.ok) return null;
    const box = [0, 0, g.w, g.h];
    const grow = (n) => {
        for (const L of layersOf(n)) {
            if (L.body) continue;
            const e = image(L.src);
            if (!e || !e.ok) continue;
            const b = boxOf(L, e.img);
            if (b[0] < box[0]) box[0] = b[0];
            if (b[1] < box[1]) box[1] = b[1];
            if (b[2] > box[2]) box[2] = b[2];
            if (b[3] > box[3]) box[3] = b[3];
        }
    };
    grow(norm({
        g: id
    }));
    for (const pid in RIG.parts) {
        const P = partById(pid);
        if (!P || (fitsPart && !fitsPart(pid))) continue;
        const key = P.slot === 'muzzle' ? 'm' : P.slot === 'rail' ? 'a' : 'z';
        grow(norm({
            g: id,
            [key]: pid
        }));
    }
    return box;
}


export function arenaScale(gunId, r) {
    const G = gunById(gunId) || gunById(DEFAULT_GUN);
    const g = rigOf(gunId);
    return (G.arena * (r / 54)) / (g.tip - g.butt);
}



function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
}


function prepPart(img, scale, add) {
    const w = (img.naturalWidth || img.width) * scale,
        h = (img.naturalHeight || img.height) * scale;
    const pad = Math.ceil(add) + 1;
    const c = makeCanvas(w + 2 * pad, h + 2 * pad);
    const x = c.getContext('2d');
    if (add >= 0.75) {

        const sil = makeCanvas(c.width, c.height);
        const sx = sil.getContext('2d');
        sx.drawImage(img, pad, pad, w, h);
        sx.globalCompositeOperation = 'source-in';
        sx.fillStyle = INK;
        sx.fillRect(0, 0, sil.width, sil.height);
        const n = 12;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            x.drawImage(sil, Math.cos(a) * add, Math.sin(a) * add);
        }
    }
    x.drawImage(img, pad, pad, w, h);
    return {
        c,
        pad
    };
}


function ringUnder(src, px, col) {
    const pad = Math.ceil(px) + 2;
    const out = makeCanvas(src.width + 2 * pad, src.height + 2 * pad);
    const x = out.getContext('2d');
    const sil = makeCanvas(out.width, out.height);
    const sx = sil.getContext('2d');
    sx.drawImage(src, pad, pad);
    sx.globalCompositeOperation = 'source-in';
    sx.fillStyle = col;
    sx.fillRect(0, 0, sil.width, sil.height);
    const n = px > 3 ? 20 : 12;
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        x.drawImage(sil, Math.cos(a) * px, Math.sin(a) * px);
    }
    x.drawImage(src, pad, pad);
    return {
        c: out,
        pad
    };
}

const cache = new Map();
const CACHE_MAX = 40;

function keyOf(n, res, style) {
    return `${n.g}|${n.m}|${n.a}|${n.z}|${res.toFixed(4)}|${style}`;
}










export function gearSprite(gear, res, style = 'arena') {
    if (!HAS_DOM) return null;
    const n = norm(gear);
    if (!ready(n)) return null;
    const key = keyOf(n, res, style);
    let sp = cache.get(key);
    if (sp) {
        cache.delete(key);
        cache.set(key, sp);
        return sp;
    }

    const g = RIG.guns[n.g];
    const layers = layersOf(n);
    let x0 = Infinity,
        y0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity;
    for (const L of layers) {
        const b = boxOf(L, image(L.src).img);
        if (b[0] < x0) x0 = b[0];
        if (b[1] < y0) y0 = b[1];
        if (b[2] > x1) x1 = b[2];
        if (b[3] > y1) y1 = b[3];
    }
    const pad = 4;
    const W = (x1 - x0) * res + 2 * pad,
        H = (y1 - y0) * res + 2 * pad;
    const main = makeCanvas(W, H),
        magC = makeCanvas(W, H);
    const mx = main.getContext('2d'),
        gx = magC.getContext('2d');
    const toCx = (x) => (x - x0) * res + pad,
        toCy = (y) => (y - y0) * res + pad;
    let magAt = null,
        magSprite = null;
    for (const L of layers) {
        const img = image(L.src).img;
        const scale = L.k * res;
        const add = L.body ? 0 : Math.max(0, OUTLINE * (1 - L.k)) * res;
        const pp = L.body ? null : prepPart(img, scale, add);
        const ctx = L.mag ? gx : mx;
        ctx.save();
        ctx.translate(toCx(L.tx), toCy(L.ty));
        if (L.ang) ctx.rotate(L.ang);
        if (pp) ctx.drawImage(pp.c, -L.ax * scale - pp.pad, -L.ay * scale - pp.pad);
        else ctx.drawImage(img, -L.ax * scale, -L.ay * scale, (img.naturalWidth || img.width) * scale, (img.naturalHeight || img.height) * scale);
        ctx.restore();
        if (L.mag) {
            magAt = [toCx(L.tx), toCy(L.ty), L.ang];
            magSprite = {
                c: pp.c,
                ax: L.ax * scale + pp.pad,
                ay: L.ay * scale + pp.pad
            };
        }
    }
    let outMain = main,
        outMag = magC,
        off = 0;
    if (style === 'arena') {
        const px = 2;
        const a = ringUnder(main, px, INK),
            b = ringUnder(magC, px, INK);
        outMain = a.c;
        outMag = b.c;
        off = a.pad;
        if (magSprite) {
            const s = ringUnder(magSprite.c, px, INK);
            magSprite = {
                c: s.c,
                ax: magSprite.ax + s.pad,
                ay: magSprite.ay + s.pad
            };
        }
    } else if (style === 'shop') {


        const both = makeCanvas(W, H);
        const bx = both.getContext('2d');
        bx.drawImage(magC, 0, 0);
        bx.drawImage(main, 0, 0);
        const rim = Math.max(2, 7 * (res * 1.6));
        const white = ringUnder(both, rim, '#ffffff');
        const ink = ringUnder(white.c, Math.max(1, rim * 0.18), 'rgba(11,13,17,0.85)');
        outMain = ink.c;
        outMag = null;
        off = white.pad + ink.pad;
    }
    if (magAt) {
        magAt[0] += off;
        magAt[1] += off;
    }
    sp = {
        main: outMain,
        mag: outMag,
        magSprite,
        magAt,
        ox: toCx(g.grip[0]) + off,
        oy: toCy(g.grip[1]) + off,
        res,
        geom: gearGeom(gear),
        gun: n.g,
    };
    cache.set(key, sp);
    if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
    return sp;
}






export function fitSprite(gear, maxW, maxH, style = 'shop') {
    if (!HAS_DOM) return null;
    const n = norm(gear);
    if (!ready(n)) return null;

    let x0 = Infinity,
        y0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity;
    for (const L of layersOf(n)) {
        const b = boxOf(L, image(L.src).img);
        if (b[0] < x0) x0 = b[0];
        if (b[1] < y0) y0 = b[1];
        if (b[2] > x1) x1 = b[2];
        if (b[3] > y1) y1 = b[3];
    }
    const res = Math.min(maxW / (x1 - x0), maxH / (y1 - y0));

    const q = Math.max(0.01, Math.round(res * 200) / 200);
    return gearSprite(gear, q, style);
}


export function slotBoxes(gear, sp) {
    if (!sp) return null;
    const n = norm(gear);
    const g = RIG.guns[n.g];
    const out = {};
    const res = sp.res;

    const X = (x) => sp.ox + (x - g.grip[0]) * res,
        Y = (y) => sp.oy + (y - g.grip[1]) * res;
    for (const L of layersOf(n)) {
        if (L.body) continue;
        const b = boxOf(L, image(L.src).img);
        const slot = L.mag ? 'mag' : (L.muzzle ? 'muzzle' : 'rail');

        if (L.mag && g.magwell) b[1] = Math.max(b[1], g.magwell.y - 12);
        out[slot] = [X(b[0]), Y(b[1]), X(b[2]), Y(b[3])];
    }

    const open = {
        muzzle: !!g.muzzle && hasSlot(n.g, 'muzzle'),
        rail: !!g.rail && hasSlot(n.g, 'rail'),
        mag: !!g.magwell && hasSlot(n.g, 'mag')
    };
    const wellBox = () => [X(g.magwell.x - g.magwell.depth), Y(g.magwell.y - 10), X(g.magwell.x + g.magwell.depth), Y(g.magwell.y + 120)];
    if (!out.muzzle && open.muzzle) out.muzzle = [X(g.muzzle[0] - 10), Y(g.bore - 40), X(g.tip + 40), Y(g.bore + 40)];
    if (!out.rail && open.rail) out.rail = [X(g.rail[0]), Y(g.rail[2] - 40), X(g.rail[1]), Y(g.rail[2] + 12)];
    if (!out.mag && open.mag) out.mag = wellBox();

    const miss = {};
    if (!open.muzzle) miss.muzzle = [X(g.tip - 60), Y(g.bore - 40), X(g.tip + 30), Y(g.bore + 40)];
    if (!open.rail) miss.rail = [X((g.butt + g.tip) / 2 - 80), Y(g.bore - 120), X((g.butt + g.tip) / 2 + 80), Y(g.bore - 60)];

    if (!open.mag) {
        miss.mag = g.magwell ?
            [X(g.magwell.x - g.magwell.depth * 0.8), Y(g.magwell.y - 90), X(g.magwell.x + g.magwell.depth * 0.8), Y(g.magwell.y + 12)] :
            [X(g.grip[0] + 40), Y(g.bore + 40), X(g.grip[0] + 200), Y(g.bore + 140)];
    }
    return {
        have: out,
        miss
    };
}


export function artImage(src) {
    const e = image(src);
    return e && e.ok ? e.img : null;
}


export function _clearGunArt() {
    cache.clear();
}
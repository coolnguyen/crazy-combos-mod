/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





























export const LIB = 1;



const num = (min, max, def) => ({
    t: 'num',
    min,
    max,
    def
});
const int = (min, max, def) => ({
    t: 'int',
    min,
    max,
    def
});
const alpha = (def) => num(0, 1, def);
const col = (def) => ({
    t: 'col',
    def
});
const bool = (def) => ({
    t: 'bool',
    def
});
const pick = ( of , def) => ({
    t: 'enum',
    of ,
    def
});
const img = (req = true) => ({
    t: 'img',
    req
});
const tiers3 = (max, def) => ({
    t: 'tiers',
    max,
    def
});
const vec = (items, def) => ({
    t: 'vec',
    items,
    def
});
const list = (max, item, def = []) => ({
    t: 'list',
    max,
    item,
    def
});
const obj = (props, def) => ({
    t: 'obj',
    props,
    def
});
const env = {
    t: 'env',
    def: null
};
const ref = (fx, def = '') => ({
    t: 'ref',
    fx,
    def
});
const refs = (fx, max) => ({
    t: 'refs',
    fx,
    max,
    def: []
});
const seed = int(-2147483648, 2147483647, 0);
const region = {
    t: 'region',
    def: 'view'
};
const slabList = (def = []) => ({
    t: 'slabs',
    def
});
const FLICKERS = ['hum', 'steady', 'flame', 'candle', 'lantern', 'mains', 'soft', 'blink'];
const tiersMask = (def) => vec([int(0, 1, def[0]), int(0, 1, def[1]), int(0, 1, def[2])], def);

const SLOTTABLE = ['glitter', 'aura', 'footFx', 'floaters', 'glows', 'particles', 'sparks', 'drips', 'strike', 'fireworks'];














const UNIT_MS = 0.4;
const SCREEN = 1920 * 1080;


const PX_IMG = 8.5,
    PX_GLOW = 12.6,
    PX_LIN = 3.45,
    PX_FILL = 1.5,
    PLATE_MS = 5.9,
    SHAFT = 3.2;
const BLOB = 0.014,
    CALL = 0.001;

const viewsOf = (W, H) => [
    [W * 0.25, H * 0.76, 1280, 720, 0.5625],
    [W * 0.5, H * 0.68, 1280, 720, 0.5625],
    [W * 0.5, H * 0.5, 2400, 1350, 0.16]
];


function look(G, x, y, w, h) {
    let px = 0,
        part = 0,
        n = 0;
    for (const [cx, cy, hw, hh, z2] of G.views) {
        const a = Math.min(x + w, cx + hw) - Math.max(x, cx - hw);
        const b = Math.min(y + h, cy + hh) - Math.max(y, cy - hh);
        if (a <= 0 || b <= 0) continue;
        px += a * b * z2;
        part += (a * b) / Math.max(1, w * h);
        n++;
    }
    const V = G.views.length;
    return [px / (V * SCREEN), part / V, n / V];
}
const shown = (G, x, y, w, h) => look(G, x, y, w, h)[0];

const spread = (G, area, x, y, w, h) => shown(G, x, y, w, h) * area / Math.max(1, w * h);

function glowMs(G, x, y, rx, ry, top = -Infinity) {
    const y0 = Math.max(y - ry, top),
        h = y + ry - y0;
    if (h <= 0) return 0;
    const [px, , n] = look(G, x - rx, y0, 2 * rx, h);
    return PX_GLOW * px + BLOB * n;
}
const units = (ms) => ms.map((m) => Math.round((m / UNIT_MS) * 100) / 100);
const flat = (ms) => units([ms, ms, ms]);

const wx = (G, p, x) => (p.space === 'plate' ? G.PX + x * G.PW : x);
const wy = (G, p, y) => (p.space === 'plate' ? G.PY + y * G.PH : y);

function aspect(G, key) {
    const f = key && G.files[key];
    return f && f.w > 0 && f.h > 0 ? f.h / f.w : 1;
}

function lampsOf(L, bit, W) {
    const out = [];
    if (!L || !Array.isArray(L.list)) return out;
    for (const l of L.list) {
        if (bit && !(l[6] & bit)) continue;
        out.push([l[0], l[1], l[2]]);
        if (L.mirror && !(l[6] & 4)) out.push([W - l[0], l[1], l[2]]);
    }
    return out;
}

function topsFor(sel, G, extend) {
    if (!G.slabs) return Array.from({
        length: 20
    }, (_, k) => [200 * k, 200 * k + 400, G.H * 0.68, -1]);
    const idx = sel === 'tops' ? G.slabs.map((s, k) => k).filter((k) => G.slabs[k][2] < G.W * 0.9) : sel.filter((k) => k < G.slabs.length);
    return idx.map((k) => {
        const [x, y, w] = G.slabs[k];
        return [x - (extend && x === 0 ? extend : 0), x + w + (extend && x + w === G.W ? extend : 0), y, k];
    });
}



function mirrorCost(p, G) {
    const Y = p.y,
        D = p.depth,
        W = G.W;
    const x0 = Math.max(-300, G.PX),
        x1 = Math.min(W + 300, G.PX + G.PW);
    const fill = p.img ? PX_FILL * shown(G, -500, Y + D, W + 1000, G.H + 300 - Y - D) : PX_LIN * shown(G, -500, Y, W + 1000, G.H + 300 - Y);
    const paint = p.img ? PX_IMG * shown(G, x0, Y, x1 - x0, D) : 0;
    const kit = p.kit ? PX_IMG * shown(G, p.kit.x, Y, p.kit.w, D) : 0;
    let streak = 0,
        second = 0;
    if (p.streaks) {
        const sk = p.streaks;
        for (const [x, y] of lampsOf(G.byId(sk.of), 0, W)) {
            const d = Y - y,
                len = Math.min(D, sk.len[0] + d * sk.len[1]);
            streak += glowMs(G, x, Y + len * 0.5, sk.w[0] + d * sk.w[1], len * 0.55, Y);
            if (sk.second) second += glowMs(G, x, Y + len * sk.second[3], sk.second[1] + d * sk.second[2], len * sk.second[4], Y);
        }
    }
    let laps = 0;
    if (p.laps) {
        for (const [a, b] of topsFor(p.laps.slabs, G, p.laps.extend)) {
            for (let x = a + p.laps.from; x < b; x += p.laps.step) laps += glowMs(G, x, Y + p.laps.dy, p.laps.rx, p.laps.ry, Y);
        }
    }
    const glints = p.glints ? look(G, 0, Y, W, D)[1] : 0;
    const kerb = p.kerb && p.kerb.h > 0 ? CALL + PX_FILL * shown(G, x0, Y, x1 - x0, p.kerb.h) : 0;
    return units([0, 1, 2].map((t) => 0.15 + fill + paint + kit + kerb +
        ((p.img ? 1 : 0) + (p.kit ? 1 : 0)) * CALL * p.strips[t] +
        p.glows.reduce((s, g) => s + (g.tiers[t] ? glowMs(G, g.px >= -0.5 ? G.PX + g.px * G.PW : g.x, Y + g.dy, g.rx, g.ry, Y) : 0), 0) +
        streak + (t === 0 ? second : 0) +
        (p.fighters ? 0.05 : 0) + (p.bullets ? 0.03 : 0) +
        (p.glints ? 0.003 * p.glints.n[t] * glints : 0) +
        (p.laps && p.laps.tiers[t] ? laps : 0)));
}


function stripCost(p, G) {
    const fs = p.faces ? p.faces.slabs : [];
    const faced = (k) => fs === 'tops' || (Array.isArray(fs) && fs.includes(k));
    const tile = p.tile > 0 ? p.tile : p.t / aspect(G, p.tex && p.tex.img);
    let ms = 0.05;
    for (const [a, b, y, k] of topsFor(p.slabs, G, p.extend)) {
        const w = b - a,
            [, , n] = look(G, a, y, w, 80);
        ms += 0.02 * n + CALL * n * (Math.ceil(w / tile) + 6) + PX_IMG * shown(G, a, y, w, p.t);
        if (p.faces && faced(k)) {
            const fy = y + p.t + p.faces.top,
                h = p.faces.to - fy;
            if (h > 0) ms += CALL * n * Math.ceil(w / (h / aspect(G, p.faces.img))) + PX_IMG * shown(G, a, fy, w, h);
        } else if (p.shadow[0] > 0) ms += PX_LIN * shown(G, a, y + p.t + p.shadowDy, w, p.shadow[0]);
    }
    return flat(ms);
}


function stringsCost(p, G) {
    const ropes = [];
    for (const s of p.list) {
        ropes.push(s);
        if (p.mirror) ropes.push([G.W - s[0], s[1], G.W - s[2], s[3], s[4], s[5]]);
    }
    const ah = p.imgs.length ? p.imgs.reduce((a, k) => a + aspect(G, k), 0) / p.imgs.length : 1.15;
    let body = 0,
        glow = 0;
    for (const [ax, ay, bx, by, sag, cnt] of ropes) {
        const [, , n] = look(G, Math.min(ax, bx), Math.min(ay, by) - 10, Math.abs(bx - ax), Math.abs(by - ay) + sag + 100);
        body += n * 0.01;
        const cx = (ax + bx) / 2,
            cy = (ay + by) / 2 + sag * 2;
        for (let k = 1; k <= cnt; k++) {
            const u = k / (cnt + 1),
                x = (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * cx + u * u * bx;
            const y = (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * cy + u * u * by;
            body += n * 0.026 + PX_IMG * shown(G, x - p.w / 2, y + p.dy, p.w, p.w * ah);
            if (p.glow) glow += glowMs(G, x, y + p.glow.dy, p.glow.r, p.glow.r);
        }
    }
    return units([0, 1, 2].map((t) => body + (p.glow && p.glow.tiers[t] ? glow : 0)));
}





const STRIKE_LIT = 0.7;
const PX_ADD = 1.5;
const PX_WEDGE = 17;
const PX_ROT = 25;



function strikeCost(p, G) {
    const S = p.of ? G.byId(p.of) : p;
    if (!S || S.fx !== 'strike') return flat(0);
    const duty = Math.min(1, (S.rate * STRIKE_LIT) / S.slot);
    const r = S.rect;
    const bolts = S.bolts.length ? S.bolts : [
        [0.5, 0.5, 1]
    ];
    let tw = 0;
    for (const b of bolts) tw += b[2];
    let ms = 0;
    for (const b of bolts) {
        const share = tw > 0 ? b[2] / tw : 1 / bolts.length;
        const bx = G.PX + (r[0] + (b[0] + b[1]) * 0.5 * r[2]) * G.PW;
        let m = 0;
        if (!p.of && p.img && S.bolts.length) {
            m += CALL + PX_GLOW * shown(G, G.PX + (r[0] + b[0] * r[2]) * G.PW, G.PY + r[1] * G.PH, (b[1] - b[0]) * r[2] * G.PW, r[3] * G.PH);
        }
        if (p.glow) m += glowMs(G, bx, G.PY + p.glow.dy * G.PH, p.glow.rx, p.glow.ry);
        for (const [x, y, rx, ry, , follow] of p.light) m += glowMs(G, follow ? bx + x : x, y, rx, ry);
        if (p.flash > 0) m += PX_ADD;
        ms += share * m;
    }
    return flat(0.01 + duty * ms);
}



function fireworksCost(p, G) {
    const S = p.of ? G.byId(p.of) : p;
    if (!S || S.fx !== 'fireworks') return flat(0);
    const alive = (S.rise + S.life) / S.every;
    const [ax, ay, aw, ah] = S.area;
    if (p.of) {
        const lit = Math.min(S.life, 0.625) / S.every;
        let ms = 0;
        for (const [dx, y, rx, ry, , dyk] of p.light) {
            const box = [ax + dx - rx, y - ry, aw + 2 * rx, 2 * ry + Math.abs(dyk)];
            ms += 0.55 * lit * (PX_GLOW * spread(G, 4 * rx * ry, ...box) + BLOB * look(G, ...box)[1]);
        }
        return flat(0.01 + ms);
    }
    const reach = S.size * 1.4;
    const band = [ax - reach, ay - reach, aw + 2 * reach, ah + 2 * reach];
    const [, part] = look(G, ...band);
    const burst = (S.life / (S.rise + S.life));
    const px = 4 * (1.3 * S.size) ** 2 + 4 * reach * reach * Math.min(1, 0.45 / S.life);
    const glow = 0.6 * burst * (PX_GLOW * spread(G, px, ...band) + 2 * BLOB * part) + (1 - burst) * (BLOB + 0.002) * part;
    const stars = S.stars[0] + S.stars[1] / 2;
    return units([0, 1, 2].map((t) => alive * (glow + burst * part * 0.0012 * stars * p.density[t] * (p.inner && t < 2 ? 2 : 1))));
}


function spotsCost(p, G) {
    const side = [0, 0, 0];
    const lamps = [];
    for (const [x, y] of p.list) {
        lamps.push([x, y, 0]);
        if (p.mirror) lamps.push([G.W - x, y, 1]);
    }
    lamps.forEach(([X, Y, twin], q) => {
        let len, box;
        if (p.aim === 'hunt') {
            const [mx, my, w1, w2] = p.mark;
            const ax = twin ? G.W - mx : mx,
                wander = w1 + w2 + p.w[1];
            len = Math.hypot(ax - X, my - Y);
            box = [Math.min(X, ax) - wander, Math.min(Y, my) - p.w[1], Math.abs(ax - X) + 2 * wander, Math.abs(my - Y) + 2 * p.w[1]];
        } else {
            len = p.len;
            const moves = Array.isArray(p.moves) && p.moves.length ? p.moves : null;
            const sw = Math.min(Math.PI / 2, moves ? Math.max(...moves.map((m) => Math.abs(m[0]) + Math.abs(m[1]))) : Math.abs(p.angle[0]) + p.angle[1]);
            box = [X - len * Math.sin(sw) - p.w[1], Y, 2 * (len * Math.sin(sw) + p.w[1]), len];
        }
        const beam = 5 * CALL + PX_WEDGE * spread(G, len * (p.w[0] + p.w[1]), ...box);

        const core = p.core ? 4 * PX_WEDGE * spread(G, len * p.core.len * (p.core.w[0] + p.core.w[1]), ...box) : 0;
        const lens = p.lens ? glowMs(G, X, Y + p.lens.dy, p.lens.rx, p.lens.ry) : 0;
        let pool = 0;
        if (p.pool) {
            if (p.aim === 'hunt') pool = glowMs(G, twin ? G.W - p.mark[0] : p.mark[0], p.mark[1] + p.pool.dy, p.pool.rx, p.pool.ry);
            else pool = PX_GLOW * spread(G, 4 * p.pool.rx * p.pool.ry, box[0], p.pool.y + p.pool.dy - p.pool.ry, box[2], 2 * p.pool.ry) + BLOB;
        }
        const low = !(p.lowHalf && ((p.mirror ? q >> 1 : q) % 2));
        side[0] += beam + core + lens + pool;
        side[1] += beam + lens + pool;
        if (low) side[2] += beam + lens + pool;
    });
    return units(side);
}

const X = num(-2400, 6800, 0);
const Y = num(-1600, 4100, 0);
const LEN = num(0, 6000, 0);
const F = num(-0.5, 1.5, 0);
const SLAB = int(0, 63, 0);






export const EFFECTS = {

    plate: {
        z: 'back',
        hooks: ['back'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        keep: true,
        params: {
            img: img(),
            x: num(-2000, 0, -400),
            w: num(1000, 12000, 5200),
            bottom: num(0, 4100, 2206),
            parallax: vec([num(0, 0.2, 0.1), num(0, 0.05, 0.02)], [0.1, 0.02]),
            sky: col('#242938'),
        },
        cost: () => flat(PLATE_MS),
    },


    plateLayer: {
        z: 'back',
        hooks: ['back'],
        spaces: ['plate'],
        tiers: [1, 1, 1],
        params: {
            img: img(),
            rect: vec([F, F, num(0, 1.5, 0.1), num(0, 1.5, 0.1)], [0, 0, 1, 1]),
            blend: pick(['over', 'lighter', 'screen'], 'lighter'),
            alpha: alpha(1),
            env,
        },

        cost: (p, G) => flat(CALL + (p.blend === 'over' ? PX_IMG : PX_GLOW) * shown(G, G.PX + p.rect[0] * G.PW, G.PY + p.rect[1] * G.PH, p.rect[2] * G.PW, p.rect[3] * G.PH)),
    },


    shafts: {
        z: 'back',
        hooks: ['back'],
        spaces: ['world'],
        tiers: [1, 1, 0],
        params: {
            rect: vec([X, Y, num(100, 9000, 4800), num(100, 6000, 2300)], [-200, -60, 4800, 2300]),
            res: vec([int(16, 512, 220), int(16, 512, 116)], [220, 116]),
            quads: list(6, vec([num(-64, 576, 0), num(-64, 576, 0), num(-64, 576, 0), num(-64, 576, 0),
                num(-64, 576, 0), num(-64, 576, 0), num(-64, 576, 0), num(-64, 576, 0)
            ])),
            mirror: bool(true),
            colour: col('#78a0e6'),
            stops: list(6, vec([num(0, 1, 0), alpha(0)]), [
                [0, 0],
                [0.15, 0.5],
                [0.75, 0.2],
                [1, 0]
            ]),
            passes: list(4, vec([num(0, 16, 0), alpha(0.5)]), [
                [0, 0.5],
                [3, 0.3],
                [6, 0.2]
            ]),
            spread: vec([num(0, 3, 1), num(0, 3, 1.5)], [1, 1.5]),
            alpha: num(0, 0.3, 0.16),
            breath: vec([num(0, 0.05, 0.03), num(0, 4, 0.4)], [0.03, 0.4]),
            parallax: num(0, 1, 0.5),
        },
        cost: (p, G) => flat(0.1 + SHAFT * p.passes.length * shown(G, p.rect[0], p.rect[1], p.rect[2], p.rect[3])),
    },


    stream: {
        z: 'back',
        hooks: ['back'],
        spaces: ['plate', 'world'],
        tiers: [1, 1, 1],
        params: {
            x: num(-2400, 6800, 0.5),
            y0: num(-1600, 4100, 0.1),
            y1: num(-1600, 4100, 0.6),
            knots: tiers3(24, [16, 8, 8]),
            speed: num(0.05, 4, 0.9),
            colour: col('#fff0c8'),
            alpha: num(0, 1, 0.22),
            w: num(2, 40, 12),
            len: vec([num(4, 200, 30), num(0, 300, 60)], [30, 60]),
            drift: num(-20, 20, 2),
            pad: vec([num(0, 200, 30), num(0, 200, 40)], [30, 40]),
        },
        cost: (p) => units(p.knots.map((n) => 0.02 + 0.002 * n)),
    },


    glows: {
        z: 'back',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['world', 'plate'],
        tiers: [1, 1, 1],
        params: {
            list: list(24, vec([X, Y, num(1, 1600, 100), num(1, 1600, 100), col('#ffffff'), alpha(1),
                int(-1, 63, -1), num(-10, 10, 0)
            ])),
            env,
            blend: pick(['lighter', 'over', 'screen'], 'lighter'),
        },
        cost: (p, G) => flat(p.list.reduce((s, g) => s + glowMs(G, wx(G, p, g[0]), wy(G, p, g[1]), g[2], g[3]), 0)),
    },


    sparks: {
        z: 'back',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['plate', 'world'],
        tiers: [1, 1, 0],
        params: {
            at: vec([X, Y], [0.5, 0.6]),
            n: tiers3(160, [120, 60, 0]),
            seed,
            angle: vec([num(0, 1, 0.08), num(0, 1, 0.92)], [0.08, 0.92]),
            speed: vec([num(0, 1, 0.45), num(0, 1, 1)], [0.45, 1]),
            v: num(20, 1200, 380),
            vary: vec([num(0, 2, 0.7), num(0, 2, 0.6)], [0.7, 0.6]),
            jitter: num(0, 1, 0.4),
            period: vec([num(0.2, 4, 0.7), num(0.2, 4, 1.4)], [0.7, 1.4]),
            life: num(0.1, 1, 0.9),
            g: num(0, 2000, 520),
            tail: num(0, 0.1, 0.03),
            colour: col('#ffd682'),
            width: num(0.5, 6, 2.2),
            alpha: alpha(0.85),
        },
        cost: (p) => units(p.n.map((n) => 0.03 + 0.0022 * n)),
    },





    particles: {
        z: 'back',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: {
            kind: pick(['rise', 'fall', 'twinkle'], 'rise'),
            region,
            parallax: vec([num(0, 1, 0), num(0, 1, 0)], [0, 0]),
            avoid: vec([X, Y, num(0, 2000, 0)], [0, 0, 0]),
            tw: vec([num(0, 6, 1.3), num(0, 6, 2), num(0, 100, 40)], [1.3, 2, 40]),

            n: tiers3(200, [90, 45, 0]),
            seed,
            speed: num(0, 1, 0.035),
            speedR: vec([num(0, 4, 0.6), num(0, 4, 1.4)], [0.6, 1.4]),
            ky: num(0, 20, 7.3),
            kx: num(0, 20, 1),
            sway: vec([num(0, 8, 0.7), num(0, 0.1, 0.01)], [0.7, 0.01]),
            size: num(0.3, 12, 2.2),
            sizeR: vec([num(0, 4, 0.6), num(0, 4, 1.4)], [0.6, 1.4]),
            colour: col('#ffaa50'),
            alpha: alpha(0.5),
            blend: pick(['lighter', 'over', 'screen'], 'lighter'),
            pad: num(0, 400, 100),
        },
        cost: (p, G) => {
            const seen = Array.isArray(p.region) ? look(G, p.region[0], p.region[1], p.region[2], p.region[3])[2] : 1;
            return units(p.n.map((n) => (0.03 + 0.003 * n) * seen));
        },
    },





    cables: {
        z: 'back',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: {
            list: list(32, vec([X, Y, X, Y])),
            w: num(1, 24, 3),
            colour: col('#46464c'),
            alpha: alpha(0.9),
            ride: int(-1, 63, -1),
            rideEnd: pick(['low', 'high', 'both'], 'low'),
        },
        cost: (p, G) => flat(p.list.reduce((s, [x0, y0, x1, y1]) => s + CALL +
            PX_FILL * spread(G, p.w * Math.hypot(x1 - x0, y1 - y0), Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) + p.w, Math.abs(y1 - y0) + p.w), 0)),
    },



    prop: {
        z: 'slabs',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        keep: true,
        params: {
            img: img(),
            rect: vec([X, Y, num(1, 6000, 100), num(1, 6000, 100)], [0, 0, 100, 100]),
            ride: int(-1, 63, -1),
            mirror: bool(false),
            flip: bool(false),
            stand: list(4, vec([X, Y, num(1, 6000, 10), num(1, 6000, 10), col('#303236')])),
        },
        cost: (p, G) => {
            const [x, y, w, h] = p.rect;
            const side = (sx) => {
                const [px, , n] = look(G, sx, y, w, h);
                return 0.02 * n + PX_IMG * px;
            };
            return flat(side(x) + (p.mirror ? side(G.W - x - w) : 0));
        },
    },






    lights: {
        z: 'back',
        hooks: ['back', 'slabs'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: {
            list: list(24, vec([X, Y, num(20, 800, 200), col('#ffb05a'), alpha(0.5), int(-1, 99, -1), int(0, 7, 0)])),
            mirror: bool(true),
            flicker: pick(FLICKERS, 'hum'),
            halo: vec([num(0.1, 2, 0.6), num(0.1, 2, 0.55), alpha(0.75)], [0.6, 0.55, 0.75]),
        },
        cost: (p, G) => flat(lampsOf(p, 0, G.W).reduce((s, [x, y, r]) => s + glowMs(G, x, y, r * p.halo[0], r * p.halo[1]), 0)),
    },


    lightUnder: {
        z: 'slabs',
        hooks: ['slabs'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: { of: ref('lights'),
            dy: num(-200, 400, 50),
            rx: num(10, 800, 190),
            ry: num(10, 800, 100),
            alpha: alpha(0.3),
        },
        cost: (p, G) => flat(lampsOf(G.byId(p.of), 1, G.W).reduce((s, [x, y]) => s + glowMs(G, x, y + p.dy, p.rx, p.ry), 0)),
    },



    lightBloom: {
        z: 'front',
        hooks: ['front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: { of: ref('lights'),
            r: num(10, 400, 60),
            alpha: alpha(0.4),
            wave: vec([num(0, 0.2, 0), num(0, 10, 0)], [0, 0])
        },
        cost: (p, G) => flat(lampsOf(G.byId(p.of), 2, G.W).reduce((s, [x, y]) => s + glowMs(G, x, y, p.r, p.r), 0)),
    },




    mirrorFloor: {
        z: 'slabs',
        hooks: ['slabs'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        keep: true,
        params: {
            y: num(0, 4100, 2200),
            depth: num(100, 400, 300),
            img: img(false),
            imgAlpha: alpha(1),
            floor: col('#0b0c0f'),
            deep: col('#030304'),

            water: list(4, vec([num(0, 1, 0), col('#000000')])),
            fadeColour: col('#030305'),
            fade: vec([alpha(0.15), alpha(0.25), alpha(0.6)], [0.15, 0.25, 0.6]),
            fadeMid: num(0.1, 0.9, 0.5),
            strips: tiers3(20, [14, 9, 5]),
            wob: vec([num(0, 10, 2.3), num(0, 6, 1.7), num(0, 4, 0.5), num(0, 1, 0.18), num(0, 12, 5.9),
                num(0, 6, 2.9), num(0, 4, 0.4)
            ], [2.3, 1.7, 0.5, 0.18, 5.9, 2.9, 0.4]),
            kit: obj({ of: refs('prop', 16),
                strip: ref('strip'),
                slabs: slabList(),
                alpha: alpha(0.62),
                scale: num(0.25, 1, 0.5),
                x: X,
                w: num(1000, 12000, 4800),
                fade: vec([alpha(0.15), alpha(0.45), alpha(0.85)], [0.15, 0.45, 0.85]),
                wob: vec([num(0, 10, 2.1), num(0, 6, 1.1), num(0, 4, 0.3), num(0, 1, 0.12)], [2.1, 1.1, 0.3, 0.12]),
                wob2: vec([num(0, 12, 0), num(0, 6, 0), num(0, 4, 0)], [0, 0, 0]),
            }, null),
            streaks: obj({ of: ref('lights'),
                len: vec([num(0, 400, 70), num(0, 2, 0.35)], [70, 0.35]),
                w: vec([num(0, 200, 20), num(0, 0.2, 0.015)], [20, 0.015]),
                alpha: num(0, 2, 1.1),
                wob: vec([num(0, 10, 2.7), num(0, 0.1, 0.01), num(0, 20, 3)], [2.7, 0.01, 3]),

                second: vec([alpha(0.8), num(0, 100, 6), num(0, 0.1, 0.004), num(0, 1, 0.45), num(0, 1, 0.48)], null),
            }, null),

            glows: list(24, obj({
                x: X,
                px: num(-0.5, 1.5, -1),
                dy: num(-100, 400, 120),
                rx: num(1, 800, 40),
                ry: num(1, 800, 110),
                colour: col('#ffffff'),
                alpha: alpha(0.5),
                env: bool(false),
                jitter: vec([num(0, 40, 0), num(0, 20, 0)], [0, 0]),
                phase: num(-10000, 10000, 0),
                tiers: vec([int(0, 1, 1), int(0, 1, 1), int(0, 1, 1)], [1, 1, 1]),
            })),
            env,
            fighters: obj({
                alpha: alpha(0.85),
                reach: num(0, 1200, 600),
                ry: num(0.5, 2, 1.2)
            }, null),
            bullets: obj({
                alpha: alpha(0.5),
                max: int(0, 60, 60),
                reach: num(0, 600, 300),
                colour: col('#ffecc8')
            }, null),

            glints: obj({
                n: tiers3(120, [80, 80, 0]),
                seed,
                colour: col('#ffbe78'),
                alpha: alpha(0.55),
                period: vec([num(0.2, 10, 1.6), num(0.2, 10, 4)], [1.6, 4]),
                pow: num(0.3, 3, 1.5),
                y0: num(0, 60, 6),
                depth: num(10, 400, 280),
                on: num(0.1, 0.9, 0.35),
                size: vec([num(0, 6, 1.2), num(0, 6, 2)], [1.2, 2]),
                shape: vec([num(0.2, 6, 3), num(0.1, 3, 0.5)], [3, 0.5])
            }, null),

            laps: obj({
                slabs: slabList(),
                extend: num(0, 400, 0),
                from: num(0, 400, 40),
                step: num(20, 600, 110),
                dy: num(-40, 80, 6),
                rx: num(1, 400, 70),
                ry: num(1, 100, 9),
                colour: col('#46d7ff'),
                alpha: vec([alpha(0.18), alpha(0.5)], [0.18, 0.5]),
                wave: vec([num(0, 6, 1.6), num(0, 0.1, 0.013)], [1.6, 0.013]),
                tiers: tiersMask([1, 1, 0]),
            }, null),
            kerb: obj({
                colour: col('#ffbe6e'),
                alpha: alpha(0.26),
                h: num(0, 8, 2)
            }, null),


            slots: obj({
                refl: refs(SLOTTABLE, 8),
                live: refs(SLOTTABLE, 8)
            }, null),
        },
        cost: mirrorCost,
    },



    strip: {
        z: 'slabs',
        hooks: ['slabs'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        keep: true,
        params: {
            slabs: slabList('tops'),
            t: num(12, 48, 26),
            tile: num(0, 512, 120),

            tex: obj({
                img: img(false),
                preset: pick(['tread', 'none'], 'tread'),
                yPhase: num(0, 2, 0)
            }, {
                preset: 'tread'
            }),
            fill: col('#3a3d42'),
            extend: num(0, 400, 0),
            shadow: vec([num(0, 60, 30), alpha(0.62), col('#020204')], [30, 0.62, '#020204']),
            shadowDy: num(-40, 40, 0),
            shadowFirst: bool(false),
            outline: vec([col('#040406'), alpha(0.92), num(0, 4, 2)], ['#040406', 0.92, 2]),
            lip: vec([col('#ffce8c'), alpha(0.92), num(0, 6, 3)], ['#ffce8c', 0.92, 3]),
            lip2: vec([col('#96b4f0'), alpha(0.28), num(0, 4, 1)], ['#96b4f0', 0.28, 1]),


            faces: obj({
                img: img(false),
                slabs: slabList(),
                top: num(-100, 200, -6),
                to: num(0, 4100, 2204),
                phase: num(0, 2, 0.37),
                fill: col('#1d3d78'),
            }, null),
        },
        cost: stripCost,
    },




    footFx: {
        z: 'slabs',
        hooks: ['slabs'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: {
            kind: pick(['grit', 'ring'], 'grit'),
            colour: col('#c8beaf'),
            alpha: alpha(0.6),
            life: num(0.2, 4, 0.7),
            n: vec([int(1, 24, 12), int(1, 24, 4)], [12, 4]),
            spread: vec([num(0, 400, 80), num(0, 600, 170)], [80, 170]),
            g: num(0, 2000, 700),
            size: num(0.5, 6, 2),



            y: num(0, 4100, 2200),
            ring: obj({
                size: vec([num(0.1, 4, 1.7), num(0.1, 4, 0.8)], [1.7, 0.8]),
                strength: vec([alpha(1), alpha(0.5)], [1, 0.5]),
                step: vec([num(0, 20, 0.8), num(0, 2, 0.18)], [0.8, 0.18]),
                grow: vec([num(0, 2, 0.35), num(0, 6, 1.5)], [0.35, 1.5]),
                sink: num(0, 40, 4),
                dy: num(-20, 60, 8),
                flat: num(0.05, 1, 0.16),
                inner: vec([num(0, 4, 0.3), num(0, 1, 0.6)], [0.3, 0.6]),
                width: num(0.5, 8, 2.2),
                lineAlpha: alpha(0.9),
                glow: vec([alpha(0.7), num(0, 4, 1.1), num(0, 2, 0.24)], [0.7, 1.1, 0.24]),
                glowColour: col('#46d7ff'),
                sparks: obj({
                    n: int(0, 24, 10),
                    until: num(0.1, 3, 1.1),
                    min: alpha(0.8),
                    arc: vec([num(0, 1, 0.12), num(0, 1, 0.76)], [0.12, 0.76]),
                    spread: vec([num(0, 600, 120), num(0, 600, 200)], [120, 200]),
                    g: num(0, 2000, 420),
                    size: num(0.3, 8, 2.4),
                    colour: col('#96f0ff'),
                    alpha: alpha(0.9),
                    tiers: tiersMask([1, 1, 0]),
                }, {}),
            }, {}),
        },
        cost: (p) => (p.kind === 'ring' ? units([0, 1, 2].map((t) => 0.12 + (p.ring.sparks && p.ring.sparks.tiers[t] ? 0.02 : 0))) : flat(0.02)),
    },




    glitter: {
        z: 'slabs',
        hooks: ['slabs', 'back', 'front'],
        spaces: ['plate', 'world'],
        tiers: [1, 1, 1],
        params: {
            at: num(-2400, 6800, 0.5),
            y: num(0, 4100, 2200),
            y0: num(0, 60, 6),
            depth: num(20, 600, 280),
            n: tiers3(200, [140, 80, 30]),
            seed,
            spread: vec([num(0, 600, 40), num(0, 600, 150)], [40, 150]),
            pow: num(0.3, 3, 1.3),
            period: vec([num(0.3, 10, 0.6), num(0.3, 10, 1.8)], [0.6, 1.8]),
            on: num(0.1, 0.9, 0.5),
            len: vec([num(0, 100, 6), num(0, 100, 22)], [6, 22]),
            h: vec([num(0, 10, 1.4), num(0, 10, 1.6)], [1.4, 1.6]),
            sway: vec([num(0, 6, 1.5), num(0, 40, 6)], [1.5, 6]),
            colour: col('#dce4ff'),
            alpha: alpha(0.7),
            glow: obj({
                colour: col('#becdff'),
                alpha: alpha(0.28),
                dy: num(-200, 600, 120),
                rx: num(1, 1000, 170),
                ry: num(1, 1000, 160)
            }, null),
            pad: num(0, 1000, 300),
        },
        cost: (p, G) => {
            const glow = p.glow ? glowMs(G, wx(G, p, p.at), p.y + p.glow.dy, p.glow.rx, p.glow.ry) : 0;
            return units(p.n.map((n) => 0.03 + 0.0005 * n + glow));
        },
    },



    aura: {
        z: 'slabs',
        hooks: ['slabs', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: {
            y: num(0, 4100, 2200),
            colour: col('#46d7ff'),
            reach: num(10, 600, 160),
            above: num(0, 40, 6),
            dy: num(-60, 120, 10),
            size: vec([num(0.2, 6, 2.4), num(1, 200, 26)], [2.4, 26]),
            pulse: vec([alpha(0.75), alpha(0.25), num(0, 12, 6)], [0.75, 0.25, 6]),
            pad: num(0, 600, 200),
            bullets: obj({
                reach: num(10, 400, 90),
                alpha: alpha(0.8),
                dy: num(-60, 120, 8),
                rx: num(1, 400, 70),
                ry: num(1, 200, 14),
                max: int(0, 60, 60),
                tiers: tiersMask([1, 1, 0]),
            }, null),
        },
        cost: (p) => flat(0.06 + (p.bullets ? 0.015 : 0)),
    },




    floaters: {
        z: 'slabs',
        hooks: ['slabs', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 0],
        params: {
            n: tiers3(16, [7, 7, 0]),
            seed,
            y: num(0, 4100, 2200),
            rows: vec([num(0, 600, 30), num(0, 600, 230), num(0.3, 3, 1.2)], [30, 230, 1.2]),
            speed: vec([num(0, 200, 6), num(0, 200, 14)], [6, 14]),
            pad: num(0, 1000, 300),
            bob: vec([num(0, 6, 0.9), num(0, 20, 1.5)], [0.9, 1.5]),
            scale: vec([num(0.1, 3, 0.6), num(0, 3, 0.6), num(10, 1000, 300)], [0.6, 0.6, 300]),
            img: img(false),
            rect: vec([num(-500, 500, -20), num(-500, 500, -16), num(1, 1000, 40), num(1, 1000, 22)], [-20, -16, 40, 22]),
            alpha: alpha(0.95),
            stand: col('#e9a6b8'),
            glows: list(3, vec([num(-500, 500, 0), num(-500, 500, 0), num(1, 500, 40), num(1, 500, 40)])),
            glowColour: col('#ffcc80'),
            glowAlpha: alpha(0.55),
            flicker: pick(FLICKERS, 'flame'),
            idStep: int(0, 16, 4),
            cull: num(0, 400, 40),
        },
        cost: (p, G) => {
            const s = p.scale[0] + p.scale[1] * (p.rows[0] + p.rows[1] / 2) / p.scale[2],
                s2 = s * s;
            const band = [-p.pad, p.y + p.rows[0] - p.rect[3] * s, G.W + 2 * p.pad, p.rows[1] + 2 * p.rect[3] * s];
            const [, part] = look(G, ...band);
            const one = p.glows.reduce((a, g) => a + PX_GLOW * spread(G, 4 * g[2] * g[3] * s2, ...band) + BLOB * part, 0) +
                PX_IMG * spread(G, p.rect[2] * p.rect[3] * s2, ...band) + 0.012 * part;
            return units(p.n.map((n) => n * one));
        },
    },




    strings: {
        z: 'slabs',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: {
            list: list(16, vec([X, Y, X, Y, num(0, 400, 60), int(0, 24, 6)])),
            mirror: bool(true),
            line: vec([col('#100c0a'), alpha(0.85), num(0.5, 6, 2)], ['#100c0a', 0.85, 2]),
            sway: vec([num(0, 4, 0.9), num(0, 0.1, 0.01), num(0, 30, 6)], [0.9, 0.01, 6]),
            imgs: list(3, img()),

            kinds: list(3, vec([col('#c8352a'), col('#c8281e'), col('#ff6040')]), [
                ['#c8352a', '#c8281e', '#ff6040'],
                ['#e8a530', '#e6aa28', '#ffcc80'],
                ['#c8352a', '#c8281e', '#ff6040']
            ]),
            shift: int(0, 2, 1),
            w: num(4, 200, 40),
            dy: num(-50, 100, 9),
            hook: vec([num(0, 10, 1.6), num(0, 60, 10), col('#140e0a'), alpha(0.9)], [1.6, 10, '#140e0a', 0.9]),
            tassel: vec([num(-50, 200, 66), num(0, 20, 3), num(0, 80, 16), alpha(0.9)], [66, 3, 16, 0.9]),
            swing: vec([num(0, 6, 1.4), num(0, 6, 1.3), num(0, 0.1, 0.003), num(0, 0.5, 0.12)], [1.4, 1.3, 0.003, 0.12]),
            glow: obj({
                dy: num(-50, 200, 38),
                r: num(4, 300, 60),
                alpha: alpha(0.5),
                flicker: pick(FLICKERS, 'flame'),
                tiers: tiersMask([1, 1, 0])
            }, null),
        },
        cost: stringsCost,
    },


    haze: {
        z: 'back',
        hooks: ['back', 'front'],
        spaces: ['world'],
        tiers: [1, 0, 0],
        params: {
            n: tiers3(16, [9, 0, 0]),
            seed,
            band: vec([Y, Y], [1500, 2150]),
            w: vec([num(10, 3000, 400), num(10, 3000, 900)], [400, 900]),
            h: vec([num(5, 1000, 40), num(5, 1000, 90)], [40, 90]),
            speed: vec([num(0, 200, 5), num(0, 200, 14)], [5, 14]),
            phase: num(0, 20000, 6000),
            pad: num(0, 4000, 1200),
            parallax: vec([num(0, 1, 0.5), num(0, 1, 1)], [0.5, 1]),
            colour: col('#96a5cd'),
            alpha: num(0, 0.6, 0.5),
            blend: pick(['over', 'lighter', 'screen'], 'over'),
        },
        cost: (p, G) => {
            const w = (p.w[0] + p.w[1]) / 2,
                h = (p.h[0] + p.h[1]) / 2;
            const band = [-p.pad - w, p.band[0] - p.h[1], G.W + 2 * (p.pad + w), p.band[1] - p.band[0] + 2 * p.h[1]];
            const one = PX_GLOW * spread(G, 4 * w * h, ...band) + BLOB * look(G, ...band)[1];
            return units(p.n.map((n) => n * one));
        },
    },



    wash: {
        z: 'back',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: {
            rect: vec([X, Y, num(1, 9000, 5400), num(1, 6000, 400)], [-500, 1800, 5400, 400]),
            dir: pick(['v', 'h'], 'v'),
            span: vec([num(-2400, 6800, 1800), num(-2400, 6800, 2200)], [1800, 2200]),
            stops: list(6, vec([num(0, 1, 0), col('#000000'), alpha(0)]), [
                [0, '#283056', 0],
                [1, '#283056', 0.38]
            ]),
            blend: pick(['over', 'lighter', 'screen'], 'over'),
        },
        cost: (p, G) => flat(CALL + PX_LIN * shown(G, p.rect[0], p.rect[1], p.rect[2], p.rect[3])),
    },










    strike: {
        z: 'back',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['plate'],
        tiers: [1, 1, 1],
        params: { of: ref('strike'),
            seed,
            img: img(false),
            rect: vec([F, F, num(0, 1.5, 1), num(0, 1.5, 1)], [0, 0.1214, 1, 0.5034]),
            bolts: list(6, vec([num(0, 1, 0), num(0, 1, 1), num(0, 1, 1)]), [
                [0.1339, 0.2602, 0.08],
                [0.3805, 0.4388, 0.05],
                [0.7284, 0.9378, 0.09]
            ]),
            slot: num(1, 30, 1.3),
            jitter: num(0, 29, 0.3),
            rate: num(0, 0.5, 0.22),
            gain: num(0, 2, 1.25),
            glow: obj({
                colour: col('#aacdff'),
                alpha: alpha(0.5),
                dy: num(-0.5, 1.5, 0.25),
                rx: num(1, 3000, 700),
                ry: num(1, 3000, 600)
            }, null),
            colour: col('#aacdff'),
            light: list(8, vec([X, Y, num(1, 4000, 520), num(1, 2000, 110), alpha(0.55), int(0, 1, 1)])),
            flash: num(0, 0.12, 0),
        },
        cost: strikeCost,
    },






    rain: {
        z: 'front',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: {
            n: tiers3(600, [300, 150, 70]),
            seed,
            region,
            depths: list(3, vec([num(100, 6000, 1500), num(2, 300, 42), col('#96aac8'), alpha(0.22), num(0.5, 6, 1.4)]), [
                [1500, 42, '#96aac8', 0.22, 1.4],
                [2300, 70, '#c8d7eb', 0.32, 1.4]
            ]),
            slant: num(-1, 1, 0.32),
            vary: vec([num(0, 0.9, 0.15), num(0, 0.9, 0.3)], [0.15, 0.3]),
            pad: num(0, 600, 200),
            by: ref('strike'),
            gain: num(0, 3, 1.5),
        },
        cost: (p, G) => {
            const seen = Array.isArray(p.region) ? look(G, p.region[0], p.region[1], p.region[2], p.region[3])[2] : 1;
            return units(p.n.map((n) => (CALL * p.depths.length + 0.0025 * n) * seen));
        },
    },







    drips: {
        z: 'slabs',
        hooks: ['slabs', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 0],
        params: {
            kind: pick(['splash', 'ring', 'fall'], 'splash'),
            n: tiers3(200, [140, 140, 0]),
            seed,
            slabs: slabList('tops'),
            from: list(32, vec([X, Y])),
            period: vec([num(0.1, 10, 0.5), num(0.1, 10, 1.3)], [0.5, 1.3]),
            on: num(0.05, 0.95, 0.25),
            y: num(0, 4100, 2200),
            y0: num(-100, 200, 8),
            depth: num(0, 600, 270),
            pow: num(0.3, 3, 1.4),
            span: vec([X, X], [-200, 4600]),
            size: vec([num(0, 200, 9), num(0, 400, 8)], [9, 8]),
            flat: num(0.05, 1, 0.22),
            rings: int(1, 2, 2),
            dot: num(0.5, 6, 1.4),
            width: num(0.5, 4, 1.2),
            colour: col('#c8dcf0'),
            alpha: alpha(0.7),
        },
        cost: (p, G) => {
            if (p.kind === 'fall') {
                const pts = p.from.length || Math.min(64, 2 * (p.slabs === 'tops' ? (G.slabs ? G.slabs.length : 20) : p.slabs.length));
                return units(p.n.map((n) => 0.01 + 0.006 * Math.min(n, pts)));
            }
            return units(p.n.map((n) => 0.01 + (p.kind === 'splash' ? 0.0005 : 0.0015) * n));
        },
    },






    godRays: {
        z: 'back',
        hooks: ['back', 'front'],
        spaces: ['plate', 'world'],
        tiers: [1, 1, 0],
        params: {
            at: vec([X, Y], [0.5, 0.5975]),
            n: tiers3(24, [14, 8, 0]),
            seed,
            arc: vec([num(-7, 7, -Math.PI), num(-7, 7, Math.PI)], [-Math.PI, Math.PI]),
            r0: num(0, 3000, 380),
            len: num(100, 6000, 1587),
            width: vec([num(0.005, 0.5, 0.05), num(0.005, 0.5, 0.11)], [0.05, 0.11]),
            turn: num(-0.2, 0.2, 0.012),
            breath: vec([num(0, 1, 0.55), num(0, 1, 0.45), num(0, 2, 0.35)], [0.55, 0.45, 0.35]),
            colour: col('#ffc478'),
            stops: list(6, vec([num(0, 1, 0), alpha(0)]), [
                [0, 0],
                [0.08, 0.22],
                [0.45, 0.07],
                [1, 0]
            ]),
            alpha: alpha(1),
        },
        cost: (p, G) => {
            const x = wx(G, p, p.at[0]),
                y = wy(G, p, p.at[1]);
            const w = (p.width[0] + p.width[1]) / 2;
            const area = Math.max(0, p.len - p.r0) * (p.r0 * w * 0.5 + p.len * w);
            const box = [x - p.len, y - p.len, 2 * p.len, 2 * p.len];
            const [, part] = look(G, ...box);
            return units(p.n.map((n) => n * (5 * CALL * part + PX_WEDGE * spread(G, area, ...box))));
        },
    },







    spin: {
        z: 'back',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['plate', 'world'],
        tiers: [1, 1, 1],
        params: {
            list: list(16, vec([num(-2400, 6800, 0.5), num(-1600, 4100, 0.5), num(0.001, 1000, 0.02), num(-3, 3, 0.5)])),
            img: img(false),
            mirror: bool(false),
            grow: num(1, 1.5, 1.08),
            soft: num(0, 0.95, 0.55),
            alpha: alpha(1),
            sparks: obj({
                n: tiers3(24, [10, 5, 0]),
                rate: num(0.2, 5, 1.6),
                reach: num(0, 4, 1.6),
                drop: num(0, 800, 160),
                curl: num(0, 3, 0.9),
                size: num(0.5, 8, 3.2),
                colour: col('#ffe096'),
                alpha: alpha(0.9),
            }, null),
        },
        cost: (p, G) => {
            const plate = p.space === 'plate';
            let body = 0,
                part = 0;
            for (const [x, y, r] of p.list) {
                const X = wx(G, p, x),
                    Y = wy(G, p, y),
                    R = (plate ? r * G.PW : r) * p.grow;
                for (const cx of p.mirror && !plate ? [X, G.W - X] : [X]) {
                    const [px, pt] = look(G, cx - R, Y - R, 2 * R, 2 * R);
                    body += 4 * CALL * pt + PX_ROT * px;
                    part += pt;
                }
            }
            return units([0, 1, 2].map((t) => body + (p.sparks ? 0.0022 * p.sparks.n[t] * part : 0)));
        },
    },









    swing: {
        z: 'back',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: {
            list: list(8, vec([X, Y, num(10, 2000, 330), num(-10, 10, 0)])),
            img: img(false),
            mirror: bool(true),
            pivot: num(0, 1, 0),
            amp: num(0, 1.2, 0.2),
            freq: num(0, 12, Math.PI),
            idle: vec([num(0, 0.2, 0), num(0, 4, 0.7)], [0, 0.7]),
            burst: obj({
                every: num(2, 3600, 360),
                at: num(0, 3600, 12),
                len: num(0.5, 60, 14),
                rise: num(0.05, 10, 1.2),
                decay: num(0, 4, 0.22)
            }, null),
            stand: col('#5b4a30'),
            glow: obj({
                at: num(0, 1, 0.91),
                r: num(1, 600, 70),
                colour: col('#ffcc80'),
                alpha: vec([alpha(0.25), alpha(0.2)], [0.25, 0.2])
            }, null),
        },
        cost: (p, G) => {
            const ah = aspect(G, p.img);
            let ms = 0;
            for (const [x, y, h] of p.list) {
                const w = p.img ? h / ah : h * 0.6,
                    top = h * p.pivot,
                    reach = Math.max(h - top, top) + w * 0.5;
                for (const cx of p.mirror ? [x, G.W - x] : [x]) {
                    const [, pt] = look(G, cx - reach, y - reach, 2 * reach, 2 * reach);
                    ms += 4 * CALL * pt + PX_ROT * shown(G, cx - w / 2, y - top, w, h);
                    if (p.glow) ms += 0.08 * pt + glowMs(G, cx, y + h * p.glow.at - top, p.glow.r, p.glow.r);
                }
            }
            return flat(ms);
        },
    },



    rim: {
        z: 'slabs',
        hooks: ['slabs', 'front'],
        spaces: ['plate', 'world'],
        tiers: [1, 1, 0],
        params: {
            at: vec([X, Y], [0.5, 0.5975]),
            reach: num(10, 4000, 725),
            colour: col('#ffcc80'),
            alpha: alpha(0.55),
            size: num(0.5, 6, 1.9),
        },
        cost: () => flat(0.08),
    },










    fireworks: {
        z: 'back',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: { of: ref('fireworks'),
            seed,
            every: num(0.34, 30, 0.85),
            jitter: num(0, 29, 0.4),
            rise: num(0.1, 3, 0.7),
            life: num(0.5, 5, 2.2),
            area: vec([X, Y, num(0, 9000, 4800), num(0, 3000, 760)], [-200, 120, 4800, 760]),
            from: num(-1600, 4100, 1650),
            avoid: vec([X, num(0, 2000, 0)], [0, 0]),
            colours: list(8, col('#ffffff'), ['#ff3caa', '#3cebdc', '#ffcd5a', '#be78ff', '#96ff6e', '#fff0e1']),
            stars: vec([int(4, 60, 26), int(0, 60, 14)], [26, 14]),
            size: num(40, 900, 300),
            fall: num(0, 400, 70),
            flash: alpha(0.9),
            bloom: alpha(0.35),
            inner: bool(true),
            crackle: bool(true),
            density: vec([alpha(1), alpha(0.7), alpha(0.45)], [1, 0.7, 0.45]),
            parallax: num(0, 1, 0.8),
            rocket: col('#ffce78'),
            light: list(6, vec([num(-2000, 2000, 0), Y, num(1, 3000, 700), num(1, 1000, 120), alpha(0.5), num(-1000, 1000, 0)])),
        },
        cost: fireworksCost,
    },






    beat: {
        z: 'back',
        hooks: ['back', 'slabs', 'front'],
        spaces: ['world', 'plate'],
        tiers: [1, 1, 1],
        params: {
            bpm: num(60, 175, 126),
            decay: num(1, 20, 5),
            list: list(16, vec([X, Y, num(1, 3000, 300), num(1, 3000, 300), col('#ff5a8c'), alpha(0.32), num(0, 0.3, 0.12)])),
            mirror: bool(false),
            strobe: obj({
                every: int(1, 16, 4),
                flashes: int(1, 2, 2),
                alpha: num(0, 0.15, 0.1),
                colour: col('#bed7ff'),
                at: vec([X, Y], [2200, 900]),
                rx: num(1, 4000, 2600),
                ry: num(1, 3000, 1100),
            }, null),
        },
        cost: (p, G) => {
            let ms = 0;
            for (const [x, y, rx, ry] of p.list) {
                ms += glowMs(G, wx(G, p, x), wy(G, p, y), rx, ry);
                if (p.mirror && p.space !== 'plate') ms += glowMs(G, G.W - x, y, rx, ry);
            }
            const S = p.strobe;
            if (S) {
                const beat = 60 / p.bpm;
                ms += (S.flashes * Math.min(beat, 0.28) / (S.every * 4 * beat)) * glowMs(G, wx(G, p, S.at[0]), wy(G, p, S.at[1]), S.rx, S.ry);
            }
            return flat(ms);
        },
    },


















    spots: {
        z: 'back',
        hooks: ['back', 'front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: {
            list: list(8, vec([X, Y, num(-10, 10, 0), pick([1, -1], 1)])),
            mirror: bool(false),
            aim: pick(['sweep', 'hunt'], 'sweep'),
            angle: vec([num(-1.6, 1.6, 0.25), num(0, 1.6, 0.45), num(0, 4, 0.9)], [0.25, 0.45, 0.9]),
            mark: vec([X, Y, num(0, 2000, 160), num(0, 2000, 60)], [1900, 2200, 160, 60]),
            len: num(50, 6000, 1250),
            w: vec([num(0, 400, 7.5), num(0, 1200, 162.5)], [7.5, 162.5]),
            stops: list(5, vec([num(0, 1, 0), alpha(0)]), [
                [0, 0.9],
                [0.25, 0.45],
                [1, 0]
            ]),
            moves: list(4, vec([num(-1.6, 1.6, 0), num(-1.6, 1.6, 0.45), num(0, 4, 0.9), num(-4, 4, 1), int(0, 1, 0)])),
            colours: list(4, col('#ffffff'), ['#bed7ff']),
            stagger: bool(true),
            accent: obj({
                colour: col('#ff3caa'),
                every: int(2, 8, 3)
            }, null),
            cycle: num(0, 600, 0),
            alpha: alpha(0.16),
            core: obj({
                w: vec([num(0, 200, 3.75), num(0, 600, 43.75)], [3.75, 43.75]),
                len: num(0, 1, 0.8),
                alpha: alpha(0.22)
            }, null),
            lens: obj({
                dy: num(-100, 100, 6),
                rx: num(1, 400, 34),
                ry: num(1, 400, 26),
                alpha: alpha(0.8)
            }, null),
            pool: obj({
                y: num(0, 4100, 2200),
                dy: num(-200, 200, -10),
                rx: num(1, 1000, 150),
                ry: num(1, 400, 46),
                alpha: alpha(0.5),
                colour: col('')
            }, null),
            by: ref('beat'),
            pump: num(0, 0.3, 0.06),
            lowHalf: bool(false),
        },
        cost: spotsCost,
    },


    vignette: {
        z: 'front',
        hooks: ['front'],
        spaces: ['world'],
        tiers: [1, 0, 0],
        params: {
            at: vec([X, Y], [2200, 1700]),
            r: vec([num(0, 6000, 800), num(1, 9000, 3200)], [800, 3200]),
            colour: col('#030306'),
            alpha: num(0, 0.6, 0.5),
        },
        cost: () => flat(3.65),
    },


    frame: {
        z: 'front',
        hooks: ['front'],
        spaces: ['world'],
        tiers: [1, 1, 1],
        params: {
            colour: col('#ffbe78'),
            alpha: num(0, 0.5, 0.1)
        },
        cost: () => flat(0.03),
    },
};


export const BUDGET = [100, 80, 65];
export const MAX_LAYERS = 48;
const ONE_ONLY = ['plate', 'mirrorFloor'];
const HOOKS = ['back', 'slabs', 'front'];
const ID_RE = /^[a-z][a-z0-9_-]{0,23}$/;
const COL_RE = /^#[0-9a-f]{6}$/;



function isPlain(o) {
    return o !== null && typeof o === 'object' && !Array.isArray(o) &&
        (Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);
}
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);


function envErr(v) {
    if (v === null || v === undefined) return '';
    if (!isPlain(v)) return 'not an object';
    for (const k of Object.keys(v))
        if (k !== 'base' && k !== 'sin') return `unknown key ${k}`;
    if (!Number.isFinite(v.base) || v.base < 0 || v.base > 1.5) return 'base out of range';
    if (!Array.isArray(v.sin) || v.sin.length > 4) return 'sin must be a list of ≤4';
    let fast = 0;
    for (const s of v.sin) {
        if (!Array.isArray(s) || s.length !== 3 || !s.every(Number.isFinite)) return 'sin term must be [amp, freq, phase]';
        const [a, f, ph] = s;
        if (a < 0 || a > 0.5 || f < 0 || f > 40 || Math.abs(ph) > 10) return 'sin term out of range';
        if (f / (2 * Math.PI) > 3) fast += a;
    }

    if (fast > 0.1) return 'flicker faster than 3 Hz is limited to 0.1 amplitude';
    return '';
}

function checkValue(spec, v, path, ctx, errs) {
    if (v === undefined) {
        if (spec.t === 'img' && spec.req) errs.push(`${path}: required`);
        return;
    }
    switch (spec.t) {
        case 'num':
            if (!Number.isFinite(v) || v < spec.min || v > spec.max) errs.push(`${path}: a number in ${spec.min}..${spec.max}`);
            return;
        case 'int':
            if (!Number.isInteger(v) || v < spec.min || v > spec.max) errs.push(`${path}: a whole number in ${spec.min}..${spec.max}`);
            return;
        case 'col':
            if (typeof v !== 'string' || !COL_RE.test(v)) errs.push(`${path}: a colour #rrggbb`);
            return;
        case 'bool':
            if (typeof v !== 'boolean') errs.push(`${path}: true or false`);
            return;
        case 'enum':
            if (!spec.of.includes(v)) errs.push(`${path}: one of ${spec.of.join(', ')}`);
            return;
        case 'img':
            {
                if (ctx.anyImg) {
                    if (typeof v === 'string') ctx.refs.add(v);
                    return;
                }
                const f = typeof v === 'string' && ctx.files && Object.prototype.hasOwnProperty.call(ctx.files, v) ? ctx.files[v] : null;
                if (!f || (f.type !== 'webp' && f.type !== 'png')) errs.push(`${path}: an image in files`);
                else ctx.refs.add(v);
                return;
            }
        case 'tiers':
            if (!Array.isArray(v) || v.length !== 3 || !v.every((n) => Number.isInteger(n) && n >= 0 && n <= spec.max)) {
                errs.push(`${path}: [high, medium, low] whole numbers ≤ ${spec.max}`);
            } else if (v[0] < v[1] || v[1] < v[2]) errs.push(`${path}: high ≥ medium ≥ low`);
            return;
        case 'vec':
            if (!Array.isArray(v) || v.length !== spec.items.length) {
                errs.push(`${path}: a list of ${spec.items.length}`);
                return;
            }
            spec.items.forEach((s, i) => checkValue(s, v[i], `${path}[${i}]`, ctx, errs));
            return;
        case 'list':
            if (!Array.isArray(v) || v.length > spec.max) {
                errs.push(`${path}: a list of at most ${spec.max}`);
                return;
            }
            v.forEach((x, i) => checkValue(spec.item, x, `${path}[${i}]`, ctx, errs));
            return;
        case 'obj':
            if (v === null) return;
            if (!isPlain(v)) {
                errs.push(`${path}: an object`);
                return;
            }
            for (const k of Object.keys(v)) {
                if (BAD_KEYS.has(k) || !Object.prototype.hasOwnProperty.call(spec.props, k)) {
                    errs.push(`${path}.${k}: unknown`);
                    continue;
                }
                checkValue(spec.props[k], v[k], `${path}.${k}`, ctx, errs);
            }
            return;
        case 'env':
            {
                const e = envErr(v);
                if (e) errs.push(`${path}: ${e}`);
                return;
            }
        case 'ref':
            if (typeof v !== 'string' || !ID_RE.test(v)) errs.push(`${path}: a layer id`);
            else ctx.links.push([path, v, spec.fx]);
            return;
        case 'refs':
            if (!Array.isArray(v) || v.length > spec.max) {
                errs.push(`${path}: a list of at most ${spec.max} layer ids`);
                return;
            }
            v.forEach((x, i) => checkValue({
                t: 'ref',
                fx: spec.fx
            }, x, `${path}[${i}]`, ctx, errs));
            return;
        case 'region':
            if (v === 'view') return;
            checkValue(vec([X, Y, num(1, 9000, 1), num(1, 9000, 1)]), v, path, ctx, errs);
            return;
        case 'slabs':
            if (v === 'tops') return;
            if (!Array.isArray(v) || v.length > 64 || !v.every((n) => Number.isInteger(n) && n >= 0 && n < 64)) {
                errs.push(`${path}: 'tops' or a list of slab indices`);
            } else
                for (const n of v) ctx.slabRefs.push([path, n]);
            return;
        default:
            errs.push(`${path}: bad spec`);
    }
}


function slabRect(s) {
    if (Array.isArray(s)) return [s[0], s[1], s[2], s[3]];
    return s && typeof s === 'object' ? [s.x, s.y, s.w, s.h] : null;
}


export function mirrorSlab(slabs, i, worldW) {
    const a = slabRect(slabs[i]);
    if (!a) return -1;
    const mx = worldW - a[0] - a[2];
    for (let j = 0; j < slabs.length; j++) {
        const b = slabRect(slabs[j]);
        if (b && Math.abs(b[0] - mx) <= 2 && Math.abs(b[1] - a[1]) <= 2 && Math.abs(b[2] - a[2]) <= 2 && Math.abs(b[3] - a[3]) <= 2) return j;
    }
    return -1;
}







export function checkRender(render, files, game = null) {
    const errs = [];
    if (!isPlain(render)) return ['render: an object'];
    for (const k of Object.keys(render))
        if (k !== 'lib' && k !== 'layers') errs.push(`render.${k}: unknown`);
    if (!Number.isInteger(render.lib) || render.lib < 1 || render.lib > LIB) errs.push(`render.lib: 1..${LIB}`);
    const layers = render.layers;
    if (!Array.isArray(layers) || !layers.length || layers.length > MAX_LAYERS) {
        errs.push(`render.layers: a list of 1..${MAX_LAYERS}`);
        return errs;
    }
    const ctx = {
        files: isPlain(files) ? files : {},
        refs: new Set(),
        links: [],
        slabRefs: []
    };
    const ids = new Map();
    const count = {};
    layers.forEach((L, i) => {
        const path = `render.layers[${i}]`;
        if (!isPlain(L)) {
            errs.push(`${path}: an object`);
            return;
        }
        const E = EFFECTS[L.fx];
        if (typeof L.fx !== 'string' || !E || !Object.prototype.hasOwnProperty.call(EFFECTS, L.fx)) {
            errs.push(`${path}.fx: unknown effect (lib ${LIB})`);
            return;
        }
        count[L.fx] = (count[L.fx] || 0) + 1;
        for (const k of Object.keys(L)) {
            if (k === 'fx' || k === 'z' || k === 'space' || k === 'tiers' || k === 'id') continue;
            if (BAD_KEYS.has(k) || !Object.prototype.hasOwnProperty.call(E.params, k)) {
                errs.push(`${path}.${k}: unknown`);
                continue;
            }
            checkValue(E.params[k], L[k], `${path}.${k}`, ctx, errs);
        }
        for (const k of Object.keys(E.params)) {
            if (E.params[k].t === 'img' && E.params[k].req && L[k] === undefined) errs.push(`${path}.${k}: required`);
        }
        if (L.z !== undefined && (!HOOKS.includes(L.z) || !E.hooks.includes(L.z))) errs.push(`${path}.z: one of ${E.hooks.join(', ')}`);
        if (L.space !== undefined && !E.spaces.includes(L.space)) errs.push(`${path}.space: one of ${E.spaces.join(', ')}`);
        if (L.tiers !== undefined) {
            if (!Array.isArray(L.tiers) || L.tiers.length !== 3 || !L.tiers.every((x) => x === 0 || x === 1)) errs.push(`${path}.tiers: [1|0, 1|0, 1|0]`);
            else if (L.tiers[0] < L.tiers[1] || L.tiers[1] < L.tiers[2]) errs.push(`${path}.tiers: a lower tier never draws more`);
            else if (E.keep && !L.tiers[2]) errs.push(`${path}.tiers: ${L.fx} is never off on LOW`);
        }
        if (L.id !== undefined) {
            if (typeof L.id !== 'string' || !ID_RE.test(L.id)) errs.push(`${path}.id: a-z, 0-9, - and _`);
            else if (ids.has(L.id)) errs.push(`${path}.id: used twice`);
            else ids.set(L.id, L.fx);
        }
        if (L.fx === 'mirrorFloor' && Array.isArray(L.strips) && L.strips[2] < 1) errs.push(`${path}.strips: LOW keeps at least 1`);
    });
    for (const fx of ONE_ONLY)
        if ((count[fx] || 0) > 1) errs.push(`render.layers: at most one ${fx}`);
    if ((count.plate || 0) !== 1) errs.push('render.layers: exactly one plate');

    if (!count.strip && layers.some((L) => isPlain(L) && EFFECTS[L.fx] && (L.z || EFFECTS[L.fx].z) === 'slabs')) {
        errs.push('render.layers: a map that draws in the slab layer needs a strip');
    }
    for (const [path, id, fx] of ctx.links) {
        if (!ids.has(id)) errs.push(`${path}: no layer with id ${id}`);
        else if (Array.isArray(fx) ? !fx.includes(ids.get(id)) : ids.get(id) !== fx) errs.push(`${path}: ${id} is not a ${[].concat(fx).join(' or ')}`);
    }

    const slotted = new Set();
    layers.forEach((L, i) => {
        if (!isPlain(L) || L.fx !== 'mirrorFloor' || !isPlain(L.slots)) return;
        for (const k of ['refl', 'live']) {
            if (!Array.isArray(L.slots[k])) continue;
            for (const id of L.slots[k]) {
                const at = layers.findIndex((M) => isPlain(M) && M.id === id);
                if (at < 0) continue;
                const M = layers[at];
                if ((M.z || (EFFECTS[M.fx] && EFFECTS[M.fx].z)) !== 'slabs') errs.push(`render.layers[${i}].slots.${k}: ${id} must be in the slab layer (z 'slabs')`);
                if (slotted.has(id)) errs.push(`render.layers[${i}].slots.${k}: ${id} is drawn twice`);
                slotted.add(id);
            }
        }
    });
    layers.forEach((L, i) => {
        if (isPlain(L) && L.fx === 'particles' && L.kind === 'twinkle' && !Array.isArray(L.region)) {
            errs.push(`render.layers[${i}].region: twinkling particles need a region [x, y, w, h]`);
        }
    });


    const byIdL = new Map();
    for (const L of layers)
        if (isPlain(L) && typeof L.id === 'string') byIdL.set(L.id, L);
    const schedules = {
        strike: 0,
        fireworks: 0
    };
    let strobes = 0;
    layers.forEach((L, i) => {
        if (!isPlain(L)) return;
        const path = `render.layers[${i}]`;
        if (L.fx === 'strike' || L.fx === 'fireworks') {
            if (typeof L.of === 'string' && L.of) {
                const T = byIdL.get(L.of);
                if (L.of === L.id) errs.push(`${path}.of: a ${L.fx} cannot follow itself`);
                else if (T && T.fx === L.fx && typeof T.of === 'string' && T.of) errs.push(`${path}.of: ${L.of} follows another ${L.fx} itself`);
                if (L.fx === 'strike' && L.img !== undefined) errs.push(`${path}.img: a strike that follows another draws no bolt of its own`);
                if (L.fx === 'fireworks' && !(Array.isArray(L.light) && L.light.length)) errs.push(`${path}.light: fireworks that follow others throw light, or draw nothing`);
            } else {
                schedules[L.fx]++;
                const D = withDefaults(L);
                if (L.fx === 'strike' && D.slot - D.jitter < 1) errs.push(`${path}.jitter: strikes must start at least 1 s apart (slot - jitter ≥ 1), or it flashes more than 3 times a second`);
                if (L.fx === 'strike' && D.img && !D.bolts.length) errs.push(`${path}.bolts: a bolt painting needs its bolts`);
                if (L.fx === 'fireworks' && D.every - D.jitter < 0.34) errs.push(`${path}.jitter: bursts must be at least 1/3 s apart (every - jitter ≥ 0.34), or they flash more than 3 times a second`);
            }
        }
        if (L.fx === 'beat' && isPlain(L.strobe)) strobes++;
        if (L.fx === 'spin') {
            const plate = (L.space || 'plate') === 'plate';
            if (!plate && L.img === undefined) errs.push(`${path}.img: wheels in world space need a painting (plate space cuts them out of the plate)`);
            if (plate && L.mirror === true) errs.push(`${path}.mirror: only wheels in world space have twins`);
        }
        if (L.fx === 'beat' && L.space === 'plate' && L.mirror === true) errs.push(`${path}.mirror: only world-space glows have twins`);
        if (L.fx === 'spots' && Array.isArray(L.moves) && L.moves.length) {
            if (L.aim === 'hunt') errs.push(`${path}.moves: moves steer sweeping lamps (a hunting one follows its mark)`);
            else if (L.moves.length > 1 && !(L.cycle > 0)) errs.push(`${path}.cycle: moves take turns each section: set cycle`);
        }
    });
    if (schedules.strike > 1) errs.push('render.layers: one strike schedule a map (others follow it with `of`): two could flash more than 3 times a second');
    if (schedules.fireworks > 1) errs.push('render.layers: one fireworks schedule a map (others follow it with `of`): two could flash more than 3 times a second');
    if (strobes > 1) errs.push('render.layers: one strobe a map');

    if (game && Array.isArray(game.slabs) && game.world) {
        const n = game.slabs.length;
        layers.forEach((L, i) => {
            if (!isPlain(L)) return;
            const path = `render.layers[${i}]`;
            if (Number.isInteger(L.ride) && L.ride >= n) errs.push(`${path}.ride: no slab ${L.ride}`);
            if (L.fx === 'prop' && L.mirror === true && Number.isInteger(L.ride) && L.ride >= 0 && L.ride < n &&
                mirrorSlab(game.slabs, L.ride, game.world.w) < 0) errs.push(`${path}.ride: slab ${L.ride} has no mirror twin`);
            if (L.fx === 'glows' && Array.isArray(L.list)) {
                L.list.forEach((g, k) => {
                    if (Array.isArray(g) && Number.isInteger(g[6]) && g[6] >= n) errs.push(`${path}.list[${k}][6]: no slab ${g[6]}`);
                });
            }
        });
        for (const [path, s] of ctx.slabRefs)
            if (s >= n) errs.push(`${path}: no slab ${s}`);
    }
    if (!errs.length) {
        const c = renderCost(render, game, files);
        for (let t = 0; t < 3; t++) {
            if (c[t] > BUDGET[t]) errs.push(`render: costs ${c[t].toFixed(1)} on ${['HIGH', 'MEDIUM', 'LOW'][t]} (budget ${BUDGET[t]})`);
        }
    }
    return errs;
}


export function renderRefs(render) {
    const ctx = {
        files: null,
        anyImg: true,
        refs: new Set(),
        links: [],
        slabRefs: []
    };
    for (const L of (render && render.layers) || []) {
        const E = L && EFFECTS[L.fx];
        if (!E) continue;
        for (const k of Object.keys(E.params))
            if (L[k] !== undefined) checkValue(E.params[k], L[k], '', ctx, []);
    }
    return ctx.refs;
}


export function withDefaults(L) {
    const E = EFFECTS[L.fx];
    const out = {
        fx: L.fx,
        z: L.z || E.z,
        space: L.space || E.spaces[0],
        tiers: L.tiers || E.tiers,
        id: L.id || ''
    };
    for (const [k, spec] of Object.entries(E.params)) out[k] = fill(spec, L[k]);
    return out;
}

function fill(spec, v) {
    if (spec.t === 'obj') {
        const src = v === undefined ? spec.def : v;
        if (src === null || src === undefined) return null;
        const o = {};
        for (const [k, s] of Object.entries(spec.props)) o[k] = fill(s, src[k]);
        return o;
    }
    if (v === undefined) {
        const d = spec.def;
        return Array.isArray(d) ? JSON.parse(JSON.stringify(d)) : d === undefined ? null : d;
    }
    if (spec.t === 'list' && spec.item.t === 'obj') return v.map((x) => fill(spec.item, x));
    return v;
}







export function layerCosts(render, game = null, files = null) {
    const layers = ((render && render.layers) || []).map((L) => (isPlain(L) && EFFECTS[L.fx] ? withDefaults(L) : null));
    const byId = new Map();
    for (const p of layers)
        if (p && p.id) byId.set(p.id, p);
    const plate = layers.find((p) => p && p.fx === 'plate');
    const slabs = game && Array.isArray(game.slabs) ? game.slabs.map(slabRect) : null;
    const world = game && isPlain(game.world) ? game.world : {};
    const W = Number.isFinite(world.w) && world.w > 0 ? world.w : 4400;
    const H = Number.isFinite(world.h) && world.h > 0 ? world.h : 2500;
    const F = isPlain(files) ? files : {};
    const pf = plate && isPlain(F[plate.img]) ? F[plate.img] : null;
    const PW = plate ? plate.w : W;
    const PH = plate ? (pf && pf.w > 0 && pf.h > 0 ? PW * pf.h / pf.w : PW * 9 / 16) : H;
    const G = {
        W,
        H,
        views: viewsOf(W, H),
        files: F,
        slabs: slabs && slabs.every((s) => s && s.every(Number.isFinite)) ? slabs : null,
        PX: plate ? plate.x : 0,
        PY: plate ? plate.bottom - PH : 0,
        PW,
        PH,
        byId: (id) => byId.get(id) || null,
    };
    return layers.map((p) => {
        if (!p) return [0, 0, 0];
        const c = EFFECTS[p.fx].cost(p, G);
        return [0, 1, 2].map((t) => (p.tiers[t] ? c[t] : 0));
    });
}


export function renderCost(render, game = null, files = null) {
    const out = [0, 0, 0];
    for (const c of layerCosts(render, game, files))
        for (let t = 0; t < 3; t++) out[t] += c[t];
    return out.map((x) => Math.round(x * 100) / 100);
}
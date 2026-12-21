/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
































































import {
    clamp,
    mulberry32
} from '../shared.js';
import {
    getCoins,
    getSouls,
    addCoins,
    addSouls
} from './progression.js';
import {
    coinIcon,
    rrect,
    fmtInt
} from './rewards.js';
import {
    SOUL,
    SOUL_RGB,
    drawSoul
} from '../render/soul.js';
import {
    tracked
} from './cardpick.js';
import {
    font,
    cssScale,
    floorPx
} from './uitheme.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    rectOf
} from './pointer.js';
import {
    t
} from '../i18n.js';


const KINDS = ['coins', 'souls', 'cp'];
const COIN = '#f2c443';
const COIN_RGB = '242,196,67';
const CP = '#7dffd8';
const CP_RGB = '125,255,216';
const PANEL = 'rgba(16,16,23,0.82)';
const DIM = 'rgba(200,200,210,0.74)';
const rgbOf = (kind) => (kind === 'souls' ? SOUL_RGB : kind === 'cp' ? CP_RGB : COIN_RGB);
const inkOf = (kind) => (kind === 'souls' ? '#e6d9ff' : kind === 'cp' ? '#d4fff3' : '#ffe7a3');
const fillOf = (kind) => (kind === 'souls' ? SOUL : kind === 'cp' ? CP : COIN);



const RUN = {
    pop: 0.14,
    step: 0.055,
    spread: 0.5,
    fly: 0.45,
    soulFly: 0.56,
    soulLag: 0.08,
};
const SMALL = {
    pop: 0.1,
    step: 0.05,
    spread: 0.2,
    fly: 0.36,
    soulFly: 0.42,
    soulLag: 0.05
};
const CAP = {
    coins: 12,
    souls: 8,
    cp: 8
};
const CAP_SMALL = {
    coins: 5,
    souls: 4,
    cp: 4
};
const ROLL = 0.14;
const FINALE = 0.07;
const TAIL = 0.32;
const KICK = 0.3;
const MENU_WAIT = 0.5;
const HOLD_MAX = 90;
const LINGER = 0.6;


const PLAY_STATES = {
    menu: 1,
    matchEnd: 1,
    ready: 1
};



let Q = [];
let clock = 0;
let frame = 0;
let seq = 0;
const WALL = {
    coins: [],
    souls: [],
    cp: []
};
const KICKS = {
    coins: 0,
    souls: 0,
    cp: 0
};
const OWN = {
    coins: {
        a: 0,
        until: -1,
        box: null
    },
    souls: {
        a: 0,
        until: -1,
        box: null
    },
    cp: {
        a: 0,
        until: -1,
        box: null
    },
};
let cornerB = 0;
let sparks = [];
let warmed = false;



var REG;







export function payout(o) {
    const coins = Math.max(0, Math.floor(Number(o && o.coins) || 0));
    const souls = Math.max(0, Math.floor(Number(o && o.souls) || 0));
    const cp = Math.max(0, Math.floor(Number(o && o.cp) || 0));
    if (!coins && !souls && !cp) return null;
    const menu = !!(o && o.menu);
    const e = {
        id: ++seq,
        from: String((o && o.from) || ''),
        coins,
        souls,
        cp,
        small: !!(o && o.small),
        menu,
        to: (o && o.to) || null,
        origin: (o && o.origin) || null,
        tag: !(o && o.tag === false),
        hold: o && typeof o.hold === 'function' ? o.hold : null,
        live: !menu,
        wait: menu ? Infinity : -1,
        at: clock,
        t: -1,
        parts: null,
        endAt: -1,
        fin: false,
        done: false,
    };

    for (let i = Q.length - 1; i >= 0; i--) {
        const w = Q[i];
        if (w.t >= 0) break;
        if (!w.hold && !e.hold && w.menu === e.menu && w.live === e.live && w.small === e.small && w.to === e.to &&
            w.tag === e.tag) {
            w.coins += coins;
            w.souls += souls;
            w.cp += cp;
            w.from = e.from;
            if (e.origin) w.origin = e.origin;
            return w;
        }
    }
    Q.push(e);
    return e;
}














export function registerPayoutKind(kind, spec) {
    if (!REG) REG = {};
    if (spec) REG[kind] = Object.assign(REG[kind] || {}, spec);
    else delete REG[kind];
}

function reg(kind) {
    return (REG && REG[kind]) || null;
}













export function purseRight(game, W) {
    const sr = (game && game.safe && game.safe.right) || 0;
    return W - Math.max(0, sr - 30);
}

export function payWallet(kind, actual, box) {
    const b = box || {};
    const where = String(b.where || '');
    const strict = !!b.strict;

    if (!strict && (where === 'hub' || where === 'shop')) {
        for (const e of Q) {
            if (!e.live) {
                e.live = true;
                e.wait = clock + MENU_WAIT;
            }
        }
    }
    if (where === 'hub') hubFrame = frame;
    const list = WALL[kind];
    if (list) list.push({
        box: b,
        where,
        strict
    });
    const n = Math.max(0, Math.round((Number(actual) || 0) - lagOf(kind, strict ? where : null)));
    return {
        n,
        kick: KICKS[kind] || 0
    };
}


export function lagOf(kind, to = null) {
    let lag = 0;
    for (const e of Q) {
        if (!e.live || e.done) continue;
        if ((e.to || null) !== (to || null)) continue;
        lag += remaining(e, kind);
    }
    return lag;
}


export function payoutBusy(kind) {
    for (const e of Q)
        if (e.live && !e.done && (!kind || e[kind] > 0)) return true;
    return false;
}


export function payoutCornerBottom() {
    return cornerB;
}



function remaining(e, kind) {
    const total = e[kind] || 0;
    if (!total || !e.parts) return total;
    let got = 0;
    for (const p of e.parts) {
        if (p.kind === kind && p.land >= 0) got += p.share * clamp((clock - p.land) / ROLL, 0, 1);
    }
    return Math.max(0, total - got);
}


export function countFor(amount, cap) {
    if (!(amount > 0)) return 0;
    return Math.max(1, Math.min(amount, cap, Math.round(2 + 2.2 * Math.log2(1 + amount))));
}

function resolveOrigin(o, W, H) {
    if (o && typeof o.x === 'number' && typeof o.y === 'number') {
        return {
            x: o.x,
            y: o.y,
            top: typeof o.top === 'number' ? o.top : o.y
        };
    }
    if (o && o.hit) {
        let r = null;
        try {
            r = rectOf(o.hit, o.idx | 0);
        } catch (e) {
            r = null;
        }
        if (r) return {
            x: r.x + r.w / 2,
            y: r.y + r.h / 2,
            top: r.y
        };
    }


    const y = H * (0.365 + 0.075 * clamp((H - 720) / 360, 0, 1));
    return {
        x: W / 2,
        y,
        top: y
    };
}

function start(e, W, H) {
    e.t = 0;
    const T = e.small ? SMALL : RUN;
    const cap = e.small ? CAP_SMALL : CAP;
    const o = resolveOrigin(e.origin, W, H);
    e.ox = o.x;
    e.oy = o.y;
    e.otop = o.top;
    const rnd = mulberry32(((e.id * 2654435761) ^ 0x5bd1e995) >>> 0);
    e.parts = [];
    let last = 0;
    let before = 0;
    for (const kind of KINDS) {
        const amount = e[kind];
        if (!amount) continue;
        const n = countFor(amount, cap[kind]);
        const base = Math.floor(amount / n);
        let extra = amount - base * n;
        const step = n > 1 ? Math.min(T.step, T.spread / (n - 1)) : 0;
        const lag = before++ * T.soulLag;
        for (let i = 0; i < n; i++) {
            const share = base + (extra > 0 ? 1 : 0);
            if (extra > 0) extra--;
            const ang = -Math.PI / 2 + (rnd() - 0.5) * Math.PI * 1.7;
            const popR = (e.small ? 20 : 38) + rnd() * (e.small ? 22 : 52);
            const p = {
                kind,
                i,
                n,
                share,
                t0: lag + i * step,
                pop: T.pop,
                fly: (kind === 'souls' ? T.soulFly : T.fly) * (0.92 + rnd() * 0.16),
                ox: o.x,
                oy: o.y,
                px: o.x + Math.cos(ang) * popR,
                py: o.y + Math.sin(ang) * popR * 0.8,
                bend: (rnd() - 0.5) * 2,
                spin: rnd() * 6,
                wob: rnd() * 6,
                land: -1,
                lx: o.x,
                ly: o.y,
                x: o.x,
                y: o.y,
                vis: 0,
            };
            e.parts.push(p);
            last = Math.max(last, p.t0 + p.pop);
        }
    }
    e.tagEnd = Math.max(0.55, last + 0.2);
}


function targetOf(e, kind) {
    const list = WALL[kind];
    if (e.to) {
        for (let i = list.length - 1; i >= 0; i--)
            if (list[i].strict && list[i].where === e.to) return list[i].box;
        return null;
    }
    for (let i = list.length - 1; i >= 0; i--)
        if (!list[i].strict) return list[i].box;
    return OWN[kind].a > 0 ? OWN[kind].box : null;
}

const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const easeIn = (x) => {
    const k = clamp(x, 0, 1);
    return k * k * (0.35 + 0.65 * k);
};


function place(e, p, tg) {
    const k = e.t - p.t0;
    p.lx = p.x;
    p.ly = p.y;
    if (k < 0) {
        p.x = p.ox;
        p.y = p.oy;
        p.vis = 0;
        return true;
    }
    if (k < p.pop) {
        const u = easeOut(k / p.pop);
        p.x = p.ox + (p.px - p.ox) * u;
        p.y = p.oy + (p.py - p.oy) * u;
        p.vis = 0.35 + 0.65 * u;
        if (k < 0.03) {
            p.lx = p.x;
            p.ly = p.y;
        }
        return true;
    }
    const u = (k - p.pop) / p.fly;
    if (u >= 1) return false;
    const v = easeIn(u);
    const tx = tg.ix,
        ty = tg.iy;
    const dx = tx - p.px,
        dy = ty - p.py;
    const L = Math.max(1, Math.hypot(dx, dy));

    const cx = (p.px + tx) / 2 - (dy / L) * p.bend * L * 0.28;
    const cy = (p.py + ty) / 2 + (dx / L) * p.bend * L * 0.28 - L * 0.1;
    const a = (1 - v) * (1 - v),
        b = 2 * (1 - v) * v,
        c = v * v;
    p.x = a * p.px + b * cx + c * tx;
    p.y = a * p.py + b * cy + c * ty;
    if (p.kind === 'souls') {

        const w = Math.sin(p.wob + u * 9) * 10 * (1 - u);
        p.x += (-dy / L) * w;
        p.y += (dx / L) * w;
    }
    p.vis = 1 - 0.25 * v;
    return true;
}

function sfx(game, name, opts) {
    try {
        if (game && game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}

function land(e, p, tg, game) {
    p.land = clock;
    p.tx = tg.ix;
    p.ty = tg.iy;
    KICKS[p.kind] = 1;
    const r = p.n > 1 ? p.i / (p.n - 1) : 0;
    if (p.kind === 'coins') sfx(game, 'coin', {
        rate: (e.small ? 1.08 : 1) + 0.22 * r,
        gain: e.small ? 0.5 : 0.62
    });
    else if (p.kind === 'cp') sfx(game, 'coin', {
        rate: (e.small ? 1.26 : 1.18) + 0.22 * r,
        gain: e.small ? 0.45 : 0.55
    });
    else sfx(game, 'soulTick', {
        rate: 0.95 + 0.3 * r,
        gain: 0.7
    });
    sparks.push({
        x: tg.ix,
        y: tg.iy,
        t: clock,
        kind: p.kind,
        seed: p.i * 7 + e.id
    });
}

function finale(e, game) {
    e.fin = true;
    if (e.coins > 0 && !e.small) sfx(game, 'kaching', {
        gain: 0.8
    });
    else if (e.cp > 0 && !e.small) sfx(game, 'kaching', {
        rate: 1.18,
        gain: 0.7
    });
    else if (e.coins > 0 || e.cp > 0) sfx(game, 'coin', {
        rate: 1.32,
        gain: 0.55
    });
    else sfx(game, 'soulTick', {
        rate: 1.3,
        gain: 0.75
    });
}

function step(e, dt, game) {
    e.t += dt;
    let flying = 0;
    for (const p of e.parts) {
        if (p.land >= 0) continue;
        const tg = targetOf(e, p.kind);
        if (!tg) {

            p.land = clock - ROLL;
            continue;
        }
        if (!place(e, p, tg)) land(e, p, tg, game);
        else flying++;
    }
    if (!flying && e.endAt < 0) e.endAt = clock;
    if (e.endAt >= 0) {
        if (!e.fin && clock - e.endAt >= FINALE) finale(e, game);
        if (clock - e.endAt >= TAIL) e.done = true;
    }
}

function held(e) {
    if (!e.hold) return false;
    if (clock - e.at > HOLD_MAX) return false;
    try {
        return !!e.hold();
    } catch (err) {
        return false;
    }
}



function textW(ctx, s, sp) {
    let w = 0;
    for (const ch of glyphs(s)) w += charW(ctx, ch) + sp;
    return Math.max(0, w - sp);
}


function balanceOf(kind) {
    if (kind === 'coins') return getCoins;
    if (kind === 'souls') return getSouls;
    const R = reg(kind);
    return R && typeof R.get === 'function' ? R.get : null;
}

function labelOf(kind) {
    if (kind === 'coins') return t('COINS');
    if (kind === 'souls') return t('SOULS');
    const R = reg(kind);
    try {
        if (R && typeof R.label === 'function') return String(R.label());
    } catch (e) {}
    return t('STARS');
}


function cpIcon(ctx, x, y, r, tm) {
    const R = reg('cp');
    ctx.save();
    if (R && typeof R.icon === 'function') {
        try {
            R.icon(ctx, x, y, r, tm);
        } catch (e) {}
    } else {
        ctx.fillStyle = '#2e8c74';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = CP;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = Math.max(1, r * 0.13);
        ctx.beginPath();
        ctx.arc(x, y, r * 0.5, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();
}


function ownPill(ctx, game, kind, right, top, alpha) {
    const actual = safeGet(balanceOf(kind));
    const n = Math.max(0, Math.round(actual - lagOf(kind, null)));
    const k = KICKS[kind];
    const label = labelOf(kind);
    const lpx = floorPx(game, 11, 9);
    ctx.save();

    ctx.font = font(400, 28);
    const tw = textW(ctx, fmtInt(actual), 2);
    ctx.font = font(400, lpx);
    const lw = textW(ctx, label, 3);
    const h = 54,
        w = 56 + tw + 16 + lw + 20;
    const x = right - w,
        y = top;
    const box = {
        x,
        y,
        w,
        h,
        ix: x + 30,
        iy: y + h / 2,
        where: 'own'
    };
    ctx.globalAlpha *= alpha;
    if (k > 0) {
        const sc = 1 + 0.08 * k * k;
        ctx.translate(x + w / 2, y + h / 2);
        ctx.scale(sc, sc);
        ctx.translate(-(x + w / 2), -(y + h / 2));
    }
    ctx.fillStyle = PANEL;
    rrect(ctx, x, y, w, h, h / 2);
    ctx.fill();
    if (k > 0) {
        ctx.fillStyle = `rgba(${rgbOf(kind)},${0.16 * k})`;
        ctx.fill();
    }
    ctx.strokeStyle = `rgba(${rgbOf(kind)},${0.3 + 0.6 * k})`;
    ctx.lineWidth = 1;
    ctx.stroke();
    if (kind === 'souls') drawSoul(ctx, x + 30, y + h / 2 - 1, 12);
    else if (kind === 'cp') cpIcon(ctx, x + 30, y + h / 2, 14, clock);
    else coinIcon(ctx, x + 30, y + h / 2, 15, clock);
    ctx.fillStyle = inkOf(kind);
    ctx.font = font(400, 28);
    tracked(ctx, fmtInt(n), x + 56, y + 37, 2, 'left');
    ctx.fillStyle = DIM;
    ctx.font = font(400, lpx);
    tracked(ctx, label, x + w - 20, y + h / 2 + Math.round(lpx * 0.36), 3, 'right');
    ctx.restore();
    return box;
}

function safeGet(f) {
    try {
        return f() || 0;
    } catch (e) {
        return 0;
    }
}

function cornerSlot(game, W) {
    const sf = (game && game.safe) || {
        top: 0,
        right: 0
    };
    const b = game && game.adBand;
    const lift = b && b.id === 'hub' && b.top > 0 ? b.top : 0;
    const trayB = (game && game.cardTray && game.cardTray.bottom) || 0;
    return {
        right: W - 56 - (sf.right || 0),
        top: Math.max(30 + (sf.top || 0), lift ? lift + 14 : 0, trayB ? trayB + 14 : 0),
    };
}


function screenWallet(kind) {
    for (const w of WALL[kind])
        if (!w.strict) return w.box;
    return null;
}


function stackOver(kind) {
    for (let j = KINDS.indexOf(kind) - 1; j >= 0; j--) {
        const k = KINDS[j];
        const b = screenWallet(k) || (OWN[k].a > 0 ? OWN[k].box : null);
        if (b) return b;
    }
    return null;
}

function glyphScale(game) {
    return clamp(0.62 / cssScale(game), 1, 1.6);
}

function drawParts(ctx, game, e) {
    const s = glyphScale(game) * (e.small ? 0.85 : 1);
    for (const p of e.parts) {
        if (p.land >= 0 || !(p.vis > 0)) continue;
        const k = e.t - p.t0;
        if (k < 0) continue;
        const coin = p.kind === 'coins';
        const flat = p.kind !== 'souls';
        const r = (coin ? 13 : flat ? 12 : 11) * s * p.vis;

        const dx = p.x - p.lx,
            dy = p.y - p.ly;
        if (dx * dx + dy * dy > 4) {
            ctx.strokeStyle = `rgba(${rgbOf(p.kind)},${flat ? 0.32 : 0.28})`;
            ctx.lineWidth = r * (flat ? 0.9 : 1.1);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p.lx - dx * 0.6, p.ly - dy * 0.6);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
        }
        if (flat) {

            const sq = Math.max(0.3, Math.abs(Math.cos(p.spin + k * 9)));
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.scale(sq, 1);
            if (coin) coinIcon(ctx, 0, 0, r, clock + p.i * 0.37);
            else cpIcon(ctx, 0, 0, r, clock + p.i * 0.37);
            ctx.restore();
        } else {
            drawSoul(ctx, p.x, p.y, r);
        }
    }
}

function drawSparks(ctx, game) {
    if (!sparks.length) return;
    const s = glyphScale(game);
    const keep = [];
    for (const sp of sparks) {
        const k = (clock - sp.t) / 0.32;
        if (k >= 1) continue;
        keep.push(sp);
        ctx.fillStyle = `rgba(${rgbOf(sp.kind)},${(1 - k) * 0.9})`;
        for (let i = 0; i < 6; i++) {
            const ang = (i / 6) * Math.PI * 2 + sp.seed * 1.3;
            const d = (14 + 26 * easeOut(k)) * s;
            const z = (3 * (1 - k) + 0.8) * s;
            ctx.fillRect(sp.x + Math.cos(ang) * d - z / 2, sp.y + Math.sin(ang) * d - z / 2, z, z);
        }
    }
    sparks = keep;
}


function drawTag(ctx, game, e, W, H) {
    const age = e.t;
    const a = clamp(age / 0.12, 0, 1) * clamp(1 - (age - e.tagEnd) / 0.3, 0, 1);
    if (!(a > 0)) return;


    const base = (e.small ? 26 : 40) * Math.sqrt(clamp(H / 1080, 0.5, 1));
    const px = Math.round(Math.max(base, (e.small ? 13 : 17) / cssScale(game)));
    const ir = px * 0.36;
    ctx.save();
    ctx.font = font(500, px);
    const items = [];
    let w = 0;
    for (const kind of KINDS) {
        if (!(e[kind] > 0)) continue;
        const s = '+' + fmtInt(e[kind]);
        const tw = textW(ctx, s, 2);
        items.push({
            kind,
            s,
            tw
        });
        w += ir * 2 + px * 0.25 + tw;
    }
    w += (items.length - 1) * px * 0.7;
    const padX = px * 0.5,
        h = px * 1.5;
    const half = w / 2 + padX;

    const y0 = e.otop < e.oy ? e.otop - h / 2 - 8 : e.oy;
    const cx = clamp(e.ox, 16 + half, W - 16 - half);
    const cy = clamp(y0 - 22 * easeOut(age / 1.2), 16 + h / 2, H - 16 - h / 2);
    const pop = 1 + 0.25 * (1 - easeOut(age / 0.18));
    ctx.globalAlpha *= a;
    ctx.translate(cx, cy);
    ctx.scale(pop, pop);
    ctx.fillStyle = 'rgba(10,10,15,0.66)';
    rrect(ctx, -half, -h / 2, half * 2, h, h / 2);
    ctx.fill();
    let x = -w / 2;
    for (const it of items) {
        if (it.kind === 'souls') drawSoul(ctx, x + ir, -ir * 0.08, ir * 0.86);
        else if (it.kind === 'cp') cpIcon(ctx, x + ir, 0, ir * 0.95, clock);
        else coinIcon(ctx, x + ir, 0, ir, clock);
        x += ir * 2 + px * 0.25;
        ctx.fillStyle = fillOf(it.kind);
        tracked(ctx, it.s, x, px * 0.36, 2, 'left');
        x += it.tw + px * 0.7;
    }
    ctx.restore();
}







export function renderPayout(game, ctx, state) {
    const dt = Math.min(0.1, Math.max(0, (game && game.time && game.time.realDt) || 0));
    clock += dt;
    const W = (game && game.view && game.view.w) || 1920;
    const H = (game && game.view && game.view.h) || 1080;
    const st = state || (game && game.state) || (game && game.match && game.match.state) || 'menu';
    for (const k of KINDS) KICKS[k] = Math.max(0, KICKS[k] - dt / KICK);
    testTick();
    if (Q.length && !warmed && game && game.audio && game.audio.prewarm) {
        warmed = true;
        try {
            game.audio.prewarm(['coin', 'soulTick', 'kaching']);
        } catch (err) {}
    }

    if (!PLAY_STATES[st]) {

        for (const e of Q)
            if (e.live) e.done = true;
        Q = Q.filter((e) => !e.done);
        sparks = [];
        for (const k of KINDS) {
            OWN[k].a = 0;
            OWN[k].until = -1;
            OWN[k].box = null;
        }
        cornerB = 0;
        endFrame();
        return;
    }

    let run = null;
    for (const e of Q)
        if (e.t >= 0 && !e.done) {
            run = e;
            break;
        }
    if (!run) {
        for (const e of Q) {
            if (!e.live || e.done || clock < e.wait || held(e)) continue;
            run = e;
            break;
        }
        if (run) start(run, W, H);
    }

    ctx.save();
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    let bottom = 0;
    for (const kind of KINDS) {
        const f = OWN[kind];

        if (!balanceOf(kind)) {
            f.a = 0;
            f.until = -1;
            f.box = null;
            continue;
        }
        const onScreen = screenWallet(kind);
        if (onScreen) f.until = -1;
        else if (run && !run.to && run[kind] > 0) f.until = clock + LINGER;
        const want = clock < f.until;
        f.a = clamp(f.a + (want ? dt / 0.18 : -dt / 0.3), 0, 1);
        if (!(f.a > 0)) {
            f.box = null;
            continue;
        }


        let slot = cornerSlot(game, W);
        const over = stackOver(kind);
        if (over) slot = {
            right: over.x + over.w,
            top: over.y + over.h + 10
        };
        const ea = easeOut(f.a);
        f.box = ownPill(ctx, game, kind, slot.right, slot.top, ea);
        bottom = Math.max(bottom, f.box.y + f.box.h * ea);
    }
    cornerB = bottom;

    if (run) {
        step(run, dt, game);
        drawParts(ctx, game, run);
        if (run.tag) drawTag(ctx, game, run, W, H);
    }
    drawSparks(ctx, game);
    ctx.restore();

    Q = Q.filter((e) => !e.done);
    endFrame();
}

function endFrame() {
    for (const k of KINDS) WALL[k].length = 0;
    frame++;
}



let testMode = null;
let hubFrame = -1;
let hubVisit = false;

function testFlag() {
    if (testMode === null) {
        testMode = '';
        try {
            if (typeof location !== 'undefined' && location &&
                /^(localhost|127\.0\.0\.1|\[::1\])$/.test(String(location.hostname || ''))) {
                const m = /[?&]payout=(test|coins|souls|cp|small)(?:&|$)/.exec(String(location.search || ''));
                if (m) testMode = m[1];
            }
        } catch (e) {
            testMode = '';
        }
    }
    return testMode;
}

function testTick() {
    const mode = testFlag();
    if (!mode) return;
    if (hubFrame !== frame) {
        hubVisit = false;
        return;
    }
    if (hubVisit) return;
    hubVisit = true;


    const o = mode === 'coins' ? {
            coins: 120
        } : mode === 'souls' ? {
            souls: 15
        } : mode === 'cp' ? {
            cp: 20
        } :
        mode === 'small' ? {
            coins: 6,
            small: true
        } : {
            coins: 120,
            souls: 15,
            cp: 20
        };

    const R = reg('cp');
    if (o.cp && !(R && typeof R.add === 'function')) o.cp = 0;
    if (!o.coins && !o.souls && !o.cp) return;
    try {
        if (o.coins) addCoins(o.coins);
    } catch (e) {}
    try {
        if (o.souls) addSouls(o.souls);
    } catch (e) {}
    try {
        if (o.cp) R.add(o.cp);
    } catch (e) {}
    payout({ ...o,
        from: 'test',
        menu: true
    });
}




export function _resetPayout(test = null) {
    Q = [];
    clock = 0;
    frame = 0;
    seq = 0;
    for (const k of KINDS) {
        WALL[k].length = 0;
        KICKS[k] = 0;
        OWN[k].a = 0;
        OWN[k].until = -1;
        OWN[k].box = null;
    }
    cornerB = 0;
    sparks = [];
    warmed = false;
    hubFrame = -1;
    hubVisit = false;
    testMode = test;
}


export function _payoutQueue() {
    return Q;
}
export function _payoutClock() {
    return clock;
}
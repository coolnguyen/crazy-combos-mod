/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









































import {
    sanitizeProfile,
    myProfile,
    botProfile,
    getProgress,
    getRankedProgress,
    hasLocalProfile,
    tierOf
} from './progression.js';
import {
    loadStats
} from './stats.js';
import {
    getName,
    getAvatar,
    getColour,
    PALETTE
} from './identity.js';
import {
    drawUserPic
} from '../render/userpic.js';
import {
    CARDS
} from '../combat/cards.js';
import {
    tracked
} from './cardpick.js';
import {
    font,
    cssScale,
    fitTrack,
    frameOf,
    readingK
} from './uitheme.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    drawAvatar,
    AVATAR_H
} from '../render/avatar.js';
import {
    clamp
} from '../shared.js';
import {
    getEmote,
    equipped,
    botCosmetics,
    dressSeat,
    roomWear
} from './cosmetics.js';
import {
    gradient
} from '../render/gradcache.js';
import {
    t as tr,
    upper,
    isCJK
} from '../i18n.js';
import {
    GEAR_CV,
    gunById,
    pistolGear
} from '../combat/guns.js';
import {
    contentLevel
} from './update.js';
import {
    fitSprite
} from '../render/gunart.js';
import {
    ltmById,
    isLtm
} from './ltm.js';
import {
    drawFriendTag,
    seatPerson,
    relOf
} from './friendchip.js';

export const VERSUS_DUR = 6.0;
export const BOT_WAIT = 0.9;
const RESEND_AT = 0.4;
const FADE_OUT = 0.35;

const VW = 1920,
    VH = 1080;


let KS = 1;

const enabled = (game) => !!(game && (game.versusEnabled || game.forceVersus));

function slotsOf(net) {
    if (net.members && net.members.length) return net.members.map((m) => m.slot | 0).sort((a, b) => a - b);
    return [0, 1];
}

function memberOf(net, slot) {
    return net.members ? net.members.find((m) => (m.slot | 0) === slot) || null : null;
}

function seatColour(game, net, slot) {
    const m = memberOf(net, slot);
    if (m && typeof m.colour === 'number') return m.colour | 0;
    const p = (game.players || [])[slot];
    if (p && typeof p.colour === 'string') return p.colour;
    return slot === 0 ? 0 : 1;
}

function seatName(game, net, slot) {
    const m = memberOf(net, slot);
    if (m && m.name) return String(m.name);
    const p = (game.players || [])[slot];
    return (p && p.name) || tr('PLAYER {n}', {
        n: slot + 1
    });
}


function seatAv(game, net, slot) {
    const m = memberOf(net, slot);
    if (m && m.av) return m.av;
    if (net && slot === net.slot) {
        try {
            return getAvatar();
        } catch (e) {}
    }
    return '';
}






function nameWithPic(ctx, game, s, name, cx, y, tracking, r, size, colour) {
    const nw = ctx.measureText(name).width + tracking * Math.max(0, [...name].length - 1);
    const gap = Math.round(r * 0.6);
    const left = cx - (2 * r + gap + nw) / 2;
    const ink = ctx.fillStyle;
    drawUserPic(ctx, seatAv(game, game.net, s), left + r, y - size * 0.36, r, colour);
    ctx.fillStyle = ink;
    tracked(ctx, name, left + 2 * r + gap + nw / 2, y, tracking);
}


export function localProfile(game) {
    const net = game.net;
    let name = 'PLAYER',
        colour = 0;
    try {
        name = getName();
        colour = getColour();
    } catch (e) {}
    if (net && net.slot >= 0) {
        const m = memberOf(net, net.slot);
        if (m && m.name) name = m.name;
        if (m && typeof m.colour === 'number') colour = m.colour;
    }
    let stats = null;
    try {
        stats = loadStats();
    } catch (e) {}
    let cos = {};
    try {
        cos = equipped();
    } catch (e) {}
    return myProfile({
        name,
        colour,
        stats,
        cos
    });
}


export function wireVersus(net, game) {
    net.on('prof', (d) => {
        const slot = typeof d.s === 'number' ? d.s | 0 : (net.slot === 0 ? 1 : 0);
        if (slot === net.slot) return;
        const p = sanitizeProfile(d.p);
        if (!p) return;
        const v = game.versus || (game.versus = blankVersus(game));
        v.profiles[slot] = p;
        v.real[slot] = true;


        if (!(slot in v.bornAt)) v.bornAt[slot] = v.t;


        if (slot < v.anchor)
            for (const s of v.slots)
                if (v.real[s] === false) fillBot(game, v, s);
    });
}

function blankVersus(game) {
    return {
        t: 0,
        dur: VERSUS_DUR,
        active: false,
        shown: false,
        profiles: {},
        real: {},
        bornAt: {},
        sent: 0,
        slots: [0, 1],
        seed: 0,
        vsBot: false,
        anchor: Infinity,
    };
}


export function startVersus(game, opts = {}) {
    const net = game.net;
    if (!net) return;
    const v = game.versus = blankVersus(game);
    v.slots = slotsOf(net);
    v.seed = net.seed >>> 0;
    v.vsBot = !!net.vsBot;
    const mine = localProfile(game);
    if (net.slot >= 0) {
        v.profiles[net.slot] = mine;
        v.real[net.slot] = true;
        v.bornAt[net.slot] = 0;
    }
    if (!enabled(game)) return;
    net.send({
        k: 'prof',
        p: mine
    });
    v.sent = 1;




    if (opts.quiet) return;
    v.active = true;
    v.shown = true;
}














export function startVersusLocal(game, opts = {}) {
    const v = game.versus = blankVersus(game);
    v.local = true;
    v.me = 0;
    v.slots = [0, 1];
    v.seed = (opts.seed >>> 0) || 0x5eed;
    v.dur = opts.dur > 0 ? opts.dur : VERSUS_DUR;
    v.head = opts.head || null;
    v.profiles[0] = localProfile(game);
    v.real[0] = true;
    v.bornAt[0] = 0;

    const pr = getRankedProgress();
    const me = v.profiles[0];
    const them = botProfile({
        seed: v.seed,
        slot: 1,
        name: opts.name || 'SPARRING PARTNER',
        colour: typeof opts.colour === 'number' ? opts.colour : 1,
        myElo: me ? me.e : pr.elo,
        myLevel: me ? me.lv : pr.level,
    });


    if (them && !opts.name) them.n = tr('SPARRING PARTNER');
    if (them) {
        try {
            them.cos = botCosmetics((v.seed ^ 0x9e3779b1) >>> 0, them.lv, them.e, them);
        } catch (e) {}
    }
    v.profiles[1] = them;
    v.real[1] = false;
    v.bornAt[1] = 0.12;

    if (!enabled(game)) return v;
    v.active = true;
    v.shown = true;
    return v;
}









function anchorOf(v) {
    let slot = Infinity,
        lv = 0;
    for (const k of Object.keys(v.profiles)) {
        const s = k | 0,
            p = v.profiles[k];
        if (v.real[s] && p && p.lv >= 1 && s < slot) {
            slot = s;
            lv = p.lv | 0;
        }
    }
    return {
        slot,
        lv
    };
}


function fillBot(game, v, slot) {
    const net = game.net;
    const me = v.profiles[net.slot];
    const pr = getRankedProgress();
    const a = anchorOf(v);
    v.anchor = a.slot;
    v.profiles[slot] = botProfile({
        seed: v.seed,
        slot,
        name: seatName(game, net, slot),
        colour: typeof seatColour(game, net, slot) === 'number' ? seatColour(game, net, slot) : slot,
        myElo: me ? me.e : pr.elo,
        myLevel: a.lv || (me ? me.lv : pr.level),
        rx: net.rx | 0,
    });
    const bp = v.profiles[slot];
    if (bp) bp.cos = botCosmetics((v.seed ^ Math.imul(slot + 7, 0x9e3779b1)) >>> 0, bp.lv, bp.e, bp);
    v.real[slot] = false;
    if (!(slot in v.bornAt)) v.bornAt[slot] = v.t;
}


export function tickVersus(game) {
    const v = game.versus;
    const net = game.net;




    if (v && v.local) {
        if (!v.active) return;
        v.t += (game.time && game.time.realDt) || 0;
        if (v.t >= v.dur) v.active = false;
        return;
    }
    if (!v || !net || !net.playing) return;
    const rdt = (game.time && game.time.realDt) || 0;



    const waited = v.t;
    v.t += rdt;
    for (const s of v.slots) {
        if (s === net.slot || v.profiles[s]) continue;
        if (v.vsBot || waited >= BOT_WAIT || !enabled(game)) fillBot(game, v, s);
    }

    if (v.sent === 1 && v.t >= RESEND_AT) {
        net.send({
            k: 'prof',
            p: v.profiles[net.slot] || localProfile(game)
        });
        v.sent = 2;
    }
    if (!v.active) return;


    if (v.t >= v.dur) v.active = false;
}


export function versusBlocksInput(game) {
    const v = game && game.versus;
    return !!(v && v.active && v.t < v.dur - FADE_OUT * 0.5);
}


export function opponentElo(game, slot) {
    const v = game && game.versus;
    const p = v && v.profiles[slot];
    return p ? p.e : null;
}



const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const easeBack = (x) => {
    x = clamp(x, 0, 1);
    const c = 1.9;
    return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

function cardName(id) {
    const c = id ? CARDS.find((x) => x.id === id) : null;
    return c ? upper(tr(c.name)) : '—';
}

function fmtK(n) {
    if (n >= 100000) return `${Math.round(n / 1000)}K`;
    if (n >= 10000) return `${(n / 1000).toFixed(1)}K`;
    return String(n);
}

export function renderVersus(game, ctx) {
    const v = game.versus;
    if (!v || !v.active) return;
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const net = game.net;
    const t = v.t;
    const out = clamp((v.dur - t) / FADE_OUT, 0, 1);
    const inK = clamp(t / 0.22, 0, 1);

    ctx.save();
    ctx.globalAlpha = inK * out;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);







    const fr = frameOf(game);
    const K = fr.w / VW;
    if (fr.x || fr.y) ctx.translate(fr.x, fr.y);
    if (K !== 1) ctx.scale(K, K);
    KS = K * cssScale(game);

    const slots = v.slots;
    const n = slots.length;
    const me = typeof v.me === 'number' ? v.me : (net ? net.slot : 0);


    ctx.fillStyle = 'rgba(200,200,210,0.84)';
    const mode = net && net.matchMeta && net.matchMeta.mode === 'teams' ? tr('TEAMS') : n > 2 ? tr('FREE FOR ALL') : '';



    const ltm = net && net.matchMeta && isLtm(net.matchMeta.ltm) ? ltmById(net.matchMeta.ltm) : null;


    const ur = !!(net && net.matchMeta && net.matchMeta.ur) && n <= 2;
    const head = v.head ? tr(v.head) : ltm ? tr('LIMITED TIME  ·  {mode}  ·  UNRATED', {
            mode: tr(ltm.name)
        }) :
        ur ? tr('A BOT IS PLAYING · THIS ROOM IS UNRATED') :
        (v.vsBot ? tr('VS AI  ·  RATED') :
            n > 2 ? tr('ROOM MATCH  ·  {mode}  ·  {n} PLAYERS', {
                mode,
                n
            }) : tr('MATCH FOUND  ·  RATED'));
    const htk = fitLabel(ctx, head, VW - 120, 10, 300, fl(20, 9));
    tracked(ctx, head, VW / 2, 104, htk, 'center', (i) => ({
        alpha: clamp((t * 30 - i) / 6, 0, 1)
    }));

    if (n <= 2) {
        const order = slots.indexOf(me) >= 0 ? [me, slots.find((s) => s !== me)] : slots;
        const cw = 500,
            ch = 750,
            top = 150,
            gap = 170;
        for (let i = 0; i < 2; i++) {
            const s = order[i];
            if (s == null) continue;
            const dir = i === 0 ? -1 : 1;
            if (!(s in v.bornAt)) continue;
            const lt = t - v.bornAt[s];
            const slide = easeOut((lt - 0.05) / 0.5);
            const cx = VW / 2 + dir * (gap / 2 + cw / 2) + dir * (1 - slide) * 520;
            ctx.globalAlpha = inK * out * clamp(slide * 1.6, 0, 1);
            drawBigCard(ctx, game, v, s, cx - cw / 2, top, cw, ch, lt - 0.25, s === me, i === 0 ? 1 : -1);
        }

        let both = 0;
        for (const s of order) both = s != null && s in v.bornAt ? Math.max(both, v.bornAt[s]) : 1e9;
        const pop = easeBack((t - both - 0.38) / 0.35);
        if (pop > 0) {
            ctx.globalAlpha = inK * out * clamp((t - both - 0.38) / 0.12, 0, 1);
            ctx.save();
            ctx.translate(VW / 2, top + ch * 0.46);
            ctx.scale(pop, pop);
            ctx.strokeStyle = 'rgba(232,232,240,0.22)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(24, -150);
            ctx.lineTo(-24, 150);
            ctx.stroke();
            ctx.fillStyle = '#e8e8f0';
            ctx.font = font(200, 96);
            ctx.textAlign = 'center';
            tracked(ctx, tr('VS'), 6, 34, 12);
            ctx.restore();
        }
    } else {
        const gap = 18;
        const cw = Math.min(290, (VW - 120 - gap * (n - 1)) / n);
        const ch = 560;
        const total = cw * n + gap * (n - 1);
        const top = 190;
        for (let i = 0; i < n; i++) {
            const s = slots[i];
            if (!(s in v.bornAt)) continue;
            const lt = t - v.bornAt[s] - i * 0.06;
            const land = easeOut((lt - 0.05) / 0.45);
            const x = VW / 2 - total / 2 + i * (cw + gap);
            ctx.globalAlpha = inK * out * clamp(land * 1.5, 0, 1);
            drawSmallCard(ctx, game, v, s, x, top + (1 - land) * 60, cw, ch, lt - 0.3, s === me);
        }
    }


    ctx.globalAlpha = inK * out;
    const bw = 420,
        by = VH - 110;
    const k = clamp(t / (v.dur - FADE_OUT), 0, 1);
    ctx.fillStyle = 'rgba(200,200,210,0.14)';
    ctx.fillRect(VW / 2 - bw / 2, by, bw, 1);
    ctx.fillStyle = 'rgba(232,232,240,0.7)';
    ctx.fillRect(VW / 2 - bw / 2, by - 0.5, bw * (1 - k), 2);
    ctx.restore();
}

function tierBadge(ctx, x, y, tier, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = tier.colour;
    ctx.strokeStyle = tier.colour;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.8, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.8, 0);
    ctx.closePath();
    ctx.globalAlpha *= 0.25;
    ctx.fill();
    ctx.globalAlpha /= 0.25;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.45);
    ctx.lineTo(size * 0.36, 0);
    ctx.lineTo(0, size * 0.45);
    ctx.lineTo(-size * 0.36, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}


function countUp(value, local) {
    const k = easeOut(local / 0.7);
    return Math.round(value * k);
}

function pedestal(ctx, cx, footY, w, colourCss, t, seed) {

    ctx.fillStyle = gradient(ctx, `vsPed|${cx}|${footY}|${w}|${colourCss}`, (c) => {
        const g = c.createRadialGradient(cx, footY - 150, 10, cx, footY - 120, w * 0.62);
        g.addColorStop(0, hexA(colourCss, 0.30));
        g.addColorStop(1, hexA(colourCss, 0));
        return g;
    });
    ctx.fillRect(cx - w * 0.62, footY - 330, w * 1.24, 360);

    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 8, w * 0.36, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hexA(colourCss, 0.55);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, footY + 8, w * 0.36, 20, 0, 0, Math.PI * 2);
    ctx.stroke();

    const a = t * 1.2 + seed;
    ctx.fillStyle = hexA(colourCss, 0.9);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * w * 0.36, footY + 8 + Math.sin(a) * 20, 2.6, 0, Math.PI * 2);
    ctx.fill();
}

const hexCache = new Map();

function hexA(css, a) {
    let rgb = hexCache.get(css);
    if (!rgb) {
        const m = /^#([0-9a-f]{6})$/i.exec(css);
        const nn = m ? parseInt(m[1], 16) : 0xc8c8cd;
        rgb = `${(nn >> 16) & 255},${(nn >> 8) & 255},${nn & 255}`;
        hexCache.set(css, rgb);
    }
    return `rgba(${rgb},${a})`;
}

function colourCssOf(c) {
    return typeof c === 'number' ? PALETTE[((c | 0) % 8 + 8) % 8] : (typeof c === 'string' ? c : PALETTE[0]);
}

function avatarFor(ctx, game, v, s, p, cx, footY, scale, local, facing) {
    const colour = seatColour(game, game.net, s);
    let em = null;
    try {
        em = p && p.cos && p.cos.emJoin ? getEmote(p.cos.emJoin) : null;
    } catch (e) {
        em = null;
    }



    const emT = local - 0.35;
    const cyc = em ? (em.dance ? em.dur : em.dur + 0.9) : 1;

    drawAvatar(ctx, cx, footY, scale, colour, {
        t: v.t + s * 1.7,
        seed: s * 31 + 7,
        facing,
        cos: v.local ? p && p.cos : roomWear(game, dressSeat(game, s, p && p.cos)),
        emote: em && emT > 0 ? em : null,
        emoteT: emT > 0 ? emT % cyc : 0,
    });
}







function seatGear(game, v, s) {
    if (v.head || !game || !game.online) return null;
    const m = game.match;
    if (game.tutorial || (m && m.intro === 1 && !m.meta)) return null;
    let cv = 1;
    try {
        cv = contentLevel(game);
    } catch (e) {
        return null;
    }
    if (cv < GEAR_CV) return null;
    const p = (game.players || [])[s];
    return (p && p.gear) || pistolGear();
}


function drawSeatGun(ctx, game, v, s, x, y, w, h, dir, size) {
    const gear = seatGear(game, v, s);
    if (!gear) return;
    const sp = fitSprite(gear, w, h, 'shop');
    if (!sp) return;

    const key = `${gear.g}|${gear.m}|${gear.a}|${gear.z}`;
    const seen = v.gunAt || (v.gunAt = {});
    if (!seen[s] || seen[s].key !== key) seen[s] = {
        key,
        t: v.t
    };
    const k = easeOut((v.t - seen[s].t) / 0.35);
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha *= k;
    ctx.translate(x, y + (1 - k) * 10);
    if (dir < 0) ctx.scale(-1, 1);
    ctx.drawImage(sp.main, -sp.main.width / 2, -sp.main.height / 2);
    ctx.restore();
    const g = gunById(gear.g);
    if (!g) return;
    ctx.save();
    ctx.globalAlpha *= k * 0.9;
    ctx.fillStyle = 'rgba(232,232,240,0.78)';
    let name = tr(g.name);
    const tk = fitLabel(ctx, name, w + 20, 4, 400, size, 8.5);
    name = clip(ctx, name, w + 20, tk);
    tracked(ctx, name, x, y + sp.main.height / 2 + size + 6, tk);
    ctx.restore();
}

// The original profile is also used for resends and bot generation.
// Apply local edits only to the card being drawn.
function cardProfile(profile, mine) {
    if (!mine || !profile || !hasLocalProfile()) return profile;
    const { elo, level } = getProgress();
    return { ...profile, e: elo, lv: level };
}

function drawBigCard(ctx, game, v, s, x, y, w, h, local, mine, facing) {
    const p = cardProfile(v.profiles[s], mine);
    const colour = colourCssOf(seatColour(game, game.net, s));
    const tier = p ? tierOf(p.e) : null;
    const accent = tier ? tier.colour : 'rgba(200,200,210,0.4)';


    ctx.fillStyle = 'rgba(13,13,19,0.96)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = tier ? hexA(tier.colour, 0.38) : 'rgba(200,200,210,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.fillStyle = accent;
    ctx.fillRect(x, y, w, 3);

    const cx = x + w / 2;
    if (!p) {

        const a = 0.25 + 0.15 * Math.sin(v.t * 4);
        ctx.save();
        ctx.globalAlpha *= a;
        drawAvatar(ctx, cx, y + 420, 0.95, '#6a6a78', {
            t: v.t,
            seed: s
        });
        ctx.restore();
        ctx.fillStyle = 'rgba(200,200,210,0.79)';
        ctx.font = font(300, 36);
        tracked(ctx, upper(seatName(game, game.net, s)), cx, y + 486, 8);
        ctx.fillStyle = 'rgba(200,200,210,0.63)';
        const lp = tr('LOADING PROFILE {dots}', {
            dots: '·'.repeat(1 + (Math.floor(v.t * 3) % 3))
        });
        tracked(ctx, lp, cx, y + 530, fitLabel(ctx, lp, w - 40, 6, 300, fl(18, 9)));
        return;
    }




    const labels = [tr('WINS'), tr('WIN RATE'), tr('K / D'), tr('MATCHES'), tr('KILLS'), tr('BEST STREAK')];
    ctx.font = font(wt(300), fl(0, 9));
    const cols = labels.every((l) => trackW(ctx, l, 0.5) <= (w - 60) / 3 - 8) ? 3 : 2;



    const lp = fl(13, 9);
    const pitch = readingK() > 1 ? Math.max(62, Math.round(0.72 * lp + 50)) : 62;
    const rows = Math.ceil(6 / cols);
    const more = Math.max(0, (rows - 1) * (pitch - 62));
    const up = (cols === 2 ? 60 : 0) + more;


    tierBadge(ctx, x + 40, y + 50, tier, 15);
    ctx.fillStyle = tier.colour;
    const tn = tr(tier.name);
    tracked(ctx, tn, x + 66, y + 56, fitLabel(ctx, tn, w - 66 - 150, 6, 400, fl(17, 9)), 'left');
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(200,200,210,0.73)';
    ctx.font = font(wt(300), fl(15, 9));
    const elo = tr('ELO');
    const ew = ctx.measureText(elo).width;
    ctx.fillText(elo, x + w - 30, y + 62);
    ctx.fillStyle = '#e8e8f0';
    ctx.font = font(300, 40);
    ctx.fillText(String(countUp(p.e, local)), Math.min(x + w - 72, x + w - 30 - ew - 12), y + 64);
    ctx.textAlign = 'left';
    if (mine) {
        ctx.fillStyle = 'rgba(200,200,210,0.68)';
        ctx.font = font(wt(300), fl(14, 9));
        const you = tr('YOU');
        tracked(ctx, you, Math.max(x + 40, x + (readingK() > 1 ? 26 : 14) + trackW(ctx, you, 6) / 2), y + 96, 6, 'center');
    } else {



        const fp = seatPerson(game, s);
        if (fp) drawFriendTag(ctx, game, fp.pid, x + 30, y + 80, fl(15, 9));
    }


    const footY = y + 418 - up;
    pedestal(ctx, cx, footY, w, colour, v.t, s);
    avatarFor(ctx, game, v, s, p, cx, footY, up ? 0.8 * (1 - more / 300) : 0.95, local, facing);
    drawSeatGun(ctx, game, v, s, cx + facing * 150, footY - 92, 172, 66, facing, fl(13, 9));


    ctx.fillStyle = '#e8e8f0';
    const nm = upper(p.n);


    const ntk = fitLabel(ctx, nm, w - 100, 8, 300, 40, 10);
    nameWithPic(ctx, game, s, nm, cx, y + 488 - up, ntk, 20, fitPx, colour);

    const lvText = tr('LEVEL {n}', {
        n: p.lv
    });
    const pp = fl(17, 9);
    ctx.font = font(400, pp);
    const lw = trackW(ctx, lvText, 5) + 5 + 26;
    const ph = Math.max(30, pp + 12);
    const py = y + 506.5 - up;
    ctx.strokeStyle = 'rgba(232,232,240,0.30)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - lw / 2 + 0.5, py, lw, ph);
    ctx.fillStyle = 'rgba(232,232,240,0.85)';
    tracked(ctx, lvText, cx, Math.round(py + ph / 2 + pp * 0.38), 5);


    ctx.fillStyle = 'rgba(200,200,210,0.14)';
    ctx.fillRect(x + 30, y + 560 - up, w - 60, 1);
    const wr = p.m ? Math.round((p.w / p.m) * 100) : 0;
    const kd = p.d ? p.k / p.d : p.k;
    const values = [
        fmtK(countUp(p.w, local)),
        p.m ? `${countUp(wr, local)}%` : '—',
        p.k || p.d ? (kd * easeOut(local / 0.7)).toFixed(2) : '—',
        fmtK(countUp(p.m, local)),
        fmtK(countUp(p.k, local)),
        String(countUp(p.bs, local)),
    ];
    const colW = (w - 60) / cols;
    for (let i = 0; i < 6; i++) {
        const col = i % cols,
            row = (i / cols) | 0;
        const tx = x + 30 + colW * col + colW / 2;
        const ty = y + 596 - up + row * pitch;
        ctx.fillStyle = 'rgba(200,200,210,0.68)';
        tracked(ctx, labels[i], tx, ty, fitLabel(ctx, labels[i], colW - 8, 4, 300, lp));
        ctx.fillStyle = '#e8e8f0';
        ctx.font = font(wt(300), readingK() > 1 ? fl(27, 9.5) : 27);
        tracked(ctx, values[i], tx, ty + 32, 2);
    }
    ctx.fillStyle = 'rgba(200,200,210,0.14)';
    ctx.fillRect(x + 30, y + h - 44, w - 60, 1);
    ctx.fillStyle = 'rgba(200,200,210,0.73)';
    let fav = tr('FAVOURITE CARD  ·  {card}', {
        card: cardName(p.f)
    });
    const ftk = fitLabel(ctx, fav, w - 40, 4, 300, fl(14, 9));
    fav = clip(ctx, fav, w - 40, ftk);
    tracked(ctx, fav, cx, y + h - 17, ftk);
}

function drawSmallCard(ctx, game, v, s, x, y, w, h, local, mine) {
    const p = cardProfile(v.profiles[s], mine);
    const colour = colourCssOf(seatColour(game, game.net, s));
    const tier = p ? tierOf(p.e) : null;
    ctx.fillStyle = 'rgba(13,13,19,0.96)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = tier ? hexA(tier.colour, 0.38) : 'rgba(200,200,210,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.fillStyle = tier ? tier.colour : 'rgba(200,200,210,0.4)';
    ctx.fillRect(x, y, w, 3);
    const cx = x + w / 2;
    const sc = clamp(w / 520, 0.4, 0.62);
    const footY = y + 70 + AVATAR_H * sc + 40;
    if (!p) {
        ctx.save();
        ctx.globalAlpha *= 0.25 + 0.15 * Math.sin(v.t * 4);
        drawAvatar(ctx, cx, footY, sc, '#6a6a78', {
            t: v.t,
            seed: s
        });
        ctx.restore();
        ctx.fillStyle = 'rgba(200,200,210,0.79)';
        ctx.font = font(300, 22);
        tracked(ctx, fit(ctx, upper(seatName(game, game.net, s)), w - 20), cx, footY + 60, 3);
        return;
    }
    tierBadge(ctx, x + 26, y + 36, tier, 10);

    const you = tr('YOU');
    const yp = fl(12, 9);
    ctx.font = font(wt(300), yp);
    const youW = mine ? trackW(ctx, you, 4) : 0;

    const fp = mine ? null : seatPerson(game, s);
    const chip = fp && relOf(fp.pid) === 'friend' ? 30 : 0;
    ctx.fillStyle = tier.colour;
    const tns = tr(tier.name);
    tracked(ctx, tns, x + 44, y + 41, fitLabel(ctx, tns, w - 44 - (mine ? Math.max(70, youW + 26) : chip ? chip + 26 : 12), 3, 400, fl(13, 9)), 'left');
    if (mine) {
        ctx.fillStyle = 'rgba(200,200,210,0.73)';
        ctx.font = font(wt(300), yp);
        tracked(ctx, you, x + w - 18, y + 41, 4, 'right');
    } else if (chip) {
        drawFriendTag(ctx, game, fp.pid, x + w - 14 - chip, y + 36 - chip / 2, fl(13, 9), {
            h: chip,
            mini: true
        });
    }
    pedestal(ctx, cx, footY, w * 1.3, colour, v.t, s);
    avatarFor(ctx, game, v, s, p, cx, footY, sc, local, 1);

    ctx.fillStyle = '#e8e8f0';
    const np = fl(24, 10);
    ctx.font = font(wt(300), np);
    nameWithPic(ctx, game, s, fit(ctx, upper(p.n), w - 56), cx, footY + 62, 3, 12, np, colour);
    ctx.fillStyle = 'rgba(232,232,240,0.7)';
    const lvs = tr('LEVEL {n}', {
        n: p.lv
    });
    tracked(ctx, lvs, cx, footY + 90, fitLabel(ctx, lvs, w - 24, 4, 400, fl(14, 9)));

    const wr = p.m ? Math.round((p.w / p.m) * 100) : 0;
    const kd = p.d ? p.k / p.d : p.k;
    const rows = [
        [tr('ELO'), String(countUp(p.e, local))],
        [tr('WIN RATE'), p.m ? `${countUp(wr, local)}%` : '—'],
        [tr('K / D'), p.k || p.d ? (kd * easeOut(local / 0.7)).toFixed(2) : '—'],
        [tr('WINS'), fmtK(countUp(p.w, local))],
    ];
    let yy = footY + 132;
    ctx.fillStyle = 'rgba(200,200,210,0.14)';
    ctx.fillRect(x + 16, yy - 26, w - 32, 1);
    const rl = fl(13, 9),
        rv = fl(19, 10);
    for (const r of rows) {
        ctx.textAlign = 'right';
        ctx.fillStyle = '#e8e8f0';
        ctx.font = font(wt(300), rv);
        ctx.fillText(r[1], x + w - 18, yy);
        const vw = ctx.measureText(r[1]).width;
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(200,200,210,0.68)';
        ctx.font = font(wt(300), rl);
        ctx.fillText(fit(ctx, r[0], w - 36 - Math.max(70, vw + 10)), x + 18, yy);
        yy += Math.max(30, rv + 6);
    }
    ctx.textAlign = 'left';

    if (seatGear(game, v, s)) {
        const gp = fl(11, 9);
        ctx.fillStyle = 'rgba(200,200,210,0.14)';
        ctx.fillRect(x + 16, y + h - 70, w - 32, 1);
        drawSeatGun(ctx, game, v, s, cx, y + h - 44 - (gp - 11), w - 110, 28, 1, gp);
    }
}


function fl(base, css) {
    return Math.max(base, Math.ceil((css + (isCJK() ? 1 : 0)) / KS));
}


function wt(weight) {
    return KS < 0.6 && weight < 400 ? 400 : weight;
}


function trackW(ctx, text, tk) {
    const g = glyphs(text);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + tk * Math.max(0, g.length - 1);
}

let fitPx = 0;




function fitLabel(ctx, text, maxW, track, weight, size, minCss = 9) {
    const w = wt(weight);
    const min = Math.min(size, fl(0, minCss));
    let px = size;
    for (;;) {
        ctx.font = font(w, px);
        const tk = fitTrack(ctx, text, maxW, track, 0.5);
        if (trackW(ctx, text, tk) <= maxW || px <= min) {
            fitPx = px;
            return tk;
        }
        px = Math.max(min, px - 1);
    }
}


function clip(ctx, text, maxW, tk) {
    if (trackW(ctx, text, tk) <= maxW) return text;
    let s = Array.from(String(text));
    while (s.length > 1 && trackW(ctx, s.join('') + '…', tk) > maxW) s = s.slice(0, -1);
    return s.join('') + '…';
}

function fit(ctx, text, w) {
    if (ctx.measureText(text).width <= w) return text;
    let s = text;
    while (s.length > 1 && ctx.measureText(s + '…').width > w) s = s.slice(0, -1);
    return s + '…';
}

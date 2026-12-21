/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


































import {
    WEARABLES,
    GOLD_SET,
    wearById,
    resolveWear
} from './wearables.js';
import {
    EMOTES,
    TIER_COLOUR,
    emoteById
} from './emotes.js';
import {
    owns,
    buy,
    toggleWear,
    wearing,
    equipped,
    equip,
    slotsHolding,
    SLOTS,
    cpPriceOf,
    pieceTier,
    equippedTiers,
    currentLook,
    setLook,
    flushLook,
} from './cosmetics.js';
import {
    CP,
    CP_RGB,
    cpBalance,
    canAffordCp,
    drawCp
} from './cp.js';
import {
    cleanLook,
    encodeLook,
    decodeLook,
    defaultLook,
    rgb15,
    hex15,
    hslHex,
    rollLook,
    finishIds,
    HAIR_STYLES,
    BEARD_STYLES,
    SKIN_FX,
    IRIS_FX,
    MOUTHS,
    NOSES,
    SKIN_SWATCHES,
    IRIS_SWATCHES,
    HAIR_SWATCHES,
} from './look.js';
import {
    WEAR_CATS,
    RARITY_TIER,
    WEAR_BUFF,
    WEAR_CV,
    buffShow,
    wearTotals,
    tiersCode
} from '../combat/wear.js';
import {
    statsFor
} from '../combat/stats.js';
import {
    gunById
} from '../combat/guns.js';
import {
    equippedGunId,
    loadoutOf
} from './armory.js';
import {
    menuLevel
} from './update.js';
import {
    PALETTE
} from './identity.js';
import {
    drawAvatar,
    lastJoints,
    HEAD_R,
    HIP,
    SPINE,
    HEAD_D
} from '../render/avatar.js';
import {
    drawNose
} from '../render/face.js';
import {
    tracked
} from './cardpick.js';
import {
    font,
    floorPx,
    fitTrack,
    splitName,
    readingK
} from './uitheme.js';
import {
    glyphs
} from '../render/textw.js';
import {
    addHit,
    hoverIdx,
    clickIdx,
    consumeClick
} from './pointer.js';
import {
    payWallet,
    purseRight
} from './payout.js';
import {
    uiCompact,
    isTouch
} from './device.js';
import {
    clamp
} from '../shared.js';
import {
    t,
    N_,
    upper
} from '../i18n.js';
import {
    fitFont
} from './rewards.js';
import {
    track
} from '../analytics.js';
import {
    sharedDancePlayer
} from '../audio/danceplayer.js';

const MINT = CP;
const MINT_RGB = CP_RGB;
const GOLD = '#ffd24a';
const INK = '#141018';


const CATS = ['hat', 'eyes', 'neck', 'belt', 'shoes', 'look', 'moves'];
const CAT_NAME = {
    hat: N_('HAT'),
    eyes: N_('GLASSES'),
    neck: N_('NECK'),
    belt: N_('BELT'),
    shoes: N_('SHOES'),
    look: N_('LOOK'),
    moves: N_('MOVES'),
};

const PARTS = ['skin', 'eyes', 'hair', 'beard', 'face'];
const PART_NAME = {
    skin: N_('SKIN'),
    eyes: N_('EYES'),
    hair: N_('HAIR'),
    beard: N_('BEARD'),
    face: N_('FACE')
};




const LAYOUT = {
    desktop: {
        sx: 110,
        sy: 205,
        sw: 700,
        sh: 717,
        standS: 1.8,
        footDY: 52,
        px: 840,
        py: 205,
        pw: 970,
        ph: 400,
        tabsY: 640,
        gx: 840,
        gy: 662,
        gw: 970,
        gh: 260,
        rows: 2,
        cols: 6,
        gap: 12,
        nameSize: 40,
        lineSize: 14,
        barSize: 13,
        btnW: 300,
        btnH: 52,
        btnSize: 19,
        tabSize: 19,
        partSize: 17,
        buffSize: 30,
        nameY: 62,
        kindY: 94,
        blurbY: 124,
        buffY: 214,
        btnY: 300,
        noteY: 352,
        rHeadY: 62,
        barY: 106,
        barGap: 36,
        outY: 230,
        notesY: 292,
        goldY: 340,
        actH: 44,
        swR: 16,
        swGap: 44,
    },
    compact: {
        sx: 36,
        sy: 116,
        sw: 440,
        sh: 446,
        standS: 1.1,
        footDY: 34,
        px: 490,
        py: 116,
        pw: 754,
        ph: 250,
        tabsY: 386,
        gx: 490,
        gy: 400,
        gw: 754,
        gh: 162,
        rows: 1,
        cols: 5,
        gap: 10,
        nameSize: 26,
        lineSize: 12,
        barSize: 11,
        btnW: 220,
        btnH: 38,
        btnSize: 14,
        tabSize: 15,
        partSize: 13,
        buffSize: 20,
        nameY: 40,
        kindY: 62,
        blurbY: 82,
        buffY: 134,
        btnY: 184,
        noteY: 224,
        rHeadY: 40,
        barY: 70,
        barGap: 25,
        outY: 150,
        notesY: 190,
        goldY: 226,
        actH: 32,
        swR: 11,
        swGap: 30,
    },
};
let L = LAYOUT.desktop;

const TX = {};

function fit(game) {
    L = uiCompact() ? LAYOUT.compact : LAYOUT.desktop;
    const c = L === LAYOUT.compact;
    const f = (base) => floorPx(game, base, 9);
    TX.line = f(L.lineSize);
    TX.small = f(L.lineSize - 2);
    TX.bar = f(L.barSize);
    TX.val = f(L.barSize - 1);
    TX.btn = f(L.btnSize);
    TX.tab = f(L.tabSize);
    TX.part = f(L.partSize);
    TX.chip = f(c ? 12 : 15);
    TX.tile = f(c ? 10 : 12);
    TX.tileMin = TX.tile > (c ? 10 : 12) ? floorPx(game, 0, 8.5) : 0;
    TX.price = f(c ? 10 : 12);
    TX.cp = f(c ? 9 : 11);
    TX.buff = f(L.buffSize);
    TX.act = f(c ? 11 : 14);


    TX.min = floorPx(game, 0, 8.5);
}
fit(null);






function fitLine(ctx, text, maxW, track, weight, size, min = 1) {
    ctx.font = font(weight, size);
    const tr = fitTrack(ctx, text, maxW, track, min);
    fitFont(ctx, text, maxW, tr, weight, size, Math.min(size, TX.min));
    return tr;
}


function fitsLine(ctx, text, maxW, track, weight, size, min = 1) {
    const tr = fitLine(ctx, text, maxW, track, weight, size, min);
    return {
        tr,
        fits: measureLine(ctx, text, tr) <= maxW + 0.5
    };
}

const CJK = /[⺀-鿿가-힯豈-﫿＀-￯]/;






function breaks(text) {
    const str = String(text);
    const out = [];
    const add = (sep, ok) => {
        const at = [];
        for (let i = str.indexOf(sep); i >= 0; i = str.indexOf(sep, i + 1))
            if (i > 0 && i + sep.length < str.length && ok(i)) at.push(i);
        const off = (i) => Math.abs(i + sep.length / 2 - str.length / 2);
        at.sort((a, b) => off(a) - off(b));
        for (const i of at) out.push([str.slice(0, i).trim(), str.slice(i + sep.length).trim()]);
    };
    add(' · ', () => true);
    add(' ', (i) => str[i - 1] !== '·' && str[i + 1] !== '·' && str[i - 1] !== ' ' && str[i + 1] !== ' ');
    if (!out.length && CJK.test(str)) {
        const g = Array.from(str);
        if (g.length > 1) {
            const m = Math.ceil(g.length / 2);
            out.push([g.slice(0, m).join(''), g.slice(m).join('')]);
        }
    }
    return out;
}






function twoLines(ctx, text, maxW, track, weight, size) {
    const one = fitsLine(ctx, text, maxW, track, weight, size, 0.5);
    const cands = one.fits ? [] : breaks(text);
    if (!cands.length) return {
        lines: [text],
        tr: one.tr
    };

    let parts = cands.find((c) => c.every((p) => fitsLine(ctx, p, maxW, track, weight, size, 0.5).fits));
    if (!parts) {
        ctx.font = font(weight, size);
        const long = (c) => Math.max(...c.map((p) => measureLine(ctx, p, 0)));
        parts = cands.reduce((a, c) => (long(c) < long(a) ? c : a));
    }
    ctx.font = font(weight, size);
    const tr = Math.min(...parts.map((p) => fitTrack(ctx, p, maxW, track, 0.5)));
    let px = size;
    for (const p of parts) px = Math.min(px, fitFont(ctx, p, maxW, tr, weight, size, Math.min(size, TX.min)));
    ctx.font = font(weight, px);
    return {
        lines: parts,
        tr
    };
}


function drawLines(ctx, text, x, y, maxW, track, weight, size, lh, align = 'left') {
    const {
        lines,
        tr
    } = twoLines(ctx, text, maxW, track, weight, size);
    for (let i = 0; i < lines.length; i++) tracked(ctx, lines[i], x, y + i * lh, tr, align);
    return lines.length;
}



const NO_START = /[ーァィゥェォッャュョヮヵヶぁぃぅぇぉっゃゅょゎ、。・」』）！？!?]/;
const CUTS = /[\p{Script=Latin}\p{Script=Cyrillic}]/u;
const VOWEL = /[AEIOUYÆØŒƏАЕИІОУЫЭЮЯЄӘӨҮҰ]/;
const ONE_SOUND = /^(?:.H|SC|CK|[CSRD]Z|.[ЬЪЙ])$/;










function cutName(ctx, name, maxW) {
    const g = glyphs(name);
    const wOf = (a) => measureLine(ctx, a.join(''), 0);
    if (wOf(g) <= maxW) return null;
    const cands = [];

    const str = String(name);
    for (let j = str.indexOf(' ', 1); j > 0 && j < str.length - 1; j = str.indexOf(' ', j + 1)) {
        if (str[j - 1] !== ' ' && str[j + 1] !== ' ') cands.push([0, glyphs(str.slice(0, j)), glyphs(str.slice(j + 1))]);
    }
    const up = (c) => c.toUpperCase();
    const vowel = (c) => VOWEL.test(up(c).normalize('NFD')[0]);
    for (let i = 2; i < g.length - 1; i++) {
        const a = g[i - 1],
            b = g[i];
        if (a === ' ' || b === ' ') continue;
        if (a === '-' || a === '・') cands.push([1, g.slice(0, i), g.slice(i)]);
        else if ((CJK.test(a) || CJK.test(b)) && !NO_START.test(b)) cands.push([1, g.slice(0, i), g.slice(i)]);
        else if (i >= 3 && g.length - i >= 3 && CUTS.test(a) && CUTS.test(b) && !vowel(a) && !vowel(b) && !ONE_SOUND.test(up(a) + up(b))) {
            cands.push([2, g.slice(0, i).concat('-'), g.slice(i)]);
        }
    }
    if (!cands.length) return null;
    const wide = (c) => Math.max(wOf(c[1]), wOf(c[2]));
    const fit = cands.filter((c) => wide(c) <= maxW);
    const pool = fit.length ? fit.filter((c) => c[0] === Math.min(...fit.map((f) => f[0]))) : cands;
    const kana = (c) => (/[ぁ-ゟ]/.test(c) ? 1 : /[゠-ヿ]/.test(c) ? 2 : 0);
    const score = (c) => wide(c) - (kana(c[1][c[1].length - 1]) !== kana(c[2][0]) ? 2 : 0);
    const best = pool.reduce((p, c) => (score(c) < score(p) ? c : p));
    return [best[1].join('').trim(), best[2].join('').trim()];
}

function measureLine(ctx, text, tr) {
    const s = glyphs(text);
    let w = 0;
    for (const ch of s) w += ctx.measureText(ch).width;
    return w + tr * Math.max(0, s.length - 1);
}


let cutLines = 0;

function layoutWords(ctx, words, joiner, maxW) {
    const lines = [];
    let line = '';
    for (const w of words) {
        const test = line ? line + joiner + w : w;
        if (line && ctx.measureText(test).width > maxW) {
            lines.push(line);
            line = w;
        } else line = test;
    }
    if (line) lines.push(line);
    return lines;
}






function wrapLayout(ctx, text, maxW, maxLines) {
    const str = String(text).trim();
    const glyphWise = CJK.test(str) && !/\s/.test(str);
    const words = glyphWise ? Array.from(str) : str.split(/\s+/).filter(Boolean);
    const joiner = glyphWise ? '' : ' ';

    const px = /(\d+(?:\.\d+)?)px/.exec(ctx.font),
        wt = /^(\d{3})\s/.exec(ctx.font);
    const weight = wt ? +wt[1] : 400;
    let size = px ? +px[1] : TX.line;
    let lines = layoutWords(ctx, words, joiner, maxW);
    while (lines.length > maxLines && size > TX.min) {
        ctx.font = font(weight, --size);
        lines = layoutWords(ctx, words, joiner, maxW);
    }
    return lines;
}


function wrapFits(ctx, text, maxW, maxLines) {
    const f = ctx.font;
    const n = wrapLayout(ctx, text, maxW, maxLines).length;
    ctx.font = f;
    return n <= maxLines;
}





function wrapLines(ctx, text, x, y, maxW, lh, maxLines) {
    const lines = wrapLayout(ctx, text, maxW, maxLines);
    if (lines.length > maxLines) cutLines++;
    ctx.textAlign = 'left';
    const n = Math.min(maxLines, lines.length);
    for (let i = 0; i < n; i++) ctx.fillText(lines[i], x, y + i * lh);
    return n;
}

function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
}

function sfx(game, name, opts) {
    try {
        if (game && game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}

const ease = (k) => k * k * (3 - 2 * k);



const tierOf = (w) => RARITY_TIER[w.tier] || 0;
const byTier = (a, b) => (tierOf(a) - tierOf(b)) || ((a.tier === 'GOLD') - (b.tier === 'GOLD')) || (a.price - b.price);
const ITEMS = {};
for (const cat of WEAR_CATS) ITEMS[cat] = WEARABLES.filter((w) => w.cat === cat).sort(byTier).map((w) => ({
    kind: 'wear',
    id: w.id
}));
ITEMS.moves = EMOTES.slice()
    .sort((a, b) => (cpPriceOf(a.id) - cpPriceOf(b.id)) || (a.price - b.price))
    .map((e) => ({
        kind: 'move',
        id: e.id
    }));

const LOOK_ITEMS = {
    skin: SKIN_FX.map((id, i) => ({
        kind: 'skinFx',
        i,
        id
    })),
    eyes: IRIS_FX.map((id, i) => ({
        kind: 'irisFx',
        i,
        id
    })),
    hair: [0, ...HAIR_STYLES.map((_, i) => i + 1)].map((i) => ({
        kind: 'hair',
        i,
        id: HAIR_STYLES[i - 1] || ''
    })),
    beard: [0, ...BEARD_STYLES.map((_, i) => i + 1)].map((i) => ({
        kind: 'beard',
        i,
        id: BEARD_STYLES[i - 1] || ''
    })),
    face: MOUTHS.map((id, i) => ({
        kind: 'mouth',
        i,
        id
    })),
};
const LOOK_KEY = {
    skin: 'skinFx',
    eyes: 'irisFx',
    hair: 'hair',
    beard: 'beard',
    face: 'mouth'
};


const FACE_ROWS = [
    ['eyeGap', N_('EYE DISTANCE')],
    ['eyeSize', N_('EYE SIZE')],
    ['eyeY', N_('EYE HEIGHT')],
    ['eyeTall', N_('EYE SHAPE')],
    ['pupil', N_('PUPIL SIZE')],
    ['eyeOdd', N_('ODD EYES')],
    ['cross', N_('CROSS-EYED')],
    ['nose', N_('NOSE')],
    ['browW', N_('BROW THICKNESS')],
    ['browTilt', N_('BROW ANGLE')],
    ['browLen', N_('BROW LENGTH')],
    ['browY', N_('BROW HEIGHT')],
    ['mouthY', N_('MOUTH DISTANCE')],
    ['mouthW', N_('MOUTH WIDTH')],
    ['smile', N_('SMILE')],
    ['cheeks', N_('CHEEKS')],
];

const TWO_WAY = new Set(['eyeOdd', 'cross', 'browTilt', 'smile']);

const COLOUR_ROWS = ['swatch', 'hue', 'light'];

const PAINT = {
    skin: {
        field: 'skin',
        on: 'skinOn',
        sw: SKIN_SWATCHES,
        lo: 0.12,
        hi: 0.92
    },
    eyes: {
        field: 'iris',
        on: 'irisOn',
        sw: IRIS_SWATCHES,
        lo: 0.15,
        hi: 0.85
    },
    hair: {
        field: 'hairCol',
        on: '',
        sw: HAIR_SWATCHES,
        lo: 0.06,
        hi: 0.95
    },
    beard: {
        field: 'beardCol',
        on: '',
        sw: HAIR_SWATCHES,
        lo: 0.06,
        hi: 0.95
    },
};
const GLOW_IRIS = rgb15('#ff2a3a');



const S = {
    cat: 'hat',
    part: 'skin',
    sel: {
        hat: 0,
        eyes: 0,
        neck: 0,
        belt: 0,
        shoes: 0,
        moves: 0
    },
    scroll: 0,
    target: 0,
    press: null,
    wheelAcc: 0,
    wheelT: 0,
    wheelIdle: 0,
    hover: -1,
    hotBtn: '',
    hotSpot: -1,
    hotLook: -1,
    hotArrow: '',
    hotAct: -1,
    arm: '',
    armT: 0,
    focus: false,
    row: 0,
    look: null,
    undo: [],
    undoKey: '',
    undoT: 0,
    drag: null,
    hsl: null,
    tracks: {},
    zoom: 0,
    introT: 0,
    previewT: 0,
    lastKey: '',
    prevMY: 0,
    t: 0,
    snapT: 0,
    snapCat: '',
    lk: null,
    from: '',
};





const MENU_MUSIC_VOL = 0.35;
const DUCKED_MUSIC_VOL = 0.06;
let dancer = null;
const M = {
    id: null,
    game: null,
    lastRender: 0,
    watch: null
};

function nowMs() {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function playGroove(game, em) {
    if (!em || !em.music) {
        stopGroove();
        return;
    }
    try {
        if (!dancer) dancer = sharedDancePlayer();
        if (!dancer.play(em.music, {
                gain: 0.7,
                loop: true
            })) return;
        M.id = em.id;
        M.game = game;
        M.lastRender = nowMs();
        S.previewT = 0;
        if (game.audio && game.audio.setMusicVolume) game.audio.setMusicVolume(DUCKED_MUSIC_VOL);
        if (!M.watch && typeof setInterval !== 'undefined') {
            M.watch = setInterval(() => {
                if (nowMs() - M.lastRender > 400) stopGroove();
            }, 200);
        }
    } catch (e) {}
}


export function stopGroove() {
    if (M.watch) {
        clearInterval(M.watch);
        M.watch = null;
    }
    if (!M.id) return;
    M.id = null;
    try {
        if (dancer) dancer.stop(0.3);
    } catch (e) {}
    try {
        const g = M.game;
        if (g && g.audio && g.audio.setMusicVolume) g.audio.setMusicVolume(MENU_MUSIC_VOL);
    } catch (e) {}
}


function previewClock(e, tm, gap) {
    return e.dance ? tm % e.dur : tm % (e.dur + gap);
}



const TIER_OF = (tier) => (tier === 'GOLD' ? GOLD : TIER_COLOUR[tier] || '#c8c8cd');


function buffText(cat, tier) {
    const n = buffShow(cat, tier);
    if (!n || !WEAR_BUFF[cat]) return '';
    const k = WEAR_BUFF[cat].kind;
    return k === 'hp' ? t('+{n} HP', {
        n
    }) : k === 'jump' ? t('+{n}% JUMP', {
        n
    }) : t('−{n}% SPREAD', {
        n
    });
}

function itemsNow() {
    return S.cat === 'look' ? LOOK_ITEMS[S.part] : ITEMS[S.cat];
}


function selNow() {
    if (S.cat === 'look') return S.look ? clamp(S.look[LOOK_KEY[S.part]] | 0, 0, itemsNow().length - 1) : 0;
    return clamp(S.sel[S.cat] | 0, 0, itemsNow().length - 1);
}

function current() {
    return itemsNow()[selNow()];
}


function nameOf(it) {
    if (!it) return '';
    if (it.kind === 'wear') return t(wearById(it.id).name);
    if (it.kind === 'move') return t(emoteById(it.id).name);
    if (it.kind === 'skinFx' || it.kind === 'irisFx') return it.i ? t(wearById(it.id).name) : t('PLAIN');
    if (it.kind === 'hair' || it.kind === 'beard') return it.i ? t(wearById(it.id).name) : t('NONE');
    return '';
}


function finishOf(it) {
    return it && (it.kind === 'skinFx' || it.kind === 'irisFx') && it.i ? it.id : '';
}


function withTier(tiers, cat, tier) {
    const out = tiers.slice();
    out[WEAR_CATS.indexOf(cat)] = tier;
    return out;
}


const statCache = new Map();

function gearNow() {
    const g = equippedGunId();
    return Object.assign({
        g
    }, loadoutOf(g));
}

function statsWith(tiers) {
    const gear = gearNow();
    const key = `${gear.g}|${gear.m}|${gear.a}|${gear.z}|${tiersCode(tiers)}`;
    let s = statCache.get(key);
    if (!s) {
        s = statsFor({
            gear,
            wear: tiers
        });
        statCache.set(key, s);
        if (statCache.size > 48) statCache.delete(statCache.keys().next().value);
    }
    return s;
}




const BARS = [{
        label: N_('MAX HP'),
        v: (s) => clamp(s.maxHp / 180, 0.03, 1),
        txt: (s) => `${Math.round(s.maxHp)}`,
        n: (s) => s.maxHp
    },
    {
        label: N_('JUMP HEIGHT'),
        v: (s, w) => clamp((100 + w.jump) / 125, 0.03, 1),
        txt: (s, w) => `${100 + w.jump}%`,
        n: (s, w) => w.jump
    },
    {
        label: N_('ACCURACY'),
        v: (s) => clamp(1 - (s.spread * s.spreadMul) / 0.5, 0.03, 1),
        txt: (s) => `${Math.round(100 * clamp(1 - (s.spread * s.spreadMul) / 0.5, 0, 1))}%`,
        n: (s) => -s.spread * s.spreadMul,
    },
];



function lookNow() {
    if (!S.look) S.look = cleanLook(currentLook());
    return S.look;
}


function previewLook(L0) {
    const L = L0 || lookNow();
    if (L.irisFx === 1 && !L.irisOn) return Object.assign({}, L, {
        irisOn: 1,
        iris: GLOW_IRIS
    });
    return L;
}


function saveLook() {
    const o = Object.assign({}, lookNow());
    const fx = finishIds(o);
    const was = currentLook();
    if (fx.skin && !owns(fx.skin)) o.skinFx = was.skinFx;
    if (fx.iris && !owns(fx.iris)) o.irisFx = was.irisFx;
    setLook(o);
}


function pushUndo(key) {
    if (key && key === S.undoKey && S.undoT > 0) {
        S.undoT = 0.8;
        return;
    }
    const code = encodeLook(lookNow());
    if (S.undo[S.undo.length - 1] !== code) S.undo.push(code);
    if (S.undo.length > 20) S.undo.shift();
    S.undoKey = key || '';
    S.undoT = 0.8;
}


function editLook(fn, key, kind = 'edit') {
    const before = encodeLook(lookNow());
    const L = Object.assign({}, lookNow());
    fn(L);
    const next = cleanLook(L);
    if (encodeLook(next) === before) return false;
    pushUndo(key);
    S.look = next;
    saveLook();
    const st = S.lk;
    if (st) {
        if (kind === 'random') st.randoms++;
        else if (kind === 'silly') st.sillies++;
        else st.edits++;
        st.parts.add(S.part);
    }
    return true;
}

function undoLook(game) {
    const code = S.undo.pop();
    if (!code) {
        sfx(game, 'dryFire', {
            gain: 0.5
        });
        return;
    }
    S.look = cleanLook(decodeLook(code) || defaultLook());
    S.undoKey = '';
    S.hsl = null;
    saveLook();
    sfx(game, 'cardHover', {
        rate: 0.8
    });
}


function rollTo(game, mood) {
    const keep = {
        skinFx: lookNow().skinFx,
        irisFx: lookNow().irisFx
    };
    const seed = (Math.random() * 4294967296) >>> 0;
    if (mood === 'reset') editLook((L) => Object.assign(L, defaultLook(), keep), '', 'edit');
    else editLook((L) => Object.assign(L, rollLook(seed, mood), keep), '', mood === 'silly' ? 'silly' : 'random');
    S.undoKey = '';
    S.hsl = null;
    sfx(game, 'cardHover', {
        rate: mood === 'silly' ? 1.3 : 1.1
    });
}


function hslOf(part) {
    const P = PAINT[part];
    const v = lookNow()[P.field];
    if (S.hsl && S.hsl.part === part && S.hsl.v === v) return S.hsl;
    const n = parseInt(hex15(v).slice(1), 16);
    const r = ((n >> 16) & 255) / 255,
        g = ((n >> 8) & 255) / 255,
        b = (n & 255) / 255;
    const max = Math.max(r, g, b),
        min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0,
        s = 0;
    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        h /= 6;
    }
    S.hsl = {
        part,
        v,
        h,
        s,
        l
    };
    return S.hsl;
}


function paint(part, h, s, l, key) {
    const P = PAINT[part];
    const ll = clamp(l, P.lo, P.hi);
    const v = rgb15(hslHex(((h % 1) + 1) % 1, clamp(s, 0, 1), ll));
    editLook((L) => {
        L[P.field] = v;
        if (P.on) L[P.on] = 1;
    }, key);
    S.hsl = {
        part,
        v,
        h: ((h % 1) + 1) % 1,
        s: clamp(s, 0, 1),
        l: ll
    };
}


function swatchesOf(part) {
    const P = PAINT[part];
    return P.on ? [null, ...P.sw] : P.sw.slice();
}

function swatchNow(part) {
    const P = PAINT[part];
    const L = lookNow();
    if (P.on && !L[P.on]) return 0;
    const list = swatchesOf(part);
    for (let i = 0; i < list.length; i++)
        if (list[i] && rgb15(list[i]) === L[P.field]) return i;
    return -1;
}

function pickSwatch(part, i) {
    const P = PAINT[part];
    const list = swatchesOf(part);
    const c = list[i];
    editLook((L) => {
        if (!c) {
            if (P.on) L[P.on] = 0;
            return;
        }
        L[P.field] = rgb15(c);
        if (P.on) L[P.on] = 1;
    }, 'sw:' + part);
    S.hsl = null;
}


function lookRows() {
    return S.part === 'face' ? FACE_ROWS.map((r) => r[0]) : COLOUR_ROWS;
}


function nudgeRow(game, row, d) {
    const part = S.part;
    if (part !== 'face') {
        if (row === 'swatch') {
            const n = swatchesOf(part).length;
            const i = swatchNow(part);
            pickSwatch(part, ((i < 0 ? 0 : i + d) % n + n) % n);
        } else {
            const c = hslOf(part);
            const s = c.s < 0.08 ? 0.55 : c.s;
            if (row === 'hue') paint(part, c.h + d / 24, s, c.l, 'hue:' + part);
            else paint(part, c.h, c.s, c.l + d * 0.05, 'light:' + part);
        }
    } else if (row === 'nose') {
        editLook((L) => {
            L.nose = ((L.nose + d) % NOSES.length + NOSES.length) % NOSES.length;
        }, 'nose');
    } else if (row === 'cheeks') {

        editLook((L) => {
            const k = ((L.blush ? 1 : 0) + (L.freckles ? 2 : 0) + d + 4) % 4;
            L.blush = k & 1 ? 1 : 0;
            L.freckles = k & 2 ? 1 : 0;
        }, 'cheeks');
    } else {
        editLook((L) => {
            L[row] = clamp((L[row] | 0) + d, 0, 15);
        }, 'sl:' + row);
    }
    sfx(game, 'cardHover', {
        gain: 0.35,
        rate: 1 + 0.02 * d
    });
}


function setLookTile(game, i) {
    const it = LOOK_ITEMS[S.part][i];
    if (!it) return;
    editLook((L) => {
        L[LOOK_KEY[S.part]] = it.i;

        if (it.kind === 'irisFx' && it.i === 1 && !L.irisOn && owns('crimson')) {
            L.irisOn = 1;
            L.iris = GLOW_IRIS;
        }
    }, 'tile:' + S.part);
    S.arm = '';
    sfx(game, 'cardHover', {
        gain: 0.6
    });
}


function leaveLook() {
    if (S.look) {
        const fx = finishIds(S.look);
        if ((fx.skin && !owns(fx.skin)) || (fx.iris && !owns(fx.iris))) S.look = cleanLook(currentLook());
    }
    flushLook();
    const st = S.lk;
    S.lk = null;
    S.focus = false;
    S.drag = null;
    if (st && (st.edits || st.randoms || st.sillies)) {
        try {
            track('look_save', {
                parts: st.parts.size,
                edits: st.edits,
                randoms: st.randoms,
                sillies: st.sillies,
                secs: Math.round(Math.max(0, S.t - st.t0)),
            });
        } catch (e) {}
    }
}



function grid() {
    return {
        rows: L.rows,
        cols: L.cols
    };
}

function perPage() {
    const g = grid();
    return g.rows * g.cols;
}

function pageW() {
    return L.gw - 40;
}

function stride() {
    return pageW() + L.gap;
}

function pagesOf(n) {
    return Math.max(1, Math.ceil(n / perPage()));
}

function maxScroll() {
    return (pagesOf(itemsNow().length) - 1) * stride();
}

function pageOf(i) {
    return Math.floor(i / perPage());
}

function pageNow() {
    return clamp(Math.round(S.target / stride()), 0, pagesOf(itemsNow().length) - 1);
}

function goPage(p) {
    S.target = clamp(p, 0, pagesOf(itemsNow().length) - 1) * stride();
}

function pageToSel(snap = false) {
    goPage(pageOf(selNow()));
    if (snap) S.scroll = S.target;
}


function tileRect(i) {
    const g = grid();
    const per = g.rows * g.cols;
    const tw = (pageW() - (g.cols - 1) * L.gap) / g.cols;
    const th = (L.gh - 16 - (g.rows - 1) * L.gap) / g.rows;
    const p = Math.floor(i / per),
        k = i % per;
    const r = Math.floor(k / g.cols),
        c = k % g.cols;
    return {
        x: L.gx + 20 + p * stride() + c * (tw + L.gap),
        y: L.gy + 8 + r * (th + L.gap),
        w: tw,
        h: th
    };
}




function openCat(game, cat, how = '') {
    if (!CATS.includes(cat)) return;
    if (S.cat === 'look' && cat !== 'look') leaveLook();
    if (cat !== 'moves') stopGroove();
    const was = S.cat;
    S.cat = cat;
    S.focus = false;
    S.drag = null;
    S.press = null;
    S.arm = '';
    if (cat === 'look') {
        if (was !== 'look' || !S.lk) {
            S.look = cleanLook(currentLook());
            S.undo = [];
            S.undoKey = '';
            S.hsl = null;
            S.lk = {
                edits: 0,
                randoms: 0,
                sillies: 0,
                parts: new Set(),
                t0: S.t
            };
        }
    } else {

        const worn = equipped()[cat === 'moves' ? 'emote' : cat];
        const i = worn ? ITEMS[cat].findIndex((x) => x.id === worn) : -1;
        if (i >= 0) S.sel[cat] = i;
    }
    S.lastKey = '';
    pageToSel(true);
    if (game && was !== cat) sfx(game, 'cardHover', {
        rate: 0.9 + 0.06 * CATS.indexOf(cat)
    });
    if (how === 'spot') {
        try {
            track('wear_spot', {
                cat
            });
        } catch (e) {}
    }
}

function openPart(game, part) {
    if (!PARTS.includes(part) || S.part === part) return;
    S.part = part;
    S.focus = false;
    S.row = 0;
    S.drag = null;
    S.arm = '';
    S.hsl = null;
    S.lastKey = '';
    pageToSel(true);
    sfx(game, 'cardHover', {
        rate: 0.95 + 0.05 * PARTS.indexOf(part)
    });
}


function stepItem(game, d) {
    const n = itemsNow().length;
    if (!n) return;
    const i = ((selNow() + d) % n + n) % n;
    if (S.cat === 'look') setLookTile(game, i);
    else S.sel[S.cat] = i;
    pageToSel();
}

function pickTile(game, i) {
    if (i < 0 || i >= itemsNow().length) return;
    if (S.cat === 'look') {
        if (i !== selNow()) setLookTile(game, i);
    } else S.sel[S.cat] = i;
    pageToSel();
}







function actionFor(it) {
    if (!it) return {
        label: '',
        can: false,
        run: ''
    };
    if (it.kind === 'wear' || it.kind === 'move' || finishOf(it)) {
        if (!owns(it.id)) {
            const price = cpPriceOf(it.id);
            const can = canAffordCp(price);
            const armed = S.arm === it.id;
            const note = can ? '' : t('NEED {n} MORE STARS · DO CHALLENGES', {
                n: Math.max(0, price - cpBalance())
            });
            return {
                label: armed ? t('CONFIRM') : t('BUY'),
                price,
                can,
                run: 'buy',
                note,
                armed
            };
        }
        if (it.kind === 'wear') return wearing(it.id) ? {
            label: t('TAKE OFF'),
            can: true,
            run: 'off'
        } : {
            label: t('WEAR'),
            can: true,
            run: 'on'
        };
        if (it.kind === 'move') return {
            label: '',
            can: true,
            run: 'slot'
        };
    }
    return {
        label: '',
        can: false,
        run: ''
    };
}

function runBuy(game, say, it) {
    const a = actionFor(it);
    if (!a.can) {
        sfx(game, 'dryFire');
        say(a.note || t('NEED {n} MORE STARS · DO CHALLENGES', {
            n: Math.max(0, a.price - cpBalance())
        }), true);
        try {
            track('cos_buy', {
                item: it.id,
                cat: catOf(it),
                tier: tierOfItem(it),
                cp: a.price | 0,
                bal: cpBalance(),
                ok: 0,
                why: 'poor'
            });
        } catch (e) {}
        return;
    }
    if (S.arm !== it.id) {
        S.arm = it.id;
        S.armT = 4;
        sfx(game, 'cardHover', {
            rate: 1.25
        });
        return;
    }
    S.arm = '';
    const r = buy(it.id);
    try {
        track('cos_buy', {
            item: it.id,
            cat: catOf(it),
            tier: tierOfItem(it),
            cp: a.price | 0,
            bal: cpBalance(),
            ok: r === 'ok' ? 1 : 0,
            why: r === 'ok' ? '' : String(r)
        });
    } catch (e) {}
    if (r !== 'ok') {
        if (r === 'poor') {
            sfx(game, 'dryFire');
            say(t('NEED {n} MORE STARS · DO CHALLENGES', {
                n: Math.max(0, a.price - cpBalance())
            }), true);
        }
        return;
    }
    sfx(game, 'cardSelect');
    if (it.kind === 'wear') {
        toggleWear(it.id);
        S.snapT = 0.5;
        S.snapCat = wearById(it.id).cat;
        say(t('{name} BOUGHT · WEARING IT', {
            name: nameOf(it)
        }));
    } else if (it.kind === 'move') {
        say(t('{name} UNLOCKED  ·  SPACE TO EQUIP', {
            name: nameOf(it)
        }));
    } else {

        saveLook();
        say(t('{name} BOUGHT · WEARING IT', {
            name: nameOf(it)
        }));
    }
    S.previewT = 0;
}

const catOf = (it) => (it.kind === 'move' ? 'moves' : it.kind === 'wear' ? wearById(it.id).cat : S.part);
const tierOfItem = (it) => (it.kind === 'move' ? (emoteById(it.id) || {}).tier || '' : (wearById(it.id) || {}).tier || '');

function runAction(game, say) {
    const it = current();
    const a = actionFor(it);
    if (a.run === 'buy') {
        runBuy(game, say, it);
        return;
    }
    if (a.run === 'on' || a.run === 'off') {
        const r = toggleWear(it.id);
        sfx(game, 'cardHover', {
            rate: r === 'on' ? 1.15 : 0.85
        });
        if (r === 'on') {
            S.snapT = 0.45;
            S.snapCat = wearById(it.id).cat;
        }
        say(r === 'on' ? t('WEARING {name}', {
            name: nameOf(it)
        }) : t('{name} OFF', {
            name: nameOf(it)
        }));
        try {
            track('cos_equip', {
                item: it.id,
                slot: wearById(it.id).cat,
                on: r === 'on' ? 1 : 0
            });
        } catch (e) {}
        return;
    }
    if (a.run === 'slot') {
        setSlot(game, say, it, SLOTS[0]);
        return;
    }
    if (S.cat === 'look') {
        S.focus = true;
        S.row = clamp(S.row, 0, lookRows().length - 1);
        sfx(game, 'cardHover', {
            rate: 1.2
        });
    }
}

function setSlot(game, say, it, slot) {
    if (!owns(it.id)) {
        sfx(game, 'dryFire');
        say(t('BUY IT FIRST'), true);
        return;
    }
    if (equip(slot.key, it.id)) {
        sfx(game, 'cardHover', {
            rate: 1.1
        });
        say(t('{name} → {slot}', {
            name: nameOf(it),
            slot: t(slot.label)
        }));
        try {
            track('cos_equip', {
                item: it.id,
                slot: slot.key,
                on: 1
            });
        } catch (e) {}
    }
}



const DRAG_START = 8;

export const wardrobe = {

    enter(sub = '', from = '') {
        fit(null);
        stopGroove();
        const cat = sub === 'emotes' ? 'moves' : CATS.includes(sub) ? sub : S.cat || 'hat';
        if (S.cat === 'look') leaveLook();
        S.from = from;
        S.cat = '';
        S.look = null;
        S.introT = 3.2;
        S.zoom = cat === 'look' ? 1 : 0;
        openCat(null, cat);
        S.scroll = S.target;
        try {
            track('wardrobe_open', {
                from: from || '',
                cat
            });
        } catch (e) {}
    },


    leave() {
        stopGroove();
        if (S.cat === 'look') leaveLook();
        S.focus = false;
        S.press = null;
    },


    capture() {
        return S.cat === 'look' && S.focus;
    },


    hintKey() {
        return S.cat === 'moves' ? 'shopMoves' : S.cat === 'look' ? (S.focus ? 'shopLookEdit' : 'shopLook') : 'shopWear';
    },


    selected() {
        const it = current();
        return it ? it.id || '' : '';
    },


    update(game, say) {
        fit(game);
        const rdt = (game.time && game.time.realDt) || 0;
        if (S.armT > 0) {
            S.armT -= rdt;
            if (S.armT <= 0) S.arm = '';
        }
        if (S.snapT > 0) S.snapT -= rdt;
        if (S.undoT > 0) S.undoT -= rdt;
        if (S.wheelT > 0) S.wheelT -= rdt;
        S.wheelIdle += rdt;
        if (S.wheelIdle > 0.3) S.wheelAcc = 0;
        const inp = game.input && game.input.players && game.input.players[0];
        const typed = (game.input && game.input.typedFrame) || [];
        const ptr = game.input && game.input.pointer;
        const my = inp ? (inp.moveY || 0) : 0;
        const dir = my > 0.5 ? 1 : my < -0.5 ? -1 : 0;
        const ws = dir && dir !== S.prevMY ? dir : 0;
        S.prevMY = dir;
        const left = !!(inp && inp.leftPressed),
            right = !!(inp && inp.rightPressed);
        const has = (k) => typed.includes(k) || typed.includes(k.toUpperCase());


        const tab = clickIdx(game, 'weartab');
        if (tab >= 0 && CATS[tab]) {
            consumeClick(game);
            openCat(game, CATS[tab], 'tab');
        }
        const spot = clickIdx(game, 'wearspot');
        if (spot >= 0 && SPOT_CAT[spot]) {
            consumeClick(game);
            openCat(game, SPOT_CAT[spot], 'spot');
        }
        S.hotSpot = hoverIdx(game, 'wearspot');
        const lspot = clickIdx(game, 'lookspot');
        if (lspot >= 0 && LOOK_SPOT[lspot]) {
            consumeClick(game);
            openPart(game, LOOK_SPOT[lspot]);
        }
        S.hotLook = hoverIdx(game, 'lookspot');


        if (S.cat === 'look') {
            const pc = clickIdx(game, 'lookpart');
            if (pc >= 0 && PARTS[pc]) {
                consumeClick(game);
                openPart(game, PARTS[pc]);
            }
            if (has('[')) openPart(game, PARTS[(PARTS.indexOf(S.part) + PARTS.length - 1) % PARTS.length]);
            if (has(']')) openPart(game, PARTS[(PARTS.indexOf(S.part) + 1) % PARTS.length]);
            S.hotAct = hoverIdx(game, 'lookact');
            const act = clickIdx(game, 'lookact');
            if (act >= 0) {
                consumeClick(game);
                lookAct(game, act);
            }
            if (has('r')) lookAct(game, 0);
            if (has('z')) lookAct(game, 2);
            updateControls(game, ptr);
        }


        let space = !!(inp && inp.confirmPressed);
        if (S.focus) {
            const rows = lookRows();
            if (typed.includes('Backspace') || space) {
                S.focus = false;
                S.drag = null;
                sfx(game, 'cardHover', {
                    rate: 0.85
                });
            } else {
                if (ws) {
                    S.row = clamp(S.row + ws, 0, rows.length - 1);
                    sfx(game, 'cardHover', {
                        gain: 0.5
                    });
                }
                if (left !== right) nudgeRow(game, rows[S.row], right ? 1 : -1);
            }
            if (inp) inp.confirmPressed = false;
            space = false;
        } else {
            if (ws) openCat(game, CATS[clamp(CATS.indexOf(S.cat) + ws, 0, CATS.length - 1)], 'key');
            if (left !== right) stepItem(game, right ? 1 : -1);
        }



        S.hover = S.press && S.press.dragged ? -1 : hoverIdx(game, 'weartile');
        const arrow = clickIdx(game, 'wearpgl') >= 0 ? -1 : clickIdx(game, 'wearpgr') >= 0 ? 1 : 0;
        S.hotArrow = hoverIdx(game, 'wearpgl') >= 0 ? 'l' : hoverIdx(game, 'wearpgr') >= 0 ? 'r' : '';
        if (arrow) {
            consumeClick(game);
            goPage(pageNow() + arrow);
            sfx(game, 'cardHover', {
                gain: 0.5
            });
        }
        const click = arrow ? -1 : clickIdx(game, 'weartile');
        let picked = -1;
        if (click >= 0) {
            consumeClick(game);
            if (ptr && ptr.down) S.press = {
                idx: click,
                x: ptr.x,
                lx: ptr.x,
                from: S.target,
                dragged: false
            };
            else picked = click;
        } else if (!arrow && clickIdx(game, 'wearstrip') >= 0) {
            consumeClick(game);
            if (ptr && ptr.down) S.press = {
                idx: -1,
                x: ptr.x,
                lx: ptr.x,
                from: S.target,
                dragged: false
            };
        }
        if (S.press) {
            if (ptr && ptr.down) {
                S.press.lx = ptr.x;
                const dx = ptr.x - S.press.x;
                if (!S.press.dragged && Math.abs(dx) > DRAG_START) S.press.dragged = true;
                if (S.press.dragged) S.target = S.scroll = clamp(S.press.from - dx, -60, maxScroll() + 60);
            } else {
                if (S.press.dragged) {

                    const moved = S.press.from - S.scroll;
                    let p = Math.round(S.press.from / stride());
                    if (Math.abs(moved) > pageW() * 0.2) p += moved < 0 ? 1 : -1;
                    goPage(p);
                } else if (S.press.idx >= 0) picked = S.press.idx;
                S.press = null;
            }
        }
        if (picked >= 0) pickTile(game, picked);

        const wheel = ((game.input && game.input.wheelFrame) || 0) + ((game.input && game.input.wheelXFrame) || 0);
        if (wheel) {
            S.wheelIdle = 0;
            S.wheelAcc += wheel;
            if (Math.abs(S.wheelAcc) >= 50 && S.wheelT <= 0) {
                const p = pageNow() + (S.wheelAcc > 0 ? 1 : -1);
                if (p >= 0 && p < pagesOf(itemsNow().length)) {
                    goPage(p);
                    sfx(game, 'cardHover', {
                        gain: 0.4
                    });
                }
                S.wheelAcc = 0;
                S.wheelT = 0.28;
            }
        }


        const it = current();
        const key = `${S.cat}:${S.cat === 'look' ? S.part : ''}:${selNow()}`;
        if (key !== S.lastKey) {
            if (S.lastKey && S.lastKey.split(':')[0] === S.cat && S.cat !== 'look') sfx(game, 'cardHover', {
                gain: 0.6
            });
            if (S.arm && (!it || S.arm !== it.id)) S.arm = '';
            S.previewT = 0;
            if (S.cat === 'moves' && it) {
                const em = emoteById(it.id);
                if (!em || !em.music) stopGroove();
                else if (M.id !== em.id && S.lastKey) playGroove(game, em);
            }
            S.lastKey = key;
        }


        S.hotBtn = hoverIdx(game, 'wearbtn') >= 0 ? 'btn' : '';
        const hs = hoverIdx(game, 'wearslot');
        if (hs >= 0) S.hotBtn = 'slot' + hs;
        if (hoverIdx(game, 'wearmusic') >= 0) S.hotBtn = 'music';
        const btn = clickIdx(game, 'wearbtn') >= 0;
        if (btn) consumeClick(game);
        if (btn || (!S.focus && space && click < 0)) runAction(game, say);
        if (S.cat === 'moves' && it) {
            const sc = clickIdx(game, 'wearslot');
            if (sc >= 0 && SLOTS[sc]) {
                consumeClick(game);
                setSlot(game, say, it, SLOTS[sc]);
            }
            for (let i = 0; i < SLOTS.length; i++)
                if (typed.includes(String(i + 1))) setSlot(game, say, it, SLOTS[i]);
            if (clickIdx(game, 'wearmusic') >= 0) {
                consumeClick(game);
                const em = emoteById(it.id);
                if (M.id === it.id) stopGroove();
                else if (em && em.music) playGroove(game, em);
            }
        }
    },

    render(game, ctx, H) {
        fit(game);
        const rdt = (game.time && game.time.realDt) || 0;
        const now = H.t;
        S.t += rdt;
        S.previewT += rdt;
        if (S.introT > 0) S.introT -= rdt;
        M.lastRender = nowMs();
        const W = (game.view && game.view.w) || 1920;
        S.zoom = clamp(S.zoom + (S.cat === 'look' ? 1 : -1) * rdt / 0.35, 0, 1);
        S.scroll += (S.target - S.scroll) * clamp(rdt * 14, 0, 1);
        if (Math.abs(S.target - S.scroll) < 0.5) S.scroll = S.target;
        drawCpPurse(ctx, purseRight(game, W), game);
        drawStand(ctx, game, H, now);
        if (S.cat === 'look') drawLookPanel(ctx, game, H, now);
        else if (S.cat === 'moves') drawMovePanel(ctx, game, H, now);
        else drawWearPanel(ctx, game, H, now);
        drawTabs(ctx, now);
        drawStrip(ctx, game, H, now);
    },
};


export function wardrobeSub() {
    return S.cat;
}


export function _wardrobe() {
    return {
        cat: S.cat,
        part: S.part,
        sel: selNow(),
        focus: S.focus,
        row: S.row,
        arm: S.arm,
        page: pageNow(),
        pages: pagesOf(itemsNow().length),
        items: itemsNow().map((x) => x.id || ''),
        look: S.look ? encodeLook(S.look) : '',
        undo: S.undo.length,
        zoom: S.zoom,
        cut: cutLines,
    };
}


function lookAct(game, i) {
    if (S.cat !== 'look') return;
    if (i === 0) rollTo(game, 'moderate');
    else if (i === 1) rollTo(game, 'silly');
    else if (i === 2) undoLook(game);
    else if (i === 3) rollTo(game, 'reset');
}


function updateControls(game, ptr) {
    const part = S.part;
    const sw = clickIdx(game, 'lookswatch');
    if (sw >= 0 && part !== 'face') {
        consumeClick(game);
        pickSwatch(part, sw);
        sfx(game, 'cardHover', {
            gain: 0.5
        });
    }
    const nz = clickIdx(game, 'looknose');
    if (nz >= 0) {
        consumeClick(game);
        editLook((L) => {
            L.nose = nz;
        }, '');
        sfx(game, 'cardHover', {
            gain: 0.5
        });
    }
    const ck = clickIdx(game, 'lookcheek');
    if (ck >= 0) {
        consumeClick(game);
        editLook((L) => {
            if (ck === 0) L.blush = L.blush ? 0 : 1;
            else L.freckles = L.freckles ? 0 : 1;
        }, '');
        sfx(game, 'cardHover', {
            gain: 0.5
        });
    }
    const sl = clickIdx(game, 'lookslider');
    if (sl >= 0) {
        consumeClick(game);
        const rows = lookRows();
        S.drag = {
            row: rows[sl],
            part
        };
        S.row = sl;
        S.undoKey = '';
    }
    if (S.drag) {
        if (!ptr || !ptr.down || S.drag.part !== part) {
            S.drag = null;
            S.undoKey = '';
        } else {
            if (S.undoKey === 'drag') S.undoT = 0.8;
            const tr = S.tracks[part + ':' + S.drag.row];
            if (tr && tr.x1 > tr.x0) {
                const k = clamp((ptr.x - tr.x0) / (tr.x1 - tr.x0), 0, 1);
                dragTo(S.drag.row, k);
            }
        }
    }
}


function dragTo(row, k) {
    const part = S.part;
    if (part === 'face') {
        const v = Math.round(k * 15);
        if ((lookNow()[row] | 0) !== v) editLook((L) => {
            L[row] = v;
        }, 'drag');
        return;
    }
    const c = hslOf(part);
    const P = PAINT[part];
    if (row === 'hue') {
        if (Math.abs(c.h - k) > 0.004) paint(part, k, c.s < 0.08 ? 0.55 : c.s, c.l, 'drag');
    } else if (row === 'light') {
        const l = P.lo + (P.hi - P.lo) * k;
        if (Math.abs(c.l - l) > 0.004) paint(part, c.h, c.s, l, 'drag');
    }
}



function drawCpPurse(ctx, W, game) {


    const compact = L === LAYOUT.compact;
    const x = W - (compact ? 150 : 214),
        y = (compact ? 62 : 112) + (compact ? 30 : 40);
    const iy = y - (compact ? 7 : 10);
    const purse = payWallet('cp', cpBalance(), {
        x: x - 22,
        y: iy - (compact ? 18 : 22),
        w: W - 40 - (x - 22),
        h: compact ? 36 : 44,
        ix: x,
        iy,
        where: 'shop',
    });
    const k = purse.kick;
    drawCp(ctx, x, iy, (compact ? 10 : 13) * (1 + 0.18 * k));
    ctx.fillStyle = CP;

    ctx.font = font(300, floorPx(game, compact ? 20 : 28, 10));
    ctx.save();
    ctx.translate(W - (compact ? 128 : 190), y);
    if (k > 0) ctx.scale(1 + 0.1 * k, 1 + 0.1 * k);
    tracked(ctx, String(purse.n), 0, 0, 3, 'left');
    ctx.restore();

    const lx = W - (compact ? 128 : 190),
        word = t('STARS');
    ctx.fillStyle = `rgba(${MINT_RGB},0.75)`;
    tracked(ctx, word, lx, y + (compact ? 4 : 6) + TX.cp, fitLine(ctx, word, W - 40 - lx, 4, 400, TX.cp), 'left');
}




const SPOT_CAT = ['look', 'look', 'neck', 'belt', 'shoes', 'shoes', 'moves', 'moves', 'eyes', 'hat'];

const LOOK_SPOT = ['skin', 'face', 'beard', 'eyes', 'hair'];

const standCos = {
    key: '',
    cos: null
};
const lookCos = {
    code: '',
    cos: null
};

function standLoadout() {
    if (S.cat === 'look' || S.zoom > 0.5) {
        const code = encodeLook(previewLook());
        if (lookCos.code !== code) {
            lookCos.code = code;
            lookCos.cos = {
                lk: code
            };
        }
        return lookCos.cos;
    }
    const eq = equipped();
    const it = current();
    const id = it && it.kind === 'wear' ? it.id : '';
    const key = id && !wearing(id) ? id : '';
    if (standCos.cos && standCos.key === key && standCos.base === eq) return standCos.cos;
    standCos.key = key;
    standCos.base = eq;
    standCos.cos = key ? Object.assign({}, eq, {
        [wearById(key).cat]: key
    }) : eq;
    return standCos.cos;
}

function drawStand(ctx, game, H, now) {
    const {
        sx,
        sy,
        sw,
        sh
    } = L;
    const compact = L === LAYOUT.compact;

    const cx = sx + sw / 2;
    const g = ctx.createRadialGradient(cx, sy + sh * 0.3, 20, cx, sy + sh * 0.45, sh * 0.75);
    g.addColorStop(0, 'rgba(34,40,54,0.96)');
    g.addColorStop(0.55, 'rgba(17,20,27,0.96)');
    g.addColorStop(1, 'rgba(10,11,15,0.96)');
    ctx.fillStyle = g;
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = 'rgba(200,200,210,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, sh - 1);


    const z = ease(S.zoom);
    const s0 = L.standS,
        s1 = L.standS * 2.3;
    const s = s0 + (s1 - s0) * z;
    const headUp = HIP + SPINE + HEAD_D;
    const foot0 = sy + sh - L.footDY;
    const head0 = foot0 - headUp * s0;
    const head1 = sy + sh * 0.46;
    const headY = head0 + (head1 - head0) * z;
    const footY = headY + headUp * s;
    if (z < 0.98) {
        ctx.save();
        ctx.globalAlpha *= 1 - z;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(cx, foot0 + 6, sw * 0.24, compact ? 9 : 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    const cos = standLoadout();
    const it = current();
    const em = S.cat === 'moves' && it ? emoteById(it.id) : null;
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx + 1, sy + 1, sw - 2, sh - 2);
    ctx.clip();
    drawAvatar(ctx, cx, footY, s, H.colour, em ? {
        t: now,
        seed: 3,
        cos,
        emote: em,
        emoteT: previewClock(em, S.previewT, 0.8),
        emoteHold: !!em.dance,
    } : {
        t: now,
        seed: 3,
        cos
    });
    const J = lastJoints();
    ctx.restore();
    const X = (v) => cx + v * s,
        Y = (v) => footY + v * s;



    const pulse = 0.5 + 0.5 * Math.sin(now * 3.2);
    if (z < 0.5) {
        const R = HEAD_R;
        const f = (resolveWear(cos) || {}).face;
        const eyeY = f ? f.eyeY : -0.10,
            eyeR = f ? f.eyeR : 0.26,
            gap = f ? f.eyeGap : 0.40;
        const rects = [
            [J.headX - R, J.headY - R, 2 * R, 2 * R],
            [Math.min(J.neckX, J.hipX) - 26, J.neckY, Math.abs(J.neckX - J.hipX) + 52, J.hipY - J.neckY],
            [J.shX - 0.78 * R, J.neckY - 4, 1.56 * R, (J.shY - J.neckY) + 0.5 * R],
            [J.hipX - 0.8 * R, J.hipY - 0.5 * R, 1.6 * R, 0.85 * R],
            [J.lfX - 0.75 * R, J.lfY - 0.8 * R, 1.5 * R, 1.05 * R],
            [J.rfX - 0.75 * R, J.rfY - 0.8 * R, 1.5 * R, 1.05 * R],
            [J.lhX - 0.42 * R, J.lhY - 0.42 * R, 0.84 * R, 0.84 * R],
            [J.rhX - 0.42 * R, J.rhY - 0.42 * R, 0.84 * R, 0.84 * R],
            [J.headX - (gap + eyeR * 1.35) * R, J.headY + (eyeY - eyeR * 1.4) * R, 2 * (gap + eyeR * 1.35) * R, eyeR * 2.8 * R],
            [J.headX - 1.08 * R, J.headY - 2.05 * R, 2.16 * R, (2.05 - 0.62) * R],
        ];
        for (let i = 0; i < rects.length; i++) {
            const [lx, ly, lw, lh] = rects[i];
            const rx = X(lx),
                ry = Y(ly),
                rw = lw * s,
                rh = lh * s;
            const cat = SPOT_CAT[i];
            const hot = S.hotSpot === i || (S.hotSpot >= 0 && SPOT_CAT[S.hotSpot] === cat && cat !== 'look');
            const on = S.cat === cat && cat !== 'look';
            const snap = S.snapCat === cat && S.snapT > 0 ? S.snapT / 0.5 : 0;
            const intro = S.introT > 0 && WEAR_CATS.includes(cat) ? clamp(S.introT / 0.6, 0, 1) : 0;
            if (hot || on || snap || intro) {
                ctx.save();
                ctx.lineWidth = hot || on ? 3 : 2;
                ctx.setLineDash(hot ? [] : [8, 7]);
                const a = hot ? 1 : on ? 0.55 + 0.25 * pulse : Math.max(snap, 0.35 * intro * (0.6 + 0.4 * pulse));
                ctx.strokeStyle = `rgba(${MINT_RGB},${a.toFixed(3)})`;
                if (hot || snap) {
                    ctx.shadowColor = MINT;
                    ctx.shadowBlur = 12 + 22 * snap;
                }
                roundRect(ctx, rx - 8 * snap, ry - 8 * snap, rw + 16 * snap, rh + 16 * snap, compact ? 9 : 14);
                ctx.stroke();
                ctx.restore();
            }
            addHit('wearspot', i, rx, ry, rw, rh);
        }
        if (S.hotSpot >= 0) drawChip(ctx, SPOT_CAT[S.hotSpot], rects[S.hotSpot], X, Y, s);
    } else {

        const R = HEAD_R;
        const f = (resolveWear(cos) || {}).face;
        const eyeY = f ? f.eyeY : -0.10,
            eyeR = f ? f.eyeR : 0.26,
            gap = f ? f.eyeGap : 0.40,
            mouthY = f ? f.eyeY + f.mouthY : 0.40;
        const browTop = eyeY - eyeR * (f ? f.browY + 0.6 : 2);
        const rects = [
            [J.headX - 1.1 * R, J.headY - 1.1 * R, 2.2 * R, 2.2 * R],
            [J.headX - 0.62 * R, J.headY + (eyeY + eyeR * 1.2) * R, 1.24 * R, (mouthY - eyeY - eyeR * 1.2 + 0.2) * R],
            [J.headX - 0.85 * R, J.headY + (mouthY + 0.2) * R, 1.7 * R, (1.25 - mouthY - 0.2) * R],
            [J.headX - (gap + eyeR * 1.3) * R, J.headY + (eyeY - eyeR * 1.3) * R, 2 * (gap + eyeR * 1.3) * R, eyeR * 2.6 * R],
            [J.headX - 1.15 * R, J.headY - 1.45 * R, 2.3 * R, Math.max(0.2, (browTop + 1.45)) * R],
        ];
        for (let i = 0; i < rects.length; i++) {
            const [lx, ly, lw, lh] = rects[i];
            if (!(lh > 0) || !(lw > 0)) continue;
            const rx = X(lx),
                ry = Y(ly),
                rw = lw * s,
                rh = lh * s;
            const part = LOOK_SPOT[i];
            const hot = S.hotLook === i;
            const on = S.part === part && part !== 'skin';
            if (z > 0.95 && (hot || on)) {
                ctx.save();
                ctx.lineWidth = hot ? 3 : 2;
                ctx.setLineDash(hot ? [] : [8, 7]);
                ctx.strokeStyle = `rgba(${MINT_RGB},${(hot ? 1 : 0.45 + 0.2 * pulse).toFixed(3)})`;
                if (hot) {
                    ctx.shadowColor = MINT;
                    ctx.shadowBlur = 12;
                }
                roundRect(ctx, rx, ry, rw, rh, compact ? 10 : 18);
                ctx.stroke();
                ctx.restore();
            }
            if (z > 0.95) addHit('lookspot', i, rx, ry, rw, rh);
        }
        if (z > 0.95) drawLookActs(ctx, now);
    }


    ctx.fillStyle = 'rgba(200,200,210,0.6)';
    const tried = S.cat !== 'look' && S.cat !== 'moves' && it && it.kind === 'wear' && !wearing(it.id);
    const cap = S.cat === 'look' ? `${t('LOOK')} · ${t('FREE')}` : tried ? t('TRYING IT ON') : t('YOUR LOOK');
    const capTr = fitLine(ctx, cap, sw * 0.45, 4, 400, TX.line);
    const capW = tracked(ctx, cap, sx + 22, sy + 30, capTr, 'left') || measureLine(ctx, cap, capTr);
    const room = Math.max(120, sw - 66 - capW);


    const lh = TX.line + 5;
    let rows = 1;
    if (H.msg) {
        ctx.save();
        ctx.globalAlpha *= H.msgA == null ? 1 : H.msgA;
        ctx.fillStyle = H.msgBad ? 'rgba(236,104,92,0.95)' : '#ffe9a8';
        rows = drawLines(ctx, H.msg, sx + sw - 22, sy + 30, room, 3, 400, TX.line, lh, 'right');
        ctx.restore();
    } else if (S.cat !== 'look') {
        ctx.fillStyle = 'rgba(200,200,210,0.45)';
        const how = isTouch() ? t('TAP A PART OF YOUR BLOB') : t('CLICK A PART OF YOUR BLOB');
        rows = drawLines(ctx, how, sx + sw - 22, sy + 30, room, 3, 400, TX.line, lh, 'right');
    }
    capBot = sy + 30 + (rows - 1) * lh + 8;
}


let capBot = 0;


function drawChip(ctx, cat, rect, X, Y, s) {
    let text = t(CAT_NAME[cat]);
    if (WEAR_CATS.includes(cat)) {
        const tier = pieceTier(equipped()[cat]);
        text += ' · ' + (tier ? buffText(cat, tier) : t('UP TO {buff}', {
            buff: buffText(cat, 4)
        }));
    } else if (cat === 'look') text += ' · ' + t('FREE');
    const [lx, ly, lw, lh] = rect;
    const rx = X(lx),
        ry = Y(ly),
        rw = lw * s,
        rh = lh * s;
    ctx.font = font(500, TX.chip);
    const tw = measureLine(ctx, text, 2) + 22,
        th = TX.chip + 14;
    const left = L.sx + 10,
        right = L.sx + L.sw - 10;
    let x = rx + rw + 12;
    if (x + tw > right) x = rx - 12 - tw;
    x = clamp(x, left, right - tw);
    const y = clamp(ry + rh / 2 - th / 2, Math.max(L.sy + 46, capBot), L.sy + L.sh - th - 8);
    ctx.save();
    ctx.fillStyle = 'rgba(10,22,20,0.92)';
    roundRect(ctx, x, y, tw, th, th / 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(${MINT_RGB},0.85)`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = MINT;
    tracked(ctx, text, x + tw / 2, y + th / 2 + TX.chip * 0.36, 2);
    ctx.restore();
}

const ACT_NAME = [N_('RANDOM'), N_('SILLY'), N_('UNDO'), N_('RESET')];
const ACT_KEY = ['R', '', 'Z', ''];


function drawLookActs(ctx, now) {
    const compact = L === LAYOUT.compact;
    const n = ACT_NAME.length;
    const gap = compact ? 8 : 12;


    const across = (k) => (L.sw - 40 - gap * (k - 1)) / k;
    const cols = compact || !ACT_NAME.every((a) => fitsLine(ctx, t(a), across(n) - 14, 3, 500, TX.act).fits) ? 2 : n;
    const rows = Math.ceil(n / cols);
    const bw = across(cols),
        bh = L.actH;
    const y0 = L.sy + L.sh - bh - (compact ? 10 : 16) - (rows - 1) * (bh + gap);
    const keys = !isTouch();
    for (let i = 0; i < n; i++) {
        const x = L.sx + 20 + (i % cols) * (bw + gap),
            y = y0 + Math.floor(i / cols) * (bh + gap);
        const hot = S.hotAct === i;
        const dim = i === 2 && !S.undo.length;
        ctx.fillStyle = dim ? 'rgba(14,16,22,0.8)' : 'rgba(16,20,26,0.92)';
        roundRect(ctx, x, y, bw, bh, 8);
        ctx.fill();
        ctx.strokeStyle = dim ? 'rgba(200,200,210,0.2)' : `rgba(${MINT_RGB},${i === 1 ? 0.75 : 0.45})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = dim ? 'rgba(200,200,210,0.4)' : i === 1 ? MINT : '#e8e8f0';

        let label = t(ACT_NAME[i]) + (keys && ACT_KEY[i] ? `  ${ACT_KEY[i]}` : '');
        let {
            tr,
            fits
        } = fitsLine(ctx, label, bw - 14, 3, 500, TX.act);
        if (!fits && keys && ACT_KEY[i]) {
            label = t(ACT_NAME[i]);
            tr = fitLine(ctx, label, bw - 14, 3, 500, TX.act);
        }
        tracked(ctx, label, x + bw / 2, y + bh / 2 + TX.act * 0.36, tr);
        addHit('lookact', i, x, y, bw, bh);
    }
}



function panelFrame(ctx, colour) {
    const {
        px: x,
        py: y,
        pw,
        ph
    } = L;
    ctx.fillStyle = 'rgba(13,13,19,0.92)';
    ctx.fillRect(x, y, pw, ph);
    ctx.strokeStyle = 'rgba(200,200,210,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, pw - 1, ph - 1);
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, pw, 3);
}


function cpWidth(ctx, n, size) {
    ctx.font = font(400, size);
    return ctx.measureText(String(n)).width + size * 0.9 + 4;
}


function cpPrice(ctx, n, x, y, size, align = 'center', dim = false) {
    const txt = String(n);
    const w = cpWidth(ctx, n, size);
    const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    drawCp(ctx, x0 + size * 0.4, y - size * 0.35, size * 0.42, dim ? 0.6 : 1);
    ctx.fillStyle = dim ? 'rgba(226,120,110,0.95)' : CP;
    ctx.textAlign = 'left';
    ctx.fillText(txt, x0 + size * 0.9 + 4, y);
    return w;
}


function drawButton(ctx, a, x, y, bw, bh, now) {
    const hot = S.hotBtn === 'btn';
    const price = a.run === 'buy';
    const pulse = a.armed ? 0.5 + 0.5 * Math.sin(now * 9) : 0;
    const col = price ? MINT_RGB : '232,232,240';
    ctx.fillStyle = a.can ? `rgba(${col},${(hot ? 0.24 : 0.13) + 0.12 * pulse})` : 'rgba(200,200,210,0.05)';
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeStyle = a.can ? `rgba(${col},${hot || a.armed ? 1 : 0.8})` : 'rgba(200,200,210,0.25)';
    ctx.lineWidth = a.armed ? 2 : 1;
    ctx.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1);
    addHit('wearbtn', 0, x, y, bw, bh);
    ctx.fillStyle = a.can ? '#f1ecff' : 'rgba(200,200,210,0.6)';
    const bs = TX.btn;
    if (price) {
        const tr = fitLine(ctx, a.label, bw * 0.52, 6, 400, bs, 1);
        tracked(ctx, a.label, x + bw * 0.34, y + bh / 2 + bs * 0.36, tr);
        cpPrice(ctx, a.price, x + bw * 0.75, y + bh / 2 + bs * 0.36, bs, 'center', !a.can);
    } else {
        const tr = fitLine(ctx, a.label, bw - 20, 6, 400, bs, 1);
        tracked(ctx, a.label, x + bw / 2, y + bh / 2 + bs * 0.36, tr);
    }
}

function drawBars(ctx, before, after, wb, wa, x, y, w) {
    ctx.font = font(400, TX.val);
    let valW = 0;
    for (const B of BARS) {
        const changed = Math.abs(B.n(after, wa) - B.n(before, wb)) > 1e-6;
        const txt = changed ? `${B.txt(before, wb)} → ${B.txt(after, wa)}` : B.txt(after, wa);
        valW = Math.max(valW, ctx.measureText(txt).width + Array.from(txt).length);
    }
    ctx.font = font(400, TX.bar);
    let labX = L === LAYOUT.compact ? 96 : 140;
    for (const B of BARS) labX = Math.max(labX, Math.ceil(measureLine(ctx, t(B.label), 1)) + 13);
    const barW = Math.max(50, w - labX - valW - 14);
    for (let i = 0; i < BARS.length; i++) {
        const B = BARS[i];
        const yy = y + i * L.barGap;
        const v0 = B.v(before, wb),
            v1 = B.v(after, wa);
        const d = B.n(after, wa) - B.n(before, wb);
        const changed = Math.abs(d) > 1e-6;
        ctx.fillStyle = changed ? '#e8e8f0' : 'rgba(200,200,210,0.62)';
        const bTr = fitLine(ctx, t(B.label), labX - 12, 3, 400, TX.bar);
        tracked(ctx, t(B.label), x, yy, bTr, 'left');
        const bx0 = x + labX;
        ctx.fillStyle = 'rgba(40,44,56,0.9)';
        ctx.fillRect(bx0, yy - 10, barW, 9);
        ctx.fillStyle = 'rgba(207,214,228,0.9)';
        ctx.fillRect(bx0, yy - 10, barW * Math.min(v0, v1), 9);
        if (changed) {
            ctx.fillStyle = d > 0 ? '#56e39a' : '#ff6b6b';
            ctx.fillRect(bx0 + barW * Math.min(v0, v1), yy - 10, barW * Math.abs(v1 - v0), 9);
        }
        ctx.fillStyle = changed ? (d > 0 ? '#56e39a' : '#ff7b6b') : 'rgba(200,200,210,0.7)';
        ctx.font = font(400, TX.val);
        const txt = changed ? `${B.txt(before, wb)} → ${B.txt(after, wa)}` : B.txt(after, wa);
        tracked(ctx, txt, x + w, yy, 1, 'right');
    }
}


function outfitLine(tiers, tight = false) {
    const w = wearTotals(tiers);
    const out = [];
    if (w.hp) out.push(t('+{n} HP', {
        n: w.hp
    }));
    if (w.jump) out.push(t('+{n}% JUMP', {
        n: w.jump
    }));
    if (w.spread) out.push(t('−{n}% SPREAD', {
        n: w.spread
    }));
    return out.length ? out.join(tight ? ' · ' : '  ·  ') : t('NOTHING ON');
}


function numberOnly(text) {
    return String(text).replace(/[\p{L}\p{M}]+\.?/gu, '').replace(/\s+/g, ' ').trim();
}

function drawWearPanel(ctx, game, H, now) {
    const it = current();
    if (!it) return;
    const w = wearById(it.id);
    const tier = tierOf(w);
    const col = TIER_OF(w.tier);
    panelFrame(ctx, col);
    const {
        px: x,
        py: y,
        pw
    } = L;
    const lx = x + 26,
        colW = pw / 2 - 44;

    ctx.fillStyle = '#e8e8f0';
    const nm = nameOf(it);
    const nTr = fitLine(ctx, nm, colW, 7, 200, L.nameSize, 2);
    tracked(ctx, nm, lx, y + L.nameY, nTr, 'left');
    ctx.fillStyle = col;


    const set = t(w.tier === 'GOLD' ? 'GOLD SET' : w.tier),
        part = t(CAT_NAME[w.cat]);
    let kind = '',
        kf = null;
    for (kind of [`${t('TIER {n}', { n: tier })} · ${set} · ${part}`, `${set} · ${part}`, part]) {
        kf = fitsLine(ctx, kind, colW, 4, 400, TX.line);
        if (kf.fits) break;
    }
    tracked(ctx, kind, lx, y + L.kindY, kf.tr, 'left');
    ctx.fillStyle = 'rgba(200,200,210,0.82)';
    ctx.font = font(300, TX.line);
    wrapLines(ctx, upper(t(w.blurb)), lx, y + L.blurbY, colW, TX.line + 6, 2);

    ctx.fillStyle = MINT;
    const bt = buffText(w.cat, tier);
    const bTr = fitLine(ctx, bt, colW, 4, 300, TX.buff);
    tracked(ctx, bt, lx, y + L.buffY, bTr, 'left');

    const a = actionFor(it);
    const bh = L.btnH,
        bw = Math.min(L.btnW, colW);
    drawButton(ctx, a, lx, y + L.btnY - bh / 2, bw, bh, now);
    const owned = owns(it.id);
    let note = a.note || '';
    if (!note && owned) note = wearing(it.id) ? t('WEARING {name}', {
        name: nm
    }) : '';
    if (note) {
        ctx.fillStyle = a.note ? 'rgba(236,150,130,0.9)' : 'rgba(200,200,210,0.6)';
        drawLines(ctx, upper(note), lx, y + L.noteY, colW, 2, 400, TX.small, TX.small + 4);
    }


    const rx = x + pw / 2 + 14,
        rw = pw / 2 - 40;
    const gun = gunById(equippedGunId());
    ctx.fillStyle = 'rgba(200,200,210,0.6)';
    const head = t('ON YOUR {gun}', {
        gun: t(gun ? gun.name : 'PISTOL')
    });
    const hTr = fitLine(ctx, upper(head), rw, 4, 400, TX.line);
    tracked(ctx, upper(head), rx, y + L.rHeadY, hTr, 'left');
    const tNow = equippedTiers();
    const tAfter = withTier(tNow, w.cat, tier);
    const sb = statsWith(tNow),
        sa = statsWith(tAfter);
    drawBars(ctx, sb, sa, wearTotals(tNow), wearTotals(tAfter), rx, y + L.barY, rw);

    ctx.fillStyle = 'rgba(200,200,210,0.6)';
    const oTr = fitLine(ctx, t('YOUR OUTFIT'), rw, 4, 400, TX.small);
    tracked(ctx, t('YOUR OUTFIT'), rx, y + L.outY, oTr, 'left');
    ctx.fillStyle = MINT;
    let ol = outfitLine(tNow);
    let olFit = fitsLine(ctx, ol, rw, 2, 400, TX.line, 0.5);
    if (!olFit.fits) {
        ol = outfitLine(tNow, true);
        olFit = fitsLine(ctx, ol, rw, 2, 400, TX.line, 0.5);
    }
    tracked(ctx, ol, rx, y + L.outY + TX.line + 8, olFit.tr, 'left');

    let warn = '';
    if (menuLevel() < WEAR_CV) warn = t('BUFFS SWITCH ON WITH THE NEXT SERVER UPDATE');
    else if (w.cat === 'eyes' && !(sb.spread * sb.spreadMul > 1e-6)) warn = t('YOUR {gun} HAS NO SPREAD · GLASSES HELP ONCE A CARD ADDS SOME', {
        gun: t(gun ? gun.name : 'PISTOL')
    });
    if (warn) {


        ctx.fillStyle = 'rgba(255,214,140,0.85)';
        ctx.font = font(400, TX.small);
        const most = w.set === 'gold' ? 2 : 3;
        let wt = upper(warn);
        if (!wrapFits(ctx, wt, rw, most) && wt.includes(' · ')) wt = wt.split(' · ')[0];


        const ny = readingK() > 1 ? Math.max(L.notesY, L.outY + TX.line + 8 + TX.small + 12) : L.notesY;
        wrapLines(ctx, wt, rx, y + ny, rw, TX.small + 5, most);
    }
    if (w.set === 'gold') drawGoldSet(ctx, it.id, rx, y + L.goldY, rw);
}

function drawGoldSet(ctx, id, x, y, w) {
    const eq = equipped();
    let worn = 0;
    for (const g of GOLD_SET)
        if (eq[wearById(g).cat] === g) worn++;
    const full = worn === GOLD_SET.length;
    ctx.fillStyle = full ? GOLD : 'rgba(255,210,74,0.75)';
    const line = full ? t('FULL GOLD SET · AURA ON') : t('GOLD SET  {have} / {total}', {
        have: worn,
        total: GOLD_SET.length
    });
    const tr = fitLine(ctx, line, w * 0.55, 3, 400, TX.small);
    tracked(ctx, line, x, y, tr, 'left');
    const r = L === LAYOUT.compact ? 5 : 7;
    for (let i = 0; i < GOLD_SET.length; i++) {
        const g = GOLD_SET[i];
        const px = x + w - (GOLD_SET.length - 1 - i) * r * 3.4 - r;
        const on = eq[wearById(g).cat] === g;
        ctx.fillStyle = on ? GOLD : owns(g) ? 'rgba(255,210,74,0.45)' : 'rgba(255,210,74,0.14)';
        ctx.beginPath();
        ctx.moveTo(px, y - r - 4);
        ctx.lineTo(px + r, y - 4);
        ctx.lineTo(px, y + r - 4);
        ctx.lineTo(px - r, y - 4);
        ctx.closePath();
        ctx.fill();
        if (g === id) {
            ctx.strokeStyle = '#e8e8f0';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px - r, y + r + 2);
            ctx.lineTo(px + r, y + r + 2);
            ctx.stroke();
        }
    }
    if (!full && L !== LAYOUT.compact) {
        ctx.fillStyle = 'rgba(255,210,74,0.45)';
        const s = t('WEAR ALL SIX FOR THE AURA');
        const sTr = fitLine(ctx, s, w, 2, 300, TX.small);
        tracked(ctx, s, x, y + TX.small + 10, sTr, 'left');
    }
}


function emoteHowTo() {
    const key = isTouch() ? t('THE EMOTE BUTTON') : 'E';
    return uiCompact() ?
        t('ON {key}   ·   VERSUS TILE   ·   ON VICTORY', {
            key
        }) :
        t('IN-GAME ON  {key}   ·   JOIN ON THE VERSUS TILE   ·   WIN ON VICTORY', {
            key
        });
}

function drawMovePanel(ctx, game, H, now) {
    const it = current();
    if (!it) return;
    const e = emoteById(it.id);
    const col = TIER_COLOUR[e.tier] || '#c8c8cd';
    panelFrame(ctx, col);
    const {
        px: x,
        py: y,
        pw
    } = L;
    const compact = L === LAYOUT.compact;
    const lx = x + 26,
        colW = pw / 2 - 44;
    ctx.fillStyle = '#e8e8f0';
    const nm = nameOf(it);
    const nTr = fitLine(ctx, nm, colW, 7, 200, L.nameSize, 2);
    tracked(ctx, nm, lx, y + L.nameY, nTr, 'left');
    ctx.fillStyle = col;
    const kind = `${t(e.tier)} · ${t(e.dance ? 'DANCE' : 'EMOTE')}`;
    const kTr = fitLine(ctx, kind, colW, 4, 400, TX.line);
    tracked(ctx, kind, lx, y + L.kindY, kTr, 'left');
    ctx.fillStyle = 'rgba(200,200,210,0.82)';
    ctx.font = font(300, TX.line);
    wrapLines(ctx, upper(t(e.blurb)), lx, y + L.blurbY, colW, TX.line + 6, 2);

    if (e.music) {
        const on = M.id === e.id;
        const hot = S.hotBtn === 'music';
        ctx.fillStyle = on ? '#ffe9a8' : hot ? '#e8e8f0' : 'rgba(200,200,210,0.73)';
        const music = on ? t('♪  PLAYING') : isTouch() ? t('♪  TAP TO PLAY THE MUSIC') : t('♪  CLICK TO PLAY THE MUSIC');
        const mTr = fitLine(ctx, music, colW, 3, 400, TX.line);
        const my = y + L.buffY - (compact ? 6 : 10);
        const mw = tracked(ctx, music, lx, my, mTr, 'left') || measureLine(ctx, music, mTr);
        addHit('wearmusic', 0, lx - 6, my - TX.line - 6, mw + 12, TX.line + 14);
    }

    const a = actionFor(it);
    const bh = L.btnH;
    if (a.run === 'buy') {
        const bw = Math.min(L.btnW, colW);
        drawButton(ctx, a, lx, y + L.btnY - bh / 2, bw, bh, now);
        if (a.note) {
            ctx.fillStyle = 'rgba(236,150,130,0.9)';
            drawLines(ctx, upper(a.note), lx, y + L.noteY, colW, 2, 400, TX.small, TX.small + 4);
        }
    } else {
        const held = slotsHolding(e.id);
        const gap = compact ? 8 : 12;
        const bw = (colW - gap * 2) / 3;
        for (let i = 0; i < SLOTS.length; i++) {
            const s = SLOTS[i];
            const on = held.includes(s);
            const hot = S.hotBtn === 'slot' + i;
            const bx = lx + i * (bw + gap),
                by = y + L.btnY - bh / 2;
            ctx.fillStyle = on ? `rgba(232,232,240,${hot ? 0.2 : 0.14})` : `rgba(200,200,210,${hot ? 0.1 : 0.04})`;
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeStyle = on ? 'rgba(232,232,240,0.8)' : `rgba(200,200,210,${hot ? 0.55 : 0.25})`;
            ctx.lineWidth = 1;
            ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
            ctx.fillStyle = on || hot ? '#e8e8f0' : 'rgba(200,200,210,0.6)';



            const nm = t(s.label),
                tick = on ? ' ✓' : '';
            const tries = isTouch() ? [nm + tick, nm] : [`${i + 1}  ${nm}${tick}`, nm + tick, nm];
            let label = tries[tries.length - 1];
            for (const tx of tries)
                if (fitsLine(ctx, tx, bw - 12, 3, on ? 400 : 300, TX.btn, 0.5).fits) {
                    label = tx;
                    break;
                }
            const lb = twoLines(ctx, label, bw - 12, 3, on ? 400 : 300, TX.btn);
            const lh = TX.btn + 2,
                ly = by + bh / 2 + TX.btn * 0.36 - (lb.lines.length - 1) * lh / 2;
            for (let k = 0; k < lb.lines.length; k++) tracked(ctx, lb.lines[k], bx + bw / 2, ly + k * lh, lb.tr);
            addHit('wearslot', i, bx, by, bw, bh);
        }
        ctx.fillStyle = 'rgba(200,200,210,0.6)';
        drawLines(ctx, emoteHowTo(), lx, y + L.noteY, colW, 2, 300, TX.small, TX.small + 4);
    }


    const rx = x + pw / 2 + 14,
        rw = pw / 2 - 40;
    const eq = equipped();
    for (let i = 0; i < SLOTS.length; i++) {
        const s = SLOTS[i];
        const yy = y + L.barY + i * L.barGap * (compact ? 1.25 : 1.3);
        ctx.fillStyle = 'rgba(200,200,210,0.6)';
        const lab = t(s.label);
        const lTr = fitLine(ctx, lab, rw * 0.38, 3, 400, TX.bar);
        tracked(ctx, lab, rx, yy, lTr, 'left');
        const m = emoteById(eq[s.key]);
        ctx.fillStyle = m && m.id === e.id ? MINT : '#e8e8f0';
        const mn = m ? t(m.name) : '—';
        const vTr = fitLine(ctx, mn, rw * 0.6, 3, 400, TX.line, 0.5);
        tracked(ctx, mn, rx + rw, yy, vTr, 'right');
    }
}


function drawSlider(ctx, key, idx, x, y, w, k, opts = {}) {
    const compact = L === LAYOUT.compact;
    const h = compact ? 6 : 8;
    if (opts.fill) {
        ctx.save();
        roundRect(ctx, x, y - h / 2, w, h, h / 2);
        ctx.clip();
        ctx.fillStyle = opts.fill;
        ctx.fillRect(x, y - h / 2, w, h);
        ctx.restore();
    } else {
        ctx.fillStyle = 'rgba(40,44,56,0.95)';
        roundRect(ctx, x, y - h / 2, w, h, h / 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${MINT_RGB},0.55)`;
        roundRect(ctx, x, y - h / 2, Math.max(h, w * k), h, h / 2);
        ctx.fill();
    }
    if (opts.mid) {
        ctx.fillStyle = 'rgba(232,232,240,0.55)';
        ctx.fillRect(x + w * (7 / 15) - 1, y - h, 2, h * 2);
    }
    const r = compact ? 7 : 10;
    ctx.beginPath();
    ctx.arc(x + w * k, y, r, 0, Math.PI * 2);
    ctx.fillStyle = opts.knob || '#e8e8f0';
    ctx.fill();
    ctx.strokeStyle = opts.hot ? MINT : 'rgba(10,12,16,0.9)';
    ctx.lineWidth = opts.hot ? 3 : 2;
    ctx.stroke();
    S.tracks[key] = {
        x0: x,
        x1: x + w
    };
    addHit('lookslider', idx, x - r, y - r - 4, w + 2 * r, 2 * r + 8);
}

const rainbow = new Map();

function trackFill(ctx, x, w, stops) {
    const key = `${x}|${w}|${stops.join(',')}`;
    let g = rainbow.get(key);
    if (!g) {
        g = ctx.createLinearGradient(x, 0, x + w, 0);
        stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
        rainbow.set(key, g);
        if (rainbow.size > 32) rainbow.delete(rainbow.keys().next().value);
    }
    return g;
}

function drawLookPanel(ctx, game, H, now) {
    panelFrame(ctx, MINT);
    const {
        px: x,
        py: y,
        pw,
        ph
    } = L;
    const compact = L === LAYOUT.compact;

    const ty = y + (compact ? 30 : 42);
    const names = PARTS.map((p) => t(PART_NAME[p]));
    let tr = 6,
        gap = compact ? 26 : 44,
        size = TX.part;
    const room = pw - 80;
    const rowW = () => {
        ctx.font = font(300, size);
        let w = 0;
        for (const nm of names) w += measureLine(ctx, nm, tr);
        return w + gap * (names.length - 1);
    };
    while (rowW() > room && (tr > 2 || gap > 14)) {
        if (tr > 2) tr -= 1;
        if (gap > 14) gap -= 4;
    }
    while (rowW() > room && size > TX.min) size -= 1;
    let tx = x + pw / 2 - rowW() / 2;
    for (let i = 0; i < PARTS.length; i++) {
        const on = S.part === PARTS[i];
        ctx.font = font(300, size);
        const w = measureLine(ctx, names[i], tr);
        ctx.fillStyle = on ? '#e8e8f0' : 'rgba(200,200,210,0.62)';
        tracked(ctx, names[i], tx, ty, tr, 'left');
        if (on) {
            ctx.strokeStyle = `rgba(${MINT_RGB},${0.6 + 0.25 * Math.sin(now * 3)})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(tx, ty + 9);
            ctx.lineTo(tx + w, ty + 9);
            ctx.stroke();
        }
        addHit('lookpart', i, tx - gap / 2 + 2, ty - size - 10, w + gap - 4, size + 24);
        tx += w + gap;
    }
    if (!isTouch()) {
        ctx.fillStyle = 'rgba(200,200,210,0.5)';
        ctx.font = font(400, TX.small);
        tracked(ctx, '[', x + 26, ty, 0, 'left');
        tracked(ctx, ']', x + pw - 26, ty, 0, 'right');
    }
    const top = ty + (compact ? 14 : 22);
    if (S.part === 'face') drawFaceControls(ctx, x, top, pw, y + ph - top, now);
    else drawColourControls(ctx, x, top, pw, y + ph - top, now);
}






function labelColumn(ctx, labels, base, cap) {
    ctx.font = font(400, TX.small);
    let need = 0;
    for (const s of labels) {
        const whole = measureLine(ctx, s, 0.5);
        const two = splitName(ctx, s, 0);
        const half = two ? Math.max(measureLine(ctx, two[0], 0.5), measureLine(ctx, two[1], 0.5)) : whole;
        need = Math.max(need, Math.min(whole, half));
    }
    return clamp(Math.ceil(need) + 14, base, cap);
}


function rowLabel(ctx, text, x, y, w, focused, rowH = 99) {
    if (focused) {
        ctx.fillStyle = MINT;
        ctx.beginPath();
        ctx.moveTo(x - 14, y - TX.bar * 0.75);
        ctx.lineTo(x - 7, y - TX.bar * 0.38);
        ctx.lineTo(x - 14, y);
        ctx.closePath();
        ctx.fill();
    }
    ctx.fillStyle = focused ? '#e8e8f0' : 'rgba(200,200,210,0.72)';


    ctx.font = font(400, TX.small);
    const two = measureLine(ctx, text, 0.5) > w ? splitName(ctx, text, w) : null;
    if (!two) {
        const tr = fitLine(ctx, text, w, 2, 400, TX.bar, 0.5);
        tracked(ctx, text, x, y, tr, 'left');
        return;
    }
    let size = TX.small;
    for (const s of two) {
        ctx.font = font(400, size);
        size = fitFont(ctx, s, w, 0.5, 400, size, Math.min(size, TX.min));
    }



    let lh = size * 1.05;
    while (size > TX.min && lh + size * 0.72 > rowH - 2) {
        size -= 1;
        lh = size * 1.05;
    }
    if (lh + size * 0.72 > rowH - 2) lh = Math.max(size * 0.85, rowH - 2 - size * 0.72);
    ctx.font = font(400, size);
    const cy = y - TX.bar * 0.35;
    tracked(ctx, two[0], x, cy - lh / 2 + size * 0.35, 0.5, 'left');
    tracked(ctx, two[1], x, cy + lh / 2 + size * 0.35, 0.5, 'left');
}

function drawColourControls(ctx, x0, top, pw, h, now) {
    const part = S.part;
    const P = PAINT[part];
    const L0 = lookNow();
    const compact = L === LAYOUT.compact;
    const lx = x0 + 34;
    const labW = labelColumn(ctx, [t('COLOUR'), t('HUE'), t('LIGHT')], compact ? 92 : 140, compact ? 150 : 200);
    const fx = part === 'skin' ? L0.skinFx : part === 'eyes' ? L0.irisFx === 2 : 0;
    const covered = !!fx;
    const rowH = compact ? 34 : 54;
    ctx.save();
    if (covered) ctx.globalAlpha *= 0.45;

    const sy = top + rowH * 0.55;
    rowLabel(ctx, t('COLOUR'), lx, sy + TX.bar * 0.35, labW - 12, S.focus && S.row === 0, rowH);
    const list = swatchesOf(part);
    const cur = swatchNow(part);
    const sx0 = lx + labW;
    for (let i = 0; i < list.length; i++) {
        const cx = sx0 + L.swR + i * L.swGap,
            cy = sy;
        const c = list[i];
        ctx.beginPath();
        ctx.arc(cx, cy, L.swR, 0, Math.PI * 2);
        if (c) {
            ctx.fillStyle = c;
            ctx.fill();
        } else if (part === 'skin') {
            ctx.fillStyle = PALETTE[0];
            ctx.fill();
        } else {
            ctx.fillStyle = '#f6f6fa';
            ctx.fill();
        }
        if (!c) {

            if (part === 'eyes') {
                ctx.fillStyle = INK;
                ctx.beginPath();
                ctx.arc(cx, cy, L.swR * 0.45, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = 'rgba(255,255,255,0.85)';
                ctx.font = font(700, Math.round(L.swR * 0.9));
                tracked(ctx, '★', cx, cy + L.swR * 0.32, 0);
            }
        }
        ctx.lineWidth = i === cur ? 3 : 1;
        ctx.strokeStyle = i === cur ? '#e8e8f0' : 'rgba(0,0,0,0.5)';
        ctx.beginPath();
        ctx.arc(cx, cy, L.swR + (i === cur ? 3 : 0), 0, Math.PI * 2);
        ctx.stroke();
        addHit('lookswatch', i, cx - L.swGap / 2, cy - L.swR - 6, L.swGap, 2 * L.swR + 12);
    }

    if (cur === 0 && P.on) {
        ctx.fillStyle = 'rgba(200,200,210,0.6)';
        const s = part === 'skin' ? t('YOUR COLOUR') : t('PLAIN');
        const end = sx0 + list.length * L.swGap + 6;
        const tr2 = fitLine(ctx, s, x0 + pw - 26 - end, 2, 400, TX.small, 0.5);
        tracked(ctx, s, end, sy + TX.small * 0.35, tr2, 'left');
    }

    const c = hslOf(part);
    const tw = Math.min(compact ? 360 : 560, pw - 60 - labW - 30);
    const hy = top + rowH * 1.55,
        ly = top + rowH * 2.45;
    const hueStops = ['#ff3b3b', '#ffd23f', '#3fd07a', '#3fd0d0', '#3a7bd5', '#a05cff', '#ff3fa4', '#ff3b3b'];
    rowLabel(ctx, t('HUE'), lx, hy + TX.bar * 0.35, labW - 12, S.focus && S.row === 1, rowH);
    drawSlider(ctx, part + ':hue', 1, sx0, hy, tw, c.h, {
        fill: trackFill(ctx, sx0, tw, hueStops),
        knob: hslHex(c.h, Math.max(c.s, 0.55), 0.5),
        hot: S.focus && S.row === 1
    });
    rowLabel(ctx, t('LIGHT'), lx, ly + TX.bar * 0.35, labW - 12, S.focus && S.row === 2, rowH);
    const lightStops = [hslHex(c.h, c.s, P.lo), hslHex(c.h, c.s, (P.lo + P.hi) / 2), hslHex(c.h, c.s, P.hi)];
    drawSlider(ctx, part + ':light', 2, sx0, ly, tw, clamp((c.l - P.lo) / (P.hi - P.lo), 0, 1), {
        fill: trackFill(ctx, sx0, tw, lightStops),
        knob: hex15(L0[P.field]),
        hot: S.focus && S.row === 2
    });
    ctx.restore();

    const by = top + rowH * 3.2;
    if (covered) {
        ctx.fillStyle = 'rgba(255,214,140,0.85)';
        const s = t('THE FINISH COVERS THE COLOUR');
        const tr3 = fitLine(ctx, s, pw - 70, 2, 400, TX.small, 0.5);
        tracked(ctx, s, lx, by, tr3, 'left');
    } else if (part === 'hair' || part === 'beard') {
        const style = lookNow()[part];
        if (!style) {
            ctx.fillStyle = 'rgba(200,200,210,0.5)';
            const s = t('PICK A STYLE IN THE STRIP');
            const tr3 = fitLine(ctx, s, pw - 70, 2, 400, TX.small, 0.5);
            tracked(ctx, s, lx, by, tr3, 'left');
        }
    }
    drawFinishBuy(ctx, x0, pw, now);
}


function drawFinishBuy(ctx, x0, pw, now) {
    const it = current();
    const id = finishOf(it);
    if (!id || owns(id)) return;
    const a = actionFor(it);
    const compact = L === LAYOUT.compact;
    const bh = L.btnH,
        bw = Math.min(L.btnW, pw * 0.4);
    const bx = x0 + pw - 26 - bw,
        by = L.py + L.ph - bh - (compact ? 10 : 18);
    drawButton(ctx, a, bx, by, bw, bh, now);
    ctx.fillStyle = 'rgba(200,200,210,0.7)';
    const s = `${nameOf(it)} · ${t('TRYING IT ON')}`;
    const tr = fitLine(ctx, upper(s), pw - bw - 90, 2, 400, TX.small, 0.5);
    tracked(ctx, upper(s), bx - 16, by + bh / 2 + TX.small * 0.35, tr, 'right');
    if (a.note) {
        ctx.fillStyle = 'rgba(236,150,130,0.9)';
        const n = upper(a.note);
        const nTr = fitLine(ctx, n, pw - bw - 90, 2, 400, TX.small, 0.5);
        tracked(ctx, n, bx - 16, by + bh / 2 + TX.small * 1.7, nTr, 'right');
    }
}

function drawFaceControls(ctx, x0, top, pw, h, now) {
    const L0 = lookNow();
    const compact = L === LAYOUT.compact;
    const n = 8;
    const rowH = Math.min(compact ? 27 : 42, (h - 8) / n);
    const colW = (pw - 52 - (compact ? 20 : 34)) / 2;
    const labW = labelColumn(ctx, FACE_ROWS.map(([, label]) => t(label)), compact ? 104 : 168, Math.round(colW * 0.42));


    const cheekWords = [t('BLUSH'), t('FRECKLES')];
    ctx.font = font(400, TX.small);
    const cheekNeed = Math.max(...cheekWords.map((w) => measureLine(ctx, '✓ ' + w, 0.5))) + 12;
    const cheeksWide = cheekNeed > (colW - labW - 14 - 10) / 2;
    for (let i = 0; i < FACE_ROWS.length; i++) {
        const [key, label] = FACE_ROWS[i];
        const col = i < n ? 0 : 1;
        const r = i % n;
        const lx = x0 + 34 + col * (colW + (compact ? 20 : 34));
        const yy = top + rowH * (r + 0.6);
        const focused = S.focus && S.row === i;
        const wide = key === 'cheeks' && cheeksWide;
        rowLabel(ctx, wide ? '' : t(label), lx, yy + TX.bar * 0.35, labW - 12, focused, rowH);
        const tx = wide ? lx : lx + labW,
            tw = wide ? colW - 14 : colW - labW - 14;
        if (key === 'nose') {

            const k = NOSES.length;
            const cw = tw / k;
            const rr = Math.min(cw * 0.42, rowH * 0.42);
            for (let j = 0; j < k; j++) {
                const cx = tx + cw * (j + 0.5);
                ctx.beginPath();
                ctx.arc(cx, yy, rr, 0, Math.PI * 2);
                ctx.fillStyle = j === L0.nose ? 'rgba(232,232,240,0.9)' : 'rgba(200,200,210,0.32)';
                ctx.fill();
                if (j === L0.nose) {
                    ctx.strokeStyle = focused ? MINT : '#e8e8f0';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(cx, yy, rr + 3, 0, Math.PI * 2);
                    ctx.stroke();
                }
                ctx.strokeStyle = INK;
                ctx.fillStyle = INK;
                if (NOSES[j]) drawNose(ctx, NOSES[j], cx, yy, rr * 1.6, 1);
                else {
                    ctx.fillStyle = 'rgba(20,16,24,0.35)';
                    ctx.fillRect(cx - rr * 0.4, yy - 0.75, rr * 0.8, 1.5);
                }
                addHit('looknose', j, cx - cw / 2, yy - rowH / 2, cw, rowH);
            }
        } else if (key === 'cheeks') {
            const labels = cheekWords;
            const vals = [L0.blush, L0.freckles];
            const cw = (tw - 10) / 2;
            for (let j = 0; j < 2; j++) {
                const bx = tx + j * (cw + 10),
                    bh = Math.min(rowH - 6, compact ? 20 : 30);
                ctx.fillStyle = vals[j] ? `rgba(${MINT_RGB},0.2)` : 'rgba(200,200,210,0.05)';
                roundRect(ctx, bx, yy - bh / 2, cw, bh, bh / 2);
                ctx.fill();
                ctx.strokeStyle = vals[j] ? MINT : 'rgba(200,200,210,0.35)';
                ctx.lineWidth = 1.5;
                ctx.stroke();
                ctx.fillStyle = vals[j] ? MINT : 'rgba(200,200,210,0.7)';
                const lab = (vals[j] ? '✓ ' : '') + labels[j];
                const tr = fitLine(ctx, lab, cw - 10, 2, 400, TX.small, 0.5);
                tracked(ctx, lab, bx + cw / 2, yy + TX.small * 0.36, tr);
                addHit('lookcheek', j, bx, yy - bh / 2, cw, bh);
            }
        } else {
            drawSlider(ctx, 'face:' + key, i, tx, yy, tw, (L0[key] | 0) / 15, {
                mid: TWO_WAY.has(key),
                hot: focused
            });
        }
    }
}



function drawTabs(ctx, now) {
    const y = L.tabsY;
    const x0 = L.gx + 20;
    const pages = pagesOf(itemsNow().length);
    const room = L.gw - 40 - (pages > 1 ? 60 : 0);
    const names = CATS.map((k) => t(CAT_NAME[k]));
    let tr = 6,
        gap = L === LAYOUT.compact ? 26 : 44,
        size = TX.tab;
    const rowW = () => {
        ctx.font = font(300, size);
        let w = 0;
        for (const nm of names) w += measureLine(ctx, nm, tr);
        return w + gap * (names.length - 1);
    };
    while (rowW() > room && (tr > 2 || gap > 14)) {
        if (tr > 2) tr -= 1;
        if (gap > 14) gap -= 4;
    }
    while (rowW() > room && size > TX.min) size -= 1;
    let x = x0;
    for (let i = 0; i < CATS.length; i++) {
        const key = CATS[i];
        const on = S.cat === key;
        ctx.font = font(300, size);
        const w = measureLine(ctx, names[i], tr);

        const worn = WEAR_CATS.includes(key) && !!equipped()[key];
        ctx.fillStyle = on ? '#e8e8f0' : worn ? `rgba(${MINT_RGB},0.8)` : 'rgba(200,200,210,0.66)';
        tracked(ctx, names[i], x, y, tr, 'left');
        if (on) {
            ctx.strokeStyle = `rgba(232,232,240,${0.55 + 0.25 * Math.sin(now * 3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, y + 12);
            ctx.lineTo(x + w, y + 12);
            ctx.stroke();
        }
        addHit('weartab', i, x - gap / 2 + 2, y - 26, w + gap - 4, 42);
        x += w + gap;
    }
    if (pages > 1) {
        ctx.fillStyle = 'rgba(200,200,210,0.5)';
        ctx.font = font(400, TX.small);
        tracked(ctx, `${pageNow() + 1} / ${pages}`, L.gx + L.gw - 20, y, 2, 'right');
    }
}

function drawStrip(ctx, game, H, now) {
    const {
        gx,
        gy,
        gw,
        gh
    } = L;
    ctx.fillStyle = 'rgba(11,13,18,0.92)';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = 'rgba(200,200,210,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(gx + 0.5, gy + 0.5, gw - 1, gh - 1);
    addHit('wearstrip', 0, gx, gy, gw, gh);
    const items = itemsNow();
    const sel = selNow();
    ctx.save();
    ctx.beginPath();
    ctx.rect(gx + 2, gy + 2, gw - 4, gh - 4);
    ctx.clip();
    for (let i = 0; i < items.length; i++) {
        const r = tileRect(i);
        const x = r.x - S.scroll;
        if (x + r.w < gx || x > gx + gw) continue;
        drawTile(ctx, items[i], x, r.y, r.w, r.h, i === sel, i === S.hover, now, H.colour);
        const vx0 = Math.max(x, gx + 2),
            vx1 = Math.min(x + r.w, gx + gw - 2);
        if (vx1 - vx0 > 12) addHit('weartile', i, vx0, r.y, vx1 - vx0, r.h);
    }
    ctx.restore();
    const pages = pagesOf(items.length);
    if (pages > 1) {
        const p = pageNow();
        if (p > 0) drawArrow(ctx, -1, now);
        if (p < pages - 1) drawArrow(ctx, 1, now);
    }
}


function drawArrow(ctx, dir, now) {
    const {
        gx,
        gy,
        gh,
        gw
    } = L;
    const compact = L === LAYOUT.compact;
    const bw = compact ? 28 : 34,
        bh = Math.min(gh - 16, compact ? 84 : 110);
    const bx = dir < 0 ? gx + 3 : gx + gw - 3 - bw,
        by = gy + (gh - bh) / 2;
    const hot = S.hotArrow === (dir < 0 ? 'l' : 'r');
    ctx.save();
    ctx.fillStyle = hot ? 'rgba(30,34,46,0.97)' : 'rgba(16,18,25,0.92)';
    roundRect(ctx, bx, by, bw, bh, 8);
    ctx.fill();
    ctx.strokeStyle = hot ? MINT : 'rgba(200,200,210,0.45)';
    ctx.lineWidth = hot ? 2 : 1.5;
    ctx.stroke();
    const cx = bx + bw / 2 + dir * (hot ? 2 + Math.sin(now * 8) : 0),
        cy = by + bh / 2,
        k = compact ? 8 : 11;
    ctx.strokeStyle = hot ? MINT : '#e8e8f0';
    ctx.lineWidth = compact ? 3 : 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - dir * k * 0.5, cy - k);
    ctx.lineTo(cx + dir * k * 0.5, cy);
    ctx.lineTo(cx - dir * k * 0.5, cy + k);
    ctx.stroke();
    ctx.restore();
    addHit(dir < 0 ? 'wearpgl' : 'wearpgr', 0, bx, by, bw, bh);
}


const FRAME = {
    hat: [0.52, -262],
    hair: [0.6, -236],
    beard: [0.6, -214],
    eyes: [0.82, -226],
    iris: [1.0, -226],
    skin: [0.34, -122],
    neck: [0.72, -170],
    belt: [0.78, -118],
    shoes: [0.9, -14],
    face: [1.0, -218],
};
const mannequins = new Map();

function mannequin(id) {
    let m = mannequins.get(id);
    if (!m) {
        const w = wearById(id);
        m = {
            [w.cat]: id
        };
        mannequins.set(id, m);
    }
    return m;
}
const lookTiles = new Map();

function lookTile(it) {
    const L0 = Object.assign({}, lookNow(), {
        [LOOK_KEY[S.part]]: it.i
    });
    const code = encodeLook(previewLook(L0));
    let m = lookTiles.get(code);
    if (!m) {
        m = {
            lk: code
        };
        lookTiles.set(code, m);
        if (lookTiles.size > 160) lookTiles.delete(lookTiles.keys().next().value);
    }
    return m;
}

function drawTile(ctx, it, x, y, w, h, sel, hot, now, colour) {
    const compact = L === LAYOUT.compact;
    let tierName = '',
        owned = true,
        price = 0,
        on = false,
        col = 'rgba(200,200,210,0.5)';
    if (it.kind === 'wear') {
        const d = wearById(it.id);
        tierName = d.tier;
        col = TIER_OF(d.tier);
        owned = owns(it.id);
        on = owned && wearing(it.id);
        price = cpPriceOf(it.id);
    } else if (it.kind === 'move') {
        const e = emoteById(it.id);
        tierName = e.tier;
        col = TIER_COLOUR[e.tier] || col;
        owned = owns(it.id);
        price = cpPriceOf(it.id);
        on = slotsHolding(it.id).length > 0;
    } else {
        const id = finishOf(it);
        if (id) {
            const d = wearById(id);
            col = TIER_OF(d.tier);
            owned = owns(id);
            price = cpPriceOf(id);
        } else col = `rgba(${MINT_RGB},0.6)`;
        on = sel;
    }
    ctx.fillStyle = sel ? 'rgba(24,26,36,0.97)' : hot ? 'rgba(19,20,28,0.95)' : 'rgba(15,17,23,0.92)';
    ctx.fillRect(x, y, w, h);
    if (tierName === 'GOLD') {
        const k = ((now * 0.35 + x * 0.0007) % 1.6) - 0.3;
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(clamp(k, 0, 1), 'rgba(255,210,74,0)');
        g.addColorStop(clamp(k + 0.12, 0, 1), 'rgba(255,210,74,0.10)');
        g.addColorStop(clamp(k + 0.24, 0, 1), 'rgba(255,210,74,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
    }
    ctx.strokeStyle = sel ? MINT : hot ? 'rgba(232,232,240,0.45)' : 'rgba(200,200,210,0.14)';
    ctx.lineWidth = sel ? 2 : 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.fillStyle = col;
    ctx.globalAlpha = owned ? 1 : 0.75;
    ctx.fillRect(x, y, w, 3);
    ctx.globalAlpha = 1;


    const foot = y + h - (compact ? 7 : 9);
    const ny = foot - TX.price - (compact ? 4 : 6);
    const name = nameOf(it);
    let two = null;
    if (TX.tileMin && name) {
        ctx.font = font(400, TX.tileMin);
        two = cutName(ctx, name, w - 12 - 0.5 * Math.max(0, glyphs(name).length - 1));
    }
    const lift = two ? TX.tile + 2 : 0;
    const top = y + (compact ? 14 : 16);
    const ah = Math.max(10, ny - lift - TX.tile - 2 - top);


    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 2, top, w - 4, ah);
    ctx.clip();
    if (it.kind === 'wear') {
        const d = wearById(it.id);
        const [sc0, fy] = FRAME[d.cat] || [0.4, -120];
        const sc = sc0 * ah / 112 * (compact ? 1.05 : 1.15);
        ctx.globalAlpha = owned || sel ? 1 : 0.82;
        drawAvatar(ctx, x + w / 2, top + ah / 2 - fy * sc, sc, colour, {
            t: now + d.price * 0.01,
            seed: d.price,
            cos: mannequin(it.id)
        });
    } else if (it.kind === 'move') {
        const e = emoteById(it.id);
        const sc = ah / 300;
        const cyc = e.dur + 2.2;
        const ph = (now + e.price * 0.013) % cyc;
        const et = sel ? previewClock(e, S.previewT, 0.6) : ph;
        ctx.globalAlpha = owned || sel ? 1 : 0.82;
        drawAvatar(ctx, x + w / 2, top + ah - 4, sc, colour, {
            t: now + e.price * 0.01,
            seed: e.price,
            emote: e,
            emoteT: et,
            emoteHold: sel && !!e.dance,
            cos: equipped(),
        });
    } else {
        const fr = it.kind === 'skinFx' ? FRAME.skin : it.kind === 'irisFx' ? FRAME.iris : it.kind === 'mouth' ? FRAME.face : FRAME[it.kind];
        const [sc0, fy] = fr || [0.6, -226];
        const sc = sc0 * ah / 112 * (compact ? 1.05 : 1.15);
        drawAvatar(ctx, x + w / 2, top + ah / 2 - fy * sc, sc, colour, {
            t: now * 0.5,
            seed: 7,
            cos: lookTile(it)
        });
    }
    ctx.restore();


    if (it.kind === 'wear') {
        const tier = tierOf(wearById(it.id));
        const r = compact ? 3.5 : 4.5;
        for (let i = 0; i < 4; i++) {
            const px = x + 10 + r + i * r * 2.8,
                py = y + (compact ? 10 : 12);
            ctx.fillStyle = i < tier ? col : 'rgba(200,200,210,0.18)';
            ctx.beginPath();
            ctx.moveTo(px, py - r);
            ctx.lineTo(px + r, py);
            ctx.lineTo(px, py + r);
            ctx.lineTo(px - r, py);
            ctx.closePath();
            ctx.fill();
        }
    } else if (it.kind === 'move') {
        const e = emoteById(it.id);
        if (e.dance) {
            ctx.fillStyle = M.id === e.id ? '#ffe9a8' : 'rgba(200,200,210,0.68)';
            ctx.font = font(400, TX.tile + 2);
            tracked(ctx, '♪', x + 9, y + TX.tile + 6, 0, 'left');
        }
        const held = slotsHolding(it.id);
        const bp = Math.max(TX.price - 1, TX.min),
            bb = bp + 5;
        for (let i = 0; i < held.length; i++) {
            const bx = x + w - 8 - bb / 2 - i * (bb + 3),
                by = y + 6 + bb / 2;
            ctx.strokeStyle = 'rgba(232,232,240,0.6)';
            ctx.lineWidth = 1;
            ctx.strokeRect(bx - bb / 2, by - bb / 2, bb, bb);
            ctx.fillStyle = '#e8e8f0';
            ctx.font = font(400, bp);
            tracked(ctx, held[i].short, bx, by + bp * 0.35, 0);
        }
    }


    ctx.fillStyle = sel || hot ? '#e8e8f0' : 'rgba(225,225,235,0.82)';
    if (name) {
        if (two) {
            tracked(ctx, two[0], x + w / 2, ny - lift, fitLine(ctx, two[0], w - 12, 2, 400, TX.tile, 0.5));
            tracked(ctx, two[1], x + w / 2, ny, fitLine(ctx, two[1], w - 12, 2, 400, TX.tile, 0.5));
        } else {
            tracked(ctx, name, x + w / 2, ny, fitLine(ctx, name, w - 12, 2, 400, TX.tile, 0.5));
        }
    }

    const fsz = TX.price;
    ctx.font = font(400, fsz);
    if (it.kind === 'wear') {
        const d = wearById(it.id);


        ctx.font = font(400, fsz);
        const rw = on ? measureLine(ctx, t('✓ ON'), 1) : owned ? measureLine(ctx, t('OWNED'), 1) : cpWidth(ctx, price, fsz);
        const room = w - 16 - rw - (compact ? 6 : 8);
        let bt = buffText(d.cat, tierOf(d));
        let bf = fitsLine(ctx, bt, room, 1, 400, fsz, 0.5);
        if (!bf.fits) {
            bt = numberOnly(bt);
            bf = fitsLine(ctx, bt, room, 1, 400, fsz, 0.5);
        }

        ctx.fillStyle = `rgba(${MINT_RGB},0.9)`;
        if (bf.fits) tracked(ctx, bt, x + 8, foot, bf.tr, 'left');
        ctx.font = font(400, fsz);
        if (on) {
            ctx.fillStyle = '#62d884';
            tracked(ctx, t('✓ ON'), x + w - 8, foot, 1, 'right');
        } else if (owned) {
            ctx.fillStyle = 'rgba(200,200,210,0.7)';
            tracked(ctx, t('OWNED'), x + w - 8, foot, 1, 'right');
        } else cpPrice(ctx, price, x + w - 8, foot, fsz, 'right', !canAffordCp(price));
    } else if (it.kind === 'move') {
        if (owned) {
            ctx.fillStyle = on ? '#62d884' : 'rgba(200,200,210,0.7)';
            footWord(ctx, price <= 0 ? t('FREE') : t('OWNED'), x, w, foot, fsz);
        } else cpPrice(ctx, price, x + w / 2, foot, fsz, 'center', !canAffordCp(price));
    } else if (finishOf(it) && !owned) {
        cpPrice(ctx, price, x + w / 2, foot, fsz, 'center', !canAffordCp(price));
    } else {
        ctx.fillStyle = sel ? '#62d884' : 'rgba(200,200,210,0.55)';
        footWord(ctx, sel ? t('✓ ON') : finishOf(it) ? t('OWNED') : t('FREE'), x, w, foot, fsz);
    }
}






function footWord(ctx, word, x, w, foot, size) {
    let f = fitsLine(ctx, word, w - 12, 1, 400, size, 0.5);
    if (!f.fits && word.startsWith('✓')) {
        word = '✓';
        f = fitsLine(ctx, word, w - 12, 1, 400, size, 0.5);
    }
    if (f.fits) tracked(ctx, word, x + w / 2, foot, f.tr);
}
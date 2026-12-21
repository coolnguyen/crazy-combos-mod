/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















































import {
    cardById
} from '../combat/cards.js';
import {
    STARTER_CARDS,
    TOTAL_CARDS,
    cardShopOn,
    addPacks,
    takePack,
    packsOf,
    totalPacks,
    ownedCount,
} from './unlocks.js';
import {
    openPack,
    updatePack,
    drawPack,
    packPhase,
    drawPackArt,
    cardSlot,
    rarityRgb,
    packBox,
    PACK_W,
    PACK_H
} from './cardpack.js';
import {
    drawCardFace,
    tracked,
    CARD_BOX
} from './cardpick.js';
import {
    miniCard,
    INV_GRID
} from './shopinv.js';
import {
    font,
    floorPx,
    floorWeight,
    drawFloored
} from './uitheme.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    saveSet,
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    clamp,
    lerp
} from '../shared.js';
import {
    track
} from '../analytics.js';
import {
    t
} from '../i18n.js';


export const STARTER_ON = true;

const KEY = 'br_starter';
export const STARTER_PACKS = 4;


export const HERO_RANK = ['quickReload', 'ricochet', 'buckshot', 'spray', 'barrage', 'explosiveBullets'];

export const SUPPORT_ORDER = ['quickShot', 'bigBullet', 'huge', 'tank', 'poison', 'timedDetonation', 'burst', 'combine'];

export const DEFAULT_PAIR = ['spray', 'explosiveBullets'];


const DIM_IN = 0.3;
const PAIR_AT = 0.25,
    PAIR_GAP = 0.2,
    PAIR_FLY = 0.5;
const DROP_AT = 0.7,
    DROP_GAP = 0.12,
    DROP = 0.38;
const GIFT = 1.6;
const COLLECT_GAP = 0.07,
    COLLECT_FLY = 0.55;
const NEXT_RISE = 0.15;
const TILE_GAP = 0.012,
    TILE_FLY = 0.35;
const GLINT_AT = 0.85;
const LINES_AT = 0.95;
const CHOICE_AT = 1.3;
const OUT = 0.3;
const DUCK = 0.6;

const FAN_ROT = [-4, -1.5, 1.5, 4];
const CUE_IN = 0.4;
const CUE_OUT = 0.25;



function validPair(pair) {
    if (!Array.isArray(pair) || pair.length !== 2 || pair[0] === pair[1]) return DEFAULT_PAIR;
    for (const id of pair)
        if (STARTER_CARDS.indexOf(id) === -1) return DEFAULT_PAIR;
    return pair;
}









export function starterPacks(pair) {
    const p = validPair(pair);
    const left = HERO_RANK.filter((id) => p.indexOf(id) === -1);
    const heroes = left.slice(left.length - STARTER_PACKS);
    const extra = left.slice(0, left.length - STARTER_PACKS);
    const support = SUPPORT_ORDER.map((id) => (p.indexOf(id) === -1 ? id : extra.shift()));
    const out = [];
    for (let i = 0; i < STARTER_PACKS; i++) out.push([support[i * 2], support[i * 2 + 1], heroes[i]]);
    return out;
}



function loadRec() {
    const r = saveGetJson(KEY, null);
    if (!r || typeof r !== 'object' || r.v !== 1) return null;
    return {
        v: 1,
        st: r.st === 'done' ? 'done' : 'pending',
        pair: validPair(r.pair)
    };
}

function saveRec(r) {
    saveSetJson(KEY, {
        v: 1,
        st: r.st,
        pair: r.pair
    });
}







export function markStarterPending(pair) {
    if (!STARTER_ON || !cardShopOn()) return false;
    if (saveGetJson(KEY, null)) return false;
    if (ownedCount() > STARTER_CARDS.length || totalPacks() > 0) return false;
    saveRec({
        st: 'pending',
        pair: validPair(pair)
    });
    addPacks('starter', STARTER_PACKS);
    return true;
}


export function starterPending() {
    if (!STARTER_ON || !cardShopOn()) return false;
    const r = loadRec();
    return !!(r && r.st === 'pending' && packsOf('starter') > 0);
}


export function starterTestUrl() {
    try {
        if (typeof location === 'undefined') return false;
        if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(String(location.hostname || ''))) return false;
        return new URLSearchParams(location.search).get('packs') === '1';
    } catch (e) {
        return false;
    }
}



const flight = () => ({
    card: null,
    x0: 0,
    y0: 0,
    s0: 1,
    at: 0,
    dur: 0,
    landed: false,
    on: false
});

const ST = {
    on: false,
    host: '',
    test: false,
    step: '',
    t: 0,
    total: 0,
    packs: null,
    pairCards: null,
    first: 0,
    idx: 0,
    shown: 0,
    pop: 0,
    popRgb: '232,232,240',
    flights: [flight(), flight(), flight()],
    pairFl: [flight(), flight()],
    nextAt: -1,
    committed: false,
    packT0: 0,
    swiped: false,
    flip0: null,
    dim: 0,
    result: null,
    said: {},
    opts: null,
    heldMove: false,
    cue: {
        grow: 0,
        a: 0,
        done: false
    },
    cueBox: null,
};


export function starterBusy() {
    return ST.on;
}

function reset() {
    ST.on = false;
    ST.host = '';
    ST.test = false;
    ST.step = '';
    ST.t = 0;
    ST.total = 0;
    ST.packs = null;
    ST.pairCards = null;
    ST.first = 0;
    ST.idx = 0;
    ST.shown = 0;
    ST.pop = 0;
    for (const f of ST.flights) f.on = false;
    for (const f of ST.pairFl) f.on = false;
    ST.nextAt = -1;
    ST.committed = false;
    ST.dim = 0;
    ST.result = null;
    ST.said = {};
    ST.opts = null;
    ST.heldMove = false;
    ST.cue = {
        grow: 0,
        a: 0,
        done: false
    };
    ST.cueBox = null;
}


function say(game, ...ids) {
    try {
        if (game && game.vo) game.vo.say(...ids);
    } catch (e) {}
}

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}

function step(name) {
    ST.step = name;
    ST.t = 0;
}

function trackStep(name) {
    if (ST.test || ST.said[name]) return;
    ST.said[name] = 1;
    try {
        track('starter_step', {
            step: name,
            secs: Math.round(ST.total * 10) / 10,
            from: ST.host
        });
    } catch (e) {}
}

function defs(ids) {
    return ids.map((id) => cardById(id)).filter(Boolean);
}













export function openStarter(game, o = {}) {
    if (!game || ST.on) return false;
    const real = starterPending();
    if (!real && !starterTestUrl()) return false;
    reset();
    const rec = real ? loadRec() : null;
    const pair = real ? rec.pair : validPair(o.pair);
    ST.on = true;
    ST.host = 'range';
    ST.test = !real;
    ST.opts = {
        autoNext: o.autoNext,
        autoOpen: o.autoOpen,
        noRarity: !!o.noRarity
    };


    {
        const inp = game.input && game.input.players && game.input.players[0];
        ST.heldMove = !!(inp && Math.abs(inp.moveX || 0) > 0.4);
    }
    ST.packs = starterPacks(pair).map(defs);
    ST.pairCards = defs(pair);
    ST.first = real ? clamp(STARTER_PACKS - packsOf('starter'), 0, STARTER_PACKS - 1) : 0;
    ST.idx = ST.first;
    ST.shown = ST.first > 0 ? 2 + ST.first * 3 : 0;

    if (ST.first === 0) {
        for (let i = 0; i < 2; i++) {
            const f = ST.pairFl[i];
            const r = typeof o.tray === 'function' ? safeRect(o.tray(i)) : null;
            const v = game.view || {
                w: 1920,
                h: 1080
            };
            f.card = ST.pairCards[i] || null;
            f.x0 = r ? r.x + r.w / 2 : v.w - 120;
            f.y0 = r ? r.y + r.h / 2 : 200 + i * 90;
            f.s0 = r ? r.w / CARD_BOX.w : 0.16;
            f.at = PAIR_AT + i * PAIR_GAP;
            f.dur = PAIR_FLY;
            f.landed = false;
            f.on = !!f.card;
        }
    }
    step('gift');
    trackStep('S0');
    if (game.vo) {
        try {
            game.vo.preload('packGift', 'packRarity', 'packGrid', 'packGrid2');
        } catch (e) {}
    }
    say(game, 'packGift');
    try {
        if (game.audio && game.audio.prewarm) game.audio.prewarm(['packDrop', 'packRip', 'packBurst', 'packTear', 'cardHover', 'coin']);
    } catch (e) {}
    return true;
}

function safeRect(r) {
    return r && isFinite(r.x) && isFinite(r.y) && r.w > 0 && r.h > 0 ? r : null;
}


function openEngine(game, from) {
    const i = ST.idx;
    const last = i === STARTER_PACKS - 1;
    const more = packsLeftAfter(i) > 0;
    const p = openPack(game, null, {
        tier: 'starter',
        cards: ST.packs[i],
        burst: last ? 'finale' : 'uncommon',
        noWord: true,
        actions: 'next',
        nextLabel: more ? t('NEXT PACK') : t('SEE YOUR CARDS'),
        autoNext: (ST.opts && ST.opts.autoNext) || 10,
        demoAt: i === 0 ? 1.5 : 4,
        autoOpen: (ST.opts && ST.opts.autoOpen) || 12,
        title: t('STARTER PACK {n} / {of}', {
            n: i + 1,
            of: STARTER_PACKS
        }),
        from,
        seed: 0x5717 + i * 977,
        track: false,
        onAction: (a, g) => {
            if (a === 'next') onNext(g);
            return 0;
        },
    });
    if (!p) return false;
    p._starter = true;

    const ptr = game.input && game.input.pointer;
    if (ptr && ptr.down) p.noGrabUntilUp = true;
    ST.committed = false;
    ST.packT0 = ST.total;
    ST.swiped = false;
    ST.flip0 = p.flipAt ? Float32Array.from(p.flipAt) : null;
    trackStep('P' + (i + 1));
    return true;
}


function packsLeftAfter(i) {
    return STARTER_PACKS - 1 - i;
}


function commit(game) {
    if (ST.committed) return;
    ST.committed = true;
    const p = game.pack;

    const hero = p && p.cards && p.cards[p.cards.length - 1];
    if (hero && hero.rarity === 'uncommon' && game.vo && !game.vo.heard('packRarity') &&
        !(ST.opts && ST.opts.noRarity)) say(game, 'packRarity');
    const secs = Math.round((ST.total - ST.packT0) * 10) / 10;
    let early = 0;
    if (p && p.flipAt && ST.flip0)
        for (let i = 0; i < p.flipAt.length; i++)
            if (p.flipAt[i] < ST.flip0[i] - 1e-4) early++;
    const cut = p && p.autoOpen > 0 && p.idle >= p.autoOpen ? 'auto' : ST.swiped ? 'swipe' : 'key';
    if (ST.test) return;

    takePack('starter');
    if (packsOf('starter') <= 0) {
        const r = loadRec();
        if (r) {
            r.st = 'done';
            saveRec(r);
        }
    }
    try {
        track('starter_pack', {
            n: ST.idx + 1,
            secs,
            cut,
            early,
            from: ST.host
        });
    } catch (e) {}
}


function onNext(game) {
    commit(game);
    const i = ST.idx;
    if (ST.host === 'shop') {
        if (packsOf('starter') > 0 && i < STARTER_PACKS - 1) {
            ST.idx = i + 1;
            ST.nextAt = ST.total + 0.05;
        } else {
            finishShop();
        }
        return;
    }

    const n = ST.packs[i].length;
    for (let c = 0; c < n; c++) {
        const f = ST.flights[c];
        const sl = cardSlot(game, c, n);
        f.card = ST.packs[i][c];
        f.x0 = sl.x;
        f.y0 = sl.y;
        f.s0 = sl.s;
        f.at = c * COLLECT_GAP;
        f.dur = COLLECT_FLY;
        f.landed = false;
        f.on = true;
    }
    step('collect');
    if (i < STARTER_PACKS - 1) {
        ST.idx = i + 1;
        ST.nextAt = ST.total + NEXT_RISE;
    } else {
        ST.idx = STARTER_PACKS;
        ST.nextAt = -1;
    }
}




export function updateStarter(game) {
    if (!ST.on) return;
    const rdt = (game.time && game.time.realDt) || 0;
    ST.t += rdt;
    ST.total += rdt;
    if (ST.pop > 0) ST.pop = Math.max(0, ST.pop - rdt / 0.3);

    const ph = packPhase(game);
    const mine = !!(game.pack && game.pack._starter);
    const inp0 = game.input && game.input.players && game.input.players[0];
    if (ST.heldMove) {
        if (!inp0 || Math.abs(inp0.moveX || 0) <= 0.2) ST.heldMove = false;
        else inp0.moveX = 0;
    }


    if (ST.host === 'range') {
        const q = ST.cue;
        if (!q.done && ST.step === 'pack' && ST.idx === ST.first && mine && (ph === 'arrive' || ph === 'wait')) {
            q.grow = Math.min(1, q.grow + rdt / CUE_IN);
            q.a = 1;
        } else if (q.grow > 0) {
            q.done = true;
            q.a = Math.max(0, q.a - rdt / CUE_OUT);
        }
    }
    if (mine && ph !== 'gone') {

        if (ph === 'wait' || ph === 'cut') {
            const ptr = game.input && game.input.pointer;
            if (ptr && ptr.down) ST.swiped = true;
        }
        updatePack(game);
        const p = game.pack;
        if (p && p._starter && p.flipped && p.flipped[p.flipped.length - 1]) commit(game);
    }

    const loud = mine && (ph === 'wait' || ph === 'cut' || ph === 'burst' || ph === 'card');
    game.packDuck = loud ? DUCK : 1;


    const pk = mine ? packPhase(game) : 'gone';
    const want = pk !== 'gone' ?
        (pk === 'burst' || pk === 'card' || pk === 'rest' ? 0.96 : 0.88) :
        ST.step === 'out' ? 0 : ST.step === 'gift' ? 0.85 : 0.9;
    if (pk !== 'gone') ST.dim = want;
    else ST.dim += (want - ST.dim) * Math.min(1, rdt * (ST.step === 'gift' ? 1 / DIM_IN : 6));

    if (ST.host === 'shop') {
        stepShop(game);
        return;
    }

    switch (ST.step) {
        case 'gift':
            {
                for (const f of ST.pairFl) {
                    if (f.on && !f.landed && ST.t >= f.at + f.dur) {
                        f.landed = true;
                        tick(game, f.card);
                    }
                }
                for (let i = ST.first; i < STARTER_PACKS; i++) {
                    const k = i - ST.first;
                    const at = DROP_AT + k * DROP_GAP;
                    if (ST.t - rdt < at + DROP * 0.62 && ST.t >= at + DROP * 0.62) {
                        sfx(game, 'packDrop', {
                            rate: Math.pow(2, k / 12)
                        });
                    }
                }
                const end = ST.first === 0 ? GIFT : DROP_AT + (STARTER_PACKS - ST.first) * DROP_GAP + DROP + 0.2;
                if (ST.t >= end) {

                    step('pack');
                    openEngine(game, fanRect(game, ST.idx));
                }
                break;
            }
        case 'pack':
            break;
        case 'collect':
            {
                for (const f of ST.flights) {
                    if (f.on && !f.landed && ST.t >= f.at + f.dur) {
                        f.landed = true;
                        tick(game, f.card);
                    }
                }
                if (ST.nextAt >= 0 && ST.total >= ST.nextAt) {
                    ST.nextAt = -1;
                    openEngine(game, stackRect(game, 0));
                }
                const all = ST.flights.every((f) => !f.on || f.landed);
                if (all) {
                    for (const f of ST.flights) f.on = false;
                    if (ST.idx >= STARTER_PACKS) {
                        step('grid');
                        trackStep('S8');
                        say(game, 'packGrid', 'packGrid2');
                        sfx(game, 'cardSelect', {
                            rate: 0.9
                        });
                    } else {
                        step('pack');
                    }
                }
                break;
            }
        case 'grid':
            if (!ST.said.glint && ST.t >= GLINT_AT) {
                ST.said.glint = 1;
                sfx(game, 'cardSelect', {
                    rate: 1.25,
                    gain: 0.8
                });
            }
            break;
        case 'out':
            if (ST.t >= OUT) closeStarter(game);
            break;
        default:
            break;
    }
}


function tick(game, card) {
    ST.shown = Math.min(TOTAL_CARDS, ST.shown + 1);
    ST.pop = 1;
    ST.popRgb = rarityRgb(card && card.rarity);
    sfx(game, 'coin', {
        rate: 0.92 + 0.035 * ST.shown,
        gain: 0.55
    });
}


export function starterChoiceReady() {
    return ST.on && ST.host === 'range' && ST.step === 'grid' && ST.t >= CHOICE_AT;
}


export function releaseStarter() {
    if (!ST.on || ST.step === 'out') return;
    ST.step = 'out';
    ST.t = 0;
}


export function closeStarter(game) {
    if (game) {
        if (game.pack && game.pack._starter) game.pack = null;
        game.packDuck = 1;
    }
    reset();
}




export function starterPackBusy() {
    return ST.on && ST.host === 'shop';
}





export function openStarterInShop(game, from = null) {
    if (!game || ST.on || !STARTER_ON || packsOf('starter') <= 0) return false;
    reset();
    const rec = loadRec();
    ST.on = true;
    ST.host = 'shop';
    ST.packs = starterPacks(rec ? rec.pair : DEFAULT_PAIR).map(defs);
    ST.first = clamp(STARTER_PACKS - packsOf('starter'), 0, STARTER_PACKS - 1);
    ST.idx = ST.first;
    ST.step = 'pack';
    if (!openEngine(game, from)) {
        reset();
        return false;
    }
    if (game.vo) {
        try {
            game.vo.preload('packRarity');
        } catch (e) {}
    }
    return true;
}

function stepShop(game) {
    if (ST.nextAt >= 0 && ST.total >= ST.nextAt) {
        ST.nextAt = -1;
        openEngine(game, stackRect(game, 0));
    }
}

function finishShop() {
    const ids = [];
    for (let i = ST.first; i <= Math.min(ST.idx, STARTER_PACKS - 1); i++)
        for (const c of ST.packs[i]) ids.push(c.id);
    ST.result = ids;
    ST.on = false;
}






export function updateStarterInShop(game) {
    if (ST.on && ST.host === 'shop') updateStarter(game);
    if (!ST.on && ST.result) {
        const r = ST.result;
        ST.result = null;
        if (game) game.packDuck = 1;
        return r;
    }
    return null;
}


export function drawStarterInShop(ctx, game, tm) {
    if (!ST.on || ST.host !== 'shop') return;
    const W = (game.view && game.view.w) || 1920,
        H = (game.view && game.view.h) || 1080;
    if (packPhase(game) === 'gone') {
        ctx.fillStyle = 'rgba(6,6,10,0.9)';
        ctx.fillRect(0, 0, W, H);
    }
    drawPack(ctx, W, H, game, tm);
    drawStack(ctx, game, W, H, tm, 1);
}



function safeOf(game) {
    return (game && game.safe) || {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
    };
}

function viewK(game) {
    const v = (game && game.view) || {
        w: 1920,
        h: 1080
    };
    return clamp(Math.min(v.w / 1920, v.h / 1080), 0.62, 1);
}

const RECT = {
    x: 0,
    y: 0,
    w: 0,
    h: 0
};


function fanRect(game, i) {
    const v = game.view || {
        w: 1920,
        h: 1080
    };
    const k = viewK(game);
    const w = PACK_W * k * 0.6,
        h = PACK_H * k * 0.6;
    const n = STARTER_PACKS - ST.first;
    const j = i - ST.first;
    const step = w * 0.78;
    RECT.x = v.w / 2 + (j - (n - 1) / 2) * step - w / 2;
    RECT.y = v.h * 0.6 - h / 2 + Math.abs(j - (n - 1) / 2) * 10 * k;
    RECT.w = w;
    RECT.h = h;
    return RECT;
}


function stackRect(game, slot) {
    const v = game.view || {
        w: 1920,
        h: 1080
    };
    const s = safeOf(game);
    const k = viewK(game);
    const w = PACK_W * k * 0.34,
        h = PACK_H * k * 0.34;
    RECT.x = v.w - s.right - w - 70 * k - slot * 5 * k;
    RECT.y = v.h - s.bottom - h - 56 * k + slot * 5 * k;
    RECT.w = w;
    RECT.h = h;
    return RECT;
}






export function starterStackBox(game, ctx) {
    if (!ST.on || ST.host !== 'range' || (ST.step !== 'pack' && ST.step !== 'collect')) return null;
    const p = game.pack;
    const up = !!(p && p._starter && p.phase !== 'gone');
    const count = Math.max(0, STARTER_PACKS - ST.idx - (up ? 1 : 0));
    if (count <= 0) return null;

    const k = viewK(game);
    const r = stackRect(game, 0);
    const x0 = r.x,
        y0 = r.y,
        right = r.x + r.w,
        bottom = r.y + r.h + (count - 1) * 5 * k;
    let lw = 0;
    if (ctx) {
        ctx.font = font(floorWeight(game, 400), floorPx(game, 22, 12));
        lw = trackedW(ctx, '×' + count, 2);
    }
    const x = Math.min(x0 - (count - 1) * 5 * k, x0 - 18 * k - lw);
    return {
        x,
        y: y0,
        w: right - x,
        h: bottom - y0
    };
}


const CT = {
    x: 0,
    y: 0,
    label: 0,
    size: 0
};

function counterAt(game) {
    const v = game.view || {
        w: 1920,
        h: 1080
    };
    const s = safeOf(game);
    CT.size = floorPx(game, 46, 20);
    CT.label = floorPx(game, 17, 11);
    CT.x = v.w / 2;
    CT.y = s.top + Math.max(40, v.h * 0.045) + CT.label + 10 + CT.size;
    return CT;
}







const GL = {
    x: 0,
    y: 0,
    tw: 0,
    th: 0,
    g: 0,
    cols: 22,
    rows: 2,
    gold: 0,
    sub: 0,
    finale: 0
};

function gridAt(game) {
    const v = game.view || {
        w: 1920,
        h: 1080
    };
    const s = safeOf(game);
    const c = counterAt(game);
    const avail = v.w - s.left - s.right - 120;
    const g = v.w < 1500 ? 4 : 6;
    const tw44 = Math.min(84, Math.floor((avail - 21 * g) / 22));
    const budget = 2 * Math.round(tw44 * (CARD_BOX.h / CARD_BOX.w)) + g;
    const n = Math.max(1, INV_GRID.length);
    let best = null;
    for (let rows = 2; rows <= 8; rows++) {
        const cols = Math.ceil(n / rows);
        const byW = Math.floor((avail - (cols - 1) * g) / cols);
        const byH = Math.round(((budget - (rows - 1) * g) / rows) * (CARD_BOX.w / CARD_BOX.h));
        const tw = Math.min(84, byW, byH);
        if (!best || tw > best.tw) best = {
            rows,
            cols,
            tw
        };
    }
    const tw = best.tw;
    const th = Math.round(tw * (CARD_BOX.h / CARD_BOX.w));
    GL.tw = tw;
    GL.th = th;
    GL.g = g;
    GL.cols = best.cols;
    GL.rows = Math.ceil(n / best.cols);
    GL.x = v.w / 2 - (GL.cols * tw + (GL.cols - 1) * g) / 2;
    GL.y = c.y + Math.round(c.size * 0.55);
    const bottom = GL.y + th * GL.rows + g * (GL.rows - 1);
    GL.gold = bottom + floorPx(game, 26, 13) + 22;
    GL.sub = GL.gold + floorPx(game, 19, 11) + 16;
    GL.finale = GL.sub + 28;
    return GL;
}


export function starterFinaleY(game) {
    return gridAt(game).finale;
}




export function drawStarter(ctx, W, H, game, tm) {
    if (!ST.on || ST.host !== 'range') return;
    const out = ST.step === 'out' ? clamp(1 - ST.t / OUT, 0, 1) : 1;
    const mine = !!(game.pack && game.pack._starter) && packPhase(game) !== 'gone';
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    if (!mine && ST.dim > 0.004) {
        ctx.fillStyle = `rgba(6,6,10,${ST.dim})`;
        ctx.fillRect(0, 0, W, H);
    }
    if (mine) drawPack(ctx, W, H, game, tm);
    ctx.globalAlpha = out;

    if (ST.step === 'gift') drawGift(ctx, game, W, H, tm);
    else if (ST.step === 'pack' || ST.step === 'collect') drawStack(ctx, game, W, H, tm, 1);
    if (ST.step === 'collect') {

        for (const f of ST.flights) drawFlight(ctx, game, f, ST.t, tm);
    }
    if (ST.step === 'grid' || ST.step === 'out') drawGrid(ctx, game, W, H, tm);
    drawCounter(ctx, game);
    drawPackCue(ctx, game, W, tm);
    ctx.globalAlpha = 1;
    ctx.restore();
}

function drawGift(ctx, game, W, H, tm) {
    const u = ST.t;

    const a = clamp(u / 0.3, 0, 1);
    const hy = H * 0.3;
    ctx.globalAlpha = a;
    ctx.fillStyle = '#e8e8f0';
    drawFloored(ctx, game, t('STARTER PACKS'), W / 2, hy, {
        base: 52,
        min: 20,
        weight: 200,
        track: 14,
        maxW: W - 160
    });
    ctx.fillStyle = 'rgba(200,200,210,0.78)';
    const left = STARTER_PACKS - ST.first;
    const sub = ST.first === 0 ?
        t("WE'VE GIVEN YOU 4 PACKS TO START WITH  ·  OPEN THEM") :
        t('{n} PACKS LEFT  ·  OPEN THEM', {
            n: left
        });
    drawFloored(ctx, game, sub, W / 2, hy + floorPx(game, 52, 20) * 0.5 + floorPx(game, 20, 12) + 14, {
        base: 20,
        min: 12,
        weight: 300,
        track: 6,
        maxW: W - 160
    });
    ctx.globalAlpha = 1;


    for (const f of ST.pairFl) drawFlight(ctx, game, f, u, 0);


    for (let i = ST.first; i < STARTER_PACKS; i++) {
        const j = i - ST.first;
        const f = clamp((u - DROP_AT - j * DROP_GAP) / DROP, 0, 1);
        if (f <= 0) continue;
        const e = easeBack(f);
        const r = fanRect(game, i);
        const cx = r.x + r.w / 2,
            cy = r.y + r.h / 2;
        ctx.save();
        ctx.translate(cx, lerp(-r.h, cy, e));
        ctx.rotate((FAN_ROT[j] || 0) * Math.PI / 180);
        drawPackArt(ctx, -r.w / 2, -r.h / 2, r.w, r.h, 'starter', tm + i * 0.4);
        ctx.restore();
    }
}


function drawStack(ctx, game, W, H, tm, a) {

    const p = game.pack;
    const up = !!(p && p._starter && p.phase !== 'gone');
    const count = Math.max(0, STARTER_PACKS - ST.idx - (up ? 1 : 0));
    if (count <= 0) return;

    const slide = ST.host === 'range' && ST.idx === ST.first && ST.step === 'pack' && up ?
        easeOut(clamp((p.total || 0) / 0.45, 0, 1)) : 1;
    const k = viewK(game);
    ctx.globalAlpha *= a;
    for (let s = count - 1; s >= 0; s--) {
        const r = stackRect(game, s);
        let x = r.x,
            y = r.y,
            w = r.w,
            h = r.h,
            rot = 0;
        if (slide < 1) {
            const fr = fanRect(game, ST.idx + 1 + (count - 1 - s));
            x = lerp(fr.x, r.x, slide);
            y = lerp(fr.y, r.y, slide);
            w = lerp(fr.w, r.w, slide);
            h = lerp(fr.h, r.h, slide);
            rot = (1 - slide) * (FAN_ROT[ST.idx + 1 + (count - 1 - s) - ST.first] || 0);
        }
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        if (rot) ctx.rotate(rot * Math.PI / 180);
        drawPackArt(ctx, -w / 2, -h / 2, w, h, 'starter', tm, NO_MARK);
        ctx.restore();
    }
    if (slide >= 1) {
        const r = stackRect(game, 0);
        ctx.fillStyle = 'rgba(232,232,240,0.9)';
        ctx.font = font(floorWeight(game, 400), floorPx(game, 22, 12));
        tracked(ctx, '×' + count, r.x - 18 * k, r.y + r.h / 2 + 8, 2, 'right');
    }
}
const NO_MARK = {
    mark: false
};


function drawFlight(ctx, game, f, now, tm) {
    if (!f.on || f.landed || !f.card) return;
    const u = clamp((now - f.at) / f.dur, 0, 1);
    const c = counterAt(game);
    const e = ease3(u);
    const x1 = c.x,
        y1 = c.y - c.size * 0.35;
    const cxp = lerp(f.x0, x1, 0.5),
        cyp = Math.min(f.y0, y1) - 120;
    const x = (1 - e) * (1 - e) * f.x0 + 2 * (1 - e) * e * cxp + e * e * x1;
    const y = (1 - e) * (1 - e) * f.y0 + 2 * (1 - e) * e * cyp + e * e * y1;

    const peak = ST.step === 'gift' ? Math.max(f.s0 * 2.2, 0.32) : f.s0;
    const s = ST.step === 'gift' ?
        (u < 0.35 ? lerp(f.s0, peak, easeOut(u / 0.35)) : lerp(peak, 0.1, ease3((u - 0.35) / 0.65))) :
        lerp(f.s0, 0.1, e);
    const rgb = rarityRgb(f.card.rarity);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((1 - e) * e * 0.5);
    ctx.scale(s, s);
    ctx.globalAlpha *= clamp((1 - u) * 6, 0, 1);
    ctx.translate(-CARD_BOX.w / 2, -CARD_BOX.h / 2);
    try {
        drawCardFace(ctx, f.card, `rgb(${rgb})`, rgb, tm);
    } catch (e2) {}
    ctx.restore();
}

function drawCounter(ctx, game) {
    const c = counterAt(game);
    const a0 = ctx.globalAlpha;
    const appear = ST.step === 'gift' ? clamp(ST.t / 0.25, 0, 1) : 1;
    ctx.globalAlpha = a0 * appear;
    ctx.fillStyle = 'rgba(200,200,210,0.75)';
    ctx.font = font(floorWeight(game, 300), c.label);
    tracked(ctx, t('YOUR CARDS'), c.x, c.y - c.size - 8, 8);
    const pop = ST.pop;
    ctx.save();
    ctx.translate(c.x, c.y - c.size * 0.35);
    ctx.scale(1 + 0.22 * pop, 1 + 0.22 * pop);
    ctx.fillStyle = pop > 0.02 ? `rgb(${mix(ST.popRgb, pop)})` : '#e8e8f0';
    ctx.font = font(floorWeight(game, 200), c.size);
    tracked(ctx, `${ST.shown} / ${TOTAL_CARDS}`, 0, c.size * 0.35, 4);
    ctx.restore();
    ctx.globalAlpha = a0;
}









function drawPackCue(ctx, game, W, tm) {
    const q = ST.cue;
    ST.cueBox = null;
    if (ST.host !== 'range' || q.grow <= 0 || q.a <= 0.01) return;
    const c = counterAt(game);
    const b = packBox(game);
    const k = b.k;

    ctx.font = font(floorWeight(game, 200), c.size);
    const nw = trackedW(ctx, `${ST.shown} / ${TOTAL_CARDS}`, 4);

    const p = game.pack;
    ctx.font = font(300, 24 * k);
    const tw = p && p.title ? Math.min(W - 60 * k, trackedW(ctx, p.title, 8 * k)) : 0;
    const lw = floorPx(game, 3, 2);
    const x0 = c.x + nw / 2 + 16 * k,
        y0 = c.y - c.size * 0.35;
    const x3 = b.x + b.w + 12 * k + lw,
        y3 = b.y + b.h * 0.18;
    const s = safeOf(game);
    const xr = Math.min(W - s.right - 16 - lw, Math.max(x0 + 60 * k, b.x + b.w + 90 * k, W / 2 + tw / 2 + 70 * k));
    const y2 = y3 - 30 * k;

    const g = easeOut(q.grow);
    const n = Math.max(2, Math.round(28 * g));
    ctx.save();
    ctx.globalAlpha *= q.a * (0.82 + 0.12 * Math.sin(tm * 3.4));
    ctx.strokeStyle = `rgb(${EMBER})`;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const pts = [];
    let px = x0,
        py = y0,
        lx = x0,
        ly = y0;
    for (let i = 0; i <= n; i++) {
        const u = (i / n) * g;
        const v = 1 - u;
        const x = v * v * v * x0 + 3 * v * v * u * xr + 3 * v * u * u * xr + u * u * u * x3;
        const y = v * v * v * y0 + 3 * v * v * u * y0 + 3 * v * u * u * y2 + u * u * u * y3;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        lx = px;
        ly = py;
        px = x;
        py = y;
        pts.push(x, y);
    }
    ctx.stroke();

    const head = clamp((q.grow - 0.7) / 0.3, 0, 1);
    if (head > 0) {
        const ang = Math.atan2(py - ly, px - lx);
        const hl = Math.max(12 * k, lw * 4) * head;
        ctx.beginPath();
        ctx.moveTo(px + Math.cos(ang + 2.5) * hl, py + Math.sin(ang + 2.5) * hl);
        ctx.lineTo(px, py);
        ctx.lineTo(px + Math.cos(ang - 2.5) * hl, py + Math.sin(ang - 2.5) * hl);
        ctx.stroke();
    }
    ctx.restore();
    ST.cueBox = {
        pts,
        tipX: px,
        tipY: py,
        lw,
        title: {
            x: W / 2 - tw / 2,
            y: b.y - 44 * k - 24 * k,
            w: tw,
            h: 30 * k
        },
        num: {
            x: c.x - nw / 2,
            y: c.y - c.size,
            w: nw,
            h: c.size * 1.1
        },
        box: {
            x: b.x,
            y: b.y,
            w: b.w,
            h: b.h
        }
    };
}


function trackedW(ctx, text, tracking) {
    const chars = glyphs(String(text));
    let w = 0;
    for (const ch of chars) w += charW(ctx, ch) + tracking;
    return Math.max(0, w - tracking);
}
const EMBER = '255,178,87';

const STARTER_SET = new Set(STARTER_CARDS);

function drawGrid(ctx, game, W, H, tm) {
    const L = gridAt(game);
    const c = counterAt(game);
    const u = ST.step === 'grid' ? ST.t : 10;
    const pair = ST.pairCards ? ST.pairCards.map((d) => d.id) : [];
    const a0 = ctx.globalAlpha;

    const gap = TILE_GAP * 44 / Math.max(44, INV_GRID.length);
    for (let i = 0; i < INV_GRID.length; i++) {
        const card = INV_GRID[i];
        const f = clamp((u - i * gap) / TILE_FLY, 0, 1);
        if (f <= 0) continue;
        const e = easeBack(f);
        const col = i % L.cols,
            row = (i / L.cols) | 0;
        const tx = L.x + col * (L.tw + L.g),
            ty = L.y + row * (L.th + L.g);
        const x = lerp(c.x - L.tw / 2, tx, e),
            y = lerp(c.y - c.size * 0.35 - L.th / 2, ty, e);
        const sc = lerp(0.3, 1, e);
        const lit = STARTER_SET.has(card.id);

        const g = lit && pair.indexOf(card.id) === -1 ? clamp(1 - Math.abs(u - GLINT_AT - (i % 11) * 0.02) / 0.18, 0, 1) : 0;
        ctx.globalAlpha = a0 * clamp(f * 3, 0, 1);
        ctx.save();
        ctx.translate(x + L.tw / 2, y + L.th / 2);
        ctx.scale(sc, sc);
        miniCard(ctx, card, -L.tw / 2, -L.th / 2, L.tw, L.th, lit ? 1 : 0, false, tm, g);
        ctx.restore();
    }

    const la = clamp((u - LINES_AT) / 0.3, 0, 1);
    if (la > 0.01) {
        ctx.globalAlpha = a0 * la;
        ctx.fillStyle = '#ffd166';
        drawFloored(ctx, game, t('{n} MORE TO COLLECT', {
            n: TOTAL_CARDS - STARTER_CARDS.length
        }), W / 2, L.gold, {
            base: 26,
            min: 13,
            weight: 400,
            track: 10,
            maxW: W - 160
        });
        ctx.fillStyle = 'rgba(200,200,210,0.8)';
        drawFloored(ctx, game, t('WIN COINS IN MATCHES  ·  BUY PACKS IN THE SHOP'), W / 2, L.sub, {
            base: 19,
            min: 11,
            weight: 300,
            track: 6,
            maxW: W - 160
        });
    }
    ctx.globalAlpha = a0;
}




function mix(rgb, k) {
    const p = String(rgb).split(',');
    const r = Math.round(lerp(232, +p[0] || 232, k));
    const g = Math.round(lerp(232, +p[1] || 232, k));
    const b = Math.round(lerp(240, +p[2] || 240, k));
    return `${r},${g},${b}`;
}

function ease3(x) {
    const v = clamp(x, 0, 1);
    return v * v * (3 - 2 * v);
}

function easeOut(x) {
    return 1 - Math.pow(1 - clamp(x, 0, 1), 3);
}

function easeBack(x) {
    const v = clamp(x, 0, 1);
    const c1 = 1.70158,
        c3 = c1 + 1;
    return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2);
}


export function _starterState() {
    return ST;
}
export function resetStarter() {
    saveSet(KEY, '');
    reset();
}
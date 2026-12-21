/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




























import {
    PACKS,
    packById,
    cardOdds,
    rarityOdds,
    newCardChance,
    buyPack,
    canAfford,
    openStoredPack,
    sellDupes,
    RARITIES,
    POOL,
    missingOf,
    openLines,
    packLocked,
    packLevel,
    playerLevel,
    grantPack,
} from './cardshop.js';
import {
    drawPackLock,
    preloadLockArt,
    lockVeil,
    POP,
    BREAK_DUR
} from './packlock.js';
import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    preloadLineArt,
    drawLineEmblem
} from './cardback.js';
import {
    packsOf,
    packsOpened,
    ownedCount,
    TOTAL_CARDS,
    copiesOf
} from './unlocks.js';
import {
    openPack,
    updatePack,
    packBusy,
    drawPackArt,
    TIER_ART,
    rarityRgb,
    PACK_W,
    PACK_H
} from './cardpack.js';
import {
    cardById
} from '../combat/cards.js';
import {
    drawCardFace,
    tracked,
    CARD_BOX,
    FACE_READ_CSS
} from './cardpick.js';
import {
    cardImage,
    preloadCardArt
} from '../render/cardimg.js';
import {
    getCoins
} from './progression.js';
import {
    font,
    floorPx,
    cssScale,
    splitName,
    readingK
} from './uitheme.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    uiCompact
} from './device.js';
import {
    addHit,
    hoverIdx,
    hoverMovedIdx,
    clickIdx,
    consumeClick,
    rectOf
} from './pointer.js';
import {
    payout
} from './payout.js';
import {
    clamp
} from '../shared.js';
import {
    track
} from '../analytics.js';
import {
    t,
    tBreaks,
    upper,
    N_
} from '../i18n.js';
import {
    fitFont,
    coinIcon,
    split2
} from './rewards.js';
import {
    adBlockText
} from './adrules.js';
import {
    offerCoins
} from './coinoffer.js';
import {
    adBlocked
} from '../ads/ads.js';
import {
    adPackOn,
    adPackState,
    adPackTier,
    adPackNext,
    adPackLoading,
    adPackWatch,
    adPackLadder,
    adLadder,
} from './adpack.js';

const COIN = '#f2c443';
const INK = '#e8e8f0';
const LOCK_INK = '#f6d47e';
const RARITY_LABEL = {
    common: N_('COMMON'),
    uncommon: N_('UNCOMMON'),
    rare: N_('RARE')
};

const LAYOUT = {
    desktop: {
        packW: 240,
        gap: 96,
        shelfY: 300,
        collX: 130,
        collY: 236,
        collSize: 20,
        nameDY: 44,
        name2: [-9, 8],
        nameSize: 22,
        priceDY: 80,
        priceSize: 22,
        newDY: 112,
        newSize: 15,
        buyDY: 158,
        buyW: 220,
        buyH: 50,
        oddsDY: 214,
        oddsSize: 15,
        tagDY: -26,
        arrowDX: 84,
        arrowR: 26,

        ox: 140,
        oy: 150,
        ow: 1640,
        oh: 810,
        prevW: 400,
        headY: 58,
        headSize: 30,
        splitY: 100,
        splitSize: 17,
        newY: 146,
        newSize2: 26,
        colY: 200,
        rowY: 228,
        rowH: 36,
        rowSize: 15,
    },
    compact: {
        packW: 150,
        gap: 52,
        shelfY: 176,
        collX: 36,
        collY: 148,
        collSize: 15,
        nameDY: 30,
        name2: [-9, 8],
        nameSize: 16,
        priceDY: 56,
        priceSize: 17,
        newDY: 78,
        newSize: 12,
        buyDY: 110,
        buyW: 150,
        buyH: 40,
        oddsDY: 150,
        oddsSize: 12,
        tagDY: -18,
        arrowDX: 50,
        arrowR: 19,
        ox: 20,
        oy: 76,
        ow: 1240,
        oh: 586,
        prevW: 250,
        headY: 42,
        headSize: 22,
        splitY: 72,
        splitSize: 13,
        newY: 104,
        newSize2: 18,
        colY: 140,
        rowY: 160,
        rowH: 26,
        rowSize: 12,
    },
};
let L = LAYOUT.desktop;
let LC = null;







function fit(game) {
    const base = uiCompact() ? LAYOUT.compact : LAYOUT.desktop;
    const small = floorPx(game, base.newSize, 9);
    const split = floorPx(game, base.splitSize - 2, 9);
    if (small === base.newSize && split === base.splitSize - 2) {
        L = base;
        return;
    }
    const phone = readingK() > 1 && base === LAYOUT.compact;
    const view = (game && game.view) || {
        w: 1280,
        h: 720
    };
    const most = Math.max(4, ...((S.pages || []).map((p) => p.length)));
    if (!LC || LC.base !== base || LC.small !== small || LC.split !== split || LC.phone !== phone ||
        (phone && (LC.vw !== view.w || LC.vh !== view.h || LC.most !== most))) {
        if (phone) {
            LC = phoneLayout(game, base, small, split, view, most);
            L = LC;
            return;
        }
        const ox = Math.min(base.ox, 40);
        LC = Object.assign({}, base, {
            newSize: small,
            oddsSize: Math.max(base.oddsSize, small),
            splitSize: Math.max(base.splitSize, split + 2),
            ox,
            ow: base.ow + 2 * (base.ox - ox),
            small,
            split,
            base,
            phone: false,
        });
    }
    L = LC;
}









function phoneLayout(game, base, small, split, view, most) {
    const ox = Math.min(base.ox, 40);
    const f = Math.max(small, floorPx(game, base.nameSize, 9), floorPx(game, base.priceSize, 9));
    const step = Math.round(f * 1.3);
    const nameDY = Math.round(f * 1.3);
    const n2 = Math.round(f * 0.58);
    const priceDY = nameDY + n2 + step;
    const newDY = priceDY + Math.round(step * 1.5);
    const buyH = Math.max(base.buyH, Math.round(f * 1.9));
    const buyDY = newDY + Math.round(f * 0.55) + 8 + buyH / 2;
    const oddsDY = buyDY + buyH / 2 + 8 + f;





    const shelfY = base.shelfY - 4;
    const room = view.h - 118 - 36 - 10 - shelfY - oddsDY - Math.round(f * 0.4);
    const packW = Math.max(84, Math.min(124, Math.floor(room / (PACK_H / PACK_W))));
    const gap = Math.max(150, Math.min(240, Math.floor((view.w * 0.8 - most * packW) / Math.max(1, most - 1))));
    return Object.assign({}, base, {
        packW,
        gap,
        shelfY,
        vw: view.w,
        vh: view.h,
        most,
        nameDY,
        name2: [-n2, n2],
        nameSize: f,
        priceDY,
        priceSize: f,
        newDY,
        newSize: f,
        buyDY,
        buyH,
        oddsDY,
        oddsSize: f,
        collSize: Math.max(base.collSize, small),
        splitSize: Math.max(base.splitSize, split + 2),
        ox,
        ow: base.ow + 2 * (base.ox - ox),
        small: f,
        split,
        base,
        phone: true,
    });
}






function fitL(ctx, text, maxW, spacing, weight, size, min = 1) {
    ctx.font = font(weight, size);
    const n = glyphs(text).length;

    const room = n > 1 ? (maxW - glyphW(ctx, text)) / (n - 1) - 0.01 : spacing;
    const sp = Math.max(min, Math.min(spacing, room));
    fitFont(ctx, text, maxW, sp, weight, size);
    return sp;
}

const S = {
    sel: 0,
    lastSel: -1,
    lift: new Float32Array(16),
    tilt: new Float32Array(16),
    all: PACKS,
    pages: [PACKS],
    page: 0,
    slide: 0,
    lines: [],


    shake: new Float32Array(16).fill(9),
    brk: new Float32Array(16).fill(NaN),
    brkFx: new Uint8Array(16),
    want: false,
    odds: '',
    oddsCol: 0,
    oddsRow: 0,
    oddsLast: '',
    prevMY: 0,
    rows: null,
    rowsKey: '',



    rest: false,
    t: 0,
};

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}

const VEIL_O = {
    veil: 0
};
const LOCK_O = {
    tm: 0,
    shake: 9,
    brk: NaN,
    rgb: ''
};



const PAGE_NAME = [N_('CLASSIC PACKS'), N_('THEME PACKS')];

export const LINE_TAG = {
    stack: N_('STACK  ·  UPGRADES THAT BUILD ON A CARD YOU OWN'),
    curses: N_('CURSES  ·  CARDS THAT MAKE YOUR RIVAL WORSE'),
    mobility: N_('MOBILITY  ·  NEW WAYS TO RUN, JUMP AND DASH'),
    gamble: N_('GAMBLE  ·  CARDS THAT ROLL: A BIG WIN OR A MISS'),
};




const AD_SLOT = {
    id: 'ad',
    ad: 'pack',
    name: N_('FREE PACK'),
    price: 0
};


function buildShelf() {
    const lines = openLines();
    const classic = adPackOn() ? [...PACKS, AD_SLOT] : PACKS;
    const themes = lines;
    S.lines = lines;
    S.pages = lines.length ? [classic, themes] : [classic];
    S.all = S.pages.flat();
    for (const p of lines) preloadLineArt(p.line);
}

function pageStart(p) {
    let n = 0;
    for (let q = 0; q < p; q++) n += S.pages[q].length;
    return n;
}

function pageOf(i) {
    for (let p = 0, n = 0; p < S.pages.length; p++) {
        n += S.pages[p].length;
        if (i < n) return p;
    }
    return S.pages.length - 1;
}



const THEME_KEY = 'br_theme';
let theme = null;

function themeState() {
    if (!theme) {
        const o = saveGetJson(THEME_KEY, null);
        theme = {
            seen: !!(o && o.seen),
            open: o && Array.isArray(o.open) ? o.open.filter((x) => typeof x === 'string') : [],
        };
    }
    return theme;
}


function themeWants() {
    if (S.pages.length < 2) return false;
    const st = themeState();
    if (!st.seen) return true;
    for (const p of S.lines)
        if (!packLocked(p.id) && st.open.indexOf(p.line) === -1) return true;
    return false;
}


function visitTheme() {
    const st = themeState();
    let dirty = !st.seen,
        k = 0;
    st.seen = true;
    for (let i = pageStart(1); i < S.all.length; i++) {
        const pk = S.all[i];
        if (pk.ad || packLocked(pk.id) || st.open.indexOf(pk.line) !== -1) continue;
        st.open.push(pk.line);
        S.brk[i] = -0.3 - 0.35 * k++;
        S.brkFx[i] = 0;
        dirty = true;
    }
    if (dirty) saveSetJson(THEME_KEY, st);
}


function tryLocked(game, i, say) {
    S.shake[i] = 0;
    sfx(game, 'reload', {
        rate: 1.25,
        gain: 0.8
    });
    if (say) say(t('REACH LEVEL {n} TO UNLOCK IT', {
        n: packLevel(S.all[i].id)
    }), false);
}


function rowHalf(p) {
    const n = S.pages[p].length;
    return (n * L.packW + (n - 1) * L.gap) / 2;
}


const RECT = {
    x: 0,
    y: 0,
    w: 0,
    h: 0
};

function shelfRect(W, i) {
    const p = pageOf(i);
    const w = L.packW,
        h = w * (PACK_H / PACK_W);
    RECT.x = W / 2 - rowHalf(p) + (i - pageStart(p)) * (w + L.gap) + (p - S.slide) * W;
    RECT.y = L.shelfY;
    RECT.w = w;
    RECT.h = h;
    return RECT;
}










export function showPack(game, res, o = {}) {
    const tier = res.tier;
    const pk = packById(tier);
    const free = packsOf(tier);
    const from = o.from ? {
        x: o.from.x,
        y: o.from.y,
        w: o.from.w,
        h: o.from.h
    } : null;
    const gift = !!o.gift;
    openPack(game, res.card, {
        tier,
        actions: 'shop',
        price: pk ? pk.price : 0,
        track: false,
        from,
        info: {
            dupe: res.dupe,
            copies: res.copies,
            owned: res.owned,
            total: res.total,
            sell: res.sell
        },
        canAgain: () => packsOf(tier) > 0 || canAfford(tier),
        againText: free > 0 ? t('OPEN NEXT  ·  {n} FREE', {
            n: free
        }) : '',
        onAction: (a, g, p) => onPackAction(a, g, p, res, o.say),


        gift,
        noAgain: gift,
        title: gift ? t('A GIFT FOR YOU') : '',
        onOpen: gift ? () => {
            try {
                track('gift', {
                    s: 'open',
                    tier,
                    card: res.id || '',
                    rarity: res.rarity || '',
                    new: res.dupe ? 0 : 1
                });
            } catch (e) {}
        } : null,
    });
}


export const GIFT_TIER = 'super';






export const GIFT_CARD = 'drillAmmo';










export function showGift(game, say, from = '', preview = false) {
    if (!grantPack(GIFT_TIER)) return false;
    const pick = preview || copiesOf(GIFT_CARD) === 0 ? GIFT_CARD : '';
    const res = packBusy(game) ? null : openStoredPack(GIFT_TIER, Math.random, 'gift', pick);
    if (!res || !res.ok) {
        try {
            track('gift', {
                s: 'stored',
                from,
                tier: GIFT_TIER
            });
        } catch (e) {}
        return true;
    }
    showPack(game, res, {
        say,
        gift: true
    });
    try {
        track('gift', {
            s: 'show',
            from,
            tier: GIFT_TIER
        });
    } catch (e) {}
    return true;
}

function onPackAction(a, game, p, res, say) {
    const tier = res.tier;
    if (a === 'again') {
        const next = packsOf(tier) > 0 ? openStoredPack(tier) : buyPack(tier);
        if (next && next.ok) {
            if (next.price > 0) sfx(game, 'coin', {
                rate: 1.05
            });
            showPack(game, next, {
                say
            });
        }
        return 0;
    }
    if (a === 'sell') {
        const got = sellDupes(res.id, 1);
        if (got > 0 && p.info) p.info.copies = Math.max(1, (p.info.copies | 0) - 1);
        if (got > 0) {

            const r = rectOf('packsell', 0);
            payout({
                coins: got,
                from: 'sell',
                small: true,
                origin: r ? {
                    x: r.x + r.w / 2,
                    y: r.y + r.h / 2,
                    top: r.y
                } : null
            });
        }
        return got;
    }
    if (a === 'poor') {
        const pk = packById(tier);
        if (say && pk) say(t('NEED {n} MORE COINS', {
            n: Math.max(0, pk.price - getCoins())
        }), true);

        if (pk) offerCoins(game, pk.price - getCoins());
        return 0;
    }
    return 0;
}


function buyOrOpen(game, i, W, say) {
    const pk = S.all[i];
    if (pk.ad) {
        adPackWatch(game, say);
        return;
    }
    if (packLocked(pk.id)) {
        tryLocked(game, i, say);
        return;
    }
    const free = packsOf(pk.id) > 0;
    const res = free ? openStoredPack(pk.id) : buyPack(pk.id);
    if (!res || !res.ok) {
        if (res && res.why === 'poor') {
            sfx(game, 'dryFire');
            say(t('NEED {n} MORE COINS  ·  WIN MATCHES TO EARN COINS', {
                n: Math.max(0, pk.price - getCoins())
            }), true);
            offerCoins(game, pk.price - getCoins());
        }
        return;
    }
    if (!free) sfx(game, 'coin');
    showPack(game, res, {
        from: shelfRect(W, i),
        say
    });
}




function oddsCols(tier) {
    const key = tier + '|' + ownedCount();
    if (S.rowsKey === key && S.rows) return S.rows;
    const rows = cardOdds(tier);
    const cols = [];
    for (const r of RARITIES) {
        const list = rows.filter((x) => x.rarity === r).map((x) => ({ ...x,
            card: cardById(x.id)
        }));

        list.sort((a, b) => (a.owned - b.owned) || (b.p - a.p));
        if (list.length) cols.push({
            r,
            rows: list
        });
    }
    S.rows = cols;
    S.rowsKey = key;
    return cols;
}

function openOdds(game, tier) {
    S.odds = tier;
    S.oddsCol = 0;
    S.oddsRow = 0;
    S.oddsTop = [];
    S.rowsKey = '';
    preloadCardArt();
    sfx(game, 'cardHover', {
        rate: 1.1
    });
    try {
        track('odds_view', {
            tier
        });
    } catch (e) {}
}

function closeOdds(game) {
    S.odds = '';
    sfx(game, 'cardHover', {
        rate: 0.9
    });
}

function updateOdds(game) {
    const inp = game.input && game.input.players && game.input.players[0];
    const typed = (game.input && game.input.typedFrame) || [];
    if (typed.includes('Backspace') || typed.includes('v') || typed.includes('V') ||
        clickIdx(game, 'oddsx') >= 0 || clickIdx(game, 'oddsbg') >= 0) {
        consumeClick(game);
        closeOdds(game);
        return;
    }
    const cols = oddsCols(S.odds);
    if (!cols.length) return;
    if (inp && inp.leftPressed) S.oddsCol = (S.oddsCol + cols.length - 1) % cols.length;
    if (inp && inp.rightPressed) S.oddsCol = (S.oddsCol + 1) % cols.length;
    S.oddsCol = clamp(S.oddsCol, 0, cols.length - 1);
    const n = cols[S.oddsCol].rows.length;
    const my = inp ? (inp.moveY || 0) : 0;
    const dir = my > 0.5 ? 1 : my < -0.5 ? -1 : 0;
    if (dir && dir !== S.prevMY) S.oddsRow = (S.oddsRow + dir + n) % n;
    S.prevMY = dir;
    S.oddsRow = clamp(S.oddsRow, 0, n - 1);
    const hov = hoverMovedIdx(game, 'oddsrow');
    if (hov >= 0) {
        S.oddsCol = hov >> 8;
        S.oddsRow = hov & 255;
    }
    const click = clickIdx(game, 'oddsrow');
    if (click >= 0) {
        S.oddsCol = click >> 8;
        S.oddsRow = click & 255;
        consumeClick(game);
    }


    const m = cols[S.oddsCol].rows.length,
        V = Math.max(1, S.oddsV || m);
    const tops = S.oddsTop || (S.oddsTop = []);
    let top = tops[S.oddsCol] | 0;
    const wheel = (game.input && game.input.wheelFrame) || 0;
    if (wheel && m > V) {
        top = clamp(top + Math.sign(wheel) * Math.max(1, Math.round(Math.abs(wheel) / 40)), 0, m - V);
        S.oddsRow = clamp(S.oddsRow, top, top + V - 1);
    }
    if (S.oddsRow < top) top = S.oddsRow;
    if (S.oddsRow > top + V - 1) top = S.oddsRow - V + 1;
    tops[S.oddsCol] = clamp(top, 0, Math.max(0, m - V));
}


export function wantThemePage() {
    S.wantTheme = true;
}



export function _forgetTheme() {
    theme = null;
}



export const cardsTab = {

    page() {
        return S.page | 0;
    },

    enter() {
        fit(null);
        S.odds = '';
        S.lastSel = -1;
        adPackLadder.close();
        buildShelf();
        preloadLockArt();
        S.shake.fill(9);
        S.brk.fill(NaN);
        S.rest = false;

        S.sel = 0;
        for (let i = 0; i < S.all.length; i++)
            if (packsOf(S.all[i].id) > 0) {
                S.sel = i;
                break;
            }

        if (S.wantTheme) {
            S.wantTheme = false;
            if (S.pages.length > 1) S.sel = pageStart(1);
        }
        S.page = S.slide = pageOf(S.sel);
        S.want = themeWants();
        preloadCardArt();
    },


    busy(game) {
        return packBusy(game) || !!S.odds || adPackLadder.busy();
    },

    oddsOpen() {
        return !!S.odds;
    },


    update(game, say, goInv) {
        fit(game);
        if (packBusy(game)) {
            updatePack(game);




            if (!packBusy(game)) S.rest = true;
            return;
        }
        if (adPackLadder.busy()) {
            adPackLadder.update(game, say, (tier) => openFree(game, tier, say));
            return;
        }
        if (S.odds) {
            updateOdds(game);
            return;
        }
        const inp = game.input && game.input.players && game.input.players[0];
        const typed = (game.input && game.input.typedFrame) || [];
        const W = (game.view && game.view.w) || 1920;
        const n = S.all.length;
        if (S.rest && inp && (inp.leftPressed || inp.rightPressed)) {

            S.rest = false;
            sfx(game, 'cardHover', {
                gain: 0.6,
                rate: 0.9 + 0.08 * S.sel
            });
        } else {
            if (inp && inp.leftPressed) S.sel = (S.sel + n - 1) % n;
            if (inp && inp.rightPressed) S.sel = (S.sel + 1) % n;
        }
        const hov = hoverMovedIdx(game, 'cpack');
        if (hov >= 0) {
            S.sel = hov;
            S.rest = false;
        }
        const hovB = hoverMovedIdx(game, 'cbuy');
        if (hovB >= 0) {
            S.sel = hovB;
            S.rest = false;
        }
        const click = clickIdx(game, 'cpack');
        if (click >= 0) {
            S.sel = click;
            S.rest = false;
        }
        if (click >= 0 && !S.all[click].ad && packLocked(S.all[click].id)) tryLocked(game, click, say);

        const pg = clickIdx(game, 'cpage');
        if (pg >= 0 && pg < S.pages.length) {
            consumeClick(game);
            if (pg !== S.page) S.sel = pageStart(pg);
            S.rest = false;
        }
        S.page = pageOf(S.sel);
        if (S.page === 1 && Math.abs(S.slide - 1) < 0.05) visitTheme();
        S.want = themeWants();
        if (S.sel !== S.lastSel) {
            if (S.lastSel >= 0) sfx(game, 'cardHover', {
                gain: 0.6,
                rate: 0.9 + 0.08 * S.sel
            });
            S.lastSel = S.sel;
        }
        if (clickIdx(game, 'ccoll') >= 0) {
            consumeClick(game);
            if (goInv) goInv();
            return;
        }
        const odds = clickIdx(game, 'codds');
        if (odds >= 0) {
            consumeClick(game);
            openOdds(game, S.all[odds].id);
            return;
        }
        if ((typed.includes('v') || typed.includes('V')) && !S.all[S.sel].ad) {
            openOdds(game, S.all[S.sel].id);
            return;
        }
        const buy = clickIdx(game, 'cbuy');
        if (buy >= 0) {
            consumeClick(game);
            S.sel = buy;
            S.rest = false;
            buyOrOpen(game, buy, W, say);
            return;
        }
        if (inp && inp.confirmPressed && click < 0 && pg < 0 && !S.rest) buyOrOpen(game, S.sel, W, say);
    },

    render(game, ctx, H0) {
        fit(game);
        const W = (game.view && game.view.w) || 1920;
        const H = (game.view && game.view.h) || 1080;
        const rdt = (game.time && game.time.realDt) || 0;
        S.t += rdt;
        const now = H0.t;
        const coins = H0.coins;
        const busy = packBusy(game);
        const firstTime = packsOpened() === 0;

        drawCollectionLine(ctx, W, collLimit(ctx, W, firstTime));


        S.slide += (S.page - S.slide) * (1 - Math.exp(-rdt * 9));
        if (Math.abs(S.page - S.slide) < 0.001) S.slide = S.page;
        const ptr = game.input && game.input.pointer;

        for (let i = 0; i < S.all.length; i++) {
            if (S.shake[i] < 9) S.shake[i] = Math.min(9, S.shake[i] + rdt);
            if (S.brk[i] === S.brk[i]) {
                S.brk[i] += rdt;
                if (S.brk[i] >= POP && !S.brkFx[i]) {
                    S.brkFx[i] = 1;
                    sfx(game, 'parry', {
                        rate: 0.8
                    });
                    sfx(game, 'levelUp', {
                        rate: 1.3,
                        gain: 0.6
                    });
                }
                if (S.brk[i] >= BREAK_DUR) S.brk[i] = NaN;
            }
        }
        if (S.pages.length > 1) drawPageSwitch(ctx, game, W);
        for (let i = 0; i < S.all.length; i++) {
            const pk = S.all[i];
            const r = shelfRect(W, i);
            const hov = !busy && !S.odds && (hoverIdx(game, 'cpack') === i || hoverIdx(game, 'cbuy') === i);
            const on = (i === S.sel && !S.rest) || hov;
            const k = 1 - Math.exp(-rdt * 14);
            S.lift[i] += ((on ? 1 : 0) - S.lift[i]) * k;
            const tiltTo = hov && ptr && ptr.seen ? clamp((ptr.x - (r.x + r.w / 2)) / r.w, -0.5, 0.5) * 0.08 : 0;
            S.tilt[i] += (tiltTo - S.tilt[i]) * k;
            if (r.x > W + L.gap || r.x + r.w < -L.gap) continue;
            ctx.save();
            ctx.globalAlpha = clamp(1.25 - Math.abs(pageOf(i) - S.slide) * 1.5, 0, 1);
            if (pk.ad) drawAdSlot(ctx, game, i, r, now, on);
            else drawShelfPack(ctx, game, pk, i, r, now, coins, firstTime && i === 0, on);
            ctx.restore();
        }
        if (S.pages.length > 1) drawPageArrows(ctx, game, W, now);


        const r0 = shelfRect(W, 0);
        const lineY = r0.y + r0.h + L.oddsDY + (uiCompact() ? 40 : 62);
        if (lineY < H - 150) {
            ctx.fillStyle = 'rgba(200,200,210,0.62)';
            const cur = S.all[S.sel];
            let why;
            if (S.page > 0 && cur && LINE_TAG[cur.line]) {
                why = t(LINE_TAG[cur.line]);
                ctx.fillStyle = `rgba(${TIER_ART[cur.id].ink},0.85)`;
            } else if (cur && cur.ad) {
                why = t('ONE FREE PACK EVERY MATCH  ·  EACH EXTRA AD GIVES ONE MORE PACK');
            } else {
                why = missingOf('common') + missingOf('uncommon') + missingOf('rare') === 0 ?
                    t('YOU HAVE EVERY CARD  ·  DUPLICATES SELL IN INVENTORY') :
                    t('ONE CARD A PACK  ·  PRICIER PACKS, BETTER LUCK  ·  DUPLICATES SELL IN INVENTORY');
            }
            const px = uiCompact() ? 13 : 16;
            if (L.small) {



                const lpx = Math.max(px, L.small);
                const sp = fitL(ctx, why, W - 200, 4, 300, lpx);
                const two = fontPx(ctx) < lpx ? cutAtDot(ctx, why) || splitName(ctx, why, 0) : null;
                if (two) {
                    for (const [k, part] of two.entries()) {
                        tracked(ctx, part, W / 2, lineY + k * Math.round(lpx * 1.3), fitL(ctx, part, W - 200, 4, 300, lpx));
                    }
                } else tracked(ctx, why, W / 2, lineY, sp);
            } else {
                fitFont(ctx, why, W - 200, 4, 300, px);
                tracked(ctx, why, W / 2, lineY, 4);
            }
        }

        adPackLadder.render(ctx, game, W, H, now);
    },


    renderOver(game, ctx, now) {
        if (!S.odds) return;
        const W = (game.view && game.view.w) || 1920;
        const H = (game.view && game.view.h) || 1080;
        drawOdds(ctx, game, W, H, now);
    },
};


function openFree(game, tier, say) {
    const res = openStoredPack(tier);
    if (res && res.ok) showPack(game, res, {
        say
    });
}


function pillText(pk, startHere) {
    const free = packsOf(pk.id);
    return free > 0 ? t('{n} FREE', {
        n: free
    }) : startHere ? t('START HERE') : '';
}






function collLimit(ctx, W, firstTime) {
    if (!uiCompact()) return Infinity;
    const i = pageStart(S.page);
    const pk = S.all[i];
    const pill = pk && !pk.ad ? pillText(pk, firstTime && i === 0) : '';
    if (!pill) return Infinity;
    const r = shelfRect(W, i);
    ctx.font = font(700, L.newSize);
    return r.x + r.w / 2 - (measure(ctx, pill, 3) + 28) / 2 - 14;
}


function cutAtCount(text) {
    const s = String(text);
    const at = s.search(/\d/);
    const head = at > 0 ? s.slice(0, at).trim() : '';
    return head ? [head, s.slice(at)] : null;
}

function drawCollectionLine(ctx, W, limit = Infinity) {
    const owned = ownedCount();
    const label = t('YOUR CARDS  {n} / {of}', {
        n: owned,
        of: TOTAL_CARDS
    }) + '  →';
    ctx.fillStyle = INK;
    const maxW = Math.min(W / 2 - 200, limit - L.collX);

    let lines = null;
    if (maxW < W / 2 - 200) {
        ctx.font = font(400, L.collSize);
        if (measure(ctx, label, 1) > maxW) lines = cutAtCount(label);
    }




    ctx.font = font(400, L.collSize);
    if (maxW < W / 2 - 200 && Math.max(...(lines || [label]).map((ln) => measure(ctx, ln, 1))) > maxW + 0.5) return;
    const half = lines ? Math.round(L.collSize * 0.62) : 0;
    let w = 0;
    ctx.save();
    ctx.textAlign = 'left';
    for (const [k, line] of (lines || [label]).entries()) {
        const sp = fitL(ctx, line, maxW, 4, 400, L.collSize);
        tracked(ctx, line, L.collX, L.collY + (lines ? (k ? half : -half) : 0), sp, 'left');
        w = Math.max(w, measure(ctx, line, sp));
    }
    ctx.restore();

    const bw = Math.min(Math.max(w, 200), Math.max(w, maxW)),
        by = L.collY + half + 12;
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(L.collX, by, bw, 3);
    ctx.fillStyle = COIN;
    ctx.fillRect(L.collX, by, bw * (owned / TOTAL_CARDS), 3);
    addHit('ccoll', 0, L.collX - 10, L.collY - half - L.collSize - 8, bw + 20, L.collSize + 30 + half * 2);
}


function drawPageSwitch(ctx, game, W) {
    const lines = S.lines;
    const names = PAGE_NAME.map((n) => t(n));

    let size = L.collSize - 2,
        w0, w1, emW, gap, er, eGap;
    for (;;) {
        ctx.font = font(400, size);
        w0 = measure(ctx, names[0], 4);
        w1 = measure(ctx, names[1], 4);
        er = size * 0.42;
        eGap = er * 2.5;
        emW = lines.length * eGap;
        gap = size * 2;
        if (size <= 10 || w0 + gap + emW + 10 + w1 <= W / 2 - L.collX - 40) break;
        size -= 1;
    }
    const x1 = W - L.collX - w1;
    const xe = x1 - 10 - emW;
    const x0 = xe - gap - w0;
    const y = L.collY;
    const hov = hoverIdx(game, 'cpage');
    if (S.want) pulseBox(ctx, xe - 12, y - size - 10, w1 + 10 + emW + 24, size + 32, S.t);
    for (let p = 0; p < 2; p++) {
        const act = S.page === p,
            hot = hov === p;
        const x = p ? x1 : x0,
            w = p ? w1 : w0;
        ctx.fillStyle = act ? INK : p === 1 && S.want ? '#ffe9a8' : hot ? 'rgba(232,232,240,0.8)' : 'rgba(200,200,210,0.5)';
        ctx.save();
        ctx.textAlign = 'left';
        tracked(ctx, names[p], x, y, 4, 'left');
        ctx.restore();
        if (act) {

            if (!p) {
                ctx.fillStyle = COIN;
                ctx.fillRect(x, y + 12, w, 3);
            } else {
                const seg = (w + 10 + emW) / lines.length;
                for (let k = 0; k < lines.length; k++) {
                    ctx.fillStyle = `rgb(${TIER_ART[lines[k].id].rgb})`;
                    ctx.fillRect(xe + k * seg, y + 12, seg, 3);
                }
            }
        }
        const hx = p ? xe : x;
        addHit('cpage', p, hx - 12, y - size - 10, (p ? w + 10 + emW : w) + 24, size + 32);
    }
    ctx.save();
    ctx.globalAlpha = S.page === 1 || hov === 1 ? 1 : 0.7;
    for (let k = 0; k < lines.length; k++) {
        drawLineEmblem(ctx, lines[k].line, xe + eGap * (k + 0.5), y - size * 0.36, er, TIER_ART[lines[k].id].rgb);
    }
    ctx.restore();
}


function pulseBox(ctx, x, y, w, h, tm) {
    const k = 0.5 + 0.5 * Math.sin(tm * 4.2);
    const ph = (tm * 0.8) % 1;
    const g = ph * 18;
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(242,196,67,${0.7 * (1 - ph) * (1 - ph)})`;
    rr(ctx, x - g, y - g, w + g * 2, h + g * 2, 10 + g);
    ctx.stroke();
    ctx.fillStyle = `rgba(242,196,67,${0.12 + 0.12 * k})`;
    rr(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = `rgba(242,196,67,${0.65 + 0.35 * k})`;
    rr(ctx, x, y, w, h, 10);
    ctx.stroke();
    ctx.restore();
}


function pulseRing(ctx, cx, cy, R, tm) {
    const k = 0.5 + 0.5 * Math.sin(tm * 4.2);
    const ph = (tm * 0.8) % 1;
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(242,196,67,${0.7 * (1 - ph) * (1 - ph)})`;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 4 + ph * 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(242,196,67,${0.1 + 0.1 * k})`;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = `rgba(242,196,67,${0.65 + 0.35 * k})`;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
}


function drawPageArrows(ctx, game, W, now) {
    const h = L.packW * (PACK_H / PACK_W);
    const cy = L.shelfY + h / 2;
    const hov = hoverIdx(game, 'cpage');
    for (const dir of [-1, 1]) {
        const to = S.page + dir;
        if (to < 0 || to >= S.pages.length) continue;
        const cx = W / 2 + dir * (rowHalf(S.page) + L.arrowDX);
        const R = L.arrowR;
        const hot = hov === to;
        if (S.want && to === 1) pulseRing(ctx, cx, cy, R, S.t);

        const nudge = hot ? 0 : Math.max(0, Math.sin(now * 2.4)) * 5 * dir;
        ctx.save();
        ctx.translate(cx + nudge, cy);
        ctx.fillStyle = hot ? 'rgba(232,232,240,0.12)' : 'rgba(200,200,210,0.05)';
        ctx.strokeStyle = hot ? 'rgba(232,232,240,0.85)' : 'rgba(200,200,210,0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = hot ? INK : 'rgba(225,225,235,0.75)';
        ctx.lineWidth = Math.max(2, R * 0.12);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-R * 0.16 * dir, -R * 0.36);
        ctx.lineTo(R * 0.2 * dir, 0);
        ctx.lineTo(-R * 0.16 * dir, R * 0.36);
        ctx.stroke();
        ctx.restore();
        addHit('cpage', to, cx - R - 12, cy - R - 12, R * 2 + 24, R * 2 + 24);
    }
}

function drawShelfPack(ctx, game, pk, i, r, now, coins, startHere, on) {
    const lift = S.lift[i];
    const cx = r.x + r.w / 2;
    const free = packsOf(pk.id);
    const art = TIER_ART[pk.id];
    const acc = art.rgb;
    const locked = packLocked(pk.id);
    const brk = S.brk[i];
    const chained = locked || brk === brk;


    ctx.save();
    ctx.translate(cx, r.y + r.h / 2 - lift * 16);
    ctx.rotate(S.tilt[i]);
    const s = 1 + lift * 0.04;
    ctx.scale(s, s);
    if (lift > 0.02) {

        ctx.fillStyle = `rgba(${acc},${0.10 * lift})`;
        ctx.beginPath();
        ctx.ellipse(0, r.h / 2 + 14, r.w * 0.46, 12, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    VEIL_O.veil = chained ? lockVeil(brk) : 0;
    drawPackArt(ctx, -r.w / 2, -r.h / 2, r.w, r.h, pk.id, now + i * 0.37, chained ? VEIL_O : undefined);
    if (chained) {
        LOCK_O.tm = now + i * 0.9;
        LOCK_O.shake = S.shake[i];
        LOCK_O.brk = brk;
        LOCK_O.rgb = acc;
        drawPackLock(ctx, -r.w / 2, -r.h / 2, r.w, r.h, packLevel(pk.id), LOCK_O);
    }
    ctx.restore();
    addHit('cpack', i, r.x, r.y - 20, r.w, r.h + 20);


    const pill = pillText(pk, startHere);
    if (pill) {
        const py = r.y + L.tagDY - lift * 16;
        ctx.font = font(700, L.newSize);
        const pw = measure(ctx, pill, 3) + 28;
        ctx.fillStyle = free > 0 ? 'rgba(98,216,132,0.95)' : 'rgba(242,196,67,0.95)';
        rr(ctx, cx - pw / 2, py - L.newSize, pw, L.newSize * 1.8, L.newSize * 0.9);
        ctx.fill();
        ctx.fillStyle = '#10140c';
        tracked(ctx, pill, cx, py + L.newSize * 0.32, 3);
    }

    const base = r.y + r.h;

    ctx.fillStyle = on ? INK : 'rgba(225,225,235,0.8)';
    const pname = t(pk.name);
    const nsp = fitL(ctx, pname, r.w + L.gap - 16, 5, 300, L.nameSize);
    const nTwo = L.small && fontPx(ctx) < L.small ? splitName(ctx, pname, 0) : null;
    if (nTwo) {


        for (const [k, part] of nTwo.entries()) {
            tracked(ctx, part, cx, base + L.nameDY + L.name2[k ? 1 : 0], fitL(ctx, part, r.w + L.gap - 16, 5, 300, L.nameSize));
        }
    } else tracked(ctx, pname, cx, base + L.nameDY, nsp);

    const can = coins >= pk.price;
    if (locked) {

        const need = t('UNLOCKS AT LEVEL {n}', {
            n: packLevel(pk.id)
        });
        ctx.fillStyle = LOCK_INK;
        let sp = fitL(ctx, need, r.w + L.gap - 16, 3, 400, Math.max(L.priceSize - 3, L.newSize));
        tracked(ctx, need, cx, base + L.priceDY, sp);
        const mine = t('YOU ARE LEVEL {n}', {
            n: playerLevel()
        });
        ctx.fillStyle = 'rgba(200,200,210,0.66)';
        sp = fitL(ctx, mine, r.w + L.gap - 16, 3, 400, L.newSize);
        tracked(ctx, mine, cx, base + L.newDY, sp);
    } else {

        const price = String(pk.price);
        ctx.font = font(400, L.priceSize);
        const tw = measure(ctx, price, 2);
        const cr = L.priceSize * 0.42;
        const px0 = cx - (tw + cr * 2 + 8) / 2;
        coinIcon(ctx, px0 + cr, base + L.priceDY - L.priceSize * 0.34, cr, now);
        ctx.fillStyle = can ? COIN : 'rgba(242,196,67,0.45)';
        tracked(ctx, price, px0 + cr * 2 + 8, base + L.priceDY, 2, 'left');


        const nc = Math.round(newCardChance(pk.id) * 100);
        let line;
        if (pk.id === 'legendary') line = t('ALWAYS RARE  ·  NEW {n}%', {
            n: nc
        });
        else line = nc > 0 ? t('NEW CARD {n}%', {
            n: nc
        }) : t('DUPLICATES ONLY');
        ctx.fillStyle = pk.id === 'legendary' ? `rgb(${rarityRgb('rare')})` : 'rgba(200,200,210,0.8)';
        const sp = fitL(ctx, line, r.w + L.gap - 16, 3, 400, L.newSize, 0);
        const parts = L.small && fontPx(ctx) < L.newSize ? line.split(/\s*·\s*/) : null;
        if (parts && parts.length === 2) {

            const h = Math.round(L.newSize * 0.5);
            for (const [k, part] of parts.entries()) {
                tracked(ctx, part, cx, base + L.newDY + (k ? h : -h), fitL(ctx, part, r.w + L.gap - 16, 3, 400, L.newSize, 0));
            }
        } else tracked(ctx, line, cx, base + L.newDY, sp);
    }


    const label = locked ? t('LOCKED') : free > 0 ? t('OPEN') : can ? t('BUY') : t('NEED {n} MORE', {
        n: pk.price - coins
    });
    const lpx = Math.max(L.nameSize - 2, L.small || 0);
    let bw = L.buyW;
    if (L.small) {


        ctx.font = font(400, lpx);
        bw = Math.min(r.w + L.gap - 12, Math.max(bw, Math.ceil(glyphW(ctx, label) + glyphs(label).length) + 21));
    }
    const bh = L.buyH,
        by = base + L.buyDY - bh / 2;
    const hovB = hoverIdx(game, 'cbuy') === i;
    const ready = !locked && (free > 0 || can);
    const hot = on || hovB;
    ctx.fillStyle = hot ? (ready ? (free ? 'rgba(98,216,132,0.16)' : 'rgba(242,196,67,0.16)') : 'rgba(200,200,210,0.07)') : 'rgba(200,200,210,0.04)';
    ctx.fillRect(cx - bw / 2, by, bw, bh);
    ctx.strokeStyle = hot ? (ready ? (free ? 'rgba(98,216,132,0.9)' : 'rgba(242,196,67,0.9)') : 'rgba(200,200,210,0.4)') : 'rgba(200,200,210,0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - bw / 2 + 0.5, by + 0.5, bw - 1, bh - 1);
    ctx.fillStyle = ready ? (free ? '#c9f5d4' : '#ffe9a8') : 'rgba(200,200,210,0.66)';
    const bsp = fitL(ctx, label, bw - 20, 6, 400, lpx);
    tracked(ctx, label, cx, by + bh / 2 + lpx * 0.36, bsp);
    addHit('cbuy', i, cx - bw / 2, by, bw, bh);


    const oy = base + L.oddsDY;
    const hovO = hoverIdx(game, 'codds') === i;
    ctx.fillStyle = hovO ? INK : 'rgba(200,200,210,0.66)';
    const vo = t('VIEW ODDS');
    const osp = fitL(ctx, vo, r.w + L.gap - 16, 4, 400, L.oddsSize);


    const oTwo = L.small && fontPx(ctx) < L.small ? splitName(ctx, vo, 0) : null;
    const oStep = Math.round(L.oddsSize * 1.3);
    let vw = 0;
    for (const [k, part] of (oTwo || [vo]).entries()) {
        const sp = oTwo ? fitL(ctx, part, r.w + L.gap - 16, 4, 400, L.oddsSize) : osp;
        ctx.fillStyle = hovO ? INK : 'rgba(200,200,210,0.66)';
        tracked(ctx, part, cx, oy + k * oStep, sp);
        const pw = measure(ctx, part, sp);
        ctx.fillStyle = hovO ? 'rgba(232,232,240,0.7)' : 'rgba(200,200,210,0.3)';
        ctx.fillRect(cx - pw / 2, oy + k * oStep + 6, pw, 1);
        vw = Math.max(vw, pw);
    }
    addHit('codds', i, cx - vw / 2 - 16, oy - L.oddsSize - 8, vw + 32, L.oddsSize + 22 + (oTwo ? oStep : 0));
}


const TURN = {
    tier: '',
    sx: 1
};

function turning(list, now) {
    TURN.tier = list[0] || '';
    TURN.sx = 1;
    if (list.length > 1) {
        const ph = now / 1.6,
            k0 = Math.floor(ph),
            f = ph - k0;
        TURN.tier = list[k0 % list.length];
        if (f > 0.84) {
            const u = (f - 0.84) / 0.16;
            TURN.sx = Math.max(0.04, Math.abs(Math.cos(u * Math.PI)));
            if (u >= 0.5) TURN.tier = list[(k0 + 1) % list.length];
        }
    }
    return TURN;
}


const VS = {
    tier: '',
    sx: 1,
    done: false,
    ready: false,
    name: '',
    l1: '',
    c1: '',
    l2: '',
    c2: '',
    label: '',
    brgb: '',
    bink: '',
};







function drawVideoSlot(ctx, game, i, r, now, on, v) {
    const lift = S.lift[i];
    const cx = r.x + r.w / 2;
    const acc = TIER_ART[v.tier].rgb;

    ctx.save();
    ctx.translate(cx, r.y + r.h / 2 - lift * 16);
    ctx.rotate(S.tilt[i]);
    const s = 1 + lift * 0.04;
    ctx.scale(s, s);
    if (lift > 0.02) {
        ctx.fillStyle = `rgba(${acc},${0.10 * lift})`;
        ctx.beginPath();
        ctx.ellipse(0, r.h / 2 + 14, r.w * 0.46, 12, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    if (v.done) ctx.globalAlpha *= 0.45;
    ctx.save();
    ctx.scale(v.sx, 1);
    drawPackArt(ctx, -r.w / 2, -r.h / 2, r.w, r.h, v.tier, now + i * 0.37);
    ctx.restore();
    if (!v.done) drawPlayMark(ctx, r.w * 0.36, -r.h * 0.40, r.w * 0.13, now, on);
    ctx.restore();
    addHit('cpack', i, r.x, r.y - 20, r.w, r.h + 20);





    if (!v.done) {
        const pill = t('FREE');
        ctx.font = font(700, L.newSize);
        const pw = measure(ctx, pill, 3) + 28,
            ph = L.newSize * 1.8;
        const top = r.y - lift * 16 - 0.02 * lift * r.h;
        const px = Math.min(cx, cx + r.w * 0.23 - 6 - pw / 2);
        ctx.fillStyle = 'rgba(98,216,132,0.95)';
        rr(ctx, px - pw / 2, top - ph / 2, pw, ph, ph / 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(8,8,12,0.55)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#10140c';
        tracked(ctx, pill, px, top + L.newSize * 0.42, 3);
    }

    const base = r.y + r.h;
    ctx.fillStyle = on ? INK : 'rgba(225,225,235,0.8)';
    fitFont(ctx, v.name, r.w + L.gap - 16, 5, 300, L.nameSize);
    tracked(ctx, v.name, cx, base + L.nameDY, 5);


    let sp;
    if (L.small) slotLines(ctx, v, cx, base, r.w + L.gap - 16);
    else {
        ctx.fillStyle = v.c1;
        sp = fitSpaced(ctx, v.l1, r.w + L.gap - 16, 3, 400, L.priceSize - 3);
        tracked(ctx, v.l1, cx, base + L.priceDY, sp);
        if (v.l2) {
            ctx.fillStyle = v.c2;
            sp = fitSpaced(ctx, v.l2, r.w + L.gap - 16, 3, 400, L.newSize);
            tracked(ctx, v.l2, cx, base + L.newDY, sp);
        }
    }




    const lpx = Math.max(L.nameSize - 2, L.small || 0);
    let bw = L.buyW;
    if (L.small) {
        ctx.font = font(400, lpx);
        bw = Math.min(r.w + L.gap - 12, Math.max(bw, Math.ceil(glyphW(ctx, v.label) + glyphs(v.label).length) + 21));
    }
    const bh = L.buyH,
        by = base + L.buyDY - bh / 2;
    const hot = on || hoverIdx(game, 'cbuy') === i;
    const brgb = v.brgb;
    ctx.fillStyle = hot ? (v.ready ? `rgba(${brgb},0.16)` : 'rgba(200,200,210,0.07)') : 'rgba(200,200,210,0.04)';
    ctx.fillRect(cx - bw / 2, by, bw, bh);
    ctx.strokeStyle = hot ? (v.ready ? `rgba(${brgb},0.9)` : 'rgba(200,200,210,0.4)') :
        v.ready ? `rgba(${brgb},0.4)` : 'rgba(200,200,210,0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - bw / 2 + 0.5, by + 0.5, bw - 1, bh - 1);
    ctx.fillStyle = v.ready ? v.bink : 'rgba(200,200,210,0.66)';
    sp = L.small ? fitL(ctx, v.label, bw - 20, 6, 400, lpx) : fitSpaced(ctx, v.label, bw - 20, 6, 400, lpx);
    tracked(ctx, v.label, cx, by + bh / 2 + lpx * 0.36, sp);
    addHit('cbuy', i, cx - bw / 2, by, bw, bh);
}






function drawAdSlot(ctx, game, i, r, now, on) {
    const st = adPackState();
    const loading = adPackLoading();
    const ladder = adLadder();
    const held = adPackTier();
    const next = adPackNext();
    const v = VS;
    if (st === 'ready') {
        const tn = turning(ladder, now);
        v.tier = tn.tier;
        v.sx = tn.sx;
    } else {
        v.tier = held || ladder[0] || '';
        v.sx = 1;
    }
    if (!TIER_ART[v.tier]) return;
    v.done = st === 'done';
    v.ready = !v.done && !loading;
    v.name = t('FREE PACK');
    v.l2 = '';
    v.c2 = '';
    if (st === 'ready') {
        v.l1 = t('WATCH AN AD');
        v.c1 = '#c9f5d4';
    } else if (st === 'more' && next) {

        v.l1 = t('IN YOUR PACKS');
        v.c1 = `rgb(${TIER_ART[held].rgb})`;
        v.l2 = t('WATCH ANOTHER: +1 {pack}', {
            pack: t(packById(next).name)
        });
        v.c2 = `rgb(${TIER_ART[next].rgb})`;
    } else {

        v.l1 = t('BACK AFTER YOUR NEXT MATCH');
        v.c1 = 'rgba(200,200,210,0.72)';
    }
    blockedNote(v);
    v.brgb = st === 'more' && next ? TIER_ART[next].rgb : '98,216,132';
    v.bink = st === 'more' ? `rgb(${v.brgb})` : '#c9f5d4';
    v.label = loading ? t('LOADING…') : v.done ? t('✓ CLAIMED') :
        st === 'more' && next ? t('▶ +1 {pack}', {
            pack: t(packById(next).name)
        }) : t('▶ WATCH AD');
    drawVideoSlot(ctx, game, i, r, now, on, v);
}









function slotLines(ctx, v, cx, base, maxW) {
    const s = L.small;
    const rows = [];
    let cut = false;
    for (const [text, ink] of [
            [v.l1, v.c1],
            [v.l2, v.c2]
        ]) {
        if (!text) continue;
        ctx.font = font(400, s);

        const two = glyphW(ctx, text) + glyphs(text).length - 1 > maxW ? cutAtColon(text) || splitName(ctx, text, 0) || split2(text) : null;
        if (two) cut = true;
        for (const part of two || [text]) rows.push({
            text: part,
            ink
        });
    }
    const step = Math.round(s * 1.15);
    const y0 = Math.min(base + L.priceDY, base + L.buyDY - L.buyH / 2 - Math.round(s * 0.45) - (rows.length - 1) * step);
    for (const [k, row] of rows.entries()) {
        ctx.fillStyle = row.ink;
        const y = cut ? y0 + k * step : base + (k ? L.newDY : L.priceDY);
        tracked(ctx, row.text, cx, y, fitL(ctx, row.text, maxW, 3, 400, s));
    }
}


function cutAtColon(text) {
    const m = /^(.*?[:：])\s*(.+)$/.exec(text);
    return m ? [m[1], m[2]] : null;
}






function blockedNote(v) {
    if (v.done || !adBlocked()) return;
    v.ready = false;
    v.l1 = adBlockText();
    v.c1 = 'rgba(255,190,150,0.9)';
    v.l2 = '';
    v.c2 = '';
}


function drawPlayMark(ctx, x, y, R, now, on) {
    const k = 1 + (on ? 0.07 : 0.035) * Math.sin(now * 3.4);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.fillStyle = 'rgba(8,8,12,0.78)';
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, R * 0.09);
    ctx.strokeStyle = 'rgba(232,232,240,0.92)';
    ctx.stroke();
    ctx.fillStyle = '#f4f4fa';
    ctx.beginPath();
    ctx.moveTo(-R * 0.28, -R * 0.42);
    ctx.lineTo(R * 0.5, 0);
    ctx.lineTo(-R * 0.28, R * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}



function fmtPct(p) {
    const v = p * 100;
    if (v <= 0) return '0%';
    if (v >= 10) return v.toFixed(0) + '%';
    if (v >= 1) return v.toFixed(1) + '%';
    return v.toFixed(2) + '%';
}

function drawOdds(ctx, game, W, H, now) {
    const pk = packById(S.odds);
    if (!pk) return;
    const cols = oddsCols(S.odds);
    const x = L.ox,
        y = L.oy,
        w = L.ow,
        h = L.oh;


    ctx.fillStyle = 'rgba(4,4,8,0.78)';
    ctx.fillRect(0, 0, W, H);
    addHit('oddsbg', 0, 0, 0, W, H);
    ctx.fillStyle = 'rgba(13,13,19,0.97)';
    ctx.fillRect(x, y, w, h);
    const acc = TIER_ART[pk.id].rgb;
    ctx.strokeStyle = `rgba(${acc},0.45)`;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.fillStyle = `rgb(${acc})`;
    ctx.fillRect(x, y, w, 3);
    addHit('oddspanel', 0, x, y, w, h);

    const listW = w - L.prevW;
    const lcx = x + listW / 2;


    ctx.fillStyle = INK;
    const head = t('{pack}  ·  YOUR ODDS', {
        pack: t(pk.name)
    });
    fitFont(ctx, head, listW - 80, 8, 300, L.headSize);
    tracked(ctx, head, lcx, y + L.headY, 8);


    const odds = rarityOdds(pk.id);
    const parts = [];
    for (const r of RARITIES)
        if (odds[r] > 0) parts.push({
            r,
            text: `${t(RARITY_LABEL[r])}  ${fmtPct(odds[r])}`
        });
    ctx.font = font(400, L.splitSize);
    const gap = 40;
    let tw = 0;
    for (const p of parts) {
        p.w = measure(ctx, p.text, 4);
        tw += p.w;
    }
    tw += gap * (parts.length - 1);
    let sx = lcx - tw / 2;
    for (const p of parts) {
        ctx.fillStyle = `rgb(${rarityRgb(p.r)})`;
        tracked(ctx, p.text, sx, y + L.splitY, 4, 'left');
        sx += p.w + gap;
    }


    const nc = newCardChance(pk.id);
    ctx.fillStyle = nc > 0 ? '#ffe9a8' : 'rgba(200,200,210,0.7)';
    const big = nc > 0 ? t('CHANCE OF A NEW CARD  ·  {n}', {
        n: fmtPct(nc)
    }) : t('YOU OWN EVERY CARD IN THIS PACK');
    fitFont(ctx, big, listW - 80, 6, 400, L.newSize2);
    tracked(ctx, big, lcx, y + L.newY, 6);




    const colW = (listW - 60) / Math.max(1, cols.length);
    const maxRows = Math.max(1, ...cols.map((c) => c.rows.length));
    const avail = h - L.rowY - 24;
    const need = floorPx(game, 0, 9);
    let rowH = Math.min(L.rowH, avail / maxRows);
    let rs = Math.min(L.rowSize, rowH * 0.46);
    let V = maxRows;
    if (rs < need) {
        rs = Math.max(need, L.rowSize);
        rowH = Math.ceil(rs / 0.46);
        V = Math.max(1, Math.floor((avail - rs - 10) / rowH));
    }
    S.oddsV = V;
    const tagPx = Math.max(rs * 0.78, need);

    ctx.font = font(700, tagPx);
    const newW = measure(ctx, t('NEW'), 1) + 20;
    const ownPx = Math.max(rs * 0.9, need);
    for (let c = 0; c < cols.length; c++) {
        const col = cols[c];
        const cx0 = x + 30 + c * colW;
        const rgb = rarityRgb(col.r);
        let own = 0;
        for (const row of col.rows)
            if (row.owned) own++;
        ctx.fillStyle = `rgb(${rgb})`;
        const ch = t('{rarity}  ·  {n} / {of} OWNED', {
            rarity: t(RARITY_LABEL[col.r]),
            n: own,
            of: col.rows.length
        });
        const chTr = fitL(ctx, ch, colW - 30, 3, 500, L.splitSize - 2);
        tracked(ctx, ch, cx0 + 10, y + L.colY, chTr, 'left');
        const top = col.rows.length > V ? clamp((S.oddsTop && S.oddsTop[c]) | 0, 0, col.rows.length - V) : 0;
        if (col.rows.length > V) {
            ctx.fillStyle = 'rgba(200,200,210,0.6)';
            ctx.font = font(400, rs);
            if (top > 0) tracked(ctx, '▲ ' + t('{n} MORE', {
                n: top
            }), cx0 + colW - 22, y + L.colY, 1, 'right');
            const below = col.rows.length - top - V;
            if (below > 0) tracked(ctx, '▼ ' + t('{n} MORE', {
                n: below
            }), cx0 + colW - 22, y + L.rowY + V * rowH + rs + 4, 1, 'right');
        }
        for (let i = top; i < Math.min(col.rows.length, top + V); i++) {
            const row = col.rows[i];
            const ry = y + L.rowY + (i - top) * rowH;
            const sel = c === S.oddsCol && i === S.oddsRow;
            if (sel) {
                ctx.fillStyle = 'rgba(232,232,240,0.08)';
                ctx.fillRect(cx0, ry, colW - 16, rowH - 2);
                ctx.strokeStyle = 'rgba(232,232,240,0.45)';
                ctx.strokeRect(cx0 + 0.5, ry + 0.5, colW - 17, rowH - 3);
            }
            ctx.globalAlpha = row.owned ? 0.5 : 1;
            const ps = rowH - 8;
            artPlate(ctx, row.card, cx0 + 6, ry + 3, ps, rgb);
            ctx.fillStyle = row.owned ? 'rgba(200,200,210,0.9)' : INK;
            const nm = upper(t(row.card.name));
            const pct = fmtPct(row.p);
            ctx.font = font(400, rs);
            const pw = measure(ctx, pct, 1);
            let tagW = newW;
            if (row.owned) {
                ctx.font = font(400, ownPx);
                tagW = measure(ctx, `✓ ×${row.copies}`, 1) + 20;
                ctx.font = font(400, rs);
            }
            const nmW = colW - 16 - ps - 24 - pw - tagW - 16,
                nmWt = row.owned ? 300 : 400;
            const nmTr = fitL(ctx, nm, nmW, 1.5, nmWt, rs, 0);



            const nTwo = fontPx(ctx) < need ? splitName(ctx, upper(tBreaks(row.card.name)), 0, true) : null;
            if (nTwo) {
                ctx.font = font(nmWt, rs);
                const wide = measure(ctx, nTwo[0], 1.5) >= measure(ctx, nTwo[1], 1.5) ? nTwo[0] : nTwo[1];
                const tr2 = fitL(ctx, wide, nmW, 1.5, nmWt, Math.min(rs, (rowH - 4) / 2.1), 0);
                const lp = fontPx(ctx);
                tracked(ctx, nTwo[0], cx0 + ps + 16, ry + rowH / 2 - lp * 0.19, tr2, 'left');
                tracked(ctx, nTwo[1], cx0 + ps + 16, ry + rowH / 2 + lp * 0.91, tr2, 'left');
            } else tracked(ctx, nm, cx0 + ps + 16, ry + rowH / 2 + rs * 0.36, nmTr, 'left');

            const tx = cx0 + colW - 16 - pw - 14 - tagW;
            if (!row.owned) {
                ctx.fillStyle = `rgba(${rgb},0.9)`;
                rr(ctx, tx, ry + rowH / 2 - rs * 0.75, tagW - 6, rs * 1.5, rs * 0.75);
                ctx.fill();
                ctx.fillStyle = '#0d0d13';
                ctx.font = font(700, tagPx);
                tracked(ctx, t('NEW'), tx + (tagW - 6) / 2, ry + rowH / 2 + tagPx * 0.36, 1);
            } else {
                ctx.fillStyle = 'rgba(200,200,210,0.85)';
                ctx.font = font(400, Math.max(rs * 0.9, need));
                tracked(ctx, `✓ ×${row.copies}`, tx + (tagW - 6) / 2, ry + rowH / 2 + rs * 0.32, 1);
            }
            ctx.fillStyle = row.owned ? 'rgba(200,200,210,0.85)' : `rgb(${rgb})`;
            ctx.font = font(500, rs);
            tracked(ctx, pct, cx0 + colW - 16 - 6, ry + rowH / 2 + rs * 0.36, 1, 'right');
            ctx.globalAlpha = 1;
            addHit('oddsrow', (c << 8) | i, cx0, ry, colW - 16, rowH - 2);
        }
    }


    const col = cols[clamp(S.oddsCol, 0, cols.length - 1)];
    const row = col && col.rows[clamp(S.oddsRow, 0, col.rows.length - 1)];
    if (row) {
        const px = x + listW,
            pw = L.prevW;
        const s = Math.min((pw - 40) / CARD_BOX.w, (h - 150) / CARD_BOX.h);
        const rgb = rarityRgb(row.rarity);
        ctx.save();
        ctx.translate(px + pw / 2, y + h / 2 + 10);
        ctx.scale(s, s);
        ctx.translate(-CARD_BOX.w / 2, -CARD_BOX.h / 2);
        try {
            drawCardFace(ctx, row.card, `rgb(${rgb})`, rgb, now, FACE_READ_CSS / (s * cssScale(game)));
        } catch (e) {}
        ctx.restore();
        ctx.fillStyle = row.owned ? 'rgba(200,200,210,0.8)' : `rgb(${rgb})`;
        const cap = row.owned ? t('YOU HAVE {n}', {
            n: row.copies
        }) : t('NOT FOUND YET');
        fitFont(ctx, cap, pw - 30, 5, 500, L.splitSize);
        tracked(ctx, cap, px + pw / 2, y + h / 2 + 10 - (CARD_BOX.h * s) / 2 - 18, 5);
    }


    const xx = x + w - 34,
        xy = y + 34;
    const hx = hoverIdx(game, 'oddsx') >= 0;
    ctx.strokeStyle = hx ? INK : 'rgba(200,200,210,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xx - 10, xy - 10);
    ctx.lineTo(xx + 10, xy + 10);
    ctx.moveTo(xx + 10, xy - 10);
    ctx.lineTo(xx - 10, xy + 10);
    ctx.stroke();
    addHit('oddsx', 0, xx - 26, xy - 26, 52, 52);
}


export function artPlate(ctx, card, x, y, s, rgb) {
    ctx.fillStyle = `rgba(${rgb},0.22)`;
    ctx.fillRect(x, y, s, s);
    const img = card ? cardImage(card) : null;
    if (img && img.width) {
        const iw = img.width,
            ih = img.height;
        const side = Math.min(iw, ih);
        try {
            ctx.drawImage(img, (iw - side) / 2, (ih - side) / 2, side, side, x, y, s, s);
        } catch (e) {}
    }
    ctx.strokeStyle = `rgba(${rgb},0.6)`;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
}









function fitSpaced(ctx, text, maxW, spacing, weight, size) {
    const floor = Math.max(9, Math.round(size * 0.8));
    for (const sp of [spacing, 3, 1]) {
        if (sp > spacing) continue;
        ctx.font = font(weight, size);
        let s = size;
        while (s > floor && measure(ctx, text, sp) > maxW) ctx.font = font(weight, --s);
        if (measure(ctx, text, sp) <= maxW) return sp;
    }
    fitFont(ctx, text, maxW, 1, weight, size);
    return 1;
}


function glyphW(ctx, text) {
    let w = 0;
    for (const ch of glyphs(text)) w += charW(ctx, ch);
    return w;
}


function cutAtDot(ctx, text) {
    const re = /\s*·\s*/g;
    let best = null,
        m;
    while ((m = re.exec(text))) {
        const a = text.slice(0, m.index),
            b = text.slice(m.index + m[0].length);
        if (!a || !b) continue;
        const w = Math.max(glyphW(ctx, a), glyphW(ctx, b));
        if (!best || w < best.w) best = {
            w,
            two: [a, b]
        };
    }
    return best ? best.two : null;
}


function fontPx(ctx) {
    const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font);
    return m ? parseFloat(m[1]) : 0;
}

function measure(ctx, text, tracking) {
    const n = glyphs(text).length;
    return ctx.measureText(text).width + tracking * Math.max(0, n - 1);
}

function rr(ctx, x, y, w, h, r) {
    const k = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + k, y);
    ctx.arcTo(x + w, y, x + w, y + h, k);
    ctx.arcTo(x + w, y + h, x, y + h, k);
    ctx.arcTo(x, y + h, x, y, k);
    ctx.arcTo(x, y, x + w, y, k);
    ctx.closePath();
}


export function _cardsState() {
    return S;
}
export {
    oddsCols as _oddsCols
};
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






























import {
    onTrial
} from './dailygift.js';
import {
    CARDS
} from '../combat/cards.js';
import {
    copiesOf,
    ownedCount,
    TOTAL_CARDS,
    STARTER_CARDS,
    totalPacks
} from './unlocks.js';
import {
    packById,
    sellValue,
    dupesOf,
    sellDupes,
    dupeTotals,
    sellAllDupes,
    openStoredPack,
    storedPacks,
    LINE_PACKS,
    packLocked,
} from './cardshop.js';
import {
    updatePack,
    packBusy,
    drawPackArt,
    drawCardBack,
    rarityRgb,
    PACK_W,
    PACK_H,
    TIER_ART
} from './cardpack.js';
import {
    backArt,
    drawLineEmblem
} from './cardback.js';
import {
    showPack,
    artPlate
} from './shopcards.js';
import {
    starterPackBusy,
    openStarterInShop,
    updateStarterInShop
} from './starterpacks.js';
import {
    drawCardFace,
    tracked,
    CARD_BOX,
    FACE_READ_CSS
} from './cardpick.js';
import {
    font,
    floorPx,
    fitTrack,
    cssScale,
    cssPerUnit
} from './uitheme.js';
import {
    glyphs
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
    upper,
    N_
} from '../i18n.js';
import {
    fitFont
} from './rewards.js';

const INK = '#e8e8f0';
const COIN = '#f2c443';
const CONFIRM_SECS = 3;
const COLS = 11;
const SUBS = [N_('CARDS'), N_('PACKS')];






const RANK = {
    common: 0,
    uncommon: 1,
    rare: 2
};

function byRank(list) {
    return list.map((c, i) => ({
            c,
            i
        }))
        .sort((a, b) => ((RANK[a.c.rarity] || 0) - (RANK[b.c.rarity] || 0)) || (a.i - b.i))
        .map((x) => x.c);
}
const COLLECT = CARDS.filter((c) => c && c.id && !c.variantOf);
export const INV_GROUPS = [{
        key: 'core',
        name: N_('CLASSIC'),
        rgb: '242,196,67',
        cards: byRank(COLLECT.filter((c) => !c.pack))
    }]
    .concat(LINE_PACKS.map((p) => ({
        key: p.line,
        name: p.short,
        rgb: TIER_ART[p.id].rgb,
        cards: byRank(COLLECT.filter((c) => c.pack === p.line)),
    })))
    .filter((g) => g.cards.length > 0);
export const INV_GRID = INV_GROUPS.flatMap((g) => g.cards);

function grid() {
    return (INV_GROUPS[S.grp] || INV_GROUPS[0]).cards;
}

const LAYOUT = {
    desktop: {
        subY: 226,
        subSize: 17,
        headY: 272,
        headSize: 18,
        gx: 110,
        gy: 300,
        tw: 84,
        th: 132,
        tg: 10,
        chipH: 46,
        chipSize: 15,
        px: 1190,
        py: 250,
        pw: 620,
        ph: 640,
        faceS: 1.0,
        packW: 150,
        packG: 60,
        packY: 320,
    },
    compact: {
        subY: 132,
        subSize: 13,
        headY: 162,
        headSize: 13,
        gx: 36,
        gy: 180,
        tw: 56,
        th: 88,
        tg: 6,
        chipH: 30,
        chipSize: 12,
        px: 724,
        py: 150,
        pw: 530,
        ph: 440,
        faceS: 0.75,
        packW: 110,
        packG: 36,
        packY: 190,
    },
};
let L = LAYOUT.desktop;


const TX = {};
let NAMES = true,
    BADGE = 0;

function fit(game) {
    L = uiCompact() ? LAYOUT.compact : LAYOUT.desktop;
    const c = L === LAYOUT.compact;
    const f = (base) => floorPx(game, base, 9);
    TX.sub = f(L.subSize);
    TX.head = f(L.headSize);
    TX.head2 = f(L.headSize - 2);
    TX.head3 = f(L.headSize - 3);
    TX.chip = f(L.chipSize);
    TX.chipMin = Math.min(TX.chip, floorPx(game, 9, 8.5));
    TX.own = f(c ? 16 : 20);
    TX.line = f(c ? 12 : 15);
    TX.why = f(c ? 12 : 14);
    TX.keep = f(c ? 11 : 13);
    TX.btn = f(c ? 14 : 17);
    TX.pack = f(c ? 14 : 18);


    BADGE = floorPx(game, 0, 7);
    const tw = Math.floor(L.tw * 0.94);

    NAMES = Math.max(7, Math.round(tw * 0.12)) * cssScale(game) >= 8;
}
fit(null);


function fitLine(ctx, text, maxW, track, weight, size) {
    ctx.font = font(weight, size);
    const tr = fitTrack(ctx, text, maxW, track, 1);
    fitFont(ctx, text, maxW, tr, weight, size);
    return tr;
}

const S = {
    sub: 0,
    sel: 0,
    lastSel: -1,
    packSel: 0,
    prevMY: 0,
    hover: -1,
    grp: 0,
    confirm: '',
    confirmT: 0,
    t: 0,
    glow: null,
    glowT: 0,
};

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}


function paySale(got, hit) {
    const r = rectOf(hit, 0);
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

function subsShown() {
    return totalPacks() > 0 ? 2 : 1;
}


function confirmStep(game, key) {
    if (S.confirm === key && S.confirmT > 0) {
        S.confirm = '';
        S.confirmT = 0;
        return true;
    }
    S.confirm = key;
    S.confirmT = CONFIRM_SECS;
    sfx(game, 'cardHover', {
        rate: 1.2
    });
    return false;
}

export const invTab = {

    enter(sub = '') {
        fit(null);
        S.confirm = '';
        S.confirmT = 0;
        S.hover = -1;
        if (sub === 'packs' && totalPacks() > 0) S.sub = 1;
        else if (sub === 'cards') S.sub = 0;
        if (S.sub >= subsShown()) S.sub = 0;
        try {
            track('inv_open', {
                sub: S.sub
            });
        } catch (e) {}
    },

    busy(game) {
        return packBusy(game) || starterPackBusy();
    },

    update(game, say) {
        fit(game);
        const rdt = (game.time && game.time.realDt) || 0;
        if (S.glowT > 0) {
            S.glowT -= rdt;
            if (S.glowT <= 0) S.glow = null;
        }
        if (starterPackBusy()) {
            const shown = updateStarterInShop(game);
            if (shown) {

                S.sub = 0;
                S.glow = new Set(shown);
                S.glowT = 2.4;
                const last = shown[shown.length - 1];
                S.grp = Math.max(0, INV_GROUPS.findIndex((g) => g.cards.some((c) => c.id === last)));
                S.sel = Math.max(0, grid().findIndex((c) => c.id === last));
                S.lastSel = S.sel;
            }
            return;
        }
        if (packBusy(game)) {
            updatePack(game);
            return;
        }
        if (S.confirmT > 0) {
            S.confirmT -= rdt;
            if (S.confirmT <= 0) S.confirm = '';
        }
        const typed = (game.input && game.input.typedFrame) || [];
        const subs = subsShown();
        if (S.sub >= subs) S.sub = 0;
        let sub = S.sub;
        const sc = clickIdx(game, 'invsub');
        if (sc >= 0) {
            consumeClick(game);
            sub = sc;
        }
        for (let i = 0; i < subs; i++)
            if (typed.includes(String(i + 1))) sub = i;
        if (sub !== S.sub) {
            S.sub = sub;
            S.confirm = '';
            sfx(game, 'cardHover', {
                rate: 1 + sub * 0.08
            });
        }
        if (S.sub === 0) updateCards(game, say, typed);
        else updatePacks(game, say);
    },

    render(game, ctx, H0) {
        fit(game);
        const W = (game.view && game.view.w) || 1920;
        const rdt = (game.time && game.time.realDt) || 0;
        S.t += rdt;
        drawSubs(ctx, game, W);
        if (S.sub === 0) renderCards(ctx, game, W, H0.t);
        else renderPacks(ctx, game, W, H0.t);
    },
};



function drawSubs(ctx, game, W) {
    const n = subsShown();
    const names = [];
    for (let i = 0; i < n; i++) names.push(i === 1 ? t('PACKS ({n})', {
        n: totalPacks()
    }) : t(SUBS[i]));
    ctx.font = font(400, TX.sub);
    const gap = 48;
    const widths = names.map((s) => measure(ctx, s, 5));
    let total = gap * (n - 1);
    for (const w of widths) total += w;
    let x = W / 2 - total / 2;
    for (let i = 0; i < n; i++) {
        const on = i === S.sub;
        addHit('invsub', i, x - gap / 2, L.subY - TX.sub - 10, widths[i] + gap, TX.sub + 24);
        const hov = hoverIdx(game, 'invsub') === i;
        ctx.fillStyle = on ? INK : hov ? 'rgba(232,232,240,0.85)' : 'rgba(200,200,210,0.55)';
        if (i === 1 && !on) ctx.fillStyle = 'rgba(98,216,132,0.9)';
        tracked(ctx, names[i], x, L.subY, 5, 'left');
        if (on) {
            ctx.fillStyle = 'rgba(232,232,240,0.6)';
            ctx.fillRect(x, L.subY + 8, widths[i], 1);
        }
        x += widths[i] + gap;
    }
}



function updateCards(game, say, typed) {
    const inp = game.input && game.input.players && game.input.players[0];

    let grp = S.grp;
    const gc = clickIdx(game, 'invgrp');
    if (gc >= 0) {
        consumeClick(game);
        grp = gc;
    }
    if (typed.includes('Tab') && INV_GROUPS.length > 1) grp = (grp + 1) % INV_GROUPS.length;
    if (grp !== S.grp && grp < INV_GROUPS.length) {
        S.grp = grp;
        S.sel = 0;
        S.lastSel = -1;
        if (S.confirm && S.confirm !== 'all') S.confirm = '';
        sfx(game, 'cardHover', {
            rate: 0.95 + grp * 0.06
        });
    }
    const GRID = grid();
    const n = GRID.length;
    const cols = gridGeom(n, (game.view && game.view.h) || 1080).cols;
    if (S.sel >= n) S.sel = n - 1;
    if (inp && inp.leftPressed) S.sel = (S.sel + n - 1) % n;
    if (inp && inp.rightPressed) S.sel = (S.sel + 1) % n;
    const my = inp ? (inp.moveY || 0) : 0;
    const dir = my > 0.5 ? 1 : my < -0.5 ? -1 : 0;
    if (dir && dir !== S.prevMY) S.sel = (S.sel + dir * cols + n) % n;
    S.prevMY = dir;
    S.hover = hoverIdx(game, 'invcard');
    const click = clickIdx(game, 'invcard');
    if (click >= 0) S.sel = click;
    if (S.sel !== S.lastSel) {
        if (S.lastSel >= 0) sfx(game, 'cardHover', {
            gain: 0.5
        });
        S.lastSel = S.sel;
        if (S.confirm && S.confirm !== 'all') S.confirm = '';
    }
    const card = GRID[S.sel];
    const d = dupesOf(card.id);
    const doOne = clickIdx(game, 'invsell1') >= 0 || (inp && inp.confirmPressed && click < 0 && d > 0);
    if (doOne && d > 0) {
        consumeClick(game);
        if (confirmStep(game, 'one:' + card.id)) {
            const got = sellDupes(card.id, 1);
            if (got) {
                paySale(got, 'invsell1');
                say(t('SOLD  ·  +{n} COINS', {
                    n: got
                }));
            }
        }
    }
    if (clickIdx(game, 'invsellN') >= 0 && d > 1) {
        consumeClick(game);
        if (confirmStep(game, 'dupes:' + card.id)) {
            const got = sellDupes(card.id, d);
            if (got) {
                paySale(got, 'invsellN');
                say(t('SOLD  ·  +{n} COINS', {
                    n: got
                }));
            }
        }
    }
    const all = dupeTotals();
    if ((clickIdx(game, 'invsellall') >= 0 || typed.includes('x') || typed.includes('X')) && all.copies > 0) {
        consumeClick(game);
        if (confirmStep(game, 'all')) {
            const got = sellAllDupes();
            if (got) {
                paySale(got, 'invsellall');
                say(t('SOLD {n} DUPLICATES  ·  +{c} COINS', {
                    n: all.copies,
                    c: got
                }));
            }
        }
    }
}






const GG = {
    cols: COLS,
    tw: 0,
    th: 0,
    tg: 0,
    y: 0
};

function gridGeom(n, H) {
    const y = L.gy + (INV_GROUPS.length > 1 ? L.chipH : 0);
    const width = COLS * (L.tw + L.tg) - L.tg;
    const avail = H - 160 - y;
    let k = 1,
        cols = COLS,
        tw = L.tw,
        th = L.th,
        tg = L.tg;
    for (; k > 0.3; k -= 0.02) {
        tw = Math.floor(L.tw * k);
        th = Math.floor(L.th * k);
        tg = Math.max(4, Math.round(L.tg * k));
        cols = Math.max(COLS, Math.floor((width + tg) / (tw + tg)));
        const rows = Math.ceil(n / cols);
        if (rows * (th + tg) - tg <= avail) break;
    }
    GG.cols = cols;
    GG.tw = tw;
    GG.th = th;
    GG.tg = tg;
    GG.y = y;
    return GG;
}


function drawGroups(ctx, game) {
    const width = COLS * (L.tw + L.tg) - L.tg;
    const y = L.gy + L.chipH * 0.5;
    const items = INV_GROUPS.map((g) => {
        let have = 0;
        for (const c of g.cards)
            if (copiesOf(c.id) > 0) have++;
        return {
            g,
            name: t(g.name),
            count: `${have}/${g.cards.length}`
        };
    });


    let size = TX.chip,
        gap, total, er, tr = 3;
    const lay = (track, gk) => {
        tr = track;
        ctx.font = font(400, size);
        er = size * 0.5;
        gap = size * gk;
        total = gap * (items.length - 1);
        for (const it of items) {
            it.w = measure(ctx, it.name, tr) + size * 0.7 + measure(ctx, it.count, 1) + (it.g.key !== 'core' ? er * 2 + 7 : 0);
            total += it.w;
        }
        return total <= width;
    };
    for (;;) {
        if (lay(3, 2.2) || lay(1.5, 1.4)) break;
        if (size <= TX.chipMin) break;
        size -= 1;
    }
    let x = L.gx;
    for (let i = 0; i < items.length; i++) {
        addHit('invgrp', i, x - gap / 2, y - size - 10, items[i].w + gap, size + 26);
        const it = items[i],
            on = i === S.grp,
            hot = hoverIdx(game, 'invgrp') === i;
        const a = on ? 1 : hot ? 0.85 : 0.55;
        let cx = x;
        if (it.g.key !== 'core') {
            ctx.save();
            ctx.globalAlpha *= on || hot ? 1 : 0.7;
            drawLineEmblem(ctx, it.g.key, cx + er, y - size * 0.36, er, it.g.rgb);
            ctx.restore();
            cx += er * 2 + 7;
        }
        ctx.font = font(400, size);
        ctx.fillStyle = `rgba(232,232,240,${a})`;
        tracked(ctx, it.name, cx, y, tr, 'left');
        cx += measure(ctx, it.name, tr) + size * 0.7;
        ctx.fillStyle = on ? `rgb(${it.g.rgb})` : `rgba(200,200,210,${a * 0.8})`;
        tracked(ctx, it.count, cx, y, 1, 'left');
        if (on) {
            ctx.fillStyle = `rgb(${it.g.rgb})`;
            ctx.fillRect(x, y + 9, it.w, 2);
        }
        x += it.w + gap;
    }
}

function renderCards(ctx, game, W, now) {
    const GRID = grid();
    const owned = ownedCount();
    const all = dupeTotals();

    ctx.fillStyle = INK;
    const head = t('YOUR CARDS  {n} / {of}', {
        n: owned,
        of: TOTAL_CARDS
    });
    ctx.font = font(400, TX.head);
    tracked(ctx, head, L.gx, L.headY, 4, 'left');
    const hw = measure(ctx, head, 4);
    if (all.copies > 0) {
        ctx.fillStyle = 'rgba(200,200,210,0.7)';
        const dl = t('{n} DUPLICATES', {
            n: all.copies
        });
        ctx.font = font(300, TX.head2);
        tracked(ctx, '·  ' + dl, L.gx + hw + 20, L.headY, 3, 'left');
        const gridR = L.gx + COLS * (L.tw + L.tg) - L.tg;
        const armed = S.confirm === 'all' && S.confirmT > 0;
        const label = armed ? t('CONFIRM  +{n}', {
            n: all.coins
        }) : t('SELL ALL  +{n}', {
            n: all.coins
        });
        const sw = uiCompact() ? 170 : 210;
        btn(ctx, game, 'invsellall', 0, label, gridR - sw, L.headY - TX.head - 6, sw, TX.head + 16, armed ? 'hot' : 'gold', TX.head3);
    }


    if (INV_GROUPS.length > 1) drawGroups(ctx, game);
    MINI.names = NAMES;
    MINI.badgePx = BADGE;
    MINI.nameMin = 8;
    const G = gridGeom(GRID.length, (game.view && game.view.h) || 1080);
    for (let i = 0; i < GRID.length; i++) {
        const c = GRID[i];
        const x = L.gx + (i % G.cols) * (G.tw + G.tg);
        const y = G.y + Math.floor(i / G.cols) * (G.th + G.tg);
        const glow = S.glow && S.glow.has(c.id) ? clamp(S.glowT / 1.2, 0, 1) * (0.6 + 0.4 * Math.sin(now * 9 + i)) : 0;
        miniCard(ctx, c, x, y, G.tw, G.th, copiesOf(c.id), i === S.sel, now, glow, i === S.hover, MINI);
        addHit('invcard', i, x, y, G.tw, G.th);
    }


    const card = GRID[S.sel];
    const n = copiesOf(card.id);
    const px = L.px,
        py = L.py,
        pw = L.pw,
        ph = L.ph;
    const rgb = rarityRgb(card.rarity);
    ctx.fillStyle = 'rgba(13,13,19,0.92)';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(200,200,210,0.16)';
    ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
    ctx.fillStyle = `rgb(${rgb})`;
    ctx.fillRect(px, py, pw, 3);
    const s = L.faceS;
    const fy = py + (uiCompact() ? 18 : 24);
    ctx.save();
    ctx.translate(px + pw / 2 - (CARD_BOX.w * s) / 2, fy);
    ctx.scale(s, s);




    const real = (game.res && game.res.cssScale) || 0,
        here = cssPerUnit(ctx);
    const uiK = real > 0 && here > 0 ? here / (s * real) : 1;
    if (n > 0) {
        try {
            drawCardFace(ctx, card, `rgb(${rgb})`, rgb, now, FACE_READ_CSS / (s * cssScale(game) * uiK), true);
        } catch (e) {}
    } else {
        ctx.globalAlpha = 0.8;
        drawCardBack(ctx, now, rgb, backArt(card));
        ctx.globalAlpha = 1;
    }
    ctx.restore();
    let y = fy + CARD_BOX.h * s + (uiCompact() ? 30 : 44);
    const cx = px + pw / 2;
    const starter = STARTER_CARDS.indexOf(card.id) !== -1;
    if (n <= 0) {
        ctx.fillStyle = `rgb(${rgb})`;
        const trial = (() => {
            try {
                return onTrial(card.id);
            } catch (e) {
                return false;
            }
        })();
        const a = trial ? t('ON FREE TRIAL TODAY') : t('NOT FOUND YET');


        const aTr = fitLine(ctx, a, pw - 40, 6, 500, TX.own);
        tracked(ctx, a, cx, y, aTr);
        ctx.fillStyle = 'rgba(200,200,210,0.7)';
        const lp = card.pack ? LINE_PACKS.find((p) => p.line === card.pack) : null;
        const b = trial ? t('IT IS IN YOUR MATCHES UNTIL MIDNIGHT') :
            lp ?
            (packLocked(lp.id) ? t('FIND IT IN A {pack} FROM LEVEL {n}', {
                    pack: t(lp.name),
                    n: lp.level
                }) :
                t('FIND IT IN A {pack}', {
                    pack: t(lp.name)
                })) :
            card.rarity === 'rare' ?
            t('A RARE  ·  BEST ODDS IN THE DEARER PACKS') :
            t('OPEN PACKS IN THE CARDS TAB TO FIND IT');
        const bTr = fitLine(ctx, b, pw - 40, 3, 300, TX.line);
        tracked(ctx, b, cx, y + (uiCompact() ? 22 : 30), bTr);
        return;
    }
    ctx.fillStyle = INK;
    const own = starter ? t('STARTER CARD  ·  ALWAYS YOURS') : t('OWNED  ×{n}', {
        n
    });
    const oTr = fitLine(ctx, own, pw - 40, 6, 400, TX.own);
    tracked(ctx, own, cx, y, oTr);
    const d = dupesOf(card.id);
    const v = sellValue(card.id);
    y += uiCompact() ? 18 : 26;
    if (d <= 0) {
        ctx.fillStyle = 'rgba(200,200,210,0.62)';
        const why = starter ? t('STARTER CARDS ARE NEVER SOLD') : t('YOUR LAST COPY STAYS IN YOUR DECK');
        const wTr = fitLine(ctx, why, pw - 40, 3, 300, TX.why);
        tracked(ctx, why, cx, y + 10, wTr);
        return;
    }
    const bh = uiCompact() ? 38 : 48,
        bw = d > 1 ? (pw - 60) / 2 : Math.min(300, pw - 40);
    const armed1 = S.confirm === 'one:' + card.id && S.confirmT > 0;
    const l1 = armed1 ? t('CONFIRM  +{n}', {
        n: v
    }) : t('SELL 1  ·  +{n}', {
        n: v
    });
    const bx1 = d > 1 ? px + 20 : cx - bw / 2;
    btn(ctx, game, 'invsell1', 0, l1, bx1, y, bw, bh, armed1 ? 'hot' : 'gold', TX.btn);
    if (d > 1) {
        const armedN = S.confirm === 'dupes:' + card.id && S.confirmT > 0;
        const lN = armedN ? t('CONFIRM  +{n}', {
            n: v * d
        }) : t('SELL {n} DUPLICATES  ·  +{c}', {
            n: d,
            c: v * d
        });
        btn(ctx, game, 'invsellN', 0, lN, px + pw - 20 - bw, y, bw, bh, armedN ? 'hot' : 'gold', TX.btn);
    }
    ctx.fillStyle = 'rgba(200,200,210,0.55)';
    const keep = t('YOU ALWAYS KEEP ONE');
    const kTr = fitLine(ctx, keep, pw - 40, 3, 300, TX.keep);
    tracked(ctx, keep, cx, y + bh + (uiCompact() ? 18 : 26), kTr);
}








const MINI = {
    names: true,
    badgePx: 0,
    nameMin: 0
};
export function miniCard(ctx, card, x, y, w, h, copies, sel, now, glow = 0, hot = false, opts = null) {
    const rgb = rarityRgb(card.rarity);
    if (copies <= 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(w / CARD_BOX.w, h / CARD_BOX.h);
        ctx.globalAlpha *= sel ? 0.85 : hot ? 0.7 : 0.5;
        drawCardBack(ctx, 0, rgb, backArt(card));
        ctx.restore();
        if (sel || hot) {
            ctx.strokeStyle = sel ? INK : 'rgba(232,232,240,0.5)';
            ctx.lineWidth = sel ? 1.5 : 1;
            ctx.strokeRect(x - 1.5, y - 1.5, w + 3, h + 3);
        }
        return;
    }
    if (glow > 0) {
        ctx.fillStyle = `rgba(${rgb},${0.35 * glow})`;
        ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
    }
    ctx.fillStyle = '#15151d';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = `rgb(${rgb})`;
    ctx.fillRect(x, y, w, 3);
    const ps = w - 10;
    artPlate(ctx, card, x + 5, y + 9, ps, rgb);

    if (w >= 44 && (!opts || opts.names !== false)) {
        ctx.fillStyle = sel || hot ? '#ffffff' : 'rgba(225,225,235,0.85)';
        const nm = upper(t(card.name));
        const size = Math.max(7, Math.round(w * 0.12));
        fitFont(ctx, nm, w - 6, 0.5, 400, size, 6);


        const fm = /([0-9.]+)px/.exec(ctx.font);
        const nMin = opts && opts.nameMin ? opts.nameMin : 0;
        const k = cssPerUnit(ctx);
        if (!(fm && nMin && k > 0 && parseFloat(fm[1]) * k < nMin)) tracked(ctx, nm, x + w / 2, y + 9 + ps + (h - 9 - ps) / 2 + size * 0.35, 0.5);
    }
    ctx.strokeStyle = sel ? INK : hot ? 'rgba(232,232,240,0.6)' : `rgba(${rgb},0.45)`;
    ctx.lineWidth = sel ? 1.5 : 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (copies >= 2) {
        const bs = Math.max(14, w * 0.26, ((opts && opts.badgePx) || 0) * 2);
        ctx.fillStyle = COIN;
        rr(ctx, x + w - bs - 2, y + 4, bs, bs * 0.8, bs * 0.3);
        ctx.fill();
        ctx.fillStyle = '#1a1406';
        ctx.font = font(700, bs * 0.5);
        tracked(ctx, '×' + copies, x + w - 2 - bs / 2, y + 4 + bs * 0.58, 0);
    }
}



function packList() {
    return storedPacks();
}

function updatePacks(game, say) {
    const inp = game.input && game.input.players && game.input.players[0];
    const list = packList();
    const n = list.length;
    if (!n) return;
    if (inp && inp.leftPressed) S.packSel = (S.packSel + n - 1) % n;
    if (inp && inp.rightPressed) S.packSel = (S.packSel + 1) % n;
    const hov = hoverMovedIdx(game, 'invpack');
    if (hov >= 0) S.packSel = hov;
    S.packSel = clamp(S.packSel, 0, n - 1);
    let go = clickIdx(game, 'invopen');
    if (go < 0) go = clickIdx(game, 'invpack');
    if (go < 0 && inp && inp.confirmPressed) go = S.packSel;
    if (go < 0) return;
    consumeClick(game);
    S.packSel = go;
    const tier = list[go].tier;
    const W = (game.view && game.view.w) || 1920;
    const r = packRect(W, go, n);
    const from = {
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h
    };
    if (tier === 'starter') {
        openStarterInShop(game, from);
        return;
    }
    const res = openStoredPack(tier);
    if (res && res.ok) showPack(game, res, {
        from,
        say
    });
}

const PR = {
    x: 0,
    y: 0,
    w: 0,
    h: 0
};

function packRect(W, i, n) {
    const w = L.packW,
        h = w * (PACK_H / PACK_W);
    const total = n * w + (n - 1) * L.packG;
    PR.x = W / 2 - total / 2 + i * (w + L.packG);
    PR.y = L.packY;
    PR.w = w;
    PR.h = h;
    return PR;
}

function renderPacks(ctx, game, W, now) {
    const list = packList();
    if (!list.length) return;
    S.packSel = clamp(S.packSel, 0, list.length - 1);
    ctx.fillStyle = 'rgba(200,200,210,0.72)';
    const head = t('UNOPENED PACKS  ·  THEY ARE FREE, OPEN THEM');
    fitFont(ctx, head, W - 200, 4, 300, TX.head);
    tracked(ctx, head, W / 2, L.headY, 4);
    for (let i = 0; i < list.length; i++) {
        const {
            tier,
            n
        } = list[i];
        const r = packRect(W, i, list.length);
        const sel = i === S.packSel;
        ctx.save();
        ctx.translate(0, sel ? -10 : 0);
        drawPackArt(ctx, r.x, r.y, r.w, r.h, tier, now + i * 0.4);
        ctx.restore();
        addHit('invpack', i, r.x, r.y - 10, r.w, r.h + 10);
        const cx = r.x + r.w / 2;
        const pk = packById(tier);
        ctx.fillStyle = sel ? INK : 'rgba(225,225,235,0.8)';
        const name = pk ? t(pk.name) : '';
        const pTr = fitLine(ctx, name, r.w + L.packG - 10, 4, 300, TX.pack);
        tracked(ctx, name, cx, r.y + r.h + (uiCompact() ? 24 : 36), pTr);
        ctx.fillStyle = 'rgba(98,216,132,0.95)';
        ctx.font = font(500, TX.pack);
        tracked(ctx, '×' + n, cx, r.y + r.h + (uiCompact() ? 44 : 64), 2);
        const bw = Math.min(r.w, 160),
            bh = uiCompact() ? 36 : 46;
        btn(ctx, game, 'invopen', i, t('OPEN'), cx - bw / 2, r.y + r.h + (uiCompact() ? 58 : 84), bw, bh, sel ? 'green' : 'plain', TX.pack);
    }
}



function btn(ctx, game, id, idx, label, x, y, w, h, kind, size) {
    addHit(id, idx, x, y, w, h);
    const hov = hoverIdx(game, id) === idx;
    const col = kind === 'hot' ? '255,122,90' : kind === 'gold' ? '242,196,67' : kind === 'green' ? '98,216,132' : '232,232,240';
    ctx.fillStyle = `rgba(${col},${hov || kind === 'hot' ? 0.18 : 0.08})`;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = `rgba(${col},${hov || kind === 'hot' ? 0.95 : 0.6})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.fillStyle = kind === 'hot' ? '#ffd0c2' : kind === 'gold' ? '#ffe9a8' : kind === 'green' ? '#c9f5d4' : INK;
    const tr = fitLine(ctx, label, w - 16, 3, 400, size);
    tracked(ctx, label, x + w / 2, y + h / 2 + size * 0.36, tr);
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


export function _invState() {
    return S;
}


export function invSub() {
    return {
        sub: S.sub,
        shown: subsShown()
    };
}
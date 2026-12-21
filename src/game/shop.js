/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























import {
    hintFor
} from './hints.js';
import {
    uiCompact,
    isTouch
} from './device.js';
import {
    getCoins
} from './progression.js';
import {
    cardShopOn,
    packsOf,
    totalPacks,
    giftUnseen,
    markGiftSeen
} from './unlocks.js';
import {
    cardsTab,
    showGift
} from './shopcards.js';
import {
    invTab
} from './shopinv.js';
import {
    gunsTab
} from './shopguns.js';
import {
    drawPack,
    packBusy,
    packUnder,
    packKept
} from './cardpack.js';
import {
    starterPackBusy,
    drawStarterInShop
} from './starterpacks.js';
import {
    getColour
} from './identity.js';
import {
    tracked
} from './cardpick.js';
import {
    font,
    drawItems,
    hint,
    floorPx
} from './uitheme.js';
import {
    addHit,
    clickIdx,
    consumeClick,
    shiftHits
} from './pointer.js';
import {
    adTopUnder
} from './adtop.js';
import {
    clamp
} from '../shared.js';
import {
    wardrobe,
    stopGroove
} from './later.js';
import {
    track
} from '../analytics.js';
import {
    t,
    N_
} from '../i18n.js';
import {
    fitFont
} from './rewards.js';
import {
    noteShopOpen,
    takeGift,
    giftPreview
} from './shopguide.js';
import {
    glyphs
} from '../render/textw.js';
import {
    payWallet,
    payoutBusy,
    purseRight
} from './payout.js';
import {
    coinOfferOn,
    updateCoinOffer,
    drawCoinOffer,
    closeCoinOffer
} from './coinoffer.js';




const LAYOUT = {
    desktop: {
        titleY: 118,
        titleSize: 64,
        tabsY: 172,
        walletDX: 214,
        walletTextDX: 190,
        walletY: 100,
        walletTextY: 112,
        walletSize: 34,
    },
    compact: {
        titleY: 62,
        titleSize: 44,
        tabsY: 100,
        walletDX: 150,
        walletTextDX: 128,
        walletY: 52,
        walletTextY: 62,
        walletSize: 24,
    },
};
let L = LAYOUT.desktop;

function fit(game) {
    L = Object.assign({}, uiCompact() ? LAYOUT.compact : LAYOUT.desktop);
    L.keyPx = floorPx(game, 12, 9);
    L.tabPx = floorPx(game, 22, 9);
}

const COIN = '#f2c443';

const S = {
    msg: null,
    msgT: 0,
    msgBad: false,
    t: 0,
    tab: 'cos',
    cool: 0,
    wallet: -1,
    walletV: 0,
    walletTick: 0,
};
const TAB_NAME = {
    cards: N_('CARDS'),
    guns: N_('GUNS'),
    cos: N_('COSMETICS'),
    inv: N_('INVENTORY')
};
const TABS_ON = ['cards', 'cos', 'guns', 'inv'];
const TABS_OFF = ['cos', 'guns'];
const COOL = 0.3;
const NO_SAFE = {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
};
const ROOM = {
    w: 0,
    h: 0,
    side: {
        w: 0,
        y0: null,
        y1: null
    },
    top: 0,
    bottom: 0,
    safe: null,
    box: null,
    box2: null,
    boxMinW: 468
};


const HDR = {
    w: 0,
    tx0: 0,
    tx1: 0,
    tabsTop: 0,
    q: 0
};
const BOX_L = {
    x0: 0,
    y0: 0,
    x1: 0,
    y1: 0
};
const BOX_R = {
    x0: 0,
    y0: 0,
    x1: 0,
    y1: 0
};

function tabList() {
    return cardShopOn() ? TABS_ON : TABS_OFF;
}


function busy(game) {
    return starterPackBusy() || packBusy(game) || (S.tab === 'cards' && cardsTab.busy(game)) || (S.tab === 'inv' && invTab.busy(game)) ||
        (S.tab === 'guns' && gunsTab.busy(game));
}


function enterTab(key, sub, from = 'tab') {
    if (S.tab === 'cos' && key !== 'cos') wardrobe.leave();
    S.tab = key;
    S.msg = null;
    if (key === 'cards') cardsTab.enter();
    else if (key === 'guns') gunsTab.enter();
    else if (key === 'inv') invTab.enter(sub || '');
    else if (key === 'cos') wardrobe.enter(sub || '', from);
}

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}

function say(text, bad) {
    S.msg = text;
    S.msgT = 2.2;
    S.msgBad = !!bad;
}

export const shopScreen = {







    enter(game, tab = '', sub = '', from = '') {

        let first = false;
        try {
            first = noteShopOpen(from);
        } catch (e) {}
        track('shop_open', {
            from: from || '',
            first: first ? 1 : 0
        });
        if (S.tab === 'cos') wardrobe.leave();
        stopGroove();
        closeCoinOffer();
        S.msg = null;
        S.cool = 0;
        S.wallet = -1;
        if (tab === 'emotes') {
            tab = 'cos';
            sub = 'moves';
        }
        const list = tabList();
        let key = list.indexOf(tab) >= 0 ? tab : list[0];
        if (!tab && cardShopOn() && packsOf('starter') > 0) {
            key = 'inv';
            sub = 'packs';
        }
        S.tab = '';
        enterTab(key, sub, from || 'hub');

        if (cardShopOn() && giftUnseen()) {
            try {
                markGiftSeen();
            } catch (e) {}
        }



        if (cardShopOn()) {
            try {
                if (takeGift(first)) showGift(game, say, from, giftPreview());
            } catch (e) {}
        }
    },


    tab() {
        return tabList().indexOf(S.tab);
    },


    tabKey() {
        return S.tab;
    },


    cardsPage() {
        return cardsTab.page();
    },


    _header() {
        return { ...HDR
        };
    },


    covered(game) {
        return busy(game);
    },














    room(game) {
        const W = (game && game.view && game.view.w) || 1920;
        const H = (game && game.view && game.view.h) || 1080;
        const sf = (game && game.safe) || NO_SAFE;
        const compact = uiCompact();
        ROOM.w = W;
        ROOM.h = H;
        ROOM.safe = sf;
        ROOM.side.w = Math.max(0, (compact ? 36 : 110) - Math.max(sf.left, sf.right));
        ROOM.side.y0 = (compact ? LAYOUT.compact : LAYOUT.desktop).walletTextY + (compact ? 30 : 40) + 24;
        ROOM.side.y1 = H - 58 - 30;
        ROOM.box = ROOM.box2 = null;
        if (HDR.w === W && HDR.tabsTop > 0) {
            const lay = compact ? LAYOUT.compact : LAYOUT.desktop;
            const top = sf.top || 0;
            BOX_L.x0 = sf.left || 0;
            BOX_L.y0 = top;
            BOX_L.x1 = HDR.tx0 - 16;
            BOX_L.y1 = HDR.tabsTop - 4;
            BOX_R.x0 = HDR.tx1 + 16;
            BOX_R.y0 = top;
            BOX_R.x1 = Math.min(W - (sf.right || 0), purseRight(game, W) - lay.walletDX - 22 - 16);
            BOX_R.y1 = Math.min(HDR.tabsTop - 4, lay.walletTextY + (compact ? 30 : 40) - 30);
            ROOM.box = BOX_L;
            ROOM.box2 = BOX_R;
        }
        return ROOM;
    },






    keepsUnder(game, ctx) {
        return !starterPackBusy() && packKept(game, ctx);
    },


    selected() {
        return S.tab === 'cos' ? wardrobe.selected() : '';
    },


    update(game) {
        const inp = game.input && game.input.players && game.input.players[0];
        const typed = (game.input && game.input.typedFrame) || [];
        const rdt = (game.time && game.time.realDt) || 0;
        if (S.msgT > 0) S.msgT -= rdt;
        stepWallet(game, rdt);
        const list = tabList();
        if (list.indexOf(S.tab) < 0) enterTab(list[0]);



        if (coinOfferOn()) {
            updateCoinOffer(game, say);
            S.cool = COOL;
            return false;
        }


        if (busy(game)) {
            S.cool = COOL;
            if (S.tab === 'guns' && gunsTab.busy(game)) gunsTab.update(game, say);
            else if (S.tab === 'inv' || starterPackBusy()) invTab.update(game, say);
            else cardsTab.update(game, say, goInv);
            return false;
        }

        if (S.cool > 0) {
            S.cool -= rdt;
            if (inp && inp.confirmPressed) {
                S.cool = COOL;
                inp.confirmPressed = false;
            }
        }



        if (S.tab === 'cos' && wardrobe.capture() && clickIdx(game, 'shopback') < 0 && clickIdx(game, 'shoptab') < 0) {
            wardrobe.update(game, say);
            return false;
        }

        if (typed.includes('Backspace') || clickIdx(game, 'shopback') >= 0) {
            consumeClick(game);
            if (S.tab === 'cos') wardrobe.leave();
            stopGroove();
            return true;
        }


        const tabClick = clickIdx(game, 'shoptab');
        let ti = list.indexOf(S.tab);
        if (tabClick >= 0) {
            consumeClick(game);
            ti = tabClick;
        }
        if (typed.includes('q') || typed.includes('Q')) ti = Math.max(0, ti - 1);
        if (typed.includes('e') || typed.includes('E')) ti = Math.min(list.length - 1, ti + 1);
        const tab = list[clamp(ti, 0, list.length - 1)];
        if (tab !== S.tab) {
            stopGroove();
            sfx(game, 'cardHover', {
                rate: 0.95 + 0.07 * list.indexOf(tab)
            });
            enterTab(tab);
        }
        if (S.tab === 'cos') {
            wardrobe.update(game, say);
            return false;
        }
        if (S.tab === 'guns') {
            gunsTab.update(game, say);
            return false;
        }
        if (S.tab === 'cards') {
            cardsTab.update(game, say, goInv);
            return false;
        }
        if (S.tab === 'inv') {
            invTab.update(game, say);
            return false;
        }
        return false;
    },

    render(game, ctx) {
        const W = (game.view && game.view.w) || 1920;
        const H = (game.view && game.view.h) || 1080;
        const rdt = (game.time && game.time.realDt) || 0;
        S.t += rdt;
        const now = S.t;
        fit(game);


        if (!starterPackBusy() && packUnder(ctx, game)) {
            ctx.save();
            drawPack(ctx, W, H, game, now);
            drawCoinOffer(ctx, W, H, game, now);
            ctx.restore();
            return;
        }
        let colour = 0;
        try {
            colour = getColour();
        } catch (e) {}
        const coins = getCoins();

        ctx.save();
        ctx.fillStyle = 'rgba(7,7,11,0.88)';
        ctx.fillRect(0, 0, W, H);






        const foot = adTopUnder(game, W / 2 - 420, W / 2 + 420);
        const tabsY = foot > 0 ? Math.max(L.tabsY, Math.ceil(foot + 40)) : L.tabsY;
        const bump = tabsY - L.tabsY;
        ctx.fillStyle = '#e8e8f0';
        ctx.font = font(200, L.titleSize);
        fitFont(ctx, t('SHOP'), W - 2 * L.walletDX - 40, 26, 200, L.titleSize);
        let tw = 0;
        if (foot > 0) {
            for (const ch of glyphs(t('SHOP'))) tw += ctx.measureText(ch).width + 26;
            tw -= 26;
        } else tw = tracked(ctx, t('SHOP'), W / 2, L.titleY, 26);
        const total = drawTabs(ctx, W, tabsY, now);
        HDR.w = W;
        HDR.tx0 = W / 2 - tw / 2;
        HDR.tx1 = W / 2 + tw / 2;
        HDR.tabsTop = tabsY - 30;
        HDR.q = W / 2 - total / 2 - 30;



        const WP = purseRight(game, W);
        const purse = payWallet('coins', coins, {
            x: WP - L.walletDX - 22,
            y: L.walletY - 24,
            w: L.walletDX - 18,
            h: 48,
            ix: WP - L.walletDX,
            iy: L.walletY,
            where: 'shop',
        });
        const shown = Math.max(0, (S.wallet >= 0 ? S.wallet : coins) - (coins - purse.n));
        const pk = purse.kick;
        coin(ctx, WP - L.walletDX, L.walletY, 15 * (1 + 0.18 * pk), now);
        ctx.fillStyle = S.walletV < 0 ? '#ffb3a0' : S.walletV > 0 || pk > 0 ? '#c9f5d4' : COIN;
        ctx.font = font(300, floorPx(game, L.walletSize, 10));
        ctx.save();
        ctx.translate(WP - L.walletTextDX, L.walletTextY);
        if (pk > 0) ctx.scale(1 + 0.1 * pk, 1 + 0.1 * pk);
        tracked(ctx, String(shown), 0, 0, 3, 'left');
        ctx.restore();

        const msg = S.msg && S.msgT > 0 ? S.msg : null;
        const msgA = clamp(S.msgT / 0.4, 0, 1);



        if (bump > 0) {
            const y0 = L.tabsY + 30;
            const A = Math.max(1, H - 150 - y0);
            const k = Math.max(0.5, (A - bump) / A);
            ctx.save();
            ctx.translate(W / 2, y0 + bump);
            ctx.scale(k, k);
            ctx.translate(-W / 2, -y0);
            shiftHits(W / 2 * (1 - k), y0 * (1 - k) + bump, k);
        }
        try {
            if (S.tab === 'cos') {
                wardrobe.render(game, ctx, {
                    t: now,
                    colour,
                    msg,
                    msgBad: S.msgBad,
                    msgA
                });
            } else if (S.tab === 'cards') {
                cardsTab.render(game, ctx, {
                    t: now,
                    coins
                });
            } else if (S.tab === 'guns') {
                gunsTab.render(game, ctx, {
                    t: now,
                    msg,
                    msgBad: S.msgBad,
                    msgA
                });
            } else if (S.tab === 'inv') {
                invTab.render(game, ctx, {
                    t: now,
                    colour
                });
            }
        } finally {
            if (bump > 0) {
                shiftHits(0, 0);
                ctx.restore();
            }
        }



        if (msg && S.tab !== 'guns' && S.tab !== 'cos') {
            ctx.globalAlpha = msgA;
            ctx.fillStyle = S.msgBad ? 'rgba(226,86,74,0.9)' : '#ffe9a8';
            fitFont(ctx, S.msg, W * 0.4, 4, 400, uiCompact() ? 14 : 17);
            tracked(ctx, S.msg, W - 40, L.walletTextY + (uiCompact() ? 30 : 40), 4, 'right');
            ctx.globalAlpha = 1;
        }

        drawItems(ctx, W, H - 118, [t('BACK')], -1, now, 'shopback');
        const hk = S.tab === 'cos' ? wardrobe.hintKey() : HINT[S.tab] || 'shopWear';


        const keys = hintFor(hk).split(/\s{3,}/).filter((p) => p.split('  ')[0].trim() !== t('BACKSPACE')).join('     ');
        hint(ctx, W, H - 58, keys, now, W - 80, floorPx(game, 0, 9));


        if (S.tab === 'guns') gunsTab.renderOver(game, ctx, now);
        if (S.tab === 'cards') cardsTab.renderOver(game, ctx, now);
        if (starterPackBusy()) drawStarterInShop(ctx, game, now);
        else if (packBusy(game)) drawPack(ctx, W, H, game, now);
        drawCoinOffer(ctx, W, H, game, now);
        ctx.restore();
    },
};

const HINT = {
    cards: 'shopCards',
    guns: 'shopGuns',
    inv: 'shopInv'
};


function goInv() {
    enterTab('inv', 'cards');
}






function stepWallet(game, rdt) {
    const coins = getCoins();
    if (S.wallet < 0) {
        S.wallet = coins;
        S.walletV = 0;
        return;
    }
    const d = coins - S.wallet;
    if (!d) {
        S.walletV = 0;
        return;
    }
    if (d > 0 && payoutBusy('coins')) {
        S.wallet = coins;
        S.walletV = 0;
        return;
    }
    const stepN = Math.max(1, Math.ceil(Math.abs(d) * Math.min(1, rdt * 9)));
    S.wallet += Math.sign(d) * Math.min(Math.abs(d), stepN);
    S.walletV = Math.sign(d);
    S.walletTick -= rdt;
    if (S.walletTick <= 0) {
        S.walletTick = 0.06;
        sfx(game, 'coin', {
            rate: d < 0 ? 0.8 : 1.15,
            gain: 0.25
        });
    }
}

function drawTabs(ctx, W, y, now) {
    const list = tabList();
    const names = list.map((k) => t(TAB_NAME[k]));
    const gap = list.length > 2 ? 56 : 70;
    let size = L.tabPx || 22;
    let widths, total;

    for (;;) {
        ctx.font = font(300, size);
        widths = names.map((s) => {
            let w = 0;
            for (const ch of glyphs(s)) w += ctx.measureText(ch).width + 8;
            return w - 8;
        });
        total = gap * (list.length - 1);
        for (const w of widths) total += w;
        if (total <= W - 2 * (L.walletDX + 30) || size <= 13) break;
        size--;
    }
    let x = W / 2 - total / 2;
    for (let i = 0; i < list.length; i++) {
        const on = list[i] === S.tab;
        const cx = x + widths[i] / 2;
        ctx.fillStyle = on ? '#e8e8f0' : 'rgba(200,200,210,0.66)';
        tracked(ctx, names[i], cx, y, 8);
        if (on) {
            ctx.strokeStyle = `rgba(232,232,240,${0.55 + 0.25 * Math.sin(now * 3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cx - widths[i] / 2, y + 12);
            ctx.lineTo(cx + widths[i] / 2, y + 12);
            ctx.stroke();
        }

        if (list[i] === 'inv' && !on) {
            const n = totalPacksShown();
            if (n > 0) {
                ctx.fillStyle = 'rgba(98,216,132,0.95)';
                ctx.font = font(700, 12);
                tracked(ctx, String(n), cx + widths[i] / 2 + 12, y - 12, 0);
                ctx.font = font(300, size);
            }
        }
        addHit('shoptab', i, x - gap / 2 + 4, y - 30, widths[i] + gap - 8, 50);
        x += widths[i] + gap;
    }

    if (!isTouch()) {
        ctx.fillStyle = 'rgba(200,200,210,0.57)';
        ctx.font = font(400, L.keyPx || 12);
        tracked(ctx, 'Q', W / 2 - total / 2 - 30, y - 2, 0);
        tracked(ctx, 'E', W / 2 + total / 2 + 30, y - 2, 0);
    }
    return total;
}


function totalPacksShown() {
    return totalPacks();
}

function coin(ctx, x, y, r, t) {
    ctx.fillStyle = '#b8862a';
    ctx.beginPath();
    ctx.arc(x, y + r * 0.12, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COIN;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,20,0.55)';
    ctx.lineWidth = Math.max(1, r * 0.14);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    const g = (t * 0.6) % 1;
    if (g < 0.25) {
        ctx.strokeStyle = `rgba(255,255,255,${0.8 * Math.sin((g / 0.25) * Math.PI)})`;
        ctx.lineWidth = Math.max(1, r * 0.18);
        ctx.beginPath();
        ctx.moveTo(x - r * 0.35, y - r * 0.55);
        ctx.lineTo(x - r * 0.05, y - r * 0.2);
        ctx.stroke();
    }
}
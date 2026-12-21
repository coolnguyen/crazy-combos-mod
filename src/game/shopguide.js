/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */








































import {
    saveSet,
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    getCoins
} from './progression.js';
import {
    packById
} from './cardshop.js';
import {
    totalPacks,
    cardShopOn
} from './unlocks.js';
import {
    tipSeen
} from './progress.js';
import {
    loadStats
} from './stats.js';
import {
    track
} from '../analytics.js';

const KEY = 'br_guide';


function localFlag(name, value) {
    try {
        if (typeof location === 'undefined') return false;
        if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return false;
        return new URLSearchParams(location.search).get(name) === value;
    } catch (e) {
        return false;
    }
}


const TEST = localFlag('guide', 'new');

const GIFT_TEST = localFlag('gift', '1');
let giftShown = false;

let st = null;

function state() {
    if (st) return st;
    const o = TEST ? null : saveGetJson(KEY, null);
    st = {
        shop: o && o.shop ? 1 : 0,
        win: o && o.win ? 1 : 0,
        play: o && (o.play === 1 || o.play === 2) ? o.play : 0,
        gift: o && o.gift ? 1 : 0,
    };
    if (!o && !TEST && knewShop()) st.shop = 1;
    return st;
}

function save() {
    if (TEST) return;
    saveSetJson(KEY, {
        v: 1,
        shop: st.shop,
        win: st.win,
        play: st.play,
        gift: st.gift
    });
}


function knewShop() {
    try {
        if (tipSeen('shopCards') || tipSeen('shop')) return true;
    } catch (e) {}
    try {
        const th = saveGetJson('br_theme', null);
        if (th && th.seen) return true;
    } catch (e) {}
    try {
        const c = saveGetJson('br_cards', null);
        if (c && c.giftSeen) return true;
    } catch (e) {}
    return false;
}




export function packsToOpen() {
    let n = 0;
    try {
        const pk = packById('basic');
        if (pk && pk.price > 0) n += Math.floor(Math.max(0, getCoins()) / pk.price);
    } catch (e) {}
    try {
        n += totalPacks();
    } catch (e) {}
    try {
        if (giftWaiting()) n += 1;
    } catch (e) {}
    return n;
}


export function packNote(n) {
    return n > 0 ? (n > 99 ? '×99+' : `×${n}`) : '';
}


export function shopOpened() {
    return !!state().shop;
}















export function endGuide(game, m) {
    const aw = (game && game.award) || null;
    let g = m._sg;
    if (!g || g.aw !== aw) {
        g = m._sg = {
            aw,
            lvl: decide(aw),
            n: 0,
            on: false,
            loud: false,
            touched: false,
            chose: false,
            litAt: -1
        };
    }
    g.n = packsToOpen();
    g.on = g.lvl > 0 && g.n > 0;
    g.loud = g.on && g.lvl === 2;
    return g;
}

function decide(aw) {
    const s = state();
    if (s.shop) return 0;


    if (aw && aw.s && aw.s.won && !s.win && packsToOpen() > 0) {
        s.win = 1;
        save();
        let wins = 0;
        try {
            wins = loadStats().wins | 0;
        } catch (e) {
            wins = 0;
        }
        if (TEST || wins <= 1) return 2;
    }
    return 1;
}









export function noteShopOpen(from) {
    const s = state();
    const first = !s.shop;
    if (!first) return false;
    s.shop = 1;
    if (from === 'end' && !s.play) {
        s.play = 1;
        track('guide', {
            s: 'arm'
        });
    }
    save();
    return true;
}


export function giftWaiting() {
    if (!cardShopOn()) return false;
    if (GIFT_TEST) return !giftShown;
    const s = state();
    return !s.shop && !s.gift;
}







export function takeGift(first) {
    if (GIFT_TEST) {
        if (giftShown) return false;
        giftShown = true;
        return true;
    }
    const s = state();
    if (!first || s.gift) return false;
    s.gift = 1;
    save();
    return true;
}


export function giftPreview() {
    return GIFT_TEST;
}




export function guideLit() {
    return state().play === 1;
}






export function litAction(screen) {
    if (state().play !== 1) return '';
    if (screen === 'main') return 'play';
    return '';
}


export function guideStep(action) {
    if (state().play !== 1) return;
    track('guide', {
        s: action
    });
}


export function noteMatchStart(online) {
    const s = state();
    if (s.play !== 1) return;
    s.play = 2;
    save();
    track('guide', {
        s: 'done',
        online: online ? 1 : 0
    });
}




export function _resetGuide(over = null) {
    st = null;
    giftShown = false;
    if (over) {
        st = {
            shop: over.shop ? 1 : 0,
            win: over.win ? 1 : 0,
            play: over.play | 0,
            gift: over.gift ? 1 : 0
        };
        save();
    } else {
        try {
            saveSet(KEY, '');
        } catch (e) {}
    }
}


export function _reloadGuide() {
    st = null;
}
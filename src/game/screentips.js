/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




































import {
    markTip,
    tipSeen
} from './progress.js';
import {
    cardShopOn
} from './unlocks.js';
import {
    shopScreen
} from './shop.js';
import {
    uiCompact
} from './device.js';






const TIPS = {
    create: ['tipCreate'],
    browse: ['tipBrowse'],
};


const CARD_TIPS = ['tipCards'];
const CARD_KEY = 'shopCards';

function screenOf(game) {
    const menu = game && game.net && game.net.menu;
    return (menu && menu.screen) || null;
}


function placeOf(game) {
    const screen = screenOf(game);
    if (screen !== 'shop') return screen;
    let tab = '';
    try {
        tab = shopScreen.tabKey() || '';
    } catch (e) {}
    return `shop:${tab}`;
}

export function updateScreenTips(game) {
    if (!game || !game.vo) return;

    const place = placeOf(game);
    if (place === game.tipScreen) return;
    game.tipScreen = place;


    const said = game.tipSaid;
    if (said) {
        game.tipSaid = null;
        const cap = game.vo.caption;
        if (cap && said.includes(cap.id)) {
            try {
                game.vo.stop();
            } catch (e) {}
        }
    }

    if (!place) return;

    if (game.tutorial) return;
    let compact = false;
    try {
        compact = uiCompact();
    } catch (e) {}
    if (compact) return;

    const screen = screenOf(game);
    const cards = screen === 'shop' && cardShopOn();

    if (cards && place !== 'shop:cards' && place !== 'shop:') return;
    const key = cards ? CARD_KEY : screen;
    const lines = cards ? CARD_TIPS : TIPS[screen];
    if (!lines || tipSeen(key)) return;

    markTip(key);
    game.tipSaid = lines;
    game.vo.say(...lines);
}


export const _TIPS = TIPS;
export const _CARD_TIPS = CARD_TIPS;
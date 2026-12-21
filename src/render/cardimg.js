/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




















import {
    CARDS
} from '../combat/cards.js';

const BASE = 'assets/cardart/';


function normKey(card) {
    const s = String((card && (card.id || card.name)) || '');
    return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}



const FILE = Object.create(null);






for (const c of CARDS) FILE[normKey(c)] = c.variantOf || c.id;



const READY = Object.create(null);

let started = false;
let loading = 0;





export function preloadCardArt() {
    if (started) return;
    started = true;
    if (typeof Image === 'undefined') return;
    for (const key of Object.keys(FILE)) {
        const img = new Image();
        img.decoding = 'async';
        loading++;


        img.onload = () => {
            READY[key] = img;
            loading--;
        };
        img.onerror = () => {
            loading--;
        };
        img.src = `${BASE}${FILE[key]}.webp`;
    }
}


export function cardArtLoading() {
    return loading > 0;
}


export function cardImage(card) {
    return READY[normKey(card)] || null;
}






export function registerCardImage(id, img) {
    READY[normKey({
        id
    })] = img;
}


export function cardArtReady() {
    const want = Object.keys(FILE).length;


    return want > 0 && Object.keys(READY).length >= want;
}





export function cardArtManifest() {
    return { ...FILE
    };
}
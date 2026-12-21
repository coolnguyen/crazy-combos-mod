/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















import {
    saveGet,
    saveSet
} from '../save.js';
import {
    N_
} from '../i18n.js';
import {
    cleanPlayerName,
    cleanAvatar,
    guestName,
    isGuestName,
    samplePicture
} from './names.js';
import {
    sdkUserMode,
    sdkGetUser,
    sdkShowAuthPrompt,
    sdkOnAuth
} from '../sdk.js';

const KEY_GUEST = 'br_guest';
const KEY_COLOUR = 'br_colour';
const KEY_ROOM_COLOUR = 'br_room_colour';


export const PALETTE = [
    '#ff5a3c',
    '#3aa0ff',
    '#43d675',
    '#ffd23c',
    '#a06bff',
    '#ff9130',
    '#35d6d0',
    '#ff6bd0',
];


export const PALETTE_NAMES = [N_('RED'), N_('BLUE'), N_('GREEN'), N_('YELLOW'), N_('PURPLE'), N_('ORANGE'), N_('CYAN'), N_('PINK')];


export const TEAM_FAMILIES = [
    [0, 5, 3, 7],
    [1, 6, 2, 4],
];

export function colourCss(index) {
    const i = ((index | 0) % PALETTE.length + PALETTE.length) % PALETTE.length;
    return PALETTE[i];
}

export function teamOfColour(index) {
    return TEAM_FAMILIES[1].includes(index | 0) ? 1 : 0;
}



function read(key) {
    try {
        return saveGet(key);
    } catch (e) {
        return null;
    }
}

function write(key, value) {
    try {
        saveSet(key, value);
    } catch (e) {}
}







let memGuest = null;
let memColour = null;
let memRoomColour = null;
let cgUser = null;







export function refreshIdentity() {
    memGuest = null;
    memColour = null;
    memRoomColour = null;
}


function guest() {
    if (memGuest) return memGuest;
    const stored = read(KEY_GUEST);
    if (isGuestName(stored)) {
        memGuest = stored;
        return stored;
    }
    memGuest = guestName();
    write(KEY_GUEST, memGuest);
    return memGuest;
}


export function getName() {
    return cgUser ? cgUser.name : guest();
}


export function getAvatar() {
    return cgUser ? cgUser.av : '';
}


export function isLoggedIn() {
    return !!cgUser;
}


function userOf(u) {
    if (!u || typeof u !== 'object') return null;
    const name = cleanPlayerName(u.username);
    const av = cleanAvatar(u.profilePictureUrl);
    if (!name && !av) return null;

    return {
        name: name || guest(),
        av
    };
}

function urlParam(key) {
    try {
        const v = new URLSearchParams(window.location.search).get(key);
        return typeof v === 'string' ? v : '';
    } catch (e) {
        return '';
    }
}



let initP = null;
let loginBusy = false;
let loginDue = false;
let idleSince = 0;

const LAUNCH_WAIT_MS = 3000;
const IDLE_MS = 1500;






export function initCgUser() {
    if (initP) return initP;
    const fake = sdkUserMode() === 'live' ? '' : cleanPlayerName(urlParam('cguser'));
    if (fake) {
        cgUser = {
            name: fake,
            av: samplePicture(fake)
        };
        initP = Promise.resolve(cgUser);
        return initP;
    }
    if (!sdkUserMode()) {
        initP = Promise.resolve(null);
        return initP;
    }
    sdkOnAuth(onLogIn);
    const asked = sdkGetUser().then((u) => {
        const next = userOf(u);
        if (next) cgUser = next;
    });
    initP = Promise.race([asked, new Promise((r) => setTimeout(r, LAUNCH_WAIT_MS))]).then(() => cgUser);
    return initP;
}








function onLogIn(u) {
    const next = userOf(u);
    if (!next) return;
    if (!cgUser && sdkUserMode() === 'live') {
        loginDue = true;
        idleSince = 0;
    }
    cgUser = next;
}


export function canLogIn() {
    return !cgUser && !loginBusy && !loginDue && sdkUserMode() !== '';
}





export function logIn() {
    if (!canLogIn()) return Promise.resolve(false);
    loginBusy = true;
    return sdkShowAuthPrompt().then((u) => {
        loginBusy = false;
        onLogIn(u);
        return !!cgUser;
    });
}






export function loginReloadTick(idle, now = Date.now()) {
    if (!loginDue) return;
    if (!idle) {
        idleSince = 0;
        return;
    }
    if (!idleSince) {
        idleSince = now;
        return;
    }
    if (now - idleSince < IDLE_MS) return;
    loginDue = false;
    try {
        window.location.reload();
    } catch (e) {}
}




export function getColour() {
    if (memColour != null) return memColour;
    const raw = read(KEY_COLOUR);
    const v = raw == null ? null : parseInt(raw, 10);
    memColour = (typeof v === 'number' && isFinite(v) && v >= 0 && v < PALETTE.length) ? (v | 0) : 0;
    return memColour;
}

export function setColour(index) {
    const i = ((index | 0) % PALETTE.length + PALETTE.length) % PALETTE.length;
    memColour = i;
    write(KEY_COLOUR, i);
    return i;
}









export function getRoomColour() {
    if (memRoomColour == null) {
        const raw = read(KEY_ROOM_COLOUR);
        const v = raw == null ? null : parseInt(raw, 10);
        memRoomColour = (typeof v === 'number' && isFinite(v) && v >= 0 && v < PALETTE.length) ? (v | 0) : -1;
    }
    return memRoomColour >= 0 ? memRoomColour : getColour();
}


export function setRoomColour(index) {
    const i = ((index | 0) % PALETTE.length + PALETTE.length) % PALETTE.length;
    memRoomColour = i;
    write(KEY_ROOM_COLOUR, i);
    return i;
}




export function _setCgUserForTest(u) {
    cgUser = u ? userOf(u) : null;
    loginDue = false;
    initP = null;
}
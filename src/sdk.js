/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















import {
    isPlaygama
} from './platform.js';
import {
    bridgeUp,
    bridgeGameReady
} from './bridge.js';

let sdk = null;
let inited = false;
let pg = null;

export async function initSdk() {
    if (isPlaygama()) return initPlaygama();
    try {
        if (window.CrazyGames && window.CrazyGames.SDK) {
            await window.CrazyGames.SDK.init();
            sdk = window.CrazyGames.SDK;
            if (sdk.environment === 'disabled') sdk = null;
            inited = true;
        }
    } catch (e) {
        sdk = null;
    }
    return inited;
}







const PG_KEY = 'cc_save';
const PG_DEBOUNCE_MS = 2000;
const PG_MAX_WAIT_MS = 10000;
let pgMap = null;
let pgDirty = false;
let pgTimer = 0;
let pgFirstDirty = 0;

function pgFlush() {
    if (pgTimer) {
        clearTimeout(pgTimer);
        pgTimer = 0;
    }
    if (!pg || !pgDirty || !pgMap) return;
    pgDirty = false;
    pgFirstDirty = 0;
    let body = '';
    try {
        body = JSON.stringify(pgMap);
    } catch (e) {
        return;
    }
    try {
        Promise.resolve(pg.storage.set([PG_KEY], [body])).catch(() => {
            pgDirty = true;
        });
    } catch (e) {
        pgDirty = true;
    }
}


export function flushSave() {
    try {
        pgFlush();
    } catch (e) {}
}

function pgTouch() {
    pgDirty = true;
    const now = Date.now();
    if (!pgFirstDirty) pgFirstDirty = now;
    if (pgTimer) clearTimeout(pgTimer);
    const wait = Math.max(0, Math.min(PG_DEBOUNCE_MS, pgFirstDirty + PG_MAX_WAIT_MS - now));
    pgTimer = setTimeout(pgFlush, wait);
}


const pgData = {
    getItem(k) {
        return pgMap && Object.prototype.hasOwnProperty.call(pgMap, k) ? pgMap[k] : null;
    },
    setItem(k, v) {
        if (!pgMap) throw new Error('save not loaded');
        const s = String(v);
        if (pgMap[k] === s) return;
        pgMap[k] = s;
        pgTouch();
    },
    removeItem(k) {
        if (pgMap && Object.prototype.hasOwnProperty.call(pgMap, k)) {
            delete pgMap[k];
            pgTouch();
        }
    },
};

async function initPlaygama() {
    const b = await bridgeUp();
    if (!b) return false;
    pg = b;
    let raw = null;
    try {
        const got = await Promise.race([
            Promise.resolve(b.storage.get([PG_KEY])),
            new Promise((r) => setTimeout(() => r(null), 5000)),
        ]);
        raw = Array.isArray(got) ? got[0] : got && typeof got === 'object' ? got[PG_KEY] : null;
    } catch (e) {
        raw = null;
    }
    let map = null;
    if (typeof raw === 'string' && raw) {
        try {
            map = JSON.parse(raw);
        } catch (e) {
            map = null;
        }
    } else if (raw && typeof raw === 'object') map = raw;
    pgMap = {};
    if (map && typeof map === 'object')
        for (const k of Object.keys(map))
            if (map[k] != null) pgMap[k] = String(map[k]);
    try {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) pgFlush();
        });
        addEventListener('pagehide', pgFlush);
    } catch (e) {}
    inited = true;
    return true;
}

const pauseCbs = [];





export function onPlatformPause(cb) {
    if (typeof cb !== 'function') return;
    pauseCbs.push(cb);
    if (pauseCbs.length > 1 || !pg) return;
    try {
        const ev = (pg.EVENT_NAME && pg.EVENT_NAME.PAUSE_STATE_CHANGED) || 'pause_state_changed';
        pg.platform.on(ev, (paused) => {
            for (const f of pauseCbs) {
                try {
                    f(!!paused);
                } catch (e) {}
            }
        });
    } catch (e) {}
}

const safe = (fn, fallback) => {
    try {
        return fn();
    } catch (e) {
        return fallback;
    }
};


export function sdkLocale() {
    if (pg) {
        return safe(() => {
            const v = pg.platform && pg.platform.language;
            return typeof v === 'string' && v ? v : null;
        }, null);
    }
    if (!sdk) return null;
    return safe(() => {
        const info = sdk.user && sdk.user.systemInfo;
        const v = info && (info.locale || info.language);
        return typeof v === 'string' && v ? v : null;
    }, null);
}

export function loadingStart() {
    if (sdk) safe(() => sdk.game.loadingStart());
}
export function loadingStop() {
    if (sdk) safe(() => sdk.game.loadingStop());

    if (pg) bridgeGameReady(pg);
}
export function gameplayStart() {
    if (sdk) safe(() => sdk.game.gameplayStart());
}
export function gameplayStop() {
    if (sdk) safe(() => sdk.game.gameplayStop());
}
export function happytime() {
    if (sdk) safe(() => sdk.game.happytime());
}




export function sdkData() {
    if (pg && pgMap) return pgData;
    return sdk && sdk.data && typeof sdk.data.getItem === 'function' ? sdk.data : null;
}




export function getInviteParam(key) {
    if (!sdk || !sdk.game) return null;
    return safe(() => {
        const v = sdk.game.getInviteParam(key);
        return typeof v === 'string' && v ? v : null;
    }, null);
}


export function isInstantMultiplayer() {
    return !!(sdk && sdk.game && safe(() => sdk.game.isInstantMultiplayer, false));
}


export function inviteLink(params) {
    if (!sdk || !sdk.game || typeof sdk.game.inviteLink !== 'function') return Promise.resolve(null);
    try {
        return Promise.resolve(sdk.game.inviteLink(params)).then(
            (v) => (typeof v === 'string' && v ? v : null), () => null);
    } catch (e) {
        return Promise.resolve(null);
    }
}






export function updateRoom(code, joinable, params = null) {
    if (!sdk || !sdk.game) return;
    const inviteParams = params || {
        room: String(code)
    };
    safe(() => {
        if (typeof sdk.game.updateRoom === 'function') {
            sdk.game.updateRoom({
                roomId: String(code),
                isJoinable: !!joinable,
                inviteParams
            });
        } else if (joinable && typeof sdk.game.showInviteButton === 'function') {
            sdk.game.showInviteButton(inviteParams);
        }
    });
}


export function onCrazyGames() {
    return !!(sdk && safe(() => sdk.environment === 'crazygames', false));
}

export function leftRoom() {
    if (!sdk || !sdk.game) return;
    safe(() => {
        if (typeof sdk.game.leftRoom === 'function') sdk.game.leftRoom();
        else if (typeof sdk.game.hideInviteButton === 'function') sdk.game.hideInviteButton();
    });
}



let chatOffUrl = null;








export function chatDisabledBySdk() {
    if (chatOffUrl === null) {
        chatOffUrl = safe(() => /(?:^|[?&])disableChat=(?:true|1)(?:&|$)/.test(window.location.search), false);
    }
    if (chatOffUrl) return true;
    if (!sdk || !sdk.game) return false;
    return safe(() => !!(sdk.game.settings && sdk.game.settings.disableChat), false);
}



let muteUrl = null;







export function audioMutedBySdk() {
    if (muteUrl === null) {
        muteUrl = safe(() => /(?:^|[?&])muteAudio=(?:true|1)(?:&|$)/.test(window.location.search), false);
    }
    if (muteUrl) return true;
    if (!sdk || !sdk.game) return false;
    return safe(() => !!(sdk.game.settings && sdk.game.settings.muteAudio), false);
}


export function onSdkSettings(cb) {
    if (!sdk || !sdk.game || typeof sdk.game.addSettingsChangeListener !== 'function') return;
    safe(() => sdk.game.addSettingsChangeListener((s) => {
        try {
            cb(s || {});
        } catch (e) {}
    }));
}


export function onJoinRoom(cb) {
    if (!sdk || !sdk.game || typeof sdk.game.addJoinRoomListener !== 'function') return;
    safe(() => sdk.game.addJoinRoomListener((params) => {
        try {
            cb(params || {});
        } catch (e) {}
    }));
}









let userMode = null;


export function sdkUserMode() {
    if (userMode !== null) return userMode;
    if (!inited) return '';
    userMode = '';
    if (!sdk || !sdk.user) return userMode;
    const env = safe(() => sdk.environment, '');
    if (env === 'crazygames') {
        if (safe(() => !!sdk.user.isUserAccountAvailable, false)) userMode = 'live';
    } else if (env === 'local') {
        if (safe(() => /(?:^|[?&])cglogin=1(?:&|$)/.test(window.location.search), false)) userMode = 'test';
    }
    return userMode;
}

const userOrNull = (u) => (u && typeof u === 'object' ? u : null);






export function sdkGetUser() {
    if (!sdkUserMode()) return Promise.resolve(null);
    try {
        return Promise.resolve(sdk.user.getUser()).then(userOrNull, () => null);
    } catch (e) {
        return Promise.resolve(null);
    }
}






export function sdkShowAuthPrompt() {
    if (!sdkUserMode()) return Promise.resolve(null);
    try {
        return Promise.resolve(sdk.user.showAuthPrompt()).then(userOrNull,
            (e) => (e && e.code === 'userAlreadySignedIn' ? sdkGetUser() : null));
    } catch (e) {
        return Promise.resolve(null);
    }
}






export function sdkUserToken(ms = 6000) {
    if (!sdkUserMode() || typeof sdk.user.getUserToken !== 'function') return Promise.resolve(null);
    try {
        const asked = Promise.resolve(sdk.user.getUserToken()).then(
            (v) => (typeof v === 'string' && v ? v : null), () => null);
        return Promise.race([asked, new Promise((r) => setTimeout(() => r(null), ms))]);
    } catch (e) {
        return Promise.resolve(null);
    }
}






export function sdkListFriends(page = 1, size = 50) {
    if (!sdkUserMode() || typeof sdk.user.listFriends !== 'function') return Promise.resolve(null);
    try {
        return Promise.resolve(sdk.user.listFriends({
            page,
            size
        })).then((r) => {
            if (!r || !Array.isArray(r.friends)) return null;
            return {
                friends: r.friends,
                hasMore: !!r.hasMore
            };
        }, () => null);
    } catch (e) {
        return Promise.resolve(null);
    }
}






export function sdkOnAuth(cb) {
    if (!sdkUserMode() || typeof sdk.user.addAuthListener !== 'function') return;
    safe(() => sdk.user.addAuthListener((u) => {
        try {
            cb(userOrNull(u));
        } catch (e) {}
    }));
}
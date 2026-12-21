/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */










import {
    svcFetch,
    svcBase,
    backoffMs,
    busyMs
} from '../svcnet.js';
import {
    playerId,
    platform
} from '../analytics.js';
import {
    getName,
    getAvatar
} from './identity.js';

const POLL_MS = 60_000;
const RETRY_MS = 20_000;

const L = {
    board: null,
    at: 0,
    busy: false,
    sentWins: -1,
    sentName: '',
    sentAv: '',
    failed: false,
    fails: 0,
    retryIn: RETRY_MS,
};

function base() {
    try {
        return svcBase();
    } catch (e) {
        return '';
    }
}

function canReport() {
    try {
        const p = platform();
        return p !== 'local' && p !== 'bot';
    } catch (e) {
        return false;
    }
}


export function leaderboard() {
    return L.board;
}


export function leaderboardDown() {
    return !L.board && L.failed;
}


export function pollLeaderboard(wins) {
    if (L.busy || typeof fetch !== 'function') return;
    const now = Date.now();


    let name = '',
        av = '';
    try {
        name = getName();
        av = getAvatar();
    } catch (e) {
        name = '';
        av = '';
    }
    const report = canReport() && wins > 0 && (wins !== L.sentWins || name !== L.sentName || av !== L.sentAv);
    const wait = L.failed ? L.retryIn : report ? 3000 : POLL_MS;
    if (L.at && now - L.at < wait) return;
    const b = base();
    if (!b) return;
    L.at = now;
    L.busy = true;
    let aid = '';
    try {
        aid = playerId();
    } catch (e) {
        aid = '';
    }

    const req = report ?
        svcFetch('/lb', {
            method: 'POST',

            headers: {
                'content-type': 'text/plain;charset=UTF-8'
            },
            body: JSON.stringify(av ? {
                aid,
                name,
                wins,
                av
            } : {
                aid,
                name,
                wins
            }),
        }) :
        svcFetch(`/lb.json?aid=${encodeURIComponent(aid)}&wins=${wins | 0}`, {
            cache: 'no-store'
        });

    let asked = 0;
    const fail = () => {
        L.failed = true;
        L.retryIn = Math.max(backoffMs(L.fails++, RETRY_MS, 5 * 60_000), asked);
    };
    req.then((r) => {
            asked = busyMs(r);
            return r && r.ok ? r.json() : null;
        })
        .then((j) => {
            if (!j || !j.ok || !Array.isArray(j.top)) {
                fail();
                return;
            }
            L.board = j;
            L.failed = false;
            L.fails = 0;
            if (report) {
                L.sentWins = wins;
                L.sentName = name;
                L.sentAv = av;
            }
        })
        .catch(fail)
        .finally(() => {
            L.busy = false;
        });
}
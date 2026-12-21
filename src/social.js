/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









































import {
    svcFetch,
    svcBeacon,
    busyMs
} from './svcnet.js';
import {
    saveGet,
    saveGetJson,
    saveSet
} from './save.js';
import {
    getName,
    getAvatar,
    isLoggedIn
} from './game/identity.js';
import {
    sdkUserMode,
    sdkUserToken,
    sdkListFriends,
    inviteLink,
    getInviteParam,
    onCrazyGames
} from './sdk.js';
import {
    localProfile
} from './game/versus.js';
import {
    collectionStats
} from './game/unlocks.js';
import {
    loadStats
} from './game/stats.js';
import {
    CONTENT_VERSION
} from './game/update.js';
import {
    currentLang,
    N_
} from './i18n.js';
import {
    samplePicture
} from './game/names.js';
import {
    track
} from './analytics.js';
import {
    isDailyIndex
} from './game/dailymap/pool.js';
import {
    edgeArea
} from './edgecfg.js';
import {
    isEdgeCode
} from './netconfig.js';

const HELLO_RETRY_MS = [3000, 8000, 20000, 60000, 120000];
const POLL_TIMEOUT_MS = 35000;
const ACT_TIMEOUT_MS = 10000;
const STATUS_GAP_MS = 2000;
const LIVE_GAP_MS = 3000;
const CGF_GAP_MS = 60000;
const CGF_PRE_MS = 30000;
const RECENT_MAX = 30;
const RECENT_KEY = 'br_recent';
const USED_KEY = 'br_so_used';
const CGT_KEEP_MS = 5 * 60_000;
const CGT_SPARE_MS = 2 * 60_000;
const PID_RE = /^[a-z2-7]{10}$/;
const JOINING_SHOW_MS = 6000;
const JOIN_ROOM_MS = 10000;
const OUTGREW_MS = 3000;
const ROOM_LEFT_MS = 5000;


export const QUICK_LINES = [
    N_('READY!'), N_('ONE SEC'), N_("LET'S GO!"), N_('GG!'), N_('NICE!'), N_('REMATCH?'),
    N_('INVITE MORE?'), N_('2V2?'), N_('CUSTOM ROOM?'), N_('BACK SOON'), N_('THANKS!'), N_('HAHA'),
];








export const social = {
    state: 'off',
    pid: '',
    pk: '',
    me: null,
    fr: new Map(),
    rin: new Map(),
    rout: new Map(),
    bl: new Map(),
    party: null,
    inv: new Map(),
    later: new Set(),
    opt: {
        off: 0,
        nofr: 0
    },
    cg: {
        list: null,
        at: 0,
        busy: false
    },
    ui: [],
    chat: new Map(),
    pendingGo: null,
    adw: new Map(),


    cap: {
        pad: false,
        find: false
    },
};

const S = {
    game: null,
    tok: '',
    ev: 0,
    gen: 0,
    noSvc: false,
    helloBusy: false,
    helloFails: 0,
    retryAt: 0,
    wasLoggedIn: false,
    pendingJoin: null,
    joining: null,
    lastSt: '',
    stAt: 0,
    lastLive: '',
    liveAt: 0,
    matchKey: '',
    matchMembers: null,
    matchEnded: '',
    started: false,
    stopped: false,
    joinedId: '',
    joinAt: 0,
    joinRoom: '',
    pqGone: null,
    goTo: null,
    keptFor: '',
    keptAt: 0,
    apartAt: 0,
    want: false,
    wantAt: 0,
    used: false,
    probed: false,
    dropParty: false,
    adds: new Map(),
    cgt: '',
    cgtExp: 0,
    cgAsked: false,
    cgHas: false,
    cgPre: null,
};





const TK_ID_REFRESH_MS = 50 * 60_000;
const TK_PTY_REFRESH_MS = 8 * 60_000;
const TK = {
    id: '',
    pty: '',
    idAt: 0,
    ptyAt: 0,
    busy: null
};

function takeTickets(tk) {
    if (!tk || typeof tk !== 'object') return;
    const at = Date.now();
    if (typeof tk.id === 'string' && tk.id) {
        TK.id = tk.id;
        TK.idAt = at;
    }
    TK.pty = typeof tk.pty === 'string' ? tk.pty : '';
    TK.ptyAt = at;
}


export function edgeTickets() {
    return social.state === 'on' ? {
        id: TK.id,
        pty: TK.pty
    } : {
        id: '',
        pty: ''
    };
}






export function refreshTickets() {
    if (TK.busy) return TK.busy;
    if (social.state !== 'on' || !TK.id) return Promise.resolve(false);
    TK.busy = act('tk').then((r) => {
        TK.busy = null;
        if (r && r.ok && r.tk) {
            takeTickets(r.tk);
            return true;
        }
        return false;
    }, () => {
        TK.busy = null;
        return false;
    });
    return TK.busy;
}



function urlParam(k) {
    try {
        return new URLSearchParams(location.search).get(k) || '';
    } catch (e) {
        return '';
    }
}

function isLocalHost() {
    try {
        return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    } catch (e) {
        return false;
    }
}

let PARTIES = null;

export function partiesOn() {
    if (PARTIES === null) PARTIES = isLocalHost() && urlParam('parties') === '1';
    return PARTIES;
}

export function _partiesForTest(on) {
    PARTIES = !!on;
}

function keyName() {
    const sid = isLocalHost() ? urlParam('sid').replace(/[^a-z0-9]/gi, '').slice(0, 8) : '';
    return sid ? 'br_dk_' + sid : 'br_dk';
}
let memKey = '';

function randomKey() {
    const a = new Uint8Array(16);
    try {
        crypto.getRandomValues(a);
    } catch (e) {
        for (let i = 0; i < 16; i++) a[i] = Math.floor(Math.random() * 256);
    }
    let s = '';
    for (const b of a) s += 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_' [b & 63];
    return s + Date.now().toString(36);
}

function deviceKey() {
    try {
        const v = localStorage.getItem(keyName());
        if (v && /^[A-Za-z0-9_-]{16,64}$/.test(v)) return v;
        const k = randomKey();
        localStorage.setItem(keyName(), k);
        return k;
    } catch (e) {
        if (!memKey) memKey = randomKey();
        return memKey;
    }
}

function rotateKey() {
    const k = randomKey();
    try {
        localStorage.setItem(keyName(), k);
    } catch (e) {
        memKey = k;
    }
}




function h53(str, seed) {
    let h1 = 0xdeadbeef ^ seed,
        h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
        const ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36).padStart(11, '0');
}
const selfHash = (kind, s) => (h53('cc-self|' + kind + '|' + s, 7) + h53('cc-self|' + kind + '|' + s, 131)).slice(0, 20);


export const PAGE_TAB = randomKey().slice(0, 16);







export function selfTokens() {
    const out = [];
    try {
        out.push('d:' + selfHash('d', deviceKey()));
    } catch (e) {}
    try {
        if (isLoggedIn()) out.push('a:' + selfHash('a', String(getName() || '').toLowerCase()));
    } catch (e) {}
    return out;
}






function cgToken() {
    if (!isLoggedIn()) return Promise.resolve(null);
    const stand = sdkUserMode() !== 'live' ? urlParam('cguser') : '';
    if (stand) return Promise.resolve('dev:' + getName());
    if (S.cgt && Date.now() < S.cgtExp) return Promise.resolve(S.cgt);
    return sdkUserToken().then((tok) => {
        if (tok) {
            const exp = jwtExp(tok);
            S.cgt = tok;
            S.cgtExp = exp ? exp - CGT_SPARE_MS : Date.now() + CGT_KEEP_MS;
        }
        return tok;
    });
}


function jwtExp(tok) {
    try {
        const j = JSON.parse(atob(String(tok).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        return j && Number.isFinite(j.exp) ? j.exp * 1000 : 0;
    } catch (e) {
        return 0;
    }
}

function dropToken() {
    S.cgt = '';
    S.cgtExp = 0;
}


function usedBefore() {
    if (!S.used) {
        try {
            S.used = saveGet(USED_KEY) === '1';
        } catch (e) {}
    }
    return S.used;
}

function markUsed() {
    if (usedBefore()) return;
    S.used = true;
    try {
        saveSet(USED_KEY, '1');
    } catch (e) {}
}












function legacyProbe() {
    if (S.probed) return false;
    let v = null;
    try {
        v = saveGet(USED_KEY);
    } catch (e) {
        return false;
    }
    return v == null && recentPlayers().length > 0;
}

function probeAnswered() {
    if (S.probed || !S.wasLoggedIn || usedBefore()) return;
    S.probed = true;
    if (seen() || social.rin.size || social.inv.size || social.rout.size) {
        markUsed();
        return;
    }
    if (S.want) return;
    if (S.cgHas) return;
    try {
        if (saveGet(USED_KEY) == null) saveSet(USED_KEY, '0');
    } catch (e) {}
}


function mayHello() {
    return !isLoggedIn() || S.want || usedBefore() || legacyProbe() || S.cgHas;
}













function cgBootCheck() {
    if (S.cgAsked || !isLoggedIn()) return;
    S.cgAsked = true;
    cgFriendList().then((list) => {
        if (!list.length) return;
        S.cgHas = true;
        if (S.stopped || social.state !== 'idle' || !isLoggedIn()) return;
        S.cgPre = {
            list,
            at: Date.now()
        };
        track('so_start', {
            why: 'cgfriends'
        });
        S.retryAt = 0;
        hello();
    }, () => {});
}






export function wantSocial(why = '') {
    if (!S.started || S.stopped) return;
    if (!S.want) {
        S.want = true;
        S.wantAt = Date.now();
    }
    markUsed();
    if (social.state === 'idle') {
        track('so_start', {
            why: String(why || '').slice(0, 16)
        });
        S.retryAt = 0;
        hello();
    }
}


export function addQueued(pid) {
    return S.adds.has(pid);
}


export function wantedAt() {
    return S.wantAt;
}


async function cgHash(s) {
    try {
        const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s)));
        let hex = '';
        for (const b of new Uint8Array(d)) hex += b.toString(16).padStart(2, '0');
        return hex.slice(0, 24);
    } catch (e) {
        return '';
    }
}





function post(path, body, timeoutMs) {
    let payload = '';
    try {
        payload = JSON.stringify(body);
    } catch (e) {
        return Promise.resolve({
            ok: false,
            e: 'net'
        });
    }
    return svcFetch(path, {
        method: 'POST',
        headers: {
            'content-type': 'text/plain'
        },
        body: payload,
    }, {
        timeout: timeoutMs
    }).then((r) => (r ?
        r.json().then((j) => j || {
            ok: false
        }, () => ({
            ok: false,
            e: 'json',
            status: r.status
        })) :
        {
            ok: false,
            e: 'net'
        }), () => ({
        ok: false,
        e: 'net'
    }));
}


export function act(a, body = {}) {
    if (social.state !== 'on' || !S.tok) return Promise.resolve({
        ok: false,
        e: 'off'
    });
    return post('/so/act', {
        tok: S.tok,
        a,
        ...body
    }, ACT_TIMEOUT_MS).then((r) => {
        if (r && !r.ok && (r.e === 'auth' || r.e === 'taken')) lost(r.e);
        return r || {
            ok: false
        };
    });
}



function profileNow() {
    const g = S.game;
    try {
        return g ? localProfile(g) : null;
    } catch (e) {
        return null;
    }
}

function collectionNow() {
    try {
        const c = collectionStats();
        const st = loadStats();
        const top = st && st.picks ? Object.keys(st.picks).sort((a, b) => st.picks[b] - st.picks[a]).slice(0, 8) : [];
        return {
            have: c.owned | 0,
            total: c.total | 0,
            top
        };
    } catch (e) {
        return null;
    }
}

async function hello() {
    if (S.helloBusy || S.stopped) return;

    if (!mayHello()) {
        S.gen++;
        S.tok = '';
        social.state = 'idle';
        S.wasLoggedIn = true;
        cgBootCheck();
        return;
    }
    S.helloBusy = true;
    S.gen++;
    if (social.state !== 'on') social.state = 'hello';
    const body = {
        dk: deviceKey(),
        n: getName(),
        lang: currentLang(),
        cv: CONTENT_VERSION,
        prof: profileNow(),
        col: collectionNow()
    };


    const ar = edgeArea();
    if (ar) body.ar = ar;
    S.wasLoggedIn = isLoggedIn();
    if (S.wasLoggedIn) {
        const tok = await cgToken();
        if (!tok) {
            S.helloBusy = false;
            helloFailed();
            return;
        }
        body.cgt = tok;
    }
    const r = await post('/so/hello', body, ACT_TIMEOUT_MS);
    S.helloBusy = false;

    if (S.stopped) return;
    if (r && r.ok) {
        if (r.rotate) rotateKey();
        apply(r);
        S.helloFails = 0;
        social.state = 'on';
        probeAnswered();
        if (S.dropParty) {
            S.dropParty = false;
            act('pleave');
        }
        S.lastSt = '';
        const gen = S.gen;
        pollLoop(gen);
        if (S.pendingJoin) {
            const j = S.pendingJoin;
            S.pendingJoin = null;
            joinVia(j.via, j.k);
        }
        sendQueuedAdds();
        if (isLoggedIn()) refreshCgFriends(false);
        return;
    }
    if (r && r.e === 'token') dropToken();
    if (r && r.e === 'rotate') {
        rotateKey();
        S.retryAt = Date.now() + 200;
        social.state = 'down';
        return;
    }


    if (r && r.status === 404) {
        S.noSvc = true;
        social.state = 'off';
        return;
    }
    helloFailed(r);
}

function helloFailed(r) {
    social.state = 'down';


    const wait = Math.round(HELLO_RETRY_MS[Math.min(S.helloFails, HELLO_RETRY_MS.length - 1)] * (0.75 + Math.random() * 0.5));
    S.retryAt = Date.now() + Math.max(wait, busyMs(r));
    S.helloFails++;
}


function lost(why) {
    S.gen++;
    S.tok = '';
    if (why === 'taken') {
        social.state = 'taken';
        return;
    }
    social.state = 'down';
    S.retryAt = Date.now() + 500;
}






export function sessionToken() {
    return social.state === 'on' ? S.tok : '';
}


export function reclaim() {
    if (social.state === 'taken' || social.state === 'down') {
        S.retryAt = 0;
        hello();
    }
}







export function stopSocial() {
    S.stopped = true;
    S.gen++;
    S.tok = '';
    S.pendingJoin = null;
    social.state = 'off';
}

function cardMap(list) {
    const m = new Map();
    for (const c of list || [])
        if (c && c.pid) m.set(c.pid, c);
    return m;
}

function apply(r) {
    S.tok = r.tok;
    S.ev = r.ev | 0;
    social.pid = r.pid;
    social.pk = r.pk;
    social.me = r.me || null;
    social.fr = cardMap(r.fr);
    social.rin = cardMap(r.rin);
    social.rout = cardMap(r.rout);
    social.bl = cardMap(r.bl);
    social.party = r.party || null;


    S.dropParty = !partiesOn() && !!social.party;
    if (S.dropParty) social.party = null;
    social.opt = r.opt || {
        off: 0,
        nofr: 0
    };
    social.cap = {
        pad: r.pad === 1,
        find: r.find === 1
    };
    social.inv = new Map();
    for (const v of r.inv || []) {
        if (!v || !v.from || !v.from.pid) continue;
        if (partiesOn()) {
            social.inv.set(v.from.pid, v);
            continue;
        }

        const room = inviteRoomOf(v.from);
        if (room) social.inv.set(v.from.pid, { ...v,
            room
        });
    }
    TK.id = '';
    TK.pty = '';
    takeTickets(r.tk);
}



async function pollLoop(gen) {
    let back = 0;
    while (gen === S.gen && social.state === 'on') {
        const r = await post('/so/poll', {
            tok: S.tok,
            ev: S.ev
        }, POLL_TIMEOUT_MS);
        if (gen !== S.gen) return;
        if (r && r.ok) {
            back = 0;
            if (typeof r.ev === 'number') S.ev = r.ev;
            for (const e of r.events || []) {
                try {
                    handle(e);
                } catch (x) {}
            }
            continue;
        }
        if (r && (r.e === 'auth' || r.e === 'resync' || r.e === 'taken')) {
            if (r.e === 'taken') {
                lost('taken');
                return;
            }
            lost('auth');
            return;
        }
        back = Math.min(30000, back ? back * 2 : 2000);
        const wait = Math.max(Math.round(back * (0.5 + Math.random())), busyMs(r));
        await new Promise((res) => setTimeout(res, wait));
    }
}

const ui = (k, o = {}) => {
    social.ui.push({
        k,
        at: Date.now(),
        ...o
    });
    if (social.ui.length > 40) social.ui.shift();
};

function handle(e) {
    switch (e.e) {
        case 'fr+':
            {
                social.fr.set(e.p.pid, e.p);
                social.rin.delete(e.p.pid);
                social.rout.delete(e.p.pid);
                ui('friend', {
                    p: e.p,
                    why: e.why || ''
                });
                break;
            }
        case 'fr-':
            social.fr.delete(e.pid);
            break;
        case 'rq+':
            {
                if (social.bl.has(e.p.pid)) break;
                social.rin.set(e.p.pid, e.p);
                ui('request', {
                    p: e.p
                });
                break;
            }
        case 'rq-':
            social.rin.delete(e.pid);
            break;
        case 'ro-':
            social.rout.delete(e.pid);
            break;
        case 'pr':
            {
                const old = social.fr.get(e.p.pid);
                if (!old) break;
                social.fr.set(e.p.pid, e.p);
                if (!old.on && e.p.on) ui('online', {
                    p: e.p
                });
                if (!partiesOn()) roomInviteMoved(e.p);
                break;
            }
        case 'pi':
            {
                const from = e.from;
                if (!from || !from.pid) break;
                let room = '';
                if (!partiesOn()) {



                    room = inviteRoomOf(from);
                    if (!room) {
                        act('pdec', {
                            pid: from.pid
                        });
                        break;
                    }


                    if (social.fr.has(from.pid)) social.fr.set(from.pid, from);
                }
                social.inv.set(from.pid, {
                    from,
                    at: Date.now(),
                    exp: e.exp,
                    n: e.n | 0,
                    later: 0,
                    room
                });
                ui('invite', {
                    p: from,
                    n: e.n | 0,
                    room
                });
                break;
            }
        case 'pi-':
            {
                if (social.inv.delete(e.pid)) ui('inviteGone', {
                    pid: e.pid
                });
                social.later.delete(e.pid);
                break;
            }
        case 'pt':
            {


                if (!partiesOn()) {
                    const mine = !!(e.party && Array.isArray(e.party.mem) && e.party.mem.some((m) => m && m.pid === social.pid));
                    social.party = null;
                    if (mine) act('pleave');
                    break;
                }
                const before = social.party;
                social.party = e.party || null;

                if ('pty' in e) {
                    TK.pty = typeof e.pty === 'string' ? e.pty : '';
                    TK.ptyAt = Date.now();
                }
                const me = social.pid;
                if (e.joined && e.joined !== me) {
                    const m = e.party && e.party.mem.find((x) => x.pid === e.joined);

                    const grow = e.party && e.party.lead === me ? searchGrew(e.party) : '';
                    ui('joined', {
                        p: m || {
                            pid: e.joined,
                            n: ''
                        },
                        via: e.via || '',
                        grow
                    });
                    outgrewLate(e.party);
                    roomRetell();
                } else if (e.joined === me) {
                    joinedNow(e.party);
                    if (!before) ui('inParty', {
                        lead: e.party && e.party.mem.find((x) => x.pid === e.party.lead)
                    });
                }
                if (e.left && e.left !== me) {
                    const m = before && before.mem.find((x) => x.pid === e.left);

                    ui('left', {
                        p: m || {
                            pid: e.left,
                            n: ''
                        },
                        why: (e.why === 'empty' && e.lw) || e.why || ''
                    });
                }
                if (!e.party && before) ui('partyOver', {
                    why: e.why || ''
                });
                if (e.later) ui('later', {
                    pid: e.later
                });
                break;
            }
        case 'pg':
            {
                if (e.lead === social.pid || !partiesOn()) break;
                const code = String(e.code || '').toUpperCase();
                const kind = e.kind === '2v2' ? '2v2' : 'room';
                if (!goWorks(code, kind)) break;
                social.pendingGo = {
                    code,
                    kind,
                    at: Date.now()
                };
                ui('go', {
                    kind
                });
                break;
            }
        case 'pc':
            {
                social.chat.set(e.pid, {
                    q: e.q | 0,
                    at: Date.now()
                });
                ui('chat', {
                    pid: e.pid,
                    q: e.q | 0
                });
                break;
            }
        case 'pa':
            {



                const pid = cleanPid(e.pid);
                if (!pid || pid === social.pid) break;
                if (e.k === 's') social.adw.set(pid, {
                    at: Date.now(),
                    sync: e.sync ? 1 : 0,
                    w: e.w === 'mm' || e.w === 'start' ? e.w : ''
                });
                else social.adw.delete(pid);
                break;
            }
        default:
            break;
    }
}






function roomRetell() {
    const p = social.party;
    const net = S.game && S.game.net;
    if (!p || p.lead !== social.pid || !net || !net.code || net.playing) return;
    const meta = net.roomState && net.roomState.meta;
    if (!meta || meta.ltm || meta.sandbox || meta.pq) return;
    partyGo(String(net.code).toUpperCase(), 'room');
}













function searchGrew(party) {
    const net = S.game && S.game.net;
    if (!net || typeof net.partySearch !== 'function' || !Array.isArray(party.mem)) return '';
    const n = party.mem.length;
    if (n === 2 && net.code && net.menu && net.menu.screen === 'searching' && !net.playing) {
        const meta = net.roomState && net.roomState.meta;
        if (meta && meta.pq) {
            partyGo(String(net.code).toUpperCase(), '2v2');
            return 'duo';
        }
    }
    const how = n === 2 ? 'duo' : n > 2 ? 'stop' : '';
    return how && net.partySearch(how) ? how : '';
}






function joinedNow(party) {
    if (!party || party.lead === social.pid) return;
    const id = String(party.id || '');
    if (id && id === S.joinedId && Date.now() - S.joinAt < JOIN_ROOM_MS) return;
    S.joinedId = id;
    S.joinAt = Date.now();
    S.joinRoom = party.room && party.room.code ? String(party.room.code).toUpperCase() : '';
    const net = S.game && S.game.net;
    if (!net || typeof net.partySearch !== 'function') return;

    const rs = net.code ? net.roomState : null;
    if (rs && rs.meta && rs.meta.pq && rs.hostPid && rs.hostPid === party.lead) return;
    net.partySearch('join');
}








function goWorks(code, kind) {
    const p = social.party;
    if (kind === '2v2' && p && Array.isArray(p.mem) && p.mem.length > 2) return false;
    if (!S.joinRoom || code !== S.joinRoom || Date.now() - S.joinAt > JOIN_ROOM_MS) return true;
    S.joinRoom = '';
    if (kind !== 'room' || !p || !Array.isArray(p.mem)) return false;
    const lead = p.mem.find((m) => m.pid === p.lead);
    const st = (lead && lead.st) || {};
    return (st.s === 'room' && st.room === code) || (st.s === 'match' && st.md === 'room');
}








export function partyOutgrew(rs) {
    const p = social.party;
    if (social.state !== 'on' || !p || p.lead === social.pid || !Array.isArray(p.mem)) return false;
    if (!rs || !rs.meta || !rs.meta.pq || !rs.hostPid || rs.hostPid !== p.lead) return false;
    if (p.mem.length > 2) return true;
    S.pqGone = {
        host: rs.hostPid,
        at: Date.now()
    };
    return false;
}


function outgrewLate(party) {
    const g = S.pqGone;
    if (!g || !party || !Array.isArray(party.mem) || party.mem.length <= 2) return;
    S.pqGone = null;
    const net = S.game && S.game.net;
    if (Date.now() - g.at > OUTGREW_MS || g.host !== party.lead || party.lead === social.pid || !net || !net.menu) return;
    if (net.playing || net.code || net.menu.screen !== 'online') return;
    net.menu.screen = 'main';
    net.menu.sel = 0;
    net.message = null;
}



const card = (pid) => social.fr.get(pid) || social.rin.get(pid) || social.rout.get(pid) || null;


export function addFriend(pid, who = {}, src = '') {
    if (!PID_RE.test(pid) || pid === social.pid) return Promise.resolve({
        ok: false
    });

    if (social.state !== 'on' && (social.state === 'idle' || S.want)) {
        S.adds.set(pid, {
            who: {
                n: who.n || '',
                av: who.av || ''
            },
            src
        });
        wantSocial('add');
        return Promise.resolve({
            ok: true,
            queued: 1
        });
    }
    if (!social.fr.has(pid) && !social.rin.has(pid)) social.rout.set(pid, {
        pid,
        n: who.n || 'PLAYER',
        av: who.av || '',
        at: Date.now()
    });
    track('so_fr_send', {
        src
    });
    return act('freq', {
        pid
    }).then((r) => {
        if (!r.ok) social.rout.delete(pid);
        return r;
    });
}


function sendQueuedAdds() {
    const q = [...S.adds];
    S.adds.clear();
    for (const [pid, a] of q) {
        if (social.fr.has(pid) || social.rout.has(pid) || social.bl.has(pid) || pid === social.pid) continue;
        if (social.rin.has(pid)) acceptFriend(pid);
        else addFriend(pid, a.who, a.src);
    }
}
export function acceptFriend(pid) {
    const c = social.rin.get(pid);
    social.rin.delete(pid);
    track('so_fr_ok', {});
    return act('facc', {
        pid
    }).then((r) => {
        if (!r.ok && c && r.e !== 'gone') social.rin.set(pid, c);
        return r;
    });
}
export function declineFriend(pid) {
    social.rin.delete(pid);
    return act('fdec', {
        pid
    });
}
export function cancelRequest(pid) {
    social.rout.delete(pid);
    return act('fcancel', {
        pid
    });
}
export function removeFriend(pid) {
    social.fr.delete(pid);
    return act('fdel', {
        pid
    });
}
export function blockPlayer(pid, who = {}) {
    social.fr.delete(pid);
    social.rin.delete(pid);
    social.rout.delete(pid);
    social.inv.delete(pid);
    social.bl.set(pid, {
        pid,
        n: who.n || 'PLAYER',
        av: who.av || ''
    });
    return act('blk', {
        pid
    });
}
export function unblockPlayer(pid) {
    social.bl.delete(pid);
    return act('unblk', {
        pid
    });
}

export function inviteToParty(pid) {
    track('so_inv_send', {});
    return act('pinv', {
        pid
    });
}


function inviteRoomOf(card) {
    const st = card && card.st;
    return st && st.s === 'room' && typeof st.room === 'string' && st.room ? st.room.toUpperCase() : '';
}

function inviteWhere(card) {
    const st = (card && card.on && card.st) || {};
    if (st.s === 'room' && inviteRoomOf(card)) return 'room';
    if (st.s === 'match' && st.md === 'room') return 'match';
    return '';
}







function roomInviteMoved(card) {
    const v = social.inv.get(card.pid);
    if (!v) return;
    const w = inviteWhere(card);
    if (w === 'room') {
        v.room = inviteRoomOf(card);
        v.from = card;
        return;
    }
    if (w === 'match') return;
    const pid = card.pid;
    setTimeout(() => {
        if (social.inv.get(pid) !== v || inviteWhere(social.fr.get(pid))) return;
        social.inv.delete(pid);
        social.later.delete(pid);
        act('pdec', {
            pid
        });
        ui('inviteGone', {
            pid
        });
    }, ROOM_LEFT_MS);
}

function statusHere() {
    try {
        return S.game ? statusNow(S.game) : null;
    } catch (e) {
        return null;
    }
}





export function inviteHere() {
    if (partiesOn()) return true;
    if (social.state !== 'on') return false;
    const st = statusHere();
    return !!(st && st.s === 'room' && st.room);
}







export async function inviteToRoom(pid) {
    const st = statusHere();
    if (!st || st.s !== 'room' || !st.room) return {
        ok: false,
        e: 'room'
    };
    if (social.opt.off) return {
        ok: false,
        e: 'hidden'
    };
    track('so_inv_send', {
        room: 1
    });
    const js = JSON.stringify(st);
    if (js !== S.lastSt) {
        S.lastSt = js;
        S.stAt = Date.now();
        await act('status', {
            st
        });
    }
    return act('pinv', {
        pid
    });
}

export function inviteFriend(pid) {
    return partiesOn() ? inviteToParty(pid) : inviteToRoom(pid);
}

export function acceptInvite(pid) {
    if (!partiesOn()) return joinInvite(pid);
    social.inv.delete(pid);
    social.later.delete(pid);
    track('so_inv_answer', {
        a: 'yes'
    });
    return act('pacc', {
        pid
    }).then((r) => {
        if (r.ok && r.party) {
            social.party = r.party;
            joinedNow(r.party);
            ui('inParty', {
                lead: r.party.mem.find((x) => x.pid === r.party.lead)
            });
        } else if (!r.ok) ui('inviteGone', {
            pid,
            late: 1
        });
        return r;
    });
}








function joinInvite(pid) {
    const v = social.inv.get(pid);
    social.inv.delete(pid);
    social.later.delete(pid);
    track('so_inv_answer', {
        a: 'yes',
        room: 1
    });
    act('pdec', {
        pid
    });
    let code = v && v.room ? v.room : '';
    const f = social.fr.get(pid);
    if (f && f.on) {
        const w = inviteWhere(f);
        code = w === 'room' ? inviteRoomOf(f) : w === 'match' ? code : '';
    }
    if (!code || !S.game) {
        ui('roomGone', {
            pid
        });
        return Promise.resolve({
            ok: false,
            e: 'gone'
        });
    }
    S.game.pendingInvite = code;
    return Promise.resolve({
        ok: true,
        room: code
    });
}
export function laterInvite(pid) {
    const v = social.inv.get(pid);
    if (v) v.later = 1;
    social.later.add(pid);
    track('so_inv_answer', {
        a: 'later'
    });
    return act('plater', {
        pid
    });
}
export function declineInvite(pid) {
    social.inv.delete(pid);
    social.later.delete(pid);
    track('so_inv_answer', {
        a: 'no'
    });
    return act('pdec', {
        pid
    });
}
export function leaveParty(why = 'leave') {
    track('so_party_leave', {
        why
    });
    social.party = null;
    return act('pleave');
}











export function partyRoomLeft(net) {
    if (!net || !partyFollower()) return false;
    const lead = partyNow().lead;
    const rs = net.roomState;
    const seats = (rs && Array.isArray(rs.members) && rs.members) || (Array.isArray(net.members) && net.members) || [];
    if (!partyRoomIs(net.code) && !seats.some((m) => m && cleanPid(m.pid) === lead)) return false;
    leaveParty('room');
    return true;
}
export function kickMember(pid) {
    return act('pkick', {
        pid
    });
}
export function makeLeader(pid) {
    return act('plead', {
        pid
    });
}
export function partyChat(q) {
    social.chat.set(social.pid, {
        q: q | 0,
        at: Date.now()
    });
    return act('pchat', {
        q: q | 0
    });
}

export function partyGo(code, kind) {
    return act('pgo', {
        code,
        kind
    });
}






export function partyAd(k, sync, w) {
    if (!partyNow() || !social.cap.pad) return Promise.resolve({
        ok: false
    });
    const b = {
        k: k === 's' ? 's' : 'e'
    };
    if (sync) b.sync = 1;
    if (b.k === 's' && (w === 'mm' || w === 'start')) b.w = w;
    return act('pad', b);
}
export function fetchProfile(pid) {
    return act('who', {
        pid
    });
}

export function findPlayers(q) {
    if (!social.cap.find) return Promise.resolve({
        ok: false,
        e: 'off'
    });
    return act('find', {
        q: String(q || '').slice(0, 40)
    });
}
export function watchFriend(pid) {
    track('so_watch', {});
    return act('watch', {
        pid
    });
}
export function setOption(k, v) {
    social.opt[k] = v ? 1 : 0;
    return act('opt', {
        [k]: v ? 1 : 0
    });
}

export function forgetMe() {
    return act('forget').then((r) => {
        rotateKey();
        social.fr = new Map();
        social.rin = new Map();
        social.rout = new Map();
        social.bl = new Map();
        social.party = null;
        social.inv = new Map();
        try {
            saveSet(RECENT_KEY, '[]');
        } catch (e) {}
        S.gen++;
        S.tok = '';
        social.state = 'down';
        S.retryAt = Date.now() + 1000;
        return r;
    });
}




export async function partyLink() {
    const params = {
        party: social.pid,
        k: social.pk
    };
    if (onCrazyGames()) {
        const url = await inviteLink(params);
        if (url) return url;
    }

    try {
        const u = new URL(location.href);
        const q = new URLSearchParams();



        const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname);
        for (const k of local ? ['net', 'svc', 'cglogin', 'lang'] : ['cglogin', 'lang']) {
            const v = u.searchParams.get(k);
            if (v) q.set(k, v);
        }
        q.set('party', params.party);
        q.set('k', params.k);



        let origin = u.origin;
        if (u.hostname === 'localhost') origin = u.protocol + '//127.0.0.1' + (u.port ? ':' + u.port : '');
        else if (u.hostname === '127.0.0.1') origin = u.protocol + '//localhost' + (u.port ? ':' + u.port : '');
        return origin + u.pathname + '?' + q.toString();
    } catch (e) {
        return '';
    }
}

function copyText(text) {
    const legacy = () => {
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            ta.style.left = '-1000px';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(ta);
            return ok;
        } catch (e) {
            return false;
        }
    };
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text).then(() => true, () => legacy());
        }
    } catch (e) {}
    return Promise.resolve(legacy());
}


export async function copyPartyLink(src = '') {
    if (social.state !== 'on') return false;
    const url = await partyLink();
    const ok = url ? await copyText(url) : false;
    track('so_link_copy', {
        ok: ok ? 1 : 0,
        src
    });
    ui(ok ? 'copied' : 'copyFailed', {
        src
    });
    return ok;
}


export function takePartyInvite(params) {
    if (!partiesOn()) return false;
    const via = params && typeof params.party === 'string' ? params.party.toLowerCase() : '';
    if (!PID_RE.test(via)) return false;
    const k = params && typeof params.k === 'string' ? params.k : '';
    if (via === social.pid) {
        ui('ownLink');
        return true;
    }
    if (social.state === 'on') joinVia(via, k);
    else {
        S.pendingJoin = {
            via,
            k,
            at: Date.now()
        };
        wantSocial('link');
    }
    return true;
}





export function partyJoining() {
    const j = S.joining || S.pendingJoin;
    if (!j || !j.via) return '';
    return Date.now() - (j.at || 0) < JOINING_SHOW_MS ? j.via : '';
}


export function bootPartyParam() {
    const via = (getInviteParam('party') || urlParam('party') || '').toLowerCase();
    return PID_RE.test(via) ? via : '';
}


















export function inviteRoute(params) {
    const p = params || {};
    const via = typeof p.party === 'string' ? p.party.toLowerCase() : '';
    const room = p.room ? String(p.room) : '';
    if (PID_RE.test(via)) {
        if (partiesOn()) return {
            party: via,
            room: '',
            rm: room ? 1 : 0
        };
        return isEdgeCode(room) ? {
            party: '',
            room,
            rm: 0
        } : {
            party: '',
            room: '',
            rm: room ? 1 : 0
        };
    }
    return {
        party: '',
        room,
        rm: 0
    };
}

function joinVia(via, k) {

    if (via === social.pid) {
        ui('ownLink');
        return;
    }
    const j = {
        via,
        at: Date.now()
    };
    S.joining = j;
    act('pjoin', {
        via,
        k
    }).then((r) => {
        if (S.joining === j) S.joining = null;
        if (r.ok) {
            if (r.party) {
                social.party = r.party;
                joinedNow(r.party);
            }
            track('so_party_join', {
                via: 'link',
                size: r.party ? r.party.mem.length : 0
            });
            ui('inParty', {
                lead: r.from || null,
                link: 1
            });
        } else if (r.e === 'offline') {
            ui('linkOffline', {
                p: r.from || null,
                fr: r.fr ? 1 : 0
            });
        } else if (r.e === 'full') {
            ui('linkFull', {
                p: r.from || null
            });
        }
    });
}




async function cgFriendList() {
    const pre = S.cgPre;
    S.cgPre = null;
    if (pre && Date.now() - pre.at < CGF_PRE_MS) return pre.list;
    const stand = sdkUserMode() !== 'live' ? urlParam('cgfriends') : '';
    if (stand) {
        return stand.split(',').map((n) => n.trim()).filter(Boolean).slice(0, 20)
            .map((n) => ({
                id: 'dev:' + n.toLowerCase(),
                username: n,
                profilePictureUrl: samplePicture(n)
            }));
    }
    const out = [];
    for (let page = 1; page <= 4; page++) {
        const r = await sdkListFriends(page, 50);
        if (!r) break;
        out.push(...r.friends);
        if (!r.hasMore) break;
        await new Promise((res) => setTimeout(res, 300));
    }
    return out;
}


export async function refreshCgFriends(force) {
    const c = social.cg;
    if (c.busy || !isLoggedIn() || social.state !== 'on') return;
    if (!force && c.list && Date.now() - c.at < CGF_GAP_MS) return;
    if (force && c.list && Date.now() - c.at < 15000) return;
    c.busy = true;
    try {
        const list = await cgFriendList();
        const h = [];
        const rows = [];
        for (const f of list) {
            if (!f || f.id == null) continue;
            const ih = await cgHash('cc:' + f.id);
            const nh = f.username ? await cgHash('ccu:' + String(f.username).toLowerCase()) : '';
            h.push([ih, nh]);
            rows.push({
                id: String(f.id),
                n: String(f.username || ''),
                av: String(f.profilePictureUrl || ''),
                ih,
                nh,
                p: null
            });
        }
        if (h.length) {
            const r = await act('cgf', {
                h
            });
            if (r.ok && r.found)
                for (const row of rows) row.p = r.found[row.ih] || r.found[row.nh] || null;
        }
        c.list = rows;
        c.at = Date.now();
        track('so_cg_friends', {
            n: rows.length,
            play: rows.filter((x) => x.p).length
        });
    } catch (e) {}
    c.busy = false;
}










export function cgPartyRoom() {
    if (!partiesOn() || social.state !== 'on' || !social.pid) return null;
    const p = social.party;
    const id = 'P' + (p ? String(p.id).replace(/[^a-z0-9]/gi, '').slice(0, 12) : social.pid);
    return {
        id,
        join: false,
        params: {
            party: social.pid,
            k: social.pk
        }
    };
}


export function cleanPid(v) {
    return typeof v === 'string' && PID_RE.test(v) ? v : '';
}






export function partyPlay() {
    const p = social.party;
    if (social.state !== 'on' || !p || p.lead !== social.pid || !Array.isArray(p.mem)) return '';
    return p.mem.length === 2 ? '2v2' : p.mem.length >= 3 ? 'room' : '';
}














export const PARTY_WHY = {
    lead: N_('ONLY THE PARTY LEADER CAN START'),
    two: N_('YOUR PARTY PLAYS 2V2 OR A CUSTOM ROOM'),
    big: N_('A PARTY OF 3 OR 4 PLAYS IN A CUSTOM ROOM'),
};

const GO_FRESH_MS = 10 * 60_000;
const KEEP_AGAIN_MS = 60_000;
const APART_MS = 4_000;


export function partyNow() {
    const p = social.party;
    return social.state === 'on' && p && Array.isArray(p.mem) && p.mem.length >= 2 ? p : null;
}


export function partyFollower() {
    const p = partyNow();
    return !!p && p.lead !== social.pid;
}


export function partyLead() {
    const p = partyNow();
    return p ? p.mem.find((m) => m && m.pid === p.lead) || null : null;
}


export function partyRoomCode() {
    const lead = partyLead();
    const st = lead && lead.st;
    return st && st.s === 'room' && typeof st.room === 'string' && st.room ? st.room.toUpperCase() : '';
}







function partyRoomIs(code) {
    const c = String(code || '').toUpperCase();
    const p = partyNow();
    if (!c || !p) return false;
    if (c === partyRoomCode()) return true;
    const now = Date.now();
    for (const go of [social.pendingGo, S.goTo])
        if (go && go.code === c && now - go.at < GO_FRESH_MS) return true;
    return !!(p.room && typeof p.room.code === 'string' && p.room.code.toUpperCase() === c);
}







export function partyBlock(kind, code) {
    const p = partyNow();
    if (!p) return '';

    if (kind === 'join' && partyRoomIs(code)) return '';
    if (p.lead !== social.pid) return PARTY_WHY.lead;
    if (kind === 'create') return '';
    const two = p.mem.length === 2;
    if (two && (kind === 'pq' || kind === 'duo')) return '';
    return two ? PARTY_WHY.two : PARTY_WHY.big;
}







export function partyFitMeta(meta) {
    const p = partyNow();
    if (!p || !meta || p.lead !== social.pid || meta.maxPlayers >= p.mem.length) return meta;
    return { ...meta,
        maxPlayers: p.mem.length
    };
}





export function partySeat() {
    const p = partyNow();
    if (!p) return null;
    const mem = [];
    for (const m of p.mem)
        if (m && PID_RE.test(m.pid || '')) mem.push(m.pid);
    return {
        lp: PID_RE.test(p.lead || '') ? p.lead : '',
        n: p.mem.length,
        mem: mem.slice(0, 4)
    };
}







export function partyAtEnd(game) {
    const p = partyNow();
    if (!p) return null;
    const here = new Set();
    if (game && game.online)
        for (const x of membersOf(game)) {
            const pid = cleanPid(x && x.pid);
            if (pid) here.add(pid);
        }
    const code = game && game.net && game.net.code ? game.net.code : '';
    return {
        lead: p.lead === social.pid,
        leader: partyLead(),
        n: p.mem.length,

        leaderHere: here.has(p.lead) || partyRoomIs(code),
        apart: p.mem.some((x) => x && x.pid !== social.pid && !here.has(x.pid)),
    };
}



export function recentPlayers() {
    let list = [];
    try {
        list = saveGetJson(RECENT_KEY, []) || [];
    } catch (e) {
        list = [];
    }
    return Array.isArray(list) ? list.filter((r) => r && PID_RE.test(r.pid)) : [];
}

function saveRecent(rows) {
    try {
        saveSet(RECENT_KEY, JSON.stringify(rows.slice(0, RECENT_MAX)));
    } catch (e) {}
}




const mapOf = (m) => (isDailyIndex(m.mapIndex) ? -1 : m.mapIndex | 0);


function statusNow(game) {
    const net = game.net,
        m = game.match;
    const scr = net && net.menu ? net.menu.screen : '';
    if (game.tutorial) return {
        s: 'match',
        md: 'tut'
    };
    if (game.state !== 'menu' && m && m.state !== 'menu') {
        return {
            s: 'match',
            md: modeOf(game),
            sc: scoreOf(game),
            r: m.round | 0,
            mp: mapOf(m)
        };
    }
    if (scr === 'searching') return {
        s: 'queue',
        md: net.searchLtm === 'twos' || net.searchDuo ? '2v2' : net.searchLtm ? 'ltm' : 'quick'
    };
    const rs = net && net.roomState;
    if (rs && scr === 'lobby' && rs.meta) {
        const n = Array.isArray(rs.members) ? rs.members.length : 0;
        const mx = rs.meta.maxPlayers | 0;
        const st = {
            s: 'room',
            n,
            mx
        };
        if (net.code && !rs.meta.ltm && !rs.meta.pq) {
            st.room = String(net.code).toUpperCase();
            if (n < mx) st.j = 1;
        }
        return st;
    }
    return {
        s: 'menu'
    };
}

function modeOf(game) {
    const net = game.net;
    if (!game.online || !net || !net.playing) return 'local';
    const meta = net.roomState && net.roomState.meta;
    if (meta && meta.ltm === 'twos') return '2v2';
    if (meta && meta.ltm) return 'ltm';
    if (meta) return 'room';
    return 'quick';
}

function mySlot(game) {
    const net = game.net;
    return net && net.playing && net.slot >= 0 ? net.slot : 0;
}

function teamOf(game, s) {
    const net = game.net;
    const mem = net && net.members ? net.members.find((x) => (x.slot | 0) === s) : null;
    if (mem) return mem.team | 0;
    const p = (game.players || [])[s];
    return p ? (p.team | 0) : 0;
}

function isTeams(game) {
    const meta = game.match && game.match.meta;
    return !!(meta && meta.mode === 'teams');
}


function scoreOf(game) {
    const m = game.match;
    const pts = Array.isArray(m.points) ? m.points : [];
    const me = mySlot(game);
    if (isTeams(game)) {
        const t0 = teamOf(game, me);
        let a = 0,
            b = 0;
        for (let s = 0; s < pts.length; s++) {
            if (teamOf(game, s) === t0) a = Math.max(a, pts[s] | 0);
            else b = Math.max(b, pts[s] | 0);
        }
        return [a, b];
    }
    let best = 0;
    for (let s = 0; s < pts.length; s++)
        if (s !== me) best = Math.max(best, pts[s] | 0);
    return [pts[me] | 0, best];
}

function membersOf(game) {
    const net = game.net;
    if (net && Array.isArray(net.members) && net.members.length) return net.members;
    return (game.players || []).map((p, i) => ({
        slot: i,
        name: p.name || '',
        colour: p.colourIndex | 0,
        team: p.team | 0
    }));
}


function liveNow(game) {
    const m = game.match;
    const ph = m.state === 'cardPick' ? 'pick' : m.state === 'matchEnd' ? 'over' :
        m.state === 'roundEnd' ? 'end' : 'fight';
    const sides = [];
    for (const mem of membersOf(game).slice(0, 6)) {
        const p = (game.players || [])[mem.slot | 0];
        const cards = p && Array.isArray(p.cards) ? p.cards.map((c) => (typeof c === 'string' ? c : c && c.id)).filter(Boolean).slice(-40) : [];
        const side = {
            n: mem.name || '',
            av: mem.av || '',
            c: mem.colour | 0,
            t: mem.team | 0,
            p: (m.points || [])[mem.slot | 0] | 0,
            cards
        };
        const pid = cleanPid(mem.pid);
        if (pid) side.pid = pid;
        sides.push(side);
    }
    return {
        md: modeOf(game),
        mp: mapOf(m),
        sc: scoreOf(game),
        r: m.round | 0,

        rt: m.meta ? m.firstTo | 0 : m.pointsToWin || 0,
        ph,
        tm: isTeams(game) ? 1 : 0,
        sides,
    };
}

function matchKeyOf(game) {
    const m = game.match;
    return m && m.startedAt ? String(m.startedAt) : '';
}


function recordMatch(game) {
    const m = game.match;
    const key = matchKeyOf(game);
    const inMatch = game.state !== 'menu' && m && m.state !== 'menu' && !game.tutorial && game.online;
    if (inMatch && key && key !== S.matchKey) {
        S.matchKey = key;
        S.matchMembers = membersOf(game).map((x) => ({ ...x
        }));
    }
    if (!(m && m.state === 'matchEnd' && key && key === S.matchKey && S.matchEnded !== key)) return;
    S.matchEnded = key;
    const me = mySlot(game);
    const net = game.net;
    const teams = isTeams(game);
    const won = m.winner >= 0 && (teams ? teamOf(game, m.winner) === teamOf(game, me) : m.winner === me);
    const res = m.winner < 0 ? 0 : won ? 1 : -1;
    const md = modeOf(game);
    const others = (S.matchMembers || []).filter((x) => (x.slot | 0) !== me);
    const v = game.versus;
    const rows = recentPlayers();
    const at = Date.now();
    for (const o of others) {
        if (!PID_RE.test(o.pid || '')) continue;
        const prof = v && v.profiles ? v.profiles[o.slot | 0] || null : null;
        const mate = teams && teamOf(game, o.slot | 0) === teamOf(game, me);
        const i = rows.findIndex((r) => r.pid === o.pid);
        if (i >= 0) rows.splice(i, 1);
        rows.unshift({
            pid: o.pid,
            n: o.name || 'PLAYER',
            av: o.av || '',
            c: o.colour | 0,
            md,
            at,
            res: mate ? res : -res,
            mate: mate ? 1 : 0,
            p: prof
        });
    }
    saveRecent(rows);
    if (social.state === 'on') {
        const h = {
            md,
            r: res,
            sc: scoreOf(game),
            mp: mapOf(m),
            o: others.filter((o) => !teams || teamOf(game, o.slot | 0) !== teamOf(game, me)).slice(0, 5).map((o) => (PID_RE.test(o.pid || '') ? {
                n: o.name,
                p: o.pid
            } : {
                n: o.name
            }))
        };
        act('prof', {
            p: profileNow(),
            h,
            col: collectionNow()
        });
    }

    for (const pid of [...social.later]) acceptInvite(pid);
    void net;
}







function followParty(game) {
    const go = social.pendingGo;
    if (!go) return;
    if (Date.now() - go.at > 10 * 60_000) {
        social.pendingGo = null;
        return;
    }
    const net = game.net;
    if (!net) return;

    if ((net.code && String(net.code).toUpperCase() === go.code) || net.inviteCode === go.code) {
        social.pendingGo = null;
        return;
    }
    const busy = game.tutorial || (game.state !== 'menu' && game.match && game.match.state !== 'menu');
    if (busy) return;
    followNow(game);
}













function partyKeep(game) {
    const net = game.net;
    if (!partyFollower() || !net || !net.code || net.playing || !net.menu || net.menu.screen !== 'lobby') {
        S.apartAt = 0;
        return;
    }
    const p = partyNow();
    const here = String(net.code).toUpperCase();
    const there = partyRoomCode();
    const rs = net.roomState;
    const withLead = !!(rs && Array.isArray(rs.members) && rs.members.some((m) => m && m.pid === p.lead));
    if (there === here || withLead || social.pendingGo) {
        S.apartAt = 0;
        return;
    }
    const now = Date.now();
    if (there) {
        S.apartAt = 0;
        if (S.keptFor === there && now - S.keptAt < KEEP_AGAIN_MS) return;
        S.keptFor = there;
        S.keptAt = now;
        social.pendingGo = {
            code: there,
            kind: 'room',
            at: now
        };
        track('so_party_keep', {
            k: 'room'
        });
        return;
    }
    const lead = partyLead();
    const st = lead && lead.on !== false && lead.st;
    const elsewhere = !!st && (st.s === 'menu' || st.s === 'match' || st.s === 'queue');

    const fresh = S.goTo && S.goTo.code === here && now - S.goTo.at < APART_MS * 3;
    if (!elsewhere || fresh) {
        S.apartAt = 0;
        return;
    }
    if (!S.apartAt) {
        S.apartAt = now;
        return;
    }
    if (now - S.apartAt < APART_MS) return;
    S.apartAt = 0;
    track('so_party_keep', {
        k: 'hub',
        st: st.s
    });
    net.leaveRoom(N_('BACK WITH YOUR PARTY'));
    net.menu.screen = 'main';
    net.menu.sel = 0;
}


export function followNow(game) {
    const go = social.pendingGo;
    if (!go || !game) return false;
    social.pendingGo = null;
    S.goTo = {
        code: go.code,
        at: Date.now()
    };
    track('so_party_follow', {
        kind: go.kind
    });
    game.pendingInvite = go.code;
    return true;
}


export function dropFollow() {
    if (!social.pendingGo) return;
    social.pendingGo = null;
    track('so_party_follow', {
        kind: 'stay'
    });
}









export function goToParty(game) {
    const net = game && game.net;
    if (social.pendingGo) return followNow(game) ? 'go' : '';
    if (!net || !partyFollower()) return '';
    const code = partyRoomCode();
    if (!code || (net.code && String(net.code).toUpperCase() === code) || net.inviteCode === code) return '';
    social.pendingGo = {
        code,
        kind: 'room',
        at: Date.now()
    };
    return followNow(game) ? 'room' : '';
}


function seen() {
    return social.fr.size > 0 || !!(social.party && Array.isArray(social.party.mem) && social.party.mem.length > 1);
}

export function tickSocial(game) {
    if (!S.started) return;
    const now = Date.now();



    if (isLoggedIn() !== S.wasLoggedIn && (social.state === 'on' || social.state === 'idle')) {
        S.wasLoggedIn = isLoggedIn();
        dropToken();
        hello();
    }
    if ((social.state === 'down' || social.state === 'off') && !S.helloBusy && !S.noSvc && now >= S.retryAt) hello();
    if (social.state !== 'on') return;

    if (!S.used && (seen() || social.rin.size || social.inv.size || social.rout.size)) markUsed();





    let st = null;
    if (seen()) {
        try {
            st = statusNow(game);
        } catch (e) {
            st = null;
        }
    }
    if (st) {
        const js = JSON.stringify(st);
        if (js !== S.lastSt && now - S.stAt >= STATUS_GAP_MS) {
            S.lastSt = js;
            S.stAt = now;
            act('status', {
                st
            });
        }
        if (st.s === 'match' && st.md !== 'tut' && now - S.liveAt >= LIVE_GAP_MS) {
            let l = null;
            try {
                l = liveNow(game);
            } catch (e) {
                l = null;
            }
            const lj = l ? JSON.stringify(l) : '';
            if (l && lj !== S.lastLive) {
                S.lastLive = lj;
                S.liveAt = now;
                act('live', {
                    l
                });
            }
        }
    }
    try {
        recordMatch(game);
    } catch (e) {}
    try {
        partyKeep(game);
    } catch (e) {}
    try {
        followParty(game);
    } catch (e) {}

    if (TK.id && !TK.busy && (now - TK.idAt >= TK_ID_REFRESH_MS || (social.party && TK.pty && now - TK.ptyAt >= TK_PTY_REFRESH_MS))) refreshTickets();
}


export function initSocial(game) {
    if (S.started) return;
    S.started = true;
    S.game = game;

    if (urlParam('social') === '0') {
        S.started = false;
        return;
    }
    const via = partiesOn() ? bootPartyParam() : '';
    if (via) {
        const k = getInviteParam('k') || urlParam('k');
        S.pendingJoin = {
            via,
            k,
            at: Date.now()
        };
        track('so_link_open', {});
        S.want = true;
        S.wantAt = Date.now();
        markUsed();
    }
    hello();
    try {
        window.addEventListener('pagehide', () => {
            if (!S.tok) return;
            try {
                const blob = new Blob([JSON.stringify({
                    tok: S.tok,
                    a: 'bye'
                })], {
                    type: 'text/plain'
                });
                svcBeacon('/so/act', blob);
            } catch (e) {}
        });
    } catch (e) {}
}


export function friendsOnline() {
    let n = 0;
    for (const f of social.fr.values())
        if (f.on) n++;
    return n;
}


export function whoIs(pid) {
    if (pid === social.pid) return {
        pid,
        n: getName(),
        av: getAvatar()
    };
    const c = card(pid);
    if (c) return c;
    const p = social.party && social.party.mem.find((x) => x.pid === pid);
    if (p) return p;
    const r = recentPlayers().find((x) => x.pid === pid);
    return r ? {
        pid,
        n: r.n,
        av: r.av,
        c: r.c
    } : null;
}


export function _soEvent(e) {
    handle(e);
}


export function _resetSocial() {
    S.started = false;
    S.gen++;
    S.tok = '';
    S.ev = 0;
    S.pendingJoin = null;
    S.joining = null;
    S.matchKey = '';
    S.matchEnded = '';
    S.noSvc = false;
    S.stopped = false;
    S.joinedId = '';
    S.joinAt = 0;
    S.joinRoom = '';
    S.pqGone = null;
    social.state = 'off';
    social.pid = '';
    social.pk = '';
    social.party = null;
    social.fr = new Map();
    social.rin = new Map();
    social.rout = new Map();
    social.bl = new Map();
    social.inv = new Map();
    social.ui.length = 0;
    social.pendingGo = null;
    social.later.clear();
    social.adw = new Map();
    social.cap = {
        pad: false,
        find: false
    };
    S.goTo = null;
    S.keptFor = '';
    S.keptAt = 0;
    S.apartAt = 0;
    S.want = false;
    S.wantAt = 0;
    S.used = false;
    S.probed = false;
    S.dropParty = false;
    S.adds.clear();
    S.cgt = '';
    S.cgtExp = 0;
    S.cgAsked = false;
    S.cgHas = false;
    S.cgPre = null;
    TK.id = '';
    TK.pty = '';
    TK.idAt = 0;
    TK.ptyAt = 0;
    TK.busy = null;
}


export function _soHello(r) {
    apply(r);
    social.state = 'on';
}
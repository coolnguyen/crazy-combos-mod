/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */







































import {
    AD_DEFAULTS,
    adRules,
    graceSettings,
    matchesPlayed,
    setMatchCounter
} from './adrules.js';
import {
    loadStats
} from './stats.js';
import {
    searchRoom,
    hubRoom,
    hubRoomReady,
    endRoom
} from './hud.js';
import {
    shopScreen
} from './shop.js';
import {
    settingsScreen
} from './settings.js';
import {
    adPackOn
} from './adpack.js';
import {
    adSoulsOn
} from './adsouls.js';
import {
    adDoubleOn,
    doubledJust
} from './addouble.js';
import {
    packBusy
} from './cardpack.js';
import {
    bootCoverState
} from './bootcover.js';
import {
    versusBlocksInput
} from './versus.js';
import {
    spinBlocksInput
} from './spin.js';
import {
    newsBusy,
    soonBusy
} from './news.js';
import {
    hubBusy,
    hubTab,
    HUB_PANEL,
    noticeDrawing
} from './later.js';
import {
    track
} from '../analytics.js';
import {
    pickAdRoom
} from './cardpick.js';
import {
    feedbackBusy
} from './feedback.js';
import {
    leaveBusy
} from './leaving.js';
import {
    srvDownBusy
} from './srvdown.js';
import {
    fpsPromptBusy
} from './fpsprompt.js';
import {
    localSoloOpen
} from './localsolo.js';
import {
    stopAnnouncer
} from './announcer.js';
import {
    applySound
} from './sound.js';
import {
    sharedDancePlayer
} from '../audio/danceplayer.js';
import {
    deviceClass,
    uiCompact
} from './device.js';
import {
    hasVideo,
    canVideo,
    showInterstitial,
    afterAd,
    pageRect,
    sinceVideo
} from '../ads/ads.js';
import {
    partyNow
} from '../social.js';
import {
    lobbyScreen
} from './lobby.js';
import {
    partyAdHold
} from './partyads.js';
import {
    inviteTipShown
} from './invitetip.js';
import {
    chatOf
} from './chat/chat.js';
import {
    chatBoxOpen
} from './chat/chatbox.js';


setMatchCounter(() => loadStats().matches);






function popupUp(game, own) {
    if (game.uiModal && !own) return true;
    try {
        return newsBusy() || soonBusy() || feedbackBusy() || leaveBusy() || srvDownBusy() || fpsPromptBusy() || localSoloOpen();
    } catch (e) {
        return false;
    }
}


function booting() {
    try {
        return bootCoverState().level > 0.01;
    } catch (e) {
        return false;
    }
}






const IN_MATCH = {
    ready: 1,
    spawning: 1,
    fighting: 1,
    roundEnd: 1,
    cardPick: 1,
    paused: 1,
    matchEnd: 1
};
let lastState = '';
let curGame = 0;

function noteState(st) {
    if (IN_MATCH[st] && (!IN_MATCH[lastState] || (lastState === 'matchEnd' && st !== 'matchEnd'))) {
        curGame = matchesPlayed() + 1;
        firstDue = false;
    }
    lastState = st;
}


function endedGame() {
    return curGame || Math.max(1, matchesPlayed());
}




const NO_HOOKS = Object.freeze([]);
const PACK_HOOK = Object.freeze(['pack']);
const SOULS_HOOK = Object.freeze(['souls']);
const DOUBLE_HOOK = Object.freeze(['double']);

const M = {
    id: '',
    sub: '',
    room: null,
    covered: false,
    most: 2,
    video: '',
    hooks: NO_HOOKS,
    matches: 0,
    game: 1,
    tut: false,
    device: 'desktop',
    inPlay: false,
};








function inParty() {
    try {
        return !!partyNow();
    } catch (e) {
        return false;
    }
}

function moment(game, id, sub, room, covered, gameNo) {
    M.id = id;
    M.sub = sub || '';
    M.room = room;
    M.covered = !!covered;
    M.most = 2;
    M.video = '';
    M.hooks = NO_HOOKS;
    M.matches = matchesPlayed();
    M.game = gameNo > 0 ? gameNo : M.matches + 1;
    if (M.game < 2 && inParty()) M.game = 2;
    M.tut = false;
    M.device = deviceClass();
    M.inPlay = false;
    M.over = false;
    M.keep = false;
    return M;
}



const NO_SAFE = {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
};

function view(game) {
    return {
        W: (game.view && game.view.w) || 1920,
        H: (game.view && game.view.h) || 1080,
        sf: game.safe || NO_SAFE,
    };
}


function letterbox(game, r) {
    const {
        W,
        H,
        sf
    } = view(game);
    r.w = W;
    r.h = H;
    r.safe = sf;
    r.side = r.side || {
        w: 0,
        y0: null,
        y1: null
    };
    r.side.w = 0;
    r.side.y0 = null;
    r.side.y1 = null;
    r.top = 0;
    r.bottom = 0;
    return r;
}


function cols(game, r, half, y0, y1) {
    letterbox(game, r);
    const {
        W,
        sf
    } = view(game);
    r.side.w = Math.max(0, W / 2 - half - Math.max(sf.left, sf.right));
    r.side.y0 = y0;
    r.side.y1 = y1;
    return r;
}

const ROOMS = {
    shopless: {},
    menu: {},
    rooms: {},
    hubnews: {},
    settings: {},
    ready: {},
    pause: {},
    tutend: {},
    tutq: {},
    tutpick: {},
    fight: {
        w: 0,
        h: 0,
        side: null,
        top: 0,
        bottom: null,
        safe: null
    },
};


function fightRoom(game) {
    const {
        W,
        H,
        sf
    } = view(game);
    const r = ROOMS.fight;
    r.w = W;
    r.h = H;
    r.safe = sf;
    return r;
}







const PICK_SIDE = {
    w: 0,
    y0: 0,
    y1: 0
};
const PICK_ROOM = {
    w: 1920,
    h: 1080,
    side: null,
    top: null,
    bottom: null,
    safe: null
};

function pickRoom(game) {
    const {
        W,
        H,
        sf
    } = view(game);
    const a = pickAdRoom(game);
    PICK_ROOM.w = W;
    PICK_ROOM.h = H;
    PICK_ROOM.safe = sf;
    PICK_ROOM.bottom = a.bottom > 0 ? a.bottom : null;
    if (a.side > 0 && a.y1 > a.y0) {
        PICK_SIDE.w = a.side;
        PICK_SIDE.y0 = a.y0;
        PICK_SIDE.y1 = a.y1;
        PICK_ROOM.side = PICK_SIDE;
    } else {
        PICK_ROOM.side = null;
    }
    return PICK_ROOM;
}


function roomsRoom(game, scr) {
    const {
        H
    } = view(game);
    if (scr === 'browse' || scr === 'create') return cols(game, ROOMS.rooms, 560, null, uiCompact() ? H - 150 : H - 166);

    return cols(game, ROOMS.rooms, 480, null, H - 170);
}














function hubNewsRoom(game) {
    const r = letterbox(game, ROOMS.hubnews);
    const {
        W,
        sf
    } = view(game);
    r.top = null;
    const pr = pageRect(game);
    if (!pr || !(pr.width > 0)) {
        r.side = null;
        r.bottom = null;
        return r;
    }
    const s = pr.width / W;
    let winW = pr.left * 2 + pr.width;
    try {
        winW = window.innerWidth || winW;
    } catch (e) {}
    const pw = Math.min(HUB_PANEL.w, winW - 2 * HUB_PANEL.pad);
    const leftView = ((winW - pw) / 2 - pr.left) / s;
    const sw = leftView - Math.max(sf.left || 0, sf.right || 0);
    if (sw >= 0) {
        r.side.w = sw;
        r.side.y0 = null;
        r.side.y1 = null;
    } else r.side = null;


    let winH = pr.top * 2 + pr.height;
    try {
        winH = window.innerHeight || winH;
    } catch (e) {}
    const ph = Math.min(HUB_PANEL.h, winH - 2 * HUB_PANEL.pad);
    const reach = Math.min(HUB_PANEL.band, (winH - ph) / 2 - 4);
    const below = (pr.out && pr.out.bottom) || 0;

    r.bottom = reach > 0 && reach >= below ? (reach - below) / s : null;
    return r;
}




















export function adMoment(game) {
    const st = (game && game.state) || '';
    noteState(st);
    if (st === 'menu') return menuMoment(game);
    if (st === 'tutorial') return tutorialMoment(game);
    if (!IN_MATCH[st]) return null;

    const tut = !!game.tutMatch;
    const pm = game.pauseMenu;
    if ((pm && pm.active) || st === 'paused') {
        const online = !!(game.online && game.net && game.net.playing);
        const m = moment(game, 'pause', online ? 'online' : 'local',
            cols(game, ROOMS.pause, pm && pm.settings ? 720 : 460, null, null), popupUp(game), curGame);
        m.tut = tut;
        m.inPlay = online;
        return m;
    }
    if (st === 'ready') {
        const m = moment(game, 'ready', '', letterbox(game, ROOMS.ready), popupUp(game), curGame);
        m.tut = tut;
        return m;
    }
    if (st === 'cardPick') {
        const covered = popupUp(game) || versusBlocksInput(game) || spinBlocksInput(game);

        const m = moment(game, 'pick', '', pickRoom(game), covered, curGame);
        m.tut = tut;
        return m;
    }
    if (st === 'matchEnd') {
        const mt = game.match;
        let pack = false;
        try {
            pack = packBusy(game);
        } catch (e) {
            pack = false;
        }
        const m = moment(game, 'end', mt && mt.endPhase === 'rematch' ? 'rematch' : 'rewards',
            endRoom(game), popupUp(game) || pack, curGame);
        m.tut = tut;
        if (postGameAllowed(game) && hasVideo('interstitial')) m.video = 'interstitial';

        try {
            if (m.sub === 'rewards' && adDoubleOn(game, game.award)) {
                m.hooks = DOUBLE_HOOK;
                if (!m.video) m.video = 'rewarded';
            }
        } catch (e) {}
        return m;
    }




    const m = moment(game, 'fight', st, fightRoom(game), popupUp(game), curGame);
    m.tut = tut;
    m.inPlay = true;
    m.most = 1;
    return m;
}

function menuMoment(game) {
    const net = game.net,
        menu = net && net.menu;
    if (!menu || net.playing) return null;
    const scr = menu.screen;
    const covered = popupUp(game) || booting();


    let hub = false;
    try {
        hub = hubBusy();
    } catch (e) {
        hub = false;
    }
    if (hub) {
        let tab = '';
        try {
            tab = hubTab();
        } catch (e) {
            tab = '';
        }
        const m = moment(game, 'hubnews', tab, hubNewsRoom(game), covered, 0);
        m.over = true;
        return m;
    }
    switch (scr) {
        case 'main':
        case 'play':
        case 'online':
            {


                let ready = true;
                try {
                    ready = hubRoomReady(game);
                } catch (e) {
                    ready = true;
                }
                const m = moment(game, 'hub', scr, hubRoom(game), covered || !ready, 0);
                m.keep = ready;
                return m;
            }
        case 'shop':
            return shopMoment(game, covered);
        case 'browse':
        case 'create':
        case 'join':
        case 'joining':
        case 'creating':
        case 'waiting':
        case 'botmatch':
            return moment(game, 'rooms', scr, roomsRoom(game, scr), covered, 0);
        case 'lobby':
            return lobbyMoment(game, covered);
        case 'settings':
            {
                let mode = 'list';
                try {
                    mode = settingsScreen.mode() || 'list';
                } catch (e) {
                    mode = 'list';
                }

                return moment(game, 'settings', mode, cols(game, ROOMS.settings, 720, null, view(game).H - 130), covered, 0);
            }
        case 'region':
            return moment(game, 'settings', 'region', cols(game, ROOMS.settings, 484, null, view(game).H - 130), covered, 0);
        case 'searching':
            {

                const m = moment(game, 'mm', 'menu', searchRoom(game), covered, 0);
                m.keep = true;
                return m;
            }
        default:



            return moment(game, 'menu', scr || '', letterbox(game, ROOMS.menu), covered, 0);
    }
}











function lobbyMoment(game, covered) {
    let room = null,
        cover = covered;
    try {
        room = lobbyScreen.room(game);
        cover = cover || lobbyScreen.adCovered() || !!game.socialOpen || partyAdHold() || noticeDrawing() ||
            inviteTipShown() || chatBoxOpen() || !!chatOf(game).notice;
    } catch (e) {
        room = null;
    }
    const m = moment(game, 'lobby', '', room, cover, 0);
    m.most = 1;
    return m;
}

function shopMoment(game, covered) {
    let tab = '',
        over = false,
        page = 0;
    try {
        tab = shopScreen.tabKey() || '';
        over = shopScreen.covered(game);
        page = tab === 'cards' ? shopScreen.cardsPage() : 0;
    } catch (e) {}
    const sub = tab === 'cards' && page === 1 ? 'theme' : tab;
    let room;
    try {
        room = shopScreen.room(game);
    } catch (e) {
        room = letterbox(game, ROOMS.shopless);
    }
    const m = moment(game, 'shop', sub, room, covered || over, 0);


    let hooks = NO_HOOKS;
    try {
        if (sub === 'cards' && adPackOn()) hooks = PACK_HOOK;
        else if (sub === 'guns' && adSoulsOn()) hooks = SOULS_HOOK;
    } catch (e) {
        hooks = NO_HOOKS;
    }
    m.hooks = hooks;
    m.video = hooks.length ? 'rewarded' : '';
    return m;
}







function tutorialMoment(game) {
    const co = game.tutorial;
    if (!co) return null;
    const lang = co.modal === 'lang' || co.langK > 0.01;
    const cover = (own) => popupUp(game, own) || booting() || lang;
    if (co.beat === 'Q' && co.q && co.q.state === 'queued') {

        return moment(game, 'mm', 'tutorial', letterbox(game, ROOMS.tutq), cover(true), 0);
    }
    if (co.beat === 'Q' && co.choice) {
        return moment(game, 'tutend', 'ask', letterbox(game, ROOMS.tutend), cover(true), 0);
    }
    if (co.modal === 'pick') {

        const m = moment(game, 'pick', 'tutorial', letterbox(game, ROOMS.tutpick), cover(true), 0);
        m.tut = true;
        return m;
    }
    const m = moment(game, 'fight', 'tutorial', fightRoom(game), cover(false) || !!co.modal, 0);
    m.tut = true;
    m.inPlay = true;
    m.most = 1;
    return m;
}








const DWELL = {
    key: '',
    id: '',
    sub: '',
    t: 0
};
const NO_DWELL = {
    fight: 1,
    ready: 1,
    pause: 1
};
const dwellNow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function endDwell(now, why) {
    if (DWELL.key && DWELL.t > 0) {
        const sec = Math.min(900, Math.max(0, (now - DWELL.t) / 1000));
        try {
            track('scr_dwell', why ? {
                s: DWELL.id,
                sub: DWELL.sub,
                sec: Math.round(sec * 10) / 10,
                end: why
            } : {
                s: DWELL.id,
                sub: DWELL.sub,
                sec: Math.round(sec * 10) / 10
            });
        } catch (e) {}
    }
    DWELL.key = '';
    DWELL.id = '';
    DWELL.sub = '';
    DWELL.t = 0;
}





export function noteDwell(game) {
    const now = dwellNow();
    let hidden = false;
    try {
        hidden = typeof document !== 'undefined' && !!document.hidden;
    } catch (e) {
        hidden = false;
    }
    if (hidden) {
        if (DWELL.key) endDwell(now, 'hide');
        return;
    }
    let m = null;
    try {
        m = adMoment(game);
    } catch (e) {
        m = null;
    }
    const id = m && !NO_DWELL[m.id] ? m.id : '';
    const sub = id ? m.sub || '' : '';
    const key = id ? `${id}|${sub}` : '';
    if (key === DWELL.key) return;
    if (DWELL.key) endDwell(now, '');
    if (key) {
        DWELL.key = key;
        DWELL.id = id;
        DWELL.sub = sub;
        DWELL.t = now;
    }
}




function postGameAllowed(game) {
    const V = adRules().video || AD_DEFAULTS.video;

    if (game.tutMatch && !V.tutorial) return false;
    return endedGame() >= (V.fromGame | 0) || inParty();
}






function exitAllowed(exit) {
    const L = (adRules().video || AD_DEFAULTS.video).leave;
    return !Array.isArray(L) || L.indexOf(exit || 'again') >= 0;
}







export function postGameBreak(game, then, exit) {
    if (!postGameAllowed(game)) return false;



    let doubled = false;
    try {
        doubled = !(adRules().video || AD_DEFAULTS.video).afterDouble && doubledJust(game.award);
    } catch (e) {
        doubled = false;
    }
    if (doubled) {
        owed = false;
        return false;
    }
    if (!exitAllowed(exit)) {


        owed = !!(adRules().video || AD_DEFAULTS.video).carry && hasVideo('interstitial');
        return false;
    }
    owed = false;
    if (!canVideo('interstitial', 'postgame')) return false;
    postAskAt = nowMs();
    const on = () => {
        postAskAt = nowMs();
        afterAd(then);
    };
    showInterstitial('postgame').then(on, on);
    return true;
}







let owed = false;










let firstDue = true;
const FIRST_REWARD_GAP_MS = 90_000;
const FIRST_ACTIONS = {
    quick: 1,
    ltm: 1
};









const POST_SEARCH_GAP_MS = 30_000;
let postAskAt = -1e12;

function nowMs() {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
}





function gapOf(V, k, d) {
    const v = V && V[k];
    return typeof v === 'number' && v >= 0 ? v : d;
}

function rewardClear(V) {
    return sinceVideo('rewarded') > gapOf(V, 'rewardGapMs', FIRST_REWARD_GAP_MS);
}

function searchAllowed(game, action) {
    const V = adRules().video || AD_DEFAULTS.video;
    if (!V.search || !FIRST_ACTIONS[action]) return false;
    if (game && (game.tutorial || game.tutMatch)) return false;
    if (matchesPlayed() < Math.max(1, V.fromGame | 0)) return false;
    if (inParty() || deviceClass() !== 'desktop') return false;
    if (nowMs() - postAskAt < gapOf(V, 'postGapMs', POST_SEARCH_GAP_MS)) return false;
    return rewardClear(V);
}

function firstAllowed(game, action) {
    const V = adRules().video || AD_DEFAULTS.video;
    if (!V.first || !FIRST_ACTIONS[action]) return false;
    if (game && game.tutMatch) return false;


    if (matchesPlayed() < Math.max(1, V.fromGame | 0)) return false;
    if (inParty() || deviceClass() !== 'desktop') return false;
    return rewardClear(V);
}


export function resetVisitBreaks() {
    firstDue = true;
    owed = false;
    postAskAt = -1e12;
}







export function queueBreak(game, go, action) {
    const first = firstDue;
    firstDue = false;
    let placement = '';
    if (owed) placement = 'carry';
    else if (first && firstAllowed(game, action)) placement = 'first';
    else if (searchAllowed(game, action)) placement = 'search';
    owed = false;
    if (!placement || !canVideo('interstitial', placement)) return false;
    showInterstitial(placement).then(() => afterAd(go), () => afterAd(go));
    return true;
}













const ROOM_KINDS = {
    create: 1,
    join: 1,
    local: 1
};

function roomAllowed(game, kind) {
    const V = adRules().video || AD_DEFAULTS.video;
    if (!V.room || !ROOM_KINDS[kind]) return false;
    if (game && (game.tutorial || game.tutMatch)) return false;
    if (inParty() || deviceClass() !== 'desktop') return false;
    return rewardClear(V);
}







export function roomBreak(game, go, kind) {
    if (!roomAllowed(game, kind)) return false;

    owed = false;
    firstDue = false;
    if (!canVideo('interstitial', kind)) return false;
    showInterstitial(kind).then(() => afterAd(go), () => afterAd(go));
    return true;
}










export function hushGame(game, on) {
    const a = game && game.audio;
    try {
        if (a && a.hush) a.hush(!!on);
    } catch (e) {}
    try {
        sharedDancePlayer().setHeld(!!on);
    } catch (e) {}
    if (on) {
        try {
            stopAnnouncer(game);
        } catch (e) {}
    } else {
        try {
            applySound(game);
        } catch (e) {}
    }
}






export const AD_POLICY = {
    moment: adMoment,
    hush: hushGame,
    defaults: AD_DEFAULTS,
    test: graceSettings()
};
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















import {
    mulberry32,
    clamp
} from './shared.js';
import {
    startRegion,
    regionById
} from './netconfig.js';
import {
    areaById,
    areaRings,
    areaLetters,
    AREAS,
    isEdgeCode,
    areaOfCode
} from './netconfig.js';
import {
    edgeWsBase,
    loadEdgeCfg,
    onEdgeCfg,
    edgeCfg,
    edgeNow,
    edgeLevel,
    edgePvpOn,
    loadEdgeOnline,
    probeEdge,
    pickEdgeArea,
    edgeArea,
    setEdgeArea,
    loadEdgeRooms,
    ONLINE_TTL_MS
} from './edgecfg.js';
import {
    saveGet,
    saveSet
} from './save.js';
import {
    track,
    noteRegion
} from './analytics.js';
import {
    teleRtt,
    teleSnap,
    teleResync,
    matchQuit
} from './telemetry.js';
import {
    applyHit,
    hitFromPayload
} from './combat/damage.js';
import {
    checkDeath,
    forceHidden
} from './combat/status.js';
import {
    WIRE,
    RIDE_KINDS,
    encodeSnap,
    decodeSnap,
    asU8
} from './wire.js';
import {
    spawnVolley
} from './combat/bullet.js';
import {
    blowRemoteBullets,
    STAB_ANIM
} from './combat/gun.js';
import {
    spawnTurretRound,
    rocketFx
} from './combat/gadgets.js';
import {
    CARDS
} from './combat/cards.js';
import {
    applyCard,
    updateBody,
    setCards
} from './combat/stats.js';
import {
    applyFlowSnapshot,
    beginOnlineMatch,
    queueOnlineSpin,
    ensureStatBlock,
    ensureStatBlocks,
    assignGear
} from './game/match.js';
import {
    sanitizeGear
} from './combat/guns.js';
import {
    wearOfMsg,
    gearMsg
} from './combat/wear.js';
import {
    equippedTiers
} from './game/cosmetics.js';
import {
    equippedGear
} from './game/armory.js';
import {
    remoteHover,
    revealInto,
    deferLock,
    applyPicked,
    showResolved,
    takeHand,
    HAND_IDS_MAX,
    SHARE_HAND
} from './game/cardpick.js';
import {
    paRemote
} from './game/pickall.js';
import {
    ltmNow,
    ltmLive,
    syncLtmItem,
    syncDuoItem,
    ltmLocked,
    ltmMinsLeft,
    markLtmTried
} from './game/ltmmenu.js';
import {
    handleCannonFire,
    handleMapClock,
    handleStimTake
} from './game/entities.js';
import {
    createPlayer,
    respawnPlayer
} from './core/player.js';
import {
    getSpawns
} from './game/maps.js';
import {
    browseScreen,
    createScreen,
    defaultRoomMeta
} from './game/browse.js';
import {
    regionScreen
} from './game/regions.js';
import {
    lobbyScreen
} from './game/lobby.js';
import {
    getName,
    getAvatar,
    getColour,
    getRoomColour,
    colourCss,
    logIn
} from './game/identity.js';
import {
    cleanAvatar
} from './game/names.js';
import {
    getRankedProgress
} from './game/progression.js';

import {
    loadStats
} from './game/stats.js';
import {
    INTRO_MATCHES,
    introFm,
    localIntro
} from './game/intro.js';

const EASE_WINS = 2,
    EASE_CAP = 5;
import {
    hoverMovedIdx,
    clickIdx
} from './game/pointer.js';
import {
    tutorialDone,
    tutFought
} from './game/progress.js';
import {
    updateRoom as sdkUpdateRoom,
    leftRoom as sdkLeftRoom
} from './sdk.js';
import {
    social,
    cgPartyRoom,
    cleanPid,
    partyPlay,
    partyGo,
    partyOutgrew,
    selfTokens,
    PAGE_TAB,
    partyBlock,
    partyNow,
    partySeat,
    partyFitMeta,
    partyFollower,
    PARTY_WHY,
    edgeTickets,
    refreshTickets,
    partyRoomLeft
} from './social.js';
import {
    wireVersus,
    startVersus,
    tickVersus
} from './game/versus.js';
import {
    wireEmotes
} from './game/emoteplay.js';
import {
    shopScreen
} from './game/shop.js';
import {
    guideLit,
    litAction,
    guideStep
} from './game/shopguide.js';
import {
    settingsScreen
} from './game/settings.js';
import {
    createLocalBotHook
} from './game/localbot.js';
import { GOD_STATE, isBotMember } from './game/godstate.js';
import {
    createPocketSocket
} from './pocket.js';
import {
    mmLog,
    MH_RE
} from './edge-pocket.js';
import {
    receiveChat
} from './game/chat/chat.js';
import {
    receiveBotSay
} from './game/chat/botbanter.js';
import {
    t,
    N_
} from './i18n.js';
import {
    openBugReport,
    feedbackBusy
} from './game/feedback.js';
import {
    newsBusy,
    soonBusy,
    closeSoon,
    maybeShowNews,
    newsWaiting,
    firstPlayDone
} from './game/news.js';
import {
    updateHubMain,
    hubBusy,
    openHub
} from './game/later.js';
import {
    noteServerClock
} from './game/dailyfeed.js';
import {
    CONTENT_VERSION,
    noteRelayCv,
    setMatchLevel,
    updateDue
} from './game/update.js';
import {
    noteServerOk,
    noteServerLost,
    updateSrvDown,
    srvDownBusy,
    srvDownDue
} from './game/srvdown.js';
import {
    updateFpsPrompt,
    fpsPromptBusy
} from './game/fpsprompt.js';
import {
    deviceGrade
} from './game/devgrade.js';
import {
    isTouch
} from './game/device.js';
import {
    updateLeaving,
    leaveBusy,
    leaveDue,
    maybeShowLeaveNotice
} from './game/leaving.js';
import {
    tickAfk,
    afkRemote,
    afkKicked,
    afkSeatLeft,
    afkTakeover,
    afkResetMatch,
    awaySecs
} from './game/afk.js';
import * as dmRegistry from './game/dailymap/registry.js';
import {
    parseStartDm,
    HOLD_MAX
} from './game/dailymap/pool.js';

const PROTOCOL_VERSION = 1;
const SNAP_INT = 1 / 20;
const JITTER_MAX = 5;
const SEQ_RESTART = 40;
const CATCHUP_AT = 3;
const CATCHUP_RATE = 1.5;


const IDLE_SNAP_INT = 1;
const RIDERS_MAX = 2048;
const SNAP_DIST = 300;
const BLEND = 0.35;



const BLEND_LOCAL = 1 - Math.pow(1 - BLEND, 1 / 3);
const PING_INT = 2.0;
const RECONNECT_T = 3.0;

const SILENT_PINGS = 5;
const SILENT_MS = 10000;

const PVP_OPEN_MS = 3000;
const PVP_ROOM_MS = 8000;
const PVP_RQ_MAX = 2;
const PVP_RTT_WAIT_MS = 800;
const PVP_RTT_PINGS = 3;
const PVP_BREAK_N = 2;
const PVP_BREAK_MS = 600000;
const PVP_BAD_N = 3;
const PVP_BAD_MS = 86400000;

const PVP_PING = '{"t":"ping"}';
const PVP_SEAT_RE = /^\/r\/[0-9a-f]{64}\?l=[a-z]{2}((:|%3A)[1-7])?&s=[01]&k=[A-Za-z0-9_-]{16,32}$/;

const META_SEAT_RE = /^\/m\/([A-Z0-9]{4})\?s=[0-5]&k=[A-Za-z0-9_-]{16,32}$/;


const RESUME_KNOCKS = [250, 1200, 3000, 6000];
const RESUME_OPEN_MS = 2500;
const RESUME_WINDOW_MS = 9000;
const CLOSE_OUT = 4001;
const CLOSE_REQUEUE = 4002;

function edgeSeatPath(p) {
    const m = META_SEAT_RE.exec(p);
    return !!m && isEdgeCode(m[1]);
}

const PVP_OFF = (() => {
    try {
        return typeof location !== 'undefined' && new URLSearchParams(location.search).get('pvp') === '0';
    } catch (e) {
        return false;
    }
})();
const GEAR_RESEND = 0.4;
const KB_EXTRA = 0.2;





const LOCAL_KB = 0.1;
const AIPICK_TIMEOUT = 3000;





const AIPICK_GAP = 1100;
const AIPICK_QUEUE_MAX = 2;
const AIPICK_WAIT_MAX = 2000;



const RELAY_REFUSED = 'not in a started room';
const RELAY_REFUSED_MAX = 20;

const JOIN_WAIT_SECS = 600;
const JOIN_KNOCK_SECS = 4;

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const BOT_CODE = 'BOT';


const REGION_KEY = 'br_region';


const AREA_KEY = 'br_area';


const ALT_QUEUE_LEAD = 4000;
const ALT_QUEUE_MIN = 5000;
const ALT_QUEUE_MAX = 12000;
const ALT_RING2_AFTER = 5000;
const EST_MIN_S = 5;
const EST_MAX_S = 30;











const PLAY_ITEMS = [


    {
        action: 'local',
        label: N_('2 PLAYERS, 1 KEYBOARD')
    },
    {
        action: 'online',
        label: N_('ONLINE')
    },



    {
        action: 'back',
        label: N_('BACK')
    },
];

const ONLINE_ITEMS = [{
        action: 'create',
        label: N_('CREATE ROOM')
    },
    {
        action: 'browse',
        label: N_('BROWSE ROOMS')
    },
    {
        action: 'region',
        label: N_('REGION')
    },
    {
        action: 'back',
        label: N_('BACK')
    },
];

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());



const BLOCK_FINAL = (() => {
    try {
        return typeof location === 'undefined' || new URLSearchParams(location.search).get('bf') !== '0';
    } catch (e) {
        return true;
    }
})();


const HOLD_MIN_MS = 900,
    HOLD_MAX_MS = 1500,
    HOLD_QUIET_MS = 400;



const VICTIM_DECIDES = (() => {
    try {
        return typeof location === 'undefined' || new URLSearchParams(location.search).get('vd') !== '0';
    } catch (e) {
        return true;
    }
})();


function savedRegion() {
    try {
        return saveGet(REGION_KEY);
    } catch (e) {
        return null;
    }
}

function savedArea() {
    try {
        return saveGet(AREA_KEY);
    } catch (e) {
        return null;
    }
}


function newInputState(index) {
    return {
        moveX: 0,
        moveY: 0,
        aimX: index === 0 ? 1 : -1,
        aimY: 0,
        aimWX: 0,
        aimWY: 0,
        aimPt: false,
        jumpPressed: false,
        jumpHeld: false,
        shootPressed: false,
        shootHeld: false,
        blockPressed: false,
        crouchHeld: false,
        confirmPressed: false,
        leftPressed: false,
        rightPressed: false,
        pausePressed: false,
    };
}






function snapGap(s) {
    return s.dt > 0 && s.dt < SNAP_INT * 1000 ? s.dt / 1000 : SNAP_INT;
}

function bufT(r) {
    let t = 0;
    for (const s of r.buf) t += snapGap(s);
    return t;
}

function newRemote(buf) {
    return {
        buf: buf || [],
        lastSeq: -1,
        last: null,
        playT: 0,
        kbT: 0,
        caps: null,
        recvAt: 0,
        idleIn: false,
        holdAt: 0,
        holdBy: null,
        release: false,
    };
}

export function createNet(game) {
    const net = {
        game,

        ws: null,


        region: startRegion(savedRegion()),
        homeRegion: startRegion(savedRegion()),
        get server() {
            return this.region;
        },
        regionPings: {},
        altWs: null,
        altRegion: null,
        _altT: 0,
        _altRing: 0,
        _welcomeMsg: null,
        status: 'idle',
        id: null,


        pocket: false,


        be: '',
        hub: null,
        hubDead: false,
        pvpLobby: null,
        pvpRoom: null,
        pvpArea: '',
        pvpBase: '',
        _pvpCarry: null,
        _pvpOffUntil: 0,



        edge: false,
        areaPings: {},
        rtt: 0,
        message: null,
        searchSeq: 0,
        userSearch: null,


        queueEta: 0,



        queueMed: 0,
        queueOnline: 0,
        altOnline: 0,
        searchRoll: {
            found: 0.5,
            join: 0.5,
            done: 0.5
        },

        code: null,
        slot: -1,
        seed: 0,
        playing: false,
        vsBot: false,
        fromQueue: false,
        abortPending: null,
        forfeitPending: false,
        peerGone: false,

        afkCap: false,
        afk: {},
        afkGone: {},
        afkBack: {},

        roomState: null,
        roomList: [],
        matchMeta: null,



        intro: 0,
        members: null,
        departed: {},


        rematch: {
            n: 0,
            of: 0,
            sent: false,
            declined: false
        },

        menu: {
            screen: 'main',
            sel: 0,
            joinCode: '',
            pending: null,
            searchFrom: '',
        },
        autoConnect: false,
        selfIds: false,
        onlineItems: ONLINE_ITEMS.map((it) => ({ ...it
        })),



        playItems: PLAY_ITEMS.filter((it) => !(it.action === 'local' && isTouch())).map((it) => ({ ...it
        })),

        rpcQueue: [],
        handlers: {},


        remotes: {},
        snapBuf: [],
        lastSnap: null,

        sendAccum: 0,
        seq: 0,


        wire: 1,
        riders: [],
        sentLive: null,
        sinceSnap: 0,

        syncSent: 0,
        syncAcked: 0,
        _syncFrom: {},

        chatCap: false,

        _aiPickQ: 0,
        _aiPicks: new Map(),


        _aiLanes: {
            player: null,
            bot: null
        },
        _aiPickGap: AIPICK_GAP,

        _pingT: 0,
        _reconnectT: 0,
        _unanswered: 0,
        _silentSince: 0,
        _lastStart: null,
        _pocketOpts: null,
        _wired: false,
        _lastScreen: 'main',
    };



    net.connect = function connect() {
        if (net.stood) return;
        if (net.ws && (net.ws.readyState === 0 || net.ws.readyState === 1)) return;


        edgeHome();
    };


    function wireSocket(ws) {




        ws.onopen = () => {
            if (net.ws === ws) wsSend({
                t: 'hello',
                v: PROTOCOL_VERSION,
                cv: CONTENT_VERSION,
                fl: 1,
                dm: dmHello(ws),
                w: WIRE
            });
        };
        try {
            ws.binaryType = 'arraybuffer';
        } catch (e) {}
        ws.onmessage = (ev) => {
            if (net.ws !== ws) return;
            net._rxAt = Date.now();
            if (typeof ev.data !== 'string') {
                onSnapFrame(ev.data);
                return;
            }
            let msg;
            try {
                msg = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data));
            } catch (e) {
                return;
            }
            net._unanswered = 0;
            if (msg && msg.t === 'welcome') ws._welcomed = true;
            // Check before localBot.in can start a worker or the game can enter the room.
            if (net.userSearch && offersBot(ws, msg)) {
                retryUserSearch(true);
                return;
            }


            if (msg && msg.t === 'start') {
                try {
                    setMatchLevel(msg.cv);
                } catch (e) {}
                net._lastStart = msg;
            }


            if (!(msg && msg.t === 'welcome' && (msg.pvp === 1 || ws._cf === 'meta'))) localBot.in(msg, ev.data);
            onServerMsg(msg);
        };

        ws.onclose = (ev) => {
            ws._closeCode = ev ? ev.code : 0;
            if (net.ws === ws) socketGone(ws);
        };
        ws.onerror = () => {};
    }


    function onSnapFrame(data) {
        const f = decodeSnap(asU8(data));
        if (!f) return;
        net._unanswered = 0;
        deliverRelay({
            t: 'relay',
            s: f.slot,
            d: f.d
        });
        if (f.riders)
            for (const d of f.riders) deliverRelay({
                t: 'relay',
                s: f.slot,
                d
            });
    }

    function deliverRelay(m) {
        localBot.in(m, null);
        onServerMsg(m);
    }





    function socketGone(ws) {
        if (ws._cf) {
            pvpGone(ws);
            return;
        }
        localBot.closed();
        onClosed();
    }


    function silentSocket() {
        const ws = net.ws;
        if (!ws) return;
        track('relay_silent', {
            region: net.region ? net.region.id : '',
            playing: net.playing ? 1 : 0
        });
        retireSocket(ws);
        socketGone(ws);
    }





    function retireSocket(ws) {
        if (!ws) return;
        ws.onopen = null;
        ws.onmessage = null;
        ws.onclose = null;


        ws.onerror = () => {};
        try {
            ws.close();
        } catch (e) {}
    }



    const localBot = createLocalBotHook(net, {
        deliver: (m) => onServerMsg(m),
        render: () => game && game.res
    });
    net.localBot = localBot;

    function wsSend(obj) {
        if (localBot.out(obj)) return;
        const ws = net.ws;
        if (!ws || ws.readyState !== 1) return;
        noteVerb(ws, obj);
        try {
            ws.send(JSON.stringify(obj));
        } catch (e) {}
    }











    const DM_HOLD_WAIT = 1500;
    const DM_PER_MIN = 20;
    const dmTold = new WeakMap();
    let dmTimer = null;
    let dmSoon = false;

    function dmHeld() {
        return dmRegistry.heldIds().slice(0, HOLD_MAX);
    }


    function dmHello(ws) {
        const h = dmHeld();
        dmTold.set(ws, h);
        return {
            v: 1,
            h
        };
    }


    function dmSockets() {
        return [net.ws, net.altWs].filter((ws) => ws && ws._dm && ws.readyState === 1);
    }


    function dmSync(ws) {
        if (!ws || !ws._dm || ws.readyState !== 1) return;
        const h = dmHeld();
        const told = dmTold.get(ws);
        if (told && told.length === h.length && h.every((id) => told.includes(id))) return;
        const t = Date.now();
        const sent = ws._dmAt || (ws._dmAt = []);
        while (sent.length && t - sent[0] >= 60_000) sent.shift();
        if (sent.length >= DM_PER_MIN) {
            dmLater(60_000 - (t - sent[0]) + 50);
            return;
        }
        try {
            ws.send(JSON.stringify({
                t: 'dm',
                h
            }));
        } catch (e) {
            return;
        }
        sent.push(t);
        dmTold.set(ws, h);
    }

    function dmFlush() {
        for (const ws of dmSockets()) dmSync(ws);
    }

    function dmLater(ms) {
        if (dmTimer) return;
        dmTimer = setTimeout(() => {
            dmTimer = null;
            dmFlush();
        }, ms);
        if (dmTimer && dmTimer.unref) dmTimer.unref();
    }

    dmRegistry.onHeldChange(() => {
        const now = new Set(dmHeld());
        const dropped = dmSockets().some((ws) => (dmTold.get(ws) || []).some((id) => !now.has(id)));
        if (!dropped) {
            dmLater(DM_HOLD_WAIT);
            return;
        }

        if (dmSoon) return;
        dmSoon = true;
        Promise.resolve().then(() => {
            dmSoon = false;
            dmFlush();
        });
    });



    function pocketLog(...a) {
        if (typeof console !== 'undefined' && localBot && localBot.debug) console.log(...a);
    }


    function pocketIdle() {
        return !net.playing && !net.menu.pending && net.menu.screen !== 'searching' && !(net.ws && net.ws.searching);
    }

















    function edgeAtHome() {
        return net.edge && !!net.ws && !!net.ws.pocket;
    }

    function edgePocketStart() {
        return edgeAtHome();
    }


    function edgeHome() {
        const c = edgeCfg();
        const area = pickEdgeArea(savedArea(), null, (c && c.ar) || '');
        const first = !net.edge;
        net.edge = true;
        if (area !== edgeArea()) {
            setEdgeArea(area);
            net._edgeProbed = false;
        }


        const ar = areaById(area),
            anchor = ar && regionById(ar.anchor);
        if (anchor && !(net.region && ar.regions.includes(net.region.id))) {
            net.region = anchor;
            net.homeRegion = anchor;
        }
        stopAltQueue();
        const p = createPocketSocket({
            hook: localBot,
            letters: areaLetters(area),
            log: pocketLog,
            online: true,
            level: edgeLevel,
            ...(net._pocketOpts || {})
        });
        net.ws = p;
        wireSocket(p);
        net.status = 'connecting';
        net.message = null;
        net._unanswered = 0;
        if (first) edgeStart();
        else if (!net._edgeProbed) edgeProbe(true);
    }


    function edgeStart() {
        edgeBotCfg();
        try {
            if (typeof localBot.edgeBoot === 'function') localBot.edgeBoot();
        } catch (e) {}
        onEdgeCfg(edgeCfgHeard);
        loadEdgeCfg();
        edgeProbe(true);
        track('edge_on', {
            area: edgeArea()
        });
    }


    function edgeIdle() {
        return pocketIdle() && !net.be && !net.code && !net.roomState;
    }


    function edgeCfgHeard(c) {
        if (!net.edge) return;






        if (!net._edgeOk) {
            net._edgeOk = true;
            try {
                noteServerOk();
            } catch (e) {}
        }
        edgeBotCfg();
        edgeClock();

        if (edgeIdle()) edgeModeCaps();


        if (c.ar && !savedArea() && c.ar !== edgeArea() && edgeIdle() && edgeAtHome()) {
            track('edge_area', {
                area: c.ar,
                from: edgeArea(),
                why: 'cf'
            });
            stopAltQueue();
            const p = net.ws;
            net.ws = null;
            if (p) retireSocket(p);
            net.status = 'idle';
            net.id = null;
            net.connect();
        }
    }



    function edgeBotCfg() {
        if (typeof localBot.setEdge !== 'function') return;
        const c = edgeCfg();
        try {
            localBot.setEdge({
                lag: c ? c.dials.lag : null,
                tiers: c ? c.dials.tiers : 'on',
                rec: c ? c.dials.rec : 5
            });
        } catch (e) {}
    }


    function edgeClock() {
        if (!edgeCfg()) return;
        const t = edgeNow();
        net.clockSkew = t - Date.now();
        try {
            noteServerClock(t);
        } catch (e) {}
        edgeCv();
    }







    function edgeCv() {
        if (!edgeCfg()) return;
        const lv = edgeLevel();
        if (lv === net._edgeCv) return;
        net._edgeCv = lv;
        try {
            noteRelayCv(lv);
        } catch (e) {}
    }


    function edgeTick(rdt) {
        net._edgeCvT = (net._edgeCvT || 0) - rdt;
        if (net._edgeCvT <= 0) {
            net._edgeCvT = 1;
            edgeCv();
        }
        if (net.playing) return;

        const screen = net.menu.screen;
        if (screen !== net._edgeScreen) {
            net._edgeScreen = screen;
            loadEdgeCfg();
            edgeProbe(false);
        }

        if (screen === 'searching') {
            net._edgeOnT = (net._edgeOnT || 0) - rdt;
            if (net._edgeOnT <= 0) {
                net._edgeOnT = ONLINE_TTL_MS / 1000;
                edgeOnline();
            }
        } else net._edgeOnT = 0;
    }


    function edgeProbe(force) {
        if (net._edgeProbing) return;
        net._edgeProbing = true;
        probeEdge({
            force
        }).then((ms) => {
            net._edgeProbing = false;
            if (!(ms > 0) || !net.edge) return;
            net._edgeProbed = true;
            if (edgeAtHome()) {
                net.rtt = ms;
                teleRtt(ms);
            }
            if (net.region) net.regionPings[net.region.id] = ms;
            try {
                if (typeof localBot.setAreaRtt === 'function') localBot.setAreaRtt(ms);
            } catch (e) {}
        }, () => {
            net._edgeProbing = false;
        });
    }


    function edgeOnline() {
        const home = net.be && net.pvpArea ? net.pvpArea : edgeArea();
        loadEdgeOnline(home).then((v) => {
            if (!v || !net.edge || net.menu.screen !== 'searching') return;
            net.queueOnline = v.on;
            const med = Number(v.med && v.med[net.searchLtm || 'quick']) || 0;
            if (med > 0 && !net.queueMed) net.queueMed = med;
        });
        const alt = net.altWs && net.altWs._area;
        if (alt) loadEdgeOnline(alt).then((v) => {
            if (v && net.altWs && net.altWs._area === alt) net.altOnline = v.on;
        });
    }


    function edgeWelcome(msg) {
        net.id = msg.id;

        net.chatCap = msg.chat === 1;
        net.afkCap = msg.afk === 1;
        net.qadCap = msg.qad === 1;


        net.ltmRot = 2;
        net.relobbyCap = false;
        net.socCap = false;
        net.rmetaCap = false;

        net.dmCap = false;
        edgeModeCaps(true);
        if (net.region) noteRegion(net.region.id);
        net.message = net._welcomeMsg || null;
        net._welcomeMsg = null;
        edgeClock();
    }







    net.playArea = function playArea() {
        return net.edge ? areaById(edgeArea()) : null;
    };


    net.probeAreas = function probeAreas() {
        if (!net.edge) return Promise.resolve(net.areaPings);
        return Promise.all(AREAS.map((a) => probeEdge({
            area: a.id
        }).then((ms) => {
            if (ms > 0) net.areaPings[a.id] = ms;
        }))).then(() => net.areaPings);
    };






    net.setArea = function setArea(id) {
        const a = areaById(id);
        if (!net.edge || !a) return false;
        if (net.playing || net.be || net.code || net.roomState || net.menu.screen === 'searching') return false;
        try {
            saveSet(AREA_KEY, a.id);
            saveSet(REGION_KEY, a.anchor);
        } catch (e) {}
        const r = regionById(a.anchor);
        if (r) {
            net.region = r;
            net.homeRegion = r;
            noteRegion(r.id);
        }
        if (a.id === edgeArea() && edgeAtHome()) return true;
        if (a.id !== edgeArea()) {
            setEdgeArea(a.id);
            net._edgeProbed = false;
        }
        stopAltQueue();
        const p = net.ws;
        net.ws = null;
        if (p) retireSocket(p);
        net.status = 'idle';
        net.id = null;
        net.connect();
        track('edge_area', {
            area: a.id
        });
        return true;
    };










    function noRoomCode(c) {




        track('room_join_fail', {
            why: 'b9',
            area: edgeArea(),
            c2: c.slice(0, 2),
            src: net.inviteCode === c ? 'link' : 'typed'
        });
        if (net.inviteCode === c) {

            net.inviteCode = null;
            net.joinWait = null;
            backToOnlineMenu(false);
            net.message = N_('ROOM NOT AVAILABLE - IT HAS CLOSED');
            return true;
        }
        if (net.menu.screen === 'joining') net.menu.screen = 'join';
        net.message = N_('ROOM NOT FOUND');
        return true;
    }











    const META_OPEN_MS = 8000;
    const META_OPEN_TRIES = 3;


    function edgeRoomsOn() {
        const c = edgeCfg();
        return net.edge && !(c && (!c.on || c.dials.rooms === 'off'));
    }


    function edgeRoom(path, verb, tries = 0) {
        net.userSearch = null;
        const WS = (typeof globalThis !== 'undefined' && globalThis.WebSocket) || null;
        if (net.status !== 'connected') {
            net.connect();
            return roomOpenFailed(verb.t, tries, N_('CONNECTING…'));
        }
        if (!edgeRoomsOn() || net.playing) {
            return roomOpenFailed(verb.t, tries, N_('ROOMS ARE CURRENTLY UNAVAILABLE'));
        }
        if (!WS) return roomOpenFailed(verb.t, tries, N_('WEBSOCKET UNAVAILABLE'));
        let ws;
        try {
            ws = new WS(`${edgeWsBase()}${path}`);
        } catch (e) {
            return roomOpenFailed(verb.t, tries + 1);
        }
        stopAltQueue();
        if (net.be) pvpBackToHub();
        parkHub();
        ws._cf = 'meta';
        ws._verb = verb;
        ws._t = verb.t;
        ws._path = path;
        ws._tries = tries;
        net.ws = ws;
        net.pvpRoom = ws;
        net.be = 'meta';
        net.pvpArea = (verb && verb.t === 'join' && areaOfCode(verb.code)) || edgeArea();
        net.pvpBase = edgeWsBase();
        net._unanswered = 0;
        net.message = null;
        wireSocket(ws);
        watchRoomOpen(ws);
        return true;
    }

    function watchRoomOpen(ws) {
        clearTimeout(net._pvpOpenT);
        net._pvpOpenT = setTimeout(() => {
            if (net.pvpRoom === ws && !net.joinWait && !net.code && !net.playing) metaFailed(ws);
        }, META_OPEN_MS);
    }


    function metaWelcome(msg) {
        const ws = net.ws;
        net.id = msg.id;
        net.message = null;
        net.chatCap = msg.chat === 1;
        net.afkCap = msg.afk === 1;
        net.relobbyCap = msg.relobby === 1;
        net.socCap = msg.soc === 1;
        net.rmetaCap = msg.rmeta === 1;
        net.dmCap = msg.dm === 1;
        ws._dm = net.dmCap;
        dmSync(ws);

        net._pingT = PING_INT;
        pvpPing();
        const v = ws._verb;
        ws._verb = null;
        if (v) {
            watchRoomOpen(ws);
            wsSend(v);
        }
    }


    function metaFailed(ws) {
        if (net.pvpRoom !== ws) return;
        const tries = (ws._tries | 0) + 1;
        // Only retry an interrupted handshake. A sent create may already have made a room.
        const interrupted = !ws._closeCode || ws._closeCode === 1006;
        if (ws._verb && interrupted && tries < META_OPEN_TRIES) {
            retireSocket(ws);
            clearTimeout(net._pvpOpenT);
            net._pvpOpenT = setTimeout(() => {
                if (net.pvpRoom !== ws) return;
                pvpDrop();
                unparkHub();
                edgeRoom(ws._path, ws._verb, tries);
            }, 400 * tries);
            return;
        }
        pvpDrop();
        unparkHub();
        roomOpenFailed(ws._t, tries);
    }

    function roomOpenFailed(verb, tries, message = N_('CANNOT CONNECT TO ROOM - TRY AGAIN')) {
        const invite = !!net.inviteCode;
        track('meta_fail', {
            verb,
            area: net.pvpArea || '',
            tries,
            inv: invite ? 1 : undefined
        });
        if (invite) {
            net.inviteCode = null;
            net.joinWait = null;
            backToOnlineMenu(false);
        } else if (verb === 'join' && net.menu.screen === 'joining') net.menu.screen = 'join';
        else if (net.menu.screen === 'creating' || net.menu.screen === 'joining') net.menu.screen = 'online';
        net.message = message;
        return false;
    }








    function metaRefused(msg) {
        const ws = net.ws && net.ws._cf === 'meta' ? net.ws : null;
        const verb = ws ? ws._t : '';
        pvpBackToHub();
        const s = net.menu.screen;

        if (s !== 'creating' && s !== 'joining') return;
        track('meta_refused', {
            verb,
            why: String(msg.msg || msg.code || '').slice(0, 16),
            inv: net.inviteCode ? 1 : undefined
        });
        if (net.inviteCode) {
            net.inviteCode = null;
            net.joinWait = null;
            backToOnlineMenu(false);
            return;
        }
        net.menu.screen = verb === 'join' && s === 'joining' ? 'join' : 'online';
    }


    function metaGone(ws) {
        if (!ws._welcomed || (!net.code && !net.roomState && !net.playing && !net.joinWait)) {
            metaFailed(ws);
            return;
        }
        if (net.playing) {

            if (net.peerGone || (game.match && game.match.state === 'matchEnd')) {
                if (net.pvpRoom === ws) net.pvpRoom = null;
                if (net.ws === ws) net.ws = null;
                return;
            }
            track('meta_lost', {
                area: net.pvpArea || ''
            });
            pvpDrop();
            try {
                localBot.closed();
            } catch (e) {}
            onClosed();
            unparkHub();
            return;
        }

        const inRoom = !!(net.code || net.roomState);
        pvpDrop();
        if (inRoom) onClosed();
        unparkHub();
    }


    function edgeBrowse() {
        const area = edgeArea();
        if (!edgeRoomsOn() || !area) {
            net.roomList = [];
            return;
        }
        loadEdgeRooms(area).then((rooms) => {
            if (!net.edge || edgeArea() !== area) return;
            if (rooms) net.roomList = rooms;
            else if (!net.roomList) net.roomList = [];
        });
    }


    function edgeHandoff(m) {
        const o = {};
        if (!m || typeof m !== 'object') return o;
        if (Number.isInteger(m.seed) && m.seed > 0 && m.seed <= 0xffffffff) o.seed = m.seed;
        const b = m.bot;
        if (b && typeof b === 'object' && typeof b.name === 'string' && b.name) {
            o.bot = {
                name: b.name
            };
            if (Number.isInteger(b.colour)) o.bot.colour = b.colour;
            if (typeof b.pid === 'string') o.bot.pid = b.pid;
        }
        if (typeof m.tk === 'string' && m.tk && m.tk.length <= 2048) o.tk = m.tk;

        if (typeof m.ltm === 'string' && /^[a-z0-9]{1,16}$/.test(m.ltm)) o.ltm = m.ltm;
        if (o.ltm && m.meta && typeof m.meta === 'object' && !Array.isArray(m.meta)) o.meta = m.meta;



        if (m.rx === -1 || m.rx === -2) o.rx = m.rx;
        if (m.sew === 1) o.sew = 1;
        if (typeof m.mh === 'string' && MH_RE.test(m.mh)) o.mh = m.mh;
        if (m.pad === 1) o.pad = 1;
        return o;
    }










    function edgeModesOn() {
        const c = edgeCfg();
        return edgeRoomsOn() && !(c && !c.on) && !!edgeArea();
    }


    function edgeModeCaps(sync) {
        if (!net.edge) return;
        const on = edgeModesOn();
        if (!sync && net.ltmCap === on && net.duoCap === on) return;
        net.ltmCap = on;
        net.duoCap = on;
        syncLtmItem(net);
        syncDuoItem(net);
    }


    function edgeModeSearch(verb) {
        net.userSearch = null;
        pvpBackToHub();
        if (net.status !== 'connected') {
            net.connect();
            net.message = N_('CONNECTING…');
            return false;
        }
        if (edgeModesOn() && enterPvp(verb)) return true;
        track('edge_mode_busy', {
            t: verb.t,
            mode: verb.mode || ''
        });
        edgeModeBusy();
        return false;
    }













    function pvpBlockedUntil() {
        if (PVP_OFF || net.stood) return Infinity;
        let bad = 0;
        try {
            bad = Number(saveGet('br_pvp_bad')) || 0;
        } catch (e) {
            bad = 0;
        }
        return Math.max(bad, net._pvpOffUntil || 0);
    }

    function pvpBlocked() {
        return pvpBlockedUntil() > Date.now();
    }


    function pvpTarget(modes) {



        let area = net.edge ? edgeArea() : '';
        if (net.edge && !area) {
            const c = edgeCfg();
            area = pickEdgeArea(savedArea(), null, (c && c.ar) || '');
            if (area) setEdgeArea(area);
        }
        return area && (modes || edgePvpOn(area)) ? {
            base: edgeWsBase(),
            area,
            url: `${edgeWsBase()}/p/${area}`
        } : null;
    }


    function pvpEligible() {
        if (net.be || net.status !== 'connected' || !net.ws || pvpBlocked()) return false;



        return !!pvpTarget();
    }


    function parkHub() {
        const hub = net.ws;
        net.ws = null;
        net.hub = hub;
        net.hubDead = !hub || hub.readyState !== 1;
        net.hubId = net.id;
        net.hubRtt = net.rtt;
        net.hubCaps = {
            chat: net.chatCap,
            afk: net.afkCap,
            qad: net.qadCap,
            relobby: net.relobbyCap
        };
        if (!hub) return;


        hub.onmessage = null;
        hub.onclose = () => {
            if (net.hub === hub) net.hubDead = true;
        };
        hub.onerror = () => {};
    }


    function unparkHub() {
        const hub = net.hub;
        const caps = net.hubCaps || {};
        net.hub = null;
        if (hub && !net.hubDead && hub.readyState === 1) {
            net.ws = hub;
            wireSocket(hub);
            hub._welcomed = true;
            net.status = 'connected';
            net.id = net.hubId;
            net.rtt = net.hubRtt || 0;
            net.chatCap = !!caps.chat;
            net.afkCap = !!caps.afk;
            net.qadCap = !!caps.qad;
            net.relobbyCap = !!caps.relobby;

            net.rmetaCap = false;
            net.socCap = false;
            net.dmCap = false;
            edgeModeCaps();
            net._unanswered = 0;
            net._pingT = 0;
        } else {
            if (hub) retireSocket(hub);
            net.ws = null;
            net.status = 'idle';
            net.id = null;
            net.rtt = 0;
            net.connect();
        }
        net.hubDead = false;
    }


    function pvpDrop() {
        stopResume();
        clearTimeout(net._pvpOpenT);
        clearTimeout(net._pvpQuickT);
        clearTimeout(net._pvpRoomT);
        net._pvpOpenT = 0;
        net._pvpQuickT = 0;
        net._pvpRoomT = 0;
        net._pvpPingAt = 0;
        const lob = net.pvpLobby,
            room = net.pvpRoom;
        net.pvpLobby = null;
        net.pvpRoom = null;
        if (net.altWs && net.altWs._cf) stopAltQueue();
        if (lob) {
            try {
                if (lob.readyState === 1) lob.send(JSON.stringify({
                    t: 'cancel'
                }));
            } catch (e) {}
            retireSocket(lob);
        }
        if (room) retireSocket(room);
        if (net.ws && net.ws._cf) net.ws = null;
        net.be = '';
        net._pvpVerb = null;
    }


    function pvpBackToHub() {
        if (!net.be) return;
        pvpDrop();
        unparkHub();
    }


    function pvpFail(why) {
        const at = Date.now();
        net._pvpFails = (net._pvpFails || []).filter((x) => at - x < PVP_BREAK_MS);
        net._pvpFails.push(at);
        if (net._pvpFails.length >= PVP_BREAK_N) {
            net._pvpOffUntil = at + PVP_BREAK_MS;
            net._pvpFails = [];
            track('pvp_break', {
                why,
                area: net.pvpArea || ''
            });
        }
        let ok = '';
        try {
            ok = saveGet('br_pvp_ok') || '';
        } catch (e) {
            ok = 'x';
        }
        if (ok) return;
        try {
            const n = (Number(saveGet('br_pvp_badn')) || 0) + 1;
            if (n >= PVP_BAD_N) {
                saveSet('br_pvp_bad', at + PVP_BAD_MS);
                saveSet('br_pvp_badn', 0);
            } else saveSet('br_pvp_badn', n);
        } catch (e) {}
    }


    function offersBot(ws, msg) {
        if (msg?.t === 'bh') {
            const remote = s => Number.isInteger(s) && s >= 0 && s !== net.slot;
            return (Array.isArray(msg.set) && msg.set.some(remote)) ||
                (Array.isArray(msg.add) && msg.add.some(remote));
        }
        if (msg?.t !== 'room' && msg?.t !== 'start' && msg?.t !== 'roster') return false;
        return ws.pocket || msg.lb === 1 || msg.lb === 2 ||
            String(msg.code || '').toUpperCase() === BOT_CODE ||
            (Array.isArray(msg.members) && msg.members.some(isBotMember));
    }

    // Keep one search clock across attempts. Retrying from net.update means Cancel
    // never leaves a timer that could silently put the player back in the queue.
    function retryUserSearch(noOpponent) {
        const search = net.userSearch;
        if (!search || net.playing || net.stood) return;
        stopAltQueue();
        if (net.be) pvpBackToHub();
        else if (net.ws?.pocket && (net.ws.searching || net.ws.room)) wsSend({t: 'cancel'});
        net.code = null;
        net.slot = -1;
        net.fromQueue = net.vsBot = false;
        net.roomState = null;
        net.menu.screen = 'searching';
        search.noOpponent = noOpponent;
        const delay = Math.min(30000, 5000 * 2 ** Math.min(3, search.attempts++));
        search.retryAt = Math.max(Date.now() + delay, pvpBlockedUntil());
    }

    function tickUserSearch() {
        const search = net.userSearch;
        if (!search || !search.retryAt || Date.now() < search.retryAt ||
            net.menu.screen !== 'searching' || net.playing || net.stood || net.be ||
            net.qadHeld || net.menu.pending || net.status !== 'connected') return;
        search.retryAt = 0;
        net._altT = 0;
        net.queueEta = 0;
        if (!pvpEligible() || !enterPvp()) retryUserSearch(false);
    }

    function hubQuick(extra) {
        if (net.userSearch) {
            retryUserSearch(extra?.bonly === 1);
            return;
        }
        if (net.status !== 'connected' || !net.ws) {
            net._pvpCarry = extra || {};
            net.menu.pending = 'quick';
            return;
        }
        wsSend({
            t: 'quick',
            ...identityFields(),
            ...rankFields(),
            ...rttField(net.region),
            ...partyFields(),
            ...(extra || {})
        });
        rehold();
    }








    function rehold() {
        if (!net.qadHeld || !net.ws || net.ws.pocket !== 2) return;
        wsSend({
            t: 'qad',
            on: 1
        });
    }


    function pvpFallback(why) {
        if (!net.be) return;
        const verb = net._pvpVerb;
        track('pvp_fallback', {
            why,
            area: net.pvpArea || '',
            ...(verb ? {
                t: verb.t
            } : {})
        });
        pvpFail(why);
        pvpDrop();
        unparkHub();
        if (net.playing || net.menu.screen !== 'searching') return;

        if (verb) {
            edgeModeBusy();
            return;
        }
        hubQuick({});
    }


    function edgeModeBusy() {
        backToOnlineMenu(false);
        net.message = N_('SERVER BUSY');
    }






    function handToHub(w, msg) {
        if (!net.be) return;
        const waited = Math.max(0, Math.min(120000, Math.round(Number(w) || 0)));
        track('pvp_nohuman', {
            w: waited,
            area: net.pvpArea || ''
        });
        pvpDrop();
        stopAltQueue();
        unparkHub();
        if (!net.playing && net.menu.screen === 'searching') hubQuick({
            bonly: 1,
            w: waited,
            ...edgeHandoff(msg)
        });
    }






    function enterPvp(verb) {
        const tg = pvpTarget(!!verb);
        const WS = (typeof globalThis !== 'undefined' && globalThis.WebSocket) || null;
        if (!tg || !WS) return false;
        let ws;
        try {
            ws = new WS(tg.url);
        } catch (e) {
            pvpFail('open');
            return false;
        }
        stopAltQueue();
        parkHub();
        ws._cf = 'lobby';
        ws._area = tg.area;
        ws._base = tg.base;
        net.ws = ws;
        net.pvpLobby = ws;
        net.pvpRoom = null;
        net.be = 'cf';
        net.pvpArea = tg.area;
        net.pvpBase = tg.base;
        net._pvpQ = null;
        net._pvpRq = 0;
        net._pvpVerb = verb && typeof verb === 'object' ? verb : null;
        net._unanswered = 0;
        wireSocket(ws);
        clearTimeout(net._pvpOpenT);
        net._pvpOpenT = setTimeout(() => {
            if (net.pvpLobby === ws && !ws._welcomed) pvpFallback('open');
        }, PVP_OPEN_MS);
        net.menu.screen = 'searching';
        return true;
    }


    function pvpWelcome(msg) {
        clearTimeout(net._pvpOpenT);
        net._pvpOpenT = 0;
        net.id = msg.id;
        net.chatCap = msg.chat === 1;
        net.afkCap = msg.afk === 1;
        net.qadCap = msg.qad === 1;
        net.relobbyCap = false;
        net.message = null;
        try {
            if (!saveGet('br_pvp_ok')) saveSet('br_pvp_ok', '1');
        } catch (e) {}

        net._pingT = PING_INT;
        net._pvpRttN = 0;
        net._pvpRttBest = 0;
        pvpPing();
        clearTimeout(net._pvpQuickT);
        net._pvpQuickT = setTimeout(pvpQuick, PVP_RTT_WAIT_MS);
    }

    function pvpPing() {
        const ws = net.ws;
        if (!ws || ws.readyState !== 1) return;
        net._pvpPingAt = now();
        try {
            ws.send(PVP_PING);
        } catch (e) {}
    }

    function pvpQuick() {
        clearTimeout(net._pvpQuickT);
        net._pvpQuickT = 0;
        const ws = net.pvpLobby;
        if (!ws || net.ws !== ws || ws.readyState !== 1 || net.playing || net.menu.screen !== 'searching') return;

        const v = net._pvpVerb;

        const mml = !v ? mmLog.take(Date.now()) : null;
        const q = { ...(v || {
                t: 'quick',
                ...(net.userSearch ? {nobot: true} : {})
            }),
            ...identityFields(),
            ...rankFields(),
            ...(net.rtt > 0 ? {
                rtt: Math.round(net.rtt)
            } : rttField(net.region)),
            ...partyFields(),
            ...(mml ? {
                mml
            } : {})
        };
        net._pvpQ = q;
        noteVerb(ws, q);
        try {
            ws.send(JSON.stringify(q));
        } catch (e) {}
    }


    function pvpSeat(msg) {
        const lob = net.pvpLobby;
        const p = typeof msg.p === 'string' ? msg.p : '';
        const WS = (typeof globalThis !== 'undefined' && globalThis.WebSocket) || null;

        const meta = edgeSeatPath(p);
        if (!lob || net.ws !== lob || net.playing || !(meta || PVP_SEAT_RE.test(p)) || !WS) return;
        stopAltQueue();
        if (net.pvpRoom) {
            retireSocket(net.pvpRoom);
            net.pvpRoom = null;
        }
        let ws;
        try {
            ws = new WS(net.pvpBase + p);
        } catch (e) {
            pvpRequeue(null);
            return;
        }
        ws._cf = meta ? 'meta' : 'room';
        ws._seatPath = p;
        net.pvpRoom = ws;

        clearTimeout(net._pvpRoomT);
        net._pvpRoomT = setTimeout(() => {
            if (net.pvpRoom === ws && net.ws !== ws) pvpRequeue(ws);
        }, PVP_ROOM_MS);
        ws.onmessage = (ev) => {
            if (net.pvpRoom !== ws || net.ws === ws) return;
            let m;
            try {
                m = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data));
            } catch (e) {
                return;
            }
            if (!m) return;

            if (m.t === 'requeue' || m.t === 'error') {
                pvpRequeue(ws);
                return;
            }
            if (m.t !== 'room') return;
            clearTimeout(net._pvpRoomT);
            net._pvpRoomT = 0;
            net.ws = ws;
            ws._welcomed = true;
            net._unanswered = 0;
            net._pingT = PING_INT;
            wireSocket(ws);
            ws.onmessage(ev);
        };

        ws.onclose = () => {
            if (net.pvpRoom === ws && net.ws !== ws) pvpRequeue(ws);
        };
        ws.onerror = () => {};
    }






    function pvpRequeue(ws) {
        if (ws) {
            retireSocket(ws);
            if (net.pvpRoom === ws) net.pvpRoom = null;
        }
        clearTimeout(net._pvpRoomT);
        net._pvpRoomT = 0;
        if (net.playing || net.menu.screen !== 'searching') return;
        const lob = net.pvpLobby;
        net._pvpRq = (net._pvpRq | 0) + 1;
        if (lob && net.ws === lob && lob.readyState === 1 && net._pvpQ && net._pvpRq <= PVP_RQ_MAX) {
            track('pvp_requeue', {
                area: net.pvpArea || '',
                n: net._pvpRq
            });

            const rq = { ...withTickets(net._pvpQ),
                nobot: net.userSearch ? true : undefined,
                rq: 1
            };
            noteVerb(lob, rq);
            try {
                lob.send(JSON.stringify(rq));
            } catch (e) {}
            return;
        }
        pvpFallback('seat');
    }


    function pvpOffHere() {
        if (!net.be) return;
        const verb = net._pvpVerb;
        track('pvp_off', {
            area: net.pvpArea || ''
        });
        net._pvpOffUntil = Date.now() + PVP_BREAK_MS;
        pvpDrop();
        stopAltQueue();
        unparkHub();
        if (net.playing || net.menu.screen !== 'searching') return;
        if (verb) {
            edgeModeBusy();
            return;
        }
        hubQuick({});
    }


    function pvpStarted() {
        const lob = net.pvpLobby;
        if (!lob || net.ws === lob) return;
        net.pvpLobby = null;
        clearTimeout(net._pvpQuickT);
        net._pvpQuickT = 0;
        retireSocket(lob);
    }


    function pvpGone(ws) {
        if (seatResume(ws)) return;
        if (ws._cf === 'meta') {
            metaGone(ws);
            return;
        }
        if (ws._cf === 'room' && net.playing) {


            if (net.peerGone || (game.match && game.match.state === 'matchEnd')) {
                if (net.pvpRoom === ws) net.pvpRoom = null;
                if (net.ws === ws) net.ws = null;
                return;
            }
            track('pvp_lost', {
                area: net.pvpArea || ''
            });
            pvpDrop();
            try {
                localBot.closed();
            } catch (e) {}
            onClosed();
            unparkHub();
            return;
        }
        if (ws._cf === 'lobby' && !ws._welcomed) {
            pvpFallback('open');
            return;
        }
        if (!net.playing && net.menu.screen === 'searching') {
            pvpFallback(ws._cf === 'room' ? 'seat' : 'search');
            return;
        }
        pvpBackToHub();
    }











    function seatResume(ws) {
        const r0 = net._resume;
        if (r0 && r0.old === ws) return true;
        if (!ws._seatPath || !ws._welcomed || ws._noResume || !net.pvpBase) return false;
        if (ws._closeCode === CLOSE_OUT || ws._closeCode === CLOSE_REQUEUE) return false;
        if (net.peerGone || (game.match && game.match.state === 'matchEnd')) return false;
        if (!net.playing && !(ws._cf === 'meta' && net.roomState)) return false;
        if (typeof globalThis === 'undefined' || !globalThis.WebSocket) return false;
        stopResume();
        net._resume = {
            old: ws,
            path: ws._seatPath,
            base: net.pvpBase,
            at: Date.now(),
            n: 0,
            ws: null,
            t: 0
        };
        net.message = N_('RECONNECTING…');
        track('seat_drop', {
            kind: ws._cf,
            code: ws._closeCode | 0,
            play: net.playing ? 1 : 0,
            area: net.pvpArea || ''
        });
        resumeNext();
        return true;
    }


    function resumeNext() {
        const r = net._resume;
        if (!r) return;
        clearTimeout(r.t);
        r.t = 0;
        if (r.n >= RESUME_KNOCKS.length || Date.now() - r.at >= RESUME_WINDOW_MS) {
            resumeFailed(r);
            return;
        }
        const due = r.at + RESUME_KNOCKS[r.n++];
        r.t = setTimeout(() => resumeKnock(r), Math.max(0, due - Date.now()));
    }

    function resumeKnock(r) {
        r.t = 0;
        if (net._resume !== r) return;

        if (net.ws !== r.old) {
            stopResume();
            return;
        }
        let ws;
        try {
            ws = new globalThis.WebSocket(r.base + r.path);
        } catch (e) {
            resumeNext();
            return;
        }
        r.ws = ws;
        ws._cf = r.old._cf;
        ws._seatPath = r.path;
        try {
            ws.binaryType = 'arraybuffer';
        } catch (e) {}

        const lost = () => {
            if (net._resume !== r || r.ws !== ws) return;
            r.ws = null;
            retireSocket(ws);
            resumeNext();
        };
        r.t = setTimeout(lost, Math.max(1, Math.min(RESUME_OPEN_MS, r.at + RESUME_WINDOW_MS - Date.now())));
        ws.onclose = lost;
        ws.onerror = () => {};
        ws.onopen = () => {
            if (net._resume === r && r.ws === ws) resumed(r, ws);
        };
    }


    function resumed(r, ws) {
        clearTimeout(r.t);
        net._resume = null;
        const old = r.old;
        retireSocket(old);
        ws._welcomed = true;
        ws._t = old._t;
        ws._path = old._path;
        ws._dm = old._dm;
        ws._dmAt = old._dmAt;
        net.ws = ws;
        if (net.pvpRoom === old) net.pvpRoom = ws;
        wireSocket(ws);
        net._unanswered = 0;
        net._pingT = PING_INT;
        net._rxAt = Date.now();
        if (net.message === N_('RECONNECTING…')) net.message = null;
        track('seat_resumed', {
            kind: ws._cf,
            ms: Date.now() - r.at,
            n: r.n,
            play: net.playing ? 1 : 0,
            area: net.pvpArea || ''
        });
    }


    function resumeFailed(r) {
        net._resume = null;
        clearTimeout(r.t);
        if (r.ws) {
            retireSocket(r.ws);
            r.ws = null;
        }
        const old = r.old;
        old._noResume = true;
        if (net.message === N_('RECONNECTING…')) net.message = null;
        track('seat_resume_fail', {
            kind: old._cf,
            n: r.n,
            play: net.playing ? 1 : 0,
            area: net.pvpArea || ''
        });
        if (net.ws === old) socketGone(old);
    }


    function stopResume() {
        const r = net._resume;
        if (!r) return;
        net._resume = null;
        clearTimeout(r.t);
        if (r.ws) retireSocket(r.ws);
        if (net.message === N_('RECONNECTING…')) net.message = null;
    }






    function altTargetFor(ringNo) {
        if (!net.edge || !net.be || pvpBlocked()) return null;
        for (const a of areaRings(net.pvpArea)[ringNo - 1] || []) {
            if (a === net.pvpArea || !edgePvpOn(a)) continue;
            const def = areaById(a);

            return {
                cf: true,
                area: a,
                url: `${edgeWsBase()}/p/${a}`,
                base: edgeWsBase(),
                shown: def ? {
                    id: `cf-${a}`,
                    label: def.label
                } : null
            };
        }
        return null;
    }


    function altRing2Has() {
        return !!net.be && (areaRings(net.pvpArea)[1] || []).length > 0;
    }


    function startCfAlt(tg, ringNo, WS) {
        let ws;
        try {
            ws = new WS(tg.url);
        } catch (e) {
            return;
        }
        ws._cf = 'lobby';
        ws._area = tg.area;
        ws._base = tg.base;
        net.altWs = ws;
        net.altRegion = tg.shown || {
            id: `cf-${tg.area}`
        };
        net._altRing = ringNo;
        const quick = () => {
            clearTimeout(ws._qt);
            ws._qt = 0;
            if (net.altWs !== ws || ws._quick) return;
            ws._quick = {
                t: 'quick',
                nobot: true,
                ...identityFields(),
                ...rankFields(),
                ...(ws._rtt ? {
                    rtt: ws._rtt
                } : {})
            };
            altSend(ws._quick);
        };
        ws.onopen = () => altSend({
            t: 'hello',
            v: PROTOCOL_VERSION,
            cv: CONTENT_VERSION,
            fl: 1,
            dm: dmHello(ws),
            w: WIRE
        });
        ws.onmessage = (ev) => {
            if (net.altWs !== ws) return;
            let msg;
            try {
                msg = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data));
            } catch (e) {
                return;
            }
            if (!msg) return;
            if (msg.t === 'welcome') {
                ws._pingAt = now();
                try {
                    ws.send(PVP_PING);
                } catch (e) {}
                ws._qt = setTimeout(quick, PVP_RTT_WAIT_MS);
            } else if (msg.t === 'pong') {
                if (ws._pingAt && !ws._quick) {
                    ws._rtt = Math.max(1, Math.round(now() - ws._pingAt));
                    quick();
                }
            } else if (msg.t === 'seat') {


                if (net.playing) {
                    stopAltQueue();
                    return;
                }
                promoteAltLobby(ws, msg);
            } else if (msg.t === 'error' || msg.t === 'nohuman') {
                stopAltQueue();
            }
        };
        ws.onerror = () => {};
        ws.onclose = () => {
            if (net.altWs === ws) {
                net.altWs = null;
                net.altRegion = null;
            }
        };
    }


    function promoteAltLobby(ws, msg) {
        net.altWs = null;
        net.altRegion = null;
        net._altT = 0;
        net._altRing = 0;
        if (net.be) {
            const old = net.pvpLobby;
            net.pvpLobby = null;
            if (old && old !== ws) {
                try {
                    if (old.readyState === 1) old.send(JSON.stringify({
                        t: 'cancel'
                    }));
                } catch (e) {}
                retireSocket(old);
            }
            if (net.pvpRoom) {
                retireSocket(net.pvpRoom);
                net.pvpRoom = null;
            }
            clearTimeout(net._pvpQuickT);
            net._pvpQuickT = 0;
        } else {
            wsSend({
                t: 'cancel'
            });
            parkHub();
            net.be = 'cf';
        }
        net.ws = ws;
        net.pvpLobby = ws;
        net.pvpArea = ws._area;
        net.pvpBase = ws._base;

        net._pvpQ = ws._quick ? { ...ws._quick,
            nobot: net.userSearch ? true : undefined
        } : null;
        net._pvpRq = 0;
        ws._welcomed = true;
        net._unanswered = 0;
        wireSocket(ws);
        onServerMsg(msg);
    }

    function onClosed() {
        net.userSearch = null;
        const wasPlaying = net.playing;




        let update = false;
        try {
            update = updateDue();
        } catch (e) {
            update = false;
        }


        if (update) {
            try {
                closeSoon();
            } catch (e) {}
        }
        try {
            noteServerLost({
                playing: wasPlaying,
                screen: net.menu.screen,
                queued: !!net.menu.pending,
                update
            });
        } catch (e) {}
        try {
            qadDrop('lost');
        } catch (e) {}
        stopAltQueue();
        net.ws = null;
        net.status = 'error';
        net.id = null;
        net.playing = false;
        clearRemoteInputs();
        net.code = null;
        net.slot = -1;
        net.vsBot = false;
        net.fromQueue = false;
        net.roomState = null;
        net.chatCap = false;
        flushAiPicks();
        if (wasPlaying) {
            track('disconnect_ingame', {
                region: net.region ? net.region.id : ''
            });
            net.abortPending = N_('CONNECTION LOST');
        } else if (net.menu.screen !== 'main' && net.menu.screen !== 'play') {


            const keep = net.menu.screen === 'online' || net.menu.screen === 'join' ||
                net.menu.screen === 'browse' || net.menu.screen === 'create' ||
                net.menu.screen === 'shop' || net.menu.screen === 'settings';
            if (!keep) net.menu.screen = 'online';
            net.message = N_('DISCONNECTED');
            net._reconnectT = RECONNECT_T;
        }
    }

    function onServerMsg(msg) {
        switch (msg.t) {
            case 'welcome':
                net.status = 'connected';


                if (msg.pocket && net.edge && net.ws && net.ws.pocket) edgeWelcome(msg);
                else if (net.be === 'meta' && net.ws && net.ws._cf === 'meta') metaWelcome(msg);
                else if (msg.pvp === 1 && net.be) pvpWelcome(msg);
                break;
            case 'resume':


                break;
            case 'pong':

                if (net.be && net._pvpPingAt) {
                    const ms = Math.max(1, now() - net._pvpPingAt);
                    net._pvpPingAt = 0;
                    if (net._pvpQuickT) {


                        net._pvpRttBest = net._pvpRttBest ? Math.min(net._pvpRttBest, ms) : ms;
                        net.rtt = net._pvpRttBest;
                        if (++net._pvpRttN < PVP_RTT_PINGS) {
                            pvpPing();
                            break;
                        }
                        teleRtt(net.rtt);
                        track('pvp_rtt', {
                            area: net.pvpArea || '',
                            ms: Math.round(net.rtt),
                            n: net._pvpRttN
                        });
                        pvpQuick();
                    } else {
                        net.rtt = ms;
                        teleRtt(ms);
                    }
                }
                break;
            case 'seat':
                pvpSeat(msg);
                break;
            case 'nohuman':
                if (net.be && net.ws === net.pvpLobby) handToHub(msg.w, msg);
                break;
            case 'pvpoff':
                if (net.be && net.ws === net.pvpLobby) pvpOffHere();
                break;
            case 'queued':




                if (typeof msg.eta === 'number' && msg.eta > 0) net.queueEta = Math.min(60000, net.searchClockMs() + msg.eta);

                if (typeof msg.med === 'number' && msg.med > 0) net.queueMed = msg.med;


                if (typeof msg.ltm === 'string') net.searchLtm = msg.ltm;
                break;
            case 'room':
                {
                    if (net.be === 'meta') {
                        clearTimeout(net._pvpOpenT);
                        net._pvpOpenT = 0;
                    }


                    const pq = !!(msg.meta && msg.meta.pq);
                    if (net.qadHeld && !pq) qadDrop('matched');
                    if (net.menu.screen === 'searching' && !pq) {
                        const est = net.searchEstimate();
                        track('quick_matched', {
                            waitms: Math.round(now() - (net._searchAt || now())),
                            wait: Math.round((now() - (net._searchAt || now())) / 1000),


                            firstms: Math.round(now() - (net._searchFirstAt || net._searchAt || now())),
                            ...(net._searchRq ? {
                                rq: net._searchRq
                            } : {}),
                            region: net.region ? net.region.id : '',
                            alt: !!net.altRegion,
                            cf: net.be ? 1 : undefined,

                            est: est.s,
                            estsrc: est.src,
                            heldms: Math.round(net.searchHeldMs()),
                            ltm: net.searchLtm || '',
                        });
                    }



                    stopAltQueue();



                    if (msg.code !== net.code) net.fromQueue = false;
                    if (net.menu.screen === 'searching') net.fromQueue = true;
                    net.code = msg.code;
                    net.slot = msg.slot | 0;


                    if (net.ws && net.ws._cf === 'meta' && typeof msg.k === 'string') {
                        const sp = `/m/${msg.code}?s=${net.slot}&k=${msg.k}`;
                        net.ws._seatPath = msg.k && edgeSeatPath(sp) ? sp : '';
                    }


                    net.vsBot = String(msg.code || '').toUpperCase() === BOT_CODE;
                    if (Array.isArray(msg.members)) {

                        const was = net.roomState;
                        net.roomState = {
                            code: msg.code,
                            meta: msg.meta || null,
                            members: msg.members.map(normMember),
                            mySlot: net.slot,
                        };

                        const host = net.roomState.members.find((m) => m.slot === 0);
                        net.roomState.hostPid = host ? host.pid : '';

                        if (was && was.code === msg.code && was.sugs) net.roomState.sugs = was.sugs;
                        net.departed = {};
                        if (pq) {


                            if (!net.playing && net.menu.screen !== 'searching') beginSearch('pq');
                            net.matchVia = 'pq';
                            if (net.slot === 0) tellParty(msg.code, '2v2');
                        } else {
                            if (!net.vsBot && !net.playing) enterLobby();

                            if (net.slot === 0 && msg.meta && !msg.meta.ltm && !msg.meta.sandbox) tellParty(msg.code, 'room');
                        }
                        net.joinWait = null;
                        net.inviteCode = null;
                    } else if (net.vsBot) {
                        net.menu.screen = 'botmatch';
                    } else if (net.menu.screen === 'creating') {
                        net.menu.screen = 'waiting';
                    }
                    break;
                }
            case 'roster':



                if (Array.isArray(msg.members)) {



                    const was = new Set((net.members || []).map((m) => m.slot));
                    const arrived = msg.members.map((m) => m.slot | 0).filter((k) => !was.has(k));
                    net.members = msg.members.map(matchMember);
                    if (net.roomState) net.roomState.members = net.members.map((m) => ({ ...m
                    }));
                    const have = new Set(net.members.map((m) => m.slot));
                    for (const m of net.members) delete net.departed[m.slot];



                    for (let i = 0; i < (game.players || []).length; i++) {
                        if (!have.has(i)) {
                            net.departed[i] = true;
                            markDeparted(i);
                        }
                    }
                    if (net.playing) {
                        try {
                            net.syncPlayers();
                        } catch (e) {}







                        let sp = null;
                        for (const slot of arrived) {
                            const p = (game.players || [])[slot];
                            if (!p) continue;
                            if (!sp) {
                                try {
                                    sp = getSpawns(game.map, (game.players || []).length);
                                } catch (e) {
                                    sp = null;
                                }
                            }
                            const at = (sp && sp[slot]) || (game.map && game.map.spawns && game.map.spawns[0]);
                            if (!at) continue;
                            try {
                                respawnPlayer(p, at);
                            } catch (e) {}
                        }
                    }
                }
                break;
            case 'joined':
                if (net.roomState && msg.member) {
                    const m = normMember(msg.member);
                    const list = net.roomState.members.filter((x) => x.slot !== m.slot);
                    list.push(m);
                    list.sort((a, b) => a.slot - b.slot);
                    net.roomState.members = list;
                    delete net.departed[m.slot];
                }
                break;
            case 'left':
                {
                    const s = msg.slot | 0;
                    if (net.playing && (msg.why === 'afk' || (net.afkGone && net.afkGone[s]))) {
                        try {
                            afkSeatLeft(game, s, memberName(s));
                        } catch (e) {}
                    }
                    if (net.playing) {
                        net.departed[s] = true;
                        markDeparted(s);
                        if (livingRemoteSlots().length === 0) net.abortPending = N_('OPPONENTS LEFT');
                    }
                    if (net.roomState) {
                        net.roomState.members = net.roomState.members.filter((m) => m.slot !== s);
                    }
                    break;
                }
            case 'lobby':
                if (net.roomState && typeof msg.slot === 'number') {
                    const m = net.roomState.members.find((x) => x.slot === (msg.slot | 0));
                    if (m) {
                        if (msg.colour !== undefined) m.colour = msg.colour | 0;
                        if (msg.ready !== undefined) m.ready = !!msg.ready;
                        if (msg.name !== undefined) m.name = String(msg.name);
                        if (msg.team !== undefined) m.team = msg.team | 0;
                    }
                }
                break;
            case 'rmeta':


                if (net.roomState && msg.meta && typeof msg.meta === 'object' && !Array.isArray(msg.meta)) {
                    net.roomState.meta = msg.meta;
                    net.roomState.metaBy = msg.by | 0;
                    net.roomState.metaSeq = (net.roomState.metaSeq | 0) + 1;
                }
                break;
            case 'sug':

                if (net.roomState && typeof msg.k === 'string') {
                    const list = net.roomState.sugs || (net.roomState.sugs = []);
                    const s = msg.slot | 0;
                    for (let i = list.length - 1; i >= 0; i--)
                        if (list[i].slot === s && list[i].k === msg.k) list.splice(i, 1);
                    list.push({
                        slot: s,
                        k: msg.k,
                        v: msg.v,
                        at: now()
                    });
                    if (list.length > 8) list.shift();
                }
                break;
            case 'kicked':





                if (msg.why === 'afk') {
                    if (net.playing) {
                        try {
                            afkKicked(game, msg.kind === 'idle' ? 'idle' : 'away');
                        } catch (e) {}
                        try {
                            localBot.closed();
                        } catch (e) {}
                        net.peerGone = true;
                        net.abortPending = N_('YOU WERE REMOVED FOR BEING AFK');
                    }
                    break;
                }

                if (net.roomState && !net.playing) {
                    track('so_kicked', {});

                    try {
                        partyRoomLeft(net);
                    } catch (e) {}
                    net.menu.lobbyFrom = null;
                    backToOnlineMenu(false);
                    net.message = N_('THE HOST REMOVED YOU FROM THE ROOM');
                }
                break;
            case 'elsewhere':




                track('tab_elsewhere', {
                    playing: net.playing ? 1 : 0
                });
                if (net.playing) {
                    try {
                        localBot.closed();
                    } catch (e) {}
                    net.peerGone = true;
                    net.abortPending = N_('YOU STARTED PLAYING IN ANOTHER TAB OR WINDOW');
                } else {
                    net.menu.pending = null;
                    net.inviteCode = null;
                    net.joinWait = null;
                    net.menu.lobbyFrom = null;
                    backToOnlineMenu(false);
                    net.message = N_('YOU STARTED PLAYING IN ANOTHER TAB OR WINDOW');
                }
                break;
            case 'rooms':
                net.roomList = Array.isArray(msg.rooms) ? msg.rooms : [];
                break;
            case 'aipick':

                settleAiPick(typeof msg.q === 'number' ? msg.q : -1, !msg.error && typeof msg.id === 'string' && msg.id ?
                    aiPickResult(msg) : null);
                break;
            case 'chat':

                try {
                    receiveChat(game, msg);
                } catch (e) {}
                break;
            case 'botsay':

                try {
                    receiveBotSay(game, msg);
                } catch (e) {}
                break;
            case 'start':

                net.startLb = msg.lb === 1 || msg.lb === 2 ? msg.lb : 0;
                net.startPk = edgePocketStart() ? 2 : 0;
                track('room_start', {
                    players: Array.isArray(msg.members) ? msg.members.length : 2,
                    mode: (msg.meta && msg.meta.mode) || 'ffa',
                    rounds: (msg.meta && msg.meta.rounds) || 0,
                    region: net.region ? net.region.id : '',


                    lb: msg.lb === 1 || msg.lb === 2 ? msg.lb : 0,


                    vs: msg.lb === 1 ? 'devicebot' : msg.lb === 2 || net.vsBot ? 'relaybot' : 'unknown',

                    pk: edgePocketStart() ? 2 : undefined,

                    cf: net.be ? 1 : undefined,
                    area: net.be ? net.pvpArea : undefined,
                });
                if (net.be) pvpStarted();
                net.seed = msg.seed >>> 0;

                net.wire = msg.w === WIRE ? WIRE : 1;
                net.matchMeta = msg.meta || (net.roomState && net.roomState.meta) || null;



                try {
                    setMatchLevel(msg.cv);
                } catch (e) {}




                {
                    let played = 0;
                    try {
                        played = loadStats().matches | 0;
                    } catch (e) {
                        played = 0;
                    }
                    net.intro = localIntro(clamp(msg.intro | 0, 0, 3), played);

                    net.eased = msg.ew === 1;

                    net.rx = msg.rx === -1 || msg.rx === -2 ? msg.rx : 0;
                }
                net.members = Array.isArray(msg.members) ? msg.members.map(matchMember) :
                    (net.roomState && net.roomState.members && net.roomState.members.length ?
                        net.roomState.members.map((m) => ({ ...m
                        })) : null);
                if (net.roomState) {
                    if (msg.meta) net.roomState.meta = msg.meta;
                    if (net.members) net.roomState.members = net.members.map((m) => ({ ...m
                    }));
                }




                game.dm = parseStartDm(msg.dm);



                if (game.dm) {
                    const on = dmRegistry.onNames();
                    if (on.length) game.dm.o = on;
                }

                startGame();
                break;
            case 'qad':
                if (msg.on === 1) {



                    if (!qadWait && msg.ok === 1 && !net.qadHeld) {
                        try {
                            wsSend({
                                t: 'qad',
                                on: 0
                            });
                        } catch (e) {}
                    } else settleQad(msg.ok === 1);
                } else if (msg.why) qadDrop(String(msg.why));
                break;
            case 'rematch':


                net.rematch.n = msg.n | 0;
                net.rematch.of = msg.of | 0;
                if (msg.declined !== undefined) {
                    net.rematch.declined = true;
                    net.rematch.sent = false;
                    track('rematch_declined', {
                        by: msg.declined === net.slot ? 'me' : 'them'
                    });
                }
                break;
            case 'afk':

                if (net.playing && typeof msg.slot === 'number') {
                    try {
                        afkRemote(game, msg.slot | 0, {
                            kind: msg.kind,
                            left: msg.left
                        });
                    } catch (e) {}
                }
                break;
            case 'takeover':

                if (net.playing && typeof msg.slot === 'number') {
                    net.botTakeovers.add(msg.slot);
                    try {
                        afkTakeover(game, msg.slot | 0, memberName(msg.slot | 0));
                    } catch (e) {}
                }
                break;
            case 'peer-left':
                {

                    if (msg.why === 'afk' && net.playing)(net.afkGone || (net.afkGone = {}))[net.slot === 0 ? 1 : 0] = 'afk';






                    const hostGone = msg.why === 'host' ||
                        !!(net.roomState && (net.members || net.roomState.members || []).length > 2);
                    const crowd = (net.members || (net.roomState && net.roomState.members) || []).length > 2;
                    const ended = !!(game.match && game.match.state === 'matchEnd');
                    if (net.playing && hostGone && crowd) {
                        net.peerGone = true;

                        if (!ended) net.abortPending = N_('THE HOST LEFT');
                    } else if (net.playing) {


                        net.peerGone = true;
                        net.forfeitPending = true;
                    } else if (partyOutgrew(net.roomState)) {



                        backToOnlineMenu(false, 'stop');
                        net.menu.screen = 'main';
                        net.menu.sel = 0;
                    } else {
                        net.message = hostGone || net.roomState ? N_('THE HOST LEFT') : N_('OPPONENT LEFT');
                        backToOnlineMenu(false);
                    }
                    break;
                }
            case 'relay':
                if (msg.d && msg.d.k) {

                    if (typeof msg.s === 'number') msg.d.s = msg.s | 0;
                    net.rpcQueue.push(msg.d);
                }
                break;
            case 'error':

                if (onServerError(msg) === 'held') break;
                if (net.userSearch && net.ws === net.pvpLobby && net.menu.screen === 'searching') {
                    if (msg.code === 'busy') retryUserSearch(false);
                    else backToOnlineMenu(false);
                    break;
                }

                if (net.be === 'meta' && !net.code && !net.roomState && !net.playing && !net.joinWait) metaRefused(msg);


                if (net.be === 'cf' && net._pvpVerb && net.ws === net.pvpLobby && !net.playing) {
                    pvpBackToHub();
                    if (net.menu.screen === 'searching') edgeModeBusy();
                }
                break;
        }
    }

    function matchMember(m) {
        const member = normMember(m);
        // Start and roster frames omit the lobby's "added" flag, even for room bots.
        const prior = net.roomState?.members.find(p => p.slot === member.slot);
        if ((prior?.added || prior?.isBot) && !(prior.pid && member.pid && prior.pid !== member.pid)) {
            member.isBot = true;
        }
        return member;
    }

    function normMember(m) {
        return {
            slot: m.slot | 0,
            name: String(m.name || t('PLAYER {n}', {
                n: (m.slot | 0) + 1
            })),
            av: cleanAvatar(m.av),
            colour: m.colour | 0,
            team: m.team | 0,
            ready: !!m.ready,
            host: (m.slot | 0) === 0 || !!m.host,
            pid: cleanPid(m.pid),
            added: !!m.added,
            isBot: m.isBot === true || m.isBot === 1 || m.bot === true || m.bot === 1,
            dg: (m.dg | 0) >= 1 && (m.dg | 0) <= 3 ? m.dg | 0 : 0,
        };
    }


    function partyRefusedNow(why) {
        track('party_refused', {
            why: why.slice(0, 16)
        });
        net.inviteCode = null;
        net.joinWait = null;
        backToOnlineMenu(false);

        if (why === 'ticket') {
            net.message = N_('SERVER BUSY');
            return;
        }
        const p = partyNow();
        net.message = why === 'lead' || !p ? PARTY_WHY.lead : p.mem.length >= 3 ? PARTY_WHY.big : PARTY_WHY.two;
        net.partyNudgeAt = now();
    }

    function onServerError(msg) {
        const code = msg.code;



        if (code === 'bad' && msg.msg === 'unknown message' && net._aiPicks.size) {
            settleAiPick(net._aiPicks.keys().next().value, null);
            return;
        }
        if (code === 'room' && msg.msg === RELAY_REFUSED) {






            if (!net.playing || net.peerGone) return;


            if (game.match && game.match.state === 'matchEnd') return;
            net.relayRefused = (net.relayRefused | 0) + 1;
            if (net.relayRefused === RELAY_REFUSED_MAX) {
                track('relay_orphan', {
                    region: net.region ? net.region.id : ''
                });
                net.peerGone = true;
                wsSend({
                    t: 'cancel'
                });
                net.abortPending = N_('CONNECTION LOST');
            }
            return;
        }


        if ((code === 'bad' || code === 'busy') && LOBBY_ERRS[msg.msg]) {
            net.lobbyErr = {
                why: LOBBY_ERRS[msg.msg],
                at: now()
            };
            return;
        }
        if (code === 'room' && msg.msg === 'kicked') {
            track('room_join_fail', {
                why: 'kicked'
            });
            net.inviteCode = null;
            net.joinWait = null;
            backToOnlineMenu(false);
            net.message = N_('THE HOST REMOVED YOU FROM THAT ROOM - TRY AGAIN LATER');
            return;
        }


        if (code === 'party') {

            if (msg.msg === 'ticket' && partyTicketRetry()) return 'held';

            const lv = net.ws && net.ws._ptyVerb;
            if (lv && lv.t === 'lobby' && net.roomState && !net.playing) {
                net.lobbyErr = {
                    why: LOBBY_ERRS['bad meta'],
                    at: now()
                };
                return;
            }
            partyRefusedNow(String(msg.msg || ''));
            return;
        }


        if (code === 'room' && msg.msg === 'self') {
            track('room_join_fail', {
                why: 'self'
            });
            net.inviteCode = null;
            net.joinWait = null;
            backToOnlineMenu(false);
            net.message = N_("YOU'RE ALREADY IN THAT ROOM IN ANOTHER TAB OR WINDOW");
            return;
        }
        if (code === 'room' && net.inviteCode && net.menu.screen === 'joining') {





            if (msg.msg === 'match started') {
                if (!net.joinWait) {
                    track('room_join_fail', {
                        why: 'wait'
                    });
                    net.joinWait = {
                        code: net.inviteCode,
                        t: 0,
                        left: JOIN_WAIT_SECS
                    };
                }
                net.message = N_("YOUR FRIEND'S MATCH IS ON - YOU'LL JOIN WHEN IT ENDS");
                return;
            }
            track('room_join_fail', {
                why: String(msg.msg || 'room').slice(0, 24),
                inv: 1
            });
            const why = msg.msg === 'room full' ? N_('ROOM NOT AVAILABLE - IT IS FULL') :
                N_('ROOM NOT AVAILABLE - IT HAS CLOSED');
            net.inviteCode = null;
            net.joinWait = null;
            backToOnlineMenu(false);
            net.message = why;
            return;
        }
        if (code === 'room') {
            track('room_join_fail', {
                why: String(msg.msg || 'room').slice(0, 24)
            });

            net.message = msg.msg === 'room full' ? N_('ROOM IS FULL') :
                msg.msg === 'match started' ? N_('MATCH ALREADY STARTED') :
                N_('ROOM NOT FOUND');
            if (net.menu.screen === 'joining') net.menu.screen = 'join';
        } else if (code === 'busy') {
            net.message = N_('SERVER BUSY');
        } else if (code === 'offline' || code === 'bot_unavailable') {
            const s = net.menu.screen;
            if (s === 'searching' || s === 'botmatch' || s === 'creating' || s === 'waiting' || s === 'joining' ||
                s === 'browse' || s === 'create' || s === 'lobby') {
                net.menu.pending = null;
                backToOnlineMenu(false);
            }
            net.message = code === 'bot_unavailable' ? N_('BOT COULD NOT LOAD - TRY A ROOM') :
                N_('OFFLINE - CANNOT REACH SERVER');
        } else if (code === 'version') {
            net.message = N_('CLIENT OUT OF DATE');
        } else if (typeof msg.msg === 'string' && /^name /.test(msg.msg)) {

        } else if (code !== 'size') {
            net.message = String(code || 'ERROR').toUpperCase();
        }
    }

    const LOBBY_ERRS = {
        'seats taken': N_('SOMEONE IS SITTING THERE'),
        'room full': N_('THE ROOM IS FULL'),
        'no bot free': N_('NO BOT IS FREE RIGHT NOW'),
        'host only': N_('ONLY THE HOST CAN CHANGE THAT'),
        'bad meta': N_("THAT SETTING DIDN'T WORK"),
        'no such seat': N_("THAT SEAT IS EMPTY"),

        'party room': N_('LOCKED FOR YOUR PARTY'),
    };

    function backToOnlineMenu(sendCancel, party) {
        net.userSearch = null;
        if (net.qadHeld) qadDrop('cancel');
        if (net.menu.screen === 'searching') {
            const est = net.searchEstimate();

            track('quick_cancel', {
                waitms: Math.round(now() - (net._searchAt || now())),
                firstms: Math.round(now() - (net._searchFirstAt || net._searchAt || now())),
                ...(net._searchRq ? {
                    rq: net._searchRq
                } : {}),
                est: est.s,
                estsrc: est.src,
                ltm: net.searchLtm || '',
                ...(party ? {
                    party
                } : {}),
            });
        }
        // pvpDrop sends its own cancellation to the lobby.
        if (sendCancel && net.ws !== net.pvpLobby) wsSend({
            t: 'cancel'
        });
        stopAltQueue();
        net._pvpCarry = null;
        pvpBackToHub();
        net.code = null;
        net.slot = -1;
        net.vsBot = false;
        net.fromQueue = false;
        net.roomState = null;
        net.menu.screen = 'online';
        net.menu.joinCode = '';
    }




    function lobbyAction(verb, screen, extra) {
        if (net.status !== 'connected') {
            net.connect();
            net.message = N_('CONNECTING…');
            return false;
        }
        wsSend(extra ? {
            t: verb,
            ...extra
        } : {
            t: verb
        });
        if (screen) net.menu.screen = screen;
        return true;
    }













    const identityFields = (o) => {
        const av = getAvatar();
        const colour = o && o.room ? getRoomColour() : getColour();
        const out = av ? {
            name: getName(),
            colour,
            av
        } : {
            name: getName(),
            colour
        };
        if (social.state === 'on' && social.pid) out.pid = social.pid;
        if (net.selfIds) {
            const me = selfTokens();
            if (me.length) {
                out.me = me;
                out.tab = PAGE_TAB;
            }
        }


        const dg = deviceGrade();
        if (dg) out.dg = dg;

        try {
            Object.assign(out, localBot.botTierFields());
        } catch (e) {}

        let id = '';
        try {
            id = edgeTickets().id;
        } catch (e) {
            id = '';
        }
        if (id) out.idt = id;
        return out;
    };
    const ROOM_ASK = {
        room: true
    };





    const partyFields = () => {
        let p = null;
        try {
            p = partySeat();
        } catch (e) {
            p = null;
        }
        if (!p) return {};
        let tk = '';
        try {
            tk = edgeTickets().pty;
        } catch (e) {
            tk = '';
        }
        return tk ? {
            pty: tk
        } : {};
    };


    function noteVerb(ws, obj) {
        if (ws && obj && typeof obj.pty === 'string') {
            ws._ptyVerb = obj;
            ws._ptyRetried = false;
        }
    }


    function withTickets(frame) {
        const out = { ...frame
        };
        delete out.pty;
        delete out.idt;
        Object.assign(out, partyFields());
        let id = '';
        try {
            id = edgeTickets().id;
        } catch (e) {
            id = '';
        }
        if (id) out.idt = id;
        return out;
    }






    function partyTicketRetry() {
        const ws = net.ws;
        const v = ws && ws._ptyVerb;
        if (!v || ws._ptyRetried) return false;
        ws._ptyRetried = true;
        track('party_tk_retry', {
            t: String(v.t || '').slice(0, 8)
        });
        refreshTickets().then((ok) => {
            const s = net.menu.screen;

            if (net.ws !== ws || ws.readyState !== 1) return;
            if (v.t !== 'lobby' && s !== 'searching' && s !== 'creating' && s !== 'joining') return;
            if (!ok) {
                if (v.t === 'lobby') net.lobbyErr = {
                    why: LOBBY_ERRS['bad meta'],
                    at: now()
                };
                else partyRefusedNow('ticket');
                return;
            }
            const again = withTickets(v);
            if (ws === net.pvpLobby && !again.rq) net._pvpQ = again;
            ws._ptyVerb = again;
            try {
                ws.send(JSON.stringify(again));
            } catch (e) {}
        });
        return true;
    }







    function partyStop(kind, code) {
        let why = '';
        try {
            why = partyBlock(kind, code);
        } catch (e) {
            why = '';
        }
        if (!why) return false;
        net.menu.pending = null;
        const s = net.menu.screen;
        if (s === 'searching' || s === 'creating' || s === 'joining') backToOnlineMenu(false);

        if (net.menu.screen !== 'online') net.message = why;
        net.partyNudgeAt = now();
        track('party_lock', {
            k: kind,
            lead: why === PARTY_WHY.lead ? 0 : 1
        });
        return true;
    }

    net.partyLock = function partyLock(kind, code) {
        try {
            return partyBlock(kind, code) || '';
        } catch (e) {
            return '';
        }
    };







    const rankFields = () => {
        const out = {};
        try {
            const p = getRankedProgress();
            out.elo = Math.round(p.elo);
            out.form = String(p.form || '');
        } catch (e) {}




        try {
            const n = loadStats().matches | 0;
            out.fm = introOver() ? Math.max(INTRO_MATCHES, n) : introFm(n);



            if (n >= 1) out.g2 = 1;
        } catch (e) {}




        if (easeWin()) out.ew = 1;
        try {
            if ((loadStats().matches | 0) < 3) out.np = 1;
        } catch (e) {}


        out.rx = 1;


        return out;
    };








    function easeWin() {
        try {
            const s = loadStats(),
                w = s.wins | 0,
                n = s.matches | 0;
            return w < EASE_WINS && n < EASE_CAP;
        } catch (e) {
            return false;
        }
    }



    const rttField = (r) => {
        let ms = 0;
        if (r && net.region && r.id === net.region.id) ms = net.rtt || 0;
        if (!ms && r) ms = net.regionPings[r.id] || 0;
        return ms > 0 ? {
            rtt: Math.round(ms)
        } : {};
    };


    function introSearch() {
        if (introOver()) return false;
        try {
            return (loadStats().matches | 0) < INTRO_MATCHES;
        } catch (e) {
            return false;
        }
    }









    function introOver() {
        try {
            return tutFought();
        } catch (e) {
            return false;
        }
    }







    net.sandbox = function sandbox() {
        if (partyStop('sandbox')) return;
        net.message = null;
        wsSend({
            t: 'sandbox',
            ...partyFields()
        });
    };


    net.sandboxBot = function sandboxBot(tier) {
        wsSend({
            t: 'sbbot',
            tier: String(tier || 'medium')
        });
    };


    net.sandboxClearBots = function sandboxClearBots() {
        wsSend({
            t: 'sbkick'
        });
    };


    net.sandboxRespawn = function sandboxRespawn(sp) {
        if (!net.playing || !sp) return;
        net.send({
            k: 'respawn',
            x: Math.round(sp.x),
            y: Math.round(sp.y)
        });
    };






    net.sandboxCards = function sandboxCards(build) {
        if (!net.playing) return;
        net.send({
            k: 'cards',
            b: build
        });
    };






    net.refreshQuickFilter = function refreshQuickFilter() {
        if (net.menu.screen !== 'searching' || net.matchVia !== 'quick' || net.menu.pending ||
            net.playing || net.code || net.pvpRoom || !!net.userSearch === GOD_STATE.onlyUsers) return;
        backToOnlineMenu(!net.be);
        net.quick({requeue: true});
    };

    net.quick = function quick(opts) {

        if (partyStop('quick')) return false;


        net.userSearch = GOD_STATE.onlyUsers ? {retryAt: 0, attempts: 0, noOpponent: false} : null;
        const carry = net._pvpCarry;
        net._pvpCarry = null;
        if (carry && !net.userSearch) {
            const sent = lobbyAction('quick', 'searching', { ...identityFields(),
                ...rankFields(),
                ...rttField(net.region),
                ...partyFields(),
                ...carry
            });
            if (sent) rehold();
            return sent;
        }
        pvpBackToHub();


        net.searchSeq++;
        net.searchLtm = '';
        net.searchDuo = '';
        net.matchVia = 'quick';
        net.queueEta = 0;
        net.queueMed = 0;
        net.queueOnline = 0;
        net._altT = 0;
        net._searchAt = now();
        if (opts && opts.requeue && net._searchFirstAt) net._searchRq = (net._searchRq | 0) + 1;
        else {
            net._searchFirstAt = net._searchAt;
            net._searchRq = 0;
        }
        net._qadHeldMs = 0;
        stopAltQueue();
        const cf = pvpEligible();
        track('quick_start', {
            region: net.region ? net.region.id : '',
            ...(cf ? {
                cf: 1
            } : {})
        });

        net.searchRoll = {
            found: Math.random(),
            join: Math.random(),
            done: Math.random()
        };
        if (cf && enterPvp()) return true;
        if (net.userSearch) {
            retryUserSearch(false);
            return true;
        }
        return lobbyAction('quick', 'searching', { ...identityFields(),
            ...rankFields(),
            ...rttField(net.region),
            ...partyFields()
        });
    };





    net.ltmQueue = function ltmQueue() {
        if (partyStop('ltm')) return null;


        if (ltmLocked()) {
            net.ltmNudgeAt = now();
            track('ltm_locked', {
                mins: ltmMinsLeft()
            });
            return null;
        }
        markLtmTried();
        const live = ltmNow(net);
        net.searchSeq++;
        net.searchLtm = live.mode.id;
        net.searchDuo = '';
        net.matchVia = 'ltm';
        net.queueEta = 0;
        net.queueMed = 0;
        net.queueOnline = 0;
        net._searchAt = now();
        net._searchFirstAt = net._searchAt;
        net._searchRq = 0;
        net._qadHeldMs = 0;
        stopAltQueue();
        track('ltm_start', {
            mode: live.mode.id,
            forced: live.forced ? 1 : 0
        });
        net.searchRoll = {
            found: Math.random(),
            join: Math.random(),
            done: Math.random()
        };
        return edgeModeSearch(live.forced ? {
            t: 'ltm',
            mode: live.mode.id,
            force: 1
        } : {
            t: 'ltm',
            mode: live.mode.id
        });
    };

    function beginSearch(via) {
        net.searchSeq++;
        net.searchLtm = 'twos';
        net.searchDuo = via;
        net.matchVia = via;
        net.queueEta = 0;
        net.queueMed = 0;
        net.queueOnline = 0;
        net._altT = 0;
        net._searchAt = now();
        net._searchFirstAt = net._searchAt;
        net._searchRq = 0;
        net._qadHeldMs = 0;
        stopAltQueue();
        net.searchRoll = {
            found: Math.random(),
            join: Math.random(),
            done: Math.random()
        };
        net.menu.screen = 'searching';
    }





    net.duoQueue = function duoQueue() {
        if (partyStop('duo')) return false;

        if (partyPlay() === '2v2') return net.partyDuo();
        beginSearch('duo');
        track('so_duo', {
            party: 0
        });
        return edgeModeSearch({
            t: 'ltm',
            mode: 'twos',
            perm: 1
        });
    };

    net.partyDuo = function partyDuo() {
        if (partyStop('pq')) return false;
        beginSearch('pq');
        track('so_duo', {
            party: 1
        });
        return edgeModeSearch({
            t: 'pq',
            n: 2
        });
    };














    net.partySearch = function partySearch(how) {
        if (net.playing || game.tutorial || game.state !== 'menu' || net.menu.screen !== 'searching') return false;
        const meta = net.roomState && net.roomState.meta;
        const pq = !!(net.code && meta && meta.pq);
        if (net.code && !pq) return false;
        if (how === 'duo' && (pq || !net.duoCap)) return false;
        net.menu.pending = null;
        if (net.status === 'connected') wsSend({
            t: 'cancel'
        });
        backToOnlineMenu(false, how);
        if (how === 'duo') {
            if (net.status === 'connected') net.partyDuo();
            else {
                net.menu.pending = 'pq';
                net.menu.screen = 'searching';
                net.connect();
            }
            return true;
        }
        net.menu.screen = 'main';
        net.menu.sel = 0;
        return true;
    };

    function tellParty(code, kind) {
        if (!code || code === net._partyTold || !partyPlay()) return;
        net._partyTold = code;
        try {
            partyGo(code, kind);
        } catch (e) {}
    }







    net.playAgainAction = function playAgainAction(ltm) {
        const pp = partyPlay();
        if (pp) return pp === '2v2' ? 'pq' : 'create';
        const meta = net.matchMeta;
        if (meta && meta.ltm === 'twos') return 'duo';
        return ltm ? 'ltm' : 'quick';
    };

    net.join = function join(code) {
        const c = String(code || '').toUpperCase();
        if (c.length !== 4) return false;
        if (partyStop('join', c)) return false;
        if (!isEdgeCode(c)) return noRoomCode(c);
        if (roomAd('join', () => net.join(c))) return true;
        const ok = edgeRoom(`/m/${c}`, {
            t: 'join',
            code: c,
            ...identityFields(ROOM_ASK),
            ...partyFields()
        });
        if (ok) net.menu.screen = 'joining';
        return ok;
    };




    net.bot = function bot() {
        return lobbyAction('bot', 'botmatch');
    };









    function altSend(obj) {
        const ws = net.altWs;
        if (!ws || ws.readyState !== 1) return;
        try {
            ws.send(JSON.stringify(obj));
        } catch (e) {}
    }

    function stopAltQueue(widen) {
        const ws = net.altWs;
        net.altWs = null;
        net.altRegion = null;
        net.altOnline = 0;
        if (!widen) {
            net._altT = 0;
            net._altRing = 0;
        }
        if (ws) {
            try {
                if (ws.readyState === 1) ws.send(JSON.stringify({
                    t: 'cancel'
                }));
            } catch (e) {}
            retireSocket(ws);
        }
    }
    net.stopAltQueue = stopAltQueue;


    function startAltQueue(ring) {
        if (net.altWs || net.stood) return;



        if (introSearch() || easeWin()) return;
        const WS = (typeof globalThis !== 'undefined' && globalThis.WebSocket) || null;
        if (!WS) return;

        const ringNo = ring === 2 ? 2 : 1;
        const tg = altTargetFor(ringNo);
        if (tg) startCfAlt(tg, ringNo, WS);
    }





    net.createRoom = function createRoom(meta) {
        if (partyStop('create')) return false;

        try {
            meta = partyFitMeta(meta);
        } catch (e) {}
        track('room_create', {
            max: meta && meta.maxPlayers,
            mode: meta && meta.mode,
            rounds: meta && meta.rounds,
            pub: !!(meta && meta.public),
        });
        return edgeRoom(`/m/new?a=${edgeArea()}`, {
            t: 'create',
            meta,
            ...identityFields(ROOM_ASK),
            ...partyFields()
        });
    };


    net.joinRoom = function joinRoom(code) {
        const c = String(code || '').toUpperCase();
        if (c.length !== 4) return false;

        if (partyStop('join', c)) return false;
        if (!isEdgeCode(c)) return noRoomCode(c);


        const boot = net.inviteBoot === c;
        net.inviteBoot = null;
        if (!boot && roomAd('join', () => net.joinRoom(c))) return true;
        track('room_join', {
            to: areaOfCode(c),
            edge: 1
        });
        return edgeRoom(`/m/${c}`, {
            t: 'join',
            code: c,
            ...identityFields(ROOM_ASK),
            ...partyFields()
        });
    };




    net.startRoom = function startRoom() {
        wsSend({
            t: 'startroom'
        });
    };







    net.askRematch = function askRematch(opts) {
        if (!net.code && !net.playing) return false;
        net.rematch.sent = true;
        net.rematch.declined = false;


        const margin = opts && Number.isFinite(opts.margin) ? Math.round(opts.margin) : 0;
        track('rematch_ask', {
            region: net.region ? net.region.id : '',
            margin
        });
        return wsSend({
            t: 'rematch',
            margin
        });
    };

    net.declineRematch = function declineRematch() {
        if (!net.rematch.sent && net.rematch.declined) return false;
        net.rematch.sent = false;
        net.rematch.declined = true;
        return wsSend({
            t: 'rematch',
            cancel: true
        });
    };





    net.backToMenu = function backToMenu() {
        const from = net.menu.cameFrom;
        net.menu.cameFrom = null;
        backToOnlineMenu(false);
        net.menu.sel = 0;
        if (from === 'main') {
            net.menu.screen = 'play';
            net.menu.sel = 1;
        }
    };


    net.lobbySend = function lobbySendVerb(fields) {
        wsSend({
            t: 'lobby',
            ...fields
        });
    };




    net.lobbyMeta = function lobbyMeta(meta) {
        return net.rmetaCap ? wsSend({
            t: 'lobby',
            meta,
            ...partyFields()
        }) : false;
    };
    net.lobbyBot = function lobbyBot(team) {
        if (!net.rmetaCap) return false;
        return wsSend(team === 0 || team === 1 ? {
            t: 'lobby',
            bot: 1,
            team
        } : {
            t: 'lobby',
            bot: 1
        });
    };
    net.lobbyKick = function lobbyKick(slot) {
        return net.rmetaCap ? wsSend({
            t: 'lobby',
            kick: slot | 0
        }) : false;
    };
    net.lobbySuggest = function lobbySuggest(k, v) {
        return net.rmetaCap ? wsSend({
            t: 'lobby',
            sug: {
                k,
                v
            }
        }) : false;
    };







    net.openCreate = function openCreate() {
        if (partyStop('create')) return;
        if (roomAd('create', createNow)) return;
        createNow();
    };

    function createNow() {
        if (net.status !== 'connected') {
            net.requestOnline('create');
            return;
        }

        net.message = null;
        if (net.createRoom(defaultRoomMeta()) !== false) net.menu.screen = 'creating';
    }







    function roomAd(kind, go) {
        try {
            return !!(game && typeof game.adRoom === 'function' && game.adRoom(go, kind));
        } catch (e) {
            return false;
        }
    }

    net.listRooms = function listRooms() {
        track('browse_open');
        edgeBrowse();
    };
























    net.aiPick = function aiPick(payload, cb) {
        const done = typeof cb === 'function' ? cb : () => {};
        const p = payload || {};
        const hand = cardIds(p.hand).slice(0, 10);
        const live = net.status === 'connected' && net.ws && net.ws.readyState === 1;
        const lane = aiLane(!!p.bot);
        if (!live || hand.length < 2 || lane.wait.length >= AIPICK_QUEUE_MAX) {
            setTimeout(() => {
                try {
                    done(null);
                } catch (e) {}
            }, 0);
            return 0;
        }
        const q = ++net._aiPickQ;
        const pts = Array.isArray(p.pts) ? p.pts : [];
        const frame = {
            t: 'aipick',
            q,
            hand,
            mine: cardIds(p.mine).slice(-40),
            foe: cardIds(p.foe).slice(-40),
            map: String(p.map || '').slice(0, 40),
            pts: [pts[0] | 0, pts[1] | 0],
        };



        if (p.bot) frame.bot = 1;

        if (p.bot && Number.isInteger(p.as)) frame.as = p.as;
        lane.wait.push({
            q,
            frame,
            cb: done,
            at: Date.now()
        });
        pumpAiLane(lane);
        return q;
    };


    net.chatSend = function chatSend(q, x) {
        if (!net.chatCap) return false;
        wsSend({
            t: 'chat',
            q,
            x: String(x).slice(0, 200)
        });
        return true;
    };


    net.botSay = function botSay(frame) {
        if (!net.chatCap || !frame) return false;
        wsSend({
            t: 'botsay',
            ...frame
        });
        return true;
    };


    function cardIds(list) {
        if (!Array.isArray(list)) return [];
        const out = [];
        for (const c of list) {
            const id = c && typeof c === 'object' ? c.id : c;
            if (typeof id === 'string' && id && id.length <= 64) out.push(id);
        }
        return out;
    }


    function aiPickResult(msg) {
        const r = {
            id: msg.id,
            via: msg.via === 'jev' ? 'jev' : 'fallback'
        };
        if (typeof msg.p === 'number' && Number.isFinite(msg.p)) r.p = msg.p;
        return r;
    }


    function settleAiPick(q, result) {
        const w = net._aiPicks.get(q);
        if (!w) return;
        net._aiPicks.delete(q);
        if (w.timer) clearTimeout(w.timer);
        try {
            w.cb(result);
        } catch (e) {}

        if (w.lane && w.lane.busy === q) {
            w.lane.busy = 0;
            pumpAiLane(w.lane);
        }
    }


    function flushAiPicks() {
        for (const lane of Object.values(net._aiLanes)) {
            if (!lane) continue;
            if (lane.timer) {
                clearTimeout(lane.timer);
                lane.timer = null;
            }
            for (const it of lane.wait.splice(0)) {
                try {
                    it.cb(null);
                } catch (e) {}
            }
        }
        for (const q of [...net._aiPicks.keys()]) settleAiPick(q, null);

        for (const lane of Object.values(net._aiLanes))
            if (lane) {
                lane.busy = 0;
                lane.last = -Infinity;
            }
    }


    function aiLane(bot) {
        const k = bot ? 'bot' : 'player';
        if (!net._aiLanes[k]) net._aiLanes[k] = {
            busy: 0,
            last: -Infinity,
            wait: [],
            timer: null
        };
        return net._aiLanes[k];
    }






    function pumpAiLane(lane) {
        if (lane.timer) {
            clearTimeout(lane.timer);
            lane.timer = null;
        }
        while (lane.wait.length) {
            const t = Date.now();
            const head = lane.wait[0];
            const left = head.at + AIPICK_WAIT_MAX - t;
            if (left < 0) {
                lane.wait.shift();
                try {
                    head.cb(null);
                } catch (e) {}
                continue;
            }
            const gapLeft = lane.last + net._aiPickGap - t;
            if (lane.busy || gapLeft > 0) {


                const wake = lane.busy ? left + 1 : Math.min(gapLeft, left + 1);
                lane.timer = setTimeout(() => pumpAiLane(lane), Math.max(0, wake));
                return;
            }
            lane.wait.shift();
            const live = net.status === 'connected' && net.ws && net.ws.readyState === 1;
            if (!live) {
                try {
                    head.cb(null);
                } catch (e) {}
                continue;
            }
            lane.busy = head.q;
            lane.last = t;
            const w = {
                cb: head.cb,
                timer: null,
                lane
            };
            net._aiPicks.set(head.q, w);
            w.timer = setTimeout(() => settleAiPick(head.q, null), AIPICK_TIMEOUT);
            wsSend(head.frame);
        }
    }



    function localPlayer() {
        return net.slot >= 0 ? (game.players || [])[net.slot] : null;
    }
    net.localIndex = function localIndex() {
        return net.slot;
    };


    function senderSlot(d) {
        if (d && typeof d.s === 'number') return d.s | 0;
        return net.slot === 0 ? 1 : 0;
    }


    function memberName(slot) {
        const m = (net.members || (net.roomState && net.roomState.members) || []).find((x) => (x.slot | 0) === slot);
        const v = game.versus && game.versus.profiles && game.versus.profiles[slot];
        return (m && m.name) || (v && v.n) || '';
    }

    function memberSlots() {
        if (net.members && net.members.length) return net.members.map((m) => m.slot);
        return [0, 1];
    }

    function remoteSlots() {
        return memberSlots().filter((s) => s !== net.slot);
    }

    function livingRemoteSlots() {
        return remoteSlots().filter((s) => !net.departed[s]);
    }

    function remoteOf(slot) {
        let r = net.remotes[slot];
        if (!r) r = net.remotes[slot] = newRemote();
        return r;
    }



    function matchEpoch() {
        return (net.seed >>> 0) & 0xffff;
    }

    function markDeparted(slot) {
        const p = (game.players || [])[slot];
        if (p && !p.dead) {
            p.dead = true;
            p.hp = 0;
        }
    }



    function startGame() {
        net.userSearch = null;


        if (game.tutorial && game.leaveTutorial) {
            try {
                game.leaveTutorial('matched');
            } catch (e) {}
        }
        stopAltQueue();
        net.botTakeovers = new Set();
        net.playing = true;
        net.relayRefused = 0;
        net.abortPending = null;
        net.rematch = {
            n: 0,
            of: 0,
            sent: false,
            declined: false
        };
        net.forfeitPending = false;
        net.peerGone = false;
        afkResetMatch(net, game);
        net.rpcQueue.length = 0;
        net.sendAccum = 0;
        net.riders = [];
        net.sentLive = null;
        net.sinceSnap = 0;





        net.syncSent = 0;
        net.syncAcked = 0;
        net._syncFrom = {};
        net.departed = {};



        net.remotes = {};
        net.sentHand = null;
        net.snapBuf.length = 0;
        net.lastSnap = null;
        const rs = remoteSlots();
        for (const s of rs) net.remotes[s] = newRemote(s === rs[0] ? net.snapBuf : []);

        game.online = true;
        game.autoAim = false;
        game.mods = (net.matchMeta && net.matchMeta.mods) ? { ...net.matchMeta.mods
        } : {};
        game.rng = mulberry32(net.seed);
        game.seed = net.seed >>> 0;
        net.syncPlayers();
        for (const s of rs) resetRemoteInput(s);




        sendCaps(false);





        game.gearBySlot = {};
        try {
            game.gearBySlot[net.slot] = equippedGear();
        } catch (e) {}
        try {
            game.gearBySlot[net.slot] = Object.assign({}, game.gearBySlot[net.slot] || sanitizeGear(null), {
                w: equippedTiers()
            });
        } catch (e) {}
        sendGear();
        net._gearResend = GEAR_RESEND;
        beginOnlineMatch(game);

        try {
            startVersus(game);
        } catch (e) {}

        try {
            queueOnlineSpin(game);
        } catch (e) {
            game.spin = null;
        }
    }







    net.syncPlayers = function syncPlayers() {
        if (!net.playing) return;
        const members = net.members;
        const n = members && members.length ?
            Math.max(2, members.reduce((a, m) => Math.max(a, m.slot + 1), 0)) :
            2;

        const players = game.players || (game.players = []);
        if (players.length > n) players.length = n;
        let spawns = null;
        while (players.length < n) {
            const idx = players.length;
            const p = createPlayer(idx);
            if (!spawns) {
                try {
                    spawns = getSpawns(game.map, n);
                } catch (e) {
                    spawns = null;
                }
            }
            ensureStatBlock(game, p);
            const sp = (spawns && spawns[idx]) || {
                x: 480 + idx * 320,
                y: 780
            };
            try {
                respawnPlayer(p, sp);
            } catch (e) {}
            players.push(p);
        }

        const inputs = game.input && game.input.players;
        if (inputs)
            while (inputs.length < n) inputs.push(newInputState(inputs.length));





        try {
            ensureStatBlocks(game);
        } catch (e) {}

        for (let i = 0; i < players.length; i++) {
            const p = players[i];
            if (!p) continue;
            p.gameMods = game.mods || null;
            const m = members && members.find((x) => x.slot === i);
            if (m) {
                p.name = m.name;
                p.av = m.av || '';
                p.colour = colourCss(m.colour);
                p.team = m.team | 0;
            }





            p.vacant = !!(members && members.length && !m);
            if (p.vacant) net.departed[i] = true;
            if (net.departed[i]) {
                p.dead = true;
                p.hp = 0;
            }
        }
    };


    function enterLobby() {
        track('lobby_enter', {
            code: undefined,
            members: net.roomState ? net.roomState.members.length : 0
        });
        const from = net.menu.screen;
        if (from !== 'lobby') net.menu.lobbyFrom = from;
        net.menu.screen = 'lobby';

    }





















    let cgRoom = '';
    let cgJoin = false;
    let cgParams = '';

    function cgRoomNow() {
        if (net.code && !net.pocket && !net.vsBot && !edgeAtHome()) {
            const rs = net.roomState;
            const meta = rs && rs.meta;
            const ms = rs && Array.isArray(rs.members) ? rs.members : null;
            const mine = rs && typeof rs.mySlot === 'number' ? rs.mySlot : net.slot;
            const me = ms && ms.find((m) => m.slot === mine);
            const host = me ? !!me.host : mine === 0;
            const join = !!(meta && ms && host && !meta.sandbox && !net.playing && net.menu.screen === 'lobby' &&
                ms.length < (meta.maxPlayers | 0));
            return {
                id: String(net.code).toUpperCase(),
                join
            };
        }
        return cgPartyRoom();
    }

    function syncCgRoom() {
        let now = null;
        try {
            now = cgRoomNow();
        } catch (e) {
            now = null;
        }
        const id = now ? now.id : '';
        const join = !!(now && now.join);
        const params = now && now.params ? JSON.stringify(now.params) : '';
        if (id === cgRoom && join === cgJoin && params === cgParams) return;
        if (id) sdkUpdateRoom(id, join, now.params || null);
        else sdkLeftRoom();
        cgRoom = id;
        cgJoin = join;
        cgParams = params;
    }






    function tickJoinWait(rdt) {
        const w = net.joinWait;
        if (!w) return;
        if (net.menu.screen !== 'joining' || net.code) {
            net.joinWait = null;
            return;
        }
        w.left -= rdt;
        if (w.left <= 0) {
            net.joinWait = null;
            net.inviteCode = null;
            backToOnlineMenu(false);
            net.message = N_('ROOM NOT AVAILABLE - THE MATCH IS STILL ON');
            return;
        }
        w.t += rdt;
        if (w.t < JOIN_KNOCK_SECS || net.status !== 'connected') return;
        w.t = 0;

        if (net.edge && !(net.ws && net.ws._cf === 'meta')) {
            edgeRoom(`/m/${w.code}`, {
                t: 'join',
                code: w.code,
                ...identityFields(ROOM_ASK)
            });
            return;
        }
        wsSend({
            t: 'join',
            code: w.code,
            ...identityFields(ROOM_ASK)
        });
    }


    net.cgRoomState = () => ({
        roomId: cgRoom || null,
        isJoinable: cgJoin
    });




    net.cgRoomRetell = () => {
        if (!cgRoom) return;
        cgParams = '\u0000';
        try {
            syncCgRoom();
        } catch (e) {}
    };







    net.canBackToRoom = function canBackToRoom() {
        const rs = net.roomState;
        const meta = (rs && rs.meta) || net.matchMeta;
        if (!net.relobbyCap || !net.code || net.vsBot || net.pocket || net.peerGone) return false;




        if (net.fromQueue) return false;
        if (!rs || !meta || meta.sandbox || meta.pq) return false;
        return true;
    };







    net.backToRoom = function backToRoom() {
        if (!net.canBackToRoom()) return false;
        matchQuit(game, 'menu');
        net.playing = false;
        clearRemoteInputs();
        game.online = false;
        game.autoAim = true;
        game.mods = null;
        net.matchMeta = null;
        net.intro = 0;
        net.eased = false;
        net.rx = 0;
        net.departed = {};
        afkResetMatch(net, game);
        net.rematch = {
            n: 0,
            of: 0,
            sent: false,
            declined: false
        };
        net.remotes = {};
        net.snapBuf.length = 0;
        net.lastSnap = null;
        net.rpcQueue.length = 0;
        if (game.versus) game.versus.active = false;
        game.spin = null;
        net.relayRefused = 0;
        net.menu.screen = 'joining';
        wsSend({
            t: 'relobby'
        });
        return true;
    };






    net.leaveLobby = function leaveLobby() {
        const from = net.menu.lobbyFrom;
        net.menu.lobbyFrom = null;
        net.leaveRoom();
        if (from === 'browse' || from === 'create') {
            net.menu.screen = from;
            if (from === 'browse') net.listRooms();
        }
    };


    net.leaveRoom = function leaveRoom(message) {
        net.userSearch = null;

        if (net.playing) track('abandon', {
            region: net.region ? net.region.id : '',
            map: (game.map && game.map.name) || undefined
        });
        matchQuit(game, 'menu');
        if (net.playing || net.code) {

            wsSend(net.roomState ? {
                t: 'leave'
            } : {
                t: 'cancel'
            });
        }
        net.playing = false;
        clearRemoteInputs();
        game.online = false;
        game.autoAim = true;
        game.mods = null;
        net.code = null;
        net.slot = -1;
        net.vsBot = false;
        net.fromQueue = false;
        net.roomState = null;
        net.matchMeta = null;
        net.intro = 0;
        net.eased = false;
        net.rx = 0;
        net.members = null;
        net.departed = {};
        afkResetMatch(net, game);
        net.rematch = {
            n: 0,
            of: 0,
            sent: false,
            declined: false
        };
        net.remotes = {};
        net.snapBuf.length = 0;
        net.lastSnap = null;
        net.rpcQueue.length = 0;
        if (game.versus) game.versus.active = false;
        game.spin = null;
        net.menu.screen = 'online';
        net.menu.joinCode = '';
        if (message) net.message = message;
        pvpBackToHub();
    };








    net.standDown = function standDown() {
        net.userSearch = null;
        if (net.stood) return;
        net.stood = true;
        net.autoConnect = false;
        net.menu.pending = null;
        net.inviteCode = null;
        net.joinWait = null;
        stopAltQueue();
        pvpDrop();
        retireSocket(net.hub);
        net.hub = null;
        try {
            localBot.closed();
        } catch (e) {}
        const ws = net.ws;
        net.ws = null;
        retireSocket(ws);
        net.status = 'idle';
        net.id = null;
        net.playing = false;
        game.online = false;
    };








    net.send = function send(d) {
        if (net.peerGone) return;
        if (net.wire === WIRE && net.playing && d && RIDE_KINDS.has(d.k)) {
            net.riders.push(d);
            return;
        }
        if (net.riders.length) flushOut();
        wsSend({
            t: 'relay',
            d
        });
    };












    function flushOut() {
        if (net.wire !== WIRE) return;
        const q = net.riders;
        const me = net.playing && !net.peerGone ? localPlayer() : null;
        if (!me) {

            if (q.length) {
                net.riders = [];
                if (!net.peerGone)
                    for (const d of q) wsSend({
                        t: 'relay',
                        d
                    });
            }
            return;
        }
        const live = game.state === 'fighting' && !me.dead;
        const every = live ? SNAP_INT : IDLE_SNAP_INT;
        const due = net.sendAccum >= every;
        if (!due && !q.length && live === net.sentLive) return;
        if (due) {
            net.sendAccum -= every;
            if (net.sendAccum > every) net.sendAccum = 0;
        } else {
            net.sendAccum = 0;
        }
        const dt = !due && live && net.sentLive === true ?
            Math.max(1, Math.min(255, Math.round(net.sinceSnap * 1000))) : 0;
        net.sentLive = live;
        net.sinceSnap = 0;
        net.riders = [];
        const d = snapOf(me, game);
        if (!live) d.il = 1;
        sendSnap(d, q, dt);
    }
    net.flushOut = flushOut;


    function sendSnap(d, riders, dt) {
        if (dt) d.dt = dt;

        let n = 0,
            len = 2;
        while (n < riders.length) {
            len += JSON.stringify(riders[n]).length + 1;
            if (len > RIDERS_MAX && n > 0) break;
            n++;
        }


        const local = localBot.out({
            t: 'relay',
            d
        });
        for (let i = 0; i < n; i++) localBot.out({
            t: 'relay',
            d: riders[i]
        });
        if (!local) {
            const buf = encodeSnap(d, n ? riders.slice(0, n) : null, dt);
            const ws = net.ws;
            if (ws && ws.readyState === 1) {
                try {
                    ws.send(buf);
                } catch (e) {}
            }
        }
        for (let i = n; i < riders.length; i++) wsSend({
            t: 'relay',
            d: riders[i]
        });
    }


    function snapOf(me, g) {

        const myIn = g.input && g.input.players && g.input.players[net.slot];
        const pt = !!(myIn && myIn.aimPt && Number.isFinite(myIn.aimWX) && Number.isFinite(myIn.aimWY));
        const stick = !pt && !!(myIn && myIn.aimMag > 0.2);
        return {
            k: 'state',
            seq: ++net.seq,
            ep: matchEpoch(),
            x: r1(me.x),
            y: r1(me.y),
            vx: r1(me.vx),
            vy: r1(me.vy),
            mx: me.driveX ? r3(me.driveX) : undefined,
            aimX: r3(me.aimX),
            aimY: r3(me.aimY),
            awx: pt ? r1(myIn.aimWX) : undefined,
            awy: pt ? r1(myIn.aimWY) : undefined,
            ssx: stick ? r3(myIn.stickX) : undefined,
            ssy: stick ? r3(myIn.stickY) : undefined,
            facing: me.facing,
            crouching: !!me.crouching,
            sliding: !!me.sliding,
            slideDir: me.slideDir >= 0 ? 1 : -1,
            grounded: !!me.grounded,
            sinceGrounded: r3(me.sinceGrounded),
            hp: r1(me.hp),
            mh: r1(me.maxHp),
            hid: me.hidden ? 1 : undefined,
            hx: me.hook ? r1(me.hook.x) : undefined,
            hy: me.hook ? r1(me.hook.y) : undefined,
            hs: me.hook && me.hook.set ? 1 : undefined,
        };
    }

    net.on = function on(k, fn) {
        net.handlers[k] = fn;
    };




    net.sendAway = function sendAway(on) {
        if (!net.afkCap || !net.playing || net.peerGone) return false;
        wsSend({
            t: 'away',
            on: on ? 1 : 0
        });
        return true;
    };







    net.afkOut = function afkOut(kind) {
        if (!net.playing) return;
        matchQuit(game, 'afk');
        if (net.afkCap) {
            wsSend({
                t: 'afk-out',
                kind: kind === 'away' ? 'away' : 'idle'
            });
        } else {
            net.send({
                k: 'afk',
                kind: kind === 'away' ? 'away' : 'idle',
                out: 1
            });
            wsSend(net.roomState ? {
                t: 'leave'
            } : {
                t: 'cancel'
            });
        }
        try {
            localBot.closed();
        } catch (e) {}
        net.peerGone = true;
        net.abortPending = N_('YOU WERE REMOVED FOR BEING AFK');
    };

    net.on('afk', (d) => {
        if (!net.playing) return;
        try {
            afkRemote(game, senderSlot(d), d);
        } catch (e) {}
    });





    net.barrier = function barrier() {
        net.syncSent++;
        net._syncFrom[net.syncSent] = {};
        net.send({
            k: 'sync',
            n: net.syncSent
        });
        return net.syncSent;
    };
    net.isSynced = function isSynced() {
        if (net.syncAcked >= net.syncSent) return true;




        const s = net._syncFrom[net.syncSent];
        return livingRemoteSlots().every((slot) => (s && s[slot]) || awaySecs(game, slot) >= 0);
    };

    net.nextVolleySeed = function nextVolleySeed() {
        return (Math.random() * 0x100000000) >>> 0;
    };








    net.applyHitPayload = function applyHitPayload(d) {
        const players = game.players || [];
        const target = players[d.target];
        if (!target || target.dead || target.hidden) return;



        let aIdx;
        if (typeof d.a === 'number') aIdx = d.a | 0;
        else if (typeof d.s === 'number') aIdx = d.s | 0;
        else if (net.playing && net.slot >= 0 && d.target !== net.slot) aIdx = net.slot;
        else aIdx = 1 - d.target;
        const attacker = players[aIdx] || null;

        applyHit(game, target, hitFromPayload(d, attacker));



        if (net.playing && d.target !== net.slot) {
            const r = remoteOf(d.target);
            r.kbT = Math.max(r.kbT, localBot.crisp ? LOCAL_KB : (localBot.shimRtt || net.rtt) / 1000 + KB_EXTRA);
        }
    };


    net.shooterHit = function shooterHit(d) {
        net.send(d);
        net.applyHitPayload(d);
    };

    net.shooterParried = function shooterParried(x, y) {
        net.send({
            k: 'parried',
            x,
            y
        });
    };








    net.decidesHitsFrom = function decidesHitsFrom(aIdx) {
        return VICTIM_DECIDES && net.playing && aIdx !== net.slot && remoteSays(aIdx, 'vd');
    };



    net.victimHit = function victimHit(d, aIdx) {
        d.a = aIdx;
        net.send(d);
        net.applyHitPayload(d);
    };



    net.on('sync', (d) => {
        if (net.slot === 0) {

            if (typeof d.n !== 'number') return;
            const from = senderSlot(d);
            const set = net._syncFrom[d.n] || (net._syncFrom[d.n] = {});
            set[from] = true;

            let n = net.syncAcked;
            for (let k = net.syncAcked + 1; k <= net.syncSent; k++) {
                const s = net._syncFrom[k];
                const all = livingRemoteSlots().every((slot) => s && s[slot]);
                if (all) n = k;
                else break;
            }
            net.syncAcked = n;
        } else {


            if (typeof d.s === 'number' && d.s !== 0) return;
            net.send({
                k: 'sync',
                n: d.n
            });
        }
    });

    net.on('state', (d) => {
        const s = senderSlot(d);
        if (s === net.slot) return;
        const r = remoteOf(s);
        if (typeof d.seq !== 'number') return;







        if (typeof d.ep === 'number' && d.ep !== matchEpoch()) return;
        if (d.seq <= r.lastSeq && d.seq > r.lastSeq - SEQ_RESTART) return;
        r.lastSeq = d.seq;

        if (r.recvAt && !r.idleIn) teleSnap(r.recvAt, now());
        r.idleIn = d.il === 1;
        r.recvAt = now();
        r.buf.push(d);

        while (r.buf.length > 1 && bufT(r) > JITTER_MAX * SNAP_INT + 1e-9) r.buf.shift();
    });

    function sendGear() {
        const g = game.gearBySlot && game.gearBySlot[net.slot];
        if (g) net.send(gearMsg(g));
    }

    net.on('gear', (d) => {
        const s = senderSlot(d);
        if (s === net.slot || !net.playing) return;
        const gear = sanitizeGear(d);
        const w = wearOfMsg(d);
        if (w) gear.w = w;
        (game.gearBySlot || (game.gearBySlot = {}))[s] = gear;
        try {
            assignGear(game);
        } catch (e) {}
    });









    function sendCaps(re) {
        const f = [];
        if (BLOCK_FINAL) f.push('bf');
        if (VICTIM_DECIDES) f.push('vdr');
        if (SHARE_HAND) f.push('hd');
        if (!f.length) return;
        const d = {
            k: 'caps',
            f
        };
        const vd = remoteSlots().filter((s) => net.decidesHitsFrom(s));
        if (vd.length) d.vd = vd;
        if (re) d.re = 1;
        net.send(d);
    }

    net.on('caps', (d) => {
        const s = senderSlot(d);
        if (s === net.slot || !Array.isArray(d.f)) return;
        const was = net.decidesHitsFrom(s);
        remoteOf(s).caps = d.f.filter((f) => typeof f === 'string').slice(0, 16);
        if (net.playing && (!d.re || net.decidesHitsFrom(s) !== was)) sendCaps(true);
    });

    net.on('shoot', (d) => {
        const p = (game.players || [])[senderSlot(d)];
        if (!p || !p.stats || p.dead) return;
        const ox = p.x,
            oy = p.y,
            oax = p.aimX,
            oay = p.aimY;
        p.x = d.x;
        p.y = d.y;
        p.aimX = d.aimX;
        p.aimY = d.aimY;


        if (d.det) blowRemoteBullets(game, p);
        else {


            spawnVolley(game, p, d.seed >>> 0, d.kc | 0);
            p.kinCharge = 0;
            rocketFx(p, game);
        }
        p.x = ox;
        p.y = oy;
        p.aimX = oax;
        p.aimY = oay;
        const g = p.gun || (p.gun = {});


        if (typeof d.ammoAfter === 'number') g.ammo = d.ammoAfter;
        g.cooldown = p.stats.shotCooldown;
        g.sinceShot = 0;
        if (g.ammo <= 0 && !g.reloading) {
            g.reloading = true;
            g.reloadT = p.stats.reloadTime;
        }
        if (game.events) game.events.emit('shoot', {
            player: p,
            count: p.stats.pellets
        });
    });



    net.on('tur', (d) => {
        const p = (game.players || [])[senderSlot(d)];
        if (!p || !p.stats || !(p.stats.turret > 0) || p.dead || p.hidden) return;
        spawnTurretRound(game, p, +d.x, +d.y, +d.dx, +d.dy);
    });



    net.on('stab', (d) => {
        const p = (game.players || [])[senderSlot(d)];
        if (!p || !p.stats || p.dead) return;
        const g = p.gun || (p.gun = {});
        g.stabT = STAB_ANIM;
        if (game.events) game.events.emit('stab', {
            player: p,
            target: (game.players || [])[d.t | 0] || null
        });
    });

    net.on('block', (d) => {
        const p = (game.players || [])[senderSlot(d)];
        if (!p || p.dead) return;
        const b = p.block || (p.block = {});
        if (b.active === undefined) {


            b.active = false;
            b.cooldownT = 0;
            b.sinceBlock = 999;
            b.activeT = 0;
            b.raiseNext = false;
        }
        if (!b.active) {
            b.raiseNext = true;
            b.cooldownT = 0;
        }
    });

    net.on('jump', (d) => {
        const p = (game.players || [])[senderSlot(d)];
        if (!p || !game.events) return;
        game.events.emit('jump', {
            player: p,
            wall: !!d.wall
        });
    });

    net.on('respawn', (d) => {



        const p = (game.players || [])[senderSlot(d)];
        if (!p) return;
        try {
            respawnPlayer(p, {
                x: +d.x || 0,
                y: +d.y || 0
            });
        } catch (e) {}
        p.sandboxDeadT = 0;
    });

    net.on('cards', (d) => {


        const p = (game.players || [])[senderSlot(d)];
        if (!p || !Array.isArray(d.b)) return;
        try {
            setCards(p, d.b);
        } catch (e) {}
    });

    net.on('hit', (d) => {



        if (d.vs && d.target === net.slot && net.decidesHitsFrom(senderSlot(d))) return;
        net.applyHitPayload(d);
    });

    net.on('parried', (d) => {


        const me = localPlayer();
        if (me && game.events) game.events.emit('parry', {
            player: me,
            bullet: {
                x: d.x,
                y: d.y
            }
        });
    });

    net.on('kill', (d) => {
        const players = game.players || [];
        const t = players[d.target];
        if (!t || t.dead) return;


        if (t.hidden) return;
        if (t.stats && t.reviveLeft > 0) {
            forceHidden(game, t);
            return;
        }
        t.hp = 0;
        t.dead = true;



        const aIdx = typeof d.a === 'number' ? (d.a | 0) :
            typeof d.s === 'number' ? (d.s | 0) : 1 - d.target;
        if (game.events) {
            net._netKill = true;
            try {
                game.events.emit('kill', {
                    target: t,
                    attacker: players[aIdx] || null
                });
            } finally {
                net._netKill = false;
            }
        }
    });

    net.on('pick', (d) => {



        const from = typeof d.s === 'number' ? d.s | 0 : (net.slot === 0 ? 1 : 0);
        if (paRemote(game, from, d.cardId)) return;
        const pk = game.pick;
        if (!pk || pk.locked || pk.done || pk.pendingLock) return;
        if (net.playing && pk.player === net.slot) return;
        if (typeof d.s === 'number' && (d.s | 0) !== pk.player) return;
        let idx = pk.hand.findIndex((c) => c && c.id === d.cardId);
        let card = idx >= 0 ? pk.hand[idx] : null;
        let swap = null;
        if (!card) {






            card = CARDS.find((c) => c && c.id === d.cardId) || null;
            if (!card) return;
            if (pk.hand.length) {


                idx = (Math.random() * pk.hand.length) | 0;
                swap = card;
            } else {
                pk.hand = [card];
                pk.anim = null;
                idx = 0;
            }
        }
        const p = game.players && game.players[pk.player];
        if (!p || !card) return;





        const res = net._applyPicked(game, p, card, pk);

        if (game.match && game.match.ltm === 'pickenemy') {
            try {
                track('pe_got', {
                    card: card.id,
                    curse: card.curse ? 1 : 0
                });
            } catch (e) {}
        }
        if (pk.liveHover) {





            if (swap) idx = clamp(pk.cursor | 0, 0, Math.max(0, pk.hand.length - 1));
            showResolved(pk, idx, card, res, swap);
            pk.cursor = idx;
            pk.locked = true;
            pk.flourishT = 0;
        } else {


            deferLock(pk, idx, swap, card, res);
        }
    });


    net.on('hover', (d) => {
        const pk = game.pick;
        if (!pk || !net.playing || pk.player === net.slot) return;
        if (typeof d.s === 'number' && (d.s | 0) !== pk.player) return;
        remoteHover(pk, Number(d.i));
    });



    net.on('hand', (d) => {
        const s = senderSlot(d);
        if (s === net.slot || !net.playing || !Array.isArray(d.ids)) return;
        const ids = d.ids.slice(0, HAND_IDS_MAX).filter((id) => typeof id === 'string');
        net.sentHand = {
            s,
            seed: Number(d.seed) >>> 0,
            ids
        };
        takeHand(game, game.pick);
    });

    net.on('flow', (d) => {
        if (net.slot === 0) return;
        if (typeof d.s === 'number' && d.s !== 0) return;
        applyFlowSnapshot(game, d);
    });






    net.on('cannonfire', (d) => {
        handleCannonFire(game, d);
    });


    net.on('stim', (d) => {
        handleStimTake(game, d, d && d.s);
    });

    net.on('mapclock', (d) => {
        handleMapClock(game, d);
    });

    wireVersus(net, game);
    wireEmotes(net, game);



    function wireEvents() {
        if (net._wired || !game.events) return;
        net._wired = true;
        game.events.on('block', (e) => {
            if (net.playing && e && e.player && e.player.index === net.slot) net.send({
                k: 'block'
            });
        });
        game.events.on('jump', (e) => {
            if (net.playing && e && e.player && e.player.index === net.slot) {
                net.send({
                    k: 'jump',
                    wall: !!e.wall
                });
            }
        });
        game.events.on('kill', (e) => {
            if (!net.playing || !e || !e.target || net._netKill) return;
            const ti = e.target.index;
            if (ti === net.slot) {


                const a = e.attacker && e.attacker !== e.target ? e.attacker.index : undefined;
                net.send({
                    k: 'kill',
                    target: ti,
                    a
                });
            } else if (e.attacker && e.attacker.index === net.slot) {


                net.send({
                    k: 'kill',
                    target: ti
                });
            }
        });
    }



    function resetRemoteInput(slot) {
        const rIn = game.input && game.input.players && game.input.players[slot];
        if (!rIn) return;
        rIn.moveX = 0;
        rIn.moveY = 0;
        rIn.jumpPressed = false;
        rIn.jumpHeld = false;
        rIn.shootPressed = false;
        rIn.shootHeld = false;
        rIn.blockPressed = false;
        rIn.crouchHeld = false;
        rIn.confirmPressed = false;
        rIn.leftPressed = false;
        rIn.rightPressed = false;
        rIn.pausePressed = false;
    }



    function clearRemoteInputs() {
        for (const s of Object.keys(net.remotes || {})) resetRemoteInput(+s);
    }




    function remoteSays(slot, f) {
        const c = net.remotes && net.remotes[slot] && net.remotes[slot].caps;
        return !!c && c.indexOf(f) >= 0;
    }
    net.says = remoteSays;

    function allRemotesSay(f) {
        const rs = remoteSlots();
        return rs.length > 0 && rs.every((s) => remoteSays(s, f));
    }


    function blockFinal() {
        if (!BLOCK_FINAL || !net.playing) return false;
        return allRemotesSay('bf');
    }
















    function holdDeath(p, attacker, life) {
        if (!p || p.index === net.slot || !net.playing) return false;
        if (!life && (!attacker || attacker === p || !blockFinal())) return false;
        const r = net.remotes[p.index];
        if (!r || r.release) return false;
        if (!r.holdAt) {
            r.holdAt = now();
            r.holdBy = attacker;
        }
        return true;
    }
    game.holdDeath = holdDeath;

    function updateHold(slot, r) {
        if (!r.holdAt) return;
        const p = (game.players || [])[slot];


        if (!p || p.dead || p.hidden || !(p.hp < 0)) {
            r.holdAt = 0;
            r.holdBy = null;
            return;
        }
        const t = now();
        const limit = Math.min(HOLD_MAX_MS, Math.max(HOLD_MIN_MS, 2 * (net.rtt || 0) + 600));
        if (t - r.holdAt < limit) return;
        const by = r.holdBy;
        r.holdAt = 0;
        r.holdBy = null;
        if (t - r.recvAt < HOLD_QUIET_MS) return;

        r.release = true;
        try {
            checkDeath(game, p, by, 'bullet', 0, 0, 0, 0);
        } finally {
            r.release = false;
        }
    }

    function applySnap(slot, r, s) {
        r.last = s;
        if (slot === remoteSlots()[0]) net.lastSnap = s;
        const p = (game.players || [])[slot];
        if (!p) return;
        if (r.kbT <= 0) {
            const dx = s.x - p.x,
                dy = s.y - p.y;
            const b = localBot.crisp ? BLEND_LOCAL : BLEND;
            if (dx * dx + dy * dy > SNAP_DIST * SNAP_DIST) {
                p.x = s.x;
                p.y = s.y;
                teleResync();
            } else {
                p.x += dx * b;
                p.y += dy * b;
            }
            p.vx = s.vx;
            p.vy = s.vy;
            p.grounded = !!s.grounded;
            p.sinceGrounded = s.sinceGrounded;
            if (!p.dead && !p.hidden) p.hp = s.hp;
        } else if (!p.dead && !p.hidden) {
            p.hp = Math.min(p.hp, s.hp);
        }

        if (typeof s.mh === 'number' && s.mh > 0) {
            p.netMaxHp = true;
            if (p.maxHp !== s.mh) {
                p.maxHp = s.mh;
                updateBody(p);
            }
        }
        if (s.hid && !p.dead && !p.hidden) forceHidden(game, p);
        p.facing = s.facing >= 0 ? 1 : -1;
        p.sliding = !!s.sliding;
        p.slideDir = s.slideDir >= 0 ? 1 : -1;





        p.hook = typeof s.hx === 'number' && typeof s.hy === 'number' ?
            {
                x: s.hx,
                y: s.hy,
                vx: 0,
                vy: 0,
                set: !!s.hs
            } :
            null;
    }




    net.update = function update(g) {
        wireEvents();
        flushOut();
        syncCgRoom();
        const rdt = (g.time && g.time.realDt) || 0;
        tickJoinWait(rdt);

        if (net.playing && net._gearResend > 0) {
            net._gearResend -= rdt;
            if (net._gearResend <= 0) sendGear();
        }

        try {
            updateSrvDown(g, {
                status: net.status,
                others: feedbackBusy() || newsBusy() || soonBusy() || leaveBusy() || hubBusy() || fpsPromptBusy()
            });
        } catch (e) {}


        try {
            updateLeaving(g, {
                others: feedbackBusy() || newsBusy() || soonBusy() || srvDownBusy() || hubBusy() || fpsPromptBusy() || !firstPlayDone(g)
            });
        } catch (e) {}

        try {
            updateFpsPrompt(g, {
                others: feedbackBusy() || newsBusy() || soonBusy() || srvDownBusy() || srvDownDue() || leaveBusy() || leaveDue() || hubBusy()
            });
        } catch (e) {}

        try {
            tickAfk(g, rdt);
        } catch (e) {}


        if (net.status === 'error' && !net.playing &&
            (net.menu.screen !== 'main' || net.menu.pending || net.autoConnect)) {
            net._reconnectT -= rdt;
            if (net._reconnectT <= 0) {
                net._reconnectT = RECONNECT_T;
                net.connect();
            }
        }


        if (net.menu.pending && net.status === 'connected' && !net.playing) {
            const pend = net.menu.pending;
            net.menu.pending = null;
            runOnline(pend);
        }




        tickUserSearch();
        if (net.menu.screen === 'searching' && net.status === 'connected' && !net.playing && !net.searchLtm && !net.qadHeld && !net.userSearch?.retryAt) {
            net._altT += rdt;
            const etaMs = net.queueEta || 10000;
            const atS = Math.min(ALT_QUEUE_MAX,
                Math.max(ALT_QUEUE_MIN, etaMs - ALT_QUEUE_LEAD)) / 1000;
            if (!net.altWs && net._altT >= atS && !net._altRing) startAltQueue(1);

            if (net._altRing === 1 && net._altT >= atS + ALT_RING2_AFTER / 1000 && altRing2Has()) {
                stopAltQueue(true);
                startAltQueue(2);
            }
        } else if (net.altWs && (net.menu.screen !== 'searching' || net.playing || net.qadHeld)) {


            stopAltQueue();
        }



        if (net.edge) edgeTick(rdt);



        if (net.status === 'connected' && !edgeAtHome()) {
            net._pingT -= rdt;
            if (net._pingT <= 0) {
                net._pingT = PING_INT;





                if (net._unanswered === 0) net._silentSince = Date.now();
                if (++net._unanswered > SILENT_PINGS && Date.now() - net._silentSince >= SILENT_MS) silentSocket();
                else if (net.be) pvpPing();
            }
        }


        if (net.rpcQueue.length) {
            const q = net.rpcQueue;
            net.rpcQueue = [];
            for (const d of q) {
                const h = net.handlers[d.k];
                if (h) {
                    try {
                        h(d);
                    } catch (e) {}
                }
            }
        }




        if (g.time) g.time.steady = !!net.playing && allRemotesSay('nf');

        if (!net.playing) return;

        try {
            tickVersus(g);
        } catch (e) {}


        for (const slot of remoteSlots()) {
            const r = remoteOf(slot);
            if (r.kbT > 0) r.kbT -= rdt;


            const rIn = g.input && g.input.players && g.input.players[slot];
            if (rIn) {
                rIn.moveX = 0;
                rIn.moveY = 0;
                rIn.jumpPressed = false;
                rIn.jumpHeld = false;
                rIn.shootPressed = false;
                rIn.shootHeld = false;
                rIn.blockPressed = false;
                rIn.confirmPressed = false;
                rIn.leftPressed = false;
                rIn.rightPressed = false;
                rIn.pausePressed = false;
                if (r.last) {



                    if (typeof r.last.mx === 'number') rIn.moveX = r.last.mx;
                    rIn.aimX = r.last.aimX;
                    rIn.aimY = r.last.aimY;

                    const hasPt = typeof r.last.awx === 'number' && typeof r.last.awy === 'number';
                    rIn.aimPt = hasPt;
                    if (hasPt) {
                        rIn.aimWX = r.last.awx;
                        rIn.aimWY = r.last.awy;
                    }

                    const hasStick = typeof r.last.ssx === 'number' && typeof r.last.ssy === 'number';
                    rIn.aimMag = hasStick ? 1 : 0;
                    rIn.stickX = hasStick ? r.last.ssx : 0;
                    rIn.stickY = hasStick ? r.last.ssy : 0;


                    rIn.crouchHeld = !!r.last.crouching || !!r.last.sliding;
                }
            }

            updateHold(slot, r);
            if (localBot.crisp) {



                while (r.buf.length) applySnap(slot, r, r.buf.shift());
                r.playT = 0;
                continue;
            }
            r.playT += rdt * (bufT(r) >= CATCHUP_AT * SNAP_INT - 1e-9 ? CATCHUP_RATE : 1);
            while (r.buf.length && r.playT >= snapGap(r.buf[0])) {
                r.playT -= snapGap(r.buf[0]);
                applySnap(slot, r, r.buf.shift());
            }
            if (!r.buf.length && r.playT > SNAP_INT) r.playT = SNAP_INT;
        }



        const me = localPlayer();
        if (me) {
            net.sendAccum += rdt;
            net.sinceSnap += rdt;
            if (net.wire !== WIRE && net.sendAccum >= SNAP_INT) {
                net.sendAccum -= SNAP_INT;
                if (net.sendAccum > SNAP_INT) net.sendAccum = 0;
                net.send(snapOf(me, g));
            }
        }
    };




    const SCREENS = {
        browse: browseScreen,
        create: createScreen,
        lobby: lobbyScreen,
        region: regionScreen,
        settings: settingsScreen,
    };


    function refreshRegionItem() {
        const item = net.onlineItems.find((it) => it.action === 'region');
        if (!item) return;
        const pa = net.playArea();
        if (pa) {

            const ms = Math.round(net.rtt || 0);
            item.label = ms ? t('REGION: {region} {ms}MS', {
                region: t(pa.label),
                ms
            }) : t('REGION: {region}', {
                region: t(pa.label)
            });
            return;
        }
        const r = net.region;
        const ms = r ? (net.regionPings[r.id] || Math.round(net.rtt || 0)) : 0;
        item.label = r ?
            (ms ? t('REGION: {region} {ms}MS', {
                region: r.short,
                ms
            }) : t('REGION: {region}', {
                region: r.short
            })) :
            N_('REGION');
    }





    net.openShop = function openShop(tab = '', sub = '', from = '') {
        const g = net.game;
        const menu = net.menu;
        if (!menu) return;
        menu.screen = 'shop';
        menu.sel = 2;
        net._lastScreen = 'shop';
        try {
            shopScreen.enter(g, tab, sub, from);
        } catch (e) {}
    };

    function enterScreenIfChanged(g) {
        const s = net.menu.screen;
        if (s === net._lastScreen) return;
        net._lastScreen = s;
        const scr = SCREENS[s];
        if (scr && typeof scr.enter === 'function') {
            try {
                scr.enter(g);
            } catch (e) {}
        }
    }






    net.updateMenu = function updateMenu(g) {
        const inp = g.input && g.input.players && g.input.players[0];
        if (!inp) return null;
        const typed = (g.input.typedFrame || []);
        const menu = net.menu;
        const back = typed.includes('Backspace');

        enterScreenIfChanged(g);


        if (net.localGo) {
            net.localGo = false;
            if (menu.screen === 'play') {
                track('local_start');
                return 'local';
            }
        }


        if ((menu.screen === 'main' || menu.screen === 'play' || menu.screen === 'online') &&
            clickIdx(g, 'regionchip') >= 0) {
            net.message = null;
            menu.cameFrom = menu.screen;
            menu.screen = 'region';
            return null;
        }

        switch (menu.screen) {
            case 'main':
                {








                    const hubFree = firstPlayDone(g) && !menu.pending && !leaveBusy() && !leaveDue() && !fpsPromptBusy() && !partyFollower();
                    try {
                        maybeShowNews(g, hubFree);
                    } catch (e) {}
                    if (newsBusy()) break;
                    try {
                        maybeShowLeaveNotice(g, hubFree, {
                            wait: newsWaiting()
                        });
                    } catch (e) {}
                    if (leaveBusy()) break;


                    try {
                        if (updateHubMain(g, hubFree)) break;
                    } catch (e) {}

                    if (clickIdx(g, 'bugbtn') >= 0) {
                        openBugReport({
                            where: 'menu'
                        });
                        break;
                    }

                    if (clickIdx(g, 'login') >= 0) {
                        logIn();
                        break;
                    }
                    const N = 6;
                    if (inp.leftPressed) menu.sel = (menu.sel + N - 1) % N;
                    if (inp.rightPressed) menu.sel = (menu.sel + 1) % N;
                    let confirm = inp.confirmPressed;
                    const hov = hoverMovedIdx(g, 'main');
                    if (hov >= 0) menu.sel = hov;
                    const click = clickIdx(g, 'main');
                    if (click >= 0) {
                        menu.sel = click;
                        confirm = true;
                    }
                    if (confirm) {
                        if (menu.sel === 5) {

                            menu.screen = 'settings';
                            net._lastScreen = 'settings';
                            settingsScreen.enterLanguage(g);
                            break;
                        }
                        if (menu.sel === 4) {
                            menu.screen = 'settings';
                            break;
                        }

                        if (menu.sel === 3) {
                            openHub(g, {
                                tab: 'news',
                                from: 'button'
                            });
                            break;
                        }
                        if (menu.sel === 2) {
                            menu.screen = 'shop';
                            try {
                                shopScreen.enter(g, '', '', 'hub');
                            } catch (e) {}
                            break;
                        }
                        net.message = null;
                        if (menu.sel === 1) {



                            const lit = litAction('play');
                            menu.screen = 'play';
                            menu.sel = Math.max(0, lit ? net.playItems.findIndex((it) => it.action === lit) : 0);
                            break;
                        }



                        if (litAction('main') === 'play') guideStep('play');

                        if (g.tutorialOnFirstPlay && !g.tutorial && !tutorialDone()) return 'tutorial';
                        track('online_open', {
                            via: 'play'
                        });



                        const pp = partyPlay();
                        net.requestOnline(pp === '2v2' ? 'pq' : pp === 'room' ? 'create' : 'quick');
                    }
                    break;
                }
            case 'play':
                {
                    const N = net.playItems.length;
                    if (inp.leftPressed) menu.sel = (menu.sel + N - 1) % N;
                    if (inp.rightPressed) menu.sel = (menu.sel + 1) % N;
                    if (back) {
                        menu.screen = 'main';
                        menu.sel = 1;
                        break;
                    }
                    let confirm = inp.confirmPressed;
                    const hov = hoverMovedIdx(g, 'play');
                    if (hov >= 0) menu.sel = hov;
                    const click = clickIdx(g, 'play');
                    if (click >= 0) {
                        menu.sel = click;
                        confirm = true;
                    }
                    if (confirm) {
                        const item = net.playItems[menu.sel] || net.playItems[N - 1];
                        if (item.action === 'back') {
                            menu.screen = 'main';
                            menu.sel = 1;
                            break;
                        }
                        net.message = null;





                        if (g.tutorialOnFirstPlay && !g.tutorial && !tutorialDone() && item.action !== 'local') {
                            return 'tutorial';
                        }
                        if (item.action === 'local') {

                            if (roomAd('local', () => {
                                    net.localGo = true;
                                })) break;
                            track('local_start');
                            return 'local';
                        }
                        track('online_open');
                        if (litAction('play') === 'online') guideStep('online');
                        menu.screen = 'online';
                        menu.sel = 0;
                        net.connect();
                    }
                    break;
                }
            case 'online':
                {
                    refreshRegionItem();

                    try {
                        syncLtmItem(net);
                    } catch (e) {}







                    const items = net.onlineItems;
                    const li = items.findIndex((it) => it.action === 'ltm');
                    const N = li >= 0 ? li : items.length;
                    const card = li >= 0 && !net.partyLock('quick');
                    if (!(menu.sel >= 0 && menu.sel < items.length) || (menu.sel === li && !card)) menu.sel = 0;
                    const my = (inp && Number(inp.moveY)) || 0;
                    const wasY = menu.ltmY || 0;
                    menu.ltmY = my;
                    if (card && menu.sel === li) {
                        if (my < -0.5 && wasY >= -0.5) menu.sel = Math.min(menu.ltmFrom | 0, N - 1);
                        else if (inp.rightPressed) menu.sel = 0;
                        else if (inp.leftPressed) menu.sel = N - 1;
                    } else {
                        if (card && ((inp.rightPressed && menu.sel === N - 1) || (inp.leftPressed && menu.sel === 0))) {
                            menu.ltmFrom = menu.sel;
                            menu.sel = li;
                        } else {
                            if (inp.leftPressed) menu.sel = (menu.sel + N - 1) % N;
                            if (inp.rightPressed) menu.sel = (menu.sel + 1) % N;
                            if (card && my > 0.5 && wasY <= 0.5) {
                                menu.ltmFrom = menu.sel;
                                menu.sel = li;
                            }
                        }
                    }
                    if (back) {
                        menu.screen = 'play';
                        menu.sel = 1;
                        break;
                    }
                    let confirm = inp.confirmPressed;
                    const hov = hoverMovedIdx(g, 'online');
                    if (hov >= 0) menu.sel = hov;
                    const click = clickIdx(g, 'online');
                    if (click >= 0) {
                        menu.sel = click;
                        confirm = true;
                    }
                    if (confirm) {
                        net.message = null;
                        const item = items[menu.sel] || items[N - 1];
                        if (item.action === 'back') {
                            menu.screen = 'play';
                            menu.sel = 1;
                            break;
                        }
                        if (item.action === 'region') {
                            menu.screen = 'region';
                            break;
                        }
                        menu.searchFrom = 'online';


                        if (partyStop(item.action)) break;
                        if (item.action === litAction('online')) guideStep(item.action);


                        if (item.action === 'ltm' && ltmLocked()) {
                            net.ltmQueue();
                            break;
                        }
                        if (item.action === 'duo') {
                            net.requestOnline(partyPlay() === '2v2' ? 'pq' : 'duo');
                            break;
                        }


                        if ((item.action === 'quick' || item.action === 'ltm') && typeof g.adQueue === 'function' &&
                            g.adQueue(() => net.requestOnline(item.action), item.action)) break;
                        if (net.status !== 'connected' && (item.action === 'quick' || item.action === 'ltm')) {
                            net.requestOnline(item.action);
                            break;
                        }
                        if (net.status !== 'connected') {
                            net.connect();
                            net.message = N_('CONNECTING…');
                            break;
                        }
                        if (item.action === 'quick') net.quick();
                        else if (item.action === 'ltm') net.ltmQueue();
                        else if (item.action === 'create') net.openCreate();
                        else if (item.action === 'browse') {
                            menu.screen = 'browse';
                            net.listRooms();
                        }
                    }
                    break;
                }
            case 'shop':
                {
                    let out = false;
                    try {
                        out = shopScreen.update(g);
                    } catch (e) {
                        out = false;
                    }


                    if (out) {
                        menu.screen = 'main';
                        menu.sel = guideLit() ? 0 : 2;
                    }
                    break;
                }
            case 'settings':
                {
                    let out = null;
                    try {
                        out = settingsScreen.update(g);
                    } catch (e) {
                        out = null;
                    }
                    if (out === 'back') {
                        menu.screen = 'main';
                        menu.sel = 4;
                    } else if (out === 'back-lang') {
                        menu.screen = 'main';
                        menu.sel = 5;
                    }
                    break;
                }
            case 'region':
                {
                    const scr = SCREENS.region;
                    if (scr && typeof scr.update === 'function') {
                        try {
                            scr.update(g);
                        } catch (e) {}
                    }
                    break;
                }

            case 'browse':
            case 'create':
            case 'lobby':
                {

                    if (menu.screen === 'lobby' && !net.roomState) {
                        menu.screen = 'online';
                        break;
                    }

                    if (menu.screen !== 'lobby' && net.roomState && !net.playing) {
                        enterLobby();
                        break;
                    }
                    const scr = SCREENS[menu.screen];
                    if (scr && typeof scr.update === 'function') {
                        try {
                            scr.update(g);
                        } catch (e) {}
                    }
                    break;
                }
            case 'creating':
            case 'waiting':
            case 'botmatch':
            case 'searching':
                {

                    if (typeof net.onSearchUpdate === 'function') {
                        try {
                            net.onSearchUpdate(g, net);
                        } catch (e) {}
                    }
                    if (back || clickIdx(g, 'cancel') >= 0) {
                        menu.pending = null;
                        backToOnlineMenu(true);




                        if (menu.searchFrom !== 'online') {
                            menu.screen = 'main';
                            menu.sel = 0;
                        }
                        menu.searchFrom = '';
                    }
                    break;
                }
            case 'join':
                {
                    for (const key of typed) {
                        if (key === 'Backspace') {
                            if (menu.joinCode.length > 0) menu.joinCode = menu.joinCode.slice(0, -1);
                            else {
                                menu.screen = 'online';
                                menu.sel = Math.max(0, net.onlineItems.findIndex((it) => it.action === 'browse'));
                            }
                        } else if (key === 'Enter') {
                            if (menu.joinCode.length === 4 && net.status === 'connected') net.join(menu.joinCode);
                        } else if (typeof key === 'string' && key.length === 1) {
                            const ch = key.toUpperCase();
                            if (CODE_CHARS.includes(ch) && menu.joinCode.length < 4) menu.joinCode += ch;
                        }
                    }
                    if (inp.confirmPressed && menu.joinCode.length === 4 && net.status === 'connected') {
                        net.join(menu.joinCode);
                    }
                    break;
                }
            case 'joining':
                {
                    if (back || clickIdx(g, 'cancel') >= 0) {
                        menu.pending = null;
                        net.joinWait = null;
                        net.inviteCode = null;
                        wsSend({
                            t: 'cancel'
                        });
                        backToOnlineMenu(false);
                    }
                    break;
                }
        }
        return null;
    };


















    net.qadCap = false;
    net.qadHeld = false;
    net.onQadDrop = null;
    net.onSearchUpdate = null;
    let qadWait = null;
    const QAD_ASK_MS = 1500;
    net._qadHeldMs = 0;
    net._qadSince = 0;

    function setHeld(on) {
        if (on && !net.qadHeld) net._qadSince = now();
        else if (!on && net.qadHeld) net._qadHeldMs += Math.max(0, now() - net._qadSince);
        net.qadHeld = !!on;
    }








    const estOut = {
        s: 10,
        src: 'def'
    };
    net.searchEstimate = function searchEstimate() {
        let s = 10;
        let src = 'def';
        if (net.queueMed > 0) {
            s = net.queueMed / 1000;
            src = 'med';
        } else if (net.queueEta > 0) {
            s = net.queueEta / 1000;
            src = 'eta';
        }
        estOut.s = Math.round(Math.min(EST_MAX_S, Math.max(EST_MIN_S, s)));
        estOut.src = src;
        return estOut;
    };






    net.searchOnline = function searchOnline() {
        const home = net.queueOnline | 0;
        const alt = net.altRegion ? (net.altOnline | 0) : 0;
        return home + alt;
    };


    net.searchHeldMs = function searchHeldMs() {
        return net._qadHeldMs + (net.qadHeld ? Math.max(0, now() - net._qadSince) : 0);
    };







    net.searchClockMs = function searchClockMs() {
        if (!net._searchAt) return 0;
        return Math.max(0, now() - net._searchAt - net.searchHeldMs());
    };

    function settleQad(ok) {
        const w = qadWait;
        qadWait = null;
        if (!w) return;
        clearTimeout(w.timer);

        const held = !!ok && !net.playing && !net.code && net.menu.screen === 'searching';
        setHeld(held);
        if (ok && !held) {
            try {
                wsSend({
                    t: 'qad',
                    on: 0
                });
            } catch (e) {}
        }
        w.resolve(held);
    }

    function qadDrop(why) {
        if (qadWait) settleQad(false);
        if (!net.qadHeld) return;
        setHeld(false);
        if (typeof net.onQadDrop === 'function') {
            try {
                net.onQadDrop(why);
            } catch (e) {}
        }
    }

    net.queueAdHold = function queueAdHold() {
        if (!net.qadCap || net.playing || net.code || net.status !== 'connected' ||
            net.menu.screen !== 'searching' || net.menu.pending) return Promise.resolve(false);
        if (net.qadHeld) return Promise.resolve(true);
        if (qadWait) return new Promise((resolve) => {
            const prev = qadWait.resolve;
            qadWait.resolve = (v) => {
                prev(v);
                resolve(v);
            };
        });
        stopAltQueue();
        return new Promise((resolve) => {
            qadWait = {
                resolve,
                timer: setTimeout(() => settleQad(false), QAD_ASK_MS)
            };
            wsSend({
                t: 'qad',
                on: 1
            });
        });
    };

    net.queueAdRelease = function queueAdRelease() {
        try {
            if (qadWait) settleQad(false);
            if (!net.qadHeld) return false;
            setHeld(false);
            wsSend({
                t: 'qad',
                on: 0
            });
            return true;
        } catch (e) {
            return false;
        }
    };

    net.cancelQuick = function cancelQuick() {
        if (net.playing) return;
        net.menu.pending = null;
        if (net.menu.screen === 'searching') backToOnlineMenu(true);
    };

    net.requestOnline = function requestOnline(action) {
        net.message = null;



        if (typeof action === 'string' && partyStop(action)) return;
        if (action && typeof action === 'object' && (action.create ? partyStop('create') : action.join ? partyStop('join', action.join) : false)) return;



        const search = action === 'quick' || action === 'ltm' || action === 'duo' || action === 'pq';

        if (search && net.menu.screen !== 'searching') net.menu.searchFrom = net.menu.screen === 'online' ? 'online' : 'main';
        if (search && !net.playing && game && typeof game.adQueue === 'function' &&
            game.adQueue(() => net.requestOnline(action), action)) return;
        if (net.status === 'connected') {
            runOnline(action);
            return;
        }
        net.menu.pending = action;
        if (search) net.menu.screen = 'searching';
        else if (action === 'browse') net.menu.screen = 'browse';
        else net.message = N_('CONNECTING…');
        net.connect();
    };

    function runOnline(action) {
        const menu = net.menu;
        if (action && typeof action === 'object' && action.create) {
            net.createRoom(action.create);
            return;
        }
        if (action && typeof action === 'object' && action.join) {
            net.joinRoom(action.join);
            return;
        }
        if (action === 'quick') {
            net.quick();
        } else if (action === 'ltm') {
            if (net.ltmCap && !ltmLocked() && ltmLive(net)) net.ltmQueue();
            else net.quick();
        } else if (action === 'duo' || action === 'pq') {

            if (!net.duoCap) {
                if (!partyNow()) net.quick();
                else {
                    backToOnlineMenu(false);
                    net.message = N_('SERVER BUSY');
                }
            } else if (partyPlay() === '2v2') net.partyDuo();
            else net.duoQueue();
        } else if (action === 'create') {
            createNow();
        } else if (action === 'browse') {
            menu.screen = 'browse';
            net.listRooms();
        }
        net.message = null;
    }





    net.joinInvite = function joinInvite(code, boot) {
        const c = String(code || '').toUpperCase();
        if (c.length !== 4) return;
        net.inviteCode = c;
        net.inviteBoot = boot ? c : null;
        net.joinWait = null;
        net.menu.screen = 'joining';
        if (net.status === 'connected') {
            net.joinRoom(c);
            return;
        }
        net.menu.pending = {
            join: c
        };
        net.connect();
    };








    net.instantRoom = function instantRoom() {
        if (partyStop('create')) return;
        const meta = defaultRoomMeta();
        net.message = null;
        net.inviteCode = null;
        net.menu.screen = 'joining';
        if (net.status === 'connected') {
            net.createRoom(meta);
            return;
        }
        net.menu.pending = {
            create: meta
        };
        net.connect();
    };


    net.consumeAbort = function consumeAbort() {
        const msg = net.abortPending;
        net.abortPending = null;
        if (msg) {
            net.playing = false;
            clearRemoteInputs();
            game.online = false;
            game.autoAim = true;
            game.mods = null;
            net.code = null;
            net.vsBot = false;
            net.fromQueue = false;
            net.roomState = null;
            net.matchMeta = null;
            net.intro = 0;
            net.eased = false;
            net.rx = 0;
            net.members = null;
            net.departed = {};
            net.remotes = {};
            net.menu.screen = 'online';
            net.menu.joinCode = '';
            net.message = msg;
            pvpBackToHub();
            if (net.status !== 'connected') {
                net._reconnectT = 0.5;
            }
        }
        return msg;
    };

    net._pvpTarget = pvpTarget;
    net._applyCard = applyCard;
    net._applyPicked = (g, picker, card, pk) => applyPicked(g, picker, card, pk);
    return net;
}


function r1(v) {
    return Math.round(v * 10) / 10;
}

function r3(v) {
    return Math.round(v * 1000) / 1000;
}

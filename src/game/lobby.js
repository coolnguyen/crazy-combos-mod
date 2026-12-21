/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












































import {
    clamp,
    lerp,
    mulberry32,
    TAU
} from '../shared.js';
import {
    hintFor,
    bigArrows
} from './hints.js';
import {
    CUSTOM_MOD_KEYS,
    modById,
    modsClash,
    SOCIAL_CV
} from './modifiers.js';
import {
    WIN_FIRST,
    FIRST_DEFAULT,
    isFirstTo,
    clampRounds,
    longestMatch
} from './winrule.js';
import {
    setRoomColour
} from './identity.js';
import {
    addHit,
    clickIdx,
    hoverIdx,
    hoverMovedIdx,
    consumeClick
} from './pointer.js';
import {
    inviteLink
} from '../sdk.js';
import {
    t as tr,
    N_,
    upper,
    currentLang,
    isCJK
} from '../i18n.js';
import {
    cssScale,
    floorPx,
    hint,
    controlPairs
} from './uitheme.js';
import {
    wrap
} from './caption.js';
import {
    localRoomName
} from './serverstrings.js';
import {
    cleanAvatar
} from './names.js';
import {
    drawUserPic
} from '../render/userpic.js';
import {
    MAPS,
    rotationPool,
    unshelvedPool
} from './maps.js';
import {
    rotationSize,
    mapsOff,
    menuLevel
} from './update.js';
import {
    drawModIcon
} from './spin.js';
import {
    social,
    inviteFriend,
    inviteHere,
    partiesOn,
    partyGo,
    partyNow,
    partyFitMeta,
    partyRoomLeft
} from '../social.js';
import {
    openProfile,
    statusLine
} from './later.js';
import {
    drawFriendChip,
    chipWanted
} from './friendchip.js';
import {
    linkCopied
} from './invitetip.js';
import {
    chatLive
} from './chat/chat.js';
import {
    openChatBox,
    chatBoxOpen,
    setChatButton,
    setChatGap
} from './chat/chatbox.js';
import {
    renderLobbyChat
} from './chat/chatdraw.js';
import {
    track
} from '../analytics.js';
import {
    advice as ADV,
    buildAdvice
} from './devgrade.js';
import {
    arenaOn
} from '../render/arenaview.js';
import {
    clearAdTop
} from './adtop.js';
import {
    edgeArea
} from '../edgecfg.js';
import {
    areaOfCode,
    areaById
} from '../netconfig.js';


const PALETTE = ['#ff5a3c', '#3aa0ff', '#43d675', '#ffd23c',
    '#a06bff', '#ff9130', '#35d6d0', '#ff6bd0'
];
const COL_NAMES = [N_('RED'), N_('BLUE'), N_('GREEN'), N_('YELLOW'),
    N_('PURPLE'), N_('ORANGE'), N_('CYAN'), N_('PINK')
];
const TEAM_RING = [
    [0, 5, 3, 7],
    [1, 6, 2, 4],
];
const FFA_RING = [0, 1, 2, 3, 4, 5, 6, 7];


const PALETTE_DARK = new Array(8);
const PALETTE_SOFT = new Array(8);
(function buildShades() {
    for (let i = 0; i < 8; i++) {
        const h = PALETTE[i];
        const r = parseInt(h.slice(1, 3), 16);
        const g = parseInt(h.slice(3, 5), 16);
        const b = parseInt(h.slice(5, 7), 16);
        PALETTE_DARK[i] = `rgb(${(r * 0.52) | 0},${(g * 0.52) | 0},${(b * 0.52) | 0})`;
        PALETTE_SOFT[i] = `rgba(${r},${g},${b},0.20)`;
    }
})();


const C_WALL_HI = '#241a24';
const C_WALL_LO = '#140f16';
const C_FLOOR = '#120d11';
const C_FLOOR_HI = '#1b1319';
const C_SKIRT = '#0b080c';
const C_COUCH = '#3b2740';
const C_COUCH_HI = '#4b3352';
const C_COUCH_LO = '#2a1b30';
const C_COUCH_SEAM = 'rgba(0,0,0,0.30)';
const C_LEG = '#1d141a';
const C_RUG = 'rgba(150,80,44,0.34)';
const C_RUG_2 = 'rgba(206,132,66,0.20)';
const C_RUG_3 = 'rgba(240,186,110,0.13)';
const C_LAMP = '#ffb96e';
const C_INK = '#ddd6d0';
const C_DIM = '#b3a9b8';
const C_FAINT = 'rgba(221,214,208,0.62)';
const C_ACCENT = '#ffb46e';
const C_OK = '#7ee08a';
const C_WARN = '#ffd27a';
const C_BAD = '#ff6a5a';
const C_PANEL = 'rgba(12,9,14,0.82)';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const F_CODE = `200 74px ${FONT}`;
const F_BADGE = `300 26px ${FONT}`;
const F_H1 = `200 27px ${FONT}`;
let F_SUB = `300 16px ${FONT}`;
let TOAST_PX = 16;
const F_TINY = `300 13px ${FONT}`;


let F_NAMETAG = `500 19px ${FONT}`;
let F_TAGTIP = `400 15px ${FONT}`;
let TIP_PX = 15;
let F_CHIP = `300 21px ${FONT}`;
let F_CHIPV = `500 21px ${FONT}`;
let F_HINT = `300 15px ${FONT}`;
let HINT_PX = 15;
const SP_WIDE = '6px';
const SP_MID = '3px';
const SP_NARROW = '1.5px';
const SP_OFF = '0px';












const SW = 1920,
    SH = 1080;
const BAR_H = 116;
let W = 1920,
    H = 1080;





let SCENE_K = 1,
    OX = 0,
    OY = 0;
let SX0 = 0,
    SX1 = 1920,
    SY0 = 0,
    SY1 = 1080;
const vx = (x) => OX + x * SCENE_K;
const vy = (y) => OY + y * SCENE_K;
const WALL_Y = 560;
const FLOOR_LINE = 902;
const SEAT_Y = 812;
const HIP_SIT = 806;
const HIP_STAND = 778;
const BACK_TOP = 700;
const ARM_TOP = 748;
const BASE_Y = 896;
const ARM_W = 62;
const SEAT_W = 176;
let BAR_Y = 964;


const R = 128;
const HEAD_R = R * 0.32;
const HEAD_D = R * 0.32 * 1.15;
const SPINE = R * 0.50;
const THIGH = R * 0.46;
const SHIN = R * 0.46;
const UPARM = R * 0.34;
const FOREARM = R * 0.33;
const LIMB_W = Math.max(3, R * (7.5 / 54));


const SPECK_N = 150;
const SPECK = new Float32Array(SPECK_N * 3);
const MOTE_N = 26;
const MOTE = new Float32Array(MOTE_N * 4);
const FRAME_N = 3;
const FRAME = new Float32Array(FRAME_N * 5);
const RUG_N = 5;
const RUG = new Float32Array(RUG_N * 2);
const BOOK_N = 9;
const BOOK = new Float32Array(BOOK_N * 3);
const STEAM_N = 3;
const STEAM = new Float32Array(STEAM_N * 3);
const SEAT_JIT = new Float32Array(8 * 4);
(function buildDeco() {
    const rnd = mulberry32(0x5eed10bb);
    for (let i = 0; i < SPECK_N; i++) {
        SPECK[i * 3] = rnd() * SW;
        SPECK[i * 3 + 1] = rnd() * WALL_Y;
        SPECK[i * 3 + 2] = 0.012 + rnd() * 0.035;
    }
    for (let i = 0; i < MOTE_N; i++) {
        MOTE[i * 4] = 40 + rnd() * 420;
        MOTE[i * 4 + 1] = 250 + rnd() * 560;
        MOTE[i * 4 + 2] = 1.1 + rnd() * 2.6;
        MOTE[i * 4 + 3] = rnd() * TAU;
    }

    for (let i = 0; i < FRAME_N; i++) {
        FRAME[i * 5] = 636 + i * 150 + rnd() * 16;
        FRAME[i * 5 + 1] = 210 + (i === 1 ? 34 : 0) + rnd() * 18;
        FRAME[i * 5 + 2] = 86 + rnd() * 44;
        FRAME[i * 5 + 3] = 96 + rnd() * 40;
        FRAME[i * 5 + 4] = (rnd() - 0.5) * 0.07;
    }
    for (let i = 0; i < RUG_N; i++) {
        RUG[i * 2] = 0.94 - i * 0.17 - rnd() * 0.02;
        RUG[i * 2 + 1] = 0.94 - i * 0.17 - rnd() * 0.02;
    }
    for (let i = 0; i < BOOK_N; i++) {
        BOOK[i * 3] = 9 + rnd() * 9;
        BOOK[i * 3 + 1] = 34 + rnd() * 22;
        BOOK[i * 3 + 2] = rnd();
    }
    for (let i = 0; i < STEAM_N; i++) {
        STEAM[i * 3] = (rnd() - 0.5) * 9;
        STEAM[i * 3 + 1] = 0.7 + rnd() * 0.5;
        STEAM[i * 3 + 2] = rnd() * TAU;
    }
    for (let i = 0; i < 8; i++) {
        SEAT_JIT[i * 4] = rnd() * TAU;
        SEAT_JIT[i * 4 + 1] = rnd() * TAU;
        SEAT_JIT[i * 4 + 2] = rnd() * TAU;
        SEAT_JIT[i * 4 + 3] = (rnd() - 0.5) * 0.06;
    }
})();



const MOD_KEYS = CUSTOM_MOD_KEYS;
const MOD_N = MOD_KEYS.length;
const MOD_NAMES = new Array(MOD_N);
const MOD_BLURBS = new Array(MOD_N);
const MOD_ON = new Uint8Array(MOD_N);
const MOD_SUG = new Int32Array(MOD_N);
const MOD_SUG_V = new Uint8Array(MOD_N);
for (let i = 0; i < MOD_N; i++) {
    MOD_NAMES[i] = '';
    MOD_BLURBS[i] = '';
    MOD_SUG[i] = -1;
}

const GRID_COLS = 3;
const GRID_N = MOD_N;
const GRID_IDX = Int32Array.from({
    length: GRID_N
}, (_, i) => i);





const F_COLOUR = 0,
    F_TEAM = 1,
    F_READY = 2,
    F_START = 3,
    F_LEAVE = 4,
    F_LINK = 5,
    F_CHAT = 6;

const FOCUS_LABEL = [N_('COLOUR'), N_('TEAM'), N_('READY'), N_('START'), N_('BACK'), '', ''];


const FOCUS_TR = FOCUS_LABEL.slice();




const R_MODE = 0,
    R_SEATS = 1,
    R_WIN = 2,
    R_ROUNDS = 3,
    R_PPR = 4,
    R_PICKS = 5,
    R_MAP = 6,
    R_MODS = 7,
    R_VIS = 8;
const ROW_N = 9;
const ROW_LABEL = [N_('MODE'), N_('PLAYERS'), N_('HOW TO WIN'), N_('ROUNDS'), N_('POINTS PER ROUND'),
    N_('CARD OPTIONS'), N_('MAP'), N_('MODIFIERS'), N_('VISIBILITY')
];


const ROW_KEY = ['mode', 'seats', 'win', 'rounds', 'ppr', 'picks', 'map', 'mods', 'vis'];
let WINS_NEEDED_TR = 'WINS NEEDED';
const ROW_TR = ROW_LABEL.slice();
const ROW_VAL = new Array(ROW_N);
const ROW_SIG = new Array(ROW_N);
const ROW_PULSE = new Float64Array(ROW_N);
const ROW_EDIT = new Uint8Array(ROW_N);

const ROW_SUG_SLOT = new Int32Array(ROW_N);
const ROW_SUG_V = new Array(ROW_N);
const ROW_SUG_TXT = new Array(ROW_N);
const ROW_SUG_MOD = new Int32Array(ROW_N);
for (let i = 0; i < ROW_N; i++) {
    ROW_VAL[i] = '';
    ROW_SIG[i] = '';
    ROW_SUG_SLOT[i] = -1;
    ROW_SUG_V[i] = null;
    ROW_SUG_TXT[i] = '';
    ROW_SUG_MOD[i] = -1;
}
const PICKS_MIN = 3,
    PICKS_MAX = 8;
const PPR_MIN = 1,
    PPR_MAX = 4;
const SUG_LIFE_MS = 20_000;
const META_SEND_S = 0.35;
const META_PEND_S = 2.5;
const PROP_SEND_S = 0.7;
const PULSE_S = 1.2;
const KICK_SURE_S = 2.6;
const FR_EVERY_S = 0.5;
const SUG_EVERY_S = 0.25;

let MAP_LIST = [-1];


const FR_MAX = 4;
const FRK_NONE = 0,
    FRK_INVITE = 1,
    FRK_DONE = 2,
    FRK_BRING = 3;
const FR = [];
for (let i = 0; i < FR_MAX; i++) FR.push({
    pid: '',
    name: '',
    line: '',
    ink: '',
    av: '',
    colour: 0,
    kind: 0,
    btn: ''
});
let FR_N = 0;
const INVITED = new Map();
const INVITED_MS = 60_000;
const FR_RANK = {
    menu: 0,
    room: 1,
    queue: 2,
    match: 3,
    away: 4
};
const _frScratch = [];

let _lang = '';

function syncLang() {
    const l = currentLang();
    if (l === _lang) return false;
    _lang = l;
    for (let i = 0; i < FOCUS_LABEL.length; i++) {
        const lab = FOCUS_LABEL[i];
        FOCUS_TR[i] = !lab ? '' : i === F_LEAVE ? '◂ ' + tr(lab) : tr(lab);
    }
    for (let i = 0; i < ROW_N; i++) ROW_TR[i] = tr(ROW_LABEL[i]);
    WINS_NEEDED_TR = tr('WINS NEEDED');
    for (let i = 0; i < MOD_N; i++) {
        const m = modById(MOD_KEYS[i]);
        MOD_NAMES[i] = upper(tr(m.name));
        MOD_BLURBS[i] = upper(tr(m.blurb));
    }
    S.chipDirty = true;
    S.roomName = '';
    S.roomNameUp = '';
    S.shownRef = null;
    S.sugT = 0;
    S.frT = 0;
    return true;
}

const HINT_BAR = () => tr(hintFor('lobbyBar'));
const HINT_SET = () => tr(hintFor('lobbySet'));
const HINT_WAIT = () => tr('CONNECTING…');
const BACK_HINT = () => tr(hintFor('lobbyBack'));


const S = {
    t: 0,
    focus: 0,
    foci: new Int32Array(8),
    nFoci: 0,
    zone: 0,
    row: 0,
    repX: {
        dir: 0,
        timer: 0
    },
    repY: {
        dir: 0,
        timer: 0
    },

    pendColour: -1,
    pendColourT: 0,
    pendTeam: -1,
    pendTeamT: 0,
    pendReady: -1,
    pendReadyT: 0,
    msg: '',
    msgT: 0,
    msgBad: false,
    msgUp: '',

    codeStr: '',
    codeLine: '',
    codeLabel: '',
    roomName: '',
    roomNameUp: '',
    publicStr: '',
    playersStr: '',
    subStr: '',
    netStr: '',
    backStr: '',
    hintStr: '',
    myColourName: '',
    readyStr: '',
    teamStr: '',
    boardTitle: '',
    boardSub: '',
    boardNote: '',
    urStr: '',
    propStr: '',
    frHead: '',
    frRight: '',
    frNote: '',
    frNoteShort: '',
    linkStr: '',
    inviteStr: '',
    invitedStr: '',
    addBotStr: '',
    kickStr: '',
    sideStr: '',
    gridTitle: '',
    gridSub: '',
    gridBlurb: '',
    doneStr: '',
    onStr: '',
    offStr: '',
    chipDirty: true,

    myColourIdx: 0,
    myReady: false,
    myTeam: 0,
    readyFocus: false,

    public: true,
    teams: false,
    isHost: false,
    canStart: false,
    nMembers: 0,
    maxP: 2,
    sipperSlot: -1,
    ok: false,
    mySlot: -1,

    graceT: 0,

    canEdit: false,
    canSuggest: false,
    ur: false,
    partyLock: false,
    seatsAtFloor: false,
    sideSent: '',
    fitSent: '',
    pendMeta: null,
    pendKey: '',
    pendMetaT: 0,
    metaSendT: -1,
    metaRef: null,
    shownRef: null,
    prop: null,
    propRow: -1,
    propT: 0,
    sugT: 0,
    sugSeen: 0,
    errSeen: 0,
    modsOpen: false,
    modSel: 0,
    kickSlot: -1,
    kickT: 0,
    frT: 0,
    chatOn: false,
    mapLv: -1,
    tipRoom: null,
    farRoom: null,
    advRoom: null,
    tagHover: -1,
    startAt: 0,
};


const SLOT_ON = new Uint8Array(8);
const SLOT_COLOUR = new Int32Array(8);
const SLOT_TEAM = new Int32Array(8);
const SLOT_READY = new Uint8Array(8);
const SLOT_HOST = new Uint8Array(8);
const SLOT_NAME = new Array(8);
const SLOT_AV = new Array(8);
const SLOT_TX = new Float64Array(8);
const SLOT_X = new Float64Array(8);
const SLOT_SEEN = new Uint8Array(8);
const SLOT_NEW = new Uint8Array(8);
const SLOT_PID = new Array(8);
const SLOT_ADDED = new Uint8Array(8);
const SLOT_FRIEND = new Uint8Array(8);
const SLOT_PARTY = new Uint8Array(8);
for (let i = 0; i < 8; i++) {
    SLOT_NAME[i] = '';
    SLOT_AV[i] = '';
    SLOT_PID[i] = '';
}


const TAG_X0 = new Float64Array(8);
const TAG_Y = new Float64Array(8);
const TAG_W = new Float64Array(8);
const TAG_A = new Float64Array(8);


const EMPTY_X = new Float64Array(6);
const EMPTY_TEAM = new Int32Array(6);
let EMPTY_N = 0;


const COUCH = [{
        on: false,
        x0: 0,
        x1: 0,
        seats: 0,
        team: 0
    },
    {
        on: false,
        x0: 0,
        x1: 0,
        seats: 0,
        team: 1
    },
];


const ANIM_N = 12;
const ANIMS = new Array(ANIM_N);
for (let i = 0; i < ANIM_N; i++) {
    ANIMS[i] = {
        on: false,
        out: false,
        t: 0,
        dur: 1,
        slot: 0,
        fromX: 0,
        toX: 0,
        colour: 0,
        name: '',
        av: '',
        ready: false,
        host: false
    };
}


const CHIP_X = new Float64Array(8);
const CHIP_W = new Float64Array(8);




let UK = 1;
const BOARD_H = 420;
const LB = {
    x: 40,
    y: 30,
    w: 500,
    h: BOARD_H
};
const RB = {
    x: 1340,
    y: 30,
    w: 540,
    h: BOARD_H
};
const FEED = {
    x: 0,
    y: 204,
    w: 560
};
let BACK_Y = 46;
const CHAT_BTN = {
    x: 0,
    y: 0,
    w: 0,
    h: 0
};




const AD_BOX = {
    x0: 0,
    y0: 0,
    x1: 0,
    y1: 0
};
const AD_ROOM = {
    w: 1920,
    h: 1080,
    safe: null,
    side: null,
    top: null,
    bottom: null,
    box: AD_BOX,
};
const AD_NO_SAFE = {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
};
const AD_START_S = 5;
let _fk = '';
let FB_NAME = '',
    FB_CODE = '',
    FB_SUB = '',
    FB_TINY = '',
    FB_ROW = '',
    FB_VAL = '',
    FB_BTN = '';
let FB_TITLE = '',
    FB_FNAME = '',
    FB_GRID = '',
    FB_BLURB = '',
    FB_NOTE = '';
let NOTE_PX = 14;









const ASC = 0.76,
    DESC = 0.24;
const BL = {
    dT: 0,
    dN: 0,
    dF: 0,
    dB: 0,
    dR: 0,
    dTi: 0,
    label: 84,
    code: 128,
    sub: 152,
    pubPill: 32,
    pubSub: 134,
    players: 176,
    rule: 188,
    head: 212,
    rows: 218,
    note: 246,
    rowH: 36,
    nameAt: 16,
    lineAt: 33,
    pillH: 28,
    linkH: 38,
    title: 40,
    urH: 26,
    setTop: 56,
    setRowH: 34,
    setBase: 7,
    setPitch: 34,
    rowPx: 20,
    needL: 420,
    needR: 420,
    apart: 2,
};







function boardFonts(game) {
    const lab = floorPx(game, 0, 9),
        line = floorPx(game, 0, 10);
    const sk = cssScale(game) * SCENE_K;
    const scene = Math.ceil((9 + (isCJK() ? 1 : 0)) / (sk > 0 ? sk : 1));
    const key = `${UK}|${lab}|${line}|${scene}`;
    if (_fk === key) return;
    _fk = key;
    const px = (n) => Math.round(n * UK);
    const L = (n) => Math.max(px(n), lab);
    const R = (n) => Math.max(px(n), line);


    FB_NAME = `${L(26) > px(26) ? 300 : 200} ${L(26)}px ${FONT}`;
    FB_CODE = `200 ${px(46)}px ${FONT}`;
    FB_SUB = `300 ${R(16)}px ${FONT}`;
    FB_TINY = `300 ${L(14)}px ${FONT}`;
    NOTE_PX = R(14);
    FB_NOTE = `300 ${NOTE_PX}px ${FONT}`;
    FB_ROW = `300 ${L(19)}px ${FONT}`;
    FB_VAL = `500 ${L(20)}px ${FONT}`;
    FB_BTN = `500 ${L(15)}px ${FONT}`;
    FB_TITLE = `300 ${L(20)}px ${FONT}`;
    FB_FNAME = `500 ${L(17)}px ${FONT}`;
    FB_GRID = `500 ${L(18)}px ${FONT}`;
    FB_BLURB = `300 ${R(17)}px ${FONT}`;
    HINT_PX = Math.max(15, lab);
    F_HINT = `300 ${HINT_PX}px ${FONT}`;



    F_CHIP = `300 ${Math.max(21, lab)}px ${FONT}`;
    F_CHIPV = `500 ${Math.max(21, lab)}px ${FONT}`;
    TOAST_PX = Math.max(16, line);
    F_SUB = `300 ${TOAST_PX}px ${FONT}`;
    S.chipDirty = true;
    F_NAMETAG = `500 ${Math.max(19, scene)}px ${FONT}`;
    TIP_PX = Math.max(15, scene);
    F_TAGTIP = `400 ${TIP_PX}px ${FONT}`;






    const u = UK,
        cjk = isCJK();
    const a = (cjk ? 0.88 : ASC) + 0.2,
        dc = cjk ? 0.12 : 0,
        dl = cjk ? 0.12 : DESC;
    BL.dT = L(14) - px(14);
    BL.dN = NOTE_PX - px(14);
    BL.dF = L(17) - px(17);
    BL.dB = L(15) - px(15);
    BL.dR = Math.max(L(19) - px(19), L(20) - px(20));
    BL.dTi = L(20) - px(20);
    const {
        dT,
        dN,
        dF,
        dB,
        dR,
        dTi
    } = BL;
    BL.label = 84 * u + a * dT;
    BL.code = BL.label + 44 * u + dc * dT;
    BL.sub = BL.code + 24 * u + a * dN;
    BL.pubPill = 32 * u + dB;
    BL.pubSub = 70 * u + BL.pubPill + 32 * u + a * dN;
    BL.players = 24 * u + dl * dN + a * dT;
    BL.rule = 12 * u + dc * dT;
    BL.head = BL.rule + 24 * u + a * dT;
    BL.rows = BL.head + 6 * u + dc * dT;
    BL.note = BL.head + 34 * u + dc * dT + a * dN;
    BL.nameAt = 16 * u + a * dF;
    BL.lineAt = BL.nameAt + 17 * u + dc * dF + a * dT;
    BL.rowH = BL.lineAt + 3 * u + dc * dT;
    BL.pillH = 28 * u + dB;
    BL.linkH = 38 * u + 0.5 * dB;

    BL.needL = BL.sub + BL.players + BL.rows + FR_MAX * BL.rowH + 6 * u + BL.linkH + 14 * u;
    BL.title = 40 * u + a * Math.max(dTi, dT);
    BL.urH = 26 * u + dB;
    BL.setTop = BL.title + 16 * u + dc * dTi;
    BL.setRowH = 34 * u + dR;
    BL.rowPx = L(20);
    BL.setBase = 7 * u + 0.36 * dR;
    BL.needR = BL.setTop + ROW_N * BL.setRowH + 4 * u + NOTE_PX * (1.2 + a) + 8 * u;
}




const CROWN_TOP = HIP_STAND - SPINE - HEAD_D - HEAD_R - 26 - 38 - 10;


const _ik = {
    mx: 0,
    my: 0,
    ex: 0,
    ey: 0
};
const _pt = {
    x: 0,
    y: 0
};



const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);

function sstep(a, b, v) {
    if (b <= a) return v >= b ? 1 : 0;
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
}
const ez = (k, dt) => (dt > 0 ? 1 - Math.exp(-k * dt) : 0);

function ik2(ax, ay, bx, by, l1, l2, side, out) {
    let dx = bx - ax,
        dy = by - ay;
    let d = Math.hypot(dx, dy);
    const maxD = (l1 + l2) * 0.999;
    const minD = Math.abs(l1 - l2) * 1.001 + 1e-4;
    if (d < 1e-6) {
        dx = 0;
        dy = minD;
        d = minD;
    } else if (d > maxD) {
        const k = maxD / d;
        dx *= k;
        dy *= k;
        d = maxD;
    } else if (d < minD) {
        const k = minD / d;
        dx *= k;
        dy *= k;
        d = minD;
    }
    bx = ax + dx;
    by = ay + dy;
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h2 = l1 * l1 - a * a;
    const h = h2 > 0 ? Math.sqrt(h2) : 0;
    const ux = dx / d,
        uy = dy / d;
    out.mx = ax + ux * a - uy * h * side;
    out.my = ay + uy * a + ux * h * side;
    out.ex = bx;
    out.ey = by;
}

function rr(ctx, x, y, w, h, r) {
    const rad = Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
}

function txt(ctx, s, x, y, font, fill, align, spacing, maxW) {
    if (!s) return;
    ctx.font = font;
    ctx.fillStyle = fill;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    const sp = spacing !== undefined && 'letterSpacing' in ctx;
    if (sp) ctx.letterSpacing = spacing;


    if (sp && maxW > 0) closeTrack(ctx, s, spacing, maxW);
    if (maxW > 0) ctx.fillText(s, x, y, maxW);
    else ctx.fillText(s, x, y);
    if (sp) ctx.letterSpacing = SP_OFF;
}


function closeTrack(ctx, s, spacing, maxW) {
    if (typeof ctx.measureText !== 'function') return;
    const m1 = ctx.measureText(s);
    if (!m1 || !(m1.width > maxW)) return;
    ctx.letterSpacing = SP_OFF;
    const m0 = ctx.measureText(s);
    const px = parseFloat(spacing) || 0;
    if (m0 && m0.width < maxW && m1.width > m0.width && px > 0) ctx.letterSpacing = (px * (maxW - m0.width) / (m1.width - m0.width)).toFixed(2) + 'px';
}

function tw(ctx, s, font, spacing) {
    if (!s) return 0;
    ctx.font = font;
    const sp = spacing !== undefined && 'letterSpacing' in ctx;
    if (sp) ctx.letterSpacing = spacing;
    let w = 0;
    if (typeof ctx.measureText === 'function') {
        const m = ctx.measureText(s);
        if (m && typeof m.width === 'number' && isFinite(m.width)) w = m.width;
    }
    if (sp) ctx.letterSpacing = SP_OFF;
    return w > 0 ? w : s.length * 11;
}


let _gctx = null,
    _gWall = null,
    _gFloor = null,
    _gLamp = null,
    _gVig = null;

function buildGrads(ctx) {
    if (_gctx === ctx) return;
    _gctx = ctx;
    _gWall = C_WALL_LO;
    _gFloor = C_FLOOR;
    _gLamp = null;
    _gVig = null;
    try {
        if (typeof ctx.createLinearGradient === 'function') {
            const g = ctx.createLinearGradient(0, 0, 0, WALL_Y);
            g.addColorStop(0, C_WALL_LO);
            g.addColorStop(0.68, C_WALL_HI);
            g.addColorStop(1, '#2b1f28');
            _gWall = g;
            const f = ctx.createLinearGradient(0, WALL_Y, 0, SH);
            f.addColorStop(0, C_FLOOR_HI);
            f.addColorStop(0.45, C_FLOOR);
            f.addColorStop(1, '#0c090c');
            _gFloor = f;
        }
    } catch (e) {
        _gWall = C_WALL_LO;
        _gFloor = C_FLOOR;
    }
    try {
        if (typeof ctx.createRadialGradient === 'function') {
            const l = ctx.createRadialGradient(160, 400, 20, 160, 400, 560);
            l.addColorStop(0, 'rgba(255,186,110,0.20)');
            l.addColorStop(0.45, 'rgba(255,160,90,0.07)');
            l.addColorStop(1, 'rgba(255,150,80,0)');
            _gLamp = l;
            const v = ctx.createRadialGradient(960, 620, 260, 960, 620, 1180);
            v.addColorStop(0, 'rgba(0,0,0,0)');
            v.addColorStop(1, 'rgba(0,0,0,0.62)');
            _gVig = v;
        }
    } catch (e) {
        _gLamp = null;
        _gVig = null;
    }
}


function memberBySlot(members, slot) {
    if (!members) return null;
    for (let i = 0; i < members.length; i++) {
        const m = members[i];
        if (m && m.slot === slot) return m;
    }
    return null;
}

function colourTaken(members, slot, c) {
    if (!members) return false;
    for (let i = 0; i < members.length; i++) {
        const m = members[i];
        if (!m || m.slot === slot) continue;
        if (num(m.colour, -1) === c) return true;
    }
    return false;
}

function ringFor(teams, team) {
    if (!teams) return FFA_RING;
    return TEAM_RING[team === 1 ? 1 : 0];
}


function layout(meta, members, teams) {
    const maxP = clamp(Math.round(num(meta && meta.maxPlayers, 0)) ||
        (members ? members.length : 2) || 2, 2, 6);
    if (teams) {
        const per = clamp(Math.ceil(maxP / 2), 1, 3);
        const wI = ARM_W * 2 + per * SEAT_W;
        COUCH[0].on = true;
        COUCH[0].seats = per;
        COUCH[0].team = 0;
        COUCH[0].x0 = 520 - wI / 2;
        COUCH[0].x1 = 520 + wI / 2;
        COUCH[1].on = true;
        COUCH[1].seats = per;
        COUCH[1].team = 1;
        COUCH[1].x0 = 1400 - wI / 2;
        COUCH[1].x1 = 1400 + wI / 2;
    } else {
        const wI = ARM_W * 2 + maxP * SEAT_W;
        COUCH[0].on = true;
        COUCH[0].seats = maxP;
        COUCH[0].team = -1;
        COUCH[0].x0 = 960 - wI / 2;
        COUCH[0].x1 = 960 + wI / 2;
        COUCH[1].on = false;
        COUCH[1].seats = 0;
    }

    for (let s = 0; s < 8; s++)
        if (!SLOT_ON[s]) SLOT_TX[s] = SLOT_TX[s] || 960;
    if (teams) {
        for (let t = 0; t < 2; t++) {
            const c = COUCH[t];
            let k = 0;
            for (let s = 0; s < 8; s++) {
                if (!SLOT_ON[s]) continue;
                if ((SLOT_TEAM[s] === 1 ? 1 : 0) !== t) continue;
                const i = Math.min(k, c.seats - 1);
                SLOT_TX[s] = c.x0 + ARM_W + (i + 0.5) * ((c.x1 - c.x0 - ARM_W * 2) / c.seats);
                k++;
            }
        }
    } else {


        const c = COUCH[0];
        const step = (c.x1 - c.x0 - ARM_W * 2) / c.seats;
        let k = 0;
        for (let s = 0; s < 8; s++) {
            if (!SLOT_ON[s]) continue;
            const i = Math.min(k, c.seats - 1);
            SLOT_TX[s] = c.x0 + ARM_W + (i + 0.5) * step;
            k++;
        }
    }
}


function spawnAnim(slot, out, x, colour, name, av, ready, host) {
    let a = null;
    for (let i = 0; i < ANIM_N; i++) {
        if (!ANIMS[i].on) {
            a = ANIMS[i];
            break;
        }
        if (ANIMS[i].slot === slot && ANIMS[i].out === out) {
            a = ANIMS[i];
            break;
        }
    }
    if (!a) a = ANIMS[0];
    a.on = true;
    a.out = out;
    a.t = 0;
    a.slot = slot;
    a.colour = colour;
    a.name = name;
    a.av = av;
    a.ready = ready;
    a.host = host;
    const edge = x < 960 ? SX0 - 170 : SX1 + 170;
    if (out) {
        a.dur = 1.05;
        a.fromX = x;
        a.toX = edge;
    } else {
        a.dur = 1.20;
        a.fromX = edge;
        a.toX = x;
    }
}

function animFor(slot, out) {
    for (let i = 0; i < ANIM_N; i++) {
        const a = ANIMS[i];
        if (a.on && a.slot === slot && a.out === out) return a;
    }
    return null;
}



function fit(game) {
    const view = (game && game.view) || {
        w: 1920,
        h: 1080
    };
    const w = view.w || 1920,
        h = view.h || 1080;
    if (w !== W || h !== H) {
        W = w;
        H = h;
        S.chipDirty = true;
    }
    SCENE_K = W * SH >= H * SW ? H / SH : W / SW;
    OX = (W - SW * SCENE_K) / 2;
    OY = (H - SH * SCENE_K) / 2;
    SX0 = -OX / SCENE_K;
    SX1 = (W - OX) / SCENE_K;
    SY0 = -OY / SCENE_K;
    SY1 = (H - OY) / SCENE_K;



    const sf = (game && game.safe) || {};
    BAR_Y = H - BAR_H - (sf.bottom || 0);
    UK = W >= 1600 ? 1 : 0.85;
    boardFonts(game);
    const m = 40 * UK;

    let bh = BOARD_H * UK;
    LB.w = 500 * UK;
    LB.x = m + (sf.left || 0);
    RB.w = 540 * UK;
    RB.x = W - m - RB.w - (sf.right || 0);



    LB.y = clearAdTop(game, 30 * UK, LB.x, LB.x + LB.w, 10 * UK);
    RB.y = clearAdTop(game, 30 * UK, RB.x, RB.x + RB.w, 10 * UK);
    const top = Math.max(LB.y, RB.y);
    if (top > 30 * UK) bh = Math.min(bh, Math.max(BOARD_H * UK * 0.6, vy(CROWN_TOP) - 6 * UK - top));
    const room = Math.max(0, vy(CROWN_TOP) - 6 * UK - (top + bh));
    const grow = Math.min(room, Math.max(0, BL.needL - bh, BL.needR - bh));
    LB.h = bh + grow;
    RB.h = bh + grow;

    BACK_Y = clearAdTop(game, 46 * UK - 16, W / 2 - 220, W / 2 + 220, 6) + 16;



    const short = Math.max(0, BL.needR - RB.h);
    BL.setPitch = Math.max(Math.min(BL.setRowH, Math.ceil(BL.rowPx * 1.3)), BL.setRowH - short / ROW_N);

    BL.apart = 2 / Math.max(0.05, cssScale(game));

    const gap = RB.x - (LB.x + LB.w);
    FEED.w = clamp(gap - 32, 240, 560);
    FEED.x = LB.x + LB.w + (gap - FEED.w) / 2;

    FEED.y = Math.max(204, BACK_Y + 30, clearAdTop(game, 136, W / 2 - 300, W / 2 + 300, 8) + 68);
}

const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

export const lobbyScreen = {
    enter(game) {
        fit(game);
        S.t = 0;
        S.focus = 0;
        S.readyFocus = true;
        S.nFoci = 0;
        S.zone = 0;
        S.row = 0;
        S.repX.dir = 0;
        S.repX.timer = 0;
        S.repY.dir = 0;
        S.repY.timer = 0;
        S.pendColour = -1;
        S.pendColourT = 0;
        S.pendTeam = -1;
        S.pendTeamT = 0;
        S.pendReady = -1;
        S.pendReadyT = 0;
        S.msg = '';
        S.msgT = 0;
        S.msgBad = false;
        S.chipDirty = true;
        S.ok = false;
        S.mySlot = -1;
        S.sipperSlot = -1;
        S.graceT = 0.2;
        S.pendMeta = null;
        S.pendKey = '';
        S.pendMetaT = 0;
        S.metaSendT = -1;
        S.fitSent = '';
        S.sideSent = '';
        S.metaRef = null;
        S.shownRef = null;
        S.prop = null;
        S.propRow = -1;
        S.propT = 0;
        S.modsOpen = false;
        S.modSel = 0;
        S.kickSlot = -1;
        S.kickT = 0;
        S.frT = 0;
        S.sugT = 0;
        S.startAt = 0;

        const net = game && game.net;
        S.errSeen = net && net.lobbyErr ? num(net.lobbyErr.at, 0) : 0;
        S.sugSeen = newestSugAt(net && net.roomState);
        for (let i = 0; i < ROW_N; i++) {
            ROW_SIG[i] = '';
            ROW_PULSE[i] = 0;
            ROW_SUG_SLOT[i] = -1;
        }
        for (let i = 0; i < 8; i++) {
            SLOT_ON[i] = 0;
            SLOT_NAME[i] = '';
            SLOT_AV[i] = '';
            SLOT_READY[i] = 0;
            SLOT_HOST[i] = 0;
            SLOT_COLOUR[i] = i & 7;
            SLOT_TEAM[i] = 0;
            SLOT_X[i] = 960;
            SLOT_TX[i] = 960;
            SLOT_NEW[i] = 0;
            SLOT_PID[i] = '';
            SLOT_ADDED[i] = 0;
            SLOT_FRIEND[i] = 0;
            SLOT_PARTY[i] = 0;
            TAG_A[i] = 0;
        }
        for (let i = 0; i < ANIM_N; i++) ANIMS[i].on = false;

        this.update(game);
    },

    update(game) {
        fit(game);
        syncLang();
        const time = game && game.time;
        const dt = clamp(num(time && time.realDt, 1 / 60), 0, 1 / 15);
        S.t += dt;
        if (S.graceT > 0) S.graceT -= dt;
        if (S.msgT > 0) {
            S.msgT -= dt;
            if (S.msgT <= 0) {
                S.msg = '';
                S.msgUp = '';
            }
        }
        if (S.pendColour >= 0) S.pendColourT += dt;
        if (S.pendTeam >= 0) S.pendTeamT += dt;
        if (S.pendReady >= 0) S.pendReadyT += dt;
        if (S.kickT > 0) {
            S.kickT -= dt;
            if (S.kickT <= 0) S.kickSlot = -1;
        }
        for (let i = 0; i < ROW_N; i++)
            if (ROW_PULSE[i] > 0) ROW_PULSE[i] = Math.max(0, ROW_PULSE[i] - dt);


        for (let i = 0; i < ANIM_N; i++) {
            const a = ANIMS[i];
            if (!a.on) continue;
            a.t += dt;
            if (a.t >= a.dur) a.on = false;
        }

        const net = game && game.net;
        const rs = net && net.roomState;
        const members = rs && Array.isArray(rs.members) ? rs.members : null;
        const meta = (rs && rs.meta) || null;




        S.netStr = netLine(net);
        S.backStr = BACK_HINT();

        if (!rs || !members) {


            S.ok = false;
            if (S.nFoci !== 1) {
                S.nFoci = 1;
                S.chipDirty = true;
            }
            S.foci[0] = F_LEAVE;
            S.focus = 0;
            S.zone = 0;
            if (S.codeStr !== '') {
                S.codeStr = '';
                S.codeLine = '';
                S.chipDirty = true;
            }
            if (S.roomName !== '' || !S.roomNameUp) {
                S.roomName = '';
                S.roomNameUp = upper(tr('WAITING ROOM'));
            }
            S.subStr = tr('connecting to the room…');
            S.playersStr = '';
            S.hintStr = HINT_WAIT();
            S.isHost = false;
            S.canStart = false;
            S.canEdit = false;
            S.canSuggest = false;
            S.chatOn = false;
            S.ur = false;
            S.nMembers = 0;
            S.modsOpen = false;
            S.pendMeta = null;
            S.prop = null;
            S.propRow = -1;
            FR_N = 0;
            EMPTY_N = 0;
            S.frNote = '';
            S.frRight = '';

            readInputMinimal(game, net);
            easeSeats(dt);
            return;
        }
        S.ok = true;



        const editable = !!(net && net.rmetaCap) && customRoom(meta);
        tickPendMeta(net, meta, dt);
        const shown = S.pendMeta || meta;
        const teams = shown && shown.mode === 'teams';
        S.teams = !!teams;
        S.mySlot = Math.round(num(rs.mySlot, -1));


        for (let s = 0; s < 8; s++) {
            SLOT_SEEN[s] = 0;
            SLOT_NEW[s] = 0;
        }
        for (let i = 0; i < members.length; i++) {
            const m = members[i];
            if (!m) continue;
            const s = Math.round(num(m.slot, -1));
            if (s < 0 || s > 7) continue;
            SLOT_SEEN[s] = 1;
            const wasOn = SLOT_ON[s] === 1;
            SLOT_COLOUR[s] = clamp(Math.round(num(m.colour, s & 7)), 0, 7);
            SLOT_TEAM[s] = num(m.team, 0) === 1 ? 1 : 0;
            SLOT_READY[s] = m.ready ? 1 : 0;
            SLOT_HOST[s] = m.host ? 1 : 0;
            const nm = typeof m.name === 'string' && m.name ? m.name : 'BLOB';
            if (SLOT_NAME[s] !== nm) {
                SLOT_NAME[s] = nm;
                S.chipDirty = true;
            }
            if (m.av !== SLOT_AV[s]) SLOT_AV[s] = cleanAvatar(m.av);
            SLOT_ON[s] = 1;
            if (!wasOn) SLOT_NEW[s] = 1;
            slotSocial(s, m);
        }
        for (let s = 0; s < 8; s++) {
            if (SLOT_ON[s] === 1 && SLOT_SEEN[s] === 0) {
                SLOT_ON[s] = 0;
                if (S.kickSlot === s) {
                    S.kickSlot = -1;
                    S.kickT = 0;
                }
                spawnAnim(s, true, SLOT_X[s], SLOT_COLOUR[s], SLOT_NAME[s], SLOT_AV[s],
                    SLOT_READY[s] === 1, SLOT_HOST[s] === 1);
            }
        }



        layout(shown, members, teams);
        for (let s = 0; s < 8; s++) {
            if (!SLOT_NEW[s]) continue;
            SLOT_NEW[s] = 0;
            SLOT_X[s] = SLOT_TX[s];
            spawnAnim(s, false, SLOT_TX[s], SLOT_COLOUR[s], SLOT_NAME[s], SLOT_AV[s],
                SLOT_READY[s] === 1, SLOT_HOST[s] === 1);
        }
        easeSeats(dt);


        const me = memberBySlot(members, S.mySlot);
        if (me) {
            if (S.pendColour >= 0 &&
                (num(me.colour, -1) === S.pendColour || S.pendColourT > 1.8)) {
                S.pendColour = -1;
                S.pendColourT = 0;
            }
            if (S.pendTeam >= 0 &&
                ((num(me.team, 0) === 1 ? 1 : 0) === S.pendTeam || S.pendTeamT > 1.8)) {
                S.pendTeam = -1;
                S.pendTeamT = 0;
            }
            if (S.pendReady >= 0 &&
                ((me.ready ? 1 : 0) === S.pendReady || S.pendReadyT > 1.8)) {
                S.pendReady = -1;
                S.pendReadyT = 0;
            }

            if (S.mySlot >= 0 && S.mySlot < 8 && SLOT_ON[S.mySlot]) {
                if (S.pendColour >= 0) SLOT_COLOUR[S.mySlot] = S.pendColour;
                if (S.pendTeam >= 0) SLOT_TEAM[S.mySlot] = S.pendTeam;
                if (S.pendReady >= 0) SLOT_READY[S.mySlot] = S.pendReady;
            }
        }


        S.isHost = !!(me && me.host) || (S.mySlot === 0 && !me);
        S.public = !(shown && shown.public === false);
        S.nMembers = members.length;
        S.maxP = clamp(Math.round(num(shown && shown.maxPlayers, 0)) || members.length || 2, 2, 6);
        let allReady = members.length > 0;
        for (let i = 0; i < members.length; i++) {
            const m = members[i];
            const rdy = (m && m.slot === S.mySlot && S.pendReady >= 0) ?
                S.pendReady === 1 : !!(m && m.ready);
            if (!rdy) {
                allReady = false;
                break;
            }
        }
        S.canStart = S.isHost && members.length >= 2 && allReady;
        S.canEdit = S.isHost && editable;
        S.canSuggest = !S.isHost && editable;
        S.ur = !!(meta && meta.ur);
        S.partyLock = partyRoomHere(members);
        keepPartySide(net, rs, members, me);
        keepPartyFit(meta);
        if (!S.canSuggest) {
            S.prop = null;
            S.propRow = -1;
        }
        try {
            S.chatOn = chatLive(game);
        } catch (e) {
            S.chatOn = false;
        }


        let best = -1,
            bestV = -1;
        for (let s = 0; s < 8; s++) {
            if (!SLOT_ON[s]) continue;
            const v = Math.abs(Math.sin(SEAT_JIT[s * 4 + 2] * 3.7 + s));
            if (v > bestV) {
                bestV = v;
                best = s;
            }
        }
        S.sipperSlot = best;


        const lv = levelNow();
        if (lv !== S.mapLv) {
            S.mapLv = lv;
            buildMapList(lv);
            S.shownRef = null;
        }
        emptySeats(teams);
        buildRows(game, meta, shown, members);
        S.sugT -= dt;
        if (S.sugT <= 0 || newestSugAt(rs) > S.sugSeen) {
            S.sugT = SUG_EVERY_S;
            buildSugs(rs, meta, members);
            hearSugs(game, rs);
        }
        S.frT -= dt;
        if (S.frT <= 0) {
            S.frT = FR_EVERY_S;
            buildFriends(rs);
        }
        takeLobbyErr(net);
        tickProp(net, meta, dt);


        let n = 0;
        S.foci[n++] = F_COLOUR;
        if (teams) S.foci[n++] = F_TEAM;
        S.foci[n++] = F_READY;
        if (S.isHost) S.foci[n++] = F_START;
        if (S.chatOn) S.foci[n++] = F_CHAT;
        S.foci[n++] = F_LEAVE;
        if (S.ok) S.foci[n++] = F_LINK;
        if (n !== S.nFoci) {
            S.nFoci = n;
            S.chipDirty = true;
        }


        if (S.readyFocus) {
            S.readyFocus = false;
            S.focus = S.foci.indexOf(F_READY);
        }
        if (S.focus >= S.nFoci) S.focus = S.nFoci - 1;
        if (S.focus < 0) S.focus = 0;


        handleInput(game, net, rs, members, me, teams);


        rebuildStrings(rs, shown, members, me, teams);


        buildAdvice(customRoom(meta) ? shown : null, members, S.mySlot, !(game.res && game.res.tier === 2 && arenaOn()));


        S.tagHover = hoverIdx(game, 'lobbytag');

        if (ADV.who && S.isHost && S.advRoom !== S.codeStr) {
            S.advRoom = S.codeStr;
            try {
                track('room_advice', {
                    g: ADV.grade,
                    seats: ADV.seats ? 1 : 0,
                    rounds: ADV.rounds ? 1 : 0,
                    n: S.maxP
                });
            } catch (e) {}
        }


        const far = S.codeStr && S.farRoom !== S.codeStr ? farArea(game, S.codeStr) : null;
        if (S.codeStr && S.farRoom !== S.codeStr) S.farRoom = S.codeStr;
        if (far) {
            toast(tr(FAR_ROOM, {
                area: tr(far.label)
            }), 'warn');
            S.msgT = 6;
        }
        if (ADV.tip && S.tipRoom !== S.codeStr && !(S.msgT > 0 && S.msgBad === 'warn')) {
            S.tipRoom = S.codeStr;
            toast(ADV.who + ' · ' + ADV.tip);
            S.msgT = 6;
        }
    },









    room(game) {
        const rs = game && game.net && game.net.roomState;
        if (!rs || !Array.isArray(rs.members) || !customRoom(rs.meta)) return null;
        fit(game);
        const r = AD_ROOM;
        r.w = W;
        r.h = H;
        r.safe = (game && game.safe) || AD_NO_SAFE;
        const m = 16 * UK;
        AD_BOX.x0 = LB.x + LB.w + m;
        AD_BOX.x1 = RB.x - m;
        AD_BOX.y0 = 58 * UK;
        AD_BOX.y1 = FEED.y - 4;
        return r;
    },







    adCovered() {
        return S.modsOpen || (S.startAt > 0 && nowMs() - S.startAt < AD_START_S * 1000);
    },


    _adGeometry() {
        const c = (b) => ({
            x: b.x,
            y: b.y,
            w: b.w,
            h: b.h
        });
        return {
            lb: c(LB),
            rb: c(RB),
            feedY: FEED.y,
            box: { ...AD_BOX
            },
            uk: UK
        };
    },

    render(game, ctx) {
        if (!ctx || typeof ctx.fillRect !== 'function') return;
        fit(game);
        _game = game;
        buildGrads(ctx);
        const t = S.t;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.textBaseline = 'alphabetic';


        ctx.save();
        if (OX || OY) ctx.translate(OX, OY);
        if (SCENE_K !== 1) ctx.scale(SCENE_K, SCENE_K);
        drawRoom(ctx, t);
        drawRug(ctx, t);
        drawLamp(ctx, t);
        drawSideTable(ctx, t);
        for (let c = 0; c < 2; c++)
            if (COUCH[c].on) drawCouch(ctx, COUCH[c], t);
        drawSitters(ctx, t);
        drawTags(ctx, t);
        drawLampGlow(ctx, t);
        ctx.restore();


        drawSeatActions(ctx, t);
        drawRoomBoard(ctx, t);
        drawSettingsBoard(ctx, t);

        setChatGap(LB.x + LB.w, RB.x, Math.min(LB.y, RB.y), Math.max(LB.y + LB.h, RB.y + RB.h));
        txt(ctx, S.backStr, W / 2, BACK_Y, F_HINT, C_FAINT, 'center', SP_MID, Math.max(120, RB.x - LB.x - LB.w - 24));
        try {
            renderLobbyChat(game, ctx, t, headAt, inkOf, FEED);
        } catch (e) {}
        drawBar(ctx, t);
        drawToast(ctx, t);
        if (S.modsOpen) drawModsGrid(ctx, t);

        ctx.restore();
    },
};


function customRoom(meta) {
    return !!meta && !meta.ltm && !meta.sandbox && !meta.pq;
}

function levelNow() {
    try {
        return menuLevel();
    } catch (e) {
        return 1;
    }
}

function sfx(game, name, opt) {
    try {
        if (game && game.audio && game.audio.sfx) game.audio.sfx(name, opt);
    } catch (e) {}
}


function slotSocial(s, m) {
    const pid = typeof m.pid === 'string' ? m.pid : '';
    SLOT_PID[s] = pid;
    SLOT_ADDED[s] = m.added ? 1 : 0;
    let fr = 0,
        pa = 0;
    if (pid && pid !== social.pid) {
        try {
            fr = social.fr.has(pid) ? 1 : 0;
            const p = social.party;
            if (p && Array.isArray(p.mem))
                for (let i = 0; i < p.mem.length; i++)
                    if (p.mem[i] && p.mem[i].pid === pid) pa = 1;
        } catch (e) {
            fr = 0;
            pa = 0;
        }
    }
    SLOT_FRIEND[s] = fr;
    SLOT_PARTY[s] = pa;
}

function inRoom(pid) {
    for (let s = 0; s < 8; s++)
        if (SLOT_ON[s] && SLOT_PID[s] === pid) return true;
    return false;
}


function emptySeats(teams) {
    EMPTY_N = 0;
    let free = S.maxP - S.nMembers;
    for (let c = 0; c < 2 && free > 0; c++) {
        const co = COUCH[c];
        if (!co.on || co.seats <= 0) continue;
        let k = 0;
        for (let s = 0; s < 8; s++)
            if (SLOT_ON[s] && (!teams || (SLOT_TEAM[s] === 1 ? 1 : 0) === c)) k++;
        const step = (co.x1 - co.x0 - ARM_W * 2) / co.seats;
        for (let i = k; i < co.seats && free > 0 && EMPTY_N < 6; i++) {
            EMPTY_X[EMPTY_N] = co.x0 + ARM_W + (i + 0.5) * step;
            EMPTY_TEAM[EMPTY_N] = teams ? c : -1;
            EMPTY_N++;
            free--;
        }
    }
}


function buildMapList(lv) {
    if (!(lv >= SOCIAL_CV)) {
        MAP_LIST = [-1];
        return;
    }
    let pool = [];
    try {
        pool = unshelvedPool(rotationPool(rotationSize(lv, MAPS.length), mapsOff(lv)));
    } catch (e) {
        pool = [];
    }
    MAP_LIST = [-1].concat(pool);
}


function cloneMeta(m) {
    const src = m || {};
    const max = clamp(Math.round(num(src.maxPlayers, 2)), 2, 6);
    const out = {
        name: typeof src.name === 'string' && src.name ? src.name : 'room',
        maxPlayers: max,
        mode: src.mode === 'teams' ? 'teams' : 'ffa',
        rounds: clampRounds(num(src.rounds, isFirstTo(src) ? FIRST_DEFAULT : 5), isFirstTo(src), max),
        pickCount: clamp(Math.round(num(src.pickCount, 5)), PICKS_MIN, PICKS_MAX),
        ppr: clamp(Math.round(num(src.ppr, 1)), PPR_MIN, PPR_MAX),
        mods: {},
        public: src.public !== false,
    };
    if (src.mods)
        for (let i = 0; i < MOD_N; i++)
            if (src.mods[MOD_KEYS[i]] === true) out.mods[MOD_KEYS[i]] = true;
    if (Number.isInteger(src.map) && src.map >= 0) out.map = src.map;
    if (isFirstTo(src)) out.win = WIN_FIRST;
    return out;
}

function modCount(m) {
    let n = 0;
    if (m && m.mods)
        for (let i = 0; i < MOD_N; i++)
            if (m.mods[MOD_KEYS[i]] === true) n++;
    return n;
}


function valueOf(m, row) {
    if (!m) return null;
    switch (row) {
        case R_MODE:
            return m.mode === 'teams' ? 'teams' : 'ffa';
        case R_SEATS:
            return Math.round(num(m.maxPlayers, 2));
        case R_WIN:
            return isFirstTo(m) ? 'first' : 'most';
        case R_ROUNDS:
            return Math.round(num(m.rounds, 5));
        case R_PPR:
            return Math.round(num(m.ppr, 1)) || 1;
        case R_PICKS:
            return Math.round(num(m.pickCount, 5));
        case R_MAP:
            return Number.isInteger(m.map) && m.map >= 0 ? m.map : -1;
        case R_MODS:
            return modCount(m);
        case R_VIS:
            return m.public !== false;
        default:
            return null;
    }
}


function valueText(row, v, m) {
    switch (row) {
        case R_MODE:
            return v === 'teams' ? tr('TEAMS') : tr('FREE FOR ALL');
        case R_WIN:
            return v === 'first' ? tr('FIRST TO') : tr('MOST WINS');
        case R_MAP:
            return v >= 0 && MAPS[v] ? upper(tr(String(MAPS[v].name || ''))) : tr('RANDOM');
        case R_MODS:
            {
                if (!v) return tr('NONE');
                if (v === 1 && m && m.mods) {
                    for (let i = 0; i < MOD_N; i++)
                        if (m.mods[MOD_KEYS[i]] === true) return MOD_NAMES[i];
                }
                return tr('{n} ON', {
                    n: v
                });
            }
        case R_VIS:
            return v ? tr('PUBLIC') : tr('PRIVATE');
        default:
            return String(v);
    }
}


function rowSig(m, row) {
    if (!m) return '';
    if (row !== R_MODS) return String(valueOf(m, row));
    let s = '';
    if (m.mods)
        for (let i = 0; i < MOD_N; i++)
            if (m.mods[MOD_KEYS[i]] === true) s += MOD_KEYS[i] + ',';
    return s;
}



function seatsMin(members) {
    let hi = Math.max(2, partyFloor());
    if (members) {
        for (let i = 0; i < members.length; i++) {
            const m = members[i];
            if (m) hi = Math.max(hi, Math.round(num(m.slot, 0)) + 1);
        }
        hi = Math.max(hi, members.length);
    }
    return clamp(hi, 2, 6);
}


function stepValue(m, row, dir, members) {
    const before = valueOf(m, row);
    switch (row) {
        case R_MODE:
            m.mode = m.mode === 'teams' ? 'ffa' : 'teams';
            break;
        case R_SEATS:
            m.maxPlayers = clamp(m.maxPlayers + dir, seatsMin(members), 6);
            break;
        case R_WIN:
            if (isFirstTo(m)) delete m.win;
            else m.win = WIN_FIRST;
            break;
        case R_ROUNDS:
            m.rounds = clampRounds(m.rounds + dir, isFirstTo(m), m.maxPlayers);
            break;
        case R_PPR:
            m.ppr = clamp(m.ppr + dir, PPR_MIN, PPR_MAX);
            break;
        case R_PICKS:
            m.pickCount = clamp(m.pickCount + dir, PICKS_MIN, PICKS_MAX);
            break;
        case R_MAP:
            {
                const L = MAP_LIST;
                if (L.length < 2) return false;
                let at = L.indexOf(valueOf(m, R_MAP));
                if (at < 0) at = 0;
                const next = L[(at + dir + L.length) % L.length];
                if (next >= 0) m.map = next;
                else delete m.map;
                break;
            }
        case R_VIS:
            m.public = !m.public;
            break;
        default:
            return false;
    }

    m.rounds = clampRounds(m.rounds, isFirstTo(m), m.maxPlayers);
    return valueOf(m, row) !== before;
}


function setValue(m, row, v, members) {
    switch (row) {
        case R_MODE:
            m.mode = v === 'teams' ? 'teams' : 'ffa';
            break;
        case R_SEATS:
            m.maxPlayers = clamp(v | 0, seatsMin(members), 6);
            break;
        case R_WIN:
            if (v === 'first') m.win = WIN_FIRST;
            else delete m.win;
            break;
        case R_ROUNDS:
            m.rounds = v | 0;
            break;
        case R_PPR:
            m.ppr = clamp(v | 0, PPR_MIN, PPR_MAX);
            break;
        case R_PICKS:
            m.pickCount = clamp(v | 0, PICKS_MIN, PICKS_MAX);
            break;
        case R_MAP:
            if (v >= 0 && MAP_LIST.indexOf(v) > 0) m.map = v;
            else delete m.map;
            break;
        case R_VIS:
            m.public = !!v;
            break;
        default:
            break;
    }
    m.rounds = clampRounds(m.rounds, isFirstTo(m), m.maxPlayers);
}


function sugValue(row, v) {
    switch (row) {
        case R_MODE:
            return v === 'teams' || v === 'ffa' ? v : null;
        case R_SEATS:
            return Number.isInteger(v) && v >= 2 && v <= 6 ? v : null;
        case R_WIN:
            return v === 'first' || v === 'most' ? v : null;
        case R_ROUNDS:
            return Number.isInteger(v) && v >= 2 && v <= 50 ? v : null;
        case R_PPR:
            return Number.isInteger(v) && v >= PPR_MIN && v <= PPR_MAX ? v : null;
        case R_PICKS:
            return Number.isInteger(v) && v >= PICKS_MIN && v <= PICKS_MAX ? v : null;
        case R_MAP:
            return Number.isInteger(v) && (v === -1 || MAP_LIST.indexOf(v) > 0) ? v : null;
        case R_VIS:
            return typeof v === 'boolean' ? v : null;
        default:
            return null;
    }
}

function metaSig(m) {
    let s = '';
    for (let r = 0; r < ROW_N; r++) s += rowSig(m, r) + '|';
    return s;
}


function setPendMeta(m, key) {
    S.pendMeta = m;
    S.pendKey = key;
    S.pendMetaT = 0;
    S.metaSendT = META_SEND_S;
}

function tickPendMeta(net, meta, dt) {
    if (!S.pendMeta) return;
    if (S.metaSendT > 0) {

        if (S.repX.dir === 0) S.metaSendT -= dt;
        if (S.metaSendT > 0) return;
        S.metaSendT = -1;
        S.pendMetaT = 0;
        let ok = false;
        try {
            ok = !!(net && typeof net.lobbyMeta === 'function' && net.lobbyMeta(S.pendMeta) !== false);
        } catch (e) {
            ok = false;
        }
        if (!ok) {
            S.pendMeta = null;
            return;
        }
        track('so_lobby_set', {
            k: S.pendKey || ''
        });
        return;
    }
    S.pendMetaT += dt;
    if (S.pendMetaT > META_PEND_S || (meta && metaSig(meta) === metaSig(S.pendMeta))) S.pendMeta = null;
}




const roomKey = (rs) => 'room:' + (rs && rs.code ? String(rs.code) : '');


function partyFloor() {
    if (!S.partyLock) return 0;
    let p = null;
    try {
        p = partyNow();
    } catch (e) {
        p = null;
    }
    return p ? p.mem.length : 0;
}


function partyFloorAt(m) {
    const f = partyFloor();
    return f > 2 && !!m && Math.round(num(m.maxPlayers, 2)) <= f;
}


function partyRoomHere(members) {
    let p = null;
    try {
        p = partyNow();
    } catch (e) {
        p = null;
    }
    if (!p || !members) return false;
    for (let i = 0; i < members.length; i++) {
        const m = members[i];
        if (m && m.host && m.pid && m.pid === p.lead) return true;
    }
    return false;
}






function partySide(members) {
    if (!S.partyLock || !S.teams || !members) return -1;
    let p = null;
    try {
        p = partyNow();
    } catch (e) {
        p = null;
    }
    if (!p || p.mem.length > 3) return -1;
    for (let i = 0; i < members.length; i++) {
        const m = members[i];
        if (m && m.pid === p.lead) return num(m.team, 0) === 1 ? 1 : 0;
    }
    return -1;
}







function keepPartySide(net, rs, members, me) {
    if (!me || S.isHost) return;
    const key = roomKey(rs);
    if (S.sideSent === key) return;
    const want = partySide(members);
    if (want < 0) return;
    S.sideSent = key;
    const mine = S.pendTeam >= 0 ? S.pendTeam : (num(me.team, 0) === 1 ? 1 : 0);
    if (mine === want) return;
    let on = 0;
    for (let i = 0; i < members.length; i++)
        if (members[i] && (num(members[i].team, 0) === 1 ? 1 : 0) === want) on++;
    if (on >= Math.floor(S.maxP / 2)) return;
    teamTo(net, members, me, want);
    track('so_party_side', {});
}






function keepPartyFit(meta) {
    if (!S.partyLock || !S.canEdit || !meta || S.pendMeta) return;
    const n = partyFloor();
    if (!n || num(meta.maxPlayers, 0) >= n) return;
    const key = String(n);
    if (S.fitSent === key) return;
    S.fitSent = key;
    const m = partyFitMeta(cloneMeta(meta));
    m.rounds = clampRounds(m.rounds, isFirstTo(m), m.maxPlayers);
    setPendMeta(m, 'party');
}


function rowStep(game, net, rs, members, row, dir) {
    if (row === R_MODS || !ROW_EDIT[row]) return;

    if (row === R_SEATS && dir < 0) {
        const at = S.canEdit ? S.pendMeta || rs.meta : (S.prop && S.propRow === row ? S.prop : rs.meta);
        if (partyFloorAt(at)) {
            toast(tr('LOCKED FOR YOUR PARTY'), true);
            return;
        }
    }
    if (S.canEdit) {
        const m = cloneMeta(S.pendMeta || rs.meta);
        if (stepValue(m, row, dir, members)) setPendMeta(m, ROW_KEY[row]);
    } else if (S.canSuggest) {
        const base = S.prop && S.propRow === row ? S.prop : cloneMeta(rs.meta);
        if (!stepValue(base, row, dir, members)) return;
        S.prop = base;
        S.propRow = row;
        S.propT = PROP_SEND_S;
        S.propStr = valueText(row, valueOf(base, row), base);
    }
}


function rowPress(game, net, rs, members, row) {
    if (row === R_MODS) {
        openGrid();
        return;
    }
    if (S.canEdit && ROW_SUG_SLOT[row] >= 0) {
        takeSug(rs, members, row);
        return;
    }
    if (S.canSuggest && S.propRow === row) {
        S.propT = 0;
        return;
    }
    rowStep(game, net, rs, members, row, 1);
}


function tickProp(net, meta, dt) {
    if (!S.prop) return;
    if (S.repX.dir === 0) S.propT -= dt;
    if (S.propT > 0) return;
    const row = S.propRow;
    const v = valueOf(S.prop, row);
    S.prop = null;
    S.propRow = -1;
    if (!meta || v === valueOf(meta, row)) return;
    let ok = false;
    try {
        ok = !!(net && typeof net.lobbySuggest === 'function' && net.lobbySuggest(ROW_KEY[row], v) !== false);
    } catch (e) {
        ok = false;
    }
    if (ok) {
        track('so_lobby_sug', {
            k: ROW_KEY[row]
        });
        toast(tr('SUGGESTED TO THE HOST'), false);
    }
}


function takeSug(rs, members, row) {
    if (!S.canEdit || ROW_SUG_SLOT[row] < 0) return;
    if (row === R_MODS) {
        const i = ROW_SUG_MOD[row];
        if (i >= 0) hostToggleMod(rs, i, MOD_SUG_V[i] === 1);
        return;
    }
    const m = cloneMeta(S.pendMeta || rs.meta);
    setValue(m, row, ROW_SUG_V[row], members);
    setPendMeta(m, ROW_KEY[row]);
    track('so_lobby_take', {
        k: ROW_KEY[row]
    });
}


function hostToggleMod(rs, i, want) {
    const m = cloneMeta(S.pendMeta || rs.meta);
    const k = MOD_KEYS[i];
    const on = want === undefined ? !m.mods[k] : !!want;
    if (!!m.mods[k] === on) return;
    if (!on) delete m.mods[k];
    else {
        m.mods[k] = true;
        let off = '';
        for (let j = 0; j < MOD_N; j++) {
            const o = MOD_KEYS[j];
            if (o !== k && m.mods[o] && modsClash(k, o)) {
                delete m.mods[o];
                off = off ? off + ', ' + MOD_NAMES[j] : MOD_NAMES[j];
            }
        }
        if (off) toast(tr('{mods} TURNED OFF', {
            mods: off
        }), false);
    }
    setPendMeta(m, 'mods');
}

function openGrid() {
    if (GRID_N <= 0) return;
    S.modsOpen = true;
    S.modSel = clamp(S.modSel, 0, GRID_N - 1);
}


function pressMod(game, net, rs, g) {
    if (g < 0 || g >= GRID_N) return;
    const i = GRID_IDX[g];
    if (S.canEdit) {
        hostToggleMod(rs, i);
        return;
    }
    if (!S.canSuggest) {
        toast(tr('ONLY THE HOST CAN CHANGE THAT'), true);
        return;
    }
    const k = MOD_KEYS[i];
    const on = !!(rs.meta && rs.meta.mods && rs.meta.mods[k] === true);
    let ok = false;
    try {
        ok = !!(net && typeof net.lobbySuggest === 'function' && net.lobbySuggest('mod:' + k, !on) !== false);
    } catch (e) {
        ok = false;
    }
    if (ok) {
        track('so_lobby_sug', {
            k: 'mod'
        });
        toast(tr('SUGGESTED TO THE HOST'), false);
    }
}


function buildRows(game, meta, shown, members) {
    if (meta !== S.metaRef) {
        const first = S.metaRef === null;
        S.metaRef = meta;
        let moved = false;
        for (let i = 0; i < ROW_N; i++) {
            const sig = rowSig(meta, i);
            if (!first && sig !== ROW_SIG[i]) {
                ROW_PULSE[i] = PULSE_S;
                moved = true;
            }
            ROW_SIG[i] = sig;
        }

        if (moved && !S.isHost) sfx(game, 'stimReady', {
            gain: 0.55
        });
    }
    if (shown !== S.shownRef) {
        S.shownRef = shown;
        for (let i = 0; i < ROW_N; i++) ROW_VAL[i] = valueText(i, valueOf(shown, i), shown);
        S.firstShown = isFirstTo(shown);
        S.winHint = winHint(shown);
        for (let i = 0; i < MOD_N; i++) MOD_ON[i] = shown && shown.mods && shown.mods[MOD_KEYS[i]] === true ? 1 : 0;
    }
    const live = S.canEdit || S.canSuggest;
    for (let i = 0; i < ROW_N; i++) ROW_EDIT[i] = live && i !== R_MODS && !(i === R_MAP && MAP_LIST.length < 2) ? 1 : 0;
    S.seatsAtFloor = partyFloorAt(S.prop && S.propRow === R_SEATS ? S.prop : shown);
    void members;
}


function winHint(m) {
    if (!m) return '';
    const n = Math.round(num(m.rounds, 5));
    if (isFirstTo(m)) {
        const most = longestMatch(n, num(m.maxPlayers, 2), m.mode === 'teams');
        return tr('FIRST TO WIN {n} ROUNDS TAKES THE MATCH · UP TO {m} ROUNDS', {
            n,
            m: most
        });
    }
    return tr('PLAY {n} ROUNDS · MOST ROUND WINS TAKES THE MATCH', {
        n
    });
}

function newestSugAt(rs) {
    const L = rs && Array.isArray(rs.sugs) ? rs.sugs : null;
    return L && L.length ? num(L[L.length - 1].at, 0) : 0;
}


function buildSugs(rs, meta, members) {
    for (let i = 0; i < ROW_N; i++) {
        ROW_SUG_SLOT[i] = -1;
        ROW_SUG_MOD[i] = -1;
    }
    for (let i = 0; i < MOD_N; i++) MOD_SUG[i] = -1;
    const L = rs && Array.isArray(rs.sugs) ? rs.sugs : null;
    if (!L || !L.length || !meta) return;
    const tm = nowMs();

    for (let j = 0; j < L.length; j++) {
        const s = L[j];
        if (!s || typeof s.k !== 'string' || tm - num(s.at, 0) > SUG_LIFE_MS) continue;
        const slot = s.slot | 0;
        if (!memberBySlot(members, slot)) continue;
        if (s.k.startsWith('mod:')) {
            const i = MOD_KEYS.indexOf(s.k.slice(4));
            if (i < 0 || typeof s.v !== 'boolean') continue;
            const on = !!(meta.mods && meta.mods[MOD_KEYS[i]] === true);
            if (s.v === on) continue;
            MOD_SUG[i] = slot;
            MOD_SUG_V[i] = s.v ? 1 : 0;
            ROW_SUG_SLOT[R_MODS] = slot;
            ROW_SUG_MOD[R_MODS] = i;
            ROW_SUG_V[R_MODS] = s.v;
            ROW_SUG_TXT[R_MODS] = (s.v ? '+ ' : '− ') + MOD_NAMES[i];
            continue;
        }
        const row = ROW_KEY.indexOf(s.k);
        if (row < 0 || row === R_MODS) continue;
        const v = sugValue(row, s.v);
        if (v === null || v === valueOf(meta, row) || (row === R_SEATS && v < partyFloor())) continue;
        ROW_SUG_SLOT[row] = slot;
        ROW_SUG_V[row] = v;
        ROW_SUG_TXT[row] = valueText(row, v, meta);
    }
}


function hearSugs(game, rs) {
    const L = rs && Array.isArray(rs.sugs) ? rs.sugs : null;
    if (!L || !L.length) return;
    const last = L[L.length - 1];
    const at = num(last && last.at, 0);
    if (!(at > S.sugSeen)) return;
    S.sugSeen = at;
    if ((last.slot | 0) === S.mySlot) return;
    sfx(game, 'cardHover', {
        gain: 0.8
    });
    if (S.isHost && S.canEdit) {
        const s = last.slot | 0;
        const name = s >= 0 && s < 8 && SLOT_NAME[s] ? SLOT_NAME[s] : '';
        if (name) toast(tr('{name} SUGGESTS A CHANGE', {
            name
        }), false);
    }
}


function takeLobbyErr(net) {
    const e = net && net.lobbyErr;
    if (!e || !(num(e.at, 0) > S.errSeen)) return;
    S.errSeen = num(e.at, 0);
    S.pendMeta = null;
    S.metaSendT = -1;
    toast(tr(String(e.why || '')), true);
}


function frRank(f) {
    const st = (f && f.st && f.st.s) || 'menu';
    const r = FR_RANK[st];
    return r === undefined ? 5 : r;
}

function pidColour(pid) {
    let h = 0;
    for (let i = 0; i < pid.length; i++) h = (h * 31 + pid.charCodeAt(i)) | 0;
    return (h >>> 0) & 7;
}


function buildFriends(rs) {
    FR_N = 0;
    const tms = Date.now();
    for (const [pid, at] of INVITED)
        if (tms - at > INVITED_MS) INVITED.delete(pid);
    if (social.state !== 'on') {
        S.frRight = '';
        S.frNote = tr('ADD PLAYERS YOU MEET, OR SEND A FRIEND YOUR INVITE LINK.');
        S.frNoteShort = tr('ADD PLAYERS YOU MEET IN A MATCH.');
        return;
    }
    const p = social.party;
    const mem = p && Array.isArray(p.mem) ? p.mem : null;
    const lead = !!(p && p.lead === social.pid);
    const code = rs && rs.code ? String(rs.code) : '';
    if (mem) {
        for (let i = 0; i < mem.length && FR_N < FR_MAX; i++) {
            const m = mem[i];
            if (!m || !m.pid || m.pid === social.pid || inRoom(m.pid)) continue;
            const f = social.fr.get(m.pid);
            const row = FR[FR_N++];
            row.pid = m.pid;
            row.name = upper(String(m.n || (f && f.n) || tr('PLAYER')));
            row.av = m.av || (f && f.av) || '';
            row.colour = pidColour(m.pid);
            row.line = tr('IN YOUR PARTY');
            row.ink = C_ACCENT;
            row.kind = !lead || !code ? FRK_NONE : tms - (INVITED.get(m.pid) || 0) < INVITED_MS ? FRK_DONE : FRK_BRING;
            row.btn = row.kind === FRK_DONE ? S.invitedStr : row.kind ? S.inviteStr : '';
        }
    }
    const list = _frScratch;
    list.length = 0;
    let online = 0;
    for (const f of social.fr.values()) {
        if (!f || !f.on) continue;
        online++;
        if (inRoom(f.pid)) continue;
        let inParty = false;
        if (mem)
            for (let i = 0; i < mem.length; i++)
                if (mem[i] && mem[i].pid === f.pid) inParty = true;
        if (!inParty) list.push(f);
    }
    list.sort((a, b) => frRank(a) - frRank(b) || String(a.n || '').localeCompare(String(b.n || '')));


    const seats = rs && rs.meta ? rs.meta.maxPlayers | 0 : 0;
    const full = partiesOn() ? !!(mem && mem.length >= 4) :
        !inviteHere() || (seats > 0 && Array.isArray(rs.members) && rs.members.length >= seats);
    for (let i = 0; i < list.length && FR_N < FR_MAX; i++) {
        const f = list[i];
        const row = FR[FR_N++];
        let st = null;
        try {
            st = statusLine(f);
        } catch (e) {
            st = null;
        }
        row.pid = f.pid;
        row.name = upper(String(f.n || tr('PLAYER')));
        row.av = f.av || '';
        row.colour = pidColour(f.pid);
        row.line = st ? st.text : '';
        row.ink = st ? st.ink : C_FAINT;
        row.kind = full ? FRK_NONE : tms - (INVITED.get(f.pid) || 0) < INVITED_MS ? FRK_DONE : FRK_INVITE;
        row.btn = row.kind === FRK_DONE ? S.invitedStr : row.kind ? S.inviteStr : '';
    }
    list.length = 0;
    S.frRight = social.fr.size ? tr('{n} ONLINE', {
        n: online
    }) : '';
    S.frNote = FR_N ? '' : social.fr.size ? tr('NO FRIENDS ONLINE RIGHT NOW') :
        tr('ADD PLAYERS YOU MEET, OR SEND A FRIEND YOUR INVITE LINK.');
    S.frNoteShort = FR_N || social.fr.size ? '' : tr('ADD PLAYERS YOU MEET IN A MATCH.');
}





function friendAction(game, rs, i) {
    const f = i >= 0 && i < FR_N ? FR[i] : null;
    if (!f || !f.pid) return;
    const pid = f.pid;
    if (f.kind === FRK_INVITE) {
        INVITED.set(pid, Date.now());
        f.kind = FRK_DONE;
        f.btn = S.invitedStr;
        track('so_lobby_invite', {});
        Promise.resolve(inviteFriend(pid)).then((r) => {
            if (r && r.ok) return;
            INVITED.delete(pid);
            S.frT = 0;
            toast(r && r.e === 'full' ? tr('YOUR PARTY IS FULL') :
                r && r.e === 'many' ? tr('WAIT FOR AN ANSWER FIRST') :
                r && r.e === 'hidden' ? tr('APPEARING OFFLINE') : tr("COULDN'T SEND THE INVITE"), true);
        }, () => {
            INVITED.delete(pid);
            S.frT = 0;
        });
    } else if (f.kind === FRK_BRING) {

        INVITED.set(pid, Date.now());
        f.kind = FRK_DONE;
        f.btn = S.invitedStr;
        const code = rs && rs.code ? String(rs.code).toUpperCase() : '';
        if (code) {
            try {
                partyGo(code, 'room');
            } catch (e) {}
        }
    }
}

function friendProfile(game, i) {
    const f = i >= 0 && i < FR_N ? FR[i] : null;
    if (!f || !f.pid) return;
    try {
        openProfile(game, f.pid, {
            n: f.name,
            av: f.av,
            c: f.colour
        });
    } catch (e) {}
}


function addBot(net, team) {
    let ok = false;
    try {
        ok = !!(net && typeof net.lobbyBot === 'function' && net.lobbyBot(team) !== false);
    } catch (e) {
        ok = false;
    }
    if (ok) track('so_lobby_bot', {});
}

function kickSeat(net, s) {
    if (s <= 0 || s > 7 || !SLOT_ON[s]) return;
    if (S.kickSlot !== s || S.kickT <= 0) {
        S.kickSlot = s;
        S.kickT = KICK_SURE_S;
        return;
    }
    S.kickSlot = -1;
    S.kickT = 0;
    let ok = false;
    try {
        ok = !!(net && typeof net.lobbyKick === 'function' && net.lobbyKick(s) !== false);
    } catch (e) {
        ok = false;
    }
    if (ok) track('so_lobby_kick', {
        bot: SLOT_ADDED[s] ? 1 : 0
    });
}

function seatProfile(game, s) {
    if (s < 0 || s > 7 || !SLOT_ON[s]) return;
    if (SLOT_ADDED[s]) {
        toast(tr('A BOT THE HOST ADDED'), false);
        return;
    }
    const pid = SLOT_PID[s];
    if (!pid) return;
    try {
        openProfile(game, pid, {
            n: SLOT_NAME[s],
            av: SLOT_AV[s],
            c: SLOT_COLOUR[s]
        });
    } catch (e) {}
}


function headAt(s, out) {
    if (!(s >= 0 && s < 8) || !SLOT_ON[s] || TAG_A[s] < 0.5) return false;
    out.x = vx(SLOT_X[s]);

    out.y = vy(TAG_Y[s] - 64);
    return true;
}

function inkOf(s) {
    return PALETTE[SLOT_COLOUR[s & 7] & 7];
}


function readInputMinimal(game, net) {
    const inp = game && game.input;
    const p = inp && inp.players && inp.players[0];
    if (S.graceT > 0) return;
    if ((p && p.confirmPressed) || backPressed(inp) || clickIdx(game, 'lobbychip') >= 0) leave(net);
}



function backPressed(inp) {
    const typed = inp && Array.isArray(inp.typedFrame) ? inp.typedFrame : null;
    if (!typed) return false;
    for (let i = 0; i < typed.length; i++)
        if (typed[i] === 'Backspace') return true;
    return false;
}



function leave(net) {
    if (!net) return;

    try {
        partyRoomLeft(net);
    } catch (e) {}
    try {
        if (typeof net.leaveLobby === 'function') net.leaveLobby();
        else if (typeof net.leaveRoom === 'function') net.leaveRoom();
    } catch (e) {}
}


const REPEAT_DELAY = 0.40;
const REPEAT_RATE = 0.11;

function axisStep(rep, v, dt) {
    const dir = v > 0.5 ? 1 : v < -0.5 ? -1 : 0;
    if (dir === 0) {
        rep.dir = 0;
        rep.timer = 0;
        return 0;
    }
    if (dir !== rep.dir) {
        rep.dir = dir;
        rep.timer = REPEAT_DELAY;
        return dir;
    }
    rep.timer -= dt;
    if (rep.timer <= 0) {
        rep.timer = REPEAT_RATE;
        return dir;
    }
    return 0;
}

function navY(p, dt) {
    return axisStep(S.repY, num(p && p.moveY, 0), dt);
}

function navX(p, dt) {
    const v = num(p && p.moveX, 0);
    const s = axisStep(S.repX, v, dt);
    if (s) return s;
    if (Math.abs(v) >= 0.5) return 0;
    if (p && p.leftPressed) return -1;
    if (p && p.rightPressed) return 1;
    return 0;
}


function wallClicks(game, net, rs, members) {
    let i;
    if ((i = clickIdx(game, 'lobbysug')) >= 0) {
        consumeClick(game);
        takeSug(rs, members, i);
        return true;
    }
    if ((i = clickIdx(game, 'lobbyarr')) >= 0) {
        consumeClick(game);
        S.zone = 1;
        S.row = i >> 1;
        rowStep(game, net, rs, members, i >> 1, (i & 1) ? 1 : -1);
        return true;
    }
    if ((i = clickIdx(game, 'lobbyrow')) >= 0) {
        consumeClick(game);
        S.zone = 1;
        S.row = i;
        if (i === R_MODS) openGrid();
        else if (S.canEdit && ROW_SUG_SLOT[i] >= 0) takeSug(rs, members, i);
        return true;
    }
    if ((i = clickIdx(game, 'lobbyfrb')) >= 0) {
        consumeClick(game);
        friendAction(game, rs, i);
        return true;
    }
    if ((i = clickIdx(game, 'lobbyfr')) >= 0) {
        consumeClick(game);
        friendProfile(game, i);
        return true;
    }
    if (clickIdx(game, 'lobbylink') >= 0) {
        consumeClick(game);
        shareInvite(rs);
        return true;
    }
    if ((i = clickIdx(game, 'lobbykick')) >= 0) {
        consumeClick(game);
        if (S.canEdit) kickSeat(net, i);
        return true;
    }
    if ((i = clickIdx(game, 'lobbybot')) >= 0) {
        consumeClick(game);
        if (S.canEdit && i < EMPTY_N) addBot(net, EMPTY_TEAM[i] >= 0 ? EMPTY_TEAM[i] : undefined);
        return true;
    }
    if ((i = clickIdx(game, 'lobbyside')) >= 0) {
        consumeClick(game);
        if (S.teams && i < EMPTY_N && EMPTY_TEAM[i] >= 0 && EMPTY_TEAM[i] !== S.myTeam) {

            S.sideSent = roomKey(rs);
            teamTo(net, members, memberBySlot(members, S.mySlot), EMPTY_TEAM[i]);
        }
        return true;
    }
    if ((i = clickIdx(game, 'lobbytag')) >= 0) {
        consumeClick(game);
        seatProfile(game, i);
        return true;
    }
    return false;
}


function gridInput(game, net, rs, p, dt) {
    const inp = game && game.input;
    if (backPressed(inp)) {
        S.modsOpen = false;
        return;
    }
    let i;
    if ((i = clickIdx(game, 'lobbymod')) >= 0) {
        consumeClick(game);
        S.modSel = i;
        pressMod(game, net, rs, i);
        return;
    }
    if (clickIdx(game, 'lobbymodx') >= 0) {
        consumeClick(game);
        S.modsOpen = false;
        return;
    }
    if (clickIdx(game, 'lobbymodbg') >= 0) {
        consumeClick(game);
        S.modsOpen = false;
        return;
    }
    const hv = hoverMovedIdx(game, 'lobbymod');
    if (hv >= 0) S.modSel = hv;
    if (!p) return;
    const dx = navX(p, dt),
        dy = navY(p, dt);
    if (dx || dy) {
        let k = S.modSel + dx + dy * GRID_COLS;
        if (k >= GRID_N && dy > 0) k = GRID_N - 1;
        S.modSel = clamp(k, 0, Math.max(0, GRID_N - 1));
    }
    if (p.confirmPressed) pressMod(game, net, rs, S.modSel);
}

function handleInput(game, net, rs, members, me, teams) {
    const inp = game && game.input;
    const p = (inp && inp.players && inp.players[0]) || null;
    const dt = clamp(num(game && game.time && game.time.realDt, 1 / 60), 0, 1 / 15);

    if (S.graceT > 0) return;

    if (chatBoxOpen()) return;

    if (game && game.socialOpen) return;
    if (S.modsOpen) {
        gridInput(game, net, rs, p, dt);
        return;
    }
    if (backPressed(inp)) {
        leave(net);
        return;
    }
    if (wallClicks(game, net, rs, members)) return;
    if (!p) return;


    const hov = hoverMovedIdx(game, 'lobbychip');
    if (hov >= 0 && hov < S.nFoci) {
        S.zone = 0;
        S.focus = hov;
    }
    if (hoverMovedIdx(game, 'lobbylink') === 0 && S.foci.indexOf(F_LINK) >= 0 && S.foci.indexOf(F_LINK) < S.nFoci) {
        S.zone = 0;
        S.focus = S.foci.indexOf(F_LINK);
    }
    const hr = hoverMovedIdx(game, 'lobbyrow');
    if (hr >= 0 && hr < ROW_N) {
        S.zone = 1;
        S.row = hr;
    }


    const dy = navY(p, dt);
    if (dy < 0) {
        if (S.zone === 0) {
            S.zone = 1;
            S.row = ROW_N - 1;
        } else S.row = Math.max(0, S.row - 1);
    } else if (dy > 0 && S.zone === 1) {
        if (S.row >= ROW_N - 1) S.zone = 0;
        else S.row++;
    }
    const dx = navX(p, dt);
    const click = clickIdx(game, 'lobbychip');
    if (click >= 0 && click < S.nFoci) {
        S.zone = 0;
        S.focus = click;
    }

    if (S.zone === 1) {
        if (dx) rowStep(game, net, rs, members, S.row, dx);
        if (p.confirmPressed) rowPress(game, net, rs, members, S.row);
        return;
    }

    if (dx < 0 && S.nFoci > 0) S.focus = (S.focus - 1 + S.nFoci) % S.nFoci;
    if (dx > 0 && S.nFoci > 0) S.focus = (S.focus + 1) % S.nFoci;
    if (!p.confirmPressed && click < 0) return;

    const id = S.foci[clamp(S.focus, 0, Math.max(0, S.nFoci - 1))];
    if (id === F_COLOUR) {
        const team = S.pendTeam >= 0 ? S.pendTeam : (me ? (num(me.team, 0) === 1 ? 1 : 0) : 0);
        const cur = S.pendColour >= 0 ? S.pendColour : (me ? clamp(Math.round(num(me.colour, 0)), 0, 7) : 0);
        const ring = ringFor(teams, team);
        let at = -1;
        for (let i = 0; i < ring.length; i++)
            if (ring[i] === cur) {
                at = i;
                break;
            }
        let next = cur;
        for (let k = 1; k <= ring.length; k++) {
            const c = ring[(at + k + ring.length * 2) % ring.length];
            if (!colourTaken(members, S.mySlot, c)) {
                next = c;
                break;
            }
        }
        if (next !== cur) {
            S.pendColour = next;
            S.pendColourT = 0;
            S.chipDirty = true;
            storeColour(next);
            send(net, 'colour', next);
        } else {
            toast(tr('no free colours'), true);
        }
    } else if (id === F_TEAM) {

        S.sideSent = roomKey(rs);
        const cur = S.pendTeam >= 0 ? S.pendTeam : (me ? (num(me.team, 0) === 1 ? 1 : 0) : 0);
        teamTo(net, members, me, cur === 1 ? 0 : 1);
    } else if (id === F_READY) {
        const cur = S.pendReady >= 0 ? S.pendReady : (me && me.ready ? 1 : 0);
        const next = cur === 1 ? 0 : 1;
        S.pendReady = next;
        S.pendReadyT = 0;
        S.chipDirty = true;
        send(net, 'ready', next === 1);
    } else if (id === F_START) {
        if (S.canStart) {
            S.startAt = nowMs();


            const go = () => {
                if (S.canStart && net && typeof net.startRoom === 'function') net.startRoom();
            };
            if (!(game && typeof game.adStart === 'function' && game.adStart(go))) go();
        } else {
            toast(startBlocker(), true);
        }
    } else if (id === F_LEAVE) {
        leave(net);
    } else if (id === F_LINK) {
        shareInvite(rs);
    } else if (id === F_CHAT) {
        if (!chatBoxOpen()) {
            try {
                openChatBox(game);
            } catch (e) {}
        }
    }
}





function shareInvite(rs) {
    const code = rs && rs.code ? String(rs.code) : '';
    if (!code) {
        toast(tr('no room code yet'), true);
        return;
    }
    track('so_room_link', {});
    inviteLink({
        room: code
    }).then((link) => {
        const text = link || code;
        let copied = false;
        const tip = (ok) => {
            if (link) {
                try {
                    linkCopied(ok, 'room');
                } catch (e) {}
            }
        };
        const done = () => toast(link ? tr('invite link copied — send it to a friend') :
            (copied ? tr('room code {code} copied', {
                code
            }) : tr('room code: {code}', {
                code
            })), false);
        try {
            if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(() => {
                    copied = true;
                    done();
                    tip(true);
                }, () => {
                    if (link) {
                        toast(tr('share this room code: {code}', {
                            code
                        }), false);
                        tip(false);
                    } else done();
                });
                return;
            }
        } catch (e) {}
        if (link) {
            toast(tr('share this room code: {code}', {
                code
            }), false);
            tip(false);
        } else done();
    });
}


function teamTo(net, members, me, next) {
    S.pendTeam = next;
    S.pendTeamT = 0;
    S.chipDirty = true;
    send(net, 'team', next);

    const ring = TEAM_RING[next];
    const held = S.pendColour >= 0 ? S.pendColour : (me ? clamp(Math.round(num(me.colour, 0)), 0, 7) : 0);
    let legal = false;
    for (let i = 0; i < ring.length; i++)
        if (ring[i] === held) legal = true;
    if (!legal) {
        for (let i = 0; i < ring.length; i++) {
            if (!colourTaken(members, S.mySlot, ring[i])) {
                S.pendColour = ring[i];
                S.pendColourT = 0;
                storeColour(ring[i]);
                send(net, 'colour', ring[i]);
                break;
            }
        }
    }
}


function send(net, field, value) {
    if (!net || typeof net.lobbySend !== 'function') return;
    try {
        if (field === 'colour') net.lobbySend({
            colour: value
        });
        else if (field === 'ready') net.lobbySend({
            ready: value
        });
        else if (field === 'team') net.lobbySend({
            team: value
        });
    } catch (e) {}
}








function storeColour(c) {
    try {
        setRoomColour(c);
    } catch (e) {}
}


function toast(msg, bad) {

    S.msg = msg;
    S.msgUp = upper(msg);
    S.msgT = 2.4;
    S.msgBad = bad === 'warn' ? 'warn' : !!bad;
}

const FAR_ROOM = N_('SWITCHING TO {area} FOR THIS ROOM - YOU MAY NOTICE SOME LAG');

function farArea(game, code) {
    const net = game && game.net;
    if (!net || !net.edge) return null;
    const mine = edgeArea(),
        there = areaOfCode(code);
    return mine && there && mine !== there ? areaById(there) : null;
}

const BLOCK_HOST = N_('only the host can start');
const BLOCK_ALONE = N_('waiting for another player…');
const BLOCK_READY = N_('waiting for players to ready up…');

function startBlocker() {
    if (!S.isHost) return tr(BLOCK_HOST);
    if (S.nMembers < 2) return tr(BLOCK_ALONE);
    return tr(BLOCK_READY);
}

const BLOCK_U = {
    lang: '',
    host: '',
    alone: '',
    ready: ''
};

function startBlockerUpper() {
    if (BLOCK_U.lang !== currentLang()) {
        BLOCK_U.lang = currentLang();
        BLOCK_U.host = upper(tr(BLOCK_HOST));
        BLOCK_U.alone = upper(tr(BLOCK_ALONE));
        BLOCK_U.ready = upper(tr(BLOCK_READY));
    }
    if (!S.isHost) return BLOCK_U.host;
    if (S.nMembers < 2) return BLOCK_U.alone;
    return BLOCK_U.ready;
}

function easeSeats(dt) {
    const e = ez(9, dt);
    for (let s = 0; s < 8; s++) {
        const tx = SLOT_TX[s] || 960;
        if (!isFinite(SLOT_X[s]) || Math.abs(SLOT_X[s] - tx) > 900) SLOT_X[s] = tx;
        else SLOT_X[s] += (tx - SLOT_X[s]) * e;
    }
}


function netLine(net) {
    if (!net) return '';
    if (net.status === 'connected') {
        const label = net.server && net.server.label ? tr(net.server.label) : tr('SERVER');
        return tr('{server}  ·  {ms} MS', {
            server: label,
            ms: Math.max(1, Math.round(num(net.rtt, 0)))
        });
    }
    return net.status === 'connecting' ? tr('CONNECTING…') : tr('OFFLINE');
}


function rebuildStrings(rs, meta, members, me, teams) {

    const rcode = (rs && typeof rs.code === 'string' && rs.code) ? rs.code : '';
    const mcode = (meta && typeof meta.code === 'string' && meta.code) ? meta.code : '';
    const nextCode = (rcode || mcode).toUpperCase();
    if (S.codeStr !== nextCode) {
        S.codeStr = nextCode;
        S.codeLine = nextCode ? tr('CODE {code}', {
            code: nextCode
        }) : '';
        S.chipDirty = true;
    }

    const rn = (meta && typeof meta.name === 'string' && meta.name) ? meta.name : '';
    if (S.roomName !== rn || !S.roomNameUp) {
        S.roomName = rn;


        S.roomNameUp = upper(rn ? localRoomName(rn) : tr('WAITING ROOM'));
        S.chipDirty = true;
    }

    const ps = tr('PLAYERS {n} / {max}', {
        n: members.length,
        max: S.maxP
    });
    if (S.playersStr !== ps) {
        S.playersStr = ps;
        S.chipDirty = true;
    }

    S.subStr = S.public ? tr('anyone can find this room in BROWSE') :
        tr('friends can join with this');
    S.codeLabel = tr('CODE');
    S.publicStr = tr('PUBLIC');


    S.boardTitle = tr('ROOM SETTINGS');
    S.boardSub = S.canEdit ? tr("YOU'RE THE HOST") : S.canSuggest ? tr('THE HOST DECIDES') : '';
    S.urStr = S.ur ? tr('UNRATED') : '';
    S.boardNote = S.ur ? tr('A BOT IS PLAYING · THIS ROOM IS UNRATED') :
        S.canSuggest ? bigArrows(tr('◂ ▸ SUGGESTS A CHANGE TO THE HOST')) : '';
    S.frHead = tr('FRIENDS');
    S.linkStr = tr('COPY INVITE LINK');
    S.inviteStr = tr('INVITE');
    S.invitedStr = tr('INVITED');
    S.addBotStr = tr('ADD BOT');
    S.sideStr = tr('SWITCH SIDES');
    S.kickStr = tr('KICK?');
    S.gridTitle = tr('MODIFIERS');
    S.gridSub = S.canEdit ? tr('CHOOSE ONE TO TURN IT ON OR OFF') :
        S.canSuggest ? tr('CHOOSE ONE TO SUGGEST IT TO THE HOST') : tr('ONLY THE HOST CAN CHANGE THAT');
    S.doneStr = tr('DONE');
    S.onStr = tr('ON');
    S.offStr = tr('OFF');
    if (S.modsOpen && GRID_N > 0) {
        const i = GRID_IDX[clamp(S.modSel, 0, GRID_N - 1)];
        S.gridBlurb = MOD_BLURBS[i];
    }

    const myC = S.pendColour >= 0 ? S.pendColour :
        (me ? clamp(Math.round(num(me.colour, 0)), 0, 7) : 0);
    const myCN = tr(COL_NAMES[myC]);
    if (S.myColourName !== myCN) {
        S.myColourName = myCN;
        S.chipDirty = true;
    }
    S.myColourIdx = myC;

    const rdy = S.pendReady >= 0 ? S.pendReady === 1 : !!(me && me.ready);
    const rdS = rdy ? tr('READY  ✓') : tr('READY UP');
    if (S.readyStr !== rdS) {
        S.readyStr = rdS;
        S.chipDirty = true;
    }
    S.myReady = rdy;

    const tm = S.pendTeam >= 0 ? S.pendTeam : (me ? (num(me.team, 0) === 1 ? 1 : 0) : 0);
    const tS = tm === 1 ? tr('BLUE SIDE') : tr('RED SIDE');
    if (S.teamStr !== tS) {
        S.teamStr = tS;
        S.chipDirty = true;
    }
    S.myTeam = tm;

    const hint = S.modsOpen ? HINT_SET() :
        S.zone === 1 ? HINT_SET() :
        S.isHost && !S.canStart ? startBlockerUpper() : HINT_BAR();
    if (S.hintStr !== hint) S.hintStr = hint;
}





function drawRoom(ctx, t) {
    const x0 = SX0,
        x1 = SX1,
        y0 = Math.min(0, SY0),
        y1 = Math.max(SH, SY1);
    ctx.fillStyle = _gWall || C_WALL_LO;
    ctx.fillRect(x0, y0, x1 - x0, WALL_Y + 2 - y0);

    ctx.fillStyle = '#ffffff';
    for (let dx = Math.floor(x0 / SW) * SW; dx < x1; dx += SW) {
        for (let dy = 0; dy + WALL_Y > y0; dy -= WALL_Y) {
            for (let i = 0; i < SPECK_N; i++) {
                const sx = SPECK[i * 3] + dx,
                    sy = SPECK[i * 3 + 1] + dy;
                if (sx < x0 - 2 || sx > x1 || sy < y0 - 2) continue;
                ctx.globalAlpha = SPECK[i * 3 + 2];
                ctx.fillRect(sx, sy, 2, 2);
            }
        }
    }
    ctx.globalAlpha = 1;

    ctx.strokeStyle = 'rgba(255,190,140,0.030)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 40 + Math.floor((x0 - 40) / 96) * 96; x < x1; x += 96) {
        ctx.moveTo(x, y0);
        ctx.lineTo(x, WALL_Y);
    }
    ctx.stroke();


    for (let i = 0; i < FRAME_N; i++) {
        const x = FRAME[i * 5],
            y = FRAME[i * 5 + 1];
        const w = FRAME[i * 5 + 2],
            h = FRAME[i * 5 + 3],
            tl = FRAME[i * 5 + 4];
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(tl);
        ctx.fillStyle = 'rgba(0,0,0,0.30)';
        ctx.fillRect(-w / 2 + 5, -h / 2 + 6, w, h);
        ctx.fillStyle = '#2d2230';
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.fillStyle = i === 1 ? 'rgba(255,186,110,0.14)' : 'rgba(160,140,190,0.12)';
        ctx.fillRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14);

        ctx.strokeStyle = 'rgba(232,222,240,0.28)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, -h * 0.18, h * 0.08, 0, TAU);
        ctx.moveTo(0, -h * 0.10);
        ctx.lineTo(0, h * 0.10);
        ctx.moveTo(-w * 0.14, h * 0.24);
        ctx.lineTo(0, h * 0.10);
        ctx.lineTo(w * 0.14, h * 0.24);
        ctx.moveTo(-w * 0.16, -h * 0.02);
        ctx.lineTo(0, 0);
        ctx.lineTo(w * 0.16, -h * 0.05);
        ctx.stroke();
        ctx.restore();
    }


    ctx.fillStyle = _gFloor || C_FLOOR;
    ctx.fillRect(x0, WALL_Y, x1 - x0, y1 - WALL_Y);
    ctx.fillStyle = C_SKIRT;
    ctx.fillRect(x0, WALL_Y - 12, x1 - x0, 22);
    ctx.fillStyle = 'rgba(255,190,140,0.05)';
    ctx.fillRect(x0, WALL_Y - 12, x1 - x0, 2);

    ctx.strokeStyle = 'rgba(255,200,150,0.035)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let y = WALL_Y + 54; y < y1; y += 62) {
        ctx.moveTo(x0, y);
        ctx.lineTo(x1, y);
    }
    ctx.stroke();
}

function drawRug(ctx, t) {
    const cx = 960,
        cy = 944,
        rx = 640,
        ry = 74;
    if (typeof ctx.ellipse !== 'function') return;
    ctx.fillStyle = C_RUG;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    ctx.fill();
    for (let i = 0; i < RUG_N; i++) {
        ctx.fillStyle = i % 2 ? C_RUG_2 : C_RUG_3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * RUG[i * 2], ry * RUG[i * 2 + 1], 0, 0, TAU);
        ctx.fill();
    }

    ctx.strokeStyle = 'rgba(240,200,150,0.10)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU;
        const c = Math.cos(a),
            s = Math.sin(a);
        ctx.moveTo(cx + c * rx, cy + s * ry);
        ctx.lineTo(cx + c * (rx + 14), cy + s * (ry + 10));
    }
    ctx.stroke();
}

function drawLamp(ctx, t) {
    const x = 156;

    ctx.strokeStyle = '#2a2028';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x, 430);
    ctx.lineTo(x, 886);
    ctx.stroke();

    ctx.fillStyle = '#241a22';
    if (typeof ctx.ellipse === 'function') {
        ctx.beginPath();
        ctx.ellipse(x, 892, 56, 15, 0, 0, TAU);
        ctx.fill();
    } else ctx.fillRect(x - 56, 880, 112, 22);

    const flick = 1 + Math.sin(t * 2.7) * 0.02 + Math.sin(t * 7.1) * 0.012;
    ctx.fillStyle = '#3a2a2e';
    ctx.beginPath();
    ctx.moveTo(x - 46, 330);
    ctx.lineTo(x + 46, 330);
    ctx.lineTo(x + 76, 432);
    ctx.lineTo(x - 76, 432);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(255,193,120,${0.22 * flick})`;
    ctx.beginPath();
    ctx.moveTo(x - 44, 334);
    ctx.lineTo(x + 44, 334);
    ctx.lineTo(x + 73, 428);
    ctx.lineTo(x - 73, 428);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(255,190,110,${0.16 * flick})`;
    if (typeof ctx.ellipse === 'function') {
        ctx.beginPath();
        ctx.ellipse(x, 434, 72, 13, 0, 0, TAU);
        ctx.fill();
    }
}

function drawLampGlow(ctx, t) {
    const x0 = SX0,
        y0 = Math.min(0, SY0),
        y1 = Math.max(SH, SY1);
    if (_gLamp) {
        ctx.fillStyle = _gLamp;
        ctx.fillRect(x0, y0, 780 - x0, y1 - y0);
    }

    ctx.fillStyle = C_LAMP;
    for (let i = 0; i < MOTE_N; i++) {
        const ph = MOTE[i * 4 + 3];
        const y = MOTE[i * 4 + 1] - ((t * 11 + ph * 40) % 300);
        const x = MOTE[i * 4] + Math.sin(t * 0.5 + ph) * 16;
        ctx.globalAlpha = 0.05 + 0.05 * (0.5 + 0.5 * Math.sin(t * 1.4 + ph));
        ctx.beginPath();
        ctx.arc(x, y, MOTE[i * 4 + 2], 0, TAU);
        ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (_gVig) {
        ctx.fillStyle = _gVig;
        ctx.fillRect(x0, y0, SX1 - x0, y1 - y0);
    }
}

function drawSideTable(ctx, t) {
    const x = 1818;
    ctx.fillStyle = '#251b23';
    ctx.fillRect(x - 74, 782, 148, 16);
    ctx.fillStyle = '#1b1319';
    ctx.fillRect(x - 60, 798, 12, 98);
    ctx.fillRect(x + 48, 798, 12, 98);

    ctx.fillStyle = '#2e2130';
    ctx.beginPath();
    ctx.moveTo(x - 30, 782);
    ctx.lineTo(x + 30, 782);
    ctx.lineTo(x + 22, 722);
    ctx.lineTo(x - 22, 722);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(96,168,120,0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.42 + Math.sin(t * 0.8 + i) * 0.045;
        const L = 74 + (i % 2) * 22;
        ctx.moveTo(x, 724);
        ctx.quadraticCurveTo(x + Math.cos(a) * L * 0.5, 724 + Math.sin(a) * L * 0.6,
            x + Math.cos(a) * L, 724 + Math.sin(a) * L);
    }
    ctx.stroke();

    let bx = x - 62;
    for (let i = 0; i < BOOK_N && bx < x + 56; i++) {
        const w = BOOK[i * 3],
            h = BOOK[i * 3 + 1],
            tone = BOOK[i * 3 + 2];
        ctx.fillStyle = tone > 0.66 ? '#4a2f3c' : tone > 0.33 ? '#33404f' : '#4a3d2a';
        ctx.fillRect(bx, 896 - h, w, h);
        bx += w + 3;
    }
}

function drawCouch(ctx, c, t) {
    const x0 = c.x0,
        x1 = c.x1,
        wI = x1 - x0;

    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    if (typeof ctx.ellipse === 'function') {
        ctx.beginPath();
        ctx.ellipse((x0 + x1) / 2, BASE_Y + 12, wI * 0.52, 26, 0, 0, TAU);
        ctx.fill();
    }

    ctx.fillStyle = C_COUCH_LO;
    rr(ctx, x0 + 10, BACK_TOP, wI - 20, SEAT_Y + 34 - BACK_TOP, 26);
    ctx.fill();

    const inner = wI - ARM_W * 2;
    const step = inner / c.seats;
    ctx.fillStyle = C_COUCH;
    for (let i = 0; i < c.seats; i++) {
        rr(ctx, x0 + ARM_W + i * step + 6, BACK_TOP + 12, step - 12, SEAT_Y + 8 - BACK_TOP - 12, 20);
        ctx.fill();
    }

    ctx.strokeStyle = 'rgba(255,200,160,0.10)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0 + 34, BACK_TOP + 3);
    ctx.lineTo(x1 - 34, BACK_TOP + 3);
    ctx.stroke();

    ctx.fillStyle = C_COUCH_LO;
    rr(ctx, x0, SEAT_Y + 40, wI, BASE_Y - SEAT_Y - 40, 12);
    ctx.fill();

    ctx.fillStyle = C_COUCH_HI;
    for (let i = 0; i < c.seats; i++) {
        rr(ctx, x0 + ARM_W + i * step + 5, SEAT_Y, step - 10, 56, 16);
        ctx.fill();
    }
    ctx.strokeStyle = C_COUCH_SEAM;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 1; i < c.seats; i++) {
        const sx = x0 + ARM_W + i * step;
        ctx.moveTo(sx, BACK_TOP + 18);
        ctx.lineTo(sx, SEAT_Y + 50);
    }
    ctx.stroke();

    ctx.fillStyle = C_COUCH;
    rr(ctx, x0, ARM_TOP, ARM_W, BASE_Y - ARM_TOP, 22);
    ctx.fill();
    rr(ctx, x1 - ARM_W, ARM_TOP, ARM_W, BASE_Y - ARM_TOP, 22);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,205,165,0.07)';
    rr(ctx, x0 + 6, ARM_TOP + 5, ARM_W - 12, 16, 8);
    ctx.fill();
    rr(ctx, x1 - ARM_W + 6, ARM_TOP + 5, ARM_W - 12, 16, 8);
    ctx.fill();

    ctx.fillStyle = C_LEG;
    ctx.fillRect(x0 + 22, BASE_Y - 2, 16, 22);
    ctx.fillRect(x1 - 38, BASE_Y - 2, 16, 22);

    if (c.team === 0 || c.team === 1) {
        ctx.fillStyle = c.team === 1 ? 'rgba(58,160,255,0.22)' : 'rgba(255,90,60,0.22)';
        ctx.fillRect(x0 + 26, BASE_Y + 24, wI - 52, 5);
    }
}


function drawSitters(ctx, t) {

    for (let i = 0; i < ANIM_N; i++) {
        const a = ANIMS[i];
        if (!a.on || !a.out) continue;
        const u = clamp(a.t / a.dur, 0, 1);
        const sit = 1 - sstep(0, 0.30, u);
        const x = lerp(a.fromX, a.toX, sstep(0.22, 1, u));
        const hip = lerp(HIP_STAND, HIP_SIT, sit);
        drawFigure(ctx, x, hip, sit, a.colour, a.slot, t, false, false,
            a.ready, 1 - sstep(0.75, 1, u), (1 - sit) * (a.toX > a.fromX ? 1 : -1));
    }
    for (let s = 0; s < 8; s++) {
        if (!SLOT_ON[s]) continue;
        const a = animFor(s, false);
        const sipper = s === S.sipperSlot;
        const bouncer = Math.sin(SEAT_JIT[s * 4 + 1] * 5.1 + s * 2.3) > 0.25;
        if (a) {
            const u = clamp(a.t / a.dur, 0, 1);
            const sit = sstep(0.70, 1, u);
            const x = lerp(a.fromX, SLOT_X[s], sstep(0, 0.78, u));
            const hip = lerp(HIP_STAND, HIP_SIT, sit);
            drawFigure(ctx, x, hip, sit, SLOT_COLOUR[s], s, t, false, false,
                SLOT_READY[s] === 1, 1, (1 - sit) * (a.toX > a.fromX ? 1 : -1));
        } else {
            drawFigure(ctx, SLOT_X[s], HIP_SIT, 1, SLOT_COLOUR[s], s, t,
                sipper, bouncer, SLOT_READY[s] === 1, 1, 0);
        }
    }
}




function drawFigure(ctx, x, hipY, sit, colIdx, seed, t, sipper, bouncer, ready, alpha, walk) {
    const col = PALETTE[colIdx & 7];
    const dark = PALETTE_DARK[colIdx & 7];
    const j = (seed & 7) * 4;
    const bph = SEAT_JIT[j],
        tph = SEAT_JIT[j + 1],
        sph = SEAT_JIT[j + 2];
    const tilt = SEAT_JIT[j + 3];

    if (alpha < 0.02) return;
    const hadAlpha = alpha < 0.999;
    if (hadAlpha) ctx.globalAlpha = alpha;


    const breath = Math.sin(t * 1.35 + bph) * 2.2 * sit + Math.sin(t * 2.6 + bph) * 0.8;
    const hy = hipY + breath * 0.4;


    const q = Math.sin(t * 0.61 + tph) * 0.62 + Math.sin(t * 0.27 + tph * 2.3) * 0.38;
    const turn = q > 0.55 ? (q - 0.55) / 0.45 : (q < -0.55 ? (q + 0.55) / 0.45 : 0);


    const gp = walk !== 0 ? t * 7.5 * (walk > 0 ? 1 : -1) : 0;

    const lean = tilt + (1 - sit) * 0.05 * (walk > 0 ? 1 : walk < 0 ? -1 : 0);
    const spine = SPINE * (0.97 + 0.03 * sit);
    const neckX = x + Math.sin(lean) * spine;
    const neckY = hy - Math.cos(lean) * spine - breath * 0.5;
    const hl = lean * 0.55 + turn * 0.10;
    const headX = neckX + Math.sin(hl) * HEAD_D + turn * 5;
    const headY = neckY - Math.cos(hl) * HEAD_D;




    const spreadS = 44,
        spreadN = 15;
    const bounce = bouncer ? Math.abs(Math.sin(t * 5.4 + bph)) * 7 * sit : 0;
    for (let i = 0; i < 2; i++) {
        const sgn = i === 0 ? -1 : 1;
        const spread = lerp(spreadN, spreadS, sit) * sgn;
        const sw = walk !== 0 ? Math.sin(gp + (i === 0 ? 0 : Math.PI)) : 0;
        const kneeX = x + spread * 0.62 + sw * 16 * (1 - sit);
        const kneeY = hy + lerp(58, 46, sit) - Math.abs(sw) * 6 * (1 - sit);
        const footX = x + spread + sw * 30 * (1 - sit);
        const footY = hy + lerp(120, 118, sit) -
            (walk !== 0 ? Math.max(0, sw) * 16 : 0) -
            (i === 1 ? bounce : 0);
        ik2(x, hy, footX, footY, THIGH, SHIN, sgn, _ik);
        ctx.strokeStyle = i === 0 ? dark : col;
        ctx.lineWidth = LIMB_W;
        ctx.beginPath();
        ctx.moveTo(x, hy);
        ctx.lineTo(lerp(_ik.mx, kneeX, 0.55), lerp(_ik.my, kneeY, 0.55));
        ctx.lineTo(_ik.ex, _ik.ey);
        ctx.stroke();

        ctx.lineWidth = LIMB_W * 0.9;
        ctx.beginPath();
        ctx.moveTo(_ik.ex - 5, _ik.ey);
        ctx.lineTo(_ik.ex + 11 * sgn, _ik.ey);
        ctx.stroke();
    }


    ctx.strokeStyle = col;
    ctx.lineWidth = LIMB_W * 1.35;
    ctx.beginPath();
    ctx.moveTo(neckX, neckY);
    ctx.lineTo(x, hy);
    ctx.stroke();


    const shX = neckX,
        shY = neckY + R * 0.05;

    let sipK = 0;
    if (sipper) {
        const u = ((t * 0.111 + sph * 0.31) % 1 + 1) % 1;
        sipK = sstep(0.30, 0.42, u) * (1 - sstep(0.60, 0.72, u));
    }

    let lhx, lhy;
    if (walk !== 0) {
        lhx = x - 26 - Math.sin(gp) * 30;
        lhy = hy + 6;
    } else if (sipper) {
        lhx = lerp(x - 56, headX - 26, sipK);
        lhy = lerp(hy - 4, headY + 12, sipK);
    } else {
        lhx = x - lerp(30, 56, sit);
        lhy = hy - 4 + Math.sin(t * 1.1 + bph) * 1.6;
    }
    ik2(shX, shY, lhx, lhy, UPARM, FOREARM, 1, _ik);
    ctx.strokeStyle = dark;
    ctx.lineWidth = LIMB_W * 0.92;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(_ik.mx, _ik.my);
    ctx.lineTo(_ik.ex, _ik.ey);
    ctx.stroke();
    const lhX = _ik.ex,
        lhY = _ik.ey;



    let rhx, rhy;
    if (walk !== 0) {
        rhx = x + 26 + Math.sin(gp + Math.PI) * 30;
        rhy = hy + 6;
    } else if (ready) {
        rhx = x + 30;
        rhy = hy - 30;
    } else {
        rhx = x + lerp(32, 62, sit);
        rhy = lerp(hy + 4, neckY + 6, sit * 0.55) + Math.sin(t * 0.9 + sph) * 2;
    }
    ik2(shX, shY, rhx, rhy, UPARM, FOREARM, -1, _ik);
    ctx.strokeStyle = col;
    ctx.lineWidth = LIMB_W;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(_ik.mx, _ik.my);
    ctx.lineTo(_ik.ex, _ik.ey);
    ctx.stroke();
    const rhX = _ik.ex,
        rhY = _ik.ey;


    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(headX, headY, HEAD_R, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.32)';
    ctx.lineWidth = Math.max(1.5, HEAD_R * 0.10);
    ctx.stroke();
    drawFace(ctx, headX, headY, turn, t, seed, sipK, ready);


    if (walk === 0) {
        if (sit > 0.35) drawController(ctx, x, hy - 30, col, ready, t, sit);
        if (sipper) drawMug(ctx, lhX, lhY, t, sph, sipK);
    }

    if (hadAlpha) ctx.globalAlpha = 1;
}

function drawFace(ctx, hx, hy, turn, t, seed, sipK, ready) {
    const eyeR = HEAD_R * 0.26;
    const ex = HEAD_R * 0.40;
    const ey = -HEAD_R * 0.10;
    const ox = turn * HEAD_R * 0.16;

    const bp = SEAT_JIT[(seed & 7) * 4];
    const bl = Math.sin(t * 1.7 + bp * 4.1);
    const blink = bl > 0.985;

    for (let i = 0; i < 2; i++) {
        const cx = hx + ox + (i === 0 ? -ex : ex);
        const cy = hy + ey;
        if (blink) {
            ctx.strokeStyle = '#141018';
            ctx.lineWidth = Math.max(1.5, eyeR * 0.5);
            ctx.beginPath();
            ctx.moveTo(cx - eyeR * 0.8, cy);
            ctx.lineTo(cx + eyeR * 0.8, cy);
            ctx.stroke();
            continue;
        }
        ctx.fillStyle = '#f6f6fa';
        ctx.beginPath();
        ctx.arc(cx, cy, eyeR, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#141018';
        ctx.beginPath();
        ctx.arc(cx + turn * eyeR * 0.5, cy + eyeR * 0.12, eyeR * 0.46, 0, TAU);
        ctx.fill();
    }

    ctx.strokeStyle = '#141018';
    ctx.lineWidth = Math.max(1.6, HEAD_R * 0.09);
    const my = hy + HEAD_R * 0.38;
    ctx.beginPath();
    if (sipK > 0.5) {
        ctx.arc(hx + ox, my - 2, HEAD_R * 0.16, 0, TAU);
    } else {
        const w = HEAD_R * 0.28;
        ctx.moveTo(hx + ox - w, my - (ready ? 3 : 0));
        ctx.quadraticCurveTo(hx + ox, my + (ready ? 7 : 4), hx + ox + w, my - (ready ? 3 : 0));
    }
    ctx.stroke();
}

function drawController(ctx, x, y, col, ready, t, sit) {
    const a = clamp((sit - 0.35) / 0.65, 0, 1);
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    const w = 44,
        h = 20;
    ctx.fillStyle = '#1c1720';
    rr(ctx, x - w / 2, y - h / 2, w, h, 8);
    ctx.fill();

    ctx.fillStyle = '#231c28';
    rr(ctx, x - w / 2 - 5, y - 4, 13, 16, 6);
    ctx.fill();
    rr(ctx, x + w / 2 - 8, y - 4, 13, 16, 6);
    ctx.fill();
    if (ready) {
        const pulse = 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(t * 3.4));
        ctx.fillStyle = col;
        ctx.globalAlpha = a * pulse;
        ctx.beginPath();
        ctx.arc(x + 11, y - 1, 3.4, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x - 11, y - 1, 3.4, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = a * 0.28 * pulse;
        rr(ctx, x - w / 2 - 6, y - h / 2 - 5, w + 12, h + 10, 12);
        ctx.fill();
    } else {
        ctx.fillStyle = 'rgba(200,190,210,0.30)';
        ctx.beginPath();
        ctx.arc(x + 11, y - 1, 3, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x - 11, y - 1, 3, 0, TAU);
        ctx.fill();
    }
    ctx.restore();
}

function drawMug(ctx, x, y, t, ph, sipK) {
    const tiltA = sipK * 0.55;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-tiltA);
    ctx.fillStyle = '#d8c6a6';
    rr(ctx, -9, -13, 18, 24, 4);
    ctx.fill();
    ctx.strokeStyle = '#d8c6a6';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(11, -2, 6.5, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#5a3320';
    rr(ctx, -6.5, -11, 13, 5, 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(232,224,240,0.16)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < STEAM_N; i++) {
        const sx = STEAM[i * 3],
            sp = STEAM[i * 3 + 1],
            sq = STEAM[i * 3 + 2];
        const rise = ((t * 18 * sp + sq * 30) % 34);
        const yy = -16 - rise;
        ctx.moveTo(sx, yy);
        ctx.quadraticCurveTo(sx + Math.sin(t * 2 + sq) * 5, yy - 8,
            sx + Math.sin(t * 2 + sq + 1) * 3, yy - 15);
    }
    ctx.stroke();
    ctx.restore();
}







const TAG_TX = new Float64Array(8),
    TAG_TY = new Float64Array(8),
    TAG_TA = new Float64Array(8);
const TAG_NAT = new Float64Array(8),
    TAG_CAP = new Float64Array(8);
const _tagOrder = [];
const TAG_GAP = 8;


function tagChrome(slot, ready) {
    const friend = slot >= 0 && SLOT_FRIEND[slot] === 1;
    const party = slot >= 0 && SLOT_PARTY[slot] === 1;
    const weak = slot >= 0 && ADV.weak[slot] === 1;
    return 54 + (friend || party ? 22 : 0) + (weak ? 24 : 0) + (ready ? 26 : 0);
}

const _clipped = new Map();

function clipName(ctx, s, maxW) {
    if (tw(ctx, s, F_NAMETAG, SP_NARROW) <= maxW) return s;
    const key = `${F_NAMETAG}|${Math.round(maxW)}|${s}`;
    let out = _clipped.get(key);
    if (out === undefined) {
        const ch = Array.from(s);
        let n = ch.length - 1;
        while (n > 1 && tw(ctx, ch.slice(0, n).join('').trimEnd() + '…', F_NAMETAG, SP_NARROW) > maxW) n--;
        out = ch.slice(0, n).join('').trimEnd() + '…';
        if (_clipped.size >= 64) _clipped.clear();
        _clipped.set(key, out);
    }
    return out;
}

function drawTags(ctx, t) {
    _tagOrder.length = 0;
    for (let s = 0; s < 8; s++) {
        TAG_A[s] = 0;
        if (!SLOT_ON[s]) continue;
        const a = animFor(s, false);
        let x = SLOT_X[s],
            hip = HIP_SIT,
            al = 1;
        if (a) {
            const u = clamp(a.t / a.dur, 0, 1);
            const sit = sstep(0.70, 1, u);
            x = lerp(a.fromX, SLOT_X[s], sstep(0, 0.78, u));
            hip = lerp(HIP_STAND, HIP_SIT, sit);
            al = sstep(0.10, 0.45, u);
        }
        TAG_TX[s] = x;
        TAG_TY[s] = hip - SPINE - HEAD_D - HEAD_R - 26;
        TAG_TA[s] = al;
        TAG_NAT[s] = SLOT_NAME[s] ?
            Math.max(96, tw(ctx, SLOT_NAME[s], F_NAMETAG, SP_NARROW) + tagChrome(s, SLOT_READY[s] === 1)) : 0;
        TAG_CAP[s] = Infinity;
        _tagOrder.push(s);
    }
    _tagOrder.sort((a, b) => TAG_TX[a] - TAG_TX[b]);
    for (let k = 1; k < _tagOrder.length; k++) {
        const a = _tagOrder[k - 1],
            b = _tagOrder[k];
        const d = TAG_TX[b] - TAG_TX[a] - TAG_GAP;
        const ha = TAG_NAT[a] / 2,
            hb = TAG_NAT[b] / 2;
        if (ha + hb <= d || d <= 0) continue;
        const ca = ha <= hb ? Math.min(ha, d / 2) : d - Math.min(hb, d / 2);
        TAG_CAP[a] = Math.min(TAG_CAP[a], ca * 2);
        TAG_CAP[b] = Math.min(TAG_CAP[b], (d - ca) * 2);
    }
    const hov = S.tagHover >= 0 && S.tagHover < 8 && SLOT_ON[S.tagHover] ? S.tagHover : -1;
    for (let k = 0; k <= _tagOrder.length; k++) {
        const s = k < _tagOrder.length ? _tagOrder[k] : hov;
        if (s < 0 || (k < _tagOrder.length && s === hov)) continue;
        drawTag(ctx, TAG_TX[s], TAG_TY[s], SLOT_NAME[s], SLOT_AV[s],
            SLOT_COLOUR[s], SLOT_HOST[s] === 1, SLOT_READY[s] === 1,
            s === S.mySlot, TAG_TA[s], t, s, s === hov ? Infinity : TAG_CAP[s]);
    }
    for (let i = 0; i < ANIM_N; i++) {
        const an = ANIMS[i];
        if (!an.on || !an.out) continue;
        const u = clamp(an.t / an.dur, 0, 1);
        const x = lerp(an.fromX, an.toX, sstep(0.22, 1, u));
        drawTag(ctx, x, HIP_STAND - SPINE - HEAD_D - HEAD_R - 26, an.name, an.av,
            an.colour, an.host, false, false, 1 - sstep(0.1, 0.6, u), t, -1);
    }
}




function drawTag(ctx, x, y, name, av, colIdx, host, ready, isMe, alpha, t, slot, cap = Infinity) {
    if (alpha <= 0.02 || !name) return;
    const friend = slot >= 0 && SLOT_FRIEND[slot] === 1;
    const party = slot >= 0 && SLOT_PARTY[slot] === 1;
    const mark = friend || party ? 22 : 0;
    const weak = slot >= 0 && ADV.weak[slot] === 1;
    const chrome = tagChrome(slot, ready);
    if (cap < Infinity) name = clipName(ctx, name, Math.max(24, cap - chrome));
    ctx.save();
    ctx.globalAlpha = alpha;
    const nw = tw(ctx, name, F_NAMETAG, SP_NARROW);
    const w = Math.max(96, nw + chrome);
    const x0 = x - w / 2;
    if (slot >= 0) {
        TAG_X0[slot] = x0;
        TAG_Y[slot] = y;
        TAG_W[slot] = w;
        TAG_A[slot] = alpha;
    }
    ctx.fillStyle = 'rgba(10,7,12,0.74)';
    rr(ctx, x0, y - 24, w, 34, 17);
    ctx.fill();
    ctx.strokeStyle = isMe ? C_ACCENT : party ? 'rgba(53,214,208,0.55)' : 'rgba(255,255,255,0.08)';
    ctx.lineWidth = isMe || party ? 2 : 1.4;
    ctx.stroke();

    drawUserPic(ctx, av, x0 + 20, y - 7, 12, PALETTE[colIdx & 7]);
    txt(ctx, name, x0 + 40, y - 1, F_NAMETAG, isMe ? '#ffffff' : C_INK, 'left', SP_NARROW);
    if (mark) {
        const mx = x0 + 40 + nw + 14,
            my = y - 7;
        if (party) {
            ctx.fillStyle = '#35d6d0';
            ctx.beginPath();
            ctx.arc(mx, my, 5.5, 0, TAU);
            ctx.fill();
        } else drawStar(ctx, mx, my, 8, '#ffd23c');
    }
    if (weak) {
        drawGauge(ctx, x0 + 40 + nw + mark + 14, y - 7, 8, C_WARN);
        if (S.tagHover === slot && ADV.tag[slot]) {

            const tt = ADV.tag[slot],
                ttw = tw(ctx, tt, F_TAGTIP, SP_NARROW) + 24;
            const th = Math.max(28, Math.round(TIP_PX * 1.5));
            ctx.fillStyle = 'rgba(10,7,12,0.88)';
            rr(ctx, x - ttw / 2, y + 16, ttw, th, th / 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,210,122,0.55)';
            ctx.lineWidth = 1.4;
            ctx.stroke();
            txt(ctx, tt, x, y + 16 + th / 2 + TIP_PX * 0.36, F_TAGTIP, C_WARN, 'center', SP_NARROW);
        }
    }
    if (ready) {
        const cx = x0 + w - 19,
            cy = y - 7;
        ctx.strokeStyle = C_OK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 7, cy);
        ctx.lineTo(cx - 2, cy + 5.5);
        ctx.lineTo(cx + 7, cy - 6);
        ctx.stroke();
    }
    if (host) drawCrown(ctx, x, y - 38, t);
    ctx.restore();
}

function drawStar(ctx, x, y, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * (Math.PI / 5);
        const k = i & 1 ? r * 0.45 : r;
        if (i === 0) ctx.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
        else ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    ctx.closePath();
    ctx.fill();
}

function drawCrown(ctx, x, y, t) {
    const bob = Math.sin(t * 2.1) * 1.6;
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.moveTo(x - 15, y + 8 + bob);
    ctx.lineTo(x - 15, y - 4 + bob);
    ctx.lineTo(x - 7.5, y + 2 + bob);
    ctx.lineTo(x, y - 8 + bob);
    ctx.lineTo(x + 7.5, y + 2 + bob);
    ctx.lineTo(x + 15, y - 4 + bob);
    ctx.lineTo(x + 15, y + 8 + bob);
    ctx.closePath();
    ctx.fill();
}



function drawSeatActions(ctx, t) {
    const K = SCENE_K;



    const hov = S.tagHover;
    for (let k = 0; k <= 8; k++) {
        const s = k < 8 ? k : hov;
        if (s < 0 || s > 7 || (k < 8 && s === hov) || !SLOT_ON[s] || TAG_A[s] < 0.5) continue;
        addHit('lobbytag', s, vx(TAG_X0[s]), vy(TAG_Y[s] - 24), TAG_W[s] * K, 34 * K);
    }



    if (_game) {
        for (let s = 0; s < 8; s++) {
            if (!SLOT_ON[s] || TAG_A[s] < 0.5 || s === S.mySlot || SLOT_ADDED[s] || !SLOT_PID[s]) continue;
            if (!chipWanted(SLOT_PID[s])) continue;
            const d = 24 * UK;
            const cx = vx(TAG_X0[s]) - 3 * UK,
                cy = vy(TAG_Y[s] - 24) - 3 * UK;
            drawFriendChip(ctx, _game, SLOT_PID[s], {
                n: SLOT_NAME[s],
                av: SLOT_AV[s]
            }, cx - d / 2, cy - d / 2, {
                h: d,
                px: Math.max(11, Math.round(13 * UK)),
                src: 'seat',
                mini: true,
                tip: 'up'
            });
        }
    }





    if (S.teams && S.ok) {
        for (let i = 0; i < EMPTY_N; i++) {
            const side = EMPTY_TEAM[i];
            if (side < 0 || side === S.myTeam) continue;
            const co = COUCH[side === 1 ? 1 : 0];
            const step = co.seats > 0 ? (co.x1 - co.x0 - ARM_W * 2) / co.seats : SEAT_W;
            const w = Math.min(160 * UK, step * K * 0.92),
                h = 44 * UK;
            const x = vx(EMPTY_X[i]) - w / 2,
                y = vy(SEAT_Y + 42) - h / 2;
            const hv = hoverIdxOf('lobbyside') === i;
            const ink = side === 1 ? '58,160,255' : '255,90,60';
            addHit('lobbyside', i, x, y, w, h);
            ctx.fillStyle = hv ? `rgba(${ink},0.32)` : 'rgba(12,9,14,0.84)';
            rr(ctx, x, y, w, h, h / 2);
            ctx.fill();
            ctx.strokeStyle = `rgba(${ink},${hv ? 1 : 0.75})`;
            ctx.lineWidth = 2;
            ctx.stroke();
            cushionLabel(ctx, S.sideStr, x, y, w, h, hv ? '#ffffff' : C_INK);
        }
    }
    if (!S.canEdit || !S.ok) return;

    for (let s = 1; s < 8; s++) {
        if (!SLOT_ON[s] || TAG_A[s] < 0.5 || s === S.mySlot) continue;
        const cx = vx(TAG_X0[s] + TAG_W[s]) - 2 * UK,
            cy = vy(TAG_Y[s] - 24) + 2 * UK;
        const armed = S.kickSlot === s && S.kickT > 0;
        if (armed) {
            ctx.font = FB_BTN;
            const pw = tw(ctx, S.kickStr, FB_BTN, SP_NARROW) + 28 * UK,
                ph = 28 * UK;
            const px = cx - pw / 2,
                py = cy - ph - 6 * UK;
            addHit('lobbykick', s, px, py, pw, ph + 12 * UK);
            ctx.fillStyle = 'rgba(90,18,16,0.94)';
            rr(ctx, px, py, pw, ph, ph / 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,106,90,0.75)';
            ctx.lineWidth = 1.6;
            ctx.stroke();
            txt(ctx, S.kickStr, cx, py + ph * 0.68, FB_BTN, '#ffd8d2', 'center', SP_NARROW);
        } else {
            const r = 10 * UK;
            addHit('lobbykick', s, cx - r - 6 * UK, cy - r - 6 * UK, (r + 6 * UK) * 2, (r + 6 * UK) * 2);
            ctx.fillStyle = 'rgba(30,14,18,0.92)';
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, TAU);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,106,90,0.55)';
            ctx.lineWidth = 1.4;
            ctx.stroke();
            const d = r * 0.42;
            ctx.strokeStyle = '#ff8a7a';
            ctx.lineWidth = 2 * UK;
            ctx.beginPath();
            ctx.moveTo(cx - d, cy - d);
            ctx.lineTo(cx + d, cy + d);
            ctx.moveTo(cx + d, cy - d);
            ctx.lineTo(cx - d, cy + d);
            ctx.stroke();
        }
    }

    for (let i = 0; i < EMPTY_N; i++) {
        const co = COUCH[EMPTY_TEAM[i] === 1 ? 1 : 0];
        const step = co.seats > 0 ? (co.x1 - co.x0 - ARM_W * 2) / co.seats : SEAT_W;
        const w = Math.min(150 * UK, step * K * 0.9),
            h = 44 * UK;
        const x = vx(EMPTY_X[i]) - w / 2,
            y = vy(BACK_TOP + 56) - h / 2;
        const hv = hoverIdxOf('lobbybot') === i;
        addHit('lobbybot', i, x, y, w, h);
        ctx.fillStyle = hv ? 'rgba(255,186,110,0.16)' : 'rgba(12,9,14,0.62)';
        rr(ctx, x, y, w, h, h / 2);
        ctx.fill();
        ctx.strokeStyle = hv ? 'rgba(255,186,110,0.7)' : 'rgba(255,186,110,0.30)';
        ctx.lineWidth = 1.6;
        if (typeof ctx.setLineDash === 'function') ctx.setLineDash([5 * UK, 4 * UK]);
        ctx.stroke();
        if (typeof ctx.setLineDash === 'function') ctx.setLineDash(NO_DASH);
        cushionLabel(ctx, S.addBotStr, x, y, w, h, hv ? C_ACCENT : C_DIM);
    }
}



function cushionLabel(ctx, s, x, y, w, h, fill) {
    const maxW = w - 14 * UK,
        sp = s.indexOf(' ');
    if (sp > 0 && tw(ctx, s, FB_BTN, SP_NARROW) > maxW / 0.85) {
        const fpx = parseFloat(FB_BTN.split(' ')[1]) || 15,
            cap = 0.72 * fpx,
            gap = 0.22 * fpx;
        const at = s.lastIndexOf(' ', Math.ceil(s.length / 2)) > 0 ? s.lastIndexOf(' ', Math.ceil(s.length / 2)) : sp;
        txt(ctx, s.slice(0, at), x + w / 2, y + h / 2 - gap / 2, FB_BTN, fill, 'center', SP_NARROW, maxW);
        txt(ctx, s.slice(at + 1), x + w / 2, y + h / 2 + gap / 2 + cap, FB_BTN, fill, 'center', SP_NARROW, maxW);
    } else txt(ctx, s, x + w / 2, y + h * 0.64, FB_BTN, fill, 'center', SP_NARROW, maxW);
}
const NO_DASH = [];


let _game = null;

function hoverIdxOf(id) {
    return _game ? hoverIdx(_game, id) : -1;
}


function boardPanel(ctx, b) {
    ctx.fillStyle = 'rgba(12,9,14,0.74)';
    rr(ctx, b.x, b.y, b.w, b.h, 18 * UK);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,186,110,0.16)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
}

function drawRoomBoard(ctx, t) {
    const b = LB,
        u = UK;
    const x = b.x + 24 * u,
        y = b.y,
        w = b.w - 48 * u;
    boardPanel(ctx, b);
    txt(ctx, S.roomNameUp, x, y + 44 * u, FB_NAME, C_INK, 'left', SP_WIDE, w);
    ctx.fillStyle = 'rgba(255,186,110,0.30)';
    ctx.fillRect(x, y + 56 * u, 96 * u, 2);
    if (!S.ok) {
        txt(ctx, S.subStr, x, y + 96 * u, FB_SUB, C_DIM, 'left', SP_NARROW, w);
        if (S.netStr) txt(ctx, S.netStr, x, y + 124 * u, FB_TINY, C_FAINT, 'left', SP_MID, w);
        return;
    }
    let subY;
    if (!S.public && S.codeStr) {
        txt(ctx, S.codeLabel, x, y + BL.label, FB_TINY, C_FAINT, 'left', SP_WIDE, w);
        const pulse = 0.82 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.8));
        ctx.save();
        ctx.globalAlpha = pulse;
        txt(ctx, S.codeStr, x - 2, y + BL.code, FB_CODE, C_ACCENT, 'left', '8px', w);
        ctx.restore();
        subY = y + BL.sub;
        txt(ctx, S.subStr, x, subY, FB_NOTE, C_DIM, 'left', SP_NARROW, w);
    } else {
        const bw = 128 * u,
            bh = BL.pubPill,
            by = y + 70 * u;
        ctx.fillStyle = 'rgba(126,224,138,0.12)';
        rr(ctx, x, by, bw, bh, bh / 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(126,224,138,0.42)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = C_OK;
        ctx.beginPath();
        ctx.arc(x + 20 * u, by + bh / 2, 5 * u, 0, TAU);
        ctx.fill();
        txt(ctx, S.publicStr, x + 34 * u, by + bh * 0.68, FB_BTN, C_OK, 'left', SP_MID, bw - 44 * u);
        if (S.codeLine) txt(ctx, S.codeLine, x + bw + 16 * u, by + bh * 0.68, FB_TINY, C_FAINT, 'left', SP_MID, w - bw - 16 * u);
        subY = y + BL.pubSub;
        txt(ctx, S.subStr, x, subY, FB_NOTE, C_DIM, 'left', SP_NARROW, w);
    }


    const playersY = Math.max(y + 176 * u, subY + BL.players);
    txt(ctx, S.playersStr, x, playersY, FB_TINY, C_FAINT, 'left', SP_MID, w * 0.5);
    if (S.netStr) txt(ctx, S.netStr, x + w, playersY, FB_TINY, C_FAINT, 'right', SP_NARROW, w * 0.5);
    const ruleY = playersY + BL.rule;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(x, ruleY, w, 1);


    const headY = ruleY + (BL.head - BL.rule);
    txt(ctx, S.frHead, x, headY, FB_TINY, C_FAINT, 'left', SP_WIDE, w * 0.6);
    if (S.frRight) txt(ctx, S.frRight, x + w, headY, FB_TINY, C_OK, 'right', SP_NARROW, w * 0.4);


    const lh = BL.linkH,
        ly = b.y + b.h - lh - 14 * u;
    const rowH = BL.rowH,
        rows0 = headY + (BL.rows - BL.head);
    const frN = Math.min(FR_N, Math.max(0, Math.floor((ly - 6 * u - rows0) / rowH + 1e-6)));




    const bw = frN ? Math.min(w * 0.45, Math.max(104 * u,
        Math.max(tw(ctx, S.inviteStr, FB_BTN, SP_NARROW), tw(ctx, S.invitedStr, FB_BTN, SP_NARROW)) + 14 * u)) : 0;
    for (let i = 0; i < frN; i++) {
        const f = FR[i];
        const top = rows0 + i * rowH,
            cy = top + rowH / 2;
        const bh = BL.pillH,
            bx = x + w - bw,
            by = cy - bh / 2;
        addHit('lobbyfr', i, x - 8 * u, top, w - bw, rowH);
        drawUserPic(ctx, f.av, x + 14 * u, cy, 14 * u, PALETTE[f.colour & 7]);
        txt(ctx, f.name, x + 38 * u, top + BL.nameAt, FB_FNAME, C_INK, 'left', SP_NARROW, w - bw - 48 * u);
        if (f.line) txt(ctx, f.line, x + 38 * u, top + BL.lineAt, FB_TINY, f.ink || C_FAINT, 'left', SP_OFF, w - bw - 48 * u);
        if (f.kind) {
            const done = f.kind === FRK_DONE;
            const hv = !done && hoverIdxOf('lobbyfrb') === i;
            addHit('lobbyfrb', i, bx, by - 4 * u, bw, bh + 8 * u);
            ctx.fillStyle = done ? 'rgba(126,224,138,0.10)' : hv ? 'rgba(255,186,110,0.24)' : 'rgba(255,186,110,0.12)';
            rr(ctx, bx, by, bw, bh, bh / 2);
            ctx.fill();
            ctx.strokeStyle = done ? 'rgba(126,224,138,0.40)' : 'rgba(255,186,110,0.55)';
            ctx.lineWidth = 1.4;
            ctx.stroke();
            txt(ctx, f.btn, bx + bw / 2, by + bh * 0.68, FB_BTN, done ? C_OK : C_ACCENT, 'center', SP_NARROW, bw - 12 * u);
        }
    }

    if (!FR_N && S.frNote) {
        ctx.font = FB_NOTE;
        if ('letterSpacing' in ctx) ctx.letterSpacing = SP_OFF;
        const lstep = Math.round(NOTE_PX * 1.3),
            noteY = headY + (BL.note - BL.head);
        const fits = (n) => n <= 4 && noteY + (n - 1) * lstep + DESC * NOTE_PX <= ly - 6 * u;
        let lines = wrap(ctx, S.frNote, w, 0);



        if (!fits(lines.length) && S.frNoteShort) lines = wrap(ctx, S.frNoteShort, w, 0);
        for (let i = 0; i < lines.length && fits(i + 1); i++) {
            txt(ctx, lines[i], x, noteY + i * lstep, FB_NOTE, C_DIM, 'left', SP_OFF, w);
        }
    }





    const hv = hoverIdxOf('lobbylink') === 0;
    const keyed = S.zone === 0 && !S.modsOpen && S.foci[S.focus] === F_LINK && S.focus < S.nFoci;
    const lit = hv || keyed;
    addHit('lobbylink', 0, x, ly, w, lh);
    ctx.fillStyle = lit ? 'rgba(255,186,110,0.20)' : 'rgba(255,255,255,0.05)';
    rr(ctx, x, ly, w, lh, lh / 2);
    ctx.fill();
    ctx.strokeStyle = keyed ? `rgba(255,186,110,${0.62 + 0.3 * (0.5 + 0.5 * Math.sin(t * 4))})` :
        hv ? 'rgba(255,186,110,0.7)' : 'rgba(255,186,110,0.32)';
    ctx.lineWidth = keyed ? 2.2 : 1.6;
    ctx.stroke();
    drawLinkGlyph(ctx, x + 26 * u, ly + lh / 2, 8 * u, lit ? C_ACCENT : C_DIM);
    txt(ctx, S.linkStr, x + w / 2 + 10 * u, ly + lh * 0.66, FB_BTN, lit ? C_ACCENT : C_INK, 'center', SP_MID, w - 70 * u);
}


function drawLinkGlyph(ctx, x, y, r, ink) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.5, r * 0.28);
    rr(ctx, x - r * 1.5, y - r * 0.55, r * 1.7, r * 1.1, r * 0.55);
    ctx.stroke();
    rr(ctx, x - r * 0.2, y - r * 0.55, r * 1.7, r * 1.1, r * 0.55);
    ctx.stroke();
}


function drawSettingsBoard(ctx, t) {
    const b = RB,
        u = UK;
    const x = b.x,
        y = b.y,
        w = b.w;
    boardPanel(ctx, b);

    let titleR = x + w * 0.55 + 24 * u;
    if (S.ur) {
        ctx.font = FB_BTN;

        const pw = Math.min(tw(ctx, S.urStr, FB_BTN, SP_MID) + 26 * u, w * 0.5),
            ph = BL.urH;
        const px = x + w - 24 * u - pw,
            py = y + BL.title - ph * 0.68;
        titleR = Math.min(titleR, px - 12 * u);
        ctx.fillStyle = 'rgba(255,186,110,0.14)';
        rr(ctx, px, py, pw, ph, ph / 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,186,110,0.55)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        txt(ctx, S.urStr, px + pw / 2, py + ph * 0.68, FB_BTN, C_ACCENT, 'center', SP_MID, pw - 16 * u);
    } else if (S.boardSub) {
        const sw = Math.min(tw(ctx, S.boardSub, FB_TINY, SP_MID), w * 0.4);
        titleR = Math.min(titleR, x + w - 24 * u - sw - 12 * u);
        txt(ctx, S.boardSub, x + w - 24 * u, y + BL.title, FB_TINY, S.canEdit ? C_ACCENT : C_FAINT, 'right', SP_MID, w * 0.4);
    }
    txt(ctx, S.boardTitle, x + 24 * u, y + BL.title, FB_TITLE, C_INK, 'left', SP_WIDE, titleR - (x + 24 * u));
    if (!S.ok) return;




    const rowH = BL.setPitch,
        top0 = y + BL.setTop,
        base = BL.setBase;
    const vx = x + w - 130 * u;
    const lx = x + w - 232 * u,
        rx = x + w - 28 * u;
    const keys = S.zone === 1 && !S.modsOpen;
    for (let i = 0; i < ROW_N; i++) {
        const top = top0 + i * rowH,
            cy = top + rowH / 2;
        const focus = keys && S.row === i;
        addHit('lobbyrow', i, x + 8 * u, top, w - 16 * u, rowH);
        if (focus || ROW_PULSE[i] > 0) {
            const k = ROW_PULSE[i] / PULSE_S;
            ctx.fillStyle = focus ? 'rgba(255,186,110,0.10)' : `rgba(255,186,110,${(0.20 * k).toFixed(3)})`;
            rr(ctx, x + 10 * u, top + 2 * u, w - 20 * u, rowH - 4 * u, 10 * u);
            ctx.fill();
            if (focus) {
                ctx.strokeStyle = `rgba(255,186,110,${0.40 + 0.25 * (0.5 + 0.5 * Math.sin(t * 4))})`;
                ctx.lineWidth = 1.6;
                ctx.stroke();
            }
        }


        const ss = ROW_SUG_SLOT[i];
        let labelMax = 200 * u;
        if (ss >= 0 && ss < 8 && SLOT_ON[ss]) {
            const st = ROW_SUG_TXT[i];
            const pw = Math.min(tw(ctx, st, FB_BTN, SP_NARROW) + (S.canEdit ? 62 : 44) * u, 190 * u);
            const ph = 28 * u,
                px = lx - 22 * u - pw,
                py = cy - ph / 2;
            labelMax = Math.max(40 * u, px - (x + 26 * u) - 8 * u);
            if (S.canEdit) addHit('lobbysug', i, px, py - 4 * u, pw, ph + 8 * u);
            const glow = 0.5 + 0.5 * Math.sin(t * 3.2);
            ctx.fillStyle = `rgba(255,186,110,${(0.14 + 0.08 * glow).toFixed(3)})`;
            rr(ctx, px, py, pw, ph, ph / 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,186,110,0.65)';
            ctx.lineWidth = 1.4;
            ctx.stroke();
            drawUserPic(ctx, SLOT_AV[ss], px + 15 * u, cy, 10 * u, PALETTE[SLOT_COLOUR[ss] & 7]);
            txt(ctx, st, px + 31 * u, cy + 5 * u + 0.36 * BL.dB, FB_BTN, '#ffe2c2', 'left', SP_NARROW, pw - (S.canEdit ? 56 : 38) * u);
            if (S.canEdit) drawTick(ctx, px + pw - 15 * u, cy, 6 * u, C_OK);
        }
        const label = i === R_ROUNDS && S.firstShown ? WINS_NEEDED_TR : ROW_TR[i];
        txt(ctx, label, x + 26 * u, cy + base, FB_ROW, focus ? C_INK : C_DIM, 'left', SP_NARROW, labelMax);

        const prop = S.propRow === i && S.prop;
        const val = prop ? S.propStr : ROW_VAL[i];

        txt(ctx, val, vx, cy + base, FB_VAL, prop ? C_ACCENT : focus ? '#ffffff' : C_INK, 'center', SP_NARROW, 172 * u);
        if (i === R_MODS) {
            drawGridGlyph(ctx, rx, cy, 7 * u, focus ? C_ACCENT : C_DIM);
        } else if (ROW_EDIT[i]) {
            const hl = hoverIdxOf('lobbyarr') === i * 2,
                hr = hoverIdxOf('lobbyarr') === i * 2 + 1;
            addHit('lobbyarr', i * 2, lx - 18 * u, top, 36 * u, rowH);
            addHit('lobbyarr', i * 2 + 1, rx - 18 * u, top, 36 * u, rowH);

            if (i === R_SEATS && S.seatsAtFloor) drawPadlock(ctx, lx, cy, 7 * u, hl ? C_ACCENT : focus ? C_INK : C_FAINT);
            else drawArrow(ctx, lx, cy, -1, 7 * u, hl ? C_ACCENT : focus ? C_INK : C_FAINT);
            drawArrow(ctx, rx, cy, 1, 7 * u, hr ? C_ACCENT : focus ? C_INK : C_FAINT);
        }
    }




    const cjk = isCJK();
    const lastBot = top0 + (ROW_N - 1) * rowH + rowH / 2 + base + BL.rowPx * (cjk ? 0.12 : 0.04);
    const clear = (ly) => ly - NOTE_PX * (cjk ? 0.88 : ASC) >= lastBot + Math.max(0.2 * Math.min(NOTE_PX, BL.rowPx), BL.apart) - 0.01;


    if (ADV.who) {
        if (ADV.seats) drawGauge(ctx, x + 13 * u, top0 + R_SEATS * rowH + rowH / 2, 5 * u, C_WARN);
        if (ADV.rounds) drawGauge(ctx, x + 13 * u, top0 + R_ROUNDS * rowH + rowH / 2, 5 * u, C_WARN);

        const recY = y + b.h - 8 * u,
            lh = Math.round(NOTE_PX * 1.2);
        if (clear(recY - lh)) txt(ctx, ADV.who, x + w / 2, recY - lh, FB_NOTE, C_WARN, 'center', SP_NARROW, w - 40 * u);
        txt(ctx, ADV.rec, x + w / 2, recY, FB_NOTE, C_WARN, 'center', SP_NARROW, w - 40 * u);
    } else {

        const recY = y + b.h - 8 * u,
            lh = Math.round(NOTE_PX * 1.2);
        const both = !!(S.winHint && S.boardNote) && clear(recY - lh);
        const oneY = clear(y + b.h - 18 * u) ? y + b.h - 18 * u : recY;
        if (S.winHint && (both || !S.boardNote) && clear(both ? recY - lh : oneY)) {
            txt(ctx, S.winHint, x + w / 2, both ? recY - lh : oneY, FB_NOTE, C_DIM, 'center', SP_NARROW, w - 40 * u);
        }
        if (S.boardNote) txt(ctx, S.boardNote, x + w / 2, both ? recY : oneY, FB_NOTE, S.ur ? C_ACCENT : C_FAINT, 'center', SP_NARROW, w - 40 * u);
    }
}


function drawGauge(ctx, x, y, r, ink) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.5, r * 0.3);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y + r * 0.35, r, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.35);
    ctx.lineTo(x - r * 0.7, y - r * 0.05);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(x, y + r * 0.35, r * 0.22, 0, TAU);
    ctx.fill();
    ctx.lineCap = 'butt';
}

function drawArrow(ctx, x, y, dir, r, ink) {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(x + dir * r, y);
    ctx.lineTo(x - dir * r * 0.7, y - r);
    ctx.lineTo(x - dir * r * 0.7, y + r);
    ctx.closePath();
    ctx.fill();
}

function drawTick(ctx, x, y, r, ink) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(2, r * 0.42);
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x - r * 0.3, y + r * 0.75);
    ctx.lineTo(x + r, y - r * 0.85);
    ctx.stroke();
}


function drawPadlock(ctx, x, y, r, ink) {
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.5, r * 0.28);
    ctx.beginPath();
    ctx.arc(x, y - r * 0.15, r * 0.55, Math.PI, 0);
    ctx.stroke();
    rr(ctx, x - r * 0.85, y - r * 0.15, r * 1.7, r * 1.25, r * 0.22);
    ctx.fill();
}


function drawGridGlyph(ctx, x, y, r, ink) {
    ctx.fillStyle = ink;
    const s = r * 0.8,
        g = r * 0.35;
    ctx.fillRect(x - s - g / 2, y - s - g / 2, s, s);
    ctx.fillRect(x + g / 2, y - s - g / 2, s, s);
    ctx.fillRect(x - s - g / 2, y + g / 2, s, s);
    ctx.fillRect(x + g / 2, y + g / 2, s, s);
}


const CHAT_CHIP_W = 84;

function drawBar(ctx, t) {
    ctx.fillStyle = C_PANEL;
    ctx.fillRect(0, BAR_Y, W, H - BAR_Y);
    ctx.fillStyle = 'rgba(255,186,110,0.16)';
    ctx.fillRect(0, BAR_Y, W, 2);

    let chatAt = -1;
    if (S.nFoci <= 0) {
        setChatButton(null);
        return;
    }


    if (S.chipDirty) {
        let total = 0;
        let shown = 0;
        for (let i = 0; i < S.nFoci; i++) {
            const id = S.foci[i];
            if (id === F_LINK) {
                CHIP_W[i] = 0;
                continue;
            }
            shown++;
            if (id === F_CHAT) {
                CHIP_W[i] = CHAT_CHIP_W;
                total += CHIP_W[i];
                continue;
            }
            if (id === F_READY) {
                CHIP_W[i] = tw(ctx, S.readyStr, F_CHIPV, SP_MID) + 76;
                total += CHIP_W[i];
                continue;
            }
            const lw = tw(ctx, FOCUS_TR[id], F_CHIP, SP_MID);
            const vs = chipValue(id);
            const vwid = vs ? tw(ctx, vs, F_CHIPV, SP_NARROW) + 14 : 0;
            const extra = id === F_COLOUR ? 34 : 0;
            CHIP_W[i] = lw + vwid + extra + 44;
            total += CHIP_W[i];
        }


        let gap = 18;
        if (total + gap * (shown - 1) > W - 48) gap = 10;
        let cx = Math.max(16, (W - (total + gap * (shown - 1))) / 2);
        for (let i = 0; i < S.nFoci; i++) {
            CHIP_X[i] = cx;
            if (S.foci[i] !== F_LINK) cx += CHIP_W[i] + gap;
        }
        S.chipDirty = false;
    }

    const cy = BAR_Y + 26;
    const barKeys = S.zone === 0 && !S.modsOpen;

    for (let i = 0; i < S.nFoci; i++) {
        const id = S.foci[i];
        if (id === F_LINK) continue;
        const on = barKeys && i === S.focus;
        const dis = id === F_START && !S.canStart;
        const x = CHIP_X[i];
        const w = CHIP_W[i];
        const pulse = on ? 0.5 + 0.5 * (0.5 + 0.5 * Math.sin(t * 4)) : 0;

        addHit('lobbychip', i, CHIP_X[i], cy, w, 48);
        if (id === F_READY) {
            drawReadyChip(ctx, x, cy, w, on, t);
            continue;
        }
        ctx.fillStyle = on ? 'rgba(255,186,110,0.13)' : 'rgba(255,255,255,0.035)';
        rr(ctx, x, cy, w, 48, 24);
        ctx.fill();
        ctx.strokeStyle = on ? `rgba(255,186,110,${0.45 + 0.35 * pulse})` :
            'rgba(255,255,255,0.07)';
        ctx.lineWidth = on ? 2.2 : 1.4;
        ctx.stroke();

        if (id === F_CHAT) {
            chatAt = i;
            drawChatGlyph(ctx, x + w / 2, cy + 24, 13, on ? C_ACCENT : C_DIM, chatBoxOpen());
            continue;
        }
        let tx = x + 22;
        if (id === F_COLOUR) {
            ctx.fillStyle = PALETTE[(S.myColourIdx || 0) & 7];
            ctx.beginPath();
            ctx.arc(tx + 10, cy + 24, 10, 0, TAU);
            ctx.fill();
            tx += 34;
        }
        const lblCol = dis ? 'rgba(200,190,210,0.46)' : (on ? C_ACCENT : C_DIM);
        txt(ctx, FOCUS_TR[id], tx, cy + 31, F_CHIP, lblCol, 'left', SP_MID);
        const vs = chipValue(id);
        if (vs) {
            const lw = tw(ctx, FOCUS_TR[id], F_CHIP, SP_MID);
            let vc = on ? '#ffffff' : C_INK;
            if (id === F_TEAM) vc = S.myTeam === 1 ? '#3aa0ff' : '#ff5a3c';
            txt(ctx, vs, tx + lw + 14, cy + 31, F_CHIPV, vc, 'left', SP_NARROW);
        }
    }



    if (chatAt >= 0 && !S.modsOpen && !(_game && _game.socialOpen)) {
        CHAT_BTN.x = CHIP_X[chatAt];
        CHAT_BTN.y = cy;
        CHAT_BTN.w = CHIP_W[chatAt];
        CHAT_BTN.h = 48;
        setChatButton(CHAT_BTN);
    } else setChatButton(null);





    if (controlPairs(S.hintStr)) {
        if (!S.modsOpen) hint(ctx, W, 0, S.hintStr, t, LB.w, 0, {
            left: LB.x,
            bottom: toastTop() - 12
        });
    } else {



        const hy = Math.max(BAR_Y + 92, BAR_Y + 74 + Math.round(HINT_PX * (0.34 + ASC)));
        txt(ctx, S.hintStr, W / 2, hy, F_HINT, C_FAINT, 'center', SP_WIDE, W - 48);
    }
}








function drawReadyChip(ctx, x, y, w, on, t) {
    const h = 48;
    if (!S.myReady) {
        const p = (t * 0.8) % 1;
        const g = 2 + p * 6;
        ctx.strokeStyle = `rgba(126,224,138,${(0.6 * (1 - p)).toFixed(3)})`;
        ctx.lineWidth = 2;
        rr(ctx, x - g, y - g, w + g * 2, h + g * 2, h / 2 + g);
        ctx.stroke();
        ctx.fillStyle = C_OK;
        rr(ctx, x, y, w, h, h / 2);
        ctx.fill();
        if (on) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.4;
            ctx.stroke();
        }
        txt(ctx, S.readyStr, x + w / 2, y + 31, F_CHIPV, '#0f2a16', 'center', SP_MID);
        return;
    }
    ctx.fillStyle = 'rgba(126,224,138,0.12)';
    rr(ctx, x, y, w, h, h / 2);
    ctx.fill();
    ctx.strokeStyle = on ? 'rgba(126,224,138,0.95)' : 'rgba(126,224,138,0.55)';
    ctx.lineWidth = on ? 2.4 : 1.6;
    ctx.stroke();
    txt(ctx, S.readyStr, x + w / 2, y + 31, F_CHIPV, C_OK, 'center', SP_MID);
}


function drawChatGlyph(ctx, x, y, r, ink, open) {
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = 2.2;
    rr(ctx, x - r * 1.25, y - r * 0.9, r * 2.5, r * 1.6, r * 0.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.55, y + r * 0.7);
    ctx.lineTo(x - r * 0.75, y + r * 1.25);
    ctx.lineTo(x - r * 0.05, y + r * 0.7);
    ctx.stroke();
    if (open) return;
    for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(x + i * r * 0.6, y - r * 0.1, r * 0.16, 0, TAU);
        ctx.fill();
    }
}

function chipValue(id) {
    if (id === F_COLOUR) return S.myColourName;
    if (id === F_TEAM) return S.teamStr;
    return '';
}


const toastH = () => Math.max(42, Math.round(TOAST_PX * 1.75));
const toastTop = () => BAR_Y - 32 - toastH();

function drawToast(ctx, t) {
    if (!S.msg || S.msgT <= 0) return;
    const a = clamp(S.msgT / 0.5, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    const w = Math.min(W - 32, tw(ctx, S.msg, F_SUB, SP_WIDE) + 56);
    const th = toastH();
    const x = (W - w) / 2,
        y = toastTop();
    const warn = S.msgBad === 'warn';
    ctx.fillStyle = warn ? 'rgba(52,38,10,0.88)' : S.msgBad ? 'rgba(60,14,14,0.86)' : 'rgba(14,42,22,0.86)';
    rr(ctx, x, y, w, th, th / 2);
    ctx.fill();
    ctx.strokeStyle = warn ? 'rgba(255,210,122,0.55)' : S.msgBad ? 'rgba(255,106,90,0.5)' : 'rgba(126,224,138,0.5)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    txt(ctx, S.msgUp, W / 2, y + Math.round(th * 0.64), F_SUB,
        warn ? C_WARN : S.msgBad ? C_BAD : C_OK, 'center', SP_WIDE, w - 40);
    ctx.restore();
}


function drawModsGrid(ctx, t) {
    const u = UK;
    addHit('lobbymodbg', 0, 0, 0, W, H);
    ctx.fillStyle = 'rgba(5,4,7,0.66)';
    ctx.fillRect(0, 0, W, BAR_Y);
    const pad = 28 * u,
        gx = 14 * u,
        gy = 10 * u,
        ch = 60 * u;

    const rows = Math.ceil(GRID_N / GRID_COLS);
    const pw = Math.min(1180 * u, W - 32),
        ph = Math.min(70 * u + rows * (ch + gy) - gy + 98 * u, BAR_Y - 24);
    const px = (W - pw) / 2,
        py = Math.max(12, (BAR_Y - ph) / 2);
    addHit('lobbymodpanel', 0, px, py, pw, ph);
    ctx.fillStyle = 'rgba(16,12,18,0.97)';
    rr(ctx, px, py, pw, ph, 20 * u);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,186,110,0.28)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    txt(ctx, S.gridTitle, px + 30 * u, py + 42 * u, FB_TITLE, C_INK, 'left', SP_WIDE, pw * 0.4);
    txt(ctx, S.gridSub, px + pw - 30 * u, py + 42 * u, FB_NOTE, C_FAINT, 'right', SP_MID, pw * 0.55);

    const cw = (pw - pad * 2 - gx * (GRID_COLS - 1)) / GRID_COLS;
    const ty0 = py + 70 * u;



    const lab = Math.min(50 * u, Math.max(tw(ctx, S.onStr, FB_BTN, SP_MID), tw(ctx, S.offStr, FB_BTN, SP_MID)));
    for (let g = 0; g < GRID_N; g++) {
        const i = GRID_IDX[g];
        const col = g % GRID_COLS,
            row = (g / GRID_COLS) | 0;
        const tx = px + pad + col * (cw + gx),
            ty = ty0 + row * (ch + gy),
            cy = ty + ch / 2;
        const on = MOD_ON[i] === 1,
            sel = g === S.modSel;
        addHit('lobbymod', g, tx, ty, cw, ch);
        ctx.fillStyle = on ? 'rgba(255,186,110,0.15)' : 'rgba(255,255,255,0.04)';
        rr(ctx, tx, ty, cw, ch, 12 * u);
        ctx.fill();
        ctx.strokeStyle = sel ? `rgba(255,186,110,${0.55 + 0.3 * (0.5 + 0.5 * Math.sin(t * 4))})` :
            on ? 'rgba(255,186,110,0.40)' : 'rgba(255,255,255,0.08)';
        ctx.lineWidth = sel ? 2.2 : 1.4;
        ctx.stroke();
        drawModIcon(ctx, MOD_KEYS[i], tx + 32 * u, cy, 34 * u, on ? C_ACCENT : C_DIM, C_ACCENT);
        const sg = MOD_SUG[i];
        const face = sg >= 0 && sg < 8 && SLOT_ON[sg];
        const lx = tx + cw - 16 * u - lab,
            fx = lx - 24 * u;
        const nameW = (face ? fx - 18 * u : lx - 12 * u) - (tx + 60 * u);
        txt(ctx, MOD_NAMES[i], tx + 60 * u, cy + 6 * u, FB_GRID, on ? '#ffffff' : C_INK, 'left', SP_NARROW, nameW);
        txt(ctx, on ? S.onStr : S.offStr, tx + cw - 16 * u, cy + 6 * u, FB_BTN, on ? C_OK : C_FAINT, 'right', SP_MID, 50 * u);
        if (face) {

            ctx.fillStyle = 'rgba(255,186,110,0.22)';
            ctx.beginPath();
            ctx.arc(fx, cy, 15 * u, 0, TAU);
            ctx.fill();
            drawUserPic(ctx, SLOT_AV[sg], fx, cy, 11 * u, PALETTE[SLOT_COLOUR[sg] & 7]);
            txt(ctx, MOD_SUG_V[i] ? '+' : '−', fx + 14 * u, cy - 6 * u, FB_BTN, C_ACCENT, 'center');
        }
    }


    const fy = py + ph - 62 * u;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(px + pad, fy - 12 * u, pw - pad * 2, 1);
    const bw = 160 * u,
        bh = 44 * u,
        bx = px + pw - pad - bw,
        by = fy;
    txt(ctx, S.gridBlurb, px + pad, fy + 18 * u, FB_BLURB, C_INK, 'left', SP_NARROW, pw - pad * 3 - bw);
    const hv = hoverIdxOf('lobbymodx') === 0;
    addHit('lobbymodx', 0, bx, by, bw, bh);
    ctx.fillStyle = hv ? 'rgba(255,186,110,0.24)' : 'rgba(255,186,110,0.12)';
    rr(ctx, bx, by, bw, bh, bh / 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,186,110,0.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    txt(ctx, S.doneStr, bx + bw / 2, by + bh * 0.66, FB_BTN, C_ACCENT, 'center', SP_WIDE, bw - 20 * u);
}
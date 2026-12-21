/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


















































import {
    social,
    friendsOnline,
    recentPlayers,
    addFriend,
    acceptFriend,
    declineFriend,
    cancelRequest,
    inviteFriend,
    inviteHere,
    partiesOn,
    acceptInvite,
    declineInvite,
    leaveParty,
    kickMember,
    makeLeader,
    partyChat,
    partyGo,
    copyPartyLink,
    refreshCgFriends,
    reclaim,
    unblockPlayer,
    followNow,
    dropFollow,
    partyJoining,
    whoIs,
    findPlayers,
    QUICK_LINES,
    partyBlock,
    PARTY_WHY,
    wantSocial,
} from '../social.js';
import {
    addHit,
    hoverIdx,
    clickIdx,
    consumeClick,
    markField
} from './pointer.js';
import {
    clearAdTop
} from './adtop.js';
import {
    font,
    fitFont,
    fitLine,
    floorPx,
    frameOf
} from './uitheme.js';
import {
    chipRight
} from './regionchip.js';
import {
    tracked
} from './cardpick.js';
import {
    drawUserPic
} from '../render/userpic.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    rrect
} from './rewards.js';
import {
    colourCss,
    getName,
    getAvatar,
    getColour,
    canLogIn,
    logIn,
    isLoggedIn
} from './identity.js';
import {
    t,
    N_,
    upper,
    isCJK
} from '../i18n.js';
import {
    uiCompact,
    isTouch
} from './device.js';
import {
    track
} from '../analytics.js';
import {
    hubBusy
} from './hub.js';
import {
    newsBusy,
    soonBusy
} from './news.js';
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
    chatSetting
} from './chat/chat.js';
import {
    chatDisabledBySdk
} from '../sdk.js';
import {
    openProfile,
    profileOpen,
    updateProfile,
    renderProfile,
    closeProfile
} from './profilecard.js';
import {
    openWatch,
    watchOpen,
    updateWatch,
    renderWatch,
    closeWatch
} from './watchlive.js';
import {
    pushNotice,
    updateNotices,
    renderNotices,
    renderNoticeDot,
    noticeDrawing,
    noticeSize,
    noticeHooks,
    noticeFlyLeft,
    _resetNotices,
} from './friendnotice.js';
import {
    updateFriendChips
} from './friendchip.js';
import {
    setFxSink,
    setNoteKey,
    friendSfx,
    pressSfx,
    _resetFx
} from './friendfx.js';
import {
    optRows,
    toggleOpt,
    holdForget,
    drawOptRow,
    optRowH,
    optHooks,
    _resetOpts
} from './friendopts.js';
import {
    packBusy
} from './cardpack.js';
import {
    controlsListening
} from './controls.js';
import {
    chatBoxOpen
} from './chat/chatbox.js';
import {
    linkCopied,
    updateInviteTip,
    renderInviteTip,
    inviteTipShown,
    _resetInviteTip
} from './invitetip.js';
import {
    adBusy
} from '../ads/ads.js';
import {
    partyAdHold,
    renderPartyAdHold
} from './partyads.js';
import {
    FIND,
    _resetFind
} from './friendfind.js';
import {
    cleanPlayerName,
    NAME_MAX
} from './names.js';
import {
    busyMs
} from '../svcnet.js';

const TAU = Math.PI * 2;
const ACC = '77,227,220';
const ACCENT = '#4de3dc';
const INK = '#e8e8f0';
const DIM = 'rgba(200,200,210,0.62)';
const FAINT = 'rgba(200,200,210,0.40)';
const PANEL = 'rgba(16,16,23,0.82)';
const SHEET_BG = 'rgba(14,14,20,0.96)';
const RIM = 'rgba(200,200,210,0.22)';
const RED = '#ff5a5f';
const GREEN = '#43d675';
const AMBER = '#ffb347';
const GOLD = '#f2c443';


const CAP_GAP = 12;
const CAP_ICON_W = 92;
const CAP_DOT_W = 54;
const OPEN_DELAY = 0.3,
    CLOSE_DELAY = 0.35;
const OPEN_ASK_S = 10;
const FAST_PTR = 1400;
const BLOOM_S = 1.6;
const PLAY_GLOW_S = 2;
const LINK_OK_S = 2.5;

const SHEET_W = 680,
    SHEET_W_C = 600;
const SHEET_GAP = 8;
const RECENT_SHOWN = 10;

const FIND_MIN = 3;
const FIND_WAIT_MS = 350;
const FIND_KEEP_MS = 30_000;
const FIND_RETRY_MS = 4_000;
const FIND_RETRY_RATE_MS = 20_000;
const FIND_RETRY_BUSY_MS = 1_000;

const TOAST_S = 3.4;
const NOTE_X = 150;
const NOTE_UNDER = 10;
const INVITED_SHOW_MS = 120_000;
const CHAT_BUBBLE_MS = 3000;

const STATES_BETWEEN = {
    cardPick: 1,
    roundEnd: 1,
    matchEnd: 1
};
const STATES_MATCH = {
    fighting: 1,
    spawning: 1,
    roundEnd: 1,
    cardPick: 1,
    matchEnd: 1,
    ready: 1,
    paused: 1
};

const MODE_NAME = {
    quick: N_('QUICK MATCH'),
    '2v2': N_('2V2'),
    ltm: N_('LIMITED TIME'),
    room: N_('CUSTOM ROOM'),
    local: N_('LOCAL'),
};


const CAP = {
    on: false,
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    tier: '',
    L: 0,
    R: 0,
    any: false,
    ax: 0,
    ay: 0,
    aw: 0,
    ah: 0,
    fx: 0,
    fy: 0
};

const S = {
    open: false,
    pinned: false,
    k: 0,
    hoverT: 0,
    awayT: 0,
    hoverBlock: false,
    scroll: 0,
    scrollTo: 0,
    contentH: 0,
    viewH: 0,
    sheet: {
        x: 0,
        y: 0,
        w: 0,
        h: 0
    },
    focus: '',
    kb: false,
    prevUp: false,
    prevDown: false,
    bloom: null,
    glowAt: -10,
    toasts: [],
    gear: false,
    gearAt: -10,
    noteWhere: '',
    noteRect: null,
    linkAt: new Map(),
    ptr: {
        x: 0,
        y: 0,
        v: 0,
        seen: false
    },
    invited: new Map(),
    goWant: null,
    goSentFor: '',
    openedAt: 0,
    openAsk: null,
    fs: freshFind(),
};


function freshFind() {
    return {
        at: 0,
        want: '',
        shown: '',
        res: null,
        more: false,
        err: '',
        busy: false,
        seq: 0,
        cache: new Map()
    };
}

let ACTS = [];



const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const viewW = (game) => (game && game.view && game.view.w) || 1920;
const viewH = (game) => (game && game.view && game.view.h) || 1080;
const safeOf = (game) => (game && game.safe) || {
    top: 0,
    left: 0,
    right: 0,
    bottom: 0
};
const nowS = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000);

function textW(ctx, s, tr = 0) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + tr * Math.max(0, g.length - 1);
}

function sfx(game, name, opt) {
    try {
        if (game && game.audio && game.audio.sfx) game.audio.sfx(name, opt);
    } catch (e) {}
}

function nameOf(p) {
    return upper((p && p.n) || t('PLAYER'));
}

function ago(ms) {
    const s = Math.max(0, (Date.now() - (ms || 0)) / 1000);
    if (s < 90) return t('JUST NOW');
    if (s < 3600) return t('{n}M AGO', {
        n: Math.round(s / 60)
    });
    if (s < 172800) return t('{n}H AGO', {
        n: Math.round(s / 3600)
    });
    return t('{n}D AGO', {
        n: Math.round(s / 86400)
    });
}

function hubScreen(game) {
    const m = game && game.net && game.net.menu;
    return m ? m.screen : '';
}


export function popupUp(game) {
    try {
        if (hubBusy() || newsBusy() || soonBusy() || feedbackBusy() || leaveBusy() || srvDownBusy() || fpsPromptBusy()) return true;
    } catch (e) {}
    return !!(game && game.uiModal);
}


function capAllowed(game) {
    if (!game || game.state !== 'menu' || game.tutorial || isTouch()) return false;
    const scr = hubScreen(game);
    if (scr !== 'main' && scr !== 'online') return false;
    if (!capState()) return false;
    return !popupUp(game);
}


function capState() {
    const st = social.state;
    return st === 'on' || st === 'taken' || st === 'idle' || (st === 'hello' && !!S.openAsk);
}

function inMatch(game) {
    return !!(game && game.state !== 'menu' && STATES_MATCH[game.state] && !game.tutorial);
}

function betweenBattles(game) {
    if (!inMatch(game)) return false;
    if (game.pauseMenu && game.pauseMenu.active) return true;
    return !!STATES_BETWEEN[game.state];
}

function quickChatOn() {
    try {
        return chatSetting() && !chatDisabledBySdk();
    } catch (e) {
        return false;
    }
}


function partyPids() {
    const p = social.party;
    return p ? new Set(p.mem.map((m) => m.pid)) : new Set();
}




export function statusLine(f) {
    if (!f || !f.on) {
        return {
            text: f && f.seen ? t('LAST SEEN {when}', {
                when: ago(f.seen)
            }) : t('OFFLINE'),
            ink: FAINT
        };
    }
    const st = f.st || {
        s: 'menu'
    };
    const md = st.md && MODE_NAME[st.md] ? t(MODE_NAME[st.md]) : '';
    switch (st.s) {
        case 'match':
            {
                if (st.md === 'tut') return {
                    text: t('IN THE TUTORIAL'),
                    ink: AMBER
                };
                const parts = [t('IN MATCH')];
                if (md) parts.push(md);
                if (Array.isArray(st.sc) && st.sc.length === 2) parts.push(`${st.sc[0] | 0}–${st.sc[1] | 0}`);
                if (st.r) parts.push(t('ROUND {n}', {
                    n: st.r | 0
                }));
                return {
                    text: parts.join(' · '),
                    ink: AMBER
                };
            }
        case 'queue':
            return {
                text: md ? t('SEARCHING') + ' · ' + md : t('SEARCHING'),
                ink: ACCENT
            };
        case 'room':
            if (st.room) return {
                text: t('IN A ROOM') + ` · ${st.n | 0}/${st.mx | 0}`,
                ink: ACCENT
            };
            return {
                text: t('IN A LOBBY'),
                ink: ACCENT
            };
        case 'away':
            return {
                text: t('AWAY'),
                ink: FAINT
            };
        default:
            return {
                text: t('AT THE MENU'),
                ink: GREEN
            };
    }
}

const RANK = {
    menu: 0,
    room: 1,
    queue: 2,
    match: 3,
    away: 4
};

function friendSort(a, b) {
    if (!!a.on !== !!b.on) return a.on ? -1 : 1;
    if (a.on) {
        const ra = RANK[(a.st && a.st.s) || 'menu'] ?? 5,
            rb = RANK[(b.st && b.st.s) || 'menu'] ?? 5;
        if (ra !== rb) return ra - rb;
        return String(a.n || '').localeCompare(String(b.n || ''));
    }
    return (b.seen || 0) - (a.seen || 0);
}




function drawFriendsGlyph(ctx, cx, cy, s, ink) {
    ctx.save();
    ctx.fillStyle = ink;
    const head = (x, y, r) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
    };
    const body = (x, y, w, h) => {
        ctx.beginPath();
        ctx.moveTo(x - w / 2, y + h / 2);
        ctx.quadraticCurveTo(x - w / 2, y - h / 2, x, y - h / 2);
        ctx.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y + h / 2);
        ctx.closePath();
        ctx.fill();
    };
    ctx.globalAlpha *= 0.55;
    head(cx + s * 0.32, cy - s * 0.28, s * 0.22);
    body(cx + s * 0.32, cy + s * 0.22, s * 0.62, s * 0.42);
    ctx.globalAlpha /= 0.55;
    head(cx - s * 0.12, cy - s * 0.22, s * 0.26);
    body(cx - s * 0.12, cy + s * 0.3, s * 0.74, s * 0.46);
    ctx.restore();
}

function drawCrown(ctx, cx, cy, s) {
    ctx.save();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(cx - s, cy + s * 0.55);
    ctx.lineTo(cx - s, cy - s * 0.35);
    ctx.lineTo(cx - s * 0.45, cy + s * 0.1);
    ctx.lineTo(cx, cy - s * 0.6);
    ctx.lineTo(cx + s * 0.45, cy + s * 0.1);
    ctx.lineTo(cx + s, cy - s * 0.35);
    ctx.lineTo(cx + s, cy + s * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawChevron(ctx, cx, cy, s, flip, ink) {
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const d = flip ? -1 : 1;
    ctx.moveTo(cx - s, cy - s * 0.45 * d);
    ctx.lineTo(cx, cy + s * 0.45 * d);
    ctx.lineTo(cx + s, cy - s * 0.45 * d);
    ctx.stroke();
    ctx.restore();
}

function drawDot(ctx, x, y, r, ink, ring = 'rgba(14,14,20,1)') {
    ctx.beginPath();
    ctx.arc(x, y, r + 2, 0, TAU);
    ctx.fillStyle = ring;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = ink;
    ctx.fill();
}

function drawBadge(ctx, x, y, n, game) {
    const s = n > 9 ? '9+' : String(n);
    ctx.save();
    ctx.font = font(700, floorPx(game, 13, 9));
    const w = Math.max(20, textW(ctx, s) + 10);
    rrect(ctx, x - w / 2, y - 10, w, 20, 10);
    ctx.fillStyle = RED;
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(s, x, y + 5);
    ctx.restore();
}


function face(ctx, p, x, y, r, ring) {
    if (ring) {
        ctx.beginPath();
        ctx.arc(x, y, r + 2.5, 0, TAU);
        ctx.fillStyle = ring;
        ctx.fill();
    }
    drawUserPic(ctx, (p && p.av) || '', x, y, r, colourCss((p && p.c) | 0));
}




export function capsuleReserve() {
    if (!capState()) return 0;
    if (isTouch()) return 0;
    return CAP_DOT_W + 2 * CAP_GAP - 12;
}


export function capsuleRect() {
    return CAP;
}


function capFaces() {
    const p = social.party;
    if (p) {
        const out = p.mem.filter((m) => m.pid !== social.pid);
        for (const g of p.gh || []) out.push({ ...g,
            ghost: true
        });
        return out.slice(0, 3);
    }
    const out = [];
    for (const f of social.fr.values()) {
        if (f.on) out.push(f);
        if (out.length >= 3) break;
    }
    return out;
}


function drawClock(ctx, x, y, r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r + 2, 0, TAU);
    ctx.fillStyle = 'rgba(16,16,23,1)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = AMBER;
    ctx.fill();
    ctx.strokeStyle = '#1a1206';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - r * 0.6);
    ctx.moveTo(x, y);
    ctx.lineTo(x + r * 0.45, y + r * 0.1);
    ctx.stroke();
    ctx.restore();
}


function drawSlot(ctx, cx, cy, r, hot, ok) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fillStyle = ok ? 'rgba(67,214,117,0.18)' : hot ? `rgba(${ACC},0.16)` : 'rgba(232,232,240,0.03)';
    ctx.fill();
    if (!ok) ctx.setLineDash([4, 4]);
    ctx.strokeStyle = ok ? GREEN : hot ? ACCENT : 'rgba(200,200,210,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = ok ? GREEN : hot ? ACCENT : 'rgba(220,220,228,0.8)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (ok) {
        ctx.moveTo(cx - 6, cy);
        ctx.lineTo(cx - 1.5, cy + 4.5);
        ctx.lineTo(cx + 6.5, cy - 4.5);
    } else {
        ctx.moveTo(cx - 6, cy);
        ctx.lineTo(cx + 6, cy);
        ctx.moveTo(cx, cy - 6);
        ctx.lineTo(cx, cy + 6);
    }
    ctx.stroke();
    ctx.restore();
}


function drawTip(ctx, game, text, cx, y, ok) {
    const px = floorPx(game, 14, 10);
    ctx.save();
    ctx.font = font(600, px);
    const w = Math.ceil(textW(ctx, text, 1.5) + 28),
        h = 32;
    const x = Math.round(cx - w / 2);
    rrect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = 'rgba(14,14,20,0.94)';
    ctx.fill();
    ctx.strokeStyle = ok ? 'rgba(67,214,117,0.7)' : `rgba(${ACC},0.5)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = ok ? GREEN : INK;
    tracked(ctx, text, cx, y + h / 2 + px * 0.36, 1.5, 'center');
    ctx.restore();
}





export function drawCapsule(ctx, W, tm, game, pill) {
    CAP.on = false;
    CAP.any = false;
    if (!capAllowed(game) || !pill || !pill.on) return;
    const L = chipRight(ctx, game) + CAP_GAP;
    const R = (pill.bw ? pill.bx : pill.x) - CAP_GAP;
    const h = pill.h || 54;
    let y = pill.y,
        cy = y + h / 2;
    const taken = social.state === 'taken';
    const p = social.party;

    const joining = !p && !taken ? partyJoining() : '';
    const faces = taken ? [] : joining ? [whoIs(joining) || {
        pid: joining,
        n: ''
    }] : capFaces();
    const on = friendsOnline();
    const badge = social.inv.size + social.rin.size;
    const tnow = nowS();

    const slot = !!(p && !taken && p.mem.length + (p.gh || []).length < 4);


    let full, short, count;
    if (taken) {
        full = t('FRIENDS ARE OPEN IN ANOTHER TAB');
        short = t('USE HERE');
        count = '!';
    } else if (joining) {
        full = t('JOINING…');
        short = full;
        count = '…';
    } else if (p) {
        full = t('PARTY {n}/4', {
            n: p.mem.length
        });
        short = `${p.mem.length}/4`;
        count = short;
    } else if (on > 0) {
        full = on === 1 ? t('1 FRIEND ONLINE') : t('{n} FRIENDS ONLINE', {
            n: on
        });
        short = t('{n} ONLINE', {
            n: on
        });
        count = String(on);
    } else {
        full = t('PLAY WITH FRIENDS');
        short = t('FRIENDS');
        count = '+';
    }

    const b = S.bloom;
    const bl = b && tnow >= b.t && tnow - b.t < BLOOM_S ? b : null;
    const flying = b && tnow < b.t && b.p ? b.p.pid : '';
    if (bl) full = bl.text;

    const R0 = 17,
        STEP = 24,
        SLOT_STEP = 40;
    const nF = faces.length;
    const facesW = (nF ? 2 * R0 + STEP * (nF - 1) : 34) + (slot ? (nF ? SLOT_STEP : 8 + 2 * R0) : 0);
    const px = floorPx(game, 18, 10);
    ctx.save();
    ctx.font = font(400, px);
    const fw = textW(ctx, full, 3),
        sw = textW(ctx, short, 3);
    const wFull = 16 + facesW + 12 + fw + 14 + 14 + 18;
    const wShort = 16 + facesW + 10 + sw + 18;
    const avail = R - L;

    CAP.any = true;
    CAP.ax = Math.round(W / 2 - CAP_DOT_W / 2);
    CAP.ay = y;
    CAP.aw = CAP_DOT_W;
    CAP.ah = h;
    CAP.L = L;
    CAP.R = R;


    if (avail < CAP_DOT_W) {
        ctx.restore();
        return;
    }
    let tier = 'dot',
        w = CAP_DOT_W;
    if (wFull <= avail) {
        tier = 'full';
        w = wFull;
    } else if (wShort <= avail) {
        tier = 'short';
        w = wShort;
    } else if (CAP_ICON_W <= avail) {
        tier = 'icon';
        w = CAP_ICON_W;
    }
    w = Math.round(w);

    let x = Math.round(W / 2 - w / 2);
    if (x + w > R) x = Math.round(R - w);
    if (x < L) x = Math.round(L);



    const yb = clearAdTop(game, y, x, x + w, 10);
    if (yb !== y) {
        y = yb;
        cy = y + h / 2;
        CAP.ay = y;
    }

    const open = S.open ? clamp01(S.k) : 0;
    addHit('fcap', 0, x, y, w, h);
    const hot = hoverIdx(game, 'fcap') === 0 || S.open;
    ctx.globalAlpha = clamp01(tm / 0.6);
    rrect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = taken ? 'rgba(16,16,23,0.70)' : PANEL;
    ctx.fill();
    ctx.strokeStyle = bl ? `rgba(${ACC},${0.5 + 0.4 * Math.sin(tnow * 9) ** 2})` :
        hot ? `rgba(${ACC},0.55)` : RIM;
    ctx.lineWidth = 1;
    ctx.stroke();


    let fx = x + 16;
    let slotX = 0;
    if (tier === 'dot') {
        const f0 = (p || joining) && nF ? faces[0] : null;
        if (f0) face(ctx, f0, x + w / 2, cy, R0, 'rgba(16,16,23,1)');
        else drawFriendsGlyph(ctx, x + w / 2, cy, 30, taken ? FAINT : hot ? ACCENT : INK);
        if (!badge && !taken && !joining && (p || on > 0)) {
            ctx.font = font(700, floorPx(game, 12, 9));
            const s = p ? String(p.mem.length) : String(on);
            const bw = Math.max(18, textW(ctx, s) + 8);
            rrect(ctx, x + w - bw + 2, y + h - 18, bw, 18, 9);
            ctx.fillStyle = p ? `rgba(${ACC},0.95)` : GREEN;
            ctx.fill();
            ctx.fillStyle = '#0e1116';
            ctx.textAlign = 'center';
            ctx.fillText(s, x + w - bw / 2 + 2, y + h - 5);
            ctx.textAlign = 'left';
        }
    } else if (nF) {
        for (let i = nF - 1; i >= 0; i--) {
            const f = faces[i];
            if (flying && f.pid === flying) continue;
            let r = R0;
            if (bl && bl.p && f.pid === bl.p.pid) {
                const a = (tnow - bl.t) / 0.35;
                r = R0 * (a < 1 ? Math.max(0.2, 1.25 * Math.sin(a * Math.PI * 0.62) / Math.sin(Math.PI * 0.62)) : 1);
            }
            const cx = fx + R0 + STEP * i;
            if (f.ghost) {

                ctx.save();
                ctx.globalAlpha *= 0.4;
                face(ctx, f, cx, cy, r, 'rgba(16,16,23,1)');
                ctx.restore();
                drawClock(ctx, cx + r * 0.68, cy + r * 0.68, 6);
                continue;
            }
            face(ctx, f, cx, cy, r, 'rgba(16,16,23,1)');
            if (joining) {

                const a0 = (tnow * TAU / 0.9) % TAU;
                ctx.beginPath();
                ctx.arc(cx, cy, r + 4.5, a0, a0 + TAU * 0.7);
                ctx.strokeStyle = ACCENT;
                ctx.lineWidth = 2.5;
                ctx.lineCap = 'round';
                ctx.stroke();
                continue;
            }
            const q = social.chat.get(f.pid);
            if (q && Date.now() - q.at < CHAT_BUBBLE_MS) drawDot(ctx, cx + r * 0.7, cy - r * 0.7, 4, ACCENT);
            if (p && f.pid === p.lead) drawCrown(ctx, cx, cy - r - 4, 6);
            else if (!p && f.on) drawDot(ctx, cx + r * 0.72, cy + r * 0.72, 3.6, GREEN);
        }
        if (slot) slotX = fx + R0 + STEP * (nF - 1) + SLOT_STEP;
        fx += facesW;
    } else {
        drawFriendsGlyph(ctx, fx + 17, cy, 30, taken ? FAINT : hot ? ACCENT : INK);
        if (slot) slotX = fx + 34 + 8 + R0;
        fx += facesW;
    }
    if (slotX) {

        addHit('fcapplus', 0, slotX - R0 - 3, y + 4, 2 * R0 + 6, h - 8);
        const sHot = hoverIdx(game, 'fcapplus') === 0;
        const ok = linkOk('fcapplus');
        drawSlot(ctx, slotX, cy, R0 - 1, sHot, ok);
        if (sHot && !S.open) drawTip(ctx, game, ok ? '✓ ' + t('LINK COPIED') : t('INVITE A FRIEND'), slotX, y + h + 8, ok);
    }

    ctx.fillStyle = taken ? DIM : hot ? INK : 'rgba(232,232,240,0.88)';
    ctx.font = font(400, px);
    if (tier === 'full') {
        const tw = Math.max(10, x + w - 14 - 14 - 14 - (fx + 12));
        fitFont(ctx, full, tw, 3);
        tracked(ctx, full, fx + 12, cy + px * 0.36, 3, 'left');
        drawChevron(ctx, x + w - 24, cy, 5.5, open > 0.5, hot ? ACCENT : DIM);
    } else if (tier === 'short') {
        const tw = Math.max(10, x + w - 18 - (fx + 10));
        fitFont(ctx, short, tw, 3);
        tracked(ctx, short, fx + 10, cy + px * 0.36, 3, 'left');
    } else if (tier === 'icon') {
        ctx.font = font(600, px);
        fitFont(ctx, count, x + w - 12 - (fx + 8), 1);
        tracked(ctx, count, fx + 8, cy + px * 0.36, 1, 'left');
    }
    if (badge > 0 && !taken) drawBadge(ctx, x + w - 8, y + 6, badge, game);
    ctx.restore();

    CAP.on = true;
    CAP.x = x;
    CAP.y = y;
    CAP.w = w;
    CAP.h = h;
    CAP.tier = tier;
    CAP.L = L;
    CAP.R = R;
    CAP.ax = x;
    CAP.aw = w;

    CAP.fx = tier === 'full' || tier === 'short' ? x + 16 + R0 : x + w / 2;
    CAP.fy = cy;
}










export function drawEndParty(ctx, cx, y, game, maxW = 640) {
    const p = social.party;
    if (social.state !== 'on' || !p || !Array.isArray(p.mem) || p.mem.length < 2) return false;
    const lead = p.lead === social.pid;
    const leader = p.mem.find((m) => m && m.pid === p.lead) || null;
    const faces = lead ? p.mem.filter((m) => m && m.pid !== social.pid).slice(0, 3) : leader ? [leader] : [];
    const text = lead ? t('YOUR PARTY') : t("IN {name}'S PARTY", {
        name: nameOf(leader)
    });
    const R0 = 14,
        STEP = 20;
    const facesW = faces.length ? 2 * R0 + STEP * (faces.length - 1) + 10 : 0;
    ctx.save();
    const line = fitLine(ctx, game, text, Math.max(60, maxW - 14 - facesW - 18), 3, 18, 400, 10);
    const pm = /(\d+(?:\.\d+)?)px/.exec(ctx.font);
    const px = pm ? parseFloat(pm[1]) : 18;
    const h = Math.max(36, Math.round(px * 1.5));
    const w = Math.round(14 + facesW + textW(ctx, line, 3) + 18);
    const x = Math.round(cx - w / 2),
        cy = Math.round(y);
    rrect(ctx, x, cy - h / 2, w, h, h / 2);
    ctx.fillStyle = PANEL;
    ctx.fill();
    ctx.strokeStyle = `rgba(${ACC},0.45)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    for (let i = faces.length - 1; i >= 0; i--) {
        const fx = x + 14 + R0 + STEP * i;
        face(ctx, faces[i], fx, cy, R0, 'rgba(16,16,23,1)');
        if (faces[i].pid === p.lead) drawCrown(ctx, fx, cy - R0 - 3, 5);
    }
    ctx.fillStyle = `rgb(${ACC})`;
    tracked(ctx, line, x + 14 + facesW, cy + px * 0.36, 3, 'left');
    ctx.restore();
    END_PARTY = {
        x,
        y: cy - h / 2,
        w,
        h
    };
    return { ...END_PARTY
    };
}
let END_PARTY = null;

export function _endParty() {
    return END_PARTY && { ...END_PARTY
    };
}












function buildRows(game) {
    const rows = [];
    const p = social.party;
    const me = social.pid;
    const inParty = partyPids();
    const lead = p && p.lead === me;
    const tms = Date.now();
    const canInvite = inviteHere();
    const parties = partiesOn();



    if (findOn()) {
        rows.push({
            k: 'find'
        });
        if (FIND.q.trim()) {
            findRows(game, rows);
            return rows;
        }
    }


    if (p) {
        rows.push({
            k: 'head',
            text: t('PARTY'),
            right: `${p.mem.length}/4`
        });
        const mem = [...p.mem].sort((a, b) => (a.pid === p.lead ? -1 : b.pid === p.lead ? 1 : 0));
        for (const m of mem) {
            const mine = m.pid === me;
            const st = statusLine({
                on: m.on,
                st: m.st
            });
            const btns = [];
            if (lead && !mine) {
                btns.push({
                    key: 'lead:' + m.pid,
                    label: t('MAKE LEADER'),
                    style: 'no',
                    fn: () => makeLeader(m.pid)
                });
                btns.push({
                    key: 'kick:' + m.pid,
                    label: t('KICK'),
                    style: 'warn',
                    fn: () => kickMember(m.pid)
                });
            }
            rows.push({
                k: 'person',
                p: mine ? { ...m,
                    n: getName(),
                    av: getAvatar(),
                    c: getColour()
                } : m,
                line: mine ? t('YOU') : st.text,
                ink: mine ? DIM : st.ink,
                crown: m.pid === p.lead,
                dot: m.on ? GREEN : '',
                btns,
                open: mine ? null : () => openProfile(game, m.pid, {
                    n: m.n,
                    av: m.av,
                    c: m.c,
                    from: 'party'
                }),
                chat: m.pid,
            });
        }
        for (const g of p.gh || []) {
            rows.push({
                k: 'person',
                p: g,
                line: t('JOINS AFTER THEIR MATCH'),
                ink: FAINT,
                ghost: true,
                btns: lead ? [{
                    key: 'gh:' + g.pid,
                    label: t('CANCEL'),
                    style: 'no',
                    fn: () => kickMember(g.pid)
                }] : [],
                open: () => openProfile(game, g.pid, {
                    n: g.n,
                    av: g.av,
                    from: 'party'
                }),
            });
        }
        if (quickChatOn()) {
            rows.push({
                k: 'chips',
                chips: QUICK_LINES.map((q, i) => ({
                    key: 'qc:' + i,
                    label: t(q),
                    style: 'no',
                    fn: () => {
                        partyChat(i);
                        sfx(game, 'cardHover', {
                            gain: 0.7
                        });
                    }
                })),
            });
        }

        rows.push({
            k: 'btns',
            fit: true,
            btns: [{
                key: 'pleave',
                label: t('LEAVE PARTY'),
                style: 'warn',
                fn: () => {
                    leaveParty();
                    pressSfx('partyLeave', {});
                }
            }]
        });
    }


    const inv = [...social.inv.values()].sort((a, b) => b.at - a.at);
    const rin = [...social.rin.values()];
    const rout = [...social.rout.values()];
    if (inv.length || rin.length || rout.length) {
        rows.push({
            k: 'head',
            text: t('INVITES & REQUESTS'),
            right: String(inv.length + rin.length || '')
        });
        for (const v of inv) {
            const pid = v.from.pid;
            const later = !!v.later;
            const size = Math.max(1, v.n | 0);
            rows.push({
                k: 'person',
                p: v.from,
                dot: v.from.on ? GREEN : '',
                line: !parties ? t('INVITES YOU TO THEIR ROOM') :
                    later ? t("YOU'LL JOIN AFTER THIS GAME") : t('INVITES YOU TO THEIR PARTY · {n}/4', {
                        n: size
                    }),
                ink: ACCENT,
                hot: true,
                btns: [

                    {
                        key: 'iacc:' + pid,
                        label: later ? t('JOIN NOW') : t('JOIN'),
                        style: 'go',
                        fn: () => (parties ? acceptInvite(pid) : acceptInvite(pid).then((r) => {
                            if (r && r.ok) closeSheet(game);
                        }))
                    },
                    {
                        key: 'idec:' + pid,
                        label: t('DENY'),
                        style: 'no',
                        fn: () => declineInvite(pid)
                    },
                ],
                open: () => openProfile(game, pid, {
                    n: v.from.n,
                    av: v.from.av,
                    from: 'invite'
                }),
            });
        }
        for (const r of rin) {
            rows.push({
                k: 'person',
                p: r,
                line: t('WANTS TO BE FRIENDS'),
                ink: ACCENT,
                hot: true,
                btns: [{
                        key: 'facc:' + r.pid,
                        label: t('ACCEPT'),
                        style: 'go',
                        fn: () => acceptFriend(r.pid)
                    },
                    {
                        key: 'fdec:' + r.pid,
                        label: t('DENY'),
                        style: 'no',
                        fn: () => declineFriend(r.pid)
                    },
                ],
                open: () => openProfile(game, r.pid, {
                    n: r.n,
                    av: r.av,
                    from: 'request'
                }),
            });
        }
        for (const r of rout) {
            rows.push({
                k: 'person',
                p: r,
                line: t('FRIEND REQUEST SENT'),
                ink: FAINT,
                btns: [{
                    key: 'fcan:' + r.pid,
                    label: t('CANCEL'),
                    style: 'no',
                    fn: () => cancelRequest(r.pid)
                }],
                open: () => openProfile(game, r.pid, {
                    n: r.n,
                    av: r.av,
                    from: 'sent'
                }),
            });
        }
    }


    const fr = [...social.fr.values()].filter((f) => !inParty.has(f.pid)).sort(friendSort);
    const on = friendsOnline();
    rows.push({
        k: 'head',
        text: t('FRIENDS'),
        right: social.fr.size ? t('{n} ONLINE', {
            n: on
        }) : ''
    });
    if (!social.fr.size) {
        rows.push({
            k: 'note',
            text: parties ? t('ADD PLAYERS YOU MEET, OR SEND A FRIEND YOUR INVITE LINK.') : t('ADD PLAYERS YOU MEET IN A MATCH.')
        });
    }
    for (const f of fr) {
        const st = statusLine(f);
        const btns = [];
        const s = f.st || {};
        if (f.on && s.s === 'room' && s.room && s.j) {

            const why = partyBlock('join', s.room);
            btns.push(why ? {
                    key: 'join:' + f.pid,
                    label: t('JOIN'),
                    style: 'lock',
                    fn: () => lockedPress(why)
                } :
                {
                    key: 'join:' + f.pid,
                    label: t('JOIN'),
                    style: 'go',
                    fn: () => joinRoom(game, s.room)
                });
        } else if (f.on && s.s === 'match' && s.md !== 'tut') {
            btns.push({
                key: 'watch:' + f.pid,
                label: t('WATCH'),
                style: 'no',
                fn: () => openWatch(game, f.pid, f)
            });
        }
        if (f.on && canInvite && (!p || p.mem.length < 4)) {
            const at = S.invited.get(f.pid) || 0;
            if (tms - at < INVITED_SHOW_MS) btns.push({
                key: 'inv:' + f.pid,
                label: t('INVITED'),
                style: 'done'
            });
            else if (btns.length < 1 || s.s === 'match') {
                btns.push({
                    key: 'inv:' + f.pid,
                    label: t('INVITE'),
                    style: 'go',
                    fn: () => invite(game, f)
                });
            }
        }
        rows.push({
            k: 'person',
            p: f,
            line: st.text,
            ink: st.ink,
            dot: f.on ? GREEN : '',
            dim: !f.on,
            btns,
            open: () => openProfile(game, f.pid, {
                n: f.n,
                av: f.av,
                from: 'friend'
            }),
        });
    }


    const recent = recentPlayers().filter((r) => r.pid !== me && !social.fr.has(r.pid) && !inParty.has(r.pid) && !social.bl.has(r.pid)).slice(0, RECENT_SHOWN);
    if (recent.length) {
        rows.push({
            k: 'head',
            text: t('RECENT PLAYERS')
        });
        for (const r of recent) {
            let btn;
            if (social.rout.has(r.pid)) btn = {
                key: 'radd:' + r.pid,
                label: t('SENT'),
                style: 'done'
            };
            else if (social.rin.has(r.pid)) btn = {
                key: 'racc:' + r.pid,
                label: t('ACCEPT'),
                style: 'go',
                fn: () => acceptFriend(r.pid)
            };
            else btn = {
                key: 'radd:' + r.pid,
                label: '+ ' + t('ADD FRIEND'),
                style: 'go',
                fn: () => addFriend(r.pid, {
                    n: r.n,
                    av: r.av
                }, 'recent')
            };
            rows.push({
                k: 'person',
                p: r,
                line: recentLine(r),
                ink: DIM,
                btns: [btn],
                open: () => openProfile(game, r.pid, {
                    n: r.n,
                    av: r.av,
                    c: r.c,
                    p: r.p,
                    from: 'recent',
                    recent: r
                }),
            });
        }
    }


    if (isLoggedIn()) {
        const cg = social.cg;

        const list = (cg.list || []).filter((x) => !(x.p && (social.fr.has(x.p.pid) || x.p.pid === me)) && (parties || x.p));
        if (cg.list === null || list.length) rows.push({
            k: 'head',
            text: t('CRAZYGAMES FRIENDS')
        });
        if (cg.list === null) rows.push({
            k: 'note',
            text: cg.busy ? t('LOADING…') : t('LOOKING FOR YOUR CRAZYGAMES FRIENDS…')
        });
        for (const x of list) {
            const plays = !!x.p;
            let btn;
            if (plays) {
                btn = social.rout.has(x.p.pid) ? {
                        key: 'cga:' + x.id,
                        label: t('SENT'),
                        style: 'done'
                    } :
                    {
                        key: 'cga:' + x.id,
                        label: '+ ' + t('ADD FRIEND'),
                        style: 'go',
                        fn: () => addFriend(x.p.pid, {
                            n: x.n,
                            av: x.av
                        }, 'cg')
                    };
            } else btn = linkBtn(game, 'cgi:' + x.id, 'cg', t('INVITE'), 'no');
            rows.push({
                k: 'person',
                p: {
                    pid: plays ? x.p.pid : '',
                    n: x.n,
                    av: x.av,
                    c: 1
                },
                line: plays ? t('PLAYS CRAZY COMBOS') : t('NOT PLAYING YET · SEND THEM YOUR LINK'),
                ink: plays ? ACCENT : FAINT,
                btns: [btn],
                open: plays ? () => openProfile(game, x.p.pid, {
                    n: x.n,
                    av: x.av,
                    from: 'cg'
                }) : null,
            });
        }
    } else if (canLogIn()) {
        rows.push({
            k: 'head',
            text: t('CRAZYGAMES FRIENDS')
        });
        rows.push({
            k: 'note',
            text: t('LOG IN TO KEEP YOUR FRIENDS ON EVERY DEVICE, AND TO FIND YOUR CRAZYGAMES FRIENDS.'),
            btns: [{
                key: 'login',
                label: t('LOG IN'),
                style: 'go',
                fn: () => logIn()
            }],
        });
    }


    if (social.bl.size) {
        rows.push({
            k: 'head',
            text: t('BLOCKED')
        });
        for (const b of social.bl.values()) {
            rows.push({
                k: 'person',
                p: b,
                line: t('BLOCKED'),
                ink: FAINT,
                dim: true,
                btns: [{
                    key: 'unblk:' + b.pid,
                    label: t('UNBLOCK'),
                    style: 'no',
                    fn: () => unblockPlayer(b.pid)
                }],
            });
        }
    }



    const leadParty = !!(p && lead && p.mem.length >= 2);

    const roomWhy = partyBlock('create');
    if (leadParty) rows.push({
        k: 'note',
        text: t('THE PARTY FOLLOWS YOU INTO THE ROOM YOU OPEN.')
    });
    else if (roomWhy) rows.push({
        k: 'note',
        text: t(roomWhy)
    });
    rows.push({
        k: 'btns',
        btns: [roomWhy ? {
                key: 'room',
                label: t('CUSTOM ROOM'),
                style: 'lock',
                fn: () => lockedPress(roomWhy)
            } :
            {
                key: 'room',
                label: t('CUSTOM ROOM'),
                style: leadParty ? 'go' : 'no',
                fn: () => (leadParty ? partyRoom(game) : customRoom(game))
            }
        ],
    });
    return rows;
}


function lockedPress(why) {
    toast(t(why));
    track('party_lock', {
        k: 'sheet',
        lead: why === PARTY_WHY.lead ? 0 : 1
    });
}


function recentLine(r) {
    const md = MODE_NAME[r.md] ? t(MODE_NAME[r.md]) : '';

    const mine = -(r.res | 0);
    const res = mine > 0 ? t('YOU WON') : mine < 0 ? t('YOU LOST') : t('DRAW');
    return [md, r.mate ? t('TEAMMATE') : res, ago(r.at)].filter(Boolean).join(' · ');
}




const findKey = (q) => cleanPlayerName(String(q || '')).toLowerCase();


function findOn() {
    return !!social.cap.find;
}


function startFind() {
    FIND.editing = true;
    S.pinned = true;
    S.kb = false;
    S.awayT = 0;
}


function stopFind(next) {
    if (!FIND.editing) return;
    FIND.editing = false;
    S.kb = true;
    S.focus = 'find';
    if (next) stepFocus('down');
}


function clearFind() {
    FIND.q = '';
    S.fs.at = 0;
    S.fs.want = '';
    S.fs.err = '';
    S.fs.busy = false;
    S.fs.seq++;
}


function editFind(typed) {
    let q = FIND.q;
    for (const k of typed) {
        if (k === 'Enter') {
            stopFind(true);
            break;
        }
        if (k === 'Tab') {
            stopFind(false);
            break;
        }
        if (k === 'Backspace') q = q.slice(0, -1);
        else if (typeof k === 'string' && k.length === 1 && /^[A-Za-z0-9 _.-]$/.test(k) && q.length < NAME_MAX) {
            if (k !== ' ' || (q && !q.endsWith(' '))) q += k;
        }
    }
    if (q !== FIND.q) {
        FIND.q = q;
        S.fs.at = Date.now();
        S.fs.err = '';
    }
}


function tickFind() {
    const F = S.fs;
    const k = findKey(FIND.q);
    if (!findOn() || k.length < FIND_MIN || k === F.want) return;
    const now = Date.now();
    const kept = F.cache.get(k);
    if (kept && now - kept.at < FIND_KEEP_MS) {
        F.want = F.shown = k;
        F.res = kept.res;
        F.more = kept.more;
        F.err = '';
        F.busy = false;
        F.seq++;
        return;
    }
    if (now - F.at < FIND_WAIT_MS) return;
    F.want = k;
    F.busy = true;
    F.err = '';
    const seq = ++F.seq;
    findPlayers(k).then((r) => {
        const ok = !!(r && r.ok && Array.isArray(r.res));
        if (ok) {
            F.cache.set(k, {
                res: r.res,
                more: !!r.more,
                at: Date.now()
            });
            if (F.cache.size > 12) F.cache.delete(F.cache.keys().next().value);
            track('so_find', {
                n: r.res.length,
                more: r.more ? 1 : 0,
                len: k.length
            });
        }
        if (seq !== F.seq) return;
        F.busy = false;
        if (ok) {
            F.shown = k;
            F.res = r.res;
            F.more = !!r.more;
            return;
        }


        F.err = r && (r.e === 'rate' || r.e === 'busy') ? r.e : 'net';
        F.want = '';
        const wait = F.err === 'rate' ? FIND_RETRY_RATE_MS :
            F.err === 'busy' ? Math.max(FIND_RETRY_BUSY_MS, busyMs(r) || FIND_RETRY_MS) : FIND_RETRY_MS;
        F.at = Date.now() + wait - FIND_WAIT_MS;
    });
}


function findRows(game, rows) {
    const F = S.fs;
    const k = findKey(FIND.q);
    const list = k.length >= FIND_MIN && F.res ? F.res.filter((x) => x && x.pid && x.pid !== social.pid && !social.bl.has(x.pid)) : [];
    const fresh = F.shown === k;
    rows.push({
        k: 'head',
        text: t('PLAYERS'),
        right: fresh && list.length ? `${list.length}${F.more ? '+' : ''}` : ''
    });
    if (k.length < FIND_MIN) {
        rows.push({
            k: 'note',
            text: t('TYPE 3 LETTERS OR MORE')
        });
        return;
    }
    if (F.err && !fresh) {
        rows.push({
            k: 'note',
            text: F.err === 'rate' ? t('TRY AGAIN IN A MINUTE.') : F.err === 'busy' ? t('SERVER BUSY') : t('NO ANSWER — TRY AGAIN')
        });
        return;
    }

    if (!list.length) {
        rows.push({
            k: 'note',
            text: fresh ? t('NOBODY BY THAT NAME') : t('LOADING…')
        });
        return;
    }

    const names = new Map();
    for (const x of list) {
        const n = String(x.n || '').toLowerCase();
        names.set(n, (names.get(n) || 0) + 1);
    }
    const recent = new Map(recentPlayers().map((r) => [r.pid, r]));
    for (const x of list) rows.push(findRow(game, x, recent.get(x.pid), names.get(String(x.n || '').toLowerCase()) > 1));
    if (F.more && fresh) rows.push({
        k: 'note',
        text: t('MORE PLAYERS MATCH · TYPE MORE OF THE NAME')
    });
}


const findTag = (pid) => '#' + String(pid || '').slice(0, 4).toUpperCase();








function findRow(game, x, rec, dup) {
    const pid = x.pid;
    const p = {
        pid,
        n: x.n,
        av: x.av || (rec && rec.av) || '',
        c: rec ? rec.c : undefined
    };
    const f = social.fr.get(pid);
    let line = '',
        ink = DIM,
        dot = '',
        btn;
    if (f) {
        const st = statusLine(f);
        line = st.text;
        ink = st.ink;
        dot = f.on ? GREEN : '';
        btn = {
            key: 'sfr:' + pid,
            label: t('FRIEND'),
            style: 'done'
        };
    } else if (social.rin.has(pid)) {
        line = t('WANTS TO BE FRIENDS');
        ink = ACCENT;
        btn = {
            key: 'sacc:' + pid,
            label: t('ACCEPT'),
            style: 'go',
            fn: () => acceptFriend(pid)
        };
    } else if (social.rout.has(pid)) {
        line = t('FRIEND REQUEST SENT');
        ink = FAINT;
        btn = {
            key: 'sadd:' + pid,
            label: t('SENT'),
            style: 'done'
        };
    } else {
        btn = {
            key: 'sadd:' + pid,
            label: '+ ' + t('ADD FRIEND'),
            style: 'go',
            fn: () => addFriend(pid, {
                n: x.n,
                av: p.av
            }, 'search')
        };
    }
    if (!line) {
        if (rec) line = recentLine(rec);
        else if (Array.isArray(x.mut) && x.mut.length) line = t('ALSO FRIENDS WITH {names}', {
            names: x.mut.map((n) => upper(n)).join(', ')
        });
        else if (x.met) line = t('PLAYED RECENTLY');
    }
    return {
        k: 'person',
        p,
        line,
        ink,
        dot,
        btns: [btn],
        tag: dup ? findTag(pid) : '',
        open: () => openProfile(game, pid, {
            n: x.n,
            av: p.av,
            c: p.c,
            p: rec ? rec.p : undefined,
            from: 'search',
            recent: rec
        }),
    };
}


function setGear(on) {
    const was = S.gear;
    S.gear = !!on;
    if (S.gear !== was) S.gearAt = nowS();
    if (!S.gear) holdForget(false, 1);
    if (S.gear) {
        S.pinned = true;
        if (S.kb) S.focus = 'g:off';
    } else if (S.kb) S.focus = 'gear';
}


function gearTurn() {
    const k = clamp01((nowS() - S.gearAt) / 0.2);
    const e = 1 - (1 - k) ** 3;
    return S.gear ? e : 1 - e;
}


function copyLink(game, key, src) {
    if (!partiesOn()) return;
    S.linkAt.delete(key);
    copyPartyLink(src).then((ok) => {
        if (ok) S.linkAt.set(key, nowS());
    });
}

function linkOk(key) {
    const at = S.linkAt.get(key);
    return at != null && nowS() - at < LINK_OK_S;
}

function linkBtn(game, key, src, label = t('INVITE A FRIEND'), style = 'go') {
    const fn = () => copyLink(game, key, src);
    return linkOk(key) ? {
        key,
        label: '✓ ' + t('LINK COPIED'),
        style: 'ok',
        fn
    } : {
        key,
        label,
        style,
        fn
    };
}



function invite(game, f) {
    S.invited.set(f.pid, Date.now());
    inviteFriend(f.pid).then((r) => {
        if (!r.ok) {
            S.invited.delete(f.pid);
            toast(r.e === 'full' ? t('YOUR PARTY IS FULL') : r.e === 'many' ? t('WAIT FOR AN ANSWER FIRST') :
                r.e === 'hidden' ? t('APPEARING OFFLINE') : t("COULDN'T SEND THE INVITE"));
        }
    });
}

function joinRoom(game, code) {
    closeSheet(game);
    track('so_join_room', {});
    game.pendingInvite = String(code).toUpperCase();
}


function customRoom(game) {
    closeSheet(game);
    const net = game.net;
    if (!net || !net.menu) return;
    try {
        if (typeof net.openCreate === 'function') {
            net.openCreate(game);
            return;
        }
    } catch (e) {}
    net.menu.cameFrom = net.menu.screen;
    net.menu.screen = 'create';
}


function partyRoom(game) {
    S.goWant = {
        kind: 'room',
        t: Date.now()
    };
    S.goSentFor = '';
    track('so_party_room', {
        size: social.party ? social.party.mem.length : 0
    });
    customRoom(game);
}


function tickPartyGo(game) {
    const want = S.goWant;
    if (!want) return;
    if (Date.now() - want.t > 5 * 60_000 || !social.party || social.party.lead !== social.pid) {
        S.goWant = null;
        return;
    }
    const net = game.net;
    const rs = net && net.roomState;
    const code = net && net.code ? String(net.code).toUpperCase() : '';
    if (!code || !rs || !rs.meta || rs.meta.ltm || S.goSentFor === code) return;
    S.goSentFor = code;
    S.goWant = null;
    partyGo(code, want.kind === '2v2' ? '2v2' : 'room');
    toast(t('YOUR PARTY IS ON ITS WAY'));
}


export function partyRoomReady(code, kind) {
    if (!social.party || social.party.lead !== social.pid) return;
    partyGo(String(code).toUpperCase(), kind === '2v2' ? '2v2' : 'room');
}



export function openSheet(game, pinned, why = 'click') {
    if (!S.open) {
        S.open = true;
        S.k = Math.min(S.k, 0.05);
        S.scroll = S.scrollTo = 0;
        S.openedAt = nowS();
        track('so_sheet', {
            why
        });
        try {
            refreshCgFriends(true);
        } catch (e) {}
    }
    S.pinned = !!pinned || S.pinned;
    S.awayT = 0;
}

export function closeSheet(game) {
    S.open = false;
    S.pinned = false;
    S.kb = false;
    S.focus = '';
    S.hoverT = 0;


    S.hoverBlock = true;
    FIND.editing = false;
    if (FIND.q) clearFind();
    if (S.gear) {
        S.gear = false;
        S.gearAt = nowS();
        holdForget(false, 1);
    }
    if (game) game.socialOpen = profileOpen() || watchOpen();
}


export function socialOverlayOpen() {
    return S.open || profileOpen() || watchOpen();
}

export {
    noticeDrawing
};




function toast(text, p = null, life = TOAST_S) {
    S.toasts.push({
        text,
        p,
        t: 0,
        life,
        at: Date.now()
    });
    if (S.toasts.length > 6) S.toasts.shift();
}


function partyLead() {
    const p = social.party;
    return p ? p.mem.find((m) => m.pid === p.lead) || null : null;
}


function bloom(p, text, key) {
    const tn = nowS();
    const b = S.bloom;

    if (b && b.p && p && b.p.pid === p.pid && tn - b.t < BLOOM_S) return b;
    S.bloom = {
        p,
        text,
        t: tn + noticeFlyLeft(),
        snd: key,
        sounded: false
    };
    return S.bloom;
}


function tickBloom(game) {
    const b = S.bloom;
    if (!b || b.sounded || nowS() < b.t) return;
    b.sounded = true;
    if (CAP.on && capAllowed(game)) friendSfx('partyJoin', {}, {
        key: b.snd,
        pri: 3
    });
}


export function playGlow() {
    const a = nowS() - S.glowAt;
    if (a < 0 || a > PLAY_GLOW_S) return 0;
    return Math.max(0, Math.min(1, a / 0.15, (PLAY_GLOW_S - a) / 0.6));
}

function drainUi(game) {
    const q = social.ui;
    if (!q.length) return;
    const items = q.splice(0, q.length);
    const atCap = capAllowed(game);
    for (const e of items) {
        switch (e.k) {

            case 'friend':
                if (!pushNotice('friend', e.p, e.why || '')) {

                    toast(e.why === 'cg' ? t('{name} IS NOW YOUR FRIEND (CRAZYGAMES)', {
                        name: nameOf(e.p)
                    }) : t('{name} IS NOW YOUR FRIEND', {
                        name: nameOf(e.p)
                    }), e.p);
                    friendSfx('friendMade', {
                        gain: 0.8
                    }, {
                        key: 'cgbulk',
                        pri: 3,
                        keyMs: 4000
                    });
                }
                break;
            case 'request':
                pushNotice('request', e.p);
                break;
            case 'online':
                pushNotice('online', e.p);
                break;
            case 'invite':
                pushNotice('invite', e.p, '', {
                    n: e.n | 0
                });
                break;
            case 'inviteGone':
                if (e.late) toast(t('THAT INVITE HAS EXPIRED'));
                break;
            case 'roomGone':

                toast(t('ROOM NOT AVAILABLE - IT HAS CLOSED'));
                break;
            case 'joined':
                {
                    const pid = e.p && e.p.pid;

                    const b = bloom(e.p, t('{name} JOINED', {
                        name: nameOf(e.p)
                    }), 'join:' + pid);
                    if (social.party && social.party.lead === social.pid) S.glowAt = b.t;



                    if (e.via === 'link' || !atCap || e.grow) pushNotice('joined', e.p, e.grow || (e.via === 'link' ? 'link' : ''));
                    S.invited.delete(pid);
                    track('so_party_join', {
                        via: e.via || 'invite',
                        size: social.party ? social.party.mem.length : 0
                    });
                    break;
                }
            case 'inParty':
                {
                    const lead = e.lead || null;
                    if (!lead) {
                        toast(t('YOU JOINED THE PARTY'));
                        break;
                    }
                    bloom(lead, t('YOU JOINED THE PARTY'), 'join:' + lead.pid);
                    if (e.link || !atCap) pushNotice('inParty', lead, e.link ? 'link' : '');
                    break;
                }
            case 'left':
                toast(e.why === 'kick' ? t('{name} WAS REMOVED FROM THE PARTY', {
                        name: nameOf(e.p)
                    }) :
                    e.why === 'gone' || e.why === 'away' ? t('{name} WENT OFFLINE', {
                        name: nameOf(e.p)
                    }) :
                    t('{name} LEFT THE PARTY', {
                        name: nameOf(e.p)
                    }), e.p);
                friendSfx('partyLeave', {}, {
                    pri: 2
                });
                break;
            case 'partyOver':
                if (e.why === 'kick') toast(t('YOU WERE REMOVED FROM THE PARTY'));
                else if (e.why !== 'leave' && e.why !== 'switch') toast(t('THE PARTY HAS ENDED'));
                if (e.why !== 'leave') friendSfx('partyLeave', {}, {
                    pri: 2
                });
                S.goWant = null;
                break;
            case 'later':
                {
                    const p = social.party && (social.party.gh || []).find((g) => g.pid === e.pid);
                    if (p) toast(t('{name} WILL JOIN AFTER THEIR MATCH', {
                        name: nameOf(p)
                    }), p);
                    break;
                }
            case 'go':


                if (social.pendingGo) {
                    toast(t('THE PARTY WENT TO A ROOM: YOU FOLLOW AFTER THIS MATCH'));
                    pushNotice('follow', partyLead() || {
                        pid: 'party',
                        n: ''
                    });
                } else toast(t('FOLLOWING YOUR PARTY…'));
                break;
            case 'chat':
                if (e.pid !== social.pid) friendSfx('cardHover', {
                    gain: 0.7,
                    rate: 1.2
                }, {
                    pri: 0
                });
                break;
            case 'copied':
            case 'copyFailed':
                {

                    const msg = linkCopied(e.k === 'copied', e.src || '');
                    if (msg) toast(msg);
                    break;
                }
            case 'ownLink':
                toast(t("THAT'S YOUR OWN LINK: SEND IT TO A FRIEND"));
                break;
            case 'linkOffline':
                toast(e.p ? t("{name} ISN'T ONLINE: FRIEND REQUEST SENT", {
                    name: nameOf(e.p)
                }) : t('THAT PARTY HAS ENDED'), e.p);
                break;
            case 'linkFull':
                toast(t('THAT PARTY IS FULL'), e.p);
                break;
            default:
                break;
        }
    }
}





const MENU_SCREENS = {
    play: 1,
    searching: 1,
    waiting: 1,
    lobby: 1,
    browse: 1
};
const SIDE_SCREENS = {
    shop: 1,
    settings: 1
};


function myPickRunning(game) {
    const pk = game.pick;
    if (!pk) return false;
    const m = game.match;
    if (m && m.pa) return !m.pa.reveal;
    const net = game.online && game.net && game.net.playing ? game.net : null;
    return (pk.player | 0) === (net ? net.slot | 0 : 0);
}











function noticeWhere(game) {
    if (social.state !== 'on' || !game || game.tutorial || isTouch()) return '';
    if (watchOpen() || profileOpen() || S.open || popupUp(game) || game.textEntry) return '';
    if (game.pauseMenu && game.pauseMenu.active) return '';
    if (game.versus && game.versus.active) return '';

    if (adBusy() || partyAdHold()) return '';
    try {
        if (chatBoxOpen() || controlsListening()) return '';
    } catch (e) {}
    if (game.state === 'menu') {
        const scr = hubScreen(game);
        if (scr === 'main' || scr === 'online') return 'hub';
        return MENU_SCREENS[scr] ? 'menu' : SIDE_SCREENS[scr] ? 'side' : '';
    }
    switch (game.state) {
        case 'cardPick':
            {
                if (myPickRunning(game)) return 'fight';
                const m = game.match,
                    pk = game.pick;
                if (pk && !(m && m.pa) && (pk.t || 0) < 0.8) return '';
                return 'pick';
            }
        case 'matchEnd':
            {
                if ((game._endT || 0) < 2.5) return '';
                try {
                    const aw = game.award;
                    if (aw && typeof aw.revealing === 'function' && aw.revealing()) return '';
                    if (packBusy(game)) return '';
                } catch (e) {
                    return '';
                }
                return 'end';
            }
        case 'fighting':
        case 'spawning':
        case 'roundEnd':
        case 'ready':
            return 'fight';
        default:
            return '';
    }
}


function trackPointer(game, dt) {
    const p = game.input && game.input.pointer;
    const P = S.ptr;
    if (!p || !p.seen) {
        P.seen = false;
        P.v = 0;
        return;
    }
    if (P.seen && dt > 0) {
        const v = Math.hypot(p.x - P.x, p.y - P.y) / dt;
        P.v = P.v * 0.5 + v * 0.5;
    }
    P.x = p.x;
    P.y = p.y;
    P.seen = true;
}




function stepFocus(dir) {
    const list = ACTS.filter((a) => a.fn && a.rect && a.kb);
    if (!list.length) return;
    const cur = list.find((a) => a.key === S.focus);
    if (!cur) {
        S.focus = list[0].key;
        return;
    }
    const c = cur.rect,
        cx = c.x + c.w / 2,
        cy = c.y + c.h / 2;
    let best = null,
        bestD = Infinity;
    for (const a of list) {
        if (a === cur) continue;
        const r = a.rect,
            x = r.x + r.w / 2,
            y = r.y + r.h / 2;
        const dx = x - cx,
            dy = y - cy;
        let ahead, side;
        if (dir === 'up') {
            ahead = -dy;
            side = Math.abs(dx);
        } else if (dir === 'down') {
            ahead = dy;
            side = Math.abs(dx);
        } else if (dir === 'left') {
            ahead = -dx;
            side = Math.abs(dy);
        } else {
            ahead = dx;
            side = Math.abs(dy);
        }
        if (ahead <= 4) continue;

        const d = dir === 'up' || dir === 'down' ? ahead * 3 + side : (side > 20 ? Infinity : ahead);
        if (d < bestD) {
            bestD = d;
            best = a;
        }
    }
    if (best) S.focus = best.key;
}

function runAct(game, a) {
    if (!a || !a.fn) return;
    try {
        a.fn();
    } catch (e) {}

    if (!a.quiet) sfx(game, 'cardSelect', {
        gain: 0.55
    });
}


function eatInput(game) {
    const inp = game.input;
    if (!inp) return;
    for (const s of inp.players || []) {
        if (!s) continue;
        s.confirmPressed = false;
        s.leftPressed = false;
        s.rightPressed = false;
        s.moveY = 0;
    }
    if (Array.isArray(inp.typedFrame)) inp.typedFrame.length = 0;
    inp.wheelFrame = 0;
    inp.wheelXFrame = 0;
}

function pointerIn(game, r) {
    const p = game.input && game.input.pointer;
    return !!(p && p.seen && r && r.w > 0 && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
}

const FIGHT_STATES = {
    fighting: 1,
    spawning: 1,
    roundEnd: 1,
    ready: 1
};










function waitingChips(game) {
    setNoteKey(false, false);
    const fight = !game.tutorial && !!FIGHT_STATES[game.state];
    setFxSink((name, opt) => sfx(game, name, opt), fight, !(game.state === 'menu' && hubScreen(game) === 'shop'));
    updateFriendChips(game);
}






export function updateFriendsUi(game) {
    if (!game || !game.input) return;
    const dt = Math.min(0.1, Math.max(0, (game.time && game.time.realDt) || 1 / 60));

    try {
        updateInviteTip(game);
    } catch (e) {}



    if (social.state === 'idle' || (social.state === 'hello' && S.openAsk)) {
        if (S.open) closeSheet(game);
        game.socialOpen = false;
        S.noteWhere = '';
        waitingChips(game);
        if (social.state === 'idle' && capAllowed(game) && CAP.any) {
            const typed = game.input.typedFrame || [];
            const click = clickIdx(game, 'fcap') === 0;
            const fKey = !click && !game.textEntry && (typed.includes('f') || typed.includes('F'));
            if (click || fKey) {
                if (click) consumeClick(game);
                else eatInput(game);
                sfx(game, 'cardSelect', {
                    gain: 0.55
                });
                S.openAsk = {
                    how: click ? 'click' : 'key',
                    at: nowS()
                };
                wantSocial(click ? 'capsule' : 'key');
            }
        }
        return;
    }
    if (social.state === 'down' || social.state === 'off') S.openAsk = null;
    if (social.state !== 'on' && social.state !== 'taken') {
        if (S.open) closeSheet(game);
        game.socialOpen = false;
        social.ui.length = 0;
        S.noteWhere = '';

        if (social.state === 'hello') waitingChips(game);
        else setFxSink(null, false);
        return;
    }



    S.noteWhere = noticeWhere(game);
    setFxSink((name, opt) => sfx(game, name, opt), S.noteWhere === 'fight' && game.state !== 'cardPick', !(game.state === 'menu' && hubScreen(game) === 'shop'));
    noticeHooks.invited = (pid) => S.invited.set(pid, Date.now());
    noticeHooks.status = statusLine;
    noticeHooks.openSheet = () => openSheet(game, true, 'notice');
    noticeHooks.follow = () => followNow(game);
    noticeHooks.stay = () => dropFollow();
    optHooks.forgotten = () => {
        toast(t('FRIENDS DATA FORGOTTEN'));
        closeSheet(game);
    };
    drainUi(game);
    tickBloom(game);
    tickPartyGo(game);
    if (S.open) tickFind();
    trackPointer(game, dt);


    updateFriendChips(game);
    updateNotices(game, S.noteWhere);
    const typed = game.input.typedFrame || [];


    if (watchOpen()) {
        if (updateWatch(game)) eatInput(game);
        game.socialOpen = true;
        return;
    }
    if (profileOpen()) {
        if (updateProfile(game)) eatInput(game);
        game.socialOpen = true;
        return;
    }


    const ti = clickIdx(game, 'ftoast');
    if (ti >= 0) {
        consumeClick(game);
        S.toasts.splice(ti, 1);
        if (capAllowed(game)) openSheet(game, true, 'toast');
    }


    const allowed = capAllowed(game) && CAP.any;

    if (S.openAsk) {
        const ask = S.openAsk;
        S.openAsk = null;
        if (allowed && social.state === 'on' && !S.open && nowS() - ask.at < OPEN_ASK_S) {
            openSheet(game, true, ask.how);
            if (ask.how === 'key') {
                S.kb = true;
                S.focus = '';
            }
        }
    }
    if (!allowed) {
        if (S.open) closeSheet(game);
        S.hoverT = 0;
        game.socialOpen = false;
        return;
    }
    if (social.state === 'taken') {
        if (clickIdx(game, 'fcap') === 0) {
            consumeClick(game);
            reclaim();
        }
        game.socialOpen = false;
        return;
    }

    const ptr = game.input.pointer;
    const overCap = hoverIdx(game, 'fcap') === 0;
    const overSlot = hoverIdx(game, 'fcapplus') === 0;
    const overSheet = S.open && pointerIn(game, S.sheet);



    if (!(CAP.on && pointerIn(game, CAP))) S.hoverBlock = false;

    const fKey = !game.textEntry && !FIND.editing && (typed.includes('f') || typed.includes('F'));
    if (fKey) {
        if (S.open) closeSheet(game);
        else {
            openSheet(game, true, 'key');
            S.kb = true;
            S.focus = '';
        }
        eatInput(game);
        game.socialOpen = S.open;
        return;
    }

    if (clickIdx(game, 'fcapplus') === 0) {

        consumeClick(game);
        pressSfx('cardSelect', {
            gain: 0.55
        });
        copyLink(game, 'fcapplus', 'capsule');
    } else if (clickIdx(game, 'fcap') === 0) {
        consumeClick(game);
        if (!S.open) openSheet(game, true, 'click');
        else if (!S.pinned) S.pinned = true;
        else closeSheet(game);
    } else if (overCap || overSlot || overSheet) {
        S.awayT = 0;

        if (!S.open && overCap && ptr && ptr.seen && !S.hoverBlock) {
            if (S.ptr.v > FAST_PTR) S.hoverT = 0;
            else {
                S.hoverT += dt;
                if (S.hoverT >= OPEN_DELAY) openSheet(game, false, 'hover');
            }
        } else if (!S.open) S.hoverT = 0;
    } else {
        S.hoverT = 0;
        if (S.open && !S.pinned) {
            S.awayT += dt;
            if (S.awayT >= CLOSE_DELAY) closeSheet(game);
        }
    }

    if (S.open) {

        if (ptr && ptr.clicked && !overCap && !overSlot && !overSheet) {
            const pinned = S.pinned;
            closeSheet(game);
            if (pinned) consumeClick(game);
        }
    }
    if (S.open) {
        const inp = (game.input.players || [])[0] || {};

        const inp2 = (game.input.players || [])[1] || {};


        if (S.gear) {
            if (clickIdx(game, 'fgearhold') === 0) {
                consumeClick(game);
                S.kb = false;
                S.focus = 'g:forget';
            }
            const held = !!(ptr && ptr.down && hoverIdx(game, 'fgearhold') === 0) ||
                !!(S.kb && S.focus === 'g:forget' && (inp.confirmHeld || inp2.confirmHeld));
            holdForget(held, dt);
        }

        const ai = clickIdx(game, 'fbtn');

        if (FIND.editing && ptr && ptr.clicked) {
            const a = ai >= 0 ? ACTS[ai] : null;
            if (!a || (a.key !== 'find' && a.key !== 'findx')) FIND.editing = false;
        }
        if (ai >= 0) {
            consumeClick(game);
            const a = ACTS[ai];
            if (a && a.fn) {
                S.kb = false;
                S.focus = a.key;
                runAct(game, a);
            }
        } else if (clickIdx(game, 'fgearbg') === 0) {
            consumeClick(game);
            setGear(false);
        } else if (clickIdx(game, 'fgearpop') === 0) consumeClick(game);
        else if (clickIdx(game, 'frow') >= 0) {
            const ri = clickIdx(game, 'frow');
            consumeClick(game);
            const a = ACTS[ri];
            if (a && a.fn) a.fn();
        } else if (clickIdx(game, 'fsheet') === 0) consumeClick(game);


        const wheel = (game.input.wheelFrame || 0);
        if (overSheet && wheel) {
            S.scrollTo += wheel;
            game.input.wheelFrame = 0;
        }


        const my = sheetY(inp, inp2);
        const up = my < -0.5,
            down = my > 0.5;
        const back = typed.includes('Backspace');
        let used = false;

        if (FIND.editing) {
            editFind(typed);
            used = true;
        } else if (back && S.gear) {
            setGear(false);
            used = true;
        } else if (back) {
            closeSheet(game);
            used = true;
        } else {
            if (up && !S.prevUp) {
                S.kb = true;
                stepFocus('up');
                used = true;
            }
            if (down && !S.prevDown) {
                S.kb = true;
                stepFocus('down');
                used = true;
            }
            if (inp.leftPressed || inp2.leftPressed) {
                S.kb = true;
                stepFocus('left');
                used = true;
            }
            if (inp.rightPressed || inp2.rightPressed) {
                S.kb = true;
                stepFocus('right');
                used = true;
            }
            if ((inp.confirmPressed || inp2.confirmPressed) && S.kb) {

                const a = ACTS.find((x) => x.key === S.focus && x.fn);
                if (a && !a.hold) runAct(game, a);
                used = true;
            }
        }
        S.prevUp = up;
        S.prevDown = down;
        if (used || S.kb || S.pinned) eatInput(game);
        if (S.kb && ptr && ptr.moved) S.kb = false;
    } else {
        const my = sheetY((game.input.players || [])[0] || {}, (game.input.players || [])[1] || {});
        S.prevUp = my < -0.5;
        S.prevDown = my > 0.5;
    }
    game.socialOpen = S.open;
}


function sheetY(inp, inp2) {
    const a = inp.moveY || 0,
        b = inp2.moveY || 0;
    return Math.abs(b) > Math.abs(a) ? b : a;
}



function btnStyle(style, hot, focus) {
    switch (style) {
        case 'go':
            return {
                fill: `rgba(${ACC},${hot ? 0.30 : 0.14})`,
                stroke: `rgba(${ACC},${hot || focus ? 0.95 : 0.6})`,
                ink: hot ? '#ffffff' : '#c9fbf8'
            };
        case 'warn':
            return {
                fill: `rgba(255,90,95,${hot ? 0.18 : 0.04})`,
                stroke: `rgba(255,90,95,${hot || focus ? 0.9 : 0.5})`,
                ink: hot ? '#ffd6d7' : '#ff9a9d'
            };
        case 'done':
            return {
                fill: '',
                stroke: '',
                ink: FAINT
            };
        case 'ok':
            return {
                fill: 'rgba(67,214,117,0.16)',
                stroke: 'rgba(67,214,117,0.85)',
                ink: '#bdf5cf'
            };

        case 'lock':
            return {
                fill: '',
                stroke: `rgba(232,232,240,${hot || focus ? 0.32 : 0.14})`,
                ink: hot ? 'rgba(220,220,228,0.62)' : FAINT
            };
        default:
            return {
                fill: `rgba(232,232,240,${hot ? 0.12 : 0.03})`,
                stroke: `rgba(232,232,240,${hot || focus ? 0.7 : 0.28})`,
                ink: hot ? INK : 'rgba(220,220,228,0.86)'
            };
    }
}


function drawBtn(ctx, game, b, x, y, w, h, px, clip) {
    const idx = ACTS.length;
    const rect = {
        x,
        y,
        w,
        h
    };

    const kb = !S.gear || b.key === 'gear' || String(b.key).startsWith('g:');
    ACTS.push({
        key: b.key,
        fn: b.fn || null,
        rect,
        kb
    });
    if (b.fn) {
        const cy0 = clip ? Math.max(y, clip.y) : y,
            cy1 = clip ? Math.min(y + h, clip.y + clip.h) : y + h;
        if (cy1 - cy0 > 4) addHit('fbtn', idx, x, cy0, w, cy1 - cy0);
    }
    const hot = !!b.fn && hoverIdx(game, 'fbtn') === idx;
    const focus = S.kb && S.focus === b.key;
    const st = btnStyle(b.style, hot, focus);
    rrect(ctx, x, y, w, h, h / 2);
    if (st.fill) {
        ctx.fillStyle = st.fill;
        ctx.fill();
    }
    if (st.stroke) {
        ctx.strokeStyle = st.stroke;
        ctx.lineWidth = focus ? 2 : 1;
        ctx.stroke();
    }
    if (focus) {
        rrect(ctx, x - 4, y - 4, w + 8, h + 8, h / 2 + 4);
        ctx.strokeStyle = `rgba(${ACC},0.55)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }
    ctx.fillStyle = st.ink;
    const label = fitLine(ctx, game, b.label, w - 16, 1.5, px, 600);
    tracked(ctx, label, x + w / 2, y + h / 2 + px * 0.36, 1.5, 'center');
}

function btnWidth(ctx, label, px, min = 72) {
    ctx.font = font(600, px);
    return Math.max(min, Math.ceil(textW(ctx, label, 1.5) + 30));
}









function pairAt(cy, px, under, gap0, c = 0) {
    const cjk = isCJK();
    const top = (cjk ? 0.88 : 0.74) * px;
    const gap = Math.max(gap0, Math.round((cjk ? 1.45 : 1.333) * under));
    const block = top + gap;
    const a = cy + c - block / 2 + top;
    return {
        a,
        b: a + gap,
        block
    };
}
const personPair = (cy, sizes) => pairAt(cy, sizes.name, sizes.line, sizes.line + 5);
const headerPair = (hy, sizes) => pairAt(hy, sizes.name, sizes.cap, sizes.cap + 6, 0.47);

const headerH = (sizes, cmp) => Math.max(cmp ? 56 : 62, Math.ceil(headerPair(0, sizes).block + 0.7 * sizes.name));


function rowH(ctx, r, cmp, sizes) {
    switch (r.k) {
        case 'find':
            return Math.max(cmp ? 52 : 58, sizes.btnH + 4 + (cmp ? 14 : 18));

        case 'head':
            return Math.max(cmp ? 40 : 44, Math.round(14 + 1.64 * sizes.cap));
        case 'person':
            return Math.max(cmp ? 58 : 64, Math.ceil(personPair(0, sizes).block + 0.8 * sizes.line));
        case 'chips':
            return chipLayout(ctx, r.chips, sizes, cmp).h;
        case 'note':
            return noteLayout(ctx, r, sizes, cmp).h;
        case 'btns':
            return Math.max(cmp ? 52 : 56, sizes.btnH + 16);
        default:
            return 40;
    }
}


const noteStep = (line) => Math.max(line + 6, Math.round(line * 1.35));






function noteLayout(ctx, r, sizes, cmp) {
    const {
        line,
        btnH,
        lw
    } = sizes;
    ctx.font = font(300, line);
    const lines = wrapLines(ctx, r.text, lw - 48, 1.5);
    const textH = Math.max(cmp ? 48 : 52, Math.ceil(22 + line * 0.6 + (lines.length - 1) * noteStep(line)));
    return {
        lines,
        textH,
        h: r.btns ? textH + 8 + btnH + 10 : textH
    };
}







function chipLayout(ctx, chips, sizes, cmp) {
    const px = Math.max(12, sizes.btnPx - 1);
    const per = cmp ? 4 : 6,
        gap = 8,
        vgap = cmp ? 8 : 10,
        ch = Math.max(cmp ? 34 : 38, Math.round(px * 1.8));
    const room = sizes.lw - 40;
    const cell = (room - gap * (per - 1)) / per;
    const rows = [];
    let row = [],
        used = 0;
    chips.forEach((c, i) => {
        const need = Math.min(room, Math.max(cell, btnWidth(ctx, c.label, px, 0)));
        if (row.length && used + gap + need > room) {
            rows.push(row);
            row = [];
            used = 0;
        }
        used += (row.length ? gap : 0) + need;
        row.push({
            i,
            w: need
        });
    });
    if (row.length) rows.push(row);

    let extra = Infinity;
    rows.forEach((rw, n) => {
        const slack = room - rw.reduce((a, c) => a + c.w, 0) - gap * (rw.length - 1);
        let add = slack / rw.length;
        if (n === rows.length - 1 && rows.length > 1) add = Math.min(add, extra);
        else extra = add;
        for (const c of rw) c.w += Math.max(0, add);
    });
    return {
        rows,
        px,
        ch,
        gap,
        vgap,
        h: rows.length * ch + Math.max(0, rows.length - 1) * vgap + 8
    };
}

function drawRow(ctx, game, r, x, y, w, h, clip, sizes) {
    const {
        cap,
        name,
        line,
        btnPx,
        btnH
    } = sizes;
    if (r.k === 'find') {
        drawFind(ctx, game, x, y, w, h, clip, sizes);
        return;
    }
    if (r.k === 'head') {
        ctx.fillStyle = 'rgba(200,200,210,0.55)';
        ctx.font = font(400, cap);
        const right = r.right || '';
        const rw = right ? textW(ctx, right, 3) : 0;
        const head = fitLine(ctx, game, r.text, w - 40 - rw - 20, 5, cap);
        tracked(ctx, head, x + 20, y + h - 14, 5, 'left');
        if (right) {
            ctx.font = font(400, cap);
            tracked(ctx, right, x + w - 20, y + h - 14, 3, 'right');
        }
        ctx.fillStyle = 'rgba(200,200,210,0.14)';
        ctx.fillRect(x + 20, y + h - 6, w - 40, 1);
        return;
    }
    if (r.k === 'note') {
        const L = noteLayout(ctx, r, sizes, uiCompact());
        ctx.fillStyle = DIM;
        ctx.font = font(300, line);
        let ly = y + 22 + line * 0.3;
        for (const l of L.lines) {
            tracked(ctx, l, x + 24, ly, 1.5, 'left');
            ly += noteStep(line);
        }
        if (r.btns) {
            let bx = x + 24;
            for (const b of r.btns) {
                const bw = btnWidth(ctx, b.label, btnPx);
                drawBtn(ctx, game, b, bx, y + L.textH + 8, bw, btnH, btnPx, clip);
                bx += bw + 10;
            }
        }
        return;
    }
    if (r.k === 'btns') {
        if (r.fit) {

            let bx = x + w - 20;
            for (let i = r.btns.length - 1; i >= 0; i--) {
                const b = r.btns[i];
                const bw = btnWidth(ctx, b.label, btnPx, 120);
                bx -= bw;
                drawBtn(ctx, game, b, bx, y + (h - btnH) / 2, bw, btnH, btnPx, clip);
                bx -= 10;
            }
            return;
        }
        const n = r.btns.length;
        const gap = 10,
            bw = (w - 40 - gap * (n - 1)) / n;
        let bx = x + 20;
        for (const b of r.btns) {
            drawBtn(ctx, game, b, Math.round(bx), y + (h - btnH) / 2, Math.round(bw), btnH, btnPx, clip);
            bx += bw + gap;
        }
        return;
    }
    if (r.k === 'chips') {
        const L = chipLayout(ctx, r.chips, sizes, uiCompact());
        let cy = y + 4;
        for (const row of L.rows) {
            let cx = x + 20;
            for (const c of row) {
                drawBtn(ctx, game, r.chips[c.i], Math.round(cx), Math.round(cy), Math.round(c.w), L.ch, L.px, clip);
                cx += c.w + L.gap;
            }
            cy += L.ch + L.vgap;
        }
        return;
    }

    const p = r.p || {};
    const R = h >= 60 ? 21 : 19;
    const cx = x + 20 + R,
        cy = y + h / 2;
    if (r.hot) {
        ctx.fillStyle = `rgba(${ACC},0.06)`;
        ctx.fillRect(x + 8, y + 3, w - 16, h - 6);
    }
    const rowIdx = ACTS.length;
    ACTS.push({
        key: 'row:' + (p.pid || p.n),
        fn: r.open || null,
        rect: {
            x: x + 8,
            y,
            w: w - 16,
            h
        },
        kb: false
    });
    if (r.open) {
        const y0 = Math.max(y, clip.y),
            y1 = Math.min(y + h, clip.y + clip.h);
        if (y1 - y0 > 4) addHit('frow', rowIdx, x + 8, y0, w - 16, y1 - y0);
    }
    if (r.open && hoverIdx(game, 'frow') === rowIdx) {
        ctx.fillStyle = 'rgba(232,232,240,0.05)';
        ctx.fillRect(x + 8, y + 3, w - 16, h - 6);
    }
    ctx.save();
    if (r.ghost || r.dim) ctx.globalAlpha *= 0.55;
    face(ctx, p, cx, cy, R, null);
    ctx.restore();
    if (r.dot) drawDot(ctx, cx + R * 0.72, cy + R * 0.72, 4.5, r.dot, 'rgba(14,14,20,1)');
    if (r.crown) drawCrown(ctx, cx, cy - R - 5, 7);

    let bx = x + w - 16;
    const bws = r.btns.map((b) => btnWidth(ctx, b.label, btnPx, 64));
    for (let i = r.btns.length - 1; i >= 0; i--) {
        bx -= bws[i];
        drawBtn(ctx, game, r.btns[i], bx, cy - btnH / 2, bws[i], btnH, btnPx, clip);
        bx -= 8;
    }
    const tx = cx + R + 14,
        tw = Math.max(40, bx - tx - 6);


    const tagPx = Math.max(11, line - 1);
    let tagW = 0;
    if (r.tag) {
        ctx.font = font(400, tagPx);
        tagW = textW(ctx, r.tag, 1) + 10;
    }
    const pair = personPair(cy, sizes);
    const ny = r.line ? pair.a : cy + name * 0.36;
    ctx.fillStyle = r.ghost || r.dim ? DIM : INK;
    const nm = fitLine(ctx, game, nameOf(p), Math.max(30, tw - tagW), 2, name);
    tracked(ctx, nm, tx, ny, 2, 'left');
    if (r.tag) {
        const nw = textW(ctx, nm, 2);
        ctx.font = font(400, tagPx);
        ctx.fillStyle = FAINT;
        tracked(ctx, r.tag, tx + nw + 10, ny, 1, 'left');
    }
    if (r.line) {
        ctx.fillStyle = r.ink || DIM;
        const ln = partsFit(ctx, game, r.line, tw, line);
        tracked(ctx, ln, tx, pair.b, 1, 'left');
    }

    const q = r.chat ? social.chat.get(r.chat) : null;
    if (q && Date.now() - q.at < CHAT_BUBBLE_MS * 2 && QUICK_LINES[q.q]) {
        const s = t(QUICK_LINES[q.q]);
        const qpx = Math.max(12, line - 1);
        ctx.font = font(600, qpx);
        const sw = textW(ctx, s, 1) + 20;
        const nx = Math.min(tx + textW(ctx, nm, 2) + 64, bx - sw - 6);
        if (nx > tx + 40) {
            const qh = Math.max(24, Math.round(qpx * 1.45)),
                qy = ny + 1 - qh;
            rrect(ctx, nx, qy, sw, qh, qh / 2);
            ctx.fillStyle = `rgba(${ACC},0.9)`;
            ctx.fill();
            ctx.fillStyle = '#0e1116';
            tracked(ctx, s, nx + sw / 2, qy + qh / 2 + qpx * 0.36, 1, 'center');
        }
    }
}







function drawFind(ctx, game, x, y, w, h, clip, sizes) {
    const {
        btnPx,
        btnH
    } = sizes;
    const fh = btnH + 4,
        fx = x + 20,
        fw = w - 40,
        fy = Math.round(y + (h - fh) / 2);
    const has = FIND.q.length > 0;
    const xw = has ? fh : 0;
    const kb = !S.gear;
    const hitIn = (i, rx, rw) => {
        const y0 = Math.max(fy, clip.y),
            y1 = Math.min(fy + fh, clip.y + clip.h);
        if (y1 - y0 > 4) addHit('fbtn', i, rx, y0, rw, y1 - y0);
    };
    const fi = ACTS.length;
    ACTS.push({
        key: 'find',
        fn: () => startFind(),
        rect: {
            x: fx,
            y: fy,
            w: fw - xw,
            h: fh
        },
        kb
    });
    hitIn(fi, fx, fw - xw);
    markField('fbtn', fi);
    const live = FIND.editing;
    const hot = hoverIdx(game, 'fbtn') === fi;
    const focus = S.kb && S.focus === 'find' && !live;
    rrect(ctx, fx, fy, fw, fh, fh / 2);
    ctx.fillStyle = `rgba(232,232,240,${live ? 0.07 : hot ? 0.06 : 0.03})`;
    ctx.fill();
    ctx.strokeStyle = live ? `rgba(${ACC},0.85)` : `rgba(232,232,240,${hot || focus ? 0.6 : 0.24})`;
    ctx.lineWidth = live || focus ? 2 : 1;
    ctx.stroke();
    if (focus) {
        rrect(ctx, fx - 4, fy - 4, fw + 8, fh + 8, fh / 2 + 4);
        ctx.strokeStyle = `rgba(${ACC},0.55)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }
    const my = fy + fh / 2;
    drawLens(ctx, fx + 22, my, 7, live || has ? INK : DIM);
    const px = btnPx + 1;
    const tx = fx + 40,
        tw = fw - xw - 40 - 16;
    if (has) {
        ctx.fillStyle = INK;
        const s = fitLine(ctx, game, upper(FIND.q), tw, 2, px, 400);
        tracked(ctx, s, tx, my + px * 0.36, 2, 'left');
        if (live && Math.floor(nowS() * 2.4) % 2 === 0) {
            ctx.fillStyle = ACCENT;
            ctx.fillRect(Math.round(tx + textW(ctx, s, 2) + 4), my - px * 0.62, 2, px * 1.2);
        }
    } else {
        if (live && Math.floor(nowS() * 2.4) % 2 === 0) {
            ctx.fillStyle = ACCENT;
            ctx.fillRect(tx - 1, my - px * 0.62, 2, px * 1.2);
        }
        ctx.fillStyle = FAINT;
        const ph = fitLine(ctx, game, t('SEARCH PLAYERS BY NAME'), tw, 2, px, 400);
        tracked(ctx, ph, tx + (live ? 8 : 0), my + px * 0.36, 2, 'left');
    }
    if (!has) return;

    const xi = ACTS.length;
    const kx = fx + fw - xw / 2;
    ACTS.push({
        key: 'findx',
        fn: () => clearFind(),
        rect: {
            x: fx + fw - xw,
            y: fy,
            w: xw,
            h: fh
        },
        kb
    });
    hitIn(xi, fx + fw - xw, xw);
    const xHot = hoverIdx(game, 'fbtn') === xi;
    const xFocus = S.kb && S.focus === 'findx';
    if (xHot || xFocus) {
        ctx.beginPath();
        ctx.arc(kx, my, fh / 2 - 5, 0, TAU);
        ctx.fillStyle = 'rgba(232,232,240,0.10)';
        ctx.fill();
        if (xFocus) {
            ctx.strokeStyle = `rgba(${ACC},0.7)`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }
    const k = 5;
    ctx.save();
    ctx.strokeStyle = xHot || xFocus ? INK : DIM;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(kx - k, my - k);
    ctx.lineTo(kx + k, my + k);
    ctx.moveTo(kx + k, my - k);
    ctx.lineTo(kx - k, my + k);
    ctx.stroke();
    ctx.restore();
}


function drawLens(ctx, cx, cy, r, ink) {
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx - r * 0.2, cy - r * 0.2, r * 0.72, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.32, cy + r * 0.32);
    ctx.lineTo(cx + r, cy + r);
    ctx.stroke();
    ctx.restore();
}






function partsFit(ctx, game, text, room, px) {
    const s = String(text || '');
    const parts = s.split(' · ');
    ctx.font = font(400, floorPx(game, px, 9));
    for (let n = parts.length; n > 1; n--) {
        const head = parts.slice(0, n).join(' · ');
        if (textW(ctx, head, 1) <= room) return fitLine(ctx, game, head, room, 1, px);
    }
    return fitLine(ctx, game, parts[0], room, 1, px);
}


function wrapLines(ctx, text, max, tr) {
    const out = [];
    let line = '';
    for (const word of String(text).split(' ')) {
        const next = line ? line + ' ' + word : word;
        if (line && textW(ctx, next, tr) > max) {
            out.push(line);
            line = word;
        } else line = next;
        while (textW(ctx, line, tr) > max && glyphs(line).length > 1) {
            const g = glyphs(line);
            let n = g.length - 1;
            while (n > 1 && textW(ctx, g.slice(0, n).join(''), tr) > max) n--;
            out.push(g.slice(0, n).join(''));
            line = g.slice(n).join('');
        }
    }
    if (line) out.push(line);
    return out;
}

function renderSheet(ctx, game) {
    const W = viewW(game),
        H = viewH(game);
    const cmp = uiCompact();
    const sizes = {
        cap: floorPx(game, 13, 10),
        name: floorPx(game, 19, 11),
        line: floorPx(game, 15, 10),
        btnPx: floorPx(game, 14, 10),
        btnH: cmp ? 34 : 36,
        lw: 0,
        grow: 1,
    };

    sizes.btnH = Math.max(sizes.btnH, Math.round(sizes.btnPx * 1.8));



    const grow = Math.max(sizes.name / 19, sizes.line / 15, sizes.btnPx / 14);
    const sw = Math.min(Math.round((cmp ? SHEET_W_C : SHEET_W) * grow), W - 32);
    sizes.lw = sw;
    sizes.grow = grow;
    const A = {
        x: CAP.ax,
        y: CAP.ay,
        w: CAP.aw,
        h: CAP.ah
    };
    const top = A.y + A.h + SHEET_GAP;
    let sx = Math.round(A.x + A.w / 2 - sw / 2);
    sx = Math.max(16, Math.min(W - 16 - sw, sx));
    const rows = buildRows(game);
    const headH = headerH(sizes, cmp);
    const rhs = rows.map((r) => rowH(ctx, r, cmp, sizes));
    let contentH = 8;
    for (const rh of rhs) contentH += rh;
    contentH += 10;
    const maxH = H - top - 24;

    const gs = cmp ? 36 : 40;
    const popH = gearGeo(game, sizes).h;
    const popNeed = headH / 2 + gs / 2 + 12 + popH + 14;
    const fullH = Math.min(maxH, Math.max(headH + contentH, S.gear ? popNeed : 0));
    const k = clamp01(S.k);
    const e = 1 - (1 - k) ** 3;

    const x = A.x + (sx - A.x) * e,
        w = A.w + (sw - A.w) * e;
    const y = A.y + (top - A.y) * e,
        h = A.h + (fullH - A.h) * e;
    S.sheet.x = x;
    S.sheet.y = y;
    S.sheet.w = w;
    S.sheet.h = h;

    ctx.save();

    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 40 * e;
    ctx.shadowOffsetY = 12 * e;
    rrect(ctx, x, y, w, h, Math.max(18, 27 * (1 - e) + 18 * e));
    ctx.fillStyle = SHEET_BG;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = `rgba(${ACC},${0.18 + 0.2 * (1 - e)})`;
    ctx.lineWidth = 1;
    ctx.stroke();
    addHit('fsheet', 0, x, y, w, h);
    if (k < 0.55) {
        ctx.restore();
        return;
    }
    ctx.globalAlpha *= clamp01((k - 0.55) / 0.35);




    const hy = y + headH / 2;
    face(ctx, {
        av: getAvatar(),
        c: getColour()
    }, x + 20 + 17, hy, 17, null);
    const gx = x + w - 14 - gs;
    drawGear(ctx, game, gx, hy - gs / 2, gs);
    let ibx = gx;
    if (partiesOn()) {

        const ibw = Math.max(btnWidth(ctx, t('INVITE A FRIEND'), sizes.btnPx, 120), btnWidth(ctx, '✓ ' + t('LINK COPIED'), sizes.btnPx, 120));
        ibx = gx - 12 - ibw;
        drawBtn(ctx, game, linkBtn(game, 'link', 'sheet'), ibx, hy - sizes.btnH / 2, ibw, sizes.btnH, sizes.btnPx, null);
    }
    const nx = x + 20 + 34 + 12;
    const room = Math.max(60, ibx - 14 - nx);
    ctx.fillStyle = INK;
    const me = fitLine(ctx, game, upper(getName()), room, 3, sizes.name);
    const hp = headerPair(hy, sizes);
    tracked(ctx, me, nx, hp.a, 3, 'left');
    ctx.fillStyle = social.opt.off ? AMBER : 'rgba(200,200,210,0.55)';
    const sub = social.party ? t('IN A PARTY') : social.opt.off ? t('APPEARING OFFLINE') : t('ONLINE');
    tracked(ctx, fitLine(ctx, game, sub, room, 3, sizes.cap), nx, hp.b, 3, 'left');
    ctx.fillStyle = 'rgba(200,200,210,0.16)';
    ctx.fillRect(x + 16, y + headH - 1, w - 32, 1);


    const body = {
        x,
        y: y + headH,
        w,
        h: h - headH - 6
    };
    ctx.save();
    S.viewH = body.h;
    S.contentH = contentH;
    const maxScroll = Math.max(0, contentH - body.h);

    if (S.kb && S.focus) {
        const a = PREV_FOCUS_Y.get(S.focus);
        if (a) {
            if (a.y0 < S.scrollTo) S.scrollTo = a.y0 - 12;
            else if (a.y1 > S.scrollTo + body.h) S.scrollTo = a.y1 - body.h + 12;
        }
    }
    S.scrollTo = Math.max(0, Math.min(maxScroll, S.scrollTo));
    S.scroll += (S.scrollTo - S.scroll) * 0.35;
    if (Math.abs(S.scrollTo - S.scroll) < 0.5) S.scroll = S.scrollTo;
    ctx.beginPath();
    ctx.rect(body.x, body.y, body.w, body.h);
    ctx.clip();
    let ry = body.y + 8 - S.scroll;
    PREV_FOCUS_Y.clear();
    rows.forEach((r, ri) => {
        const rh = rhs[ri];
        const n0 = ACTS.length;


        drawRow(ctx, game, r, x, ry, w, rh, body, sizes);

        const c0 = ry - (body.y + 8 - S.scroll);
        for (let i = n0; i < ACTS.length; i++) PREV_FOCUS_Y.set(ACTS[i].key, {
            y0: c0,
            y1: c0 + rh
        });
        ry += rh;
    });

    if (maxScroll > 0) {
        const th = Math.max(30, body.h * body.h / contentH);
        const ty = body.y + (body.h - th) * (S.scroll / maxScroll);
        rrect(ctx, x + w - 7, ty, 3, th, 1.5);
        ctx.fillStyle = 'rgba(200,200,210,0.28)';
        ctx.fill();
    }
    ctx.restore();
    if (S.gear) renderGearPop(ctx, game, body, {
        x: gx + gs / 2,
        y: hy,
        r: gs / 2
    }, sizes, popH);
    if (S.kb && !ACTS.some((a) => a.key === S.focus && a.fn && a.kb)) {
        const first = ACTS.find((a) => a.fn && a.kb && a.key !== 'gear') || ACTS.find((a) => a.fn && a.kb);
        S.focus = first ? first.key : '';
    }
    ctx.restore();
}
const PREV_FOCUS_Y = new Map();


function drawCog(ctx, cx, cy, r, ink, rot = 0) {
    const teeth = 8,
        step = TAU / (teeth * 2);
    ctx.save();
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
        const a0 = i * step - step / 2 + rot;
        ctx.arc(cx, cy, i % 2 === 0 ? r : r * 0.74, a0, a0 + step);
    }
    ctx.closePath();
    ctx.moveTo(cx + r * 0.34, cy);
    ctx.arc(cx, cy, r * 0.34, 0, TAU, true);
    ctx.fill('evenodd');
    ctx.restore();
}


function drawGear(ctx, game, x, y, s) {
    const idx = ACTS.length;
    const rect = {
        x,
        y,
        w: s,
        h: s
    };
    ACTS.push({
        key: 'gear',
        fn: () => setGear(!S.gear),
        rect,
        kb: true
    });
    addHit('fbtn', idx, x, y, s, s);
    const hot = hoverIdx(game, 'fbtn') === idx;
    const focus = S.kb && S.focus === 'gear';
    const on = S.gear;
    ctx.beginPath();
    ctx.arc(x + s / 2, y + s / 2, s / 2, 0, TAU);
    ctx.fillStyle = on ? `rgba(${ACC},0.22)` : `rgba(232,232,240,${hot ? 0.12 : 0.04})`;
    ctx.fill();
    ctx.strokeStyle = on || focus ? `rgba(${ACC},0.9)` : hot ? 'rgba(232,232,240,0.6)' : RIM;
    ctx.lineWidth = focus ? 2 : 1;
    ctx.stroke();
    if (focus) {
        ctx.beginPath();
        ctx.arc(x + s / 2, y + s / 2, s / 2 + 4, 0, TAU);
        ctx.strokeStyle = `rgba(${ACC},0.55)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }
    drawCog(ctx, x + s / 2, y + s / 2, s * 0.3, on || hot ? ACCENT : 'rgba(220,220,228,0.86)', gearTurn() * Math.PI / 4);
}


const POP_HEAD = 42,
    OPT_ROW_H = 56,
    OPT_RULE = 12;
const noop = () => {};







function gearGeo(game, sizes) {
    const px = sizes.btnPx + 2,
        subPx = Math.max(floorPx(game, 11, 9), sizes.cap - 1);
    const rowH = optRowH(px, subPx, OPT_ROW_H);
    const titleY = Math.max(30, Math.round(16 + 0.74 * sizes.cap));
    const head = Math.max(POP_HEAD, titleY + 12);
    const n = optRows().length;
    return {
        px,
        subPx,
        rowH,
        titleY,
        head,
        h: head + n * rowH + OPT_RULE + 14
    };
}


function popShape(ctx, x, y, w, h, r, tipX) {
    const cx = Math.max(x + r + 2, Math.min(x + w - r - 2, tipX));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(cx - 9, y);
    ctx.lineTo(cx, y - 8);
    ctx.lineTo(cx + 9, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}


function renderGearPop(ctx, game, body, cog, sizes, popH) {
    const cmp = uiCompact();

    ctx.fillStyle = 'rgba(10,10,14,0.55)';
    ctx.fillRect(body.x + 1, body.y, body.w - 2, body.h);
    addHit('fgearbg', 0, body.x, body.y, body.w, body.h);
    const G = gearGeo(game, sizes);

    const pw = Math.min(Math.round((cmp ? 420 : 460) * sizes.grow), body.w - 24);
    const tipX = cog.x,
        tipY = cog.y + cog.r + 4;
    const py = tipY + 8;
    const px = Math.round(Math.max(body.x + 12, Math.min(body.x + body.w - 12 - pw, tipX + 30 - pw)));
    const k = clamp01((nowS() - S.gearAt) / 0.16);
    const sc = 0.94 + 0.06 * (1 - (1 - k) ** 3);
    ctx.save();
    ctx.globalAlpha *= clamp01(k * 1.6);
    ctx.translate(tipX, tipY);
    ctx.scale(sc, sc);
    ctx.translate(-tipX, -tipY);
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    popShape(ctx, px, py, pw, popH, 18, tipX);
    ctx.fillStyle = 'rgba(22,22,30,0.99)';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = `rgba(${ACC},0.45)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    addHit('fgearpop', 0, px, py - 8, pw, popH + 8);
    ctx.fillStyle = 'rgba(200,200,210,0.55)';
    tracked(ctx, fitLine(ctx, game, t('OPTIONS'), pw - 36, 5, sizes.cap), px + 18, py + G.titleY, 5, 'left');
    let ry = py + G.head;
    for (const row of optRows()) {
        if (row.hold) {

            ctx.fillStyle = 'rgba(200,200,210,0.16)';
            ctx.fillRect(px + 16, ry + OPT_RULE / 2, pw - 32, 1);
            ry += OPT_RULE;
        }
        const key = 'g:' + row.key;
        const idx = ACTS.length;
        const rect = {
            x: px + 8,
            y: ry,
            w: pw - 16,
            h: G.rowH
        };
        if (row.hold) {
            ACTS.push({
                key,
                fn: noop,
                hold: true,
                rect,
                kb: true
            });
            addHit('fgearhold', 0, rect.x, rect.y, rect.w, rect.h);
        } else {
            ACTS.push({
                key,
                fn: () => toggleOpt(row.key, 'gear'),
                quiet: true,
                rect,
                kb: true
            });
            addHit('fbtn', idx, rect.x, rect.y, rect.w, rect.h);
        }
        const hot = row.hold ? hoverIdx(game, 'fgearhold') === 0 : hoverIdx(game, 'fbtn') === idx;
        drawOptRow(ctx, game, row, rect.x, rect.y, rect.w, rect.h, {
            focus: S.kb && S.focus === key,
            hot,
            px: G.px,
            subPx: G.subPx,
        });
        ry += G.rowH;
    }
    ctx.restore();
}








function toastAnchor(game) {
    const W = viewW(game);
    const sf = safeOf(game);
    const nr = S.noteRect;
    const under = (y0) => (nr ? Math.max(y0, nr.y + nr.h + 10) : y0);
    if (S.open && CAP.any && S.k > 0.9) return {
        x: S.sheet.x + S.sheet.w / 2,
        y: S.sheet.y + S.sheet.h - 16,
        align: 'center',
        up: true
    };
    if (inMatch(game)) return {
        x: NOTE_X + sf.left,
        y: under(16 + sf.top),
        align: 'left'
    };
    if (S.noteWhere === 'side') return {
        x: 24 + sf.left,
        y: under(16 + sf.top),
        align: 'left'
    };
    if (CAP.on) return {
        x: CAP.x + CAP.w / 2,
        y: under(CAP.y + CAP.h + NOTE_UNDER),
        align: 'center'
    };
    return {
        x: W / 2,
        y: under(18 + sf.top),
        align: 'center'
    };
}

function renderToasts(ctx, game) {
    const tn = nowS();
    const now = Date.now();
    const match = inMatch(game);
    const fight = match && !betweenBattles(game);


    S.toasts = S.toasts.filter((x) => (x.t ? tn - x.t < x.life : now - x.at < 60_000));
    if (!S.toasts.length || fight) return;
    const A = toastAnchor(game);
    const hub = CAP.on && !S.open && !match;
    const px = floorPx(game, 16, 10);
    const maxW = match ? 460 : 640;
    let y = A.y;
    ctx.save();
    S.toasts.forEach((x, i) => {
        if (!x.t) x.t = tn;
        const age = tn - x.t;
        const a = Math.min(1, age / 0.2, (x.life - age) / 0.35);
        ctx.font = font(400, px);
        const R = x.p ? 13 : 0;
        const tw = Math.min(maxW - 40 - (R ? 2 * R + 10 : 0), textW(ctx, x.text, 1.5));
        const w = 32 + (R ? 2 * R + 10 : 0) + tw,
            h = 40;
        const tx = Math.round(A.align === 'left' ? A.x : A.x - w / 2);
        const ty = A.up ? y - h : y;

        const dy = (1 - Math.min(1, age / 0.2)) * (A.up ? 8 : -8);
        ctx.globalAlpha = Math.max(0, a);
        rrect(ctx, tx, ty + dy, w, h, h / 2);
        ctx.fillStyle = 'rgba(14,14,20,0.92)';
        ctx.fill();
        ctx.strokeStyle = RIM;
        ctx.stroke();
        let cx = tx + 16;
        if (R) {
            face(ctx, x.p, cx + R, ty + dy + h / 2, R, null);
            cx += 2 * R + 10;
        }
        ctx.fillStyle = INK;
        const msg = fitLine(ctx, game, x.text, tw, 1.5, px);
        tracked(ctx, msg, cx, ty + dy + h / 2 + px * 0.36, 1.5, 'left');
        if (hub) addHit('ftoast', i, tx, ty, w, h);
        y += A.up ? -(h + 8) : h + 8;
    });
    ctx.restore();
}






export function renderSocial(game, ctx) {
    ACTS = [];
    if (!game || !ctx) return;
    const dt = Math.min(0.1, Math.max(0, (game.time && game.time.realDt) || 1 / 60));

    const target = S.open ? 1 : 0;
    S.k += (target - S.k) * Math.min(1, dt * (S.open ? 14 : 20));
    if (!S.open && S.k < 0.02) S.k = 0;
    const up = social.state === 'on' || social.state === 'taken';
    S.noteRect = null;
    if (!up && !profileOpen() && !watchOpen() && !S.toasts.length && !inviteTipShown()) return;
    const W = viewW(game);

    const over = game.res && game.res.uiOverlay ? game.res.uiOverlay() : null;
    if (over) ctx = over;
    const pk = over ? over.canvas.width / W : (game.pixelScale || 1);
    ctx.save();
    ctx.setTransform(pk, 0, 0, pk, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    try {
        if (up) {
            if (CAP.any && (S.open || S.k > 0)) renderSheet(ctx, game);
            else if (!CAP.any && S.open) S.open = false;
            if (S.noteWhere === 'fight') {

                const sf = safeOf(game);
                renderNoticeDot(ctx, game, {
                    x: NOTE_X + sf.left,
                    y: 26 + sf.top
                });
            } else if (noticeDrawing()) S.noteRect = renderNotices(ctx, game, S.noteWhere ? noticeBox(game, ctx) : null);
        }
        renderToasts(ctx, game);
        if (profileOpen()) renderProfile(game, ctx);
        if (watchOpen()) renderWatch(game, ctx);
        renderInviteTip(ctx, game);

        if (up) renderPartyAdHold(ctx, game, W, viewH(game));
    } catch (e) {}
    ctx.restore();
}














function noticeBox(game, ctx = null) {
    const W = viewW(game);
    const sf = safeOf(game);
    const where = S.noteWhere;
    const small = frameOf(game).w <= 1280;
    if (where === 'pick' || where === 'end' || where === 'side') {
        return {
            x: (where === 'side' ? 24 : NOTE_X) + sf.left,
            y: 16 + sf.top,
            form: small && where !== 'end' ? 'pill' : 'card',
            from: 'left',
        };
    }

    const {
        w
    } = noticeSize(game, 'card', ctx);
    if (where === 'hub' && CAP.on) {
        const cx = CAP.x + CAP.w / 2;
        return {
            x: Math.round(Math.max(16, Math.min(W - 16 - w, cx - w / 2))),
            y: Math.round(CAP.y + CAP.h + NOTE_UNDER),
            form: 'card',
            from: 'top',
            caretX: cx,
            flyTo: {
                x: CAP.fx,
                y: CAP.fy
            },
        };
    }
    return {
        x: Math.round(Math.max(16, W / 2 - w / 2)),
        y: Math.round(18 + sf.top),
        form: 'card',
        from: 'top'
    };
}


export function forgetCapsule() {
    CAP.on = false;
    CAP.any = false;
}


export function _resetFriendsUi() {
    S.open = false;
    S.pinned = false;
    S.k = 0;
    S.hoverT = 0;
    S.awayT = 0;
    S.hoverBlock = false;
    S.scroll = S.scrollTo = 0;
    S.focus = '';
    S.kb = false;
    S.bloom = null;
    S.glowAt = -10;
    S.toasts.length = 0;
    S.invited.clear();
    S.linkAt.clear();
    S.goWant = null;
    S.goSentFor = '';
    S.gear = false;
    S.gearAt = -10;
    S.noteWhere = '';
    S.noteRect = null;
    S.ptr.x = 0;
    S.ptr.y = 0;
    S.ptr.v = 0;
    S.ptr.seen = false;
    CAP.on = false;
    CAP.any = false;
    ACTS = [];
    _resetFind();
    S.fs = freshFind();
    try {
        closeProfile();
        closeWatch();
        _resetNotices();
        _resetFx();
        _resetOpts();
        _resetInviteTip();
    } catch (e) {}
}


export function _setGear(on) {
    setGear(on);
}


export function _sheet() {
    return {
        open: S.open,
        pinned: S.pinned,
        k: S.k,
        gear: S.gear,
        focus: S.focus,
        kb: S.kb,
        rect: { ...S.sheet
        },
        acts: ACTS.map((a) => a.key),
        btns: ACTS.filter((a) => !String(a.key).startsWith('row:')).map((a) => ({
            key: a.key,
            ...a.rect
        })),
    };
}


export function _find() {
    const F = S.fs;
    return {
        q: FIND.q,
        editing: FIND.editing,
        want: F.want,
        shown: F.shown,
        n: F.res ? F.res.length : -1,
        more: F.more,
        err: F.err,
        busy: F.busy
    };
}


export function _findNote(game) {
    const rows = [];
    findRows(game, rows);
    const n = rows.find((r) => r.k === 'note');
    return n ? n.text : '';
}


export function _setFind(q, res = null, more = false) {
    FIND.q = String(q || '');
    const F = S.fs,
        k = findKey(FIND.q);
    F.at = 0;
    if (res) {
        F.want = F.shown = k;
        F.res = res;
        F.more = !!more;
        F.err = '';
        F.busy = false;
        F.seq++;
        F.cache.set(k, {
            res,
            more: !!more,
            at: Date.now()
        });
    }
}


export function _noticeAt(game) {
    return {
        where: S.noteWhere,
        box: S.noteWhere ? noticeBox(game) : null
    };
}


export function _toasts() {
    return S.toasts.map((x) => ({
        text: x.text,
        shown: !!x.t
    }));
}


export function _bloom() {
    const b = S.bloom;
    return b ? {
        pid: b.p && b.p.pid,
        text: b.text,
        in: b.t - nowS()
    } : null;
}
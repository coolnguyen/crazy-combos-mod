/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





import {
    renderPick,
    tracked
} from './cardpick.js';
import {
    renderPickScreen
} from './pickrail.js';
import {
    initWasted,
    renderWasted
} from './wasted.js';
import {
    browseScreen,
    createScreen,
    browseEditing
} from './browse.js';
import {
    regionScreen
} from './regions.js';
import {
    liveRegions
} from '../netconfig.js';
import {
    lobbyScreen
} from './lobby.js';
import {
    getName,
    getAvatar,
    getColour,
    colourCss,
    canLogIn
} from './identity.js';
import {
    drawUserPic
} from '../render/userpic.js';
import {
    settingsScreen
} from './settings.js';
import {
    drawLangButton
} from '../render/flags.js';
import {
    clamp
} from '../shared.js';
import {
    trackStats,
    loadStats,
    winRate,
    kdRatio,
    favouriteCard
} from './stats.js';
import {
    pollLeaderboard,
    leaderboard,
    leaderboardDown
} from './leaderboard.js';
import {
    drawMenuBackdrop
} from '../render/adbackdrop.js';
import {
    beginHits,
    addHit,
    overAnyHit,
    hoverIdx,
    shiftHits
} from './pointer.js';
import {
    clearAdTop,
    adTopUnder
} from './adtop.js';
import {
    dailyToasts
} from './dailies.js';
import {
    queueAdsShown,
    drawQueueAds
} from './adqueue.js';
import {
    drawHubTiles,
    hubBusy
} from './later.js';
import {
    unreadCount
} from './newsweb.js';
import {
    drawItems,
    hint,
    fitFont,
    fitTrack,
    floorPx,
    cssScale,
    pxOf,
    splitName,
    controlsBox,
    frameOf,
    phoneFloor,
    fitLine
} from './uitheme.js';
import {
    RCHIP_X,
    RCHIP_Y,
    RCHIP_PAD,
    chipW,
    chipRight,
    chipMsPx,
    chipName
} from './regionchip.js';
import {
    renderTutorialUI
} from './tutorial.js';
import {
    renderFirstTip
} from './firsttips.js';
import {
    drawRewards,
    drawDailies,
    drawProfileDock,
    resetDock,
    dockTop,
    coinIcon,
    coinPill,
    coinPillBox,
    rrect
} from './rewards.js';
import {
    payout,
    renderPayout,
    payoutCornerBottom
} from './payout.js';
import {
    renderVersus
} from './versus.js';
import {
    renderEmotes
} from './emoteplay.js';
import {
    renderChat
} from './chat/chatdraw.js';
import {
    shopScreen
} from './shop.js';
import {
    drawPack,
    drawPackArt,
    PACK_W,
    PACK_H,
    packBusy
} from './cardpack.js';
import {
    endShopOn,
    endRoomOn,
    endPartyOn,
    firstMatchEnd,
    BATTLE_OVERTIME,
    BATTLE_LIMIT
} from './match.js';
import {
    drawFirstSummary
} from './firstend.js';
import {
    endGuide,
    packNote,
    litAction
} from './shopguide.js';
import {
    adDoubleOn,
    adDoubleState
} from './addouble.js';
import {
    cardShopOn,
    totalPacks,
    giftUnseen
} from './unlocks.js';
import {
    drawAvatar
} from '../render/avatar.js';
import {
    getEmote,
    equipped,
    loadoutFor,
    takeRetiredRefunds,
    takeWardrobeNews
} from './cosmetics.js';
import {
    menuLevel
} from './update.js';
import {
    renderSpin,
    drawModChips
} from './spin.js';
import {
    renderReady
} from './readyup.js';
import {
    renderCardTray
} from './cardtray.js';
import {
    uiCompact,
    isTouch
} from './device.js';
import {
    hintFor
} from './hints.js';
import {
    allDefault
} from '../core/bindings.js';
import {
    t,
    N_,
    upper,
    langName
} from '../i18n.js';
import {
    getSouls,
    getProgress
} from './progression.js';
import {
    nextGun
} from './armory.js';
import {
    ltmLocked,
    ltmFresh
} from './ltmmenu.js';
import {
    drawLtmCard,
    LTM_CARD_H,
    ltmCardHalf,
    ltmSearchLine,
    ltmSearchColour,
    drawGunGameHud,
    drawGunGameBanner,
    drawGunGameWin,
    drawPickEnemyNotes,
    drawLtmTag
} from './ltmhud.js';
import {
    SOUL
} from '../render/soul.js';
import {
    renderAfk
} from './afk.js';
import {
    adBusy
} from '../ads/ads.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    drawCapsule,
    capsuleReserve,
    forgetCapsule,
    playGlow,
    drawEndParty,
    popupUp,
    socialOverlayOpen
} from './later.js';
import {
    tabWallOpen
} from './tabwall.js';
import {
    starterBusy
} from './starterpacks.js';
import {
    findEditing
} from './friendfind.js';
import {
    beginChips,
    drawMatchBox
} from './friendchip.js';
import {
    partyPlay
} from '../social.js';

const TEAM = ['#ff5a36', '#3aa0ff'];
const INK = '#c8c8cd';
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const font = (weight, size) => `${weight} ${size}px ${FONT}`;



const PARTY_INK = 'rgba(255,209,102,0.88)';


function partyWhy(net, kind) {
    try {
        return net && typeof net.partyLock === 'function' ? net.partyLock(kind) : '';
    } catch (e) {
        return '';
    }
}


function drawPartyLine(ctx, W, y, text, net) {
    const since = net && net.partyNudgeAt ? (performance.now() - net.partyNudgeAt) / 1000 : 9;
    const dx = since < 0.4 ? Math.sin(since * 60) * 7 * (1 - since / 0.4) : 0;
    ctx.fillStyle = PARTY_INK;
    ctx.font = font(400, 19);
    fitFont(ctx, text, W - 80, 5);
    tracked(ctx, text, W / 2 + dx, y, 5);
}

const PIP_R = 8;
const PIP_STEP = 32;
const PIP_INSET = 30;
const PIP_Y = 56;
const CHIP_Y = 98;


export function renderUI(game, ctx) {
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const m = game.match;
    const state = game.state || (m && m.state) || 'menu';


    const ui = game.hud || (game.hud = {
        t: 0
    });
    ui.t += (game.time && game.time.realDt) || 0;
    if (state !== 'menu') resetDock();
    if (state !== 'matchEnd') {
        game._endT = 0;
        endFootY = 0;
    }






    try {
        game.textEntry = browseEditing() || findEditing();
    } catch (e) {
        game.textEntry = false;
    }


    beginHits(game);
    beginChips();


    PLAYER_PILL.on = false;
    SIDE_PANELS.head = 0;
    forgetCapsule();



    initWasted(game);


    try {
        trackStats(game);
    } catch (e) {}

    ctx.save();
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    if (state !== 'menu' && state !== 'tutorial' && state !== 'ready' && m) {


        if (m.ltm === 'gungame') {

            if (state !== 'matchEnd') {
                try {
                    drawGunGameHud(ctx, W, game, m, ui.t);
                } catch (e) {}
            }
        } else if (m.meta && Array.isArray(m.points) && m.points.length) drawRoomScores(ctx, W, game, m);
        else drawPips(ctx, W, m);


        if (m.ltm === 'pickenemy' &&
            (state === 'fighting' || state === 'spawning' || state === 'roundEnd' || state === 'paused')) {
            try {
                drawLtmTag(ctx, W, CHIP_Y + 4, m);
            } catch (e) {}
        }

        if (state === 'fighting' || state === 'spawning' || state === 'roundEnd' || state === 'paused') {
            try {
                drawModChips(ctx, W, CHIP_Y, game);
            } catch (e) {}
        }
    }

    switch (state) {
        case 'menu':
            drawMenu(ctx, W, H, ui.t, game);
            break;
        case 'ready':
            renderReady(game, ctx, m && m.ready);
            break;
        case 'cardPick':
            renderPickScreen(game, ctx);
            break;
        case 'spawning':
            drawMapName(ctx, W, game, m);
            break;

        case 'roundEnd':
            if (m && m.ltm === 'gungame') drawGunGameWin(ctx, W, H, game, m);
            else if (!(game.wasted && game.wasted.active)) drawRoundBeat(ctx, W, H, m);
            break;
        case 'paused':
            drawPaused(ctx, W, H, ui.t);
            break;
        case 'matchEnd':
            drawMatchEnd(ctx, W, H, m, ui.t, game);
            break;
        case 'tutorial':
            renderTutorialUI(game, ctx);
            break;
    }



    if (m && m.ltm && state !== 'menu') {
        try {
            if (m.ltm === 'gungame' && (state === 'fighting' || state === 'spawning')) drawGunGameBanner(ctx, W, H, game, m, ui.t);
            else if (m.ltm === 'pickenemy') drawPickEnemyNotes(ctx, W, H, game, m, ui.t);
        } catch (e) {}
    }


    try {
        renderCardTray(game, ctx, W, H);
    } catch (e) {}


    if (state === 'fighting' && m) {
        try {
            drawBattleClock(ctx, W, game, m, safeOf(game).top + CHIP_Y + 72);
        } catch (e) {}
    }


    if (state === 'fighting') {
        try {
            renderFirstTip(game, ctx, W, safeOf(game).top + CHIP_Y + 34);
        } catch (e) {}
    }




    if ((state === 'fighting' || state === 'spawning' || state === 'roundEnd') &&
        !(game.pauseMenu && game.pauseMenu.active)) {
        drawPauseButton(ctx, ui.t, safeOf(game));
    }


    try {
        renderEmotes(game, ctx);
    } catch (e) {}

    try {
        renderChat(game, ctx, ui.t);
    } catch (e) {}

    try {
        renderAfk(game, ctx, W, H, ui.t);
    } catch (e) {}


    updateCrosshair(game, ctx, ui, state, W, H);



    renderWasted(game, ctx);


    try {
        renderVersus(game, ctx);
    } catch (e) {}

    try {
        renderSpin(game, ctx);
    } catch (e) {}


    drawDailyToasts(ctx, W, game);


    try {
        renderPayout(game, ctx, state);
    } catch (e) {}



    if (game.touch) {
        try {
            game.touch.draw(ctx);
        } catch (e) {}
    }

    ctx.restore();
}









const HUB_ROOM = {
    w: 0,
    h: 0,
    side: null,
    top: 0,
    bottom: 0,
    safe: null
};
const HUB_SIDE = {
    w: 0,
    y0: null,
    y1: null
};
const HUB_SIDE0 = {
    w: 0,
    y0: null,
    y1: null
};






const HUB_SPAN = {
    x0: 0,
    x1: 0
};
const HUB_CORNER = {
    scr: '',
    R: 0
};
const SPAN_GAP = 16;
const HUB_HALF = {
    play: 0,
    online: 0
};



const PLAY_BOXES = {
    row: 0,
    caps: [],
    panel: null,
    status: 0
};
export function playBoxes() {
    return PLAY_BOXES;
}



const OB = {
    key: '',
    s: ''
};

function onlineBlurb(net) {
    const items = (net && net.onlineItems) || [];
    const key = t('BACK') + items.length + (items[0] ? items[0].action : '');
    if (key === OB.key) return OB.s;
    OB.key = key;
    OB.s = items.filter((it) => it.action !== 'region' && it.action !== 'back').map((it) => t(it.label)).join('  ·  ');
    return OB.s;
}
const CHIP_DROP = 78;


export function hubRoom(game) {
    const W = (game && game.view && game.view.w) || 1920;
    const H = (game && game.view && game.view.h) || 1080;
    const sf = safeOf(game);
    const menu = game && game.net && game.net.menu;
    const scr = menu ? menu.screen : 'main';
    const r = HUB_ROOM;
    r.w = W;
    r.h = H;
    r.safe = sf;
    r.bottom = 0;

    const titleTop = hubTop(H) - (uiCompact() ? 74 : 86) - 14;
    const chip = scr === 'main' || scr === 'online';
    let top = chip ? titleTop - CHIP_DROP : titleTop;
    if (scr === 'main') top = Math.min(top, H * PANEL_TOP - CHIP_DROP - 12);
    r.top = Math.max(0, top);


    if (chip) {
        const c = HUB_CORNER.scr === scr ? HUB_CORNER : null;
        HUB_SPAN.x1 = c ? c.R - SPAN_GAP : W / 2;
        HUB_SPAN.x0 = W - HUB_SPAN.x1;
        r.topSpan = HUB_SPAN;
    } else {
        r.topSpan = null;
    }
    if (scr === 'play' || scr === 'online') {


        const half = Math.max(uiCompact() ? 440 : 520, scr === 'online' ? ltmCardHalf() : 0, HUB_HALF[scr] || W / 2);
        HUB_SIDE.w = Math.max(0, W / 2 - half - 40 - Math.max(sf.left, sf.right));
        HUB_SIDE.y0 = chip ? RCHIP_Y + sf.top + 34 + 16 : null;
        HUB_SIDE.y1 = scr === 'online' ? dockTop(H, sf) - 16 : null;
        r.side = HUB_SIDE;
    } else {
        r.side = HUB_SIDE0;
    }
    return r;
}







export function hubRoomReady(game) {
    const menu = game && game.net && game.net.menu;
    const scr = menu ? menu.screen : 'main';
    return !(scr === 'main' || scr === 'online') || HUB_CORNER.scr === scr;
}


function noteHubCorners(W) {
    const cp = coinPillBox();
    HUB_CORNER.R = cp && cp.w > 0 ? Math.min(W, cp.x) : W;
    HUB_CORNER.scr = scrOf;
}
let scrOf = '';




function rowInset(game) {
    const sf = (game && game.safe) || {};
    return Math.max(sf.left || 0, sf.right || 0);
}

function hubLift(game) {
    const b = game && game.adBand;
    return b && b.id === 'hub' && b.top > 0 ? b.top : 0;
}


let endFootY = 0;

const END_ROOM = {
    w: 0,
    h: 0,
    side: {
        w: 0,
        y0: null,
        y1: null
    },
    top: 0,
    bottom: 0,
    safe: null
};


export function endRoom(game) {
    const W = (game && game.view && game.view.w) || 1920;
    const H = (game && game.view && game.view.h) || 1080;
    const r = END_ROOM;
    r.w = W;
    r.h = H;
    r.safe = safeOf(game);
    r.bottom = endFootY > 0 ? Math.max(0, H - endFootY - 12) : 0;
    return r;
}















const XH_POP = 0.17;



const XH = {
    gap: 7,
    tick: 13,
    line: 3,
    back: 6.5,
    dot: 2.4,
    arc: 24,
    kick: 8,
};


export function crosshairMetrics(game) {
    const k = 1 / cssScale(game);
    const out = {};
    for (const key of Object.keys(XH)) out[key] = XH[key] * k;
    return out;
}

function canvasOf(game) {
    return game.canvas || (game.camera && game.camera.canvas) || null;
}


function ensureCrosshair(game, ui, W, H) {
    if (ui.xhair) return ui.xhair;
    const x = {
        mx: W / 2,
        my: H / 2,
        pop: 0,
        cursor: null,
        seen: false,
        still: 0
    };
    ui.xhair = x;

    if (typeof window !== 'undefined' && window.addEventListener) {
        window.addEventListener('mousemove', (e) => {
            const el = canvasOf(game);
            if (!el || typeof el.getBoundingClientRect !== 'function') return;
            const r = el.getBoundingClientRect();
            if (!(r.width > 0) || !(r.height > 0)) return;
            const vw = (game.view && game.view.w) || 1920;
            const vh = (game.view && game.view.h) || 1080;
            x.mx = (e.clientX - r.left) * (vw / r.width);
            x.my = (e.clientY - r.top) * (vh / r.height);
            x.seen = true;
            x.still = 0;
        });
    }


    if (game.events && game.events.on) {
        game.events.on('shoot', (e) => {
            const net = game.net;
            if (!e || !e.player) return;
            const mine = game.state === 'tutorial' ? 0 : (net ? net.slot : -1);
            if (e.player.index !== mine) return;
            x.pop = XH_POP;
        });
    }
    return x;
}










export function sightOf(game, state) {
    const net = game.net;



    const tco = game.tutorial;
    const tutorial = state === 'tutorial' && game.autoAim === false &&
        !game.pick && !game.uiModal && !(tco && (tco.modal || tco.beat === 'Q'));
    const live = tutorial || !!(game.online && net && net.playing && net.slot >= 0 &&
        game.autoAim === false && state === 'fighting');
    if (!live) return '';

    if (game.pauseMenu && game.pauseMenu.active) return '';
    const me = (game.players || [])[tutorial ? 0 : net.slot];
    return me && me.dead ? 'out' : 'sight';
}
const CURSOR_REST = 1.5;

function updateCrosshair(game, ctx, ui, state, W, H) {
    const net = game.net;
    const sight = sightOf(game, state);
    const live = sight === 'sight';
    const meIdx = state === 'tutorial' ? 0 : (net ? net.slot : 0);

    const x = ensureCrosshair(game, ui, W, H);
    const rdt = (game.time && game.time.realDt) || 0;
    if (x.pop > 0) x.pop = Math.max(0, x.pop - rdt);
    x.still += rdt;




    const el = canvasOf(game);
    if (el && el.style) {



        const faceOff = !!(game.versus && game.versus.active);
        const want = overAnyHit() && !faceOff ? 'pointer' :
            (live || (sight === 'out' && x.still > CURSOR_REST) ? 'none' : 'default');
        if (x.cursor !== want) {
            el.style.cursor = want;
            x.cursor = want;
        }
    }
    if (!live || !x.seen) return;

    const p = (game.players || [])[meIdx];
    const gun = (p && p.gun) || null;
    const colour = (p && p.colour) || TEAM[meIdx] || INK;
    drawCrosshair(ctx, x, colour, gun, crosshairMetrics(game));
}

function drawCrosshair(ctx, x, colour, gun, M) {
    const cx = x.mx,
        cy = x.my;
    const pop = x.pop > 0 ? x.pop / XH_POP : 0;
    const kick = pop * pop * M.kick;
    const gap = M.gap + kick;
    const reloading = !!(gun && gun.reloading);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';


    if (reloading) {
        const t = clamp(typeof gun.reloadP === 'number' ? gun.reloadP : 0, 0, 1);
        ctx.strokeStyle = 'rgba(8,8,12,0.75)';
        ctx.lineWidth = M.back;
        ctx.beginPath();
        ctx.arc(cx, cy, M.arc, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * t);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(200,200,210,0.22)';
        ctx.lineWidth = M.line * 0.8;
        ctx.beginPath();
        ctx.arc(cx, cy, M.arc, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = colour;
        ctx.lineWidth = M.line;
        ctx.beginPath();
        ctx.arc(cx, cy, M.arc, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * t);
        ctx.stroke();
    }


    const len = reloading ? M.tick * 0.6 : M.tick;
    for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass === 0 ? 'rgba(8,8,12,0.85)' : colour;
        ctx.lineWidth = pass === 0 ? M.back : M.line;
        ctx.globalAlpha = pass === 0 ? 1 : (reloading ? 0.55 : 1);
        ctx.beginPath();
        ctx.moveTo(cx - gap, cy);
        ctx.lineTo(cx - gap - len, cy);
        ctx.moveTo(cx + gap, cy);
        ctx.lineTo(cx + gap + len, cy);
        ctx.moveTo(cx, cy - gap);
        ctx.lineTo(cx, cy - gap - len);
        ctx.moveTo(cx, cy + gap);
        ctx.lineTo(cx, cy + gap + len);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;


    const k = M.dot / XH.dot;
    ctx.fillStyle = 'rgba(8,8,12,0.85)';
    ctx.beginPath();
    ctx.arc(cx, cy, M.dot + 2 * k, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(cx, cy, M.dot, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}







function drawPips(ctx, W, m) {
    const cx = W / 2;
    for (let side = 0; side < 2; side++) {
        const colour = TEAM[side];
        const pts = (m.points && m.points[side]) || 0;
        const half = (m.half && m.half[side]) || 0;

        const toWin = (m.pointsToWin | 0) || 4;
        for (let i = 0; i < toWin; i++) {
            const dir = side === 0 ? -1 : 1;
            const x = cx + dir * (PIP_INSET + i * PIP_STEP);

            if (i < pts) {

                ctx.fillStyle = colour;
                ctx.beginPath();
                ctx.arc(x, PIP_Y, PIP_R, 0, Math.PI * 2);
                ctx.fill();
            } else {

                ctx.strokeStyle = 'rgba(200,200,210,0.20)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(x, PIP_Y, PIP_R, 0, Math.PI * 2);
                ctx.stroke();


                if (i === pts && half > 0) {
                    ctx.fillStyle = colour;
                    ctx.beginPath();
                    ctx.moveTo(x - PIP_R, PIP_Y);
                    ctx.arc(x, PIP_Y, PIP_R, 0, Math.PI);
                    ctx.closePath();
                    ctx.fill();
                }
            }
        }
    }
}






function drawRoomScores(ctx, W, game, m) {
    const players = game.players || [];
    const n = m.points.length;
    const numbers = (m.roundsTotal | 0) > 10;
    const total = Math.max(1, m.roundsTotal | 0);


    const ppr = Math.max(1, m.ppr | 0);
    const bars = ppr > 1 ? ppr : 0;


    const groups = [];
    for (let s = 0; s < n; s++) {
        const p = players[s];
        if (p && p.vacant) continue;
        const colour = (p && p.colour) || TEAM[s] || INK;
        const wins = m.points[s] | 0;
        const benched = m.activeSlots && m.activeSlots.indexOf(s) < 0;
        let w;
        if (numbers) {
            ctx.font = font(400, 26);
            w = 20 + 10 + ctx.measureText(String(wins)).width;
        } else {
            w = 20 + 8 + total * 13 - 5;
        }
        groups.push({
            colour,
            wins,
            w,
            benched,
            battles: ((m.half && m.half[s]) | 0),
            av: (p && p.av) || ''
        });
    }
    const gap = 42;
    const rowW = groups.reduce((a, g) => a + g.w, 0) + gap * Math.max(0, groups.length - 1);
    let x = W / 2 - rowW / 2;

    for (const g of groups) {
        ctx.globalAlpha = g.benched ? 0.35 : 1;

        if (g.av) drawUserPic(ctx, g.av, x + 9, PIP_Y, 9, g.colour);
        else {
            ctx.fillStyle = g.colour;
            ctx.beginPath();
            ctx.arc(x + 9, PIP_Y, 9, 0, Math.PI * 2);
            ctx.fill();
        }

        for (let i = 0; i < bars; i++) {
            const bw = 14 / bars;
            const bx = x + 2 + i * (bw + 2);
            ctx.fillStyle = i < g.battles ? g.colour : 'rgba(200,200,210,0.22)';
            ctx.fillRect(bx, PIP_Y + 13, bw, 3);
        }
        if (numbers) {
            ctx.font = font(400, 26);
            ctx.fillStyle = INK;
            ctx.fillText(String(g.wins), x + 30, PIP_Y + 9);
        } else {
            for (let i = 0; i < total; i++) {
                const px = x + 28 + i * 13;
                if (i < g.wins) {
                    ctx.fillStyle = g.colour;
                    ctx.beginPath();
                    ctx.arc(px, PIP_Y, 4.5, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.strokeStyle = 'rgba(200,200,210,0.20)';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.arc(px, PIP_Y, 4.5, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
        }
        ctx.globalAlpha = 1;
        x += g.w + gap;
    }
}





function drawMenu(ctx, W, H, tm, game) {
    const net = game && game.net;

    hubAdFoot = adTopUnder(game, W / 2 - 600, W / 2 + 600);
    TITLE_DRAWN_FADE = 1;
    onlineFloor = 0;
    footSlots = null;
    MSG_RECT.on = false;
    RCHIP_B.y = 0;



    if (net && net.menu && net.menu.screen === 'shop' && shopScreen.keepsUnder(net.game, ctx)) {
        drawNetMenu(ctx, W, H, tm, net);
        return;
    }




    drawMenuBackdrop(game, ctx, W, H, tm, !!(net && net.menu && net.menu.screen === 'searching'));
    HUB_CORNER.scr = '';


    if (net && net.menu && net.menu.screen === 'main' && hubBusy()) return;



    ctx.globalAlpha = 1 - TOAST_TITLE;
    TITLE_DRAWN_FADE = TOAST_TITLE;
    ctx.fillStyle = '#e8e8f0';
    const titleY = hubTop(H);
    ctx.font = font(200, uiCompact() ? 92 : 108);
    tracked(ctx, 'CRAZY COMBOS', W / 2, titleY, 22, 'center',
        (i) => ({
            dy: Math.sin(tm * 1.5 + i * 0.55) * 3.5
        }));


    const ruleW = 360 + Math.sin(tm * 0.9) * 14;
    ctx.strokeStyle = 'rgba(200,200,210,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W / 2 - ruleW / 2, titleY + 44);
    ctx.lineTo(W / 2 + ruleW / 2, titleY + 44);
    ctx.stroke();
    ctx.globalAlpha = 1;


    const scr0 = net && net.menu ? net.menu.screen : 'main';
    const docked = scr0 === 'main' || scr0 === 'online';
    scrOf = scr0;
    if (docked) drawProfileDock(ctx, W, H, tm, safeOf(game), game);


    drawRegionChip(ctx, W, H, tm, game);

    drawPlayerChip(ctx, W, tm, game);

    try {
        drawCapsule(ctx, W, tm, game, PLAYER_PILL);
    } catch (e) {}
    if (docked) noteHubCorners(W);

    if (net && net.menu) {
        drawNetMenu(ctx, W, H, tm, net);
    } else {
        drawLocalMenuBody(ctx, W, H, tm);
    }





    if ((!net || !net.menu || net.menu.screen === 'main') && !isTouch()) {


        const half = net && net.menu ? Math.max(560, (net.menu._rowHalf || 0) + 30) : 680;
        drawSidePanels(ctx, W, H, tm, game, half);
    }


    const scr = net && net.menu && net.menu.screen;
    if (scr === 'browse' || scr === 'create' || scr === 'shop' || scr === 'region' ||
        scr === 'settings' || scr === 'lobby') return;

    if (scr === 'main') return;
    if (footSlots && footSlots.rule == null) return;
    ctx.fillStyle = 'rgba(200,200,210,0.49)';
    ctx.font = font(300, Math.max(17, phoneFloor(8.5)));
    const rule = t('TWO KILLS MAKE A POINT  ·  THE LOSER DRAWS  ·  FIRST TO FOUR');
    fitFont(ctx, rule, W - 80, 4);
    tracked(ctx, rule, W / 2, footSlots ? footSlots.rule : footOf(H, docked, safeOf(game)) - footDY().rule, 4);
}


function footOf(H, docked, safe) {
    return docked ? dockTop(H, safe) + 12 : H - ((safe && safe.bottom) || 0);
}




const FOOT_D = {
    msg: 152,
    status: 118,
    rule: 76
};
const FOOT_C = {
    msg: 100,
    status: 68,
    rule: 36
};

function footDY() {
    return uiCompact() ? FOOT_C : FOOT_D;
}










const MSG_BOX = new Set(['main', 'play', 'online', 'join', 'joining', 'creating', 'waiting', 'botmatch']);
const MSG_INK = 'rgba(226,86,74,0.92)';
const MSG_RECT = {
    on: false,
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    px: 0,
    rows: 0
};

export function msgBoxRect() {
    return MSG_RECT;
}

function drawMsgBox(ctx, W, H, net) {
    const game = net.game;
    const sf = safeOf(game);
    const px = floorPx(game, 24, 13);
    const TR = 4;
    const maxW = Math.min(W - 160, 1400);
    ctx.save();
    ctx.font = font(500, px);


    const msg = upper(t(String(net.message)));
    let rows = [msg];
    if (trackW(ctx, msg, TR) * 0.8 > maxW) rows = splitName(ctx, msg, 0) || rows;
    let w = Math.max(...rows.map((r) => trackW(ctx, r, TR)));
    let size = px;
    if (w > maxW) {
        size = Math.max(Math.floor(px * 0.45), Math.floor(((px * maxW) / w) * 10) / 10);
        ctx.font = font(500, size);
        w = Math.max(...rows.map((r) => trackW(ctx, r, TR)));
    }
    const lh = Math.round(size * 1.3);
    const padX = Math.round(size * 1.1),
        padY = Math.round(size * 0.55);
    const bw = Math.round(Math.min(W - 32, w + padX * 2)),
        bh = Math.round(rows.length * lh + padY * 2);


    const P = PLAYER_PILL;
    const lift = hubLift(game);
    const topMin = Math.max(16 + sf.top, lift ? lift + 14 : 0, P.on ? P.y + P.h + 12 : 0, RCHIP_B.y ? RCHIP_B.y + 12 : 0,
        clearAdTop(game, 0, W / 2 - bw / 2, W / 2 + bw / 2, 14));
    const titleTop = hubTop(H) - (uiCompact() ? 74 : 86);
    const y = Math.round(Math.max(topMin, titleTop - 14 - bh));
    const x = Math.round(W / 2 - bw / 2);
    rrect(ctx, x, y, bw, bh, Math.min(14, bh / 2));
    ctx.fillStyle = 'rgba(30,12,14,0.9)';
    ctx.fill();
    ctx.strokeStyle = MSG_INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffd7d2';
    rows.forEach((r, i) => tracked(ctx, r, W / 2, y + padY + i * lh + lh / 2 + size * 0.36, TR));
    ctx.restore();
    Object.assign(MSG_RECT, {
        on: true,
        x,
        y,
        w: bw,
        h: bh,
        px: size,
        rows: rows.length
    });
}








let onlineFloor = 0;
let footSlots = null;
const SLOT_PITCH = 32;

function packFoot(hasMsg, dockY) {
    const want = hasMsg ? ['msg', 'status', 'rule'] : ['status', 'rule'];
    const ys = [];
    for (let y = dockY - 24; y - 10 >= onlineFloor && ys.length < want.length; y -= SLOT_PITCH) ys.unshift(y);
    const out = {
        msg: null,
        status: null,
        rule: null
    };
    for (let i = 0; i < ys.length; i++) out[want[i]] = ys[i];
    return out;
}






function safeOf(game) {
    return (game && game.safe) || {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
    };
}













let hubAdFoot = 0;

function hubTop(H) {
    const base = H * (uiCompact() ? 0.29 : 0.40);
    if (!(hubAdFoot > 0)) return base;

    return Math.max(base, hubAdFoot + (uiCompact() ? 74 : 86) + 10);
}












const SEARCH_SIDE = {
    w: 0
};
const SEARCH_LEFT = {
    w: 0,
    y0: null,
    y1: null
};
const SEARCH_ROOM = {
    w: 0,
    h: 0,
    side: SEARCH_SIDE,
    left: null,
    top: 0,
    bottom: 0,
    safe: null
};

function searchFoot() {
    return footDY().status - 8;
}


const SEARCH_D = {
    ltm: 96,
    line: 160,
    bar: 196,
    hint: 250,
    cancel: 320
};
const SEARCH_C = {
    ltm: 66,
    line: 122,
    bar: 152,
    hint: 198,
    cancel: 254
};

function searchDY() {
    return uiCompact() ? SEARCH_C : SEARCH_D;
}


export function searchRoom(game) {
    const W = (game && game.view && game.view.w) || 1920;
    const H = (game && game.view && game.view.h) || 1080;
    const sf = safeOf(game);
    const r = SEARCH_ROOM;
    r.w = W;
    r.h = H;
    r.safe = sf;

    r.side = SEARCH_SIDE;
    const half = uiCompact() ? 440 : 520;
    r.side.w = Math.max(0, W / 2 - half - Math.max(sf.left, sf.right));
    r.left = null;





    let panel = false;
    try {
        panel = queueAdsShown(game);
    } catch (e) {
        panel = false;
    }
    if (panel) {
        r.side = null;
        r.left = SEARCH_LEFT;
        SEARCH_LEFT.w = Math.max(0, W / 2 - half - (sf.left || 0));
    }

    r.top = hubTop(H) - (uiCompact() ? 74 : 86) - 14;
    r.bottom = sf.bottom + searchFoot() + searchClimb(H);
    return r;
}


function searchClimb(H) {
    return Math.max(0, (H - 196 - 16) - (hubTop(H) + searchDY().cancel + 26 + 16));
}

function searchBand(game) {
    const b = game && game.adBand;
    return b && b.id === 'mm' ? b : null;
}


function searchColW(W, game) {
    const b = searchBand(game);
    const w = b && b.side > 0 ? Math.max(320, W - 2 * b.side - 24) : W - 80;




    if (!uiCompact()) return Math.min(w, 2 * 520);

    let panel = false;
    try {
        panel = queueAdsShown(game);
    } catch (e) {
        panel = false;
    }
    return panel ? Math.min(w, 2 * 520) : w;
}


function searchLift(H, game) {
    const b = searchBand(game);
    if (!b || !(b.bottom > 0)) return 0;
    return clamp(b.bottom - safeOf(game).bottom - searchFoot(), 0, searchClimb(H));
}

function drawLocalMenuBody(ctx, W, H, tm) {

    ctx.fillStyle = 'rgba(200,200,210,0.74)';
    ctx.font = font(300, 21);
    fitFont(ctx, hintFor('couch'), W - 80, 3);
    tracked(ctx, hintFor('couch'),
        W / 2, hubTop(H) + 118, 3);


    ctx.fillStyle = 'rgba(200,200,210,0.60)';
    ctx.font = font(300, 18);
    tracked(ctx, t('GUNS AIM THEMSELVES — MOVE TO DODGE'), W / 2, hubTop(H) + 154, 5);


    const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(tm * 2.6));
    ctx.globalAlpha = pulse;
    ctx.fillStyle = INK;
    ctx.font = font(300, 26);
    fitFont(ctx, hintFor('start'), W - 80, 9);
    tracked(ctx, hintFor('start'), W / 2, hubTop(H) + 206, 9);
    ctx.globalAlpha = 1;
}





function statusLine(ctx, W, foot, net, maxW = W - 80) {
    let text;
    if (net.status === 'connected') {
        const label = net.server && net.server.label ? t(net.server.label) : t('SERVER');
        text = t('{server}  ·  {ms} MS', {
            server: label,
            ms: Math.max(1, Math.round(net.rtt))
        });
    } else if (net.status === 'connecting') {
        text = t('CONNECTING…');
    } else {
        text = t('OFFLINE');
    }
    ctx.fillStyle = 'rgba(200,200,210,0.57)';
    ctx.font = font(300, Math.max(17, phoneFloor(8.5)));
    fitFont(ctx, text, maxW, 4);
    tracked(ctx, text, W / 2, foot - footDY().status, 4);
    PLAY_BOXES.status = foot - footDY().status - Math.round(pxOf(ctx) * 0.74);
}

function drawNetMenu(ctx, W, H, tm, net) {
    const menu = net.menu;
    const baseY = hubTop(H);

    switch (menu.screen) {
        case 'main':
            {




                const FLAG_GAP = 56,
                    FLAG_W = 54;

                const shopOn = cardShopOn();
                const packs = shopOn ? totalPacks() : 0;



                let pp = '';
                try {
                    pp = partyPlay();
                } catch (e) {
                    pp = '';
                }
                const note = pp === '2v2' ? t('2V2') : pp === 'room' ? t('CUSTOM ROOM') : '';

                const lockWhy = pp ? '' : partyWhy(net, 'quick');

                let pg = 0;
                try {
                    pg = playGlow();
                } catch (e) {
                    pg = 0;
                }
                const lit = litAction('main') === 'play';
                const play = lockWhy ? {
                        label: t('PLAY'),
                        dim: 1
                    } :
                    lit || pg > 0 ? {
                        label: t('PLAY'),
                        glow: 1,
                        glowA: lit ? 1 : pg,
                        note
                    } :
                    note ? {
                        label: t('PLAY'),
                        note
                    } : t('PLAY');

                let unread = 0;
                try {
                    unread = unreadCount();
                } catch (e) {
                    unread = 0;
                }


                const bpx = floorPx(net.game, 14, 7);
                const rowW = drawItems(ctx, W - (FLAG_GAP + FLAG_W), baseY + 132, [play, t('MODES'), packs > 0 ? {
                            label: t('SHOP'),
                            badge: String(packs),
                            bpx
                        } : t('SHOP'),
                        unread > 0 ? {
                            label: t('NEWS'),
                            badge: String(Math.min(9, unread)),
                            bpx
                        } : t('NEWS'), t('SETTINGS')
                    ],
                    menu.sel, tm, 'main', W - (FLAG_GAP + FLAG_W) - 80 - 2 * rowInset(net.game));
                const flagX = (W - (FLAG_GAP + FLAG_W)) / 2 + rowW / 2 + FLAG_GAP;
                drawLangButton(ctx, flagX, baseY + 132 - 11, tm, menu.sel === 5);
                addHit('main', 5, flagX - FLAG_GAP / 2 + 4, baseY + 132 - 44, FLAG_W + FLAG_GAP - 8, 70);
                menu._rowHalf = (rowW + FLAG_GAP + FLAG_W) / 2;
                ctx.fillStyle = 'rgba(200,200,210,0.60)';
                ctx.font = font(300, 18);


                const gift = shopOn && menu.sel === 0 && giftUnseen();
                if (gift || (menu.sel === 2 && packs > 0)) ctx.fillStyle = '#ffd166';

                let gun = null;
                try {
                    gun = menu.sel === 2 && packs === 0 ? nextGun() : null;
                } catch (e) {
                    gun = null;
                }
                if (gun) ctx.fillStyle = SOUL;
                const blurb = gift ?
                    t('THE CARD SHOP IS OPEN  ·  {n} FREE PACKS INSIDE', {
                        n: packs
                    }) :
                    gun ?
                    t('{n} SOULS  ·  ENOUGH FOR THE {gun}  ·  SHOP → GUNS', {
                        n: getSouls(),
                        gun: t(gun.name)
                    }) :
                    menu.sel === 2 && shopOn ?
                    (packs > 0 ?
                        t('{n} UNOPENED PACKS  ·  OPEN THEM FOR NEW CARDS', {
                            n: packs
                        }) :
                        t('CARD PACKS, EMOTES AND COSMETICS  ·  BUILD YOUR COLLECTION')) :
                    menu.sel === 2 ?
                    t('SPEND COINS ON EMOTES  ·  PRESS  E  IN A MATCH TO EMOTE') :
                    menu.sel === 3 ?
                    t('UPDATES, NEW MAPS, TIPS AND STORIES') :
                    menu.sel === 4 ?
                    (isTouch() ? t('SOUND  ·  LANGUAGE') : t('SOUND  ·  LANGUAGE  ·  CONTROLS')) :
                    menu.sel === 5 ?
                    t('LANGUAGE: {lang}', {
                        lang: langName()
                    }) :
                    menu.sel === 1 ?
                    (isTouch() ? `${t('CREATE ROOM')}  ·  ${t('BROWSE ROOMS')}` : `${t('2 PLAYERS, 1 KEYBOARD')}  ·  ${t('CREATE ROOM')}  ·  ${t('BROWSE ROOMS')}`) :
                    menu.sel === 0 ?
                    (lockWhy ? t(lockWhy) : pp ? `${note}  ·  ${t('PARTY')}` : t('QUICK MATCH')) :
                    '';
                if (lockWhy && menu.sel === 0) ctx.fillStyle = PARTY_INK;





                const showBlurb = !!blurb && (!isTouch() || gift || !!lockWhy);

                if (showBlurb) {
                    fitFont(ctx, blurb, W - 80, 4);
                    tracked(ctx, blurb, W / 2, baseY + 186, 4);
                }


                const bugY = showBlurb || !isTouch() ? baseY + 246 : baseY + 196;
                bugButton(ctx, W, bugY, net.game);




                try {
                    const band0 = bugY + 16 + 8,
                        band1 = dockTop(H, safeOf(net.game)) - 8;
                    const room = band1 - band0;



                    const sqY = Math.max(band0 + 112, Math.min(baseY + 390, band1 - 112));
                    drawHubTiles(ctx, W, room >= 224 ? sqY : (band0 + band1) / 2, tm, net.game, room);
                } catch (e) {}
                break;
            }
        case 'play':
            {



                const lit = litAction('play');
                const items = (net.playItems || []).map((it) => (it.action === lit ? {
                    label: t(it.label),
                    glow: 1
                } : t(it.label)));
                HUB_HALF.play = drawItems(ctx, W, baseY + 132,
                    items.length ? items : [t('2 PLAYERS, 1 KEYBOARD'), t('ONLINE'), t('BACK')],
                    menu.sel, tm, 'play', W - 80 - 2 * rowInset(net.game)) / 2;
                const blurb = {


                    local: allDefault() || isTouch() ? hintFor('couchShort') : t('P1 AND P2 ON THE KEYS YOU SET  ·  OR GAMEPADS'),
                    online: onlineBlurb(net),
                }[((net.playItems || [])[menu.sel] || {}).action] || '';






                const capPx = floorPx(net.game, 18, 9);
                const capStep = Math.max(28, Math.round(capPx * 1.5));
                const B = PLAY_BOXES;
                B.row = baseY + 146;B.caps.length = 0;
                let capFoot = 0;
                const caption = (text, y) => {
                    ctx.font = font(300, capPx);
                    fitFont(ctx, text, W - 80, 4);
                    tracked(ctx, text, W / 2, y, 4);
                    const px = pxOf(ctx);
                    B.caps.push([y - Math.round(px * 0.74), y + Math.round(px * 0.26), px, capPx]);
                    capFoot = y + Math.round(px * 0.26);
                };
                const capY = Math.max(baseY + 186, B.row + 12 + Math.round(capPx * 0.74));
                if (blurb) {
                    ctx.fillStyle = 'rgba(200,200,210,0.60)';
                    caption(blurb, capY);
                }



                if (menu.sel === 0 && !isTouch()) {
                    ctx.fillStyle = 'rgba(255,209,102,0.85)';
                    caption(t('PLAYING ALONE? CHOOSE ONLINE'), capY + capStep);
                }
                const keys = hintFor('chooseBack');
                const box = controlsBox(ctx, keys, W - 80);
                const hy = box && capFoot ? Math.max(baseY + 246, capFoot + box.gap + box.up) : baseY + 246;



                const down = box ? box.down : 12;
                const clash = isTouch() && B.status > 0 && hy + down + 8 > B.status;
                if (!clash) hint(ctx, W, hy, keys, tm);
                B.panel = box && !clash ? [hy - box.up, hy + box.down] : null;
                break;
            }
        case 'online':
            {




                const lit = litAction('online');


                const locked = (a) => a !== 'region' && a !== 'back' && !!partyWhy(net, a);


                const li = (net.onlineItems || []).findIndex((it) => it.action === 'ltm');
                const items = (net.onlineItems || []).filter((it) => it.action !== 'ltm')
                    .map((it) => (locked(it.action) ? {
                            label: t(it.label),
                            dim: 1
                        } :
                        it.action === lit ? {
                            label: t(it.label),
                            glow: 1
                        } : t(it.label)));
                HUB_HALF.online = drawItems(ctx, W, baseY + 132,
                    items.length ? items : [t('CREATE ROOM'), t('BROWSE ROOMS'), t('BACK')],
                    li >= 0 && menu.sel === li ? -1 : menu.sel, tm, 'online', W - 80 - 2 * rowInset(net.game)) / 2;

                const why = partyWhy(net, 'quick');
                if (why) {
                    drawPartyLine(ctx, W, baseY + 186, t(why), net);
                    hint(ctx, W, baseY + 246, hintFor('chooseBack'), tm);
                    break;
                }

                if (li >= 0) {
                    try {
                        drawLtmCard(ctx, W, baseY + 176, tm, net, menu.sel === li, li);
                    } catch (e) {}

                    const cardB = baseY + 176 + LTM_CARD_H;
                    const sf = net.game && net.game.safe;
                    const tight = footOf(H, true, sf) - footDY().msg - 10 < cardB + 44 + 12;
                    const hy = cardB + (tight ? 32 : 44);
                    hint(ctx, W, hy, hintFor('chooseCard'), tm);
                    if (tight) onlineFloor = hy + 12;
                } else hint(ctx, W, baseY + 226, hintFor('chooseBack'), tm);
                break;
            }
        case 'shop':
            {
                try {
                    shopScreen.render(net.game, ctx);
                } catch (e) {}
                break;
            }
        case 'region':
            {
                try {
                    regionScreen.render(net.game, ctx);
                } catch (e) {}
                break;
            }
        case 'settings':
            {
                try {
                    settingsScreen.render(net.game, ctx);
                } catch (e) {}
                break;
            }

        case 'browse':
        case 'create':
            {
                const scr = menu.screen === 'browse' ? browseScreen : createScreen;
                if (scr && typeof scr.render === 'function') {
                    try {
                        scr.render(net.game, ctx);
                    } catch (e) {}
                }
                break;
            }
        case 'lobby':
            {
                if (lobbyScreen && typeof lobbyScreen.render === 'function') {
                    try {
                        lobbyScreen.render(net.game, ctx);
                    } catch (e) {}
                }
                break;
            }
        case 'creating':
            {
                hint(ctx, W, baseY + 160, t('CREATING ROOM…'), tm);
                cancelButton(ctx, W, baseY + 250, tm);
                break;
            }
        case 'botmatch':
            {


                hint(ctx, W, baseY + 160, t('WAKING THE AI…'), tm);
                break;
            }
        case 'waiting':
            {

                const isBot = net.vsBot || net.code === 'BOT';
                ctx.fillStyle = '#e8e8f0';
                ctx.font = font(200, 120);
                const big = isBot ? t('VS AI') : String(net.code || '····');
                fitFont(ctx, big, W - 80, 34);
                tracked(ctx, big, W / 2, baseY + 210, 34);
                ctx.fillStyle = 'rgba(200,200,210,0.70)';
                ctx.font = font(300, 20);
                const pulse = 0.6 + 0.4 * Math.sin(tm * 2.4);
                ctx.globalAlpha = pulse;
                const wait = isBot ? t('WAKING THE AI…') : t('WAITING FOR OPPONENT — SHARE THE CODE');
                fitFont(ctx, wait, W - 80, 6);
                tracked(ctx, wait, W / 2, baseY + 268, 6);
                ctx.globalAlpha = 1;
                hint(ctx, W, baseY + 320, hintFor('cancel'), tm);
                cancelButton(ctx, W, baseY + 390, tm);
                break;
            }
        case 'searching':
            {





                if (net.searchSeq !== searchTok) {
                    searchTok = net.searchSeq;
                    searchSince = -1;
                }
                if (net.status !== 'connected') searchSince = -1;
                else if (searchSince < 0) searchSince = tm;


                const colW = searchColW(W, net.game);
                const lift = searchLift(H, net.game);
                const elapsed = searchSince < 0 ? 0 : tm - searchSince;



                let heldS = 0;
                try {
                    heldS = typeof net.searchHeldMs === 'function' ? net.searchHeldMs() / 1000 : 0;
                } catch (e) {
                    heldS = 0;
                }
                const waited = Math.max(0, elapsed - heldS);
                const dots = '·'.repeat(1 + (Math.floor(tm * 2) % 3));
                const beats = searchBeats(net);
                const users = net.userSearch;


                const late = waited >= beats.done + 1.3;



                const wide = !net.searchLtm && (!!net.altRegion || waited >= Math.max(2.5, beats.found - 2.6));
                let line = t('FINDING AN OPPONENT {dots}', {
                    dots
                });
                if (net.status !== 'connected') line = t('CONNECTING TO SERVER {dots}', {
                    dots
                });
                else if (users) {
                    if (users.retryAt === Infinity) line = 'PVP DISABLED';
                    else if (users.retryAt) {
                        const secs = Math.max(1, Math.ceil((users.retryAt - Date.now()) / 1000));
                        const reason = users.noOpponent ? 'NO PLAYER YET' : 'PVP UNAVAILABLE';
                        line = reason + ' · RETRY IN ' + secs + 'S';
                    } else if (net.pvpRoom) line = t('JOINING {dots}', {dots});
                    else if (!net.pvpLobby?._welcomed) line = t('CONNECTING TO SERVER {dots}', {dots});
                    else line = 'FINDING A PLAYER ' + dots;
                }
                else if (late) line = t('STILL LOOKING {dots}', {
                    dots
                });
                else if (waited >= beats.done) line = t('DONE!');
                else if (waited >= beats.join) line = t('JOINING {dots}', {
                    dots
                });
                else if (waited >= beats.found) line = t('OPPONENT FOUND · CONNECTING {dots}', {
                    dots
                });
                else if (wide) line = t('WIDENING THE SEARCH {dots}', {
                    dots
                });

                const ltmLine = ltmSearchLine(net);
                const SD = searchDY();
                if (ltmLine) {
                    ctx.fillStyle = ltmSearchColour(net) || INK;


                    const lt = fitLine(ctx, net.game, ltmLine, colW, 6, 18, 500, 9);
                    tracked(ctx, lt, W / 2, baseY + SD.ltm, 6);
                } else {

                    const where = users?.retryAt ? '' : searchWhereLine(net);
                    if (where) {
                        ctx.fillStyle = 'rgba(200,200,210,0.70)';
                        const wl = fitLine(ctx, net.game, where, colW, 5, 18, 400, 9);
                        tracked(ctx, wl, W / 2, baseY + SD.ltm, 5);
                    }
                }
                ctx.fillStyle = (!late && waited >= beats.done) ? '#e8e8f0' : INK;
                ctx.font = font(200, 44);
                fitFont(ctx, line, colW, 12);
                tracked(ctx, line, W / 2, baseY + SD.line, 12);


                const k = users ? 0.5 + 0.45 * Math.sin(waited * 1.6) :
                    late ? 0.25 + 0.25 * Math.sin((waited - beats.done) * 1.6) :
                    waited < beats.found ? (waited / beats.found) * 0.55 :
                    0.55 + clamp((waited - beats.found) / Math.max(0.5, beats.done - beats.found), 0, 1) * 0.45;
                const bw = 520,
                    bx = W / 2 - bw / 2,
                    by = baseY + SD.bar;
                ctx.fillStyle = 'rgba(200,200,210,0.14)';
                ctx.fillRect(bx, by, bw, 1);
                ctx.fillStyle = 'rgba(232,232,240,0.75)';
                ctx.fillRect(bx, by - 0.5, bw * k, 2);
                hint(ctx, W, baseY + SD.hint, hintFor('cancel'), tm, colW);
                cancelButton(ctx, W, baseY + SD.cancel, tm);

                try {
                    drawQueueAds(ctx, net.game, W, H, baseY + 40);
                } catch (e) {}
                ctx.fillStyle = 'rgba(200,200,210,0.70)';
                ctx.font = font(300, 20);

                let est = 10;
                try {
                    est = net.searchEstimate().s;
                } catch (e) {
                    est = 10;
                }
                const eta = users ? 'ONLY USERS   ·   ELAPSED ' + Math.floor(waited) + 'S' :
                    t('ESTIMATED QUEUE TIME: {est}S   ·   ELAPSED {secs}S', {
                        est,
                        secs: Math.floor(elapsed)
                    });
                fitFont(ctx, eta, colW, 6);
                tracked(ctx, eta, W / 2, H - 196 - lift, 6);
                break;
            }
        case 'join':
            {
                ctx.fillStyle = 'rgba(200,200,210,0.70)';
                ctx.font = font(300, 22);
                tracked(ctx, t('ENTER ROOM CODE'), W / 2, baseY + 110, 8);
                const code = menu.joinCode || '';
                let shown = '';
                for (let i = 0; i < 4; i++) shown += (code[i] || '·');
                ctx.fillStyle = '#e8e8f0';
                ctx.font = font(200, 120);
                tracked(ctx, shown, W / 2, baseY + 236, 34);
                hint(ctx, W, baseY + 306, hintFor('typeCode'), tm);
                break;
            }
        case 'joining':
            {
                hint(ctx, W, baseY + 160, t('JOINING…'), tm);
                cancelButton(ctx, W, baseY + 250, tm);
                break;
            }
    }

    if (menu.screen !== 'searching') searchSince = -1;


    if (menu.screen === 'browse' || menu.screen === 'create' || menu.screen === 'shop' ||
        menu.screen === 'region' || menu.screen === 'settings') return;



    const searching = menu.screen === 'searching';
    const foot = footOf(H, menu.screen === 'main' || menu.screen === 'play' ||
        menu.screen === 'online', net.game && net.game.safe) - (searching ? searchLift(H, net.game) : 0);
    const lineW = searching ? searchColW(W, net.game) : W - 80;


    const boxed = MSG_BOX.has(menu.screen);
    if (net.message && boxed) drawMsgBox(ctx, W, H, net);
    const hasMsg = !!net.message && !boxed;

    if (menu.screen === 'online' && onlineFloor) footSlots = packFoot(hasMsg, dockTop(H, safeOf(net.game)));
    if (hasMsg && (!footSlots || footSlots.msg != null)) {
        ctx.fillStyle = 'rgba(226,86,74,0.85)';
        ctx.font = font(300, 19);


        const msg = upper(t(String(net.message)));
        fitFont(ctx, msg, lineW, 5);
        tracked(ctx, msg, W / 2, footSlots ? footSlots.msg : foot - footDY().msg, 5);
    }





    if (menu.screen !== 'main' && menu.screen !== 'lobby' && (!footSlots || footSlots.status != null) &&
        !(menu.screen === 'online' && net.status === 'connected')) {
        statusLine(ctx, W, footSlots ? footSlots.status + footDY().status : foot, net, lineW);
    }
}





const ONLINE_MIN = 3;

function regionCity(r) {
    const l = upper(t(r.label));
    const i = l.lastIndexOf('·');
    return i >= 0 ? l.slice(i + 1).trim() : l;
}





function searchWhereLine(net) {
    if (net.pocket || net.status !== 'connected') return '';
    const parts = [];

    const pa = typeof net.playArea === 'function' ? net.playArea() : null;
    const home = pa ? upper(t(pa.label)) : net.region && net.region.label ? regionCity(net.region) : '';
    if (home) {
        const names = [home];
        if (net.altRegion && net.altRegion.label) names.push(regionCity(net.altRegion));
        parts.push(t('SEARCHING {regions}', {
            regions: names.join(' + ')
        }));
    }
    let on = 0;
    try {
        on = typeof net.searchOnline === 'function' ? net.searchOnline() : 0;
    } catch (e) {
        on = 0;
    }
    if (on >= ONLINE_MIN) parts.push(t('{n} PLAYERS ONLINE', {
        n: on
    }));
    return parts.join('   ·   ');
}

let searchSince = -1;
let searchTok = -1;
const SEARCH_ETA = 10;
const beatsOut = {
    found: 6,
    join: 8,
    done: 9.2
};






function searchBeats(net) {
    const eta = net.queueEta > 0 ? net.queueEta / 1000 : SEARCH_ETA;
    const r = net.searchRoll || {};
    beatsOut.done = Math.max(1.2, eta - 0.5 - 0.5 * (r.done || 0));
    beatsOut.join = Math.max(0.8, eta - 1.7 - 0.7 * (r.join || 0));
    beatsOut.found = Math.max(0.4, eta - 3.6 - 1.4 * (r.found || 0));
    return beatsOut;
}


function bugButton(ctx, W, y, game) {
    outlineButtons(ctx, W, y, [{
        label: t('REPORT A BUG'),
        id: 'bugbtn',
        gold: false
    }], game);
}


function outlineButtons(ctx, W, y, row, game) {
    const gap = 18,
        h = 44;
    const maxW = (W - 120 - gap * (row.length - 1)) / row.length;
    for (const b of row) {
        ctx.font = font(400, Math.max(17, phoneFloor(8.5)));
        fitFont(ctx, b.label, maxW - 48, 5);
        b.font = ctx.font;
        let tw = 0;
        for (const ch of b.label) tw += ctx.measureText(ch).width + 5;
        b.w = Math.round(tw - 5 + 48);
    }
    let x = Math.round(W / 2 - (row.reduce((s, b) => s + b.w, 0) + gap * (row.length - 1)) / 2);
    const top = Math.round(y - h / 2 - 6);
    for (const b of row) {
        let hot = false;
        try {
            hot = hoverIdx(game, b.id) === 0;
        } catch (e) {
            hot = false;
        }
        const rgb = b.gold ? '255,209,102' : '232,232,240';
        ctx.fillStyle = `rgba(${rgb},${hot ? 0.10 : b.gold ? 0.06 : 0.03})`;
        ctx.fillRect(x, top, b.w, h);
        ctx.strokeStyle = `rgba(${rgb},${hot ? 0.70 : b.gold ? 0.55 : 0.28})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, top + 0.5, b.w - 1, h - 1);
        ctx.fillStyle = b.gold ? '#ffd166' : hot ? '#e8e8f0' : 'rgba(200,200,210,0.72)';
        ctx.font = b.font;
        tracked(ctx, b.label, x + b.w / 2, top + h / 2 + 6, 5);
        addHit(b.id, 0, x, top, b.w, h);
        x += b.w + gap;
    }
}

function cancelButton(ctx, W, y, tm) {
    drawItems(ctx, W, y, [t('CANCEL')], -1, tm, 'cancel');
}

function drawPauseButton(ctx, tm, safe) {
    const sf = safe || {
        top: 0,
        left: 0
    };
    const x = 28 + sf.left,
        y = 26 + sf.top,
        s = 48;
    ctx.strokeStyle = 'rgba(232,232,240,0.30)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, s, s);
    ctx.fillStyle = 'rgba(232,232,240,0.72)';
    ctx.fillRect(x + 17, y + 15, 4, 19);
    ctx.fillRect(x + 28, y + 15, 4, 19);
    addHit('pausebtn', 0, x, y, s, s);
}

const TOAST_LIFE = 3.4;
let wardrobeAsked = false;





const TOAST_SCREENS = {
    main: 1,
    play: 1,
    online: 1,
    searching: 1
};
const TOAST_STATES = {
    fighting: 1,
    spawning: 1,
    roundEnd: 1
};


export function toastClear(game) {
    if (!game || game.tutorial || game.uiModal || game.textEntry) return false;
    if ((game.pauseMenu && game.pauseMenu.active) || (game.versus && game.versus.active)) return false;
    try {
        if (popupUp(game) || socialOverlayOpen() || adBusy() || packBusy(game) || starterBusy() || tabWallOpen()) return false;
    } catch (e) {}
    const st = game.state || 'menu';


    const tr = game.cardTray;
    if (tr && tr.active >= 0 && tr.rv > 0) return false;
    if (st !== 'menu') return !!TOAST_STATES[st];
    const m = game.net && game.net.menu;
    return !!TOAST_SCREENS[m ? m.screen : 'main'];
}


function trackW(ctx, s, track) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + track * Math.max(0, g.length - 1);
}







function wardrobeToast(n) {
    const text = n.had ? (n.buffs ? N_('YOUR COSMETICS NOW GIVE BUFFS') : N_('THE NEW WARDROBE IS OPEN')) : N_('WELCOME GIFT');
    const sub = n.had ? (n.buffs ? N_('SHOP › COSMETICS') : N_('BUFFS COME WITH THE NEXT UPDATE')) : N_('STARS FROM CHALLENGES BUY COSMETICS');
    const got = [];
    if (n.cp) got.push(t('+{n} STARS', {
        n: n.cp
    }));
    if (n.coins) got.push(t('+{n} COINS', {
        n: n.coins
    }));
    const toast = {
        text,
        sub,
        t: 0,
        pack: '',
        got: got.join('  ·  ')
    };
    if (n.cp || n.coins) toast.pay = payout({
        coins: n.coins,
        cp: n.cp,
        from: 'wardrobe',
        tag: false,
        hold: () => !toast.payGo
    });
    return toast;
}

function drawDailyToasts(ctx, W, game) {
    let q;
    try {
        q = dailyToasts();
    } catch (e) {
        return;
    }

    if (!wardrobeAsked && (game.state || (game.match && game.match.state) || 'menu') === 'menu') {
        wardrobeAsked = true;
        try {
            const n = takeWardrobeNews(menuLevel());
            if (n) q.push(wardrobeToast(n));
        } catch (e) {}
    }


    try {
        for (const r of takeRetiredRefunds()) {
            const toast = {
                text: t(r.name),
                sub: t('RETIRED · FULL REFUND'),
                t: 0,
                pack: '',
                got: t('+{n} COINS', {
                    n: r.price
                })
            };
            toast.pay = payout({
                coins: r.price,
                from: 'refund',
                tag: false,
                hold: () => !toast.payGo
            });
            q.push(toast);
        }
    } catch (e) {}
    TOAST_TITLE = 0;
    if (!q.length) return;
    const tt = q[0];


    if (!toastClear(game)) {
        tt.t = 0;
        return;
    }
    tt.t += (game.time && game.time.realDt) || 0;
    if (tt.t >= TOAST_LIFE) {
        q.shift();
        return;
    }
    const inK = clamp(tt.t / 0.3, 0, 1),
        outK = clamp((TOAST_LIFE - tt.t) / 0.35, 0, 1);
    const pk = tt.pack || '';
    const h = pk || tt.got ? 104 : 86;
    const ph = h - 18,
        pw = pk ? ph * (PACK_W / PACK_H) : 0;


    const sub = t(tt.sub),
        text = t(tt.text);

    const got = pk || tt.got ? (tt.got || t('+1 BASIC PACK')) : '';
    const smallPx = floorPx(game, 14, 10);
    ctx.font = font(300, smallPx);
    let need = trackW(ctx, sub, 2);
    ctx.font = font(200, 26);
    need = Math.max(need, trackW(ctx, text, 3));
    if (got) {
        ctx.font = font(500, smallPx);
        need = Math.max(need, trackW(ctx, got, 2));
    }
    const w = Math.round(Math.min(W - 72, Math.max(480, need + (pk ? pw + 44 : 30))));
    let x = W - w - 36;
    const trayB = (game.cardTray && game.cardTray.bottom) || 0;
    const lift = hubLift(game);
    const P = PLAYER_PILL,
        pillB = P.on ? P.y + P.h + 20 : 0;
    const payB = payoutCornerBottom();
    const adB = clearAdTop(game, 0, x, x + w, 14);
    let y0 = Math.max(104, trayB + 18, lift ? lift + 14 : 0, pillB, payB ? payB + 20 : 0, adB);


    if (SIDE_PANELS.head > 0) y0 = Math.max(Math.min(y0, SIDE_PANELS.head - 8 - h), payB ? payB + 6 : 0, pillB - 12, adB);








    let alpha = inK * outK;
    if (uiCompact() && (game.state || 'menu') === 'menu') {
        const VH = (game.view && game.view.h) || 720;
        const tTop = hubTop(VH) - 74 - 14,
            tBot = hubTop(VH) + 20;
        if (x < W / 2 + 505 && y0 < tBot && y0 + h > tTop) {
            x = Math.round(W / 2 - w / 2);
            const adC = clearAdTop(game, 0, x, x + w, 14);
            y0 = Math.max(Math.round((tTop + tBot) / 2 - h / 2), lift ? lift + 14 : 0, adC);
            const SW = 0.12;
            TOAST_TITLE = Math.min(clamp(tt.t / SW, 0, 1), clamp((TOAST_LIFE - tt.t) / SW, 0, 1));
            alpha = clamp((tt.t - SW) / 0.3, 0, 1) * clamp((TOAST_LIFE - SW - tt.t) / 0.35, 0, 1);


            if (TITLE_DRAWN_FADE < 0.999) alpha = 0;
        }
    }
    const y = y0 - (1 - inK) * 16;
    ctx.globalAlpha = alpha;

    ctx.fillStyle = (game.state || 'menu') === 'menu' ? 'rgba(7,7,11,0.9)' : 'rgba(7,7,11,0.72)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(200,200,210,0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w, h);

    let cx = x + w / 2,
        tw = w - 30;
    if (pk) {
        const hop = Math.sin(clamp((tt.t - 0.15) / 0.45, 0, 1) * Math.PI) * 7;
        try {
            drawPackArt(ctx, x + 14, y + 9 - hop, pw, ph, pk, tt.t, TOAST_PACK);
        } catch (e) {}
        cx = x + 14 + pw + (w - 14 - pw) / 2;
        tw = w - pw - 44;
    }
    ctx.fillStyle = 'rgba(200,200,210,0.73)';
    ctx.font = font(300, smallPx);
    let k = fitTrack(ctx, sub, tw, 6, 2);
    fitFont(ctx, sub, tw, k);
    tracked(ctx, sub, cx, y + 32, k);
    ctx.fillStyle = '#e8e8f0';
    ctx.font = font(200, 26);
    k = fitTrack(ctx, text, tw, 6, 3);
    fitFont(ctx, text, tw, k);
    tracked(ctx, text, cx, y + 66, k);
    if (got) {
        ctx.fillStyle = 'rgba(98,216,132,0.95)';
        ctx.font = font(500, smallPx);
        k = fitTrack(ctx, got, tw, 5, 2);
        fitFont(ctx, got, tw, k);
        tracked(ctx, got, cx, y + 91, k);
    }

    if (tt.pay && !tt.payGo && tt.t >= 0.35) {
        tt.payGo = true;
        tt.pay.origin = {
            x: cx,
            y: y + 86
        };
    }
    ctx.globalAlpha = 1;
}
const TOAST_PACK = {
    mark: false
};

let TOAST_TITLE = 0;

let TITLE_DRAWN_FADE = 0;







const PANEL_TOP = 0.255;
const PANEL_MIN_W = 250;
const PANEL_MAX_W = 380;
const PANEL_MIN_CSS = 760;
const SIDE_PANELS = {
    head: 0
};

function fmtRatio(v) {
    return (Math.round(v * 100) / 100).toFixed(2);
}












function pingInk(ms) {
    if (!ms) return 'rgba(200,200,210,0.40)';
    if (ms < 80) return '#43d675';
    if (ms < 140) return '#ffd23c';
    return '#ff9130';
}

const RCHIP_B = {
    y: 0
};

function drawRegionChip(ctx, W, H, tm, game) {
    const net = game && game.net;
    if (!net || !net.menu) return;


    if (net.menu.screen !== 'main') return;
    let live = [];
    try {
        live = liveRegions();
    } catch (e) {
        return;
    }


    const pa = typeof net.playArea === 'function' ? net.playArea() : null;
    if (!live.length && !pa) return;

    const r = net.region;
    const ms = pa ? Math.round(net.rtt || 0) :
        r ? (net.regionPings && net.regionPings[r.id]) || Math.round(net.rtt || 0) : 0;
    const label = pa ? t(pa.label) : r ? t(r.label) : t('CHOOSING…');



    const sf = (game && game.safe) || {
        top: 0,
        left: 0
    };
    const lift = hubLift(game);
    const cx = RCHIP_X + sf.left;
    let cw = chipW(ctx, game);




    const cy0 = Math.max(RCHIP_Y + sf.top, lift ? lift + 44 : 0) - 30;
    if (uiCompact()) {
        for (let w = cw; w >= cw * 0.8; w -= 4) {
            if (clearAdTop(game, cy0, cx - RCHIP_PAD, cx + w + RCHIP_PAD, 10) === cy0) {
                cw = w;
                break;
            }
        }
    }
    const cy = clearAdTop(game, cy0, cx - RCHIP_PAD, cx + cw + RCHIP_PAD, 10) + 30;


    const nm = chipName(ctx, game, label, cw);
    const tall = (nm.lines.length - 1) * nm.lineH;
    addHit('regionchip', 0, cx - RCHIP_PAD, cy - 30, cw + 2 * RCHIP_PAD, 64 + tall);
    RCHIP_B.y = cy - 30 + 64 + tall;
    const over = hoverIdx(game, 'regionchip') === 0;

    ctx.save();
    ctx.globalAlpha = clamp(tm / 0.6, 0, 1);
    if (over) {
        ctx.fillStyle = 'rgba(77,227,220,0.08)';
        ctx.fillRect(cx - RCHIP_PAD, cy - 30, cw + 2 * RCHIP_PAD, 64 + tall);
    }



    ctx.fillStyle = over ? 'rgba(77,227,220,0.85)' : 'rgba(200,200,210,0.55)';
    ctx.font = font(400, floorPx(game, 13, 10));

    const cap = (live.length > 1 || pa) && !isTouch() ? t('REGION — CLICK TO CHANGE') : t('REGION');
    const capTr = fitTrack(ctx, cap, cw, 5, 1.5);
    fitFont(ctx, cap, cw, capTr);
    tracked(ctx, cap, cx, cy - 14, capTr, 'left');
    ctx.fillStyle = over ? 'rgba(77,227,220,0.35)' : 'rgba(200,200,210,0.16)';
    ctx.fillRect(cx, cy - 6, cw, 1);


    const dotY = cy + 16;
    ctx.beginPath();
    ctx.arc(cx + 6, dotY - 6, 5, 0, Math.PI * 2);
    ctx.fillStyle = net.status === 'connected' ? pingInk(ms) : 'rgba(200,200,210,0.30)';
    ctx.fill();







    ctx.fillStyle = over ? '#e8e8f0' : 'rgba(200,200,210,0.82)';
    ctx.font = nm.font;
    nm.lines.forEach((s, i) => tracked(ctx, s, cx + 24, dotY + i * nm.lineH, nm.tr, 'left'));

    ctx.fillStyle = pingInk(ms);
    ctx.font = font(300, chipMsPx(game));
    tracked(ctx, ms ? t('{ms} MS', {
        ms
    }) : '—', cx + cw, dotY + tall, 4, 'right');
    ctx.restore();
}












const PPILL_NAME_MAX = 280;
const PPILL_LOGIN_MAX = 150;
const PPILL_GAP = 12;
const PLAYER_PILL = {
    on: false,
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    bx: 0,
    bw: 0
};

export function playerPill() {
    return PLAYER_PILL;
}

function drawPlayerChip(ctx, W, tm, game) {
    PLAYER_PILL.on = false;
    const net = game && game.net;
    if (!net || !net.menu) return;
    const screen = net.menu.screen;
    if (screen !== 'main' && screen !== 'online') return;
    let name = '',
        av = '',
        colour = '',
        login = false,
        coins = 0;
    try {
        name = upper(getName());
        av = getAvatar();
        colour = colourCss(getColour());
        login = canLogIn();
        coins = getProgress().coins;
    } catch (e) {
        return;
    }
    if (!name) return;

    ctx.save();
    ctx.globalAlpha = clamp(tm / 0.6, 0, 1);


    const cp = coinPill(ctx, W, coins, game);
    const lift = hubLift(game);
    const R = 17;
    ctx.font = font(400, 20);
    let nw = fitFont(ctx, name, PPILL_NAME_MAX, 3);
    if (login) nw = roomForCapsule(ctx, game, name, nw, cp.x - PPILL_GAP - (10 + 2 * R + 12 + 22));
    const w = Math.round(10 + 2 * R + 12 + nw + 22);
    let x = Math.round(cp.x - PPILL_GAP - w);

    let lg = null;
    if (login) {
        const nameFont = ctx.font;
        const label = t('LOG IN');
        ctx.font = font(400, 14);


        const room0 = x - PPILL_GAP - 36 - (chipRight(ctx, game) + PPILL_GAP);


        let reserve = 0;
        try {
            reserve = capsuleReserve();
        } catch (e) {
            reserve = 0;
        }
        if (reserve > 0) reserve = Math.max(0, Math.min(reserve, room0 - loginFloor(ctx, label)));
        const room = Math.min(PPILL_LOGIN_MAX, room0 - reserve);
        const tr = fitTrack(ctx, label, room, 4, 1.5);
        const lw = fitFont(ctx, label, room, tr);
        lg = {
            label,
            tr,
            font: ctx.font,
            bw: Math.round(lw + 36)
        };
        ctx.font = nameFont;
    }


    const y0 = lift ? Math.max(cp.y, lift + 14) : cp.y;
    let y = clearAdTop(game, y0, lg ? x - PPILL_GAP - lg.bw : x, x + w, 10);



    if (y > y0 && uiCompact()) {
        const ux = Math.round(cp.x + cp.w - w),
            uy = cp.y + cp.h + 8;
        if (clearAdTop(game, uy, lg ? ux - PPILL_GAP - lg.bw : ux, ux + w, 10) === uy) {
            x = ux;
            y = uy;
        }
    }
    const h = cp.h,
        cy = y + h / 2;
    rrect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = 'rgba(16,16,23,0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,200,210,0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
    drawUserPic(ctx, av, x + 10 + R, cy, R, colour);
    ctx.fillStyle = '#e8e8f0';
    tracked(ctx, name, x + 10 + 2 * R + 12, cy + 7, 3, 'left');
    const P = PLAYER_PILL;
    P.on = true;
    P.x = x;
    P.y = y;
    P.w = w;
    P.h = h;
    P.bx = x;
    P.bw = 0;

    if (lg) {
        const {
            label,
            tr
        } = lg;
        ctx.font = lg.font;
        const bw = lg.bw,
            bh = 40;
        const bx = Math.round(x - PPILL_GAP - bw),
            by = Math.round(cy - bh / 2);
        const hot = hoverIdx(game, 'login') === 0;
        rrect(ctx, bx, by, bw, bh, bh / 2);
        ctx.fillStyle = `rgba(232,232,240,${hot ? 0.10 : 0.03})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(232,232,240,${hot ? 0.70 : 0.30})`;
        ctx.stroke();
        ctx.fillStyle = hot ? '#e8e8f0' : 'rgba(200,200,210,0.80)';
        tracked(ctx, label, bx + bw / 2, cy + 5, tr);
        addHit('login', 0, bx, by, bw, bh);
        P.bx = bx;
        P.bw = bw;
    }
    ctx.restore();
}







function roomForCapsule(ctx, game, name, nw, right) {
    let reserve = 0;
    try {
        reserve = capsuleReserve();
    } catch (e) {
        reserve = 0;
    }
    if (!(reserve > 0)) return nw;
    const sf = safeOf(game);
    const nameFont = ctx.font;
    ctx.font = font(400, 14);
    const room0 = right - nw - PPILL_GAP - 36 - (chipRight(ctx, game) + PPILL_GAP);
    const short = Math.ceil(reserve - (room0 - loginFloor(ctx, t('LOG IN'))));
    ctx.font = nameFont;
    if (short <= 0) return nw;
    const m = /(\d+(?:\.\d+)?)px/.exec(nameFont);
    const floor = floorPx(game, 1, 9);
    if (!m || parseFloat(m[1]) <= floor) return nw;
    let w = fitFont(ctx, name, Math.max(1, nw - short), 3);
    const now = /(\d+(?:\.\d+)?)px/.exec(ctx.font);
    if (now && parseFloat(now[1]) < floor) {
        ctx.font = font(400, floor);
        w = fitFont(ctx, name, 1e9, 3);
    }
    return w;
}


function loginFloor(ctx, label) {
    const g = glyphs(label);
    let inked = 0;
    for (const ch of g) inked += ctx.measureText(ch).width;
    return Math.ceil(inked * 0.7 + 1.5 * Math.max(0, g.length - 1));
}

function drawSidePanels(ctx, W, H, tm, game, half) {

    const cv = canvasOf(game);
    if (cv && typeof cv.getBoundingClientRect === 'function') {
        try {
            const r = cv.getBoundingClientRect();
            if (r && r.width > 0 && r.width < PANEL_MIN_CSS) return;
        } catch (e) {}
    }
    const MARGIN = 56;
    const avail = W / 2 - half - MARGIN;
    if (avail < PANEL_MIN_W) return;
    const pw = Math.min(PANEL_MAX_W, avail);


    const k = Math.max(pw / PANEL_MAX_W, Math.min(1, 10 / (15 * cssScale(game))));
    const top = H * PANEL_TOP;



    const fl = floorPx(game, 1, 7);

    let stats;
    try {
        stats = loadStats();
    } catch (e) {
        return;
    }
    ctx.save();
    ctx.globalAlpha = clamp(tm / 0.6, 0, 1);
    drawStatsPanel(ctx, MARGIN, top, pw, k, stats, fl);
    drawLeaderboard(ctx, W - MARGIN - pw, top, pw, k, stats, tm, fl);
    SIDE_PANELS.head = top - 14 * k;
    ctx.restore();
}

function panelHeader(ctx, x, y, w, k, text, fl) {
    ctx.fillStyle = 'rgba(200,200,210,0.79)';
    ctx.font = font(400, Math.max(Math.round(16 * k), fl));


    const tr = fitTrack(ctx, text, w, 6 * k, k);
    fitFont(ctx, text, w, tr);
    tracked(ctx, text, x, y, tr, 'left');
    ctx.fillStyle = 'rgba(200,200,210,0.16)';
    ctx.fillRect(x, y + 14 * k, w, 1);
}


function fitFloor(ctx, text, w, fl) {
    fitFont(ctx, text, w, 0);
    if (pxOf(ctx) < fl) ctx.font = ctx.font.replace(/\d+(?:\.\d+)?px/, fl + 'px');
}

function statRow(ctx, x, y, w, k, label, value, bright, fl) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(200,200,210,0.68)';
    ctx.font = font(300, Math.round(22 * k));
    const vw = ctx.measureText(value).width;
    ctx.font = font(300, Math.max(Math.round(17 * k), fl));
    fitFloor(ctx, label, w - vw - 12 * k, fl);
    ctx.fillText(label, x, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = bright ? '#e8e8f0' : 'rgba(225,225,235,0.78)';
    ctx.font = font(300, Math.round(22 * k));
    ctx.fillText(value, x + w, y);
    ctx.textAlign = 'left';
}

function drawStatsPanel(ctx, x, y, w, k, s, fl) {
    panelHeader(ctx, x, y, w, k, t('PLAYER STATS'), fl);
    const step = 42 * k;
    let yy = y + 58 * k;
    const dash = '—';

    statRow(ctx, x, yy, w, k, t('WINS'), String(s.wins), true, fl);
    yy += step;
    statRow(ctx, x, yy, w, k, t('LOSSES'), String(s.losses), false, fl);
    yy += step;
    statRow(ctx, x, yy, w, k, t('MATCHES'), String(s.matches), false, fl);
    yy += step;
    statRow(ctx, x, yy, w, k, t('WIN RATE'), s.matches ? `${Math.round(winRate(s) * 100)}%` : dash, true, fl);
    yy += step;
    statRow(ctx, x, yy, w, k, t('KILLS'), String(s.kills), false, fl);
    yy += step;
    statRow(ctx, x, yy, w, k, t('DEATHS'), String(s.deaths), false, fl);
    yy += step;
    statRow(ctx, x, yy, w, k, t('K / D'), s.kills || s.deaths ? fmtRatio(kdRatio(s)) : dash, true, fl);
    yy += step;
    statRow(ctx, x, yy, w, k, t('ROUNDS WON'), String(s.roundsWon), false, fl);
    yy += step;
    statRow(ctx, x, yy, w, k, t('BEST STREAK'), String(s.bestStreak), false, fl);
    yy += step;


    const fav = favouriteCard(s);
    ctx.fillStyle = 'rgba(200,200,210,0.16)';
    ctx.fillRect(x, yy - 18 * k, w, 1);
    ctx.fillStyle = 'rgba(200,200,210,0.68)';
    ctx.font = font(300, Math.max(Math.round(15 * k), fl));
    const favTr = fitTrack(ctx, t('FAVOURITE CARD'), w, 4 * k, k);
    fitFont(ctx, t('FAVOURITE CARD'), w, favTr);
    tracked(ctx, t('FAVOURITE CARD'), x, yy + 10 * k, favTr, 'left');
    ctx.fillStyle = fav ? '#e8e8f0' : 'rgba(225,225,235,0.73)';
    ctx.font = font(300, Math.round(26 * k));

    const favName = fav ? upper(t(fav.name)) : t('NONE YET');
    fitFloor(ctx, favName, w, fl);
    ctx.fillText(favName, x, yy + 46 * k);
    if (fav) {
        ctx.fillStyle = 'rgba(200,200,210,0.62)';
        ctx.font = font(300, Math.max(Math.round(15 * k), fl));
        const picked = t('PICKED {n}×', {
            n: fav.count
        });
        fitFloor(ctx, picked, w, fl);
        ctx.fillText(picked, x, yy + 72 * k);
    }
}

function fitText(ctx, text, w) {
    if (ctx.measureText(text).width <= w) return text;
    let s = text;
    while (s.length > 1 && ctx.measureText(s + '…').width > w) s = s.slice(0, -1);
    return s + '…';
}

function drawLeaderboard(ctx, x, y, w, k, s, tm, fl) {
    panelHeader(ctx, x, y, w, k, t('WINS LEADERBOARD'), fl);
    const wins = s.wins | 0;
    pollLeaderboard(wins);
    const lb = leaderboard();
    let me = t('YOU');
    try {
        me = t('YOU · {name}', {
            name: upper(getName())
        });
    } catch (e) {}


    let myAv = '',
        myCol = '';
    try {
        myAv = getAvatar();
        myCol = colourCss(getColour());
    } catch (e) {}

    const step = 36 * k;
    let yy = y + 56 * k;
    if (!lb) {

        ctx.fillStyle = 'rgba(200,200,210,0.55)';
        ctx.font = font(300, Math.max(Math.round(17 * k), fl));
        const wait = leaderboardDown() ? t('OFFLINE') : t('LOADING…');
        fitFloor(ctx, wait, w, fl);
        ctx.fillText(wait, x, yy);
        yy += step * 1.4;
        lbRow(ctx, x, yy, w, k, '—', me, wins, true, tm, myAv, myCol, fl);
        return;
    }

    const rank = lb.you ? lb.you.rank : (lb.rank || lb.top.length + 1);
    const myWins = lb.you ? lb.you.wins : wins;
    let shown = false;
    for (let i = 0; i < lb.top.length; i++) {
        const r = i + 1;
        if (r === rank && lb.you) {
            lbRow(ctx, x, yy, w, k, r, me, myWins, true, tm, myAv, myCol, fl);
            shown = true;
        } else lbRow(ctx, x, yy, w, k, r, upper(String(lb.top[i].n || '')), lb.top[i].w | 0, false, tm, lb.top[i].av || '', '', fl);
        yy += step;
    }
    if (!lb.top.length) {
        ctx.fillStyle = 'rgba(200,200,210,0.55)';
        ctx.font = font(300, Math.max(Math.round(17 * k), fl));

        const msg = t('WIN A MATCH TO GET ON THE BOARD');
        fitFloor(ctx, msg, w, fl);
        const two = ctx.measureText(msg).width > w ? splitName(ctx, msg, w) : null;
        if (two) {
            ctx.fillText(two[0], x, yy);
            yy += Math.round(pxOf(ctx) * 1.3);
            ctx.fillText(two[1], x, yy);
        } else ctx.fillText(msg, x, yy);
        yy += step;
    }
    if (!shown) {
        if (rank > lb.top.length + 1) {
            ctx.fillStyle = 'rgba(200,200,210,0.55)';
            ctx.font = font(300, Math.round(18 * k));
            ctx.textAlign = 'center';
            ctx.fillText('·  ·  ·', x + w / 2, yy - 6 * k);
            ctx.textAlign = 'left';
            yy += step * 0.7;
        }
        lbRow(ctx, x, yy, w, k, rank, me, myWins, true, tm, myAv, myCol, fl);
    }
}

function lbRow(ctx, x, y, w, k, rank, name, wins, you, tm, av, colour, fl) {
    if (you) {
        ctx.fillStyle = 'rgba(232,232,240,1)';
        const prev = ctx.globalAlpha;
        ctx.globalAlpha = prev * (0.07 + 0.03 * Math.sin(tm * 2.2));
        ctx.fillRect(x - 10 * k, y - 25 * k, w + 20 * k, 34 * k);
        ctx.globalAlpha = prev;
    }
    const label = rank === '—' ? '#—' : `#${rank}`;
    ctx.textAlign = 'left';
    ctx.font = font(300, Math.max(Math.round(17 * k), fl));
    ctx.fillStyle = you ? 'rgba(232,232,240,0.85)' :
        rank <= 3 ? 'rgba(232,232,240,0.62)' : 'rgba(200,200,210,0.64)';
    ctx.fillText(label, x, y);
    const picR = 11 * k;
    const picX = x + Math.max(56 * k, ctx.measureText(label).width + 14 * k) + picR;
    drawUserPic(ctx, av, picX, y - 7 * k, picR, colour);
    const nameX = picX + picR + 10 * k;
    const room = x + w - 64 * k - nameX;
    ctx.font = font(you ? 400 : 300, Math.round(19 * k));
    ctx.fillStyle = you ? '#e8e8f0' : 'rgba(225,225,235,0.70)';


    const nm = you && ctx.measureText(name).width > room ? t('YOU') : name;
    ctx.fillText(fitText(ctx, nm, room), nameX, y);
    ctx.textAlign = 'right';
    ctx.font = font(300, Math.round(20 * k));
    ctx.fillStyle = you ? '#e8e8f0' : 'rgba(225,225,235,0.78)';
    ctx.fillText(String(wins), x + w, y);
    ctx.textAlign = 'left';
}





function drawMapName(ctx, W, game, m) {
    const map = game.map;
    if (!map) return;
    const tr = map.transition;

    const k = tr ? clamp(tr.t / (tr.dur || 0.7), 0, 1) : 1;
    const a = map.ready ? clamp(1 - (m ? m.timer / 0.35 : 1), 0, 1) * 0.35 : 0.10 + k * 0.35;
    if (a <= 0.02) return;
    ctx.globalAlpha = a;
    ctx.fillStyle = INK;
    ctx.font = font(200, 26);
    tracked(ctx, t(String(map.name || '')), W / 2, 140, 11);
    ctx.globalAlpha = 1;
}






function drawBattleClock(ctx, W, game, m, y) {
    const ft = m.fightT;
    if (!(ft > 0) || !(m.meta && m.meta.maxPlayers > 0) || m.sandbox) return;
    const pre = BATTLE_OVERTIME - ft;
    if (pre > 10) return;
    const live = pre <= 0;
    const n = Math.max(0, Math.ceil(live ? BATTLE_LIMIT - ft : pre));
    const text = live ? t('OVERTIME  ·  DOUBLE DAMAGE  ·  {n}', {
        n
    }) : t('OVERTIME IN {n}', {
        n
    });
    const tm = (game.hud && game.hud.t) || 0;
    ctx.save();
    ctx.globalAlpha = live ? 0.78 + 0.22 * Math.sin(tm * 6) : 0.6;
    ctx.fillStyle = live ? '#ff6a5a' : 'rgba(220,220,230,0.9)';
    ctx.font = font(live ? 400 : 300, 22);
    fitFont(ctx, text, W - 80, 8);
    tracked(ctx, text, W / 2, y, 8);
    ctx.restore();
}

function drawRoundBeat(ctx, W, H, m) {
    if (!m) return;

    const a = clamp(m.timer / 1.4, 0, 1);
    ctx.globalAlpha = 0.30 + 0.35 * (1 - a);
    if (m.meta) {

        const g = m.game;
        const winP = g && g.players && m.lastKillWinner >= 0 ? g.players[m.lastKillWinner] : null;
        ctx.fillStyle = (winP && winP.colour) || TEAM[m.lastKillWinner] || INK;
        ctx.font = font(200, 30);

        const ppr = Math.max(1, m.ppr | 0);
        const battle = ppr > 1 && !!m.battleOnly;
        const who = upper(String((winP && winP.name) || t('PLAYER {n}', {
            n: m.lastKillWinner + 1
        })));
        const label = m.lastKillWinner < 0 ? t('DRAW') :
            battle ? t('{who} TAKES A BATTLE', {
                who
            }) : t('{who} TAKES THE ROUND', {
                who
            });
        fitFont(ctx, label, W - 80, 12);
        tracked(ctx, label, W / 2, H * 0.30, 12);
        ctx.font = font(300, 19);
        ctx.fillStyle = 'rgba(200,200,210,0.84)';
        const sub = battle ? t('BATTLE {n} / {of}', {
                n: Math.min(m.battleWin | 0, ppr),
                of: ppr
            }) :
            m.suddenDeath ? t('SUDDEN DEATH') :
            m.firstTo ? t('ROUND {n} · FIRST TO {of}', {
                n: m.roundsPlayed | 0,
                of: m.firstTo
            }) :
            t('ROUND {n} / {of}', {
                n: Math.min(m.roundsPlayed, m.roundsTotal),
                of: m.roundsTotal
            });
        tracked(ctx, sub, W / 2, H * 0.30 + 42, 8);
    } else {
        if (m.lastKillWinner < 0) {
            ctx.globalAlpha = 1;
            return;
        }
        ctx.fillStyle = TEAM[m.lastKillWinner] || INK;
        ctx.font = font(200, 30);
        tracked(ctx, m.pending === 'respawn' ? t('HALF POINT') : t('POINT'), W / 2, H * 0.30, 12);
    }
    ctx.globalAlpha = 1;
}


function drawQuitBanner(ctx, W, m, game, tm) {
    const q = m.rageQuit;
    const net = game && game.online && game.net && game.net.playing ? game.net : null;
    const me = net ? net.slot : 0;
    const mine = m.winner === me;
    const k = clamp((game._endT || 0) / 0.35, 0, 1);
    const text = q.reason === 'afk' ? t('{name} WAS REMOVED (AFK)', {
        name: q.name
    }) : t('{name} LEFT THE MATCH', {
        name: q.name
    });
    const sub = mine ? t('FORFEIT WIN  ·  DOUBLE XP') : t('FORFEIT');
    ctx.save();
    ctx.globalAlpha = k;
    ctx.font = font(400, 34);
    let tw = 0;
    for (const ch of glyphs(text)) tw += ctx.measureText(ch).width + 8;
    const w = Math.max(560, tw + 90),
        h = 92,
        y = 34;
    ctx.fillStyle = 'rgba(226,86,74,0.16)';
    ctx.fillRect(W / 2 - w / 2, y, w, h);
    ctx.fillStyle = '#e2564a';
    ctx.fillRect(W / 2 - w / 2, y, w, 3);
    ctx.fillRect(W / 2 - w / 2, y + h - 3, w, 3);
    ctx.fillStyle = '#ff8a7a';
    tracked(ctx, text, W / 2, y + 44, 8, 'center', (i) => ({
        dx: Math.sin(tm * 30 + i) * (k < 1 ? 3 : 0.6)
    }));
    ctx.fillStyle = mine ? '#ffd166' : 'rgba(232,232,240,0.8)';
    ctx.font = font(400, 19);
    tracked(ctx, sub, W / 2, y + 76, 8);
    ctx.restore();
}

function drawPaused(ctx, W, H, tm) {
    ctx.fillStyle = 'rgba(7,7,11,0.66)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = INK;
    ctx.font = font(200, 76);
    fitFont(ctx, t('PAUSED'), W - 80, 20);
    tracked(ctx, t('PAUSED'), W / 2, H * 0.47, 20);
    ctx.globalAlpha = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(tm * 2.4));
    ctx.font = font(300, 21);
    fitFont(ctx, hintFor('resume'), W - 80, 7);
    tracked(ctx, hintFor('resume'), W / 2, H * 0.47 + 74, 7);
    ctx.globalAlpha = 1;
}














const END_D = {
    cx: 250,
    w: 1300,
    k: 1,
    showDX: -700,
    showS: 1.15,
    showRX: 150,
    showFY: 0.74,
    titleY: 138,
    titleSize: 84,
    scoreDX: 58,
    scoreDY: 58,
    cardsDY: 96,
    rowGap: 80,
    stTitleY: 104,
    stTitleSize: 60,
    stRowH: 34,
    stY0: 52,
    stGap: 36,
    stNum: 22,
    stName: 24,
    stDot: 9,
    stDotDY: 8,
    stColW: 300,
    stDotDX: 38,
    stNameDX: 66,
    rmTitleY: 210,
    rmTitleSize: 84,
    rmScoreDX: 58,
    rmScoreDY: 58,
    rmRowGap: 168,
    quitTop: 104,
};
const END_C = {
    cx: 120,
    w: 1300,
    k: 0.75,
    showDX: -520,
    showS: 0.86,
    showRX: 112,
    showFY: 0.80,
    titleY: 96,
    titleSize: 62,
    scoreDX: 44,
    scoreDY: 46,
    cardsDY: 72,
    rowGap: 44,
    stTitleY: 76,
    stTitleSize: 46,
    stRowH: 24,
    stY0: 34,
    stGap: 26,
    stNum: 17,
    stName: 18,
    stDot: 7,
    stDotDY: 6,
    stColW: 232,
    stDotDX: 30,
    stNameDX: 52,
    rmTitleY: 150,
    rmTitleSize: 62,
    rmScoreDX: 44,
    rmScoreDY: 46,
    rmRowGap: 120,
    quitTop: 76,
};
const END_W = END_D.w;

let endL = END_D,
    endK = 0;






function endFit(game) {

    const W = frameOf(game).w;
    if (!(W < 1920)) {
        endL = END_D;
        return endL;
    }
    const K = (W || 1280) / 1280;
    if (endK !== K) {
        endK = K;
        endL = {};
        for (const key in END_C) endL[key] = key === 'showFY' ? END_C[key] : END_C[key] * K;
    }
    return endL;
}







function winnerWho(game, win) {
    const seats = ((game && game.players) || []).filter(Boolean).length;
    const net = game && game.online && seats === 2 ? game.net : null;
    const mem = net && Array.isArray(net.members) ? net.members.find((x) => (x.slot | 0) === win) : null;
    const p = net ? game.players[win] : null;
    const name = (mem && mem.name) || (p && p.name) || '';
    return name ? upper(String(name)) : t('PLAYER {n}', {
        n: win + 1
    });
}






function titleRoom(W, CX) {
    return 2 * Math.min(CX, W - CX) - 80;
}






function standingsTitle(game, m, st) {
    const players = (game && game.players) || [];
    const wp = players[m && m.winner >= 0 ? m.winner : st[0].slot | 0];
    if (m && m.meta && m.meta.mode === 'teams' && wp && wp.team != null) {
        const names = st.filter((r) => {
                const p = players[r.slot | 0];
                return p && p.team === wp.team;
            })
            .map((r) => upper(String(r.name)));
        if (names.length > 1) {
            const who = names.length === 2 ? `${names[0]} & ${names[1]}` : `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
            return t('{who} WIN', {
                who
            });
        }
    }
    return t('{who} WINS', {
        who: upper(String(st[0].name))
    });
}






function drawRematchPanel(ctx, W, H, m, tm, game) {
    const E = endFit(game);
    const CX = W / 2 + E.cx;
    const W2 = CX * 2;
    let top = 0;
    if (m.rageQuit) {
        drawQuitBanner(ctx, W2, m, game, tm);
        top = E.quitTop;
    }

    const st = m.meta && Array.isArray(m.standings) && m.standings.length ? m.standings : null;
    const titleY = E.rmTitleY + top;
    const win = m.winner >= 0 ? m.winner : 0;
    const winP = (game.players || [])[st ? st[0].slot | 0 : win];
    ctx.fillStyle = (st && st[0].colour) || (winP && winP.colour) || TEAM[win] || INK;
    ctx.font = font(200, E.rmTitleSize);
    const title = st ? standingsTitle(game, m, st) : t('{who} WINS', {
        who: winnerWho(game, win)
    });
    fitFont(ctx, title, titleRoom(W, CX), 20);
    tracked(ctx, title, CX, titleY, 20, 'center',
        (i) => ({
            dy: Math.sin(tm * 2.2 + i * 0.4) * 2.5
        }));


    if (!st) {
        const pts = m.points || [0, 0];
        ctx.font = font(300, E.rmTitleSize * (38 / 84));
        ctx.fillStyle = TEAM[0];
        tracked(ctx, String(pts[0] | 0), CX - E.rmScoreDX, titleY + E.rmScoreDY, 4, 'right');
        ctx.fillStyle = 'rgba(200,200,210,0.6)';
        tracked(ctx, '—', CX, titleY + E.rmScoreDY - 2, 0, 'center');
        ctx.fillStyle = TEAM[1];
        tracked(ctx, String(pts[1] | 0), CX + E.rmScoreDX, titleY + E.rmScoreDY, 4, 'left');
    }

    const net = game && game.net;
    const r = (net && net.rematch) || {
        n: 0,
        of: 0,
        sent: false
    };
    const waiting = !!r.sent;
    const rowY = titleY + E.rmRowGap;
    drawItems(ctx, W2, rowY, [{
            label: waiting ? t('WAITING…') : t('REMATCH'),
            dim: waiting
        },
        t('LEAVE'),
    ], m.endSel | 0, tm, 'matchend');


    const secs = Math.max(0, Math.ceil(m.rematchT || 0));
    let line;
    if (waiting) line = r.of > 2 ? t('READY {n} / {of}     {secs}', {
        n: r.n,
        of: r.of,
        secs
    }) : t('WAITING FOR YOUR OPPONENT     {secs}', {
        secs
    });
    else line = t('PLAY THE SAME PLAYERS AGAIN     {secs}', {
        secs
    });
    hint(ctx, W2, rowY + 50, line, tm);
    endFootY = Math.max(rowY + 62, H * E.showFY + 50);
}






function endRow(game, m, tm) {
    const shop = endShopOn(game);
    const first = firstMatchEnd(m);



    const word = endPartyLike(game) ? t('TO THE PARTY') : endRoomOn(game) ? t('BACK TO ROOM') : first ? t('PLAY A MATCH') : t('PLAY AGAIN');
    const out = first ? t('LEAVE') : t('MENU');
    const row = shop ? [word, getCardsItem(game, m, tm), out] : [word, out];


    const dbl = first ? null : doubleItem(game);
    if (!dbl) return row;
    return [row[0], dbl, ...row.slice(1).map((it, i) => (typeof it === 'string' ? {
        label: it,
        hitIdx: i + 1
    } : { ...it,
        hitIdx: i + 1
    }))];
}











function doubleItem(game) {
    const aw = game && game.award;
    if (!aw || !aw.a) return null;
    let st = 'ready';
    try {
        if (!adDoubleOn(game, aw)) return null;
        st = adDoubleState(aw);
    } catch (e) {
        return null;
    }
    const revealing = typeof aw.revealing === 'function' && aw.revealing();
    if (st === 'done') return {
        label: t('DOUBLED'),
        tint: '99,217,138',
        dbl: true,
        noHit: true
    };
    if (st === 'pending') return {
        label: t('LOADING…'),
        dim: true,
        dbl: true,
        noHit: true
    };
    return {
        label: t('▶ +{n} COINS', {
            n: Math.max(0, aw.a.coinsGained | 0)
        }),
        tint: '242,196,67',
        dim: st === 'blocked' || revealing,
        dbl: true,
        hitId: 'enddbl',
        hitIdx: 0,
        noHit: revealing,
    };
}


function endPartyLike(game) {
    try {
        return endPartyOn(game);
    } catch (e) {
        return false;
    }
}









function getCardsItem(game, m, tm) {
    const it = {
        label: t('GET CARDS'),
        icon: PACK_ICON,
        note: '',
        noteA: 0,
        glow: 0,
        glowA: 0
    };
    if (!m) return it;
    let g;
    try {
        g = endGuide(game, m);
    } catch (e) {
        return it;
    }
    const aw = game && game.award;
    if (aw && typeof aw.revealing === 'function' && aw.revealing()) return it;
    if (g.litAt < 0) g.litAt = tm;
    const a = clamp((tm - g.litAt) / 0.45, 0, 1);
    it.note = packNote(g.n);
    it.noteA = a;
    if (g.on) {
        it.glow = g.lvl;
        it.glowA = a;
    }
    return it;
}





const ICON_O = {
    mark: false
};
const PACK_ICON = {
    ratio: PACK_W / PACK_H,
    get h() {
        return uiCompact() ? 30 : 40;
    },
    draw(ctx, x, y, w, h, tm, glow) {
        const c = tm % 2.2;
        const hop = glow >= 2 && c < 0.38 ? Math.sin((c / 0.38) * Math.PI) * h * 0.16 : 0;
        ctx.translate(x + w / 2, y + h / 2 - hop);
        ctx.rotate(-0.12);
        drawPackArt(ctx, -w / 2, -h / 2, w, h, 'basic', tm, ICON_O);
    },
};








function drawMatchEnd(ctx, W, H, m, tm, game) {
    ctx.fillStyle = 'rgba(7,7,11,0.80)';
    ctx.fillRect(0, 0, W, H);
    const fr = frameOf(game);
    const dy = H > fr.h ? Math.round(fr.y) : 0;
    if (dy > 0) {
        ctx.save();
        ctx.translate(0, dy);
        shiftHits(0, dy);
    }
    try {
        drawMatchEndIn(ctx, W, H - 2 * dy, m, tm, game);
    } finally {
        if (dy > 0) {
            shiftHits(0, 0);
            ctx.restore();
            if (endFootY > 0) endFootY += dy;
            const da = game && game.endDblAt;
            if (da) {
                da.y += dy;
                da.top += dy;
            }
            const k = game && game.endKick;
            if (k) {
                k.y0 += dy;
                k.y1 += dy;
            }
        }
    }


    if (!(m && m.endPhase === 'rematch')) {
        try {
            drawPack(ctx, W, H, game, tm);
        } catch (e) {}
    }
}

function drawMatchEndIn(ctx, W, H, m, tm, game) {


    if (game) game.endKick = null;
    try {
        drawWinnerShowcase(ctx, W, H, m, game);
    } catch (e) {}




    try {
        const sf = game.safe || {};
        const E = endFit(game);
        const CX = W / 2 + E.cx;
        const colLeft = CX - (END_W * E.k) / 2;
        drawMatchBox(ctx, game, 24 + (sf.left || 0), 132 + (sf.top || 0), 'end', Math.min(colLeft - 16, CX - titleRoom(W, CX) / 2 - 12));
    } catch (e) {}
    if (m && m.endPhase === 'rematch') {
        drawRematchPanel(ctx, W, H, m, tm, game);
        return;
    }
    const award = game && game.award && game.award.a ? game.award : null;

    const sel = m ? (m.endDbl ? -1 : m.endSel | 0) : 0;


    if (!award) {
        if (m && m.rageQuit) drawQuitBanner(ctx, W, m, game, tm);
        const win = m && m.winner >= 0 ? m.winner : 0;
        ctx.fillStyle = TEAM[win] || INK;
        ctx.font = font(200, 92);
        const title = t('{who} WINS', {
            who: winnerWho(game, win)
        });
        fitFont(ctx, title, W - 80, 20);
        tracked(ctx, title, W / 2, H * 0.45, 20, 'center',
            (i) => ({
                dy: Math.sin(tm * 2.2 + i * 0.4) * 2.5
            }));
        drawItems(ctx, W, H * 0.45 + 120, endRow(game, m, tm), sel, tm, 'matchend');
        if (!(endPartyLike(game) && drawEndParty(ctx, W / 2, H * 0.45 + 184, game, Math.min(640, W - 80)))) {
            hint(ctx, W, H * 0.45 + 184, hintFor('choose'), tm);
        }
        endFootY = Math.max(H * 0.45 + 196, H * endFit(game).showFY + 50);
        return;
    }

    const E = endFit(game);
    const CX = W / 2 + E.cx;
    const W2 = CX * 2;
    let top = 0;
    if (m && m.rageQuit) {
        drawQuitBanner(ctx, W2, m, game, tm);
        top = E.quitTop;
    }

    let cardsY;
    if (m && m.meta && Array.isArray(m.standings) && m.standings.length) {

        const st = m.standings;
        const titleY = E.stTitleY + top;
        ctx.fillStyle = st[0].colour || INK;
        ctx.font = font(200, E.stTitleSize);
        const title = standingsTitle(game, m, st);
        fitFont(ctx, title, titleRoom(W, CX), 16);
        tracked(ctx, title, CX, titleY, 16, 'center',
            (i) => ({
                dy: Math.sin(tm * 2.2 + i * 0.4) * 2.5
            }));
        const rows = Math.min(st.length, 6);
        const rowH = E.stRowH,
            y0 = titleY + E.stY0;
        for (let i = 0; i < rows; i++) {
            const r = st[i];
            const y = y0 + i * rowH;
            ctx.globalAlpha = i === 0 ? 1 : 0.8;
            ctx.fillStyle = 'rgba(200,200,210,0.8)';
            ctx.font = font(300, E.stNum);
            ctx.textAlign = 'right';
            ctx.fillText(`${i + 1}`, CX - E.stColW, y);

            drawUserPic(ctx, r.av || '', CX - E.stColW + E.stDotDX, y - E.stDotDY, E.stDot + 4, r.colour || INK);
            ctx.fillStyle = i === 0 ? '#e8e8f0' : INK;
            ctx.font = font(i === 0 ? 400 : 300, E.stName);
            ctx.textAlign = 'left';
            ctx.fillText(upper(String(r.name)), CX - E.stColW + E.stNameDX, y);
            ctx.textAlign = 'right';
            ctx.fillStyle = r.colour || INK;
            ctx.font = font(400, E.stName);
            ctx.fillText(String(r.points), CX + E.stColW, y);
            ctx.textAlign = 'left';
        }
        ctx.globalAlpha = 1;
        cardsY = y0 + (rows - 1) * rowH + E.stGap;
    } else {
        const win = m && m.winner >= 0 ? m.winner : 0;
        const titleY = E.titleY + top;

        const s = award.s || {};
        if (s.online) {
            ctx.fillStyle = s.won ? '#ffd166' : 'rgba(226,120,110,0.95)';
            const kpx = Math.max(E.titleSize * (18 / 84), floorPx(game, 0, 9));
            ctx.font = font(500, kpx);
            const ky = titleY - E.titleSize;
            const kw = tracked(ctx, s.won ? t('VICTORY') : t('DEFEAT'), CX, ky, 14);
            if (game) game.endKick = {
                x0: CX - kw / 2,
                x1: CX + kw / 2,
                y0: ky - Math.round(kpx * 0.75),
                y1: ky
            };
        }
        ctx.fillStyle = TEAM[win] || INK;
        ctx.font = font(200, E.titleSize);
        const title = t('{who} WINS', {
            who: winnerWho(game, win)
        });
        fitFont(ctx, title, titleRoom(W, CX), 20);
        tracked(ctx, title, CX, titleY, 20, 'center',
            (i) => ({
                dy: Math.sin(tm * 2.2 + i * 0.4) * 2.5
            }));

        const pts = (m && m.points) || [0, 0];
        ctx.font = font(300, E.titleSize * (38 / 84));
        ctx.fillStyle = TEAM[0];
        tracked(ctx, String(pts[0] | 0), CX - E.scoreDX, titleY + E.scoreDY, 4, 'right');
        ctx.fillStyle = 'rgba(200,200,210,0.6)';
        tracked(ctx, '—', CX, titleY + E.scoreDY - 2, 0, 'center');
        ctx.fillStyle = TEAM[1];
        tracked(ctx, String(pts[1] | 0), CX + E.scoreDX, titleY + E.scoreDY, 4, 'left');
        cardsY = titleY + E.cardsDY;
    }


    const first = firstMatchEnd(m);
    const cards = first ? (c, box) => drawFirstSummary(c, box, award, game, tm) :
        (c, box) => drawRewards(c, box, award, game);
    let bottom;
    if (E.k === 1) {
        bottom = cards(ctx, {
            x: CX - END_W / 2,
            y: cardsY,
            w: END_W
        });
    } else {

        ctx.save();
        ctx.translate(CX, cardsY);
        ctx.scale(E.k, E.k);
        const h = cards(ctx, {
            x: -END_W / 2,
            y: 0,
            w: END_W,
            view: {
                x: CX,
                y: cardsY,
                k: E.k
            }
        });
        ctx.restore();
        bottom = cardsY + h * E.k;
    }

    const rowY = bottom + E.rowGap;


    const revealing = award.revealing && award.revealing();

    const held = revealing && award.a && award.a.hold > 0;
    const row = endRow(game, m, tm);

    const di = row.findIndex((it) => it && it.dbl);
    const at = di < 0 ? sel : m && m.endDbl ? di : sel >= di ? sel + 1 : sel;
    const shown = held ? row.map((it) => (typeof it === 'string' ? {
        label: it,
        dim: true
    } : { ...it,
        dim: true,
        glow: 0
    })) : row;
    drawItems(ctx, W2, rowY, shown, held ? -1 : at, tm, 'matchend', 2 * (W - CX) - 80);


    const dd = di >= 0 && shown[di].drawn;
    if (game) game.endDblAt = dd ? {
        x: dd.cx,
        y: dd.base - 5,
        top: dd.y
    } : null;

    const chip = !revealing && endPartyLike(game) && drawEndParty(ctx, W2 / 2, rowY + 50, game, Math.min(640, 2 * (W - CX) - 80));

    let hintB = rowY + 62;



    let boxLow = rowY + 14;
    for (const it of shown)
        if (it && it.drawn) boxLow = Math.max(boxLow, it.drawn.y + it.drawn.h + (it.glow ? 16 : 0));
    const hintY = Math.max(rowY + 50, boxLow + 10 + Math.ceil(Math.max(19, phoneFloor(10)) * 0.74));
    if (!chip) hintB = hint(ctx, W2, hintY, held ? '' : revealing ? hintFor('pickSkip') :
        m && m.endAuto > 0 && endRoomOn(game) ? t('BACK TO ROOM IN {n}     {hint}', {
            n: Math.ceil(m.endAuto),
            hint: hintFor('choose')
        }) :
        m && m.endAuto > 0 ? t('PLAY AGAIN IN {n}     {hint}', {
            n: Math.ceil(m.endAuto),
            hint: hintFor('choose')
        }) :
        hintFor('choose'), tm);



    let foot = Math.max(chip ? chip.y + chip.h + 4 : Math.max(rowY + 62, hintB + 4), H * E.showFY + 50);


    const dy = Math.max(rowY + 118, chip ? 0 : Math.ceil(hintB) + 56);
    if (!first && dy + 58 <= H - 14) {
        drawDailies(ctx, CX, dy, tm, game);
        foot = Math.max(foot, dy + 58);
    }
    endFootY = foot;
}






function drawWinnerShowcase(ctx, W, H, m, game) {
    if (!m) return;
    const rdt = (game.time && game.time.realDt) || 0;
    game._endT = (game._endT || 0) + rdt;
    let slot = typeof m.winner === 'number' ? m.winner : -1;
    if (m.meta && Array.isArray(m.standings) && m.standings.length) slot = m.standings[0].slot | 0;
    if (slot < 0) return;
    const p = (game.players || [])[slot];
    const online = !!(game.online && game.net && game.net.playing);
    let id = 'wave';
    if (online) {
        const prof = game.versus && game.versus.profiles[slot];
        if (prof && prof.cos && prof.cos.emWin) id = prof.cos.emWin;
    } else if (slot === 0) {
        id = equipped().emWin;
    }
    const em = getEmote(id);
    const colour = (p && p.colour) || TEAM[slot] || '#e8e8f0';
    const et = game._endT - 0.5;
    const E = endFit(game);
    const x = W / 2 + E.showDX,
        footY = H * E.showFY;
    const gr = E.showRX * 2;
    const a = clamp(game._endT / 0.5, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(x, footY - gr * 0.57, 10, x, footY - gr * 0.47, gr);
    g.addColorStop(0, 'rgba(255,233,168,0.16)');
    g.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - gr, footY - gr * 1.57, gr * 2, gr * 1.73);
    ctx.strokeStyle = 'rgba(255,233,168,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, footY + 10, E.showRX, E.showRX * (20 / 150), 0, 0, Math.PI * 2);
    ctx.stroke();
    const cyc = em ? em.dur + 1.2 : 1;
    drawAvatar(ctx, x, footY, E.showS, colour, {
        t: game._endT,
        seed: slot * 17 + 1,
        cos: loadoutFor(game, slot),
        emote: em && et > 0 ? em : null,
        emoteT: et > 0 ? et % cyc : 0,
    });
    ctx.restore();
}





export {
    coinIcon
};





export function _drawMatchEnd(ctx, W, H, m, tm, game) {
    drawMatchEnd(ctx, W, H, m, tm, game);
}


export function _endRow(game, m) {
    return endRow(game, m, 0);
}


export function resetXpStrip() {
    resetDock();
}

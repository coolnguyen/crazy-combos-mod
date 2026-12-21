/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









import {
    mulberry32
} from '../shared.js';
import {
    addHit,
    clickIdx,
    hoverMovedIdx,
    markField,
    shiftHits
} from './pointer.js';
import {
    uiCompact,
    isTouch
} from './device.js';
import {
    hintFor
} from './hints.js';
import {
    CUSTOM_MOD_KEYS,
    modById,
    modsClash
} from './modifiers.js';
import {
    WIN_FIRST,
    FIRST_DEFAULT,
    roundsRange,
    clampRounds,
    longestMatch
} from './winrule.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    t as tr,
    N_,
    upper,
    currentLang,
    isCJK
} from '../i18n.js';
import {
    hint,
    controlPairs
} from './uitheme.js';
import {
    localRoomName
} from './serverstrings.js';
import {
    getName
} from './identity.js';
import {
    adTopUnder
} from './adtop.js';





const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const font = (weight, size) => `${weight} ${size}px ${FONT}`;

const BG = '#07070a';
const INK = '#e8e8f0';
const INK_DIM = 'rgba(200,200,210,0.62)';
const INK_MID = 'rgba(200,200,210,0.80)';
const INK_FAINT = 'rgba(200,200,210,0.44)';
const HAIR = 'rgba(200,200,210,0.10)';
const ACCENT = '#4de3dc';
const ACCENT_SOFT = 'rgba(77,227,220,0.10)';
const ACCENT_LINE = 'rgba(77,227,220,0.55)';
const WARN = '#ffb03c';






let W = 1920;
let H = 1080;




let FLOOR = 9;
const P = (base) => Math.max(base, FLOOR);



function tracked(ctx, text, x, y, tracking, align) {
    const s = glyphs(text);
    let total = 0;
    for (let i = 0; i < s.length; i++) total += charW(ctx, s[i]) + tracking;
    total -= tracking;
    let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    const prevAlign = ctx.textAlign;
    ctx.textAlign = 'left';
    for (let i = 0; i < s.length; i++) {
        ctx.fillText(s[i], cx, y);
        cx += charW(ctx, s[i]) + tracking;
    }
    ctx.textAlign = prevAlign;
    return total;
}






function fit(ctx, text, weight, size, tracking, maxW, min) {
    const s = String(text);
    let sz = size,
        tk = tracking;
    ctx.font = font(weight, sz);
    const minSz = min != null ? Math.min(size, min) : Math.max(9, Math.round(size * 0.55));
    while (sz > minSz && maxW > 0) {
        let w = 0;
        for (let i = 0; i < s.length; i++) w += charW(ctx, s[i]) + tk;
        if (w - tk <= maxW) break;
        sz -= 1;
        tk = Math.max(0.5, tk * 0.9);
        ctx.font = font(weight, sz);
    }
    return tk;
}

function hairline(ctx, x0, x1, y, style) {
    ctx.strokeStyle = style || HAIR;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, y + 0.5);
    ctx.lineTo(x1, y + 0.5);
    ctx.stroke();
}





const DECO = []; {
    const rnd = mulberry32(0x6b_0b_5e_11);
    for (let i = 0; i < 46; i++) {
        const left = i % 2 === 0;
        DECO.push({
            x: left ? 120 + rnd() * 180 : W - 300 + rnd() * 180,
            y: 120 + rnd() * (H - 260),
            len: 8 + rnd() * 34,

            style: `rgba(200,200,210,${(0.03 + rnd() * 0.07).toFixed(3)})`,
        });
    }
}



const PULSE_N = 24;
const PULSE_ACCENT = [];
const PULSE_INK = [];
for (let i = 0; i < PULSE_N; i++) {
    const a = 0.16 + (i / (PULSE_N - 1)) * 0.84;
    PULSE_ACCENT.push(`rgba(77,227,220,${a.toFixed(3)})`);
    PULSE_INK.push(`rgba(232,232,240,${a.toFixed(3)})`);
}

function pulseIdx(t, speed) {
    const p = 0.5 + 0.5 * Math.sin(t * speed);
    const i = (p * (PULSE_N - 1)) | 0;
    return i < 0 ? 0 : i > PULSE_N - 1 ? PULSE_N - 1 : i;
}

function drawDeco(ctx) {
    ctx.lineWidth = 1;
    for (let i = 0; i < DECO.length; i++) {
        const d = DECO[i];
        ctx.strokeStyle = d.style;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y + 0.5);
        ctx.lineTo(d.x + d.len, d.y + 0.5);
        ctx.stroke();
    }
}





const REPEAT_DELAY = 0.40;
const REPEAT_RATE = 0.11;

function biggest(a, b) {
    return Math.abs(a) >= Math.abs(b) ? a : b;
}

function pad(game, i) {
    const inp = game && game.input;
    const ps = inp && inp.players;
    return (ps && ps[i]) || null;
}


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


function navY(st, game, dt) {
    const p0 = pad(game, 0),
        p1 = pad(game, 1);
    const v = biggest((p0 && p0.moveY) || 0, (p1 && p1.moveY) || 0);
    return axisStep(st.repY, v, dt);
}


function navX(st, game, dt) {
    const p0 = pad(game, 0),
        p1 = pad(game, 1);
    const v = biggest((p0 && p0.moveX) || 0, (p1 && p1.moveX) || 0);
    const s = axisStep(st.repX, v, dt);
    if (s) return s;
    if (Math.abs(v) >= 0.5) return 0;
    if ((p0 && p0.leftPressed) || (p1 && p1.leftPressed)) return -1;
    if ((p0 && p0.rightPressed) || (p1 && p1.rightPressed)) return 1;
    return 0;
}

function confirmEdge(game) {
    const p0 = pad(game, 0),
        p1 = pad(game, 1);
    return !!((p0 && p0.confirmPressed) || (p1 && p1.confirmPressed));
}

function dtOf(game) {
    const d = game && (game.dt != null ? game.dt : game.delta);
    return Math.min(0.05, Math.max(0.001, typeof d === 'number' && d > 0 ? d : 1 / 60));
}

function lerp(a, b, k) {
    return a + (b - a) * k;
}





const NO_ROOMS = [];

function netOf(game) {
    return (game && game.net) || null;
}

function roomsOf(game) {
    const net = netOf(game);
    if (!net) return NO_ROOMS;
    const rl = net.roomList;
    if (Array.isArray(rl)) return rl;
    if (rl && Array.isArray(rl.rooms)) return rl.rooms;
    return NO_ROOMS;
}

function requestList(game) {
    const net = netOf(game);
    try {
        if (net && net.listRooms) net.listRooms();
    } catch (e) {}
}

function goBack(game) {
    const net = netOf(game);
    if (!net) return;
    try {
        if (net.backToMenu) {
            net.backToMenu();
            return;
        }
        if (net.closeScreen) {
            net.closeScreen();
            return;
        }
        if (net.menu) {
            net.menu.screen = 'online';
            net.menu.sel = 0;
        }
    } catch (e) {}
}

function localName() {

    try {
        return getName();
    } catch (e) {
        return 'BLOB';
    }
}





function selectionBar(ctx, x0, x1, y, h, t) {



    if (isTouch()) return;
    ctx.fillStyle = ACCENT_SOFT;
    ctx.fillRect(x0, y, x1 - x0, h);
    ctx.fillStyle = PULSE_ACCENT[pulseIdx(t, 3.1)];
    ctx.fillRect(x0, y, 4, h);
}

function hintLine(ctx, y, text, t) {
    const s = tr(text);
    if (controlPairs(s)) {
        hint(ctx, W, y, s, t);
        return;
    }
    ctx.fillStyle = 'rgba(200,200,210,0.70)';
    const tk = fit(ctx, s, 300, P(19), 7, W - 80, FLOOR);
    ctx.globalAlpha = 0.72 + 0.28 * Math.sin(t * 3.2);
    tracked(ctx, s, W / 2, y, tk, 'center');
    ctx.globalAlpha = 1;
}






export function screenFrame(ctx, title, t) {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);
    drawDeco(ctx);
    ctx.fillStyle = INK;
    ctx.font = font(200, uiCompact() ? 46 : 54);
    tracked(ctx, title, W / 2, TITLE_Y, uiCompact() ? 14 : 18, 'center');
    hairline(ctx, W / 2 - 170, W / 2 + 170, TITLE_Y + 24, 'rgba(200,200,210,0.18)');
}







let TITLE_Y = 128;
let FOOT_STATUS_Y = 944;
let FOOT_PING_Y = 986;
let FOOT_HINT_Y = 1040;

const ping = {
    key: '',
    text: ''
};


function refreshPing(game) {
    const net = netOf(game);
    let key;
    if (!net) key = 'none';
    else if (net.status === 'connected') {
        key = 'c' + Math.max(1, Math.round(net.rtt || 0)) + ((net.server && net.server.label) || '');
    } else key = String(net.status || 'offline');
    key += currentLang();
    if (key === ping.key) return;
    ping.key = key;
    if (!net) ping.text = '';
    else if (net.status === 'connected') {
        const label = net.server && net.server.label ? tr(net.server.label) : tr('SERVER');
        ping.text = tr('{server}  ·  {ms} MS', {
            server: upper(label),
            ms: Math.max(1, Math.round(net.rtt || 0))
        });
    } else if (net.status === 'connecting') ping.text = tr('CONNECTING…');
    else ping.text = tr('OFFLINE');
}


function drawFooter(ctx, game, status, statusT, statusColor, hint, t, tight = false) {
    const net = netOf(game);



    const sy = tight ? FOOT_HINT_Y : FOOT_STATUS_Y;
    let said = false;
    if (statusT > 0 && status) {
        ctx.globalAlpha = Math.min(1, statusT / 0.5);
        ctx.fillStyle = statusColor;
        const tk = fit(ctx, status, 300, P(19), 6, W - 80, FLOOR);
        tracked(ctx, status, W / 2, sy, tk, 'center');
        ctx.globalAlpha = 1;
        said = true;
    } else if (net && net.message) {
        ctx.fillStyle = 'rgba(226,86,74,0.85)';

        const m = upper(tr(net.message));
        const tk = fit(ctx, m, 300, P(19), 5, W - 80, FLOOR);
        tracked(ctx, m, W / 2, sy, tk, 'center');
        said = true;
    }
    if (tight) {
        if (!said) hintLine(ctx, FOOT_HINT_Y, hint, t);
        return;
    }
    if (ping.text) {
        ctx.fillStyle = 'rgba(200,200,210,0.57)';
        ctx.font = font(300, P(17));
        tracked(ctx, ping.text, W / 2, FOOT_PING_Y, 4, 'center');
    }
    hintLine(ctx, FOOT_HINT_Y, hint, t);
}














let FRAME_DY = 0;






export function frameDy() {
    return FRAME_DY;
}

export function relayout(game) {
    const view = (game && game.view) || {
        w: 1920,
        h: 1080
    };
    W = view.w || 1920;
    H = view.h || 1080;
    const compact = uiCompact();
    const cs = game && game.res && typeof game.res.cssScale === 'number' && game.res.cssScale > 0 ? Math.min(1, game.res.cssScale) : 1;
    FLOOR = Math.ceil((9 + (isCJK() ? 1 : 0)) / cs);




    const sf = (game && game.safe) || {};
    const sx = Math.max(sf.left || 0, sf.right || 0);
    const half = FLOOR > 16 ? W / 2 - 40 - sx : Math.min(560, W / 2 - 40 - sx);
    LIST_X0 = W / 2 - half;
    LIST_X1 = W / 2 + half;
    CX0 = W / 2 - 520;
    CX1 = W / 2 + 520;
    const three = compact && CX1 - CX0 >= 3 * MOD_COL_W + 2 * MOD_COL_GAP;
    MOD_PER_COL = three ? 4 : 6;
    MOD_STEP = three ? 34 : 37;

    if (compact) {
        TITLE_Y = 86;
        HEADER_Y = 148;
        LIST_Y0 = 200;
        MAX_VISIBLE = 3;
        FOOT_STATUS_Y = H - 120;
        FOOT_PING_Y = H - 84;
        FOOT_HINT_Y = H - 34;
        ROOMNAME_LABEL_Y = 118;
        ROOMNAME_Y = 152;
        TOP_Y0 = 206;
    } else {
        TITLE_Y = 128;
        HEADER_Y = 190;
        LIST_Y0 = 252;
        MAX_VISIBLE = 6;
        FOOT_STATUS_Y = 944;
        FOOT_PING_Y = 986;
        FOOT_HINT_Y = 1040;
        ROOMNAME_LABEL_Y = 176;
        ROOMNAME_Y = 212;
        TOP_Y0 = 272;
    }


    const sb = sf.bottom || 0;
    FOOT_STATUS_Y -= sb;
    FOOT_PING_Y -= sb;
    FOOT_HINT_Y -= sb;





    const foot = adTopUnder(game, W / 2 - 360, W / 2 + 360);
    const dy = foot > 0 ? Math.max(0, Math.ceil(foot + (compact ? 46 : 54) - TITLE_Y)) : 0;
    FRAME_DY = dy;
    const lay = () => {
        LIST_BOTTOM = LIST_Y0 + (MAX_VISIBLE - 1) * ROW_H + ROW_BOX - ROW_TOP + 8;
        Y_CODE = LIST_BOTTOM + (compact ? 50 : 56);
        Y_REFRESH = Y_CODE + (compact ? 62 : 70);
        Y_BACK = Y_REFRESH + (compact ? 50 : 54);
    };
    lay();
    if (dy > 0) {
        const gap = FOOT_STATUS_Y - Y_BACK;
        TITLE_Y += dy;
        HEADER_Y += dy;
        LIST_Y0 += dy;
        ROOMNAME_LABEL_Y += dy;
        ROOMNAME_Y += dy;
        TOP_Y0 += dy;
        lay();
        while (MAX_VISIBLE > 2 && FOOT_STATUS_Y - Y_BACK < gap) {
            MAX_VISIBLE--;
            lay();
        }
    }
}






export function browseEditing() {
    return !!bs.editing;
}


export function browseDraft() {
    return bs.code || '';
}

function typedOf(game) {
    const tf = game && game.input && game.input.typedFrame;
    return Array.isArray(tf) ? tf : null;
}

function wheelOf(game) {
    const w = game && game.input && game.input.wheelFrame;
    return typeof w === 'number' && isFinite(w) ? w : 0;
}













let LIST_X0 = 400;
let LIST_X1 = 1520;
let HEADER_Y = 190;
let LIST_Y0 = 252;
const ROW_H = 74;
let MAX_VISIBLE = 6;
const ROW_TOP = 42;
const ROW_BOX = 70;
let LIST_BOTTOM = 0;
let Y_CODE = 0;
let Y_REFRESH = 0;
let Y_BACK = 0;
const REFRESH_EVERY = 4.0;
const CODE_LEN = 4;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const WHEEL_STEP = 50;

const HINT_BROWSE = () => hintFor('browse');
const HINT_BROWSE_CODE = () => hintFor('browseCode');
const HINT_BROWSE_ROW = () => hintFor('browseRow');
const HINT_CODE_EDIT = () => hintFor('typeCodeGo');
const HINT_CODE_EMPTY = () => hintFor('typeCodeNew');

const bs = {
    sel: 0,
    scroll: 0,
    selY: LIST_Y0,
    t: 0,
    since: 0,
    code: '',
    editing: false,
    status: '',
    statusT: 0,
    lastMsg: null,
    wheelAcc: 0,
    repX: {
        dir: 0,
        timer: 0
    },
    repY: {
        dir: 0,
        timer: 0
    },
    rows: 3,
    nRooms: 0,
    cache: [],
    cacheKey: '',
    countKey: '',
    countText: '—',
};

function browseRowY(i) {
    if (i < bs.nRooms) return LIST_Y0 + (i - bs.scroll) * ROW_H;
    const k = i - bs.nRooms;
    return k === 0 ? Y_CODE : k === 1 ? Y_REFRESH : Y_BACK;
}

function modLetters(mods) {
    if (!mods) return '';
    let s = '';
    for (let i = 0; i < MOD_KEYS.length; i++)
        if (mods[MOD_KEYS[i]]) s += MOD_LETTER[i];
    return s;
}



function rebuildCache(rooms) {
    let key = rooms.length + currentLang();
    for (let i = 0; i < rooms.length; i++) {
        const r = rooms[i] || {};
        key += '|' + r.code + ':' + r.count + '/' + r.max + ':' + r.rounds + (r.win === 'first' ? 'f' : '') + ':' + r.ppr + ':' + r.mode +
            ':' + r.name + ':' + r.hostTag + ':' + modLetters(r.mods);
    }
    if (key === bs.cacheKey) return false;
    bs.cacheKey = key;
    bs.cache.length = 0;
    for (let i = 0; i < rooms.length; i++) {
        const r = rooms[i] || {};
        const count = r.count == null ? 0 : r.count | 0;
        const max = r.max == null ? 2 : r.max | 0;
        const mode = r.mode === 'teams' ? tr('TEAMS') : tr('FFA');
        const rounds = r.rounds == null ? 0 : r.rounds | 0;
        const ppr = r.ppr == null ? 1 : r.ppr | 0;
        bs.cache.push({
            name: (r.name ? upper(localRoomName(r.name)) : upper(tr('UNTITLED ROOM'))).slice(0, 26),
            stat: count + '/' + max + '   ·   ' + mode + '   ·   ' +
                (r.win === 'first' ? tr('FIRST TO {n}', {
                    n: rounds
                }) : tr('{n} ROUNDS', {
                    n: rounds
                })) +
                (ppr > 1 ? '   ·   ' + tr('{n} PTS/ROUND', {
                    n: ppr
                }) : ''),
            letters: modLetters(r.mods),
            host: r.hostTag ? tr('HOST  {name}', {
                name: upper(String(r.hostTag)).slice(0, 16)
            }) : '',
            full: count >= max,
            code: String(r.code || ''),
        });
    }
    return true;
}

function setStatus(text) {
    bs.status = text;
    bs.statusT = 2.2;
}

function maxScroll() {
    return Math.max(0, bs.nRooms - MAX_VISIBLE);
}

function clampScroll() {
    const m = maxScroll();
    if (bs.scroll > m) bs.scroll = m;
    if (bs.scroll < 0) bs.scroll = 0;
}


function scrollToSel() {
    if (bs.sel < bs.nRooms) {
        if (bs.sel < bs.scroll) bs.scroll = bs.sel;
        if (bs.sel > bs.scroll + MAX_VISIBLE - 1) bs.scroll = bs.sel - MAX_VISIBLE + 1;
    }
    clampScroll();
}


function selToView() {
    if (bs.sel >= bs.nRooms) return;
    if (bs.sel < bs.scroll) bs.sel = bs.scroll;
    if (bs.sel > bs.scroll + MAX_VISIBLE - 1) bs.sel = Math.min(bs.nRooms - 1, bs.scroll + MAX_VISIBLE - 1);
}

function joinCode(game, code) {
    const net = netOf(game);
    let sent = false;
    try {
        if (net && net.joinRoom) sent = net.joinRoom(code) !== false;
    } catch (e) {}
    setStatus(sent ? tr('JOINING {code}…', {
        code
    }) : tr('NOT CONNECTED'));
}

export const browseScreen = {
    enter(game) {
        relayout(game);
        bs.sel = 0;
        bs.scroll = 0;
        bs.selY = LIST_Y0;
        bs.t = 0;
        bs.since = 0;
        bs.code = '';
        bs.editing = false;
        bs.status = '';
        bs.statusT = 0;
        bs.wheelAcc = 0;
        bs.repX.dir = 0;
        bs.repX.timer = 0;
        bs.repY.dir = 0;
        bs.repY.timer = 0;
        bs.cacheKey = '';
        bs.countKey = '';
        const net = netOf(game);
        bs.lastMsg = net ? net.message : null;
        rebuildCache(roomsOf(game));
        bs.nRooms = bs.cache.length;
        bs.rows = bs.nRooms + 3;
        bs.selY = browseRowY(0);
        requestList(game);
    },

    update(game) {
        relayout(game);
        const dt = dtOf(game);
        bs.t += dt;
        if (bs.statusT > 0) bs.statusT = Math.max(0, bs.statusT - dt);
        const net = netOf(game);


        const msg = net ? net.message : null;
        if (msg !== bs.lastMsg) {
            bs.lastMsg = msg;
            if (msg) bs.statusT = 0;
        }


        bs.since += dt;
        if (bs.since >= REFRESH_EVERY) {
            bs.since = 0;
            requestList(game);
        }


        const prevN = bs.nRooms;
        const prevCode = bs.sel < prevN && bs.cache[bs.sel] ? bs.cache[bs.sel].code : null;
        const prevTail = bs.sel - prevN;
        if (rebuildCache(roomsOf(game))) {
            bs.nRooms = bs.cache.length;
            bs.rows = bs.nRooms + 3;
            if (prevCode !== null) {
                let idx = -1;
                for (let i = 0; i < bs.nRooms; i++)
                    if (bs.cache[i].code === prevCode) {
                        idx = i;
                        break;
                    }
                if (idx >= 0) bs.sel = idx;
                else bs.sel = bs.nRooms ? Math.min(bs.sel, bs.nRooms - 1) : bs.nRooms;
            } else {
                bs.sel = bs.nRooms + Math.max(0, Math.min(2, prevTail));
            }
            scrollToSel();
        }
        bs.nRooms = bs.cache.length;
        bs.rows = bs.nRooms + 3;
        const iCode = bs.nRooms,
            iRefresh = bs.nRooms + 1,
            iBack = bs.nRooms + 2;
        if (bs.sel >= bs.rows) bs.sel = bs.rows - 1;
        if (bs.sel < 0) bs.sel = 0;
        if (bs.editing && bs.sel !== iCode) bs.editing = false;



        const dy = navY(bs, game, dt);
        const dx = navX(bs, game, dt);
        let confirm = confirmEdge(game);
        const typed = typedOf(game);


        const hovB = hoverMovedIdx(game, 'browse');
        if (hovB >= 0 && hovB < bs.rows && !bs.editing) bs.sel = hovB;
        const clickB = clickIdx(game, 'browse');



        const ptr = game && game.input && game.input.pointer;
        if (bs.editing && ptr && ptr.seen && ptr.clicked && clickB !== iCode) bs.editing = false;
        if (clickB >= 0 && clickB < bs.rows) {
            if (bs.editing && clickB !== iCode) bs.editing = false;
            const wasEditingCode = bs.editing && clickB === iCode;
            bs.sel = clickB;

            confirm = !wasEditingCode || bs.code.length === CODE_LEN;
        }


        bs.wheelAcc += wheelOf(game);
        while (Math.abs(bs.wheelAcc) >= WHEEL_STEP) {
            const step = bs.wheelAcc > 0 ? 1 : -1;
            bs.wheelAcc -= step * WHEEL_STEP;
            if (bs.nRooms > MAX_VISIBLE) {
                bs.scroll += step;
                clampScroll();
                selToView();
            } else if (!bs.editing) {
                bs.sel = Math.max(0, Math.min(bs.rows - 1, bs.sel + step));
            }
        }
        if (Math.abs(bs.wheelAcc) > 0 && wheelOf(game) === 0) bs.wheelAcc *= 0.8;

        if (bs.editing) {

            if (typed) {
                for (let i = 0; i < typed.length; i++) {
                    const k = typed[i];
                    if (k === 'Backspace') {






                        if (bs.code.length) bs.code = bs.code.slice(0, -1);
                        typed.splice(i--, 1);
                    } else if (k === 'Tab') {


                        bs.editing = false;
                        typed.splice(i, 1);
                        break;
                    } else if (k === 'Enter') {
                        typed.splice(i--, 1);
                    } else if (typeof k === 'string' && k.length === 1) {
                        const ch = k.toUpperCase();
                        if (CODE_CHARS.indexOf(ch) >= 0 && bs.code.length < CODE_LEN) bs.code += ch;
                        typed.splice(i--, 1);
                    }
                }
            }
            if (bs.editing && confirm) {
                if (bs.code.length === CODE_LEN) joinCode(game, bs.code);
                else setStatus(tr('CODES ARE 4 CHARACTERS'));
            }
        } else {

            if (typed) {
                for (let i = 0; i < typed.length; i++) {
                    if (typed[i] === 'Backspace') {
                        typed.splice(i, 1);
                        goBack(game);
                        return;
                    }
                }
            }

            if (dy) {
                bs.sel += dy;
                if (bs.sel < 0) bs.sel = bs.rows - 1;
                if (bs.sel >= bs.rows) bs.sel = 0;
                scrollToSel();
            }

            if (dx && bs.nRooms > MAX_VISIBLE && bs.sel < bs.nRooms) {
                bs.sel = Math.max(0, Math.min(bs.nRooms - 1, bs.sel + dx * MAX_VISIBLE));
                scrollToSel();
            }

            if (confirm) {
                if (bs.sel < bs.nRooms) {
                    const r = bs.cache[bs.sel];
                    if (r && r.full) setStatus(tr('ROOM IS FULL'));
                    else if (r && r.code) joinCode(game, r.code);
                } else if (bs.sel === iCode) {
                    bs.editing = true;
                } else if (bs.sel === iRefresh) {
                    bs.since = 0;
                    requestList(game);
                    setStatus(tr('REFRESHING…'));
                } else if (bs.sel === iBack) {
                    goBack(game);
                    return;
                }
            }
        }
        clampScroll();


        const ck = bs.nRooms + ':' + bs.scroll + ':' + currentLang();
        if (ck !== bs.countKey) {
            bs.countKey = ck;
            if (!bs.nRooms) bs.countText = '—';
            else if (bs.nRooms <= MAX_VISIBLE) bs.countText = tr('{n} LIVE', {
                n: bs.nRooms
            });
            else {
                bs.countText = tr('{n} LIVE  ·  {a}–{b}', {
                    n: bs.nRooms,
                    a: bs.scroll + 1,
                    b: Math.min(bs.nRooms, bs.scroll + MAX_VISIBLE)
                });
            }
        }
        refreshPing(game);


        bs.selY = lerp(bs.selY, browseRowY(bs.sel), 1 - Math.pow(0.0015, dt));
    },

    render(game, ctx) {
        relayout(game);
        if (!ctx) return;



        const lift = bs.editing && isTouch() && !bs.lifting ? Math.min(0, Math.round(game.view.h * 0.3) - Y_CODE) : 0;
        if (lift) {
            bs.lifting = true;
            ctx.save();
            ctx.translate(0, lift);
            shiftHits(0, lift);
            try {
                browseScreen.render(game, ctx);
            } finally {
                ctx.restore();
                shiftHits(0, 0);
                bs.lifting = false;
            }
            return;
        }
        const t = bs.t;
        screenFrame(ctx, tr('BROWSE ROOMS'), t);

        const listTop = LIST_Y0 - ROW_TOP - 8;
        ctx.fillStyle = INK_DIM;
        ctx.font = font(300, P(16));
        tracked(ctx, tr('PUBLIC ROOMS'), LIST_X0 + 24, HEADER_Y, 6, 'left');
        tracked(ctx, bs.countText, LIST_X1 - 24, HEADER_Y, 6, 'right');
        hairline(ctx, LIST_X0, LIST_X1, listTop);

        const iCode = bs.nRooms,
            iRefresh = bs.nRooms + 1,
            iBack = bs.nRooms + 2;


        if (bs.sel < bs.nRooms) {
            const yMin = LIST_Y0,
                yMax = LIST_Y0 + (MAX_VISIBLE - 1) * ROW_H;
            const y = bs.selY < yMin ? yMin : bs.selY > yMax ? yMax : bs.selY;
            selectionBar(ctx, LIST_X0, LIST_X1, y - ROW_TOP, ROW_BOX, t);
        }

        if (!bs.nRooms) {
            ctx.fillStyle = INK_MID;
            const e1 = tr('NO PUBLIC ROOMS — MAKE ONE!');


            const ey = Math.max(LIST_Y0, Math.min(LIST_Y0 + 120, LIST_BOTTOM - 52));
            tracked(ctx, e1, W / 2, ey, fit(ctx, e1, 300, 28, 9, LIST_X1 - LIST_X0 - 40), 'center');
            ctx.fillStyle = INK_DIM;
            const e2 = tr('OR DROP IN WITH A FRIEND’S CODE BELOW');
            tracked(ctx, e2, W / 2, ey + 40, fit(ctx, e2, 300, P(17), 6, LIST_X1 - LIST_X0 - 40, FLOOR), 'center');
        } else {
            const last = Math.min(bs.nRooms, bs.scroll + MAX_VISIBLE);
            for (let i = bs.scroll; i < last; i++) {
                const r = bs.cache[i];
                const y = LIST_Y0 + (i - bs.scroll) * ROW_H;
                const isSel = i === bs.sel;
                addHit('browse', i, LIST_X0, y - ROW_TOP, LIST_X1 - LIST_X0, ROW_BOX);

                ctx.fillStyle = isSel ? INK : (r.full ? 'rgba(200,200,210,0.53)' : INK_MID);
                ctx.font = font(300, 28);
                const nw = tracked(ctx, r.name, LIST_X0 + 26, y, 4, 'left');


                ctx.fillStyle = isSel ? 'rgba(232,232,240,0.70)' : INK_DIM;
                const statW = Math.max(520, LIST_X1 - LIST_X0 - 52 - nw - 40);
                tracked(ctx, r.stat, LIST_X1 - 26, y, fit(ctx, r.stat, 300, P(19), 5, statW, FLOOR), 'right');

                let hw = 0;
                if (r.host) {
                    ctx.fillStyle = isSel ? 'rgba(200,200,210,0.74)' : INK_FAINT;
                    ctx.font = font(300, P(15));
                    hw = tracked(ctx, r.host, LIST_X0 + 26, y + 24, 5, 'left');
                }
                if (r.letters) {
                    ctx.fillStyle = isSel ? ACCENT : 'rgba(77,227,220,0.34)';
                    ctx.font = font(400, P(16));
                    tracked(ctx, r.letters, LIST_X1 - 26, y + 24, 9, 'right');
                }
                if (r.full) {
                    ctx.fillStyle = 'rgba(255,90,60,0.55)';
                    ctx.font = font(300, P(15));
                    tracked(ctx, tr('FULL'), LIST_X0 + 26 + Math.max(300, hw + 24), y + 24, 5, 'left');
                }
                if (i < last - 1) hairline(ctx, LIST_X0 + 26, LIST_X1 - 26, y + ROW_BOX - ROW_TOP + 2);
            }


            if (bs.nRooms > MAX_VISIBLE) {
                const trackX = LIST_X1 + 16;
                const trackY0 = listTop + 10;
                const trackH = LIST_BOTTOM - 10 - trackY0;
                ctx.fillStyle = 'rgba(200,200,210,0.10)';
                ctx.fillRect(trackX, trackY0, 2, trackH);
                const thumbH = Math.max(28, trackH * MAX_VISIBLE / bs.nRooms);
                const thumbY = trackY0 + (trackH - thumbH) * (bs.scroll / maxScroll());
                ctx.fillStyle = 'rgba(77,227,220,0.55)';
                ctx.fillRect(trackX - 1, thumbY, 4, thumbH);
                ctx.fillStyle = INK_DIM;
                ctx.font = font(300, 15);
                if (bs.scroll > 0) tracked(ctx, '▲', trackX + 1, trackY0 - 8, 0, 'center');
                if (bs.scroll < maxScroll()) tracked(ctx, '▼', trackX + 1, trackY0 + trackH + 20, 0, 'center');
            }
        }
        hairline(ctx, LIST_X0, LIST_X1, LIST_BOTTOM);


        const yCode = Y_CODE;
        const codeSel = bs.sel === iCode;
        addHit('browse', iCode, LIST_X0, yCode - 40, LIST_X1 - LIST_X0, 62);
        markField('browse', iCode);
        if (codeSel) selectionBar(ctx, LIST_X0, LIST_X1, yCode - 40, 62, t);
        ctx.fillStyle = codeSel ? INK : INK_MID;
        const jl = tr('JOIN BY CODE');
        tracked(ctx, jl, LIST_X0 + 26, yCode, fit(ctx, jl, 300, 24, 7, 290, FLOOR), 'left');
        if (codeSel && !bs.editing) {
            ctx.fillStyle = INK_DIM;
            const th = tr(hintFor('tapToType'));

            const room = LIST_X1 - LIST_X0 - 330 - 26 - (CODE_LEN * 58 + (CODE_LEN - 1) * 14) - 20;
            tracked(ctx, th, LIST_X0 + 330, yCode, fit(ctx, th, 300, P(15), 5, room, FLOOR), 'left');
        }
        if (bs.editing) {





            ctx.fillStyle = INK_MID;
            ctx.font = font(300, P(18));
            const cw = tracked(ctx, tr('CANCEL'), LIST_X0 + 330, yCode, 6, 'left');
            ctx.strokeStyle = 'rgba(200,200,210,0.34)';
            ctx.lineWidth = 1;
            ctx.strokeRect(LIST_X0 + 330 - 14 + 0.5, yCode - 26 + 0.5, cw + 28, 36);
            addHit('codecancel', 0, LIST_X0 + 330 - 14, yCode - 26, cw + 28, 36);
        }

        const boxW = 58,
            boxGap = 14;
        const boxesW = CODE_LEN * boxW + (CODE_LEN - 1) * boxGap;
        let bx = LIST_X1 - 26 - boxesW;
        for (let i = 0; i < CODE_LEN; i++) {
            const filled = i < bs.code.length;
            const active = bs.editing && i === bs.code.length;
            ctx.strokeStyle = bs.editing ?
                (active ? ACCENT : ACCENT_LINE) :
                (filled ? 'rgba(200,200,210,0.34)' : 'rgba(200,200,210,0.14)');
            ctx.lineWidth = 1;
            ctx.strokeRect(bx + 0.5, yCode - 34 + 0.5, boxW, 48);
            if (filled) {
                ctx.fillStyle = bs.editing || codeSel ? INK : INK_MID;
                ctx.font = font(300, 30);
                tracked(ctx, bs.code[i], bx + boxW / 2, yCode, 0, 'center');
            } else if (active) {
                ctx.fillStyle = PULSE_ACCENT[pulseIdx(t, 5.4)];
                ctx.fillRect(bx + boxW / 2 - 1, yCode - 24, 2, 26);
            }
            bx += boxW + boxGap;
        }


        const yRef = Y_REFRESH;
        addHit('browse', iRefresh, LIST_X0, yRef - 30, LIST_X1 - LIST_X0, 44);
        addHit('browse', iBack, LIST_X0, Y_BACK - 30, LIST_X1 - LIST_X0, 44);
        if (bs.sel === iRefresh) selectionBar(ctx, LIST_X0, LIST_X1, yRef - 30, 44, t);
        ctx.fillStyle = bs.sel === iRefresh ? INK : INK_MID;
        const rl = tr('REFRESH LIST');
        const rlw = tracked(ctx, rl, LIST_X0 + 26, yRef, fit(ctx, rl, 300, 22, 7, 560, FLOOR), 'left');
        ctx.fillStyle = INK_DIM;
        const ae = tr('AUTO EVERY {n}S', {
            n: REFRESH_EVERY
        });
        const aeW = Math.max(440, LIST_X1 - LIST_X0 - 52 - rlw - 40);
        tracked(ctx, ae, LIST_X1 - 26, yRef, fit(ctx, ae, 300, P(15), 5, aeW, FLOOR), 'right');

        const yBack = Y_BACK;
        if (bs.sel === iBack) selectionBar(ctx, LIST_X0, LIST_X1, yBack - 30, 44, t);
        ctx.fillStyle = bs.sel === iBack ? INK : INK_MID;
        ctx.font = font(300, 22);
        tracked(ctx, tr('BACK'), LIST_X0 + 26, yBack, 7, 'left');




        let hint = HINT_BROWSE_ROW;
        if (bs.editing) hint = bs.code.length ? HINT_CODE_EDIT : HINT_CODE_EMPTY;
        else if (bs.sel < bs.nRooms) hint = HINT_BROWSE;
        else if (codeSel) hint = HINT_BROWSE_CODE;
        drawFooter(ctx, game, bs.status, bs.statusT, ACCENT, hint(), t);
    },
};


export function _browseState() {
    return {
        sel: bs.sel,
        scroll: bs.scroll,
        editing: bs.editing,
        code: bs.code,
        nRooms: bs.nRooms,
        rows: bs.rows
    };
}







const MOD_KEYS = CUSTOM_MOD_KEYS;
const MOD_LABEL = MOD_KEYS.map((k) => modById(k).name);
const MOD_BLURB = MOD_KEYS.map((k) => modById(k).blurb);
const MOD_LETTER = MOD_KEYS.map((k) => modById(k).letter);

const modLabel = (i) => upper(tr(MOD_LABEL[i]));
const modDesc = (i) => tr('{name}  —  {blurb}', {
    name: modLabel(i),
    blurb: upper(tr(MOD_BLURB[i]))
});


const PPR_MIN = 1,
    PPR_MAX = 4,
    PPR_DEF = 2;




const ROW_DEFS = [

    {
        id: 'players',
        kind: 'val',
        label: N_('PLAYERS')
    },
    {
        id: 'settings',
        kind: 'tab',
        label: N_('SETTINGS')
    },
    {
        id: 'mode',
        kind: 'val',
        label: N_('MODE'),
        tab: 'settings'
    },
    {
        id: 'win',
        kind: 'val',
        label: N_('HOW TO WIN'),
        tab: 'settings'
    },

    {
        id: 'rounds',
        kind: 'val',
        label: N_('ROUNDS'),
        tab: 'settings'
    },
    {
        id: 'ppr',
        kind: 'val',
        label: N_('POINTS PER ROUND'),
        tab: 'settings'
    },
    {
        id: 'picks',
        kind: 'val',
        label: N_('CARD OPTIONS'),
        tab: 'settings'
    },
    {
        id: 'vis',
        kind: 'val',
        label: N_('VISIBILITY'),
        tab: 'settings'
    },
    {
        id: 'mods',
        kind: 'tab',
        label: N_('MODIFIERS')
    },
    ...MOD_KEYS.map((k, i) => ({
        id: 'mod:' + k,
        kind: 'mod',
        label: MOD_LABEL[i],
        mi: i,
        tab: 'mods'
    })),
    {
        id: 'create',
        kind: 'btn',
        label: N_('CREATE')
    },
    {
        id: 'back',
        kind: 'btn',
        label: N_('BACK')
    },
];





let CX0 = 440,
    CX1 = 1480;
let ROOMNAME_LABEL_Y = 176;
let ROOMNAME_Y = 212;
let TOP_Y0 = 272;
const TOP_STEP = 48;
const TAB_STEP = 52;



let MOD_STEP = 37,
    MOD_PER_COL = 6;
const MOD_COL_W = 334,
    MOD_COL_GAP = 19;
const MOD_TOP_PAD = 16,
    MOD_DESC_PAD = 34;
const BTN_PAD = 40,
    BACK_PAD = 44;
const BTN_HALF = 240;

const HINT_CREATE = () => hintFor('create');

const cs = {
    sel: 0,
    selY: 0,
    selX0: CX0,
    selX1: CX1,
    selH: 46,
    t: 0,
    players: 2,
    mode: 'ffa',
    first: true,
    rounds: FIRST_DEFAULT,
    ppr: PPR_DEF,
    pickCount: 5,
    mods: null,
    isPublic: true,
    open: '',
    playerName: 'BLOB',
    roomName: "BLOB's room",
    submitted: false,
    submitT: 0,
    lastMsg: null,
    status: '',
    statusT: 0,
    repX: {
        dir: 0,
        timer: 0
    },
    repY: {
        dir: 0,
        timer: 0
    },
};

function roundsMin() {
    return roundsRange(cs.first, cs.players)[0];
}

function roundsCap() {
    return roundsRange(cs.first, cs.players)[1];
}
const roundsLabel = () => (cs.first ? N_('WINS NEEDED') : N_('ROUNDS'));


function winHint() {
    if (cs.first) {
        const most = longestMatch(cs.rounds, cs.players, cs.mode === 'teams');
        return tr('FIRST TO WIN {n} ROUNDS TAKES THE MATCH · UP TO {m} ROUNDS', {
            n: cs.rounds,
            m: most
        });
    }
    return tr('PLAY {n} ROUNDS · MOST ROUND WINS TAKES THE MATCH', {
        n: cs.rounds
    });
}


function visibleRows() {
    const out = [];
    for (const r of ROW_DEFS)
        if (!r.tab || r.tab === cs.open) out.push(r);
    return out;
}

const CREATE_ROW_H = {
    val: 46,
    tab: 44,
    mod: 33,
    btn: 50
};












function createTight() {
    return MOD_PER_COL === 4 && !!cs.open;
}

function layoutRows() {
    const rows = visibleRows();
    const out = [];
    const tight = createTight();
    let y = tight ? TITLE_Y + 64 : TOP_Y0;
    let modTop = 0;
    for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const h = CREATE_ROW_H[r.kind] || 46;
        if (r.kind === 'mod') {
            const k = r.mi;
            if (k === 0) {
                modTop = y + MOD_TOP_PAD;
            }
            const col = (k / MOD_PER_COL) | 0;
            const x0 = CX0 + col * (MOD_COL_W + MOD_COL_GAP);
            out.push({
                row: i,
                def: r,
                y: modTop + (k % MOD_PER_COL) * MOD_STEP,
                x0,
                x1: x0 + MOD_COL_W,
                h
            });
            if (k === MOD_KEYS.length - 1) y = modTop + MOD_PER_COL * MOD_STEP + MOD_DESC_PAD;
            continue;
        }
        if (r.kind === 'btn') {
            const by = y + (r.id === 'create' ? BTN_PAD : 0);
            out.push({
                row: i,
                def: r,
                y: by,
                x0: W / 2 - BTN_HALF,
                x1: W / 2 + BTN_HALF,
                h: r.id === 'create' ? 50 : 38
            });
            y = by + (r.id === 'create' ? BACK_PAD : 0);
            continue;
        }
        out.push({
            row: i,
            def: r,
            y,
            x0: CX0,
            x1: CX1,
            h
        });
        y += r.kind === 'tab' ? TAB_STEP : tight && r.tab ? 42 : TOP_STEP;
    }
    return out;
}

function rowGeo(i) {
    const L = layoutRows();
    return L[Math.max(0, Math.min(L.length - 1, i))];
}


function rowValue(def) {
    switch (def.id) {
        case 'players':
            return String(cs.players);
        case 'mode':
            return cs.mode === 'teams' ? tr('TEAMS') : tr('FFA');
        case 'win':
            return cs.first ? tr('FIRST TO') : tr('MOST WINS');
        case 'rounds':
            return cs.rounds + '  /  ' + roundsCap();
        case 'ppr':
            return String(cs.ppr);
        case 'picks':
            return String(cs.pickCount);
        case 'vis':
            return cs.isPublic ? tr('PUBLIC') : tr('PRIVATE');
        case 'settings':
            return cs.open === 'settings' ? '' : settingsSummary();
        case 'mods':
            return cs.open === 'mods' ? '' : modsSummary();
        default:
            {
                if (def.kind === 'mod') return cs.mods[MOD_KEYS[def.mi]] ? tr('ON') : tr('OFF');
                return '';
            }
    }
}

function settingsSummary() {
    return [
        cs.mode === 'teams' ? tr('TEAMS') : tr('FFA'),
        cs.first ? tr('FIRST TO {n}', {
            n: cs.rounds
        }) : tr('{n} ROUNDS', {
            n: cs.rounds
        }),
        cs.ppr > 1 ? tr('{n} PTS/ROUND', {
            n: cs.ppr
        }) : tr('{n} PT/ROUND', {
            n: cs.ppr
        }),
        tr('{n} CARDS', {
            n: cs.pickCount
        }),
        cs.isPublic ? tr('PUBLIC') : tr('PRIVATE'),
    ].join('  ·  ');
}

function modsSummary() {
    let n = 0,
        first = '';
    for (let i = 0; i < MOD_KEYS.length; i++) {
        if (!cs.mods[MOD_KEYS[i]]) continue;
        n++;
        if (!first) first = modLabel(i);
    }
    if (!n) return tr('NONE');
    return n === 1 ? first : `${first}  +${n - 1}`;
}

function clampSettings() {
    cs.players = Math.max(2, Math.min(6, cs.players | 0));
    if (cs.players % 2 !== 0 && cs.mode === 'teams') cs.mode = 'ffa';
    cs.rounds = clampRounds(cs.rounds, cs.first, cs.players);
    cs.pickCount = Math.max(3, Math.min(8, cs.pickCount | 0));
    cs.ppr = Math.max(PPR_MIN, Math.min(PPR_MAX, cs.ppr | 0));
}

function buildMeta() {
    const mods = {};
    for (let i = 0; i < MOD_KEYS.length; i++) mods[MOD_KEYS[i]] = !!cs.mods[MOD_KEYS[i]];
    return {
        name: cs.roomName,
        maxPlayers: cs.players,
        mode: cs.mode,
        rounds: cs.rounds,
        ...(cs.first ? {
            win: WIN_FIRST
        } : {}),
        ppr: cs.ppr,
        pickCount: cs.pickCount,
        mods,
        public: cs.isPublic,
    };
}







export function defaultRoomMeta(maxPlayers = 4) {
    const mods = {};
    for (let i = 0; i < MOD_KEYS.length; i++) mods[MOD_KEYS[i]] = false;
    return {

        name: getName() + "'s room",
        maxPlayers,
        mode: 'ffa',

        rounds: FIRST_DEFAULT,
        win: WIN_FIRST,
        ppr: PPR_DEF,
        pickCount: 5,
        mods,
        public: false,
    };
}


function openTab(id) {
    cs.open = cs.open === id ? '' : id;
    const rows = visibleRows();
    const at = rows.findIndex((r) => r.id === id);
    if (at >= 0) cs.sel = at;
}

function adjust(step) {
    const def = visibleRows()[cs.sel];
    if (!def) return;
    switch (def.id) {
        case 'players':
            cs.players = Math.max(2, Math.min(6, cs.players + step));
            clampSettings();
            break;
        case 'mode':
            if (cs.players % 2 === 0) cs.mode = cs.mode === 'ffa' ? 'teams' : 'ffa';
            else {
                cs.mode = 'ffa';
                cs.status = tr('TEAMS NEEDS AN EVEN PLAYER COUNT');
                cs.statusT = 2.0;
            }
            break;
        case 'win':
            cs.first = !cs.first;
            clampSettings();
            break;
        case 'rounds':
            cs.rounds = Math.max(roundsMin(), Math.min(roundsCap(), cs.rounds + step));
            break;
        case 'ppr':
            cs.ppr = Math.max(PPR_MIN, Math.min(PPR_MAX, cs.ppr + step));
            break;
        case 'picks':
            cs.pickCount = Math.max(3, Math.min(8, cs.pickCount + step));
            break;
        case 'vis':
            cs.isPublic = !cs.isPublic;
            break;
        case 'settings':
        case 'mods':

            if (step < 0) {
                if (cs.open === def.id) openTab(def.id);
            } else if (cs.open !== def.id) openTab(def.id);
            break;
        default:
            if (def.kind === 'mod') toggleMod(MOD_KEYS[def.mi]);
    }
}



function toggleMod(key) {
    const on = !cs.mods[key];
    cs.mods[key] = on;
    if (!on) return;
    let off = '';
    for (let i = 0; i < MOD_KEYS.length; i++) {
        const k = MOD_KEYS[i];
        if (k !== key && cs.mods[k] && modsClash(key, k)) {
            cs.mods[k] = false;
            off = off ? off + ', ' + modLabel(i) : modLabel(i);
        }
    }
    if (off) {
        cs.status = tr('{mods} TURNED OFF', {
            mods: off
        });
        cs.statusT = 2.4;
    }
}

const SUBMIT_TIMEOUT = 6.0;

export const createScreen = {
    enter(game) {
        relayout(game);
        cs.sel = 0;
        cs.t = 0;
        cs.players = 2;
        cs.mode = 'ffa';
        cs.first = true;
        cs.rounds = FIRST_DEFAULT;
        cs.ppr = PPR_DEF;
        cs.pickCount = 5;
        cs.mods = {};
        for (let i = 0; i < MOD_KEYS.length; i++) cs.mods[MOD_KEYS[i]] = false;
        cs.isPublic = true;
        cs.open = '';
        cs.submitted = false;
        cs.submitT = 0;
        const net = netOf(game);
        cs.lastMsg = net ? net.message : null;
        cs.status = '';
        cs.statusT = 0;
        cs.repX.dir = 0;
        cs.repX.timer = 0;
        cs.repY.dir = 0;
        cs.repY.timer = 0;
        cs.playerName = localName();

        cs.roomName = cs.playerName + "'s room";
        clampSettings();
        const g0 = rowGeo(0);
        cs.selY = g0.y;
        cs.selX0 = g0.x0;
        cs.selX1 = g0.x1;
        cs.selH = g0.h;
    },

    update(game) {
        relayout(game);
        const dt = dtOf(game);
        cs.t += dt;
        if (cs.statusT > 0) cs.statusT = Math.max(0, cs.statusT - dt);
        const net = netOf(game);



        const msg = net ? net.message : null;
        if (msg !== cs.lastMsg) {
            cs.lastMsg = msg;
            if (msg) {
                cs.statusT = 0;
                if (cs.submitted && cs.submitT > 0.05) cs.submitted = false;
            }
        }
        if (cs.submitted) {
            cs.submitT += dt;
            if (cs.submitT >= SUBMIT_TIMEOUT) {
                cs.submitted = false;
                cs.status = tr('NO ANSWER — TRY AGAIN');
                cs.statusT = 2.4;
            }
        }

        const dy = navY(cs, game, dt);
        const dx = navX(cs, game, dt);
        let confirm = confirmEdge(game);
        let rows = visibleRows();



        const hovC = hoverMovedIdx(game, 'create');
        if (hovC >= 0 && hovC < rows.length) cs.sel = hovC;
        const clickC = clickIdx(game, 'create');
        let mouseStep = 0;
        if (clickC >= 0 && clickC < rows.length) {
            cs.sel = clickC;
            const id = rows[clickC].id;
            if (id === 'players' || id === 'rounds' || id === 'ppr' || id === 'picks') {
                const px = game.input.pointer.x;
                mouseStep = px >= CX1 - 250 && px <= CX1 - 120 ? -1 : 1;
            } else {
                confirm = true;
            }
        }
        if (mouseStep) {
            const id = rows[cs.sel] && rows[cs.sel].id;
            const before = rowValue(rows[cs.sel]);
            adjust(mouseStep);
            if (mouseStep > 0 && rowValue(rows[cs.sel]) === before) {

                if (id === 'players') cs.players = 2;
                else if (id === 'rounds') cs.rounds = roundsMin();
                else if (id === 'ppr') cs.ppr = PPR_MIN;
                else if (id === 'picks') cs.pickCount = 3;
                clampSettings();
            }
        }


        const typed = typedOf(game);
        if (typed) {
            for (let i = 0; i < typed.length; i++) {
                if (typed[i] === 'Backspace') {
                    typed.splice(i, 1);
                    goBack(game);
                    return;
                }
            }
        }

        if (dy) {
            cs.sel += dy;
            if (cs.sel < 0) cs.sel = rows.length - 1;
            if (cs.sel >= rows.length) cs.sel = 0;
        }

        const sel = rows[cs.sel];
        if (dx && sel && sel.kind !== 'btn') adjust(dx);

        if (confirm && sel) {
            if (sel.id === 'create') {
                if (!cs.submitted) {
                    clampSettings();
                    const meta = buildMeta();
                    try {
                        if (net && net.createRoom) {
                            if (net.createRoom(meta) !== false) {
                                cs.submitted = true;
                                cs.submitT = 0;
                                cs.lastMsg = net.message;
                            } else {
                                cs.status = tr('NOT CONNECTED — TRY AGAIN');
                                cs.statusT = 2.0;
                                cs.lastMsg = net.message;
                            }
                        } else {
                            cs.status = tr('NOT CONNECTED');
                            cs.statusT = 2.0;
                        }
                    } catch (e) {
                        cs.status = tr('NOT CONNECTED');
                        cs.statusT = 2.0;
                    }
                }
            } else if (sel.id === 'back') {
                goBack(game);
                return;
            } else if (sel.kind === 'tab') {
                openTab(sel.id);
            } else {
                adjust(1);
            }
        }

        refreshPing(game);
        rows = visibleRows();
        if (cs.sel >= rows.length) cs.sel = rows.length - 1;
        const g = rowGeo(cs.sel);
        const k = 1 - Math.pow(0.0015, dt);
        cs.selY = lerp(cs.selY, g.y, k);
        cs.selX0 = lerp(cs.selX0, g.x0, k);
        cs.selX1 = lerp(cs.selX1, g.x1, k);
        cs.selH = lerp(cs.selH, g.h, k);
    },

    render(game, ctx) {
        relayout(game);
        if (!ctx) return;
        const t = cs.t;
        screenFrame(ctx, tr('CREATE ROOM'), t);


        ctx.fillStyle = INK_DIM;


        const lpx = P(16);
        const named = !createTight();
        if (named) {
            const labelY = Math.max(ROOMNAME_LABEL_Y, TITLE_Y + 30 + Math.round(lpx * 0.74));
            ctx.font = font(300, lpx);
            tracked(ctx, tr('ROOM NAME'), W / 2, labelY, 7, 'center');
            ctx.fillStyle = 'rgba(232,232,240,0.78)';
            ctx.font = font(300, 28);
            tracked(ctx, upper(localRoomName(cs.roomName)), W / 2, Math.max(ROOMNAME_Y, labelY + 34), 9, 'center');
        }


        selectionBar(ctx, cs.selX0, cs.selX1, cs.selY - cs.selH * 0.66, cs.selH, t);

        const L = layoutRows();
        for (const r of L) addHit('create', r.row, r.x0, r.y - r.h * 0.66, r.x1 - r.x0, r.h);

        for (const r of L) {
            const def = r.def;
            const isSel = r.row === cs.sel;
            const y = r.y;
            if (def.kind === 'val') {
                const greyMode = def.id === 'mode' && cs.players % 2 !== 0;
                ctx.fillStyle = isSel ? INK : INK_MID;
                const lx = r.x0 + (def.tab ? 44 : 22);
                const lbl = tr(def.id === 'rounds' ? roundsLabel() : def.label);

                const lw = tracked(ctx, lbl, lx, y, fit(ctx, lbl, 300, P(22), 7, r.x1 - 230 - lx, FLOOR), 'left');


                const noteX = (at) => Math.max(r.x0 + at, lx + lw + 24);
                const noteW = (x) => r.x1 - 230 - x;

                ctx.fillStyle = greyMode ? 'rgba(200,200,210,0.55)' : (isSel ? ACCENT : 'rgba(232,232,240,0.62)');
                ctx.font = font(300, 26);
                tracked(ctx, rowValue(def), r.x1 - 22, y, 6, 'right');

                if (isSel) {
                    ctx.fillStyle = 'rgba(77,227,220,0.45)';
                    ctx.font = font(300, P(18));
                    tracked(ctx, '‹', r.x1 - 212, y, 0, 'left');
                    tracked(ctx, '›', r.x1 - 10, y, 0, 'left');
                }

                if (def.id === 'mode' && greyMode) {
                    ctx.fillStyle = 'rgba(200,200,210,0.57)';
                    const nt = tr('TEAMS NEEDS EVEN PLAYERS'),
                        nx = noteX(240);
                    tracked(ctx, nt, nx, y - 2, fit(ctx, nt, 300, 15, 4, noteW(nx)), 'left');
                }
                if (def.id === 'rounds' && cs.rounds > 5) {
                    ctx.fillStyle = 'rgba(255,176,60,0.72)';
                    const nt = '⚠ ' + tr('LONG MATCHES MAY AFFECT PERFORMANCE'),
                        nx = noteX(240);
                    tracked(ctx, nt, nx, y - 2, fit(ctx, nt, 300, 15, 3, noteW(nx)), 'left');
                }
                if (def.id === 'ppr' && isSel) {
                    ctx.fillStyle = 'rgba(200,200,210,0.6)';
                    const nt = cs.ppr === 1 ? tr('ONE WIN TAKES THE ROUND') : tr('{n} WINS TAKE THE ROUND', {
                        n: cs.ppr
                    });
                    const nx = noteX(300);
                    tracked(ctx, nt, nx, y - 2, fit(ctx, nt, 300, 15, 4, noteW(nx)), 'left');
                }
            } else if (def.kind === 'tab') {
                const open = cs.open === def.id;
                hairline(ctx, r.x0 + 22, r.x1 - 22, y - 30, 'rgba(200,200,210,0.16)');
                ctx.fillStyle = isSel ? ACCENT : 'rgba(77,227,220,0.5)';
                ctx.font = font(400, P(17));
                tracked(ctx, open ? '▾' : '▸', r.x0 + 22, y, 0, 'left');
                ctx.fillStyle = isSel ? INK : INK_MID;
                const lbl = tr(def.label);
                const lw = tracked(ctx, lbl, r.x0 + 48, y, fit(ctx, lbl, 300, P(22), 7, 400, FLOOR), 'left');
                ctx.fillStyle = isSel ? 'rgba(232,232,240,0.72)' : 'rgba(200,200,210,0.52)';
                const sum = rowValue(def);
                tracked(ctx, sum, r.x1 - 22, y, fit(ctx, sum, 300, P(16), 4, r.x1 - 22 - (r.x0 + 48 + lw + 30), FLOOR), 'right');
            } else if (def.kind === 'mod') {
                const i = def.mi;
                const on = !!cs.mods[MOD_KEYS[i]];
                ctx.fillStyle = isSel ? ACCENT : 'rgba(77,227,220,0.45)';
                ctx.font = font(400, P(15));
                tracked(ctx, MOD_LETTER[i], r.x0 + 20, y, 0, 'left');

                ctx.fillStyle = isSel ? INK : (on ? 'rgba(232,232,240,0.9)' : INK_DIM);
                const ml = modLabel(i);

                tracked(ctx, ml, r.x0 + 46, y, fit(ctx, ml, 300, P(18), 3, MOD_COL_W - 46 - 18 - 64, FLOOR), 'left');

                ctx.fillStyle = on ? ACCENT : 'rgba(200,200,210,0.79)';
                const oo = on ? tr('ON') : tr('OFF');
                tracked(ctx, oo, r.x1 - 18, y, fit(ctx, oo, 300, P(17), 4, 56, FLOOR), 'right');
                if (on) {
                    ctx.fillStyle = ACCENT_LINE;
                    ctx.fillRect(r.x1 - 18 - 34, y + 8, 34, 1);
                }

                if (isSel) {
                    ctx.fillStyle = 'rgba(200,200,210,0.68)';
                    const md = modDesc(i);
                    tracked(ctx, md, W / 2, L[L.length - 1].y - 78, fit(ctx, md, 300, P(15), 4, CX1 - CX0, FLOOR), 'center');
                }
            } else if (def.id === 'create') {
                const pulse = 0.6 + 0.4 * Math.sin(t * 3.0);
                ctx.fillStyle = cs.submitted ? 'rgba(200,200,210,0.62)' : (isSel ? ACCENT : 'rgba(232,232,240,0.84)');
                ctx.globalAlpha = isSel && !cs.submitted ? pulse : 1;
                ctx.font = font(300, 28);
                const label = cs.submitted ? tr('CREATING ROOM…') : tr(def.label);
                const wid = tracked(ctx, label, W / 2, y, 14, 'center');
                ctx.globalAlpha = 1;
                if (isSel && !cs.submitted) {
                    ctx.strokeStyle = ACCENT_LINE;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(W / 2 - wid / 2, y + 12.5);
                    ctx.lineTo(W / 2 + wid / 2, y + 12.5);
                    ctx.stroke();
                }
            } else {
                ctx.fillStyle = isSel ? INK : INK_DIM;
                ctx.font = font(300, P(18));
                tracked(ctx, tr(def.label), W / 2, y, 8, 'center');
            }
        }

        if (cs.open === 'settings') {
            ctx.fillStyle = 'rgba(200,200,210,0.72)';
            const wh = winHint();


            const cr = L.find((q) => q.def.id === 'create'),
                md = L.find((q) => q.def.id === 'mods');
            const why = createTight() && cr && md ? Math.round((md.y + cr.y) / 2) - 4 : L[L.length - 1].y - 78;
            tracked(ctx, wh, W / 2, why, fit(ctx, wh, 300, P(16), 4, CX1 - CX0, FLOOR), 'center');
        }

        drawFooter(ctx, game, cs.status, cs.statusT, WARN, HINT_CREATE(), t, createTight());
    },
};



export function _createMeta() {
    return buildMeta();
}


export function _createOpen(id) {
    cs.open = id || '';
    const rows = visibleRows();
    if (cs.sel >= rows.length) cs.sel = rows.length - 1;
    return visibleRows().map((r) => r.id);
}



export function _createLayout() {
    const rows = layoutRows().map((r) => ({
        row: r.row,
        id: r.def.id,
        y: r.y,
        x0: r.x0,
        x1: r.x1,
        top: r.y - r.h * 0.66,
        bottom: r.y - r.h * 0.66 + r.h,
    }));
    return {
        rows,
        open: cs.open,
        sel: cs.sel,
        statusY: FOOT_STATUS_Y,
        pingY: FOOT_PING_Y,
        hintY: FOOT_HINT_Y,
        height: H
    };
}
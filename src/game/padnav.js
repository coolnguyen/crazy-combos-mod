/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


































import {
    BTN,
    padActive,
    padText
} from '../core/pad.js';
import {
    t,
    N_
} from '../i18n.js';
import {
    isTouch
} from './device.js';
import {
    hitList,
    hitAt,
    rectOf
} from './pointer.js';
import {
    font,
    fitFont,
    surfacePk
} from './uitheme.js';
import {
    tracked
} from './cardpick.js';
import {
    padHint
} from './hints.js';
import {
    browseEditing,
    browseDraft
} from './browse.js';
import {
    findEditing,
    findDraft
} from './friendfind.js';
import {
    controlsListening
} from './controls.js';
import {
    openBugReport
} from './feedback.js';
import {
    sendChat,
    chatLive
} from './chat/index.js';
import {
    shopScreen
} from './shop.js';
import {
    invSub
} from './shopinv.js';
import {
    wardrobeSub
} from './later.js';
import {
    localSoloOpen
} from './localsolo.js';
import {
    socialKeyLive,
    fightKeyLive,
    fightPadButton
} from './friendfx.js';

const REPEAT_FIRST = 0.36;
const REPEAT_EVERY = 0.09;
const HOP_FIRST = 0.30;
const HOP_EVERY = 0.14;
const STICK_ON = 0.5;
const HOP_ON = 0.6;
const TRIGGER_ON = 0.3;
const QC_LIFE = 8;

const INK = '#e8e8f0';
const INK_DIM = 'rgba(200,200,210,0.66)';
const PANEL = 'rgba(13,13,19,0.94)';
const GOLD = '255,209,102';

const FIGHT = {
    fighting: true,
    spawning: true,
    roundEnd: true
};
const DPAD = (1 << BTN.UP) | (1 << BTN.DOWN) | (1 << BTN.LEFT) | (1 << BTN.RIGHT);
const DIRV = {
    up: {
        x: 0,
        y: -1
    },
    down: {
        x: 0,
        y: 1
    },
    left: {
        x: -1,
        y: 0
    },
    right: {
        x: 1,
        y: 0
    }
};





const HOP_SKIP = new Set(['oddsbg', 'oddspanel', 'banbg', 'banpanel', 'trayPanel', 'namefield', 'casebody', 'chatbtn', 'pausebtn',
    'wearstrip', 'lookslider',
    'fsheet', 'fpbg', 'fpcard', 'fwbg', 'fwcard'
]);

const S = {
    prev: new Map(),
    rep: new Map(),
    hop: null,
    osk: null,
    dom: null,
    qc: null,
    t: 0,
};



function maskOf(pd) {
    let m = 0;
    const b = pd.buttons || [];
    for (let i = 0; i < b.length && i < 17; i++) {
        const x = b[i];
        if (!x) continue;
        const v = typeof x === 'object' ? (x.value || 0) : +x;
        const on = (typeof x === 'object' && x.pressed) || v > (i === BTN.LT || i === BTN.RT ? TRIGGER_ON : 0.5);
        if (on) m |= 1 << i;
    }
    return m;
}

function dirOf(x, y, on) {
    const ax = Math.abs(x),
        ay = Math.abs(y);
    if (Math.max(ax, ay) < on) return '';
    return ax >= ay ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down');
}


function stepRep(r, dir, dt, first, every) {
    if (!dir) {
        r.dir = '';
        r.t = 0;
        return null;
    }
    if (dir !== r.dir) {
        r.dir = dir;
        r.t = first;
        return {
            dir,
            first: true
        };
    }
    r.t -= dt;
    if (r.t > 0) return null;
    r.t = Math.max(r.t + every, every * 0.5);
    return {
        dir,
        first: false
    };
}


function readPads(inp, dt) {
    const pads = inp.pads || [];
    const seats = inp.padSeat || [];
    const out = [];
    const seen = new Set();
    for (let i = 0; i < pads.length; i++) {
        const pd = pads[i];
        if (!pd) continue;
        const key = typeof pd.index === 'number' ? pd.index : i;
        seen.add(key);
        const held = maskOf(pd);
        const was = S.prev.has(key) ? S.prev.get(key) : held;
        S.prev.set(key, held);
        let r = S.rep.get(key);
        if (!r) {
            r = {
                nav: {
                    dir: '',
                    t: 0
                },
                hop: {
                    dir: '',
                    t: 0
                }
            };
            S.rep.set(key, r);
        }
        const ax = pd.axes || [];
        const dpad = (held & (1 << BTN.UP)) ? 'up' : (held & (1 << BTN.DOWN)) ? 'down' :
            (held & (1 << BTN.LEFT)) ? 'left' : (held & (1 << BTN.RIGHT)) ? 'right' : '';
        out.push({
            seat: typeof seats[i] === 'number' ? seats[i] : 0,
            held,
            down: held & ~was,
            dpad,
            nav: stepRep(r.nav, dpad || dirOf(ax[0] || 0, ax[1] || 0, STICK_ON), dt, REPEAT_FIRST, REPEAT_EVERY),
            hop: stepRep(r.hop, dirOf(ax[2] || 0, ax[3] || 0, HOP_ON), dt, HOP_FIRST, HOP_EVERY),
        });
    }
    for (const k of [...S.prev.keys()])
        if (!seen.has(k)) {
            S.prev.delete(k);
            S.rep.delete(k);
        }
    return out;
}

const anyDown = (list, b) => list.some((p) => (p.down & (1 << b)) !== 0);
const anyHeld = (list, b) => list.some((p) => (p.held & (1 << b)) !== 0);

function navDir(list) {
    for (const p of list)
        if (p.nav) return p.nav.dir;
    return '';
}

function localSeat(game) {
    const net = game.net;
    return game.online && net && net.playing && net.slot >= 0 ? net.slot : 0;
}

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}


function quiet(game) {
    for (const s of (game.input && game.input.players) || []) {
        if (!s) continue;
        s.confirmPressed = false;
        s.leftPressed = false;
        s.rightPressed = false;
        s.pausePressed = false;
        s.moveX = 0;
        s.moveY = 0;
        s.jumpPressed = false;
        s.jumpHeld = false;
        s.shootPressed = false;
        s.shootHeld = false;
        s.blockPressed = false;
        s.crouchHeld = false;
        s.crouchPressed = false;
        s.dashPressed = false;
        s.grapplePressed = false;
        s.grappleHeld = false;
        s.emotePressed = false;
    }
}

function hidePointer(game) {
    const ptr = game.input && game.input.pointer;
    if (!ptr) return;
    ptr.seen = false;
    ptr.clicked = false;
    ptr.moved = false;
    ptr.down = false;
}






export function padFrame(game) {
    if (!game || !game.input) return;
    const inp = game.input;
    const dt = Math.min(0.1, Math.max(0, (game.time && game.time.realDt) || 1 / 60));
    S.t += dt;
    const pads = inp.pads || [];
    if (isTouch() || !pads.length) {
        stepAside(game, false);
        return;
    }
    const list = readPads(inp, dt);
    if (!padActive()) {
        stepAside(game, false);
        return;
    }


    const root = domRoot();
    if (root) {
        runDom(game, root, list);
        return;
    }
    domBlur();


    if (controlsListening()) {
        stepAside(game, true);
        return;
    }

    const kind = textKind(game);
    if (kind) {
        S.hop = null;
        S.qc = null;
        runOsk(game, kind, list);
        return;
    }
    if (S.osk) S.osk = null;

    if (game.pauseMenu && game.pauseMenu.active) {
        S.qc = null;
        runMenu(game, list, 'pause');
        return;
    }
    if (localSoloOpen()) {
        runMenu(game, list, 'solo');
        return;
    }
    const st = game.state;
    if (FIGHT[st]) {
        runFight(game, list);
        return;
    }
    if (st === 'tutorial') {
        runTutorial(game, list);
        return;
    }
    runMenu(game, list, st === 'menu' || !st ? 'menu' : st);
}


function stepAside(game, hide) {
    if (S.hop && hide) hidePointer(game);
    S.hop = null;
    S.osk = null;
    S.qc = null;
    domBlur();
}







export function keysFor(game, where) {
    const k = {};
    if (where === 'pause') {
        const pm = game.pauseMenu;
        k.B = pm && pm.settings ? 'Backspace' : 'resume';
        return k;
    }




    const note = socialKeyLive();
    if (where === 'cardPick') {
        k.Y = 'r';
        k.X = 'Tab';
        if (note) k.RB = 'i';

        const fb = fightKeyLive() ? fightPadButton() : '';
        if (fb && !k[fb]) k[fb] = 'i';
        return k;
    }
    k.B = 'Backspace';
    if (where === 'matchEnd' && note) k.RB = 'i';
    if (where !== 'menu') return k;
    const menu = game.net && game.net.menu;
    const scr = menu ? menu.screen : '';
    if (scr === 'main') k.Y = 'bug';
    if (scr === 'main' || scr === 'online') k.X = 'f';
    else if (scr === 'shop') {
        k.LB = 'q';
        k.RB = 'e';
        let tab = '';
        try {
            tab = shopScreen.tabKey();
        } catch (e) {
            tab = '';
        }
        if (tab === 'cos') {
            let sub = '';
            try {
                sub = wardrobeSub();
            } catch (e) {
                sub = '';
            }
            if (sub === 'moves') {
                k.X = '2';
                k.Y = '3';
            } else if (sub === 'look') {
                k.X = 'r';
                k.Y = 'z';
                k.LT = '[';
                k.RT = ']';
            }
        } else if (tab === 'cards') k.Y = 'v';
        else if (tab === 'inv') {
            k.X = 'x';
            k.Y = 'Tab';
            k.LT = 'sub-';
            k.RT = 'sub+';
        }
    }
    if (note && scr !== 'shop') k.RB = 'i';
    return k;
}

function runMenu(game, list, where) {
    const inp = game.input;
    const P = inp.players || [];
    const typed = inp.typedFrame || (inp.typedFrame = []);


    if ((where === 'cardPick' || where === 'matchEnd') && runWheel(game, list)) return;
    S.qc = null;


    for (const p of list) {
        if (!p.nav || p.nav.first) continue;
        const s = P[p.seat];
        if (!s) continue;
        if (p.nav.dir === 'left') s.leftPressed = true;
        else if (p.nav.dir === 'right') s.rightPressed = true;
        else s.moveY = 0;
    }

    hopStep(game, list, navDir(list));

    const keys = keysFor(game, where);
    for (const name in keys) {
        if (!anyDown(list, BTN[name])) continue;
        const key = keys[name];
        if (key === 'bug') {
            try {
                openBugReport({
                    where: 'menu'
                });
            } catch (e) {}
        } else if (key === 'resume') {
            if (P[0]) P[0].pausePressed = true;
        } else if (key === 'sub-' || key === 'sub+') {
            let s = null;
            try {
                s = invSub();
            } catch (e) {
                s = null;
            }
            if (s && s.shown > 1) typed.push(String(((s.sub + (key === 'sub+' ? 1 : -1)) % s.shown + s.shown) % s.shown + 1));
        } else typed.push(key);
    }
}




function candidates(game) {
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const out = [];
    for (const h of hitList()) {
        if (HOP_SKIP.has(h.id)) continue;
        if (h.w <= 2 || h.h <= 2 || h.w * h.h > W * H * 0.3) continue;
        const cx = h.x + h.w / 2,
            cy = h.y + h.h / 2;
        if (cx < 0 || cy < 0 || cx > W || cy > H) continue;
        const top = hitAt(cx, cy);
        if (!top || top.id !== h.id || top.idx !== h.idx) continue;
        out.push(h);
    }
    return out;
}






export function pickDir(rects, from, dir) {
    const v = DIRV[dir];
    if (!v) return null;
    let best = null,
        bestS = Infinity;
    for (const r of rects) {
        const dx = r.x + r.w / 2 - from.x,
            dy = r.y + r.h / 2 - from.y;
        const along = dx * v.x + dy * v.y;
        if (along <= 4) continue;
        const s = along + 2.2 * Math.abs(dx * v.y - dy * v.x);
        if (s < bestS) {
            bestS = s;
            best = r;
        }
    }
    return best;
}

function hopMove(game, dir) {
    const rects = candidates(game);
    if (!rects.length) return;
    const cur = S.hop ? rectOf(S.hop.id, S.hop.idx) : null;
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const from = cur ? {
        x: cur.x + cur.w / 2,
        y: cur.y + cur.h / 2
    } : {
        x: W / 2,
        y: H / 2
    };
    let next = pickDir(rects, from, dir);
    if (!next && !cur) {
        let bd = Infinity;
        for (const r of rects) {
            const d = Math.hypot(r.x + r.w / 2 - from.x, r.y + r.h / 2 - from.y);
            if (d < bd) {
                bd = d;
                next = r;
            }
        }
    }
    if (next) hopTo(game, next);
}

function hopTo(game, r) {
    const same = S.hop && S.hop.id === r.id && S.hop.idx === r.idx;
    S.hop = {
        id: r.id,
        idx: r.idx,
        moved: !same
    };
    if (!same) sfx(game, 'cardHover', {
        gain: 0.45,
        rate: 1.1
    });
}


function hopApply(game, click, down) {
    const ptr = game.input.pointer;
    if (!S.hop || !ptr) return;
    const r = rectOf(S.hop.id, S.hop.idx);
    if (!r) {
        S.hop = null;
        hidePointer(game);
        return;
    }
    ptr.x = r.x + r.w / 2;
    ptr.y = r.y + r.h / 2;
    ptr.seen = true;
    ptr.moved = !!S.hop.moved;
    S.hop.moved = false;
    ptr.clicked = !!click;
    ptr.down = !!down;
    if (click)
        for (const s of game.input.players || [])
            if (s) s.confirmPressed = false;
}


function hopStep(game, list, nav) {
    let dir = '';
    for (const p of list)
        if (p.hop) dir = p.hop.dir;
    if (nav && S.hop) S.hop = null;
    if (dir) hopMove(game, dir);
    if (S.hop) hopApply(game, anyDown(list, BTN.A), anyHeld(list, BTN.A));
    else hidePointer(game);
}



function runFight(game, list) {
    S.hop = null;

    if (runWheel(game, list)) return;


    const fb = fightKeyLive() ? fightPadButton() : '';
    if (fb && anyDown(list, BTN[fb]))(game.input.typedFrame || (game.input.typedFrame = [])).push('i');
}

function runTutorial(game, list) {
    S.hop = null;
    S.qc = null;

    if (anyDown(list, BTN.VIEW))(game.input.typedFrame || (game.input.typedFrame = [])).push('Backspace');
}





export const QUICK_CHAT = [
    ['GG', N_('NICE SHOT!'), N_('WELL PLAYED'), N_('ONE MORE?')],
    [N_('HI!'), N_('OOPS'), N_('SO CLOSE!'), N_('THANKS!')],
];
const QC_DIRS = ['up', 'right', 'down', 'left'];
const DIR_BIT = {
    up: BTN.UP,
    right: BTN.RIGHT,
    down: BTN.DOWN,
    left: BTN.LEFT
};

function chatOn(game) {
    try {
        return chatLive(game);
    } catch (e) {
        return false;
    }
}


function runWheel(game, list) {
    if (!chatOn(game)) {
        S.qc = null;
        return false;
    }
    const view = anyDown(list, BTN.VIEW);
    if (!S.qc) {
        if (!view) return false;
        S.qc = {
            page: 0,
            t: 0
        };
        sfx(game, 'cardHover', {
            rate: 1.2
        });
    } else if (view) {
        if (S.qc.page === 0) {
            S.qc.page = 1;
            S.qc.t = 0;
        } else {
            S.qc = null;
            return true;
        }
    }
    const qc = S.qc;
    qc.t += (game.time && game.time.realDt) || 0;
    if (anyDown(list, BTN.B) || qc.t > QC_LIFE) {
        S.qc = null;
        return true;
    }

    const s = (game.input.players || [])[localSeat(game)];
    let pick = '';
    for (const p of list) {
        if (p.dpad && s) {
            s.moveX = 0;
            s.moveY = 0;
            s.crouchHeld = false;
            s.crouchPressed = false;
            s.dashPressed = false;
            s.leftPressed = false;
            s.rightPressed = false;
        }
        for (const d of QC_DIRS)
            if (p.down & (1 << DIR_BIT[d])) pick = d;
    }
    if (pick) {
        const line = QUICK_CHAT[qc.page][QC_DIRS.indexOf(pick)];
        try {
            sendChat(game, line === 'GG' ? line : t(line));
        } catch (e) {}
        S.qc = null;
    }
    return true;
}




export function textKind(game) {
    if (!game || game.state !== 'menu') return '';

    if (findEditing()) return 'name';
    const menu = game.net && game.net.menu;
    if (!menu) return '';
    if (menu.screen === 'browse' && browseEditing()) return 'code';
    if (menu.screen === 'join') return 'join';
    return '';
}

const OSK_ROWS = {
    code: ['ABCDEFGH', 'JKLMNPQR', 'STUVWXYZ', '23456789'],
    dom: ['ABCDEFGHIJ', 'KLMNOPQRST', 'UVWXYZ0123', "456789.,!?"],
    name: ['ABCDEFGHIJ', 'KLMNOPQRST', 'UVWXYZ0123', '456789_.-'],
};
const OSK_CACHE = {};
const baseOf = (kind) => (kind === 'dom' || kind === 'name' ? kind : 'code');


export function oskRows(kind) {
    const base = baseOf(kind);
    if (OSK_CACHE[base]) return OSK_CACHE[base];
    const rows = OSK_ROWS[base].map((s) => [...s].map((ch) => ({
        label: ch,
        v: ch,
        w: 1
    })));
    const last = [];
    if (base !== 'code') last.push({
        label: N_('SPACE'),
        v: ' ',
        w: 3,
        word: true
    });
    last.push({
        label: '⌫',
        v: 'Backspace',
        w: 2
    });
    last.push({
        label: N_('DONE'),
        v: 'Enter',
        w: 3,
        word: true
    });
    rows.push(last);
    OSK_CACHE[base] = rows;
    return rows;
}

const KW = 66,
    KH = 58,
    KG = 8;


function oskLayout(rows, W, H) {
    const rowW = (row) => row.reduce((a, k) => a + k.w * KW + (k.w - 1) * KG, 0) + (row.length - 1) * KG;
    let maxW = 0;
    for (const row of rows) maxW = Math.max(maxW, rowW(row));
    const top = 92,
        bottom = 62,
        padX = 30;
    const pw = maxW + padX * 2;
    const ph = top + rows.length * KH + (rows.length - 1) * KG + bottom;
    const px = W / 2 - pw / 2;
    const py = H - ph - 24;
    const keys = rows.map((row, r) => {
        let x = W / 2 - rowW(row) / 2;
        const y = py + top + r * (KH + KG);
        return row.map((k) => {
            const w = k.w * KW + (k.w - 1) * KG;
            const rect = {
                x,
                y,
                w,
                h: KH
            };
            x += w + KG;
            return rect;
        });
    });
    return {
        x: px,
        y: py,
        w: pw,
        h: ph,
        keys
    };
}

function oskMove(o, rows, L, dir) {
    if (dir === 'left' || dir === 'right') {
        const n = rows[o.r].length;
        o.c = (o.c + (dir === 'left' ? n - 1 : 1)) % n;
        return;
    }
    const nr = (o.r + (dir === 'up' ? rows.length - 1 : 1)) % rows.length;
    const cur = L.keys[o.r][o.c];
    const cx = cur.x + cur.w / 2;
    let best = 0,
        bd = Infinity;
    L.keys[nr].forEach((k, i) => {
        const d = Math.abs(k.x + k.w / 2 - cx);
        if (d < bd) {
            bd = d;
            best = i;
        }
    });
    o.r = nr;
    o.c = best;
}


function domType(el, v) {
    if (!el) return;
    let s = String(el.value || '');
    if (v === 'Backspace') s = s.slice(0, -1);
    else if (v.length === 1) {
        const max = el.maxLength > 0 ? el.maxLength : 2000;
        if (s.length >= max) return;
        s += v;
    } else return;
    el.value = s;
    try {
        el.dispatchEvent(new Event('input', {
            bubbles: true
        }));
    } catch (e) {}
}






function runOsk(game, kind, list) {
    const inp = game.input;
    const typed = inp.typedFrame || (inp.typedFrame = []);
    if (!S.osk || S.osk.kind !== kind) S.osk = {
        kind,
        r: 0,
        c: 0,
        el: S.osk ? S.osk.el : null
    };
    const o = S.osk;
    const rows = oskRows(kind);
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const L = oskLayout(rows, W, H);

    quiet(game);
    hidePointer(game);

    const dir = navDir(list);
    if (dir) {
        oskMove(o, rows, L, dir);
        sfx(game, 'cardHover', {
            gain: 0.35,
            rate: 1.25
        });
    }
    const dom = kind === 'dom';
    const type = (v) => {
        if (dom) domType(o.el, v);
        else typed.push(v);
        sfx(game, 'cardHover', {
            gain: 0.5,
            rate: 1.4
        });
    };
    const done = () => {
        if (dom) S.osk = null;
        else typed.push('Enter');
    };
    if (anyDown(list, BTN.A)) {
        const k = rows[o.r][o.c];
        if (k.v === 'Enter') done();
        else type(k.v);
    }
    if (anyDown(list, BTN.X)) type('Backspace');
    if (anyDown(list, BTN.Y) && baseOf(kind) !== 'code') type(' ');
    if (anyDown(list, BTN.START)) done();
    if (anyDown(list, BTN.B)) {

        if (dom) S.osk = null;
        else typed.push(kind === 'join' ? 'Backspace' : 'Tab');
    }
}

function draftOf(game, o) {
    const menu = game.net && game.net.menu;
    try {
        if (o.kind === 'code') return browseDraft();
        if (o.kind === 'join') return menu ? String(menu.joinCode || '') : '';
        if (o.kind === 'dom') return o.el ? String(o.el.value || '') : '';
        if (o.kind === 'name') return findDraft();
    } catch (e) {}
    return '';
}


export function _osk() {
    return S.osk;
}



const DOM_FOCUS = 'button, a[href], textarea, input:not([type="hidden"]), select, [tabindex]:not([tabindex="-1"])';

const DOM_PRIMARY = '.nws-go, .srv-btn, .fbq-go, .lv-btn, .hub-go, .fpp-go, .tbw-go, .dm-opt:not([disabled])';
const DOM_CLOSE = '.nws-x, .srv-x, .fbq-x, .lv-x, .hub-x, .fpp-x';


function domRoot() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return null;
    let list;
    try {
        list = document.querySelectorAll('[data-freetext]');
    } catch (e) {
        return null;
    }
    for (let i = list.length - 1; i >= 0; i--) {
        const el = list[i];
        if (!el || (el.classList && el.classList.contains('cbx-root'))) continue;
        if (el.isConnected === false) continue;
        const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
        if (!r || r.width < 2 || r.height < 2) continue;
        return el;
    }
    return null;
}

function focusables(root) {
    const out = [];
    let list;
    try {
        list = root.querySelectorAll(DOM_FOCUS);
    } catch (e) {
        return out;
    }
    for (const el of list) {
        if (el.disabled) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        out.push({
            el,
            x: r.left,
            y: r.top,
            w: r.width,
            h: r.height
        });
    }
    return out;
}

let cssDone = false;

function ensureCss() {
    if (cssDone || typeof document === 'undefined' || !document.createElement) return;
    cssDone = true;
    try {
        const st = document.createElement('style');
        st.textContent = '.pad-focus{outline:3px solid rgb(' + GOLD + ') !important;outline-offset:3px !important;' +
            'box-shadow:0 0 0 7px rgba(' + GOLD + ',0.22) !important;}';
        (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
}

function setDomFocus(d, el) {
    if (d.el === el) return;
    if (d.el && d.el.classList) d.el.classList.remove('pad-focus');
    d.el = el;
    if (!el) return;
    ensureCss();
    try {
        el.classList.add('pad-focus');
    } catch (e) {}
    try {
        if (el.scrollIntoView) el.scrollIntoView({
            block: 'nearest'
        });
    } catch (e) {}
}

function domBlur() {
    if (S.dom && S.dom.el && S.dom.el.classList) S.dom.el.classList.remove('pad-focus');
    S.dom = null;
    if (S.osk && S.osk.kind === 'dom') S.osk = null;
}

function runDom(game, root, list) {
    if (S.hop) {
        S.hop = null;
        hidePointer(game);
    }
    S.qc = null;
    quiet(game);
    if (S.osk && S.osk.kind === 'dom') {
        if (S.osk.el && S.osk.el.isConnected !== false && root.contains(S.osk.el)) {
            runOsk(game, 'dom', list);
            return;
        }
        S.osk = null;
    }
    if (!S.dom || S.dom.root !== root) {
        domBlur();
        S.dom = {
            root,
            el: null
        };
    }
    const d = S.dom;
    const items = focusables(root);
    if (!items.length) return;
    let cur = d.el ? items.find((it) => it.el === d.el) : null;
    if (!cur) {
        let prim = null;
        try {
            prim = root.querySelector(DOM_PRIMARY);
        } catch (e) {
            prim = null;
        }
        cur = items.find((it) => it.el === prim) ||
            items.find((it) => !(it.el.matches && it.el.matches(DOM_CLOSE))) || items[0];
        setDomFocus(d, cur.el);
    }
    const dir = navDir(list);
    if (dir) {
        const next = pickDir(items, {
            x: cur.x + cur.w / 2,
            y: cur.y + cur.h / 2
        }, dir);
        if (next) {
            cur = next;
            setDomFocus(d, next.el);
        }
    }
    if (anyDown(list, BTN.A)) {
        const el = cur.el;
        const tag = String(el.tagName || '').toLowerCase();
        if (tag === 'textarea' || (tag === 'input' && /^(text|search|email)?$/i.test(el.type || ''))) {
            S.osk = {
                kind: 'dom',
                r: 0,
                c: 0,
                el
            };
        } else {
            try {
                el.click();
            } catch (e) {}
        }
    }
    if (anyDown(list, BTN.B)) {
        let x = null;
        try {
            x = root.querySelector(DOM_CLOSE);
        } catch (e) {
            x = null;
        }
        if (x) {
            try {
                x.click();
            } catch (e) {}
        }
    }
}



function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
}







export function renderPad(game, ctx, late = false) {
    if (!game || !ctx || isTouch() || !padActive()) return;
    const paused = !!(game.pauseMenu && game.pauseMenu.active);
    if (late !== (paused || localSoloOpen())) return;
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    ctx.save();
    if (late) {
        const pk = surfacePk(game, ctx);
        ctx.setTransform(pk, 0, 0, pk, 0, 0);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    try {
        if (S.hop) drawRing(ctx, rectOf(S.hop.id, S.hop.idx));
        if (!paused && FIGHT[game.state]) drawFightGlyphs(ctx, game);
        if (S.qc) drawWheel(ctx, W, H);
        if (S.osk) drawOsk(ctx, game, W, H);
    } catch (e) {}
    ctx.restore();
}

function drawRing(ctx, r) {
    if (!r) return;
    const pulse = 0.5 + 0.5 * Math.sin(S.t * 6);
    const g = 7;
    roundRect(ctx, r.x - g, r.y - g, r.w + g * 2, r.h + g * 2, 12);
    ctx.lineWidth = 9;
    ctx.strokeStyle = `rgba(${GOLD},${0.10 + 0.10 * pulse})`;
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(${GOLD},${0.7 + 0.3 * pulse})`;
    ctx.stroke();
}


function drawFightGlyphs(ctx, game) {
    if (S.qc) return;
    let r = null,
        text = '';
    if (chatOn(game)) {
        r = rectOf('chatbtn', 0);
        text = padText('[VIEW]') + '  ' + t('QUICK CHAT');
    }
    if (!r || !text) return;
    ctx.font = font(400, 16);
    ctx.fillStyle = `rgba(${GOLD},0.9)`;
    tracked(ctx, text, r.x + r.w / 2, r.y + r.h + 22, 3);
}

function drawWheel(ctx, W, H) {
    const qc = S.qc;
    const cx = W / 2,
        cy = H - 270;
    const pw = 760,
        ph = 272;
    ctx.fillStyle = PANEL;
    roundRect(ctx, cx - pw / 2, cy - 136, pw, ph, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,232,240,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.font = font(300, 17);
    ctx.fillStyle = INK_DIM;
    tracked(ctx, t('QUICK CHAT') + '   ' + (qc.page + 1) + ' / ' + QUICK_CHAT.length, cx, cy - 98, 6);
    const at = {
        up: [cx, cy - 44],
        right: [cx + 214, cy + 12],
        down: [cx, cy + 68],
        left: [cx - 214, cy + 12]
    };
    ctx.font = font(300, 30);
    ctx.fillStyle = `rgba(${GOLD},0.9)`;
    tracked(ctx, '✚', cx, cy + 22, 0);
    QC_DIRS.forEach((d, i) => {
        const line = QUICK_CHAT[qc.page][i];
        const text = line === 'GG' ? line : t(line);
        ctx.font = font(400, 24);
        fitFont(ctx, text, 250, 3);
        ctx.fillStyle = INK;
        tracked(ctx, text, at[d][0], at[d][1], 3);
    });
    const foot = padHint([
        ['[DPAD]', N_('SAY IT')],
        ['[VIEW]', qc.page === 0 ? N_('MORE') : N_('CLOSE')],
        ['[B]', N_('CLOSE')]
    ]);
    ctx.font = font(300, 16);
    fitFont(ctx, foot, pw - 60, 4);
    ctx.fillStyle = INK_DIM;
    tracked(ctx, foot, cx, cy + 116, 4);
}

function drawOsk(ctx, game, W, H) {
    const o = S.osk;
    const rows = oskRows(o.kind);
    const L = oskLayout(rows, W, H);
    ctx.fillStyle = PANEL;
    roundRect(ctx, L.x, L.y, L.w, L.h, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,232,240,0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();


    let draft = draftOf(game, o);
    if (draft.length > 40) draft = '…' + draft.slice(-39);
    const caret = Math.floor(S.t * 2.4) % 2 === 0 ? '_' : ' ';
    ctx.font = font(300, 36);
    if (draft) {
        ctx.fillStyle = INK;
        fitFont(ctx, draft + caret, L.w - 60, 6);
        tracked(ctx, draft + caret, W / 2, L.y + 60, 6);
    } else {
        const ph = o.kind === 'dom' ? '' : o.kind === 'name' ? t('SEARCH PLAYERS BY NAME') : t('ROOM CODE');
        ctx.fillStyle = 'rgba(200,200,210,0.4)';
        tracked(ctx, (ph || ' ') + caret, W / 2, L.y + 60, 6);
    }

    for (let r = 0; r < rows.length; r++) {
        for (let c = 0; c < rows[r].length; c++) {
            const k = rows[r][c],
                b = L.keys[r][c];
            const on = r === o.r && c === o.c;
            ctx.fillStyle = on ? INK : 'rgba(255,255,255,0.06)';
            roundRect(ctx, b.x, b.y, b.w, b.h, 9);
            ctx.fill();
            if (on) {
                ctx.lineWidth = 3;
                ctx.strokeStyle = `rgba(${GOLD},0.95)`;
                ctx.stroke();
            }
            const label = k.word ? t(k.label) : k.label;
            ctx.font = font(on ? 500 : 400, k.word ? 20 : 27);
            fitFont(ctx, label, b.w - 12, 2);
            ctx.fillStyle = on ? '#0a0a0e' : INK;
            tracked(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + (k.word ? 7 : 10), 2);
        }
    }

    const pairs = [
        ['[A]', N_('TYPE')],
        ['[X]', N_('DELETE')]
    ];
    if (baseOf(o.kind) !== 'code') pairs.push(['[Y]', N_('SPACE')]);
    pairs.push(['[START]', N_('DONE')]);
    pairs.push(['[B]', o.kind === 'dom' ? N_('BACK') : N_('CANCEL')]);
    const foot = padHint(pairs);
    ctx.font = font(300, 17);
    fitFont(ctx, foot, L.w - 50, 4);
    ctx.fillStyle = INK_DIM;
    tracked(ctx, foot, W / 2, L.y + L.h - 22, 4);
}


export function _resetPadNav() {
    S.prev.clear();
    S.rep.clear();
    S.hop = null;
    S.osk = null;
    S.dom = null;
    S.qc = null;
    S.t = 0;
}


export function _padNav() {
    return {
        hop: S.hop,
        qc: S.qc
    };
}
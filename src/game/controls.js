/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




























import {
    screenFrame,
    relayout,
    frameDy
} from './browse.js';
import {
    addHit,
    clickIdx,
    hoverMovedIdx,
    consumeClick
} from './pointer.js';
import {
    drawItems,
    fitFont,
    font,
    fitTrack,
    floorPx,
    floorWeight,
    hint
} from './uitheme.js';
import {
    tracked
} from './cardpick.js';
import {
    isTouch
} from './device.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    ACTIONS,
    keysOf,
    keyLabel,
    actionLabel,
    actionName,
    actionInfo,
    setKey,
    resetKeys,
    canBind,
    isMouse,
    DEFAULT_KEYS,
} from '../core/bindings.js';
import {
    t
} from '../i18n.js';
import {
    BTN,
    PAD_ACTIONS,
    PAD_BINDABLE,
    PAD_DEFAULTS,
    padButtonsOf,
    padActionLabel,
    setPadButton,
    resetPadButtons,
    glyphOf,
    padText,
    padActive,
} from '../core/pad.js';
import {
    padHint
} from './hints.js';
import {
    track
} from '../analytics.js';

const INK = '#e8e8f0';
const INK_DIM = 'rgba(200,200,210,0.62)';
const INK_FAINT = 'rgba(200,200,210,0.44)';
const HAIR = 'rgba(200,200,210,0.10)';
const BOX = 'rgba(200,200,210,0.16)';
const ACCENT = '#4de3dc';
const ACCENT_SOFT = 'rgba(77,227,220,0.10)';
const ACCENT_LINE = 'rgba(77,227,220,0.55)';
const TEAM = ['#ff5a36', '#3aa0ff'];
const PAD_INK = '#ffd166';
const GOOD = '#63d08a';
const BAD = 'rgba(226,86,74,0.92)';

const ROWS = ACTIONS.length;
const BTN_ROW = ROWS;
const SET_FLASH = 0.9;
const LOST_FLASH = 2.4;
const NOTICE_LIFE = 4;











const VW = 1920;
const COLS = 3;
const PAD_COL = 2;
const GAP = 20;
const LABEL_W0 = 330,
    CELL_W0 = 300;
let LABEL_W = LABEL_W0;
const CW = [CELL_W0, CELL_W0, CELL_W0];
let TABLE_W = LABEL_W + CELL_W0 * COLS + GAP * (COLS - 1);
let X0 = VW / 2 - TABLE_W / 2;
const ROW_H = 52,
    CELL_H = 42;


let CAP_Y = 186,
    HEAD_Y = 246,
    ROW_Y0 = 302;

const PX0 = {
    cap: 17,
    head: 24,
    name: 21,
    cell: 22,
    fixed: 20,
    note: 19
};
const PX = { ...PX0,
    w: 300,
    on: 400,
    hint: 19,
    min: 10,
    least: 9
};



let W = 1920,
    H = 1080,
    K = 1,
    OX = 0;

function fit(game) {
    relayout(game);
    const view = (game && game.view) || {
        w: 1920,
        h: 1080
    };
    W = view.w || 1920;
    H = view.h || 1080;
    K = Math.min(1, W / VW, H / 1080);


    const fdv = frameDy();
    if (fdv > 0) K = Math.max(0.5, K - fdv / 960);
    OX = Math.max(0, (W - VW * K) / 2);
    const fd = fdv / K;
    CAP_Y = 186 + fd;
    HEAD_Y = 246 + fd;
    ROW_Y0 = 302 + fd;

    const fp = (base, min) => Math.max(base, Math.ceil(floorPx(game, 1, min) / K));
    for (const k of Object.keys(PX0)) PX[k] = fp(PX0[k], k === 'head' ? 11 : 10);
    PX.w = floorWeight(game, 300);
    PX.on = PX.w > 300 ? 600 : 400;
    PX.hint = floorPx(game, 19, 10);


    PX.min = fp(1, 10);
    PX.least = fp(1, 9);
}








function widen(ctx) {
    const w = (s, weight, px) => {
        if (!s) return 0;
        ctx.font = font(weight, px);
        const g = glyphs(s);
        let x = 0;
        for (const ch of g) x += charW(ctx, ch);
        return x + Math.max(0, g.length - 1);
    };
    const need = (px) => {
        let label = LABEL_W0;
        const cell = [CELL_W0, CELL_W0, CELL_W0];
        const key = Math.max(w(t('PRESS A KEY'), PX.on, px), w(t('NOT SET'), PX.on, px));
        for (const a of ACTIONS) {
            label = Math.max(label, Math.ceil(w(actionName(a.id), PX.w, px)) + 42);
            for (let c = 0; c < PAD_COL; c++) cell[c] = Math.max(cell[c], Math.ceil(Math.max(key, w(actionLabel(c, a.id), PX.on, px))) + 30);
            const pad = Math.max(w(t('PRESS A BUTTON'), PX.on, px), w(t('NOT SET'), PX.on, px),
                w(padActionLabel(a.id), PX.on, px), w(padText(PAD_FIXED[a.id] || ''), PX.w, px));
            cell[PAD_COL] = Math.max(cell[PAD_COL], Math.ceil(pad) + 30);
        }
        return {
            label,
            cell
        };
    };

    const room = VW - 80 - GAP * (COLS - 1);
    const sum = (N) => N.label + N.cell.reduce((a, b) => a + b, 0);
    let N = need(PX.min);
    if (sum(N) > room) N = need(PX.least);
    LABEL_W = Math.round(Math.min(N.label, room * 0.26));
    const left = room - LABEL_W;
    const widest = Math.max(...N.cell);
    const total = N.cell.reduce((a, b) => a + b, 0);
    if (widest * COLS <= left) CW.fill(widest);
    else if (total >= left) N.cell.forEach((x, c) => {
        CW[c] = Math.floor(x * left / total);
    });
    else {

        const asc = [...N.cell].sort((a, b) => a - b);
        let L = asc[0];
        for (let k = COLS - 1; k >= 1; k--) {
            const rest = asc.slice(k).reduce((a, b) => a + b, 0);
            const lv = (left - rest) / k;
            if (lv >= asc[k - 1] && lv <= asc[k]) {
                L = lv;
                break;
            }
        }
        N.cell.forEach((x, c) => {
            CW[c] = Math.floor(Math.max(x, L));
        });
    }
    TABLE_W = LABEL_W + CW.reduce((a, b) => a + b, 0) + GAP * (COLS - 1);
    X0 = VW / 2 - TABLE_W / 2;
}





function fitIn(ctx, text, maxW, px, track, weight = PX.w) {
    ctx.font = font(weight, px);
    const tk = fitTrack(ctx, text, maxW, track, Math.min(track, 1));
    fitFont(ctx, text, maxW, tk);
    return tk;
}

const cellX = (c) => {
    let x = X0 + LABEL_W;
    for (let i = 0; i < c; i++) x += CW[i] + GAP;
    return x;
};
const rowY = (r) => ROW_Y0 + r * ROW_H;

const state = {
    t: 0,
    r: 0,
    c: 0,
    listen: null,
    prevUp: [],
    prevDown: [],
    flash: [],
    notice: null,
};

const clock = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
let lastUpdate = -Infinity;







export function controlsListening() {
    if (state.listen && clock() - lastUpdate > 500) state.listen = null;
    return !!state.listen;
}

const PAD_IDS = new Set(PAD_ACTIONS.map((a) => a.id));

const PAD_FIXED = {
    left: '[LSTICK] ◀   [DPAD] ◀',
    right: '[LSTICK] ▶   [DPAD] ▶',
    up: '[DPAD] ▲',
    select: '[A]',
    pause: '[START]',
};


const pickable = (r, c) => (r === BTN_ROW ? c < 2 :
    c === PAD_COL ? PAD_IDS.has(ACTIONS[r].id) : !(c === 1 && ACTIONS[r].p1));

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}

function say(text, warn) {
    state.notice = {
        text,
        warn: !!warn,
        t: 0
    };
}

function listen(p, a) {
    state.listen = {
        p,
        a
    };
    state.notice = null;
}


function pressed(codes, a) {
    const mouseOk = !!(actionInfo(a) || {}).mouse;

    const altGr = codes.some((c) => c && c.code === 'AltRight');
    let refused = '';
    for (const c of codes) {
        const code = c && typeof c.code === 'string' ? c.code : '';
        if (!code || (altGr && code === 'ControlLeft')) continue;
        if (isMouse(code)) {
            if (mouseOk) return code;
            continue;
        }
        if (canBind(code)) return code;
        if (code !== 'Backspace') refused = code;
    }
    if (refused) say(t("{key} CAN'T BE USED — TRY ANOTHER KEY", {
        key: keyLabel(refused)
    }), true);
    return '';
}


function padPressed(game) {
    const d = (game.input && game.input.padDownFrame) | 0;
    if (!d) return -1;
    for (const b of PAD_BINDABLE)
        if (d & (1 << b)) return b;
    return -1;
}

function bindPad(game, a, b) {
    const emptied = setPadButton(a, b);
    state.listen = null;
    if (!emptied) return;
    try {
        track('keybind', {
            act: a,
            dev: 'pad',
            to: glyphOf(b)
        });
    } catch (e) {}
    state.flash.push({
        p: PAD_COL,
        a,
        kind: 'set',
        t: 0
    });
    for (const e of emptied) state.flash.push({
        p: PAD_COL,
        a: e,
        kind: 'lost',
        t: 0
    });
    if (emptied.length) {
        say(t('{key} WAS THE GAMEPAD\'S {action} — THAT ONE HAS NO BUTTON NOW', {
            key: glyphOf(b),
            action: actionName(emptied[0])
        }), true);
    }
    sfx(game, 'cardSelect');
}

function bind(game, p, a, code) {
    const emptied = setKey(p, a, code);
    state.listen = null;
    if (!emptied) return;
    try {
        track('keybind', {
            act: a,
            dev: 'kb',
            p: p + 1,
            to: String(code).slice(0, 24)
        });
    } catch (e) {}
    state.flash.push({
        p,
        a,
        kind: 'set',
        t: 0
    });
    for (const e of emptied) state.flash.push({
        p: e.p,
        a: e.a,
        kind: 'lost',
        t: 0
    });
    if (emptied.length) {
        const e = emptied[0];
        say(t("{key} WAS PLAYER {n}'S {action} — THAT ONE HAS NO KEY NOW", {
            key: keyLabel(code),
            n: e.p + 1,
            action: actionName(e.a)
        }), true);
    }
    sfx(game, 'cardSelect');
}

export const controlsScreen = {
    enter(game) {
        fit(game);
        state.t = 0;
        state.r = 0;
        state.c = 0;
        state.listen = null;
        state.prevUp.length = 0;
        state.prevDown.length = 0;
        state.flash.length = 0;
        state.notice = null;
    },

    update(game, inputs) {
        fit(game);
        lastUpdate = clock();
        const P = (game.input && game.input.players) || [];
        const ins = (inputs && inputs.length ? inputs : [P[0]]).filter(Boolean);
        const rdt = (game.time && game.time.realDt) || 0;
        state.t += rdt;
        for (const f of state.flash) f.t += rdt;
        state.flash = state.flash.filter((f) => f.t < (f.kind === 'set' ? SET_FLASH : LOST_FLASH));
        if (state.notice && (state.notice.t += rdt) > NOTICE_LIFE) state.notice = null;

        let dx = 0,
            dy = 0,
            confirm = false;
        ins.forEach((s, i) => {
            const my = s.moveY || 0;
            const up = my < -0.5,
                down = my > 0.5;
            if (up && !state.prevUp[i]) dy -= 1;
            if (down && !state.prevDown[i]) dy += 1;
            state.prevUp[i] = up;
            state.prevDown[i] = down;
            if (s.leftPressed) dx -= 1;
            if (s.rightPressed) dx += 1;
            if (s.confirmPressed) confirm = true;
        });
        const typed = (game.input && game.input.typedFrame) || [];
        const codes = (game.input && game.input.codesFrame) || [];
        const padDown = (game.input && game.input.padDownFrame) | 0;
        const backKey = typed.includes('Backspace') || codes.some((c) => c && c.code === 'Backspace');


        if (state.listen && state.listen.p === PAD_COL) {
            for (const s of ins) {
                s.confirmPressed = false;
                s.leftPressed = false;
                s.rightPressed = false;
            }
            if (backKey || (padDown & ((1 << BTN.START) | (1 << BTN.VIEW)))) {
                state.listen = null;
                return null;
            }
            const b = padPressed(game);
            if (b >= 0) {
                bindPad(game, state.listen.a, b);
                consumeClick(game);
                return null;
            }
            const ptr = game.input && game.input.pointer;
            if (ptr && ptr.clicked) {
                const k = clickIdx(game, 'ctlpad');
                consumeClick(game);
                if (k >= 0 && pickable(k, PAD_COL)) {
                    state.r = k;
                    state.c = PAD_COL;
                    listen(PAD_COL, ACTIONS[k].id);
                } else state.listen = null;
            }
            return null;
        }


        if (state.listen) {
            for (const s of ins) {
                s.confirmPressed = false;
                s.leftPressed = false;
                s.rightPressed = false;
            }
            const {
                p,
                a
            } = state.listen;

            if (backKey || (padDown & ((1 << BTN.B) | (1 << BTN.START)))) {
                state.listen = null;
                return null;
            }
            const code = pressed(codes, a);
            if (code) {
                bind(game, p, a, code);
                consumeClick(game);
                return null;
            }


            const ptr = game.input && game.input.pointer;
            if (ptr && ptr.clicked) {
                const k = clickIdx(game, 'ctlkey');
                consumeClick(game);
                if (k >= 0 && pickable(k >> 1, k & 1)) {
                    state.r = k >> 1;
                    state.c = k & 1;
                    listen(state.c, ACTIONS[state.r].id);
                } else state.listen = null;
            }
            return null;
        }

        if (typed.includes('Backspace')) return 'back';


        if (dy) {
            let r = state.r;
            for (let n = 0; n < ROWS + 1; n++) {
                r = Math.max(0, Math.min(BTN_ROW, r + dy));
                if (pickable(r, state.c)) break;
            }
            if (!pickable(r, state.c)) state.c = 0;
            state.r = r;
        }
        if (dx) {
            const c = Math.max(0, Math.min(COLS - 1, state.c + dx));
            if (pickable(state.r, c)) state.c = c;
        }
        const hk = hoverMovedIdx(game, 'ctlkey');
        if (hk >= 0 && pickable(hk >> 1, hk & 1)) {
            state.r = hk >> 1;
            state.c = hk & 1;
        }
        const hp = hoverMovedIdx(game, 'ctlpad');
        if (hp >= 0 && pickable(hp, PAD_COL)) {
            state.r = hp;
            state.c = PAD_COL;
        }
        const hb = hoverMovedIdx(game, 'ctlbtn');
        if (hb >= 0) {
            state.r = BTN_ROW;
            state.c = hb;
        }

        const ck = clickIdx(game, 'ctlkey');
        if (ck >= 0 && pickable(ck >> 1, ck & 1)) {
            consumeClick(game);
            state.r = ck >> 1;
            state.c = ck & 1;
            listen(state.c, ACTIONS[state.r].id);
            return null;
        }
        const cp = clickIdx(game, 'ctlpad');
        if (cp >= 0 && pickable(cp, PAD_COL)) {
            consumeClick(game);
            state.r = cp;
            state.c = PAD_COL;
            listen(PAD_COL, ACTIONS[cp].id);
            return null;
        }
        const cb = clickIdx(game, 'ctlbtn');
        if (cb >= 0) {
            state.r = BTN_ROW;
            state.c = cb;
            confirm = true;
        }

        if (confirm) {
            if (state.r !== BTN_ROW) {
                listen(state.c, ACTIONS[state.r].id);
                return null;
            }
            if (state.c === 1) return 'back';
            resetKeys();
            resetPadButtons();
            try {
                track('keybind', {
                    act: 'reset'
                });
            } catch (e) {}
            for (let p = 0; p < 2; p++) {
                for (const a of ACTIONS)
                    if (DEFAULT_KEYS[p][a.id].length) state.flash.push({
                        p,
                        a: a.id,
                        kind: 'set',
                        t: 0
                    });
            }
            for (const a of PAD_ACTIONS)
                if (PAD_DEFAULTS[a.id].length) state.flash.push({
                    p: PAD_COL,
                    a: a.id,
                    kind: 'set',
                    t: 0
                });
            say(t('BACK ON THE DEFAULT KEYS'), false);
            sfx(game, 'cardSelect');
        }
        return null;
    },

    render(game, ctx) {
        fit(game);
        widen(ctx);
        const tt = state.t;
        screenFrame(ctx, t('CONTROLS'), tt);

        ctx.save();
        ctx.textBaseline = 'alphabetic';
        if (OX) ctx.translate(OX, 0);
        if (K !== 1) ctx.scale(K, K);


        ctx.fillStyle = PX.w > 300 ? INK_DIM : INK_FAINT;
        const cap = t("PLAYER 1'S KEYS ARE ALSO USED ONLINE  ·  ONE GAMEPAD LAYOUT FOR EVERY PAD");
        tracked(ctx, cap, VW / 2, CAP_Y, fitIn(ctx, cap, PX.w > 300 ? VW - 80 : VW - 120, PX.cap, 4));


        for (let c = 0; c < COLS; c++) {
            const x = cellX(c);
            ctx.fillStyle = c === PAD_COL ? PAD_INK : TEAM[c];
            const head = c === PAD_COL ? t('GAMEPAD') : t('PLAYER {n}', {
                n: c + 1
            });
            tracked(ctx, head, x + CW[c] / 2, HEAD_Y, fitIn(ctx, head, CW[c] - 20, PX.head, 8));
            ctx.fillRect(x, HEAD_Y + 14, CW[c], 3);
        }

        const L = state.listen;
        for (let r = 0; r < ROWS; r++) {
            const a = ACTIONS[r];
            const y = rowY(r);
            const rowOn = !L && state.r === r;
            ctx.fillStyle = rowOn || (L && L.a === a.id) ? INK : INK_DIM;
            const name = actionName(a.id);
            tracked(ctx, name, X0 + 16, y + 7, fitIn(ctx, name, LABEL_W - 40, PX.name, 5), 'left');
            ctx.fillStyle = HAIR;
            ctx.fillRect(X0, y + ROW_H / 2 - 1, TABLE_W, 1);
            for (let c = 0; c < COLS; c++) drawCell(ctx, r, c, tt);
        }

        ctx.restore();


        const btnY = Math.round((rowY(ROWS - 1) + ROW_H + 64) * K);
        drawItems(ctx, W, btnY, [t('RESET TO DEFAULTS'), t('BACK')], !L && state.r === BTN_ROW ? state.c : -1, tt, 'ctlbtn');



        const nt = state.notice;
        if (nt) {
            ctx.globalAlpha = Math.min(1, (NOTICE_LIFE - nt.t) / 0.5);
            ctx.fillStyle = nt.warn ? BAD : GOOD;
            const npx = Math.ceil(PX.note * K);
            const tk = fitIn(ctx, nt.text, W - 80, npx, 5);
            const above = (rowY(ROWS - 1) - CELL_H / 2 + CELL_H) * K,
                under = btnY - 36;
            tracked(ctx, nt.text, W / 2, Math.round((above + under) / 2 + npx * 0.36), tk);
            ctx.globalAlpha = 1;
        }


        if (!isTouch() || L) {
            let line;
            if (L && L.p === PAD_COL) {
                line = t('PRESS THE NEW GAMEPAD BUTTON FOR {action}', {
                        action: actionName(L.a)
                    }) +
                    '     ' + padHint([
                        ['[START]', 'CANCEL']
                    ]);
            } else if (!L && padActive()) {
                line = padHint([
                    ['[DPAD]', 'CHOOSE'],
                    ['[A]', 'CHANGE'],
                    ['[B]', 'BACK']
                ]);
            } else if (L) {
                const who = {
                    n: L.p + 1,
                    action: actionName(L.a)
                };
                line = (actionInfo(L.a) || {}).mouse ?
                    t('PRESS THE NEW KEY OR MOUSE BUTTON FOR PLAYER {n}: {action}     BACKSPACE  CANCEL', who) :
                    t('PRESS THE NEW KEY FOR PLAYER {n}: {action}     BACKSPACE  CANCEL', who);
                if (padActive()) line += '     ' + padHint([
                    ['[B]', 'CANCEL']
                ]);
            } else {
                const k = (a) => actionLabel(0, a) || '—';
                line = t('{keys}  CHOOSE     {ok} / CLICK  CHANGE     BACKSPACE  BACK', {
                    keys: [k('up'), k('left'), k('down'), k('right')].join(' '),
                    ok: k('select')
                });
            }


            hint(ctx, W, H - 90, line, tt, W - 80, PX.hint);
        }
    },
};

function drawCell(ctx, r, c, tt) {
    const a = ACTIONS[r].id;
    const x = cellX(c),
        y = rowY(r),
        CELL_W = CW[c];

    const top = y - CELL_H / 2 - 1,
        cx = x + CELL_W / 2;
    if (c === PAD_COL && !pickable(r, c)) {

        ctx.fillStyle = INK_FAINT;
        const fixed = padText(PAD_FIXED[a] || '—');
        tracked(ctx, fixed, cx, y + 7, fitIn(ctx, fixed, CELL_W - 28, PX.fixed, 3));
        return;
    }
    if (!pickable(r, c)) {

        ctx.fillStyle = INK_FAINT;
        ctx.globalAlpha = 0.5;
        ctx.font = font(PX.w, PX.cell);
        tracked(ctx, '—', cx, y + 7, 0);
        ctx.globalAlpha = 1;
        return;
    }
    const pad = c === PAD_COL;
    if (pad) addHit('ctlpad', r, OX + x * K, top * K, CELL_W * K, CELL_H * K);
    else addHit('ctlkey', r * 2 + c, OX + x * K, top * K, CELL_W * K, CELL_H * K);

    const L = state.listen;
    const waiting = !!(L && L.p === c && L.a === a);
    const on = waiting || (!L && state.r === r && state.c === c);
    const keys = pad ? padButtonsOf(a) : keysOf(c, a);
    const lost = pad ? (!keys.length && PAD_DEFAULTS[a].length > 0) : (!keys.length && DEFAULT_KEYS[c][a].length > 0);

    ctx.fillStyle = on ? ACCENT_SOFT : 'rgba(255,255,255,0.025)';
    ctx.fillRect(x, top, CELL_W, CELL_H);
    let edge = on ? ACCENT_LINE : BOX;
    let lw = 1;
    for (const f of state.flash) {
        if (f.p !== c || f.a !== a) continue;
        if (f.kind === 'set') {
            edge = GOOD;
            lw = 2;
            ctx.globalAlpha = 1 - f.t / SET_FLASH;
        } else {
            edge = BAD;
            lw = 2;
            ctx.globalAlpha = 0.55 + 0.45 * Math.sin(f.t * 9);
        }
    }
    if (waiting) {
        edge = ACCENT;
        lw = 2;
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(tt * 6);
    }
    ctx.strokeStyle = edge;
    ctx.lineWidth = lw;
    ctx.strokeRect(x + 0.5, top + 0.5, CELL_W - 1, CELL_H - 1);
    ctx.globalAlpha = 1;
    if (on) {
        ctx.fillStyle = ACCENT_LINE;
        ctx.fillRect(x, top, 3, CELL_H);
    }

    let text, ink;
    if (waiting) {
        text = pad ? t('PRESS A BUTTON') : t('PRESS A KEY');
        ink = ACCENT;
        ctx.globalAlpha = 0.7 + 0.3 * Math.sin(tt * 6);
    } else if (pad && a === 'down') {

        text = padText('[LSTICK] ▼') + (keys.length ? '  /  ' + padActionLabel(a) : '');
        ink = on ? INK : 'rgba(232,232,240,0.86)';
    } else if (keys.length) {
        text = pad ? padActionLabel(a) : actionLabel(c, a);
        ink = on ? INK : 'rgba(232,232,240,0.86)';
    } else if (lost) {
        text = t('NOT SET');
        ink = BAD;
    } else {
        text = '—';
        ink = INK_FAINT;
    }
    ctx.fillStyle = ink;
    tracked(ctx, text, cx, y + 7, fitIn(ctx, text, CELL_W - 28, PX.cell, 3, on ? PX.on : PX.w));
    ctx.globalAlpha = 1;
}


export function _controlsState() {
    return state;
}
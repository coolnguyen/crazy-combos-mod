/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























import {
    t
} from '../../i18n.js';
import {
    isTouch
} from '../device.js';
import {
    clearAdTop
} from '../adtop.js';
import {
    keysOf
} from '../../core/bindings.js';
import {
    CHAT_MAX,
    chatOf,
    chatLive,
    sendChat
} from './chat.js';



const MOVE_ACTIONS = ['left', 'right', 'up', 'down', 'jump'];
const isMove = (code) => MOVE_ACTIONS.some((a) => keysOf(0, a).includes(code));
const HOLD_SPAM_MS = 350;
const CHORD_MS = 160;










export function createSpamWatch() {
    const down = new Map();
    return {
        down(code, repeat, ms) {
            if (!isMove(code)) return false;
            if (repeat) return true;
            for (const [c, at] of down) {
                if (c !== code && ms - at >= CHORD_MS) {
                    down.set(code, ms);
                    return true;
                }
            }
            if (!down.has(code)) down.set(code, ms);
            return false;
        },
        up(code) {
            down.delete(code);
        },



        text(v) {
            return (/^[wasd\s]*$/i.test(v) && (/([wasd])\1\1/i.test(v) || /[wasd]{4}/i.test(v))) || /^\s{2,}$/.test(v);
        },
        tick(ms) {
            for (const at of down.values())
                if (ms - at >= HOLD_SPAM_MS) return true;
            return false;
        },
        held() {
            return [...down.keys()];
        },
        reset() {
            down.clear();
        },
    };
}



const BOX_W = 620;
const BOX_H = 54;
const BOX_Y = 136;
const BOX_Y_TOUCH = 112;

let ui = null;
let open = false;
let gameRef = null;
let draft = '';
let preHeld = new Set();
const watch = createSpamWatch();
let lastRect = '';
let btn = null;
let boxAt = null;
let installed = false;

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const canUseDom = () => typeof document !== 'undefined' && !!document.body && typeof document.createElement === 'function';
const canvasEl = () => (typeof document !== 'undefined' ? document.getElementById('game') : null);


export function setChatButton(rect) {
    btn = rect;
}






export function setChatBoxAt(rect) {
    boxAt = rect;
}






let gap = null;
export function setChatGap(x0, x1, y0, y1) {
    gap = {
        x0,
        x1,
        y0,
        y1,
        t: now()
    };
}


export function _chatBoxAt() {
    return boxAt;
}

export function _chatGap() {
    return gap && now() - gap.t < 400 ? { ...gap
    } : null;
}

export function chatBoxOpen() {
    return open;
}

const CSS = `
.cbx-root{position:fixed;z-index:40;display:none;box-sizing:border-box;align-items:center;gap:6px;
  background:rgba(7,7,11,.86);border:1px solid rgba(200,200,210,.28);border-radius:10px;
  box-shadow:0 8px 28px rgba(0,0,0,.45);padding:0 6px 0 12px;touch-action:manipulation;cursor:auto;
  -webkit-user-select:text;user-select:text}
.cbx-root.cbx-on{display:flex}
.cbx-root:focus-within{border-color:rgba(77,227,220,.75)}
.cbx-in{flex:1;min-width:0;height:100%;box-sizing:border-box;background:transparent;border:0;outline:none;
  color:#f2f2f5;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;padding:0;
  -webkit-user-select:text;user-select:text}
.cbx-in::placeholder{color:rgba(200,200,210,.5);letter-spacing:.12em;font-weight:300}
.cbx-go{flex:none;border:0;border-radius:8px;background:rgba(77,227,220,.14);color:#4de3dc;cursor:pointer;
  display:flex;align-items:center;justify-content:center;padding:0}
.cbx-go:hover,.cbx-go:focus-visible{background:rgba(77,227,220,.26);outline:none}
.cbx-go svg{width:55%;height:55%;fill:currentColor}
`;

function build() {
    if (ui || !canUseDom()) return ui;
    if (!document.getElementById('cbx-css')) {
        const st = document.createElement('style');
        st.id = 'cbx-css';
        st.textContent = CSS;
        document.head.appendChild(st);
    }
    const root = document.createElement('div');
    root.className = 'cbx-root';
    root.setAttribute('data-freetext', '');
    const input = document.createElement('input');
    input.className = 'cbx-in';
    input.type = 'text';
    input.maxLength = CHAT_MAX;
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('enterkeyhint', 'send');
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'cbx-go';
    go.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5 21.5 12 3 3.5l.02 6.6L15 12 3.02 13.9z"/></svg>';
    root.append(input, go);

    for (const ev of ['mousedown', 'pointerdown', 'touchstart', 'wheel']) {
        root.addEventListener(ev, (e) => e.stopPropagation(), {
            passive: true
        });
    }


    go.addEventListener('pointerdown', (e) => e.preventDefault());
    go.addEventListener('mousedown', (e) => e.preventDefault());
    go.addEventListener('click', () => submit());
    input.addEventListener('keydown', onKeyDown);
    input.addEventListener('keyup', onKeyUp);
    input.addEventListener('input', onInput);
    input.addEventListener('blur', () => {
        if (open) setTimeout(() => {
            if (open && document.activeElement !== input) close('blur');
        }, 0);
    });
    document.body.appendChild(root);
    ui = {
        root,
        input,
        go
    };
    return ui;
}

function onKeyDown(e) {
    if (!open) return;
    if (e.isComposing || e.keyCode === 229) return;
    if (preHeld.has(e.code)) {

        e.preventDefault();
        return;
    }
    if (e.key === 'Enter') {
        e.preventDefault();
        submit();
        return;
    }
    if (e.key === 'Backspace' && ui.input.value === '') {
        e.preventDefault();
        close('backspace');
        return;
    }
    if (e.key === 'Tab') {
        e.preventDefault();
        close('tab');
        return;
    }
    if (watch.down(e.code, e.repeat, now())) {
        e.preventDefault();
        spam();
    }
}

function onKeyUp(e) {
    watch.up(e.code);
    preHeld.delete(e.code);
}

function onInput() {
    if (!open) return;
    if (watch.text(ui.input.value)) spam();
}


function spam() {
    const g = gameRef;
    const give = watch.held();
    draft = '';
    close('spam');
    try {
        if (g && g.input && g.input.holdKeys) g.input.holdKeys(give);
    } catch (e) {}
}

function submit() {
    if (!open) return;
    const v = ui.input.value;
    draft = '';
    if (v.trim() && gameRef) sendChat(gameRef, v);
    close('sent');
}


export function openChatBox(game) {
    if (open) return true;
    if (!chatLive(game) || !build()) return false;
    gameRef = game;
    open = true;
    watch.reset();
    preHeld = new Set();
    try {
        if (game.input && game.input.heldCodes) preHeld = game.input.heldCodes();
    } catch (e) {}
    const c = chatOf(game);
    c.boxOpen = true;
    c.unread = 0;
    ui.input.placeholder = isTouch() ? t('TYPE A MESSAGE') : t('TYPE A MESSAGE - ENTER TO SEND');
    ui.go.setAttribute('aria-label', t('SEND'));
    ui.input.value = draft;
    lastRect = '';
    place(game);
    ui.root.classList.add('cbx-on');
    try {
        ui.input.focus({
            preventScroll: true
        });
    } catch (e) {}
    try {
        const n = ui.input.value.length;
        ui.input.setSelectionRange(n, n);
    } catch (e) {}
    return true;
}


export function closeChatBox(why = 'close') {
    close(why);
}

function close(why) {
    if (!open) return;
    open = false;
    if (why !== 'spam' && why !== 'sent' && ui) draft = ui.input.value;
    watch.reset();
    preHeld = new Set();
    if (gameRef) chatOf(gameRef).boxOpen = false;
    if (ui) {
        ui.root.classList.remove('cbx-on');
        ui.input.value = '';
        try {
            ui.input.blur();
        } catch (e) {}
    }
    try {
        const c = canvasEl();
        if (c && c.focus) c.focus({
            preventScroll: true
        });
    } catch (e) {}
}


function place(game) {
    const c = canvasEl();
    if (!c || !ui) return;
    const r = c.getBoundingClientRect();
    const vw = (game.view && game.view.w) || 1920;
    if (!(r.width > 0)) return;
    const k = r.width / vw;
    const sf = game.safe || {
        top: 0
    };
    const at = boxAt;
    let w = at ? at.w * k : Math.min(BOX_W * k, r.width - 24);

    const y = at ? at.y : clearAdTop(game, (isTouch() ? BOX_Y_TOUCH : BOX_Y) + (sf.top || 0), vw / 2 - w / k / 2, vw / 2 + w / k / 2, 8);
    const h = at ? at.h * k : Math.max(BOX_H * k, 36);
    let left = at ? r.left + at.x * k : r.left + r.width / 2 - w / 2;

    const gp = !at && gap && now() - gap.t < 400 ? gap : null;
    if (gp && y < gp.y1 && y + h / k > gp.y0) {
        w = Math.max(120 * k, Math.min(w, (gp.x1 - gp.x0 - 24) * k));
        left = r.left + ((gp.x0 + gp.x1) / 2) * k - w / 2;
    }
    const key = `${r.left}|${r.top}|${r.width}|${y}|${at ? at.x + ',' + at.w + ',' + at.h : ''}|${gp ? gp.x0 + ',' + gp.x1 : ''}`;
    if (key === lastRect) return;
    lastRect = key;
    const st = ui.root.style;
    st.left = `${Math.round(left)}px`;
    st.top = `${Math.round(r.top + y * k)}px`;
    st.width = `${Math.round(w)}px`;
    st.height = `${Math.round(h)}px`;

    ui.input.style.fontSize = `${Math.max(16, Math.round(21 * k))}px`;
    const g = Math.round(h - 12);
    ui.go.style.width = `${g}px`;
    ui.go.style.height = `${g}px`;
}


export function tickChatBox(game) {
    if (!open) return;
    if (!chatLive(game)) {
        close('dead');
        return;
    }
    place(game);
    if (watch.tick(now())) spam();
}


function viewPoint(game, e) {
    const c = canvasEl();
    if (!c) return null;
    const r = c.getBoundingClientRect();
    if (!(r.width > 0) || !(r.height > 0)) return null;
    const vw = (game.view && game.view.w) || 1920;
    const vh = (game.view && game.view.h) || 1080;
    return {
        x: (e.clientX - r.left) * (vw / r.width),
        y: (e.clientY - r.top) * (vh / r.height)
    };
}





export function installChatBox(game) {
    if (installed || typeof window === 'undefined' || !window.addEventListener) return;
    installed = true;
    gameRef = game;
    window.addEventListener('pointerdown', (e) => {
        const g = gameRef || game;
        if (ui && ui.root.contains(e.target)) return;
        const b = btn;
        const p = b ? viewPoint(g, e) : null;
        if (b && p && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {

            e.preventDefault();
            e.stopPropagation();
            if (open) close('button');
            else openChatBox(g);
            return;
        }
        if (open) close('click');
    }, true);


    window.addEventListener('pointerup', () => {
        if (open && ui && document.activeElement !== ui.input) {
            try {
                ui.input.focus({
                    preventScroll: true
                });
            } catch (e) {}
        }
    }, true);
    window.addEventListener('resize', () => {
        lastRect = '';
    });
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






























import {
    saveGet,
    saveSet
} from '../../save.js';
import {
    chatDisabledBySdk,
    sdkData
} from '../../sdk.js';
import {
    N_
} from '../../i18n.js';


export const CHAT_MAX = 80;

export const CHAT_STATES = {
    fighting: true,
    spawning: true,
    roundEnd: true,
    cardPick: true,
    matchEnd: true
};
const LOG_MAX = 40;
const PENDING_MAX = 8;
const NOTICE_LIFE = 3.2;

const KEY = 'br_chat';
const RECHECK_MS = 2000;
let setting = null;
let missAt = -Infinity;

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());












export function chatSetting() {
    if (setting !== null) return setting;
    const store = sdkData();
    const tm = now();
    if (!store && tm - missAt < RECHECK_MS) return true;
    let raw = null;
    try {
        raw = saveGet(KEY);
    } catch (e) {
        raw = null;
    }
    if (raw == null) {
        if (store) setting = true;
        else missAt = tm;
        return true;
    }
    setting = raw !== '0';
    return setting;
}


export function _resetChatSetting() {
    setting = null;
    missAt = -Infinity;
}

export function setChatSetting(on) {
    setting = !!on;
    try {
        saveSet(KEY, setting ? '1' : '0');
    } catch (e) {}
    return setting;
}

export function toggleChatSetting() {
    return setChatSetting(!chatSetting());
}


export function chatOf(game) {
    return game.chat || (game.chat = {
        lines: [],
        q: 0,
        notice: null,
        unread: 0,
        boxOpen: false,
        listeners: [],
    });
}


export function chatEnabled(game) {
    const net = game && game.net;
    if (!net || !net.chatCap || net.status !== 'connected') return false;
    if (!chatSetting()) return false;
    return !chatDisabledBySdk();
}







export function lobbyChat(game) {
    const net = game && game.net;
    if (!net || net.playing || !net.code || !(net.slot >= 0)) return false;
    if (!net.menu || net.menu.screen !== 'lobby') return false;
    const meta = net.roomState && net.roomState.meta;
    return !!meta && !meta.ltm && !meta.sandbox && !meta.pq;
}


export function chatLive(game) {
    if (!chatEnabled(game)) return false;
    const net = game.net;
    if (lobbyChat(game)) return true;
    if (!game.online || !net.playing || net.slot < 0) return false;
    const m = game.match;
    if (m && m.sandbox) return false;
    if (game.versus && game.versus.active) return false;
    return !!CHAT_STATES[game.state];
}


export function cleanLine(raw) {
    if (typeof raw !== 'string') return '';
    let s = raw
        .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
        .replace(/[​-‏‪-‮⁠-⁤⁦-⁩﻿]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    if ([...s].length > CHAT_MAX) s = [...s].slice(0, CHAT_MAX).join('').trim();
    return s;
}






export function onChatLine(game, fn) {
    const c = chatOf(game);
    c.listeners.push(fn);
    return () => {
        const i = c.listeners.indexOf(fn);
        if (i >= 0) c.listeners.splice(i, 1);
    };
}

function push(c, line) {
    c.lines.push(line);
    if (c.lines.length > LOG_MAX) c.lines.splice(0, c.lines.length - LOG_MAX);
}

function tell(c, line) {
    for (const fn of c.listeners.slice()) {
        try {
            fn(line);
        } catch (e) {}
    }
}





export function sendChat(game, raw) {
    const text = cleanLine(raw);
    if (!text || !chatLive(game)) return false;
    const net = game.net;
    if (typeof net.chatSend !== 'function') return false;
    const c = chatOf(game);
    const q = ++c.q;
    push(c, {
        s: net.slot,
        x: text,
        age: 0,
        me: true,
        pending: true,
        q
    });
    c.notice = null;
    net.chatSend(q, text);
    return true;
}


const NOTICE = {
    blocked: N_('NOT SENT - KEEP IT ABOUT THE GAME'),
    filtered: N_('NOT SENT - KEEP IT ABOUT THE GAME'),
    link: N_('NOT SENT - NO LINKS OR CONTACT INFO'),
    email: N_('NOT SENT - NO LINKS OR CONTACT INFO'),
    phone: N_('NOT SENT - NO LINKS OR CONTACT INFO'),
    contact: N_('NOT SENT - NO LINKS OR CONTACT INFO'),
    slow: N_('SLOW DOWN'),
    repeat: N_('YOU ALREADY SAID THAT'),
    muted: N_('CHAT MUTED FOR {n}S'),
};
const NOTICE_OTHER = N_('MESSAGE NOT SENT');

function notice(c, why, ms) {
    c.notice = {
        key: NOTICE[why] || NOTICE_OTHER,
        n: Math.max(1, Math.ceil((ms || 0) / 1000)),
        age: 0
    };
}







export function receiveChat(game, msg) {
    if (!msg || typeof msg !== 'object') return;
    const c = chatOf(game);
    const net = game.net;
    const q = typeof msg.q === 'number' ? msg.q : null;
    if (q !== null) {
        const i = c.lines.findIndex((l) => l.pending && l.q === q);
        if (msg.no) {
            if (i >= 0) c.lines.splice(i, 1);
            if (msg.no !== 'empty') notice(c, String(msg.no), msg.ms);
            return;
        }
        if (typeof msg.x !== 'string') return;
        if (i < 0) return;
        const mine = c.lines[i];
        mine.pending = false;
        mine.x = cleanLine(msg.x) || mine.x;
        tell(c, mine);
        return;
    }
    if (typeof msg.s !== 'number' || typeof msg.x !== 'string') return;
    if (!chatEnabled(game)) return;
    const s = msg.s | 0;
    const x = cleanLine(msg.x);
    if (!x || (net && s === net.slot)) return;
    const line = {
        s,
        x,
        age: 0,
        me: false,
        pending: false,
        q: 0
    };
    push(c, line);
    if (!c.boxOpen) c.unread++;
    tell(c, line);
}


export function tickChat(game, rdt) {
    const c = chatOf(game);
    const net = game.net;
    if ((game.state === 'menu' || !net || !net.playing) && !lobbyChat(game)) {
        if (c.lines.length) c.lines.length = 0;
        c.notice = null;
        c.unread = 0;
        return;
    }
    if (c.notice) {
        c.notice.age += rdt;
        if (c.notice.age > NOTICE_LIFE) c.notice = null;
    }
    for (let i = c.lines.length - 1; i >= 0; i--) {
        const l = c.lines[i];
        l.age += rdt;
        if (l.pending && l.age > PENDING_MAX) {
            c.lines.splice(i, 1);
            notice(c, 'lost');
        }
    }
}


export function lastLineOf(game, s, maxAge) {
    const L = chatOf(game).lines;
    for (let i = L.length - 1; i >= 0; i--) {
        const l = L[i];
        if (l.age > maxAge) return null;
        if (l.s === s) return l;
    }
    return null;
}
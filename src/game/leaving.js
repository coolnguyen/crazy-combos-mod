/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

































import {
    t
} from '../i18n.js';
import {
    saveGet,
    saveSet,
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    track
} from '../analytics.js';
import {
    takeCoins,
    dayKey
} from './progression.js';
import {
    getPlaytime
} from './progress.js';


export const LEAVE_FINE = 30;

export const STALL_MS = 3500;

export const BAD_RTT = 450;

const KEY = 'br_leaves';
const QUEUE = 'br_leave_q';
const ART = {
    warn: 'assets/news/leave-warn.jpg',
    fine: 'assets/news/leave-fine.jpg',
    notice: 'assets/news/u3-leave.jpg'
};

const NOTICE_KEY = 'br_leave_notice';

export const NOTICE_MIN_SECS = 15 * 60;
const NOTICE_DWELL = 0.8;

let due = null;
let ui = null;

const now = () => Date.now();





export function leaveExempt(game) {
    const net = game && game.net;
    const m = game && game.match;
    if (!game || !game.online || !net || !net.playing) return 'offline';
    if (net.pocket) return 'pocket';


    if (!net.vsBot && !net.fromQueue) return 'private';
    if (game.tutorial) return 'tutorial';
    if (!m) return 'nomatch';
    if (m.sandbox || (m.meta && m.meta.sandbox)) return 'sandbox';
    if (m.intro > 0 || m.first) return 'intro';
    if (m.state === 'menu' || m.state === 'matchEnd' || m.winner >= 0) return 'over';
    if (m.rageQuit || net.peerGone || net.forfeitPending) return 'theyleft';




    if (net.localBot && net.localBot.active) return '';
    const rx = Number(net._rxAt) || 0;
    if (rx > 0 && now() - rx > STALL_MS) return 'stall';
    if ((Number(net.rtt) || 0) > BAD_RTT) return 'lag';
    return '';
}

function record(day) {
    const r = saveGetJson(KEY, null);
    return r && r.day === day ? {
        day,
        n: r.n | 0
    } : {
        day,
        n: 0
    };
}



const mapOf = (game) => (game && game.map && typeof game.map.name === 'string' && game.map.name) || undefined;





function settle(day, how, afk = false, map = undefined) {
    const r = record(day);
    r.n += 1;
    saveSetJson(KEY, r);
    let kind = 'warn';
    let coins = 0;
    if (r.n > 1) {
        kind = 'fine';
        try {
            coins = takeCoins(LEAVE_FINE);
        } catch (e) {
            coins = 0;
        }
    }
    due = {
        kind: afk ? (kind === 'fine' ? 'afkfine' : 'afkwarn') : kind,
        coins
    };

    if (!noticeState()) noticeDecide('skip');
    try {
        track('leave_penalty', {
            kind,
            coins,
            n: r.n,
            how,
            map
        });
    } catch (e) {}
    return { ...due,
        n: r.n
    };
}









export function noteAfkKick(game, kind = 'idle') {
    if (afkPenaltyExempt(game)) return null;
    return settle(dayKey(), kind === 'away' ? 'afk_away' : 'afk_idle', true, mapOf(game));
}


export function afkPenaltyExempt(game) {
    const net = game && game.net;
    const m = game && game.match;
    if (!game || !game.online || !net || !net.playing) return 'offline';
    if (net.pocket) return 'pocket';
    if (!net.vsBot && !net.fromQueue) return 'private';
    if (game.tutorial) return 'tutorial';
    if (!m) return 'nomatch';
    if (m.sandbox || (m.meta && m.meta.sandbox)) return 'sandbox';
    if (m.intro > 0 || m.first) return 'intro';
    if (m.state === 'menu' || m.state === 'matchEnd' || m.winner >= 0) return 'over';
    return '';
}

const AFK_NOTICE_KEY = 'br_afk_notice';




export function queueAfkNotice() {
    let seen = '';
    try {
        seen = saveGet(AFK_NOTICE_KEY) || '';
    } catch (e) {
        seen = '';
    }
    if (seen) return false;
    try {
        saveSet(AFK_NOTICE_KEY, 'shown');
    } catch (e) {}
    if (due) return false;
    due = {
        kind: 'afknotice',
        coins: 0
    };
    return true;
}





export function noteLeave(game, how = 'menu') {
    const why = leaveExempt(game);
    if (why) {
        try {
            if (why === 'stall' || why === 'lag') track('leave_excused', {
                why,
                how,
                map: mapOf(game)
            });
        } catch (e) {}
        return null;
    }
    return settle(dayKey(), how, false, mapOf(game));
}





export function noteClose(game) {
    if (leaveExempt(game)) return false;
    saveSetJson(QUEUE, {
        day: dayKey(),
        at: now(),
        map: mapOf(game)
    });
    return true;
}


function settleQueued() {
    const q = saveGetJson(QUEUE, null);
    if (!q || !q.day) return;
    saveSetJson(QUEUE, null);

    settle(dayKey(), 'close', false, typeof q.map === 'string' && q.map ? q.map.slice(0, 40) : undefined);
}

let queueRead = false;

try {
    if (typeof addEventListener === 'function') {
        addEventListener('pageshow', (e) => {
            if (e && e.persisted) queueRead = false;
        });
    }
} catch (e) {}





export function updateLeaving(game, {
    others = false
} = {}) {
    if (!queueRead) {
        queueRead = true;
        try {
            settleQueued();
        } catch (e) {}
    }
    if (ui || !due || others) return;
    if (!game || game.tutorial || (game.state && game.state !== 'menu')) return;
    const d = due;
    due = null;
    openLeavePopup(d);
}









let notice = null;
let noticeDwell = 0;

function noticeState() {
    if (notice === null) {
        try {
            notice = saveGet(NOTICE_KEY) || '';
        } catch (e) {
            notice = '';
        }
    }
    return notice;
}

function noticeDecide(v) {
    notice = v;
    try {
        saveSet(NOTICE_KEY, v);
    } catch (e) {}
}


export function maybeShowLeaveNotice(game, idle = true, {
    wait = false
} = {}) {
    if (ui || noticeState()) {
        noticeDwell = 0;
        return false;
    }
    if (!idle || wait || due || !canShow()) {
        noticeDwell = 0;
        return false;
    }
    if (game && (game.tutorial || (game.state && game.state !== 'menu'))) {
        noticeDwell = 0;
        return false;
    }
    noticeDwell += (game && game.time && game.time.realDt) || 0;
    if (noticeDwell < NOTICE_DWELL) return false;
    noticeDwell = 0;
    let secs = 0;
    try {
        secs = getPlaytime() || 0;
    } catch (e) {
        secs = 0;
    }
    if (secs < NOTICE_MIN_SECS) {
        noticeDecide('skip');
        return false;
    }
    noticeDecide('shown');
    return openLeavePopup({
        kind: 'notice'
    });
}


export function leaveDue() {
    return !!due;
}

export function leaveBusy() {
    return !!ui;
}



const CSS = `
.lv-root{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;
  background:rgba(6,6,10,.72);touch-action:auto;cursor:auto;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#f2f2f5;
  padding:16px;padding-top:calc(16px + var(--cc-adband,0px));box-sizing:border-box}
.lv-panel{position:relative;width:min(560px,100%);max-height:100%;overflow:auto;box-sizing:border-box;
  background:#12121a;border:1px solid rgba(255,255,255,.14);border-radius:14px;
  padding:20px 20px 18px;box-shadow:0 18px 60px rgba(0,0,0,.55);text-align:center}
.lv-x{position:absolute;top:8px;right:8px;width:40px;height:40px;border:0;border-radius:10px;
  background:transparent;color:#c9c9d2;font-size:26px;line-height:40px;cursor:pointer;padding:0}
.lv-x:hover,.lv-x:focus-visible{background:rgba(255,255,255,.08);color:#fff;outline:none}
.lv-head{font-weight:600;font-size:13px;letter-spacing:.26em;margin:2px 40px 12px;color:#ffb04a}
.lv-fine .lv-head{color:#ff6b6b}
.lv-notice .lv-head{color:#ffd35a}
.lv-small{font-size:12px;letter-spacing:.1em;line-height:1.4;margin:6px 0 0;color:#8f8fa0}
.lv-art{position:relative;width:100%;aspect-ratio:16/9;margin:0 0 14px;border-radius:10px;overflow:hidden;
  background:radial-gradient(ellipse at 50% 60%,#262233 0%,#0b0b11 72%)}
.lv-art img{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover}
.lv-coins{font-weight:800;font-size:34px;letter-spacing:.06em;line-height:1.1;margin:0 0 6px;color:#ff6b6b}
.lv-title{font-weight:700;font-size:22px;letter-spacing:.05em;line-height:1.2;margin:0 0 8px}
.lv-body{font-size:14px;letter-spacing:.06em;line-height:1.45;color:#b4b4c2;margin:0 0 6px}
.lv-note{font-weight:600;font-size:13px;letter-spacing:.12em;line-height:1.4;margin:10px 0 0;color:#ffb04a}
.lv-row{display:flex;justify-content:center;margin-top:16px}
.lv-btn{min-width:150px;height:46px;border-radius:10px;border:1px solid #ffd35a;background:#ffd35a;color:#15151c;
  font:inherit;font-weight:700;font-size:15px;letter-spacing:.14em;cursor:pointer;padding:0 18px}
.lv-btn:hover,.lv-btn:focus-visible{background:#ffe08a;outline:none}
/* a short window (CrazyGames' 821×462 embed, docs/MOBILE.md §2.4): the art gives
   up height so the button stays on screen (it was under the fold); the one
   margin pair that collapsed is set to what it collapsed to */
@media (max-height:660px){
.lv-panel{display:flex;flex-direction:column}
.lv-panel>*{flex-shrink:0}
.lv-panel>.lv-art{flex-shrink:1;min-height:84px}
.lv-body+.lv-note{margin-top:4px}
}
`;

function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
}

function canShow() {
    return typeof document !== 'undefined' && !!document.body && typeof document.createElement === 'function';
}


export function openLeavePopup({
    kind = 'warn',
    coins = 0
} = {}, {
    test = false
} = {}) {
    if (ui || !canShow()) return false;
    if (!document.getElementById('lv-css')) {
        const st = el('style');
        st.id = 'lv-css';
        st.textContent = CSS;
        document.head.appendChild(st);
    }
    const afk = kind === 'afkwarn' || kind === 'afkfine' || kind === 'afknotice';
    const fine = kind === 'fine' || kind === 'afkfine';
    const isNotice = kind === 'notice' || kind === 'afknotice';
    const root = el('div', 'lv-root');
    root.setAttribute('data-freetext', '');
    root.setAttribute('role', 'alertdialog');
    root.setAttribute('aria-modal', 'true');
    root.addEventListener('mousedown', (e) => e.stopPropagation());
    root.addEventListener('pointerdown', (e) => e.stopPropagation());
    root.addEventListener('wheel', (e) => e.stopPropagation());
    const panel = el('div', fine ? 'lv-panel lv-fine' : isNotice ? 'lv-panel lv-notice' : 'lv-panel');
    root.appendChild(panel);

    const x = el('button', 'lv-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', t('CLOSE'));
    x.addEventListener('click', () => close('x'));

    const art = el('div', 'lv-art');
    const img = el('img');
    img.alt = '';
    img.src = fine ? ART.fine : kind === 'notice' ? ART.notice : ART.warn;
    img.addEventListener('error', () => {
        art.style.display = 'none';
    });
    art.appendChild(img);

    panel.append(x, el('div', 'lv-head', fine ? t('PENALTY') : kind === 'afknotice' ? t('HEADS UP') : isNotice ? t('NEW RULE') : t('WARNING')), art);
    if (kind === 'afknotice') {
        panel.append(
            el('div', 'lv-title', t('STAYING AWAY GETS YOU REMOVED')),
            el('div', 'lv-body', t('IF YOU TAB OUT OR STOP PLAYING FOR 20 SECONDS IN A MATCH, YOU ARE REMOVED FROM IT. THE OTHER PLAYERS CAN\'T PLAY WHILE YOU\'RE GONE.')),
            el('div', 'lv-note', t('BEING REMOVED COUNTS AS LEAVING THE MATCH.')),
        );
    } else if (afk) {
        if (fine && coins > 0) panel.appendChild(el('div', 'lv-coins', t('-{n} COINS', {
            n: coins
        })));
        panel.append(
            el('div', 'lv-title', t('YOU WERE REMOVED FOR BEING AFK')),
            el('div', 'lv-body', t('THE OTHER PLAYERS WERE LEFT WAITING FOR YOU. IF YOU TAB OUT OR STOP PLAYING FOR 20 SECONDS, YOU ARE REMOVED.')),
            el('div', 'lv-note', fine ? t('FINISH YOUR MATCHES TO KEEP YOUR COINS.') : t('BEING REMOVED COUNTS AS LEAVING, AND CAN COST YOU COINS.')),
        );
    } else if (isNotice) {
        panel.append(
            el('div', 'lv-title', t('LEAVING MATCHES NOW HAS A PENALTY')),
            el('div', 'lv-body', t('LEAVING ENDS THE MATCH FOR THE PLAYER YOU WERE FIGHTING. THEY WERE PLAYING TO WIN, AND NOW THEY CAN\'T.')),
            el('div', 'lv-note', t('LEAVING A MATCH CAN NOW COST YOU COINS.')),
            el('div', 'lv-small', t('LOST YOUR CONNECTION? THAT NEVER COUNTS.')),
        );
    } else if (fine) {
        if (coins > 0) panel.appendChild(el('div', 'lv-coins', t('-{n} COINS', {
            n: coins
        })));
        panel.append(
            el('div', 'lv-title', t('YOU LEFT A MATCH AGAIN')),
            el('div', 'lv-body', t('LEAVING ENDS THE MATCH FOR THE PLAYER YOU WERE FIGHTING. THEY WERE PLAYING TO WIN, AND NOW THEY CAN\'T.')),
            el('div', 'lv-note', t('FINISH YOUR MATCHES TO KEEP YOUR COINS.')),
        );
    } else {
        panel.append(
            el('div', 'lv-title', t('PLEASE DON\'T LEAVE MATCHES')),
            el('div', 'lv-body', t('LEAVING ENDS THE MATCH FOR THE PLAYER YOU WERE FIGHTING. THEY WERE PLAYING TO WIN, AND NOW THEY CAN\'T.')),
            el('div', 'lv-note', t('LEAVING MATCHES CAN COST YOU COINS.')),
        );
    }
    const row = el('div', 'lv-row');
    const ok = el('button', 'lv-btn', t('GOT IT'));
    ok.type = 'button';
    ok.addEventListener('click', () => close('ok'));
    row.appendChild(ok);
    panel.appendChild(row);

    function close(how) {
        if (!ui) return;
        ui = null;
        if (!test) {
            try {
                track('leave_popup_close', {
                    kind,
                    how
                });
            } catch (e) {}
        }
        try {
            root.remove();
        } catch (e) {}
        try {
            const c = document.getElementById('game');
            if (c && c.focus) c.focus();
        } catch (e) {}
    }
    ui = {
        close
    };
    document.body.appendChild(root);
    try {
        ok.focus({
            preventScroll: true
        });
    } catch (e) {}
    return true;
}


export function closeLeavePopup() {
    if (ui) ui.close('away');
}


export function openLeaveFromUrl() {
    let k = '';
    try {
        if (typeof location === 'undefined') return false;
        if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return false;
        k = new URLSearchParams(location.search).get('leave') || '';
    } catch (e) {
        return false;
    }
    if (!['warn', 'fine', 'notice', 'afkwarn', 'afkfine', 'afknotice'].includes(k)) return false;
    return openLeavePopup({
        kind: k,
        coins: k === 'fine' || k === 'afkfine' ? LEAVE_FINE : 0
    }, {
        test: true
    });
}


export function resetLeaving() {
    if (ui) ui.close('away');
    due = null;
    queueRead = false;
    notice = null;
    noticeDwell = 0;
    try {
        saveSetJson(KEY, null);
        saveSetJson(QUEUE, null);
        saveSet(NOTICE_KEY, '');
        saveSet(AFK_NOTICE_KEY, '');
    } catch (e) {}
}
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
    addCoins
} from './progression.js';
import {
    payout
} from './payout.js';
import {
    track
} from '../analytics.js';
import {
    CONTENT,
    CONTENT_VERSION
} from './update.js';


export const SRV_COINS = 50;

export const SRV_PAY_GAP = 6 * 3600 * 1000;

export const SRV_MAX = 3;

const PROBE_MS = 5000;
const KEY = 'br_srvdown';
const OK_KEY = 'br_srvok';

const UPDATE_TAG = String((CONTENT.find((e) => e.cv === CONTENT_VERSION) || {}).id || CONTENT_VERSION);

let armed = true;
let welcomed = false;
let pending = null;
let probing = false;
let shown = 0;
let ui = null;
let probeFn = defaultProbe;

const now = () => Date.now();


export const HIDDEN_GRACE = 30 * 1000;
let hiddenNow = false;
let visibleAt = 0;


export function noteVisibility(hidden) {
    hidden = !!hidden;
    if (hiddenNow && !hidden) visibleAt = now();
    hiddenNow = hidden;
}
try {
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        hiddenNow = !!document.hidden;
        document.addEventListener('visibilitychange', () => noteVisibility(document.hidden));

        if (typeof addEventListener === 'function') {
            addEventListener('pagehide', () => noteVisibility(true));
            addEventListener('pageshow', () => noteVisibility(!!document.hidden));
        }
    }
} catch (e) {}


function wasAway() {
    return hiddenNow || (visibleAt > 0 && now() - visibleAt < HIDDEN_GRACE);
}


export function noteServerOk() {
    welcomed = true;
    armed = true;
    pending = null;
    try {
        if (saveGet(OK_KEY) !== '1') saveSet(OK_KEY, '1');
    } catch (e) {}
}

function everOk() {
    if (welcomed) return true;
    try {
        return saveGet(OK_KEY) === '1';
    } catch (e) {
        return false;
    }
}









export function noteServerLost({
    playing = false,
    screen = 'main',
    queued = false,
    update = false
} = {}) {
    if (!armed || probing || pending || shown >= SRV_MAX) return false;


    const hurt = playing || screen === 'searching' || !!update;
    if (!hurt || !everOk()) return false;

    if (wasAway()) return false;
    const why = update ? 'update' : playing ? 'match' : 'search';
    probing = true;
    let p;
    try {
        p = Promise.resolve(probeFn());
    } catch (e) {
        p = Promise.resolve(false);
    }
    p.then((up) => {
        probing = false;
        if (up && armed && !wasAway()) pending = {
            why,
            at: now()
        };
    }, () => {
        probing = false;
    });
    return true;
}


function defaultProbe() {
    if (typeof fetch !== 'function' || typeof location === 'undefined') return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    let timer = 0;
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const url = String(location.href).split('#')[0];
    const req = fetch(url, {
            method: 'HEAD',
            cache: 'no-store',
            signal: ctl ? ctl.signal : undefined
        })
        .then(() => true, () => false);
    const cap = new Promise((res) => {
        timer = setTimeout(() => {
            if (ctl) ctl.abort();
            res(false);
        }, PROBE_MS);
    });
    return Promise.race([req, cap]).finally(() => clearTimeout(timer));
}


export function _setProbe(fn) {
    probeFn = typeof fn === 'function' ? fn : defaultProbe;
}


export function srvDownDue() {
    return !!pending;
}

export function srvDownBusy() {
    return !!ui;
}

function canPay(why) {
    const rec = saveGetJson(KEY, null) || {};

    if (why === 'update') return rec.upd !== UPDATE_TAG;
    const last = Number(rec.paidAt) || 0;
    return !(last > 0 && now() - last < SRV_PAY_GAP && now() >= last);
}






export function updateSrvDown(game, {
    status = '',
    others = false
} = {}) {
    if (ui) {
        ui.status(status);
        return;
    }
    if (!pending || others) return;
    if (!game || game.tutorial || (game.state && game.state !== 'menu')) return;
    const why = pending.why;
    pending = null;
    armed = false;
    shown++;
    const pay = canPay(why);
    if (pay) {
        try {
            addCoins(SRV_COINS);
        } catch (e) {}

        payout({
            coins: SRV_COINS,
            from: 'srvdown',
            hold: () => !!ui
        });
        try {
            const rec = saveGetJson(KEY, null) || {};
            saveSetJson(KEY, { ...rec,
                paidAt: now(),
                ...(why === 'update' ? {
                    upd: UPDATE_TAG
                } : {})
            });
        } catch (e) {}
    }
    try {
        track('srv_down', {
            why,
            paid: pay ? SRV_COINS : 0
        });
    } catch (e) {}
    openSrvDown({
        coins: pay ? SRV_COINS : 0,
        status
    });
}



const CSS = `
.srv-root{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;
  background:rgba(6,6,10,.72);touch-action:auto;cursor:auto;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#f2f2f5;
  padding:16px;padding-top:calc(16px + var(--cc-adband,0px));box-sizing:border-box}
.srv-panel{position:relative;width:min(480px,100%);max-height:100%;overflow:auto;box-sizing:border-box;
  background:#12121a;border:1px solid rgba(255,255,255,.14);border-radius:14px;
  padding:22px 22px 18px;box-shadow:0 18px 60px rgba(0,0,0,.55);text-align:center}
.srv-x{position:absolute;top:8px;right:8px;width:40px;height:40px;border:0;border-radius:10px;
  background:transparent;color:#8a8a99;font-size:26px;line-height:1;cursor:pointer}
.srv-x:hover,.srv-x:focus-visible{background:rgba(255,255,255,.08);color:#fff;outline:none}
.srv-head{font-weight:600;font-size:13px;letter-spacing:.26em;color:#ffd35a;margin:2px 40px 14px}
.srv-icon{width:64px;height:64px;margin:0 auto 12px;display:block}
.srv-title{font-weight:700;font-size:22px;letter-spacing:.05em;line-height:1.2;margin:0 0 10px}
.srv-body{font-size:14px;letter-spacing:.06em;line-height:1.45;color:#b4b4c2;margin:0 0 6px}
.srv-coins{margin:16px 0 4px;padding:12px 10px;border-radius:10px;background:rgba(255,211,90,.08);
  border:1px solid rgba(255,211,90,.3)}
.srv-coins b{display:block;font-size:24px;letter-spacing:.06em;color:#ffd35a;margin-bottom:2px}
.srv-coins span{font-size:13px;letter-spacing:.08em;color:#d8cfa8}
.srv-status{font-weight:600;font-size:12px;letter-spacing:.18em;color:#8a8a99;margin:14px 0 0}
.srv-status.up{color:#7ee08a}
.srv-row{display:flex;justify-content:center;margin-top:14px}
.srv-btn{min-width:140px;height:44px;border-radius:10px;border:1px solid #ffd35a;background:#ffd35a;
  color:#15151c;font:inherit;font-weight:700;font-size:15px;letter-spacing:.12em;cursor:pointer}
.srv-btn:hover,.srv-btn:focus-visible{background:#ffe08a;outline:none}
/* a short window (CrazyGames' 821×462 embed, docs/MOBILE.md §2.4): closer
   together, so OK stays on screen (it was under the fold) */
@media (max-height:540px){
.srv-panel{padding:14px 18px 12px}
.srv-head{margin-bottom:8px}
.srv-icon{width:48px;height:48px;margin-bottom:8px}
.srv-coins{margin:10px 0 2px;padding:8px 10px}
.srv-status{margin-top:8px}
.srv-row{margin-top:10px}
}
`;


const ICON = `<svg class="srv-icon" viewBox="0 0 64 64" aria-hidden="true">
<rect x="10" y="8" width="34" height="14" rx="3" fill="#2a2a38" stroke="#555566"/>
<rect x="10" y="26" width="34" height="14" rx="3" fill="#2a2a38" stroke="#555566"/>
<rect x="10" y="44" width="34" height="14" rx="3" fill="#2a2a38" stroke="#555566"/>
<circle cx="17" cy="15" r="2" fill="#7ee08a"/><circle cx="17" cy="33" r="2" fill="#ffd35a"/><circle cx="17" cy="51" r="2" fill="#ff6b6b"/>
<rect x="23" y="13.5" width="14" height="3" rx="1.5" fill="#44445a"/><rect x="23" y="31.5" width="14" height="3" rx="1.5" fill="#44445a"/><rect x="23" y="49.5" width="14" height="3" rx="1.5" fill="#44445a"/>
<g transform="translate(48 44)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="4s" repeatCount="indefinite"/>
<path fill="#ffd35a" d="M-2-12h4l1 4 3 1 3-3 3 3-3 3 1 3 4 1v4l-4 1-1 3 3 3-3 3-3-3-3 1-1 4h-4l-1-4-3-1-3 3-3-3 3-3-1-3-4-1v-4l4-1 1-3-3-3 3-3 3 3 3-1z"/>
<circle r="4" fill="#12121a"/></g></g></svg>`;

function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
}

function canShow() {
    return typeof document !== 'undefined' && !!document.body && typeof document.createElement === 'function';
}

function statusText(status) {
    return status === 'connected' ? t('BACK ONLINE!') : t('RECONNECTING…');
}





export function openSrvDown({
    coins = SRV_COINS,
    status = ''
} = {}) {
    if (ui || !canShow()) return false;
    if (!document.getElementById('srv-css')) {
        const st = el('style');
        st.id = 'srv-css';
        st.textContent = CSS;
        document.head.appendChild(st);
    }
    const root = el('div', 'srv-root');
    root.setAttribute('data-freetext', '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    const panel = el('div', 'srv-panel');
    root.appendChild(panel);
    root.addEventListener('mousedown', (e) => e.stopPropagation());
    root.addEventListener('pointerdown', (e) => e.stopPropagation());
    root.addEventListener('wheel', (e) => e.stopPropagation());

    const x = el('button', 'srv-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', t('CLOSE'));
    x.addEventListener('click', () => close('x'));
    const head = el('div', 'srv-head', t('SERVER UPDATE'));
    const icon = el('div', 'srv-art');
    try {
        icon.innerHTML = ICON;
    } catch (e) {}
    const title = el('div', 'srv-title', t("SORRY! WE'RE UPDATING THE SERVERS."));
    const body1 = el('div', 'srv-body', t('THIS ONLY TAKES A MOMENT, AND WE ONLY DO IT RIGHT BEFORE A GAME UPDATE.'));
    const body2 = el('div', 'srv-body', t('TRY AGAIN IN A MINUTE.'));
    panel.append(x, head, icon, title, body1, body2);
    if (coins > 0) {
        const box = el('div', 'srv-coins');
        box.append(el('b', '', t('+{n} COINS', {
            n: coins
        })), el('span', '', t("HERE'S A LITTLE SOMETHING FOR THE TROUBLE")));
        panel.appendChild(box);
    }
    const st = el('div', 'srv-status', statusText(status));
    const row = el('div', 'srv-row');
    const ok = el('button', 'srv-btn', t('OK'));
    ok.type = 'button';
    ok.addEventListener('click', () => close('ok'));
    row.appendChild(ok);
    panel.append(st, row);

    let lastStatus = null;

    function setStatus(s) {
        const up = s === 'connected';
        if (up === lastStatus) return;
        lastStatus = up;
        st.textContent = statusText(s);
        st.className = up ? 'srv-status up' : 'srv-status';
    }
    setStatus(status);

    function close(how) {
        if (!ui) return;
        ui = null;
        try {
            track('srv_down_close', {
                how
            });
        } catch (e) {}
        try {
            root.remove();
        } catch (e) {}
        try {
            const c = document.getElementById('game');
            if (c && c.focus) c.focus();
        } catch (e) {}
    }
    ui = {
        root,
        close: () => close('match'),
        status: setStatus
    };
    document.body.appendChild(root);
    try {
        ok.focus({
            preventScroll: true
        });
    } catch (e) {}
    return true;
}


export function closeSrvDown() {
    if (ui) ui.close();
}


export function openSrvDownFromUrl() {
    try {
        if (typeof location === 'undefined') return false;
        const h = location.hostname;
        if (h !== 'localhost' && h !== '127.0.0.1') return false;
        if (new URLSearchParams(location.search).get('srvdown') !== '1') return false;
    } catch (e) {
        return false;
    }
    return openSrvDown({
        coins: SRV_COINS
    });
}


export function resetSrvDown() {
    if (ui) ui.close();
    armed = true;
    welcomed = false;
    pending = null;
    probing = false;
    shown = 0;
    hiddenNow = false;
    visibleAt = 0;
    try {
        saveSetJson(KEY, null);
        saveSet(OK_KEY, '');
    } catch (e) {}
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















import {
    t
} from '../i18n.js';
import {
    track,
    flush
} from '../analytics.js';


export const MAX_LEN = 1000;
const PART = 120;

let ui = null;


export function feedbackBusy() {
    return !!ui;
}




export function answerParts(text) {
    let s = String(text == null ? '' : text).replace(/\r\n?/g, '\n').trim().slice(0, MAX_LEN);
    if (/[\uD800-\uDBFF]$/.test(s)) s = s.slice(0, -1);
    const parts = [];
    for (let i = 0; i < s.length;) {
        let j = Math.min(s.length, i + PART);


        if (j < s.length && /[\uD800-\uDBFF]/.test(s[j - 1])) j--;
        parts.push(s.slice(i, j));
        i = j;
    }
    return {
        text: s,
        parts
    };
}

function rid() {
    try {
        if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
            const b = new Uint8Array(6);
            crypto.getRandomValues(b);
            return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
        }
    } catch (e) {}
    return Math.random().toString(16).slice(2, 14);
}



const CSS = `
.fbq-root{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;
  background:rgba(6,6,10,.72);-webkit-user-select:text;user-select:text;touch-action:auto;cursor:auto;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#f2f2f5;
  padding:16px;padding-top:calc(16px + var(--cc-adband,0px));box-sizing:border-box}
.fbq-panel{position:relative;width:min(560px,100%);max-height:100%;overflow:auto;box-sizing:border-box;
  background:#12121a;border:1px solid rgba(255,255,255,.14);border-radius:14px;
  padding:22px 22px 18px;box-shadow:0 18px 60px rgba(0,0,0,.55)}
.fbq-x{position:absolute;top:8px;right:8px;width:40px;height:40px;border:0;border-radius:10px;
  background:transparent;color:#c9c9d2;font-size:26px;line-height:40px;cursor:pointer;padding:0}
.fbq-x:hover,.fbq-x:focus-visible{background:rgba(255,255,255,.08);color:#fff;outline:none}
.fbq-head{font-weight:300;font-size:13px;letter-spacing:.22em;color:#9a9aa8;margin:0 44px 6px 0}
.fbq-q{font-weight:600;font-size:20px;letter-spacing:.04em;line-height:1.25;margin:0 0 12px}
.fbq-ta{display:block;width:100%;box-sizing:border-box;min-height:120px;resize:vertical;
  background:#0b0b11;color:#f2f2f5;border:1px solid rgba(255,255,255,.18);border-radius:10px;
  padding:12px;font:16px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
  -webkit-user-select:text;user-select:text}
.fbq-ta:focus{outline:none;border-color:#ffd35a}
.fbq-note{font-size:12px;letter-spacing:.08em;color:#8a8a98;margin:8px 0 0}
.fbq-row{display:flex;align-items:center;gap:10px;margin-top:16px}
.fbq-step{flex:1;font-size:12px;letter-spacing:.2em;color:#8a8a98}
.fbq-btn{min-width:96px;height:42px;border-radius:10px;border:1px solid rgba(255,255,255,.22);
  background:transparent;color:#f2f2f5;font-weight:600;font-size:14px;letter-spacing:.14em;cursor:pointer;padding:0 16px}
.fbq-btn:hover,.fbq-btn:focus-visible{background:rgba(255,255,255,.08);outline:none}
.fbq-go{background:#ffd35a;border-color:#ffd35a;color:#15151c}
.fbq-go:hover,.fbq-go:focus-visible{background:#ffe08a}
.fbq-thanks{text-align:center;padding:26px 8px 18px}
.fbq-thanks .fbq-q{margin-bottom:10px}
`;

function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
}

function ensureCss() {
    if (document.getElementById('fbq-css')) return;
    const st = el('style');
    st.id = 'fbq-css';
    st.textContent = CSS;
    document.head.appendChild(st);
}


function canShow() {
    return typeof document !== 'undefined' && !!document.body && typeof document.createElement === 'function';
}




export const BUG_MAX = 5;
let bugsSent = 0;







export function bugEvents(text, bid, where) {
    const {
        text: s,
        parts
    } = answerParts(text);
    if (!s) return [];
    const ev = {
        t: 'bug',
        bid,
        where: String(where || 'menu').slice(0, 24),
        n: s.length
    };
    try {
        if (typeof window !== 'undefined') {
            ev.vw = window.innerWidth | 0;
            ev.vh = window.innerHeight | 0;
        }
        if (typeof navigator !== 'undefined' && navigator.userAgent) ev.ua = String(navigator.userAgent).slice(0, 120);
    } catch (e) {}
    parts.forEach((p, k) => {
        ev['p' + k] = p;
    });
    return [ev];
}


export function sendBugReport(text, where = 'menu') {
    if (bugsSent >= BUG_MAX) return false;
    const evs = bugEvents(text, rid(), where);
    if (!evs.length) return false;
    for (const ev of evs) {
        const {
            t: name,
            ...props
        } = ev;
        try {
            track(name, props);
        } catch (e) {}
    }
    try {
        flush();
    } catch (e) {}
    bugsSent++;
    return true;
}






export function openBugReport({
    where = 'menu'
} = {}) {
    if (ui || !canShow()) return false;
    ensureCss();
    const root = el('div', 'fbq-root');
    root.setAttribute('data-freetext', '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    const panel = el('div', 'fbq-panel');
    root.appendChild(panel);
    root.addEventListener('mousedown', (e) => e.stopPropagation());
    root.addEventListener('pointerdown', (e) => e.stopPropagation());
    root.addEventListener('wheel', (e) => e.stopPropagation());

    const x = el('button', 'fbq-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', t('CLOSE'));
    x.addEventListener('click', () => close());
    const head = el('div', 'fbq-head', t('REPORT A BUG'));
    const q = el('div', 'fbq-q', t('WHAT WENT WRONG?'));
    q.id = 'fbq-q';
    const ta = el('textarea', 'fbq-ta');
    ta.maxLength = MAX_LEN;
    ta.rows = 5;
    ta.setAttribute('aria-labelledby', 'fbq-q');
    ta.placeholder = t('TYPE YOUR ANSWER HERE');
    const note = el('div', 'fbq-note', t('TELL US WHAT HAPPENED AND WHAT YOU WERE DOING'));
    const row = el('div', 'fbq-row');
    const spacer = el('div', 'fbq-step');
    const send = el('button', 'fbq-btn fbq-go', t('SEND'));
    send.type = 'button';
    row.append(spacer, send);
    panel.append(x, head, q, ta, note, row);

    let sent = false;
    send.addEventListener('click', () => {
        if (sent) return;
        if (!answerParts(ta.value).text) {
            try {
                ta.focus();
            } catch (e) {}
            return;
        }
        sent = true;
        sendBugReport(ta.value, where);
        panel.textContent = '';
        const box = el('div', 'fbq-thanks');
        box.append(el('div', 'fbq-q', t('THANKS!')), el('div', 'fbq-note', t('WE WILL LOOK INTO IT')));
        const x2 = el('button', 'fbq-x', '×');
        x2.type = 'button';
        x2.setAttribute('aria-label', t('CLOSE'));
        x2.addEventListener('click', close);
        panel.append(x2, box);
        setTimeout(close, 1800);
    });

    function close() {
        if (!ui) return;
        ui = null;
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
        close: () => {
            if (!sent && answerParts(ta.value).text) {
                sent = true;
                sendBugReport(ta.value, where);
            }
            close();
        },
    };
    document.body.appendChild(root);
    try {
        ta.focus({
            preventScroll: true
        });
    } catch (e) {}
    return true;
}





export function closeFeedback() {
    if (ui) ui.close();
}


export function resetFeedback() {
    bugsSent = 0;
    if (ui) {
        try {
            ui.root.remove();
        } catch (e) {}
        ui = null;
    }
}
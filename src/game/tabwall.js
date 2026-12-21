/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















import {
    t
} from '../i18n.js';

const CSS = `
.tbw-root{position:fixed;inset:0;z-index:120;display:flex;align-items:center;justify-content:center;
  background:rgba(6,6,10,.86);touch-action:auto;cursor:auto;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#f2f2f5;
  padding:16px;box-sizing:border-box}
.tbw-panel{position:relative;width:min(500px,100%);max-height:100%;overflow:auto;box-sizing:border-box;
  background:#12121a;border:1px solid rgba(255,255,255,.14);border-radius:14px;
  padding:24px 22px 20px;box-shadow:0 18px 60px rgba(0,0,0,.55);text-align:center}
.tbw-icon{width:64px;height:64px;margin:0 auto 12px;display:block}
.tbw-title{font-weight:700;font-size:22px;letter-spacing:.05em;line-height:1.25;margin:0 0 8px}
.tbw-body{font-size:14px;letter-spacing:.06em;line-height:1.45;color:#d6d6e0;margin:0 0 6px;min-height:1.45em}
.tbw-row{display:flex;justify-content:center;margin-top:16px}
.tbw-btn{min-width:180px;height:48px;padding:0 18px;border-radius:10px;border:1px solid #7ee08a;
  background:#7ee08a;color:#11161a;font:inherit;font-weight:700;font-size:15px;letter-spacing:.1em;cursor:pointer}
.tbw-btn:hover,.tbw-btn:focus-visible{background:#a3eeac;outline:none}
.tbw-btn:disabled{opacity:.55;cursor:default}
@media (max-height:540px){
.tbw-panel{padding:14px 16px 12px}
.tbw-icon{width:44px;height:44px;margin-bottom:6px}
.tbw-title{font-size:19px;margin-bottom:4px}
.tbw-row{margin-top:10px}
.tbw-btn{height:42px}
}
`;


const ICON = `<svg class="tbw-icon" viewBox="0 0 64 64" aria-hidden="true">
<rect x="14" y="8" width="42" height="32" rx="5" fill="#1d1d28" stroke="#5a5a6e" stroke-width="3"/>
<rect x="8" y="20" width="42" height="34" rx="5" fill="#1d1d28" stroke="#f2f2f5" stroke-width="3.5"/>
<path d="M8 28h42" stroke="#f2f2f5" stroke-width="3"/>
<path d="M24 34.5v12l10-6z" fill="#7ee08a"/></svg>`;

let ui = null;

function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
}


export function tabWallOpen() {
    return !!ui;
}


export function tabWallText(lock) {
    const o = lock && lock.other;
    if (o && o.gone) return {
        title: t('THE OTHER TAB HAS CLOSED'),
        body: ''
    };
    if (o && o.busy) return {
        title: t('A MATCH IS RUNNING IN ANOTHER TAB'),
        body: t('PLAY HERE AND THAT MATCH ENDS.')
    };
    return {
        title: t('CRAZY COMBOS IS OPEN IN ANOTHER TAB'),
        body: t('ONE TAB AT A TIME KEEPS YOUR COINS AND CARDS SAFE.')
    };
}






export function openTabWall(lock, {
    reload
} = {}) {
    if (ui || typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return false;
    if (!document.getElementById('tbw-css')) {
        const st = el('style');
        st.id = 'tbw-css';
        st.textContent = CSS;
        document.head.appendChild(st);
    }
    const root = el('div', 'tbw-root');
    root.setAttribute('data-freetext', '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    const panel = el('div', 'tbw-panel');
    root.appendChild(panel);

    for (const ev of ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'wheel', 'contextmenu']) {
        root.addEventListener(ev, (e) => e.stopPropagation());
    }
    const icon = el('div', '');
    try {
        icon.innerHTML = ICON;
    } catch (e) {}
    const title = el('div', 'tbw-title', '');
    title.setAttribute('aria-live', 'polite');
    const body = el('div', 'tbw-body', '');
    const row = el('div', 'tbw-row');
    const go = el('button', 'tbw-btn tbw-go', t('PLAY HERE'));
    go.type = 'button';
    row.appendChild(go);
    panel.append(icon, title, body, row);

    const again = typeof reload === 'function' ? reload : () => {
        try {
            location.reload();
        } catch (e) {}
    };
    go.addEventListener('click', () => {
        if (!ui || go.disabled || !lock || typeof lock.playHere !== 'function') return;
        go.disabled = true;
        lock.playHere().then(again, again);
    });
    ui = {
        root,
        title,
        body,
        go,
        lock
    };
    refreshTabWall(lock);
    document.body.appendChild(root);
    try {
        go.focus({
            preventScroll: true
        });
    } catch (e) {}
    return true;
}


export function refreshTabWall(lock) {
    if (!ui) return;
    const w = tabWallText(lock || ui.lock);
    if (ui.title.textContent !== w.title) ui.title.textContent = w.title;
    if (ui.body.textContent !== w.body) ui.body.textContent = w.body;
}


export function closeTabWall() {
    if (!ui) return;
    try {
        ui.root.remove();
    } catch (e) {}
    ui = null;
}
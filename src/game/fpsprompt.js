/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






























import {
    t
} from '../i18n.js';
import {
    track
} from '../analytics.js';
import {
    lsGet,
    lsSet
} from '../render/quality.js';


export const SLOW_FPS = 30;

export const WINDOW_S = 60;

export const MAX_KEEPS = 2;
const KEY = 'br_fps_prompt';
const BUCKET_S = 5;
const FIGHT = {
    fighting: true,
    spawning: true,
    roundEnd: true
};

let buckets = [];
let cur = [0, 0];
let watchKey = '';
let asked = false;
let due = null;
let ui = null;

function keeps() {
    try {
        const o = JSON.parse(lsGet(KEY) || 'null');
        return (o && Number(o.keeps)) || 0;
    } catch (e) {
        return 0;
    }
}





export function noteFpsFrame(dt, state, mode, tier) {
    if (asked || due) return;
    const key = mode + tier;
    if (key !== watchKey) {
        watchKey = key;
        buckets = [];
        cur = [0, 0];
    }
    if (mode === 'auto' || tier >= 2) return;
    if (!FIGHT[state] || !(dt > 0) || dt >= 0.5) return;
    cur[0]++;
    cur[1] += dt;
    if (cur[1] < BUCKET_S) return;
    buckets.push(cur);
    cur = [0, 0];
    let f = 0,
        s = 0;
    for (let i = buckets.length - 1; i >= 0 && s < WINDOW_S; i--) {
        f += buckets[i][0];
        s += buckets[i][1];
    }
    if (buckets.length > WINDOW_S / BUCKET_S + 2) buckets.shift();
    if (s < WINDOW_S) return;
    const fps = f / s;
    if (fps < SLOW_FPS && keeps() < MAX_KEEPS) due = {
        tier,
        fps: Math.round(fps)
    };
}


export function fpsPromptDue() {
    return !!due;
}

export function fpsPromptBusy() {
    return !!ui;
}





export function updateFpsPrompt(game, {
    others = false
} = {}) {
    if (ui || !due || others || !game) return;
    if (game.tutorial || (game.state !== 'menu' && game.state !== 'matchEnd')) return;
    const d = due;
    due = null;
    asked = true;
    openFpsPrompt(game, d);
}



const CSS = `
.fpp-root{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;
  background:rgba(6,6,10,.72);touch-action:auto;cursor:auto;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#f2f2f5;
  padding:16px;padding-top:calc(16px + var(--cc-adband,0px));box-sizing:border-box}
.fpp-panel{position:relative;width:min(520px,100%);max-height:100%;overflow:auto;box-sizing:border-box;
  background:#12121a;border:1px solid rgba(255,255,255,.14);border-radius:14px;
  padding:22px 22px 16px;box-shadow:0 18px 60px rgba(0,0,0,.55);text-align:center}
.fpp-x{position:absolute;top:8px;right:8px;width:40px;height:40px;border:0;border-radius:10px;
  background:transparent;color:#8a8a99;font-size:26px;line-height:1;cursor:pointer}
.fpp-x:hover,.fpp-x:focus-visible{background:rgba(255,255,255,.08);color:#fff;outline:none}
.fpp-icon{width:56px;height:56px;margin:0 auto 10px;display:block}
.fpp-title{font-weight:700;font-size:22px;letter-spacing:.05em;line-height:1.2;margin:0 40px 8px}
.fpp-body{font-size:14px;letter-spacing:.06em;line-height:1.45;color:#d6d6e0;margin:0 0 8px}
.fpp-now{display:inline-block;font-weight:600;font-size:12px;letter-spacing:.14em;color:#ffb35c;
  padding:5px 10px;border-radius:8px;background:rgba(255,179,92,.08);border:1px solid rgba(255,179,92,.28);margin:2px 0 4px}
.fpp-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}
.fpp-btn{min-width:120px;height:44px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.22);
  background:#1d1d28;color:#e6e6ee;font:inherit;font-weight:700;font-size:14px;letter-spacing:.1em;cursor:pointer}
.fpp-btn:hover,.fpp-btn:focus-visible{background:#2a2a38;outline:none}
.fpp-go{border-color:#7ee08a;background:#7ee08a;color:#11161a}
.fpp-go:hover,.fpp-go:focus-visible{background:#a3eeac}
.fpp-foot{font-size:12px;letter-spacing:.08em;color:#8a8a99;margin:12px 0 0}
@media (max-height:540px){
.fpp-panel{padding:12px 16px 10px}
.fpp-icon{width:40px;height:40px;margin-bottom:6px}
.fpp-title{font-size:19px;margin-bottom:4px}
.fpp-body{margin-bottom:4px}
.fpp-row{margin-top:10px}
.fpp-btn{height:40px;min-width:104px}
.fpp-foot{margin-top:8px}
}
`;


const ICON = `<svg class="fpp-icon" viewBox="0 0 64 64" aria-hidden="true">
<path d="M8 44a24 24 0 0 1 48 0" fill="none" stroke="#2a2a38" stroke-width="8" stroke-linecap="round"/>
<path d="M8 44a24 24 0 0 1 9-18.7" fill="none" stroke="#ff6b6b" stroke-width="8" stroke-linecap="round"/>
<path d="M17 25.3A24 24 0 0 1 32 20" fill="none" stroke="#ffd35a" stroke-width="8" stroke-linecap="round"/>
<path d="M32 20a24 24 0 0 1 24 24" fill="none" stroke="#7ee08a" stroke-width="8" stroke-linecap="round"/>
<line x1="32" y1="44" x2="15" y2="34" stroke="#f2f2f5" stroke-width="3.5" stroke-linecap="round"/>
<circle cx="32" cy="44" r="4.5" fill="#f2f2f5"/></svg>`;

function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
}

const TIER_LABEL = [() => t('QUALITY: HIGH'), () => t('QUALITY: MEDIUM'), () => t('QUALITY: LOW')];


export function openFpsPrompt(game, {
    tier = 0,
    fps = 0
} = {}) {
    if (ui || typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return false;
    if (!document.getElementById('fpp-css')) {
        const st = el('style');
        st.id = 'fpp-css';
        st.textContent = CSS;
        document.head.appendChild(st);
    }
    const root = el('div', 'fpp-root');
    root.setAttribute('data-freetext', '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    const panel = el('div', 'fpp-panel');
    root.appendChild(panel);
    root.addEventListener('mousedown', (e) => e.stopPropagation());
    root.addEventListener('pointerdown', (e) => e.stopPropagation());
    root.addEventListener('wheel', (e) => e.stopPropagation());

    const x = el('button', 'fpp-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', t('CLOSE'));
    x.addEventListener('click', () => choose('keep'));
    const icon = el('div', '');
    try {
        icon.innerHTML = ICON;
    } catch (e) {}
    const title = el('div', 'fpp-title', t('RUNNING SLOW?'));
    const body = el('div', 'fpp-body', t('SWITCH TO LOW QUALITY FOR SMOOTHER PLAY.'));
    const now = el('div', 'fpp-now', (TIER_LABEL[tier] || TIER_LABEL[0])() + ' · ' + t('ABOUT {n} FPS IN YOUR LAST FIGHTS', {
        n: fps
    }));
    const row = el('div', 'fpp-row');
    const low = el('button', 'fpp-btn fpp-go', t('SWITCH TO LOW'));
    const auto = el('button', 'fpp-btn', t('USE AUTO'));
    const keep = el('button', 'fpp-btn', t('KEEP'));
    for (const b of [low, auto, keep]) {
        b.type = 'button';
        row.appendChild(b);
    }
    low.addEventListener('click', () => choose('low'));
    auto.addEventListener('click', () => choose('auto'));
    keep.addEventListener('click', () => choose('keep'));
    const foot = el('div', 'fpp-foot', t('YOU CAN CHANGE IT ANY TIME IN SETTINGS.'));
    panel.append(x, icon, title, body, now, row, foot);

    function choose(choice) {
        if (!ui) return;
        ui = null;
        try {
            track('fps_prompt', {
                tier: ['high', 'medium', 'low'][tier] || 'high',
                fps,
                choice
            });
        } catch (e) {}
        if (choice === 'keep') {
            try {
                lsSet(KEY, JSON.stringify({
                    keeps: keeps() + 1
                }));
            } catch (e) {}
        } else if (game && game.res && game.res.setMode) {
            try {
                game.res.setMode(choice, 'prompt');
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
        root,
        close: () => choose('keep')
    };
    document.body.appendChild(root);
    try {
        low.focus({
            preventScroll: true
        });
    } catch (e) {}
    return true;
}


export function openFpsPromptFromUrl(game) {
    try {
        if (typeof location === 'undefined') return false;
        const h = location.hostname;
        if (h !== 'localhost' && h !== '127.0.0.1') return false;
        if (new URLSearchParams(location.search).get('fpsprompt') !== '1') return false;
    } catch (e) {
        return false;
    }
    return openFpsPrompt(game, {
        tier: 0,
        fps: 22
    });
}


export function resetFpsPrompt() {
    if (ui) {
        try {
            ui.root.remove();
        } catch (e) {}
        ui = null;
    }
    buckets = [];
    cur = [0, 0];
    watchKey = '';
    asked = false;
    due = null;
    try {
        lsSet(KEY, '');
    } catch (e) {}
}
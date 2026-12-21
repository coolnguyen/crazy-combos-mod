/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
































import {
    slotBanners
} from '../kit/slots.js';
import {
    edgeBand,
    KINDS_BOX
} from '../kit/layout.js';


const MOMENTS = ['hub', 'shop', 'rooms', 'lobby', 'settings', 'mm', 'pick', 'fight', 'pause', 'end', 'tutend'];

const SIZE_SETS = {
    all: [
        [970, 90],
        [728, 90],
        [468, 60],
        [320, 100],
        [320, 50],
        [300, 600],
        [300, 250],
        [160, 600],
        [120, 600]
    ],

    cg: [
        [728, 90],
        [300, 250],
        [320, 50],
        [468, 60],
        [320, 100]
    ],

    poki: [
        [728, 90],
        [300, 250],
        [970, 250],
        [160, 600],
        [320, 50]
    ],
};

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

function params() {
    try {
        return new URLSearchParams(location.search);
    } catch (e) {
        return new URLSearchParams('');
    }
}

function num(v, lo, hi, dflt) {
    const n = Number(v);
    return v != null && v !== '' && Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : dflt;
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function el(tag, css, text) {
    const e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text != null) e.textContent = text;
    return e;
}

function clock() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}


function knobSettings(q) {
    const banners = {};
    const at = String(q.get('adat') || '').toLowerCase().trim();
    if (at) {
        const ids = at === 'all' ? MOMENTS : at.split(',').map((x) => x.trim()).filter(Boolean);
        banners.at = {};
        for (const id of ids) banners.at[id] = id === 'fight' ? 1 : 2;
    }
    if (q.get('adinplay') === '1') banners.inPlay = true;
    const minAge = num(q.get('adminage'), 0, 120, 0);
    if (minAge > 0) banners.minAge = minAge;
    const out = Object.keys(banners).length ? {
        banners
    } : {};
    const coinRest = num(q.get('adcoinrest'), 0, 3600, 0);
    if (coinRest > 0) out.coins = {
        cooldownSec: coinRest
    };
    return out;
}

export function mockAdapter(ctx) {
    const q = params();
    const len = num(q.get('adlen'), 1, 120, 6);
    const fail = new Set(String(q.get('adfail') || '').toLowerCase().split(',').map((x) => x.trim()).filter(Boolean));
    const sizes = SIZE_SETS[String(q.get('adsizes') || 'all').toLowerCase()] || SIZE_SETS.all;
    const mode = String(q.get('adbanner') || 'slots').toLowerCase();
    const gapMs = num(q.get('adrefresh'), 5, 600, 30) * 1000;
    const cap = num(q.get('adcap'), 0, 100000, 120);
    const breakGapMs = num(q.get('adgap'), 0, 3600, 0) * 1000;
    const game = ctx && ctx.game;
    const note = (ctx && ctx.note) || (() => {});
    let fills = 0;
    let lastBreak = -Infinity;
    let lastRewardedEnd = -Infinity;


    function fill(box, w, h) {
        if (fail.has('banner')) return delay(200).then(() => false);
        return delay(150).then(() => {
            fills++;
            const hue = (fills * 67) % 360;
            box.textContent = '';
            const fs = Math.max(10, Math.min(22, Math.round(Math.min(h / 4.2, w / 14))));
            const d = el('div', `width:${w}px;height:${h}px;box-sizing:border-box;border:2px dashed hsl(${hue},70%,62%);` +
                `background:linear-gradient(135deg,hsla(${hue},55%,24%,0.96),hsla(${(hue + 40) % 360},55%,14%,0.96));` +
                `color:#fff;font:600 ${fs}px ${FONT};letter-spacing:1px;display:flex;flex-direction:column;` +
                'align-items:center;justify-content:center;text-align:center;line-height:1.25;overflow:hidden');
            d.appendChild(el('div', '', `MOCK AD ${w}×${h}`));
            d.appendChild(el('div', `font-weight:400;font-size:${Math.max(9, fs - 4)}px;opacity:0.75`, `#${fills}  ·  ${clock()}`));
            box.appendChild(d);
            return true;
        });
    }

    let banners = null;
    if (mode === 'edge') {
        banners = edgeBanner({
            fill,
            gapMs,
            note
        });
    } else if (mode !== 'none') {
        banners = slotBanners({
            sizes,
            fill,
            kinds: KINDS_BOX,
            pace: {
                by: q.get('adpace') === 'box' ? 'box' : 'size',
                gapMs,
                cap
            },
            refreshMs: gapMs,
            note,
            seen: ctx && ctx.seen,
        });
    }


    function play(kind, placement, onStart) {
        return new Promise((resolve) => {
            const ov = el('div', 'position:fixed;inset:0;z-index:2147483000;background:rgba(4,4,8,0.94);' +
                `display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font-family:${FONT};` +
                'color:#e8e8f0;letter-spacing:3px;user-select:none;cursor:auto');
            const head = el('div', 'font-size:14px;opacity:0.6', `MOCK ${kind === 'rewarded' ? 'REWARDED' : 'INTERSTITIAL'} VIDEO  ·  ${placement || '?'}`);
            const screen = el('div', 'width:min(64vw,720px);aspect-ratio:16/9;border-radius:10px;' +
                'background:linear-gradient(120deg,#3b2a6b,#1d5c73,#6b2a4f);background-size:300% 300%;' +
                'display:flex;align-items:center;justify-content:center;font-size:clamp(28px,6vw,64px);font-weight:200;' +
                'box-shadow:0 0 0 1px rgba(255,255,255,0.12)');
            const count = el('span', '', String(Math.ceil(len)));
            screen.appendChild(count);
            const audio = el('div', 'font-size:15px');
            const hint = el('div', 'font-size:12px;opacity:0.55', kind === 'rewarded' ?
                'WATCH TO THE END FOR THE REWARD' : 'A BREAK BETWEEN SCREENS');
            const btn = el('button', 'font:500 14px ' + FONT + ';letter-spacing:3px;color:#e8e8f0;background:transparent;' +
                'border:1px solid rgba(232,232,240,0.35);padding:10px 22px;cursor:pointer');
            ov.append(head, screen, audio, hint, btn);
            document.body.appendChild(ov);

            let left = len,
                shift = 0,
                over = false,
                settled = false;
            const t0 = performance.now();
            const finish = (r) => {
                if (settled) return;
                settled = true;
                clearInterval(tick);
                try {
                    ov.remove();
                } catch (e) {}
                resolve(r);
            };
            const paint = () => {
                const au = game && game.audio;
                const quiet = !!(au && au.hushed);
                audio.textContent = quiet ? 'GAME AUDIO: MUTED  ✓' : 'GAME AUDIO: NOT MUTED  ✗';
                audio.style.color = quiet ? '#7fe0a0' : '#ff7b6b';
                shift = (shift + 0.6) % 100;
                screen.style.backgroundPosition = `${shift}% 50%`;
                if (over) return;
                left = Math.max(0, len - (performance.now() - t0) / 1000);
                count.textContent = left > 0 ? String(Math.ceil(left)) : '✓';
                if (kind === 'rewarded') {
                    btn.textContent = 'CLOSE  ·  NO REWARD';
                } else {
                    const canSkip = len - left >= Math.min(3, len);
                    btn.textContent = canSkip ? 'SKIP AD' : `SKIP IN ${Math.ceil(Math.min(3, len) - (len - left))}`;
                    btn.disabled = !canSkip;
                    btn.style.opacity = canSkip ? '1' : '0.4';
                }
                if (left <= 0) {
                    over = true;
                    if (kind === 'rewarded') {
                        btn.textContent = 'REWARD EARNED  ·  CLOSE';
                        btn.style.borderColor = '#7fe0a0';
                        btn.style.color = '#7fe0a0';
                        setTimeout(() => finish('done'), 1400);
                    } else {
                        finish('done');
                    }
                }
            };
            btn.onclick = () => {
                if (over) finish('done');
                else if (!btn.disabled) finish('skipped');
            };
            const tick = setInterval(paint, 100);
            paint();
            try {
                if (onStart) onStart();
            } catch (e) {}
            paint();
        });
    }

    return {
        id: 'mock',
        settings: knobSettings(q),
        init() {

            if (fail.has('adblock') && banners) banners.stop();
            return Promise.resolve(true);
        },
        has(kind) {
            return kind === 'rewarded' || kind === 'interstitial';
        },
        adblock() {
            return Promise.resolve(fail.has('adblock'));
        },


        ready(kind) {
            return kind !== 'interstitial' || nowMs() - lastBreak >= breakGapMs;
        },

        video(kind, hooks = {}) {
            if (fail.has('hang')) return new Promise(() => {});
            if (fail.has('error')) return delay(300).then(() => 'error');
            if (fail.has('nofill') || fail.has(kind)) return delay(450).then(() => 'nofill');
            if (fail.has('cooldown') && kind === 'rewarded' && nowMs() - lastRewardedEnd < 3000) {
                note('video capped: cooldown');
                return delay(200).then(() => 'capped');
            }

            return delay(350).then(() => play(kind, hooks.placement, () => {
                if (kind === 'interstitial') lastBreak = nowMs();
                if (hooks.onStart) hooks.onStart();
            })).then((r) => {
                if (kind === 'rewarded') lastRewardedEnd = nowMs();
                return r;
            });
        },

        update(moment, env) {
            return banners ? banners.update(moment, env) : null;
        },
    };
}







function edgeBanner({
    fill,
    gapMs,
    note
}) {
    const RES = {
        band: {
            top: 0,
            bottom: 0,
            side: 0
        },
        frames: []
    };
    let box = null;
    let at = -Infinity;
    let size = '';
    let filled = false;
    let dead = false;

    const hide = () => {
        if (box && box.style.display !== 'none') box.style.display = 'none';
    };

    return {
        update(m, env) {
            if (dead || !m || !(m.banners > 0) || !m.room || !env || !(env.s > 0) || !env.rect) {
                hide();
                return null;
            }
            let iw = 0;
            try {
                iw = window.innerWidth || 0;
            } catch (e) {}
            const [w, h] = iw >= 760 ? [728, 90] : [320, 50];
            const fit = edgeBand('bottom', w, h, m.room, env.s, env.out) || edgeBand('top', w, h, m.room, env.s, env.out);
            if (!fit) {
                hide();
                return null;
            }
            RES.band.top = fit.band.top;
            RES.band.bottom = fit.band.bottom;
            RES.band.side = 0;
            RES.frames.length = 0;
            if (m.covered) {
                hide();
                return RES;
            }
            if (!box) {
                box = el('div', 'position:fixed;z-index:30;overflow:hidden;pointer-events:auto;cursor:pointer;display:none');
                box.id = 'ccad-edge';
                document.body.appendChild(box);
            }
            const sz = `${w}x${h}`;
            if (sz !== size || env.now - at >= gapMs) {
                if (sz !== size) filled = false;
                size = sz;
                at = env.now;
                box.style.width = `${w}px`;
                box.style.height = `${h}px`;
                const pid = m.id;
                const t0 = performance.now();
                Promise.resolve(fill(box, w, h)).then(
                    (ok) => {
                        filled = ok !== false;
                        note(pid, sz, filled, performance.now() - t0);
                    },
                    () => {
                        filled = false;
                        note(pid, sz, false, performance.now() - t0);
                    });
            }
            box.style.left = `${Math.round(env.rect.left + fit.frame.x * env.s)}px`;
            box.style.top = `${Math.round(env.rect.top + fit.frame.y * env.s)}px`;
            box.style.display = filled ? 'block' : 'none';
            if (filled) RES.frames.push(fit.frame);
            return RES;
        },
        stop() {
            dead = true;
            hide();
        },
    };
}
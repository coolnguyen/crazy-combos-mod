/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




































import {
    t,
    N_
} from '../i18n.js';
import {
    saveGet,
    saveSet
} from '../save.js';
import {
    track,
    flush
} from '../analytics.js';
import {
    getPlaytime
} from './progress.js';
import {
    addCoins
} from './progression.js';
import {
    payout
} from './payout.js';
import {
    packLocked,
    packLevel
} from './cardshop.js';
import {
    drawPackArt,
    PACK_W,
    PACK_H
} from './cardpack.js';
import {
    drawPackLock,
    LOCK_VEIL
} from './packlock.js';
import {
    preloadLineArt
} from './cardback.js';
import {
    feedbackBusy,
    openBugReport
} from './feedback.js';
import {
    shopScreen
} from './shop.js';
import {
    CARDS
} from '../combat/cards.js';
import {
    LINE_PACKS
} from './cardshop.js';
import {
    pendingUpdate,
    heldCards,
    menuLevel
} from './update.js';
import {
    srvDownBusy,
    srvDownDue
} from './srvdown.js';
import {
    fpsPromptBusy,
    fpsPromptDue
} from './fpsprompt.js';
import {
    starterBusy,
    starterPending
} from './starterpacks.js';


export const NEWS_MIN_SECS = 15 * 60;

export const MAPS_ID = 'update6';
export const MAPS_CV = 21;
export const MAPS_COINS = 50;

const DWELL = 0.8;

const ART = (n) => `assets/news/u3-${n}.jpg`;


export const YES_NO = [{
        id: 'yes',
        label: N_('YES')
    },
    {
        id: 'no',
        label: N_('NO')
    },
];

const ART6 = (n) => `assets/news/u6-${n}.jpg`;


export const NEW_MAPS = [
    ['dragon', N_('DRAGONKEEP')],
    ['sprawl', N_('NEON SPRAWL')],
    ['galleon', N_('THE GALLEON')],
    ['aurora', N_('AURORA')],
    ['subway', N_('LAST STOP')],
    ['block', N_('THE BLOCK')],
    ['drain', N_('THE STORM DRAIN')],
    ['mill', N_('WINDMILL MEADOW')],
    ['venice', N_('ACQUA ALTA')],
    ['glass', N_('GLASSHOUSE')],
    ['salar', N_('SALAR')],
    ['biblio', N_('BIBLIOTHECA')],
    ['pagoda', N_('THE PAGODA')],
    ['highnoon', N_('HIGH NOON')],
].map(([id, name]) => ({
    id,
    name,
    img: ART6(id)
}));

const GALLERY = [];
for (let i = 0; i < NEW_MAPS.length; i += 4) GALLERY.push({
    id: 'maps' + (i / 4 + 1),
    kind: 'gallery',
    maps: NEW_MAPS.slice(i, i + 4)
});






export const MAPS_PAGES = [{
        id: 'intro',
        img: ART6('hero'),
        head: N_('NEW UPDATE'),
        title: N_("WE'VE ADDED {n} NEW MAPS!"),
        vars: () => ({
            n: NEW_MAPS.length
        }),
        body: N_('BIG, HIGH-DETAIL ARENAS FROM ALL OVER THE WORLD, AND THE OLD MAPS ARE TAKING A BREAK. HIT NEXT TO SEE THEM ALL.')
    },
    ...GALLERY,
    {
        id: 'perf',
        img: ART('lag'),
        head: N_('PERFORMANCE'),
        title: N_("WE'RE STILL WORKING ON PERFORMANCE"),
        body: N_("WE KNOW SOME OF YOU ARE GETTING LAG OR A LOW FRAME RATE. WE'RE WORKING ON IT EVERY DAY, SO EACH UPDATE SHOULD RUN A LITTLE SMOOTHER."),
        note: N_('STILL GETTING LAG? PLEASE REPORT A BUG SO WE CAN FIX IT!'),
        link: 'bug'
    },
    {
        id: 'arena',
        img: ART6('arena'),
        head: N_('NEW: ARENA VIEW'),
        title: N_('UP TO 3× THE FPS'),
        body: N_('GAME RUNNING SLOWLY? TURN ON ARENA VIEW: THE CAMERA STAYS STILL AND SHOWS THE WHOLE ARENA, SO THERE IS FAR LESS TO DRAW. IN OUR TESTS IT WENT FROM ABOUT 20 FPS TO 60.'),
        note: N_('TURN IT ON WITH THE SWITCH AT THE TOP OF EVERY MATCH, OR IN SETTINGS.')
    },
    {
        id: 'addons',
        img: ART6('laser'),
        head: N_("DON'T IGNORE GUN ADD-ONS!"),
        title: N_('THEY CAN BE QUITE POWERFUL'),
        body: N_('ESPECIALLY THE LASER SIGHT: IT SHOWS EXACTLY WHERE YOU AIM AND CUTS YOUR SPREAD BY 30%. FIND ADD-ONS IN THE SHOP, UNDER GUNS.'),
        link: 'guns'
    },
    {
        id: 'ask',
        kind: 'maps'
    },
];


export const POPUPS = [{
    id: MAPS_ID,
    cv: MAPS_CV,
    coins: MAPS_COINS,
    pages: MAPS_PAGES
}, ];
const popupById = (id) => POPUPS.find((p) => p.id === id) || null;

let ui = null;
let dwell = 0;
let sessionShown = false;
const decided = new Map();

function state(p) {
    if (!decided.has(p.id)) {
        let v = '';
        try {
            v = saveGet('br_news_' + p.id) || '';
        } catch (e) {
            v = '';
        }
        decided.set(p.id, v);
    }
    return decided.get(p.id);
}

function decide(p, v) {
    decided.set(p.id, v);
    try {
        saveSet('br_news_' + p.id, v);
    } catch (e) {}
}


function due() {
    let lv = 0;
    try {
        lv = menuLevel();
    } catch (e) {
        lv = 0;
    }
    return POPUPS.filter((p) => lv >= p.cv && !state(p));
}


export function newsBusy() {
    return !!ui;
}







export function firstPlayDone(game) {
    return !!(game && game.sessionPlays > 0);
}






export function newsWaiting() {
    if (ui) return true;
    if (sessionShown) return false;
    return due().length > 0;
}





export function maybeShowNews(game, idle = true) {
    if (ui || sessionShown) {
        dwell = 0;
        return false;
    }
    const list = due();
    if (!list.length) {
        dwell = 0;
        return false;
    }
    if (!idle || !canShow()) {
        dwell = 0;
        return false;
    }
    if (game && (game.tutorial || (game.state && game.state !== 'menu'))) {
        dwell = 0;
        return false;
    }
    try {
        if (feedbackBusy() || srvDownBusy() || srvDownDue() || fpsPromptBusy() || fpsPromptDue() || starterBusy() || starterPending()) {
            dwell = 0;
            return false;
        }
    } catch (e) {}
    dwell += (game && game.time && game.time.realDt) || 0;
    if (dwell < DWELL) return false;
    dwell = 0;
    let secs = 0;
    try {
        secs = getPlaytime() || 0;
    } catch (e) {
        secs = 0;
    }
    if (secs < NEWS_MIN_SECS) {
        for (const p of list) decide(p, 'skip');
        return false;
    }
    decide(list[0], 'shown');
    sessionShown = true;
    return openNews(game, {
        id: list[0].id
    });
}


export function newsAway() {
    dwell = 0;
}

function playMins() {
    try {
        return Math.round((getPlaytime() || 0) / 60);
    } catch (e) {
        return 0;
    }
}


export function mapsEvent(like, old) {
    return {
        id: MAPS_ID,
        like,
        old,
        mins: playMins()
    };
}


function openGunShop(game) {
    const menu = game && game.net && game.net.menu;
    if (!menu) return;
    menu.screen = 'shop';
    try {
        shopScreen.enter(game, 'guns', '', 'news');
    } catch (e) {}
}



const CSS = `
.nws-root{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;
  background:rgba(6,6,10,.72);touch-action:auto;cursor:auto;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#f2f2f5;
  padding:16px;padding-top:calc(16px + var(--cc-adband,0px));box-sizing:border-box}
.nws-panel{position:relative;width:min(580px,100%);max-height:100%;overflow:auto;box-sizing:border-box;
  background:#12121a;border:1px solid rgba(255,255,255,.14);border-radius:14px;
  padding:20px 20px 16px;box-shadow:0 18px 60px rgba(0,0,0,.55);text-align:center}
.nws-x{position:absolute;top:8px;right:8px;width:40px;height:40px;border:0;border-radius:10px;
  background:transparent;color:#c9c9d2;font-size:26px;line-height:40px;cursor:pointer;padding:0}
.nws-x:hover,.nws-x:focus-visible{background:rgba(255,255,255,.08);color:#fff;outline:none}
.nws-head{font-weight:600;font-size:13px;letter-spacing:.26em;color:#ffd35a;margin:2px 40px 12px}
.nws-art{position:relative;width:100%;aspect-ratio:16/9;margin:0 0 14px;border-radius:10px;overflow:hidden;
  background:radial-gradient(ellipse at 50% 60%,#262233 0%,#0b0b11 72%)}
.nws-art canvas,.nws-art img{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover}
.nws-title{font-weight:700;font-size:22px;letter-spacing:.05em;line-height:1.2;margin:0 0 8px}
.nws-body{font-size:14px;letter-spacing:.06em;line-height:1.45;color:#b4b4c2;margin:0 0 6px}
.nws-count{font-weight:600;font-size:13px;letter-spacing:.14em;color:#ffd35a;margin:0 0 4px}
.nws-note{font-weight:600;font-size:13px;letter-spacing:.1em;line-height:1.4;color:#ffd35a;margin:8px 0 0}
.nws-link{background:none;border:0;color:#ffd35a;font-weight:600;font-size:13px;letter-spacing:.14em;
  cursor:pointer;padding:6px 8px;margin:2px 0 0;text-decoration:underline;text-underline-offset:3px}
.nws-link:hover,.nws-link:focus-visible{color:#ffe08a;outline:none}
.nws-row{display:flex;align-items:center;gap:10px;margin-top:14px}
.nws-dots{flex:1;min-width:0;display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.nws-dot{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.2)}
.nws-dot.on{background:#ffd35a}
.nws-btn{min-width:104px;height:44px;border-radius:10px;border:1px solid rgba(255,255,255,.22);
  background:transparent;color:#f2f2f5;font-weight:600;font-size:14px;letter-spacing:.14em;cursor:pointer;padding:0 16px}
.nws-btn:hover,.nws-btn:focus-visible{background:rgba(255,255,255,.08);outline:none}
.nws-go{background:#ffd35a;border-color:#ffd35a;color:#15151c}
.nws-go:hover,.nws-go:focus-visible{background:#ffe08a}
.nws-go[disabled]{opacity:.35;cursor:default;background:#ffd35a}
@media (max-width:420px){.nws-row{gap:8px}.nws-dots{gap:4px}.nws-dot{width:6px;height:6px}.nws-btn{min-width:0;padding:0 12px}}
.nws-clock{font-weight:800;font-size:48px;letter-spacing:.06em;line-height:1.05;margin:2px 0 8px;
  color:#ffd35a;font-variant-numeric:tabular-nums;text-shadow:0 0 18px rgba(255,211,90,.35)}
.nws-row.solo{justify-content:center}
.nws-sub{font-size:12px;letter-spacing:.14em;color:#b4b4c2;margin:-4px 0 16px}
.nws-q{font-weight:700;font-size:17px;letter-spacing:.05em;line-height:1.3;margin:0 0 10px}
.nws-yn{display:flex;justify-content:center;gap:10px;margin:0 0 4px}
.nws-opt{min-width:120px;height:46px;border-radius:10px;border:1px solid rgba(255,255,255,.18);
  background:rgba(255,255,255,.03);color:#f2f2f5;font:inherit;font-weight:700;font-size:15px;letter-spacing:.12em;cursor:pointer}
.nws-opt:hover,.nws-opt:focus-visible{background:rgba(255,255,255,.08);outline:none}
.nws-opt.on{border-color:#ffd35a;background:rgba(255,211,90,.12);color:#ffd35a}
.nws-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}
.nws-tile{position:relative;aspect-ratio:16/9;border-radius:8px;overflow:hidden;
  background:radial-gradient(ellipse at 50% 60%,#262233 0%,#0b0b11 72%)}
.nws-tile img{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover}
.nws-tname{position:absolute;left:0;right:0;bottom:0;padding:16px 8px 6px;text-align:left;
  font-weight:700;font-size:13px;letter-spacing:.08em;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.78))}
.nws-yn.tight{margin:0 0 14px}
.nws-art.slim{aspect-ratio:21/9;margin-bottom:16px}
.nws-thanks{padding:36px 8px 28px}
.nws-thanks b{display:block;font-size:20px;letter-spacing:.06em;margin-bottom:8px}
.nws-thanks span{display:block;font-size:24px;font-weight:700;color:#ffd35a;letter-spacing:.06em}
/* a short window (CrazyGames' 821×462 embed, docs/MOBILE.md §2.4): the art gives
   up height so the buttons stay on screen (they were under the fold), and the
   map gallery's tiles go wide. A flex column does not collapse margins, so the
   pairs that did are set to what they collapsed to */
@media (max-height:660px){
.nws-panel{display:flex;flex-direction:column}
.nws-panel>*{flex-shrink:0}
.nws-panel>.nws-art{flex-shrink:1;min-height:84px}
.nws-panel>.nws-art.slim{min-height:64px}
.nws-panel>.nws-link{align-self:center}
.nws-body+.nws-note{margin-top:2px}
.nws-body+.nws-link,.nws-yn+.nws-row,.nws-count+.nws-clock{margin-top:0}
.nws-body+.nws-row{margin-top:8px}
.nws-count+.nws-row{margin-top:10px}
}
@media (max-height:520px){.nws-tile{aspect-ratio:21/9}}
/* …and at 800 × 450 the window's margin gives the panel 8 px back (the
   performance page ran 2 px over in French, Russian, Ukrainian, Italian
   and Portuguese) */
@media (max-height:480px){.nws-root{padding:12px 16px;padding-top:calc(12px + var(--cc-adband,0px))}}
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

function ensureCss() {
    if (document.getElementById('nws-css')) return;
    const st = el('style');
    st.id = 'nws-css';
    st.textContent = CSS;
    document.head.appendChild(st);
}


function drawPacks(ctx, W, H, ids, tm, chains = true) {
    ctx.clearRect(0, 0, W, H);
    const n = ids.length;
    const ph = H * (n > 1 ? 0.8 : 0.9),
        pw = ph * (PACK_W / PACK_H);
    const step = n > 1 ? Math.min(pw * 0.84, (W - pw - 40) / (n - 1)) : 0;
    const x0 = W / 2 - ((n - 1) * step) / 2;
    for (let i = 0; i < n; i++) {
        const k = n > 1 ? i / (n - 1) - 0.5 : 0;
        const bob = Math.sin(tm * 1.6 + i * 1.3) * H * 0.012;
        ctx.save();
        ctx.translate(x0 + i * step, H * 0.52 + Math.abs(k) * H * 0.07 + bob);
        ctx.rotate(k * 0.34);
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = H * 0.05;
        ctx.shadowOffsetY = H * 0.02;

        const locked = chains && packLocked(ids[i]);
        try {
            drawPackArt(ctx, -pw / 2, -ph / 2, pw, ph, ids[i], tm, locked ? {
                veil: LOCK_VEIL
            } : undefined);
        } catch (e) {}
        if (locked) {
            ctx.shadowColor = 'rgba(0,0,0,0)';
            try {
                drawPackLock(ctx, -pw / 2, -ph / 2, pw, ph, packLevel(ids[i]), {
                    tm: tm + i
                });
            } catch (e) {}
        }
        ctx.restore();
    }
}






export function openNews(game, {
    test = false,
    page = 0,
    id = MAPS_ID
} = {}) {
    if (ui || !canShow()) return false;
    const pop = popupById(id);
    if (!pop) return false;
    const pages = pop.pages;
    const coins = pop.coins;
    if (!test) {
        try {
            track('news_open', {
                id: pop.id
            });
        } catch (e) {}
    }
    ensureCss();

    try {
        for (const p of pages)
            for (const src of [p.img, ...(p.maps || []).map((m) => m.img)])
                if (src && typeof Image === 'function') {
                    const im = new Image();
                    im.src = src;
                }
    } catch (e) {}

    const root = el('div', 'nws-root');
    root.setAttribute('data-freetext', '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.addEventListener('mousedown', (e) => e.stopPropagation());
    root.addEventListener('pointerdown', (e) => e.stopPropagation());
    root.addEventListener('wheel', (e) => e.stopPropagation());
    const panel = el('div', 'nws-panel');
    root.appendChild(panel);

    let step = Math.max(0, Math.min(pages.length - 1, page | 0));
    let like = '';
    let old = '';
    let done = false;

    const dotsRow = () => {
        const dots = el('div', 'nws-dots');
        pages.forEach((_, i) => dots.appendChild(el('div', i === step ? 'nws-dot on' : 'nws-dot')));
        return dots;
    };
    const xBtn = () => {
        const x = el('button', 'nws-x', '×');
        x.type = 'button';
        x.setAttribute('aria-label', t('CLOSE'));
        x.addEventListener('click', () => close('x'));
        return x;
    };
    const button = (cls, label, fn) => {
        const b = el('button', cls, label);
        b.type = 'button';
        b.addEventListener('click', () => {
            if (!b.disabled) fn();
        });
        return b;
    };

    function show() {
        const p = pages[step];
        panel.textContent = '';
        const back = button('nws-btn', t('BACK'), () => {
            if (step > 0) {
                step--;
                show();
            }
        });
        back.style.visibility = step > 0 ? 'visible' : 'hidden';
        const row = el('div', 'nws-row');
        let go;
        if (p.kind === 'maps') {
            go = button('nws-btn nws-go', t('SUBMIT'), submit);
            const ready = () => {
                go.disabled = !(like && old);
            };

            const art = el('div', 'nws-art slim');
            const img = el('img');
            img.alt = '';
            img.src = ART6('hero');
            img.addEventListener('error', () => {
                art.style.display = 'none';
            });
            art.appendChild(img);
            const yesNo = (get, set) => {
                const box = el('div', 'nws-yn tight');
                box.setAttribute('role', 'radiogroup');
                const els = YES_NO.map((o) => {
                    const b = button('nws-opt' + (o.id === get() ? ' on' : ''), t(o.label), () => {
                        set(o.id);
                        els.forEach((e, i) => {
                            const on = YES_NO[i].id === o.id;
                            e.className = on ? 'nws-opt on' : 'nws-opt';
                            e.setAttribute('aria-checked', on ? 'true' : 'false');
                        });
                        ready();
                    });
                    b.setAttribute('role', 'radio');
                    b.setAttribute('aria-checked', o.id === get() ? 'true' : 'false');
                    box.appendChild(b);
                    return b;
                });
                return {
                    box,
                    els
                };
            };
            const q1 = yesNo(() => like, (v) => {
                like = v;
            });
            const q2 = yesNo(() => old, (v) => {
                old = v;
            });
            ready();
            row.append(back, dotsRow(), go);
            panel.append(xBtn(), el('div', 'nws-head', t('WE WANT YOUR OPINION!')), art,
                el('div', 'nws-sub', t('ANSWER 2 QUESTIONS FOR {n} COINS', {
                    n: coins
                })),
                el('div', 'nws-q', t('DO YOU LIKE THE LOOK OF THE NEW MAPS?')), q1.box,
                el('div', 'nws-q', t('DID YOU PREFER THE OLD MAPS?')), q2.box,
                row);

            try {
                q1.els[0].focus({
                    preventScroll: true
                });
            } catch (e) {}
            return;
        }
        if (p.kind === 'gallery') {
            const grid = el('div', 'nws-grid');
            for (const m of p.maps) {
                const tile = el('div', 'nws-tile');
                const img = el('img');
                img.alt = '';
                img.src = m.img;
                img.addEventListener('error', () => {
                    img.style.display = 'none';
                });
                tile.append(img, el('div', 'nws-tname', t(m.name)));
                grid.appendChild(tile);
            }
            panel.append(xBtn(), el('div', 'nws-head', t('NEW MAPS')), grid,
                el('div', 'nws-count', t('NOW IN THE MAP ROTATION')));
            go = button('nws-btn nws-go', t('NEXT') + '  →', () => {
                step++;
                show();
            });
            row.append(back, dotsRow(), go);
            panel.appendChild(row);
            try {
                go.focus({
                    preventScroll: true
                });
            } catch (e) {}
            return;
        }
        const art = el('div', 'nws-art');
        const img = el('img');
        img.alt = '';
        img.src = p.img;
        img.addEventListener('error', () => {
            img.style.display = 'none';
        });
        art.appendChild(img);
        panel.append(xBtn(), el('div', 'nws-head', t(p.head)), art);
        if (p.count) panel.appendChild(el('div', 'nws-count', typeof p.count === 'function' ? p.count() : t(p.count)));
        panel.append(el('div', 'nws-title', t(p.title, p.vars ? p.vars() : undefined)), el('div', 'nws-body', t(p.body)));
        if (p.note) panel.appendChild(el('div', 'nws-note', t(p.note)));
        if (p.link === 'guns') panel.appendChild(button('nws-link', t('OPEN THE GUN SHOP'), () => {
            close('shop');
            openGunShop(game);
        }));
        if (p.link === 'bug') panel.appendChild(button('nws-link', t('REPORT A BUG'), () => {
            close('bug');
            try {
                openBugReport({
                    where: 'news'
                });
            } catch (e) {}
        }));
        go = step < pages.length - 1 ?
            button('nws-btn nws-go', t('NEXT') + '  →', () => {
                step++;
                show();
            }) :
            button('nws-btn nws-go', t('DONE'), () => close('done'));
        row.append(back, dotsRow(), go);
        panel.appendChild(row);
        try {
            go.focus({
                preventScroll: true
            });
        } catch (e) {}
    }

    function submit() {
        const kind = pages[step] && pages[step].kind;
        if (done) return;
        if (kind !== 'maps' || !(like && old)) return;
        done = true;
        if (!test) {
            try {
                addCoins(coins);
            } catch (e) {}

            payout({
                coins,
                from: 'news',
                hold: () => !!ui
            });
            try {
                track('news_maps', mapsEvent(like, old));
                flush(false);
            } catch (e) {}
        }
        panel.textContent = '';
        const box = el('div', 'nws-thanks');
        box.append(el('b', '', t('THANKS!')), el('span', '', t('+{n} COINS', {
            n: coins
        })));
        panel.append(xBtn(), box);
        setTimeout(() => close('done'), 1800);
    }

    function close(how) {
        if (!ui) return;
        ui = null;
        try {
            root.remove();
        } catch (e) {}
        if (!test) {
            try {
                track('news_close', {
                    id: pop.id,
                    how,
                    page: step + 1,
                    of: pages.length
                });
            } catch (e) {}
        }
        try {
            const c = document.getElementById('game');
            if (c && c.focus) c.focus();
        } catch (e) {}
    }

    ui = {
        root,
        close,
        pages,
        id: pop.id,
        go: (i) => {
            step = Math.max(0, Math.min(pages.length - 1, i));
            show();
        }
    };
    document.body.appendChild(root);
    show();
    return true;
}


export function closeNews() {
    if (ui) ui.close('away');
    closeSoon();
}










const SOON_FINAL = 120;
let soon = null;
let soonDwell = 0;
let soonSeen = false;
let soonFinal = false;


export function soonBusy() {
    return !!soon;
}


export function closeSoon() {
    if (soon) soon.close('away');
}


function soonCardCount() {
    const held = heldCards(menuLevel());
    if (!held) return 0;
    let n = 0;
    for (const c of CARDS)
        if (c && !c.variantOf && held.has(c.id)) n++;
    return n;
}


function clockText(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(s / 3600),
        m = Math.floor((s % 3600) / 60),
        x = s % 60;
    const two = (v) => (v < 10 ? '0' : '') + v;
    return h > 0 ? `${h}:${two(m)}:${two(x)}` : `${m}:${two(x)}`;
}


function localTime(at) {
    try {
        return new Date(at).toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit'
        }).toUpperCase();
    } catch (e) {
        return '';
    }
}





export function maybeShowSoon(game, idle = true) {
    if (soon || ui) {
        soonDwell = 0;
        return false;
    }
    const u = pendingUpdate();
    if (!u || !canShow() || !idle) {
        soonDwell = 0;
        return false;
    }
    if (game && (game.tutorial || (game.state && game.state !== 'menu'))) {
        soonDwell = 0;
        return false;
    }
    try {
        if (feedbackBusy() || srvDownBusy() || srvDownDue() || fpsPromptBusy() || fpsPromptDue() || starterBusy() || starterPending()) {
            soonDwell = 0;
            return false;
        }
    } catch (e) {}
    const left = u.at - Date.now();
    const final = left > 0 && left <= SOON_FINAL * 1000;
    if (soonSeen && !(final && !soonFinal)) return false;
    soonDwell += (game && game.time && game.time.realDt) || 0;
    if (soonDwell < DWELL) return false;
    soonDwell = 0;
    soonSeen = true;
    if (final) soonFinal = true;
    return openSoon(game);
}


export function openSoon(game, {
    test = false
} = {}) {
    if (soon || ui || !canShow()) return false;
    const u = pendingUpdate();
    if (!u) return false;
    const packIds = LINE_PACKS.map((p) => p.id);
    for (const p of LINE_PACKS) {
        try {
            preloadLineArt(p.line);
        } catch (e) {}
    }
    const cards = soonCardCount();
    if (!test) {
        try {
            track('soon_open', {
                id: u.id,
                left: Math.round((u.at - Date.now()) / 1000)
            });
        } catch (e) {}
    }
    ensureCss();

    const root = el('div', 'nws-root');
    root.setAttribute('data-freetext', '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.addEventListener('mousedown', (e) => e.stopPropagation());
    root.addEventListener('pointerdown', (e) => e.stopPropagation());
    root.addEventListener('wheel', (e) => e.stopPropagation());
    const panel = el('div', 'nws-panel');
    root.appendChild(panel);

    const x = el('button', 'nws-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', t('CLOSE'));
    const head = el('div', 'nws-head', t('UPDATE COMING SOON'));
    const art = el('div', 'nws-art');
    const cv = el('canvas');
    art.append(cv);
    const count = el('div', 'nws-count', u.maps > 0 ?
        t('{n} NEW CARDS  ·  {m} NEW MAPS', {
            n: cards,
            m: u.maps
        }) :
        t('{n} NEW CARDS', {
            n: cards
        }));
    const clock = el('div', 'nws-clock');
    const body = el('div', 'nws-body');
    const row = el('div', 'nws-row solo');
    const ok = el('button', 'nws-btn nws-go', t("CAN'T WAIT!"));
    ok.type = 'button';
    row.append(ok);
    panel.append(x, head, art, count, clock, body, row);

    const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
    const CW = 540,
        CH = 304;
    cv.width = Math.round(CW * dpr);
    cv.height = Math.round(CH * dpr);
    const ctx = cv.getContext && cv.getContext('2d');
    let raf = 0;
    let lastText = '';
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    const when = localTime(u.at);

    function tick() {
        const cur = pendingUpdate();
        if (!cur) {
            close('live');
            return false;
        }
        const left = cur.at - Date.now();
        const text = left > 0 ? clockText(left) : t('ANY SECOND NOW…');
        if (text !== lastText) {
            lastText = text;
            clock.textContent = text;
            body.textContent = left > 0 ?
                (when ? t('THE UPDATE LANDS AT {time}. STICK AROUND!', {
                    time: when
                }) : t('THE UPDATE LANDS SOON. STICK AROUND!')) :
                t("WE'RE UPDATING THE SERVERS. HOLD TIGHT!");
        }
        return true;
    }

    const frame = () => {
        if (!soon) return;
        if (!tick()) return;
        if (ctx) {
            const tm = ((typeof performance !== 'undefined' ? performance.now() : 0) - t0) / 1000;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            drawPacks(ctx, CW, CH, packIds, tm, false);
        }
        raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(frame) : 0;
    };

    function close(how) {
        if (!soon) return;
        soon = null;
        try {
            if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
        } catch (e) {}
        try {
            root.remove();
        } catch (e) {}
        if (!test) {
            try {
                track('soon_close', {
                    id: u.id,
                    how
                });
            } catch (e) {}
        }
        try {
            const c = document.getElementById('game');
            if (c && c.focus) c.focus();
        } catch (e) {}
    }
    x.addEventListener('click', () => close('x'));
    ok.addEventListener('click', () => close('ok'));

    soon = {
        root,
        close
    };
    document.body.appendChild(root);
    tick();
    try {
        ok.focus({
            preventScroll: true
        });
    } catch (e) {}
    frame();
    return true;
}


export function openSoonFromUrl(game) {
    try {
        if (typeof location === 'undefined') return false;
        if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return false;
        if (!new URLSearchParams(location.search).has('soon')) return false;
    } catch (e) {
        return false;
    }
    soonSeen = true;
    return openSoon(game, {
        test: true
    });
}





export function openNewsFromUrl(game) {
    let n = 0,
        id = POPUPS[POPUPS.length - 1].id;
    try {
        if (typeof location === 'undefined') return false;
        if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return false;
        const q = new URLSearchParams(location.search);
        n = parseInt(q.get('news') || '', 10) || 0;
        if (q.get('nid')) id = q.get('nid');
    } catch (e) {
        return false;
    }
    if (n < 1) return false;
    return openNews(game, {
        test: true,
        page: n - 1,
        id
    });
}


export function _newsSession() {
    if (ui) {
        try {
            ui.root.remove();
        } catch (e) {}
        ui = null;
    }
    sessionShown = false;
    dwell = 0;
    decided.clear();
}


export function resetNews() {
    if (ui) {
        try {
            ui.root.remove();
        } catch (e) {}
        ui = null;
    }
    if (soon) {
        try {
            soon.root.remove();
        } catch (e) {}
        soon = null;
    }
    soonDwell = 0;
    soonSeen = false;
    soonFinal = false;
    dwell = 0;
    sessionShown = false;
    decided.clear();
    for (const p of POPUPS) {
        try {
            saveSet('br_news_' + p.id, '');
        } catch (e) {}
    }
}
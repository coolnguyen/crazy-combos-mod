/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





























import {
    t,
    N_,
    currentLang
} from '../../i18n.js';
import {
    track
} from '../../analytics.js';
import {
    svcFetch,
    busyMs
} from '../../svcnet.js';
import {
    social,
    sessionToken,
    wantSocial
} from '../../social.js';
import {
    serverNow
} from '../dailyfeed.js';
import {
    dailyMaps,
    dmChannel
} from './load.js';
import {
    noteSeen,
    noteVotes,
    myVotes,
    mapName,
    mapBlurb
} from './tile.js';
import {
    BUILTIN_SHOTS
} from './shots.js';

const ME_GAP_MS = 60_000;
const POST_TIMEOUT_MS = 8000;
const ROWS = ['a', 'r'];

const DEFAULTS = () => ({
    svcFetch: (path, init, opts) => svcFetch(path, init, opts),
    token: () => sessionToken(),
    state: () => social.state,
    want: () => wantSocial('vote'),
    ch: () => dmChannel(),
    now: () => serverNow(),
    view: () => {
        const m = dailyMaps();
        return m ? m.dmView() : null;
    },
    refresh: () => {
        const m = dailyMaps();
        if (m && m.dmRefresh) m.dmRefresh();
    },
    track: (name, props) => track(name, props),
    perf: () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()),

    online: () => {
        try {
            return typeof navigator === 'undefined' || navigator.onLine !== false;
        } catch (e) {
            return true;
        }
    },
});

const B = {
    cfg: DEFAULTS(),
    ui: null,
    h: null,
    els: null,
    v: -1,
    bal: '',
    me: {
        a: null,
        r: null
    },
    pct: {
        a: null,
        r: null
    },
    heard: '',
    busy: {
        a: false,
        r: false
    },
    msg: '',
    meFor: '',
    meAt: -1e12,
    meBusy: false,
    hold: 0,
    holdWhy: '',
    locked: {
        a: '',
        r: ''
    },
    on: true,
    sec: -1,
    urls: new Map(),
    fit: '',
};








async function post(path, body) {
    let r = null;
    try {
        r = await B.cfg.svcFetch(path, {
            method: 'POST',
            headers: {
                'content-type': 'text/plain'
            },
            body: JSON.stringify(body),
            cache: 'no-store',
        }, {
            timeout: POST_TIMEOUT_MS
        });
    } catch (e) {
        r = null;
    }
    if (!r) return {
        status: 0,
        j: null,
        wait: 0
    };
    let j = null;
    try {
        j = await r.json();
    } catch (e) {
        j = null;
    }
    return {
        status: r.status,
        j,
        wait: busyMs(j) || busyMs(r)
    };
}





function holdFor(r) {
    if (!(r.wait > 0)) return;
    const until = B.cfg.perf() + r.wait;
    if (until <= B.hold) return;
    B.hold = until;
    B.holdWhy = r.j && r.j.e === 'rate' ? WHY.rate : WHY.busy;
}
const held = () => B.cfg.perf() < B.hold;

const current = (b) => {
    const c = ballotOf(B.cfg.view());
    return !!c && c.id === b;
};


function applyMe(b, j) {
    const me = (j && j.me) || {};
    B.me = {
        a: Number.isInteger(me.a) ? me.a : null,
        r: Number.isInteger(me.r) ? me.r : null
    };
    const p = (j && j.pct) || {};
    B.pct = {
        a: Array.isArray(p.a) ? p.a : null,
        r: Array.isArray(p.r) ? p.r : null
    };
    B.heard = b;
    noteVotes(b, B.me);
}


async function fetchMe(force = false) {
    const b = ballotOf(B.cfg.view());
    if (!b || B.meBusy || held() || !B.cfg.online()) return;
    const tok = B.cfg.token();
    if (!tok) return;
    const now = B.cfg.perf();
    if (!force && B.meFor === b.id && now - B.meAt < ME_GAP_MS) return;
    B.meFor = b.id;
    B.meAt = now;
    B.meBusy = true;
    const r = await post('/dm/me', {
        tok,
        b: b.id,
        ch: B.cfg.ch()
    });
    B.meBusy = false;
    holdFor(r);
    if (r.status === 200 && r.j && r.j.ok && r.j.b === b.id) {

        if (!current(b.id)) return;
        applyMe(b.id, r.j);
        patch();
    } else if (r.status === 409 || (r.j && r.j.e === 'paused')) B.cfg.refresh();
}

const WHY = {
    auth: N_("VOTING ISN'T AVAILABLE RIGHT NOW. TRY AGAIN SOON."),
    closed: N_('THIS VOTE HAS CLOSED. LOADING THE NEW ONE…'),
    rate: N_('TOO MANY CHANGES. TRY AGAIN LATER.'),
    changes: N_('TOO MANY CHANGES. TRY AGAIN LATER.'),
    paused: N_('THE MAP VOTE IS PAUSED RIGHT NOW.'),
    busy: N_('THE MAP VOTE IS BUSY. TRY AGAIN IN A MOMENT.'),
    offline: N_("**YOU'RE OFFLINE.** CONNECT TO THE INTERNET TO VOTE."),
};


async function vote(row, i) {
    const v = B.cfg.view();
    const b = ballotOf(v);
    if (!b || B.busy[row]) return;
    const opts = row === 'a' ? b.add : b.rem;
    const o = opts[i];
    if (!o || o.off || o.k === 'x' || (row === 'a' ? b.voidA : b.voidR)) return;
    if (B.me[row] === i) return;

    if (!B.cfg.online()) {
        blink();
        return;
    }
    if (held()) {
        say(B.holdWhy || WHY.busy);
        return;
    }
    if (B.locked[row] === b.id) {
        say(WHY.changes);
        return;
    }
    const tok = B.cfg.token();
    if (!tok) {
        const st = B.cfg.state();

        if (st === 'idle' && B.cfg.want) B.cfg.want();
        say(st === 'hello' || st === 'down' || st === 'idle' ? N_('CONNECTING…') : WHY.auth);
        return;
    }
    const was = B.me[row];
    const change = was !== null ? 1 : 0;
    B.busy[row] = true;
    B.me[row] = i;
    say('');
    patch();
    const r = await post('/dm/vote', {
        tok,
        b: b.id,
        [row]: i,
        ch: B.cfg.ch()
    });
    B.busy[row] = false;
    holdFor(r);
    const props = {
        b: b.id,
        row,
        i,
        k: o.k,
        map: o.k === 'b' ? o.name : o.id || '',
        change
    };
    const sent = r.status === 200 && r.j && r.j.ok;
    const e = sent ? '' : (r.j && r.j.e) || (r.status ? `http${r.status}` : 'net');
    B.cfg.track('dm_vote', sent ? { ...props,
        ok: 1
    } : { ...props,
        ok: 0,
        e
    });

    if (e === 'closed' || e === 'bad' || e === 'paused') B.cfg.refresh();


    if (!current(b.id)) {
        patch();
        return;
    }
    if (sent) applyMe(b.id, r.j);
    else {
        B.me[row] = was;

        if (e === 'changes') B.locked[row] = b.id;


        if (e === 'net' && !B.cfg.online()) {
            say('');
            blink();
        } else say(WHY[e] || (r.wait > 0 ? WHY.busy : N_("COULDN'T SEND YOUR VOTE. TRY AGAIN.")));
    }
    patch();
}

function say(key) {
    B.msg = key;
    if (B.els && B.els.msg) B.els.msg.textContent = key ? t(key) : '';
}


function blink() {
    const n = B.els && B.els.note;
    if (!n || !n.classList) return;
    n.classList.remove('dm-blink');
    void n.offsetWidth;
    n.classList.add('dm-blink');
}




function ballotOf(v) {
    const b = v && !v.paused ? v.ballot : null;
    return b && b.closes > B.cfg.now() ? b : null;
}

function fmtLeft(ms) {
    const m = Math.max(0, Math.round(ms / 60000));
    const h = Math.floor(m / 60);
    if (h >= 48) return t('{d}D {h}H', {
        d: Math.floor(h / 24),
        h: h % 24
    });
    return h > 0 ? t('{h}H {m}M', {
        h,
        m: m % 60
    }) : t('{m}M', {
        m: Math.max(1, m)
    });
}


function shotUrl(o) {
    if (!o) return '';
    if (o.k === 'b') return BUILTIN_SHOTS[o.name] ? `assets/maps/shots/${BUILTIN_SHOTS[o.name]}.webp` : '';
    if (!o.shot) return '';
    let u = B.urls.get(o.shot);
    if (!u) {
        try {
            u = URL.createObjectURL(o.shot);
        } catch (e) {
            return '';
        }
        B.urls.set(o.shot, u);
    }
    return u;
}

function nameOf(o) {
    if (!o || o.k === 'x' || !o.name) return t('NOT IN THIS VERSION');
    return mapName(o);
}



const CSS = `
/* THE MAPS page in the stage's ink (game/hub.js's CSS): each map a framed shot
   hung on the stage, its name in the menu's thin tracked type, VOTE a word with
   the menu's hairline. Your pick stands in a spotlight, as the hub's stage
   lights its players; the share of the vote is the dock's thin rule. */
.hub-body[data-tab=maps]{display:flex;flex-direction:column}
.dm-wrap{display:flex;flex-direction:column;gap:clamp(14px,3vh,30px);width:100%;margin:auto}
.dm-sec .hub-h{flex-wrap:wrap;row-gap:2px;margin-bottom:clamp(10px,2vh,20px)}
/* the remove row's line: what these maps are (today's rotation, a built-in one too)
   and what the vote does, a shade brighter than the countdown. Beside the title where
   the row has room; else under it, from the title's edge (space-between puts a line's
   only item at its start), never a line of its own when it fits: the page never scrolls */
.dm-sec .hub-h:has(.dm-why){justify-content:space-between}
.dm-sec .hub-h .dm-why{margin-left:0;text-align:left;color:rgba(200,200,210,.72)}
/* (the shots take the height the words leave: 360px of them, and a blurb's third line) */
.dm-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(14px,2.6vw,34px);width:100%;margin:0 auto;
  max-width:max(560px,calc((100cqh - 360px - 1.35 * clamp(11px,1.35vh,13px)) / 2 * 16 / 9 * 3 + 68px))}
.dm-opt{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0;padding:10px 0 0;margin:0;border:0;background:transparent;
  cursor:pointer;text-align:center;color:#e8e8f0;font:inherit;outline:none}
/* the spotlight: a cone from above onto the frame */
.dm-opt::before{content:"";position:absolute;left:0;right:0;top:-84px;height:calc(84px + 40%);pointer-events:none;z-index:0;
  clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);opacity:0;transition:opacity .25s;
  background:linear-gradient(180deg,rgba(255,244,214,.02),rgba(255,244,214,.17) 42%,rgba(255,244,214,.24))}
.dm-opt:hover::before,.dm-opt:focus-visible::before{opacity:.5}
.dm-opt.mine::before{opacity:1}
.dm-shot{position:relative;z-index:1;display:block;width:100%;aspect-ratio:16/9;box-sizing:border-box;flex:none;
  border:1px solid rgba(255,211,90,.24);background:#0c0d14;transition:border-color .15s,box-shadow .25s}
.dm-shot img{position:absolute;inset:4px;width:calc(100% - 8px);height:calc(100% - 8px);object-fit:cover;display:block}
.dm-opt:hover .dm-shot,.dm-opt:focus-visible .dm-shot{border-color:rgba(255,211,90,.62)}
/* (it grows to the row's height, so VOTE or the share sits level across a row whose texts differ) */
.dm-txt{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:clamp(4px,.9vh,9px);padding:clamp(8px,1.6vh,16px) 2px 0;
  min-width:0;width:100%;box-sizing:border-box;flex-grow:1}
/* a long name or blurb takes a third line rather than losing its end (uz, de, pt, pl, az, kk);
   a blurb that needs more shows not at all, and a name's words stay whole (fitText) */
.dm-name{max-width:100%;font-weight:300;font-size:clamp(14px,2.1vh,21px);letter-spacing:.2em;line-height:1.25;overflow:hidden;overflow-wrap:anywhere;
  display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;
  color:rgba(232,232,240,.86);transition:color .15s}
.dm-opt:hover .dm-name,.dm-opt:focus-visible .dm-name,.dm-opt.mine .dm-name{color:#fff}
.dm-blurb{font-size:clamp(11px,1.35vh,13px);color:rgba(200,200,210,.5);letter-spacing:.05em;line-height:1.35;overflow:hidden;display:-webkit-box;
  -webkit-line-clamp:3;-webkit-box-orient:vertical}
.dm-blurb:empty,.dm-blurb.dm-hide{display:none}
/* VOTE: a word, the menu's hairline under it (a stub that draws out on the one in focus) */
.dm-pill{position:relative;padding:2px 0 7px;color:rgba(255,211,90,.78);font-weight:500;font-size:clamp(11px,1.45vh,14px);letter-spacing:.42em;
  white-space:nowrap;margin-right:-.42em;margin-top:auto}
.dm-pill::after{content:"";position:absolute;left:30%;right:calc(30% + .42em);bottom:0;height:1px;background:currentColor;transition:left .2s,right .2s}
.dm-opt:hover .dm-pill,.dm-opt:focus-visible .dm-pill{color:#ffd35a}
.dm-opt:hover .dm-pill::after,.dm-opt:focus-visible .dm-pill::after{left:0;right:.42em}
/* the share: a thin number over the dock's rule */
.dm-bar{position:relative;display:block;width:100%;padding-bottom:9px;margin-top:auto}
.dm-bar::before{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(255,255,255,.09)}
.dm-bar i{position:absolute;left:0;bottom:0;height:2px;width:0;background:rgba(200,200,210,.6);transition:width .6s ease-out}
.dm-bar b{position:relative;display:block;font-weight:200;font-size:clamp(20px,3.5vh,36px);line-height:1.25;letter-spacing:.06em;text-align:center;
  font-variant-numeric:tabular-nums;color:rgba(232,232,240,.82)}
.dm-opt.mine .dm-bar i{background:#ffd35a}
.dm-opt.mine .dm-bar b{color:#ffd35a}
/* YOUR VOTE / WITHDRAWN: lettered across the frame's top edge */
.dm-tag{position:absolute;top:0;left:50%;z-index:2;transform:translate(-50%,-50%);max-width:calc(100% - 20px);box-sizing:border-box;
  padding:1px 10px;background:#0c0d14;color:#ffd35a;font-weight:500;font-size:clamp(10px,1.25vh,12px);line-height:1.3;letter-spacing:.3em;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dm-opt.mine .dm-shot{border-color:#ffd35a;box-shadow:0 0 0 1px rgba(255,211,90,.3),0 14px 46px rgba(255,226,150,.13)}
.dm-opt.busy{cursor:progress}
.dm-opt.busy .dm-tag{opacity:.6}
.dm-opt.off{opacity:.38;cursor:default}
.dm-opt.off::before{display:none}
.dm-opt.off .dm-shot img{filter:grayscale(1)}
.dm-opt.off .dm-tag{color:rgba(232,232,240,.8)}
.dm-void{padding:clamp(14px,4vh,40px) 10px;text-align:center;color:rgba(200,200,210,.5);letter-spacing:.3em;font-weight:300;font-size:14px}
.dm-foot{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
.dm-msg{font-size:13px;letter-spacing:.12em;color:#ff9a7a;font-weight:500;min-height:0}
.dm-msg:empty{display:none}
.dm-last{font-size:12px;letter-spacing:.2em;color:rgba(200,200,210,.45)}
.dm-last:empty{display:none}
.dm-wrap.offline .dm-pill{opacity:.45}
.dm-wrap.offline .hub-note{color:#ffb38a}
.dm-blink{animation:dm-blink .5s ease-out 2}
@keyframes dm-blink{50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){.dm-opt::before,.dm-bar i{transition:none}}
/* yesterday's map, under FREE CARDS: one frame, its name, the rotation it joined */
.dm-yday{margin:clamp(10px,2vh,34px) auto 0;width:100%;max-width:820px}
.dm-yday .hub-h{justify-content:center;margin-bottom:clamp(6px,1.2vh,16px)}
.dm-yrow{display:flex;align-items:center;justify-content:center;gap:clamp(14px,2.4vw,28px)}
.dm-yrow .dm-shot{width:clamp(150px,26cqh,280px);flex:none;border-color:rgba(255,211,90,.5)}
.dm-ytxt{display:flex;flex-direction:column;align-items:flex-start;gap:clamp(3px,.7vh,7px);min-width:0;flex:0 1 auto;text-align:start}
.dm-ylab{font-size:clamp(10px,1.3vh,13px);letter-spacing:.3em;color:#ffd35a;font-weight:500}
.dm-yname{font-weight:300;font-size:clamp(17px,2.9vh,30px);letter-spacing:.18em;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dm-ypct{font-weight:200;font-size:clamp(14px,2.2vh,22px);letter-spacing:.08em;color:rgba(232,232,240,.7);font-variant-numeric:tabular-nums}
.dm-ypct:empty{display:none}
.dm-ygo{position:relative;align-self:flex-start;border:0;background:transparent;color:rgba(200,200,210,.7);font:inherit;cursor:pointer;margin:clamp(2px,.8vh,8px) 0 0;
  font-weight:400;font-size:clamp(11px,1.4vh,13px);letter-spacing:.26em;padding:4px 0 7px;white-space:nowrap;text-align:start}
.dm-ygo::after{content:"";position:absolute;inset-inline-start:0;inset-inline-end:55%;bottom:0;height:1px;background:currentColor;transition:inset-inline-end .2s}
.dm-ygo:hover,.dm-ygo:focus-visible{color:#e8e8f0;outline:none}
.dm-ygo:hover::after,.dm-ygo:focus-visible::after{inset-inline-end:.26em}
.dm-yday :is(.dm-ylab,.dm-yname,.dm-ygo){unicode-bidi:plaintext}
/* a short page (CrazyGames' embed sizes, the 1280 view, a banner under it): one line under the cards,
   so FREE CARDS never scrolls for it: YESTERDAY'S VOTE, a small framed thumb, the name, its share. MAPS
   is in the tab row above, so the line to it and NOW IN THE MAP ROTATION stay for the tall page */
@container hubbody (max-height:680px){
  .hub-sec:has(+.dm-yday){margin-bottom:2px}
  .dm-yday{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:4px;max-width:100%;min-width:0}
  .dm-yday .hub-h{flex:none;margin:0;font-size:11px;letter-spacing:.22em}
  .dm-yrow{gap:10px;min-width:0;flex:0 1 auto}
  .dm-yrow .dm-shot{width:46px}
  .dm-yrow .dm-shot img{inset:2px;width:calc(100% - 4px);height:calc(100% - 4px)}
  .dm-ytxt{flex-direction:row;align-items:baseline;gap:10px}
  .dm-ylab,.dm-ygo{display:none}
  .dm-yname{font-size:14px;letter-spacing:.12em;min-width:0}
  .dm-ypct{flex:none;font-size:13px}
}
/* ...and in the embed sizes the page around it gives a little (a two-line heading, uz, with the CLAIM strip) */
@container hubbody (max-height:540px){
  .hub-body:has(.dm-yday) .hub-cards{margin:2px 0 4px}
  .hub-body:has(.dm-yday) .hub-claimrow{min-height:38px}
  .hub-body:has(.dm-yday) .hub-claimrow .hub-go{height:38px}
  .hub-body:has(.dm-yday) .hub-cstrip{margin-bottom:6px}
}
/* Korean breaks between words, not inside one; a Japanese name at its ・ (fitText keeps other names' words whole) */
.dm-wrap:lang(ko) :is(.dm-name,.dm-blurb),.dm-wrap:lang(ja) .dm-name{word-break:keep-all}
/* each line takes its direction from its own words: Arabic reads right to left with a map's English name inside */
.dm-wrap :is(.dm-name,.dm-blurb,.dm-tag,.dm-void,.dm-msg,.dm-last,.hub-note,.hub-empty),.dm-sec .hub-h>*{unicode-bidi:plaintext}
/* a short page (the 1280 view, a small window, a banner under it): each shot beside its words */
@container hubbody (max-height:540px){
  .dm-wrap{gap:10px}
  .dm-sec .hub-h{margin-bottom:8px}
  .dm-row{gap:14px;max-width:none}
  .dm-opt{flex-direction:row;align-items:center;text-align:start;padding-top:8px}
  .dm-opt::before{display:none}
  .dm-shot{width:48%}
  .dm-shot img{inset:3px;width:calc(100% - 6px);height:calc(100% - 6px)}
  .dm-txt{align-items:flex-start;padding:0 0 0 10px;gap:5px}
  .dm-name{font-size:13px;letter-spacing:.12em;line-height:1.25;white-space:normal;overflow-wrap:anywhere;
    display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
  .dm-blurb{display:none}
  .dm-pill{font-size:11px;letter-spacing:.3em;margin-right:0;padding-bottom:5px}
  .dm-pill::after{left:0;right:55%}
  .dm-bar{padding-bottom:6px}
  .dm-bar b{font-size:20px;text-align:start}
  /* a long YOUR VOTE takes two short lines rather than losing its end */
  .dm-tag{font-size:9px;letter-spacing:.1em;padding:1px 5px;width:max-content;max-width:calc(100% - 8px);box-sizing:border-box;white-space:normal;text-align:center;
    display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere;text-overflow:clip}
  .dm-opt.mine .dm-shot{box-shadow:0 0 0 1px rgba(255,211,90,.3),0 0 22px rgba(255,226,150,.16)}
  .dm-foot .hub-note{font-size:12px}
}
`;

function ensureCss() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById && document.getElementById('dm-css')) return;
    const st = document.createElement('style');
    st.id = 'dm-css';
    st.textContent = CSS;
    document.head.appendChild(st);
}


function optEl(row, i) {
    const {
        el
    } = B.h;
    const btn = el('button', 'dm-opt');
    btn.type = 'button';
    btn.dataset.row = row;
    btn.dataset.i = String(i);
    const shot = el('span', 'dm-shot');
    const img = el('img');
    img.alt = '';
    img.decoding = 'async';

    img.addEventListener('error', () => {
        img.style.display = 'none';
        it.failed = true;
    });

    const tag = el('span', 'dm-tag', t('YOUR VOTE'));
    shot.append(img, tag);
    const txt = el('span', 'dm-txt');
    const name = el('span', 'dm-name');
    const blurb = el('span', 'dm-blurb');
    const pill = el('span', 'dm-pill', t('VOTE'));
    const bar = el('span', 'dm-bar');
    const fill = el('i');
    const num = el('b');
    bar.append(fill, num);
    txt.append(name, blurb, pill, bar);
    btn.append(shot, txt);
    btn.addEventListener('click', () => {
        vote(row, i);
    });
    const it = {
        btn,
        img,
        name,
        blurb,
        pill,
        bar,
        fill,
        num,
        tag,
        src: null,
        failed: false
    };
    return it;
}


function build() {
    const {
        ui,
        h
    } = B;
    const {
        el
    } = h;
    const v = B.cfg.view();
    const b = ballotOf(v);
    ui.body.textContent = '';
    const wrap = el('div', 'dm-wrap');
    B.els = {
        wrap,
        rows: {},
        msg: null,
        note: null,
        last: null,
        left: null
    };
    B.v = v ? v.v : -1;
    B.bal = b ? b.id : '';
    B.on = B.cfg.online();
    if (!b) {
        let key = N_('NO MAP VOTE RIGHT NOW. CHECK BACK SOON!');

        if (!v || !v.ready || (v.net === 'none' && B.on)) key = N_('LOADING…');
        else if (v.paused) key = WHY.paused;
        else if (!B.on) key = WHY.offline;
        else if (v.ballot) {

            key = WHY.closed;
            B.cfg.refresh();
        } else if (v.net === 'offline') key = N_("CAN'T REACH THE MAP VOTE. CHECK YOUR CONNECTION.");
        const empty = el('div', 'hub-empty');
        h.richText(empty, t(key));
        wrap.appendChild(empty);
        const last = el('div', 'dm-last');
        B.els.last = last;
        wrap.appendChild(last);
        ui.body.appendChild(wrap);
        patch();
        return;
    }

    if (B.heard !== b.id) {
        const mine = myVotes(b.id);
        B.me = {
            a: mine ? mine.a : null,
            r: mine ? mine.r : null
        };
        B.pct = {
            a: null,
            r: null
        };
    }
    for (const row of ROWS) {
        const opts = row === 'a' ? b.add : b.rem;
        if (row === 'r' && !opts.length) continue;
        const sec = el('div', 'dm-sec');
        const head = el('div', 'hub-h');
        head.appendChild(el('b', '', row === 'a' ? t("VOTE ON TOMORROW'S MAP") : t('VOTE TO REMOVE A MAP')));
        const side = el('span', row === 'a' ? '' : 'dm-why', row === 'a' ? '' : t("THESE ARE IN TODAY'S ROTATION. THE TOP VOTE LEAVES TOMORROW."));
        head.appendChild(side);
        if (row === 'a') B.els.left = side;
        sec.appendChild(head);
        const voidRow = row === 'a' ? b.voidA : b.voidR;
        if (voidRow) {
            sec.appendChild(el('div', 'dm-void', t('NO VOTE HERE TODAY')));
            B.els.rows[row] = null;
        } else {
            const grid = el('div', 'dm-row');
            const items = opts.map((_, i) => optEl(row, i));
            for (const it of items) grid.appendChild(it.btn);
            sec.appendChild(grid);
            B.els.rows[row] = items;
        }
        wrap.appendChild(sec);
    }
    const foot = el('div', 'dm-foot');
    const note = el('div', 'hub-note');
    const msg = el('div', 'dm-msg');
    const last = el('div', 'dm-last');
    foot.append(note, msg, last);
    wrap.appendChild(foot);
    Object.assign(B.els, {
        note,
        msg,
        last
    });
    ui.body.appendChild(wrap);
    B.sec = -1;
    patch();
}


function patch() {
    const E = B.els;
    if (!E || !B.h) return;
    const v = B.cfg.view();
    const b = ballotOf(v);
    if (b && b.id === B.bal) {
        let refit = false;
        for (const row of ROWS) {
            const items = E.rows[row];
            if (!items) continue;
            const opts = row === 'a' ? b.add : b.rem;
            const pct = B.pct[row];
            const voted = B.me[row] !== null;
            items.forEach((it, i) => {
                const o = opts[i];
                const src = shotUrl(o);
                if (src !== it.src) {
                    it.src = src;
                    if (src) {
                        it.img.src = src;
                        it.img.style.display = '';
                    } else {
                        it.img.removeAttribute('src');
                        it.img.style.display = 'none';
                    }
                }
                const nm = nameOf(o);
                if (it.name.textContent !== nm) {
                    it.name.textContent = nm;
                    refit = true;
                }
                const bl = o && o.k === 'p' ? mapBlurb(o) : '';
                if (it.blurb.textContent !== bl) {
                    it.blurb.textContent = bl;
                    refit = true;
                }
                const off = !o || !!o.off || o.k === 'x';
                const mine = !off && B.me[row] === i;
                it.btn.disabled = off;
                it.btn.classList.toggle('off', off);
                it.btn.classList.toggle('mine', mine);
                it.btn.classList.toggle('busy', mine && B.busy[row]);
                it.btn.setAttribute('aria-pressed', mine ? 'true' : 'false');
                it.btn.title = off ? (o && o.off ? t('WITHDRAWN') : nm) : nm;
                it.tag.style.display = mine || (o && o.off) ? '' : 'none';
                it.tag.textContent = o && o.off ? t('WITHDRAWN') : t('YOUR VOTE');

                it.pill.style.display = voted || off ? 'none' : '';
                it.bar.style.display = voted && !off ? '' : 'none';
                if (voted && !off) {
                    const p = pct && Number.isInteger(pct[i]) ? pct[i] : null;
                    it.fill.style.width = `${p === null ? 0 : Math.max(0, Math.min(100, p))}%`;
                    it.num.textContent = p === null ? '…' : t('{n}%', {
                        n: p
                    });
                }
            });
        }
        if (refit) fitText();
        const any = B.me.a !== null || B.me.r !== null;
        E.wrap.classList.toggle('offline', !B.on);
        if (E.note) {
            const key = !B.on ? WHY.offline :
                any ? N_('**THANKS FOR VOTING!** YOU CAN CHANGE YOUR VOTE UNTIL THE NEW MAP ARRIVES.') : N_('**ONE VOTE IN EACH ROW.** THE RESULTS SHOW ONCE YOU VOTE.');
            if (E.note._key !== key) {
                E.note._key = key;
                E.note.textContent = '';
                B.h.richText(E.note, t(key));
            }
        }
        if (E.msg && E.msg.textContent !== (B.msg ? t(B.msg) : '')) E.msg.textContent = B.msg ? t(B.msg) : '';
        countdown(b);
    }
    lastLine(v);
}


function splitWord(el) {
    const tn = el.firstChild;
    if (!tn || tn.nodeType !== 3 || typeof document === 'undefined' || typeof document.createRange !== 'function') return false;
    const txt = tn.textContent;
    const re = /[^\s\-\u2010-\u2014\u00b7\u30fb]+/gu;
    let m;
    while ((m = re.exec(txt))) {
        const rg = document.createRange();
        rg.setStart(tn, m.index);
        rg.setEnd(tn, m.index + m[0].length);
        let top = null;
        for (const r of rg.getClientRects()) {
            if (r.width < 0.5) continue;
            if (top === null) top = Math.round(r.top);
            else if (Math.round(r.top) !== top) return true;
        }
    }
    return false;
}








function fitName(nm) {
    nm.style.letterSpacing = '';
    nm.style.fontSize = '';
    if (!nm.offsetParent || /^(ja|zh|th)$/.test(currentLang()) || !splitWord(nm)) return;
    let px = parseFloat(getComputedStyle(nm).fontSize) || 13;
    nm.style.letterSpacing = '.04em';
    while (px > 10 && splitWord(nm)) {
        px = Math.max(10, px - 1);
        nm.style.fontSize = `${px}px`;
    }
}









function fitText() {
    const E = B.els;
    const body = B.ui && B.ui.body;
    B.fit = body ? `${body.offsetWidth}x${body.offsetHeight}` : '';
    if (!E || !E.rows) return;
    const all = [];
    for (const row of ROWS)
        for (const it of E.rows[row] || []) {
            it.blurb.classList.remove('dm-hide');
            all.push([row, it]);
        }
    if (!all.length) return;
    for (const [, it] of all) fitName(it.name);
    const cut = new Set();
    for (const [row, it] of all) {
        const bl = it.blurb;
        if (bl.textContent && bl.offsetParent && bl.scrollHeight > bl.clientHeight + 1) cut.add(row);
    }
    const tall = !!body && body.scrollHeight > body.clientHeight + 1;
    for (const [row, it] of all)
        if (tall || cut.has(row)) it.blurb.classList.add('dm-hide');
}


function countdown(b) {
    const E = B.els;
    if (!E || !E.left || !b) return;
    const ms = b.closes - B.cfg.now();
    const s = Math.floor(ms / 1000);
    if (s === B.sec) return;
    B.sec = s;
    E.left.textContent = t('NEW MAP IN {time}', {
        time: fmtLeft(ms)
    });
}





function lastLine(v) {
    const E = B.els;
    if (!E || !E.last) return;
    const L = v && v.last;
    const parts = [];
    if (L && L.add && Number.isInteger(L.win) && L.add[L.win]) {
        const o = L.add[L.win],
            n = o.pct | 0,
            name = mapName(o);
        parts.push(n > 0 ? t('IN: {name} ({n}%)', {
            name,
            n
        }) : t('IN: {name}', {
            name
        }));
    }
    if (L && L.rem && Number.isInteger(L.out) && L.rem[L.out]) {
        const o = L.rem[L.out],
            n = o.pct | 0,
            name = mapName(o);
        parts.push(n > 0 ? t('OUT: {name} ({n}%)', {
            name,
            n
        }) : t('OUT: {name}', {
            name
        }));
    }
    const text = parts.length ? `${t("YESTERDAY'S VOTE")}  ·  ${parts.join('  ·  ')}` : '';
    if (E.last.textContent !== text) E.last.textContent = text;
}


function tick() {
    const E = B.els;
    if (!E || !E.wrap.isConnected) return;
    const body = B.ui && B.ui.body;
    if (body && E.rows && `${body.offsetWidth}x${body.offsetHeight}` !== B.fit) fitText();
    const on = B.cfg.online();
    if (on !== B.on) {
        online(on);
        return;
    }
    const v = B.cfg.view();
    const b = ballotOf(v);
    const id = b ? b.id : '';

    if (id !== B.bal || (v && !B.bal && v.v !== B.v)) {
        build();
        if (b) {
            noteSeen(b.id);
            fetchMe();
        }
        return;
    }
    if (v && v.v !== B.v) {
        B.v = v.v;
        patch();
    } else if (b) countdown(b);

    if (b && B.heard !== b.id && !B.meBusy && B.cfg.token() && B.cfg.perf() - B.meAt > 5000) fetchMe();
}


function online(on) {
    B.on = on;
    if (on) {
        B.cfg.refresh();
        for (const row of ROWS)
            for (const it of (B.els && B.els.rows[row]) || [])
                if (it.failed) {
                    it.failed = false;
                    it.src = null;
                }
        fetchMe(true);
    }
    if (!B.bal) build();
    else patch();
}



function centre(el) {
    const r = el.getBoundingClientRect();
    return {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        w: r.width,
        h: r.height
    };
}


function onKey(e) {
    const ui = B.ui;
    if (!ui || ui.tab !== 'maps') return;
    const D = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1]
    }[e.key];
    if (!D) return;
    const all = [...ui.root.querySelectorAll('button')].filter((x) => !x.disabled && centre(x).w > 2);
    const cur = typeof document !== 'undefined' ? document.activeElement : null;
    e.preventDefault();
    if (!cur || !all.includes(cur)) {
        const first = all.find((x) => x.classList.contains('dm-opt')) || all[0];
        if (first) first.focus();
        return;
    }
    const c = centre(cur);
    let best = null,
        bestS = Infinity;
    for (const x of all) {
        if (x === cur) continue;
        const p = centre(x);
        const dx = p.x - c.x,
            dy = p.y - c.y;
        const along = dx * D[0] + dy * D[1];
        if (along <= 4) continue;
        const s = along + Math.abs(dx * D[1] + dy * D[0]) * 2.2;
        if (s < bestS) {
            bestS = s;
            best = x;
        }
    }
    if (best) {
        best.focus();
        try {
            best.scrollIntoView({
                block: 'nearest'
            });
        } catch (err) {}
    }
}




function hookClose(ui) {
    if (ui._dmClose) return;
    ui._dmClose = true;
    const prev = ui.onClose;
    ui.onClose = () => {
        if (prev) {
            try {
                prev();
            } catch (e) {}
        }
        for (const u of B.urls.values()) {
            try {
                URL.revokeObjectURL(u);
            } catch (e) {}
        }
        B.urls.clear();
        if (B.ui === ui) {
            B.ui = null;
            B.els = null;
        }
    };
}






function winnerOf(v) {
    const L = v && v.last;
    const w = L && Number.isInteger(L.win) && Array.isArray(L.add) ? L.add[L.win] : null;
    if (!w || w.k === 'x' || !w.name) return null;
    const d = w.k === 'b' ? null : ((v.daily || []).find((x) => x.id === w.id) || null);
    return { ...w,
        shot: d ? d.shot : null,
        b: L.b
    };
}








export function yesterdayEl(ui, h, goMaps) {
    const {
        el
    } = h;
    ensureCss();
    let w = winnerOf(B.cfg.view());
    if (!w) return null;
    hookClose(ui);
    const sec = el('div', 'dm-yday');
    const head = el('div', 'hub-h');
    head.appendChild(el('b', '', t("YESTERDAY'S VOTE")));
    sec.appendChild(head);
    const row = el('div', 'dm-yrow');
    const shot = el('span', 'dm-shot');
    const img = el('img');
    img.alt = '';
    img.decoding = 'async';
    img.addEventListener('error', () => {
        img.style.display = 'none';
    });
    shot.appendChild(img);
    const txt = el('div', 'dm-ytxt');
    const lab = el('div', 'dm-ylab', t('NOW IN THE MAP ROTATION'));
    const name = el('div', 'dm-yname');
    const pct = el('div', 'dm-ypct');
    txt.append(lab, name, pct);
    row.append(shot, txt);

    if (goMaps && ballotOf(B.cfg.view())) {
        const go = el('button', 'dm-ygo', t("VOTE ON TOMORROW'S MAP"));
        go.type = 'button';
        go.addEventListener('click', () => goMaps());
        txt.appendChild(go);
    }
    sec.appendChild(row);
    let src = null;
    const paint = () => {
        const u = shotUrl(w);
        if (u !== src) {
            src = u;
            if (u) {
                img.src = u;
                img.style.display = '';
            } else {
                img.removeAttribute('src');
                img.style.display = 'none';
            }
        }
        const nm = mapName(w);
        if (name.textContent !== nm) name.textContent = nm;
        const n = w.pct | 0;
        const p = n > 0 ? t('{n}%', {
            n
        }) : '';
        if (pct.textContent !== p) pct.textContent = p;
    };
    paint();
    let vv = -1;
    const tick = () => {
        const v = B.cfg.view();
        if (!v || v.v === vv) return;
        vv = v.v;
        const nw = winnerOf(v);
        if (nw && nw.b === w.b) {
            w = nw;
            paint();
        }
    };
    return {
        el: sec,
        tick
    };
}






export function renderMapsTab(ui, h) {
    const fresh = B.ui !== ui;
    B.ui = ui;
    B.h = h;
    if (fresh) {
        B.msg = '';
        B.heard = '';
        B.meAt = -1e12;
        B.meFor = '';
    }
    ensureCss();
    build();
    ui.onTick = tick;
    hookClose(ui);
    if (!ui._dm) {
        ui._dm = true;
        try {
            ui.root.addEventListener('keydown', onKey);
        } catch (e) {}
    }
    const b = ballotOf(B.cfg.view());
    if (b) noteSeen(b.id);
    if (fresh) {
        const mine = b ? myVotes(b.id) : null;

        const from = ui.open && ui.open !== 'maps' ? 'tab' : ui.from || '';
        B.cfg.track('dm_open', {
            from,
            b: b ? b.id : '',
            voted: mine ? (mine.a !== null ? 1 : 0) + (mine.r !== null ? 2 : 0) : 0
        });
    }
    fetchMe();
}


export const _boxTest = {
    B,
    setCfg(over) {
        B.cfg = { ...DEFAULTS(),
            ...over
        };
    },
    reset() {
        B.cfg = DEFAULTS();
        B.ui = null;
        B.h = null;
        B.els = null;
        B.v = -1;
        B.bal = '';
        B.me = {
            a: null,
            r: null
        };
        B.pct = {
            a: null,
            r: null
        };
        B.heard = '';
        B.busy = {
            a: false,
            r: false
        };
        B.msg = '';
        B.meFor = '';
        B.meAt = -1e12;
        B.meBusy = false;
        B.hold = 0;
        B.holdWhy = '';
        B.locked = {
            a: '',
            r: ''
        };
        B.on = true;
        B.sec = -1;
        B.urls.clear();
        B.fit = '';
    },
    vote,
    fetchMe,
    tick,
    patch,
    build,
    onKey,
    shotUrl,
    ballotOf,
    fitName,
    WHY,
};
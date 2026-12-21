/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
































import {
    adRules,
    adFailText,
    adBlockText
} from './adrules.js';
import {
    canVideo,
    adBlocked,
    sinceVideo,
    adsOn,
    adBusy
} from '../ads/ads.js';
import {
    adPackOn,
    adPackState,
    adPackNext,
    adPackLoading,
    adPackWatch
} from './adpack.js';
import {
    adSoulsShown,
    adSoulsRestSec,
    adSoulsAmount,
    adSoulsLoading,
    adSoulsWatch
} from './adsouls.js';
import {
    adCoinsOn,
    adCoinsRestSec,
    adCoinsAmount,
    adCoinsLoading,
    adCoinsWatch
} from './adcoins.js';
import {
    pushToast
} from './dailies.js';
import {
    packById
} from './cardshop.js';
import {
    TIER_ART
} from './cardpack.js';
import {
    addHit,
    hoverIdx,
    clickIdx,
    consumeClick,
    rectOf
} from './pointer.js';
import {
    tracked
} from './cardpick.js';
import {
    fitFont
} from './rewards.js';
import {
    font
} from './uitheme.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    isLocalHost,
    track
} from '../analytics.js';
import {
    clamp
} from '../shared.js';
import {
    t
} from '../i18n.js';

const CALM_MS = 90000;
const ROW_H = 86,
    ROW_GAP = 12;

const Q = {
    sel: -1,
    selId: '',
    count: 0,
    prevMY: 0,
    busy: '',
    phase: '',
    idle: 0,
    note: '',
    noteUntil: 0,
    flash: '',
    flashUntil: 0,
    seen: false,
    tok: null,
};

let fakeHold = null;

function fakeOn() {
    if (fakeHold === null) {
        try {
            fakeHold = isLocalHost(location.hostname, location.protocol) &&
                new URLSearchParams(location.search).get('qad') === 'fake';
        } catch (e) {
            fakeHold = false;
        }
    }
    return fakeHold;
}

function canHold(net) {
    return !!net && (net.qadCap === true || fakeOn());
}

function hold(net) {
    if (net && net.qadCap === true && typeof net.queueAdHold === 'function') {
        try {
            return Promise.resolve(net.queueAdHold()).then((ok) => ok === true, () => false);
        } catch (e) {
            return Promise.resolve(false);
        }
    }
    return Promise.resolve(fakeOn());
}

function release(net) {
    try {
        if (net && typeof net.queueAdRelease === 'function') net.queueAdRelease();
    } catch (e) {}
}

const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function searching(game) {
    const net = game && game.net;
    return !!(net && game.state === 'menu' && net.menu && net.menu.screen === 'searching' &&
        !net.playing && net.status === 'connected');
}



const ROWS = [];

function rows() {
    ROWS.length = 0;
    try {
        if (adPackOn()) ROWS.push('pack');
    } catch (e) {}
    try {
        if (adSoulsShown()) ROWS.push('souls');
    } catch (e) {}
    try {
        if (adCoinsOn()) ROWS.push('coins');
    } catch (e) {}
    return ROWS;
}


function rowView(id) {
    const blocked = adBlocked();
    if (id === 'pack') {
        const st = adPackState();
        const next = adPackNext();
        const art = TIER_ART[next];
        const label = st === 'more' && art ? t('▶ +1 {pack}', {
            pack: t(packById(next).name)
        }) : t('▶ FREE PACK');
        if (adPackLoading()) return {
            label: t('LOADING…'),
            side: '',
            ready: false
        };
        if (st === 'done') return {
            label: t('✓ CLAIMED'),
            side: t('BACK AFTER YOUR NEXT MATCH'),
            ready: false
        };
        return {
            label,
            side: '',
            ready: !blocked
        };
    }
    if (id === 'souls') {
        if (adSoulsLoading()) return {
            label: t('LOADING…'),
            side: '',
            ready: false
        };
        const rest = adSoulsRestSec();
        return {
            label: t('▶ +{n} SOULS', {
                n: adSoulsAmount()
            }),
            side: rest ? restText(rest) : '',
            ready: !blocked && !rest
        };
    }
    if (adCoinsLoading()) return {
        label: t('LOADING…'),
        side: '',
        ready: false
    };
    const rest = adCoinsRestSec();
    return {
        label: t('▶ +{n} COINS', {
            n: adCoinsAmount()
        }),
        side: rest ? restText(rest) : '',
        ready: !blocked && !rest
    };
}

function restText(sec) {
    const m = Math.floor(sec / 60),
        s = sec % 60;
    return t('BACK IN {t}', {
        t: `${m}:${s < 10 ? '0' : ''}${s}`
    });
}






export function queueAdsShown(game) {
    if (!adsOn() || !searching(game)) return false;
    if ((adRules().queue || {}).on === false) return false;
    if (!canHold(game.net)) return false;


    const max = (adRules().queue || {}).maxPerSearch | 0;
    if (max > 0 && Q.count >= max && !Q.busy && Q.tok === game.net.searchSeq) return false;
    return rows().length > 0;
}




export function updateQueueAds(game) {
    const net = game && game.net;
    if (net && net.searchSeq !== Q.tok) {
        Q.tok = net.searchSeq;
        Q.sel = -1;
        Q.selId = '';
        Q.count = 0;
        Q.seen = false;
        Q.note = '';
    }
    unstick(game);
    if (!queueAdsShown(game)) {
        Q.sel = -1;
        Q.selId = '';
        return;
    }
    const list = rows();
    if (Q.selId) Q.sel = list.indexOf(Q.selId);
    steer(game, list);
    Q.selId = Q.sel >= 0 && Q.sel < list.length ? list[Q.sel] : '';
}

function steer(game, list) {
    if (!Q.seen) {
        Q.seen = true;
        try {
            track('qad_show', {
                b: list.join('+'),
                ab: adBlocked() ? 1 : 0,
                calm: calm() ? 1 : 0
            });
        } catch (e) {}
    }
    if (Q.busy) return;
    const click = clickIdx(game, 'qad');
    if (click >= 0 && click < list.length) {
        consumeClick(game);
        Q.sel = click;
        press(game, list[click]);
        return;
    }
    const inp = game.input && game.input.players && game.input.players[0];
    const my = inp && typeof inp.moveY === 'number' && Math.abs(inp.moveY) > 0.5 ? Math.sign(inp.moveY) : 0;
    if (my && my !== Q.prevMY) Q.sel = Q.sel < 0 ? (my > 0 ? 0 : list.length - 1) : clamp(Q.sel + my, 0, list.length - 1);
    Q.prevMY = my;
    const hov = hoverIdx(game, 'qad');
    if (hov >= 0) Q.sel = hov;
    if (Q.sel >= list.length) Q.sel = list.length - 1;
    if (inp && inp.confirmPressed && Q.sel >= 0) {
        inp.confirmPressed = false;
        press(game, list[Q.sel]);
    }
}







function unstick(game) {
    if (Q.phase !== 'video') {
        Q.idle = 0;
        return;
    }
    if (adBusy() || adPackLoading() || adSoulsLoading() || adCoinsLoading()) {
        Q.idle = 0;
        return;
    }
    if (++Q.idle < 30) return;
    release(game && game.net);
    Q.busy = '';
    Q.phase = '';
    Q.idle = 0;
}

function say(text) {
    Q.note = text;
    Q.noteUntil = nowMs() + 3500;
}

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}

function press(game, id) {
    const net = game.net;
    const v = rowView(id);
    try {
        track('qad_press', {
            b: id,
            ok: v.ready ? 1 : 0
        });
    } catch (e) {}
    if (adBlocked()) {
        sfx(game, 'dryFire');
        say(adBlockText());
        return;
    }
    if (!v.ready) {
        sfx(game, 'dryFire');
        if (v.side) say(v.side);
        return;
    }
    const placement = id === 'pack' ? (adPackState() === 'more' ? 'q_pack_more' : 'q_pack') : `q_${id}`;
    if (!canVideo('rewarded', placement)) {
        sfx(game, 'dryFire');
        say(adFailText('unavailable'));
        return;
    }
    Q.busy = id;
    Q.phase = 'hold';

    const r = rectOf('qad', rows().indexOf(id));
    const spot = r ? {
        x: r.x + r.w / 2,
        y: r.y + r.h / 2,
        top: r.y
    } : null;
    const seq = net.searchSeq;
    hold(net).then((ok) => {
        try {
            track('qad_hold', {
                b: id,
                ok: ok ? 1 : 0
            });
        } catch (e) {}

        if (!ok || !searching(game) || net.searchSeq !== seq) {
            if (ok) release(net);
            Q.busy = '';
            Q.phase = '';
            if (searching(game)) say(t('MATCH STARTING · NO TIME FOR AN AD'));
            return;
        }

        const opts = {
            at: 'queue',
            origin: spot
        };
        Q.phase = 'video';
        Q.count += 1;



        try {
            net.onQadDrop = (why) => {
                try {
                    track('qad_drop', {
                        b: id,
                        why: String(why || '').slice(0, 12)
                    });
                } catch (e) {}
            };
        } catch (e) {}
        const finish = (paid) => {
            release(net);
            try {
                if (net.onQadDrop) net.onQadDrop = null;
            } catch (e) {}
            Q.busy = '';
            Q.phase = '';
            Q.idle = 0;
            if (paid) {
                Q.flash = id;
                Q.flashUntil = nowMs() + 1600;
            }
        };
        if (id === 'pack') {
            opts.done = (tier) => {
                finish(!!tier);
                if (tier) {
                    const name = t(packById(tier).name);

                    pushToast({
                        text: name,
                        sub: t('AD REWARD'),
                        t: 0,
                        pack: tier,
                        got: t('+1 {pack}', {
                            pack: name
                        })
                    });
                }
            };
            adPackWatch(game, say, opts);
        } else if (id === 'souls') {
            opts.done = (paid) => {
                finish(paid);
                if (paid) pushToast({
                    text: t('+{n} SOULS', {
                        n: adSoulsAmount()
                    }),
                    sub: t('AD REWARD'),
                    t: 0,
                    pack: ''
                });
            };
            adSoulsWatch(game, say, opts);
        } else {
            opts.done = (paid) => {
                finish(paid);
                if (paid) pushToast({
                    text: t('+{n} COINS', {
                        n: adCoinsAmount()
                    }),
                    sub: t('AD REWARD'),
                    t: 0,
                    pack: ''
                });
            };
            adCoinsWatch(game, say, opts);
        }
    });
}


function calm() {
    return sinceVideo('interstitial') < CALM_MS;
}



const COIN = '#f2c443';
const GREEN = '98,216,132';











export function drawQueueAds(ctx, game, W, H, y) {
    if (!queueAdsShown(game)) return;
    const list = rows();
    const sf = (game && game.safe) || {
        right: 0
    };
    const px = W / 2 + 530;
    const pwOut = Math.min(PANEL_W, W - (sf.right || 0) - 18 - px);
    if (pwOut < 300) return;
    const pad = 18;
    const x0 = px + pad,
        pw = pwOut - 2 * pad;
    const now = nowMs();
    const tm = now / 1000;
    const quiet = calm();
    const blocked = adBlocked();
    const cx = x0 + pw / 2;


    const head = wrap(ctx, t('WATCH AN AD FOR A REWARD'), pw, 600, 30);
    const sub = wrap(ctx, t('WHILE YOU WAIT'), pw, 400, 26);
    const note = blocked ? adBlockText() : (now < Q.noteUntil ? Q.note : '');
    const noteL = note ? wrap(ctx, note, pw, 400, 26) : null;
    const top = y - 60;
    let hh = pad + head.lines.length * 36 + sub.lines.length * 32 + 12;
    const rowsH = list.length * (ROW_H + ROW_GAP) - ROW_GAP;
    const ph = hh + rowsH + (noteL ? 14 + noteL.lines.length * 32 : 0) + pad;

    ctx.save();
    ctx.fillStyle = 'rgba(11,13,18,0.94)';
    ctx.fillRect(px, top, pwOut, ph);
    ctx.strokeStyle = 'rgba(200,200,210,0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, top + 0.5, pwOut - 1, ph - 1);

    let ly = top + pad + 28;
    ctx.fillStyle = '#ece8f4';
    for (const l of head.lines) {
        ctx.font = font(600, head.size);
        tracked(ctx, l, cx, ly, 1);
        ly += 36;
    }
    ctx.fillStyle = 'rgba(225,225,235,0.88)';
    ly -= 4;
    for (const l of sub.lines) {
        ctx.font = font(400, sub.size);
        tracked(ctx, l, cx, ly, 1);
        ly += 32;
    }

    let ry = top + hh;
    for (let i = 0; i < list.length; i++, ry += ROW_H + ROW_GAP) {
        const id = list[i];
        const v = rowView(id);
        const live = v.ready && !Q.busy;
        const on = live && (Q.sel === i || hoverIdx(game, 'qad') === i);
        const breathe = live && !quiet ? 0.5 + 0.5 * Math.sin(tm * 3 + i * 0.9) : 0;
        const flash = Q.flash === id && now < Q.flashUntil ? 1 - (Q.flashUntil - now) / 1600 : -1;
        const rgb = id === 'coins' ? '242,196,67' : id === 'souls' ? '178,140,255' : GREEN;
        ctx.fillStyle = flash >= 0 ? `rgba(${GREEN},${0.35 * (1 - flash) + 0.12})` :
            on ? `rgba(${rgb},0.28)` : live ? `rgba(${rgb},${0.14 + 0.06 * breathe})` : 'rgba(255,255,255,0.05)';
        ctx.fillRect(x0, ry, pw, ROW_H);
        ctx.strokeStyle = on ? `rgba(${rgb},1)` : live ? `rgba(${rgb},${0.55 + 0.25 * breathe})` :
            (Q.sel === i ? 'rgba(200,200,210,0.7)' : 'rgba(200,200,210,0.28)');
        ctx.lineWidth = on ? 2 : 1;
        ctx.strokeRect(x0 + 0.5, ry + 0.5, pw - 1, ROW_H - 1);
        ctx.fillStyle = live ? (id === 'coins' ? COIN : id === 'souls' ? '#ddd0ff' : '#c9f5d4') : 'rgba(215,215,225,0.72)';
        fitFont(ctx, v.label, pw - 24, 1, 600, 30, MIN_TEXT);
        tracked(ctx, v.label, cx, ry + (v.side ? 36 : ROW_H / 2 + 10), 1);
        if (v.side) {
            ctx.fillStyle = 'rgba(215,215,225,0.8)';
            fitFont(ctx, v.side, pw - 24, 1, 400, 26, MIN_TEXT - 4);
            tracked(ctx, v.side, cx, ry + 70, 1);
        }
        addHit('qad', i, x0, ry, pw, ROW_H);
    }

    if (noteL) {
        let ny = ry - ROW_GAP + 14 + 24;
        ctx.fillStyle = 'rgba(255,196,160,0.95)';
        for (const l of noteL.lines) {
            ctx.font = font(400, noteL.size);
            tracked(ctx, l, cx, ny, 1);
            ny += 32;
        }
    }
    ctx.restore();
}

const PANEL_W = 420;
const MIN_TEXT = 26;






function wrap(ctx, text, maxW, weight, size) {
    ctx.font = font(weight, size);
    if (lineW(ctx, text) <= maxW) return {
        lines: [text],
        size
    };
    const words = String(text).split(' ');
    if (words.length < 2) {
        let s = size;
        while (s > 12 && lineW(ctx, text) > maxW) ctx.font = font(weight, --s);
        return {
            lines: [text],
            size: s
        };
    }
    let best = 1,
        bestD = 1e9;
    const half = String(text).length / 2;
    for (let i = 1, at = 0; i < words.length; i++) {
        at += words[i - 1].length + 1;
        const d = Math.abs(at - half);
        if (d < bestD) {
            bestD = d;
            best = i;
        }
    }
    const lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
    let s = size;
    while (s > MIN_TEXT && Math.max(lineW(ctx, lines[0]), lineW(ctx, lines[1])) > maxW) ctx.font = font(weight, --s);
    return {
        lines,
        size: s
    };
}




function lineW(ctx, text) {
    let w = 0;
    for (const ch of glyphs(text)) w += charW(ctx, ch) + 1;
    return Math.max(0, w - 1);
}


export function _queueAdsState() {
    return Q;
}
export function _resetQueueAds() {
    Q.sel = -1;
    Q.selId = '';
    Q.count = 0;
    Q.busy = '';
    Q.phase = '';
    Q.idle = 0;
    Q.note = '';
    Q.seen = false;
    Q.tok = null;
    fakeHold = null;
}
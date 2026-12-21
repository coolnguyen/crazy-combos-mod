/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




































import {
    t,
    N_,
    upper
} from '../i18n.js';
import {
    track
} from '../analytics.js';
import {
    clamp
} from '../shared.js';
import {
    noteAfkKick,
    queueAfkNotice
} from './leaving.js';
import {
    glyphs
} from '../render/textw.js';

export const AFK_SHOW = 5;
export const AFK_LAST = 15;
export const AFK_KICK = 20;

const SEND_EVERY = 0.5;

const STALE_MS = 6000;
const STILL_SECS = 0.9;
const BACK_SECS = 1.6;
const WELCOME_SECS = 2.4;
const EVENT_SECS = 3.6;

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const font = (w, s) => `${w} ${s}px ${FONT}`;
const AMBER = '#ffb04a';
const RED = '#ff5a4e';


const PAGE = {
    listening: false,
    poked: false,
    titleTimer: 0,
    titleWas: ''
};

function freshState() {
    return {
        on: false,
        idle: 0,
        stage: 0,
        poked: false,
        sendT: 0,
        shown: false,
        lastSec: -1,
        kicking: false,
        hiddenAt: 0,
        hiddenKey: '',
        still: 0,
        welcome: null,
        events: [],
    };
}

function st(game) {
    return game._afk || (game._afk = freshState());
}

const now = () => Date.now();

let urlMode = null;

function urlOff() {
    if (urlMode !== null) return urlMode === 'off';
    urlMode = '';

    if (typeof process !== 'undefined' && process.env && process.env.BLOB_AFK === 'off') return (urlMode = 'off') === 'off';
    try {
        if (typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
            urlMode = new URLSearchParams(location.search).get('afk') || '';
        }
    } catch (e) {}
    return urlMode === 'off';
}






export function afkScope(game) {
    const net = game && game.net;
    const m = game && game.match;
    if (!game || !game.online || !net || !net.playing) return 'offline';
    if (net.pocket) return 'pocket';
    if (game.tutorial) return 'tutorial';
    if (!m) return 'nomatch';
    if (m.sandbox || (m.meta && m.meta.sandbox)) return 'sandbox';
    if (m.intro > 0 || m.first) return 'intro';
    if (m.state === 'menu' || m.state === 'matchEnd' || m.winner >= 0) return 'over';
    if (m.rageQuit || net.peerGone || net.forfeitPending || net.abortPending) return 'over';
    if (urlOff()) return 'off';
    return '';
}







export function afkCustomRoom(game) {
    const net = game && game.net;
    if (!net || net.vsBot || net.pocket) return false;
    const rs = net.roomState;
    const m = game.match;
    const meta = (rs && rs.meta) || (m && m.meta);
    return !!meta && meta.maxPlayers > 0 && !meta.ltm && !meta.pq && !meta.sandbox;
}

function matchKey(game) {
    const net = game && game.net;
    return net ? `${net.code || ''}:${net.seed >>> 0}` : '';
}



function listen() {
    if (PAGE.listening) return;
    PAGE.listening = true;
    try {
        if (typeof addEventListener !== 'function') return;
        const poke = () => {
            PAGE.poked = true;
        };
        for (const ev of ['keydown', 'pointerdown', 'pointermove', 'wheel', 'touchstart']) {
            addEventListener(ev, poke, {
                capture: true,
                passive: true
            });
        }
    } catch (e) {}
}


function busy(game) {
    const net = game.net;
    const P = game.input && game.input.players;
    const s = P ? P[net && net.slot >= 0 ? net.slot : 0] : null;
    if (s && (s.moveX || s.moveY || s.jumpHeld || s.shootHeld || s.blockPressed)) return true;
    if (s && Math.hypot(s.stickX || 0, s.stickY || 0) > 0.25) return true;
    const ptr = game.input && game.input.pointer;
    return !!(ptr && ptr.moved);
}


export function afkPoke(game) {
    if (game) st(game).poked = true;
    else PAGE.poked = true;
}




export function tickAfk(game, rdt) {
    listen();
    if (!game) return;
    const S = st(game);
    const net = game && game.net;
    const why = afkScope(game);
    const dt = Math.max(0, Number(rdt) || 0);
    ageFlashes(S, dt);
    if (net) expireRemotes(net);
    if (why) {
        if (S.on) resetSelf(game, false);
        S.on = false;
        return;
    }
    if (!S.on) {
        S.on = true;
        S.idle = 0;
        S.stage = 0;
        S.kicking = false;
    }
    if (S.kicking) return;




    if (game.tabHidden) {
        if (!S.hiddenAt || S.hiddenKey !== matchKey(game)) goneAway(game);
        return;
    }

    if (afkCustomRoom(game)) {
        if (S.stage > 0) {
            resetSelf(game, true);
            setStage(game, 0);
        }
        return;
    }

    if (S.poked || PAGE.poked || busy(game)) {
        S.poked = false;
        PAGE.poked = false;
        if (S.stage > 0) {
            S.still = STILL_SECS;
            track('afk_back', {
                kind: 'idle',
                left: Math.round(AFK_KICK - S.idle)
            });
        }
        S.idle = 0;
        setStage(game, 0);
        return;
    }
    const m = game.match;
    const me = (game.players || [])[net.slot];
    const fighting = m.state === 'fighting' && !m.isTransitioning && me && !me.dead && !me.hidden;
    if (fighting) S.idle += dt;

    const stage = S.idle >= AFK_LAST ? 2 : S.idle >= AFK_SHOW ? 1 : 0;
    setStage(game, stage);

    if (stage > 0) {
        S.sendT -= dt;
        if (S.sendT <= 0) {
            S.sendT = SEND_EVERY;
            net.send({
                k: 'afk',
                kind: 'idle',
                left: Math.max(0, Math.round((AFK_KICK - S.idle) * 10) / 10)
            });
            S.shown = true;
        }
    }
    if (stage === 2 && fighting) {
        const sec = Math.ceil(AFK_KICK - S.idle);
        if (sec !== S.lastSec) {
            S.lastSec = sec;
            warnTick(game, sec);
        }
    }
    if (S.idle >= AFK_KICK) kickSelf(game, 'idle');
}

function setStage(game, stage) {
    const S = st(game);
    if (stage === S.stage) return;
    const was = S.stage;
    S.stage = stage;
    if (stage > was) {
        try {
            track('afk_warn', {
                kind: 'idle',
                stage: stage === 2 ? 'last' : 'afk'
            });
        } catch (e) {}
        if (stage === 1) S.sendT = 0;
    }
    if (stage === 0) {
        S.lastSec = -1;
        if (S.shown) {
            S.shown = false;
            try {
                game.net.send({
                    k: 'afk',
                    kind: 'idle',
                    left: -1
                });
            } catch (e) {}
        }
    }
}

function resetSelf(game, clear) {
    const S = st(game);
    if (clear && S.shown && game && game.net) {
        try {
            game.net.send({
                k: 'afk',
                kind: 'idle',
                left: -1
            });
        } catch (e) {}
    }
    S.idle = 0;
    S.stage = 0;
    S.shown = false;
    S.lastSec = -1;
    S.sendT = 0;
    S.kicking = false;
    S.poked = false;
}

function warnTick(game, sec) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx('stimTick', {
            gain: 0.9,
            rate: sec <= 2 ? 1.25 : 1
        });
    } catch (e) {}
    try {
        const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
        for (const p of pads || []) {
            const v = p && p.vibrationActuator;
            if (v && v.playEffect) v.playEffect('dual-rumble', {
                duration: 140,
                strongMagnitude: 0.5,
                weakMagnitude: 0.4
            }).catch(() => {});
        }
    } catch (e) {}
}


function kickSelf(game, kind) {
    const S = st(game);
    if (S.kicking) return;
    S.kicking = true;
    const net = game.net;
    let r = null;
    try {
        r = noteAfkKick(game, kind);
    } catch (e) {
        r = null;
    }
    try {
        track('afk_kick', {
            kind,
            coins: r ? r.coins | 0 : 0,
            n: r ? r.n | 0 : 0,
            by: 'self'
        });
    } catch (e) {}
    S.shown = false;
    if (net && typeof net.afkOut === 'function') net.afkOut(kind);
}


export function afkKicked(game, kind = 'away') {
    if (!game || !game.net || !game.net.playing || st(game).kicking) return false;
    const S = st(game);
    S.kicking = true;

    const over = afkScope(game) === 'over';
    let r = null;
    if (!over) {
        try {
            r = noteAfkKick(game, kind);
        } catch (e) {
            r = null;
        }
    }
    try {
        track('afk_kick', {
            kind,
            coins: r ? r.coins | 0 : 0,
            n: r ? r.n | 0 : 0,
            by: 'relay'
        });
    } catch (e) {}
    return true;
}









function relayKicks(game) {
    const net = game.net;
    if (!net.afkCap || afkCustomRoom(game)) return false;
    return !(net.slot === 0 && (net.members || []).length > 2);
}


function goneAway(game) {
    const net = game.net;
    const S = st(game);
    S.hiddenAt = now();
    S.hiddenKey = matchKey(game);
    const local = !!(net.localBot && net.localBot.active);
    const kicks = relayKicks(game);


    if (net.afkCap) {
        try {
            net.sendAway(true);
        } catch (e) {}
    }
    if (kicks) {
        try {
            net.send({
                k: 'afk',
                kind: 'away',
                left: AFK_KICK
            });
        } catch (e) {}
    } else if (!local) {
        try {
            net.send({
                k: 'afk',
                kind: 'away',
                nc: 1
            });
        } catch (e) {}
    }

    stopTitle();
    if (kicks || local) startTitle(S.hiddenAt);
}


export function afkVisibility(game, hidden) {
    const net = game && game.net;
    if (!net) return;
    const S = st(game);
    if (hidden) {
        if (afkScope(game) || S.hiddenAt) return;
        goneAway(game);
        return;
    }

    stopTitle();
    if (!S.hiddenAt) return;
    const gone = (now() - S.hiddenAt) / 1000;
    const sameMatch = S.hiddenKey === matchKey(game);
    S.hiddenAt = 0;
    S.poked = true;
    if (!sameMatch || afkScope(game)) return;
    if (net.afkCap) {
        try {
            net.sendAway(false);
        } catch (e) {}
    }
    try {
        net.send({
            k: 'afk',
            kind: 'away',
            left: -1
        });
    } catch (e) {}
    const local = !!(net.localBot && net.localBot.active);
    if (gone >= AFK_KICK) {


        if (local) kickSelf(game, 'away');
        return;
    }


    if (gone >= AFK_SHOW && (relayKicks(game) || local)) {
        S.welcome = {
            left: Math.max(1, Math.ceil(AFK_KICK - gone)),
            t: 0
        };
        try {
            track('afk_back', {
                kind: 'away',
                left: Math.round(AFK_KICK - gone)
            });
        } catch (e) {}
        try {
            queueAfkNotice();
        } catch (e) {}
    }
}



function startTitle(hiddenAt) {
    try {
        if (typeof document === 'undefined' || typeof window === 'undefined' || window.top !== window) return;
        if (PAGE.titleTimer) return;
        PAGE.titleWas = document.title;
        const tick = () => {
            const left = Math.ceil(AFK_KICK - (now() - hiddenAt) / 1000);
            if (left <= 0) {
                document.title = PAGE.titleWas;
                return;
            }
            document.title = t('⚠ AFK: COME BACK IN {n}S', {
                n: left
            });
        };
        tick();
        PAGE.titleTimer = setInterval(tick, 1000);
    } catch (e) {}
}

function stopTitle() {
    try {
        if (PAGE.titleTimer) {
            clearInterval(PAGE.titleTimer);
            PAGE.titleTimer = 0;
            document.title = PAGE.titleWas;
        }
    } catch (e) {}
}



function table(net) {
    return net.afk || (net.afk = {});
}





export function afkRemote(game, slot, d) {
    const net = game && game.net;
    if (!net || !d || slot === net.slot || slot < 0) return;
    const T = table(net);
    const kind = d.kind === 'away' ? 'away' : 'idle';
    if (d.out) {
        (net.afkGone || (net.afkGone = {}))[slot] = kind;
        delete T[slot];
        return;
    }
    const left = Number(d.left);

    if (d.nc || (kind === 'away' && left >= 0 && afkCustomRoom(game))) {
        if (!T[slot] || T[slot].kind !== 'away') T[slot] = {
            kind: 'away',
            since: now(),
            until: 0
        };
        return;
    }
    if (!(left >= 0)) {
        const e = T[slot];
        if (e && now() - e.since >= AFK_SHOW * 1000)(net.afkBack || (net.afkBack = {}))[slot] = BACK_SECS;
        delete T[slot];
        return;
    }
    const until = now() + Math.min(AFK_KICK, left) * 1000;
    const since = until - AFK_KICK * 1000;
    const e = T[slot];



    if (kind === 'away' && e && e.kind === 'away' && e.until && e.since <= since) return;
    T[slot] = {
        kind,
        since,
        until
    };
}

function expireRemotes(net) {
    const T = net.afk;
    if (!T) return;
    const n = now();
    for (const k in T)
        if (T[k].until && n > T[k].until + STALE_MS) delete T[k];
}






export function awaySecs(game, slot) {
    const net = game && game.net;
    const e = net && net.afk && net.afk[slot];
    if (!e || e.kind !== 'away') return -1;
    return Math.max(0, (now() - e.since) / 1000);
}


export function afkOf(game, slot) {
    const net = game && game.net;
    const e = net && net.afk && net.afk[slot];
    if (!e || now() - e.since < AFK_SHOW * 1000) return null;
    return e;
}


export function afkReason(game, slot) {
    const net = game && game.net;
    if (net && net.afkGone && net.afkGone[slot]) return 'afk';
    const e = net && net.afk && net.afk[slot];
    if (e && e.until && now() >= e.until - 1500) return 'afk';
    return 'left';
}


export function afkSeatLeft(game, slot, name) {
    const net = game && game.net;
    if (net && net.afk) delete net.afk[slot];
    st(game).events.push({
        text: t('{name} WAS REMOVED (AFK)', {
            name: upper(name || t('PLAYER'))
        }),
        sub: '',
        colour: RED,
        t: 0
    });
}


export function afkTakeover(game, slot, name) {
    const net = game && game.net;
    if (net && net.afk) delete net.afk[slot];
    st(game).events.push({
        text: t('{name} WAS AFK', {
            name: upper(name || t('PLAYER'))
        }),
        sub: t('A BOT TOOK THEIR SEAT'),
        colour: AMBER,
        t: 0
    });
    try {
        track('afk_opp_kick', {
            kind: 'takeover'
        });
    } catch (e) {}
}


export function afkResetMatch(net, game) {
    if (net) {
        net.afk = {};
        net.afkGone = {};
        net.afkBack = {};
    }
    if (!game) return;
    const S = st(game);
    S.events.length = 0;
    S.welcome = null;
    S.still = 0;
    S.idle = 0;
    S.stage = 0;
    S.shown = false;
    S.lastSec = -1;
    S.kicking = false;
}

function ageFlashes(S, dt) {
    if (S.still > 0) S.still = Math.max(0, S.still - dt);
    if (S.welcome) {
        S.welcome.t += dt;
        if (S.welcome.t > WELCOME_SECS) S.welcome = null;
    }
    for (let i = S.events.length - 1; i >= 0; i--) {
        S.events[i].t += dt;
        if (S.events[i].t > EVENT_SECS) S.events.splice(i, 1);
    }
}



const LIVE = {
    fighting: 1,
    spawning: 1,
    roundEnd: 1,
    cardPick: 1,
    paused: 1
};

function spaced(ctx, text, x, y, sp) {

    let w = 0;
    for (const ch of glyphs(text)) w += ctx.measureText(ch).width + sp;
    w -= sp;
    let cx = x - w / 2;
    ctx.textAlign = 'left';
    for (const ch of glyphs(text)) {
        ctx.fillText(ch, cx, y);
        cx += ctx.measureText(ch).width + sp;
    }
    return w;
}

function fit(ctx, text, maxW, weight, size, sp) {
    let s = size;
    for (;;) {
        ctx.font = font(weight, s);
        let w = 0;
        for (const ch of glyphs(text)) w += ctx.measureText(ch).width + sp;
        if (w <= maxW || s <= 12) return s;
        s -= 2;
    }
}

function nameOf(game, slot) {
    const net = game.net;
    const mem = net && net.members ? net.members.find((x) => (x.slot | 0) === slot) : null;
    const v = game.versus && game.versus.profiles && game.versus.profiles[slot];
    const p = (game.players || [])[slot];
    return upper((mem && mem.name) || (v && v.n) || (p && p.name) || t('OPPONENT'));
}


export function renderAfk(game, ctx, W, H, tm) {
    const S = st(game);
    const state = game.state;
    const live = !!LIVE[state];
    const top = (game.safe && game.safe.top) || 0;

    if ((state === 'fighting' || state === 'paused') && S.stage > 0 && !S.kicking) drawSelf(S, ctx, W, H, tm);
    else if (live && S.still > 0) drawStill(S, ctx, W, H);
    if (live && S.welcome) drawWelcome(S, ctx, W, H);
    if (!live) return;
    const net = game.net;
    let y = top + 150;
    if (net && net.afk) {
        for (const k in net.afk) {
            const slot = k | 0;
            const e = afkOf(game, slot);
            if (!e) continue;
            drawOpp(ctx, W, y, game, slot, e, tm);
            drawTag(ctx, W, H, game, slot, e, tm);
            y += 96;
        }
    }
    if (net && net.afkBack) {
        for (const k in net.afkBack) {
            const left = net.afkBack[k] -= (game.time && game.time.realDt) || 0.016;
            if (left <= 0) {
                delete net.afkBack[k];
                continue;
            }
            drawPlain(ctx, W, y, t('{name} IS BACK', {
                name: nameOf(game, k | 0)
            }), '#8ef0a8', clamp(left / 0.4, 0, 1));
            y += 60;
        }
    }
    for (const ev of S.events) {
        const a = clamp(Math.min(ev.t / 0.25, (EVENT_SECS - ev.t) / 0.4), 0, 1);
        drawPlain(ctx, W, y, ev.text, ev.colour, a, ev.sub);
        y += ev.sub ? 92 : 60;
    }
}

function drawSelf(S, ctx, W, H, tm) {
    const last = S.stage === 2;
    const left = Math.max(0, Math.ceil(AFK_KICK - S.idle));
    const pulse = 0.5 + 0.5 * Math.cos((AFK_KICK - S.idle) * Math.PI * 2);
    ctx.save();
    if (last) {

        const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72);
        g.addColorStop(0, 'rgba(255,40,30,0)');
        g.addColorStop(1, `rgba(255,40,30,${0.22 + 0.25 * pulse})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    }
    const h = 176,
        y = Math.round(H * 0.36 - h / 2);
    ctx.fillStyle = last ? 'rgba(40,6,8,0.82)' : 'rgba(14,12,8,0.78)';
    ctx.fillRect(0, y, W, h);
    ctx.fillStyle = last ? RED : AMBER;
    ctx.fillRect(0, y, W, 3);
    ctx.fillRect(0, y + h - 3, W, 3);
    const head = last ? t('LAST WARNING') : t('ARE YOU STILL THERE?');
    ctx.font = font(500, fit(ctx, head, W - 120, 500, 52, 12));
    ctx.globalAlpha = last ? 0.75 + 0.25 * pulse : 1;
    spaced(ctx, head, W / 2, y + 74, 12);
    ctx.globalAlpha = 1;
    const sub = t('MOVE TO STAY IN THE MATCH  ·  REMOVED IN {n}', {
        n: left
    });
    ctx.fillStyle = 'rgba(240,238,232,0.92)';
    ctx.font = font(400, fit(ctx, sub, W - 120, 400, 24, 7));
    spaced(ctx, sub, W / 2, y + 128, 7);
    ctx.restore();
}

function drawStill(S, ctx, W, H) {
    ctx.save();
    ctx.globalAlpha = clamp(S.still / 0.4, 0, 1);
    ctx.fillStyle = '#8ef0a8';
    ctx.font = font(500, 40);
    spaced(ctx, t('STILL HERE'), W / 2, Math.round(H * 0.36), 12);
    ctx.restore();
}

function drawWelcome(S, ctx, W, H) {
    const w = S.welcome;
    ctx.save();
    ctx.globalAlpha = clamp(Math.min(w.t / 0.2, (WELCOME_SECS - w.t) / 0.4), 0, 1);
    const y = Math.round(H * 0.36);
    ctx.fillStyle = 'rgba(14,12,8,0.78)';
    ctx.fillRect(0, y - 70, W, 120);
    ctx.fillStyle = AMBER;
    const head = t('WELCOME BACK');
    ctx.font = font(500, fit(ctx, head, W - 120, 500, 44, 12));
    spaced(ctx, head, W / 2, y - 14, 12);
    ctx.fillStyle = 'rgba(240,238,232,0.92)';
    const sub = t('YOU HAD {n}S LEFT BEFORE YOU WERE REMOVED', {
        n: w.left
    });
    ctx.font = font(400, fit(ctx, sub, W - 120, 400, 22, 6));
    spaced(ctx, sub, W / 2, y + 28, 6);
    ctx.restore();
}

function drawOpp(ctx, W, y, game, slot, e, tm) {
    const left = e.until ? Math.max(0, Math.ceil((e.until - now()) / 1000)) : -1;
    const last = left >= 0 && left <= AFK_KICK - AFK_LAST;
    const colour = last ? RED : AMBER;
    const head = t('{name} IS AFK', {
        name: nameOf(game, slot)
    });
    const why = e.kind === 'away' ? t('TABBED OUT') : t('NOT MOVING');
    const sub = left >= 0 ? t('{why}  ·  REMOVED IN {n}', {
        why,
        n: left
    }) : why;
    ctx.save();
    ctx.font = font(400, 30);
    let tw = 0;
    for (const ch of head) tw += ctx.measureText(ch).width + 8;
    const w = Math.min(W - 40, Math.max(520, tw + 90)),
        h = 84;
    ctx.fillStyle = last ? 'rgba(255,60,50,0.18)' : 'rgba(255,176,74,0.14)';
    ctx.fillRect(W / 2 - w / 2, y, w, h);
    ctx.fillStyle = colour;
    ctx.fillRect(W / 2 - w / 2, y, w, 3);
    ctx.fillRect(W / 2 - w / 2, y + h - 3, w, 3);
    ctx.globalAlpha = last ? 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(tm * 9)) : 1;
    ctx.font = font(400, fit(ctx, head, w - 40, 400, 30, 8));
    spaced(ctx, head, W / 2, y + 40, 8);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(232,232,240,0.85)';
    ctx.font = font(400, fit(ctx, sub, w - 40, 400, 18, 6));
    spaced(ctx, sub, W / 2, y + 68, 6);
    ctx.restore();
}

function drawPlain(ctx, W, y, text, colour, alpha, sub) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const h = sub ? 84 : 50;
    ctx.font = font(400, 28);
    let tw = 0;
    for (const ch of glyphs(text)) tw += ctx.measureText(ch).width + 8;
    const w = Math.min(W - 40, Math.max(420, tw + 80));
    ctx.fillStyle = 'rgba(12,12,18,0.7)';
    ctx.fillRect(W / 2 - w / 2, y, w, h);
    ctx.fillStyle = colour;
    ctx.fillRect(W / 2 - w / 2, y, w, 3);
    ctx.font = font(400, fit(ctx, text, w - 40, 400, 28, 8));
    spaced(ctx, text, W / 2, y + 36, 8);
    if (sub) {
        ctx.fillStyle = 'rgba(232,232,240,0.85)';
        ctx.font = font(400, fit(ctx, sub, w - 40, 400, 18, 6));
        spaced(ctx, sub, W / 2, y + 68, 6);
    }
    ctx.restore();
}


function drawTag(ctx, W, H, game, slot, e, tm) {
    const p = (game.players || [])[slot];
    const cam = game.camera;
    if (!p || p.dead || p.hidden || !cam || game.state === 'cardPick') return;
    const z = cam.zoomEff || 1;
    const sx = (p.x - cam.x) * z + W / 2;
    const sy = (p.y - (p.radius || 54) - cam.y) * z + H / 2 - 44;
    if (sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) return;
    const left = e.until ? Math.max(0, (e.until - now()) / 1000) : -1;
    const last = left >= 0 && left <= AFK_KICK - AFK_LAST;
    const colour = last ? RED : AMBER;
    ctx.save();
    ctx.fillStyle = 'rgba(12,12,18,0.82)';
    ctx.beginPath();
    ctx.arc(sx, sy, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 4;
    ctx.stroke();
    if (left >= 0) {
        const k = clamp(left / (AFK_KICK - AFK_SHOW), 0, 1);
        ctx.strokeStyle = colour;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(sx, sy, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
        ctx.stroke();
    }
    ctx.fillStyle = colour;
    ctx.font = font(700, 17);
    ctx.textAlign = 'center';
    ctx.fillText(t('AFK'), sx, sy + 6);
    ctx.restore();
}


export function _afkState(game) {
    return st(game);
}
export function _afkReset(game) {
    stopTitle();
    PAGE.poked = false;
    if (game) game._afk = freshState();
    urlMode = null;
}
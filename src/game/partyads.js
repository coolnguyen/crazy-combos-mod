/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













































import {
    social,
    partyNow,
    partyAd,
    partyPlay
} from '../social.js';
import {
    onVideo,
    canVideo,
    showInterstitial,
    sinceVideo,
    adBusy,
    afterAd,
    swallowInput
} from '../ads/ads.js';
import {
    fitLine
} from './uitheme.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    tracked
} from './cardpick.js';
import {
    drawUserPic
} from '../render/userpic.js';
import {
    colourCss
} from './identity.js';
import {
    t,
    upper,
    N_
} from '../i18n.js';
import {
    track
} from '../analytics.js';

const HOLD_CAP_MS = 35_000;
const GRACE_MS = 3_000;
const REWARD_GAP_MS = 90_000;
const BREAK_GAP_MS = 90_000;
const STALE_MS = 200_000;
const NEXT_MS = 15_000;
const POP_TAIL_MS = 4_000;
const POP_CAP_MS = 70_000;
const POP_TEXT = {
    mm: N_('FINDING MATCH…'),
    start: N_('STARTING…')
};

const P = {
    wired: false,
    leadAt: 0,
    seenAt: 0,
    hold: null,
    next: null,
    pop: null,
};






export function partyAdFollower() {
    const p = partyNow();
    return !!p && p.lead !== social.pid && !!social.cap.pad;
}





export function partyAdAfter(fn) {
    if (typeof fn !== 'function') return fn;
    return () => {
        const p = partyNow();
        if (!p || p.lead !== social.pid) {
            fn();
            return;
        }
        const now = Date.now();
        const who = watcher(p, now);
        if (!who && !(P.leadAt && now - P.leadAt < GRACE_MS)) {
            fn();
            return;
        }
        P.hold = {
            who,
            at: now,
            why: 'mem',
            then: fn
        };
        track('party_ad', {
            k: 'wait'
        });
    };
}







export function partyAdNext(why) {
    P.next = why === 'mm' || why === 'start' ? {
        why,
        at: Date.now()
    } : null;
}


export function partyAdSearch(action) {
    return (action === 'pq' || action === 'duo') && partyPlay() === '2v2';
}






export function partyRoomOnly(net) {
    const p = partyNow();
    const rs = net && net.roomState;
    if (!p || !rs || !Array.isArray(rs.members) || !rs.members.length) return false;
    const mine = new Set(p.mem.map((m) => m && m.pid));
    return rs.members.every((m) => !!m && (!!m.added || (!!m.pid && mine.has(m.pid))));
}








export function partyRoomAhead(game, next) {
    const p = partyNow();
    if (!p || p.lead !== social.pid || !social.cap.pad) return false;
    if (next === 'create') return true;
    const net = game && game.net;
    return next === 'room' && !!net && net.slot === 0 && partyRoomOnly(net);
}













export function partyAdMoment(game, why, go) {
    const p = partyNow();
    if (!p || p.lead !== social.pid || !social.cap.pad || typeof go !== 'function' || P.hold) return false;
    if (inPlay(game) || adBusy()) return false;
    if (sinceVideo('rewarded') <= REWARD_GAP_MS || sinceVideo('interstitial') <= BREAK_GAP_MS) return false;
    const place = why === 'start' ? 'pstart' : 'pgo';
    if (!canVideo('interstitial', place)) return false;
    partyAdNext(why);
    track('party_ad', {
        k: 'go',
        why
    });
    const then = partyAdAfter(go);
    showInterstitial(place).then(() => afterAd(then), () => afterAd(then));
    return true;
}


export function partyAdHold() {
    return !!(P.hold || P.pop);
}


function watcher(p, now) {
    for (const m of p.mem) {
        if (!m || m.pid === social.pid) continue;
        const w = social.adw.get(m.pid);
        if (w && w.sync && w.at >= P.leadAt - 1000 && now - w.at < STALE_MS) return m.pid;
    }
    return '';
}


function watching(p, now) {
    const lw = social.adw.get(p.lead);
    if (p.lead !== social.pid && lw && now - lw.at < STALE_MS) return p.lead;
    for (const m of p.mem) {
        if (!m || m.pid === social.pid || m.pid === p.lead) continue;
        const w = social.adw.get(m.pid);
        if (w && now - w.at < STALE_MS) return m.pid;
    }
    return '';
}


function inPlay(game) {
    if (!game || game.tutorial) return true;
    if (game.versus && game.versus.active) return true;
    const s = game.state;
    return s === 'fighting' || s === 'spawning' || s === 'roundEnd' || s === 'ready' || s === 'cardPick' || s === 'paused';
}


function inLobby(game) {
    const net = game && game.net;
    return !!(net && net.code && !net.playing && game.state === 'menu' && net.menu && net.menu.screen === 'lobby');
}

function endHold(why) {
    const h = P.hold;
    P.hold = null;
    if (!h) return;
    track('party_ad', {
        k: 'held',
        why: why || '',
        s: Math.round((Date.now() - h.at) / 1000)
    });
    if (h.then) afterAd(h.then);
}

function endPop(why) {
    const pp = P.pop;
    P.pop = null;
    if (pp) track('party_ad', {
        k: 'pop',
        w: pp.why,
        why,
        s: Math.round((Date.now() - pp.at) / 1000)
    });
}








function tickPop(game, p, now) {
    const pp = P.pop;
    const net = game && game.net;
    const moved = pp.why === 'start' ?
        !inLobby(game) :
        !!(net && (net.playing || (net.menu && net.menu.screen === 'searching'))) || !!social.pendingGo;
    if (moved || inPlay(game)) {
        endPop('go');
        return;
    }
    if (P.hold || adBusy() || watching(p, now)) pp.calm = 0;
    else if (!pp.calm) pp.calm = now;
    if (pp.calm && now - pp.calm > POP_TAIL_MS) endPop('calm');
    else if (now - pp.at > POP_CAP_MS) endPop('cap');
}


function nextWhy() {
    const n = P.next;
    P.next = null;
    return n && Date.now() - n.at < NEXT_MS ? n.why : '';
}


function heard(ev) {
    if (!ev || ev.kind !== 'interstitial') return;
    const p = partyNow();
    if (!p) return;
    const lead = p.lead === social.pid;
    if (ev.placement === 'party') {

        try {
            partyAd(ev.phase, true);
        } catch (e) {}

        if (ev.phase === 'e' && !lead && social.adw.has(p.lead)) P.hold = {
            who: p.lead,
            at: Date.now(),
            why: 'lead',
            then: null
        };
        return;
    }
    if (!lead) return;
    if (ev.phase === 's') P.leadAt = Date.now();
    try {
        partyAd(ev.phase, false, ev.phase === 's' ? nextWhy() : '');
    } catch (e) {}
}






export function tickPartyAds(game) {
    if (!P.wired) {
        P.wired = true;
        onVideo(heard);
    }
    const now = Date.now();
    for (const [pid, w] of social.adw)
        if (now - w.at > STALE_MS) social.adw.delete(pid);
    const p = partyNow();
    if (!p) {
        if (P.hold) endHold('party');
        if (P.pop) endPop('party');
        return;
    }
    if (p.lead !== social.pid) {
        const w = social.adw.get(p.lead);
        if (w && w.at > P.seenAt) {

            P.seenAt = w.at;
            if (!inPlay(game)) {

                if (w.w === 'mm' || (w.w === 'start' && inLobby(game))) P.pop = {
                    why: w.w,
                    at: now,
                    calm: 0
                };
                if (!adBusy()) {
                    if (sinceVideo('rewarded') > REWARD_GAP_MS && canVideo('interstitial', 'party')) {
                        track('party_ad', {
                            k: 'sync'
                        });

                        showInterstitial('party').then(() => {
                            const q = partyNow();
                            if (!P.hold && q && q.lead !== social.pid && social.adw.has(q.lead)) P.hold = {
                                who: q.lead,
                                at: Date.now(),
                                why: 'lead',
                                then: null
                            };
                        });
                    } else {
                        track('party_ad', {
                            k: 'hold'
                        });
                        P.hold = {
                            who: p.lead,
                            at: now,
                            why: 'lead',
                            then: null
                        };
                    }
                }
            }
        }
        if (P.hold && P.hold.why === 'lead' && (!w || now - P.hold.at > HOLD_CAP_MS)) {
            endHold(w ? 'cap' : 'done');
            if (w && P.pop) endPop('cap');
        }
        if (P.pop) tickPop(game, p, now);
    } else {
        if (P.pop) endPop('lead');
        if (P.hold && P.hold.why === 'mem') {
            const who = watcher(p, now);
            if (who) P.hold.who = who;
            if (now - P.hold.at > HOLD_CAP_MS) endHold('cap');
            else if (!who && !(now - P.leadAt < GRACE_MS)) endHold('done');
        } else if (P.hold) endHold('lead');
    }
    if (!P.hold && !P.pop) return;
    if (inPlay(game)) {
        endHold('play');
        if (P.pop) endPop('play');
        return;
    }
    swallowInput(game);
}


function box(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}


function lineWidth(ctx, s, trk) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + trk * Math.max(0, g.length - 1);
}









export function renderPartyAdHold(ctx, game, W, H) {
    const h = P.hold,
        pp = P.pop;
    if (!h && !pp) return;
    const p = partyNow();
    const now = Date.now();
    const who = h ? h.who : p ? watching(p, now) : '';
    const m = p && who ? p.mem.find((x) => x && x.pid === who) : null;
    const k = Math.min(1, (now - Math.min(h ? h.at : now, pp ? pp.at : now)) / 250);
    const name = m && m.n ? String(m.n) : t('YOUR PARTY');
    const watch = upper(t('{name} IS WATCHING AN AD…', {
        name
    }));
    const cardMax = Math.min(W - 48, 900);
    const lines = [];
    const line = (text, px, trk, minCss, ink) => {
        const s = fitLine(ctx, game, text, cardMax - 64, trk, px, 400, minCss);
        lines.push({
            s,
            f: ctx.font,
            trk,
            ink,
            asc: Math.round(px * 0.78),
            w: lineWidth(ctx, s, trk)
        });
    };
    if (pp) {
        line(upper(t(POP_TEXT[pp.why] || POP_TEXT.mm)), 40, 8, 14, '#ffd166');
        if (h || m) line(watch, 22, 3, 10, 'rgba(232,232,240,0.86)');
    } else {
        line(watch, 30, 6, 12, '#e8e8f0');
    }

    const R = 28,
        PAD = 22;
    let y = PAD + (m ? R * 2 + 14 : 0);
    for (let i = 0; i < lines.length; i++) {
        y += (i ? 12 : 0) + lines[i].asc;
        lines[i].y = y;
    }
    const dotsY = y + 20;
    y = dotsY + 4;
    const barY = y + 14;
    if (h) y = barY + 3;
    y += PAD;
    let cw = 0;
    for (const l of lines) cw = Math.max(cw, l.w);
    cw = Math.max(360, Math.min(cardMax, cw + 64));
    const top = Math.round(H / 2 - y / 2),
        left = Math.round(W / 2 - cw / 2);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(6,6,10,0.72)';
    ctx.fillRect(0, 0, W, H);
    box(ctx, left, top, cw, y, 14);
    ctx.fillStyle = 'rgba(14,14,20,0.95)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = pp ? 'rgba(255,209,102,0.32)' : 'rgba(232,232,240,0.14)';
    ctx.stroke();
    if (m) drawUserPic(ctx, m.av || '', W / 2, top + PAD + R, R, colourCss(m.c | 0));
    for (const l of lines) {
        ctx.font = l.f;
        ctx.fillStyle = l.ink;
        tracked(ctx, l.s, W / 2, top + l.y, l.trk);
    }
    ctx.fillStyle = '#e8e8f0';
    const tm = (typeof performance !== 'undefined' ? performance.now() : now) / 1000;
    for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = k * (0.35 + 0.65 * Math.max(0, Math.sin(tm * 4 - i * 0.7)));
        ctx.beginPath();
        ctx.arc(W / 2 - 18 + i * 18, top + dotsY, 4, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = k;
    if (h) {
        const left2 = Math.max(0, 1 - (now - h.at) / HOLD_CAP_MS);
        const bw = Math.min(360, cw - 64);
        ctx.fillStyle = 'rgba(200,200,210,0.16)';
        ctx.fillRect(W / 2 - bw / 2, top + barY, bw, 3);
        ctx.fillStyle = 'rgba(255,209,102,0.85)';
        ctx.fillRect(W / 2 - bw / 2, top + barY, bw * left2, 3);
    }
    ctx.restore();
}


export function _partyAds() {
    return {
        hold: P.hold ? { ...P.hold,
            then: !!P.hold.then
        } : null,
        leadAt: P.leadAt,
        seenAt: P.seenAt,
        pop: P.pop ? P.pop.why : '',
        next: P.next ? P.next.why : '',
    };
}
export function _resetPartyAds() {
    P.leadAt = 0;
    P.seenAt = 0;
    P.hold = null;
    P.next = null;
    P.pop = null;
}
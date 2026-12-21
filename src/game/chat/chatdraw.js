/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























import {
    t
} from '../../i18n.js';
import {
    clamp
} from '../../shared.js';
import {
    getEmote
} from '../cosmetics.js';
import {
    isTouch
} from '../device.js';
import {
    floorPx,
    cssScale
} from '../uitheme.js';
import {
    addHit,
    blockedBy
} from '../pointer.js';
import {
    chatOf,
    chatLive,
    lobbyChat
} from './chat.js';
import {
    setChatButton,
    setChatBoxAt,
    chatBoxOpen
} from './chatbox.js';
import {
    pickClockRight
} from '../cardpick.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const FIGHT = {
    fighting: true,
    spawning: true,
    roundEnd: true
};

const BTN_X = 88;
const BTN_Y = 26;
const BTN_S = 48;
const BUBBLE_MAX_W = 380;
const BUBBLE_FS = 22;
const FEED_W = 460;
const FEED_FS = 19;
const FEED_LINES = 5;
const FEED_OPEN_LINES = 6;
const FEED_LIFE = 12;
const CHAT_CSS = 11;

const DOCK_PAD = 24;
const DOCK_BTN = 56;
const DOCK_BTN_CSS = 40;
const DOCK_BOX_CSS = 380;
const DOCK_BOX_W = 620;
const DOCK_TOP = 0.4;
const DOCK_MIN_W = 250;


const bubbleLife = (x) => 4 + Math.min(4, x.length * 0.06);

function nameOf(game, s) {
    const net = game.net;
    const m = net && Array.isArray(net.members) ? net.members.find((x) => x.slot === s) : null;
    if (m && m.name) return m.name;

    const rs = net && net.roomState;
    const r = rs && Array.isArray(rs.members) ? rs.members.find((x) => x && x.slot === s) : null;
    if (r && r.name) return r.name;
    const p = (game.players || [])[s];
    return (p && p.name) || t('PLAYER {n}', {
        n: s + 1
    });
}

function colourOf(game, s) {
    const p = (game.players || [])[s];
    return (p && typeof p.colour === 'string' && p.colour) || '#e8e8f0';
}


function wrap(ctx, line, font, maxW, maxLines) {
    const key = font + '|' + maxW + '|' + line.x;
    if (line._wk === key) return line._wrap;
    ctx.font = font;
    const words = line.x.split(' ');
    const out = [];
    let cur = '';
    for (let w of words) {

        while (ctx.measureText(w).width > maxW && w.length > 1) {
            let n = w.length - 1;
            while (n > 1 && ctx.measureText(w.slice(0, n)).width > maxW) n--;
            if (cur) {
                out.push(cur);
                cur = '';
            }
            out.push(w.slice(0, n));
            w = w.slice(n);
        }
        const next = cur ? cur + ' ' + w : w;
        if (ctx.measureText(next).width <= maxW) cur = next;
        else {
            if (cur) out.push(cur);
            cur = w;
        }
    }
    if (cur) out.push(cur);
    if (out.length > maxLines) {
        out.length = maxLines;
        let last = out[maxLines - 1];
        while (last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
        out[maxLines - 1] = last + '…';
    }
    let w = 0;
    for (const l of out) w = Math.max(w, ctx.measureText(l).width);
    line._wk = key;
    line._wrap = {
        rows: out,
        w
    };
    return line._wrap;
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}



const DOCK = {
    on: false,
    x: 0,
    y: 0,
    s: 0
};


export function chatDock(game) {
    DOCK.on = !isTouch();
    if (!DOCK.on) return DOCK;
    const H = (game.view && game.view.h) || 1080;
    const sf = game.safe || {};
    const b = game.adBand;
    const s = Math.ceil(Math.max(DOCK_BTN, DOCK_BTN_CSS / cssScale(game)));

    const foot = H - Math.max(b && b.bottom > 0 ? b.bottom : 0, sf.bottom || 0);
    DOCK.x = DOCK_PAD + (sf.left || 0);
    DOCK.y = Math.round(foot - DOCK_PAD - s);
    DOCK.s = s;
    return DOCK;
}


function dockBox(game, W, d) {
    const x = d.x + d.s + 12;
    const w = Math.min(Math.max(DOCK_BOX_W, DOCK_BOX_CSS / cssScale(game)), W - x - DOCK_PAD);
    return {
        x,
        y: d.y,
        w,
        h: d.s
    };
}



function drawButton(ctx, game, c, tm, d) {
    let x, y, s;
    if (d.on) {
        x = d.x;
        y = d.y;
        s = d.s;
    } else {
        const sf = game.safe || {
            top: 0,
            left: 0
        };


        const clockR = game.state === 'cardPick' ? pickClockRight(game) : 0;
        x = Math.max(BTN_X + (sf.left || 0), clockR ? clockR + 12 : 0);
        y = BTN_Y + (sf.top || 0);
        s = BTN_S;
    }
    const on = chatBoxOpen();

    const q = s / BTN_S;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(q, q);
    if (d.on) {

        ctx.fillStyle = 'rgba(7,7,11,0.62)';
        ctx.fillRect(0, 0, BTN_S, BTN_S);
    }
    ctx.strokeStyle = on ? 'rgba(77,227,220,0.75)' : d.on ? 'rgba(232,232,240,0.42)' : 'rgba(232,232,240,0.30)';
    ctx.lineWidth = 1 / q;
    ctx.strokeRect(0.5 / q, 0.5 / q, BTN_S, BTN_S);
    if (on) {
        ctx.fillStyle = 'rgba(77,227,220,0.12)';
        ctx.fillRect(1, 1, BTN_S - 1, BTN_S - 1);
    }

    ctx.fillStyle = on ? '#4de3dc' : d.on ? 'rgba(232,232,240,0.86)' : 'rgba(232,232,240,0.72)';
    roundRect(ctx, 11, 13, 26, 17, 5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, 29);
    ctx.lineTo(15, 36);
    ctx.lineTo(23, 29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(7,7,11,0.9)';
    for (let i = 0; i < 3; i++) ctx.fillRect(17 + i * 6, 20, 3, 3);

    const newest = c.lines.length ? c.lines[c.lines.length - 1] : null;
    if (!on && c.unread > 0 && newest && newest.age < 8) {
        ctx.fillStyle = '#4de3dc';
        ctx.globalAlpha = 0.7 + 0.3 * Math.sin(tm * 6);
        ctx.beginPath();
        ctx.arc(BTN_S - 7, 7, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }


    if (!isTouch() && !on) {
        ctx.fillStyle = 'rgba(232,232,240,0.45)';
        ctx.font = `400 ${d.on ? 12 : floorPx(game, 12, 8.5)}px ${FONT}`;
        ctx.textAlign = 'right';
        ctx.fillText('↵', BTN_S - 4, BTN_S - 5);
        ctx.textAlign = 'left';
    }
    ctx.restore();
    addHit('chatbtn', 0, x, y, s, s);
    setChatButton({
        x,
        y,
        w: s,
        h: s
    });
}




function headOf(game, s, W, H) {
    const p = (game.players || [])[s];
    if (!p || p.dead || p.hidden) return null;
    const cam = game.camera;
    if (!cam) return null;
    const z = cam.zoomEff || 1;
    const sx = (p.x - cam.x) * z + W / 2 + (cam.shakeX || 0);
    const sy = (p.y - (p.radius || 54) - cam.y) * z + H / 2 + (cam.shakeY || 0);
    if (sx < -20 || sx > W + 20 || sy < 40 || sy > H + 20) return null;
    return {
        x: sx,
        y: sy
    };
}


function emoteUp(game, s) {
    const e = game.emotes && game.emotes[s];
    if (!e) return false;
    const em = getEmote(e.id);
    return !!(em && e.t <= em.dur + 0.25);
}

function drawBubble(ctx, game, line, head, W, H, ink) {
    const life = bubbleLife(line.x);
    const inK = clamp(line.age / 0.14, 0, 1);
    const outK = clamp((life - line.age) / 0.4, 0, 1);
    const a = Math.min(inK, outK) * (line.pending ? 0.6 : 1);
    if (a <= 0.02) return;

    const fs = floorPx(game, BUBBLE_FS, CHAT_CSS),
        g = fs / BUBBLE_FS;
    const font = `500 ${fs}px ${FONT}`;
    const wr = wrap(ctx, line, font, BUBBLE_MAX_W * g, 3);
    const padX = 14 * g,
        padY = 10 * g,
        lh = fs + 6 * g;
    const bw = Math.ceil(wr.w) + padX * 2;
    const bh = wr.rows.length * lh + padY * 2 - 6 * g;
    const lift = emoteUp(game, line.s) ? 214 : 0;
    const bx = clamp(head.x - bw / 2, 12, W - bw - 12);
    const by = clamp(head.y - 26 - bh - lift, 12, H - bh - 30);
    const colour = ink || colourOf(game, line.s);
    ctx.save();
    ctx.globalAlpha = a;
    const pop = 0.85 + 0.15 * inK;
    ctx.translate(head.x, by + bh);
    ctx.scale(pop, pop);
    ctx.translate(-head.x, -(by + bh));
    ctx.fillStyle = 'rgba(13,13,19,0.9)';
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.fill();
    if (!lift) {

        const tx = clamp(head.x, bx + 18, bx + bw - 18);
        ctx.beginPath();
        ctx.moveTo(tx - 9, by + bh - 1);
        ctx.lineTo(tx, by + bh + 12);
        ctx.lineTo(tx + 9, by + bh - 1);
        ctx.closePath();
        ctx.fill();
    }
    ctx.strokeStyle = colour;
    ctx.globalAlpha = a * 0.75;
    ctx.lineWidth = 2;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.stroke();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#f2f2f5';
    ctx.font = font;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    for (let i = 0; i < wr.rows.length; i++) ctx.fillText(wr.rows[i], bx + padX, by + padY + i * lh);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
}




function feedAlpha(line, open) {
    const life = open ? Infinity : FEED_LIFE;
    const outK = open ? 1 : clamp((life - line.age) / 0.6, 0, 1);
    const inK = clamp(line.age / 0.18, 0, 1);
    return (open ? Math.max(0.55, inK) : Math.min(inK, outK)) * (line.pending ? 0.6 : 1);
}


function feedType(game) {
    const fs = floorPx(game, FEED_FS, CHAT_CSS),
        g = fs / FEED_FS;
    return {
        fs,
        g,
        lh: fs + 6 * g,
        pad: 12 * g,
        top: 7 * g,
        nameMax: 180 * g,
        nw: 0,
        nameFont: `700 ${fs}px ${FONT}`,
        textFont: `400 ${fs}px ${FONT}`,
    };
}


function feedFit(ctx, game, line, FW, F) {
    ctx.font = F.nameFont;
    F.nw = Math.min(ctx.measureText(nameOf(game, line.s) + ': ').width, F.nameMax);

    const wr = wrap(ctx, line, F.textFont, FW - 2 * F.pad - F.nw, 3);
    return {
        wr,
        h: wr.rows.length * F.lh + 12 * F.g
    };
}


function feedLine(ctx, game, line, x, y, FW, F, wr, h, a, inkOf) {
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(7,7,11,0.72)';
    roundRect(ctx, x, y, FW, h, 8 * F.g);
    ctx.fill();
    ctx.fillStyle = (inkOf && inkOf(line.s)) || colourOf(game, line.s);
    ctx.font = F.nameFont;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    let nameShown = nameOf(game, line.s);
    while (nameShown.length > 1 && ctx.measureText(nameShown + ': ').width > F.nameMax) nameShown = nameShown.slice(0, -1);
    ctx.fillText(nameShown + ':', x + F.pad, y + F.top);
    ctx.fillStyle = '#f2f2f5';
    ctx.font = F.textFont;
    const tx = x + F.pad + F.nw;
    for (let i = 0; i < wr.rows.length; i++) ctx.fillText(wr.rows[i], tx, y + F.top + i * F.lh);
    ctx.textBaseline = 'alphabetic';
}







function drawDockFeed(ctx, game, lines, W, H, open, d, bottom) {
    if (!lines.length) return;
    const F = feedType(game);
    const FW = Math.round(Math.min(FEED_W * F.g, W * 0.45));
    const minW = DOCK_MIN_W * F.g;
    const ceil = H * DOCK_TOP;
    const x = d.x;
    for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i];
        const a = feedAlpha(line, open);
        if (a <= 0.02) continue;
        let w = FW,
            done = false;
        for (let tries = 0; tries < 8 && !done; tries++) {
            const {
                wr,
                h
            } = feedFit(ctx, game, line, w, F);
            const top = bottom - h;
            if (top < ceil) break;
            const r = blockedBy(x, top, w, h, 'chatbtn');
            if (!r) {
                feedLine(ctx, game, line, x, top, w, F, wr, h, a, null);
                bottom = top - 6 * F.g;
                done = true;
            } else if (r.x - 12 - x >= minW) w = r.x - 12 - x;
            else {
                bottom = r.y - 8;
                w = FW;
            }
        }
        if (!done) break;
    }
    ctx.globalAlpha = 1;
}

function drawFeed(ctx, game, lines, W, open, at = null, inkOf = null) {
    if (!lines.length) return;
    const sf = game.safe || {
        right: 0
    };
    const F = feedType(game);
    const FW = at ? at.w : Math.round(FEED_W * F.g);
    const x = at ? at.x : W - FW - 36 - (sf.right || 0);
    const trayB = (game.cardTray && game.cardTray.bottom) || 0;
    let y = at ? at.y : Math.max(104, trayB + 18);
    for (const line of lines) {
        const a = feedAlpha(line, open);
        if (a <= 0.02) continue;
        const {
            wr,
            h
        } = feedFit(ctx, game, line, FW, F);
        feedLine(ctx, game, line, x, y, FW, F, wr, h, a, inkOf);
        y += h + 6 * F.g;
    }
    ctx.globalAlpha = 1;
}






function drawNotice(ctx, game, c, W, d = null, bottom = 0) {
    const n = c.notice;
    if (!n) return bottom;
    const a = clamp(n.age / 0.15, 0, 1) * clamp((3.2 - n.age) / 0.4, 0, 1);
    if (a <= 0.02) return bottom;
    const fs = floorPx(game, 18, CHAT_CSS),
        g = fs / 18;
    const text = t(n.key, {
        n: n.n
    });
    ctx.globalAlpha = a;
    ctx.font = `600 ${fs}px ${FONT}`;
    const w = ctx.measureText(text).width + 32 * g,
        h = 32 * g;
    let x, y;
    if (d && d.on) {
        x = d.x;
        y = bottom - h + 22 * g;
        bottom = bottom - h - 6 * g;
    } else {
        const sf = game.safe || {
            top: 0
        };
        const base = (isTouch() ? 112 : 136) + (sf.top || 0);
        y = chatBoxOpen() ? base + 54 + 30 : base + 30;
        x = W / 2 - w / 2;
    }
    ctx.fillStyle = 'rgba(7,7,11,0.82)';
    roundRect(ctx, x, y - 22 * g, w, h, 8 * g);
    ctx.fill();
    ctx.fillStyle = '#ffd35a';
    ctx.textAlign = 'center';
    ctx.fillText(text, x + w / 2, y);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
    return bottom;
}


export function renderChat(game, ctx, tm) {

    if (lobbyChat(game)) return;
    const live = chatLive(game);
    if (!live) {
        setChatButton(null);
        return;
    }
    const c = chatOf(game);
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const state = game.state;
    const paused = !!(game.pauseMenu && game.pauseMenu.active);
    const d = chatDock(game);
    setChatBoxAt(d.on ? dockBox(game, W, d) : null);
    ctx.save();
    if (!paused) drawButton(ctx, game, c, tm, d);
    else setChatButton(null);

    const open = chatBoxOpen();
    const feed = [];
    if (FIGHT[state]) {

        const seen = new Set();
        for (let i = c.lines.length - 1; i >= 0; i--) {
            const l = c.lines[i];
            if (seen.has(l.s)) continue;
            seen.add(l.s);
            if (l.age > bubbleLife(l.x)) continue;
            const head = headOf(game, l.s, W, H);
            if (head) drawBubble(ctx, game, l, head, W, H);
            else if (l.age < FEED_LIFE) feed.unshift(l);
        }
        if (open) {
            feed.length = 0;
            feed.push(...c.lines.slice(-FEED_OPEN_LINES));
        }
    } else {
        const src = open ? c.lines.slice(-FEED_OPEN_LINES) : c.lines.filter((l) => l.age < FEED_LIFE).slice(-FEED_LINES);
        feed.push(...src);
    }
    const shown = feed.slice(-(open ? FEED_OPEN_LINES : FEED_LINES));
    if (d.on) {

        const bottom = drawNotice(ctx, game, c, W, d, d.y - 12);
        drawDockFeed(ctx, game, shown, W, H, open, d, bottom);
    } else {
        drawFeed(ctx, game, shown, W, open);
        drawNotice(ctx, game, c, W);
    }
    ctx.restore();
}

const LOBBY_SEEN = new Uint8Array(8);
const LOBBY_HEAD = {
    x: 0,
    y: 0
};








export function renderLobbyChat(game, ctx, tm, headAt, inkOf, feed) {
    if (!lobbyChat(game) || !chatLive(game)) return;
    const c = chatOf(game);
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const open = chatBoxOpen();
    setChatBoxAt(null);
    ctx.save();
    LOBBY_SEEN.fill(0);
    let lines = [];
    for (let i = c.lines.length - 1; i >= 0; i--) {
        const l = c.lines[i];
        const s = l.s & 7;
        if (LOBBY_SEEN[s]) continue;
        LOBBY_SEEN[s] = 1;
        if (l.age > bubbleLife(l.x)) continue;
        if (headAt(l.s, LOBBY_HEAD)) drawBubble(ctx, game, l, LOBBY_HEAD, W, H, inkOf(l.s));
        else if (l.age < FEED_LIFE) lines.unshift(l);
    }
    if (open) lines = c.lines.slice(-FEED_OPEN_LINES);
    drawFeed(ctx, game, lines.slice(-(open ? FEED_OPEN_LINES : FEED_LINES)), W, open, feed, inkOf);
    drawNotice(ctx, game, c, W);
    ctx.restore();
    void tm;
}
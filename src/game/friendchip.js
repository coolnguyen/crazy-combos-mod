/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */







































import {
    social,
    addFriend,
    acceptFriend,
    cleanPid,
    addQueued,
    wantedAt
} from '../social.js';
import {
    addHit,
    hoverIdx,
    clickIdx,
    consumeClick
} from './pointer.js';
import {
    font,
    fitLine,
    floorPx,
    frameOf
} from './uitheme.js';
import {
    tracked,
    pickHooks
} from './cardpick.js';
import {
    drawUserPic
} from '../render/userpic.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    colourCss
} from './identity.js';
import {
    t,
    upper
} from '../i18n.js';
import {
    friendSfx,
    pressSfx,
    sinceFight,
    takeSocialKey,
    socialKeyCap,
    noteKeyUp,
    setKeyChip,
    keyChip,
} from './friendfx.js';

const ACC = '77,227,220';
const GOLD_RGB = '242,196,67';
const GREEN_RGB = '67,214,117';
const INK = '#e8e8f0';
const FAINT = 'rgba(200,200,210,0.55)';
const BOX_ROWS = 3;
const BOX_ROWS_TWO = 2;

const ARM_S = 0.4;
const KEY_ARM_S = 0.45;
const AFTER_FIGHT_S = 1;
const SEEN_GAP_S = 0.25;
const MADE_SHOW_S = 2.2;
const BOX_IN_S = 0.28,
    SHINE_AT = 0.6,
    SHINE_S = 0.55;

let CHIPS = [];


const ACCEPTING = new Map();
const ACCEPT_WAIT_MS = 10_000;


const LIVE = new Map();

const MADE = new Map();


export const BOX = {
    on: false,
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    first: 0,
    last: -10
};

const nowS = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (k) => 1 - (1 - k) ** 3;




const chipsUp = () => social.state === 'on' || social.state === 'idle' || (social.state === 'hello' && wantedAt() > 0);





export function relOf(pid) {


    if (social.state !== 'on') return chipsUp() && cleanPid(pid) ? (addQueued(pid) ? 'sent' : 'add') : '';
    if (!cleanPid(pid) || pid === social.pid) return '';
    if (social.bl.has(pid)) return '';
    if (social.fr.has(pid)) return 'friend';
    if (social.rin.has(pid)) return 'ask';
    const at = ACCEPTING.get(pid);
    if (at) {
        if (Date.now() - at < ACCEPT_WAIT_MS) return 'friend';
        ACCEPTING.delete(pid);
    }
    if (social.rout.has(pid)) return 'sent';
    return 'add';
}

export function chipLabel(rel) {
    switch (rel) {
        case 'add':
            return t('ADD FRIEND');
        case 'sent':
            return t('REQUEST SENT');
        case 'ask':
            return t('ACCEPT');
        case 'friend':
            return t('FRIENDS');
        default:
            return '';
    }
}






export function pressChip(pid, who = {}, src = '') {
    const rel = relOf(pid);
    if (rel === 'add') {
        pressSfx('cardSelect', {
            gain: 0.7
        });
        addFriend(pid, {
            n: who.n || '',
            av: who.av || ''
        }, src);
        return 'sent';
    }
    if (rel === 'ask') {
        ACCEPTING.set(pid, Date.now());
        friendSfx('friendMade', {
            gain: 0.8
        }, {
            key: 'made:' + pid,
            pri: 3
        });
        acceptFriend(pid).then((r) => {
            if (!r || !r.ok) ACCEPTING.delete(pid);
        });
        return 'friend';
    }
    return rel;
}


export function beginChips() {
    CHIPS = [];
    BOX.on = false;
}


function chipArmed(c, tn) {
    const L = LIVE.get(c.key);
    return !!L && tn - L.first >= ARM_S && sinceFight() >= AFTER_FIGHT_S;
}


function pressNow(c, tn) {
    const before = relOf(c.pid);
    if (before !== 'add' && before !== 'ask') return;
    const L = LIVE.get(c.key);
    if (L) {
        L.pressAt = tn;
        L.fromRel = before;
        L.fromW = c.w || 0;
    }
    pressChip(c.pid, c.who, c.src);
}






export function updateFriendChips(game) {
    const tn = nowS();
    const i = clickIdx(game, 'fchip');
    if (i >= 0) {
        consumeClick(game);
        const c = CHIPS[i];
        if (c && chipArmed(c, tn)) pressNow(c, tn);
        return true;
    }
    const kc = keyChip();
    if (kc && kc.press && !noteKeyUp() && tn >= kc.armedAt && sinceFight() >= AFTER_FIGHT_S && takeSocialKey(game)) {
        pressNow(kc, tn);
        return true;
    }
    return false;
}


function liveOf(key, pid, rel, tn) {
    let L = LIVE.get(key);
    if (!L || tn - L.last > SEEN_GAP_S) {
        L = {
            first: tn,
            last: tn,
            rel,
            pressAt: 0,
            fromRel: '',
            fromW: 0,
            ringAt: 0,
            hover: 0,
            keyAt: 0,
            hadKey: false
        };
        LIVE.set(key, L);
        if (LIVE.size > 48) {
            for (const [k, x] of LIVE)
                if (tn - x.last > 5) LIVE.delete(k);
        }
    }
    if (L.rel !== rel) {
        if (rel === 'friend' && (L.rel === 'sent' || L.rel === 'ask')) {
            L.ringAt = tn;
            MADE.set(pid, tn);
            friendSfx('friendMade', {
                gain: 0.8
            }, {
                key: 'made:' + pid,
                pri: 3
            });
        }
        L.rel = rel;
    }
    const dt = Math.min(0.1, Math.max(0, tn - L.last));
    L.last = tn;
    L.dt = dt;
    return L;
}



function textW(ctx, s, tr = 0) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + tr * Math.max(0, g.length - 1);
}

function rrect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
}

function look(rel, hot) {
    switch (rel) {
        case 'add':
            return {
                rgb: ACC,
                fill: `rgba(${ACC},${hot ? 0.34 : 0.16})`,
                stroke: `rgba(${ACC},${hot ? 1 : 0.75})`,
                ink: hot ? '#ffffff' : '#c9fbf8'
            };
        case 'ask':
            return {
                rgb: GOLD_RGB,
                fill: `rgba(${GOLD_RGB},${hot ? 0.34 : 0.18})`,
                stroke: `rgba(${GOLD_RGB},${hot ? 1 : 0.8})`,
                ink: hot ? '#ffffff' : '#ffe7a3'
            };
        case 'friend':
            return {
                rgb: GREEN_RGB,
                fill: `rgba(${GREEN_RGB},0.10)`,
                stroke: `rgba(${GREEN_RGB},0.5)`,
                ink: `rgb(${GREEN_RGB})`
            };
        default:
            return {
                rgb: '200,200,210',
                fill: '',
                stroke: 'rgba(232,232,240,0.22)',
                ink: FAINT
            };
    }
}






function drawIcon(ctx, rel, cx, cy, s, ink, turn = 1, fromRel = '') {
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = Math.max(1.5, s * 0.11);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (rel === 'friend') {
        const k = fromRel === 'ask' ? easeOut(turn) : 1;
        ctx.translate(cx, cy);
        ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
        ctx.beginPath();
        ctx.moveTo(-s * 0.32, s * 0.02);
        ctx.lineTo(-s * 0.08, s * 0.26);
        ctx.lineTo(s * 0.34, -s * 0.24);
        ctx.stroke();
        ctx.restore();
        return;
    }

    const px = cx - s * 0.12;
    ctx.beginPath();
    ctx.arc(px, cy - s * 0.17, s * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, cy + s * 0.42, s * 0.33, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    const mx = cx + s * 0.3,
        my = cy - s * 0.08,
        m = s * 0.15;
    const tick = () => {
        ctx.beginPath();
        ctx.moveTo(mx - m, my);
        ctx.lineTo(mx - m * 0.25, my + m * 0.8);
        ctx.lineTo(mx + m * 1.1, my - m * 0.8);
        ctx.stroke();
    };
    const plus = () => {
        ctx.beginPath();
        ctx.moveTo(mx - m, my);
        ctx.lineTo(mx + m, my);
        ctx.moveTo(mx, my - m);
        ctx.lineTo(mx, my + m);
        ctx.stroke();
    };
    if (rel === 'add') plus();
    else if (fromRel === 'add' && turn < 1) {

        const k = clamp01(turn);
        ctx.save();
        ctx.globalAlpha *= 1 - clamp01(k * 1.6);
        ctx.translate(mx, my);
        ctx.rotate(k * Math.PI / 2);
        ctx.translate(-mx, -my);
        plus();
        ctx.restore();
        ctx.save();
        const g = clamp01((k - 0.35) / 0.65);
        ctx.globalAlpha *= g;
        ctx.translate(mx, my);
        ctx.scale(0.6 + 0.4 * g, 0.6 + 0.4 * g);
        ctx.translate(-mx, -my);
        tick();
        ctx.restore();
    } else tick();
    ctx.restore();
}






export function chipWidth(ctx, rel, px = 13, h = 30, mini = false, cap = '') {
    if (!rel) return 0;
    if (mini) return h;
    ctx.font = font(700, px);
    let w = Math.ceil(textW(ctx, chipLabel(rel), 1) + h * 0.62 + h * 0.95);
    if (cap) w += capWidth(ctx, cap, px, h) + Math.round(h * 0.22);
    return w;
}






export function chipFits(ctx, game, pid, px, h, maxW, cap = '') {
    const rel = relOf(pid);
    if (!rel || !(maxW > 0)) return true;
    return chipWidth(ctx, rel, Math.min(px, floorPx(game, 0, 9)), h, false, cap) <= maxW;
}

function capWidth(ctx, cap, px, h) {
    const kpx = Math.max(9, Math.round(px * 0.86));
    ctx.font = font(800, kpx);
    return Math.max(Math.round(h * 0.66), Math.ceil(textW(ctx, cap, 0) + 12));
}

function drawCap(ctx, cap, x, y, w, h, px, a) {
    ctx.save();
    ctx.globalAlpha *= a;
    rrect(ctx, x, y, w, h, Math.max(4, h * 0.22));
    ctx.fillStyle = 'rgba(232,232,240,0.92)';
    ctx.fill();
    ctx.fillStyle = 'rgba(150,150,165,0.6)';
    ctx.fillRect(x + 3, y + h - 1.5, w - 6, 1.5);
    ctx.fillStyle = '#10131a';
    const kpx = Math.max(9, Math.round(px * 0.86));
    ctx.font = font(800, kpx);
    tracked(ctx, cap, x + w / 2, y + h / 2 + kpx * 0.36, 0, 'center');
    ctx.restore();
}










export function drawFriendChip(ctx, game, pid, who, x, y, o = {}) {
    const rel = relOf(pid);
    if (!rel) return 0;
    const tn = nowS();
    const h = o.h || 30;
    const px = o.px || 13;
    const k = o.k || 1;
    const mini = !!o.mini;
    const src = o.src || '';
    const key = src + ':' + pid;
    const L = liveOf(key, pid, rel, tn);
    const press = rel === 'add' || rel === 'ask';

    const cap = !mini && o.key && press && !noteKeyUp() ? socialKeyCap() : '';
    if (cap && !L.hadKey) L.keyAt = tn;
    L.hadKey = !!cap;
    let w = chipWidth(ctx, rel, px, h, mini, cap);
    if (!mini && o.minW > 0) w = Math.max(w, o.minW);
    if (!mini && o.maxW > 0 && w > o.maxW) w = Math.max(h * 2, o.maxW);

    const pt = L.pressAt ? tn - L.pressAt : 9;
    if (!mini && L.fromW > 0 && pt < 0.18) w = L.fromW + (w - L.fromW) * easeOut(pt / 0.18);
    w = Math.round(w);
    const x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
    let hot = false;
    if (press) {
        const idx = CHIPS.length;
        CHIPS.push({
            pid,
            who: {
                n: (who && who.n) || '',
                av: (who && who.av) || ''
            },
            src,
            key,
            w
        });
        addHit('fchip', idx, x0 * k, y * k, w * k, h * k);
        hot = hoverIdx(game, 'fchip') === idx;
        if (cap) {
            setKeyChip({
                pid,
                who: CHIPS[idx].who,
                src,
                key,
                w,
                press: true,
                armedAt: Math.max(L.first + ARM_S, L.keyAt + KEY_ARM_S)
            });
        }
    }

    L.hover += ((hot ? 1 : 0) - L.hover) * Math.min(1, (L.dt || 0.016) * 16);
    const lift = mini ? 0 : 2 * L.hover;
    const yy = y - lift;
    const st = look(rel, hot);

    let sc = 1;
    if (pt < 0.06) sc = 1 - 0.08 * (pt / 0.06);
    else if (pt < 0.16) sc = 0.92 + 0.14 * ((pt - 0.06) / 0.1);
    else if (pt < 0.26) sc = 1.06 - 0.06 * ((pt - 0.16) / 0.1);
    const cx = x0 + w / 2,
        cy = yy + h / 2;
    ctx.save();
    if (sc !== 1) {
        ctx.translate(cx, cy);
        ctx.scale(sc, sc);
        ctx.translate(-cx, -cy);
    }
    rrect(ctx, x0, yy, w, h, h / 2);
    if (st.fill) {
        ctx.fillStyle = st.fill;
        ctx.fill();
    }
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = hot ? 2 : 1.2;
    ctx.stroke();

    if (o.shine > 0 && o.shine < 1) {
        ctx.save();
        rrect(ctx, x0, yy, w, h, h / 2);
        ctx.clip();
        const sx = x0 - h + (w + 2 * h) * easeOut(o.shine);
        const g = ctx.createLinearGradient(sx - h * 0.7, 0, sx + h * 0.7, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.5, 'rgba(255,255,255,0.32)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(sx - h * 0.4, yy - 2);
        ctx.lineTo(sx + h * 0.9, yy - 2);
        ctx.lineTo(sx + h * 0.4, yy + h + 2);
        ctx.lineTo(sx - h * 0.9, yy + h + 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
    const turn = clamp01(pt / 0.2);
    if (mini) {
        drawIcon(ctx, rel, x0 + w / 2, yy + h / 2, h * 0.62, st.ink, turn, L.fromRel);
        if (hot && o.tip) {

            const label = chipLabel(rel);
            ctx.font = font(700, px);
            const lw = textW(ctx, label, 1) + 22,
                lh = px + 14;
            const lx = x0 + w / 2 - lw / 2,
                ly = o.tip === 'down' ? yy + h + 6 : yy - lh - 6;
            rrect(ctx, lx, ly, lw, lh, lh / 2);
            ctx.fillStyle = 'rgba(14,14,20,0.94)';
            ctx.fill();
            ctx.strokeStyle = st.stroke;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = st.ink;
            tracked(ctx, label, lx + lw / 2, ly + lh / 2 + px * 0.36, 1, 'center');
        }
    } else {
        let lx = x0 + h * 0.42;
        if (cap) {

            const kh = Math.round(h * 0.66);
            const kw = capWidth(ctx, cap, px, h);
            const armedAt = Math.max(L.first + ARM_S, L.keyAt + KEY_ARM_S);
            const ak = clamp01((tn - armedAt) / 0.1);
            const a = tn < armedAt ? 0.45 : 0.45 + 0.55 * ak;
            const s = tn < armedAt ? 1 : 1.15 - 0.15 * ak;
            const kx = lx - h * 0.1,
                ky = yy + (h - kh) / 2;
            ctx.save();
            if (s !== 1) {
                ctx.translate(kx + kw / 2, ky + kh / 2);
                ctx.scale(s, s);
                ctx.translate(-(kx + kw / 2), -(ky + kh / 2));
            }
            drawCap(ctx, cap, kx, ky, kw, kh, px, a);
            ctx.restore();
            lx = kx + kw + Math.round(h * 0.22);
        }
        const iw = h * 0.62;
        drawIcon(ctx, rel, lx + iw * 0.4, yy + h / 2, iw, st.ink, turn, L.fromRel);
        const room = x0 + w - h * 0.45 - (lx + iw + 4);
        const tx = lx + iw + 4;

        const fk = L.fromRel && pt < 0.14 ? pt / 0.14 : 1;
        ctx.font = font(700, px);
        if (fk < 1) {
            ctx.save();
            ctx.globalAlpha *= 1 - fk;
            ctx.fillStyle = look(L.fromRel, false).ink;
            tracked(ctx, fitLine(ctx, game, chipLabel(L.fromRel), room, 1, px, 700, 9), tx, yy + h / 2 + px * 0.36, 1, 'left');
            ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha *= fk;
        ctx.fillStyle = st.ink;
        tracked(ctx, fitLine(ctx, game, chipLabel(rel), room, 1, px, 700, 9), tx, yy + h / 2 + px * 0.36, 1, 'left');
        ctx.restore();
    }
    ctx.restore();

    if (L.pressAt && pt < 0.32) {
        const pk = pt / 0.32;
        const e = easeOut(pk);
        const rgb = look(L.fromRel || rel, false).rgb;
        const ox = mini ? cx : x0 + h * 0.5,
            oy = cy;
        ctx.save();
        ctx.fillStyle = `rgba(${rgb},${(1 - pk).toFixed(3)})`;
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            const d = (h / 2) + (16 + (i % 3) * 6) * e;
            ctx.beginPath();
            ctx.arc(ox + Math.cos(a) * d, oy + Math.sin(a) * d, 2.6 * (1 - pk * 0.6), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    if (L.ringAt && tn - L.ringAt < 0.42) {
        const rk = (tn - L.ringAt) / 0.42;
        const g = 22 * easeOut(rk);
        ctx.save();
        rrect(ctx, x0 - g, yy - g, w + 2 * g, h + 2 * g, h / 2 + g);
        ctx.strokeStyle = `rgba(${GOLD_RGB},${(0.9 * (1 - rk)).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    }
    return w;
}







export function drawPickAdd(ctx, game, pk, cx, y, h, px, minW = 0) {
    const p = pickPerson(game, pk);
    if (!p) return 0;
    return drawFriendChip(ctx, game, p.pid, p, cx, y, {
        h,
        px,
        src: 'watchpick',
        align: 'center',
        key: true,
        minW
    });
}








export function pickAddWidth(ctx, h, px, minW = 0) {
    const cap = socialKeyCap();
    let w = minW;
    for (const rel of ['add', 'ask', 'sent', 'friend']) {
        w = Math.max(w, chipWidth(ctx, rel, px, h, false, rel === 'add' || rel === 'ask' ? cap : ''));
    }
    return Math.ceil(w);
}


export function pickPerson(game, pk) {
    if (!pk || !game || !game.online) return null;
    const net = game.net;
    if (!net || !net.playing || pk.player === net.slot) return null;
    const p = seatPerson(game, pk.player);
    return p && chipWanted(p.pid) ? p : null;
}


pickHooks.person = pickPerson;
pickHooks.drawAdd = drawPickAdd;
pickHooks.addW = pickAddWidth;







export function drawFriendTag(ctx, game, pid, x, y, px = 13, o = {}) {
    if (relOf(pid) !== 'friend') return 0;
    const mini = !!o.mini;
    const label = mini ? '★' : '★ ' + t('FRIEND');
    ctx.save();
    ctx.font = font(700, px);
    const h = o.h || Math.round(px * 2.1);
    const w = mini ? h : Math.ceil(textW(ctx, label, 1.5) + px * 1.6);
    const x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
    rrect(ctx, x0, y, w, h, h / 2);
    ctx.fillStyle = `rgba(${GREEN_RGB},0.12)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${GREEN_RGB},0.55)`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = `rgb(${GREEN_RGB})`;
    tracked(ctx, label, x0 + w / 2, y + h / 2 + px * 0.36, mini ? 0 : 1.5, 'center');
    ctx.restore();
    return w;
}




export function seatPerson(game, slot) {
    if (!chipsUp() || !game || !game.online) return null;
    const net = game.net;
    if (!net || !net.playing || !Array.isArray(net.members)) return null;
    const m = net.members.find((x) => x && (x.slot | 0) === (slot | 0));
    const pid = cleanPid(m && m.pid);
    if (!pid || (slot | 0) === (net.slot | 0) || pid === social.pid) return null;
    return {
        pid,
        n: String(m.name || ''),
        av: m.av || ''
    };
}


export function matchPeople(game) {
    if (!chipsUp() || !game || !game.online) return [];
    const net = game.net;
    if (!net || !net.playing || !Array.isArray(net.members)) return [];
    const meta = game.match && game.match.meta;
    const teams = !!(meta && meta.mode === 'teams');
    const mine = net.members.find((x) => x && (x.slot | 0) === (net.slot | 0));
    const myTeam = mine ? mine.team | 0 : -1;
    const out = [];
    for (const m of net.members) {
        const pid = cleanPid(m && m.pid);
        if (!pid || (m.slot | 0) === (net.slot | 0) || pid === social.pid) continue;
        out.push({
            pid,
            n: String(m.name || ''),
            av: m.av || '',
            c: m.colour | 0,
            mate: teams && (m.team | 0) === myTeam
        });
    }
    return out;
}


export function chipWanted(pid) {
    const r = relOf(pid);
    if (r === 'add' || r === 'ask' || r === 'sent') return true;
    const at = MADE.get(pid);
    return r === 'friend' && !!at && nowS() - at < MADE_SHOW_S;
}
















export function drawMatchBox(ctx, game, x, y, src = 'match', right = 0) {
    if (game && game.versus && game.versus.active) return 0;
    const people = matchPeople(game);
    if (!people.some((p) => chipWanted(p.pid))) return 0;
    const W = (game.view && game.view.w) || 1920;
    const compact = frameOf(game).w <= 1280;
    const capPx = floorPx(game, 13, 10),
        namePx = floorPx(game, 17, 11),
        chipPx = floorPx(game, 13, 10);
    const pad = 16,
        R = compact ? 13 : 15,
        headH = compact ? 30 : 34;

    const chipH = Math.max(compact ? 28 : 30, Math.round(chipPx * 1.5));
    const rank = (p) => (p.mate ? 0 : 2) + (chipWanted(p.pid) ? 0 : 1);
    const order = [...people].sort((a, b) => rank(a) - rank(b));






    const cap = noteKeyUp() ? '' : socialKeyCap();
    const top0 = order.slice(0, BOX_ROWS).find((p) => {
        const r = relOf(p.pid);
        return r === 'add' || r === 'ask';
    });
    const minPx = floorPx(game, 0, 9);
    let nameW = 0,
        chipW = 0,
        chipMin = 0;
    for (const p of order.slice(0, BOX_ROWS)) {
        ctx.font = font(500, namePx);
        nameW = Math.max(nameW, textW(ctx, upper(p.n || t('PLAYER')), 2));
        const c = p === top0 ? cap : '';
        chipW = Math.max(chipW, chipWidth(ctx, relOf(p.pid), chipPx, chipH, false, c));
        chipMin = Math.max(chipMin, chipWidth(ctx, relOf(p.pid), Math.min(chipPx, minPx), chipH, false, c));
    }
    const inner = 2 * pad + 2 * R + 12;
    const oneW = (cw) => Math.ceil(Math.max(inner + nameW + 10 + cw, cw / 0.6));
    const inW = (cw) => Math.ceil(inner + Math.max(nameW, cw));
    const flushW = (cw) => Math.ceil(Math.max(inner + nameW, 2 * pad + cw));
    const most = Math.min(W - 2 * x, right > 0 ? right - x : Infinity);
    const least = Math.min(compact ? 360 : 430, most);
    const span = (v) => Math.min(most, Math.max(least, v));
    let w, two = true,
        flush = false;
    if (oneW(chipW) <= most) {
        w = Math.max(least, oneW(chipW));
        two = false;
    } else if (inW(chipMin) <= most) w = span(inW(chipW));
    else if (flushW(chipMin) <= most) {
        w = span(flushW(chipW));
        flush = true;
    } else {
        w = most;
        two = inner + Math.min(nameW, namePx * 4) + 10 + chipW > most;
        flush = two && inner + chipMin > most;
    }
    if (w < 180) return 0;
    const tn = nowS();
    if (tn - BOX.last > 0.5) BOX.first = tn;
    BOX.last = tn;
    const age = tn - BOX.first;
    const inK = easeOut(clamp01(age / BOX_IN_S));
    const bx = x - 12 * (1 - inK);
    const rowH = two ? chipH + namePx + 26 : Math.max(compact ? 40 : 46, chipH + 12);
    const shown = order.slice(0, two && compact ? BOX_ROWS_TWO : BOX_ROWS);
    const more = order.length - shown.length;
    const moreH = Math.max(24, Math.round(capPx * 1.2));
    const h = headH + shown.length * rowH + (more > 0 ? moreH : 0) + 8;
    ctx.save();
    ctx.globalAlpha = inK;
    rrect(ctx, bx, y, w, h, 18);
    ctx.fillStyle = 'rgba(14,14,20,0.86)';
    ctx.fill();
    ctx.strokeStyle = `rgba(${ACC},0.28)`;
    ctx.lineWidth = 1;
    ctx.stroke();

    addHit('fmbox', 0, bx, y, w, h);
    ctx.fillStyle = 'rgba(200,200,210,0.6)';
    ctx.font = font(500, capPx);
    tracked(ctx, fitLine(ctx, game, t('IN THIS MATCH'), w - 2 * pad, 4, capPx, 500, 9), bx + pad, y + headH - 11, 4, 'left');
    let ry = y + headH;
    const nx = bx + pad + 2 * R + 12;

    const top = shown.find((p) => {
        const r = relOf(p.pid);
        return r === 'add' || r === 'ask';
    });
    const sh = (age - BOX_IN_S - SHINE_AT) / SHINE_S;
    for (const p of shown) {
        const rel = relOf(p.pid);
        const lead = p === top;
        const o = {
            h: chipH,
            px: chipPx,
            src,
            key: lead,
            shine: lead ? sh : 0
        };
        const cw = chipWidth(ctx, rel, chipPx, chipH, false, lead && !noteKeyUp() ? socialKeyCap() : '');
        if (two) {

            const cy = ry + 4 + namePx * 0.6;
            drawUserPic(ctx, p.av || '', bx + pad + R, cy, R, colourCss(p.c | 0));
            ctx.fillStyle = INK;
            const nm = fitLine(ctx, game, upper(p.n || t('PLAYER')), bx + w - pad - nx, 2, namePx, 500, 10);
            tracked(ctx, nm, nx, cy + namePx * 0.36, 2, 'left');
            const chx = flush ? bx + pad : nx;
            drawFriendChip(ctx, game, p.pid, p, chx, cy + namePx * 0.6 + 6, { ...o,
                maxW: Math.min(cw, bx + w - pad - chx)
            });
        } else {
            const cy = ry + rowH / 2;
            drawUserPic(ctx, p.av || '', bx + pad + R, cy, R, colourCss(p.c | 0));
            const maxChip = Math.round(w * 0.6);
            const used = drawFriendChip(ctx, game, p.pid, p, bx + w - pad, cy - chipH / 2, { ...o,
                align: 'right',
                maxW: Math.min(cw, maxChip)
            });
            ctx.fillStyle = INK;
            const nameRoom = w - 2 * pad - 2 * R - 12 - used - 10;
            const nm = fitLine(ctx, game, upper(p.n || t('PLAYER')), nameRoom, 2, namePx, 500, 10);
            tracked(ctx, nm, nx, cy + namePx * 0.36, 2, 'left');
        }
        ry += rowH;
    }
    if (more > 0) {
        ctx.fillStyle = FAINT;
        ctx.font = font(500, capPx);
        tracked(ctx, t('{n} MORE', {
            n: more
        }), bx + pad, ry + moreH - 10, 2, 'left');
    }
    ctx.restore();
    BOX.on = true;
    BOX.x = bx;
    BOX.y = y;
    BOX.w = w;
    BOX.h = h;
    BOX.two = two;
    return h;
}


export function _chips() {
    return CHIPS.map((c) => ({ ...c
    }));
}

export function _resetChips() {
    ACCEPTING.clear();
    LIVE.clear();
    MADE.clear();
    CHIPS = [];
    BOX.on = false;
    BOX.first = 0;
    BOX.last = -10;
}

export function _box() {
    return {
        on: BOX.on,
        x: BOX.x,
        y: BOX.y,
        w: BOX.w,
        h: BOX.h,
        two: !!BOX.two
    };
}

export function _ageChips(s) {
    for (const L of LIVE.values()) {
        L.first -= s;
        L.keyAt -= s;
        if (L.pressAt) L.pressAt -= s;
        if (L.ringAt) L.ringAt -= s;
    }
    BOX.first -= s;
}
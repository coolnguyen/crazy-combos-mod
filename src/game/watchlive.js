/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















import {
    social,
    watchFriend,
    inviteFriend,
    inviteHere,
    partiesOn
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
    floorPx
} from './uitheme.js';
import {
    tracked
} from './cardpick.js';
import {
    drawUserPic
} from '../render/userpic.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    rrect
} from './rewards.js';
import {
    colourCss
} from './identity.js';
import {
    t,
    N_,
    upper
} from '../i18n.js';
import {
    uiCompact
} from './device.js';
import {
    CARDS
} from '../combat/cards.js';
import {
    ALL_MAPS
} from './maps.js';
import {
    drawFriendChip,
    chipWidth,
    chipWanted,
    relOf,
    chipFits
} from './friendchip.js';

const ACC = '77,227,220';
const INK = '#e8e8f0';
const DIM = 'rgba(200,200,210,0.62)';
const FAINT = 'rgba(200,200,210,0.40)';
const LIVE_RED = '#ff4d5a';
const TEAM_INK = ['#ff8a65', '#64b5ff'];
const RARITY_RGB = {
    common: '204,204,216',
    uncommon: '58,160,255',
    rare: '255,90,212'
};
const POLL_S = 3;
const MODE_NAME = {
    quick: N_('QUICK MATCH'),
    '2v2': N_('2V2'),
    ltm: N_('LIMITED TIME'),
    room: N_('CUSTOM ROOM'),
    local: N_('LOCAL'),
};
const PHASE = {
    pick: N_('PICKING CARDS'),
    fight: N_('FIGHTING'),
    end: N_('ROUND OVER'),
    over: N_('MATCH OVER')
};

const Wt = {
    open: false,
    pid: '',
    who: null,
    st: null,
    live: null,
    gone: false,
    t0: 0,
    pollAt: 0,
    busy: false,
    focus: 0,
    kb: false,
};
let BTNS = [];

const nowS = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000);
const cardOf = (id) => CARDS.find((c) => c.id === id) || null;

function textW(ctx, s, tr = 0) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + tr * Math.max(0, g.length - 1);
}

export function openWatch(game, pid, who = null) {
    if (!pid) return;
    Wt.open = true;
    Wt.pid = pid;
    Wt.who = who ? {
        n: who.n,
        av: who.av,
        c: who.c
    } : null;
    Wt.st = who && who.st ? who.st : null;
    Wt.live = null;
    Wt.gone = false;
    Wt.t0 = nowS();
    Wt.pollAt = 0;
    Wt.focus = 0;
    Wt.kb = false;
}
export function closeWatch() {
    Wt.open = false;
    Wt.pid = '';
    Wt.live = null;
}
export function watchOpen() {
    return Wt.open;
}

function poll() {
    if (Wt.busy || !Wt.open) return;
    Wt.busy = true;
    const pid = Wt.pid;
    watchFriend(pid).then((r) => {
        Wt.busy = false;
        if (!Wt.open || Wt.pid !== pid) return;
        if (!r || !r.ok) {
            if (r && r.e === 'friend') Wt.gone = true;
            return;
        }
        Wt.st = r.st || null;
        Wt.live = r.live || null;
        Wt.gone = !r.st;
    });
}


export function updateWatch(game) {
    if (!Wt.open) return false;
    const tn = nowS();
    if (tn >= Wt.pollAt) {
        Wt.pollAt = tn + POLL_S;
        poll();
    }
    const typed = (game.input && game.input.typedFrame) || [];
    if (typed.includes('Backspace')) {
        closeWatch();
        return true;
    }
    const bi = clickIdx(game, 'fwbtn');
    if (bi >= 0) {
        consumeClick(game);
        const b = BTNS[bi];
        if (b && b.fn) b.fn();
        return true;
    }
    if (clickIdx(game, 'fwcard') === 0) {
        consumeClick(game);
        return true;
    }
    if (clickIdx(game, 'fwbg') === 0) {
        consumeClick(game);
        closeWatch();
        return true;
    }
    const inp = (game.input.players || [])[0] || {};
    const n = BTNS.length;
    if (inp.leftPressed && n) {
        Wt.kb = true;
        Wt.focus = (Wt.focus + n - 1) % n;
    }
    if (inp.rightPressed && n) {
        Wt.kb = true;
        Wt.focus = (Wt.focus + 1) % n;
    }
    if (inp.confirmPressed && n) {
        const b = BTNS[Math.min(Wt.focus, n - 1)];
        if (b && b.fn) b.fn();
    }
    const ptr = game.input.pointer;
    if (Wt.kb && ptr && ptr.moved) Wt.kb = false;
    return true;
}

function who() {
    const f = social.fr.get(Wt.pid) || (social.party && social.party.mem.find((m) => m.pid === Wt.pid)) || null;
    return f || Wt.who || {
        n: '',
        av: '',
        c: 0
    };
}

export function renderWatch(game, ctx) {
    BTNS = [];
    if (!Wt.open) return;
    const W = (game.view && game.view.w) || 1920,
        H = (game.view && game.view.h) || 1080;
    const cmp = uiCompact();
    const a = Math.min(1, (nowS() - Wt.t0) / 0.18);
    const f = who();
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(6,6,10,0.62)';
    ctx.fillRect(0, 0, W, H);
    addHit('fwbg', 0, 0, 0, W, H);
    const cw = Math.min(cmp ? 760 : 940, W - 32),
        ch = Math.min(cmp ? 600 : 700, H - 40);
    const cx = Math.round(W / 2 - cw / 2),
        cy = Math.round(H / 2 - ch / 2 + (1 - a) * 24);
    rrect(ctx, cx, cy, cw, ch, 26);
    ctx.fillStyle = 'rgba(14,14,20,0.98)';
    ctx.fill();
    ctx.strokeStyle = `rgba(${ACC},0.3)`;
    ctx.stroke();
    addHit('fwcard', 0, cx, cy, cw, ch);
    const pad = cmp ? 26 : 34;


    const R = 24;
    drawUserPic(ctx, f.av || '', cx + pad + R, cy + pad + R, R, colourCss(f.c | 0));
    ctx.fillStyle = INK;
    const name = upper(f.n || t('PLAYER'));
    tracked(ctx, fitLine(ctx, game, name, cw * 0.5, 3, floorPx(game, 24, 12), 400, 10), cx + pad + 2 * R + 16, cy + pad + R + 8, 3, 'left');
    const L = Wt.live;
    const inMatch = Wt.st && Wt.st.s === 'match';
    if (inMatch) {
        const pulse = 0.55 + 0.45 * Math.sin(nowS() * 5) ** 2;
        ctx.beginPath();
        ctx.arc(cx + cw - pad - 70, cy + pad + R, 7, 0, Math.PI * 2);
        ctx.fillStyle = LIVE_RED;
        ctx.globalAlpha = a * pulse;
        ctx.fill();
        ctx.globalAlpha = a;
        ctx.fillStyle = LIVE_RED;
        ctx.font = font(700, floorPx(game, 16, 10));
        tracked(ctx, t('LIVE'), cx + cw - pad, cy + pad + R + 6, 4, 'right');
    }
    let y = cy + pad + 2 * R + 30;

    if (!inMatch || !L) {

        ctx.fillStyle = DIM;
        let msg;
        if (Wt.gone) msg = t('{name} IS OFFLINE', {
            name
        });
        else if (!Wt.st) msg = t('LOADING…');
        else if (inMatch) msg = t('WAITING FOR THE MATCH…');
        else if (Wt.st.s === 'queue') msg = t('{name} IS SEARCHING FOR A MATCH', {
            name
        });
        else if (Wt.st.s === 'room') msg = t('{name} IS IN A ROOM', {
            name
        });
        else msg = t('{name} IS AT THE MENU', {
            name
        });
        tracked(ctx, fitLine(ctx, game, msg, cw - 2 * pad, 3, floorPx(game, 26, 14), 300, 10), cx + cw / 2, cy + ch / 2, 3, 'center');
    } else {

        const map = L.mp >= 0 && ALL_MAPS[L.mp] ? t(ALL_MAPS[L.mp].name) : '';
        const md = MODE_NAME[L.md] ? t(MODE_NAME[L.md]) : '';
        ctx.fillStyle = DIM;
        const top = [md, map].filter(Boolean).join(' · ');
        tracked(ctx, fitLine(ctx, game, top, cw - 2 * pad, 4, floorPx(game, 15, 10), 400, 10), cx + cw / 2, y, 4, 'center');
        y += cmp ? 54 : 64;
        const sc = Array.isArray(L.sc) && L.sc.length === 2 ? L.sc : [0, 0];
        ctx.font = font(200, floorPx(game, cmp ? 64 : 76, 24));
        ctx.fillStyle = INK;
        tracked(ctx, `${sc[0] | 0}  –  ${sc[1] | 0}`, cx + cw / 2, y, 6, 'center');
        y += 32;
        ctx.fillStyle = `rgba(${ACC},0.9)`;
        const bits = [];
        if (L.r) bits.push(t('ROUND {n}', {
            n: L.r | 0
        }));
        if (L.rt) bits.push(t('FIRST TO {n}', {
            n: L.rt | 0
        }));
        if (PHASE[L.ph]) bits.push(t(PHASE[L.ph]));
        tracked(ctx, fitLine(ctx, game, bits.join(' · '), cw - 2 * pad, 3, floorPx(game, 15, 10), 400, 10), cx + cw / 2, y, 3, 'center');
        y += cmp ? 26 : 34;


        const sides = Array.isArray(L.sides) ? L.sides : [];
        const rowsH = cy + ch - pad - 56 - y;
        const rh = Math.max(56, Math.min(92, rowsH / Math.max(1, sides.length)));
        const chipPx = floorPx(game, 12, 10);
        const fH = cmp ? 24 : 26,
            fPx = floorPx(game, 12, 9);
        for (const s of sides) {
            if (y + rh > cy + ch - pad - 50) break;
            const sr = 18;
            drawUserPic(ctx, s.av || '', cx + pad + sr, y + sr + 4, sr, colourCss(s.c | 0));


            let fw = 0;
            if (s.pid && chipWanted(s.pid)) {
                const want = chipWidth(ctx, relOf(s.pid), fPx, fH);
                const maxW = Math.min(want, Math.round(cw * 0.34));

                const o = chipFits(ctx, game, s.pid, fPx, fH, Math.round(cw * 0.34)) ? {
                    maxW
                } : {
                    mini: true,
                    tip: 'up'
                };
                fw = drawFriendChip(ctx, game, s.pid, s, cx + cw - pad - 56, y + sr + 4 - fH / 2, {
                    h: fH,
                    px: fPx,
                    src: 'watch',
                    align: 'right',
                    ...o
                });
            }
            ctx.fillStyle = L.tm ? TEAM_INK[s.t | 0] || INK : INK;
            const nm = fitLine(ctx, game, upper(s.n || ''), cw - 2 * pad - 2 * sr - 12 - 70 - (fw ? fw + 12 : 0), 2, floorPx(game, 17, 10), 400, 10);
            tracked(ctx, nm, cx + pad + 2 * sr + 12, y + sr + 10, 2, 'left');
            ctx.fillStyle = INK;
            ctx.font = font(300, floorPx(game, 22, 12));
            tracked(ctx, String(s.p | 0), cx + cw - pad, y + sr + 12, 1, 'right');

            let x = cx + pad + 2 * sr + 12,
                ly = y + sr + 26;
            const maxX = cx + cw - pad - 50;
            ctx.font = font(600, chipPx);
            let lines = 1;
            for (const id of s.cards || []) {
                const c = cardOf(id);
                if (!c) continue;
                const label = upper(t(c.name));
                const w = textW(ctx, label, 0.5) + 16;
                if (x + w > maxX) {
                    if (lines >= 2 || rh < 80) break;
                    lines++;
                    x = cx + pad + 2 * sr + 12;
                    ly += 26;
                }
                const rgb = RARITY_RGB[c.rarity] || RARITY_RGB.common;
                rrect(ctx, x, ly - 2, w, 22, 11);
                ctx.fillStyle = `rgba(${rgb},0.12)`;
                ctx.fill();
                ctx.strokeStyle = `rgba(${rgb},0.55)`;
                ctx.stroke();
                ctx.fillStyle = `rgb(${rgb})`;
                tracked(ctx, label, x + w / 2, ly + 13, 0.5, 'center');
                x += w + 6;
            }
            if (!(s.cards || []).length) {
                ctx.fillStyle = FAINT;
                ctx.font = font(400, chipPx);
                tracked(ctx, t('NO CARDS YET'), x, ly + 13, 1, 'left');
            }
            y += rh;
        }
    }


    const list = [];
    const p = social.party;
    const inParty = p && p.mem.some((m) => m.pid === Wt.pid);

    if (!Wt.gone && Wt.st && !inParty && (!p || p.mem.length < 4) && inviteHere()) {
        const lbl = !partiesOn() ? t('INVITE') : inMatch ? t("INVITE (THEY'LL JOIN AFTER)") : t('INVITE TO PARTY');
        list.push({
            label: lbl,
            style: 'go',
            fn: () => {
                inviteFriend(Wt.pid);
                closeWatch();
            }
        });
    }
    list.push({
        label: t('CLOSE'),
        style: 'no',
        fn: () => closeWatch()
    });
    const bpx = floorPx(game, 14, 10),
        bh = cmp ? 40 : 44;
    ctx.font = font(600, bpx);
    const widths = list.map((b) => Math.max(120, textW(ctx, b.label, 1.5) + 36));
    let total = widths.reduce((s, w) => s + w, 0) + 12 * (list.length - 1);
    const k = total > cw - 2 * pad ? (cw - 2 * pad) / total : 1;
    total = Math.min(total, cw - 2 * pad);
    let bx = cx + cw / 2 - total / 2;
    const by = cy + ch - pad - bh;
    list.forEach((b, i) => {
        const w = widths[i] * k;
        const idx = BTNS.length;
        BTNS.push(b);
        addHit('fwbtn', idx, bx, by, w, bh);
        const hot = hoverIdx(game, 'fwbtn') === idx;
        const focus = Wt.kb && Wt.focus === idx;
        rrect(ctx, bx, by, w, bh, bh / 2);
        if (b.style === 'go') {
            ctx.fillStyle = `rgba(${ACC},${hot ? 0.3 : 0.14})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(${ACC},${hot || focus ? 0.95 : 0.6})`;
        } else {
            ctx.fillStyle = `rgba(232,232,240,${hot ? 0.12 : 0.03})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(232,232,240,${hot || focus ? 0.7 : 0.28})`;
        }
        ctx.lineWidth = focus ? 2 : 1;
        ctx.stroke();
        ctx.fillStyle = hot ? '#fff' : INK;
        tracked(ctx, fitLine(ctx, game, b.label, w - 16, 1.5, bpx, 600, 10), bx + w / 2, by + bh / 2 + bpx * 0.36, 1.5, 'center');
        bx += w + 12 * k;
    });
    ctx.restore();
}


export function _watch() {
    return {
        open: Wt.open,
        pid: Wt.pid,
        st: Wt.st,
        live: Wt.live,
        gone: Wt.gone
    };
}
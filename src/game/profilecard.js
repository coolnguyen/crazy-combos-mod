/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


















import {
    social,
    fetchProfile,
    addFriend,
    acceptFriend,
    declineFriend,
    removeFriend,
    blockPlayer,
    unblockPlayer,
    inviteFriend,
    inviteHere,
    partiesOn,
    cancelRequest,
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
    track
} from '../analytics.js';
import {
    tierOf,
    levelStyle
} from './progression.js';
import {
    CARDS
} from '../combat/cards.js';
import {
    ALL_MAPS
} from './maps.js';
import {
    openWatch
} from './watchlive.js';

const ACC = '77,227,220';
const INK = '#e8e8f0';
const DIM = 'rgba(200,200,210,0.62)';
const FAINT = 'rgba(200,200,210,0.40)';
const GREEN = '#43d675';
const RED = '#ff7a7e';
const RARITY_RGB = {
    common: '204,204,216',
    uncommon: '58,160,255',
    rare: '255,90,212'
};
const MODE_NAME = {
    quick: N_('QUICK MATCH'),
    '2v2': N_('2V2'),
    ltm: N_('LIMITED TIME'),
    room: N_('CUSTOM ROOM'),
    local: N_('LOCAL'),
};

const P = {
    open: false,
    pid: '',
    seed: null,
    data: null,
    loading: false,
    t0: 0,
    focus: 0,
    kb: false,
    confirm: '',
    confirmAt: 0,
};
let BTNS = [];

const cardName = (id) => {
    const c = CARDS.find((x) => x.id === id);
    return c ? t(c.name) : '';
};
const cardRarity = (id) => {
    const c = CARDS.find((x) => x.id === id);
    return c && RARITY_RGB[c.rarity] ? c.rarity : 'common';
};
const nowS = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000);

function textW(ctx, s, tr = 0) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + tr * Math.max(0, g.length - 1);
}

function ago(ms) {
    const s = Math.max(0, (Date.now() - (ms || 0)) / 1000);
    if (s < 90) return t('JUST NOW');
    if (s < 3600) return t('{n}M AGO', {
        n: Math.round(s / 60)
    });
    if (s < 172800) return t('{n}H AGO', {
        n: Math.round(s / 3600)
    });
    return t('{n}D AGO', {
        n: Math.round(s / 86400)
    });
}










export function madeUpProfile(pid, seed = {}) {
    return {
        pid,
        n: seed.n || 'PLAYER',
        av: seed.av || '',
        c: seed.c | 0,
        prof: null,
        hist: [],
        col: null,
        nf: null,
        mut: [],
        since: null,
        rel: social.rout.has(pid) ? 'sent' : social.bl.has(pid) ? 'blocked' : '',
        madeUp: 1,
    };
}



export function openProfile(game, pid, seed = {}) {
    if (!pid) return;
    P.open = true;
    P.pid = pid;
    P.seed = seed;
    P.data = null;
    P.loading = true;
    P.t0 = nowS();
    P.focus = 0;
    P.kb = false;
    P.confirm = '';
    const want = pid;
    fetchProfile(pid).then((r) => {
        if (!P.open || P.pid !== want) return;
        P.loading = false;
        if (r && r.ok && r.p) P.data = r.p;
        else P.data = madeUpProfile(pid, seed);
        track('so_profile', {
            rel: P.data.rel || (P.data.madeUp ? 'x' : '')
        });
    });
}

export function closeProfile() {
    P.open = false;
    P.pid = '';
    P.data = null;
}
export function profileOpen() {
    return P.open;
}


function setRel(rel) {
    if (P.data) P.data.rel = rel;
}




export function updateProfile(game) {
    if (!P.open) return false;
    const typed = (game.input && game.input.typedFrame) || [];
    if (typed.includes('Backspace')) {
        closeProfile();
        return true;
    }
    const bi = clickIdx(game, 'fpbtn');
    if (bi >= 0) {
        consumeClick(game);
        press(game, BTNS[bi]);
        return true;
    }
    if (clickIdx(game, 'fpcard') === 0) {
        consumeClick(game);
        return true;
    }
    if (clickIdx(game, 'fpbg') === 0) {
        consumeClick(game);
        closeProfile();
        return true;
    }
    const inp = (game.input.players || [])[0] || {};
    const live = BTNS.filter((b) => b && b.fn);
    if (inp.leftPressed && live.length) {
        P.kb = true;
        P.focus = (P.focus + live.length - 1) % live.length;
    }
    if (inp.rightPressed && live.length) {
        P.kb = true;
        P.focus = (P.focus + 1) % live.length;
    }
    if (inp.confirmPressed && live.length) {
        P.kb = true;
        press(game, live[Math.min(P.focus, live.length - 1)]);
    }
    const ptr = game.input.pointer;
    if (P.kb && ptr && ptr.moved) P.kb = false;
    return true;
}

function press(game, b) {
    if (!b || !b.fn) return;
    try {
        b.fn();
    } catch (e) {}
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx('cardSelect', {
            gain: 0.55
        });
    } catch (e) {}
}

function buttonsFor(game, d) {
    const out = [];
    const pid = P.pid;
    const rel = d ? d.rel || '' : '';
    const sure = (k) => P.confirm === k && nowS() - P.confirmAt < 4;
    const twice = (k, fn) => () => {
        if (sure(k)) {
            P.confirm = '';
            fn();
            return;
        }
        P.confirm = k;
        P.confirmAt = nowS();
    };
    if (rel === 'me') return [{
        label: t('CLOSE'),
        style: 'no',
        fn: () => closeProfile()
    }];
    if (rel === 'friend') {
        const on = !!(d && d.on);
        const st = (d && d.st) || {};
        const p = social.party;
        const inParty = p && p.mem.some((m) => m.pid === pid);

        if (on && !inParty && (!p || p.mem.length < 4) && inviteHere()) {
            out.push({
                label: partiesOn() ? t('INVITE TO PARTY') : t('INVITE'),
                style: 'go',
                fn: () => {
                    inviteFriend(pid);
                    closeProfile();
                }
            });
        }
        if (on && st.s === 'match' && st.md !== 'tut') {
            out.push({
                label: t('WATCH'),
                style: 'no',
                fn: () => {
                    closeProfile();
                    openWatch(game, pid, d);
                }
            });
        }
        out.push({
            label: sure('remove') ? t('SURE? REMOVE') : t('REMOVE FRIEND'),
            style: 'warn',
            fn: twice('remove', () => {
                removeFriend(pid);
                setRel('');
            })
        });
    } else if (rel === 'sent') {
        out.push({
            label: t('REQUEST SENT'),
            style: 'done'
        });
        out.push({
            label: t('CANCEL REQUEST'),
            style: 'no',
            fn: () => {
                cancelRequest(pid);
                setRel('');
            }
        });
    } else if (rel === 'asked') {
        out.push({
            label: t('ACCEPT'),
            style: 'go',
            fn: () => {
                acceptFriend(pid);
                setRel('friend');
            }
        });
        out.push({
            label: t('DENY'),
            style: 'no',
            fn: () => {
                declineFriend(pid);
                setRel('');
            }
        });
    } else if (rel === 'blocked') {
        out.push({
            label: t('UNBLOCK'),
            style: 'no',
            fn: () => {
                unblockPlayer(pid);
                setRel('');
            }
        });
    } else {
        out.push({
            label: t('ADD FRIEND'),
            style: 'go',
            fn: () => {
                addFriend(pid, {
                    n: d ? d.n : '',
                    av: d ? d.av : ''
                }, P.seed && P.seed.from || 'profile');
                setRel('sent');
            }
        });
    }
    if (rel !== 'blocked') {
        out.push({
            label: sure('block') ? t('SURE? BLOCK') : t('BLOCK PLAYER'),
            style: 'warn',
            fn: twice('block', () => {
                blockPlayer(pid, {
                    n: d ? d.n : '',
                    av: d ? d.av : ''
                });
                setRel('blocked');
            })
        });
    }
    out.push({
        label: t('CLOSE'),
        style: 'no',
        fn: () => closeProfile()
    });
    return out;
}



function btnStyle(style, hot, focus) {
    switch (style) {
        case 'go':
            return {
                fill: `rgba(${ACC},${hot ? 0.30 : 0.14})`,
                stroke: `rgba(${ACC},${hot || focus ? 0.95 : 0.6})`,
                ink: hot ? '#ffffff' : '#c9fbf8'
            };
        case 'warn':
            return {
                fill: `rgba(255,90,95,${hot ? 0.18 : 0.04})`,
                stroke: `rgba(255,90,95,${hot || focus ? 0.9 : 0.5})`,
                ink: hot ? '#ffd6d7' : '#ff9a9d'
            };
        case 'done':
            return {
                fill: '',
                stroke: '',
                ink: FAINT
            };
        default:
            return {
                fill: `rgba(232,232,240,${hot ? 0.12 : 0.03})`,
                stroke: `rgba(232,232,240,${hot || focus ? 0.7 : 0.28})`,
                ink: hot ? INK : 'rgba(220,220,228,0.86)'
            };
    }
}

function caption(ctx, game, text, x, y, w) {
    ctx.fillStyle = 'rgba(200,200,210,0.55)';
    tracked(ctx, fitLine(ctx, game, text, w, 5, floorPx(game, 13, 10), 400, 10), x, y, 5, 'left');
    ctx.fillStyle = 'rgba(200,200,210,0.14)';
    ctx.fillRect(x, y + 8, w, 1);
}

function stat(ctx, game, label, value, x, y, w, ink = INK) {
    ctx.fillStyle = ink;
    tracked(ctx, fitLine(ctx, game, value, w - 8, 1, floorPx(game, 30, 14), 300, 10), x, y, 1, 'left');
    ctx.fillStyle = DIM;
    tracked(ctx, fitLine(ctx, game, label, w - 8, 3, floorPx(game, 12, 10), 400, 10), x, y + 22, 3, 'left');
}

export function renderProfile(game, ctx) {
    BTNS = [];
    if (!P.open) return;
    const W = (game.view && game.view.w) || 1920,
        H = (game.view && game.view.h) || 1080;
    const cmp = uiCompact();
    const age = nowS() - P.t0;
    const a = Math.min(1, age / 0.18);
    ctx.save();

    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(6,6,10,0.62)';
    ctx.fillRect(0, 0, W, H);
    addHit('fpbg', 0, 0, 0, W, H);
    const cw = Math.min(cmp ? 720 : 860, W - 32),
        ch = Math.min(cmp ? 640 : 820, H - 40);
    const cx = Math.round(W / 2 - cw / 2),
        cy = Math.round(H / 2 - ch / 2 + (1 - a) * 24);
    rrect(ctx, cx, cy, cw, ch, 26);
    ctx.fillStyle = 'rgba(14,14,20,0.98)';
    ctx.fill();
    ctx.strokeStyle = `rgba(${ACC},0.3)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    addHit('fpcard', 0, cx, cy, cw, ch);

    const d = P.data;
    const seed = P.seed || {};
    const name = upper((d && d.n) || seed.n || t('PLAYER'));
    const av = (d && d.av) || seed.av || '';
    const prof = (d && d.prof) || seed.p || null;
    const col = prof ? prof.c | 0 : seed.c | 0;
    const pad = cmp ? 28 : 36;


    const R = cmp ? 38 : 46;
    drawUserPic(ctx, av, cx + pad + R, cy + pad + R, R, colourCss(col));
    if (d && d.on) {
        ctx.beginPath();
        ctx.arc(cx + pad + R * 1.72, cy + pad + R * 1.72, 9, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(14,14,20,1)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + pad + R * 1.72, cy + pad + R * 1.72, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = GREEN;
        ctx.fill();
    }
    const tx = cx + pad + 2 * R + 22,
        tw = cx + cw - pad - tx;
    ctx.fillStyle = INK;
    tracked(ctx, fitLine(ctx, game, name, tw, 4, floorPx(game, cmp ? 34 : 40, 16), 300, 12), tx, cy + pad + R * 0.62, 4, 'left');
    if (prof) {
        const tier = tierOf(prof.e | 0);
        const ls = levelStyle(prof.lv | 0);
        const line = `${t(tier.name)} · ${prof.e | 0}   ${t('LEVEL {n}', { n: prof.lv | 0 })} · ${t(ls.name)}`;
        ctx.fillStyle = tier.colour;
        tracked(ctx, fitLine(ctx, game, line, tw, 2, floorPx(game, 16, 10), 400, 10), tx, cy + pad + R * 0.62 + 34, 2, 'left');
    }

    let sub = '';
    if (P.loading) sub = t('LOADING…');
    else if (d && d.rel === 'friend') sub = d.on ? statusText(d.st) : d.seen ? t('LAST SEEN {when}', {
        when: ago(d.seen)
    }) : t('OFFLINE');
    else if (d && d.rel === 'me') sub = t('THIS IS YOU');
    if (sub) {
        ctx.fillStyle = d && d.on ? GREEN : DIM;
        tracked(ctx, fitLine(ctx, game, sub, tw, 1.5, floorPx(game, 15, 10), 400, 10), tx, cy + pad + R * 0.62 + 62, 1.5, 'left');
    }


    let y = cy + pad + 2 * R + (cmp ? 30 : 40);
    const iw = cw - 2 * pad;
    if (prof) {
        const kd = prof.d > 0 ? (prof.k / prof.d).toFixed(2) : String(prof.k | 0);
        const games = (prof.w | 0) + (prof.l | 0);
        const wr = games ? Math.round(100 * (prof.w | 0) / games) + '%' : '—';
        const cells = [
            [t('WINS – LOSSES'), `${prof.w | 0}–${prof.l | 0}`],
            [t('WIN RATE'), wr],
            [t('K/D'), kd],
            [t('BEST STREAK'), String(prof.bs | 0)],
        ];
        const cwid = iw / cells.length;
        cells.forEach((c, i) => stat(ctx, game, c[0], c[1], cx + pad + i * cwid, y + 26, cwid));
        y += cmp ? 70 : 78;
        const fav = prof.f ? cardName(prof.f) : '';
        const colLine = d && d.col ? t('CARDS {have}/{total}', {
            have: d.col.have | 0,
            total: d.col.total | 0
        }) : '';
        const bits = [];
        if (fav && d && d.prof) bits.push(t('FAVOURITE CARD: {card}', {
            card: upper(fav)
        }));
        if (colLine) bits.push(colLine);
        if (d && typeof d.nf === 'number') bits.push(d.nf === 1 ? t('1 FRIEND') : t('{n} FRIENDS', {
            n: d.nf | 0
        }));
        const line = bits.join('   ·   ');
        if (line) {
            ctx.fillStyle = DIM;
            tracked(ctx, fitLine(ctx, game, line, iw, 1.5, floorPx(game, 15, 10), 400, 10), cx + pad, y, 1.5, 'left');
            y += 26;
        }
        if (d && Array.isArray(d.mut) && d.mut.length) {
            const m = t('ALSO FRIENDS WITH {names}', {
                names: d.mut.map((n) => upper(n)).join(', ')
            });
            ctx.fillStyle = `rgba(${ACC},0.85)`;
            tracked(ctx, fitLine(ctx, game, m, iw, 1.5, floorPx(game, 15, 10), 400, 10), cx + pad, y, 1.5, 'left');
            y += 26;
        }

        const top = d && d.col && Array.isArray(d.col.top) ? d.col.top.slice(0, 6) : [];
        if (top.length) {
            let x = cx + pad;
            ctx.font = font(600, floorPx(game, 13, 10));
            for (const id of top) {
                const nm = upper(cardName(id));
                if (!nm) continue;
                const w = textW(ctx, nm, 1) + 22;
                if (x + w > cx + cw - pad) break;
                const rgb = RARITY_RGB[cardRarity(id)];
                rrect(ctx, x, y - 4, w, 28, 14);
                ctx.fillStyle = `rgba(${rgb},0.12)`;
                ctx.fill();
                ctx.strokeStyle = `rgba(${rgb},0.6)`;
                ctx.stroke();
                ctx.fillStyle = `rgb(${rgb})`;
                tracked(ctx, nm, x + w / 2, y + 15, 1, 'center');
                x += w + 8;
            }
            y += 40;
        }
    } else if (!P.loading && d && (d.rel === 'friend' || d.rel === 'me')) {
        ctx.fillStyle = DIM;
        ctx.font = font(400, floorPx(game, 16, 10));
        tracked(ctx, t('NO MATCHES YET'), cx + pad, y + 20, 2, 'left');
        y += 50;
    }

    if (!P.loading && d && d.rel !== 'friend' && d.rel !== 'me') {
        ctx.fillStyle = FAINT;
        tracked(ctx, fitLine(ctx, game, t('ONLY FRIENDS SEE THE WHOLE PROFILE'), iw, 2, floorPx(game, 15, 10), 400, 10), cx + pad, y + 20, 2, 'left');
        y += 50;
    }


    const btnH = cmp ? 40 : 44;
    const histBottom = cy + ch - pad - btnH - 22;
    const hist = d && Array.isArray(d.hist) ? d.hist : [];
    if (hist.length && y + 60 < histBottom) {
        caption(ctx, game, t('LAST MATCHES'), cx + pad, y + 12, iw);
        y += 34;
        const lh = cmp ? 30 : 32;
        const px = floorPx(game, 15, 10);
        for (const h of hist) {
            if (y + lh > histBottom) break;
            const res = h.r > 0 ? t('WON') : h.r < 0 ? t('LOST') : t('DRAW');
            ctx.font = font(600, px);
            ctx.fillStyle = h.r > 0 ? GREEN : h.r < 0 ? RED : DIM;
            tracked(ctx, res, cx + pad, y + 18, 1.5, 'left');
            const map = h.mp >= 0 && ALL_MAPS[h.mp] ? t(ALL_MAPS[h.mp].name) : '';
            const vs = Array.isArray(h.o) && h.o.length && h.o[0].n ? t('VS {names}', {
                names: h.o.slice(0, 3).map((o) => upper(o.n)).join(', ')
            }) : '';
            const sc = Array.isArray(h.sc) && h.sc.length === 2 ? `${h.sc[0] | 0}–${h.sc[1] | 0}` : '';
            const md = MODE_NAME[h.md] ? t(MODE_NAME[h.md]) : '';
            const line = [md, sc, map, vs].filter(Boolean).join(' · ');
            ctx.font = font(400, px);
            ctx.fillStyle = INK;
            const lx = cx + pad + 86;
            const when = ago(h.t);
            const ww = textW(ctx, when, 1);
            tracked(ctx, fitLine(ctx, game, line, cx + cw - pad - lx - ww - 20, 1, px, 400, 10), lx, y + 18, 1, 'left');
            ctx.fillStyle = FAINT;
            ctx.font = font(400, px);
            tracked(ctx, when, cx + cw - pad, y + 18, 1, 'right');
            y += lh;
        }
    }


    const list = P.loading ? [{
        label: t('CLOSE'),
        style: 'no',
        fn: () => closeProfile()
    }] : buttonsFor(game, d);
    const bpx = floorPx(game, 14, 10);
    ctx.font = font(600, bpx);
    const widths = list.map((b) => Math.max(96, textW(ctx, b.label, 1.5) + 34));
    let total = widths.reduce((s, w) => s + w, 0) + 10 * (list.length - 1);
    const k = total > iw ? iw / total : 1;
    total = Math.min(total, iw);
    let bx = cx + cw / 2 - total / 2;
    const by = cy + ch - pad - btnH;
    let live = -1;
    list.forEach((b, i) => {
        const w = widths[i] * k;
        const idx = BTNS.length;
        BTNS.push(b);
        if (b.fn) {
            live++;
            addHit('fpbtn', idx, bx, by, w, btnH);
        }
        const hot = !!b.fn && hoverIdx(game, 'fpbtn') === idx;
        const focus = P.kb && b.fn && live === P.focus;
        const st = btnStyle(b.style, hot, focus);
        rrect(ctx, bx, by, w, btnH, btnH / 2);
        if (st.fill) {
            ctx.fillStyle = st.fill;
            ctx.fill();
        }
        if (st.stroke) {
            ctx.strokeStyle = st.stroke;
            ctx.lineWidth = focus ? 2 : 1;
            ctx.stroke();
        }
        ctx.fillStyle = st.ink;
        tracked(ctx, fitLine(ctx, game, b.label, w - 16, 1.5, bpx, 600, 10), bx + w / 2, by + btnH / 2 + bpx * 0.36, 1.5, 'center');
        bx += w + 10 * k;
    });
    ctx.restore();
}

function statusText(st) {
    const s = st || {
        s: 'menu'
    };
    const md = s.md && MODE_NAME[s.md] ? t(MODE_NAME[s.md]) : '';
    if (s.s === 'match') {
        if (s.md === 'tut') return t('IN THE TUTORIAL');
        const parts = [t('IN MATCH')];
        if (md) parts.push(md);
        if (Array.isArray(s.sc) && s.sc.length === 2) parts.push(`${s.sc[0] | 0}–${s.sc[1] | 0}`);
        if (s.r) parts.push(t('ROUND {n}', {
            n: s.r | 0
        }));
        return parts.join(' · ');
    }
    if (s.s === 'queue') return md ? t('SEARCHING') + ' · ' + md : t('SEARCHING');
    if (s.s === 'room') return s.room ? t('IN A ROOM') + ` · ${s.n | 0}/${s.mx | 0}` : t('IN A LOBBY');
    if (s.s === 'away') return t('AWAY');
    return t('AT THE MENU');
}


export function _profile() {
    return {
        open: P.open,
        pid: P.pid,
        data: P.data,
        loading: P.loading,
        btns: BTNS.map((b) => b.label)
    };
}
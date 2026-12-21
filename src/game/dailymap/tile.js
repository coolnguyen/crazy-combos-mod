/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















import {
    t,
    currentLang
} from '../../i18n.js';
import {
    font,
    fitFont,
    fitTrack
} from '../uitheme.js';
import {
    tracked
} from '../cardpick.js';
import {
    serverNow
} from '../dailyfeed.js';
import {
    dailyMaps,
    dmEnabled
} from './load.js';

const GOLD = '255,211,90';
const KEY = 'br_dm';
const DAY = 24 * 3600_000;



let mem = null;

function rec() {
    if (mem) return mem;
    mem = {
        s: '',
        b: '',
        a: null,
        r: null
    };
    try {
        const j = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (j && typeof j === 'object') {
            if (typeof j.s === 'string') mem.s = j.s.slice(0, 16);
            if (typeof j.b === 'string') mem.b = j.b.slice(0, 16);
            mem.a = Number.isInteger(j.a) ? j.a : null;
            mem.r = Number.isInteger(j.r) ? j.r : null;
        }
    } catch (e) {}
    return mem;
}

function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify(mem));
    } catch (e) {}
}


export function noteSeen(b) {
    const m = rec();
    if (!b || m.s === b) return;
    m.s = b;
    save();
}


export function noteVotes(b, me) {
    const m = rec();
    if (!b) return;
    const a = me && Number.isInteger(me.a) ? me.a : null;
    const r = me && Number.isInteger(me.r) ? me.r : null;
    if (m.b === b && m.a === a && m.r === r) return;
    m.b = b;
    m.a = a;
    m.r = r;
    save();
}


export function myVotes(b) {
    const m = rec();
    return b && m.b === b ? {
        a: m.a,
        r: m.r
    } : null;
}








export function mapName(o) {
    if (!o) return '';
    if (o.names && typeof o.names === 'object') return o.names[currentLang()] || o.names.en || o.name || '';
    return o.name ? t(o.name) : '';
}


export function mapBlurb(o) {
    const b = o && o.blurbs;
    return b && typeof b === 'object' ? b[currentLang()] || b.en || '' : '';
}









export function dmTile() {
    if (!dmEnabled()) return null;
    const m = dailyMaps();
    if (!m) return null;
    let v = null;
    try {
        v = m.dmView();
    } catch (e) {
        return null;
    }
    if (!v || !v.on) return null;
    const b = v.paused ? null : v.ballot;
    const now = serverNow();
    if (b && b.closes > now && !(b.voidA && b.voidR)) {
        const mine = myVotes(b.id);
        const voted = !!(mine && (mine.a !== null || mine.r !== null));
        return {
            kind: 'vote',
            b: b.id,
            voted,
            fresh: !voted && rec().s !== b.id,
            closes: b.closes,
            shots: b.add.map((o) => (o && !o.off && o.shot) || null),
        };
    }

    const d = (v.daily || []).find((e) => e.held && e.shot && now - e.at < 7 * DAY);
    if (d) return {
        kind: 'maps',
        name: d.name,
        names: d.names || null,
        shots: [d.shot]
    };
    return null;
}



const BMP_MAX = 8;
const bmps = new Map();

function bitmapOf(blob) {
    if (!blob) return null;
    const hit = bmps.get(blob);
    if (hit) return hit.bmp;
    const slot = {
        bmp: null
    };
    bmps.set(blob, slot);
    if (bmps.size > BMP_MAX) {
        const [old, s] = bmps.entries().next().value;
        bmps.delete(old);
        try {
            if (s.bmp && s.bmp.close) s.bmp.close();
        } catch (e) {}
    }
    try {
        if (typeof createImageBitmap === 'function') {
            createImageBitmap(blob, {
                    resizeWidth: 320,
                    resizeHeight: 180,
                    resizeQuality: 'medium'
                })
                .then((bm) => {
                    if (bmps.get(blob) === slot) slot.bmp = bm;
                    else try {
                        bm.close();
                    } catch (e) {}
                }, () => {});
        }
    } catch (e) {}
    return null;
}


function frame(ctx, x, y, w, h, bmp, glow) {
    ctx.save();
    try {
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = 'rgba(232,232,240,0.92)';
        ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    } finally {
        ctx.restore();
    }
    if (bmp) {
        try {
            ctx.drawImage(bmp, x, y, w, h);
        } catch (e) {
            bmp = null;
        }
    }
    if (!bmp) {
        const g = ctx.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, '#2a2c3c');
        g.addColorStop(1, '#14151d');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);

        ctx.fillStyle = 'rgba(232,232,240,0.14)';
        ctx.beginPath();
        ctx.moveTo(x, y + h);
        ctx.lineTo(x + w * 0.32, y + h * 0.48);
        ctx.lineTo(x + w * 0.52, y + h * 0.72);
        ctx.lineTo(x + w * 0.7, y + h * 0.4);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + w * 0.78, y + h * 0.24, h * 0.09, 0, Math.PI * 2);
        ctx.fill();
    }
    if (glow > 0) {
        ctx.strokeStyle = `rgba(${GOLD},${0.35 + glow * 0.5})`;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 2.75, y - 2.75, w + 5.5, h + 5.5);
    }
}


function fan(ctx, cx, cy, sh, shots, spread, tm, pulse, fresh) {
    const sw = sh * (16 / 9);
    for (const k of [-1, 1, 0]) {

        ctx.save();
        try {
            const bob = fresh ? Math.sin(tm * 2.2 + k * 1.3) * 1.5 : 0;
            ctx.translate(cx + k * sw * spread, cy + Math.abs(k) * sh * 0.08 + bob);
            ctx.rotate(k * 0.11);
            const s = k ? 0.78 : 1;
            ctx.scale(s, s);
            frame(ctx, -sw / 2, -sh / 2, sw, sh, bitmapOf(shots[k + 1]), k === 0 && fresh ? pulse : 0);
        } finally {
            ctx.restore();
        }
    }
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


function subOf(ctx, d, pulse) {
    if (d.kind === 'maps') {
        ctx.fillStyle = 'rgba(200,200,210,0.75)';
        return t('NEW MAP: {name}', {
            name: mapName(d)
        });
    }
    const left = fmtLeft(d.closes - serverNow());
    if (d.fresh) {
        ctx.fillStyle = `rgba(${GOLD},${0.65 + 0.35 * pulse})`;
        return t('NEW · VOTE NOW');
    }
    ctx.fillStyle = 'rgba(200,200,210,0.75)';
    return d.voted ? t('NEW MAP IN {time}', {
        time: left
    }) : t('VOTE ENDS IN {time}', {
        time: left
    });
}







export function drawDmTile(ctx, x, y, w, h, tm, d, hub) {
    const fresh = !!d.fresh;
    const pulse = fresh ? 0.5 + 0.5 * Math.sin(tm * 3) : 0;
    hub.tileBox(ctx, x, y, w, h, hub.hot, fresh ? GOLD : '232,232,240', pulse);
    const cap = t('DAILY MAPS');
    const capRgba = fresh ? `rgba(${GOLD},0.95)` : undefined;
    if (!hub.wide) {
        const cx = x + w / 2;
        ctx.textAlign = 'center';
        hub.tileCap(ctx, cap, cx, y + 36, w - 24, hub.fs, capRgba);
        if (d.kind === 'vote') fan(ctx, cx, y + 116, 72, d.shots, 0.42, tm, pulse, fresh);
        else frame(ctx, cx - 80, y + 71, 160, 90, bitmapOf(d.shots[0]), 0);
        ctx.textAlign = 'center';
        ctx.font = font(500, hub.fs(22, 10));
        const sub = subOf(ctx, d, pulse);
        const str = fitTrack(ctx, sub, w - 20, 3, 1);
        fitFont(ctx, sub, w - 20, str);
        tracked(ctx, sub, cx, y + h - 22, str);
        return;
    }

    const sh = Math.max(34, h - 50),
        sw = sh * (16 / 9);
    const pw = d.kind === 'vote' ? sw * 1.62 : sw;
    const px = x + 16 + pw / 2;
    if (d.kind === 'vote') fan(ctx, px, y + h / 2 + 1, sh, d.shots, 0.4, tm, pulse, fresh);
    else frame(ctx, px - sw / 2, y + (h - sh) / 2, sw, sh, bitmapOf(d.shots[0]), 0);
    const tx = x + 16 + pw + 14,
        tw = x + w - 12 - tx,
        cx = tx + tw / 2;
    ctx.textAlign = 'center';
    hub.tileCap(ctx, cap, cx, y + h * 0.44, tw, hub.fs, capRgba);
    ctx.font = font(500, hub.fs(20, 10));
    const sub = subOf(ctx, d, pulse);
    const str = fitTrack(ctx, sub, tw, 3, 1);
    fitFont(ctx, sub, tw, str);
    tracked(ctx, sub, cx, y + h * 0.77, str);
}


export function _resetDmTile() {
    mem = null;
    for (const s of bmps.values()) {
        try {
            if (s.bmp && s.bmp.close) s.bmp.close();
        } catch (e) {}
    }
    bmps.clear();
    try {
        localStorage.removeItem(KEY);
    } catch (e) {}
}
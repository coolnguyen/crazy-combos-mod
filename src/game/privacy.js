/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















import {
    screenFrame,
    frameDy
} from './browse.js';
import {
    uiCompact
} from './device.js';
import {
    drawItems,
    cssScale,
    floorPx,
    floorWeight
} from './uitheme.js';
import {
    shiftHits
} from './pointer.js';
import {
    t,
    N_,
    currentLang
} from '../i18n.js';


export const SECTIONS = [{
        head: N_('WHAT WE COLLECT'),
        body: [
            N_('Anonymous gameplay data: matches, card picks, settings, performance, device type, language, time zone and approximate location (country, region, city). It is stored under a random ID, never under your name.'),
            N_('The chat messages you send, and your display name: your CrazyGames username or a random guest name.'),
            N_('With friends: your friends list, parties and profile.'),
            N_('Bug reports, only when you choose to send them.'),
        ],
    },
    {
        head: N_('WHY'),
        body: [
            N_('To run online matches, chat and the leaderboard, to fix bugs and to make the game better.'),
            N_('Chat is checked by an automatic AI filter, and AI opponents may read it to reply. Both run on outside AI services.'),
            N_('Our servers see your IP address only to connect you, to stop spam and to estimate that location. It is never stored.'),
            N_("Only friends see your profile and when you're online."),
        ],
    },
    {
        head: N_('WHAT WE NEVER DO'),
        body: [
            N_('We never sell your data or use it for advertising.'),
            N_('Ads come from the website you play on, under its own privacy policy.'),
        ],
    },
    {
        head: N_('QUESTIONS?'),
        body: [
            N_('Ask us, or ask us to delete your data, with {bug} on the main screen. Add your CrazyGames username if you have one. We delete it within 30 days.'),
        ],
    },
];

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const font = (weight, size) => `${weight} ${size}px ${FONT}`;

const INK = 'rgba(232,232,240,0.90)';
const HEAD = '#4de3dc';


const BODY = 26,
    BODY_MIN = 12;
const HEAD_PX = 22,
    HEAD_MIN = 11;

const HALF = 720,
    GUTTER = 64;


const TALL = new Set(['th', 'hi', 'ar']);

const SEGMENTED = new Set(['th', 'ja', 'zh']);

const CLOSING = /^[\s、。，．,.!?！？：:；;）)」』】》]+$/;

const OPENING = /[（(「『【《]+$/;

const segs = new Map();

function segmenter(lang, granularity) {
    const k = lang + granularity;
    if (!segs.has(k)) {
        let s = null;
        try {
            s = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(lang, {
                granularity
            }) : null;
        } catch (e) {
            s = null;
        }
        segs.set(k, s);
    }
    return segs.get(k);
}


function pieces(text, lang) {
    const seg = SEGMENTED.has(lang) ? segmenter(lang, 'word') : null;
    if (seg) return Array.from(seg.segment(text), (s) => s.segment);
    return text.split(/( +)/).filter(Boolean);
}


function graphemes(s, lang) {
    const seg = segmenter(lang, 'grapheme');
    if (seg) return Array.from(seg.segment(s), (x) => x.segment);
    return s.match(/\P{M}\p{M}*/gu) || [];
}


export function wrap(ctx, text, maxW, lang) {
    const out = [];
    const w = (s) => ctx.measureText(s).width;
    let line = '';
    for (const p of pieces(String(text), lang)) {
        const next = line + p;
        const closing = CLOSING.test(p);
        if (line.trim() && w(next.trimEnd()) > maxW && !closing) {

            let head = line.trimEnd(),
                carry = '';
            const m = head.match(OPENING);
            if (m && m.index > 0) {
                carry = m[0];
                head = head.slice(0, m.index);
            }
            out.push(head);
            line = carry + p.trimStart();
        } else line = next;


        while (!closing && w(line.trimEnd()) > maxW) {
            const g = graphemes(line.trimEnd(), lang);
            if (g.length < 2) break;
            let n = g.length - 1;
            while (n > 1 && w(g.slice(0, n).join('')) > maxW) n--;
            out.push(g.slice(0, n).join(''));
            line = g.slice(n).join('').trimStart();
        }
    }
    if (line.trim()) out.push(line.trimEnd());
    return out;
}


function texts() {
    const vars = {
        bug: t('REPORT A BUG')
    };
    return SECTIONS.map((s) => ({
        head: t(s.head),
        body: s.body.map((b) => t(b, vars))
    }));
}

let cache = null;









export function layoutPrivacy(ctx, game, W, H) {
    const lang = currentLang();
    const fd = frameDy();

    const sf = (game && game.safe) || {};
    const sx = Math.max(sf.left || 0, sf.right || 0);
    const key = `${lang}|${W}|${H}|${cssScale(game)}|${uiCompact() ? 1 : 0}|${fd}|${sx}`;
    if (cache && cache.key === key) return cache.L;
    const compact = uiCompact();
    const top = (compact ? 150 : 212) + fd;
    const backY = H - (compact ? 56 : 96);
    const bottom0 = backY - (compact ? 48 : 64);




    const cornerX = (sf.left || 0) + (compact ? 130 : 160);
    const cornerY = (compact ? 86 : 128) + fd - 14;
    const rtl = lang === 'ar';




    const halfs = [Math.min(HALF, W / 2 - 80 - sx)];
    if (compact && W / 2 - 60 - sx > halfs[0] + 40) halfs.push(W / 2 - 60 - sx);
    const weight = floorWeight(game, 300);

    const cs = game && game.res && game.res.cssScale;
    const real9 = cs > 0 ? Math.ceil(9 / Math.min(1, cs)) : 9;
    const all = texts();
    let L = null;
    fit: for (let k = 1; k >= 0.55; k *= 0.94)
        for (const corner of compact ? [false, true] : [false])
            for (const tight of compact ? [false, true] : [false])
                for (const half of halfs) {

                    const G = tight ? {
                        lh: 1.2,
                        para: 0.2,
                        head: 0.8,
                        row: 0.9
                    } : {
                        lh: 1.36,
                        para: 0.45,
                        head: 0.9,
                        row: 1.7
                    };
                    const bottom = corner ? H - (sf.bottom || 0) - (compact ? 20 : 32) : bottom0;
                    const colW = Math.floor((half * 2 - GUTTER) / 2);
                    const colX = [W / 2 - half, W / 2 + GUTTER / 2];


                    const bp = Math.max(10, real9, Math.round(floorPx(game, BODY, BODY_MIN) * k));
                    const hp = Math.max(9, real9, Math.round(floorPx(game, HEAD_PX, HEAD_MIN) * k));
                    const lh = Math.round(bp * (TALL.has(lang) ? G.lh + 0.14 : G.lh));
                    const bodyFont = font(weight, bp);
                    const headFont = font(floorWeight(game, 400), hp);
                    const lines = [];
                    let y = top;
                    for (let r = 0; r < all.length; r += 2) {
                        let rowEnd = y;
                        for (let c = 0; c < 2 && r + c < all.length; c++) {
                            const s = all[r + c];
                            const col = rtl ? 1 - c : c;
                            const x = rtl ? colX[col] + colW : colX[col];
                            let cy = y + hp;

                            ctx.font = headFont;
                            const hw = ctx.measureText(s.head).width;
                            const hf = hw > colW ? font(floorWeight(game, 400), Math.floor(hp * (colW / hw))) : headFont;
                            lines.push({
                                text: s.head,
                                x,
                                y: cy,
                                font: hf,
                                head: true
                            });
                            cy += Math.round(hp * G.head);
                            ctx.font = bodyFont;
                            s.body.forEach((p, i) => {
                                if (i > 0) cy += Math.round(bp * G.para);
                                for (const ln of wrap(ctx, p, colW, lang)) {
                                    cy += lh;
                                    lines.push({
                                        text: ln,
                                        x,
                                        y: cy,
                                        font: bodyFont,
                                        head: false
                                    });
                                }
                            });
                            rowEnd = Math.max(rowEnd, cy + Math.round(bp * 0.3));
                        }
                        y = rowEnd + Math.round(bp * G.row);
                    }
                    const end = y - Math.round(bp * G.row);
                    L = {
                        lines,
                        rtl,
                        top,
                        bottom,
                        end,
                        backY: corner ? cornerY : backY,
                        backX: corner ? cornerX : W / 2,
                        corner,
                        body: bp
                    };
                    if (end <= bottom) break fit;
                }

    const spare = L.bottom - L.end;
    if (spare > 0) {
        const dy = Math.round(spare / 3);
        for (const ln of L.lines) ln.y += dy;
        L.end += dy;
    }
    cache = {
        key,
        L
    };
    return L;
}


export function drawPrivacy(game, ctx, W, H, tt) {
    screenFrame(ctx, t('PRIVACY'), tt);
    const L = layoutPrivacy(ctx, game, W, H);
    const align = ctx.textAlign;
    const dir = ctx.direction;
    ctx.textAlign = L.rtl ? 'right' : 'left';
    try {
        if (L.rtl) ctx.direction = 'rtl';
    } catch (e) {}
    for (const ln of L.lines) {
        ctx.font = ln.font;
        ctx.fillStyle = ln.head ? HEAD : INK;
        ctx.fillText(ln.text, ln.x, ln.y);
    }
    try {
        if (L.rtl) ctx.direction = dir;
    } catch (e) {}
    ctx.textAlign = align;
    if (!L.corner) drawItems(ctx, W, L.backY, [t('BACK')], 0, tt, 'privacyback');
    else {
        const dx = L.backX - W / 2;
        ctx.save();
        ctx.translate(dx, 0);
        shiftHits(dx, 0);
        drawItems(ctx, W, L.backY, [t('BACK')], 0, tt, 'privacyback');
        shiftHits(0, 0);
        ctx.restore();
    }
}
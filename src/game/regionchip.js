/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















import {
    font,
    floorPx,
    fitTrack,
    fitFont,
    pxOf
} from './uitheme.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    t,
    currentLang
} from '../i18n.js';
import {
    REGIONS,
    AREAS
} from '../netconfig.js';
import {
    uiCompact
} from './device.js';

export const RCHIP_X = 56;
export const RCHIP_Y = 74;
export const RCHIP_W = 300;
export const RCHIP_PAD = 14;


export const chipMsPx = (game) => floorPx(game, 20, 10);

export const chipNamePx = (game) => floorPx(game, 22, 10);

export const chipNameFloor = (game) => floorPx(game, 1, 10);

function trackW(ctx, s, track) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + track * Math.max(0, g.length - 1);
}

const MS = {
    key: '',
    w: 0
};

export function chipMsRoom(ctx, game) {
    const px = chipMsPx(game);
    const key = currentLang() + '|' + px;
    if (MS.key !== key) {
        const was = ctx.font;
        ctx.font = font(300, px);
        MS.w = trackW(ctx, t('{ms} MS', {
            ms: 999
        }), 4);
        ctx.font = was;
        MS.key = key;
    }
    return MS.w;
}

const WIDE = {
    key: '',
    w: RCHIP_W
};





export function chipW(ctx, game) {
    const floor = chipNameFloor(game);
    const W = (game && game.view && game.view.w) || 1920;
    const key = currentLang() + '|' + floor + '|' + W;
    if (WIDE.key !== key) {
        const was = ctx.font;
        ctx.font = font(300, floor);
        let name = trackW(ctx, t('CHOOSING…'), 1);


        for (const r of [...REGIONS, ...AREAS]) {
            const label = t(r.label);
            const cut = label.lastIndexOf(' · ');
            name = Math.max(name, trackW(ctx, cut > 0 ? label.slice(cut + 3) : label, 1));
        }
        ctx.font = was;
        const need = Math.ceil(24 + name + 12 + chipMsRoom(ctx, game));
        WIDE.w = uiCompact() ? RCHIP_W : Math.max(RCHIP_W, Math.min(need, Math.floor(W / 4)));
        WIDE.key = key;
    }
    return WIDE.w;
}


function breaks(s) {
    const at = [];
    for (let i = 1; i < s.length - 1; i++)
        if (s[i] === ' ') at.push([i, i + 1]);
    if (at.length) return at;
    try {
        for (const p of new Intl.Segmenter(currentLang(), {
                granularity: 'word'
            }).segment(s))
            if (p.index > 0) at.push([p.index, p.index]);
    } catch (e) {}
    return at;
}

const NAME = {
    key: '',
    v: null
};









export function chipName(ctx, game, label, cw) {
    const px0 = chipNamePx(game),
        floor = chipNameFloor(game),
        msW = chipMsRoom(ctx, game);
    const key = [currentLang(), label, cw, px0, floor, msW].join('|');
    if (NAME.key === key) return NAME.v;
    const was = ctx.font;
    const room = cw - 24 - msW - 12;
    const fit = (s, r) => {
        ctx.font = font(300, px0);
        const tr = fitTrack(ctx, s, r, 5, 1);
        fitFont(ctx, s, r, tr);
        return {
            tr,
            px: pxOf(ctx)
        };
    };
    const cut = label.lastIndexOf(' · ');
    let v = null;
    for (const s of cut > 0 ? [label, label.slice(cut + 3)] : [label]) {
        const f = fit(s, room);
        v = {
            lines: [s],
            px: f.px,
            tr: f.tr
        };
        if (f.px >= floor) break;
    }

    const one = v.lines[0];
    if (v.px < floor) {
        for (const [a, b] of breaks(one)) {
            const l1 = one.slice(0, a).trim(),
                l2 = one.slice(b).trim();
            if (!l1 || !l2) continue;
            const f1 = fit(l1, cw - 24),
                f2 = fit(l2, room);
            const px = Math.min(f1.px, f2.px);
            if (px > v.px) v = {
                lines: [l1, l2],
                px,
                tr: Math.min(f1.tr, f2.tr)
            };
        }
    }
    ctx.font = was;
    v.font = font(300, v.px);
    v.lineH = Math.round(v.px * 1.2);
    NAME.key = key;
    NAME.v = v;
    return v;
}


export function chipRight(ctx, game) {
    const sf = (game && game.safe) || {
        left: 0
    };
    return RCHIP_X + (sf.left || 0) + chipW(ctx, game) + RCHIP_PAD;
}
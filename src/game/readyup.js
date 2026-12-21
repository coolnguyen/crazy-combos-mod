/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */














import {
    tracked
} from './cardpick.js';
import {
    hintFor
} from './hints.js';
import {
    font,
    drawItems,
    fitFont,
    frameOf
} from './uitheme.js';
import {
    addHit,
    clickIdx,
    hoverIdx,
    consumeClick,
    shiftHits
} from './pointer.js';
import {
    isTouch
} from './device.js';
import {
    drawMenuBackground
} from '../render/menubg.js';
import {
    drawAvatar
} from '../render/avatar.js';
import {
    clamp
} from '../shared.js';
import {
    equipped,
    getEmote
} from './cosmetics.js';
import {
    actionLabel
} from '../core/bindings.js';
import {
    glyph
} from '../core/pad.js';
import {
    controlsScreen
} from './controls.js';
import {
    t,
    N_
} from '../i18n.js';

export const READY_BEAT = 1.1;
const COLOURS = ['#ff5a36', '#3aa0ff'];
const GOOD = '#63d08a';
const BAD = 'rgba(226,86,74,0.92)';

export function newReady() {
    return {
        ok: [false, false],
        at: [-9, -9],
        t: 0,
        goT: -1,
        keys: false
    };
}

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}


export function updateReady(r, game) {
    const rdt = (game.time && game.time.realDt) || 0;
    r.t += rdt;
    const P = (game.input && game.input.players) || [];



    if (r.keys) {
        let out = null;
        try {
            out = controlsScreen.update(game, [P[0], P[1]].filter(Boolean));
        } catch (e) {
            out = 'back';
        }
        if (out === 'back') r.keys = false;
        return null;
    }

    const typed = (game.input && game.input.typedFrame) || [];
    const bi = typed.indexOf('Backspace');
    if (bi >= 0) {
        typed.splice(bi, 1);
        return 'back';
    }

    if (clickIdx(game, 'readyback') === 0) return 'back';
    if (r.goT < 0 && clickIdx(game, 'readykeys') === 0) {
        consumeClick(game);
        r.keys = true;
        controlsScreen.enter(game);
        return null;
    }

    for (let i = 0; i < 2; i++) {
        let hit = !!(P[i] && P[i].confirmPressed);
        if (clickIdx(game, 'ready') === i) hit = true;
        if (!hit) continue;
        if (P[i]) P[i].confirmPressed = false;
        r.ok[i] = !r.ok[i];
        r.at[i] = r.t;
        sfx(game, r.ok[i] ? 'cardSelect' : 'cardHover', r.ok[i] ? {} : {
            rate: 0.8
        });
    }
    if (r.ok[0] && r.ok[1]) {
        if (r.goT < 0) {
            r.goT = READY_BEAT;
            sfx(game, 'roundStart', {});
        }
        r.goT -= rdt;
        if (r.goT <= 0) return 'go';
    } else {
        r.goT = -1;
    }
    return null;
}

const easeBack = (x) => {
    x = clamp(x, 0, 1);
    const c = 2.4;
    return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};



const ROWS = [{
        name: N_('MOVE LEFT / RIGHT'),
        keys: ['left', 'right']
    },
    {
        name: N_('JUMP'),
        keys: ['jump']
    },
    {
        name: N_('CROUCH / SLIDE'),
        keys: ['down']
    },
    {
        name: N_('SHOOT'),
        keys: ['shoot']
    },
    {
        name: N_('BLOCK'),
        keys: ['block']
    },
    {
        name: N_('GRAPPLE'),
        keys: ['grapple']
    },
    {
        name: N_('AIM'),
        keys: null
    },
];


function rowKeys(p, row) {
    if (!row.keys) return {
        text: t('AUTOMATIC'),
        missing: false,
        auto: true
    };
    let missing = false;
    const text = row.keys.map((a) => {
        const l = actionLabel(p, a);
        if (!l) missing = true;
        return l || t('NOT SET');
    }).join(' / ');
    return {
        text,
        missing,
        auto: false
    };
}







const VW = 1920;
const PANEL_TOP = 240,
    PANEL_W = 560,
    PANEL_H = 610,
    PANEL_DX = 390;
const LIST_Y = 280,
    LIST_STEP = 32;
const KEYS_BTN = {
    w: 320,
    h: 52,
    y: 902
};

export function renderReady(game, ctx, r) {
    if (!r) return;
    if (r.keys) {
        controlsScreen.render(game, ctx);
        return;
    }
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    const tt = r.t;
    ctx.save();
    ctx.textBaseline = 'alphabetic';
    drawMenuBackground(ctx, W, H, tt);
    ctx.fillStyle = 'rgba(7,7,11,0.62)';
    ctx.fillRect(0, 0, W, H);


    const fr = frameOf(game);
    const K = fr.w / VW;
    if (fr.x || fr.y) ctx.translate(fr.x, fr.y);
    if (K !== 1) ctx.scale(K, K);
    shiftHits(fr.x, fr.y);

    ctx.fillStyle = '#eeeef4';
    ctx.font = font(200, 72);
    const title = t('READY UP');
    fitFont(ctx, title, VW - 120, 20);
    tracked(ctx, title, VW / 2, 152, 20);
    ctx.fillStyle = 'rgba(214,214,224,0.78)';
    ctx.font = font(300, 20);
    const sub = hintFor('readyUp');
    fitFont(ctx, sub, VW - 120, 7);
    tracked(ctx, sub, VW / 2, 200, 7);

    let myCos = null;
    try {
        myCos = equipped();
    } catch (e) {
        myCos = null;
    }
    const touch = isTouch();

    const sel0 = actionLabel(0, 'select');
    const sel1 = actionLabel(1, 'select');

    const a = glyph('A');
    const twoPads = ((game.input && game.input.pads) || []).length >= 2;
    const keys = [twoPads ? `${sel0}  /  ${a}` : sel0, sel1 ? `${sel1}  /  ${a}` : a];





    const panelLines = (i, ok) => {
        if (ok) {
            return {
                act: t('READY  ✓'),
                sub: touch ? t('TAP TO CANCEL') : keys[i] ? t('{key}  TO CANCEL', {
                    key: keys[i]
                }) : '',
            };
        }
        if (touch) return {
            act: t('TAP THIS PANEL'),
            sub: i === 0 ? '' : t('PLAYER 2 STILL NEEDS A KEYBOARD')
        };
        if (!keys[i]) return {
            act: t('CLICK THIS PANEL'),
            sub: ''
        };
        return {
            act: t('PRESS  {key}', {
                key: keys[i]
            }),
            sub: i === 0 ? t('OR CLICK HERE') : t('PAD OR KEYBOARD')
        };
    };
    for (let i = 0; i < 2; i++) {
        const cx = VW / 2 + (i === 0 ? -PANEL_DX : PANEL_DX);
        const top = PANEL_TOP,
            w = PANEL_W,
            h = PANEL_H;
        const ok = r.ok[i];
        const since = tt - r.at[i];
        addHit('ready', i, (cx - w / 2) * K, top * K, w * K, h * K);

        ctx.fillStyle = 'rgba(14,14,20,0.9)';
        ctx.fillRect(cx - w / 2, top, w, h);
        ctx.strokeStyle = ok ? 'rgba(99,208,138,0.7)' : 'rgba(214,214,224,0.18)';
        ctx.lineWidth = ok ? 2 : 1;
        ctx.strokeRect(cx - w / 2 + 0.5, top + 0.5, w - 1, h - 1);
        ctx.fillStyle = COLOURS[i];
        ctx.fillRect(cx - w / 2, top, w, 4);

        ctx.fillStyle = COLOURS[i];
        ctx.font = font(300, 30);
        const who = t('PLAYER {n}', {
            n: i + 1
        });
        fitFont(ctx, who, w - 40, 10);
        tracked(ctx, who, cx, top + 54, 10);


        const cos = i === 0 ? myCos : null;
        let em = null;
        try {
            em = ok && cos && cos.emJoin ? getEmote(cos.emJoin) : null;
        } catch (e) {
            em = null;
        }
        const hop = ok ? Math.max(0, Math.sin(clamp(since / 0.35, 0, 1) * Math.PI)) * 18 : 0;
        drawAvatar(ctx, cx, top + 228 - hop, 0.54, COLOURS[i], {
            t: tt + i * 1.3,
            seed: i * 31 + 7,
            facing: i === 0 ? 1 : -1,
            cos,
            emote: em,
            emoteT: em ? since % ((em.dur || 2) + 0.8) : 0,
        });

        drawControls(ctx, i, cx, w, top + LIST_Y, touch);

        const L = panelLines(i, ok);
        if (ok) {
            const pop = easeBack(since / 0.3);
            ctx.save();
            ctx.translate(cx, top + 554);
            ctx.scale(Math.max(0.01, pop), Math.max(0.01, pop));
            ctx.fillStyle = GOOD;
            ctx.font = font(400, 40);
            fitFont(ctx, L.act, w - 40, 10);
            tracked(ctx, L.act, 0, 0, 10);
            ctx.restore();
        } else {
            ctx.globalAlpha = 0.72 + 0.28 * Math.sin(tt * 3.4 + i);
            ctx.fillStyle = '#eeeef4';
            ctx.font = font(300, 26);
            fitFont(ctx, L.act, w - 40, 7);
            tracked(ctx, L.act, cx, top + 552, 7);
            ctx.globalAlpha = 1;
        }
        if (L.sub) {
            ctx.fillStyle = 'rgba(214,214,224,0.7)';
            ctx.font = font(300, 16);
            fitFont(ctx, L.sub, w - 40, 5);
            tracked(ctx, L.sub, cx, top + 588, 5);
        }
    }

    if (r.goT >= 0) {

        const k = clamp(1 - r.goT / READY_BEAT, 0, 1);
        ctx.fillStyle = '#ffd166';
        ctx.font = font(300, 30);
        const go = t('GET READY TO SPIN');
        fitFont(ctx, go, VW - 120, 12);
        tracked(ctx, go, VW / 2, 920, 12);
        ctx.fillStyle = 'rgba(214,214,224,0.2)';
        ctx.fillRect(VW / 2 - 220, 948, 440, 2);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(VW / 2 - 220, 947, 440 * k, 4);
    } else if (!touch) {

        const bw = KEYS_BTN.w,
            bh = KEYS_BTN.h,
            bx = VW / 2 - bw / 2,
            by = KEYS_BTN.y;
        addHit('readykeys', 0, bx * K, by * K, bw * K, bh * K);
        const hot = hoverIdx(game, 'readykeys') === 0;
        ctx.fillStyle = hot ? 'rgba(77,227,220,0.12)' : 'rgba(14,14,20,0.72)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = hot ? 'rgba(77,227,220,0.7)' : 'rgba(214,214,224,0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
        ctx.fillStyle = hot ? '#e8e8f0' : 'rgba(214,214,224,0.8)';
        ctx.font = font(300, 20);
        const label = t('CHANGE KEYS');
        fitFont(ctx, label, bw - 30, 6);
        tracked(ctx, label, VW / 2, by + bh / 2 + 7, 6);
    }


    if (K !== 1) ctx.scale(1 / K, 1 / K);
    if (fr.x || fr.y) ctx.translate(-fr.x, -fr.y);
    shiftHits(0, 0);
    if (touch) drawItems(ctx, W, H - 106, [t('BACK')], -1, tt, 'readyback');
    const line = hintFor('back');
    if (line) {
        ctx.globalAlpha = 0.75 + 0.25 * Math.sin(tt * 3.2);
        ctx.fillStyle = 'rgba(214,214,224,1)';
        ctx.font = font(300, 19);
        fitFont(ctx, line, W - 80, 7);
        tracked(ctx, line, W / 2, H - 50, 7);
    }
    ctx.restore();
}






function drawControls(ctx, p, cx, w, y0, touch) {
    const x0 = cx - w / 2 + 40,
        x1 = cx + w / 2 - 40;
    if (touch && p === 0) {

        const parts = hintFor('fight').split('·').map((s) => s.trim()).filter(Boolean);
        parts.forEach((line, k) => {
            ctx.fillStyle = 'rgba(214,214,224,0.82)';
            ctx.font = font(300, 24);
            fitFont(ctx, line, x1 - x0, 4);
            tracked(ctx, line, cx, y0 + LIST_STEP * (3 - (parts.length - 1) * 0.75 + k * 1.5), 4);
        });
        return;
    }
    for (let r = 0; r < ROWS.length; r++) {
        const row = ROWS[r];
        const y = y0 + r * LIST_STEP;
        const k = rowKeys(p, row);
        ctx.fillStyle = 'rgba(214,214,224,0.10)';
        ctx.fillRect(x0, y + 11, x1 - x0, 1);

        ctx.fillStyle = k.missing ? BAD : k.auto ? 'rgba(200,200,210,0.62)' : '#eeeef4';
        ctx.font = font(k.auto ? 300 : 400, 18);
        const kw = fitFont(ctx, k.text, (x1 - x0) * 0.62, 3);
        tracked(ctx, k.text, x1, y, 3, 'right');
        ctx.fillStyle = 'rgba(200,200,210,0.62)';
        ctx.font = font(300, 16);
        const name = t(row.name);
        fitFont(ctx, name, x1 - x0 - kw - 24, 4);
        tracked(ctx, name, x0, y, 4, 'left');
    }
}
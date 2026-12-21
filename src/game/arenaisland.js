/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






















import {
    t
} from '../i18n.js';
import {
    font,
    fitFont,
    floorPx
} from './uitheme.js';
import {
    tracked
} from './cardpick.js';
import {
    wrap
} from './caption.js';
import {
    addHit,
    clickIdx,
    hoverIdx,
    consumeClick
} from './pointer.js';
import {
    track
} from '../analytics.js';
import {
    arenaOn,
    setArena,
    declineArena,
    arenaOfferable
} from '../render/arenaview.js';
import {
    isTouch
} from './device.js';

const STATES = {
    fighting: 1,
    spawning: 1,
    roundEnd: 1,
    cardPick: 1,
    matchEnd: 1
};
const FIGHT = {
    fighting: 1,
    spawning: 1
};
const OFFER_SLOW_S = 4;
const CARD_LIFE_S = 14;
const ID = 'arenaisl';
const KICK_GAP = 14;
const KICK_SIDE_TOUCH = 40;

const ACCENT = '#4de3dc';
const INK = '#e8e8f0';

const S = {
    card: false,
    offered: false,
    cardT: 0,
    k: 0,
    kv: 0,
    sw: 0,
    swv: 0,
    vis: 0,
    swallow: 0,
};

let forceOffer = false;
try {
    forceOffer = typeof location !== 'undefined' && new URLSearchParams(location.search).get('arenaoffer') === '1';
} catch (e) {}

function shown(game) {
    if (!game || !STATES[game.state]) return false;
    if (game.pauseMenu && game.pauseMenu.active) return false;
    if (game.uiModal) return false;
    return true;
}

function fpsOf(game) {
    return Math.round((game.res && game.res.fps) || 0);
}

function flip(game, on, src) {
    setArena(on);
    try {
        track('arena', {
            a: on ? 'on' : 'off',
            src,
            fps: fpsOf(game)
        });
    } catch (e) {}
}

function closeCard() {
    S.card = false;
    S.cardT = 0;
}


function eatShot(game) {
    const P = game.input && game.input.players;
    if (!P) return;
    let held = false;
    for (const s of P) {
        if (!s) continue;
        if (s.shootHeld) held = true;
        s.shootHeld = false;
        s.shootPressed = false;
    }
    if (!held) S.swallow = 0;
}


export function updateArenaIsland(game) {
    const rdt = Math.min(0.1, (game.time && game.time.realDt) || 0);
    if (S.swallow > 0) {
        S.swallow -= rdt;
        eatShot(game);
    }
    if (!shown(game)) {
        if (!game || !STATES[game.state]) closeCard();
        return;
    }


    if (!S.card && !S.offered && arenaOfferable()) {
        const slow = game.res && game.res.floorSlow >= OFFER_SLOW_S;
        if (slow || forceOffer) {
            S.card = true;
            S.offered = true;
            S.cardT = 0;
            forceOffer = false;
            try {
                track('arena', {
                    a: 'offer',
                    src: game.state,
                    fps: fpsOf(game),
                    tier: game.qTier | 0
                });
            } catch (e) {}
        }
    }
    if (S.card) {
        S.cardT += rdt;
        if (S.cardT > CARD_LIFE_S) {
            closeCard();
            try {
                track('arena', {
                    a: 'ignore',
                    fps: fpsOf(game)
                });
            } catch (e) {}
        }
    }

    const hit = clickIdx(game, ID);
    if (hit < 0) return;
    consumeClick(game);
    S.swallow = 1;
    eatShot(game);
    if (hit === 0) flip(game, !arenaOn(), S.card ? 'offer' : 'pill');
    else if (hit === 1) {
        if (!arenaOn()) flip(game, true, 'offer');
        closeCard();
    } else if (hit === 2) {
        declineArena();
        try {
            track('arena', {
                a: 'no',
                fps: fpsOf(game)
            });
        } catch (e) {}
        closeCard();
    }
}


function spring(o, k, v, target, omega, zeta, dt) {
    const x = o[k] - target;
    const a = -2 * zeta * omega * o[v] - omega * omega * x;
    o[v] += a * dt;
    o[k] += o[v] * dt;
}

function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, Math.min(r, h / 2, w / 2));
    else ctx.rect(x, y, w, h);
}

const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);


export function renderArenaIsland(game, ctx) {
    const on = shown(game);
    const dt = Math.min(1 / 20, (game.time && game.time.realDt) || 0);

    for (let left = dt; left > 1e-5; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120);
        spring(S, 'k', 'kv', S.card && on ? 1 : 0, 15, 0.62, h);
        spring(S, 'sw', 'swv', arenaOn() ? 1 : 0, 26, 0.8, h);
    }
    S.vis = on ? Math.min(1, S.vis + dt * 6) : 0;
    if (!on || S.vis <= 0) return;

    const W = (game.view && game.view.w) || 1920;

    const over = game.res && game.res.uiOverlay ? game.res.uiOverlay() : null;
    if (over) ctx = over;
    const pk = over ? over.canvas.width / W : (game.pixelScale || 1);
    const top = 6 + ((game.safe && game.safe.top) || 0);
    const fight = !!FIGHT[game.state];
    const k = Math.max(0, S.k);

    ctx.save();
    ctx.setTransform(pk, 0, 0, pk, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';



    const label = t('ARENA VIEW');
    const lpx = floorPx(game, 14, 10);
    ctx.font = font(600, lpx);
    const lw = Math.min(260, fitFont(ctx, label, 260, 3));
    const PH = 32,
        SWW = 36,
        SWH = 20;
    const PW = 18 + lw + 12 + SWW + 7;
    const CW = Math.min(760, W - 40),
        CH = 214;

    const w = lerp(PW, CW, k),
        h = lerp(PH, CH, k);
    const y = top;
    let x = W / 2 - w / 2;





    const kick = game.state === 'matchEnd' ? game.endKick : null;
    const side = isTouch() ? KICK_SIDE_TOUCH : KICK_GAP;
    if (kick && kick.y0 < y + PH + KICK_GAP && x + w + side > kick.x0 && x < kick.x1 + side) {
        const step = Math.min(x + w + side - kick.x0, x - 16 - ((game.safe && game.safe.left) || 0));
        if (step > 0) x -= step * clamp01(1 - k);
    }
    const ease = 0.6 + 0.4 * S.vis;
    const hotPill = hoverIdx(game, ID) === 0;


    ctx.globalAlpha = S.vis * (fight && k < 0.5 && !hotPill ? 0.78 : 1);
    ctx.fillStyle = 'rgba(6,6,10,0.94)';
    rr(ctx, x + (w - w * ease) / 2, y, w * ease, h, lerp(PH / 2, 30, clamp01(k)));
    ctx.fill();
    ctx.strokeStyle = hotPill ? 'rgba(77,227,220,0.55)' : 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const base = ctx.globalAlpha;

    const pa = clamp01(1 - k * 2.6);
    if (pa > 0.01) {
        ctx.globalAlpha = base * pa;
        ctx.font = font(600, lpx);
        fitFont(ctx, label, 260, 3);
        ctx.fillStyle = arenaOn() ? INK : 'rgba(232,232,240,0.78)';
        tracked(ctx, label, x + 18 + lw / 2, y + PH / 2 + Math.round(lpx * 0.36), 3);
        const sx = x + w - 7 - SWW,
            sy = y + (PH - SWH) / 2;
        const kn = clamp01(S.sw);
        ctx.fillStyle = kn > 0.5 ? ACCENT : 'rgba(255,255,255,0.20)';
        rr(ctx, sx, sy, SWW, SWH, SWH / 2);
        ctx.fill();
        ctx.fillStyle = kn > 0.5 ? '#06060a' : '#d8d8e0';
        ctx.beginPath();
        ctx.arc(sx + SWH / 2 + kn * (SWW - SWH), sy + SWH / 2, SWH / 2 - 3, 0, Math.PI * 2);
        ctx.fill();
        if (k < 0.5) addHit(ID, 0, x, y, w, PH);
    }


    const ca = clamp01((k - 0.55) / 0.45);
    if (ca > 0.01) {
        ctx.globalAlpha = base * ca;
        const cx = x + w / 2;
        ctx.font = font(700, 26);
        fitFont(ctx, label, CW - 80, 6);
        ctx.fillStyle = ACCENT;
        tracked(ctx, label, cx, y + 48, 6);

        ctx.font = font(400, 21);
        const body = t('THE GAME IS RUNNING SLOWLY. ARENA VIEW SHOWS THE WHOLE ARENA FROM A STILL CAMERA, SO IT RUNS MUCH SMOOTHER.');
        let lines = wrap(ctx, body, CW - 90, 1);
        if (lines.length > 2) {
            ctx.font = font(400, 18);
            lines = wrap(ctx, body, CW - 80, 1).slice(0, 3);
        }
        ctx.fillStyle = 'rgba(232,232,240,0.86)';
        const lh = lines.length > 2 ? 24 : 28;
        for (let i = 0; i < lines.length; i++) tracked(ctx, lines[i], cx, y + 86 + i * lh, 1);

        const BW = Math.min(250, (CW - 100) / 2),
            BH = 52,
            by = y + CH - BH - 20;
        const buttons = [{
                idx: 1,
                text: t('TURN ON'),
                x: cx - BW - 12,
                fill: true
            },
            {
                idx: 2,
                text: t('NO THANKS'),
                x: cx + 12,
                fill: false
            },
        ];
        for (const b of buttons) {
            const hot = hoverIdx(game, ID) === b.idx;
            rr(ctx, b.x, by, BW, BH, BH / 2);
            if (b.fill) {
                ctx.fillStyle = hot ? '#7ff0ea' : ACCENT;
                ctx.fill();
            } else {
                ctx.fillStyle = hot ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(232,232,240,0.40)';
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }
            ctx.font = font(600, 20);
            fitFont(ctx, b.text, BW - 30, 3);
            ctx.fillStyle = b.fill ? '#06060a' : INK;
            tracked(ctx, b.text, b.x + BW / 2, by + BH / 2 + 7, 3);
            if (k > 0.5) addHit(ID, b.idx, b.x, by, BW, BH);
        }
    }
    ctx.restore();
}


export function _islandState() {
    return S;
}
export function _resetIsland() {
    Object.assign(S, {
        card: false,
        offered: false,
        cardT: 0,
        k: 0,
        kv: 0,
        sw: 0,
        swv: 0,
        vis: 0,
        swallow: 0
    });
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















import {
    stopGameplay,
    startGameplay,
    holdGameplay,
    releaseGameplay
} from './gameplay.js';
import {
    hintFor
} from './hints.js';
import {
    addHit,
    clickIdx,
    hoverMovedIdx,
    consumeClick
} from './pointer.js';
import {
    markTutorialDone
} from './progress.js';
import {
    endTutorial
} from './tutorial.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    settingsScreen
} from './settings.js';
import {
    fitFont,
    hint,
    surfacePk,
    floorPx,
    floorWeight
} from './uitheme.js';
import {
    t,
    N_
} from '../i18n.js';
import {
    noteLeave
} from './leaving.js';
import {
    matchQuit
} from '../telemetry.js';
import {
    partyRoomLeft
} from '../social.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const BRIGHT = '#e8e8f0';


const RESUME = 0,
    SETTINGS = 1;
const ITEMS = [N_('RESUME'), N_('SETTINGS'), N_('EXIT TO MENU')];
const items = () => ITEMS;

const isOnline = (game) => !!(game && game.online && game.net && game.net.playing);


function readIdx(game, out) {
    out.length = 0;
    const P = (game && game.input && game.input.players) || null;
    if (!P) return out;
    const net = game.net;
    if (isOnline(game) && typeof net.slot === 'number' && net.slot >= 0) {
        if (P[net.slot]) out.push(net.slot);
        return out;
    }
    for (let i = 0; i < P.length && i < 2; i++)
        if (P[i]) out.push(i);
    return out;
}



const _prevUp = [false, false];
const _prevDown = [false, false];
const _idx = [];




function tracked(ctx, text, cx, y, spacing) {
    let total = -spacing;
    const chars = glyphs(text);
    for (let i = 0; i < chars.length; i++) total += charW(ctx, chars[i]) + spacing;
    let x = cx - total * 0.5;
    for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        ctx.fillText(ch, x, y);
        x += charW(ctx, ch) + spacing;
    }
}

function hairline(ctx, x0, y0, x1, y1) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
}

function trackedW(ctx, text, spacing) {
    let total = -spacing;
    const chars = glyphs(text);
    for (let i = 0; i < chars.length; i++) total += charW(ctx, chars[i]) + spacing;
    return Math.max(0, total);
}

function rrect(ctx, x, y, w, h, r) {
    const q = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + q, y);
    ctx.arcTo(x + w, y, x + w, y + h, q);
    ctx.arcTo(x + w, y + h, x, y + h, q);
    ctx.arcTo(x, y + h, x, y, q);
    ctx.arcTo(x, y, x + w, y, q);
    ctx.closePath();
}






function exitToMenu(game) {
    pauseMenu.active = false;
    matchQuit(game, 'leave_btn');
    const net = game && game.net;
    const wasOnline = isOnline(game);

    if (wasOnline && net) {


        try {
            noteLeave(game, 'menu');
        } catch (e) {}

        try {
            partyRoomLeft(net);
        } catch (e) {}
        if (typeof net.leaveRoom === 'function') net.leaveRoom();
        else if (typeof net.disconnect === 'function') net.disconnect();
    }

    const m = game && game.match;
    if (m) {
        m.points[0] = 0;
        m.points[1] = 0;
        m.half[0] = 0;
        m.half[1] = 0;
        m.round = 0;
        m.winner = -1;
        m.lastPointWinner = -1;
        m.lastKillWinner = -1;
        m.pickQueue = [];
        m.pending = null;
        m.isTransitioning = false;
        m.reloadMap = true;
        m.lockT = 0.35;
        stopGameplay(m);
        m.state = 'menu';
        m.pa = null;
    }

    game.pick = null;
    if (game.tutorial) {

        try {
            markTutorialDone();
        } catch (e) {}
        endTutorial(game);
        game.tutorialNext = null;
    }
    if (Array.isArray(game.bullets)) game.bullets.length = 0;
    if (game.hooks && typeof game.hooks.resetPlayers === 'function') {
        try {
            game.hooks.resetPlayers();
        } catch (e) {}
    }
    game.state = 'menu';
    game.online = false;
    game.autoAim = true;



    if (!wasOnline && net && net.menu) {
        net.menu.screen = 'main';
        net.menu.sel = 0;
        net.message = null;
    }
}





export function exitMatch(game) {
    exitToMenu(game);
}

export const pauseMenu = {
    active: false,
    settings: false,
    sel: 0,
    t: 0,

    open(game) {
        if (pauseMenu.active) return;
        pauseMenu.active = true;
        pauseMenu.settings = false;
        pauseMenu.sel = 0;
        pauseMenu.t = 0;
        _prevUp[0] = _prevUp[1] = false;
        _prevDown[0] = _prevDown[1] = false;



        holdGameplay(game && game.match);
    },

    close(game) {
        if (!pauseMenu.active) return;
        pauseMenu.active = false;
        const m = game && game.match;
        if (!m) return;


        if (isOnline(game)) {
            releaseGameplay(m);
            return;
        }



        if (m.state === 'paused') {
            m.state = 'fighting';
            if (game) game.state = 'fighting';
        }
        if (m.state === 'fighting') startGameplay(m);
        else releaseGameplay(m);
    },

    update(game) {
        if (!pauseMenu.active) return;
        pauseMenu.t += (game.time && game.time.realDt) || 0;

        const P = (game.input && game.input.players) || null;
        if (!P) return;
        readIdx(game, _idx);

        let step = 0;
        let confirm = false;
        const inSettings = pauseMenu.settings;
        if (inSettings) {
            let out = null;
            try {
                out = settingsScreen.update(game, _idx.map((i) => P[i]));
            } catch (e) {
                out = 'back';
            }
            if (out === 'back') pauseMenu.settings = false;
        }
        for (let k = 0; !inSettings && k < _idx.length; k++) {
            const i = _idx[k];
            const s = P[i];
            if (!s) continue;
            const my = s.moveY || 0;
            const up = my < -0.5,
                down = my > 0.5;
            if (up && !_prevUp[i]) step -= 1;
            if (down && !_prevDown[i]) step += 1;
            _prevUp[i] = up;
            _prevDown[i] = down;
            if (s.leftPressed) step -= 1;
            if (s.rightPressed) step += 1;
            if (s.confirmPressed) confirm = true;
        }

        if (step) {
            const n = items(game).length;
            pauseMenu.sel = (((pauseMenu.sel + step) % n) + n) % n;
        }
        const hov = inSettings ? -1 : hoverMovedIdx(game, 'pause');
        if (hov >= 0) pauseMenu.sel = hov;
        const click = inSettings ? -1 : clickIdx(game, 'pause');
        if (click >= 0) {
            pauseMenu.sel = click;
            confirm = true;
        }

        consumeClick(game);








        for (let k = 0; k < _idx.length; k++) {
            const s = P[_idx[k]];
            if (!s) continue;
            s.confirmPressed = false;
            s.leftPressed = false;
            s.rightPressed = false;
        }




        if (isOnline(game)) {
            for (let k = 0; k < _idx.length; k++) {
                const s = P[_idx[k]];
                if (!s) continue;
                s.moveX = 0;
                s.moveY = 0;
                s.jumpPressed = false;
                s.jumpHeld = false;
                s.shootPressed = false;
                s.shootHeld = false;
                s.blockPressed = false;
                s.crouchHeld = false;


                s.crouchPressed = false;
                s.dashPressed = false;
                s.grapplePressed = false;
                s.grappleHeld = false;
            }
        }

        if (confirm) {
            if (pauseMenu.sel === RESUME) pauseMenu.close(game);
            else if (pauseMenu.sel === SETTINGS) {
                pauseMenu.settings = true;
                settingsScreen.enter(game);
            } else exitToMenu(game);
        }
    },

    render(game, ctx) {
        if (!pauseMenu.active) return;


        const pk = surfacePk(game, ctx);
        const W = (game.view && game.view.w) || 1920;
        const H = (game.view && game.view.h) || 1080;
        const online = isOnline(game);

        if (pauseMenu.settings) {
            try {
                settingsScreen.render(game, ctx);
            } catch (e) {}
            return;
        }

        ctx.save();
        ctx.setTransform(pk, 0, 0, pk, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';








        const overPick = game.state === 'cardPick';
        ctx.fillStyle = overPick ? 'rgba(8,8,12,0.9)' : online ? 'rgba(8,8,12,0.74)' : 'rgba(8,8,12,0.84)';
        ctx.fillRect(0, 0, W, H);

        const cx = W * 0.5;
        const top = H * 0.32;

        ctx.fillStyle = BRIGHT;
        ctx.font = `${floorWeight(game, 300)} 84px ${FONT}`;
        const title = online ? t('MENU') : t('PAUSED');
        fitFont(ctx, title, W - 80, 20);
        tracked(ctx, title, cx, top, 20);

        ctx.strokeStyle = 'rgba(200,200,210,0.30)';
        ctx.lineWidth = 1.5;
        hairline(ctx, cx - 190, top + 40, cx + 190, top + 40);




        const LABELS = items(game);
        const px = floorPx(game, 34, 15);
        const track = 7;
        ctx.font = `500 ${px}px ${FONT}`;
        let wMax = 0;
        for (let i = 0; i < LABELS.length; i++) {
            const label = t(LABELS[i]);
            wMax = Math.max(wMax, trackedW(ctx, label, track));
        }
        const bw = Math.min(W - 120, Math.max(400, wMax + 2 * Math.round(px * 1.4)));
        const bh = Math.round(px * 1.8);
        const step = bh + Math.round(px * 0.5);
        const breath = 0.5 + 0.5 * Math.sin(pauseMenu.t * 3);
        let lastB = top;
        for (let i = 0; i < LABELS.length; i++) {
            const y = top + 148 + i * step;
            const by = Math.round(y - px * 0.36 - bh / 2);
            const bx = Math.round(cx - bw / 2);
            const on = i === pauseMenu.sel;
            rrect(ctx, bx, by, bw, bh, 12);
            ctx.fillStyle = on ? 'rgba(232,232,240,0.16)' : 'rgba(10,10,16,0.8)';
            ctx.fill();
            ctx.lineWidth = on ? 2 : 1.5;
            ctx.strokeStyle = on ? `rgba(232,232,240,${0.7 + 0.25 * breath})` : 'rgba(200,200,210,0.42)';
            ctx.stroke();
            ctx.fillStyle = on ? BRIGHT : 'rgba(214,214,224,0.9)';
            ctx.font = `${on ? 500 : 400} ${px}px ${FONT}`;
            const label = t(LABELS[i]);
            fitFont(ctx, label, bw - 2 * Math.round(px * 0.8), track);
            tracked(ctx, label, cx, y, track);
            addHit('pause', i, bx, by, bw, bh);
            lastB = by + bh;
        }
        ctx.globalAlpha = 1;


        const line = online ? hintFor('pausePlay') : hintFor('pause');
        hint(ctx, W, lastB + 58, line, pauseMenu.t);

        ctx.restore();
    },
};
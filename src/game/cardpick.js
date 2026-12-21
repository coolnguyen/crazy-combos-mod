/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













import {
    drawHand,
    cardAllowed,
    curseInPlay,
    CARDS
} from '../combat/cards.js';
import {
    applyPicked,
    facesOf,
    CLOVER_WEIGHT,
    trayIds
} from './cardresolve.js';
import {
    localAiPick,
    comboReason
} from '../combat/archetypes.js';
import {
    introMatchOf,
    introHand,
    SUGGESTION_LINE
} from './intro.js';
import {
    mapDefAt
} from './maps.js';
import {
    hintFor
} from './hints.js';
import {
    actionLabel,
    isDefault
} from '../core/bindings.js';
import {
    preloadCardArt,
    cardImage
} from '../render/cardimg.js';
import {
    applyCard
} from '../combat/stats.js';
import {
    clamp,
    lerp,
    mulberry32
} from '../shared.js';
import {
    addHit,
    addKeep,
    clickIdx,
    hoverIdx,
    hoverMovedIdx,
    frameView
} from './pointer.js';
import {
    isTouch,
    uiCompact
} from './device.js';
import {
    padActive,
    glyph
} from '../core/pad.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    track
} from '../analytics.js';
import {
    t as tr,
    tBreaks as trBreaks,
    upper,
    N_,
    currentLang
} from '../i18n.js';
import {
    cardStatsOn,
    toggleCardStats
} from './cardtext.js';
import {
    floorPx,
    cssScale,
    splitName,
    pxOf,
    hint as keysPanel,
    controlPairs,
    controlsBox,
    atRealScale,
    readingK
} from './uitheme.js';
import {
    getProgress
} from './progression.js';
import {
    isPickEnemy,
    peDealOpts,
    ltmOfGame
} from './ltm.js';
import {
    drawRaritySeal,
    drawLineEmblem,
    drawCardBack,
    backArt
} from './cardback.js';








export const pickHooks = {
    person: null,
    drawAdd: null,
    addW: null
};

const TEAM = ['#ff5a36', '#3aa0ff'];
const TEAM_RGB = ['255,90,54', '58,160,255'];
const INK = '#c8c8cd';
const GOOD = '#63d08a';
const GOOD_RGB = '99,208,138';
const BAD = '#e2564a';
const BAD_RGB = '226,86,74';



const RARITY_RGB = {
    common: '204,204,216',
    uncommon: '58,160,255',
    rare: '255,90,212'
};
const RARITY_EDGE = {
    common: 0,
    uncommon: 0.34,
    rare: 0.52,
};
const RARITY_BORDER = {
    common: 0.17,
    uncommon: 0.38,
    rare: 0.44,
};
const RARITY_PLATE = {
    common: 0,
    uncommon: 0.026,
    rare: 0.036,
};
const RARITY_INSET = {
    common: 0.13,
    uncommon: 0.34,
    rare: 0.42,
};

const CARD_W = 252;
const CARD_H = 408;
const CARD_GAP = 34;
const HAND_SIDE = 150;



const TIGHT_GAP = 16,
    TIGHT_SIDE = 64,
    TIGHT_LIFT = 28;

const SMALL_LIFT = 36;
const CARD_R = 20;
const GRID_COLS = 9;
const GRID_ROW_GAP = 46;
const GRID_MIN = 13;
const RAND_DUR = 1.7;
const LOCK_IN = 0.18;



const TOUCH_LOCK_IN = 0.40;


const THUMB_W = 300;
const THUMB_H = 220;
const THUMB_MIN_H = 150;
const FLOURISH = 0.4;
const HOLD = 1.0;
const FLY = 0.45;
const PICK_END = FLOURISH + HOLD + FLY;




const HOVER_SEND = 1 / 12;
const GHOST_FIRST = [0.7, 1.5];
const GHOST_DWELL = [0.35, 1.5];
const GHOST_SKIM = 0.18;
const GHOST_STEP = [0.15, 0.3];
const GHOST_HOVER = [0.45, 1.3];
const GHOST_HOVER_LATE = [0.2, 0.4];
const GHOST_LATE = 3.5;
const ghostHover = (pk) => rnd(pk.t > GHOST_LATE ? GHOST_HOVER_LATE : GHOST_HOVER);
const rnd = (a) => a[0] + Math.random() * (a[1] - a[0]);




export const ROLL_DUR = 1.2;
export const ROLL_HOLD = 0.45;
export const pickEnd = (pk) => FLOURISH + (pk && pk.hold > 0 ? pk.hold : HOLD) + FLY +
    (pk && pk.roll ? ROLL_DUR + ROLL_HOLD : 0);

export const PICK_TIMING = {
    FLOURISH,
    HOLD,
    FLY,
    END: PICK_END,
    ROLL_DUR,
    ROLL_HOLD
};


const AI_TIMEOUT = 3.0;
const AI_WALK = 0.25;
const AI_LOCK = 0.6;
const AI_GAP = 22;
const TRAY_GAP = 12;


export const TRAY_TOP = 26,
    TRAY_ROW_H = 38;

function trayReach(rows) {
    return rows > 0 ? TRAY_TOP + rows * TRAY_ROW_H : 0;
}
const SUGGEST_RGB = '255,209,102';


let aiSeq = 0;


const DEAL_DUR = 0.35;
const DEAL_STAGGER = 0.055;
const SEL_OMEGA = 17;
const SHINE_CYCLE = 3.5;
const SHINE_TRAVEL = 1.15;
const TILT = 0.052;


const M = 22;
const PLATE_Y = 20,
    PLATE_H = 152;
const NAME_Y = 208;
const NAME_MAX_W = 208;


function measureTracked(ctx, text, tracking) {
    const chars = glyphs(text);
    let total = 0;
    for (let i = 0; i < chars.length; i++) total += charW(ctx, chars[i]) + tracking;
    return chars.length ? total - tracking : 0;
}



function fitTracked(ctx, text, tracking, maxW, weight, size, min = 9) {
    let px = size;
    ctx.font = font(weight, px);
    while (px > min && measureTracked(ctx, text, tracking) > maxW) {
        px -= 1;
        ctx.font = font(weight, px);
    }
    return px;
}

const RULE_Y = 222;

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const font = (weight, size) => `${weight} ${size}px ${FONT}`;












export function startPick(game, playerIndex, count = 5, rng = null, seed = 0, opts = null) {
    const player = game.players && game.players[playerIndex];



    const extra = opts && Array.isArray(opts.extra) && opts.extra.length ? opts.extra : null;
    const target = dealtFor(game, playerIndex, player);
    const dealTo = extra ? shadowWith(target, extra) : target;
    const self = extra && target === player ? dealTo : player;

    const intro = introPick(game, playerIndex, self, count, rng);
    const cursor = intro ? intro.cursor : 0;
    game.pick = {
        player: playerIndex,
        playerIndex,
        hand: intro ? intro.hand : buildHand(game, dealTo, count, rng),
        cursor,
        done: false,
        suggest: intro ? intro.suggest : null,
        ai: null,



        seed: seed >>> 0,
        roll: null,

        locked: false,
        flourishT: 0,
        lockT: isTouch() ? TOUCH_LOCK_IN : LOCK_IN,
        t: 0,
        selT: cursor,
        anim: null,
    };
    ensureAnim(game.pick);
    return game.pick;
}


function shadowWith(p, ids) {
    if (!p) return p;
    const sh = Object.create(p);
    sh.cards = (p.cards || []).concat(ids);
    return sh;
}







function dealtFor(game, pi, player) {
    if (!isPickEnemy(game)) return player;
    const P = game.players || [];
    for (let i = 0; i < P.length; i++)
        if (i !== pi && P[i] && !P[i].vacant) return P[i];
    return player;
}








export const ROOM_PICK_SECS = 40;
export const ROOM_PICK_GRACE = 20;




export const PICK_SECS = 15;
const PICK_WARN = 10;



export const MIN_SCREEN = 5.0;

const FLOOR = (typeof process !== 'undefined' && process.env && process.env.BLOB_PICK_FLOOR !== undefined) ?
    Math.max(0, Number(process.env.BLOB_PICK_FLOOR) || 0) : MIN_SCREEN;





export const HIDDEN_PICK_SECS = 3;
const HIDDEN_HOLD = 0.05;


export function hiddenSecs(game) {
    if (!game || !game.tabHidden || !(game.hiddenAt > 0)) return 0;
    const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    return Math.max(0, (now - game.hiddenAt) / 1000);
}


export function roomPickLimit(game) {
    const m = game && game.match;
    const meta = m && m.meta;
    if (!meta || !(meta.maxPlayers > 0) || meta.sandbox) return 0;
    return ROOM_PICK_SECS;
}


export function pickLimitSecs(game) {
    return roomPickLimit(game) || PICK_SECS;
}







function ownClock(game, pk) {
    if (game.state === 'tutorial') return 0;
    const net = game.online && game.net && game.net.playing ? game.net : null;
    if (net) return pk.player === net.slot && net.menu ? pickLimitSecs(game) : 0;
    return game.online ? 0 : pickLimitSecs(game);
}


export function pickClockLeft(game, pk) {
    if (!pk || pk.locked) return NaN;
    const lim = ownClock(game, pk);
    return lim ? Math.max(0, lim - (pk.ownT || 0)) : NaN;
}


function holdFor(game, pk) {
    if (game.state === 'tutorial') return HOLD;
    const roll = pk.roll ? ROLL_DUR + ROLL_HOLD : 0;
    return Math.max(HOLD, FLOOR - (pk.lockAt || 0) - FLOURISH - roll - FLY);
}
const holdOf = (pk) => (pk && pk.hold > 0 ? pk.hold : HOLD);

export function updatePick(game) {
    const pk = game.pick;
    if (!pk || pk.done) return;

    const rdt = (game.time && game.time.realDt) || 0;
    pk.t += rdt;
    if (pk.handDue && !(pk.t < HAND_WAIT)) pk.handDue = false;
    if (pk.lockT > 0) pk.lockT -= rdt;

    pk.remoteView = !!(game.online && game.net && game.net.playing && pk.player !== game.net.slot);
    stepAnim(pk, rdt);





    if (!pk.locked && pk.lockT <= 0 && textToggleOn(game, pk)) {
        const side = clickIdx(game, 'cardtext');
        if (tabKey(game) || side === 2) toggleCardStats();
        else if (side >= 0 && (side === 1) !== cardStatsOn()) toggleCardStats();
    }

    if (pk.locked) {


        if (!(pk.hold > 0)) {
            pk.lockAt = pk.t;
            pk.hold = game.tabHidden ? HIDDEN_HOLD : holdFor(game, pk);
        }
        pk.flourishT += rdt;
        if (pk.roll) pk.roll.t += rdt;
        if (pk.flourishT >= pickEnd(pk)) pk.done = true;
        pk.selT = lerp(pk.selT, pk.cursor, 1 - Math.pow(0.0008, rdt));
        return;
    }

    const inp = game.input && game.input.players && game.input.players[pk.player];
    const n = pk.hand.length;


    const vs = game.versus;
    const sp = game.spin;
    const held = !!(vs && vs.active && vs.t < vs.dur - 0.18) || !!(sp && !sp.done);
    const online = !!(game.online && game.net && game.net.playing);
    const remote = online && pk.player !== game.net.slot;



    if (remote && game.net.menu) {


        if (pk.pendingLock && game.tabHidden) {
            lockPending(pk);
            return;
        }
        stepGhost(pk, rdt, n, held);
        pk.selT = lerp(pk.selT, pk.cursor, 1 - Math.pow(0.0008, rdt));
        return;
    }



    const clientSim = !game.online || !!(game.net && game.net.menu);
    if (game.mods && game.mods.randomcards && clientSim && !remote) {
        if (pk.lockT <= 0 && n > 0 && !held) {
            const r = pk.rand || (pk.rand = {
                t: 0,
                next: 0,
                target: (Math.random() * n) | 0
            });
            r.t += rdt;
            if (r.t >= RAND_DUR) {
                pk.cursor = clamp(r.target, 0, n - 1);
                lockCard(game, pk);
            } else if (r.t >= r.next && n > 1) {
                pk.cursor = (pk.cursor + 1 + ((Math.random() * (n - 1)) | 0)) % n;
                r.next = r.t + 0.05 + r.t * r.t * 0.07;
            }
        }
        if (online && !pk.locked && !pk.pa) sendHover(game, pk, rdt);
        pk.selT = lerp(pk.selT, pk.cursor, 1 - Math.pow(0.0008, rdt));
        return;
    }





    const limit = ownClock(game, pk);
    if (limit && !held && !(pk.ai && pk.ai.state === 'chosen')) {
        pk.ownT = (pk.ownT || 0) + rdt;
        if ((pk.ownT >= limit || hiddenSecs(game) >= HIDDEN_PICK_SECS) && n > 0) {
            autoPick(game, pk);

            if (!pk.ai || game.tabHidden) {
                if (pk.ai) pk.cursor = pk.ai.idx;
                lockCard(game, pk);
                pk.selT = lerp(pk.selT, pk.cursor, 1 - Math.pow(0.0008, rdt));
                return;
            }
        }
    }

    if (inp && pk.lockT <= 0 && n > 0 && !held) {


        const aiDriving = !!(pk.ai && pk.ai.state === 'chosen');
        if (!aiDriving) {
            if (inp.leftPressed) pk.cursor = clamp(pk.cursor - 1, 0, n - 1);
            if (inp.rightPressed) pk.cursor = clamp(pk.cursor + 1, 0, n - 1);
        }

        const cols = gridCols(n);
        if (cols < n) {
            const y = inp.moveY || 0;
            if (Math.abs(y) > 0.5 && !pk.yHeld && !aiDriving) {
                const next = pk.cursor + (y > 0 ? cols : -cols);
                if (next >= 0 && next < n) pk.cursor = next;
                else if (y > 0 && Math.floor(pk.cursor / cols) < Math.floor((n - 1) / cols)) pk.cursor = n - 1;
            }
            pk.yHeld = Math.abs(y) > 0.5;
        }

        let confirm = inp.confirmPressed;
        let clicked = false;
        const mouseOwner = game.online && game.net && game.net.playing ?
            pk.player === game.net.slot : true;
        if (mouseOwner) {
            const hov = aiDriving ? -1 : hoverMovedIdx(game, 'card');
            if (hov >= 0 && hov < n) pk.cursor = hov;
            const click = clickIdx(game, 'card');
            if (click >= 0 && click < n) {
                pk.cursor = click;
                confirm = true;
                clicked = true;
            }



            if (!aiDriving && !clicked) rowBrowse(game, pk, n);
        }
        if (confirm) {



            if (aiDriving && !clicked) pk.cursor = pk.ai.idx;
            else pk.ai = null;
            lockCard(game, pk);
        } else if (!pk.ai && clientSim && aiEligible(game, pk) &&
            (aiKey(game) || (mouseOwner && clickIdx(game, 'aipick') === 0))) {
            pressAiPick(game, pk);
        }
    }

    if (pk.ai && !pk.locked) stepAiPick(game, pk, rdt);

    if (online && !remote && !pk.locked && !pk.pa) sendHover(game, pk, rdt);


    pk.selT = lerp(pk.selT, pk.cursor, 1 - Math.pow(0.0008, rdt));
}






export {
    applyPicked,
    cardTargets
}
from './cardresolve.js';










export function showResolved(pk, idx, offered, res, swap = null) {
    if (!pk || !offered) return res;
    const i = idx | 0;
    const final = (res && res.card) || offered;
    if (res && res.faces) {


        if (swap) revealInto(pk, i, offered);
        pk.roll = {
            idx: i,
            from: offered.id,
            faces: res.faces.slice(),
            landed: final.id,
            t: 0,
            dur: ROLL_DUR,
        };
        return res;
    }
    if (final !== offered || swap) revealInto(pk, i, final);
    return res;
}


function autoPick(game, pk) {
    pk.ai = null;
    if (isPickEnemy(game)) return;
    const ids = pk.hand.map((c) => c && c.id).filter(Boolean);
    const mine = idsOf((game.players || [])[pk.player]);
    let id = null;
    try {
        id = localAiPick(ids, mine, rarityOf);
    } catch (e) {
        id = null;
    }
    if (!id) return;
    aiChoose(pk, ++aiSeq, id, 'auto', null, mine);
    if (pk.ai) pk.ai.auto = true;
}








export function autoCardFor(game, slot, count, seed, extra = null) {
    const player = game && game.players && game.players[slot];
    if (!player) return null;
    const ex = Array.isArray(extra) && extra.length ? extra : null;
    const target = dealtFor(game, slot, player);
    const dealTo = ex ? shadowWith(target, ex) : target;
    let hand = [];
    try {
        hand = buildHand(game, dealTo, count, mulberry32(seed >>> 0)).filter(Boolean);
    } catch (e) {
        hand = [];
    }
    if (!hand.length) return null;
    if (isPickEnemy(game)) return hand[0];
    const self = ex && target === player ? dealTo : player;
    let id = null;
    try {
        id = localAiPick(hand.map((c) => c.id), idsOf(self), rarityOf);
    } catch (e) {
        id = null;
    }
    return (id && hand.find((c) => c.id === id)) || hand[0];
}


function lockCard(game, pk) {
    const card = pk.hand[pk.cursor];
    const p = game.players && game.players[pk.player];
    if (card && p) {





        if (!pk.pa) showResolved(pk, pk.cursor, card, applyPicked(game, p, card, pk));



        const tut = game.state === 'tutorial';
        if (!tut && (!game.online || !game.net || pk.player === game.net.slot)) {

            const ev = {
                card: card.id,
                rarity: card.rarity || '',
                of: pk.hand.filter(Boolean).map((c) => c.id).join(',')
            };



            if (pk.ai && pk.ai.state === 'chosen' && pk.ai.id === card.id) ev[pk.ai.auto ? 'auto' : 'ai'] = 1;
            if (pk.suggest && pk.suggest.id === card.id) ev.sug = 1;
            if (cardStatsOn()) ev.st = 1;
            ev.secs = Math.round((pk.t || 0) * 10) / 10;


            const ltm = ltmOfGame(game);
            if (ltm) {
                ev.ltm = ltm;
                if (ltm === 'pickenemy') {
                    const to = dealtFor(game, pk.player, p);
                    ev.to = Math.max(0, (game.players || []).indexOf(to));
                    if (card.curse) ev.curse = 1;
                }
            }
            track('pick', ev);
        }
        if (pk.pa) {
            if (pk.paLock) pk.paLock(card);
        } else if (game.online && game.net && game.net.playing && pk.player === game.net.slot) {


            game.net.send({
                k: 'pick',
                cardId: card.id
            });
        }
    }
    pk.locked = true;
    pk.flourishT = 0;
}


function sendHover(game, pk, rdt) {
    const hv = pk.hover || (pk.hover = {
        sent: -1,
        t: HOVER_SEND
    });
    hv.t += rdt;
    if (pk.cursor === hv.sent || hv.t < HOVER_SEND) return;
    hv.sent = pk.cursor;
    hv.t = 0;
    try {
        game.net.send({
            k: 'hover',
            i: pk.cursor
        });
    } catch (e) {}
}




















function aiEligible(game, pk) {
    if (!pk || game.state === 'tutorial') return false;
    const mods = game.mods;
    if (mods && mods.randomcards) return false;

    if (isPickEnemy(game)) return false;
    const net = game.online && game.net && game.net.playing ? game.net : null;
    return net ? pk.player === net.slot : true;
}












function aiKey(game) {
    const inp = game.input;
    const typed = inp && Array.isArray(inp.typedFrame) ? inp.typedFrame : [];
    const codes = inp && Array.isArray(inp.codesFrame) ? inp.codesFrame : [];
    if (!typed.length && !codes.length) return false;
    if ((game.pauseMenu && game.pauseMenu.active) || game.textEntry) return false;
    if (typed.indexOf('r') >= 0 || typed.indexOf('R') >= 0) return true;
    return codes.some((c) => c && c.code === 'KeyR' && !/^[a-z]$/i.test(c.key || ''));
}





function textToggleOn(game, pk) {
    return !!pk && game.state !== 'tutorial';
}


function tabKey(game) {
    const inp = game.input;
    const typed = inp && Array.isArray(inp.typedFrame) ? inp.typedFrame : [];
    if (!typed.length) return false;
    if ((game.pauseMenu && game.pauseMenu.active) || game.textEntry) return false;
    return typed.indexOf('Tab') >= 0;
}


function idsOf(p) {
    const out = [];
    for (const c of (p && p.cards) || []) {
        const id = c && typeof c === 'object' ? c.id : c;
        if (typeof id === 'string' && id) out.push(id);
    }
    return out.slice(-40);
}


function foeOf(game, pi) {
    const P = game.players || [];
    const pts = (game.match && game.match.points) || [];
    let best = -1;
    for (let i = 0; i < P.length; i++) {
        if (i === pi || !P[i]) continue;
        if (best < 0 || (pts[i] | 0) > (pts[best] | 0)) best = i;
    }
    return best;
}








function pressAiPick(game, pk) {
    const token = ++aiSeq;
    if (pk.suggest && pk.hand.some((c) => c && c.id === pk.suggest.id)) {
        aiChoose(pk, token, pk.suggest.id, 'suggest', pk.suggest.why, null);
        return;
    }

    pk.ai = {
        state: 'thinking',
        t: 0,
        token
    };
    const net = game.net;
    if (!net || typeof net.aiPick !== 'function') {
        aiAnswer(game, pk, token, null);
        return;
    }
    const P = game.players || [];
    const fi = foeOf(game, pk.player);
    const m = game.match;
    const pts = (m && m.points) || [];
    const def = m && mapDefAt(game, m.mapIndex);
    const payload = {
        hand: pk.hand.map((c) => c && c.id).filter(Boolean),
        mine: idsOf(P[pk.player]),
        foe: fi >= 0 ? idsOf(P[fi]) : [],
        map: (def && def.name) || '',
        pts: [pts[pk.player] | 0, fi >= 0 ? pts[fi] | 0 : 0],
    };

    const mw = P[pk.player] && P[pk.player].wear,
        fw = fi >= 0 && P[fi] ? P[fi].wear : null;
    if (mw) payload.wt = mw.join('');
    if (fw) payload.fwt = fw.join('');
    try {
        net.aiPick(payload, (res) => aiAnswer(game, pk, token, res));
    } catch (e) {
        aiAnswer(game, pk, token, null);
    }
}


function aiAnswer(game, pk, token, res) {
    const ai = pk.ai;


    if (game.pick !== pk || pk.locked || pk.done || !ai || ai.token !== token || ai.state !== 'thinking') return;
    const ids = pk.hand.map((c) => c && c.id);
    let id = res && typeof res.id === 'string' && ids.indexOf(res.id) >= 0 ? res.id : null;
    const via = id ? String(res.via || 'jev') : 'local';
    const mine = idsOf((game.players || [])[pk.player]);
    if (!id) id = localAiPick(ids.filter(Boolean), mine, rarityOf);
    if (!id) {
        pk.ai = null;
        return;
    }
    aiChoose(pk, token, id, via, null, mine);
}






function aiChoose(pk, token, id, via, why, mine) {
    const idx = pk.hand.findIndex((c) => c && c.id === id);
    if (idx < 0) {
        pk.ai = null;
        return;
    }
    const cols = gridCols(pk.hand.length);
    const cur = pk.cursor | 0;
    const steps = Math.abs(Math.floor(idx / cols) - Math.floor(cur / cols)) + Math.abs((idx % cols) - (cur % cols));
    const step = AI_WALK / Math.max(1, steps);
    pk.ai = {
        state: 'chosen',
        t: 0,
        token,
        id,
        idx,
        via,
        why,
        mine: mine || [],
        step,
        next: step
    };
}


function stepAiPick(game, pk, rdt) {
    const ai = pk.ai;
    ai.t += rdt;
    if (ai.state === 'thinking') {
        if (ai.t >= AI_TIMEOUT) aiAnswer(game, pk, ai.token, null);
        return;
    }
    const n = pk.hand.length;

    while (pk.cursor !== ai.idx && ai.t >= ai.next) {
        const cols = gridCols(n);
        const cur = pk.cursor;
        const rowC = Math.floor(cur / cols),
            rowT = Math.floor(ai.idx / cols);
        if (rowC !== rowT) pk.cursor = clamp(cur + (rowT > rowC ? cols : -cols), 0, n - 1);
        else pk.cursor = cur + (ai.idx > cur ? 1 : -1);
        ai.next += ai.step;
    }
    if (ai.t >= AI_LOCK) {
        pk.cursor = ai.idx;
        lockCard(game, pk);
    }
}





export function remoteHover(pk, i) {
    if (!pk || pk.done || pk.locked || pk.pendingLock) return false;
    const n = pk.hand.length;
    if (!(i >= 0 && i < n)) return false;
    pk.liveHover = true;
    pk.cursor = i | 0;
    return true;
}










export const HAND_WAIT = 0.6;
export const HAND_IDS_MAX = 24;

export const SHARE_HAND = (() => {
    try {
        return typeof location === 'undefined' || new URLSearchParams(location.search).get('hd') !== '0';
    } catch (e) {
        return true;
    }
})();







export function shareHand(game, pk) {
    const net = game && game.online && game.net && game.net.playing ? game.net : null;
    if (!SHARE_HAND || !net || !pk || pk.pa || !Array.isArray(pk.hand)) return;
    if (pk.player === net.slot) {
        const ids = [];
        for (const c of pk.hand)
            if (c && c.id) ids.push(c.id);
        if (!ids.length || ids.length > HAND_IDS_MAX) return;
        try {
            net.send({
                k: 'hand',
                seed: pk.seed >>> 0,
                ids
            });
        } catch (e) {}
        return;
    }
    if (takeHand(game, pk)) return;
    pk.handDue = typeof net.says === 'function' && !!net.says(pk.player, 'hd');
}







export function takeHand(game, pk) {
    const net = game && game.net;
    const h = SHARE_HAND && net && net.sentHand;
    if (!h || !pk || pk.pa || pk.locked || pk.done || pk.pendingLock) return false;
    if (!game.online || !net.playing || pk.player === net.slot) return false;
    if (h.s !== pk.player || h.seed !== (pk.seed >>> 0)) return false;
    pk.handDue = false;
    const hand = [];
    for (const id of h.ids) {
        const c = cardById(id);
        if (c && hand.indexOf(c) < 0) hand.push(c);
    }
    if (!hand.length) return false;
    if (hand.length === pk.hand.length && hand.every((c, i) => c === pk.hand[i])) return true;
    pk.hand = hand;
    pk.cursor = Math.min(pk.cursor | 0, hand.length - 1);
    pk.selT = pk.cursor;
    const an = pk.anim;
    if (an && an.n === hand.length) {
        an.dealT = 0;
        for (const cs of an.cards) cs.face = null;
    } else {
        pk.anim = null;
    }
    return true;
}






export function revealInto(pk, idx, card) {
    pk.revealFrom = pk.hand[idx];
    pk.revealCs = null;
    pk.hand[idx] = card;
    const an = pk.anim;
    const cs = an && an.cards && an.cards[idx];
    if (cs) cs.face = null;
}









export function deferLock(pk, idx, swapCard = null, offered = null, res = null) {
    if (!pk || pk.done || pk.locked || pk.pendingLock) return;
    pk.pendingLock = {
        idx: idx | 0,
        swap: swapCard,
        arrived: false,
        offered,
        res
    };
    const g = newGhost(pk);
    g.next = Math.min(g.next, g.t + rnd(GHOST_STEP));
}

function newGhost(pk) {
    return pk.ghost || (pk.ghost = {
        t: 0,
        next: rnd(GHOST_FIRST),
        dir: Math.random() < 0.5 ? -1 : 1
    });
}


function lockPending(pk) {
    const tgt = pk.pendingLock;
    if (!tgt) return;
    pk.cursor = tgt.idx;
    showResolved(pk, tgt.idx, tgt.offered || pk.hand[tgt.idx], tgt.res, tgt.swap);
    pk.pendingLock = null;
    pk.locked = true;
    pk.flourishT = 0;
}


function stepGhost(pk, rdt, n, held) {
    const g = newGhost(pk);
    g.t += rdt;
    if (n <= 0 || pk.locked) return;
    const cols = gridCols(n);
    const tgt = pk.pendingLock;
    if (tgt) {
        if (g.t < g.next) return;
        const cur = pk.cursor;
        if (cur !== tgt.idx) {

            const rowC = Math.floor(cur / cols),
                rowT = Math.floor(tgt.idx / cols);
            if (rowC !== rowT) pk.cursor = clamp(cur + (rowT > rowC ? cols : -cols), 0, n - 1);
            else pk.cursor = cur + (tgt.idx > cur ? 1 : -1);

            const there = pk.cursor === tgt.idx;
            if (there) tgt.arrived = true;
            g.next = g.t + (there ? ghostHover(pk) : rnd(GHOST_STEP));
            return;
        }
        if (!tgt.arrived) {
            tgt.arrived = true;
            g.next = g.t + ghostHover(pk);
            return;
        }
        lockPending(pk);
        return;
    }
    if (pk.liveHover || held || g.t < g.next || n < 2) return;

    if (Math.random() < 0.3) g.dir = -g.dir;
    const step = cols < n && Math.random() < 0.3 ? cols : 1;
    let next = pk.cursor + g.dir * step;
    if (next < 0 || next >= n) {
        g.dir = -g.dir;
        next = pk.cursor + g.dir * step;
    }
    pk.cursor = clamp(next, 0, n - 1);
    g.next = g.t + (Math.random() < 0.2 ? GHOST_SKIM : rnd(GHOST_DWELL));
}









const aiKeyLabel = () => (padActive() ? glyph('Y') : 'R');
const tabKeyLabel = () => (padActive() ? glyph('X') : 'TAB');
const padA = (s) => String(s).split('Ⓐ').join(glyph('A'));

function pickHint(p, grid) {
    const nav = grid ? ['left', 'right', 'up', 'down'] : ['left', 'right'];
    if (isDefault(p, [...nav, 'select']) || (p === 0 && isTouch())) {
        if (p === 0) return hintFor(grid ? 'pickGrid' : 'pick');
        return padA(grid ? tr('◀ ▶ ▲ ▼  BROWSE     ENTER / Ⓐ  TAKE') : tr('◀ ▶  BROWSE     ENTER / Ⓐ  TAKE'));
    }
    const k = (a) => actionLabel(p, a) || '—';
    const keys = nav.map(k).join(' ');
    return p === 0 ?
        tr('{keys} OR MOUSE  BROWSE     {ok} / CLICK  TAKE', {
            keys,
            ok: k('select')
        }) :
        padA(tr('{keys}  BROWSE     {ok} / Ⓐ  TAKE', {
            keys,
            ok: k('select')
        }));
}

export {
    pickHint as _pickHint
};









const KF = {
    key: '',
    v: 0
};

function keysFoot(ctx, game, pk, W, H, hintPx) {
    const net = game.online && game.net && game.net.playing ? game.net : null;
    if (net && pk.player !== net.slot) return 0;
    return keysFootP(ctx, game, !net && pk.player === 1 ? 1 : 0, W, hintPx);
}


function keysFootP(ctx, game, p, W, hintPx) {
    const a = pickHint(p, false),
        b = pickHint(p, true);
    const F = frameView();
    const key = a + '|' + b + '|' + W + '|' + F.css + '|' + hintPx;
    if (KF.key === key) return KF.v;
    let v = 0;
    for (const s of [a, b]) {
        const box = controlsBox(ctx, s, W - 60, hintPx);
        if (box) v = Math.max(v, 8 + box.gap + box.up);
    }
    KF.key = key;
    KF.v = Math.ceil(v);
    return KF.v;
}


export function renderPick(game, ctx) {
    return atRealScale(() => renderPickAt(game, ctx));
}

function renderPickAt(game, ctx) {
    const pk = game.pick;
    if (!pk) return;




    const VW = (game.view && game.view.w) || 1920;
    const W = VW;


    const VH = (game.view && game.view.h) || 1080;
    const H = pickViewH(game);

    const picker = game.players && game.players[pk.player];
    const colour = (picker && picker.colour) || TEAM[pk.player] || INK;
    const teamRGB = (picker && picker.colour && hexToRgbStr(picker.colour)) ||
        TEAM_RGB[pk.player] || '204,204,216';
    const f = pk.locked ? clamp(pk.flourishT / FLOURISH, 0, 1) : 0;
    const fe = 1 - Math.pow(1 - f, 3);

    const an = ensureAnim(pk);
    const g = ensureGrads(an, ctx, teamRGB, VH);



    const titlePx = floorPx(game, 38, 16);
    const subPx = floorPx(game, 17, 12);
    const hintPx = floorPx(game, 17, 12);

    const tight = uiCompact();
    const bannerY0 = bannerYOf(H, tight, cssScale(game));
    const subY = bannerY0 + Math.max(34, Math.round(subPx * 1.3));



    const sugCard = pk.suggest ? cardById(pk.suggest.id) : null;
    const sub = pk.sub ? tr(pk.sub) : pickSubtitle(game, pk, !sugCard);
    const goldPx = floorPx(game, 24, 13);
    const whyPx = floorPx(game, 17, 11);
    const tagPx = floorPx(game, 13, 9);
    let sugY = 0,
        whyY = 0,
        head = 0;

    if (sugCard)({
        sugY,
        whyY,
        head
    } = sugLines(game, sub ? subY : bannerY0, pickSize(ctx, game, W, H, tight).s));


    const aiOn = aiEligible(game, pk);
    const btnPx = floorPx(game, 19, 12);
    const btnH = Math.round(btnPx * 2.1);



    if (pk.watchAdd === undefined) pk.watchAdd = !aiOn && !!(pickHooks.person && pickHooks.person(game, pk));
    const watchAdd = !!pk.watchAdd;



    const aiW = aiBtnMetrics(ctx, btnPx).bw;
    let midW = aiOn ? aiW : 0;
    if (watchAdd) {
        try {
            midW = Math.max(aiW, (pickHooks.addW && pickHooks.addW(ctx, btnH, btnPx, aiW)) || 0);
        } catch (e) {
            midW = aiW;
        }
    }
    const tg = textToggleOn(game, pk) ? placeToggle(ctx, game, W, btnPx, btnH, midW) : null;



    const cap = aiCaption(game, H);
    const capFoot = AI_GAP + btnH + cap.d2 - (cap.maxY - hintLineY(H));

    const rowFoot = AI_GAP + btnH + Math.max(12 + Math.round(hintPx * 0.8), keysFoot(ctx, game, pk, W, H, hintPx));
    const lift = tg ? tg.lift : 0;
    const foot = aiOn ? Math.max(rowFoot, capFoot) + lift : watchAdd ? rowFoot + lift : tg ? rowFoot : 0;

    if ((aiOn || tg || watchAdd) && !head) head = Math.round((sub ? subY + subPx * 0.35 : bannerY0 + titlePx * 0.3) + 10);


    const nHand = pk.hand.length;
    const grid = nHand >= GRID_MIN;
    const Z = pickSize(ctx, game, W, H, tight);
    const lay = (hd) => (grid ?
        layout(W, H, nHand, pk.maxScale || readScale(game), subY + 26, hd, foot, tight, cssScale(game)) :
        rowLayout(W, H, nHand, Z, tight, hd));
    let L = lay(head);






    if (grid) {
        const pad = (CARD_W * 0.18 + 8) * L.s;
        const tf = trayFoot(game, L.x0 - pad, L.x0 + (L.cols - 1) * L.step + CARD_W * L.s + pad);
        if (tf > (pk.trayHead || 0)) pk.trayHead = tf;
        const th = pk.trayHead || 0;
        if (th > head && L.cy - ROW_UP * L.s < th) L = lay(th);
    }

    if (L.scrolls) {
        an.sc = an.sc || {};
        Object.assign(an.sc, {
            step: L.step,
            cw: CARD_W * L.s,
            rowW: L.rowW,
            m0: L.m0,
            m1: L.m1,
            W
        });
        if (!(an.hx === an.hx) || an.hxN !== nHand) {
            an.hx = an.hxT = rowTarget(an.sc, clamp(pk.cursor | 0, 0, nHand - 1), NaN);
            an.hxN = nHand;
        }
        L.x0 = an.hx;
    } else {
        an.sc = null;
        an.hx = NaN;
    }
    an.cols = L.cols;
    an.rows = L.rows;
    an.visRows = L.visRows;
    an.s = L.s;
    an.cy = L.cy;

    an.readPx = (FACE_READ_CSS * readingK()) / (L.s * cssScale(game));

    {
        const top = L.cy - (CARD_H / 2 + 40) * L.s;
        addKeep(0, top, W, L.cy + (L.visRows - 1) * L.rowStep + (CARD_H / 2) * L.s - top);
    }

    ctx.save();
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';


    ctx.fillStyle = g.veil;
    ctx.globalAlpha = 1 - 0.30 * fe;
    ctx.fillRect(0, 0, VW, VH);
    ctx.globalAlpha = 1;


    ctx.globalAlpha = 1 - fe * 0.9;
    ctx.fillStyle = colour;
    const title = pk.title ? tr(pk.title) : pickTitle(game, pk);
    fitTracked(ctx, title, 14, W - 80, 200, titlePx, Math.min(titlePx, floorPx(game, 0, 16)));
    tracked(ctx, title, W / 2, L.bannerY, 14);

    ctx.strokeStyle = `rgba(${teamRGB},0.26)`;
    ctx.lineWidth = 1;
    const bw = 190;
    ctx.beginPath();
    ctx.moveTo(W / 2 - bw - 130, L.bannerY - 12);
    ctx.lineTo(W / 2 - 130, L.bannerY - 12);
    ctx.moveTo(W / 2 + 130, L.bannerY - 12);
    ctx.lineTo(W / 2 + bw + 130, L.bannerY - 12);
    ctx.stroke();

    if (sub) {
        ctx.fillStyle = '#ffd166';
        fitTracked(ctx, sub, 7, W - 80, 400, subPx, Math.min(subPx, floorPx(game, 0, 12)));
        tracked(ctx, sub, W / 2, subY, 7);
    }

    if (sugCard) {
        const line = tr(SUGGESTION_LINE, {
            card: upper(tr(sugCard.name))
        });
        ctx.fillStyle = `rgb(${SUGGEST_RGB})`;
        fitTracked(ctx, line, 6, W - 80, 600, goldPx, Math.min(goldPx, floorPx(game, 0, 13)));
        tracked(ctx, line, W / 2, sugY, 6);
        const why = tr(pk.suggest.why);
        ctx.fillStyle = INK;
        fitTracked(ctx, why, 4, W - 80, 400, whyPx, Math.min(whyPx, floorPx(game, 0, 11)));
        tracked(ctx, why, W / 2, whyY, 4);
    }
    ctx.globalAlpha = 1;







    const remotePick = !!(game.online && game.net && game.net.playing &&
        pk.player !== game.net.slot);
    const n = pk.hand.length;

    const post = pk.locked ? pk.flourishT - FLOURISH - (pk.roll ? ROLL_DUR + ROLL_HOLD : 0) : -1;
    const hold = holdOf(pk);
    const holdT = clamp(post, 0, hold);
    const flyU = post > hold ? clamp((post - hold) / FLY, 0, 1) : 0;
    const flyE = flyU < 0.5 ? 4 * flyU * flyU * flyU : 1 - Math.pow(-2 * flyU + 2, 3) / 2;
    const order = an.order;
    order.length = 0;
    for (let i = 0; i < n; i++)
        if (i !== pk.cursor) order.push(i);
    order.push(pk.cursor);

    const lockFloor = L.hintY - Math.round(floorPx(game, 20, 12) * 0.74) - 12;
    an.held = null;
    an.ring = null;


    if (!remotePick && !pk.locked) {
        const thumbs = isTouch();
        for (let i = 0; i < n; i++) {
            const sp = slotPos(L, i, an);
            if (sp.over > 0.45) continue;
            const x = sp.x;
            let y = sp.cy - (CARD_H / 2) * L.s - 40 * L.s;
            const w = CARD_W * L.s;
            let h = CARD_H * L.s + 60 * L.s;
            if (thumbs && (x < THUMB_W || x + w > W - THUMB_W)) {
                h = Math.max(THUMB_MIN_H, Math.min(h, (H - THUMB_H) - y));
            }


            if (!grid) {
                const ceil = trayFoot(game, x, x + w);
                if (ceil > 0 && y < ceil - TRAY_GAP / 2) {
                    const y1 = ceil - TRAY_GAP / 2;
                    h -= y1 - y;
                    y = y1;
                }
            }



            if (L.scrolls && (x < -0.5 || x + w > W + 0.5)) {
                const a = Math.max(0, x),
                    b = Math.min(W, x + w);
                if (b - a > 8) addHit('cardpeek', i, a, y, b - a, h);
                continue;
            }
            addHit('card', i, x, y, w, h);
        }
    }

    for (const i of order) {
        const card = pk.hand[i];
        if (!card) continue;
        const cs = an.cards[i];
        if (!cs) continue;
        const sel = i === pk.cursor;


        const sp = slotPos(L, i, an);
        const di = L.rows === 1 ? i : Math.min(14, (i % L.cols) * 0.6 + Math.max(0, Math.floor(sp.row)) * 1.5);
        const dp = clamp((an.dealT - di * DEAL_STAGGER) / DEAL_DUR, 0, 1);
        if (dp <= 0) continue;
        const de = 1 - Math.pow(1 - dp, 3);
        const dealOff = (1 - de) * 190;


        const raise = cs.sel;
        let lift = raise * 30;
        let scale = 1 + raise * 0.06;

        let alpha = (0.85 + 0.15 * raise) * clamp(de * 1.45, 0, 1) * clamp(1 - sp.over * 1.8, 0, 1);

        if (L.scrolls) {
            const cw = CARD_W * L.s;
            const vis = clamp((Math.min(W, sp.x + cw) - Math.max(0, sp.x)) / cw, 0, 1);
            if (vis < 0.999) alpha *= 0.22 + 0.48 * vis;
        }
        let drop = 0;
        let rot = 0;
        let part = 0;


        const d = i - pk.selT;
        const ad = Math.abs(d);
        if (L.rows === 1 && ad > 0.02 && ad < 2.2) {
            const fall = clamp(1.7 - ad, 0, 1) * Math.min(ad, 1);
            rot = Math.sign(d) * TILT * fall;
            part = Math.sign(d) * 7 * fall;
        }
        if (remotePick && !pk.locked && !pk.ghost) {

            lift = Math.sin(pk.t * 2.2 - i * 0.75) * 6;
            rot = 0;
            part = 0;
        }

        if (pk.locked) {
            if (sel) {

                const o = 1 - Math.pow(1 - f, 3);
                scale = 1.06 + 0.30 * o + Math.sin(f * Math.PI * 3) * 0.045 * (1 - f);
                lift = 30 + 20 * fe + (post > 0 ? Math.sin(holdT * 2.6) * 5 : 0);
                alpha = 1;
                rot = 0;
                part = 0;
            } else {
                drop = 620 * fe * fe;
                alpha = (1 - fe) * 0.9;
                rot += cs.tumble * 0.42 * fe * fe;
                part += cs.tumble * 40 * fe;
            }
        }
        if (alpha <= 0.01) continue;

        let cx = sp.x + (CARD_W / 2) * L.s + part * L.s;
        let cy = sp.cy - (lift - dealOff - drop) * L.s;
        let k = L.s * scale;



        if (sel && !pk.locked && !grid && lift > 0) {
            const ceil = trayFoot(game, cx - (CARD_W / 2) * k, cx + (CARD_W / 2) * k);
            if (ceil > 0 && cy - (CARD_H / 2) * k < ceil - TRAY_GAP / 2) cy = ceil - TRAY_GAP / 2 + (CARD_H / 2) * k;
        }




        if (sel && pk.locked) {
            let kEnd = L.s * 1.36;
            const ceil = trayFoot(game, cx - (CARD_W / 2) * kEnd, cx + (CARD_W / 2) * kEnd);
            if (ceil > 0) {
                kEnd = Math.min(kEnd, Math.max(L.s, (lockFloor - ceil) / CARD_H));
                k = Math.min(k, Math.max(L.s, kEnd * 1.04));
                if (cy - (CARD_H / 2) * k < ceil) cy = ceil + (CARD_H / 2) * k;
            }
            an.held = {
                cx,
                cy,
                k,
                kEnd
            };
        }





        if (sel && flyU > 0 && pk.pa) {
            cy -= 90 * flyE * L.s;
            k *= 1 - 0.25 * flyE;
            alpha = 1 - flyE;
            if (alpha <= 0.01) continue;
        } else if (sel && flyU > 0) {
            const tgt = trayTarget(game, pk, VW);
            cx = lerp(cx, tgt.x + tgt.w / 2, flyE);
            cy = lerp(cy, tgt.y + tgt.h / 2, flyE) - Math.sin(flyU * Math.PI) * 70 * L.s;
            k = lerp(k, tgt.h / CARD_H, flyE);
            alpha = flyU > 0.8 ? clamp(1 - (flyU - 0.8) / 0.2, 0, 1) : 1;
            if (alpha <= 0.01) continue;
        }


        let face = card;
        let faceCs = cs;
        let flipX = 1;
        if (remotePick && pk.locked && sel && f < 0.5) {
            const u = f / 0.5;
            flipX = Math.max(0.03, Math.abs(Math.cos(u * Math.PI)));
            if (u < 0.5 && pk.revealFrom) {
                face = pk.revealFrom;
                faceCs = pk.revealCs || (pk.revealCs = {
                    face: null
                });
            }
        }


        const rf = pk.roll && pk.roll.idx === i ? rollFace(pk.roll) : null;
        if (rf) {
            face = rf.card;
            faceCs = rf.cs;
            flipX *= rf.sx;
        }


        if (raise > 0.04 && !(pk.locked && !sel) && flyE < 0.99) {
            ctx.save();
            ctx.globalAlpha = alpha * raise * 0.5 * (1 - flyE);
            ctx.translate(cx, cy + (CARD_H / 2) * k + 14 * L.s);
            ctx.scale(k * 1.35, k * 0.34);
            ctx.fillStyle = g.floor;
            ctx.fillRect(-170, -170, 340, 340);
            ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(cx, cy);
        if (rot) ctx.rotate(rot);
        ctx.scale(k * flipX, k);
        ctx.translate(-CARD_W / 2, -CARD_H / 2);
        drawCard(ctx, face, faceCs, raise, colour, teamRGB, g, an);
        if (rf && rf.flash > 0) drawRollFlash(ctx, rf);


        if (sugCard && card.id === sugCard.id && fe < 0.99) {
            ctx.globalAlpha = alpha * (1 - fe);
            drawSuggestTag(ctx, tagPx / k);
        }
        ctx.restore();
    }


    if (pk.locked && f < 0.62) {
        const k = f / 0.62;
        const ke = 1 - Math.pow(1 - k, 2);
        const cp = slotPos(L, pk.cursor, an);


        const hd = an.held;
        const cx = hd ? hd.cx : cp.x + (CARD_W / 2) * L.s;
        const cy = hd ? hd.cy : cp.cy - (30 + 20 * fe) * L.s;
        const kr = hd ? hd.kEnd : L.s * 1.36;
        const grow = 84 * ke * L.s;
        const hw = (CARD_W / 2) * kr + 14 * L.s + grow;
        const hh = (CARD_H / 2) * kr + 14 * L.s + grow;
        const clip = trayFoot(game, cx - hw - 6, cx + hw + 6);
        an.ring = {
            x0: cx - hw - 6,
            y0: Math.max(cy - hh - 6, clip ? clip - TRAY_GAP / 2 : -1e9),
            x1: cx + hw + 6,
            y1: cy + hh + 6
        };
        ctx.save();
        if (clip) {
            ctx.beginPath();
            ctx.rect(0, clip - TRAY_GAP / 2, VW, VH);
            ctx.clip();
        }

        ctx.strokeStyle = colour;
        ctx.globalAlpha = (1 - k) * 0.20;
        ctx.lineWidth = 10;
        rr(ctx, cx - hw, cy - hh, hw * 2, hh * 2, 30 * L.s);
        ctx.stroke();
        ctx.globalAlpha = (1 - k) * 0.75;
        ctx.lineWidth = 2;
        rr(ctx, cx - hw, cy - hh, hw * 2, hh * 2, 30 * L.s);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.restore();
    }


    if (L.scrolls && !pk.locked) drawRowEnds(ctx, game, L, an, W, teamRGB, remotePick);


    if (L.rows > L.visRows + 0.01) {
        const trackTop = L.top,
            trackH = L.bottom - L.top;
        const x = W - 46;
        ctx.fillStyle = 'rgba(214,214,224,0.14)';
        ctx.fillRect(x, trackTop, 3, trackH);
        const k = L.visRows / L.rows;
        const off = (an.scroll || 0) / Math.max(1e-6, L.rows - L.visRows);
        ctx.fillStyle = `rgba(${teamRGB},0.8)`;
        ctx.fillRect(x - 1, trackTop + (trackH * (1 - k)) * clamp(off, 0, 1), 5, trackH * k);
        ctx.fillStyle = 'rgba(214,214,224,0.7)';
        ctx.font = font(300, 15);
        tracked(ctx, tr('ROW {n} / {total}', {
            n: Math.floor(pk.cursor / L.cols) + 1,
            total: L.rows
        }), x + 2, trackTop - 16, 3, 'right');
    }



    an.aiCapBottom = 0;
    if (aiOn) drawAiRow(ctx, game, pk, L, W, H, an, btnPx, btnH, teamRGB, flyU, lift);
    else if (watchAdd && !pk.locked) {


        const cardsBottom = L.cy + (L.visRows - 1) * L.rowStep + (CARD_H / 2) * L.s;
        const by = Math.round(cardsBottom + AI_GAP + lift);
        ctx.save();
        ctx.globalAlpha = clamp((an.dealT - 0.2) / 0.3, 0, 1);
        try {
            pickHooks.drawAdd(ctx, game, pk, W / 2, by, btnH, btnPx, aiW);
        } catch (e) {}
        ctx.restore();
    }
    if (tg && !pk.locked) drawTextToggle(ctx, game, L, an, tg);





    an.hintB = 0;
    if (!pk.locked && !(pk.ai && pk.ai.state === 'chosen')) {
        ctx.fillStyle = 'rgba(200,200,210,0.62)';
        ctx.font = font(300, hintPx);


        const pulse = pk.hintHot ? 1 : 0.62 + 0.24 * Math.sin(pk.t * 3.0);
        if (pk.hintHot) ctx.fillStyle = '#e8e8f0';
        ctx.globalAlpha = pulse * clamp(an.dealT / 0.5, 0, 1);
        const net = game.online && game.net && game.net.playing ? game.net : null;
        const grid = L.rows > 1;
        const p1Keys = pickHint(0, grid);
        const p2Keys = pickHint(1, grid);

        let hint = net ?
            (pk.player === net.slot ? p1Keys : '') :
            (pk.player === 0 ? p1Keys : p2Keys);
        if (game.mods && game.mods.randomcards && !remotePick) hint = tr('THE DECK IS PICKING FOR YOU…');

        const left = pickClockLeft(game, pk);
        if (left === left && left <= (roomPickLimit(game) ? PICK_WARN : 5)) {
            hint = tr('AUTO-PICK IN {n}', {
                n: Math.max(1, Math.ceil(left))
            });
        }
        if (hint && controlPairs(hint)) {
            ctx.globalAlpha = clamp(an.dealT / 0.5, 0, 1);
            an.hintB = keysPanel(ctx, W, L.hintY, hint, pk.t, W - 60, hintPx);
        } else if (hint) {
            fitTracked(ctx, hint, 8, W - 60, 300, hintPx, Math.min(hintPx, floorPx(game, 0, 12)));
            tracked(ctx, hint, W / 2, L.hintY, 8);
            const hw = measureTracked(ctx, hint, 8),
                px = pxOf(ctx);
            addKeep(W / 2 - hw / 2 - 8, L.hintY - px, hw + 16, px * 1.35);
        }
        ctx.globalAlpha = 1;
    }


    if (pk.locked && post > 0 && hold > HOLD + 0.3 && post < hold) {
        drawLockedIn(ctx, game, pk, L, W, H, post, hold, colour, teamRGB);
    }





    {
        const lockPx = pk.locked ? floorPx(game, 20, 12) : 0;
        let y0 = L.hintY + Math.round(Math.max(hintPx, lockPx) * 0.3) + 8;
        if (an.aiCapBottom > 0) y0 = Math.max(y0, an.aiCapBottom + 8);
        if (an.hintB > 0) y0 = Math.max(y0, Math.ceil(an.hintB) + 8);

        const band = game.adBand && game.adBand.id === 'pick' ? +game.adBand.bottom || 0 : 0;
        pk.lane = {
            y0,
            y1: H - Math.max((game.safe && game.safe.bottom) || 0, band),
            cx: W / 2,
            w: W,
            t: pk.t
        };



        const capPx = floorPx(game, 27, 16);
        PICK_AD.bottom = Math.max(0, H - (y0 + Math.round(capPx * 2.3) + 8));
        const sf = game.safe || {};
        const reach = 30 + 7 * L.s;
        PICK_AD.side = L.scrolls || L.rows > 1 ? 0 :
            Math.max(0, L.x0 - reach - Math.max(sf.left || 0, sf.right || 0));
        PICK_AD.y0 = L.cy - ROW_UP * L.s;
        PICK_AD.y1 = L.cy + ROW_DOWN * L.s;
    }

    drawPickClock(ctx, game, pk, VW, colour, teamRGB);

    ctx.restore();
}






function drawLockedIn(ctx, game, pk, L, W, H, post, hold, colour, teamRGB) {
    const a = clamp(post / 0.25, 0, 1) * clamp((hold - post) / 0.2, 0, 1);
    if (a <= 0.01) return;
    const px = floorPx(game, 20, 12);
    const y = L.hintY;
    const label = tr('LOCKED IN');
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = font(500, px);
    const tw = measureTracked(ctx, label, 8);
    const r = Math.round(px * 0.62);
    const gap = Math.round(px * 0.8);
    const x0 = W / 2 - (tw + gap + r * 2) / 2;
    ctx.fillStyle = colour;
    tracked(ctx, label, x0, y, 8, 'left');
    const cx = x0 + tw + gap + r,
        cy = y - px * 0.36;
    const u = clamp(1 - post / hold, 0, 1);
    ctx.lineWidth = 2;
    ctx.strokeStyle = `rgba(${teamRGB},0.22)`;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    if (u > 0.001) {
        ctx.strokeStyle = colour;
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();
}






export function pickClockRight(game) {
    const pk = game && game.pick;
    if (!pk || !(pickClockLeft(game, pk) >= 0)) return 0;
    return 26 + 2 * floorPx(game, 30, 20) + 6 + ((game.safe && game.safe.left) || 0);
}








function drawPickClock(ctx, game, pk, VW, colour, teamRGB) {
    const left = pickClockLeft(game, pk);
    const lim = ownClock(game, pk);
    const paLine = pk.pa && pk.paOf > 1 ? `${(pk.paK | 0) + 1} / ${pk.paOf}` : '';
    if (!(left === left) && !paLine) return;
    const top = ((game.safe && game.safe.top) || 0);
    const r = floorPx(game, 30, 20);
    const cx = 26 + r + ((game.safe && game.safe.left) || 0);
    const cy = top + 26 + r;
    const a = clamp(pk.t / 0.35, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    if (left === left) {
        const warn = left <= 5;
        const u = lim ? clamp(left / lim, 0, 1) : 0;
        const ink = warn ? BAD : colour;
        const inkRGB = warn ? BAD_RGB : teamRGB;
        ctx.fillStyle = 'rgba(10,10,14,0.55)';
        ctx.beginPath();
        ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = `rgba(${inkRGB},0.2)`;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = ink;
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2);
        ctx.stroke();

        const beat = warn ? 1 + 0.12 * Math.max(0, 1 - ((lim - left) % 1) * 4) : 1;
        const npx = Math.round(r * 0.95 * beat);
        ctx.font = font(600, npx);
        ctx.fillStyle = warn ? BAD : '#e8e8f0';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(Math.max(0, Math.ceil(left))), cx, cy + 1);
    }
    if (paLine) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = 'rgba(214,214,224,0.75)';
        ctx.font = font(400, floorPx(game, 15, 11));
        tracked(ctx, paLine, cx, cy + r + 30, 3);
    }
    ctx.restore();
}








export function pickViewH(game) {
    return (game.view && game.view.h) || 1080;
}








export function pickAdRoom(game) {
    return PICK_AD;
}
const PICK_AD = {
    bottom: 0,
    side: 0,
    y0: 0,
    y1: 0
};





export function setPickAdRoom(bottom, side = 0, y0 = 0, y1 = 0) {
    PICK_AD.bottom = Math.max(0, bottom || 0);
    PICK_AD.side = Math.max(0, side || 0);
    PICK_AD.y0 = y0 || 0;
    PICK_AD.y1 = y1 || 0;
}







function aiCaption(game, H) {
    const capPx = floorPx(game, 18, 12);
    const rsnPx = floorPx(game, 15, 11);
    const d1 = Math.max(26, Math.round(capPx * 1.3));
    const d2 = d1 + Math.max(22, Math.round(rsnPx * 1.35));
    const maxY = H - ((game.safe && game.safe.bottom) || 0) - Math.round(rsnPx * 0.4) - 6;
    return {
        capPx,
        rsnPx,
        d1,
        d2,
        maxY
    };
}








function aiBtnMetrics(ctx, btnPx) {
    const track = Math.max(2, Math.round(btnPx * 0.22));
    const kc = isTouch() ? 0 : Math.round(btnPx * 1.3);
    const kGap = kc ? Math.round(btnPx * 0.55) : 0;
    const dotStep = btnPx * 0.42;
    ctx.font = font(500, btnPx);
    const label = tr('AI PICK');
    const think = tr('THINKING');
    const labelW = measureTracked(ctx, label, track);
    const thinkW = measureTracked(ctx, think, track);
    const idleW = kc + kGap + labelW;
    const busyW = thinkW + btnPx * 0.3 + dotStep * 2 + btnPx * 0.2;

    const bw = Math.round(Math.max(btnPx * 8, idleW, busyW) + btnPx * 2.4);
    return {
        track,
        kc,
        kGap,
        dotStep,
        label,
        think,
        labelW,
        thinkW,
        idleW,
        busyW,
        bw
    };
}

function drawAiRow(ctx, game, pk, L, W, H, an, btnPx, btnH, teamRGB, flyU, lift = 0) {
    const acx = W / 2;
    const ai = pk.ai;
    const chosen = !!(ai && ai.state === 'chosen');
    const cardsBottom = L.cy + (L.visRows - 1) * L.rowStep + (CARD_H / 2) * L.s;
    const by = Math.round(cardsBottom + AI_GAP + lift);

    if (!pk.locked) {
        const {
            track,
            kc,
            kGap,
            dotStep,
            label,
            think,
            thinkW,
            idleW,
            busyW,
            bw
        } = aiBtnMetrics(ctx, btnPx);
        const bx = Math.round(acx - bw / 2);

        addHit('aipick', 0, bx - 12, by - 8, bw + 24, btnH + 16);
        const hot = !ai && hoverIdx(game, 'aipick') === 0;
        const a0 = clamp((an.dealT - 0.2) / 0.3, 0, 1);

        ctx.globalAlpha = a0;
        ctx.fillStyle = hot ? 'rgba(232,232,240,0.14)' : 'rgba(12,12,18,0.78)';
        rr(ctx, bx, by, bw, btnH, btnH / 2);
        ctx.fill();
        ctx.strokeStyle = ai ?
            `rgba(${teamRGB},${chosen ? 0.7 : (0.45 + 0.3 * Math.sin(pk.t * 6)).toFixed(3)})` :
            hot ? 'rgba(232,232,240,0.62)' : 'rgba(200,200,210,0.34)';
        ctx.lineWidth = ai ? 2 : 1;
        rr(ctx, bx + 0.5, by + 0.5, bw - 1, btnH - 1, btnH / 2);
        ctx.stroke();

        const base = by + btnH / 2 + btnPx * 0.36;
        ctx.font = font(500, btnPx);
        if (ai && !chosen) {

            const x0 = acx - busyW / 2;
            ctx.fillStyle = '#e8e8f0';
            tracked(ctx, think, x0, base, track, 'left');
            const r = Math.max(2, btnPx * 0.1);
            for (let i = 0; i < 3; i++) {
                ctx.globalAlpha = a0 * (0.25 + 0.75 * Math.max(0, Math.sin(pk.t * 5 - i * 0.9)));
                ctx.beginPath();
                ctx.arc(x0 + thinkW + btnPx * 0.3 + r + i * dotStep, base - r, r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = a0;
        } else {
            const x0 = acx - idleW / 2;
            if (kc) {
                const ky = by + (btnH - kc) / 2;
                ctx.strokeStyle = chosen ? 'rgba(200,200,210,0.28)' : 'rgba(200,200,210,0.55)';
                ctx.lineWidth = 1;
                rr(ctx, x0 + 0.5, ky + 0.5, kc - 1, kc - 1, Math.max(3, kc * 0.2));
                ctx.stroke();
                ctx.fillStyle = chosen ? 'rgba(232,232,240,0.45)' : 'rgba(232,232,240,0.85)';
                ctx.font = font(600, Math.round(btnPx * 0.78));
                tracked(ctx, aiKeyLabel(), x0 + kc / 2, ky + kc / 2 + btnPx * 0.28, 0);
                ctx.font = font(500, btnPx);
            }
            ctx.fillStyle = chosen ? 'rgba(232,232,240,0.5)' : '#e8e8f0';
            tracked(ctx, label, x0 + kc + kGap, base, track, 'left');
        }
        ctx.globalAlpha = 1;
    }


    if (!chosen) return;
    const card = cardById(ai.id);
    if (!card) return;
    const a = pk.locked ? clamp(1 - flyU * 2.5, 0, 1) : clamp(ai.t / 0.12, 0, 1);
    if (a <= 0.01) return;
    const {
        capPx,
        rsnPx,
        d1,
        d2,
        maxY
    } = aiCaption(game, H);
    let y1 = by + btnH + d1;
    let y2 = by + btnH + d2;




    if (y2 > maxY) {
        const d = Math.min(y2 - maxY, Math.max(0, y1 - (by + btnH + Math.ceil(capPx * 0.8) + 2)));
        y1 -= d;
        y2 -= d;
    }
    const nameOf = (id) => {
        const c = cardById(id);
        return c ? upper(tr(c.name)) : String(id);
    };
    const r = ai.why ? null : comboReason(ai.id, ai.mine, nameOf);
    const line1 = ai.auto ?
        tr('TIME UP · AUTO PICKED {card}', {
            card: nameOf(ai.id)
        }) :
        tr('AI PICKED {card}', {
            card: nameOf(ai.id)
        });
    const line2 = ai.why ? tr(ai.why) : tr(r.key, r.vars);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#f2f2f8';
    fitTracked(ctx, line1, 5, W - 80, 500, capPx, Math.min(capPx, floorPx(game, 0, 12)));
    tracked(ctx, line1, W / 2, y1, 5);
    ctx.fillStyle = 'rgba(200,200,210,0.85)';
    fitTracked(ctx, line2, 4, W - 80, 400, rsnPx, Math.min(rsnPx, floorPx(game, 0, 11)));
    tracked(ctx, line2, W / 2, y2, 4);
    ctx.globalAlpha = 1;
    an.aiCapBottom = y2 + Math.round(rsnPx * 0.3);
}








function toggleMetrics(ctx, btnPx, compact = false, px0 = 0, kMin = 0) {
    const px = px0 || Math.round(btnPx * 0.84);
    const track = Math.max(1.5, Math.round(px * 0.2));
    ctx.font = font(500, px);
    const labels = [tr('SIMPLE'), tr('STATS')];
    const lw = [measureTracked(ctx, labels[0], track), measureTracked(ctx, labels[1], track)];
    const kpx = Math.max(kMin, Math.round(px * 0.66));
    let kw = 0;
    if (!isTouch()) {
        ctx.font = font(600, kpx);
        kw = Math.round(measureTracked(ctx, tabKeyLabel(), 1) + kpx * 1.3);
    }
    const pad = Math.round(px * 0.7);
    const kGap = kw ? Math.round(px * 0.5) : 0;
    if (compact) {
        const gw = Math.round(px * 0.9);
        const gGap = Math.round(px * 0.4);
        const w = pad + kw + kGap + gw + gGap + Math.round(Math.max(lw[0], lw[1])) + pad;
        return {
            compact,
            px,
            track,
            labels,
            lw,
            kpx,
            kw,
            kGap,
            pad,
            gw,
            gGap,
            w
        };
    }
    const segPad = Math.round(px * 0.85);
    const segW = [Math.round(lw[0] + segPad * 2), Math.round(lw[1] + segPad * 2)];
    const w = pad + kw + kGap + segW[0] + segW[1] + pad;
    return {
        compact,
        px,
        track,
        labels,
        lw,
        kpx,
        kw,
        kGap,
        pad,
        segW,
        w
    };
}





function fitToggle(ctx, btnPx, room, minPx, kMin) {
    let m = toggleMetrics(ctx, btnPx, false, 0, kMin);
    if (m.w <= room) return m;
    m = toggleMetrics(ctx, btnPx, true, 0, kMin);
    while (m.w > room && m.px > minPx) m = toggleMetrics(ctx, btnPx, true, m.px - 1, kMin);
    return m.w <= room ? m : null;
}










function placeToggle(ctx, game, W, btnPx, btnH, midW) {
    const edge = isTouch() ? THUMB_W : 40;
    const minPx = floorPx(game, 0, 10);
    const kMin = floorPx(game, 0, 9);
    const alone = () => fitToggle(ctx, btnPx, W - edge * 2, minPx, kMin) || toggleMetrics(ctx, btnPx, true, minPx, kMin);
    if (midW > 0) {
        const aiW = midW;
        const gap = Math.round(btnPx * 0.8);
        const m = fitToggle(ctx, btnPx, W / 2 - edge - aiW / 2 - gap, minPx, kMin);
        if (m) return {
            m,
            x: Math.round(W / 2 + aiW / 2 + gap),
            h: btnH,
            lift: 0
        };
        const s = alone();
        const h = Math.round(s.px * 2.1);
        return {
            m: s,
            x: Math.round(W / 2 - s.w / 2),
            h,
            lift: h + Math.round(btnPx * 0.45)
        };
    }
    const m = alone();
    return {
        m,
        x: Math.round(W / 2 - m.w / 2),
        h: btnH,
        lift: 0
    };
}





function drawTextToggle(ctx, game, L, an, tg) {
    const m = tg.m,
        btnH = tg.h,
        bx = tg.x;
    const cardsBottom = L.cy + (L.visRows - 1) * L.rowStep + (CARD_H / 2) * L.s;
    const by = Math.round(cardsBottom + AI_GAP);
    const on = cardStatsOn() ? 1 : 0;
    const a0 = clamp((an.dealT - 0.2) / 0.3, 0, 1);
    const hov = hoverIdx(game, 'cardtext');

    const s0 = bx + m.pad + m.kw + m.kGap;
    addHit('cardtext', 2, bx - 8, by - 8, m.w + 16, btnH + 16);
    if (!m.compact) {
        addHit('cardtext', 0, s0, by - 8, m.segW[0], btnH + 16);
        addHit('cardtext', 1, s0 + m.segW[0], by - 8, m.segW[1] + m.pad + 8, btnH + 16);
    }

    ctx.globalAlpha = a0;
    ctx.fillStyle = m.compact && hov >= 0 ? 'rgba(232,232,240,0.14)' : 'rgba(12,12,18,0.78)';
    rr(ctx, bx, by, m.w, btnH, btnH / 2);
    ctx.fill();
    ctx.strokeStyle = hov >= 0 ? 'rgba(232,232,240,0.5)' : 'rgba(200,200,210,0.34)';
    ctx.lineWidth = 1;
    rr(ctx, bx + 0.5, by + 0.5, m.w - 1, btnH - 1, btnH / 2);
    ctx.stroke();

    if (m.kw) {
        const kh = Math.round(m.kpx * 1.9);
        const kx = bx + m.pad,
            ky = by + (btnH - kh) / 2;
        ctx.strokeStyle = 'rgba(200,200,210,0.55)';
        rr(ctx, kx + 0.5, ky + 0.5, m.kw - 1, kh - 1, Math.max(3, kh * 0.2));
        ctx.stroke();
        ctx.fillStyle = 'rgba(232,232,240,0.85)';
        ctx.font = font(600, m.kpx);
        tracked(ctx, tabKeyLabel(), kx + m.kw / 2, ky + kh / 2 + m.kpx * 0.36, 1);
    }

    const base = by + btnH / 2 + m.px * 0.36;
    if (m.compact) {

        const gx = s0,
            gy = by + btnH / 2,
            gw = m.gw,
            d = gw * 0.2;
        ctx.strokeStyle = 'rgba(232,232,240,0.7)';
        ctx.lineWidth = Math.max(1.4, m.px * 0.08);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(gx, gy - d);
        ctx.lineTo(gx + gw, gy - d);
        ctx.moveTo(gx + gw - d, gy - d * 2);
        ctx.lineTo(gx + gw, gy - d);
        ctx.moveTo(gx + gw, gy + d);
        ctx.lineTo(gx, gy + d);
        ctx.moveTo(gx + d, gy + d * 2);
        ctx.lineTo(gx, gy + d);
        ctx.stroke();
        ctx.font = font(500, m.px);
        ctx.fillStyle = '#f2f2f8';
        tracked(ctx, m.labels[on], s0 + m.gw + m.gGap, base, m.track, 'left');
        ctx.globalAlpha = 1;
        return;
    }


    const segX = [s0, s0 + m.segW[0]];
    const inset = Math.max(3, Math.round(btnH * 0.14));
    const sh = btnH - inset * 2;
    ctx.fillStyle = 'rgba(232,232,240,0.16)';
    rr(ctx, segX[on], by + inset, m.segW[on], sh, sh / 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,232,240,0.42)';
    rr(ctx, segX[on] + 0.5, by + inset + 0.5, m.segW[on] - 1, sh - 1, sh / 2);
    ctx.stroke();

    ctx.font = font(500, m.px);
    for (let i = 0; i < 2; i++) {
        ctx.fillStyle = i === on ? '#f2f2f8' :
            hov === i || hov === 2 ? 'rgba(232,232,240,0.82)' : 'rgba(200,200,210,0.52)';
        tracked(ctx, m.labels[i], segX[i] + m.segW[i] / 2, base, m.track);
    }
    ctx.globalAlpha = 1;
}







function drawSuggestTag(ctx, px) {
    const label = tr('SUGGESTED');
    const track = px * 0.2;
    ctx.font = font(700, px);
    const tw = measureTracked(ctx, label, track);
    const h = px * 1.6;
    const w = tw + px * 1.7;
    const cy = Math.min(0, PLATE_Y - 3 - h / 2);
    ctx.fillStyle = `rgba(${SUGGEST_RGB},0.96)`;
    rr(ctx, CARD_W / 2 - w / 2, cy - h / 2, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = '#241b06';
    tracked(ctx, label, CARD_W / 2, cy + px * 0.36, track);
}



function trayTarget(game, pk, W) {
    const p = game.players && game.players[pk.player];
    const n = (p && trayIds(game, p).length) || 1;


    if (typeof game.pickFlyTo === 'function') {
        const r = game.pickFlyTo(pk, n - 1);
        if (r) return r;
    }
    const tray = game.cardTray;
    const r = tray && typeof tray.tile === 'function' ? tray.tile(pk.player, n - 1) : null;
    return r || {
        x: W - 56,
        y: 30,
        w: 20,
        h: 30
    };
}



const faceAn = {
    shineT: 0,
    ctx: null,
    grads: null,
    gradKey: ''
};



const faceCache = new WeakMap();
export const CARD_BOX = {
    w: CARD_W,
    h: CARD_H,
    r: CARD_R
};







export function drawCardFace(ctx, card, colour, teamRGB, t = 0, readPx = 0, deep = false) {
    if (!card) return;
    faceAn.shineT = t;


    faceAn.readPx = readPx || 0;

    faceAn.deep = !!(deep && readPx > FACE_MAX);
    const g = ensureGrads(faceAn, ctx, teamRGB || '204,204,216', 1080);
    let cs = faceCache.get(card);
    if (!cs) {
        cs = {
            face: null
        };
        faceCache.set(card, cs);
    }



    const prevAlign = ctx.textAlign;
    ctx.textAlign = 'left';
    drawCard(ctx, card, cs, 0, colour || INK, teamRGB || '204,204,216', g, faceAn);
    ctx.textAlign = prevAlign;
}

export {
    hexToRgbStr
};

function pickTitle(game, pk) {
    const net = game.online && game.net && game.net.playing ? game.net : null;
    const p = game.players && game.players[pk.player];
    const name = p && p.name ? upper(p.name) : null;
    if (net && isPickEnemy(game)) {

        const foe = dealtFor(game, pk.player, p);
        const foeName = foe && foe.name ? upper(foe.name) : tr('OPPONENT');
        if (pk.player === net.slot) return tr("YOU CHOOSE {name}'S CARD", {
            name: foeName
        });
        return tr('{name} IS CHOOSING YOUR CARD', {
            name: name || tr('OPPONENT')
        });
    }
    if (net && pk.player !== net.slot) {
        return name ? tr('{name} PICKING', {
            name
        }) : tr('OPPONENT PICKING');
    }
    return name && net ? tr('{name} PICKS', {
        name
    }) : tr('PLAYER {n} PICKS', {
        n: pk.player + 1
    });
}



function pickSubtitle(game, pk, rule = true) {
    if (isPickEnemy(game)) {
        const net = game.online && game.net && game.net.playing ? game.net : null;
        return net && pk.player !== net.slot ?
            tr("PICK ENEMY'S BUILD  ·  THEIR PICK LANDS ON YOU") :
            tr("PICK ENEMY'S BUILD  ·  GIVE THEM THE WORST CARD");
    }
    const mods = game.mods;
    if (!mods || !Object.keys(mods).some((k) => mods[k])) return rule ? newbieRule(game, pk) : '';
    if (mods.randomcards) return tr('RANDOM CARDS  ·  THE DECK CHOOSES');
    if (mods.doublecards) return tr('DOUBLE CARDS  ·  PICK TWICE');
    return rule ? newbieRule(game, pk) : '';
}






function newbieRule(game, pk) {
    const net = game.online && game.net && game.net.playing ? game.net : null;
    if (!net || pk.player !== net.slot) return '';
    if (pk.rule === undefined) {
        let rated = 99;
        try {
            rated = getProgress().rated | 0;
        } catch (e) {
            rated = 99;
        }
        pk.rule = rated < 3 ? RULE_LINE : '';
    }
    return pk.rule ? tr(pk.rule) : '';
}
const RULE_LINE = N_('LOSE A ROUND, PICK A CARD');


function hexToRgbStr(hex) {
    const m = /^#([0-9a-f]{6})$/i.exec(String(hex || ''));
    if (!m) return null;
    const v = parseInt(m[1], 16);
    return `${(v >> 16) & 255},${(v >> 8) & 255},${v & 255}`;
}






function ensureAnim(pk) {
    const n = (pk.hand && pk.hand.length) || 0;
    let an = pk.anim;
    if (!an || an.n !== n) {
        const cards = new Array(n);
        for (let i = 0; i < n; i++) {
            cards[i] = {
                sel: 0,
                selV: 0,
                tumble: (i % 2 ? 1 : -1) * (0.6 + ((i * 37) % 11) / 22),
                face: null,
                seed: (i * 0.7137) % 1,
            };
        }
        an = pk.anim = {
            n,
            dealT: 0,
            shineT: 0,
            cards,
            order: [],
            ctx: null,
            grads: null,
            gradKey: '',
            cols: n,
            rows: 1,
            visRows: 1,
            scroll: -1,
        };
    }
    return an;
}

function stepAnim(pk, rdt) {
    const an = ensureAnim(pk);
    if (!pk.handDue) an.dealT += rdt;
    an.shineT += rdt;
    if (an.shineT > 1e6) an.shineT %= SHINE_CYCLE;



    const steps = rdt > 1 / 45 ? 2 : 1;
    const h = rdt / steps;
    for (let i = 0; i < an.n; i++) {
        const c = an.cards[i];
        const target = (pk.remoteView && !pk.locked && !pk.ghost) ? 0 : (i === pk.cursor ? 1 : 0);
        for (let s = 0; s < steps; s++) {
            c.selV += (-2 * SEL_OMEGA * c.selV - SEL_OMEGA * SEL_OMEGA * (c.sel - target)) * h;
            c.sel += c.selV * h;
        }
        if (c.sel < -0.2) {
            c.sel = -0.2;
            c.selV = 0;
        }
        if (c.sel > 1.25) {
            c.sel = 1.25;
            c.selV = 0;
        }
    }


    if (an.sc) {
        an.hxT = rowTarget(an.sc, clamp(pk.cursor | 0, 0, an.n - 1), an.hxT);
        if (!(an.hx === an.hx)) an.hx = an.hxT;
        an.hx += (an.hxT - an.hx) * (1 - Math.exp(-11 * rdt));
    }


    if (an.rows > an.visRows) {
        const row = Math.floor(pk.cursor / Math.max(1, an.cols));
        const target = clamp(row - (an.visRows - 1) / 2, 0, an.rows - an.visRows);
        if (an.scroll < 0) an.scroll = target;
        an.scroll += (target - an.scroll) * (1 - Math.exp(-11 * rdt));
    } else {
        an.scroll = 0;
    }
}


function gridCols(n) {
    return n <= 7 ? Math.max(1, n) : n <= 12 ? Math.ceil(n / 2) : GRID_COLS;
}







function trayFoot(game, x0, x1) {
    const tray = game.cardTray;
    const rows = tray && tray.rows;
    if (!rows || !rows.length) return 0;
    const rh = tray.rowH || 38;
    let foot = 0;
    for (const r of rows)
        if (r.hx < x1 && r.x1 + 10 > x0) foot = Math.max(foot, r.y + rh);
    return foot > 0 ? foot + TRAY_GAP : 0;
}


function slotPos(L, i, an) {
    const col = i % L.cols;
    const row = Math.floor(i / L.cols) - (L.rows > L.visRows ? Math.max(0, an.scroll || 0) : 0);
    const over = Math.max(0, -row, row - (L.visRows - 1));
    return {
        x: L.x0 + col * L.step,
        cy: L.cy + row * L.rowStep,
        row,
        over
    };
}








function bannerYOf(H, tight, css = 1) {
    const small = tight ? 0 : SMALL_LIFT * clamp((0.75 - css) / 0.35, 0, 1);
    return Math.max(64, H * 0.163 - (tight ? TIGHT_LIFT : 0) - small);
}


function hintLineY(H) {
    return H - Math.max(46, H * 0.085);
}







function readScale(game) {
    return Math.max(1, Math.min(1.9, 11 / (14.5 * cssScale(game))));
}























const ROW_UP = (CARD_H / 2) * 1.06 + 30;
const ROW_DOWN = CARD_H / 2;
const SIZE_FIVE = 5;



const TRAY_HELD = 6,
    TRAY_HELD_PHONE = 3;
const WHEEL_STEP = 60;
const SZ = {
    key: '',
    v: null
};







export function pickSize(ctx, game, W, H, tight = uiCompact()) {
    return atRealScale(() => pickSizeAt(ctx, game, W, H, tight));
}

function pickSizeAt(ctx, game, W, H, tight) {
    const css = cssScale(game);
    const sb = (game.safe && game.safe.bottom) || 0;
    const keys = pickHint(0, false);


    const key = `${W}|${H}|${css}|${frameView().css}|${tight ? 1 : 0}|${sb}|${currentLang()}|${isTouch() ? 1 : 0}|${keys}`;
    if (SZ.key === key && SZ.v) return SZ.v;

    const subPx = floorPx(game, 17, 12);
    const bannerY = bannerYOf(H, tight, css);
    const subY = bannerY + Math.max(34, Math.round(subPx * 1.3));






    const trayHead = trayReach(tight ? TRAY_HELD_PHONE : TRAY_HELD) + TRAY_GAP;
    const headAt = (s) => Math.max(subY + 26, bannerY + 60, sugLines(game, bannerY, s).head, trayHead);


    const hintPx = floorPx(game, 17, 12);
    const btnPx = floorPx(game, 19, 12);
    const btnH = Math.round(btnPx * 2.1);
    const aiW = aiBtnMetrics(ctx, btnPx).bw;
    let midW = aiW;
    try {
        midW = Math.max(aiW, (pickHooks.addW && pickHooks.addW(ctx, btnH, btnPx, aiW)) || 0);
    } catch (e) {
        midW = aiW;
    }
    const tg = placeToggle(ctx, game, W, btnPx, btnH, midW);
    const cap = aiCaption(game, H);
    const capFoot = AI_GAP + btnH + cap.d2 - (cap.maxY - hintLineY(H));
    const rowFoot = AI_GAP + btnH + Math.max(12 + Math.round(hintPx * 0.8), keysFootP(ctx, game, 0, W, hintPx));
    const foot = Math.max(rowFoot, capFoot) + (tg ? tg.lift : 0);
    const gap = tight ? TIGHT_GAP : CARD_GAP;
    const availW = Math.max(180, W - (tight ? TIGHT_SIDE : HAND_SIDE));
    const five = availW / (SIZE_FIVE * CARD_W + (SIZE_FIVE - 1) * gap);
    const read = readScale(game);
    const bandOf = (hd) => (hintLineY(H) - Math.max(34, foot) - hd) / (ROW_UP + ROW_DOWN);
    let head = headAt(1.9),
        band = bandOf(head),
        s = 0;
    for (let k = 0; k < 2; k++) {
        s = clamp(Math.min(read, five, band), 0.38, 1.9);
        head = headAt(s);
        band = bandOf(head);
    }
    s = clamp(Math.min(read, five, band), 0.38, 1.9);
    SZ.key = key;
    SZ.v = {
        s,
        read,
        five,
        band,
        head,
        foot,
        bannerY,
        why: {
            subY,
            bannerY,
            sug: sugLines(game, bannerY, s).head,
            tray: trayHead,
            rowFoot,
            capFoot,
            lift: tg ? tg.lift : 0,
            keys: keysFootP(ctx, game, 0, W, hintPx),
            hint: hintLineY(H)
        }
    };
    return SZ.v;
}








function sugLines(game, top, s) {
    const goldPx = floorPx(game, 24, 13),
        whyPx = floorPx(game, 17, 11),
        tagPx = floorPx(game, 13, 9);
    const sugY = top + Math.max(38, Math.round(goldPx * 1.3));
    const whyY = sugY + Math.max(28, Math.round(whyPx * 1.35));
    return {
        sugY,
        whyY,
        head: whyY + Math.round(whyPx * 0.35) + 8 + Math.ceil(suggestTagReach(tagPx, s * 1.06))
    };
}


function suggestTagReach(tagPx, k) {
    const h = (tagPx / k) * 1.6;
    return Math.max(h / 2, h - (PLATE_Y - 3)) * k;
}





export function pickHandScale(game, ctx) {
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;
    return pickSize(ctx, game, W, H, uiCompact()).s;
}











function rowLayout(W, H, n, Z, tight = false, head = 0) {
    const S = Z.s;
    const bannerY = Z.bannerY;
    const hintY = hintLineY(H);
    const gap = tight ? TIGHT_GAP : CARD_GAP;
    const side = tight ? TIGHT_SIDE : HAND_SIDE;
    const rowW = (n * CARD_W + Math.max(0, n - 1) * gap) * S;
    const lo = Math.max(Z.head, head) + ROW_UP * S;
    const hi = hintY - Math.max(34, Z.foot) - ROW_DOWN * S;
    const cy = lo <= hi ? clamp(H * 0.5 + 24 * S, lo, hi) : (lo + hi) / 2;
    return {
        s: S,
        step: (CARD_W + gap) * S,
        cols: Math.max(1, n),
        rows: 1,
        visRows: 1,
        rowStep: 0,
        x0: W / 2 - rowW / 2,
        cy,
        top: 0,
        bottom: H,
        bannerY,
        hintY,
        rowW,
        scrolls: rowW > W - side + 0.5,
        m0: side / 2,
        m1: W - side / 2,
    };
}






function rowTarget(sc, i, x) {
    if (typeof x !== 'number' || x !== x) x = sc.W / 2 - sc.cw / 2 - i * sc.step;
    const left = x + i * sc.step;
    if (left < sc.m0) x = sc.m0 - i * sc.step;
    else if (left + sc.cw > sc.m1) x = sc.m1 - sc.cw - i * sc.step;
    return clamp(x, Math.min(sc.m0, sc.m1 - sc.rowW), sc.m0);
}


function rowSpan(sc, hx, n) {
    const first = clamp(Math.ceil(-hx / sc.step - 1e-6), 0, n - 1);
    const last = clamp(Math.floor((sc.W - sc.cw - hx) / sc.step + 1e-6), 0, n - 1);
    return {
        first,
        last
    };
}







function rowBrowse(game, pk, n) {
    const an = pk.anim;
    const sc = an && an.sc;
    if (!sc) {
        pk.wheelAcc = 0;
        return;
    }
    const peek = clickIdx(game, 'cardpeek');
    if (peek >= 0 && peek < n) {
        pk.cursor = peek;
        return;
    }
    const end = clickIdx(game, 'pickrow');
    if (end >= 0) {
        const sp = rowSpan(sc, an.hx, n);
        pk.cursor = end === 0 ? Math.max(0, sp.first - 1) : Math.min(n - 1, sp.last + 1);
        return;
    }
    const inp = game.input;
    const d = ((inp && inp.wheelFrame) || 0) + ((inp && inp.wheelXFrame) || 0);
    if (!d) return;
    if (Math.sign(d) !== Math.sign(pk.wheelAcc || 0)) pk.wheelAcc = 0;
    pk.wheelAcc = (pk.wheelAcc || 0) + d;
    while (Math.abs(pk.wheelAcc) >= WHEEL_STEP) {
        const s = Math.sign(pk.wheelAcc);
        pk.cursor = clamp(pk.cursor + s, 0, n - 1);
        pk.wheelAcc -= s * WHEEL_STEP;
    }
}







function drawRowEnds(ctx, game, L, an, W, teamRGB, remote) {
    const sc = an.sc;
    if (!sc) return;
    const n = an.n;
    const sp = rowSpan(sc, an.hx, n);
    const sf = game.safe || {};
    const px = floorPx(game, 22, 12);
    const w = Math.max(48, Math.round(px * 2.4)),
        h = Math.max(120, Math.round(px * 5.4));
    const y = L.cy - h / 2;
    const a = clamp((an.dealT - 0.3) / 0.3, 0, 1);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.textAlign = 'center';
    for (let e = 0; e < 2; e++) {
        const k = e === 0 ? sp.first : n - 1 - sp.last;
        if (k <= 0) continue;
        const x = e === 0 ? 12 + (sf.left || 0) : W - 12 - w - (sf.right || 0);
        const hot = !remote && hoverIdx(game, 'pickrow') === e;
        if (!remote) addHit('pickrow', e, x - 8, y - 8, w + 16, h + 16);
        ctx.globalAlpha = a;
        ctx.fillStyle = hot ? `rgba(${teamRGB},0.30)` : 'rgba(10,10,14,0.80)';
        rr(ctx, x, y, w, h, w / 2);
        ctx.fill();
        ctx.strokeStyle = hot ? `rgba(${teamRGB},0.9)` : 'rgba(214,214,224,0.45)';
        ctx.lineWidth = 1.5;
        rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, w / 2);
        ctx.stroke();
        const mx = x + w / 2,
            my = y + h * 0.36,
            d = w * 0.16 * (e === 0 ? -1 : 1);
        ctx.strokeStyle = '#e8e8f0';
        ctx.lineWidth = Math.max(2.5, px * 0.14);
        ctx.beginPath();
        ctx.moveTo(mx - d, my - w * 0.24);
        ctx.lineTo(mx + d, my);
        ctx.lineTo(mx - d, my + w * 0.24);
        ctx.stroke();
        ctx.fillStyle = '#e8e8f0';
        ctx.font = font(600, px);
        ctx.fillText(String(k), mx, y + h * 0.8);
    }
    ctx.restore();
}
















function layout(W, H, n, maxScale = 1, top = 0, head = 0, foot = 0, tight = false, css = 1) {
    const bannerY = bannerYOf(H, tight, css);
    const hintY = hintLineY(H);
    const cols = gridCols(n);
    const gap = tight ? TIGHT_GAP : CARD_GAP;
    const availW = Math.max(180, W - (tight ? TIGHT_SIDE : HAND_SIDE));
    const totalW = cols * CARD_W + Math.max(0, cols - 1) * gap;
    if (cols >= n) {
        const availH = Math.max(180, H - 300);
        let s = clamp(Math.min(availW / Math.max(1, totalW), availH / CARD_H), 0.38, 1);
        let cy = H * 0.5 + 24 * s;
        let grown = false;
        if (maxScale > 1) {

            const t0 = Math.max(top, bannerY + 60, head),
                b0 = hintY - Math.max(34, foot);
            const big = Math.min(maxScale, availW / Math.max(1, totalW), (b0 - t0) / (CARD_H + 40));
            if (big > s) {
                s = big;
                cy = t0 + (40 + CARD_H / 2) * s + Math.max(0, (b0 - t0) - (CARD_H + 40) * s) / 2;
                grown = true;
            }
        }
        if (!grown && (head > 0 || foot > 0)) {
            const up = (CARD_H / 2) * 1.06 + 30;
            const down = CARD_H / 2;
            const lo = hintY - foot;
            if (cy - up * s < head) cy = head + up * s;
            if (cy + down * s > lo) {
                cy = lo - down * s;
                if (cy - up * s < head) {
                    s = clamp((lo - head) / (up + down), 0.38, s);
                    cy = head + up * s;
                }
            }
        }
        return {
            s,
            step: (CARD_W + gap) * s,
            cols: Math.max(1, n),
            rows: 1,
            visRows: 1,
            rowStep: 0,
            x0: W / 2 - (totalW * s) / 2,
            cy,
            top: 0,
            bottom: H,
            bannerY,
            hintY,
        };
    }
    const rows = Math.ceil(n / cols);

    const gTop = Math.max(bannerY + 72, head > 0 ? head + 22 : 0);
    const bottom = hintY - Math.max(40, foot);
    const availH = Math.max(180, bottom - gTop);
    const fitRows = n <= 12 ? rows : 1;
    const sH = availH / (fitRows * CARD_H + (fitRows - 1) * GRID_ROW_GAP + 40);
    const s = clamp(Math.min(availW / totalW, sH), 0.38, 1);
    const rowStep = (CARD_H + GRID_ROW_GAP) * s;
    const visRows = Math.min(rows, Math.max(1, Math.floor((availH - 30 * s + GRID_ROW_GAP * s) / rowStep + 0.05)));
    const gridH = visRows * rowStep - GRID_ROW_GAP * s;
    const y0 = gTop + Math.max(0, (availH - gridH) / 2) + 20 * s;
    return {
        s,
        step: (CARD_W + gap) * s,
        cols,
        rows,
        visRows,
        rowStep,
        x0: W / 2 - (totalW * s) / 2,
        cy: y0 + (CARD_H / 2) * s,
        top: gTop,
        bottom,
        bannerY,
        hintY,
    };
}






function ensureGrads(an, ctx, teamRGB, H) {
    const key = `${teamRGB}|${H | 0}`;
    if (an.grads && an.ctx === ctx && an.gradKey === key) return an.grads;

    const g = {};


    const veil = ctx.createLinearGradient(0, 0, 0, H || 1080);
    veil.addColorStop(0, 'rgba(6,6,10,0.90)');
    veil.addColorStop(0.5, 'rgba(6,6,10,0.80)');
    veil.addColorStop(1, 'rgba(6,6,10,0.92)');
    g.veil = veil;


    const body = ctx.createLinearGradient(0, 0, 0, CARD_H);
    body.addColorStop(0, '#1a1a22');
    body.addColorStop(0.42, '#121218');
    body.addColorStop(1, '#0b0b10');
    g.body = body;

    const bodySel = ctx.createLinearGradient(0, 0, 0, CARD_H);
    bodySel.addColorStop(0, '#212129');
    bodySel.addColorStop(0.42, '#16161e');
    bodySel.addColorStop(1, '#0d0d14');
    g.bodySel = bodySel;


    const plate = ctx.createLinearGradient(0, PLATE_Y, 0, PLATE_Y + PLATE_H);
    plate.addColorStop(0, 'rgba(0,0,0,0.34)');
    plate.addColorStop(0.55, 'rgba(0,0,0,0.16)');
    plate.addColorStop(1, 'rgba(255,255,255,0.028)');
    g.plate = plate;


    const bandW = 150;
    const shine = ctx.createLinearGradient(-bandW / 2, 0, bandW / 2, 0);
    shine.addColorStop(0, 'rgba(255,255,255,0)');
    shine.addColorStop(0.36, 'rgba(255,210,244,0.05)');
    shine.addColorStop(0.5, 'rgba(255,255,255,0.13)');
    shine.addColorStop(0.64, 'rgba(255,210,244,0.05)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    g.shine = shine;
    g.shineW = bandW;


    const floor = ctx.createRadialGradient(0, 0, 0, 0, 0, 170);
    floor.addColorStop(0, `rgba(${teamRGB},0.30)`);
    floor.addColorStop(0.45, `rgba(${teamRGB},0.11)`);
    floor.addColorStop(1, `rgba(${teamRGB},0)`);
    g.floor = floor;

    an.grads = g;
    an.ctx = ctx;
    an.gradKey = key;
    return g;
}







export function tracked(ctx, text, x, y, tracking = 0, align = 'center', perChar = null) {
    const chars = glyphs(text);
    const widths = new Array(chars.length);
    let total = 0;
    for (let i = 0; i < chars.length; i++) {
        widths[i] = charW(ctx, chars[i]);
        total += widths[i] + tracking;
    }
    total -= tracking;

    let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    const prevAlign = ctx.textAlign;
    const prevAlpha = ctx.globalAlpha;
    ctx.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) {
        let dx = 0,
            dy = 0;
        if (perChar) {
            const o = perChar(i, chars.length);
            if (o) {
                dx = o.dx || 0;
                dy = o.dy || 0;
                if (o.alpha != null) ctx.globalAlpha = prevAlpha * o.alpha;
            }
        }
        ctx.fillText(chars[i], cx + dx, y + dy);
        cx += widths[i] + tracking;
    }
    ctx.textAlign = prevAlign;
    ctx.globalAlpha = prevAlpha;
    return total;
}







const LUCK_WEIGHT = {
    common: 2,
    uncommon: 6,
    rare: 5
};







function weightsFor(game, player) {
    if (game && game.mods && game.mods.luck) return LUCK_WEIGHT;
    if (player && player.stats && player.stats.luckyDraw) return CLOVER_WEIGHT;
    return null;
}

let CARD_BY_ID = null;

function cardById(id) {
    if (!CARD_BY_ID) {
        CARD_BY_ID = new Map();
        for (const c of CARDS)
            if (c && c.id) CARD_BY_ID.set(c.id, c);
    }
    return CARD_BY_ID.get(id) || null;
}
const rarityOf = (id) => {
    const c = cardById(id);
    return (c && c.rarity) || 'common';
};















function introPick(game, pi, player, count, rng) {

    if (!player || introMatchOf(game) !== 1 || pi !== game.net.slot || !game.net.menu) return null;
    const mods = game.mods;

    if (mods && mods.randomcards) return null;
    const held = idsOf(player);
    const h = introHand(held.length, held);
    if (!h) return null;
    const hand = [];
    const have = new Set();
    const add = (c) => {
        if (!c || have.has(c.id) || hand.length >= count) return;
        hand.push(c);
        have.add(c.id);
    };
    for (const id of h.cards) {
        const c = cardById(id);
        if (c && cardAllowed(c, player)) add(c);
    }

    if (hand.length < count)
        for (const c of buildHand(game, player, count, rng)) add(c);
    const si = h.suggest ? hand.findIndex((c) => c.id === h.suggest.card) : -1;
    return {
        hand,
        suggest: si >= 0 ? {
            id: h.suggest.card,
            why: h.suggest.why
        } : null,
        cursor: Math.max(0, si),
    };
}

function buildHand(game, player, count, rng = null) {
    let hand = [];
    const w = weightsFor(game, player);


    let opts = {
        curseInPlay: curseInPlay(game.players)
    };

    if (isPickEnemy(game)) opts = peDealOpts(player, opts);
    try {
        const drawn = w ?
            drawHand(rng || game.rng, player, count, w, opts) :
            drawHand(rng || game.rng, player, count, undefined, opts);
        if (Array.isArray(drawn)) hand = drawn.filter(Boolean);
    } catch (e) {
        hand = [];
    }



    if (hand.length < count && Array.isArray(CARDS)) {
        const have = new Set(hand.map((c) => c && c.id));
        for (const c of CARDS) {
            if (hand.length >= count) break;
            if (!c || have.has(c.id) || !cardAllowed(c, player, opts)) continue;
            if (c.curse && (opts.noCurse || opts.handCurses != null)) continue;
            hand.push(c);
            have.add(c.id);
        }
    }
    return hand.slice(0, count);
}


















const CURSE_RGB = '198,98,255';
const CURSE_DISC = '#16121d';
let curseG = null,
    curseCtx = null;

function curseWash(ctx) {
    if (curseCtx !== ctx || !curseG) {
        curseCtx = ctx;
        curseG = ctx.createRadialGradient(CARD_W / 2, CARD_H * 0.46, CARD_H * 0.2, CARD_W / 2, CARD_H * 0.5, CARD_H * 0.66);
        curseG.addColorStop(0, `rgba(${CURSE_RGB},0)`);
        curseG.addColorStop(1, `rgba(${CURSE_RGB},0.2)`);
    }
    return curseG;
}


function drawCurseMark(ctx, cx, cy, r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(4,4,7,0.9)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = CURSE_DISC;
    ctx.fill();
    ctx.strokeStyle = `rgba(${CURSE_RGB},0.6)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    drawLineEmblem(ctx, 'curses', cx, cy + r * 0.04, r * 0.66, CURSE_RGB, CURSE_DISC);
    ctx.restore();
}

function drawCard(ctx, card, cs, raise, teamColour, teamRGB, g, an) {
    const rarityKey = RARITY_RGB[card.rarity] ? card.rarity : 'common';
    const rgb = RARITY_RGB[rarityKey];
    const t = an.shineT;
    const lit = clamp(raise, 0, 1);
    const curse = !!card.curse;


    const sh = 1 + lit * 1.6;
    ctx.fillStyle = `rgba(0,0,0,${(0.12 + 0.05 * lit).toFixed(3)})`;
    for (let i = 3; i >= 1; i--) {
        const sp = i * 6 * sh;
        rr(ctx, -sp * 0.55, 6 + sp * 0.7, CARD_W + sp * 1.1, CARD_H + sp * 0.5, CARD_R + sp * 0.5);
        ctx.fill();
    }
    if (card.mystery) {
        drawMystery(ctx, card, lit, t, an);
        return;
    }


    ctx.fillStyle = g.body;
    rr(ctx, 0, 0, CARD_W, CARD_H, CARD_R);
    ctx.fill();
    if (lit > 0.01) {
        const a0 = ctx.globalAlpha;
        ctx.globalAlpha = a0 * lit;
        ctx.fillStyle = g.bodySel;
        ctx.fill();
        ctx.globalAlpha = a0;
    }
    if (curse) {
        ctx.fillStyle = curseWash(ctx);
        ctx.fill();
    }


    const edge = RARITY_EDGE[rarityKey] || 0;
    const glow = (curse ? Math.max(edge, 0.85) : edge) + lit * 0.38;
    const frameRGB = curse ? CURSE_RGB : rgb;
    if (glow > 0.01) {
        const gRGB = lit > 0.01 ? mixRGB(frameRGB, teamRGB, lit * 0.7) : frameRGB;
        for (let i = 0; i < 3; i++) {
            const w = 9 - i * 3.4;
            ctx.strokeStyle = `rgba(${gRGB},${(0.045 + i * 0.035) * glow})`;
            ctx.lineWidth = w;
            rr(ctx, -w * 0.25, -w * 0.25, CARD_W + w * 0.5, CARD_H + w * 0.5, CARD_R + w * 0.3);
            ctx.stroke();
        }
    }


    const bAlpha = curse ? 0.62 : RARITY_BORDER[rarityKey];
    ctx.strokeStyle = lit > 0.02 ?
        `rgba(${mixRGB(frameRGB, teamRGB, lit)},${(bAlpha + 0.33 * lit).toFixed(3)})` :
        `rgba(${frameRGB},${bAlpha})`;
    ctx.lineWidth = 1 + lit * 0.45;
    rr(ctx, 0.75, 0.75, CARD_W - 1.5, CARD_H - 1.5, CARD_R - 0.75);
    ctx.stroke();
    if (curse) {

        ctx.strokeStyle = `rgba(${CURSE_RGB},${(0.3 + 0.1 * lit).toFixed(3)})`;
        ctx.lineWidth = 3;
        rr(ctx, 3.5, 3.5, CARD_W - 7, CARD_H - 7, CARD_R - 3.5);
        ctx.stroke();
    }



    ctx.strokeStyle = `rgba(${rgb},${(RARITY_INSET[rarityKey] + 0.1 * lit).toFixed(3)})`;
    ctx.lineWidth = 1;
    rr(ctx, 7.5, 7.5, CARD_W - 15, CARD_H - 15, CARD_R - 7);
    ctx.stroke();




    const face = cardFace(ctx, card, cs, an.readPx, !!an.deep);
    const lift = face.lift;
    const ph = PLATE_H - lift;


    const pw = CARD_W - M * 2;
    ctx.fillStyle = g.plate;
    rr(ctx, M, PLATE_Y, pw, ph, 13);
    ctx.fill();
    const pl = RARITY_PLATE[rarityKey] + lit * 0.05;
    if (pl > 0.001) {
        ctx.fillStyle = `rgba(${rgb},${pl})`;
        rr(ctx, M, PLATE_Y, pw, ph, 13);
        ctx.fill();
    }
    ctx.strokeStyle = `rgba(255,255,255,${0.05 + 0.05 * lit})`;
    ctx.lineWidth = 1;
    rr(ctx, M + 0.5, PLATE_Y + 0.5, pw - 1, ph - 1, 13);
    ctx.stroke();







    preloadCardArt();
    const img = cardImage(card);
    if (img) {
        ctx.save();
        rr(ctx, M, PLATE_Y, pw, ph, 13);
        ctx.clip();
        ctx.translate(CARD_W / 2, PLATE_Y + ph / 2);
        ctx.drawImage(img, -pw / 2, -PLATE_H / 2, pw, PLATE_H);


        if (lit > 0.001) {
            ctx.fillStyle = `rgba(255,255,255,${0.07 * lit})`;
            ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
        }
        ctx.restore();
    }



    drawRaritySeal(ctx, CARD_W - M - 4, PLATE_Y + ph - 4, 14, rarityKey, rgb, t);
    if (curse) drawCurseMark(ctx, M + 4, PLATE_Y + 4, 14);




    ctx.fillStyle = `rgb(${mixRGB('228,229,236', '248,248,252', lit)})`;

    const nmb = upper(card.name ? trBreaks(card.name) : (card.id || ''));
    const nm = nmb.replace(/\u00ad/g, '');



    const deepName = an.deep ? Math.ceil((FACE_DEEP_CSS * an.readPx) / FACE_READ_CSS) : 0;
    const cursePx = curse && deepName ? Math.max(10, deepName) : 10;
    const nameUp = Math.round((cursePx - 10) * 1.2);
    const nameW = deepName ? NAME_MAX_W + 20 : NAME_MAX_W;
    const nameStep = (sz, tk) => (deepName && sz >= deepName && tk > 0.4 ? [sz, Math.max(0.4, tk - 0.5)] :
        [sz - 1, Math.max(deepName ? 0.4 : 1.2, tk - 0.25)]);



    const phoneName = readingK() > 1 && an.readPx > 0 ? Math.min(26, Math.ceil((9 * an.readPx) / FACE_READ_CSS)) : 0;
    let nameSize = Math.max(19, deepName, phoneName),
        nameTrack = 3.4;
    ctx.font = font(500, nameSize);
    const fits = () => measureTracked(ctx, nm, nameTrack) <= nameW;

    while (nameSize > 8 && !fits()) {
        [nameSize, nameTrack] = nameStep(nameSize, nameTrack);
        ctx.font = font(500, nameSize);
    }





    const minName = an.readPx > 0 ? Math.ceil((9 * an.readPx) / FACE_READ_CSS) : 0;
    const two = nameSize < minName ? splitName(ctx, nmb, 0, true) : null;
    if (two) {
        let s2 = Math.max(19, deepName, phoneName),
            t2 = 3.4;
        ctx.font = font(500, s2);
        const fit2 = () => Math.max(measureTracked(ctx, two[0], t2), measureTracked(ctx, two[1], t2)) <= nameW;
        while (s2 > 8 && !fit2()) {
            [s2, t2] = nameStep(s2, t2);
            ctx.font = font(500, s2);
        }
        tracked(ctx, two[0], CARD_W / 2, NAME_Y - lift - nameUp + 8 - (s2 + 2), t2);
        tracked(ctx, two[1], CARD_W / 2, NAME_Y - lift - nameUp + 8, t2);
    } else tracked(ctx, nm, CARD_W / 2, NAME_Y - lift - nameUp, nameTrack);


    const rw = 40 - lit * 6;
    const ry = RULE_Y - lift;
    if (curse) {

        const word = upper(tr('CURSE'));
        ctx.font = font(600, cursePx);
        const half = measureTracked(ctx, word, 3) / 2 + 9;
        ctx.fillStyle = `rgba(${CURSE_RGB},${(0.88 + 0.12 * lit).toFixed(3)})`;
        tracked(ctx, word, CARD_W / 2, ry + 3.6, 3);
        ctx.strokeStyle = `rgba(${CURSE_RGB},${(0.34 + 0.3 * lit).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rw, ry);
        ctx.lineTo(CARD_W / 2 - half, ry);
        ctx.moveTo(CARD_W / 2 + half, ry);
        ctx.lineTo(CARD_W - rw, ry);
        ctx.stroke();
    } else {
        ctx.strokeStyle = `rgba(${mixRGB('200,200,210', teamRGB, lit)},${(0.13 + 0.32 * lit).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rw, ry);
        ctx.lineTo(CARD_W - rw, ry);
        ctx.stroke();
    }





    ctx.font = face.font;
    for (let i = 0; i < face.rows.length; i++) drawTextRow(ctx, face.rows[i], face, lit);


    if (rarityKey === 'rare') {
        const bandX = drawShine(ctx, g, t);
        if (bandX === bandX) drawGlints(ctx, bandX, lit, lift);
    }
}


const TEXT_TOP = RULE_Y + 16;
const TEXT_BOTTOM = CARD_H - 20;
const CHIP = 14;
const TEXT_X = M + 2 + CHIP + 9;
const TEXT_W = CARD_W - M - TEXT_X;



export const FACE_READ_CSS = 10.5;
const FACE_GROW = 1.3;




export const FACE_MAX = 16 * FACE_GROW;



const FACE_GROW_PHONE = 2.3;


const AIR = [0.45],
    AIR_BIG = [0.45, 0.35, 0.25, 0.15];




const FACE_FLOOR_CSS = 9;
const FACE_LIFT = 40,
    FACE_LIFT_STEP = 4,
    FACE_WIDEN = 6;





const FACE_LIFT_MORE = 64;




const FACE_DEEP_CSS = 7.25,
    FACE_DEEP_LIFT = 96;



















function cardFace(ctx, card, cs, readPx = 0, deep = false) {
    const stats = cardStatsOn();
    const lang = currentLang();
    const base = stats ? 14.5 : 16;


    const max = readingK() > 1 ? 16 * FACE_GROW_PHONE : FACE_MAX;
    const start = readPx > base ? Math.min(max, Math.ceil(readPx * 2) / 2) : base;

    const floor = readPx > 0 ? (FACE_FLOOR_CSS * readPx) / FACE_READ_CSS : 0;
    const floor2 = deep && readPx > 0 ? (FACE_DEEP_CSS * readPx) / FACE_READ_CSS : 0;
    let maxLines = floor2 ? 6 : 2;



    const phone = readingK() > 1;
    const linesMax = phone ? 6 : 4,
        liftMax = phone ? FACE_DEEP_LIFT : FACE_LIFT_MORE;
    const f = cs.face;
    if (f && f.card === card && f.stats === stats && f.lang === lang && f.start === start && f.floor === floor && f.floor2 === floor2) return f;
    const src = [];
    if (stats) {
        for (const d of card.deltas || []) {
            if (!d) continue;
            src.push({
                text: tr(String(d.label != null ? d.label : d).trim()).trim(),
                good: !!d.good
            });
        }
    } else {
        for (const p of card.pros || []) src.push({
            text: tr(p),
            good: true
        });
        for (const c of card.cons || []) src.push({
            text: tr(c),
            good: false
        });
    }
    const airs = start > base ? AIR_BIG : AIR;
    let px = start,
        ai = 0,
        lift = 0;
    let rows, lh, fnt;
    for (;;) {
        const air = airs[ai];
        fnt = font(500, px);
        ctx.font = fnt;
        lh = px * 1.22;
        const gap = px * air;
        rows = [];
        let y = TEXT_TOP - lift + px * 0.78;
        let two = true;
        for (let i = 0; i < src.length; i++) {

            if (i > 0) y += lh + gap + (src[i].good !== src[i - 1].good ? px * Math.min(0.3, air) : 0);
            const lines = wrap(ctx, src[i].text, TEXT_W + (lift >= FACE_LIFT ? FACE_WIDEN : 0), 99);
            if (lines.length > maxLines) two = false;
            rows.push({
                good: src[i].good,
                lines,
                y
            });
            y += (lines.length - 1) * lh;
        }
        if ((two && y <= TEXT_BOTTOM) || px <= 10) break;
        if (ai < airs.length - 1) {
            ai++;
            continue;
        }
        ai = 0;
        if (two && px - 0.5 < floor && lift < FACE_LIFT) {
            lift += FACE_LIFT_STEP;
            continue;
        }
        if (px - 0.5 < floor && maxLines < linesMax) {
            maxLines++;
            continue;
        }
        if (two && px - 0.5 < floor && lift < liftMax) {
            lift += FACE_LIFT_STEP;
            continue;
        }
        if (two && px - 0.5 < floor2 && lift < FACE_DEEP_LIFT) {
            lift += FACE_LIFT_STEP;
            continue;
        }


        px = px > floor && px - 0.5 < floor ? floor :
            px > floor2 && px - 0.5 < floor2 ? floor2 : Math.ceil(px * 2 - 1) / 2;
    }
    const out = {
        card,
        stats,
        lang,
        start,
        floor,
        floor2,
        rows,
        font: fnt,
        px,
        lh,
        lift
    };
    cs.face = out;
    return out;
}







function drawTextRow(ctx, r, face, lit) {
    const good = r.good;
    const rgb = good ? GOOD_RGB : BAD_RGB;
    const x = M + 2;
    const cy = r.y - face.px * 0.26 - CHIP / 2;

    ctx.fillStyle = `rgba(${rgb},${0.13 + 0.08 * lit})`;
    rr(ctx, x, cy, CHIP, CHIP, 4);
    ctx.fill();
    ctx.strokeStyle = `rgba(${rgb},${0.26 + 0.18 * lit})`;
    ctx.lineWidth = 1;
    rr(ctx, x + 0.5, cy + 0.5, CHIP - 1, CHIP - 1, 4);
    ctx.stroke();

    const mx = x + CHIP / 2,
        my = cy + CHIP / 2;
    if (face.stats) {
        ctx.fillStyle = good ? GOOD : BAD;
        ctx.beginPath();
        ctx.arc(mx, my, 2.4, 0, Math.PI * 2);
        ctx.fill();
    } else {

        ctx.strokeStyle = good ? GOOD : BAD;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(mx - 3.6, my);
        ctx.lineTo(mx + 3.6, my);
        if (good) {
            ctx.moveTo(mx, my - 3.6);
            ctx.lineTo(mx, my + 3.6);
        }
        ctx.stroke();
    }

    ctx.fillStyle = good ?
        `rgba(${GOOD_RGB},${0.92 + 0.08 * lit})` :
        `rgba(${BAD_RGB},${0.9 + 0.1 * lit})`;
    for (let i = 0; i < r.lines.length; i++) ctx.fillText(r.lines[i], TEXT_X, r.y + i * face.lh);
}






let shineFade = 0;

function drawShine(ctx, g, t) {
    const ph = (t % SHINE_CYCLE) / SHINE_TRAVEL;
    if (ph >= 1) return NaN;
    const e = ph * ph * (3 - 2 * ph);
    const x = -CARD_W * 0.55 + e * (CARD_W * 2.1);
    const fade = Math.sin(ph * Math.PI);
    shineFade = fade;

    ctx.save();
    rr(ctx, 1, 1, CARD_W - 2, CARD_H - 2, CARD_R - 1);
    ctx.clip();
    ctx.globalAlpha *= fade;
    ctx.translate(x, CARD_H / 2);
    ctx.rotate(-0.42);
    ctx.fillStyle = g.shine;
    ctx.fillRect(-g.shineW / 2, -CARD_H, g.shineW, CARD_H * 2.4);
    ctx.restore();
    return x;
}





const GLINT_PTS = [
    [38, 34],
    [CARD_W - 38, 34],
    [38, PLATE_Y + PLATE_H - 14],
    [CARD_W - 38, PLATE_Y + PLATE_H - 14]
];

function drawGlints(ctx, bandX, lit, lift = 0) {
    const a0 = ctx.globalAlpha;
    let drew = false;
    for (let i = 0; i < 4; i++) {
        const p = i < 2 ? GLINT_PTS[i] : [GLINT_PTS[i][0], GLINT_PTS[i][1] - lift];

        const k = 1 - Math.abs(p[0] - (p[1] - CARD_H / 2) * 0.45 - bandX) / 90;
        if (k <= 0) continue;
        if (!drew) {
            ctx.save();
            ctx.strokeStyle = `rgb(${RARITY_RGB.rare})`;
            ctx.lineCap = 'round';
            ctx.lineWidth = 1.1;
            drew = true;
        }
        const r = 2.4 + k * 4;
        ctx.globalAlpha = a0 * k * shineFade * (0.34 + 0.3 * lit);
        ctx.beginPath();
        ctx.moveTo(p[0] - r, p[1]);
        ctx.lineTo(p[0] + r, p[1]);
        ctx.moveTo(p[0], p[1] - r);
        ctx.lineTo(p[0], p[1] + r);
        ctx.stroke();
    }
    if (drew) ctx.restore();
}







export const ROLL_FLIPS = 9;






export function rollFlips(t, dur) {
    return Math.floor(rollTurns(t, dur));
}

function rollTurns(t, dur) {
    if (!(dur > 0)) return ROLL_FLIPS;
    const u = clamp((+t || 0) / dur, 0, 1);
    return ROLL_FLIPS * (1 - (1 - u) * (1 - u));
}

const rollCs = new Map();
const ROLL_FLASH = 0.55;






function rollFace(roll) {
    if (!roll || !roll.faces || roll.faces.length < 2) return null;
    const c = rollTurns(roll.t, roll.dur);
    const n = Math.floor(c + 0.5);
    let li = roll.faces.indexOf(roll.landed);
    if (li < 0) li = 0;
    const id = n <= 0 && roll.from ? roll.from : roll.faces[(li + ROLL_FLIPS - n) % 2];
    const card = cardById(id) || CARDS.find((x) => x && x.id === id) || null;
    if (!card) return null;
    let cs = rollCs.get(id);
    if (!cs) {
        cs = {
            face: null
        };
        rollCs.set(id, cs);
    }
    const sx = Math.max(0.03, Math.abs(Math.cos(c * Math.PI)));
    const over = (+roll.t || 0) - roll.dur;
    const flash = over >= 0 && over < ROLL_FLASH ? 1 - over / ROLL_FLASH : 0;
    const good = (card.pros || []).length >= (card.cons || []).length;
    return {
        card,
        cs,
        sx,
        flash,
        good
    };
}

export {
    rollFace as _rollFace
};


function drawRollFlash(ctx, rf) {
    const k = rf.flash;
    const rgb = rf.good ? GOOD_RGB : BAD_RGB;
    const grow = (1 - k) * 22;
    ctx.save();
    for (let i = 0; i < 3; i++) {
        const w = 10 - i * 3.5;
        ctx.strokeStyle = `rgba(${rgb},${((0.12 + i * 0.16) * k).toFixed(3)})`;
        ctx.lineWidth = w;
        rr(ctx, -grow, -grow, CARD_W + grow * 2, CARD_H + grow * 2, CARD_R + grow);
        ctx.stroke();
    }
    ctx.restore();
}




const MYSTERY_INK = '255,212,120';

function drawMystery(ctx, card, lit, t, an = null) {
    const rarityKey = RARITY_RGB[card.rarity] ? card.rarity : 'common';
    ctx.save();
    drawCardBack(ctx, t, RARITY_RGB[rarityKey], backArt(card), 0.18 + lit * 0.6, NaN);
    ctx.restore();
    const cx = CARD_W / 2,
        cy = CARD_H * 0.44,
        r = 58;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(4,4,7,0.88)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#15131a';
    ctx.fill();
    const pulse = 0.5 + 0.12 * Math.sin((+t || 0) * 2.4);
    ctx.strokeStyle = `rgba(${MYSTERY_INK},${(pulse + 0.3 * lit).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = `rgb(${MYSTERY_INK})`;
    ctx.font = font(700, 86);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('?', cx, cy + 30);
    ctx.textAlign = 'left';



    const nm = upper(card.name ? tr(card.name) : (card.id || ''));
    const dn = an && an.deep ? Math.ceil((FACE_DEEP_CSS * an.readPx) / FACE_READ_CSS) : 0;
    const maxW = dn ? CARD_W - 60 : NAME_MAX_W - 20;
    let lines = [nm],
        size = 17,
        track = 3.2;
    const fitName = () => {
        size = Math.max(17, dn);
        track = 3.2;
        ctx.font = font(500, size);
        while (size > 9 && Math.max(...lines.map((l) => measureTracked(ctx, l, track))) > maxW) {
            if (dn && size >= dn && track > 0.4) track = Math.max(0.4, track - 0.5);
            else {
                size -= 1;
                track = Math.max(dn ? 0.4 : 1.2, track - 0.25);
            }
            ctx.font = font(500, size);
        }
    };
    fitName();
    const two = size < dn ? splitName(ctx, nm, 0, true) : null;
    if (two) {
        lines = two;
        fitName();
    }
    const ny = CARD_H * 0.74,
        step = size + 4;
    const bw = Math.min(CARD_W - 40, Math.max(...lines.map((l) => measureTracked(ctx, l, track))) + 40);
    ctx.fillStyle = 'rgba(8,8,12,0.86)';
    rr(ctx, cx - bw / 2, ny - size - 9 - (lines.length - 1) * step, bw, size + 20 + (lines.length - 1) * step, 8);
    ctx.fill();
    ctx.strokeStyle = `rgba(${MYSTERY_INK},0.4)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = `rgb(${mixRGB('228,229,236', '248,248,252', lit)})`;
    lines.forEach((l, i) => tracked(ctx, l, cx, ny - (lines.length - 1 - i) * step, track));
    ctx.restore();
}


const RGB_CACHE = new Map();

function rgbArr(s) {
    let v = RGB_CACHE.get(s);
    if (!v) {
        const p = String(s).split(',');
        v = [+p[0] || 0, +p[1] || 0, +p[2] || 0];
        RGB_CACHE.set(s, v);
    }
    return v;
}

function mixRGB(a, b, k) {
    const A = rgbArr(a),
        B = rgbArr(b);
    const m = clamp(k, 0, 1);
    return `${Math.round(A[0] + (B[0] - A[0]) * m)},` +
        `${Math.round(A[1] + (B[1] - A[1]) * m)},` +
        `${Math.round(A[2] + (B[2] - A[2]) * m)}`;
}





function rr(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
}

function wrap(ctx, text, maxW, maxLines) {
    const words = text.split(/\s+/).filter(Boolean);
    const out = [];
    let cur = '';
    for (const w0 of words) {

        const w = w0;
        if (ctx.measureText(w).width > maxW) {
            const gs = Array.from(w);
            let piece = cur ? cur + ' ' : '';
            for (const g of gs) {
                if (ctx.measureText(piece + g).width > maxW && piece.trim()) {
                    out.push(piece.trimEnd());
                    piece = '';
                    if (out.length === maxLines) return out;
                }
                piece += g;
            }
            cur = piece;
            continue;
        }
        const test = cur ? cur + ' ' + w : w;
        if (ctx.measureText(test).width > maxW && cur) {
            out.push(cur);
            cur = w;
            if (out.length === maxLines) return out;
        } else cur = test;
    }
    if (cur && out.length < maxLines) out.push(cur);
    return out;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





























import {
    loadMap,
    advanceMapTransition,
    getSpawns,
    pickMapIndex,
    SANDBOX_MAP_INDEX,
    MAPS,
    LEGACY_ROTATION,
    newMapBag,
    introMapBag,
    testMapPool,
    rotationPool,
    poolMapBag,
    unshelvedPool,
    mapDefAt,
    heldMapIndex,
} from './maps.js';
import {
    applyRemovals,
    dailyIndex,
    isDailyIndex,
    poolIdAt
} from './dailymap/pool.js';
import {
    updateEntities
} from './entities.js';
import {
    afkReason,
    awaySecs
} from './afk.js';
import {
    startPick,
    shareHand,
    updatePick,
    roomPickLimit,
    pickLimitSecs,
    ROOM_PICK_GRACE
} from './cardpick.js';
import {
    pickAllWanted,
    beginPickAll,
    applyPaFlow,
    tickPickAll,
    FASTPICK_CV,
    AWAY_WAIT
} from './pickall.js';
import {
    respawnPlayer
} from '../core/player.js';
import {
    baseStats,
    recomputeDerived,
    applyGear,
    rebuildCards,
    deriveStats
} from '../combat/stats.js';
import {
    sanitizeGear,
    isPlainGear,
    sameGear,
    gearAtLevel,
    GEAR_CV
} from '../combat/guns.js';
import {
    tiersAtLevel,
    sameTiers,
    applyWear,
    tiersCode
} from '../combat/wear.js';
import {
    happytime
} from '../sdk.js';
import {
    startGameplay,
    stopGameplay
} from './gameplay.js';
import {
    mulberry32
} from '../shared.js';
import {
    startTutorial,
    updateTutorial,
    endTutorial
} from './tutorial.js';
import {
    clickIdx,
    hoverMovedIdx,
    consumeClick
} from './pointer.js';
import {
    adDoublePending,
    adDoubleWatch,
    adDoubleOn,
    adDoubleState
} from './addouble.js';
import {
    spinEffect,
    pointsToWin,
    CLASSIC_POINTS,
    OPENING_PICKS,
    SOCIAL_CV
} from './modifiers.js';
import {
    isFirstTo
} from './winrule.js';
import {
    queueSpin,
    tickSpin
} from './spin.js';
import {
    newReady,
    updateReady
} from './readyup.js';
import {
    track
} from '../analytics.js';
import {
    tutHow
} from './progress.js';
import {
    t,
    N_,
    upper
} from '../i18n.js';
import {
    myPool,
    poolForLevel,
    cardShopOn
} from './unlocks.js';
import {
    botProfile,
    getProgress,
    levelFromXp
} from './progression.js';
import {
    openPack,
    updatePack,
    packBusy,
    packCutting,
    packSkip,
    packDismiss
} from './cardpack.js';
import {
    introMatchOf,
    FIRST_MATCH
} from './intro.js';
import {
    contentLevel,
    capPool,
    rotationSize,
    mapsOff,
    CONTENT_VERSION
} from './update.js';
import {
    tourNext,
    tourReset,
    tourMatch
} from './maptour.js';
import {
    feedbackBusy
} from './feedback.js';
import {
    teleState,
    battleFields,
    matchEndFields,
    dmField
} from '../telemetry.js';
import {
    loadStats
} from './stats.js';
import {
    endGuide,
    noteMatchStart
} from './shopguide.js';
import {
    ltmOfGame,
    isPickEnemy,
    isLtm,
    ltmProps
} from './ltm.js';
import {
    ggReset,
    ggApplyLevels,
    ggOnKill,
    ggTick,
    ggLeader,
    isGunGame
} from './gungame.js';
import {
    partyAtEnd,
    goToParty,
    partyRoomLeft
} from '../social.js';






function noMatchYet() {
    try {
        return (loadStats().matches | 0) === 0 && tutHow() !== 'b';
    } catch (e) {
        return false;
    }
}

const HALVES_PER_POINT = 2;
const ROUND_BEAT = 1.4;
const SPAWN_BEAT = 0.35;
const INPUT_LOCK = 0.2;




export const BATTLE_OVERTIME = 60;
export const BATTLE_LIMIT = 120;
const AUTO_PLAY_AGAIN = false;
const AUTO_AGAIN = 10;
const REMATCH_SECS = 15;
const AUTO_IDLE_MAX = 30;
const SANDBOX_RESPAWN = 1.0;








export function createMatch(game) {
    const match = {

        points: [0, 0],
        half: [0, 0],
        ppr: 1,
        battleWin: 0,
        battleOnly: false,
        round: 0,
        mapIndex: 0,
        lastMapIndex: -1,
        lastMapKey: -1,
        mapBag: null,
        intro: 0,
        first: false,
        state: 'menu',
        timer: 0,

        winner: -1,
        lastPointWinner: -1,
        lastKillWinner: -1,
        isTransitioning: false,
        hidden: false,

        lockT: INPUT_LOCK,
        pickQueue: [],
        pending: null,
        reloadMap: true,
        gameplayActive: false,
        gameplayWant: false,
        wired: false,
        game: null,

        flowN: 0,
        lastFlowN: -1,
        picker: -1,
        pa: null,
        pickSeed: 0,
        flowReload: false,

        meta: null,
        roundsTotal: 0,
        roundsPlayed: 0,
        firstTo: 0,
        activeSlots: null,
        suddenDeath: false,
        standings: null,
        lastRoundWinners: [],

        pointsToWin: CLASSIC_POINTS,
        sandbox: false,
        ltm: '',
        localMeta: null,
        spinRounds: 0,
        ready: null,
        rageQuit: null,

        endSel: 0,
        endAuto: -1,




        endPhase: 'rewards',
        rematchT: 0,
        idleT: 0,
        battleAt: 0,


        setHidden(hidden) {
            this.hidden = !!hidden;
            const online = this.game && this.game.online;



            if (this.hidden && this.state === 'fighting' && !online) enterPaused(this, true);
            else if (!this.hidden && this.state === 'paused') stopGameplay(this);


        },
    };

    if (game) wire(match, game);
    return match;
}


export function updateMatch(game) {
    const m = game.match;
    if (!m) return;
    if (!m.wired) wire(m, game);

    const rdt = (game.time && game.time.realDt) || 0;
    if (m.lockT > 0) m.lockT -= rdt;



    if (game.net && game.net.forfeitPending) {


        game.net.forfeitPending = false;
        if (m.state === 'matchEnd') {} else if (m.state !== 'menu' && m.round >= 1) forfeitWin(m);
        else game.net.abortPending = N_('OPPONENT LEFT');
    }
    if (game.net && game.net.abortPending) {
        game.net.consumeAbort();
        resetToMenu(m);
        game.state = m.state;
        return;
    }


    tickSpin(game);





    advanceMapTransition(game);


    if (game.map && game.map.swapped) {
        game.map.swapped = false;
        restandPlayers(m, game);
    }





    updateEntities(game);

    const net = netOf(game);
    if (net && net.slot !== 0) {
        updateFollower(m, game, rdt);
        return;
    }

    switch (m.state) {
        case 'menu':
            if (game.net && game.net.updateMenu) {

                const act = m.lockT <= 0 ? game.net.updateMenu(game) : null;
                if (act === 'local') {
                    enterReady(m);
                } else if (act === 'tutorial') {
                    track('tutorial_start');

                    startTutorial(game);
                }

            } else if (m.lockT <= 0 && anyConfirm(game)) {
                startMatch(m);
            }
            break;

        case 'ready':
            {
                const out = m.lockT <= 0 ? updateReady(m.ready || (m.ready = newReady()), game) : null;
                if (out === 'back') resetToMenu(m);
                else if (out === 'go') startLocalMatch(m);
                break;
            }

        case 'cardPick':
            if (m.pa) {

                const out = tickPickAll(game, m, rdt, true);
                if (out === 'reveal') emitFlow(m);
                else if (out === 'spawn') {
                    m.pa = null;
                    game.pick = null;
                    enterSpawning(m);
                }
                break;
            }
            updatePick(game);
            if (game.pick && game.pick.done) beginNextPick(m);
            else if (pickAbandoned(m, game)) {



                track('pick_skipped', {
                    gone: pickerGone(game) ? 1 : 0
                });
                game.pick = null;
                beginNextPick(m);
            }
            break;

        case 'spawning':
            {
                m.timer += rdt;
                const mapReady = !game.map || game.map.ready !== false;


                const synced = !net || net.isSynced() || m.timer > 3;

                if ((mapReady || m.timer > 1.6) && m.timer >= SPAWN_BEAT && synced) enterFighting(m);
                break;
            }

        case 'tutorial':
            {





                const out = updateTutorial(game);
                if (out) leaveTutorialTo(game, out);
                break;
            }

        case 'fighting':
            trackIdle(m, game, rdt);



            tickBattleClock(m, game, rdt);
            if (m.ltm === 'gungame') {

                if (!m.isTransitioning && ggTick(m, game, rdt, true) === 'timeup') ggFinish(m, ggLeader(m));
            } else if (m.meta) checkRoundOver(m);
            if (m.state === 'fighting' && !m.isTransitioning && battleLimitOn(m) && m.fightT >= BATTLE_LIMIT) timeUp(m);
            if (m.sandbox) updateSandbox(m, game, rdt);
            if (!net && m.state === 'fighting' && anyPause(game)) enterPaused(m);
            break;

        case 'paused':
            if (m.lockT <= 0 && !m.hidden && (anyConfirm(game) || anyPause(game))) {
                setState(m, 'fighting');
                startGameplay(m);
            }
            break;

        case 'roundEnd':
            m.timer -= rdt;
            if (m.timer <= 0) resolvePending(m);
            break;

        case 'matchEnd':
            updateMatchEnd(m, game, rdt);
            break;
    }

    game.state = m.state;
}






function updateFollower(m, game, rdt) {
    switch (m.state) {
        case 'cardPick':
            if (m.pa) tickPickAll(game, m, rdt, false);
            else updatePick(game);
            break;
        case 'roundEnd':
            m.timer -= rdt;
            break;
        case 'fighting':
            trackIdle(m, game, rdt);


            tickBattleClock(m, game, rdt);
            if (m.sandbox) updateSandbox(m, game, rdt);
            if (m.ltm === 'gungame') ggTick(m, game, rdt, false);
            break;
        case 'matchEnd':
            updateMatchEnd(m, game, rdt);
            break;
    }
    game.state = m.state;
}





function localInput(game) {
    const net = netOf(game);
    const P = game.input && game.input.players;
    return P ? P[net ? net.slot : 0] : null;
}


function trackIdle(m, game, rdt) {
    const s = localInput(game);
    const ptr = game.input && game.input.pointer;
    const busy = s && (s.moveX || s.moveY || s.jumpHeld || s.shootHeld || s.blockPressed);
    if (busy || (ptr && ptr.moved)) m.idleT = 0;
    else m.idleT += rdt;
}





function canRematch(m, game) {
    const net = netOf(game);
    if (!net || typeof net.askRematch !== 'function') return false;
    if (m.rageQuit || net.peerGone) return false;

    if (m.ltm) return false;
    return true;
}


function winMargin(m, net) {
    const pts = Array.isArray(m.points) ? m.points : [];
    const me = net && net.slot >= 0 ? net.slot : 0;
    let best = 0;
    for (let i = 0; i < pts.length; i++)
        if (i !== me) best = Math.max(best, pts[i] | 0);
    return (pts[me] | 0) - best;
}


function toRewards(m) {
    m.endPhase = 'rewards';
    m.endSel = 0;
    armMatchEnd(m);
}






function updateRematch(m, game, rdt) {
    const net = netOf(game);
    if (!net) {
        toRewards(m);
        return;
    }
    const r = net.rematch || {
        n: 0,
        of: 0,
        sent: false,
        declined: false
    };


    if (r.declined || net.peerGone || m.rageQuit) {
        toRewards(m);
        return;
    }

    m.rematchT -= rdt;
    if (m.rematchT <= 0) {
        if (net.declineRematch) net.declineRematch();
        toRewards(m);
        return;
    }

    const p = localInput(game);
    let step = 0,
        confirm = false;
    if (p) {
        if (p.leftPressed) step--;
        if (p.rightPressed) step++;
        if (p.confirmPressed) confirm = true;
    }
    if (step) m.endSel = 1 - m.endSel;
    const hov = hoverMovedIdx(game, 'matchend');
    if (hov >= 0) m.endSel = hov;
    const click = clickIdx(game, 'matchend');
    if (click >= 0) {
        m.endSel = click;
        confirm = true;
    }
    if (!confirm) return;

    if (m.endSel === 0) {

        if (!r.sent && net.askRematch) net.askRematch({
            margin: winMargin(m, net)
        });
        return;
    }
    if (net.declineRematch) net.declineRematch();
    toRewards(m);
}

function updateMatchEnd(m, game, rdt) {
    if (m.lockT > 0) return;


    if (feedbackBusy()) {
        m.endAuto = -1;
        return;
    }
    if (m.endPhase === 'rematch') {
        updateRematch(m, game, rdt);
        return;
    }
    const s = localInput(game);

    const P = (game.input && game.input.players) || [];
    const net = netOf(game);
    const pads = net ? [s] : P;
    let step = 0,
        confirm = false;
    for (const p of pads) {
        if (!p) continue;
        if (p.leftPressed) step--;
        if (p.rightPressed) step++;
        if (p.confirmPressed) confirm = true;
    }


    const aw = game.award;
    let revealing = !!(aw && typeof aw.revealing === 'function' && aw.revealing());
    if (confirm && revealing) {
        if (typeof aw.skip === 'function') aw.skip(game);
        confirm = false;
    }



    if (revealing && aw && aw.a && aw.a.hold > 0) {
        if (clickIdx(game, 'matchend') >= 0) consumeClick(game);
        return;
    }




    if (!revealing && aw && aw.pack && !aw.packOpened) {
        aw.packOpened = true;
        openPack(game, aw.pack);
    }



    if (!revealing && aw && typeof aw.nextPack === 'function' && !packBusy(game)) {
        try {
            if (!aw.nextPack(game)) aw.nextPack = null;
        } catch (e) {
            aw.nextPack = null;
        }
    }
    updatePack(game);
    if (packBusy(game)) {
        revealing = true;
        if (confirm) {



            if (!packCutting(game) && !packSkip(game)) packDismiss(game);
            confirm = false;
        }
        if (packBusy(game)) return;
    }



    if (aw && adDoublePending(aw)) return;
    if (clickIdx(game, 'enddbl') >= 0) {
        consumeClick(game);
        m.endAuto = -1;
        m.endDbl = false;
        adDoubleWatch(game, aw);
        return;
    }



    const n = endShopOn(game) ? 3 : 2;
    if (m.endSel >= n) m.endSel = 0;
    const dblOn = !revealing && !firstMatchEnd(m) && adDoubleReady(game, aw);
    let moved = false;
    if (!dblOn) m.endDbl = false;
    else {
        let my = 0;
        for (const p of pads)
            if (p && typeof p.moveY === 'number' && Math.abs(p.moveY) > 0.5) my = Math.sign(p.moveY);
        if (my && my !== m.endDblMY) {
            if (my < 0 && !m.endDbl) {
                m.endDbl = true;
                m.endAuto = -1;
                moved = true;
            } else if (my > 0) m.endDbl = false;
        }
        m.endDblMY = my;
        if (step) {

            const order = [0, -1];
            for (let i = 1; i < n; i++) order.push(i);
            let at = m.endDbl ? 1 : m.endSel === 0 ? 0 : m.endSel + 1;
            at = (((at + step) % order.length) + order.length) % order.length;
            if (order[at] < 0) m.endDbl = true;
            else {
                m.endDbl = false;
                m.endSel = order[at];
            }
            m.endAuto = -1;
            step = 0;
            moved = true;
        }
        if (hoverMovedIdx(game, 'enddbl') >= 0) {
            m.endDbl = true;
            m.endAuto = -1;
            moved = true;
        }
        if (m.endDbl && confirm) {
            adDoubleWatch(game, aw);
            return;
        }
    }
    if (m.endDbl) confirm = false;







    const sg = n === 3 ? endGuide(game, m) : null;
    if (sg && sg.loud) m.endAuto = -1;
    if (step) {
        m.endSel = (((m.endSel + step) % n) + n) % n;
        m.endAuto = -1;
    }
    const hov = hoverMovedIdx(game, 'matchend');
    if (hov >= 0) {
        if (hov !== m.endSel) m.endAuto = -1;
        m.endSel = hov;
        m.endDbl = false;
    }
    const click = clickIdx(game, 'matchend');
    if (click >= 0) {
        m.endSel = click;
        confirm = true;
    }
    if (sg && (step || moved || hov >= 0 || click >= 0)) sg.touched = true;
    if (sg && !revealing && !sg.chose) {
        sg.chose = true;
        if (sg.on && !sg.touched && !confirm && !endRoomOn(game) && !endPartyOn(game)) m.endSel = 1;
    }

    let auto = false;
    if (m.endAuto > 0 && !revealing) {
        m.endAuto -= rdt;
        if (m.endAuto <= 0) {
            m.endSel = 0;
            confirm = true;
            auto = true;
        }
    }
    if (!confirm) return;
    m.endAuto = -1;


    const party = m.endSel === 0 && endPartyOn(game);
    noteEndChoice(m, game, party ? 'party' : m.endSel === 0 ? 'again' : n === 3 && m.endSel === 1 ? 'cards' : 'menu', auto, sg);
    if (party) toTheParty(m, game);
    else leaveEnd(m, game, m.endSel, n, auto);
}


function adDoubleReady(game, aw) {
    try {
        const st = adDoubleState(aw);
        return adDoubleOn(game, aw) && (st === 'ready' || st === 'blocked');
    } catch (e) {
        return false;
    }
}











function leaveEnd(m, game, sel, n, auto) {
    const again = sel === 0;
    const shop = !again && n === 3 && sel === 1;


    const online = netOf(game) || (game && game.online && game.net ? game.net : null);
    const leave = again ? online : netOf(game);

    const ltm = isLtm(m.ltm);


    let againAct = ltm ? 'ltm' : 'quick';
    if (again && online && typeof online.playAgainAction === 'function') {
        try {
            againAct = online.playAgainAction(ltm) || againAct;
        } catch (e) {}
    }
    const go = () => {
        if (m.state !== 'menu') return;
        if (again && online) {
            if (online.requestOnline) online.requestOnline(againAct);
        } else if (again) enterReady(m);

        else if (shop) {
            try {
                game.openShop('', '', 'end');
            } catch (e) {}
        }
    };
    const exit = again ? (auto ? 'auto' : 'again') : shop ? 'shop' : 'menu';





    if (again && endRoomOn(game)) {
        online.backToRoom();
        resetToMenu(m);
        try {
            if (typeof game.adBreak === 'function') game.adBreak(() => {}, exit, 'room');
        } catch (e) {}
        return;
    }

    const video = typeof game.adBreak === 'function' && game.adBreak(go, exit, again && online ? againAct : '') === true;


    if (leave && !again) {
        try {
            partyRoomLeft(leave);
        } catch (e) {}
    }
    if (leave) exitOnlineMatch(m, game);
    else resetToMenu(m);
    if (!video) go();
}





function noteEndChoice(m, game, pick, auto, sg) {
    try {
        const aw = game && game.award;
        track('end_choice', {
            pick,
            auto: auto ? 1 : 0,
            g: sg && sg.on ? sg.lvl : 0,
            n: sg ? sg.n : 0,
            won: aw && aw.s && aw.s.won ? 1 : 0,
            first: firstMatchEnd(m) ? 1 : 0,
        });
    } catch (e) {}
}






export function endShopOn(game) {
    return !!(game && typeof game.openShop === 'function' && cardShopOn());
}






export function endRoomOn(game) {
    const net = netOf(game);
    return !!(net && typeof net.canBackToRoom === 'function' && net.canBackToRoom());
}


function ltmFields(m) {
    return ltmProps((m && m.ltm) || '');
}













export function endPartyOn(game) {
    if (!netOf(game)) return false;
    let p = null;
    try {
        p = partyAtEnd(game);
    } catch (e) {
        p = null;
    }
    if (!p) return false;
    if (endRoomOn(game) && (p.lead || p.leaderHere)) return false;
    return p.lead ? p.apart : true;
}









function toTheParty(m, game) {
    const net = game.net;
    const go = () => {
        if (m.state !== 'menu') return;
        try {
            goToParty(game);
        } catch (e) {}
    };
    const video = typeof game.adBreak === 'function' && game.adBreak(go, 'menu') === true;
    exitOnlineMatch(m, game);
    if (net && net.menu) {
        net.menu.screen = 'main';
        net.menu.sel = 0;
        net.message = null;
    }
    if (!video) go();
}

function netOf(game) {
    return (game && game.online && game.net && game.net.playing) ? game.net : null;
}

function exitOnlineMatch(m, game) {
    if (game.net) game.net.leaveRoom();
    resetToMenu(m);
}





function wire(m, game) {
    m.game = game;
    if (m.wired) return;
    m.wired = true;

    if (game.events && game.events.on) {
        game.events.on('kill', (e) => onKill(m, e));
    }


    if (!game.map) loadMap(game, heldMapIndex(m.mapIndex));
    game.state = m.state;
}





function setState(m, s) {
    if (s !== 'cardPick') m.pa = null;
    m.state = s;
    teleState(m, s);
    if (m.game) m.game.state = s;
    if (s !== 'fighting' && m.game) m.game.overtime = false;
    emitFlow(m);
}





function emitFlow(m) {
    const game = m.game;
    const net = netOf(game);
    if (!net || net.slot !== 0) return;
    if (m.state === 'menu' || m.state === 'paused') return;
    const f = {
        k: 'flow',
        n: ++m.flowN,
        state: m.state,
        mapIndex: m.mapIndex,
        points: m.points.slice(),
        half: m.half.slice(),
        round: m.round,
        winner: m.winner,
        lastKillWinner: m.lastKillWinner,
        pending: m.pending,
        reload: !!m.flowReload,
        ptw: m.pointsToWin,
        bw: m.battleWin | 0,
        bo: !!m.battleOnly,
    };
    if (m.rageQuit) f.rq = m.rageQuit;
    if (m.meta) {
        f.rp = m.roundsPlayed;
        f.rt = m.roundsTotal;
        f.sd = !!m.suddenDeath;
        if (m.firstTo) f.ft = m.firstTo;
        if (m.activeSlots) f.active = m.activeSlots.slice();
        if (m.lastRoundWinners && m.lastRoundWinners.length) f.rw = m.lastRoundWinners.slice();
        if (m.state === 'matchEnd' && m.standings) f.standings = m.standings;
    }
    if (m.state === 'cardPick') {
        f.picker = m.picker;
        f.pickSeed = m.pickSeed;


        if (m.pa) {
            f.pa = {
                seed: m.pa.seed,
                order: m.pa.order.slice()
            };
            if (m.pa.list) f.pl = m.pa.list.map((e) => e.slice());
        }
    }
    net.send(f);
}

function startMatch(m) {
    const game = m.game;
    m.idleT = 0;
    m.meta = roomsMeta(m);
    m.ltm = ltmOfGame(game);
    m.startedAt = Date.now();
    m.battleAt = 0;


    m.intro = (m.meta && m.meta.sandbox) ? 0 : introMatchOf(game);




    m.first = false;
    if (game.online && !m.sandbox && !(m.meta && m.meta.sandbox)) {
        try {
            m.first = noMatchYet();
        } catch (e) {
            m.first = false;
        }
    }

    try {
        noteMatchStart(!!game.online);
    } catch (e) {}

    game.sessionPlays = (game.sessionPlays | 0) + 1;

    track('match_start', {
        online: !!game.online,
        mode: (m.meta && m.meta.mode) || 'ffa',
        players: (game.players || []).length,
        rounds: (m.meta && m.meta.rounds) || 0,
        mods: Object.keys((game.mods) || {}).join(',').slice(0, 80),
        intro: m.intro,
        ...ltmFields(m),
    });
    m.round = 0;
    m.sandbox = !!(m.meta && m.meta.sandbox);


    m.mapIndex = m.sandbox ? SANDBOX_MAP_INDEX :
        nextMap(m, true);
    m.winner = -1;
    m.lastPointWinner = -1;
    m.lastKillWinner = -1;
    m.reloadMap = true;
    m.isTransitioning = true;
    m.suddenDeath = false;
    m.activeSlots = null;
    m.standings = null;
    m.lastRoundWinners = [];
    m.rageQuit = null;
    m.pointsToWin = pointsToWin(modsOf(m));


    if (m.intro === 1 && !m.meta) m.pointsToWin = FIRST_MATCH.pointsToWin;
    m.spinRounds = spinRoundsOf(m);
    clearBullets(game);
    resetPlayers(game);


    preloadMap(m, game);
    if (m.meta) {

        const slots = allSlots(m);
        const n = Math.max(2, slots.length ? slots[slots.length - 1] + 1 : 2);
        m.points = new Array(n).fill(0);
        m.half = new Array(n).fill(0);
        m.ppr = pprOf(m);
        m.roundsTotal = Math.max(1, m.meta.rounds | 0);
        m.roundsPlayed = 0;
        m.firstTo = firstToOf(m);


        m.pickQueue = m.sandbox ? [] : openingPicks(m, slots);

        if (m.ltm === 'gungame') {
            m.pickQueue = [];
            ggReset(m, game);
        }
    } else {
        m.points = [0, 0];
        m.half = [0, 0];
        m.ppr = 1;
        m.roundsTotal = 0;
        m.roundsPlayed = 0;
        m.firstTo = 0;


        m.pickQueue = openingPicks(m, [0, 1]);
    }
    beginNextPick(m);
}

function beginNextPick(m) {
    const game = m.game;




    if (!m.pa && m.pickQueue.length > 1 && pickAllWanted(game, m.pickQueue)) {
        if (beginPickAll(game, m, m.pickQueue.slice())) {
            m.lockT = INPUT_LOCK;
            setState(m, 'cardPick');
        } else {
            game.pick = null;
            enterSpawning(m);
        }
        return;
    }




    const at = (i) => (game.players && game.players[i]) || null;


    const gone = (game.net && game.net.departed) || {};
    while (m.pickQueue.length && gone[m.pickQueue[0]]) m.pickQueue.shift();
    while (m.pickQueue.length) {
        const p = at(m.pickQueue[0]);
        if (!p || (p.pickSkip | 0) <= 0) break;
        p.pickSkip = (p.pickSkip | 0) - 1;
        m.pickQueue.shift();
        if (game.events) game.events.emit('pickSkipped', {
            player: p
        });
    }
    if (!m.pickQueue.length) {
        game.pick = null;
        enterSpawning(m);
        return;
    }
    const pi = m.pickQueue.shift();
    const dbl = at(pi);
    if (dbl && (dbl.pickTwo | 0) > 0) {
        dbl.pickTwo = (dbl.pickTwo | 0) - 1;
        m.pickQueue.unshift(pi);
        if (game.events) game.events.emit('pickDoubled', {
            player: dbl
        });
    }
    const net = netOf(game);
    const count = pickCountOf(m);
    if (net) {



        m.picker = pi;
        m.pickSeed = (game.rng() * 0x100000000) >>> 0;
        net.barrier();


        shareHand(game, startPick(game, pi, count, mulberry32(m.pickSeed), m.pickSeed));
    } else {
        startPick(game, pi, count);
    }
    m.lockT = INPUT_LOCK;
    setState(m, 'cardPick');
}


function pickerGone(game) {
    const pk = game.pick;
    const gone = game.net && game.net.departed;
    return !!(pk && gone && gone[pk.player]);
}










function pickAbandoned(m, game) {
    const pk = game.pick;
    const net = netOf(game);
    if (!pk || !net || pk.done || pk.locked || pk.pendingLock) return false;
    if (pk.player === net.slot) return false;
    if (pickerGone(game)) return true;
    if (awaySecs(game, pk.player) >= AWAY_WAIT && pk.t >= AWAY_WAIT) return true;


    const limit = contentLevel(game) >= FASTPICK_CV ? pickLimitSecs(game) : roomPickLimit(game);
    return limit > 0 && pk.t > limit + ROOM_PICK_GRACE;
}

function enterSpawning(m) {
    const game = m.game;
    m.flowReload = !!(m.reloadMap || !game.map);
    if (m.reloadMap || !game.map) installArena(game, m.mapIndex);
    m.reloadMap = false;
    m.lastMapIndex = m.mapIndex;
    m.lastMapKey = mapKeyOf(game, m.mapIndex);
    const net = netOf(game);
    if (net && net.slot === 0) net.barrier();

    spawnAllPlayers(m, game);
    clearBullets(game);

    m.round++;
    m.timer = 0;
    m.isTransitioning = true;
    setState(m, 'spawning');
}












export function ensureStatBlock(game, p) {
    if (!p || p.stats) return;
    const s = baseStats(game.mods || null);
    if (p.gear) applyGear(s, p.gear, game.mods || null);
    if (p.wear) {
        applyWear(s, p.wear);
        deriveStats(s, game.mods || null);
    }
    p.stats = s;
    recomputeDerived(p);
}

export function ensureStatBlocks(game) {
    for (const p of (game.players || [])) ensureStatBlock(game, p);
}














function preloadMap(m, game) {


    if (game.map && game.map.index === m.mapIndex && game.map.preloaded) return;
    loadMap(game, m.mapIndex);
    game.map.preloaded = true;
    const players = game.players || [];
    const spawns = spawnPoints(m, game);
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        const sp = spawns[i] || spawns[0];
        if (!p || !sp) continue;
        p.x = sp.x;
        p.y = sp.y;
        p.vx = 0;
        p.vy = 0;
    }
    if (game.camera) game.camera._first = true;
}






function installArena(game, i) {
    const pre = game.map && game.map.preloaded ? game.map : null;
    const map = loadMap(game, i);
    if (!pre || pre.index !== map.index || pre.slabs.length !== map.slabs.length) return;
    for (let k = 0; k < map.slabs.length; k++) {
        const a = pre.slabs[k],
            b = map.slabs[k];
        b.ox = a.ox;
        b.oy = a.oy;
        b.from = a.from;
        b.delay = a.delay;
    }
    map.transition.t = pre.transition.t;
    map.transition.done = pre.transition.done;
    map.ready = pre.ready;


    if (map.standIn && map.transition.hold > 0) {
        map.transition.done = false;
        map.ready = false;
    }
}


function spawnPoints(m, game) {
    const players = game.players || [];
    let spawns = null;


    const slots = players.map((_, i) => i);
    const layout = !m.meta || players.length < 3 ? null :
        teamsIn(m, slots) ? {
            teams: slots.map((s) => teamOfSlot(m, s))
        } : {
            ffa: true
        };
    try {
        spawns = getSpawns(game.map, players.length, layout);
    } catch (e) {
        spawns = null;
    }
    if (!spawns || !spawns.length) spawns = (game.map && game.map.spawns) || [];
    return spawns;
}

function spawnAllPlayers(m, game) {
    const players = game.players || [];
    ensureStatBlocks(game);
    const spawns = spawnPoints(m, game);
    for (let i = 0; i < players.length; i++) {
        const sp = spawns[i] || spawns[0] || {
            x: 480 + i * 960,
            y: 780
        };
        try {
            respawnPlayer(players[i], sp);
        } catch (e) {}
    }
    if (m.meta) {
        const departed = (game.net && game.net.departed) || {};
        for (const p of players) {
            if (!p) continue;
            const benched = (m.activeSlots && m.activeSlots.indexOf(p.index) < 0) || departed[p.index];
            if (benched) {
                p.dead = true;
                p.hp = 0;
            }
        }
    }
}









function restandPlayers(m, game) {
    if (m.state === 'spawning') spawnAllPlayers(m, game);
    else if (m.state === 'cardPick' && game.map.preloaded) {
        const players = game.players || [];
        const spawns = spawnPoints(m, game);
        for (let i = 0; i < players.length; i++) {
            const p = players[i];
            const sp = spawns[i] || spawns[0];
            if (!p || !sp) continue;
            p.x = sp.x;
            p.y = sp.y;
            p.vx = 0;
            p.vy = 0;
        }
    } else return;
    if (game.camera) game.camera._first = true;
}







function updateSandbox(m, game, rdt) {
    const net = netOf(game);
    const me = (game.players || [])[net ? net.slot : 0];
    if (!me || !me.dead) return;
    me.sandboxDeadT = (me.sandboxDeadT || 0) + rdt;
    if (me.sandboxDeadT < SANDBOX_RESPAWN) return;
    me.sandboxDeadT = 0;
    const sp = sandboxSpawn(game, me.index);
    try {
        respawnPlayer(me, sp);
    } catch (e) {
        return;
    }
    if (net && net.sandboxRespawn) net.sandboxRespawn(sp);
}


export function sandboxSpawn(game, slot) {
    const n = Math.max(2, (game.players || []).length);
    let spawns = null;
    try {
        spawns = getSpawns(game.map, n, {
            ffa: true
        });
    } catch (e) {
        spawns = null;
    }
    if (!spawns || !spawns.length) spawns = (game.map && game.map.spawns) || [];
    return spawns[slot % spawns.length] || spawns[0] || {
        x: 520,
        y: 1780
    };
}

function enterFighting(m) {
    m.isTransitioning = false;
    m.lockT = 0;
    m.battleAt = Date.now();
    m.fightT = 0;
    setState(m, 'fighting');
    startGameplay(m);
}


function enterPaused(m, quiet = false) {
    if (!quiet) stopGameplay(m);
    m.lockT = INPUT_LOCK;
    setState(m, 'paused');
}

function enterMatchEnd(m) {
    stopGameplay(m);
    try {
        const game = m.game;
        const net = game && game.net;
        const me = net && net.slot >= 0 ? net.slot : 0;


        const seats = (game && game.players) || [];
        const opp = seats.find((p, i) => p && i !== me);
        track('match_end', {
            online: !!(game && game.online),
            secs: m.startedAt ? Math.round((Date.now() - m.startedAt) / 1000) : 0,
            rounds: m.roundsPlayed | 0,
            result: m.winner === me ? 'win' : m.winner >= 0 ? 'loss' : 'none',
            forfeit: !!m.rageQuit,
            ...ltmFields(m),


            ew: game && game.net && game.net.eased ? 1 : 0,
            wt: tiersCode(seats[me] && seats[me].wear),
            owt: tiersCode(opp && opp.wear),
            ...matchEndFields(),
        });
    } catch (e) {}
    try {
        happytime();
    } catch (e) {}
    m.lockT = 0.7;
    openMatchEnd(m);
    setState(m, 'matchEnd');
}







function openMatchEnd(m) {
    armMatchEnd(m);


    const first = firstMatchEnd(m);



    if (!first && canRematch(m, m.game)) {
        const net = netOf(m.game);
        try {
            if (net.declineRematch) net.declineRematch();
        } catch (e) {}
    }
    m.endPhase = 'rewards';
    m.rematchT = REMATCH_SECS;
    if (first) m.endAuto = -1;
}








export function firstMatchEnd(m) {
    return !!(m && ((m.intro === 1 && !m.meta) || m.first));
}

function armMatchEnd(m) {
    m.endSel = 0;




    const live = !!(m.game && m.game.input && m.game.input.pointer);
    m.endAuto = AUTO_PLAY_AGAIN && live && m.idleT < AUTO_IDLE_MAX ? AUTO_AGAIN : -1;
}







export function leaveTutorialTo(game, why = 'menu') {
    const m = game.match;
    endTutorial(game, why);
    if (m) resetToMenu(m);
    const menu = game.net && game.net.menu;
    if (why !== 'matched' && menu && menu.screen !== 'searching') {
        menu.screen = 'main';
        menu.sel = 0;
    }
}

function resetToMenu(m) {
    const game = m.game;


    stopGameplay(m);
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
    m.lockT = INPUT_LOCK;
    m.meta = null;
    m.sandbox = false;
    m.roundsTotal = 0;
    m.roundsPlayed = 0;
    m.firstTo = 0;
    m.activeSlots = null;
    m.suddenDeath = false;
    m.standings = null;
    m.lastRoundWinners = [];
    m.points = [0, 0];
    m.localMeta = null;
    m.spinRounds = 0;
    m.pointsToWin = CLASSIC_POINTS;
    m.ready = null;
    m.rageQuit = null;
    m.mapBag = null;
    m.intro = 0;
    m.first = false;
    m.ltm = '';
    game.pick = null;
    game.spin = null;
    if (!netOf(game)) game.mods = null;
    clearBullets(game);
    resetPlayers(game);
    setState(m, 'menu');
}





function onKill(m, e) {


    const net = netOf(m.game);
    if (net && net.slot !== 0) return;

    if (m.ltm === 'gungame') {
        const r = ggOnKill(m, e);
        if (r === 'end') ggFinish(m, m.lastKillWinner);
        else if (r === 'kill') emitFlow(m);
        return;
    }


    if (m.meta) return;


    if (m.state !== 'fighting' || m.isTransitioning) return;
    m.isTransitioning = true;



    const target = e && e.target;
    const targetIdx = target && typeof target.index === 'number' ? target.index : 0;
    const winner = 1 - targetIdx;

    m.half[winner]++;
    m.lastKillWinner = winner;
    stopGameplay(m);

    if (m.half[winner] >= HALVES_PER_POINT) {
        m.points[winner]++;
        m.half[0] = 0;
        m.half[1] = 0;
        m.lastPointWinner = winner;

        if (m.points[winner] >= m.pointsToWin) {
            m.winner = winner;
            m.pending = 'matchEnd';
        } else {
            m.mapIndex = nextMap(m);
            m.reloadMap = true;


            m.pickQueue = laterPicks(m, m.ltm === 'pickenemy' ? [1 - winner, winner] : [1 - winner]);
            m.pending = m.pickQueue.length ? 'pick' : 'respawn';
        }
    } else {
        m.reloadMap = false;
        m.pending = 'respawn';
    }

    trackBattleEnd(m, [winner]);
    m.timer = ROUND_BEAT;
    setState(m, 'roundEnd');
}






function ggFinish(m, slot) {
    m.isTransitioning = true;
    stopGameplay(m);
    m.winner = slot;
    m.lastPointWinner = slot;
    m.lastKillWinner = slot;
    m.lastRoundWinners = [slot];
    m.roundsPlayed = m.roundsTotal;
    m.standings = computeStandings(m);
    m.pending = 'matchEnd';
    trackBattleEnd(m, [slot]);
    m.timer = ROUND_BEAT;
    setState(m, 'roundEnd');
}







function trackBattleEnd(m, winSlots) {
    try {
        const game = m.game;
        const net = netOf(game);
        const me = net ? net.slot : 0;
        const pts = Array.isArray(m.points) ? m.points : [];
        const teams = !!(m.meta && m.meta.mode === 'teams');
        let best = 0;
        for (let s = 0; s < pts.length; s++) {
            if (s === me || (teams && teamOfSlot(m, s) === teamOfSlot(m, me))) continue;
            best = Math.max(best, pts[s] | 0);
        }
        track('battle_end', {
            n: m.round | 0,
            won: winSlots.indexOf(me) >= 0 ? 1 : 0,
            secs: m.battleAt ? Math.round((Date.now() - m.battleAt) / 100) / 10 : 0,
            map: (game.map && game.map.name) || '',
            dm: dmField(game),
            pts: (pts[me] | 0) + '-' + best,
            intro: m.intro | 0,



            host: !net || net.slot === 0 ? 1 : 0,

            ot: (m.fightT || 0) >= BATTLE_OVERTIME ? 1 : 0,
            tu: m.timeUpNow ? 1 : 0,
            ...ltmFields(m),
            ...battleFields(m),
        });
        m.timeUpNow = false;
    } catch (e) {}
}



















function nextMap(m, opening = false) {
    const game = m.game;
    const rng = game && typeof game.rng === 'function' ? game.rng : Math.random;
    if (LEGACY_ROTATION) return pickMapIndex(m.lastMapIndex, rng, {
        opening
    });
    let last = m.lastMapIndex;
    const pool = testMapPool();
    if (pool) {
        if (opening || !Array.isArray(m.mapBag) || !m.mapBag.length) {
            m.mapBag = newMapBag(rng, pool.length, pool.indexOf(last)).map((k) => pool[k]);
        }
        const k = m.mapBag.shift();
        return typeof k === 'number' ? k : pool[0];
    }






    const level = contentLevel(game);
    const rot = withDaily(game, unshelvedPool(rotationPool(rotationSize(level, MAPS.length), mapsOff(level)),
        rotationPool(MAPS.length, mapsOff(CONTENT_VERSION))));
    last = lastIn(m, rot);



    const fixed = roomMapOf(m, level, rot);
    if (fixed >= 0) {
        m.mapBag = null;
        return fixed;
    }





    if (tourMatch(game, m)) {
        if (opening && m.intro === 1) tourReset();
        m.mapBag = null;
        return tourNext(rot, last, rng, (i) => (isDailyIndex(i) ? String(mapKeyOf(game, i)) : mapNameOf(i)));
    }
    if (opening) {
        m.mapBag = introMapBag(m.intro, rng, rot) || poolMapBag(rng, rot, last);
    } else if (!Array.isArray(m.mapBag) || !m.mapBag.length) {
        let bag = m.intro === 1 ? introMapBag(1, rng, rot) : null;
        if (!bag || (bag[0] === last && rot.length > 1)) bag = poolMapBag(rng, rot, last);
        m.mapBag = bag;
    }
    const k = m.mapBag.shift();
    return typeof k === 'number' ? k : rot[0];
}

const mapNameOf = (i) => (MAPS[i] ? MAPS[i].name : '');









function withDaily(game, rot) {
    const dm = game && game.online ? game.dm : null;
    if (!dm) return rot;
    const daily = [];
    for (let k = 0; k < dm.p.length; k++)
        if (mapDefAt(game, dailyIndex(k))) daily.push(dailyIndex(k));
    return [...applyRemovals(withOn(rot, dm.o), dm.r, mapNameOf, daily.length), ...daily];
}






function withOn(rot, on) {
    if (!Array.isArray(on) || !on.length) return rot;
    const out = rot.slice();
    for (const name of on) {
        const i = MAPS.findIndex((m) => m && m.name === name);
        if (i >= 0 && !out.includes(i)) out.push(i);
    }
    return out;
}


function mapKeyOf(game, i) {
    if (!isDailyIndex(i)) return i;
    const id = poolIdAt(game && game.dm && game.dm.p, i);
    return id ? `dm:${id}` : -1;
}






function lastIn(m, rot) {
    const key = m.lastMapKey;
    if (typeof key === 'string') {
        const k = rot.find((i) => mapKeyOf(m.game, i) === key);
        return k === undefined ? -1 : k;
    }
    return isDailyIndex(m.lastMapIndex) ? -1 : m.lastMapIndex;
}


function roomMapOf(m, level, rot) {
    const meta = startMeta(m);
    const k = meta && meta.maxPlayers > 0 && !meta.sandbox && !meta.ltm ? meta.map : -1;
    if (!Number.isInteger(k) || k < 0 || !(level >= SOCIAL_CV)) return -1;
    return rot.includes(k) ? k : -1;
}

function resolvePending(m) {
    const p = m.pending;
    m.pending = null;
    if (p === 'matchEnd') enterMatchEnd(m);
    else if (p === 'pick') beginNextPick(m);
    else enterSpawning(m);
}






function roomsMeta(m) {
    const meta = startMeta(m);
    return (meta && (meta.rounds | 0) > 0) ? meta : null;
}


function startMeta(m) {
    const g = m.game;
    const net = g && g.online && g.net && g.net.playing ? g.net : null;
    return net ? net.matchMeta : m.localMeta;
}


function modsOf(m) {
    return (m.game && m.game.mods) || {};
}


function spinRoundsOf(m) {
    const meta = startMeta(m);
    return meta && Array.isArray(meta.spin) ? spinEffect(meta.spin).rounds : 0;
}


function pickCountOf(m) {
    const c = m.meta && (m.meta.pickCount | 0);
    return c >= 3 && c <= 8 ? c : 5;
}






function pprOf(m) {
    const v = m.meta ? (m.meta.ppr | 0) : 0;
    return v >= 1 && v <= 4 ? v : 1;
}


function allSlots(m) {
    const g = m.game;
    const net = g && g.net;
    if (net && net.members && net.members.length) {
        return net.members.map((x) => x.slot | 0)
            .filter((s) => !(net.departed && net.departed[s]))
            .sort((a, b) => a - b);
    }
    const n = Math.max(2, (g.players || []).length || 2);
    return Array.from({
        length: n
    }, (_, i) => i);
}


function withDouble(m, slots) {
    if (modsOf(m).doublecards) {
        const q = [];
        for (const s of slots) q.push(s, s);
        return q;
    }
    return slots.slice();
}









function openingPicks(m, slots) {
    if (m.intro === 1 && !m.meta) return FIRST_MATCH.openingPicks.slice();
    const q = [];
    for (const s of slots)
        for (let i = 0; i < OPENING_PICKS; i++) q.push(s);
    return withDouble(m, q);
}





function laterPicks(m, slots) {
    if (m.intro === 1 && !m.meta) {
        const q = [];
        for (const s of slots)
            for (let i = 0; i < FIRST_MATCH.laterPicks; i++) q.push(s);
        return q;
    }
    return withDouble(m, slots);
}

function teamOfSlot(m, s) {
    const net = m.game && m.game.net;
    const mem = net && net.members ? net.members.find((x) => (x.slot | 0) === s) : null;
    if (mem) return mem.team | 0;
    const p = (m.game.players || [])[s];
    return p ? (p.team | 0) : 0;
}







function teamsIn(m, pool) {
    if (!m.meta || m.meta.mode !== 'teams' || !pool.length) return false;


    const net = m.game && m.game.net;
    const roster = net && net.members && net.members.length ? net.members.map((x) => x.slot | 0) : pool;
    const t0 = teamOfSlot(m, roster[0]);
    return roster.some((s) => teamOfSlot(m, s) !== t0);
}


function contenders(m) {
    return m.activeSlots ? m.activeSlots.slice() : allSlots(m);
}


function battleLimitOn(m) {
    return !!(m.meta && m.meta.maxPlayers > 0 && !m.sandbox && m.ltm !== 'gungame');
}


function tickBattleClock(m, game, rdt) {
    if (!battleLimitOn(m)) {
        game.overtime = false;
        return;
    }
    m.fightT = (m.fightT || 0) + rdt;
    game.overtime = m.fightT >= BATTLE_OVERTIME;
}


function hpShare(p) {
    if (!p || p.dead) return 0;
    return Math.max(0, p.hp) / Math.max(1, p.maxHp || 100);
}






function timeUp(m) {
    const game = m.game;
    const players = game.players || [];
    const pool = contenders(m).filter((s) => players[s] && !players[s].dead);
    let winSlots = [];
    if (teamsIn(m, contenders(m))) {
        const sum = {};
        for (const s of pool) {
            const t = teamOfSlot(m, s);
            sum[t] = (sum[t] || 0) + hpShare(players[s]);
        }
        const teams = Object.keys(sum).map(Number);
        const best = Math.max(...teams.map((t) => sum[t]));
        const lead = teams.filter((t) => sum[t] === best);
        if (lead.length === 1) winSlots = contenders(m).filter((s) => teamOfSlot(m, s) === lead[0]);
    } else if (pool.length) {
        const best = Math.max(...pool.map((s) => hpShare(players[s])));
        const lead = pool.filter((s) => hpShare(players[s]) === best);
        if (lead.length === 1) winSlots = lead;
    }
    track('battle_timeout', {
        round: m.round | 0,
        alive: pool.length,
        players: contenders(m).length,
        draw: winSlots.length ? 0 : 1,
        online: !!game.online,
    });
    m.timeUpNow = true;
    endBattle(m, winSlots);
}






function checkRoundOver(m) {
    if (m.isTransitioning) return;




    if (m.sandbox) return;
    const game = m.game;
    const players = game.players || [];
    const pool = contenders(m);
    const alive = pool.filter((s) => players[s] && !players[s].dead);
    const teams = teamsIn(m, pool);
    let over, winSlots;
    if (teams) {
        const aliveTeams = [];
        for (const s of alive) {
            const t = teamOfSlot(m, s);
            if (aliveTeams.indexOf(t) < 0) aliveTeams.push(t);
        }
        over = aliveTeams.length <= 1;
        winSlots = (over && aliveTeams.length === 1) ?
            pool.filter((s) => teamOfSlot(m, s) === aliveTeams[0]) :
            [];
    } else {
        over = alive.length <= 1;
        winSlots = alive.slice();
    }
    if (!over) return;
    endBattle(m, winSlots);
}






function endBattle(m, winSlots) {
    m.isTransitioning = true;
    stopGameplay(m);
    m.lastKillWinner = winSlots.length ? winSlots[0] : -1;
    m.lastRoundWinners = winSlots.slice();



    const ppr = m.ppr || (m.ppr = pprOf(m));
    m.battleWin = winSlots.length ? Math.max(...winSlots.map((s) => (m.half[s] | 0) + 1)) : 0;
    m.battleOnly = false;
    if (ppr > 1) {
        for (const s of winSlots) m.half[s] = (m.half[s] | 0) + 1;
        const taken = winSlots.some((s) => (m.half[s] | 0) >= ppr);
        if (!taken) {
            m.battleOnly = true;
            m.reloadMap = false;
            m.pickQueue = [];
            m.pending = 'respawn';
            trackBattleEnd(m, winSlots);
            m.timer = ROUND_BEAT;
            setState(m, 'roundEnd');
            return;
        }
    }
    m.half.fill(0);
    for (const s of winSlots) m.points[s] = (m.points[s] | 0) + 1;
    m.roundsPlayed++;
    track('round_end', {
        round: m.roundsPlayed,
        online: !!m.game.online
    });



    const over = m.firstTo ? topScore(m) >= m.firstTo : m.roundsPlayed >= m.roundsTotal;
    if (over || m.suddenDeath) {
        const lead = leadersOf(m);
        if (lead.tied) {

            m.suddenDeath = true;
            m.activeSlots = lead.slots;
            m.mapIndex = nextMap(m);
            m.reloadMap = true;
            m.pickQueue = laterPicks(m, lead.slots.filter((s) => winSlots.indexOf(s) < 0));
            m.pending = m.pickQueue.length ? 'pick' : 'respawn';
        } else {
            m.winner = lead.slots[0];
            m.lastPointWinner = m.winner;
            m.standings = computeStandings(m);
            m.pending = 'matchEnd';
        }
    } else {

        m.mapIndex = nextMap(m);
        m.reloadMap = true;
        m.pickQueue = laterPicks(m, allSlots(m).filter((s) => winSlots.indexOf(s) < 0));
        m.pending = m.pickQueue.length ? 'pick' : 'respawn';
    }

    trackBattleEnd(m, winSlots);
    m.timer = ROUND_BEAT;
    setState(m, 'roundEnd');
}







function leadersOf(m) {
    const pool = contenders(m);
    if (teamsIn(m, pool)) {
        const byTeam = {};
        for (const s of pool) {
            const t = teamOfSlot(m, s);
            const v = m.points[s] | 0;
            if (!(t in byTeam) || v > byTeam[t]) byTeam[t] = v;
        }
        let best = -1;
        for (const t in byTeam) best = Math.max(best, byTeam[t]);
        const leadTeams = Object.keys(byTeam).filter((t) => byTeam[t] === best).map(Number);
        return {
            tied: leadTeams.length > 1,
            slots: pool.filter((s) => leadTeams.indexOf(teamOfSlot(m, s)) >= 0),
        };
    }
    let best = -1;
    for (const s of pool) best = Math.max(best, m.points[s] | 0);
    const slots = pool.filter((s) => (m.points[s] | 0) === best);
    return {
        tied: slots.length > 1,
        slots
    };
}


function topScore(m) {
    let best = 0;
    for (const s of contenders(m)) best = Math.max(best, m.points[s] | 0);
    return best;
}


function firstToOf(m) {
    const meta = m.meta;
    if (!meta || !isFirstTo(meta) || m.ltm || m.sandbox || (meta && meta.sandbox)) return 0;
    return Math.max(1, meta.rounds | 0);
}


function computeStandings(m) {
    const game = m.game;
    const net = game.net;
    const list = [];
    for (let s = 0; s < m.points.length; s++) {
        const mem = net && net.members ? net.members.find((x) => (x.slot | 0) === s) : null;
        const p = (game.players || [])[s];
        if (!mem && !p) continue;
        if (!mem && p && p.vacant) continue;
        list.push({
            slot: s,
            name: (mem && mem.name) || (p && p.name) || t('PLAYER {n}', {
                n: s + 1
            }),
            av: (mem && mem.av) || (p && p.av) || '',
            points: m.points[s] | 0,
            colour: (p && p.colour) || null,
            team: mem ? (mem.team | 0) : (p ? (p.team | 0) : 0),
        });
    }
    list.sort((a, b) => (b.points - a.points) || (a.slot - b.slot));
    return list;
}





function anyConfirm(game) {
    const P = game.input && game.input.players;
    if (!P) return false;
    return !!((P[0] && P[0].confirmPressed) || (P[1] && P[1].confirmPressed));
}

function anyPause(game) {
    const P = game.input && game.input.players;
    if (!P) return false;
    return !!((P[0] && P[0].pausePressed) || (P[1] && P[1].pausePressed));
}

function clearBullets(game) {
    if (game && Array.isArray(game.bullets)) game.bullets.length = 0;
}

function resetPlayers(game) {
    const h = game && game.hooks;
    if (h && typeof h.resetPlayers === 'function') {
        try {
            h.resetPlayers();
        } catch (e) {}
    }


    if (game && game.net && typeof game.net.syncPlayers === 'function') {
        game.net.syncPlayers();
    }

    if (game && !netOf(game)) {
        for (const p of game.players || [])
            if (p) p.gameMods = game.mods || null;
    }




    for (const p of (game && game.players) || []) {
        if (!p) continue;
        p.pickTwo = 0;
        p.pickSkip = 0;
        p.wardUsed = 0;
        p.bounceUsed = 0;
    }
    assignCardPools(game);
    assignGear(game);
}


function ggRestamp(game) {
    const m = game && game.match;
    ggApplyLevels(game, (m && Array.isArray(m.points)) ? m.points : [], true);
}
















export function gearAllowed(game) {
    if (!game) return false;
    const m = game.match;
    if (game.state === 'tutorial' || game.tutorial) return false;
    if (!(game.online || (m && m.sandbox))) return false;
    return contentLevel(game) >= GEAR_CV;
}











export function assignGear(game) {
    if (!game || !Array.isArray(game.players)) return;


    if (isGunGame(game)) {
        for (const p of game.players)
            if (p) p.wear = null;
        ggRestamp(game);
        return;
    }
    const ok = gearAllowed(game);
    const level = ok ? contentLevel(game) : 0;
    const net = game.online && game.net && game.net.playing ? game.net : null;
    const m = game.match;
    const bySlot = game.gearBySlot || null;
    for (let i = 0; i < game.players.length; i++) {
        const p = game.players[i];
        if (!p) continue;
        let want = null;
        if (ok && net) {
            want = bySlot && bySlot[i] ? bySlot[i] : null;
        } else if (ok && m && m.sandbox && i === 0 && typeof game.localGear === 'function') {


            try {
                want = game.localGear();
            } catch (e) {
                want = null;
            }
        }


        const fit = want && !isPlainGear(want) ? gearAtLevel(sanitizeGear(want), level) : null;
        const gear = fit && !isPlainGear(fit) ? fit : null;



        const wear = want ? tiersAtLevel(want.w, level) : null;
        const sameG = gear ? !!(p.gear && sameGear(gear, p.gear)) : !p.gear;
        const sameW = sameTiers(wear, p.wear);
        if (sameG && sameW) continue;
        p.gear = gear;
        p.wear = wear;
        if (p.stats) rebuildCards(p, (p.cards || []).slice());
    }
}

























export function assignCardPools(game) {
    if (!game || !Array.isArray(game.players)) return;
    const m = game.match;




    const intro1 = !!(m && m.intro === 1 && !m.meta && FIRST_MATCH.allCards);
    const ownOnly = intro1 && cardShopOn();
    const ungated = !!(m && (m.sandbox || game.state === 'tutorial'))



        ||
        isPickEnemy(game) ||
        (intro1 && !ownOnly);

    const clientSim = !game.online || !!(game.net && game.net.menu);
    const net = game.online && game.net && game.net.playing ? game.net : null;
    const seed = game.seed >>> 0;

    const bp = !clientSim && game.botPool ? game.botPool : null;
    let mine = null;


    let myLevel = 1;
    if (clientSim && seed) {
        try {
            myLevel = levelFromXp(getProgress().xp).level;
        } catch (e) {
            myLevel = 1;
        }
    }

    for (let i = 0; i < game.players.length; i++) {
        const p = game.players[i];
        if (!p) continue;
        if (ungated) {
            p.cardPool = null;
            continue;
        }
        if (bp) {
            p.cardPool = i === (bp.slot | 0) ? botSeatPool(bp) : null;
            continue;
        }
        const isLocal = clientSim && (!net || i === net.slot);
        if (isLocal) {

            if (!mine) {
                try {
                    mine = myPool(!ownOnly);
                } catch (e) {
                    mine = null;
                }
            }
            p.cardPool = mine;
            continue;
        }
        if (ownOnly) {
            p.cardPool = null;
            continue;
        }

        let lv = 0;
        if (clientSim && seed) {
            try {
                lv = botProfile({
                    seed,
                    slot: i,
                    myLevel
                }).lv | 0;
            } catch (e) {
                lv = 0;
            }
        }
        p.cardPool = lv > 0 ? poolForLevel(lv) : null;
    }



    const level = contentLevel(game);
    for (const p of game.players)
        if (p) p.cardPool = capPool(p.cardPool, level);
}










function botSeatPool(bp) {
    const raw = bp.myLevel | 0;
    if (raw < 1) return null;
    const myLevel = Math.min(200, raw);
    try {
        const lv = botProfile({
            seed: bp.seed >>> 0,
            slot: bp.slot | 0,
            name: bp.name || 'PLAYER',
            myLevel,
        }).lv | 0;
        return lv > 0 ? poolForLevel(lv) : null;
    } catch (e) {
        return null;
    }
}






function enterReady(m) {
    const game = m.game;
    game.online = false;
    game.autoAim = true;
    game.mods = null;
    game.spin = null;
    m.ready = newReady();
    m.lockT = INPUT_LOCK;
    setState(m, 'ready');
}





export function startLocalMatch(m, roll = null) {
    const game = m.game;
    const r = roll || {
        spin: [],
        mods: {},
        rounds: 0
    };
    game.online = false;
    game.autoAim = true;
    game.mods = { ...r.mods
    };
    m.localMeta = {
        mode: 'ffa',
        rounds: r.rounds | 0,
        pickCount: 5,
        mods: { ...r.mods
        },
        spin: r.spin.slice()
    };
    m.ready = null;
    m.lockT = INPUT_LOCK;
    startMatch(m);
    if (r.spin.length) queueSpin(game, r.spin, 1, {
        online: false
    });
    else game.spin = null;
}


export function queueOnlineSpin(game) {
    const net = game && game.net;
    const meta = net && net.matchMeta;
    if (meta && Array.isArray(meta.spin) && meta.spin.length) queueSpin(game, meta.spin, net.seed, {
        online: true
    });
    else game.spin = null;
}

function seatName(game, slot) {
    const net = game.net;
    const mem = net && net.members ? net.members.find((x) => (x.slot | 0) === slot) : null;
    const p = (game.players || [])[slot];
    const v = game.versus && game.versus.profiles && game.versus.profiles[slot];
    return upper((mem && mem.name) || (v && v.n) || (p && p.name) || t('OPPONENT'));
}







function forfeitWin(m) {
    const game = m.game;
    const net = netOf(game);
    const me = net ? net.slot : 0;
    const slot = me === 0 ? 1 : 0;
    stopGameplay(m);
    m.pending = null;
    m.pickQueue = [];
    game.pick = null;
    m.isTransitioning = true;
    m.winner = me;
    m.lastPointWinner = me;

    m.rageQuit = {
        slot,
        name: seatName(game, slot),
        reason: afkReason(game, slot)
    };
    const quitterP = (game.players || [])[slot];
    if (quitterP) {
        quitterP.dead = true;
        quitterP.hp = 0;
    }
    if (m.meta) {
        const st = computeStandings(m);
        const i = st.findIndex((r) => r.slot === me);
        if (i > 0) st.unshift(st.splice(i, 1)[0]);
        m.standings = st;
    }
    enterMatchEnd(m);
}











export function forceMatchWin(game) {
    const m = game && game.match;
    if (!m || !game || m.sandbox) return false;
    if (m.state === 'menu' || m.state === 'ready' || m.state === 'matchEnd' || m.state === 'tutorial') return false;
    const net = netOf(game);
    const me = net ? net.slot : 0;
    if (!(me >= 0)) return false;
    if (!Array.isArray(m.points)) m.points = [0, 0];
    if (!Array.isArray(m.half)) m.half = m.points.map(() => 0);
    const n = Math.max(2, (game.players || []).length || 2, m.points.length);
    while (m.points.length < n) m.points.push(0);
    while (m.half.length < n) m.half.push(0);
    let best = 0;
    for (let s = 0; s < m.points.length; s++)
        if (s !== me) best = Math.max(best, m.points[s] | 0);
    if (m.ltm === 'gungame') {
        m.roundsPlayed = m.roundsTotal || Math.max(1, m.roundsPlayed | 0);
    } else if (m.meta) {
        let need = best + 1;
        if (m.firstTo) need = Math.max(need, m.firstTo | 0);
        if ((m.points[me] | 0) < need) m.points[me] = need;
        if (m.roundsTotal) m.roundsPlayed = m.roundsTotal;
        m.suddenDeath = false;
    } else {
        const need = Math.max((m.pointsToWin | 0) || CLASSIC_POINTS, best + 1);
        if ((m.points[me] | 0) < need) m.points[me] = need;
    }
    m.lastRoundWinners = [me];
    stopGameplay(m);
    m.rageQuit = null;
    m.pending = null;
    m.pickQueue = [];
    game.pick = null;
    m.isTransitioning = true;
    m.winner = me;
    m.lastPointWinner = me;
    m.lastKillWinner = me;
    if (m.meta || m.ltm === 'gungame') {
        try {
            const st = computeStandings(m);
            const i = st.findIndex((r) => r.slot === me);
            if (i > 0) st.unshift(st.splice(i, 1)[0]);
            m.standings = st;
        } catch (e) {}
    }
    enterMatchEnd(m);
    return true;
}



export function beginOnlineMatch(game) {
    const m = game.match;
    if (!m) return;
    if (!m.wired) wire(m, game);
    m.idleT = 0;
    m.lastFlowN = -1;
    m.flowN = 0;
    m.picker = -1;
    m.pickSeed = 0;
    m.flowReload = false;
    m.pending = null;
    m.hidden = false;

    if (game.net && game.net.slot === 0) {
        startMatch(m);
        return;
    }

    m.meta = roomsMeta(m);
    m.ltm = ltmOfGame(game);
    m.sandbox = !!(m.meta && m.meta.sandbox);
    m.startedAt = Date.now();


    m.intro = m.sandbox ? 0 : introMatchOf(game);

    try {
        m.first = !m.sandbox && noMatchYet();
    } catch (e) {
        m.first = false;
    }
    m.mapBag = null;
    try {
        noteMatchStart(true);
    } catch (e) {}
    game.sessionPlays = (game.sessionPlays | 0) + 1;
    track('match_start', {
        online: true,
        mode: (roomsMeta(m) && roomsMeta(m).mode) || 'ffa',
        players: (game.players || []).length,
        follower: true,
        intro: m.intro,
        ...ltmFields(m),
    });
    m.pointsToWin = pointsToWin(modsOf(m));


    if (m.intro === 1 && !m.meta) m.pointsToWin = FIRST_MATCH.pointsToWin;
    m.spinRounds = spinRoundsOf(m);
    m.rageQuit = null;
    const slots = m.meta ? allSlots(m) : [0, 1];
    m.points = new Array(Math.max(2, slots.length ? slots[slots.length - 1] + 1 : 2)).fill(0);
    m.ppr = pprOf(m);
    m.half = new Array(m.points.length).fill(0);
    m.round = 0;
    m.mapIndex = m.sandbox ? SANDBOX_MAP_INDEX : 0;
    m.winner = -1;
    m.lastPointWinner = -1;
    m.lastKillWinner = -1;
    m.roundsTotal = m.meta ? Math.max(1, m.meta.rounds | 0) : 0;
    m.roundsPlayed = 0;
    m.firstTo = m.meta ? firstToOf(m) : 0;
    m.activeSlots = null;
    m.suddenDeath = false;
    m.standings = null;
    m.lastRoundWinners = [];
    m.pickQueue = [];
    m.reloadMap = false;
    m.isTransitioning = true;
    m.timer = 0;
    game.pick = null;
    clearBullets(game);
    resetPlayers(game);
    if (m.ltm === 'gungame') ggReset(m, game);








    if (m.sandbox) {
        m.reloadMap = true;
        enterSpawning(m);
        enterFighting(m);
        return;
    }

    setState(m, 'spawning');
}











export function _openMatchEnd(m) {
    openMatchEnd(m);
}

export function applyFlowSnapshot(game, f) {
    const m = game.match;
    if (!m || !f) return;
    if (!m.wired) wire(m, game);
    if (typeof f.n === 'number') {
        if (f.n <= m.lastFlowN) return;
        m.lastFlowN = f.n;
    }

    if (Array.isArray(f.points)) m.points = f.points.map((v) => v | 0);

    if (m.ltm === 'gungame' && Array.isArray(f.points)) ggApplyLevels(game, m.points);
    if (Array.isArray(f.half)) m.half = f.half.map((v) => v | 0);
    if (typeof f.mapIndex === 'number') m.mapIndex = f.mapIndex | 0;
    if (typeof f.round === 'number') m.round = f.round;
    if (typeof f.winner === 'number') m.winner = f.winner;
    if (typeof f.lastKillWinner === 'number') m.lastKillWinner = f.lastKillWinner;
    m.pending = f.pending || null;

    if (!m.meta) m.meta = roomsMeta(m);
    if (typeof f.rp === 'number') m.roundsPlayed = f.rp | 0;
    if (typeof f.rt === 'number') m.roundsTotal = f.rt | 0;
    if (m.meta) m.firstTo = typeof f.ft === 'number' ? f.ft | 0 : 0;
    if (typeof f.sd === 'boolean') m.suddenDeath = f.sd;
    m.activeSlots = Array.isArray(f.active) ? f.active.map((v) => v | 0) : (f.rp !== undefined ? null : m.activeSlots);
    if (Array.isArray(f.rw)) m.lastRoundWinners = f.rw.map((v) => v | 0);
    if (Array.isArray(f.standings)) m.standings = f.standings;
    if (typeof f.ptw === 'number') m.pointsToWin = f.ptw | 0;
    if (typeof f.bw === 'number') m.battleWin = f.bw | 0;
    m.battleOnly = !!f.bo;
    m.rageQuit = f.rq && typeof f.rq === 'object'

        ?
        {
            slot: f.rq.slot | 0,
            name: String(f.rq.name || '').slice(0, 20),
            reason: 'left'
        } :
        null;

    switch (f.state) {
        case 'cardPick':
            {
                stopGameplay(m);
                m.isTransitioning = true;
                clearBullets(game);
                if (m.round === 0) preloadMap(m, game);
                if (f.pa && typeof f.pa === 'object') {

                    const fresh = !m.pa || m.pa.seed !== (f.pa.seed >>> 0);
                    setState(m, 'cardPick');
                    applyPaFlow(game, m, f);
                    if (fresh) m.lockT = INPUT_LOCK;
                    break;
                }
                const ps = (f.pickSeed || 0) >>> 0;
                shareHand(game, startPick(game, f.picker | 0, pickCountOf(m), mulberry32(ps), ps));
                m.lockT = INPUT_LOCK;
                setState(m, 'cardPick');
                break;
            }
        case 'spawning':
            {
                if (f.reload || !game.map || game.map.index !== m.mapIndex) installArena(game, m.mapIndex);



                m.lastMapIndex = m.mapIndex;
                m.lastMapKey = mapKeyOf(game, m.mapIndex);
                game.pick = null;
                spawnAllPlayers(m, game);
                clearBullets(game);
                m.timer = 0;
                m.isTransitioning = true;
                setState(m, 'spawning');
                break;
            }
        case 'fighting':
            m.isTransitioning = false;
            m.lockT = 0;
            m.fightT = 0;
            m.battleAt = Date.now();
            setState(m, 'fighting');
            startGameplay(m);
            break;
        case 'roundEnd':
            {
                stopGameplay(m);
                m.isTransitioning = true;
                m.timer = ROUND_BEAT;
                setState(m, 'roundEnd');

                const won = Array.isArray(f.rw) ? m.lastRoundWinners :
                    (typeof f.lastKillWinner === 'number' && f.lastKillWinner >= 0 ? [f.lastKillWinner] : []);
                trackBattleEnd(m, won);
                break;
            }
        case 'matchEnd':
            game.pick = null;
            enterMatchEnd(m);
            break;
    }
}
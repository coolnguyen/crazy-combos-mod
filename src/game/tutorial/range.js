/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

































































import {
    createPlayer,
    respawnPlayer
} from '../../core/player.js';
import {
    solveAim
} from '../../combat/aim.js';
import {
    baseStats,
    deriveStats,
    recomputeDerived
} from '../../combat/stats.js';
import {
    AUTOFIRE_BELOW
} from '../../combat/rounds.js';
import {
    CARDS
} from '../../combat/cards.js';
import {
    startPick,
    updatePick
} from '../cardpick.js';
import {
    clickIdx,
    consumeClick,
    hoverMovedIdx
} from '../pointer.js';
import {
    cssScale
} from '../uitheme.js';
import {
    openStarter,
    updateStarter,
    starterBusy,
    starterChoiceReady,
    markStarterPending,
    starterPending,
    starterTestUrl,
} from '../starterpacks.js';
import {
    isTouch
} from '../device.js';
import {
    markTutorialDone,
    setTutHow,
    setTutBeat,
    markTutFought
} from '../progress.js';
import {
    happytime
} from '../../sdk.js';
import {
    startGameplay,
    stopGameplay
} from '../gameplay.js';
import {
    track
} from '../../analytics.js';
import {
    N_,
    currentLang
} from '../../i18n.js';
import {
    arenaFor
} from './arena.js';
import {
    popShoot,
    noteTray,
    tickCues
} from './cues.js';
import {
    tutPerf,
    tutPanel,
    tutPanelOpen
} from '../../telemetry.js';



const DEG = Math.PI / 180;

export const RANGE = {
    roster: 4,
    hp: 40,
    beatA: 1.2,
    beatW1: 0.8,
    w2: 8.0,
    respawnW2: 0.5,
    respawnQ: 1.0,
    endIn: 1.0,
    endLive: 0.35,
    mash: 0.4,








    aHelp1: 7,
    aHelp2: 12,
    aHelp3: 20,
    skipPulse: 30,
    wHelp: 7,
    pickHint: 8,
    w2Need: 3,
    cone0: 30 * DEG,
    cone1: 60 * DEG,
    cone2: 90 * DEG,
    active: 10,
    idleRate: 0.5,
    pickLock: 0.6,
    hand1: ['burst', 'spray', 'barrage'],
    hand2: ['quickReload', 'explosiveBullets', 'bigBullet'],
    cursor: 1,
    why: 2.5,
    still: 20,
};


const DOTS = {
    M: 0,
    A: 0,
    A_beat: 1,
    P1: 1,
    W1: 2,
    W1_beat: 3,
    P2: 3,
    W2: 4,
    Q: 5
};
export const BEATS = ['A', 'P1', 'W1', 'P2', 'W2'];



export const RANGE_LINES = ['aboard', 'dummy2', 'idle', 'moveDone', 'jumpDone', 'done', 'done3'];

const DUMMY_COLOUR = '#8d857b';



const inputOf = (g) => (g && g.input && g.input.players && g.input.players[0]) || null;
const safeTouch = () => {
    try {
        return isTouch();
    } catch (e) {
        return false;
    }
};

export function lockFight(s) {
    if (!s) return;
    s.moveX = 0;
    s.moveY = 0;
    s.jumpPressed = false;
    s.jumpHeld = false;
    s.shootPressed = false;
    s.shootHeld = false;
    s.blockPressed = false;
    s.crouchHeld = false;
}

function makeInputState(index) {
    return {
        moveX: 0,
        moveY: 0,
        aimX: index === 0 ? 1 : -1,
        aimY: 0,
        aimWX: 0,
        aimWY: 0,
        aimPt: false,
        jumpPressed: false,
        jumpHeld: false,
        shootPressed: false,
        shootHeld: false,
        blockPressed: false,
        crouchHeld: false,
        confirmPressed: false,
        leftPressed: false,
        rightPressed: false,
        pausePressed: false,
    };
}

function dummies(game) {
    const P = game.players || [];
    const out = [];
    for (let i = 1; i < P.length; i++)
        if (P[i]) out.push(P[i]);
    return out;
}
const liveDummies = (game) => dummies(game).filter((d) => !d.dead && d._home);


export function tutProps(co, extra) {
    const o = {


        tv: 'range2',

        tmap: co.arena ? co.arena.id : 'forge',
        beat: co.beat,
        secs: Math.round(co.t),
        eng: Math.round(co.eTotal),
        bt: Math.round(co.bt * 10) / 10,
        dev: co.touch ? 'touch' : 'kbm',
        glang: currentLang(),
        run: co.run | 0,
    };


    if (!co.w0) co.w0 = Date.now();
    o.s = Math.round((Date.now() - co.w0) / 1000);
    if (extra) Object.assign(o, extra);
    return o;
}

function say(co, ...ids) {
    try {
        co.voice.say(...ids);
    } catch (e) {}
}

export function flash(co, text, dur = 1.2) {
    co.flash = {
        text,
        t: 0,
        dur
    };
}

function sfx(game, name) {
    try {
        if (game.audio) game.audio.sfx(name);
    } catch (e) {}
}





let AR = arenaFor('forge');


function spawnDummy(game, d, x) {
    d.stats = baseStats();
    d.stats.maxHp = RANGE.hp;
    d.stats.ammo = 0;
    deriveStats(d.stats);
    respawnPlayer(d, {
        x,
        y: AR.SPOT.A.y
    });
    recomputeDerived(d);
    d.hp = d.maxHp;
    d.facing = 1;
    d.colour = DUMMY_COLOUR;
    d._home = {
        x,
        y: AR.SPOT.A.y
    };
}


function parkDummy(d) {
    d.dead = true;
    d.hp = 0;
    d._home = null;
    d.x = AR.SPOT.offstage.x;
    d.y = AR.SPOT.offstage.y;
    d.vx = 0;
    d.vy = 0;
}





export function enterRange(game, co, from = 'A') {
    AR = co.arena || arenaFor('forge');
    const P = game.players || (game.players = []);
    while (P.length < RANGE.roster) P.push(createPlayer(P.length));
    const I = game.input && game.input.players;
    if (I)
        while (I.length < RANGE.roster) I.push(makeInputState(I.length));

    const me = P[0];
    if (me) {
        me.stats = baseStats();
        recomputeDerived(me);
        respawnPlayer(me, AR.SPOT.me);
        me.facing = -1;
        me.tutGhost = true;
    }
    for (const d of dummies(game)) parkDummy(d);

    game.camFocus = {
        x: AR.SPOT.focus.x,
        y: AR.SPOT.focus.y
    };
    co.aimTarget = (dir) => nearestByAngle(game, dir);

    if (from === 'A' && AR.CLIMB && !co.noClimb) {

        if (me) {
            respawnPlayer(me, AR.CLIMB.start);
            me.facing = -1;
        }
        game.camFocus = AR.CLIMB.focus;
        setBeat(game, co, 'M');
    } else if (from === 'P1') {

        co.dots = 1;
        enterPick(game, co, 1);
    } else {
        setBeat(game, co, 'A');
        spawnDummy(game, P[1], AR.SPOT.A.x);
        popShoot(co, true);
    }
}



function setBeat(game, co, beat) {
    co.beat = beat;
    co.bt = 0;
    co.E = 0;
    co.help = 0;
    co.demo = null;
    co.dots = Math.max(co.dots, DOTS[beat] || 0);


    if (beat !== 'A_beat' && beat !== 'W1_beat') track('tut_step', tutProps(co, {
        step: beat
    }));
}


function enterPick(game, co, slot) {
    const pk = startPick(game, 0, 3);
    const ids = slot === 1 ? RANGE.hand1 : RANGE.hand2;
    const hand = ids.map((id) => CARDS.find((c) => c.id === id)).filter(Boolean);
    if (hand.length) pk.hand = hand;
    pk.cursor = Math.min(RANGE.cursor, pk.hand.length - 1);
    pk.selT = pk.cursor;
    pk.lockT = RANGE.pickLock;
    pk.title = slot === 1 ? N_('PICK A CARD') : N_('PICK ANOTHER');
    pk.sub = slot === 1 ? N_('EVERY CARD CHANGES YOUR GUN') : N_('CARDS STACK');


    pk.maxScale = Math.max(1, Math.min(1.9, 11 / (14.5 * cssScale(game))));
    co.modal = 'pick';
    game.uiModal = true;


    stopGameplay(game.match);
    co.pickArm = false;
    co.pickSlot = slot;
    co.pickNoted = false;
    co.autoPick = false;
    setBeat(game, co, slot === 1 ? 'P1' : 'P2');
}

function startWave(game, co, beat) {
    const D = dummies(game);
    for (let i = 0; i < D.length; i++) {
        if (i < AR.SPOT.row.length) spawnDummy(game, D[i], AR.SPOT.row[i]);
        else parkDummy(D[i]);
    }
    co.respawnAt = new Map();
    co.w2Max = 0;
    setBeat(game, co, beat);
    sfx(game, 'roundStart');
    popShoot(co, false);
}





function finish(game, co) {
    if (co.done) return;
    co.done = true;

    if (co.firstRun) {
        try {
            markStarterPending(co.picks);
        } catch (e) {}
    }
    try {
        markTutorialDone();
    } catch (e) {}
    try {
        setTutHow('done');
        setTutBeat('');
    } catch (e) {}





    try {
        markTutFought();
    } catch (e) {}

    track('tutorial_done', {
        next: 'quick',
        ...tutPerf()
    });
}


























function openChoice(co) {
    co.choice = {
        t: 0,
        sel: 0,
        said: '',
        hoverLeave: false
    };
    tutPanelOpen(co);
}







export function tutEnd(co, choice) {
    const c = co && co.choice;
    if (!c || c.said) return;
    c.said = choice;
    track('tut_end', tutProps(co, {
        choice,
        secs: Math.round(c.t * 10) / 10,
        ...tutPerf()
    }));
    tutPanel(choice, c.t);
}

function beatQ(game, co, inp, rdt) {
    respawns(game, co, RANGE.respawnQ, true);
    if (co.mash > 0) co.mash -= rdt;



    if (!co.choice && !co.starter && co.bt >= RANGE.endIn && !co.flash) {
        if (!co.starterSeen && (starterPending() || starterTestUrl())) {
            co.starterSeen = true;
            co.starter = openStarter(game, {
                tray: co.trayAt,
                pair: co.picks
            });
        }
        if (!co.starter) openChoice(co);
    }



    if (co.starter || co.choice) stopGameplay(game.match);
    if (co.starter) {
        if (!starterBusy()) co.starter = false;
        else {
            if (co.modal !== 'lang') updateStarter(game);


            if (inp && inp.confirmPressed && !(co.choice && co.choice.t >= RANGE.endLive)) co.mash = RANGE.mash;
            if (!co.choice) {

                game.uiModal = true;
                lockFight(inp);
                if (starterChoiceReady()) openChoice(co);
            }
        }
    }
    if (co.choice) updateChoice(game, co, inp, rdt);
}

function updateChoice(game, co, inp, rdt) {
    const c = co.choice;
    c.t += rdt;


    if (co.q.state === 'queued') {
        game.uiModal = true;
        lockFight(inp);
        return;
    }
    game.uiModal = true;




    if (inp) {
        inp.moveX = 0;
        inp.moveY = 0;
        inp.jumpPressed = false;
        inp.jumpHeld = false;
        inp.crouchHeld = false;
    }
    if (co.modal === 'lang' || c.t < RANGE.endLive) return;


    if (co.mash > 0 && inp && inp.confirmPressed) {
        co.mash = RANGE.mash;
        inp.confirmPressed = false;
    }
    const hov = hoverMovedIdx(game, 'tutend');
    const ptr = game.input && game.input.pointer;
    if (hov >= 0) {
        c.sel = hov;
        c.hoverLeave = hov === 1;
    } else if (c.hoverLeave && ptr && ptr.moved) {
        c.sel = 0;
        c.hoverLeave = false;
    }
    if (inp && inp.leftPressed) {
        c.sel = 0;
        c.hoverLeave = false;
    }
    if (inp && inp.rightPressed) {
        c.sel = 1;
        c.hoverLeave = false;
    }
    let go = -1;
    const click = clickIdx(game, 'tutend');
    if (click >= 0) {
        consumeClick(game);
        c.sel = click;
        go = click;
    } else if (inp && inp.confirmPressed) go = c.sel;
    if (go < 0) return;

    lockFight(inp);
    if (inp) inp.confirmPressed = false;
    if (go === 0) {
        tutEnd(co, 'play');

        sfx(game, 'cardSelect');
        startQueue(game, co, 'play');
    } else if (co.onLeave) {
        co.onLeave();
    }
}



function startQueue(game, co, why) {
    const net = game.net;
    co.q.state = 'queued';
    co.q.t = 0;
    co.q.home = null;
    track('tut_queue', tutProps(co, {
        why
    }));
    try {
        if (net && net.requestOnline) net.requestOnline('quick');
    } catch (e) {}
}











export function queueHome(net) {
    if (!net) return null;
    return net.be ? (net.hubId == null ? null : net.hubId) : (net.id == null ? null : net.id);
}







export function searchHeld(net) {
    if (!net) return false;
    return !!(net.be || net.userSearch || (net.menu && net.menu.pending) || net._pvpCarry || net.code ||
        (net.ws && net.ws.searching));
}









function tickQueue(game, co, rdt) {
    const q = co.q;
    const net = game.net;
    if (q.state !== 'queued') return;
    q.t += rdt;
    if (!net || net.playing) return;
    const connected = net.status === 'connected';
    if (connected && !(net.menu && net.menu.pending)) {
        const home = queueHome(net);
        if (q.home == null) q.home = home;
        else if (home != null && home !== q.home) {
            q.home = home;
            if (!searchHeld(net)) {
                track('tut_queue', tutProps(co, {
                    why: 'reconnect'
                }));

                try {
                    net.quick({
                        requeue: 1
                    });
                } catch (e) {}
                return;
            }
        }
    }




    const searching = !!(net.menu && (net.menu.screen === 'searching' || net.menu.pending));
    if (connected && !searching && !net.code) {
        q.state = 'idle';
        if (co.choice) {
            co.choice.t = 0;
            co.choice.sel = 0;
            co.choice.hoverLeave = false;
        }
    }
}




function activity(game, inp) {
    const typed = (game.input && game.input.typedFrame) || [];
    const ptr = game.input && game.input.pointer;
    if (inp && (inp.shootPressed || inp.jumpPressed || inp.blockPressed || inp.confirmPressed ||
            inp.leftPressed || inp.rightPressed)) return 'press';
    if (typed.some((k) => k !== 'Backspace')) return 'press';
    if (ptr && ptr.clicked) return 'press';
    if (inp && (inp.moveX || inp.moveY || inp.crouchHeld || inp.shootHeld || inp.aimMag > 0)) return 'move';
    if (ptr && ptr.moved) return 'move';
    return null;
}

function noteInput(game, co, kind) {
    co.lastIn = co.t;
    if (kind === 'press') co.pressed = true;
    if (!co.started) {
        co.started = true;
        co.onFirstInput && co.onFirstInput();
        track('tut_input', tutProps(co, {
            kind
        }));
    }


    if (kind === 'press' && !co.greeted && co.beat === 'A') {
        co.greeted = true;
        say(co, 'dummy2');
    }
}



function solvedDir(me, d) {
    let a = null;
    try {
        a = solveAim(me.stats, me.x, me.y, d.x, d.y);
    } catch (e) {
        a = null;
    }
    if (!a || !Number.isFinite(a.x) || !Number.isFinite(a.y)) {
        const dx = d.x - me.x,
            dy = d.y - me.y,
            n = Math.hypot(dx, dy) || 1;
        a = {
            x: dx / n,
            y: dy / n
        };
    }
    return a;
}


function bestTarget(game, aimX, aimY, cone) {
    const me = game.players[0];
    if (!me || me.dead || !me.stats) return null;
    let best = null,
        bestOff = cone;
    for (const d of liveDummies(game)) {
        const a = solvedDir(me, d);
        const off = Math.acos(Math.max(-1, Math.min(1, aimX * a.x + aimY * a.y)));
        if (off < bestOff) {
            bestOff = off;
            best = a;
        }
    }
    return best;
}


function nearestByAngle(game, dir) {
    const me = game.players && game.players[0];
    if (!me || !dir) return null;
    let best = null,
        bestDot = -2;
    for (const d of liveDummies(game)) {
        const dx = d.x - me.x,
            dy = d.y - me.y,
            n = Math.hypot(dx, dy) || 1;
        const dot = (dx * dir.x + dy * dir.y) / n;
        if (dot > bestDot) {
            bestDot = dot;
            best = d;
        }
    }
    return best;
}


function assist(game, co, inp) {
    if (!inp || !(inp.shootPressed || inp.shootHeld)) return;
    const a = bestTarget(game, inp.aimX || 0, inp.aimY || 0, co.cone);
    if (!a) return;
    inp.aimX = a.x;
    inp.aimY = a.y;
    inp.aimPt = false;
}






function whyLines(game, co, inp, rdt) {
    const me = game.players[0];
    const f = co.fire;
    if (co.whyT > 0) {
        co.whyT -= rdt;
        if (co.whyT <= 0) co.why = '';
    }
    if (!me || !inp) return;
    const g = me.gun;
    const s = me.stats || {};
    const auto = (s.shotCooldown || 1) < AUTOFIRE_BELOW && !s.noAutoFire;
    if (inp.shootPressed) f.presses.push(co.t);
    while (f.presses.length && co.t - f.presses[0] > 2) f.presses.shift();
    if (!inp.shootHeld) {
        f.heldSinceShot = false;
        f.heldT = 0;
    } else f.heldT += rdt;

    let why = '';
    if (g && g.reloading) why = 'reload';
    else if (!auto && inp.shootHeld && f.heldSinceShot && co.t - f.lastShotT > 0.5 && g && g.ammo > 0) why = 'eachShot';
    else if (auto && f.presses.length >= 3 && f.heldT < 0.3) why = 'holdIt';
    if (why) {
        if (why !== co.why) track('tut_why', tutProps(co, {
            why
        }));
        co.why = why;
        co.whyT = why === 'reload' ? 0.2 : RANGE.why;
    }
}







function stage(game, co) {
    const P = game.players || [];
    const I = (game.input && game.input.players) || [];
    const me = P[0];
    if (me) {
        me.tutGhost = true;
        if (!me.dead) me.hp = me.maxHp;






        const climb = co.beat === 'M' && AR.CLIMB;
        const sink = AR.CLIMB ? AR.CLIMB.sinkY : AR.SINK_Y;
        if (me.dead || me.y > sink) {
            respawnPlayer(me, climb ? AR.CLIMB.start : AR.SPOT.me);
            me.facing = -1;
        }
    }
    for (let i = 1; i < P.length; i++) {
        lockFight(I[i]);
        const d = P[i];
        if (!d) continue;
        if (!d.dead && d._home) {
            d.x = d._home.x;
            d.y = d._home.y;
            d.vx = 0;
            d.vy = 0;
            d.facing = 1;
            if (d.gun) d.gun.ammo = 0;
        }
    }
}


function respawns(game, co, delay, open) {
    const D = dummies(game);
    const at = co.respawnAt || (co.respawnAt = new Map());
    for (let i = 0; i < D.length && i < AR.SPOT.row.length; i++) {
        const d = D[i];
        if (!d.dead) {
            at.delete(d);
            continue;
        }
        if (!at.has(d)) {
            at.set(d, co.t + delay);
            continue;
        }
        if (open && co.t >= at.get(d)) {
            spawnDummy(game, d, AR.SPOT.row[i]);
            at.delete(d);
        }
    }
}





export function updateRange(game, co, rdt) {
    const inp = inputOf(game);
    co.bt += rdt;


    const kind = activity(game, inp);
    if (kind) noteInput(game, co, kind);
    const hidden = typeof document !== 'undefined' && !!document.hidden;
    if (co.started && co.modal !== 'lang' && !hidden) {
        const k = co.t - co.lastIn < RANGE.active ? 1 : RANGE.idleRate;
        co.E += rdt * k;
        co.eTotal += rdt * k;
    }

    stage(game, co);
    co.props.rings = null;
    co.props.pulse = false;
    co.props.chevrons = 0;

    co.props.climb = null;
    switch (co.beat) {
        case 'M':
            beatM(game, co);
            break;
        case 'A':
            beatA(game, co, rdt);
            break;
        case 'A_beat':
            if (co.bt >= RANGE.beatA) enterPick(game, co, 1);
            break;
        case 'P1':
        case 'P2':
            beatPick(game, co, inp);
            break;
        case 'W1':
            beatW1(game, co);
            break;
        case 'W1_beat':
            if (co.bt >= RANGE.beatW1) enterPick(game, co, 2);
            break;
        case 'W2':
            beatW2(game, co);
            break;
        case 'Q':
            beatQ(game, co, inp, rdt);
            break;
    }
    if (co.exit) return;

    const me = game.players && game.players[0];
    if (co.beat !== 'M' && AR.CLIMB && me && !me.dead && me.y > AR.SPOT.me.y + 60) {
        co.props.climb = {
            legs: AR.CLIMB.legs,
            leg: AR.CLIMB.legOf(me)
        };
    }

    tickQueue(game, co, rdt);

    if (co.modal === 'pick') {
        lockFight(inp);
        co.why = '';
    } else {
        assist(game, co, inp);
        whyLines(game, co, inp, rdt);
    }
    co.combo = (game.combo && game.combo.streak && game.combo.streak[0]) || 0;
    tickCues(co, rdt);


    const zoom = (game.camera && game.camera.zoom) || 1;
    co.props.lw = Math.max(3, 2 / Math.max(0.05, cssScale(game) * zoom));
    co.props.px = 1 / Math.max(0.05, cssScale(game) * zoom);
}








function beatM(game, co) {
    const C = AR.CLIMB;
    const me = game.players[0];
    co.obj = 'climb';
    co.cone = 0;
    if (!C || !me) {
        arrive(game, co, false);
        return;
    }
    welcome(game, co);
    co.props.climb = {
        legs: C.legs,
        leg: C.legOf(me)
    };
    if (C.arrived(me)) arrive(game, co, false);
}










function welcome(game, co) {
    if (co.welcomed) return;
    const a = game.audio;
    const locked = !!a && a.dead !== true && a.unlocked === false;
    if (locked && !co.pressed) return;
    co.welcomed = true;
    say(co, 'aboard');
}


function arrive(game, co, auto) {
    track('tut_climb', tutProps(co, {
        auto: auto ? 1 : 0
    }));
    game.camFocus = {
        x: AR.SPOT.focus.x,
        y: AR.SPOT.focus.y
    };
    co.props.climb = null;
    setBeat(game, co, 'A');
    spawnDummy(game, game.players[1], AR.SPOT.A.x);


    popShoot(co, true);



    const a = game.audio;
    if (co.started && !co.greeted && a && a.dead !== true && a.unlocked !== false) {
        co.greeted = true;
        say(co, 'dummy2');
    }
}

function beatA(game, co, rdt) {
    co.obj = 'shoot';
    const d = game.players[1];
    const E = co.E;
    co.cone = E >= RANGE.aHelp2 ? RANGE.cone2 : E >= RANGE.aHelp1 ? RANGE.cone1 : RANGE.cone0;
    if (d && !d.dead) {
        co.props.rings = [{
            x: d.x,
            y: d.y,
            k: 1
        }];
        co.props.pulse = E >= RANGE.aHelp1;
        co.props.chevrons = E >= RANGE.aHelp1 ? 1 : 0;
    }
    if (E >= RANGE.aHelp1 && co.help < 1) {
        co.help = 1;
        if (!co.shots) {
            say(co, 'idle');
            popShoot(co, true);
        }
        track('tut_help', tutProps(co, {
            rung: 1
        }));
    }
    if (E >= RANGE.aHelp2 && co.help < 2) {
        co.help = 2;
        track('tut_help', tutProps(co, {
            rung: 2
        }));
    }
    if (E >= RANGE.aHelp3 && co.help < 3 && d && !d.dead) {

        co.help = 3;
        popShoot(co, true);
        track('tut_help', tutProps(co, {
            rung: 3
        }));
    }
    if (!d || d.dead) {
        flash(co, N_('NICE'));
        say(co, 'moveDone');
        try {
            setTutBeat('P1');
        } catch (e) {}
        setBeat(game, co, 'A_beat');
    }
}

function beatPick(game, co, inp) {
    const pk = game.pick;
    if (!pk) {
        afterPick(game, co);
        return;
    }
    const ptr = game.input && game.input.pointer;



    if (!co.pickArm && !(inp && (inp.shootHeld || inp.jumpHeld)) && !(ptr && ptr.down)) co.pickArm = true;
    if (!co.pickArm) {
        if (inp) inp.confirmPressed = false;
        if (ptr) ptr.clicked = false;
    }
    if (co.E >= RANGE.pickHint && !pk.hintHot) {
        pk.hintHot = true;
        track('tut_help', tutProps(co, {
            rung: 1
        }));
    }
    try {
        updatePick(game);
    } catch (e) {
        pk.done = true;
    }
    if (pk.locked && !co.pickNoted) {
        co.pickNoted = true;
        const card = pk.hand[pk.cursor];
        co.picks.push(card ? card.id : '');
        noteTray(co, co.picks.length - 1);
        track('tut_pick', tutProps(co, {
            slot: co.pickSlot,
            card: card ? card.id : '',
            auto: co.autoPick
        }));
        if (co.pickSlot === 2) finish(game, co);
    }
    if (pk.done) afterPick(game, co);
}

function afterPick(game, co) {
    game.pick = null;
    co.modal = null;
    game.uiModal = false;
    startGameplay(game.match);
    if (co.pickSlot === 2) {
        startWave(game, co, 'W2');
    } else {
        startWave(game, co, 'W1');
    }
}

function beatW1(game, co) {
    co.obj = 'three';
    co.cone = RANGE.cone0;
    const live = liveDummies(game);
    if (co.E >= RANGE.wHelp && co.help < 1) {
        co.help = 1;
        for (const d of live) d.hp = Math.min(d.hp, 1);
        track('tut_help', tutProps(co, {
            rung: 1
        }));
    }
    if (co.help >= 1) {
        co.props.rings = live.map((d) => ({
            x: d.x,
            y: d.y,
            k: 1
        }));
        co.props.pulse = true;
    }
    if (!liveDummies(game).length) {
        flash(co, N_('NICE'), 1.0);
        say(co, 'jumpDone');
        setBeat(game, co, 'W1_beat');
    }
}

function beatW2(game, co) {
    co.obj = 'all';
    co.cone = RANGE.cone0;



    const kills = co.w2Kills | 0;
    co.timer = Math.max(0, 1 - Math.min(co.bt / RANGE.w2, kills / RANGE.w2Need));
    co.w2Max = Math.max(co.w2Max || 0, co.combo || 0);
    respawns(game, co, RANGE.respawnW2, true);
    if (co.bt < RANGE.w2 || kills < RANGE.w2Need) return;


    const best = Math.max(co.w2Max || 0, (game.combo && game.combo.streak && game.combo.streak[0]) || 0);
    if (best >= 5) flash(co, {
        key: N_('×{n} COMBO'),
        vars: {
            n: best
        }
    }, 1.8);
    else flash(co, N_('NICE'), 1.4);
    try {
        happytime();
    } catch (e) {}


    if (!co.starterSeen && (starterPending() || starterTestUrl())) say(co, 'done');
    else say(co, 'done', 'done3');
    co.obj = '';
    co.timer = 0;
    track('tut_w2', tutProps(co, {
        combo: best,
        kills: co.w2Kills | 0
    }));
    setBeat(game, co, 'Q');
}




export function wireRange(game, co) {
    const ev = game.events;
    if (!ev || !ev.on) return;
    const add = (name, fn) => {
        const off = ev.on(name, fn);
        if (typeof off === 'function') co.offs.push(off);
    };
    add('shoot', (e) => {
        if (game.tutorial !== co || !e || !e.player || e.player.index !== 0) return;
        co.shots += 1;
        co.fire.lastShotT = co.t;
        const inp = inputOf(game);
        co.fire.heldSinceShot = !!(inp && inp.shootHeld);
    });
    add('hit', (e) => {
        if (game.tutorial !== co || !e || !e.attacker || e.attacker.index !== 0) return;
        if (e.target && e.target.index !== 0) co.hits += 1;
    });
    add('kill', (e) => {
        if (game.tutorial !== co || !e || !e.target || e.target.index === 0) return;
        co.kills += 1;
        if (co.beat === 'W2') co.w2Kills = (co.w2Kills | 0) + 1;
    });
}

/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















import {
    EventBus,
    mulberry32
} from '../../src/shared.js';
import {
    createTime
} from '../../src/core/time.js';
import {
    createPlayer,
    updatePlayer,
    respawnPlayer
} from '../../src/core/player.js';
import {
    updateGun,
    blowRemoteBullets
} from '../../src/combat/gun.js';
import {
    updateBlock
} from '../../src/combat/block.js';
import {
    updateBullets,
    spawnVolley
} from '../../src/combat/bullet.js';
import {
    applyHit,
    hitFromPayload,
    updateDamage,
    edgeDamage
} from '../../src/combat/damage.js';
import {
    forceHidden,
    checkDeath
} from '../../src/combat/status.js';
import {
    baseStats,
    applyCard,
    recomputeDerived,
    updateBody,
    setCards
} from '../../src/combat/stats.js';
import {
    CARDS,
    drawHand,
    curseInPlay
} from '../../src/combat/cards.js';
import {
    applyPicked
} from '../../src/game/cardresolve.js';
import {
    paRemote,
    lockOwnPa
} from '../../src/game/pickall.js';
import {
    createMatch,
    updateMatch,
    beginOnlineMatch,
    applyFlowSnapshot,
    assignCardPools,
    assignGear
} from '../../src/game/match.js';
import {
    sanitizeGear,
    GADGET_CV
} from '../../src/combat/guns.js';
import {
    WEAR_CV,
    wearOfMsg,
    gearMsg
} from '../../src/combat/wear.js';
import {
    spawnTurretRound
} from '../../src/combat/gadgets.js';
import {
    botGear,
    botWear
} from './gear.js';
import {
    contentLevel
} from '../../src/game/update.js';
import {
    mapDefAt
} from '../../src/game/maps.js';
import {
    parseStartDm,
    isDailyIndex
} from '../../src/game/dailymap/pool.js';
import {
    hasNav,
    prewarmSlice
} from './nav/baked.js';
import {
    handleCannonFire,
    handleStimTake
} from '../../src/game/entities.js';
import {
    createSkill,
    skillFromEnv,
    maxOut,
    unleash
} from './skill.js';
import {
    createReflex
} from './reflex.js';
import {
    brainFromEnv,
    plantFor,
    fmtT
} from './brain/live.js';
import {
    rungFromSeed,
    RUNGS,
    extRung
} from '../../src/game/botladder.js';
import {
    createTactics
} from './tactics.js';
import {
    choosePick,
    BOT_SKIP_CARDS,
    worstForEnemy
} from './picker.js';
import {
    isPickEnemy,
    peDealOpts
} from '../../src/game/ltm.js';
import {
    createRoundLog,
    lessonPreset
} from './roundlog.js';
import {
    counterPlan
} from './counters.js';
import {
    createRecorder
} from './recorder.js';
import {
    createIntroDirector,
    beginnerEase
} from './intro.js';
import {
    ENV
} from './env.js';

const SNAP_INT = 1 / 20;
const IDLE_SNAP_INT = 1;
const JITTER_MAX = 5;
const CATCHUP_AT = 3;
const CATCHUP_RATE = 1.5;
const SNAP_DIST = 300;
const BLEND = 0.35;
const KB_EXTRA = 0.2;
const SEQ_RESTART = 40;
const TYPING_MAX_MS = 10000;

const r1 = (v) => Math.round(v * 10) / 10;
const r3 = (v) => Math.round(v * 1000) / 1000;


function letGo(inp) {
    if (!inp) return;
    inp.moveX = 0;
    inp.moveY = 0;
    inp.jumpPressed = false;
    inp.jumpHeld = false;
    inp.shootPressed = false;
    inp.shootHeld = false;
    inp.blockPressed = false;
    inp.crouchHeld = false;
}

function makeInputState(index) {
    return {
        moveX: 0,
        moveY: 0,
        aimX: index === 0 ? 1 : -1,
        aimY: 0,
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



function snapGap(s) {
    return s.dt > 0 && s.dt < SNAP_INT * 1000 ? s.dt / 1000 : SNAP_INT;
}

function bufT(e) {
    let t = 0;
    for (const s of e.buf) t += snapGap(s);
    return t;
}


const EXTRA_LIFE = new Set(CARDS.filter((c) => c && ((c.mods && c.mods.add && c.mods.add.respawnCharges > 0) || (c.requires || []).includes('phoenix'))).map((c) => c.id));

export function createBotSim({
    seed,
    send,
    log = () => {},
    slot = 1,
    meta = null,
    members = null,
    recordDir = undefined,
    test = null,
    intro = null,
    pickOracle = null,
    shadow = false,
    snapHz = 20,
    seat = false,
    dm = null,
    wire = 1,
    tier = null,
    recorder = undefined
}) {
    let destroyed = false;
    const mySlot = slot | 0;



    const sendInt = 1 / Math.max(1, Math.min(60, +snapHz || 20));


    const idleInt = wire === 2 && sendInt >= SNAP_INT - 1e-9 ? IDLE_SNAP_INT : 0;
    let sentLive = null;





    let shadowing = !!shadow;

    let count = 2;
    if (Array.isArray(members) && members.length) {
        for (const m of members) count = Math.max(count, (m.slot | 0) + 1);
    }

    const otherDefault = mySlot === 0 ? 1 : 0;


    const teamBySlot = {};
    if (Array.isArray(members)) {
        for (const m of members) teamBySlot[m.slot | 0] = m.team ? 1 : 0;
    }
    const teamsMode = !!(meta && meta.mode === 'teams' && members);
    const isEnemySlot = (i) =>
        i !== mySlot && !(teamsMode && teamBySlot[i] === teamBySlot[mySlot]);



    const skillSeed = mySlot === 1 ? (seed >>> 0) :
        ((seed >>> 0) ^ ((mySlot + 1) * 0x85ebca6b)) >>> 0;
    const botRng = mulberry32((skillSeed ^ 0x9e3779b9) >>> 0);


    const game = {
        view: {
            w: 1920,
            h: 1080
        },
        time: createTime(),
        events: new EventBus(),
        rng: mulberry32(seed >>> 0),
        players: [],
        bullets: [],
        map: null,
        state: 'menu',
        pick: null,
        online: true,
        autoAim: false,
        camera: null,

        mods: meta && meta.mods ? { ...meta.mods
        } : {},
        meta: meta || null,


        dm: parseStartDm(dm),
    };
    const inputs = [];
    for (let i = 0; i < count; i++) inputs.push(makeInputState(i));
    game.input = {
        players: inputs,
        typedFrame: [],
        update() {}
    };






    game.botPool = {
        seed: seed >>> 0,
        slot: mySlot,
        name: 'PLAYER',
        myLevel: 0
    };

    function makePlayers() {
        game.players = [];
        for (let i = 0; i < count; i++) {
            const p = createPlayer(i);
            p.gameMods = game.mods || null;
            game.players.push(p);
        }
    }

    game.hooks = {


        edgeDamage: (p, side) => {
            if (p.index !== mySlot || shadowing) return;
            edgeDamage(game, p, side === 0 ? 8 : 34);
        },
        resetPlayers: () => makePlayers(),
    };

    makePlayers();


    function nearestEnemy() {
        const me = game.players[mySlot];
        if (!me) return null;
        let best = null,
            bestD = Infinity,
            any = null,
            anyD = Infinity;
        for (let i = 0; i < game.players.length; i++) {
            if (!isEnemySlot(i)) continue;
            const p = game.players[i];
            if (!p) continue;
            const dx = p.x - me.x,
                dy = p.y - me.y;
            const d = dx * dx + dy * dy;
            if (!p.dead && d < bestD) {
                bestD = d;
                best = p;
            }
            if (d < anyD) {
                anyD = d;
                any = p;
            }
        }
        return best || any;
    }

    const localPlayer = () => game.players[mySlot];

    const remotePlayer = () => (count === 2 ? game.players[otherDefault] : nearestEnemy());


    const leftSlots = new Set();



    const snaps = new Map();

    function snapState(s) {
        let e = snaps.get(s);
        if (!e) {
            e = {
                buf: [],
                lastSeq: -1,
                last: null,
                playT: 0,
                suppressT: 0
            };
            snaps.set(s, e);
        }
        return e;
    }

    function liveOtherCount() {
        let n = 0;
        for (let i = 0; i < count; i++)
            if (i !== mySlot && !leftSlots.has(i)) n++;
        return n;
    }

    const net = {
        playing: true,
        slot: mySlot,
        rtt: 0,
        abortPending: null,
        handlers: {},
        rpcQueue: [],

        sendAccum: 0,
        seq: 0,

        syncSent: 0,
        syncGot: 0,
        syncNeed: 0,

        send(d) {
            if (!destroyed && !shadowing && !(d.k === 'hand' && ENV.BOT_HD === 'off')) send(d);
        },
        on(k, fn) {
            net.handlers[k] = fn;
        },
        barrier() {
            if (mySlot !== 0) return 0;
            net.syncSent++;
            net.syncGot = 0;
            net.syncNeed = liveOtherCount();
            net.send({
                k: 'sync',
                n: net.syncSent
            });
            return net.syncSent;
        },
        isSynced() {
            if (mySlot !== 0) return true;
            return net.syncGot >= net.syncNeed;
        },



        matchMeta: meta || null,
        members: Array.isArray(members) && members.length ?
            members.map((m) => ({
                slot: m.slot | 0,
                name: String(m.name || ''),
                colour: m.colour | 0,
                team: m.team | 0
            })) :
            null,
        departed: {},
        nextVolleySeed() {
            return (botRng() * 0x100000000) >>> 0;
        },
        consumeAbort() {
            return null;
        },
        leaveRoom() {},
        updateMenu() {
            return null;
        },
        _applyCard: applyCard,

        sandboxRespawn(sp) {
            if (!sp) return;
            net.send({
                k: 'respawn',
                x: Math.round(sp.x),
                y: Math.round(sp.y)
            });
        },
        localIndex() {
            return mySlot;
        },
        applyHitPayload(d, s) {
            const target = game.players[d.target];
            if (!target || target.dead || target.hidden) return;


            const atkIdx = typeof d.a === 'number' ? d.a | 0 :
                typeof s === 'number' ? s : 1 - d.target;
            const attacker = game.players[atkIdx] || null;


            applyHit(game, target, hitFromPayload(d, attacker));

            if (d.target !== mySlot) {
                const e = snapState(d.target);
                e.suppressT = Math.max(e.suppressT, KB_EXTRA);
            }
        },
        shooterHit(d) {
            if (shadowing) return;
            net.send(d);
            net.applyHitPayload(d, mySlot);
        },
        shooterParried(x, y) {
            net.send({
                k: 'parried',
                x,
                y
            });
        },
    };
    game.net = net;











    const holds = new Map();
    let releasing = -1;
    game.holdDeath = (p, attacker, life) => {
        if (!p || p.index === mySlot || p.index === releasing) return false;
        if (!life && !net.hitsDecidedBy(p.index)) return false;
        if (!holds.has(p.index)) holds.set(p.index, {
            at: simNowMs,
            by: attacker || null
        });
        return true;
    };



















    const VD = ENV.BOT_VD !== 'off';
    const BOT_CAPS = [];
    if (VD) BOT_CAPS.push('vd');
    if (ENV.BOT_NF !== 'off') BOT_CAPS.push('nf');
    if (ENV.BOT_HD !== 'off') BOT_CAPS.push('hd');
    const capsOf = {};
    let capsSent = false;


    function sendCaps(re) {
        if (destroyed || shadowing || !BOT_CAPS.length) return;
        net.send(re ? {
            k: 'caps',
            f: BOT_CAPS,
            re: 1
        } : {
            k: 'caps',
            f: BOT_CAPS
        });
        capsSent = true;
    }

    net.hitsDecidedBy = (t) => VD && capsSent && !!capsOf[t] && capsOf[t].vd.indexOf(mySlot) >= 0;

    function updateHolds() {
        for (const [slot, h] of holds) {
            const p = game.players[slot];
            if (!p || p.dead || p.hidden || !(p.hp < 0)) {
                holds.delete(slot);
                continue;
            }
            if (simNowMs - h.at < 900) continue;
            holds.delete(slot);
            const e = snaps.get(slot);
            if (e && simNowMs - (e.recvAt || 0) < 400) continue;
            releasing = slot;
            try {
                checkDeath(game, p, h.by, 'bullet', 0, 0, 0, 0);
            } finally {
                releasing = -1;
            }
        }
    }












    const tierRung = test && test.rung ? RUNGS.find((r) => r.id === test.rung) : null;
    const rung = tierRung || rungFromSeed(skillSeed);
    const tSkill = test && test.skill ? (test.skill === 'max' ? 0.9 : Number(test.skill)) : null;
    const skill = createSkill(log, skillSeed, test ? (Number.isFinite(tSkill) ? tSkill : null) : (skillFromEnv() ?? rung.skill), test && test.archetype ? test.archetype : null);

    if (test ? test.skill === 'max' : ENV.BOT_SKILL === 'max') {
        maxOut(skill);
        log('skill: MAX (no parity easing)');
    }

    if (test && test.unleash) {
        unleash(skill);
        log('skill: UNLEASHED (no humanisers at all)');
    }



    const xr = intro && !test ? extRung(intro.rx) : null;
    if (xr) {
        const xl = xr.ease[0] + mulberry32((skillSeed ^ 0x2c1b3c6d) >>> 0)() * (xr.ease[1] - xr.ease[0]);
        beginnerEase(skill, xl);
        log(`rung ${xr.id} (r0 + beginner levers ${xl.toFixed(2)}, elo ${xr.elo})`);
    }
    const forcedPicks = test && Array.isArray(test.picks) ? test.picks.slice() : [];
    log(`rung=${rung.id} (${rung.weights} @${rung.skill} T${fmtT(rung.temp)} hold${rung.hold || 0}, elo ${rung.elo}) baseSkill=${skill.baseSkill.toFixed(2)} type=${skill.archetype} slot=${mySlot} members=${count}`);

    const brain = brainFromEnv(log, (skillSeed ^ 0x51ed27) >>> 0,
        (test && test.weights) || ENV.BOT_BRAIN_WEIGHTS || rung.weights,
        test && Number(test.temp) ? Number(test.temp) : rung.temp,
        test && Number(test.hold) ? Number(test.hold) : rung.hold);
    if (brain) brain.hook.plant = plantFor(skill.archetype);
    const reflex = createReflex({
        game,
        skill,
        rng: botRng,
        myIndex: mySlot,
        isEnemy: isEnemySlot,
        brain: brain ? brain.hook : null,
        noArms: !!(test && test.noArms),

        tier,
    });

    const director = count === 2 ? createIntroDirector({
        skill,
        mySlot,
        intro,
        log
    }) : null;


    const roundLog = createRoundLog({
        slot: mySlot,
        map: () => game.map
    });
    let wasFighting = false;
    let roundN = 0;

    function onRoundStart() {
        const me = localPlayer();
        const foe = remotePlayer();
        if (!me || !foe) return;
        roundN++;
        const n = roundN;
        const rounds = roundLog.recent();
        const record = roundLog.record();


        const coded = lessonPreset('standard', rounds, record);
        reflex.setPreset(coded.preset);
        roundLog.begin({
            n,
            preset: coded.preset,
            why: coded.why,
            foe
        });
        const last = roundLog.recent().slice(-1)[0];
        if (last) log(`coach: last round — ${last.story}`);
        log(`coach r${n}: ${coded.preset} (${coded.why})`);
        const counters = counterPlan(foe.stats || null, me.stats || null).tags;
        if (counters.length) log(`counters r${n}: ${counters.join('; ')}`);



        if (game.map && game.map.daily) log(`r${n} on daily map ${game.map.name} (${game.map.daily.id}): nav ${hasNav(game.map) ? 'in' : 'missing'}`);
    }

    let simNowMs = 0;
    let typingUntil = 0;
    let lastFlow = null;
    let recentDealt = 0;
    let recentTaken = 0;
    const tactics = createTactics({
        skill,
        log,
        getContext: () => {
            const me = localPlayer();
            const foe = remotePlayer();
            if (!me || !foe) return null;
            return {
                score: lastFlow && Array.isArray(lastFlow.points) ?
                    {
                        human: lastFlow.points[0] | 0,
                        bot: lastFlow.points[1] | 0
                    } :
                    {
                        human: 0,
                        bot: 0
                    },
                myHpRatio: +(me.hp / Math.max(1, me.maxHp)).toFixed(2),
                foeHpRatio: +(foe.hp / Math.max(1, foe.maxHp)).toFixed(2),
                rangePx: Math.round(Math.hypot(foe.x - me.x, foe.y - me.y)),
                recentDamageDealt: Math.round(recentDealt),
                recentDamageTaken: Math.round(recentTaken),
                params: {
                    aggression: +skill.params.aggression.toFixed(2),
                    preferredRange: Math.round(skill.params.preferredRange),
                    blockBias: +skill.params.blockBias.toFixed(2),
                },
            };
        },
    });




    let syncAsked = 0,
        syncEchoed = 0;
    net.on('sync', (d, s) => {
        if (shadowing && s === mySlot) {
            syncEchoed = Math.max(syncEchoed, d.n | 0);
            return;
        }
        if (mySlot === 0) {

            if ((d.n | 0) === net.syncSent) net.syncGot++;
            return;
        }
        syncAsked = Math.max(syncAsked, d.n | 0);
        net.send({
            k: 'sync',
            n: d.n
        });
    });

    net.on('cannonfire', (d) => {
        handleCannonFire(game, d);
    });



    net.on('stim', (d, s) => {
        try {
            handleStimTake(game, d, typeof s === 'number' ? s : otherDefault);
        } catch {}
    });


    const foreign = (from) => from !== mySlot || shadowing;



    const epoch = (seed >>> 0) & 0xffff;
    net.on('state', (d, s) => {
        const from = typeof s === 'number' ? s : otherDefault;
        if (!foreign(from)) return;
        const e = snapState(from);
        if (typeof d.seq !== 'number') return;




        if (typeof d.ep === 'number' && d.ep !== epoch) return;
        if (d.seq <= e.lastSeq && d.seq > e.lastSeq - SEQ_RESTART) return;
        e.lastSeq = d.seq;
        e.recvAt = simNowMs;
        e.buf.push(d);
        while (e.buf.length > 1 && bufT(e) > JITTER_MAX * SNAP_INT + 1e-9) e.buf.shift();
    });

    net.on('shoot', (d, s) => {
        const from = typeof s === 'number' ? s : otherDefault;
        const p = game.players[from];
        if (!p || !foreign(from) || !p.stats || p.dead) return;
        const ox = p.x,
            oy = p.y,
            oax = p.aimX,
            oay = p.aimY;
        p.x = d.x;
        p.y = d.y;
        p.aimX = d.aimX;
        p.aimY = d.aimY;



        if (d.det) blowRemoteBullets(game, p);
        else {

            spawnVolley(game, p, d.seed >>> 0, d.kc | 0);
            p.kinCharge = 0;
        }
        p.x = ox;
        p.y = oy;
        p.aimX = oax;
        p.aimY = oay;
        const g = p.gun || (p.gun = {});


        if (typeof d.ammoAfter === 'number') g.ammo = d.ammoAfter;
        g.cooldown = p.stats.shotCooldown;
        g.sinceShot = 0;
        if (g.ammo <= 0 && !g.reloading) {
            g.reloading = true;
            g.reloadT = p.stats.reloadTime;
        }
        game.events.emit('shoot', {
            player: p,
            count: p.stats.pellets
        });
    });


    net.on('tur', (d, s) => {
        const from = typeof s === 'number' ? s : otherDefault;
        const p = game.players[from];
        if (!p || !foreign(from) || !p.stats || !(p.stats.turret > 0) || p.dead || p.hidden) return;
        spawnTurretRound(game, p, +d.x, +d.y, +d.dx, +d.dy);
    });

    net.on('block', (d, s) => {
        const from = typeof s === 'number' ? s : otherDefault;
        const p = game.players[from];
        if (!p || !foreign(from) || p.dead) return;
        const b = p.block || (p.block = {});
        if (b.active === undefined) {
            b.active = false;
            b.cooldownT = 0;
            b.sinceBlock = 999;
            b.activeT = 0;
            b.raiseNext = false;
        }
        if (!b.active) {
            b.raiseNext = true;
            b.cooldownT = 0;
        }
    });

    net.on('jump', (d, s) => {
        const from = typeof s === 'number' ? s : otherDefault;
        const p = game.players[from];
        if (!p || !foreign(from)) return;
        game.events.emit('jump', {
            player: p,
            wall: !!d.wall
        });
    });

    net.on('hit', (d, s) => {
        net.applyHitPayload(d, typeof s === 'number' ? s : undefined);
    });

    net.on('parried', () => {});

    net.on('caps', (d, s) => {
        const from = typeof s === 'number' ? s : otherDefault;
        if (from === mySlot || !Array.isArray(d.f)) return;
        capsOf[from] = {
            f: d.f.filter((f) => typeof f === 'string').slice(0, 16),
            vd: Array.isArray(d.vd) ? d.vd.filter((x) => typeof x === 'number').slice(0, 16) : [],
        };
        if (!d.re) sendCaps(true);
    });

    let netKill = false;
    net.on('kill', (d, s) => {
        const t = game.players[d.target];
        if (!t || t.dead) return;


        if (t.hidden) return;
        if (t.stats && t.reviveLeft > 0) {
            forceHidden(game, t);
            return;
        }
        t.hp = 0;
        t.dead = true;


        const atkIdx = typeof d.a === 'number' ? d.a | 0 : typeof s === 'number' ? s : 1 - d.target;
        netKill = true;
        try {
            game.events.emit('kill', {
                target: t,
                attacker: game.players[atkIdx] || null
            });
        } finally {
            netKill = false;
        }
    });









    let profFrom = Infinity;
    const humanSlots = new Set();
    net.on('prof', (d, s) => {
        const from = typeof d.s === 'number' ? d.s | 0 : (typeof s === 'number' ? s : otherDefault);
        if (from !== mySlot) humanSlots.add(from);
        if (from === mySlot || from > profFrom) return;
        const lv = d.p && (d.p.lv | 0);
        if (!lv || lv < 1) return;
        profFrom = from;
        game.botPool.myLevel = lv;
        game.botPool.name = mySeatName();


        try {
            assignCardPools(game);
        } catch (e) {}
        log(`cardpool: ${myPoolSize()} cards (player lv ${lv})`);
        try {
            decideGear();
        } catch (e) {}
    });






    game.gearBySlot = {};
    const GEAR_AT = 900,
        GEAR_RESEND = 600;



    let gearSentAt = seat ? 0 : -1,
        gearResent = !!seat;

    function humanOutfits() {
        const out = [];
        for (const s of humanSlots) {
            const g = game.gearBySlot[s];
            if (g && g.w) out.push(g.w);
        }
        return out;
    }

    function outfitsHeard() {
        if (!humanSlots.size) return false;
        for (const s of humanSlots) {
            const g = game.gearBySlot[s];
            if (!g || !g.w) return false;
        }
        return true;
    }

    function decideGear(force = false) {
        if (gearSentAt >= 0) return;



        const rungIdx = Math.max(0, RUNGS.indexOf(rung));
        const pistolOnly = !!(intro && (intro.pistol || intro.win));
        let level = 1;
        try {
            level = contentLevel(game);
        } catch (e) {
            level = 1;
        }


        if (!force && level >= WEAR_CV && !outfitsHeard()) return;
        const g = botGear(seed >>> 0, mySlot, {
            rung: rungIdx,
            pistol: pistolOnly,
            gadgets: level >= GADGET_CV
        });



        if (level >= WEAR_CV) g.w = botWear(seed >>> 0, mySlot, {
            plain: pistolOnly,
            mirror: humanOutfits()
        });
        game.gearBySlot[mySlot] = g;
        gearSentAt = simNowMs;
        net.send(gearMsg(g));
        try {
            assignGear(game);
        } catch (e) {}
        log(`gear: ${g.g}${g.m ? ' +' + g.m : ''}${g.a ? ' +' + g.a : ''}${g.z ? ' +' + g.z : ''}${g.w ? ' wear ' + g.w.join('') : ''} (rung ${rung.id}${pistolOnly ? ', pistol only' : ''})`);
    }

    function tickGear() {
        if (gearSentAt < 0) {
            if (simNowMs >= GEAR_AT) decideGear(true);
            return;
        }
        if (!gearResent && simNowMs - gearSentAt >= GEAR_RESEND) {
            gearResent = true;
            const g = game.gearBySlot[mySlot];
            if (g) net.send(gearMsg(g));
        }
    }
    net.on('gear', (d, s) => {
        const from = typeof s === 'number' ? s : otherDefault;
        if (from === mySlot && !shadowing) return;
        const gear = sanitizeGear(d);
        const w = wearOfMsg(d);
        if (w) gear.w = w;
        game.gearBySlot[from] = gear;
        try {
            assignGear(game);
        } catch (e) {}

        if (gearSentAt < 0 && humanSlots.has(from)) {
            try {
                decideGear();
            } catch (e) {}
        }
    });


    function mySeatName() {
        const m = net.members ? net.members.find((x) => (x.slot | 0) === mySlot) : null;
        if (m && m.name) return String(m.name);
        const p = game.players[mySlot];
        return (p && p.name) || `PLAYER ${mySlot + 1}`;
    }
    const myPoolSize = () => {
        const p = game.players[mySlot];
        return p && p.cardPool ? p.cardPool.size : CARDS.length;
    };

    net.on('respawn', (d, s) => {



        const p = game.players[typeof s === 'number' ? s : otherDefault];
        if (!p) return;
        try {
            respawnPlayer(p, {
                x: +d.x || 0,
                y: +d.y || 0
            });
        } catch (e) {}
    });

    net.on('cards', (d, s) => {


        const p = game.players[typeof s === 'number' ? s : otherDefault];
        if (!p || !Array.isArray(d.b)) return;
        try {
            setCards(p, d.b);
        } catch (e) {}
    });

    net.on('pick', (d, s) => {

        const from = typeof s === 'number' ? s : otherDefault;
        const p = game.players[from];
        if (!p || !foreign(from)) return;
        if (from === mySlot) ownPickDue = null;


        if (paRemote(game, from, d.cardId)) return;




        const pk = game.pick;
        if (pk && pk.player === from && (pk.locked || pk.done)) return;
        let card = null;
        if (pk && !pk.locked && !pk.done && pk.player === from) {
            const idx = pk.hand.findIndex((c) => c && c.id === d.cardId);
            if (idx >= 0) {
                card = pk.hand[idx];
                pk.cursor = idx;
                pk.locked = true;
                pk.flourishT = 0;
            }
        }
        if (!card) {
            card = CARDS.find((c) => c.id === d.cardId) || null;



            if (card && pk && !pk.locked && !pk.done && pk.player === from) {
                pk.locked = true;
                pk.flourishT = 0;
            }
        }
        if (card) {







            try {
                applyPicked(game, p, card, pk && pk.player === from ? pk : null);
            } catch {}
        }
    });

    net.on('flow', (d) => {
        applyFlowSnapshot(game, d);
        lastFlow = d;
        if (count === 2) skill.onFlow(d);
        if (director) director.onFlow(d);
        if (d.state === 'cardPick' && (d.picker | 0) === mySlot) beginOwnPick(d);
    });










    let ownPickN = -1;
    let ownPickDue = null;
    let lastPickMap = '';
    let pickTimer = null;
    let seenPick = null;

    const pickRng = mulberry32(((skillSeed ^ 0x7f4a7c15) >>> 0) || 1);
    const introOne = !!(intro && (intro.match | 0) === 1);

    const easedMatch = !!(intro && ((intro.match | 0) > 0 || intro.win || intro.pistol));





    function pickDelayMs(concurrent = false) {
        const env = Number(ENV.BOT_PICK_DELAY_MS);
        if (Number.isFinite(env) && env >= 0) return env;
        if (introOne) return 1000 + pickRng() * 1500;
        return concurrent ? 3000 + pickRng() * 2000 : 2600 + pickRng() * 1800;
    }
    const idsOf = (p) => (p && p.cards ? p.cards.map((c) => (c && c.id) || String(c)) : []);








    function shownHand() {
        const pk = game.pick;
        if (!pk || pk.player !== mySlot || pk.locked || pk.done || !Array.isArray(pk.hand)) return null;
        const all = pk.hand.filter(Boolean);
        if (!all.length) return null;

        if (isPickEnemy(game)) return all;
        const ok = all.filter((c) => !BOT_SKIP_CARDS.has(c.id) && !(easedMatch && EXTRA_LIFE.has(c.id)));
        return ok.length ? ok : all;
    }

    function handFor(pts) {
        const me = localPlayer();

        const myPts = pts[mySlot] | 0;
        let bestOther = 0;
        for (let i = 0; i < pts.length; i++)
            if (i !== mySlot) bestOther = Math.max(bestOther, pts[i] | 0);
        const deficit = bestOther - myPts;






        const n = introOne || easedMatch ? 5 : deficit >= 2 ? 10 : deficit >= 1 ? 7 : 5;



        if (isPickEnemy(game)) {
            const foe = remotePlayer();
            if (foe) return drawHand(pickRng, foe, n, undefined, peDealOpts(foe, {
                curseInPlay: curseInPlay(game.players)
            }));
        }


        const hand = drawHand(pickRng, me, n + 4).filter((c) => c && !BOT_SKIP_CARDS.has(c.id) && !(easedMatch && EXTRA_LIFE.has(c.id))).slice(0, n);
        return hand.length ? hand : drawHand(pickRng, me, n);
    }

    function decide(hand, pts, mapName) {
        const me = localPlayer();
        const foe = remotePlayer();




        if (isPickEnemy(game)) {
            const P = Array.isArray(pts) ? pts : [0, 0];
            const mine = P[mySlot] | 0;
            const theirs = Math.max(0, ...P.filter((_, i) => i !== mySlot).map((v) => v | 0));
            const plain = hand.filter((c) => c && !c.curse);
            const pool = mine < theirs || !plain.length ? hand : plain;
            return Promise.resolve({
                card: worstForEnemy(pool, foe && foe.stats ? { ...foe.stats
                } : null, pickRng),
                via: 'pickenemy'
            });
        }
        return choosePick({
            hand,
            stats: me.stats ? { ...me.stats
            } : baseStats(),
            humanCards: foe ? idsOf(foe) : [],
            botCards: idsOf(me),
            foeStats: foe && foe.stats ? { ...foe.stats
            } : null,
            wear: me.wear || null,
            foeWear: foe ? foe.wear || null : null,
            mapName,
            points: pts,
            rng: pickRng,
            log,
            brain: !!brain,
            mySlot,
            oracle: pickOracle,
        });
    }

    function beginOwnPick(f) {
        const n = typeof f.n === 'number' ? f.n : ownPickN + 1;
        if (n <= ownPickN) return;
        ownPickN = n;

        if (shadowing) {
            ownPickDue = f;
            return;
        }
        makeOwnPick(f);
    }

    function makeOwnPick(f) {
        const me = localPlayer();
        if (!me) return;
        const pts = Array.isArray(f.points) ? f.points : [0, 0];
        lastPickMap = upcomingMapName(f);

        const paPk = game.pick && game.pick.pa && game.pick.player === mySlot ? game.pick : null;
        const delayP = new Promise((res) => {
            pickTimer = setTimeout(res, pickDelayMs(!!paPk));
        });


        const forcedId = forcedPicks.length ? forcedPicks.shift() : null;
        const forced = forcedId ? CARDS.find((c) => c.id === forcedId) : null;
        const shown = forced ? null : shownHand();
        let hand, choiceP;
        if (forced) {
            hand = [forced];
            choiceP = Promise.resolve({
                card: forced,
                via: 'test'
            });
        } else {
            hand = shown || handFor(pts);
            if (!hand.length) {
                log('pick: card pool exhausted — cannot pick');
                return;
            }
            choiceP = decide(hand, pts, lastPickMap).then((r) => ({ ...r,
                via: `${r.via}${shown ? '+shown' : '+private'}`
            }));
        }
        Promise.all([choiceP, delayP]).then(([res]) => {
            if (destroyed) return;
            const card = (res && res.card) || hand[0];
            if (paPk) {

                if (game.pick === paPk && lockOwnPa(game, card)) {
                    log(`pick ${card.id} via=${res ? res.via : '?'} hand=${hand.length} (concurrent ${(paPk.paK | 0) + 1}/${paPk.paOf | 0})`);
                }
                return;
            }

            const pk = game.pick;



            try {
                applyPicked(game, me, card, pk && pk.player === mySlot ? pk : null);
            } catch {}
            if (pk && pk.player === mySlot && !pk.locked && !pk.done) {
                const i = pk.hand.findIndex((c) => c && c.id === card.id);
                if (i >= 0) pk.cursor = i;
                pk.locked = true;
                pk.flourishT = 0;
            }
            net.send({
                k: 'pick',
                cardId: card.id
            });
            log(`pick ${card.id} via=${res ? res.via : '?'} hand=${hand.length}${res && res.p !== undefined ? ` p=${res.p}` : ''}`);
        }).catch(() => {});
    }

    function upcomingMapName(f) {
        const i = typeof f.mapIndex === 'number' ? f.mapIndex :
            game.match && typeof game.match.mapIndex === 'number' ? game.match.mapIndex : -1;
        const def = i >= 0 ? mapDefAt(game, i) : null;


        if (def && isDailyIndex(i)) hasNav(def);
        return (def && def.name) || (game.map ? game.map.name : '');
    }






    let rec = null;
    if (recorder !== undefined) rec = recorder;
    else {
        try {
            rec = createRecorder(recordDir !== undefined ? {
                dir: recordDir
            } : {});
        } catch {
            rec = null;
        }
    }
    let recMap = -1,
        recFrame = 0,
        recPick = null;

    function recordRelay(d, s) {
        const from = typeof s === 'number' ? s : otherDefault;
        switch (d.k) {
            case 'state':
                if (from !== mySlot) rec.state(from, d);
                break;
            case 'shoot':
                if (from !== mySlot) rec.shoot(from, d.x, d.y, d.aimX, d.aimY);
                break;
            case 'pick':
                if (from !== mySlot) rec.pick(from, d.cardId);
                break;
            case 'flow':
                rec.flow(d);
                break;
            default:
                break;
        }
    }

    function recordRound() {
        const m = game.match;
        const mi = m && typeof m.mapIndex === 'number' ? m.mapIndex : -1;
        if (mi !== recMap) {
            recMap = mi;
            rec.meta({
                map: game.map ? game.map.name : '',
                dm: game.map && game.map.daily ? game.map.daily.id : '',
                mods: game.mods || {},
                skill: skill.baseSkill,
                archetype: skill.archetype
            });
        }
        game.players.forEach((p, i) => {
            if (p) rec.cards(i, (p.cards || []).map((c) => (c && c.id) || String(c)));
        });
    }
    if (rec) {
        game.events.on('hit', (e) => {
            if (e && e.target && !e.parried) rec.hit(e.target.index, e.attacker ? e.attacker.index : null, e.damage, e.kind);
        });
        game.events.on('kill', (e) => {
            if (e && e.target) rec.kill(e.target.index, e.attacker ? e.attacker.index : null);
        });
        game.events.on('block', (e) => {
            if (e && e.player) rec.block(e.player.index);
        });
        game.events.on('jump', (e) => {
            if (e && e.player) rec.jump(e.player.index, e.wall);
        });
        game.events.on('shoot', (e) => {
            const p = e && e.player;
            if (p && p.index === mySlot) rec.shoot(mySlot, p.x, p.y, p.aimX, p.aimY);
        });
    }




    game.events.on('dm_miss', (e) => log(`daily map miss: index ${e ? e.index : '?'}${e && e.id ? ` (${e.id})` : ''} not held here, THE GALLEON instead`));
    game.events.on('block', (e) => {
        if (e && e.player && e.player.index === mySlot) net.send({
            k: 'block'
        });
    });
    game.events.on('jump', (e) => {
        if (e && e.player && e.player.index === mySlot) net.send({
            k: 'jump',
            wall: !!e.wall
        });
    });
    game.events.on('kill', (e) => {
        if (!e || !e.target) return;
        const ti = e.target.index;
        if (ti === mySlot || isEnemySlot(ti)) roundLog.onKill(e, localPlayer(), remotePlayer(), reflex._state);
        if (netKill) return;

        if (ti === mySlot) net.send({
            k: 'kill',
            target: mySlot,
            a: e.attacker && e.attacker !== e.target ? e.attacker.index : undefined
        });
        else if (e.attacker && e.attacker.index === mySlot) net.send({
            k: 'kill',
            target: ti
        });
    });

    game.events.on('shoot', (e) => {
        if (e && e.player && e.player.index !== mySlot && isEnemySlot(e.player.index)) skill.noteVolleyHeard();
        roundLog.onShoot(e);
    });
    game.events.on('hit', (e) => {
        if (!e || !e.target) return;
        roundLog.onHit(e, localPlayer(), remotePlayer());
        if (e.target.index === mySlot) {
            skill.noteHitTaken();
            recentTaken += e.damage || 0;
        } else if (!e.attacker || e.attacker.index === mySlot) recentDealt += e.damage || 0;
    });


    game.match = createMatch(game);
    beginOnlineMatch(game);


    function applySnap(e, sn, slotIdx) {
        e.last = sn;
        const p = game.players[slotIdx];
        if (!p) return;
        if (e.suppressT <= 0) {
            const dx = sn.x - p.x,
                dy = sn.y - p.y;
            if (dx * dx + dy * dy > SNAP_DIST * SNAP_DIST) {
                p.x = sn.x;
                p.y = sn.y;
            } else {
                p.x += dx * BLEND;
                p.y += dy * BLEND;
            }
            p.vx = sn.vx;
            p.vy = sn.vy;
            p.grounded = !!sn.grounded;
            p.sinceGrounded = sn.sinceGrounded;
            if (!p.dead && !p.hidden) p.hp = sn.hp;
        } else if (!p.dead && !p.hidden) {
            p.hp = Math.min(p.hp, sn.hp);
        }

        if (typeof sn.mh === 'number' && sn.mh > 0) {
            p.netMaxHp = true;
            if (p.maxHp !== sn.mh) {
                p.maxHp = sn.mh;
                updateBody(p);
            }
        }
        if (sn.hid && !p.dead && !p.hidden) forceHidden(game, p);
        p.facing = sn.facing >= 0 ? 1 : -1;
        p.sliding = !!sn.sliding;
        p.slideDir = sn.slideDir >= 0 ? 1 : -1;
    }

    let speedSampleT = 0;


    function drainQueue() {
        if (!net.rpcQueue.length) return;
        const q = net.rpcQueue;
        net.rpcQueue = [];
        for (const item of q) {
            if (rec) {
                try {
                    recordRelay(item.d, item.s);
                } catch {}
            }
            const h = net.handlers[item.d.k];
            if (h) {
                try {
                    h(item.d, item.s);
                } catch {}
            }
        }
    }





    const FS = tier && tier.fs > 1 ? tier.fs | 0 : 1;
    let thinkDt = 0;
    let warmMap = null;

    function step(dt) {
        if (FS > 1) {
            for (let k = 0; k < FS && !destroyed; k++) stepOne(dt / FS, k === 0);
            return;
        }
        stepOne(dt, true);
    }

    function stepOne(dt, think) {
        if (destroyed) return;
        game.time.update(dt);
        const rdt = game.time.realDt;



        if (!capsSent && !shadowing) sendCaps(false);
        drainQueue();
        if (holds.size) updateHolds();


        if (rec && game.pick && game.pick !== recPick) {
            recPick = game.pick;
            if (recPick.player !== mySlot && Array.isArray(recPick.hand)) {
                try {
                    rec.hand(recPick.player, recPick.hand.map((c) => (c && c.id) || String(c)));
                } catch {}
            }
        }



        for (let i = 0; i < count; i++) {
            if (i === mySlot && !shadowing) continue;
            const rIn = game.input.players[i];
            rIn.moveX = 0;
            rIn.moveY = 0;
            rIn.jumpPressed = false;
            rIn.jumpHeld = false;
            rIn.shootPressed = false;
            rIn.shootHeld = false;
            rIn.blockPressed = false;
            rIn.confirmPressed = false;
            rIn.leftPressed = false;
            rIn.rightPressed = false;
            rIn.pausePressed = false;
            const e = snaps.get(i);
            if (!e) continue;
            if (e.suppressT > 0) e.suppressT -= rdt;
            if (e.last) {



                if (typeof e.last.mx === 'number') rIn.moveX = e.last.mx;
                rIn.aimX = e.last.aimX;
                rIn.aimY = e.last.aimY;


                const hasPt = typeof e.last.awx === 'number' && typeof e.last.awy === 'number';
                rIn.aimPt = hasPt;
                if (hasPt) {
                    rIn.aimWX = e.last.awx;
                    rIn.aimWY = e.last.awy;
                }
                const hasStick = typeof e.last.ssx === 'number' && typeof e.last.ssy === 'number';
                rIn.aimMag = hasStick ? 1 : 0;
                rIn.stickX = hasStick ? e.last.ssx : 0;
                rIn.stickY = hasStick ? e.last.ssy : 0;
                rIn.crouchHeld = !!e.last.crouching || !!e.last.sliding;
            }
            e.playT += rdt * (bufT(e) >= CATCHUP_AT * SNAP_INT - 1e-9 ? CATCHUP_RATE : 1);
            while (e.buf.length && e.playT >= snapGap(e.buf[0])) {
                e.playT -= snapGap(e.buf[0]);
                applySnap(e, e.buf.shift(), i);
            }
            if (!e.buf.length && e.playT > SNAP_INT) e.playT = SNAP_INT;
        }


        const fightingNow = game.state === 'fighting';



        if (!fightingNow && game.map && warmMap !== game.map) {
            try {
                if (prewarmSlice(game.map, performance.now() + 1)) warmMap = game.map;
            } catch {
                warmMap = game.map;
            }
        }
        thinkDt += game.time.dt;
        if (!shadowing && think) {
            if (fightingNow && !wasFighting) onRoundStart();
            else if (!fightingNow && wasFighting) roundLog.abandon();
            wasFighting = fightingNow;



            if (brain) brain.sync(game);
            reflex.update(thinkDt);
            if (brain) brain.after(reflex);
            if (fightingNow) roundLog.tick(thinkDt, localPlayer(), reflex._state);
            if (director && fightingNow) director.tick(localPlayer(), remotePlayer());
        } else if (!shadowing) {
            const inp = game.input.players[mySlot];
            if (inp) {
                inp.jumpPressed = false;
                inp.shootPressed = false;
                inp.blockPressed = false;
            }
        }
        if (think) thinkDt = 0;




        if (game.pick && game.pick !== seenPick && (mySlot === 0 || game.pick.pa)) {
            seenPick = game.pick;
            if (game.pick.player === mySlot && !game.pick.locked && !game.pick.done) {
                const pts = (game.match && Array.isArray(game.match.points)) ? game.match.points : [0, 0];
                beginOwnPick({
                    n: ownPickN + 1,
                    points: pts
                });
            }
        }

        updateMatch(game);

        if (rec) {
            try {
                if (game.state === 'spawning' && recFrame !== -1) {
                    recordRound();
                    recFrame = -1;
                }
                if (game.state === 'fighting') {
                    if (recFrame < 0) recFrame = 0;
                    const me = localPlayer();
                    if (me && recFrame++ % 6 === 0) rec.bot(mySlot, me);
                }
            } catch {}
        }



        if (!shadowing && typingUntil > simNowMs) letGo(game.input.players[mySlot]);

        if (game.state === 'fighting') {
            for (const p of game.players) updatePlayer(p, game);
            for (const p of game.players) updateGun(p, game);
            for (const p of game.players) updateBlock(p, game);
            updateBullets(game);
            updateDamage(game);
        }



        const me = localPlayer();
        if (me && !shadowing) {
            net.sendAccum += rdt;
            const live = !idleInt || (game.state === 'fighting' && !me.dead);
            const every = live ? sendInt : idleInt;
            const flip = idleInt > 0 && live !== sentLive;
            if (flip || net.sendAccum >= every - 1e-6) {
                if (flip) net.sendAccum = 0;
                else {
                    net.sendAccum -= every;
                    if (net.sendAccum > every || net.sendAccum < 0) net.sendAccum = 0;
                }
                sentLive = live;
                const myIn = game.input.players[mySlot];
                const pt = !!(myIn && myIn.aimPt && Number.isFinite(myIn.aimWX) && Number.isFinite(myIn.aimWY));
                net.send({
                    k: 'state',
                    seq: ++net.seq,
                    ep: epoch,
                    x: r1(me.x),
                    y: r1(me.y),
                    vx: r1(me.vx),
                    vy: r1(me.vy),


                    mx: me.driveX ? r3(me.driveX) : undefined,
                    aimX: r3(me.aimX),
                    aimY: r3(me.aimY),


                    awx: pt ? r1(myIn.aimWX) : undefined,
                    awy: pt ? r1(myIn.aimWY) : undefined,
                    facing: me.facing,
                    crouching: !!me.crouching,
                    sliding: !!me.sliding,
                    slideDir: me.slideDir >= 0 ? 1 : -1,
                    grounded: !!me.grounded,
                    sinceGrounded: r3(me.sinceGrounded),
                    hp: r1(me.hp),
                    mh: r1(me.maxHp),
                    hid: me.hidden ? 1 : undefined,
                    il: live ? undefined : 1,
                });
            }
        }


        speedSampleT += rdt;
        if (speedSampleT >= 0.5) {
            speedSampleT = 0;
            const foe = remotePlayer();
            if (foe && game.state === 'fighting') skill.sampleHumanSpeed(Math.hypot(foe.vx, foe.vy));
            recentDealt *= 0.82;
            recentTaken *= 0.82;
        }

        simNowMs += dt * 1000;
        try {
            tickGear();
        } catch (e) {}
        if (!shadowing) tactics.update(simNowMs, game.state === 'fighting');
    }








    function takeOver() {
        if (!shadowing || destroyed) return false;


        drainQueue();
        const me = localPlayer();
        const e = snaps.get(mySlot);
        const last = e ? (e.buf.length ? e.buf[e.buf.length - 1] : e.last) : null;
        if (me && last) {
            me.x = last.x;
            me.y = last.y;
            me.vx = last.vx;
            me.vy = last.vy;
            if (!me.dead && !me.hidden && typeof last.hp === 'number') me.hp = last.hp;
            me.aimX = last.aimX;
            me.aimY = last.aimY;
            me.facing = last.facing >= 0 ? 1 : -1;
            me.grounded = !!last.grounded;
            me.sinceGrounded = last.sinceGrounded || 0;
        }

        if (e) net.seq = Math.max(net.seq, e.lastSeq);
        snaps.delete(mySlot);
        const myIn = game.input.players[mySlot];
        if (myIn) Object.assign(myIn, makeInputState(mySlot), {
            aimX: me ? me.aimX : myIn.aimX,
            aimY: me ? me.aimY : myIn.aimY
        });
        shadowing = false;
        wasFighting = false;




        sendCaps(false);
        if (syncAsked > syncEchoed) net.send({
            k: 'sync',
            n: syncAsked
        });
        if (me && me.dead && game.state === 'fighting') net.send({
            k: 'kill',
            target: mySlot
        });
        const due = ownPickDue;
        ownPickDue = null;
        const pk = game.pick;
        if (due && pk && pk.player === mySlot && !pk.locked && !pk.done) makeOwnPick(due);
        log(`took over from the relay bot (seq ${net.seq}${due ? ', pick due' : ''}, state ${game.state})`);
        return true;
    }

    return {
        game,
        get lastPickMap() {
            return lastPickMap;
        },

        get recorder() {
            return rec;
        },


        enqueue(d, s) {
            if (destroyed || !d || !d.k) return;
            net.rpcQueue.push({
                d,
                s
            });
        },

        memberLeft(slotIdx) {
            if (typeof slotIdx !== 'number' || slotIdx === mySlot) return;
            leftSlots.add(slotIdx);
            net.departed[slotIdx] = true;
            const p = game.players[slotIdx];
            if (p && !p.dead) {
                p.hp = 0;
                p.dead = true;
            }
        },
        step,
        takeOver,

        typing(ms) {
            const n = Number(ms);
            typingUntil = n > 0 ? simNowMs + Math.min(n, TYPING_MAX_MS) : 0;
        },

        get isTyping() {
            return typingUntil > simNowMs;
        },

        get reflex() {
            return reflex;
        },
        get shadowing() {
            return shadowing;
        },
        destroy() {
            if (destroyed) return;
            destroyed = true;
            tactics.stop();
            if (pickTimer) {
                clearTimeout(pickTimer);
                pickTimer = null;
            }
            net.playing = false;
            if (rec) rec.close().catch(() => {});
        },
    };
}


export {
    createSkill,
    createReflex,
    baseStats,
    recomputeDerived
};
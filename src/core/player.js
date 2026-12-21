/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






import {
    clamp
} from '../shared.js';



import {
    heal,
    dealDamage,
    statusMoveMul,
    statusJumpMul,
    effectiveSlow,
    addNormalSlow,
    resetStatus,
} from '../combat/status.js';
import {
    emitHit,
    onlineNet as projNet
} from '../combat/projectile.js';
import {
    updateBody
} from '../combat/stats.js';
import {
    U,
    closestPlayer,
    isBlocking,
    ownsPlayer
} from '../combat/rounds.js';
import {
    resetGadgets
} from '../combat/gadgets.js';
import {
    godFlying,
    godJumpMultiplier,
    godMovementMultiplier
} from '../game/godstate.js';


const T = {

    BASE_RADIUS: 54,
    SQUISH: 0.94,
    DEPEN_SOFT: 0.6,
    DEPEN_PASSES: 3,


    MOVE_SPEED: 620,
    MOVE_ACCEL: 5600,
    TURN_BOOST: 1.7,
    AIR_CONTROL: 0.6,
    GROUND_FRICTION: 10,
    AIR_DRAG: 0.4,
    OVERSPEED_DRAG: 1.1,


    G_MAX: 4100,
    G_RAMP: 0.46,
    G_POW: 1.7,
    WALL_SLIDE_RATE: 0.2,
    LEDGE_G_START: 0.3,
    MAX_FALL: 2400,
    MAX_FALL_FF: 3200,
    FASTFALL_ACCEL: 3400,







    JUMP_VEL: 425,
    JUMP_HOLD_TIME: 0.2,
    JUMP_HOLD_ACCEL: 1470,
    WALL_JUMP_VEL: 435,
    JUMP_CHAIN: 0.24,
    CHAIN_VX_CAP: 1750,
    WALL_JUMP_KICK: 340,









    SLIDE_MIN: 380,
    SLIDE_END: 140,
    SLIDE_PUSH: 0.30,
    SLIDE_FRICTION: 1.05,
    SLIDE_FRICTION_STEER: 0.55,
    SLIDE_HITBOX: 0.55,
    SLIDE_BODY: 0.58,

    CRAWL_SPEED: 260,


    SPLAT_SPEED: 1300,
    SPLAT_SPEED_KNOCKED: 800,
    SPLAT_KEEP: 0.55,
    SPLAT_STUN: 0.25,
    RUBBER_KEEP: 0.90,
    WALL_SPLAT_DMG: 30,





    DASH_DIST: 520,
    DASH_TIME: 0.14,
    DASH_KEEP: 0.6,
    DASH_CD: 2,
    DASH_CD_STEP: 0.5,
    DASH_CD_MIN: 0.8,
    BLINK_STEP: 40,


    AIR_JUMP_MUL: 0.85,

    CLING_TIME: 1,
    CLING_SLIDE: 140,

    SLAM_SPEED: 1600,
    SLAM_CD: 1.5,
    SLAM_DMG: 15,
    SLAM_DMG_STEP: 10,
    SLAM_RADIUS: 200,
    SLAM_RADIUS_STEP: 40,
    SLAM_FORCE: 600,



    TACKLE_DMG: 10,
    TACKLE_FORCE: 455,

    HOOK_RANGE: 900,
    HOOK_SPEED: 2800,
    HOOK_ARRIVE: 56,
    REEL_SPEED: 1400,
    GRAPPLE_CD: 3,
    HOOK_PULL: 200,




    GLIDE_FALL: 180,








    STRIDE_PX: 105,
    STRIDE_MIN_VX: 70,


    EDGE_BOUNCE_MUL: 1.35,
    EDGE_BOUNCE_MIN: 900,
    EDGE_BOUNCE_MAX: 6000,
    EDGE_SHOVE: 700,
};





const Z = {
    WATER_MOVE: 0.55,
    WATER_JUMP: 0.85,
    WATER_DRAG: 1.1,
    LAVA_DPS: 18,
    LAVA_GRACE: 0.25,
    LAVA_POP: 1050,
};




const A = {
    STEAL_TICK: 0.3,
    STEAL_RANGE: 4,
    STEAL_DAMAGE: 5,
    STEAL_HEAL: 8,
    CHILL_TICK: 0.2,
    CHILL_RANGE: 4.5,
    CHILL_AMOUNT: 0.5,
    CHILL_CAP: 0.7,
    CHASE_MUL: 1.6,
    CHASE_CONE: Math.cos(70 * Math.PI / 180),
};




export function createPlayer(index) {
    return {
        index,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        radius: T.BASE_RADIUS,
        mass: 115.7,
        hp: 100,
        maxHp: 100,
        stats: null,
        cards: [],
        taken: [],
        aimX: index === 0 ? 1 : -1,
        aimY: 0,
        facing: index === 0 ? 1 : -1,
        grounded: false,
        sinceGrounded: 0,
        jumpsLeft: 1,
        wallTouch: 0,
        crouching: false,
        inWater: false,
        inLava: false,
        lavaT: 0,
        lavaPopped: false,
        sliding: false,
        slideDir: 1,
        hitRadius: null,

        bodyRadius: null,

        slideStuck: false,
        gun: {
            burstLeft: 0,
            burstT: 0
        },
        block: {},
        dots: [],
        dead: false,
        respawnT: 0,
        stunT: 0,




        stimT: 0,
        stimAnimT: 0,
        stimN: 0,
        stimK: 0,
        jumpHoldT: 0,



        dashT: 0,
        dashCd: 0,
        dashDir: 1,
        dashedAir: false,
        airJumpsLeft: 0,
        clingT: 0,
        clinging: false,
        slamming: false,
        slamCd: 0,
        tackled: false,
        hook: null,
        grappleCd: 0,
        stepDist: 0,
        stepFoot: 1,

        bodyScale: 1.244,
        hpFactor: 1,
        sizeFactor: 1,
        netMaxHp: false,

        slowN: 0,
        slowF: 0,
        freezeT: 0,
        dz: null,
        thrusters: [],
        tobT: 0,
        brawlerOn: false,
        brawlerT: 0,
        brawlerF: 1,
        pristineOn: false,
        pristineF: 1,
        pristineS: 1,
        hidden: false,
        phoenixT: 0,
        cloudImmT: 0,
        cloudImmDmg: 0,

        reviveLeft: 0,
        stealT: 0,
        chillT: 0,
        radCd: 0,
        radVal: 0,

        armPoints: null,
        wobbleX: 0,
        wobbleY: 0,
        squash: 1,
        faceSeed: 173 + index * 7919,
    };
}

export function respawnPlayer(p, spawn) {
    p.x = spawn.x;
    p.y = spawn.y;
    p.vx = 0;
    p.vy = 0;

    p.hpFactor = 1;
    p.sizeFactor = 1;
    if (p.stats) {
        p.maxHp = p.stats.maxHp;
        updateBody(p);
    }
    p.hp = p.maxHp;
    p.dead = false;
    p.respawnT = 0;
    p.stunT = 0;
    p.grounded = false;
    p.sinceGrounded = 0;
    p.jumpsLeft = 1;
    p.wallTouch = 0;
    p.crouching = false;
    p.inWater = false;
    p.inLava = false;
    p.lavaT = 0;
    p.lavaPopped = false;
    p.sliding = false;
    p.slideDir = 1;
    p.hitRadius = null;
    p.bodyRadius = null;
    p.slideStuck = false;
    p.jumpHoldT = 0;

    p.dashT = 0;
    p.dashCd = 0;
    p.dashedAir = false;
    p.airJumpsLeft = p.stats ? (p.stats.airJumps | 0) : 0;
    p.clingT = 0;
    p.clinging = false;
    p.slamming = false;
    p.slamCd = 0;
    p.tackled = false;
    p.hook = null;
    p.grappleCd = 0;
    p.stepDist = 0;
    p.stepFoot = 1;
    p.stimT = 0;
    p.stimAnimT = 0;
    p.stimN = 0;
    p.stimK = 0;
    p.dots.length = 0;

    resetStatus(p);
    p.reviveLeft = p.stats ? (p.stats.respawnCharges | 0) : 0;
    p.stealT = 0;
    p.chillT = 0;
    p.radCd = 0;
    p.radVal = 0;
    resetGadgets(p);
    if (p.gun) {
        p.gun.tapT = 0;
        if (p.gun.bursts) p.gun.bursts.length = 0;
        if (p.stats) {
            p.gun.ammo = p.stats.ammo;
            p.gun.reloading = false;
            p.gun.reloadT = 0;
        }
        p.gun.sinceShot = 0;
    }
}



export function updatePlayer(p, game) {
    const dt = game.time.dt;
    if (dt <= 0) return;

    if (p.stunT > 0) p.stunT = Math.max(0, p.stunT - dt);

    if (p.hidden) {
        p.vx = 0;
        p.vy = 0;
        p.driveX = 0;
        if (!standBlocked(p, game)) endSlide(p);
        return;
    }

    if (p.freezeT > 0) {
        p.freezeT = Math.max(0, p.freezeT - dt);
        p.vx = 0;
        p.vy = 0;
        p.driveX = 0;
        if (!standBlocked(p, game)) endSlide(p);
        updateAbilities(p, game, dt);
        return;
    }


    const inp = (!p.dead && p.stunT <= 0) ? game.input.players[p.index] : null;

    const moveX = inp ? inp.moveX : 0;



    p.driveX = moveX;
    const crouch = inp ? inp.crouchHeld : false;


    updateZones(p, game, dt);



    updateAbilities(p, game, dt);

    if (inp) {
        p.aimX = inp.aimX;
        p.aimY = inp.aimY;
        if (Math.abs(inp.aimX) > 0.2) p.facing = inp.aimX > 0 ? 1 : -1;
        else if (moveX !== 0) p.facing = moveX > 0 ? 1 : -1;
        if (godFlying(game, p)) {
            fly(p, game, inp, dt);
            return;
        }
    }







    if (p.sliding) {
        if (!inp || !p.grounded || p.vx * p.slideDir < T.SLIDE_END) {




            p.slideStuck = standBlocked(p, game);
            if (!p.slideStuck) p.sliding = false;
        } else {
            p.slideStuck = false;
        }
    } else if (inp && crouch && p.grounded && Math.abs(p.vx) > T.SLIDE_MIN &&
        !(p.stats && p.stats.noSlide)) {
        p.sliding = true;
        p.slideDir = p.vx > 0 ? 1 : -1;
        p.tackled = false;


        if (Math.abs(p.vx) <= T.CHAIN_VX_CAP) {
            p.vx = clamp(p.vx * (1 + T.SLIDE_PUSH * statSlideMul(p)), -T.CHAIN_VX_CAP, T.CHAIN_VX_CAP);
        }
    }


    p.crouching = crouch && !p.sliding;




    p.hitRadius = p.sliding ? p.radius * T.SLIDE_HITBOX : null;
    setBodyRadius(p, p.sliding ? p.radius * T.SLIDE_BODY : null);

    moveCards(p, game, inp, dt);






    const spinMul = p.stats && p.stats.spinSlow > 0 && p.gun && p.gun.spin > 0 ?
        1 - p.stats.spinSlow * p.gun.spin : 1;
    const forceMul = ((p.stats && p.stats.moveSpeedMul) || 1) *
        statusMoveMul(p) *
        chaseBonus(p, game, inp) *
        spinMul *
        godMovementMultiplier(game, p);
    const target = moveX * T.MOVE_SPEED * forceMul * (p.inWater ? Z.WATER_MOVE : 1);
    const ctrl = p.grounded ? 1 : T.AIR_CONTROL;
    if (p.slideStuck) {

        const crawl = clamp(moveX * T.CRAWL_SPEED * forceMul, -T.CRAWL_SPEED, T.CRAWL_SPEED);
        if (moveX !== 0) p.vx += clamp(crawl - p.vx, -T.MOVE_ACCEL * dt, T.MOVE_ACCEL * dt);
        else p.vx *= Math.exp(-T.GROUND_FRICTION * dt);
    } else if (p.sliding) {


        const steer = moveX * p.slideDir > 0;
        const fr = (steer ? T.SLIDE_FRICTION_STEER : T.SLIDE_FRICTION) / statSlideMul(p);
        p.vx *= Math.exp(-fr * dt);
    } else if (moveX !== 0) {
        const diff = target - p.vx;
        if (diff * moveX > 0) {

            let a = T.MOVE_ACCEL * forceMul * ctrl * dt;
            if (moveX * p.vx < 0) a *= T.TURN_BOOST;
            p.vx += clamp(diff, -a, a);
        } else if (p.grounded) {


            p.vx *= Math.exp(-T.OVERSPEED_DRAG * dt);
        }
    } else {
        p.vx *= Math.exp(-(p.grounded ? T.GROUND_FRICTION : T.AIR_DRAG) * dt);
    }





    const wallSliding = p.wallTouch !== 0 && p.vy > 0 && !p.grounded;



    p.clinging = false;
    if (p.stats && p.stats.wallCling && p.wallTouch !== 0 && !p.grounded && p.vy > -1) {
        if (p.clingT < T.CLING_TIME) {
            p.clingT += dt;
            p.clinging = true;
            p.vy = 0;
            p.sinceGrounded = 0;
        } else if (p.vy > T.CLING_SLIDE) {
            p.vy = T.CLING_SLIDE;
        }
    }
    if (p.grounded) {
        p.sinceGrounded = 0;
        p.clingT = 0;
    } else p.sinceGrounded += dt * (wallSliding ? T.WALL_SLIDE_RATE : 1);
    const gT = clamp(p.sinceGrounded / T.G_RAMP, 0, 1);

    const gravMul = ((game.mods && game.mods.lowgrav) ? 0.55 : 1) * statBodyGravity(p);
    p.vy += T.G_MAX * gravMul * Math.pow(gT, T.G_POW) * dt;


    if (p.jumpHoldT > 0) {
        if (inp && inp.jumpHeld && p.vy < 0) {
            p.vy -= T.JUMP_HOLD_ACCEL * statusJumpMul(p) * godJumpMultiplier(game, p) * dt;
            p.jumpHoldT -= dt;
        } else {
            p.jumpHoldT = 0;
        }
    }


    if (crouch && !p.grounded) p.vy += T.FASTFALL_ACCEL * dt;
    let fallCap = crouch ? T.MAX_FALL_FF : T.MAX_FALL;


    if (!crouch && !p.grounded && p.vy > 0 && inp && inp.jumpHeld &&
        p.stats && p.stats.featherFall) fallCap = T.GLIDE_FALL;
    if (p.vy > fallCap) p.vy = fallCap;




    let airJump = false;
    if (inp && inp.jumpPressed && p.jumpsLeft <= 0 && !p.grounded &&
        p.airJumpsLeft > 0 && p.stats && p.stats.airJumps > 0) {
        p.airJumpsLeft--;
        p.jumpsLeft = 1;
        airJump = true;
        if (game.events) game.events.emit('airJump', {
            player: p,
            left: p.airJumpsLeft
        });
    }
    if (inp && inp.jumpPressed && p.jumpsLeft > 0) {
        const wall = !airJump && !p.grounded && p.wallTouch !== 0;





        if (p.vy > 0 || wall) p.vy = 0;
        p.vy -= (wall ? T.WALL_JUMP_VEL : T.JUMP_VEL) * (airJump ? T.AIR_JUMP_MUL : 1) *
            (p.inWater ? Z.WATER_JUMP : 1) * statusJumpMul(p) * statJumpMul(p) * godJumpMultiplier(game, p);
        if (wall) {
            p.vx = -p.wallTouch * T.WALL_JUMP_KICK;
            p.sinceGrounded = 0;
        } else {



            const cap = chainCap(p);
            if (Math.abs(p.vx) <= cap) {
                p.vx = clamp(p.vx * (1 + T.JUMP_CHAIN * statChainMul(p)), -cap, cap);
            }
        }
        p.jumpsLeft--;
        p.jumpHoldT = T.JUMP_HOLD_TIME;
        p.grounded = false;
        if (p.sinceGrounded < 0) p.sinceGrounded = 0;
        p.wallTouch = 0;
        p.clingT = 0;
        p.clinging = false;
        if (p.hook) p.hook = null;
        if (game.events) game.events.emit('jump', {
            player: p,
            wall,
            air: airJump
        });
    }


    if (p.inWater) {
        const wd = Math.exp(-Z.WATER_DRAG * dt);
        p.vx *= wd;
        p.vy *= wd;
    }





    moveCardVelocity(p, game, dt);


    const px = p.x,
        py = p.y;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    resolveWorld(p, game, px, py, moveX);




    if (p.stats && ownsPlayer(game, p) && !p.dead) {
        if (p.slamming && p.grounded) slamLand(p, game);
        if (p.sliding && p.stats.slideTackle > 0) slideTackle(p, game);
    }













    if (p.grounded && !p.sliding && !p.dead && p.stunT <= 0 && Math.abs(p.vx) > T.STRIDE_MIN_VX) {





        p.stepDist = (p.stepDist || 0) + Math.min(Math.abs(p.x - px), Math.abs(p.vx) * dt);
        if (p.stepDist >= T.STRIDE_PX) {
            p.stepDist %= T.STRIDE_PX;
            p.stepFoot = -(p.stepFoot || 1);
            if (game.events) {
                game.events.emit('step', {
                    player: p,
                    foot: p.stepFoot,
                    speed: Math.abs(p.vx)
                });
            }
        }
    } else {
        p.stepDist = 0;
    }
}








function fly(p, game, inp, dt) {
    if (p.sliding && !standBlocked(p, game)) endSlide(p);
    p.crouching = false;
    p.clinging = false;
    p.hook = null;
    p.dashT = 0;
    p.jumpHoldT = 0;
    p.sinceGrounded = 0;
    moveCards(p, game, null, dt);

    const x = inp.moveX || 0;
    const y = inp.moveY || 0;
    const speed = T.MOVE_SPEED * godMovementMultiplier(game, p) / Math.max(1, Math.hypot(x, y));
    p.vx = x * speed;
    p.vy = y * speed;
    const px = p.x, py = p.y;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    resolveWorld(p, game, px, py, x);
}

function updateZones(p, game, dt) {
    const zones = (game.map && game.map.zones) || null;
    if (!zones || zones.length === 0) {
        p.inWater = false;
        p.inLava = false;
        p.lavaT = 0;
        p.lavaPopped = false;
        return;
    }

    let water = false,
        lava = false,
        submerged = false;
    const r = p.radius;
    for (let i = 0; i < zones.length; i++) {
        const z = zones[i];
        if (z.type === 'water') {
            if (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) water = true;
        } else if (z.type === 'lava') {
            const cx = clamp(p.x, z.x, z.x + z.w);
            const cy = clamp(p.y, z.y, z.y + z.h);
            const dx = p.x - cx,
                dy = p.y - cy;
            if (dx * dx + dy * dy < r * r) {
                lava = true;

                if (p.y - z.y >= r && p.x >= z.x && p.x <= z.x + z.w) submerged = true;
            }
        }
    }
    p.inWater = water;
    p.inLava = lava;

    if (!lava) {
        p.lavaT = 0;
        p.lavaPopped = false;
        return;
    }


    if (submerged && !p.lavaPopped) {
        p.lavaPopped = true;
        p.vy = Math.min(p.vy, -Z.LAVA_POP);
        p.sinceGrounded = 0;
    } else if (!submerged) {
        p.lavaPopped = false;
    }


    p.lavaT += dt;
    if (p.lavaT <= Z.LAVA_GRACE || p.dead) return;
    const net = game.online && game.net && game.net.playing ? game.net : null;
    if (net && p.index !== net.slot) return;

    if (!isBlocking(p)) dealDamage(game, p, null, Z.LAVA_DPS * dt, {
        tick: true,
        cause: 'lava'
    });
}






const statJumpMul = (p) => (p.stats && p.stats.jumpMul > 0 ? p.stats.jumpMul : 1);
const statBodyGravity = (p) => (p.stats && p.stats.bodyGravityMul > 0 ? p.stats.bodyGravityMul : 1);
const statSlideMul = (p) => (p.stats && p.stats.slideMul > 0 ? p.stats.slideMul : 1);
const statChainMul = (p) => (p.stats && p.stats.jumpChainMul > 0 ? p.stats.jumpChainMul : 1);






const CHAIN_CAP_GAIN = 0.4;
const CHAIN_CAP_MAX = 1.4;

function chainCap(p) {
    const m = statChainMul(p);
    if (m <= 1) return T.CHAIN_VX_CAP;
    return T.CHAIN_VX_CAP * Math.min(CHAIN_CAP_MAX, 1 + CHAIN_CAP_GAIN * (m - 1));
}



function chaseBonus(p, game, inp) {
    const s = p.stats;
    if (!s || !(s.chase > 0) || !inp) return 1;
    const ix = inp.moveX > 0.3 ? 1 : inp.moveX < -0.3 ? -1 : 0;
    const iy = inp.moveY > 0.3 ? 1 : inp.moveY < -0.3 ? -1 : 0;
    if (ix === 0 && iy === 0) return 1;
    const t = closestPlayer(game, p.x, p.y, p, true);
    if (!t) return 1;
    const dx = t.x - p.x,
        dy = t.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 1e-3) return 1;
    const cos = (ix * dx + iy * dy) / (d * Math.hypot(ix, iy));
    return cos >= A.CHASE_CONE ? A.CHASE_MUL : 1;
}

function updateAbilities(p, game, dt) {
    const s = p.stats;
    if (!s || p.dead || p.hidden) {
        p.stealT = 0;
        p.chillT = 0;
        return;
    }
    const range = (k) => k * (p.bodyScale || 1.244) * U;



    if (s.chilling > 0) {
        p.chillT += dt;
        while (p.chillT >= A.CHILL_TICK) {
            p.chillT -= A.CHILL_TICK;
            const t = closestPlayer(game, p.x, p.y, p, true);
            if (!t || isBlocking(t)) continue;
            if (Math.hypot(t.x - p.x, t.y - p.y) > range(A.CHILL_RANGE)) continue;
            const lvl = s.chilling;
            const amt = A.CHILL_AMOUNT * lvl;
            const cut = clamp(amt - effectiveSlow(t), 0, 1);
            t.vx *= 1 - cut;
            t.vy *= 1 - cut;
            addNormalSlow(t, amt, A.CHILL_CAP + 0.25 * (lvl - 1));
        }
    } else {
        p.chillT = 0;
    }




    if (s.lifeStealer > 0) {
        p.stealT += dt;
        const net = projNet(game);
        while (p.stealT >= A.STEAL_TICK) {
            p.stealT -= A.STEAL_TICK;
            const t = closestPlayer(game, p.x, p.y, p, true);
            if (!t) continue;
            const d = Math.hypot(t.x - p.x, t.y - p.y);
            if (d > range(A.STEAL_RANGE)) continue;
            for (let k = 0; k < s.lifeStealer; k++) {
                STEAL_HIT.damage = A.STEAL_DAMAGE;
                STEAL_HIT.dirX = d > 1e-4 ? (t.x - p.x) / d : 0;
                STEAL_HIT.dirY = d > 1e-4 ? (t.y - p.y) / d : 0;
                STEAL_HIT.x = t.x;
                STEAL_HIT.y = t.y;
                emitHit(game, net, p, t, STEAL_HIT);
                if (ownsPlayer(game, p)) heal(p, A.STEAL_HEAL);
            }
            if (game.events) game.events.emit('drain', {
                from: t,
                to: p
            });
            if (p.dead || p.hidden) return;
        }
    } else {
        p.stealT = 0;
    }
}



const SLAM_HIT = {
    attacker: null,
    damage: 0,
    dirX: 0,
    dirY: 0,
    x: 0,
    y: 0,
    force: 0,
    slow: 0,
    slowFast: 0,
    stun: 0,
    dots: null,
    dazzle: 0,
    thrust: 0,
    nonLethal: false,
    kind: 'slam',
    vs: true,
};

const STEAL_HIT = {
    attacker: null,
    damage: 0,
    dirX: 0,
    dirY: 0,
    x: 0,
    y: 0,
    force: 0,
    slow: 0,
    slowFast: 0,
    stun: 0,
    dots: null,
    dazzle: 0,
    thrust: 0,
    nonLethal: true,
    kind: 'drain',
};


















const MOVE_HIT = {
    attacker: null,
    damage: 0,
    dirX: 0,
    dirY: 0,
    x: 0,
    y: 0,
    force: 0,
    slow: 0,
    slowFast: 0,
    stun: 0,
    dots: null,
    dazzle: 0,
    thrust: 0,
    nonLethal: false,
    kind: 'slam',
};


export function dashCooldown(p) {
    const s = p.stats;
    const n = Math.max(1, (s && s.dash) | 0);
    const add = (s && s.dashCdAdd) || 0;
    return Math.max(T.DASH_CD_MIN, T.DASH_CD - T.DASH_CD_STEP * (n - 1) + add);
}


function solidAt(game, x, y, r) {
    const slabs = (game.map && game.map.slabs) || [];
    for (let i = 0; i < slabs.length; i++) {
        const sl = slabs[i];
        const nx = clamp(x, sl.x, sl.x + sl.w);
        const ny = clamp(y, sl.y, sl.y + sl.h);
        const dx = x - nx,
            dy = y - ny;
        if (dx * dx + dy * dy < r * r) return true;
    }
    return false;
}


function worldBox(game) {
    const w = (game.map && game.map.world) || game.view || null;
    return {
        w: (w && w.w) || 1920,
        h: (w && w.h) || 1080
    };
}







function blinkTo(p, game, dir) {
    const r = (p.bodyRadius || p.radius) * T.SQUISH;
    const box = worldBox(game);
    const room = dir > 0 ? (box.w - r) - p.x : p.x - r;
    const reach = Math.max(0, Math.min(T.DASH_DIST, room));
    let best = 0;
    for (let d = reach; d > 0; d -= T.BLINK_STEP) {
        if (!solidAt(game, p.x + dir * d, p.y, r)) {
            best = d;
            break;
        }
    }
    const fromX = p.x;
    p.x += dir * best;
    p.vx = dir * Math.max(Math.abs(p.vx), T.MOVE_SPEED);
    p.vy = Math.min(p.vy, 0);
    return fromX;
}


function startDash(p, game, dir) {
    const s = p.stats;
    p.dashCd = dashCooldown(p);
    p.dashDir = dir;
    if (!p.grounded) p.dashedAir = true;
    if (!standBlocked(p, game)) endSlide(p);
    if (s && s.blink) {
        const fromX = blinkTo(p, game, dir);
        if (game.events) game.events.emit('blink', {
            player: p,
            dir,
            fromX,
            fromY: p.y
        });
        return;
    }
    p.dashT = T.DASH_TIME;
    if (game.events) game.events.emit('dash', {
        player: p,
        dir
    });
}


function fireHook(p, game) {
    const len = Math.hypot(p.aimX, p.aimY) || 1;
    const ax = p.aimX / len,
        ay = p.aimY / len;
    p.hook = {
        x: p.x + ax * (p.radius * 0.8),
        y: p.y + ay * (p.radius * 0.8),
        vx: ax * T.HOOK_SPEED,
        vy: ay * T.HOOK_SPEED,
        set: false,
    };
    p.grappleCd = T.GRAPPLE_CD;
    if (game.events) game.events.emit('hook', {
        player: p,
        x: p.hook.x,
        y: p.hook.y
    });
}






function updateHook(p, game, inp, dt) {
    const h = p.hook;
    if (!h) return;
    if (p.dead || p.stunT > 0 || p.freezeT > 0) {
        p.hook = null;
        return;
    }
    if (h.set) {

        if (!inp || !inp.grappleHeld) {
            p.hook = null;
            return;
        }
        if (Math.hypot(h.x - p.x, h.y - p.y) > T.HOOK_RANGE * 1.2) p.hook = null;
        return;
    }
    const px = h.x,
        py = h.y;
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    if (Math.hypot(h.x - p.x, h.y - p.y) > T.HOOK_RANGE) {
        p.hook = null;
        return;
    }
    const box = worldBox(game);
    if (h.x < 0 || h.x > box.w || h.y < 0 || h.y > box.h) {
        p.hook = null;
        return;
    }
    const caught = hookCatch(p, game, h);
    if (caught) {
        const d = Math.hypot(p.x - caught.x, p.y - caught.y) || 1;
        MOVE_HIT.attacker = p;
        MOVE_HIT.damage = 0;
        MOVE_HIT.dirX = (p.x - caught.x) / d;
        MOVE_HIT.dirY = (p.y - caught.y) / d;
        MOVE_HIT.x = caught.x;
        MOVE_HIT.y = caught.y;
        MOVE_HIT.force = T.HOOK_PULL * 6;
        MOVE_HIT.kind = 'hook';
        emitHit(game, projNet(game), p, caught, MOVE_HIT);
        MOVE_HIT.kind = 'slam';
        p.hook = null;
        if (game.events) game.events.emit('hookCatch', {
            player: p,
            target: caught
        });
        return;
    }
    if (solidAt(game, h.x, h.y, 4)) {
        h.x = px;
        h.y = py;
        h.set = true;
        if (game.events) game.events.emit('hookSet', {
            player: p,
            x: h.x,
            y: h.y
        });
    }
}


function hookCatch(p, game, h) {
    const players = game.players || [];
    for (let i = 0; i < players.length; i++) {
        const q = players[i];
        if (!q || q === p || q.dead || q.hidden) continue;
        const r = (q.hitRadius || q.radius) + 6;
        const dx = q.x - h.x,
            dy = q.y - h.y;
        if (dx * dx + dy * dy <= r * r) return q;
    }
    return null;
}





function slamLand(p, game) {
    const s = p.stats;
    const n = Math.max(1, (s && s.slam) | 0);
    const dmg = T.SLAM_DMG + T.SLAM_DMG_STEP * (n - 1);
    const rad = T.SLAM_RADIUS + T.SLAM_RADIUS_STEP * (n - 1);
    p.slamming = false;
    p.slamCd = T.SLAM_CD;
    const net = projNet(game);
    const players = game.players || [];
    for (let i = 0; i < players.length; i++) {
        const q = players[i];
        if (!q || q === p || q.dead || q.hidden) continue;
        const dx = q.x - p.x,
            dy = q.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const f = 1 - d / rad;
        MOVE_HIT.attacker = p;
        MOVE_HIT.damage = dmg * f;
        MOVE_HIT.dirX = d > 1e-4 ? dx / d : 0;
        MOVE_HIT.dirY = d > 1e-4 ? dy / d : -1;
        MOVE_HIT.x = q.x;
        MOVE_HIT.y = q.y;
        MOVE_HIT.force = T.SLAM_FORCE * f;
        emitHit(game, net, p, q, MOVE_HIT);
    }
    if (game.events) game.events.emit('slamLand', {
        player: p,
        radius: rad,
        damage: dmg
    });
}






function slideTackle(p, game) {
    const s = p.stats;
    const spd = Math.abs(p.vx);
    if (p.tackled || spd < T.SLIDE_MIN) return;
    const n = Math.max(1, (s && s.slideTackle) | 0);
    const scale = clamp(spd / T.MOVE_SPEED, 0, 2);
    const net = projNet(game);
    const players = game.players || [];
    for (let i = 0; i < players.length; i++) {
        const q = players[i];
        if (!q || q === p || q.dead || q.hidden) continue;
        const reach = (p.hitRadius || p.radius) + (q.hitRadius || q.radius);
        const dx = q.x - p.x,
            dy = q.y - p.y;
        if (dx * dx + dy * dy > reach * reach) continue;
        MOVE_HIT.attacker = p;
        MOVE_HIT.damage = T.TACKLE_DMG * n;
        MOVE_HIT.dirX = p.slideDir;
        MOVE_HIT.dirY = -0.35;
        MOVE_HIT.x = q.x;
        MOVE_HIT.y = q.y;
        MOVE_HIT.force = T.TACKLE_FORCE * scale;
        MOVE_HIT.kind = 'tackle';
        emitHit(game, net, p, q, MOVE_HIT);
        MOVE_HIT.kind = 'slam';
        p.tackled = true;
        if (game.events) game.events.emit('tackle', {
            player: p,
            target: q,
            speed: spd
        });
        return;
    }
}







function moveCards(p, game, inp, dt) {
    const s = p.stats;
    if (p.dashCd > 0) p.dashCd = Math.max(0, p.dashCd - dt);
    if (p.slamCd > 0) p.slamCd = Math.max(0, p.slamCd - dt);
    if (p.grappleCd > 0) p.grappleCd = Math.max(0, p.grappleCd - dt);
    if (p.dashT > 0) {
        p.dashT = Math.max(0, p.dashT - dt);





        if (p.dashT <= 0 && ownsPlayer(game, p)) {
            p.vx = clamp(p.vx * T.DASH_KEEP, -T.CHAIN_VX_CAP, T.CHAIN_VX_CAP);
        }
    }

    if (p.grounded || p.wallTouch !== 0) {
        p.dashedAir = false;
        if (s) p.airJumpsLeft = s.airJumps | 0;
    }
    if (!s || !ownsPlayer(game, p)) return;

    if (p.hook) updateHook(p, game, inp, dt);

    if (!inp) {
        p.slamming = false;
        return;
    }



    if (s.dash > 0 && inp.dashPressed && p.dashCd <= 0 && p.dashT <= 0 &&
        (p.grounded || !p.dashedAir)) {
        startDash(p, game, inp.dashDir >= 0 ? 1 : -1);
    }


    if (s.slam > 0 && inp.crouchPressed && !p.grounded && !p.slamming && p.slamCd <= 0) {
        p.slamming = true;
        p.dashT = 0;
        if (game.events) game.events.emit('slamStart', {
            player: p
        });
    }
    if (p.slamming && (p.grounded || p.dead)) p.slamming = false;



    if (s.grapple > 0 && inp.grapplePressed && !p.hook && p.grappleCd <= 0) fireHook(p, game);
}





function moveCardVelocity(p, game, dt) {


    if (!ownsPlayer(game, p)) return;
    if (p.dashT > 0) {
        p.vx = p.dashDir * (T.DASH_DIST / T.DASH_TIME);
        p.vy = 0;
        p.sinceGrounded = 0;


        return;
    }
    if (p.slamming) {
        p.vy = T.SLAM_SPEED;
        return;
    }
    const h = p.hook;
    if (h && h.set) {
        const dx = h.x - p.x,
            dy = h.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d <= T.HOOK_ARRIVE) {
            p.hook = null;
            return;
        }
        p.vx = (dx / d) * T.REEL_SPEED;
        p.vy = (dy / d) * T.REEL_SPEED;
        p.sinceGrounded = 0;
    }
}









function setBodyRadius(p, r) {
    const was = p.bodyRadius || p.radius;
    const now = r || p.radius;
    if (was === now) return;
    p.y += was - now;
    p.bodyRadius = r;
}


function standBlocked(p, game) {
    const slabs = (game.map && game.map.slabs) || [];
    if (!slabs.length) return false;
    const r = p.radius * T.SQUISH;
    const cy = p.y - (p.radius - (p.bodyRadius || p.radius));
    for (const s of slabs) {
        const nx = clamp(p.x, s.x, s.x + s.w);
        const ny = clamp(cy, s.y, s.y + s.h);
        const dx = p.x - nx,
            dy = cy - ny;
        if (dx * dx + dy * dy < r * r) return true;
    }
    return false;
}


function endSlide(p) {
    p.sliding = false;
    p.slideStuck = false;
    p.hitRadius = null;
    setBodyRadius(p, null);
}










let collideEarly = true;
export function setCollideEarly(on) {
    collideEarly = !!on;
}

function resolveWorld(p, game, px, py, moveX) {
    const slabs = (game.map && game.map.slabs) || [];
    const rBody = p.bodyRadius || p.radius;
    const rSoft = rBody * T.SQUISH;
    const rSkin = rBody;

    const wasGrounded = p.grounded;
    const inVy = p.vy;



    const dx = p.x - px,
        dy = p.y - py;
    if (dx * dx + dy * dy > rSoft * rSoft) {
        let bestT = Infinity,
            bnx = 0,
            bny = 0;
        for (const s of slabs) {
            const hit = rayVsBox(px, py, dx, dy,
                s.x - rSoft, s.y - rSoft, s.w + rSoft * 2, s.h + rSoft * 2);
            if (hit && hit.t < bestT) {
                bestT = hit.t;
                bnx = hit.nx;
                bny = hit.ny;
            }
        }
        if (bestT <= 1) {
            p.x = px + dx * bestT + bnx * 0.5;
            p.y = py + dy * bestT + bny * 0.5;
        }
    }


    let ground = false,
        wallSide = 0,
        splatted = false;

    let floorTop = Infinity,
        ceilBottom = -Infinity;

    const early = collideEarly && rSkin > 0;
    for (let pass = 0; pass < T.DEPEN_PASSES; pass++) {
        let touched = false;
        for (const s of slabs) {
            const cx = clamp(p.x, s.x, s.x + s.w);


            if (early && (p.x - cx >= rSkin || p.x - cx <= -rSkin)) continue;
            const cy = clamp(p.y, s.y, s.y + s.h);
            let nx, ny, d;
            if (cx === p.x && cy === p.y) {

                const dl = p.x - s.x,
                    dr = s.x + s.w - p.x;
                const dtp = p.y - s.y,
                    db = s.y + s.h - p.y;
                const m = Math.min(dl, dr, dtp, db);
                if (m === dtp) {
                    nx = 0;
                    ny = -1;
                    d = -dtp;
                } else if (m === db) {
                    nx = 0;
                    ny = 1;
                    d = -db;
                } else if (m === dl) {
                    nx = -1;
                    ny = 0;
                    d = -dl;
                } else {
                    nx = 1;
                    ny = 0;
                    d = -dr;
                }
            } else {
                const ox = p.x - cx,
                    oy = p.y - cy;
                if (collideEarly && (ox >= rSkin || ox <= -rSkin || oy >= rSkin || oy <= -rSkin)) continue;
                d = Math.hypot(ox, oy);
                if (d >= rSkin) continue;
                nx = ox / d;
                ny = oy / d;
            }
            touched = true;


            if (ny < -0.5) {
                ground = true;
                floorTop = Math.min(floorTop, s.y);
            }
            if (ny > 0.5) ceilBottom = Math.max(ceilBottom, s.y + s.h);
            if (Math.abs(nx) > 0.5) wallSide = nx < 0 ? 1 : -1;


            const vn = p.vx * nx + p.vy * ny;
            if (vn < 0) {





                const slam = p.knockT > 0 && p.knockBy && p.knockBy !== p &&
                    p.knockBy.stats && p.knockBy.stats.wallSplat > 0;
                const bar = slam ? T.SPLAT_SPEED_KNOCKED : T.SPLAT_SPEED;
                if (!splatted && !wasGrounded && ny > -0.5 && -vn > bar && !p.dead) {




                    splatted = true;
                    const rubber = !!(p.stats && p.stats.noWallSplat);
                    const rvx = p.vx - 2 * vn * nx;
                    const rvy = p.vy - 2 * vn * ny;
                    const keep = rubber ? T.RUBBER_KEEP : T.SPLAT_KEEP;
                    p.vx = rvx * keep;
                    p.vy = rvy * keep;
                    if (!rubber) {
                        p.stunT = Math.max(p.stunT, T.SPLAT_STUN);
                        if (game.hooks && game.hooks.edgeDamage) game.hooks.edgeDamage(p, 0);
                    }


                    if (slam && !rubber) {
                        const n = p.knockBy.stats.wallSplat | 0;
                        SLAM_HIT.damage = T.WALL_SPLAT_DMG * n;
                        SLAM_HIT.dirX = nx;
                        SLAM_HIT.dirY = ny;
                        SLAM_HIT.x = p.x;
                        SLAM_HIT.y = p.y;
                        emitHit(game, projNet(game), p.knockBy, p, SLAM_HIT);
                    }

                    p.knockT = 0;
                    p.knockBy = null;
                    if (game.events) game.events.emit('splat', {
                        player: p,
                        rubber,
                        speed: -vn,
                        slam: !!slam
                    });
                } else {
                    p.vx -= vn * nx;
                    p.vy -= vn * ny;
                }
            }


            const pen = rSoft - d;
            if (pen > 0) {
                const push = pen * T.DEPEN_SOFT;
                p.x += nx * push;
                p.y += ny * push;
            }
        }


        if (collideEarly && !touched) break;
    }






    if (ground && ceilBottom > -Infinity && !p.dead &&
        floorTop - ceilBottom < rSoft * 2) {
        p.x = px;
        p.vx = 0;
    }

    p.grounded = ground;
    if (ground) p.sinceGrounded = 0;





    else if (wasGrounded && p.vy >= 0 && p.sinceGrounded >= 0 && p.sinceGrounded < T.LEDGE_G_START) {
        p.sinceGrounded = T.LEDGE_G_START;
    }

    p.wallTouch = (!ground && wallSide !== 0 && moveX * wallSide > 0) ? wallSide : 0;

    if (p.grounded || p.wallTouch !== 0) p.jumpsLeft = 1;

    if (!wasGrounded && p.grounded && game.events) {
        game.events.emit('land', {
            player: p,
            impactVel: inVy
        });
    }

    edgeHazard(p, game);
}



function edgeHazard(p, game) {
    if (p.dead) return;


    const world = (game.map && game.map.world) || game.view || null;
    const W = (world && world.w) || 1920;
    const H = (world && world.h) || 1080;

    let side = null,
        nx = 0,
        ny = 0;
    if (p.x < 0) {
        side = 'left';
        nx = 1;
        p.x = 0;
    } else if (p.x > W) {
        side = 'right';
        nx = -1;
        p.x = W;
    }
    if (p.y < 0) {
        side = side || 'top';
        ny = 1;
        p.y = 0;
    } else if (p.y > H) {
        side = side || 'bottom';
        ny = -1;
        p.y = H;
    }
    if (!side) return;

    if (p.block && p.block.active) {





        if (nx !== 0) p.vx = Math.min(T.EDGE_BOUNCE_MAX, Math.max(Math.abs(p.vx) * T.EDGE_BOUNCE_MUL, T.EDGE_BOUNCE_MIN)) * nx;
        if (ny !== 0) p.vy = Math.min(T.EDGE_BOUNCE_MAX, Math.max(Math.abs(p.vy) * T.EDGE_BOUNCE_MUL, T.EDGE_BOUNCE_MIN)) * ny;
        if (game.events) game.events.emit('edgeBounce', {
            player: p,
            side
        });
    } else {
        if (nx !== 0) p.vx = T.EDGE_SHOVE * nx;
        if (ny !== 0) p.vy = T.EDGE_SHOVE * ny;
        if (game.hooks && game.hooks.edgeDamage) game.hooks.edgeDamage(p, side);
        if (game.events) game.events.emit('edgeHit', {
            player: p,
            side
        });
    }
}





function rayVsBox(ox, oy, dx, dy, bx, by, bw, bh) {
    let tmin = 0,
        tmax = 1,
        nx = 0,
        ny = 0;

    if (Math.abs(dx) < 1e-9) {
        if (ox < bx || ox > bx + bw) return null;
    } else {
        let t1 = (bx - ox) / dx;
        let t2 = (bx + bw - ox) / dx;
        const n = dx > 0 ? -1 : 1;
        if (t1 > t2) {
            const tt = t1;
            t1 = t2;
            t2 = tt;
        }
        if (t1 > tmin) {
            tmin = t1;
            nx = n;
            ny = 0;
        }
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return null;
    }

    if (Math.abs(dy) < 1e-9) {
        if (oy < by || oy > by + bh) return null;
    } else {
        let t1 = (by - oy) / dy;
        let t2 = (by + bh - oy) / dy;
        const n = dy > 0 ? -1 : 1;
        if (t1 > t2) {
            const tt = t1;
            t1 = t2;
            t2 = tt;
        }
        if (t1 > tmin) {
            tmin = t1;
            nx = 0;
            ny = n;
        }
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return null;
    }

    if (tmin <= 0) return null;
    return {
        t: tmin,
        nx,
        ny
    };
}

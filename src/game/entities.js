/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






















































import {
    clamp,
    TAU
} from '../shared.js';
import {
    applyHit
} from '../combat/damage.js';
import {
    heal
} from '../combat/status.js';
import {
    U,
    knockbackForce,
    bodyMass
} from '../combat/rounds.js';
import {
    applyMechanicsAt,
    updateMechanics,
    drawMechanics
} from './mechanics.js';


const BALL_R = 46;
const BALL_SPEED = 520;
const BALL_GRAV = 780;
const BALL_LIFE = 6;
const MAX_BALLS = 3;
const BALL_HIT_DMG = 45;
const BALL_HIT_KB = 620;
const SHOCK_DMG = 35;
const SHOCK_R = 150;
const SHOCK_KB = 900;
const HIT_REL_SPEED = 260;
const TRIGGER_R = 58;
const COOLDOWN = 3;
const MUZZLE = 78;
const BEACON_PULSE = 1.2;





export const STIM_HEAL = 45;
export const STIM_TICKS = 3;
export const STIM_DUR = 0.95;
export const STIM_LOCK = 0.70;
export const STIM_FIRST = 6;
export const STIM_RESPAWN = 17;
export const STIM_R = 34;
export const STIM_LIFT = 40;





const STIM_TIE = 0.15;

const FX_POOL = 6;



const CLOCK_SEND_INT = 0.5;
const CLOCK_SNAP = 0.35;
const CLOCK_SLEW = 0.25;




export function cannonAngle(c, t) {
    if (!c.arc || !c.period) return c.baseAngle;
    return c.baseAngle + Math.sin((t / c.period) * TAU) * c.arc * 0.5;
}

function onlineNet(game) {
    return (game.online && game.net && game.net.playing) ? game.net : null;
}



function makeBall() {
    return {
        active: false,
        x: 0,
        y: 0,
        px: 0,
        py: 0,
        vx: 0,
        vy: 0,
        age: 0,
        born: 0
    };
}






function makeStim(s) {
    return {
        i: s.i | 0,
        x: s.x,
        y: s.y,
        readyAt: STIM_FIRST,
        takeT: -1,
        takeBy: -1,
        up: false,
        upT: 0,
        downT: 0,
    };
}


export function getEntities(game) {
    const round = game.match ? game.match.round : 0;
    let ent = game.entities;
    if (!ent || ent.mapRef !== game.map || ent.round !== round) {
        ent = game.entities = resetEntities(game);
    }
    return ent;
}


export function resetEntities(game) {
    const map = game.map;
    const round = game.match ? game.match.round : 0;
    const defs = (map && map.cannons) || [];
    const ent = {
        mapRef: map,
        round,
        fightT: 0,
        clockSkew: 0,
        clockSendT: 0,
        spawnSeq: 0,
        cannons: defs.map((c) => ({
            id: c.id | 0,
            x: c.x,
            y: c.y,
            baseAngle: c.baseAngle,
            arc: c.arc,
            period: c.period,
            angle: cannonAngle(c, 0),
            cooldownT: 0,
            smokeT: 0,
        })),
        balls: Array.from({
            length: MAX_BALLS
        }, makeBall),
        fx: Array.from({
            length: FX_POOL
        }, () => ({
            active: false,
            x: 0,
            y: 0,
            t: 0
        })),
        stims: ((map && map.stims) || []).map(makeStim),

        stimView: ((map && map.stims) || []).map((s) => ({
            i: s.i | 0,
            x: s.x,
            y: s.y,
            up: false,
            readyIn: 0
        })),
    };

    for (const p of (game.players || []))
        if (p) {
            p.stimT = 0;
            p.stimAnimT = 0;
            p.stimN = 0;
            p.stimK = 0;
        }
    game.entities = ent;

    if (map && map.movers) applyMechanicsAt(map, 0);
    return ent;
}







export function handleMapClock(game, d) {
    if (!d || typeof d.t !== 'number' || !game || !game.map) return;
    const net = onlineNet(game);
    if (net && net.slot === 0) return;
    if (game.state !== 'fighting') return;
    if (game.match && typeof d.r === 'number' && d.r !== game.match.round) return;
    const ent = getEntities(game);
    const lat = net && net.rtt ? (net.rtt / 1000) * 0.5 * 0.85 : 0;
    const err = d.t + lat - ent.fightT;
    if (Math.abs(err) > CLOCK_SNAP) {
        ent.fightT += err;
        ent.clockSkew = 0;
    } else ent.clockSkew = err;
}



function spawnBall(ent, c, angle) {

    let ball = null,
        oldest = null;
    for (const b of ent.balls) {
        if (!b.active) {
            ball = b;
            break;
        }
        if (!oldest || b.born < oldest.born) oldest = b;
    }
    if (!ball) ball = oldest;
    const ca = Math.cos(angle),
        sa = Math.sin(angle);
    ball.active = true;
    ball.x = ball.px = c.x + ca * MUZZLE;
    ball.y = ball.py = c.y + sa * MUZZLE;
    ball.vx = ca * BALL_SPEED;
    ball.vy = sa * BALL_SPEED;
    ball.age = 0;
    ball.born = ++ent.spawnSeq;
    return ball;
}


export function fireCannon(game, id, angle) {
    const ent = getEntities(game);
    const c = ent.cannons[id | 0];
    if (!c) return null;
    c.cooldownT = COOLDOWN;
    c.smokeT = 0.9;
    const ball = spawnBall(ent, c, angle);
    if (game.camera && game.camera.addShake) game.camera.addShake(2.2);
    return ball;
}


export function handleCannonFire(game, d) {
    if (!d || typeof d.angle !== 'number') return;


    fireCannon(game, d.id | 0, d.angle);
}













export function takeStim(game, i, p, t) {
    const ent = getEntities(game);
    const s = ent.stims[i | 0];
    if (!s || !p || p.dead || p.hidden) return false;
    const now = typeof t === 'number' && isFinite(t) ? t : ent.fightT;

    if (!s.up && !(s.takeT >= 0 && now - s.takeT <= STIM_TIE && s.takeBy !== p.index)) return false;
    s.up = false;
    s.downT = 0;
    s.takeT = now;
    s.takeBy = p.index;

    const ready = now + STIM_RESPAWN;
    if (ready > s.readyAt) s.readyAt = ready;



    p.stimT = STIM_LOCK;
    p.stimAnimT = STIM_DUR;
    p.stimN = 0;
    if (game.events) game.events.emit('stimTake', {
        player: p,
        i: s.i,
        x: s.x,
        y: s.y - STIM_LIFT
    });
    return true;
}






export function handleStimTake(game, d, fromSlot) {
    if (!game || !d) return;
    const i = d.i | 0;


    if (game.match && typeof d.r === 'number' && d.r !== game.match.round) return;
    const ent = getEntities(game);
    const s = ent.stims[i];
    if (!s) return;








    const slot = typeof d.s === 'number' ? d.s | 0 :
        typeof d.p === 'number' ? d.p | 0 :
        typeof fromSlot === 'number' ? fromSlot | 0 :
        -1;
    if (slot < 0) return;


    const mine = onlineNet(game);
    if (mine && typeof mine.slot === 'number' && slot === mine.slot) return;
    const p = (game.players || [])[slot];
    if (!p) return;
    const t = typeof d.t === 'number' && isFinite(d.t) ? d.t : ent.fightT;






    if (!s.up && t >= s.readyAt) {
        s.up = true;
        s.upT = 1;
    }
    takeStim(game, i, p, t);
}









export function stimSpots(game) {
    const ent = game && game.entities;
    if (!ent || !ent.stims.length) return EMPTY_SPOTS;
    const view = ent.stimView;
    for (let k = 0; k < ent.stims.length; k++) {
        const s = ent.stims[k];
        const v = view[k];
        v.i = s.i;
        v.x = s.x;
        v.y = s.y - STIM_LIFT;
        v.up = s.up;
        v.readyIn = s.up ? 0 : Math.max(0, s.readyAt - ent.fightT);
    }
    return view;
}
const EMPTY_SPOTS = [];







function updateStims(game, ent, dt, net) {
    const players = game.players || [];


    for (const s of ent.stims) {
        if (s.up) {
            s.upT += dt;
            continue;
        }
        s.downT += dt;
        if (ent.fightT < s.readyAt) continue;
        s.up = true;
        s.upT = 0;
        if (game.events) game.events.emit('stimReady', {
            i: s.i,
            x: s.x,
            y: s.y - STIM_LIFT
        });
    }




    for (const p of players) {
        if (!p || p.dead || p.hidden) continue;
        if (net && p.index !== net.slot) continue;
        if (p.stimAnimT > 0) continue;
        const pr = p.radius || 54;
        for (const s of ent.stims) {
            if (!s.up) continue;
            const dx = p.x - s.x,
                dy = p.y - (s.y - STIM_LIFT);
            const rr = pr + STIM_R;
            if (dx * dx + dy * dy > rr * rr) continue;




            const t = Math.round(ent.fightT * 1000) / 1000;
            if (!takeStim(game, s.i, p, t)) continue;







            if (net) net.send({
                k: 'stim',
                i: s.i,
                t,
                r: ent.round,
                p: p.index
            });
            break;
        }
    }





    for (const p of players) {
        if (!p || !(p.stimAnimT > 0)) continue;
        if (p.dead || p.hidden) {
            p.stimT = 0;
            p.stimAnimT = 0;
            p.stimN = 0;
            p.stimK = 0;
            continue;
        }
        if (p.stimT > 0) p.stimT = Math.max(0, p.stimT - dt);
        p.stimAnimT = Math.max(0, p.stimAnimT - dt);


        const done = 1 - p.stimAnimT / STIM_DUR;



        p.stimK = done;
        let paid = p.stimN | 0;
        while (paid < STIM_TICKS && done >= (paid + 1) / (STIM_TICKS + 1)) {
            paid++;

            const amount = Math.round(STIM_HEAL * paid / STIM_TICKS) -
                Math.round(STIM_HEAL * (paid - 1) / STIM_TICKS);
            const before = p.hp;
            if (!net || p.index === net.slot) heal(p, amount);
            if (game.events) {
                game.events.emit('stimTick', {
                    player: p,
                    n: paid,
                    amount,
                    gained: Math.max(0, p.hp - before),
                    x: p.x,
                    y: p.y,
                });
            }
        }
        p.stimN = paid;
        if (p.stimAnimT <= 0) {
            p.stimN = 0;
            p.stimK = 0;
            if (game.events) game.events.emit('stimDone', {
                player: p
            });
        }
    }
}



function damagePlayer(game, p, damage, dirX, dirY, x, y, extraKb) {
    const net = onlineNet(game);
    if (net && p.index !== net.slot) return;


    const force = knockbackForce(damage, 1) + (extraKb || 0) * bodyMass(100) / U;
    applyHit(game, p, {
        attacker: null,
        damage,
        dirX,
        dirY,
        x,
        y,
        force,
        kind: 'shock'
    });
}

function explode(game, ent, ball, exclude) {
    ball.active = false;

    const players = game.players || [];
    for (const p of players) {
        if (!p || p.dead || p === exclude) continue;
        const dx = p.x - ball.x,
            dy = p.y - ball.y;
        const d = Math.hypot(dx, dy);
        if (d > SHOCK_R + p.radius) continue;
        let nx = d > 1e-6 ? dx / d : 0;
        let ny = d > 1e-6 ? dy / d : -1;
        ny -= 0.35;
        const nl = Math.hypot(nx, ny) || 1;
        nx /= nl;
        ny /= nl;
        damagePlayer(game, p, SHOCK_DMG, nx, ny, ball.x, ball.y, SHOCK_KB);
    }
    if (game.camera && game.camera.addShake) game.camera.addShake(4.2);

    for (const f of ent.fx) {
        if (!f.active) {
            f.active = true;
            f.x = ball.x;
            f.y = ball.y;
            f.t = 0;
            break;
        }
    }
}



export function updateEntities(game) {
    if (!game || !game.map) return;
    const ent = getEntities(game);
    const rdt = (game.time && game.time.realDt) || 0;


    for (const f of ent.fx) {
        if (f.active) {
            f.t += rdt;
            if (f.t > 0.55) f.active = false;
        }
    }

    if (game.state !== 'fighting') return;
    const dt = (game.time && game.time.dt) || 0;
    if (dt <= 0) return;

    ent.fightT += dt;
    const net = onlineNet(game);
    const map = game.map;


    if (ent.clockSkew !== 0) {
        const stepMax = dt * CLOCK_SLEW;
        const s = ent.clockSkew > stepMax ? stepMax : (ent.clockSkew < -stepMax ? -stepMax : ent.clockSkew);
        ent.fightT += s;
        ent.clockSkew -= s;
    }
    if (net && net.slot === 0 && map.hasTimedMechanics) {
        ent.clockSendT += dt;
        if (ent.clockSendT >= CLOCK_SEND_INT) {
            ent.clockSendT = 0;
            net.send({
                k: 'mapclock',
                t: Math.round(ent.fightT * 1000) / 1000,
                r: ent.round
            });
        }
    }


    updateMechanics(game, ent.fightT, dt);


    if (ent.stims.length) updateStims(game, ent, dt, net);

    const players = game.players || [];
    const slabs = map.slabs || [];


    for (const c of ent.cannons) {
        c.angle = cannonAngle(c, ent.fightT);
        if (c.cooldownT > 0) c.cooldownT -= dt;
        if (c.smokeT > 0) c.smokeT -= dt;
    }
    if (ent.cannons.length && game.bullets && game.bullets.length) {
        for (const b of game.bullets) {
            if (b.dead) continue;
            for (const c of ent.cannons) {
                const dx = b.x - c.x,
                    dy = b.y - c.y;
                const rr = TRIGGER_R + (b.size || 14) * 0.5;
                if (dx * dx + dy * dy > rr * rr) continue;
                b.dead = true;
                const ownerIdx = typeof b.owner === 'number' ?
                    b.owner : (b.owner ? b.owner.index : -1);



                if (net && ownerIdx !== net.slot) break;
                if (c.cooldownT > 0) break;
                fireCannon(game, c.id, c.angle);
                if (net) {
                    net.send({
                        k: 'cannonfire',
                        id: c.id,
                        angle: Math.round(c.angle * 1000) / 1000,
                        t: Math.round(ent.fightT * 100) / 100,
                    });
                }
                break;
            }
        }
    }


    const world = map.world || {
        w: 1920,
        h: 1080
    };
    for (const ball of ent.balls) {
        if (!ball.active) continue;
        ball.age += dt;
        if (ball.age > BALL_LIFE) {
            ball.active = false;
            continue;
        }
        ball.px = ball.x;
        ball.py = ball.y;
        ball.vy += BALL_GRAV * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;


        let detonated = false;
        for (const p of players) {
            if (!p || p.dead) continue;
            const dx = p.x - ball.x,
                dy = p.y - ball.y;
            const rad = BALL_R + p.radius;
            const d2 = dx * dx + dy * dy;
            if (d2 > rad * rad) continue;
            const d = Math.sqrt(d2) || 1e-6;
            const nx = dx / d,
                ny = dy / d;
            const approach = (ball.vx - p.vx) * nx + (ball.vy - p.vy) * ny;
            if (approach > HIT_REL_SPEED) {

                const sp = Math.hypot(ball.vx, ball.vy) || 1;
                damagePlayer(game, p, BALL_HIT_DMG,
                    ball.vx / sp, ball.vy / sp - 0.2, ball.x, ball.y, BALL_HIT_KB);
                explode(game, ent, ball, p);
                detonated = true;
                break;
            }

            const pen = rad - d;
            p.x += nx * pen;
            p.y += ny * pen;
            const vn = p.vx * -nx + p.vy * -ny;
            if (vn > 0) {
                p.vx += nx * vn;
                p.vy += ny * vn;
            }
        }
        if (detonated) continue;


        for (const s of slabs) {
            const cx = clamp(ball.x, s.x, s.x + s.w);
            const cy = clamp(ball.y, s.y, s.y + s.h);
            const dx = ball.x - cx,
                dy = ball.y - cy;
            if (dx * dx + dy * dy < BALL_R * BALL_R) {
                explode(game, ent, ball, null);
                detonated = true;
                break;
            }
        }
        if (detonated) continue;


        if (ball.x < -200 || ball.x > world.w + 200 ||
            ball.y < -200 || ball.y > world.h + 200) {
            ball.active = false;
        }
    }
}








export function getBeacon(game) {
    const map = game && game.map;
    const iv = map && map.beaconInterval;
    if (!iv || !game.entities) return null;
    const t = game.entities.fightT;
    if (t < iv) return {
        active: false,
        k: 0
    };
    const phase = t % iv;
    return {
        active: phase <= BEACON_PULSE,
        k: clamp(phase / BEACON_PULSE, 0, 1)
    };
}















const STIM_RGB = '96,236,150';
const STIM_HI = '206,255,224';
const STIM_H = 52;
const STIM_W = 15;
const BOB = 7;
const BOB_HZ = 0.62;


function drawNeedle(ctx, x, y, ang, k, t) {
    const h = STIM_H,
        w = STIM_W;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    const a = 0.25 + 0.75 * k;

    ctx.fillStyle = `rgba(232,238,246,${0.30 * a})`;
    ctx.fillRect(-w / 2, -h / 2, w, h * 0.72);
    ctx.fillStyle = `rgba(${STIM_RGB},${0.92 * a})`;
    ctx.fillRect(-w / 2 + 2, -h / 2 + h * 0.20, w - 4, h * 0.50);

    ctx.fillStyle = `rgba(20,30,26,${0.42 * a})`;
    for (let i = 1; i <= 3; i++) ctx.fillRect(-w / 2 + 2, -h / 2 + h * (0.20 + i * 0.12), w * 0.42, 1.6);

    ctx.fillStyle = `rgba(226,232,240,${0.75 * a})`;
    ctx.fillRect(-2, -h / 2 - h * 0.20, 4, h * 0.22);
    ctx.fillRect(-w * 0.62, -h / 2 - h * 0.24, w * 1.24, 4.5);

    ctx.fillStyle = `rgba(210,218,228,${0.8 * a})`;
    ctx.fillRect(-w * 0.44, -h / 2 + h * 0.72, w * 0.88, 5);
    ctx.fillStyle = `rgba(226,234,244,${0.85 * a})`;
    ctx.fillRect(-1.2, -h / 2 + h * 0.77, 2.4, h * 0.30);
    ctx.fillStyle = `rgba(${STIM_HI},${0.9 * a})`;
    ctx.beginPath();
    ctx.arc(0, h / 2 + h * 0.07, 2.4, 0, TAU);
    ctx.fill();
    ctx.restore();
}

function drawStims(ctx, game, ent) {
    const rt = (game.time && game.time.elapsed) || 0;
    for (const s of ent.stims) {
        const gx = s.x,
            gy = s.y;
        if (s.up) {

            const pop = clamp(s.upT / 0.35, 0, 1);
            const ease = 1 - (1 - pop) * (1 - pop) * (1 - pop);
            const bob = Math.sin(rt * TAU * BOB_HZ + s.i * 2.1) * BOB;
            const cy = gy - STIM_LIFT + bob - (1 - ease) * 90;
            const tilt = Math.sin(rt * TAU * BOB_HZ * 0.5 + s.i) * 0.09 - (1 - ease) * 1.4;


            ctx.globalCompositeOperation = 'lighter';





            const col = ctx.createLinearGradient(gx, gy - 240, gx, gy + 8);
            col.addColorStop(0, `rgba(${STIM_RGB},0)`);
            col.addColorStop(0.62, `rgba(${STIM_RGB},${0.11 * ease})`);
            col.addColorStop(1, `rgba(${STIM_RGB},${0.20 * ease})`);
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(gx - 7, gy - 240);
            ctx.lineTo(gx + 7, gy - 240);
            ctx.lineTo(gx + 48, gy + 8);
            ctx.lineTo(gx - 48, gy + 8);
            ctx.closePath();
            ctx.fill();

            const pool = ctx.createRadialGradient(gx, gy, 0, gx, gy, 66);
            pool.addColorStop(0, `rgba(${STIM_RGB},${0.22 * ease})`);
            pool.addColorStop(1, `rgba(${STIM_RGB},0)`);
            ctx.fillStyle = pool;
            ctx.beginPath();
            ctx.ellipse(gx, gy, 66, 22, 0, 0, TAU);
            ctx.fill();


            const br = 1 + Math.sin(rt * 2.35 + s.i * 1.7) * 0.10;
            ctx.fillStyle = `rgba(${STIM_RGB},${0.13 * ease})`;
            ctx.beginPath();
            ctx.arc(gx, cy, 40 * br * ease, 0, TAU);
            ctx.fill();
            ctx.globalCompositeOperation = 'source-over';



            const lift = (bob + BOB) / (BOB * 2);
            ctx.fillStyle = `rgba(12,16,14,${(0.26 - lift * 0.10) * ease})`;
            ctx.beginPath();
            ctx.ellipse(gx, gy - 3, (26 - lift * 6) * ease, (7 - lift * 1.6) * ease, 0, 0, TAU);
            ctx.fill();

            drawNeedle(ctx, gx, cy, tilt, ease, rt);



            const gp = (rt * 0.385 + s.i * 0.37) % 1;
            if (gp < 0.42 && ease > 0.9) {
                const gk = Math.sin((gp / 0.42) * Math.PI);
                ctx.save();
                ctx.translate(gx, cy);
                ctx.rotate(tilt);
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = `rgba(255,255,255,${0.5 * gk})`;
                ctx.fillRect(-STIM_W / 2, -STIM_H / 2 + STIM_H * 0.72 * (gp / 0.42), STIM_W, 5);
                ctx.restore();
                ctx.globalCompositeOperation = 'source-over';
            }
        } else {



            const wait = Math.max(0.001, s.readyAt - (s.takeT >= 0 ? s.takeT : 0));
            const k = clamp(1 - Math.max(0, s.readyAt - ent.fightT) / wait, 0, 1);
            ctx.globalAlpha = 0.30;
            drawNeedle(ctx, s.x, s.y - STIM_LIFT, 0, 0, rt);
            ctx.globalAlpha = 1;
            const rr = 34;
            const cy = s.y - STIM_LIFT;
            ctx.strokeStyle = 'rgba(120,140,130,0.30)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(s.x, cy, rr, 0, TAU);
            ctx.stroke();
            ctx.strokeStyle = `rgba(${STIM_RGB},${0.45 + 0.40 * k})`;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(s.x, cy, rr, -Math.PI / 2, -Math.PI / 2 + TAU * k);
            ctx.stroke();


            const left = Math.max(0, s.readyAt - ent.fightT);
            if (left < 1) {
                const f = 1 - left;
                ctx.globalCompositeOperation = 'lighter';
                ctx.strokeStyle = `rgba(${STIM_HI},${0.55 * f * f})`;
                ctx.lineWidth = 2 + f * 3;
                ctx.beginPath();
                ctx.arc(s.x, cy, rr + f * 10, 0, TAU);
                ctx.stroke();
                ctx.globalCompositeOperation = 'source-over';
            }
        }
    }
}






function drawStimCollars(ctx, game) {
    for (const p of (game.players || [])) {
        if (!p || p.dead || p.hidden || !(p.stimAnimT > 0)) continue;
        const r = p.radius || 54;
        const k = clamp(p.stimK || 0, 0, 1);



        const rr = r * (1.75 - 0.70 * k);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(${STIM_RGB},${0.30 + 0.35 * k})`;
        ctx.lineWidth = 4 + k * 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rr, 0, TAU);
        ctx.stroke();

        for (let i = 0; i < STIM_TICKS; i++) {
            const a = -Math.PI / 2 + (i - (STIM_TICKS - 1) / 2) * 0.42;
            const px = p.x + Math.cos(a) * rr,
                py = p.y + Math.sin(a) * rr;
            const on = i < (p.stimN | 0);
            ctx.fillStyle = on ? `rgba(${STIM_HI},0.95)` : `rgba(${STIM_RGB},0.35)`;
            ctx.beginPath();
            ctx.arc(px, py, on ? 6 : 4, 0, TAU);
            ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
    }
}



export function drawEntities(ctx, game) {

    if (game.map && game.map.movers) {
        try {
            drawMechanics(ctx, game);
        } catch (e) {}
    }
    const ent = game.entities;
    if (!ent) return;


    if (ent.stims.length) drawStims(ctx, game, ent);


    for (const c of ent.cannons) {
        const ready = c.cooldownT <= 0;

        ctx.fillStyle = '#3a3a44';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 34, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#2a2a32';
        ctx.fillRect(c.x - 40, c.y + 18, 80, 22);

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.angle);
        ctx.fillStyle = ready ? '#565662' : '#3f3f49';
        ctx.fillRect(0, -14, MUZZLE, 28);
        ctx.fillStyle = ready ? '#6a6a78' : '#4a4a55';
        ctx.fillRect(MUZZLE - 12, -17, 12, 34);
        ctx.restore();

        ctx.fillStyle = ready ? 'rgba(255,210,104,0.95)' : 'rgba(120,120,130,0.5)';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 10, 0, TAU);
        ctx.fill();
        if (ready) {
            ctx.strokeStyle = 'rgba(255,210,104,0.30)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(c.x, c.y, TRIGGER_R, 0, TAU);
            ctx.stroke();
        }

        if (c.smokeT > 0) {
            const k = 1 - c.smokeT / 0.9;
            const mx = c.x + Math.cos(c.angle) * MUZZLE;
            const my = c.y + Math.sin(c.angle) * MUZZLE;
            ctx.fillStyle = `rgba(190,190,200,${0.35 * (1 - k)})`;
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.arc(mx + Math.cos(c.angle) * i * 26 * k,
                    my + Math.sin(c.angle) * i * 26 * k - k * 30,
                    10 + k * (16 + i * 8), 0, TAU);
                ctx.fill();
            }
        }
    }


    for (const b of ent.balls) {
        if (!b.active) continue;
        ctx.fillStyle = 'rgba(255,170,80,0.12)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, BALL_R * 1.45, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#23232b';
        ctx.beginPath();
        ctx.arc(b.x, b.y, BALL_R, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.beginPath();
        ctx.arc(b.x - BALL_R * 0.3, b.y - BALL_R * 0.34, BALL_R * 0.5, 0, TAU);
        ctx.fill();
    }


    for (const f of ent.fx) {
        if (!f.active) continue;
        const k = clamp(f.t / 0.55, 0, 1);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(255,190,110,${0.85 * (1 - k)})`;
        ctx.lineWidth = 10 * (1 - k) + 2;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 30 + k * SHOCK_R, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,240,200,${0.5 * (1 - k) * (1 - k)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 26 + k * 40, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }



    drawStimCollars(ctx, game);
}





export function drawBeacon(ctx, game) {
    const bc = getBeacon(game);
    if (!bc || !bc.active) return;
    const players = game.players || [];
    const k = bc.k;
    for (const p of players) {
        if (!p || p.dead) continue;
        const r = 40 + k * 240;
        const a = (1 - k);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(255,210,104,${0.8 * a})`;
        ctx.lineWidth = 5 * a + 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${0.5 * a})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.7, 0, TAU);
        ctx.stroke();

        const my = p.y - (p.radius || 54) * 2 - 26;
        ctx.fillStyle = `rgba(255,210,104,${0.95 * a})`;
        ctx.beginPath();
        ctx.moveTo(p.x, my - 14);
        ctx.lineTo(p.x + 11, my);
        ctx.lineTo(p.x, my + 14);
        ctx.lineTo(p.x - 11, my);
        ctx.closePath();
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }
}
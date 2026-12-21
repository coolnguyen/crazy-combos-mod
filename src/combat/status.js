/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


















import {
    clamp
} from '../shared.js';
import {
    U,
    SLOW_NORMAL_DECAY,
    SLOW_NORMAL_MAX,
    SLOW_FAST_DECAY,
    SLOW_FAST_MAX,
    SLOW_CAP,
    MIN_MASS,
    isBlocking,
    ownsPlayer,
    realDt,
    pushPlayer,
} from './rounds.js';
import {
    scaleHp
} from './stats.js';
import {
    breakCombo,
    noteComboHit
} from './combo.js';
import {
    godInvincible
} from '../game/godstate.js';

export const DECAY_SECONDS = 4;
export const DECAY_INTERVAL = 0.25;
export const PHOENIX_HIDE = 2.6;
export const DAZZLE_PULSE = 0.35;
export const DAZZLE_STUN = 0.1;
export const THRUSTER_TIME = 4.6;
export const THRUSTER_FORCE = 5250;

export const BRAWLER_TIME = 3;
export const BRAWLER_MUL = 3;
export const PRISTINE_MUL = 5;
export const PRISTINE_SIZE = 0.85;
export const PRISTINE_LINE = 0.9;
export const TOB_TIME = 3;
export const TOB_MOVE = 1.5;
export const TOB_JUMP = 1.25;
const MAX_DOTS = 48;
const MAX_THRUSTERS = 8;
const BLOCK_WINDOW = 0.3;




export function effectiveSlow(p) {
    const n = p.slowN > 0 ? p.slowN : 0;
    const f = p.slowF > 0 ? p.slowF : 0;
    return Math.min(SLOW_CAP, n > f ? n : f);
}



export function applySlow(p, amount, fast) {
    if (!p || !(amount > 0) || isBlocking(p)) return;
    const cur = effectiveSlow(p);
    if (fast) p.slowF = Math.min(SLOW_FAST_MAX, Math.max(p.slowF || 0, amount));
    else p.slowN = Math.min(SLOW_NORMAL_MAX, Math.max(p.slowN || 0, amount));
    const cut = clamp(amount - cur, 0, 1);
    p.vx *= 1 - cut;
    p.vy *= 1 - cut;
}


export function addNormalSlow(p, amount, cap) {
    if (!p || isBlocking(p)) return;
    const n = p.slowN > 0 ? p.slowN : 0;
    if (n < cap) p.slowN = Math.min(cap, n + amount);
}


export function applyStun(p, dur) {
    if (!p || !(dur > 0) || isBlocking(p)) return;
    if (!(p.freezeT >= dur)) p.freezeT = dur;
    if (!(p.stunT >= dur)) p.stunT = dur;
    p.vx = 0;
    p.vy = 0;
}


export function statusMoveMul(p) {
    let m = 1 - effectiveSlow(p);
    if (p.tobT > 0) m *= TOB_MOVE;
    return m;
}


export function statusJumpMul(p) {
    let m = 1 - effectiveSlow(p);
    if (p.tobT > 0) m *= TOB_JUMP;
    return m;
}



const dotPool = [];


export function addDot(p, attacker, total, dur, interval, nonLethal) {
    if (!p || !(total > 0) || !(dur > 0) || !(interval > 0)) return;
    if (!p.dots) p.dots = [];
    if (p.dots.length >= MAX_DOTS) return;
    const ticks = Math.max(1, Math.ceil(dur / interval - 1e-6));
    const e = dotPool.length ? dotPool.pop() : {};
    e.attacker = attacker || null;
    e.per = total / ticks;
    e.interval = interval;
    e.t = 0;
    e.left = ticks;
    e.nl = !!nonLethal;
    p.dots.push(e);
}

function clearDots(p) {
    if (!p.dots) {
        p.dots = [];
        return;
    }
    for (let i = 0; i < p.dots.length; i++) {
        p.dots[i].attacker = null;
        dotPool.push(p.dots[i]);
    }
    p.dots.length = 0;
}




export function attachDazzle(p, scale) {
    if (!p || !(scale > 0)) return;
    const dz = p.dz || (p.dz = {
        on: false,
        life: 0,
        pulse: 0,
        skip: 0,
        scale: 0
    });
    if (dz.on) {
        dz.life = 2 * dz.scale;
        return;
    }
    dz.on = true;
    dz.scale = scale;
    dz.life = 2 * scale;
    dz.pulse = 0;
    dz.skip = 1;
}

export function attachThruster(p, scale, dx, dy) {
    if (!p || !(scale > 0)) return;
    if (!p.thrusters) p.thrusters = [];
    const ts = p.thrusters;
    let slot = null;
    for (let i = 0; i < ts.length; i++)
        if (!ts[i].on) {
            slot = ts[i];
            break;
        }
    if (!slot) {
        if (ts.length < MAX_THRUSTERS) {
            slot = {};
            ts.push(slot);
        } else {
            slot = ts[0];
            for (let i = 1; i < ts.length; i++)
                if (ts[i].t < slot.t) slot = ts[i];
        }
    }
    const l = Math.hypot(dx, dy) || 1;
    slot.on = true;
    slot.t = THRUSTER_TIME;
    slot.force = THRUSTER_FORCE * Math.pow(scale, 1.5);
    slot.dx = dx / l;
    slot.dy = dy / l;
}

function clearEffects(p) {
    clearDots(p);
    if (p.dz) p.dz.on = false;
    if (p.thrusters)
        for (let i = 0; i < p.thrusters.length; i++) p.thrusters[i].on = false;
    p.slowN = 0;
    p.slowF = 0;
    p.freezeT = 0;
    p.stunT = 0;
}




export function absorb(p, amount) {
    if (amount > 0) p.hp -= amount;
}




export const OVERHEAL_CAP = 0.5;
export const OVERHEAL_GRACE = 3;
export const OVERHEAL_DRAIN = 0.1;


export function heal(p, amount) {
    if (!p || p.dead || p.hidden || !(amount > 0)) return;
    const room = p.maxHp - p.hp;
    const used = amount < room ? amount : (room > 0 ? room : 0);
    if (used > 0) p.hp += used;
    const over = amount - used;
    const st = p.stats;
    if (over > 0 && st && st.overheal > 0) {
        const cap = p.maxHp * OVERHEAL_CAP;
        const have = p.shieldHp > 0 ? p.shieldHp : 0;
        p.shieldHp = Math.min(cap, have + over);
        p.shieldT = OVERHEAL_GRACE;
    }
}













export function dealDamage(game, p, attacker, amount, opts) {
    if (!p || p.dead || p.hidden || !(amount > 0)) return;
    if (godInvincible(game, p)) return;



    breakCombo(game, p);
    const o = opts || NO_OPTS;
    const st = p.stats;
    if (!o.tick && st && st.decay > 0) {
        addDot(p, attacker, amount, DECAY_SECONDS * st.decay, DECAY_INTERVAL, o.nonLethal);
        return;
    }
    if (p.invulnT > 0) return;
    amount = scaleIncoming(p, attacker, amount);



    let toHp = amount;
    if (p.shieldHp > 0) {
        const eaten = toHp < p.shieldHp ? toHp : p.shieldHp;
        p.shieldHp -= eaten;
        toHp -= eaten;
        p.shieldT = 0;
    }
    const before = p.hp;
    p.hp -= toHp;
    if (o.nonLethal && p.hp < 1) p.hp = Math.min(before, 1);
    const self = !!attacker && attacker === p;
    if (attacker && !self && attacker.stats && attacker.stats.lifesteal > 0) {
        heal(attacker, amount * attacker.stats.lifesteal);
    }
    if (attacker) onDealt(game, attacker, self);
    if (game && game.events) {
        game.events.emit('dealt', {
            attacker: attacker || null,
            target: p,
            damage: amount,
            self
        });
    }
    if (!o.deferDeath) checkDeath(game, p, attacker, o.cause || 'bullet', amount, 0, 0, -0.4);
}
const NO_OPTS = {};









export const SHATTER_PER_COPY = 0.5;

function scaleIncoming(p, attacker, amount) {
    const st = p.stats;
    if (st && st.damageTakenMul > 0 && st.damageTakenMul !== 1) amount *= st.damageTakenMul;
    const as = attacker && attacker !== p ? attacker.stats : null;
    if (as && as.shatter > 0 && effectiveSlow(p) > 0) {
        amount *= 1 + SHATTER_PER_COPY * as.shatter;
    }
    return amount;
}


export function checkDeath(game, p, attacker, cause, damage, kb, dirX, dirY) {
    if (godInvincible(game, p)) return false;
    if (p.dead || p.hidden || !(p.hp < 0)) return false;
    return resolveDeath(game, p, attacker, cause, damage, kb, dirX, dirY);
}


function onDealt(game, a, self) {
    const s = a.stats;
    if (!s || a.dead) return;


    if (s.scavenger && a.gun) {
        const g = a.gun;
        g.ammo = s.ammo;
        if (g.reloading) {
            g.reloading = false;
            g.reloadT = 0;
            g.reloadP = 1;
            g.rlPrev = false;
            if (game && game.events) {
                game.events.emit('reloadEnd', {
                    player: a
                });
                game.events.emit('reloadDone', {
                    player: a
                });
            }
        }
    }
    if (self) return;
    if (s.tasteOfBlood > 0) a.tobT = TOB_TIME;
    if (s.brawler > 0 && hpAuthority(game, a)) {
        if (!a.brawlerOn) {
            a.brawlerF = Math.pow(BRAWLER_MUL, s.brawler);
            scaleHp(a, a.brawlerF);
            a.brawlerOn = true;
        }
        a.brawlerT = BRAWLER_TIME;
    }
}



export function hpAuthority(game, p) {
    return ownsPlayer(game, p) || !p.netMaxHp;
}

function endBrawler(p) {
    if (!p.brawlerOn) return;
    scaleHp(p, 1 / (p.brawlerF || BRAWLER_MUL));
    p.brawlerOn = false;
    p.brawlerT = 0;
}




export function resolveDeath(game, p, attacker, cause, damage, kb, dirX, dirY) {
    if (p.dead || p.hidden) return false;
    if (p.stats && p.reviveLeft > 0) {


        if (game && game.holdDeath && game.holdDeath(p, attacker, true)) return false;
        startPhoenix(game, p);
        return false;
    }




    if (game && game.holdDeath && game.holdDeath(p, attacker)) return false;
    p.hp = 0;
    p.dead = true;
    clearEffects(p);
    if (game && game.events) {
        game.events.emit('kill', {
            target: p,
            attacker: attacker || null,
            cause,
            damage: damage || 0,
            kb: kb || 0,
            dirX: dirX || 0,
            dirY: dirY || 0,
        });
    }
    return true;
}


export function tryRevive(game, p) {
    if (!p || !p.stats || !(p.reviveLeft > 0) || p.dead || p.hidden) return false;
    startPhoenix(game, p);
    return true;
}

function startPhoenix(game, p) {
    p.reviveLeft--;
    p.hidden = true;
    p.phoenixT = PHOENIX_HIDE;
    p.hp = 0;
    p.vx = 0;
    p.vy = 0;
    clearEffects(p);
    endBrawler(p);
    p.tobT = 0;
    if (game && game.events) game.events.emit('phoenixHide', {
        player: p
    });
}

function finishPhoenix(game, p) {
    p.hidden = false;
    p.phoenixT = 0;
    clearEffects(p);
    p.tobT = 0;
    p.hp = p.maxHp;
    const s = p.stats;


    p.invulnT = s && s.invulnOnRevive > 0 ? s.invulnOnRevive : 0;
    if (p.gun && s) {
        p.gun.ammo = s.ammo;
        p.gun.reloading = false;
        p.gun.reloadT = 0;
        p.gun.rlPrev = false;
    }

    const b = p.block || (p.block = {});
    b.active = true;
    b.activeT = BLOCK_WINDOW;
    b.sinceBlock = 0;
    b.raiseNext = false;
    if (!(b.cooldownT >= 0)) b.cooldownT = 0;
    if (game && game.events) {
        game.events.emit('block', {
            player: p,
            forced: true
        });
        game.events.emit('revive', {
            player: p
        });
    }
}


export function killSelf(p, game, cause = 'bullet') {
    if (!p || p.dead || p.hidden) return;
    p.hp = -1;
    resolveDeath(game, p, null, cause, 0, 0, 0, -0.4);
}


export function forceHidden(game, p) {
    if (!p || p.dead || p.hidden) return;
    if (p.reviveLeft > 0) startPhoenix(game, p);
    else {
        p.hidden = true;
        p.phoenixT = PHOENIX_HIDE;
        p.hp = 0;
        clearEffects(p);
    }
}




export function updateStatus(game) {
    const dt = game.time.dt;
    const rdt = realDt(game);
    const players = game.players;
    if (!players) return;
    for (let pi = 0; pi < players.length; pi++) {
        const p = players[pi];
        if (!p) continue;

        if (p.hidden) {
            p.phoenixT -= rdt;
            if (p.phoenixT <= 0 && !p.dead) finishPhoenix(game, p);
            continue;
        }
        if (p.dead) continue;
        if (!(dt > 0)) continue;

        if (p.slowN > 0) p.slowN = Math.max(0, p.slowN - SLOW_NORMAL_DECAY * dt);
        if (p.slowF > 0) p.slowF = Math.max(0, p.slowF - SLOW_FAST_DECAY * dt);
        if (p.tobT > 0) p.tobT = Math.max(0, p.tobT - dt);
        if (p.invulnT > 0) p.invulnT = Math.max(0, p.invulnT - dt);
        if (p.knockT > 0) {
            p.knockT -= dt;
            if (p.knockT <= 0) {
                p.knockT = 0;
                p.knockBy = null;
            }
        }
        if (p.shieldHp > 0) {
            if (p.shieldT > 0) p.shieldT = Math.max(0, p.shieldT - dt);
            else p.shieldHp = Math.max(0, p.shieldHp - p.maxHp * OVERHEAL_DRAIN * dt);
        }
        if (p.cloudImmT > 0) p.cloudImmT -= dt;


        if (p.brawlerOn) {
            p.brawlerT -= dt;
            if (p.brawlerT <= 0 && hpAuthority(game, p)) endBrawler(p);
        }

        const s = p.stats;
        if (s && s.pristine > 0 && hpAuthority(game, p)) {
            const healthy = p.hp >= PRISTINE_LINE * p.maxHp;
            if (healthy && !p.pristineOn) {
                p.pristineF = Math.pow(PRISTINE_MUL, s.pristine);
                p.pristineS = Math.pow(PRISTINE_SIZE, s.pristine);
                scaleHp(p, p.pristineF, p.pristineS);
                p.pristineOn = true;
            } else if (!healthy && p.pristineOn) {
                scaleHp(p, 1 / p.pristineF, 1 / p.pristineS);
                p.pristineOn = false;
            }
        }


        const dz = p.dz;
        if (dz && dz.on) {
            dz.life -= dt;
            if (dz.life <= 0) dz.on = false;
            else if (dz.skip > 0) dz.skip--;
            else {
                dz.pulse -= rdt;
                if (dz.pulse <= 0) {
                    dz.pulse += DAZZLE_PULSE;
                    if (dz.pulse < 0) dz.pulse = 0;
                    applyStun(p, DAZZLE_STUN);
                }
            }
        }



        const ts = p.thrusters;
        if (ts && ts.length) {
            const push = !isBlocking(p) && !(p.freezeT > 0);
            const inv = U / Math.max(p.mass || 0, MIN_MASS);
            for (let i = 0; i < ts.length; i++) {
                const th = ts[i];
                if (!th.on) continue;
                th.t -= dt;
                if (th.t <= 0) {
                    th.on = false;
                    continue;
                }
                if (push) pushPlayer(p, th.dx * th.force * inv * dt, th.dy * th.force * inv * dt);
            }
        }



        const q = p.dots;
        if (q && q.length) {
            let w = 0;
            for (let i = 0; i < q.length; i++) {
                const e = q[i];
                e.t -= dt;
                while (e.t <= 0 && e.left > 0 && !p.dead && !p.hidden) {
                    e.left--;
                    e.t += e.interval;
                    if (!isBlocking(p)) {



                        const a = e.attacker;
                        const combo = a && a !== p && !a.dead ? noteComboHit(game, a, e.per, p.x, p.y) : 0;
                        dealDamage(game, p, a, e.per, {
                            tick: true,
                            nonLethal: e.nl,
                            cause: 'poison'
                        });
                        if (game && game.events) {
                            game.events.emit('dotTick', {
                                target: p,
                                attacker: a || null,
                                damage: e.per,
                                combo,
                                x: p.x,
                                y: p.y
                            });
                        }
                    }
                }
                if (p.dead || p.hidden) {
                    w = 0;
                    break;
                }
                if (e.left > 0) q[w++] = e;
                else {
                    e.attacker = null;
                    dotPool.push(e);
                }
            }
            if (!p.dead && !p.hidden) q.length = w;
        }
    }
}


export function resetStatus(p) {
    clearEffects(p);
    p.tobT = 0;
    p.brawlerOn = false;
    p.brawlerT = 0;
    p.brawlerF = 1;
    p.pristineOn = false;
    p.pristineF = 1;
    p.pristineS = 1;
    p.hidden = false;
    p.phoenixT = 0;
    p.cloudImmT = 0;
    p.cloudImmDmg = 0;
    p.invulnT = 0;
    p.knockT = 0;
    p.knockBy = null;
    p.shieldHp = 0;
    p.shieldT = 0;
}
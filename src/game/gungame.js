/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */























import {
    ggLoadout,
    GG_KILLS,
    GG_RESPAWN,
    GG_SHIELD,
    GG_TIME_LIMIT,
    isGunGame
} from './ltm.js';
import {
    respawnPlayer
} from '../core/player.js';
import {
    rebuildCards
} from '../combat/stats.js';
import {
    getSpawns
} from './maps.js';
import {
    contentLevel,
    capPool
} from './update.js';

export {
    isGunGame
};

function netOf(game) {
    return (game && game.online && game.net && game.net.playing) ? game.net : null;
}


function allowedCards(game) {
    try {
        return capPool(null, contentLevel(game));
    } catch (e) {
        return null;
    }
}


export function ggLevelOf(kills) {
    let n = 0;
    for (const k of kills || []) n += Math.max(0, k | 0);
    return n;
}







export function ggApplyLevels(game, kills, force = false) {
    if (!game || !Array.isArray(game.players)) return;
    const seed = game.seed >>> 0;
    const allowed = allowedCards(game);
    const lv = ggLevelOf(kills);
    const shared = ggLoadout(seed, 0, lv, allowed);
    for (let i = 0; i < game.players.length; i++) {
        const p = game.players[i];
        if (!p) continue;
        if (!force && p.ggLevel === lv && p.stats) continue;
        const out = {
            gear: { ...shared.gear
            },
            cards: shared.cards.slice()
        };
        const moved = p.ggLevel !== lv;
        p.gear = out.gear;




        const share = p.ggLevel >= 0 && p.maxHp > 0 && !p.dead ? p.hp / p.maxHp : 1;
        p.ggLevel = lv;
        try {
            rebuildCards(p, out.cards);
        } catch (e) {}
        if (share < 1 && p.maxHp > 0) p.hp = Math.max(1, p.maxHp * share);
        if (moved && game.events) game.events.emit('ggLevel', {
            player: p,
            level: lv,
            gear: out.gear,
            cards: out.cards.slice()
        });
    }
}


export function ggReset(m, game) {
    const n = Math.max(2, (game.players || []).length);
    m.points = new Array(n).fill(0);
    m.ggT = 0;
    for (const p of game.players || [])
        if (p) {
            p.ggLevel = -1;
            p.ggDeadT = 0;
            p.ggWasDead = false;
        }
    ggApplyLevels(game, m.points, true);
}






export function ggOnKill(m, e) {
    const game = m.game;
    if (m.state !== 'fighting' || m.isTransitioning) return null;
    const target = e && e.target;
    let a = e && e.attacker;

    if (!a && target && target.knockBy && target.knockT > 0) a = target.knockBy;
    if (!a || a === target || typeof a.index !== 'number') {

        const rivals = (game.players || []).filter((p) => p && p !== target && !p.vacant);
        a = rivals.length === 1 ? rivals[0] : null;
    }
    if (!a || typeof a.index !== 'number') return null;
    const s = a.index | 0;
    if (!Array.isArray(m.points) || s < 0) return null;
    while (m.points.length <= s) m.points.push(0);
    m.points[s] = (m.points[s] | 0) + 1;
    m.lastKillWinner = s;
    ggApplyLevels(game, m.points);
    return m.points[s] >= killsToWin(m) ? 'end' : 'kill';
}


export function killsToWin(m) {
    const k = m && m.meta ? (m.meta.kills | 0) : 0;
    return k >= 1 && k <= 50 ? k : GG_KILLS;
}


export function ggLeader(m) {
    let best = 0;
    for (let s = 1; s < m.points.length; s++)
        if ((m.points[s] | 0) > (m.points[best] | 0)) best = s;
    return best;
}





export function ggTick(m, game, rdt, master) {
    const net = netOf(game);
    const mine = net ? net.slot : 0;
    const players = game.players || [];
    const gone = (net && net.departed) || {};
    for (const p of players) {
        if (!p) continue;
        if (p.dead) {
            p.ggWasDead = true;
            continue;
        }
        if (p.ggWasDead) {
            p.ggWasDead = false;
            p.invulnT = Math.max(p.invulnT || 0, GG_SHIELD);
        }
    }
    const me = players[mine];
    if (me && me.dead && !gone[mine] && !me.vacant) {
        me.ggDeadT = (me.ggDeadT || 0) + rdt;
        if (me.ggDeadT >= GG_RESPAWN) {
            me.ggDeadT = 0;
            const sp = ggSpawn(game, mine);
            try {
                respawnPlayer(me, sp);
            } catch (e) {
                return null;
            }
            if (net && net.sandboxRespawn) net.sandboxRespawn(sp);
        }
    }

    if (!net) {
        for (const p of players) {
            if (!p || !p.dead || p === me) continue;
            p.ggDeadT = (p.ggDeadT || 0) + rdt;
            if (p.ggDeadT >= GG_RESPAWN) {
                p.ggDeadT = 0;
                try {
                    respawnPlayer(p, ggSpawn(game, p.index));
                } catch (e) {}
            }
        }
    }
    if (!master) return null;
    m.ggT = (m.ggT || 0) + rdt;
    return m.ggT >= GG_TIME_LIMIT ? 'timeup' : null;
}






export function ggSpawn(game, slot) {
    let spawns = null;


    try {
        spawns = getSpawns(game.map, 6, {
            ffa: true
        });
    } catch (e) {
        spawns = null;
    }
    if (!spawns || !spawns.length) spawns = (game.map && game.map.spawns) || [{
        x: 960,
        y: 700
    }];
    const foes = (game.players || []).filter((p) => p && p.index !== slot && !p.dead && !p.vacant);
    if (!foes.length) return spawns[slot % spawns.length];
    let best = spawns[0],
        bestD = -1;
    for (const sp of spawns) {
        let near = Infinity;
        for (const f of foes) near = Math.min(near, Math.hypot(f.x - sp.x, f.y - sp.y));
        if (near > bestD) {
            bestD = near;
            best = sp;
        }
    }
    return best;
}
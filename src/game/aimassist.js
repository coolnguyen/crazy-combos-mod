/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









































import {
    solveAim
} from '../combat/aim.js';
import {
    targetable,
    losClear
} from '../combat/rounds.js';
import {
    clamp
} from '../shared.js';
import {
    isTouch
} from './device.js';
import {
    aimAssistCone
} from './intro.js';
import {
    aimHelp,
    DEFAULT_GUN
} from '../combat/guns.js';



































export const PAD_ASSIST = {
    CONE: 12 * Math.PI / 180,
    PULL: 0.55,
    NEAR: 1000,
    FAR: 2400,
    STICK_ON: 0.25,
};
export const TOUCH_ASSIST = {
    CONE: 26 * Math.PI / 180,
    PULL: 0.8,
    NEAR: 900,
    FAR: 2400,
};
const MAX_PULL = 0.85;
const MAX_CONE = 30 * Math.PI / 180;


export function gunHelp(p) {
    return aimHelp((p && p.gear && p.gear.g) || DEFAULT_GUN);
}


function solvedDir(me, p) {
    let a = null;
    try {
        a = solveAim(me.stats, me.x, me.y, p.x, p.y);
    } catch (e) {
        a = null;
    }
    return a && Number.isFinite(a.x) && Number.isFinite(a.y) ? a : null;
}


function canSee(game, i) {
    const map = game.map;
    if (!map || !map.occlusion) return true;
    const occl = game.occl;
    return !!(occl && occl.active && occl.playerVisible && occl.playerVisible[i] === true);
}









export function applyMatchAimAssist(game) {
    const bent = introAssist(game);

    if (!bent) {
        try {
            applyPadAimAssist(game);
        } catch (e) {}
    }
    return bent;
}

function introAssist(game) {
    if (!game || !game.online || game.state !== 'fighting') return false;
    const net = game.net;
    if (!net || !net.playing || !(net.slot >= 0)) return false;
    const cone = aimAssistCone(game);
    if (!(cone > 0)) return false;
    if (isTouch()) return false;
    if (game.pauseMenu && game.pauseMenu.active) return false;

    const slot = net.slot;
    const inp = game.input && game.input.players && game.input.players[slot];
    if (!inp || !(inp.shootPressed || inp.shootHeld)) return false;
    const P = game.players || [];
    const me = P[slot];
    if (!me || me.dead || me.hidden || !me.stats) return false;
    if ((me.stats.remote | 0) > 0) return false;

    const n = Math.hypot(inp.aimX || 0, inp.aimY || 0);
    if (!(n > 1e-6)) return false;
    const ax = inp.aimX / n,
        ay = inp.aimY / n;

    let best = null,
        bestOff = cone;
    for (let i = 0; i < P.length; i++) {
        const foe = P[i];
        if (i === slot || !targetable(foe) || !canSee(game, i)) continue;
        const a = solvedDir(me, foe);
        if (!a) continue;
        const off = Math.acos(clamp(ax * a.x + ay * a.y, -1, 1));
        if (off <= bestOff) {
            bestOff = off;
            best = a;
        }
    }
    if (!best) return false;
    inp.aimX = best.x;
    inp.aimY = best.y;
    inp.aimPt = false;
    return true;
}



const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));


function rangeWeight(d, A) {
    const {
        NEAR,
        FAR
    } = A;
    if (d <= NEAR) return 1;
    if (d >= FAR) return 0;
    const u = 1 - (d - NEAR) / (FAR - NEAR);
    return u * u * (3 - 2 * u);
}


function sameTeam(game, a, b) {
    const net = game.net;
    const meta = game.online && net && net.matchMeta;
    if (!meta || meta.mode !== 'teams') return false;
    const team = (i) => {
        const mem = net.members ? net.members.find((x) => (x.slot | 0) === i) : null;
        const p = (game.players || [])[i];
        return mem ? (mem.team | 0) : p ? (p.team | 0) : -1;
    };
    return team(a) === team(b);
}








export function assistAngle(aim, arcs, A = PAD_ASSIST, help = 1) {
    const cone = Math.min(MAX_CONE, A.CONE * help);
    const pull = Math.min(MAX_PULL, A.PULL * help);
    let best = null,
        bestOff = cone;
    for (const a of arcs) {
        const off = wrapPi(a.ang - aim);
        if (Math.abs(off) < bestOff && a.w > 0) {
            bestOff = Math.abs(off);
            best = {
                off,
                w: a.w
            };
        }
    }
    if (!best) return aim;
    const u = best.off / cone;
    const k = pull * best.w * (1 - u * u) * (1 - u * u);
    return aim + best.off * k;
}


export function padAssistAngle(aim, arcs, help = 1) {
    return assistAngle(aim, arcs, PAD_ASSIST, help);
}






export function foeArcs(game, i, A) {
    const P = game.players || [];
    const me = P[i];
    const net = game.net;
    const online = !!(game.online && net && net.playing && net.slot >= 0);
    const arcs = [];
    if (!me || !me.stats) return arcs;
    for (let j = 0; j < P.length; j++) {
        const foe = P[j];
        if (j === i || !targetable(foe)) continue;
        if (online && !canSee(game, j)) continue;
        if (sameTeam(game, i, j)) continue;
        if (!losClear(game, me.x, me.y, foe.x, foe.y)) continue;
        const w = rangeWeight(Math.hypot(foe.x - me.x, foe.y - me.y), A);
        if (!(w > 0)) continue;
        const a = solvedDir(me, foe);
        if (a) arcs.push({
            ang: Math.atan2(a.y, a.x),
            w
        });
    }
    return arcs;
}







export function touchAssistDir(game, i, dir) {
    const P = game && game.players;
    const me = P && P[i];
    if (!me || me.dead || me.hidden || !me.stats) return dir;
    let arcs;
    const tut = game.state === 'tutorial' && game.tutorial && game.tutorial.aimTarget;
    if (tut) {
        const foe = tut(dir);
        const a = foe && !foe.dead ? solvedDir(me, foe) : null;
        arcs = a ? [{
            ang: Math.atan2(a.y, a.x),
            w: 1
        }] : [];
    } else {
        arcs = foeArcs(game, i, TOUCH_ASSIST);
    }
    const aim = Math.atan2(dir.y, dir.x);
    const out = assistAngle(aim, arcs, TOUCH_ASSIST, gunHelp(me));
    return out === aim ? dir : {
        x: Math.cos(out),
        y: Math.sin(out)
    };
}






export function applyPadAimAssist(game) {
    if (!game || game.state !== 'fighting') return 0;
    const inp = game.input;
    const modes = inp && inp.aimMode;
    if (!modes || !inp.players) return 0;
    if (isTouch()) return 0;
    if (game.pauseMenu && game.pauseMenu.active) return 0;
    const P = game.players || [];
    const net = game.net;
    const online = !!(game.online && net && net.playing && net.slot >= 0);
    const seats = online ? [net.slot] : [0, 1];
    let n = 0;
    for (const i of seats) {
        if (modes[i] !== 'stick') continue;
        const s = inp.players[i];
        const me = P[i];
        if (!s || !me || me.dead || me.hidden || !me.stats) continue;
        if (!((s.aimMag || 0) > PAD_ASSIST.STICK_ON)) continue;
        if ((me.stats.remote | 0) > 0) continue;
        const len = Math.hypot(s.aimX || 0, s.aimY || 0);
        if (!(len > 1e-6)) continue;
        const aim = Math.atan2(s.aimY / len, s.aimX / len);
        const out = assistAngle(aim, foeArcs(game, i, PAD_ASSIST), PAD_ASSIST, gunHelp(me));
        if (out === aim) continue;
        s.aimX = Math.cos(out);
        s.aimY = Math.sin(out);
        s.aimPt = false;
        n++;
    }
    return n;
}
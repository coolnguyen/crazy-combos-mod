/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











import {
    createPlayer,
    updatePlayer
} from '../../../src/core/player.js';
import {
    PROGRAMS,
    createRunner
} from './programs.js';
import {
    segAtBody
} from './baked.js';

const DT = 1 / 60;
const MAX_F = 150;

let bad = false;
const inp = {
    moveX: 0,
    moveY: 0,
    aimX: 1,
    aimY: 0,
    jumpPressed: false,
    jumpHeld: false,
    shootPressed: false,
    shootHeld: false,
    blockPressed: false,
    crouchHeld: false
};
const sb = {
    time: {
        dt: DT
    },
    map: null,
    mods: {},
    view: null,
    online: false,
    net: null,
    input: {
        players: [inp, inp, inp, inp, inp, inp, inp, inp]
    },
    players: [],
    hooks: {
        edgeDamage() {
            bad = true;
        }
    },
    events: {
        emit(name) {
            if (name === 'edgeHit' || name === 'edgeBounce') bad = true;
        },
        on() {},
        off() {}
    },
};


function cloneBody(me) {
    const p = createPlayer(me.index | 0);
    for (const k of Object.keys(me)) {
        const v = me[k];
        if (v && typeof v === 'object' && !Array.isArray(v) && k !== 'stats') p[k] = { ...v
        };
        else if (Array.isArray(v)) p[k] = v.slice();
        else p[k] = v;
    }
    return p;
}



function lands(game, me, pi, g, seg, fly = null) {


    const d = PROGRAMS[pi].d;
    return landsOnce(game, me, pi, g, seg, fly, 0, 0, 0) &&
        landsOnce(game, me, pi, g, seg, fly, 0, 0, 1) &&
        landsOnce(game, me, pi, g, seg, fly, -10 * d, -50 * d, 0) &&
        landsOnce(game, me, pi, g, seg, fly, 10 * d, 50 * d, 0);
}

function landsOnce(game, me, pi, g, seg, fly, dx, dvx, late) {
    sb.map = game.map;
    sb.mods = game.mods || {};
    sb.view = game.view;
    const p = cloneBody(me);
    p.x += dx;
    p.vx += dvx;
    sb.players = [p];
    bad = false;
    for (let i = 0; i < late; i++) {
        inp.moveX = Math.sign(p.vx) || PROGRAMS[pi].d;
        inp.jumpPressed = inp.jumpHeld = false;
        inp.crouchHeld = false;
        updatePlayer(p, sb);
    }
    const run = createRunner(PROGRAMS[pi], true, g.slabs);
    let held = false;
    for (let f = 0; f < MAX_F; f++) {
        const d = run(p);
        inp.moveX = d.moveX;
        inp.jumpPressed = d.jumpHeld && !held;
        inp.jumpHeld = d.jumpHeld;
        inp.crouchHeld = !!d.crouch;
        held = d.jumpHeld;
        updatePlayer(p, sb);
        if (bad || p.inLava || p.dead) return false;
        if (d.done) break;
    }
    if (!p.grounded || segAtBody(g, p.x, p.y, p.radius) !== seg) return false;
    if (fly) {

        const fx = g.nodes[fly.from].x,
            d = PROGRAMS[fly.prog].d;
        inp.jumpPressed = inp.jumpHeld = false;
        inp.crouchHeld = false;
        inp.moveX = d;
        for (let i = 0; i < 45; i++) {
            const rel = (p.x - fx) * d;
            if (rel >= -14 && rel <= 16 && p.vx * d >= 548) return true;
            if (rel > 16 || !p.grounded) return false;
            updatePlayer(p, sb);
            if (bad || p.inLava) return false;
        }
        return false;
    }

    for (let i = 0; i < 50 && Math.abs(p.vx) > 25; i++) {
        inp.moveX = p.vx > 0 ? -1 : 1;
        inp.jumpPressed = inp.jumpHeld = false;
        inp.crouchHeld = false;
        updatePlayer(p, sb);
        if (bad || p.inLava) return false;
    }
    return p.grounded && segAtBody(g, p.x, p.y, p.radius) === seg;
}


const NOW = {
    '-1': [],
    1: []
};
PROGRAMS.forEach((pr, i) => {
    if (pr.run === 0 && !pr.slide && pr.jump > 0 && pr.air !== 'chimney') NOW[pr.d].push(i);
});






export function createPredictor(game, budget = 10) {
    const dbg = typeof process !== 'undefined' && process.env && process.env.PREDICT_DEBUG;
    const hit = (pi, me, g) => {
        if (dbg) predict.last = {
            pi,
            trace: traceLaunch(game, me, pi, g)
        };
        return pi;
    };

    function predict(me, e, g, next = null) {
        if (e.slide) return -1;
        const seg = g.nodes[e.to].seg;
        const fly = next && next.kind === 'edge' && next.e.fly ? next.e : null;
        if (lands(game, me, e.prog, g, seg, fly)) return hit(e.prog, me, g);
        const d = PROGRAMS[e.prog].d;
        const own = PROGRAMS[e.prog];

        const list = NOW[d].slice().sort((a, b) => Math.abs(PROGRAMS[a].jump - own.jump) - Math.abs(PROGRAMS[b].jump - own.jump));
        for (let k = 0; k < Math.min(budget, list.length); k++) {
            if (list[k] !== e.prog && lands(game, me, list[k], g, seg, fly)) return hit(list[k], me, g);
        }
        return -1;
    }

    predict.check = (me, e, g) => lands(game, me, e.prog, g, g.nodes[e.to].seg);
    return predict;
}


export function traceLaunch(game, me, pi, g) {
    sb.map = game.map;
    sb.mods = game.mods || {};
    sb.view = game.view;
    const p = cloneBody(me);
    sb.players = [p];
    const run = createRunner(PROGRAMS[pi], true, g.slabs);
    let held = false;
    const out = [];
    for (let f = 0; f < MAX_F; f++) {
        const d = run(p);
        inp.moveX = d.moveX;
        inp.jumpPressed = d.jumpHeld && !held;
        inp.jumpHeld = d.jumpHeld;
        inp.crouchHeld = !!d.crouch;
        held = d.jumpHeld;
        updatePlayer(p, sb);
        if (f % 6 === 0) out.push(`${Math.round(p.x)},${Math.round(p.y)}${d.jumpHeld ? 'J' : ''}${d.moveX}`);
        if (d.done) break;
    }
    return out.join(' ');
}
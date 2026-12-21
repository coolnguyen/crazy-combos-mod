/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





import {
    clamp
} from '../../../src/shared.js';
import {
    segAtBody
} from './baked.js';
import {
    PROGRAMS,
    createRunner
} from './programs.js';









export function canFly(me) {
    return !me.stats || (me.stats.moveSpeedMul || 1) >= 0.9;
}





export function jumpApex(jm) {
    return 217 * Math.pow(jm > 0 ? jm : 1, 0.87);
}

const jumpMulOf = (me) => (me && me.stats && me.stats.jumpMul > 0 ? me.stats.jumpMul : 1);


export function edgeFilter(me, banned = null, allowFly = true, g = null, allowChimney = false) {

    const jm = jumpMulOf(me);
    const fly = allowFly && canFly(me) && jm >= 0.9;



    const big = !!g && me.radius > g.r + 4;



    const maxRise = jm < 0.97 && g && g.nodes ? jumpApex(jm) - 14 : Infinity;
    const tooHigh = maxRise < Infinity ?
        (e) => {
            const a = g.nodes[e.from],
                b = g.nodes[e.to];
            return !!(a && b) && a.y - b.y > maxRise;
        } :
        null;
    return (e) => (!fly && e.fly) || (big && e.slide) || (!allowChimney && e.chim) || (tooHigh ? tooHigh(e) : false) || (banned ? banned(e) : false);
}

export function executorStep(nv, me) {
    const g = nv.g;


    const glideTo = (x, tol) => {
        const dx = x - me.x;
        if (Math.abs(dx) <= tol * 0.5 && Math.abs(me.vx) < 40) return 0;


        if (me.vx * dx > 0 && (me.vx * me.vx) / 18000 >= Math.abs(dx) - tol) return me.vx > 0 ? -1 : 1;
        if (Math.abs(dx) > 260) return dx > 0 ? 1 : -1;
        return clamp(dx / 120, -1, 1);
    };
    for (let guard = 0; guard < 4; guard++) {
        const step = nv.steps[nv.si];
        if (!step) return {
            moveX: 0,
            jumpHeld: false
        };
        if (nv.runner) {
            const d = nv.runner(me);
            nv.runFrames++;
            if (!d.done) return {
                moveX: d.moveX,
                jumpHeld: d.jumpHeld,
                crouch: !!d.crouch,
                running: true,
                slide: !!step.e.slide
            };
            nv.runner = null;
            nv.flyBack = false;
            const sg = me.grounded ? segAtBody(g, me.x, me.y, me.radius) : -1;
            if (sg !== g.nodes[step.e.to].seg) return null;
            nv.si++;
            continue;
        }
        if (!me.grounded) {


            const tx = step.kind === 'walk' ? g.nodes[step.to].x : g.nodes[step.e.from].x;
            return {
                moveX: Math.abs(tx - me.x) > 20 ? (tx > me.x ? 1 : -1) : 0,
                jumpHeld: false,
                drift: true
            };
        }
        const sg = segAtBody(g, me.x, me.y, me.radius);
        if (step.kind === 'walk') {
            const n = g.nodes[step.to];
            if (sg !== n.seg) return null;
            if (nv.si < nv.steps.length - 1) {
                nv.si++;
                continue;
            }
            return {
                moveX: glideTo(n.x, 12),
                jumpHeld: false
            };
        }
        const from = g.nodes[step.e.from];
        if (sg !== from.seg) return null;
        if (step.e.fly) {

            const d = PROGRAMS[step.e.prog].d;
            const rel = (me.x - from.x) * d;
            if (rel >= -14 && rel <= 16 && me.vx * d >= 548 && !nv.flyBack) {


                if (!nv.predict || nv.predict.check(me, step.e, g)) {
                    nv.runner = createRunner(nv.slop ? nv.slop(PROGRAMS[step.e.prog], step.e) : PROGRAMS[step.e.prog], true, g.slabs, nv.fs);
                    nv.runFrames = 0;
                    continue;
                }

                if ((nv.flyFail = (nv.flyFail || 0) + 1) >= 2) {
                    if (nv.onBadEdge) nv.onBadEdge(step.e);
                    return null;
                }
                nv.flyBack = true;
            }

            if (rel > 16 || (rel >= -14 && me.vx * d < 548)) nv.flyBack = true;
            if (nv.flyBack) {

                const sgm = g.segs[from.seg];
                const rx = sgm && nv.predict ? clamp(from.x - d * 110, sgm.x0 + me.radius * 0.6, sgm.x1 - me.radius * 0.6) : from.x - d * 110;
                if (Math.abs(me.x - rx) < 22) nv.flyBack = false;
                else return {
                    moveX: glideTo(rx, 20),
                    jumpHeld: false
                };
            }
            return {
                moveX: d,
                jumpHeld: false
            };
        }





        const nxt = nv.steps[nv.si + 1];
        if (nv.predict && !(nxt && nxt.kind === 'edge' && nxt.e.fly) && Math.abs(from.x - me.x) <= 150 && (me.x - from.x) * PROGRAMS[step.e.prog].d <= 40 &&
            ((nv.predF = (nv.predF || 0) + 1) % 3 === 1 || Math.abs(from.x - me.x) <= 12)) {
            const pi = nv.predict(me, step.e, g);
            if (pi >= 0) {
                nv.runner = createRunner(PROGRAMS[pi], true, g.slabs, nv.fs);
                nv.runFrames = 0;
                nv.predF = 0;
                continue;
            }
        }
        if (Math.abs(from.x - me.x) <= 9 && Math.abs(me.vx) < 45) {

            if ((nv.waitF = (nv.waitF || 0) + (nv.fs || 1)) <= (nv.pauseF || 0)) return {
                moveX: 0,
                jumpHeld: false,
                waiting: true
            };
            nv.waitF = 0;
            nv.runner = createRunner(nv.slop ? nv.slop(PROGRAMS[step.e.prog], step.e) : PROGRAMS[step.e.prog], false, g.slabs, nv.fs);
            nv.runFrames = 0;
            continue;
        }
        return {
            moveX: glideTo(from.x, 6),
            jumpHeld: false
        };
    }
    return null;
}
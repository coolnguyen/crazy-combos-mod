/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











import {
    traceShot,
    hitRadius,
    aimFor
} from './shot.js';
import {
    hitChance,
    clamp
} from './combat.js';

const MAX_CANDS = 60;






export function pickSpot(ctx) {
    const {
        g,
        D,
        cur,
        map,
        me,
        foe,
        s,
        style,
        rng,
        purpose
    } = ctx;
    const fx = ctx.foeX,
        fy = ctx.foeY;
    const maxT = ctx.maxT || (purpose === 'hide' ? 160 : 420);
    const cands = [];
    for (let i = 0; i < g.nodes.length; i++) {
        if (i !== cur) {
            if (!Number.isFinite(D.dist[i]) || D.dist[i] > maxT) continue;
            if (ctx.banned(i) || !ctx.inBounds(g.nodes[i])) continue;
        }
        cands.push(i);
    }

    for (let k = 0; k < Math.min(MAX_CANDS, cands.length); k++) {
        const j = k + ((rng() * (cands.length - k)) | 0);
        const t = cands[k];
        cands[k] = cands[j];
        cands[j] = t;
    }
    if (cands.length > MAX_CANDS) cands.length = MAX_CANDS;
    if (cur >= 0 && !cands.includes(cur)) cands.push(cur);

    const foeS = (foe && foe.stats) || s;
    const foeR = hitRadius(foe, s);
    const meHitR = hitRadius(me, foeS);
    const w = style.w;
    const exposedAt = (x, y) => {
        const a = aimFor(foeS, fx, fy, x, y);
        return traceShot(map, fx, fy, foe.radius, a.x, a.y, foeS, x, y, meHitR, 0) === 0;
    };

    const scored = [];
    for (const i of cands) {
        const n = g.nodes[i];
        const pen = ctx.penalty(i);
        if (pen >= 1e6 && i !== cur) continue;
        const d = Math.hypot(fx - n.x, fy - n.y);
        const exposed = exposedAt(n.x, n.y);

        let cover = !exposed;
        if (exposed) {
            let checks = 0;
            for (const j of g.segNodes[n.seg]) {
                if (j === i || Math.abs(g.nodes[j].x - n.x) > 200) continue;
                if (!exposedAt(g.nodes[j].x, g.nodes[j].y)) {
                    cover = true;
                    break;
                }
                if (++checks >= 4) break;
            }
        }
        const travel = i === cur ? 0 : D.dist[i] / 60;
        let score;
        if (purpose === 'hide') {
            score = (exposed ? 0 : 2) + (cover ? 0.4 : 0) - travel * 1.2 - pen / 3000;
        } else {
            let line = 0;
            if (d > 120 && d <= ctx.maxFireDist) {
                const a = aimFor(s, n.x, n.y, fx, fy);
                line = hitChance(map, n.x, n.y, me.radius, Math.atan2(a.y, a.x), s, fx, fy, foeR, ctx.sigma, 0, 3);
            }
            const height = clamp((fy - n.y) / 500, -1, 1);
            const rangeFit = Math.min(1.5, Math.abs(d - ctx.prefRange) / Math.max(200, ctx.prefRange));
            score = w.line * line * 2 +
                w.cover * (cover ? 0.6 : 0) +
                w.height * height * 0.5 -
                w.range * rangeFit * 0.8 -
                w.travel * travel * 0.3 -
                w.exposure * (exposed && !cover ? 0.6 : 0) -
                pen / 3000;
        }
        scored.push({
            i,
            score
        });
    }
    if (!scored.length) return {
        node: cur,
        score: 0,
        curScore: 0
    };
    scored.sort((a, b) => b.score - a.score);
    const curEntry = scored.find((e) => e.i === cur);
    const curScore = curEntry ? curEntry.score : -Infinity;


    const top = scored.slice(0, 10);
    const T = Math.max(0.03, style.spotTemp);
    let sum = 0;
    const wts = top.map((e) => {
        const v = Math.exp((e.score - top[0].score) / T);
        sum += v;
        return v;
    });
    let u = rng() * sum;
    let pick = top[0];
    for (let k = 0; k < top.length; k++) {
        u -= wts[k];
        if (u <= 0) {
            pick = top[k];
            break;
        }
    }

    if (curEntry && pick.score < curScore + 0.15) pick = curEntry;
    return {
        node: pick.i,
        score: pick.score,
        curScore
    };
}
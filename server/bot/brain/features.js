/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















import {
    VERSION,
    K_SPOTS,
    F_SPOT,
    K_SHOTS,
    F_SHOT,
    K_THREATS,
    F_THREAT,
    S_DIM,
    N_CARDS,
    CARD_IDS,
    STAT_KEYS,
    STAT_BASE,
    N_STATS,
    MICRO_N,
    BLOCK_N,
    AIM_N,
} from './spec.js';
import {
    traceShot,
    aimFor,
    eyeLine,
    hitRadius,
    reach,
    drillsWalls
} from '../shot.js';
import {
    distFrom,
    nearestNode,
    tunnelInfo
} from '../nav/baked.js';

const CARD_INDEX = new Map(CARD_IDS.map((id, i) => [id, i]));




const SPREAD_K = STAT_KEYS.indexOf('spread');
export function statOf(st, k) {
    const v = st[STAT_KEYS[k]];
    if (k === SPREAD_K && typeof v === 'number' && st._wearSpread > 0) return v * st._wearSpread;
    return v;
}
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sq = (x) => x * x;


export function statFeature(v, base) {
    if (typeof v === 'boolean') return v ? 1 : 0;
    v = +v || 0;
    if (base > 0) return clamp(Math.log(Math.max(v, 1e-3) / base), -4, 4);
    return clamp(Math.sign(v) * Math.log1p(Math.abs(v)), -4, 4);
}


const visCache = new WeakMap();

function visRow(g, slabsMap, i) {
    let t = visCache.get(g);
    if (!t) {
        t = {
            rows: new Array(g.nodes.length).fill(null)
        };
        visCache.set(g, t);
    }
    let row = t.rows[i];
    if (row) return row;
    const n = g.nodes.length,
        a = g.nodes[i];
    row = new Uint8Array(n);
    for (let j = 0; j < n; j++) {
        const b = g.nodes[j];
        row[j] = j === i ? 1 : (eyeLine(slabsMap, a.x, a.y, b.x, b.y) ? 1 : 0);
    }
    t.rows[i] = row;
    return row;
}




const coverCache = new WeakMap();

function coverRow(g, vis, f) {
    let t = coverCache.get(g);
    if (!t) {
        t = new Array(g.nodes.length).fill(null);
        coverCache.set(g, t);
    }
    let row = t[f];
    if (row) return row;
    const n = g.nodes.length;
    row = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
        if (vis[i] !== 1) {
            row[i] = 1;
            continue;
        }
        const nd = g.nodes[i],
            sn = g.segNodes[nd.seg];
        for (let q = 0; q < sn.length; q++) {
            const j = sn[q];
            if (j !== i && vis[j] === 0 && Math.abs(g.nodes[j].x - nd.x) <= 200) {
                row[i] = 1;
                break;
            }
        }
    }
    t[f] = row;
    return row;
}


function segDegree(g) {
    if (g._segDeg) return g._segDeg;
    const deg = g.segs.map(() => new Set());
    for (let i = 0; i < g.nodes.length; i++)
        for (const e of g.out[i]) deg[g.nodes[i].seg].add(g.nodes[e.to].seg);
    g._segDeg = deg.map((s) => s.size);
    return g._segDeg;
}

export function createFeaturizer() {
    const obs = {
        version: VERSION,
        state: new Float32Array(S_DIM),
        stats: new Float32Array(2 * N_STATS),
        cards: new Float32Array(2 * N_CARDS),
        threats: new Float32Array(K_THREATS * F_THREAT),
        nThreat: 0,
        spots: new Float32Array(K_SPOTS * F_SPOT),
        spotMask: new Uint8Array(K_SPOTS),
        spotNode: new Int32Array(K_SPOTS),
        shots: new Float32Array(K_SHOTS * F_SHOT),
        shotMask: new Uint8Array(K_SHOTS),
        g: null,
        cur: -1,
    };

    let dCache = {
        g: null,
        cur: -2,
        t: -1e9,
        D: null
    };
    const foeD = new WeakMap();
    const roamRankM = new Map();
    let lineCache = new Map();
    let lineKey = '';
    const lineIds = new Map();
    const pools = new WeakMap(),
        pens = new WeakMap();

    function poolFor(g) {
        let P = pools.get(g);
        if (!P) {
            const n = g.nodes.length,
                F = () => new Float64Array(n);
            P = {
                i: new Int32Array(n),
                t: F(),
                d: F(),
                exp: new Uint8Array(n),
                cov: new Uint8Array(n),
                h: F(),
                rf: F(),
                pen: F(),
                fight: F(),
                hide: F(),
                roam: F(),
                vant: F(),
                perch: F(),
                at: new Int32Array(n),
                pick: new Int32Array(K_SPOTS),
                taken: new Uint8Array(n),
                buf: new Int32Array(n)
            };

            P.floorY = -Infinity;
            for (const nd of g.nodes)
                if (nd.y > P.floorY) P.floorY = nd.y;
            pools.set(g, P);
        }
        return P;
    }

    function penaltyFor(g, ctx) {
        let p = pens.get(g);
        if (!p || p.W !== ctx.worldW) {
            p = new Float64Array(g.nodes.length);
            for (let i = 0; i < p.length; i++) p[i] = ctx.penalty(i);
            p.W = ctx.worldW;
            pens.set(g, p);
        }
        return p;
    }
    let buildKey = '',
        statsBuf = null,
        cardsBuf = null;



    function travelFrom(g, cur, ban, now) {
        if (dCache.g === g && dCache.cur === cur && now - dCache.t < 1.0) return dCache.D;
        const old = dCache.D;
        const D = old && old.dist.length === g.nodes.length ? old : {
            dist: null
        };
        D.dist = distFrom(g, cur, ban, D.dist);
        dCache = {
            g,
            cur,
            t: now,
            D
        };
        return D;
    }
    const spareDist = [];

    function foeTravel(g, node) {
        let m = foeD.get(g);
        if (!m) {
            m = new Map();
            foeD.set(g, m);
        }
        let d = m.get(node);
        if (!d) {
            let out = null;
            while (spareDist.length && !out) {
                const x = spareDist.pop();
                if (x.length === g.nodes.length) out = x;
            }
            d = distFrom(g, node, null, out);
            m.set(node, d);
            if (m.size > 400) {
                for (const x of m.values())
                    if (spareDist.length < 400) spareDist.push(x);
                m.clear();
            }
        }
        return d;
    }

    const gearSig = (p) => (p && p.gear ? `${p.gear.g}.${p.gear.m}.${p.gear.a}.${p.gear.z}` : '');
    const wearSig = (p) => (p && p.wear ? p.wear.join('+') : '');

    function fillBuild(me, foe) {


        const key = `${(me.cards || []).map((c) => (c && c.id) || c).join(',')}|${(foe.cards || []).map((c) => (c && c.id) || c).join(',')}|${me.maxHp}|${foe.maxHp}|${gearSig(me)}|${gearSig(foe)}|${wearSig(me)}|${wearSig(foe)}`;
        if (key === buildKey) return false;
        buildKey = key;
        const S = obs.stats,
            C = obs.cards;
        const ms = me.stats || {},
            fs = foe.stats || {};
        for (let k = 0; k < N_STATS; k++) {
            S[k] = statFeature(statOf(ms, k) ?? STAT_BASE[k], STAT_BASE[k]);
            S[N_STATS + k] = statFeature(statOf(fs, k) ?? STAT_BASE[k], STAT_BASE[k]);
        }
        C.fill(0);
        for (const c of me.cards || []) {
            const i = CARD_INDEX.get((c && c.id) || c);
            if (i !== undefined) C[i] += 1;
        }
        for (const c of foe.cards || []) {
            const i = CARD_INDEX.get((c && c.id) || c);
            if (i !== undefined) C[N_CARDS + i] += 1;
        }
        lineCache = new Map();
        return true;
    }


    function fillThreats(ctx) {
        const {
            game,
            me,
            myIndex,
            isEnemy
        } = ctx;
        const T = obs.threats;
        T.fill(0);

        const cand = [];
        for (const b of game.bullets || []) {
            if (b.dead || !b.owner || b.owner.index === myIndex || !isEnemy(b.owner.index)) continue;
            const d = Math.hypot(b.x - me.x, b.y - me.y);
            if (d > 2200) continue;
            cand.push({
                b,
                d,
                kind: 0
            });
        }
        cand.sort((a, c) => a.d - c.d);
        if (cand.length > 48) cand.length = 48;
        const P = game.proj;
        if (P) {
            for (const c of P.clouds || [])
                if (c.active) cand.push({
                    b: c,
                    d: Math.hypot(c.x - me.x, c.y - me.y) - c.r,
                    kind: 1
                });
            for (const c of P.bombs || [])
                if (c.active && c.owner && c.owner.index !== myIndex) cand.push({
                    b: c,
                    d: Math.hypot(c.x - me.x, c.y - me.y),
                    kind: 2
                });
            for (const c of P.rings || [])
                if (c.active && c.owner && c.owner.index !== myIndex) cand.push({
                    b: c,
                    d: Math.hypot(c.x - me.x, c.y - me.y) - (c.r || 0),
                    kind: 3
                });
        }


        for (const c of cand) {
            c.tca = 1;
            c.miss = 1;
            if (c.kind !== 0) {
                c.key = c.d;
                continue;
            }
            const b = c.b;
            const sim = b.inWall ? 1 : (b.sim || 1),
                grav = b.inWall ? 0 : (b.grav || 0);
            let bvx = b.vx,
                bvy = b.vy,
                bx = b.x,
                by = b.y,
                best = Infinity,
                bt = 1;
            const h = 0.05;
            for (let t = h; t <= 0.55 + 1e-6; t += h) {
                const sdt = h * 0.85 * sim;
                bvy += grav * sdt;
                bx += bvx * sdt;
                by += bvy * sdt;
                const dd = Math.hypot(bx - (me.x + me.vx * t * 0.85), by - (me.y + me.vy * t * 0.85));
                if (dd < best) {
                    best = dd;
                    bt = t;
                }
            }
            c.tca = bt / 0.55;
            c.miss = clamp(best / 300, 0, 1);
            c.key = best < me.radius + 60 ? bt * 100 : 100 + c.d;
        }
        cand.sort((a, c) => a.key - c.key);
        const n = Math.min(K_THREATS, cand.length);
        for (let k = 0; k < n; k++) {
            const c = cand[k],
                b = c.b,
                o = k * F_THREAT;
            T[o] = clamp((b.x - me.x) / 1000, -3, 3);
            T[o + 1] = clamp((b.y - me.y) / 1000, -3, 3);
            if (c.kind === 0) {
                T[o + 2] = clamp(b.vx / 3000, -3, 3);
                T[o + 3] = clamp(b.vy / 3000, -3, 3);
                T[o + 4] = clamp((b.damage || 0) / 100, 0, 5);
                T[o + 5] = clamp((b.hitR || b.size || 14) / 40, 0, 4);
                T[o + 6] = clamp((b.bounces || 0) / 3, 0, 2);
                T[o + 7] = b.homing > 0 ? 1 : 0;
                T[o + 8] = b.drill > 0 ? 1 : 0;
                T[o + 9] = b.remote > 0 ? 1 : 0;
            } else {
                T[o + 5] = clamp((b.r || 0) / 400, 0, 4);
                T[o + 12] = c.kind === 1 ? 1 : 0;
                T[o + 13] = c.kind >= 2 ? 1 : 0;
                if (c.kind === 1) T[o + 7] = b.owner && b.owner.index === myIndex ? 1 : 0;
            }
            T[o + 10] = c.tca;
            T[o + 11] = c.miss;
        }
        obs.nThreat = n;
    }


    function fillSpots(ctx) {
        const {
            game,
            me,
            st,
            g
        } = ctx;
        const Sp = obs.spots;
        Sp.fill(0);
        obs.spotMask.fill(0);
        obs.spotNode.fill(-1);
        obs.g = g;
        obs.cur = -1;
        if (!g) return;
        const cur = ctx.cur >= 0 ? ctx.cur : nearestNode(g, me.x, me.y);
        if (cur < 0) return;
        obs.cur = cur;
        const D = travelFrom(g, cur, ctx.ban, st.now);
        const fx = st.px,
            fy = st.py;
        const foeNode = nearestNode(g, fx, fy);
        const FD = foeNode >= 0 ? foeTravel(g, foeNode) : null;
        const vis = foeNode >= 0 ? visRow(g, game.map, foeNode) : null;
        const covered = vis ? coverRow(g, vis, foeNode) : null;
        const deg = segDegree(g);
        const tun = tunnelInfo(g, game.map.slabs);
        const W = ctx.worldW;
        const s = me.stats,
            style = ctx.style,
            w = style.w;
        const pr = ctx.pr,
            maxFire = style.maxFireDist,
            rch = reach(s);
        const n = g.nodes.length;
        const perchN = Math.min(6, (ctx.feat && ctx.feat.perch) | 0);


        const P = poolFor(g);
        const pen = penaltyFor(g, ctx);
        let np = 0;
        for (let i = 0; i < n; i++) {
            const t = i === cur ? 0 : D.dist[i];
            if (i !== cur && (!(t < Infinity) || (ctx.bannedSet && ctx.bannedSet.has(i)) || pen[i] >= 1e6)) continue;
            const nd = g.nodes[i];
            const dx = fx - nd.x,
                dy = fy - nd.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            const exposed = vis ? vis[i] === 1 : true;
            const cover = covered ? covered[i] === 1 : !exposed;
            const travel = t / 60;
            const inB = nd.x >= 170 && nd.x <= W - 170;
            const line = exposed && d > 120 && d <= maxFire ? 1 : 0;
            const height = clamp(dy / 500, -1, 1);
            const rangeFit = Math.min(1.5, Math.abs(d - pr) / Math.max(200, pr));
            const pi = pen[i];
            P.i[np] = i;
            P.t[np] = t;
            P.d[np] = d;
            P.exp[np] = exposed ? 1 : 0;
            P.cov[np] = cover ? 1 : 0;
            P.h[np] = height;
            P.rf[np] = rangeFit;
            P.pen[np] = pi;
            P.fight[np] = (t <= 420 || i === cur) && inB ?
                w.line * line * 1.2 + w.cover * (cover ? 0.6 : 0) + w.height * height * 0.5 - w.range * rangeFit * 0.8 -
                w.travel * travel * 0.3 - w.exposure * (exposed && !cover ? 0.6 : 0) - pi / 3000 :
                -99;
            P.hide[np] = (t <= 160 || i === cur) && inB ? (exposed ? 0 : 2) + (cover ? 0.4 : 0) - travel * 1.2 - pi / 3000 : -99;
            P.roam[np] = d + t * 2.5 + pi;
            P.vant[np] = inB && exposed && d >= 150 && d <= rch * 0.85 ? t * 12 + pi * 0.6 : Infinity;




            if (perchN) {
                const up = (P.floorY - nd.y) / 1000;
                P.perch[np] = inB && t <= 720 && up >= 0.3 && pi < 3000 ? up + 0.4 * height - travel * 0.08 - pi / 3000 : -99;
            }
            P.at[i] = np;
            np++;
        }

        const pick = P.pick;
        let nk = 0;
        const taken = P.taken;
        taken.fill(0, 0, np);
        const add = (r) => {
            if (r >= 0 && !taken[r] && nk < K_SPOTS) {
                taken[r] = 1;
                pick[nk++] = r;
                return true;
            }
            return false;
        };
        const rowOf = (i) => (i >= 0 && i < n && P.at[i] < np && P.i[P.at[i]] === i ? P.at[i] : -1);
        add(rowOf(cur));
        if (ctx.navGoal >= 0) add(rowOf(ctx.navGoal));

        if (foeNode >= 0) add(rowOf(foeNode));




        const buf = P.buf;
        const top = (arr, k, asc, out) => {
            const m = Math.min(k, K_SPOTS - nk);
            if (m <= 0) return;
            let nb = 0,
                nan = false;
            for (let r = 0; r < np; r++) {
                if (taken[r]) continue;
                const v = arr[r];
                if (asc ? !(v < Infinity) : v <= -99) continue;
                if (v !== v) {
                    nan = true;
                    break;
                }
                if (nb === m && !(asc ? v < arr[buf[nb - 1]] : v > arr[buf[nb - 1]])) continue;
                let p = nb < m ? nb : m - 1;
                while (p > 0 && (asc ? v < arr[buf[p - 1]] : v > arr[buf[p - 1]])) {
                    buf[p] = buf[p - 1];
                    p--;
                }
                buf[p] = r;
                if (nb < m) nb++;
            }
            if (!nan) {
                for (let c = 0; c < nb; c++) {
                    if (out) out.push(buf[c]);
                    add(buf[c]);
                }
                return;
            }
            for (let c = 0; c < k && nk < K_SPOTS; c++) {
                let best = -1;
                for (let r = 0; r < np; r++) {
                    if (taken[r]) continue;
                    const v = arr[r];
                    if (asc ? !(v < Infinity) : v <= -99) continue;
                    if (best < 0 || (asc ? v < arr[best] : v > arr[best])) best = r;
                }
                if (best < 0) break;
                if (out) out.push(best);
                add(best);
            }
        };

        top(P.fight, 12 - perchN, false, null);
        top(P.hide, 4, false, null);
        if (perchN) top(P.perch, perchN, false, null);



        const roamRank = roamRankM;
        roamRank.clear(); {
            const roam = P.roam,
                L = Math.min(np, Math.max(8, nk + 3));
            let nb = 0,
                nan = false;
            for (let r = 0; r < np; r++) {
                const v = roam[r];
                if (v !== v || v === Infinity || v === -Infinity) {
                    nan = true;
                    break;
                }
                if (nb === L && !(v < roam[buf[nb - 1]])) continue;
                let p = nb < L ? nb : L - 1;
                while (p > 0 && v < roam[buf[p - 1]]) {
                    buf[p] = buf[p - 1];
                    p--;
                }
                buf[p] = r;
                if (nb < L) nb++;
            }
            let idx = buf,
                len = nb;
            if (nan) {
                idx = [];
                for (let r = 0; r < np; r++) idx.push(r);
                idx.sort((a2, b2) => roam[a2] - roam[b2]);
                len = idx.length;
            }
            for (let k = 0; k < Math.min(8, len); k++) roamRank.set(P.i[idx[k]], 1 - k / 8);
            for (let k = 0, c = 0; k < len && c < 3; k++)
                if (add(idx[k])) c++;
        }
        let bestVant = -1; {
            let bv = -1;
            for (let r = 0; r < np; r++)
                if (P.vant[r] < Infinity && (bv < 0 || P.vant[r] < P.vant[bv])) bv = r;
            if (bv >= 0) bestVant = P.i[bv];
            top(P.vant, 2, true, null);
        }

        top(P.t, K_SPOTS, true, null);


        const lk = `${foeNode}|${buildKey}|${g.r}`;
        if (lk !== lineKey) {
            lineKey = lk;
            if (!lineIds.has(lk)) lineIds.set(lk, lineIds.size + 1);
            if (lineCache.size > 6000) {
                lineCache = new Map();
                lineIds.clear();
                lineIds.set(lk, 1);
            }
        }
        const lkId = lineIds.get(lk);
        const foe = ctx.foe,
            fs = (foe && foe.stats) || s;
        const foeR = hitRadius(foe, s),
            meHitR = hitRadius(me, fs);
        const clouds = game.proj && game.proj.clouds;
        for (let k = 0; k < nk; k++) {
            const r = pick[k];
            const p = {
                i: P.i[r],
                t: P.t[r],
                d: P.d[r],
                exposed: P.exp[r] === 1,
                cover: P.cov[r] === 1,
                height: P.h[r],
                rangeFit: P.rf[r],
                pen: P.pen[r],
                fight: P.fight[r],
                hide: P.hide[r]
            };
            const nd = g.nodes[p.i],
                o = k * F_SPOT;
            const ck = p.i * 100003 + lkId;
            let L = lineCache.get(ck);
            if (L === undefined) {
                let mine = 0,
                    theirs = 0;
                if (foeNode >= 0) {
                    const fn = g.nodes[foeNode];
                    const a = aimFor(s, nd.x, nd.y, fn.x, fn.y);
                    mine = traceShot(game.map, nd.x, nd.y, me.radius, a.x, a.y, s, fn.x, fn.y, foeR, Math.min(2, s.bounces | 0)) >= 0 ? 1 : 0;
                    const b = aimFor(fs, fn.x, fn.y, nd.x, nd.y);
                    theirs = traceShot(game.map, fn.x, fn.y, foe.radius, b.x, b.y, fs, nd.x, nd.y, meHitR, Math.min(2, fs.bounces | 0)) >= 0 ? 1 : 0;
                }
                L = mine | (theirs << 1);
                lineCache.set(ck, L);
            }
            let cloud = 0;
            if (clouds)
                for (const c of clouds)
                    if (c.active && Math.hypot(nd.x - c.x, nd.y - c.y) < c.r + me.radius) {
                        cloud = 1;
                        break;
                    }
            Sp[o] = p.i === cur ? 1 : 0;
            Sp[o + 1] = p.i === ctx.navGoal ? 1 : 0;
            Sp[o + 2] = clamp((nd.x - me.x) / 1000, -5, 5);
            Sp[o + 3] = clamp((nd.y - me.y) / 1000, -3, 3);
            Sp[o + 4] = clamp((fx - nd.x) / 1000, -5, 5);
            Sp[o + 5] = clamp((fy - nd.y) / 1000, -3, 3);
            Sp[o + 6] = clamp(p.d / 1000, 0, 5);
            Sp[o + 7] = clamp(p.t / 300, 0, 3);
            Sp[o + 8] = FD ? clamp((Number.isFinite(FD[p.i]) ? FD[p.i] : 900) / 300, 0, 3) : 3;
            Sp[o + 9] = p.exposed ? 1 : 0;
            Sp[o + 10] = p.cover ? 1 : 0;
            Sp[o + 11] = L & 1;
            Sp[o + 12] = L >> 1;
            Sp[o + 13] = p.height;
            Sp[o + 14] = p.rangeFit;
            Sp[o + 15] = clamp(p.pen / 3000, 0, 3);
            Sp[o + 16] = deg[nd.seg] <= 1 ? 1 : 0;
            Sp[o + 17] = clamp(deg[nd.seg] / 5, 0, 2);
            Sp[o + 18] = tun.mouth[p.i];
            Sp[o + 19] = tun.roof[p.i] / 400;
            Sp[o + 20] = (nd.x < 170 || nd.x > W - 170) ? 1 : 0;
            Sp[o + 21] = cloud;
            Sp[o + 22] = p.fight <= -99 ? -3 : clamp(p.fight, -3, 3);
            Sp[o + 23] = p.hide <= -99 ? -3 : clamp(p.hide, -3, 3);
            Sp[o + 24] = roamRank.get(p.i) || 0;
            Sp[o + 25] = p.i === bestVant ? 1 : 0;
            Sp[o + 26] = p.t <= 160 ? 1 : 0;
            Sp[o + 27] = p.t <= 420 ? 1 : 0;
            obs.spotMask[k] = 1;
            obs.spotNode[k] = p.i;
        }
    }


    function fillShots(ctx) {
        const {
            me,
            st
        } = ctx;
        const H = obs.shots;
        H.fill(0);
        obs.shotMask.fill(0);
        const toFoe = Math.atan2(st.py - me.y, st.px - me.x);
        const ang = (a) => [Math.cos(a - toFoe), Math.sin(a - toFoe)];

        {
            const [c, s] = ang(ctx.directA);
            H[0] = 1;
            H[1] = 0;
            H[2] = 0;
            H[3] = st.losClear && !st.bankOn ? 1 : 0;
            H[4] = st.bankOn ? 0 : st.hitP;
            H[5] = c;
            H[6] = s;
            H[7] = 1;
            obs.shotMask[0] = 1;
        }

        if (st.bankK > 0) {
            const [c, s] = ang(st.bankA);
            const o = F_SHOT;
            H[o] = 1;
            H[o + 1] = 1;
            H[o + 2] = st.bankK / 2;
            H[o + 3] = st.bankOn ? 1 : 0;
            H[o + 4] = st.bankOn ? st.hitP : 0;
            H[o + 5] = c;
            H[o + 6] = s;
            H[o + 7] = 1;
            obs.shotMask[1] = 1;
        }
    }


    function fillState(ctx) {
        const {
            me,
            foe,
            st,
            P,
            style,
            A,
            pd,
            cf,
            s
        } = ctx;
        const X = obs.state;
        X.fill(0);
        let k = 0;
        const put = (v) => {
            X[k++] = Number.isFinite(v) ? v : 0;
        };
        const W = ctx.worldW,
            H = ctx.worldH;
        const g = me.gun || {},
            b = me.block || {};

        put(me.x / W);
        put(me.y / H);
        put(me.vx / 1000);
        put(me.vy / 1000);
        put(me.hp / Math.max(1, me.maxHp));
        put(Math.log(Math.max(1, me.maxHp) / 100));
        put(me.radius / 54);
        put(me.grounded ? 1 : 0);
        put(me.wallTouch || 0);
        put(me.sliding ? 1 : 0);
        put(me.slideStuck ? 1 : 0);
        put(me.jumpsLeft > 0 ? 1 : 0);
        put(typeof g.ammo === 'number' ? g.ammo / Math.max(1, s.ammo) : 1);
        put(g.reloading ? 1 : 0);
        put(g.reloading ? (g.reloadP || 0) : 0);
        put(g.cooldown > 0 ? 1 : 0);

        put(clamp((b.cooldownT || 0) / 4, 0, 3));
        put(b.active ? 1 : 0);
        put(me.stunT > 0 ? 1 : 0);
        put(me.freezeT > 0 ? 1 : 0);
        put(clamp((me.slowN || 0) + (me.slowF || 0), 0, 3));
        put(me.dots && me.dots.length ? 1 : 0);
        put(me.reviveLeft > 0 ? 1 : 0);
        put(me.inWater ? 1 : me.inLava ? -1 : 0);

        put(clamp((st.px - me.x) / 1000, -5, 5));
        put(clamp((st.py - me.y) / 1000, -3, 3));
        put(st.pvx / 1000);
        put(st.pvy / 1000);
        put(clamp(Math.hypot(st.px - me.x, st.py - me.y) / 1000, 0, 6));
        put(foe.hp / Math.max(1, foe.maxHp));
        put(Math.log(Math.max(1, foe.maxHp) / 100));
        put(foe.radius / 54);
        put(foe.grounded ? 1 : 0);
        const fg = foe.gun || {},
            fb = foe.block || {};
        put(fg.reloading ? 1 : 0);
        put(fg.reloading ? (fg.reloadP || 0) : 0);
        put(typeof fg.ammo === 'number' && foe.stats ? fg.ammo / Math.max(1, foe.stats.ammo) : 1);
        put(fb.cooldownT > 0 ? 0 : 1);
        put(fb.active ? 1 : 0);
        put(foe.dead || foe.hidden ? 1 : 0);
        put(foe.unseen ? 1 : 0);
        put(clamp((st.now - st.seenT) / 4, 0, 1));
        put(foe.aimX || 0);
        put(foe.aimY || 0);
        put(foe.stunT > 0 || foe.freezeT > 0 ? 1 : 0);

        put(W / 5000);
        put(H / 3000);
        put(clamp(me.x / 1000, 0, 3));
        put(clamp((W - me.x) / 1000, 0, 3));
        put(clamp((H - me.y) / 1000, 0, 3));
        put(ctx.game.mods && ctx.game.mods.lowgrav ? 1 : 0);
        put(ctx.game.map.occlusion ? 1 : 0);
        put(clamp(st.roundT / 30, 0, 3));

        put(st.losClear ? 1 : 0);
        put(st.bankOn ? 1 : 0);
        put(st.hitP);
        put(ctx.goodShot ? 1 : 0);
        put(clamp(st.clearT, 0, 2));
        put(clamp(st.noShotT / 3, 0, 2));
        put(clamp(st.aimErrNow || 0, 0, 2));
        put(st.inLine ? 1 : 0);
        put(clamp(st.inLineT, 0, 2));
        put(ctx.threat ? 1 : 0);
        put(ctx.threat ? ctx.bestTca / 0.55 : 1);
        put(st.threatAt >= 0 ? 1 : 0);


        put(st.threatAt >= 0 && st.threatRoll ? 1 : 0);
        put(st.punishT > 0 ? 1 : 0);
        put(st.hideT > 0 ? 1 : 0);
        put(st.duckT > 0 ? 1 : 0);
        put(ctx.fireMinP);
        put(ctx.press);
        put(ctx.pr / 1000);

        put(ctx.keepOut / 1000);
        put(reach(s) / 2000);
        put(drillsWalls(s) ? 1 : 0);
        put(ctx.hurt);

        put(P.aimJitterDeg / 10);
        put(P.reactionMs / 500);
        put(P.blockSkill);
        put(P.mobility);
        put(P.aggression);
        put(P.preferredRange / 1000);
        put(P.blockBias);
        put(A.lowHpPush || 0);
        put(A.coverBias ?? 0.5);
        put(style.q);
        put(style.fireMinP);
        put(style.maxFireDist / 1000);
        put(style.settle);
        put(style.aimSlew / 20);
        put(style.reloadPunish);
        put(style.reloadHide);
        put(style.spotTemp);
        put(style.spotEvery / 8);
        put(style.hpSlope);
        put(style.w.cover);
        put(style.w.height);
        put(style.w.range);
        put(style.w.travel);
        put(style.w.exposure);
        put(pd.rangeMul || 1);
        put(pd.fireMinPAdd || 0);
        put(pd.aggressionAdd || 0);
        put(pd.peekShots || 0);
        put(pd.baitBlock ? 1 : 0);
        put(pd.holdMul || 1);
        put(pd.lineDodgeMul || 1);

        put(cf.homing ? 1 : 0);
        put(cf.clouds ? 1 : 0);
        put(cf.radiance ? 1 : 0);
        put(cf.thruster ? 1 : 0);
        put(cf.noCover ? 1 : 0);
        put(ctx.inCloud ? 1 : 0);

        const nv = st.nav;
        put(nv ? 1 : 0);
        put(nv && nv.baked && nv.runner ? 1 : 0);
        put(nv ? clamp((nv.targetX - me.x) / 1000, -5, 5) : 0);
        put(nv ? clamp(nv.age / 6, 0, 2) : 0);
        put(nv ? clamp((nv.lostT || 0), 0, 2) : 0);

        const pa = ctx.prevAct;
        for (let m = 0; m < MICRO_N; m++) put(pa && pa.go < 0 && pa.micro === m ? 1 : 0);
        for (let m = 0; m < BLOCK_N; m++) put(pa && pa.block === m ? 1 : 0);
        put(pa && pa.go >= 0 ? 1 : 0);
        put(pa ? pa.fire : 0);
        put(pa ? pa.crouch : 0);
        if (k > S_DIM) throw new Error(`brain state vector overflow: ${k} > ${S_DIM}`);
        obs.stateLen = k;
    }

    function observe(ctx) {
        fillBuild(ctx.me, ctx.foe);
        fillState(ctx);
        fillThreats(ctx);
        fillSpots(ctx);
        fillShots(ctx);
        return obs;
    }

    return {
        observe,
        obs
    };
}



export function spotIndexOf(obs, node) {
    if (node < 0) return -1;
    for (let k = 0; k < K_SPOTS; k++)
        if (obs.spotMask[k] && obs.spotNode[k] === node) return k;
    const g = obs.g;
    if (!g || !g.nodes[node]) return -1;
    const t = g.nodes[node];
    let best = -1,
        bd = Infinity;
    for (let k = 0; k < K_SPOTS; k++) {
        if (!obs.spotMask[k]) continue;
        const n = g.nodes[obs.spotNode[k]];
        const d = sq(n.x - t.x) + sq((n.y - t.y) * 1.5);
        if (d < bd) {
            bd = d;
            best = k;
        }
    }
    return best;
}

export {
    AIM_N
};
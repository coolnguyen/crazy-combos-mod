/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */








import {
    clamp
} from '../../src/shared.js';
import {
    stabTarget
} from '../../src/combat/gun.js';
import {
    traceShot,
    hitRadius,
    drawAimError,
    aimSigmaDeg,
    bankSightOdds,
    aimFor,
    eyeLine,
    seesBody,
    reach,
    drillsWalls
} from './shot.js';
import {
    rollCombatStyle,
    hitChance,
    buildProfile,
    pressure,
    reactionDelay
} from './combat.js';
import {
    PRESETS,
    presetDials
} from './presets.js';
import {
    counterPlan,
    mergeDials,
    minFoeDist,
    homingThreat,
    hideFrom,
    cloudAt
} from './counters.js';
import {
    pickSpot
} from './spots.js';
import {
    createPerception
} from './perceive.js';
import {
    getBakedGraph,
    segAtBody,
    nodeOnSeg,
    dijkstraFrom,
    dijkstraTo,
    routeTo,
    nearestNode,
    nodeMeta,
} from './nav/baked.js';
import {
    readStims,
    createStimMind
} from './stims.js';
import {
    executorStep,
    edgeFilter
} from './nav/executor.js';
import {
    createPredictor
} from './nav/predict.js';
import {
    PROGRAMS
} from './nav/programs.js';
import {
    loadMoveNet,
    createNetDriver,
    handicap,
    routePath,
    trackRoute
} from './nav/movenet.js';
import {
    createFeaturizer
} from './brain/features.js';
import {
    EVERY as BRAIN_EVERY,
    AIM_BINS_DEG
} from './brain/spec.js';

const DEG = Math.PI / 180;
const EDGE_MARGIN = 170;
const ANY_OWNER = () => true;
const EDGE_PANIC = 44;
const DEFAULT_WORLD_W = 1920;
const DEFAULT_WORLD_H = 1080;











const CORNER_CAMP_R = 340;


const STANDOFF_QUIET = 8;
const STUCK_WIN = 1.5;
const STUCK_VAR = 60;
const STUCK_XSPAN = 70;
const STUCK_PROGRESS = 45;
const BLACK_T = 6;
const ROAM_REPLAN = 0.7;

const IDLE_ACT = {
    go: -1,
    micro: 4,
    crouch: 0,
    shot: 0,
    aim: 4,
    fire: 0,
    block: 0
};
















const blockGateOf = (P) => clamp(P.blockSkill / 0.45, 0, 1);







export function gatePredictor(predict, n) {
    let k = 0;
    const gated = (me, e, g, next) => (n > 0 && k++ % n === 0 ? predict(me, e, g, next) : -1);
    gated.check = predict.check;
    return gated;
}
const LOOK_T = 1.2;


export function createReflex({
    game,
    skill,
    rng = Math.random,
    myIndex = 1,
    isEnemy = null,
    baked = true,
    counters = true,
    darkness = true,
    reactions = true,
    tunnels = true,
    standoff = true,
    graphFor = null,
    brain = null,
    noArms = false,
    tier = null
}) {









    const opts = {
        baked,
        counters,
        reactions,
        tunnels,
        standoff
    };




    const FS = tier && tier.fs > 1 ? tier.fs | 0 : 1;
    const BRAIN_N = tier && tier.brainEvery > 0 ? Math.max(1, Math.round(tier.brainEvery / FS)) : BRAIN_EVERY;


    let drive = !!brain && brain.mode === 'drive';
    const featurizer = brain && brain.featurize !== false ? createFeaturizer() : null;


    const percept = darkness ? createPerception({
        game
    }) : null;

    const style = skill.combat || rollCombatStyle(null, skill.baseSkill || 0.5);


    let presetName = 'standard';
    let pd = presetDials('standard');
    let pstyle = style;


    let cplan = counterPlan(null, null);
    let cplanKey = '';

    function setPreset(name) {
        presetName = PRESETS[name] ? name : 'standard';
        applyDials();
    }

    function applyDials() {
        pd = mergeDials(presetDials(presetName), cplan);
        pstyle = {
            ...style,
            w: {
                ...style.w,
                cover: style.w.cover * pd.coverMul,
                height: style.w.height * pd.heightMul,
                exposure: style.w.exposure * pd.exposureMul,
                line: style.w.line * pd.lineMul,
            },
        };
    }



    const enemyIdx = isEnemy || ((i) => i !== myIndex);



    function pickFoe(me) {
        const ps = game.players || [];
        let best = null,
            bestD = Infinity;
        let any = null,
            anyD = Infinity;
        let nEnemy = 0;
        for (let i = 0; i < ps.length; i++)
            if (i !== myIndex && enemyIdx(i) && ps[i] && !ps[i].dead && !ps[i].hidden) nEnemy++;
        for (let i = 0; i < ps.length; i++) {
            if (i === myIndex || !enemyIdx(i)) continue;
            const p = ps[i];
            if (!p) continue;
            const dx = p.x - me.x,
                dy = p.y - me.y;
            let d = dx * dx + dy * dy;
            if (d < anyD) {
                anyD = d;
                any = p;
            }
            if (p.dead || p.hidden) continue;



            if (nEnemy > 1) d *= foeWeight(me, p, i);
            if (d < bestD) {
                bestD = d;
                best = p;
            }
        }
        if (best && nEnemy > 1) st.foeIdx = best.index;
        return best || any;
    }

    function foeWeight(me, p, i) {
        const ps = game.players || [];
        let w = 1;

        for (let j = 0; j < ps.length; j++) {
            const a = ps[j];
            if (j === myIndex || enemyIdx(j) || !a || a.dead || a.hidden) continue;
            let near = -1,
                nd = Infinity;
            for (let k = 0; k < ps.length; k++) {
                const e = ps[k];
                if (k === j || !enemyIdx(k) || k === myIndex || !e || e.dead || e.hidden) continue;
                const dd = (e.x - a.x) ** 2 + (e.y - a.y) ** 2;
                if (dd < nd) {
                    nd = dd;
                    near = k;
                }
            }
            if (near === i && nd < 900 * 900) w *= 0.45;
        }


        w *= 0.7 + 0.3 * Math.max(0, Math.min(1, p.hp / Math.max(1, p.maxHp)));
        if (p.ggShield > 0 || p.invulnT > 0) w *= 12;

        if (st.foeIdx === i) w *= 0.75;
        return w;
    }
    const st = {
        now: 0,

        perT: -1,
        px: 0,
        py: 0,
        pvx: 0,
        pvy: 0,
        errA: 0,

        losT: -1,
        losClear: false,

        errDrawn: false,
        lastAmmo: Infinity,
        bankOn: false,
        bankK: 0,
        bankA: 0,
        bankSearchT: -1e9,
        lookT: -1e9,
        see1: false,
        see2: false,


        hitP: 0,
        clearT: 0,
        noShotT: 0,

        aimA: 0,
        idleA: null,
        seenX: 0,
        seenY: 0,
        seenT: -1e9,

        foeIdx: -1,
        punishT: 0,
        hideT: 0,
        quietFoe: -1,
        foeQuietT: 0,
        foeAmmoPrev: 0,
        foeRelPrev: false,
        myRelPrev: false,

        fighting: false,
        spotAt: 0,
        spotHoldT: 0,
        spotX: 0,
        lastHp: -1,

        peekN: 0,
        duckT: 0,


        inLine: false,
        inLineT: 0,
        lineReact: false,
        lineDelay: 0,
        lineCd: 0,
        dodgeT: 0,
        dodgeDir: 0,
        dodgeJump: false,

        homT: -1,
        homDelay: 0,
        homReact: false,
        homActed: false,
        fleeT: 0,
        fleeDir: 0,
        fleeJump: false,
        fleeX: null,

        mode: 'engage',
        modeT: 0,
        repoDir: 0,
        stuckT: 0,
        losBlockedT: 0,
        suppressT: 0,
        strafeDir: 1,
        strafeT: 0,
        fireGate: true,
        fireGateT: 0,
        holdJumpT: 0,
        wallJumpCd: 0,
        slideT: 0,
        dropT: 0,

        threatAt: -1,
        threatRoll: false,
        threatPlanAt: 0,
        threatCd: 0,


        hist: [],
        histT: -1,
        cornerT: 0,
        roamT: 0,
        roamGoal: null,
        roamPlanT: -1e9,
        escapeT: 0,
        escapeDir: 1,
        escapeTry: 0,
        climbT: 0,
        climbDir: 1,
        climbCd: 0,
        climbBestY: 0,
        climbGainT: 0,
        lastMoveX: 0,
        holding: false,


        blindN: 0,

        prevJump: false,
        prevShoot: false,
        prevBlock: false,


        hitAt: -1e9,
        shoveT: -1e9,
        staggerT: 0,
        meVx: 0,
        meVy: 0,

        fr: 0,
        roundT: 0,
        bAct: null,
        bWin: null,
        prevAct: null,
        bCur: -1,
        winF: 0,
        bRoute: -1,
        bRouteT: -9,
    };


    if (game.events && game.events.on) {
        game.events.on('hit', (e) => {
            if (e && e.target && e.target.index === myIndex && !e.parried && e.kind !== 'cloud') st.hitAt = st.now;
        });
    }


    let WORLD_W = DEFAULT_WORLD_W;
    let WORLD_H = DEFAULT_WORLD_H;

    function zeroInput(inp) {
        inp.moveX = 0;
        inp.moveY = 0;
        inp.jumpPressed = false;
        inp.jumpHeld = false;
        inp.shootPressed = false;
        inp.shootHeld = false;
        inp.blockPressed = false;
        inp.crouchHeld = false;
        inp.confirmPressed = false;
        inp.leftPressed = false;
        inp.rightPressed = false;
        inp.pausePressed = false;
        st.prevJump = st.prevShoot = st.prevBlock = false;
    }


    function groundBelow(x, yTop, depth) {
        const slabs = (game.map && game.map.slabs) || [];
        let best = null;
        for (const s of slabs) {
            if (x < s.x || x > s.x + s.w) continue;
            if (s.y >= yTop - 4 && s.y <= yTop + depth) {
                if (best === null || s.y < best) best = s.y;
            }
        }
        return best;
    }



    function faceAhead(me, dir, reach = 12) {
        const slabs = (game.map && game.map.slabs) || [];
        const r = me.radius;
        const px = me.x + dir * (r + reach);
        let top = null;
        for (const s of slabs) {
            if (px < s.x || px > s.x + s.w) continue;
            if (s.y < me.y + r * 0.9 && s.y + s.h > me.y - r * 0.9) {
                if (top === null || s.y < top) top = s.y;
            }
        }
        return top;
    }







    function hopUseful(me, dir) {
        if (!dir) return true;
        const slabs = (game.map && game.map.slabs) || [];
        const r = me.radius;
        const top = faceAhead(me, dir);
        if (top === null) return true;
        if ((me.y + r) - top > JUMP_REACH) return false;
        return freeAt(slabs, me.x + dir * (r + 26), top - r - CLEAR_PAD, r);
    }






    function arcClearFrom(ox, oy, ax, ay, s, tx, ty) {
        return traceShot(game.map, ox, oy, myR, ax, ay, s, tx, ty, foeR, 0) === 0;
    }

    let myR = 54,
        foeR = 68;

    function seesBounce(k) {
        return k === 1 ? st.see1 : k === 2 ? st.see2 : false;
    }




    function findBank(me, s, tx, ty, nb) {
        const N = 180;
        let bestA = 0,
            bestK = 99;



        const minK = st.see1 ? 1 : 2;
        for (let i = 0; i < N; i++) {
            const a = (i / N) * Math.PI * 2;
            const k = traceShot(game.map, me.x, me.y, me.radius, Math.cos(a), Math.sin(a), s, tx, ty, foeR, bestK < 99 ? Math.min(nb, bestK - 1) : nb);
            if (k >= 1 && k < bestK && seesBounce(k)) {
                bestK = k;
                bestA = a;
                if (bestK <= minK) break;
            }
        }
        if (bestK === 99) {
            st.bankK = 0;
            return;
        }
        const stp = 0.25 * DEG;
        const lands = (a) => traceShot(game.map, me.x, me.y, me.radius, Math.cos(a), Math.sin(a), s, tx, ty, foeR, nb) === bestK;
        let lo = bestA,
            hi = bestA;
        for (let j = 1; j <= 16 && lands(bestA - j * stp); j++) lo = bestA - j * stp;
        for (let j = 1; j <= 16 && lands(bestA + j * stp); j++) hi = bestA + j * stp;
        st.bankA = (lo + hi) / 2;
        st.bankK = bestK;
    }















    const JUMP_REACH = 205;
    const HOP_SPAN = 380;
    const CLEAR_PAD = 10;







    const MIN_SEG = 24;
    let navCache = null;


    function freeAt(slabs, x, y, r) {



        const rr = (r - 0.5) * (r - 0.5);
        for (const s of slabs) {
            const cx = x < s.x ? s.x : x > s.x + s.w ? s.x + s.w : x;
            const cy = y < s.y ? s.y : y > s.y + s.h ? s.y + s.h : y;
            const dx = x - cx,
                dy = y - cy;
            if (dx * dx + dy * dy < rr) return false;
        }
        return true;
    }


    function laneFree(slabs, x0, y0, x1, y1, r) {
        const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 16));
        for (let i = 0; i <= n; i++) {
            const t = i / n;
            if (!freeAt(slabs, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r)) return false;
        }
        return true;
    }



    function standXs(S, maxInset = 30) {
        const inset = Math.min(maxInset, (S.x1 - S.x0) * 0.25);
        const a = S.x0 + inset,
            b = S.x1 - inset;
        const out = [];
        const n = Math.max(1, Math.min(8, Math.floor((b - a) / 60)));
        for (let k = 0; k <= n; k++) out.push(a + (b - a) * (k / n));
        return out;
    }












    function transition(slabs, A, B, r) {
        const standA = A.y - r;
        const standB = B.y - r;
        const apexY = Math.min(A.y, B.y) - r - CLEAR_PAD;
        if (standA - apexY > JUMP_REACH) return null;
        const got = tryTransition(slabs, A, B, r, standA, standB, apexY, 30);
        return got || tryTransition(slabs, A, B, r, standA, standB, apexY, 3);
    }

    function tryTransition(slabs, A, B, r, standA, standB, apexY, launchInset) {
        let best = null;
        for (const ax of standXs(A, launchInset)) {


            if (!laneFree(slabs, ax, standA - 8, ax, apexY, r)) continue;
            for (const bx of standXs(B)) {
                const span = Math.abs(bx - ax);
                if (span > HOP_SPAN || (best && span >= best.span)) continue;
                if (!laneFree(slabs, bx, apexY, bx, standB, r)) continue;
                if (!laneFree(slabs, ax, apexY, bx, apexY, r)) continue;
                best = {
                    ax,
                    bx,
                    span,
                    apexY,
                    up: B.y < A.y - 2
                };
            }
        }
        return best;
    }

    function buildNav(slabs, r) {
        const clear = r * 2 + 8;
        const segs = [];
        for (const s of slabs) {
            const cuts = [];
            for (const o of slabs) {
                if (o === s) continue;
                const ob = o.y + o.h;
                const blocks = (ob <= s.y && ob > s.y - clear) || (o.y < s.y && ob > s.y);
                if (blocks && o.x - r < s.x + s.w && o.x + o.w + r > s.x) cuts.push([o.x - r, o.x + o.w + r]);
            }
            let ivs = [
                [s.x, s.x + s.w]
            ];
            for (const c of cuts) {
                const out = [];
                for (const iv of ivs) {
                    if (c[1] <= iv[0] || c[0] >= iv[1]) {
                        out.push(iv);
                        continue;
                    }
                    if (c[0] > iv[0]) out.push([iv[0], c[0]]);
                    if (c[1] < iv[1]) out.push([c[1], iv[1]]);
                }
                ivs = out;
            }
            for (const iv of ivs) {
                if (iv[1] - iv[0] >= MIN_SEG) segs.push({
                    y: s.y,
                    x0: iv[0],
                    x1: iv[1],
                    slab: s
                });
            }
        }
        const adj = segs.map(() => []);
        for (let i = 0; i < segs.length; i++) {
            for (let j = 0; j < segs.length; j++) {
                if (i === j) continue;
                const tr = transition(slabs, segs[i], segs[j], r);
                if (tr) adj[i].push({
                    j,
                    tox: tr.ax,
                    lx: tr.bx,
                    apexY: tr.apexY,
                    up: tr.up
                });
            }
        }
        return {
            segs,
            adj
        };
    }




    const navBlack = new Map();

    function blacklist(key, secs = BLACK_T) {
        navBlack.set(key, st.now + secs);
    }

    function isBlack(key) {
        const t = navBlack.get(key);
        if (t === undefined) return false;
        if (t <= st.now) {
            navBlack.delete(key);
            return false;
        }
        return true;
    }

    function getNav(r) {
        const m = game.map;
        if (!m || !m.slabs || !m.slabs.length) return null;
        if (!navCache || navCache.mapRef !== m || Math.abs(navCache.r - r) > 3) {
            const built = buildNav(m.slabs, r);
            navCache = {
                mapRef: m,
                r,
                segs: built.segs,
                adj: built.adj
            };
            navBlack.clear();
            st.nav = null;
        }
        return navCache;
    }


    function cornerness(x, y) {
        const R = Math.min(950, Math.min(WORLD_W, WORLD_H) * 0.35);
        let worst = 0;
        for (const cx of [0, WORLD_W]) {
            for (const cy of [0, WORLD_H]) {
                const d = Math.hypot(x - cx, y - cy);
                const v = d >= R ? 0 : 1 - d / R;
                if (v > worst) worst = v;
            }
        }
        return worst;
    }







    function posPenalty(navd, i, x, y) {
        const deg = navd.adj[i].length;
        const dead = deg <= 1 ? 1500 : deg === 2 ? 450 : 0;
        const thin = Math.max(0, 5 - deg) * 90;
        const c = cornerness(x, y);
        const off = Math.abs(x - WORLD_W / 2) / Math.max(1, WORLD_W / 2);
        return dead + thin + c * c * 2600 + off * off * 240;
    }


    function bfs(navd, cur) {
        const n = navd.segs.length;
        const prev = new Array(n).fill(-2);
        const hops = new Array(n).fill(Infinity);
        const via = new Array(n).fill(null);
        const q = [cur];
        prev[cur] = -1;
        hops[cur] = 0;
        for (let h = 0; h < q.length; h++) {
            const i = q[h];
            for (const e of navd.adj[i]) {
                if (prev[e.j] !== -2) continue;
                if (isBlack(`${i}>${e.j}`)) continue;
                prev[e.j] = i;
                via[e.j] = e;
                hops[e.j] = hops[i] + 1;
                q.push(e.j);
            }
        }
        return {
            prev,
            hops,
            via
        };
    }


    function commitRoute(b, goalSeg, targetX, kind) {
        const path = [];
        for (let i = goalSeg; i !== -1; i = b.prev[i]) path.push(i);
        path.reverse();


        const legs = [];
        for (let k = 1; k < path.length; k++) {
            const e = b.via[path[k]];
            legs.push({
                fromSeg: path[k - 1],
                toSeg: path[k],
                tox: e.tox,
                lx: e.lx,
                apexY: e.apexY,
                up: e.up,
            });
        }
        if (!legs.length) return false;
        st.nav = {
            legs,
            i: 0,
            age: 0,
            lostT: 0,
            goalSeg,
            targetX,
            dropDir: 0,
            kind
        };
        return true;
    }











    function segAt(navd, x, y, r, maxD = 170) {
        let best = -1;
        let bestD = Infinity;
        for (let i = 0; i < navd.segs.length; i++) {
            const g = navd.segs[i];
            if (Math.abs(y - (g.y - r)) >= 36) continue;
            const d = x < g.x0 ? g.x0 - x : x > g.x1 ? x - g.x1 : 0;
            if (d < bestD) {
                bestD = d;
                best = i;
            }
        }
        return bestD <= maxD ? best : -1;
    }
    const PLAN_SEG_D = 430;


    function lowCeiling(me) {
        const slabs = (game.map && game.map.slabs) || [];
        const foot = me.y + (me.bodyRadius || me.radius);
        const top = foot - me.radius * 2 - 4;
        for (const s of slabs) {
            if (s.x > me.x + me.radius || s.x + s.w < me.x - me.radius) continue;
            const b = s.y + s.h;
            if (b > top && b <= foot - 4) return true;
        }
        return false;
    }




    function slotAhead(me, dir) {
        const slabs = (game.map && game.map.slabs) || [];
        const foot = me.y + me.radius;
        const edge = me.x + dir * me.radius;
        let best = null;
        for (const s of slabs) {
            const near = dir > 0 ? s.x - edge : edge - (s.x + s.w);
            if (near < -me.radius * 0.45 || near > 70) continue;
            const b = s.y + s.h;
            if (b > foot - me.radius * 1.9 && b < foot - me.radius * 1.25 && (best === null || near < best)) best = near;
        }
        return best;
    }





    function standY(me) {
        return me.y + (me.bodyRadius || me.radius) - me.radius;
    }


    function walkClear(x0, x1, y, r) {
        const slabs = (game.map && game.map.slabs) || [];
        const a = Math.min(x0, x1),
            b = Math.max(x0, x1);
        for (const s of slabs) {
            if (s.x + s.w < a || s.x > b) continue;
            if (s.y < y + r * 0.9 && s.y + s.h > y - r * 0.9) return false;
        }
        return true;
    }







    const useBaked = opts.baked !== false;

    function bakedGraph(me) {
        if (!useBaked) return null;

        if (graphFor) return graphFor(game.map, me.radius, !!(game.mods && game.mods.lowgrav));
        return getBakedGraph(game.map, me.radius, !!(game.mods && game.mods.lowgrav));
    }


    const bakedMeta = nodeMeta;

    function bakedCur(g, me) {
        if (!me.grounded) return -1;
        const sg = segAtBody(g, me.x, me.y, me.radius);
        return sg < 0 ? -1 : nodeOnSeg(g, sg, me.x);
    }






    let stimMind = null;
    const stimFields = new Map();

    function stimTick(me, foe, g, dt) {
        st.stimAt = (st.stimAt || 0) - dt;
        if (st.stimAt > 0) return;
        st.stimAt = 0.25;
        const spots = readStims(game);
        if (!spots.length || !g) {
            st.stimGoal = null;
            return;
        }
        if (!stimMind) stimMind = createStimMind({
            rng,
            q: style.q,
            archetype: skill.archetype,
            ease: skill.ease || null
        });
        const mine = bakedCur(g, me);
        const myNode = mine >= 0 ? mine : nearestNode(g, me.x, me.y);
        const foeNode = foe && !foe.dead ? nearestNode(g, foe.x, foe.y) : -1;
        const view = [];
        for (const sp of spots) {
            const node = nearestNode(g, sp.x, sp.y);
            if (node < 0) continue;
            let f = stimFields.get(node);
            if (!f || f.g !== g || st.now - f.at > 2) {
                f = {
                    g,
                    at: st.now,
                    D: dijkstraTo(g, node, bakedBan)
                };
                stimFields.set(node, f);
            }
            const secs = (n) => (n >= 0 && Number.isFinite(f.D.dist[n]) ? f.D.dist[n] / 60 : Infinity);
            view.push({
                i: sp.i,
                x: sp.x,
                y: sp.y,
                node,
                up: !!sp.up,
                readyIn: +sp.readyIn || 0,
                myT: secs(myNode),
                foeT: secs(foeNode)
            });
        }
        const goal = stimMind.decide({
            now: st.now,
            hp: me.hp,
            maxHp: me.maxHp,
            foeHp: foe ? foe.hp : 0,
            foeMaxHp: foe ? foe.maxHp : 1,
            foeDead: !foe || foe.dead || foe.hidden,
            foeDist: foe ? Math.hypot(foe.x - me.x, foe.y - me.y) : Infinity,
            spots: view,
        });
        const v = goal ? view.find((x) => x.i === goal.i) : null;
        st.stimGoal = v ? {
            i: v.i,
            node: v.node,
            x: v.x,
            y: v.y,
            why: goal.why
        } : null;
        st.stimView = view;
    }

    const noSlide = opts.tunnels === false;
    const bakedBlack = (e) => (noSlide && e.slide) || (navBlack.size > 0 && isBlack(`b:${e.from}>${e.to}`));
    let bakedBan = bakedBlack;

    function bakedPenalty(g, i) {
        const m = bakedMeta(g);
        const n = g.nodes[i];
        const deg = m.segDeg[n.seg];
        const dead = deg <= 1 ? 1500 : deg === 2 ? 450 : 0;
        const c = cornerness(n.x, n.y);
        const off = Math.abs(n.x - WORLD_W / 2) / Math.max(1, WORLD_W / 2);
        const edge = (n.x < EDGE_MARGIN || n.x > WORLD_W - EDGE_MARGIN) ? 900 : 0;
        return (m.trapped[i] ? 1e6 : 0) + dead + Math.max(0, 5 - deg) * 90 + c * c * 2600 + off * off * 240 + edge;
    }






    const moveNet = opts.moveNet === false ? null : loadMoveNet();

    const predictor = createPredictor(game);
    st.predictor = predictor;


    const tierPredict = tier && tier.predictEvery !== 1 ? gatePredictor(predictor, tier.predictEvery | 0) : predictor;

    function moveHandicap() {
        const h = clamp((0.75 - skill.params.mobility) / 0.45, 0, 1);




        return drive ? Math.min(h, brain.moveCap ?? 0.12) : h;
    }








    function sloppyProg(prog, e) {
        let p = st.slopP * (st.losClear ? 1.7 : 1);
        if (e && e.fly) p *= (brain && brain.slopFly !== undefined ? brain.slopFly : 0.8);
        if (!(p > 0) || rng() > p) return prog;
        st.slopN = (st.slopN || 0) + 1;
        const r = rng();
        if (r < 0.5 && prog.jump) return { ...prog,
            jump: Math.max(4, Math.round(prog.jump * (0.72 + rng() * 0.16)))
        };
        if (r < 0.8 && prog.run) return { ...prog,
            run: Math.max(0, prog.run - (3 + ((rng() * 6) | 0)))
        };
        return { ...prog,
            k: Math.max(0, prog.k + (rng() < 0.5 ? -4 : 5))
        };
    }

    function commitBaked(g, D, cur, goal, kind) {
        const steps = routeTo(g, D, goal);
        if (!steps) return false;
        if (!steps.length) steps.push({
            kind: 'walk',
            to: goal
        });
        const h = moveHandicap();
        st.nav = {
            baked: true,
            g,
            steps,
            si: 0,
            runner: null,
            runFrames: 0,
            pauseF: handicap(h).pauseF,
            slop: sloppyProg,
            tr: routePath(g, cur, steps),
            driver: moveNet && h < 1 && FS === 1 ? createNetDriver(moveNet, h) : null,
            predict: drive && brain.chain !== false ? tierPredict : null,
            onBadEdge: (e) => blacklist(`b:${e.from}>${e.to}`, 8),
            age: 0,
            lostT: 0,
            goalSeg: -1,
            goalNode: goal,
            targetX: g.nodes[goal].x,
            dropDir: 0,
            kind,
            legs: [],
            i: 0,
        };
        if (FS > 1) st.nav.fs = FS;
        return true;
    }










    function routeCost() {
        const j = st.routeJitter;
        const tech = st.techMood || 1;
        if (!(j > 0) && tech === 1) return null;
        const salt = st.routeSalt | 0;
        return (e) => {
            const flashy = e.chim || PROGRAMS[e.prog].air === 'climb';
            let c = e.cost * (flashy ? tech : 1);
            if (j > 0) {
                let h = Math.imul(e.from + 1, 73856093) ^ Math.imul(e.to + 1, 19349663) ^ salt;
                h = Math.imul(h ^ (h >>> 15), 2246822507);
                h ^= h >>> 13;
                c *= 1 + ((h >>> 0) / 4294967296 * 2 - 1) * j;
            }
            return c;
        };
    }

    function planRoamBaked(g, me, gx, gy) {
        bakedBan = edgeFilter(me, bakedBlack, moveHandicap() < 0.5, g, drive && brain.chain !== false);
        const cur = bakedCur(g, me);
        if (cur < 0) return false;
        const D = dijkstraFrom(g, cur, bakedBan, routeCost());
        let best = -1,
            bestC = Infinity;
        for (let i = 0; i < g.nodes.length; i++) {
            if (!Number.isFinite(D.dist[i]) || (i !== cur && isBlack(`n:b${i}`))) continue;
            const n = g.nodes[i];
            const c = Math.hypot(gx - n.x, gy - n.y) + D.dist[i] * 2.5 + bakedPenalty(g, i);
            if (c < bestC) {
                bestC = c;
                best = i;
            }
        }
        if (best < 0) return false;
        if (g.nodes[best].seg === g.nodes[cur].seg && Math.abs(g.nodes[best].x - me.x) < 60) return false;
        return commitBaked(g, D, cur, best, 'roam');
    }

    function planVantageBaked(g, me, s, tx, ty) {
        bakedBan = edgeFilter(me, bakedBlack, moveHandicap() < 0.5, g, drive && brain.chain !== false);
        const cur = bakedCur(g, me);
        if (cur < 0) return false;
        const D = dijkstraFrom(g, cur, bakedBan, routeCost());
        let best = -1,
            bestC = Infinity;
        for (let i = 0; i < g.nodes.length; i++) {
            if (!Number.isFinite(D.dist[i]) || (i !== cur && isBlack(`n:b${i}`))) continue;
            const n = g.nodes[i];
            if (n.x < EDGE_MARGIN || n.x > WORLD_W - EDGE_MARGIN) continue;
            const d = Math.hypot(tx - n.x, ty - n.y);
            if (d < 150 || d > reach(s) * 0.85) continue;
            const c = D.dist[i] * 12 + bakedPenalty(g, i) * 0.6;
            if (c >= bestC) continue;
            const a = aimFor(s, n.x, n.y, tx, ty);
            if (!arcClearFrom(n.x, n.y, a.x, a.y, s, tx, ty)) continue;
            bestC = c;
            best = i;
        }
        if (best < 0) return false;
        if (best === cur || (g.nodes[best].seg === g.nodes[cur].seg && Math.abs(g.nodes[best].x - me.x) < 40)) return false;
        return commitBaked(g, D, cur, best, 'vantage');
    }




    function cloudOver(p, r) {
        const P = game.proj;
        if (!P || !P.clouds) return false;
        for (const c of P.clouds) {
            if (c.active && c.t < c.dur - 0.6 && Math.hypot(p.x - c.x, p.y - c.y) < c.r + r) return true;
        }
        return false;
    }

    function planSpot(me, foe, s, purpose, prefRange, maxT = 0) {
        const g = bakedGraph(me);
        if (!g) return false;
        bakedBan = edgeFilter(me, bakedBlack, moveHandicap() < 0.5, g, drive && brain.chain !== false);
        const cur = bakedCur(g, me);
        if (cur < 0) return false;
        const D = dijkstraFrom(g, cur, bakedBan, routeCost());
        const res = pickSpot({
            g,
            D,
            cur,
            map: game.map,
            me,
            foe,
            s,
            style: pstyle,
            rng,
            purpose,
            maxT,
            foeX: st.px,
            foeY: st.py,
            penalty: (i) => bakedPenalty(g, i),
            banned: (i) => isBlack(`n:b${i}`) || (opts.reactions && cloudOver(g.nodes[i], me.radius)),
            inBounds: (n) => n.x >= EDGE_MARGIN && n.x <= WORLD_W - EDGE_MARGIN,
            prefRange,
            maxFireDist: style.maxFireDist,
            sigma: aimSigmaDeg(skill.params.aimJitterDeg) * DEG,
        });
        const best = res.node;
        if (best === cur || (g.nodes[best].seg === g.nodes[cur].seg && Math.abs(g.nodes[best].x - me.x) < 40)) return false;
        if (!commitBaked(g, D, cur, best, 'spot')) return false;
        st.nav.purpose = purpose;
        return true;
    }







    function followBaked(me) {
        const nv = st.nav;
        let d = executorStep(nv, me);


        const cur = nv.steps[nv.si];
        if (!nv.driver || (d && d.slide) || (cur && cur.kind === 'edge' && cur.e.slide)) {
            nv.slideDrive = d && d.slide ? d : null;
            return d && {
                moveX: d.moveX,
                jump: false,
                jumpHeld: d.jumpHeld,
                crouch: !!d.crouch,
                running: !!d.running,
                waiting: !!d.waiting,
                drift: !!d.drift
            };
        }


        if (trackRoute(nv.g, nv.tr, me) === 'lost') return null;
        if (!d && me.grounded) {

            const cur = bakedCur(nv.g, me);
            if (cur >= 0) {
                const steps = routeTo(nv.g, dijkstraFrom(nv.g, cur, bakedBan, routeCost()), nv.goalNode);
                if (steps) {
                    Object.assign(nv, {
                        steps: steps.length ? steps : [{
                            kind: 'walk',
                            to: nv.goalNode
                        }],
                        si: 0,
                        runner: null,
                        tr: routePath(nv.g, cur, steps)
                    });
                    d = executorStep(nv, me);
                }
            }
        }
        const a = nv.driver.step(nv.g, nv.tr, me, game, d);
        return {
            moveX: a.moveX,
            jump: false,
            jumpHeld: a.jumpHeld,
            crouch: a.crouch,
            running: !!(d && d.running)
        };
    }





    function lostClock(nv, drv, dt) {
        if (!drv) nv.lostT = (nv.lostT || 0) + dt;
        else if (!drv.drift) nv.lostT = 0;
    }


    function planNav(me, s, tx, ty) {
        const bg = bakedGraph(me);
        if (bg && planVantageBaked(bg, me, s, tx, ty)) return true;
        if (bg && (!me.grounded || bakedCur(bg, me) >= 0)) return false;
        const navd = getNav(me.radius);
        if (!navd) return false;
        const cur = segAt(navd, me.x, me.y, me.radius, PLAN_SEG_D);
        if (cur < 0) return false;
        const {
            segs
        } = navd;
        const n = segs.length;
        const b = bfs(navd, cur);
        let best = null;
        for (let i = 0; i < n; i++) {
            if (!Number.isFinite(b.hops[i])) continue;
            if (i !== cur && isBlack(`n:${i}`)) continue;
            const seg = segs[i];
            const cy = seg.y - me.radius;
            const x0 = Math.max(seg.x0 + 24, EDGE_MARGIN);
            const x1 = Math.min(seg.x1 - 24, WORLD_W - EDGE_MARGIN);
            if (x1 < x0) continue;
            const stepX = Math.max(60, (x1 - x0) / 6);
            for (let x = x0; x <= x1 + 1; x += stepX) {
                const d = Math.hypot(tx - x, ty - cy);
                if (d < 150 || d > reach(s) * 0.85) continue;
                const a = aimFor(s, x, cy, tx, ty);
                if (!arcClearFrom(x, cy, a.x, a.y, s, tx, ty)) continue;


                const cost = b.hops[i] * 700 + Math.abs(x - me.x) +
                    Math.max(0, me.y - seg.y) * 0.5 + posPenalty(navd, i, x, cy) * 0.6;
                if (!best || cost < best.cost) best = {
                    seg: i,
                    x,
                    cost
                };
            }
        }
        if (!best) return false;
        if (best.seg === cur && Math.abs(best.x - me.x) < 40) return false;
        return commitRoute(b, best.seg, best.x, 'vantage');
    }









    function planRoamTo(me, gx, gy) {
        const bg = bakedGraph(me);
        if (bg && planRoamBaked(bg, me, gx, gy)) return true;
        if (bg && (!me.grounded || bakedCur(bg, me) >= 0)) return false;
        const navd = getNav(me.radius);
        if (!navd) return false;
        const cur = segAt(navd, me.x, me.y, me.radius, PLAN_SEG_D);
        if (cur < 0) return false;
        const b = bfs(navd, cur);
        let best = null;
        for (let i = 0; i < navd.segs.length; i++) {
            if (!Number.isFinite(b.hops[i])) continue;
            if (i !== cur && isBlack(`n:${i}`)) continue;
            const g = navd.segs[i];
            const cy = g.y - me.radius;
            const x0 = Math.max(g.x0 + 24, Math.min(EDGE_MARGIN, g.x1 - 24));
            const x1 = Math.min(g.x1 - 24, Math.max(WORLD_W - EDGE_MARGIN, g.x0 + 24));
            if (x1 < x0) continue;
            const x = clamp(gx, x0, x1);




            const cost = Math.hypot(gx - x, gy - cy) + b.hops[i] * 130 + posPenalty(navd, i, x, cy);
            if (!best || cost < best.cost) best = {
                seg: i,
                x,
                cost
            };
        }
        if (!best) return false;
        if (best.seg === cur) {
            if (Math.abs(best.x - me.x) < 60) return false;


            st.nav = {
                legs: [],
                i: 0,
                age: 0,
                lostT: 0,
                goalSeg: cur,
                targetX: best.x,
                dropDir: 0,
                kind: 'roam'
            };
            return true;
        }
        return commitRoute(b, best.seg, best.x, 'roam');
    }






    function centralGoal(me) {
        const mid = {
            x: WORLD_W / 2,
            y: WORLD_H / 2
        };
        const navd = getNav(me.radius);
        if (!navd) return mid;
        const cur = segAt(navd, me.x, me.y, me.radius, PLAN_SEG_D);
        if (cur < 0) return mid;
        const b = bfs(navd, cur);
        let best = null;
        for (let i = 0; i < navd.segs.length; i++) {
            if (i === cur || !Number.isFinite(b.hops[i]) || isBlack(`n:${i}`)) continue;
            const g = navd.segs[i];
            const x = clamp((g.x0 + g.x1) / 2, Math.min(EDGE_MARGIN, g.x1), Math.max(WORLD_W - EDGE_MARGIN, g.x0));
            const y = g.y - me.radius;
            const away = Math.min(1600, Math.hypot(x - me.x, y - me.y));
            const cost = posPenalty(navd, i, x, y) + b.hops[i] * 110 - away * 0.7;
            if (!best || cost < best.cost) best = {
                x,
                y,
                cost
            };
        }
        return best || mid;
    }








    function followNav(me) {
        if (st.nav && st.nav.baked) return followBaked(me);
        const navd = getNav(me.radius);
        const nv = st.nav;
        if (!navd || !nv) return null;
        const brake = () => (Math.abs(me.vx) > 60 ? (me.vx > 0 ? -1 : 1) : 0);

        if (!me.grounded) {
            const leg = nv.legs[nv.i];
            let ax = nv.targetX;
            if (leg) {
                const S = navd.segs[leg.fromSeg];
                const N = navd.segs[leg.toSeg];




                if (nv.dropDir && me.y < S.y + 8) return {
                    moveX: nv.dropDir,
                    jump: false
                };
                nv.dropDir = 0;



                if (leg.up && me.y > leg.apexY) {
                    const slabs = (game.map && game.map.slabs) || [];
                    const d = leg.lx > me.x ? 1 : -1;


                    const look = 20 + Math.abs(me.vx) * 0.1;
                    if (Math.abs(me.vx) < 200 && freeAt(slabs, me.x + d * look, me.y, me.radius)) {
                        return {
                            moveX: d,
                            jump: false
                        };
                    }
                    return {
                        moveX: brake(),
                        jump: false
                    };
                }


                const pad = Math.min(70, Math.max(10, (N.x1 - N.x0) * 0.25));
                ax = clamp(leg.lx, N.x0 + pad, N.x1 - pad);
            }
            return {
                moveX: Math.abs(ax - me.x) > 14 ? (ax > me.x ? 1 : -1) : 0,
                jump: false
            };
        }

        const cur = segAt(navd, me.x, me.y, me.radius);
        if (cur < 0) return null;
        if (cur === nv.goalSeg) {
            const dx = nv.targetX - me.x;
            return {
                moveX: Math.abs(dx) > 26 ? (dx > 0 ? 1 : -1) : 0,
                jump: false
            };
        }
        let li = -1;
        for (let i = 0; i < nv.legs.length; i++) {
            if (nv.legs[i].fromSeg === cur) {
                li = i;
                break;
            }
        }
        if (li < 0) return null;
        if (li !== nv.i) {
            nv.i = li;
            nv.dropDir = 0;
        }
        const leg = nv.legs[li];
        const S = navd.segs[leg.fromSeg];

        if (!leg.up) {

            const dir = leg.lx > leg.tox ? 1 : leg.lx < leg.tox ? -1 :
                (Math.abs(me.x - S.x0) < Math.abs(me.x - S.x1) ? -1 : 1);
            nv.dropDir = dir;
            return {
                moveX: dir,
                jump: false
            };
        }
        const dx = leg.tox - me.x;
        if (Math.abs(dx) > 24) return {
            moveX: dx > 0 ? 1 : -1,
            jump: false
        };
        if (Math.abs(me.vx) > 150) return {
            moveX: brake(),
            jump: false
        };
        return {
            moveX: 0,
            jump: true
        };
    }







    function trackPos(me, goalD, intent) {
        if (st.now - st.histT < 0.1) return;
        st.histT = st.now;
        st.hist.push({
            t: st.now,
            x: me.x,
            y: me.y,
            g: goalD,
            m: intent ? 1 : 0
        });
        while (st.hist.length > 2 && st.now - st.hist[0].t > STUCK_WIN) st.hist.shift();
    }

    function stuckNow() {
        const h = st.hist;
        if (h.length < 12 || st.now - h[0].t < STUCK_WIN * 0.8) return false;
        let tried = 0;
        for (const p of h) tried += p.m;
        if (tried < h.length * 0.7) return false;
        let mx = 0,
            my = 0,
            x0 = Infinity,
            x1 = -Infinity;
        for (const p of h) {
            mx += p.x;
            my += p.y;
            if (p.x < x0) x0 = p.x;
            if (p.x > x1) x1 = p.x;
        }
        mx /= h.length;
        my /= h.length;
        let v = 0;
        for (const p of h) v += (p.x - mx) ** 2 + (p.y - my) ** 2;
        if (Math.sqrt(v / h.length) < STUCK_VAR) return true;
        const progress = h[0].g - h[h.length - 1].g;
        return (x1 - x0) < STUCK_XSPAN && progress < STUCK_PROGRESS;
    }


    function onStuck(me) {
        st.hist.length = 0;
        const navd = getNav(me.radius);
        if (st.nav && st.nav.baked) {
            const step = st.nav.steps[st.nav.si];
            if (step && step.kind === 'edge') blacklist(`b:${step.e.from}>${step.e.to}`);
            else blacklist(`n:b${st.nav.goalNode}`, 4);
            st.nav = null;
        } else if (st.nav && navd) {
            const leg = st.nav.legs[st.nav.i];
            if (leg) blacklist(`${leg.fromSeg}>${leg.toSeg}`);
            else blacklist(`n:${st.nav.goalSeg}`, 4);
            st.nav = null;
        } else if (navd) {
            const cur = segAt(navd, me.x, me.y, me.radius);
            if (cur >= 0) blacklist(`n:${cur}`, 4);
        }


        st.escapeTry = (st.escapeTry + 1) % 3;
        if (st.escapeTry === 1) {
            startClimb(me, st.lastMoveX || 1);
        } else {
            st.escapeDir = st.escapeTry === 2 ? (st.lastMoveX > 0 ? 1 : -1) : (st.lastMoveX > 0 ? -1 : 1);
            st.escapeT = 0.5 + rng() * 0.4;
        }
        st.roamGoal = centralGoal(me);
        st.roamT = Math.max(st.roamT, 3.5);
        st.roamPlanT = -1e9;
    }








    function startClimb(me, dir) {
        if (st.climbCd > 0) return false;
        if (st.nav && st.nav.kind === 'roam' && (st.nav.lostT || 0) < 0.4) return false;
        st.climbDir = dir >= 0 ? 1 : -1;
        st.climbT = 2.6;
        st.climbCd = 7;
        st.climbBestY = me.y;
        st.climbGainT = 0;
        st.wallJumpCd = 0;
        st.nav = null;
        return true;
    }



    function closeWindow() {
        const w = st.bWin;
        st.bWin = null;
        if (!w || w.n < BRAIN_EVERY) return null;
        const c = w.mx;
        const mx = c[0] > c[1] && c[0] >= c[2] ? 0 : c[2] > c[1] && c[2] > c[0] ? 2 : 1;
        const jump = w.jumpF === 0 ? 0 : w.jumpF >= w.n ? 2 : 1;
        const nav = w.navF * 2 > w.n && w.goal >= 0;
        return {
            goNode: nav ? w.goal : -1,
            goKind: nav ? w.kind : null,
            micro: mx * 3 + jump,
            crouch: w.crouchF * 2 >= w.n ? 1 : 0,
            shot: w.bankF * 2 > w.n ? 1 : 0,
            aim: 4,
            fire: w.fire ? 1 : 0,
            block: w.pre ? 2 : w.threat && w.roll ? 1 : 0,

            blockMask: w.pre || w.threat ? 1 : 0,
        };
    }

    function noteWindow(inp, crouch, wantShoot, navUsed, navUsedGoal, crossBlock) {
        const w = st.bWin;
        w.n++;
        w.mx[Math.sign(inp.moveX) + 1]++;
        if (inp.jumpHeld) w.jumpF++;
        if (crouch) w.crouchF++;
        if (wantShoot) w.fire = true;
        if (st.bankOn) w.bankF++;
        if (st.threatAt >= 0) {
            w.threat = true;
            w.roll = st.threatRoll;
        }
        if (crossBlock && inp.blockPressed) w.pre = true;
        if (navUsed && navUsedGoal >= 0 && inp.moveX === clamp(navUsed.moveX, -1, 1)) {
            w.navF++;
            w.goal = navUsedGoal;
            w.kind = st.nav ? st.nav.kind : w.kind;
        }
    }

    function bannedNodes() {
        let out = null;
        for (const [k, t] of navBlack) {
            if (t <= st.now || k.charCodeAt(0) !== 110 || k.charCodeAt(2) !== 98) continue;
            (out ||= new Set()).add(+k.slice(3));
        }
        return out;
    }

    function applyBrainAction(act) {
        if (act) st.bAct = act;
        st.prevAct = st.bAct;
        st.winF = 0;
        if (brain.followRoll && st.threatAt >= 0 && !st.blockPressed && st.bAct) st.threatRoll = st.bAct.block === 1;
    }

    function brainTick(c) {
        let lab = null;
        if (!drive) {
            lab = closeWindow();
            if (lab) st.prevAct = {
                go: lab.goNode,
                micro: lab.micro,
                crouch: lab.crouch,
                fire: lab.fire,
                block: lab.block
            };
        }
        let obs = null;
        if (featurizer) {
            const g = bakedGraph(c.me);
            let cur = -1;
            if (g) {
                cur = bakedCur(g, c.me);
                if (cur >= 0) st.bCur = cur;
                else if (st.bCur >= 0 && st.bCur < g.nodes.length) cur = st.bCur;
            }
            obs = featurizer.observe({
                ...c,
                game,
                st,
                style: pstyle,
                pd,
                myIndex,
                isEnemy: enemyIdx,
                g,
                cur,
                ban: g ? edgeFilter(c.me, bakedBlack, moveHandicap() < 0.5, g, drive && brain.chain !== false) : null,
                penalty: (i) => bakedPenalty(g, i),
                bannedSet: bannedNodes(),
                inBounds: (n) => n.x >= EDGE_MARGIN && n.x <= WORLD_W - EDGE_MARGIN,
                worldW: WORLD_W,
                worldH: WORLD_H,
                navGoal: st.nav && st.nav.baked ? st.nav.goalNode : -1,
                inCloud: !!cloudAt(game, c.me, ANY_OWNER, 10),
                prevAct: st.prevAct,
                feat: brain.feat || null,
            });
        }
        const act = brain.onTick ? brain.onTick(obs, lab) : null;
        if (drive) {


            if (!brain.deferred) applyBrainAction(act);
        } else {
            st.bWin = {
                n: 0,
                mx: [0, 0, 0],
                jumpF: 0,
                crouchF: 0,
                fire: false,
                navF: 0,
                goal: -1,
                threat: false,
                roll: false,
                pre: false,
                bankF: 0
            };
        }
    }

    function update(dt) {
        st.now += dt;
        st.dt = dt;
        drive = !!brain && brain.mode === 'drive';

        const mw = game.map && game.map.world;
        WORLD_W = mw ? mw.w : DEFAULT_WORLD_W;
        WORLD_H = mw ? mw.h : DEFAULT_WORLD_H;
        const inp = (brain && brain.inp) || game.input.players[myIndex];
        const me = game.players && game.players[myIndex];
        if (percept) percept.tick(dt);
        const seenFoe = me ? pickFoe(me) : null;
        const foe = percept && seenFoe ? percept.view(me, seenFoe) : seenFoe;
        st.foeDist = me && foe ? Math.hypot(foe.x - me.x, foe.y - me.y) : Infinity;

        if (game.state !== 'fighting' || !me || me.dead || !me.stats || !foe) {
            if (inp) zeroInput(inp);
            st.fighting = false;
            st.bWin = null;
            return;
        }

        const P = skill.params;
        if (!st.fighting) {


            st.fighting = true;
            st.stimGoal = null;
            st.stimAt = 0;
            if (stimMind) stimMind.reset();
            st.spotAt = st.now + 0.15 + rng() * 0.35;
            st.punishT = st.hideT = st.spotHoldT = 0;
            st.clearT = st.noShotT = 0;
            st.quietFoe = -1;
            st.foeQuietT = 0;
            st.peekN = 0;
            st.duckT = st.dodgeT = st.inLineT = st.lineCd = 0;
            st.inLine = false;
            st.fleeT = 0;
            st.homT = -1;
            st.idleA = null;
            st.lastHp = me.hp;
            st.fr = 0;
            st.roundT = 0;
            st.bWin = null;
            st.bAct = null;
            st.bRoute = -1;
            st.routeSalt = (rng() * 0x7fffffff) | 0;



            const q = clamp(((skill.baseSkill ?? 0.5) - 0.15) / 0.75, 0, 1);
            const A0 = skill.traits || {};
            st.routeJitter = brain && brain.routeJitter !== undefined ?
                brain.routeJitter :
                clamp(0.18 + (1 - q) * 0.22 + (A0.routeStyle || 0), 0, 0.6);
            const techShy = brain && brain.techShy !== undefined ?
                brain.techShy :
                clamp(0.75 - q * 0.5 - (A0.techLove || 0), 0, 0.95);
            st.techMood = rng() < techShy ? 3.5 : 1;


            st.slopP = brain && brain.slop !== undefined ? brain.slop : clamp(0.06 + (1 - q) * 0.18, 0, 0.35);
        }
        st.roundT += dt;
        const s = me.stats; {
            const key = `${foe.index}|${(foe.cards || []).map((c) => (c && c.id) || c).join(',')}|${(me.cards || []).length}|${foe.stats ? 1 : 0}|${foe.gear ? foe.gear.g + foe.gear.m + foe.gear.a + foe.gear.z : ''}|${me.gear ? me.gear.g : ''}`;
            if (key !== cplanKey && opts.counters) {
                cplanKey = key;
                cplan = counterPlan(foe.stats || null, s);
                applyDials();
            }
        }
        const cf = cplan.flags;
        const isFoeP = (p) => !!p && p.index !== myIndex && enemyIdx(p.index);




        const A = (skill.traits) || {
            lowHpPush: 0,
            coverBias: 0.5
        };

        const hurt = 1 - clamp(me.hp / Math.max(1, me.maxHp || 100), 0, 1);


        if (st.now - st.perT >= P.reactionMs / 1000) {
            st.perT = st.now;
            st.px = foe.x;
            st.py = foe.y;
            st.pvx = foe.vx;
            st.pvy = foe.vy;
        }
        myR = me.radius;
        foeR = hitRadius(foe, s);









        const ammo = me.gun && typeof me.gun.ammo === 'number' ? me.gun.ammo : null;
        if (!st.errDrawn || (ammo !== null && ammo < st.lastAmmo)) {
            st.errA = drawAimError(rng, P.aimJitterDeg);
            st.errDrawn = true;
        }

        if (ammo !== null && ammo < st.lastAmmo && pd.peekShots > 0 && ++st.peekN >= pd.peekShots) {
            st.peekN = 0;
            st.duckT = 0.9 + rng() * 0.8;
            st.spotAt = st.now;
        }
        if (ammo !== null) st.lastAmmo = ammo;


        let tx = st.px,
            ty = st.py;
        let d = Math.hypot(tx - me.x, ty - me.y);
        if (!(foe.dead || foe.hidden)) {


            const lm = skill.ease && skill.ease.lead !== undefined ? skill.ease.lead : 1;
            for (let i = 0; i < 2; i++) {
                const tf = clamp(d / Math.max(200, s.bulletSpeed), 0, 0.8) * lm;
                tx = st.px + st.pvx * tf;
                ty = st.py + st.pvy * tf * 0.55;
                d = Math.hypot(tx - me.x, ty - me.y);
            }
        }
        const aim = aimFor(s, me.x, me.y, tx, ty);





        if (st.now - st.losT >= 0.09) {
            st.losT = st.now;
            st.losClear = false;
            st.bankOn = false;

            if (!(foe.dead || foe.hidden || foe.unseen || foe.invulnT > 0 || foe.ggShield > 0)) {
                const nb = Math.min(2, s.bounces | 0);
                const k = traceShot(game.map, me.x, me.y, me.radius, aim.x, aim.y, s, tx, ty, foeR, nb);
                if (k === 0 || (k > 0 && seesBounce(k))) {
                    st.losClear = true;
                    st.bankK = 0;
                } else if (nb > 0) {



                    if (st.now - st.lookT >= LOOK_T) {
                        st.lookT = st.now;
                        const odds = bankSightOdds(P.aimJitterDeg);
                        st.see1 = rng() < odds.p1;
                        st.see2 = rng() < odds.p2;
                        if (!st.see1 && !st.see2) st.bankK = 0;
                    }
                    if (st.bankK > 0) {
                        const kk = traceShot(game.map, me.x, me.y, me.radius, Math.cos(st.bankA), Math.sin(st.bankA), s, tx, ty, foeR, nb);
                        if (!(kk === 0 || (kk > 0 && seesBounce(kk)))) st.bankK = 0;
                    }
                    if (st.bankK <= 0 && (st.see1 || st.see2) && st.now - st.bankSearchT >= 0.3) {
                        st.bankSearchT = st.now;
                        findBank(me, s, tx, ty, nb);
                    }
                    if (st.bankK > 0) {
                        st.losClear = true;
                        st.bankOn = true;
                    }
                }
            }
            if (!st.bankOn) st.bankK = 0;
        }
        st.losBlockedT = st.losClear ? 0 : st.losBlockedT + dt;


        const press0 = pressure(me, foe, style, false);
        const foeRel = !!(foe.gun && foe.gun.reloading) && !(foe.dead || foe.hidden);
        if (foeRel && !st.foeRelPrev) {



            let p = style.reloadPunish * pd.punishMul * (1 + 0.6 * press0);
            if (foe.block && foe.block.cooldownT > 0 && rng() < style.blockAware) p *= 1.7;
            if (rng() < clamp(p, 0, 0.95)) {
                const g = foe.gun;
                st.punishT = Math.max(0.35, (g.reloadDur || 1.6) * (1 - (g.reloadP || 0))) + 0.25;
            }


            if (cf.radiance && rng() < 0.35 + 0.6 * style.q) {
                const g = foe.gun;
                st.punishT = 0;
                st.duckT = Math.max(st.duckT, (g.reloadDur || 2) * (1 - (g.reloadP || 0)));
                st.spotAt = st.now;
            }
        }








        {
            const fg = foe.gun;
            const fAmmo = fg ? fg.ammo : 0;
            if (st.quietFoe !== foe.index) {
                st.quietFoe = foe.index;
                st.foeQuietT = 0;
            } else if (fg && (fAmmo < st.foeAmmoPrev || (foeRel && !st.foeRelPrev))) st.foeQuietT = 0;
            else st.foeQuietT += dt;
            st.foeAmmoPrev = fAmmo;
            if (opts.standoff && st.foeQuietT > STANDOFF_QUIET && !(foe.dead || foe.hidden)) st.punishT = Math.max(st.punishT, 0.3);
        }


        if (me.ggShield > 0 && !(foe.dead || foe.hidden)) st.punishT = Math.max(st.punishT, Math.min(0.3, me.ggShield));
        st.foeRelPrev = foeRel;
        if (st.punishT > 0) st.punishT -= dt;
        const myRel = !!(me.gun && me.gun.reloading);
        if (myRel && !st.myRelPrev && st.punishT <= 0 && rng() < style.reloadHide * pd.hideMul) {
            const g = me.gun;
            st.hideT = Math.max(0.3, (g.reloadDur || s.reloadTime || 1.6) * (1 - (g.reloadP || 0)));
            st.spotAt = st.now;
        }
        st.myRelPrev = myRel;
        if (st.hideT > 0) {
            st.hideT -= dt;
            if (!myRel) st.hideT = 0;
        }
        if (st.duckT > 0) {
            st.duckT -= dt;
            if (st.duckT <= 0) st.spotAt = Math.min(st.spotAt, st.now + 0.2);
        }

        const foeBlockReady = !!(foe.block && foe.block.cooldownT <= 0 && !(foe.dead || foe.hidden));
        const press = pressure(me, foe, style, st.punishT > 0);





        const shotA = st.bankOn ? st.bankA : Math.atan2(aim.y, aim.x);
        if (st.losT === st.now) {
            if (st.losClear) {
                const sigma = aimSigmaDeg(P.aimJitterDeg) * DEG +
                    Math.min(0.08, Math.abs(st.pvx) * 0.12 / Math.max(200, d));
                st.hitP = hitChance(game.map, me.x, me.y, me.radius, shotA, s, tx, ty, foeR, sigma, Math.min(2, s.bounces | 0));
                st.seenX = st.px;
                st.seenY = st.py;
                st.seenT = st.now;
                st.idleA = null;
            } else {
                st.hitP = 0;


                if (st.now - st.seenT < 4 &&
                    eyeLine(game.map, me.x, me.y, st.seenX, st.seenY)) {
                    st.idleA = Math.atan2(st.seenY - me.y, st.seenX - me.x);
                } else {
                    const dir = st.lastMoveX || (foe.x >= me.x ? 1 : -1);
                    st.idleA = dir > 0 ? 0.3 : Math.PI - 0.3;
                }
            }
        }
        const fireMinP = clamp(style.fireMinP + pd.fireMinPAdd - 0.08 * press +
            (pd.baitBlock && foeBlockReady ? 0.12 : 0) +
            (ammo === 1 && st.punishT <= 0 ? 0.1 : 0), 0.05, 0.6);



        if (st.losT === st.now) {
            const fs = foe.stats,
                fg = foe.gun;
            st.inLine = false;
            if (fs && !(foe.dead || foe.hidden) && (foe.aimX || foe.aimY) && !(fg && (fg.reloading || fg.ammo <= 0))) {
                const la = Math.atan2(foe.aimY || 0, foe.aimX || 0);
                st.inLine = traceShot(game.map, foe.x, foe.y, foe.radius, Math.cos(la), Math.sin(la), fs, me.x, me.y, hitRadius(me, fs) + 12, Math.min(2, fs.bounces | 0)) >= 0;
            }
        }
        if (st.lineCd > 0) st.lineCd -= dt;
        if (st.inLine) {
            if (st.inLineT === 0) {




                st.lineReact = rng() < clamp((0.45 + 0.5 * style.q) * pd.lineDodgeMul * (skill.ease ? skill.ease.dodge : 1), 0, 0.97);
                st.lineDelay = reactionDelay(rng, 0.62 - 0.34 * style.q);
            }
            st.inLineT += dt;
        } else st.inLineT = 0;

        const goodShot = st.losClear && st.hitP >= fireMinP && d <= Math.min(style.maxFireDist, reach(s)) * (st.punishT > 0 ? 1.1 : 1);
        st.clearT = goodShot ? st.clearT + dt : 0;
        st.noShotT = goodShot ? 0 : st.noShotT + dt;


        {
            const aimOff = drive && st.bAct ? AIM_BINS_DEG[st.bAct.aim] * DEG : 0;
            const want = st.losClear ? shotA + st.errA + aimOff : (st.idleA === null ? shotA : st.idleA);
            let diff = Math.atan2(Math.sin(want - st.aimA), Math.cos(want - st.aimA));

            const maxStep = skill.ease && skill.ease.slew !== undefined ? style.aimSlew * dt * skill.ease.slew : style.aimSlew * dt;
            st.aimA += clamp(diff, -maxStep, maxStep);
            st.aimErrNow = Math.max(0, Math.abs(diff) - maxStep);
            inp.aimX = Math.cos(st.aimA);
            inp.aimY = Math.sin(st.aimA);

            inp.aimPt = !!(s.remote > 0 && !(foe.dead || foe.hidden));
            if (inp.aimPt) {
                inp.aimWX = st.px;
                inp.aimWY = st.py;
            }
        }


        let threat = null;
        let bestTca = 1e9;
        for (const b of game.bullets) {
            if (b.dead || !b.owner || b.owner.index === myIndex || !enemyIdx(b.owner.index)) continue;



            const R = me.radius + (b.hitR || b.size || 14) + 34;
            const sim = b.inWall ? 1 : (b.sim || 1);
            const grav = b.inWall ? 0 : (b.grav || 0);
            let bvx = b.vx,
                bvy = b.vy,
                bx = b.x,
                by = b.y;
            if (bvx * bvx + bvy * bvy < 1) continue;
            const h = 1 / 30;
            for (let t = h; t <= 0.55 + 1e-6 && t < bestTca; t += h) {
                const sdt = h * 0.85 * sim;
                bvy += grav * sdt;
                bx += bvx * sdt;
                by += bvy * sdt;
                const mx = me.x + me.vx * t * 0.85,
                    my = me.y + me.vy * t * 0.85;
                if (Math.hypot(bx - mx, by - my) < R) {
                    bestTca = t;
                    threat = b;
                    break;
                }
            }
        }


        let wantBlock = false;
        let dodge = false;
        if (st.threatCd > 0) st.threatCd -= dt;
        if (threat) {
            if (st.threatAt < 0) {
                st.threatAt = st.now;
                const pBlock = clamp(P.blockSkill * (0.55 + 0.9 * P.blockBias), 0, 0.95);







                st.threatRoll = drive ?
                    (!!(st.bAct && st.bAct.block === 1) && rng() < blockGateOf(P)) :
                    rng() < pBlock;
                st.blockPressed = false;
                st.threatPlanAt = st.now + Math.max(P.reactionMs * 0.0007, bestTca - 0.14);
            }
            const blockReady = me.block && me.block.cooldownT <= 0 && !me.block.active;
            if (st.now >= st.threatPlanAt && st.threatCd <= 0) {
                if (st.threatRoll && blockReady) {
                    wantBlock = true;
                    st.threatCd = 0.5;
                    st.blockPressed = true;
                } else if (bestTca < 0.3) {
                    dodge = true;
                }
            }
        } else if (st.threatAt >= 0 && st.now - st.threatAt > 0.4) {
            st.threatAt = -1;
        }







        {
            const dvx = me.vx - st.meVx,
                dvy = me.vy - st.meVy;
            const hitNow = st.now - st.hitAt <= dt * 1.5;
            const thrust = !!(me.thrusters && me.thrusters.some((t) => t && t.on));
            const knocked = (hitNow && dvx * dvx + dvy * dvy > 250 * 250) || thrust;



            if (opts.reactions && knocked && st.nav && st.nav.runner) st.nav.runner = null;
            if (knocked) st.shoveT = st.now;

            if (opts.reactions && knocked && drive && brain.unstick !== false && st.plantT > 0) st.plantT = 0;
            if (opts.reactions && knocked && drive && brain.cancelClimb) brain.cancelClimb();





            if (opts.reactions && hitNow && knocked && !thrust && !(st.staggerT > 0)) {
                st.staggerT = clamp(reactionDelay(rng, 0.3 - 0.1 * style.q), 0.16, 0.45);
            }
            st.meVx = me.vx;
            st.meVy = me.vy;
        }

        const prof = buildProfile(s);



        const rangePress = A.lowHpPush * hurt > 0.3 ? Math.max(0, press) : press;

        let pr = P.preferredRange * prof.rangeMul * pd.rangeMul * (1 - A.lowHpPush * hurt * 0.45) * (1 - 0.35 * rangePress);
        if (pd.baitBlock && !foeBlockReady) pr *= 0.7;
        if (st.punishT > 0) pr = Math.min(pr, 240);
        if (st.hideT > 0) pr = Math.max(pr, 700);


        const disengage = st.hideT > 0 || rangePress < -0.2;
        pr = clamp(Math.max(pr, prof.minRange), 160, disengage ? 1200 : Math.min(1200, style.maxFireDist * 0.85, Math.max(300, reach(s) * 0.8)));

        const keepOut = minFoeDist(cplan, foe, me);
        if (keepOut > 0 && st.punishT <= 0) pr = Math.max(pr, Math.min(keepOut, 1400));


        if (brain) {
            if (st.fr % BRAIN_N === 0) {
                brainTick({
                    me,
                    foe,
                    s,
                    P,
                    A,
                    cf,
                    pr,
                    keepOut,
                    fireMinP,
                    press,
                    goodShot,
                    hurt,
                    threat,
                    bestTca,
                    directA: Math.atan2(aim.y, aim.x)
                });


                st.easeFire = skill.ease && skill.ease.fire < 1 ? rng() < skill.ease.fire : true;
            }
            st.fr++;
        }
        if (drive) {

            let a = st.bAct || IDLE_ACT;
            const m = {
                moveX: 0,
                wantJump: false,
                crouch: false
            };



            if (a.block === 2) {
                if (st.preAct !== a) {
                    st.preAct = a;
                    st.preOk = rng() < blockGateOf(P);
                }
            } else {
                st.preAct = null;
                st.preOk = false;
            }
            if (a.block === 2 && st.preOk && st.winF === 0 && me.block && me.block.cooldownT <= 0 && !me.block.active) wantBlock = true;
            const g = bakedGraph(me);



            const open = brain.opening ?? 2.5;



            const fd = Math.hypot(foe.x - me.x, foe.y - me.y);

            brain.openMask = open > 0 && st.roundT < open && !threat && fd > 900 ? {
                x: foe.x,
                y: foe.y,
                d: fd
            } : null;
            if (open > 0 && st.roundT < open && g && !threat && fd > 900) {
                const own = a.go >= 0 ? g.nodes[a.go] : null;
                const closes = own && Math.hypot(foe.x - own.x, foe.y - own.y) < fd - 350;
                if (!closes && brain.openMode !== 'always') {
                    const fn = nearestNode(g, foe.x, foe.y);
                    if (fn >= 0) a = { ...a,
                        go: fn
                    };
                } else if (brain.openMode === 'always') {
                    const fn = nearestNode(g, foe.x, foe.y);
                    if (fn >= 0) a = { ...a,
                        go: fn
                    };
                }
            }

            stimTick(me, foe, g, dt);
            if (st.stimGoal && g && g.nodes[st.stimGoal.node]) a = { ...a,
                go: st.stimGoal.node
            };

            else if (st.uk && st.uk.routeT > 0 && st.uk.routeTo && g) {
                const n = nearestNode(g, st.uk.routeTo.x, st.uk.routeTo.y);
                if (n >= 0) a = { ...a,
                    go: n
                };
            }
            if (a.go >= 0 && g && g.nodes[a.go]) {

                const nv = st.nav;
                const gn = g.nodes[a.go];
                const onIt = Math.abs(gn.x - me.x) < 40 && Math.abs(gn.y - me.y) < 40;
                if (!(nv && nv.baked && nv.g === g && nv.goalNode === a.go) && me.grounded && !(nv && nv.runner) &&
                    !onIt && !(st.bRoute === a.go && st.now - st.bRouteT < 0.25)) {
                    st.bRoute = a.go;
                    st.bRouteT = st.now;
                    st.nav = null;
                    bakedBan = edgeFilter(me, bakedBlack, moveHandicap() < 0.5, g, drive && brain.chain !== false);
                    const cur = bakedCur(g, me);
                    if (cur >= 0 && cur !== a.go) commitBaked(g, dijkstraFrom(g, cur, bakedBan, routeCost()), cur, a.go, 'brain');
                }
                let navDrive = null;
                if (st.nav && st.nav.baked) {
                    st.nav.age += dt;
                    navDrive = followBaked(me);
                    if (st.nav) {
                        st.nav.lostT = navDrive ? 0 : (st.nav.lostT || 0) + dt;
                        if (!navDrive && me.grounded && Math.abs(st.nav.targetX - me.x) < 40) st.nav = null;
                        else if (st.nav.age > 12 || st.nav.lostT > 1.2) st.nav = null;
                    }
                }



                const uk = st.uk;
                if (uk && uk.routeT > 0 && !navDrive && me.grounded && !(st.nav && st.nav.baked) && bakedCur(g, me) < 0) {
                    uk.routeT = 0;
                    uk.skipT = 2;
                }
                if (navDrive) {
                    m.moveX = navDrive.moveX;
                    m.wantJump = !!navDrive.jumpHeld;
                    m.crouch = !!navDrive.crouch;
                    st.holdJumpT = 0;
                } else if (!st.nav) {
                    const dx = g.nodes[a.go].x - me.x;
                    if (brain.footwork === false) m.moveX = Math.abs(dx) > 30 && me.grounded ? Math.sign(dx) : 0;
                    else if (Math.abs(dx) > 110) m.moveX = me.grounded ? Math.sign(dx) : 0;
                    else {


                        st.strafeT -= dt;
                        if (st.strafeT <= 0) {
                            st.strafeT = (0.25 + rng() * (0.8 - P.mobility * 0.4)) * pd.strafeMul;
                            const back = clamp(dx / 110, -1, 1);
                            st.strafeDir = rng() < 0.5 + back * 0.4 ? 1 : -1;
                            if (rng() < 0.15 * pd.stillMul) st.strafeDir = 0;
                        }
                        m.moveX = st.strafeDir;
                        if (me.grounded && rng() < dt * 0.7 * pd.hopMul) m.wantJump = true;
                    }
                }

                trackPos(me, st.nav ? Math.abs(st.nav.targetX - me.x) : 0, !!st.nav);
                if (st.nav && st.nav.baked && !st.nav.runner && stuckNow()) {
                    const step = st.nav.steps[st.nav.si];
                    if (step && step.kind === 'edge') blacklist(`b:${step.e.from}>${step.e.to}`);
                    else blacklist(`n:b${st.nav.goalNode}`, 4);
                    st.nav = null;
                    st.hist.length = 0;
                }
            } else if (st.nav && st.nav.baked && st.nav.runner && !brain.microCuts) {


                const d = followBaked(me);
                if (d) {
                    m.moveX = d.moveX;
                    m.wantJump = !!d.jumpHeld;
                    m.crouch = !!d.crouch;
                    st.holdJumpT = 0;
                }
                if (!d || !st.nav || !st.nav.runner) st.nav = null;
            } else {

                st.nav = null;
                m.moveX = ((a.micro / 3) | 0) - 1;
                const j = a.micro % 3;
                m.wantJump = j === 2 || (j === 1 && st.winF * FS < 4);
                m.crouch = a.crouch === 1;
            }


            if (st.stimGoal && !(st.nav && st.nav.runner)) {
                const sx = st.stimGoal.x - me.x,
                    sy = st.stimGoal.y - me.y;
                if (Math.abs(sx) < 150 && Math.abs(sy) < 110) {
                    m.moveX = Math.abs(sx) > 6 ? Math.sign(sx) : 0;
                    m.wantJump = sy < -60 && me.grounded;
                }
            }



            if (st.plantT > 0 && me.hp < st.plantHp) st.plantT = 0;
            if (st.stimGoal) st.plantT = 0;
            if (st.plantT > 0) {
                st.plantT -= dt;
                if (me.grounded && !(st.nav && st.nav.runner)) {
                    m.moveX = 0;
                    m.wantJump = false;
                }
            }
            if (st.plantCd > 0) st.plantCd -= dt;



            if (!(st.nav && st.nav.runner)) {
                if (st.bEscT > 0) {
                    st.bEscT -= dt;
                    m.moveX = st.bEscDir;
                    if (me.grounded && st.bEscT > 0.25 && Math.abs(me.vx) < 120) m.wantJump = rng() < 0.5 ? m.wantJump : true;
                    if (st.bEscT <= 0) {
                        st.nav = null;
                        st.bPushT = 0;
                    }
                } else {
                    if (me.grounded && m.moveX !== 0 && Math.abs(me.vx) < 55) st.bPushT = (st.bPushT || 0) + dt;
                    else if (Math.abs(me.vx) > 140 || m.moveX === 0) st.bPushT = 0;






                    if (!me.grounded && me.wallTouch !== 0 && m.moveX === me.wallTouch) {
                        if (!(st.bWallT > 0)) st.bWallY = me.y;
                        st.bWallT = (st.bWallT || 0) + dt;
                        if (st.bWallT > 0.8) {
                            if (st.bWallY - me.y < 80) {
                                st.bPushT = 0.61;
                                st.bWallT = 0;
                            } else {
                                st.bWallT = dt;
                                st.bWallY = me.y;
                            }
                        }
                    } else if (me.grounded || me.wallTouch === 0) st.bWallT = 0;
                    if (st.bPushT > 0.6) {
                        st.bEscDir = -m.moveX;
                        st.bEscT = 0.7 + rng() * 0.5;
                        st.bPushT = 0;
                        st.nav = null;
                    }
                }
            }





            if (brain.reflexDodge !== false && !(st.nav && st.nav.runner)) {
                const toFoe = foe.x >= me.x ? 1 : -1;
                if (threat && !wantBlock && !st.threatRoll && st.now >= st.threatPlanAt) {
                    m.moveX = threat.vx >= 0 ? 1 : -1;
                    if (me.grounded) m.wantJump = true;
                    else if (me.vy > 0 && foe.y >= me.y) m.crouch = true;
                } else {
                    if (st.inLine && st.lineReact && st.inLineT >= st.lineDelay && st.lineCd <= 0 && st.dodgeT <= 0) {
                        st.lineReact = false;
                        st.lineCd = 1.4 + rng() * 2.4;
                        const la = Math.atan2(foe.aimY || 0, foe.aimX || 0);
                        const flat = Math.abs(Math.sin(la)) < 0.5;
                        st.dodgeJump = flat || rng() < 0.3;
                        st.dodgeDir = flat ? (rng() < 0.5 ? 1 : -1) : -toFoe;

                        if (me.grounded && Math.abs(me.vx) > 400 && brain.slides !== false) {
                            st.dodgeDir = Math.sign(me.vx);
                            st.dodgeJump = false;
                            st.slideT = 0.35 + rng() * 0.25;
                        }
                        if (me.x < EDGE_MARGIN * 1.5) st.dodgeDir = 1;
                        if (me.x > WORLD_W - EDGE_MARGIN * 1.5) st.dodgeDir = -1;
                        st.dodgeT = 0.3 + rng() * 0.35;
                    }
                    if (st.dodgeT > 0) {
                        st.dodgeT -= dt;
                        m.moveX = st.dodgeDir;
                        if (st.dodgeJump && me.grounded) m.wantJump = true;
                    }
                }
            }


            if (brain.slides !== false) {


                let edgeRoom = me.vx > 0 ? WORLD_W - me.x : me.x;

                const sg0 = me.grounded && g ? segAtBody(g, me.x, me.y, me.radius) : -1;
                if (sg0 >= 0) edgeRoom = Math.min(edgeRoom, me.vx > 0 ? g.segs[sg0].x1 - me.x : me.x - g.segs[sg0].x0);
                if (st.slideT > 0 && edgeRoom < 700) st.slideT = 0;
                if (st.slideT > 0) {
                    st.slideT -= dt;
                    if (me.grounded) m.crouch = true;
                } else if (me.grounded && Math.abs(me.vx) > 430 && Math.sign(me.vx) === m.moveX && !m.wantJump && edgeRoom > 900) {

                    const nv = st.nav,
                        step = nv && nv.baked && nv.steps ? nv.steps[nv.si] : null;
                    const stopX = !step ? null : step.kind === 'walk' ? nv.g.nodes[step.to].x : step.e.fly ? null : nv.g.nodes[step.e.from].x;
                    const flatLeg = !nv || (stopX !== null && Math.sign(stopX - me.x) === m.moveX && Math.abs(stopX - me.x) > 650);
                    const rate = st.dodgeT > 0 ? 6 : 1.4 + P.mobility * 1.5;
                    if (flatLeg && !(nv && nv.runner) && rng() < rate * dt) st.slideT = 0.3 + rng() * 0.3;
                }
            }

            const programRunning = !!(st.nav && st.nav.baked && st.nav.runner);
            if (!programRunning && me.x < EDGE_MARGIN && m.moveX < 0) m.moveX = me.x < EDGE_MARGIN * 0.6 ? 1 : 0;
            if (!programRunning && me.x > WORLD_W - EDGE_MARGIN && m.moveX > 0) m.moveX = me.x > WORLD_W - EDGE_MARGIN * 0.6 ? -1 : 0;



            const lx = EDGE_PANIC + Math.abs(me.vx) * 3 / 60,
                ly = EDGE_PANIC + Math.abs(me.vy) * 3 / 60;
            const crossing = (me.x < lx && me.vx < -450) || (me.x > WORLD_W - lx && me.vx > 450) ||
                (me.y < ly && me.vy < -450) || (me.y > WORLD_H - ly && me.vy > 450);
            if (crossing && me.block && me.block.cooldownT <= 0 && !me.block.active) wantBlock = true;


            const gunOk = me.gun && !me.gun.reloading;




            const seen = eyeLine(game.map, me.x, me.y, foe.x, foe.y);
            if (seen) {
                if (st.now - (st.seenLast ?? -1e9) >= 0.5) {
                    st.drawAt = st.now + Math.max(0.12, P.reactionMs * 0.00055 + rng() * 0.06);
                    if (skill.ease && skill.ease.draw > 0) st.drawAt += skill.ease.draw;
                }
                st.seenLast = st.now;
            }
            const drawn = brain.drawTime === false || st.now >= (st.drawAt ?? 0);
            let wantShoot = a.fire === 1 && drawn && st.easeFire !== false && !(foe.dead || foe.hidden) && st.losClear && (st.aimErrNow || 0) < 0.06 && gunOk && !wantBlock;
            if (wantShoot && !st.bankOn) {
                wantShoot = traceShot(game.map, me.x, me.y, me.radius, Math.cos(shotA), Math.sin(shotA), s, tx, ty, foeR, Math.min(2, s.bounces | 0)) >= 0 &&
                    (drillsWalls(s) || s.remote > 0 || s.homing > 0 || seesBody(game.map, me.x, me.y, st.px, st.py, foe.radius));
            }
            const pl = brain.plant;
            if (pl && wantShoot && !threat && !(st.plantCd > 0) && rng() < pl.p) {
                st.plantT = pl.min + rng() * (pl.max - pl.min);
                st.plantCd = st.plantT + (pl.gap ?? 0.8);
                st.plantHp = me.hp;
            }
            tunnelGuard(me, m);
            commit(inp, me, s, m, wantShoot, wantBlock);
            st.winF++;
            return;
        }


        let moveX = 0;
        let wantJump = false;
        let crouch = false;


        let navUsed = null,
            navUsedGoal = -1,
            crossBlock = false;
        const dist = Math.hypot(foe.x - me.x, foe.y - me.y);
        const dirTo = foe.x >= me.x ? 1 : -1;





        if (st.roamT > 0) st.roamT -= dt;
        if (st.escapeT > 0) st.escapeT -= dt;
        if (st.climbCd > 0 && st.climbT <= 0) st.climbCd -= dt;
        const goal = (st.roamT > 0 && st.roamGoal) ? st.roamGoal : {
            x: st.px,
            y: st.py
        };
        trackPos(me, Math.hypot(goal.x - me.x, goal.y - me.y),
            (st.lastMoveX !== 0 || !!st.nav || !me.grounded) && !st.holding);






        st.holding = false;



        let inCorner = false;
        for (const cx of [0, WORLD_W]) {
            for (const cy of [0, WORLD_H]) {
                if (Math.hypot(me.x - cx, me.y - cy) < CORNER_CAMP_R) inCorner = true;
            }
        }
        st.cornerT = inCorner ? st.cornerT + dt : Math.max(0, st.cornerT - dt * 2);
        if (st.cornerT > 0.8) {
            st.cornerT = 0;
            st.roamGoal = centralGoal(me);
            st.roamT = 5;
            st.roamPlanT = -1e9;
            if (st.nav && st.nav.kind === 'roam') st.nav = null;
        }

        if (game.state === 'fighting' && !(st.nav && st.nav.runner) && stuckNow()) onStuck(me);


        st.modeT -= dt;
        const nearEdgeX = me.x < EDGE_MARGIN || me.x > WORLD_W - EDGE_MARGIN;
        const fallingOut = !me.grounded && me.y > WORLD_H - 220 && me.vy > 300 &&
            groundBelow(me.x, me.y, WORLD_H - me.y + 60) === null;
        if (fallingOut || (nearEdgeX && !me.grounded)) st.mode = 'recover';
        else if (dodge || (threat && !st.threatRoll)) {
            st.mode = 'evade';
            st.modeT = 0.35;
        } else if (st.mode === 'evade' && st.modeT <= 0) st.mode = 'engage';
        else if (st.mode === 'recover') st.mode = 'engage';








        const tookHit = st.lastHp >= 0 && me.hp < st.lastHp - 0.5;
        st.lastHp = me.hp;
        if (tookHit && !goodShot) st.spotAt = Math.min(st.spotAt, st.now + 0.2);
        if (st.noShotT > 1.1 + (1 - style.q) * 0.8) st.spotAt = Math.min(st.spotAt, st.now);
        if (st.spotHoldT > 0) st.spotHoldT -= dt;


        if (st.inLine && st.lineReact && st.inLineT >= st.lineDelay && st.lineCd <= 0 &&
            st.punishT <= 0 && st.dodgeT <= 0 && (st.mode === 'engage' || st.mode === 'reposition')) {
            st.lineReact = false;
            st.lineCd = 1.4 + rng() * 2.4;



            const committed = A.lowHpPush * hurt > 0.3 || press > 0.45 || pd.aggressionAdd > 0.2 || cf.noCover;
            if (!committed) st.duckT = Math.max(st.duckT, 0.7 + rng() * 0.8);
            const la = Math.atan2(foe.aimY || 0, foe.aimX || 0);
            if (!committed && me.grounded && st.climbT <= 0 && !(st.nav && st.nav.kind === 'spot') && bakedGraph(me) &&
                planSpot(me, foe, s, 'hide', pr, 80)) {
                st.mode = 'reposition';
                st.modeT = 1e9;
            } else {

                const flat = Math.abs(Math.sin(la)) < 0.5;
                st.dodgeJump = flat || rng() < 0.3;
                st.dodgeDir = flat ? (rng() < 0.5 ? 1 : -1) : (me.x >= foe.x ? 1 : -1);
                if (committed && !flat) st.dodgeDir = -st.dodgeDir;
                if (me.x < EDGE_MARGIN * 1.5) st.dodgeDir = 1;
                if (me.x > WORLD_W - EDGE_MARGIN * 1.5) st.dodgeDir = -1;
                st.dodgeT = 0.3 + rng() * 0.35;
            }
        }





        if (st.fleeT > 0) st.fleeT -= dt;
        const ht = cf.homing && st.mode !== 'recover' ? homingThreat(game, me, isFoeP) : null;
        if (ht) {
            if (st.homT < 0) {
                st.homT = 0;
                st.homActed = false;
                st.homReact = rng() < 0.5 + 0.45 * style.q;
                st.homDelay = reactionDelay(rng, 0.5 - 0.25 * style.q);
            }
            st.homT += dt;
            if (st.homReact && !st.homActed && st.homT >= st.homDelay) {
                st.homActed = true;
                const b = ht.b;
                const hx = hideFrom(game.map, me, b.x, b.y, (x) =>
                    x > EDGE_MARGIN && x < WORLD_W - EDGE_MARGIN && walkClear(me.x, x, standY(me), me.radius));
                if (me.grounded && st.climbT <= 0 && !(st.nav && st.nav.kind === 'spot') && bakedGraph(me) &&
                    ht.d > 350 && planSpot(me, foe, s, 'hide', pr, 50)) {
                    st.mode = 'reposition';
                    st.modeT = 1e9;
                    st.duckT = Math.max(st.duckT, 1);
                } else {
                    st.fleeX = hx;
                    st.fleeDir = hx !== null ? (hx > me.x ? 1 : -1) : (me.x >= b.x ? 1 : -1);
                    st.fleeJump = hx === null;
                    st.fleeT = hx !== null ? 1.1 : 0.7;
                }
            }
        } else st.homT = -1;




        st.inCloud = null;
        if (opts.reactions) {
            const c = cloudAt(game, me, ANY_OWNER, 10);
            if (c) {
                st.inCloud = c;
                const dx = me.x - c.x;

                st.spotHoldT = 0;
                const nv = st.nav;
                if (nv && nv.kind === 'spot' && !nv.runner && nv.g && nv.g.nodes[nv.goalNode] &&
                    cloudOver(nv.g.nodes[nv.goalNode], me.radius)) {
                    st.nav = null;
                    if (st.mode === 'reposition') {
                        st.mode = 'engage';
                        st.modeT = 0;
                    }
                }
                if (st.fleeT <= 0 || st.fleeX !== null || st.cloudRef !== c) {

                    let dir = dx >= 0 ? 1 : -1;
                    const rimX = c.x + dir * (c.r + me.radius + 20);
                    const other = c.x - dir * (c.r + me.radius + 20);
                    const okX = (x) => x > EDGE_MARGIN && x < WORLD_W - EDGE_MARGIN && walkClear(me.x, x, standY(me), me.radius);
                    if (!okX(rimX) && okX(other)) dir = -dir;
                    st.fleeDir = dir;
                    st.cloudRef = c;
                }
                st.fleeX = null;
                st.fleeJump = false;
                st.fleeT = Math.max(st.fleeT, 0.2);
            }
        } else if (cf.clouds && st.fleeT <= 0) {
            const c = cloudAt(game, me, isFoeP);
            if (c) {
                st.fleeX = null;
                st.fleeDir = me.x >= c.x ? 1 : -1;
                if (me.x < EDGE_MARGIN * 1.5) st.fleeDir = 1;
                if (me.x > WORLD_W - EDGE_MARGIN * 1.5) st.fleeDir = -1;
                st.fleeJump = false;
                st.fleeT = 0.4;
            }
        }

        const spotBusy = st.nav && st.nav.kind === 'spot';
        if (st.now >= st.spotAt && st.punishT <= 0 && me.grounded && st.climbT <= 0 && st.roamT <= 0 &&
            !spotBusy && (st.mode === 'engage' || st.mode === 'reposition') && bakedGraph(me)) {
            const purpose = st.hideT > 0 || st.duckT > 0 ? 'hide' : 'fight';
            st.spotAt = st.now + style.spotEvery * pd.spotEveryMul * (0.7 + rng() * 0.6);
            if (planSpot(me, foe, s, purpose, pr)) {
                st.mode = 'reposition';
                st.modeT = 1e9;
                st.blindN = 0;
            } else {

                st.spotHoldT = (2 + rng() * 3) * pd.holdMul;
                st.spotX = me.x;
                if (!goodShot) st.spotAt = st.now + 1.5;
            }
        }

        if (st.mode === 'engage' && !goodShot && !(st.spotHoldT > 0 && st.losClear) && dist < reach(s) && st.modeT <= 0 && st.roamT <= 0 && st.punishT <= 0) {
            st.mode = 'reposition';
            st.modeT = 0.9 + rng() * 0.8;
            st.nav = null;



            const gy = me.y;
            const solveTo = (ox) => {
                if (!walkClear(me.x, ox, standY(me), me.radius)) return false;
                const a = aimFor(s, ox, gy, tx, ty);
                return arcClearFrom(ox, gy, a.x, a.y, s, tx, ty);
            };
            const L = me.x - 240 > EDGE_MARGIN && solveTo(me.x - 240);
            const R = me.x + 240 < WORLD_W - EDGE_MARGIN && solveTo(me.x + 240);
            if (L && !R) {
                st.repoDir = -1;
                st.blindN = 0;
            } else if (R && !L) {
                st.repoDir = 1;
                st.blindN = 0;
            } else if (L && R) {
                st.repoDir = rng() < A.coverBias ? -dirTo : dirTo;
                st.blindN = 0;
            } else {


                st.repoDir = dirTo;






                if (planNav(me, s, tx, ty)) st.blindN = 0;
                else {
                    if (me.grounded) startClimb(me, dirTo);






                    if (++st.blindN >= 3) {
                        st.blindN = 0;
                        st.roamGoal = centralGoal(me);
                        st.roamT = 4.5;
                        st.roamPlanT = -1e9;
                        st.nav = null;
                        st.mode = 'engage';
                        st.modeT = 0.5;
                    }
                }
            }
        } else if (st.mode === 'reposition' && st.nav && st.nav.kind === 'spot') {

            if (st.punishT > 0) {
                st.nav = null;
                st.mode = 'engage';
                st.modeT = 0;
            }
        } else if (st.mode === 'reposition' && st.modeT > 1e8) {

            st.mode = 'engage';
            st.modeT = 0.4;
            st.spotHoldT = (2 + rng() * 3) * pd.holdMul;
            st.spotX = me.x;
        } else if (st.mode === 'reposition' && (goodShot || (st.modeT <= 0 && !st.nav))) {
            st.mode = 'engage';
            st.modeT = 0.4;
            st.nav = null;
        }

        if (st.mode !== 'engage' && st.mode !== 'reposition' && st.nav && st.nav.runner) st.nav.runner = null;

        if (st.mode !== 'reposition' && st.nav && st.nav.kind === 'spot') {
            st.nav = null;
            if (st.modeT > 1e8) st.modeT = 0;
        }
        const inHold = st.spotHoldT > 0 && goodShot;
        if (st.mode === 'recover') {

            moveX = me.x < WORLD_W / 2 ? 1 : -1;
            if (!me.grounded && me.vy > 500 && me.jumpsLeft > 0) wantJump = true;
        } else if (st.mode === 'evade') {

            moveX = threat ? (threat.vx >= 0 ? 1 : -1) : -dirTo;
            if (me.grounded) wantJump = true;
            else if (me.vy > 0 && foe.y >= me.y) crouch = true;
        } else {











            const band = clamp(pr * 0.28, 70, 200);

            const lead = (-dirTo * me.vx) * 0.35;


            let navDrive = null;
            if (st.mode === 'reposition' && st.nav && st.nav.kind !== 'roam') {
                st.nav.age += dt;
                navDrive = followNav(me);


                if (st.nav && st.nav.kind === 'spot') {

                    if (!navDrive && me.grounded && Math.abs(st.nav.targetX - me.x) < 60) st.nav = null;
                } else if (!navDrive && me.grounded && planNav(me, s, tx, ty)) navDrive = followNav(me);
                if (st.nav) {


                    lostClock(st.nav, navDrive, dt);
                    if (st.nav.age > 12 || st.nav.lostT > 1.2) st.nav = null;
                }
            }








            const wantRoam = st.mode !== 'reposition' && !inHold && (st.roamT > 0 || dist > pr + band);
            if (!navDrive && wantRoam) {
                const gx = goal.x,
                    gy = goal.y;
                const nv = st.nav && st.nav.kind === 'roam' ? st.nav : null;
                const stale = !nv || nv.lostT > 0.5 ||
                    Math.hypot(gx - (nv.gx || 0), gy - (nv.gy || 0)) > 420;
                if (stale && !(nv && nv.baked && nv.runner) && st.now - st.roamPlanT > ROAM_REPLAN) {
                    st.roamPlanT = st.now;
                    if (planRoamTo(me, gx, gy)) {
                        st.nav.gx = gx;
                        st.nav.gy = gy;
                    } else {
                        if (nv) st.nav = null;



                        if (st.climbT <= 0 && me.grounded && Math.hypot(gx - me.x, gy - me.y) > 600) {
                            startClimb(me, gx > me.x ? 1 : -1);
                        }
                    }
                }
                if (st.nav && st.nav.kind === 'roam') {
                    st.nav.age += dt;
                    navDrive = followNav(me);


                    if (st.nav) {
                        lostClock(st.nav, navDrive, dt);

                        if (navDrive && navDrive.moveX === 0 && !navDrive.jump && me.grounded &&
                            Math.abs(st.nav.targetX - me.x) < 40) st.nav = null;
                        else if (st.nav.age > 14 || st.nav.lostT > 1.4) st.nav = null;
                    }
                }
            }



            const climbing = st.climbT > 0;
            if (climbing) {
                st.climbT -= dt;
                navDrive = null;
                moveX = st.climbDir;
                if (st.wallJumpCd > 0) st.wallJumpCd -= dt;
                if (me.grounded) {
                    wantJump = true;
                    st.holdJumpT = 0.26;
                } else if (me.wallTouch !== 0 && me.jumpsLeft > 0 && st.wallJumpCd <= 0) {
                    wantJump = true;
                    st.holdJumpT = 0.2;
                    st.wallJumpCd = 0.2;
                }


                if (me.y < st.climbBestY - 8) {
                    st.climbBestY = me.y;
                    st.climbGainT = 0;
                } else st.climbGainT += dt;
                if (st.climbGainT > 1.1) st.climbT = 0;
                if (me.grounded && st.climbBestY < me.y - 40) st.climbT = 0;
            } else {
                if (navDrive) {
                    moveX = navDrive.moveX;
                    if (navDrive.jumpHeld !== undefined) {
                        wantJump = navDrive.jumpHeld;
                        st.holdJumpT = 0;
                        if (navDrive.crouch) crouch = true;
                    }

                    if (navDrive.waiting) st.holding = true;
                    else if (navDrive.jump) {
                        wantJump = true;
                        st.holdJumpT = 0.26;
                    }
                } else if (st.escapeT > 0) moveX = st.escapeDir;
                else if (st.mode === 'reposition') moveX = st.repoDir || dirTo;








                else if (inHold && Math.abs(me.x - st.spotX) > 110) moveX = st.spotX > me.x ? 1 : -1;
                else if (!inHold && dist + lead > pr + band) moveX = dirTo;
                else if (!inHold && dist + lead < pr - band) {
                    moveX = -dirTo;
                    st.holding = true;
                } else {

                    st.strafeT -= dt;
                    if (st.strafeT <= 0) {
                        st.strafeT = (0.3 + rng() * (1.1 - P.mobility * 0.6)) * pd.strafeMul;





                        const off = clamp((dist - pr) / band, -1, 1);
                        st.strafeDir = rng() < 0.5 + off * 0.4 ? dirTo : -dirTo;
                        if (rng() < (0.65 - P.mobility * 0.5) * pd.stillMul) st.strafeDir = 0;
                    }
                    moveX = st.strafeDir;
                    st.holding = true;
                }
            }

            if (!climbing && navDrive) {
                navUsed = navDrive;
                navUsedGoal = st.nav && st.nav.baked ? st.nav.goalNode : -1;
            }






            const bakedOn = !!bakedGraph(me);
            const foeAbove = !bakedOn && !navDrive && !climbing && foe.y < me.y - 100;

            if (bakedOn && !navDrive && !climbing && wantRoam && !me.grounded && me.wallTouch !== 0) moveX = 0;
            const foeBelow = foe.y > me.y + 140;
            if (foeAbove && (st.mode === 'reposition' || !st.losClear || dist > pr)) {
                moveX = moveX || dirTo;
                if (me.grounded) {
                    wantJump = true;
                    st.holdJumpT = 0.22;
                }

                if (st.wallJumpCd > 0) st.wallJumpCd -= dt;
                if (!me.grounded && me.wallTouch !== 0 && me.jumpsLeft > 0 && st.wallJumpCd <= 0) {
                    wantJump = true;
                    st.holdJumpT = 0.2;
                    st.wallJumpCd = 0.22;
                }
            } else if (foeBelow && me.grounded && !navDrive && !climbing) {

                st.dropT = 0.5;
            }
            if (st.dropT > 0) {
                st.dropT -= dt;
                if (!me.grounded && me.vy > 0 && !threat) crouch = true;
            }



            if (me.grounded && moveX !== 0 && !navDrive && !climbing) {
                const aheadX = me.x + moveX * 95;
                const slabsNow = (game.map && game.map.slabs) || [];
                if (aheadX < EDGE_MARGIN || aheadX > WORLD_W - EDGE_MARGIN) {
                    if (me.x > EDGE_MARGIN && me.x < WORLD_W - EDGE_MARGIN) moveX = 0;
                } else if (!freeAt(slabsNow, aheadX, me.y, me.radius)) {






                } else if (groundBelow(aheadX, me.y, 420) === null) {
                    if (Math.abs(me.vx) > 260 || rng() < 0.6) {
                        wantJump = true;
                        st.holdJumpT = 0.22;
                    } else moveX = 0;
                }
            }


            if (me.grounded && moveX !== 0 && Math.abs(me.vx) < 55) st.stuckT += dt;
            else if (Math.abs(me.vx) > 140 || moveX === 0) st.stuckT = 0;
            if (st.stuckT > 0.3 && me.grounded && !navDrive && !climbing) {


                const canHop = hopUseful(me, moveX);
                if (canHop) {
                    wantJump = true;
                    st.holdJumpT = 0.22;
                }
                if (st.stuckT > (canHop ? 1.1 : 0.45) && !navDrive) {

                    st.mode = 'reposition';
                    st.repoDir = -moveX;
                    st.modeT = 0.8 + rng() * 0.6;
                    st.stuckT = 0;
                }
            }


            if (me.grounded && !wantJump && !navDrive && !climbing && rng() < P.mobility * dt * 0.8 * pd.hopMul &&
                hopUseful(me, moveX)) {
                wantJump = true;
                st.holdJumpT = 0.06 + rng() * 0.12;
            }


            if (st.slideT > 0) {
                st.slideT -= dt;
                crouch = true;
            } else if (me.grounded && !navDrive && !climbing && Math.abs(me.vx) > 430 && Math.sign(me.vx) === moveX &&
                rng() < P.mobility * dt * 1.1) {
                st.slideT = 0.3 + rng() * 0.3;
            }
        }


        if (st.dodgeT > 0) {
            st.dodgeT -= dt;
            if (!(st.nav && st.nav.kind === 'spot') && st.mode !== 'recover') {
                moveX = st.dodgeDir;
                if (st.dodgeJump && me.grounded) {
                    wantJump = true;
                    st.holdJumpT = 0.2;
                }
            }
        }



        const cloudRun = st.inCloud && !(st.nav && st.nav.runner);
        if (st.fleeT > 0 && (cloudRun || !(st.nav && st.nav.kind === 'spot')) && st.mode !== 'recover') {
            if (st.fleeX !== null && st.fleeX !== undefined && Math.abs(st.fleeX - me.x) < 30) {
                moveX = 0;
                crouch = me.grounded;
            } else {
                moveX = st.fleeDir;
                if (st.fleeJump && me.grounded) {
                    wantJump = true;
                    st.holdJumpT = 0.2;
                }
            }
        }

        if (cf.thruster && st.mode !== 'recover') {
            const pad = EDGE_MARGIN + 260;
            if (me.x < pad && moveX < 0) moveX = 0;
            if (me.x > WORLD_W - pad && moveX > 0) moveX = 0;
        }




        const programRunning = !!(st.nav && st.nav.baked && st.nav.runner);
        if (!programRunning && me.x < EDGE_MARGIN && moveX < 0) moveX = me.x < EDGE_MARGIN * 0.6 ? 1 : 0;
        if (!programRunning && me.x > WORLD_W - EDGE_MARGIN && moveX > 0) moveX = me.x > WORLD_W - EDGE_MARGIN * 0.6 ? -1 : 0;
        const crossing =
            (me.x < EDGE_PANIC && me.vx < -450) ||
            (me.x > WORLD_W - EDGE_PANIC && me.vx > 450) ||
            (me.y < EDGE_PANIC && me.vy < -450) ||
            (me.y > WORLD_H - EDGE_PANIC && me.vy > 450);
        if (crossing && me.block && me.block.cooldownT <= 0 && !me.block.active) {
            wantBlock = true;
            crossBlock = true;
        }


        st.fireGateT -= dt;
        if (st.fireGateT <= 0) {
            st.fireGateT = 0.35 + rng() * 0.4;

            const aggNow = clamp(P.aggression + A.lowHpPush * hurt * 0.25 + press * 0.15 + pd.aggressionAdd +
                (pd.baitBlock ? (foeBlockReady ? -0.2 : 0.3) : 0), 0.05, 0.98);
            st.fireGate = st.punishT > 0 || rng() < 0.3 + aggNow * 0.65;
        }
        const gunOk = me.gun && !me.gun.reloading;



        let wantShoot = !(foe.dead || foe.hidden) &&
            goodShot &&
            st.clearT >= style.settle * P.reactionMs / 1000 &&
            (st.aimErrNow || 0) < 0.06 &&
            st.fireGate &&
            gunOk &&
            !wantBlock;




        if (wantShoot && !st.bankOn) {
            wantShoot = traceShot(game.map, me.x, me.y, me.radius, Math.cos(shotA), Math.sin(shotA), s, tx, ty, foeR, Math.min(2, s.bounces | 0)) >= 0 &&


                (drillsWalls(s) || s.remote > 0 || s.homing > 0 || seesBody(game.map, me.x, me.y, st.px, st.py, foe.radius));
        }

        const m = {
            moveX,
            wantJump,
            crouch
        };
        tunnelGuard(me, m);
        commit(inp, me, s, m, wantShoot, wantBlock);
        if (st.bWin) noteWindow(inp, m.crouch, wantShoot, navUsed, navUsedGoal, crossBlock);
    }







    function tunnelGuard(me, m) {
        const sd = opts.tunnels && st.nav && st.nav.baked && st.nav.runner ? st.nav.slideDrive : null;
        if (st.slotBackT > 0) st.slotBackT -= st.dt;
        if (!opts.tunnels) {} else if (sd) {
            m.moveX = sd.moveX;
            m.crouch = sd.crouch;
            m.wantJump = !!sd.jumpHeld;
            st.holdJumpT = 0;
        } else if (me.slideStuck || (me.sliding && lowCeiling(me))) {
            m.wantJump = false;
            st.holdJumpT = 0;
            m.crouch = true;
            if (me.slideStuck && m.moveX === 0) m.moveX = me.slideDir || 1;
        } else if (me.grounded && !me.sliding && m.moveX !== 0 && !(st.slotBackT > 0)) {



            const dir = Math.sign(m.moveX);
            const gap = slotAhead(me, dir);
            if (gap !== null) {
                if (me.vx * dir > 400) {
                    m.crouch = true;
                    m.wantJump = false;
                    st.holdJumpT = 0;
                } else if (gap < 8 && Math.abs(me.vx) < 60) {
                    st.slotBackT = 0.22;
                    st.slotDir = dir;
                }
            }
        }
        if (st.slotBackT > 0 && !sd) {
            m.moveX = -st.slotDir;
            m.wantJump = false;
        }
    }







    function allyInLine(me, s) {
        const ps = game.players || [];
        const dx = Math.cos(st.aimA),
            dy = Math.sin(st.aimA);
        const far = Math.min(st.foeDist || Infinity, 2400);
        const spread = Math.max(0, +s.spread || 0) * (Math.max(1, s.pellets | 0) > 1 ? 1 : 0.5);
        for (let j = 0; j < ps.length; j++) {
            const a = ps[j];
            if (j === myIndex || enemyIdx(j) || !a || a.dead || a.hidden) continue;
            const rx = a.x - me.x,
                ry = a.y - me.y;
            const along = rx * dx + ry * dy;
            if (along <= 0 || along > far + 40) continue;
            const off = Math.abs(rx * dy - ry * dx);
            if (off < (a.radius || 54) + 26 + spread * along) return true;
        }
        return false;
    }


    function detonateReady(me) {
        const bullets = game.bullets || [];
        let live = false;
        for (let i = 0; i < bullets.length; i++) {
            const b = bullets[i];
            if (b.dead || b.owner !== me || !(b.remote > 0)) continue;
            live = true;
            const players = game.players || [];
            for (let j = 0; j < players.length; j++) {
                const q = players[j];
                if (!q || q === me || q.dead || q.hidden || !enemyIdx(j)) continue;
                const dx = q.x - b.x,
                    dy = q.y - b.y;
                if (dx * dx + dy * dy < 150 * 150) return true;
            }
        }
        return !live;
    }




















    function unstick(me, m) {
        const u = st.uk || (st.uk = {
            xs: [],
            ys: [],
            air: 0,
            push: 0,
            dir: 0,
            tapF: 0,
            dropT: 0,
            dropDir: 0,
            banT: 0,
            banDir: 0,
            banX: 0,
            lastT: -1e9,
            routeT: 0,
            routeTo: null
        });
        const dt = st.dt;
        const dir = Math.abs(m.moveX) > 0.3 ? Math.sign(m.moveX) : 0;
        u.xs.push(me.x);
        if (u.xs.length > 30) u.xs.shift();
        u.ys.push(me.y);
        if (u.ys.length > 24) u.ys.shift();
        (u.ds || (u.ds = [])).push(dir);
        if (u.ds.length > 24) u.ds.shift();
        if (u.routeT > 0) u.routeT -= dt;
        if (u.skipT > 0) u.skipT -= dt;
        u.air = !me.grounded && Math.abs(me.vy) < 150 ? u.air + 1 : 0;
        u.push = dir !== 0 && dir === u.dir ? u.push + 1 : dir !== 0 ? 1 : 0;
        u.dir = dir;
        if (u.banT > 0) u.banT -= dt;





        if (!(u.routeT > 0) && !(u.skipT > 0) && u.ds.length >= 24 && !(st.nav && st.nav.baked)) {
            let pos = 0,
                neg = 0;
            for (const d of u.ds) {
                if (d > 0) pos++;
                else if (d < 0) neg++;
            }
            const wdir = pos >= 18 ? 1 : neg >= 18 ? -1 : 0;
            let x0 = Infinity,
                x1 = -Infinity;
            for (let i = u.xs.length - 24; i < u.xs.length; i++) {
                const x = u.xs[i];
                if (x < x0) x0 = x;
                if (x > x1) x1 = x;
            }
            if (wdir && x1 - x0 < 30 && Math.abs(u.ys[u.ys.length - 1] - u.ys[0]) < 60) {
                const atFoe = (st.px - me.x) * wdir > 0;
                u.routeTo = atFoe ? {
                    x: st.px,
                    y: st.py
                } : {
                    x: me.x + wdir * 500,
                    y: me.y - 100
                };
                u.routeT = 1.6;
                u.tapF = 0;
                u.dropT = 0;
                u.xs.length = 0;
                u.ys.length = 0;
                u.ds.length = 0;
                u.push = 0;
                u.air = 0;
                return;
            }
        }
        if (u.dropT > 0) {
            u.dropT -= dt;
            m.moveX = u.dropDir;
            m.wantJump = false;
            return;
        }
        if (u.tapF > 0) {

            m.wantJump = u.tapF < 10;
            st.holdJumpT = 0;
            if (u.dir === 0 && u.tapDir) m.moveX = u.tapDir;
            u.tapF -= FS;
            return;
        }

        if (u.banT > 0 && !me.grounded && dir === u.banDir && Math.abs(me.x - u.banX) < 90) {
            m.moveX = 0;
            return;
        }
        const span = (n) => {
            let a = Infinity,
                b = -Infinity;
            for (let i = u.xs.length - n; i < u.xs.length; i++) {
                a = Math.min(a, u.xs[i]);
                b = Math.max(b, u.xs[i]);
            }
            return b - a;
        };
        const hung = u.air >= 12 && u.push >= 10 && u.xs.length >= 12 && span(12) < 16;
        const pressed = me.grounded && u.push >= 30 && u.xs.length >= 30 && span(30) < 10;
        if (!hung && !pressed) return;
        if (st.nav && st.nav.runner) {
            const step = st.nav.steps && st.nav.steps[st.nav.si];
            if (step && step.kind === 'edge') blacklist(`b:${step.e.from}>${step.e.to}`, 600);
            st.nav = null;
        }
        u.air = 0;
        u.push = 0;
        if (st.now - u.lastT < 1.0) {
            u.dropT = 0.3;
            u.dropDir = -dir || (st.lastMoveX > 0 ? -1 : 1);
            u.banT = 0.8;
            u.banDir = dir;
            u.banX = me.x;
            m.moveX = u.dropDir;
            m.wantJump = false;
        } else {
            u.tapF = 10;
            u.tapDir = dir;
            m.wantJump = false;
            st.holdJumpT = 0;
        }
        u.lastT = st.now;
    }

    function commit(inp, me, s, m, wantShoot, wantBlock) {
        const dt = st.dt;




        if (noArms) wantShoot = false;



        if (wantShoot && s.detonate) wantShoot = detonateReady(me);

        if (wantShoot && allyInLine(me, s)) wantShoot = false;



        if (!wantShoot && s.bayonet > 0 && me.gun && !(me.gun.stabCd > 0)) {
            const q = stabTarget(game, me);
            if (q && enemyIdx(q.index)) wantShoot = true;
        }

        if (st.staggerT > 0) {
            st.staggerT -= dt;
            m.moveX = 0;
            m.wantJump = false;
        } else if (drive && brain.unstick !== false) unstick(me, m);
        inp.moveX = clamp(m.moveX, -1, 1);
        st.lastMoveX = inp.moveX;
        inp.moveY = 0;
        if (st.holdJumpT > 0) st.holdJumpT -= dt;
        inp.jumpPressed = m.wantJump && !st.prevJump;
        inp.jumpHeld = m.wantJump || st.holdJumpT > 0;


        const gunReady = !!(me.gun && !me.gun.reloading && !(me.gun.ammo <= 0) && !(me.gun.cooldown > 0));

        if (wantShoot && s.hpCostPerShot > 0 && me.hp <= s.hpCostPerShot * 3) wantShoot = false;
        if (st.tapT > 0) st.tapT -= dt;


        const tap = wantShoot && (!st.prevShoot || gunReady) && !(st.tapT > 0);
        if (tap) {
            st.tapT = (s.hpCostPerShot > 0 ? 0.16 : 0.08) + rng() * 0.05;

            if (skill.ease && skill.ease.tap > 0) st.tapT += skill.ease.tap;
        }
        inp.shootHeld = wantShoot;
        inp.shootPressed = tap;






        if (s.spinUp > 0 && me.gun && !wantShoot && !(me.gun.reloading) && st.foeDist < 1500) {
            if (st.spinKeep > 0 || !((me.gun.spin || 0) >= 0.9)) inp.shootHeld = true;
        }
        if (s.spinUp > 0) st.spinKeep = wantShoot ? 0.7 : Math.max(0, (st.spinKeep || 0) - dt);
        inp.blockPressed = wantBlock && !st.prevBlock;
        inp.crouchHeld = m.crouch;
        inp.confirmPressed = false;
        inp.leftPressed = false;
        inp.rightPressed = false;
        inp.pausePressed = false;
        st.prevJump = m.wantJump;
        st.prevShoot = wantShoot;
        st.prevBlock = wantBlock;
        st.lastShoot = wantShoot;
    }

    return {
        update,

        setBrainAction: (a) => applyBrainAction(a),

        _nav(r) {
            return getNav(r);
        },
        _bfs(navd, cur) {
            return bfs(navd, cur);
        },
        _segAt(navd, x, y, r, maxD) {
            return segAt(navd, x, y, r, maxD);
        },
        _state: st,

        _percept: percept,

        setPreset,
        getPreset: () => presetName,

        getCounters: () => cplan,
        _black: navBlack,
        _baked: {
            graph: (me) => bakedGraph(me),
            cur: (g, me) => bakedCur(g, me),
            meta: (g) => bakedMeta(g)
        },
    };
}
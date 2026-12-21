/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















import {
    clamp,
    lerp
} from '../shared.js';
import {
    t,
    N_,
    upper
} from '../i18n.js';
import {
    glyphs
} from '../render/textw.js';
import {
    qOf
} from '../render/quality.js';


const TEAM = ['#ff5a36', '#3aa0ff'];

const sideName = (i) => t('PLAYER {n}', {
    n: (i | 0) + 1
});
const INK = '#f0f0f6';
const SUB_INK = 'rgba(200,200,210,0.62)';
const HALO = '#06060a';
const BAR = '#07070b';
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const font = (weight, size) => `${weight} ${size}px ${FONT}`;





const DEFAULT_TO_WIN = 4;
const HALVES_PER_POINT = 2;
const BIG_DAMAGE = 100;
const BIG_KB = 1800;
const LANDSLIDE_LEAD = 3;
const COMEBACK_DEFICIT = 2;
const STREAK_BREAK = 2;


const T_IN = 0.30;
const T_SLAM_DELAY = 0.10;
const T_SLAM = 0.34;
const T_SUB_DELAY = 0.30;
const T_OUT = 0.34;
const DUR_FULL = 2.15;
const DUR_MATCH_WIN = 1.20;
const FAST_OUT = 0.22;

const PEND_MS = 1500;
const FRESH_S = 1.0;


const BAR_H = 96;
const TAG_SIZE = 86;
const TAG_TRACK = 16;
const TAG_Y = 0.455;
const SUB_SIZE = 22;
const SUB_TRACK = 9;
const SUB_DY = 56;
const HALO_R = 4;
const HALO_A = 0.32;
















function bodyCss(p) {
    const W = p && p.rWear;
    if (W && W.skin && !p.rSkinOff) return W.skin.anim ? '' : String(W.skin.colour || '');
    return (p && p.colour) || TEAM[((p && p.index) | 0) & 1];
}







export function namesFor(game, e) {
    const ps = ((game && game.players) || []).filter(Boolean);
    const victim = e && e.target;
    if (!victim) return null;
    const a = e.attacker;
    const shooter = a && a !== victim && typeof a.index === 'number' && a.index !== victim.index ?
        ps.find((p) => p.index === a.index) || a : null;
    const killer = shooter || (ps.length === 2 ? ps.find((p) => p !== victim && p.index !== victim.index) || null : null);
    const out = (x) => ({
        label: x.name,
        colour: x.css,
        slot: x.slot
    });
    return {
        victim: out(whoIs(victim)),
        killer: killer ? out(whoIs(killer)) : null
    };
}


function whoIs(p) {
    return {
        css: bodyCss(p),
        slot: typeof p.index === 'number' ? p.index : -1,
        name: p.name ? upper(String(p.name)) : t('PLAYER {n}', {
            n: (p.index | 0) + 1
        }),
    };
}








export const RULES = [{
        id: 'matchWin',
        when: (c) => c.matchWin,
        lines: [
            N_('{V} IS OUT OF ROUNDS'),
            N_('{K} TAKES THE WHOLE THING'),
            N_('GG, {V}'),
        ],
    },
    {
        id: 'firstBlood',
        when: (c) => c.firstBlood,
        lines: [
            N_('FIRST BLOOD — {K} STARTED IT'),
            N_('{V} BLINKED FIRST'),
            N_('SOMEBODY HAD TO GO FIRST'),
        ],
    },
    {
        id: 'edge',
        when: (c) => c.cause === 'edge',
        lines: [
            N_('{V} FELL FOR IT'),
            N_('GRAVITY 1 — {V} 0'),
            N_('THE FLOOR IS NOT YOUR FRIEND'),
            N_('{V} TOOK THE SCENIC ROUTE'),
        ],
    },
    {
        id: 'splat',
        when: (c) => c.cause === 'splat',
        lines: [
            N_('{V} MET A WALL. THE WALL WON'),
            N_('{V} FOUND THE EDGE OF THE MAP'),
            N_('WALL: UNDEFEATED'),
        ],
    },
    {
        id: 'poison',
        when: (c) => c.cause === 'poison',
        lines: [
            N_('{V} FORGOT TO READ THE LABEL'),
            N_('SLOW COOKED'),
            N_('{V} SHOULD SEE A DOCTOR'),
            N_('{V} DID NOT AGE WELL'),
        ],
    },
    {
        id: 'bigHit',
        when: (c) => c.damage >= BIG_DAMAGE || c.kb >= BIG_KB,
        lines: [
            N_('{V} LEFT THE SERVER'),
            N_('{V} IS IN ORBIT'),
            N_('ABSOLUTELY LAUNCHED'),
            N_('{V} WENT THAT WAY'),
        ],
    },
    {
        id: 'matchPointTaken',
        when: (c) => c.pointScored && c.matchPoint,
        lines: [
            N_('MATCH POINT. BREATHE, {V}'),
            N_('{K} CAN SMELL IT'),
            N_('ONE MORE, {K}'),
        ],
    },
    {
        id: 'landslide',
        when: (c) => c.landslide,
        lines: [
            N_('{K} NEEDS TO GO EASY'),
            N_('{V}, BLINK TWICE IF YOU NEED HELP'),
            N_("SOMEONE CALL {V}'S MUM"),
            N_('{K} IS DOING NUMBERS'),
        ],
    },
    {
        id: 'comeback',
        when: (c) => c.killerWasLosingBig,
        lines: [
            N_('{K} REMEMBERED HOW TO PLAY'),
            N_('THE ARC BEGINS'),
            N_('{K} IS NOT DONE YET'),
        ],
    },
    {
        id: 'streakBreaker',
        when: (c) => c.brokeStreak,
        lines: [
            N_("{V}'S RUN ENDS HERE"),
            N_('{K} HAD ENOUGH OF THAT'),
            N_('STREAK OVER, {V}'),
        ],
    },
    {
        id: 'selfInflicted',
        when: (c) => c.selfInflicted,
        lines: [
            N_('{V} DID THAT TO THEMSELVES'),
            N_('NOBODY TOUCHED {V}'),
            N_('{V} PLAYED ITSELF'),
        ],
    },
    {
        id: 'generic',
        when: () => true,
        lines: [
            N_("{V} COULDN'T HANDLE THE HEAT"),
            N_('{V} HAS BEEN DELETED'),
            N_('{V} RAN OUT OF IDEAS'),
            N_('SKILL ISSUE, {V}'),
            N_('{K} SAID NO'),
            N_('{V} WAS STANDING RIGHT THERE'),
        ],
    },
];


export function matchRule(c) {
    for (let i = 0; i < RULES.length; i++) {
        let ok = false;
        try {
            ok = !!RULES[i].when(c);
        } catch (e) {
            ok = false;
        }
        if (ok) return RULES[i];
    }
    return RULES[RULES.length - 1];
}





export function formatLine(tpl, c) {
    return t(String(tpl), {
        V: c.victimLabel || c.victim || sideName(0),
        K: c.killerLabel || c.killer || sideName(1)
    });
}






export function pickTagline(c, memory, rand) {
    const mem = memory || {};
    const r = typeof rand === 'function' ? rand : Math.random;
    let rule = matchRule(c);


    const usable = (ru) => ru.lines.map((_, k) => k).filter((k) => !c.noKiller || ru.lines[k].indexOf('{K}') < 0);
    let ids = usable(rule);
    if (!ids.length) {
        rule = RULES[RULES.length - 1];
        ids = usable(rule);
    }
    const n = ids.length;
    const last = mem[rule.id];

    let i = ids[Math.floor(clamp(r(), 0, 0.999999) * n) % n];
    if (n > 1 && i === last) {

        const at = ids.indexOf(last);
        const j = Math.floor(clamp(r(), 0, 0.999999) * (n - 1)) % (n - 1);
        i = ids[(at + 1 + j) % n];
    }
    mem[rule.id] = i;

    const template = rule.lines[i];
    return {
        ruleId: rule.id,
        template,
        line: formatLine(template, c)
    };
}














export function buildContext(e, pre, streak, who) {
    const ev = e || {};
    const target = ev.target || null;
    const vi = target && typeof target.index === 'number' ? (target.index | 0) & 1 : 0;
    const ki = 1 - vi;

    const p0 = (pre && pre.points) || [0, 0];
    const h0 = (pre && pre.half) || [0, 0];
    const pointsBefore = [p0[0] | 0, p0[1] | 0];
    const halfBefore = [h0[0] | 0, h0[1] | 0];


    const halfAfter = [halfBefore[0], halfBefore[1]];
    const pointsAfter = [pointsBefore[0], pointsBefore[1]];
    halfAfter[ki]++;
    let pointScored = false;
    if (halfAfter[ki] >= HALVES_PER_POINT) {
        pointScored = true;
        pointsAfter[ki]++;
        halfAfter[0] = 0;
        halfAfter[1] = 0;
    }
    const toWin = (pre && pre.toWin) | 0 || DEFAULT_TO_WIN;
    const matchWin = pointsAfter[ki] >= toWin;

    const attacker = ev.attacker || null;
    const attackerIdx = attacker && typeof attacker.index === 'number' ? attacker.index : -1;
    const selfInflicted = !attacker || attacker === target || attackerIdx === vi;

    const st = streak || {
        side: -1,
        n: 0
    };
    const victimStreak = st.side === vi ? (st.n | 0) : 0;

    const vw = who && who.victim,
        kw = who && who.killer;
    return {
        victimIndex: vi,
        killerIndex: ki,
        victim: sideName(vi),
        killer: sideName(ki),
        victimLabel: vw ? vw.label : '',
        killerLabel: kw ? kw.label : '',
        victimColour: vw ? vw.colour : TEAM[vi],
        killerColour: kw ? kw.colour : TEAM[ki],
        victimSlot: vw && typeof vw.slot === 'number' ? vw.slot : -1,
        killerSlot: kw && typeof kw.slot === 'number' ? kw.slot : -1,
        noKiller: !!who && !kw,
        cause: ev.cause || 'bullet',
        damage: Number(ev.damage) || 0,
        kb: Number(ev.kb) || 0,
        dirX: Number(ev.dirX) || 0,
        dirY: Number(ev.dirY) || 0,

        pointsBefore,
        halfBefore,
        pointsAfter,
        halfAfter,
        pointScored,
        matchWin,
        matchPoint: !matchWin && pointsAfter[ki] >= toWin - 1,

        firstBlood: pointsBefore[0] === 0 && pointsBefore[1] === 0 &&
            halfBefore[0] === 0 && halfBefore[1] === 0,
        selfInflicted,
        victimStreak,
        brokeStreak: victimStreak >= STREAK_BREAK,
        landslide: pointsAfter[ki] - pointsAfter[vi] >= LANDSLIDE_LEAD,
        victimWasWinningBig: pointsBefore[vi] - pointsBefore[ki] >= COMEBACK_DEFICIT,
        killerWasLosingBig: pointsBefore[ki] <= pointsBefore[vi] - COMEBACK_DEFICIT,
    };
}


export function subLineFor(c) {
    if (c.noKiller) return '';
    const team = c.killerLabel || c.killer;
    if (c.matchWin) return t('MATCH TO {team}', {
        team
    });
    if (c.pointScored) {
        return c.matchPoint ? t('POINT TO {team} · MATCH POINT', {
            team
        }) : t('POINT TO {team}', {
            team
        });
    }
    return t('HALF POINT · {team}', {
        team
    });
}





function freshState() {
    return {
        active: false,
        t: 0,
        dur: DUR_FULL,
        fastOut: false,
        line: '',
        sub: '',
        ruleId: '',
        ctx: null,
        layout: null,
        subLayout: null,
        memory: {},
        streak: {
            side: -1,
            n: 0
        },
        pre: {
            points: [0, 0],
            half: [0, 0],
            toWin: 0
        },
        wired: false,
        subAt: 0,
        pend: null,
        lastState: '',
    };
}





export function initWasted(game) {
    if (!game) return null;
    let w = game.wasted;
    if (!w) {
        w = freshState();
        game.wasted = w;
    }
    if (!w.wired && game.events && typeof game.events.on === 'function') {
        w.wired = true;
        game.events.on('kill', (e) => onKill(game, e));
    }
    return w;
}


export function clearWasted(game) {
    const w = game && game.wasted;
    if (!w) return;
    w.active = false;
    w.t = 0;
    w.layout = null;
    w.subLayout = null;
    w.ctx = null;
}

function onKill(game, e) {
    const w = game && game.wasted;
    if (!w) return;

    if (game.tutorial) return;








    const m = game.match;
    if (game.online && game.net && game.net.playing && e && e.target) {
        const me = game.net.slot;
        const a = e.attacker;
        const mine = e.target.index === me || !!(a && a !== e.target && a.index === me);
        if (m && m.ltm === 'gungame') {
            if (e.target.index !== me) return;
        } else if (!mine && m && m.meta) {
            w.pend = {
                e,
                at: nowMs()
            };
            return;
        }
    }
    startOverlay(game, w, e);
}

const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());


function startOverlay(game, w, e) {



    const m = game.match;
    if (m && (m.pointsToWin | 0) > 0) w.pre.toWin = m.pointsToWin | 0;
    let who = null;
    try {
        who = namesFor(game, e);
    } catch (err) {
        who = null;
    }
    const c = buildContext(e, w.pre, w.streak, who);
    const room = !!(m && m.meta);
    if (room) roomContext(c);


    if (w.streak.side === c.killerIndex) w.streak.n++;
    else {
        w.streak.side = c.killerIndex;
        w.streak.n = 1;
    }

    const rand = (game.rng && typeof game.rng === 'function') ? game.rng : Math.random;
    const pick = pickTagline(c, w.memory, rand);


    w.active = true;
    w.t = 0;
    w.fastOut = false;
    w.dur = c.matchWin ? DUR_MATCH_WIN : DUR_FULL;
    w.line = pick.line;
    w.ruleId = pick.ruleId;

    w.sub = room ? '' : subLineFor(c);
    w.subAt = 0;
    w.ctx = c;
    w.layout = null;
    w.subLayout = null;
    w.pend = null;
}











function roomContext(c) {
    c.pointScored = false;
    c.matchWin = false;
    c.matchPoint = false;
    c.firstBlood = false;
    c.landslide = false;
    c.victimWasWinningBig = false;
    c.killerWasLosingBig = false;
    c.victimStreak = 0;
    c.brokeStreak = false;
}







function roundOver(game, w) {
    const p = w.pend;
    w.pend = null;
    const fresh = w.active && w.t < FRESH_S;
    if (!fresh) {
        if (!p || nowMs() - p.at > PEND_MS) return;
        startOverlay(game, w, p.e);
    }
    const m = game.match;
    w.sub = roomResult(game, w.ctx);
    w.subAt = w.t;
    w.subLayout = null;
    if (m && m.pending === 'matchEnd') w.dur = Math.min(w.dur, Math.max(DUR_MATCH_WIN, w.t + 0.5));
}


function roomResult(game, c) {
    const m = game.match || {};
    const ws = Array.isArray(m.lastRoundWinners) && m.lastRoundWinners.length ? m.lastRoundWinners :
        (m.lastKillWinner >= 0 ? [m.lastKillWinner] : []);
    if (!ws.length) return t('DRAW');
    const p = (game.players || [])[ws[0] | 0];
    if (!p || !c) return '';

    let lab;
    if (p.index === c.killerSlot && c.killerLabel) lab = c.killerLabel;
    else if (p.index === c.victimSlot && c.victimLabel) lab = c.victimLabel;
    else {
        const x = whoIs(p);
        lab = x.name;
        c.winLabel = lab;
        c.winColour = x.css;
    }
    if (m.pending === 'matchEnd') return t('MATCH TO {team}', {
        team: lab
    });
    if (m.battleOnly) return t('{who} TAKES A BATTLE', {
        who: lab
    });
    return t('{who} TAKES THE ROUND', {
        who: lab
    });
}





export function renderWasted(game, ctx) {
    const w = game && game.wasted;
    if (!w) return;

    const state = game.state || (game.match && game.match.state) || 'menu';
    const rdt = (game.time && game.time.realDt) || 0;



    if (state === 'fighting' || state === 'spawning' || state === 'menu') {
        const m = game.match;
        const pts = (m && m.points) || [0, 0];
        const hlf = (m && m.half) || [0, 0];
        w.pre.points[0] = pts[0] | 0;
        w.pre.points[1] = pts[1] | 0;
        w.pre.half[0] = hlf[0] | 0;
        w.pre.half[1] = hlf[1] | 0;
        w.pre.toWin = (m && m.pointsToWin) | 0 || DEFAULT_TO_WIN;
    }
    if (state === 'menu') {
        w.streak.side = -1;
        w.streak.n = 0;
    }


    const m = game.match;
    if (state === 'roundEnd' && w.lastState !== 'roundEnd' && m && m.meta && m.ltm !== 'gungame') {
        try {
            roundOver(game, w);
        } catch (err) {}
    }
    w.lastState = state;
    if (state !== 'fighting' && state !== 'roundEnd') w.pend = null;


    if (state === 'menu' || state === 'cardPick') {
        clearWasted(game);
        return;
    }
    if (!w.active) return;
    if (state === 'paused') return;


    if (state === 'matchEnd' && !w.fastOut) {
        w.fastOut = true;
        w.dur = Math.min(w.dur, w.t + FAST_OUT);
    }

    w.t += rdt;
    if (w.t >= w.dur) {
        clearWasted(game);
        return;
    }

    try {
        draw(game, ctx, w);
    } catch (err) {

        clearWasted(game);
    }
}

let _vig = null,
    _vigCtx = null,
    _vigW = 0,
    _vigH = 0;

function vignette(ctx, W, H) {
    if (_vig && _vigCtx === ctx && _vigW === W && _vigH === H) return _vig;
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.20, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(6,6,9,0)');
    g.addColorStop(0.62, 'rgba(6,6,9,0.26)');
    g.addColorStop(1, 'rgba(6,6,9,0.86)');
    _vig = g;
    _vigCtx = ctx;
    _vigW = W;
    _vigH = H;
    return g;
}

function easeOutCubic(u) {
    const k = 1 - u;
    return 1 - k * k * k;
}




function wash(env) {
    const a1 = 0.44 * env,
        a2 = 0.055 * env;
    const A = 1 - (1 - a1) * (1 - a2);
    if (A <= 0) return 'rgba(0,0,0,0)';
    const k1 = (a1 * (1 - a2)) / A,
        k2 = a2 / A;
    const r = 9 * k1 + 140 * k2,
        b = 13 * k1 + 152 * k2;
    return `rgba(${r.toFixed(2)},${r.toFixed(2)},${b.toFixed(2)},${A.toFixed(4)})`;
}








const _spr = {
    tag: null,
    sub: null
};

function sprite(ctx, L, which) {
    if (!L || typeof document === 'undefined' || typeof ctx.getTransform !== 'function') return null;
    const m = ctx.getTransform();
    const k = Math.hypot(m.a, m.b) || 1;
    let s = _spr[which];
    if (s && s.L === L && Math.abs(s.k - k) < 1e-3) return s;
    try {
        if (!s) {
            const cv = document.createElement('canvas');
            const c = cv.getContext('2d');
            if (!c) return null;
            s = {
                cv,
                c,
                L: null,
                k: 0,
                ox: 0,
                oy: 0,
                dw: 0,
                dh: 0
            };
            _spr[which] = s;
        }
        const padX = HALO_R + L.size * 0.2 + 2;
        const top = L.size * 1.3 + HALO_R + 2,
            bot = L.size * 0.5 + HALO_R + 2;
        s.cv.width = Math.max(1, Math.ceil((L.total + 2 * padX) * k));
        s.cv.height = Math.max(1, Math.ceil((top + bot) * k));
        const c = s.c;
        c.setTransform(k, 0, 0, k, 0, 0);
        const ox = padX + L.total / 2,
            oy = top;
        if (which === 'tag') {
            for (let i = 0; i < 8; i++) {
                const a = (i / 8) * Math.PI * 2;
                drawLayout(c, L, ox + Math.cos(a) * HALO_R, oy + Math.sin(a) * HALO_R, 1, HALO_A, HALO);
            }
        } else {
            drawLayout(c, L, ox, oy, 1, 0.5, HALO);
        }
        drawLayout(c, L, ox, oy, 1, 1, null);
        s.L = L;
        s.k = k;
        s.ox = ox;
        s.oy = oy;
        s.dw = s.cv.width / k;
        s.dh = s.cv.height / k;
        return s;
    } catch (e) {
        _spr[which] = null;
        return null;
    }
}

function blit(ctx, s, cx, cy, scale, alpha) {
    if (alpha <= 0.003) return;
    ctx.save();
    ctx.translate(cx, cy);
    if (scale !== 1) ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.drawImage(s.cv, -s.ox, -s.oy, s.dw, s.dh);
    ctx.restore();
}

function draw(game, ctx, w) {
    const W = (game.view && game.view.w) || 1920;
    const H = (game.view && game.view.h) || 1080;

    const t = w.t;
    const outStart = Math.max(0, w.dur - T_OUT);
    const kIn = easeOutCubic(clamp(t / T_IN, 0, 1));
    const kOut = t >= outStart ? clamp((t - outStart) / Math.max(T_OUT, 1e-4), 0, 1) : 0;
    const env = kIn * (1 - kOut);
    if (env <= 0.002) return;

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';





    ctx.globalAlpha = 1;
    ctx.fillStyle = wash(env);
    ctx.fillRect(0, 0, W, H);




    if (qOf(game).killVignette !== false) {
        ctx.globalAlpha = env;
        ctx.fillStyle = vignette(ctx, W, H);
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
    }


    const bh = BAR_H * kIn * (1 - kOut * kOut);
    if (bh > 0.5) {
        ctx.fillStyle = BAR;
        ctx.fillRect(0, 0, W, bh);
        ctx.fillRect(0, H - bh, W, bh);
    }


    const tt = t - T_SLAM_DELAY;
    if (tt > 0 && w.line) {
        if (!w.layout) {
            w.layout = layout(ctx, w.line, TAG_SIZE, TAG_TRACK, W * 0.84, 200, INK, tintsOf(w.ctx));
        }
        const L = w.layout;
        const u = clamp(tt / T_SLAM, 0, 1);
        const e = easeOutCubic(u);
        const wob = Math.exp(-6 * u) * Math.sin(u * 18) * 0.035;
        const scale = lerp(1.15, 1.0, e) + wob;
        const alpha = clamp(tt / 0.08, 0, 1) * (1 - kOut);

        const dx = Math.sin(t * 0.8 + 1.3) * 1.8 * u;
        const dy = Math.sin(t * 1.25) * 2.2 * u - (1 - e) * 10;

        const cx = W / 2 + dx;
        const cy = H * TAG_Y + dy;





        const spr = sprite(ctx, L, 'tag');
        if (spr) blit(ctx, spr, cx, cy, scale, alpha);
        else {
            for (let i = 0; i < 8; i++) {
                const a = (i / 8) * Math.PI * 2;
                drawLayout(ctx, L, cx + Math.cos(a) * HALO_R, cy + Math.sin(a) * HALO_R,
                    scale, alpha * HALO_A, HALO);
            }
            drawLayout(ctx, L, cx, cy, scale, alpha, null);
        }


        const st = t - Math.max(T_SUB_DELAY, w.subAt || 0);
        if (st > 0 && w.sub) {
            if (!w.subLayout) {
                w.subLayout = layout(ctx, w.sub, SUB_SIZE, SUB_TRACK, W * 0.7, 300, SUB_INK, tintsOf(w.ctx));
            }
            const sa = clamp(st / 0.22, 0, 1) * (1 - kOut) * 0.92;
            const sy = cy + SUB_DY + (1 - clamp(st / 0.22, 0, 1)) * 6;
            const ss = sprite(ctx, w.subLayout, 'sub');
            if (ss) blit(ctx, ss, W / 2, sy, 1, sa);
            else {
                drawLayout(ctx, w.subLayout, W / 2, sy, 1, sa * 0.5, HALO);
                drawLayout(ctx, w.subLayout, W / 2, sy, 1, sa, null);
            }
        }
    }

    ctx.restore();
}








function tintsOf(c) {
    if (!c) return null;
    const out = [];
    const v = c.victimLabel || c.victim || sideName(0),
        k = c.killerLabel || (c.noKiller ? '' : c.killer || sideName(1));
    if (v) out.push({
        t: v,
        c: c.victimColour
    });
    if (k && k !== v) out.push({
        t: k,
        c: c.killerColour
    });

    if (c.winLabel && c.winLabel !== v && c.winLabel !== k) out.push({
        t: c.winLabel,
        c: c.winColour
    });
    return out;
}



const LETTER = /\p{L}/u;

function colourSegments(text, base, tints) {
    const out = [];
    const names = tints || [{
        t: sideName(0),
        c: TEAM[0]
    }, {
        t: sideName(1),
        c: TEAM[1]
    }];
    let i = 0;
    for (let p = 0; p < text.length;) {
        let hit = -1;
        for (let k = 0; k < names.length && hit < 0; k++) {
            const nm = names[k].t;
            if (!nm || !text.startsWith(nm, p)) continue;
            const before = p > 0 ? text[p - 1] : '';
            const after = text[p + nm.length] || '';
            if ((before && LETTER.test(before)) || (after && LETTER.test(after))) continue;
            hit = k;
        }
        if (hit < 0) {
            p++;
            continue;
        }
        if (p > i) out.push({
            t: text.slice(i, p),
            c: base
        });
        out.push({
            t: names[hit].t,
            c: names[hit].c || base
        });
        p += names[hit].t.length;
        i = p;
    }
    if (i < text.length) out.push({
        t: text.slice(i),
        c: base
    });
    if (!out.length) out.push({
        t: text,
        c: base
    });
    return out;
}

function layout(ctx, text, baseSize, baseTrack, maxW, weight, base, tints = null) {
    const segs = colourSegments(String(text), base, tints);

    ctx.font = font(weight, baseSize);
    let raw = 0;
    const chars = [];
    for (const s of segs) {
        for (const ch of glyphs(s.t)) {
            const cw = (ctx.measureText(ch) || {}).width || 0;
            chars.push({
                ch,
                c: s.c,
                w: cw
            });
            raw += cw + baseTrack;
        }
    }
    raw -= baseTrack;

    let size = baseSize;
    let track = baseTrack;
    let total = raw;
    if (raw > maxW && raw > 0) {
        const k = maxW / raw;
        size = baseSize * k;
        track = baseTrack * k;

        ctx.font = font(weight, size);
        total = 0;
        for (const c of chars) {
            c.w = (ctx.measureText(c.ch) || {}).width || 0;
            total += c.w + track;
        }
        total -= track;
    }

    return {
        chars,
        total,
        size,
        track,
        weight
    };
}

function drawLayout(ctx, L, cx, cy, scale, alpha, override) {
    if (!L || alpha <= 0.003) return;
    ctx.save();
    ctx.translate(cx, cy);
    if (scale !== 1) ctx.scale(scale, scale);
    ctx.font = font(L.weight, L.size);
    ctx.textAlign = 'left';
    ctx.globalAlpha = alpha;
    let x = -L.total / 2;
    for (let i = 0; i < L.chars.length; i++) {
        const c = L.chars[i];
        ctx.fillStyle = override || c.c;
        ctx.fillText(c.ch, x, 0);
        x += c.w + L.track;
    }
    ctx.restore();
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


























import {
    clamp,
    TAU
} from '../shared.js';
import {
    spawnRagdoll
} from './stickman.js';
import {
    bulletVisualR
} from '../combat/bullet.js';
import {
    isTouch
} from '../game/device.js';
import {
    qOf
} from './quality.js';


export const PALETTE = {
    bgInner: '#15151d',
    bgOuter: '#0a0a0e',
    slab: '#c8c8cd',
    slabEdge: '#96969f',
    slabShade: '#a4a4ad',
    ink: '#0d0d12',
    ui: '#c8c8cd',
    white: '#ffffff',
    p1: '#ff5a36',
    p2: '#3aa0ff',
};
const RGB = ['255,90,54', '58,160,255'];
const NEUTRAL_RGB = '235,235,242';
const POISON_RGB = '124,236,72';



const RGB_DARK = ['150,48,26', '28,88,150'];




const RGB_N = [
    [255, 90, 54],
    [58, 160, 255]
];
const NEUTRAL_N = [235, 235, 242];
const HEAT_WHITE = [255, 248, 238];
const HEAT_GOLD = [255, 205, 74];


const BREAK_GREY = '#c4c4d0';

export const teamColor = (i) => (i === 1 ? PALETTE.p2 : PALETTE.p1);
export const teamRGB = (i) => (i === 1 ? RGB[1] : RGB[0]);
export const teamRGBDark = (i) => (i === 1 ? RGB_DARK[1] : RGB_DARK[0]);






const MAX_PARTICLES = isTouch() ? 220 : 400;
const MAX_RINGS = 24;
const MAX_STREAKS = 16;
const MAX_FLASHES = 20;
const MAX_NUMBERS = 28;

const TRAIL_MAX = 10;





const MAX_LOCK_PATHS = 16;
const PATH_MAX = 12;
const PATH_TURN = 0.14;
const PATH_LIFE = 0.75;
const PATH_FADE = 0.35;
const MAX_GLINTS = 12;
const GLINT_LIFE = 0.26;
const GLINT_RGB = '255,226,140';

const HITSTOP_MIN = 0.05;
const HITSTOP_MAX = 0.08;




const HITSTOP_DUTY = 4.5;


const HITSTOP_MIN_DMG = 20;




const SHAKE_HIT_A = 0.002784;
const SHAKE_HIT_B = 1.661;
const SHAKE_HIT_MIN = 0.03;
const SHAKE_HIT_MAX = 3.2;
const SHAKE_SHOOT_MAX = 0.26;
const SHAKE_KILL = 6.0;
const SHAKE_PARRY = 2.6;
const SHAKE_BOUNCE = 4.0;
const SHAKE_LAND_MAX = 0.8;
const SHOOT_SHAKE_LOCK = 0.075;



const HIT_SHAKE_LOCK = 0.062;





const NUM_LIFE = 0.8;
const NUM_BREAK_LIFE = 1.0;




const NUM_MERGE = 0.09;




const NUM_MERGE_MAX = 0.22;
const NUM_RISE = -215;
const NUM_GRAV = 250;
const NUM_BREAK_GRAV = 620;



const HEAT_MID = 5;
const HEAT_TOP = 11;

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

const KILL_PUNCH = 0.13;
const BOUNCE_PUNCH = 0.05;
const SLIDE_ZOOM = 1.045;


const K_DOT = 0,
    K_SPARK = 1,
    K_CHUNK = 2;

const idx = (p) => (typeof p === 'number' ? p : (p && p.index) || 0);

const mixN = (a, b, k) => [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
];


function heatRGB(ai, combo) {
    const base = (ai === 0 || ai === 1) ? RGB_N[ai] : NEUTRAL_N;
    const n = combo > 1 ? combo : 1;
    const c = n <= HEAT_MID ?
        mixN(base, HEAT_WHITE, (n - 1) / (HEAT_MID - 1)) :
        mixN(HEAT_WHITE, HEAT_GOLD, clamp((n - HEAT_MID) / (HEAT_TOP - HEAT_MID), 0, 1));
    return `${c[0] | 0},${c[1] | 0},${c[2] | 0}`;
}

function makePool(n, make) {
    const a = new Array(n);
    for (let i = 0; i < n; i++) a[i] = make();
    return a;
}


function fightOver(game) {
    const m = game.match;
    const teams = !!(m && m.meta && m.meta.mode === 'teams');
    let side = null;
    for (const p of game.players || []) {
        if (!p || p.dead || p.vacant) continue;
        const s = teams ? (p.team | 0) : p.index;
        if (side === null) side = s;
        else if (s !== side) return false;
    }
    return true;
}

export function createFx(game) {
    const fx = {
        particles: makePool(MAX_PARTICLES, () => ({
            active: false,
            back: false,
            kind: K_DOT,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            g: 0,
            drag: 0.8,
            life: 0,
            maxLife: 1,
            size: 3,
            rgb: NEUTRAL_RGB,
            a0: 1,
        })),
        pCursor: 0,
        rings: makePool(MAX_RINGS, () => ({
            active: false,
            x: 0,
            y: 0,
            r: 0,
            rv: 0,
            w: 3,
            life: 0,
            maxLife: 1,
            rgb: NEUTRAL_RGB,
            a0: 1,
        })),
        rCursor: 0,
        streaks: makePool(MAX_STREAKS, () => ({
            active: false,
            x: 0,
            y: 0,
            dx: 1,
            dy: 0,
            len: 200,
            w: 10,
            life: 0,
            maxLife: 1,
            rgb: NEUTRAL_RGB,
        })),
        sCursor: 0,
        flashes: makePool(MAX_FLASHES, () => ({
            active: false,
            x: 0,
            y: 0,
            ang: 0,
            size: 30,
            life: 0,
            maxLife: 1,
            rgb: NEUTRAL_RGB,
        })),
        fCursor: 0,
        lockPaths: makePool(MAX_LOCK_PATHS, () => ({
            active: false,
            bullet: null,
            n: 0,
            xs: new Float64Array(PATH_MAX),
            ys: new Float64Array(PATH_MAX),
            ts: new Float64Array(PATH_MAX),
            hx: 0,
            hy: 0,
            heading: 0,
            stamp: 0,
            fade: 0,
            size: 14,
            rgb: NEUTRAL_RGB,
        })),
        lpCursor: 0,
        pathClock: 0,
        pathFrame: 0,
        glints: makePool(MAX_GLINTS, () => ({
            active: false,
            x: 0,
            y: 0,
            ang: 0,
            size: 20,
            life: 0,
            maxLife: 1,
        })),
        gCursor: 0,
        numbers: makePool(MAX_NUMBERS, () => ({
            active: false,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            life: 0,
            maxLife: 1,
            dmg: 0,
            combo: 1,
            ai: -1,
            broken: 0,
            heal: 0,
            pop: 0,
            born: 0,
        })),
        nCursor: 0,


        numSlotO: [],
        numSlotT: [],
        numClock: 0,

        hitstopLock: 0,

        trailStamp: 0,
        trailOwners: [],
        trailFree: [],
        shootShakeLock: 0,
        hitShakeLock: 0,
        pendingHitDmg: 0,
        slideAcc: [0, 0],
        _off: [],
        game,
    };





    const scratch = {
        active: false,
        back: false,
        kind: K_DOT,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        g: 0,
        drag: 0.8,
        life: 0,
        maxLife: 1,
        size: 3,
        rgb: NEUTRAL_RGB,
        a0: 1,
    };
    let keepAcc = 0;

    function particle(x, y, vx, vy, life, size, rgb, kind, back, g, drag, a0) {
        const keep = qOf(fx.game).pKeep;
        if (keep < 1) {
            keepAcc += keep;
            if (keepAcc < 1) {
                const o = scratch;
                o.x = x;
                o.y = y;
                o.vx = vx;
                o.vy = vy;
                o.life = life;
                o.maxLife = life;
                o.size = size;
                o.rgb = rgb;
                o.g = g;
                o.drag = drag;
                o.kind = kind;
                return o;
            }
            keepAcc -= 1;
        }
        const p = fx.particles[fx.pCursor];
        fx.pCursor = (fx.pCursor + 1) % MAX_PARTICLES;
        p.active = true;
        p.back = !!back;
        p.kind = kind;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.life = life;
        p.maxLife = life;
        p.size = size;
        p.rgb = rgb;
        p.g = g;
        p.drag = drag;
        p.a0 = a0 === undefined ? 1 : a0;
        return p;
    }

    function ring(x, y, r, rv, w, life, rgb, a0) {
        const o = fx.rings[fx.rCursor];
        fx.rCursor = (fx.rCursor + 1) % MAX_RINGS;
        o.active = true;
        o.x = x;
        o.y = y;
        o.r = r;
        o.rv = rv;
        o.w = w;
        o.life = life;
        o.maxLife = life;
        o.rgb = rgb;
        o.a0 = a0 === undefined ? 1 : a0;
    }

    function streak(x, y, dx, dy, len, w, life, rgb) {
        const o = fx.streaks[fx.sCursor];
        fx.sCursor = (fx.sCursor + 1) % MAX_STREAKS;
        o.active = true;
        o.x = x;
        o.y = y;
        o.dx = dx;
        o.dy = dy;
        o.len = len;
        o.w = w;
        o.life = life;
        o.maxLife = life;
        o.rgb = rgb;
    }

    function flash(x, y, ang, size, life, rgb) {
        const o = fx.flashes[fx.fCursor];
        fx.fCursor = (fx.fCursor + 1) % MAX_FLASHES;
        o.active = true;
        o.x = x;
        o.y = y;
        o.ang = ang;
        o.size = size;
        o.life = life;
        o.maxLife = life;
        o.rgb = rgb;
    }




    function damageNumber(ti, x, y, dmg, combo, ai) {
        if (!(dmg > 0) || ti < 0) return;
        const prev = fx.numSlotO[ti];
        if (prev && prev.active && !prev.broken &&
            fx.numClock - fx.numSlotT[ti] < NUM_MERGE &&
            fx.numClock - prev.born < NUM_MERGE_MAX) {
            prev.dmg += dmg;
            if (combo > prev.combo) prev.combo = combo;
            prev.ai = ai;
            prev.pop = Math.min(1.6, prev.pop + 0.55);
            prev.life = Math.max(prev.life, prev.maxLife * 0.82);
            fx.numSlotT[ti] = fx.numClock;
            return;
        }
        const o = fx.numbers[fx.nCursor];
        fx.nCursor = (fx.nCursor + 1) % MAX_NUMBERS;
        o.active = true;
        o.broken = 0;
        o.heal = 0;
        o.x = x + (Math.random() - 0.5) * 26;
        o.y = y - 16 + (Math.random() - 0.5) * 18;
        o.vx = (Math.random() - 0.5) * 72;
        o.vy = NUM_RISE * (0.85 + Math.random() * 0.3);
        o.life = NUM_LIFE;
        o.maxLife = NUM_LIFE;
        o.dmg = dmg;
        o.combo = combo > 1 ? combo : 1;
        o.ai = ai;
        o.pop = 1;
        o.born = fx.numClock;
        fx.numSlotO[ti] = o;
        fx.numSlotT[ti] = fx.numClock;
    }




    function healNumber(x, y, amount) {
        if (!(amount > 0)) return;
        const o = fx.numbers[fx.nCursor];
        fx.nCursor = (fx.nCursor + 1) % MAX_NUMBERS;
        o.active = true;
        o.broken = 0;
        o.heal = 1;
        o.x = x + (Math.random() - 0.5) * 22;
        o.y = y - 30 + (Math.random() - 0.5) * 12;
        o.vx = (Math.random() - 0.5) * 46;
        o.vy = NUM_RISE * 0.8;
        o.life = NUM_LIFE;
        o.maxLife = NUM_LIFE;
        o.dmg = amount;
        o.combo = 1;
        o.ai = -1;
        o.pop = 1;
        o.born = fx.numClock;
    }

    function burst(x, y, count, speed, rgb, spreadDir, spreadArc, opts) {
        const o = opts || 0;
        const base = spreadDir === undefined ? Math.random() * TAU : spreadDir;
        const arc = spreadArc === undefined ? TAU : spreadArc;
        for (let i = 0; i < count; i++) {
            const a = base + (Math.random() - 0.5) * arc;
            const s = speed * (0.35 + Math.random() * 0.9);
            particle(
                x + Math.cos(a) * 6, y + Math.sin(a) * 6,
                Math.cos(a) * s, Math.sin(a) * s,
                (o.life || 0.36) * (0.6 + Math.random() * 0.8),
                (o.size || 4) * (0.6 + Math.random() * 0.9),
                rgb,
                o.kind === undefined ? (Math.random() < 0.55 ? K_SPARK : K_DOT) : o.kind, !!o.back,
                o.g === undefined ? 900 : o.g,
                o.drag === undefined ? 0.12 : o.drag,
                o.a0
            );
        }
    }

    const cam = () => game && game.camera;
    const shake = (power) => {
        const c = cam();
        if (c && c.addShake) c.addShake(power);
    };


    const bus = game && game.events;
    const on = (name, fn) => {
        if (bus && bus.on) fx._off.push(bus.on(name, fn));
    };

    on('hit', (e) => {
        if (!e) return;
        const t = e.target,
            a = e.attacker;
        const dmg = clamp(e.damage || 0, 0, 200);
        const rgb = a ? teamRGB(idx(a)) : NEUTRAL_RGB;
        const x = e.x !== undefined ? e.x : (t ? t.x : 0);
        const y = e.y !== undefined ? e.y : (t ? t.y : 0);
        const dx = e.dirX || 0,
            dy = e.dirY || 0;
        const dir = (dx || dy) ? Math.atan2(dy, dx) : Math.random() * TAU;



        const k = clamp(dmg / 60, 0.12, 2);
        const count = Math.round(clamp(3 + dmg * 0.2, 3, 16));
        burst(x, y, count, 260 + 220 * k, rgb, dir, 1.5, {
            life: 0.3,
            size: 4.2
        });
        burst(x, y, Math.round(clamp(dmg * 0.06, 1, 5)), 180, NEUTRAL_RGB, dir, 2.4, {
            life: 0.22,
            size: 3,
            kind: K_DOT
        });
        ring(x, y, 8 + 10 * k, 520 + 260 * k, 3 + 2 * k, 0.2, rgb, 0.55);


        if (dmg > fx.pendingHitDmg) fx.pendingHitDmg = dmg;

        if (t) {
            t.rFlashT = Math.max(t.rFlashT || 0, clamp(0.06 + dmg * 0.001, 0.06, 0.14));
            t.rSquashImpulse = (t.rSquashImpulse || 0) + clamp(dmg * 0.0025, 0.02, 0.18);
        }


        damageNumber(t ? idx(t) : -1, x, y, dmg, (e.combo | 0) || 1, a ? idx(a) : -1);




        if (dmg >= HITSTOP_MIN_DMG && fx.hitstopLock <= 0 && game.time && game.time.hitstop) {
            const d = clamp(HITSTOP_MIN + dmg * 0.0005, HITSTOP_MIN, HITSTOP_MAX);
            game.time.hitstop(d);
            fx.hitstopLock = d * HITSTOP_DUTY;
        }
    });





    on('dotTick', (e) => {
        if (!e || !e.target) return;
        const t = e.target,
            a = e.attacker;
        const dmg = clamp(e.damage || 0, 0, 200);
        const r = t.radius || 54;
        const x = t.x,
            y = t.y - r * 0.2;
        burst(x, y, 6, 150, POISON_RGB, -Math.PI / 2, 2.2, {
            life: 0.42,
            size: 4.6,
            kind: K_DOT,
            g: -140,
            drag: 0.2
        });
        ring(x, y, r * 0.55, 240, 2.5, 0.22, POISON_RGB, 0.5);
        t.rFlashT = Math.max(t.rFlashT || 0, 0.05);
        t.rSquashImpulse = (t.rSquashImpulse || 0) + 0.03;
        t.rPoisonKick = 1;
        damageNumber(idx(t), x, y, dmg, (e.combo | 0) || 1, a && a !== t ? idx(a) : -1);
    });





    on('comboBreak', (e) => {
        if (!e || !e.player) return;
        const p = e.player;
        const o = fx.numbers[fx.nCursor];
        fx.nCursor = (fx.nCursor + 1) % MAX_NUMBERS;
        o.active = true;
        o.broken = (e.streak | 0) || 0;
        o.x = (e.x !== undefined ? e.x : p.x) + (Math.random() - 0.5) * 18;
        o.y = (e.y !== undefined ? e.y : p.y) - 52;
        o.vx = (Math.random() - 0.5) * 46;
        o.vy = -70;
        o.life = NUM_BREAK_LIFE;
        o.maxLife = NUM_BREAK_LIFE;
        o.dmg = 0;
        o.combo = o.broken;
        o.ai = -1;
        o.pop = 0.8;
        o.born = fx.numClock;
    });

    on('kill', (e) => {
        if (!e) return;
        const t = e.target;
        const x = t ? t.x : 960,
            y = t ? t.y : 540;
        const rgb = t ? teamRGB(idx(t)) : NEUTRAL_RGB;
        const r = (t && t.radius) || 54;



        spawnRagdoll(game, e);

        const dir = (e.dirX || e.dirY) ? Math.atan2(e.dirY, e.dirX) : undefined;
        burst(x, y, 12, 560, rgb, dir, dir === undefined ? TAU : 1.6, {
            life: 0.45,
            size: 5,
            g: 1400,
            drag: 0.5
        });
        burst(x, y, 6, 320, NEUTRAL_RGB, undefined, TAU, {
            life: 0.35,
            size: 3.5,
            kind: K_DOT,
            g: 1100
        });
        ring(x, y, r * 0.6, 1100, 6, 0.3, rgb, 0.8);

        shake(SHAKE_KILL);
        const c = cam();
        if (c && c.punch) c.punch(KILL_PUNCH);


        if (game.time && game.time.slowmo) {
            if (game.tutorial) game.time.slowmo(0.55, 0.3);



            else if (!game.time.steady || fightOver(game)) game.time.slowmo(0.2, 1.1);
        }
        if (t) {
            t.rDeathT = 0.6;
            t.rSquashImpulse = 0;
        }
    });

    on('shoot', (e) => {
        if (!e) return;
        const p = e.player;
        if (!p) return;
        const i = idx(p);
        const st = p.stats || {};
        const pellets = Math.max(1, e.count || st.pellets || 1);
        const volley = clamp((st.damage || 40) * pellets, 0, 600);



        const power = clamp(Math.pow(volley, 0.55) * 0.045, 0.1, 1);

        const ax = p.aimX || 1,
            ay = p.aimY || 0;
        const ang = Math.atan2(ay, ax);
        const r = p.radius || 54;
        let mx = p.rMuzzleX,
            my = p.rMuzzleY;
        if (mx === undefined || my === undefined ||
            Math.abs(mx - p.x) > r * 3 || Math.abs(my - p.y) > r * 3) {
            mx = p.x + ax * r * 1.35;
            my = p.y + ay * r * 1.35;
        }


        if (st.stealthT > 0) {
            burst(mx, my, 2, 140, NEUTRAL_RGB, ang, 0.5, {
                life: 0.12,
                size: 2.4,
                g: 0,
                drag: 0.8
            });
            p.rSquashImpulse = (p.rSquashImpulse || 0) - clamp(power * 0.03, 0, 0.04);
            return;
        }
        flash(mx, my, ang, (14 + 26 * power) * clamp(st.bulletSize ? st.bulletSize / 14 : 1, 0.7, 2),
            0.075, teamRGB(i));
        burst(mx, my, Math.round(clamp(2 + power * 5, 2, 7)), 320 + 300 * power,
            teamRGB(i), ang, 0.7, {
                life: 0.16,
                size: 3.4,
                g: 400,
                drag: 0.5
            });

        if (fx.shootShakeLock <= 0) {
            shake(clamp(power * 0.26, 0.05, SHAKE_SHOOT_MAX));
            fx.shootShakeLock = SHOOT_SHAKE_LOCK;
        }
        p.rSquashImpulse = (p.rSquashImpulse || 0) - clamp(power * 0.05, 0, 0.06);
    });

    on('parry', (e) => {
        if (!e) return;
        const p = e.player;
        if (!p) return;
        const rgb = teamRGB(idx(p));
        const r = p.radius || 54;

        ring(p.x, p.y, r * 1.0, 1500, 7, 0.26, NEUTRAL_RGB, 0.95);
        ring(p.x, p.y, r * 0.7, 900, 4, 0.42, rgb, 0.7);
        for (let i = 0; i < 16; i++) {
            const a = (i / 16) * TAU + Math.random() * 0.15;
            const s = 760 + Math.random() * 340;
            particle(p.x + Math.cos(a) * r * 0.8, p.y + Math.sin(a) * r * 0.8,
                Math.cos(a) * s, Math.sin(a) * s, 0.26, 5, i % 2 ? NEUTRAL_RGB : rgb,
                K_SPARK, false, 200, 0.6, 1);
        }
        shake(SHAKE_PARRY);

        if (fx.hitstopLock <= 0 && game.time && game.time.hitstop) {
            game.time.hitstop(0.06);
            fx.hitstopLock = 0.06 * HITSTOP_DUTY;
        }
    });

    on('block', (e) => {
        if (!e || !e.player) return;
        const p = e.player;
        ring(p.x, p.y, (p.radius || 54) * 0.8, 420, 3, 0.18, teamRGB(idx(p)), 0.5);
    });

    on('land', (e) => {
        if (!e || !e.player) return;
        const p = e.player;
        const v = Math.abs(e.impactVel || 0);
        if (v < 220) return;
        const k = clamp(v / 1800, 0.08, 1);
        const r = p.radius || 54;
        const n = Math.round(clamp(v / 230, 2, 11));

        for (let i = 0; i < n; i++) {
            const side = Math.random() < 0.5 ? -1 : 1;
            const a = side > 0 ? (-0.35 - Math.random() * 0.5) : (Math.PI + 0.35 + Math.random() * 0.5);
            const s = (120 + 420 * k) * (0.4 + Math.random() * 0.9);
            particle(p.x + (Math.random() - 0.5) * r, p.y + r * 0.85,
                Math.cos(a) * s, Math.sin(a) * s * 0.45,
                0.3 + Math.random() * 0.35, 5 + Math.random() * 7 * k,
                NEUTRAL_RGB, K_DOT, true, 200, 1.8, 0.3);
        }
        p.rSquashImpulse = (p.rSquashImpulse || 0) + clamp(v / 2600, 0.06, 0.55);

        p.rLandT = 0.18;
        p.rLandK = clamp(v / 1600, 0.15, 1);
        if (v > 950) shake(clamp((v - 950) / 1500, 0.05, SHAKE_LAND_MAX));
    });

    on('jump', (e) => {
        if (!e || !e.player) return;
        const p = e.player;
        const r = p.radius || 54;
        const wall = !!e.wall;
        const ox = wall ? (p.wallTouch || 0) * r * 0.8 : 0;
        const oy = wall ? 0 : r * 0.85;
        const n = wall ? 9 : 6;
        for (let i = 0; i < n; i++) {
            const a = wall ? (p.wallTouch > 0 ? Math.PI : 0) + (Math.random() - 0.5) * 1.6 :
                -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
            const s = (wall ? 160 : 120) + Math.random() * 240;
            particle(p.x + ox, p.y + oy, Math.cos(a) * s, Math.sin(a) * s * 0.6,
                0.26 + Math.random() * 0.2, 4 + Math.random() * (wall ? 5 : 4),
                NEUTRAL_RGB, K_DOT, true, 260, 1.6, wall ? 0.32 : 0.26);
        }
        if (wall) p.rKickT = 0.15;
        p.rSquashImpulse = (p.rSquashImpulse || 0) - 0.14;
    });

    on('edgeHit', (e) => {
        if (!e || !e.player) return;
        const p = e.player;
        burst(p.x, p.y, 10, 420, NEUTRAL_RGB, undefined, TAU, {
            life: 0.3,
            size: 4
        });
        ring(p.x, p.y, (p.radius || 54) * 0.7, 700, 4, 0.24, NEUTRAL_RGB, 0.55);
        shake(1.6);
        p.rFlashT = Math.max(p.rFlashT || 0, 0.12);
    });

    on('edgeBounce', (e) => {
        if (!e || !e.player) return;
        const p = e.player;
        const rgb = teamRGB(idx(p));
        const view = (game && game.view) || {
            w: 1920,
            h: 1080
        };


        const dl = p.x,
            dr = view.w - p.x,
            dt2 = p.y,
            db = view.h - p.y;
        let dx = 0,
            dy = 0;
        const m = Math.min(dl, dr, dt2, db);
        if (m === dl) dx = 1;
        else if (m === dr) dx = -1;
        else if (m === dt2) dy = 1;
        else dy = -1;

        streak(p.x, p.y, dx, dy, 520, 26, 0.3, rgb);
        streak(p.x, p.y, dx, dy, 300, 10, 0.22, NEUTRAL_RGB);
        burst(p.x, p.y, 22, 900, rgb, Math.atan2(dy, dx), 1.9, {
            life: 0.45,
            size: 5.5,
            g: 700,
            drag: 0.35
        });
        ring(p.x, p.y, (p.radius || 54) * 0.8, 1100, 6, 0.3, rgb, 0.9);
        shake(SHAKE_BOUNCE);
        const c = cam();
        if (c && c.punch) c.punch(BOUNCE_PUNCH);
        p.rSquashImpulse = (p.rSquashImpulse || 0) + 0.3;
    });



    on('lockOn', (e) => {
        if (!e) return;
        const b = e.bullet;
        const size = clamp(12 + (b ? bulletVisualR(b) : 14) * 0.9, 18, 42);
        const o = fx.glints[fx.gCursor];
        fx.gCursor = (fx.gCursor + 1) % MAX_GLINTS;
        o.active = true;
        o.x = e.x;
        o.y = e.y;
        o.ang = e.to || 0;
        o.size = size;
        o.life = GLINT_LIFE;
        o.maxLife = GLINT_LIFE;
        ring(e.x, e.y, size * 0.25, 420, 2.5, 0.16, GLINT_RGB, 0.9);
        burst(e.x, e.y, 5, 360, GLINT_RGB, (e.from || 0) + Math.PI, 1.4, {
            life: 0.16,
            size: 3,
            g: 0,
            drag: 0.7,
            kind: K_SPARK
        });
    });


    on('revive', (e) => {
        const p = e && e.player;
        if (!p) return;
        ring(p.x, p.y, (p.radius || 54) * 0.6, 1300, 8, 0.45, '255,200,80', 0.95);
        burst(p.x, p.y, 18, 700, '255,170,60', -Math.PI / 2, 2.4, {
            life: 0.5,
            size: 5,
            g: -200,
            drag: 0.5
        });
    });
    on('wave', (e) => {

        const p = e && e.player;
        if (!p) return;
        ring(p.x, p.y, (p.radius || 54) * 0.8, 600, 4, 0.18, '255,235,150', 0.6);
    });

    on('phoenixHide', (e) => {
        const p = e && e.player;
        if (!p) return;
        burst(p.x, p.y, 26, 820, '255,150,50', -Math.PI / 2, TAU, {
            life: 0.6,
            size: 5,
            g: -260,
            drag: 0.6
        });
        ring(p.x, p.y, (p.radius || 54) * 0.5, 900, 6, 0.3, '255,200,80', 0.9);
        shake(3);
    });





    const STIM_RGB = '96,236,150';
    const STIM_HI = '206,255,224';




    on('stimReady', (e) => {
        if (!e) return;
        ring(e.x, e.y, 10, 240, 3, 0.55, STIM_RGB, 0.6);
        ring(e.x, e.y, 4, 90, 2, 0.75, STIM_HI, 0.35);
    });





    on('stimTake', (e) => {
        const p = e && e.player;
        if (!p) return;
        const sx = e.x === undefined ? p.x : e.x;
        const sy = e.y === undefined ? p.y : e.y;
        const dx = p.x - sx,
            dy = p.y - sy;
        const d = Math.hypot(dx, dy) || 1;


        streak(sx, sy, dx / d, dy / d, Math.min(220, d), 6, 0.13, STIM_HI);
        ring(sx, sy, 34, -150, 5, 0.22, STIM_RGB, 0.9);
        burst(sx, sy, 9, 340, STIM_RGB, -Math.PI / 2, 2.2, {
            life: 0.3,
            size: 4,
            g: 420,
            drag: 0.4
        });





        shake(1.6);
    });




    on('stimTick', (e) => {
        const p = e && e.player;
        if (!p) return;
        const r = p.radius || 54;
        healNumber(p.x, p.y - r * 0.4, e.gained === undefined ? e.amount : e.gained);


        ring(p.x, p.y, r * 0.6, 250, 4, 0.24, STIM_RGB, 0.7);
        burst(p.x + (p.facing === -1 ? -1 : 1) * r * 0.28, p.y + r * 0.25,
            7, 300, STIM_HI, -Math.PI / 2, 1.5, {
                life: 0.34,
                size: 3.4,
                g: -140,
                drag: 0.55
            });

        p.rSquashImpulse = (p.rSquashImpulse || 0) + 0.11;
    });



    on('stimDone', (e) => {
        const p = e && e.player;
        if (!p) return;
        ring(p.x, p.y, (p.radius || 54) * 1.05, 620, 5, 0.34, STIM_HI, 0.55);
    });





    const DASH_RGB = '124,228,255';
    const BLINK_RGB = '143,123,255';
    const JUMP2_RGB = '142,240,106';
    const SLAM_RGB = '255,179,46';
    const TACKLE_RGB = '255,216,106';
    const HOOK_RGB = '199,154,92';
    const STAB_RGB = '226,236,248';

    on('dash', (e) => {
        const p = e && e.player;
        if (!p) return;
        const d = (e.dir || 0) >= 0 ? 1 : -1;
        const r = p.radius || 54;
        streak(p.x - d * r * 0.4, p.y, d, 0, 330, 22, 0.22, DASH_RGB);
        streak(p.x - d * r * 0.4, p.y, d, 0, 200, 9, 0.16, NEUTRAL_RGB);
        burst(p.x - d * r * 0.6, p.y + r * 0.75, 8, 320, NEUTRAL_RGB, d > 0 ? Math.PI : 0, 1.1, {
            life: 0.3,
            size: 4.5,
            g: 520,
            drag: 0.3,
            back: true
        });
        p.rSquashImpulse = (p.rSquashImpulse || 0) - 0.1;
    });




    on('blink', (e) => {
        const p = e && e.player;
        if (!p) return;
        const r = p.radius || 54;
        const ox = e.fromX === undefined ? p.x : e.fromX;
        const oy = e.fromY === undefined ? p.y : e.fromY;
        burst(ox, oy, 14, 420, BLINK_RGB, -Math.PI / 2, TAU, {
            life: 0.34,
            size: 5,
            g: 140,
            drag: 0.5
        });
        ring(ox, oy, r * 0.7, 260, 3, 0.2, BLINK_RGB, 0.55);
        ring(p.x, p.y, r * 0.2, 900, 5, 0.26, BLINK_RGB, 0.9);
        p.rFlashT = Math.max(p.rFlashT || 0, 0.1);
    });

    on('airJump', (e) => {
        const p = e && e.player;
        if (!p) return;
        const r = p.radius || 54;

        ring(p.x, p.y + r * 0.8, r * 0.3, 620, 4, 0.26, JUMP2_RGB, 0.85);
        burst(p.x, p.y + r * 0.8, 9, 260, JUMP2_RGB, Math.PI / 2, 2.2, {
            life: 0.3,
            size: 4,
            g: 280,
            drag: 0.4
        });
        p.rSquashImpulse = (p.rSquashImpulse || 0) - 0.12;
    });

    on('slamStart', (e) => {
        const p = e && e.player;
        if (!p) return;
        streak(p.x, p.y, 0, -1, 260, 16, 0.18, SLAM_RGB);
    });

    on('slamLand', (e) => {
        const p = e && e.player;
        if (!p) return;
        const rad = e.radius || 200;
        const r = p.radius || 54;
        const life = 0.3;




        const glide = (t2) => (1 - Math.exp(-2.4 * t2)) / 2.4;
        const core = life * 0.7;
        ring(p.x, p.y + r * 0.6, r * 0.4, (rad - r * 0.4) / glide(life), 7, life, SLAM_RGB, 0.95);
        ring(p.x, p.y + r * 0.6, r * 0.2, (rad * 0.55 - r * 0.2) / glide(core), 4, core, '255,244,212', 0.8);
        for (let side = -1; side <= 1; side += 2) {
            burst(p.x + side * r * 0.5, p.y + r * 0.85, 9, 520, NEUTRAL_RGB,
                side > 0 ? -0.25 : Math.PI + 0.25, 0.9, {
                    life: 0.4,
                    size: 6,
                    g: 700,
                    drag: 0.3,
                    back: true
                });
        }
        shake(clamp(rad / 55, 2, 5));
        p.rSquashImpulse = (p.rSquashImpulse || 0) + 0.4;
        p.rLandT = 0.2;
        p.rLandK = 1;
    });

    on('tackle', (e) => {
        const p = e && e.player,
            t = e && e.target;
        if (!p || !t) return;
        const d = (p.slideDir || 1) >= 0 ? 1 : -1;
        burst(t.x, t.y, 12, 620, TACKLE_RGB, d > 0 ? -0.5 : Math.PI + 0.5, 1.2, {
            life: 0.34,
            size: 5
        });
        ring(t.x, t.y, (t.radius || 54) * 0.5, 900, 5, 0.22, TACKLE_RGB, 0.85);
        shake(2.2);
        t.rFlashT = Math.max(t.rFlashT || 0, 0.12);
    });




    on('stab', (e) => {
        const p = e && e.player,
            t = e && e.target;
        if (!p) return;
        const len = Math.hypot(p.aimX || 0, p.aimY || 0) || 1;
        const dx = (p.aimX || 1) / len,
            dy = (p.aimY || 0) / len;
        const r = p.radius || 54;
        streak(p.x + dx * r * 0.9, p.y + dy * r * 0.9, dx, dy, r * 1.3, 5, 0.12, STAB_RGB);
        if (!t || t.dead) return;
        const ix = t.x - dx * (t.radius || 54) * 0.6,
            iy = t.y - dy * (t.radius || 54) * 0.6;
        burst(ix, iy, 10, 560, STAB_RGB, Math.atan2(dy, dx), 1.1, {
            life: 0.28,
            size: 4
        });
        ring(ix, iy, 6, 520, 3, 0.16, STAB_RGB, 0.9);
        shake(1.6);
        t.rFlashT = Math.max(t.rFlashT || 0, 0.12);
    });



    on('hook', (e) => {
        if (!e || !e.player) return;
        const p = e.player;
        const len = Math.hypot(p.aimX || 1, p.aimY || 0) || 1;
        streak(e.x, e.y, (p.aimX || 1) / len, (p.aimY || 0) / len, 120, 7, 0.12, HOOK_RGB);
    });
    on('hookSet', (e) => {
        if (!e) return;
        ring(e.x, e.y, 6, 420, 3, 0.2, HOOK_RGB, 0.9);
        burst(e.x, e.y, 7, 380, NEUTRAL_RGB, undefined, TAU, {
            life: 0.28,
            size: 3.5,
            g: 800,
            drag: 0.2
        });
    });
    on('hookCatch', (e) => {
        const t = e && e.target;
        if (!t) return;
        ring(t.x, t.y, (t.radius || 54) * 0.5, 700, 4, 0.2, HOOK_RGB, 0.9);
        burst(t.x, t.y, 8, 420, HOOK_RGB, undefined, TAU, {
            life: 0.3,
            size: 4
        });
    });




    const WARD_RGB = '240,193,74';
    const CURSE_RGB = '163,92,255';
    on('curseWard', (e) => {
        const p = e && e.player;
        if (!p) return;
        const r = p.radius || 54;
        ring(p.x, p.y, r * 0.9, 300, 5, 0.42, WARD_RGB, 0.95);
        burst(p.x, p.y, 12, 320, WARD_RGB, -Math.PI / 2, TAU, {
            life: 0.5,
            size: 4.5,
            g: -140,
            drag: 0.5
        });
    });
    on('curseBounce', (e) => {
        const from = e && e.from,
            to = e && e.to;
        if (!from || !to) return;
        const dx = to.x - from.x,
            dy = to.y - from.y;
        const d = Math.hypot(dx, dy) || 1;
        streak(from.x, from.y, dx / d, dy / d, Math.min(d, 900), 14, 0.34, CURSE_RGB);
        ring(from.x, from.y, (from.radius || 54) * 0.8, 380, 4, 0.3, CURSE_RGB, 0.9);
        ring(to.x, to.y, (to.radius || 54) * 0.4, 520, 4, 0.3, CURSE_RGB, 0.9);
    });

    fx.dispose = () => {
        for (const off of fx._off) {
            try {
                off();
            } catch (_) {}
        }
        fx._off.length = 0;
    };


    fx.burst = burst;
    fx.ring = ring;
    fx.streak = streak;
    fx.particle = particle;

    return fx;
}

export function updateFx(fx, game) {
    const time = game && game.time;
    const dt = clamp((time && time.dt) || 0, 0, 1 / 20);
    const rdt = clamp((time && time.realDt) || 0, 0, 1 / 20);

    if (fx.hitstopLock > 0) fx.hitstopLock -= rdt;
    if (fx.shootShakeLock > 0) fx.shootShakeLock -= rdt;
    if (fx.hitShakeLock > 0) fx.hitShakeLock -= rdt;
    fx.numClock += rdt;


    if (fx.pendingHitDmg > 0 && fx.hitShakeLock <= 0) {
        const cam = game && game.camera;
        if (cam && cam.addShake) {
            cam.addShake(clamp(
                SHAKE_HIT_A * Math.pow(fx.pendingHitDmg, SHAKE_HIT_B),
                SHAKE_HIT_MIN, SHAKE_HIT_MAX));
        }
        fx.pendingHitDmg = 0;
        fx.hitShakeLock = HIT_SHAKE_LOCK;
    }




    const bullets = (game && game.bullets) || null;
    const stamp = fx.trailStamp = (fx.trailStamp + 1) | 0;
    if (bullets) {
        for (let i = 0; i < bullets.length; i++) {
            const b = bullets[i];
            if (!b) continue;
            b.rTrailSeen = stamp;
            if (b.dead || dt <= 0) continue;

            if (b.stealth > 0 && (b.age || 0) < b.stealth) continue;
            if (!b.trail) {
                b.trail = fx.trailFree.pop() || new Float32Array(TRAIL_MAX * 2);
                b.trailHead = 0;
                b.trailCount = 0;
                fx.trailOwners.push(b);
            }
            const h = b.trailHead;
            b.trail[h * 2] = b.x;
            b.trail[h * 2 + 1] = b.y;
            b.trailHead = (h + 1) % TRAIL_MAX;
            if (b.trailCount < TRAIL_MAX) b.trailCount++;
        }
    }
    const owners = fx.trailOwners;
    let keep = 0;
    for (let i = 0; i < owners.length; i++) {
        const b = owners[i];
        if (b.rTrailSeen === stamp) owners[keep++] = b;
        else if (b.trail) {
            fx.trailFree.push(b.trail);
            b.trail = null;
        }
    }
    owners.length = keep;

    if (dt <= 0) return;

    updateLockPaths(fx, bullets, dt);


    const nums = fx.numbers;
    for (let i = 0; i < nums.length; i++) {
        const o = nums[i];
        if (!o.active) continue;
        o.life -= dt;
        if (o.life <= 0) {
            o.active = false;
            continue;
        }
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.vy += (o.broken ? NUM_BREAK_GRAV : NUM_GRAV) * dt;
        o.vx -= o.vx * Math.min(1, 2.4 * dt);
        if (o.pop > 0) o.pop = Math.max(0, o.pop - dt * 7.5);
    }





    const players = (game && game.players) || null;
    let anySliding = false;
    if (players && fx.particle && fx.slideAcc) {
        for (let i = 0; i < players.length && i < 2; i++) {
            const p = players[i];
            if (!p || p.dead || p.sliding !== true || !p.grounded) {
                fx.slideAcc[i] = 0;
                continue;
            }
            anySliding = true;
            const sp = Math.abs(p.vx || 0);
            if (sp < 180) {
                fx.slideAcc[i] = 0;
                continue;
            }
            fx.slideAcc[i] += dt;
            const period = 1 / clamp(sp / 24, 10, 36);
            const r = p.radius || 54;
            const dirv = (p.vx || 0) >= 0 ? 1 : -1;
            let guard = 0;
            while (fx.slideAcc[i] >= period && guard++ < 4) {
                fx.slideAcc[i] -= period;

                const s = 110 + Math.random() * 190 + sp * 0.14;
                fx.particle(
                    p.x - dirv * r * 0.8 + (Math.random() - 0.5) * r * 0.5, p.y + r * 0.9, -dirv * s, -(40 + Math.random() * 170),
                    0.26 + Math.random() * 0.24, 4 + Math.random() * 5.5,
                    NEUTRAL_RGB, K_DOT, true, 300, 1.7, 0.28);


                if ((guard & 1) === 1) {
                    fx.particle(
                        p.x - dirv * r * (0.1 + Math.random() * 0.8),
                        p.y + r * (0.1 + Math.random() * 0.7), -dirv * (sp * 0.5 + 140 + Math.random() * 140), (Math.random() - 0.5) * 50,
                        0.14 + Math.random() * 0.1, 2.8,
                        NEUTRAL_RGB, K_SPARK, false, 0, 0.3, 0.42);
                }
            }
        }
    }

    {
        const c2 = game && game.camera;
        if (c2 && c2.setZoomBias) c2.setZoomBias(anySliding ? SLIDE_ZOOM : 1);
    }

    const ps = fx.particles;
    for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
            p.active = false;
            continue;
        }
        p.vy += p.g * dt;
        const d = Math.exp(-p.drag * dt * 8);
        p.vx *= d;
        p.vy *= d;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
    }

    const rs = fx.rings;
    for (let i = 0; i < rs.length; i++) {
        const o = rs[i];
        if (!o.active) continue;
        o.life -= dt;
        if (o.life <= 0) {
            o.active = false;
            continue;
        }
        o.r += o.rv * dt;
        o.rv *= Math.exp(-2.4 * dt);
    }

    const ss = fx.streaks;
    for (let i = 0; i < ss.length; i++) {
        const o = ss[i];
        if (!o.active) continue;
        o.life -= dt;
        if (o.life <= 0) {
            o.active = false;
            continue;
        }
    }

    const fs = fx.flashes;
    for (let i = 0; i < fs.length; i++) {
        const o = fs[i];
        if (!o.active) continue;
        o.life -= dt;
        if (o.life <= 0) {
            o.active = false;
            continue;
        }
    }

    const gs = fx.glints;
    for (let i = 0; i < gs.length; i++) {
        const o = gs[i];
        if (!o.active) continue;
        o.life -= dt;
        if (o.life <= 0) o.active = false;
    }
}


function wrapAbs(a) {
    while (a > Math.PI) a -= TAU;
    while (a < -Math.PI) a += TAU;
    return a < 0 ? -a : a;
}

function pathVertex(P, x, y, now) {
    if (P.n === PATH_MAX) {
        P.xs.copyWithin(0, 1);
        P.ys.copyWithin(0, 1);
        P.ts.copyWithin(0, 1);
        P.n--;
    }
    P.xs[P.n] = x;
    P.ys[P.n] = y;
    P.ts[P.n] = now;
    P.n++;
}

function updateLockPaths(fx, bullets, dt) {
    fx.pathClock += dt;
    const now = fx.pathClock;
    const frame = ++fx.pathFrame;
    const paths = fx.lockPaths;
    if (bullets) {
        for (let i = 0; i < bullets.length; i++) {
            const b = bullets[i];
            if (!b || b.dead || !(b.locks > 0 || b.homing > 0)) continue;
            const hd = Math.atan2(b.vy, b.vx);
            let P = b.rPath;
            if (!P || P.bullet !== b) {

                P = null;
                for (let k = 0; k < paths.length; k++)
                    if (!paths[k].active) {
                        P = paths[k];
                        break;
                    }
                if (!P) {
                    P = paths[fx.lpCursor];
                    fx.lpCursor = (fx.lpCursor + 1) % MAX_LOCK_PATHS;
                }
                P.active = true;
                P.bullet = b;
                P.n = 0;
                P.fade = 0;
                P.heading = hd;
                pathVertex(P, b.px, b.py, now);
                b.rPath = P;
            } else if (wrapAbs(hd - P.heading) > PATH_TURN) {
                pathVertex(P, b.px, b.py, now);
                P.heading = hd;
            }
            P.hx = b.x;
            P.hy = b.y;
            P.size = bulletVisualR(b);
            P.rgb = teamRGB(idx(b.owner));
            P.stamp = frame;
        }
    }
    for (let i = 0; i < paths.length; i++) {
        const P = paths[i];
        if (!P.active) continue;
        if (P.bullet && P.stamp !== frame) {

            P.hx = P.bullet.x;
            P.hy = P.bullet.y;
            P.bullet = null;
            P.fade = PATH_FADE;
        }
        if (!P.bullet) {
            P.fade -= dt;
            if (P.fade <= 0) {
                P.active = false;
                continue;
            }
        }

        while (P.n >= 2 && now - P.ts[1] > PATH_LIFE) {
            P.xs.copyWithin(0, 1);
            P.ys.copyWithin(0, 1);
            P.ts.copyWithin(0, 1);
            P.n--;
        }
    }
}

function renderLockPaths(fx, ctx) {
    const paths = fx.lockPaths;
    const now = fx.pathClock;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < paths.length; i++) {
        const P = paths[i];
        if (!P.active || P.n < 1) continue;
        const k = P.bullet ? 1 : clamp(P.fade / PATH_FADE, 0, 1);
        const w = clamp(1.4 + P.size * 0.1, 2, 4.5);
        for (let pass = 0; pass < 2; pass++) {
            ctx.strokeStyle = pass === 0 ? cssRgb(P.rgb) : '#ffffff';
            ctx.lineWidth = pass === 0 ? w : Math.max(1, w * 0.38);
            for (let j = 0; j < P.n; j++) {
                const last = j === P.n - 1;
                const x1 = last ? P.hx : P.xs[j + 1],
                    y1 = last ? P.hy : P.ys[j + 1];
                const age = last ? 0 : now - P.ts[j + 1];
                const a = clamp(1 - age / PATH_LIFE, 0, 1) * k;
                if (a <= 0.01) continue;
                ctx.globalAlpha = a * (pass === 0 ? 0.7 : 0.4);
                ctx.beginPath();
                ctx.moveTo(P.xs[j], P.ys[j]);
                ctx.lineTo(x1, y1);
                ctx.stroke();
            }
        }
    }
    ctx.globalAlpha = 1;
}


function renderGlints(fx, ctx) {
    const gs = fx.glints;
    for (let i = 0; i < gs.length; i++) {
        const o = gs[i];
        if (!o.active) continue;
        const t = o.life / o.maxLife;
        const e = 1 - t;
        const pop = e < 0.25 ? e / 0.25 : 1 - (e - 0.25) / 0.75 * 0.55;
        const ca = Math.cos(o.ang),
            sa = Math.sin(o.ang);
        for (let k = 0; k < 2; k++) {
            const L = o.size * pop * (k === 0 ? 1 : 0.55);
            const Wd = L * 0.5;
            const r = L * 0.13;
            ctx.globalAlpha = (k === 0 ? 0.85 : 1) * Math.min(1, t * 1.6);
            ctx.fillStyle = k === 0 ? 'rgb(255,214,110)' : '#ffffff';
            ctx.beginPath();
            ctx.moveTo(o.x + ca * L, o.y + sa * L);
            ctx.lineTo(o.x + (ca - sa) * r, o.y + (sa + ca) * r);
            ctx.lineTo(o.x - sa * Wd, o.y + ca * Wd);
            ctx.lineTo(o.x + (-ca - sa) * r, o.y + (-sa + ca) * r);
            ctx.lineTo(o.x - ca * L * 0.6, o.y - sa * L * 0.6);
            ctx.lineTo(o.x + (-ca + sa) * r, o.y + (-sa - ca) * r);
            ctx.lineTo(o.x + sa * Wd, o.y - ca * Wd);
            ctx.lineTo(o.x + (ca + sa) * r, o.y + (sa - ca) * r);
            ctx.closePath();
            ctx.fill();
        }
    }
    ctx.globalAlpha = 1;
}









const _cssRgb = new Map();
const _cssTrail = new Map();
const _cssFlash = new Map();

function cssRgb(rgb) {
    let s = _cssRgb.get(rgb);
    if (s === undefined) {
        s = `rgb(${rgb})`;
        _cssRgb.set(rgb, s);
    }
    return s;
}

function cssTrail(rgb) {
    let s = _cssTrail.get(rgb);
    if (s === undefined) {
        s = `rgba(${rgb},0.16)`;
        _cssTrail.set(rgb, s);
    }
    return s;
}

function cssFlash(rgb) {
    let s = _cssFlash.get(rgb);
    if (s === undefined) {
        s = `rgba(${rgb},0.55)`;
        _cssFlash.set(rgb, s);
    }
    return s;
}


function particleInView(c, p, pad) {
    return p.x + pad >= c.x0 && p.x - pad <= c.x1 && p.y + pad >= c.y0 && p.y - pad <= c.y1;
}

function ribbon(ctx, trail, count, head, wHead, x, y) {

    const n = count;
    if (n < 2) return false;
    const start = (head - n + TRAIL_MAX * 2) % TRAIL_MAX;
    ctx.beginPath();

    let first = true;
    for (let i = 0; i < n; i++) {
        const j = (start + i) % TRAIL_MAX;
        const px = trail[j * 2],
            py = trail[j * 2 + 1];
        const nj = (start + Math.min(i + 1, n - 1)) % TRAIL_MAX;
        let dx = (i === n - 1 ? x : trail[nj * 2]) - px;
        let dy = (i === n - 1 ? y : trail[nj * 2 + 1]) - py;
        const l = Math.sqrt(dx * dx + dy * dy) || 1;
        dx /= l;
        dy /= l;
        const w = wHead * ((i + 1) / n);
        const ox = -dy * w,
            oy = dx * w;
        if (first) {
            ctx.moveTo(px + ox, py + oy);
            first = false;
        } else ctx.lineTo(px + ox, py + oy);
    }
    ctx.lineTo(x, y);

    for (let i = n - 1; i >= 0; i--) {
        const j = (start + i) % TRAIL_MAX;
        const px = trail[j * 2],
            py = trail[j * 2 + 1];
        const nj = (start + Math.min(i + 1, n - 1)) % TRAIL_MAX;
        let dx = (i === n - 1 ? x : trail[nj * 2]) - px;
        let dy = (i === n - 1 ? y : trail[nj * 2 + 1]) - py;
        const l = Math.sqrt(dx * dx + dy * dy) || 1;
        dx /= l;
        dy /= l;
        const w = wHead * ((i + 1) / n);
        ctx.lineTo(px + dy * w, py - dx * w);
    }
    ctx.closePath();
    return true;
}

export function renderFxBack(fx, ctx, game) {

    const bullets = (game && game.bullets) || null;
    if (bullets && bullets.length) {
        ctx.globalCompositeOperation = 'lighter';




        const passes = Math.min(bullets.length > 24 ? 1 : 2, qOf(game).trailPasses);
        for (let pass = 0; pass < passes; pass++) {
            for (let i = 0; i < bullets.length; i++) {
                const b = bullets[i];
                if (!b || b.dead || !b.trail || b.trailCount < 2) continue;
                const rgb = teamRGB(idx(b.owner));
                const size = bulletVisualR(b);
                const w = pass === 0 ? size * 1.15 : size * 0.42;
                ctx.fillStyle = pass === 0 ? cssTrail(rgb) : 'rgba(255,255,255,0.3)';
                if (ribbon(ctx, b.trail, b.trailCount, b.trailHead, w, b.x, b.y)) ctx.fill();
            }
        }
        ctx.globalCompositeOperation = 'source-over';
    }


    ctx.globalCompositeOperation = 'lighter';
    renderLockPaths(fx, ctx);
    ctx.globalCompositeOperation = 'source-over';


    if (game) renderCardWorldBack(ctx, game);


    const ps = fx.particles;
    for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (!p.active || !p.back) continue;
        const t = p.life / p.maxLife;
        ctx.globalAlpha = p.a0 * t * t;
        ctx.fillStyle = cssRgb(p.rgb);
        const s = p.size * (0.5 + t * 0.9);
        ctx.fillRect(p.x - s * 0.5, p.y - s * 0.5, s, s);
    }
    ctx.globalAlpha = 1;
}








const C_CLOUD = 'rgba(120,220,90,1)';
const C_BOMB = '#ffcc33';
const C_BOMB_CORE = '#2a2a2a';
const C_BLAST = 'rgb(255,170,60)';
const C_AURA = 'rgb(150,215,255)';
const C_DRAIN = 'rgb(220,40,70)';
const C_SHIELD = 'rgb(255,230,120)';
const C_SLOW = 'rgb(140,200,255)';
const C_STUN = 'rgb(255,255,140)';

const U_PX = 54;
const C_RING = 'rgb(255,235,150)';
const C_THRUST = 'rgb(255,140,60)';

function renderCardWorldBack(ctx, game) {
    const P = game.proj;
    if (P && P.clouds) {

        const cs = P.clouds;
        for (let i = 0; i < cs.length; i++) {
            const c = cs[i];
            if (!c.active) continue;
            const left = c.dur > 0 ? Math.max(0, 1 - c.t / c.dur) : 1;
            const grow = Math.min(1, c.t / 0.12);
            const r = Math.max(1, c.r * (0.6 + 0.4 * grow));
            ctx.globalAlpha = 0.16 + 0.1 * left;
            ctx.fillStyle = C_CLOUD;
            ctx.beginPath();
            ctx.arc(c.x, c.y, r, 0, TAU);
            ctx.fill();
            ctx.globalAlpha = 0.35 * left + 0.1;
            ctx.strokeStyle = C_CLOUD;
            ctx.lineWidth = 3;
            ctx.stroke();
        }
    }
    const ps = game.players;
    if (!ps) return;
    for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (!p || p.dead || p.hidden || !p.stats) continue;
        const s = p.stats;

        if (s.chilling > 0) {
            ctx.globalAlpha = 0.18;
            ctx.strokeStyle = C_AURA;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4.5 * (p.bodyScale || 1.2445) * U_PX, 0, TAU);
            ctx.stroke();
        }
    }
    ctx.globalAlpha = 1;
}

function renderCardWorldFront(ctx, game) {
    const P = game.proj;
    if (P) {

        const ms = P.bombs;
        for (let i = 0; ms && i < ms.length; i++) {
            const m = ms[i];
            if (!m.active) continue;
            const k = m.fuse > 0 ? Math.max(0, m.t / m.fuse) : 0;
            ctx.globalAlpha = 1;
            ctx.fillStyle = C_BOMB_CORE;
            ctx.beginPath();
            ctx.arc(m.x, m.y, 9, 0, TAU);
            ctx.fill();
            ctx.strokeStyle = C_BOMB;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(m.x, m.y, 15, -Math.PI / 2, -Math.PI / 2 + TAU * k);
            ctx.stroke();
            ctx.globalAlpha = 0.2;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, TAU);
            ctx.stroke();
        }

        const rs = P.rings;
        for (let i = 0; rs && i < rs.length; i++) {
            const r = rs[i];
            if (!r.active || !(r.r > 1)) continue;
            const t = Math.min(1, r.t / 0.7);
            ctx.globalAlpha = 0.75 * (1 - t) + 0.1;
            ctx.strokeStyle = C_RING;
            ctx.lineWidth = 3 + 5 * (1 - t);
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.r, 0, TAU);
            ctx.stroke();
        }

        const fs = P.fx;
        if (fs) {
            for (let i = 0; i < fs.length; i++) {
                const f = fs[i];
                if (!f.active) continue;
                const t = Math.min(1, f.t / 0.25);
                ctx.globalAlpha = 0.85 * (1 - t);
                ctx.strokeStyle = C_BLAST;
                ctx.lineWidth = 10 * (1 - t) + 1;
                ctx.beginPath();
                ctx.arc(f.x, f.y, Math.max(1, f.r * (0.35 + 0.65 * t)), 0, TAU);
                ctx.stroke();
            }
        }
    }
    const ps = game.players;
    if (!ps) {
        ctx.globalAlpha = 1;
        return;
    }
    for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (!p || p.dead || p.hidden || !p.stats) continue;
        const s = p.stats;
        const r = p.radius || 54;
        const bs = p.bodyScale || 1.2445;

        if (s.lifeStealer > 0) {
            const range = 4 * bs * U_PX;
            let best = null,
                bd = 1e18;
            for (let j = 0; j < ps.length; j++) {
                const t = ps[j];
                if (!t || t === p || t.dead || t.hidden) continue;
                const d = Math.hypot(t.x - p.x, t.y - p.y);
                if (d <= range && d < bd) {
                    bd = d;
                    best = t;
                }
            }
            if (best) {
                ctx.globalAlpha = 0.55;
                ctx.strokeStyle = C_DRAIN;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(best.x, best.y);
                ctx.stroke();
            }
        }

        if (p.brawlerOn || p.pristineOn) {
            const pulse = p.brawlerOn ? 0.5 + 0.5 * Math.sin((p.brawlerT || 0) * 12) : 0;
            ctx.globalAlpha = p.brawlerOn ? 0.55 + 0.25 * pulse : 0.45;
            ctx.strokeStyle = C_SHIELD;
            ctx.lineWidth = p.brawlerOn ? 5 + 2 * pulse : 3;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r + 6, 0, TAU);
            ctx.stroke();
        }

        const slow = Math.max(p.slowN || 0, p.slowF || 0);
        if (slow > 0.02) {
            ctx.globalAlpha = 0.2 + 0.5 * Math.min(1, slow);
            ctx.strokeStyle = C_SLOW;
            ctx.lineWidth = 2 + 2 * Math.min(1, slow);
            ctx.beginPath();
            ctx.arc(p.x, p.y, r + 2, 0, TAU);
            ctx.stroke();
        }

        const th = p.thrusters;
        if (th) {
            for (let j = 0; j < th.length; j++) {
                const e = th[j];
                if (!e.on) continue;
                const len = 14 + 10 * Math.random();
                const bx = p.x - e.dx * r * 0.9,
                    by = p.y - e.dy * r * 0.9;
                ctx.globalAlpha = 0.8;
                ctx.strokeStyle = C_THRUST;
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.moveTo(bx, by);
                ctx.lineTo(bx - e.dx * len, by - e.dy * len);
                ctx.stroke();
            }
        }
        if (p.stunT > 0 || p.freezeT > 0 || (p.dz && p.dz.on)) {
            ctx.globalAlpha = (p.stunT > 0 || p.freezeT > 0) ? 0.9 : 0.4;
            ctx.fillStyle = C_STUN;
            ctx.fillRect(p.x - 18, p.y - r - 22, 8, 8);
            ctx.fillRect(p.x - 4, p.y - r - 28, 8, 8);
            ctx.fillRect(p.x + 10, p.y - r - 22, 8, 8);
        }
    }
    ctx.globalAlpha = 1;
}

export function renderFxFront(fx, ctx, game) {
    if (game) renderCardWorldFront(ctx, game);
    ctx.globalCompositeOperation = 'lighter';
    const q = qOf(game);


    const ss = fx.streaks;
    for (let i = 0; i < ss.length; i++) {
        const o = ss[i];
        if (!o.active) continue;
        const t = o.life / o.maxLife;
        const l = o.len * (1.6 - t * 0.6);
        const w = o.w * t;
        const cx = o.x,
            cy = o.y;
        const ex = cx + o.dx * l,
            ey = cy + o.dy * l;
        ctx.globalAlpha = t * 0.85;
        ctx.strokeStyle = cssRgb(o.rgb);
        ctx.lineCap = 'round';
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        if (!q.streakCore) continue;
        ctx.globalAlpha = t * 0.6;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1, w * 0.3);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
    }


    const fs = fx.flashes;
    for (let i = 0; i < fs.length; i++) {
        const o = fs[i];
        if (!o.active) continue;
        const t = o.life / o.maxLife;
        const s = o.size * (0.6 + t * 0.6);
        const ca = Math.cos(o.ang),
            sa = Math.sin(o.ang);
        const px = -sa,
            py = ca;
        ctx.globalAlpha = t;

        for (let k = 2 - q.flashFills; k < 2; k++) {
            const sw = k === 0 ? s * 0.62 : s * 0.26;
            const sl = k === 0 ? s * 1.9 : s * 1.15;
            ctx.fillStyle = k === 0 ? cssFlash(o.rgb) : 'rgba(255,255,255,0.9)';
            ctx.beginPath();
            ctx.moveTo(o.x + ca * sl, o.y + sa * sl);
            ctx.lineTo(o.x + px * sw, o.y + py * sw);
            ctx.lineTo(o.x - ca * sw * 0.7, o.y - sa * sw * 0.7);
            ctx.lineTo(o.x - px * sw, o.y - py * sw);
            ctx.closePath();
            ctx.fill();
        }
    }


    const rs = fx.rings;
    for (let i = 0; i < rs.length; i++) {
        const o = rs[i];
        if (!o.active) continue;
        const t = o.life / o.maxLife;
        ctx.globalAlpha = o.a0 * t;
        ctx.strokeStyle = cssRgb(o.rgb);
        ctx.lineWidth = Math.max(0.6, o.w * t);
        ctx.beginPath();
        ctx.arc(o.x, o.y, Math.max(1, o.r), 0, TAU);
        ctx.stroke();
    }


    renderGlints(fx, ctx);


    const ps = fx.particles;
    const cull = game && game.cull && game.cull.on ? game.cull : null;
    ctx.lineCap = 'round';
    for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (!p.active || p.back || p.kind === K_CHUNK) continue;

        if (cull && !particleInView(cull, p, p.size + Math.abs(p.vx * 0.016) + Math.abs(p.vy * 0.016))) continue;
        const t = p.life / p.maxLife;
        ctx.globalAlpha = p.a0 * t;
        if (p.kind === K_SPARK) {
            ctx.strokeStyle = cssRgb(p.rgb);
            ctx.lineWidth = p.size * 0.55 * t + 0.5;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 0.016, p.y - p.vy * 0.016);
            ctx.stroke();
        } else {
            const s = p.size * (0.4 + t * 0.8);
            ctx.fillStyle = cssRgb(p.rgb);
            ctx.fillRect(p.x - s * 0.5, p.y - s * 0.5, s, s);
        }
    }


    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (!p.active || p.back || p.kind !== K_CHUNK) continue;
        if (cull && !particleInView(cull, p, p.size)) continue;
        const t = p.life / p.maxLife;
        ctx.globalAlpha = p.a0 * Math.min(1, t * 2.2);
        ctx.fillStyle = cssRgb(p.rgb);
        const s = p.size * (0.5 + t * 0.7);
        ctx.beginPath();
        ctx.arc(p.x, p.y, s * 0.5, 0, TAU);
        ctx.fill();
    }

    ctx.globalAlpha = 1;
}










export function renderFxNumbers(fx, ctx, game) {
    const ns = fx && fx.numbers;
    if (!ns) return;
    let any = false;
    for (let i = 0; i < ns.length; i++)
        if (ns[i].active) {
            any = true;
            break;
        }
    if (!any) return;




    const z = clamp((game && game.camera && game.camera.zoomEff) || 1, 0.4, 2.5);
    const zc = 1 / Math.pow(z, 0.6);

    ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    for (let i = 0; i < ns.length; i++) {
        const o = ns[i];
        if (!o.active) continue;
        const t = o.life / o.maxLife;





        const alpha = clamp(t * 2.9, 0, 1);
        if (alpha <= 0.01) continue;

        if (o.broken) {

            const size = (20 + clamp(o.broken, 0, 14) * 1.5) * (1 + o.pop * 0.3) * zc;
            ctx.font = `700 ${size.toFixed(1)}px ${FONT}`;
            const txt = `×${o.broken}`;
            ctx.globalAlpha = alpha * 0.9;
            ctx.lineWidth = Math.max(2, size * 0.17);
            ctx.strokeStyle = PALETTE.ink;
            ctx.strokeText(txt, o.x, o.y);
            ctx.fillStyle = BREAK_GREY;
            ctx.fillText(txt, o.x, o.y);



            const w = ctx.measureText(txt).width;
            const x0 = o.x - w * 0.62,
                x1 = o.x + w * 0.62;
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = Math.max(2, size * 0.1);
            ctx.beginPath();
            ctx.moveTo(x0, o.y);
            ctx.lineTo(x1, o.y);
            ctx.stroke();
            ctx.strokeStyle = BREAK_GREY;
            ctx.lineWidth = Math.max(1, size * 0.045);
            ctx.beginPath();
            ctx.moveTo(x0, o.y);
            ctx.lineTo(x1, o.y);
            ctx.stroke();
            continue;
        }

        if (o.heal) {




            const size = 22 * (1 + o.pop * 0.35) * zc;
            const txt = `+${Math.round(o.dmg)}`;
            ctx.font = `800 ${size.toFixed(1)}px ${FONT}`;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = Math.max(2, size * 0.18);
            ctx.strokeStyle = PALETTE.ink;
            ctx.strokeText(txt, o.x, o.y);
            ctx.fillStyle = 'rgb(140,244,178)';
            ctx.fillText(txt, o.x, o.y);
            continue;
        }




        const size = (19 + clamp(o.dmg, 0, 140) * 0.15 + clamp(o.combo - 1, 0, 12) * 0.85) *
            (1 + o.pop * 0.45) * zc;
        const rgb = heatRGB(o.ai, o.combo);
        const txt = String(Math.round(o.dmg));

        ctx.font = `800 ${size.toFixed(1)}px ${FONT}`;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = Math.max(2, size * 0.18);
        ctx.strokeStyle = PALETTE.ink;
        ctx.strokeText(txt, o.x, o.y);
        ctx.fillStyle = cssRgb(rgb);
        ctx.fillText(txt, o.x, o.y);

        if (o.combo > 1) {
            const w = ctx.measureText(txt).width;
            const ts = size * 0.58;
            ctx.font = `800 ${ts.toFixed(1)}px ${FONT}`;
            const tag = `×${o.combo}`;
            const tw = ctx.measureText(tag).width;
            const tx = o.x + w * 0.5 + tw * 0.5 + size * 0.16;
            const ty = o.y - size * 0.3;
            ctx.globalAlpha = alpha * 0.95;
            ctx.lineWidth = Math.max(1.6, ts * 0.2);
            ctx.strokeStyle = PALETTE.ink;
            ctx.strokeText(tag, tx, ty);
            ctx.fillStyle = cssRgb(rgb);
            ctx.fillText(tag, tx, ty);
        }
    }

    ctx.globalAlpha = 1;
}
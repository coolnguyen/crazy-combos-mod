/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























import {
    clamp,
    TAU
} from '../shared.js';
import {
    PALETTE,
    teamColor,
    teamRGB,
    teamRGBDark
} from './fx.js';
import {
    gearSprite,
    gearGeom,
    arenaScale
} from './gunart.js';
import {
    STAB_ANIM
} from '../combat/gun.js';
import {
    resolveWear,
    skinCss,
    drawHeadBack,
    drawHeadSkin,
    drawHeadFront,
    drawIris,
    drawNeckwear,
    drawBeltwear,
    drawShoe,
    drawGoldAura,
} from '../game/wearables.js';
import {
    drawMouth,
    drawCheeks,
    drawNose,
    eyeK,
    pupilDx
} from './face.js';




const NO_WEAR = resolveWear(null);
const SF = {
    fx: 0,
    eyeSep: 0,
    eyeY: 0,
    eyeR: 0,
    mouthY: 0,
    facing: 1,
    t: 0,
    hq: false
};

function wearOf(p) {
    return (p && p.rWear) || NO_WEAR;
}


const HEAD = 0,
    NECK = 1,
    HIP = 2,
    ELB0 = 3,
    HAND0 = 4,
    ELB1 = 5,
    HAND1 = 6,
    KNEE0 = 7,
    FOOT0 = 8,
    KNEE1 = 9,
    FOOT1 = 10;
const NJ = 11;


const K_HEAD_R = 0.32;
const K_SPINE = 0.50;
const K_THIGH = 0.46;
const K_SHIN = 0.46;
const K_UPARM = 0.34;
const K_FOREARM = 0.33;
const K_HIP_STAND = 0.12;
const LIMB_W = 7.5 / 54;


const PHASE_RATE = 1.9;
const STRIDE_K = 0.95;
const DUTY = 0.5;


const GUN_OMEGA = 21,
    GUN_ZETA = 0.55;


const SJ_A = 0.20,
    SJ_B = 0.28;
const STIM_TICKS = 3;
const PUSH_LEAD = 0.075;
const STIM_RGB = '96,236,150';
const STIM_HI = '206,255,224';













const K_GUN_U = 0.82;
const G_SL_X0 = -0.34,
    G_SL_X1 = 0.66;
const G_SL_Y0 = -0.315,
    G_SL_Y1 = -0.175;
const G_BARREL_Y = -0.245;
const G_FR_Y1 = -0.065;
const G_DUST_X1 = 0.50;
const G_RACK = 0.30;
const G_MUZZLE_X = 0.68;

const SUP_X = -0.05,
    SUP_Y = 0.21;

const COL_SLIDE = '#1a1d22';
const COL_FRAME = '#2a2e35';
const COL_EDGE = 'rgba(158,168,184,0.55)';
const COL_DEEP = 'rgba(0,0,0,0.55)';
const COL_CUT = 'rgba(0,0,0,0.42)';
const COL_TEX = 'rgba(210,218,232,0.16)';


const RL_MAG_OUT = 0.30;
const RL_MAG_IN = 0.72;
const RL_RACK_A = 0.76;
const RL_RACK_B = 0.86;
const RL_RACK_C = 0.92;
const MAG_LIFE = 0.75;
const MAG_GRAV = 1600;


const RAG_MAX = 2;
const RAG_STEP = 1 / 120;
const RAG_ITER = 3;
const RAG_GRAV = 3000;
const RAG_REST = 0.35;
const RAG_FRIC = 0.55;
const RAG_DAMP = 0.996;
const RAG_LIFE = 12;

const RAG_L_BASE = 300,
    RAG_L_DMG = 11,
    RAG_L_KB = 0.25,
    RAG_L_CAP = 2600;


const BONES = [
    [HEAD, NECK],
    [NECK, HIP],
    [NECK, ELB0],
    [ELB0, HAND0],
    [NECK, ELB1],
    [ELB1, HAND1],
    [HIP, KNEE0],
    [KNEE0, FOOT0],
    [HIP, KNEE1],
    [KNEE1, FOOT1],
];


const MINS = [
    [HEAD, HIP],
    [NECK, KNEE0],
    [NECK, KNEE1],
];


const _ik = {
    mx: 0,
    my: 0,
    ex: 0,
    ey: 0
};
const _gp = {
    x: 0,
    y: 0
};


const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
const fract = (v) => v - Math.floor(v);
const ez = (k, dt) => (dt > 0 ? 1 - Math.exp(-k * dt) : 0);
const lerp1 = (a, b, t) => a + (b - a) * t;

function sstep(a, b, v) {
    if (b <= a) return v >= b ? 1 : 0;
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
}


function gunLocalToWorld(hx, hy, ang, flip, lx, ly, out) {
    const c = Math.cos(ang),
        s = Math.sin(ang);
    const fy = ly * flip;
    out.x = hx + lx * c - fy * s;
    out.y = hy + lx * s + fy * c;
}







const ART_BAKE = 2.2;
const geomCache = new Map();

function gearKey(g) {
    return g ? `${g.g}|${g.m}|${g.a}|${g.z}` : 'pistol|||';
}


const deployed = new WeakMap();

function arenaGear(g) {
    if (!g || g.a !== 'turret') return g;
    let d = deployed.get(g);
    if (!d) {
        d = { ...g,
            a: ''
        };
        deployed.set(g, d);
    }
    return d;
}

function artGun(p, r) {
    const gear = arenaGear(p.gear || null);
    const gid = (gear && gear.g) || 'pistol';
    const rq = Math.max(24, Math.round(r / 4) * 4);
    const sp = gearSprite(gear, arenaScale(gid, rq) * ART_BAKE, 'arena');
    if (!sp) return null;
    const key = gearKey(gear);
    let geom = geomCache.get(key);
    if (!geom) {
        geom = gearGeom(gear);
        geomCache.set(key, geom);
    }
    return {
        sp,
        s: arenaScale(gid, r),
        geom,
        long: !(gid === 'pistol' || gid === 'revolver')
    };
}




const PISTOL_U = {
    sx: SUP_X,
    sy: SUP_Y,
    mx: -0.40,
    my: 0.27,
    rx: -0.28,
    ry: -0.40,
    art: false
};
const _gu = {
    sx: 0,
    sy: 0,
    mx: 0,
    my: 0,
    rx: 0,
    ry: 0,
    art: true
};

function gunStationsU(art, r) {
    if (!art) return PISTOL_U;
    const k = art.s / (r * K_GUN_U),
        g = art.geom;
    _gu.sx = g.support[0] * k;
    _gu.sy = g.support[1] * k;
    _gu.mx = g.magwell[0] * k;
    _gu.my = g.magwell[1] * k;
    _gu.rx = g.rack[0] * k;
    _gu.ry = g.rack[1] * k;
    return _gu;
}


let _dark = null;

function darkStyle(i) {
    if (!_dark) _dark = [`rgb(${teamRGBDark(0)})`, `rgb(${teamRGBDark(1)})`];
    return i === 1 ? _dark[1] : _dark[0];
}




const _darkOf = {};

function skinOf(p) {
    const W = p && p.rWear;
    return W && W.skin && !p.rSkinOff ? skinCss(W.skin, p.rWearT || 0) : null;
}

function fighterColour(p) {
    return skinOf(p) || (p && p.colour) || teamColor(p ? p.index : 0);
}

function fighterDark(p) {
    const c = skinOf(p) || (p && p.colour);
    if (!c) return darkStyle(p ? p.index : 0);
    let d = _darkOf[c];
    if (!d) {
        const m = /^#([0-9a-f]{6})$/i.exec(String(c));
        if (!m) return darkStyle(p.index || 0);
        const v = parseInt(m[1], 16);
        const r = ((v >> 16) & 255) * 0.55 | 0;
        const g = ((v >> 8) & 255) * 0.55 | 0;
        const b = (v & 255) * 0.55 | 0;
        d = _darkOf[c] = `rgb(${r},${g},${b})`;
    }
    return d;
}

function hash01(seed, k) {
    let h = (seed ^ Math.imul(k, 0x9e3779b1)) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function springScalar(o, pk, vk, target, omega, zeta, dt) {
    if (dt <= 0) return;
    const x = o[pk],
        v = o[vk];
    const f = 1 + 2 * dt * zeta * omega;
    const oo = omega * omega;
    const hoo = dt * oo;
    const hhoo = dt * hoo;
    const detInv = 1 / (f + hhoo);
    o[pk] = (f * x + dt * v + hhoo * target) * detInv;
    o[vk] = (v + hoo * (target - x)) * detInv;
}




function ik(ax, ay, bx, by, l1, l2, side, out) {
    let dx = bx - ax,
        dy = by - ay;
    let d = Math.hypot(dx, dy);
    const maxD = (l1 + l2) * 0.999;
    const minD = Math.abs(l1 - l2) * 1.001 + 1e-4;
    if (d < 1e-6) {
        dx = 0;
        dy = minD;
        d = minD;
    } else if (d > maxD) {
        const k = maxD / d;
        dx *= k;
        dy *= k;
        d = maxD;
    } else if (d < minD) {
        const k = minD / d;
        dx *= k;
        dy *= k;
        d = minD;
    }
    bx = ax + dx;
    by = ay + dy;
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h2 = l1 * l1 - a * a;
    const h = h2 > 0 ? Math.sqrt(h2) : 0;
    const ux = dx / d,
        uy = dy / d;
    out.mx = ax + ux * a - uy * h * side;
    out.my = ay + uy * a + ux * h * side;
    out.ex = bx;
    out.ey = by;
}


function ensureRig(p) {
    let rig = p.rRig;
    if (rig) return rig;
    const pts = new Array(NJ);
    for (let i = 0; i < NJ; i++) pts[i] = {
        x: p.x || 0,
        y: p.y || 0
    };
    rig = p.rRig = {
        pts,

        phase: 0,
        prevC0: 0,
        prevC1: 0,
        plant0x: 0,
        plant0y: 0,
        plant1x: 0,
        plant1y: 0,
        f0x: 0,
        f0y: 0,
        f1x: 0,
        f1y: 0,

        hipOX: 0,
        hipOY: 0,
        lean: 0,
        spineK: 1,
        ohx: 0,
        ohy: 0,

        breath: (p.index || 0) * 2.1,
        clock: 0,

        gunA: (p.facing || 1) > 0 ? 0 : Math.PI,
        gunV: 0,
        gunIdx: 1,
        dip: 0,
        wob: 0,

        reachK: 1,
        gunTilt: 0,
        slideK: 0,
        rlW: 0,
        rlT: 0,
        supportK: 0,
        olx: SUP_X,
        oly: SUP_Y,
        magOn: true,
        magFired: false,
        ghx: 0,
        ghy: 0,
        mag: {
            on: false,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            a: 0,
            av: 0,
            life: 0
        },

        stW: 0,
        stK: 0,
        stJab: 0,
        stPlunge: 0,
        stJabbed: false,
        stTilt: 0,
        sy: {
            on: false,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            a: 0,
            av: 0,
            life: 0
        },
    };
    snapPose(rig, p);
    return rig;
}

function snapPose(rig, p) {
    const r = num(p.radius, 54);
    const gy = p.y + r * 0.98;
    rig.f0x = p.x - r * 0.3;
    rig.f0y = gy;
    rig.f1x = p.x + r * 0.3;
    rig.f1y = gy;
    rig.plant0x = rig.f0x;
    rig.plant0y = rig.f0y;
    rig.plant1x = rig.f1x;
    rig.plant1y = rig.f1y;
    rig.hipOX = 0;
    rig.hipOY = r * K_HIP_STAND;
    rig.lean = 0;
    rig.spineK = 1;
    rig.ohx = p.x - (p.facing || 1) * r * 0.1;
    rig.ohy = p.y + r * 0.5;
    rig.gunA = (p.facing || 1) > 0 ? 0 : Math.PI;
    rig.gunV = 0;
    rig.reachK = 1;
    rig.gunTilt = 0;
    rig.slideK = 0;
    rig.rlW = 0;
    rig.rlT = 0;
    rig.supportK = 0;
    rig.olx = SUP_X;
    rig.oly = SUP_Y;
    rig.magOn = true;
    rig.magFired = false;
    rig.mag.on = false;
    solveJoints(rig, p, r);
}


export function updateStickman(p, game) {
    const rig = ensureRig(p);
    if (p.dead) return;
    const time = (game && game.time) || null;
    const dt = clamp(num(time && time.dt, 0), 0, 1 / 20);
    const rdt = clamp(num(time && time.realDt, 0), 0, 1 / 20);
    const r = num(p.radius, 54);


    if (!isFinite(rig.f0x) || Math.hypot(rig.f0x - p.x, rig.f0y - p.y) > r * 6) {
        snapPose(rig, p);
    }

    rig.clock += dt;
    rig.breath += dt * 2.4;


    p.rKickT = num(p.rKickT, 0);
    if (p.rKickT > 0) p.rKickT -= dt;
    p.rLandT = num(p.rLandT, 0);
    if (p.rLandT > 0) p.rLandT -= dt;
    p.rLandK = num(p.rLandK, 0);


    const facing = (p.facing === -1 ? -1 : 1);
    let ax = num(p.aimX, facing),
        ay = num(p.aimY, 0);
    const al = Math.hypot(ax, ay);
    if (al < 1e-4) {
        ax = facing;
        ay = 0;
    } else {
        ax /= al;
        ay /= al;
    }
    const want = Math.atan2(ay, ax);
    let dAng = want - rig.gunA;
    while (dAng > Math.PI) dAng -= TAU;
    while (dAng < -Math.PI) dAng += TAU;
    springScalar(rig, 'gunA', 'gunV', rig.gunA + dAng, GUN_OMEGA, GUN_ZETA, rdt);

    rig.dip = 0;


    const vx = num(p.vx, 0),
        vy = num(p.vy, 0);
    const sp = Math.abs(vx);
    const grounded = !!p.grounded;
    const wall = grounded ? 0 : (p.wallTouch || 0);
    const sliding = !!p.sliding && grounded;
    const crouch = !!p.crouching && grounded && !sliding;
    const airT = num(p.sinceGrounded, 0);


    const groundY = p.y + num(p.bodyRadius, r) * 0.98;
    const speedK = clamp(sp / 620, 0, 1.4);
    const runK = Math.min(speedK, 1);
    const stunNow = num(p.stunT, 0);









    const gun = p.gun || 0;
    const reloading = !!(gun && gun.reloading);
    const rlT = reloading ? clamp(num(gun.reloadP, 0), 0, 1) : rig.rlT;
    rig.rlT = rlT;



    const rlWT = reloading ? sstep(0, 0.10, rlT) * (1 - sstep(RL_RACK_B, 1, rlT)) : 0;
    rig.rlW += (rlWT - rig.rlW) * ez(20, dt);
    if (rig.rlW < 1e-3) rig.rlW = 0;



    rig.art = artGun(p, r);
    const GU = gunStationsU(rig.art, r);



    const longGun = !!(rig.art && rig.art.long);
    const wantSupport = !reloading && !sliding && (grounded || longGun) && wall === 0 &&
        speedK < (longGun ? 1.6 : 0.5) && stunNow <= 0 && p.rKickT <= 0 &&
        !(p.block && p.block.active);
    rig.supportK += ((wantSupport ? 1 : 0) - rig.supportK) * ez(9, dt);
    if (rig.supportK < 1e-3) rig.supportK = 0;


    const pull = reloading ? sstep(0, 0.18, rlT) * (1 - sstep(0.82, 1, rlT)) : 0;
    const gs = Math.cos(rig.gunA) >= 0 ? 1 : -1;
    rig.reachK += ((1 - 0.58 * pull) - rig.reachK) * ez(18, dt);
    rig.gunTilt += ((-0.61 * gs * pull) - rig.gunTilt) * ez(18, dt);


    let slideT = 0;
    if (reloading) {
        if (rlT >= RL_RACK_A && rlT < RL_RACK_B) slideT = sstep(RL_RACK_A, RL_RACK_B, rlT);
        else if (rlT >= RL_RACK_B && rlT < RL_RACK_C) slideT = 1 - sstep(RL_RACK_B, RL_RACK_C, rlT);
    } else if (gun && gun.slideLock) {
        slideT = 0.78;
    }
    rig.slideK += (slideT - rig.slideK) * ez(46, dt);
    if (rig.slideK < 1e-3) rig.slideK = 0;


    rig.magOn = !(reloading && rlT >= RL_MAG_OUT && rlT < RL_MAG_IN);
    if (!reloading) {
        rig.magFired = false;
        rig.magOn = true;
    }
    if (reloading) {
        let olx, oly, kk;


        const mdx = GU.mx - 0.08,
            mdy = GU.my + 0.33;
        if (rlT < 0.20) {
            kk = sstep(0, 0.20, rlT);
            olx = lerp1(GU.sx, GU.mx, kk);
            oly = lerp1(GU.sy, GU.my, kk);
        } else if (rlT < 0.42) {
            kk = sstep(0.20, 0.42, rlT);
            olx = lerp1(GU.mx, mdx, kk);
            oly = lerp1(GU.my, mdy, kk);
        } else if (rlT < 0.62) {
            kk = Math.sin(sstep(0.42, 0.62, rlT) * Math.PI);
            olx = mdx + 0.06 * kk;
            oly = mdy + 0.52 * kk;
        } else if (rlT < RL_MAG_IN + 0.02) {
            kk = sstep(0.62, RL_MAG_IN + 0.02, rlT);
            olx = lerp1(mdx, GU.mx, kk);
            oly = lerp1(mdy, GU.my - 0.02, kk);
        } else if (rlT < RL_RACK_C) {
            kk = sstep(RL_MAG_IN + 0.02, RL_RACK_A, rlT);
            olx = lerp1(GU.mx, GU.rx, kk) - (GU.art ? 0 : G_RACK * rig.slideK);
            oly = lerp1(GU.my - 0.02, GU.ry, kk);
        } else {
            kk = sstep(RL_RACK_C, 1, rlT);
            olx = lerp1(GU.rx, GU.sx, kk);
            oly = lerp1(GU.ry, GU.sy, kk);
        }
        rig.olx = olx;
        rig.oly = oly;
    } else {
        rig.olx = GU.sx;
        rig.oly = GU.sy;
    }



    const gunSpin = gun && typeof gun.spin === 'number' && gun.spin > 0 ? gun.spin :
        (gun && num(gun.sinceShot, 9) < 0.25 ? 1 : 0);
    rig.spinV = num(rig.spinV, 0) + (gunSpin - num(rig.spinV, 0)) * ez(gunSpin > num(rig.spinV, 0) ? 14 : 4, dt);
    rig.spinPh = (num(rig.spinPh, 0) + rig.spinV * dt * 40) % 1000;















    const stimK = num(p.stimK, 0);
    const stimming = stimK > 0 && p.stimAnimT > 0;
    const stW0 = stimming ? sstep(0, 0.07, stimK) * (1 - sstep(0.90, 1, stimK)) : 0;
    rig.stW += (stW0 - rig.stW) * ez(26, dt);
    if (rig.stW < 1e-3) rig.stW = 0;
    rig.stK = stimming ? stimK : 0;
    if (rig.stW > 0) {

        const jab = stimK < SJ_A ? 0 :
            (stimK < SJ_B ? sstep(SJ_A, SJ_B, stimK) : 1 - sstep(0.82, 0.93, stimK));
        rig.stJab = jab;






        const nT = Math.max(1, STIM_TICKS);
        let plunge = 0;
        for (let i = 0; i < nT; i++) {
            const at = (i + 1) / (nT + 1);
            plunge += clamp((stimK - (at - PUSH_LEAD)) / PUSH_LEAD, 0, 1) / nT;
        }
        rig.stPlunge = clamp(plunge, 0, 1);

        if (!rig.stJabbed && stimK >= SJ_A + (SJ_B - SJ_A) * 0.6) {
            rig.stJabbed = true;
            p.rSquashImpulse = num(p.rSquashImpulse, 0) - 0.30;
        }
        if (stimK < SJ_A * 0.5) rig.stJabbed = false;
    } else {
        rig.stJab = 0;
        rig.stPlunge = 0;
        rig.stJabbed = false;
    }









    rig.stTilt += (0.98 * gs - rig.stTilt) * ez(15, dt);
    if (rig.stW > 0) {
        const w = rig.stW;
        rig.dip += r * 0.66 * w;
        rig.reachK = rig.reachK * (1 - w) + 0.58 * w;
        rig.gunTilt = rig.gunTilt * (1 - w) + rig.stTilt * w;
    }


    const sy = rig.sy;
    if (rig.stW > 0 && !sy.on && rig.stK >= 0.88 && rig.stK < 0.99) {
        sy.on = true;
        sy.x = num(rig.sthx, p.x);
        sy.y = num(rig.sthy, p.y);
        sy.vx = num(p.vx, 0) * 0.3 + facing0(p) * r * 1.5;
        sy.vy = num(p.vy, 0) * 0.2 - r * 0.9;
        sy.a = num(rig.stAng, 0);
        sy.av = facing0(p) * 7.5;
        sy.life = 0;
    }
    if (sy.on) {
        sy.life += rdt;
        sy.vy += 2100 * rdt;
        sy.x += sy.vx * rdt;
        sy.y += sy.vy * rdt;
        sy.a += sy.av * rdt;
        if (sy.life > 1.2) sy.on = false;
    }


    const mag = rig.mag;
    if (reloading && !rig.magFired && rlT >= RL_MAG_OUT) {
        rig.magFired = true;
        const fl = Math.cos(rig.gunA + rig.gunTilt) < 0 ? -1 : 1;
        if (rig.art && rig.art.sp.magSprite) {
            const uu = r * K_GUN_U;
            gunLocalToWorld(rig.ghx, rig.ghy, rig.gunA + rig.gunTilt, fl, GU.mx * uu, (GU.my + 0.25) * uu, _gp);
            mag.art = rig.art;
            mag.fl = fl;
        } else {
            gunLocalToWorld(rig.ghx, rig.ghy, rig.gunA + rig.gunTilt, fl, -0.35, 0.36, _gp);
            mag.art = null;
        }
        mag.on = true;
        mag.x = _gp.x;
        mag.y = _gp.y;
        mag.vx = num(p.vx, 0) * 0.35 - facing * r * 0.6;
        mag.vy = num(p.vy, 0) * 0.25 + r * 1.1;
        mag.a = rig.gunA + rig.gunTilt;
        mag.av = (facing >= 0 ? -1 : 1) * 5.5;
        mag.life = 0;
    }
    if (mag.on) {
        mag.life += rdt;
        mag.vy += MAG_GRAV * rdt;
        mag.x += mag.vx * rdt;
        mag.y += mag.vy * rdt;
        mag.a += mag.av * rdt;
        if (mag.life >= MAG_LIFE) mag.on = false;
    }


    let hipOXT = 0,
        hipOYT = r * K_HIP_STAND;
    let leanT = 0,
        spineKT = 1;
    let t0x = rig.f0x,
        t0y = rig.f0y,
        t1x = rig.f1x,
        t1y = rig.f1y;
    let k0 = 20,
        k1 = 20;
    let ohTx = p.x - facing * r * 0.1,
        ohTy = p.y + r * 0.52;
    let bend0 = -facing,
        bend1 = -facing;

    if (sliding) {





        const sd = (p.slideDir === -1 || p.slideDir === 1) ? p.slideDir :
            (vx !== 0 ? (vx > 0 ? 1 : -1) : facing);
        hipOXT = sd * r * 0.12;
        hipOYT = r * 0.55;
        leanT = sd * 1.30;
        spineKT = 0.95;
        const farIsLeg0 = sd > 0;
        const fxA = p.x - sd * r * 1.10,
            fyA = groundY - r * 0.02;
        const fxB = p.x - sd * r * 0.72,
            fyB = groundY - r * 0.08;
        if (farIsLeg0) {
            t0x = fxA;
            t0y = fyA;
            t1x = fxB;
            t1y = fyB;
        } else {
            t1x = fxA;
            t1y = fyA;
            t0x = fxB;
            t0y = fyB;
        }
        bend0 = sd;
        bend1 = sd;
        k0 = k1 = 30;
        ohTx = p.x - sd * r * 0.55;
        ohTy = groundY - r * 0.05;
    } else if (crouch) {
        hipOYT = r * 0.42;
        leanT = facing * 0.22;
        spineKT = 0.82;
        t0x = p.x - r * 0.36;
        t0y = groundY;
        t1x = p.x + r * 0.36;
        t1y = groundY;
        k0 = k1 = 30;
        ohTx = p.x - facing * r * 0.02;
        ohTy = p.y + r * 0.55;
    } else if (!grounded && wall !== 0) {

        hipOXT = wall * r * 0.10;
        hipOYT = r * 0.10;
        leanT = wall * 0.18;
        const innerIsLeg1 = wall > 0;
        const ix = p.x + wall * r * 0.55,
            iy = p.y + r * 0.45;
        const ox = p.x - wall * r * 0.05,
            oy = p.y + r * 0.88;
        if (innerIsLeg1) {
            t1x = ix;
            t1y = iy;
            t0x = ox;
            t0y = oy;
        } else {
            t0x = ix;
            t0y = iy;
            t1x = ox;
            t1y = oy;
        }
        bend0 = bend1 = -wall;
        k0 = k1 = 22;



        const gunIsRight = Math.cos(rig.gunA) >= 0;
        const offIdxIsRight = !gunIsRight;
        if ((wall > 0 && offIdxIsRight) || (wall < 0 && !offIdxIsRight)) {
            ohTx = p.x + wall * r * 0.80;
            ohTy = p.y - r * 0.05;
        } else {
            ohTx = p.x - wall * r * 0.35;
            ohTy = p.y + r * 0.45;
        }
    } else if (!grounded) {
        hipOYT = r * 0.06;
        leanT = clamp(vx / 1800, -0.35, 0.35);
        k0 = k1 = 16;
        if (p.rKickT > 0) {

            const kd = vx >= 0 ? 1 : -1;
            t0x = p.x - kd * r * 0.15;
            t0y = p.y + r * 0.80;
            t1x = p.x + kd * r * 0.55;
            t1y = p.y + r * 0.50;
            if (kd < 0) {
                const tx = t0x,
                    ty = t0y;
                t0x = t1x;
                t0y = t1y;
                t1x = tx;
                t1y = ty;
            }
            ohTx = p.x - kd * r * 0.45;
            ohTy = p.y - r * 0.15;
            k0 = k1 = 26;
        } else if (vy < -140) {

            t0x = p.x - r * 0.14 + facing * r * 0.04;
            t0y = p.y + r * 0.38;
            t1x = p.x + r * 0.14 + facing * r * 0.04;
            t1y = p.y + r * 0.38;
            ohTx = p.x - facing * r * 0.30;
            ohTy = p.y - r * 0.35;
        } else if (vy < 200) {

            t0x = p.x - r * 0.18;
            t0y = p.y + r * 0.62;
            t1x = p.x + r * 0.18;
            t1y = p.y + r * 0.62;
            ohTx = p.x - facing * r * 0.22;
            ohTy = p.y - r * 0.10;
        } else {

            const trail = clamp(vx * 0.0002, -0.12, 0.12) * r;
            t0x = p.x - r * 0.16 - trail;
            t0y = p.y + r * 0.78;
            t1x = p.x + r * 0.16 - trail;
            t1y = p.y + r * 0.78;
            if (airT > 0.55) {
                const c = rig.clock * 7;
                t0x += Math.sin(c) * r * 0.07;
                t0y += Math.cos(c) * r * 0.05;
                t1x += Math.sin(c + Math.PI) * r * 0.07;
                t1y += Math.cos(c + Math.PI) * r * 0.05;
            }
            ohTx = p.x - facing * r * 0.15 - trail * 2;
            ohTy = p.y - r * 0.05;
        }
    } else if (speedK < 0.1) {

        hipOYT = r * K_HIP_STAND + Math.sin(rig.breath) * r * 0.015;
        leanT = facing * 0.04;
        t0x = p.x - r * 0.30 - facing * r * 0.04;
        t0y = groundY;
        t1x = p.x + r * 0.30 - facing * r * 0.04;
        t1y = groundY;
        rig.plant0x = t0x;
        rig.plant0y = t0y;
        rig.plant1x = t1x;
        rig.plant1y = t1y;
        k0 = k1 = 14;
        ohTx = p.x - facing * r * 0.10 + Math.sin(rig.breath * 0.7) * r * 0.02;
        ohTy = p.y + r * 0.52;
    } else {

        rig.phase += sp * dt / (r * PHASE_RATE);
        const dirv = vx >= 0 ? 1 : -1;
        const stride = r * STRIDE_K * (0.55 + 0.45 * runK);
        const lift = r * (0.10 + 0.20 * runK);
        hipOYT = r * K_HIP_STAND - r * 0.03 * runK -
            Math.abs(Math.sin(rig.phase * Math.PI * 2)) * r * 0.05 * runK;
        leanT = clamp(vx / 1400, -0.45, 0.45);


        let c = fract(rig.phase);
        if (c < DUTY) {
            if (rig.prevC0 >= DUTY) {
                rig.plant0x = rig.f0x;
                rig.plant0y = rig.f0y;
            }
            t0x = rig.plant0x;
            t0y = rig.plant0y;
            k0 = 45;
        } else {
            const t = (c - DUTY) / (1 - DUTY);
            t0x = p.x + dirv * stride * (t - 0.5) + vx * 0.06;
            t0y = groundY - Math.sin(t * Math.PI) * lift;
            k0 = 28;
        }
        rig.prevC0 = c;

        c = fract(rig.phase + 0.5);
        if (c < DUTY) {
            if (rig.prevC1 >= DUTY) {
                rig.plant1x = rig.f1x;
                rig.plant1y = rig.f1y;
            }
            t1x = rig.plant1x;
            t1y = rig.plant1y;
            k1 = 45;
        } else {
            const t = (c - DUTY) / (1 - DUTY);
            t1x = p.x + dirv * stride * (t - 0.5) + vx * 0.06;
            t1y = groundY - Math.sin(t * Math.PI) * lift;
            k1 = 28;
        }
        rig.prevC1 = c;


        ohTx = p.x - facing * r * 0.06 +
            Math.sin(rig.phase * TAU + Math.PI) * r * 0.38 * runK * dirv;
        ohTy = p.y + r * 0.45 - Math.abs(Math.cos(rig.phase * TAU)) * r * 0.05 * runK;
    }


    if (grounded && p.rLandT > 0) {
        const kland = (p.rLandT / 0.18) * clamp(p.rLandK, 0, 1);
        hipOYT += r * 0.30 * kland;
        leanT += facing * 0.10 * kland;
    }

    const stun = num(p.stunT, 0);
    rig.wob = stun > 0 ? Math.sin(rig.clock * 21) * Math.min(1, stun * 4) : 0;
    if (stun > 0) {
        leanT += rig.wob * 0.28;
        ohTx += rig.wob * r * 0.18;
        ohTy -= Math.abs(rig.wob) * r * 0.10;
    }

    if (p.block && p.block.active && !sliding) {
        ohTx = p.x + facing * r * 0.50;
        ohTy = p.y - r * 0.18;
        hipOYT += r * 0.05;
    }


    const eBody = ez(16, dt),
        eLean = ez(10, dt);
    const e0 = ez(k0, dt),
        e1 = ez(k1, dt),
        eOh = ez(14, dt);
    rig.hipOX += (hipOXT - rig.hipOX) * eBody;
    rig.hipOY += (hipOYT - rig.hipOY) * eBody;
    rig.lean += (leanT - rig.lean) * eLean;
    rig.spineK += (spineKT - rig.spineK) * eLean;
    rig.f0x += (t0x - rig.f0x) * e0;
    rig.f0y += (t0y - rig.f0y) * e0;
    rig.f1x += (t1x - rig.f1x) * e1;
    rig.f1y += (t1y - rig.f1y) * e1;
    rig.ohx += (ohTx - rig.ohx) * eOh;
    rig.ohy += (ohTy - rig.ohy) * eOh;
    rig.bend0 = bend0;
    rig.bend1 = bend1;

    solveJoints(rig, p, r);
}


function solveJoints(rig, p, r) {
    const P = rig.pts;
    const hipX = p.x + rig.hipOX;
    const hipY = p.y + rig.hipOY;
    const spineL = r * K_SPINE * rig.spineK;
    const neckX = hipX + Math.sin(rig.lean) * spineL;
    const neckY = hipY - Math.cos(rig.lean) * spineL;
    const hl = rig.lean * 0.55 + rig.wob * 0.10;
    const headD = r * K_HEAD_R * 1.15;
    P[HIP].x = hipX;
    P[HIP].y = hipY;
    P[NECK].x = neckX;
    P[NECK].y = neckY;
    P[HEAD].x = neckX + Math.sin(hl) * headD + rig.wob * r * 0.05;
    P[HEAD].y = neckY - Math.cos(hl) * headD;

    const thigh = r * K_THIGH,
        shin = r * K_SHIN;
    const b0 = rig.bend0 === undefined ? -(p.facing || 1) : rig.bend0;
    const b1 = rig.bend1 === undefined ? -(p.facing || 1) : rig.bend1;
    ik(hipX, hipY, rig.f0x, rig.f0y, thigh, shin, b0, _ik);
    P[KNEE0].x = _ik.mx;
    P[KNEE0].y = _ik.my;
    P[FOOT0].x = _ik.ex;
    P[FOOT0].y = _ik.ey;
    ik(hipX, hipY, rig.f1x, rig.f1y, thigh, shin, b1, _ik);
    P[KNEE1].x = _ik.mx;
    P[KNEE1].y = _ik.my;
    P[FOOT1].x = _ik.ex;
    P[FOOT1].y = _ik.ey;


    const shX = neckX,
        shY = neckY + r * 0.05;
    const upArm = r * K_UPARM,
        foreArm = r * K_FOREARM;
    const ga = rig.gunA;
    const ca = Math.cos(ga),
        sa = Math.sin(ga);
    const gunIdx = ca >= 0 ? 1 : 0;
    rig.gunIdx = gunIdx;



    const stabT = p.gun ? num(p.gun.stabT, 0) : 0;
    const sk = stabT > 0 ? clamp(1 - stabT / STAB_ANIM, 0, 1) : 0;
    const wind = stabT > 0 ? sstep(0, 0.3, sk) * (1 - sstep(0.3, 0.4, sk)) : 0;
    const lunge = stabT > 0 ? sstep(0.3, 0.42, sk) * (1 - sstep(0.55, 1, sk)) : 0;

    const reach = (upArm + foreArm) * 0.95 * num(rig.reachK, 1) * (1 - 0.32 * wind);
    const gx = shX + ca * reach;
    const gy = shY + sa * reach + rig.dip;
    ik(shX, shY, gx, gy, upArm, foreArm, ca >= 0 ? 1 : -1, _ik);
    if (lunge > 0) {
        _ik.ex += ca * lunge * r * 0.7;
        _ik.ey += sa * lunge * r * 0.7;
        _ik.mx += ca * lunge * r * 0.35;
        _ik.my += sa * lunge * r * 0.35;
    }
    rig.ghx = _ik.ex;
    rig.ghy = _ik.ey;
    if (gunIdx === 1) {
        P[ELB1].x = _ik.mx;
        P[ELB1].y = _ik.my;
        P[HAND1].x = _ik.ex;
        P[HAND1].y = _ik.ey;
    } else {
        P[ELB0].x = _ik.mx;
        P[ELB0].y = _ik.my;
        P[HAND0].x = _ik.ex;
        P[HAND0].y = _ik.ey;
    }






    let ohx = rig.ohx,
        ohy = rig.ohy;
    const ohBlend = clamp(Math.max(num(rig.rlW, 0), num(rig.supportK, 0)), 0, 1);
    if (ohBlend > 1e-3) {
        const dang = ga + num(rig.gunTilt, 0);
        const gflip = Math.cos(dang) < 0 ? -1 : 1;
        const u = r * K_GUN_U;
        gunLocalToWorld(rig.ghx, rig.ghy, dang, gflip,
            num(rig.olx, SUP_X) * u, num(rig.oly, SUP_Y) * u, _gp);
        ohx += (_gp.x - ohx) * ohBlend;
        ohy += (_gp.y - ohy) * ohBlend;
    }

    const facing = p.facing || 1;




    if (rig.stW > 0) {
        const k = rig.stK;
        const up = 1 - sstep(SJ_A, SJ_B, k);
        const away = sstep(0.84, 0.97, k);




        const tx = hipX + facing * r * (0.26 + 0.10 * up + 0.30 * away);
        const ty = hipY - r * (0.05 + 0.90 * up + 0.55 * away);
        const w = rig.stW;
        ohx += (tx - ohx) * w;
        ohy += (ty - ohy) * w;
        rig.sthx = ohx;
        rig.sthy = ohy;




        rig.stAng = facing * (0.26 + 0.62 * up - 0.85 * away);
    }
    ik(shX, shY, ohx, ohy, upArm, foreArm, facing, _ik);
    if (gunIdx === 1) {
        P[ELB0].x = _ik.mx;
        P[ELB0].y = _ik.my;
        P[HAND0].x = _ik.ex;
        P[HAND0].y = _ik.ey;
    } else {
        P[ELB1].x = _ik.mx;
        P[ELB1].y = _ik.my;
        P[HAND1].x = _ik.ex;
        P[HAND1].y = _ik.ey;
    }
}

const facing0 = (p) => (p && p.facing === -1 ? -1 : 1);


function strokeLimb2(ctx, a, m, b, w, style) {
    ctx.strokeStyle = style;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(m.x, m.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
}






function drawInjector(ctx, p, rig, hx, hy, r) {
    const k = rig.stK;



    const h = r * 0.44,
        w = r * 0.135;
    const plunge = clamp(num(rig.stPlunge, 0), 0, 1);
    const ang = num(rig.stAng, 0);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);

    ctx.fillStyle = 'rgba(232,238,246,0.45)';
    ctx.fillRect(-w / 2, -h * 0.5, w, h * 0.70);
    const dose = (1 - plunge);
    if (dose > 0.01) {
        ctx.fillStyle = `rgba(${STIM_RGB},0.95)`;
        ctx.fillRect(-w / 2 + 1.5, -h * 0.5 + h * 0.70 - h * 0.66 * dose, w - 3, h * 0.66 * dose);
    }

    const sy = -h * 0.5 - h * 0.20 + h * 0.62 * plunge;
    ctx.fillStyle = 'rgba(226,232,240,0.9)';
    ctx.fillRect(-1.6, sy, 3.2, h * 0.24);
    ctx.fillRect(-w * 0.62, sy - 3, w * 1.24, 3.6);

    ctx.fillStyle = 'rgba(214,222,232,0.95)';
    ctx.fillRect(-w * 0.40, -h * 0.5 + h * 0.70, w * 0.80, 3.4);
    ctx.fillRect(-1.1, -h * 0.5 + h * 0.74, 2.2, h * 0.26);
    ctx.restore();



    const jab = clamp(num(rig.stJab, 0), 0, 1);
    if (jab > 0.02) {
        const px = hx + Math.sin(ang) * h * 0.5;
        const py = hy + Math.cos(ang) * h * 0.5;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = `rgba(${STIM_HI},${0.55 * jab})`;
        ctx.beginPath();
        ctx.arc(px, py, r * (0.06 + 0.05 * plunge), 0, TAU);
        ctx.fill();
        ctx.fillStyle = `rgba(${STIM_RGB},${0.22 * jab})`;
        ctx.beginPath();
        ctx.arc(px, py, r * (0.13 + 0.14 * plunge), 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }

    if (k > SJ_B) {
        const g = clamp((k - SJ_B) / 0.3, 0, 1) * (1 - clamp((k - 0.86) / 0.14, 0, 1));
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = `rgba(${STIM_RGB},${0.13 * g})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 1.05, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }
}




function drawSpentNeedle(ctx, sy, r) {
    const fade = clamp(1 - (sy.life - 0.7) / 0.5, 0, 1);
    if (fade <= 0) {
        sy.on = false;
        return;
    }
    const h = r * 0.44,
        w = r * 0.135;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(sy.x, sy.y);
    ctx.rotate(sy.a);
    ctx.fillStyle = 'rgba(226,232,240,0.55)';
    ctx.fillRect(-w / 2, -h * 0.5, w, h * 0.70);
    ctx.fillStyle = 'rgba(214,222,232,0.8)';
    ctx.fillRect(-1.1, -h * 0.5 + h * 0.70, 2.2, h * 0.26);
    ctx.restore();
    ctx.globalAlpha = 1;
}


export function drawStickman(p, game, ctx) {
    const rig = p.rRig;
    if (!rig) return;
    const r = num(p.radius, 54);
    const P = rig.pts;
    const facing = p.facing || 1;
    const col = fighterColour(p);
    const dark = fighterDark(p);
    const lw = Math.max(3, r * LIMB_W);
    const headR = r * K_HEAD_R;

    ctx.save();

    const sq = clamp(num(p.rSquash, 0), -0.34, 0.55) * 0.55;
    if (Math.abs(sq) > 0.004) {
        const px = p.x,
            py = p.grounded ? p.y + r * 0.98 : p.y;
        ctx.translate(px, py);
        ctx.scale(1 + sq * 0.6, 1 - sq * 0.8);
        ctx.translate(-px, -py);
    }
    const vx = num(p.vx, 0),
        vy = num(p.vy, 0);
    const spd = Math.hypot(vx, vy);
    if (!p.grounded && spd > 1100) {
        const e = clamp((spd - 1100) / 3200, 0, 0.13);
        if (e > 0.004) {
            const va = Math.atan2(vy, vx);
            ctx.translate(p.x, p.y);
            ctx.rotate(va);
            ctx.scale(1 + e, 1 - e * 0.7);
            ctx.rotate(-va);
            ctx.translate(-p.x, -p.y);
        }
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const gunIdx = rig.gunIdx;
    const offE = gunIdx === 1 ? P[ELB0] : P[ELB1];
    const offH = gunIdx === 1 ? P[HAND0] : P[HAND1];
    const gunE = gunIdx === 1 ? P[ELB1] : P[ELB0];
    const gunH = gunIdx === 1 ? P[HAND1] : P[HAND0];
    const farLegK = facing >= 0 ? 0 : 1;
    const farK = farLegK === 0 ? KNEE0 : KNEE1;
    const farF = farLegK === 0 ? FOOT0 : FOOT1;
    const nearK = farLegK === 0 ? KNEE1 : KNEE0;
    const nearF = farLegK === 0 ? FOOT1 : FOOT0;
    const sh = P[NECK];

    const W = wearOf(p);
    const wt = num(p.rWearT, 0);

    strokeLimb2(ctx, sh, offE, offH, lw * 0.92, dark);
    strokeLimb2(ctx, P[HIP], P[farK], P[farF], lw, dark);
    if (W.shoes) drawShoe(ctx, W, P[farF].x, P[farF].y, facing, headR, wt, false, true, !p.grounded);

    ctx.strokeStyle = col;
    ctx.lineWidth = lw * 1.35;
    ctx.beginPath();
    ctx.moveTo(P[NECK].x, P[NECK].y);
    ctx.lineTo(P[HIP].x, P[HIP].y);
    ctx.stroke();

    strokeLimb2(ctx, P[HIP], P[nearK], P[nearF], lw, col);
    if (W.any) wearBody(ctx, W, P, headR, wt, facing, nearF, !p.grounded,
        facing * headR * 0.14 + Math.cos(rig.gunA) * headR * 0.10, rig.lean * 0.35);

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(P[HEAD].x, P[HEAD].y, headR, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.30)';
    ctx.lineWidth = Math.max(1.5, headR * 0.10);
    ctx.stroke();
    drawFace(ctx, p, P[HEAD].x, P[HEAD].y, headR, Math.cos(rig.gunA), Math.sin(rig.gunA), rig.lean * 0.35);
    if (W.gold) drawGoldAura(ctx, p.x, p.y + r, r * 2.2, wt);

    if (rig.mag.on) drawFallingMag(ctx, rig.mag, r);
    if (rig.sy.on) drawSpentNeedle(ctx, rig.sy, r);

    strokeLimb2(ctx, sh, gunE, gunH, lw, col);
    if (W.any) collarOn(ctx, W, P, headR, wt, facing);
    drawGun(ctx, p, gunH.x, gunH.y, rig.gunA + num(rig.gunTilt, 0), r,
        num(rig.slideK, 0), rig.magOn !== false, rig);



    if (rig.stW > 0.02) {


        strokeLimb2(ctx, sh, offE, offH, lw * 0.92, col);
        drawInjector(ctx, p, rig, offH.x, offH.y, r);
    }


    const flash = num(p.rFlashT, 0);
    if (flash > 0) {
        ctx.globalAlpha = clamp(flash / 0.12, 0, 1) * 0.6;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(offE.x, offE.y);
        ctx.lineTo(offH.x, offH.y);
        ctx.moveTo(P[HIP].x, P[HIP].y);
        ctx.lineTo(P[farK].x, P[farK].y);
        ctx.lineTo(P[farF].x, P[farF].y);
        ctx.moveTo(P[HIP].x, P[HIP].y);
        ctx.lineTo(P[nearK].x, P[nearK].y);
        ctx.lineTo(P[nearF].x, P[nearF].y);
        ctx.moveTo(P[NECK].x, P[NECK].y);
        ctx.lineTo(P[HIP].x, P[HIP].y);
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(gunE.x, gunE.y);
        ctx.lineTo(gunH.x, gunH.y);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(P[HEAD].x, P[HEAD].y, headR, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
    ctx.restore();
}


function collarOn(ctx, W, P, headR, wt, facing) {
    if (!W.neck || !W.neck.collar) return;
    const sx = P[HIP].x - P[NECK].x,
        sy = P[HIP].y - P[NECK].y;
    const sl = Math.hypot(sx, sy) || 1;
    const dx = sx / sl,
        dy = sy / sl;
    drawNeckwear(ctx, W, P[NECK].x + dx * headR * 0.16, P[NECK].y + dy * headR * 0.16, dx, dy, headR, wt, false, 'over', facing);
}



function wearBody(ctx, W, P, headR, wt, facing, nearF, air, fx, tilt) {
    if (W.shoes) drawShoe(ctx, W, P[nearF].x, P[nearF].y, facing, headR, wt, false, false, air);
    const sx = P[HIP].x - P[NECK].x,
        sy = P[HIP].y - P[NECK].y;
    const sl = Math.hypot(sx, sy) || 1;
    const dx = sx / sl,
        dy = sy / sl;
    if (W.belt) drawBeltwear(ctx, W, P[HIP].x, P[HIP].y, dx, dy, headR, wt, false);
    if (W.neck) drawNeckwear(ctx, W, P[NECK].x + dx * headR * 0.16, P[NECK].y + dy * headR * 0.16, dx, dy, headR, wt, false, 'under', facing);
    if (W.hair && W.hair.back) {
        SF.fx = fx;
        SF.facing = facing;
        SF.t = wt;
        ctx.save();
        ctx.translate(P[HEAD].x, P[HEAD].y);
        if (tilt) ctx.rotate(tilt);
        drawHeadBack(ctx, W, headR, SF);
        ctx.restore();
    }
}




function drawGun(ctx, p, x, y, ang, r, slideK, hasMag, rig) {
    const art = rig && rig.art;
    if (art) {
        drawArtGun(ctx, x, y, ang, r, slideK, hasMag, art, rig);
        ctx.fillStyle = fighterColour(p);
        ctx.beginPath();
        ctx.arc(x, y, r * 0.085, 0, TAU);
        ctx.fill();
        const flip = Math.cos(ang) < 0 ? -1 : 1;
        const kick = -slideK * r * 0.10;
        gunLocalToWorld(x, y, ang, flip, art.geom.tip[0] * art.s + kick, art.geom.tip[1] * art.s, _gp);
        p.rMuzzleX = _gp.x;
        p.rMuzzleY = _gp.y;

        gunLocalToWorld(x, y, ang, flip, art.geom.rack[0] * art.s + kick, art.geom.rack[1] * art.s, _gp);
        p.rRailX = _gp.x;
        p.rRailY = _gp.y;
        return;
    }
    const u = r * K_GUN_U;
    drawPistol(ctx, x, y, ang, u, slideK, hasMag);

    ctx.fillStyle = fighterColour(p);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.085, 0, TAU);
    ctx.fill();

    const flip = Math.cos(ang) < 0 ? -1 : 1;
    gunLocalToWorld(x, y, ang, flip, (G_MUZZLE_X - G_RACK * slideK) * u, G_BARREL_Y * u, _gp);
    p.rMuzzleX = _gp.x;
    p.rMuzzleY = _gp.y;
    gunLocalToWorld(x, y, ang, flip, PISTOL_U.rx * u, PISTOL_U.ry * u, _gp);
    p.rRailX = _gp.x;
    p.rRailY = _gp.y;
}




function drawArtGun(ctx, x, y, ang, r, slideK, hasMag, art, rig, flipIn) {
    const sp = art.sp;
    const k = art.s / sp.res;
    const flip = flipIn === 1 || flipIn === -1 ? flipIn : (Math.cos(ang) < 0 ? -1 : 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    if (flip < 0) ctx.scale(1, -1);
    ctx.translate(-clamp(num(slideK, 0), 0, 1) * r * 0.10, 0);
    ctx.save();
    ctx.scale(k, k);
    if (hasMag && sp.mag) ctx.drawImage(sp.mag, -sp.ox, -sp.oy);
    ctx.drawImage(sp.main, -sp.ox, -sp.oy);
    ctx.restore();
    const spin = rig ? num(rig.spinV, 0) : 0;
    const box = art.geom.spin;
    if (box && spin > 0.05) {

        const x0 = box[0] * art.s,
            y0 = box[1] * art.s,
            x1 = box[2] * art.s,
            y1 = box[3] * art.s;
        const ph = num(rig.spinPh, 0);
        ctx.strokeStyle = `rgba(230,236,245,${(0.45 * spin).toFixed(3)})`;
        ctx.lineWidth = Math.max(1, r * 0.018);
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            const f = ((ph * 0.37 + i * 0.29) % 1);
            const yy = y0 + (y1 - y0) * (0.12 + 0.76 * f);
            ctx.moveTo(x0 + (x1 - x0) * 0.08, yy);
            ctx.lineTo(x1 - (x1 - x0) * 0.04, yy);
        }
        ctx.stroke();
    }
    ctx.restore();
}






function drawPistol(ctx, x, y, ang, u, slideK, hasMag, flipIn) {
    const sk = clamp(num(slideK, 0), 0, 1);
    const dx = -G_RACK * sk;


    const flip = flipIn === 1 || flipIn === -1 ? flipIn : (Math.cos(ang) < 0 ? -1 : 1);
    const hair = Math.max(1, u * 0.024);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    if (flip < 0) ctx.scale(1, -1);
    ctx.scale(u, u);
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
    const hw = hair / u;


    ctx.fillStyle = COL_FRAME;

    ctx.beginPath();
    ctx.moveTo(-0.135, -0.07);
    ctx.quadraticCurveTo(-0.145, 0.045, -0.185, 0.105);
    ctx.quadraticCurveTo(-0.205, 0.160, -0.235, 0.225);
    ctx.lineTo(-0.268, 0.335);
    ctx.lineTo(-0.452, 0.302);
    ctx.lineTo(-0.338, -0.100);
    ctx.closePath();
    ctx.fill();

    ctx.fillRect(G_SL_X0, G_SL_Y1, G_DUST_X1 - G_SL_X0, G_FR_Y1 - G_SL_Y1);


    ctx.strokeStyle = COL_FRAME;
    ctx.lineWidth = 0.055;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0.095, -0.062);
    ctx.quadraticCurveTo(0.140, 0.055, 0.020, 0.105);
    ctx.quadraticCurveTo(-0.065, 0.130, -0.122, 0.045);
    ctx.stroke();

    ctx.strokeStyle = COL_DEEP;
    ctx.lineWidth = 0.030;
    ctx.beginPath();
    ctx.moveTo(-0.042, -0.020);
    ctx.quadraticCurveTo(-0.020, 0.030, -0.048, 0.062);
    ctx.stroke();


    ctx.strokeStyle = COL_TEX;
    ctx.lineWidth = Math.max(hw, 0.016);
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
        const gy0 = 0.035 + i * 0.082;
        ctx.moveTo(-0.325 - i * 0.022, gy0);
        ctx.lineTo(-0.215 - i * 0.022, gy0 + 0.026);
    }
    ctx.stroke();


    if (hasMag) {
        ctx.fillStyle = COL_SLIDE;
        ctx.beginPath();
        ctx.moveTo(-0.272, 0.330);
        ctx.lineTo(-0.458, 0.297);
        ctx.lineTo(-0.470, 0.360);
        ctx.lineTo(-0.284, 0.393);
        ctx.closePath();
        ctx.fill();
    } else {
        ctx.fillStyle = COL_DEEP;
        ctx.beginPath();
        ctx.moveTo(-0.280, 0.322);
        ctx.lineTo(-0.448, 0.292);
        ctx.lineTo(-0.442, 0.258);
        ctx.lineTo(-0.290, 0.286);
        ctx.closePath();
        ctx.fill();
    }


    ctx.save();
    ctx.translate(dx, 0);
    ctx.fillStyle = COL_SLIDE;
    ctx.fillRect(G_SL_X0, G_SL_Y0, G_SL_X1 - G_SL_X0, G_SL_Y1 - G_SL_Y0);

    ctx.fillStyle = COL_CUT;
    ctx.fillRect(0.125, G_SL_Y0 + 0.012, 0.185, 0.050);

    ctx.strokeStyle = COL_CUT;
    ctx.lineWidth = 0.026;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
        const sx = -0.300 + i * 0.043;
        ctx.moveTo(sx, G_SL_Y0 + 0.022);
        ctx.lineTo(sx, G_SL_Y1 - 0.016);
    }
    ctx.stroke();

    ctx.fillStyle = COL_SLIDE;
    ctx.fillRect(-0.322, G_SL_Y0 - 0.034, 0.052, 0.034);
    ctx.fillRect(0.572, G_SL_Y0 - 0.030, 0.040, 0.030);

    ctx.strokeStyle = COL_EDGE;
    ctx.lineWidth = hw;
    ctx.beginPath();
    ctx.moveTo(G_SL_X0, G_SL_Y0);
    ctx.lineTo(-0.322, G_SL_Y0);
    ctx.moveTo(-0.322, G_SL_Y0 - 0.034);
    ctx.lineTo(-0.270, G_SL_Y0 - 0.034);
    ctx.moveTo(-0.270, G_SL_Y0);
    ctx.lineTo(0.572, G_SL_Y0);
    ctx.moveTo(0.572, G_SL_Y0 - 0.030);
    ctx.lineTo(0.612, G_SL_Y0 - 0.030);
    ctx.moveTo(0.612, G_SL_Y0);
    ctx.lineTo(G_SL_X1, G_SL_Y0);
    ctx.stroke();

    ctx.fillStyle = '#0b0c10';
    ctx.beginPath();
    ctx.ellipse(G_SL_X1 - 0.018, G_BARREL_Y, 0.020, 0.042, 0, 0, TAU);
    ctx.fill();
    ctx.restore();


    if (sk > 0.02) {
        ctx.fillStyle = '#0b0c10';
        ctx.fillRect(G_SL_X1 + dx, G_SL_Y0 + 0.030, -dx, G_SL_Y1 - G_SL_Y0 - 0.030);
    }

    ctx.strokeStyle = COL_EDGE;
    ctx.lineWidth = hw;
    ctx.beginPath();
    ctx.moveTo(0.30, G_SL_Y1 + 0.004);
    ctx.lineTo(G_DUST_X1, G_SL_Y1 + 0.004);
    ctx.stroke();

    ctx.restore();
}


function drawFallingMag(ctx, mag, r) {
    const u = r * K_GUN_U;
    const a = clamp(1 - (mag.life - (MAG_LIFE - 0.30)) / 0.30, 0, 1);
    if (a <= 0.01) return;
    const ms = mag.art && mag.art.sp.magSprite;
    if (ms) {

        const k = mag.art.s / mag.art.sp.res;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(mag.x, mag.y);
        ctx.rotate(mag.a);
        if (mag.fl < 0) ctx.scale(1, -1);
        ctx.scale(k, k);
        ctx.drawImage(ms.c, -ms.ax, -ms.ay);
        ctx.restore();
        return;
    }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(mag.x, mag.y);
    ctx.rotate(mag.a);
    ctx.fillStyle = COL_SLIDE;
    ctx.fillRect(-u * 0.085, -u * 0.20, u * 0.105, u * 0.40);
    ctx.fillStyle = COL_FRAME;
    ctx.fillRect(-u * 0.105, u * 0.14, u * 0.145, u * 0.075);
    ctx.restore();
}



function drawFace(ctx, p, hx, hy, hr, ax, ay, tilt) {
    const W = wearOf(p);


    const L = W.face;
    let eyeR, exOff, eyeY, browTilt, browLen, mouthW, mouthType;
    let pupK = 0.46,
        tall = 1,
        browW = 0.11,
        browUp = 1.5,
        mouthDY = 0.62,
        tiltK = 0.35;
    if (L) {
        eyeR = hr * L.eyeR;
        exOff = hr * L.eyeGap;
        eyeY = hr * L.eyeY;
        browTilt = L.browTilt;
        browLen = L.browLen;
        mouthW = hr * L.mouthW;
        mouthType = -1;
        pupK = L.pupil;
        tall = L.tall;
        browW = L.browW;
        browUp = L.browY;
        mouthDY = L.mouthY;
        tiltK = 0.6;
    } else {
        const s = num(p.faceSeed, 1337 + (p.index || 0) * 7919) >>> 0;
        eyeR = hr * (0.24 + hash01(s, 2) * 0.07);
        exOff = hr * (0.38 + hash01(s, 1) * 0.10);
        eyeY = -hr * (0.10 + hash01(s, 7) * 0.08);
        browTilt = (hash01(s, 3) - 0.5) * 0.85;
        browLen = 0.85 + hash01(s, 4) * 0.5;
        mouthType = Math.floor(hash01(s, 5) * 3);
        mouthW = hr * (0.34 + hash01(s, 6) * 0.22);
    }

    const facing = p.facing || (ax >= 0 ? 1 : -1);
    const fox = facing * hr * 0.14 + ax * hr * 0.10;
    const foy = ay * hr * 0.08;

    const hurt = num(p.rFlashT, 0) > 0;
    const low = num(p.hp, 100) / Math.max(1, num(p.maxHp, 100)) < 0.35;
    const air = !p.grounded;
    const blink = num(p.rBlink, 1) < 0;
    const pupOff = eyeR * 0.44;
    SF.t = num(p.rWearT, 0);

    ctx.save();
    ctx.translate(hx, hy);
    if (tilt) ctx.rotate(tilt);
    if (W.skin && !p.rSkinOff) drawHeadSkin(ctx, W, hr);
    if (L && (L.blush || L.freckles)) drawCheeks(ctx, L, fox, foy + eyeY, exOff, eyeR, hr);

    for (let i = 0; i < 2; i++) {
        const dirn = i === 0 ? -1 : 1;
        const cx = fox + dirn * exOff;
        const cy = foy + eyeY;
        const er = L ? eyeR * eyeK(L, dirn, facing) : eyeR;
        if (blink || hurt) {
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = Math.max(1.5, er * 0.42);
            ctx.lineCap = 'round';
            ctx.beginPath();
            if (hurt) {
                ctx.moveTo(cx - er * 0.7, cy - er * 0.5);
                ctx.lineTo(cx + er * 0.7, cy + er * 0.5);
                ctx.moveTo(cx + er * 0.7, cy - er * 0.5);
                ctx.lineTo(cx - er * 0.7, cy + er * 0.5);
            } else {
                ctx.moveTo(cx - er * 0.8, cy);
                ctx.lineTo(cx + er * 0.8, cy);
            }
            ctx.stroke();
            continue;
        }
        ctx.fillStyle = '#f6f6fa';
        ctx.beginPath();
        ctx.ellipse(cx, cy, er, er * tall * (air ? 1.15 : 1), 0, 0, TAU);
        ctx.fill();
        const pr = er * (low ? pupK * 0.83 : pupK);
        const po = L ? er * 0.44 : pupOff;
        const px = cx + (L ? pupilDx(L, dirn, er, ax * po) : ax * po),
            py = cy + ay * po * tall;
        if (W.iris) {
            drawIris(ctx, W, px, py, pr, er, SF.t);
        } else {
            ctx.fillStyle = PALETTE.ink;
            ctx.beginPath();
            ctx.arc(px, py, pr, 0, TAU);
            ctx.fill();
        }
    }


    const angry = low || hurt;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = Math.max(1.5, hr * browW);
    ctx.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
        const dirn = i === 0 ? -1 : 1;
        const cx = fox + dirn * exOff;
        const er = L ? eyeR * eyeK(L, dirn, facing) : eyeR;
        const by = foy + eyeY - er * browUp * (tall > 1 ? tall : 1);
        const hl = er * browLen;
        const tiltB = ((angry ? 0.62 : -0.10) + browTilt * tiltK) * hl;
        ctx.beginPath();
        ctx.moveTo(cx - dirn * hl, by - tiltB * 0.35);
        ctx.lineTo(cx + dirn * hl, by + tiltB);
        ctx.stroke();
    }


    const my = foy + eyeY + hr * mouthDY;
    ctx.strokeStyle = PALETTE.ink;
    ctx.fillStyle = PALETTE.ink;
    if (L && L.nose) drawNose(ctx, L.nose, fox + facing * hr * 0.04, foy + eyeY + hr * mouthDY * 0.5, hr, facing);
    ctx.lineWidth = Math.max(1.5, hr * 0.10);
    if (air || (p.gun && p.gun.reloading)) {
        ctx.beginPath();
        ctx.ellipse(fox, my, mouthW * 0.42, mouthW * 0.52, 0, 0, TAU);
        ctx.fill();
    } else if (L) {
        drawMouth(ctx, L.mouth, fox, my, mouthW, angry ? -Math.abs(L.smile) - 0.3 : L.smile, hr);
    } else if (mouthType === 0) {
        ctx.beginPath();
        ctx.moveTo(fox - mouthW * 0.5, my);
        ctx.lineTo(fox + mouthW * 0.5, my);
        ctx.stroke();
    } else if (mouthType === 1) {
        ctx.beginPath();
        ctx.arc(fox, my - mouthW * 0.25, mouthW * 0.55, angry ? Math.PI : 0.15 * Math.PI,
            angry ? TAU : 0.85 * Math.PI);
        ctx.stroke();
    } else {
        ctx.beginPath();
        ctx.moveTo(fox - mouthW * 0.5, my - (angry ? -mouthW * 0.18 : mouthW * 0.18));
        ctx.quadraticCurveTo(fox, my + (angry ? -mouthW * 0.4 : mouthW * 0.4),
            fox + mouthW * 0.5, my - (angry ? -mouthW * 0.18 : mouthW * 0.18));
        ctx.stroke();
    }
    if (W.any) {
        SF.fx = fox;
        SF.eyeSep = exOff;
        SF.eyeY = foy + eyeY;
        SF.eyeR = eyeR;
        SF.mouthY = my;
        SF.facing = facing;
        drawHeadFront(ctx, W, hr, SF);
    }
    ctx.restore();
}
















function neckA(P) {
    return Math.atan2(P[HEAD].y - P[NECK].y, P[HEAD].x - P[NECK].x) + Math.PI / 2;
}

function makeRagdoll() {
    const pts = new Array(NJ);
    for (let i = 0; i < NJ; i++) pts[i] = {
        x: 0,
        y: 0,
        px: 0,
        py: 0
    };
    return {
        active: false,
        owner: null,
        index: 0,
        pts,
        rest: new Float32Array(BONES.length),
        mins: new Float32Array(MINS.length),
        r: 54,
        headR: 17,
        limbW: 7.5,
        facing: 1,
        life: 0,
        acc: 0,
        fade: 1,
        headA0: 0,
        gun: {
            on: false,
            x: 0,
            y: 0,
            px: 0,
            py: 0,
            a: 0,
            av: 0,
            u: 44
        },
    };
}



export function spawnRagdoll(game, e) {
    const t = e && e.target;
    if (!t || !game) return null;

    const list = game.rRagdolls || (game.rRagdolls = []);
    let rag = null;
    for (let i = 0; i < list.length; i++) {
        if (list[i].index === (t.index || 0)) {
            rag = list[i];
            break;
        }
    }
    if (!rag) {
        if (list.length < RAG_MAX) {
            rag = makeRagdoll();
            list.push(rag);
        } else {
            rag = list[0];
            for (let i = 1; i < list.length; i++)
                if (list[i].life > rag.life) rag = list[i];
        }
    }

    const r = num(t.radius, 54);
    const rig = ensureRig(t);
    const P = rig.pts;

    rag.active = true;
    rag.owner = t;
    rag.index = t.index || 0;
    rag.colour = t.colour || null;
    rag.rWear = t.rWear || null;
    rag.rSkinOff = !!t.rSkinOff;
    rag.rWearT = num(t.rWearT, 0);
    rag.r = r;
    rag.headR = r * K_HEAD_R;
    rag.limbW = Math.max(3, r * LIMB_W);
    rag.facing = t.facing || 1;
    rag.life = 0;
    rag.acc = 0;
    rag.fade = 1;

    rag.headA0 = neckA(P) - num(rig.lean, 0) * 0.35;



    const LEN = [
        r * K_HEAD_R * 1.15, r * K_SPINE,
        r * K_UPARM, r * K_FOREARM, r * K_UPARM, r * K_FOREARM,
        r * K_THIGH, r * K_SHIN, r * K_THIGH, r * K_SHIN,
    ];
    for (let i = 0; i < BONES.length; i++) rag.rest[i] = LEN[i];
    rag.mins[0] = r * K_SPINE * 0.80;
    rag.mins[1] = (r * K_SPINE + r * K_THIGH) * 0.55;
    rag.mins[2] = rag.mins[1];


    const cause = (e.cause || 'bullet');
    const dmg = clamp(num(e.damage, 0), 0, 400);
    const kb = clamp(num(e.kb, 0), 0, 4000);
    let dx = num(e.dirX, 0),
        dy = num(e.dirY, 0);
    const dl = Math.hypot(dx, dy);
    if (dl > 1e-4) {
        dx /= dl;
        dy /= dl;
    } else {
        dx = -(t.facing || 1);
        dy = -0.2;
    }

    let velK = 1,
        lx = 0,
        ly = 0,
        spin = 0;
    if (cause === 'poison') {
        velK = 0.25;
        lx = 0;
        ly = -130;
        spin = 0.6 * (t.facing || 1);
    } else if (cause === 'edge' || cause === 'splat') {
        velK = 0.5;
        spin = 1.4 * (dx >= 0 ? 1 : -1);
    } else {
        const L = Math.min(RAG_L_BASE + dmg * RAG_L_DMG + kb * RAG_L_KB, RAG_L_CAP);
        lx = dx * L;
        ly = dy * L - L * 0.18;
        spin = (dx >= 0 ? 1 : -1) * Math.min(2 + L * 0.003, 9);
    }
    const bvx = num(t.vx, 0) * velK + lx;
    const bvy = num(t.vy, 0) * velK + ly;
    const comX = P[HIP].x,
        comY = P[HIP].y;

    for (let i = 0; i < NJ; i++) {
        const q = rag.pts[i];
        q.x = P[i].x;
        q.y = P[i].y;

        const rx = q.x - comX,
            ry = q.y - comY;
        const vxp = bvx - spin * ry;
        const vyp = bvy + spin * rx;
        q.px = q.x - vxp * RAG_STEP;
        q.py = q.y - vyp * RAG_STEP;
    }


    const g = rag.gun;
    const hand = rig.gunIdx === 1 ? P[HAND1] : P[HAND0];
    g.on = true;
    g.x = hand.x;
    g.y = hand.y;
    g.px = g.x - (bvx * 0.6 + 120 * (dx >= 0 ? 1 : -1)) * RAG_STEP;
    g.py = g.y - (bvy * 0.6 - 260) * RAG_STEP;
    g.a = rig.gunA;
    g.av = spin * 2.2 + 5;
    g.u = r * K_GUN_U;
    g.art = rig.art || null;

    return rag;
}



export function updateRagdolls(game) {
    const list = game && game.rRagdolls;
    if (!list || !list.length) return;
    const time = game.time || 0;
    const dt = clamp(num(time && time.dt, 0), 0, 1 / 20);

    for (let i = 0; i < list.length; i++) {
        const rag = list[i];
        if (!rag.active) continue;

        if ((rag.owner && !rag.owner.dead) || rag.life > RAG_LIFE) {
            rag.active = false;
            continue;
        }
        rag.life += dt;

        rag.fade = rag.life < 3.2 ? 1 : Math.max(0.35, 1 - (rag.life - 3.2) * 0.45);

        rag.acc += dt;
        let steps = 0;
        while (rag.acc >= RAG_STEP && steps < 5) {
            rag.acc -= RAG_STEP;
            steps++;
            stepRagdoll(rag, game);
        }
        if (rag.acc > 0.2) rag.acc = 0;
    }
}

function stepRagdoll(rag, game) {
    const pts = rag.pts;
    const gdd = RAG_GRAV * RAG_STEP * RAG_STEP;


    for (let i = 0; i < NJ; i++) {
        const q = pts[i];
        const vx = (q.x - q.px) * RAG_DAMP;
        const vy = (q.y - q.py) * RAG_DAMP;
        q.px = q.x;
        q.py = q.y;
        q.x += vx;
        q.y += vy + gdd;
    }


    for (let it = 0; it < RAG_ITER; it++) {
        for (let b = 0; b < BONES.length; b++) {
            const a = pts[BONES[b][0]],
                c = pts[BONES[b][1]];
            let dx = c.x - a.x,
                dy = c.y - a.y;
            let l = Math.hypot(dx, dy);
            if (l < 1e-6) {
                dx = 0;
                dy = 1;
                l = 1;
            }
            const k = (l - rag.rest[b]) / l * 0.5;
            a.x += dx * k;
            a.y += dy * k;
            c.x -= dx * k;
            c.y -= dy * k;
        }
        for (let m = 0; m < MINS.length; m++) {
            const a = pts[MINS[m][0]],
                c = pts[MINS[m][1]];
            const minL = rag.mins[m];
            let dx = c.x - a.x,
                dy = c.y - a.y;
            let l = Math.hypot(dx, dy);
            if (l >= minL) continue;
            if (l < 1e-6) {
                dx = 0;
                dy = 1;
                l = 1;
            }
            const k = (l - minL) / l * 0.5 * 0.6;
            a.x += dx * k;
            a.y += dy * k;
            c.x -= dx * k;
            c.y -= dy * k;
        }
    }


    const slabs = (game.map && game.map.slabs) || null;
    const view = game.view || 0;
    const W = num(view && view.w, 1920),
        H = num(view && view.h, 1080);
    for (let i = 0; i < NJ; i++) {
        const q = pts[i];
        if (slabs) {
            for (let s = 0; s < slabs.length; s++) {
                const sl = slabs[s];
                if (!sl) continue;
                collidePoint(q, sl.x, sl.y, sl.w, sl.h);
            }
        }

        if (q.y > H && q.x >= 0 && q.x <= W) {
            const vx = q.x - q.px,
                vy = q.y - q.py;
            q.y = H;
            q.py = q.y + vy * RAG_REST;
            q.px = q.x - vx * (1 - RAG_FRIC * 0.5);
        }
    }


    const g = rag.gun;
    if (g.on) {
        const vx = (g.x - g.px) * RAG_DAMP;
        const vy = (g.y - g.py) * RAG_DAMP;
        g.px = g.x;
        g.py = g.y;
        g.x += vx;
        g.y += vy + gdd;
        g.a += g.av * RAG_STEP;
        g.av *= 0.995;
        if (slabs) {
            for (let s = 0; s < slabs.length; s++) {
                const sl = slabs[s];
                if (sl && collidePoint(g, sl.x, sl.y, sl.w, sl.h)) g.av *= 0.5;
            }
        }
        if (g.y > H && g.x >= 0 && g.x <= W) {
            const gvx = g.x - g.px,
                gvy = g.y - g.py;
            g.y = H;
            g.py = g.y + gvy * RAG_REST;
            g.px = g.x - gvx * (1 - RAG_FRIC * 0.5);
            g.av *= 0.5;
        }
    }
}


function collidePoint(q, bx, by, bw, bh) {
    if (q.x <= bx || q.x >= bx + bw || q.y <= by || q.y >= by + bh) return false;
    const vx = q.x - q.px,
        vy = q.y - q.py;
    const dl = q.x - bx,
        dr = bx + bw - q.x;
    const dtp = q.y - by,
        db = by + bh - q.y;
    const m = Math.min(dl, dr, dtp, db);
    if (m === dtp) {
        q.y = by;
        q.py = q.y + vy * RAG_REST;
        q.px = q.x - vx * (1 - RAG_FRIC * 0.5);
    } else if (m === db) {
        q.y = by + bh;
        q.py = q.y + vy * RAG_REST;
        q.px = q.x - vx * (1 - RAG_FRIC * 0.5);
    } else if (m === dl) {
        q.x = bx;
        q.px = q.x + vx * RAG_REST;
        q.py = q.y - vy * (1 - RAG_FRIC * 0.5);
    } else {
        q.x = bx + bw;
        q.px = q.x + vx * RAG_REST;
        q.py = q.y - vy * (1 - RAG_FRIC * 0.5);
    }
    return true;
}


export function drawRagdolls(game, ctx) {
    const list = game && game.rRagdolls;
    if (!list || !list.length) return;

    for (let i = 0; i < list.length; i++) {
        const rag = list[i];
        if (!rag.active) continue;
        const P = rag.pts;
        const col = fighterColour(rag);
        const dark = fighterDark(rag);
        const lw = rag.limbW;

        ctx.save();
        ctx.globalAlpha = rag.fade;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const W = wearOf(rag);
        const wt = rag.rWearT || 0;

        strokeLimb2(ctx, P[NECK], P[ELB0], P[HAND0], lw * 0.92, dark);
        strokeLimb2(ctx, P[HIP], P[KNEE0], P[FOOT0], lw, dark);
        if (W.shoes) drawShoe(ctx, W, P[FOOT0].x, P[FOOT0].y, rag.facing, rag.headR, wt, false, true, false);

        ctx.strokeStyle = col;
        ctx.lineWidth = lw * 1.35;
        ctx.beginPath();
        ctx.moveTo(P[NECK].x, P[NECK].y);
        ctx.lineTo(P[HIP].x, P[HIP].y);
        ctx.stroke();

        strokeLimb2(ctx, P[HIP], P[KNEE1], P[FOOT1], lw, col);



        const hx = P[HEAD].x,
            hy = P[HEAD].y,
            hr = rag.headR;
        const ha = neckA(P) - (rag.headA0 || 0);
        if (W.any) wearBody(ctx, W, P, rag.headR, wt, rag.facing, FOOT1, false, 0, ha);
        strokeLimb2(ctx, P[NECK], P[ELB1], P[HAND1], lw, col);
        if (W.any) collarOn(ctx, W, P, rag.headR, wt, rag.facing);

        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(ha);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(0, 0, hr, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.30)';
        ctx.lineWidth = Math.max(1.5, hr * 0.10);
        ctx.stroke();
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = Math.max(1.5, hr * 0.14);
        const ex = hr * 0.38,
            er = hr * 0.18;
        for (let e2 = 0; e2 < 2; e2++) {
            const cx = e2 === 0 ? -ex : ex;
            const cy = -hr * 0.12;
            ctx.beginPath();
            ctx.moveTo(cx - er, cy - er);
            ctx.lineTo(cx + er, cy + er);
            ctx.moveTo(cx + er, cy - er);
            ctx.lineTo(cx - er, cy + er);
            ctx.stroke();
        }
        if (W.any) {
            SF.fx = 0;
            SF.eyeSep = ex;
            SF.eyeY = -hr * 0.12;
            SF.eyeR = hr * 0.24;
            SF.mouthY = hr * 0.48;
            SF.facing = rag.facing;
            SF.t = wt;
            drawHeadFront(ctx, W, hr, SF);
        }
        ctx.restore();


        const g = rag.gun;
        if (g.on && g.art) {
            drawArtGun(ctx, g.x, g.y, g.a, rag.r, 0, true, g.art, null, rag.facing < 0 ? -1 : 1);
        } else if (g.on) {
            drawPistol(ctx, g.x, g.y, g.a, num(g.u, rag.r * K_GUN_U), 0.6, true,
                rag.facing < 0 ? -1 : 1);
        }

        ctx.restore();
    }
}
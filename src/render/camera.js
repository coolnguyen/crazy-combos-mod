/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




























import {
    clamp,
    TAU
} from '../shared.js';
import {
    arenaActive,
    fixArenaCamera
} from './arenaview.js';

const MARGIN = 260;





const MIN_ZOOM = 0.40;
const MAX_ZOOM = 1.0;





const FLOOR_W = 1920;

function minZoomFor(fr) {
    const w = fr && fr.w > 0 ? fr.w : FLOOR_W;
    return MIN_ZOOM * Math.min(1, w / FLOOR_W);
}
const PAN_OMEGA = 13;
const ZOOM_OMEGA = 11;
const SHAKE_OMEGA = 60;
const SHAKE_MAX = 58;
const SHAKE_HALF = 0.10;
const SHAKE_RETARGET = 1 / 38;
const SHAKE_SCALE = 17;
const PUNCH_MAX = 0.22;
const PUNCH_HALF = 0.13;
const BIAS_MIN = 0.90;
const BIAS_MAX = 1.12;
const BIAS_RATE = 6;
const OVERSCAN = 70;
const SNAP_DIST = 1400;

const LN2 = Math.LN2;



function spring(state, pk, vk, target, omega, zeta, dt) {
    if (dt <= 0) return;
    const x = state[pk],
        v = state[vk];
    const f = 1 + 2 * dt * zeta * omega;
    const oo = omega * omega;
    const hoo = dt * oo;
    const hhoo = dt * hoo;
    const detInv = 1 / (f + hhoo);
    state[pk] = (f * x + dt * v + hhoo * target) * detInv;
    state[vk] = (v + hoo * (target - x)) * detInv;
}

const decay = (halflife, dt) => Math.exp(-(LN2 / halflife) * dt);

export function createCamera(view, canvas) {
    const w = (view && view.w) || 1920;
    const h = (view && view.h) || 1080;

    const cam = {

        view: view && view.w > 0 && view.h > 0 ? view : {
            w,
            h
        },
        canvas: canvas || null,

        x: w * 0.5,
        y: h * 0.5,
        zoom: 1,
        vx: 0,
        vy: 0,
        vzoom: 0,
        targetX: w * 0.5,
        targetY: h * 0.5,
        targetZoom: 1,


        shakeX: 0,
        shakeY: 0,
        shakeVX: 0,
        shakeVY: 0,
        shakeEnergy: 0,
        shakeTX: 0,
        shakeTY: 0,
        shakeTimer: 0,


        punchAmt: 0,


        zoomBias: 1,
        zoomBiasT: 1,

        zoomEff: 1,
        _first: true,
        _applied: 0,
    };

    cam.setCanvas = (el) => {
        cam.canvas = el || null;
    };





    cam.addShake = (power) => {
        const p = Math.pow(Math.max(0, power || 0), 0.7) * SHAKE_SCALE;
        const room = 1 - cam.shakeEnergy / SHAKE_MAX;
        cam.shakeEnergy = clamp(cam.shakeEnergy + p * Math.max(0.08, room), 0, SHAKE_MAX);
        cam.shakeTimer = 0;
    };


    cam.punch = (amount) => {
        cam.punchAmt = clamp(cam.punchAmt + (amount || 0), 0, PUNCH_MAX);
    };





    cam.setZoomBias = (k) => {
        cam.zoomBiasT = clamp(k || 1, BIAS_MIN, BIAS_MAX);
    };

    cam.snap = () => {
        cam.x = cam.targetX;
        cam.y = cam.targetY;
        cam.zoom = cam.targetZoom;
        cam.vx = cam.vy = cam.vzoom = 0;
    };

    cam.applyTransform = (ctx) => {
        const z = cam.zoomEff;
        ctx.save();
        ctx.translate(cam.view.w * 0.5 + cam.shakeX, cam.view.h * 0.5 + cam.shakeY);
        ctx.scale(z, z);
        ctx.translate(-cam.x, -cam.y);
        cam._applied++;
    };

    cam.restore = (ctx) => {
        if (cam._applied > 0) {
            ctx.restore();
            cam._applied--;
        }
    };





    cam.screenToWorld = (vx, vy) => {
        const z = cam.zoomEff || 1;
        const pk = cam.pixelScale || 1;
        return {
            x: (vx / pk - cam.view.w * 0.5) / z + cam.x,
            y: (vy / pk - cam.view.h * 0.5) / z + cam.y,
        };
    };


    cam.cssToWorld = (sx, sy) => {
        let kx = 1,
            ky = 1;
        const el = cam.canvas;
        if (el && typeof el.getBoundingClientRect === 'function') {
            const r = el.getBoundingClientRect();

            if (r.width > 0) kx = (el.width || cam.view.w) / r.width;
            if (r.height > 0) ky = (el.height || cam.view.h) / r.height;
        }
        return cam.screenToWorld(sx * kx, sy * ky);
    };


    cam.clientToWorld = (cx, cy) => {
        const el = cam.canvas;
        if (el && typeof el.getBoundingClientRect === 'function') {
            const r = el.getBoundingClientRect();
            return cam.cssToWorld(cx - r.left, cy - r.top);
        }
        return cam.screenToWorld(cx, cy);
    };

    return cam;
}

export function updateCamera(cam, game) {

    if (arenaActive(game)) {
        fixArenaCamera(cam, game);
        return;
    }
    cam._arena = false;
    const time = game && game.time;
    const dt = clamp((time && time.realDt) || 0, 0, 1 / 20);
    const view = cam.view;



    const world = (game && game.map && game.map.world) || view;
    const worldW = world.w || view.w;
    const worldH = world.h || view.h;


    let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity,
        n = 0;
    const players = (game && game.players) || null;
    if (players) {
        for (let i = 0; i < players.length; i++) {
            const p = players[i];
            if (!p || p.dead) continue;
            if (i > 0 && game.state === 'tutorial') continue;
            const r = p.radius || 54;
            if (p.x - r < minX) minX = p.x - r;
            if (p.x + r > maxX) maxX = p.x + r;
            if (p.y - r < minY) minY = p.y - r;
            if (p.y + r > maxY) maxY = p.y + r;
            n++;
        }
        if (n === 0) {
            for (let i = 0; i < players.length; i++) {
                const p = players[i];
                if (!p) continue;
                const r = p.radius || 54;
                if (p.x - r < minX) minX = p.x - r;
                if (p.x + r > maxX) maxX = p.x + r;
                if (p.y - r < minY) minY = p.y - r;
                if (p.y + r > maxY) maxY = p.y + r;
                n++;
            }
        }
    }



    const focus = game && game.state === 'tutorial' ? game.camFocus : null;
    if (focus && n > 0) {
        const list = Array.isArray(focus) ? focus : [focus];
        for (let i = 0; i < list.length; i++) {
            const f = list[i];
            if (!f || !Number.isFinite(f.x) || !Number.isFinite(f.y)) continue;
            const r = f.r || 120;
            if (f.x - r < minX) minX = f.x - r;
            if (f.x + r > maxX) maxX = f.x + r;
            if (f.y - r < minY) minY = f.y - r;
            if (f.y + r > maxY) maxY = f.y + r;
        }
    }

    if (n === 0 || !isFinite(minX)) {
        cam.targetX = worldW * 0.5;
        cam.targetY = worldH * 0.5;
        cam.targetZoom = 1;
    } else {
        const needW = (maxX - minX) + MARGIN * 2;
        const needH = (maxY - minY) + MARGIN * 2;

        const fr = (game && game.frame) || view;
        const fit = Math.min(fr.w / Math.max(needW, 1), fr.h / Math.max(needH, 1));
        const z = clamp(fit, minZoomFor(fr), MAX_ZOOM);
        cam.targetZoom = z;

        let cx = (minX + maxX) * 0.5;
        let cy = (minY + maxY) * 0.5;



        const halfW = view.w / (2 * z),
            halfH = view.h / (2 * z);
        cx = halfW * 2 >= worldW ? worldW * 0.5 :
            clamp(cx, halfW - OVERSCAN, worldW - halfW + OVERSCAN);
        cy = halfH * 2 >= worldH ? worldH * 0.5 :
            clamp(cy, halfH - OVERSCAN, worldH - halfH + OVERSCAN);
        cam.targetX = cx;
        cam.targetY = cy;
    }


    if (cam._first) {
        cam.snap();
        cam._first = false;
    } else {
        const jump = Math.hypot(cam.targetX - cam.x, cam.targetY - cam.y);
        if (jump > SNAP_DIST) cam.snap();
        else {
            spring(cam, 'x', 'vx', cam.targetX, PAN_OMEGA, 1, dt);
            spring(cam, 'y', 'vy', cam.targetY, PAN_OMEGA, 1, dt);
            spring(cam, 'zoom', 'vzoom', cam.targetZoom, ZOOM_OMEGA, 1, dt);
        }
    }
    cam.zoom = clamp(cam.zoom, minZoomFor((game && game.frame) || view) * 0.9, MAX_ZOOM);


    if (cam.punchAmt > 1e-4) {
        cam.punchAmt *= decay(PUNCH_HALF, dt);
        if (cam.punchAmt < 1e-4) cam.punchAmt = 0;
    }


    if (dt > 0) {
        cam.zoomBias += (cam.zoomBiasT - cam.zoomBias) * (1 - Math.exp(-BIAS_RATE * dt));
        if (Math.abs(cam.zoomBias - cam.zoomBiasT) < 1e-4) cam.zoomBias = cam.zoomBiasT;
    }

    cam.zoomEff = cam.zoom * (1 + cam.punchAmt) * cam.zoomBias;




    if (cam.shakeEnergy > 0.02) {
        cam.shakeEnergy *= decay(SHAKE_HALF, dt);
        cam.shakeTimer -= dt;
        if (cam.shakeTimer <= 0) {
            cam.shakeTimer += SHAKE_RETARGET;
            if (cam.shakeTimer <= 0) cam.shakeTimer = SHAKE_RETARGET;
            const a = Math.random() * TAU;
            const m = cam.shakeEnergy;
            cam.shakeTX = Math.cos(a) * m;
            cam.shakeTY = Math.sin(a) * m * 0.85;
        }
    } else {
        cam.shakeEnergy = 0;
        cam.shakeTX = 0;
        cam.shakeTY = 0;
    }
    spring(cam, 'shakeX', 'shakeVX', cam.shakeTX, SHAKE_OMEGA, 1, dt);
    spring(cam, 'shakeY', 'shakeVY', cam.shakeTY, SHAKE_OMEGA, 1, dt);
    cam.shakeX = clamp(cam.shakeX, -SHAKE_MAX, SHAKE_MAX);
    cam.shakeY = clamp(cam.shakeY, -SHAKE_MAX, SHAKE_MAX);
}
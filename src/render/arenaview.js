/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



























import {
    mapImage
} from './mapimg.js';
import {
    saveGet,
    saveSet
} from '../save.js';
import {
    isPlaygama
} from '../platform.js';

const KEY = 'br_arena';
const KEY_NO = 'br_arena_no';
const NO_TTL_MS = 7 * 86400e3;


function lsGet(k) {
    if (isPlaygama()) {
        try {
            return saveGet(k);
        } catch (e) {
            return null;
        }
    }
    try {
        return typeof localStorage === 'undefined' ? null : localStorage.getItem(k);
    } catch (e) {
        return null;
    }
}

function lsSet(k, v) {
    if (isPlaygama()) {
        try {
            saveSet(k, v);
        } catch (e) {}
        return;
    }
    try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(k, v);
    } catch (e) {}
}

function urlParam(k) {
    try {
        return typeof location === 'undefined' ? null : new URLSearchParams(location.search).get(k);
    } catch (e) {
        return null;
    }
}

let urlOn = null; {
    const u = urlParam('arena');
    if (u === '1' || u === '0') urlOn = u === '1';
}
let saved = null;


export function arenaOn() {
    if (urlOn !== null) return urlOn;
    if (saved === null) saved = lsGet(KEY) === '1';
    return saved;
}


export function setArena(on) {
    urlOn = null;
    saved = !!on;
    lsSet(KEY, saved ? '1' : '0');
}


export function declineArena() {
    lsSet(KEY_NO, String(Date.now()));
}


export function arenaOfferable() {
    if (arenaOn()) return false;
    const at = Number(lsGet(KEY_NO) || 0);
    return !(at > 0 && Date.now() - at < NO_TTL_MS);
}


export function _resetArena() {
    urlOn = null;
    saved = null;
}


const MAP_STATES = {
    fighting: 1,
    spawning: 1,
    roundEnd: 1,
    cardPick: 1,
    matchEnd: 1,
    paused: 1
};


export function arenaActive(game) {
    if (!game || !MAP_STATES[game.state] || !arenaOn()) return false;
    const m = game.map;
    return !!(m && m.world && m.world.w > 0 && m.world.h > 0);
}


export function fixArenaCamera(cam, game) {
    const view = cam.view,
        world = game.map.world;
    const z = Math.min(view.w / world.w, view.h / world.h);
    cam.x = cam.targetX = world.w * 0.5;
    cam.y = cam.targetY = world.h * 0.5;
    cam.zoom = cam.targetZoom = z;
    cam.vx = cam.vy = cam.vzoom = 0;
    cam.zoomEff = z;
    cam.punchAmt = 0;
    cam.shakeEnergy = 0;
    cam.shakeTimer = 0;
    cam.shakeX = cam.shakeY = cam.shakeVX = cam.shakeVY = cam.shakeTX = cam.shakeTY = 0;
    cam._first = false;
    cam._arena = true;
}


const L = {
    key: '',
    back: null,
    ms: 0,
    n: 0,
    waitMap: null,
    waitT: 0
};
const WAIT_MS = 3000;


function imagesReady(m) {
    let n = 0;
    if (m.images)
        for (const src of m.images)
            if (mapImage(src)) n++;
    return n;
}

function canvasOf(c, w, h) {
    if (!c) c = document.createElement('canvas');
    if (c.width !== w) c.width = w;
    if (c.height !== h) c.height = h;
    return c;
}


export function releaseArena() {
    if (!L.back) return;
    L.back.width = 0;
    L.back.height = 0;
    L.back = null;
    L.key = '';
}


function bakeable(game) {
    const m = game.map;
    return !!(m && !m.hasTimedMechanics && !m.occlusion &&
        !(game.occl && game.occl.active) && typeof document !== 'undefined');
}









export function arenaLayers(game, canvas, paint, lang) {
    if (!arenaActive(game) || !bakeable(game) || !canvas) {
        releaseArena();
        return null;
    }
    const w = canvas.width,
        h = canvas.height;
    const m = game.map;


    if (!m.ready) return null;

    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    const got = imagesReady(m);
    if (got < (m.images ? m.images.length : 0)) {
        if (L.waitMap !== m) {
            L.waitMap = m;
            L.waitT = now;
        }
        if (now - L.waitT < WAIT_MS) return null;
    }
    const key = `${m.key || m.name || ''}|${m.world.w}x${m.world.h}|${w}x${h}|${game.pixelScale || 1}|${game.qTier | 0}|${lang || ''}|${got}`;
    if (L.key === key && L.back) return L;
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;


    const players = game.players,
        bullets = game.bullets;
    game.players = [];
    game.bullets = [];
    try {
        L.back = canvasOf(L.back, w, h);
        const b = L.back.getContext('2d');
        b.setTransform(1, 0, 0, 1, 0, 0);
        b.globalAlpha = 1;
        b.globalCompositeOperation = 'source-over';
        b.clearRect(0, 0, w, h);
        paint.back(b);



        b.setTransform(1, 0, 0, 1, 0, 0);
        b.globalAlpha = 1;
        b.globalCompositeOperation = 'source-over';
        paint.slabs(b);
    } catch (e) {
        releaseArena();
        return null;
    } finally {
        game.players = players;
        game.bullets = bullets;
    }
    L.key = key;
    L.ms = (typeof performance !== 'undefined' ? performance.now() : 0) - t0;
    L.n++;
    return L;
}


export function arenaInfo() {
    return {
        key: L.key,
        ms: Math.round(L.ms),
        bakes: L.n,
        on: arenaOn()
    };
}
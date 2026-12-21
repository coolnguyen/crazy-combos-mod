/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

























import {
    clamp,
    TAU
} from '../shared.js';
import {
    PALETTE,
    teamColor,
    teamRGB,
    renderFxBack,
    renderFxFront,
    renderFxNumbers,
} from './fx.js';
import {
    updateStickman,
    drawStickman,
    updateRagdolls,
    drawRagdolls,
} from './stickman.js';
import {
    resolveWear
} from '../game/wearables.js';
import {
    loadoutFor,
    roomColours
} from '../game/cosmetics.js';
import {
    getSlabTheme,
    slabPatterns
} from './slabtex.js';
import {
    bulletVisualR,
    bulletHeat
} from '../combat/bullet.js';
import {
    drawGunAids,
    drawGunAidsOver
} from './gunaids.js';
import {
    drawGadgets
} from './gadgetfx.js';
import {
    dashCooldown
} from '../core/player.js';
import {
    PHOENIX_HIDE
} from '../combat/status.js';
import {
    drawEntities,
    drawBeacon
} from '../game/entities.js';
import {
    renderUI
} from '../game/hud.js';
import {
    renderCoach
} from '../game/tutorial.js';
import {
    renderSpeech
} from '../game/caption.js';
import {
    renderPad
} from '../game/padnav.js';
import {
    qOf
} from './quality.js';
import {
    drawBackCached,
    releaseBackCache
} from './backcache.js';
import {
    arenaLayers,
    releaseArena
} from './arenaview.js';
import {
    currentLang
} from '../i18n.js';


const SLAB_R = 5;
const SLAB_LIP = 5;
const SQUASH_OMEGA = 26;
const SQUASH_ZETA = 0.42;
const SQUASH_MAX = 0.55;
const HP_LAG = 9;
const GHOST_LAG = 2.4;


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

function hash01(seed, k) {
    let h = (seed ^ Math.imul(k, 0x9e3779b1)) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.arcTo(x + w, y, x + w, y + rr, rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
    ctx.lineTo(x + rr, y + h);
    ctx.arcTo(x, y + h, x, y + h - rr, rr);
    ctx.lineTo(x, y + rr);
    ctx.arcTo(x, y, x + rr, y, rr);
    ctx.closePath();
}











const _cull = {
    on: false,
    x0: 0,
    y0: 0,
    x1: 0,
    y1: 0
};
const CULL_MARGIN = 48;

function updateCull(game, cam) {


    game.cull = _cull;
    const z = cam && cam.zoomEff;
    if (!cam || !z || !isFinite(z) || z <= 0.01) {
        _cull.on = false;
        return;
    }
    const view = game.view || {
        w: 1920,
        h: 1080
    };
    const hw = view.w * 0.5,
        hh = view.h * 0.5;
    const sx = cam.shakeX || 0,
        sy = cam.shakeY || 0;
    _cull.x0 = cam.x - (hw + sx) / z - CULL_MARGIN;
    _cull.x1 = cam.x + (hw - sx) / z + CULL_MARGIN;
    _cull.y0 = cam.y - (hh + sy) / z - CULL_MARGIN;
    _cull.y1 = cam.y + (hh - sy) / z + CULL_MARGIN;
    _cull.on = true;
}


function inView(x, y, w, h) {
    if (!_cull.on) return true;
    return x + w >= _cull.x0 && x <= _cull.x1 && y + h >= _cull.y0 && y <= _cull.y1;
}

function pointInView(x, y, pad) {
    if (!_cull.on) return true;
    return x + pad >= _cull.x0 && x - pad <= _cull.x1 && y + pad >= _cull.y0 && y - pad <= _cull.y1;
}









function entitiesInView(game) {
    if (!_cull.on) return true;


    const m = game.map;
    if (m && ((m.lasers && m.lasers.length) || (m.movers && m.movers.length) ||
            (m.panels && m.panels.length) || (m.bouncePads && m.bouncePads.length))) return true;
    const ent = game.entities;
    if (!ent) return true;
    const cannons = ent.cannons;
    if (cannons) {

        for (let i = 0; i < cannons.length; i++) {
            const c = cannons[i];
            if (c && pointInView(c.x, c.y, 130)) return true;
        }
    }


    const stims = ent.stims;
    if (stims) {
        for (let i = 0; i < stims.length; i++) {
            const s = stims[i];
            if (s && pointInView(s.x, s.y, 300)) return true;
        }
    }
    const ps = game.players;
    if (ps) {
        for (let i = 0; i < ps.length; i++) {
            const p = ps[i];
            if (p && p.stimAnimT > 0 && pointInView(p.x, p.y, 200)) return true;
        }
    }
    const balls = ent.balls;
    if (balls) {
        for (let i = 0; i < balls.length; i++) {
            const b = balls[i];
            if (b && b.active && pointInView(b.x, b.y, 60)) return true;
        }
    }
    const efx = ent.fx;
    if (efx) {
        for (let i = 0; i < efx.length; i++) {
            const f = efx[i];
            if (f && f.active && pointInView(f.x, f.y, 320)) return true;
        }
    }
    return false;
}




const _playerCss = new Map();

function playerLayers(rgb) {
    let c = _playerCss.get(rgb);
    if (c === undefined) {
        c = {
            shield: `rgba(${rgb},0.45)`,
            flat: `rgb(${rgb})`,
            sweep: `rgba(${rgb},0.95)`,
        };
        _playerCss.set(rgb, c);
    }
    return c;
}


function bgGradient(ctx, w, h) {
    if (!ctx.__brBg || ctx.__brBgW !== w || ctx.__brBgH !== h) {
        const g = ctx.createRadialGradient(w * 0.5, h * 0.44, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.66);
        g.addColorStop(0, PALETTE.bgInner);
        g.addColorStop(0.55, '#101016');
        g.addColorStop(1, PALETTE.bgOuter);
        ctx.__brBg = g;
        ctx.__brBgW = w;
        ctx.__brBgH = h;
    }
    return ctx.__brBg;
}


export function render(game, ctx) {
    const view = game.view || {
        w: 1920,
        h: 1080
    };
    const cam = game.camera;
    const pk = game.pixelScale || 1;





    if (game.state === 'menu') {
        updateOcclusion(game);
        releaseArena();
        renderUIPass(game, ctx, pk);
        return;
    }


    updateCull(game, cam);



    updateOcclusion(game);
    const occl = game.occl;
    const map = game.map;




    const q = qOf(game);
    _paintGame = game;


    const arena = arenaLayers(game, ctx.canvas, ARENA_PAINT, currentLang());

    _slabsInCache = !arena && slabsStill(game, map, q);
    let cached = false;
    if (arena) {
        releaseBackCache();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(arena.back, 0, 0);
        ctx.setTransform(pk, 0, 0, pk, 0, 0);
        if (cam && cam.applyTransform) cam.applyTransform(ctx);
    } else if (q.backEvery > 1 && drawBackCached(game, ctx, cam, q, paintBackPadded, _slabsInCache ? 1 : 0)) {
        cached = true;
        ctx.setTransform(pk, 0, 0, pk, 0, 0);
        if (cam && cam.applyTransform) cam.applyTransform(ctx);
    } else {
        if (q.backEvery <= 1) releaseBackCache();
        paintBack(game, ctx, cam, map, view, pk, 0, 0, 0, 0);
    }


    if (game.fx) renderFxBack(game.fx, ctx, game);




    if (!arena && !(cached && _slabsInCache)) paintSlabs(game, ctx, map);


    drawZonesBack(game, ctx);


    if (entitiesInView(game)) drawEntities(ctx, game);


    updateRagdolls(game);
    drawRagdolls(game, ctx);


    drawBullets(game, ctx);

    if (!(occl && occl.active)) drawTracers(game, ctx);


    drawRopes(game, ctx);


    const players = game.players || [];
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p) continue;
        if (occl && occl.active && !occl.playerVisible[i]) {

            updateStickman(p, game);
            p.rMuzzleX = undefined;
            p.rMuzzleY = undefined;
            continue;
        }
        drawPlayer(p, game, ctx);
    }


    try {
        drawGunAids(game, ctx);
    } catch (e) {}


    try {
        drawGadgets(game, ctx);
    } catch (e) {}


    drawZonesFront(game, ctx);


    if (map && map.drawFront) {
        try {
            map.drawFront(ctx, game, map);
        } catch (e) {}
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    }


    drawEdgeVeil(game, ctx);


    if (game.fx) renderFxFront(game.fx, ctx, game);



    if (occl && occl.active) drawOcclusionMask(game, ctx, cam);



    try {
        drawGunAidsOver(game, ctx);
    } catch (e) {}
    if (occl && occl.active) drawTracers(game, ctx);


    drawBeacon(ctx, game);



    drawMarked(ctx, game);


    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p) continue;
        if (occl && occl.active && !occl.playerVisible[i]) continue;
        drawFighterHud(p, game, ctx);
    }




    if (game.fx) renderFxNumbers(game.fx, ctx, game);

    if (cam && cam.restore) cam.restore(ctx);




    ctx.setTransform(pk, 0, 0, pk, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    drawStimScreen(game, ctx, view.w, view.h);
    drawPoisonScreen(game, ctx, view.w, view.h);


    renderUIPass(game, ctx, pk);
}









function paintBack(game, c, cam, map, view, a, e, f, padX, padY) {
    c.setTransform(a, 0, 0, a, e, f);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    if (!backCoversView(map)) {
        c.fillStyle = bgGradient(c, view.w, view.h);
        c.fillRect(-padX, -padY, view.w + 2 * padX, view.h + 2 * padY);
    }
    if (cam && cam.applyTransform) cam.applyTransform(c);
    if (map && map.drawBack) {
        try {
            map.drawBack(c, game, map);
        } catch (e2) {}
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
    }
}



let _paintGame = null;

function paintBackPadded(c, a, e, f, padX, padY) {
    const game = _paintGame;
    const z = (game.camera && game.camera.zoomEff) || 1;
    const x0 = _cull.x0,
        y0 = _cull.y0,
        x1 = _cull.x1,
        y1 = _cull.y1;
    if (_cull.on) {
        _cull.x0 -= padX / z;
        _cull.x1 += padX / z;
        _cull.y0 -= padY / z;
        _cull.y1 += padY / z;
    }
    try {
        paintBack(game, c, game.camera, game.map, game.view || {
            w: 1920,
            h: 1080
        }, a, e, f, padX, padY);
        if (_slabsInCache) paintSlabs(game, c, game.map);
    } finally {
        _cull.x0 = x0;
        _cull.y0 = y0;
        _cull.x1 = x1;
        _cull.y1 = y1;
    }
}






let _slabsInCache = false;

function slabsStill(game, map, q) {
    return !!(q.slabsInBack && map && map.ready && !map.hasTimedMechanics && !map.occlusion &&
        !(game.occl && game.occl.active));
}


function paintSlabs(game, c, map) {
    if (map && map.drawSlabs) {
        try {
            map.drawSlabs(c, game, map);
        } catch (e) {
            drawSlabs(game, c);
        }
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
    } else drawSlabs(game, c);
}



const ARENA_PAINT = {
    back(c) {
        const game = _paintGame,
            cam = game.camera;
        paintBack(game, c, cam, game.map, game.view || {
            w: 1920,
            h: 1080
        }, game.pixelScale || 1, 0, 0, 0, 0);
        if (cam && cam.restore) cam.restore(c);
    },
    slabs(c) {
        const game = _paintGame,
            cam = game.camera;
        c.setTransform(game.pixelScale || 1, 0, 0, game.pixelScale || 1, 0, 0);
        if (cam && cam.applyTransform) cam.applyTransform(c);
        paintSlabs(game, c, game.map);
        if (cam && cam.restore) cam.restore(c);
    },
};





function renderUIPass(game, ctx, pk) {
    const over = game.res && game.res.uiTarget ? game.res.uiTarget(game.state) : null;
    const target = over || ctx;
    if (!over) {
        ctx.setTransform(pk, 0, 0, pk, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    }
    renderUI(game, target);



    try {
        renderCoach(game, target);
    } catch (e) {}
    try {
        renderSpeech(game, target);
    } catch (e) {}

    try {
        renderPad(game, target);
    } catch (e) {}
}





function backCoversView(map) {
    if (!map || !map.opaqueBack || !map.world || !_cull.on) return false;
    return _cull.x0 >= 0 && _cull.y0 >= 0 && _cull.x1 <= map.world.w && _cull.y1 <= map.world.h;
}





function localSeat(game) {
    const net = game.net;
    if (game.online && net && typeof net.slot === 'number') return net.slot | 0;
    return 0;
}











let _stimGrad = null,
    _stimGradW = 0,
    _stimGradH = 0;

function stimRimGradient(ctx, W, H) {
    if (_stimGrad && _stimGradW === W && _stimGradH === H) return _stimGrad;
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.30,
        W / 2, H / 2, Math.hypot(W, H) * 0.56);
    g.addColorStop(0, 'rgba(96,236,150,0)');
    g.addColorStop(0.55, 'rgba(96,236,150,0.16)');
    g.addColorStop(1, 'rgba(120,255,180,0.46)');
    _stimGrad = g;
    _stimGradW = W;
    _stimGradH = H;
    return g;
}

function drawStimScreen(game, ctx, W, H) {
    const p = (game.players || [])[localSeat(game)];
    if (!p || p.dead || p.hidden || !(p.stimAnimT > 0)) return;
    const k = clamp(p.stimK || 0, 0, 1);

    const env = Math.min(1, k / 0.22) * (1 - clamp((k - 0.78) / 0.22, 0, 1));
    if (env <= 0.004) return;


    const n = clamp((p.stimN | 0) / 3, 0, 1);
    const since = (k * 4) % 1;
    const kick = Math.exp(-since * 5.5) * 0.5;
    const a = clamp(env * (0.40 + 0.45 * n + kick), 0, 1);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a;
    ctx.fillStyle = stimRimGradient(ctx, W, H);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
}







let _poisonGrad = null,
    _poisonGradW = 0,
    _poisonGradH = 0;

function poisonRimGradient(ctx, W, H) {
    if (_poisonGrad && _poisonGradW === W && _poisonGradH === H) return _poisonGrad;
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.34,
        W / 2, H / 2, Math.hypot(W, H) * 0.56);
    g.addColorStop(0, 'rgba(110,200,40,0)');
    g.addColorStop(0.6, 'rgba(110,200,40,0.14)');
    g.addColorStop(1, 'rgba(140,230,50,0.5)');
    _poisonGrad = g;
    _poisonGradW = W;
    _poisonGradH = H;
    return g;
}

function poisonTicking(p) {
    const q = p.dots;
    if (!q) return false;
    for (let i = 0; i < q.length; i++)
        if (q[i].left > 0) return true;
    return false;
}

function drawPoisonScreen(game, ctx, W, H) {
    const p = (game.players || [])[localSeat(game)];
    if (!p) return;
    const rdt = clamp((game.time && game.time.realDt) || 0, 0, 0.05);
    const on = !p.dead && !p.hidden && poisonTicking(p);

    const want = on ? 1 : 0;
    const cur = p.rPoisonRim || 0;
    p.rPoisonRim = cur + (want - cur) * clamp(rdt * (on ? 10 : 3), 0, 1);
    if (p.rPoisonKick > 0) p.rPoisonKick = Math.max(0, p.rPoisonKick - rdt * 4);
    const a = clamp(p.rPoisonRim * (0.45 + 0.55 * (p.rPoisonKick || 0)), 0, 1);
    if (a <= 0.004) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = poisonRimGradient(ctx, W, H);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
}

















const VEIL_RAMP = 320;

const VEIL_STOPS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 1].map((t) => [t, 1 - Math.pow(1 - t, 2.4)]);
const VEIL_RGB = '10,10,14';
const VEIL_SOLID = `rgb(${VEIL_RGB})`;
const _veil = {
    key: '',
    ctx: null,
    g: null
};

function veilGrad(g) {
    for (const [t, a] of VEIL_STOPS) g.addColorStop(t, `rgba(${VEIL_RGB},${a.toFixed(3)})`);
    return g;
}




function veilGrads(ctx, X0, Y0, X1, Y1, R) {
    const key = `${X0},${Y0},${X1},${Y1},${R}`;
    if (_veil.ctx === ctx && _veil.key === key) return _veil.g;
    _veil.ctx = ctx;
    _veil.key = key;
    _veil.g = {
        l: veilGrad(ctx.createLinearGradient(X0, 0, X0 - R, 0)),
        r: veilGrad(ctx.createLinearGradient(X1, 0, X1 + R, 0)),
        t: veilGrad(ctx.createLinearGradient(0, Y0, 0, Y0 - R)),
        b: veilGrad(ctx.createLinearGradient(0, Y1, 0, Y1 + R)),

        tl: veilGrad(ctx.createRadialGradient(X0, Y0, 0, X0, Y0, R)),
        tr: veilGrad(ctx.createRadialGradient(X1, Y0, 0, X1, Y0, R)),
        bl: veilGrad(ctx.createRadialGradient(X0, Y1, 0, X0, Y1, R)),
        br: veilGrad(ctx.createRadialGradient(X1, Y1, 0, X1, Y1, R)),
    };
    return _veil.g;
}


function veilRect(ctx, style, x0, y0, x1, y1, cw, ch) {
    const a = Math.max(0, x0),
        b = Math.max(0, y0),
        c = Math.min(cw, x1),
        d = Math.min(ch, y1);
    if (c <= a || d <= b) return;
    ctx.fillStyle = style;
    ctx.fillRect(a, b, c - a, d - b);
}


export function drawEdgeVeil(game, ctx) {
    const world = game.map && game.map.world;
    if (!world || !(world.w > 0 && world.h > 0)) return;

    if (_cull.on && _cull.x0 >= 0 && _cull.y0 >= 0 && _cull.x1 <= world.w && _cull.y1 <= world.h) return;
    const cv = ctx.canvas;
    if (!cv || typeof ctx.getTransform !== 'function') return;
    const m = ctx.getTransform();

    if (!m || Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6 || !(m.a > 0) || !(m.d > 0)) return;
    const cw = cv.width,
        ch = cv.height;
    const X0 = Math.round(m.e),
        Y0 = Math.round(m.f);
    const X1 = Math.round(m.a * world.w + m.e),
        Y1 = Math.round(m.d * world.h + m.f);
    const R = Math.max(1, Math.round(VEIL_RAMP * m.a));
    const g = veilGrads(ctx, X0, Y0, X1, Y1, R);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    veilRect(ctx, g.l, X0 - R, Y0, X0, Y1, cw, ch);
    veilRect(ctx, g.r, X1, Y0, X1 + R, Y1, cw, ch);
    veilRect(ctx, g.t, X0, Y0 - R, X1, Y0, cw, ch);
    veilRect(ctx, g.b, X0, Y1, X1, Y1 + R, cw, ch);
    veilRect(ctx, g.tl, X0 - R, Y0 - R, X0, Y0, cw, ch);
    veilRect(ctx, g.tr, X1, Y0 - R, X1 + R, Y0, cw, ch);
    veilRect(ctx, g.bl, X0 - R, Y1, X0, Y1 + R, cw, ch);
    veilRect(ctx, g.br, X1, Y1, X1 + R, Y1 + R, cw, ch);

    veilRect(ctx, VEIL_SOLID, 0, 0, cw, Y0 - R, cw, ch);
    veilRect(ctx, VEIL_SOLID, 0, Y1 + R, cw, ch, cw, ch);
    veilRect(ctx, VEIL_SOLID, 0, Y0 - R, X0 - R, Y1 + R, cw, ch);
    veilRect(ctx, VEIL_SOLID, X1 + R, Y0 - R, cw, Y1 + R, cw, ch);
    ctx.setTransform(m);
}


function drawZonesBack(game, ctx) {
    const zones = game.map && game.map.zones;
    if (!zones || !zones.length) return;
    const t = (game.time && game.time.elapsed) || 0;
    for (const z of zones) {
        if (z.draw === false) continue;
        if (!inView(z.x - 20, z.y - 60, z.w + 40, z.h + 60)) continue;
        if (z.type === 'water') {
            ctx.fillStyle = 'rgba(70,150,220,0.30)';
            ctx.fillRect(z.x, z.y, z.w, z.h);
            ctx.fillStyle = 'rgba(120,200,255,0.16)';
            ctx.fillRect(z.x, z.y, z.w, Math.min(14, z.h));
        } else if (z.type === 'lava') {
            const pulse = 0.82 + Math.sin(t * 2.1) * 0.10;
            ctx.fillStyle = `rgba(255,92,30,${0.55 * pulse})`;
            ctx.fillRect(z.x, z.y, z.w, z.h);
            ctx.fillStyle = `rgba(255,190,80,${0.30 * pulse})`;
            ctx.fillRect(z.x, z.y, z.w, Math.min(12, z.h));

            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = `rgba(255,120,40,${0.10 * pulse})`;
            ctx.fillRect(z.x - 20, z.y - 60, z.w + 40, 60);
            ctx.globalCompositeOperation = 'source-over';
        }
    }
}

function drawZonesFront(game, ctx) {
    const zones = game.map && game.map.zones;
    if (!zones || !zones.length) return;
    for (const z of zones) {
        if (z.type !== 'water' || z.draw === false) continue;
        if (!inView(z.x, z.y - 4, z.w, z.h + 4)) continue;

        ctx.fillStyle = 'rgba(70,150,220,0.16)';
        ctx.fillRect(z.x, z.y, z.w, z.h);

        ctx.strokeStyle = 'rgba(190,230,255,0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(z.x, z.y);
        ctx.lineTo(z.x + z.w, z.y);
        ctx.stroke();
    }
}








function drawSlabs(game, ctx) {
    const map = game.map;
    const slabs = map && map.slabs;
    if (!slabs) return;
    const theme = getSlabTheme(map);
    const pat = slabPatterns(ctx, theme);
    const edgeH = pat && pat.edge ? pat.edgeH : 0;
    for (let i = 0; i < slabs.length; i++) {
        const s = slabs[i];
        if (!s) continue;
        const x = s.x + (s.ox || 0);
        const y = s.y + (s.oy || 0);
        const w = s.w,
            h = s.h;
        const a = s.alpha === undefined ? 1 : s.alpha;
        if (a <= 0.003) continue;
        if (!inView(x, y, w, h + SLAB_LIP)) continue;
        ctx.globalAlpha = a;

        ctx.fillStyle = theme.shade;
        roundRectPath(ctx, x, y + SLAB_LIP, w, h, SLAB_R);
        ctx.fill();

        ctx.fillStyle = theme.base;
        roundRectPath(ctx, x, y, w, h, SLAB_R);
        ctx.fill();

        if (pat) {
            if (_patMatrix && patTransformable(pat)) {





                _patMatrix.e = x;
                _patMatrix.f = y;
                const eh = pat.edge ? Math.min(edgeH, h * 0.55) : 0;
                const rr = Math.min(SLAB_R, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
                if (pat.body) {
                    pat.body.setTransform(_patMatrix);
                    ctx.fillStyle = pat.body;
                    ctx.fill();
                }
                if (pat.edge) {
                    pat.edge.setTransform(_patMatrix);
                    ctx.fillStyle = pat.edge;
                    if (eh >= rr && eh <= h - rr) {
                        topBandPath(ctx, x, y, w, eh, rr);
                        ctx.fill();
                    } else {
                        ctx.save();
                        roundRectPath(ctx, x, y, w, h, SLAB_R);
                        ctx.clip();
                        ctx.fillRect(x, y, w, eh);
                        ctx.restore();
                    }
                }
            } else {
                ctx.save();
                roundRectPath(ctx, x, y, w, h, SLAB_R);
                ctx.clip();
                ctx.translate(x, y);
                if (pat.body) {
                    ctx.fillStyle = pat.body;
                    ctx.fillRect(0, 0, w, h);
                }
                if (pat.edge) {
                    ctx.fillStyle = pat.edge;
                    ctx.fillRect(0, 0, w, Math.min(edgeH, h * 0.55));
                }
                ctx.restore();
            }
        }
    }
    ctx.globalAlpha = 1;
}


const _patMatrix = typeof DOMMatrix === 'function' ? new DOMMatrix() : null;

function patTransformable(pat) {
    return (!pat.body || typeof pat.body.setTransform === 'function') &&
        (!pat.edge || typeof pat.edge.setTransform === 'function');
}



function topBandPath(ctx, x, y, w, eh, rr) {
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.arcTo(x + w, y, x + w, y + rr, rr);
    ctx.lineTo(x + w, y + eh);
    ctx.lineTo(x, y + eh);
    ctx.lineTo(x, y + rr);
    ctx.arcTo(x, y, x + rr, y, rr);
    ctx.closePath();
}









const HEAT_LEVELS = 8;
const _bulletCss = new Map();

function bulletLayers(rgb, heat) {
    let c = _bulletCss.get(rgb);
    if (c === undefined) {
        c = [];
        for (let l = 0; l <= HEAT_LEVELS; l++) {
            const h = l / HEAT_LEVELS;
            c.push([
                `rgba(${rgb},${(0.10 + 0.10 * h).toFixed(3)})`,
                `rgba(${rgb},${(0.20 + 0.18 * h).toFixed(3)})`,
                `rgba(${rgb},0.95)`,
                `rgba(255,255,255,${(0.92 + 0.08 * h).toFixed(3)})`,
            ]);
        }
        _bulletCss.set(rgb, c);
    }
    return c[Math.round(heat * HEAT_LEVELS)];
}









const HALO_MAX_EXTRA = 64;







const STREAK_T = 0.035;
const STREAK_MAX = 900;







const TRACE_T = 0.4;
const _trails = new WeakMap();
let _traceClock = 0;

function drawTracers(game, ctx) {
    const bullets = game.bullets;
    _traceClock += clamp((game.time && game.time.realDt) || 0, 0, 0.1);
    if (!bullets || !bullets.length) return;
    const me = game.online && game.net && game.net.playing ? (game.net.slot | 0) : 0;
    const now = _traceClock;
    const q = qOf(game);
    let begun = false;
    for (let i = 0; i < bullets.length; i++) {
        const b = bullets[i];
        if (!b || b.dead || !b.tracer) continue;
        let tr = _trails.get(b);
        if (!tr) {
            tr = [];
            _trails.set(b, tr);
        }
        tr.push(b.x, b.y, now);
        let cut = 0;
        while (cut < tr.length - 3 && now - tr[cut + 2] > TRACE_T) cut += 3;
        if (cut) tr.splice(0, cut);
        const oi = typeof b.owner === 'number' ? b.owner : ((b.owner && b.owner.index) || 0);
        if (b.stealth > 0 && (b.age || 0) < b.stealth && oi !== me) continue;
        if (tr.length < 6) continue;
        if (!begun) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            begun = true;
        }
        const rgb = teamRGB(oi);
        const r = Math.max(2.5, bulletVisualR(b) * 0.5);

        const n = tr.length / 3;
        const NB = q.tracerBands;
        for (let band = 0; band < NB; band++) {
            const i0 = Math.floor((band / NB) * (n - 1)),
                i1 = Math.floor(((band + 1) / NB) * (n - 1));
            if (i1 <= i0) continue;
            const k = (band + 1) / NB;
            ctx.beginPath();
            ctx.moveTo(tr[i0 * 3], tr[i0 * 3 + 1]);
            for (let j = i0 + 1; j <= i1; j++) ctx.lineTo(tr[j * 3], tr[j * 3 + 1]);
            ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.16 * k).toFixed(3) + ')';
            ctx.lineWidth = r * (1.6 + 2.2 * k);
            ctx.stroke();
            if (!q.tracerCore) continue;
            ctx.strokeStyle = 'rgba(255,246,228,' + (0.55 * k).toFixed(3) + ')';
            ctx.lineWidth = Math.max(1.2, r * 0.55 * k + 0.6);
            ctx.stroke();
        }

        ctx.fillStyle = 'rgba(' + rgb + ',0.5)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, r * 1.9, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,248,236,0.95)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, r * 0.9, 0, TAU);
        ctx.fill();
    }
    if (begun) ctx.restore();
}

function drawBullets(game, ctx) {
    const bullets = game.bullets;
    if (!bullets || !bullets.length) return;
    const occl = game.occl && game.occl.active ? game.occl : null;
    ctx.globalCompositeOperation = 'lighter';
    const q = qOf(game);
    const wide = bullets.length <= q.haloMax;


    const me = game.online && game.net && game.net.playing ? (game.net.slot | 0) : 0;
    let ghost = false;
    for (let i = 0; i < bullets.length; i++) {
        const b = bullets[i];
        if (!b || b.dead) continue;
        if (b.stealth > 0 && (b.age || 0) < b.stealth) {
            const own = (typeof b.owner === 'number' ? b.owner : (b.owner && b.owner.index)) === me;
            if (!own) continue;
            if (!ghost) {
                ctx.globalAlpha = 0.3;
                ghost = true;
            }
        } else if (ghost) {
            ctx.globalAlpha = 1;
            ghost = false;
        }
        const heat = bulletHeat(b);
        const s = Math.max(3, bulletVisualR(b) * 0.5);
        const core = s * 1.05;
        const halo = Math.min(s * (3.0 + 1.4 * heat), core + HALO_MAX_EXTRA);
        if (!pointInView(b.x, b.y, halo + 4)) continue;
        if (occl && !occl.isVisible(b.x, b.y)) continue;
        const oi = typeof b.owner === 'number' ? b.owner : ((b.owner && b.owner.index) || 0);
        const lay = bulletLayers(teamRGB(oi), heat);
        if (!(b.freezeT > 0)) {
            const sp = Math.hypot(b.vx, b.vy);
            const len = Math.min(sp * (b.sim || 1) * STREAK_T, STREAK_MAX, b.sinceTurn || 0);
            if (len > core * 1.5) {
                const ux = b.vx / sp,
                    uy = b.vy / sp;
                const tx = b.x - ux * len,
                    ty = b.y - uy * len;
                ctx.fillStyle = lay[1];
                ctx.beginPath();
                ctx.moveTo(tx, ty);
                ctx.lineTo(b.x - uy * core, b.y + ux * core);
                ctx.lineTo(b.x + uy * core, b.y - ux * core);
                ctx.closePath();
                ctx.fill();
                const w = core * 0.45,
                    mx = b.x - ux * len * 0.55,
                    my = b.y - uy * len * 0.55;
                ctx.fillStyle = lay[2];
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.lineTo(b.x - uy * w, b.y + ux * w);
                ctx.lineTo(b.x + uy * w, b.y - ux * w);
                ctx.closePath();
                ctx.fill();
            }
        }

        if (wide) {
            ctx.fillStyle = lay[0];
            ctx.beginPath();
            ctx.arc(b.x, b.y, halo, 0, TAU);
            ctx.fill();
        }
        if (q.glowMid) {
            ctx.fillStyle = lay[1];
            ctx.beginPath();
            ctx.arc(b.x, b.y, Math.min(s * (1.9 + 0.5 * heat), core + HALO_MAX_EXTRA * 0.5), 0, TAU);
            ctx.fill();
        }
        ctx.fillStyle = lay[2];
        ctx.beginPath();
        ctx.arc(b.x, b.y, core, 0, TAU);
        ctx.fill();
        if (b.lockN > 0) {


            const sp = Math.hypot(b.vx, b.vy);
            if (sp > 1) {
                const ux = b.vx / sp,
                    uy = b.vy / sp;
                const w = s * 0.62;
                ctx.fillStyle = 'rgba(255,208,96,0.9)';
                ctx.beginPath();
                ctx.moveTo(b.x + ux * s * 1.6, b.y + uy * s * 1.6);
                ctx.lineTo(b.x - uy * w, b.y + ux * w);
                ctx.lineTo(b.x - ux * s * 4.2, b.y - uy * s * 4.2);
                ctx.lineTo(b.x + uy * w, b.y - ux * w);
                ctx.closePath();
                ctx.fill();
            }
        }
        ctx.fillStyle = lay[3];
        ctx.beginPath();
        ctx.arc(b.x, b.y, s * (0.45 + 0.25 * heat), 0, TAU);
        ctx.fill();

        if (b.kc > 0) {
            ctx.strokeStyle = 'rgba(110,235,255,0.9)';
            ctx.lineWidth = 1.5 + b.kc;
            ctx.beginPath();
            ctx.arc(b.x, b.y, core * 1.7 + 2, 0, TAU);
            ctx.stroke();
        }
    }
    if (ghost) ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}





const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);

function ensureRenderState(p) {
    p.faceSeed = num(p.faceSeed, (1337 + p.index * 7919) >>> 0);


    p.rSquash = num(p.rSquash, 0);
    p.rSquashV = num(p.rSquashV, 0);
    p.rHpShown = num(p.rHpShown, 1);
    p.rHpGhost = num(p.rHpGhost, 1);
    p.rFlashT = num(p.rFlashT, 0);
    p.rSquashImpulse = num(p.rSquashImpulse, 0);
    if (p.rBlink === undefined) p.rBlink = 1 + hash01(p.faceSeed, 12) * 3;
}


function drawPlayer(p, game, ctx) {
    ensureRenderState(p);

    const rdt = clamp((game.time && game.time.realDt) || 0, 0, 1 / 20);
    const r = p.radius || 54;
    const rgb = teamRGB(p.index);


    if (p.rSquashImpulse) {
        p.rSquashV += p.rSquashImpulse * 34;
        p.rSquashImpulse = 0;
    }
    springScalar(p, 'rSquash', 'rSquashV', 0, SQUASH_OMEGA, SQUASH_ZETA, rdt);
    p.rSquash = clamp(p.rSquash, -0.34, SQUASH_MAX);
    p.squash = p.rSquash;
    p.squashV = p.rSquashV;
    if (p.rFlashT > 0) p.rFlashT = Math.max(0, p.rFlashT - rdt);
    p.rBlink -= rdt;
    if (p.rBlink < -0.11) p.rBlink = 2 + hash01(p.faceSeed, (Math.random() * 1e6) | 0) * 3.2;

    const hpFrac = clamp((p.hp || 0) / Math.max(1, p.maxHp || 100), 0, 1);
    p.rHpShown += (hpFrac - p.rHpShown) * clamp(rdt * HP_LAG, 0, 1);
    if (p.rHpGhost < p.rHpShown) p.rHpGhost = p.rHpShown;
    else p.rHpGhost += (p.rHpShown - p.rHpGhost) * clamp(rdt * GHOST_LAG, 0, 1);


    p.rWear = resolveWear(loadoutFor(game, p.index));
    p.rWearT = (p.rWearT || 0) + rdt;



    const meta = game.online && game.net && game.net.matchMeta;
    p.rSkinOff = !!(meta && meta.mode === 'teams') || roomColours(game);


    updateStickman(p, game);


    if (p.dead) {
        p.rMuzzleX = undefined;
        p.rMuzzleY = undefined;
        return;
    }

    if (p.hidden) {
        p.rMuzzleX = undefined;
        p.rMuzzleY = undefined;
        drawRevive(ctx, p, r, rgb);
        return;
    }

    drawStickman(p, game, ctx);


    drawShield(ctx, p, r, rgb);
}





function drawRevive(ctx, p, r, rgb) {
    const t = clamp(1 - (p.phoenixT || 0) / PHOENIX_HIDE, 0, 1);
    const pulse = 0.5 + 0.5 * Math.sin((p.rWearT || 0) * 8);
    const core = r * (0.22 + 0.2 * t + 0.05 * pulse);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255,170,60,${(0.3 + 0.15 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, core * 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(${rgb},${(0.6 + 0.3 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, core, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    const rr = r * 1.1;
    ctx.lineWidth = Math.max(2, r * 0.07);
    ctx.strokeStyle = `rgba(${rgb},0.28)`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, rr, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,130,0.95)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, rr, -Math.PI / 2, -Math.PI / 2 + TAU * t);
    ctx.stroke();
}

function drawShield(ctx, p, r, rgb) {
    const b = p.block;
    if (!b) return;
    const lay = playerLayers(rgb);
    if (b.active) {
        const rr = r * 1.24;
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = lay.shield;
        ctx.lineWidth = Math.max(3, r * 0.13);
        ctx.beginPath();
        ctx.arc(p.x, p.y, rr, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = Math.max(1.5, r * 0.045);
        ctx.beginPath();
        ctx.arc(p.x, p.y, rr, 0, TAU);
        ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
        return;
    }
    const cdMax = (p.stats && p.stats.blockCooldown) || 4;
    const cd = b.cooldownT || 0;
    if (cd > 0.001 && cdMax > 0.001) {
        const t = clamp(1 - cd / cdMax, 0, 1);
        ctx.globalAlpha = 0.2;
        ctx.strokeStyle = lay.flat;
        ctx.lineWidth = Math.max(1.5, r * 0.035);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 1.24, -Math.PI * 0.5, -Math.PI * 0.5 + TAU * t);
        ctx.stroke();
        ctx.globalAlpha = 1;
    }
}






function drawRopes(game, ctx) {
    const players = game.players || [];
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        const h = p && p.hook;
        if (!h || p.dead || p.hidden) continue;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(6,6,10,0.55)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(h.x, h.y);
        ctx.stroke();
        ctx.strokeStyle = teamColor(p.index);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(h.x, h.y);
        ctx.stroke();

        ctx.fillStyle = h.set ? teamColor(p.index) : 'rgba(228,229,236,0.9)';
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.set ? 7 : 5, 0, TAU);
        ctx.fill();
        if (h.set) {
            ctx.strokeStyle = 'rgba(255,255,255,0.8)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(h.x, h.y, 11, 0, TAU);
            ctx.stroke();
        }
        ctx.restore();
    }
}





const MARK_RGB = '226,64,54';

function drawMarked(ctx, game) {
    const players = game.players || [];
    const t = (game.time && game.time.elapsed) || 0;
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p || p.dead || p.hidden || !(p.stats && p.stats.marked)) continue;
        const r = (p.radius || 54) * 1.12;
        const a = 0.5 + 0.22 * Math.sin(t * 5);
        ctx.save();
        ctx.strokeStyle = 'rgba(' + MARK_RGB + ',' + a.toFixed(3) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, TAU);
        ctx.stroke();
        ctx.lineWidth = 2;
        for (let k = 0; k < 4; k++) {
            const ang = k * (TAU / 4) + t * 0.6;
            const c = Math.cos(ang),
                sn = Math.sin(ang);
            ctx.beginPath();
            ctx.moveTo(p.x + c * (r + 4), p.y + sn * (r + 4));
            ctx.lineTo(p.x + c * (r + 14), p.y + sn * (r + 14));
            ctx.stroke();
        }
        ctx.restore();
    }
}


function drawFighterHud(p, game, ctx) {
    if (p.dead || p.hidden) return;
    ensureRenderState(p);
    const cam = game.camera;
    const z = (cam && cam.zoomEff) || 1;
    const k = clamp(1 / z, 1, 1.5);

    const r = p.radius || 54;
    const col = teamColor(p.index);
    const rgb = teamRGB(p.index);

    const w = r * 1.9;
    const h = 7 * k;
    const x = p.x - w * 0.5;
    const y = p.y - r * 1.55 - 26 * k;


    ctx.fillStyle = 'rgba(8,8,12,0.78)';
    roundRectPath(ctx, x - 2, y - 2, w + 4, h + 4, (h + 4) * 0.5);
    ctx.fill();


    if (p.rHpGhost > p.rHpShown + 0.002) {
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        roundRectPath(ctx, x, y, Math.max(1, w * p.rHpGhost), h, h * 0.5);
        ctx.fill();
    }

    ctx.fillStyle = col;
    roundRectPath(ctx, x, y, Math.max(1, w * p.rHpShown), h, h * 0.5);
    ctx.fill();




    if (p.shieldHp > 0) {
        const sh = clamp(p.shieldHp / Math.max(1, p.maxHp || 100), 0, 1);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        roundRectPath(ctx, x, y, Math.max(1, w * sh), h, h * 0.5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = Math.max(1, 1.2 * k);
        roundRectPath(ctx, x - 1, y - 1, w + 2, h + 2, (h + 2) * 0.5);
        ctx.stroke();
    }


    const st = p.stats || {};
    const gun = p.gun || {};
    const maxAmmo = Math.max(1, Math.round(st.ammo || 3));
    const ammo = clamp(Math.round(gun.ammo === undefined ? maxAmmo : gun.ammo), 0, maxAmmo);
    const py = y + h + 6 * k;
    const ph = 4 * k;

    if (gun.unlimitedAmmo) {
        const scale = Math.min(k, w / 52);
        const half = (w - 34 * scale) / 2;
        ctx.save();
        ctx.fillStyle = col;
        for (const px of [x, x + w - half]) {
            roundRectPath(ctx, px, py, half, ph, ph * 0.5);
            ctx.fill();
        }
        // A stroked infinity mark stays legible when the camera zooms out.
        ctx.translate(p.x, py + ph / 2);
        ctx.scale(scale, scale);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(16, -19, 16, 19, 0, 0);
        ctx.bezierCurveTo(-16, -19, -16, 19, 0, 0);
        ctx.strokeStyle = 'rgba(8,8,12,0.85)';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();
    } else if (maxAmmo <= 10) {
        const gap = 3 * k;
        const pw = Math.max(3, (w - gap * (maxAmmo - 1)) / maxAmmo);
        for (let i = 0; i < maxAmmo; i++) {
            const px = x + i * (pw + gap);
            if (i < ammo) {
                ctx.fillStyle = col;
                ctx.globalAlpha = 1;
            } else {
                ctx.fillStyle = PALETTE.ui;
                ctx.globalAlpha = 0.18;
            }
            roundRectPath(ctx, px, py, pw, ph, ph * 0.5);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    } else {

        ctx.fillStyle = PALETTE.ui;
        ctx.globalAlpha = 0.18;
        roundRectPath(ctx, x, py, w, ph, ph * 0.5);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = col;
        roundRectPath(ctx, x, py, Math.max(2, w * (ammo / maxAmmo)), ph, ph * 0.5);
        ctx.fill();
    }





    const verbs = [];
    if (st.dash > 0) verbs.push([p.dashCd || 0, dashCooldown(p)]);
    if (st.grapple > 0) verbs.push([p.grappleCd || 0, 3]);
    if (st.slam > 0) verbs.push([p.slamCd || 0, 1.5]);
    if (verbs.length) {
        const vy = py + ph + 4 * k;
        const vh = 3 * k;
        const gap = 4 * k;
        const vw = (w - gap * (verbs.length - 1)) / verbs.length;
        for (let i = 0; i < verbs.length; i++) {
            const [cd, cdMax] = verbs[i];
            const ready = clamp(cdMax > 0 ? 1 - cd / cdMax : 1, 0, 1);
            const vx = x + i * (vw + gap);
            ctx.fillStyle = PALETTE.ui;
            ctx.globalAlpha = 0.18;
            roundRectPath(ctx, vx, vy, vw, vh, vh * 0.5);
            ctx.fill();
            ctx.globalAlpha = ready >= 1 ? 1 : 0.7;
            ctx.fillStyle = ready >= 1 ? 'rgba(255,255,255,0.9)' : col;
            roundRectPath(ctx, vx, vy, Math.max(1, vw * ready), vh, vh * 0.5);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }


    if (gun.reloading) {
        const rtime = Math.max(0.05, gun.reloadDur || st.reloadTime || 2);
        const t = clamp((gun.reloadT || 0) / rtime, 0, 1);
        const sx = x + w * t;
        const lay = playerLayers(rgb);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = lay.sweep;
        ctx.lineWidth = 2 * k;
        ctx.beginPath();
        ctx.moveTo(sx, py - 2 * k);
        ctx.lineTo(sx, py + ph + 2 * k);
        ctx.stroke();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = lay.flat;
        ctx.fillRect(x, py + ph * 0.35, Math.max(0, sx - x), ph * 0.3);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    }
}



















const OCCL_DARK = 0.94;
const OCCL_FILL = 'rgba(3,3,7,' + OCCL_DARK + ')';
const EYE_LIFT = 0.35;


const _rayPts = [];
let _rayCount = 0;
const _polys = [
    [],
    []
];
let _polyCount = 0;



const _eyes = [];
const _eyeIdx = [];
let _occSlabs = null;

function _isVisible(x, y) {
    const slabs = _occSlabs;
    if (!slabs) return true;
    for (let e = 0; e < _eyes.length; e += 2) {
        if (!_segBlocked(slabs, _eyes[e], _eyes[e + 1], x, y)) return true;
    }
    return false;
}

const _occlState = {
    active: false,
    playerVisible: [true, true],
    isVisible: _isVisible
};

function _pushRayPt(a, x, y) {
    let pt = _rayPts[_rayCount];
    if (!pt) {
        pt = {
            a: 0,
            x: 0,
            y: 0
        };
        _rayPts[_rayCount] = pt;
    }
    pt.a = a;
    pt.x = x;
    pt.y = y;
    _rayCount++;
}


function _rayBoxEntry(ox, oy, dx, dy, bx, by, bw, bh) {
    let tmin = 0,
        tmax = Infinity;
    if (Math.abs(dx) < 1e-9) {
        if (ox < bx || ox > bx + bw) return Infinity;
    } else {
        let t1 = (bx - ox) / dx,
            t2 = (bx + bw - ox) / dx;
        if (t1 > t2) {
            const tt = t1;
            t1 = t2;
            t2 = tt;
        }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return Infinity;
    }
    if (Math.abs(dy) < 1e-9) {
        if (oy < by || oy > by + bh) return Infinity;
    } else {
        let t1 = (by - oy) / dy,
            t2 = (by + bh - oy) / dy;
        if (t1 > t2) {
            const tt = t1;
            t1 = t2;
            t2 = tt;
        }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return Infinity;
    }
    return tmin > 0 ? tmin : Infinity;
}


function _segBlocked(slabs, x0, y0, x1, y1) {
    const dx = x1 - x0,
        dy = y1 - y0;
    for (let i = 0; i < slabs.length; i++) {
        const s = slabs[i];

        let tmin = 0,
            tmax = 1;
        if (Math.abs(dx) < 1e-9) {
            if (x0 < s.x || x0 > s.x + s.w) continue;
        } else {
            let t1 = (s.x - x0) / dx,
                t2 = (s.x + s.w - x0) / dx;
            if (t1 > t2) {
                const tt = t1;
                t1 = t2;
                t2 = tt;
            }
            if (t1 > tmin) tmin = t1;
            if (t2 < tmax) tmax = t2;
            if (tmin > tmax) continue;
        }
        if (Math.abs(dy) < 1e-9) {
            if (y0 < s.y || y0 > s.y + s.h) continue;
        } else {
            let t1 = (s.y - y0) / dy,
                t2 = (s.y + s.h - y0) / dy;
            if (t1 > t2) {
                const tt = t1;
                t1 = t2;
                t2 = tt;
            }
            if (t1 > tmin) tmin = t1;
            if (t2 < tmax) tmax = t2;
            if (tmin > tmax) continue;
        }
        if (tmin < 1 && tmax > 0) return true;
    }
    return false;
}


function _sift(arr, root, n) {
    const item = arr[root];
    const key = item.a;
    while (true) {
        let child = root * 2 + 1;
        if (child >= n) break;
        if (child + 1 < n && arr[child + 1].a > arr[child].a) child++;
        if (arr[child].a <= key) break;
        arr[root] = arr[child];
        root = child;
    }
    arr[root] = item;
}

function _heapSortByAngle(arr, n) {
    if (n < 2) return;
    for (let i = (n >> 1) - 1; i >= 0; i--) _sift(arr, i, n);
    for (let end = n - 1; end > 0; end--) {
        const tmp = arr[0];
        arr[0] = arr[end];
        arr[end] = tmp;
        _sift(arr, 0, end);
    }
}

function _castPoly(eyeX, eyeY, slabs, world, poly) {
    _rayCount = 0;
    const W = world.w,
        H = world.h;

    for (let i = -1; i < slabs.length; i++) {
        let cx0, cy0, cx1, cy1;
        if (i < 0) {
            cx0 = 0;
            cy0 = 0;
            cx1 = W;
            cy1 = H;
        } else {
            const s = slabs[i];
            cx0 = s.x;
            cy0 = s.y;
            cx1 = s.x + s.w;
            cy1 = s.y + s.h;
        }
        for (let c = 0; c < 4; c++) {
            const cx = c & 1 ? cx1 : cx0;
            const cy = c & 2 ? cy1 : cy0;
            const base = Math.atan2(cy - eyeY, cx - eyeX);
            for (let k = -1; k <= 1; k++) {
                const a = base + k * 8e-4;
                const dx = Math.cos(a),
                    dy = Math.sin(a);

                let tExit = Infinity;
                if (dx > 1e-9) tExit = Math.min(tExit, (W - eyeX) / dx);
                else if (dx < -1e-9) tExit = Math.min(tExit, (0 - eyeX) / dx);
                if (dy > 1e-9) tExit = Math.min(tExit, (H - eyeY) / dy);
                else if (dy < -1e-9) tExit = Math.min(tExit, (0 - eyeY) / dy);
                let t = tExit;
                for (let j = 0; j < slabs.length; j++) {
                    const s = slabs[j];
                    const e = _rayBoxEntry(eyeX, eyeY, dx, dy, s.x, s.y, s.w, s.h);
                    if (e < t) t = e;
                }
                if (!isFinite(t)) t = 0;
                _pushRayPt(a, eyeX + dx * t, eyeY + dy * t);
            }
        }
    }





    _heapSortByAngle(_rayPts, _rayCount);
    const n = _rayCount;
    poly.length = 0;
    for (let i = 0; i < n; i++) {
        poly.push(_rayPts[i].x, _rayPts[i].y);
    }
}


const _polyKey = [{
        slabs: null,
        sig: NaN,
        x: NaN,
        y: NaN
    },
    {
        slabs: null,
        sig: NaN,
        x: NaN,
        y: NaN
    },
];



let _slabSnap = new Float64Array(0);
let _slabRef = null;
let _slabVer = 0;

function _slabSig(slabs, world) {
    const n = slabs.length * 4 + 2;
    let changed = slabs !== _slabRef || _slabSnap.length !== n;
    if (changed) {
        _slabSnap = new Float64Array(n);
        _slabRef = slabs;
    }
    const snap = _slabSnap;
    if (snap[0] !== world.w || snap[1] !== world.h) {
        snap[0] = world.w;
        snap[1] = world.h;
        changed = true;
    }
    for (let i = 0, j = 2; i < slabs.length; i++, j += 4) {
        const s = slabs[i];
        if (snap[j] !== s.x || snap[j + 1] !== s.y || snap[j + 2] !== s.w || snap[j + 3] !== s.h) {
            snap[j] = s.x;
            snap[j + 1] = s.y;
            snap[j + 2] = s.w;
            snap[j + 3] = s.h;
            changed = true;
        }
    }
    if (changed) _slabVer++;
    return _slabVer;
}

function updateOcclusion(game) {
    const map = game.map;
    const fightState = game.state === 'fighting' || game.state === 'roundEnd' ||
        game.state === 'paused';
    if (!map || !map.occlusion || !fightState) {
        _occlState.active = false;
        _occlState.playerVisible[0] = _occlState.playerVisible[1] = true;
        _occSlabs = null;
        _eyes.length = 0;
        game.occl = _occlState;
        return;
    }

    const players = game.players || [];
    const slabs = map.slabs || [];
    const world = map.world || {
        w: 1920,
        h: 1080
    };
    const net = game.online && game.net && game.net.playing ? game.net : null;


    _polyCount = 0;
    _eyeIdx.length = 0;
    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p || p.dead) continue;
        if (net && i !== net.slot) continue;
        _eyeIdx.push(i);
    }
    if (_eyeIdx.length === 0) {
        _occlState.active = false;
        _occlState.playerVisible[0] = _occlState.playerVisible[1] = true;
        _occSlabs = null;
        _eyes.length = 0;
        game.occl = _occlState;
        return;
    }

    _occSlabs = slabs;
    _eyes.length = 0;
    const sig = _slabSig(slabs, world);
    for (let k = 0; k < _eyeIdx.length; k++) {
        const p = players[_eyeIdx[k]];
        const ex = clamp(p.x, 1, world.w - 1);
        const ey = clamp(p.y - p.radius * EYE_LIFT, 1, world.h - 1);
        _eyes.push(ex, ey);


        const key = _polyKey[_polyCount];
        if (key.slabs !== slabs || key.sig !== sig || key.x !== ex || key.y !== ey) {
            _castPoly(ex, ey, slabs, world, _polys[_polyCount]);
            key.slabs = slabs;
            key.sig = sig;
            key.x = ex;
            key.y = ey;
        }
        _polyCount++;
        if (_polyCount >= _polys.length) break;
    }

    _occlState.active = true;
    _occlState.isVisible = _isVisible;

    for (let i = 0; i < players.length; i++) {
        const p = players[i];
        _occlState.playerVisible[i] = !p || _eyeIdx.indexOf(i) >= 0 || (!p.dead && _isVisible(p.x, p.y));
    }
    _occlState.polyCount = _polyCount;
    game.occl = _occlState;
}

function drawOcclusionMask(game, ctx, cam) {
    if (_polyCount === 0) return;
    const main = ctx.canvas;
    if (!main || typeof document === 'undefined') return;







    if (_polyCount === 1 && _cull.on && _polys[0].length >= 6) {
        const poly = _polys[0];
        const pad = 64;
        ctx.fillStyle = OCCL_FILL;
        ctx.beginPath();
        ctx.rect(_cull.x0 - pad, _cull.y0 - pad, (_cull.x1 - _cull.x0) + pad * 2, (_cull.y1 - _cull.y0) + pad * 2);
        ctx.moveTo(poly[0], poly[1]);
        for (let i = 2; i < poly.length; i += 2) ctx.lineTo(poly[i], poly[i + 1]);
        ctx.closePath();
        ctx.fill('evenodd');
        return;
    }




    let off = game._occlCanvas;
    if (!off) {
        off = game._occlCanvas = document.createElement('canvas');
        game._occlCtx = null;
    }
    if (off.width !== main.width || off.height !== main.height) {
        off.width = main.width;
        off.height = main.height;
    }
    const octx = game._occlCtx || (game._occlCtx = off.getContext('2d'));
    if (!octx) return;


    octx.setTransform(1, 0, 0, 1, 0, 0);
    octx.globalCompositeOperation = 'source-over';
    octx.clearRect(0, 0, off.width, off.height);
    octx.fillStyle = 'rgba(3,3,7,' + OCCL_DARK + ')';
    octx.fillRect(0, 0, off.width, off.height);


    const pk = game.pixelScale || 1;
    const view = game.view || {
        w: 1920,
        h: 1080
    };
    const z = (cam && cam.zoomEff) || 1;
    octx.setTransform(pk, 0, 0, pk, 0, 0);
    octx.translate(view.w * 0.5 + ((cam && cam.shakeX) || 0), view.h * 0.5 + ((cam && cam.shakeY) || 0));
    octx.scale(z, z);
    octx.translate(-((cam && cam.x) || 0), -((cam && cam.y) || 0));
    octx.globalCompositeOperation = 'destination-out';
    octx.fillStyle = '#fff';
    for (let k = 0; k < _polyCount; k++) {
        const poly = _polys[k];
        if (poly.length < 6) continue;
        octx.beginPath();
        octx.moveTo(poly[0], poly[1]);
        for (let i = 2; i < poly.length; i += 2) octx.lineTo(poly[i], poly[i + 1]);
        octx.closePath();
        octx.fill();
    }


    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(off, 0, 0);
    ctx.restore();
}

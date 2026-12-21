/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









import {
    mulberry32
} from '../../../src/shared.js';
import {
    ENV,
    readJSON
} from '../env.js';
import {
    loadWeights,
    brainDriver
} from './net.js';
import {
    hasNav
} from '../nav/baked.js';















export const PLANT = {
    rusher: {
        p: 0.4,
        min: 0.4,
        max: 0.9,
        gap: 0.8
    },
    duelist: {
        p: 0.8,
        min: 0.7,
        max: 1.5,
        gap: 0.5
    },
    zoner: {
        p: 1,
        min: 1.0,
        max: 2.0,
        gap: 0.3
    },
};









export const HEIGHT = {
    up: 1.5,
    foe: 3,
    micro: 3,
    commit: 4
};
export const plantFor = (archetype) => (ENV.BOT_PLANT === 'off' ? null : PLANT[archetype] || PLANT.duelist);


const baseName = (s) => String(s).split(/[\\/]/).pop();

const fmtT = (t) => (t && typeof t === 'object' ? Object.entries(t).filter(([, v]) => v !== 1).map(([k, v]) => `${k}${v}`).join('/') || '1' : String(t));
export {
    fmtT
};
let cached = null,
    cachedFile = null;










export function brainFromEnv(log = () => {}, seed = 1, weights = null, T = 1, hold = 0) {
    if (weights === 'scripted' || (!weights && (ENV.BOT_BRAIN || 'on') === 'off')) return null;


    const file = baseName(weights || ENV.BOT_BRAIN_WEIGHTS || 'ppo-v7.json');
    try {
        if (cachedFile !== file) {
            const json = readJSON(`brain/weights/${file}`);
            if (!json) throw new Error('not found');
            cached = loadWeights(json);
            cachedFile = file;
        }
    } catch (e) {
        log(`brain: could not load ${file} (${e.message}); scripted bot`);
        return null;
    }
    const temp = Number(ENV.BOT_BRAIN_T) || T || 1;
    const held = Number(ENV.BOT_BRAIN_HOLD) || hold || 0;
    const drv = brainDriver(cached, mulberry32(seed >>> 0), {
        T: temp,
        hold: held,
        height: ENV.BOT_HEIGHT === 'on' ? HEIGHT : null
    });
    const inner = drv.onTick;
    let pending = null;
    drv.deferred = true;
    const dbg = ENV.BOT_BRAIN_DEBUG ? {
        n: 0,
        fire: 0,
        shots: 0,
        spots: 0,
        micro: 0
    } : null;
    drv.onTick = (obs) => {
        if (drv.mode !== 'drive') return null;
        pending = inner(obs);
        if (dbg) {
            dbg.n++;
            dbg.fire += pending.fire;
            dbg.micro += pending.go < 0 ? 1 : 0;
            for (const m of obs.shotMask) dbg.shots += m ? 1 : 0;
            for (const m of obs.spotMask) dbg.spots += m ? 1 : 0;
            if (dbg.n % 20 === 0) console.error(`brain dbg: ticks ${dbg.n} fire ${dbg.fire} shotOpts ${dbg.shots} spotOpts ${dbg.spots} micro ${dbg.micro}`);
        }
        return null;
    };

    const dbgStart = /start/.test(ENV.BOT_BRAIN_DEBUG || '');
    let g0 = null,
        fightF = -1,
        lastAct = null;
    log(`brain: on (${file} T${fmtT(temp)}${held ? ` hold${held}` : ''})`);
    return {
        hook: drv,
        name: file,

        sync(game) {
            const on = !!(game.map && hasNav(game.map));
            if (on !== (drv.mode === 'drive')) log(`brain: ${on ? 'driving' : 'scripted'} on ${game.map ? game.map.name : '?'}`);
            drv.mode = on ? 'drive' : 'label';
            if (!on) pending = null;
            g0 = game;
        },
        after(reflex) {
            if (pending) lastAct = pending;
            if (pending) {
                reflex.setBrainAction(pending);
                pending = null;
            }
            if (!dbgStart || !g0) return;
            fightF = g0.state === 'fighting' ? fightF + 1 : -1;
            if (fightF >= 0 && fightF < 150 && fightF % 6 === 0) {
                const P = g0.players.map((p) => `${Math.round(p.x)},${Math.round(p.y)} vx${Math.round(p.vx)}${p.grounded ? 'g' : ''}`).join(' | ');
                const a = lastAct ? (lastAct.go >= 0 ? `go${lastAct.go}` : `m${lastAct.micro}`) : '-';
                console.error(`brain start ${(fightF / 60).toFixed(1)}s ${drv.mode} ${a} fire${lastAct ? lastAct.fire : '-'} :: ${P}`);
            }
        },
    };
}
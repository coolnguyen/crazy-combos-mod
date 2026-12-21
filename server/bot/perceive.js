/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















import {
    eyeLine
} from './shot.js';

const EYE_LIFT = 0.35;
const BEACON_PULSE = 1.2;

export function createPerception({
    game
}) {
    let fightT = 0;
    const mem = new Map();
    let now = 0;

    function dark() {
        const map = game.map;
        return !!(map && map.occlusion && game.state === 'fighting');
    }

    function beaconOn() {
        const map = game.map;
        const iv = map && map.beaconInterval;
        if (!iv) return false;
        const t = game.entities && typeof game.entities.fightT === 'number' ? game.entities.fightT : fightT;
        if (t < iv) return false;
        return t % iv <= BEACON_PULSE;
    }


    function sees(me, p) {
        if (!dark() || !me || !p) return true;
        if (me.dead) return true;


        if (p.stats && p.stats.marked) return true;
        if (beaconOn()) return true;
        const map = game.map;
        const w = (map.world && map.world.w) || 1920,
            h = (map.world && map.world.h) || 1080;
        const ex = Math.min(w - 1, Math.max(1, me.x));
        const ey = Math.min(h - 1, Math.max(1, me.y - (me.radius || 54) * EYE_LIFT));
        return eyeLine(map, ex, ey, p.x, p.y);
    }

    return {

        tick(dt) {
            now += dt;
            if (game.state === 'fighting') fightT += dt;
            else fightT = 0;
        },
        sees,
        get beacon() {
            return dark() && beaconOn();
        },
        view(me, foe) {
            if (!foe) return foe;
            let m = mem.get(foe.index);
            if (!m || m.of !== foe) {
                m = {
                    x: foe.x,
                    y: foe.y,
                    t: now,
                    ghost: Object.create(foe),
                    of: foe
                };
                mem.set(foe.index, m);
            }

            if (!dark() || foe.dead || foe.hidden || sees(me, foe)) {
                m.x = foe.x;
                m.y = foe.y;
                m.t = now;
                return foe;
            }
            const g = m.ghost;
            g.x = m.x;
            g.y = m.y;
            g.vx = 0;
            g.vy = 0;
            g.unseen = true;
            g.seenAge = now - m.t;
            return g;
        },
    };
}
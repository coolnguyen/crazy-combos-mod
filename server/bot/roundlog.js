/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */







import {
    eyeLine as shotEyeLine
} from './shot.js';
import {
    buildProfile
} from './combat.js';

const KEEP = 4;


export function eyeLine(map, ax, ay, bx, by) {
    return shotEyeLine(map, ax, ay, bx, by);
}


function activity(st, me) {
    if (!st) return 'fighting';
    if (st.punishT > 0) return 'rushing their reload';
    if (st.dodgeT > 0) return 'side-stepping out of their line';
    if (st.nav && st.nav.kind === 'spot') return st.hideT > 0 || st.duckT > 0 ? 'running to cover' : 'walking to a firing spot';
    if (st.mode === 'recover') return 'recovering from an edge/knock';
    if (st.spotHoldT > 0 && Math.hypot(me.vx || 0, me.vy || 0) < 60) return 'holding a spot';
    if (Math.hypot(me.vx || 0, me.vy || 0) < 40) return 'standing still';
    return 'strafing in the open';
}

export function createRoundLog({
    slot,
    map: getMap
}) {
    const rounds = [];
    const record = {};
    let cur = null;

    const mapOf = () => (typeof getMap === 'function' ? getMap() : getMap);

    function begin({
        n = 0,
        preset = 'standard',
        why = '',
        foe = null
    } = {}) {
        cur = {
            n,
            preset,
            why,
            t: 0,
            shots: 0,
            foeShots: 0,
            hits: 0,
            hitsTaken: 0,
            dealt: 0,
            taken: 0,
            inLineT: 0,
            stillT: 0,
            hitsThroughCover: 0,
            reloadHits: 0,
            foeTags: foe && foe.stats ? buildProfile(foe.stats).tags : [],
            result: null,
            end: null,
        };
    }


    function tick(dt, me, st) {
        if (!cur || cur.result) return;
        cur.t += dt;
        if (st && st.inLine) cur.inLineT += dt;
        if (me && Math.hypot(me.vx || 0, me.vy || 0) < 40) cur.stillT += dt;
    }

    function onShoot(e) {
        if (!cur || cur.result || !e || !e.player) return;
        if (e.player.index === slot) cur.shots++;
        else cur.foeShots++;
    }

    function onHit(e, me, foe) {
        if (!cur || cur.result || !e || !e.target) return;
        const dmg = e.damage || 0;
        if (e.target.index === slot) {
            cur.hitsTaken++;
            cur.taken += dmg;
            if (foe && me && !foe.dead && !eyeLine(mapOf(), foe.x, foe.y, me.x, me.y)) cur.hitsThroughCover++;
            if (me && me.gun && (me.gun.reloading || me.gun.ammo <= 0)) cur.reloadHits++;
        } else if (!e.attacker || e.attacker.index === slot) {
            cur.hits++;
            cur.dealt += dmg;
        }
    }


    function onKill(e, me, foe, st) {
        if (!cur || cur.result || !e || !e.target || !me) return;
        const died = e.target.index === slot;
        const other = foe;
        const end = {
            cause: e.cause || 'bullet',
            dist: other ? Math.round(Math.hypot(other.x - me.x, other.y - me.y)) : 0,

            height: other ? Math.round(me.y - other.y) : 0,
            eyeLine: other ? eyeLine(mapOf(), other.x, other.y, me.x, me.y) : true,
            reloading: !!(me.gun && (me.gun.reloading || me.gun.ammo <= 0)),
            foeReloading: !!(other && other.gun && (other.gun.reloading || other.gun.ammo <= 0)),
            doing: activity(st, me),
            myHp: Math.max(0, Math.round(me.hp)),
            foeHp: other ? Math.max(0, Math.round(other.hp)) : 0,
            inLineAtEnd: !!(st && st.inLine),
        };
        cur.result = died ? 'lost' : 'won';
        cur.end = end;
        finish();
    }


    function abandon() {
        if (!cur || cur.result) {
            cur = null;
            return;
        }
        if (cur.t < 1) {
            cur = null;
            return;
        }
        cur.result = 'draw';
        finish();
    }

    function finish() {
        const r = cur;
        cur = null;
        r.flags = flagsOf(r);
        r.story = narrate(r);
        rounds.push(r);
        if (rounds.length > KEEP) rounds.shift();
        const rec = record[r.preset] || (record[r.preset] = {
            w: 0,
            l: 0
        });
        if (r.result === 'won') rec.w++;
        else if (r.result === 'lost') rec.l++;
    }

    return {
        begin,
        tick,
        onShoot,
        onHit,
        onKill,
        abandon,
        get current() {
            return cur;
        },
        recent: () => rounds.slice(),
        last: () => rounds[rounds.length - 1] || null,
        record: () => JSON.parse(JSON.stringify(record)),
    };
}


export function flagsOf(r) {
    const f = {};
    const e = r.end;
    if (r.result === 'lost' && e) {
        if (e.cause === 'edge' || e.cause === 'splat' || e.cause === 'lava') f.environment = true;
        if (e.cause === 'poison') f.poison = true;
        if (e.cause === 'bullet' && !e.eyeLine) f.killedThroughCover = true;
        if (e.reloading) f.diedReloading = true;
        if (e.dist < 320) f.diedClose = true;
        if (e.dist > 900) f.diedFar = true;
        if (e.height > 150) f.diedBelow = true;
        if (/still|holding/.test(e.doing)) f.diedStill = true;
        if (/rushing/.test(e.doing)) f.diedRushing = true;
        if (e.foeHp > 60 && r.dealt < 40) f.outclassed = true;
    }
    if (r.hitsThroughCover >= 2 && r.hitsThroughCover >= r.hitsTaken * 0.4) f.coverUseless = true;
    if (r.t > 0 && r.inLineT / r.t > 0.55) f.oftenInLine = true;
    if (r.result === 'won') f.won = true;
    return f;
}

const CAUSE = {
    bullet: 'shot',
    poison: 'poisoned',
    edge: 'knocked off the map',
    splat: 'splatted on a wall',
    lava: 'burned in lava',
};


export function narrate(r) {
    const e = r.end;
    const parts = [];
    const len = `${r.t.toFixed(0)}s`;
    if (r.result === 'won') {
        parts.push(`Round ${r.n}: WON in ${len} with preset "${r.preset}"`);
        if (e) parts.push(`finished them at ${e.dist}px while ${e.doing}${e.foeReloading ? ' during their reload' : ''}, ${e.myHp}hp left`);
    } else if (r.result === 'lost' && e) {
        parts.push(`Round ${r.n}: LOST in ${len} with preset "${r.preset}"`);
        let how = `${CAUSE[e.cause] || e.cause} at ${e.dist}px`;
        if (e.cause === 'bullet') how += e.eyeLine ? ' with a clear line between us' : ' from BEHIND COVER (no eye-line: drill, bounce, homing, remote or splash)';
        if (e.height > 150) how += ', they were above';
        else if (e.height < -150) how += ', they were below';
        parts.push(`${how}; I was ${e.doing}${e.reloading ? ' and RELOADING' : ''}; they had ${e.foeHp}hp left`);
    } else {
        parts.push(`Round ${r.n}: no result seen (${len}) with preset "${r.preset}"`);
    }
    parts.push(`shots ${r.shots}→${r.hits} hits (${Math.round(r.dealt)} dmg), took ${r.hitsTaken} hits (${Math.round(r.taken)} dmg)` +
        (r.hitsThroughCover ? `, ${r.hitsThroughCover} through cover` : '') +
        `; in their line of fire ${Math.round(100 * r.inLineT / Math.max(1, r.t))}% of the round`);
    return parts.join('. ') + '.';
}






export function lessonPreset(rulePick, rounds, record) {
    const last = rounds[rounds.length - 1];
    if (!last) return {
        preset: rulePick,
        why: 'build rule'
    };
    const f = last.flags || {};
    const rec = record || {};
    const bad = (p) => rec[p] && rec[p].l >= 2 && rec[p].w === 0;
    let p = rulePick,
        why = 'build rule';
    if (f.won && !bad(last.preset)) return {
        preset: last.preset,
        why: `won last round with ${last.preset}`
    };
    if (f.killedThroughCover || f.coverUseless) {
        p = 'keepMoving';
        why = 'hit through cover last round';
    } else if (f.diedReloading) {
        p = 'peek';
        why = 'died reloading in the open';
    } else if (f.diedClose && !f.diedRushing) {
        p = 'kite';
        why = 'got caught up close';
    } else if (f.diedRushing) {
        p = 'peek';
        why = 'rushing got me killed';
    } else if (f.diedBelow) {
        p = 'highGround';
        why = 'shot from above';
    } else if (f.diedStill || f.oftenInLine) {
        p = 'keepMoving';
        why = 'stood in their line too long';
    } else if (f.diedFar) {
        p = 'rush';
        why = 'lost the long-range trade';
    }
    if (bad(p)) {
        const alt = ['standard', 'keepMoving', 'peek', 'rush', 'kite', 'highGround'].find((x) => x !== p && !bad(x));
        if (alt) {
            why += `, but ${p} keeps losing`;
            p = alt;
        }
    }
    return {
        preset: p,
        why
    };
}
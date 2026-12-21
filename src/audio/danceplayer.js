/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











import {
    renderGroove
} from './dancemusic.js';

export function createDancePlayer(opts = {}) {
    let actx = opts.context || null;
    let dead = false;
    const buffers = new Map();
    let cur = null;
    let muted = false;
    let held = false;

    function ctx() {
        if (dead) return null;
        if (actx) return actx;
        try {
            const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
            if (!AC) {
                dead = true;
                return null;
            }
            actx = new AC();
        } catch (e) {
            dead = true;
            return null;
        }
        return actx;
    }

    function bufferFor(id) {
        if (buffers.has(id)) return buffers.get(id);
        const g = renderGroove(id);
        if (!g) return null;
        const ab = actx.createBuffer(1, g.samples.length, g.sr);
        if (ab.copyToChannel) ab.copyToChannel(g.samples, 0);
        else ab.getChannelData(0).set(g.samples);
        buffers.set(id, ab);
        return ab;
    }

    function stop(fade = 0.25) {
        if (!cur || !actx) {
            cur = null;
            return;
        }
        const c = cur;
        cur = null;
        try {
            const now = actx.currentTime;
            c.gain.gain.cancelScheduledValues(now);
            c.gain.gain.setValueAtTime(c.gain.gain.value, now);
            c.gain.gain.linearRampToValueAtTime(0, now + Math.max(0.01, fade));
            c.src.stop(now + Math.max(0.01, fade) + 0.02);
        } catch (e) {}
    }


    function play(id, o = {}) {
        const c = ctx();
        if (!c) return false;
        try {
            if (c.state === 'suspended' && c.resume) c.resume().catch(() => {});
            const buf = bufferFor(id);
            if (!buf) return false;
            if (cur && cur.id === id && o.restart === false) return true;
            stop(0.08);
            const src = c.createBufferSource();
            const gain = c.createGain();
            src.buffer = buf;
            src.loop = o.loop !== false;
            const target = o.gain == null ? 0.55 : Math.max(0, Math.min(1, +o.gain));
            gain.gain.setValueAtTime(0, c.currentTime);
            gain.gain.linearRampToValueAtTime(muted || held ? 0 : target, c.currentTime + 0.05);
            src.connect(gain);
            gain.connect(c.destination);
            src.start(0, Math.max(0, +o.offset || 0) % buf.duration);
            const entry = {
                id,
                src,
                gain,
                target
            };
            src.onended = () => {
                if (cur === entry) cur = null;
            };
            cur = entry;
            return true;
        } catch (e) {
            return false;
        }
    }



    function setMuted(v) {
        muted = !!v;
        regain();
    }


    function setHeld(v) {
        held = !!v;
        regain();
    }

    function regain() {
        if (!cur || !actx) return;
        try {
            const now = actx.currentTime;
            cur.gain.gain.cancelScheduledValues(now);
            cur.gain.gain.setValueAtTime(cur.gain.gain.value, now);
            cur.gain.gain.linearRampToValueAtTime(muted || held ? 0 : cur.target, now + 0.08);
        } catch (e) {}
    }

    return {
        play,
        stop,
        setMuted,
        setHeld,
        get muted() {
            return muted;
        },
        get playing() {
            return cur ? cur.id : null;
        },

        prewarm(ids) {
            if (ctx())
                for (const id of ids) {
                    try {
                        bufferFor(id);
                    } catch (e) {}
                }
        },
    };
}



let shared = null;
export function sharedDancePlayer() {
    if (!shared) shared = createDancePlayer();
    return shared;
}
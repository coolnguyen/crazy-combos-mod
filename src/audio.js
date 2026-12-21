/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

































import {
    mulberry32
} from './shared.js';
import {
    SFX_SPECS
} from './audio/sfx/index.js';
import {
    render,
    MAX_VARIANTS
} from './audio/sfx/engine.js';
import {
    TEAR,
    scrubGrains
} from './audio/tearscrub.js';



import {
    ALL_MAPS,
    mapDefAt
} from './game/maps.js';
import {
    isDailyIndex
} from './game/dailymap/pool.js';
















const COMBO_SEMIS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

const BASE = 'assets/audio/';












const MUSIC = {
    menu: 'menu',
    castle: 'map-castle',
    forge: 'map-forge',
    general: 'map-general',
    scary: 'map-scary',
    upbeat: 'map-upbeat',




    western: 'map-western',
    pagoda: 'map-pagoda',



    neon: 'map-neon',



    venice: 'map-venice',



    garden: 'map-garden',


    galleon: 'map-galleon',






    steel: 'map-steel',


    aurora: 'map-aurora',


    drain: 'map-drain',


    subway: 'map-subway',


    highroller: 'map-highroller',
};














const MUSIC_FMTS = [{
    dir: 'ogg/',
    ext: '.ogg',
    mime: 'audio/ogg; codecs="opus"'
}, ];

let musicFmt;


function pickMusicFmt() {
    try {
        const probe = new Audio();
        if (probe.canPlayType) {
            for (const f of MUSIC_FMTS)
                if (probe.canPlayType(f.mime)) return f;
            return null;
        }
    } catch (e) {}
    return MUSIC_FMTS[0];
}


function musicUrl(id) {
    const stem = MUSIC[id];
    if (!stem) return null;
    if (musicFmt === undefined) musicFmt = pickMusicFmt();
    if (!musicFmt) return null;
    return `${BASE}${musicFmt.dir}${stem}${musicFmt.ext}`;
}





const SFX = {
    reload: `${BASE}reload.mp3`,
};

const FALLBACK_MAP_MUSIC = 'general';


const FADE = 0.6;
const MUSIC_VOL = 0.35;
const SFX_VOL = 0.8;
const DUCK = 0.6;
const DUCK_RATE = 4;
const RELOAD_DEDUPE = 0.2;
const SFX_LATE_WINDOW = 1.0;











const MAX_VOICES = 24;
const STEAL_FADE = 0.02;
const DEF_DEDUPE = 0.02;
const DEF_MAXVOICES = 4;
const DEF_PRIORITY = 2;
const DEF_RATE_JITTER = 0.05;
const DEF_GAIN_JITTER = 0.06;



const FIGHT_STATES = {
    fighting: 1,
    spawning: 1,
    roundEnd: 1,
    paused: 1,
    tutorial: 1
};


function curve(v) {
    return Math.sin(Math.max(0, Math.min(1, v)) * Math.PI * 0.5);
}

function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
}

function nowSec() {
    if (typeof performance !== 'undefined' && performance.now) return performance.now() / 1000;
    return Date.now() / 1000;
}


function deadAudio(reason) {
    return {
        ok: false,
        reason: reason || 'disabled',
        unlocked: false,
        current: null,
        hushed: false,
        music() {},
        stopMusic() {},
        setMuted() {},
        setDuck() {},
        sfx() {},
        prewarm() {},
        update() {},
        setVoiceCap() {},
        hush() {},
        tear() {
            return false;
        },
        tearSnap() {
            return false;
        },
        setMusicVolume() {},
        setSfxVolume() {},
        setMasterVolume() {},
        destroy() {},
    };
}













export function createAudio(game) {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return deadAudio('no-dom');
    }
    if (typeof Audio === 'undefined') return deadAudio('no-audio-element');

    let dead = false;
    let logged = false;
    let voiceCap = MAX_VOICES;


    function fail(where, err) {
        if (!logged) {
            logged = true;
            try {
                console.warn(`[audio] disabled (${where}):`, err && err.message ? err.message : err);
            } catch (e) {}
        }
        dead = true;
        try {
            hardStop();
        } catch (e) {}
    }


    function soft(where, err) {
        if (logged) return;
        logged = true;
        try {
            console.warn(`[audio] ${where}:`, err && err.message ? err.message : err);
        } catch (e) {}
    }


    let musicVol = MUSIC_VOL;
    let sfxVol = SFX_VOL;
    let master = 1;
    let duck = 1;
    let duckTarget = 1;




    let extDuck = 1;
    let muted = false;





    let cur = null;
    let prev = null;
    let pendingId = null;
    let lastTarget = null;



    let hidden = false;
    let docHidden = false;
    let hushed = false;


    let actx = null;
    const buffers = Object.create(null);
    const loading = Object.create(null);
    const wanted = Object.create(null);
    const lastReload = [0, 0];


    const voices = Object.create(null);
    const vnext = Object.create(null);
    const lastPlay = Object.create(null);
    const live = [];
    const pending = Object.create(null);



    const jrng = mulberry32(0x51f7);


    let tearBuf = null;
    let tearLoading = false;
    const tearSt = {
        next: 0
    };

    let unlocked = false;





    const GESTURES = ['pointerdown', 'mousedown', 'touchstart', 'keydown'];

    function unlock() {
        if (unlocked || dead) return;
        unlocked = true;
        removeGestureListeners();
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) {
                actx = new AC();
                if (actx.state === 'suspended' && actx.resume) actx.resume().catch(() => {});
            }
        } catch (e) {
            actx = null;
            soft('audiocontext', e);
        }
        if (pendingId) {
            const id = pendingId;
            pendingId = null;
            applyMusic(id);
        }


        if (actx) prewarm();
    }

    function onGesture() {
        try {
            unlock();
        } catch (e) {
            fail('unlock', e);
        }
    }






    function resumeAfterInterrupt() {
        if (!actx || dead) return;
        const st = actx.state;
        if ((st === 'suspended' || st === 'interrupted') && actx.resume) {
            try {
                actx.resume().catch(() => {});
            } catch (e) {}
        }
    }

    function addGestureListeners() {
        for (const ev of GESTURES) {
            window.addEventListener(ev, onGesture, {
                once: true,
                capture: true,
                passive: true
            });
        }

        try {
            window.addEventListener('touchend', resumeAfterInterrupt, {
                capture: true,
                passive: true
            });
            window.addEventListener('pointerup', resumeAfterInterrupt, {
                capture: true,
                passive: true
            });
        } catch (e) {}
    }

    function removeGestureListeners() {
        for (const ev of GESTURES) {
            try {
                window.removeEventListener(ev, onGesture, {
                    capture: true
                });
            } catch (e) {}
        }
    }





    function makeChannel(id) {
        const el = new Audio();
        el.preload = 'none';
        el.loop = true;
        el.volume = 0;
        el.src = musicUrl(id);
        return {
            id,
            el,
            vol: 0,
            target: 1
        };
    }

    function playChannel(ch) {
        if (!ch || hidden) return;
        try {
            const p = ch.el.play();
            if (p && p.catch) p.catch((e) => soft('play blocked', e));
        } catch (e) {
            soft('play', e);
        }
    }

    function killChannel(ch) {
        if (!ch) return;
        try {
            ch.el.pause();
            ch.el.removeAttribute('src');
            ch.el.load();
        } catch (e) {}
    }

    function applyMusic(id) {
        if (dead) return;

        if (cur && cur.id === id) {
            cur.target = 1;
            if (!hidden && cur.el.paused) playChannel(cur);
            return;
        }

        if (prev && prev.id === id) {
            const swap = prev;
            prev = cur;
            cur = swap;
            cur.target = 1;
            if (prev) prev.target = 0;
            if (!hidden && cur.el.paused) playChannel(cur);
            return;
        }
        if (prev) killChannel(prev);
        prev = cur;
        if (prev) prev.target = 0;
        try {
            cur = makeChannel(id);
        } catch (e) {
            cur = null;
            fail('music element', e);
            return;
        }
        playChannel(cur);
    }


    function music(id) {
        if (dead) return;
        if (muted) {
            pendingId = null;
            return;
        }
        if (!id || !MUSIC[id]) {
            stopMusic();
            return;
        }
        if (!musicUrl(id)) return;
        if (!unlocked) {
            pendingId = id;
            return;
        }
        applyMusic(id);
    }








    function setMuted(v) {
        const next = !!v;
        if (next === muted) return;
        muted = next;
        if (muted) stopMusic();
        else lastTarget = null;
    }


    function stopMusic() {
        if (dead) return;
        pendingId = null;
        lastTarget = null;
        if (!cur) return;
        if (prev) killChannel(prev);
        prev = cur;
        prev.target = 0;
        cur = null;
    }

    function hardStop() {
        killChannel(cur);
        killChannel(prev);
        cur = null;
        prev = null;
    }

    function applyGain(ch) {
        if (!ch) return;
        try {
            ch.el.volume = clamp01(curve(ch.vol) * musicVol * master * duck);
        } catch (e) {}
    }

    function tickMusic(dt) {
        const step = dt / FADE;
        if (cur) {
            cur.vol += cur.target > cur.vol ? Math.min(step, cur.target - cur.vol) :
                -Math.min(step, cur.vol - cur.target);
            applyGain(cur);
        }
        if (prev) {
            prev.vol -= Math.min(step, prev.vol);
            applyGain(prev);
            if (prev.vol <= 0.0001) {
                killChannel(prev);
                prev = null;
            }
        }
    }





    function decode(name, bytes) {

        return new Promise((resolve, reject) => {
            let handled = false;
            const ok = (buf) => {
                if (!handled) {
                    handled = true;
                    resolve(buf);
                }
            };
            const no = (e) => {
                if (!handled) {
                    handled = true;
                    reject(e);
                }
            };
            try {
                const r = actx.decodeAudioData(bytes, ok, no);
                if (r && r.then) r.then(ok, no);
            } catch (e) {
                no(e);
            }
        });
    }

    function loadSfx(name) {
        if (!actx || loading[name] || buffers[name]) return;
        loading[name] = true;
        fetch(SFX[name])
            .then((r) => {
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.arrayBuffer();
            })
            .then((bytes) => decode(name, bytes))
            .then((buf) => {
                loading[name] = false;
                buffers[name] = buf;

                const t = wanted[name];
                wanted[name] = 0;
                if (t && nowSec() - t < SFX_LATE_WINDOW) playBuffer(name);
            })
            .catch((e) => {
                loading[name] = false;
                soft(`sfx '${name}'`, e);
            });
    }

    function playBuffer(name) {
        const buf = buffers[name];
        if (!actx || !buf) return;
        emit(name, buf, null, null);
    }




    function seedOf(name) {
        let h = 0x811c9dc5;
        for (let i = 0; i < name.length; i++) {
            h ^= name.charCodeAt(i);
            h = Math.imul(h, 0x01000193);
        }
        return h | 0;
    }

    function toAudioBuffer(samples) {
        const ab = actx.createBuffer(1, samples.length, actx.sampleRate);
        if (ab.copyToChannel) ab.copyToChannel(samples, 0);
        else ab.getChannelData(0).set(samples);
        return ab;
    }











    function ensureVoices(name) {
        if (voices[name]) return voices[name][0];
        const spec = SFX_SPECS[name];
        if (!spec) return null;
        let first;
        try {
            first = toAudioBuffer(render(spec, actx.sampleRate, seedOf(name)));
        } catch (e) {

            soft(`sfx '${name}' render`, e);
            voices[name] = [];
            return null;
        }
        voices[name] = [first];
        vnext[name] = 0;
        queueVariants(name, spec);
        return first;
    }





    const IDLE_MIN_MS = 8;
    const idleJobs = [];
    let idleArmed = false;
    const hasIdle = typeof requestIdleCallback === 'function';
    const idleCb = hasIdle ?
        (fn) => requestIdleCallback(fn) :
        (fn) => setTimeout(() => fn(null), 16);

    function inFight() {
        const st = game && (game.state || (game.match && game.match.state));
        return !!(st && FIGHT_STATES[st]);
    }

    function pumpIdle(deadline) {
        idleArmed = false;
        if (dead) {
            idleJobs.length = 0;
            return;
        }
        if (inFight()) {
            idleArmed = true;
            setTimeout(() => {
                idleArmed = false;
                armIdle();
            }, 500);
            return;
        }
        while (idleJobs.length) {
            if (deadline && deadline.timeRemaining() < IDLE_MIN_MS) break;
            const job = idleJobs.shift();
            try {
                job();
            } catch (e) {
                soft('sfx idle', e);
            }
            if (!deadline) break;
        }
        armIdle();
    }

    function armIdle() {
        if (idleArmed || !idleJobs.length || dead) return;
        idleArmed = true;
        idleCb(pumpIdle);
    }

    function queueVariants(name, spec) {


        const want = Math.max(1, Math.min(MAX_VARIANTS, Math.round((spec.play && spec.play.variants) || 3)));
        if (want < 2 || pending[name]) return;
        pending[name] = true;
        const base = seedOf(name) | 0;
        const acc = [];
        for (let i = 1; i < want; i++) {
            idleJobs.push(() => {
                if (dead || !actx || !voices[name] || !pending[name]) return;
                try {
                    acc[i - 1] = toAudioBuffer(render(spec, actx.sampleRate, (base + i * 0x9e3779b9) | 0));
                } catch (e) {
                    pending[name] = false;
                    soft(`sfx '${name}' variants`, e);
                    return;
                }
                if (i === want - 1) {
                    pending[name] = false;
                    voices[name] = [voices[name][0], ...acc];
                }
            });
        }
        armIdle();
    }


    function nextVariant(name) {
        const list = voices[name];
        if (!list || !list.length) return null;
        const i = (vnext[name] + 1) % list.length;
        vnext[name] = i;
        return list[i];
    }



    function reap(t) {
        for (let i = live.length - 1; i >= 0; i--) {
            if (live[i].done || t - live[i].at > live[i].len + 0.25) live.splice(i, 1);
        }
    }


    function steal() {
        let worst = -1;
        for (let i = 0; i < live.length; i++) {
            if (worst < 0) {
                worst = i;
                continue;
            }
            const a = live[i],
                b = live[worst];
            if (a.priority < b.priority || (a.priority === b.priority && a.at < b.at)) worst = i;
        }
        if (worst < 0) return;
        const v = live[worst];
        live.splice(worst, 1);
        try {
            v.gain.gain.setTargetAtTime(0, actx.currentTime, STEAL_FADE / 3);
            v.src.stop(actx.currentTime + STEAL_FADE);
        } catch (e) {}
    }





    function emit(name, buf, play, opt) {
        if (!actx || !buf) return;
        const t = nowSec();
        reap(t);

        const priority = (play && play.priority !== undefined) ? play.priority : DEF_PRIORITY;
        const cap = (play && play.maxVoices) || DEF_MAXVOICES;
        let mine = 0;
        for (const v of live)
            if (v.name === name) mine++;
        if (mine >= cap) steal();
        if (live.length >= voiceCap) steal();

        try {
            if (actx.state === 'suspended' && actx.resume) actx.resume().catch(() => {});
            const src = actx.createBufferSource();
            const g = actx.createGain();
            src.buffer = buf;



            const rj = (play && play.rate !== undefined) ? +play.rate : DEF_RATE_JITTER;
            const gj = (play && play.gain !== undefined) ? +play.gain : DEF_GAIN_JITTER;
            const rate = (1 + (jrng() * 2 - 1) * rj) * ((opt && +opt.rate) || 1);
            src.playbackRate.value = Math.max(0.25, Math.min(4, rate));
            const jg = 1 + (jrng() * 2 - 1) * gj;
            g.gain.value = clamp01(sfxVol * master * jg * ((opt && opt.gain !== undefined) ? +opt.gain : 1));

            let tail = g;


            if (opt && opt.pan && actx.createStereoPanner) {
                const p = actx.createStereoPanner();
                p.pan.value = Math.max(-1, Math.min(1, +opt.pan || 0));
                g.connect(p);
                tail = p;
            }
            src.connect(g);
            tail.connect(actx.destination);

            const v = {
                name,
                priority,
                at: t,
                len: buf.duration / Math.max(0.25, rate),
                src,
                gain: g,
                done: false
            };
            src.onended = () => {
                v.done = true;
            };
            live.push(v);
            src.start(0);
        } catch (e) {
            soft('sfx play', e);
        }
    }












    function sfx(name, opt) {
        if (dead || !unlocked || !actx || hidden) return;

        const spec = SFX_SPECS[name];
        if (spec) {
            const play = spec.play || null;
            const t = nowSec();
            const win = (play && play.dedupe !== undefined) ? +play.dedupe : DEF_DEDUPE;
            if (win > 0 && lastPlay[name] && t - lastPlay[name] < win) return;
            lastPlay[name] = t;
            const first = ensureVoices(name);
            if (!first) return;
            emit(name, voices[name].length > 1 ? nextVariant(name) : first, play, opt);
            return;
        }

        if (!SFX[name]) return;
        if (buffers[name]) {
            playBuffer(name);
            return;
        }
        wanted[name] = nowSec();
        loadSfx(name);
    }



    function loadTear() {
        if (!actx || tearBuf || tearLoading) return;
        tearLoading = true;
        fetch(BASE + TEAR.file)
            .then((r) => {
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.arrayBuffer();
            })
            .then((bytes) => decode('packTear', bytes))
            .then((buf) => {
                tearBuf = buf;
                tearLoading = false;
            })
            .catch((e) => {
                tearLoading = false;
                soft('pack tear', e);
            });
    }


    function tearGrain(when, off, g0, rate) {
        try {
            const src = actx.createBufferSource();
            const g = actx.createGain();
            src.buffer = tearBuf;
            src.playbackRate.value = rate;
            const peak = Math.max(0, sfxVol * master * TEAR.gain * g0);
            g.gain.setValueAtTime(0, when);
            g.gain.linearRampToValueAtTime(peak, when + TEAR.grain * 0.5);
            g.gain.linearRampToValueAtTime(0, when + TEAR.grain);
            src.connect(g);
            g.connect(actx.destination);
            src.start(when, off);
            src.stop(when + TEAR.grain + 0.005);
        } catch (e) {
            soft('pack tear grain', e);
        }
    }







    function tear(pos, speed) {
        if (dead || !unlocked || !actx || hidden) return false;
        if (!tearBuf) {
            loadTear();
            return false;
        }
        if (actx.state === 'suspended' && actx.resume) actx.resume().catch(() => {});
        scrubGrains(tearSt, actx.currentTime, +pos || 0, +speed || 0, jrng, tearGrain);
        return true;
    }


    function tearSnap(gain) {
        if (dead || !unlocked || !actx || hidden || !tearBuf) return false;
        try {
            const src = actx.createBufferSource();
            const g = actx.createGain();
            src.buffer = tearBuf;
            g.gain.value = Math.max(0, sfxVol * master * TEAR.snapGain * (gain === undefined ? 1 : +gain));
            src.connect(g);
            g.connect(actx.destination);


            src.start(actx.currentTime, TEAR.snap);
            tearSt.next = 0;
            return true;
        } catch (e) {
            soft('pack tear snap', e);
            return false;
        }
    }







    function prewarm(names) {
        if (dead || !actx) return;
        if (names && names.indexOf && names.indexOf('packTear') >= 0) loadTear();
        const list = (names && names.length) ? names : Object.keys(SFX_SPECS);
        for (const n of list) {
            if (!SFX_SPECS[n]) continue;
            idleJobs.push(() => {
                if (!dead && actx && !voices[n]) ensureVoices(n);
            });
        }
        armIdle();
    }


















    function faceOffTrack(g) {
        const m = g.match;
        if (!m) return null;
        const master = g.net.slot === 0;
        if (!master && !(m.lastFlowN >= 0) && !m.sandbox) return null;


        const i = m.mapIndex | 0;
        const def = isDailyIndex(i) ? mapDefAt(g, i) : ALL_MAPS[i];
        const id = def && def.music;
        return (id && MUSIC[id]) ? id : FALLBACK_MAP_MUSIC;
    }






    function trackFor(g) {
        const st = (g && (g.state || (g.match && g.match.state))) || 'menu';









        if (g && g.versus && g.versus.active && g.net && g.net.playing) return faceOffTrack(g);






        if (st === 'cardPick') return cur ? cur.id : (pendingId || lastTarget);
        if (FIGHT_STATES[st]) {




            const id = g && g.map && g.map.music;
            return (id && MUSIC[id]) ? id : FALLBACK_MAP_MUSIC;
        }



        return 'menu';
    }





    function onVisibility() {
        if (dead) return;
        docHidden = !!document.hidden;
        applyHold();
    }






    function hush(on) {
        if (dead) return;
        const next = !!on;
        if (next === hushed) return;
        hushed = next;
        applyHold();
    }

    function applyHold() {
        hidden = docHidden || hushed;
        try {
            if (hidden) {
                if (cur) cur.el.pause();
                if (prev) prev.el.pause();
                if (actx && actx.suspend && actx.state === 'running') actx.suspend().catch(() => {});
            } else {
                if (actx && actx.resume && actx.state === 'suspended') actx.resume().catch(() => {});
                if (unlocked && cur) playChannel(cur);
                if (unlocked && prev && prev.vol > 0) playChannel(prev);
            }
        } catch (e) {
            soft('visibility', e);
        }
    }





    function onReload(e) {
        if (dead) return;
        const p = e && e.player;
        const i = (p && typeof p.index === 'number') ? (p.index | 0) & 1 : 0;
        const t = nowSec();

        if (t - lastReload[i] < RELOAD_DEDUPE) return;
        lastReload[i] = t;
        sfx('reload');
    }































    const EVENT_SFX = {






        shoot(e) {
            const s = e && e.player && e.player.stats;
            const size = (s && s.bulletSize) || 20.3;
            const count = (e && e.count) || 1;



            const rate = Math.pow(20.3 / size, count > 1 ? 0.18 : 0.35);
            const out = {
                rate: Math.max(0.7, Math.min(1.4, rate))
            };
            if (count > 1) out.name = 'shootVolley';

            if (s && s.stealthT > 0) {
                out.gain = 0.28;
                out.rate = Math.min(1.5, out.rate * 1.18);
            }
            return out;
        },



        dryFire() {
            return {};
        },





        jump(e) {
            return (e && e.wall) ? {
                gain: 0.7,
                rate: 1.1
            } : {};
        },





        step(e) {
            const sp = Math.abs((e && e.speed) || 0);
            return {
                gain: 0.55 + 0.45 * Math.min(1, sp / 620),
                rate: (e && e.foot < 0) ? 0.96 : 1.04
            };
        },




        land(e) {
            const v = Math.abs((e && e.impactVel) || 0);
            if (v < 220) return null;
            const k = Math.min(1, (v - 220) / 1180);
            return {
                gain: 0.35 + 0.65 * k,
                rate: 1.06 - 0.18 * k
            };
        },




        explode(e) {
            const r = (e && +e.r) || 190;
            const rate = Math.pow(190 / r, 0.3);
            return {
                rate: Math.max(0.78, Math.min(1.14, rate))
            };
        },






        bombPlant(e) {
            const fuse = (e && +e.fuse) || 0.5;
            const rate = Math.max(0.45, Math.min(1.6, 0.5 / Math.max(0.12, fuse)));
            sfx('bombFuse', {
                rate,
                gain: 0.95
            });
            return {};
        },



        cloudSpawn(e) {
            const r = (e && +e.r) || 150;
            const rate = Math.pow(150 / r, 0.35);
            return {
                gain: 0.9,
                rate: Math.max(0.8, Math.min(1.15, rate))
            };
        },



        drain(e) {
            const to = e && e.to;
            const i = (to && typeof to.index === 'number') ? (to.index | 0) & 1 : 0;
            return {
                gain: 0.7,
                rate: i ? 1.06 : 0.95
            };
        },





        hit(e) {


            if (e && e.parried) return null;
            const d = Math.max(0, Math.min(1, (e && e.damage ? e.damage : 20) / 55));
            return {
                gain: 0.72 + d * 0.5,
                rate: 1.06 - d * 0.16
            };
        },


        dotTick(e) {
            const t = e && e.target;
            const net = game && game.net;
            const me = game && game.online && net && typeof net.slot === 'number' ? net.slot | 0 : 0;
            const mine = t && (t.index | 0) === me;
            return {
                gain: mine ? 1 : 0.7
            };
        },

        kill() {
            return {
                gain: 1,
                rate: 1
            };
        },


        block() {
            return {
                gain: 0.9
            };
        },

        parry() {
            return {
                gain: 1
            };
        },



        edgeHit() {
            return {
                gain: 0.85
            };
        },

        edgeBounce() {
            return {
                gain: 1
            };
        },







        comboStep(e) {
            const n = (e && e.streak > 0) ? (e.streak | 0) : 1;
            const i = Math.max(0, Math.min(COMBO_SEMIS.length - 1, n - 1));
            const k = i / (COMBO_SEMIS.length - 1);


            return {
                rate: Math.pow(2, COMBO_SEMIS[i] / 12),
                gain: 0.5 + 0.5 * k
            };
        },


        comboBreak(e) {
            const n = (e && e.streak > 0) ? (e.streak | 0) : 0;
            const k = Math.max(0, Math.min(1, (n - 3) / 9));
            return {
                gain: 0.34 + 0.66 * k,
                rate: 1.12 - 0.3 * k
            };
        },




        stimTake() {
            return {};
        },







        stimTick(e) {
            const n = Math.max(1, Math.min(3, (e && e.n) | 0 || 1));
            const k = (n - 1) / 2;


            const dry = e && e.gained !== undefined && !(e.gained > 0);
            return {
                rate: Math.pow(2, (n - 1) * 1.5 / 12),
                gain: (0.82 + 0.18 * k) * (dry ? 0.5 : 1)
            };
        },




        stimReady(e) {
            const i = (e && e.i | 0) || 0;
            return {
                gain: 0.8,
                rate: i % 2 ? 0.94 : 1
            };
        },







        stab(e) {
            return {
                gain: e && e.target ? 1 : 0.7,
                rate: e && e.target ? 1 : 0.92
            };
        },


        wave(e) {
            const r = (e && +e.r) || 330;
            const rate = Math.pow(330 / r, 0.3);
            return {
                rate: Math.max(0.78, Math.min(1.25, rate)),
                gain: 0.9
            };
        },

        revive() {
            return {};
        },

        roundStart() {
            return {};
        },
        roundWin() {
            return {
                gain: 0.92
            };
        },
        cardHover() {
            return {};
        },
        cardSelect() {
            return {};
        },




    };


















    const eventHandlers = [];

    function bindEvents() {
        if (!game || !game.events || !game.events.on) return;
        for (const name of Object.keys(EVENT_SFX)) {
            if (!SFX_SPECS[name]) continue;
            const pick = EVENT_SFX[name];
            const fn = (e) => {
                if (dead) return;
                try {
                    const opt = pick(e);
                    if (opt === null || opt === undefined) return;




                    sfx((opt.name && SFX_SPECS[opt.name]) ? opt.name : name, opt);
                } catch (err) {
                    soft(`event '${name}'`, err);
                }
            };
            eventHandlers.push([name, fn]);
            game.events.on(name, fn);
        }
    }





    const audio = {
        ok: true,
        get unlocked() {
            return unlocked;
        },
        get current() {
            return cur ? cur.id : null;
        },
        get dead() {
            return dead;
        },

        music,
        stopMusic,
        setMuted,
        get muted() {
            return muted;
        },
        hush,

        get hushed() {
            return hushed;
        },
        sfx,
        prewarm,

        setVoiceCap(n) {
            voiceCap = Math.max(4, Math.min(MAX_VOICES, n | 0 || MAX_VOICES));
        },
        tear,
        tearSnap,
        trackFor,






        setDuck(v) {
            extDuck = clamp01(v === undefined ? 1 : Number(v));
        },

        setMusicVolume(v) {
            musicVol = clamp01(Number(v) || 0);
            applyGain(cur);
            applyGain(prev);
        },
        setSfxVolume(v) {
            sfxVol = clamp01(Number(v) || 0);
        },
        setMasterVolume(v) {
            master = clamp01(Number(v) || 0);
            applyGain(cur);
            applyGain(prev);
        },


        update(g) {
            if (dead) return;
            try {
                const dt = (g && g.time && g.time.realDt) || 0;






                const pd = g && typeof g.packDuck === 'number' ? clamp01(g.packDuck) : 1;
                duckTarget = Math.min((g && g.wasted && g.wasted.active) ? DUCK : 1, extDuck, pd);
                const dstep = dt * DUCK_RATE;
                duck += duckTarget > duck ? Math.min(dstep, duckTarget - duck) :
                    -Math.min(dstep, duck - duckTarget);




                const want = trackFor(g);
                if (want !== lastTarget) {
                    lastTarget = want;
                    music(want);
                }

                tickMusic(dt);
            } catch (e) {
                fail('update', e);
            }
        },

        destroy() {
            removeGestureListeners();
            try {
                document.removeEventListener('visibilitychange', onVisibility);
            } catch (e) {}
            if (game && game.events && game.events.off) {
                try {
                    game.events.off('reload', onReload);
                    game.events.off('reloadDone', onReloadDone);
                    game.events.off('reloadStart', onReload);
                    for (const [name, fn] of eventHandlers) game.events.off(name, fn);
                } catch (e) {}
            }
            eventHandlers.length = 0;
            live.length = 0;
            hardStop();
            dead = true;
        },
    };



    function onReloadDone() {}

    try {
        addGestureListeners();
        document.addEventListener('visibilitychange', onVisibility);
        docHidden = !!document.hidden;
        hidden = docHidden || hushed;

        if (game && game.events && game.events.on) {


            game.events.on('reload', onReload);
            game.events.on('reloadStart', onReload);
            game.events.on('reloadDone', onReloadDone);
            game.events.on('reloadEnd', onReloadDone);
            bindEvents();
        }
    } catch (e) {
        fail('init', e);
    }

    return audio;
}
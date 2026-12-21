/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











































import {
    LINES
} from './tutorial/script.js';
import {
    VO_DUR,
    VO_DUR_LANG
} from './tutorial/vodur.js';
import {
    VO_PACK
} from './tutorial/vopack.js';
import {
    soundAudible
} from './sound.js';
import {
    t,
    currentLang
} from '../i18n.js';

const BASE = 'assets/voice/';

const TAIL = 0.28;
const HOLD_MAX = 8;
const DUCK = 0.35;
const READ_CPS = 15;
const MIN_DUR = 1.0;
const SLICE_TAIL = 0.15;








export function clipOf(id, lang = currentLang()) {
    if (!lang || lang === 'en') return {
        key: id,
        url: VO_DUR[id] > 0 ? `${BASE}${id}.mp3` : null,
        dur: VO_DUR[id]
    };
    const packed = VO_PACK[lang] && VO_PACK[lang][id];
    if (packed) {
        const [file, start, dur] = packed;
        return {
            key: `${lang}/${file}`,
            url: `${BASE}${lang}/${file}`,
            dur,
            start
        };
    }
    const pack = VO_DUR_LANG[lang];
    const d = pack && pack[id];
    if (d > 0) return {
        key: `${lang}/${id}`,
        url: `${BASE}${lang}/${id}.mp3`,
        dur: d
    };
    return {
        key: `${lang}/${id}`,
        url: null,
        dur: VO_DUR[id]
    };
}


export function lineDur(id) {
    const d = clipOf(id).dur;
    if (d > 0) return d;
    const text = LINES[id] || '';
    return Math.max(MIN_DUR, text.length / READ_CPS);
}

export function createVoice(game) {


    const els = new Map();
    const canPlay = typeof Audio !== 'undefined';

    const blobs = new Map();
    const fetches = new Map();


    function fetchClip(c) {
        if (!c.url) return Promise.resolve();
        if (fetches.has(c.key)) return fetches.get(c.key);
        const p = (async () => {
            const res = await fetch(c.url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const blob = await res.blob();
            blobs.set(c.key, URL.createObjectURL(blob));


            els.delete(c.key);
        })().catch(() => {
            fetches.delete(c.key);
        });
        fetches.set(c.key, p);
        return p;
    }

    let queue = [];
    let cur = null;
    let el = null;
    let ducking = false;
    const said = new Set();

    function elementFor(id) {
        if (!canPlay) return null;
        const c = clipOf(id);
        if (!c.url) return null;
        if (els.has(c.key)) return els.get(c.key);
        let a = null;
        try {
            a = new Audio(blobs.get(c.key) || c.url);
            a.preload = 'auto';
        } catch (e) {
            a = null;
        }
        els.set(c.key, a);
        return a;
    }


    function soundOff() {
        try {
            return !soundAudible();
        } catch (e) {
            return false;
        }
    }


    function audible() {
        if (!canPlay) return false;
        if (soundOff()) return false;
        const a = game && game.audio;



        if (a && a.hushed) return false;
        return !a || a.dead === true ? false : a.unlocked !== false;
    }

    function stopEl() {
        if (!el) return;
        try {
            el.pause();
            el.currentTime = 0;
        } catch (e) {}
        el = null;
    }

    function begin(id) {
        cur = {
            id,
            text: t(LINES[id] || ''),
            t: 0,
            dur: lineDur(id) + TAIL,
            stopAt: 0
        };
        said.add(id);
        el = null;
        if (!audible()) return;
        const a = elementFor(id);
        if (!a) return;
        el = a;
        try {

            const c = clipOf(id);
            if (c.start != null) cur.stopAt = c.start + c.dur + SLICE_TAIL;
            a.currentTime = c.start || 0;
            a.volume = 1;
            const p = a.play();


            if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (e) {
            el = null;
        }
    }

    function setDuck(on) {
        if (on === ducking) return;
        ducking = on;
        const a = game && game.audio;
        if (a && a.setDuck) {
            try {
                a.setDuck(on ? DUCK : 1);
            } catch (e) {}
        }
    }

    const voice = {
        get speaking() {
            return !!cur;
        },

        get caption() {
            return cur;
        },

        heard(id) {
            return said.has(id);
        },









        say(id, ...rest) {
            if (!id || !(id in LINES)) return;
            const ids = [id, ...rest].filter((r) => r && r in LINES);
            if (!cur) {
                queue = ids.slice(1);
                begin(ids[0]);
                return;
            }

            queue = ids.filter((r) => r !== cur.id);
        },


        sayOnce(id) {
            if (!said.has(id)) voice.say(id);
        },


        queueLine(...ids) {
            for (const id of ids) {
                if (!id || !(id in LINES)) continue;
                if (cur && cur.id === id) continue;
                if (queue.indexOf(id) >= 0) continue;
                queue.push(id);
            }
            if (!cur) {
                const next = queue.shift();
                if (next) begin(next);
            }
        },







        cut(id, ...rest) {
            if (!id || !(id in LINES)) return;
            stopEl();
            cur = null;
            queue = rest.filter((r) => r && r in LINES);
            begin(id);
        },








        drop(id) {
            const i = queue.indexOf(id);
            if (i >= 0) queue.splice(i, 1);
        },


        pending(id) {
            return (!!cur && cur.id === id) || queue.indexOf(id) >= 0;
        },

        stop() {
            stopEl();
            cur = null;
            queue = [];
            setDuck(false);
        },


        preload(...ids) {
            if (!canPlay || typeof fetch !== 'function') return;
            for (const id of ids)
                if (id in LINES) fetchClip(clipOf(id));
        },






        ready(ids) {
            if (!canPlay || typeof fetch !== 'function') return true;
            return ids.every((id) => {
                const c = clipOf(id);
                return !c.url || blobs.has(c.key);
            });
        },







        load(ids, timeout = 8) {
            if (!canPlay || typeof fetch !== 'function' || typeof URL === 'undefined' ||
                typeof URL.createObjectURL !== 'function') return Promise.resolve();
            const lang = currentLang();
            const all = Promise.all(ids.filter((id) => id in LINES).map((id) => fetchClip(clipOf(id, lang))));
            return new Promise((res) => {
                const tm = setTimeout(res, timeout * 1000);
                all.then(() => {
                    clearTimeout(tm);
                    res();
                });
            });
        },


        get remaining() {
            return cur ? Math.max(0, cur.dur - cur.t) : 0;
        },

        update(g) {
            const rdt = (g && g.time && g.time.realDt) || 0;
            if (!cur) {
                setDuck(false);
                return;
            }
            setDuck(true);




            if (cur.held && !el && (cur.heldT || 0) < HOLD_MAX) cur.heldT = (cur.heldT || 0) + rdt;
            else cur.t += rdt;



            if (el && ((game && game.audio && game.audio.hushed) || soundOff())) {
                try {
                    el.pause();
                } catch (e) {}
                el = null;
            }

            if (el && cur.stopAt && el.currentTime >= cur.stopAt) {
                try {
                    el.pause();
                } catch (e) {}
                el = null;
            }
            if (cur.t < cur.dur) return;
            stopEl();
            const next = queue.shift();
            if (next) begin(next);
            else {
                cur = null;
                setDuck(false);
            }
        },

        destroy() {
            voice.stop();
            els.clear();
        },
    };

    return voice;
}
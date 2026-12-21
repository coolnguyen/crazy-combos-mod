/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















import {
    mulberry32
} from '../shared.js';

const TAU = Math.PI * 2;
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);


const MINOR = [0, 2, 3, 5, 7, 8, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];







export const GROOVES = {
    elbowswing: {
        bpm: 134,
        beats: 16,
        root: 57,
        scale: MAJOR,
        prog: [0, 3, 4, 3],
        swing: 0,
        kick: 'x...x...x...x...',
        snare: '....x.......x...',
        hat: 'x.x.x.x.x.x.x.xo',
        bass: 'x..x..x.x..x..+.',
        stab: '..x...x...x...x.',
        arp: false,
        lead: 'chip',
    },
    sidewinder: {
        bpm: 154,
        beats: 12,
        root: 60,
        scale: MAJOR,
        prog: [0, 4, 5],
        kick: 'x...x...x...x...',
        snare: '....x.......x...',
        hat: 'xxxxxxxxxxxxxxxx',
        bass: 'x.x.x.x.x.x.x.x.',
        stab: '..x...x...x...x.',
        arp: true,
        lead: 'chip',
    },
    scissorstep: {
        bpm: 150,
        beats: 12,
        root: 55,
        scale: MAJOR,
        prog: [0, 0, 4],
        kick: 'x..x..x.x..x..x.',
        snare: '....x.......x..x',
        hat: 'x.xox.x.x.xox.x.',
        bass: 'x..x..x.x.+x..x.',
        stab: 'x.....x.....x...',
        arp: false,
        lead: 'chip',
    },
    noodlearms: {
        bpm: 150,
        beats: 16,
        root: 53,
        scale: MINOR,
        prog: [0, 5, 3, 4],
        kick: 'x.....x.x.......',
        snare: '....x.......x...',
        hat: 'x.xxx.xxx.xxx.xo',
        bass: 'x.....x.x..x....',
        stab: '....x.......x.x.',
        arp: false,
        lead: 'pluck',
    },
    circuitbreak: {
        bpm: 85,
        beats: 8,
        root: 57,
        scale: MINOR,
        prog: [0, 5],
        double: true,
        kick: 'x...x...x...x...',
        snare: '....x.......x...',
        hat: '..o...o...o...o.',
        bass: '.xx..xx..xx..xx.',
        stab: 'x..x..x...x..x..',
        arp: true,
        lead: 'saw',
    },
    floppyhop: {
        bpm: 143,
        beats: 12,
        root: 62,
        scale: MAJOR,
        prog: [0, 3, 4],
        kick: 'x.......x.......',
        snare: '....x.......x...',
        hat: 'x...x...x...x...',
        bass: 'x...x...x...x...',
        stab: '..x...x...x...x.',
        arp: false,
        lead: 'pluck',
    },
    fistpump: {
        bpm: 143,
        beats: 16,
        root: 52,
        scale: MINOR,
        prog: [0, 0, 5, 6],
        kick: 'x...x...x...x...',
        snare: '....x.......x...',
        hat: 'x.xox.xox.xox.xo',
        bass: 'x.xx..x.x.xx..x.',
        stab: '...x......x..x..',
        arp: false,
        lead: 'saw',
    },
    sharpsixteen: {
        bpm: 147,
        beats: 16,
        root: 58,
        scale: MINOR,
        prog: [0, 5, 6, 4],
        kick: 'x......x..x.....',
        snare: '....x.......x...',
        hat: 'x.xxx.x.xxx.x.xx',
        bass: 'x......x..x.....',
        stab: '..........x.....',
        arp: false,
        lead: 'bell',
    },
    heelswagger: {
        bpm: 94,
        beats: 8,
        root: 49,
        scale: MINOR,
        prog: [0, 5],
        kick: 'x......x..x.....',
        snare: '....x.......x...',
        hat: 'xxxxxxxxxxxxxxxx',
        bass: 'x......x..x...x.',
        stab: '',
        arp: false,
        lead: 'bell',
        trapHats: true,
    },
    smoothgroove: {
        bpm: 120,
        beats: 16,
        root: 56,
        scale: MINOR,
        prog: [0, 3, 5, 4],
        swing: 0.12,
        kick: 'x..x......x.....',
        snare: '....x.......x...',
        hat: 'x.x.x.x.x.x.x.x.',
        bass: 'x..x......x..x..',
        stab: '..x.....x.x.....',
        arp: false,
        lead: 'pluck',
    },
    pogostep: {
        bpm: 105,
        beats: 8,
        root: 54,
        scale: MINOR,
        prog: [0, 6],
        kick: 'x..x..x...x..x..',
        snare: '....x.......x...',
        hat: 'x.xox.xox.xox.xo',
        bass: 'x..x..x.x.x..x..',
        stab: '..x.....',
        arp: false,
        lead: 'saw',
        double: false,
    },
    discopoint: {
        bpm: 105,
        beats: 8,
        root: 57,
        scale: MAJOR,
        prog: [0, 5],
        kick: 'x...x...x...x...',
        snare: '....x.......x...',
        hat: '..o...o...o...o.',
        bass: 'x.+.x.+.x.+.x.+.',
        stab: '.x.x.x.x.x.x.x.x',
        arp: false,
        lead: 'chip',
        disco: true,
    },
};



function addKick(buf, sr, at, gain) {
    const n = Math.floor(0.32 * sr);
    let ph = 0;
    for (let i = 0; i < n; i++) {
        const t = i / sr;
        const f = 48 + 110 * Math.exp(-t * 28);
        ph += TAU * f / sr;
        const env = Math.exp(-t * 11) * (t < 0.002 ? t / 0.002 : 1);
        const click = i < 60 ? (1 - i / 60) * 0.35 : 0;
        add(buf, at + i, (Math.sin(ph) + click) * env * gain);
    }
}

function addSnare(buf, sr, at, gain, rng, clap) {
    const n = Math.floor(0.24 * sr);
    let lp = 0;
    for (let i = 0; i < n; i++) {
        const t = i / sr;
        const noise = rng() * 2 - 1;
        lp += (noise - lp) * 0.45;
        const hp = noise - lp;
        let env = Math.exp(-t * (clap ? 16 : 22));
        if (clap) env *= t < 0.03 ? (0.6 + 0.4 * Math.cos(t * TAU * 100)) : 1;
        const tone = Math.sin(TAU * 185 * t) * Math.exp(-t * 40) * (clap ? 0.2 : 0.55);
        add(buf, at + i, (hp * 0.8 + tone) * env * gain);
    }
}

function addHat(buf, sr, at, gain, rng, open) {
    const n = Math.floor((open ? 0.16 : 0.045) * sr);
    let lp = 0;
    for (let i = 0; i < n; i++) {
        const t = i / sr;
        const noise = rng() * 2 - 1;
        lp += (noise - lp) * 0.7;
        const env = Math.exp(-t * (open ? 18 : 90));
        add(buf, at + i, (noise - lp) * env * gain);
    }
}

function addBass(buf, sr, at, len, midi, gain) {
    const f = mtof(midi);
    const n = Math.floor(len * sr);
    let ph = 0,
        lp = 0;
    for (let i = 0; i < n; i++) {
        const t = i / sr;
        ph = (ph + f / sr) % 1;
        const saw = ph * 2 - 1;
        const sq = ph < 0.5 ? 1 : -1;
        const cut = 0.05 + 0.25 * Math.exp(-t * 14);
        lp += ((saw * 0.6 + sq * 0.4) - lp) * cut;
        const env = Math.min(1, t / 0.004) * Math.min(1, (len - t) / 0.02) * (0.75 + 0.25 * Math.exp(-t * 8));
        add(buf, at + i, (lp + Math.sin(TAU * f * t) * 0.5) * env * gain);
    }
}

function addTone(buf, sr, at, len, midi, gain, kind) {
    const f = mtof(midi);
    const n = Math.floor(len * sr);
    let ph = 0,
        lp = 0;
    for (let i = 0; i < n; i++) {
        const t = i / sr;
        ph = (ph + f / sr) % 1;
        let s;
        if (kind === 'chip') s = ph < 0.25 ? 1 : -0.33;
        else if (kind === 'saw') s = (ph * 2 - 1) * 0.7 + Math.sin(TAU * f * 1.005 * t) * 0.3;
        else if (kind === 'bell') s = Math.sin(ph * TAU) + 0.4 * Math.sin(ph * TAU * 3.01) * Math.exp(-t * 9);
        else s = Math.sin(ph * TAU) * 0.7 + (ph * 2 - 1) * 0.3;
        lp += (s - lp) * (kind === 'saw' ? 0.18 + 0.4 * Math.exp(-t * 12) : 0.5);
        const dec = kind === 'bell' ? 7 : kind === 'pluck' ? 12 : 9;
        const env = Math.min(1, t / 0.003) * Math.exp(-t * dec) * Math.min(1, (len - t) / 0.015);
        add(buf, at + i, lp * env * gain);
    }
}

let wrapN = 0;

function add(buf, i, v) {
    buf[((i % wrapN) + wrapN) % wrapN] += v;
}



const cache = new Map();

export function renderGroove(id, sr = 22050) {
    const g = GROOVES[id];
    if (!g) return null;
    const key = `${id}@${sr}`;
    if (cache.has(key)) return cache.get(key);

    const beat = 60 / g.bpm;
    const dur = g.beats * beat;
    const n = Math.round(dur * sr);
    const buf = new Float32Array(n);
    wrapN = n;
    const rng = mulberry32(0xda7ce ^ id.length * 7919 ^ id.charCodeAt(0));

    const stepsPerBeat = g.double ? 8 : 4;
    const step = beat / stepsPerBeat;
    const totalSteps = g.beats * stepsPerBeat;
    const barSteps = 16;
    const at = (s) => {
        const sw = s % 2 === 1 ? (g.swing || 0) * step : 0;
        return Math.round((s * step + sw) * sr);
    };
    const chordOf = (bar) => {
        const deg = g.prog[bar % g.prog.length];
        const sc = g.scale;
        return [0, 2, 4].map((o) => {
            const d = deg + o;
            return g.root + sc[d % 7] + 12 * Math.floor(d / 7);
        });
    };

    for (let s = 0; s < totalSteps; s++) {
        const p = s % barSteps;
        const bar = Math.floor(s / barSteps);
        const chord = chordOf(bar);
        const t0 = at(s);
        const ch = (pat) => (pat && pat.length ? pat[p % pat.length] : '.');

        if (ch(g.kick) !== '.') addKick(buf, sr, t0, 0.9);
        if (ch(g.snare) !== '.') addSnare(buf, sr, t0, 0.5, rng, g.disco || g.bpm < 110);
        const h = ch(g.hat);
        if (h !== '.') {
            addHat(buf, sr, t0, h === 'o' ? 0.22 : 0.14 * (p % 4 === 2 ? 1.2 : 0.85), rng, h === 'o');
            if (g.trapHats && p % 8 === 6) {
                for (let r = 1; r < 3; r++) addHat(buf, sr, t0 + Math.round(r * step * sr / 3), 0.1, rng, false);
            }
        }
        const b = ch(g.bass);
        if (b !== '.') {
            addBass(buf, sr, t0, step * 1.8, chord[0] - 24 + (b === '+' ? 12 : 0), 0.34);
        }
        if (ch(g.stab) !== '.') {
            for (const m of chord) addTone(buf, sr, t0, step * 1.6, m, 0.07, g.lead === 'bell' ? 'pluck' : g.lead);
        }
        if (g.arp) {
            const m = chord[s % 3] + 12;
            addTone(buf, sr, t0, step * 0.9, m, 0.06, g.lead);
        }

        if (!g.arp && (p === 0 || p === 3 || p === 6 || p === 10) && bar % 2 === 1) {
            const m = chord[(p / 3 | 0) % 3] + 12;
            addTone(buf, sr, t0, step * 2.5, m, 0.08, g.lead);
        }
    }


    let peak = 0;
    for (let i = 0; i < n; i++) {
        const v = Math.tanh(buf[i] * 1.2);
        buf[i] = v;
        const a = v < 0 ? -v : v;
        if (a > peak) peak = a;
    }
    const k = peak > 1e-6 ? 0.7 / peak : 1;
    for (let i = 0; i < n; i++) buf[i] *= k;

    const out = {
        samples: buf,
        sr,
        dur,
        bpm: g.bpm
    };
    cache.set(key, out);
    return out;
}
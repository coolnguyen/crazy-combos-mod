/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
























import {
    HEAD_R
} from '../render/avatar.js';
import {
    N_
} from '../i18n.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const frac = (x) => x - Math.floor(x);
const mix = (a, b, k) => a + (b - a) * k;
const easeOut = (x) => 1 - (1 - x) * (1 - x) * (1 - x);



const NEUTRAL = {
    hx: 0,
    hy: 0,
    lean: 0,
    tilt: 0,
    lhx: -34,
    lhy: 8,
    rhx: 34,
    rhy: 8,
    lfx: -20,
    lfy: 0,
    rfx: 20,
    rfy: 0,
    le: 1,
    re: 1,
    ko: 1,
};


function expand(src) {
    const o = {};
    for (const k in src) {
        const v = src[k];
        if (k === 'lh' || k === 'rh' || k === 'lf' || k === 'rf') {
            o[k + 'x'] = v[0];
            o[k + 'y'] = v[1];
        } else o[k] = v;
    }
    return o;
}





function track(loop, frames) {
    const out = [];
    let prev = NEUTRAL;
    const sorted = frames.slice().sort((a, b) => a[0] - b[0]);
    for (const [b, f] of sorted) {
        const full = Object.assign({}, prev, expand(f), {
            b
        });
        out.push(full);
        prev = full;
    }
    return {
        loop,
        frames: out
    };
}


function sample(P, trk, lb) {
    const F = trk.frames;
    const n = F.length;
    let i = n - 1;
    for (let j = 0; j < n; j++) {
        if (F[j].b <= lb) i = j;
        else break;
    }
    if (lb < F[0].b) i = n - 1;
    const a = F[i];
    const bNext = i + 1 < n ? F[i + 1].b : F[0].b + trk.loop;
    const c = i + 1 < n ? F[i + 1] : F[0];
    let bA = a.b;
    let x = lb;
    if (lb < bA) x += trk.loop;
    const span = bNext - bA;
    const e = span > 1e-6 ? easeOut(clamp((x - bA) / span, 0, 1)) : 1;
    P.hipX = mix(a.hx, c.hx, e);
    P.hipY = mix(a.hy, c.hy, e);
    P.lean = mix(a.lean, c.lean, e);
    P.headTilt = mix(a.tilt, c.tilt, e);
    P.lhx = mix(a.lhx, c.lhx, e);
    P.lhy = mix(a.lhy, c.lhy, e);
    P.rhx = mix(a.rhx, c.rhx, e);
    P.rhy = mix(a.rhy, c.rhy, e);
    P.lfx = mix(a.lfx, c.lfx, e);
    P.lfy = mix(a.lfy, c.lfy, e);
    P.rfx = mix(a.rfx, c.rfx, e);
    P.rfy = mix(a.rfy, c.rfy, e);
    const s = e < 0.5 ? a : c;
    P.lElbow = s.le;
    P.rElbow = s.re;
    P.kneeOut = s.ko;
}


function hold(frames, b, len, f) {
    frames.push([b, f], [b + len, f]);
}



function dance(o) {
    const beatSec = 60 / o.bpm;
    const dur = o.beats * beatSec;
    const trk = o.track;
    return {
        id: o.id,
        name: o.name,
        price: o.price,
        tier: o.tier,
        blurb: o.blurb,
        dur,
        bpm: o.bpm,
        beats: o.beats,
        loop: trk.loop,
        music: o.id,
        dance: true,
        pose(P, u, t, k) {
            const b = clamp(u, 0, 1) * o.beats;
            const lb = b % trk.loop;
            sample(P, trk, lb);

            const rate = o.bounceRate || 1;
            P.hipY += (o.bounce == null ? 5 : o.bounce) * (0.5 + 0.5 * Math.cos(TAU * b * rate));
            if (o.extra) o.extra(P, b, lb);
            P.lfy = Math.min(0, P.lfy);
            P.rfy = Math.min(0, P.rfy);
            P.mouth = o.mouth || 'grin';
            P.eyes = o.eyes || 'open';
            P.blush = o.blush || 0;
            if (o.face) o.face(P, b, lb);
        },
        fx(ctx, J, u, t, k, et, facing, colour) {
            const b = clamp(u, 0, 1) * o.beats;
            notes(ctx, J, b, k, o.noteColour || '#ffe9a8');
            if (o.fx) o.fx(ctx, J, b, b % trk.loop, k, facing, colour);
        },
    };
}


function notes(ctx, J, b, k, colour) {
    if (k <= 0.05) return;
    ctx.save();
    const A = ctx.globalAlpha;
    for (let i = 0; i < 2; i++) {
        const ph = frac(b / 4 + i * 0.5);
        const side = i === 0 ? 1 : -1;
        const x = J.headX + side * (58 + ph * 26) + Math.sin(ph * TAU) * 6;
        const y = J.headY - 20 - ph * 70;
        ctx.globalAlpha = A * k * Math.sin(ph * Math.PI) * 0.9;
        ctx.fillStyle = colour;
        ctx.strokeStyle = colour;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x, y, 7, 5, -0.4, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + 6, y - 1);
        ctx.lineTo(x + 6, y - 26);
        ctx.lineTo(x + 15, y - 20);
        ctx.stroke();
    }
    ctx.restore();
}


const HIP_L = [-26, -4];
const HANG_L = [-34, 8],
    HANG_R = [34, 8];



const defaultTrack = (() => {
    const f = [];
    f.push([0, {
        lean: 0.1,
        rh: [-8, -30],
        lh: [10, -45],
        le: 1,
        re: 1
    }]);
    f.push([0.5, {
        rh: [40, 6]
    }]);
    f.push([1, {
        rh: [-8, -30]
    }]);
    f.push([1.5, {
        rh: [40, 6]
    }]);

    f.push([2, {
        lean: 0.05,
        lh: [-28, -42],
        rh: [26, -36]
    }]);
    f.push([2.5, {
        lh: [22, -46],
        rh: [-24, -40]
    }]);
    f.push([3, {
        lh: [-28, -42],
        rh: [26, -36]
    }]);
    f.push([3.5, {
        lh: [22, -46],
        rh: [-24, -40]
    }]);

    f.push([4, {
        lean: 0,
        hy: 10,
        lh: [-42, -100],
        rh: [42, -100],
        le: -1,
        re: -1
    }]);
    f.push([4.7, {
        hy: 8,
        lh: [-46, -104],
        rh: [46, -104]
    }]);

    f.push([5, {
        hy: 0,
        lean: 0.08,
        lh: [-16, 22],
        rh: [16, 22],
        le: 1,
        re: 1
    }]);
    f.push([5.5, {
        lh: [-18, -4],
        rh: [18, -4]
    }]);

    f.push([6, {
        lean: -0.05,
        lh: HIP_L,
        rh: [84, -56]
    }]);
    f.push([6.5, {
        rh: [76, -70]
    }]);
    f.push([7, {
        rh: [84, -56]
    }]);
    f.push([7.5, {
        rh: [76, -70]
    }]);
    f.push([7.9, {
        lean: 0.05,
        lh: [10, -45],
        rh: [-8, -30]
    }]);
    return track(8, f);
})();

const elbowSwing = dance({
    id: 'elbowswing',
    name: N_('ELBOW SWING'),
    price: 250,
    tier: 'COMMON',
    bpm: 134,
    beats: 16,
    blurb: N_('Elbows out, knees loose, pleased with itself.'),
    track: defaultTrack,
    bounce: 4,
    bounceRate: 2,
    extra(P, b, lb) {

        const jog = lb < 4 || (lb >= 5 && lb < 6) ? 1 : 0;
        const knee = lb >= 6 ? 1 : 0;
        const lift = Math.sin(frac(b * 2) * Math.PI);
        if (Math.floor(b * 2) % 2 === 0) {
            P.lfy -= (jog * 26 + knee * 34) * lift;
            P.lfx += jog * 6 * lift;
        } else {
            P.rfy -= (jog * 26 + knee * 34) * lift;
            P.rfx -= jog * 6 * lift;
        }
    },
    face(P, b, lb) {
        P.eyes = lb >= 4 && lb < 5 ? 'happy' : 'open';
    },
});


const flossTrack = track(2, [
    [0, {
        hx: 10,
        lean: -0.08,
        lh: [-44, 12],
        rh: [-28, 18],
        lf: [-22, 0],
        rf: [22, 0]
    }],
    [0.5, {
        hx: 0,
        lean: 0,
        lh: [-6, 26],
        rh: [6, 26]
    }],
    [1, {
        hx: -10,
        lean: 0.08,
        lh: [28, 18],
        rh: [44, 12]
    }],
    [1.5, {
        hx: 0,
        lean: 0,
        lh: [-6, 26],
        rh: [6, 26]
    }],
]);
const sidewinder = dance({
    id: 'sidewinder',
    name: N_('SIDEWINDER'),
    price: 800,
    tier: 'EPIC',
    bpm: 154,
    beats: 12,
    blurb: N_('Arms one way, hips the other. Fast.'),
    track: flossTrack,
    bounce: 4,
    bounceRate: 2,
    mouth: 'grin',
    face(P, b) {
        P.look = Math.sin(b * Math.PI) * 0.4;
    },
});


const takeLTrack = track(2, [
    [0, {
        lean: -0.1,
        tilt: 0.12,
        hy: 6,
        lh: [-6, -118],
        le: -1,
        rh: [20, -26],
        lf: [-16, 0],
        rf: [92, -60]
    }],
    [0.5, {
        hy: -18,
        rh: [28, -6],
        lf: [-24, -8],
        rf: [26, -14]
    }],
    [1, {
        hy: 6,
        tilt: -0.04,
        rh: [20, -26],
        lf: [-92, -60],
        rf: [16, 0]
    }],
    [1.5, {
        hy: -18,
        rh: [28, -6],
        lf: [-26, -14],
        rf: [24, -8]
    }],
]);
const scissorStep = dance({
    id: 'scissorstep',
    name: N_('SCISSOR STEP'),
    price: 600,
    tier: 'RARE',
    bpm: 150,
    beats: 12,
    blurb: N_('Hand on the brow, legs scissoring. Rude.'),
    track: takeLTrack,
    bounce: 0,
    mouth: 'grin',
    eyes: 'squint',
    fx(ctx, J, b, lb, k, facing, colour) {

        ctx.save();
        ctx.globalAlpha *= k;
        ctx.strokeStyle = 'rgba(10,8,14,0.9)';
        ctx.lineCap = 'round';
        ctx.lineWidth = 11;
        const x = J.lhX + 6,
            y = J.lhY;
        ctx.beginPath();
        ctx.moveTo(x, y - 30);
        ctx.lineTo(x, y);
        ctx.lineTo(x + 22, y);
        ctx.stroke();
        ctx.strokeStyle = '#ffe9a8';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x, y - 30);
        ctx.lineTo(x, y);
        ctx.lineTo(x + 22, y);
        ctx.stroke();
        ctx.restore();
    },
});


const ojTrack = (() => {
    const f = [];
    const base = {
        hx: 0,
        hy: 18,
        lean: 0,
        lf: [-62, 0],
        rf: [62, 0],
        le: 1,
        re: 1
    };
    const pumpA = {
        lh: [-40, -26],
        rh: [12, 16]
    };
    const pumpB = {
        lh: [-12, 16],
        rh: [40, -26]
    };
    f.push([0, Object.assign({}, base, pumpA)]);
    f.push([1, pumpB]);
    f.push([2, pumpA]);
    f.push([3, pumpB]);
    f.push([4, {
        lh: [-30, -136],
        rh: [30, -136],
        le: -1,
        re: -1
    }]);
    f.push([5, {
        lh: [-42, -130],
        rh: [42, -130]
    }]);
    f.push([6, Object.assign({
        le: 1,
        re: 1
    }, pumpA)]);
    f.push([7, pumpB]);

    f.push([8, {
        hx: -22,
        hy: 34,
        lean: -0.16,
        lf: [-44, 0],
        rf: [70, 0],
        lh: [-80, -52],
        rh: [80, -52],
        le: -1,
        re: -1
    }]);
    f.push([9, {
        lh: [-82, -40],
        rh: [82, -40]
    }]);

    f.push([10, {
        hx: 22,
        lean: 0.16,
        lf: [-70, 0],
        rf: [44, 0],
        lh: [-80, -52],
        rh: [80, -52]
    }]);
    f.push([11, {
        lh: [-82, -40],
        rh: [82, -40]
    }]);
    f.push([12, Object.assign({}, base, pumpA)]);
    f.push([13, pumpB]);
    f.push([14, pumpA]);
    f.push([15, {
        lh: [-22, -96],
        rh: [22, -96],
        le: -1,
        re: -1
    }]);
    return track(16, f);
})();
const noodleArms = dance({
    id: 'noodlearms',
    name: N_('NOODLE ARMS'),
    price: 1300,
    tier: 'LEGENDARY',
    bpm: 150,
    beats: 16,
    blurb: N_('Knees knocking, arms flapping, zero shame.'),
    track: ojTrack,
    bounce: 7,
    extra(P, b, lb) {
        if (lb < 8 || lb >= 12) P.kneeOut = Math.floor(b) % 2 === 0 ? -1 : 1;
        if (lb >= 4 && lb < 6) {
            const w = Math.sin(b * TAU * 4) * 7;
            P.lhx += w;
            P.rhx -= w;
        }
        if (lb >= 8 && lb < 12) {
            const s = Math.sin(b * TAU * 2) * 10;
            P.lhy += s;
            P.rhy += s;
        }
    },
    mouth: 'open',
    eyes: 'happy',
    blush: 0.4,
});


const electroTrack = track(8, [
    [0, {
        hy: 8,
        lean: 0,
        lh: [-26, -140],
        rh: [26, -140],
        le: -1,
        re: -1,
        lf: [-22, 0],
        rf: [22, 0]
    }],
    [0.5, {
        hy: -22,
        lean: 0.15,
        lf: [-20, -16],
        rf: [24, -16]
    }],
    [1, {
        hy: 8,
        lean: 0.1,
        lh: [-30, 6],
        rh: [30, 6],
        le: 1,
        re: 1,
        lf: [-22, 0],
        rf: [22, 0]
    }],

    [2, {
        hy: 0,
        lean: 0,
        lh: [12, -40],
        rh: [-12, -44],
        lf: [-32, 0],
        rf: [10, -12]
    }],
    [2.5, {
        lh: [-30, -34],
        rh: [30, -34],
        lf: [-10, -12],
        rf: [32, 0]
    }],
    [3, {
        lh: [12, -40],
        rh: [-12, -44],
        lf: [-32, 0],
        rf: [10, -12]
    }],
    [3.5, {
        lh: [-30, -34],
        rh: [30, -34],
        lf: [-10, -12],
        rf: [32, 0]
    }],

    [4, {
        hy: 14,
        lf: [-46, 0],
        rf: [46, 0],
        lh: [-46, -62],
        rh: [46, -62],
        le: -1,
        re: -1
    }],

    [5, {
        hy: 2,
        lf: [-22, 0],
        rf: [-4, -52],
        lh: [12, -14],
        rh: [44, -42],
        le: 1,
        re: -1
    }],

    [6, {
        hx: 24,
        lf: [-12, 0],
        rf: [70, 0],
        lh: [10, -46],
        rh: [84, -58],
        le: 1,
        re: 1
    }],
    [7, {
        hx: 0,
        hy: 14,
        lf: [-22, 0],
        rf: [22, 0],
        lh: [-26, 0],
        rh: [26, 0]
    }],
    [7.6, {
        hy: -10
    }],
]);
const circuitBreak = dance({
    id: 'circuitbreak',
    name: N_('CIRCUIT BREAK'),
    price: 1200,
    tier: 'LEGENDARY',
    bpm: 85,
    beats: 8,
    blurb: N_('Springy, sharp and a little bit robotic.'),
    track: electroTrack,
    bounce: 4,
    bounceRate: 2,
    mouth: 'grin',
    face(P, b, lb) {
        P.eyes = lb < 1 || (lb >= 4 && lb < 5) ? 'wide' : 'open';
    },
});


const matesTrack = track(2, [
    [0, {
        hy: 4,
        hx: -6,
        tilt: 0.15,
        lf: [-15, 0],
        rf: [22, -56],
        lh: [-43, -14],
        rh: [43, -14],
        le: -1,
        re: -1
    }],
    [0.5, {
        hy: -18,
        lf: [-16, -12],
        rf: [12, -40],
        lh: [-45, -34],
        rh: [45, -34]
    }],
    [1, {
        hy: 4,
        hx: 6,
        tilt: -0.15,
        lf: [-22, -56],
        rf: [15, 0],
        lh: [-43, -14],
        rh: [43, -14]
    }],
    [1.5, {
        hy: -18,
        lf: [-12, -40],
        rf: [16, -12],
        lh: [-45, -34],
        rh: [45, -34]
    }],
]);
const floppyHop = dance({
    id: 'floppyhop',
    name: N_('FLOPPY HOP'),
    price: 500,
    tier: 'RARE',
    bpm: 143,
    beats: 12,
    blurb: N_('Floppy wings, one knee up, hop hop hop.'),
    track: matesTrack,
    bounce: 0,
    mouth: 'o',
    eyes: 'wide',
    face(P, b) {
        P.look = Math.sin(b * Math.PI) * 0.8;
    },
});


const hypeTrack = (() => {
    const f = [];
    for (let i = 0; i < 4; i++) {
        f.push([i, {
            hx: 6,
            lh: HANG_L,
            le: 1,
            rh: [40, -112],
            re: -1,
            lf: [-20, 0],
            rf: [20, 0],
            hy: 0
        }]);
        f.push([i + 0.5, {
            rh: [58, -60]
        }]);
    }
    for (let i = 4; i < 6; i++) {
        f.push([i, {
            hx: -6,
            rh: HANG_R,
            re: 1,
            lh: [-40, -112],
            le: -1
        }]);
        f.push([i + 0.5, {
            lh: [-58, -60]
        }]);
    }
    f.push([6, {
        hx: 0,
        hy: -6,
        lh: [-20, 0],
        rh: [20, 0],
        le: 1,
        re: 1,
        lf: [-20, 0],
        rf: [56, -36]
    }]);
    f.push([6.5, {
        lf: [-56, -36],
        rf: [20, 0]
    }]);
    f.push([7, {
        lf: [-20, 0],
        rf: [56, -36]
    }]);
    f.push([7.5, {
        lf: [-56, -36],
        rf: [20, 0]
    }]);
    return track(8, f);
})();
const fistPump = dance({
    id: 'fistpump',
    name: N_('FIST PUMP'),
    price: 850,
    tier: 'EPIC',
    bpm: 143,
    beats: 16,
    blurb: N_('Fist pumps and kick steps. All engine.'),
    track: hypeTrack,
    bounce: 6,
    mouth: 'grin',
    eyes: 'happy',
    blush: 0.3,
    face(P, b) {
        P.headTilt += Math.sin(b * TAU) * 0.05;
    },
});


const renegadeTrack = (() => {
    const f = [];
    const H = 0.62;
    const pop = (i) => (i % 2 === 0 ? 6 : -6);
    hold(f, 0, H, {
        hx: pop(0),
        lh: [-5, -100],
        rh: [5, -100],
        le: -1,
        re: -1
    });
    hold(f, 1, H, {
        hx: pop(1),
        lh: [-30, -20],
        le: 1,
        rh: [80, -46],
        re: 1
    });
    hold(f, 2, H, {
        hx: pop(2),
        lh: [-12, -46],
        rh: [12, -40]
    });
    hold(f, 3, H, {
        hx: pop(3),
        lh: [-20, -30],
        rh: [62, -118],
        re: -1
    });
    hold(f, 4, 1.62, {
        hx: pop(4),
        lh: HANG_L,
        rh: [30, -140]
    });
    f.push([6, {
        hx: pop(6),
        rh: [12, -116],
        lh: [-30, -10]
    }]);
    f.push([6.6, {
        rh: [12, -74]
    }]);
    hold(f, 7, H, {
        hx: 10,
        lh: [22, -50],
        rh: [-22, -46],
        re: 1
    });
    hold(f, 8, H, {
        hx: pop(8),
        lh: [-62, -30],
        rh: [20, -40]
    });
    hold(f, 9, H, {
        hx: pop(9),
        lh: [-62, -30],
        rh: [62, -30]
    });
    hold(f, 10, H, {
        hx: pop(10),
        lh: HANG_L,
        rh: [36, -140],
        re: -1
    });
    hold(f, 11, H, {
        hx: 8,
        lh: HIP_L,
        rh: [-20, -56],
        re: 1
    });
    f.push([12, {
        hx: 0,
        lh: [-30, -104],
        rh: [30, -104],
        le: -1,
        re: -1
    }]);
    f.push([12.6, {
        lh: [-76, -98],
        rh: [76, -98]
    }]);
    hold(f, 13, H, {
        lh: [-6, -142],
        rh: [6, -142]
    });
    hold(f, 14, H, {
        hx: pop(14),
        lh: [-30, -124],
        rh: [30, -124]
    });
    hold(f, 15, 0.8, {
        hx: 6,
        tilt: 0.16,
        lh: HANG_L,
        le: 1,
        rh: [22, -118],
        re: -1
    });
    return track(16, f);
})();
const sharpSixteen = dance({
    id: 'sharpsixteen',
    name: N_('SHARP SIXTEEN'),
    price: 1600,
    tier: 'LEGENDARY',
    bpm: 147,
    beats: 16,
    blurb: N_('Sixteen sharp hits, not one of them late.'),
    track: renegadeTrack,
    bounce: 3,
    extra(P, b, lb) {
        if (lb >= 2 && lb < 3) {
            const a = b * TAU * 2;
            P.lhx += Math.cos(a) * 9;
            P.lhy += Math.sin(a) * 9;
            P.rhx -= Math.cos(a) * 9;
            P.rhy -= Math.sin(a) * 9;
        }
        if (lb >= 4 && lb < 6) P.rhx += Math.sin((lb - 4) * Math.PI * 2) * 26;
    },
    mouth: 'smile',
    face(P, b, lb) {
        P.eyes = lb >= 15 ? 'squint' : 'open';
        P.mouth = lb >= 13 && lb < 14 ? 'grin' : 'smile';
    },
});


const griddyTrack = (() => {
    const f = [];
    for (let i = 0; i < 6; i++) {
        const right = i % 2 === 0;
        const s = right ? 1 : -1;
        f.push([i, {
            hy: 6,
            lean: 0.06 * s,
            tilt: 0.06 * s,
            lf: right ? [-18, 0] : [-48, 0],
            rf: right ? [48, 0] : [18, 0],
            lh: right ? [-46, -14] : [-30, 16],
            rh: right ? [30, 16] : [46, -14],
            le: 1,
            re: 1,
        }]);
        f.push([i + 0.5, {
            hy: -12,
            lf: [-22, -10],
            rf: [22, -10]
        }]);
    }
    hold(f, 6, 1.9, {
        hy: 2,
        lean: 0,
        tilt: 0.08,
        lf: [-18, 0],
        rf: [18, 0],
        lh: [-14, -104],
        rh: [14, -104],
        le: -1,
        re: -1,
    });
    return track(8, f);
})();
const heelSwagger = dance({
    id: 'heelswagger',
    name: N_('HEEL SWAGGER'),
    price: 1800,
    tier: 'LEGENDARY',
    bpm: 94,
    beats: 8,
    blurb: N_('Heel taps, low swagger, hands out wide.'),
    track: griddyTrack,
    bounce: 2,
    extra(P, b, lb) {
        if (lb >= 6) P.headTilt += Math.sin(b * TAU * 2) * 0.08;
    },
    mouth: 'grin',
    face(P, b, lb) {
        P.eyes = lb >= 6 ? 'wide' : 'squint';
    },
    fx(ctx, J, b, lb, k) {
        const on = k * clamp((lb - 6.05) / 0.15, 0, 1) * clamp((7.95 - lb) / 0.12, 0, 1);
        if (on <= 0.01) return;
        ctx.save();
        ctx.globalAlpha *= on;
        ctx.strokeStyle = '#f6f6fa';
        ctx.lineWidth = 5;
        for (let s = -1; s <= 1; s += 2) {
            ctx.beginPath();
            ctx.arc(J.headX + s * HEAD_R * 0.4, J.headY - HEAD_R * 0.1, HEAD_R * 0.36, 0, TAU);
            ctx.stroke();
        }
        ctx.restore();
    },
});


const scenarioTrack = track(16, [
    [0, {
        lh: [-30, -2],
        rh: [30, -2],
        lf: [-20, 0],
        rf: [20, 0]
    }],
    [0.5, {
        lh: [-26, 6],
        rh: [26, 6]
    }],
    [1, {
        lh: [-30, -2],
        rh: [30, -2]
    }],
    [1.5, {
        lh: [-28, 26],
        rh: [28, 26]
    }],
    [2, {
        lh: [-6, -10],
        rh: [6, -14]
    }],
    [2.5, {
        lh: [6, -12],
        rh: [-6, -10]
    }],
    [3, {
        lh: [-60, -4],
        rh: [60, -4]
    }],
    [4, {
        lh: [-26, -4],
        rh: [8, -92],
        re: -1
    }],
    [5.8, {
        lh: [-26, -4],
        rh: [8, -92]
    }],

    [6, {
        lf: [-6, 0],
        rf: [12, 0],
        lh: [8, -44],
        rh: [16, -40],
        re: 1,
        lean: 0.05
    }],
    [6.5, {
        hx: 12
    }],
    [7, {
        hx: 0
    }],
    [7.5, {
        hx: 12
    }],

    [8, {
        hx: 0,
        rh: [22, -126],
        re: -1,
        lf: [-14, -44],
        lean: -0.05
    }],
    [9.8, {
        rh: [26, -120]
    }],

    [10, {
        hx: -10,
        hy: 34,
        lean: -0.1,
        lf: [-24, 0],
        rf: [80, 0],
        lh: [-80, -40],
        rh: [80, -40],
        re: 1
    }],
    [11.8, {
        lh: [-82, -34],
        rh: [82, -34]
    }],

    [12, {
        hx: 0,
        hy: -8,
        lean: 0,
        lf: [-15, 0],
        rf: [26, -50],
        lh: [-43, -14],
        rh: [43, -14],
        le: -1,
        re: -1
    }],
    [13, {
        hy: 2,
        rf: [24, -44]
    }],
    [14, {
        hy: 0,
        lf: [-20, 0],
        rf: [20, 0],
        lh: HANG_L,
        rh: HANG_R,
        le: 1,
        re: 1
    }],
]);
const smoothGroove = dance({
    id: 'smoothgroove',
    name: N_('SMOOTH GROOVE'),
    price: 1450,
    tier: 'LEGENDARY',
    bpm: 120,
    beats: 16,
    blurb: N_('Cool, loose, and it never misses the beat.'),
    track: scenarioTrack,
    bounce: 4,
    extra(P, b, lb) {
        if (lb >= 4 && lb < 6) P.hipX += Math.sin(b * TAU * 2) * 4;
    },
    mouth: 'smile',
    eyes: 'squint',
});


const billyTrack = track(4, [
    [0, {
        hx: 6,
        lf: [-36, -40],
        rf: [20, 0],
        lh: [10, -10],
        rh: [56, -16],
        le: 1,
        re: 1
    }],
    [1, {
        hx: 0,
        lf: [-22, 0],
        rf: [22, 0],
        lh: [-18, -42],
        rh: [18, -42]
    }],
    [2, {
        hx: -6,
        lf: [-20, 0],
        rf: [36, -40],
        lh: [-56, -16],
        rh: [-10, -10]
    }],
    [3, {
        hx: 0,
        lf: [-22, 0],
        rf: [22, 0],
        lh: [-15, 20],
        rh: [15, 20]
    }],
    [3.5, {
        lh: [-18, -10],
        rh: [18, -10]
    }],
]);
const pogoStep = dance({
    id: 'pogostep',
    name: N_('POGO STEP'),
    price: 900,
    tier: 'EPIC',
    bpm: 105,
    beats: 8,
    blurb: N_('Never stops bouncing. Ever.'),
    track: billyTrack,
    bounce: 7,
    bounceRate: 2,
    mouth: 'grin',
    eyes: 'happy',
    face(P, b) {
        P.headTilt += Math.sin(b * TAU) * 0.06;
    },
});


const boogieTrack = track(8, [
    [0, {
        hy: 14,
        lf: [-46, 0],
        rf: [46, 0],
        lh: [-60, 2],
        rh: [60, -118],
        le: 1,
        re: -1,
        ko: 1
    }],
    [1, {
        lh: [-60, -118],
        rh: [60, 2],
        le: -1,
        re: 1
    }],
    [2, {
        lh: [-40, -62],
        rh: [40, -62],
        le: -1,
        re: -1
    }],
    [2.5, {
        lh: [-50, -72],
        rh: [50, -72]
    }],
    [3, {
        lh: [-40, -62],
        rh: [40, -62]
    }],
    [3.5, {
        lh: [-50, -72],
        rh: [50, -72]
    }],
    [4, {
        hy: 6,
        hx: 16,
        lean: -0.12,
        lf: [-6, 0],
        rf: [46, 0],
        lh: HANG_L,
        rh: [36, -140],
        le: 1,
        re: -1,
        tilt: 0.12
    }],
    [5, {
        hx: -16,
        lean: 0.12,
        lf: [-46, 0],
        rf: [6, 0],
        lh: [-36, -140],
        rh: HANG_R,
        le: -1,
        re: 1,
        tilt: -0.12
    }],
    [6, {
        hx: 0,
        lean: 0,
        tilt: 0,
        hy: 28,
        lf: [-40, 0],
        rf: [40, 0],
        lh: [-38, 16],
        rh: [38, 16],
        le: 1,
        re: 1
    }],
    [7, {
        hy: -14,
        lf: [-26, -8],
        rf: [26, -8],
        lh: [-26, -40],
        rh: [26, -40]
    }],
    [7.6, {
        hy: 4,
        lf: [-40, 0],
        rf: [40, 0]
    }],
]);
const discoPoint = dance({
    id: 'discopoint',
    name: N_('DISCO POINT'),
    price: 950,
    tier: 'EPIC',
    bpm: 105,
    beats: 8,
    blurb: N_('Disco points, raise the roof, big grin.'),
    track: boogieTrack,
    bounce: 6,
    extra(P, b, lb) {
        if (lb >= 2 && lb < 4) P.kneeOut = -1;
        if (lb >= 4 && lb < 4.75) P.rhx += Math.sin((lb - 4) * TAU * 2) * 14;
        if (lb >= 5 && lb < 5.75) P.lhx += Math.sin((lb - 5) * TAU * 2) * 14;
    },
    mouth: 'grin',
    eyes: 'happy',
    blush: 0.5,
});




export const DANCES = [
    elbowSwing, floppyHop, scissorStep, sidewinder, fistPump, pogoStep, discoPoint,
    circuitBreak, noodleArms, smoothGroove, sharpSixteen, heelSwagger,
].sort((a, b) => a.price - b.price);






export const REPRICE = {
    wave: {
        price: 0,
        tier: 'STARTER'
    },
    thumbs: {
        price: 100,
        tier: 'COMMON'
    },
    shrug: {
        price: 150,
        tier: 'COMMON'
    },
    laugh: {
        price: 200,
        tier: 'COMMON'
    },
    sad: {
        price: 350,
        tier: 'RARE'
    },
    angry: {
        price: 450,
        tier: 'RARE'
    },
    joy: {
        price: 700,
        tier: 'EPIC'
    },
    splits: {
        price: 1100,
        tier: 'LEGENDARY'
    },
};

const TIER_RANK = {
    STARTER: 0,
    COMMON: 1,
    RARE: 2,
    EPIC: 3,
    LEGENDARY: 4
};








export function withDances(emotes) {
    for (const e of emotes) {
        const r = REPRICE[e.id];
        if (r) {
            e.price = r.price;
            e.tier = r.tier;
        }
    }
    const ids = new Set(emotes.map((e) => e.id));
    const all = emotes.concat(DANCES.filter((d) => !ids.has(d.id)));
    return all.sort((a, b) => a.price - b.price || TIER_RANK[a.tier] - TIER_RANK[b.tier]);
}
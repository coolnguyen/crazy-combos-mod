/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




















import {
    N_
} from '../../i18n.js';
import {
    bakedLayer,
    inCull
} from '../../render/bake.js';

const W = 4200;
const H = 2500;




const SLABS = [

    {
        x: 200,
        y: 2180,
        w: 960,
        h: 180
    },
    {
        x: 1160,
        y: 2300,
        w: 140,
        h: 60
    },
    {
        x: 1300,
        y: 2180,
        w: 100,
        h: 180
    },
    {
        x: 1400,
        y: 2400,
        w: 1400,
        h: 90
    },
    {
        x: 2800,
        y: 2180,
        w: 100,
        h: 180
    },
    {
        x: 2900,
        y: 2300,
        w: 140,
        h: 60
    },
    {
        x: 3040,
        y: 2180,
        w: 960,
        h: 180
    },


    {
        x: 240,
        y: 1216,
        w: 64,
        h: 964
    },
    {
        x: 520,
        y: 1216,
        w: 64,
        h: 964
    },
    {
        x: 3616,
        y: 1216,
        w: 64,
        h: 964
    },
    {
        x: 3896,
        y: 1216,
        w: 64,
        h: 964
    },
    {
        x: 150,
        y: 1180,
        w: 154,
        h: 36
    },
    {
        x: 520,
        y: 1180,
        w: 320,
        h: 36
    },
    {
        x: 3360,
        y: 1180,
        w: 320,
        h: 36
    },
    {
        x: 3896,
        y: 1180,
        w: 154,
        h: 36
    },


    {
        x: 820,
        y: 2000,
        w: 300,
        h: 40
    },
    {
        x: 640,
        y: 1820,
        w: 280,
        h: 36
    },
    {
        x: 940,
        y: 1640,
        w: 280,
        h: 36
    },
    {
        x: 640,
        y: 1460,
        w: 280,
        h: 36
    },
    {
        x: 940,
        y: 1280,
        w: 280,
        h: 36
    },
    {
        x: 3080,
        y: 2000,
        w: 300,
        h: 40
    },
    {
        x: 3280,
        y: 1820,
        w: 280,
        h: 36
    },
    {
        x: 2980,
        y: 1640,
        w: 280,
        h: 36
    },
    {
        x: 3280,
        y: 1460,
        w: 280,
        h: 36
    },
    {
        x: 2980,
        y: 1280,
        w: 280,
        h: 36
    },


    {
        x: 1500,
        y: 2080,
        w: 220,
        h: 36
    },
    {
        x: 1990,
        y: 2020,
        w: 220,
        h: 36
    },
    {
        x: 2480,
        y: 2080,
        w: 220,
        h: 36
    },


    {
        x: 1440,
        y: 1900,
        w: 440,
        h: 32
    },
    {
        x: 2320,
        y: 1900,
        w: 440,
        h: 32
    },
    {
        x: 2040,
        y: 1860,
        w: 120,
        h: 28
    },


    {
        x: 1660,
        y: 1720,
        w: 360,
        h: 34
    },
    {
        x: 2180,
        y: 1720,
        w: 360,
        h: 34
    },
    {
        x: 1300,
        y: 1560,
        w: 300,
        h: 30
    },
    {
        x: 2600,
        y: 1560,
        w: 300,
        h: 30
    },
    {
        x: 1240,
        y: 1400,
        w: 200,
        h: 32
    },
    {
        x: 2760,
        y: 1400,
        w: 200,
        h: 32
    },
];








const ZONES = [{
        type: 'lava',
        x: 1400,
        y: 2180,
        w: 1400,
        h: 220
    },
    {
        type: 'lava',
        x: 1160,
        y: 2180,
        w: 140,
        h: 120
    },
    {
        type: 'lava',
        x: 2900,
        y: 2180,
        w: 140,
        h: 120
    },
];

const LAVA = ZONES.filter((z) => z.type === 'lava');




const C_VOID = '#07080a';
const C_ROCK = '#0d0e12';
const C_ROCK2 = '#131419';
const C_ROCK3 = '#191a21';
const C_PLINTH = '#0a0b0f';
const C_CHAIN = '#1e212a';
const C_CHAIN_FG = '#040406';
const C_GLOW = '#ff7826';
const C_GLOW_HOT = '#ffb257';
const C_EMBER = '#ffb046';


const C_MOLTEN = '#bf5a21';
const C_MOLTEN_HOT = '#f3bc82';
const C_CRUST = '#38190c';
const C_SUNK = 'rgba(46,19,9,0.80)';
const C_SHIMMER = '#ffd7a4';
const C_MOUTH = '#ff8a2c';
const C_SEAM = 'rgba(9,10,14,0.55)';
const C_RIVET = 'rgba(52,56,66,0.62)';
const C_RIVET_HI = 'rgba(255,255,255,0.30)';
const C_JOINT = 'rgba(12,13,18,0.42)';
const C_RAIL = 'rgba(186,192,204,0.22)';

const TAU = Math.PI * 2;
const SLAB_LIP = 5;
const CHAIN_DASH = [23, 10];
const NO_DASH = [];


let BUILT = false;
const EMBERS = [];
const CHAINS = [];
const FCHAINS = [];
const GEARS = [];
const FURNACES = [];
const GLOWS = [];
const SUNK = [];
const CRUST = [];
const CEIL = [];
const STRATA = [];

function srand(seed) {
    let a = seed >>> 0;
    return function() {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function build() {
    if (BUILT) return;
    BUILT = true;
    const r = srand(0x50f09e);




    for (let x = -120; x <= W + 120; x += 165) {
        CEIL.push({
            x,
            y: 372 + r() * 246
        });
    }

    for (let i = 0; i < 7; i++) {
        STRATA.push({
            y: 560 + i * 270 + r() * 90,
            h: 40 + r() * 120,
            x: -60 + r() * 200,
            w: W + 120,
        });
    }


    for (let i = 0; i < 26; i++) {
        const z = i < 20 ? LAVA[0] : (i < 23 ? LAVA[1] : LAVA[2]);
        EMBERS.push({
            x: z.x + 16 + r() * (z.w - 32),
            y0: z.y,
            rise: 320 + r() * 460,
            spd: 0.10 + r() * 0.17,
            phase: r(),
            amp: 24 + r() * 62,
            om: 0.6 + r() * 1.4,
            size: 3 + r() * 4,
        });
    }


    const cxs = [420, 650, 900, 1290, 1760, 2100, 2440, 2910, 3300, 3550, 3780];
    for (let i = 0; i < cxs.length; i++) {
        CHAINS.push({
            x: cxs[i],
            top: 470 + r() * 150,
            bot: 900 + r() * 780,
            phase: r() * TAU,
            amp: 9 + r() * 22,
            wid: 9 + r() * 7,
        });
    }


    FCHAINS.push({
        x: 104,
        top: 600,
        bot: 1960,
        phase: 0.7,
        amp: 14,
        wid: 16
    });
    FCHAINS.push({
        x: 4096,
        top: 600,
        bot: 1960,
        phase: 2.4,
        amp: 14,
        wid: 16
    });
    FCHAINS.push({
        x: 1140,
        top: 600,
        bot: 840,
        phase: 4.1,
        amp: 18,
        wid: 14
    });
    FCHAINS.push({
        x: 2100,
        top: 600,
        bot: 880,
        phase: 5.3,
        amp: 20,
        wid: 15
    });
    FCHAINS.push({
        x: 3060,
        top: 600,
        bot: 840,
        phase: 1.6,
        amp: 18,
        wid: 14
    });


    GEARS.push({
        x: 760,
        y: 1120,
        r: 152,
        teeth: 13,
        spd: 0.16,
        phase: 0.0
    });
    GEARS.push({
        x: 3440,
        y: 1120,
        r: 152,
        teeth: 13,
        spd: -0.16,
        phase: 0.4
    });
    GEARS.push({
        x: 2100,
        y: 760,
        r: 212,
        teeth: 16,
        spd: 0.09,
        phase: 1.1
    });
    GEARS.push({
        x: 1420,
        y: 980,
        r: 108,
        teeth: 10,
        spd: -0.28,
        phase: 2.2
    });
    GEARS.push({
        x: 2780,
        y: 980,
        r: 108,
        teeth: 10,
        spd: 0.28,
        phase: 0.9
    });


    FURNACES.push({
        kind: 0,
        x: 250,
        y: 1500,
        w: 300,
        h: 420,
        phase: 0.0
    });
    FURNACES.push({
        kind: 0,
        x: 3650,
        y: 1500,
        w: 300,
        h: 420,
        phase: 2.1
    });
    FURNACES.push({
        kind: 0,
        x: 1180,
        y: 1560,
        w: 240,
        h: 360,
        phase: 3.4
    });
    FURNACES.push({
        kind: 0,
        x: 2780,
        y: 1560,
        w: 240,
        h: 360,
        phase: 1.2
    });
    FURNACES.push({
        kind: 0,
        x: 1900,
        y: 1180,
        w: 400,
        h: 300,
        phase: 4.6
    });
    FURNACES.push({
        kind: 1,
        x: 640,
        y: 1620,
        w: 260,
        h: 190,
        phase: 0.6
    });
    FURNACES.push({
        kind: 1,
        x: 3300,
        y: 1620,
        w: 260,
        h: 190,
        phase: 3.0
    });


    for (let i = 0; i < SLABS.length; i++) {
        const s = SLABS[i];
        const bot = s.y + s.h;
        let best = 0;
        for (let j = 0; j < LAVA.length; j++) {
            const z = LAVA[j];
            if (s.x > z.x + z.w + 170 || s.x + s.w < z.x - 170) continue;
            const d = z.y - bot;
            if (d < 0 || d > 470) continue;
            const k = 1 - d / 470;
            if (k > best) best = k;
        }
        if (best > 0.03) GLOWS.push({
            i,
            k: best
        });
    }



    for (let i = 0; i < SLABS.length; i++) {
        const s = SLABS[i];
        for (let j = 0; j < LAVA.length; j++) {
            const z = LAVA[j];
            if (s.x > z.x + z.w || s.x + s.w < z.x) continue;
            if (s.y >= z.y + z.h - 2) {
                SUNK.push(i);
                break;
            }
        }
    }



    for (let j = 0; j < LAVA.length; j++) {
        const z = LAVA[j];
        const n = Math.max(3, Math.round(z.w / 155));
        for (let i = 0; i < n; i++) {
            CRUST.push({
                z: j,
                base: r() * (z.w + 240),
                w: 58 + r() * 200,
                y: z.y + 8 + r() * Math.max(8, z.h - 34),
                h: 7 + r() * 17,
                spd: (5 + r() * 15) * (r() < 0.5 ? -1 : 1),
            });
        }
    }
}



function chainPath(ctx, c, t) {
    const sway = Math.sin(t * 0.42 + c.phase) * c.amp;
    const span = c.bot - c.top;
    ctx.beginPath();
    ctx.moveTo(c.x, c.top);
    for (let k = 1; k <= 5; k++) {
        const u = k / 5;
        ctx.lineTo(c.x + sway * u * u, c.top + span * u);
    }
    ctx.stroke();
}

function drawGear(ctx, g, t) {
    const a = t * g.spd + g.phase;
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(a);
    ctx.fillStyle = C_ROCK3;
    ctx.beginPath();
    ctx.arc(0, 0, g.r * 0.74, 0, TAU);
    ctx.fill();
    const hw = g.r * 0.15;
    for (let i = 0; i < g.teeth; i++) {
        const th = (i / g.teeth) * TAU;
        const c = Math.cos(th),
            s = Math.sin(th);
        const r0 = g.r * 0.68,
            r1 = g.r;
        ctx.beginPath();
        ctx.moveTo(c * r0 - s * hw, s * r0 + c * hw);
        ctx.lineTo(c * r0 + s * hw, s * r0 - c * hw);
        ctx.lineTo(c * r1 + s * hw * 0.6, s * r1 - c * hw * 0.6);
        ctx.lineTo(c * r1 - s * hw * 0.6, s * r1 + c * hw * 0.6);
        ctx.closePath();
        ctx.fill();
    }

    ctx.fillStyle = C_ROCK;
    ctx.beginPath();
    ctx.arc(0, 0, g.r * 0.34, 0, TAU);
    ctx.fill();
    ctx.fillStyle = C_ROCK2;
    ctx.beginPath();
    ctx.arc(0, 0, g.r * 0.12, 0, TAU);
    ctx.fill();
    ctx.restore();
}

function drawFurnace(ctx, f, t) {
    const pulse = 0.72 + Math.sin(t * 1.6 + f.phase) * 0.16 + Math.sin(t * 4.3 + f.phase) * 0.06;
    if (f.kind === 1) {

        const br = 0.82 + Math.sin(t * 0.9 + f.phase) * 0.18;
        const cy = f.y + f.h * 0.5;
        ctx.fillStyle = C_ROCK2;
        ctx.beginPath();
        ctx.moveTo(f.x, cy);
        ctx.lineTo(f.x + f.w * 0.86, cy - f.h * 0.5 * br);
        ctx.lineTo(f.x + f.w * 0.86, cy + f.h * 0.5 * br);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = C_ROCK3;
        ctx.fillRect(f.x + f.w * 0.86, cy - 13, f.w * 0.2, 26);

        ctx.fillStyle = C_VOID;
        for (let i = 1; i < 4; i++) {
            const u = i / 4;
            const hy = f.h * 0.5 * br * u;
            ctx.fillRect(f.x + f.w * 0.86 * u - 2, cy - hy, 4, hy * 2);
        }
        return;
    }

    ctx.fillStyle = C_ROCK2;
    ctx.fillRect(f.x, f.y + f.h * 0.22, f.w, f.h * 0.78);
    ctx.beginPath();
    ctx.moveTo(f.x - f.w * 0.10, f.y + f.h * 0.24);
    ctx.lineTo(f.x + f.w * 0.26, f.y);
    ctx.lineTo(f.x + f.w * 0.74, f.y);
    ctx.lineTo(f.x + f.w * 1.10, f.y + f.h * 0.24);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = C_ROCK;
    ctx.fillRect(f.x + f.w * 0.42, f.y - f.h * 0.9, f.w * 0.16, f.h * 0.92);

    const mw = f.w * 0.42,
        mh = f.h * 0.30;
    const mx = f.x + (f.w - mw) * 0.5,
        my = f.y + f.h * 0.60;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = C_GLOW;
    ctx.globalAlpha = 0.16 * pulse;
    ctx.fillRect(mx - mw * 0.7, my - mh * 0.9, mw * 2.4, mh * 2.8);
    ctx.globalAlpha = 0.30 * pulse;
    ctx.fillRect(mx - 14, my - 12, mw + 28, mh + 24);
    ctx.fillStyle = C_MOUTH;
    ctx.globalAlpha = 0.62 * pulse;
    ctx.fillRect(mx, my, mw, mh);
    ctx.fillStyle = C_GLOW_HOT;
    ctx.globalAlpha = 0.50 * pulse;
    ctx.fillRect(mx + mw * 0.18, my + mh * 0.22, mw * 0.64, mh * 0.56);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    ctx.fillStyle = C_VOID;
    ctx.globalAlpha = 0.75;
    for (let i = 1; i < 5; i++) ctx.fillRect(mx + (mw / 5) * i - 2, my, 4, mh);
    ctx.globalAlpha = 1;
}


function drawShell(ctx) {
    ctx.fillStyle = C_VOID;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = C_ROCK;
    ctx.fillRect(0, 520, W, H - 520);
    ctx.fillStyle = C_ROCK2;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < STRATA.length; i++) {
        const s = STRATA[i];
        ctx.fillRect(s.x, s.y, s.w, s.h);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = C_VOID;
    ctx.beginPath();
    ctx.moveTo(-120, -40);
    for (let i = 0; i < CEIL.length; i++) ctx.lineTo(CEIL[i].x, CEIL[i].y);
    ctx.lineTo(W + 120, -40);
    ctx.closePath();
    ctx.fill();
}

function stoneTex(ctx, x, y, w, h) {
    ctx.fillStyle = C_JOINT;
    const ch = 38;
    for (let yy = y + ch; yy < y + h - 3; yy += ch) ctx.fillRect(x + 3, yy, w - 6, 2);
    let row = 0;
    for (let yy = y; yy < y + h - 8; yy += ch, row++) {
        const off = (row & 1) ? 46 : 0;
        for (let xx = x + 46 + off; xx < x + w - 12; xx += 92) {
            const seg = Math.min(ch - 6, y + h - yy - 6);
            if (seg > 4) ctx.fillRect(xx, yy + 4, 2, seg);
        }
    }
}

function ironTex(ctx, x, y, w, h) {
    ctx.fillStyle = C_SEAM;

    for (let xx = x + 74; xx < x + w - 22; xx += 74) ctx.fillRect(xx, y + 3, 2, h - 6);

    ctx.fillRect(x + 4, y + Math.max(6, h * 0.44), w - 8, 2);


    const twoRows = h >= 26;
    ctx.fillStyle = C_RIVET;
    for (let xx = x + 14; xx < x + w - 10; xx += 32) {
        ctx.fillRect(xx, y + 6, 4, 4);
        if (twoRows) ctx.fillRect(xx, y + h - 10, 4, 4);
    }
    ctx.fillStyle = C_RIVET_HI;
    for (let xx = x + 14; xx < x + w - 10; xx += 32) {
        ctx.fillRect(xx, y + 5, 4, 1);
        if (twoRows) ctx.fillRect(xx, y + h - 11, 4, 1);
    }
}

export default {
    name: N_('THE FORGE'),
    music: 'forge',
    world: {
        w: W,
        h: H
    },
    slabs: SLABS,
    spawns: [{
            x: 700,
            y: 2120
        },
        {
            x: 3500,
            y: 2120
        },
    ],



    stims: [{
        x: 1610,
        y: 2080
    }, {
        x: W - 1610,
        y: 2080
    }],
    zones: ZONES,
    cannons: [],
    occlusion: false,
    beaconInterval: 0,
    opaqueBack: true,
    palette: {
        accent: '#ff7826',
        hot: '#ffb257',
        iron: '#2a2c33',
        stone: '#1a1b21',
        void: C_VOID,
    },


    drawBack(ctx, game, map) {
        build();
        const t = (game && game.time && game.time.elapsed) || 0;
        const slabs = map.slabs;




        bakedLayer(ctx, game, map && map.name, 'shell', -130, -50, W + 400, H + 50, 0.5, drawShell);


        for (let i = 0; i < GEARS.length; i++) {
            const g = GEARS[i];
            if (inCull(game, g.x - g.r, g.y - g.r, g.r * 2, g.r * 2)) drawGear(ctx, g, t);
        }
        for (let i = 0; i < FURNACES.length; i++) {
            const f = FURNACES[i];

            if (inCull(game, f.x - f.w * 0.2, f.y - f.h, f.w * 1.4, f.h * 2)) drawFurnace(ctx, f, t);
        }


        ctx.strokeStyle = C_CHAIN;
        ctx.lineCap = 'butt';
        ctx.setLineDash(CHAIN_DASH);
        for (let i = 0; i < CHAINS.length; i++) {
            const c = CHAINS[i];
            const reach = Math.abs(c.amp) + c.wid;
            if (!inCull(game, c.x - reach, c.top - c.wid, reach * 2, c.bot - c.top + c.wid * 2)) continue;
            ctx.lineWidth = c.wid;
            chainPath(ctx, c, t);
        }
        ctx.setLineDash(NO_DASH);



        const pulse = 0.86 + Math.sin(t * 1.9) * 0.09 + Math.sin(t * 5.1) * 0.05;
        for (let j = 0; j < LAVA.length; j++) {
            const z = LAVA[j];
            ctx.fillStyle = C_MOLTEN;
            ctx.fillRect(z.x, z.y, z.w, z.h);
            ctx.fillStyle = C_MOLTEN_HOT;
            ctx.globalAlpha = 0.55 * pulse;
            ctx.fillRect(z.x, z.y, z.w, 12);
            ctx.globalAlpha = 1;
        }
        ctx.fillStyle = C_CRUST;
        for (let i = 0; i < CRUST.length; i++) {
            const c = CRUST[i],
                z = LAVA[c.z];
            const span = z.w + 240;
            let x = z.x - 120 + (((c.base + t * c.spd) % span) + span) % span;
            const x0 = Math.max(x, z.x),
                x1 = Math.min(x + c.w, z.x + z.w);
            if (x1 > x0) ctx.fillRect(x0, c.y, x1 - x0, c.h);
        }
        ctx.fillStyle = C_MOLTEN_HOT;
        ctx.globalAlpha = 0.85;
        for (let i = 0; i < CRUST.length; i++) {
            const c = CRUST[i],
                z = LAVA[c.z];
            const span = z.w + 240;
            let x = z.x - 120 + (((c.base + t * c.spd) % span) + span) % span;
            const x0 = Math.max(x, z.x),
                x1 = Math.min(x + c.w, z.x + z.w);
            if (x1 > x0) ctx.fillRect(x0, c.y - 3, x1 - x0, 3);
        }
        ctx.globalAlpha = 1;


        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = C_GLOW;
        for (let j = 0; j < LAVA.length; j++) {
            const z = LAVA[j];
            const bands = 14;
            for (let b = 0; b < bands; b++) {
                const u = b / bands;
                ctx.globalAlpha = 0.11 * (1 - u) * (1 - u) * pulse;
                const grow = u * 210;
                ctx.fillRect(z.x - grow, z.y - u * 600 - 30, z.w + grow * 2, 52);
            }
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;



        ctx.fillStyle = C_PLINTH;
        for (let i = 0; i < slabs.length; i++) {
            const s = slabs[i];
            const ox = s.ox || 0;
            if (!inCull(game, s.x + ox - 7, s.y - 7, s.w + 14, s.h + 14 + SLAB_LIP)) continue;
            ctx.fillRect(s.x + ox - 7, s.y - 7, s.w + 14, s.h + 14 + SLAB_LIP);
        }


        ctx.globalCompositeOperation = 'lighter';
        for (let g = 0; g < GLOWS.length; g++) {
            const s = slabs[GLOWS[g].i];
            if (!s) continue;
            const ox = s.ox || 0;

            if (!inCull(game, s.x + ox - 32, s.y, s.w + 64, s.h + SLAB_LIP + 100)) continue;
            const k = GLOWS[g].k * pulse;
            const y0 = s.y + s.h + SLAB_LIP;
            ctx.fillStyle = C_GLOW;
            for (let b = 0; b < 7; b++) {
                ctx.globalAlpha = 0.24 * k * (1 - b / 7) * (1 - b / 7);
                ctx.fillRect(s.x + ox - 6 - b * 4, y0 + b * 12, s.w + 12 + b * 8, 13);
            }


            ctx.fillStyle = C_GLOW_HOT;
            ctx.globalAlpha = 0.62 * k;
            ctx.fillRect(s.x + ox - 7, y0 - 5, s.w + 14, 6);
            ctx.globalAlpha = 0.30 * k;
            ctx.fillRect(s.x + ox - 7, s.y + 6, 7, s.h + SLAB_LIP - 6);
            ctx.fillRect(s.x + ox + s.w, s.y + 6, 7, s.h + SLAB_LIP - 6);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = C_SHIMMER;
        for (let j = 0; j < LAVA.length; j++) {
            const z = LAVA[j];
            for (let b = 0; b < 6; b++) {
                const off = Math.sin(t * 1.7 + b * 0.95 + j) * 11;
                ctx.globalAlpha = 0.030 * (1 - b / 7);
                ctx.fillRect(z.x + off, z.y - 14 - b * 17, z.w, 7);
            }
        }
        ctx.fillStyle = C_EMBER;
        for (let i = 0; i < EMBERS.length; i++) {
            const e = EMBERS[i];
            let u = (t * e.spd + e.phase) % 1;
            if (u < 0) u += 1;
            const y = e.y0 - u * e.rise - 8;
            const x = e.x + Math.sin(t * e.om + e.phase * TAU) * e.amp * u;
            if (!inCull(game, x, y, e.size, e.size * 1.7)) continue;
            const f = Math.sin(u * Math.PI);
            ctx.globalAlpha = f * f * 0.55;
            ctx.fillRect(x, y, e.size, e.size * 1.7);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    },


    drawFront(ctx, game, map) {
        build();
        const t = (game && game.time && game.time.elapsed) || 0;
        const slabs = map.slabs;



        ctx.fillStyle = C_SUNK;
        for (let i = 0; i < SUNK.length; i++) {
            const s = slabs[SUNK[i]];
            if (!s) continue;
            const ox = s.ox || 0;
            ctx.fillRect(s.x + ox, s.y, s.w, s.h + SLAB_LIP);
        }



        ctx.globalAlpha = 0.55;
        for (let i = 0; i < slabs.length; i++) {
            const s = slabs[i];
            const ox = s.ox || 0;
            if (!inCull(game, s.x + ox, s.y, s.w, s.h)) continue;
            if (s.h >= 60) stoneTex(ctx, s.x + ox, s.y, s.w, s.h);
            else ironTex(ctx, s.x + ox, s.y, s.w, s.h);
        }
        ctx.globalAlpha = 1;




        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = C_GLOW_HOT;
        for (let g = 0; g < GLOWS.length; g++) {
            const s = slabs[GLOWS[g].i];
            if (!s) continue;
            const ox = s.ox || 0;
            const k = GLOWS[g].k;
            ctx.globalAlpha = 0.30 * k;
            ctx.fillRect(s.x + ox + 3, s.y + s.h - 7, s.w - 6, 7);
            ctx.globalAlpha = 0.14 * k;
            ctx.fillRect(s.x + ox + 3, s.y + s.h * 0.55, s.w - 6, s.h * 0.45 - 7);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';


        ctx.strokeStyle = C_RAIL;
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 31; i <= 34; i++) {
            const s = slabs[i];
            if (!s) continue;
            const ox = s.ox || 0;
            ctx.moveTo(s.x + ox + 6, s.y - 30);
            ctx.lineTo(s.x + ox + s.w - 6, s.y - 30);
            for (let x = s.x + ox + 6; x < s.x + ox + s.w - 6; x += 96) {
                ctx.moveTo(x, s.y - 30);
                ctx.lineTo(x, s.y);
            }
        }
        ctx.stroke();





        ctx.fillStyle = C_CHAIN_FG;
        ctx.globalAlpha = 0.62;
        ctx.fillRect(0, 556, W, 46);
        ctx.globalAlpha = 0.46;
        for (let x = 60; x < W; x += 210) {
            ctx.beginPath();
            ctx.moveTo(x, 602);
            ctx.lineTo(x + 105, 602);
            ctx.lineTo(x + 52, 678);
            ctx.closePath();
            ctx.fill();
        }
        ctx.globalAlpha = 1;


        ctx.strokeStyle = C_CHAIN_FG;
        ctx.globalAlpha = 0.62;
        ctx.setLineDash(CHAIN_DASH);
        for (let i = 0; i < FCHAINS.length; i++) {
            const c = FCHAINS[i];
            ctx.lineWidth = c.wid;
            chainPath(ctx, c, t);
        }
        ctx.setLineDash(NO_DASH);
        ctx.globalAlpha = 1;


        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = C_EMBER;
        for (let i = 0; i < 5; i++) {
            const e = EMBERS[i * 5];
            let u = (t * e.spd * 0.55 + e.phase * 0.5) % 1;
            if (u < 0) u += 1;
            const y = e.y0 + 60 - u * (e.rise + 420);
            const x = e.x + Math.sin(t * e.om * 0.6 + e.phase * TAU) * (e.amp + 70) * u;
            const f = Math.sin(u * Math.PI);
            ctx.globalAlpha = f * f * 0.20;
            const sz = e.size * 2.6;
            ctx.fillRect(x, y, sz, sz * 1.5);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    },
};
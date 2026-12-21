/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




















import {
    N_
} from '../../i18n.js';


const INK_STRUT = 'rgba(120,130,150,0.10)';
const INK_GRID = 'rgba(140,150,170,0.05)';
const ACCENT = 'rgba(143,216,255,0.14)';
const EMBER = 'rgba(255,120,50,0.16)';

export default {
    name: N_('TESTBED'),
    music: 'general',
    world: {
        w: 3800,
        h: 2200
    },





    slabs: [{
            x: 260,
            y: 1720,
            w: 1980,
            h: 140
        },
        {
            x: 2700,
            y: 1720,
            w: 840,
            h: 140
        },
        {
            x: 2240,
            y: 1930,
            w: 460,
            h: 90
        },

        {
            x: 640,
            y: 1600,
            w: 60,
            h: 120
        },
        {
            x: 1220,
            y: 1600,
            w: 60,
            h: 120
        },

        {
            x: 380,
            y: 1560,
            w: 240,
            h: 36
        },
        {
            x: 1500,
            y: 1560,
            w: 300,
            h: 36
        },
        {
            x: 1900,
            y: 1420,
            w: 240,
            h: 36
        },
        {
            x: 1420,
            y: 1260,
            w: 220,
            h: 36
        },
        {
            x: 2440,
            y: 1560,
            w: 200,
            h: 36
        },

        {
            x: 2820,
            y: 1560,
            w: 240,
            h: 36
        },
        {
            x: 3160,
            y: 1400,
            w: 240,
            h: 36
        },
        {
            x: 2900,
            y: 1240,
            w: 360,
            h: 44
        },
        {
            x: 3480,
            y: 1600,
            w: 60,
            h: 120
        },

        {
            x: 820,
            y: 1330,
            w: 56,
            h: 270
        },
        {
            x: 700,
            y: 1290,
            w: 300,
            h: 40
        },
    ],
    spawns: [{
            x: 560,
            y: 1660
        },
        {
            x: 3240,
            y: 1660
        },
    ],


    zones: [{
            type: 'water',
            x: 700,
            y: 1600,
            w: 520,
            h: 120
        },
        {
            type: 'lava',
            x: 2240,
            y: 1820,
            w: 460,
            h: 110
        },
    ],




    cannons: [{
        x: 3080,
        y: 1186,
        baseAngle: Math.PI + 0.30,
        arc: 1.0,
        period: 6
    }, ],



    bouncePads: [{
        x: 790,
        y: 1272,
        w: 120,
        h: 18,
        strength: 1300
    }, ],


    movers: [{
        w: 200,
        h: 30,
        path: [{
            x: 1680,
            y: 1100
        }, {
            x: 2380,
            y: 1100
        }],
        period: 8,
        hold: 1
    }, ],

    panels: [{
        x: 2660,
        y: 1000,
        w: 220,
        h: 30,
        on: 3,
        off: 2,
        warn: 0.6
    }, ],


    lasers: [{
        x1: 1350,
        y1: 1300,
        x2: 1350,
        y2: 1712,
        off: 2,
        warn: 0.9,
        on: 1.5
    }, ],

    occlusion: false,
    beaconInterval: 10,
    palette: {
        accent: '#8fd8ff'
    },


    drawBack(ctx, game, map) {
        const w = map.world.w,
            h = map.world.h;

        ctx.strokeStyle = INK_GRID;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 400) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
        }
        for (let y = 0; y <= h; y += 400) {
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
        }
        ctx.stroke();

        ctx.fillStyle = INK_STRUT;
        for (const s of map.slabs) {
            if (s.h > 60 || s.y + s.h >= 1720) continue;
            if (s.mover || s.panel) continue;
            const cx = s.x + s.w * 0.5;
            ctx.beginPath();
            ctx.moveTo(cx - 14, s.y + s.h);
            ctx.lineTo(cx + 14, s.y + s.h);
            ctx.lineTo(cx + 44, s.y + s.h + 130);
            ctx.lineTo(cx - 44, s.y + s.h + 130);
            ctx.closePath();
            ctx.fill();
        }

        ctx.fillStyle = EMBER;
        ctx.fillRect(2200, 1700, 540, 340);

        ctx.fillStyle = ACCENT;
        ctx.fillRect(660, 1540, 620, 190);
    },


    drawFront(ctx, game, map) {

        ctx.strokeStyle = 'rgba(200,205,215,0.28)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(2900, 1236);
        ctx.lineTo(3260, 1236);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255,170,60,0.30)';
        for (let i = 0; i < 3; i++) {
            const x = 2258 + i * 26;
            ctx.beginPath();
            ctx.moveTo(x, 1746);
            ctx.lineTo(x + 12, 1760);
            ctx.lineTo(x, 1774);
            ctx.lineTo(x + 8, 1760);
            ctx.closePath();
            ctx.fill();
        }
    },
};
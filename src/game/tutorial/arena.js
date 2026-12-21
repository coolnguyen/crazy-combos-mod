/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */








































import forge from '../mapdefs/forge.js';
import venice from '../mapdefs/venice.js';
import galleon from '../mapdefs/galleon.js';
import {
    N_,
    t
} from '../../i18n.js';
import {
    actionLabel
} from '../../core/bindings.js';
import {
    padActive,
    padText
} from '../../core/pad.js';
import {
    font
} from '../uitheme.js';
import {
    isTouch
} from '../device.js';

const TAU = Math.PI * 2;


export const FLOOR_Y = 2180;
export const STAND_Y = FLOOR_Y - 54;






export const WALK = {
    x0: 645,
    x1: 1100
};


export const SINK_Y = 2320;

export const SPOT = {
    me: {
        x: 1090,
        y: STAND_Y
    },
    A: {
        x: 760,
        y: STAND_Y
    },
    row: [660, 780, 900],


    offstage: {
        x: 3500,
        y: 2120
    },

    focus: {
        x: 840,
        y: STAND_Y - 40
    },
};


function props(game) {
    return (game && game.tutorial && game.tutorial.props) || null;
}









function drawRing(ctx, x, y, k, pulse, lw, t) {
    if (k <= 0.01) return;
    const breath = pulse ? 0.5 + 0.5 * Math.sin(t * 5.2) : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = (0.5 + 0.35 * breath) * k;
    ctx.strokeStyle = '#ffb257';
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(0, 0, 66 + 8 * breath, 17 + 2 * breath, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
}


function drawChevron(ctx, x, y, k, t) {
    if (k <= 0.01) return;
    const bob = Math.sin(t * 4) * 10;
    ctx.save();
    ctx.translate(x, y - 118 + bob);
    ctx.globalAlpha = k * (0.75 + 0.25 * Math.sin(t * 6));
    ctx.fillStyle = '#ffb257';
    ctx.beginPath();
    ctx.moveTo(-22, -18);
    ctx.lineTo(22, -18);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
}







function climbKey(kind) {
    if (padActive()) return padText(kind === 'jump' ? '[@jump]' : '[LSTICK]');

    if (isTouch()) return kind === 'jump' ? '▲' : '◀  ▶';
    if (kind === 'jump') return actionLabel(0, 'jump') || 'SPACE';
    const l = actionLabel(0, 'left'),
        r = actionLabel(0, 'right');
    return l && r ? `${l} / ${r}` : 'A / D';
}






function drawClimb(ctx, game) {
    const p = props(game);
    const c = p && p.climb;
    if (!c) return;
    const px = p.px || 2;
    const time = p.t || 0;
    ctx.save();

    const gap = 22 * px,
        r = Math.max(2.5 * px, 3);
    for (let i = 0; i < c.legs.length; i++) {
        const L = c.legs[i];
        const k = i < c.leg ? 0.18 : i === c.leg ? 1 : 0.55;
        ctx.globalAlpha = 0.85 * k;
        ctx.fillStyle = '#ffe2b0';
        const len = legLen(L);
        const off = (time * 60 * px) % gap;
        for (let d = off; d < len; d += gap) {
            const q = legAt(L, d / len);
            ctx.beginPath();
            ctx.arc(q.x, q.y, r, 0, TAU);
            ctx.fill();
        }
    }

    const end = c.legs[c.legs.length - 1];
    const e = end.to;
    ctx.globalAlpha = 0.55 + 0.35 * Math.sin(time * 5);
    ctx.strokeStyle = '#ffb257';
    ctx.lineWidth = p.lw || 3;
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 52, 66, 17, 0, 0, TAU);
    ctx.stroke();

    const fs = 20 * px,
        vs = 13 * px;
    const touchOnly = isTouch();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < c.legs.length; i++) {
        const L = c.legs[i];
        if (!L.say) continue;


        if (touchOnly && i !== c.leg) continue;
        const k = i < c.leg ? 0.25 : i === c.leg ? 1 : 0.6;
        const key = climbKey(L.say);


        const verb = touchOnly ? t('LEFT STICK') : t(L.say === 'jump' ? 'JUMP' : 'MOVE');
        const q = L.label;
        ctx.font = font(600, fs);
        const w = Math.max(ctx.measureText(key).width + 22 * px, 44 * px),
            h = fs + 14 * px;
        ctx.globalAlpha = 0.9 * k;
        ctx.fillStyle = 'rgba(10,12,18,0.82)';
        roundRect(ctx, q.x - w / 2, q.y - h / 2, w, h, 6 * px);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,226,176,0.9)';
        ctx.lineWidth = Math.max(1.5 * px, 2);
        ctx.stroke();
        ctx.fillStyle = '#fff3dc';
        ctx.fillText(key, q.x, q.y + px);
        ctx.font = font(500, vs);
        ctx.fillStyle = 'rgba(10,12,18,0.82)';
        const vw = ctx.measureText(verb).width + 12 * px;
        ctx.fillRect(q.x - vw / 2, q.y + h / 2 + 3 * px, vw, vs + 8 * px);
        ctx.fillStyle = '#ffe2b0';
        ctx.fillText(verb, q.x, q.y + h / 2 + 7 * px + vs / 2);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}


function legAt(L, u) {
    const x = L.from.x + (L.to.x - L.from.x) * u;
    const y = L.from.y + (L.to.y - L.from.y) * u;
    return L.arc ? {
        x,
        y: y - L.arc * 4 * u * (1 - u)
    } : {
        x,
        y
    };
}

function legLen(L) {
    let n = 0,
        a = legAt(L, 0);
    for (let i = 1; i <= 16; i++) {
        const b = legAt(L, i / 16);
        n += Math.hypot(b.x - a.x, b.y - a.y);
        a = b;
    }
    return n;
}




function drawRings(ctx, game, floorY) {
    const p = props(game);
    if (!p || !p.rings) return;
    for (const r of p.rings) drawRing(ctx, r.x, floorY - 2, r.k, p.pulse, p.lw || 3, p.t);
}

function drawChevrons(ctx, game) {
    const p = props(game);
    if (!p || !p.rings || !p.chevrons) return;
    for (const r of p.rings) drawChevron(ctx, r.x, r.y, r.k * p.chevrons, p.t);
}






export const FORGE_TRAINING = {
    name: N_('THE FORGE  ·  TRAINING'),
    music: forge.music,
    world: forge.world,
    slabs: forge.slabs,
    spawns: [SPOT.me, SPOT.offstage],
    zones: forge.zones,
    cannons: [],
    occlusion: false,
    beaconInterval: 0,
    palette: forge.palette,
    opaqueBack: forge.opaqueBack,

    drawBack(ctx, game, map) {
        forge.drawBack(ctx, game, map);
        drawRings(ctx, game, FLOOR_Y);
    },

    drawFront(ctx, game, map) {
        if (forge.drawFront) forge.drawFront(ctx, game, map);
        drawChevrons(ctx, game);
    },
};

















const V_FLOOR_Y = 2200;
const V_STAND_Y = V_FLOOR_Y - 54;
const V_SPOT = {
    me: {
        x: 2420,
        y: V_STAND_Y
    },
    A: {
        x: 2090,
        y: V_STAND_Y
    },
    row: [1990, 2110, 2230],

    offstage: {
        x: 3660,
        y: V_STAND_Y
    },
    focus: {
        x: 2170,
        y: V_STAND_Y - 40
    },
};


const V_SLABS = venice.slabs.map((s) => (s.x === 2000 && s.y === 2020 && s.w === 400 && s.h === 180 ?
    {
        x: s.x,
        y: 2900,
        w: s.w,
        h: s.h
    } : s));

const HIDE = ['gondola'];

export const VENICE_TRAINING = {
    name: N_('ACQUA ALTA'),
    music: venice.music,
    world: venice.world,
    slabs: V_SLABS,
    spawns: [V_SPOT.me, V_SPOT.offstage],
    zones: venice.zones || [],
    cannons: [],
    occlusion: false,
    beaconInterval: 0,
    palette: venice.palette,
    opaqueBack: venice.opaqueBack,

    drawBack(ctx, game, map) {
        if (map) map.hideKinds = HIDE;
        venice.drawBack(ctx, game, map);
    },


    drawSlabs(ctx, game, map) {
        if (map) map.hideKinds = HIDE;
        venice.drawSlabs(ctx, game, map);
        drawRings(ctx, game, V_FLOOR_Y);
    },
    drawFront(ctx, game, map) {
        if (venice.drawFront) venice.drawFront(ctx, game, map);
        drawChevrons(ctx, game);
    },
};

















const G_FLOOR_Y = 1480;
const G_STAND_Y = G_FLOOR_Y - 54;
const G_SPOT = {
    me: {
        x: 3770,
        y: G_STAND_Y
    },
    A: {
        x: 3440,
        y: G_STAND_Y
    },
    row: [3340, 3460, 3580],

    offstage: {
        x: 820,
        y: G_STAND_Y
    },
    focus: {
        x: 3520,
        y: G_STAND_Y - 40
    },
};

export const GALLEON_TRAINING = {
    name: N_('THE GALLEON'),
    images: galleon.images,
    music: galleon.music,
    world: galleon.world,
    slabs: galleon.slabs,
    spawns: [G_SPOT.me, G_SPOT.offstage],
    zones: galleon.zones || [],
    cannons: [],
    occlusion: false,
    beaconInterval: 0,
    palette: galleon.palette,
    opaqueBack: galleon.opaqueBack,

    drawBack(ctx, game, map) {
        galleon.drawBack(ctx, game, map);
    },

    drawSlabs(ctx, game, map) {
        galleon.drawSlabs(ctx, game, map);
        drawRings(ctx, game, G_FLOOR_Y);
    },
    drawFront(ctx, game, map) {
        if (galleon.drawFront) galleon.drawFront(ctx, game, map);
        drawChevrons(ctx, game);
        drawClimb(ctx, game);
    },
};









const G_BERTH = 1840 - 54;
const G_STOVE = 1660 - 54;
const G_CLIMB = {
    start: {
        x: 2700,
        y: G_BERTH
    },
    legs: [{
            from: {
                x: 2700,
                y: G_BERTH
            },
            to: {
                x: 2440,
                y: G_BERTH
            },
            say: 'move',
            label: {
                x: 2580,
                y: G_BERTH - 120
            }
        },
        {
            from: {
                x: 2440,
                y: G_BERTH
            },
            to: {
                x: 2240,
                y: G_STOVE
            },
            arc: 120,
            say: 'jump',
            label: {
                x: 2330,
                y: G_BERTH - 250
            }
        },
        {
            from: {
                x: 2240,
                y: G_STOVE
            },
            to: {
                x: 2640,
                y: G_STAND_Y
            },
            arc: 140,
            say: 'jump',
            label: {
                x: 2440,
                y: G_STOVE - 260
            }
        },
        {
            from: {
                x: 2640,
                y: G_STAND_Y
            },
            to: {
                x: 3300,
                y: G_STAND_Y
            },
            arc: 260,
            say: 'jump',
            label: {
                x: 2760,
                y: G_STAND_Y - 220
            }
        },
        {
            from: {
                x: 3300,
                y: G_STAND_Y
            },
            to: {
                x: 3770,
                y: G_STAND_Y
            },
            say: 'move',
            label: {
                x: 3540,
                y: G_STAND_Y - 120
            }
        },
    ],

    legOf(me) {
        if (me.y > G_STOVE + 60) return 0 + (me.x < 2460 ? 1 : 0);
        if (me.y > G_STAND_Y + 60) return 2;
        return me.x < 3220 ? 3 : 4;
    },
    arrived(me) {
        return me.y < G_STAND_Y + 30 && me.x >= 3660;
    },

    walk(me) {
        return me.y > G_STOVE + 60 ? {
            x0: 2040,
            x1: 2760
        } : {
            x0: 2040,
            x1: 3780
        };
    },
    sinkY: 1840 + 120,
    focus: [{
        x: 2300,
        y: 1700,
        r: 200
    }, {
        x: 3770,
        y: G_STAND_Y,
        r: 180
    }],
};







export const ARENAS = {
    forge: {
        id: 'forge',
        def: FORGE_TRAINING,
        FLOOR_Y,
        SPOT,
        WALK,
        SINK_Y
    },
    venice: {
        id: 'venice',
        def: VENICE_TRAINING,
        FLOOR_Y: V_FLOOR_Y,
        SPOT: V_SPOT,

        WALK: {
            x0: 1975,
            x1: 2430
        },
        SINK_Y: V_FLOOR_Y + 140,
    },
    galleon: {
        id: 'galleon',
        def: GALLEON_TRAINING,
        FLOOR_Y: G_FLOOR_Y,
        SPOT: G_SPOT,

        WALK: {
            x0: 3325,
            x1: 3780
        },

        SINK_Y: G_FLOOR_Y + 140,


        textPlate: true,
        CLIMB: G_CLIMB,
    },
};


export function arenaFor(id) {
    return ARENAS[id] || ARENAS.forge;
}
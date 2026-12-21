/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




























































import {
    clamp,
    lerp,
    mulberry32,
    TAU
} from '../shared.js';
import {
    drawCardFace,
    tracked,
    CARD_BOX,
    FACE_READ_CSS
} from './cardpick.js';
import {
    glyphs
} from '../render/textw.js';
import {
    drawCardBack,
    backArt,
    drawLinePrint,
    drawLineEmblem
} from './cardback.js';
export {
    drawCardBack
};
import {
    font,
    cssScale,
    phoneFloor
} from './uitheme.js';
import {
    addHit,
    clickIdx,
    hoverIdx,
    hoverMovedIdx
} from './pointer.js';
import {
    isTouch
} from './device.js';
import {
    collectionStats
} from './unlocks.js';
import {
    track
} from '../analytics.js';
import {
    t as tr,
    N_
} from '../i18n.js';

const RARITY = {
    common: {
        rgb: '204,204,216',
        label: N_('COMMON'),
        burst: 0.35,
        shake: 2,
        rings: 2,
        rays: 0,
        peak: 0.55
    },
    uncommon: {
        rgb: '58,160,255',
        label: N_('UNCOMMON'),
        burst: 0.55,
        shake: 5,
        rings: 3,
        rays: 8,
        peak: 0.80
    },
    rare: {
        rgb: '255,90,212',
        label: N_('RARE'),
        burst: 0.95,
        shake: 11,
        rings: 4,
        rays: 14,
        peak: 1.00
    },


    finale: {
        rgb: '58,160,255',
        label: N_('UNCOMMON'),
        burst: 0.8,
        shake: 8,
        rings: 4,
        rays: 14,
        peak: 0.95
    },
};
const rarityOf = (card) => RARITY[card && card.rarity] || RARITY.common;


export function rarityRgb(rarity) {
    return (RARITY[rarity] || RARITY.common).rgb;
}






export const TIER_ART = {
    track: {
        rgb: '',
        word: '',
        luck: 0
    },
    basic: {
        rgb: '196,202,216',
        word: N_('BASIC'),
        luck: 1
    },
    lucky: {
        rgb: '98,216,132',
        word: N_('LUCKY'),
        luck: 2
    },
    super: {
        rgb: '172,124,255',
        word: N_('SUPER LUCKY'),
        luck: 3
    },
    legendary: {
        rgb: '255,204,74',
        word: N_('LEGENDARY'),
        luck: 4
    },
    starter: {
        rgb: '96,198,255',
        word: N_('STARTER'),
        luck: 0
    },


    stack: {
        rgb: '255,150,66',
        word: N_('STACK'),
        luck: 0,
        line: 'stack',
        ink: '255,226,196'
    },
    curses: {
        rgb: '198,98,255',
        word: N_('CURSES'),
        luck: 0,
        line: 'curses',
        ink: '206,118,255'
    },
    mobility: {
        rgb: '84,236,214',
        word: N_('MOBILITY'),
        luck: 0,
        line: 'mobility',
        ink: '226,255,250'
    },
    gamble: {
        rgb: '255,204,84',
        word: N_('GAMBLE'),
        luck: 0,
        line: 'gamble',
        ink: '255,212,120',
        trim: '255,200,80'
    },
};

export const PACK_W = 300;
export const PACK_H = 420;
const CUT_FRAC = 0.26;
const ARRIVE = 0.45;
const CARD_RISE = 0.70;
const IDLE_DEMO = 4.0;
const AUTO_CUT = 0.85;
const DRIVE_RATE = 2.2;




const ARM = 0.45;


const REST_ARM = 0.5;
const READ_ARM = 0.3;



const GIFT_ARM = 0.8;
const GIFT_OFF = 0.32;


const FAN = 0.35;
const FLIP = 0.28;
const FLIP_GAP = 0.22;
const HERO_BEAT = 0.18;
const CARD_GAP = 40;

const FLECKS = 96;
const TEAR_PTS = 60;
const NO_OPTS = {};
const NO_LIFT = new Float32Array(0);




































export function openPack(game, card, opts = null) {
    const o = opts || NO_OPTS;
    const cards = Array.isArray(o.cards) && o.cards.length ? o.cards.filter(Boolean) : null;
    const hero = card || (cards ? cards[cards.length - 1] : null);
    if (!game || !hero || (game.pack && game.pack.phase !== 'gone')) return null;
    const seed = (hashId(hero.id) ^ (o.seed | 0)) >>> 0;
    const rng = mulberry32(seed);
    const n = cards ? cards.length : 0;
    const pack = {
        card: hero,
        cards,
        r: (o.burst && RARITY[o.burst]) || rarityOf(hero),
        tier: TIER_ART[o.tier] ? o.tier : 'track',
        phase: 'arrive',
        t: 0,
        total: 0,
        cut: 0,
        cutV: 0,
        peel: 0,
        peelV: 0,
        peelEnd: 0,
        grabbed: false,
        grabX: 0,
        grabCut: 0,
        drive: 0,
        arm: 0,
        idle: 0,
        done: false,
        shake: 0,
        burstAt: -1,

        seed,
        tear: buildTear(rng),
        rays: buildRays(rng),
        flecks: newFlecks(),
        stats: null,
        fired: {},
        _demo: 0,

        noWord: !!o.noWord,
        info: o.info || null,
        actions: o.actions === 'shop' || o.actions === 'next' ? o.actions : 'continue',
        onAction: typeof o.onAction === 'function' ? o.onAction : null,
        price: o.price | 0,
        canAgain: typeof o.canAgain === 'function' ? o.canAgain : null,
        againText: o.againText || '',
        nextLabel: o.nextLabel || '',
        title: o.title || '',
        from: o.from || null,
        demoAt: o.demoAt > 0 ? o.demoAt : IDLE_DEMO,
        autoOpen: o.autoOpen > 0 ? o.autoOpen : 0,
        autoNext: o.autoNext > 0 ? o.autoNext : 0,
        gift: !!o.gift,
        unwrap: 0,
        noAgain: !!o.noAgain,
        onOpen: typeof o.onOpen === 'function' ? o.onOpen : null,
        sel: -1,
        sold: 0,

        flipAt: n ? new Float32Array(n) : null,
        flipped: n ? new Uint8Array(n) : null,
        lift: n ? new Float32Array(n) : NO_LIFT,
    };
    if (n) {
        for (let i = 0; i < n; i++) {
            pack.flipAt[i] = i < n - 1 ? FAN + i * FLIP_GAP : FAN + (n - 1) * FLIP_GAP + HERO_BEAT;
        }
    }


    if (pack.gift) {
        const ptr = game.input && game.input.pointer;
        if (ptr && ptr.down) pack.noGrabUntilUp = true;
    }
    game.pack = pack;
    if (o.track !== false) {
        try {
            track('pack_open', {
                card: hero.id,
                rarity: hero.rarity || '',
                tier: pack.tier
            });
        } catch (e) {}
    }
    try {
        if (game.audio && game.audio.prewarm) game.audio.prewarm(['packDrop', 'packRip', 'packBurst', 'packTear']);
    } catch (e) {}
    return pack;
}


export function packBusy(game) {
    const p = game && game.pack;
    return !!(p && p.phase !== 'gone');
}


export function packCutting(game) {
    const p = game && game.pack;
    return !!(p && (p.phase === 'arrive' || p.phase === 'wait' || p.phase === 'cut'));
}


export function packSkip(game) {
    const p = game && game.pack;
    if (!p || p.phase === 'gone' || p.phase === 'rest') return false;
    if (packCutting(game)) return false;
    p.phase = 'rest';
    p.t = 0;
    p.shake = 0;
    if (p.flipAt)
        for (let i = 0; i < p.flipAt.length; i++) {
            p.flipAt[i] = -FLIP;
            p.flipped[i] = 1;
        }
    ensureStats(p);
    return true;
}


export function packDismiss(game) {
    const p = game && game.pack;
    if (!p || p.phase !== 'rest') return false;
    p.done = true;
    p.phase = 'gone';
    p.t = 0;
    return true;
}


export function packPhase(game) {
    const p = game && game.pack;
    return p ? p.phase : 'gone';
}

function ensureStats(p) {
    if (!p.stats && !p.info) {
        try {
            p.stats = collectionStats();
        } catch (e) {
            p.stats = null;
        }
    }
}

function hashId(id) {
    let h = 0x811c9dc5;
    const s = String(id || '');
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = (h * 0x01000193) >>> 0;
    }
    return h >>> 0;
}






function buildTear(rng) {
    const pts = new Float32Array(TEAR_PTS * 2);
    const n = TEAR_PTS - 1;
    const ph1 = rng() * TAU,
        ph2 = rng() * TAU;
    let up = 1;
    for (let i = 0; i <= n; i++) {
        const u = i / n;
        pts[i * 2] = i === 0 || i === n ? u : u + (rng() - 0.5) * 0.6 / n;
        const env = Math.min(1, u * 8, (1 - u) * 8);
        const wander = (Math.sin(u * 5.3 + ph1) * 0.6 + Math.sin(u * 12.1 + ph2) * 0.4) * 0.012;
        if (rng() < 0.8) up = -up;
        const tooth = up * (0.002 + rng() * 0.0095);
        pts[i * 2 + 1] = env * (wander + tooth);
    }
    return pts;
}




const RAYS_MAX = 14;

function buildRays(rng) {
    const a = new Float32Array(RAYS_MAX * 3);
    for (let i = 0; i < RAYS_MAX; i++) {
        a[i * 3] = 0.52 + rng() * 0.78;
        a[i * 3 + 1] = 6 + rng() * 12;
        a[i * 3 + 2] = (rng() * 2 - 1) * 0.16;
    }
    return a;
}

function newFlecks() {
    const a = new Array(FLECKS);
    for (let i = 0; i < FLECKS; i++) a[i] = {
        on: 0,
        kind: 0,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        max: 1,
        s: 1,
        rot: 0,
        spin: 0
    };
    return a;
}


function spawnFleck(p, x, y, rng, speed, kind = 0) {
    for (let i = 0; i < FLECKS; i++) {
        const f = p.flecks[i];
        if (f.on) continue;
        const spark = kind === 2;
        const a = -Math.PI / 2 + (rng() * 2 - 1) * (spark ? 0.8 : 1.1);
        const v = (90 + rng() * 260) * (0.5 + speed) * (spark ? 1.5 : 1);
        f.on = 1;
        f.kind = kind;
        f.x = x;
        f.y = y;
        f.vx = Math.cos(a) * v;
        f.vy = Math.sin(a) * v;
        f.max = spark ? 0.22 + rng() * 0.3 : 0.5 + rng() * 0.55;
        f.life = f.max;
        f.s = spark ? 1 : 3 + rng() * 6;
        f.rot = rng() * TAU;
        f.spin = (rng() * 2 - 1) * 9;
        return;
    }
}




export function updatePack(game) {
    const p = game && game.pack;
    if (!p || p.phase === 'gone') return;
    const rdt = (game.time && game.time.realDt) || 0;
    p.t += rdt;
    p.total += rdt;
    if (p.shake > 0) p.shake = Math.max(0, p.shake - rdt * 26);

    if (p.gift && p.unwrap < 1 && (p.cut > 0 || p.drive > 0)) p.unwrap = Math.min(1, p.unwrap + rdt / GIFT_OFF);

    stepFlecks(p, rdt);





    if (p.actions === 'shop' && p.phase !== 'rest' && backTyped(game)) {
        p.done = true;
        p.phase = 'gone';
        p.t = 0;
        act(game, p, 'done');
        return;
    }

    switch (p.phase) {
        case 'arrive':
            if (!p.fired.drop && p.t >= ARRIVE * 0.62) {
                p.fired.drop = 1;
                sfx(game, 'packDrop');
            }
            if (p.t >= ARRIVE) {
                p.phase = 'wait';
                p.t = 0;
            }
            break;

        case 'wait':
            p.idle += rdt;
            if (p.idle >= p.demoAt) p._demo += rdt;


            if (p.autoOpen > 0 && p.idle >= p.autoOpen) p.drive = 1;
            if (stepCut(game, p, rdt)) {
                p.phase = 'cut';
                p.t = 0;
            }
            stepPeel(p, rdt);
            break;

        case 'cut':
            stepCut(game, p, rdt);
            stepPeel(p, rdt);
            if (p.cut >= 1) {
                p.cut = 1;
                p.phase = 'burst';
                p.t = 0;
                p.burstAt = p.total;
                p.shake = p.r.shake;
                p.peelEnd = Math.max(p.peel, 0.12);
                ripFree(game, p);
                tearSnap(game, p.r === RARITY.rare || p.r === RARITY.finale ? 1.1 : 1);
                buzz(p.r === RARITY.rare || p.r === RARITY.finale ? [24, 50, 36] : 26);
                ensureStats(p);
                sfx(game, 'packBurst', {
                    rate: p.r === RARITY.rare ? 0.86 : p.r === RARITY.common ? 1.14 : 1
                });
                if (p.r === RARITY.rare || p.r === RARITY.finale) sfx(game, 'levelUp', {
                    rate: p.r === RARITY.finale ? 1.2 : 1.12
                });
                if (p.onOpen) {
                    const f = p.onOpen;
                    p.onOpen = null;
                    try {
                        f(p);
                    } catch (e) {}
                }
            }
            break;

        case 'burst':
            if (p.actions !== 'continue' && pressed(game)) {
                packSkip(game);
                break;
            }
            if (p.t >= p.r.burst) {
                p.phase = 'card';
                p.t = 0;
                if (!p.cards) sfx(game, 'cardSelect');
            }
            break;

        case 'card':
            if (p.actions !== 'continue' && pressed(game)) {
                packSkip(game);
                break;
            }
            if (p.cards) stepFlips(game, p);
            else if (p.t >= CARD_RISE) {
                p.phase = 'rest';
                p.t = 0;
            }
            break;

        case 'rest':
            if (p.actions === 'continue') {


                if (clickIdx(game, 'packgo') >= 0) packDismiss(game);
            } else if (p.actions === 'next') {
                stepNext(game, p);
            } else {
                stepShopRest(game, p);
            }
            break;

        default:
            break;
    }
}

function pressed(game) {
    const inp = game.input && game.input.players && game.input.players[0];
    return !!(inp && inp.confirmPressed);
}





function backTyped(game) {
    const typed = (game.input && game.input.typedFrame) || [];
    return typed.includes('Escape') || typed.includes('Backspace');
}


function stepFlips(game, p) {
    const n = p.cards.length;
    const hit = clickIdx(game, 'packcard');
    if (hit >= 0 && hit < n && p.t >= FAN * 0.6 && p.flipAt[hit] > p.t) p.flipAt[hit] = p.t;
    let last = 0;
    for (let i = 0; i < n; i++) {
        if (!p.flipped[i] && p.t >= p.flipAt[i]) {
            p.flipped[i] = 1;

            if (i === n - 1) sfx(game, 'cardSelect', {
                rate: 1.06
            });
            else sfx(game, 'cardHover', {
                rate: 1 + 0.16 * i,
                gain: 0.9
            });
        }
        last = Math.max(last, p.flipAt[i]);
    }
    if (p.t >= last + FLIP) {
        p.phase = 'rest';
        p.t = 0;
    }
}


function stepNext(game, p) {

    const hov = hoverIdx(game, 'packread');
    const rdt = (game.time && game.time.realDt) || 0;
    for (let i = 0; i < p.lift.length; i++) {
        const want = i === hov ? 1 : 0;
        p.lift[i] += (want - p.lift[i]) * Math.min(1, rdt * 14);
    }
    const armed = p.t >= READ_ARM;
    const go = (armed && (pressed(game) || clickIdx(game, 'packgo') >= 0)) ||
        (p.autoNext > 0 && p.t >= p.autoNext);
    if (!go) return;
    p.done = true;
    p.phase = 'gone';
    p.t = 0;
    act(game, p, 'next');
}


function stepShopRest(game, p) {
    const list = restButtons(p);
    const inp = game.input && game.input.players && game.input.players[0];
    if (p.sel < 0 || p.sel >= list.length) p.sel = list.length - 1;
    if (inp && inp.leftPressed) {
        p.sel = (p.sel + list.length - 1) % list.length;
        sfx(game, 'cardHover', {
            gain: 0.6
        });
    }
    if (inp && inp.rightPressed) {
        p.sel = (p.sel + 1) % list.length;
        sfx(game, 'cardHover', {
            gain: 0.6
        });
    }
    for (let i = 0; i < list.length; i++) {
        if (hoverMovedIdx(game, BTN_HIT[list[i]]) >= 0 && p.sel !== i) {
            p.sel = i;
            sfx(game, 'cardHover', {
                gain: 0.5
            });
        }
    }
    let fire = '';
    for (let i = 0; i < list.length; i++)
        if (clickIdx(game, BTN_HIT[list[i]]) >= 0) fire = list[i];
    if (!fire && p.t >= REST_ARM && inp && inp.confirmPressed) fire = list[p.sel];
    if (!fire && backTyped(game)) fire = 'done';
    if (!fire) return;
    if (fire === 'again') {
        if (p.canAgain && !p.canAgain()) {
            sfx(game, 'dryFire');
            act(game, p, 'poor');
            return;
        }
        p.done = true;
        p.phase = 'gone';
        p.t = 0;
        act(game, p, 'again');
    } else if (fire === 'sell') {
        const got = act(game, p, 'sell');
        if (got > 0) {
            p.sold = got;
            p.sel = -1;
            sfx(game, 'coin', {
                rate: 1.1
            });
        }
    } else {
        p.done = true;
        p.phase = 'gone';
        p.t = 0;
        act(game, p, 'done');
    }
}

const BTN_HIT = {
    again: 'packagain',
    sell: 'packsell',
    done: 'packgo'
};
const LIST_ALL = ['again', 'sell', 'done'];
const LIST_NOSELL = ['again', 'done'];
const LIST_SELL = ['sell', 'done'];
const LIST_DONE = ['done'];

function restButtons(p) {
    const sell = !!(p.info && p.info.dupe && !p.sold && p.info.sell > 0);
    if (p.noAgain) return sell ? LIST_SELL : LIST_DONE;
    return sell ? LIST_ALL : LIST_NOSELL;
}

function act(game, p, what) {
    if (!p.onAction) return 0;
    try {
        return p.onAction(what, game, p) || 0;
    } catch (e) {
        return 0;
    }
}

function stepFlecks(p, rdt) {
    for (let i = 0; i < FLECKS; i++) {
        const f = p.flecks[i];
        if (!f.on) continue;
        f.life -= rdt;
        if (f.life <= 0) {
            f.on = 0;
            continue;
        }
        f.x += f.vx * rdt;
        f.y += f.vy * rdt;
        f.vy += 1500 * rdt;
        f.vx *= 1 - 2.4 * rdt;
        f.rot += f.spin * rdt;
    }
}












function stepCut(game, p, rdt) {
    const before = p.cut;
    const ptr = game.input && game.input.pointer;
    const inp = game.input && game.input.players && game.input.players[0];
    const box = packBox(game);

    if (p.cut >= AUTO_CUT) p.drive = Math.max(p.drive, 1);

    p.arm += rdt;
    const armed = p.arm >= (p.gift ? GIFT_ARM : ARM);









    if (p.noGrabUntilUp && ptr && !ptr.down) p.noGrabUntilUp = false;
    if (ptr && ptr.seen && !p.noGrabUntilUp) {
        const over = ptr.x >= box.x - 40 && ptr.x <= box.x + box.w + 40 &&
            ptr.y >= box.y - 30 && ptr.y <= box.y + box.h + 30;
        if (ptr.down && (p.grabbed || over)) {
            if (!p.grabbed) {
                p.grabbed = true;
                p.grabX = ptr.x;
                p.grabCut = p.cut;
            }
            p.idle = 0;


            const f = p.grabCut + (ptr.x - p.grabX) / box.w;
            if (f > p.cut) p.cut = Math.min(1, f);
        } else if (!ptr.down) {
            p.grabbed = false;
        }
    }



    if (armed && inp && (inp.confirmPressed || inp.rightPressed || (inp.moveX || 0) > 0.4)) {
        p.drive = 1;
        p.idle = 0;
    }



    if (p.gift && armed && !p.drive && (clickIdx(game, 'pack') >= 0 || clickIdx(game, 'packgift') >= 0)) {
        p.drive = 1;
        p.idle = 0;
    }

    if (p.drive > 0 && p.cut < 1) p.cut = Math.min(1, p.cut + DRIVE_RATE * rdt);

    const d = p.cut - before;
    p.cutV = lerp(p.cutV, d / Math.max(rdt, 1 / 240), 1 - Math.pow(0.002, rdt));





    p.stillT = d > 0 ? 0 : (p.stillT || 0) + rdt;
    const scrubbed = tearSound(game, p.cut, p.stillT < 0.05 ? p.cutV : 0);

    if (d > 0) {

        const rng = mulberry32((p.seed ^ ((p.cut * 4096) | 0)) >>> 0);
        const n = Math.min(5, 1 + ((d * 50) | 0));
        const tx = box.x + p.cut * box.w;
        const ty = box.y + box.h * CUT_FRAC + tearY(p, p.cut) * box.h;
        for (let i = 0; i < n; i++) {
            const r = rng();
            spawnFleck(p, tx, ty, rng, clamp(p.cutV, 0, 3), r < 0.5 ? 0 : r < 0.76 ? 1 : 2);
        }
        p.ripT = (p.ripT || 0) + d;
        if (p.ripT >= 0.085) {
            p.ripT = 0;
            if (!scrubbed) sfx(game, 'packRip', {
                rate: 0.9 + clamp(p.cutV, 0, 2.4) * 0.16
            });

            p.shake = Math.max(p.shake, 1 + 0.9 * clamp(p.cutV, 0, 2));
            buzz(7);
        }
    }
    return d > 0;
}


function tearY(p, f) {
    const n = TEAR_PTS,
        a = p.tear;
    const x = clamp(f, 0, 1);


    let i = Math.min(n - 2, (x * (n - 1)) | 0);
    while (i > 0 && a[i * 2] > x) i--;
    while (i < n - 2 && a[(i + 1) * 2] < x) i++;
    const x0 = a[i * 2],
        x1 = a[(i + 1) * 2];
    return lerp(a[i * 2 + 1], a[(i + 1) * 2 + 1], x1 > x0 ? clamp((x - x0) / (x1 - x0), 0, 1) : 0);
}








function stepPeel(p, rdt) {
    const dt = Math.min(rdt, 1 / 30);
    const L = p.cut * PACK_W;
    const held = p.grabbed || p.drive > 0 ? 1 : 0.78;
    const want = p.cut > 0 ?
        (0.09 + 0.2 * p.cut + 0.1 * clamp(p.cutV, 0, 2.5)) * clamp(L / 30, 0, 1) * held :
        0;
    const w = 21,
        z = 0.4;
    p.peelV += (-(2 * z * w) * p.peelV - w * w * (p.peel - want)) * dt;
    p.peel += p.peelV * dt;
}


function ripFree(game, p) {
    const box = packBox(game);
    const rng = mulberry32((p.seed ^ 0x5eed5) >>> 0);
    for (let i = 0; i < 34; i++) {
        const f = rng();
        const r = rng();
        spawnFleck(p, box.x + f * box.w, box.y + box.h * CUT_FRAC + tearY(p, f) * box.h,
            rng, 1.3, r < 0.45 ? 0 : r < 0.7 ? 1 : 2);
    }
}


function buzz(ms) {
    try {
        if (isTouch() && typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(ms);
    } catch (e) {}
}

function sfx(game, name, opts) {
    try {
        if (game && game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}


function tearSound(game, pos, speed) {
    try {
        return !!(game && game.audio && game.audio.tear && game.audio.tear(pos, speed));
    } catch (e) {
        return false;
    }
}

function tearSnap(game, gain) {
    try {
        return !!(game && game.audio && game.audio.tearSnap && game.audio.tearSnap(gain));
    } catch (e) {
        return false;
    }
}





const BOX = {
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    k: 1
};
export function packBox(game) {
    const v = (game && game.view) || {
        w: 1920,
        h: 1080
    };
    const k = clamp(Math.min(v.w / 1920, v.h / 1080), 0.62, 1);
    const w = PACK_W * k,
        h = PACK_H * k;
    BOX.x = v.w / 2 - w / 2;
    BOX.y = v.h / 2 - h / 2 - 70 * k;
    BOX.w = w;
    BOX.h = h;
    BOX.k = k;
    return BOX;
}






const SLOT = {
    x: 0,
    y: 0,
    s: 1
};
export function packSlot(game, i, n) {
    const v = (game && game.view) || {
        w: 1920,
        h: 1080
    };
    const css = cssScale(game);
    const fitW = (v.w - 120) / (n * CARD_BOX.w + (n - 1) * CARD_GAP);
    const fitH = (v.h * 0.62) / CARD_BOX.h;
    const want = clamp(1.05 / Math.max(0.4, css), 1, 1.5);
    const s = Math.min(want, fitW, fitH);
    const step = (CARD_BOX.w + CARD_GAP) * s;
    SLOT.x = v.w / 2 + (i - (n - 1) / 2) * step;
    SLOT.y = v.h * 0.45;
    SLOT.s = s;
    return SLOT;
}






const HERO_MID = [0, 2, 1];
export function cardSlot(game, i, n) {
    return packSlot(game, n === 3 ? HERO_MID[i] : i, n);
}






















function keepMode() {
    const m = typeof location !== 'undefined' && /[?&]packkeep=(0|all)(?:&|$)/.exec(location.search || '');
    return !m ? 'tear' : m[1] === '0' ? 'off' : 'all';
}
const UNDER = {
    cv: null,
    pack: null,
    want: null,
    key: '',
    mode: keepMode()
};

const underKey = (game, src) => {
    const v = (game && game.view) || {};
    return `${src.width}x${src.height}/${v.w}x${v.h}/${(game && game.pixelScale) || 1}`;
};





export function packKept(game, ctx) {
    const p = game && game.pack,
        src = ctx && ctx.canvas;
    return !!(p && p.phase !== 'gone' && UNDER.mode !== 'off' && UNDER.pack === p && UNDER.cv && src &&
        UNDER.key === underKey(game, src));
}


export function _packKeep(mode) {
    UNDER.mode = mode;
}






export function packUnder(ctx, game) {
    const p = game && game.pack;
    if (!p || p.phase === 'gone') {
        if (UNDER.pack || UNDER.want) dropUnder();
        return false;
    }
    if (UNDER.mode === 'off' || !(ctx && ctx.canvas)) return false;
    if (packKept(game, ctx)) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(UNDER.cv, 0, 0);
        ctx.restore();
        return true;
    }

    if (UNDER.mode === 'tear' && (p.phase === 'arrive' || p.phase === 'wait')) return false;
    UNDER.want = p;
    return false;
}


function keepUnder(ctx, game, p) {
    if (UNDER.want !== p) return;
    UNDER.want = null;
    try {
        const src = ctx.canvas;
        let cv = UNDER.cv;
        if (!cv) {
            if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;
            cv = UNDER.cv = document.createElement('canvas');
        }
        if (cv.width !== src.width) cv.width = src.width;
        if (cv.height !== src.height) cv.height = src.height;

        const c = cv.getContext('2d', {
            alpha: false
        });
        c.globalCompositeOperation = 'copy';
        c.drawImage(src, 0, 0);
        c.globalCompositeOperation = 'source-over';
        UNDER.pack = p;
        UNDER.key = underKey(game, src);
    } catch (e) {
        UNDER.pack = null;
    }
}


function dropUnder() {
    UNDER.pack = null;
    UNDER.want = null;
    UNDER.key = '';
    if (UNDER.cv) {
        UNDER.cv.width = 0;
        UNDER.cv.height = 0;
    }
}





export function drawPack(ctx, W, H, game, t) {
    const p = game && game.pack;
    if (!p || p.phase === 'gone') return;
    keepUnder(ctx, game, p);
    const box = packBox(game);
    const k = box.k;
    const rgb = p.r.rgb;


    const open = p.phase === 'arrive' ? 0 : p.phase === 'wait' ? 0 : p.cut;
    const post = p.phase === 'burst' || p.phase === 'card' || p.phase === 'rest';


    const dim = 0.88 + 0.08 * (post ? 1 : open * open);
    ctx.fillStyle = `rgba(6,6,10,${dim})`;
    ctx.fillRect(0, 0, W, H);


    const wash = post ? 0.035 * p.r.peak : 0.10 * p.r.peak * open * open;
    if (wash > 0.002) {
        ctx.fillStyle = `rgba(${rgb},${wash})`;
        ctx.fillRect(0, 0, W, H);
    }

    ctx.save();
    if (p.shake > 0) {
        const s = p.shake * k;
        ctx.translate((Math.sin(p.total * 91) * s), (Math.sin(p.total * 77 + 1.7) * s));
    }

    if (p.phase === 'arrive') drawArrive(ctx, p, box, W, H, k, t);
    else if (p.phase === 'wait' || p.phase === 'cut') drawCutting(ctx, p, box, W, H, k, t, game);
    else drawPayoff(ctx, p, box, W, H, k, t, game);

    drawFlecks(ctx, p, p.phase === 'wait' || p.phase === 'cut' ? leakRgb(p, p.cut) : rgb);
    ctx.restore();
}




















export function drawPackArt(ctx, x, y, w, h, tier, t, o = NO_OPTS) {
    const T = TIER_ART[tier] || TIER_ART.track;
    const pal = POUCH[tier] || POUCH.track;


    const acc = T.rgb || '204,204,216';
    const sx = w / PACK_W,
        sy = h / PACK_H;
    const flapA = o.flapA == null ? 1 : o.flapA;
    const mark = o.mark !== false;
    const G = pouchGrads(ctx, tier, pal, acc);
    const gold = tier === 'legendary';
    const line = T.line || null;

    const sealed = flapA > 0.99 && Math.abs(o.flap || 0) < 0.5;

    const fanY = (T.word ? P_FAN_Y : P_FAN_Y + 44) + (T.line ? P_LINE_FAN : 0);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);


    bodyPath(ctx);
    ctx.fillStyle = G.foil;
    ctx.fill();
    ctx.fillStyle = G.pillow;
    ctx.fill();
    ctx.save();
    ctx.clip();

    drawRays(ctx, G, t, gold, fanY, line ? 0.5 : 1);
    if (line && !o.lite) drawLinePrint(ctx, line, PACK_W / 2, P_PRINT_Y, P_PRINT, T.ink, pal.inkA || 0.9);
    if (T.trim) drawTrim(ctx, T.trim);
    drawSeal(ctx, PACK_H - P_SEAL, PACK_H);
    drawSheen(ctx, G, t, gold);
    ctx.restore();
    bodyPath(ctx, sealed);
    ctx.strokeStyle = 'rgba(8,8,14,0.88)';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    if (!o.lite) {
        drawPackFan(ctx, G, acc, fanY, line);
        if (T.word) drawPackRibbon(ctx, G, pal, mark ? tr(T.word) : '');
        if (mark && (T.luck > 0 || tier === 'starter' || line)) drawLuckPill(ctx, T, tier);
        if (gold) drawPackSparkles(ctx, t, false);
    }


    if (flapA > 0.002) {
        ctx.save();
        ctx.globalAlpha *= flapA;
        ctx.translate(0, (o.flap || 0) / sy);
        flapPath(ctx);
        ctx.fillStyle = G.foil;
        ctx.fill();
        ctx.fillStyle = G.pillow;
        ctx.fill();
        ctx.save();
        ctx.clip();
        if (T.trim) drawTrim(ctx, T.trim);
        drawSeal(ctx, 0, P_SEAL);
        drawSheen(ctx, G, t, gold);
        ctx.restore();
        flapPath(ctx, sealed);
        ctx.strokeStyle = 'rgba(8,8,14,0.88)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        if (sealed) {
            const from = o.perfFrom || 0;
            ctx.fillStyle = 'rgba(8,8,14,0.55)';
            for (let px = P_NOTCH + 8; px < PACK_W - P_NOTCH - 12; px += 12)
                if (px >= from) ctx.fillRect(px, P_CUT - 1, 7, 2);
        }
        if (mark) {
            heavyText(ctx, 'CRAZY', PACK_W / 2, 62, 36, PACK_W - 60);
            heavyText(ctx, 'COMBOS', PACK_W / 2, 98, 36, PACK_W - 60);
        }
        if (gold) drawPackSparkles(ctx, t, true);
        ctx.restore();
    }

    if (o.veil > 0) {
        ctx.fillStyle = `rgba(8,10,16,${Math.min(1, o.veil)})`;
        bodyPath(ctx);
        ctx.fill();
        flapPath(ctx);
        ctx.fill();
        if (T.word && !o.lite) {
            ctx.fillRect(-P_RIB_TAIL - 1, P_RIB_Y + 5, P_RIB_TAIL + 1, P_RIB_H);
            ctx.fillRect(PACK_W, P_RIB_Y + 5, P_RIB_TAIL + 1, P_RIB_H);
        }
    }
    ctx.lineJoin = 'miter';
    ctx.restore();
}



const P_CUT = PACK_H * CUT_FRAC;
const P_SEAL = 20;
const P_TEETH = 15;
const P_TOOTH = 8;
const P_NOTCH = 7;
const P_FAN_Y = 212;
const P_RIB_Y = 290,
    P_RIB_H = 40,
    P_RIB_TAIL = 6;
const P_PILL_Y = 344,
    P_PILL_H = 28;
const P_PRINT_Y = 216,
    P_PRINT = 206;
const P_LINE_FAN = 22;


const POUCH = {
    track: {
        foil: ['#5b606d', '#3b3f49', '#23262d'],
        rib: ['#6a707e', '#4a4f5b', '#30343c'],
        tail: '#24272e'
    },
    basic: {
        foil: ['#eef1f6', '#b4bbc8', '#6d7586'],
        rib: ['#d2d7e0', '#9ea6b4', '#6b7384'],
        tail: '#525967'
    },
    lucky: {
        foil: ['#8af5a8', '#2fc25e', '#11702f'],
        rib: ['#5fe38a', '#27b153', '#147434'],
        tail: '#0e5526'
    },
    super: {
        foil: ['#d0adff', '#8a4dff', '#4a1ca8'],
        rib: ['#ad80ff', '#7a3ff0', '#4a1eab'],
        tail: '#36138a'
    },
    legendary: {
        foil: ['#fff0a8', '#f5b814', '#a86400'],
        rib: ['#ffd650', '#f0a800', '#b06c00'],
        tail: '#855000'
    },
    starter: {
        foil: ['#a6e0ff', '#3aa8f5', '#1563b5'],
        rib: ['#62c0ff', '#2a8fe8', '#185cb0'],
        tail: '#12478a'
    },
    stack: {
        foil: ['#ffbf85', '#e57b30', '#8a3a0e'],
        rib: ['#f7a35e', '#d56b24', '#8c3c10'],
        tail: '#66290a',
        inkA: 0.86
    },
    curses: {
        foil: ['#4b3a60', '#221830', '#0c0812'],
        rib: ['#46375a', '#2a1f38', '#140e1c'],
        tail: '#0c0812',
        inkA: 1
    },
    mobility: {
        foil: ['#9af7e9', '#2fc6b1', '#0f6d5d'],
        rib: ['#62e2d0', '#28b09d', '#11705f'],
        tail: '#0c5347',
        inkA: 0.86
    },
    gamble: {
        foil: ['#ff5f82', '#c4133d', '#5e041b'],
        rib: ['#ea3a60', '#b5103a', '#6c0822'],
        tail: '#4c0516',
        inkA: 0.95
    },
};



const PG = {
    ctx: null,
    sets: Object.create(null)
};

function pouchGrads(ctx, tier, pal, acc) {
    if (PG.ctx !== ctx) {
        PG.ctx = ctx;
        PG.sets = Object.create(null);
    }
    const key = tier + '|' + acc;
    let G = PG.sets[key];
    if (G) return G;
    G = {};
    G.foil = ctx.createLinearGradient(0, 0, 0, PACK_H);
    G.foil.addColorStop(0, pal.foil[0]);
    G.foil.addColorStop(0.45, pal.foil[1]);
    G.foil.addColorStop(1, pal.foil[2]);

    G.pillow = ctx.createLinearGradient(0, 0, PACK_W, 0);
    G.pillow.addColorStop(0, 'rgba(0,0,0,0.28)');
    G.pillow.addColorStop(0.07, 'rgba(255,255,255,0.10)');
    G.pillow.addColorStop(0.13, 'rgba(255,255,255,0.42)');
    G.pillow.addColorStop(0.2, 'rgba(255,255,255,0.06)');
    G.pillow.addColorStop(0.55, 'rgba(255,255,255,0)');
    G.pillow.addColorStop(0.86, 'rgba(255,255,255,0.14)');
    G.pillow.addColorStop(0.93, 'rgba(0,0,0,0.04)');
    G.pillow.addColorStop(1, 'rgba(0,0,0,0.32)');
    G.rib = ctx.createLinearGradient(0, P_RIB_Y, 0, P_RIB_Y + P_RIB_H);
    G.rib.addColorStop(0, pal.rib[0]);
    G.rib.addColorStop(0.55, pal.rib[1]);
    G.rib.addColorStop(1, pal.rib[2]);

    G.glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 135);
    G.glow.addColorStop(0, 'rgba(255,255,255,0.62)');
    G.glow.addColorStop(0.35, 'rgba(255,255,255,0.22)');
    G.glow.addColorStop(1, 'rgba(255,255,255,0)');
    G.back = ctx.createLinearGradient(0, -46, 0, 46);
    G.back.addColorStop(0, '#3d414c');
    G.back.addColorStop(1, '#1b1e25');
    G.gem = ctx.createLinearGradient(-11, -16, 11, 16);
    G.gem.addColorStop(0, '#ffffff');
    G.gem.addColorStop(0.35, `rgb(${acc})`);
    G.gem.addColorStop(1, pal.foil[2]);

    G.sheen = ctx.createLinearGradient(-60, 0, 60, 0);
    G.sheen.addColorStop(0, 'rgba(255,255,255,0)');
    G.sheen.addColorStop(0.5, 'rgba(255,255,255,1)');
    G.sheen.addColorStop(1, 'rgba(255,255,255,0)');
    PG.sets[key] = G;
    return G;
}



function flapPath(ctx, open) {
    const step = PACK_W / P_TEETH;
    ctx.beginPath();
    ctx.moveTo(P_NOTCH, P_CUT);
    ctx.lineTo(0, P_CUT - P_NOTCH);
    ctx.lineTo(0, P_TOOTH);
    for (let i = 0; i < P_TEETH; i++) {
        ctx.lineTo((i + 0.5) * step, 0);
        ctx.lineTo((i + 1) * step, P_TOOTH);
    }
    ctx.lineTo(PACK_W, P_CUT - P_NOTCH);
    ctx.lineTo(PACK_W - P_NOTCH, P_CUT);
    if (!open) ctx.closePath();
}


function bodyPath(ctx, open) {
    const step = PACK_W / P_TEETH;
    ctx.beginPath();
    ctx.moveTo(PACK_W - P_NOTCH, P_CUT);
    ctx.lineTo(PACK_W, P_CUT + P_NOTCH);
    ctx.lineTo(PACK_W, PACK_H - P_TOOTH);
    for (let i = P_TEETH - 1; i >= 0; i--) {
        ctx.lineTo((i + 0.5) * step, PACK_H);
        ctx.lineTo(i * step, PACK_H - P_TOOTH);
    }
    ctx.lineTo(0, P_CUT + P_NOTCH);
    ctx.lineTo(P_NOTCH, P_CUT);
    if (!open) ctx.closePath();
}


function drawSeal(ctx, y0, y1) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(0, y0, PACK_W, y1 - y0);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let px = 3; px < PACK_W; px += 6) ctx.fillRect(px, y0, 1.5, y1 - y0);
    ctx.fillStyle = 'rgba(8,8,14,0.34)';
    ctx.fillRect(0, y0 === 0 ? y1 - 1 : y0, PACK_W, 1.5);
}


function drawRays(ctx, G, t, gold, fy, k = 1) {
    ctx.save();
    ctx.translate(PACK_W / 2, fy);
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * k;
    ctx.fillStyle = G.glow;
    ctx.fillRect(-150, -150, 300, 300);
    ctx.rotate(t * (gold ? 0.22 : 0.12));
    ctx.fillStyle = `rgba(255,255,255,${gold ? 0.2 : 0.15})`;
    ctx.beginPath();
    const n = 16,
        half = Math.PI / n * 0.42;
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - half) * 260, Math.sin(a - half) * 260);
        ctx.lineTo(Math.cos(a + half) * 260, Math.sin(a + half) * 260);
        ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
}


function drawSheen(ctx, G, t, gold) {
    const sh = ((t * (gold ? 0.42 : 0.28)) % 1.6) - 0.3;
    ctx.save();
    ctx.globalAlpha *= gold ? 0.34 : 0.16;
    ctx.translate(sh * PACK_W, PACK_H / 2);
    ctx.rotate(0.38);
    ctx.fillStyle = G.sheen;
    ctx.fillRect(-60, -PACK_H, 120, PACK_H * 2);
    ctx.restore();
}


function drawTrim(ctx, rgb) {
    rr(ctx, 9, P_SEAL + 5, PACK_W - 18, PACK_H - P_SEAL * 2 - 10, 10);
    ctx.strokeStyle = 'rgba(8,8,14,0.5)';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = `rgb(${rgb})`;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
}


const PACK_FAN = [
    [-40, 10, -0.3],
    [40, 10, 0.3],
    [0, 0, 0]
];

function drawPackFan(ctx, G, acc, fy, line = null) {
    for (let i = 0; i < PACK_FAN.length; i++) {
        const [dx, dy, rot] = PACK_FAN[i];
        ctx.save();
        ctx.translate(PACK_W / 2 + dx, fy + dy);
        ctx.rotate(rot);
        drawMiniBack(ctx, G, acc, 66, 92, line);
        ctx.restore();
    }
}



function drawMiniBack(ctx, G, acc, cw, ch, line = null) {
    rr(ctx, -cw / 2, -ch / 2, cw, ch, 9);
    ctx.fillStyle = G.back;
    ctx.fill();
    ctx.strokeStyle = 'rgba(8,8,14,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
    rr(ctx, -cw / 2 + 5, -ch / 2 + 5, cw - 10, ch - 10, 6);
    ctx.strokeStyle = `rgba(${acc},0.9)`;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (line) {
        drawLineEmblem(ctx, line, 0, 0, 15, acc);
        return;
    }
    gemPath(ctx, 11, 16);
    ctx.fillStyle = G.gem;
    ctx.fill();
    ctx.strokeStyle = 'rgba(8,8,14,0.7)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-11, 0);
    ctx.lineTo(-5, 0);
    ctx.lineTo(0, -7);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fill();
}

function gemPath(ctx, hw, hh) {
    ctx.beginPath();
    ctx.moveTo(0, -hh);
    ctx.lineTo(hw, 0);
    ctx.lineTo(0, hh);
    ctx.lineTo(-hw, 0);
    ctx.closePath();
}


function drawPackRibbon(ctx, G, pal, word) {
    const y = P_RIB_Y,
        h = P_RIB_H,
        x0 = 12;
    const ty = y + 6,
        th = h - 2,
        tip = -P_RIB_TAIL,
        notch = 8;
    ctx.fillStyle = pal.tail;
    ctx.strokeStyle = 'rgba(8,8,14,0.85)';
    ctx.lineWidth = 2;
    for (let s = 1; s >= -1; s -= 2) {
        const ox = s === 1 ? 0 : PACK_W;
        ctx.beginPath();
        ctx.moveTo(ox + s * (x0 + 18), ty);
        ctx.lineTo(ox + s * tip, ty);
        ctx.lineTo(ox + s * (tip + notch), ty + th / 2);
        ctx.lineTo(ox + s * tip, ty + th);
        ctx.lineTo(ox + s * (x0 + 18), ty + th);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }
    rr(ctx, x0, y, PACK_W - x0 * 2, h, 5);
    ctx.fillStyle = G.rib;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(x0 + 5, y + 2, PACK_W - x0 * 2 - 10, 1.5);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(x0 + 5, y + h - 3.5, PACK_W - x0 * 2 - 10, 1.5);
    if (word) heavyText(ctx, word, PACK_W / 2, y + h / 2 + 10, 28, PACK_W - x0 * 2 - 24);
}


function drawLuckPill(ctx, T, tier) {
    const pw = 150,
        px = PACK_W / 2 - pw / 2;
    rr(ctx, px, P_PILL_Y, pw, P_PILL_H, P_PILL_H / 2);
    ctx.fillStyle = 'rgba(14,16,24,0.84)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(8,8,14,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    const cy = P_PILL_Y + P_PILL_H / 2;
    if (T.luck > 0) {
        for (let i = 0; i < 4; i++) {
            leaf4(ctx, PACK_W / 2 + (i - 1.5) * 30, cy, 10, i < T.luck ? '#5ede80' : '#454a57');
        }
    } else if (T.line) {
        drawLineEmblem(ctx, T.line, PACK_W / 2, cy, 12.5, T.rgb);
    } else if (tier === 'starter') {
        const three = tr('3 CARDS');
        ctx.fillStyle = '#ffffff';
        fitFont(ctx, three, 2, pw - 24, 800, 16);
        tracked(ctx, three, PACK_W / 2, cy + 5.5, 2);
    }
}


function leaf4(ctx, cx, cy, r, fill) {
    const d = r * 0.5,
        lr = r * 0.42;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI / 2) + Math.PI / 4;
        ctx.moveTo(cx + Math.cos(a) * d + lr, cy + Math.sin(a) * d);
        ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, lr, 0, TAU);
    }
    ctx.strokeStyle = 'rgba(8,8,14,0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = fill;
    ctx.fill();
}


function heavyText(ctx, text, x, y, size, maxW) {
    let px = size;
    ctx.font = font(900, px);
    while (px > 8 && ctx.measureText(text).width > maxW) {
        px -= 1;
        ctx.font = font(900, px);
    }
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(2.5, px * 0.2);
    ctx.strokeStyle = 'rgba(8,8,14,0.92)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, x, y);
    ctx.textAlign = 'left';
}



const PACK_SPARKLES = [
    [40, 146, 0],
    [262, 26, 0.9],
    [258, 136, 1.7],
    [36, 38, 2.5],
    [256, 262, 3.3],
    [46, 318, 4.1],
    [238, 382, 4.9],
    [70, 238, 5.7]
];

function drawPackSparkles(ctx, t, onFlap) {
    const a0 = ctx.globalAlpha;
    ctx.fillStyle = 'rgb(255,248,214)';
    for (let i = 0; i < PACK_SPARKLES.length; i++) {
        const [x, y, ph] = PACK_SPARKLES[i];
        if ((y < P_CUT) !== onFlap) continue;
        const k = 0.5 + 0.5 * Math.sin(t * 2.4 + ph);
        const r = 4 + 9 * k;
        ctx.globalAlpha = a0 * (0.2 + 0.8 * k * k);
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.quadraticCurveTo(x, y, x, y + r);
        ctx.quadraticCurveTo(x, y, x - r, y);
        ctx.quadraticCurveTo(x, y, x, y - r);
        ctx.fill();
    }
    ctx.globalAlpha = a0;
}


export function drawLuck(ctx, cx, cy, r, luck, rgb, max = 4) {
    const step = r * 2.7;
    const x0 = cx - (step * (max - 1)) / 2;
    for (let i = 0; i < max; i++) clover(ctx, x0 + i * step, cy, r, i < luck, rgb);
}

function clover(ctx, cx, cy, r, lit, rgb) {
    ctx.fillStyle = lit ? `rgb(${rgb})` : `rgba(${rgb},0.16)`;
    const d = r * 0.5;
    for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI / 2) + Math.PI / 4;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.5, 0, TAU);
        ctx.fill();
    }
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = Math.max(1, r * 0.2);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + r * 0.25, cy + r * 0.8, cx + r * 0.7, cy + r * 1.2);
    ctx.stroke();
}



function drawPackBody(ctx, p, box, k, t, topOffset, alpha) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ART_O.flap = topOffset;
    ART_O.flapA = 1;
    drawPackArt(ctx, box.x, box.y, box.w, box.h, p.tier, t, ART_O);
    ctx.restore();
}
const ART_O = {
    flap: 0,
    flapA: 1,
    mark: true
};

function drawArrive(ctx, p, box, W, H, k, t) {
    const f = clamp(p.t / ARRIVE, 0, 1);
    const e = easeBack(f);
    if (p.gift) drawGiftGlow(ctx, box, k, t, f);
    ctx.save();
    if (p.from) {

        const s = lerp(p.from.w / box.w, 1, e);
        const cx = lerp(p.from.x + p.from.w / 2, box.x + box.w / 2, e);
        const cy = lerp(p.from.y + p.from.h / 2, box.y + box.h / 2, e);
        ctx.translate(cx, cy);
        ctx.scale(s, s);
        ctx.translate(-(box.x + box.w / 2), -(box.y + box.h / 2));
    } else {
        ctx.translate(0, (1 - e) * -H * 0.7);
    }
    drawPackBody(ctx, p, box, k, t, 0, 1);
    if (p.gift) drawGiftWrap(ctx, p, box, t);
    ctx.restore();
    drawTitle(ctx, p, box, W, k, f);
}

function drawTitle(ctx, p, box, W, k, a) {
    if (!p.title) return;
    const f = p.phase === 'cut' ? clamp(1 - p.cut * 2.5, 0, 1) : 1;
    if (a * f <= 0.01) return;
    ctx.globalAlpha = a * f;
    if (p.gift) {

        ctx.fillStyle = '#ffd166';
        fitFont(ctx, p.title, 10 * k, W - 60 * k, 400, 40 * k);
        ctx.shadowColor = 'rgba(255,209,102,0.55)';
        ctx.shadowBlur = 18 * k;
        tracked(ctx, p.title, box.x + box.w / 2, box.y - 58 * k, 10 * k);
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'rgba(0,0,0,0)';
    } else {
        ctx.fillStyle = '#e8e8f0';
        fitFont(ctx, p.title, 8 * k, W - 60 * k, 300, 24 * k);
        tracked(ctx, p.title, box.x + box.w / 2, box.y - 44 * k, 8 * k);
    }
    ctx.globalAlpha = 1;
}

function drawCutting(ctx, p, box, W, H, k, t, game) {
    const {
        x,
        y,
        w,
        h
    } = box;
    const breathe = p.phase === 'wait' ? 1 + Math.sin(t * 5) * 0.012 : 1;
    const cutY = y + h * CUT_FRAC;

    if (p.gift) drawGiftGlow(ctx, box, k, t, 1 - p.unwrap);
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(breathe, breathe);
    ctx.translate(-(x + w / 2), -(y + h / 2));


    drawTornPack(ctx, p, box, t, p.cut, p.peel, -1);
    if (p.gift) drawGiftWrap(ctx, p, box, t);
    ctx.restore();

    drawTitle(ctx, p, box, W, k, 1);


    if (p.gift) {
        drawGiftOpen(ctx, p, box, W, k, t);
    } else {
        const prompt = isTouch() ? tr('SWIPE TO OPEN') : tr('DRAG ACROSS TO OPEN');
        ctx.fillStyle = 'rgba(232,232,240,0.88)';
        fitFont(ctx, prompt, 8 * k, W - 60 * k, 300, 26 * k);
        ctx.globalAlpha = p.cut > 0 ? clamp(1 - p.cut * 1.8, 0, 1) : 0.86 + 0.14 * Math.sin(t * 3.2);
        tracked(ctx, prompt, x + w / 2, y + h + 50 * k, 8 * k);
        ctx.globalAlpha = 1;
    }


    if (p._demo > 0 && !p.gift) {
        const f = (p._demo % 2.2) / 1.5;
        if (f <= 1) {
            const gx = x + 14 * k + ease3(f) * (w - 28 * k);
            ctx.globalAlpha = Math.sin(clamp(f, 0, 1) * Math.PI) * 0.8;
            ctx.fillStyle = '#e8e8f0';
            ctx.beginPath();
            ctx.arc(gx, cutY, 11 * k, 0, TAU);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    addHit('pack', 0, x - 40 * k, y - 30 * k, w + 80 * k, h + 60 * k);
}











const GIFT_BAND_Y = 148,
    GIFT_BAND_H = 30;
const GIFT_KNOT_Y = GIFT_BAND_Y + GIFT_BAND_H / 2;
const GIFT_INK = 'rgba(70,40,6,0.85)';
const GIFT_TAG_X = PACK_W - 4,
    GIFT_TAG_Y = 6;
const GIFT_TAG_TILT = 0.2;
const GIFT_TAG_MAX = 176;
const GIFT_GLOW = '255,224,150';
const GIFT_GOLD = '242,196,67';


function drawGiftGlow(ctx, box, k, t, a) {
    if (a <= 0.01) return;
    const cx = box.x + box.w / 2,
        cy = box.y + box.h / 2;
    const R = box.h * 0.95;
    ctx.save();
    ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(cx, cy, box.w * 0.2, cx, cy, R);
    g.addColorStop(0, `rgba(${GIFT_GLOW},0.30)`);
    g.addColorStop(0.45, 'rgba(172,124,255,0.16)');
    g.addColorStop(1, 'rgba(172,124,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.15);
    const rg = ctx.createRadialGradient(0, 0, box.w * 0.15, 0, 0, R * 1.1);
    rg.addColorStop(0, `rgba(${GIFT_GLOW},0.22)`);
    rg.addColorStop(1, `rgba(${GIFT_GLOW},0)`);
    ctx.fillStyle = rg;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
        const a0 = (i / 12) * TAU;
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, R * 1.1, a0 - 0.09, a0 + 0.09);
        ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
}


function drawGiftWrap(ctx, p, box, t) {
    const off = p.unwrap;
    if (off >= 1) return;
    ctx.save();
    ctx.translate(box.x, box.y);
    ctx.scale(box.w / PACK_W, box.h / PACK_H);

    const bandA = clamp(1 - off * 2.4, 0, 1);
    if (bandA > 0) {
        ctx.save();
        ctx.globalAlpha *= bandA;
        ctx.translate(0, off * 36);
        drawGiftBand(ctx, t);
        ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha *= 1 - off;
    ctx.translate(PACK_W / 2 + off * 30, GIFT_KNOT_Y - off * 150);
    ctx.rotate(off * 0.7);
    ctx.scale(1 + off * 0.25, 1 + off * 0.25);
    drawGiftBow(ctx);
    ctx.restore();
    drawGiftSticker(ctx, p, t, off);
    ctx.restore();
}

function drawGiftBand(ctx, t) {
    const y = GIFT_BAND_Y,
        h = GIFT_BAND_H,
        x0 = -3,
        x1 = PACK_W + 3;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#fff0bd');
    g.addColorStop(0.35, '#f6cd57');
    g.addColorStop(0.75, '#d49a2c');
    g.addColorStop(1, '#a8711c');
    ctx.fillStyle = g;
    ctx.fillRect(x0, y, x1 - x0, h);

    ctx.fillStyle = 'rgba(60,34,4,0.35)';
    ctx.fillRect(x0, y, 8, h);
    ctx.fillRect(x1 - 8, y, 8, h);

    const sw = ((t * 0.35) % 1) * (PACK_W + 160) - 80;
    const s0 = Math.max(x0, sw - 40),
        s1 = Math.min(x1, sw + 40);
    if (s1 > s0) {
        const sg = ctx.createLinearGradient(sw - 40, 0, sw + 40, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.5, 'rgba(255,255,255,0.5)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(s0, y + 2, s1 - s0, h - 4);
    }
    ctx.strokeStyle = GIFT_INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.moveTo(x0, y + h);
    ctx.lineTo(x1, y + h);
    ctx.stroke();
}


function drawGiftBow(ctx) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = GIFT_INK;
    const g = ctx.createLinearGradient(0, -46, 0, 30);
    g.addColorStop(0, '#fff0bd');
    g.addColorStop(0.5, '#f2c443');
    g.addColorStop(1, '#c58a22');

    ctx.fillStyle = '#d9a032';
    for (const tl of GIFT_TAILS) {
        ctx.beginPath();
        ctx.moveTo(tl[0], tl[1]);
        for (let i = 2; i < tl.length; i += 2) ctx.lineTo(tl[i], tl[i + 1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    for (let s = -1; s <= 1; s += 2) {
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(8 * s, -4);
        ctx.bezierCurveTo(30 * s, -44, 82 * s, -46, 78 * s, -12);
        ctx.bezierCurveTo(76 * s, 14, 34 * s, 22, 8 * s, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(150,96,14,0.45)';
        ctx.beginPath();
        ctx.moveTo(14 * s, -2);
        ctx.bezierCurveTo(34 * s, -30, 64 * s, -30, 63 * s, -11);
        ctx.bezierCurveTo(62 * s, 3, 36 * s, 9, 14 * s, 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(28 * s, -33);
        ctx.quadraticCurveTo(50 * s, -42, 66 * s, -31);
        ctx.stroke();
        ctx.strokeStyle = GIFT_INK;
        ctx.lineWidth = 2.2;
    }

    ctx.fillStyle = g;
    rr(ctx, -12, -14, 24, 29, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(-7, -10, 14, 2.5);
}

const GIFT_TAILS = [
    [-4, 6, -18, 4, -48, 74, -38, 67, -30, 82],
    [4, 6, 16, 4, 42, 86, 34, 78, 24, 90],
];










function drawGiftSticker(ctx, p, t, off) {
    const pop = clamp((p.total - ARRIVE * 0.75) / 0.3, 0, 1);
    if (pop <= 0 || off >= 1) return;
    const word = tr('FREE');
    ctx.save();
    let px = 30;
    ctx.font = font(900, px);
    while (px > 16 && ctx.measureText(word).width > GIFT_TAG_MAX) {
        px -= 1;
        ctx.font = font(900, px);
    }
    const w = ctx.measureText(word).width + 36,
        h = 44;
    ctx.translate(GIFT_TAG_X + off * 90, GIFT_TAG_Y - off * 120);
    ctx.rotate(GIFT_TAG_TILT + off * 0.8);
    const s = easeBack(pop) * (1 + 0.04 * Math.sin(t * 5.5)) * (1 + off * 0.2);
    ctx.scale(s, s);
    ctx.globalAlpha *= 1 - off;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(ctx, -w / 2 + 3, -h / 2 + 4, w, h, h / 2);
    ctx.fill();
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, '#fff3b0');
    g.addColorStop(0.5, '#ffd23f');
    g.addColorStop(1, '#e09a1a');
    ctx.fillStyle = g;
    rr(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fill();
    ctx.strokeStyle = GIFT_INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    rr(ctx, -w / 2 + 4, -h / 2 + 4, w - 8, h - 8, (h - 8) / 2);
    ctx.stroke();
    ctx.fillStyle = '#4a2a00';
    ctx.textAlign = 'center';
    ctx.fillText(word, 0, px * 0.36);
    ctx.textAlign = 'left';
    ctx.restore();
}



function drawGiftOpen(ctx, p, box, W, k, t) {
    const a = p.drive > 0 || p.cut > 0 ? clamp(1 - p.unwrap * 2, 0, 1) : 1;
    if (a <= 0.01) return;
    const armed = p.arm >= GIFT_ARM;
    const label = tr('OPEN');
    ctx.font = font(500, 24 * k);
    const tw = measure(ctx, label, 8 * k);
    const bw = Math.min(W - 60 * k, Math.max(220 * k, tw + 90 * k)),
        bh = 58 * k;
    const cx = box.x + box.w / 2,
        cy = box.y + box.h + 56 * k;
    const bx = cx - bw / 2,
        by = cy - bh / 2;
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.save();
    ctx.globalAlpha *= a * (armed ? 1 : 0.55);

    const ph = (t * 0.6) % 1;
    const gr = ph * 14 * k;
    ctx.strokeStyle = `rgba(${GIFT_GOLD},${0.6 * (1 - ph) * (1 - ph)})`;
    ctx.lineWidth = 2 * k;
    rr(ctx, bx - gr, by - gr, bw + gr * 2, bh + gr * 2, bh / 2 + gr);
    ctx.stroke();
    ctx.fillStyle = `rgba(${GIFT_GOLD},${0.16 + 0.12 * pulse})`;
    rr(ctx, bx, by, bw, bh, bh / 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(${GIFT_GOLD},${0.75 + 0.25 * pulse})`;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    tracked(ctx, label, cx, cy + 8.5 * k, 8 * k);
    ctx.restore();
    addHit('packgift', 0, bx, by, bw, bh);
}
















const LIFT_SEG = [0, 14, 32];
const LIFT_K = [0.3, 0.68, 1];
const SHAFTS = [0.1, 0.27, 0.45, 0.63, 0.81];
const ART_T = {
    flap: 0,
    flapA: 1,
    mark: true,
    perfFrom: 0,
    lite: false
};


function tearYAt(p, x) {
    return P_CUT + tearY(p, x / PACK_W) * PACK_H;
}


function liftAt(x, xt, s) {
    const d = xt - x;
    if (d <= 0 || !s) return 0;
    let dy = 0;
    for (let j = 0; j < LIFT_SEG.length; j++) {
        const a = LIFT_SEG[j];
        if (d <= a) break;
        const b = j + 1 < LIFT_SEG.length ? LIFT_SEG[j + 1] : Infinity;
        dy -= (Math.min(d, b) - a) * s * LIFT_K[j];
    }
    return dy;
}


function traceTear(ctx, p, x0, x1, move, xt, s) {
    const a = p.tear;
    const y0 = tearYAt(p, x0) + liftAt(x0, xt, s);
    if (move) ctx.moveTo(x0, y0);
    else ctx.lineTo(x0, y0);
    if (x1 >= x0) {
        for (let i = 0; i < TEAR_PTS; i++) {
            const x = a[i * 2] * PACK_W;
            if (x <= x0) continue;
            if (x >= x1) break;
            ctx.lineTo(x, P_CUT + a[i * 2 + 1] * PACK_H + liftAt(x, xt, s));
        }
    } else {
        for (let i = TEAR_PTS - 1; i >= 0; i--) {
            const x = a[i * 2] * PACK_W;
            if (x >= x0) continue;
            if (x <= x1) break;
            ctx.lineTo(x, P_CUT + a[i * 2 + 1] * PACK_H + liftAt(x, xt, s));
        }
    }
    ctx.lineTo(x1, tearYAt(p, x1) + liftAt(x1, xt, s));
}


function leakRgb(p, cut) {
    if (!p._lrgb) p._lrgb = String(p.r.rgb).split(',').map(Number);
    const c = p._lrgb;
    const m = clamp((cut - 0.12) / 0.48, 0, 1);
    return `${Math.round(255 + (c[0] - 255) * m)},${Math.round(255 + (c[1] - 255) * m)},${Math.round(255 + (c[2] - 255) * m)}`;
}






function drawTornPack(ctx, p, box, t, cut, s, fly) {
    const flying = fly >= 0;
    const bodyA = flying ? clamp(1 - fly * 1.1, 0, 1) : 1;
    const flapA = flying ? clamp(1 - (fly - 0.24) / 0.3, 0, 1) : 1;
    if (bodyA <= 0.002 && flapA <= 0.002) return;
    const k = box.w / PACK_W;
    const xt = clamp(cut, 0, 1) * PACK_W;
    const lrgb = leakRgb(p, flying ? 1 : cut);
    const lit = (0.45 + 0.55 * cut) * (0.6 + 0.4 * p.r.peak);
    const a0 = ctx.globalAlpha;
    ctx.save();
    ctx.translate(box.x, box.y);
    ctx.scale(k, k);
    ART_T.lite = false;
    ART_T.perfFrom = flying ? PACK_W : xt + 3;


    if (bodyA > 0.002) {
        ctx.globalAlpha = a0 * bodyA;
        if (xt < 0.5) {
            drawPackArt(ctx, 0, 0, PACK_W, PACK_H, p.tier, t, ART_T);
        } else {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(xt, -80);
            ctx.lineTo(PACK_W + 80, -80);
            ctx.lineTo(PACK_W + 80, PACK_H + 80);
            ctx.lineTo(-80, PACK_H + 80);
            ctx.lineTo(-80, tearYAt(p, 0));
            traceTear(ctx, p, 0, xt, false, xt, 0);
            ctx.closePath();
            ctx.clip();
            drawPackArt(ctx, 0, 0, PACK_W, PACK_H, p.tier, t, ART_T);
            ctx.restore();
            drawTornEdge(ctx, p, 0, xt, 1);
            if (!flying) drawMouth(ctx, p, xt, s, lrgb, lit);
            else if (fly < 0.5) {

                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = a0 * bodyA * (1 - fly * 2);
                ctx.beginPath();
                traceTear(ctx, p, 0, PACK_W, true, 0, 0);
                ctx.strokeStyle = `rgba(${lrgb},0.55)`;
                ctx.lineWidth = 7;
                ctx.stroke();
                ctx.restore();
            }
        }
    }


    if (xt > 0.5 && flapA > 0.002) {
        ctx.globalAlpha = a0 * flapA;
        ctx.save();
        if (flying) {


            const px = PACK_W,
                py = tearYAt(p, PACK_W);
            ctx.translate(px + 250 * fly, py - 780 * fly + 1700 * fly * fly);
            ctx.rotate(2.2 * fly + 2.6 * fly * fly);
            ctx.translate(-px, -py);
        }
        drawLiftedFlap(ctx, p, t, xt, s, flying ? '' : lrgb, lit);
        ctx.restore();
    }
    ctx.globalAlpha = a0;


    if (!flying) {
        if (xt > 0.5) drawShafts(ctx, p, xt, s, lrgb, lit, t);
        if (xt > 0.5 && cut < 1) drawTearSpark(ctx, xt, tearYAt(p, xt), lrgb, lit, t);
        drawPerfGuide(ctx, xt, t, p.phase === 'wait');
    } else if (fly < 0.16) {

        const f = fly / 0.16;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a0 * (1 - f);
        ctx.beginPath();
        traceTear(ctx, p, 0, PACK_W, true, 0, 0);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 10 * (1 - f) + 1;
        ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
}


function drawLiftedFlap(ctx, p, t, xt, s, lrgb, lit) {
    ART_T.lite = true;
    ART_T.perfFrom = PACK_W;
    let dyR = 0;
    for (let j = 0; j < LIFT_SEG.length; j++) {
        const a = LIFT_SEG[j];
        if (a >= xt) break;
        const last = j === LIFT_SEG.length - 1 || LIFT_SEG[j + 1] >= xt;
        const xr = xt - a;
        const xl = last ? -80 : xt - LIFT_SEG[j + 1];
        const x0 = Math.max(0, xl);
        const sj = s * LIFT_K[j];
        ctx.save();

        ctx.transform(1, sj, 0, 1, 0, dyR - sj * xr);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(xr + 0.8, -80);
        ctx.lineTo(xl, -80);
        ctx.lineTo(xl, tearYAt(p, x0));
        traceTear(ctx, p, x0, xr + 0.8, false, 0, 0);
        ctx.closePath();
        ctx.clip();
        drawPackArt(ctx, 0, 0, PACK_W, PACK_H, p.tier, t, ART_T);
        ctx.restore();
        drawTornEdge(ctx, p, x0, xr, -1);
        if (lrgb) {

            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.beginPath();
            traceTear(ctx, p, x0, xr, true, 0, 0);
            ctx.strokeStyle = `rgba(${lrgb},${(0.5 * lit).toFixed(3)})`;
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();
        dyR += sj * (xl - xr);
        if (last) break;
    }
    ART_T.lite = false;
}






function drawTornEdge(ctx, p, x0, x1, side) {
    if (x1 - x0 < 0.5) return;
    ctx.save();
    ctx.lineJoin = 'miter';
    ctx.translate(0, side * 1.7);
    ctx.beginPath();
    traceTear(ctx, p, x0, x1, true, 0, 0);
    ctx.strokeStyle = '#f7f3ea';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    for (let i = 1; i < TEAR_PTS - 1; i += 2) {
        const x = p.tear[i * 2] * PACK_W;
        if (x <= x0 || x >= x1) continue;
        const y = P_CUT + p.tear[i * 2 + 1] * PACK_H;
        const lean = (((i * 37) % 7) - 3) * 0.6;
        ctx.moveTo(x, y);
        ctx.lineTo(x + lean, y - side * (2 + ((i * 5) % 4)));
    }
    ctx.strokeStyle = 'rgba(247,243,234,0.8)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    traceTear(ctx, p, x0, x1, true, 0, 0);
    ctx.strokeStyle = 'rgba(8,8,14,0.9)';
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'miter';
    ctx.stroke();
}


function drawMouth(ctx, p, xt, s, lrgb, lit) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    traceTear(ctx, p, xt, 0, true, xt, 0);
    traceTear(ctx, p, 0, xt, false, xt, s);
    ctx.closePath();


    const top = P_CUT + liftAt(0, xt, s) - 8;
    const g = ctx.createLinearGradient(0, P_CUT + 8, 0, Math.min(P_CUT - 6, top));
    g.addColorStop(0, `rgba(255,255,255,${(0.95 * lit).toFixed(3)})`);
    g.addColorStop(0.35, `rgba(${lrgb},${(0.9 * lit).toFixed(3)})`);
    g.addColorStop(1, `rgba(${lrgb},${(0.45 * lit).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(${lrgb},${(0.13 * lit).toFixed(3)})`;
    ctx.lineWidth = 22;
    ctx.stroke();
    ctx.strokeStyle = `rgba(${lrgb},${(0.26 * lit).toFixed(3)})`;
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${(0.6 * lit).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
}


function drawShafts(ctx, p, xt, s, lrgb, lit, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < SHAFTS.length; i++) {
        const x = xt * SHAFTS[i];
        const gap = -liftAt(x, xt, s);
        if (gap < 1.5) continue;
        const y = tearYAt(p, x) - gap * 0.5;
        const fl = 0.72 + 0.28 * Math.sin(t * (7 + i * 1.3) + i * 2.1);
        const len = (70 + ((i * 53) % 60)) * (0.6 + 0.4 * lit) + gap * 1.6;
        const g = ctx.createLinearGradient(0, y, 0, y - len);
        g.addColorStop(0, `rgba(${lrgb},${(0.32 * lit * fl).toFixed(3)})`);
        g.addColorStop(1, `rgba(${lrgb},0)`);
        ctx.fillStyle = g;
        const lean = (x - xt * 0.5) * 0.14;
        const wb = 2.5 + gap * 0.3,
            wt = wb * 2.6;
        ctx.beginPath();
        ctx.moveTo(x - wb, y);
        ctx.lineTo(x + wb, y);
        ctx.lineTo(x + lean + wt, y - len);
        ctx.lineTo(x + lean - wt, y - len);
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();
}


function drawTearSpark(ctx, x, y, lrgb, lit, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const R = 30 + 12 * lit;
    const g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.22, `rgba(${lrgb},0.6)`);
    g.addColorStop(1, `rgba(${lrgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - R, y - R, R * 2, R * 2);
    ctx.translate(x, y);
    ctx.rotate(t * 2.3);
    const L = 15 + 5 * Math.sin(t * 19);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(0, -L);
    ctx.quadraticCurveTo(0, 0, L, 0);
    ctx.quadraticCurveTo(0, 0, 0, L);
    ctx.quadraticCurveTo(0, 0, -L, 0);
    ctx.quadraticCurveTo(0, 0, 0, -L);
    ctx.fill();
    ctx.restore();
}






function drawPerfGuide(ctx, fromX, t, idle) {
    const x0 = Math.max(fromX + 3, P_NOTCH + 8),
        x1 = PACK_W - P_NOTCH - 5;
    if (x1 - x0 < 10) return;
    const cyc = idle ? 1.5 : 0.9;
    const hx = x0 - 30 + ((t % cyc) / cyc) * (x1 - x0 + 60);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let px = P_NOTCH + 8; px < PACK_W - P_NOTCH - 12; px += 12) {
        if (px < x0) continue;
        const d = (px + 3.5 - hx) / 24;
        const a = (idle ? 0.2 : 0.1) + 0.8 * Math.exp(-d * d);
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.fillRect(px, P_CUT - 1.5, 7, 3);
    }
    if (idle && hx > x0 - 12 && hx < x1 + 12) {
        const R = 20;
        const g = ctx.createRadialGradient(hx, P_CUT, 0, hx, P_CUT, R);
        g.addColorStop(0, 'rgba(255,255,255,0.7)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(hx - R, P_CUT - R, R * 2, R * 2);
    }
    ctx.restore();
}



function drawPayoff(ctx, p, box, W, H, k, t, game) {
    const {
        x,
        y,
        w,
        h
    } = box;
    const cx = x + w / 2;
    const cy = y + h * CUT_FRAC;
    const rgb = p.r.rgb;




    const sb = p.burstAt >= 0 ? Math.max(0, p.total - p.burstAt) : 1e3;
    const bf = clamp(sb / p.r.burst, 0, 1);
    const beam = sb < p.r.burst ? Math.sin(bf * Math.PI) :
        Math.max(0, 1 - (sb - p.r.burst) * 1.6);


    drawTornPack(ctx, p, box, t, 1, p.peelEnd, sb);




    if (beam > 0.01) {
        const R = 780 * k;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        g.addColorStop(0, `rgba(255,255,255,${0.34 * beam * p.r.peak})`);
        g.addColorStop(0.13, `rgba(${rgb},${0.30 * beam})`);
        g.addColorStop(0.34, `rgba(${rgb},${0.09 * beam})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = g;
        ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
        ctx.restore();
    }






    if (beam > 0.01 && p.r.rays) {
        const R = 640 * k;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.09);
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(0, 0, R, 0);
        g.addColorStop(0, `rgba(${rgb},${0.26 * beam})`);
        g.addColorStop(0.28, `rgba(${rgb},${0.11 * beam})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        for (let i = 0; i < p.r.rays; i++) {
            const len = p.rays[i * 3];
            const wb = p.rays[i * 3 + 1] * k;
            ctx.save();
            ctx.rotate((i / p.r.rays) * TAU + p.rays[i * 3 + 2]);
            ctx.scale(len, 1);
            ctx.beginPath();
            ctx.moveTo(0, -wb);
            ctx.lineTo(R, 0);
            ctx.lineTo(0, wb);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }


    if (beam > 0.01) {
        const g = ctx.createLinearGradient(cx, cy - 620 * k, cx, cy + 120 * k);
        g.addColorStop(0, `rgba(${rgb},0)`);
        g.addColorStop(0.55, `rgba(${rgb},${0.5 * beam})`);
        g.addColorStop(1, `rgba(255,255,255,${0.85 * beam})`);
        ctx.fillStyle = g;
        const bw = (34 + 120 * beam) * k;
        ctx.fillRect(cx - bw / 2, cy - 620 * k, bw, 740 * k);
    }


    for (let i = 0; i < p.r.rings; i++) {
        const d = sb - i * 0.11;
        if (d <= 0 || d > 0.85) continue;
        const f = d / 0.85;
        ctx.strokeStyle = `rgba(${rgb},${(1 - f) * 0.7})`;
        ctx.lineWidth = (7 - 5 * f) * k;
        ctx.beginPath();
        ctx.ellipse(cx, cy, (60 + 620 * f) * k, (18 + 180 * f) * k, 0, 0, TAU);
        ctx.stroke();
    }


    if (p.r !== RARITY.common && !p.noWord) {
        const d = sb;
        const a = clamp(d * 4, 0, 1) * clamp(2.4 - d, 0, 1);
        if (a > 0.01) {
            ctx.globalAlpha = a;
            ctx.fillStyle = `rgb(${rgb})`;
            const rl = tr(p.r.label);
            fitFont(ctx, rl, 16 * k, W - 60 * k, 500, 34 * k);
            tracked(ctx, rl, cx, y - 34 * k, 16 * k);
            ctx.globalAlpha = 1;
        }
    }

    if (p.cards) {
        if (p.phase === 'card' || p.phase === 'rest') drawFan(ctx, p, box, W, H, k, t, game);
        if (p.phase === 'rest') drawReadRest(ctx, p, W, H, t, game);
        return;
    }


    if (p.phase === 'card' || p.phase === 'rest') {
        const crgb = rarityOf(p.card).rgb;



        if (p.phase === 'rest') {



            const gy = y + h * 0.46;
            const R = 340 * k;
            const a = 0.20 + 0.10 * (0.5 + 0.5 * Math.sin(t * 2));
            const gg = ctx.createRadialGradient(cx, gy, 0, cx, gy, R);
            gg.addColorStop(0, `rgba(${crgb},${a})`);
            gg.addColorStop(0.42, `rgba(${crgb},${a * 0.42})`);
            gg.addColorStop(1, `rgba(${crgb},0)`);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = gg;
            ctx.fillRect(cx - R, gy - R, R * 2, R * 2);
            ctx.restore();
        }

        const rise = p.phase === 'card' ? clamp(p.t / CARD_RISE, 0, 1) : 1;
        const e = easeBack(rise);
        const flip = clamp(rise * 1.6, 0, 1);
        ctx.save();
        ctx.translate(cx, lerp(cy + h * 0.5, y + h * 0.46, e));
        const cs = 1.04 * k;

        ctx.scale(cs * Math.sin(flip * Math.PI / 2), cs);
        ctx.globalAlpha = clamp(rise * 3, 0, 1);



        ctx.translate(-CARD_BOX.w / 2, -CARD_BOX.h / 2);
        try {
            drawCardFace(ctx, p.card, `rgb(${crgb})`, crgb, t, FACE_READ_CSS / (cs * cssScale(game)));
        } catch (e2) {}
        ctx.restore();
    }

    if (p.phase === 'rest') drawRest(ctx, p, box, W, H, k, t, game);
}



function drawFan(ctx, p, box, W, H, k, t, game) {
    const n = p.cards.length;
    const mouthX = box.x + box.w / 2;
    const mouthY = box.y + box.h * 0.5;
    const accent = (TIER_ART[p.tier] && TIER_ART[p.tier].rgb) || '96,198,255';
    const pt = p.phase === 'rest' ? 1e3 : p.t;
    for (let i = 0; i < n; i++) {
        const sl = cardSlot(game, i, n);
        const sx = sl.x,
            s = sl.s;

        const lift = p.phase === 'rest' ? p.lift[i] : 0;
        const sy = sl.y + (p.phase === 'rest' ? Math.sin(t * 1.7 + i * 2.1) * 4 * s : 0) - lift * 16 * s;

        const f = clamp((pt - i * 0.04) / FAN, 0, 1);
        const e = easeBack(f);
        if (f <= 0) continue;
        const x = lerp(mouthX, sx, e);
        const yy = lerp(mouthY, sy, e);
        const sc = lerp(0.35 * k, s, e) * (1 + 0.04 * lift);

        const ft = clamp((pt - p.flipAt[i]) / FLIP, 0, 1);
        const card = p.cards[i];
        const crgb = rarityOf(card).rgb;
        if (ft >= 1 && p.phase === 'rest') {

            const R = 220 * s;
            const gg = ctx.createRadialGradient(x, yy, 0, x, yy, R);
            gg.addColorStop(0, `rgba(${crgb},0.16)`);
            gg.addColorStop(1, `rgba(${crgb},0)`);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = gg;
            ctx.fillRect(x - R, yy - R, R * 2, R * 2);
            ctx.restore();
        }
        ctx.save();
        ctx.translate(x, yy - Math.sin(ft * Math.PI) * 18 * s);
        ctx.scale(sc * Math.max(0.02, Math.abs(Math.cos(ft * Math.PI))), sc);
        ctx.translate(-CARD_BOX.w / 2, -CARD_BOX.h / 2);



        const own = pt - i * 0.04;
        const glow = own < FAN ? clamp(own / FAN, 0, 1) : Math.max(0, 1 - (own - FAN) / 0.7);
        const sweep = own < FAN + 0.4 ? clamp(own / (FAN + 0.4), 0, 1) : NaN;
        if (ft < 0.5) drawCardBack(ctx, t, crgb, backArt(card), glow, sweep);

        else {
            try {
                drawCardFace(ctx, card, `rgb(${crgb})`, crgb, t, FACE_READ_CSS / (s * cssScale(game)));
            } catch (e2) {}
        }
        ctx.restore();
        if (p.phase === 'card' && ft <= 0) {
            const w = CARD_BOX.w * sc,
                h = CARD_BOX.h * sc;
            addHit('packcard', i, x - w / 2, yy - h / 2, w, h);
        } else if (p.phase === 'rest') {
            const w = CARD_BOX.w * s,
                h = CARD_BOX.h * s;
            addHit('packread', i, sx - w / 2, sl.y - h / 2, w, h);
        }
    }
}

function drawReadRest(ctx, p, W, H, t, game) {
    const n = p.cards.length;
    const sl = packSlot(game, 0, n);
    const bottom = sl.y + (CARD_BOX.h * sl.s) / 2;
    const a = clamp(p.t * 3, 0, 1);
    const armed = p.t >= READ_ARM;
    const label = p.nextLabel || tr('CONTINUE');
    const by = Math.min(H - 60, bottom + 70);
    const hov = hoverIdx(game, 'packgo') >= 0;
    ctx.globalAlpha = a * (armed ? 0.86 + 0.14 * Math.sin(t * 3.2) : 0.4);
    ctx.fillStyle = hov ? '#ffffff' : '#e8e8f0';
    fitFont(ctx, label, 8, W - 120, 300, 28);
    tracked(ctx, label, W / 2, by, 8);
    ctx.globalAlpha = 1;
    addHit('packgo', 0, W / 2 - 220, by - 38, 440, 58);
}



function drawRest(ctx, p, box, W, H, k, t, game) {
    const {
        x,
        y,
        w,
        h
    } = box;
    const cx = x + w / 2;
    const a = clamp(p.t * 3, 0, 1);
    const crgb = rarityOf(p.card).rgb;


    const top = y + h * 0.46 + 292 * k;



    k = Math.max(k, phoneFloor(11) / 19);
    ctx.globalAlpha = a;

    const info = p.info;
    const dupe = !!(info && info.dupe);
    ctx.fillStyle = dupe ? 'rgba(200,200,210,0.85)' : `rgb(${crgb})`;
    const nc = dupe ? tr('DUPLICATE') : tr('NEW CARD');
    fitFont(ctx, nc, 12 * k, W - 60 * k, 500, 18 * k);
    tracked(ctx, nc, cx, top - 26 * k, 12 * k);

    const s = info || p.stats;
    if (dupe) {
        const line = p.sold ?
            tr('SOLD  ·  +{n} COINS', {
                n: p.sold
            }) :
            tr('YOU HAVE {n}  ·  SELLS FOR {c}', {
                n: info.copies | 0,
                c: info.sell | 0
            });
        ctx.fillStyle = p.sold ? '#ffe9a8' : 'rgba(200,200,210,0.78)';
        fitFont(ctx, line, 6 * k, W - 60 * k, 300, 19 * k);
        tracked(ctx, line, cx, top + 6 * k, 6 * k);
    } else if (s) {
        ctx.fillStyle = 'rgba(200,200,210,0.72)';
        const added = tr('ADDED TO YOUR COLLECTION  ·  {owned} / {total}', {
            owned: s.owned,
            total: s.total
        });
        fitFont(ctx, added, 6 * k, W - 60 * k, 300, 19 * k);
        tracked(ctx, added, cx, top + 6 * k, 6 * k);


        const bw = 320 * k,
            bh = 5 * k,
            bx = cx - bw / 2,
            by = top + 24 * k;
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        rr(ctx, bx, by, bw, bh, bh / 2);
        ctx.fill();
        const was = (s.owned - 1) / s.total;
        const now = s.owned / s.total;
        ctx.fillStyle = `rgb(${crgb})`;
        rr(ctx, bx, by, bw * lerp(was, now, ease3(clamp(p.t / 0.5, 0, 1))), bh, bh / 2);
        ctx.fill();
    }

    const by = top + 86 * k;
    if (p.actions === 'shop') {
        ctx.globalAlpha = 1;
        drawShopButtons(ctx, p, cx, by, W, k, t, game, a);
        return;
    }
    ctx.fillStyle = hoverIdx(game, 'packgo') >= 0 ? '#ffffff' : '#e8e8f0';
    const cont = tr('CONTINUE');
    fitFont(ctx, cont, 8 * k, 290 * k, 300, 26 * k);
    ctx.globalAlpha = a * (0.86 + 0.14 * Math.sin(t * 3.2));
    tracked(ctx, cont, cx, by, 8 * k);
    ctx.globalAlpha = 1;
    addHit('packgo', 0, cx - 150 * k, by - 34 * k, 300 * k, 54 * k);
}


function drawShopButtons(ctx, p, cx, by, W, k, t, game, a) {
    const list = restButtons(p);
    const n = list.length;
    const bw = Math.min(280 * k, (W - 60 * k - (n - 1) * 18 * k) / n);
    const bh = 56 * k,
        gap = 18 * k;
    const x0 = cx - (n * bw + (n - 1) * gap) / 2;
    const sel = p.sel < 0 || p.sel >= n ? n - 1 : p.sel;
    const armed = p.t >= REST_ARM;
    for (let i = 0; i < n; i++) {
        const id = list[i];
        const bx = x0 + i * (bw + gap),
            byy = by - bh / 2 - 8 * k;
        const hov = hoverIdx(game, BTN_HIT[id]) >= 0;
        const on = i === sel || hov;
        const poor = id === 'again' && p.canAgain && !p.canAgain();
        const gold = id === 'sell' || (id === 'again' && !poor);
        ctx.globalAlpha = a * (armed ? 1 : 0.55);
        ctx.fillStyle = on ? (gold ? 'rgba(242,196,67,0.16)' : 'rgba(232,232,240,0.12)') : 'rgba(200,200,210,0.04)';
        ctx.fillRect(bx, byy, bw, bh);
        ctx.strokeStyle = on ? (gold ? 'rgba(242,196,67,0.9)' : 'rgba(232,232,240,0.85)') : 'rgba(200,200,210,0.25)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, byy + 0.5, bw - 1, bh - 1);
        let label;
        if (id === 'again') label = tr('OPEN ANOTHER');
        else if (id === 'sell') label = tr('SELL  +{n}', {
            n: (p.info && p.info.sell) | 0
        });
        else label = tr('DONE');
        ctx.fillStyle = poor ? 'rgba(200,200,210,0.5)' : gold ? '#ffe9a8' : '#e8e8f0';
        if (id === 'again' && p.againText) {
            fitFont(ctx, p.againText, 4 * k, bw - 24 * k, 400, 19 * k);
            tracked(ctx, p.againText, bx + bw / 2, byy + bh / 2 + 7 * k, 4 * k);
        } else if (id === 'again') {

            const price = String(p.price | 0);
            ctx.font = font(400, 20 * k);
            const pw = ctx.measureText(price).width + 26 * k;
            fitFont(ctx, label, 4 * k, bw - pw - 34 * k, 400, 19 * k);
            const lw = measure(ctx, label, 4 * k);
            const tx = bx + bw / 2 - (lw + pw + 14 * k) / 2;
            tracked(ctx, label, tx, byy + bh / 2 + 7 * k, 4 * k, 'left');
            coinGlyph(ctx, tx + lw + 14 * k + 9 * k, byy + bh / 2, 9 * k);
            ctx.fillStyle = poor ? 'rgba(242,196,67,0.45)' : '#f2c443';
            ctx.font = font(400, 20 * k);
            tracked(ctx, price, tx + lw + 14 * k + 22 * k, byy + bh / 2 + 7 * k, 1, 'left');
        } else {
            fitFont(ctx, label, 5 * k, bw - 24 * k, 400, 20 * k);
            tracked(ctx, label, bx + bw / 2, byy + bh / 2 + 7 * k, 5 * k);
        }
        addHit(BTN_HIT[id], 0, bx, byy, bw, bh);
    }
    ctx.globalAlpha = 1;
}

function coinGlyph(ctx, x, y, r) {
    ctx.fillStyle = '#b8862a';
    ctx.beginPath();
    ctx.arc(x, y + r * 0.12, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f2c443';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,20,0.55)';
    ctx.lineWidth = Math.max(1, r * 0.14);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.62, 0, TAU);
    ctx.stroke();
}

function measure(ctx, text, tracking) {
    const n = glyphs(text).length;
    return ctx.measureText(text).width + tracking * (n - 1);
}

function drawFlecks(ctx, p, rgb) {
    const foil = (POUCH[p.tier] || POUCH.track).foil;
    const a0 = ctx.globalAlpha;
    for (let i = 0; i < FLECKS; i++) {
        const f = p.flecks[i];
        if (!f.on) continue;
        const a = clamp(f.life / f.max, 0, 1);
        if (f.kind === 2) {

            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = a0 * a;
            ctx.strokeStyle = `rgb(${rgb})`;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(f.x, f.y);
            ctx.lineTo(f.x - f.vx * 0.022, f.y - f.vy * 0.022);
            ctx.stroke();
            ctx.restore();
            continue;
        }

        const face = Math.abs(Math.cos(f.rot * 1.3 + i));
        ctx.globalAlpha = a0 * Math.min(1, a * 1.6);
        ctx.fillStyle = f.kind === 1 ? '#f5f1e7' : face > 0.9 ? '#ffffff' : foil[i % 3 === 0 ? 0 : 1];
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        const hh = f.s * (0.12 + 0.3 * face);
        ctx.fillRect(-f.s / 2, -hh, f.s, hh * 2);
        ctx.restore();
    }
    ctx.globalAlpha = a0;
}



function rr(ctx, x, y, w, h, r) {
    const k = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + k, y);
    ctx.arcTo(x + w, y, x + w, y + h, k);
    ctx.arcTo(x + w, y + h, x, y + h, k);
    ctx.arcTo(x, y + h, x, y, k);
    ctx.arcTo(x, y, x + w, y, k);
    ctx.closePath();
}



function fitFont(ctx, text, tracking, maxW, weight, size) {
    let px = size;
    const n = glyphs(text).length;
    ctx.font = font(weight, px);
    while (px > size * 0.4 && ctx.measureText(text).width + tracking * (n - 1) > maxW) {
        px *= 0.94;
        ctx.font = font(weight, px);
    }
}

function ease3(x) {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
}

function easeBack(x) {
    const t = clamp(x, 0, 1);
    const c = 1.70158,
        c3 = c + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}
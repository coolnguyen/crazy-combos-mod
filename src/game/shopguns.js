/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





























import {
    PARTS,
    SLOTS,
    SLOT_KEY,
    gunById,
    partById,
    partsFor,
    whyNot,
    hasSlot,
    DEFAULT_GUN,
    banGroups,
    isGadget,
    GADGET_CV,
} from '../combat/guns.js';
import {
    menuLevel
} from './update.js';
import {
    cardById
} from '../combat/cards.js';
import {
    rarityRgb
} from './cardpack.js';
import {
    artPlate
} from './shopcards.js';
import {
    preloadCardArt
} from '../render/cardimg.js';
import {
    statsFor
} from '../combat/stats.js';
import {
    ownsGun,
    ownsPart,
    equippedGunId,
    equipGun,
    loadoutOf,
    setPart,
    buyPart,
    buyGun,
    canAfford,
    isNew,
    markSeen,
    SHOP_GUNS,
} from './armory.js';
import {
    getSouls
} from './progression.js';
import {
    gearSprite,
    fitSprite,
    slotBoxes,
    preloadAll,
    artImage,
    rigOf,
    gearEnvelope
} from '../render/gunart.js';
import {
    RIG
} from '../render/gunrig.js';
import {
    SOUL,
    SOUL_RGB,
    drawSoul
} from '../render/soul.js';
import {
    gunCase
} from './guncase.js';
import {
    tracked,
    drawCardFace,
    CARD_BOX,
    FACE_READ_CSS
} from './cardpick.js';
import {
    font,
    floorPx,
    fitTrack,
    cssScale,
    splitName,
    unitsForCss
} from './uitheme.js';
import {
    glyphs
} from '../render/textw.js';
import {
    addHit,
    hoverIdx,
    hoverMovedIdx,
    clickIdx,
    consumeClick,
    rectOf
} from './pointer.js';
import {
    payWallet,
    purseRight
} from './payout.js';
import {
    uiCompact,
    isTouch
} from './device.js';
import {
    clamp
} from '../shared.js';
import {
    t,
    N_,
    upper
} from '../i18n.js';
import {
    fitFont
} from './rewards.js';
import {
    track
} from '../analytics.js';
import {
    adSoulsOn,
    adSoulsWatch,
    adSoulsLoading,
    adSoulsAmount
} from './adsouls.js';
import {
    adBlockText
} from './adrules.js';
import {
    adBlocked
} from '../ads/ads.js';

export const MINT = '#7dffd8';
const MINT_RGB = '125,255,216';
export const RARITY_RGB = {
    common: '204,204,216',
    uncommon: '58,160,255',
    rare: '255,90,212',
    legend: '255,210,74',
    default: '200,200,210'
};
const RARITY_NAME = {
    common: N_('COMMON'),
    uncommon: N_('UNCOMMON'),
    rare: N_('RARE'),
    legend: N_('THE BIG ONE'),
    default: N_('STARTER')
};


const ALL_SUBTABS = ['muzzle', 'rail', 'gun', 'mag', 'gadget'];
const SUB_NAME = {
    muzzle: N_('MUZZLE'),
    rail: N_('ATTACHMENT'),
    gun: N_('GUN'),
    mag: N_('MAGAZINE'),
    gadget: N_('GADGETS')
};

const slotOf = (sub) => (sub === 'gadget' ? 'rail' : sub);
const MISSING = {
    muzzle: N_('NO MUZZLE THREAD'),
    rail: N_('NO RAIL'),
    mag: N_('NO MAGAZINE SLOT')
};







const LAYOUT = {
    desktop: {
        bx: 110,
        by: 205,
        bw: 1140,
        bh: 440,
        px: 1270,
        pw: 540,
        ph: 440,
        tabsY: 690,
        sx: 110,
        sy: 712,
        sh: 210,
        sw: 1700,
        tileW: 200,
        tileH: 178,
        tileGap: 16,
        nameSize: 40,
        lineSize: 14,
        barY: 212,
        barGap: 25,
        barSize: 12,
        barX: 150,
        barW: 220,
        btnY: 404,
        btnW: 236,
        btnH: 50,
        btnSize: 19,
        soulsDY: 46,
        tabSize: 19,
        hotSize: 16,
        nameY: 58,
        kindY: 88,
        blurbY: 114,
        blurbGap: 6,
        blurbLines: 2,
        banDY: 34,
        partY: 112,
        partGap: 3,
        noteUnder: false,
    },
    compact: {
        bx: 36,
        by: 116,
        bw: 770,
        bh: 292,
        px: 818,
        pw: 426,
        ph: 446,
        tabsY: 434,
        sx: 36,
        sy: 446,
        sh: 116,
        sw: 770,
        tileW: 136,
        tileH: 108,
        tileGap: 10,
        nameSize: 26,
        lineSize: 12,
        barY: 198,
        barGap: 22,
        barSize: 11,
        barX: 150,
        barW: 140,
        btnY: 370,
        btnW: 190,
        btnH: 38,
        btnSize: 14,
        soulsDY: 30,
        tabSize: 15,
        hotSize: 12,
        nameY: 42,
        kindY: 66,
        blurbY: 90,
        blurbGap: 5,
        blurbLines: 3,
        banDY: 34,
        partY: 90,
        partGap: 4,
        noteUnder: true,
    },
};
let L = LAYOUT.desktop;



const TX = {};

function fit(game) {
    L = uiCompact() ? LAYOUT.compact : LAYOUT.desktop;
    const c = L === LAYOUT.compact;
    const f = (base) => floorPx(game, base, 9);
    TX.line = f(L.lineSize);
    TX.small = f(L.lineSize - 2);
    TX.ban = f(L.lineSize - 1);
    TX.bar = f(L.barSize);
    TX.val = f(L.barSize - 1);
    TX.btn = f(L.btnSize);
    TX.tab = f(L.tabSize);
    TX.hot = f(L.hotSize);
    TX.miss = f(L.hotSize - 3);
    TX.tile = f(c ? 10 : 13);
    TX.tileMin = TX.tile > (c ? 10 : 13) ? floorPx(game, 0, 8.5) : 0;
    TX.price = f(c ? 10 : 12);
    TX.souls = f(c ? 9 : 11);
    TX.ad = f(c ? 13 : 17);
    TX.adBlock = f(c ? 11 : 14);
}
fit(null);


function fitLine(ctx, text, maxW, track, weight, size, min = 1) {
    ctx.font = font(weight, size);
    const tr = fitTrack(ctx, text, maxW, track, min);
    fitFont(ctx, text, maxW, tr, weight, size);
    return tr;
}

const S = {
    sub: 'gun',
    gun: DEFAULT_GUN,
    sel: {
        gun: 0,
        muzzle: 0,
        rail: 0,
        mag: 0,
        gadget: 0
    },
    scroll: 0,
    target: 0,
    press: null,
    hover: -1,
    hotBtn: false,
    hotSpot: '',
    hotBans: false,
    hotSoul: false,
    hotArrow: '',
    bans: '',
    banSel: 0,
    snapT: 0,
    snapSlot: '',
    lastKey: '',
    prevMY: 0,
    t: 0,
};










const gadgetsOn = () => menuLevel() >= GADGET_CV;
let tabsGadgets = gadgetsOn();

function subtabs() {
    return tabsGadgets ? ALL_SUBTABS : ALL_SUBTABS.slice(0, 4);
}

function itemsOf(sub) {
    if (sub === 'gun') return [DEFAULT_GUN, ...SHOP_GUNS].map((id) => ({
        kind: 'gun',
        id
    }));
    const gad = sub === 'gadget';
    const parts = partsFor(slotOf(sub)).filter((p) => isGadget(p.id) === gad);
    return [{
        kind: 'none'
    }, ...parts.map((p) => ({
        kind: 'part',
        id: p.id
    }))];
}
const ITEMS = {};
for (const s of ALL_SUBTABS) ITEMS[s] = itemsOf(s);

function refreshItems() {
    const on = gadgetsOn();
    if (on === tabsGadgets) return;
    tabsGadgets = on;
    if (!on && S.sub === 'gadget') selectSub('rail');
}


export function _stripIds(sub) {
    refreshItems();
    return subtabs().includes(sub) ? ITEMS[sub].map((x) => x.id || '') : [];
}

export function _subtabs() {
    refreshItems();
    return subtabs().slice();
}
export function _sub() {
    return S.sub;
}

export function _strip() {
    return {
        scroll: S.scroll,
        target: S.target,
        max: maxScroll(),
        sel: S.sel[S.sub]
    };
}





function onFor(gunId, sub) {
    const id = loadoutOf(gunId)[SLOT_KEY[slotOf(sub)]] || '';
    if (sub === 'rail') return isGadget(id) ? '' : id;
    if (sub === 'gadget') return isGadget(id) ? id : '';
    return id;
}

function displaced(sub) {
    if (sub !== 'rail' && sub !== 'gadget') return '';
    const id = loadoutOf(S.gun).a || '';
    return id && isGadget(id) !== (sub === 'gadget') ? id : '';
}

function selectWorn(keep = '') {
    for (const sub of ALL_SUBTABS) {
        if (sub === 'gun' || sub === keep) continue;
        const on = onFor(S.gun, sub);
        const i = on ? ITEMS[sub].findIndex((x) => x.id === on) : 0;
        S.sel[sub] = i >= 0 ? i : 0;
    }
}


function stripLayout(sub) {
    const n = ITEMS[sub].length;
    const xs = [];
    for (let i = 0; i < n; i++) xs.push(i * (L.tileW + L.tileGap));
    return {
        xs,
        len: Math.max(0, n * (L.tileW + L.tileGap) - L.tileGap)
    };
}

function current() {
    return ITEMS[S.sub][S.sel[S.sub]] || ITEMS[S.sub][0];
}


function buildOf(gunId) {
    return {
        g: gunId,
        ...loadoutOf(gunId)
    };
}


function previewGear() {
    const it = current();
    if (S.sub === 'gun') {
        if (it.kind === 'gun') return buildOf(it.id);
        return buildOf(S.gun);
    }
    const b = buildOf(S.gun);
    const k = SLOT_KEY[slotOf(S.sub)];

    if (it.kind === 'none') {
        if (onFor(S.gun, S.sub)) b[k] = '';
    } else if (!whyNot(S.gun, it.id)) b[k] = it.id;
    return b;
}

const gk = (g) => `${g.g}|${g.m}|${g.a}|${g.z}`;
const statCache = new Map();

function statsOf(g) {
    const k = gk(g);
    let s = statCache.get(k);
    if (!s) {
        s = statsFor({
            gear: g
        });
        statCache.set(k, s);
        if (statCache.size > 64) statCache.delete(statCache.keys().next().value);
    }
    return s;
}




const BARS = [{
        label: N_('DAMAGE'),
        v: (s) => clamp(s.damage * s.pellets / 200, 0, 1),
        txt: (s) => s.pellets > 1 ? `${Math.round(s.damage)} ×${s.pellets}` : `${Math.round(s.damage)}`,
        n: (s) => s.damage * s.pellets,
        up: 1
    },
    {
        label: N_('FIRE RATE'),
        v: (s) => clamp(Math.sqrt(1 / Math.max(0.02, s.shotCooldown) / 25), 0, 1),
        txt: (s) => `${(1 / Math.max(0.02, s.shotCooldown)).toFixed(1)}/s`,
        n: (s) => 1 / Math.max(0.02, s.shotCooldown),
        up: 1
    },
    {
        label: N_('AMMO'),
        v: (s) => clamp(Math.sqrt(s.ammo / 80), 0, 1),
        txt: (s) => `${s.ammo}`,
        n: (s) => s.ammo,
        up: 1
    },
    {
        label: N_('RELOAD'),
        v: (s) => clamp(1 - s.reloadTime / 6, 0.03, 1),
        txt: (s) => `${s.reloadTime.toFixed(1)}s`,
        n: (s) => s.reloadTime,
        up: -1
    },
    {
        label: N_('BULLET SPEED'),
        v: (s) => clamp(s.speedMul / 4, 0, 1),
        txt: (s) => `×${s.speedMul.toFixed(2)}`,
        n: (s) => s.speedMul,
        up: 1
    },
    {
        label: N_('ACCURACY'),
        v: (s) => clamp(1 - (s.spread * s.spreadMul) / 0.5, 0.03, 1),
        txt: (s) => `${Math.round(100 * clamp(1 - (s.spread * s.spreadMul) / 0.5, 0, 1))}%`,
        n: (s) => -s.spread * s.spreadMul,
        up: 1
    },
    {
        label: N_('MOVE SPEED'),
        v: (s) => clamp((s.moveSpeedMul - 0.55) / 0.6, 0.03, 1),
        txt: (s) => `${Math.round(s.moveSpeedMul * 100)}%`,
        n: (s) => s.moveSpeedMul,
        up: 1
    },
];



function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}


function soulPrice(ctx, n, x, y, size, align = 'center', dim = false) {
    ctx.font = font(400, size);
    const txt = String(n);
    const w = ctx.measureText(txt).width + size * 0.9 + 4;
    const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    drawSoul(ctx, x0 + size * 0.4, y - size * 0.35, size * 0.42, dim ? 0.6 : 1);
    ctx.fillStyle = dim ? 'rgba(226,120,110,0.95)' : SOUL;
    ctx.textAlign = 'left';
    ctx.fillText(txt, x0 + size * 0.9 + 4, y);
}

function nameOf(it) {
    if (it.kind === 'none') return S.sub === 'mag' ? t('STOCK MAG') : t('NOTHING');
    if (it.kind === 'gun') return t(gunById(it.id).name);
    return t(partById(it.id).name);
}

function rarityOf(it) {
    if (it.kind === 'gun') return gunById(it.id).rarity;
    if (it.kind === 'part') return partById(it.id).rarity;
    return 'default';
}




function actionFor() {
    const it = current();
    const souls = getSouls();
    if (it.kind === 'gun') {
        const g = gunById(it.id);
        if (ownsGun(it.id)) {
            const on = equippedGunId() === it.id;
            return {
                label: on ? t('EQUIPPED ✓') : t('EQUIP'),
                can: !on,
                run: on ? '' : 'equip'
            };
        }
        const can = canAfford(g.price);
        return {
            label: t('BUY'),
            price: g.price,
            can,
            run: 'buygun',
            note: can ? '' : t('{n} MORE SOULS · 1 A KILL IN ONLINE MATCHES', {
                n: g.price - souls
            })
        };
    }
    const on = onFor(S.gun, S.sub);
    if (it.kind === 'none') {
        if (!on) return {
            label: S.sub === 'mag' ? t('STOCK MAG ✓') : t('NOTHING ON'),
            can: false,
            run: ''
        };
        return {
            label: t('TAKE OFF'),
            can: ownsGun(S.gun),
            run: 'off'
        };
    }
    const p = partById(it.id);
    const why = whyNot(S.gun, it.id);

    const other = displaced(S.sub);
    const swap = other && ownsGun(S.gun) && !why ? t('REPLACES YOUR {part}', {
        part: t(partById(other).name)
    }) : '';
    if (!ownsPart(it.id)) {
        const can = canAfford(p.price);
        const note = why ? fitNote(why) : (can ? swap : t('{n} MORE SOULS · 1 A KILL IN ONLINE MATCHES', {
            n: p.price - souls
        }));
        return {
            label: t('BUY'),
            price: p.price,
            can,
            run: 'buypart',
            note
        };
    }
    if (why) return {
        label: t("DOESN'T FIT"),
        can: false,
        run: '',
        note: fitNote(why)
    };
    if (!ownsGun(S.gun)) return {
        label: t('EQUIP'),
        can: false,
        run: '',
        note: t("YOU DON'T OWN THIS GUN YET")
    };
    if (on === it.id) return {
        label: t('REMOVE'),
        can: true,
        run: 'off'
    };
    return {
        label: t('EQUIP'),
        can: true,
        run: 'fit',
        note: swap
    };
}

function fitNote(why) {
    const g = gunById(S.gun);
    const gname = t(g.name);
    if (why === 'rail') return t('THE {gun} RAIL IS TOO SHORT FOR IT', {
        gun: gname
    });
    if (why === 'gun') return t("THE {gun} CAN'T TAKE IT", {
        gun: gname
    });
    return t("THE {gun} HAS NO {slot}", {
        gun: gname,
        slot: t(SUB_NAME[slotOf(S.sub)])
    });
}

function runAction(game, say) {
    const a = actionFor();
    const it = current();
    if (!a.run || !a.can) {
        if (a.price && !a.can) {
            sfx(game, 'dryFire');
            say(a.note || t('NOT ENOUGH SOULS'), true);
        } else if (a.note) {
            sfx(game, 'dryFire');
            say(a.note, true);
        }
        return;
    }
    if (a.run === 'buygun') {
        const r = buyGun(it.id);
        if (!r.ok) {
            sfx(game, 'dryFire');
            say(t('NOT ENOUGH SOULS'), true);
            return;
        }
        gunCase.open(game, it.id);
        return;
    }
    if (a.run === 'equip') {
        equipGun(it.id);
        S.gun = it.id;
        sfx(game, 'cardSelect');
        say(t('{gun} EQUIPPED · YOU TAKE IT INTO ONLINE MATCHES', {
            gun: t(gunById(it.id).name)
        }));
        return;
    }
    if (a.run === 'buypart') {
        const r = buyPart(it.id);
        if (!r.ok) {
            sfx(game, 'dryFire');
            say(t('NOT ENOUGH SOULS'), true);
            return;
        }
        sfx(game, 'cardSelect');
        if (ownsGun(S.gun) && !whyNot(S.gun, it.id)) {
            setPart(S.gun, slotOf(S.sub), it.id);
            say(t('{part} BOUGHT · ON YOUR {gun}', {
                part: t(partById(it.id).name),
                gun: t(gunById(S.gun).name)
            }));
        } else {
            say(t('{part} BOUGHT · IT FITS ANY GUN WITH THE SLOT', {
                part: t(partById(it.id).name)
            }));
        }
        S.snapT = 0.45;
        S.snapSlot = slotOf(S.sub);
        selectWorn(S.sub);
        return;
    }
    if (a.run === 'fit') {
        setPart(S.gun, slotOf(S.sub), it.id);
        sfx(game, 'cardHover', {
            rate: 1.2
        });
        S.snapT = 0.45;
        S.snapSlot = slotOf(S.sub);
        selectWorn(S.sub);
        return;
    }
    if (a.run === 'off') {
        setPart(S.gun, slotOf(S.sub), '');
        sfx(game, 'cardHover', {
            rate: 0.8
        });
    }
}



const DRAG_START = 8;
const WHEEL_K = 1.4;

function stripCols() {
    return Math.max(1, Math.floor((L.sw - 40 + L.tileGap) / (L.tileW + L.tileGap)));
}

function selectSub(sub) {
    if (S.sub === sub) return;
    S.sub = sub;
    S.lastKey = '';
    S.press = null;
    scrollToSel();
}

function scrollToSel() {
    const i = S.sel[S.sub];
    const lay = stripLayout(S.sub);
    const x0 = lay.xs[i] || 0,
        x1 = x0 + L.tileW;
    const view = stripViewW();
    if (x0 < S.target) S.target = x0;
    if (x1 > S.target + view) S.target = x1 - view;
    S.target = clamp(S.target, 0, maxScroll());
}

function stripViewW() {
    return L.sw - 40;
}

function maxScroll() {
    return Math.max(0, stripLayout(S.sub).len - stripViewW());
}

export const gunsTab = {
    enter() {
        fit(null);
        refreshItems();
        preloadAll();
        S.gun = equippedGunId();
        S.sub = 'gun';
        const gi = ITEMS.gun.findIndex((x) => x.kind === 'gun' && x.id === S.gun);
        S.sel.gun = gi >= 0 ? gi : 0;
        selectWorn();
        S.scroll = 0;
        S.target = 0;
        S.lastKey = '';
        S.press = null;
        S.bans = '';
        scrollToSel();
        S.scroll = S.target;
        try {
            track('guns_open', {
                gun: S.gun
            });
        } catch (e) {}
    },


    busy() {
        return gunCase.busy() || !!S.bans;
    },

    update(game, say) {
        fit(game);
        refreshItems();
        const rdt = (game.time && game.time.realDt) || 0;
        if (S.snapT > 0) S.snapT -= rdt;
        if (gunCase.busy()) {
            const out = gunCase.update(game);
            if (out === 'equip') {
                const g = gunCase.gun();
                if (g && equipGun(g)) {
                    S.gun = g;
                    const gi = ITEMS.gun.findIndex((x) => x.kind === 'gun' && x.id === g);
                    if (gi >= 0) S.sel.gun = gi;
                    say(t('{gun} EQUIPPED · YOU TAKE IT INTO ONLINE MATCHES', {
                        gun: t(gunById(g).name)
                    }));
                }
            } else if (out === 'done') {
                const g = gunCase.gun();
                if (g && ownsGun(g)) {
                    const gi = ITEMS.gun.findIndex((x) => x.kind === 'gun' && x.id === g);
                    if (gi >= 0) {
                        S.sel.gun = gi;
                        S.gun = g;
                        scrollToSel();
                    }
                }
            }
            return;
        }
        if (S.bans) {
            updateBans(game);
            return;
        }
        const inp = game.input && game.input.players && game.input.players[0];
        const items = ITEMS[S.sub];
        const n = items.length;


        const my = inp ? (inp.moveY || 0) : 0;
        const dir = my > 0.5 ? 1 : my < -0.5 ? -1 : 0;
        const tabs = subtabs();
        if (dir && dir !== S.prevMY) {
            const i = tabs.indexOf(S.sub);
            selectSub(tabs[clamp(i + dir, 0, tabs.length - 1)]);
            sfx(game, 'cardHover', {
                rate: 0.9 + 0.08 * tabs.indexOf(S.sub)
            });
        }
        S.prevMY = dir;
        const tabClick = clickIdx(game, 'gunsub');
        if (tabClick >= 0 && tabs[tabClick]) {
            consumeClick(game);
            selectSub(tabs[tabClick]);
            sfx(game, 'cardHover');
        }

        S.hotSoul = hoverIdx(game, 'gunsoul') >= 0;
        if (clickIdx(game, 'gunsoul') >= 0) {
            consumeClick(game);

            const r = rectOf('gunsoul', 0);
            adSoulsWatch(game, say, {
                origin: r ? {
                    x: r.x + r.w / 2,
                    y: r.y + r.h / 2,
                    top: r.y
                } : null
            });
            return;
        }
        const spot = clickIdx(game, 'gunspot');
        if (spot >= 0) {
            consumeClick(game);
            const slot = SLOTS[spot];

            const sub = slot === 'rail' && tabsGadgets && onFor(S.gun, 'gadget') ? 'gadget' : slot;
            if (hasSlot(S.gun, slot)) {
                selectSub(sub);
                sfx(game, 'cardHover', {
                    rate: 1.15
                });
            } else {
                sfx(game, 'dryFire');
                say(t(MISSING[slot]), true);
            }
        }
        const hs = hoverIdx(game, 'gunspot');
        S.hotSpot = hs >= 0 ? SLOTS[hs] : '';


        let keyed = false;
        if (inp && inp.leftPressed) {
            S.sel[S.sub] = (S.sel[S.sub] + n - 1) % n;
            keyed = true;
        }
        if (inp && inp.rightPressed) {
            S.sel[S.sub] = (S.sel[S.sub] + 1) % n;
            keyed = true;
        }
        S.hover = S.press && S.press.dragged ? -1 : hoverIdx(game, 'guntile');
        const ptr = game.input && game.input.pointer;

        const arrow = clickIdx(game, 'gunstripl') >= 0 ? -1 : clickIdx(game, 'gunstripr') >= 0 ? 1 : 0;
        S.hotArrow = hoverIdx(game, 'gunstripl') >= 0 ? 'l' : hoverIdx(game, 'gunstripr') >= 0 ? 'r' : '';
        if (arrow) {
            consumeClick(game);
            S.target = clamp(S.target + arrow * stripViewW() * 0.7, 0, maxScroll());
            sfx(game, 'cardHover', {
                gain: 0.5
            });
        }


        const click = arrow ? -1 : clickIdx(game, 'guntile');
        let picked = -1;
        if (click >= 0) {
            consumeClick(game);
            if (ptr && ptr.down) S.press = {
                idx: click,
                x: ptr.x,
                from: S.target,
                dragged: false
            };
            else picked = click;
        } else if (!arrow && clickIdx(game, 'gunstrip') >= 0) {
            consumeClick(game);
            if (ptr && ptr.down) S.press = {
                idx: -1,
                x: ptr.x,
                from: S.target,
                dragged: false
            };
        }
        if (S.press) {
            if (ptr && ptr.down) {
                const dx = ptr.x - S.press.x;
                if (!S.press.dragged && Math.abs(dx) > DRAG_START) S.press.dragged = true;
                if (S.press.dragged) S.target = S.scroll = clamp(S.press.from - dx, 0, maxScroll());
            } else {
                if (!S.press.dragged && S.press.idx >= 0) picked = S.press.idx;
                S.press = null;
            }
        }
        if (picked >= 0 && picked < ITEMS[S.sub].length) {
            S.sel[S.sub] = picked;
            scrollToSel();
        }
        if (keyed) scrollToSel();

        const wheel = ((game.input && game.input.wheelFrame) || 0) + ((game.input && game.input.wheelXFrame) || 0);
        if (wheel) S.target = clamp(S.target + wheel * WHEEL_K, 0, maxScroll());
        S.scroll += (S.target - S.scroll) * clamp(rdt * 14, 0, 1);


        const it = current();
        if (S.sub === 'gun' && it.kind === 'gun' && S.gun !== it.id) {
            S.gun = it.id;
            selectWorn();
        }
        if (it.kind === 'gun' && isNew(it.id)) markSeen(it.id);
        const key = `${S.sub}:${S.sel[S.sub]}`;
        if (key !== S.lastKey) {
            if (S.lastKey && S.lastKey.split(':')[0] === S.sub) {
                sfx(game, 'cardHover', {
                    gain: 0.6
                });
                if (S.sub !== 'gun' && it.kind === 'part' && !whyNot(S.gun, it.id)) {
                    S.snapT = 0.35;
                    S.snapSlot = slotOf(S.sub);
                }
            }
            S.lastKey = key;
        }


        S.hotBans = hoverIdx(game, 'gunbans') >= 0;
        const typed = (game.input && game.input.typedFrame) || [];
        if (clickIdx(game, 'gunbans') >= 0 || (it.kind === 'gun' && (typed.includes('b') || typed.includes('B')))) {
            consumeClick(game);
            if (it.kind === 'gun' && (gunById(it.id).bans || []).length) {
                openBans(game, it.id);
                return;
            }
        }

        S.hotBtn = hoverIdx(game, 'gunbtn') >= 0;
        const btn = clickIdx(game, 'gunbtn') >= 0;
        if (btn) consumeClick(game);
        if (btn || (inp && inp.confirmPressed && click < 0)) runAction(game, say);
    },

    render(game, ctx, o) {
        fit(game);
        const now = o.t;
        S.t = now;
        const W = (game.view && game.view.w) || 1920;
        const gear = previewGear();
        drawSoulsPurse(ctx, purseRight(game, W), now, game);
        drawBench(ctx, gear, now, o);
        drawPanel(ctx, gear, now);
        drawSubTabs(ctx, now);
        drawStrip(ctx, now);
    },


    renderOver(game, ctx, now) {
        const W = (game.view && game.view.w) || 1920;
        const H = (game.view && game.view.h) || 1080;
        if (S.bans) drawBans(ctx, game, W, H, now);
        if (gunCase.busy()) gunCase.render(ctx, W, H, now);
    },
};







function banCards(gunId) {
    const out = [];
    for (const g of banGroups(gunId))
        for (const id of g.ids) {
            const c = cardById(id);
            if (c) out.push({
                card: c,
                why: g.name
            });
        }
    return out;
}

function openBans(game, gunId) {
    preloadCardArt();
    S.bans = gunId;
    S.banSel = 0;
    sfx(game, 'cardHover', {
        rate: 1.1
    });
    try {
        track('gun_bans_open', {
            gun: gunId
        });
    } catch (e) {}
}

function closeBans(game) {
    S.bans = '';
    sfx(game, 'cardHover', {
        rate: 0.9
    });
}

function updateBans(game) {
    const inp = game.input && game.input.players && game.input.players[0];
    const typed = (game.input && game.input.typedFrame) || [];
    if (typed.includes('Backspace') || typed.includes('b') || typed.includes('B') ||
        clickIdx(game, 'banx') >= 0 || clickIdx(game, 'banbg') >= 0) {
        consumeClick(game);
        closeBans(game);
        return;
    }
    const n = banCards(S.bans).length;
    if (!n) {
        S.bans = '';
        return;
    }
    const my = inp ? (inp.moveY || 0) : 0;
    const dir = my > 0.5 ? 1 : my < -0.5 ? -1 : 0;
    let step = 0;
    if (dir && dir !== S.prevMY) step = dir;
    S.prevMY = dir;
    if (inp && inp.leftPressed) step = -1;
    if (inp && inp.rightPressed) step = 1;
    if (step) {
        S.banSel = (S.banSel + step + n) % n;
        sfx(game, 'cardHover', {
            gain: 0.6
        });
    }
    const hov = hoverMovedIdx(game, 'banrow');
    if (hov >= 0) S.banSel = hov;
    const click = clickIdx(game, 'banrow');
    if (click >= 0) {
        S.banSel = click;
        consumeClick(game);
    }
    S.banSel = clamp(S.banSel, 0, n - 1);
}

function drawBans(ctx, game, W, H, now) {
    const g = gunById(S.bans);
    if (!g) return;
    const groups = banGroups(g.id);
    const k = L === LAYOUT.compact ? 0.66 : 1;
    const pw = Math.min(W - 60, 1500 * k),
        ph = Math.min(H - 80, 820 * k);
    const x = (W - pw) / 2,
        y = (H - ph) / 2;
    const prevW = 380 * k,
        listW = pw - prevW;


    ctx.fillStyle = 'rgba(4,4,8,0.78)';
    ctx.fillRect(0, 0, W, H);
    addHit('banbg', 0, 0, 0, W, H);
    ctx.fillStyle = 'rgba(13,13,19,0.97)';
    ctx.fillRect(x, y, pw, ph);
    ctx.strokeStyle = 'rgba(255,150,120,0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, pw - 1, ph - 1);
    ctx.fillStyle = 'rgb(255,120,100)';
    ctx.fillRect(x, y, pw, 3);
    addHit('banpanel', 0, x, y, pw, ph);


    const lcx = x + listW / 2;
    ctx.fillStyle = '#e8e8f0';
    const head = t('{gun}  ·  BANNED CARDS', {
        gun: t(g.name)
    });
    fitFont(ctx, head, listW - 100 * k, 8, 300, 34 * k);
    tracked(ctx, head, lcx, y + 62 * k, 8);
    ctx.fillStyle = 'rgba(200,200,210,0.75)';
    const sub = t('NEVER DEALT WITH THIS GUN · THE COMBO IS NO FUN TO FIGHT');
    const subTr = fitLine(ctx, sub, listW - 80 * k, 3, 400, floorPx(game, 14 * k, 9));
    tracked(ctx, sub, lcx, y + 96 * k, subTr);


    const top = y + 136 * k,
        bottom = y + ph - 20 * k;
    const rowH = 44 * k,
        headH = 34 * k;
    const place = [];
    let col = 0,
        cy = top;
    for (const gr of groups) {
        if (cy > top && cy + headH + rowH > bottom) {
            col++;
            cy = top;
        }
        place.push({
            head: gr.name,
            col,
            y: cy
        });
        cy += headH;
        for (const id of gr.ids) {
            const c = cardById(id);
            if (!c) continue;
            if (cy + rowH > bottom) {
                col++;
                cy = top;
            }
            place.push({
                card: c,
                col,
                y: cy
            });
            cy += rowH;
        }
    }
    const ncols = col + 1;
    const colW = (listW - 50 * k) / ncols;
    const rs = floorPx(game, 15 * k, 9),
        hs = floorPx(game, 13 * k, 9);
    let idx = 0;
    for (const it of place) {
        const cx0 = x + 30 * k + it.col * colW;
        if (it.head) {
            ctx.fillStyle = 'rgba(255,150,120,0.95)';
            const hd = t(it.head);
            const hdTr = fitLine(ctx, hd, colW - 30 * k, 3, 500, hs);
            tracked(ctx, hd, cx0 + 6 * k, it.y + headH - 10 * k, hdTr, 'left');
            continue;
        }
        const i = idx++;
        const sel = i === S.banSel;
        const rgb = rarityRgb(it.card.rarity);
        if (sel) {
            ctx.fillStyle = 'rgba(232,232,240,0.08)';
            ctx.fillRect(cx0, it.y, colW - 16 * k, rowH - 4 * k);
            ctx.strokeStyle = 'rgba(232,232,240,0.45)';
            ctx.strokeRect(cx0 + 0.5, it.y + 0.5, colW - 16 * k - 1, rowH - 4 * k - 1);
        }
        const ps = rowH - 12 * k;
        artPlate(ctx, it.card, cx0 + 6 * k, it.y + 4 * k, ps, rgb);
        ctx.fillStyle = sel ? '#e8e8f0' : 'rgba(225,225,235,0.85)';
        const nm = upper(t(it.card.name));
        const nmTr = fitLine(ctx, nm, colW - 16 * k - ps - 30 * k, 1.5, 400, rs, 0.5);
        tracked(ctx, nm, cx0 + ps + 18 * k, it.y + rowH / 2 + rs * 0.3, nmTr, 'left');
        addHit('banrow', i, cx0, it.y, colW - 16 * k, rowH - 4 * k);
    }


    const all = banCards(g.id);
    const pick = all[clamp(S.banSel, 0, all.length - 1)];
    if (pick) {
        const px = x + listW,
            s = Math.min((prevW - 40 * k) / CARD_BOX.w, (ph - 150 * k) / CARD_BOX.h);
        const rgb = rarityRgb(pick.card.rarity);
        ctx.save();
        ctx.translate(px + prevW / 2, y + ph / 2 + 16 * k);
        ctx.scale(s, s);
        ctx.translate(-CARD_BOX.w / 2, -CARD_BOX.h / 2);
        try {
            drawCardFace(ctx, pick.card, `rgb(${rgb})`, rgb, now, FACE_READ_CSS / (s * cssScale(game)));
        } catch (e) {}
        ctx.restore();
        ctx.fillStyle = 'rgba(255,150,120,0.95)';
        const cap = t(pick.why);
        const capTr = fitLine(ctx, cap, prevW - 30 * k, 4, 500, floorPx(game, 15 * k, 9));
        tracked(ctx, cap, px + prevW / 2, y + ph / 2 + 16 * k - (CARD_BOX.h * s) / 2 - 18 * k, capTr);
    }


    const xx = x + pw - 34 * k,
        xy = y + 34 * k;
    const hx = hoverIdx(game, 'banx') >= 0;
    ctx.strokeStyle = hx ? '#e8e8f0' : 'rgba(200,200,210,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xx - 10, xy - 10);
    ctx.lineTo(xx + 10, xy + 10);
    ctx.moveTo(xx + 10, xy - 10);
    ctx.lineTo(xx - 10, xy + 10);
    ctx.stroke();
    addHit('banx', 0, xx - 26, xy - 26, 52, 52);
}



function drawSoulsPurse(ctx, W, now, game) {


    const compact = L === LAYOUT.compact;
    const x = W - (compact ? 150 : 214),
        y = (compact ? 62 : 112) + (compact ? 30 : 40);
    const iy = y - (compact ? 7 : 10);
    const purse = payWallet('souls', getSouls(), {
        x: x - 22,
        y: iy - (compact ? 18 : 22),
        w: W - 40 - (x - 22),
        h: compact ? 36 : 44,
        ix: x,
        iy,
        where: 'shop',
    });
    const k = purse.kick;
    drawSoul(ctx, x, iy, (compact ? 10 : 13) * (1 + 0.18 * k));
    ctx.fillStyle = SOUL;

    ctx.font = font(300, floorPx(game, compact ? 20 : 28, 10));
    ctx.save();
    ctx.translate(W - (compact ? 128 : 190), y);
    if (k > 0) ctx.scale(1 + 0.1 * k, 1 + 0.1 * k);
    tracked(ctx, String(purse.n), 0, 0, 3, 'left');
    ctx.restore();
    ctx.font = font(400, TX.souls);
    ctx.fillStyle = `rgba(${SOUL_RGB},0.75)`;
    tracked(ctx, t('SOULS'), W - (compact ? 128 : 190), y + (compact ? 4 : 6) + TX.souls, 4, 'left');
}









const envCache = new Map();

function benchFit(gunId) {
    let env = envCache.get(gunId);
    if (!env) {
        env = gearEnvelope(gunId, (pid) => !whyNot(gunId, pid));
        const all = env && PARTS.every((p) => !RIG.parts[p.id] || !!artImage(RIG.parts[p.id].src));
        if (all) envCache.set(gunId, env);
    }
    const g = rigOf(gunId);
    const box = env || [g.butt - 40, -g.h * 0.15, g.tip + 90, g.h * 1.15];
    const w = box[2] - box[0],
        h = box[3] - box[1];
    const res = Math.min((L.bw - 120) / w, (L.bh - 96) / h, (L.bw - 210) / (g.tip - g.butt));
    return {
        res,
        cx: (box[0] + box[2]) / 2,
        cy: (box[1] + box[3]) / 2
    };
}

function drawBench(ctx, gear, now, o = {}) {
    const {
        bx,
        by,
        bw,
        bh
    } = L;

    const cx = bx + bw / 2,
        cy = by + bh * 0.46;
    const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, bw * 0.62);
    g.addColorStop(0, 'rgba(34,40,54,0.96)');
    g.addColorStop(0.55, 'rgba(17,20,27,0.96)');
    g.addColorStop(1, 'rgba(10,11,15,0.96)');
    ctx.fillStyle = g;
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    const step = L === LAYOUT.compact ? 24 : 34;
    for (let yy = by + step / 2; yy < by + bh; yy += step) {
        for (let xx = bx + step / 2; xx < bx + bw; xx += step) {
            ctx.beginPath();
            ctx.arc(xx, yy, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.strokeStyle = 'rgba(200,200,210,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
    ctx.fillStyle = 'rgba(200,200,210,0.6)';
    ctx.font = font(400, TX.line);
    const bench = gunById(gear.g);
    const eqNow = equippedGunId() === gear.g;
    const cap = eqNow ? t('EQUIPPED · {gun}', {
        gun: t(bench.name)
    }) : (ownsGun(gear.g) ? t('ON THE BENCH · {gun}', {
        gun: t(bench.name)
    }) : t('PREVIEW · {gun}', {
        gun: t(bench.name)
    }));
    const capW = tracked(ctx, cap, bx + 24, by + 30, 4, 'left');


    if (o.msg) {
        ctx.save();
        ctx.globalAlpha *= o.msgA == null ? 1 : o.msgA;
        ctx.fillStyle = o.msgBad ? 'rgba(236,104,92,0.95)' : '#ffe9a8';
        const mTr = fitLine(ctx, o.msg, Math.max(200, bw - 72 - (capW || 0)), 4, 400, TX.line);
        tracked(ctx, o.msg, bx + bw - 24, by + 30, mTr, 'right');
        ctx.restore();
    } else {
        ctx.fillStyle = 'rgba(200,200,210,0.45)';

        const how = isTouch() ?
            (t('TAP A TAB  ·  TAP A PART OF THE GUN  ·  TAP AN ITEM, THEN BUY OR EQUIP').split(/\s*·\s*/)[1] || t('CLICK A PART OF THE GUN')) :
            t('CLICK A PART OF THE GUN');
        const hTr = fitLine(ctx, how, Math.max(120, bw - 72 - (capW || 0)), 4, 400, TX.line);
        tracked(ctx, how, bx + bw - 24, by + 30, hTr, 'right');
    }

    const fitB = benchFit(gear.g);
    const res = Math.round(fitB.res * 200) / 200;
    const sp = gearSprite(gear, res, 'shop');
    if (!sp) {
        ctx.fillStyle = 'rgba(200,200,210,0.5)';
        tracked(ctx, t('LOADING…'), cx, cy, 6);
        return;
    }
    const R = rigOf(gear.g);

    const dx = cx - (fitB.cx - R.grip[0]) * res - sp.ox;
    const dy = by + 24 + bh / 2 - (fitB.cy - R.grip[1]) * res - sp.oy;

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, by + bh - 34, bw * 0.36, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const owned = ownsGun(gear.g);
    if (!owned) {
        ctx.save();
        ctx.globalAlpha = 0.9;
    }
    ctx.drawImage(sp.main, dx, dy);
    if (!owned) {
        ctx.restore();
        ctx.fillStyle = 'rgba(8,9,13,0.45)';
        ctx.fillRect(bx + 1, by + 40, bw - 2, bh - 80);
    }


    const boxes = slotBoxes(gear, sp);
    if (!boxes) return;
    const pulse = 0.55 + 0.25 * Math.sin(now * 3.2);
    for (let i = 0; i < SLOTS.length; i++) {
        const slot = SLOTS[i];
        const have = boxes.have[slot];
        const miss = boxes.miss[slot];
        const b = have || miss;
        if (!b) continue;
        const x0 = dx + b[0],
            y0 = dy + b[1],
            x1 = dx + b[2],
            y1 = dy + b[3];
        const pad = 8;
        const on = slotOf(S.sub) === slot,
            hot = S.hotSpot === slot;
        const snap = S.snapSlot === slot && S.snapT > 0 ? S.snapT / 0.45 : 0;
        if (have) {
            ctx.save();
            ctx.lineWidth = hot || on ? 3 : 2;
            ctx.setLineDash(on || hot ? [] : [8, 7]);
            const a = hot ? 1 : on ? 0.85 : 0.35 * pulse + 0.15;
            ctx.strokeStyle = `rgba(${MINT_RGB},${a.toFixed(3)})`;
            if (hot || on || snap) {
                ctx.shadowColor = MINT;
                ctx.shadowBlur = 14 + 22 * snap;
            }
            roundRect(ctx, x0 - pad - 10 * snap, y0 - pad - 10 * snap, x1 - x0 + 2 * pad + 20 * snap, y1 - y0 + 2 * pad + 20 * snap, 14);
            ctx.stroke();
            ctx.restore();
            const partId = gear[SLOT_KEY[slot]];
            const label = partId ? t(partById(partId).name) : (slot === 'mag' ? t('STOCK MAG') : t('+ ADD {slot}', {
                slot: t(SUB_NAME[slot])
            }));
            ctx.fillStyle = hot || on ? MINT : `rgba(${MINT_RGB},0.75)`;
            ctx.font = font(400, TX.hot);


            const lw = ctx.measureText(label).width + label.length * 4;
            const side = slot !== 'rail' && x1 + pad + 16 + lw < L.bx + L.bw - 12;
            if (side) {
                tracked(ctx, label, x1 + pad + 16, (y0 + y1) / 2 + TX.hot * 0.35, 4, 'left');
            } else {

                const ly = slot === 'rail' ? y0 - pad - 10 : y1 + pad + 26;
                const lx = clamp((x0 + x1) / 2, L.bx + lw / 2 + 12, L.bx + L.bw - lw / 2 - 12);
                tracked(ctx, label, lx, clamp(ly, L.by + 52, L.by + L.bh - 12), 4);
            }
        } else if (on || hot) {


            ctx.save();
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 6]);
            ctx.strokeStyle = 'rgba(200,200,210,0.5)';
            roundRect(ctx, x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, 12);
            ctx.stroke();
            ctx.restore();
            ctx.fillStyle = 'rgba(200,200,210,0.75)';
            ctx.font = font(400, TX.miss);
            const label = t(MISSING[slot]);
            const lw = ctx.measureText(label).width + label.length * 3;

            if (slot !== 'rail' && x1 + pad + 16 + lw < L.bx + L.bw - 12) {
                tracked(ctx, label, x1 + pad + 16, (y0 + y1) / 2 + TX.miss * 0.35, 3, 'left');
            } else {
                const lx = clamp((x0 + x1) / 2, L.bx + lw / 2 + 12, L.bx + L.bw - lw / 2 - 12);
                tracked(ctx, label, lx, clamp(y1 + pad + 24, L.by + 52, L.by + L.bh - 12), 3);
            }
        }
        addHit('gunspot', i, x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad);
    }
}






function silhouette(sp) {
    if (sp.dark) return sp.dark;
    const c = document.createElement('canvas');
    c.width = sp.main.width;
    c.height = sp.main.height;
    const x = c.getContext('2d');
    if (sp.mag) x.drawImage(sp.mag, 0, 0);
    x.drawImage(sp.main, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(0,0,0,0.88)';
    x.fillRect(0, 0, c.width, c.height);
    sp.dark = c;
    return c;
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



function drawPanel(ctx, gear, now) {
    const x = L.px,
        y = L.by,
        pw = L.pw,
        ph = L.ph;
    const it = current();
    const rar = rarityOf(it);
    ctx.fillStyle = 'rgba(13,13,19,0.92)';
    ctx.fillRect(x, y, pw, ph);
    ctx.strokeStyle = 'rgba(200,200,210,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, pw - 1, ph - 1);
    ctx.fillStyle = `rgb(${RARITY_RGB[rar] || RARITY_RGB.default})`;
    ctx.fillRect(x, y, pw, 3);

    const lx = x + 26;
    const compact = L === LAYOUT.compact;

    ctx.fillStyle = '#e8e8f0';
    const name = nameOf(it);
    fitFont(ctx, name, pw - 52, 8, 200, L.nameSize);
    tracked(ctx, name, lx, y + L.nameY, 8, 'left');
    let kind = '',
        line = '';
    if (it.kind === 'gun') {
        const g = gunById(it.id);
        kind = `${t(g.cls)} · ${t(RARITY_NAME[g.rarity])}`;
        line = t(g.blurb);
    } else if (it.kind === 'part') {
        const p = partById(it.id);
        kind = `${t(isGadget(p.id) ? N_('GADGET') : SUB_NAME[p.slot])} · ${t(RARITY_NAME[p.rarity])}`;
    } else {
        kind = S.sub === 'mag' ? t('THE MAGAZINE THE GUN CAME WITH') : t('THE SLOT, EMPTY');
    }
    ctx.fillStyle = `rgb(${RARITY_RGB[rar] || RARITY_RGB.default})`;
    const kTr = fitLine(ctx, upper(kind), pw - 52, 4, 400, TX.line);
    tracked(ctx, upper(kind), lx, y + L.kindY, kTr, 'left');
    if (line) {
        ctx.fillStyle = 'rgba(200,200,210,0.82)';
        ctx.font = font(300, TX.line);




        const lh = TX.line + L.blurbGap;
        const under = y + L.barY - L.banDY - Math.max(TX.small, TX.ban + 13) * 0.85 - 4;
        const fit = Math.max(1, Math.floor((under - (y + L.blurbY)) / lh) + 1);
        wrapLines(ctx, line, lx, y + L.blurbY, pw - 52, lh, Math.min(L.blurbLines, fit));
    }


    if (it.kind === 'gun') {
        const n = (gunById(it.id).bans || []).length;
        const ty = y + L.barY - L.banDY;
        if (n) {
            const hot = S.hotBans;
            const txt = t('BANNED CARDS ({n})', {
                n
            }) + '  ›';
            ctx.font = font(400, TX.ban);
            fitFont(ctx, txt, pw - 60, 3, 400, TX.ban);
            const tw = ctx.measureText(txt).width + 3 * Array.from(txt).length;
            const bh = TX.ban + 13;
            ctx.fillStyle = hot ? 'rgba(255,120,100,0.2)' : 'rgba(255,120,100,0.08)';
            ctx.fillRect(lx - 8, ty - bh + 6, tw + 14, bh);
            ctx.strokeStyle = hot ? 'rgba(255,150,120,0.95)' : 'rgba(255,150,120,0.45)';
            ctx.lineWidth = 1;
            ctx.strokeRect(lx - 7.5, ty - bh + 6.5, tw + 13, bh - 1);
            ctx.fillStyle = hot ? '#ffd2c4' : 'rgba(255,150,120,0.95)';
            tracked(ctx, txt, lx, ty, 3, 'left');
            addHit('gunbans', 0, lx - 8, ty - bh + 6, tw + 14, bh);
        } else {
            ctx.fillStyle = 'rgba(125,255,216,0.7)';
            const txt = t('EVERY CARD CAN BE DEALT');
            const eTr = fitLine(ctx, txt, pw - 52, 3, 400, TX.small);
            tracked(ctx, txt, lx, ty, eTr, 'left');
        }
    }


    const before = statsOf(buildOf(S.gun));
    const after = statsOf(gear);
    let by = y + L.barY - (it.kind === 'part' ? 0 : 0);
    if (it.kind === 'part') {
        const p = partById(it.id);
        let ly = y + L.partY;
        const lines = [...p.pros.map((x) => ['#56e39a', `+ ${upper(t(x))}`]), ...p.cons.map((x) => ['#ff7b6b', `− ${upper(t(x))}`])];
        for (const [col, txt] of lines.slice(0, 4)) {
            ctx.fillStyle = col;
            const pTr = fitLine(ctx, txt, pw - 52, 1.5, 400, TX.small, 0.5);
            tracked(ctx, txt, lx, ly, pTr, 'left');
            ly += TX.small + 2 + L.partGap;
        }
    }


    ctx.font = font(400, TX.val);
    let valW = 0;
    for (const B of BARS) {
        const changed = Math.abs(B.n(after) - B.n(before)) > 1e-6;
        const txt = changed ? `${B.txt(before)} → ${B.txt(after)}` : B.txt(after);
        valW = Math.max(valW, ctx.measureText(txt).width + Array.from(txt).length);
    }


    ctx.font = font(400, TX.bar);
    let labX = L.barX;
    for (const B of BARS) labX = Math.max(labX, Math.ceil(measureLine(ctx, t(B.label), 1)) + 13);
    const barW = Math.max(60, Math.min(L.barW, x + pw - 22 - valW - 14 - (lx + labX)));
    for (let i = 0; i < BARS.length; i++) {
        const B = BARS[i];
        const yy = by + i * L.barGap;
        const v0 = B.v(before),
            v1 = B.v(after);
        const d = B.n(after) - B.n(before);
        const changed = Math.abs(d) > 1e-6;
        ctx.fillStyle = changed ? '#e8e8f0' : 'rgba(200,200,210,0.62)';

        const bTr = fitLine(ctx, t(B.label), labX - 12, 3, 400, TX.bar);
        tracked(ctx, t(B.label), lx, yy, bTr, 'left');
        const bx0 = lx + labX,
            bw = barW;
        ctx.fillStyle = 'rgba(40,44,56,0.9)';
        ctx.fillRect(bx0, yy - 10, bw, 9);
        ctx.fillStyle = 'rgba(207,214,228,0.9)';
        ctx.fillRect(bx0, yy - 10, bw * Math.min(v0, v1), 9);
        if (changed) {
            const good = (d > 0) === (B.up > 0);
            ctx.fillStyle = good ? '#56e39a' : '#ff6b6b';
            ctx.fillRect(bx0 + bw * Math.min(v0, v1), yy - 10, bw * Math.abs(v1 - v0), 9);
        }
        ctx.fillStyle = changed ? ((d > 0) === (B.up > 0) ? '#56e39a' : '#ff7b6b') : 'rgba(200,200,210,0.7)';
        ctx.font = font(400, TX.val);
        const txt = changed ? `${B.txt(before)} → ${B.txt(after)}` : B.txt(after);
        tracked(ctx, txt, x + pw - 22, yy, 1, 'right');
    }


    const a = actionFor();
    const bw = L.btnW,
        bh = L.btnH;
    const bxb = lx,
        byb = y + L.btnY - bh / 2;
    const hot = S.hotBtn;
    const col = a.price ? SOUL_RGB : '232,232,240';
    ctx.fillStyle = a.can ? `rgba(${col},${hot ? 0.24 : 0.13})` : 'rgba(200,200,210,0.05)';
    ctx.fillRect(bxb, byb, bw, bh);
    ctx.strokeStyle = a.can ? `rgba(${col},${hot ? 1 : 0.8})` : 'rgba(200,200,210,0.25)';
    ctx.strokeRect(bxb + 0.5, byb + 0.5, bw - 1, bh - 1);
    addHit('gunbtn', 0, bxb, byb, bw, bh);
    ctx.fillStyle = a.can ? '#f1ecff' : 'rgba(200,200,210,0.6)';
    const bs = TX.btn;
    if (a.price) {
        const aTr = fitLine(ctx, a.label, bw * 0.5, 7, 400, bs, 2);
        tracked(ctx, a.label, bxb + bw * 0.34, byb + bh / 2 + bs * 0.36, aTr);
        soulPrice(ctx, a.price, bxb + bw * 0.74, byb + bh / 2 + bs * 0.36, bs, 'center', !a.can);
    } else {
        const aTr = fitLine(ctx, a.label, bw - 20, 6, 400, bs, 2);
        tracked(ctx, a.label, bxb + bw / 2, byb + bh / 2 + bs * 0.36, aTr);
    }
    if (a.note) {
        ctx.fillStyle = 'rgba(200,200,210,0.66)';
        ctx.font = font(300, TX.small);

        if (L.noteUnder) wrapLines(ctx, upper(a.note), bxb, byb + bh + 6 + TX.small, pw - 52, TX.small + 4, 2);
        else wrapLines(ctx, upper(a.note), bxb + bw + 16, byb + 16, pw - bw - 60, TX.small + 4, 3);
    }
}

function wrapLines(ctx, text, x, y, maxW, lh, maxLines) {
    const words = String(text).split(/\s+/);
    let line = '',
        n = 0;
    ctx.textAlign = 'left';
    for (let i = 0; i < words.length; i++) {
        const test = line ? line + ' ' + words[i] : words[i];
        if (ctx.measureText(test).width > maxW && line) {
            if (n === maxLines - 1) {

                let cut = line;
                while (cut && ctx.measureText(cut + '…').width > maxW) cut = cut.slice(0, -1);
                ctx.fillText(cut.trimEnd() + '…', x, y + n * lh);
                return;
            }
            ctx.fillText(line, x, y + n * lh);
            n++;
            line = words[i];
        } else line = test;
    }
    if (line && n < maxLines) ctx.fillText(line, x, y + n * lh);
}



function drawSubTabs(ctx, now) {
    const tabs = subtabs();
    const y = L.tabsY;
    const x0 = L.sx + 20;




    let ad = adSoulsOn();
    let room = L.sx + L.sw - 20 - (ad ? soulsAdW(ctx) + 18 : 0) - x0;
    const minSize = Math.max(9, unitsForCss(ctx, 8));
    const names = tabs.map((k) => t(SUB_NAME[k]));
    let tr = 7,
        gap = L === LAYOUT.compact ? 34 : 56,
        size = TX.tab;
    const rowW = () => {
        ctx.font = font(300, size);
        let w = 0;
        for (const nm of names) w += measureLine(ctx, nm, tr);
        return w + gap * (names.length - 1);
    };
    while (rowW() > room && (tr > 3 || gap > 18)) {
        if (tr > 3) tr -= 1;
        if (gap > 18) gap -= 4;
    }
    while (rowW() > room && size > minSize) size -= 1;
    if (rowW() > room && ad) {
        ad = false;
        room = L.sx + L.sw - 20 - x0;
        size = TX.tab;
        while (rowW() > room && size > minSize) size -= 1;
    }
    let x = x0;
    for (let i = 0; i < tabs.length; i++) {
        const key = tabs[i];
        const on = S.sub === key;
        const name = names[i];
        ctx.font = font(300, size);
        const w = measureLine(ctx, name, tr);
        const dim = key !== 'gun' && !hasSlot(S.gun, slotOf(key));
        ctx.fillStyle = on ? '#e8e8f0' : dim ? 'rgba(200,200,210,0.3)' : key === 'gadget' ? `rgba(${MINT_RGB},0.8)` : 'rgba(200,200,210,0.66)';
        tracked(ctx, name, x, y, tr, 'left');
        if (on) {
            ctx.strokeStyle = `rgba(232,232,240,${0.55 + 0.25 * Math.sin(now * 3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, y + 12);
            ctx.lineTo(x + w, y + 12);
            ctx.stroke();
        }
        addHit('gunsub', i, x - 12, y - 26, w + 24, 42);
        x += w + gap;
    }

    if (ad) {
        drawSoulsAd(ctx, now);
        return;
    }

    const hint = t('W / S OR CLICK THE GUN');
    const right = L.sx + L.sw - 20,
        left = right - (x - gap + 40);
    ctx.font = font(400, TX.small);
    const hTr = fitTrack(ctx, hint, left, 3, 1);
    if (measureLine(ctx, hint, hTr) > left) return;
    ctx.fillStyle = 'rgba(200,200,210,0.45)';
    tracked(ctx, hint, right, y, hTr, 'right');
}

function measureLine(ctx, text, tr) {
    const s = glyphs(text);
    let w = 0;
    for (const ch of s) w += ctx.measureText(ch).width;
    return w + tr * Math.max(0, s.length - 1);
}






function soulsAdLabel() {

    const blocked = adBlocked();
    const label = blocked ? adBlockText() : adSoulsLoading() ? t('LOADING…') : t('▶ +{n} SOULS', {
        n: adSoulsAmount()
    });
    return {
        label,
        blocked,
        size: blocked ? TX.adBlock : TX.ad
    };
}

function soulsAdW(ctx) {
    const compact = L === LAYOUT.compact;
    const {
        label,
        size
    } = soulsAdLabel();
    ctx.font = font(500, size);
    let w = 0;
    for (const ch of label) w += ctx.measureText(ch).width + 3;
    w -= 3;
    return Math.max(compact ? 120 : 180, w + (compact ? 28 : 40));
}

function drawSoulsAd(ctx, now) {
    const compact = L === LAYOUT.compact;
    const right = L.sx + L.sw - 20;
    const loading = adSoulsLoading();
    const {
        label,
        blocked,
        size
    } = soulsAdLabel();
    const bh = compact ? 30 : 40;
    const bw = soulsAdW(ctx);
    ctx.font = font(500, size);
    const bx = right - bw,
        by = L.tabsY - bh * 0.72;
    const a = actionFor();
    const want = !loading && !blocked && !!(a.price && !a.can);
    const pulse = want ? 0.5 + 0.5 * Math.sin(now * 4) : 0;
    const hot = S.hotSoul || want;
    ctx.fillStyle = `rgba(${SOUL_RGB},${hot ? 0.16 + 0.08 * pulse : 0.07})`;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = `rgba(${SOUL_RGB},${hot ? 0.75 + 0.25 * pulse : 0.45})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
    ctx.fillStyle = loading || blocked ? 'rgba(200,200,210,0.7)' : '#efe6ff';
    tracked(ctx, label, bx + bw / 2, by + bh / 2 + size * 0.36, 3);
    addHit('gunsoul', 0, bx, by, bw, bh);
}

function drawStrip(ctx, now) {
    const {
        sx,
        sy,
        sh,
        sw
    } = L;
    ctx.fillStyle = 'rgba(11,13,18,0.92)';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = 'rgba(200,200,210,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, sh - 1);
    const items = ITEMS[S.sub];
    const lay = stripLayout(S.sub);

    addHit('gunstrip', 0, sx, sy, sw, sh);
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx + 20, sy, sw - 40, sh);
    ctx.clip();
    const ty = sy + (sh - L.tileH) / 2;
    for (let i = 0; i < items.length; i++) {
        const x = sx + 20 + lay.xs[i] - S.scroll;
        if (x + L.tileW < sx || x > sx + sw) continue;
        drawTile(ctx, items[i], x, ty, i === S.sel[S.sub], i === S.hover, now);
        const vx0 = Math.max(x, sx + 20),
            vx1 = Math.min(x + L.tileW, sx + sw - 20);
        if (vx1 > vx0) addHit('guntile', i, vx0, ty, vx1 - vx0, L.tileH);
    }
    ctx.restore();

    const ms = maxScroll();
    if (ms > 0) {
        if (S.target > 1) drawArrow(ctx, -1, now);
        if (S.target < ms - 1) drawArrow(ctx, 1, now);
    }
}


function drawArrow(ctx, dir, now) {
    const {
        sx,
        sy,
        sh,
        sw
    } = L;
    const compact = L === LAYOUT.compact;
    const bw = compact ? 38 : 54,
        bh = Math.min(sh - 16, compact ? 84 : 120);
    const bx = dir < 0 ? sx + 6 : sx + sw - 6 - bw,
        by = sy + (sh - bh) / 2;
    const hot = S.hotArrow === (dir < 0 ? 'l' : 'r');
    ctx.save();
    ctx.fillStyle = hot ? 'rgba(30,34,46,0.97)' : 'rgba(16,18,25,0.9)';
    roundRect(ctx, bx, by, bw, bh, 8);
    ctx.fill();
    ctx.strokeStyle = hot ? MINT : 'rgba(200,200,210,0.45)';
    ctx.lineWidth = hot ? 2 : 1.5;
    ctx.stroke();

    const cx = bx + bw / 2 + dir * (hot ? 2 + Math.sin(now * 8) : 0),
        cy = by + bh / 2,
        k = compact ? 9 : 13;
    ctx.strokeStyle = hot ? MINT : '#e8e8f0';
    ctx.lineWidth = compact ? 3 : 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - dir * k * 0.5, cy - k);
    ctx.lineTo(cx + dir * k * 0.5, cy);
    ctx.lineTo(cx - dir * k * 0.5, cy + k);
    ctx.stroke();
    ctx.restore();
    addHit(dir < 0 ? 'gunstripl' : 'gunstripr', 0, bx, by, bw, bh);
}

function drawTile(ctx, it, x, y, sel, hot, now) {
    const w = L.tileW,
        h = L.tileH;
    const rar = rarityOf(it);
    ctx.fillStyle = sel ? 'rgba(24,26,36,0.97)' : hot ? 'rgba(19,20,28,0.95)' : 'rgba(15,17,23,0.92)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = sel ? MINT : hot ? 'rgba(232,232,240,0.45)' : 'rgba(200,200,210,0.14)';
    ctx.lineWidth = sel ? 2 : 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.fillStyle = `rgb(${RARITY_RGB[rar] || RARITY_RGB.default})`;
    ctx.fillRect(x, y, w, 3);



    const compact = L === LAYOUT.compact;
    const sy = y + h - (compact ? 8 : 10);
    const ny = sy - TX.price - (compact ? 4 : 6);


    const name = nameOf(it);
    let two = null;
    if (TX.tileMin) {
        ctx.font = font(400, TX.tileMin);
        two = splitName(ctx, name, w - 12 - 0.5 * Math.max(0, glyphs(name).length - 1));
    }
    const lift = two ? TX.tile + 2 : 0;
    const ah = Math.min(h - (compact ? 44 : 58) - lift, ny - lift - y - TX.tile * 0.8 - 14);
    const ax = x + 10,
        ay = y + 8,
        aw = w - 20;
    let owned = true;
    if (it.kind === 'gun') {
        owned = ownsGun(it.id);
        const sp = fitSprite({
            g: it.id
        }, aw, ah, 'plain');
        if (sp) {
            ctx.save();
            if (!owned) {


                ctx.globalAlpha = 0.9;
                const dk = silhouette(sp);
                ctx.drawImage(dk, ax + (aw - dk.width) / 2, ay + (ah - dk.height) / 2);
            } else {
                ctx.drawImage(sp.main, ax + (aw - sp.main.width) / 2, ay + (ah - sp.main.height) / 2);
                if (sp.mag) ctx.drawImage(sp.mag, ax + (aw - sp.mag.width) / 2, ay + (ah - sp.mag.height) / 2);
            }
            ctx.restore();
            if (!owned) {
                ctx.fillStyle = 'rgba(200,200,210,0.55)';
                ctx.font = font(700, Math.max(L === LAYOUT.compact ? 22 : 30, unitsForCss(ctx, 12)));
                tracked(ctx, '?', x + w / 2, ay + ah / 2 + 10, 0);
            }
        }
        if (isNew(it.id)) {
            ctx.fillStyle = '#62d884';
            ctx.font = font(700, 11);
            tracked(ctx, t('NEW'), x + w - 10, y + 18, 2, 'right');
        }
    } else if (it.kind === 'part') {
        const img = artImage(RIG.parts[it.id].src);
        if (img) {
            const iw = img.naturalWidth,
                ih = img.naturalHeight;
            const k = Math.min(aw / iw, ah / ih) * (partById(it.id).slot === 'mag' ? 0.92 : 0.95);
            ctx.save();
            if (whyNot(S.gun, it.id)) ctx.globalAlpha = 0.35;
            ctx.drawImage(img, ax + (aw - iw * k) / 2, ay + (ah - ih * k) / 2, iw * k, ih * k);
            ctx.restore();
        }
        owned = ownsPart(it.id);
    } else {

        ctx.save();
        ctx.setLineDash([5, 6]);
        ctx.strokeStyle = 'rgba(200,200,210,0.35)';
        ctx.lineWidth = 1.5;
        roundRect(ctx, ax + aw * 0.25, ay + ah * 0.2, aw * 0.5, ah * 0.6, 10);
        ctx.stroke();
        ctx.restore();
    }


    ctx.fillStyle = sel || hot ? '#e8e8f0' : 'rgba(225,225,235,0.82)';
    if (two) {
        tracked(ctx, two[0], x + w / 2, ny - lift, fitLine(ctx, two[0], w - 12, 2, 400, TX.tile, 0.5));
        tracked(ctx, two[1], x + w / 2, ny, fitLine(ctx, two[1], w - 12, 2, 400, TX.tile, 0.5));
    } else {
        const nTr = fitLine(ctx, name, w - 12, 2, 400, TX.tile, 0.5);
        tracked(ctx, name, x + w / 2, ny, nTr);
    }
    const fsz = TX.price;
    ctx.font = font(400, fsz);
    if (it.kind === 'gun') {
        const g = gunById(it.id);
        if (owned) {
            const on = equippedGunId() === it.id;
            ctx.fillStyle = on ? '#62d884' : 'rgba(200,200,210,0.7)';
            tracked(ctx, on ? t('✓ EQUIPPED') : t('OWNED'), x + w / 2, sy, 2);
        } else soulPrice(ctx, g.price, x + w / 2, sy, fsz + 1, 'center', !canAfford(g.price));
    } else if (it.kind === 'part') {
        const p = partById(it.id);
        const on = loadoutOf(S.gun)[SLOT_KEY[p.slot]] === it.id;
        if (whyNot(S.gun, it.id)) {
            ctx.fillStyle = 'rgba(226,120,110,0.8)';
            tracked(ctx, t("DOESN'T FIT"), x + w / 2, sy, 2);
        } else if (on) {
            ctx.fillStyle = '#62d884';
            tracked(ctx, t('✓ ON'), x + w / 2, sy, 2);
        } else if (owned) {
            ctx.fillStyle = 'rgba(200,200,210,0.7)';
            tracked(ctx, t('OWNED'), x + w / 2, sy, 2);
        } else soulPrice(ctx, p.price, x + w / 2, sy, fsz + 1, 'center', !canAfford(p.price));
    } else {
        const on = !onFor(S.gun, S.sub);
        ctx.fillStyle = on ? '#62d884' : 'rgba(200,200,210,0.5)';
        tracked(ctx, on ? t('✓ ON') : '', x + w / 2, sy, 2);
    }
}
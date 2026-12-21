/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
























import {
    tracked
} from './cardpick.js';
import {
    font,
    cssScale,
    readingK,
    fitTrack
} from './uitheme.js';
import {
    clamp
} from '../shared.js';
import {
    levelFromXp,
    levelStyle,
    tierOf
} from './progression.js';
import {
    initAward,
    rrect,
    fitFont,
    coinIcon,
    levelBadge,
    rankGem
} from './rewards.js';
import {
    cardShopOn,
    ownedCount,
    unlockedCount,
    STARTER_CARDS,
    TOTAL_CARDS,
    TRACK_TOTAL
} from './unlocks.js';
import {
    t,
    upper,
    isCJK
} from '../i18n.js';

const BRIGHT = '#e8e8f0';
const DIM = 'rgba(200,200,210,0.74)';
const FAINT = 'rgba(200,200,210,0.5)';
const GAIN = '#ffd166';
const PANEL = 'rgba(16,16,23,0.82)';
const EDGE = 'rgba(200,200,210,0.16)';
const RARITY = ['rgba(200,200,210,0.95)', 'rgb(58,160,255)', 'rgb(255,90,212)'];

const HEAD = 58;
const ROW = 74;
const ROW0 = 0.35;
const STEP = 0.3;
const IN = 0.35;
const DONE = ROW0 + 4 * STEP + IN;

const ease3 = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);

function sfx(game, name, opts) {
    try {
        if (game && game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}


export const FIRST_H = HEAD + 5 * ROW + 14;


function myColour(game) {
    const net = game && game.net;
    const slot = net && net.slot >= 0 ? net.slot : 0;
    const p = (game && game.players || [])[slot];
    return (p && p.colour) || '#5fb8ff';
}


function cardCount() {
    let n = 0;
    try {
        n = cardShopOn() ? ownedCount() : STARTER_CARDS.length + unlockedCount();
    } catch (e) {
        n = STARTER_CARDS.length;
    }
    return {
        n,
        of: cardShopOn() ? TOTAL_CARDS : TRACK_TOTAL
    };
}




function cardsIcon(ctx, x, y, r) {
    const w = r * 0.9,
        h = r * 1.3;
    for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(x + (i - 1) * r * 0.42, y + r * 0.12);
        ctx.rotate((i - 1) * 0.28);
        ctx.fillStyle = 'rgba(20,20,28,0.96)';
        rrect(ctx, -w / 2, -h / 2, w, h, r * 0.14);
        ctx.fill();
        ctx.strokeStyle = RARITY[i];
        ctx.lineWidth = Math.max(1.5, r * 0.09);
        ctx.stroke();
        ctx.fillStyle = RARITY[i];
        ctx.globalAlpha *= 0.55;
        ctx.fillRect(-w * 0.28, -h * 0.26, w * 0.56, h * 0.3);
        ctx.restore();
    }
}


function hatIcon(ctx, x, y, r, colour) {
    ctx.fillStyle = 'rgba(232,232,240,0.92)';
    rrect(ctx, x - r * 0.95, y + r * 0.42, r * 1.9, r * 0.24, r * 0.12);
    ctx.fill();
    rrect(ctx, x - r * 0.55, y - r * 0.72, r * 1.1, r * 1.2, r * 0.1);
    ctx.fill();
    ctx.fillStyle = colour;
    ctx.fillRect(x - r * 0.55, y + r * 0.12, r * 1.1, r * 0.22);
}



function lines(award, game) {
    const a = award.a;
    const lv0 = levelFromXp(a.xpBefore).level;
    const lv = levelFromXp(a.xpAfter).level;
    const st = levelStyle(lv);
    const up = lv > lv0;
    const cc = cardCount();
    const shop = cardShopOn();
    const xp = Math.max(0, Math.round(a.xpAfter - a.xpBefore));
    const coins = Math.max(0, Math.round(a.coinsGained || 0));
    const level = t('LEVEL {n} {bracket}', {
        n: lv,
        bracket: t(st.name)
    });
    return [{
            title: t('PLAY MATCHES'),
            text: t('+{coins} COINS · +{xp} XP FROM THIS ONE', {
                coins,
                xp
            }),
            colour: GAIN,
            icon: (c, x, y, r, tm) => coinIcon(c, x, y, r * 0.8, tm),
            sound: 'coin',
        },
        {
            title: t('RANK UP'),
            text: up ? `${t('LEVEL UP')} · ${level}` :
                st.next ? `${level} · ${t('CLIMB TO {next}', { next: t(st.next.name) })}` : level,
            colour: up ? GAIN : BRIGHT,
            icon: (c, x, y, r, tm, k) => levelBadge(c, x, y, r * 0.86, lv, up ? 0.5 + 0.5 * Math.sin(tm * 4) * k : 0),
            levelUp: up ? lv : 0,
        },
        {
            title: t('UNLOCK CARDS'),
            text: shop ? t('{n} OF {total} CARDS · THE REST ARE IN PACKS', {
                    n: cc.n,
                    total: cc.of
                }) :
                t('{n} OF {total} CARDS · MORE AS YOU LEVEL UP', {
                    n: cc.n,
                    total: cc.of
                }),
            colour: BRIGHT,
            icon: (c, x, y, r) => cardsIcon(c, x, y, r * 0.78),
        },
        {
            title: t('CUSTOMISE YOUR LOOK'),
            text: t('HATS, HAIR, GLASSES AND EMOTES IN THE SHOP'),
            colour: BRIGHT,
            icon: (c, x, y, r) => hatIcon(c, x, y, r * 0.8, myColour(game)),
        },
        {
            title: t('GET GOOD'),
            text: t('WIN, AND TOUGHER FIGHTERS COME LOOKING'),
            colour: BRIGHT,
            icon: (c, x, y, r, tm) => rankGem(c, x, y, r * 0.72, tierOf(a.eloAfter || 1000), tm),
        },
    ];
}






export function drawFirstSummary(ctx, box, award, game, tm) {
    const a = award && award.a;
    if (!a) return box.y;
    initAward(award, game);
    if (!award.first) {



        award.first = true;
        award.revealing = () => (award.t || 0) < DONE;
        award.skip = () => {
            if ((award.t || 0) < DONE) award.t = DONE;
        };
    }
    const rdt = (game && game.time && game.time.realDt) || 0;
    award.t = (award.t || 0) + rdt;
    const at = award.t;
    const f = award.fired || (award.fired = {});
    const {
        x,
        y,
        w
    } = box;
    const h = FIRST_H;

    ctx.save();
    const k0 = ease3(at / 0.35);
    ctx.globalAlpha *= k0;
    ctx.fillStyle = PANEL;
    rrect(ctx, x, y + (1 - k0) * 22, w, h, 14);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = EDGE;
    ctx.stroke();



    const fl9 = Math.ceil((9 + (isCJK() ? 1 : 0)) / ((box.view ? box.view.k : 1) * cssScale(game)));
    ctx.fillStyle = DIM;
    fitFont(ctx, t('WHAT YOU DO HERE'), w - 80, 6, 400, Math.max(15, fl9));
    tracked(ctx, t('WHAT YOU DO HERE'), x + w / 2, y + 36, 6, 'center');
    ctx.restore();

    const L = lines(award, game);
    const ix = x + 64,
        tx = x + 118,
        titleW = 430;
    const dx = x + w - 44,
        detailW = w - (tx - x) - titleW - 44 - 40;
    for (let i = 0; i < L.length; i++) {
        const l = L[i];
        const land = ROW0 + i * STEP;
        const k = ease3((at - land) / IN);
        if (k <= 0) continue;
        if (!f['f' + i]) {
            f['f' + i] = 1;
            if (l.sound) sfx(game, l.sound, {
                rate: 1.1
            });
            else sfx(game, 'cardHover', {
                rate: 0.92 + 0.08 * i,
                gain: 0.8
            });
        }
        if (l.levelUp && (award.lastLv || 0) < l.levelUp) {


            award.lastLv = l.levelUp;
            sfx(game, 'levelUp', {});
        }
        const ry = y + HEAD + i * ROW;
        const cy = ry + ROW / 2;
        ctx.save();
        ctx.globalAlpha *= k;
        ctx.translate((1 - k) * 18, 0);
        if (i > 0) {
            ctx.fillStyle = 'rgba(200,200,210,0.08)';
            ctx.fillRect(x + 32, ry, w - 64, 1);
        }
        try {
            l.icon(ctx, ix, cy, 26, tm, k);
        } catch (e) {}
        ctx.fillStyle = BRIGHT;



        const phone = readingK() > 1;
        let tt = 8,
            dt = 4,
            room = detailW,
            tRoom = titleW;
        if (phone) {




            ctx.font = font(300, Math.max(11, fl9));
            const s = upper(l.text);
            const need = ctx.measureText(s).width + (Array.from(s).length - 1);
            tRoom = Math.max(120, Math.min(titleW, dx - 36 - need - tx));
            ctx.font = font(300, Math.max(30, fl9));
            tt = fitTrack(ctx, l.title, tRoom, 8, 2);
        }
        fitFont(ctx, l.title, tRoom, tt, 300, 30, Math.max(14, fl9));
        const tw = tracked(ctx, l.title, tx, cy + 10, tt, 'left');
        if (phone) {
            room = Math.max(100, dx - (tx + tw + 36));
            ctx.font = font(300, Math.max(20, fl9));
            dt = fitTrack(ctx, upper(l.text), room, 4, 1);
        }
        ctx.fillStyle = l.colour === BRIGHT ? DIM : l.colour;
        fitFont(ctx, upper(l.text), room, dt, 300, Math.max(20, fl9), Math.max(11, fl9));
        tracked(ctx, upper(l.text), dx, cy + 7, dt, 'right');
        ctx.restore();
    }
    ctx.fillStyle = FAINT;
    return y + h;
}
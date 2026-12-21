/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















import {
    gunById
} from '../combat/guns.js';
import {
    fitSprite,
    artImage
} from '../render/gunart.js';
import {
    ownsGun
} from './armory.js';
import {
    tracked
} from './cardpick.js';
import {
    font
} from './uitheme.js';
import {
    addHit,
    hoverIdx,
    clickIdx,
    consumeClick
} from './pointer.js';
import {
    uiCompact
} from './device.js';
import {
    clamp,
    TAU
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

const RGB = {
    common: '204,204,216',
    uncommon: '58,160,255',
    rare: '255,90,212',
    legend: '255,210,74'
};
const WORD = {
    common: N_('COMMON'),
    uncommon: N_('UNCOMMON'),
    rare: N_('RARE'),
    legend: N_('THE BIG ONE')
};
const BURST = {
    common: {
        dur: 0.4,
        rays: 0,
        rings: 2,
        shake: 2
    },
    uncommon: {
        dur: 0.55,
        rays: 8,
        rings: 3,
        shake: 5
    },
    rare: {
        dur: 0.9,
        rays: 14,
        rings: 4,
        shake: 10
    },
    legend: {
        dur: 1.1,
        rays: 18,
        rings: 5,
        shake: 13
    }
};
const T_ARRIVE = 0.45,
    T_OPEN = 0.55,
    T_REVEAL = 0.8,
    IDLE_OPEN = 10;

const LATCH = [
    [0.305, 0.915],
    [0.695, 0.915]
];
const SEAM_Y = 0.872;

const C = {
    on: false,
    gun: '',
    rarity: 'common',
    phase: 'arrive',
    t: 0,
    latches: 0,
    popT: [0, 0],
    idle: 0,
    sel: 1,
    hover: -1,
    shake: 0,
};

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}


function revealBox() {
    return uiCompact() ? [620, 230] : [980, 330];
}

export const gunCase = {

    open(game, gunId) {
        const g = gunById(gunId);
        Object.assign(C, {
            on: true,
            gun: gunId,
            rarity: g && BURST[g.rarity] ? g.rarity : 'common',
            phase: 'arrive',
            t: 0,
            latches: 0,
            popT: [0, 0],
            idle: 0,
            sel: 0,
            hover: -1,
            shake: 0,
        });


        try {
            fitSprite({
                g: C.gun
            }, ...revealBox(), 'shop');
        } catch (e) {}
        try {
            track('gun_open', {
                gun: gunId,
                rarity: C.rarity
            });
        } catch (e) {}
    },
    busy() {
        return C.on;
    },
    gun() {
        return C.gun;
    },

    update(game) {
        if (!C.on) return null;
        const rdt = clamp((game.time && game.time.realDt) || 0, 0, 0.05);
        C.t += rdt;
        C.shake = Math.max(0, C.shake - rdt * 30);
        for (let i = 0; i < 2; i++)
            if (C.popT[i] > 0) C.popT[i] += rdt;
        const inp = game.input && game.input.players && game.input.players[0];
        const press = !!(inp && inp.confirmPressed);
        const latchClick = clickIdx(game, 'caselatch');
        const anyClick = clickIdx(game, 'casebody');
        if (C.phase === 'arrive') {
            if (C.t >= T_ARRIVE) {
                C.phase = 'wait';
                C.t = 0;
            }
            return null;
        }
        if (C.phase === 'wait') {
            C.idle += rdt;
            let pop = -1;
            if (latchClick >= 0 && !(C.popT[latchClick] > 0)) {
                consumeClick(game);
                pop = latchClick;
            } else if (press || anyClick >= 0 || C.idle > IDLE_OPEN) {
                if (anyClick >= 0) consumeClick(game);
                pop = C.popT[0] > 0 ? 1 : 0;
            }
            if (pop >= 0) {
                C.popT[pop] = 0.0001;
                C.latches++;
                C.idle = C.idle > IDLE_OPEN ? IDLE_OPEN - 0.6 : 0;
                sfx(game, 'cardHover', {
                    rate: 1.5 + 0.2 * C.latches,
                    gain: 1.2
                });
                if (C.latches >= 2) {
                    C.phase = 'crack';
                    C.t = 0;
                }
            }
            return null;
        }
        if (C.phase === 'crack') {
            if (C.t >= 0.35) {
                C.phase = 'burst';
                C.t = 0;
                sfx(game, 'packBurst', {
                    rate: C.rarity === 'legend' ? 0.75 : C.rarity === 'rare' ? 0.85 : 1
                });
                C.shake = BURST[C.rarity].shake;
            }
            return null;
        }
        if (C.phase === 'burst') {
            if (C.t >= BURST[C.rarity].dur * 0.6 || (press && C.t > 0.15)) {
                C.phase = 'open';
                C.t = 0;
            }
            return null;
        }
        if (C.phase === 'open') {
            if (C.t >= T_OPEN || (press && C.t > 0.15)) {
                C.phase = 'reveal';
                C.t = 0;
            }
            return null;
        }
        if (C.phase === 'reveal') {
            if (C.t >= T_REVEAL || (press && C.t > 0.2)) {
                C.phase = 'rest';
                C.t = 0;
                if (C.rarity === 'rare' || C.rarity === 'legend') sfx(game, 'levelUp');
                else sfx(game, 'cardSelect');
            }
            return null;
        }

        const btns = restButtons();
        C.hover = hoverIdx(game, 'casebtn');
        if (inp && inp.leftPressed) C.sel = Math.max(0, C.sel - 1);
        if (inp && inp.rightPressed) C.sel = Math.min(btns.length - 1, C.sel + 1);
        C.sel = clamp(C.sel, 0, btns.length - 1);
        const click = clickIdx(game, 'casebtn');
        let pick = -1;
        if (click >= 0) {
            consumeClick(game);
            pick = click;
        } else if (press && C.t > 0.3) pick = C.sel;
        if (pick >= 0) {
            const b = btns[pick];
            if (b.dis) {
                sfx(game, 'dryFire');
                return null;
            }
            C.on = false;
            return b.act;
        }
        return null;
    },

    render(ctx, W, H, now) {
        if (!C.on) return;
        const compact = uiCompact();
        const rgb = RGB[C.rarity] || RGB.common;
        const sx = C.shake > 0 ? (Math.random() - 0.5) * C.shake : 0,
            sy = C.shake > 0 ? (Math.random() - 0.5) * C.shake : 0;
        ctx.save();
        ctx.fillStyle = 'rgba(5,6,9,0.9)';
        ctx.fillRect(0, 0, W, H);
        ctx.translate(sx, sy);
        const cx = W / 2,
            cy = H * 0.47;
        const cw = compact ? 560 : 800;
        const closed = artImage('case.webp'),
            opened = artImage('caseopen.webp');
        const ch = closed ? cw * closed.naturalHeight / closed.naturalWidth : cw * 0.62;


        ctx.fillStyle = 'rgba(200,200,210,0.75)';
        ctx.font = font(300, compact ? 18 : 24);
        tracked(ctx, t('YOURS'), cx, compact ? 64 : 96, 10);



        const showCase = C.phase !== 'rest' && (C.phase !== 'reveal' || C.t < 0.5);
        let caseY = cy;
        if (C.phase === 'arrive') {
            const k = clamp(C.t / T_ARRIVE, 0, 1);
            const e = 1 - Math.pow(1 - k, 3);
            caseY = cy - (1 - e) * H * 0.6 + Math.sin(k * Math.PI) * 12;
        }

        const leak = C.phase === 'wait' ? C.latches * 0.35 : (C.phase === 'crack' ? 0.7 + C.t : (C.phase === 'burst' ? 1 : 0));
        if (showCase && leak > 0) {
            const col = C.latches >= 2 ? rgb : '235,235,242';
            const g = ctx.createRadialGradient(cx, caseY, cw * 0.2, cx, caseY, cw * 0.9);
            g.addColorStop(0, `rgba(${col},${(0.45 * leak).toFixed(3)})`);
            g.addColorStop(1, `rgba(${col},0)`);
            ctx.fillStyle = g;
            ctx.fillRect(cx - cw * 0.9, caseY - cw * 0.9, cw * 1.8, cw * 1.8);
        }
        if (showCase && closed) {
            const openK = C.phase === 'open' ? clamp(C.t / T_OPEN, 0, 1) : (C.phase === 'reveal' || C.phase === 'rest' ? 1 : 0);
            const fade = C.phase === 'reveal' ? clamp(1 - C.t / 0.5, 0, 1) : 1;
            ctx.save();
            ctx.globalAlpha = fade;
            if (openK < 1 || !opened) {

                const k = 1 - openK;
                ctx.drawImage(closed, cx - cw / 2, caseY - ch / 2, cw, ch * Math.max(0.05, k));
                if (openK > 0 && opened) {
                    ctx.globalAlpha = fade * openK;
                    ctx.drawImage(opened, cx - cw / 2, caseY - ch / 2, cw, ch);
                }
            } else {
                ctx.drawImage(opened, cx - cw / 2, caseY - ch / 2, cw, ch);
            }
            ctx.restore();


            if (openK === 0 && leak > 0) {
                const col = C.latches >= 2 ? rgb : '235,235,242';
                const sy = caseY - ch / 2 + ch * SEAM_Y;
                const a = clamp(leak, 0, 1);
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                const gl = ctx.createLinearGradient(cx - cw * 0.45, 0, cx + cw * 0.45, 0);
                gl.addColorStop(0, `rgba(${col},0)`);
                gl.addColorStop(0.15, `rgba(${col},${a.toFixed(3)})`);
                gl.addColorStop(0.85, `rgba(${col},${a.toFixed(3)})`);
                gl.addColorStop(1, `rgba(${col},0)`);
                ctx.strokeStyle = gl;
                ctx.lineCap = 'round';


                const ga = ctx.globalAlpha;
                for (const [lw, k] of [
                        [8 + 26 * a, 0.12],
                        [4 + 10 * a, 0.3],
                        [2 + 3 * a, 1]
                    ]) {
                    ctx.globalAlpha = ga * k;
                    ctx.lineWidth = lw;
                    ctx.beginPath();
                    ctx.moveTo(cx - cw * 0.45, sy);
                    ctx.lineTo(cx + cw * 0.45, sy);
                    ctx.stroke();
                }
                ctx.globalAlpha = ga;

                ctx.translate(cx, sy);
                ctx.scale(1, 0.16);
                const fan = ctx.createRadialGradient(0, 0, 0, 0, 0, cw * 0.46);
                fan.addColorStop(0, `rgba(${col},${(0.3 * a).toFixed(3)})`);
                fan.addColorStop(1, `rgba(${col},0)`);
                ctx.fillStyle = fan;
                ctx.beginPath();
                ctx.arc(0, 0, cw * 0.46, 0, TAU);
                ctx.fill();
                ctx.restore();
            }

            if (openK === 0) {
                for (let i = 0; i < 2; i++) {
                    const lx = cx - cw / 2 + LATCH[i][0] * cw,
                        ly = caseY - ch / 2 + LATCH[i][1] * ch;
                    const lw = cw * 0.085,
                        lh = ch * 0.075;
                    const pt = C.popT[i];
                    if (pt > 0) {
                        const k = clamp(pt / 0.15, 0, 1);
                        ctx.save();
                        ctx.translate(lx, ly + lh * 0.5);
                        ctx.scale(1, 1 - 1.6 * k);
                        ctx.fillStyle = '#c9d0db';
                        ctx.strokeStyle = '#0b0d11';
                        ctx.lineWidth = 3;
                        roundRect(ctx, -lw / 2, -lh, lw, lh, 6);
                        ctx.fill();
                        ctx.stroke();
                        ctx.restore();
                        if (pt < 0.3) {
                            ctx.fillStyle = `rgba(255,255,255,${(1 - pt / 0.3).toFixed(3)})`;
                            ctx.beginPath();
                            ctx.arc(lx, ly, lw * (0.4 + pt * 2), 0, TAU);
                            ctx.fill();
                        }
                    } else if (C.phase === 'wait') {

                        const p = 0.5 + 0.5 * Math.sin(now * 5 + i);
                        ctx.strokeStyle = `rgba(125,255,216,${(0.35 + 0.45 * p).toFixed(3)})`;
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.arc(lx, ly, lw * (0.75 + 0.1 * p), 0, TAU);
                        ctx.stroke();
                    }
                    addHit('caselatch', i, lx - lw, ly - lh, lw * 2, lh * 2);
                }
                addHit('casebody', 0, cx - cw / 2, caseY - ch / 2, cw, ch * 0.8);
            }
        }


        if (C.phase === 'burst' || (C.phase === 'open' && C.t < 0.3)) {
            const B = BURST[C.rarity];
            const k = C.phase === 'burst' ? clamp(C.t / B.dur, 0, 1) : 1;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < B.rings; i++) {
                const kk = clamp(k * 1.4 - i * 0.18, 0, 1);
                if (kk <= 0) continue;
                ctx.strokeStyle = `rgba(${rgb},${(0.8 * (1 - kk)).toFixed(3)})`;
                ctx.lineWidth = 6 * (1 - kk) + 1;
                ctx.beginPath();
                ctx.arc(cx, cy, 40 + kk * (compact ? 420 : 640), 0, TAU);
                ctx.stroke();
            }
            for (let i = 0; i < B.rays; i++) {
                const a = (i / B.rays) * TAU + now * 0.6;
                const len = (compact ? 380 : 560) * (0.4 + 0.6 * k);
                ctx.fillStyle = `rgba(${rgb},${(0.28 * (1 - k * 0.6)).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + Math.cos(a - 0.06) * len, cy + Math.sin(a - 0.06) * len);
                ctx.lineTo(cx + Math.cos(a + 0.06) * len, cy + Math.sin(a + 0.06) * len);
                ctx.closePath();
                ctx.fill();
            }
            ctx.fillStyle = `rgba(255,255,255,${(0.45 * (1 - k)).toFixed(3)})`;
            ctx.fillRect(0, 0, W, H);
            ctx.restore();
        }


        if (C.phase === 'reveal' || C.phase === 'rest' || C.phase === 'open') {
            const g = gunById(C.gun);
            const k = C.phase === 'open' ? 0 : C.phase === 'reveal' ? clamp(C.t / T_REVEAL, 0, 1) : 1;
            const e = 1 - Math.pow(1 - k, 3);
            const [maxW, maxH] = revealBox();
            const sp = fitSprite({
                g: C.gun
            }, maxW, maxH, 'shop');
            if (sp) {
                const fromY = cy + ch * 0.2;
                const y = fromY + (cy - 30 - fromY) * e;
                const s = 0.55 + 0.45 * e;

                const hg = ctx.createRadialGradient(cx, y, 20, cx, y, maxW * 0.7);
                hg.addColorStop(0, `rgba(${rgb},${(0.22 * e).toFixed(3)})`);
                hg.addColorStop(1, `rgba(${rgb},0)`);
                ctx.fillStyle = hg;
                ctx.fillRect(cx - maxW * 0.7, y - maxW * 0.7, maxW * 1.4, maxW * 1.4);
                ctx.save();
                ctx.globalAlpha = C.phase === 'open' ? clamp(C.t / T_OPEN, 0, 1) * 0.8 : 1;
                ctx.translate(cx, y);
                ctx.scale(Math.min(1, s), Math.min(1, s));
                const w = sp.main.width,
                    h = sp.main.height;
                if (sp.mag) ctx.drawImage(sp.mag, -w / 2, -h / 2);
                ctx.drawImage(sp.main, -w / 2, -h / 2);
                ctx.restore();
            }
            if (C.phase === 'rest' || (C.phase === 'reveal' && k > 0.6)) {
                const a = C.phase === 'rest' ? clamp(C.t / 0.3, 0, 1) : clamp((k - 0.6) / 0.4, 0, 1);
                ctx.globalAlpha = a;
                ctx.fillStyle = '#f2f2f8';
                ctx.font = font(200, compact ? 40 : 60);
                tracked(ctx, t(g.name), cx, H * (compact ? 0.74 : 0.73), compact ? 10 : 14);
                ctx.fillStyle = `rgb(${rgb})`;
                ctx.font = font(400, compact ? 13 : 17);
                const line = `${upper(t(g.cls))} · ${upper(t(WORD[C.rarity] || WORD.common))} · ${g.model}`;
                fitFont(ctx, line, W * 0.7, 6, 400, compact ? 13 : 17);
                tracked(ctx, line, cx, H * (compact ? 0.79 : 0.775), 6);
                ctx.font = font(400, compact ? 15 : 20);
                ctx.fillStyle = '#62d884';
                tracked(ctx, t('NEW GUN!'), cx, H * (compact ? 0.84 : 0.82), 8);
                ctx.globalAlpha = 1;
            }
        }


        if (C.phase === 'wait') {
            ctx.fillStyle = 'rgba(200,200,210,0.8)';
            ctx.font = font(400, compact ? 14 : 18);
            const msg = C.latches === 0 ? t('CLICK THE LATCHES · OR PRESS SPACE') : t('ONE MORE');
            tracked(ctx, msg, cx, caseY + ch / 2 + (compact ? 50 : 70), 6);
        } else if (C.phase === 'rest') {
            const btns = restButtons();
            const bw = compact ? 190 : 260,
                bh = compact ? 42 : 54,
                gap = compact ? 14 : 24;
            const total = btns.length * bw + (btns.length - 1) * gap;
            let x = cx - total / 2;
            const y = H * (compact ? 0.9 : 0.885);
            for (let i = 0; i < btns.length; i++) {
                const b = btns[i];
                const on = i === C.sel || i === C.hover;
                ctx.fillStyle = b.dis ? 'rgba(200,200,210,0.04)' : on ? 'rgba(232,232,240,0.16)' : 'rgba(232,232,240,0.07)';
                ctx.fillRect(x, y - bh / 2, bw, bh);
                ctx.strokeStyle = b.dis ? 'rgba(200,200,210,0.2)' : on ? 'rgba(232,232,240,0.95)' : 'rgba(232,232,240,0.5)';
                ctx.lineWidth = 1;
                ctx.strokeRect(x + 0.5, y - bh / 2 + 0.5, bw - 1, bh - 1);
                ctx.fillStyle = b.dis ? 'rgba(200,200,210,0.45)' : '#e8e8f0';
                ctx.font = font(400, compact ? 14 : 18);
                fitFont(ctx, b.label, bw - 16, 5, 400, compact ? 14 : 18);
                tracked(ctx, b.label, x + bw / 2, y + 6, 5);
                addHit('casebtn', i, x, y - bh / 2, bw, bh);
                x += bw + gap;
            }
        }
        ctx.restore();
    },
};

function restButtons() {
    return [{
            label: t('EQUIP'),
            act: 'equip',
            dis: !ownsGun(C.gun)
        },
        {
            label: t('DONE'),
            act: 'done',
            dis: false
        },
    ];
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
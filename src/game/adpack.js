/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





























import {
    adRules,
    matchesPlayed,
    adFailText,
    rewardedShown
} from './adrules.js';
import {
    canVideo,
    showRewarded,
    lastAdResult,
    afterAd
} from '../ads/ads.js';
import {
    packById
} from './cardshop.js';
import {
    addPacks,
    packsOf,
    cardShopOn
} from './unlocks.js';
import {
    drawPackArt,
    TIER_ART,
    PACK_W,
    PACK_H
} from './cardpack.js';
import {
    saveGetJson,
    saveSetJson
} from '../save.js';
import {
    tracked
} from './cardpick.js';
import {
    font
} from './uitheme.js';
import {
    addHit,
    hoverIdx,
    hoverMovedIdx,
    clickIdx,
    consumeClick
} from './pointer.js';
import {
    clamp
} from '../shared.js';
import {
    track
} from '../analytics.js';
import {
    t
} from '../i18n.js';
import {
    fitFont
} from './rewards.js';

const KEY = 'br_adpack';
const INK = '#e8e8f0';
const POP = 0.6;

function sfx(game, name, opts) {
    try {
        if (game.audio && game.audio.sfx) game.audio.sfx(name, opts || {});
    } catch (e) {}
}



let rec = null;

function record() {
    if (!rec) {
        const o = saveGetJson(KEY, null);
        rec = {
            m: o && typeof o.m === 'number' ? o.m : -1,
            tier: o && typeof o.tier === 'string' ? o.tier : '',
            n: o && typeof o.n === 'number' ? o.n : 0,
            open: !!(o && o.open),
        };
    }
    return rec;
}

function save() {
    saveSetJson(KEY, record());
}


function rules() {
    return adRules().pack || {};
}


export function adLadder() {
    const L = rules().ladder;
    return (Array.isArray(L) ? L : []).filter((id) => !!packById(id) && !!TIER_ART[id]);
}

function nextOf(tier) {
    const L = adLadder();
    const i = L.indexOf(tier);
    return i >= 0 && i < L.length - 1 ? L[i + 1] : '';
}




export function adPackOn() {
    return rewardedShown() && rules().on !== false && cardShopOn() && adLadder().length > 0;
}





function holding(r) {
    if (!r.tier) return false;
    const e = rules().everyMatches;
    const every = typeof e === 'number' && e >= 0 ? Math.floor(e) : 1;
    return every > 0 ? matchesPlayed() - r.m < every : !!nextOf(r.tier);
}








export function adPackState() {
    const r = record();
    if (!holding(r)) return 'ready';
    return nextOf(r.tier) ? 'more' : 'done';
}


export function adPackTier() {
    const r = record();
    return holding(r) ? r.tier : '';
}


export function adPackNext() {
    const st = adPackState();
    if (st === 'ready') return adLadder()[0] || '';
    return st === 'more' ? nextOf(record().tier) : '';
}



const V = {
    pending: false
};


export function adPackLoading() {
    return V.pending;
}







export function adPackWatch(game, say, opts) {





    const o = opts || {};
    const done = (tier) => {
        try {
            if (o.done) o.done(tier || '');
        } catch (e) {}
    };
    if (V.pending) {
        done('');
        return;
    }
    const st = adPackState();
    if (st === 'done') {
        done('');
        return;
    }
    const more = st === 'more';
    const placement = (o.at === 'queue' ? 'q_' : o.at === 'hub' ? 'h_' : '') + (more ? 'pack_more' : 'pack');
    if (!canVideo('rewarded', placement)) {
        sfx(game, 'dryFire');
        if (say) say(adFailText('unavailable'), true);
        done('');
        return;
    }
    V.pending = true;
    showRewarded(placement).then((ok) => afterAd(() => {
        V.pending = false;

        if (!ok) {
            if (say) say(adFailText(lastAdResult()), true);
            done('');
            return;
        }
        const tier = more ? oneMore(o.at) : first(o.at);
        if (!tier) {
            done('');
            return;
        }
        sfx(game, 'levelUp', {
            rate: more ? 1.15 : 1,
            gain: 0.7
        });
        if (!o.at) {
            O.open = true;
            O.got = tier;
            O.popT = 0;
            O.sel = 0;
        }
        done(tier);
    }));
}

function first(at) {
    const tier = adLadder()[0];
    if (!tier) return '';
    addPacks(tier, 1);
    const r = record();
    r.m = matchesPlayed();
    r.tier = tier;
    r.n = 1;
    r.open = false;
    save();
    try {
        track('ad_reward', at ? {
            p: 'pack',
            tier,
            n: 1,
            at
        } : {
            p: 'pack',
            tier,
            n: 1
        });
    } catch (e) {}
    return tier;
}


function oneMore(at) {
    const r = record();
    const to = nextOf(r.tier);
    if (!to) return '';
    addPacks(to, 1);
    r.tier = to;
    r.n += 1;
    save();
    try {
        track('ad_reward', at ? {
            p: 'pack',
            tier: to,
            n: r.n,
            at
        } : {
            p: 'pack',
            tier: to,
            n: r.n
        });
    } catch (e) {}
    return to;
}





const O = {
    open: false,
    got: '',
    sel: 0,
    popT: 9
};

function buttons(next) {
    return next ? 3 : 2;
}

export const adPackLadder = {

    busy() {
        return O.open;
    },

    close() {
        O.open = false;
    },

    update(game, say, openTier) {
        if (!O.open) return;
        O.popT += (game.time && game.time.realDt) || 0;
        if (V.pending) return;
        const got = O.got;
        const next = adPackNext();
        const n = buttons(next);
        const typed = (game.input && game.input.typedFrame) || [];
        const shut = () => {
            O.open = false;
            sfx(game, 'cardHover', {
                rate: 0.9
            });
        };
        if (typed.includes('Backspace') || clickIdx(game, 'adlbg') >= 0) {
            consumeClick(game);
            shut();
            return;
        }
        const inp = game.input && game.input.players && game.input.players[0];
        if (inp && inp.leftPressed) {
            O.sel = Math.max(0, O.sel - 1);
            sfx(game, 'cardHover', {
                gain: 0.6
            });
        }
        if (inp && inp.rightPressed) {
            O.sel = Math.min(n - 1, O.sel + 1);
            sfx(game, 'cardHover', {
                gain: 0.6
            });
        }
        if (O.sel >= n) O.sel = n - 1;
        const hov = hoverMovedIdx(game, 'adlbtn');
        if (hov >= 0 && hov < n) O.sel = hov;
        const click = clickIdx(game, 'adlbtn');
        let act = -1;
        if (click >= 0) {
            consumeClick(game);
            act = click;
        } else if (inp && inp.confirmPressed) act = O.sel;
        if (act < 0) return;
        try {
            track('adpack_choice', {
                a: act === 0 ? 'open' : act === 2 ? 'more' : 'no',
                tier: got,
                next: next || ''
            });
        } catch (e) {}
        if (act === 0) {
            O.open = false;
            const r = record();
            r.open = true;
            save();
            if (openTier && packsOf(got) > 0) openTier(got);
        } else if (act === 2 && next) {
            adPackWatch(game, say);
        } else {
            shut();
        }
    },

    render(ctx, game, W, H, now) {
        if (!O.open) return;
        const got = O.got;
        const gart = TIER_ART[got];
        if (!gart) return;
        const next = V.pending ? (nextOf(got) || '') : adPackNext();
        const nart = next ? TIER_ART[next] : null;


        const k = Math.min(1, (W - 60) / 1060, (H - 50) / 650);
        const pw = Math.round(1060 * k),
            ph = Math.round(650 * k);
        const x = Math.round((W - pw) / 2),
            y = Math.round((H - ph) / 2);
        const cx = x + pw / 2;
        const grgb = gart.rgb;


        ctx.save();
        ctx.fillStyle = 'rgba(4,4,8,0.80)';
        ctx.fillRect(0, 0, W, H);
        addHit('adlbg', 0, 0, 0, W, H);
        ctx.fillStyle = 'rgba(13,13,19,0.97)';
        ctx.fillRect(x, y, pw, ph);
        ctx.strokeStyle = 'rgba(200,200,210,0.16)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, pw - 1, ph - 1);
        addHit('adlpanel', 0, x, y, pw, ph);

        ctx.fillStyle = INK;
        const head = t('YOUR FREE PACK');
        fitFont(ctx, head, pw - 80 * k, 8, 300, Math.round(30 * k));
        tracked(ctx, head, cx, y + 60 * k, 8);



        const colX = next ? [cx - 265 * k, cx + 265 * k] : [cx];
        const aw = 180 * k,
            ah = aw * (PACK_H / PACK_W);
        const ay = y + 100 * k;
        const lineY = ay + ah + 46 * k;


        {
            const gx = colX[0];
            const u = clamp(O.popT / POP, 0, 1);
            const pop = O.popT < POP ? 1 + 0.14 * Math.sin(u * Math.PI) : 1;
            ctx.fillStyle = `rgba(${grgb},${0.12 + 0.04 * Math.sin(now * 2.2)})`;
            ctx.beginPath();
            ctx.ellipse(gx, ay + ah + 12 * k, aw * 0.55, 14 * k, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.save();
            ctx.translate(gx, ay + ah / 2);
            ctx.scale(pop, pop);
            drawPackArt(ctx, -aw / 2, -ah / 2, aw, ah, got, now);
            ctx.restore();
            const gname = t('+1 {pack}', {
                pack: t(packById(got).name)
            });
            ctx.fillStyle = `rgb(${grgb})`;
            fitFont(ctx, gname, (next ? 470 : 700) * k, 4, 600, Math.round(28 * k), 18);
            tracked(ctx, gname, gx, lineY, 4);
            ctx.fillStyle = 'rgba(210,210,220,0.78)';
            const inPacks = t('IN YOUR PACKS');
            fitFont(ctx, inPacks, (next ? 470 : 700) * k, 3, 400, Math.round(20 * k), 16);
            tracked(ctx, inPacks, gx, lineY + 36 * k, 3);
            if (!next) {
                const back = t('BACK AFTER YOUR NEXT MATCH');
                ctx.fillStyle = 'rgba(200,200,210,0.6)';
                fitFont(ctx, back, 700 * k, 3, 400, Math.round(18 * k), 16);
                tracked(ctx, back, gx, lineY + 70 * k, 3);
            }
        }


        if (next && nart) {
            const nx = colX[1];
            ctx.strokeStyle = 'rgba(200,200,210,0.12)';
            ctx.beginPath();
            ctx.moveTo(cx + 0.5, ay);
            ctx.lineTo(cx + 0.5, lineY + 60 * k);
            ctx.stroke();
            const sw = aw * 0.82,
                sh = sw * (PACK_H / PACK_W);
            const sy = ay + (ah - sh) / 2;
            ctx.save();
            ctx.globalAlpha = 0.9;
            drawPackArt(ctx, nx - sw / 2, sy, sw, sh, next, now);
            ctx.restore();
            playMark(ctx, nx + sw / 2 - 6 * k, sy + 14 * k, 26 * k, now);
            const offer = t('WATCH ANOTHER: +1 {pack}', {
                pack: t(packById(next).name)
            });
            ctx.fillStyle = `rgb(${nart.rgb})`;
            fitFont(ctx, offer, 470 * k, 3, 600, Math.round(24 * k), 16);
            tracked(ctx, offer, nx, lineY, 3);
            const keep = t('YOU KEEP THE {pack} EITHER WAY', {
                pack: t(packById(got).name)
            });
            ctx.fillStyle = 'rgba(210,210,220,0.78)';
            fitFont(ctx, keep, 470 * k, 2, 400, Math.round(19 * k), 15);
            tracked(ctx, keep, nx, lineY + 36 * k, 2);
        }



        const by = y + ph - 62 * k,
            bh = 60 * k,
            bw = 240 * k;
        const bxs = next ? [colX[0], cx, colX[1]] : [cx - 135 * k, cx + 135 * k];
        const labels = next ?
            [t('OPEN'), t('NO THANKS'), V.pending ? t('LOADING…') : t('▶ WATCH AD')] :
            [t('OPEN'), t('DONE')];
        const hov = hoverIdx(game, 'adlbtn');
        for (let i = 0; i < bxs.length; i++) {
            const bx = bxs[i] - bw / 2;
            const hot = O.sel === i || hov === i;
            const video = next && i === 2;
            const brgb = video ? nart.rgb : i === 0 ? grgb : '200,200,210';
            ctx.fillStyle = hot ? `rgba(${brgb},0.18)` : 'rgba(200,200,210,0.05)';
            ctx.fillRect(bx, by - bh / 2, bw, bh);
            ctx.strokeStyle = hot ? `rgba(${brgb},0.95)` : `rgba(${brgb},0.4)`;
            ctx.lineWidth = hot ? 2 : 1;
            ctx.strokeRect(bx + 0.5, by - bh / 2 + 0.5, bw - 1, bh - 1);
            ctx.fillStyle = hot ? INK : 'rgba(225,225,235,0.88)';
            fitFont(ctx, labels[i], bw - 24 * k, 4, 500, Math.round(21 * k), 15);
            tracked(ctx, labels[i], bxs[i], by + 8 * k, 4);
            addHit('adlbtn', i, bx, by - bh / 2, bw, bh);
        }
        ctx.restore();
    },
};


function playMark(ctx, x, y, R, now) {
    const s = 1 + 0.04 * Math.sin(now * 3.4);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(8,8,12,0.82)';
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, R * 0.09);
    ctx.strokeStyle = 'rgba(232,232,240,0.92)';
    ctx.stroke();
    ctx.fillStyle = '#f4f4fa';
    ctx.beginPath();
    ctx.moveTo(-R * 0.28, -R * 0.42);
    ctx.lineTo(R * 0.5, 0);
    ctx.lineTo(-R * 0.28, R * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}


export function _forgetAdPack() {
    rec = null;
    V.pending = false;
    O.open = false;
    O.got = '';
}


export function _adPackOverlay() {
    return O;
}
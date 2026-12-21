/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















import {
    adCoinsOn,
    adCoinsReady,
    adCoinsLoading,
    adCoinsAmount,
    adCoinsWatch,
} from "./adcoins.js";
import {
    adBlocked
} from "../ads/ads.js";
import {
    clickIdx,
    hoverMovedIdx,
    consumeClick,
    rectOf
} from "./pointer.js";
import {
    drawItems,
    font
} from "./uitheme.js";
import {
    tracked
} from "./cardpick.js";
import {
    fitFont
} from "./rewards.js";
import {
    uiCompact
} from "./device.js";
import {
    track
} from "../analytics.js";
import {
    t
} from "../i18n.js";

const O = {
    on: false,
    need: 0,
    sel: 0,
    t: 0
};


export function coinOfferOn() {
    return O.on;
}





export function offerCoins(game, need) {
    if (O.on) return true;
    try {
        if (!adCoinsOn() || !adCoinsReady() || adCoinsLoading() || adBlocked())
            return false;
    } catch (e) {
        return false;
    }
    O.on = true;
    O.need = Math.max(0, need | 0);
    O.sel = 0;
    O.t = 0;
    try {
        track("ad_offer", {
            p: "s_coins",
            need: O.need
        });
    } catch (e) {

    }
    return true;
}


export function closeCoinOffer() {
    O.on = false;
}






export function updateCoinOffer(game, say) {
    if (!O.on) return;
    O.t += (game.time && game.time.realDt) || 0;
    if (adCoinsLoading()) return;
    const inp = game.input && game.input.players && game.input.players[0];
    const typed = (game.input && game.input.typedFrame) || [];
    if (typed.includes("Backspace") || typed.includes("Escape")) {
        O.on = false;
        return;
    }
    if (inp && (inp.leftPressed || inp.rightPressed)) O.sel = 1 - O.sel;
    const hov = hoverMovedIdx(game, "coinoffer");
    if (hov >= 0) O.sel = hov;
    let go = clickIdx(game, "coinoffer");
    if (go >= 0) consumeClick(game);
    else if (inp && inp.confirmPressed) {
        go = O.sel;
        inp.confirmPressed = false;
    }

    consumeClick(game);
    if (go === 1) {
        O.on = false;
        try {
            track("ad_offer", {
                p: "s_coins",
                no: 1
            });
        } catch (e) {

        }
        return;
    }
    if (go !== 0) return;
    const r = rectOf("coinoffer", 0);
    const n = adCoinsAmount();
    adCoinsWatch(game, say, {
        at: "shop",
        origin: r ? {
            x: r.x + r.w / 2,
            y: r.y + r.h / 2,
            top: r.y
        } : null,
        done: (paid) => {
            O.on = false;
            if (paid && say) say(t("+{n} COINS", {
                n
            }), false);
        },
    });
}


export function drawCoinOffer(ctx, W, H, game, tm) {
    if (!O.on) return;
    const compact = uiCompact();
    const a = Math.min(1, O.t / 0.18);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = "rgba(7,7,11,0.72)";
    ctx.fillRect(0, 0, W, H);
    const pw = Math.min(W - 80, compact ? 760 : 900),
        ph = compact ? 230 : 250;
    const px = W / 2 - pw / 2,
        py = H / 2 - ph / 2;
    ctx.fillStyle = "rgba(16,16,24,0.96)";
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = "rgba(242,196,67,0.55)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
    const title = t("NEED {n} MORE COINS", {
        n: O.need
    });
    ctx.fillStyle = "#e8e8f0";
    ctx.font = font(300, compact ? 34 : 38);
    fitFont(ctx, title, pw - 60, 6, 300, compact ? 34 : 38);
    tracked(ctx, title, W / 2, py + (compact ? 78 : 86), 6);
    const first = adCoinsLoading() ?
        t("LOADING…") :
        t("▶ +{n} COINS", {
            n: adCoinsAmount()
        });
    drawItems(
        ctx,
        W,
        py + ph - (compact ? 56 : 62), [adCoinsLoading() ? {
            label: first,
            dim: true
        } : first, t("NO THANKS")],
        O.sel,
        tm,
        "coinoffer",
        pw - 40, {
            equal: true
        },
    );
    ctx.restore();
}


export function _coinOffer() {
    return { ...O
    };
}

export function _forgetCoinOffer() {
    O.on = false;
    O.need = 0;
    O.sel = 0;
    O.t = 0;
}
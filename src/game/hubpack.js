/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















import {
    adPackOn,
    adPackState,
    adPackNext,
    adPackTier,
    adPackLoading,
    adPackWatch,
    adLadder,
} from "./adpack.js";
import {
    adBlockText
} from "./adrules.js";
import {
    adBlocked
} from "../ads/ads.js";
import {
    packById
} from "./cardshop.js";
import {
    drawPackArt,
    PACK_W,
    PACK_H
} from "./cardpack.js";
import {
    pushToast
} from "./dailies.js";
import {
    tracked
} from "./cardpick.js";
import {
    font,
    fitFont,
    fitTrack
} from "./uitheme.js";
import {
    t
} from "../i18n.js";

const GREEN = "98,216,132";
const MSG = {
    text: "",
    until: 0
};

const nowMs = () =>
    typeof performance !== "undefined" ? performance.now() : Date.now();


export function hubPackOn() {
    try {
        return adPackOn();
    } catch (e) {
        return false;
    }
}






export function hubPackView() {
    const st = adPackState();
    const next = adPackNext();
    const tier = next || adPackTier() || adLadder()[0] || "basic";
    if (MSG.text && nowMs() < MSG.until)
        return {
            label: MSG.text,
            ready: false,
            lit: false,
            bad: true,
            tier
        };
    if (adPackLoading())
        return {
            label: t("LOADING…"),
            ready: false,
            lit: false,
            tier
        };
    if (adBlocked())
        return {
            label: adBlockText(),
            ready: false,
            lit: false,
            tier
        };
    if (st === "done" || !next)
        return {
            label: `${t("✓ CLAIMED")} · ${t("BACK AFTER YOUR NEXT MATCH")}`,
            ready: false,
            lit: false,
            tier,
        };
    return {
        label: t("▶ +1 {pack}", {
            pack: t(packById(next).name)
        }),
        ready: true,
        lit: true,
        tier,
    };
}


export function hubPackPress(game) {
    const v = hubPackView();
    if (!v.ready) return false;
    adPackWatch(
        game,
        (text) => {
            MSG.text = String(text || "");
            MSG.until = nowMs() + 3000;
        }, {
            at: "hub",
            done: (tier) => {
                if (!tier) return;
                const name = t(packById(tier).name);
                pushToast({
                    text: name,
                    sub: t("AD REWARD"),
                    t: 0,
                    pack: tier,
                    got: t("+1 {pack}", {
                        pack: name
                    }),
                });
            },
        },
    );
    return true;
}





export function drawHubPackTile(ctx, x, y, w, h, tm, game, k) {
    const v = hubPackView();
    const pulse = v.lit ? 0.5 + 0.5 * Math.sin(tm * 3) : 0;
    k.tileBox(ctx, x, y, w, h, k.hot, v.lit ? GREEN : "232,232,240", pulse);
    const cx = x + w / 2;
    const capRgba = v.lit ? `rgba(${GREEN},0.95)` : undefined;
    const footRgba = v.bad ?
        "rgba(255,150,130,0.95)" :
        v.lit ?
        `rgba(${GREEN},${0.7 + 0.3 * pulse})` :
        "rgba(200,200,210,0.7)";
    ctx.save();
    if (k.wide) {
        const ph = h - 26,
            pw = ph * (PACK_W / PACK_H);
        ctx.save();
        if (!v.lit) ctx.globalAlpha *= 0.55;
        try {
            drawPackArt(
                ctx,
                x + 18,
                y + 13 + (v.lit ? Math.sin(tm * 2.2) * 2 : 0),
                pw,
                ph,
                v.tier,
                tm,
            );
        } catch (e) {

        }
        ctx.restore();
        const tx = x + 18 + pw + 16,
            tw = x + w - 14 - tx,
            tcx = tx + tw / 2;
        ctx.textAlign = "center";
        k.tileCap(ctx, t("FREE PACK"), tcx, y + h * 0.4, tw, k.fs, capRgba);
        ctx.fillStyle = footRgba;
        ctx.font = font(500, k.fs(18, 10));
        const tr = fitTrack(ctx, v.label, tw, 2, 1);
        fitFont(ctx, v.label, tw, tr);
        tracked(ctx, v.label, tcx, y + h * 0.74, tr);
    } else {
        ctx.textAlign = "center";
        const capFoot = k.tileCap(
            ctx,
            t("FREE PACK"),
            cx,
            y + 36,
            w - 24,
            k.fs,
            capRgba,
            true,
        );
        const f = k.fitLines(
            ctx,
            v.label,
            w - 20,
            500,
            k.fs(20, 10),
            2,
            k.fs(1, 8),
        );
        const footY = y + h - 22;
        const subTop =
            f.lines.length < 2 ?
            footY - f.px / 2 :
            footY - Math.round(f.px * 1.15) - f.px / 2;
        const a = capFoot + 8,
            b = subTop - 8;
        const ph = Math.max(40, Math.min(118, b - a)),
            pw = ph * (PACK_W / PACK_H);
        ctx.save();
        if (!v.lit) ctx.globalAlpha *= 0.55;
        try {
            drawPackArt(
                ctx,
                cx - pw / 2,
                a + (b - a - ph) / 2 + (v.lit ? Math.sin(tm * 2.2) * 2 : 0),
                pw,
                ph,
                v.tier,
                tm,
            );
        } catch (e) {

        }
        ctx.restore();
        ctx.fillStyle = footRgba;
        ctx.textAlign = "center";
        ctx.font = font(500, f.px);
        if (f.lines.length < 2) tracked(ctx, f.lines[0], cx, footY, f.tr);
        else {
            tracked(ctx, f.lines[0], cx, footY - Math.round(f.px * 1.15), f.tr);
            tracked(ctx, f.lines[1], cx, footY, f.tr);
        }
    }
    ctx.restore();
}


export function _forgetHubPack() {
    MSG.text = "";
    MSG.until = 0;
}
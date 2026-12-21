/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









import {
    adRules,
    adFailText,
    rewardedShown
} from "./adrules.js";
import {
    canVideo,
    showRewarded,
    lastAdResult,
    afterAd,
    adBlocked,
} from "../ads/ads.js";
import {
    streakDoubleOpen,
    doubleStreak,
    declineStreakDouble,
} from "./dailygift.js";
import {
    track
} from "../analytics.js";

let pending = false;


export function adStreakOn() {
    try {
        if (!rewardedShown()) return false;
        if ((adRules().streak || {}).on === false) return false;
        return streakDoubleOpen();
    } catch (e) {
        return false;
    }
}


export function adStreakLoading() {
    return pending;
}






export function adStreakWatch(game, say, done) {
    const end = (r) => {
        try {
            if (done) done(r || null);
        } catch (e) {

        }
    };
    if (pending || !adStreakOn()) {
        end(null);
        return;
    }
    if (adBlocked() || !canVideo("rewarded", "streak_x2")) {
        if (say) say(adFailText("unavailable"));
        end(null);
        return;
    }
    pending = true;
    showRewarded("streak_x2").then((ok) =>
        afterAd(() => {
            pending = false;
            if (!ok) {
                if (say) say(adFailText(lastAdResult()));
                end(null);
                return;
            }
            const r = doubleStreak();
            if (r) {
                try {
                    track("ad_reward", {
                        p: "streak_x2",
                        coins: r.coins || 0,
                        souls: r.souls || 0,
                        pack: r.pack || "",
                    });
                } catch (e) {

                }
            }
            end(r);
        }),
    );
}


export function adStreakDecline() {
    declineStreakDouble();
    try {
        track("ad_offer", {
            p: "streak_x2",
            no: 1
        });
    } catch (e) {

    }
}


export function _forgetAdStreak() {
    pending = false;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















const LOADERS = {
    friendsbar: () =>
        import ('./friendsbar.js'),
    profilecard: () =>
        import ('./profilecard.js'),
    friendopts: () =>
        import ('./friendopts.js'),
    hub: () =>
        import ('./hub.js'),
    wardrobe: () =>
        import ('./wardrobe.js'),
};
const M = {};
const P = {};







const PATHS = {
    friendsbar: './friendsbar.js',
    profilecard: './profilecard.js',
    friendopts: './friendopts.js',
    hub: './hub.js',
    wardrobe: './wardrobe.js'
};
const nodeRequire = (() => {
    try {
        if (typeof process === 'undefined' || !process.versions || !process.versions.node || !process.getBuiltinModule) return null;
        return process.getBuiltinModule('module').createRequire(
            import.meta.url);
    } catch (e) {
        return null;
    }
})();

function got(k) {
    if (!M[k] && nodeRequire) {
        try {
            M[k] = nodeRequire(PATHS[k]);
        } catch (e) {}
    }
    return M[k] || null;
}


export function need(k) {
    if (!P[k]) {
        P[k] = LOADERS[k]().then((m) => (M[k] = m), (e) => {
            P[k] = null;
            throw e;
        });
    }
    return P[k];
}


export function later(k) {
    return got(k);
}

let kicked = null;





export function kickLater() {
    if (!kicked) kicked = Promise.allSettled(Object.keys(LOADERS).map((k) => need(k)));
    return kicked;
}




export const HUB_PANEL = {
    w: 1000,
    h: 900,
    pad: 12,
    band: 122
};

export function hubBusy() {
    const m = got('hub');
    return m ? m.hubBusy() : false;
}
export function hubTab() {
    const m = got('hub');
    return m ? m.hubTab() : '';
}
export function hubNeed() {
    const m = got('hub');
    return m && m.hubNeed ? m.hubNeed() : 0;
}
export function closeHub() {
    const m = got('hub');
    if (m) m.closeHub();
}
export function drawHubTiles(...a) {
    const m = got('hub');
    return m ? m.drawHubTiles(...a) : undefined;
}
export function updateHubMain(...a) {
    const m = got('hub');
    return m ? m.updateHubMain(...a) : false;
}

export function openHub(game, opts) {
    const m = got('hub');
    if (m) return m.openHub(game, opts);
    need('hub').then((h) => h.openHub(game, opts)).catch(() => {});
    return false;
}



export function updateFriendsUi(game) {
    const m = got('friendsbar');
    if (m) m.updateFriendsUi(game);
}
export function renderSocial(game, ctx) {
    const m = got('friendsbar');
    if (m) m.renderSocial(game, ctx);
}
export function drawCapsule(...a) {
    const m = got('friendsbar');
    return m ? m.drawCapsule(...a) : undefined;
}
export function capsuleReserve() {
    const m = got('friendsbar');
    return m ? m.capsuleReserve() : 0;
}
export function forgetCapsule() {
    const m = got('friendsbar');
    if (m) m.forgetCapsule();
}
export function playGlow() {
    const m = got('friendsbar');
    return m ? m.playGlow() : 0;
}
export function drawEndParty(...a) {
    const m = got('friendsbar');
    return m ? m.drawEndParty(...a) : false;
}
export function popupUp(game) {
    const m = got('friendsbar');
    return m ? m.popupUp(game) : false;
}
export function socialOverlayOpen() {
    const m = got('friendsbar');
    return m ? m.socialOverlayOpen() : false;
}
export function statusLine(f) {
    const m = got('friendsbar');
    return m ? m.statusLine(f) : null;
}

export function noticeDrawing() {
    const m = got('friendsbar');
    return m ? m.noticeDrawing() : false;
}
export function openProfile(game, pid, seed) {
    const m = got('profilecard');
    if (m) return m.openProfile(game, pid, seed);
    need('profilecard').then((p) => p.openProfile(game, pid, seed)).catch(() => {});
    return undefined;
}


export function optRows() {
    const m = got('friendopts');
    return m ? m.optRows() : [];
}
export function toggleOpt(key, src) {
    const m = got('friendopts');
    return m ? m.toggleOpt(key, src) : undefined;
}
export function holdForget(holding, dt) {
    const m = got('friendopts');
    return m ? m.holdForget(holding, dt) : false;
}
export function drawOptRow(...a) {
    const m = got('friendopts');
    return m ? m.drawOptRow(...a) : undefined;
}



let wantIn = null;
export function wardrobeSub() {
    const m = got('wardrobe');
    return m ? m.wardrobeSub() : '';
}
export function stopGroove() {
    const m = got('wardrobe');
    if (m) m.stopGroove();
}

export const wardrobe = {
    enter(sub = '', from = '') {
        const m = got('wardrobe');
        if (m) return m.wardrobe.enter(sub, from);
        wantIn = [sub, from];
        need('wardrobe').then((w) => {
            if (wantIn) {
                const [s, f] = wantIn;
                wantIn = null;
                w.wardrobe.enter(s, f);
            }
        }).catch(() => {});
        return undefined;
    },
    leave() {
        wantIn = null;
        const m = got('wardrobe');
        if (m) m.wardrobe.leave();
    },
    selected() {
        const m = got('wardrobe');
        return m ? m.wardrobe.selected() : '';
    },
    capture() {
        const m = got('wardrobe');
        return m ? m.wardrobe.capture() : false;
    },
    update(...a) {
        const m = got('wardrobe');
        return m ? m.wardrobe.update(...a) : undefined;
    },
    render(...a) {
        const m = got('wardrobe');
        return m ? m.wardrobe.render(...a) : undefined;
    },
    hintKey() {
        const m = got('wardrobe');
        return m ? m.wardrobe.hintKey() : 'shopWear';
    },
};
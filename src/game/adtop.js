/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













export function adTopBottom(game) {
    const b = game && game.adTop;
    return b && b.bottom > 0 ? b.bottom : 0;
}


export function adTopUnder(game, x0, x1) {
    const b = game && game.adTop;
    if (!b || !(b.bottom > 0)) return 0;
    return x1 > b.x0 && x0 < b.x1 ? b.bottom : 0;
}


export function clearAdTop(game, top, x0, x1, gap = 0) {
    const u = adTopUnder(game, x0, x1);
    return u > 0 ? Math.max(top, u + gap) : top;
}
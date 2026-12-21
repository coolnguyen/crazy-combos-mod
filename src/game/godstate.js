export const GOD_STATE = {
    onlyUsers: false,
    damageX10: false,
    invincible: false,
    projectileSpeed: 1,
    projectileSpeedEnabled: true,
    fireRate: 1,
    fireRateEnabled: true,
    noReload: false,
    movePct: 100,
    moveEnabled: true,
    jumpPct: 100,
    jumpEnabled: true,
    fly: false,
};

export function localPlayer(game) {
    const net = game?.net;
    const slot = game?.online && net?.playing ? net.slot : 0;
    return game?.players?.[slot] || null;
}

export function isLocalPlayer(game, player) {
    return !!player && player === localPlayer(game);
}

export function godDamageMultiplier(game, attacker) {
    return GOD_STATE.damageX10 && isLocalPlayer(game, attacker) ? 10 : 1;
}

export function godInvincible(game, player) {
    return GOD_STATE.invincible && isLocalPlayer(game, player);
}

export function godProjectileSpeedMultiplier(game, player) {
    return GOD_STATE.projectileSpeedEnabled && isLocalPlayer(game, player) ? GOD_STATE.projectileSpeed : 1;
}

export function godFireRate(game, player) {
    return GOD_STATE.fireRateEnabled && isLocalPlayer(game, player) ? GOD_STATE.fireRate : 1;
}

export function godNoReload(game, player) {
    return GOD_STATE.noReload && isLocalPlayer(game, player);
}

export function godJumpMultiplier(game, player) {
    return GOD_STATE.jumpEnabled && isLocalPlayer(game, player) ? GOD_STATE.jumpPct / 100 : 1;
}

export function godMovementMultiplier(game, player) {
    return GOD_STATE.moveEnabled && isLocalPlayer(game, player) ? GOD_STATE.movePct / 100 : 1;
}

export function godFlying(game, player) {
    return GOD_STATE.fly && isLocalPlayer(game, player);
}

export function isBotMember(member) {
    return !!member?.added || member?.isBot === true || member?.isBot === 1 ||
        member?.bot === true || member?.bot === 1;
}

export function playerKind(game, slot) {
    if (game.tutorial || game.state === 'tutorial') return 'BOT';
    if (!game.online) return 'USER';
    const net = game.net;
    const roster = net.members || net.roomState?.members;
    const member = roster?.find(m => m.slot === slot);
    if (isBotMember(member) || net.botTakeovers?.has(slot) ||
        net.localBot?.hasSeat?.(slot)) return 'BOT';

    // A duel may use a regular room code even when its opponent runs on this device.
    if ((roster?.length || 2) === 2 && (net.vsBot || net.code === 'BOT' ||
        net.startLb === 1 || net.startLb === 2 || net.localBot?.active)) return 'BOT';
    return 'USER';
}

import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
    GOD_STATE, playerKind, godFireRate, godJumpMultiplier,
    godMovementMultiplier, godProjectileSpeedMultiplier,
} from '../src/game/godstate.js';
import { createPlayer, updatePlayer } from '../src/core/player.js';
import { createInput } from '../src/core/input.js';
import { baseStats } from '../src/combat/stats.js';
import { updateGun } from '../src/combat/gun.js';
import { createNet } from '../src/net.js';
import { practiceKO } from '../src/game/godmode.js';

const defaults = { ...GOD_STATE };
beforeEach(() => Object.assign(GOD_STATE, defaults));

function arena() {
    const players = [0, 1].map(index => ({
        ...createPlayer(index), x: 600 + index * 500, y: 500, stats: baseStats()
    }));
    return {
        players, bullets: [], map: { slabs: [] }, time: { dt: 1 / 60 },
        rng: () => 0.5, events: { emit() {} },
        input: { players: players.map(() => ({ moveX: 0, moveY: 0, aimX: 1, aimY: 0 })) }
    };
}

test('practice KO accepts one new wave only in a consenting private duel', () => {
    const g = arena();
    const [me, other] = g.players;
    Object.assign(g, {online: true, state: 'fighting', match: {round: 1}, emotes: {}});
    g.net = {playing: true, code: 'TEST', slot: 0, matchMeta: {public: false}};
    const ko = practiceKO(g);
    const wave = () => { g.emotes[1] = {id: 'wave'}; ko.update(); };
    wave();
    assert.equal(me.dead, false);
    ko.toggle();
    assert.ok(ko.update() > 0);
    g.match.round++;
    wave();
    assert.equal(me.dead, false);
    ko.toggle();
    ko.toggle();
    wave();
    assert.equal(me.dead, false);
    g.net.matchMeta.public = true;
    ko.toggle();
    wave();
    assert.equal(me.dead, false);
    g.net.matchMeta.public = false;
    ko.toggle();
    wave();
    assert.equal(me.dead, true);
    assert.equal(other.dead, false);
    me.dead = false;
    wave();
    assert.equal(me.dead, false);
});

function quickMatch(t) {
    let time = Date.now();
    t.mock.method(Date, 'now', () => time);
    t.mock.method(globalThis, 'fetch', async () => ({ok: false}));
    t.mock.method(globalThis, 'WebSocket', function () {
        return {
            readyState: 1, sent: [],
            send(raw) { this.sent.push(JSON.parse(raw)); },
            close() { this.readyState = 3; },
            reply(msg) { this.onmessage({data: JSON.stringify(msg)}); },
        };
    });
    const game = arena();
    game.state = 'menu';
    game.events.on = () => {};
    const net = game.net = createNet(game);
    t.mock.method(net.localBot, 'loaded', () => true);
    net.connect();
    t.after(() => net.standDown());
    const hub = net.ws;
    hub.readyState = 1;
    hub.onmessage({data: JSON.stringify({t: 'welcome', pocket: 2})});
    const welcome = () => {
        const ws = net.pvpLobby;
        ws.onopen();
        ws.reply({t: 'welcome', pvp: 1});
        for (let i = 0; i < 3; i++) ws.reply({t: 'pong'});
        const quick = ws.sent.filter(m => m.t === 'quick');
        assert.equal(quick.length, 1);
        assert.equal(quick[0].nobot, GOD_STATE.onlyUsers || undefined);
        return ws;
    };
    const advance = ms => {
        time += ms;
        net.update(game);
    };
    return {game, net, hub, welcome, advance};
}

test('Only Users retries after nohuman, keeps the search clock and stops on cancel', t => {
    const {net, hub, welcome, advance} = quickMatch(t);
    GOD_STATE.onlyUsers = true;
    net.requestOnline('quick');
    const seq = net.searchSeq;
    for (const ms of [5000, 10000, 20000, 30000, 30000]) {
        welcome().reply({t: 'nohuman', w: 3000});
        assert.equal(net.ws, hub);
        assert.equal(hub.searching, false);
        assert.equal(net.userSearch.noOpponent, true);
        advance(ms - 1);
        assert.equal(net.pvpLobby, null);
        advance(1);
        assert.ok(net.pvpLobby);
        assert.equal(net.searchSeq, seq);
    }
    welcome().reply({t: 'nohuman'});
    net.cancelQuick();
    advance(60000);
    assert.equal(net.userSearch, null);
    assert.equal(net.pvpLobby, null);
    assert.equal(hub.searching, false);
});

test('Only Users rejects marked bot seats before gameplay and accepts a human duel', t => {
    const {game, net, welcome, advance} = quickMatch(t);
    GOD_STATE.onlyUsers = true;
    net.requestOnline('quick');
    for (const msg of [
        {t: 'room', code: 'BOT', slot: 0},
        {t: 'room', code: 'ABCD', members: [{slot: 1, added: true}]},
        {t: 'bh', set: [1]},
        {t: 'start', lb: 1},
        {t: 'start', lb: 2},
        {t: 'start', members: [{slot: 1, isBot: true}]},
    ]) {
        const ws = welcome();
        if (msg.t === 'start') ws.reply({t: 'room', code: 'ABCD', slot: 0});
        ws.reply(msg);
        assert.equal(net.playing, false);
        assert.equal(net.localBot.active, false);
        assert.equal(net.code, null);
        assert.equal(net.menu.screen, 'searching');
        advance(30000);
    }
    const ws = welcome();
    ws.reply({t: 'room', code: 'PLAY', slot: 0});
    ws.reply({t: 'bh', set: []});
    ws.reply({t: 'start', seed: 42, members: [{slot: 0}, {slot: 1}]});
    assert.equal(net.playing, true);
    assert.equal(playerKind(game, 1), 'USER');
    assert.equal(net.userSearch, null);
});

test('Only Users respects unavailable PvP and switching off restores normal fallback', t => {
    const {net, hub, welcome, advance} = quickMatch(t);
    GOD_STATE.onlyUsers = true;
    net.requestOnline('quick');
    welcome().reply({t: 'pvpoff'});
    assert.equal(net.userSearch.noOpponent, false);
    advance(599999);
    assert.equal(net.pvpLobby, null);
    assert.equal(hub.searching, false);
    advance(1);
    welcome().reply({t: 'nohuman'});
    GOD_STATE.onlyUsers = false;
    net.refreshQuickFilter();
    assert.equal(net.userSearch, null);
    welcome().reply({t: 'nohuman'});
    assert.equal(hub.searching || !!hub.room, true);
    GOD_STATE.onlyUsers = true;
    net.refreshQuickFilter();
    assert.equal(hub.searching, false);
    welcome();
    net.cancelQuick();
});

test('a disconnected search retries PvP only and ignores late messages after cancel', t => {
    const {net, hub, welcome, advance} = quickMatch(t);
    GOD_STATE.onlyUsers = true;
    net.requestOnline('quick');
    const first = welcome();
    first.readyState = 3;
    first.onclose({code: 1006});
    assert.equal(net.userSearch.noOpponent, false);
    assert.equal(hub.searching, false);
    advance(5000);
    const second = welcome();
    const late = second.onmessage;
    net.cancelQuick();
    assert.equal(second.sent.filter(m => m.t === 'cancel').length, 1);
    late({data: JSON.stringify({t: 'nohuman'})});
    advance(60000);
    assert.equal(net.userSearch, null);
    assert.equal(net.pvpLobby, null);
    assert.equal(net.ws, hub);
    assert.equal(hub.searching, false);
});

test('duels, mixed rooms and bot takeovers use seat metadata', () => {
    const net = { slot: 1, playing: true, members: [{slot: 0}, {slot: 1}] };
    const game = { online: true, net };
    assert.equal(playerKind(game, 0), 'USER');
    for (const flag of [1, 2]) {
        net.startLb = flag;
        assert.equal(playerKind(game, 0), 'BOT');
    }
    net.members.push({slot: 2, added: true}, {slot: 3});
    net.localBot = { hasSeat: s => s === 3 };
    assert.equal(playerKind(game, 0), 'USER');
    assert.equal(playerKind(game, 2), 'BOT');
    assert.equal(playerKind(game, 3), 'BOT');
    net.botTakeovers = new Set([0]);
    assert.equal(playerKind(game, 0), 'BOT');
});

test('a lobby bot stays marked across roster updates until another player takes its slot', t => {
    GOD_STATE.onlyUsers = true; // Private rooms are independent of the Quick Match filter.
    t.mock.method(globalThis, 'fetch', async () => ({ok: false}));
    t.mock.method(globalThis, 'WebSocket', function () { throw new Error('offline'); });
    const game = arena();
    const net = game.net = createNet(game);
    net.connect();
    t.after(() => net.standDown());
    const deliver = msg => net.ws.onmessage({data: JSON.stringify(msg)});
    const members = [{slot: 0}, {slot: 1}, {slot: 2}];
    deliver({t: 'room', code: 'W9AB', slot: 1, members: members.slice(0, 2)});
    deliver({t: 'joined', member: {slot: 2, added: true}});
    game.online = true;
    deliver({t: 'roster', members});
    deliver({t: 'roster', members});
    assert.equal(playerKind(game, 2), 'BOT');
    assert.equal(playerKind(game, 0), 'USER');
    deliver({t: 'left', slot: 2});
    deliver({t: 'joined', member: {slot: 2}});
    deliver({t: 'roster', members});
    assert.equal(playerKind(game, 2), 'USER');
});

test('each slider can return to normal and restore its own value independently', () => {
    const g = arena();
    g.online = true;
    g.net = {playing: true, slot: 1};
    const controls = [
        ['projectileSpeedEnabled', godProjectileSpeedMultiplier],
        ['fireRateEnabled', godFireRate],
        ['moveEnabled', godMovementMultiplier],
        ['jumpEnabled', godJumpMultiplier],
    ];
    Object.assign(GOD_STATE, {projectileSpeed: 7.5, fireRate: 10, movePct: 0, jumpPct: 275});
    const values = slot => controls.map(([, multiplier]) => multiplier(g, g.players[slot]));
    const saved = [7.5, 10, 0, 2.75];
    assert.deepEqual(values(0), [1, 1, 1, 1]);
    assert.deepEqual(values(1), saved);
    for (const [i, [enabled]] of controls.entries()) {
        GOD_STATE[enabled] = false;
        assert.deepEqual(values(1), saved.map((v, j) => i === j ? 1 : v));
        GOD_STATE[enabled] = true;
        assert.deepEqual(values(1), saved);
    }
});

test('bullet speed and no reload only change the local player', () => {
    const g = arena();
    Object.assign(GOD_STATE, { projectileSpeed: 5.5, noReload: true });
    for (const p of g.players) {
        g.input.players[p.index].shootPressed = true;
        updateGun(p, g);
    }
    assert.equal(g.bullets[0].launch, 5.5 * g.bullets[1].launch);
    assert.equal(g.players[0].gun.ammo, g.players[0].stats.ammo);
    assert.equal(g.players[1].gun.ammo, g.players[1].stats.ammo - 1);
});

test('turning no reload on during a reload refills, turning it off restores consumption', () => {
    const g = arena(), p = g.players[0];
    const events = [];
    g.events.emit = name => events.push(name);
    p.stats.ammo = 1;
    g.input.players[0].shootPressed = true;
    updateGun(p, g);
    assert.equal(p.gun.reloading, true);
    GOD_STATE.noReload = true;
    g.time.dt = 0;
    g.input.players[0].shootPressed = false;
    updateGun(p, g);
    assert.equal(p.gun.ammo, 1);
    assert.equal(p.gun.reloading, false);
    assert.equal(p.gun.reloadT, 0);
    assert.equal(p.gun.cooldown, 0);
    g.time.dt = 1 / 60;
    g.input.players[0].shootPressed = true;
    updateGun(p, g);
    assert.equal(g.bullets.length, 2);
    assert.equal(p.gun.ammo, 1);
    assert.deepEqual(events.filter(n => n === 'reloadStart' || n === 'reloadEnd'), ['reloadStart', 'reloadEnd']);
    GOD_STATE.noReload = false;
    g.input.players[0].shootPressed = false;
    for (let i = 0; i < 20; i++) updateGun(p, g);
    g.input.players[0].shootPressed = true;
    updateGun(p, g);
    assert.equal(p.gun.reloading, true);
});

test('a mouse tap entirely between frames fires exactly once, including on slot 1', t => {
    globalThis.window = new EventTarget();
    globalThis.document = new EventTarget();
    t.after(() => {
        delete globalThis.window;
        delete globalThis.document;
    });
    const canvas = Object.assign(new EventTarget(), {
        width: 1920, height: 1080,
        getBoundingClientRect: () => ({left: 0, top: 0, width: 1920, height: 1080})
    });
    const g = arena();
    g.state = 'fighting';
    g.online = true;
    g.net = {playing: true, slot: 1, nextVolleySeed: () => 1, send() {}};
    g.input = createInput(canvas);
    g.input.update(g);
    const p = g.players[1];
    Object.assign(GOD_STATE, {fireRate: 10, noReload: true});
    for (let i = 0; i < 12; i++) {
        canvas.dispatchEvent(Object.assign(new Event('mousedown'), {button: 0, clientX: 300, clientY: 200}));
        window.dispatchEvent(Object.assign(new Event('mouseup'), {button: 0}));
        for (let frame = 0; frame < 5; frame++) {
            g.input.update(g);
            assert.equal(g.input.players[1].shootPressed, frame === 0);
            assert.equal(g.input.players[1].shootHeld, false);
            assert.equal(g.input.players[0].shootPressed, false);
            updateGun(p, g);
        }
    }
    assert.equal(g.bullets.length, 12);
    assert.equal(p.gun.reloading, false);
});

test('rapid fire remembers one early tap, with no extra shots after release or respawn', () => {
    const g = arena(), p = g.players[0], inp = g.input.players[0];
    Object.assign(GOD_STATE, {fireRate: 10, noReload: true});
    p.stats.shotCooldown = 0.6;
    inp.shootPressed = true;
    for (let i = 0; i < 3; i++) updateGun(p, g);
    assert.equal(g.bullets.length, 1);
    inp.shootPressed = false;
    for (let i = 0; i < 12; i++) updateGun(p, g);
    assert.equal(g.bullets.length, 2);
    inp.shootPressed = true;
    updateGun(p, g);
    updateGun(p, g);
    p.dead = true;
    updateGun(p, g);
    p.dead = false;
    inp.shootPressed = false;
    for (let i = 0; i < 12; i++) updateGun(p, g);
    assert.equal(g.bullets.length, 3);
});

test('one-round bursts keep full ammo locally and in every outgoing volley', () => {
    const g = arena(), p = g.players[1], shots = [];
    g.online = true;
    g.net = {playing: true, slot: 1, nextVolleySeed: () => 1, send: m => shots.push(m)};
    g.events.emit = name => assert.notEqual(name, 'reloadStart');
    Object.assign(GOD_STATE, {fireRate: 10, noReload: true});
    Object.assign(p.stats, {ammo: 1, pellets: 4, bursts: 3, burstGap: 0.04});
    g.input.players[1].shootHeld = true;
    for (let i = 0; i < 60; i++) updateGun(p, g);
    assert.ok(shots.length >= 96);
    assert.ok(shots.every(m => m.ammoAfter === 1));
    assert.equal(p.gun.reloading, false);
    assert.equal(p.gun.unlimitedAmmo, true);
});

test('fire rate scales even when a shot interval is shorter than one frame', () => {
    const g = arena(), p = g.players[0];
    p.stats.shotCooldown = 0.1;
    Object.assign(GOD_STATE, { fireRate: 10, noReload: true });
    g.input.players[0].shootHeld = true;
    for (let i = 0; i < 61; i++) updateGun(p, g);
    assert.ok(Math.abs(g.bullets.length - 101) <= 1);
    assert.equal(p.stats.shotCooldown, 0.1);
    assert.equal(p.gun.ammo, p.stats.ammo);
});

test('10× fires ten times as many volleys as 1× over the same second', () => {
    function count(rate) {
        const g = arena(), p = g.players[0];
        Object.assign(GOD_STATE, {fireRate: rate, noReload: true});
        p.stats.shotCooldown = 0.1;
        g.input.players[0].shootHeld = true;
        for (let i = 0; i < 61; i++) updateGun(p, g);
        return g.bullets.length - 1; // Exclude the initial shot at time zero.
    }
    assert.equal(count(10), 10 * count(1));
});

test('spin-up scales with fire rate and a short tap cannot fire long after release', () => {
    const g = arena(), p = g.players[0], inp = g.input.players[0];
    p.stats.spinUp = 0.9;
    Object.assign(GOD_STATE, {fireRate: 2, noReload: true});
    const tap = () => {
        inp.shootPressed = true;
        updateGun(p, g);
        inp.shootPressed = false;
    };
    tap();
    for (let i = 0; i < 60; i++) updateGun(p, g);
    assert.equal(g.bullets.length, 0);
    GOD_STATE.fireRate = 10;
    tap();
    for (let i = 0; i < 5; i++) updateGun(p, g);
    assert.equal(g.bullets.length, 1);
});

test('jump power scales the initial impulse and held jump', () => {
    function jump(pct) {
        const g = arena(), p = g.players[0];
        GOD_STATE.jumpPct = pct;
        Object.assign(g.input.players[0], {jumpPressed: true, jumpHeld: true});
        updatePlayer(p, g);
        const launch = p.vy;
        g.input.players[0].jumpPressed = false;
        updatePlayer(p, g);
        return [launch, p.vy];
    }
    const [normal, held] = jump(100);
    assert.equal(jump(1)[0], normal / 100);
    const [high, highHeld] = jump(500);
    assert.equal(high, 5 * normal);
    assert.ok(highHeld - high < 4 * (held - normal));
    GOD_STATE.jumpEnabled = false;
    assert.equal(jump(500)[0], normal);
});

test('flight follows four directions, hovers, and respects the online slot', () => {
    const g = arena(), p = g.players[1];
    g.online = true;
    g.net = { playing: true, slot: 1 };
    GOD_STATE.fly = true;
    for (const [x, y] of [[1,0], [-1,0], [0,1], [0,-1], [0,0]]) {
        Object.assign(g.input.players[1], { moveX: x, moveY: y });
        updatePlayer(p, g);
        assert.equal(Math.sign(p.vx), x);
        assert.equal(Math.sign(p.vy), y);
    }
    updatePlayer(g.players[0], g);
    assert.ok(g.players[0].vy > 0);
    GOD_STATE.fly = false;
    updatePlayer(p, g);
    assert.ok(p.vy > 0);
});

import test, {afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {
    getProgress, getCoins, getCp, getSouls, getRankedProgress, myProfile,
    loadProgress, saveProgress, setGodMode, applyLocalProfile, clearLocalProfile,
    hasLocalProfile, xpAtLevel, tierOf, addCoins, addCp, addSouls,
    spendCoins, spendSouls, takeCp
} from '../src/game/progression.js';

afterEach(() => setGodMode(null));

test('edited balances and level are usable locally and reset to the exact previous profile', () => {
    setGodMode(false);
    const base = {...loadProgress()};
    applyLocalProfile({elo: 2260, level: 42, coins: 400, cp: 25, souls: 81});
    const p = getProgress();
    assert.equal(p.elo, 2260);
    assert.equal(p.tier, tierOf(2260));
    assert.equal(p.level, 42);
    assert.equal(p.xp, xpAtLevel(42));
    assert.deepEqual([getCoins(), getCp(), getSouls()], [400, 25, 81]);
    assert.ok(spendCoins(50) && takeCp(3) && spendSouls(7));
    assert.deepEqual([getCoins(), getCp(), getSouls()], [350, 22, 74]);
    addCoins(2);
    addCp(10);
    addSouls(1);
    loadProgress().xp += 10;
    applyLocalProfile({elo: 5000});
    assert.equal(getProgress().into, 10);
    assert.deepEqual([getCoins(), getCp(), getSouls()], [352, 32, 75]);
    saveProgress();
    clearLocalProfile();
    assert.equal(hasLocalProfile(), false);
    assert.deepEqual(loadProgress(), base);
});

test('local values can be lower than God Mode defaults and never replace the online profile', () => {
    setGodMode(true);
    const rank = getRankedProgress();
    const profile = () => myProfile({name: 'Tester', colour: 0});
    const before = profile();
    applyLocalProfile({elo: 100, level: 1, coins: 0, cp: 0, souls: 0});
    assert.deepEqual([getProgress().level, getProgress().elo, getCoins(), getCp(), getSouls()], [1, 100, 0, 0, 0]);
    assert.deepEqual(profile(), before);
    assert.deepEqual(getRankedProgress(), rank);
    clearLocalProfile();
    assert.deepEqual(getProgress(), rank);
});

test('profile validation accepts the upper bounds and rejects partial or invalid updates', () => {
    setGodMode(false);
    applyLocalProfile({elo: 5000, level: 999, coins: 9999999, cp: 9999999, souls: 9999999});
    const before = {...loadProgress()};
    assert.equal(getProgress().level, 999);
    for (const changes of [{elo: 99}, {level: 0}, {cp: -1}, {souls: 1.5},
        {level: 1000}, {elo: 5001}, {coins: 10000000}, {coins: 50, cp: NaN},
        {level: '2'}, {rated: 123}]) {
        assert.throws(() => applyLocalProfile(changes), RangeError);
        assert.deepEqual(loadProgress(), before);
    }
});

test('edited profile survives a reload (RAM state dropped, saved copy kept)', () => {
    setGodMode(false);
    applyLocalProfile({elo: 2260, level: 42, coins: 400, cp: 25, souls: 81});
    spendCoins(50);
    addCp(10);
    addSouls(1);
    assert.deepEqual([getCoins(), getCp(), getSouls()], [350, 35, 82]);
    // Simulate a page reload: setGodMode(null) drops all in-memory state.
    setGodMode(null);
    setGodMode(false);
    assert.equal(hasLocalProfile(), true);
    const p = getProgress();
    assert.equal(p.elo, 2260);
    assert.equal(p.level, 42);
    assert.deepEqual([getCoins(), getCp(), getSouls()], [350, 35, 82]);
    // Reset deletes the saved copy, so it stays gone after another reload.
    clearLocalProfile();
    setGodMode(null);
    setGodMode(false);
    assert.equal(hasLocalProfile(), false);
});

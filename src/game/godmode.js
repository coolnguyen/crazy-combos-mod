import { resolveDeath } from '../combat/status.js';
import { GOD_STATE, localPlayer, playerKind } from './godstate.js';
import { BUILD } from '../buildid.js';
import {
    PROFILE_LIMITS, applyLocalProfile, clearLocalProfile, hasLocalProfile, loadProgress, levelFromXp
} from './progression.js';
import { playEmote } from './emoteplay.js';
import { forceMatchWin } from './match.js';

const switches = [
    ['damageX10', 'Damage ×10'],
    ['invincible', 'Invincible'],
    ['noReload', 'No reload'],
    ['fly', 'Fly mode'],
];

const sliders = [
    ['projectileSpeed', 'projectileSpeedEnabled', 'Bullet speed', 1, 10, 0.1],
    ['fireRate', 'fireRateEnabled', 'Fire rate', 1, 10, 0.1],
    ['movePct', 'moveEnabled', 'Move speed', 0, 500, 1],
    ['jumpPct', 'jumpEnabled', 'Jump power', 1, 500, 1],
];

function knockOut(game, target, attacker) {
    const lives = target.reviveLeft;
    target.reviveLeft = 0;
    // Kill immediately: bypass holdDeath (which waits for remote 'bf' confirmation).
    const hold = game.holdDeath;
    game.holdDeath = null;
    let ok = false;
    try {
        ok = resolveDeath(game, target, attacker, 'godmode', 0, 0, 0, 0);
    } finally {
        game.holdDeath = hold;
    }
    if (ok) return true;
    target.reviveLeft = lives;
    return false;
}

// A private practice partner may opt in to losing one life on the next Wave.
// A remote player's health is never changed by the sender.
export function practiceKO(game) {
    let armed = null;
    function partner() {
        const n = game.net;
        if (!game.online || !n?.playing || n.fromQueue || n.peerGone || !n.code ||
            n.matchMeta?.public !== false || game.state !== 'fighting' ||
            game.players.length !== 2 || game.match?.isTransitioning) return null;
        const me = localPlayer(game), other = game.players[1 - n.slot];
        if (!me || !other || me.dead || me.hidden || other.dead || other.hidden ||
            other.vacant || playerKind(game, other.index) !== 'USER') return null;
        return other;
    }
    return {
        partner,
        toggle() {
            const other = partner();
            armed = !armed && other ? {
                other, code: game.net.code, round: game.match?.round,
                previous: game.emotes?.[other.index], until: performance.now() + 15000
            } : null;
        },
        wave() {
            if (!partner() || !playEmote(game, game.net.slot, 'wave')) return false;
            game.net.send({k: 'emote', id: 'wave'});
            return true;
        },
        update() {
            if (!armed) return 0;
            const other = partner();
            const left = armed.until - performance.now();
            if (!other || left <= 0 || other !== armed.other || game.net.code !== armed.code ||
                game.match?.round !== armed.round) {
                armed = null;
                return 0;
            }
            const emote = game.emotes?.[other.index];
            if (emote?.id === 'wave' && emote !== armed.previous) {
                armed = null;
                knockOut(game, localPlayer(game), other);
                return 0;
            }
            return Math.ceil(left / 1000);
        }
    };
}

function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

function toggle(key, title) {
    const btn = make('button', 'gm-switch', title);
    btn.setAttribute('role', 'switch');
    btn.setAttribute('aria-checked', GOD_STATE[key]);
    btn.dataset.control = key;
    if (key === 'fly') btn.title = 'Fly using your movement keys (W/A/S/D by default)';
    btn.append(make('span'));
    btn.onclick = () => {
        GOD_STATE[key] = !GOD_STATE[key];
        btn.setAttribute('aria-checked', GOD_STATE[key]);
    };
    return btn;
}

function slider(key, enabled, title, min, max, step) {
    const row = make('div', 'gm-slider');
    const input = make('input');
    const label = toggle(enabled, title);
    const value = make('button', 'gm-value');
    const initial = max === 10 ? 1 : 100;
    const format = n => max === 10 ? n + '×' : n + '%';
    Object.assign(input, {type: 'range', min, max, step, value: GOD_STATE[key], id: 'gm-' + key});
    input.setAttribute('aria-label', title);
    label.setAttribute('aria-controls', input.id);
    label.title = 'Switch between custom ' + title.toLowerCase() + ' and ' + format(initial);
    value.title = 'Reset ' + title.toLowerCase() + ' to ' + format(initial);
    function sync() {
        const n = input.valueAsNumber;
        GOD_STATE[key] = n;
        value.textContent = format(n);
        input.setAttribute('aria-valuetext', format(n));
        input.style.setProperty('--fill', ((n - min) * 100 / (max - min)) + '%');
    }
    input.oninput = () => {
        if (!GOD_STATE[enabled]) label.click();
        sync();
    };
    value.onclick = () => {
        input.value = initial;
        sync();
    };
    sync();
    row.append(label, value, input);
    return row;
}

function profileEditor() {
    const form = make('form', 'gm-profile');
    form.hidden = true;
    form.autocomplete = 'off';
    const fields = new Map();
    const readout = make('div', 'gm-profile-status');
    readout.setAttribute('role', 'status');
    const actions = make('div', 'gm-actions');
    const reset = make('button', '', 'Reset');
    reset.type = 'button';
    const apply = make('button', 'gm-apply', 'Apply');
    apply.type = 'submit';
    actions.append(reset, apply);
    const names = {elo: 'ELO', level: 'Level', coins: 'Coins', cp: 'Stars', souls: 'Souls'};
    const fmt = n => n.toLocaleString('en-US');
    for (const [key, [min, max]] of Object.entries(PROFILE_LIMITS)) {
        const row = make('label', 'gm-field');
        const caption = make('span', '', names[key]);
        caption.append(make('small', '', fmt(min) + ' – ' + fmt(max)));
        const input = make('input');
        Object.assign(input, {id: 'gm-' + key, type: 'number', inputMode: 'numeric',
            min, max, step: 1, required: true});
        input.setAttribute('aria-label', names[key]);
        input.dataset.freetext = '';
        input.addEventListener('focus', () => input.select());
        fields.set(key, input);
        row.append(caption, input);
        form.append(row);
    }
    form.append(readout, actions, make('p', 'gm-profile-help',
        'Local only — saved on this device, survives reload. Reset returns to your saved profile. Online rating stays unchanged.'));

    function changes() {
        const patch = {};
        for (const [key, input] of fields) {
            if (input.value !== input.defaultValue) patch[key] = input.valueAsNumber;
        }
        return patch;
    }
    function refresh() {
        const p = loadProgress();
        for (const [key, input] of fields) {
            const n = key === 'level' ? levelFromXp(p.xp).level : p[key];
            input.defaultValue = input.value = String(n);
        }
        readout.textContent = hasLocalProfile() ? 'Local profile active' : 'Current profile';
        apply.disabled = true;
        reset.disabled = !hasLocalProfile();
    }
    form.oninput = () => {
        const dirty = Object.keys(changes()).length > 0;
        apply.disabled = !dirty;
        reset.disabled = !dirty && !hasLocalProfile();
        readout.textContent = dirty ? 'Pending changes' :
            hasLocalProfile() ? 'Local profile active' : 'Current profile';
    };
    form.onsubmit = e => {
        e.preventDefault();
        applyLocalProfile(changes());
        refresh();
        document.activeElement?.blur();
    };
    reset.onclick = () => {
        clearLocalProfile();
        refresh();
    };
    return {form, refresh};
}

function bindHeader(panel, header, onClick) {
    let drag = null;
    let moved = false;
    header.title = 'Drag to move · Click to expand or collapse';
    header.addEventListener('pointerdown', e => {
        if (!e.isPrimary || e.button !== 0 || drag) return;
        const rect = panel.getBoundingClientRect();
        // Start from the visible position, even after the panel was clamped to an edge.
        drag = {
            id: e.pointerId, x: e.clientX, y: e.clientY,
            left: rect.left - panel.offsetLeft, top: rect.top - panel.offsetTop,
        };
        moved = false;
        header.setPointerCapture(e.pointerId);
    });
    header.addEventListener('pointermove', e => {
        if (e.pointerId !== drag?.id) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        moved = true;
        panel.style.setProperty('--gm-x', (drag.left + dx) + 'px');
        panel.style.setProperty('--gm-y', (drag.top + dy) + 'px');
    });
    header.addEventListener('lostpointercapture', e => {
        if (e.pointerId === drag?.id) drag = null;
    });
    header.onclick = e => {
        if (!moved || e.detail === 0) onClick();
    };
}

export function createGodMode(game) {
    const panel = make('aside', 'gm-panel');
    panel.setAttribute('aria-label', 'God Mode');
    const header = make('button', 'gm-head');
    header.innerHTML = '<svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><path fill="currentColor" d="M10 1 1 12h6l-1 7L17 7h-6l1-6Z"/></svg>GOD MODE';
    const summary = make('span', 'gm-summary');
    header.append(summary, make('span', 'gm-grip'), make('span', 'gm-chevron'));

    const body = make('div', 'gm-body');
    body.id = 'gm-controls';
    header.setAttribute('aria-controls', body.id);
    const roster = make('div', 'gm-roster');
    roster.setAttribute('aria-live', 'polite');
    const toggles = make('div', 'gm-toggles');
    for (const args of switches) toggles.append(toggle(...args));
    const onlyUsers = toggle('onlyUsers', 'Only Users');
    onlyUsers.title = 'Keep searching for a human opponent in Quick Match';
    onlyUsers.insertBefore(make('small', '', 'Quick Match'), onlyUsers.lastChild);
    onlyUsers.addEventListener('click', () => game.net.refreshQuickFilter());
    toggles.append(onlyUsers);
    const kill = make('button', 'gm-kill', 'Kill enemy now');
    const winMatch = make('button', 'gm-kill', 'Win match now');
    winMatch.title = 'Win the whole match now (as host this also ends it for the opponent)';
    const allow = make('button', 'gm-kill');
    const practice = practiceKO(game);
    const build = make('div', 'gm-build', 'Build ' + BUILD);
    let feedback = '', feedbackUntil = 0;
    allow.onclick = () => practice.toggle();
    kill.onclick = () => {
        const local = localPlayer(game);
        if (practice.partner()) {
            knockOut(game, practice.partner(), local);
            feedback = 'KO';
        } else {
            const enemy = game.players.find(p => p && p !== local && !p.dead && !p.hidden && !p.vacant);
            if (!enemy || !local) return;
            knockOut(game, enemy, local);
            feedback = 'KO';
        }
        feedbackUntil = performance.now() + 1400;
    };
    winMatch.onclick = () => {
        if (!localPlayer(game)) return;
        if (forceMatchWin(game)) {
            feedback = 'WIN';
            feedbackUntil = performance.now() + 1400;
        }
    };
    const gameplay = make('div', 'gm-gameplay');
    gameplay.append(roster, toggles, ...sliders.map(args => slider(...args)), allow, kill, winMatch);
    const profile = profileEditor();
    const tabs = make('div', 'gm-tabs');
    const gameTab = make('button', '', 'Gameplay');
    const profileTab = make('button', '', 'Profile');
    tabs.append(gameTab, profileTab);
    function showProfile(open) {
        if (open && profile.form.hidden) profile.refresh();
        gameplay.hidden = open;
        profile.form.hidden = !open;
        gameTab.setAttribute('aria-pressed', !open);
        profileTab.setAttribute('aria-pressed', open);
        body.scrollTop = 0;
    }
    gameTab.onclick = () => showProfile(false);
    profileTab.onclick = () => showProfile(true);
    showProfile(false);
    body.append(tabs, gameplay, profile.form, build);
    panel.append(header, body);
    document.body.append(panel);

    function expand(open) {
        body.hidden = !open;
        header.setAttribute('aria-expanded', open);
    }
    // The Play button sits under the left side of the panel on narrower screens.
    expand(innerWidth >= 1280 && innerHeight >= 540);
    bindHeader(panel, header, () => expand(body.hidden));
    // Keep pointer interactions and keyboard adjustments out of the game controls.
    panel.addEventListener('mousemove', e => e.stopPropagation());
    panel.addEventListener('pointerup', e => {
        if (!e.target.matches('input[type=number]')) e.target.blur();
    });
    panel.addEventListener('click', e => {
        if (e.detail && !e.target.closest('.gm-field')) document.activeElement?.blur();
    });
    panel.addEventListener('keydown', e => {
        if (profile.form.contains(e.target) && e.key !== 'Escape') {
            e.stopPropagation();
            return;
        }
        if (e.key === 'Escape') {
            expand(false);
            header.focus();
        }
        // The game's keyup handler cancels the browser's native Space activation.
        if (e.key === ' ' && e.target.tagName === 'BUTTON') {
            e.preventDefault();
            if (!e.repeat) e.target.click();
        }
        if (/^(Arrow|Home|End|Page|Enter|Escape|Tab| )/.test(e.key)) e.stopPropagation();
    });

    let last = '';
    return function updateRoster() {
        if (!profile.form.hidden) return;
        const net = game.net;
        const left = practice.update();
        const duo = !!practice.partner();
        if (allow.hidden === duo) allow.hidden = !duo;
        const prompt = left ? 'Cancel · Next wave KOs me (' + left + 's)' : 'Allow next wave to KO me · 15s';
        if (allow.textContent !== prompt) allow.textContent = prompt;
        const active = game.state === 'fighting' || game.state === 'tutorial';
        const disabled = !active;
        const winDisabled = game.state !== 'fighting';
        if (kill.disabled !== disabled) kill.disabled = disabled;
        if (winMatch.disabled !== winDisabled) winMatch.disabled = winDisabled;
        const freshFeedback = performance.now() < feedbackUntil ? feedback : '';
        const caption = freshFeedback === 'KO' ? 'KO' : 'Kill enemy now';
        const winCaption = freshFeedback === 'WIN' ? 'WIN' : 'Win match now';
        if (kill.textContent !== caption) kill.textContent = caption;
        if (winMatch.textContent !== winCaption) winMatch.textContent = winCaption;
        const inMatch = game.online ? net?.playing : game.state !== 'menu' && game.state !== 'ready';
        const me = game.online ? net?.slot : 0;
        let key = '';
        if (inMatch) {
            for (const p of game.players) {
                if (!p || p.index === me || p.vacant || (game.online && net.departed?.[p.index])) continue;
                key += p.index + playerKind(game, p.index) + (p.name || '') + '\n';
            }
        }
        if (key === last) return;
        last = key;
        roster.replaceChildren();
        summary.replaceChildren();
        if (!key) return;

        const counts = { USER: 0, BOT: 0 };
        for (const p of game.players) {
            if (!p || p.index === me || p.vacant || (game.online && net.departed?.[p.index])) continue;
            const kind = playerKind(game, p.index);
            counts[kind]++;
            const row = make('div', 'gm-member');
            const name = game.online && p.name ? p.name : 'Player ' + (p.index + 1);
            row.append(make('span', 'gm-name', name), make('span', 'gm-tag gm-' + kind, kind));
            roster.append(row);
        }
        for (const [kind, count] of Object.entries(counts)) {
            if (count) summary.append(make('span', 'gm-tag gm-' + kind, count > 1 ? count + ' ' + kind : kind));
        }
    };
}

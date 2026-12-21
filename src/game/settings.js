/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


































import {
    screenFrame,
    relayout,
    frameDy
} from './browse.js';
import {
    addHit,
    clickIdx,
    hoverIdx,
    hoverMovedIdx
} from './pointer.js';
import {
    uiCompact,
    isTouch
} from './device.js';
import {
    hintFor
} from './hints.js';
import {
    drawItems,
    fitFont,
    hint
} from './uitheme.js';
import {
    charW,
    glyphs
} from '../render/textw.js';
import {
    track
} from '../analytics.js';
import {
    soundOn,
    toggleSound
} from './sound.js';
import {
    chatSetting,
    toggleChatSetting
} from './chat/chat.js';
import {
    chatDisabledBySdk
} from '../sdk.js';
import {
    t,
    LANGS,
    currentLang,
    langName,
    setLang
} from '../i18n.js';
import {
    controlsScreen
} from './controls.js';
import {
    qualityMode,
    setQualityMode,
    QUALITY_CYCLE
} from '../render/quality.js';
import {
    arenaOn,
    setArena
} from '../render/arenaview.js';
import {
    drawPrivacy
} from './privacy.js';
import {
    social,
    recentPlayers,
    copyPartyLink,
    partiesOn
} from '../social.js';
import {
    relOf,
    pressChip,
    drawFriendChip,
    matchPeople
} from './friendchip.js';
import {
    optRows,
    toggleOpt,
    holdForget,
    drawOptRow
} from './later.js';
import {
    drawUserPic
} from '../render/userpic.js';
import {
    colourCss
} from './identity.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const font = (weight, size) => `${weight} ${size}px ${FONT}`;

const INK = '#e8e8f0';
const INK_DIM = 'rgba(200,200,210,0.62)';
const INK_FAINT = 'rgba(200,200,210,0.44)';
const HAIR = 'rgba(200,200,210,0.10)';
const ACCENT = '#4de3dc';
const ACCENT_SOFT = 'rgba(77,227,220,0.10)';
const ACCENT_LINE = 'rgba(77,227,220,0.55)';

const COLS = 4;


const friendsUp = () => social.state === 'on';
const rows = () => {
    const out = ['sound', 'chat'];
    if (friendsUp()) out.push('friends');
    out.push('lang', 'quality', 'arena');
    if (!isTouch()) out.push('controls');
    out.push('privacy');


    if (!isTouch()) out.push('back');
    return out;
};
const rowOf = (id) => Math.max(0, rows().indexOf(id));

let W = 1920,
    H = 1080,
    TOP = 300,
    ROW_H = 84,
    HINT_Y = 990,
    GRID_TOP = 260,
    CELL_H = 96;

function fit(game) {
    relayout(game);
    const view = (game && game.view) || {
        w: 1920,
        h: 1080
    };
    W = view.w || 1920;
    H = view.h || 1080;
    if (uiCompact()) {
        TOP = 200;
        ROW_H = 70;
        GRID_TOP = 170;
        CELL_H = 88;
        HINT_Y = H - 56;
    } else {
        TOP = 300;
        ROW_H = 84;
        GRID_TOP = 260;
        CELL_H = 110;
        HINT_Y = H - 90;
    }

    const fd = frameDy();
    TOP += fd;
    GRID_TOP += fd;




    const foot = isTouch() ? 44 : 12;
    ROW_H = Math.min(ROW_H, Math.floor((HINT_Y - foot - TOP) / (rows().length - 0.48)));



    const lrows = Math.ceil(LANGS.length / COLS);
    if (lrows > 1) CELL_H = Math.min(CELL_H, Math.floor((HINT_Y - 52 - GRID_TOP) / (lrows - 1)));
}


const bandTop = (y, h) => y - Math.round(h * 0.476);
const rowPx = (h) => Math.min(30, Math.round(h * 0.56));

function tracked(ctx, text, x, y, tracking, align) {
    const s = String(text);
    let total = 0;
    for (const ch of glyphs(s)) total += charW(ctx, ch) + tracking;
    total -= tracking;
    let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    const prevAlign = ctx.textAlign;
    ctx.textAlign = 'left';
    for (const ch of glyphs(s)) {
        ctx.fillText(ch, cx, y);
        cx += charW(ctx, ch) + tracking;
    }
    ctx.textAlign = prevAlign;
    return total;
}

function hairline(ctx, x0, x1, y, style) {
    ctx.strokeStyle = style || HAIR;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, y + 0.5);
    ctx.lineTo(x1, y + 0.5);
    ctx.stroke();
}



const state = {
    mode: 'list',
    sel: 0,
    lsel: 0,
    fsel: 0,
    linkAt: -9,
    t: 0,
    prevUp: [],
    prevDown: [],
    direct: false
};

const chatOn = () => chatSetting() && !chatDisabledBySdk();

const LABEL = {
    sound: () => (soundOn() ? t('SOUND: ON') : t('SOUND: OFF')),
    chat: () => (chatOn() ? t('CHAT: ON') : t('CHAT: OFF')),
    lang: () => t('LANGUAGE: {lang}', {
        lang: langName()
    }),
    quality: () => QUALITY_LABEL[qualityMode()](),
    arena: () => (arenaOn() ? t('ARENA VIEW: ON') : t('ARENA VIEW: OFF')),
    friends: () => t('FRIENDS'),
    controls: () => t('CONTROLS'),
    privacy: () => t('PRIVACY'),
    back: () => t('BACK'),
};

const QUALITY_LABEL = {
    auto: () => t('QUALITY: AUTO'),
    high: () => t('QUALITY: HIGH'),
    medium: () => t('QUALITY: MEDIUM'),
    low: () => t('QUALITY: LOW'),
};

function cycleQuality(game) {
    const i = QUALITY_CYCLE.indexOf(qualityMode());
    const next = QUALITY_CYCLE[(i + 1) % QUALITY_CYCLE.length];
    if (game && game.res && game.res.setMode) game.res.setMode(next);
    else setQualityMode(next);
    try {
        track('set', {
            k: 'quality',
            v: next
        });
    } catch (e) {}
}

const rowLabels = () => rows().map((id) => LABEL[id]());

function openLangs() {
    state.mode = 'lang';
    const i = LANGS.findIndex((l) => l.code === currentLang());
    state.lsel = i >= 0 ? i : 0;
}



const PEOPLE_MAX = 3;


function friendPeople(game) {
    const live = matchPeople(game);
    if (live.length) return {
        head: t('IN THIS MATCH'),
        list: live.slice(0, PEOPLE_MAX)
    };
    const me = social.pid;
    const recent = recentPlayers()
        .filter((r) => r.pid !== me && !social.fr.has(r.pid) && !social.bl.has(r.pid))
        .slice(0, PEOPLE_MAX)
        .map((r) => ({
            pid: r.pid,
            n: r.n || '',
            av: r.av || '',
            c: r.c | 0
        }));
    return {
        head: t('RECENT PLAYERS'),
        list: recent
    };
}

const LINK_OK_S = 2.5;


function friendItems(game) {
    const ppl = friendPeople(game);
    const items = ppl.list.map((p) => ({
        k: 'person',
        p
    }));
    if (partiesOn()) items.push({
        k: 'link'
    });
    for (const row of optRows()) items.push({
        k: 'opt',
        row
    });

    if (!isTouch()) items.push({
        k: 'back'
    });
    return {
        head: ppl.head,
        items,
        people: ppl.list.length
    };
}

const linkOk = () => state.t - state.linkAt < LINK_OK_S;

function friendLabel(it) {
    switch (it.k) {
        case 'link':
            return linkOk() ? '✓ ' + t('LINK COPIED') : t('INVITE A FRIEND');
        case 'opt':
            return it.row.label;
        default:
            return t('BACK');
    }
}


function runFriendItem(game, it) {
    switch (it.k) {
        case 'person':
            pressChip(it.p.pid, it.p, 'settings');
            return false;
        case 'link':
            copyPartyLink('settings').then((ok) => {
                if (ok) state.linkAt = state.t;
            });
            return false;
        case 'opt':

            if (!it.row.hold) toggleOpt(it.row.key, 'settings');
            return false;
        default:
            return true;
    }
}


function friendLayout(people) {
    const cmp = uiCompact();
    const ph = cmp ? 52 : 64;
    const oh = cmp ? 52 : 62;
    const rule = 12;
    const headY = TOP - (cmp ? 52 : 64);
    const peopleTop = headY + (cmp ? 14 : 18);
    const shown = Math.max(1, people);
    const actTop = peopleTop + shown * ph + (cmp ? 12 : 22);
    const rh = Math.min(cmp ? 70 : 84, Math.floor((HINT_Y - 12 - actTop - 4 * oh - rule) / 2));
    return {
        ph,
        oh,
        rule,
        headY,
        peopleTop,
        actTop,
        rh
    };
}

function updateFriends(game, dy, confirm, back, held) {
    if (!friendsUp()) {
        state.mode = 'list';
        state.sel = 0;
        return;
    }
    const {
        items
    } = friendItems(game);
    const n = items.length;
    const dt = Math.min(0.1, Math.max(0, (game.time && game.time.realDt) || 0));
    if (back) {
        holdForget(false, 1);
        state.mode = 'list';
        state.sel = rowOf('friends');
        return;
    }
    if (dy) state.fsel = (((state.fsel + dy) % n) + n) % n;
    state.fsel = Math.max(0, Math.min(n - 1, state.fsel));
    const fi = items.findIndex((it) => it.k === 'opt' && it.row.hold);
    const hov = hoverMovedIdx(game, 'setfr');
    if (hov >= 0 && hov < n) state.fsel = hov;
    if (fi >= 0 && hoverMovedIdx(game, 'setfrhold') === 0) state.fsel = fi;
    const click = clickIdx(game, 'setfr');
    if (click >= 0 && click < n) {
        state.fsel = click;
        confirm = true;
    }
    if (fi >= 0 && clickIdx(game, 'setfrhold') === 0) {
        state.fsel = fi;
        confirm = false;
    }

    const ptr = game.input && game.input.pointer;
    const holding = fi >= 0 && (!!(ptr && ptr.seen && ptr.down && hoverIdx(game, 'setfrhold') === 0) || (state.fsel === fi && !!held));
    if (holdForget(holding, dt)) {
        state.mode = 'list';
        state.sel = rowOf('friends');
        return;
    }
    if (confirm && items[state.fsel]) {
        const it = items[state.fsel];

        if (it.k !== 'opt') {
            try {
                track('set', {
                    k: 'friends',
                    v: it.k
                });
            } catch (e) {}
        }
        if (runFriendItem(game, it)) {
            state.mode = 'list';
            state.sel = rowOf('friends');
        }
    }
}

function renderFriends(game, ctx, tt) {
    screenFrame(ctx, t('FRIENDS'), tt);
    const {
        head,
        items,
        people
    } = friendItems(game);
    const L = friendLayout(people);
    const x0 = W / 2 - 420,
        x1 = W / 2 + 420;
    const cmp = uiCompact();

    ctx.fillStyle = INK_FAINT;
    ctx.font = font(400, cmp ? 14 : 15);
    tracked(ctx, head, x0 + 4, L.headY, 5, 'left');
    if (!people) {
        ctx.fillStyle = INK_DIM;
        ctx.font = font(300, cmp ? 18 : 20);
        const note = t('PLAYERS YOU MEET SHOW UP HERE');
        fitFont(ctx, note, x1 - x0 - 40, 3);
        tracked(ctx, note, W / 2, L.peopleTop + L.ph / 2 + 7, 3, 'center');
    }
    for (let i = 0; i < people; i++) {
        const it = items[i];
        const y = L.peopleTop + i * L.ph;
        const on = i === state.fsel && !isTouch();
        addHit('setfr', i, x0, y + 3, x1 - x0, L.ph - 6);
        if (on) {
            ctx.fillStyle = ACCENT_SOFT;
            ctx.fillRect(x0, y + 3, x1 - x0, L.ph - 6);
            ctx.fillStyle = ACCENT_LINE;
            ctx.fillRect(x0, y + 3, 3, L.ph - 6);
        }
        const R = cmp ? 17 : 20,
            cy = y + L.ph / 2;
        drawUserPic(ctx, it.p.av || '', x0 + 22 + R, cy, R, colourCss(it.p.c | 0));
        const chipH = cmp ? 32 : 36;
        const used = drawFriendChip(ctx, game, it.p.pid, it.p, x1 - 16, cy - chipH / 2, {
            h: chipH,
            px: cmp ? 14 : 15,
            align: 'right',
            src: 'settings'
        });
        ctx.fillStyle = on ? INK : INK_DIM;
        ctx.font = font(on ? 400 : 300, cmp ? 22 : 24);
        const name = String(it.p.n || t('PLAYER')).toUpperCase();
        const nx = x0 + 22 + 2 * R + 16;
        fitFont(ctx, name, Math.max(60, x1 - 16 - used - 20 - nx), 3);
        tracked(ctx, name, nx, cy + 8, 3, 'left');
        hairline(ctx, x0, x1, y + L.ph - 1);
    }

    hairline(ctx, x0, x1, L.actTop - 6);
    let y0 = L.actTop;
    for (let i = people; i < items.length; i++) {
        const it = items[i];
        const on = i === state.fsel && !isTouch();
        if (it.k === 'opt') {
            const hold = !!it.row.hold;
            if (hold) {

                hairline(ctx, x0 + 16, x1 - 16, y0 + L.rule / 2 - 1, 'rgba(200,200,210,0.16)');
                y0 += L.rule;
            }
            if (hold) addHit('setfrhold', 0, x0, y0 + 2, x1 - x0, L.oh - 4);
            else addHit('setfr', i, x0, y0 + 2, x1 - x0, L.oh - 4);
            if (on && !hold) {
                ctx.fillStyle = ACCENT_SOFT;
                ctx.fillRect(x0, y0 + 2, x1 - x0, L.oh - 4);
                ctx.fillStyle = ACCENT_LINE;
                ctx.fillRect(x0, y0 + 2, 3, L.oh - 4);
            }
            drawOptRow(ctx, game, it.row, x0, y0, x1 - x0, L.oh, {
                hot: on && hold,
                px: cmp ? 18 : 20,
                subPx: cmp ? 12 : 13,
                swW: 52,
                swH: 28,
                pad: 18,
            });
            y0 += L.oh;
            continue;
        }

        const y = y0 + Math.round(L.rh * 0.476);
        const bt = bandTop(y, L.rh);
        addHit('setfr', i, x0, bt, x1 - x0, L.rh - 8);
        if (on) {
            ctx.fillStyle = ACCENT_SOFT;
            ctx.fillRect(x0, bt, x1 - x0, L.rh - 8);
            ctx.fillStyle = ACCENT_LINE;
            ctx.fillRect(x0, bt, 3, L.rh - 8);
        }
        const label = friendLabel(it);
        const ok = it.k === 'link' && linkOk();
        ctx.fillStyle = ok ? '#43d675' : it.k === 'link' ? (on ? '#bff7f3' : ACCENT) : on ? INK : INK_DIM;
        ctx.font = font(on ? 300 : 200, rowPx(L.rh));
        fitFont(ctx, label, x1 - x0 - 40, 7);
        tracked(ctx, label, W / 2, y, 7, 'center');
        hairline(ctx, x0, x1, bt + L.rh - 8);
        y0 += L.rh;
    }
    footer(ctx, tt);
}


export function _friendsPage(game) {
    const {
        head,
        items
    } = friendItems(game);
    return {
        head,
        sel: state.fsel,
        items: items.map((it) => (it.k === 'person' ? {
                k: 'person',
                pid: it.p.pid,
                rel: relOf(it.p.pid)
            } :
            it.k === 'opt' ? {
                k: it.row.key,
                label: it.row.label,
                on: !!it.row.on,
                hold: !!it.row.hold
            } :
            {
                k: it.k,
                label: friendLabel(it)
            })),
    };
}

export const settingsScreen = {

    mode() {
        return state.mode;
    },

    enter(game) {
        fit(game);
        state.mode = 'list';
        state.direct = false;
        state.sel = 0;
        state.prevUp.length = 0;
        state.prevDown.length = 0;
    },


    enterLanguage(game) {
        this.enter(game);
        state.direct = true;
        openLangs();
    },

    update(game, inputs) {
        fit(game);
        const P = (game.input && game.input.players) || [];
        const ins = (inputs && inputs.length ? inputs : [P[0]]).filter(Boolean);
        state.t += (game.time && game.time.realDt) || 0;

        let dx = 0,
            dy = 0,
            confirm = false,
            held = false;
        ins.forEach((s, i) => {
            const my = s.moveY || 0;
            const up = my < -0.5,
                down = my > 0.5;
            if (up && !state.prevUp[i]) dy -= 1;
            if (down && !state.prevDown[i]) dy += 1;
            state.prevUp[i] = up;
            state.prevDown[i] = down;
            if (s.leftPressed) dx -= 1;
            if (s.rightPressed) dx += 1;
            if (s.confirmPressed) confirm = true;
            if (s.confirmHeld) held = true;
        });

        if (state.mode === 'controls') {
            let out = null;
            try {
                out = controlsScreen.update(game, ins);
            } catch (e) {
                out = 'back';
            }
            if (out === 'back') {
                state.mode = 'list';
                state.sel = rowOf('controls');
            }
            return null;
        }
        const typed = (game.input && game.input.typedFrame) || [];
        const back = typed.includes('Backspace') || clickIdx(game, 'settingsback') === 0;

        if (state.mode === 'lang') {
            const n = LANGS.length;
            if (back) {
                if (state.direct) return 'back-lang';
                state.mode = 'list';
                return null;
            }
            if (dx) state.lsel = (state.lsel + dx + n) % n;
            if (dy) state.lsel = Math.max(0, Math.min(n - 1, state.lsel + dy * COLS));
            const hov = hoverMovedIdx(game, 'langpick');
            if (hov >= 0) state.lsel = hov;
            const click = clickIdx(game, 'langpick');
            if (click >= 0) {
                state.lsel = click;
                confirm = true;
            }
            if (confirm) {
                try {
                    track('set', {
                        k: 'lang',
                        v: LANGS[state.lsel].code,
                        was: currentLang()
                    });
                } catch (e) {}
                setLang(LANGS[state.lsel].code, true).catch(() => {});
                if (state.direct) return 'back-lang';
                state.mode = 'list';
                state.sel = rowOf('lang');
            }
            return null;
        }

        if (state.mode === 'friends') {
            updateFriends(game, dy || dx, confirm, back, held);
            return null;
        }


        if (state.mode === 'privacy') {
            if (back || confirm || clickIdx(game, 'privacyback') === 0) {
                state.mode = 'list';
                state.sel = rowOf('privacy');
            }
            return null;
        }

        if (back) return 'back';
        const ids = rows();
        const n = ids.length;
        const step = dx + dy;
        if (step) state.sel = (((state.sel + step) % n) + n) % n;
        const hov = hoverMovedIdx(game, 'settings');
        if (hov >= 0) state.sel = hov;
        const click = clickIdx(game, 'settings');
        if (click >= 0) {
            state.sel = click;
            confirm = true;
        }
        if (confirm) {
            const id = ids[state.sel];
            if (id === 'sound') {
                try {
                    toggleSound(game);
                    track('set', {
                        k: 'sound',
                        v: soundOn() ? 'on' : 'off'
                    });
                } catch (e) {}
            } else if (id === 'chat') {
                if (!chatDisabledBySdk()) {
                    toggleChatSetting();
                    try {
                        track('set', {
                            k: 'chat',
                            v: chatOn() ? 'on' : 'off'
                        });
                    } catch (e) {}
                }
            } else if (id === 'lang') openLangs();
            else if (id === 'quality') {
                try {
                    cycleQuality(game);
                } catch (e) {}
            } else if (id === 'arena') {
                setArena(!arenaOn());
                try {
                    track('arena', {
                        a: arenaOn() ? 'on' : 'off',
                        src: 'settings',
                        fps: Math.round((game && game.res && game.res.fps) || 0)
                    });
                } catch (e) {}
            } else if (id === 'friends') {
                state.mode = 'friends';
                state.fsel = 0;
                state.linkAt = -9;
                try {
                    track('set', {
                        k: 'friends',
                        v: 'open'
                    });
                } catch (e) {}
            } else if (id === 'controls') {
                state.mode = 'controls';
                controlsScreen.enter(game);
            } else if (id === 'privacy') state.mode = 'privacy';
            else return 'back';
        }
        return null;
    },

    render(game, ctx) {
        fit(game);
        const tt = state.t;
        if (state.mode === 'lang') {
            renderLangs(ctx, tt);
            return;
        }
        if (state.mode === 'controls') {
            controlsScreen.render(game, ctx);
            return;
        }
        if (state.mode === 'privacy') {
            drawPrivacy(game, ctx, W, H, tt);
            return;
        }
        if (state.mode === 'friends') {
            renderFriends(game, ctx, tt);
            return;
        }

        screenFrame(ctx, t('SETTINGS'), tt);
        const x0 = W / 2 - 420,
            x1 = W / 2 + 420;
        hairline(ctx, x0, x1, TOP - 30);
        const labels = rowLabels();
        for (let i = 0; i < labels.length; i++) {
            const y = TOP + i * ROW_H;
            const on = i === state.sel && !isTouch();
            const bt = bandTop(y, ROW_H);
            addHit('settings', i, x0, bt, x1 - x0, ROW_H - 8);
            if (on) {
                ctx.fillStyle = ACCENT_SOFT;
                ctx.fillRect(x0, bt, x1 - x0, ROW_H - 8);
                ctx.fillStyle = ACCENT_LINE;
                ctx.fillRect(x0, bt, 3, ROW_H - 8);
            }
            ctx.fillStyle = on ? INK : INK_DIM;
            ctx.font = font(on ? 300 : 200, rowPx(ROW_H));
            fitFont(ctx, labels[i], x1 - x0 - 40, 7);
            tracked(ctx, labels[i], W / 2, y, 7, 'center');
            hairline(ctx, x0, x1, bt + ROW_H - 8);
        }
        footer(ctx, tt);
    },
};

function renderLangs(ctx, tt) {
    screenFrame(ctx, t('LANGUAGE'), tt);
    const cellW = Math.min(360, (W - 120) / COLS);
    const x0 = W / 2 - (cellW * COLS) / 2;
    const cur = currentLang();
    for (let i = 0; i < LANGS.length; i++) {
        const c = i % COLS,
            r = Math.floor(i / COLS);
        const x = x0 + c * cellW,
            y = GRID_TOP + r * CELL_H;



        const on = i === state.lsel && !isTouch();

        const bt = y - Math.round(CELL_H / 2),
            bh = Math.round(CELL_H * 0.77);
        addHit('langpick', i, x + 6, bt, cellW - 12, bh);
        if (on) {
            ctx.fillStyle = ACCENT_SOFT;
            ctx.fillRect(x + 6, bt, cellW - 12, bh);
            ctx.fillStyle = ACCENT_LINE;
            ctx.fillRect(x + 6, bt, 3, bh);
        }
        const isCur = LANGS[i].code === cur;
        ctx.fillStyle = isCur ? ACCENT : on ? INK : INK_DIM;
        ctx.font = font(on || isCur ? 300 : 200, 26);
        fitFont(ctx, LANGS[i].name, cellW - 24, 4);
        tracked(ctx, LANGS[i].name, x + cellW / 2, y, 4, 'center');
    }
    footer(ctx, tt);
}

function footer(ctx, tt) {
    if (isTouch()) {
        drawItems(ctx, W, HINT_Y, [t('BACK')], -1, tt, 'settingsback');
    } else {
        hint(ctx, W, HINT_Y, hintFor('chooseBack'), tt);
    }
}
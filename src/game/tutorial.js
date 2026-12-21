/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */









































import {
    loadMapDef
} from './maps.js';
import {
    isTouch
} from './device.js';
import {
    markTutorialDone,
    setTutHow,
    tutBeat,
    setTutBeat,
    tutStarts,
    noteTutStart,
    tutorialDone,
} from './progress.js';
import {
    markStarterPending,
    closeStarter
} from './starterpacks.js';
import {
    startGameplay,
    stopGameplay,
    holdGameplay,
    releaseGameplay
} from './gameplay.js';
import {
    createVoice
} from './voice.js';
import {
    clearWasted
} from './wasted.js';
import {
    clickIdx,
    consumeClick,
    hoverIdx,
    hoverMovedIdx
} from './pointer.js';
import {
    renderCoach
} from './tutorial/coach.js';
import {
    LANGS,
    currentLang,
    setLang
} from '../i18n.js';
import {
    track,
    setTrackContext
} from '../analytics.js';
import {
    arenaFor
} from './tutorial/arena.js';
import {
    tutMap
} from './splits.js';
import {
    enterRange,
    updateRange,
    wireRange,
    lockFight,
    tutProps,
    tutEnd,
    RANGE_LINES,
} from './tutorial/range.js';
import {
    tutPerf
} from '../telemetry.js';

export {
    renderCoach
};


const GIVE_UP_AFTER = 3;


const PACK_WAIT = 6;

const inputOf = (g) => (g && g.input && g.input.players && g.input.players[0]) || null;

function safeTouch() {
    try {
        return isTouch();
    } catch (e) {
        return false;
    }
}



function makeCoach(game) {
    return {
        t: 0,
        overlay: true,
        touch: safeTouch(),
        run: 0,


        beat: '',
        bt: 0,
        E: 0,
        eTotal: 0,
        started: false,
        lastIn: -99,
        greeted: false,
        pressed: false,
        welcomed: false,
        dots: 0,
        help: 0,
        demo: null,
        cone: 0,
        obj: '',
        why: '',
        whyT: 0,
        flash: null,
        modal: null,
        langStart: false,
        loading: false,
        loadT: 0,
        pickArm: false,
        pickSlot: 0,
        pickNoted: false,
        autoPick: false,
        picks: [],
        shots: 0,
        hits: 0,
        kills: 0,
        w2Kills: 0,
        w2Max: 0,
        combo: 0,
        timer: 0,
        fire: {
            presses: [],
            lastShotT: -9,
            heldSinceShot: false,
            heldT: 0
        },
        respawnAt: null,
        done: false,
        choice: null,
        q: {
            state: 'off',
            t: 0,
            home: null
        },
        aimTarget: null,


        caption: null,
        skipHot: false,
        chipHot: false,
        langK: 0,
        langSel: Math.max(0, LANGS.findIndex((l) => l.code === currentLang())),
        langPrev: {
            up: false,
            down: false
        },
        exit: null,
        offs: [],
        props: {
            t: 0,
            rings: null,
            pulse: false,
            chevrons: 0,
            lw: 3
        },


        voice: game.vo || (game.vo = createVoice(game)),
    };
}








export function startTutorial(game, opts = {}) {
    if (game.tutorial) return game.tutorial;
    const fresh = !!opts.fresh;
    let runs = 0,
        from = 'A';
    try {
        runs = fresh ? 0 : tutStarts();
        from = !fresh && tutBeat() === 'P1' ? 'P1' : 'A';
    } catch (e) {
        runs = 0;
        from = 'A';
    }
    const firstRun = (() => {
        try {
            return !tutorialDone();
        } catch (e) {
            return false;
        }
    })();
    if (runs >= GIVE_UP_AFTER) {

        if (firstRun) {
            try {
                markStarterPending([]);
            } catch (e) {}
        }
        try {
            markTutorialDone();
            setTutHow('auto');
        } catch (e) {}
        track('tut_start', {
            tv: 'range2',
            resume: 2,
            run: runs,
            tmap: (() => {
                try {
                    return tutMap();
                } catch (e) {
                    return 'galleon';
                }
            })()
        });
        return null;
    }

    const co = makeCoach(game);


    try {
        co.voice.stop();
    } catch (e) {}
    try {
        clearWasted(game);
    } catch (e) {}
    co.run = runs;


    co.arena = arenaFor(opts.map || (() => {
        try {
            return tutMap();
        } catch (e) {
            return 'galleon';
        }
    })());
    co.noClimb = !!opts.noClimb;
    co.firstRun = firstRun;
    game.tutorial = co;

    co.onFirstInput = () => {
        try {
            noteTutStart();
        } catch (e) {}
    };

    co.onLeave = () => {
        if (!co.exit) leave(game, co);
    };
    enterArena(game, co);
    wireRange(game, co);
    enterRange(game, co, from);


    loadPack(game, co, currentLang(), false);
    game.pickFlyTo = (pk, i) => (game.tutorial === co && co.trayAt ? co.trayAt(i) : null);
    setTrackContext(() => ({
        tb: co.beat,
        tsecs: Math.round(co.t),
        teng: Math.round(co.eTotal)
    }));
    track('tut_start', tutProps(co, {
        resume: from === 'A' ? 0 : 1,
        fresh
    }));
    return co;
}






export function endTutorial(game, why = 'menu') {
    const co = game.tutorial;
    if (!co) return;
    for (const off of co.offs) {
        try {
            off();
        } catch (e) {}
    }

    try {
        closeStarter(game);
    } catch (e) {}
    game.tutorial = null;
    game.camFocus = null;
    game.uiModal = false;
    game.pickFlyTo = null;
    try {
        setTrackContext(null);
    } catch (e) {}
    if (why !== 'matched') {
        try {
            co.voice.stop();
        } catch (e) {}
    }
    game.versus = null;
    game.pick = null;
    game.autoAim = true;
    if (game.bullets) game.bullets.length = 0;
    for (const p of game.players || [])
        if (p) {
            p.tutGhost = false;
            p._home = null;
        }

    const I = game.input && game.input.players;
    if (I && I.length > 2 && !(game.net && game.net.playing)) I.length = 2;
    stopGameplay(game.match);
}


function enterArena(game, co) {
    const m = game.match;
    game.online = false;
    game.autoAim = false;
    game.mods = null;
    game.pick = null;
    game.versus = null;
    if (game.bullets) game.bullets.length = 0;
    if (game.hooks && game.hooks.resetPlayers) game.hooks.resetPlayers();
    loadMapDef(game, (co.arena || arenaFor('forge')).def);


    if (game.map && game.map.transition) game.map.transition.t = 99;
    if (m) {
        m.state = 'tutorial';
        m.lockT = 0.2;
        startGameplay(m);
    }
    game.state = 'tutorial';
}








export function updateCoach(game) {
    const co = game && game.tutorial;
    if (!co) return null;
    if (co.exit) return co.exit;
    const rdt = (game.time && game.time.realDt) || 0;
    co.t += rdt;
    co.props.t = co.t;

    co.caption = co.voice.caption;
    if (co.flash) {
        co.flash.t += rdt;
        if (co.flash.t > (co.flash.dur || 1.2)) co.flash = null;
    }


    if (wantsOut(game, co)) {
        leave(game, co);
        return co.exit;
    }

    co.langK += ((co.modal === 'lang' ? 1 : 0) - co.langK) * Math.min(1, rdt * 12);

    if (co.modal === 'lang') updateLangPick(game, co);
    else if (co.modal !== 'pick' && clickIdx(game, 'tutchip') >= 0) {
        consumeClick(game);
        openLang(game, co);
    } else co.chipHot = hoverIdx(game, 'tutchip') >= 0;

    updateRange(game, co, rdt);
    return null;
}





export function updateTutorial(game) {
    const co = game && game.tutorial;
    return co ? co.exit : 'menu';
}



function wantsOut(game, co) {
    const inp = inputOf(game);
    if (clickIdx(game, 'tutskip') >= 0) {
        consumeClick(game);
        return true;
    }
    co.skipHot = hoverIdx(game, 'tutskip') >= 0;


    const typed = (game.input && game.input.typedFrame) || [];
    if (typed.includes('Backspace')) {
        if (inp) inp.confirmPressed = false;
        return true;
    }
    return false;
}







function leave(game, co) {
    if (co.done) {


        tutEnd(co, 'leave');
        track('tut_menu', tutProps(co, {
            q: co.q.state,
            qsecs: Math.round(co.q.t)
        }));
        const net = game.net;
        try {
            if (net && net.cancelQuick) net.cancelQuick();
        } catch (e) {}
    } else {

        if (co.firstRun) {
            try {
                markStarterPending([]);
            } catch (e) {}
        }
        try {
            markTutorialDone();
            setTutHow('skip');
            setTutBeat('');
        } catch (e) {}
        track('tut_skip', tutProps(co, tutPerf()));
        track('tutorial_skip', {
            next: ''
        });
    }
    co.exit = 'menu';
    lockFight(inputOf(game));
}







const LANG_COLS = 4;

function openLang(game, co, atStart = false) {
    co.modal = 'lang';
    co.langStart = atStart;
    game.uiModal = true;


    holdGameplay(game.match);
    co.langSel = Math.max(0, LANGS.findIndex((l) => l.code === currentLang()));
    co.langPrev = {
        up: true,
        down: true
    };
    co.langAt = Date.now();
    track('tut_langopen', tutProps(co, {
        start: atStart ? 1 : 0
    }));
}

function closeLang(game, co) {
    co.modal = null;
    game.uiModal = false;
    releaseGameplay(game.match);
}







function updateLangPick(game, co) {
    const inp = inputOf(game);
    const n = LANGS.length;
    let dx = 0,
        dy = 0,
        go = false;
    if (inp) {
        const my = inp.moveY || 0;
        const up = my < -0.5,
            down = my > 0.5;
        if (up && !co.langPrev.up) dy -= 1;
        if (down && !co.langPrev.down) dy += 1;
        co.langPrev.up = up;
        co.langPrev.down = down;
        if (inp.leftPressed) dx -= 1;
        if (inp.rightPressed) dx += 1;
        if (inp.confirmPressed) go = true;
    }
    if (dx) co.langSel = (co.langSel + dx + n) % n;
    if (dy) co.langSel = Math.max(0, Math.min(n - 1, co.langSel + dy * LANG_COLS));
    const hov = hoverMovedIdx(game, 'tutlang');
    if (hov >= 0) co.langSel = hov;
    const click = clickIdx(game, 'tutlang');
    const ptr = game.input && game.input.pointer;
    if (click >= 0) {
        co.langSel = click;
        go = true;
    } else if (ptr && ptr.clicked && !co.langStart) {
        ptr.clicked = false;
        closeLang(game, co);
    }
    lockFight(inp);
    if (inp) inp.confirmPressed = false;
    if (ptr) ptr.clicked = false;
    if (go) pickLang(game, co, LANGS[co.langSel].code);
}

function pickLang(game, co, code) {
    track('tut_lang', tutProps(co, {
        pick: code,
        was: currentLang(),
        start: co.langStart ? 1 : 0,
        s: co.langAt ? Math.round((Date.now() - co.langAt) / 100) / 10 : 0,
    }));
    try {
        if (game.audio) game.audio.sfx('cardSelect');
    } catch (e) {}
    loadPack(game, co, code);
}








function loadPack(game, co, code, persist = true) {
    const t0 = Date.now();
    if (co.modal === 'lang') closeLang(game, co);
    co.langStart = false;
    const done = () => {
        if (game.tutorial !== co) return;
        track('tut_voice', tutProps(co, {
            wait: Math.round((Date.now() - t0) / 100) / 10,
            bg: 1
        }));
    };
    if (code === currentLang() && co.voice.ready(RANGE_LINES)) {
        if (persist) setLang(code, true).catch(() => {});
        done();
        return;
    }
    setLang(code, persist).catch(() => {})
        .then(() => co.voice.load(RANGE_LINES, PACK_WAIT))
        .then(done, done);
}


export {
    renderTutorialUI
}
from './tutorial/coach.js';
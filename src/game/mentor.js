/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



































import {
    mentorDone,
    markMentorDone,
    markMentorStart,
    tutorialDone,
    tutHow
} from './progress.js';
import {
    cardShopOn
} from './unlocks.js';


function meSlot(game) {
    const net = game && game.net;
    const s = net && typeof net.slot === 'number' ? net.slot : 0;
    return s < 0 ? 0 : s;
}


function inMatch(game) {
    const m = game && game.match;
    if (!m) return false;
    if (game.tutorial) return false;
    const s = m.state;
    return !!s && s !== 'menu' && s !== 'ready';
}







function wantsMentor(game) {
    if (!game || game.tutorial || game.mentor) return false;
    if (!game.online) return false;
    if (!tutorialDone() || mentorDone()) return false;
    let how = '';
    try {
        how = tutHow();
    } catch (e) {
        how = '';
    }
    if (how !== 'done') return false;
    return inMatch(game);
}


const LINES_USED = [
    'm1intro', 'm1intro2', 'm1cards', 'm1killWin', 'm1killLoss', 'm1pointWin', 'm1pointLoss',
    'm1matchPt', 'm1theirPt', 'm1endWin', 'm1endLoss',
];

export function startMentor(game) {
    const m = game.match;
    game.mentor = {
        me: meSlot(game),
        t: 0,



        state: null,
        points: (m.points || []).slice(),


        picker: -2,
        did: {
            cards: false,
            kill: false,
            point: false,
            mine: false,
            theirs: false,
            end: false
        },
        cardsPending: false,
    };
    markMentorStart();
    const vo = game.vo;
    if (vo) {
        vo.preload(...LINES_USED, outLine());


        const pts = m.points || [];
        if (!pts.some((p) => (p | 0) > 0) && m.state !== 'matchEnd') vo.say('m1intro', 'm1intro2');
    }
    return game.mentor;
}

export function endMentor(game) {
    if (!game || !game.mentor) return;
    game.mentor = null;
    if (game.vo) game.vo.stop();
}


function pointsMoved(mn, points) {
    const a = mn.points;
    for (let i = 0; i < Math.max(a.length, points.length); i++) {
        if ((a[i] | 0) !== (points[i] | 0)) return true;
    }
    return false;
}

function onRoundEnd(game, mn, m, vo) {
    const me = mn.me;
    const points = (m.points || []).slice();

    if (pointsMoved(mn, points)) {
        const won = (points[me] | 0) > (mn.points[me] | 0);
        const ptw = m.pointsToWin | 0;
        let best = 0;
        for (let i = 0; i < points.length; i++)
            if (i !== me) best = Math.max(best, points[i] | 0);
        if (!mn.did.point) {


            mn.did.point = true;
            vo.say(won ? 'm1pointWin' : 'm1pointLoss');
        } else if (ptw > 1 && won && (points[me] | 0) === ptw - 1 && !mn.did.mine) {
            mn.did.mine = true;
            vo.say('m1matchPt');
        } else if (ptw > 1 && !won && best === ptw - 1 && !mn.did.theirs) {
            mn.did.theirs = true;
            vo.say('m1theirPt');
        }
    } else if (!mn.did.kill) {


        mn.did.kill = true;
        vo.say(m.lastKillWinner === me ? 'm1killWin' : 'm1killLoss');
    }

    mn.points = points;
}

export function updateMentor(game) {
    if (!game) return;
    if (!game.mentor) {
        if (!wantsMentor(game)) return;
        startMentor(game);


    }

    const mn = game.mentor;
    const m = game.match;




    if (!m || !inMatch(game)) {
        endMentor(game);
        return;
    }

    mn.t += (game.time && game.time.realDt) || 0;
    const vo = game.vo;
    if (!vo) return;






    const picker = m.pa ? (game.pick && game.pick.pa ? game.pick.player : -1) : m.picker;
    if (m.state === 'cardPick' && picker !== mn.picker) {
        mn.picker = picker;
        if (!mn.did.cards && picker === mn.me) {
            mn.did.cards = true;
            mn.cardsPending = true;


            const later = vo.pending('m1intro2') && !(vo.caption && vo.caption.id === 'm1intro2');
            if (later) vo.drop('m1intro2');
            vo.queueLine('m1cards');
            if (later) vo.queueLine('m1intro2');
        }
    }

    const state = m.state;
    if (state === mn.state) return;
    const prev = mn.state;
    mn.state = state;




    const arriving = prev === null;

    if (state === 'cardPick') return;



    if (prev === 'cardPick' && mn.cardsPending) {
        mn.cardsPending = false;
        if (vo.pending('m1cards') && (!vo.caption || vo.caption.id !== 'm1cards')) vo.drop('m1cards');
    }

    if (state === 'roundEnd') {
        if (arriving) mn.points = (m.points || []).slice();
        else onRoundEnd(game, mn, m, vo);
        return;
    }


    if (state === 'matchEnd' && !mn.did.end && !arriving) {
        mn.did.end = true;
        markMentorDone();


        vo.say(m.winner === mn.me ? 'm1endWin' : 'm1endLoss', outLine());
    }
}





function outLine() {
    try {
        return cardShopOn() ? 'm1endShop' : 'm1endOut';
    } catch (e) {
        return 'm1endOut';
    }
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












import {
    CARDS
} from '../combat/cards.js';
import {
    saveGet,
    saveSet
} from '../save.js';
import {
    dailyAdd,
    pushDailyToast
} from './dailies.js';
import {
    countDay,
    rewardText
} from './dailygift.js';
import {
    weeklyAdd
} from './weeklies.js';
import {
    isLtm
} from './ltm.js';
import {
    awardMatch,
    getRankedProgress,
    godMode
} from './progression.js';
import {
    opponentElo
} from './versus.js';
import {
    creditMatch,
    cardShopOn
} from './unlocks.js';
import {
    nextMatchPack,
    openStoredPack,
    clearMatchPacks
} from './cardshop.js';
import {
    openPack
} from './cardpack.js';
import {
    t
} from '../i18n.js';
import {
    track,
    amend
} from '../analytics.js';
import {
    feedbackBusy,
    closeFeedback
} from './feedback.js';
import {
    closeNews
} from './news.js';
import {
    closeHub
} from './later.js';
import {
    closeLeavePopup
} from './leaving.js';
import {
    closeSrvDown
} from './srvdown.js';

const KEY = 'br_stats';








const GOD_MATCHES = 5;

function blank() {
    return {
        wins: 0,
        losses: 0,
        matches: 0,
        kills: 0,
        deaths: 0,
        roundsWon: 0,
        streak: 0,
        bestStreak: 0,
        picks: {},
    };
}

let cache = null;

const num = (v) => (typeof v === 'number' && isFinite(v) && v >= 0 ? Math.floor(v) : 0);


export function loadStats() {
    if (cache) return cache;
    const s = blank();
    try {
        const raw = saveGet(KEY);
        if (raw) {
            const o = JSON.parse(raw);
            if (o && typeof o === 'object') {
                for (const k of Object.keys(s))
                    if (k !== 'picks') s[k] = num(o[k]);
                if (o.picks && typeof o.picks === 'object') {
                    for (const id of Object.keys(o.picks)) {
                        const n = num(o.picks[id]);
                        if (n > 0 && id.length <= 64) s.picks[id] = n;
                    }
                }
            }
        }
    } catch (e) {}
    if (godMode()) s.matches = Math.max(s.matches, GOD_MATCHES);
    cache = s;
    return s;
}

function save() {
    if (godMode()) return;
    try {
        saveSet(KEY, JSON.stringify(cache));
    } catch (e) {}
}



export function reloadStats() {
    cache = null;
    return loadStats();
}

export function resetStats() {
    cache = blank();
    save();
    return cache;
}



export function recordKill() {
    loadStats().kills++;
    save();
    dailyAdd('kills');
}
export function recordDeath() {
    loadStats().deaths++;
    save();
}
export function recordRoundWon(n = 1) {
    loadStats().roundsWon += n;
    save();
    dailyAdd('rounds', n);
}
export function recordPick(cardId) {
    if (typeof cardId !== 'string' || !cardId) return;
    const s = loadStats();
    s.picks[cardId] = (s.picks[cardId] || 0) + 1;
    save();
    dailyAdd('picks');
}




function openMatchPack(game) {
    const tier = nextMatchPack();
    if (!tier) return false;
    const res = openStoredPack(tier);
    if (!res || !res.ok) return false;
    openPack(game, res.card, {
        tier,
        track: false,
        title: t('DAILY CHALLENGE REWARD'),
        info: {
            dupe: res.dupe,
            copies: res.copies,
            owned: res.owned,
            total: res.total,
            sell: res.sell
        },
    });
    return true;
}

export function recordMatch(won) {
    const s = loadStats();
    s.matches++;
    dailyAdd('matches');
    if (won) dailyAdd('wins');

    try {
        const day = countDay('match');
        if (day) {
            pushDailyToast(day.n > 1 ? t('{n} DAY STREAK!', {
                    n: day.n
                }) : t('DAILY STREAK STARTED'),
                day.saved ? t('STREAK SAVER USED: YOU MISSED A DAY') : t('LOGIN STREAK'), day.reward.pack || '',
                t('{reward} TO CLAIM ON THE HOME SCREEN', {
                    reward: rewardText(day.reward, t)
                }));
        }
    } catch (e) {}
    if (won) {
        s.wins++;
        s.streak++;
        if (s.streak > s.bestStreak) s.bestStreak = s.streak;
    } else {
        s.losses++;
        s.streak = 0;
    }
    save();
}




export function winRate(s = loadStats()) {
    return s.matches > 0 ? s.wins / s.matches : 0;
}


export function kdRatio(s = loadStats()) {
    return s.deaths > 0 ? s.kills / s.deaths : s.kills;
}


export function favouriteCard(s = loadStats()) {
    let best = null,
        bestN = 0;
    for (const id of Object.keys(s.picks)) {
        const n = s.picks[id];
        if (n > bestN) {
            best = id;
            bestN = n;
        }
    }
    if (!best) return null;
    const def = CARDS.find((c) => c.id === best);
    return {
        id: best,
        name: (def && def.name) || best,
        count: bestN
    };
}



function localIndex(game) {
    const net = game.net;
    if (game.online && net && typeof net.slot === 'number') return net.slot;
    return 0;
}

function teamOf(game, slot) {
    const net = game.net;
    const mem = net && Array.isArray(net.members) ?
        net.members.find((x) => (x.slot | 0) === slot) : null;
    if (mem) return mem.team | 0;
    const p = (game.players || [])[slot];
    return p ? (p.team | 0) : 0;
}


function localWon(game, m, me) {
    if (typeof m.winner !== 'number' || m.winner < 0) return false;
    if (m.winner === me) return true;
    if (m.meta && m.meta.mode === 'teams') return teamOf(game, m.winner) === teamOf(game, me);
    return false;
}






export function trackStats(game) {
    if (!game) return;
    let tr = game._statsTrack;
    if (!tr) {
        tr = game._statsTrack = {
            prevState: null,
            points: 0,
            player: null,
            cards: 0,
            deadThisRound: new Set(),
            matchCounted: false,
            matchKills: 0,
            matchPoints: 0,
        };
        if (game.events && typeof game.events.on === 'function') {
            game.events.on('kill', (e) => onKill(game, tr, e));

            game.events.on('parry', (e) => {
                if (!countsForDailies(game) || !e || !e.player) return;
                if (e.player.index === localIndex(game)) dailyAdd('parries');
            });
            game.events.on('hit', (e) => {
                if (!countsForDailies(game) || !e || !e.attacker || !e.target) return;
                const me = localIndex(game);
                if (e.attacker.index !== me || e.target.index === me) return;
                dailyAdd('hits');
                if (e.damage > 0) dailyAdd('damage', e.damage);
            });
        }
    }

    const m = game.match;
    const state = game.state || (m && m.state) || 'menu';
    const me = localIndex(game);

    const inMatch = state !== 'menu' && state !== 'tutorial';

    if (state !== tr.prevState) {
        const prev = tr.prevState;
        tr.prevState = state;
        if (state === 'fighting' && prev !== 'paused') tr.deadThisRound.clear();

        if (state === 'fighting') {
            try {
                if (feedbackBusy()) closeFeedback();
            } catch (e) {}
        }




        const hubGone = state === 'fighting' || ((prev === null || prev === 'menu') && inMatch);
        if (hubGone) {
            try {
                closeNews();
            } catch (e) {}
            try {
                closeHub();
            } catch (e) {}
        }
        if (hubGone) {
            try {
                closeLeavePopup();
            } catch (e) {}
        }
        if (hubGone) {
            try {
                closeSrvDown();
            } catch (e) {}
        }

        if ((prev === null || prev === 'menu') && state !== 'menu' && m && Array.isArray(m.points)) {
            try {
                clearMatchPacks();
            } catch (e) {}
            tr.points = m.points[me] | 0;
            tr.matchKills = 0;
            tr.matchPoints = tr.points;
        }
        if (state === 'menu') {
            tr.matchCounted = false;
            tr.points = 0;
            tr.player = null;
        }
        if (state === 'matchEnd' && m && !tr.matchCounted) {
            tr.matchCounted = true;
            const won = localWon(game, m, me);
            recordMatch(won);


            if (isLtm(m.ltm)) {
                try {
                    weeklyAdd('ltm');
                } catch (e) {}
            }

            try {
                const summary = matchSummary(game, m, me, won, tr);
                const a = awardMatch(summary);

                try {
                    amend('match_end', {
                        coin: a.coinsGained | 0,
                        bal: a.coinsAfter | 0
                    });
                } catch (e) {}
                game.award = {
                    a,
                    s: summary,
                    t: 0,
                    pack: null
                };



                try {
                    const got = creditMatch(a.xpGained);
                    if (got && got.card) {
                        game.award.pack = got.card;
                        track('unlock', {
                            card: got.card.id,
                            rarity: got.card.rarity || '',
                            n: got.n
                        });
                    }
                } catch (e) {}


                if (cardShopOn()) game.award.nextPack = openMatchPack;
            } catch (e) {
                game.award = null;
            }
        }
        if (state !== 'matchEnd' && prev === 'matchEnd') {
            tr.matchCounted = false;

            tr.matchKills = 0;
            tr.matchPoints = m && Array.isArray(m.points) ? (m.points[me] | 0) : 0;
            game.award = null;
            game.pack = null;
            try {
                clearMatchPacks();
            } catch (e) {}
        }
    }
    if (!inMatch || !m) return;


    const pts = Array.isArray(m.points) ? (m.points[me] | 0) : 0;
    if (pts > tr.points) recordRoundWon(pts - tr.points);
    tr.points = pts;


    const p = (game.players || [])[me];
    const cards = p && Array.isArray(p.cards) ? p.cards : null;
    if (!cards) {
        tr.player = null;
        return;
    }
    if (p !== tr.player) {

        tr.player = p;
        tr.cards = cards.length;
    }
    if (cards.length > tr.cards) {
        for (let i = tr.cards; i < cards.length; i++) recordPick(cards[i]);
    }
    tr.cards = cards.length;
}


function countsForDailies(game) {
    const state = game.state || (game.match && game.match.state) || 'menu';
    return state !== 'menu' && state !== 'tutorial';
}

function onKill(game, tr, e) {
    if (!e || !e.target) return;
    if (!countsForDailies(game)) return;
    const players = game.players || [];
    const me = localIndex(game);
    const target = e.target;
    const ti = typeof target.index === 'number' ? target.index : players.indexOf(target);
    if (ti < 0 || tr.deadThisRound.has(ti)) return;
    tr.deadThisRound.add(ti);
    const a = e.attacker;
    const ai = a ? (typeof a.index === 'number' ? a.index : players.indexOf(a)) : -1;
    if (ti === me) recordDeath();
    else if (ai === me) {
        recordKill();
        tr.matchKills++;

        try {
            const p = players[me];
            weeklyAdd('gunkills:' + ((p && p.gear && p.gear.g) || 'pistol'));
        } catch (e) {}
    }
}










export function matchSummary(game, m, me, won, tr) {
    const net = game.net;
    const online = !!(game.online && net && net.playing);
    const pts = Array.isArray(m.points) ? m.points : [];
    const myPts = pts[me] | 0;

    const roundsWon = m.ltm === 'gungame' ? 0 : Math.max(0, myPts - ((tr && tr.matchPoints) | 0));
    const kills = tr ? tr.matchKills | 0 : 0;
    const results = [];
    let margin = 1;







    if (online && !m.ltm && !(net && net.eased) && !(m.meta && m.meta.ur)) {
        const myElo = getRankedProgress().elo;
        const slots = net.members && net.members.length ? net.members.map((x) => x.slot | 0) : [0, 1];
        const teams = !!(m.meta && m.meta.mode === 'teams');
        const myTeam = teamOf(game, me);
        for (const s of slots) {
            if (s === me) continue;
            if (teams && teamOf(game, s) === myTeam) continue;
            const e = opponentElo(game, s);
            const opp = typeof e === 'number' ? e : myElo;
            let score;
            if (teams || !m.meta) score = won ? 1 : 0;
            else if (m.winner === me) score = 1;
            else if (m.winner === s) score = 0;
            else {
                const op = pts[s] | 0;
                score = myPts > op ? 1 : myPts < op ? 0 : 0.5;
            }
            results.push({
                opp,
                score
            });
        }
        if (results.length === 1) {
            let oppPts = 0;
            for (const s of slots)
                if (s !== me && (!teams || teamOf(game, s) !== myTeam)) oppPts = Math.max(oppPts, pts[s] | 0);
            margin = Math.max(1, Math.abs(myPts - oppPts));
        }
    }
    let best = 0;
    const slots2 = online && net.members && net.members.length ? net.members.map((x) => x.slot | 0) : [0, 1];
    const teams2 = !!(m.meta && m.meta.mode === 'teams');
    for (const s of slots2) {
        if (s === me || s >= pts.length) continue;
        if (teams2 && teamOf(game, s) === teamOf(game, me)) continue;
        best = Math.max(best, pts[s] | 0);
    }

    const wonBy = won ? Math.min(m.ltm === 'gungame' ? 5 : 99, Math.max(0, myPts - best)) : 0;

    const quit = m.rageQuit && m.winner === me ? m.rageQuit.reason || 'left' : null;
    return {
        online,
        won,
        roundsWon,
        kills,
        margin,
        wonBy,
        results,
        myPts,
        quit
    };
}

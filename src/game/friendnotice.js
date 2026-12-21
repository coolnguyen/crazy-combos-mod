/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















































import {
    social,
    inviteFriend,
    inviteHere,
    partiesOn,
    acceptFriend,
    acceptInvite,
    declineInvite
} from '../social.js';
import {
    addHit,
    hoverIdx,
    clickIdx,
    consumeClick
} from './pointer.js';
import {
    font,
    fitLine,
    floorPx,
    frameOf
} from './uitheme.js';
import {
    tracked
} from './cardpick.js';
import {
    drawUserPic
} from '../render/userpic.js';
import {
    glyphs,
    charW
} from '../render/textw.js';
import {
    colourCss
} from './identity.js';
import {
    padActive
} from '../core/pad.js';
import {
    saveGet,
    saveSet
} from '../save.js';
import {
    t,
    N_,
    upper
} from '../i18n.js';
import {
    track
} from '../analytics.js';
import {
    friendSfx,
    pressSfx,
    takeSocialKey,
    socialKeyCap,
    setNoteKey,
    sinceFight,
    fightKeyCap,
    setFightKey
} from './friendfx.js';

const ACC = '77,227,220';
const GOLD_RGB = '242,196,67';
const GREEN_RGB = '67,214,117';
const RED_RGB = '255,154,157';
const INK = '#e8e8f0';
const DIM = 'rgba(200,200,210,0.66)';
const BG = 'rgba(14,14,20,0.96)';


const LIFE = {
    invite: 15,
    request: 9,
    friend: 7,
    joined: 6,
    inParty: 6,
    follow: 6,
    online: 5
};
const PRI = {
    invite: 5,
    request: 4,
    friend: 3,
    joined: 3,
    inParty: 3,
    follow: 2,
    online: 1
};

const IN_S = 0.28;
const POP_AT = 0.12;
const POP_END = 0.34;
const ARM_S = 0.45;
const DONE_S = 0.9;
const OUT_S = 0.2,
    PUSH_S = 0.15;
const GAP_S = 0.25,
    PUSH_GAP_S = 0.1;
const SHRINK_S = 0.2,
    FLY_S = 0.45;
const HOVER_RESUME_S = 0.6;
const REENTER_LEFT_S = 2.5;
const AFTER_FIGHT_S = 1.0;
const STALE_MS = 90_000;
const ONLINE_GAP_MS = 5 * 60_000;
const ONLINE_CARD_MS = 60_000;
const MERGE_MS = 4000;
const LINK_WAIT_MS = 1500;
const MAX_Q = 6;
const PARTY_MAX = 4;
const ALERTS_KEY = 'br_onalerts';
const DOT_IN_S = 0.3;
const PILL_S = 12;
const PILL_ARM_S = 0.6;


export const noticeHooks = {
    invited: null,
    status: null,
    openSheet: null,
    follow: null,
    stay: null,
};

const N = {
    q: [],
    cur: null,
    out: null,
    fly: null,
    gapUntil: 0,
    lastOnline: new Map(),
    lastOnlineCard: 0,
    lastTn: 0,
    where: '',
    hoverT: -10,
    lastBox: null,
    dot: {
        pid: '',
        t0: 0
    },

    pill: {
        n: null,
        t0: 0,
        pressAt: 0,
        confirmAt: 0,
        done: '',
        doneAt: 0,
        out: null
    },
};

const nowS = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeIn = (k) => k * k * k;

function easeOutBack(k, s = 1.4) {
    const c = s + 1;
    const x = k - 1;
    return 1 + c * x * x * x + s * x * x;
}
const calmWhere = (w) => !!w && w !== 'fight';

function inMyParty(pid) {
    const p = social.party;
    return !!(p && Array.isArray(p.mem) && p.mem.some((m) => m.pid === pid));
}

function partyFull() {
    const p = social.party;
    return !!(p && Array.isArray(p.mem) && p.mem.length >= PARTY_MAX);
}

function nameOf(p) {
    return upper((p && p.n) || t('PLAYER'));
}

function card(p) {
    return {
        pid: p.pid,
        n: p.n || '',
        av: p.av || '',
        c: p.c | 0
    };
}



let alerts = null;

export function onlineAlerts() {
    if (alerts === null) {
        try {
            alerts = saveGet(ALERTS_KEY) !== '0';
        } catch (e) {
            alerts = true;
        }
    }
    return alerts;
}
export function setOnlineAlerts(on) {
    alerts = !!on;
    try {
        saveSet(ALERTS_KEY, on ? '1' : '0');
    } catch (e) {}
    if (!on) N.q = N.q.filter((n) => n.kind !== 'online');
}









export function pushNotice(kind, p, why = '', extra = {}) {
    const pid0 = p && p.pid;
    if (!pid0 || !PRI[kind]) return true;
    if (social.state !== 'on') return true;

    const pid = kind === 'follow' ? 'go:' + pid0 : pid0;
    const now = Date.now();
    if (kind === 'online') {
        if (!onlineAlerts()) return true;
        const last = N.lastOnline.get(pid) || 0;
        if (now - last < ONLINE_GAP_MS) return true;
        N.lastOnline.set(pid, now);
    }

    if (kind === 'friend' && why === 'cg' && N.q.filter((n) => n.why === 'cg').length >= 2) return false;
    const pri = PRI[kind];

    const c = N.cur;
    if (c && c.pid === pid && !c.done) {
        if (pri >= c.pri) {
            const tn = nowS();
            c.kind = kind;
            c.pri = pri;
            c.why = why;
            c.p = card(p);
            c.extra = extra || {};
            c.life = LIFE[kind];
            c.used = 0;
            c.swapAt = tn;
            c.sounded = false;
            c.again = false;
            c.fail = '';
            c.confirmAt = 0;
            c.more = null;
            c.at = now;

            c.t0 = Math.min(c.t0, tn - POP_AT);
            c.armAt = tn + ARM_S;
        }
        return true;
    }

    const old = N.q.find((n) => n.pid === pid);
    if (old) {
        if (old.pri > pri) return true;
        N.q = N.q.filter((n) => n !== old);
    }
    const due = kind === 'friend' && why === 'link' ? now + LINK_WAIT_MS : now;
    N.q.push({
        kind,
        pid,
        p: card(p),
        why,
        extra: extra || {},
        at: now,
        due,
        pri,
        life: LIFE[kind],
        used: 0,
        held: 0
    });
    if (N.q.length > MAX_Q) {

        let drop = 0;
        for (let i = 1; i < N.q.length; i++) {
            if (N.q[i].pri < N.q[drop].pri || (N.q[i].pri === N.q[drop].pri && N.q[i].at < N.q[drop].at)) drop = i;
        }
        N.q.splice(drop, 1);
    }

    if (c && !c.done && pri > c.pri && now >= due && eligible(N.q[N.q.length - 1], N.where)) c.preempt = true;
    return true;
}


function eligible(n, where) {
    if (!n) return false;
    if (n.kind === 'follow') return where === 'end';
    return true;
}


function valid(n) {
    const pid = n.pid;
    switch (n.kind) {
        case 'online':
            {
                if (n.more && n.more.length) return [n.p, ...n.more].some((p) => {
                    const f = social.fr.get(p.pid);
                    return !!(f && f.on);
                });
                const f = social.fr.get(pid);
                return !!(f && f.on) && !inMyParty(pid);
            }
        case 'request':
            return social.rin.has(pid);

        case 'friend':
            return social.fr.has(pid) && !(n.why === 'link' && inMyParty(pid));
        case 'joined':
            return inMyParty(pid);
        case 'inParty':
            return !!social.party;
        case 'invite':
            {
                const v = social.inv.get(pid);
                return !!(v && !v.later);
            }
        case 'follow':
            return !!social.pendingGo;
        default:
            return false;
    }
}


function actionOf(n, where = N.where) {
    switch (n.kind) {
        case 'invite':
            {
                const v = social.inv.get(n.pid);
                if (!v || v.later) return null;

                if (n.confirmAt && nowS() - n.confirmAt <= 3) return {
                    label: t('LEAVE YOUR PARTY?'),
                    run: 'join',
                    warn: true
                };
                return {
                    label: t('JOIN'),
                    run: 'join'
                };
            }
        case 'request':
            return social.rin.has(n.pid) ? {
                label: t('ACCEPT'),
                run: 'accept'
            } : null;
        case 'online':
        case 'friend':
            {
                if (n.more && n.more.length) return where === 'hub' && noticeHooks.openSheet ? {
                    label: t('FRIENDS'),
                    run: 'sheet'
                } : null;
                const f = social.fr.get(n.pid);
                if (!f || !f.on || inMyParty(n.pid) || partyFull() || !inviteHere()) return null;
                return {
                    label: t('INVITE'),
                    run: 'invite'
                };
            }
        case 'follow':
            return social.pendingGo ? {
                label: t('JOIN'),
                run: 'follow'
            } : null;
        default:
            return null;
    }
}


function secondOf(n) {
    if (n.kind !== 'invite') return null;
    const v = social.inv.get(n.pid);
    return v && !v.later ? {
        label: t('DENY'),
        run: 'deny'
    } : null;
}






function lines(n, pill) {
    const name = nameOf(n.p);
    const f = n.kind === 'follow' ? null : social.fr.get(n.pid);
    let mk = '',
        mv = {
            name
        },
        sk = '',
        sub = '',
        ink = DIM;
    switch (n.kind) {
        case 'invite':
            {

                if (!partiesOn()) {
                    mk = pill ? N_('{name} INVITES YOU') : N_('{name} INVITES YOU TO THEIR ROOM');
                    break;
                }
                mk = pill ? N_('{name} INVITES YOU') : N_('{name} INVITES YOU TO THEIR PARTY');
                const v = social.inv.get(n.pid);
                sub = t('PARTY {n}/4', {
                    n: Math.max(1, ((v && v.n) | 0) || ((n.extra && n.extra.n) | 0) || 1)
                });
                ink = `rgb(${ACC})`;
                break;
            }
        case 'online':
            if (n.more && n.more.length) {
                mk = N_('{name} AND {n} MORE ARE ONLINE');
                mv = {
                    name,
                    n: n.more.length
                };
            } else mk = N_('{name} IS ONLINE');
            break;
        case 'request':
            mk = N_('{name} WANTS TO BE FRIENDS');
            sub = t('FRIENDS CAN INVITE EACH OTHER TO PLAY');
            break;
        case 'joined':
            mk = N_('{name} JOINED YOUR PARTY');

            if (n.why === 'duo') {
                sub = t('SEARCHING 2V2');
                ink = `rgb(${ACC})`;
            } else if (n.why === 'stop') {
                sub = t('TOO MANY FOR 2V2: PLAY OPENS A CUSTOM ROOM');
                ink = `rgb(${ACC})`;
            } else if (n.why === 'link') {
                sub = t('FROM YOUR INVITE LINK · NOW FRIENDS');
                ink = `rgb(${ACC})`;
            }
            break;
        case 'inParty':
            mk = N_("YOU'RE IN {name}'S PARTY");
            sk = n.why === 'link' ? N_('NOW FRIENDS · {name} STARTS THE GAME') : N_('{name} STARTS THE GAME');
            ink = `rgb(${ACC})`;
            break;
        case 'follow':
            mk = N_('YOUR PARTY IS WAITING');
            sk = N_('{name} STARTED A GAME');
            ink = `rgb(${ACC})`;
            break;
        case 'friend':
            if (n.why === 'link') {
                mk = N_('{name} JOINED THE GAME');
                sub = t('FROM YOUR INVITE LINK · NOW FRIENDS');
                ink = `rgb(${ACC})`;
            } else mk = n.why === 'cg' ? N_('{name} IS NOW YOUR FRIEND (CRAZYGAMES)') : N_('{name} IS NOW YOUR FRIEND');
            break;
        default:
            break;
    }
    const sv = {
        name
    };
    if (sk) sub = t(sk, sv);
    if (!sub && f && f.on && noticeHooks.status && !(n.more && n.more.length)) {
        try {
            const s = noticeHooks.status(f);
            if (s) {
                sub = s.text;
                ink = s.ink || DIM;
            }
        } catch (e) {}
    }
    if (n.fail) {
        sub = n.fail;
        sk = '';
        ink = `rgba(${RED_RGB},0.95)`;
    }
    return {
        main: mk ? t(mk, mv) : '',
        sub,
        ink,
        mk,
        mv,
        sk,
        sv
    };
}


function cardSound(n, again) {
    const pid = n.pid;
    const o = (key, pri) => (again ? {
        pri
    } : {
        key,
        pri
    });
    switch (n.kind) {
        case 'invite':
            friendSfx('partyInvite', {
                gain: 0.9
            }, o('inv:' + pid + ':' + n.at, 5));
            break;
        case 'request':
            friendSfx('partyInvite', {
                gain: 0.55,
                rate: 1.12
            }, o('req:' + pid, 4));
            break;
        case 'friend':
            friendSfx('friendMade', {
                gain: 0.8
            }, o('made:' + pid, 3));
            break;
        case 'joined':
            friendSfx('partyJoin', {}, o('join:' + pid, 3));
            break;
        case 'inParty':
            friendSfx('partyJoin', {}, o('join:' + pid, 3));
            break;
        case 'follow':
            friendSfx('friendOnline', {
                gain: 0.8
            }, o(pid + ':' + n.at, 2));
            break;
        case 'online':
            friendSfx('friendOnline', {
                gain: 0.8
            }, o('on:' + pid + ':' + n.at, 1));
            break;
        default:
            break;
    }
}




function armed(n, tn) {
    return tn - n.t0 >= ARM_S && tn >= (n.armAt || 0) && sinceFight() >= AFTER_FIGHT_S;
}


export function noticeKeyLive() {
    const n = N.cur;
    return !!(n && calmWhere(N.where) && !n.done && !n.preempt && actionOf(n) && armed(n, nowS()));
}



function leave(n, dur = OUT_S, gap = GAP_S) {
    const tn = nowS();
    if (N.cur === n) N.cur = null;
    if (N.lastBox && calmWhere(N.where)) N.out = {
        n,
        t0: tn,
        dur,
        box: N.lastBox
    };
    N.gapUntil = tn + dur + gap;
}

function requeue(n) {
    n.preempt = false;
    n.done = '';
    n.doneAt = 0;
    n.pressAt = 0;
    n.confirmAt = 0;
    n.wasShown = true;
    N.q.unshift(n);
}

function needsLeaveConfirm() {
    const p = social.party;
    return !!(p && Array.isArray(p.mem) && p.mem.length >= 2);
}

function failed(n, text) {
    n.done = '';
    n.doneAt = 0;
    n.fail = text;
    n.used = Math.min(n.used, n.life - REENTER_LEFT_S);
}

function run(game, n, how) {
    const a = actionOf(n);
    if (!a || n.done) return;
    const tn = nowS();
    if (a.run === 'join' && needsLeaveConfirm() && !a.warn) {

        n.confirmAt = tn;
        n.pressAt = tn;
        pressSfx('cardHover', {
            gain: 0.8
        });
        return;
    }
    if (a.warn && tn - n.confirmAt < 0.5) return;
    n.pressAt = tn;
    if (how !== 'auto' && a.run !== 'accept') pressSfx('cardSelect', {
        gain: 0.7
    });
    track('so_notice', {
        k: n.kind,
        a: a.run,
        how
    });
    const pid = n.pid;
    switch (a.run) {
        case 'accept':
            n.done = 'friends';

            friendSfx('friendMade', {
                gain: 0.8
            }, {
                key: 'made:' + pid,
                pri: 3
            });
            acceptFriend(pid).then((r) => {
                if (r && !r.ok && r.e === 'full') failed(n, t('YOUR FRIENDS LIST IS FULL'));
            });
            break;
        case 'invite':
            n.done = 'invited';
            if (noticeHooks.invited) {
                try {
                    noticeHooks.invited(pid);
                } catch (e) {}
            }
            inviteFriend(pid).then((r) => {
                if (r && !r.ok) failed(n, r.e === 'full' ? t('YOUR PARTY IS FULL') : r.e === 'many' ? t('WAIT FOR AN ANSWER FIRST') :
                    r.e === 'hidden' ? t('APPEARING OFFLINE') : t("COULDN'T SEND THE INVITE"));
            });
            break;
        case 'join':
            n.done = 'joined';
            acceptInvite(pid);

            if (partiesOn() && N.where === 'hub' && N.lastBox && N.lastBox.flyTo) n.flyAt = tn;
            break;
        case 'follow':
            n.done = 'joined';
            if (noticeHooks.follow) {
                try {
                    noticeHooks.follow();
                } catch (e) {}
            }
            break;
        case 'sheet':
            if (noticeHooks.openSheet) {
                try {
                    noticeHooks.openSheet();
                } catch (e) {}
            }
            leave(n);
            return;
        default:
            return;
    }
    n.doneAt = tn;
}

function deny(game, n, how) {
    track('so_notice', {
        k: n.kind,
        a: 'deny',
        how
    });
    pressSfx('cardHover', {
        gain: 0.7,
        rate: 0.9
    });
    declineInvite(n.pid);
    leave(n);
}


function dismiss(n) {
    if (n.kind === 'follow' && noticeHooks.stay) {
        try {
            noticeHooks.stay();
        } catch (e) {}
    }
    leave(n);
}




function pillHere(game) {
    return N.where === 'fight' && !(game && game.state === 'ready');
}


function pillNotice() {
    const ok = (x) => x && x.kind === 'invite' && !x.done && (x.pillUsed || 0) < PILL_S && valid(x);
    if (ok(N.cur)) return N.cur;
    const now = Date.now();
    let best = null;
    for (const x of N.q)
        if (now >= x.due && ok(x) && (!best || x.at < best.at)) best = x;
    return best;
}


function pillArmed(tn) {
    const P = N.pill;
    return !!(P.n && !P.done && tn - P.t0 >= PILL_ARM_S && fightKeyCap());
}


function tickPill(game, dt, tn) {
    const P = N.pill;
    const on = pillHere(game);
    if (P.out && (!on || tn - P.out.t0 > OUT_S)) P.out = null;
    if (P.done) {

        if (!on || tn - P.doneAt > DONE_S) {
            P.n = null;
            P.done = '';
        }
        setFightKey(false);
        return;
    }
    const n = on ? pillNotice() : null;
    if (n !== P.n) {

        if (P.n && on) P.out = {
            n: P.n,
            t0: tn,
            from: {
                t0: P.t0,
                pressAt: 0,
                confirmAt: P.confirmAt,
                done: '',
                doneAt: 0
            }
        };
        P.n = n;
        P.t0 = tn;
        P.pressAt = 0;
        P.confirmAt = 0;
        if (n) track('so_notice', {
            k: 'invite',
            a: 'show',
            at: 'fight'
        });
    }
    if (!n) {
        setFightKey(false);
        return;
    }
    if (tn - P.t0 >= IN_S) n.pillUsed = (n.pillUsed || 0) + dt;
    const live = pillArmed(tn);
    if (live && takeSocialKey(game)) runPill(n, tn);
    setFightKey(pillArmed(tn));
}


function runPill(n, tn) {
    const P = N.pill;
    if (needsLeaveConfirm() && !(P.confirmAt && tn - P.confirmAt <= 3)) {
        P.confirmAt = tn;
        P.pressAt = tn;
        return;
    }
    if (P.confirmAt && tn - P.confirmAt < 0.5) return;
    P.pressAt = tn;
    track('so_notice', {
        k: 'invite',
        a: 'join',
        how: padActive() ? 'pad' : 'key',
        at: 'fight'
    });
    acceptInvite(n.pid);
    P.done = 'joined';
    P.doneAt = tn;

    if (N.cur === n) N.cur = null;
    N.q = N.q.filter((x) => x !== n);
}



function pickNext(now, tn) {
    let best = -1;
    for (let i = 0; i < N.q.length; i++) {
        const x = N.q[i];
        if (now < x.due || !eligible(x, N.where) || !valid(x)) continue;
        if (best < 0 || x.pri > N.q[best].pri || (x.pri === N.q[best].pri && x.at < N.q[best].at)) best = i;
    }
    if (best < 0) return null;
    const n = N.q.splice(best, 1)[0];
    if (n.kind === 'online' && !n.wasShown) {

        if (Date.now() - N.lastOnlineCard < ONLINE_CARD_MS) {
            N.q = N.q.filter((x) => x.kind !== 'online');
            return pickNext(now, tn);
        }
        const near = N.q.filter((x) => x.kind === 'online' && Math.abs(x.at - n.at) <= MERGE_MS && now >= x.due && valid(x));
        if (near.length) {
            n.more = near.map((x) => x.p);
            N.q = N.q.filter((x) => !near.includes(x));
        }
        N.lastOnlineCard = Date.now();
    }
    N.cur = n;
    n.t0 = tn;
    n.done = '';
    n.doneAt = 0;
    n.fail = '';
    n.held = 0;
    n.sounded = false;
    n.pressAt = 0;
    n.confirmAt = 0;
    n.swapAt = 0;
    n.flyAt = 0;
    n.preempt = false;
    n.armAt = 0;
    if (n.wasShown) n.used = Math.min(n.used, n.life - REENTER_LEFT_S);
    track('so_notice', {
        k: n.kind,
        a: 'show'
    });
    return n;
}








export function updateNotices(game, where) {
    const tn = nowS();
    const now = Date.now();
    const dt = N.lastTn ? Math.min(1, Math.max(0, tn - N.lastTn)) : 0;
    N.lastTn = tn;
    N.where = where || '';
    const calm = calmWhere(N.where);

    N.q = N.q.filter((n) => (n.kind === 'follow' || now - n.at < STALE_MS) && (now < n.due || valid(n)));
    if (N.out && tn - N.out.t0 > N.out.dur) N.out = null;
    if (N.fly && tn - N.fly.t0 > FLY_S + 0.3) N.fly = null;
    if (!calm) N.out = null;

    let n = N.cur;
    if (n && n.preempt) {

        if (calm) {
            requeue(n);
            leave(n, PUSH_S, PUSH_GAP_S);
        } else {
            N.cur = null;
            requeue(n);
        }
        n = null;
    }
    if (n && !calm) {

        if (n.done) {
            N.cur = null;
            n = null;
        } else {
            n.held += dt;
            n.wasHeld = true;
            if (n.held * 1000 > STALE_MS && n.kind !== 'follow') {
                N.cur = null;
                n = null;
            }
        }
    }
    if (n && calm && !eligible(n, N.where)) {
        N.cur = null;
        requeue(n);
        n = null;
    }
    if (n && calm) {
        if (n.wasHeld) {

            n.wasHeld = false;
            n.t0 = tn;
            n.sounded = false;
            n.again = true;
            n.used = Math.min(n.used, n.life - REENTER_LEFT_S);
        }
        const over = hoverIdx(game, 'fnote') >= 0;
        if (over) N.hoverT = tn;
        const frozen = tn - N.hoverT < HOVER_RESUME_S;
        if (!n.done && tn - n.t0 >= IN_S && !frozen) n.used += dt;
        if (!n.sounded && tn - n.t0 >= POP_AT) {
            n.sounded = true;
            cardSound(n, n.again);
            n.again = false;
        }
        if (n.done) {
            const hold = n.flyAt ? SHRINK_S : DONE_S;
            if (tn - n.doneAt > hold) {
                if (n.flyAt && N.lastBox && N.lastBox.flyTo) {
                    const f = faceAt(N.lastBox);
                    N.fly = {
                        p: n.p,
                        x: f.x,
                        y: f.y,
                        r: f.r,
                        t0: tn,
                        tx: N.lastBox.flyTo.x,
                        ty: N.lastBox.flyTo.y
                    };
                    N.cur = null;
                    N.gapUntil = tn + FLY_S;
                } else leave(n);
                n = null;
            }
        } else if (!valid(n)) {
            leave(n);
            n = null;
        } else if (n.used >= n.life) {

            if (n.kind === 'follow' && actionOf(n)) run(game, n, 'auto');
            else {
                leave(n);
                n = null;
            }
        }
    }
    if (calm && !N.cur && !N.out && !N.fly && tn >= N.gapUntil) pickNext(now, tn);
    tickPill(game, dt, tn);
    n = calm ? N.cur : null;
    syncNoteKey();
    if (!n) return;
    const ok = armed(n, tn);

    const ci = clickIdx(game, 'fnote');
    if (ci >= 0) {
        consumeClick(game);
        if (!ok || n.done) return;
        if (ci === 0) run(game, n, 'click');
        else if (ci === 3) deny(game, n, 'click');
        else if (ci === 2) dismiss(n);
        else if (ci === 1) {
            if (N.where === 'hub' && noticeHooks.openSheet && (n.kind === 'invite' || n.kind === 'request' || n.kind === 'online')) {
                track('so_notice', {
                    k: n.kind,
                    a: 'friends',
                    how: 'click'
                });
                try {
                    noticeHooks.openSheet();
                } catch (e) {}
                leave(n);
            } else dismiss(n);
        }
        syncNoteKey();
        return;
    }
    if (!n.done && ok && actionOf(n) && takeSocialKey(game)) {
        run(game, n, padActive() ? 'pad' : 'key');
        syncNoteKey();
    }
}


function syncNoteKey() {
    const c = calmWhere(N.where) ? N.cur : null;
    setNoteKey(!!(c && !c.done && actionOf(c)), noticeKeyLive());
}


export function noticeShown() {
    return !!(N.cur && calmWhere(N.where));
}

export function noticeDrawing() {
    return !!(N.cur || N.out || N.fly || (N.where === 'fight' && (N.pill.n || N.pill.out || dotPerson())));
}

export function noticeFlyLeft() {
    const tn = nowS();
    if (N.fly) return Math.max(0, FLY_S - (tn - N.fly.t0));
    const n = N.cur;
    if (n && n.flyAt && n.done) return Math.max(0, SHRINK_S - (tn - n.doneAt)) + FLY_S;
    return 0;
}



function textW(ctx, s, tr = 0) {
    const g = glyphs(s);
    let w = 0;
    for (const ch of g) w += charW(ctx, ch);
    return w + tr * Math.max(0, g.length - 1);
}

function rrect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
}











export function noticeSize(game, form = 'card', ctx = null) {
    const W = (game && game.view && game.view.w) || 1920;
    const compact = frameOf(game).w <= 1280;
    const base = form === 'pill' ? {
            w: Math.min(compact ? 470 : 560, W - 32),
            h: compact ? 48 : 52
        } :
        {
            w: Math.min(compact ? 520 : 600, W - 32),
            h: compact ? 88 : 96
        };
    const n = N.cur;
    if (!ctx || !n) return base;
    const T = cardType(game, form === 'pill');

    const key = `${form}|${n.kind}|${n.why}|${n.swapAt || 0}|${(n.more || []).length}|${W}|${T.main}|${T.btn}|${t('JOIN')}`;
    if (!n.fit || n.fit.key !== key) {
        const pill = form === 'pill';
        const L = lines(n, pill);
        const B = cardBtns(ctx, game, n, Infinity, base.h, pill, T);
        ctx.font = font(700, T.main);
        let words = textW(ctx, L.main, 1.5);
        if (!pill && L.sub) {
            ctx.font = font(500, T.sub);
            words = Math.max(words, textW(ctx, L.sub, 1));
        }

        const need = Math.ceil(Math.max(cardLeft(n, base.h, pill) + words + 6 + B.right, B.A ? B.A.bw / (pill ? 0.4 : 0.44) : 0));
        const most = Math.max(base.w, Math.min(W - 32, Math.round(base.w * Math.max(1.5, T.grow * 1.25))));
        n.fit = {
            key,
            w: Math.max(base.w, Math.min(most, need))
        };
    }
    return {
        w: n.fit.w,
        h: base.h
    };
}


function cardType(game, pill) {
    const main = pill ? floorPx(game, 16, 10) : floorPx(game, 19, 11);
    const sub = floorPx(game, 14, 10);
    const btn = pill ? floorPx(game, 14, 10) : floorPx(game, 15, 10);
    return {
        main,
        sub,
        btn,
        grow: Math.max(main / (pill ? 16 : 19), btn / (pill ? 14 : 15), pill ? 1 : sub / 14)
    };
}


function cardLeft(n, h, pill) {
    const R = faceR(h, pill);
    const k = n.more && n.more.length ? Math.min(3, 1 + n.more.length) : 1;
    const faces = k === 1 ? 2 * R : 2 * Math.round(R * 0.82) + (k - 1) * Math.round(R * 0.82) * 1.15;
    return (pill ? 14 : 18) + faces + (pill ? 12 : 16);
}






function cardBtns(ctx, game, n, w, h, pill, T) {
    const act = n.done ? null : actionOf(n);
    const second = n.done ? null : secondOf(n);
    const bh = pill ? h - 14 : h >= 96 ? 42 : 38;
    let right = pill ? 9 : 16,
        S = null,
        A = null;
    if (second) {
        const px = Math.max(floorPx(game, 10, 9), T.btn - 2);
        ctx.font = font(600, px);
        S = {
            label: second.label,
            px,
            w: Math.ceil(textW(ctx, second.label, 1) + 26)
        };
        right += S.w + 8;
    }
    if (act || n.done) {
        const doneLabel = n.done === 'friends' ? t('FRIENDS') : n.done === 'invited' ? t('INVITED') :
            n.done === 'joined' ? t('JOINED') : '';
        const label = n.done ? '✓ ' + doneLabel : act.label;
        const cap = !n.done && act ? socialKeyCap() : '';
        const capPx = Math.max(floorPx(game, 10, 9), T.btn - 2);
        const kh = bh - 14;
        const capW = keycapWidth(ctx, cap, capPx, kh);
        ctx.font = font(700, T.btn);
        const bw = Math.min(w * (pill ? 0.4 : 0.44), Math.ceil(textW(ctx, label, 1.5)) + 34 + (cap ? capW + 10 : 0));
        A = {
            label,
            cap,
            capPx,
            kh,
            capW,
            bw,
            warn: !!(act && act.warn)
        };
        right += bw + 14;
    }
    return {
        S,
        A,
        bh,
        right
    };
}






function mainWords(ctx, game, L, tw, px, two) {
    ctx.font = font(700, px);
    const w1 = textW(ctx, L.main, 1.5);
    if (w1 <= tw) return {
        lines: [L.main],
        px
    };
    const gaps = 1.5 * Math.max(0, glyphs(L.main).length - 1);
    const k = Math.floor((px * (tw - gaps)) / Math.max(1, w1 - gaps) * 10) / 10;
    if (k >= Math.max(px * 0.9, floorPx(game, 0, 9))) {
        ctx.font = font(700, k);
        if (textW(ctx, L.main, 1.5) <= tw) return {
            lines: [L.main],
            px: k
        };
    }
    if (two) {


        ctx.font = font(700, px);
        const ws = wrapWords(ctx, L.main, tw, 1.5, !/\s/.test(L.main));
        if (ws.length === 2 && ws.every((l) => textW(ctx, l, 1.5) <= tw)) return {
            lines: ws,
            px
        };
    }
    const s = fitName(ctx, game, L.mk, L.mv, L.main, tw, 1.5, px, 700);
    const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font);
    return {
        lines: [s],
        px: m ? parseFloat(m[1]) : px
    };
}


function subWords(ctx, game, L, tw, px) {
    return fitName(ctx, game, L.sk, L.sv, L.sub, tw, 1, px, 500);
}







function fitName(ctx, game, key, vars, text, maxW, tr, px, weight) {
    const f = fitLine(ctx, game, text, maxW, tr, px, weight, 9);
    if (f === text || !key || !vars || !vars.name) return f;
    const g = glyphs(String(vars.name));
    const floor = floorPx(game, 0, 9);
    let lo = 1,
        hi = g.length - 1,
        best = '';
    while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const s = t(key, { ...vars,
            name: g.slice(0, mid).join('').trimEnd() + '…'
        });
        ctx.font = font(weight, floor);
        if (textW(ctx, s, tr) <= maxW) {
            best = s;
            lo = mid + 1;
        } else hi = mid - 1;
    }
    return best ? fitLine(ctx, game, best, maxW, tr, px, weight, 9) : f;
}


function wrapWords(ctx, text, max, tr, split = true) {
    const out = [];
    let line = '';
    for (const word of String(text).split(' ')) {
        const next = line ? line + ' ' + word : word;
        if (line && textW(ctx, next, tr) > max) {
            out.push(line);
            line = word;
        } else line = next;
        while (split && textW(ctx, line, tr) > max && glyphs(line).length > 1) {
            const g = glyphs(line);
            let n = g.length - 1;
            while (n > 1 && textW(ctx, g.slice(0, n).join(''), tr) > max) n--;
            out.push(g.slice(0, n).join(''));
            line = g.slice(n).join('');
        }
    }
    if (line) out.push(line);
    return out;
}

function faceR(h, pill) {
    return pill ? Math.round(h * 0.34) : h >= 96 ? 26 : 24;
}


function faceAt(box) {
    const pill = box.form === 'pill';
    const {
        h
    } = box;
    const R = faceR(h, pill);
    return {
        x: box.x + (pill ? 14 : 18) + R,
        y: box.y + h / 2 - (pill ? 0 : 2),
        r: R
    };
}

function drawFace(ctx, p, x, y, R, accent, k = 1) {
    if (k <= 0.01) return;
    ctx.save();
    if (k !== 1) {
        ctx.translate(x, y);
        ctx.scale(k, k);
        ctx.translate(-x, -y);
    }
    drawUserPic(ctx, (p && p.av) || '', x, y, R, colourCss((p && p.c) | 0));
    ctx.beginPath();
    ctx.arc(x, y, R + 2.5, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${accent},0.85)`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
}


function popK(age) {
    if (age < POP_AT) return 0;
    const k = clamp01((age - POP_AT) / (POP_END - POP_AT));
    return k < 0.6 ? 0.6 + 0.5 * (k / 0.6) : 1.1 - 0.1 * ((k - 0.6) / 0.4);
}

function accentOf(n) {
    return n.kind === 'request' ? GOLD_RGB : ACC;
}


export function drawKeycap(ctx, cap, x, y, w, h, px, a = 1, sink = 0) {
    ctx.save();
    ctx.globalAlpha *= a;
    rrect(ctx, x, y + sink, w, h, 6);
    ctx.fillStyle = 'rgba(232,232,240,0.92)';
    ctx.fill();
    if (!sink) {

        ctx.fillStyle = 'rgba(150,150,165,0.6)';
        ctx.fillRect(x + 4, y + h - 1.5, w - 8, 1.5);
    }
    ctx.fillStyle = '#10131a';
    ctx.font = font(800, px);
    tracked(ctx, cap, x + w / 2, y + sink + h / 2 + px * 0.36, 0, 'center');
    ctx.restore();
}


export function keycapWidth(ctx, cap, px, h) {
    if (!cap) return 0;
    ctx.font = font(800, px);
    return Math.max(h, Math.ceil(textW(ctx, cap, 0) + 14));
}





function drawCard(ctx, game, n, box, live, tn, outK) {
    const pill = box.form === 'pill';
    const {
        w,
        h
    } = box;
    const age = tn - n.t0;
    let x = box.x,
        y = box.y;
    let alpha = 1;

    if (outK == null) {
        const k = clamp01(age / IN_S);
        const e = easeOutBack(k);
        if (box.from === 'left') x -= (1 - e) * 32;
        else y -= (1 - e) * 24;
        alpha = clamp01(age / 0.12);
    } else {

        const e = easeIn(outK);
        if (box.from === 'left') x -= e * 32;
        else y -= e * 24;
        alpha = 1 - outK;
    }

    let shrink = 1;
    if (n.flyAt && n.done) shrink = 1 - clamp01((tn - n.doneAt) / SHRINK_S);
    if (alpha <= 0.01 || shrink <= 0.02) return;
    const L = lines(n, pill);
    const T = cardType(game, pill);
    const accent = accentOf(n);
    const f = faceAt({ ...box,
        x,
        y
    });
    ctx.save();
    ctx.globalAlpha *= alpha;
    if (shrink < 1) {
        ctx.translate(f.x, f.y);
        ctx.scale(shrink, shrink);
        ctx.translate(-f.x, -f.y);
    }
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 8;
    rrect(ctx, x, y, w, h, pill ? h / 2 : 22);
    ctx.fillStyle = BG;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = `rgba(${accent},0.6)`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    if (box.caretX != null && !pill) {
        const cx = Math.max(x + 30, Math.min(x + w - 30, box.caretX));
        ctx.beginPath();
        ctx.moveTo(cx - 9, y + 0.5);
        ctx.lineTo(cx, y - 8);
        ctx.lineTo(cx + 9, y + 0.5);
        ctx.closePath();
        ctx.fillStyle = BG;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx - 9, y + 0.5);
        ctx.lineTo(cx, y - 8);
        ctx.lineTo(cx + 9, y + 0.5);
        ctx.strokeStyle = `rgba(${accent},0.6)`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
    }
    if (live) addHit('fnote', 1, x, y, w, h);

    const swap = n.swapAt ? clamp01((tn - n.swapAt) / 0.16) : 1;

    const pk = n.swapAt ? 1 : popK(age);
    const many = n.more && n.more.length ? [n.p, ...n.more].slice(0, 3) : null;
    let leftEdge = f.x + f.r;
    if (many) {
        const r = Math.round(f.r * 0.82);
        const step = r * 1.15;
        for (let i = many.length - 1; i >= 0; i--) drawFace(ctx, many[i], f.x - f.r + r + i * step, f.y, r, accent, pk);
        leftEdge = f.x - f.r + r + (many.length - 1) * step + r;
    } else drawFace(ctx, n.p, f.x, f.y, f.r, accent, pk);

    const btnPx = T.btn;
    const B = cardBtns(ctx, game, n, w, h, pill, T);
    const bh = B.bh;
    const by = y + (h - bh) / 2;
    let bx = x + w - (pill ? 9 : 16);
    const btnIn = n.swapAt ? 1 : clamp01((age - 0.06) / 0.2);
    const off = (1 - (1 - (1 - btnIn) ** 3)) * 12;
    ctx.save();
    ctx.globalAlpha *= btnIn;
    if (B.S) {
        const {
            px: sPx,
            w: sw,
            label: sLabel
        } = B.S;
        bx -= sw;
        const hot = live && hoverIdx(game, 'fnote') === 3;
        if (live) addHit('fnote', 3, bx + off, by, sw, bh);
        rrect(ctx, bx + off, by + 4, sw, bh - 8, (bh - 8) / 2);
        ctx.strokeStyle = hot ? `rgba(${RED_RGB},0.9)` : 'rgba(200,200,210,0.32)';
        ctx.lineWidth = hot ? 1.6 : 1;
        ctx.stroke();
        ctx.fillStyle = hot ? '#ffd6d7' : 'rgba(220,220,228,0.78)';
        tracked(ctx, fitLine(ctx, game, sLabel, sw - 14, 1, sPx, 600, 9), bx + off + sw / 2, by + bh / 2 + sPx * 0.36, 1, 'center');
        bx -= 8;
    }
    if (B.A) {
        const {
            label,
            cap,
            capPx,
            kh,
            capW,
            bw,
            warn
        } = B.A;
        bx -= bw;
        const hot = live && !n.done && hoverIdx(game, 'fnote') === 0;
        if (live && !n.done) addHit('fnote', 0, bx + off, by, bw, bh);
        const rgb = n.done ? GREEN_RGB : warn ? GOLD_RGB : accent;
        rrect(ctx, bx + off, by, bw, bh, bh / 2);
        ctx.fillStyle = `rgba(${rgb},${n.done ? 0.12 : hot ? 0.36 : 0.2})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${rgb},${n.done ? 0.55 : hot ? 1 : 0.85})`;
        ctx.lineWidth = hot ? 2 : 1.2;
        ctx.stroke();

        if (!n.done && age >= ARM_S) {
            const pulse = 0.5 + 0.5 * Math.sin((age - ARM_S) * 4.2);
            rrect(ctx, bx + off - 3, by - 3, bw + 6, bh + 6, bh / 2 + 3);
            ctx.strokeStyle = `rgba(${rgb},${(0.1 + 0.18 * pulse).toFixed(3)})`;
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        if (n.pressAt && tn - n.pressAt < 0.12) {
            rrect(ctx, bx + off, by, bw, bh, bh / 2);
            ctx.fillStyle = `rgba(255,255,255,${(0.35 * (1 - (tn - n.pressAt) / 0.12)).toFixed(3)})`;
            ctx.fill();
        }
        let lx = bx + off + 17;
        if (cap) {

            const armK = clamp01((age - ARM_S) / 0.1);
            const capA = age < ARM_S ? 0.45 : 0.45 + 0.55 * armK;
            const capS = age < ARM_S ? 1 : 1.15 - 0.15 * armK;
            const sink = n.pressAt && tn - n.pressAt < 0.12 ? 2 : 0;
            const kx = lx - 4,
                ky = by + 7;
            ctx.save();
            if (capS !== 1) {
                const cx = kx + capW / 2,
                    cy = ky + kh / 2;
                ctx.translate(cx, cy);
                ctx.scale(capS, capS);
                ctx.translate(-cx, -cy);
            }
            drawKeycap(ctx, cap, kx, ky, capW, kh, capPx, capA, sink);
            ctx.restore();
            lx = kx + capW + 10;
        }
        ctx.fillStyle = n.done ? `rgb(${GREEN_RGB})` : warn ? '#ffe7a3' : hot ? '#ffffff' : '#f2fffe';
        ctx.font = font(700, btnPx);
        const room = bx + off + bw - 17 - lx;
        const lb = fitLine(ctx, game, label, room, 1.5, btnPx, 700, 9);
        tracked(ctx, lb, lx, by + bh / 2 + btnPx * 0.36, 1.5, 'left');
        bx -= 14;
    }
    ctx.restore();

    const tx = leftEdge + (pill ? 12 : 16),
        tw = Math.max(60, bx - tx);
    const mainPx = T.main,
        subPx = T.sub;
    ctx.save();
    ctx.globalAlpha *= swap;
    ctx.fillStyle = INK;
    const M = mainWords(ctx, game, L, tw, mainPx, !pill);
    if (M.lines.length > 1) {

        const p1 = M.px * 1.08,
            p2 = L.sub ? subPx * 1.2 : 0;
        const block = M.px * 0.72 + p1 + p2 + (L.sub ? subPx : M.px) * 0.1;
        const b0 = y + (h - block) / 2 + M.px * 0.72;
        tracked(ctx, M.lines[0], tx, b0, 1.5, 'left');
        tracked(ctx, M.lines[1], tx, b0 + p1, 1.5, 'left');
        if (L.sub) {
            ctx.fillStyle = L.ink;
            tracked(ctx, subWords(ctx, game, L, tw, subPx), tx, b0 + p1 + p2, 1, 'left');
        }
    } else if (pill || !L.sub) tracked(ctx, M.lines[0], tx, y + h / 2 + mainPx * 0.36, 1.5, 'left');
    else {
        tracked(ctx, M.lines[0], tx, y + h / 2 - 4, 1.5, 'left');
        ctx.fillStyle = L.ink;
        tracked(ctx, subWords(ctx, game, L, tw, subPx), tx, y + h / 2 + subPx + 6, 1, 'left');
    }
    ctx.restore();

    if (!n.done) {
        const k = clamp01(1 - n.used / n.life);
        const held = tn - N.hoverT < HOVER_RESUME_S;
        ctx.fillStyle = `rgba(${n.kind === 'follow' ? GOLD_RGB : accent},${held ? 0.9 : 0.55})`;
        const r = pill ? h / 2 : 22;
        ctx.fillRect(x + r, y + h - 4, (w - 2 * r) * k, 2);
    }

    const more = live ? N.q.filter((q) => eligible(q, N.where) && valid(q)).length : 0;
    if (more > 0 && !n.done) {
        const px = floorPx(game, 12, 9);
        ctx.font = font(700, px);
        const s = '+' + more;
        const bw = Math.max(22, textW(ctx, s, 0) + 12);
        rrect(ctx, x - 6, y - 8, bw, 20, 10);
        ctx.fillStyle = `rgba(${accent},0.95)`;
        ctx.fill();
        ctx.fillStyle = '#0e1116';
        tracked(ctx, s, x - 6 + bw / 2, y + 2 + px * 0.36, 0, 'center');
    }

    if (live && !n.done && hoverIdx(game, 'fnote') >= 0) {
        const r = 11,
            cx = x + w - 2,
            cy = y + 2;
        addHit('fnote', 2, cx - 14, cy - 14, 28, 28);
        const hot = hoverIdx(game, 'fnote') === 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = hot ? 'rgba(60,60,72,1)' : 'rgba(30,30,40,0.98)';
        ctx.fill();
        ctx.strokeStyle = hot ? 'rgba(232,232,240,0.9)' : 'rgba(200,200,210,0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy - 4);
        ctx.lineTo(cx + 4, cy + 4);
        ctx.moveTo(cx + 4, cy - 4);
        ctx.lineTo(cx - 4, cy + 4);
        ctx.strokeStyle = hot ? '#ffffff' : 'rgba(220,220,228,0.85)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
    }
    ctx.restore();
}







export function renderNotices(ctx, game, box) {
    const tn = nowS();
    if (N.out) {
        const o = N.out;
        const k = clamp01((tn - o.t0) / o.dur);
        if (k < 1) drawCard(ctx, game, o.n, o.box, false, tn, k);
    }
    const n = N.cur;
    let rect = null;
    if (n && box && calmWhere(N.where)) {
        const form = box.form || 'card';
        const sz = noticeSize(game, form, ctx);
        const W = (game && game.view && game.view.w) || 1920;
        const b = { ...box,
            w: Math.min(sz.w, W - 16 - box.x),
            h: sz.h,
            form
        };
        N.lastBox = b;
        drawCard(ctx, game, n, b, !n.done && !n.preempt, tn, null);
        rect = {
            x: b.x,
            y: b.y,
            w: b.w,
            h: b.h
        };
    }
    if (N.fly) {
        const f = N.fly;
        const k = clamp01((tn - f.t0) / FLY_S);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        const x = f.x + (f.tx - f.x) * e;
        const y = f.y + (f.ty - f.y) * e - Math.sin(k * Math.PI) * 40;
        const r = f.r + (17 - f.r) * e;
        if (k < 1) drawFace(ctx, f.p, x, y, r, ACC, 1);
    }
    return rect;
}


function dotPerson() {
    const pick = (n) => n && (n.kind === 'invite' || n.kind === 'joined' || n.kind === 'inParty') && valid(n);
    if (pick(N.cur)) return N.cur.p;
    let best = null;
    for (const n of N.q)
        if (pick(n) && (!best || n.pri > best.pri)) best = n;
    return best ? best.p : null;
}







function pillSize(game, ctx = null, n = null, x = 28) {
    const W = (game && game.view && game.view.w) || 1920;
    const compact = frameOf(game).w <= 1280;
    const base = {
        w: Math.min(compact ? 420 : 460, W - 56),
        h: compact ? 44 : 48
    };
    if (!ctx || !n) return base;
    const main = floorPx(game, 15, 10),
        btn = floorPx(game, 13, 10);
    const key = `${W}|${main}|${btn}|${t('JOIN')}|${social.party ? 1 : 0}`;
    if (!n.pfit || n.pfit.key !== key) {
        ctx.font = font(700, main);
        const words = textW(ctx, t('{name} INVITES YOU', {
            name: nameOf(n.p)
        }), 1.5);

        const cap = fightKeyCap();
        const capW = keycapWidth(ctx, cap, Math.max(floorPx(game, 10, 9), btn - 2), base.h - 24);
        ctx.font = font(700, btn);
        const lw = Math.max(textW(ctx, t('JOIN'), 1.5), social.party ? textW(ctx, t('LEAVE YOUR PARTY?'), 1.5) : 0);
        const bw = Math.ceil(lw) + 26 + (cap ? capW + 8 : 0);
        const need = Math.ceil(8 + 2 * Math.round(base.h * 0.34) + 10 + words + 10 + bw + 7);
        const grow = Math.max(main / 15, btn / 13);
        const most = Math.max(base.w, Math.min(W / 2 - 180 - x, Math.round(base.w * grow * 1.25)));
        n.pfit = {
            key,
            w: Math.max(base.w, Math.min(most, need))
        };
    }
    return {
        w: n.pfit.w,
        h: base.h
    };
}






function pillBox(game, at, ctx = null, n = null) {
    const sf = (game && game.safe) || {};
    const pick = game && game.state === 'cardPick';
    const x = pick ? at.x : 28 + (sf.left || 0);
    const {
        w,
        h
    } = pillSize(game, ctx, n, x);
    return {
        x,
        y: pick ? at.y : 84 + (sf.top || 0),
        w,
        h
    };
}







function drawPill(ctx, game, n, box, st, tn, outK) {
    const {
        w,
        h
    } = box;
    const age = tn - st.t0;
    let x = box.x,
        alpha;
    if (outK == null) {
        x -= (1 - easeOutBack(clamp01(age / IN_S))) * 24;
        alpha = clamp01(age / 0.12);
    } else {
        x -= easeIn(outK) * 24;
        alpha = 1 - outK;
    }
    if (alpha <= 0.01) return;
    const y = box.y;
    const done = st.done === 'joined';
    const warn = !done && !!st.confirmAt && tn - st.confirmAt <= 3;
    const cap = done ? '' : fightKeyCap();
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 6;
    rrect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = BG;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = `rgba(${ACC},0.6)`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    const R = Math.round(h * 0.34);
    const fx = x + 8 + R,
        fy = y + h / 2;
    drawFace(ctx, n.p, fx, fy, R, ACC, outK == null ? popK(age) : 1);

    let bx = x + w - 7;
    if (cap || done) {
        const btnPx = floorPx(game, 13, 10);
        const bh = h - 12,
            by = y + 6;
        const label = done ? '✓ ' + t('JOINED') : warn ? t('LEAVE YOUR PARTY?') : t('JOIN');
        const capPx = Math.max(floorPx(game, 10, 9), btnPx - 2);
        const kh = bh - 12;
        const capW = keycapWidth(ctx, cap, capPx, kh);
        ctx.font = font(700, btnPx);
        const bw = Math.min(w * 0.5, Math.ceil(textW(ctx, label, 1.5)) + 26 + (cap ? capW + 8 : 0));
        bx -= bw;
        const rgb = done ? GREEN_RGB : warn ? GOLD_RGB : ACC;
        rrect(ctx, bx, by, bw, bh, bh / 2);
        ctx.fillStyle = `rgba(${rgb},${done ? 0.12 : 0.2})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${rgb},${done ? 0.55 : 0.85})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        if (!done && age >= PILL_ARM_S && outK == null) {
            const pulse = 0.5 + 0.5 * Math.sin((age - PILL_ARM_S) * 4.2);
            rrect(ctx, bx - 3, by - 3, bw + 6, bh + 6, bh / 2 + 3);
            ctx.strokeStyle = `rgba(${rgb},${(0.1 + 0.18 * pulse).toFixed(3)})`;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
        const pressed = st.pressAt && tn - st.pressAt < 0.12;
        if (pressed) {
            rrect(ctx, bx, by, bw, bh, bh / 2);
            ctx.fillStyle = `rgba(255,255,255,${(0.35 * (1 - (tn - st.pressAt) / 0.12)).toFixed(3)})`;
            ctx.fill();
        }
        let lx = bx + 13;
        if (cap) {

            const armK = clamp01((age - PILL_ARM_S) / 0.1);
            const capA = age < PILL_ARM_S ? 0.45 : 0.45 + 0.55 * armK;
            const capS = age < PILL_ARM_S ? 1 : 1.15 - 0.15 * armK;
            const kx = lx - 4,
                ky = by + 6;
            ctx.save();
            if (capS !== 1) {
                const cx = kx + capW / 2,
                    cy = ky + kh / 2;
                ctx.translate(cx, cy);
                ctx.scale(capS, capS);
                ctx.translate(-cx, -cy);
            }
            drawKeycap(ctx, cap, kx, ky, capW, kh, capPx, capA, pressed ? 2 : 0);
            ctx.restore();
            lx = kx + capW + 8;
        }
        ctx.fillStyle = done ? `rgb(${GREEN_RGB})` : warn ? '#ffe7a3' : '#f2fffe';
        const lb = fitLine(ctx, game, label, bx + bw - 13 - lx, 1.5, btnPx, 700, 9);
        tracked(ctx, lb, lx, by + bh / 2 + btnPx * 0.36, 1.5, 'left');
        bx -= 10;
    }
    const tx = fx + R + 10;
    const mainPx = floorPx(game, 15, 10);
    ctx.fillStyle = INK;
    const mv = {
        name: nameOf(n.p)
    };
    const m = fitName(ctx, game, N_('{name} INVITES YOU'), mv, t('{name} INVITES YOU', mv), Math.max(40, bx - tx), 1.5, mainPx, 700);
    tracked(ctx, m, tx, y + h / 2 + mainPx * 0.36, 1.5, 'left');
    if (!done) {
        ctx.fillStyle = `rgba(${ACC},0.55)`;
        ctx.fillRect(x + h / 2, y + h - 4, (w - h) * clamp01(1 - (n.pillUsed || 0) / PILL_S), 2);
    }
    ctx.restore();
}





export function renderNoticeDot(ctx, game, at) {
    if (N.where !== 'fight' || !at) return null;
    const tn = nowS();
    const P = N.pill;
    if (P.n || P.out) {
        if (P.out) drawPill(ctx, game, P.out.n, pillBox(game, at, ctx, P.out.n), P.out.from, tn, clamp01((tn - P.out.t0) / OUT_S));
        if (P.n) {
            const box = pillBox(game, at, ctx, P.n);
            drawPill(ctx, game, P.n, box, P, tn, null);
            return {
                x: box.x,
                y: box.y,
                w: box.w,
                h: box.h
            };
        }
    }
    const p = dotPerson();
    if (!p) {
        N.dot.pid = '';
        return null;
    }
    if (N.dot.pid !== p.pid) {
        N.dot.pid = p.pid;
        N.dot.t0 = tn;
    }
    const k = clamp01((tn - N.dot.t0) / DOT_IN_S);
    const e = easeOutBack(k);
    const R = 22;
    const cx = at.x + 24,
        cy = at.y + 24;
    ctx.save();
    ctx.globalAlpha *= 0.8 * clamp01(k * 2);
    ctx.translate(cx, cy);
    ctx.scale(0.6 + 0.4 * e, 0.6 + 0.4 * e);
    ctx.translate(-cx, -cy);
    ctx.beginPath();
    ctx.arc(cx, cy, R + 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(14,14,20,0.9)';
    ctx.fill();
    drawFace(ctx, p, cx, cy, R - 2, ACC, 1);
    ctx.beginPath();
    ctx.arc(cx + R * 0.72, cy - R * 0.72, 5, 0, Math.PI * 2);
    ctx.fillStyle = `rgb(${ACC})`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(14,14,20,1)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    return {
        x: at.x,
        y: at.y,
        w: 48,
        h: 48
    };
}




export function _notices() {
    const c = N.cur;
    const a = c ? actionOf(c) : null;
    return {
        cur: c ? {
            kind: c.kind,
            pid: c.pid,
            why: c.why,
            done: c.done,
            fail: c.fail,
            act: a && a.run,
            label: a && a.label,
            second: secondOf(c) && secondOf(c).run,
            more: c.more ? c.more.length : 0,
            used: c.used,
            life: c.life,
        } : null,
        q: N.q.map((n) => ({
            kind: n.kind,
            pid: n.pid,
            why: n.why
        })),
        out: !!N.out,
        fly: !!N.fly,
        where: N.where,
        pill: N.pill.n ? {
            pid: N.pill.n.pid,
            used: N.pill.n.pillUsed || 0,
            done: N.pill.done,
            warn: !!N.pill.confirmAt && nowS() - N.pill.confirmAt <= 3,
            armed: pillArmed(nowS()),
        } : null,
    };
}

export function _resetNotices() {
    N.q.length = 0;
    N.cur = null;
    N.out = null;
    N.fly = null;
    N.gapUntil = 0;
    N.lastOnline.clear();
    N.lastOnlineCard = 0;
    N.lastTn = 0;
    N.where = '';
    N.hoverT = -10;
    N.lastBox = null;
    N.dot.pid = '';
    N.dot.t0 = 0;
    N.pill.n = null;
    N.pill.t0 = 0;
    N.pill.pressAt = 0;
    N.pill.confirmAt = 0;
    N.pill.done = '';
    N.pill.doneAt = 0;
    N.pill.out = null;
    alerts = null;
    setNoteKey(false, false);
    setFightKey(false);
}

export function _ageNotice(s) {
    const n = N.cur;
    if (n) {
        n.t0 -= s;
        if (n.doneAt) n.doneAt -= s;
        if (n.pressAt) n.pressAt -= s;
        if (n.confirmAt) n.confirmAt -= s;
        if (n.armAt) n.armAt -= s;
        if (n.swapAt) n.swapAt -= s;
    }
    N.gapUntil -= s;
    if (N.out) N.out.t0 -= s;
    if (N.fly) N.fly.t0 -= s;
    N.hoverT -= s;
    const P = N.pill;
    P.t0 -= s;
    if (P.pressAt) P.pressAt -= s;
    if (P.confirmAt) P.confirmAt -= s;
    if (P.doneAt) P.doneAt -= s;
    if (P.out) P.out.t0 -= s;
}
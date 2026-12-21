/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */








import {
    ltmAt,
    ltmById,
    isLtm,
    LTM_ROTATION,
    LTM_ROTATION_V1
} from './ltm.js';
import {
    N_
} from '../i18n.js';
import {
    getPlaytime,
    ltmGate
} from './progress.js';
import {
    saveGet,
    saveSet
} from '../save.js';












export const LTM_UNLOCK_SECS = 20 * 60;

let playOverride;

function playOverrideSecs() {
    if (playOverride !== undefined) return playOverride;
    playOverride = null;
    try {
        if (typeof location !== 'undefined') {
            const v = new URLSearchParams(location.search).get('ltmplay');
            if (v !== null && v !== '' && Number.isFinite(+v)) playOverride = Math.max(0, +v);
        }
    } catch (e) {
        playOverride = null;
    }
    return playOverride;
}


export function ltmPlayedSecs() {
    const o = playOverrideSecs();
    if (o !== null) return o;
    try {
        return getPlaytime() || 0;
    } catch (e) {
        return 0;
    }
}


export function ltmLocked() {
    if (ltmForced()) return false;
    if (playOverrideSecs() === null) {
        let gate = 'new';
        try {
            gate = ltmGate();
        } catch (e) {
            gate = 'new';
        }
        if (gate === 'old') return false;
    }
    return ltmPlayedSecs() < LTM_UNLOCK_SECS;
}


export function ltmMinsLeft() {
    return Math.max(1, Math.ceil((LTM_UNLOCK_SECS - ltmPlayedSecs()) / 60));
}


const KEY_TRIED = 'br_ltm_tried';

export function ltmFresh() {
    if (ltmLocked() || ltmForced()) return false;
    let gate = 'new';
    try {
        gate = playOverrideSecs() !== null ? 'new' : ltmGate();
    } catch (e) {
        gate = 'new';
    }
    if (gate === 'old') return false;
    try {
        return saveGet(KEY_TRIED) !== '1';
    } catch (e) {
        return false;
    }
}
export function markLtmTried() {
    try {
        saveSet(KEY_TRIED, '1');
    } catch (e) {}
}

let forced = null;

export function ltmForced() {
    if (forced !== null) return forced;
    forced = '';
    try {
        if (typeof location === 'undefined') return forced;
        if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return forced;
        const id = new URLSearchParams(location.search).get('ltm') || '';
        if (isLtm(id)) forced = id;
    } catch (e) {
        forced = '';
    }
    return forced;
}


export function relayNow(net) {
    const skew = net && Number.isFinite(net.clockSkew) ? net.clockSkew : 0;
    return Date.now() + skew;
}





export function relayRotation(net) {
    return net && net.ltmRot === 2 ? LTM_ROTATION : LTM_ROTATION_V1;
}






function oldTwos(net) {
    return !!net && net.ltmRot !== 2 && !net.duoCap;
}







export function ltmNow(net) {
    const rot = relayRotation(net);
    const t = relayNow(net);
    const at = ltmAt(t, rot);
    let next = at.next;
    if (!isLtm(next.id) && !oldTwos(net)) next = ltmAt(at.endsAt, rot).next;
    const f = ltmForced();
    if (f) return {
        mode: ltmById(f),
        next,
        leftMs: at.leftMs,
        forced: true
    };
    return {
        mode: at.mode,
        next,
        leftMs: at.leftMs,
        forced: false
    };
}


export function ltmLive(net) {
    if (ltmForced()) return true;
    try {
        const id = ltmNow(net).mode.id;
        return isLtm(id) || (id === 'twos' && oldTwos(net));
    } catch (e) {
        return false;
    }
}


export function clockText(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const ITEM = {
    action: 'ltm',
    label: N_('LIMITED TIME')
};












export function syncLtmItem(net) {
    const items = net && net.onlineItems;
    if (!Array.isArray(items)) return;
    const at = items.findIndex((it) => it.action === 'ltm');
    const want = !!net.ltmCap && ltmLive(net);
    if (want === (at >= 0)) return;
    const sel = net.menu && net.menu.screen === 'online' ? net.menu.sel : -1;
    if (want) {
        items.push({ ...ITEM
        });
    } else {
        items.splice(at, 1);
        if (sel > at) net.menu.sel = sel - 1;
        else if (sel === at) net.menu.sel = 0;
    }
}

const DUO = {
    action: 'duo',
    label: N_('2V2')
};






export function syncDuoItem(net) {
    const items = net && net.onlineItems;
    if (!Array.isArray(items)) return;
    const at = items.findIndex((it) => it.action === 'duo');
    const want = !!net.duoCap;
    if (want === (at >= 0)) return;
    const sel = net.menu && net.menu.screen === 'online' ? net.menu.sel : -1;
    if (want) {
        items.unshift({ ...DUO
        });
        if (sel >= 0) net.menu.sel = sel + 1;
    } else {
        items.splice(at, 1);
        if (sel > at) net.menu.sel = sel - 1;
        else if (sel === at) net.menu.sel = 0;
    }
}
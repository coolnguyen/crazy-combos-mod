/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












import {
    mockAdapter
} from './mock.js';
import {
    y8Adapter,
    onY8
} from './y8.js';
import {
    playgamaAdapter,
    bridgeOnPage
} from './playgama.js';
import {
    crazyGamesAdapter,
    crazyGamesDetected
} from './crazygames.js';
import {
    ADS_CRAZYGAMES
} from '../target.js';
import {
    isLocalHost
} from '../../analytics.js';


function page() {
    try {
        return {
            local: isLocalHost(location.hostname, location.protocol),
            param: String(new URLSearchParams(location.search).get('ads') || '').toLowerCase(),
        };
    } catch (e) {
        return {
            local: false,
            param: ''
        };
    }
}






function crazyGames(ctx) {
    const p = page();
    return crazyGamesAdapter({ ...ctx,
        local: p.local,
        live: ADS_CRAZYGAMES || (p.local && p.param === 'crazygames')
    });
}

const NETWORKS = [{
        id: 'crazygames',
        detect: crazyGamesDetected,
        create: crazyGames
    },
    {
        id: 'mock',
        detect: () => false,
        create: mockAdapter
    },




    {
        id: 'playgama',
        detect: bridgeOnPage,
        create: playgamaAdapter
    },

    {
        id: 'y8',
        detect: onY8,
        create: y8Adapter
    },
];


function onCrazyGames() {
    try {
        const s = window.CrazyGames && window.CrazyGames.SDK;
        return !!(s && s.environment === 'crazygames');
    } catch (e) {
        return false;
    }
}

export function networkIds() {
    return NETWORKS.map((n) => n.id);
}











export function chooseNetwork({
    target,
    param,
    local
}) {
    const p = String(param || '').toLowerCase();
    if (p === 'off' || p === 'none' || p === '0') return null;
    if (p && local) return NETWORKS.find((n) => n.id === p) || null;
    const tgt = String(target || 'auto').toLowerCase();
    if (tgt === 'none') return null;


    if (!local && onCrazyGames()) return tgt === 'auto' || tgt === 'crazygames' ? NETWORKS[0] : null;
    if (tgt !== 'auto') return NETWORKS.find((n) => n.id === tgt && n.id !== 'mock') || null;
    for (const n of NETWORKS) {
        try {
            if (n.detect()) return n;
        } catch (e) {}
    }
    return null;
}
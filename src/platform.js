/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






import {
    isLocalHost
} from './analytics.js';

export const PLATFORM = 'crazygames';

let pg = null;

export function isPlaygama() {
    if (pg === null) {
        pg = PLATFORM === 'playgama';
        if (!pg) {
            try {
                pg = isLocalHost(location.hostname, location.protocol) &&
                    new URLSearchParams(location.search).get('platform') === 'playgama';
            } catch (e) {
                pg = false;
            }
        }
    }
    return pg;
}
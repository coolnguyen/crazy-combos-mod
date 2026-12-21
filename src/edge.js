/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */








import {
    ourUrl
} from './netconfig.js';


export const EDGE_API = 'https://cc-edge.daniel-anderle-dan.workers.dev';

function localPage() {
    try {
        return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    } catch (e) {
        return false;
    }
}

function param(name) {
    try {
        if (typeof location === 'undefined' || !location.search) return null;
        return new URLSearchParams(location.search).get(name);
    } catch (e) {
        return null;
    }
}



export function edgeApi() {
    const q = localPage() ? param('edgeapi') : null;
    if (q && ourUrl(q.replace(/\/$/, ''), 'svc')) return q.replace(/\/$/, '');
    return EDGE_API;
}
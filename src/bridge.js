/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





const CDN = 'https://bridge.playgama.com/v2/stable/playgama-bridge.js';

const CONFIG = 'src/ads/adapters/playgama-bridge-config.json';

export function bridgeObj() {
    try {
        return (typeof window !== 'undefined' && (window.bridge || window.playgamaBridge)) || null;
    } catch (e) {
        return null;
    }
}


export function bridgeOnPage() {
    const b = bridgeObj();
    return !!(b && typeof b.initialize === 'function');
}

let up = null;
let upFor = null;






export function bridgeUp() {
    const cur = bridgeObj();
    if (up && (!cur || cur === upFor)) return up;
    upFor = cur;
    up = new Promise((resolve) => {
        const go = () => {
            const b = bridgeObj();
            upFor = b;
            if (!b) {
                resolve(null);
                return;
            }
            let p;
            try {
                p = Promise.resolve(b.isInitialized ? null : b.initialize({
                    configFilePath: CONFIG
                }));
            } catch (e) {
                p = Promise.reject(e);
            }
            p.then(() => resolve(b), () => resolve(null));
        };
        if (cur) {
            go();
            return;
        }
        try {
            const s = document.createElement('script');
            s.src = CDN;
            s.async = true;
            const t = setTimeout(() => resolve(null), 10000);
            s.onload = () => {
                clearTimeout(t);
                go();
            };
            s.onerror = () => {
                clearTimeout(t);
                resolve(null);
            };
            document.head.appendChild(s);
        } catch (e) {
            resolve(null);
        }
    });
    return up;
}


export function bridgeGameReady(b) {
    try {
        if (b && !window.__ccGameReady) {
            window.__ccGameReady = true;
            b.platform.sendMessage('game_ready');
        }
    } catch (e) {}
}
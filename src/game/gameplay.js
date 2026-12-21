/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













import {
    gameplayStart,
    gameplayStop
} from '../sdk.js';

let gate = () => false;


export function setGameplayGate(fn) {
    gate = typeof fn === 'function' ? fn : () => false;
}








const THROTTLE_MS = 1100;
const LAST = {
    start: -1e12,
    stop: -1e12
};
let sdkOn = false;
let wantOn = false;
let timer = 0;

function send(on) {
    wantOn = on;
    if (!timer) flush();
}

function flush() {
    if (wantOn === sdkOn) return;
    const type = wantOn ? 'start' : 'stop';
    const now = Date.now();
    const wait = typeof document !== 'undefined' ? LAST[type] + THROTTLE_MS - now : 0;
    if (wait > 0) {
        timer = setTimeout(() => {
            timer = 0;
            flush();
        }, wait);
        return;
    }
    sdkOn = wantOn;
    LAST[type] = now;
    try {
        if (wantOn) gameplayStart();
        else gameplayStop();
    } catch (e) {}
}

function held() {
    try {
        return !!gate();
    } catch (e) {
        return false;
    }
}


export function startGameplay(m) {
    if (!m) return;
    m.gameplayWant = true;
    if (m.gameplayActive || held()) return;
    m.gameplayActive = true;
    send(true);
}


export function stopGameplay(m) {
    if (!m) return;
    m.gameplayWant = false;
    if (!m.gameplayActive) return;
    m.gameplayActive = false;
    send(false);
}


export function holdGameplay(m) {
    if (!m || !m.gameplayActive) return;
    m.gameplayActive = false;
    m.gameplayWant = true;
    send(false);
}


export function releaseGameplay(m) {
    if (!m || !m.gameplayWant || m.gameplayActive || held()) return;
    m.gameplayActive = true;
    send(true);
}
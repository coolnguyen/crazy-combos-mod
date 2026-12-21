/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */















const SRC = 'let t=0;onmessage=(e)=>{clearInterval(t);t=0;const ms=+e.data;if(ms>0)t=setInterval(()=>postMessage(0),ms);};';









export function createHiddenClock(onTick) {
    let worker = null;
    let timer = 0;
    let ms = 0;

    function tick() {
        if (ms) {
            try {
                onTick();
            } catch (e) {}
        }
    }

    function getWorker() {
        if (worker !== null) return worker;
        worker = false;
        try {
            if (typeof Worker !== 'function' || typeof URL === 'undefined' || !URL.createObjectURL || typeof Blob !== 'function') return worker;
            const w = new Worker(URL.createObjectURL(new Blob([SRC], {
                type: 'text/javascript'
            })));
            w.onmessage = tick;

            w.onerror = (e) => {
                try {
                    if (e && e.preventDefault) e.preventDefault();
                } catch (err) {}
                worker = false;
                const was = ms;
                ms = 0;
                if (was) clock.set(1000 / was);
            };
            worker = w;
        } catch (e) {
            worker = false;
        }
        return worker;
    }

    const clock = {
        get kind() {
            return !ms ? '' : worker ? 'worker' : 'page';
        },
        get period() {
            return ms;
        },
        set(hz) {
            const want = hz > 0 ? Math.max(4, Math.round(1000 / hz)) : 0;
            if (want === ms) return;
            ms = want;
            if (timer) {
                clearInterval(timer);
                timer = 0;
            }
            const w = ms ? getWorker() : worker;
            if (w) {
                try {
                    w.postMessage(ms);
                    return;
                } catch (e) {
                    worker = false;
                }
            }
            if (ms) timer = setInterval(tick, ms);
        },
        stop() {
            clock.set(0);
        },
    };
    return clock;
}
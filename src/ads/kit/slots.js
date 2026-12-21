/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















import {
    KINDS,
    solveLayout,
    layoutKey
} from './layout.js';

let layer = null;
let seq = 0;



const VIS_STEP_MS = 250;
const docHidden = () => {
    try {
        return !!document.hidden;
    } catch (e) {
        return false;
    }
};


const CLICK_GUARD_MS = 1000;
const CLICK_PAD = 16;

function ensureLayer() {
    if (layer || typeof document === 'undefined' || !document.body) return layer;
    layer = document.createElement('div');
    layer.id = 'ads-layer';

    layer.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:30;pointer-events:none';
    document.body.appendChild(layer);
    return layer;
}








































export function slotBanners(o = {}) {
    const pace = o.pace || {};
    const by = pace.by === 'box' ? 'box' : 'size';
    const gapMs = Math.max(0, pace.gapMs >= 0 ? pace.gapMs : 30000);
    const cap = Math.max(0, pace.cap | 0);
    const refreshMs = Math.max(o.refreshMs || 0, gapMs);
    const poolN = o.pool > 0 ? o.pool | 0 : by === 'box' ? 2 : 1;
    const distinct = o.distinct != null ? !!o.distinct : by === 'size';
    const maxMisses = o.maxMisses > 0 ? o.maxMisses | 0 : 6;
    const sizes = Array.isArray(o.sizes) ? o.sizes : [];
    const note = typeof o.note === 'function' ? o.note : () => {};
    const seen = typeof o.seen === 'function' ? o.seen : null;
    let lastFrame = -1;

    const realMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    let dead = typeof o.fill !== 'function' || !sizes.length;

    const pools = new Map();
    const last = new Map();
    const asked = new Map();
    let spent = 0;
    const gone = new Set();
    let shown = [];
    let visit = '';
    let misses = 0;
    const LAY = {
        sig: '',
        layout: null,
        key: ''
    };
    const RES = {
        band: {
            top: 0,
            bottom: 0,
            side: 0
        },
        frames: []
    };



    const keyOf = (c) => (by === 'size' ? `${c.w}x${c.h}` : c.id);


    function mayAsk(c, now) {
        if (c.state === 'loading') return false;
        const k = keyOf(c);
        const t = last.get(k);
        if (t != null && now - t < gapMs) return false;
        return !cap || (asked.get(k) || 0) < cap;
    }


    function sizesNow() {
        if ((!cap || by !== 'size') && !gone.size) return sizes;
        return sizes.filter(([w, h]) => !gone.has(`${w}x${h}`) &&
            (!cap || by !== 'size' || (asked.get(`${w}x${h}`) || 0) < cap));
    }

    function makeBox(w, h) {
        if (!ensureLayer()) return null;
        const el = document.createElement('div');
        el.id = `ccad${++seq}`;
        el.style.cssText = `position:absolute;display:none;overflow:hidden;width:${w}px;height:${h}px;` +
            'pointer-events:auto;cursor:pointer';
        layer.appendChild(el);
        return {
            el,
            id: el.id,
            w,
            h,
            at: -Infinity,
            state: 'empty',
            req: 0,
            x: NaN,
            y: NaN
        };
    }

    function place(c, slot, env) {
        const st = c.el.style;
        const x = Math.round(env.rect.left + slot.x * env.s),
            y = Math.round(env.rect.top + slot.y * env.s);
        if (x !== c.x) {
            c.x = x;
            st.left = `${x}px`;
        }
        if (y !== c.y) {
            c.y = y;
            st.top = `${y}px`;
        }
        if (st.display !== 'block') st.display = 'block';
    }

    function hideBox(c) {
        if (c.el.style.display !== 'none') c.el.style.display = 'none';
    }








    function underClick(slot, env) {
        const k = env && env.click;
        if (!k || !(realMs() - k.t < CLICK_GUARD_MS) || !(k.x === k.x)) return false;
        const x = env.rect.left + slot.x * env.s,
            y = env.rect.top + slot.y * env.s;
        return k.x >= x - CLICK_PAD && k.x <= x + slot.w + CLICK_PAD && k.y >= y - CLICK_PAD && k.y <= y + slot.h + CLICK_PAD;
    }




    const gate = o.gate && o.gate.gapMs > 0 ? o.gate : null;

    function gateOpen(now) {
        return !gate || !(now - gate.last < gate.gapMs);
    }

    function ask(c, pid, now) {
        const k = keyOf(c);
        last.set(k, now);
        if (gate) gate.last = now;
        const n = (asked.get(k) || 0) + 1;
        asked.set(k, n);
        if (cap && n >= cap && by === 'size') spent++;
        const was = c.state;
        c.at = now;
        c.state = 'loading';
        const token = ++c.req;
        const size = `${c.w}x${c.h}`;
        const t0 = realMs();
        const done = (r) => {
            if (token !== c.req) return;
            if (r === 'paced' || r === 'spent') {
                c.state = was === 'filled' ? 'filled' : 'empty';


                if (r === 'paced') asked.set(k, Math.max(0, (asked.get(k) || 1) - 1));
                if (r === 'paced' && o.pacedRetryMs > 0 && last.get(k) === now) last.set(k, now - gapMs + o.pacedRetryMs);
                if (r === 'spent' && !gone.has(size)) {
                    gone.add(size);
                    spent++;
                }
                return;
            }

            const ec = r && typeof r === 'object' ? String(r.ec || 'other') : '';
            const ok = !ec && r !== false;
            c.state = ok ? 'filled' : 'failed';
            if (ok) misses = 0;
            else if (++misses >= maxMisses) dead = true;
            try {
                note(pid, size, ok, realMs() - t0, {
                    ref: was === 'filled',
                    ec
                });
            } catch (e) {}
        };
        try {
            Promise.resolve(o.fill(c.el, c.w, c.h, pid)).then(done, () => done(false));
        } catch (e) {
            done(false);
        }
    }


    function lost(c) {
        if (c.state !== 'filled' || typeof o.holds !== 'function') return false;
        let h = true;
        try {
            h = o.holds(c.el) !== false;
        } catch (e) {
            h = true;
        }
        if (h) return false;
        c.state = 'empty';
        c.req++;
        return true;
    }


    function pick(pid, slot, now) {
        const k = `${o.shared ? '*' : pid}:${slot.key}:${slot.w}x${slot.h}`;
        let pool = pools.get(k);
        if (!pool) pools.set(k, (pool = []));
        let fresh = null;
        for (const c of pool)
            if (mayAsk(c, now) && (!fresh || c.at < fresh.at)) fresh = c;
        if (!fresh && pool.length < poolN) {
            const c = makeBox(slot.w, slot.h);
            if (c) {
                pool.push(c);
                if (mayAsk(c, now)) fresh = c;
            }
        }
        if (fresh) return {
            c: fresh,
            ask: true
        };
        let kept = null;
        for (const c of pool)
            if (!lost(c) && c.state === 'filled' && (!kept || c.at > kept.at)) kept = c;

        return {
            c: kept || pool[pool.length - 1] || null,
            ask: false
        };
    }

    function hideAll() {
        for (const {
                c
            } of shown) {
            hideBox(c);
            try {
                if (o.clear && o.clear(c.el) === true) {
                    c.state = 'empty';
                    c.req++;
                }
            } catch (e) {}
        }
        shown = [];
        visit = '';
    }

    function show(pid, lay, key, env, now) {


        const v = o.shared ? `*|${key}` : `${pid}|${key}`;
        if (v !== visit) {
            hideAll();
            visit = v;
            for (const slot of lay.slots) {
                const got = pick(pid, slot, now);
                if (!got.c) continue;
                shown.push({
                    c: got.c,
                    slot
                });
                if (underClick(slot, env)) {
                    hideBox(got.c);
                    continue;
                }
                if (got.ask && gateOpen(now)) {
                    place(got.c, slot, env);
                    ask(got.c, pid, now);
                } else if (got.c.state === 'filled') place(got.c, slot, env);
            }
            return;
        }
        for (const it of shown) {
            const c = it.c;
            if (c.state !== 'loading' && underClick(it.slot, env)) {
                hideBox(c);
                continue;
            }
            lost(c);


            const due = c.state === 'filled' ? now - c.at >= refreshMs : c.state !== 'loading';
            if (due && mayAsk(c, now) && gateOpen(now)) {
                place(c, it.slot, env);
                ask(c, pid, now);
            } else if (c.state === 'filled' || c.state === 'loading') place(c, it.slot, env);
            else hideBox(c);
        }
    }


    const edge = (v) => (typeof v === 'number' && v >= 0 ? String(v | 0) : '-');

    function sigOf(m, env) {
        const room = m.room,
            sd = room.side,
            lf = room.left,
            sf = room.safe || {},
            out = env.out || {};
        const col = (g) => (g ? `${edge(g.w)},${g.y0 == null ? '*' : g.y0 | 0},${g.y1 == null ? '*' : g.y1 | 0}` : '-');
        const bx = room.box,
            b2 = room.box2,
            ts = room.topSpan;
        return `${m.id}|${m.banners}|${spent}|${env.s.toFixed(4)}|${room.w}|${room.h}` +
            `|${col(sd)}|${col(lf)}|${bx ? `${bx.x0 | 0},${bx.y0 | 0},${bx.x1 | 0},${bx.y1 | 0}` : '-'}` +
            `|${b2 ? `${b2.x0 | 0},${b2.y0 | 0},${b2.x1 | 0},${b2.y1 | 0}` : '-'}|${room.boxMinW | 0}`

            +
            `|${ts ? `${ts.x0 | 0},${ts.x1 | 0}` : '-'}` +
            `|${edge(room.top)}|${edge(room.bottom)}|${sf.top | 0},${sf.right | 0},${sf.bottom | 0},${sf.left | 0}` +
            `|${out.top | 0},${out.right | 0},${out.bottom | 0},${out.left | 0}`;
    }

    function update(m, env) {

        const t = realMs();
        const dt = lastFrame < 0 ? 0 : Math.min(Math.max(0, t - lastFrame), VIS_STEP_MS);
        lastFrame = t;
        if (dead || !m || !(m.banners > 0) || !m.room || !env || !(env.s > 0) || !env.rect) {
            hideAll();
            return null;
        }
        const sig = sigOf(m, env);
        if (sig !== LAY.sig) {
            LAY.sig = sig;
            const kinds = typeof o.kinds === 'function' ? o.kinds(m) : o.kinds || KINDS;
            LAY.layout = solveLayout(kinds, m.room, env.s, sizesNow(), env.out, {
                max: m.banners,
                distinct
            });
            LAY.key = layoutKey(LAY.layout);
        }
        const lay = LAY.layout;
        if (!lay) {
            hideAll();
            return null;
        }
        RES.band.top = lay.band.top;
        RES.band.bottom = lay.band.bottom;
        RES.band.side = lay.band.side;
        RES.frames.length = 0;

        if (m.covered) {
            hideAll();
            return RES;
        }

        if (layer) layer.style.zIndex = m.over ? '52' : '30';
        show(m.id, lay, LAY.key, env, env.now);



        let up = 0;
        for (const {
                c,
                slot
            } of shown) {
            if (c.state !== 'filled' || c.el.style.display !== 'block') continue;
            up++;
            RES.frames.push(slot.frame || (slot.frame = {
                x: slot.x,
                y: slot.y,
                w: slot.vw,
                h: slot.vh
            }));
        }
        if (seen && up && dt > 0 && !docHidden()) {
            try {
                seen(m.id, up * dt);
            } catch (e) {}
        }
        return RES;
    }

    return {
        update,

        stop() {
            dead = true;
            hideAll();
        },




        hurry() {
            last.clear();
        },

        live() {
            return !dead && sizesNow().length > 0;
        },
    };
}
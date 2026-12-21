/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */


































import {
    clamp,
    norm
} from '../shared.js';
import {
    isTouch
} from '../game/device.js';
import {
    fieldAt
} from '../game/pointer.js';
import {
    touchAssistDir
} from '../game/aimassist.js';
import {
    t
} from '../i18n.js';
import {
    AUTOFIRE_BELOW as AUTOFIRE_BELOW_T
} from '../combat/rounds.js';


const R = 86;
const KNOB = 30;
const EDGE = 26;
const TOP_UI = 120;

const BLOCK_R = 74;
const BLOCK_INSET_X = 104;
const BLOCK_INSET_Y = 96;





const EMOTE_R = 40;



const EMOTE_INSET_X = 24;
const EMOTE_GAP = 30;











const HOOK_R = 44;
const HOOK_GAP = 20;





const REST_L = {
    x: 200,
    y: 0.66
};
const REST_R = {
    x: -210,
    y: 0.66
};


const DEADZONE = 0.25;


const RUN_DEAD = 0.25;
const RUN_FULL = 0.65;
const CROUCH_AT = 0.60;




const JUMP_ON = -0.55;
const JUMP_OFF = -0.35;
const AIM_MIN = 0.25;
const FIRE_AT = 0.55;









const ALPHA_IDLE = 0.26;
const ALPHA_LIVE = 0.40;
const ALPHA_EASE = 9;
const EMOTE_LIT = 0.35;


const BLOCK_PULSE = 0.09;
const BLOCK_BUZZ = 14;
const HAND_OFF = 14;
const INK = '200,200,210';

const STATES_WITH_CONTROLS = {
    fighting: true,
    tutorial: true
};

function dist2(ax, ay, bx, by) {
    const dx = ax - bx,
        dy = ay - by;
    return dx * dx + dy * dy;
}


function deflect(dx, dy) {
    const len = Math.hypot(dx, dy) / R;
    if (len <= DEADZONE) return {
        x: 0,
        y: 0,
        mag: 0,
        rawX: dx / R,
        rawY: dy / R
    };
    const capped = Math.min(1, len);
    const s = Math.min(1, (capped - DEADZONE) / (1 - DEADZONE)) / len;
    return {
        x: dx / R * s,
        y: dy / R * s,
        mag: capped,
        rawX: dx / R,
        rawY: dy / R
    };
}


function runAxis(rawX) {
    const a = Math.abs(rawX);
    if (a <= RUN_DEAD) return 0;
    return Math.sign(rawX) * Math.min(1, (a - RUN_DEAD) / (RUN_FULL - RUN_DEAD));
}

export function createTouch(canvas, game) {

    const sticks = {
        move: {
            id: -1,
            ox: 0,
            oy: 0,
            x: 0,
            y: 0,
            jumping: false,
            alpha: ALPHA_IDLE
        },
        aim: {
            id: -1,
            ox: 0,
            oy: 0,
            x: 0,
            y: 0,
            alpha: ALPHA_IDLE
        },
    };



    const block = {
        id: -1,
        alpha: ALPHA_IDLE,
        downT: 0,
        pulse: 0,
        handX: 0,
        handY: 0
    };
    let semiGap = false;
    const emote = {
        id: -1,
        lit: 0
    };
    const hook = {
        id: -1,
        alpha: ALPHA_IDLE
    };





    const ui = {
        x: 0,
        y: 0,
        clicks: 0,
        moved: false,
        down: false
    };
    const pending = new Map();

    let lastState = '';
    let pulseT = 0;







    let kb = null;
    const typedBuf = [];

    function ensureKb() {
        if (kb || typeof document === 'undefined' || !document.body) return kb;
        kb = document.createElement('input');
        kb.type = 'text';
        kb.setAttribute('autocomplete', 'off');
        kb.setAttribute('autocorrect', 'off');
        kb.setAttribute('autocapitalize', 'characters');
        kb.setAttribute('spellcheck', 'false');
        kb.setAttribute('enterkeyhint', 'done');
        kb.setAttribute('aria-hidden', 'true');
        const st = kb.style;
        st.position = 'fixed';
        st.left = '0';
        st.top = '0';
        st.width = '1px';
        st.height = '1px';
        st.opacity = '0';
        st.border = 'none';
        st.padding = '0';
        st.zIndex = '-1';

        st.fontSize = '16px';
        kb.addEventListener('input', (e) => {
            const kind = e.inputType || '';
            if (kind.startsWith('delete')) typedBuf.push('Backspace');
            else if (kind === 'insertLineBreak') typedBuf.push('Enter');
            else if (typeof kb.value === 'string') {
                for (const ch of kb.value)
                    if (typedBuf.length < 16) typedBuf.push(ch);
            }
            kb.value = '';
        });
        kb.addEventListener('keydown', (e) => {


            if (e.key === 'Enter') {
                typedBuf.push('Enter');
                e.preventDefault();
            }
        });
        document.body.appendChild(kb);
        return kb;
    }

    function focused() {
        return !!(kb && typeof document !== 'undefined' && document.activeElement === kb);
    }










    let fieldTapAt = -Infinity;
    const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

    function syncKeyboard() {
        if (game.textEntry) {
            fieldTapAt = -Infinity;
            return;
        }
        if (focused() && nowMs() - fieldTapAt > 1000) {
            try {
                kb.blur();
            } catch (e) {}
            typedBuf.length = 0;
        }
    }


    function openKeyboard() {
        const el = ensureKb();
        if (!el || focused()) return;
        try {
            el.value = '';
            el.focus({
                preventScroll: true
            });
        } catch (e) {}
    }


    function takeTyped() {
        return typedBuf.length ? typedBuf.splice(0, typedBuf.length) : null;
    }


    let rect = null;
    const dropRect = () => {
        rect = null;
    };
    if (typeof window !== 'undefined') window.addEventListener('resize', dropRect);
    if (typeof ResizeObserver === 'function') new ResizeObserver(dropRect).observe(canvas);

    const view = () => game.view || {
        w: 1280,
        h: 720
    };


    function toView(e) {
        const r = rect || (rect = canvas.getBoundingClientRect());
        const v = view();
        if (!(r.width > 0) || !(r.height > 0)) return {
            x: 0,
            y: 0
        };
        return {
            x: (e.clientX - r.left) / r.width * v.w,
            y: (e.clientY - r.top) / r.height * v.h,
        };
    }

    function blockCentre() {
        const v = view();
        const safe = game.safe || {
            right: 0,
            bottom: 0
        };
        return {
            x: v.w - safe.right - BLOCK_INSET_X,
            y: v.h - safe.bottom - BLOCK_INSET_Y,
        };
    }

    function emoteCentre() {
        const v = view();
        const safe = game.safe || {
            right: 0,
            bottom: 0,
            top: 0
        };
        const ringY = v.h * REST_R.y - safe.bottom * 0.5;
        return {
            x: v.w - safe.right - EMOTE_INSET_X - EMOTE_R,
            y: Math.max(Math.max(TOP_UI, safe.top) + EMOTE_R,
                ringY - R - EMOTE_GAP - EMOTE_R),
        };
    }

    function hookCentre() {
        const b = blockCentre();
        return {
            x: b.x - BLOCK_R - HOOK_GAP - HOOK_R,
            y: b.y
        };
    }






    function hookOwned() {
        const p = localPlayer();
        return !!(p && p.stats && p.stats.grapple > 0 && !p.dead);
    }

    function localPlayer() {
        const i = (game.net && game.net.playing) ? (game.net.slot | 0) : 0;
        return (game.players && game.players[i]) || null;
    }


    function blockReady() {
        const p = localPlayer();
        const b = p && p.block;
        if (!b) return 1;
        if (b.active) return 0;
        const cd = (p.stats && p.stats.blockCooldown) || 0;
        if (!(b.cooldownT > 0) || !(cd > 0)) return 1;
        return clamp(1 - b.cooldownT / cd, 0, 1);
    }

    function buzz(ms) {
        try {
            if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(ms);
        } catch (e) {}
    }


    function clampOrigin(p) {
        const v = view();
        const safe = game.safe || {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0
        };
        return {
            x: clamp(p.x, safe.left + R + EDGE, v.w - safe.right - R - EDGE),
            y: clamp(p.y, Math.max(TOP_UI, safe.top) + R + EDGE, v.h - safe.bottom - R - EDGE),
        };
    }








    function paused() {
        return !!(game.pauseMenu && game.pauseMenu.active);
    }

    function controlsUp() {
        return isTouch() && !!STATES_WITH_CONTROLS[game.state] && !game.uiModal && !paused();
    }



    function onDown(e) {
        const p = toView(e);


        if (fieldAt(p.x, p.y)) {
            fieldTapAt = nowMs();
            openKeyboard();
        } else if (game.textEntry) openKeyboard();
        const rec = {
            x: p.x,
            y: p.y,
            x0: p.x,
            y0: p.y,
            state: game.state,
            ui: true,
            tid: touchAt(e.clientX, e.clientY)
        };
        pending.set(e.pointerId, rec);

        if (controlsUp()) {
            const b = blockCentre();
            if (dist2(p.x, p.y, b.x, b.y) <= BLOCK_R * BLOCK_R) {
                if (block.id < 0) {
                    block.id = e.pointerId;
                    block.downT = 0;
                    rec.ui = false;
                    block.pulse = BLOCK_PULSE;
                    block.handX = p.x;
                    block.handY = p.y;
                    if (blockReady() >= 1) buzz(BLOCK_BUZZ);
                }
                e.preventDefault();
                return;
            }
            if (hookOwned()) {
                const hk = hookCentre();
                if (dist2(p.x, p.y, hk.x, hk.y) <= HOOK_R * HOOK_R) {


                    if (hook.id < 0) {
                        hook.id = e.pointerId;
                        rec.ui = false;
                    }
                    e.preventDefault();
                    return;
                }
            }
            const em = emoteCentre();
            if (dist2(p.x, p.y, em.x, em.y) <= EMOTE_R * EMOTE_R) {


                if (emote.id < 0) {
                    emote.id = e.pointerId;
                    emote.lit = EMOTE_LIT;
                    if (typedBuf.length < 16) typedBuf.push('e');
                }
                rec.ui = false;
                e.preventDefault();
                return;
            }


            if (p.y >= Math.max(TOP_UI, (game.safe && game.safe.top) || 0)) {
                const v = view();
                const s = p.x < v.w / 2 ? sticks.move : sticks.aim;
                if (s.id < 0) {
                    const o = clampOrigin(p);
                    s.id = e.pointerId;
                    s.ox = o.x;
                    s.oy = o.y;
                    s.x = p.x;
                    s.y = p.y;
                    if (s === sticks.move) s.jumping = false;
                    rec.ui = false;
                    e.preventDefault();
                    return;
                }
            }
        }

        ui.x = p.x;
        ui.y = p.y;
        ui.down = true;
        ui.moved = true;
        e.preventDefault();
    }

    function onMove(e) {
        const rec = pending.get(e.pointerId);
        if (!rec) return;
        const p = toView(e);
        rec.x = p.x;
        rec.y = p.y;

        for (const key of ['move', 'aim']) {
            const s = sticks[key];
            if (s.id !== e.pointerId) continue;
            s.x = p.x;
            s.y = p.y;





            return;
        }
        if (block.id === e.pointerId) {



            if (sticks.aim.id < 0 && dist2(p.x, p.y, block.handX, block.handY) > HAND_OFF * HAND_OFF) {
                const s = sticks.aim;
                const o = clampOrigin({
                    x: block.handX,
                    y: block.handY
                });
                s.id = e.pointerId;
                s.ox = o.x;
                s.oy = o.y;
                s.x = p.x;
                s.y = p.y;
                block.id = -1;
            }
            return;
        }
        if (hook.id === e.pointerId) return;
        if (rec.ui) {
            ui.x = p.x;
            ui.y = p.y;
            ui.moved = true;
        }
    }

    function release(id) {
        const rec = pending.get(id);
        pending.delete(id);
        if (sticks.move.id === id) {
            sticks.move.id = -1;
            sticks.move.jumping = false;
        }
        if (sticks.aim.id === id) sticks.aim.id = -1;
        if (block.id === id) block.id = -1;
        if (hook.id === id) hook.id = -1;
        if (emote.id === id) emote.id = -1;
        if (!rec || !rec.ui) return;
        ui.down = false;

        if (rec.state !== game.state) return;
        ui.x = rec.x;
        ui.y = rec.y;
        ui.clicks++;
        ui.moved = true;
    }

    const onUp = (e) => release(e.pointerId);












    const liveTouches = new Map();
    const orphans = new Map();

    function touchAt(cx, cy) {
        for (const [id, tch] of liveTouches) {
            if (Math.abs(tch.cx - cx) < 2 && Math.abs(tch.cy - cy) < 2) return id;
        }
        return null;
    }

    function ownsControl(id) {
        return sticks.move.id === id || sticks.aim.id === id || block.id === id || hook.id === id;
    }

    function onCancel(e) {
        const rec = pending.get(e.pointerId);
        if (rec && rec.tid != null && liveTouches.has(rec.tid) && ownsControl(e.pointerId)) {
            orphans.set(rec.tid, e.pointerId);
            return;
        }
        release(e.pointerId);
    }

    function onTouchStart(e) {
        const list = e.changedTouches || [];
        for (let i = 0; i < list.length; i++) {
            const tch = list[i];
            liveTouches.set(tch.identifier, {
                cx: tch.clientX,
                cy: tch.clientY
            });
        }

        for (const [pid, rec] of pending) {
            if (rec.tid != null) continue;
            const r0 = toClient(rec.x0, rec.y0);
            const id = touchAt(r0.x, r0.y);
            if (id != null) {
                rec.tid = id;
                if (orphans.has(id)) orphans.set(id, pid);
            }
        }
        if (!game.textEntry && e.cancelable) e.preventDefault();
    }

    function onTouchMove(e) {
        if (e.cancelable) e.preventDefault();
        const list = e.changedTouches || [];
        for (let i = 0; i < list.length; i++) {
            const tch = list[i];
            const live = liveTouches.get(tch.identifier);
            if (live) {
                live.cx = tch.clientX;
                live.cy = tch.clientY;
            }
            const pid = orphans.get(tch.identifier);
            if (pid != null) onMove({
                pointerId: pid,
                clientX: tch.clientX,
                clientY: tch.clientY
            });
        }
    }

    function onTouchEnd(e) {
        const list = e.changedTouches || [];
        for (let i = 0; i < list.length; i++) {
            const id = list[i].identifier;
            liveTouches.delete(id);
            const pid = orphans.get(id);
            if (pid != null) {
                orphans.delete(id);
                release(pid);
            }
        }
    }

    function toClient(vx, vy) {
        const r = rect || (rect = canvas.getBoundingClientRect());
        const v = view();
        return {
            x: r.left + vx / v.w * r.width,
            y: r.top + vy / v.h * r.height
        };
    }













    if (isTouch() && typeof window !== 'undefined' && canvas && canvas.addEventListener) {
        canvas.addEventListener('pointerdown', onDown, {
            passive: false
        });


        window.addEventListener('pointermove', onMove, {
            passive: false
        });
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
        canvas.addEventListener('touchstart', onTouchStart, {
            passive: false
        });
        canvas.addEventListener('touchmove', onTouchMove, {
            passive: false
        });
        canvas.addEventListener('touchend', onTouchEnd);
        canvas.addEventListener('touchcancel', onTouchEnd);

        canvas.addEventListener('gesturestart', (e) => {
            if (e.cancelable) e.preventDefault();
        }, {
            passive: false
        });


        canvas.addEventListener('mousedown', (e) => {
            if (focused() && e.cancelable) e.preventDefault();
        });
        try {
            canvas.style.touchAction = 'none';
        } catch (e) {}
        window.addEventListener('blur', () => reset());
    }

    function reset() {
        sticks.move.id = -1;
        sticks.move.jumping = false;
        sticks.aim.id = -1;
        block.id = -1;
        block.pulse = 0;
        hook.id = -1;
        emote.id = -1;
        emote.lit = 0;
        semiGap = false;
        pending.clear();
        orphans.clear();
        liveTouches.clear();
        ui.down = false;
    }










    function assist(dir, localIdx) {
        try {
            return touchAssistDir(game, localIdx, dir);
        } catch (e) {
            return dir;
        }
    }





    function read(localIdx) {
        if (!isTouch()) return null;
        const screen = game.uiModal ? `${game.state}#modal` : paused() ? `${game.state}#pause` : game.state;
        if (screen !== lastState) {



            lastState = screen;
            sticks.move.id = -1;
            sticks.move.jumping = false;
            sticks.aim.id = -1;
            block.id = -1;
            block.pulse = 0;
            hook.id = -1;
            emote.id = -1;
            emote.lit = 0;
            semiGap = false;
        }
        if (!controlsUp()) return null;

        const mv = sticks.move;
        const am = sticks.aim;

        let moveX = 0,
            moveY = 0,
            crouch = false,
            jump = false;
        if (mv.id >= 0) {
            const d = deflect(mv.x - mv.ox, mv.y - mv.oy);
            moveX = runAxis(d.rawX);
            moveY = d.y;
            crouch = d.rawY > CROUCH_AT;

            if (mv.jumping) mv.jumping = d.rawY < JUMP_OFF;
            else mv.jumping = d.rawY < JUMP_ON;
            jump = mv.jumping;
        }

        let aimActive = false,
            aimX = 0,
            aimY = 0,
            aimMag = 0,
            shoot = false;
        if (am.id >= 0) {
            const d = deflect(am.x - am.ox, am.y - am.oy);
            const mag = Math.hypot(d.rawX, d.rawY);
            if (mag > AIM_MIN) {
                const dir = assist(norm(d.rawX, d.rawY), localIdx);
                aimActive = true;
                aimX = dir.x;
                aimY = dir.y;
                aimMag = Math.min(1, mag);
                shoot = mag > FIRE_AT;
            }
        }







        if (shoot) {
            const p = localPlayer();
            const st = p && p.stats,
                g = p && p.gun;
            const semi = !!(st && !st.noAutoFire && !(st.shotCooldown < AUTOFIRE_BELOW_T));
            if (semi && g && !g.reloading && g.ammo > 0 && !(g.cooldown > 0) && (g.sinceShot || 0) > 0.03) {
                semiGap = !semiGap;
                if (semiGap) shoot = false;
            } else semiGap = false;
        } else semiGap = false;

        const rdt = (game.time && game.time.realDt) || 0.016;
        if (block.pulse > 0) block.pulse = Math.max(0, block.pulse - rdt);

        return {
            moveX,
            moveY,
            aimActive,
            aimMag,
            aimX,
            aimY,
            jump,
            shoot,
            block: block.id >= 0 || block.pulse > 0,


            grapple: hook.id >= 0,
            crouch,
            confirm: false,
            left: false,
            right: false,
            pause: false,
        };
    }


    function drainUi() {
        if (!isTouch()) return null;
        syncKeyboard();
        const out = {
            x: ui.x,
            y: ui.y,
            clicks: ui.clicks,
            moved: ui.moved,
            down: ui.down
        };
        ui.clicks = 0;
        ui.moved = false;
        return out;
    }



    function ring(ctx, x, y, r, alpha, width) {
        ctx.strokeStyle = `rgba(${INK},${alpha})`;
        ctx.lineWidth = width || 2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
    }

    function knob(ctx, x, y, r, alpha) {
        ctx.fillStyle = `rgba(${INK},${alpha * 0.55})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ring(ctx, x, y, r, alpha * 1.3, 1.5);
    }


    function label(ctx, text, x, y, px, alpha, maxW) {
        ctx.fillStyle = `rgba(${INK},${alpha})`;
        const face = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.font = `300 ${px}px ${face}`;
        const w = ctx.measureText(text).width;
        if (maxW > 0 && w > maxW) ctx.font = `300 ${Math.max(8, Math.floor(px * maxW / w))}px ${face}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
    }

    function ease(cur, target, dt) {
        return cur + (target - cur) * Math.min(1, ALPHA_EASE * dt);
    }

    function draw(ctx) {
        if (!controlsUp()) return;
        const v = view();
        const dt = (game.time && game.time.realDt) || 0.016;
        const safe = game.safe || {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0
        };

        sticks.move.alpha = ease(sticks.move.alpha, sticks.move.id >= 0 ? ALPHA_LIVE : ALPHA_IDLE, dt);
        sticks.aim.alpha = ease(sticks.aim.alpha, sticks.aim.id >= 0 ? ALPHA_LIVE : ALPHA_IDLE, dt);


        pulseT += dt;
        const named = !!(game.firstTip && game.firstTip.id === 'block');
        const idle = named ? ALPHA_LIVE * (0.8 + 0.2 * Math.sin(pulseT * 6)) : ALPHA_IDLE;
        block.alpha = ease(block.alpha, block.id >= 0 ? ALPHA_LIVE * 1.4 : idle, dt);

        ctx.save();


        {
            const s = sticks.move;
            const live = s.id >= 0;
            const ox = live ? s.ox : safe.left + REST_L.x;
            const oy = live ? s.oy : v.h * REST_L.y - safe.bottom * 0.5;
            ring(ctx, ox, oy, R, s.alpha);
            let kx = ox,
                ky = oy;
            if (live) {
                const dx = clamp(s.x - s.ox, -R, R),
                    dy = clamp(s.y - s.oy, -R, R);
                const len = Math.hypot(dx, dy) || 1;
                const cap = Math.min(len, R) / len;
                kx = ox + dx * cap;
                ky = oy + dy * cap;
            }
            knob(ctx, kx, ky, KNOB, s.alpha);

            tick(ctx, ox, oy - R, 0, -10, s.alpha * 0.8);
            tick(ctx, ox, oy + R, 0, 10, s.alpha * 0.8);
        }


        {
            const s = sticks.aim;
            const live = s.id >= 0;
            const ox = live ? s.ox : v.w - safe.right + REST_R.x;
            const oy = live ? s.oy : v.h * REST_R.y - safe.bottom * 0.5;
            ring(ctx, ox, oy, R, s.alpha);

            ring(ctx, ox, oy, R * FIRE_AT, s.alpha * 0.55, 1);
            let kx = ox,
                ky = oy;
            if (live) {
                const dx = clamp(s.x - s.ox, -R, R),
                    dy = clamp(s.y - s.oy, -R, R);
                const len = Math.hypot(dx, dy) || 1;
                const cap = Math.min(len, R) / len;
                kx = ox + dx * cap;
                ky = oy + dy * cap;
            }
            knob(ctx, kx, ky, KNOB, s.alpha);
        }


        {
            const b = blockCentre();
            const ready = blockReady();


            if (ready < 1) {
                ring(ctx, b.x, b.y, BLOCK_R, block.alpha * 0.45, 2);
                ctx.strokeStyle = `rgba(${INK},${Math.min(1, block.alpha * 1.6)})`;
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(b.x, b.y, BLOCK_R, -Math.PI / 2, -Math.PI / 2 + ready * Math.PI * 2);
                ctx.stroke();
            } else {
                ring(ctx, b.x, b.y, BLOCK_R, Math.min(1, block.alpha * 1.25), 3);
            }
            label(ctx, t('BLOCK'), b.x, b.y, 18, block.alpha * (ready < 1 ? 0.6 : 1.1), BLOCK_R * 1.6);
        }


        if (hookOwned()) {
            const hk = hookCentre();
            hook.alpha = ease(hook.alpha, hook.id >= 0 ? ALPHA_LIVE * 1.4 : ALPHA_IDLE, dt);
            ring(ctx, hk.x, hk.y, HOOK_R, hook.alpha, 2);
            label(ctx, t('HOOK'), hk.x, hk.y, 14, hook.alpha * 0.9, HOOK_R * 1.6);
        } else {
            hook.alpha = ALPHA_IDLE;
            hook.id = -1;
        }


        {
            if (emote.lit > 0) emote.lit = Math.max(0, emote.lit - dt);
            const em = emoteCentre();
            const a = emote.id >= 0 || emote.lit > 0 ? ALPHA_LIVE : ALPHA_IDLE * 0.8;
            ring(ctx, em.x, em.y, EMOTE_R, a, 2);
            label(ctx, t('EMOTE'), em.x, em.y, 13, a * 0.9, EMOTE_R * 1.6);
        }

        ctx.restore();
    }

    function tick(ctx, x, y, dx, dy, alpha) {
        ctx.strokeStyle = `rgba(${INK},${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dx, y + dy);
        ctx.stroke();
    }

    return {
        read,
        drainUi,
        takeTyped,
        draw,
        reset,
        get engaged() {
            return sticks.move.id >= 0 || sticks.aim.id >= 0;
        }
    };
}
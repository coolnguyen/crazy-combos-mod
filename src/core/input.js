/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












import {
    clamp,
    norm
} from '../shared.js';
import {
    solveAim
} from '../combat/aim.js';
import {
    createTouch
} from './touch.js';
import {
    bindings,
    bindVersion,
    isBound,
    learnKey
} from './bindings.js';
import {
    BTN,
    padBinds,
    padBindVersion,
    notePad,
    noteKbm,
    padActive
} from './pad.js';

const DEADZONE = 0.25;
const CROUCH_STICK = 0.6;
const MENU_STICK = 0.5;
const TRIGGER_ON = 0.3;







const PREVENTED = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab']);
const MODIFIER = /^(Shift|Control|Alt|Meta|OS)/;




const TWIN = {
    ShiftLeft: 'ShiftRight',
    ShiftRight: 'ShiftLeft',
    ControlLeft: 'ControlRight',
    ControlRight: 'ControlLeft',
    AltLeft: 'AltRight',
    AltRight: 'AltLeft',
};


function twinsOf(keys) {
    const used = new Set();
    for (const a in keys)
        for (const c of keys[a]) used.add(c);
    const out = {};
    for (const a in keys) out[a] = keys[a].map((c) => TWIN[c]).filter((c) => c && !used.has(c));
    return out;
}

function makeState(index) {
    return {
        moveX: 0,
        moveY: 0,
        aimX: index === 0 ? 1 : -1,
        aimY: 0,


        aimWX: 0,
        aimWY: 0,
        aimPt: false,
        aimMag: 0,
        stickX: 0,
        stickY: 0,
        jumpPressed: false,
        jumpHeld: false,
        shootPressed: false,
        shootHeld: false,
        blockPressed: false,
        crouchHeld: false,
        crouchPressed: false,





        dashPressed: false,
        dashDir: 1,
        grapplePressed: false,
        grappleHeld: false,

        confirmPressed: false,
        leftPressed: false,
        rightPressed: false,
        pausePressed: false,
        confirmHeld: false,

        emotePressed: false,
    };
}

function makePrev() {
    return {
        jump: false,
        shoot: false,
        block: false,
        confirm: false,
        left: false,
        right: false,
        pause: false,
        crouch: false,
        grapple: false,
        emote: false,


        axis: 0,
        tapDir: 0,
        tapT: 0,
    };
}






const DASH_TAP = 280;
const TAP_ON = 0.5;
const TAP_OFF = 0.2;

function commitDash(s, pv, axis, now, rebase) {
    s.dashPressed = false;
    const dir = axis > TAP_ON ? 1 : axis < -TAP_ON ? -1 : 0;
    if (rebase) {
        pv.axis = dir;
        pv.tapDir = 0;
        pv.tapT = 0;
        return;
    }
    if (dir === 0) {
        if (Math.abs(axis) < TAP_OFF) pv.axis = 0;
        return;
    }
    if (pv.axis === dir) return;
    pv.axis = dir;
    if (pv.tapDir === dir && now - pv.tapT <= DASH_TAP) {
        s.dashPressed = true;
        s.dashDir = dir;
        pv.tapDir = 0;
        pv.tapT = 0;
    } else {
        pv.tapDir = dir;
        pv.tapT = now;
    }
}

function padButton(pad, i) {
    const b = pad.buttons[i];
    return !!b && (b.pressed || b.value > 0.5);
}

function padTrigger(pad, i) {
    const b = pad.buttons[i];
    return !!b && (b.pressed || b.value > TRIGGER_ON);
}


function padAny(pad, list) {
    for (let k = 0; k < list.length; k++) {
        const i = list[k];
        if (i === BTN.LT || i === BTN.RT ? padTrigger(pad, i) : padButton(pad, i)) return true;
    }
    return false;
}



function mergePads(list) {
    if (list.length < 2) return list[0] || null;
    const out = Object.assign({}, list[0]);
    for (let i = 1; i < list.length; i++) {
        const r = list[i];
        if (Math.abs(r.moveX) > Math.abs(out.moveX)) out.moveX = r.moveX;
        if (Math.abs(r.moveY) > Math.abs(out.moveY)) out.moveY = r.moveY;
        if (!out.aimActive && r.aimActive) {
            out.aimActive = true;
            out.aimMag = r.aimMag;
            out.aimX = r.aimX;
            out.aimY = r.aimY;
        }
        for (const k of ['jump', 'shoot', 'block', 'crouch', 'grapple', 'emote', 'confirm', 'left', 'right', 'pause']) {
            out[k] = out[k] || r[k];
        }
    }
    return out;
}










export function solveBallisticAim(sx, sy, tx, ty, v, g) {
    const dx = tx - sx;
    const dy = ty - sy;
    const adx = Math.abs(dx);
    if (adx < 1e-6) {
        return {
            x: 0,
            y: dy >= 0 ? 1 : -1
        };
    }
    const sign = dx > 0 ? 1 : -1;
    if (g <= 1e-9) {
        const a = norm(dx, dy);
        return {
            x: a.x,
            y: a.y
        };
    }
    const Y = -dy;
    const disc = v * v * v * v - g * (g * adx * adx + 2 * Y * v * v);
    if (disc < 0) {
        const s = Math.SQRT1_2;
        return {
            x: sign * s,
            y: -s
        };
    }
    const tan = (v * v - Math.sqrt(disc)) / (g * adx);
    const len = Math.hypot(1, tan);
    return {
        x: sign / len,
        y: -tan / len
    };
}



function readPad(pad) {
    const ax = pad.axes[0] || 0,
        ay = pad.axes[1] || 0;
    const rx = pad.axes[2] || 0,
        ry = pad.axes[3] || 0;



    let moveX = 0,
        moveY = 0;
    const mLen = Math.hypot(ax, ay);
    if (mLen > DEADZONE) {
        const s = Math.min(1, (mLen - DEADZONE) / (1 - DEADZONE)) / mLen;
        moveX = ax * s;
        moveY = ay * s;
    }
    const dl = padButton(pad, BTN.LEFT),
        dr = padButton(pad, BTN.RIGHT);
    const du = padButton(pad, BTN.UP),
        dd = padButton(pad, BTN.DOWN);
    if (dl || dr) moveX = clamp(moveX + (dr ? 1 : 0) - (dl ? 1 : 0), -1, 1);
    if (du || dd) moveY = clamp(moveY + (dd ? 1 : 0) - (du ? 1 : 0), -1, 1);
    const B = padBinds();

    return {
        moveX,
        moveY,
        aimActive: Math.hypot(rx, ry) > DEADZONE,
        aimMag: Math.min(1, Math.hypot(rx, ry)),
        aimX: rx,
        aimY: ry,
        jump: padAny(pad, B.jump),
        shoot: padAny(pad, B.shoot),
        block: padAny(pad, B.block),
        crouch: ay > CROUCH_STICK || dd || padAny(pad, B.down),
        grapple: padAny(pad, B.grapple),
        emote: padAny(pad, B.emote),
        confirm: padButton(pad, BTN.A),
        left: dl || ax < -MENU_STICK,
        right: dr || ax > MENU_STICK,
        pause: padButton(pad, BTN.START),
    };
}

export function createInput(canvas) {
    const keys = new Set();



    const mouse = {
        x: 960,
        y: 540,
        left: false
    };


    let clickBuf = 0;
    let movedBuf = false;



    const typedBuf = [];




    const codeBuf = [];





    const freeText = (e) => {
        const el = e && e.target;
        return !!(el && typeof el.closest === 'function' && el.closest('[data-freetext]'));
    };


    const typing = (e) => {
        const el = e && e.target;
        const tag = el && el.tagName;
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(el && el.isContentEditable);
    };
    const shortcut = (e) => (e.ctrlKey || e.metaKey) && !MODIFIER.test(e.code || '');
    const prevent = (e) => PREVENTED.has(e.code) ||
        (!typing(e) && !shortcut(e) && isBound(e.code));

    document.addEventListener('keydown', (e) => {
        if (e.code === 'Escape') return;
        noteKbm();
        if (freeText(e)) return;
        if (prevent(e)) e.preventDefault();
        keys.add(e.code);
        if (!e.repeat) {

            if (!e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) learnKey(e.code, e.key);
            if (codeBuf.length < 16) codeBuf.push({
                code: e.code,
                key: e.key
            });




            if (e.key === 'Backspace' || e.key === 'Enter' || e.key === 'Tab' ||
                (e.key && e.key.length === 1)) {
                if (typedBuf.length < 16) typedBuf.push(e.key);
            }
        }
    });
    document.addEventListener('keyup', (e) => {
        if (e.code === 'Escape') return;
        if (!freeText(e) && prevent(e)) e.preventDefault();
        keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
        keys.clear();
        mouse.left = false;
    });








    const grabFocus = () => {
        try {
            if (!document.hasFocus()) window.focus();
        } catch (e) {}
    };
    window.addEventListener('pointerdown', grabFocus, true);
    window.addEventListener('mousedown', grabFocus, true);







    let rect = null;
    const dropRect = () => {
        rect = null;
    };
    window.addEventListener('resize', dropRect);
    if (typeof ResizeObserver === 'function') new ResizeObserver(dropRect).observe(canvas);
    let fracX = 0.5,
        fracY = 0.5;
    const toCanvas = (e) => {
        const r = rect || (rect = canvas.getBoundingClientRect());
        if (r.width > 0 && r.height > 0) {
            fracX = (e.clientX - r.left) / r.width;
            fracY = (e.clientY - r.top) / r.height;
            mouse.x = fracX * canvas.width;
            mouse.y = fracY * canvas.height;
        }
    };



    window.addEventListener('mousemove', (e) => {
        toCanvas(e);
        movedBuf = true;
        if (Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0) > 2) noteKbm();
    });



    const button = (e) => (e.button >= 0 && e.button <= 2 ? 'Mouse' + e.button : '');
    canvas.addEventListener('mousedown', (e) => {
        e.preventDefault();
        toCanvas(e);
        movedBuf = true;
        noteKbm();
        if (e.button === 0) {
            mouse.left = true;
            clickBuf++;
        }
        const code = button(e);
        if (code) {
            keys.add(code);
            if (codeBuf.length < 16) codeBuf.push({
                code,
                key: ''
            });
        }
    });
    window.addEventListener('mouseup', (e) => {
        if (e.button === 0) mouse.left = false;
        const code = button(e);
        if (code) keys.delete(code);
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());




    let wheelAcc = 0,
        wheelXAcc = 0;
    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1;
        wheelAcc += (e.deltaY || 0) * unit;
        wheelXAcc += (e.deltaX || 0) * unit;
    }, {
        passive: false
    });

    const players = [makeState(0), makeState(1)];
    const prev = [makePrev(), makePrev()];





    let touch = null;







    let seenVer = '';
    let twinVer = -1;
    let twins = {};


    const padHeld = [];




    let p1Dev = '';



    function commitButtons(s, pv, b, rebase) {
        if (rebase) {
            pv.crouch = !!b.crouch;
            pv.grapple = !!b.grapple;
            pv.jump = b.jump;
            pv.shoot = b.shoot;
            pv.block = b.block;
            pv.confirm = b.confirm;
            pv.left = b.left;
            pv.right = b.right;
            pv.pause = b.pause;
        }
        s.crouchHeld = !!b.crouch;
        s.crouchPressed = !!b.crouch && !pv.crouch;
        s.grappleHeld = !!b.grapple;
        s.grapplePressed = !!b.grapple && !pv.grapple;
        pv.crouch = !!b.crouch;
        pv.grapple = !!b.grapple;
        s.jumpHeld = b.jump;
        s.jumpPressed = b.jump && !pv.jump;
        s.shootHeld = b.shoot;
        s.shootPressed = b.shootTap || (b.shoot && !pv.shoot);
        s.blockPressed = b.block && !pv.block;
        s.confirmPressed = b.confirm && !pv.confirm;
        s.confirmHeld = !!b.confirm;
        s.leftPressed = b.left && !pv.left;
        s.rightPressed = b.right && !pv.right;
        s.pausePressed = b.pause && !pv.pause;
        if (rebase) pv.emote = !!b.emote;
        s.emotePressed = !!b.emote && !pv.emote;
        pv.emote = !!b.emote;
        pv.jump = b.jump;
        pv.shoot = b.shoot;
        pv.block = b.block;
        pv.confirm = b.confirm;
        pv.left = b.left;
        pv.right = b.right;
        pv.pause = b.pause;
    }

    const input = {
        players,

        heldCodes() {
            return new Set(keys);
        },





        holdKeys(codes) {
            for (const c of codes || [])
                if (typeof c === 'string' && c !== 'Escape') keys.add(c);
        },
        typedFrame: [],
        codesFrame: [],
        wheelFrame: 0,
        wheelXFrame: 0,


        pads: [],
        padSeat: [],
        padDownFrame: 0,

        aimMode: ['mouse', 'auto'],





        pointer: {
            x: 960,
            y: 540,
            clicked: false,
            moved: false,
            down: false,
            seen: false
        },

        update(game) {

            input.typedFrame = typedBuf.splice(0, typedBuf.length);
            input.codesFrame = codeBuf.splice(0, codeBuf.length);
            input.wheelFrame = wheelAcc;
            wheelAcc = 0;
            input.wheelXFrame = wheelXAcc;
            wheelXAcc = 0;

            if (!touch) {
                touch = createTouch(canvas, game);
                game.touch = touch;
            }



            const soft = touch.takeTyped();
            if (soft) input.typedFrame = input.typedFrame.concat(soft);

            const ptr = input.pointer;




            const tui = touch.drainUi();
            if (tui) {
                ptr.x = tui.x;
                ptr.y = tui.y;
                ptr.clicked = tui.clicks > 0;
                ptr.moved = tui.moved;
                ptr.down = tui.down;
                if (tui.moved || tui.clicks > 0) ptr.seen = true;
                clickBuf = 0;
                movedBuf = false;
            } else {
                mouse.x = fracX * canvas.width;
                mouse.y = fracY * canvas.height;



                const vw = (game.view && game.view.w) || 1920;
                const vs = canvas.width > 0 ? vw / canvas.width : 1;
                ptr.x = mouse.x * vs;
                ptr.y = mouse.y * vs;
                ptr.clicked = clickBuf > 0;
                ptr.moved = movedBuf;
                ptr.down = mouse.left;
                if (movedBuf || clickBuf > 0) ptr.seen = true;
                clickBuf = 0;
                movedBuf = false;
            }




            const net = game.net;
            const online = !!(game.online && net && net.playing && net.slot >= 0);
            const localIdx = online ? net.slot : 0;

            const raw = (typeof navigator !== 'undefined' && navigator.getGamepads) ?
                navigator.getGamepads() : [];
            const pads = [];
            for (let i = 0; i < raw.length; i++) {
                if (raw[i] && raw[i].connected) pads.push(raw[i]);
            }




            let downs = 0;
            for (let i = 0; i < pads.length; i++) {
                const pd = pads[i];
                let mask = 0;
                for (let b = 0; b < pd.buttons.length && b < 17; b++)
                    if (padButton(pd, b)) mask |= 1 << b;
                const axes = pd.axes || [];
                let stick = false;
                for (let a = 0; a < axes.length && a < 4; a++)
                    if (Math.abs(axes[a] || 0) > 0.5) stick = true;
                const fresh = mask & ~(padHeld[i] | 0);
                downs |= fresh;
                if (fresh || stick) notePad(pd.id);
                padHeld[i] = mask;
            }
            input.padDownFrame = downs;













            const solo = !online && game.state === 'tutorial';
            const hub = !online && (game.state === 'menu' || !game.state);
            const allP1 = online || solo || hub;
            const pad0 = touch.read(localIdx);
            const reads = pads.map(readPad);
            const p1Pad = allP1 ? mergePads(reads) : (reads.length >= 2 ? reads[0] : null);
            const p2Pad = allP1 ? null : (reads.length >= 2 ? reads[1] : (reads[0] || null));
            input.pads = pads;
            input.padSeat = pads.map((p, i) => (allP1 ? localIdx : pads.length >= 2 ? (i < 2 ? i : -1) : 1));


            const [K1, K2] = bindings();
            const ver = `${bindVersion()}:${padBindVersion()}:${allP1 ? 1 : 0}:${pads.length}`;
            const rebase = ver !== seenVer;
            seenVer = ver;
            if (twinVer !== ver) {
                twinVer = ver;
                twins = twinsOf(K1);
            }
            const held = (list) => {
                for (let i = 0; i < list.length; i++)
                    if (keys.has(list[i])) return true;
                return false;
            };


            const p1Key = (a) => held(K1[a]) || (solo && held(K2[a])) || (online && held(twins[a]));
            // A complete press/release can land between two input samples.
            const tapped = list => input.codesFrame.some(({code}) => list.includes(code));
            const acceptTaps = !rebase && (game.state === 'fighting' || game.state === 'tutorial');


            const s1 = players[localIdx];
            const kLeft = p1Key('left');
            const kRight = p1Key('right');
            const kUp = p1Key('up');
            const kDown = p1Key('down');
            let mX = (kRight ? 1 : 0) - (kLeft ? 1 : 0);
            let mY = (kDown ? 1 : 0) - (kUp ? 1 : 0);
            if (p1Pad) {
                mX += p1Pad.moveX;
                mY += p1Pad.moveY;
            }
            if (pad0) {
                mX += pad0.moveX;
                mY += pad0.moveY;
            }
            s1.moveX = clamp(mX, -1, 1);
            s1.moveY = clamp(mY, -1, 1);
            s1.crouchHeld = kDown || !!(p1Pad && p1Pad.crouch) || !!(pad0 && pad0.crouch);
            const aimPad = (pad0 && pad0.aimActive) ? pad0 : p1Pad;
            s1.aimMag = aimPad ? aimPad.aimMag : 0;
            s1.stickX = aimPad ? aimPad.aimX : 0;
            s1.stickY = aimPad ? aimPad.aimY : 0;



            const st = game.state;
            const fightLive = st === 'fighting' || st === 'spawning' || st === 'roundEnd' || st === 'tutorial';
            if (st === 'menu' || st === 'ready' || !st) p1Dev = '';
            if (fightLive && !tui && (ptr.moved || ptr.clicked)) p1Dev = 'mouse';
            if (p1Pad && p1Pad.aimActive) p1Dev = 'stick';
            const p1Stick = p1Dev === 'stick' || (!p1Dev && !!p1Pad && (allP1 ? padActive() : true));





            if (aimPad && aimPad.aimActive) {
                const a = norm(aimPad.aimX, aimPad.aimY);
                s1.aimX = a.x;
                s1.aimY = a.y;
                s1.aimPt = false;
            } else if (p1Stick && !pad0) {
                s1.aimPt = false;
                const pl = game.players && game.players[localIdx];
                if (pl && Math.hypot(s1.aimX, s1.aimY) < 1e-6) {
                    s1.aimX = pl.facing >= 0 ? 1 : -1;
                    s1.aimY = 0;
                }
            } else {
                const pl = game.players && game.players[localIdx];
                const cam = game.camera;
                s1.aimPt = false;
                if (pl && cam && cam.screenToWorld) {
                    const w = cam.screenToWorld(mouse.x, mouse.y);
                    if (Number.isFinite(w.x) && Number.isFinite(w.y)) {
                        s1.aimWX = w.x;
                        s1.aimWY = w.y;
                        s1.aimPt = true;
                    }
                    const dx = w.x - pl.x,
                        dy = w.y - pl.y;
                    if (dx * dx + dy * dy > 1e-6) {
                        const a = norm(dx, dy);
                        s1.aimX = a.x;
                        s1.aimY = a.y;
                    }
                } else if (pl) {
                    s1.aimX = pl.facing >= 0 ? 1 : -1;
                    s1.aimY = 0;
                }

            }




            const pv1 = prev[localIdx] || (prev[localIdx] = makePrev());

            commitDash(s1, pv1, s1.moveX, Date.now(), rebase);
            commitButtons(s1, pv1, {
                crouch: s1.crouchHeld,
                grapple: p1Key('grapple') || !!(p1Pad && p1Pad.grapple) || !!(pad0 && pad0.grapple),
                jump: p1Key('jump') || !!(p1Pad && p1Pad.jump) || !!(pad0 && pad0.jump),
                shoot: p1Key('shoot') || !!(p1Pad && p1Pad.shoot) || !!(pad0 && pad0.shoot),
                shootTap: acceptTaps && (tapped(K1.shoot) || (solo && tapped(K2.shoot)) ||
                    (online && tapped(twins.shoot))),
                block: p1Key('block') || !!(p1Pad && p1Pad.block) || !!(pad0 && pad0.block),
                confirm: p1Key('select') || !!(p1Pad && p1Pad.confirm),
                left: kLeft || !!(p1Pad && p1Pad.left),
                right: kRight || !!(p1Pad && p1Pad.right),
                pause: p1Key('pause') || !!(p1Pad && p1Pad.pause),
                emote: !!(p1Pad && p1Pad.emote),
            }, rebase);




            if (!online && !solo) {
                const s2 = players[1];
                const aLeft = held(K2.left),
                    aRight = held(K2.right);
                const aUp = held(K2.up),
                    aDown = held(K2.down);
                let m2X = (aRight ? 1 : 0) - (aLeft ? 1 : 0);
                let m2Y = (aDown ? 1 : 0) - (aUp ? 1 : 0);
                if (p2Pad) {
                    m2X += p2Pad.moveX;
                    m2Y += p2Pad.moveY;
                }
                s2.moveX = clamp(m2X, -1, 1);
                s2.moveY = clamp(m2Y, -1, 1);
                s2.crouchHeld = aDown || !!(p2Pad && p2Pad.crouch);
                s2.aimMag = p2Pad ? p2Pad.aimMag : 0;
                s2.stickX = p2Pad ? p2Pad.aimX : 0;
                s2.stickY = p2Pad ? p2Pad.aimY : 0;



                if (p2Pad && p2Pad.aimActive) {
                    const a = norm(p2Pad.aimX, p2Pad.aimY);
                    s2.aimX = a.x;
                    s2.aimY = a.y;
                }
                commitDash(s2, prev[1], s2.moveX, Date.now(), rebase);
                commitButtons(s2, prev[1], {
                    crouch: s2.crouchHeld,
                    grapple: held(K2.grapple) || !!(p2Pad && p2Pad.grapple),
                    jump: held(K2.jump) || !!(p2Pad && p2Pad.jump),
                    shoot: held(K2.shoot) || !!(p2Pad && p2Pad.shoot),
                    shootTap: acceptTaps && tapped(K2.shoot),
                    block: held(K2.block) || !!(p2Pad && p2Pad.block),
                    confirm: held(K2.select) || !!(p2Pad && p2Pad.confirm),
                    left: aLeft || !!(p2Pad && p2Pad.left),
                    right: aRight || !!(p2Pad && p2Pad.right),
                    pause: held(K2.pause) || !!(p2Pad && p2Pad.pause),
                }, rebase);
            }







            const mode = input.aimMode;
            if (online || solo) {
                mode[localIdx] = p1Stick ? 'stick' : 'mouse';
            } else {
                const shared = !p2Pad;
                mode[1] = shared ? 'auto' : 'stick';
                mode[0] = shared ? 'auto' : p1Stick ? 'stick' : p1Dev === 'mouse' ? 'mouse' : 'auto';
            }





            if (game.autoAim !== false && game.state === 'fighting' && game.players) {
                for (let i = 0; i < 2; i++) {
                    if (mode[i] !== 'auto') continue;
                    const shooter = game.players[i];
                    const foe = game.players[1 - i];
                    if (!shooter || shooter.dead || !shooter.stats) continue;
                    if (!foe || foe.dead) continue;
                    const a = solveAim(shooter.stats, shooter.x, shooter.y, foe.x, foe.y);
                    players[i].aimX = a.x;
                    players[i].aimY = a.y;
                    players[i].aimPt = false;
                }
            }
        },
    };

    return input;
}

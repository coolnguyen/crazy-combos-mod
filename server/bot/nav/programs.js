/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */










const RUNS = [0, 6, 15, 27];
const JUMPS = [0, 2, 6, 10, 16];
const AIRS = ['hold', 'stop', 'back', 'late', 'climb'];
const KS = [6, 15, 25];
const SLIDE_RUNS = [8, 16, 30, 50];


export const PROGRAMS = (() => {
    const out = [];
    for (const d of [-1, 1]) {
        for (const run of RUNS) {
            for (const jump of JUMPS) {
                for (const air of AIRS) {
                    if (air === 'climb') {
                        if (jump) out.push({
                            d,
                            run,
                            jump,
                            air,
                            k: 0
                        });
                        continue;
                    }
                    if (air === 'hold') {
                        out.push({
                            d,
                            run,
                            jump,
                            air,
                            k: 0
                        });
                        continue;
                    }
                    if (!jump && air === 'late') continue;
                    for (const k of KS) out.push({
                        d,
                        run,
                        jump,
                        air,
                        k
                    });
                }
            }
        }
    }




    for (const d of [-1, 1]) {
        for (const run of SLIDE_RUNS) out.push({
            d,
            run,
            jump: 0,
            air: 'slide',
            k: 0,
            slide: true
        });
    }



    for (const d of [-1, 1]) {
        for (const jump of [10, 16])
            for (const k of [16, 22, 30, 45]) out.push({
                d,
                run: 0,
                jump,
                air: 'chimney',
                k
            });
    }
    return out;
})();









export function createRunner(prog, carry = false, slabs = null, fs = 1) {
    let f = 0;
    let phase = prog.run > 0 ? 'run' : 'launch';
    let airF = 0;
    let jumpF = 0;
    let holdLeft = 0;
    let wallJumps = 0;
    let wasAir = false;
    let brakeF = 0;
    let settleF = 0;
    let prevHeld = false;
    const d = prog.d;
    let cd = d;

    if (prog.slide) return slideRunner(prog, slabs, fs);

    return function step(p) {
        f += fs;
        let moveX = 0,
            jumpHeld = false;
        if (phase === 'run') {
            moveX = d;
            if (f >= prog.run) phase = 'launch';
            if (!p.grounded) {
                phase = 'air';
                wasAir = true;
            }
        } else if (phase === 'launch') {
            moveX = d;
            if (prog.jump && p.grounded) {
                jumpHeld = true;
                holdLeft = prog.jump - fs;
                jumpF = 0;
                phase = 'air';
            } else if (!prog.jump) {

                if (!p.grounded) {
                    phase = 'air';
                    wasAir = true;
                } else if (f > prog.run + 90) phase = 'brake';
            } else {
                phase = 'brake';
            }
        } else if (phase === 'air') {
            jumpF += fs;
            if (!p.grounded) {
                wasAir = true;
                airF += fs;
            }
            if (holdLeft > 0) {
                jumpHeld = true;
                holdLeft -= fs;
            }
            switch (prog.air) {
                case 'hold':
                    moveX = d;
                    break;
                case 'stop':
                    moveX = airF < prog.k ? d : 0;
                    break;
                case 'back':
                    moveX = airF < prog.k ? d : -d;
                    break;
                case 'late':
                    moveX = airF < prog.k ? 0 : d;
                    break;
                case 'chimney':




                    moveX = jumpF < prog.k ? cd : Math.abs(p.vx) > 120 ? -Math.sign(p.vx) : 0;
                    if (!p.grounded && p.wallTouch !== 0 && p.jumpsLeft > 0 && holdLeft <= 0 && !prevHeld && jumpF >= 6 && wallJumps < 10) {
                        jumpHeld = true;
                        holdLeft = 12 - fs;
                        jumpF = 0;
                        wallJumps++;
                        cd = -p.wallTouch;
                    }
                    break;
                case 'climb':
                    moveX = d;
                    if (!p.grounded && p.wallTouch !== 0 && p.jumpsLeft > 0 && holdLeft <= 0 && !prevHeld && jumpF >= 8 && wallJumps < 5) {
                        jumpHeld = true;
                        holdLeft = 12 - fs;
                        jumpF = 0;
                        wallJumps++;
                    }
                    break;
            }
            if (wasAir && p.grounded) {
                if (carry) return {
                    moveX: d,
                    jumpHeld: false,
                    crouch: false,
                    done: true
                };
                phase = 'brake';
            }
            if (!wasAir && jumpF > 20 && p.grounded) phase = 'brake';
        }
        if (phase === 'brake') {
            brakeF += fs;
            if (Math.abs(p.vx) > 60) moveX = p.vx > 0 ? -1 : 1;
            else moveX = 0;
            if (p.grounded && Math.abs(p.vx) < 30) settleF += fs;
            else settleF = 0;
        }
        prevHeld = jumpHeld;
        const done = (phase === 'brake' && settleF >= 3) || brakeF > 60 || f > 300;
        return {
            moveX,
            jumpHeld,
            crouch: false,
            done
        };
    };
}


export function ceilingOver(p, slabs, h) {
    const foot = p.y + (p.bodyRadius || p.radius);
    const half = p.radius * 0.9;
    for (const s of slabs || []) {
        if (s.x > p.x + half || s.x + s.w < p.x - half) continue;
        const b = s.y + s.h;
        if (b > foot - h && b <= foot - 2) return true;
    }
    return false;
}


export function floorAhead(p, slabs, d, dist) {
    const foot = p.y + (p.bodyRadius || p.radius);
    const x = p.x + d * dist;
    for (const s of slabs || []) {
        if (x >= s.x && x <= s.x + s.w && Math.abs(s.y - foot) < 8) return true;
    }
    return false;
}








function slideRunner(prog, slabs, fs = 1) {
    const d = prog.d;
    let f = 0,
        phase = 'run',
        entered = false,
        wasUnder = false,
        clearF = 0,
        brakeF = 0,
        settleF = 0,
        airY = 0;
    return function step(p) {
        f += fs;
        let moveX = d,
            crouch = false,
            jumpHeld = false;
        if (phase === 'run' && f >= prog.run) phase = 'slide';
        if (phase === 'slide') {
            const under = p.slideStuck || ceilingOver(p, slabs, p.radius * 2 + 4);
            if (p.sliding || p.slideStuck) entered = true;
            if (under) {
                wasUnder = true;
                clearF = 0;
            }
            if (!p.grounded && !p.slideStuck) {
                phase = 'air';
                airY = p.y;
            } else if (entered && !p.sliding && !p.slideStuck) phase = 'brake';
            else if (!entered && f > prog.run + 40) phase = 'brake';
            else if (entered && wasUnder && !under) {

                moveX = 0;
                crouch = true;

                if ((clearF += fs) >= 3 && floorAhead(p, slabs, d, 160) && !ceilingOver(p, slabs, p.radius * 2 + 140)) {
                    jumpHeld = true;
                    phase = 'air';
                    airY = -1e9;
                }
            } else crouch = true;
        } else if (phase === 'air') {


            moveX = p.y > airY + p.radius && Math.abs(p.vx) > 60 ? (p.vx > 0 ? -1 : 1) : 0;
            if (p.grounded) phase = 'brake';
        }
        if (phase === 'brake') {
            brakeF += fs;
            moveX = Math.abs(p.vx) > 60 ? (p.vx > 0 ? -1 : 1) : 0;
            if (p.grounded && Math.abs(p.vx) < 30) settleF += fs;
            else settleF = 0;
        }
        const done = (phase === 'brake' && settleF >= 3) || brakeF > 90 || f > SLIDE_MAX_F;
        return {
            moveX,
            jumpHeld,
            crouch,
            done
        };
    };
}

export const SLIDE_MAX_F = 720;
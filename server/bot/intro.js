/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */














































const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export const INTRO_EASE = {
    e0: 0.7,
    gain: 0.4,
    fire: 0.8,
    draw: 0.6,
    dodge: 0.8,
    react: 200,
    lead: 0.7,
    tap: 0.5,
    slew: 0.6,
    tNorm: 0.22,
    tGift: 0.7,
    tAfter: 0.1,
    giftE: 0.2,
    afterE: 0.85,
    mercy: 1.15,
    mercyMp: 1.55,
};











export function beginnerEase(skill, l) {
    const E = INTRO_EASE;
    const v = clamp(l, 0, 1);
    for (const P of [skill.params, skill.anchor]) {
        if (!P) continue;
        P.reactionMs += E.react * v;
        P.blockSkill = Math.min(P.blockSkill, 0.08) * (1 - v) * 0.5;
    }
    skill.ease = {
        fire: Math.max(0.05, 1 - E.fire * v),
        draw: E.draw * v,
        dodge: Math.max(0, 1 - E.dodge * v),
        lead: Math.max(0, 1 - E.lead * v),
        tap: E.tap * v,
        slew: Math.max(0.15, 1 - E.slew * v),
    };
    return skill;
}











export function createIntroDirector({
    skill,
    mySlot = 1,
    intro = null,
    log = () => {},
    e0 = INTRO_EASE.e0
}) {



    if (!intro || !((intro.match | 0) === 1 || intro.win) || !skill || skill.maxed) return null;
    const P = skill.params;
    const base = { ...P
    };
    const ease = {
        fire: 1,
        draw: 0,
        dodge: 1,
        lead: 1,
        tap: 0,
        slew: 1
    };
    skill.ease = ease;
    skill.onFlow = () => {};
    let e = e0,
        bump = 0,
        L = -1;
    let last2 = null;
    let pts = [0, 0],
        ptw = 3;

    function apply() {






        const mercy = pts[0] >= allow() && pts[0] >= pts[1];
        const cap = pts[0] >= ptw - 1 ? INTRO_EASE.mercyMp : INTRO_EASE.mercy;
        const l = mercy ? clamp(e + bump + (cap - 1), 0, cap) : clamp(e + bump, 0, 1);
        if (Math.abs(l - L) < 0.01) return;
        L = l;
        P.reactionMs = base.reactionMs + INTRO_EASE.react * l;
        P.aimJitterDeg = base.aimJitterDeg;
        P.blockSkill = Math.min(base.blockSkill, 0.08) * (1 - l) * 0.5;
        ease.fire = Math.max(0.05, 1 - INTRO_EASE.fire * l);
        ease.draw = INTRO_EASE.draw * l;
        ease.dodge = Math.max(0, 1 - INTRO_EASE.dodge * l);
        ease.lead = Math.max(0, 1 - INTRO_EASE.lead * l);
        ease.tap = INTRO_EASE.tap * l;
        ease.slew = Math.max(0.15, 1 - INTRO_EASE.slew * l);
    }




    const allow = () => (ptw >= 4 ? ptw - 2 : 1);

    function target() {
        if (pts[0] >= allow()) return INTRO_EASE.tAfter;
        if (pts[1] >= ptw - 1) return INTRO_EASE.tGift;


        return ptw >= 4 ? clamp(0.9 * allow() / (allow() + ptw), 0.2, 0.4) : INTRO_EASE.tNorm;
    }

    function snap() {
        if (pts[0] >= allow()) e = Math.max(e, INTRO_EASE.afterE);
        else if (pts[1] >= ptw - 1) e = Math.min(e, INTRO_EASE.giftE);
    }
    apply();
    const tag = (intro.match | 0) === 1 ? 'intro 1' : 'eased win';
    log(`${tag}: director on (ease ${L.toFixed(2)})`);

    const director = {
        get level() {
            return L;
        },
        get e() {
            return e;
        },
        target,

        onFlow(f) {
            if (!f || !Array.isArray(f.points) || !Array.isArray(f.half)) return;
            if (typeof f.ptw === 'number' && f.ptw > 0) ptw = f.ptw | 0;
            let foe = -1,
                foePts = -1;
            for (let i = 0; i < f.points.length; i++)
                if (i !== mySlot && (f.points[i] | 0) > foePts) {
                    foe = i;
                    foePts = f.points[i] | 0;
                }
            if (foe < 0) return;
            const now2 = [(f.points[mySlot] | 0) * 2 + (f.half[mySlot] | 0), foePts * 2 + (f.half[foe] | 0)];
            if (!last2 || now2[0] + now2[1] < last2[0] + last2[1]) {
                last2 = now2;
                pts = [f.points[mySlot] | 0, foePts];
                snap();
                apply();
                return;
            }


            const botWon = now2[0] > last2[0],
                foeWon = now2[1] > last2[1];
            if (botWon === foeWon) {
                last2 = now2;
                pts = [f.points[mySlot] | 0, foePts];
                return;
            }
            const t = target();
            e = clamp(e + INTRO_EASE.gain * ((botWon ? 1 : 0) - t), 0, 1);
            bump = 0;
            last2 = now2;
            pts = [f.points[mySlot] | 0, foePts];
            snap();
            apply();
            log(`${tag}: ${botWon ? 'bot' : 'player'} won a battle (target ${t}) → ease ${L.toFixed(2)} at ${pts[0]}-${pts[1]}`);
        },

        tick(me, foe) {
            if (!me || !foe || me.dead || foe.dead) return;
            const adv = me.hp / Math.max(1, me.maxHp) - foe.hp / Math.max(1, foe.maxHp);
            const t = target();
            let want = 0;
            if (t < 0.5 && adv > 0.2) want = Math.min(0.5, (adv - 0.2) * 1.5);
            else if (t > 0.5 && adv < -0.3) want = -0.3;

            bump += (want - bump) * 0.25;
            apply();
        },
    };
    return director;
}
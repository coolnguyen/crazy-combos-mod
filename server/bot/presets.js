/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





















export const NEUTRAL = {
    rangeMul: 1,
    fireMinPAdd: 0,
    aggressionAdd: 0,
    coverMul: 1,
    heightMul: 1,
    exposureMul: 1,
    lineMul: 1,
    holdMul: 1,
    spotEveryMul: 1,
    strafeMul: 1,
    stillMul: 1,
    hopMul: 1,
    punishMul: 1,
    hideMul: 1,
    lineDodgeMul: 1,
    peekShots: 0,
    baitBlock: false,
};

export const PRESETS = {
    standard: {
        desc: 'Balanced default: hold a good firing spot at the preferred range.',
    },
    keepMoving: {
        desc: 'Never stand still: constant strafing and hopping, re-picks spots often, does not trust cover. For opponents whose shots drill walls, curve around them (Sneaky), home in, are remote-steered, bounce around corners or explode.',
        holdMul: 0,
        spotEveryMul: 0.5,
        strafeMul: 0.55,
        stillMul: 0,
        hopMul: 2.2,
        coverMul: 0.3,
        exposureMul: 0.4,
        lineDodgeMul: 1.3,
    },
    peek: {
        desc: 'Shoot then hide: fire a couple of volleys from cover, duck out of line, come back. Picky shots. For one-shot / huge-damage or very fast bullets.',
        peekShots: 2,
        fireMinPAdd: 0.1,
        coverMul: 2.2,
        exposureMul: 1.8,
        hideMul: 1.6,
        lineDodgeMul: 1.4,
        rangeMul: 1.1,
    },
    rush: {
        desc: 'Close the distance fast and stay in their face, always punish reloads. For slow reloads, long-range snipers, low-hp or big single-shot builds that struggle up close.',
        rangeMul: 0.45,
        aggressionAdd: 0.25,
        fireMinPAdd: -0.08,
        punishMul: 2,
        hideMul: 0.3,
        holdMul: 0.4,
        coverMul: 0.5,
    },
    kite: {
        desc: 'Keep maximum distance and back off when they close in. For Buckshot/Barrage, many pellets, Chilling Presence, Radiance, Life Stealer and other close-range builds.',
        rangeMul: 1.6,
        heightMul: 1.5,
        punishMul: 0.4,
        hopMul: 1.3,
        stillMul: 0.5,
    },
    baitBlock: {
        desc: 'Wait out their block: hold fire while their block is ready, commit hard when it is on cooldown. For heavy single-shot builds that rely on blocking/parrying.',
        baitBlock: true,
        fireMinPAdd: 0.05,
        punishMul: 1.5,
    },
    highGround: {
        desc: 'Take and hold tall positions, shoot down. For bouncy / low-arc builds and opponents who fight from the floor.',
        heightMul: 3.5,
        holdMul: 1.4,
        rangeMul: 1.15,
        coverMul: 1.2,
    },
};
export const PRESET_NAMES = Object.keys(PRESETS);


export function presetDials(name) {
    const p = PRESETS[name] || PRESETS.standard;
    const out = { ...NEUTRAL
    };
    for (const k of Object.keys(NEUTRAL))
        if (p[k] !== undefined) out[k] = p[k];
    return out;
}
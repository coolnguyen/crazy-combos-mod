/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */



















































































































































































































import {
    sfx as shoot
} from './shoot.js';
import {
    sfx as jump
} from './jump.js';
import {
    sfx as explode
} from './explode.js';

import {
    sfx as shootVolley
} from './shootVolley.js';
import {
    sfx as dryFire
} from './dryFire.js';

import {
    sfx as step
} from './step.js';
import {
    sfx as land
} from './land.js';
import {
    sfx as thruster
} from './thruster.js';

import {
    sfx as bombFuse
} from './bombFuse.js';
import {
    sfx as bombPlant
} from './bombPlant.js';
import {
    sfx as cloudSpawn
} from './cloudSpawn.js';
import {
    sfx as drain
} from './drain.js';

import {
    sfx as hit
} from './hit.js';
import {
    sfx as edgeHit
} from './edgeHit.js';
import {
    sfx as edgeBounce
} from './edgeBounce.js';
import {
    sfx as block
} from './block.js';
import {
    sfx as parry
} from './parry.js';
import {
    sfx as stab
} from './stab.js';
import {
    sfx as kill
} from './kill.js';
import {
    sfx as dotTick
} from './dotTick.js';

import {
    sfx as comboStep
} from './comboStep.js';
import {
    sfx as comboBreak
} from './comboBreak.js';

import {
    sfx as reload
} from './reload.js';
import {
    sfx as revive
} from './revive.js';
import {
    sfx as wave
} from './wave.js';
import {
    sfx as roundStart
} from './roundStart.js';
import {
    sfx as roundWin
} from './roundWin.js';
import {
    sfx as cardHover
} from './cardHover.js';
import {
    sfx as cardSelect
} from './cardSelect.js';
import {
    sfx as levelUp
} from './levelUp.js';
import {
    sfx as coin
} from './coin.js';
import {
    sfx as kaching
} from './kaching.js';
import {
    sfx as soulTick
} from './soulTick.js';
import {
    sfx as packDrop
} from './packDrop.js';
import {
    sfx as packRip
} from './packRip.js';
import {
    sfx as packBurst
} from './packBurst.js';

import {
    sfx as stimTake
} from './stimTake.js';
import {
    sfx as stimTick
} from './stimTick.js';
import {
    sfx as stimReady
} from './stimReady.js';
import {
    sfx as partyInvite
} from './partyInvite.js';
import {
    sfx as partyJoin
} from './partyJoin.js';
import {
    sfx as partyLeave
} from './partyLeave.js';
import {
    sfx as friendOnline
} from './friendOnline.js';
import {
    sfx as friendMade
} from './friendMade.js';

const ENTRIES = {
    shoot,
    jump,
    explode,

    shootVolley,
    dryFire,

    step,
    land,
    thruster,

    bombFuse,
    bombPlant,
    cloudSpawn,
    drain,

    hit,
    edgeHit,
    edgeBounce,
    block,
    parry,
    stab,
    kill,
    dotTick,

    comboStep,
    comboBreak,

    reload,
    revive,
    wave,
    roundStart,
    roundWin,
    cardHover,
    cardSelect,
    levelUp,
    coin,

    kaching,
    soulTick,

    packDrop,
    packRip,
    packBurst,

    stimTake,
    stimTick,
    stimReady,

    partyInvite,
    partyJoin,
    partyLeave,
    friendOnline,
    friendMade,
};


export const SFX_SPECS = {};
for (const k of Object.keys(ENTRIES)) {
    if (ENTRIES[k] && typeof ENTRIES[k] === 'object') SFX_SPECS[k] = ENTRIES[k];
}


export function sfxNames() {
    return Object.keys(SFX_SPECS);
}


export function hasSfx(name) {
    return Object.prototype.hasOwnProperty.call(SFX_SPECS, name);
}
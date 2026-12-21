/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






























import {
    isTouch
} from '../device.js';
import {
    N_,
    t
} from '../../i18n.js';
import {
    padActive,
    padText
} from '../../core/pad.js';
import {
    padHint
} from '../hints.js';
import {
    actionLabel
} from '../../core/bindings.js';





export const LINES = {






    aboard: N_("Welcome aboard! Just follow the path."),




    arena: N_("Well now. Welcome to the Forge. Let's see you move."),
    moveDone: N_("There you go."),
    jump: N_("See that ring of fire? Put yourself through it. And hold your jump. A tap won't reach."),
    jumpNudge: N_("Get under it first. Then hold your jump, all the way up."),
    jumpDone: N_("That's the way."),
    slide: N_("Down you come. Now get your speed up, and hold that slide. Nice and long."),
    slideNudge: N_("You need a run up. Can't slide standing still."),
    slideDone: N_("Now you're moving."),
    block: N_("Right. I'm standing a trainer up down the other end. He's going to shoot at you."),
    block2: N_("Don't you dare run. Block it. Right as the ring closes."),
    blockEarly: N_("Too early. Wait for the ring."),
    blockHit: N_("That's what getting hit feels like. Block it."),
    blockDone: N_("Blocked. And a block sends it straight back at them. Remember that."),
    dummy: N_("Now. There's a dummy on the far side. Get yourself over there. Mind the lava."),
    dummy2: N_("Line it up, and put it down."),
    reload: N_("Three shots to a magazine. She reloads herself. Just don't get caught empty."),
    dummyMiss: N_("Lead it. The shot drops on its way out."),
    dummyDone: N_("Dead. That's the whole job, right there."),
    done: N_("Well now. You passed."),
    done3: N_("Out there they hit back. Go on. Go find yourself a real one."),


    name: N_("One more thing. Nobody fights under a name like that. Pick yourself one."),
    nameDone: N_("Hah. That'll do just fine."),
    nameSkip: N_("Suit yourself. Keep it, then."),
    nameBad: N_("Now now. There's children in here. Pick something you'd say in front of your mother."),
    play: N_("Good. Now hit PLAY."),
    online: N_("Online. That's where the real ones are."),
    quick: N_("Quick match. That finds you somebody to hit."),












    m1intro: N_("So you've found yourself a real one. Mind yourself, they hit back. Win enough rounds and the match is yours."),
    m1intro2: N_("Keep moving. Use your slide. And aim high, the shot drops."),
    m1cards: N_("Pick a card. It stays with you the whole match, so read it before you take it."),
    m1killWin: N_("There. You're a natural. Keep at it, it's two of those to the round."),
    m1killLoss: N_("Close. Don't let it rattle you. It's two of those to the round, so you're still in it."),
    m1pointWin: N_("Round's yours. And because you won it, they get the card. That's how it stays honest."),
    m1pointLoss: N_("Unlucky. You lost the round, so you draw. Take something that works with what you've already got."),
    m1matchPt: N_("Match point. One more round and it's yours."),
    m1theirPt: N_("They're one round off winning it. Dig in."),
    m1endWin: N_("Congratulations. You won it, and you won it on your own."),
    m1endLoss: N_("Lost it. Everybody does, and it's the losing that teaches you anything."),
    m1endOut: N_("You're on your own from here. Level up and more cards come to you, and better fighters come looking."),
    m1endShop: N_("That's the game from here. Play matches, earn coins, rank up. Coins buy card packs, and a new look, in the shop. And get good, because better fighters come looking."),




    tipCreate: N_("Your own room, your own rules. Public and strangers wander in. Private, and it's yours and whoever you hand the code to."),
    tipBrowse: N_("Every room with its door open. Mind the rules before you knock. Got a code off somebody? Box is down there."),
    tipShop: N_("Coins you've earned, spent on nothing useful whatsoever. Emotes on this tab."),
    tipShop2: N_("Everything you can wear is under COSMETICS. Not one bit of it makes you fight better. That's rather the point."),






    tipCards: N_("Card packs, on this tab. The dearer the pack, the better your chances of a pink one."),
    tipCards2: N_("Emotes and cosmetics are next along, for looks only. Your cards, and any packs you've not opened, live under INVENTORY."),






    packGift: N_("Every card you use in a match comes out of a pack. Here's four, free, to start you off."),
    packRarity: N_("Grey is common, blue is uncommon. Pink is rare, the best there is, and it only comes from packs you buy."),
    packGrid: N_("These are your cards. In a match, you only get to pick from the cards you own."),


    packGrid2: N_("Plenty more out there to collect. Play matches to earn coins, then spend them on packs in the shop."),


    wrong: N_("Not that one. Follow the light."),
    idle: N_("Any time you like."),






    koFirst: N_("First kill!"),
    koDouble: N_("Double kill!"),
    koDisgrace: N_("Disgraceful!"),
    koDogfight: N_("Dog fight!"),
};









export const SPOKEN = [
    'aboard', 'dummy2', 'moveDone', 'jumpDone', 'done', 'done3', 'idle',
    'm1endWin', 'm1endLoss', 'm1endOut', 'm1endShop',
    'm1intro', 'm1intro2', 'm1cards', 'm1killWin', 'm1killLoss', 'm1pointWin', 'm1pointLoss',
    'm1matchPt', 'm1theirPt',
    'tipCreate', 'tipBrowse', 'tipShop', 'tipShop2', 'tipCards', 'tipCards2',
    'nameBad',
    'packGift', 'packRarity', 'packGrid', 'packGrid2',
];










export const PACKS = {};









export const CAST = {
    koFirst: 'announcer',
    koDouble: 'announcer',
    koDisgrace: 'announcer',
    koDogfight: 'announcer',
};


export function castOf(id) {
    return CAST[id] || 'smith';
}










const TEXT = {



    shoot: [N_('CLICK TO SHOOT'), N_('PUSH THE RIGHT STICK TO AIM AND SHOOT')],

    eachShot: [N_('CLICK FOR EACH SHOT'), N_('LET GO OF THE RIGHT STICK, THEN PUSH IT AGAIN')],
    holdIt: [N_('HOLD IT DOWN'), N_('KEEP PUSHING THE RIGHT STICK')],
    reload: [N_('RELOADING'), N_('RELOADING')],

    three: [N_('HIT ALL THREE'), N_('HIT ALL THREE')],
    all: [N_('HIT EVERYTHING'), N_('HIT EVERYTHING')],

    legend: [N_('A / D  MOVE     SPACE  JUMP     S  SLIDE     RMB / SHIFT  BLOCK'),
        N_('LEFT STICK MOVES  ·  PUSH IT UP TO JUMP  ·  RIGHT STICK AIMS AND FIRES  ·  TAP BLOCK TO SHIELD')
    ],
};








const PAD_TEXT = {
    shoot: [N_('PRESS {btn} TO SHOOT'), '[@shoot]'],
    eachShot: [N_('PRESS {btn} FOR EACH SHOT'), '[@shoot]'],
    legend: {
        pairs: [
            ['[LSTICK]', N_('MOVE')],
            ['[@jump]', N_('JUMP')],
            ['[LSTICK] ▼', N_('SLIDE')],
            ['[@block]', N_('BLOCK')]
        ]
    },
};


export function textFor(key) {
    if (key === 'climb') return climbText();
    const pair = TEXT[key];
    if (!pair) return '';
    if (isTouch()) return t(pair[1]);
    const pad = PAD_TEXT[key];
    if (pad && padActive()) return pad.pairs ? padHint(pad.pairs) : t(pad[0], {
        btn: padText(pad[1])
    });
    return t(pair[0]);
}






function climbText() {
    if (padActive()) return padHint([
        ['[LSTICK]', N_('MOVE')],
        ['[@jump]', N_('JUMP')]
    ]);





    if (isTouch()) return `${t('PUSH THE LEFT STICK LEFT AND RIGHT TO MOVE')}\n${t('PUSH THE LEFT STICK UP TO JUMP')}`;
    const l = actionLabel(0, 'left'),
        r = actionLabel(0, 'right');
    const move = l && r ? `${l} / ${r}` : 'A / D';
    return `${move}  ${t('MOVE')}     ${actionLabel(0, 'jump') || t('SPACE')}  ${t('JUMP')}`;
}

export {
    TEXT as _TEXT
};
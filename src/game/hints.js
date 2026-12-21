/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

































import {
    isTouch
} from './device.js';
import {
    t,
    N_
} from '../i18n.js';
import {
    padActive,
    padText
} from '../core/pad.js';

const HINTS = {

    choose: [N_('A / D  CHOOSE     SPACE  SELECT'), N_('TAP TO CHOOSE'), [
        ['[DPAD]', N_('CHOOSE')],
        ['[A]', N_('SELECT')]
    ]],
    chooseBack: [N_('A / D  CHOOSE     SPACE  SELECT     BACKSPACE  BACK'), N_('TAP TO CHOOSE'), [
        ['[DPAD]', N_('CHOOSE')],
        ['[A]', N_('SELECT')],
        ['[B]', N_('BACK')]
    ]],


    chooseCard: [
        [
            ['W A S D', N_('CHOOSE')],
            [N_('SPACE'), N_('SELECT')],
            [N_('BACKSPACE'), N_('BACK')]
        ], N_('TAP TO CHOOSE'), [
            ['[DPAD]', N_('CHOOSE')],
            ['[A]', N_('SELECT')],
            ['[B]', N_('BACK')]
        ]
    ],
    chooseV: [N_('W / S OR MOUSE TO CHOOSE  ·  SPACE / CLICK TO CONFIRM'), N_('TAP AN OPTION'), [
        ['[DPAD]', N_('CHOOSE')],
        ['[A]', N_('CONFIRM')]
    ]],
    back: [N_('BACKSPACE  BACK TO MENU'), '', [
        ['[B]', N_('BACK TO MENU')]
    ]],
    cancel: [N_('BACKSPACE  CANCEL'), N_('TAP CANCEL'), [
        ['[B]', N_('CANCEL')]
    ]],


    start: [N_('PRESS  SPACE  /  Ⓐ   TO START'), N_('TAP TO START'), [
        ['[A]', N_('START')]
    ]],
    resume: [N_('PRESS  SPACE  /  Ⓐ   TO RESUME'), N_('TAP TO RESUME'), [
        ['[A]', N_('RESUME')]
    ]],
    fight: [N_('WASD + MOUSE AIM  ·  LMB SHOOT  ·  RMB / SHIFT BLOCK'),
        N_('LEFT STICK MOVES  ·  RIGHT STICK AIMS AND FIRES'),
        {
            sep: '  ·  ',
            pairs: [
                ['[LSTICK]', N_('MOVE')],
                ['[RSTICK]', N_('AIM')],
                ['[@shoot]', N_('SHOOT')],
                ['[@block]', N_('BLOCK')],
                ['[@jump]', N_('JUMP')]
            ]
        }
    ],
    couch: [N_('P1  WASD + SPACE · SHOOT ON LMB        P2  ARROWS + ENTER · SHOOT ON RCTRL, OR GAMEPAD'),
        N_('TWO PLAYERS NEEDS TWO KEYBOARDS — PLAY THIS ONE ON A COMPUTER')
    ],
    couchShort: [N_('P1  WASD + MOUSE        P2  ARROWS + RCTRL, OR GAMEPAD'),
        N_('TWO PLAYERS NEEDS A KEYBOARD')
    ],
    readyUp: [N_('LOCAL MATCH  ·  BOTH PLAYERS PRESS THEIR KEY'),
        N_('LOCAL MATCH  ·  TWO PLAYERS NEEDS A KEYBOARD')
    ],


    typeCode: [N_('TYPE  A–Z 2–9     ENTER  JOIN     BACKSPACE  BACK'), N_('TYPE THE CODE, THEN TAP JOIN'), [
        ['[A]', N_('TYPE')],
        ['[START]', N_('JOIN')],
        ['[B]', N_('BACK')]
    ]],
    typeCodeGo: [N_('TYPE  CODE     SPACE / ENTER  JOIN     TAB  CANCEL'), N_('TYPE THE CODE, THEN TAP JOIN'), [
        ['[A]', N_('TYPE')],
        ['[START]', N_('JOIN')],
        ['[B]', N_('CANCEL')]
    ]],
    typeCodeNew: [N_('TYPE  A–Z 2–9     TAB  CANCEL'), N_('TYPE A CODE, THEN TAP DONE'), [
        ['[A]', N_('TYPE')],
        ['[B]', N_('CANCEL')]
    ]],
    tapToType: [N_('PRESS SPACE OR CLICK TO TYPE'), N_('TAP TO TYPE'), [
        ['[A]', N_('TYPE')]
    ]],


    browse: [N_('W / S  MOVE     WHEEL  SCROLL     SPACE / CLICK  JOIN     BACKSPACE  BACK'),
        N_('TAP A ROOM TO JOIN  ·  DRAG TO SCROLL'), [
            ['[DPAD]', N_('MOVE')],
            ['[A]', N_('JOIN')],
            ['[B]', N_('BACK')]
        ]
    ],
    browseCode: [N_('W / S  MOVE     SPACE / CLICK  TYPE CODE     BACKSPACE  BACK'), N_('TAP TO TYPE A CODE'), [
        ['[DPAD]', N_('MOVE')],
        ['[A]', N_('TYPE CODE')],
        ['[B]', N_('BACK')]
    ]],
    browseRow: [N_('W / S  MOVE     SPACE / CLICK  SELECT     BACKSPACE  BACK'), N_('TAP A ROW'), [
        ['[DPAD]', N_('MOVE')],
        ['[A]', N_('SELECT')],
        ['[B]', N_('BACK')]
    ]],
    create: [N_('W / S  MOVE     A / D  CHANGE     SPACE / CLICK  SELECT     BACKSPACE  BACK'),
        N_('TAP A ROW TO CHANGE IT'), [
            ['[DPAD]', N_('MOVE')],
            ['◀ ▶', N_('CHANGE')],
            ['[A]', N_('SELECT')],
            ['[B]', N_('BACK')]
        ]
    ],


    pick: [N_('A / D OR MOUSE  BROWSE     SPACE / CLICK  TAKE'), N_('TAP A CARD TO TAKE IT'), [
        ['[DPAD]', N_('BROWSE')],
        ['[A]', N_('TAKE')]
    ]],
    pickGrid: [N_('W A S D OR MOUSE  BROWSE     SPACE / CLICK  TAKE'), N_('TAP A CARD TO TAKE IT'), [
        ['[DPAD]', N_('BROWSE')],
        ['[A]', N_('TAKE')]
    ]],
    pickSkip: [N_('SPACE  SKIP'), N_('TAP TO SKIP'), [
        ['[A]', N_('SKIP')]
    ]],
    spinStop: [N_('SPACE / CLICK  STOP THE REEL'), N_('TAP TO STOP THE REEL'), [
        ['[A]', N_('STOP THE REEL')]
    ]],
    spinGo: [N_('SPACE / CLICK  CONTINUE'), N_('TAP TO CONTINUE'), [
        ['[A]', N_('CONTINUE')]
    ]],
    pause: [
        [
            ['W / S', N_('CHOOSE')],
            [N_('SPACE'), N_('CONFIRM')],
            ['P', N_('RESUME')]
        ],
        N_('TAP AN OPTION  ·  TAP RESUME TO GO BACK'), [
            ['[DPAD]', N_('CHOOSE')],
            ['[A]', N_('CONFIRM')],
            ['[B]', N_('RESUME')]
        ]
    ],
    pausePlay: [
        [
            ['W / S', N_('CHOOSE')],
            [N_('SPACE'), N_('CONFIRM')],
            ['', N_('THE MATCH KEEPS PLAYING')]
        ],
        N_('TAP AN OPTION  ·  THE MATCH KEEPS PLAYING'), [
            ['[DPAD]', N_('CHOOSE')],
            ['[A]', N_('CONFIRM')],
            ['', N_('THE MATCH KEEPS PLAYING')]
        ]
    ],


    lobbyBar: [N_('◂ ▸  MOVE   ·   SPACE  SELECTS   ·   W  ROOM SETTINGS'), N_('TAP A BUTTON BELOW'), [
        ['[DPAD]', N_('MOVE')],
        ['[A]', N_('SELECT')],
        ['▲', N_('ROOM SETTINGS')]
    ]],
    lobbySet: [N_('W / S  SETTINGS   ·   ◂ ▸  CHANGE   ·   SPACE  SELECTS'), N_('TAP ◂ ▸ TO CHANGE'), [
        ['▲ ▼', N_('SETTINGS')],
        ['◀ ▶', N_('CHANGE')],
        ['[A]', N_('SELECT')]
    ]],
    lobbyBack: [N_('BACKSPACE  ·  LEAVE ROOM'), N_('TAP BACK  ·  LEAVE ROOM'), [
        ['[B]', N_('LEAVE ROOM')]
    ]],


    shopWear: [N_('Q / E  TABS     W / S  CATEGORY     A / D  CHOOSE     SPACE  BUY / WEAR / TAKE OFF     WHEEL  PAGES     BACKSPACE  BACK'),
        N_('TAP A PART OF YOUR BLOB  ·  TAP AN ITEM, THEN BUY OR WEAR'), [
            ['[LB] [RB]', N_('TABS')],
            ['▲ ▼', N_('CATEGORY')],
            ['◀ ▶', N_('CHOOSE')],
            ['[A]', N_('BUY / WEAR / TAKE OFF')],
            ['[B]', N_('BACK')]
        ]
    ],
    shopMoves: [N_('Q / E  TABS     W / S  CATEGORY     A / D  CHOOSE     SPACE  BUY / EQUIP     1 2 3  SLOT     BACKSPACE  BACK'),
        N_('TAP A MOVE, THEN BUY IT OR TAP A SLOT'), [
            ['[LB] [RB]', N_('TABS')],
            ['▲ ▼', N_('CATEGORY')],
            ['◀ ▶', N_('CHOOSE')],
            ['[A]', N_('BUY / EQUIP')],
            ['[X]', N_('JOIN')],
            ['[Y]', N_('WIN')],
            ['[B]', N_('BACK')]
        ]
    ],
    shopLook: [N_('[ / ]  PART     A / D  STYLE     SPACE  EDIT     R  RANDOM     Z  UNDO     W / S  CATEGORY     BACKSPACE  BACK'),
        N_('TAP A PART OF YOUR FACE  ·  DRAG THE SLIDERS'), [
            ['[LT] [RT]', N_('PART')],
            ['◀ ▶', N_('STYLE')],
            ['[A]', N_('EDIT')],
            ['[X]', N_('RANDOM')],
            ['[Y]', N_('UNDO')],
            ['[B]', N_('BACK')]
        ]
    ],
    shopLookEdit: [N_('W / S  ROW     A / D  CHANGE     SPACE / BACKSPACE  DONE'), '', [
        ['▲ ▼', N_('ROW')],
        ['◀ ▶', N_('CHANGE')],
        ['[A] [B]', N_('DONE')]
    ]],
    shopCards: [N_('Q / E  TABS     A / D  CHOOSE A PACK     SPACE  BUY / OPEN     V  VIEW ODDS     BACKSPACE  BACK'),
        N_('TAP A TAB  ·  TAP BUY TO OPEN A PACK  ·  VIEW ODDS FOR EVERY CARD'), [
            ['[LB] [RB]', N_('TABS')],
            ['[DPAD]', N_('CHOOSE A PACK')],
            ['[A]', N_('BUY / OPEN')],
            ['[Y]', N_('VIEW ODDS')],
            ['[B]', N_('BACK')]
        ]
    ],
    shopGuns: [N_('Q / E  TABS     W / S  PART     A / D  CHOOSE     WHEEL / DRAG  SCROLL     SPACE  BUY / EQUIP     BACKSPACE  BACK'),
        N_('TAP A TAB  ·  TAP A PART OF THE GUN  ·  TAP AN ITEM, THEN BUY OR EQUIP'), [
            ['[LB] [RB]', N_('TABS')],
            ['▲ ▼', N_('PART')],
            ['◀ ▶', N_('CHOOSE')],
            ['[A]', N_('BUY / EQUIP')],
            ['[B]', N_('BACK')]
        ]
    ],
    shopInv: [N_('Q / E  TABS     1 2  CARDS · PACKS     SPACE  SELL (TWICE)     X  SELL ALL DUPLICATES     BACKSPACE  BACK'),
        N_('TAP A TAB  ·  TAP SELL TWICE TO SELL'), [
            ['[LB] [RB]', N_('TABS')],
            ['[LT] [RT]', N_('CARDS · PACKS')],
            ['[A]', N_('SELL (TWICE)')],
            ['[X]', N_('SELL ALL DUPLICATES')],
            ['[B]', N_('BACK')]
        ]
    ],
};






export function padHint(pairs, sep = '     ') {
    return pairs.map(([tok, verb]) => {
        const v = verb ? t(verb) : '';
        return tok ? padText(tok) + (v ? '  ' + v : '') : v;
    }).filter(Boolean).join(sep);
}


function keyHint(pairs) {
    return pairs.map(([key, verb]) => {
        const v = verb ? t(verb) : '';
        return key ? t(key) + (v ? '  ' + v : '') : v;
    }).filter(Boolean).join('     ');
}






export function hintFor(key) {
    const pair = HINTS[key];
    if (!pair) return '';
    if (isTouch()) return pair[1] ? bigArrows(t(pair[1])) : '';
    const pad = pair[2];
    if (pad && padActive()) return Array.isArray(pad) ? padHint(pad) : padHint(pad.pairs, pad.sep);
    if (Array.isArray(pair[0])) return keyHint(pair[0]);
    return pair[0] ? bigArrows(t(pair[0])) : '';
}






export function bigArrows(s) {
    return String(s).replace(/[◂▸]/g, (c) => (c === '◂' ? '◀︎' : '▶︎'));
}

export {
    HINTS as _HINTS
};
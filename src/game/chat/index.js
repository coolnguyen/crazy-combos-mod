/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */












import {
    chatLive,
    tickChat
} from './chat.js';
import {
    installChatBox,
    openChatBox,
    closeChatBox,
    chatBoxOpen,
    tickChatBox
} from './chatbox.js';
import {
    updateBanter
} from './botbanter.js';
import {
    clickIdx,
    consumeClick
} from '../pointer.js';
import {
    ownsKey
} from '../../core/bindings.js';

export {
    renderChat
}
from './chatdraw.js';
export {
    receiveChat,
    sendChat,
    chatLive,
    chatEnabled,
    chatSetting,
    toggleChatSetting
}
from './chat.js';
export {
    receiveBotSay
}
from './botbanter.js';


export function updateChat(game) {
    const rdt = (game.time && game.time.realDt) || 0;
    tickChat(game, rdt);
    installChatBox(game);
    tickChatBox(game);
    const paused = !!(game.pauseMenu && game.pauseMenu.active);
    if (chatLive(game) && !paused) {
        const typed = (game.input && game.input.typedFrame) || [];


        const codes = (game.input && game.input.codesFrame) || [];
        const enter = codes.find((c) => c && (c.code === 'Enter' || c.code === 'NumpadEnter'));
        const bound = !!(enter && ownsKey(0, enter.code));
        if (!chatBoxOpen() && typed.includes('Enter') && !bound) openChatBox(game);


        if (clickIdx(game, 'chatbtn') >= 0) {
            consumeClick(game);
            if (!chatBoxOpen()) openChatBox(game);
        }
    } else if (chatBoxOpen()) {
        closeChatBox(paused ? 'pause' : 'dead');
    }
    try {
        updateBanter(game, rdt);
    } catch (e) {}
}
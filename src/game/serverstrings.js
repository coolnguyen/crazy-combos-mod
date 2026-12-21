/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */

















import {
    N_,
    t,
    currentLang
} from '../i18n.js';

export const SERVER_STRINGS = [

    N_('BAD'),
    N_('ERROR'),


    N_('lobby full'),
    N_('room full'),
    N_('not in a sandbox'),
    N_('text frames only'),
    N_('malformed json'),
    N_('malformed message'),
    N_('already hello'),
    N_('hello first'),
    N_('not in a started room'),
    N_('relay needs d'),
    N_('already in a room or queue'),
    N_('bad meta'),
    N_('bot limit'),
    N_('no free seat'),
    N_('unknown room'),
    N_('cannot join your own room'),
    N_('not in a lobby'),
    N_('bad colour'),
    N_('colour taken'),
    N_('name not approved'),
    N_('name taken'),
    N_('bad team'),
    N_('empty lobby update'),
    N_('host only'),
    N_('need at least 2 players'),
    N_('not everyone is ready'),
    N_('bot slots full'),
    N_('unknown message'),
    N_('too many connections'),







    N_('room'),
    N_("{name}'s room"),
    N_("{name}'s lobby"),
    N_("{name}'s game"),
    N_("{name}'s rounds"),


];

const ROOM_NAME_RE = /^(.+?)(?:'s|')\s(room|lobby|game|rounds)$/i;
const ROOM_KEYS = {
    room: "{name}'s room",
    lobby: "{name}'s lobby",
    game: "{name}'s game",
    rounds: "{name}'s rounds",
};






export function localRoomName(name) {
    const s = String(name == null ? '' : name);
    if (currentLang() === 'en' || !s) return s;
    if (s.toLowerCase() === 'room') return t('room');
    const m = ROOM_NAME_RE.exec(s);
    if (!m) return s;
    return t(ROOM_KEYS[m[2].toLowerCase()], {
        name: m[1]
    });
}
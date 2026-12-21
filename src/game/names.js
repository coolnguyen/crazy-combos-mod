/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */











export const NAME_MAX = 20;






export function cleanPlayerName(raw) {
    if (typeof raw !== 'string') return '';
    const n = raw.replace(/[^A-Za-z0-9 _.-]/g, '').replace(/\s+/g, ' ').trim()
        .slice(0, NAME_MAX).trim();
    return n.length >= 2 ? n : '';
}


export const AVATAR_MAX = 300;



const AV_RE = /^https:\/\/(?:[a-z0-9-]+\.)*crazygames\.com\/[^\s"'<>\\`]{1,280}$/i;


export function cleanAvatar(raw) {
    if (typeof raw !== 'string' || raw.length > AVATAR_MAX) return '';
    return AV_RE.test(raw) ? raw : '';
}





export const GUEST_A = [
    'Swift', 'Brave', 'Lucky', 'Fuzzy', 'Mighty', 'Jolly', 'Sneaky', 'Bouncy',
    'Zippy', 'Cosmic', 'Turbo', 'Sunny', 'Frosty', 'Rapid', 'Clever', 'Wobbly',
    'Sparky', 'Happy', 'Silent', 'Golden', 'Rusty', 'Dizzy', 'Nimble', 'Plucky',
];
export const GUEST_B = [
    'Blob', 'Goo', 'Bean', 'Puff', 'Drop', 'Orb', 'Comet', 'Pixel',
    'Panda', 'Tiger', 'Otter', 'Fox', 'Falcon', 'Rocket', 'Ninja', 'Wizard',
    'Noodle', 'Pickle', 'Muffin', 'Jelly', 'Bubble', 'Badger', 'Gecko', 'Waffle',
];


export function guestName(rng = Math.random) {
    const pick = (list) => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
    const d = Math.min(99, Math.floor(rng() * 100));
    return `${pick(GUEST_A)}${pick(GUEST_B)}${d < 10 ? '0' : ''}${d}`;
}


export function isGuestName(n) {
    const m = /^([A-Z][a-z]+)([A-Z][a-z]+)(\d\d)$/.exec(typeof n === 'string' ? n : '');
    return !!m && GUEST_A.includes(m[1]) && GUEST_B.includes(m[2]);
}


export function samplePicture(name) {
    let h = 0;
    for (const ch of String(name || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return `https://images.crazygames.com/userportal/avatars/${1 + (h % 4)}.png`;
}
/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */







export const SHY = '\u00ad';


export function noShy(s) {
    const t = String(s);
    return t.includes(SHY) ? t.split(SHY).join('') : t;
}
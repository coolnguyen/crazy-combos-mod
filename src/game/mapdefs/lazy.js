/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */













import forge from './forge.js';
import venice from './venice.js';
import galleon from './galleon.js';

export const DEFS = Object.freeze({
    forge,
    venice,
    galleon
});

const FILE_RE = /^[a-z0-9-]+$/;







export function loadDef(file, attempt = 0) {
    if (Object.prototype.hasOwnProperty.call(DEFS, file)) return Promise.resolve(DEFS[file]);
    if (typeof file !== 'string' || !FILE_RE.test(file)) return Promise.resolve(null);
    const url = attempt > 0 ? `./${file}.js?r=${attempt}` : `./${file}.js`;
    return import (url).then((m) => (m && m.default) || null);
}
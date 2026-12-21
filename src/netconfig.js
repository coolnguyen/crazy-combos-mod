/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */
















export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';





const N_ = (s) => s;


export const REGIONS = [{
        id: 'fra',
        label: N_('EU · FRANKFURT'),
        short: 'EU',
        codes: ['A']
    },
    {
        id: 'lhr',
        label: N_('UK · LONDON'),
        short: 'UK',
        codes: ['B']
    },
    {
        id: 'mad',
        label: N_('ES · MADRID'),
        short: 'ES',
        codes: ['C']
    },
    {
        id: 'waw',
        label: N_('PL · WARSAW'),
        short: 'PL',
        codes: ['D']
    },
    {
        id: 'tlv',
        label: N_('MIDDLE EAST'),
        short: 'ME',
        codes: ['4']
    },
    {
        id: 'jnb',
        label: N_('ZA · JOHANNESBURG'),
        short: 'ZA',
        codes: ['5']
    },
    {
        id: 'ewr',
        label: N_('US EAST · NEW JERSEY'),
        short: 'US-E',
        codes: ['E', 'F']
    },
    {
        id: 'ord',
        label: N_('US CENTRAL · CHICAGO'),
        short: 'US-C',
        codes: ['G']
    },
    {
        id: 'dfw',
        label: N_('US SOUTH · DALLAS'),
        short: 'US-S',
        codes: ['L']
    },
    {
        id: 'mia',
        label: N_('US SOUTHEAST · MIAMI'),
        short: 'US-SE',
        codes: ['H']
    },
    {
        id: 'lax',
        label: N_('US WEST · LOS ANGELES'),
        short: 'US-W',
        codes: ['J', 'K']
    },
    {
        id: 'mex',
        label: N_('MX · MEXICO CITY'),
        short: 'MX',
        codes: ['M']
    },
    {
        id: 'sao',
        label: N_('BR · SÃO PAULO'),
        short: 'BR',
        codes: ['6', '7', '8']
    },
    {
        id: 'scl',
        label: N_('CL · SANTIAGO'),
        short: 'CL',
        codes: ['9']
    },
    {
        id: 'syd',
        label: N_('AU · SYDNEY'),
        short: 'AU',
        codes: ['N', 'P', 'Q', 'R']
    },
    {
        id: 'nrt',
        label: N_('JP · TOKYO'),
        short: 'JP',
        codes: ['S', 'T', 'U']
    },
    {
        id: 'icn',
        label: N_('KR · SEOUL'),
        short: 'KR',
        codes: ['V']
    },
    {
        id: 'sgp',
        label: N_('SEA · SINGAPORE'),
        short: 'SEA',
        codes: ['W', 'X', 'Y', 'Z']
    },
    {
        id: 'bom',
        label: N_('IN · MUMBAI'),
        short: 'IN',
        codes: ['2', '3']
    },
];

for (const r of REGIONS) r.letters = r.codes.filter((p) => p.length === 1).join('');


export const DEFAULT_REGION = 'syd';

export function regionById(id) {
    if (!id) return null;
    for (const r of REGIONS)
        if (r.id === id) return r;
    return null;
}


export function liveRegions() {
    return REGIONS.slice();
}


export function startRegion(saved) {
    return regionById(saved) || regionById(DEFAULT_REGION);
}


export function codesFor(id) {
    const r = regionById(id);
    return r ? r.codes.slice() : [];
}







export function guessRegion(tz, offsetMin) {
    const z = String(tz || '');
    const city = (list) => list.some((c) => z.indexOf(c) >= 0);
    if (z) {
        if (city(['London', 'Dublin', 'Lisbon', 'Atlantic/', 'Reykjavik', 'Canary'])) return 'lhr';
        if (city(['Madrid', 'Ceuta', 'Africa/Casablanca', 'Africa/Algiers'])) return 'mad';
        if (city(['Warsaw', 'Kiev', 'Kyiv', 'Vilnius', 'Riga', 'Tallinn', 'Bucharest', 'Helsinki', 'Minsk', 'Moscow', 'Sofia', 'Chisinau', 'Budapest', 'Prague'])) return 'waw';
        if (city(['Istanbul', 'Jerusalem', 'Tel_Aviv', 'Beirut', 'Amman', 'Damascus', 'Baghdad', 'Riyadh', 'Dubai', 'Kuwait', 'Qatar', 'Bahrain', 'Muscat', 'Tehran', 'Cairo', 'Nicosia', 'Athens', 'Baku', 'Tbilisi', 'Yerevan'])) return 'tlv';
        if (city(['Johannesburg', 'Harare', 'Maputo', 'Lusaka', 'Nairobi', 'Gaborone', 'Windhoek', 'Maseru', 'Mbabane', 'Kampala', 'Dar_es_Salaam', 'Addis_Ababa', 'Indian/'])) return 'jnb';
        if (z.indexOf('Europe/') === 0 || z.indexOf('Africa/') === 0) return 'fra';
        if (city(['Kolkata', 'Calcutta', 'Karachi', 'Dhaka', 'Colombo', 'Kathmandu', 'Thimphu', 'Tashkent', 'Almaty', 'Kabul'])) return 'bom';
        if (city(['Seoul', 'Pyongyang'])) return 'icn';
        if (city(['Tokyo', 'Shanghai', 'Taipei', 'Hong_Kong', 'Macau', 'Vladivostok'])) return 'nrt';
        if (z.indexOf('Asia/') === 0) return 'sgp';
        if (z.indexOf('Australia/') === 0 || city(['Auckland', 'Pacific/'])) return 'syd';
        if (city(['Mexico_City', 'Monterrey', 'Merida', 'Guatemala', 'El_Salvador', 'Tegucigalpa', 'Managua', 'Costa_Rica', 'Cancun', 'Chihuahua', 'Mazatlan', 'Tijuana'])) return 'mex';
        if (city(['Santiago', 'Lima', 'La_Paz', 'Guayaquil'])) return 'scl';
        if (city(['Sao_Paulo', 'Buenos_Aires', 'Argentina', 'Montevideo', 'Asuncion', 'Bahia', 'Fortaleza', 'Recife', 'Belem', 'Manaus', 'Cuiaba'])) return 'sao';
        if (city(['Bogota', 'Caracas', 'Panama', 'Havana', 'Puerto_Rico', 'Santo_Domingo', 'Jamaica', 'Miami', 'Nassau', 'Port-au-Prince'])) return 'mia';
        if (city(['Los_Angeles', 'Vancouver', 'Phoenix', 'Boise', 'Anchorage', 'Honolulu', 'Pacific'])) return 'lax';
        if (city(['Denver', 'Edmonton', 'Regina', 'Matamoros'])) return 'dfw';
        if (city(['Chicago', 'Winnipeg', 'Indiana', 'Menominee', 'North_Dakota'])) return 'ord';
        if (z.indexOf('America/') === 0) return 'ewr';
    }
    const h = (Number(offsetMin) || 0) / 60;
    if (h <= -7) return 'lax';
    if (h <= -6) return 'ord';
    if (h <= -4) return 'ewr';
    if (h <= -2) return 'sao';
    if (h < 0.5) return 'lhr';
    if (h < 2) return 'fra';
    if (h < 3.5) return 'tlv';
    if (h < 6.5) return 'bom';
    if (h < 8.5) return 'sgp';
    if (h < 9.5) return 'nrt';
    return 'syd';
}






const LOCAL_PART = '(localhost|127\\.0\\.0\\.1|\\[::1\\])(:\\d{1,5})?(\\/[A-Za-z0-9_\\/-]*)?';
const OUR_URL = {
    worker: [/^wss:\/\/[a-z0-9-]+\.daniel-anderle-dan\.workers\.dev(\/[A-Za-z0-9_\/-]*)?$/, new RegExp('^wss?:\\/\\/' + LOCAL_PART + '$')],
    svc: [/^https:\/\/[a-z0-9-]+\.daniel-anderle-dan\.workers\.dev$/, new RegExp('^https?:\\/\\/' + LOCAL_PART + '$')],
};


export function ourUrl(url, kind) {
    return typeof url === 'string' && !!url && (OUR_URL[kind] || []).some((re) => re.test(url));
}







export const NEWS_URL = 'https://crazy-combos-news.pages.dev';

function localPage() {
    try {
        return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    } catch (e) {
        return false;
    }
}
export function newsUrl() {
    try {
        const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('news') : '';
        if (q && localPage()) return q === 'local' ? `${location.origin}/news` : q.replace(/\/$/, '');
    } catch (e) {}
    return NEWS_URL;
}

export function newsPreview() {
    try {
        return localPage() && !!new URLSearchParams(location.search).get('news');
    } catch (e) {
        return false;
    }
}






export const OVERFLOW_CHAR = '9';
export function isOverflowCode(code) {
    return String(code || '').toUpperCase()[1] === OVERFLOW_CHAR;
}

export function overflowPrefix(id) {
    const r = regionById(id);
    const first = r && r.codes.find((p) => p.length === 1);
    return first ? first + OVERFLOW_CHAR : '';
}







export function areaLetters(areaId) {
    const a = AREAS.find((x) => x.id === areaId);
    if (!a) return '';
    let s = '';
    for (const id of a.regions) {
        const r = regionById(id);
        for (const p of (r && r.codes) || [])
            if (p.length === 1) s += p;
    }
    return s;
}

export function areaOfCode(code) {
    const first = String(code || '').toUpperCase()[0];
    if (!first) return '';
    const a = AREAS.find((x) => areaLetters(x.id).includes(first));
    return a ? a.id : '';
}

export function isEdgeCode(code) {
    const c = String(code || '').toUpperCase();
    return /^[A-HJ-NP-Z2-9]{4}$/.test(c) && c[1] === OVERFLOW_CHAR && !!areaOfCode(c);
}









export const AREAS = [{
        id: 'eu',
        label: N_('EUROPE'),
        regions: ['fra', 'lhr', 'mad', 'waw'],
        hint: 'weur',
        anchor: 'fra',
        rings: [
            ['me'],
            ['ne']
        ]
    },
    {
        id: 'me',
        label: N_('MIDDLE EAST'),
        regions: ['tlv'],
        hint: 'me',
        anchor: 'tlv',
        rings: [
            ['eu'],
            ['in']
        ]
    },
    {
        id: 'af',
        label: N_('AFRICA'),
        regions: ['jnb'],
        hint: 'afr',
        anchor: 'jnb',
        rings: [
            ['eu'],
            ['me', 'se']
        ]
    },
    {
        id: 'ne',
        label: N_('NA EAST'),
        regions: ['ewr', 'ord', 'mia', 'dfw'],
        hint: 'enam',
        anchor: 'ewr',
        rings: [
            ['nw'],
            ['eu', 'sa']
        ]
    },
    {
        id: 'nw',
        label: N_('NA WEST'),
        regions: ['lax', 'mex'],
        hint: 'wnam',
        anchor: 'lax',
        rings: [
            ['ne'],
            ['ea']
        ]
    },
    {
        id: 'sa',
        label: N_('SOUTH AMERICA'),
        regions: ['sao', 'scl'],
        hint: 'sam',
        anchor: 'sao',
        rings: [
            ['ne'],
            ['nw']
        ]
    },
    {
        id: 'ea',
        label: N_('EAST ASIA'),
        regions: ['nrt', 'icn'],
        hint: 'apac-ne',
        anchor: 'nrt',
        rings: [
            ['se'],
            ['nw']
        ]
    },
    {
        id: 'se',
        label: N_('SE ASIA'),
        regions: ['sgp'],
        hint: 'apac-se',
        anchor: 'sgp',
        rings: [
            ['ea', 'in', 'oc'],
            []
        ]
    },
    {
        id: 'in',
        label: N_('INDIA'),
        regions: ['bom'],
        hint: 'apac',
        anchor: 'bom',
        rings: [
            ['se'],
            ['me']
        ]
    },
    {
        id: 'oc',
        label: N_('OCEANIA'),
        regions: ['syd'],
        hint: 'oc',
        anchor: 'syd',
        rings: [
            ['se'],
            ['nw']
        ]
    },
];
export function areaById(id) {
    return AREAS.find((a) => a.id === id) || null;
}

export function areaRings(areaId) {
    const a = areaById(areaId);
    return a ? [a.rings[0].slice(), a.rings[1].slice()] : [
        [],
        []
    ];
}
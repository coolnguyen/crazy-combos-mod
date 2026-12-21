/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */






















const ENDPOINT = 'https://openrouter.ai/api/alpha/decisions';


export function jevModel() {
    return process.env.JEV_MODEL || 'typesafe/jev-1.13';
}

export function hasJevKey() {
    return !!process.env.OPENROUTER_API_KEY;
}





export async function decide({
    state,
    questions,
    timeoutMs = 2500,
    model = jevModel()
}) {
    const key = process.env.OPENROUTER_API_KEY;
    if (!key || !questions || typeof questions !== 'object') return null;
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), timeoutMs);
    try {
        const res = await fetch(ENDPOINT, {
            method: 'POST',
            signal: ac.signal,
            headers: {
                authorization: `Bearer ${key}`,
                'content-type': 'application/json',
                'x-title': 'crazy-combos',
            },
            body: JSON.stringify({
                model,
                state: state == null ? {} : state,
                questions
            }),
        });
        if (!res.ok) return null;
        const j = await res.json();
        return j && j.answers && typeof j.answers === 'object' ? j.answers : null;
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}







export async function decideChoice({
    state,
    instructions,
    options,
    timeoutMs = 2500,
    model
}) {
    const keys = options && typeof options === 'object' ? Object.keys(options) : [];
    if (keys.length < 2 || keys.length > 255) return null;
    const answers = await decide({
        state,
        questions: {
            pick: {
                type: 'choice',
                instructions: String(instructions || ''),
                criteria: options
            }
        },
        timeoutMs,
        model,
    });
    const a = answers && answers.pick;
    if (!a || a.type !== 'choice' || typeof a.choice !== 'string' || !keys.includes(a.choice)) return null;
    const probabilities = {};
    for (const k of keys) {
        const p = a.probabilities && Number(a.probabilities[k]);
        probabilities[k] = Number.isFinite(p) && p >= 0 ? p : 0;
    }
    const confidence = Number.isFinite(Number(a.confidence)) ? Number(a.confidence) : null;
    return {
        choice: a.choice,
        probabilities,
        confidence
    };
}






export function sampleChoice(probabilities, rng = Math.random, temperature = 1) {
    const keys = Object.keys(probabilities || {});
    if (!keys.length) return null;
    const T = temperature > 0 ? temperature : 1;
    const w = keys.map((k) => Math.pow(Math.max(0, probabilities[k]) + 1e-9, 1 / T));
    const sum = w.reduce((a, b) => a + b, 0);
    let r = (typeof rng === 'function' ? rng() : Math.random()) * sum;
    for (let i = 0; i < keys.length; i++) {
        r -= w[i];
        if (r <= 0) return keys[i];
    }
    return keys[keys.length - 1];
}
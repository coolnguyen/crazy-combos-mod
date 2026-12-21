/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */





import {
    createWorkerHost
} from './workerhost.js';
import {
    isPacked,
    unpackWeights
} from './brain/pack.js';
import {
    createDeviceRecorder
} from '../../src/edge-bot-rec.js';

const BASE = new URL('./',
    import.meta.url);





const GZIP = (b) => b.length > 1 && b[0] === 0x1f && b[1] === 0x8b;

const host = createWorkerHost({
    post: (m, transfer) => (transfer ? self.postMessage(m, transfer) : self.postMessage(m)),
    fetchJSON: async (key) => {
        const res = await fetch(new URL(key, BASE));
        if (res.status === 404) return null;
        if (!res.ok) throw new Error(`${key}: HTTP ${res.status}`);
        let bytes = new Uint8Array(await res.arrayBuffer());
        if (GZIP(bytes)) {
            const plain = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
            bytes = new Uint8Array(await new Response(plain).arrayBuffer());
        }


        if (isPacked(bytes)) return unpackWeights(bytes);
        return JSON.parse(new TextDecoder().decode(bytes));
    },


    makeRecorder: createDeviceRecorder,
});

self.onmessage = (e) => host.onMessage(e.data);

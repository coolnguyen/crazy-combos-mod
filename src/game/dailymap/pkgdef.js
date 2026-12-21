/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */










export function packageToDef(pkg, id) {
    const key = `dm:${id}`;
    return {
        name: pkg.name.en,
        names: { ...pkg.name
        },
        blurb: pkg.blurb ? { ...pkg.blurb
        } : null,
        music: pkg.music,
        world: {
            w: pkg.world.w,
            h: pkg.world.h
        },
        slabs: pkg.slabs.map((s) => ({
            x: s.x,
            y: s.y,
            w: s.w,
            h: s.h
        })),
        spawns: pkg.spawns.map((p) => ({
            x: p.x,
            y: p.y
        })),
        stims: pkg.stims.map((p) => ({
            x: p.x,
            y: p.y
        })),
        zones: pkg.zones.map((z) => ({
            type: z.type,
            x: z.x,
            y: z.y,
            w: z.w,
            h: z.h,
            draw: z.draw !== false
        })),
        palette: { ...pkg.palette
        },
        occlusion: false,
        beaconInterval: 0,
        key,
        navKey: key,
        daily: {
            id,
            slug: pkg.slug,
            rev: pkg.rev
        },
        render: pkg.render || null,
    };
}
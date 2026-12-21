/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */




























export const RIG = {
    "guns": {
        "pistol": {
            "src": "pistol.webp",
            "w": 946,
            "h": 631,
            "butt": 6,
            "tip": 939,
            "bore": 85,
            "mm": 204,
            "grip": [330, 240],
            "support": [300, 420],
            "muzzle": [872, 85],
            "rail": [300, 590, 29],
            "magwell": {
                "x": 138,
                "y": 572,
                "depth": 151,
                "sink": 330,
                "angle": 0.26
            },
            "stockMag": null
        },
        "revolver": {
            "src": "revolver.webp",
            "w": 1040,
            "h": 524,
            "butt": 6,
            "tip": 1033,
            "bore": 94,
            "mm": 300,
            "grip": [235, 255],
            "support": [190, 400],
            "muzzle": null,
            "rail": [268, 512, 17],
            "magwell": null,
            "stockMag": null
        },
        "smg": {
            "src": "smg.webp",
            "w": 1356,
            "h": 472,
            "butt": 6,
            "tip": 1348,
            "bore": 156,
            "mm": 680,
            "grip": [575, 315],
            "support": [1010, 205],
            "muzzle": [1262, 156],
            "rail": [592, 845, 52],
            "magwell": {
                "x": 802,
                "y": 272,
                "depth": 72,
                "sink": 18,
                "angle": 0
            },
            "stockMag": "mag-smg"
        },
        "shotgun": {
            "src": "shotgun.webp",
            "w": 1495,
            "h": 292,
            "butt": 6,
            "tip": 1487,
            "bore": 53,
            "mm": 960,
            "grip": [450, 150],
            "support": [1040, 135],
            "muzzle": [1452, 53],
            "rail": [552, 750, 8],
            "magwell": null,
            "stockMag": null
        },
        "ak": {
            "src": "ak.webp",
            "w": 1352,
            "h": 296,
            "butt": 8,
            "tip": 1346,
            "bore": 84.5,
            "mm": 880,
            "grip": [430, 170],
            "support": [880, 125],
            "muzzle": [1318, 84.5],
            "rail": [468, 712, 12],
            "magwell": {
                "x": 656,
                "y": 132,
                "depth": 92,
                "sink": 16,
                "angle": 0
            },
            "stockMag": "mag-ak"
        },
        "sniper": {
            "src": "sniper.webp",
            "w": 1432,
            "h": 246,
            "butt": 7,
            "tip": 1425,
            "bore": 46,
            "mm": 1230,
            "grip": [395, 150],
            "support": [820, 110],
            "muzzle": [1386, 46],
            "rail": [458, 712, 8],
            "magwell": {
                "x": 600,
                "y": 138,
                "depth": 95,
                "sink": 80,
                "angle": 0
            },
            "stockMag": "mag-sniper"
        },
        "mg": {
            "src": "mg.webp",
            "w": 1333,
            "h": 314,
            "butt": 6,
            "tip": 1326,
            "bore": 112,
            "mm": 1040,
            "grip": [415, 210],
            "support": [830, 150],
            "muzzle": [1278, 112],
            "rail": [432, 645, 44],
            "magwell": {
                "x": 598,
                "y": 172,
                "depth": 76,
                "sink": 12,
                "angle": 0
            },
            "stockMag": "mag-mg"
        },
        "minigun": {
            "src": "minigun.webp",
            "w": 1373,
            "h": 530,
            "butt": 6,
            "tip": 1366,
            "bore": 223,
            "mm": 800,
            "grip": [110, 200],
            "support": [560, 30],
            "muzzle": null,
            "rail": [475, 695, 9],
            "magwell": null,
            "stockMag": null,
            "spin": [660, 150, 1366, 300]
        }
    },
    "parts": {
        "suppressor": {
            "src": "suppressor.webp",
            "mm": 200,
            "lenPx": 1186,
            "anchor": [7, 124]
        },
        "compensator": {
            "src": "compensator.webp",
            "mm": 65,
            "lenPx": 754,
            "anchor": [6, 119]
        },
        "brake": {
            "src": "brake.webp",
            "mm": 95,
            "lenPx": 851,
            "anchor": [7, 161.5]
        },
        "longbarrel": {
            "src": "longbarrel.webp",
            "mm": 165,
            "lenPx": 1339,
            "anchor": [7, 74]
        },
        "choke": {
            "src": "choke.webp",
            "mm": 55,
            "lenPx": 699,
            "anchor": [6, 97.5]
        },
        "bayonet": {
            "src": "bayonet.webp",
            "mm": 280,
            "lenPx": 1334,
            "anchor": [442, 35],
            "behind": true
        },
        "acog": {
            "src": "acog.webp",
            "mm": 160,
            "lenPx": 925,
            "anchor": [596, 444]
        },
        "reddot": {
            "src": "reddot.webp",
            "mm": 90,
            "lenPx": 706,
            "anchor": [334.5, 389]
        },
        "laser": {
            "src": "laser.webp",
            "mm": 115,
            "lenPx": 929,
            "anchor": [441, 406]
        },
        "flashlight": {
            "src": "flashlight.webp",
            "mm": 135,
            "lenPx": 953,
            "anchor": [389, 372]
        },
        "holo": {
            "src": "holo.webp",
            "mm": 110,
            "lenPx": 825,
            "anchor": [440, 624]
        },
        "scope": {
            "src": "scope.webp",
            "mm": 330,
            "lenPx": 1396,
            "anchor": [649, 361]
        },
        "kinetic": {
            "src": "kinetic.webp",
            "mm": 110,
            "lenPx": 740,
            "anchor": [376, 342]
        },
        "panic": {
            "src": "panic.webp",
            "mm": 80,
            "lenPx": 525,
            "anchor": [268.5, 532]
        },
        "rocket": {
            "src": "rocket.webp",
            "mm": 130,
            "lenPx": 696,
            "anchor": [353.5, 328]
        },
        "autoloader": {
            "src": "autoloader.webp",
            "mm": 100,
            "lenPx": 568,
            "anchor": [290, 382]
        },
        "tesla": {
            "src": "tesla.webp",
            "mm": 72,
            "lenPx": 428,
            "anchor": [207, 452]
        },
        "turret": {
            "src": "turret.webp",
            "mm": 115,
            "lenPx": 1125,
            "anchor": [427, 623]
        },
        "mag-ak": {
            "src": "mag-ak.webp",
            "depth": 256,
            "anchor": [190, 100],
            "feed": 700
        },
        "mag-smg": {
            "src": "mag-smg.webp",
            "depth": 153,
            "anchor": [150, 40],
            "feed": 700
        },
        "mag-sniper": {
            "src": "mag-sniper.webp",
            "depth": 280,
            "anchor": [208, 30],
            "feed": 300
        },
        "mag-mg": {
            "src": "mag-mg.webp",
            "depth": 300,
            "anchor": [303, 150],
            "feed": 0
        },
        "drum": {
            "src": "drum.webp",
            "depth": 222,
            "anchor": [338, 45],
            "feed": 200
        },
        "extended": {
            "src": "extended.webp",
            "depth": 267,
            "anchor": [222, 40],
            "feed": 800
        },
        "jungle": {
            "src": "jungle.webp",
            "depth": 300,
            "anchor": [317, 45],
            "feed": 600
        },
        "hotloads": {
            "src": "hotloads.webp",
            "depth": 264,
            "anchor": [244, 35],
            "feed": 700
        },
        "magnum": {
            "src": "magnum.webp",
            "depth": 330,
            "anchor": [262, 60],
            "feed": 400
        },
        "rubber": {
            "src": "rubber.webp",
            "depth": 194,
            "anchor": [180, 60],
            "feed": 700
        },
        "tracer": {
            "src": "tracer.webp",
            "depth": 258,
            "anchor": [185, 48],
            "feed": 700
        }
    }
};
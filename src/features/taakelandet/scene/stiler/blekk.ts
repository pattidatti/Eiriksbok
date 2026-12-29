// «Blekk»: tegneserie i 3D. Tykk strek rundt alt, to fargetrinn i stedet for myke skygger, og skravur i skyggen.

import * as T from 'three';
import { GULL, LAER, LAER2, LIN, forkle, kurven } from './felles2';
import { loft, paaKropp, skall, type Maal, type Snitt, type Stil } from './felles';
import { malt } from './maling';
import { lagStil, type Deler, type Drakter } from './lagstil';
import { kobleDis, type Bygg } from '../bygg';
import { slange, toy } from '../former';

const maal: Maal = {
    hofte: 0.76,
    hofteX: 0.1,
    laar: 0.36,
    kropp: 0.7,
    skX: 0.215,
    skY: 0.47,
    over: 0.26,
    under: 0.24,
    ut: 0.04,
    hodeY: 0.575,
    hodeZ: 0.02,
    oyeY: 0.2,
    kappeY: 0.53,
    kappeZ: -0.05,
    ryggY: 0.58,
    ryggZ: -0.22,
    vaapen: 1.2,
    steg: 0.88,
};
const HODE: Snitt[] = [
    [0.0, 0.028, 0.03, 0.055],
    [0.06, 0.112, 0.115, 0.02],
    [0.16, 0.168, 0.165, 0.002],
    [0.27, 0.178, 0.178, -0.006],
    [0.37, 0.14, 0.145, -0.012],
    [0.42, 0.07, 0.075, -0.015],
];
const KROPP: Snitt[] = [
    [-0.14, 0.27, 0.215],
    [0.02, 0.19, 0.155],
    [0.13, 0.15, 0.12],
    [0.36, 0.2, 0.14],
    [0.48, 0.185, 0.12],
    [0.55, 0.07, 0.065],
];
const BLEKK = '#1f1a2b';
/** Håret er noen få store, spisse masser. */
const tust = (b: Bygg, r: number, h: number, ...q: number[]) =>
    loft(
        b,
        [
            [-r * 0.4, r * 0.6, r * 0.45],
            [h * 0.25, r, r * 0.7],
            [h * 0.7, r * 0.6, r * 0.4, r * 0.35],
            [h, 0.003, 0.003, r * 0.95],
        ],
        6,
        '!#ffffff',
        {},
        ...(q as [number, number, number])
    );
const haar = (b: Bygg, foran = 0.3, skjev = 0) => {
    skall(b, HODE, '!#ffffff', {
        ut: 0.034,
        foran,
        side: 0.17,
        bak: 0.03,
        topp: 0.48,
        n: 12,
        rader: 6,
        z: -0.014,
        skjev,
    });
    for (const s of [-1, 1])
        slange(
            b,
            [
                [s * 0.03, 0.268, 0.176],
                [s * 0.075, 0.285, 0.17],
                [s * 0.115, 0.272, 0.148],
            ],
            0.013,
            0.006,
            BLEKK,
            4,
            4
        );
    return b;
};
const deler: Deler = {
    laar: (b) =>
        loft(
            b,
            [
                [-0.37, 0.062, 0.066],
                [0.05, 0.088, 0.092],
            ],
            8,
            '!#ffffff'
        ),
    legg: (b) => {
        loft(
            b,
            [
                [-0.36, 0.064, 0.07],
                [-0.12, 0.098, 0.104],
                [0.02, 0.066, 0.07],
            ],
            8,
            (_, y) => (y < -0.06 ? LAER : '!#ffffff')
        );
        loft(
            b,
            [
                [-0.13, 0.112, 0.118],
                [-0.05, 0.12, 0.126],
            ],
            8,
            LIN
        );
        return loft(
            b,
            [
                [-0.4, 0.094, 0.18, 0.06],
                [-0.31, 0.09, 0.165, 0.05],
                [-0.24, 0.066, 0.075],
            ],
            8,
            LAER
        );
    },
    overarm: (b) =>
        loft(
            b,
            [
                [-0.26, 0.052, 0.055],
                [0.02, 0.082, 0.086],
                [0.07, 0.04, 0.045],
            ],
            8,
            '!#ffffff'
        ),
    underarm: (b) => {
        loft(
            b,
            [
                [-0.12, 0.062, 0.066],
                [0.03, 0.05, 0.053],
            ],
            8,
            '!#ffffff'
        );
        return loft(
            b,
            [
                [-0.24, 0.058, 0.064],
                [-0.09, 0.092, 0.098],
            ],
            8,
            LAER
        );
    },
    haand: (b) => {
        loft(
            b,
            [
                [-0.15, 0.034, 0.05, 0.022],
                [-0.08, 0.056, 0.076, 0.01],
                [0.01, 0.038, 0.044],
            ],
            7,
            '!#ffffff'
        );
        return loft(
            b,
            [
                [-0.1, 0.018, 0.02, 0.098],
                [-0.02, 0.026, 0.03, 0.055],
            ],
            5,
            '!#ffffff'
        );
    },
    kropp: (b) => {
        loft(b, KROPP, 10, '!#ffffff');
        loft(
            b,
            [
                [0.075, 0.18, 0.148],
                [0.15, 0.172, 0.14],
            ],
            10,
            LAER2
        );
        loft(
            b,
            [
                [0.06, 0.05, 0.02],
                [0.165, 0.05, 0.02],
            ],
            4,
            GULL,
            {},
            0,
            0,
            0.142
        );
        return loft(
            b,
            [
                [0.45, 0.16, 0.135],
                [0.53, 0.15, 0.13],
                [0.585, 0.09, 0.085],
            ],
            9,
            '#d9483b'
        );
    },
    vest2: (b) => {
        loft(
            b,
            KROPP.map(([y, x, z]) => [y, x + 0.022, z + 0.022] as Snitt).slice(0, 5),
            10,
            (_, y) => (y < 0.1 ? '#8f98ad' : '#c9d2e3')
        );
        loft(
            b,
            [
                [0.075, 0.196, 0.164],
                [0.15, 0.188, 0.156],
            ],
            10,
            LAER2
        );
        for (const s of [-1, 1])
            loft(
                b,
                [
                    [-0.08, 0.13, 0.135],
                    [0.0, 0.122, 0.126],
                    [0.09, 0.03, 0.03],
                ],
                8,
                '#e4e9f3',
                {},
                s * 0.24,
                0.495,
                0,
                0,
                0,
                s * -0.5
            );
    },
    hode: (b) => {
        loft(
            b,
            [
                [-0.08, 0.052, 0.054, -0.015],
                [0.08, 0.05, 0.052, -0.012],
            ],
            8,
            '!#ffffff'
        );
        loft(b, HODE, 14, '!#ffffff');
        loft(
            b,
            [
                [0.13, 0.024, 0.026, 0.168],
                [0.16, 0.02, 0.034, 0.18],
                [0.21, 0.006, 0.006, 0.17],
            ],
            5,
            '!#f3d0c4'
        );
        slange(
            b,
            [
                [-0.045, 0.102, 0.147],
                [0.0, 0.088, 0.153],
                [0.05, 0.108, 0.146],
            ],
            0.0035,
            0.0055,
            BLEKK,
            5,
            4
        );
        for (const s of [-1, 1])
            loft(
                b,
                [
                    [0.15, 0.014, 0.03],
                    [0.2, 0.034, 0.045],
                    [0.25, 0.014, 0.025],
                ],
                6,
                '!#ffffff',
                {},
                s * 0.18,
                0,
                -0.005
            );
    },
    oyne: (b) => {
        for (const s of [-1, 1]) {
            loft(
                b,
                [
                    [-0.034, 0.02, 0.012],
                    [0, 0.036, 0.016],
                    [0.034, 0.022, 0.012],
                ],
                10,
                '#ffffff',
                {},
                s * 0.074,
                0,
                0.158,
                0,
                s * 0.36
            );
            loft(
                b,
                [
                    [-0.028, 0.012, 0.012],
                    [0, 0.021, 0.018],
                    [0.028, 0.014, 0.012],
                ],
                8,
                BLEKK,
                {},
                s * 0.066,
                0,
                0.169,
                0,
                s * 0.32
            );
        }
    },
    kort: (b) => {
        haar(b, 0.32);
        for (const [x, y, z, rx, ry, rz, h, r] of [
            [0.03, 0.4, 0.12, 0.35, 0.2, -0.35, 0.24, 0.09],
            [-0.09, 0.39, 0.09, 0.2, -0.4, 0.55, 0.2, 0.08],
            [0.12, 0.38, 0.04, 0.0, 0.8, -0.95, 0.2, 0.08],
            [0, 0.42, -0.04, -0.6, 0, 0.1, 0.24, 0.1],
            [0.11, 0.33, -0.09, -1.2, 0, -0.7, 0.22, 0.08],
            [-0.11, 0.33, -0.09, -1.2, 0, 0.7, 0.22, 0.08],
        ])
            tust(b, r, h, x, y, z, rx, ry, rz);
    },
    skjegg: (b) => {
        haar(b, 0.33);
        loft(
            b,
            [
                [-0.3, 0.005, 0.005, 0.16],
                [-0.12, 0.09, 0.06, 0.12],
                [0.02, 0.165, 0.11, 0.065],
                [0.1, 0.19, 0.13, 0.03],
                [0.19, 0.188, 0.05, 0],
            ],
            10,
            '!#ffffff'
        );
        for (const s of [-1, 1]) tust(b, 0.044, 0.17, s * 0.01, 0.12, 0.182, 0.1, 0, s * -1.85);
    },
    fletter: (b) => {
        haar(b, 0.33, 0.1);
        for (const s of [-1, 1]) {
            for (let i = 0; i < 4; i++)
                loft(
                    b,
                    [
                        [-0.065, 0.02, 0.02],
                        [0, 0.058 - i * 0.005, 0.05],
                        [0.05, 0.03, 0.03],
                    ],
                    7,
                    '!#ffffff',
                    {},
                    s * (0.2 + i * 0.014),
                    0.1 - i * 0.088,
                    0.04 + i * 0.02
                );
            loft(
                b,
                [
                    [-0.02, 0.034, 0.034],
                    [0.02, 0.034, 0.034],
                ],
                7,
                '#e0523f',
                {},
                s * 0.25,
                -0.24,
                0.112
            );
            tust(b, 0.034, 0.1, s * 0.25, -0.26, 0.112, Math.PI);
        }
    },
    hale: (b) => {
        haar(b);
        tust(b, 0.11, 0.5, 0, 0.42, -0.17, -2.2);
        tust(b, 0.07, 0.36, 0.05, 0.4, -0.17, -2.0, 0, -0.3);
    },
    krolle: (b) => {
        haar(b);
        for (let i = 0; i < 14; i++) {
            const a = i * 2.4,
                h = 0.47 - i * 0.021,
                r = Math.min(0.19, 0.04 + i * 0.02);
            if (Math.cos(a) > 0.3 && h < 0.34) continue;
            b.kule(0.095, '!#ffffff', Math.sin(a) * r, h, Math.cos(a) * r - 0.01);
        }
    },
    lue: (b) => {
        skall(b, HODE, '#7b4e2d', {
            ut: 0.03,
            foran: 0.33,
            side: 0.14,
            bak: 0.03,
            topp: 0.44,
            n: 12,
        });
        loft(
            b,
            [
                [0.28, 0.215, 0.215, -0.006],
                [0.36, 0.208, 0.208, -0.012],
            ],
            12,
            LIN
        );
        loft(
            b,
            [
                [0.35, 0.19, 0.19, -0.012],
                [0.5, 0.13, 0.13, -0.05],
                [0.62, 0.05, 0.05, -0.14],
                [0.6, 0.01, 0.01, -0.25],
            ],
            12,
            '!#ffffff'
        );
    },
    kappe: (b) =>
        toy(
            b,
            9,
            5,
            (u, v) => {
                const a = (u - 0.5) * (1.9 + 0.5 * v),
                    r = 0.14 + 0.2 * v + 0.03 * v * Math.cos(u * Math.PI * 6);
                return [
                    -Math.sin(a) * r * 1.3,
                    0.02 - v * 0.98 - (v > 0.99 ? 0.07 * (Math.round(u * 9) % 2) : 0),
                    0.06 - Math.cos(a) * r,
                ];
            },
            '!#ffffff'
        ),
    ryggsekk: (b) => {
        loft(
            b,
            [
                [0.03, 0.14, 0.09],
                [0.24, 0.175, 0.12],
                [0.42, 0.14, 0.1],
            ],
            8,
            '!#ffffff',
            { skarp: 0.8 },
            0,
            0,
            -0.24
        );
        loft(
            b,
            [
                [0.32, 0.172, 0.125],
                [0.45, 0.135, 0.1],
            ],
            8,
            LAER,
            { skarp: 0.8 },
            0,
            0,
            -0.24
        );
        loft(
            b,
            [
                [-0.22, 0.07, 0.07],
                [0.22, 0.07, 0.07],
            ],
            8,
            '#e0c98c',
            {},
            0,
            0.51,
            -0.24,
            0,
            0,
            Math.PI / 2
        );
        for (const s of [-1, 1])
            toy(
                b,
                1,
                5,
                (u, v) => {
                    const [x, y, z] = paaKropp(KROPP, s * (0.6 + v * 0.35), 0.5 - v * 0.36, 0.028);
                    return [x + (u - 0.5) * 0.05, y, z];
                },
                LAER2
            );
    },
};
const drakter: Drakter = {
    smed: {
        bryst: (b) =>
            forkle(b, KROPP, '#b98552', '#5c3523', {
                n: 7,
                topp: 0.42,
                bunn: -0.14,
                livet: 0.12,
                ut: 0.032,
            }),
    },
    marked: {
        bryst: (b) =>
            forkle(b, KROPP, LIN, '#e07a5a', {
                n: 7,
                topp: 0.42,
                bunn: -0.14,
                livet: 0.12,
                ut: 0.032,
            }),
        hode: (b) => {
            skall(b, HODE, '#d9483b', {
                ut: 0.06,
                foran: 0.335,
                side: 0.13,
                bak: 0.01,
                topp: 0.51,
                n: 12,
                rader: 5,
                z: -0.018,
            });
            for (const s of [-1, 1])
                loft(
                    b,
                    [
                        [-0.02, 0.03, 0.025],
                        [0.1, 0.06, 0.03],
                        [0.2, 0.01, 0.01],
                    ],
                    6,
                    '#d9483b',
                    {},
                    s * 0.02,
                    0.06,
                    -0.21,
                    2.6,
                    0,
                    s * 0.8
                );
        },
        venstre: (b) => kurven(b, 10, 1.05),
    },
};

/** To trinn lys i stedet for en jevn overgang, og skrå streker der det er mørkt. */
export const tegnet = (m: T.MeshLambertMaterial) => {
    const for_ = m.onBeforeCompile;
    m.onBeforeCompile = (s, g) => {
        for_.call(m, s, g);
        s.fragmentShader = s.fragmentShader.replace(
            '#include <opaque_fragment>',
            `#if NUM_DIR_LIGHTS > 0
 vec3 graa = vec3(.3, .6, .1);
 vec3 sollys = directionalLights[0].color * RECIPROCAL_PI;
 float traff = dot(reflectedLight.directDiffuse, graa) / max(1e-4, dot(diffuseColor.rgb * sollys, graa));
 float trinn = smoothstep(.3, .34, traff);
 vec2 strekP = gl_FragCoord.xy / SKRAVUR;
 float skrav = smoothstep(.62, .78, abs(fract((strekP.x + strekP.y) * .13) - .5) * 2.);
 float morkt = 1. - smoothstep(.02, .16, traff);
 vec3 grunn = reflectedLight.indirectDiffuse * 1.05;
 outgoingLight = grunn + diffuseColor.rgb * sollys * trinn * .82;
 outgoingLight *= 1. - skrav * morkt * .3;
#endif
#include <opaque_fragment>`
        );
        s.fragmentShader =
            `#define SKRAVUR ${Math.max(1, Math.min(2, globalThis.devicePixelRatio || 1)).toFixed(1)}\n` +
            s.fragmentShader;
    };
    m.customProgramCacheKey = () => 'taake-blekk';
};
/** Streken: den samme figuren en gang til, litt større og vrengt, i blekkfarge. */
export const streken = () => {
    const m = new T.MeshBasicMaterial({ color: BLEKK, side: T.BackSide });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.vertexShader =
            'attribute vec3 utover;\n' +
            s.vertexShader.replace(
                '#include <project_vertex>',
                `vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(transformed, 1.);
 // Litt tykkere på avstand, så den ikke forsvinner.
 mvPosition.xyz += normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * utover) * (.007 + .0011 * min(14., -mvPosition.z));
 gl_Position = projectionMatrix * mvPosition;`
            );
    };
    m.customProgramCacheKey = () => 'taake-strek';
    return m;
};
export const blekk = lagStil('blekk', maal, deler, drakter, 0.8, {
    stoff: tegnet,
    strek: streken(),
});

/** En stil med blekkstrek, malte detaljer eller begge deler oppå de samme formene. */
export const medBlekk = (stil: Stil, strek: boolean, detaljer: boolean): Stil => {
    const ny = strek && !stil.strek;
    if (!ny && !detaljer) return stil;
    return {
        ...stil,
        id: `${stil.id}${strek ? '-strek' : ''}${detaljer ? '-malt' : ''}`,
        strek: ny ? streken() : stil.strek,
        stoff: (m) => {
            (ny ? tegnet : stil.stoff)?.(m);
            if (detaljer) malt(m);
        },
    };
};

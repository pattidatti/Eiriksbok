// Lydene i villmarka: tunge skritt, ul i natta, kråker, sauer og folk som roper.
// Alle lages i nettleseren mens du spiller. De kommer fra stedet der noe skjer: til høyre eller venstre
// for deg, og jo lenger unna, desto mørkere og svakere.

import { effektanlegg } from './lyd';
import { klem } from './regler/tall';
import type { Spill } from './spill';

type Ut = { ac: AudioContext; ut: AudioNode; t: number; sus: AudioBuffer };
/** En tone som glir gjennom punktene `[sekund, frekvens]` og har styrken `[sekund, styrke]`. */
const glid = (
    o: Ut,
    type: OscillatorType,
    f: [number, number][],
    v: [number, number][],
    til: AudioNode = o.ut,
    skjelv?: [number, number]
) => {
    const k = o.ac.createOscillator(),
        g = o.ac.createGain(),
        slutt = v[v.length - 1][0];
    k.type = type;
    f.forEach(([t, h], i) =>
        i
            ? k.frequency.exponentialRampToValueAtTime(h, o.t + t)
            : k.frequency.setValueAtTime(h, o.t + t)
    );
    g.gain.setValueAtTime(0.0001, o.t);
    for (const [t, s] of v) g.gain.linearRampToValueAtTime(Math.max(0.0001, s), o.t + t);
    if (skjelv) {
        const l = o.ac.createOscillator(),
            m = o.ac.createGain();
        l.frequency.value = skjelv[0];
        m.gain.value = skjelv[1];
        l.connect(m).connect(k.frequency);
        l.start(o.t);
        l.stop(o.t + slutt + 0.05);
    }
    k.connect(g).connect(til);
    k.start(o.t + f[0][0]);
    k.stop(o.t + slutt + 0.05);
};
/** Sus gjennom et filter: vind, vinger, grus og pust. */
const sus = (
    o: Ut,
    f: [number, number][],
    v: [number, number][],
    q = 1,
    type: BiquadFilterType = 'bandpass',
    til: AudioNode = o.ut
) => {
    const k = o.ac.createBufferSource(),
        b = o.ac.createBiquadFilter(),
        g = o.ac.createGain(),
        slutt = v[v.length - 1][0];
    k.buffer = o.sus;
    k.loop = true;
    b.type = type;
    b.Q.value = q;
    f.forEach(([t, h], i) =>
        i
            ? b.frequency.exponentialRampToValueAtTime(h, o.t + t)
            : b.frequency.setValueAtTime(h, o.t + t)
    );
    g.gain.setValueAtTime(0.0001, o.t);
    for (const [t, s] of v) g.gain.linearRampToValueAtTime(Math.max(0.0001, s), o.t + t);
    k.connect(b).connect(g).connect(til);
    k.start(o.t, Math.random() * 1.5);
    k.stop(o.t + slutt + 0.05);
};
/** Et svelg: to smale filtre side om side som gjør en skarp tone til en stemme. */
const svelg = (o: Ut, a: number, b: number, q = 6) => {
    const inn = o.ac.createGain();
    for (const [f, s] of [
        [a, 1],
        [b, 0.55],
    ]) {
        const k = o.ac.createBiquadFilter(),
            g = o.ac.createGain();
        k.type = 'bandpass';
        k.frequency.value = f;
        k.Q.value = q;
        g.gain.value = s;
        inn.connect(k).connect(g).connect(o.ut);
    }
    return inn;
};
const tilf = (a: number, b: number) => a + Math.random() * (b - a);

const LYDER = {
    /** Foten til en kjempe treffer bakken. Du kjenner den mer enn du hører den. */
    trinn: (o: Ut) => {
        const f = tilf(0.92, 1.08);
        glid(
            o,
            'sine',
            [
                [0, 74 * f],
                [0.5, 29],
            ],
            [
                [0.012, 1],
                [0.16, 0.7],
                [0.85, 0],
            ]
        );
        glid(
            o,
            'triangle',
            [
                [0, 128 * f],
                [0.2, 52],
            ],
            [
                [0.008, 0.5],
                [0.26, 0],
            ]
        );
        sus(
            o,
            [
                [0, 420],
                [0.5, 90],
            ],
            [
                [0.01, 0.85],
                [0.18, 0.35],
                [0.9, 0],
            ],
            0.6,
            'lowpass'
        );
        // Grus og greiner som raser etterpå.
        sus(
            o,
            [
                [0, 1500],
                [1, 700],
            ],
            [
                [0.1, 0],
                [0.2, 0.12],
                [1.1, 0],
            ],
            0.8
        );
    },
    /** Bergtrollet stønner for seg selv. */
    stonn: (o: Ut) => {
        const s = svelg(o, 240, 620, 4),
            f = tilf(0.9, 1.1);
        glid(
            o,
            'sawtooth',
            [
                [0, 58 * f],
                [0.9, 82 * f],
                [2.6, 47 * f],
            ],
            [
                [0.35, 0.9],
                [1.5, 0.75],
                [2.9, 0],
            ],
            s,
            [5, 2.5]
        );
        glid(
            o,
            'sawtooth',
            [
                [0, 87 * f],
                [0.9, 122 * f],
                [2.6, 70 * f],
            ],
            [
                [0.4, 0.4],
                [1.5, 0.3],
                [2.8, 0],
            ],
            s
        );
        sus(
            o,
            [
                [0, 300],
                [2.8, 180],
            ],
            [
                [0.5, 0.3],
                [2.9, 0],
            ],
            1
        );
    },
    /** Risen snufser etter noen. */
    snufs: (o: Ut) => {
        for (const t of [0, 0.42, 0.75])
            sus(
                { ...o, t: o.t + t },
                [
                    [0, 700],
                    [0.26, 1500],
                ],
                [
                    [0.1, 0.5],
                    [0.28, 0],
                ],
                2.5
            );
    },
    /** Lyktemannen har sett deg. */
    skrik: (o: Ut) => {
        const s = svelg(o, 700, 1500, 3);
        glid(
            o,
            'sawtooth',
            [
                [0, 180],
                [0.3, 420],
                [1.3, 150],
            ],
            [
                [0.06, 1],
                [0.8, 0.7],
                [1.5, 0],
            ],
            s,
            [11, 24]
        );
        glid(
            o,
            'sine',
            [
                [0, 90],
                [1.4, 40],
            ],
            [
                [0.05, 0.7],
                [1.5, 0],
            ]
        );
    },
    /** En ulv som uler, langt borte eller nær. */
    ul: (o: Ut) => {
        const f = tilf(0.88, 1.14),
            l = tilf(2.3, 3.2),
            topp = 560 * f;
        glid(
            o,
            'triangle',
            [
                [0, 290 * f],
                [0.55, topp],
                [l * 0.7, topp * 0.94],
                [l, 330 * f],
            ],
            [
                [0.3, 0.42],
                [l * 0.65, 0.36],
                [l, 0],
            ],
            o.ut,
            [5.2, 7]
        );
        glid(
            o,
            'sine',
            [
                [0, 582 * f],
                [0.55, topp * 2.01],
                [l * 0.7, topp * 1.9],
                [l, 660 * f],
            ],
            [
                [0.4, 0.1],
                [l * 0.6, 0.07],
                [l, 0],
            ],
            o.ut,
            [5.2, 14]
        );
        sus(
            o,
            [
                [0, 600],
                [0.6, 1100],
                [l, 700],
            ],
            [
                [0.4, 0.05],
                [l, 0],
            ],
            3
        );
    },
    /** Dyp knurring rett før noe skjer. */
    knurr: (o: Ut) => {
        const s = svelg(o, 320, 900, 3);
        glid(
            o,
            'sawtooth',
            [
                [0, 70],
                [1.2, 92],
            ],
            [
                [0.2, 0.8],
                [1, 0.7],
                [1.4, 0],
            ],
            s,
            [24, 16]
        );
    },
    kra: (o: Ut) => {
        const n = 2 + Math.floor(Math.random() * 2),
            f = tilf(0.9, 1.12);
        for (let i = 0; i < n; i++) {
            const q = { ...o, t: o.t + i * tilf(0.3, 0.36) },
                s = svelg(q, 1150 * f, 2100 * f, 4);
            glid(
                q,
                'sawtooth',
                [
                    [0, 430 * f],
                    [0.07, 560 * f],
                    [0.23, 370 * f],
                ],
                [
                    [0.02, 1],
                    [0.15, 0.8],
                    [0.25, 0],
                ],
                s,
                [74, 90]
            );
            sus(
                q,
                [
                    [0, 1600],
                    [0.2, 1100],
                ],
                [
                    [0.02, 0.28],
                    [0.22, 0],
                ],
                2
            );
        }
    },
    /** Mange vinger på en gang. */
    vinger: (o: Ut) => {
        for (let i = 0; i < 15; i++) {
            const t = i * 0.062 + Math.random() * 0.02;
            sus(
                { ...o, t: o.t + t },
                [
                    [0, tilf(700, 1300)],
                    [0.06, 500],
                ],
                [
                    [0.012, 0.5 * (1 - i / 17)],
                    [0.075, 0],
                ],
                1.1
            );
        }
    },
    braek: (o: Ut) => {
        const f = tilf(0.85, 1.2),
            s = svelg(o, 880 * f, 1650 * f, 4);
        glid(
            o,
            'sawtooth',
            [
                [0, 270 * f],
                [0.12, 330 * f],
                [0.85, 285 * f],
            ],
            [
                [0.06, 0.95],
                [0.6, 0.8],
                [0.9, 0],
            ],
            s,
            [8.5, 34]
        );
    },
    /** Hjorten brøler. */
    brol: (o: Ut) => {
        const f = tilf(0.92, 1.1),
            s = svelg(o, 480, 1000, 3);
        glid(
            o,
            'sawtooth',
            [
                [0, 120 * f],
                [0.5, 210 * f],
                [1.7, 105 * f],
            ],
            [
                [0.15, 0.9],
                [1.1, 0.8],
                [1.9, 0],
            ],
            s,
            [19, 14]
        );
    },
    knekk: (o: Ut) => {
        for (const t of [0, 0.05])
            sus(
                { ...o, t: o.t + t },
                [
                    [0, 2300],
                    [0.05, 900],
                ],
                [
                    [0.004, 0.9],
                    [0.06, 0],
                ],
                2.5
            );
        glid(
            o,
            'triangle',
            [
                [0, 260],
                [0.06, 120],
            ],
            [
                [0.004, 0.4],
                [0.08, 0],
            ]
        );
    },
    /** Noen roper om hjelp. */
    rop: (o: Ut) => {
        const f = tilf(0.85, 1.25);
        for (const [t, a, b, l] of [
            [0, 250, 330, 0.24],
            [0.32, 340, 260, 0.62],
        ]) {
            const q = { ...o, t: o.t + t },
                s = svelg(q, 640, 1750, 5);
            glid(
                q,
                'sawtooth',
                [
                    [0, a * f],
                    [l * 0.4, b * f * 1.12],
                    [l, b * f * 0.9],
                ],
                [
                    [0.03, 1],
                    [l * 0.7, 0.8],
                    [l, 0],
                ],
                s,
                [6, 5]
            );
        }
    },
    /** Latter i mørket. */
    fnis: (o: Ut) => {
        for (let i = 0; i < 6; i++) {
            const q = { ...o, t: o.t + i * 0.13 },
                f = 560 - i * 34 + Math.random() * 40,
                s = svelg(q, 1050, 2300, 4);
            glid(
                q,
                'sawtooth',
                [
                    [0, f],
                    [0.08, f * 1.2],
                ],
                [
                    [0.015, 0.8],
                    [0.09, 0],
                ],
                s
            );
        }
    },
    kvekk: (o: Ut) => {
        const f = tilf(0.85, 1.2);
        for (const t of [0, 0.17])
            glid(
                { ...o, t: o.t + t },
                'square',
                [
                    [0, 165 * f],
                    [0.09, 215 * f],
                ],
                [
                    [0.015, 0.4],
                    [0.1, 0],
                ],
                svelg({ ...o, t: o.t + t }, 700 * f, 1500 * f, 5),
                [42, 40]
            );
    },
    /** Nøstemor nynner for seg selv: fire myke toner i moll, langt nede i berget. */
    nynn: (o: Ut) => {
        const q = svelg(o, 480, 1100, 2);
        (
            [
                [0, 0.8, 220],
                [0.85, 0.5, 262],
                [1.4, 0.5, 247],
                [1.95, 1.5, 196],
            ] as const
        ).forEach(([t, l, f]) =>
            glid(
                { ...o, t: o.t + t },
                'triangle',
                [
                    [0, f * 0.97],
                    [0.14, f],
                    [l, f * 0.985],
                ],
                [
                    [0.12, 0.34],
                    [l * 0.7, 0.28],
                    [l + 0.1, 0],
                ],
                q,
                [5, 4]
            )
        );
    },
    summing: (o: Ut) => {
        glid(
            o,
            'sawtooth',
            [
                [0, 205],
                [0.6, 236],
                [1.5, 198],
            ],
            [
                [0.4, 0.22],
                [1.1, 0.2],
                [1.6, 0],
            ],
            svelg(o, 420, 1200, 3),
            [9, 11]
        );
    },
    /** Tåkehjorten: som glass som synger. */
    klang: (o: Ut) => {
        const g = [196, 294, 392, 587, 784];
        g.forEach((f, i) => {
            const t = i * 0.16 + Math.random() * 0.06;
            glid(
                { ...o, t: o.t + t },
                'sine',
                [
                    [0, f],
                    [3, f * 1.004],
                ],
                [
                    [0.6, 0.2],
                    [1.6, 0.12],
                    [3.4, 0],
                ],
                o.ut,
                [4.4, 1.6]
            );
            glid(
                { ...o, t: o.t + t },
                'triangle',
                [
                    [0, f * 2.01],
                    [2, f * 2],
                ],
                [
                    [0.4, 0.05],
                    [2.4, 0],
                ]
            );
        });
    },
    /** Noe stort bryter vannet. */
    plask: (o: Ut) => {
        sus(
            o,
            [
                [0, 300],
                [0.3, 1300],
                [1.7, 260],
            ],
            [
                [0.08, 0.95],
                [0.5, 0.6],
                [2, 0],
            ],
            0.7,
            'lowpass'
        );
        glid(
            o,
            'sine',
            [
                [0, 110],
                [0.5, 42],
            ],
            [
                [0.03, 0.6],
                [0.7, 0],
            ]
        );
    },
    /** Sjøormen kaller under vann. */
    hval: (o: Ut) => {
        glid(
            o,
            'triangle',
            [
                [0, 92],
                [1.1, 214],
                [2.4, 128],
                [3.6, 176],
            ],
            [
                [0.6, 0.6],
                [2.8, 0.5],
                [3.9, 0],
            ],
            o.ut,
            [4, 5]
        );
        glid(
            o,
            'sine',
            [
                [0, 184],
                [1.1, 431],
                [2.4, 256],
                [3.6, 352],
            ],
            [
                [0.7, 0.16],
                [2.8, 0.12],
                [3.9, 0],
            ],
            o.ut,
            [4, 9]
        );
    },
    bjelle: (o: Ut) => {
        for (const t of [0, 0.31, 0.55])
            for (const [f, v, l] of [
                [812, 0.2, 0.5],
                [1290, 0.12, 0.32],
                [2140, 0.07, 0.2],
            ])
                glid(
                    { ...o, t: o.t + t },
                    'sine',
                    [
                        [0, f],
                        [l, f],
                    ],
                    [
                        [0.004, v],
                        [l, 0],
                    ]
                );
    },
    /** Tårnklokka: et dypt slag som blir hengende i lufta over hele byen. */
    tarnklokke: (o: Ut) => {
        // Kolven treffer bronsen.
        sus(
            o,
            [
                [0, 2600],
                [0.09, 900],
            ],
            [
                [0.003, 0.3],
                [0.1, 0],
            ],
            1.4
        );
        // Deltonene i ei ekte kirkeklokke. Den lille tersen er det som gjør den alvorlig.
        for (const [f, v, l] of [
            [98, 0.3, 4.9],
            [196, 0.34, 4.2],
            [197.3, 0.16, 4.2],
            [233, 0.22, 3],
            [294, 0.14, 2.3],
            [392, 0.24, 1.9],
            [588, 0.12, 1.1],
            [790, 0.08, 0.7],
            [1046, 0.05, 0.4],
        ])
            glid(
                o,
                'sine',
                [
                    [0, f],
                    [l, f],
                ],
                [
                    [0.005, v * 0.6],
                    [l * 0.25, v * 0.27],
                    [l * 0.6, v * 0.08],
                    [l, 0],
                ]
            );
    },
    /** Suppa som koker: store, late bobler. */
    suppe: (o: Ut) => {
        for (let i = 0; i < 5; i++) {
            const t = i * 0.19 + Math.random() * 0.12,
                f = 120 + Math.random() * 130;
            glid(
                { ...o, t: o.t + t },
                'sine',
                [
                    [0, f],
                    [0.1, f * 2.1],
                ],
                [
                    [0.03, 0.3],
                    [0.1, 0],
                ]
            );
        }
    },
    /** Ei stor klokke av is: noe er i veien for deg. */
    hjerte: (o: Ut) => {
        for (const t of [0, 0.24])
            glid(
                { ...o, t: o.t + t },
                'sine',
                [
                    [0, 70],
                    [0.15, 44],
                ],
                [
                    [0.01, 0.9],
                    [0.2, 0],
                ]
            );
    },
};
export type Villyd = keyof typeof LYDER;
const sist: Partial<Record<Villyd, number>> = {};
let antall = 0;

/** Så sterkt høres noe `d` meter unna, når det kan høres `rekke` meter. */
export const styrkeVed = (d: number, rekke: number) => klem(1 - d / rekke, 0, 1) ** 1.6;

/** Spiller lyden der den skjer. `rekke` er hvor langt den høres i meter. Svarer nei hvis den ikke hørtes. */
export const villyd = (s: Spill, navn: Villyd, x: number, z: number, v = 1, rekke = 60) => {
    const a = effektanlegg(),
        j = s.jeg,
        d = Math.hypot(x - j.x, z - j.z),
        styrke = v * styrkeVed(d, rekke);
    if (!a || styrke < 0.015 || antall > 9) return false;
    const { ac } = a,
        t = ac.currentTime;
    if (t - (sist[navn] ?? -1) < 0.09) return false;
    sist[navn] = t;
    const g = ac.createGain(),
        f = ac.createBiquadFilter(),
        p = ac.createStereoPanner(),
        fjern = klem(d / rekke, 0, 1);
    g.gain.value = Math.min(1, styrke);
    f.type = 'lowpass';
    // Skogen spiser de lyse tonene først.
    f.frequency.value = 9500 * (1 - fjern) ** 2 + 420;
    // Kameraet ser i retningen `vend`. Det som er til høyre, høres i høyre øre.
    p.pan.value =
        d < 1 ? 0 : klem(-Math.sin(Math.atan2(x - j.x, z - j.z) - s.kamera.vend), -1, 1) * 0.8;
    g.connect(f).connect(p).connect(a.ut);
    if (a.ekko) p.connect(a.ekko);
    // Ute svarer åsene. Jo lenger unna, desto mer av det du hører, er ekko.
    if (rekke > 90) {
        const e = ac.createDelay(1),
            m = ac.createGain();
        e.delayTime.value = 0.31;
        m.gain.value = 0.16 + 0.3 * fjern;
        f.connect(e).connect(m).connect(p);
        const e2 = ac.createDelay(1),
            m2 = ac.createGain();
        e2.delayTime.value = 0.23;
        m2.gain.value = 0.5;
        m.connect(e2).connect(m2).connect(p);
    }
    LYDER[navn]({ ac, ut: g, t: t + 0.005, sus: a.sus });
    antall++;
    setTimeout(() => {
        antall--;
        p.disconnect();
    }, 5200);
    return true;
};

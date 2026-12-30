// Leiren på Utkikken, der alle begynner: et bål som brenner, et telt, et flagg, og en vete av tømmer.
// Den gir den første utsikten noe nært å se forbi. Midten er fri, for der er kista og veien ut.

import * as T from 'three';
import { UTKIKKEN, bakke } from '../regler/kart';
import { bland, jevn, lagTilfeldig, stoy } from '../regler/tall';
import { VERKSTED, VINGEN, iVerkstedet } from '../regler/vinge';
import type { Vegg } from './by';
import { fro, ny } from './bygg';
import { ball, ring, stang } from './former';
import { mykt } from './funnmodeller';
import { K } from './hus';
import { Ildsted } from './ild';
import { Klynge, type Plass } from './klynge';
import { fjernKroner, settKroner } from './kroner';
import { Toystoff } from './toystoff';
import { verksted } from './falk';
import { vakttre } from './traer';

const TOMMER = ['#a8744a', '#8f5f3c', '#bb8656', '#7d5236'],
    STEIN = ['#a9a2b8', '#8f8a9e', '#bdb6c8'];

/** Veten: stokker på skrå mot hverandre, klare til å tennes hvis noe truer landet. */
export const vete = () => {
    fro(171);
    const b = ny(),
        r = lagTilfeldig(171),
        n = K.fin ? 15 : 8,
        rund = K.fin ? 7 : 4;
    for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + r() * 0.12,
            ut = 1.28 + r() * 0.16,
            opp = 3.5 + r() * 0.75;
        stang(
            b,
            [Math.sin(a) * ut, -0.15, Math.cos(a) * ut],
            [-Math.sin(a) * 0.22, opp, -Math.cos(a) * 0.22],
            0.14 + r() * 0.04,
            0.08,
            TOMMER[i % 4],
            rund
        );
    }
    // Tau rundt, og stein som holder stokkene på plass.
    if (K.fin)
        for (const [y, q] of [
            [1.1, 1.02],
            [1.22, 0.98],
            [2.55, 0.46],
        ])
            ring(b, q, 0.05, '#e2c48c', 0, y, 0, Math.PI / 2);
    const m = K.fin ? 13 : 7;
    for (let i = 0; i < m; i++) {
        const a = (i / m) * 6.283,
            s = (K.fin ? 0.3 : 0.42) + r() * 0.14;
        b.legg(
            new T.DodecahedronGeometry(s, 0),
            STEIN[i % 3],
            Math.sin(a) * 1.62,
            0.06,
            Math.cos(a) * 1.62,
            r() * 3,
            r() * 3,
            0,
            [1, 0.72, 1]
        );
    }
    return b.geo(0.22);
};
/** En flat stein å gå på: ujevn i kanten, rund i hjørnene og litt slitt på midten. */
const tramp = () => {
    const n = K.fin ? 15 : 8,
        ringer = K.fin
            ? [
                  [0.52, -0.16],
                  [0.5, -0.01],
                  [0.45, 0.035],
                  [0.36, 0.05],
              ]
            : [
                  [0.52, -0.16],
                  [0.46, 0.04],
              ],
        p: number[] = [],
        pkt = (i: number, q: number) => {
            const a = ((i % n) / n) * 6.283,
                kant = 1 + 0.07 * Math.sin(a * 2 + 0.6) + 0.05 * Math.sin(a * 3 + 2.1),
                [r, y] = ringer[q];
            return [Math.cos(a) * r * kant, y, Math.sin(a) * r * kant * 0.84];
        };
    for (let i = 0; i < n; i++) {
        for (let q = 0; q + 1 < ringer.length; q++)
            p.push(
                ...pkt(i, q),
                ...pkt(i, q + 1),
                ...pkt(i + 1, q),
                ...pkt(i + 1, q),
                ...pkt(i, q + 1),
                ...pkt(i + 1, q + 1)
            );
        p.push(...pkt(i, ringer.length - 1), 0, 0.045, 0, ...pkt(i + 1, ringer.length - 1));
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    return ny()
        .legg(mykt(g, 0.15), (x, y, z) => {
            // Lysest der flest har gått.
            const d = Math.hypot(x, z * 1.2);
            return y < 0 ? '#7d7789' : d < 0.12 ? '#aaa3b4' : d < 0.42 ? '#a19aac' : '#8f899b';
        })
        .geo(0);
};
/** Tykke stokker å sitte på. */
const sittestokk = () => {
    fro(173);
    const b = ny();
    stang(b, [-0.95, 0.24, 0], [0.95, 0.27, 0], 0.27, 0.25, TOMMER[1], K.fin ? 9 : 5);
    if (K.fin)
        for (const s of [-1, 1])
            ball(b, 0.235, '#e0b98a', s * 0.95, 0.255, 0, 0, 0, 0, [0.12, 1, 1]);
    return b.geo(0.25);
};

// Bålet og treet står på hver sin side av det første bildet, med hele dalen imellom.
const BAAL = { x: 33, z: 310.4 },
    TELT = { x: 37.8, z: 313.6 },
    VETE = { x: 15.4, z: 314.6 },
    FLAGG = { x: 35.6, z: 307.4 },
    TRE = { x: 19.2, z: 308.6 };
/** Her vokser det ikke gress. */
const BART: [number, number, number][] = [
    [BAAL.x, BAAL.z, 1.25],
    [TELT.x, TELT.z, 1.9],
    [(BAAL.x + TELT.x) / 2, (BAAL.z + TELT.z) / 2, 1.6],
    [VETE.x, VETE.z, 1.5],
    [VERKSTED.x, VERKSTED.z - 1.5, 1.9],
    [VERKSTED.x, VERKSTED.z + 1.5, 1.9],
    [VINGEN.x, VINGEN.z, 1.8],
    [VINGEN.x + 1.3, VINGEN.z + 3.8, 1.3],
];
/** Her er gresset høyt og fullt av blomster: på begge sider av deg når du begynner, men ikke i veien. */
export const blomsterkant = (x: number, z: number) => {
    if (
        Math.abs(x - UTKIKKEN.x) > 17 ||
        Math.abs(z - 312) > 11 ||
        Math.hypot(x - 22.4, z - 306.9) < 2
    )
        return 0;
    const bak = jevn(z, 311.6, 313.4),
        side = Math.abs(x - 27.2);
    return (
        bland(jevn(side, 3.6, 6), jevn(side, 1.7, 3), bak) *
        (1 - jevn(z, 320, 323)) *
        jevn(stoy(x / 3.1 + 5, z / 3.1), -0.55, -0.1)
    );
};
export const bartPaaUtkikken = (x: number, z: number) =>
    Math.abs(x - UTKIKKEN.x) < 20 &&
    Math.abs(z - 316) < 12 &&
    BART.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r);

export class Utkikk {
    readonly vegger: Vegg[];
    readonly ild = new Ildsted(BAAL.x, bakke(BAAL.x, BAAL.z) + 0.5, BAAL.z, 1, 0.36);
    private g: Klynge;
    private toy: T.Mesh;
    private tre: T.InstancedMesh[];
    private paa = true;

    constructor(
        til: T.Object3D,
        mat: T.Material,
        modeller: Record<string, () => T.BufferGeometry>,
        toymat: T.Material
    ) {
        const mot = (x: number, z: number) => Math.atan2(BAAL.x - x, BAAL.z - z),
            ting: Omit<Plass, 'y'>[] = [
                { m: 'baal', ...BAAL },
                { m: 'telt', ...TELT, r: mot(TELT.x, TELT.z) },
                { m: 'vete', ...VETE },
                { m: 'stang', ...FLAGG },
                { m: 'ved', x: 36.4, z: 318, r: 0.45, s: 0.8 },
                { m: 'sekker', x: 38.6, z: 310.6, r: -0.7, s: 0.9 },
                { m: 'kasse', x: 35.6, z: 315.9, r: 0.5, s: 0.9 },
                { m: 'falkverksted', ...VERKSTED },
            ];
        for (const [x, z] of [
            [33.7, 313.2],
            [35.9, 309.7],
        ])
            ting.push({ m: 'sittestokk', x, z, r: mot(x, z) });
        // Flate steiner fra leiren og ut mot kanten.
        for (let i = 0; i < 13; i++) {
            const t = i / 12;
            ting.push({
                m: 'tramp',
                x: 27.4 - Math.sin(t * 2.6) * 1.9 + (i % 2 ? 0.3 : -0.3),
                z: 329.5 - t * 25,
                r: i * 1.9,
                s: 0.75 + ((i * 7) % 5) * 0.12,
            });
        }
        this.g = new Klynge(
            til,
            mat,
            { ...modeller, vete, tramp, sittestokk, falkverksted: verksted },
            ting.map((p) => ({ ...p, y: bakke(p.x, p.z) }))
        );
        const toy = new Toystoff(),
            fy = bakke(FLAGG.x, FLAGG.z);
        toy.flagg(FLAGG.x, fy + 6.75, FLAGG.z, 2.5, 1.5, '#2f8a94', '#fff4dc');
        for (const [x, z, h] of [
            [TELT.x, TELT.z, 2.5],
            [41.5, 309.5, 0.1],
        ]) {
            const l = Math.hypot(x - FLAGG.x, z - FLAGG.z);
            toy.vimpler(
                [FLAGG.x, fy + 6.1, FLAGG.z],
                [x, bakke(x, z) + h, z],
                l * 0.06,
                Math.round(l / 0.7),
                ['#c8503a', '#ffcf5a', '#3f7fa8', '#5f9a63', '#fff4dc']
            );
        }
        this.toy = new T.Mesh(toy.lag(), toymat);
        this.toy.castShadow = true;
        til.add(this.toy);
        const boks = (x: number, z: number, hl: number, hb: number, h: number, r = 0): Vegg => ({
            x,
            z,
            hl,
            hb,
            r,
            y1: bakke(x, z) + h,
        });
        this.vegger = [
            boks(BAAL.x, BAAL.z, 0.5, 0.5, 0.6),
            boks(TELT.x, TELT.z, 1.35, 1.5, 1.9, mot(TELT.x, TELT.z)),
            boks(VETE.x, VETE.z, 1.15, 1.15, 3.6),
            boks(FLAGG.x, FLAGG.z, 0.15, 0.15, 7),
            boks(36.4, 318, 1, 0.36, 1, 0.45),
            boks(38.6, 310.6, 0.7, 0.45, 0.6, -0.7),
            boks(35.6, 315.9, 0.4, 0.4, 0.75, 0.5),
            boks(TRE.x, TRE.z, 0.7, 0.7, 4),
            // Bakveggen og benken til Falk, og stolpene foran.
            boks(iVerkstedet(0, -1.05).x, VERKSTED.z, 2.7, 0.4, 2.3, VERKSTED.r),
            ...[-2.7, 2.7].map((x) => {
                const p = iVerkstedet(x, 1.35);
                return boks(p.x, p.z, 0.14, 0.14, 3);
            }),
            boks(VINGEN.x, VINGEN.z, 1.15, 0.85, 1.7, -Math.PI / 2),
        ];
        // Treet har en enkel utgave til når du ser det fra landet nedenfor.
        const tre = { m: 'tre', ...TRE, y: bakke(TRE.x, TRE.z) - 0.1 };
        this.tre = [true, false].map((fin) => settKroner(til, vakttre(fin), [tre])!);
    }
    tegn(kam: T.Camera) {
        const d = Math.hypot(kam.position.x - UTKIKKEN.x, kam.position.z - UTKIKKEN.z),
            paa = d < 420;
        if (paa !== this.paa) {
            this.paa = paa;
            for (const m of this.g.grov) m.visible = paa;
        }
        this.toy.visible = d < 260;
        this.tre.forEach((m, i) => (m.visible = i ? d >= 60 && d < 900 : d < 60));
        if (paa) this.g.velg(kam);
    }
    dispose() {
        this.g.dispose();
        this.tre.forEach(fjernKroner);
        this.toy.removeFromParent();
        this.toy.geometry.dispose();
    }
}

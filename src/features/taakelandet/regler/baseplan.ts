// Hvor alt står i en base. Det du bruker, står i en ring rundt en åpen plass, med forsiden inn. Veiene går ut mellom
// dem, og husene ligger bak. Eieren vil ha god plass: `baser.test.ts` passer på avstandene.

import { BASER } from './baser';
import { STED, VEI, linjene } from './kart';
import { vinkel } from './tall';

/** Det du kan bruke i en base. */
export type Basedel =
    'skyss' | 'tavle' | 'marked' | 'bank' | 'gryte' | 'arbeidsbenk' | 'smie' | 'ovn';
/** Her er tavla borte, og oppdragene starter hos folk, i hendelser, spor og ting. Se skogfolk.ts. */
export const UTEN_TAVLE: readonly number[] = [3];
/** Det som står i alle basene, i den rekkefølgen du møter det. Skyssen er alltid nærmest en vei. */
export const DAGLIG: Basedel[] = ['skyss', 'tavle', 'marked', 'bank', 'gryte', 'arbeidsbenk'];
/** Så langt fra midten du står når du bruker noe. */
export const BRUK = 22.5;
/** Husene folk bor i, står så langt ute. */
export const HUSRING = 38;
/** Så langt til siden for en vei må det være, i radianer. */
const VEIKANT = 0.33;

/** Hvilken vei veiene går ut fra et sted. */
const retninger = STED.map(() => null as number[] | null);
export const veiUt = (i: number) =>
    (retninger[i] ??= VEI.flatMap((v, k) => {
        if (!v.includes(i)) return [];
        const l = linjene().veier[k],
            s = STED[i],
            n = l.x.length,
            fra = v[0] === i;
        for (let q = 0; q < n; q++) {
            const e = fra ? q : n - 1 - q;
            if (Math.hypot(l.x[e] - s.x, l.z[e] - s.z) > 21)
                return [Math.atan2(l.x[e] - s.x, l.z[e] - s.z)];
        }
        return [];
    }));

export type Baseplan = {
    veier: number[];
    /** Hva som står i hvilken retning. */
    deler: { slag: Basedel; a: number }[];
    /** Retningene det er plass til hus i, de beste først. */
    hus: number[];
    /** Der du kommer med skyssen, og der du våkner: ved bålet midt på plassen. */
    ankomst: { x: number; z: number; r: number };
};
/** Der du kommer i basene som har fått sin egen tegning, i meter fra midten. Se ../scene/baser. */
const ANKOMST: Partial<Record<number, [x: number, z: number]>> = {
    3: [-6, 6],
    5: [5.5, 5],
    6: [-5, 6],
    8: [-6, -3.5],
};
const PLANER = new Map<number, Baseplan>();
const lagPlan = (i: number): Baseplan => {
    const veier = [...veiUt(i)].sort((a, b) => a - b),
        slag: Basedel[] = BASER[i].verksted ? [...DAGLIG, 'smie', 'ovn'] : DAGLIG,
        // Buene mellom veiene, og hvor mange ting som står i hver.
        buer = veier.map((fra, k) => ({
            fra,
            l: (veier[k + 1] ?? veier[0] + 2 * Math.PI) - fra,
            n: 0,
        })),
        avstand = (b: (typeof buer)[number], n: number) =>
            n > 1 ? (b.l - 2 * VEIKANT) / (n - 1) : b.l - 2 * VEIKANT + 1;
    for (let k = 0; k < slag.length; k++)
        buer.reduce((a, b) => (avstand(b, b.n + 1) > avstand(a, a.n + 1) ? b : a)).n++;
    const vinkler = buer.flatMap((b) =>
            Array.from({ length: b.n }, (_, k) =>
                b.n > 1
                    ? b.fra + VEIKANT + (k * (b.l - 2 * VEIKANT)) / (b.n - 1)
                    : b.fra + Math.min(b.l / 2, VEIKANT + 0.25)
            )
        ),
        // Markedet er bredest, så det står aldri rett ved en vei når det kan stå midt i en bue.
        kant = buer.flatMap((b) => Array.from({ length: b.n }, (_, k) => !k || k === b.n - 1)),
        midt = kant.indexOf(false),
        rekke: Basedel[] = slag.filter((s) => s !== 'marked');
    if (midt >= 0) rekke.splice(midt, 0, 'marked');
    const deler = (midt < 0 ? slag : rekke).map((s, k) => {
            const a = vinkler[k],
                vei = veier.find((q) => Math.abs(vinkel(q, a)) < VEIKANT + 0.01);
            // Må markedet likevel stå ved en vei, trekkes det litt unna.
            return {
                slag: s,
                a: a + (s === 'marked' && vei !== undefined ? Math.sign(vinkel(vei, a)) * 0.12 : 0),
            };
        }),
        // Husene står bak åpningene mellom det du bruker.
        hus = buer
            .flatMap((b) => {
                const n = Math.max(1, Math.floor((b.l - 2 * 0.24) / 0.36));
                return Array.from(
                    { length: n + 1 },
                    (_, k) => b.fra + 0.24 + (k * (b.l - 0.48)) / n
                );
            })
            .map((a, k) => ({ a, k: (k * 5) % 7 }))
            .sort((p, q) => p.k - q.k)
            .map((q) => q.a),
        { x, z } = STED[i],
        // Mellom skyssen og bålet, med ansiktet mot bålet.
        a = deler[0].a,
        egen = ANKOMST[i];
    return {
        veier,
        deler,
        hus,
        ankomst: egen
            ? { x: x + egen[0], z: z + egen[1], r: Math.atan2(-egen[0], -egen[1]) }
            : { x: x + Math.sin(a) * 11, z: z + Math.cos(a) * 11, r: a + Math.PI },
    };
};
export const baseplan = (i: number) => {
    let p = PLANER.get(i);
    if (!p) PLANER.set(i, (p = lagPlan(i)));
    return p;
};
export const ankomst = (i: number) => baseplan(i).ankomst;

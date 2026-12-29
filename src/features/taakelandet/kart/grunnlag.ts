// Det som ligger fast på kartet: hvor kysten går, og hva slags landskap som er hvor. Regnes ut litt og
// litt mens du spiller, så kartet er klart når du åpner det.

import { papir } from '../drakt/penn';
import { lerret } from '../drakt/lerret';
import { FUNNRUTE, funnI } from '../regler/funn';
import { KANT, hoyde, landsdel } from '../regler/kart';
import { tetthet } from '../regler/natur';
import { stoy } from '../regler/tall';
import { UTGAVER, forberedelser, type Natur } from './symboler';

/** Meter mellom punktene landskapet er målt i, og mellom de små tegningene når du ser nært. */
export const MASKE = 100;
export const NX = Math.round((KANT.x1 - KANT.x0) / MASKE) + 1,
    NZ = Math.round((KANT.z1 - KANT.z0) / MASKE) + 1;
/** Nær kysten måles det tettere. */
const FIN = 4;
export type Tegningen = {
    x: number;
    z: number;
    natur: Natur;
    v: number;
    /** Hvor viktig den er. Høye nivåer er med også når du ser hele landet. */
    niva: number;
};
const TOPPNIVA = 4;
const nivaet = (i: number, j: number) => {
    let n = 0;
    while (n < TOPPNIVA && !(i & 1) && !(j & 1)) {
        n++;
        i >>= 1;
        j >>= 1;
    }
    return n;
};
/** Et fast, tilfeldig tall for hver rute. */
const lodd = (i: number, j: number, n: number) => {
    let h = Math.imul(i + 7, 374761393) ^ Math.imul(j + 13, 668265263) ^ Math.imul(n, 69069);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const naturen = (x: number, z: number, h: number, t: number): Natur | null => {
    const land = landsdel(x, z);
    if (h < 0.5 || land === 'hav') return land === 'taake' || t < 0.93 ? null : 'boelge';
    if (land === 'taake') return t < 0.6 ? 'taake' : t < 0.75 && h > 4 ? 'dod' : null;
    if (land === 'ild') {
        if (h > 150) return 'ildfjell';
        return h > 62 ? (t < 0.6 ? 'aas' : null) : t < 0.35 ? 'dod' : null;
    }
    if (h > 130) return 'fjell';
    const skog = tetthet(x, z, h);
    if (h > 60 && t < 0.55) return 'aas';
    if (skog > 0.38 || (land === 'skog' && t < 0.7))
        return land === 'kyst'
            ? 'furu'
            : land === 'dal' && stoy(x / 500 + 3, z / 500) > -0.1
              ? 'lauv'
              : 'gran';
    if (h > 38 && t < 0.4) return 'aas';
    return t > 0.62 ? 'gress' : null;
};
type Punkt = [number, number];
export class Grunnlag {
    /** Fra nord til sør, så det som står nærmest, ligger foran. */
    readonly tegninger: Tegningen[] = [];
    kyst: Punkt[][] = [];
    /** Bølgene som følger kysten utover, som på gamle kart. */
    rippel: Punkt[][] = [];
    /** Øker hver gang det er noe nytt å tegne. */
    versjon = 0;
    ferdig = false;
    /** Er alle funnene i landet regnet ut? Det tar tid første gang. */
    funnKlare = false;
    flis: HTMLCanvasElement | null = null;
    private hoyder = new Float32Array(NX * NZ);
    private jobb = this.arbeid();
    /** Jobber høyst så mange millisekunder. */
    steg(ms: number) {
        if (this.ferdig) return;
        const t = performance.now();
        while (performance.now() - t < ms)
            if (this.jobb.next().done) {
                this.ferdig = true;
                this.versjon++;
                return;
            }
    }
    private *arbeid() {
        const h = this.hoyder;
        this.flis = lerret(300, 300, (g) => papir(g, 300, 300), 1.5);
        yield;
        for (let j = 0; j < NZ; j++) {
            for (let i = 0; i < NX; i++) {
                h[j * NX + i] = hoyde(KANT.x0 + i * MASKE, KANT.z0 + j * MASKE);
                if (i % 40 === 39) yield;
            }
        }
        yield* this.finnKyst();
        for (let j = 0; j < NZ; j++) {
            for (let i = 0; i < NX; i++) {
                const niva = nivaet(i, j),
                    rom = MASKE * 2 ** niva * 0.36,
                    x = KANT.x0 + i * MASKE + (lodd(i, j, 1) * 2 - 1) * rom,
                    z = KANT.z0 + j * MASKE + (lodd(i, j, 2) * 2 - 1) * rom,
                    n = naturen(x, z, this.hoyden(x, z), lodd(i, j, 3));
                if (n)
                    this.tegninger.push({
                        x,
                        z,
                        natur: n,
                        v: Math.floor(lodd(i, j, 4) * UTGAVER),
                        niva,
                    });
                if (i % 40 === 39) yield;
            }
            if (j % 6 === 5) this.versjon++;
        }
        this.tegninger.sort((a, b) => a.z - b.z);
        yield* forberedelser();
        for (let j = Math.floor(KANT.z0 / FUNNRUTE); j * FUNNRUTE < KANT.z1; j++)
            for (let i = Math.floor(KANT.x0 / FUNNRUTE); i * FUNNRUTE < KANT.x1; i++) {
                funnI(i, j);
                yield;
            }
        this.funnKlare = true;
    }
    private hoyden(x: number, z: number) {
        const u = Math.max(0, Math.min(NX - 1.001, (x - KANT.x0) / MASKE)),
            v = Math.max(0, Math.min(NZ - 1.001, (z - KANT.z0) / MASKE)),
            i = Math.floor(u),
            j = Math.floor(v),
            a = u - i,
            b = v - j,
            h = this.hoyder,
            k = j * NX + i;
        return (
            (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) +
            (h[k + NX] * (1 - a) + h[k + NX + 1] * a) * b
        );
    }
    private rippelen(l: Punkt[], ut: number) {
        let strek: Punkt[] = [];
        const slutt = () => {
            if (strek.length > 4) this.rippel.push(strek);
            strek = [];
        };
        for (let i = 4; i < l.length - 4; i += 3) {
            const [x0, z0] = l[i - 4],
                [x1, z1] = l[i + 4],
                n = Math.hypot(x1 - x0, z1 - z0) || 1,
                dx = ((z1 - z0) / n) * ut,
                dz = (-(x1 - x0) / n) * ut,
                [x, z] = l[i],
                en = this.hoyden(x + dx, z + dz),
                to = this.hoyden(x - dx, z - dz),
                s = en < to ? 1 : -1;
            // Inne i trange viker er det ikke plass til bølgene.
            if (Math.min(en, to) > -2 - ut / 40) slutt();
            else strek.push([x + dx * s, z + dz * s]);
        }
        slutt();
    }
    /** Går langs alle ruter der land møter hav, og binder bitene sammen til lange streker. */
    private *finnKyst() {
        const h = this.hoyder,
            m = MASKE / FIN,
            fine = new Map<number, number>(),
            FNX = (NX - 1) * FIN + 1,
            maal = (i: number, j: number) => {
                const k = j * FNX + i;
                let y = fine.get(k);
                if (y === undefined) {
                    y = hoyde(KANT.x0 + i * m, KANT.z0 + j * m);
                    fine.set(k, y);
                }
                return y;
            },
            biter = new Map<string, Punkt[]>(),
            nokkel = (p: Punkt) => `${Math.round(p[0] * 10)},${Math.round(p[1] * 10)}`,
            legg = (a: Punkt, b: Punkt) => {
                // Finn en strek som slutter i `a` eller i `b`, og heng denne biten på.
                const A = nokkel(a),
                    B = nokkel(b);
                if (A === B) return;
                const p = biter.get(A),
                    q = biter.get(B);
                if (p) {
                    biter.delete(A);
                    if (nokkel(p[0]) === A) p.reverse();
                    if (q && q !== p) {
                        biter.delete(B);
                        if (nokkel(q[0]) !== B) q.reverse();
                        p.push(...q);
                        biter.set(nokkel(q[q.length - 1]), p);
                        return;
                    }
                    p.push(b);
                    if (!q) biter.set(B, p);
                } else if (q) {
                    biter.delete(B);
                    if (nokkel(q[0]) === B) q.reverse();
                    q.push(a);
                    biter.set(A, q);
                } else {
                    const ny = [a, b];
                    biter.set(A, ny);
                    biter.set(B, ny);
                }
            };
        const alle = new Set<Punkt[]>();
        for (let j = 0; j < NZ - 1; j++) {
            for (let i = 0; i < NX - 1; i++) {
                const k = j * NX + i,
                    vaate = +(h[k] < 0) + +(h[k + 1] < 0) + +(h[k + NX] < 0) + +(h[k + NX + 1] < 0);
                if (!vaate || vaate === 4) continue;
                for (let q = 0; q < FIN; q++)
                    for (let p = 0; p < FIN; p++) {
                        const x = i * FIN + p,
                            z = j * FIN + q,
                            y = [maal(x, z), maal(x + 1, z), maal(x + 1, z + 1), maal(x, z + 1)],
                            hj: Punkt[] = [
                                [x, z],
                                [x + 1, z],
                                [x + 1, z + 1],
                                [x, z + 1],
                            ],
                            kryss: Punkt[] = [];
                        for (let e = 0; e < 4; e++) {
                            const a = y[e],
                                b = y[(e + 1) % 4];
                            if (a < 0 === b < 0) continue;
                            const t = a / (a - b),
                                A = hj[e],
                                B = hj[(e + 1) % 4];
                            kryss.push([
                                KANT.x0 + (A[0] + (B[0] - A[0]) * t) * m,
                                KANT.z0 + (A[1] + (B[1] - A[1]) * t) * m,
                            ]);
                        }
                        for (let n = 0; n + 1 < kryss.length; n += 2) legg(kryss[n], kryss[n + 1]);
                    }
                yield;
            }
        }
        for (const p of biter.values()) alle.add(p);
        // Der en vei går på steiner over sundet, blir det bare løse biter. De er ikke land.
        this.kyst = [...alle]
            .filter((p) => p.length > (nokkel(p[0]) === nokkel(p[p.length - 1]) ? 14 : 70))
            .map(glatt);
        this.versjon++;
        yield;
        for (const l of this.kyst) {
            for (const ut of [75, 165, 280]) this.rippelen(l, ut);
            yield;
        }
        this.versjon++;
    }
}
/** Runder av hjørnene, og tar bort annethvert punkt som ikke betyr noe. */
const glatt = (p: Punkt[]): Punkt[] => {
    const ut: Punkt[] = [p[0]];
    for (let i = 0; i < p.length - 1; i += 1) {
        const a = p[i],
            b = p[i + 1];
        ut.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
    }
    ut.push(p[p.length - 1]);
    return ut;
};

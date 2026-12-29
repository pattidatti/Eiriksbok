// Setter en stil sammen: egne kroppsdeler, og våpen, verktøy, hatter og yrkesklær fra resten av spillet.

import * as T from 'three';
import { bland, klem } from '../../regler/tall';
import { fro, ny, type Bygg } from '../bygg';
import { figurdeler, type Figurdel } from '../folkdeler';
import { ROLLER, omriss, type Rolle, type Rolledel } from '../roller';
import { brettUt, lagFor } from './maling';
import { kanter, samling, snittVed, type Maal, type Snitt, type Stil, type V3 } from './felles';

export type Deler = Partial<Record<Figurdel, (b: Bygg) => unknown>>;
export type Drakter = Partial<Record<Rolle, Partial<Record<Rolledel, (b: Bygg) => unknown>>>>;

type Oppskrift = {
    maal: Maal;
    /** Så mye hatter og masker må krympes for å passe på hodet. */
    hodemaal: V3;
    /** Kroppen klærne skal følge, fra den nederste kanten og opp. */
    kropp: Snitt[];
    /** Midjen, og kanten nederst på et forkle. */
    livet: number;
    bunn: number;
    deler: Deler;
    /** Yrkesklær som er tegnet for denne kroppen. De andre sys om fra `roller.ts`. */
    drakter: Drakter;
    /** Hvor bratt to flater må møtes før det blir en skarp kant. 0 gir bare flate flater. */
    knekk: number;
    skjort?: boolean;
};

/** Høydene klærne i `roller.ts` er sydd etter: kanten nederst, midjen og halsen. */
const [BUNN, LIVET, HALS] = [-0.1, 0.232, 0.645];
/** Syr om et plagg: hvert punkt beholder vinkelen og avstanden fra kroppen, men følger den nye kroppen. */
const syOm = (g: T.BufferGeometry, { kropp, livet, bunn }: Oppskrift) => {
    const p = g.attributes.position,
        hals = kropp[kropp.length - 1][0];
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
            y = p.getY(i),
            z = p.getZ(i) / 0.8,
            a = Math.atan2(x, z),
            k = Math.hypot(x, z) / omriss(y),
            ut = Math.max(0, k - 1) * omriss(y) * 0.85,
            ny_ =
                y < LIVET
                    ? livet + ((y - LIVET) / (LIVET - BUNN)) * (livet - bunn)
                    : bland(livet, hals, (y - LIVET) / (HALS - LIVET)),
            // Halsen er smal på begge. Kragen skal ligge på skuldrene, ikke følge halsen inn.
            [, rx, rz, dz] = snittVed(kropp, Math.min(ny_, hals - 0.045)),
            r = klem(k, 0, 1);
        p.setXYZ(i, Math.sin(a) * (rx * r + ut), ny_, dz + Math.cos(a) * (rz * r + ut));
    }
};
export const lagStil = (o: Oppskrift): Stil => {
    const egen = samling(o.deler, o.knekk, 0.15),
        drakt = samling(
            Object.fromEntries(
                Object.entries(o.drakter).flatMap(([r, d]) =>
                    Object.entries(d!).map(([k, f]) => [r + k, f])
                )
            ),
            o.knekk,
            0.14,
            () => 'drakt'
        ),
        lant = new Map<string, T.BufferGeometry>();
    /** Lager noe fra resten av spillet ferdig én gang, med malte detaljer. */
    const laan = (navn: string, lag: () => T.BufferGeometry) => {
        let g = lant.get(navn);
        if (!g) lant.set(navn, (g = lag()));
        return g;
    };
    return {
        maal: o.maal,
        hodemaal: o.hodemaal,
        skjort: o.skjort ?? false,
        deler: Object.keys(o.deler) as Figurdel[],
        del: (k, enkel = false) =>
            egen(k, enkel) ??
            laan(k + enkel, () => {
                const ting = figurdeler(enkel) as Partial<Record<Figurdel, T.BufferGeometry>>,
                    g = (ting[k] ?? ny().geo()).clone(),
                    t = g.attributes.tint;
                if (k === 'maske') g.scale(...o.hodemaal);
                // Våpnene får metall på det som farges.
                brettUt(
                    g,
                    Array.from({ length: t.count }, (_, i) => lagFor(k, t.getX(i) > 0 ? '!' : ''))
                );
                return g;
            }),
        rolle: (r, d) => {
            const f = ROLLER[r].deler[d];
            return (
                drakt(r + d) ??
                (f
                    ? laan(r + d, () => {
                          const b = ny();
                          b.lagFor = (h) => lagFor('drakt', h);
                          fro(77);
                          f(b);
                          const g = b.geo(d === 'bryst' ? 0.18 : 0.1);
                          if (d === 'hode') g.scale(...o.hodemaal);
                          if (d === 'bryst') syOm(g, o);
                          if (d === 'bryst' || d === 'hode') kanter(g, 0.9);
                          brettUt(g, b.lag);
                          return g;
                      })
                    : null)
            );
        },
    };
};

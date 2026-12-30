// Hva du kan få i neste omgang, og hva det gir deg i forhold til det du har. Brukes av sekken og benkene.

import {
    HJELM,
    KLAER,
    OPPSKRIFTER,
    SEKKENE,
    SKJOLD,
    settet,
    skadeAv,
    type Oppskrift,
    type Utstyr,
} from './ting';

export type Utstyrsplass = keyof Utstyr;
/** Plassene i den rekkefølgen de vises: først det du har på deg, så det du holder i hånda. */
export const PLASSER: Utstyrsplass[] = [
    'hjelm',
    'klaer',
    'skjold',
    'sekk',
    'vaapen',
    'oks',
    'hakke',
];
const SETTNAVN = ['', 'skinn og tre', 'kobber', 'jern', 'glo', 'stjerne'];
/** Er alt i samme metall? Da sier vi det. */
export const settnavn = (u: Utstyr) => {
    const n = settet(u);
    return n ? `Et helt sett i ${SETTNAVN[n]}` : '';
};
/** Hvilken plass på kroppen en oppskrift gir noe til, og hvilket trinn. Null når den lager en vanlig ting. */
export const utstyrFra = ({ ut }: Oppskrift): [Utstyrsplass, number] | null =>
    'utstyr' in ut ? [ut.utstyr, ut.trinn] : 'sekk' in ut ? ['sekk', ut.sekk] : null;
/** Oppskriften som gir dette trinnet, eller null når det ikke finnes. */
export const oppskriften = (k: Utstyrsplass, trinn: number): Oppskrift | null =>
    OPPSKRIFTER.find((o) => {
        const q = utstyrFra(o);
        return q?.[0] === k && q[1] === trinn;
    }) ?? null;
/** Oppskriften på det neste du kan få på en plass. */
export const neste = (u: Utstyr, k: Utstyrsplass) => oppskriften(k, u[k] + 1);
const VERN = { klaer: KLAER, hjelm: HJELM, skjold: SKJOLD },
    vernet = (k: keyof typeof VERN, n: number) => VERN[k][n].vern,
    /** «Vern 16 → 30 (+14)». Det samme for alt som har et tall. */
    fra = (hva: string, naa: number, ny: number) =>
        `${hva} ${naa} → ${ny} (${ny < naa ? '−' : '+'}${Math.abs(ny - naa)})`,
    skade = (n: number, slaas: number) => Math.round(skadeAv(n, slaas)),
    FART = [
        'Du trenger en for å komme i gang',
        'Treg, men den virker',
        'Halvannen gang så rask',
        'Over dobbelt så rask',
        'Tre ganger så rask',
        'Fire ganger så rask',
    ];
/** Alltid målt mot den første du lagde, så den samme øksa sier det samme overalt. */
const farten = (k: 'oks' | 'hakke', n: number) =>
    n > 1 ? `${FART[n]} som ${k === 'oks' ? 'steinøksa' : 'steinhakka'}` : FART[n];
/** Hva utstyret gjør for deg, i én linje. `slaas` er hvor god du er til å slåss. */
export const verdien = (u: Utstyr, k: Utstyrsplass, slaas: number) => {
    const n = u[k];
    if (k === 'vaapen') return `Skade ${skade(n, slaas)}`;
    if (k === 'sekk') return `Plass til ${SEKKENE[n].plasser} slags ting`;
    if (k === 'oks' || k === 'hakke') return farten(k, n);
    return vernet(k, n)
        ? `Vern ${vernet(k, n)}`
        : k === 'klaer'
          ? 'Varm, men stopper ingen slag'
          : 'Stopper ingenting ennå';
};
/** Hva det nye gir, ved siden av det du har nå. */
export const gevinsten = (u: Utstyr, k: Utstyrsplass, n: number, slaas: number) => {
    const naa = u[k];
    if (k === 'vaapen') return fra('Skade', skade(naa, slaas), skade(n, slaas));
    if (k === 'sekk') return `${SEKKENE[n].plasser} plasser, nå ${SEKKENE[naa].plasser}`;
    if (k === 'oks') {
        if (!naa) return 'Da kan du hogge trær';
    } else if (k === 'hakke') {
        if (!naa) return 'Da kan du hakke i stein';
    } else return fra('Vern', vernet(k, naa), vernet(k, n));
    return farten(k, n);
};

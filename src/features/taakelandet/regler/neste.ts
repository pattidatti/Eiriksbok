// Hva du kan få i neste omgang, og hva det gir deg i forhold til det du har. Brukes av sekken og benkene.

import {
    BELTE,
    BUKSER,
    HANSKER,
    HJELM,
    KAPPE,
    KLAER,
    OPPSKRIFTER,
    SEKKENE,
    SKJOLD,
    SKULDRE,
    STOVLER,
    settet,
    skadeAv,
    skuddAv,
    type Oppskrift,
    type Trinn,
    type Utstyr,
    tohandAv,
} from './ting';
import type { Spiller } from './spiller';

export type Utstyrsplass = keyof Utstyr;
/** Plassene rundt figuren, ovenfra og ned som på kroppen: til venstre, til høyre og under føttene. */
export const VENSTRE: Utstyrsplass[] = ['hjelm', 'skuldre', 'klaer', 'belte', 'bukser', 'stovler'],
    HOYRE: Utstyrsplass[] = ['amulett', 'kappe', 'hansker', 'ring1', 'ring2'],
    UNDER: Utstyrsplass[] = ['vaapen', 'tohand', 'bue', 'skjold', 'oks', 'hakke', 'sekk'],
    PLASSER = [...VENSTRE, ...HOYRE, ...UNDER];
/** Det du kan lage noe til allerede på øya. Resten lager du først på fastlandet. */
export const FASTE: Utstyrsplass[] = ['hjelm', 'klaer', ...UNDER];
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
const VERN = { klaer: KLAER, hjelm: HJELM, skjold: SKJOLD, bukser: BUKSER, skuldre: SKULDRE },
    vernet = (k: keyof typeof VERN, n: number) => VERN[k][n].vern,
    prosent = (n: number) => `${Math.round(n * 100)} %`,
    /** De som ikke gir vern, og hva hver av dem gjør. Null når du ikke har noe der. */
    HJELPER: Partial<Record<Utstyrsplass, (n: number) => string>> = {
        stovler: (n) => `Du løper ${prosent(STOVLER[n].pluss)} fortere`,
        hansker: (n) => `Du hogger og hakker ${prosent(HANSKER[n].pluss)} fortere`,
        belte: (n) => `Plass til ${BELTE[n].stabel} like krukker i hver rute`,
        kappe: (n) => `${prosent(KAPPE[n].pluss)} mer pust`,
        amulett: () => 'Gir mer liv',
        ring1: () => 'Gir det steinen i ringen gir',
        ring2: () => 'Gir det steinen i ringen gir',
    },
    /** «Vern 16 → 30 (+14)». Det samme for alt som har et tall. */
    fra = (hva: string, naa: number, ny: number) =>
        `${hva} ${naa} → ${ny} (${ny < naa ? '−' : '+'}${Math.abs(ny - naa)})`,
    skade = (n: number, slaas: number) => Math.round(skadeAv(n, slaas)),
    tung = (n: number, niva: number) => Math.round(tohandAv(n, niva)),
    skudd = (n: number, niva: number) => Math.round(skuddAv(n, niva)),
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
/** Ferdigheten som gir skaden på denne plassen. */
export const stilFor = (k: Utstyrsplass) =>
    k === 'bue' ? ('bue' as const) : ('naerkamp' as const);
/** Hva utstyret gjør for deg, i én linje. `slaas` er nivået ditt i måten å slåss på. */
export const verdien = (u: Utstyr, k: Utstyrsplass, slaas: number) => {
    const n = u[k];
    if (k === 'vaapen') return `Skade ${skade(n, slaas)}`;
    if (k === 'tohand') return n ? `Skade ${tung(n, slaas)}` : 'Slår hardere, men uten skjold';
    if (k === 'bue') return n ? `Skade ${skudd(n, slaas)}` : 'Skyt på avstand';
    if (k === 'sekk') return `Plass til ${SEKKENE[n].plasser} slags ting`;
    if (k === 'oks' || k === 'hakke') return farten(k, n);
    if (!(k in VERN)) return n ? HJELPER[k]!(n) : 'Ingenting her ennå';
    const vern = vernet(k as keyof typeof VERN, n);
    return vern
        ? `Vern ${vern}`
        : k === 'klaer'
          ? 'Varm, men stopper ingen slag'
          : 'Stopper ingenting ennå';
};
/** Det beste du eier på en plass, enten du har det på deg eller i garderoben. */
export const eid = (s: Pick<Spiller, 'utstyr' | 'garderobe'>, k: Utstyrsplass) =>
    Math.max(s.utstyr[k], ...(s.garderobe?.[k] ?? [])) as Trinn;
/** Alt du eier til en plass, det beste først. */
export const eide = (s: Pick<Spiller, 'utstyr' | 'garderobe'>, k: Utstyrsplass) =>
    [...new Set([s.utstyr[k], ...(s.garderobe?.[k] ?? [])])].filter(Boolean).sort((a, b) => b - a);
/** Tar på noe. Det du hadde der, blir liggende i garderoben, så du aldri mister det. */
export const taPaa = (s: Pick<Spiller, 'utstyr' | 'garderobe'>, k: Utstyrsplass, n: Trinn) => {
    const g = (s.garderobe ??= {}),
        l = eide(s, k).filter((q) => q !== n);
    if (l.length) g[k] = l;
    else delete g[k];
    s.utstyr[k] = n;
};
/** Hva det nye gir, ved siden av det du har nå. */
export const gevinsten = (u: Utstyr, k: Utstyrsplass, n: number, slaas: number) => {
    const naa = u[k];
    if (k === 'vaapen') return fra('Skade', skade(naa, slaas), skade(n, slaas));
    if (k === 'tohand')
        return naa
            ? fra('Skade', tung(naa, slaas), tung(n, slaas))
            : `Skade ${tung(n, slaas)}, men uten skjold`;
    if (k === 'bue')
        return naa
            ? fra('Skade', skudd(naa, slaas), skudd(n, slaas))
            : 'Da kan du skyte på avstand';
    if (k === 'sekk') return `${SEKKENE[n].plasser} plasser, nå ${SEKKENE[naa].plasser}`;
    if (k === 'oks') {
        if (!naa) return 'Da kan du hogge trær';
    } else if (k === 'hakke') {
        if (!naa) return 'Da kan du hakke i stein';
    } else if (k in VERN) {
        const q = k as keyof typeof VERN;
        return fra('Vern', vernet(q, naa), vernet(q, n));
    } else return HJELPER[k]!(n);
    return farten(k, n);
};

// Hvordan eleven ser ut. Alt ligger i ett tall, så det er lett å sende til de andre.
// Små tall er tilfeldige figurer. Tall fra VALGT og oppover har eleven satt sammen selv i speilet.

import type { Spiller } from './spiller';

export type Del = 'hode' | 'haar' | 'hud' | 'kjole' | 'bukse' | 'kappe';
export type Valg = Record<Del, number>;
export const DELER: Del[] = ['kjole', 'haar', 'hode', 'hud', 'bukse', 'kappe'];
export const FRISYRER = ['kort', 'hale', 'fletter', 'krolle', 'skjegg'] as const;
/** De første fargene i hver liste er de tilfeldige figurene kan få. */
export const FARGER = {
    hud: ['#f7cfae', '#ecb98f', '#cf9468', '#a06a47', '#fbdcc2', '#7d4f35'],
    // prettier-ignore
    haar: ['#e9bd62', '#9a5730', '#d6752f', '#54392a', '#f3dfa8', '#382a36', '#f4f1ea', '#d8476a', '#4a86d8', '#57a867', '#8a5bd0'],
    // prettier-ignore
    kjole: ['#d2553d', '#3f86b8', '#5ea566', '#e2a03c', '#8f69c4', '#c06f3e', '#469c95', '#d3738f', '#34406e', '#efe3cb', '#4a4652', '#a4c24a'],
    bukse: ['#6a5644', '#7b6d58', '#4a5870', '#8a4638', '#4c6b4a', '#3b3742'],
};
/** Kappene er bevis på at du har slått en kjempe. Nummer 0 er ingen kappe. */
export const KAPPER: { navn: string; farge: string; krever: string; av: string }[] = [
    { navn: 'Gullkappa', farge: '#d9a02c', krever: 'kjempe:dal', av: 'Slå Haugkallen' },
    { navn: 'Rimkappa', farge: '#8fd3ee', krever: 'kjempe:ishall', av: 'Slå Rimkallen' },
    { navn: 'Glokappa', farge: '#d8432c', krever: 'kjempe:glo', av: 'Slå Glokallen' },
];
const VALGT = 1e7,
    antall = (d: Del) =>
        d === 'hode' ? FRISYRER.length : d === 'kappe' ? KAPPER.length + 1 : FARGER[d].length;
export const pakkUtseende = (v: Valg) => VALGT + DELER.reduce((a, d, i) => a + v[d] * 16 ** i, 0);
/** Delene eleven har valgt, eller null når figuren er tilfeldig. */
export const lesUtseende = (n: number): Valg | null => {
    if (!Number.isInteger(n) || n < VALGT || n >= VALGT + 16 ** DELER.length) return null;
    const v = {} as Valg;
    let r = n - VALGT;
    for (const d of DELER) {
        v[d] = r % 16;
        r = Math.floor(r / 16);
        if (v[d] >= antall(d)) return null;
    }
    return v;
};
export const harKappe = (gjort: Spiller['gjort'], nr: number) =>
    nr === 0 || !!gjort[KAPPER[nr - 1]?.krever];
/** Det koster å skifte klær og hår, og mer for hver gang: 25, 50, 100, 200 og så videre. Kappa er tjent og gratis. */
export const klespris = (gjort: Spiller['gjort']) => Math.min(1600, 25 * 2 ** (gjort.nyklaer ?? 0));
/** Er noe annet enn kappa byttet? */
export const nyeKlaer = (a: Valg, b: Valg) => DELER.some((d) => d !== 'kappe' && a[d] !== b[d]);
/** Kan eleven se slik ut? Kappa må være tjent. */
export const lovligUtseende = (s: Pick<Spiller, 'utseende' | 'gjort'>) => {
    const v = lesUtseende(s.utseende);
    return !!v && harKappe(s.gjort, v.kappe);
};

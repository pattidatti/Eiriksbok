// Småting alle jobbene bruker: steder sett fra et annet sted, og folk som bare finnes der.

import type { P } from './fortelling';
import type { Jobbfolk, Jobbting, Kilde } from './jobber';

export const ved = (p: P, x: number, z: number, y?: number): P & { y?: number } => ({
    x: p.x + x,
    z: p.z + z,
    ...(y ? { y } : {}),
});
/** Et sted sett fra noe som vender `r`: så langt til høyre, og så langt fram. */
export const foran =
    (p: P, r: number) =>
    (side: number, fram: number): P => ({
        x: p.x + Math.cos(r) * side + Math.sin(r) * fram,
        z: p.z - Math.sin(r) * side + Math.cos(r) * fram,
    });

const HUD = ['#e2ac86', '#f0c8a0', '#8d5a3c', '#c98f68'],
    HAAR = ['#8a8a92', '#c98a3c', '#2c2230', '#7a4a2c'],
    HODE = ['skjegg', 'fletter', 'kort', 'krolle'];
/** En som bor eller jobber der ute. `i` bestemmer hvordan hen ser ut. */
export const person = (
    navn: string,
    gjor: string,
    i: number,
    kjole: string,
    resten: Omit<Jobbfolk, 'navn' | 'gjor' | 'klaer' | 'rolle'>
): Jobbfolk => ({
    navn,
    gjor,
    klaer: {
        kjole,
        bukse: '#4a4050',
        hud: HUD[i % 4],
        haar: HAAR[(i + (i >> 2)) % 4],
        hode: HODE[(i + (i >> 1)) % 4],
        ansikt: i % 6,
    },
    ...resten,
});
export const vakt = (navn: string, i: number, resten: Parameters<typeof person>[4]) =>
    person(navn, 'Vakt', i, '#3f6fc4', { holder: 'sverd', ...resten });

/** En stokk på bakken, og det som gjør at du ikke går gjennom den. */
export const stokk = (p: P, r: number, resten: Partial<Jobbting>): Jobbting[] => [
    { m: 'stokk', p, r, ...resten },
    ...[-2.3, 0, 2.3].map((x) => ({
        m: '',
        p: ved(p, Math.cos(r) * x, -Math.sin(r) * x),
        hinder: 0.95,
        ...resten,
    })),
];
/** Ting du bare plukker med deg fra en kasse, ei kurv eller en haug. */
export const ta = (
    ting: Kilde['ting'],
    n: number,
    m: string,
    knapp: string,
    p: Kilde['p'],
    fra?: number
): Kilde => ({ ting, n, m, knapp, p, lyd: 'plukk', fra });

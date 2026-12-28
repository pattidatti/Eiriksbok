// Den store byen i «Tre netter», og stedene der avisene kan leveres.

import { By, midt, type Punkt } from './by';
import type { Sted } from './sim';

export const BYEN = new By([
    '################################',
    '#..............................#',
    '#..............................#',
    '#..######..#####..##.##..####..#',
    '#..######..####p..##.##..####..#',
    '#..........#####..##.##........#',
    '#..######..p####..##.##..####..#',
    '#..######..#####..##.##..####..#',
    '#..............................#',
    '#..............................#',
    '#..###.##..........#####..###..#',
    '#..###.##..........p####..###..#',
    '#..###.##....##...............p#',
    '#..###.p#..........#####..###..#',
    '#..###.##..........####p..###..#',
    '#..............................#',
    'p..............................#',
    '################################',
]);

export type StedId = 'kari' | 'olav' | 'trapp' | 'baat';

export interface Leveringssted extends Sted {
    id: StedId;
    /** Runden vakta går dagen etter at stedet er brukt. */
    post: Punkt[];
}

/** Et portrom, så eleven alltid kan stå trygt og se an vaktene før natta begynner. */
export const HJEM = midt(0, 16);
export const TRYKKERI: Sted = { id: 'trykkeri', navn: 'Trykkeri', slag: 'ting', ...midt(13, 8) };

export const STEDER: Leveringssted[] = [
    {
        id: 'kari',
        navn: 'Kari',
        slag: 'menneske',
        ...midt(20, 9),
        post: [midt(21, 9), midt(24, 9)],
    },
    {
        id: 'olav',
        navn: 'Olav',
        slag: 'menneske',
        ...midt(26, 8),
        post: [midt(24, 8), midt(28, 8)],
    },
    {
        id: 'trapp',
        navn: 'Under trappa',
        slag: 'gjemme',
        ...midt(1, 1),
        post: [midt(1, 2), midt(4, 2)],
    },
    {
        id: 'baat',
        navn: 'Under båten',
        slag: 'gjemme',
        ...midt(30, 16),
        post: [midt(30, 15), midt(27, 15)],
    },
];

export const finnSted = (id: StedId) => STEDER.find((s) => s.id === id)!;

/** Rundene vaktene går hver natt. */
export const FASTE_RUNDER: Punkt[][] = [
    [midt(10, 8), midt(17, 8), midt(17, 2), midt(10, 2)],
    [midt(24, 9), midt(24, 15), midt(17, 15), midt(17, 9)],
];

/** Vaktene som leter ved huset ditt når noen har røpet deg. */
export const HJEMMEVAKTER: Punkt[][] = [
    [midt(8, 15), midt(2, 15), midt(2, 9), midt(2, 15)],
    [midt(9, 2), midt(9, 9), midt(2, 9), midt(2, 2)],
];

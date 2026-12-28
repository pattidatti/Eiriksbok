// Kurerskolen: én ny ting per brett. Det eleven gjør, er det faget handler om.

import { By, midt, type Punkt } from './by';
import { LITEN, STOR, type Gruppebrett } from './gruppa';
import type { Brett, Sted } from './sim';

export interface Leksjon {
    id: string;
    navn: string;
    /** Det eleven nettopp fant ut selv. */
    laert: string;
    /** Slik var det på ordentlig. Kildene står i README. */
    fakta: string;
    /** Vises når det ikke gikk. */
    hint: string;
    brett?: Brett;
    gruppe?: Gruppebrett;
    /** Prikket vei på kartet i de første brettene. */
    vis?: Punkt[];
}

const sted = (id: string, navn: string, slag: Sted['slag'], x: number, y: number): Sted => ({
    id,
    navn,
    slag,
    ...midt(x, y),
});

export const SKOLEN: Leksjon[] = [
    {
        id: 'morke',
        navn: 'Mørket',
        laert: 'I månelys ser vakta langt. I skyggen ser den nesten ingenting.',
        fakta: 'Byene var mørklagt under krigen. Folk dekket til vinduene, og de fleste gatelys var slukket.',
        hint: 'Følg den mørke veien.',
        vis: [midt(0, 4), midt(1, 4), midt(1, 1), midt(14, 1), midt(14, 4), midt(15, 4)],
        brett: {
            by: new By([
                '################',
                '#..............#',
                '#..............#',
                '#..............#',
                'p..............p',
                '#..............#',
                '#..............#',
                '################',
            ]),
            start: midt(0, 4),
            vakter: [{ runde: [midt(12, 4)], blikk: Math.PI }],
            etapper: [
                {
                    steder: [sted('hjem', 'Hit', 'maal', 15, 4)],
                    tekst: 'Hold deg i skyggen',
                    staa: 0.1,
                },
            ],
            steiner: 0,
        },
    },
    {
        id: 'vent',
        navn: 'Vent',
        laert: 'Den som tør å vente, kommer fram.',
        fakta: 'En kurer bar beskjeder og aviser mellom folk som ikke kunne møtes åpent.',
        hint: 'Stå i portrommet til vakta har gått forbi.',
        brett: {
            by: new By([
                '################',
                '####p#####p#####',
                'p..............p',
                '################',
            ]),
            start: midt(0, 2),
            vakter: [{ runde: [midt(13, 2), midt(2, 2)] }],
            etapper: [
                {
                    steder: [sted('hjem', 'Hit', 'maal', 15, 2)],
                    tekst: 'Gjem deg i portrommet',
                    staa: 0.1,
                },
            ],
            steiner: 0,
        },
    },
    {
        id: 'stein',
        navn: 'Lyden',
        laert: 'En lyd på feil sted flytter vakta.',
        fakta: 'Det var livsfarlig arbeid. Fra oktober 1942 kunne tyskerne straffe hemmelige aviser med døden.',
        hint: 'Se nedover gata, og kast steinen forbi vakta.',
        brett: {
            by: new By([
                '################',
                '#..............#',
                '#..............#',
                '#..##########..#',
                'p..##########..#',
                '#..##########..#',
                '#..##########..#',
                '#..............#',
                '#..............#',
                '################',
            ]),
            start: midt(0, 4),
            vakter: [{ runde: [midt(14, 4)], blikk: Math.PI }],
            etapper: [
                {
                    steder: [sted('dor', 'Kari', 'menneske', 14, 4)],
                    tekst: 'Lokk vakta bort med en stein',
                },
            ],
            steiner: 3,
            pakke: true,
        },
    },
    {
        id: 'nyheter',
        navn: 'Nyhetene',
        laert: 'Nyhetene gikk fra radio, til papir, til folk.',
        fakta: 'Høsten 1941 tok tyskerne radioene, så folk ikke skulle høre nyhetene fra London. Da kom det mange hemmelige aviser.',
        hint: 'Se hvor vakta går, og gå når den er bak et hus.',
        brett: {
            by: new By([
                '####################',
                '#..................#',
                '#..................#',
                '#..####..####..##..#',
                '#..###p..####..##..#',
                '#..####..####..##..#',
                '#..####..p###..##..#',
                '#..................#',
                'p..................#',
                '####################',
            ]),
            start: midt(0, 8),
            vakter: [{ runde: [midt(8, 2), midt(14, 2), midt(14, 7), midt(8, 7)] }],
            etapper: [
                {
                    steder: [sted('radio', 'Skjult radio', 'ting', 1, 1)],
                    tekst: 'Hør nyhetene fra London',
                    staa: 1.5,
                    pakke: true,
                },
                {
                    steder: [sted('trykk', 'Trykkeri', 'ting', 11, 7)],
                    tekst: 'Få nyhetene på trykk',
                    staa: 1.2,
                    pakke: true,
                },
                {
                    steder: [sted('folk', 'Olav', 'menneske', 18, 1)],
                    tekst: 'Gi avisa til Olav',
                },
            ],
            steiner: 1,
        },
    },
    {
        id: 'gjemmested',
        navn: 'To kurerer',
        laert: 'Pakka kom fram, og de to kurerene har aldri sett hverandre.',
        fakta: 'I den hemmelige gruppa XU ble beskjeder sendt videre uten at folk fikk vite hvem de andre var.',
        hint: 'Legg pakka under trappa. Så henter den andre den.',
        brett: {
            by: new By([
                '####################',
                '#..................#',
                '#..................#',
                '#..####..##..####..#',
                '#..####..##..####..#',
                '#..###p..##..p###..#',
                '#..####..##..####..#',
                'p..................p',
                '#..................#',
                '####################',
            ]),
            start: midt(0, 7),
            vakter: [
                { runde: [midt(2, 2), midt(7, 2), midt(7, 8), midt(2, 8)] },
                { runde: [midt(17, 8), midt(12, 8), midt(12, 2), midt(17, 2)] },
            ],
            etapper: [
                {
                    steder: [sted('trapp', 'Under trappa', 'gjemme', 9, 2)],
                    tekst: 'Gjem pakka under trappa',
                    bytt: midt(19, 7),
                },
                {
                    steder: [sted('trapp', 'Under trappa', 'gjemme', 9, 2)],
                    tekst: 'Nå er du en annen. Hent pakka',
                    pakke: true,
                },
                {
                    steder: [sted('aud', 'Aud', 'menneske', 18, 1)],
                    tekst: 'Gi pakka til Aud',
                },
            ],
            steiner: 1,
            pakke: true,
        },
    },
    {
        id: 'gruppa',
        navn: 'Gruppa',
        laert: 'Den som ikke vet, kan ikke røpe.',
        fakta: 'Mange tidde i avhør, også under tortur. Men ingen visste på forhånd hvem som ville klare det.',
        hint: 'Bruk gjemmestedet. Folk som deler det, kjenner ikke hverandre.',
        gruppe: LITEN,
    },
    {
        id: 'nettet',
        navn: 'Nå du!',
        laert: 'Du delte dem i små grupper som ikke kjente hverandre.',
        fakta: 'Høsten 1941 ble mange i motstandsgruppene tatt. Etterpå ble de strengere med hva hver enkelt fikk vite.',
        hint: 'Jo færre streker rett mellom folk, jo færre blir tatt.',
        gruppe: STOR,
    },
    {
        id: 'grensa',
        navn: 'Grensa',
        laert: 'Du måtte se for to.',
        fakta: 'Nærmere 50 000 nordmenn flyktet til Sverige. Grenseloser som kjente skogen, viste vei.',
        hint: 'Flyktningen går rett bak deg. Vent til det er trygt for begge.',
        brett: {
            by: new By(
                [
                    '######################',
                    '#.....##......##.....#',
                    '#.##.....##......##..#',
                    '#.##..#..##..#..p##..#',
                    'p.....#......#.......p',
                    '#..#....p##.....##...#',
                    '#..##...###..#..##...#',
                    '#.....#......#.......#',
                    '#.....##..#.....##...#',
                    '######################',
                ],
                'skog'
            ),
            start: midt(0, 4),
            vakter: [
                { runde: [midt(7, 1), midt(7, 8)] },
                { runde: [midt(14, 8), midt(14, 1)] },
                { runde: [midt(18, 8), midt(18, 1)] },
            ],
            etapper: [
                {
                    steder: [sted('sverige', 'Sverige', 'maal', 21, 4)],
                    tekst: 'Få flyktningen over grensa',
                    staa: 0.5,
                },
            ],
            steiner: 2,
            folge: true,
        },
    },
];

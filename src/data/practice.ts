import { ALL_GAMES } from './games';

// Alt som ligger på Øving-siden (/oving). Nytt verktøy: legg det i riktig gruppe her.
// Spill ligger på Spill-siden (/spill) og står i games.ts.
// De fire første i hver gruppe vises med en gang, resten under «Vis alle».
// Bildet er 16:9. Tegnede kort ligger i /images/oving/.

export interface PracticeItem {
    title: string;
    /** Én kort linje: hva gjør eleven her? */
    text: string;
    to: string;
    image: string;
    badge?: string;
}

export interface PracticeGroup {
    id: string;
    title: string;
    items: PracticeItem[];
}

const UNFINISHED = 'Under arbeid';

export const PRACTICE_GROUPS: PracticeGroup[] = [
    {
        id: 'prove',
        title: 'Øv til prøven',
        items: [
            {
                title: 'Flashcards',
                text: 'Snu kortet. Husker du hva ordet betyr?',
                to: '/oving/flashcards',
                image: '/images/oving/flashcards.webp',
            },
            {
                title: 'Quiz',
                text: 'Test deg selv i alle fag',
                to: '/oving/quiz',
                image: '/images/oving/quiz.webp',
            },
            {
                title: 'Quiz Battle',
                text: 'Hele klassen svarer samtidig',
                to: '/quiz-battle',
                image: '/images/oving/quiz-battle.webp',
            },
            {
                title: 'Kryssord',
                text: 'Ord og personer fra boka',
                to: '/oving/kryssord',
                image: '/images/oving/kryssord.webp',
            },
            {
                title: 'Hengemann',
                text: 'Gjett ordet i tide',
                to: '/oving/hengemann',
                image: '/images/oving/hengemann.webp',
            },
            {
                title: 'Kunnskapsløypa',
                text: 'Svar riktig og kom deg til toppen',
                to: '/oving/loype',
                image: '/images/oving/kunnskapsloypa.webp',
            },
            {
                title: 'Stjernehimmelen',
                text: 'Tenn en stjerne for hvert ord du kan',
                to: '/himmel',
                image: '/images/oving/stjernehimmelen.webp',
            },
            {
                title: 'Virkemiddel\u00adverkstedet',
                text: 'Finn metaforer og symboler',
                to: '/oving/virkemidler',
                image: '/images/oving/virkemidler.webp',
            },
            {
                title: 'Retorikk-spillet',
                text: 'Tre måter å overbevise på',
                to: '/oving/retorikk',
                image: '/images/oving/retorikk.webp',
            },
        ],
    },
    {
        id: 'hodet',
        title: 'Tren hodet',
        items: [
            {
                title: 'Sudoku',
                text: 'Lær det fra bunnen, ett knep om gangen',
                to: '/oving/sudoku',
                image: '/images/oving/sudoku.webp',
            },
        ],
    },
    {
        id: 'valg',
        title: 'Ta valgene selv',
        items: [
            {
                title: 'Tidsreiser',
                text: 'Du er der. Hva gjør du?',
                to: '/oving/tidsreise',
                image: '/images/chronos/ww1_trench_hero.webp',
            },
            {
                title: 'Historisk detektiv',
                text: 'Finn spor og løs ekte gåter',
                to: '/oving/detektiv',
                image: '/images/detective/isdalskvinnen_hero.webp',
            },
            {
                title: 'Etikk-eksperimentet',
                text: 'Hva er rett når alt er vanskelig?',
                to: '/oving/etikk',
                image: '/images/etikk/intro_hero.webp',
            },
            {
                title: 'Økonomi-verden',
                text: 'Skru på renta og se hva som skjer',
                to: '/samfunnskunnskap/okonomi/verden',
                image: '/images/topics/okonomi_hero.webp',
            },
        ],
    },
    {
        id: 'musikk',
        title: 'Spill og lag musikk',
        items: [
            {
                title: 'Trommeskolen',
                text: 'Lær trommer med band, fra første slag',
                to: '/musikk/trommeskolen',
                image: '/images/oving/trommeskolen.webp',
            },
            {
                title: 'Rytmetrening',
                text: 'Trykk i takt og les rytmer',
                to: '/musikk/oving/rytme',
                image: '/images/oving/rytmetrening.webp',
            },
            {
                title: 'Gehørtrening',
                text: 'Hør forskjell på toner og akkorder',
                to: '/musikk/oving/gehortrening',
                image: '/images/oving/gehortrening.webp',
            },
            {
                title: 'Låtverksted',
                text: 'Lag din egen låt med band og melodi',
                to: '/musikk/latverksted',
                image: '/images/oving/latverksted.webp',
            },
            {
                title: 'Studio',
                text: 'Ta opp, bygg og miks din egen musikk',
                to: '/musikk/studio',
                image: '/images/oving/studio.webp',
            },
            {
                title: 'Gitarstudio',
                text: 'Spill solo sammen med et band',
                to: '/musikk/gitarstudio',
                image: '/images/oving/gitarstudio.webp',
            },
            {
                title: 'Rytmebank',
                text: 'Hør kjente rytmer og bygg dine egne',
                to: '/musikk/oppslag/rytmebank',
                image: '/images/oving/rytmebank.webp',
            },
            {
                title: 'Akkordbank',
                text: 'Finn grep på piano, gitar og ukulele',
                to: '/musikk/oppslag/akkordbank',
                image: '/images/oving/akkordbank.webp',
            },
        ],
    },
    {
        id: 'oppslag',
        title: 'Slå opp',
        items: [
            {
                title: 'Persongalleri',
                text: 'Møt personene i boka',
                to: '/persongalleri',
                image: '/images/oving/persongalleri.webp',
            },
            {
                title: 'Verdensatlas',
                text: 'Se hvor i verden det skjedde',
                to: '/atlas',
                image: '/images/oving/verdensatlas.webp',
            },
            {
                title: 'Tidslinje',
                text: 'Se hva som skjedde når',
                to: '/tidslinje',
                image: '/images/oving/tidslinje.webp',
            },
            {
                title: 'Auditoriet',
                text: 'Gå inn og hør en forelesning',
                to: '/oving/auditoriet',
                image: '/images/oving/auditoriet.webp',
                badge: UNFINISHED,
            },
            {
                title: 'Kompetansemål',
                text: 'Se hva du skal kunne',
                to: '/oving/kompetansemal',
                image: '/images/oving/kompetansemal.webp',
            },
        ],
    },
];

/** Finn et verktøy eller et spill på adressen. Brukes av toppen på verktøysidene og brødsmulene. */
export const findPractice = (to: string): PracticeItem | undefined =>
    [...PRACTICE_GROUPS.flatMap((group) => group.items), ...ALL_GAMES].find(
        (item) => item.to === to
    );

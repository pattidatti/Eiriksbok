// Alt som ligger på Øving-siden (/oving). Nytt verktøy: legg det i riktig gruppe her.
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
        id: 'spill',
        title: 'Spill',
        items: [
            {
                title: 'Reisen gjennom Hansaen',
                text: 'Bygg byer, veier og skip, og styr handelen',
                to: '/oving/hansaen',
                image: '/images/oving/hansaen.webp',
            },
            {
                title: 'Arkaden',
                text: 'Små spill om det du leser',
                to: '/oving/arkade',
                image: '/images/microgames/stavkirken-3d.webp',
            },
            {
                title: 'Historiske spill',
                text: 'Gå rundt i fortida i 3D',
                to: '/oving/spill',
                image: '/images/detective/lindisfarne_hero.webp',
            },
            {
                title: 'Feltherren',
                text: 'Lær å lede en hær, og vinn slaget',
                to: '/oving/feltherren',
                image: '/images/oving/feltherren.webp',
            },
            {
                title: 'Bryggen 1429',
                text: 'Jobb på brygga i gamle Bergen',
                to: '/test/bryggen-gard',
                image: '/images/historie/middelalderen/bryggen-liv.webp',
                badge: UNFINISHED,
            },
            {
                title: 'Minnevokteren',
                text: 'Rollespill mot tåka som spiser minner',
                to: '/oving/rpg',
                image: '/images/oving/minnevokteren.webp',
            },
            {
                title: 'Kjedereaksjonen',
                text: 'Løp, og velg hva som skjer videre',
                to: '/oving/kjedereaksjonen',
                image: '/images/oving/kjedereaksjonen.webp',
            },
            {
                title: 'Hunden spiste leksa',
                text: 'Finn på en god unnskyldning',
                to: '/oving/hunden-spiste-leksa',
                image: '/images/oving/hunden-spiste-leksa.webp',
            },
            {
                title: 'Chrono Glider',
                text: 'Fly gjennom riktig årstall',
                to: '/oving/chrono-glider',
                image: '/images/oving/chrono-glider.webp',
            },
            {
                title: 'Chrono Cards',
                text: 'Legg hendelsene i rekkefølge',
                to: '/oving/chrono',
                image: '/images/oving/chrono-cards.webp',
            },
            {
                title: 'Konsept Slange',
                text: 'Spis bare det som passer',
                to: '/oving/konsept-snake',
                image: '/images/oving/konsept-slange.webp',
            },
            {
                title: 'Astro Harvest',
                text: 'Bygg en base i verdensrommet',
                to: 'https://astro.haaland.de',
                image: '/images/oving/astro-harvest.webp',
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
                title: 'Pengeliv',
                text: 'Styr pengene dine gjennom et helt liv',
                to: '/oving/pengeliv',
                image: '/images/personlig-okonomi/lonnsslippen-hero.webp',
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
    {
        id: 'klassen',
        title: 'Sammen med klassen',
        items: [
            {
                title: 'Quiz Battle',
                text: 'Alle svarer samtidig',
                to: '/quiz-battle',
                image: '/images/oving/quiz-battle.webp',
            },
            {
                title: 'Krigsringen',
                text: 'Kjemp mot andre på en arena',
                to: 'https://krigsringen.haaland.de',
                image: '/images/norsk-middelalder/borgerkrigstiden-hero.webp',
            },
            {
                title: 'Makthjulet',
                text: 'Styr et rike i middelalderen',
                to: 'https://pattidatti.github.io/Simulation_StandAlone_Pro/',
                image: '/images/chronos/medieval_castle_view.webp',
            },
        ],
    },
];

/** Finn et verktøy på adressen. Brukes av toppen på verktøysidene og brødsmulene. */
export const findPractice = (to: string): PracticeItem | undefined =>
    PRACTICE_GROUPS.flatMap((group) => group.items).find((item) => item.to === to);

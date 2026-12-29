// Alt som ligger på Spill-siden (/spill). Bare de beste spillene står her: siden er et utvalg,
// ikke en oversikt. Alle de små spillene ligger i Arkaden, og alle 3D-spillene på /oving/spill.
// Nytt spill: legg det i riktig gruppe. Bildet er 16:9, helst fra selve spillet, i /images/spill/.
import type { PracticeItem } from './practice';

/** De to storspillene øverst på siden. Omslaget har navnet på spillet i bildet. */
export const MERCHANT: PracticeItem = {
    title: 'Kjøpmannen',
    text: 'Begynn med én skog i Lübeck. Finn byer i tåka, velg dine egne mål, og gjør hansaen mektig.',
    to: '/oving/hansaen',
    image: '/images/spill/kjopmannen.webp',
};
export const COMMANDER: PracticeItem = {
    title: 'Feltherren',
    text: 'Lær knepene i ekte krigføring. Så leder du hæren i slag som Hastings og Cannae.',
    to: '/oving/feltherren',
    image: '/images/spill/feltherren.webp',
};

export const BIG_GAMES: PracticeItem[] = [
    {
        title: 'Tåkelandet',
        text: 'Slåss mot troll, bygg ditt eget sted og møt andre elever i samme verden',
        to: '/oving/taakelandet',
        image: '/images/spill/taakelandet.webp',
        badge: 'Under arbeid',
    },
    {
        title: 'Kureren',
        text: 'Lever hemmelige aviser under krigen uten å bli tatt',
        to: '/oving/kureren',
        image: '/images/spill/kureren.webp',
        badge: 'Nytt',
    },
    {
        title: 'Byggmesteren',
        text: 'Bygg i stein, ta bort stillaset og se om det står',
        to: '/oving/byggmesteren',
        image: '/images/spill/byggmesteren.webp',
        badge: 'Nytt',
    },
    {
        title: 'Minnevokteren',
        text: 'Rollespill i vikingtida, mot tåka som spiser minner',
        to: '/oving/rpg',
        image: '/images/spill/minnevokteren.webp',
    },
    {
        title: 'Pengeliv',
        text: 'Styr pengene dine gjennom et helt liv',
        to: '/oving/pengeliv',
        image: '/images/personlig-okonomi/lonnsslippen-hero.webp',
    },
    {
        title: 'Kjedereaksjonen',
        text: 'Løp, og velg hva som skjer videre',
        to: '/oving/kjedereaksjonen',
        image: '/images/spill/kjedereaksjonen.webp',
    },
    {
        title: 'Hunden spiste leksa',
        text: 'Finn på en god unnskyldning',
        to: '/oving/hunden-spiste-leksa',
        image: '/images/spill/hunden-spiste-leksa.webp',
    },
];

/** Små spill fra Arkaden, valgt ut til Spill-siden. Id-ene står i microgames/registry.ts. */
export const QUICK_GAMES = [
    'lop-med-lonna-3d',
    'plottebordet-3d',
    'kurs-for-gronland',
    'stavkirken-3d',
    'taburetten',
    'seinen-snur',
    'klokka-0045',
    'guddommelig-vind',
];

export const WORLD_GAMES: PracticeItem[] = [
    {
        title: 'Lindisfarne 793',
        text: 'Bli med på det første vikingraidet',
        to: '/oving/spill/lindisfarne-793',
        image: '/images/vikingtiden/lindisfarne-thumb.webp',
    },
    {
        title: 'Stiklestad 1030',
        text: 'Kongen som tapte slaget og vant landet',
        to: '/oving/spill/stiklestad-1030',
        image: '/images/vikingtiden/stiklestad-1030-thumb.webp',
    },
    {
        title: 'Mordet på Cæsar',
        text: 'Vær i Roma den dagen det skjer',
        to: '/oving/spill/caesar-ides',
        image: '/images/romerriket/caesar-ides-thumb.webp',
    },
    {
        title: 'Sokrates i fengselet',
        text: 'Besøk ham før han må drikke giften',
        to: '/oving/spill/sokrates-fengsel',
        image: '/images/filosofi/sokrates-fengsel-thumb.webp',
    },
    {
        title: 'Watts laboratorium',
        text: 'Hjelp James Watt med dampmaskinen',
        to: '/oving/spill/watt-lab',
        image: '/images/industri/watt-lab-thumb.webp',
    },
    {
        title: 'Fords fabrikk',
        text: 'Se samlebåndet bli til',
        to: '/oving/spill/ford-factory',
        image: '/images/industri/ford-factory-thumb.webp',
    },
    {
        title: 'Marsjen mot Roma',
        text: 'Bløffen som ble til et diktatur',
        to: '/oving/spill/marsjen-mot-roma',
        image: '/images/mellomkrigstiden/marsjen-mot-roma-thumb.webp',
    },
    {
        title: 'Oljeplattformen',
        text: 'Jobb på Ekofisk tidlig på 1980-tallet',
        to: '/oving/spill/oljeplattform',
        image: '/images/industri/oljeplattform-thumb.webp',
    },
];

export const MORE_GAMES: PracticeItem[] = [
    {
        title: 'Bryggen 1429',
        text: 'Jobb på brygga i gamle Bergen',
        to: '/test/bryggen-gard',
        image: '/images/historie/middelalderen/bryggen-liv.webp',
        badge: 'Under arbeid',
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
    {
        title: 'Astro Harvest',
        text: 'Bygg en base i verdensrommet',
        to: 'https://astro.haaland.de',
        image: '/images/oving/astro-harvest.webp',
    },
    {
        title: 'Chrono Cards',
        text: 'Legg hendelsene i rekkefølge',
        to: '/oving/chrono',
        image: '/images/oving/chrono-cards.webp',
    },
    {
        title: 'Chrono Glider',
        text: 'Fly gjennom riktig årstall',
        to: '/oving/chrono-glider',
        image: '/images/spill/chrono-glider.webp',
    },
    {
        title: 'Konsept Slange',
        text: 'Spis bare det som passer',
        to: '/oving/konsept-snake',
        image: '/images/oving/konsept-slange.webp',
    },
];

/** Sidene med alle spillene av én type. */
const HUBS: PracticeItem[] = [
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
];

export const ALL_GAMES: PracticeItem[] = [
    MERCHANT,
    COMMANDER,
    ...BIG_GAMES,
    ...WORLD_GAMES,
    ...MORE_GAMES,
    ...HUBS,
];

/** Hører adressen til Spill? Brukes av toppmenyen og brødsmulene. */
export const isGamePath = (path: string): boolean =>
    ['/spill', '/mikrospill', ...ALL_GAMES.map((g) => g.to)].some(
        (to) => path === to || path.startsWith(`${to}/`)
    );

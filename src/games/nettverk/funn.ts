// Stedene eleven kan finne på kartet. De står der som svake blyantstreker, og får farge når eleven trykker på dem.
// Ingenting av dette må til for å klare oppdragene. Det er for den som vil se seg om.
// Alt som står i `tekst`, er sant. Hvor stedene ligger, regnes ut av scripts/nettverk-kart.mts.
import steder from './kart/funn.json';
import type { DelId } from './sildDeler';
import { PYNT } from './sildTegn';

export interface Funn {
    id: string;
    navn: string;
    /** Hvor det er, til boka. */
    sted: string;
    tekst: string;
    /** Finnes bare på kartet i den åpne verdenen. */
    verden?: true;
}

export const FUNN: Funn[] = [
    {
        id: 'hval',
        navn: 'Hvalen',
        sted: 'Nordsjøen',
        tekst: 'Strandet det en hval, løp hele bygda til. Den ga kjøtt til mange, og av spekket kokte de olje til lampene.',
    },
    {
        id: 'sjoorm',
        navn: 'Sjøormen',
        sted: 'Ute på havet',
        tekst: 'Sjøfolk fortalte om ormer som var lengre enn skipet. I 1539 tegnet svensken Olaus Magnus dem på et stort kart. Ingen har funnet en ennå.',
    },
    {
        id: 'neuwerk',
        navn: 'Tårnet på Neuwerk',
        sted: 'Ei øy der elva Elben møter havet',
        tekst: 'Hamburg bygde dette tårnet i 1310 for å passe på skipene sine. Senere ble det fyrtårn. Det står der ennå.',
    },
    {
        id: 'jelling',
        navn: 'Steinene i Jelling',
        sted: 'Danmark',
        tekst: 'Kong Harald Blåtann reiste den største steinen rundt år 965. Bluetooth på mobilen din har navn etter ham.',
    },
    {
        id: 'ales',
        navn: 'Skipet av stein',
        sted: 'Ales stenar i Skåne',
        tekst: 'Noen har stilt opp 59 store steiner så de ligner et skip. De har stått her i rundt 1400 år, og ingen vet helt hvorfor.',
    },
    {
        id: 'arkona',
        navn: 'Tempelet på klippen',
        sted: 'Øya Rügen',
        tekst: 'Her sto en gud av tre med fire hoder. Han het Svantevit. I 1168 tok den danske kongen borgen og hogg guden i stykker.',
    },
    {
        id: 'bremen',
        navn: 'Skipet i gjørma',
        sted: 'Elva Weser ved Bremen',
        tekst: 'I 1962 fant noen et gammelt skip i elva. Det var en kogge fra rundt 1380, akkurat den slags skip du seiler med. Nå står den på museum.',
    },
    {
        id: 'rammelsberg',
        navn: 'Sølvgruva',
        sted: 'Rammelsberg i fjellene Harz',
        tekst: 'Her hentet folk sølv, kobber og bly ut av fjellet i over tusen år. Av sølvet laget de mynter.',
    },
    {
        id: 'skagen',
        navn: 'Der to hav møtes',
        sted: 'Skagen, helt nord i Danmark',
        tekst: 'Bølger kommer fra to kanter, og under vannet ligger lange sandbanker. Mange hundre skip har gått på grunn her.',
    },
    {
        id: 'vadstena',
        navn: 'Birgittas kloster',
        sted: 'Vadstena i Sverige',
        tekst: 'Birgitta sa at hun så syner fra Gud, og hun sa fra til både konger og paver. I 1346 fikk hun denne gården til å lage kloster av.',
    },
    {
        id: 'eketorp',
        navn: 'Borgen som er rund',
        sted: 'Øya Öland',
        tekst: 'Bønder bygde en høy steinmur i ring og satte husene sine inni. Der var de trygge når fiender kom over havet.',
    },
    {
        id: 'falun',
        navn: 'Kobbergruva',
        sted: 'Falun i Sverige',
        tekst: 'I 1288 fikk en biskop papir på at han eide en åttedel av gruva. Det er den eldste aksjen vi vet om.',
    },
    {
        id: 'uppsala',
        navn: 'De tre haugene',
        sted: 'Gamla Uppsala i Sverige',
        tekst: 'Mektige folk ble gravlagt her for rundt 1500 år siden. Først ble de brent på et stort bål, og så ble det bygd en haug over dem.',
    },
    {
        id: 'malbork',
        navn: 'Den røde borgen',
        sted: 'Malbork, sør for Danzig',
        tekst: 'Ridderne i Den tyske orden bodde her. Borgen er bygd av flere millioner murstein og er en av de største i verden.',
    },
    {
        id: 'rav',
        navn: 'Ravkysten',
        sted: 'Stranda øst for Danzig',
        tekst: 'Rav er kvae fra trær som vokste for over 40 millioner år siden. Etter en storm lå det på stranda. Folk laget perler av det.',
    },
    {
        id: 'visent',
        navn: 'Visenten',
        sted: 'Den store skogen i øst',
        tekst: 'Visenten er det tyngste landdyret i Europa. For hundre år siden var alle de ville borte. Folk hjalp dem tilbake med dyr fra dyreparker.',
    },
    {
        id: 'borgund',
        navn: 'Stavkirka',
        sted: 'Borgund i Norge',
        tekst: 'Kirka er av tre og har dragehoder på taket. Den ble bygd rundt år 1200, og du kan gå inn i den i dag.',
    },
    {
        id: 'dogger',
        navn: 'Landet under havet',
        sted: 'Doggerbank i Nordsjøen',
        tekst: 'For 10 000 år siden var det tørt land her. Folk jaktet der skipene dine seiler nå. Fiskere får fortsatt mammutbein i garnet.',
    },
    {
        id: 'sherwood',
        navn: 'Robin Hoods skog',
        sted: 'Sherwood i England',
        tekst: 'Folk sang om en mann som tok fra de rike og gjemte seg her. Sangene er fra denne tida. Ingen vet om han har levd.',
    },
    {
        id: 'stonehenge',
        navn: 'Stonehenge',
        sted: 'England',
        tekst: 'Steinringen er rundt 4500 år gammel. Noen av steinene ble dratt hit fra Wales, over 200 kilometer unna.',
    },
    {
        id: 'koln',
        navn: 'Kirka som aldri ble ferdig',
        sted: 'Köln ved elva Rhinen',
        tekst: 'De begynte å bygge i 1248. Så tok pengene slutt, og heisekrana sto på tårnet i flere hundre år. Kirka ble ferdig i 1880.',
    },
    {
        id: 'peipus',
        navn: 'Slaget på isen',
        sted: 'Innsjøen Peipus',
        tekst: 'I 1242 kom tyske riddere for å ta landet rundt Novgorod. Folk fra Novgorod møtte dem her, på den frosne innsjøen, og vant.',
    },
    {
        id: 'lindisfarne',
        navn: 'Klosteret på Lindisfarne',
        sted: 'Ei lita øy ved England',
        tekst: 'I 793 kom vikinger over havet og plyndret munkene her. Mange sier at vikingtida begynte den dagen.',
    },
    {
        id: 'santiago',
        navn: 'Slutten på den lange veien',
        sted: 'Santiago de Compostela i Spania',
        tekst: 'Pilegrimer gikk hit fra hele Europa, noen i flere måneder. De tok med seg et kamskjell hjem som bevis. Folk går veien ennå.',
        verden: true,
    },
    {
        id: 'alhambra',
        navn: 'Det røde slottet',
        sted: 'Alhambra i Granada',
        tekst: 'Her bodde de siste muslimske kongene i Spania. Midt i en gård står tolv løver av stein og holder et kar med vann.',
        verden: true,
    },
    {
        id: 'avignon',
        navn: 'Pavens borg',
        sted: 'Avignon i Frankrike',
        tekst: 'Fra 1309 bodde pavene her i stedet for i Roma. Palasset deres er et av de største husene fra middelalderen.',
        verden: true,
    },
    {
        id: 'pisa',
        navn: 'Tårnet som heller',
        sted: 'Pisa i Italia',
        tekst: 'Tårnet begynte å synke før det var halvferdig, for bakken er myk. De bygde videre likevel. Det tok nesten 200 år.',
        verden: true,
    },
    {
        id: 'colosseum',
        navn: 'Colosseum',
        sted: 'Roma',
        tekst: 'Her så 50 000 mennesker på at gladiatorer sloss. I middelalderen hentet folk stein herfra til å bygge nye hus.',
        verden: true,
    },
    {
        id: 'etna',
        navn: 'Fjellet som spruter ild',
        sted: 'Etna på Sicilia',
        tekst: 'Etna er en av de mest aktive vulkanene i verden. Bønder dyrker likevel druer der, for asken gjør jorda god.',
        verden: true,
    },
    {
        id: 'olympos',
        navn: 'Gudenes fjell',
        sted: 'Olympos i Hellas',
        tekst: 'De gamle grekerne trodde at Zevs og de andre gudene bodde på toppen. Den er 2918 meter høy.',
        verden: true,
    },
    {
        id: 'pyramidene',
        navn: 'Pyramidene',
        sted: 'Giza i Egypt',
        tekst: 'Den største er over 4500 år gammel. I nesten 4000 år var den det høyeste byggverket i verden.',
        verden: true,
    },
];
/** Stedene eleven kan finne. Noen av dem ligger på det store kartet og er bare med der. */
export const funnI = (verden: boolean) => FUNN.filter((f) => verden || !f.verden);

export const funnet = (id: string) => FUNN.find((f) => f.id === id)!;

const KART: Record<DelId, keyof typeof steder> = {
    sild: 'sild',
    oster: 'oster',
    nord: 'vest',
    konge: 'vest',
    pels: 'ost',
    verden: 'verden',
};
/** Steder som ikke har plass på kartet. */
const SKJUL: Partial<Record<DelId, string[]>> = { verden: ['koln', 'rammelsberg'] };
type Sted = [number, number];
/** Steder som er flyttet litt, så de ikke ligger oppå en by, et navn eller en vei. */
const FLYTT: Partial<Record<keyof typeof steder, Record<string, Sted>>> = {
    sild: { jelling: [640, 262], bremen: [395, 745], neuwerk: [440, 575] },
    oster: {
        uppsala: [925, 52],
        falun: [800, 75],
        vadstena: [650, 244],
        neuwerk: [192, 572],
        bremen: [215, 765],
        ales: [816, 343],
        malbork: [1150, 690],
        jelling: [375, 385],
    },
    vest: {
        borgund: [740, 140],
        neuwerk: [619, 567],
        bremen: [629, 665],
        rammelsberg: [760, 735],
        koln: [535, 743],
        ales: [1076, 338],
        arkona: [1087, 522],
        uppsala: [1128, 114],
        falun: [1009, 135],
        vadstena: [972, 276],
        malbork: [1388, 541],
        sherwood: [229, 598],
    },
    verden: {
        neuwerk: [935, 1050],
        bremen: [905, 1200],
        ales: [1475, 880],
        uppsala: [1560, 395],
        malbork: [1850, 1105],
        stonehenge: [150, 1300],
        sherwood: [225, 990],
        avignon: [520, 1838],
        pyramidene: [2972, 2752],
    },
    ost: {
        stonehenge: [10, 690],
        neuwerk: [463, 567],
        bremen: [452, 650],
        rammelsberg: [582, 728],
        uppsala: [931, 135],
        falun: [816, 224],
        vadstena: [821, 338],
        ales: [899, 348],
        arkona: [972, 561],
        malbork: [1159, 603],
        rav: [1185, 473],
        visent: [1290, 671],
        peipus: [1274, 390],
    },
};

/** Alt som er å finne på dette kartet, og hvor det ligger. */
export function funnPaa(del: DelId): { id: string; x: number; y: number }[] {
    const k = KART[del];
    const alle = steder[k] as unknown as Record<string, Sted>;
    const { hval, sjoorm } = PYNT[del];
    return [
        { id: 'hval', x: hval.x, y: hval.y - 8 },
        { id: 'sjoorm', x: sjoorm.x, y: sjoorm.y - 10 },
        ...Object.entries({ ...alle, ...FLYTT[k] })
            .filter(([id]) => !SKJUL[del]?.includes(id))
            .map(([id, [x, y]]) => ({ id, x, y })),
    ];
}

// Kortene om Øresund og sjørøverflåten. Reglene står i sjokrig.ts. Kongen vil alltid ha penger av sundet, men når han
// spør, og hvordan det ender, er ulikt fra verden til verden.
import { TALL } from '../sild';
import type { Hendelsesdef } from './regi';
import {
    avtal,
    borgpenger,
    gjennomSundet,
    hjelpen,
    kongensSkip,
    startKrigen,
    STAL,
    SUNDET,
} from './sjokrig';
import type { Verden } from './verden';

const aar = (g: Verden, n: number) => g.s.tid + n * TALL.aar;
const bruker = (g: Verden) => g.s.ruter.some((r) => r.slag === 'sjo' && gjennomSundet(r.a, r.b));
const tilKrig = (g: Verden) =>
    `Byene låner deg ${hjelpen(g)} skip. Kongen har rundt ${kongensSkip(g).length}`;

export const SJOHENDELSER: Hendelsesdef[] = [
    {
        id: 'sundtoll',
        tittel: 'Kongen stenger sundet',
        slag: 'valg',
        bilde: 'krone',
        vekt: 0,
        aar: 0.02,
        sted: (g) => {
            const { sund, krig, kriger } = g.v.sjo!;
            if (krig || sund.hvem !== 'fritt' || g.s.tid < sund.til || !bruker(g)) return null;
            // Første gang venter kongen til eleven har noe å ta toll av. Året er ulikt fra verden til verden
            const klar = kriger || sund.til || (g.eier >= 26 && g.aar >= 9 + (g.v.fro % 6));
            return klar ? { farvann: SUNDET.id } : null;
        },
        tekst: () =>
            'Kongen av Danmark har lagt skip i Øresund. Alle som skal gjennom sundet eller til sildemarkedet i Skanør, må betale. Han sier at havet er hans. Hva sier du?',
        valg: [
            {
                knapp: 'Rust til krig',
                hjelp: tilKrig,
                gjor: startKrigen,
                svar: 'Klokkene ringer i alle hansabyene. Skipene de låner deg, ligger klare i Lübeck. Dra flåten dit du vil ha den!',
            },
            {
                knapp: 'Betal toll',
                hjelp: '2 mark for hver vare. Kan endres senere',
                gjor: (g) => avtal(g, 'kongen', 'toll', STAL.fred.kongen),
                svar: 'Kongens menn teller hver eneste tønne. Du kan alltid ombestemme deg når du er sterkere.',
            },
            {
                knapp: 'Kjøp fri ferd',
                hjelp: 'Kongen lar deg være i fem år',
                koster: 210,
                gjor: (g) => avtal(g, 'fritt', 'kjopt', STAL.fred.kjopt),
                svar: 'Du får et brev med kongens segl. Det henger nå i alle skipene dine.',
            },
        ],
        merke: 'Kongen i Øresund',
        logg: (_, h) =>
            h.valg === 0
                ? 'Du gikk til krig mot kongen av Danmark om Øresund.'
                : 'Kongen av Danmark krevde toll i Øresund, og du betalte.',
        fakta: 'I 1361 tok den danske kongen Valdemar Atterdag Visby. Hansabyene svarte med krig, for uten Øresund kunne de ikke handle.',
    },
    {
        id: 'revansje',
        tittel: 'Kongen er opptatt',
        slag: 'valg',
        bilde: 'krone',
        vekt: 0,
        aar: 0.02,
        sted: (g) => {
            const { sund, krig, kriger } = g.v.sjo!;
            // Etter noen år med toll får eleven en ny sjanse
            const siden = STAL.fred.kongen - (sund.til - g.s.tid) / TALL.aar;
            return !krig && sund.hvem === 'kongen' && siden > (kriger ? 5 : 7)
                ? { farvann: SUNDET.id }
                : null;
        },
        tekst: () =>
            'Kongen krangler med adelen sin, og halve flåten hans ligger på land. Sjøfolkene på kaia hvisker det samme: Nå går det an å ta sundet tilbake.',
        valg: [
            {
                knapp: 'Ta sundet tilbake',
                hjelp: tilKrig,
                gjor: startKrigen,
                svar: 'Seilene heises i kveld. Denne gangen skal det gå.',
            },
            {
                knapp: 'Ikke nå',
                hjelp: 'Alt blir som før',
                gjor: (g) => {
                    g.v.sjo!.sund.til = aar(g, STAL.fred.kongen);
                },
                svar: 'Det kommer flere sjanser. Kongen krangler ofte.',
            },
        ],
        merke: 'Kongen er opptatt',
        logg: (_, h) =>
            h.valg === 0 ? 'Du ville ta Øresund tilbake.' : 'Du lot kongen beholde Øresund.',
        fakta: 'Valdemar Atterdag måtte rømme fra Danmark i 1368, da hansabyene, svenskene og danske stormenn gikk mot ham samtidig.',
    },
    {
        id: 'femten-aar',
        tittel: 'De femten årene er gått',
        slag: 'valg',
        bilde: 'krone',
        vekt: 0,
        aar: 0.02,
        sted: (g) => {
            const { sund, krig } = g.v.sjo!;
            return !krig && sund.hvem === 'deg' && g.s.tid > sund.til
                ? { farvann: SUNDET.id }
                : null;
        },
        tekst: () =>
            'Avtalen om Øresund er ute. En ny konge sitter på tronen i København, og han vil ha sundet tilbake. Han spør pent denne gangen.',
        valg: [
            {
                knapp: 'Hold det du lovet',
                hjelp: 'Sundet er åpent for alle i åtte år. Folk stoler på deg',
                gjor: (g) => {
                    avtal(g, 'fritt', 'kjopt', STAL.fred.venner);
                    g.omdomme(9);
                },
                svar: 'Kongen gir deg hånda. Et løfte er et løfte, også når det er dyrt.',
            },
            {
                knapp: 'Sundet er vårt',
                hjelp: tilKrig,
                gjor: startKrigen,
                svar: 'Kongen går uten å si adjø. Neste morgen er det røde seil i sundet.',
            },
        ],
        merke: 'Femten år',
        logg: (_, h) =>
            h.valg === 0
                ? 'Du ga kongen av Danmark Øresund tilbake, slik du hadde lovet.'
                : 'Du nektet å gi fra deg Øresund, og det ble krig igjen.',
        fakta: 'Dette skjedde i 1385. Da ga hansabyene borgene i Skåne tilbake til Danmark, femten år etter freden i Stralsund.',
    },
    {
        id: 'sund-vunnet',
        tittel: 'Kongen ber om fred',
        slag: 'god',
        bilde: 'krone',
        vekt: 0,
        aar: 0.02,
        sted: (g) => (g.v.sjo!.utfall === 'vunnet' ? { farvann: SUNDET.id } : null),
        tekst: () =>
            'Et skip med hvitt flagg kommer inn til Lübeck. Kongen har ikke flere skip å sende, og Øresund er ditt i femten år. Hva vil du ha i tillegg?',
        valg: [
            {
                knapp: 'Borgene ved sundet',
                hjelp: (g) => `Alle andre betaler toll til deg: rundt ${borgpenger(g)} mark i året`,
                gjor: (g) => vinn(g, 'borger'),
                svar: 'Flagget ditt vaier over fire borger. Nå er det du som teller tønner.',
            },
            {
                knapp: 'Rett til å handle i København',
                hjelp: 'Folk der betaler 35 % mer, og du slipper toll',
                gjor: (g) => vinn(g, 'handel'),
                svar: 'Kjøpmennene i København åpner dørene. Krigen er glemt når varene er gode.',
            },
            {
                knapp: 'Fritt hav for alle',
                hjelp: 'Skipene seiler 12 % fortere, og folk glemmer det ikke',
                gjor: (g) => {
                    vinn(g, 'venner');
                    g.omdomme(10);
                },
                svar: 'Skip fra alle land hilser med flagget når de seiler forbi.',
            },
        ],
        merke: 'Fred',
        logg: () => 'Du vant krigen om Øresund.',
        fakta: 'I 1370 måtte Danmark skrive under på freden i Stralsund. Hansabyene fikk fire borger i Skåne i femten år, og mesteparten av tollen der.',
    },
    {
        id: 'sund-tapt',
        tittel: 'Kongen har sundet',
        slag: 'ond',
        bilde: 'krone',
        vekt: 0,
        aar: 0.02,
        sted: (g) => (g.v.sjo!.utfall === 'tapt' ? { farvann: SUNDET.id } : null),
        tekst: () =>
            'Kongens flagg vaier over Øresund. Du har tapt krigen, men ikke handelen. En god kjøpmann finner alltid en vei. Hvilken tar du?',
        valg: [
            {
                knapp: 'Betal og smil',
                hjelp: '2 mark for hver vare. Kongen holder Østersjøen fri for sjørøvere',
                gjor: (g) => {
                    tap(g, 'toll');
                    g.ingenRovere();
                },
                svar: 'Kongens skip hilser på dine. Det er dyrt, men trygt.',
            },
            {
                knapp: 'Kjør over land',
                hjelp: 'Vognene går 40 % fortere. Tollen på havet er 3 mark',
                gjor: (g) => tap(g, 'land'),
                svar: 'Du kjøper de beste hestene i Tyskland. Kongen kan ikke ta toll av en vei han ikke eier.',
            },
            {
                knapp: 'Seil om natta',
                hjelp: 'Ingen toll. Men noen skip blir tatt og mister halve lasten',
                gjor: (g) => {
                    tap(g, 'smugling');
                    g.omdomme(-2);
                },
                svar: 'Svarte seil, ingen lykter og klut rundt årene. Hysj!',
            },
        ],
        merke: 'Sundet er tapt',
        logg: (_, h) =>
            h.valg === 2
                ? 'Du tapte krigen om Øresund, og begynte å smugle.'
                : 'Du tapte krigen om Øresund.',
        fakta: 'Hansaen tapte også. I 1362 slo kongen flåten fra Lübeck ved Helsingborg. Borgermesteren som ledet den, Johan Wittenborg, ble henrettet hjemme i byen.',
    },
    {
        id: 'vitalie',
        tittel: 'Venner av Gud, fiender av alle',
        slag: 'ond',
        bilde: 'skip',
        vekt: 5,
        aar: 4,
        sted: (g) =>
            g.aar >= 48 &&
            g.aar < 75 &&
            !g.v.vaert.includes('vitalie') &&
            !g.roverne &&
            'visby' in g.s.byer
                ? { farvann: 'gotland' }
                : null,
        tekst: () =>
            'En hel flåte av sjørøvere har tatt Visby! De kaller seg vitaliebrødrene, deler alt likt og tar skip i halve Østersjøen. Byene ber deg om hjelp.',
        valg: [
            {
                knapp: 'Vi skal ta dem',
                hjelp: 'Byene gir deg en snekke. Lønn for hvert skip du jager',
                gjor: (g) => {
                    slipp(g);
                    g.s.rovere.gratis++;
                    g.omdomme(3);
                },
                svar: 'Folk jubler på kaia. Nå trenger du en flåte som er sterk nok.',
            },
            {
                knapp: 'Betal dem',
                hjelp: 'De lar deg være i to år',
                koster: 180,
                gjor: (g) => {
                    slipp(g);
                    g.s.rovere.fredTil = aar(g, 2);
                    g.omdomme(-4);
                },
                svar: 'De teller pengene og ler. Om to år er de her fortsatt.',
            },
        ],
        merke: 'Vitaliebrødrene',
        slutt: (g) => !g.roverne,
        etter: (g) => {
            if (!g.roverne) {
                g.omdomme(9);
                g.skriv('Vitaliebrødrene ble slått, og Visby var fri.');
            }
            g.ingenRovere();
        },
        logg: () => 'Vitaliebrødrene tok Visby og herjet i Østersjøen.',
        fakta: 'Vitaliebrødrene holdt Visby fra 1394 til 1398. Da kom ridderne i Den tyske orden med en stor flåte og jaget dem ut.',
    },
];
function slipp(g: Verden) {
    g.slippRovere({ gotland: 5, bornholm: 3, finskebukta: 2 });
}
function vinn(g: Verden, vilkaar: 'borger' | 'handel' | 'venner') {
    delete g.v.sjo!.utfall;
    avtal(g, 'deg', vilkaar, STAL.fred.deg);
    g.omdomme(8);
}
function tap(g: Verden, vilkaar: 'toll' | 'land' | 'smugling') {
    delete g.v.sjo!.utfall;
    avtal(g, 'kongen', vilkaar, STAL.fred.kongen);
}

// De første oppdragene i Kjøpmannen, som viser hvordan alt henger sammen, og typene byene er beskrevet med.
// Reglene som alltid gjelder, står i sild.ts, og resten av verdenen i verden/.
import type { Sjokart } from './felles';
import type { Byggslag, Sild, SildVare } from './sild';

export interface Oppdrag {
    tittel: string;
    tekst: string;
    maal: number;
    lonn: number;
    naa: (g: Sild) => number;
}

/** Alt om en by. Rekkefølgen i `marked` må ikke endres, for lagringen teller i den. */
export interface Bydata {
    /** Oppdraget byen dukker opp i, fra 0. Er det høyere enn det finnes oppdrag, må eleven finne byen selv. */
    fra: number;
    tomter: number;
    /** Byggene, og oppdraget hvert av dem åpner i. */
    bygg: [Byggslag, number][];
    /** Det folk kjøper, hva de betaler, og sekunder mellom hvert kjøp. */
    marked: { vare: SildVare; pris: number; tid: number }[];
    /** Det folk må ha fått for at byen skal vokse, trinn for trinn. */
    vokser: Partial<Record<SildVare, number>>[];
}

/** Et havområde der det kan ligge sjørøvere. `r` er hvor langt unna de ser skip. */
export interface Farvann {
    id: string;
    navn: string;
    x: number;
    y: number;
    r: number;
}

/**
 * Et råd til eleven. Med én by peker en hånd på byen, og på en ledig tomt når rådet er å bygge.
 * Med to byer drar hånda en vei mellom dem, eller peker på veien når den finnes.
 */
export type Raad = string | [tekst: string, by: string, til?: string];

/** Det spillet går etter: kartet, isen, farten og oppdragene i starten. */
export interface Rammer {
    kart: Sjokart;
    /** Når havet i øst stenger om høsten og åpner om våren. */
    is: [number, number] | null;
    /** Alt nytt koster mer etter hvert som byene blir rike. */
    dyrere: number;
    /** Farten til skipene og vognene. */
    skipfart: number;
    vognfart: number;
    /** Hvor mye mer hver farkost tar. Sene farkoster med stor last gir et roligere kart. */
    last: number;
    /** Hvor fort tida går. Under 1, fordi det er mange byer å holde styr på. */
    tempo: number;
    /** Byene som har varehylla på venstre side, så den ikke dekker veiene. */
    venstre: string[];
    oppdrag: Oppdrag[];
}

const har = (g: Sild, slag: Byggslag) => g.byer.some((b) => g.antall(b.id, slag) > 0);
const vei = (g: Sild, a: string, b: string) =>
    !!(g.finnRute('land', a, b) || g.finnRute('sjo', a, b));
const koblet = (g: Sild, by: string) => g.s.ruter.some((r) => r.a === by || r.b === by);

export const varer = (n: number) => `${n} ${n === 1 ? 'vare' : 'varer'}`;

export const OPPDRAG: Oppdrag[] = [
    {
        tittel: 'De første tømmerstokkene',
        tekst: 'Skaff 5 ved i Lübeck',
        maal: 5,
        lonn: 40,
        naa: (g) => g.s.laget.ved,
    },
    {
        tittel: 'Hvitt gull',
        tekst: 'Selg 6 salt i Lübeck',
        maal: 6,
        lonn: 90,
        naa: (g) => g.solgtI('lubeck', 'salt'),
    },
    {
        tittel: 'Sild i tønne',
        tekst: 'Lag 8 tønner saltsild',
        maal: 8,
        lonn: 100,
        naa: (g) => g.s.laget.saltsild,
    },
    {
        tittel: 'Fisk hele året',
        tekst: 'Selg 25 tønner saltsild',
        maal: 25,
        lonn: 120,
        naa: (g) => g.s.solgt.saltsild,
    },
    {
        tittel: 'Byen vokser',
        tekst: 'Folk i Lübeck er mette. Gå inn og la byen vokse',
        maal: 1,
        lonn: 80,
        naa: (g) => g.s.byer.lubeck.nivaa,
    },
];

/** Rådet nederst på skjermen mens oppdragene varer, og hvor det gjelder. */
export const oppstartsraad = (g: Sild): Raad => {
    const s = g.s;
    if (s.oppdrag === 0)
        return har(g, 'hogst')
            ? 'Folk feller trær i skogen og bærer veden ned til kaia.'
            : ['Velkommen til Lübeck! Trykk på en ledig tomt og bygg skogshogst.', 'lubeck'];
    if (s.oppdrag === 1) {
        if (!har(g, 'saltverk'))
            return [
                'Lüneburg har saltvann i grunnen. Trykk på byen og bygg et saltverk.',
                'luneburg',
            ];
        if (!vei(g, 'lubeck', 'luneburg'))
            return [
                'Saltverket trenger ved. Dra en vei fra Lübeck til Lüneburg.',
                'lubeck',
                'luneburg',
            ];
        return 'Vogna tar ved den ene veien og salt den andre.';
    }
    if (s.oppdrag === 2) {
        if (!har(g, 'fiske'))
            return ['Silda svømmer inn til Skanør hver høst. Bygg fiskebuer der.', 'skanor'];
        if (!har(g, 'salteri'))
            return ['Fersk sild råtner fort. Bygg et salteri i Skanør.', 'skanor'];
        if (!har(g, 'bokker'))
            return ['Silda skal ligge i tønner. Bygg en bøkker i Lübeck, der veden er.', 'lubeck'];
        if (!vei(g, 'lubeck', 'skanor'))
            return ['Dra en sjøvei fra Lübeck til Skanør.', 'lubeck', 'skanor'];
        if (!g.host) return 'Få salt og tønner på lager i Skanør før silda kommer til høsten.';
        return 'Silda er her! Nå trengs både salt og tønner i Skanør.';
    }
    if (!koblet(g, 'hamburg'))
        return [
            'Hamburg kjøper også saltsild, og betaler mer. Koble den til.',
            'lubeck',
            'hamburg',
        ];
    if (s.oppdrag === 4)
        return g.klar('lubeck')
            ? [
                  'Gå inn i Lübeck og trykk «La byen vokse». Da får du en ny tomt, og flere folk handler.',
                  'lubeck',
              ]
            : 'Folk i Lübeck trenger litt mer saltsild før byen kan vokse.';
    if (!g.host && s.byer.skanor.lager.salt < 10)
        return 'Lite salt i Skanør. Prøv å utvide saltverket, eller send flere vogner.';
    return '';
};

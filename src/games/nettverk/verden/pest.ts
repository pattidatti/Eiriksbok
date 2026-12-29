// Pesten. Den kommer med et skip og følger veiene eleven har laget, fra by til by.
// En by er syk i under et år. Etterpå mangler det folk der, så arbeidet går saktere, men varene betales bedre.
import { TALL } from '../sild';
import { VERDENSBYER } from './data';
import type { Hendelsesdef } from './regi';
import type { Virkning } from './tilstand';
import type { Verden } from './verden';

export const PTALL = {
    /** Året den kommer første gang (1349), og årene mellom gangene senere. */
    forste: 9,
    igjen: [14, 16],
    ganger: 5,
    /** Så lenge en by er syk, og så lenge den mangler folk etterpå. */
    syk: TALL.aar * 0.75,
    etter: TALL.aar * 2.5,
    /** Sjansen hvert halve sekund for at den går videre langs en vei. */
    smitte: 0.022,
};
export const nyPest = () => ({
    neste: PTALL.forste,
    ganger: 0,
    syk: {} as Record<string, number>,
    etter: {} as Record<string, number>,
    hatt: [] as string[],
});
export const erSyk = (g: Verden, by: string) => by in g.v.pest!.syk;

function blirSyk(g: Verden, by: string) {
    const p = g.v.pest!;
    const hjelp = g.v.hendelse?.id === 'pesten' && g.v.hendelse.valg === 1;
    p.syk[by] = g.s.tid + PTALL.syk * (hjelp ? 0.6 : 1);
    delete p.etter[by];
    p.hatt.push(by);
    g.regnPaaNytt();
    g.si('syk', { by });
}
/** To ganger i sekundet. */
export function pesten(g: Verden) {
    const p = g.v.pest!;
    for (const by of Object.keys(p.etter))
        if (g.s.tid > p.etter[by]) {
            delete p.etter[by];
            g.regnPaaNytt();
        }
    const syke = Object.keys(p.syk);
    if (!syke.length) return;
    const valg = g.v.hendelse?.id === 'pesten' ? g.v.hendelse.valg : undefined;
    // Den første gangen har ingen vært syke før, så da sprer den seg mest
    const smitte = PTALL.smitte * (valg === 0 ? 0.3 : 1) * (p.ganger > 1 ? 0.5 : 1);
    for (const r of g.s.ruter) {
        const til = r.a in p.syk ? r.b : r.b in p.syk ? r.a : null;
        if (til && !p.hatt.includes(til) && g.tall() < smitte) blirSyk(g, til);
    }
    for (const by of syke) {
        if (g.s.tid < p.syk[by]) continue;
        delete p.syk[by];
        p.etter[by] = g.s.tid + PTALL.etter;
        g.regnPaaNytt();
        g.si('frisk', { by });
    }
}
export const pestvirkning = (g: Verden): Virkning[] => [
    ...Object.keys(g.v.pest!.syk).map((by) => ({ by, arbeid: { alt: 0.45 }, pris: { alt: 0.75 } })),
    ...Object.keys(g.v.pest!.etter).map((by) => ({
        by,
        arbeid: { alt: 0.88 },
        pris: { alt: 1.15 },
    })),
];

export const PESTEN: Hendelsesdef = {
    id: 'pesten',
    tittel: 'Pesten kommer',
    slag: 'ond',
    bilde: 'klokke',
    // Kommer når året er inne
    vekt: 0,
    aar: 5,
    sted: (g) => {
        const p = g.v.pest!;
        if (g.aar < p.neste || p.ganger >= PTALL.ganger) return null;
        const byer = [
            ...new Set(g.s.ruter.filter((r) => r.slag === 'sjo').flatMap((r) => [r.a, r.b])),
        ];
        if (byer.length < 3) return null;
        // Til Norge kom den med et skip til Bergen
        const by =
            !p.ganger && byer.includes('bergen')
                ? 'bergen'
                : byer[Math.floor(g.tall() * byer.length)];
        return { by };
    },
    tekst: (g, h) =>
        g.v.pest!.ganger
            ? `Folk i ${g.kart.by(h.by!).navn} har fått feber og svarte byller. De gamle vet hva det er. Pesten er kommet tilbake.`
            : `Et skip driver inn mot ${g.kart.by(h.by!).navn}. Ingen svarer når folk roper. Noen dager etter blir de første i byen syke. De får høy feber og svarte byller, og mange dør.`,
    virkning: (h) => (h.valg === 0 ? { skipfart: 0.6, vognfart: 0.6 } : undefined),
    valg: [
        {
            knapp: 'Hold skipene igjen',
            hjelp: 'Alt går saktere, men pesten når færre byer',
            gjor: (g, h) => start(g, h.by!),
            svar: 'Færre skip går ut, og de som kommer inn, må vente utenfor havna. Det koster deg mye. Men mange slipper unna.',
        },
        {
            knapp: 'Hjelp de syke',
            hjelp: 'Byene blir friske fortere, og folk glemmer det aldri',
            koster: 100,
            gjor: (g, h) => {
                g.omdomme(12);
                start(g, h.by!);
            },
            svar: 'Du betaler for mat, ved og folk som steller de syke. Ingen vet hva som hjelper. Men ingen skal ligge alene.',
        },
        {
            knapp: 'Seil som før',
            hjelp: 'Du tjener penger. Pesten kan følge med skipene dine',
            gjor: (g, h) => {
                g.omdomme(-6);
                start(g, h.by!);
            },
            svar: 'Skipene går som de pleier. Du håper det beste.',
        },
    ],
    merke: 'Pesten',
    logg: (g, h) => `Pesten kom til ${g.kart.by(h.by!).navn}.`,
    slutt: (g) => !Object.keys(g.v.pest!.syk).length,
    etter: (g) => {
        const p = g.v.pest!;
        const n = p.hatt.length;
        // Er noen fortsatt syke når tida er ute, blir de friske sammen med de andre
        for (const by of Object.keys(p.syk)) p.syk[by] = g.s.tid;
        p.neste = g.aar + PTALL.igjen[0] + Math.floor(g.tall() * PTALL.igjen[1]);
        g.skriv(
            n === 1
                ? 'Pesten slapp taket. Bare én av byene dine ble rammet.'
                : `Pesten slapp taket. Den hadde vært i ${n} av byene dine.`
        );
        g.si('pest-over', { tall: n });
    },
    fakta: 'Pesten kom til Norge i 1349, trolig med et skip fra England til Bergen. Den fulgte handelsveiene fra by til by. Ingen vet sikkert hvor mange som døde i Norge. Forskerne tror det var et sted mellom en tredel og litt over halvparten av alle.',
};
function start(g: Verden, by: string) {
    const p = g.v.pest!;
    p.ganger++;
    p.hatt = [];
    if (VERDENSBYER[by]) blirSyk(g, by);
}

// Regissøren og hendelsene han kan velge mellom. Han slipper løs én om gangen, med minst et år imellom,
// og velger etter hva som passer nå: hvor eleven handler, årstida, og hva som har skjedd før.
// Hendelsene er diktet, men slike ting skjedde. Det som står i `fakta`, er sant.
// Nye hendelser legges bare til i lista her.
import { BYGG, type SildVare, TALL, VARENAVN } from '../sild';
import { brannfare } from './storby';
import { VEST_FOR_SUNDET, VERDENSBYER, VERDENSFARVANN } from './data';
import type { Paagaar, Virkning } from './tilstand';
import { PESTEN } from './pest';
import { RIVALHENDELSER } from './rivalregi';
import { SLEKTSHENDELSER } from './slektregi';
import { kast } from './tilfeldig';
import type { Verden } from './verden';

export interface Valg {
    knapp: string | ((h: Paagaar) => string);
    /** Hva valget fører til, i en liten linje under knappen. */
    hjelp: string | ((g: Verden, h: Paagaar) => string);
    /** Portrettet på knappen, når valget er et menneske. */
    ansikt?: (g: Verden, h: Paagaar) => string;
    /** Prisen for et lite handelshus. Den stiger med størrelsen. */
    koster?: number;
    /** Går valget an nå? */
    kan?: (g: Verden, h: Paagaar) => boolean;
    gjor?: (g: Verden, h: Paagaar) => void;
    /** Det som står på kortet etterpå. */
    svar: string | ((h: Paagaar) => string);
}
type Sted = Pick<Paagaar, 'by' | 'vare' | 'farvann' | 'hus' | 'folk' | 'trekk' | 'ansikt' | 'tall'>;
export interface Hendelsesdef {
    id: string;
    tittel: string | ((h: Paagaar) => string);
    /** Er det godt eller dårlig nytt, eller et valg som kan gå begge veier? */
    slag: 'god' | 'ond' | 'valg';
    bilde: string | ((h: Paagaar) => string);
    vekt: number;
    /** Når på året den kan komme, fra 0 til 1. */
    dag?: [number, number];
    /** Hvor lenge den varer, i år. */
    aar: number;
    /** Hvor det skjer. Null når det ikke passer nå. */
    sted: (g: Verden) => Sted | null;
    tekst: (g: Verden, h: Paagaar) => string;
    virkning?: (h: Paagaar) => Virkning | undefined;
    valg: Valg[];
    /** Kort tekst til merket på skjermen mens den varer. */
    merke: string;
    /** Linja i historien. */
    logg: (g: Verden, h: Paagaar) => string;
    /** Er den over før tida? */
    slutt?: (g: Verden, h: Paagaar) => boolean;
    etter?: (g: Verden, h: Paagaar) => void;
    fakta?: string;
}

const navn = (g: Verden, by?: string) => (by ? g.kart.by(by).navn : '');
const koblet = (g: Verden, by: string) => g.s.ruter.some((r) => r.a === by || r.b === by);
const ta = <T>(g: Verden, liste: T[]): T | null =>
    liste.length ? liste[Math.floor(g.tall() * liste.length)] : null;
/** En by eleven handler med. */
const handelsby = (g: Verden, ok: (by: string) => boolean = () => true): Sted | null => {
    const by = ta(
        g,
        g.byer.map((b) => b.id).filter((id) => koblet(g, id) && ok(id))
    );
    return by ? { by } : null;
};
const lager = (g: Verden, vare: SildVare) =>
    g.byer.reduce((n, b) => n + Math.floor(b.lager[vare]), 0);
/** Tar varer fra lagrene der det er mest. */
function bruk(g: Verden, vare: SildVare, n: number) {
    for (const b of [...g.byer].sort((a, c) => c.lager[vare] - a.lager[vare])) {
        const tar = Math.min(n, Math.floor(b.lager[vare]));
        b.lager[vare] -= tar;
        n -= tar;
    }
}
const har = (g: Verden, slag: keyof typeof BYGG) => g.byer.some((b) => g.antall(b.id, slag) > 0);
const selger = (g: Verden, vare: SildVare) => (g.s.solgt[vare] ?? 0) > 5;

export const HENDELSER: Hendelsesdef[] = [
    {
        id: 'uaar',
        tittel: 'Kornet råtner på åkeren',
        slag: 'ond',
        bilde: 'korn',
        vekt: 3,
        dag: [0.25, 0.55],
        aar: 1,
        sted: (g) => (har(g, 'korngard') || selger(g, 'korn') ? {} : null),
        tekst: () =>
            'Det har regnet hele sommeren. Åkrene står under vann, og det blir nesten ikke korn i år. Folk er redde for å sulte.',
        virkning: (h) => ({
            arbeid: { korngard: h.valg === 0 ? 0.6 : 0.35 },
            pris: { korn: h.valg === 2 ? 1.15 : 1.7 },
        }),
        valg: [
            {
                knapp: 'Grav grøfter',
                hjelp: 'Berger noe av avlingen',
                koster: 90,
                svar: 'Vannet renner unna. Det blir ikke mye korn, men det blir noe.',
            },
            {
                knapp: 'Selg kornet dyrt',
                hjelp: 'Folk betaler 70 % mer. De liker det ikke',
                gjor: (g) => g.omdomme(-6),
                svar: 'Pengene strømmer inn. Men folk hvisker når du går forbi.',
            },
            {
                knapp: 'Hold prisen nede',
                hjelp: 'Du tjener mindre, men folk husker det',
                gjor: (g) => g.omdomme(9),
                svar: 'Bakerne får korn til vanlig pris. Barna i gata vinker til deg.',
            },
        ],
        merke: 'Lite korn',
        logg: (_, h) =>
            h.valg === 2
                ? 'Kornet slo feil, men du holdt prisen nede.'
                : h.valg === 1
                  ? 'Kornet slo feil, og du solgte dyrt.'
                  : 'Kornet slo feil. Du gravde grøfter og berget litt.',
        fakta: 'I middelalderen fikk bonden ofte bare igjen tre eller fire korn for hvert korn han sådde. Ett dårlig år var nok til at folk sultet.',
    },
    {
        id: 'sildeaar',
        tittel: 'Havet er fullt av sild',
        slag: 'god',
        bilde: 'sild',
        vekt: 2,
        dag: [0.3, 0.56],
        aar: 0.9,
        sted: (g) => (har(g, 'fiske') ? {} : null),
        tekst: () =>
            'Fiskerne i Øresund har aldri sett maken. Silda står så tett at garna nesten revner. Klarer du å salte alt?',
        virkning: (h) => ({
            arbeid: { fiske: 1.7, salteri: h.valg === 0 ? 1.7 : 1 },
            pris: { saltsild: 0.9 },
        }),
        valg: [
            {
                knapp: 'Lei flere til å salte',
                hjelp: 'Salteriene arbeider mye fortere',
                koster: 80,
                svar: 'Hele familier kommer for å rense sild. Nå går det unna!',
            },
            {
                knapp: 'Vi klarer oss',
                hjelp: 'Koster ingenting',
                svar: 'Da får vi håpe at det er nok salt og tønner.',
            },
        ],
        merke: 'Mye sild',
        logg: () => 'Silda kom i store mengder til Øresund.',
        fakta: 'Sildemarkedet i Skanør var et av de største i Nord-Europa. Om høsten kom det tusenvis av folk dit.',
    },
    {
        id: 'silda-borte',
        tittel: 'Hvor er silda?',
        slag: 'ond',
        bilde: 'sild',
        vekt: 2,
        dag: [0.35, 0.6],
        aar: 1,
        sted: (g) => (har(g, 'fiske') ? {} : null),
        tekst: () =>
            'Båtene kommer inn med tomme garn. Ingen vet hvor silda er blitt av. Det blir lite saltsild i år, og prisen stiger.',
        virkning: (h) => ({
            arbeid: { fiske: h.valg === 0 ? 0.65 : 0.35 },
            pris: { saltsild: 1.5, torrfisk: 1.35 },
        }),
        valg: [
            {
                knapp: 'Send båtene lenger ut',
                hjelp: 'De finner litt sild',
                koster: 90,
                svar: 'Etter mange dager på havet fant de en stim. Det hjelper litt.',
            },
            {
                knapp: 'Vent til neste år',
                hjelp: 'Tørrfisk er også godt betalt nå',
                svar: 'Garna henges til tørk. Kanskje kommer silda igjen til neste høst.',
            },
        ],
        merke: 'Lite sild',
        logg: () => 'Silda ble borte fra Øresund en hel høst.',
        fakta: 'På 1400-tallet kom silda sjeldnere til Øresund. Da tjente nederlenderne godt på sild fra Nordsjøen.',
    },
    {
        id: 'hard-vinter',
        tittel: 'Den kaldeste vinteren',
        slag: 'ond',
        bilde: 'is',
        vekt: 2.4,
        dag: [0.72, 0.9],
        aar: 0.55,
        sted: (g) => (g.s.ruter.some((r) => r.slag === 'sjo') ? {} : null),
        tekst: () =>
            'Fuglene dro tidlig, og isen ligger alt i vikene. I år fryser mye av Østersjøen til, og det kan vare langt utpå våren.',
        virkning: (h) => ({ vognfart: h.valg === 0 ? 1.8 : 1 }),
        valg: [
            {
                knapp: 'Kjøp sleder',
                hjelp: 'Vognene går mye fortere på snøen',
                koster: 70,
                svar: 'Hestene drar sleder over frosne jorder. Det går som en lek!',
            },
            {
                knapp: 'Del ut ved og korn',
                hjelp: '12 ved og 8 korn fra lagrene. Folk husker det',
                kan: (g) => lager(g, 'ved') >= 12 && lager(g, 'korn') >= 8,
                gjor: (g) => {
                    bruk(g, 'ved', 12);
                    bruk(g, 'korn', 8);
                    g.omdomme(10);
                },
                svar: 'Ingen fryser i hjel i gata vår i år. Takk skal du ha.',
            },
            {
                knapp: 'Vent på våren',
                hjelp: 'Skipene blir liggende i havn',
                svar: 'Skipene fryser fast ved kaia. Nå er det bare å vente.',
            },
        ],
        merke: 'Hard vinter',
        logg: () => 'Vinteren var så kald at havet frøs til.',
        fakta: 'I 1323 var isen så tykk at folk kunne gå og ri over Østersjøen mellom Tyskland og Danmark.',
    },
    {
        id: 'stormhost',
        tittel: 'Stormene kommer',
        slag: 'ond',
        bilde: 'skip',
        vekt: 2,
        dag: [0.45, 0.6],
        aar: 0.45,
        sted: (g) => (g.s.ruter.filter((r) => r.slag === 'sjo').length > 1 ? {} : null),
        tekst: () =>
            'De gamle sjøfolkene kjenner det i knærne: Denne høsten blir hard. Vinden river i seilene, og bølgene er høye som hus.',
        valg: [
            {
                knapp: 'Kjøp nye tau og seil',
                hjelp: 'Skipene holder nesten vanlig fart',
                koster: 90,
                svar: 'Nye tau, nye seil og en ekstra pumpe. Nå tåler de en støyt.',
            },
            {
                knapp: 'Seil som før',
                hjelp: 'Et skip kan miste lasten',
                gjor: (g) => {
                    if (g.tall() > 0.6) return;
                    const ute = g.s.ruter
                        .filter((r) => r.slag === 'sjo')
                        .flatMap((r) => r.farkoster)
                        .filter((f) => Object.values(f.last).some(Boolean));
                    const f = ta(g, ute);
                    if (f) f.last = {};
                },
                svar: 'Mannskapet krysser seg og heiser seil.',
            },
        ],
        virkning: (h) => (h.valg === 0 ? { skipfart: 1.45 } : undefined),
        merke: 'Storm',
        logg: (_, h) =>
            h.valg === 0
                ? 'Høststormene var harde, men skipene dine tålte dem.'
                : 'Høststormene herjet på havet.',
        fakta: 'Skip i middelalderen seilte sjelden om vinteren. Hansaen laget regler om at de skulle ligge i havn i de verste månedene.',
    },
    {
        id: 'sjorovere',
        tittel: 'Svarte seil',
        slag: 'ond',
        bilde: 'skip',
        vekt: 3.4,
        aar: 3,
        sted: (g) => {
            if (g.eier < 16) return null;
            // De slår seg ned der det seiler flest av skipene til eleven
            const trafikk = new Map<string, number>();
            for (const r of g.s.ruter)
                if (r.slag === 'sjo')
                    for (const w of VERDENSFARVANN)
                        if (g.krysser(r, w))
                            trafikk.set(w.id, (trafikk.get(w.id) ?? 0) + r.farkoster.length);
            const mulig = [...trafikk].sort((a, b) => b[1] - a[1]).slice(0, 3);
            const farvann = ta(g, mulig)?.[0];
            return farvann ? { farvann } : null;
        },
        tekst: (_, h) =>
            `Sjørøvere har slått seg ned ved ${farvannnavn(h)}. De tar halve lasten fra skipene som seiler forbi uten vakt.`,
        valg: [
            {
                knapp: 'Be byene om hjelp',
                hjelp: 'De spleiser på et vaktskip til deg',
                kan: (g) => g.grad >= 1,
                gjor: (g, h) => {
                    g.slippRovere(h.farvann!, 2);
                    g.s.rovere.gratis = 1;
                },
                svar: 'Byene stoler på deg. Et vaktskip ligger klart. Sett det på en vei gjennom farvannet.',
            },
            {
                knapp: 'Betal dem',
                hjelp: 'De lar deg være i to år',
                koster: 160,
                gjor: (g, h) => {
                    g.slippRovere(h.farvann!, 3);
                    g.s.rovere.fredTil = g.s.tid + TALL.aar * 2;
                    g.omdomme(-3);
                },
                svar: 'De tar pengene og vinker deg forbi. Ikke alle liker at du betalte.',
            },
            {
                knapp: 'Vi ordner det selv',
                hjelp: 'Kjøp vaktskip, eller legg veien utenom',
                gjor: (g, h) => {
                    g.slippRovere(h.farvann!, 2);
                    g.omdomme(2);
                },
                svar: 'Da gjelder det å holde øye med havet.',
            },
        ],
        merke: 'Sjørøvere',
        slutt: (g) => !g.roverne,
        etter: (g) => {
            if (!g.roverne) {
                g.omdomme(6);
                g.skriv('Sjørøverne ble jaget. Havet var fritt igjen.');
            }
            g.ingenRovere();
        },
        logg: (_, h) => `Sjørøvere slo seg ned ved ${farvannnavn(h)}.`,
        fakta: 'De mest kjente sjørøverne i Østersjøen kalte seg vitaliebrødrene. På slutten av 1300-tallet holdt de Visby i flere år.',
    },
    {
        id: 'brann',
        tittel: 'Det brenner!',
        slag: 'ond',
        bilde: 'brann',
        vekt: 2.2,
        aar: 0.8,
        sted: (g) => {
            // En smie med naboer er farligst
            const farlig = g.byer.filter((b) => brannfare(b));
            if (farlig.length && g.tall() < 0.6) return { by: ta(g, farlig)!.id };
            return handelsby(g, (id) => g.s.byer[id].tomter.some((t) => t && BYGG[t.slag].ut));
        },
        tekst: (g, h) =>
            brannfare(g.s.byer[h.by!])
                ? `Midt på natta ringte klokkene i ${navn(g, h.by)}. En gnist fra smia tente taket på huset ved siden av. Nå står folk i asken og spør hva de skal gjøre.`
                : `Midt på natta ringte klokkene i ${navn(g, h.by)}. Flammene hoppet fra tak til tak. Nå står folk i asken og spør hva de skal gjøre.`,
        virkning: (h) => ({
            by: h.by,
            arbeid: { alt: h.valg === 0 ? 0.9 : h.valg === 1 ? 0.75 : 0.45 },
            pris: { ved: 1.4, tommer: 1.8 },
        }),
        valg: [
            {
                knapp: 'Send 15 ved',
                hjelp: 'Fra lagrene dine. Byen bygges raskt opp',
                kan: (g) => lager(g, 'ved') + lager(g, 'tommer') >= 15,
                gjor: (g) => {
                    const ved = Math.min(15, lager(g, 'ved'));
                    bruk(g, 'ved', ved);
                    bruk(g, 'tommer', 15 - ved);
                    g.omdomme(9);
                },
                svar: 'Hammerslagene høres over hele byen. Snart er alt som før.',
            },
            {
                knapp: 'Send penger',
                hjelp: 'Byen klarer seg ganske bra',
                koster: 110,
                gjor: (g) => g.omdomme(6),
                svar: 'Folk får tak over hodet før vinteren.',
            },
            {
                knapp: 'De må klare seg selv',
                hjelp: (g, h) => {
                    const f = brannfare(g.s.byer[h.by!]);
                    const nabo = f && g.s.byer[h.by!].tomter[f.nabo];
                    return nabo && nabo.trinn > 1
                        ? `Arbeidet går sakte lenge, og ${BYGG[nabo.slag].navn.toLowerCase()} ved smia blir mindre`
                        : 'Arbeidet i byen går sakte lenge';
                },
                gjor: (g, h) => {
                    g.omdomme(-4);
                    const f = brannfare(g.s.byer[h.by!]);
                    if (f) g.brenn(h.by!, f.nabo);
                },
                svar: 'Folk rydder med bare hendene. Det kommer til å ta tid.',
            },
        ],
        merke: 'Brann',
        logg: (g, h) =>
            h.valg === 2 ? `${navn(g, h.by)} brant.` : `${navn(g, h.by)} brant, og du hjalp til.`,
        fakta: 'Byene var bygd av tre og hadde åpen ild i husene. Nesten alle byer brant flere ganger. Bryggen i Bergen har brent mange ganger og blitt bygd opp igjen.',
    },
    {
        id: 'ny-toll',
        tittel: 'Herren vil ha sitt',
        slag: 'ond',
        bilde: 'mynt',
        vekt: 1.8,
        aar: 1.5,
        sted: (g) => handelsby(g, (id) => !VERDENSBYER[id].fremmed && g.handel(id) > 20),
        tekst: (g, h) =>
            `En ny herre styrer i ${navn(g, h.by)}. Han skal bygge borg og trenger penger. Nå vil han ha toll av alt du selger der.`,
        valg: [
            {
                knapp: 'Gi ham en gave',
                hjelp: 'Da slipper du tollen',
                koster: 150,
                svar: 'Han smiler, legger pengene i kista og glemmer hele tollen.',
            },
            {
                knapp: 'Betal tollen',
                hjelp: 'Du mister en tredel av det du selger der',
                svar: 'Tollerne setter opp boden sin ved porten.',
            },
            {
                knapp: 'Få byene med deg',
                hjelp: 'Er du godt nok kjent, må han gi seg fort',
                kan: (g) => g.grad >= 2,
                gjor: (g, h) => {
                    h.til = g.s.tid + TALL.aar * 0.25;
                    g.omdomme(5);
                },
                svar: 'Ingen skip fra hansaen legger til før tollen er borte. Han holder ikke ut lenge.',
            },
        ],
        merke: 'Ny toll',
        logg: (g, h) => `En ny herre krevde toll i ${navn(g, h.by)}.`,
        fakta: 'Når hansabyene ble uenige med en konge, kunne de nekte å handle med ham. Det kalles en blokade. I 1284 gjorde de det mot Norge.',
    },
    {
        id: 'sundtoll',
        tittel: 'Kongen stenger sundet',
        slag: 'valg',
        bilde: 'krone',
        vekt: 2.2,
        aar: 1.6,
        sted: (g) => {
            const over = g.s.ruter.filter(
                (r) =>
                    r.slag === 'sjo' &&
                    VEST_FOR_SUNDET.includes(r.a) !== VEST_FOR_SUNDET.includes(r.b)
            );
            return over.length ? {} : null;
        },
        tekst: () =>
            'Kongen av Danmark har lagt skip i Øresund. Alle som vil mellom Nordsjøen og Østersjøen, må betale. Hva gjør du?',
        valg: [
            {
                knapp: 'Kjøp fri ferd',
                hjelp: 'Skipene dine slipper forbi',
                koster: 190,
                svar: 'Du får et brev med kongens segl. Det henger nå i alle skipene dine.',
            },
            {
                knapp: 'Betal for hver tur',
                hjelp: '3 mark for hver vare gjennom sundet',
                svar: 'Kongens menn teller hver eneste tønne.',
            },
            {
                knapp: 'Nekt å betale',
                hjelp: 'Hansaen støtter deg hvis du er godt kjent',
                kan: (g) => g.grad >= 2,
                gjor: (g, h) => {
                    h.til = g.s.tid + TALL.aar * 0.3;
                    g.omdomme(6);
                },
                svar: 'Byene står sammen. Kongen trekker skipene sine tilbake.',
            },
        ],
        merke: 'Toll i Øresund',
        logg: () => 'Kongen av Danmark krevde betaling i Øresund.',
        fakta: 'Fra 1429 måtte alle utenlandske skip betale toll i Øresund. Den ble ikke borte før i 1857.',
    },
    {
        id: 'marked',
        tittel: 'Det store markedet',
        slag: 'god',
        bilde: 'telt',
        vekt: 2.2,
        dag: [0.2, 0.7],
        aar: 0.5,
        sted: (g) => handelsby(g),
        tekst: (g, h) =>
            `Hele ${navn(g, h.by)} er pyntet. Folk kommer fra landsbyene rundt med penger i lomma. Nå kan du selge til gode priser!`,
        virkning: (h) => ({
            by: h.by,
            pris: { alt: h.valg === 0 ? 1.7 : 1.35 },
        }),
        valg: [
            {
                knapp: 'Lei den beste plassen',
                hjelp: 'Folk betaler 70 % mer',
                koster: 60,
                svar: 'Boden din står midt på torget. Køen er lang alt fra morgenen.',
            },
            {
                knapp: 'Selg som vanlig',
                hjelp: 'Folk betaler 35 % mer',
                svar: 'Det blir travle dager på torget.',
            },
        ],
        merke: 'Stort marked',
        logg: (g, h) => `Det var stort marked i ${navn(g, h.by)}.`,
        fakta: 'Mange byer hadde ett stort marked i året, gjerne på dagen til en helgen. Noen varte i flere uker.',
    },
    {
        id: 'bryllup',
        tittel: 'Kongelig bryllup',
        slag: 'god',
        bilde: 'krone',
        vekt: 1.8,
        aar: 0.8,
        sted: (g) =>
            handelsby(g, (id) =>
                g
                    .bydata(id)
                    .marked.some(
                        (m) =>
                            ['klede', 'pels', 'vin', 'voks'].includes(m.vare) && g.kanLages(m.vare)
                    )
            ),
        tekst: (g, h) =>
            `En kongsdatter skal gifte seg, og festen er i ${navn(g, h.by)}. Alle vil ha nye klær, lys i kirken og godt å drikke.`,
        virkning: (h) => ({
            by: h.by,
            pris: { klede: 1.8, pels: 1.8, vin: 1.8, voks: 1.8, ol: h.valg === 0 ? 1.8 : 1.3 },
        }),
        valg: [
            {
                knapp: 'Send en gave',
                hjelp: 'Hele hoffet får høre om deg',
                koster: 100,
                gjor: (g) => g.omdomme(10),
                svar: 'Bruden bar kledet ditt. Alle spurte hvor det kom fra!',
            },
            {
                knapp: 'Selg til gjestene',
                hjelp: 'Fine varer er godt betalt',
                svar: 'Skredderne kjøper alt de får tak i.',
            },
        ],
        merke: 'Bryllup',
        logg: (g, h) => `Det var kongelig bryllup i ${navn(g, h.by)}.`,
    },
    {
        id: 'mote',
        tittel: 'Alle vil ha det samme',
        slag: 'god',
        bilde: 'klede',
        vekt: 2,
        aar: 1.2,
        sted: (g) => {
            const vare = ta(
                g,
                (['klede', 'pels', 'voks', 'vin', 'ol', 'lin'] as SildVare[]).filter((v) =>
                    g.kanLages(v)
                )
            );
            return vare ? { vare } : null;
        },
        tekst: (_, h) =>
            `Plutselig snakker alle om ${VARENAVN[h.vare!]}. De rike kjøper så mye de får tak i, og resten vil ha det samme som de rike.`,
        virkning: (h) => ({ pris: { [h.vare!]: 1.55 } }),
        valg: [
            {
                knapp: 'Lag så mye du kan',
                hjelp: 'Byggene som lager varen, arbeider fortere',
                koster: 70,
                gjor: (g, h) => {
                    for (const b of g.byer)
                        for (const t of b.tomter)
                            if (t && BYGG[t.slag].ut === h.vare)
                                b.lager[h.vare!] = Math.min(g.plass(b.id), b.lager[h.vare!] + 6);
                },
                svar: 'Folkene dine arbeider til langt på kveld. Lagrene er fylt opp.',
            },
            {
                knapp: 'Bare selg',
                hjelp: 'Folk betaler 55 % mer',
                svar: 'Det gjelder å smi mens jernet er varmt.',
            },
        ],
        merke: 'Ny mote',
        logg: (_, h) => `Alle ville ha ${VARENAVN[h.vare!]}.`,
    },
    {
        id: 'faste',
        tittel: 'Biskopen er streng',
        slag: 'god',
        bilde: 'saltsild',
        vekt: 1.6,
        dag: [0, 0.25],
        aar: 0.6,
        sted: (g) => (selger(g, 'saltsild') ? {} : null),
        tekst: () =>
            'Biskopen sier at folk har slurvet med fasten. Nå skal ingen spise kjøtt på lenge. Alle må ha fisk!',
        virkning: () => ({ pris: { saltsild: 1.5, torrfisk: 1.5, sild: 1.5 } }),
        valg: [
            {
                knapp: 'Gi fisk til klosteret',
                hjelp: '10 saltsild fra lagrene. Munkene skryter av deg',
                kan: (g) => lager(g, 'saltsild') >= 10,
                gjor: (g) => {
                    bruk(g, 'saltsild', 10);
                    g.omdomme(8);
                },
                svar: 'Munkene ber for deg hver kveld. Det hører hele byen.',
            },
            {
                knapp: 'Selg fisken',
                hjelp: 'Folk betaler 50 % mer for fisk',
                svar: 'Køen ved fiskeboden går rundt hjørnet.',
            },
        ],
        merke: 'Streng faste',
        logg: () => 'Biskopen ble streng med fasten, og alle ville ha fisk.',
        fakta: 'Kirken bestemte at folk ikke fikk spise kjøtt i fasten før påske, og heller ikke på fredager. Fisk var lov. Derfor ble det solgt så mye sild.',
    },
    {
        id: 'sauesyke',
        tittel: 'Sauene er syke',
        slag: 'ond',
        bilde: 'ull',
        vekt: 1.6,
        aar: 1,
        sted: (g) => (har(g, 'sauegard') ? {} : null),
        tekst: () =>
            'Sauene halter og mister ulla. Det smitter fra flokk til flokk. Snart er det nesten ikke ull å få tak i.',
        virkning: (h) => ({
            arbeid: { sauegard: h.valg === 0 ? 0.7 : 0.4 },
            pris: { klede: 1.4, ull: 1.6 },
        }),
        valg: [
            {
                knapp: 'Kjøp friske dyr',
                hjelp: 'Det blir litt mer ull',
                koster: 100,
                svar: 'De nye sauene får gå for seg selv. Det hjelper.',
            },
            {
                knapp: 'Vent til det går over',
                hjelp: 'Klede blir dyrere imens',
                svar: 'Gjeterne holder flokkene fra hverandre og håper det beste.',
            },
        ],
        merke: 'Syke sauer',
        logg: () => 'Sauene ble syke, og ulla tok slutt.',
    },
    {
        id: 'mester',
        tittel: 'En mester på reise',
        slag: 'god',
        bilde: 'verktoy',
        vekt: 2,
        aar: 0.3,
        sted: (g) =>
            handelsby(g, (id) =>
                g.s.byer[id].tomter.some((t) => t && BYGG[t.slag].ut && t.trinn < 3)
            ),
        tekst: (g, h) =>
            `En kjent mester er kommet til ${navn(g, h.by)}. Han kan gjøre et av byggene dine bedre, hvis han får mat og en seng å sove i.`,
        valg: [
            {
                knapp: 'La ham bygge',
                hjelp: 'Et bygg i byen blir utvidet',
                koster: 30,
                gjor: (g, h) => {
                    const t = g.s.byer[h.by!].tomter
                        .filter((x) => x && BYGG[x.slag].ut && x.trinn < 3)
                        .sort((a, b) => (b!.flid ?? 0) - (a!.flid ?? 0))[0];
                    if (t) t.trinn++;
                },
                svar: 'Han måler, sager og banker. Etterpå går alt mye bedre.',
            },
            {
                knapp: 'Be ham lære bort',
                hjelp: 'Folk i byen blir glade i deg',
                gjor: (g) => g.omdomme(8),
                svar: 'Ti unge håndverkere fikk lære av ham. De glemmer deg ikke.',
            },
        ],
        merke: 'Mesteren er her',
        logg: (g, h) => `En mester på reise kom til ${navn(g, h.by)}.`,
        fakta: 'Unge håndverkere dro ofte fra by til by i flere år for å lære av ulike mestere.',
    },
    {
        id: 'vrak',
        tittel: 'Et vrak på stranda',
        slag: 'valg',
        bilde: 'skip',
        vekt: 2,
        aar: 0.3,
        sted: (g) => handelsby(g, (id) => !VERDENSBYER[id].innland),
        tekst: (g, h) =>
            `Et fremmed skip har gått på grunn ved ${navn(g, h.by)}. Mannskapet er i live, men lasten ligger strødd på stranda. Ingen andre har sett det.`,
        valg: [
            {
                knapp: 'Ta lasten',
                hjelp: 'Du tjener penger, men folk finner det ut',
                gjor: (g) => {
                    g.s.mark += Math.round((140 * g.dyrere) / 10) * 10;
                    g.omdomme(-8);
                },
                svar: 'Pengene er dine. Men skipperen så deg, og han snakker med alle han møter.',
            },
            {
                knapp: 'Hjelp mannskapet',
                hjelp: 'De får tilbake lasten. Det skal folk få høre',
                gjor: (g) => g.omdomme(10),
                svar: 'Skipperen gråter av glede. Navnet ditt blir kjent i mange havner.',
            },
        ],
        merke: 'Vrak',
        logg: (g, h) =>
            h.valg === 0
                ? `Et skip strandet ved ${navn(g, h.by)}, og du tok lasten.`
                : `Et skip strandet ved ${navn(g, h.by)}, og du reddet mannskapet.`,
        fakta: 'Mange steder mente folk at det som drev i land, var deres. Hansaen fikk konger til å love at skip i nød skulle få beholde lasten sin.',
    },
    {
        id: 'juks',
        tittel: 'Noen jukser i ditt navn',
        slag: 'valg',
        bilde: 'tonner',
        vekt: 1.8,
        aar: 0.3,
        sted: (g) => (selger(g, 'saltsild') ? handelsby(g) : null),
        tekst: (g, h) =>
            `Folk i ${navn(g, h.by)} har kjøpt råtten sild i tønner med ditt merke. Det var ikke du som solgte dem. Men folk er sinte på deg.`,
        valg: [
            {
                knapp: 'Gi alle nye tønner',
                hjelp: 'Dyrt, men folk stoler på deg igjen',
                koster: 90,
                gjor: (g) => g.omdomme(9),
                svar: 'Alle fikk god sild. Nå vet de at merket ditt er til å stole på.',
            },
            {
                knapp: 'Si at det ikke var deg',
                hjelp: 'Det er sant, men ikke alle tror det',
                gjor: (g) => g.omdomme(-6),
                svar: 'Noen nikker. Andre rister på hodet og går til en annen bod.',
            },
        ],
        merke: 'Falske tønner',
        logg: (g, h) => `Noen solgte råtten sild i ditt navn i ${navn(g, h.by)}.`,
        fakta: 'Kjøpmenn brente et eget merke inn i tønnene sine. Da kunne alle se hvem varene kom fra. Hansaen straffet dem som jukset.',
    },
    {
        id: 'krig',
        tittel: 'To konger krangler',
        slag: 'valg',
        bilde: 'jern',
        vekt: 1.8,
        aar: 1.4,
        sted: (g) => (g.eier > 20 && (g.kanLages('jern') || g.kanLages('redskap')) ? {} : null),
        tekst: () =>
            'Langt borte har to konger røket uklar. Hærene deres trenger jern, mat og varme klær, og de betaler godt. Skal du selge til dem?',
        virkning: (h) =>
            h.valg === 0
                ? { pris: { jern: 1.7, redskap: 1.5, torrfisk: 1.4, klede: 1.3 }, skipfart: 0.9 }
                : { pris: { jern: 1.2, redskap: 1.15 } },
        valg: [
            {
                knapp: 'Selg til begge',
                hjelp: 'Jern, mat og klede blir dyrt betalt',
                gjor: (g) => g.omdomme(-5),
                svar: 'Pengene ruller inn. Krigen varer nok litt lenger nå.',
            },
            {
                knapp: 'Hold deg unna',
                hjelp: 'Folk setter pris på det',
                gjor: (g) => g.omdomme(6),
                svar: 'Kongene får finne jernet sitt et annet sted.',
            },
        ],
        merke: 'Krig langt borte',
        logg: (_, h) =>
            h.valg === 0
                ? 'To konger kriget, og du solgte til begge.'
                : 'To konger kriget. Du holdt deg unna.',
    },
    {
        id: 'arbeidere',
        tittel: 'Folk vil ha mer lønn',
        slag: 'valg',
        bilde: 'mynt',
        vekt: 1.7,
        aar: 1,
        sted: (g) =>
            handelsby(
                g,
                (id) => g.s.byer[id].tomter.filter((t) => t && BYGG[t.slag].ut).length >= 2
            ),
        tekst: (g, h) =>
            `Arbeiderne i ${navn(g, h.by)} har lagt ned verktøyet. Maten er blitt dyrere, sier de, og lønna er den samme som før.`,
        virkning: (h) => ({
            by: h.by,
            arbeid: { alt: h.valg === 0 ? 1.25 : h.valg === 1 ? 1 : 0.6 },
        }),
        valg: [
            {
                knapp: 'Gi dem det de ber om',
                hjelp: 'De arbeider fortere enn før',
                koster: 120,
                gjor: (g) => g.omdomme(6),
                svar: 'De synger mens de arbeider. Slik høres en god dag ut.',
            },
            {
                knapp: 'Møt dem på halvveien',
                hjelp: 'Arbeidet går som før',
                koster: 60,
                svar: 'Dere tar hverandre i hånda, og hamrene slår igjen.',
            },
            {
                knapp: 'Si nei',
                hjelp: 'Mange går, og arbeidet går sakte',
                gjor: (g) => g.omdomme(-5),
                svar: 'Halvparten finner seg arbeid et annet sted.',
            },
        ],
        merke: 'Uro',
        logg: (g, h) => `Arbeiderne i ${navn(g, h.by)} krevde mer lønn.`,
    },
    {
        id: 'kapteiner',
        tittel: 'God vind hele sommeren',
        slag: 'god',
        bilde: 'skip',
        vekt: 1.6,
        dag: [0.1, 0.45],
        aar: 0.6,
        sted: (g) => (g.s.ruter.some((r) => r.slag === 'sjo') ? {} : null),
        tekst: () =>
            'Vinden står rett i seilene, uke etter uke. Skipperne sier at de aldri har hatt en slik sommer.',
        virkning: (h) => ({ skipfart: 1.35, last: h.valg === 0 ? 1.25 : 1 }),
        valg: [
            {
                knapp: 'Last skipene fulle',
                hjelp: 'Hvert skip tar 25 % mer',
                koster: 50,
                svar: 'Det knaker litt i plankene, men det går bra i det fine været.',
            },
            {
                knapp: 'Nyt farten',
                hjelp: 'Skipene seiler 35 % fortere',
                svar: 'Skipene flyr over bølgene.',
            },
        ],
        merke: 'God vind',
        logg: () => 'Det var god vind hele sommeren.',
    },
    {
        id: 'overflod',
        tittel: 'Gylne åkrer',
        slag: 'god',
        bilde: 'korn',
        vekt: 1.8,
        dag: [0.25, 0.5],
        aar: 0.8,
        sted: (g) => (har(g, 'korngard') ? {} : null),
        tekst: () =>
            'Sol og regn kom akkurat når de skulle. Kornet står så høyt at barna forsvinner i åkeren.',
        virkning: (h) => ({
            arbeid: { korngard: 1.7, bryggeri: h.valg === 0 ? 1.5 : 1 },
            pris: { korn: 0.85 },
        }),
        valg: [
            {
                knapp: 'Brygg mye øl',
                hjelp: 'Bryggeriene arbeider fortere',
                koster: 60,
                kan: (g) => har(g, 'bryggeri'),
                svar: 'Det bobler i alle karene. Hele byen lukter malt.',
            },
            {
                knapp: 'Hold høstfest',
                hjelp: '10 korn fra lagrene. Folk blir glade i deg',
                kan: (g) => lager(g, 'korn') >= 10,
                gjor: (g) => {
                    bruk(g, 'korn', 10);
                    g.omdomme(8);
                },
                svar: 'Det blir dans i alle gatene til langt på natt.',
            },
            {
                knapp: 'Fyll lagrene',
                hjelp: 'Korngårdene gir mye mer i år',
                svar: 'Vognene kommer inn fra jordene, lass etter lass.',
            },
        ],
        merke: 'Mye korn',
        logg: () => 'Åkrene ga mer korn enn på mange år.',
    },
    {
        id: 'karneval',
        tittel: 'Karneval i Venezia',
        slag: 'god',
        bilde: 'glass',
        vekt: 1.6,
        dag: [0, 0.2],
        aar: 0.4,
        sted: (g) => (koblet(g, 'venezia') ? { by: 'venezia' } : null),
        tekst: () =>
            'Alle i Venezia har maske på. Du kan ikke se om du snakker med en greve eller en fisker. Og alle vil kjøpe noe fint!',
        virkning: (h) => ({ by: h.by, pris: { alt: h.valg === 0 ? 1.5 : 1.3 } }),
        valg: [
            {
                knapp: 'Hold fest på kaia',
                hjelp: 'Folk betaler 50 % mer og blir glade i deg',
                koster: 80,
                gjor: (g) => g.omdomme(4),
                svar: 'Musikken høres over hele byen. En mann med fuglemaske kjøper alt du har.',
            },
            {
                knapp: 'Selg som vanlig',
                hjelp: 'Folk betaler 30 % mer',
                svar: 'Båtene ligger tett i kanalen, og alle vil handle.',
            },
        ],
        merke: 'Karneval',
        logg: () => 'Det var karneval i Venezia.',
        fakta: 'Venezia hadde lover om masker alt i 1268. De som hadde på maske, fikk ikke lov til å kaste egg på folk.',
    },
    {
        id: 'banken',
        tittel: 'Banken er tom',
        slag: 'valg',
        bilde: 'mynt',
        vekt: 1.6,
        aar: 0.8,
        sted: (g) => (koblet(g, 'firenze') ? { by: 'firenze' } : null),
        tekst: () =>
            'Den største banken i Firenze lånte bort alt til en konge. Nå vil han ikke betale tilbake! Folk står i kø for å hente sparepengene sine.',
        virkning: (h) => ({ by: h.by, pris: { alt: h.valg === 0 ? 0.95 : 0.7 } }),
        valg: [
            {
                knapp: 'Lån banken penger',
                hjelp: 'Folk får pengene sine, og de glemmer det aldri',
                koster: 160,
                gjor: (g) => g.omdomme(11),
                svar: 'Dørene åpner igjen. Navnet ditt står øverst i den store boka deres.',
            },
            {
                knapp: 'Hold deg unna',
                hjelp: 'Folk der har lite å handle for en stund',
                svar: 'Banken stenger for godt. Det blir stille på torget.',
            },
        ],
        merke: 'Banken er tom',
        logg: (_, h) =>
            h.valg === 0
                ? 'Du reddet en bank i Firenze.'
                : 'Den største banken i Firenze gikk over ende.',
        fakta: 'Dette skjedde i 1340-årene. Bankene Bardi og Peruzzi i Firenze gikk over ende etter at kong Edvard 3. av England ikke betalte tilbake.',
    },
    {
        id: 'messen',
        tittel: 'Messen i Frankfurt',
        slag: 'god',
        bilde: 'telt',
        vekt: 1.6,
        dag: [0.5, 0.8],
        aar: 0.4,
        sted: (g) => (koblet(g, 'frankfurt') ? { by: 'frankfurt' } : null),
        tekst: () =>
            'Nå er det messe i Frankfurt. Kjøpmenn fra hele Europa sover tre i hver seng, og alle har med seg penger.',
        virkning: (h) => ({ by: h.by, pris: { alt: h.valg === 0 ? 1.7 : 1.35 } }),
        valg: [
            {
                knapp: 'Lei et helt hus',
                hjelp: 'Folk betaler 70 % mer',
                koster: 70,
                svar: 'Varene dine fyller tre etasjer. Køen går ut i gata.',
            },
            {
                knapp: 'Selg fra vogna',
                hjelp: 'Folk betaler 35 % mer',
                svar: 'Du finner en plass ved brønnen. Det går fint det også.',
            },
        ],
        merke: 'Messe',
        logg: () => 'Det var messe i Frankfurt.',
        fakta: 'I 1240 lovet keiseren å beskytte alle som reiste til messen i Frankfurt. Byen har store messer ennå. Den mest kjente er for bøker.',
    },
    {
        id: 'karavanen',
        tittel: 'Karavanen er kommet',
        slag: 'god',
        bilde: 'krydder',
        vekt: 1.8,
        aar: 0.8,
        sted: (g) => {
            const by = ta(
                g,
                ['aleksandria', 'tunis'].filter((id) => koblet(g, id))
            );
            return by ? { by } : null;
        },
        tekst: (g, h) =>
            `Tusen kameler har slått leir utenfor ${navn(g, h.by)}. De har gått gjennom ørkenen i to måneder. Kremmerne vil bli kvitt varene før de snur.`,
        virkning: (h) =>
            h.valg === 1 ? { by: h.by, pris: { alt: 1.4 } } : { arbeid: { krydderbod: 1.5 } },
        valg: [
            {
                knapp: 'Kjøp krydder',
                hjelp: (g, h) => `Du får 12 sekker på lageret i ${navn(g, h.by)}`,
                koster: 110,
                gjor: (g, h) => {
                    const { lager } = g.s.byer[h.by!];
                    lager.krydder = Math.min(g.plass(h.by!), lager.krydder + 12);
                },
                svar: 'Det lukter pepper, kanel og ingefær av hele lageret.',
            },
            {
                knapp: 'Selg til kremmerne',
                hjelp: 'Folk der betaler 40 % mer',
                svar: 'De trenger alt før de skal tilbake gjennom sanden.',
            },
        ],
        merke: 'Karavanen',
        logg: (g, h) => `En stor karavane kom til ${navn(g, h.by)}.`,
        fakta: 'I 1324 reiste Mansa Musa, kongen av Mali, gjennom Egypt. Han ga bort så mye gull at gullet ble mindre verdt i flere år.',
    },
    ...RIVALHENDELSER,
    ...SLEKTSHENDELSER,
    PESTEN,
];
/** Teksten, enten den er fast eller avhenger av hvem det gjelder. */
export const sagt = (x: string | ((h: Paagaar) => string), h: Paagaar) =>
    typeof x === 'string' ? x : x(h);

function farvannnavn(h: Paagaar) {
    return VERDENSFARVANN.find((w) => w.id === h.farvann)!.navn;
}
const etterId = new Map(HENDELSER.map((h) => [h.id, h]));
export const hendelse = (id: string) => etterId.get(id)!;

/** Regissørens valg: tilfeldig, men etter hva som passer, hva som har skjedd før, og hvordan eleven har det. */
export function nesteHendelse(g: Verden): Paagaar | null {
    const { v, s } = g;
    const nylig = v.vaert.slice(-7);
    const sisteOnde =
        v.vaert.slice(-2).every((id) => hendelse(id).slag === 'ond') && v.vaert.length > 1;
    // Dette kommer når tida er inne, og det viktigste først
    for (const id of ['arv', 'jubileum', 'pesten', 'nytt-hus', 'laeretid', 'bryllup']) {
        const d = hendelse(id);
        const hvor = d.sted(g);
        if (hvor) return { id, ...hvor, fra: s.tid, til: s.tid + d.aar * TALL.aar };
    }
    // Den som vil ha fred på havet, må få noen å jage
    if (
        v.ambisjon?.id === 'fredpahavet' &&
        !g.roverne &&
        !v.vaert.slice(-2).includes('sjorovere')
    ) {
        const d = hendelse('sjorovere');
        const sted = d.sted(g);
        if (sted) return { id: d.id, ...sted, fra: s.tid, til: s.tid + d.aar * TALL.aar };
    }
    const nesteAlt: { d: Hendelsesdef; vekt: number }[] = [];
    HENDELSER.forEach((d, i) => {
        if (nylig.includes(d.id)) return;
        if (d.dag && !(g.dag >= d.dag[0] && g.dag <= d.dag[1])) return;
        // Hver verden har sitt eget lynne: noen har mange stormer, andre mange fester
        let vekt = d.vekt * (0.35 + kast(v.fro, 5000 + i) * 1.6);
        if (d.slag === 'ond' && (sisteOnde || !v.vaert.length)) vekt = 0;
        if (d.slag === 'god' && s.mark < 100 * g.dyrere) vekt *= 1.8;
        if (vekt) nesteAlt.push({ d, vekt });
    });
    while (nesteAlt.length) {
        let n = g.tall() * nesteAlt.reduce((x, a) => x + a.vekt, 0);
        const i = Math.max(
            0,
            nesteAlt.findIndex((a) => (n -= a.vekt) <= 0)
        );
        const [{ d }] = nesteAlt.splice(i, 1);
        const sted = d.sted(g);
        if (!sted) continue;
        return { id: d.id, ...sted, fra: s.tid, til: s.tid + d.aar * TALL.aar };
    }
    return null;
}

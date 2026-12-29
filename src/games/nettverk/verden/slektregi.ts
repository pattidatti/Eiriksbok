// Hendelsene i slekta: bryllup, læretid og arv. De kommer når tida er inne, ikke tilfeldig.
import type { Hendelsesdef, Valg } from './regi';
import {
    alder,
    ansiktet,
    arvinger,
    etTrekk,
    forhold,
    giftSeg,
    nyPerson,
    taOver,
    trekk,
} from './slekt';
import type { Paagaar, Person } from './tilstand';

const p = (h: Paagaar, n: number): Person =>
    h.folk?.[n] ?? { navn: 'Anna', k: true, fodt: 0, fro: 1, lynne: 'lur' };
const hun = (x: Person) => (x.k ? 'hun' : 'han');
const Hun = (x: Person) => (x.k ? 'Hun' : 'Han');

const arv = (n: number): Valg => ({
    knapp: (h) => p(h, n).navn,
    ansikt: (g, h) => ansiktet(g, p(h, n)),
    hjelp: (g, h) => {
        const x = p(h, n);
        const t = trekk(x.lynne!);
        return `${forhold(g.v.slekt!, x)}, ${alder(g, x)} år. ${t.navn}: ${t.evne.toLowerCase()}`.replace(
            /^./,
            (b) => b.toUpperCase()
        );
    },
    gjor: (g, h) => {
        taOver(g, p(h, n));
        h.ansikt = ansiktet(g, p(h, n));
    },
    svar: (h) => {
        const x = p(h, n);
        return `${x.navn} henger nøklene i beltet og ser ut over kaia. Nå er det ${x.k ? 'hennes' : 'hans'} tur.`;
    },
});
const laer = (n: number): Valg => ({
    knapp: (h) => trekk(h.trekk?.[n] ?? 'lur').laerer,
    hjelp: (_, h) => {
        const t = trekk(h.trekk?.[n] ?? 'lur');
        return `Blir ${t.navn.toLowerCase()}. Som leder: ${t.evne.toLowerCase()}`;
    },
    gjor: (g, h) => {
        const barn = g.v.slekt!.barn.find((b) => b.navn === p(h, 0).navn);
        if (barn) barn.lynne = h.trekk![n];
    },
    svar: (h) =>
        `${p(h, 0).navn} pakker en liten kiste og drar av gårde. Om noen år er ${hun(p(h, 0))} klar til å hjelpe deg.`,
});

export const SLEKTSHENDELSER: Hendelsesdef[] = [
    {
        id: 'arv',
        tittel: 'Hvem tar over?',
        slag: 'valg',
        bilde: (h) => h.ansikt ?? 'krone',
        vekt: 0,
        aar: 0.1,
        sted: (g) => {
            const s = g.v.slekt!;
            return s.slutt ? { folk: arvinger(g), ansikt: ansiktet(g, s.leder) } : null;
        },
        tekst: (g) => {
            const { leder: l, slutt, fra } = g.v.slekt!;
            const aar = g.aar - fra;
            const lenge = `${Hun(l)} ledet handelshuset i ${aar > 1 ? `${aar} år` : 'kort tid'}.`;
            return slutt === 'gir'
                ? `${l.navn} er ${alder(g, l)} år og vil sitte i sola og se på skipene. ${lenge} Nå må noen andre ta nøklene.`
                : `${l.navn} døde stille i natt, ${alder(g, l)} år gammel. ${lenge} Klokkene ringer i hele byen, og flaggene på skipene henger på halv stang.`;
        },
        valg: [arv(0), arv(1), arv(2)],
        merke: 'Ny leder',
        logg: (g) => {
            const { leder, etternavn } = g.v.slekt!;
            return `${leder.navn} ${etternavn} tok over handelshuset.`;
        },
        fakta: 'Mange handelshus gikk i arv i flere generasjoner. Når en kjøpmann døde, kunne enken drive handelen videre.',
    },
    {
        id: 'bryllup',
        tittel: 'Skal det bli bryllup?',
        slag: 'god',
        bilde: (h) => h.ansikt ?? 'krone',
        vekt: 0,
        aar: 0.1,
        sted: (g) => {
            const s = g.v.slekt!;
            if (s.make || g.aar < s.fri || alder(g, s.leder) > 50) return null;
            const kvinne = !s.leder.k;
            const flink = nyPerson(g, 20 + Math.floor(g.tall() * 8), kvinne);
            flink.lynne = etTrekk(g, [s.leder.lynne]);
            const rik = nyPerson(g, 20 + Math.floor(g.tall() * 8), kvinne, [flink.navn]);
            return { folk: [flink, rik], ansikt: ansiktet(g, s.leder) };
        },
        tekst: (g, h) =>
            `${g.v.slekt!.leder.navn} er ${alder(g, g.v.slekt!.leder)} år, og hele byen spør når bryllupet blir. Både ${p(h, 0).navn} og ${p(h, 1).navn} vil gjerne. Barna deres kan ta over handelshuset en dag.`,
        valg: [
            {
                knapp: (h) => `Gift deg med ${p(h, 0).navn}`,
                ansikt: (g, h) => ansiktet(g, p(h, 0)),
                hjelp: (_, h) =>
                    `${trekk(p(h, 0).lynne!).navn}: ${trekk(p(h, 0).lynne!).evne.toLowerCase()}`,
                gjor: (g, h) => giftSeg(g, p(h, 0)),
                svar: (h) =>
                    `Det danses på torget til sola står opp. Neste morgen er ${p(h, 0).navn} alt i gang med å ordne på lageret.`,
            },
            {
                knapp: (h) => `Gift deg med ${p(h, 1).navn}`,
                ansikt: (g, h) => ansiktet(g, p(h, 1)),
                hjelp: (g) => `Fra en rik familie. Dere får ${g.valgpris(200)} mark i gave`,
                gjor: (g, h) => {
                    g.s.mark += g.valgpris(200);
                    giftSeg(g, p(h, 1));
                },
                svar: (h) =>
                    `${p(h, 1).navn} kommer med tre vogner fulle av gaver. Festen varer i fire dager.`,
            },
            {
                knapp: 'Ikke nå',
                hjelp: 'Du kan bli spurt igjen om noen år',
                gjor: (g) => {
                    g.v.slekt!.fri = g.aar + 5;
                },
                svar: 'Folk får prate så mye de vil. Det er nok å gjøre på kaia.',
            },
        ],
        merke: 'Bryllup',
        logg: (g) => {
            const s = g.v.slekt!;
            return s.make
                ? `${s.leder.navn} giftet seg med ${s.make.navn}.`
                : `${s.leder.navn} ville ikke gifte seg ennå.`;
        },
        fakta: 'I rike kjøpmannsfamilier var det ofte foreldrene som bestemte hvem barna skulle gifte seg med. Et bryllup kunne gi penger, venner og nye steder å handle.',
    },
    {
        id: 'laeretid',
        tittel: (h) => `Hva skal ${p(h, 0).navn} lære?`,
        slag: 'valg',
        bilde: (h) => h.ansikt ?? 'krone',
        vekt: 0,
        aar: 0.1,
        sted: (g) => {
            const barn = g.v.slekt!.barn.find((b) => !b.lynne && alder(g, b) >= 11);
            if (!barn) return null;
            const t: string[] = [];
            while (t.length < 3) t.push(etTrekk(g, t));
            return { folk: [{ ...barn }], trekk: t, ansikt: ansiktet(g, barn) };
        },
        tekst: (g, h) =>
            `${p(h, 0).navn} er ${alder(g, p(h, 0))} år og for stor til å leke på kaia hele dagen. ${Hun(p(h, 0))} skal i lære. Hva slags leder vil du ha en dag?`,
        valg: [laer(0), laer(1), laer(2)],
        merke: 'I lære',
        logg: (_, h) => `${p(h, 0).navn} dro for å gå i lære.`,
        fakta: 'Gutter som skulle bli hansakjøpmenn, ble sendt ut i lære når de var rundt tolv til femten år. Mange bodde i årevis på Bryggen i Bergen.',
    },
];
export const slektssteg = ['arv', 'laeretid', 'bryllup'] as const;

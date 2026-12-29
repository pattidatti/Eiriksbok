// Storbyene: byer med bydeler, mange tomter og store byggverk. Her står reglene og stedene, uten noe som tegner.
// Hvor noe står, betyr noe, og alle reglene kan ses på kartet: bryggeriet vil ha vann, smia er farlig for naboen,
// og et verksted går fortere vegg i vegg med det som lager varene det trenger.
// Lübeck har sin egen plan her. De andre byene har en oppskrift i storbyer.ts. Tegningen står i storbyTegn.ts.
import { BYPLAN, type P } from '../byPlan';
import storbyerJson from '../kart/storbyer.json';
import { BYGG, type Byggslag, type BySt } from '../sild';
import { DELTEGN, OPPSKRIFTER, type Verktekst } from './storbyer';

export type Bydel = 'havna' | 'torget' | 'handverk' | 'kirken' | 'markene';
export const BYDELER: Record<Bydel, string> = {
    havna: 'i havna',
    torget: 'på torget',
    handverk: 'hos håndverkerne',
    kirken: 'ved kirken',
    markene: 'utenfor muren',
};
export interface Tomt {
    p: P;
    del: Bydel;
    /** Ligger tomta så nær vannet at folk kan hente det rett fra elva? */
    vann?: true;
}

export type Verkslag = 'raadhus' | 'kran' | 'hospital' | 'kirke' | 'mur';
interface Verkdef {
    navn: string;
    /** Navnet på hvert trinn, og det trinnet gir. */
    trinn: { navn: string; gir: string; pris: number; aar: number }[];
    tekst: string;
    /** Hvor stor byen må være før arbeidet kan begynne. */
    fra: number;
    /** Hva det regnes som i ambisjonene. */
    som?: Byggslag;
}
/** De store byggverkene. De tar år å bygge, og blir stående for alltid. */
export const VERK: Record<Verkslag, Verkdef> = {
    raadhus: {
        navn: 'Rådhuset',
        fra: 1,
        som: 'raadhus',
        tekst: 'Her møtes kjøpmennene som styrer byen. Rådhuset i Lübeck står fortsatt ved torget.',
        trinn: [
            { navn: 'Rådssalen', gir: 'Folk betaler en fjerdedel mer', pris: 450, aar: 0.5 },
            { navn: 'Vinkjelleren', gir: 'Folk betaler enda litt mer', pris: 1100, aar: 0.8 },
        ],
    },
    kran: {
        navn: 'Havnekrana',
        fra: 1,
        tekst: 'Inne i krana går to menn i et stort hjul. Slik løfter de tunge tønner rett opp av skipet.',
        trinn: [
            { navn: 'Krana', gir: 'Skip laster 40 % fortere her', pris: 400, aar: 0.4 },
            { navn: 'To hjul', gir: 'Skip laster 65 % fortere her', pris: 1000, aar: 0.6 },
        ],
    },
    hospital: {
        navn: 'Hospitalet',
        fra: 1,
        tekst: 'Rike kjøpmenn ga penger til hospitalet, der gamle og syke fikk seng og mat. Det åpnet i 1286.',
        trinn: [
            { navn: 'Sykesalen', gir: 'Alle i byen arbeider 8 % fortere', pris: 500, aar: 0.6 },
            { navn: 'Kapellet', gir: 'Alle i byen arbeider 16 % fortere', pris: 1200, aar: 0.8 },
        ],
    },
    kirke: {
        navn: 'Mariakirken',
        fra: 2,
        som: 'katedral',
        tekst: 'Kjøpmennene ville ha den største kirken av alle. Tårnene er 125 meter høye og synes langt ute på havet.',
        trinn: [
            { navn: 'Koret', gir: 'Folk handler 10 % oftere her', pris: 900, aar: 1 },
            { navn: 'Kirkerommet', gir: 'Folk handler 20 % oftere her', pris: 2200, aar: 1.5 },
            { navn: 'De to tårnene', gir: 'Folk handler 30 % oftere her', pris: 5000, aar: 2 },
        ],
    },
    mur: {
        navn: 'Bymuren',
        fra: 2,
        tekst: 'Alle som kjører inn gjennom porten, må betale. Om natta er porten stengt.',
        trinn: [
            { navn: 'Pæler og voll', gir: '2 mark for hver vogn som kommer', pris: 600, aar: 0.7 },
            {
                navn: 'Mur av teglstein',
                gir: '4 mark for hver vogn som kommer',
                pris: 1600,
                aar: 1.2,
            },
            {
                navn: 'Den store porten',
                gir: '7 mark for hver vogn som kommer',
                pris: 3500,
                aar: 1,
            },
        ],
    },
};
export const VERKSLAG = Object.keys(VERK) as Verkslag[];
export interface VerkSt {
    trinn: number;
    /** Hvor langt det neste trinnet er kommet, fra 0 til 1. Mangler når ingen bygger. */
    del?: number;
    /** Sekunder til arbeiderne trenger ved igjen, og om de fikk noe sist. */
    ved?: number;
    tom?: true;
}

export interface Storby {
    tomter: Tomt[];
    /** Så mange tomter er åpne på hvert trinn byen har vokst. */
    aapner: [number, number, number, number];
    /** Det som åpner på hvert trinn, slik det sies til eleven. */
    nytt: [string, string, string];
    verk: Partial<Record<Verkslag, P>>;
    /** Byggverkene heter noe annet utenfor Lübeck, og har sin egen historie. */
    tekster: Partial<Record<Verkslag, Verktekst>>;
    /** Har byen en mur? */
    mur: boolean;
}
export const STORBYER: Record<string, Storby> = {
    lubeck: {
        // Rekkefølgen er den tomtene åpner i. De seks første må være der de er, for gamle lagringer bruker dem
        tomter: [
            { p: [800, 140], del: 'markene' },
            { p: [715, 500], del: 'handverk' },
            { p: [800, 950], del: 'havna', vann: true },
            { p: [680, 612], del: 'handverk' },
            { p: [745, 772], del: 'torget' },
            { p: [1035, 772], del: 'torget' },
            { p: [990, 950], del: 'havna', vann: true },
            { p: [1010, 112], del: 'markene' },
            { p: [530, 490], del: 'handverk' },
            { p: [505, 605], del: 'handverk' },
            { p: [1360, 940], del: 'havna', vann: true },
            { p: [1160, 772], del: 'torget' },
            { p: [1420, 128], del: 'markene' },
            { p: [1345, 598], del: 'kirken' },
            { p: [1475, 578], del: 'kirken' },
            { p: [1400, 758], del: 'kirken' },
            { p: [1572, 742], del: 'kirken', vann: true },
            { p: [170, 560], del: 'markene' },
        ],
        aapner: [4, 8, 13, 18],
        nytt: ['på torget', 'flere steder i havna', 'i gatene rundt kirken'],
        verk: {
            raadhus: [890, 676],
            kran: [1180, 1050],
            hospital: [1375, 432],
            kirke: [1125, 664],
            mur: [610, 335],
        },
        tekster: {},
        mur: true,
    },
};
const PLASSER = storbyerJson as unknown as Record<
    string,
    { tomter: [number, number, Bydel, 0 | 1][]; verk: Partial<Record<Verkslag, P>> }
>;
for (const [id, o] of Object.entries(OPPSKRIFTER)) {
    const { tomter, verk } = PLASSER[id];
    const mur = !!o.verk.mur;
    const dele = [...o.tomter.replace(/ /g, '')].map((t) => DELTEGN[t]);
    const nytt = [1, 2, 3].map((n) => {
        const nye = [...new Set(dele.slice(o.aapner[n - 1], o.aapner[n]))];
        const navn = nye.map((d) => bydelnavn(id, mur, d));
        return navn.length > 1
            ? `${navn.slice(0, -1).join(', ')} og ${navn[navn.length - 1]}`
            : navn[0];
    });
    STORBYER[id] = {
        tomter: tomter.map(([x, y, del, vann]) => ({
            p: [x, y],
            del,
            ...(vann ? { vann: true as const } : {}),
        })),
        aapner: o.aapner,
        nytt: nytt as [string, string, string],
        verk,
        tekster: o.verk,
        mur,
    };
}
/** Legger skip til i byen? I innlandet er det bare ei elv der. */
function harKai(by: string) {
    return !BYPLAN[by] || BYPLAN[by].kaier.length > 0;
}
function bydelnavn(by: string, mur: boolean, del: Bydel) {
    if (del === 'havna' && !harKai(by)) return 'ved elva';
    return del === 'markene' && !mur ? 'utenfor byen' : BYDELER[del];
}
export const bydel = (by: string, del: Bydel) => bydelnavn(by, STORBYER[by].mur, del);
/** Navnet midt i en setning. Kirker og andre egennavn beholder den store bokstaven. */
export const iSetning = (navn: string) =>
    /^(Rådhuset|Rådstua|Fogdehuset|Gildehallen|Helligåndshuset|Hospitalet|Domkirken|Den |By|Ringmuren|Borgmuren|Havnekrana|Vinkrana|Klokketårnet|Kornhallen|Klosterkirken|Moskeen|Rektorens|Skolen|Apoteket|Vippekrana|Ullkrana|Krana|Kaia)/.test(
        navn
    )
        ? navn[0].toLowerCase() + navn.slice(1)
        : navn;
/** Byggverket slik det heter og ser ut i denne byen. */
export function verkdef(by: string, slag: Verkslag): Verkdef {
    const v = VERK[slag];
    const t = STORBYER[by]?.tekster[slag];
    if (!t) return v;
    return {
        ...v,
        navn: t.navn,
        tekst: t.tekst,
        trinn: v.trinn.map((x, i) => ({ ...x, navn: t.trinn?.[i] ?? x.navn })),
    };
}

/** Bare åker, eng, skog og gruver får plass utenfor byen, og de får ikke plass noe annet sted. */
const UTE: Byggslag[] = [
    'hogst',
    'korngard',
    'sauegard',
    'linaker',
    'gruve',
    'kobbergruve',
    'solvgruve',
    'saltdam',
];
/** Bygg som bruker mye vann. */
const VANN: Byggslag[] = ['bryggeri', 'salteri', 'sagbruk', 'papirmolle'];
/** Bygg som må ligge ved vannet. */
const HAVN: Byggslag[] = ['fiske'];
/** Så nær må to tomter ligge for å være naboer, i byens enheter. */
const NABO = 178;

const naboer = new Map<string, number[][]>();
/** Tomtene som ligger vegg i vegg, for hver tomt i byen. */
export function naboene(by: string): number[][] {
    let n = naboer.get(by);
    if (!n) {
        const t = STORBYER[by].tomter;
        n = t.map((a, i) =>
            t.flatMap((b, j) =>
                i !== j && Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) < NABO ? [j] : []
            )
        );
        naboer.set(by, n);
    }
    return n;
}
export function passer(by: string, plass: number, slag: Byggslag) {
    const t = STORBYER[by].tomter[plass];
    if (!t) return false;
    return (t.del === 'markene') === UTE.includes(slag) && (!HAVN.includes(slag) || !!t.vann);
}
export const erUte = (slag: Byggslag) => UTE.includes(slag);

/** Det stedet gjør med bygget. */
export interface Grunn {
    id: 'vann' | 'nabo' | 'kai' | 'torg' | 'ild' | 'fare';
    tekst: string;
    god: boolean;
}
/** Alt som er godt eller dårlig med å ha dette bygget på denne tomta. */
export function grunner(b: BySt, plass: number, slag: Byggslag): Grunn[] {
    const tomt = STORBYER[b.id].tomter[plass];
    const ut: Grunn[] = [];
    if (tomt.vann && VANN.includes(slag))
        ut.push({ id: 'vann', tekst: 'Like ved vannet: 25 % fortere', god: true });
    const ved = naboene(b.id)[plass].flatMap((i) => b.tomter[i]?.slag ?? []);
    const hjelper = ved.find((x) => BYGG[x].ut && BYGG[slag].inn.includes(BYGG[x].ut!));
    if (hjelper)
        ut.push({
            id: 'nabo',
            tekst: `Ved ${ETTER[hjelper] ?? BYGG[hjelper].navn.toLowerCase()}: 20 % fortere`,
            god: true,
        });
    if (slag === 'lager' && tomt.del === 'havna' && harKai(b.id))
        ut.push({ id: 'kai', tekst: 'Ved kaia: skip laster fortere', god: true });
    if (slag === 'boder' && tomt.del === 'torget')
        ut.push({ id: 'torg', tekst: 'På torget: virker dobbelt så godt', god: true });
    if (slag === 'smie' && ved.some((x) => x !== 'smie'))
        ut.push({ id: 'ild', tekst: 'Kan sette fyr på naboen', god: false });
    if (slag !== 'smie' && ved.includes('smie'))
        ut.push({ id: 'fare', tekst: 'Ved siden av smia: kan ta fyr', god: false });
    return ut;
}
const ETTER: Partial<Record<Byggslag, string>> = {
    bokker: 'bøkkeren',
    bryggeri: 'bryggeriet',
    veveri: 'veveriet',
    salteri: 'salteriet',
    smie: 'smia',
    kobbergruve: 'kobbergruva',
    linaker: 'linåkeren',
    sauegard: 'sauegården',
    solvgruve: 'sølvgruva',
    gruve: 'gruva',
    hogst: 'skogen',
};
/** Så mye fortere bygget arbeider på grunn av stedet. */
export function stedfaktor(b: BySt, plass: number, slag: Byggslag) {
    let n = 1;
    for (const g of grunner(b, plass, slag))
        n *= g.id === 'vann' ? 1.25 : g.id === 'nabo' ? 1.2 : 1;
    return n;
}
/** Hvor god en tomt er for et bygg, til rådgiveren. */
export function tomtverdi(b: BySt, plass: number, slag: Byggslag) {
    let n = stedfaktor(b, plass, slag);
    for (const g of grunner(b, plass, slag))
        n +=
            g.id === 'ild' || g.id === 'fare' ? -0.15 : g.id === 'kai' || g.id === 'torg' ? 0.3 : 0;
    // De beste stedene holdes av til dem som trenger dem
    const t = STORBYER[b.id].tomter[plass];
    if (t.vann && ![...VANN, ...HAVN].includes(slag) && slag !== 'lager') n -= 0.05;
    if (t.del === 'torget' && slag !== 'boder') n -= 0.03;
    return n;
}
/** En smie som står ved siden av noe som kan brenne, og naboen det går ut over. */
export function brannfare(b: BySt): { smie: number; nabo: number } | null {
    if (!STORBYER[b.id]) return null;
    for (const [i, t] of b.tomter.entries()) {
        if (t?.slag !== 'smie') continue;
        const nabo = naboene(b.id)[i].find((j) => b.tomter[j] && b.tomter[j]!.slag !== 'smie');
        if (nabo !== undefined) return { smie: i, nabo };
    }
    return null;
}

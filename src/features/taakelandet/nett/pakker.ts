// Det som går mellom elevene og tjeneren. Hver pakke er en liste av korte beskjeder.

import type { Evneslag } from '../regler/aktiv';
import type { Formel } from '../regler/trolldom';
import { SLEKTENE, SLEKTER } from '../regler/slekter';
import type { Bunke } from '../regler/bytte';
import type { Budslag, Kasse } from '../regler/hallen';
import { LANDENE } from '../regler/kart';
import { ARTER, VERV, type Dyr, type Kryp, type Tilstand } from '../regler/kryp';
import type { Manus } from '../regler/manus';
import type { Spiller } from '../regler/spiller';
import type { Bygd, Hvem, Teig } from '../regler/teig';
import type { Krukke, Sekk, Tingen } from '../regler/ting';
import type { Handelsvare, Verden } from '../regler/verden';

/** Hva eleven driver med, som biter i et tall. */
export const FLAGG = {
    rull: 1,
    skjult: 2,
    nede: 4,
    slag: 8,
    luft: 16,
    klatre: 32,
    sveve: 64,
    svom: 128,
    /** Det vokser blomster i fotsporene. Bitene 8 til 10 er dyret eleven rir på. */
    blomster: 2048,
    /** Eleven er ved et bål eller hjemme. Der tør ikke de små monstrene seg inn. */
    lys: 4096,
};
/** Bitene 8 til 10: dyret eleven rir på. Resten av dyret ligger høyere, se `ridedyr.ts`. */
export const RIDBIT = 8;
/** Bitene 13 til 18: hvor kroppen er vendt, målt fra den veien eleven går. Null er rett fram, så de som har
 * en eldre utgave åpen, ser det de alltid har sett. */
const VENDBIT = 13;
export const VENDT = 63 << VENDBIT;
export const medVend = (flagg: number, v: number) =>
    (flagg & ~VENDT) | ((Math.round((v / (2 * Math.PI)) * 64) & 63) << VENDBIT);
/** Vinkelen fra -π til π. */
export const lesVend = (flagg: number) => {
    const n = (flagg >> VENDBIT) & 63;
    return ((n > 32 ? n - 64 : n) / 64) * 2 * Math.PI;
};
/** Så mange kan slå følge. */
export const FOLGE_MAKS = 8;
export type Tryllet = Formel | 'taupil';
export type Inn =
    /** `y` er bare med når du ikke står rett på bakken. */
    | ['p', x: number, z: number, r: number, fart: number, flagg: number, y?: number]
    | ['s', kombo: number, holder: number]
    | ['t', kryp: number, skade: number, fx: number, fz: number, dytt: number, evne?: Evneslag]
    | ['k', slag: Krukke, x: number, z: number, fx: number, fz: number]
    /** En formel eller en taupil, så de andre ser den, og så ilden og isen blir til. `y` er hvor høyt taket når. */
    | ['f', slag: Tryllet, x: number, z: number, fx: number, fz: number, y?: number]
    | ['rop', n: number]
    /** Noe eleven skrev i chatten. */
    | ['sa', tekst: string]
    | ['jakt', sted: number, styrke: number]
    | ['leir', sted: number, andel: number]
    | ['solgt', vare: Handelsvare, n: number]
    | ['lagre', s: Spiller]
    /** Før den første turen kan du velge navnet ditt. Tjeneren svarer med det navnet du har. */
    | ['navn', navn: string]
    | ['teig', x: number, z: number, navn: string]
    /** Flytt til en ledig tomt, med alt som er bygd. */
    | ['flytttomt', x: number, z: number]
    | ['bygg', l: Bygd[], klosser?: string]
    | ['hvem', h: Hvem, pris: number]
    | ['bruk', eier: number]
    | ['kasse']
    /** Her er monstrene mine, og hendelsen jeg er midt i. */
    | ['kryp', l: Kryp[], hendelse?: Manus]
    /** Noe begynner her. Tjeneren sjekker det og sier det videre til dem som er nær. */
    | ['scene', m: Manus]
    /** Eleven gjorde noe i en hendelse. */
    | ['valg', hendelse: number, valg: string]
    /** Eleven tente et bål. */
    | ['tent', x: number, z: number, s: number]
    /** Hva klokka er hos meg. `hopp` er 1 når eleven har sovet, eller natta falt på fort. */
    | ['tid', klokke: number, hopp: 0 | 1]
    | ['hule', fro: number]
    /** Jon ropte i Dalgrotta: flokken som kommer, og nivået ditt. */
    | ['jon', flokk: number, niva: number]
    | ['ut']
    /** Du åpnet en port i hula. */
    /** Med `foer` var den åpen fra før, og går opp uten bråk. */
    | ['port', id: number, foer?: 1]
    | ['spor', id: number]
    | ['ja', id: number]
    | ['forlat']
    /** Nei takk til den som spurte om å slå følge. */
    | ['neitakk', id: number]
    /** Så mye liv har jeg igjen, i prosent. Sendes bare i et følge. */
    | ['helse', prosent: number]
    | ['pvp', id: number, skade: number]
    | ['fall', x: number, z: number, innhold: Sekk]
    | ['ta', haug: number]
    /** Reis opp en som ligger nede ved siden av deg. */
    | ['opp', id: number]
    /** Du jaget de siste fra en gård alene. Var noen med deg før de falt, skal de få vite det. */
    | ['gard', nr: number]
    /** Du felte et tre. De som er nær, ser det falle. */
    | ['tre', x: number, z: number, vei: number]
    /** Noe stort går forbi leiren din om natta. Veien er x og z etter hverandre. */
    | ['stor', vei: number[]]
    /** Lag en kode, så eleven kan hente figuren sin på en annen maskin. Og: her er koden. */
    | ['flytt', nokkel: string]
    /** Slett figuren og tomta mi. Jeg vil begynne helt på nytt. */
    | ['forfra']
    /** Hvem er inne akkurat nå? */
    | ['inne']
    | ['flyttet', kode: string]
    /** Bytte: spør en elev, si nei takk, legg fram noe, og godta budet med dette nummeret. */
    | ['bytte', id: number]
    | ['byttneitakk', id: number]
    | ['bud', gir: Bunke[], penger: number]
    /** Rett før denne må eleven ha sendt seg selv med `lagre`, med det hen gir låst. */
    | ['godta', bud: number]
    | ['byttslutt']
    /** Hva ble det av byttet jeg har låst noe i? */
    | ['utfall', bud: number]
    /** Handelshallen: hva ligger ute? */
    | ['hall']
    /** Legg ut noe. `laas` er nummeret på det eleven har låst. Med `naa` skal ingenting bli liggende. */
    | ['hallbud', laas: number, slag: Budslag, t: Tingen, n: number, pris: number, naa: 0 | 1]
    | ['hallhent', laas: number]
    | ['hallslett', bud: number];
/** Et bud slik elevene ser det. `min` er 1 på dine egne. Ingen ser hvem som eier de andre. */
export type Vistbud = [id: number, slag: Budslag, t: Tingen, n: number, pris: number, min: 0 | 1];
/** Det en av dere legger fram, og om hen har godtatt. */
export type Budside = [gir: Bunke[], penger: number, ja: 0 | 1];
/** Det flere kan klare sammen. */
export type Bragd = 'kjempe' | 'troll' | 'gard';
export type Krypdata = [
    id: number,
    dyr: number,
    x: number,
    z: number,
    r: number,
    liv: number,
    maks: number,
    t: number,
    tid: number,
    flagg: number,
    styrke: number,
    stor: number,
    land: number,
    slag: number,
    fart: number,
    leir: number,
    /** Hendelsen den er med i, og hvilken av dem den er. */
    hendelse?: number,
    rolle?: number,
    /** Varianten i familien, pluss én. */
    slekt?: number,
];
export type Folkdata = [
    id: number,
    x: number,
    z: number,
    r: number,
    fart: number,
    flagg: number,
    y?: number,
];
/** En som er inne nå. `sted` er en landsdel, 'by', 'hule', eller tomt når ingen skal vite det. */
export type Innedata = [id: number, navn: string, utseende: number, sted: string];
/** En du går sammen med. `liv` er i prosent, og -1 når hen ikke har sagt det. */
export type Vennedata = [id: number, utseende: number, sted: string, liv: number];
/** Hvorfor det eleven skrev, ikke ble sendt. `fort`: for mye på en gang. `stum`: for mange stygge ord. */
export type Ikkesagt = 'tegn' | 'ord' | 'kontakt' | 'fort' | 'stum';
export type Ut =
    | [
          'hei',
          id: number,
          s: Spiller | null,
          w: Verden,
          teig: Teig | null,
          folge: [number, string][],
      ]
    | ['verden', w: Verden]
    /** Andre elever i nærheten: hvem de er, hvor de er, og hvem som er borte. */
    /** `paa` er det eleven har på fra samlingen, og `rang` er tallet fra regler/rang.ts. De er bare med når det er
     * noe å vise. Et eldre spill leser ikke lenger enn det kjenner. */
    | [
          'hvem',
          id: number,
          navn: string,
          utseende: number,
          utstyr: Spiller['utstyr'],
          paa?: number,
          rang?: number,
      ]
    | ['folk', l: Folkdata[]]
    | ['borte', id: number]
    | ['naer', ja: 0 | 1]
    /** Tjeneren tar over monstrene, eller gir dem tilbake. `sted` teller hvor mange ganger du har gått inn og ut av huler. */
    | ['styrer', ja: 0 | 1, sted: number, l?: Kryp[], hendelser?: Manus[]]
    /** En hendelse i nærheten: ny, eller hvor langt den er kommet. */
    | ['scene', m: Manus]
    /** Den hendelsen ble det ikke noe av. */
    | ['ikkescene', hendelse: number]
    | ['valg', hendelse: number, valg: string]
    /** Klokka hos en i nærheten, så det er natt hos alle på likt. */
    | ['tid', id: number, klokke: number, hopp: 0 | 1]
    /** Hva tjeneren har på klokka, i millisekunder. De store går etter den. */
    | ['ur', ms: number]
    /** Et bål noen har tent, og hvor mange sekunder det brenner til. */
    | ['tent', x: number, z: number, s: number, sek: number]
    | ['k', l: Krypdata[]]
    | ['h', slag: string, kryp: number, delaktig: 0 | 1]
    /** Dere klarte noe sammen: hva det var, hvem som var med, og hvem av dem som trengte det. For en gård er
     * `nr` plassen i lista over gårdene. */
    | ['sammen', hva: Bragd, nr: number, med: string[], trengte: string[]]
    /** En port i hula er åpen. */
    /** Med `foer` var den åpen fra før, og går opp uten bråk. */
    | ['port', id: number, foer?: 1]
    /** Noen reiste deg opp. */
    | ['opp', fra: number]
    | ['tre', fra: number, x: number, z: number, vei: number]
    | ['stor', fra: number, vei: number[]]
    | ['au', fra: number, skade: number, x: number, z: number, kast: number]
    | ['s', id: number, kombo: number, holder: number]
    | ['kast', id: number, slag: Krukke, x: number, z: number, fx: number, fz: number]
    | ['f', id: number, slag: Tryllet, x: number, z: number, fx: number, fz: number, y: number]
    | ['rop', id: number, n: number]
    /** Chatten er på. Kommer ikke denne, er den av. */
    | ['chat']
    /** Noen i nærheten skrev noe. */
    | ['sa', id: number, tekst: string]
    /** Det du skrev, er sendt, og så mange var nær nok til å se det. */
    | ['sagt', tekst: string, hort: number]
    | ['ikkesagt', hvorfor: Ikkesagt]
    | ['teig', t: Teig]
    /** Eieren begynte på nytt, så teigen er borte. */
    | ['teigborte', eier: number]
    /** Grendene det ikke er en eneste ledig tomt i. */
    | ['fulle', grender: string[]]
    | ['kasse', n: number]
    | ['nei', hvorfor: string]
    | ['spor', id: number, navn: string]
    | ['folge', l: [number, string][]]
    /** Hvordan det står til med de andre i følget. Et eldre spill hopper over den. */
    | ['flokk', l: Vennedata[]]
    /** Den du spurte, sa nei takk. */
    | ['neitakk', id: number, navn: string]
    | ['haug', id: number, x: number, z: number, innhold?: Sekk]
    | ['haugborte', id: number]
    | ['gi', innhold: Sekk]
    | ['beholdt', innhold: Sekk]
    | ['kode', kode: string]
    | ['navn', navn: string]
    /** Figuren er slettet, og du kan laste siden på nytt. */
    | ['forfra']
    | ['inne', l: Innedata[]]
    /** Hvor mange som er inne, og navnet på den som nettopp kom. */
    | ['antall', n: number, kom?: string]
    | ['nokkel', nokkel: string]
    /** Hvor lenge du bør vente mellom pakkene. Høyere når dagen er travel. */
    | ['takt', sek: number]
    | ['byttspor', id: number, navn: string]
    | ['handel', bud: number, med: number, navn: string, mitt: Budside, ditt: Budside]
    | ['handelslutt', hvorfor: string]
    /** Byttet er gjort. */
    | ['byttet', bud: number, faar: Bunke[], penger: number]
    /** Det budet blir det aldri noe av. */
    | ['byttnei', bud: number]
    | ['hall', bud: Vistbud[], kasse: Kasse]
    /** Noen handlet med budet ditt. Det du fikk, ligger i kassa. */
    | ['hallsolgt', slag: Budslag, t: Tingen, n: number, kobber: number]
    /** Du har noe å hente i kassa. */
    | ['hallkasse']
    | ['hviler'];

const DYR = Object.keys(ARTER) as Dyr[],
    TILSTAND: Tilstand[] = [
        'ro',
        'jag',
        'varsel',
        'slag',
        'pust',
        'aate',
        'spis',
        'nede',
        'let',
        'hjem',
        'dod',
    ];
/** Det en eldre nettside skal vise i stedet. */
const ELDRE: Partial<Record<Dyr, Dyr>> = {
    gloso: 'ulv',
    draug: 'tusse',
    // Disse er alltid en variant, og den nye siden leser dyret ut av den.
    ork: 'tusse',
    gast: 'tusse',
    orm: 'ulv',
    stein: 'troll',
};
const R = Math.round;
export const pakkKryp = (k: Kryp): Krypdata => [
    k.id,
    // Eldre nettsider kjenner ikke de nye. De ser en ulv eller en tusse, og resten står i flagget.
    DYR.indexOf(ELDRE[k.dyr] ?? k.dyr),
    R(k.x * 20),
    R(k.z * 20),
    R(k.r * 50),
    k.liv,
    k.maks,
    TILSTAND.indexOf(k.t),
    R(k.tid * 100),
    (k.brenner > 0 ? 1 : 0) |
        (k.olje > 0 ? 2 : 0) |
        (k.kald > 0 ? 4 : 0) |
        (k.truffet > 0 ? 8 : 0) |
        (k.sover ? 16 : 0) |
        // Eldre nettsider ser bare et vanlig monster.
        vervbit(k.verv ? VERV.indexOf(k.verv) + 1 : 0) |
        // Bit 5 til 7 og bit 9 er vervet.
        (k.konge ? 256 : 0) |
        (k.tvist ? 1024 : 0) |
        (k.dyr === 'gloso' || k.dyr === 'draug' ? 2048 : 0),
    R(k.styrke * 100),
    R((k.stor ?? 0) * 100),
    k.land ? LANDENE.indexOf(k.land) : -1,
    k.slag,
    R(k.fart * 50),
    k.bo?.[0] === 'L' ? +k.bo.slice(1) : 0,
    ...(k.slekt
        ? ([...(k.rolle ?? [0, 0]), SLEKTENE.indexOf(k.slekt) + 1] as const)
        : (k.rolle ?? [])),
];
/** Nummeret på vervet i flagget. De tre første bitene lå der før kongen fikk sin, så den fjerde står for seg selv. */
const vervbit = (n: number) => ((n & 7) << 5) | ((n & 8) << 6);
export const vervI = (flagg: number) => ((flagg >> 5) & 7) | ((flagg >> 6) & 8);
/** Retter et monster etter det tjeneren sier. Plassen jevnes ut av den som tegner. */
export const pakkUt = (d: Krypdata, k: Kryp) => {
    k.id = d[0];
    k.dyr = DYR[d[1]];
    if (d[9] & 2048) k.dyr = k.dyr === 'ulv' ? 'gloso' : 'draug';
    k.slekt = SLEKTENE[(d[18] ?? 0) - 1];
    if (k.slekt) k.dyr = SLEKTER[k.slekt].dyr;
    k.r = d[4] / 50;
    k.liv = d[5];
    k.maks = d[6];
    k.t = TILSTAND[d[7]];
    k.tid = d[8] / 100;
    k.brenner = d[9] & 1 ? Math.max(k.brenner, 0.5) : 0;
    k.olje = d[9] & 2 ? 1 : 0;
    k.kald = d[9] & 4 ? 1 : 0;
    if (d[9] & 8) k.truffet = Math.max(k.truffet, 0.1);
    k.sover = !!(d[9] & 16);
    k.verv = VERV[vervI(d[9]) - 1];
    k.konge = d[9] & 256 ? true : undefined;
    k.tvist = d[9] & 1024 ? true : undefined;
    k.styrke = d[10] / 100;
    k.stor = d[11] ? d[11] / 100 : undefined;
    k.land = d[12] < 0 ? undefined : LANDENE[d[12]];
    k.slag = d[13];
    k.fart = d[14] / 50;
    k.bo = d[15] ? `L${d[15]}` : undefined;
    k.rolle = d[16] ? [d[16], d[17] ?? 0] : undefined;
    return { x: d[2] / 20, z: d[3] / 20 };
};

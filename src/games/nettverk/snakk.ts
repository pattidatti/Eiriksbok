// Det folk sier når eleven trykker på dem i gatene, og det mannskapet sier om bord. Først kommer det som gjelder nå
// (hva byen mangler, været, lasta), og så småprat. Kjennemerket i hver by har en sann historie.
// Boblene er små, så hver replikk er høyst to korte setninger.
import { type Rute, type Farkost, type Sild, SILDVARER, type SildVare, VARENAVN } from './sild';

interface Bysnakk {
    /** Kirken, borgen eller husrekka byen er kjent for. */
    merke: string;
    folk: string[];
}

export const BYSNAKK: Record<string, Bysnakk> = {
    lubeck: {
        merke: 'Mariakirken. Kjøpmennene betalte for den, og den skulle være større enn kirka til biskopen.',
        folk: [
            'Mursteinen lager vi av leire. Det finnes nesten ikke stein her.',
            'Jeg skal se på skipene. Kanskje far er med i dag!',
            'Brenner det i ett hus, kan hele gata gå med. Derfor bygger vi i stein nå.',
            'Alle veier går til Lübeck. Det sier i hvert fall vi som bor her.',
        ],
    },
    hamburg: {
        merke: 'Lagerhuset. Varer fra Østersjøen kjøres hit over land, og så drar de videre ut på Nordsjøen.',
        folk: [
            'Vi brygger så mye øl at halve Nordsjøen drikker det.',
            'Vognene fra Lübeck kommer hver dag. Hører du hjulene?',
            'Elva tar deg helt ut til havet, men det tar en dag eller to.',
        ],
    },
    luneburg: {
        merke: 'Saltet kommer fra vann dypt nede i jorda. Det er mye saltere enn havet.',
        folk: [
            'Vi koker saltvann dag og natt. Jeg har ikke vært kald på flere år.',
            'Skogen blir mindre og mindre. Alt går til bålene under pannene.',
            'Salt er hvitt gull, sier folk. Jeg synes det svir mest.',
        ],
    },
    skanor: {
        merke: 'Borgen passer på sildemarkedet. Her må alle betale skatt av silda si.',
        folk: [
            'Om høsten er det så mye sild at du kan øse den opp med hendene. Nesten!',
            'Jeg renser sild fra morgen til kveld. Lukta? Hvilken lukt?',
            'Om vinteren er det helt tomt her. Bare teltstengene står igjen.',
        ],
    },
    danzig: {
        merke: 'Mariakirken i Danzig. De begynte å bygge i 1343 og ble ferdige over 150 år senere.',
        folk: [
            'Kornet kommer nedover elva på flåter. De er så lange at de knapt kan svinge.',
            'Uten kornet vårt blir det lite brød i Bergen.',
            'Jeg fant en bit rav på stranda i dag. Se, det er en flue inni!',
        ],
    },
    visby: {
        merke: 'Ringmuren er over tre kilometer lang. Den skulle holde både fiender og bønder ute.',
        folk: [
            'Vi har over ti kirker her. Du hører klokkene langt ut på havet.',
            'Før stoppet alle skip her på vei til Novgorod. Nå seiler mange rett forbi.',
            'Bestefar gravde ned en krukke med sølvmynter. Han husker ikke hvor.',
        ],
    },
    stockholm: {
        merke: 'Borgen på holmen. Den passer på vannet rundt, så ingen kommer forbi uten lov.',
        folk: [
            'Når isen legger seg, går vi på skøyter av bein.',
            'Mange her snakker tysk. Det er hansaen, det.',
            'Jernet kommer på sleder over snøen. Det er lettere enn på hjul.',
        ],
    },
    bergen: {
        merke: 'Bryggen. Her bodde tyske kjøpmenn tett i tett. Husene brant mange ganger, og ble bygd opp igjen like.',
        folk: [
            'Regner det? Nei, dette er bare litt dis.',
            'Vi får ikke lov til å ha ild i trehusene. Det er kaldt, men ingen vil brenne.',
            'Fisken fra Nordland henger ute til den er hard som ved. Så holder den i årevis.',
            'De nye guttene på Bryggen får en tøff velkomst. Jeg har fortsatt vondt.',
        ],
    },
    brugge: {
        merke: 'Klokketårnet. Når klokka ringer, vet alle når de skal begynne på jobb, og når portene lukkes.',
        folk: [
            'Her kan du kjøpe alt. Pepper, silke, til og med en ape!',
            'Vi vever ull fra England. Så selger vi den tilbake til dem.',
            'Familien Beurse har et vertshus der kjøpmenn møtes. Derfra kommer ordet børs.',
        ],
    },
    london: {
        merke: 'Tower. Vilhelm Erobreren begynte på den for nesten 300 år siden. Der har kongen pengene, våpnene og fangene sine.',
        folk: [
            'De tyske kjøpmennene har sin egen gård ved elva, med mur rundt.',
            'Sauer, sauer, sauer. Det er flere av dem enn av oss.',
            'Broa over Themsen har hus på begge sider. Du ser nesten ikke vannet.',
        ],
    },
    stralsund: {
        merke: 'Nikolaikirken. Skipsfolk ber til Nikolai, for han skal passe på dem på havet.',
        folk: [
            'Vi har vann på alle kanter. Det er vanskelig å ta denne byen.',
            'Kongen av Danmark? Han må komme hit om han vil ha fred!',
            'På verftet slår de klinknagler fra soloppgang. Jeg trenger ingen hane.',
        ],
    },
    novgorod: {
        merke: 'Sofiakirken. Den er over 300 år gammel og har kupler i stedet for spir.',
        folk: [
            'Vi skriver brev på bjørkebark. En gutt her tegnet seg selv som ridder midt i leksene.',
            'Gatene er lagt med tømmerstokker, ellers ville vi stått i gjørme til knærne.',
            'Når det er noe viktig, ringer klokka, og alle møtes og krangler til vi er enige.',
        ],
    },
};

/** Byene som bare finnes i den åpne verdenen. */
Object.assign(BYSNAKK, {
    riga: {
        merke: 'Petrikirken. Spiret er av tre og har brent ned og blitt bygd opp igjen flere ganger.',
        folk: [
            'Tømmeret kommer nedover elva på store flåter. Mannen på den bakerste sover nok.',
            'Om sommeren er linåkrene blå som himmelen.',
            'Byen ble bygd av en biskop og soldatene hans i 1201. Nå er det kjøpmennene som bestemmer.',
        ],
    },
    reval: {
        merke: 'I dag heter byen Tallinn. Muren har tårn på rekke og rad, og mange av dem står der ennå.',
        folk: [
            'Alle skip til Novgorod stopper her. Vi hører nytt fra hele verden.',
            'Salt er dyrt her. Vi selger det videre til bøndene, med litt ekstra på.',
            'Danskene bygde borgen på høyden. Nå er det mest tysk du hører i gatene.',
        ],
    },
    oslo: {
        merke: 'Akershus. Kong Håkon den femte fikk borgen bygd rundt år 1300, og ingen har klart å ta den med makt.',
        folk: [
            'Vi har skog så langt du ser. Alle vil ha tømmer nå.',
            'Fjorden er lang. Du ser byen lenge før du er framme.',
            'Kong Håkon er borte, men folk sier fortsatt at det var han som gjorde Oslo viktig.',
        ],
    },
    trondheim: {
        merke: 'Nidarosdomen. Hellige Olav ligger gravlagt her, og folk går i ukevis for å komme hit.',
        folk: [
            'Jeg har gått helt fra Uppsala for å se graven til Olav. Skoene mine er ødelagt.',
            'Om sommeren er det lyst hele natta. Om vinteren er det motsatt.',
            'Fisken fra nord kommer hit først. Så drar den videre til Bergen.',
        ],
    },
    kobenhavn: {
        merke: 'Borgen til biskop Absalon. Han bygde den i 1167 for å passe på havna mot sjørøvere.',
        folk: [
            'Navnet betyr havna til kjøpmennene. Så du er på rett sted!',
            'Alle skip gjennom sundet må forbi oss. Det liker kongen godt.',
            'Hansaen har brent ned borgen før. Vi snakker ikke så mye om det.',
        ],
    },
    boston: {
        merke: 'Kirken til den hellige Botolf. Folk begynte å bygge den i 1309, og den er en av de største i England.',
        folk: [
            'Halvparten av all ulla i England har gått ut herfra, sier folk.',
            'Her er det så flatt at du ser kua di i to dager etter at den har stukket av.',
            'Elva er full av gjørme. Skipene må vente på flo sjø for å komme opp hit.',
        ],
    },
    koln: {
        merke: 'Domkirken. De begynte i 1248 og ble ikke ferdige før i 1880. Krana sto på tårnet i over 400 år.',
        folk: [
            'Vinen kommer nedover Rhinen i store tønner. Vi smaker på alle, for sikkerhets skyld.',
            'Folk kommer langveisfra for å se kisten med de hellige tre konger.',
            'Dette er den største byen i det tyske riket. Muren er over sju kilometer lang.',
        ],
    },
} satisfies Record<string, Bysnakk>);

const velg = <T>(liste: T[], n: number) => liste[n % liste.length];

/** Det personen sier. `n` teller trykkene, så det alltid kommer noe nytt. */
export function gatesnakk(g: Sild, by: string, n: number): string {
    const b = g.s.byer[by];
    const naa: string[] = [];
    const trenger = g.behovNaa(by).find((x) => x.antall < x.maal);
    if (trenger)
        naa.push(`Vi trenger ${VARENAVN[trenger.vare]}. Da kan det komme flere folk til byen.`);
    else if (g.klar(by)) naa.push('Nå har vi det vi trenger. La byen vokse!');
    const mangler = b.tomter
        .find((t) => t && t.del === null && t.mangler.some((v) => g.kanLages(v)))
        ?.mangler.find((v) => g.kanLages(v));
    if (mangler) naa.push(`Vi har ikke mer ${VARENAVN[mangler]}, så arbeidet står stille.`);
    if (g.stengt) naa.push('Brr! Fryser havet til, kommer det ingen skip før våren.');
    else if (g.storm) naa.push('For et vær! Jeg er glad jeg ikke er på sjøen i dag.');
    else if (g.dag < 0.14) naa.push('Det er kaldt, men dagene blir lengre nå.');
    // Annenhver gang noe som gjelder nå, annenhver gang småprat
    const prat = BYSNAKK[by].folk;
    return naa.length && n % 2 === 0 ? velg(naa, n >> 1) : velg(prat, n >> (naa.length ? 1 : 0));
}

const LAST: Partial<Record<SildVare, string>> = {
    ved: 'Tømmer er tungt, men det synker i hvert fall ikke.',
    salt: 'Hold saltet tørt! Blir det vått, renner pengene ut i havet.',
    sild: 'Fersk sild har dårlig tid. Vi også!',
    saltsild: 'Silda ligger pent i tønnene. Nå holder den i månedsvis.',
    korn: 'Kornet må ligge tørt og ha luft. Ellers begynner det å mugne.',
    ol: 'Ingen rører ølet før vi er framme. Det gjelder deg også, Hans!',
    jern: 'Jernet ligger nederst. Da ligger vi stødigere i bølgene.',
    torrfisk: 'Tørrfisk er lett og holder seg i årevis. Den beste lasta som finnes.',
    ull: 'Jeg sov på ullsekkene i natt. Så godt har jeg aldri sovet om bord.',
    klede: 'Dette stoffet er dyrere enn hele meg. Ikke søl!',
    pels: 'Tusenvis av ekornskinn. Alle rike folk vil ha det i kåpa si.',
    voks: 'Voksen blir til lys i kirkene. Hele skipet lukter honning.',
    redskap: 'Økser og ploger. Bøndene står nok og venter på dem.',
    tommer: 'Plankene ligger på dekk. De skal bli hus et sted der det ikke finnes skog.',
    lin: 'Av lin blir det seil og skjorter. Kanskje blir det seilet til dette skipet.',
    vin: 'Vin fra Rhinen. Den tåler ikke at det rister, så vi seiler pent.',
    tonner: 'Tomme tønner tar like stor plass som fulle. Tenk på det!',
};
const TIL_SJOS = [
    'Vi kjenner bunnen med et lodd i ei snor. Da vet vi hvor grunt det er.',
    'Jeg har hørt om kompass, men jeg stoler mest på nesa mi.',
    'Vi holder oss nær land, så vi ser kirketårnene.',
    'Frisk vind og klar himmel. Dette er livet!',
    'Et eneste seil og mange tønner. Kogga er ikke rask, men hun rommer mye.',
];
const PAA_VEIEN = [
    'Hesten vet veien. Jeg bare sitter her.',
    'Nytt hull i veien siden sist. Stakkars hjulene mine.',
    'Vi kjører flere sammen. Det er tryggere mot røvere.',
    'Et skip tar mye mer enn meg, men det kommer seg ikke over land.',
];

/** Det mannskapet sier mens eleven er med på turen. */
export function mannskap(g: Sild, r: Rute, f: Farkost, n: number): string {
    const naa: string[] = [];
    const last = SILDVARER.filter((v) => f.last[v]);
    if (r.slag === 'sjo') {
        if (g.storm) naa.push('Hold dere fast! I dette været må vi ta det rolig.');
        if (g.farlig(r).length && !r.vakt)
            naa.push('Jeg så et svart seil i går. Vi burde hatt et vaktskip med oss.');
        if (r.vakt) naa.push('Vaktskipet seiler samme vei. Da sover jeg bedre.');
        if (g.stengt && !g.frosset(r)) naa.push('Det er is på tauene i dag. Ha på deg votter!');
    }
    if (last.length) naa.push(LAST[last[0]] ?? 'Full fart framover!');
    else naa.push('Vi har ingenting om bord. Hva skal de kjøpe når vi kommer fram?');
    const prat = r.slag === 'sjo' ? TIL_SJOS : PAA_VEIEN;
    return n % 2 ? velg(prat, (n >> 1) + f.id) : velg(naa, n >> 1);
}

const SKIP = [
    'Havfruen',
    'Sankt Nikolai',
    'Den hvite svanen',
    'Maria',
    'Ørnen',
    'Sankt Jakob',
    'Den brokete kua',
    'Løven',
    'Sankt Kristoffer',
    'Måken',
    'Den glade enka',
    'Sankt Olav',
    'Gullfisken',
    'Bjørnen',
];
const HESTER = ['Blakken', 'Grå', 'Stjerna', 'Lotte', 'Bruna', 'Svarten', 'Mira', 'Gubben'];
/** Hvert skip og hver hest har et navn som aldri endrer seg. */
export const farkostnavn = (r: Rute, f: Farkost) =>
    r.slag === 'sjo' ? velg(SKIP, f.id * 5) : `Vogna til ${velg(HESTER, f.id * 3)}`;

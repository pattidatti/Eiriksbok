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
    frankfurt: {
        merke: 'Domkirken. Her velger sju mektige menn hvem som skal bli den neste kongen i Tyskland.',
        folk: [
            'Under messen er det ikke en ledig seng i hele byen.',
            'Broa over elva er av stein. Alle vogner fra sør må over den.',
            'Jeg veksler penger. Du aner ikke hvor mange slags mynter som finnes!',
        ],
    },
    nurnberg: {
        merke: 'Keiserborgen. Når keiseren kommer på besøk, må hele byen vaske gatene.',
        folk: [
            'Hører du hamrene? Slik låter det fra morgen til kveld her.',
            'Honning og krydder i kaka. Det er hemmeligheten vår.',
            'Rustningen skal passe som en skjorte. Jeg måler alltid to ganger.',
        ],
    },
    praha: {
        merke: 'Borgen på høyden. Den er blant de største i verden, med kirke, slott og gater inni.',
        folk: [
            'Sønnen min skal gå på universitetet. Han kan alt lese!',
            'Sølvet fra gruvene blir til mynter. Alle vil ha dem.',
            'Når elva går høyt om våren, holder jeg pusten til broa har klart det.',
        ],
    },
    krakow: {
        merke: 'Wawel, der kongene bor. Under borgen er det ei hule. Folk sier at det bodde en drage der.',
        folk: [
            'Hør! Trompeten i tårnet. Den stopper alltid midt i.',
            'Kobberet kommer fra fjellene i sør, på tunge vogner.',
            'Dragen? Han sprakk etter å ha drukket halve elva. Sier bestemor.',
        ],
    },
    rouen: {
        merke: 'Katedralen. Folk har bygd på den i 200 år, og den er ikke ferdig ennå.',
        folk: [
            'Blåfargen får vi av blader. De lukter fryktelig når de råtner.',
            'Tidevannet tar skipene med seg opp elva. Vi slipper nesten å ro.',
            'Klokka ringer. Nå må alle slokke ilden og gå hjem.',
        ],
    },
    bordeaux: {
        merke: 'Byporten ved elva. Innenfor ligger kjeller etter kjeller med vintønner.',
        folk: [
            'Den nye vinen er best. Etter et år smaker den eddik.',
            'Kongen vår bor i England. Vi har aldri sett ham.',
            'Druene må plukkes før regnet kommer. Alle må hjelpe til!',
        ],
    },
    lisboa: {
        merke: 'Borgen til St. Georg. Fra murene kan du se skipene lenge før de er framme.',
        folk: [
            'Bak havet der ute er det ingenting. Tror vi.',
            'Tørrfisk fra nord! Mor kan lage den på hundre måter.',
            'Bakkene her er så bratte at eselet mitt sukker.',
        ],
    },
    sevilla: {
        merke: 'Tårnet La Giralda. Det er ingen trapp inni, bare en bakke. Slik kunne de ri helt til toppen.',
        folk: [
            'Om sommeren sover vi midt på dagen. Da er det for varmt til å tenke.',
            'Appelsinene i gata er sure. Bare nykommere spiser dem.',
            'Vi koker såpe av olivenolje. Kjenn så glatt!',
        ],
    },
    barcelona: {
        merke: 'Santa Maria del Mar. Havnearbeiderne bygger kirken selv, med steiner de har båret på ryggen.',
        folk: [
            'Papir er mye billigere enn skinn. Nå skriver alle kjøpmenn i bøker.',
            'Vi har egne lover for havet. De gjelder på hele Middelhavet.',
            'Jeg bar to steiner til kirken i går. Ryggen min vet det.',
        ],
    },
    marseille: {
        merke: 'Klosteret St. Viktor. Det ligner en borg, for munkene var redde for sjørøvere.',
        folk: [
            'Når mistralen blåser, må du holde på hatten i tre dager.',
            'Paven bor i Avignon nå. Han spiser mer fisk enn vi klarer å fange!',
            'Byen er så gammel at ingen husker hvem som bygde den første kaia.',
        ],
    },
    genova: {
        merke: 'Fyrtårnet La Lanterna. Når det lyser fra toppen, finner skipene hjem i mørket.',
        folk: [
            'Her er det så trangt at vi bygger husene oppover i stedet.',
            'Vi og Venezia er ikke akkurat venner. Ikke nevn dem.',
            'Bestefar seilte helt til Svartehavet. Han kom hjem med et teppe og et arr.',
        ],
    },
    firenze: {
        merke: 'Palasset med det høye tårnet. Der bor de ni som styrer byen. De bytter annenhver måned.',
        folk: [
            'Vi teller penger for konger og paver. Pass på fingrene!',
            'Slakterne holder til på broa. Alt avfall går rett i elva. Æsj!',
            'Har du hørt om Dante? Han skrev en hel bok om helvete.',
        ],
    },
    venezia: {
        merke: 'Markuskirken. Hestene av bronse over døra tok de med seg fra Konstantinopel.',
        folk: [
            'Ingen hester her. Vi ror til alt, også til bryllup.',
            'Glassblåserne får ikke flytte. De kan for mange hemmeligheter.',
            'Når vannet stiger, står torget under vann. Da går vi på planker.',
        ],
    },
    ragusa: {
        merke: 'Borgen ved porten. Den passer på både land og hav.',
        folk: [
            'Vi er venner med alle. Det er tryggest når du er liten.',
            'Vannet er så klart at du ser ankeret på bunnen.',
            'Muren? Den er tykkere enn huset mitt er langt.',
        ],
    },
    konstantinopel: {
        merke: 'Hagia Sofia. Kuppelen er så stor at folk trodde den hang i en kjede fra himmelen.',
        folk: [
            'Her møtes to verdensdeler. Du kan ro fra Europa til Asia før frokost.',
            'Silken vår er så lett at du ikke merker at du har den på.',
            'Byen var større før. Nå gror det korn mellom de gamle palassene.',
        ],
    },
    aleksandria: {
        merke: 'Fyret på Faros. Det var et av verdens sju underverker, men jordskjelv har ødelagt det.',
        folk: [
            'Pepperen har reist lenger enn du noen gang kommer til å gjøre.',
            'Kremmerne fra Venezia bor i egne hus. De er høflige, men pruter lenge.',
            'Vannet i kanalen kommer fra Nilen. Uten den blir vi tørste.',
        ],
    },
    tunis: {
        merke: 'Den store moskeen. Rundt den ligger boder i lange rader, og hver gate selger én ting.',
        folk: [
            'Følg lukta! Parfyme først, så lær, så krydder.',
            'Kamelen min er sur, men hun finner alltid vannet.',
            'Vi hilser på dem som kommer for å handle. Hæren til kongen var ikke like velkommen.',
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
    vin: 'Vinen tåler ikke at det rister, så vi seiler pent.',
    kobber: 'Kobber fra fjellene. Det blir til gryter, klokker og kanoner.',
    solv: 'Sølv om bord! Ikke si det til noen når vi er i havn.',
    vaapen: 'Sverd og hjelmer. Jeg håper de blir hengende på veggen.',
    olje: 'Olivenolje i krukker. Den går til mat, lamper og såpe.',
    silke: 'Silken er lagt i tørre kister. Den er verdt mer enn hele skipet.',
    krydder: 'Det lukter pepper av hele skipet. Jeg nyser hele natta!',
    glass: 'Glasset er pakket i høy. Seil forsiktig, er du snill!',
    papir: 'Papir er lett, men blir det vått, er alt ødelagt.',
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

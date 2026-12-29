// Folkene eleven møter i byene: én i hver by, kongens mann og en sjørøver. De sender brev med en bestilling eller
// et vanskelig valg. Den som får hjelp, blir en venn, og folk i byen betaler litt mer etterpå.
// Ingenting haster og ingenting kan tapes: et nei betyr bare at de spør igjen senere.
// Personene er diktet. Det som står i `fakta`, er sant.
import { type Sild, type SildVare, TALL, VARENAVN } from './sild';
import { KONGEN } from './sildDeler';

export interface Valgsvar {
    knapp: string;
    /** Det eleven må betale for å velge dette. */
    koster?: number;
    /** Det personen svarer. */
    svar: string;
    /** Blir personen en venn med en gang? */
    venn?: true;
    gjor?: (g: Sild) => void;
}
export interface Person {
    id: string;
    navn: string;
    yrke: string;
    by: string;
    /** Kapittelet og oppdraget personen dukker opp i, fra 0. */
    fra: [number, number];
    valg?: { tekst: string; naar?: (g: Sild) => boolean; svar: [Valgsvar, Valgsvar] };
    /** Det personen ber om første gang. Kongens mann og sjørøveren bestiller ingenting. */
    best?: { vare: SildVare; antall: number; tekst: string };
    takk: string;
    fakta: string;
    /** Finnes bare i den åpne verdenen. */
    verden?: true;
}

export const FOLK: Person[] = [
    {
        id: 'geseke',
        navn: 'Geseke',
        yrke: 'enke og kjøpmann',
        by: 'hamburg',
        fra: [0, 3],
        best: {
            vare: 'saltsild',
            antall: 8,
            tekst: 'Datteren min skal gifte seg! Kan du skaffe 8 tønner saltsild til bryllupet?',
        },
        takk: 'For en fest! Alle gjestene spurte hvor silda kom fra.',
        fakta: 'Noen kvinner drev handelen videre når mannen døde. Ofte fikk de hjelp av familien.',
    },
    {
        id: 'klaus',
        navn: 'Broder Klaus',
        yrke: 'munk',
        by: 'lubeck',
        fra: [0, 3],
        valg: {
            tekst: 'Det står sultne folk ved porten vår hver morgen. Vil du gi 40 mark, så de får mat?',
            svar: [
                {
                    knapp: 'Gi 40 mark',
                    koster: 40,
                    venn: true,
                    svar: 'Takk! I kveld går ingen sultne herfra. Det skal folk i byen få høre.',
                },
                {
                    knapp: 'Jeg har ikke råd',
                    svar: 'Jeg forstår. Du har nettopp begynt. Kanskje en annen gang.',
                },
            ],
        },
        best: {
            vare: 'saltsild',
            antall: 8,
            tekst: 'Snart er det faste, og da spiser vi ikke kjøtt. Kan klosteret få 8 tønner saltsild?',
        },
        takk: 'Nå har vi mat i hele fasten. Takk skal du ha!',
        fakta: 'Lübeck hadde et stort hus for syke og gamle. Det sto ferdig i 1286, og det står der ennå.',
    },
    {
        id: 'hinrich',
        navn: 'Hinrich',
        yrke: 'saltmester',
        by: 'luneburg',
        fra: [0, 4],
        best: {
            vare: 'saltsild',
            antall: 6,
            tekst: 'Vi sender deg salt, men får aldri smake silda! Mannskapet mitt vil ha 6 tønner.',
        },
        takk: 'Så det er dette saltet vårt blir til. Det smaker godt!',
        fakta: 'I Lüneburg kokte de saltvann i store panner av bly. Det gikk med så mye ved at mange skoger ble hogd ned.',
    },
    {
        id: 'karin',
        navn: 'Karin',
        yrke: 'fiskekone',
        by: 'skanor',
        fra: [1, 1],
        best: {
            vare: 'ol',
            antall: 6,
            tekst: 'Vi renser sild fra morgen til kveld, og blir så tørste! Kan du skaffe 6 tønner øl?',
        },
        takk: 'Skål! Nå går arbeidet mye lettere.',
        fakta: 'Det var ofte kvinner som renset og saltet silda i Skanør, mens mennene var ute og fisket.',
    },
    {
        id: 'ingrid',
        navn: 'Ingrid',
        yrke: 'baker',
        by: 'stockholm',
        fra: [1, 2],
        valg: {
            tekst: 'Havet er stengt, og folk er redde for å sulte. De betaler det du ber om. Hva skal kornet koste?',
            naar: (g) => g.stengt && g.solgtI('stockholm', 'korn') > 5,
            svar: [
                {
                    knapp: 'Det samme som før',
                    venn: true,
                    svar: 'Gud velsigne deg! Dette glemmer vi aldri.',
                },
                {
                    knapp: 'Ta mer. Få 200 mark',
                    svar: 'Da får vi betale. Men folk her husker hvem som ble rik på at vi sultet.',
                    gjor: (g) => {
                        g.s.mark += 200;
                    },
                },
            ],
        },
        best: {
            vare: 'saltsild',
            antall: 8,
            tekst: 'Folk vil ha noe på brødet. Kan du skaffe 8 tønner saltsild til bakeriet?',
        },
        takk: 'Brød med sild! Køen går rundt hele kvartalet.',
        fakta: 'Når kornet ble dyrt, ble brødene mindre. Mange steder var det strenge regler for hvor mye et brød skulle veie.',
    },
    {
        id: 'jost',
        navn: 'Jost',
        yrke: 'bonde',
        by: 'danzig',
        fra: [1, 3],
        best: {
            vare: 'redskap',
            antall: 6,
            tekst: 'Treplogen min knakk i den tunge jorda. Kan du skaffe 6 redskaper av jern?',
        },
        takk: 'Den skjærer gjennom jorda som smør! Nå kan vi så mye mer korn.',
        fakta: 'Med jern på plogen kunne bøndene pløye tung jord. Da ble det mer korn, både til dem selv og til å selge.',
    },
    {
        id: 'olof',
        navn: 'Olof',
        yrke: 'steinhogger',
        by: 'visby',
        fra: [1, 3],
        best: {
            vare: 'saltsild',
            antall: 6,
            tekst: 'Vi bygger muren høyere, og det er tungt arbeid. Kan mennene mine få 6 tønner saltsild?',
        },
        takk: 'Med mat i magen løfter vi stein som aldri før.',
        fakta: 'Muren rundt Visby er over tre kilometer lang. Du kan gå langs den i dag.',
    },
    {
        id: 'tore',
        navn: 'Tore',
        yrke: 'fisker fra Lofoten',
        by: 'bergen',
        fra: [2, 1],
        valg: {
            tekst: 'Jeg fikk korn av deg i fjor og skulle betale med fisk. Men fisket slo feil. Kan du vente?',
            svar: [
                {
                    knapp: 'Du kan vente',
                    venn: true,
                    svar: 'Deg er det godt å handle med. Alle nordpå skal få vite det!',
                },
                {
                    knapp: 'Betal nå. Få 400 mark',
                    svar: 'Da må jeg selge båten. Det blir en lang vei hjem.',
                    gjor: (g) => {
                        g.s.mark += 400;
                    },
                },
            ],
        },
        best: {
            vare: 'klede',
            antall: 5,
            tekst: 'Det er kaldt på havet i januar. Kan du skaffe 5 ruller klede til klær?',
        },
        takk: 'Nå fryser vi ikke mer. Takk!',
        fakta: 'Kjøpmennene ga fiskerne korn og varer på forskudd. Mange fiskere kom i gjeld, og da måtte de fortsette å handle med den samme kjøpmannen.',
    },
    {
        id: 'lysbet',
        navn: 'Lysbet',
        yrke: 'vever',
        by: 'brugge',
        fra: [2, 1],
        best: {
            vare: 'torrfisk',
            antall: 8,
            tekst: 'Vi er så mange som vever her at maten ikke rekker. Kan du skaffe 8 bunter tørrfisk?',
        },
        takk: 'Hard som en planke, men god i gryta!',
        fakta: 'Brugge var en av de viktigste handelsbyene i Nord-Europa. Kjøpmenn helt fra Italia flyttet hit for å handle.',
    },
    {
        id: 'william',
        navn: 'William',
        yrke: 'portvakt',
        by: 'london',
        fra: [2, 2],
        valg: {
            tekst: 'Byporten er i ferd med å rase sammen. Betaler dere 250 mark for å reparere den, får dere godt rykte her.',
            svar: [
                {
                    knapp: 'Betal 250 mark',
                    koster: 250,
                    venn: true,
                    svar: 'En avtale er en avtale. Porten er deres ansvar nå, og byen er glad i dere!',
                },
                {
                    knapp: 'Det er ikke vår port',
                    svar: 'Som du vil. Vi får støtte den opp så lenge.',
                },
            ],
        },
        best: {
            vare: 'torrfisk',
            antall: 8,
            tekst: 'Vi vakter porten hele natta og blir sultne. Kan du skaffe 8 bunter tørrfisk?',
        },
        takk: 'Nå holder vi oss våkne til morgenen!',
        fakta: 'Dette er sant: I 1282 lovet kjøpmennene fra hansaen å holde en av portene i London i orden. Til gjengjeld fikk de egne rettigheter.',
    },
    {
        id: 'henning',
        navn: 'Henning',
        yrke: 'båtbygger',
        by: 'stralsund',
        fra: [3, 1],
        best: {
            vare: 'torrfisk',
            antall: 8,
            tekst: 'Koggene er klare, men mannskapet trenger mat som ikke råtner. Kan du skaffe 8 bunter tørrfisk?',
        },
        takk: 'Nå kan de være ute lenge. Neste kogge får navnet ditt på siden!',
        fakta: 'En kogge hadde høye sider og ett stort seil. Den gikk ikke fort, men den hadde plass til mye.',
    },
    {
        id: 'mogens',
        navn: 'Herr Mogens',
        yrke: 'kongens mann',
        by: 'lubeck',
        fra: [3, 1],
        valg: {
            tekst: 'Kongen gir deg 1000 mark hvis du slutter å hjelpe de andre byene. Ingen trenger å få vite det.',
            naar: (g) => g.krigen && g.s.kongen.makt > 30,
            svar: [
                {
                    knapp: 'Nei. Vi står sammen',
                    svar: 'Det kommer du til å angre på! (Byene hører om svaret ditt, og kongen mister makt.)',
                    gjor: (g) => {
                        g.s.kongen.makt = Math.max(20, g.s.kongen.makt - 12);
                    },
                },
                {
                    knapp: 'Ta 1000 mark',
                    svar: 'Klokt valg. (Byene mister motet, og kongen får mer makt.)',
                    gjor: (g) => {
                        g.s.mark += 1000;
                        g.s.kongen.makt = Math.min(100, g.s.kongen.makt + 20);
                    },
                },
            ],
        },
        takk: '',
        fakta: 'Ikke alle byene ble med mot kongen. Krig var dyrt, og byer langt fra havet syntes ikke at striden angikk dem.',
    },
    {
        id: 'oksinja',
        navn: 'Oksinja',
        yrke: 'pelshandler',
        by: 'novgorod',
        fra: [4, 1],
        best: {
            vare: 'saltsild',
            antall: 10,
            tekst: 'Vinteren er lang her, og jegerne mine er sultne. Kan du skaffe 10 tønner saltsild?',
        },
        takk: 'Sild helt fra Skanør! Den beste pelsen legger jeg av til deg.',
        fakta: 'I Novgorod skrev folk brev på bark fra bjørk. Forskerne har funnet over tusen av dem. Noen er skrevet av en gutt som het Onfim. Han øvde på bokstavene og tegnet seg selv som ridder.',
    },
    {
        id: 'wulf',
        navn: 'Wulf',
        yrke: 'sjørøver',
        by: 'visby',
        fra: [4, 2],
        valg: {
            tekst: 'Betal 800 mark, så lar vi skipene dine være i et år. De andre kjøpmennene kan vi jo alltids ta.',
            naar: (g) => g.roverne,
            svar: [
                {
                    knapp: 'Nei. Dere skal stoppes',
                    svar: 'Da ses vi på havet! (Byene hører hva du svarte. De betaler det neste vaktskipet ditt.)',
                    gjor: (g) => {
                        g.s.rovere.gratis++;
                    },
                },
                {
                    knapp: 'Betal 800 mark',
                    koster: 800,
                    svar: 'Smart. (De lar deg være i et år. Men for pengene kjøper de et nytt skip i hvert farvann.)',
                    gjor: (g) => {
                        const v = g.s.rovere;
                        v.fredTil = g.s.tid + TALL.aar;
                        for (const id in v.skip) if (v.skip[id]) v.skip[id]++;
                    },
                },
            ],
        },
        takk: '',
        fakta: 'Noen av sjørøverne hadde først fått lov til å ta skip, fordi de hjalp Sverige i en krig. Da krigen var over, fortsatte de på egen hånd.',
    },
    {
        id: 'dorothea',
        navn: 'Dorothea',
        yrke: 'linhandler',
        by: 'riga',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'saltsild',
            antall: 8,
            tekst: 'Folkene mine høster lin fra morgen til kveld. Kan du skaffe 8 tønner saltsild til dem?',
        },
        takk: 'Nå blir det fart i åkeren! Takk skal du ha.',
        fakta: 'Av lin laget folk tråd til skjorter, laken og seil. Stilkene måtte ligge i vann i flere dager før tråden løsnet.',
    },
    {
        id: 'mats',
        navn: 'Mats',
        yrke: 'havnevakt',
        by: 'reval',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'salt',
            antall: 10,
            tekst: 'Uten salt råtner maten vår før våren. Kan du skaffe 10 sekker salt?',
        },
        takk: 'Nå tør vi å slakte til vinteren. Du reddet oss!',
        fakta: 'Reval er byen som i dag heter Tallinn. Salt var en av de viktigste varene som kom dit med skip.',
    },
    {
        id: 'gudrun',
        navn: 'Gudrun',
        yrke: 'vertshuskone',
        by: 'oslo',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'ol',
            antall: 8,
            tekst: 'Tømmerhoggerne har drukket opp alt jeg har! Kan du skaffe 8 tønner øl?',
        },
        takk: 'Hør på dem! Sånn synger bare folk som har fått øl.',
        fakta: 'Håkon 5. gjorde Oslo til sin viktigste by rundt år 1300. Han fikk bygd festningen Akershus.',
    },
    {
        id: 'sigrid',
        navn: 'Sigrid',
        yrke: 'lysstøper',
        by: 'trondheim',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'voks',
            antall: 6,
            tekst: 'Pilegrimene vil tenne lys i Nidarosdomen, og jeg er tom for voks! Kan du skaffe 6 klumper?',
        },
        takk: 'Se på alle lysene! Kirken har aldri vært så vakker.',
        fakta: 'Pilegrimer gikk langt for å besøke graven til Olav den hellige i Nidarosdomen. Trondheim het Nidaros den gangen.',
    },
    {
        id: 'esben',
        navn: 'Esben',
        yrke: 'kjøpmann',
        by: 'kobenhavn',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'ol',
            antall: 8,
            tekst: 'Jeg åpner et vertshus ved havnen. Alle sier at ølet ditt er best. Kan jeg få 8 tønner?',
        },
        takk: 'Huset er fullt hver kveld. Kom innom, så spanderer jeg!',
        fakta: 'Navnet København betyr kjøpmennenes havn.',
    },
    {
        id: 'margery',
        navn: 'Margery',
        yrke: 'ullhandler',
        by: 'boston',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'torrfisk',
            antall: 8,
            tekst: 'Klipperne mine spiser som hester. Kan du skaffe 8 bunter tørrfisk før neste klipping?',
        },
        takk: 'Nå klipper de fortere enn sauene klarer å løpe!',
        fakta: 'Dette er ikke Boston i Amerika. Den amerikanske byen fikk navnet sitt etter denne.',
    },
    {
        id: 'elsbeth',
        navn: 'Elsbeth',
        yrke: 'silkevever',
        by: 'koln',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'saltsild',
            antall: 10,
            tekst: 'I fasten får vi ikke spise kjøtt. Kan du skaffe 10 tønner saltsild til jentene i verkstedet?',
        },
        takk: 'Alle ble mette, og silken ble ferdig i tide.',
        fakta: 'I Köln var det kvinner som laget silke. De hadde sin egen forening, med egne regler og ledere.',
    },
    {
        id: 'kunigund',
        navn: 'Kunigund',
        yrke: 'vertinne',
        by: 'frankfurt',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'saltsild',
            antall: 8,
            tekst: 'Under messen må jeg mette hundre gjester om dagen! Kan du skaffe 8 tønner saltsild?',
        },
        takk: 'Alle ble mette, og ingen klaget. Det har aldri skjedd før!',
        fakta: 'Kjøpmenn på vei til messen i Frankfurt fikk vakter med seg, så de kunne reise trygt.',
    },
    {
        id: 'kunz',
        navn: 'Kunz',
        yrke: 'rustningsmaker',
        by: 'nurnberg',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'klede',
            antall: 8,
            tekst: 'En rustning gnager uten noe mykt under. Kan du skaffe 8 ruller klede til fôr?',
        },
        takk: 'Nå sitter den som en skjorte. Ridderen danset nesten!',
        fakta: 'I 1390 åpnet den første papirmøllen nord for Alpene rett utenfor muren i Nürnberg.',
    },
    {
        id: 'eliska',
        navn: 'Eliška',
        yrke: 'pensjonatvert',
        by: 'praha',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'saltsild',
            antall: 8,
            tekst: 'Studentene mine leser hele natta og spiser hele dagen. Kan du skaffe 8 tønner saltsild?',
        },
        takk: 'De leser fortere nå. Eller kanskje de bare er mette.',
        fakta: 'Keiser Karl 4. åpnet et universitet i Praha i 1348. Det finnes fortsatt.',
    },
    {
        id: 'zofia',
        navn: 'Zofia',
        yrke: 'baker',
        by: 'krakow',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'saltsild',
            antall: 8,
            tekst: 'Folk vil ha noe salt til kringlene mine. Kan du skaffe 8 tønner saltsild?',
        },
        takk: 'Sild og kringle! Hvorfor har ingen tenkt på det før?',
        fakta: 'I Kraków selger folk kringler på gata ennå. De er nevnt i en regnskapsbok fra 1394.',
    },
    {
        id: 'perrette',
        navn: 'Perrette',
        yrke: 'fargere',
        by: 'rouen',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'torrfisk',
            antall: 8,
            tekst: 'Alle hendene mine er blå, og ingen har tid til å lage mat. Kan du skaffe 8 bunter tørrfisk?',
        },
        takk: 'Takk! Fisken ble litt blå, men den smakte godt.',
        fakta: 'Blå farge kom fra bladene på en plante som heter vaid. Fargerne ble rike av den.',
    },
    {
        id: 'guilhem',
        navn: 'Guilhem',
        yrke: 'vinbonde',
        by: 'bordeaux',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'korn',
            antall: 10,
            tekst: 'Vi har plantet vin over alt, og nå mangler vi brød! Kan du skaffe 10 lass korn?',
        },
        takk: 'Nå kan vi bake igjen. Ta en slurk før du drar!',
        fakta: 'Kongen av England styrte Bordeaux i 300 år. Derfor drakk engelskmenn så mye vin derfra.',
    },
    {
        id: 'ines',
        navn: 'Inês',
        yrke: 'fiskerkone',
        by: 'lisboa',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'torrfisk',
            antall: 10,
            tekst: 'Jeg hørte om en fisk som holder seg i årevis. Kan du skaffe 10 bunter tørrfisk?',
        },
        takk: 'Hele gata lukter av den. Vi elsker det!',
        fakta: 'Portugisere spiser fortsatt mye tørket torsk. De kaller den bacalhau, og mye av den kommer fra Norge.',
    },
    {
        id: 'leonor',
        navn: 'Leonor',
        yrke: 'såpekoker',
        by: 'sevilla',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'tommer',
            antall: 8,
            tekst: 'Kjelene mine står under åpen himmel. Kan du skaffe 8 stokker tømmer til et tak?',
        },
        takk: 'Nå kan det bare regne. Her, ta et stykke såpe!',
        fakta: 'I Sevilla kokte folk såpe av olivenolje. Den hvite, fine såpa ble solgt langt unna.',
    },
    {
        id: 'jaume',
        navn: 'Jaume',
        yrke: 'havnearbeider',
        by: 'barcelona',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'korn',
            antall: 10,
            tekst: 'Vi bærer stein til kirken på kvelden, og vi er skrubbsultne. Kan du skaffe 10 lass korn?',
        },
        takk: 'Med brød i magen veier steinene halvparten!',
        fakta: 'Havnearbeiderne som bar stein til kirken, er laget i bronse på kirkedøra. Du kan se dem der ennå.',
    },
    {
        id: 'honorat',
        navn: 'Honorat',
        yrke: 'fisker',
        by: 'marseille',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'korn',
            antall: 10,
            tekst: 'Fisk har vi nok av. Men brød! Kan du skaffe 10 lass korn?',
        },
        takk: 'Fisk og brød. Mer trenger ingen.',
        fakta: 'Grekere bygde byen rundt 600 år før Kristus. Det gjør Marseille til en av de eldste byene i Frankrike.',
    },
    {
        id: 'battista',
        navn: 'Battista',
        yrke: 'karttegner',
        by: 'genova',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'klede',
            antall: 8,
            tekst: 'Jeg tegner kart på skinn, og de må pakkes i noe mykt. Kan du skaffe 8 ruller klede?',
        },
        takk: 'Takk! Hvis du går deg vill, vet du hvem du skal spørre.',
        fakta: 'Pietro Vesconte fra Genova tegnet et sjøkart i 1311. Det er det eldste vi har der tegneren skrev navnet sitt.',
    },
    {
        id: 'bice',
        navn: 'Bice',
        yrke: 'bankdatter',
        by: 'firenze',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'korn',
            antall: 10,
            tekst: 'Det er tørke, og brødet er blitt dyrt. Jeg vil gi bort korn til naboene. Kan du skaffe 10 lass?',
        },
        takk: 'Far sier at jeg er dårlig til å tjene penger. Naboene er ikke enige.',
        fakta: 'Firenze begynte å lage gullmynter i 1252. De het floriner, og folk brukte dem i hele Europa.',
    },
    {
        id: 'zanetta',
        navn: 'Zanetta',
        yrke: 'glassblåser',
        by: 'venezia',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'tommer',
            antall: 8,
            tekst: 'Verkstedet mitt synker! Kan du skaffe 8 stokker tømmer til nye pæler?',
        },
        takk: 'Nå står det støtt igjen. Du skal få det fineste glasset mitt.',
        fakta: 'I 1291 måtte alle glassblåserne i Venezia flytte til øya Murano. Ovnene deres kunne sette fyr på byen.',
    },
    {
        id: 'nikola',
        navn: 'Nikola',
        yrke: 'lege',
        by: 'ragusa',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'klede',
            antall: 8,
            tekst: 'Jeg trenger rene bind til de syke. Kan du skaffe 8 ruller klede?',
        },
        takk: 'Tre av dem er alt på beina igjen. Takk!',
        fakta: 'I 1377 måtte folk fra steder med pest vente i en måned før de fikk komme inn i Ragusa. Byen heter Dubrovnik i dag.',
    },
    {
        id: 'theodora',
        navn: 'Theodora',
        yrke: 'silkevever',
        by: 'konstantinopel',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'klede',
            antall: 8,
            tekst: 'Silke er vakkert, men kaldt om vinteren. Kan du skaffe 8 ruller klede til jentene mine?',
        },
        takk: 'Nå fryser ingen. Kjenn på denne silken, den er til deg!',
        fakta: 'Det fortelles at to munker smuglet silkeormer hit fra Asia i hule stokker. Byen heter Istanbul i dag.',
    },
    {
        id: 'karim',
        navn: 'Karim',
        yrke: 'krydderhandler',
        by: 'aleksandria',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'tommer',
            antall: 8,
            tekst: 'Her vokser det nesten ikke trær, og lageret mitt trenger nye bjelker. Kan du skaffe 8 stokker tømmer?',
        },
        takk: 'Taket holder! Lukt på denne. Det er kanel.',
        fakta: 'Pepperen vokste i India. Den reiste med skip, på kamelryggen og nedover Nilen før den kom til Aleksandria.',
    },
    {
        id: 'salma',
        navn: 'Salma',
        yrke: 'teppevever',
        by: 'tunis',
        verden: true,
        fra: [0, 5],
        best: {
            vare: 'klede',
            antall: 8,
            tekst: 'Jeg syr kåper til dem som skal gjennom ørkenen. Kan du skaffe 8 ruller klede?',
        },
        takk: 'Nå er de klare for både varme dager og iskalde netter.',
        fakta: 'En kamel kan gå i over en uke uten å drikke. Uten kameler hadde det ikke vært noen handel gjennom Sahara.',
    },
];
export const person = (id: string) => FOLK.find((p) => p.id === id)!;
/** Alle som kan bli venner. Kongens mann og sjørøveren er ingens venn. */
export const VENNER = FOLK.filter((p) => p.best);
/** De eleven kan bli venn med. Noen av dem bor i byer som bare finnes i den åpne verdenen. */
export const vennerI = (verden: boolean) => VENNER.filter((p) => verden || !p.verden);

/** En bestilling eleven har sagt ja til. */
export interface Bestilling {
    hvem: string;
    vare: SildVare;
    maal: number;
    naa: number;
    lonn: number;
    /** Tida da det er for sent å få ekstra betalt. */
    frist: number;
    /** Sekunder til neste vare hentes fra lageret. */
    vent: number;
}
/** Alt om folkene som må lagres. */
export interface Folket {
    venner: string[];
    /** De som har fått svar på valget sitt. */
    svart: string[];
    /** Når hver av dem spurte sist. */
    spurt: Record<string, number>;
    /** Brevet som ligger uåpnet. */
    brev: { hvem: string; valg: boolean; vare?: SildVare; antall?: number; lonn?: number } | null;
    best: Bestilling[];
    /** Neste brev kommer tidligst da. */
    neste: number;
    levert: number;
}
export const nyttFolk = (): Folket => ({
    venner: [],
    svart: [],
    spurt: {},
    brev: null,
    best: [],
    neste: 0,
    levert: 0,
});

/** Høyst så mange bestillinger om gangen. */
export const MAKS_BEST = 2;

/** Betalingen når bestillingen er levert. Den kommer i tillegg til det varene koster. */
function lonn(g: Sild, by: string, vare: SildVare, antall: number) {
    const pris = g.bydata(by).marked.find((m) => m.vare === vare)!.pris;
    return Math.round((pris * antall * g.bestilling.lonn) / 10) * 10;
}
const koblet = (g: Sild, by: string) => g.s.ruter.some((r) => r.a === by || r.b === by);

/** Finner den neste som skriver. De eleven ikke kjenner, kommer først. */
export function nesteBrev(g: Sild): Folket['brev'] {
    const f = g.s.folk;
    const klare = FOLK.filter((p) => {
        const nylig = g.s.tid - (f.spurt[p.id] ?? -1e9) < TALL.aar * 1.3;
        const opptatt = f.best.some((b) => person(b.hvem).by === p.by);
        return g.kjenner(p) && !nylig && !opptatt && p.by in g.s.byer && !g.lukket(p.by);
    }).sort(
        (a, b) =>
            +f.venner.includes(a.id) - +f.venner.includes(b.id) ||
            +koblet(g, b.by) - +koblet(g, a.by) ||
            (f.spurt[a.id] ?? 0) - (f.spurt[b.id] ?? 0)
    );
    for (const p of klare) {
        if (p.valg && !f.svart.includes(p.id)) {
            if (!p.valg.naar || p.valg.naar(g)) return { hvem: p.id, valg: true };
            continue;
        }
        if (!p.best) continue;
        if (!f.venner.includes(p.id)) {
            const { vare, antall } = p.best;
            if (!g.s.laget[vare] || !g.kanLages(vare)) continue;
            // I den åpne verdenen er det ikke sikkert at byen kjøper varen denne gangen
            if (!g.bydata(p.by).marked.some((m) => m.vare === vare)) continue;
            return { hvem: p.id, valg: false, vare, antall, lonn: lonn(g, p.by, vare, antall) };
        }
        // En venn skriver igjen, og vil ha noe annet enn sist
        // Én om gangen, så det alltid er plass til nye bekjentskaper
        if (!koblet(g, p.by) || f.best.length) continue;
        const varer = g
            .bydata(p.by)
            .marked.filter(
                (m) =>
                    m.kap <= g.s.kap &&
                    m.pris > 5 &&
                    m.vare !== 'salt' &&
                    g.kanLages(m.vare) &&
                    g.solgtI(p.by, m.vare) > 2
            );
        if (!varer.length) continue;
        const { vare } = varer[(f.levert + g.aar) % varer.length];
        const antall = 6 + (f.levert % 3) * 2 + g.bestilling.mer;
        return { hvem: p.id, valg: false, vare, antall, lonn: lonn(g, p.by, vare, antall) };
    }
    return null;
}

const IGJEN = [
    (v: string) => `Hei igjen! Folk her snakker fortsatt om deg. Kan du skaffe ${v}?`,
    (v: string) => `Vi har et stort marked snart. Jeg trenger ${v}. Klarer du det?`,
    (v: string) => `Du er den første jeg spør. Kan du sende ${v} hit?`,
];
/** Teksten i brevet. */
export function brevtekst(g: Sild, b: NonNullable<Folket['brev']>) {
    const p = person(b.hvem);
    if (b.valg) return p.valg!.tekst;
    if (!g.s.folk.venner.includes(p.id)) return p.best!.tekst;
    return IGJEN[g.s.folk.levert % IGJEN.length](`${b.antall} ${VARENAVN[b.vare!]}`);
}
/** Kan brevet fortsatt ligge der? Ikke når byen er stengt eller varen ikke går an å lage lenger. */
export const kanSkrive = (g: Sild, b: NonNullable<Folket['brev']>) =>
    !g.lukket(person(b.hvem).by) && (!b.vare || g.kanLages(b.vare));
/** Når kongen tar byen, kan ingen levere der. */
export const kanLeveres = (g: Sild, b: Bestilling) =>
    !(g.krigen && person(b.hvem).by === KONGEN.by);

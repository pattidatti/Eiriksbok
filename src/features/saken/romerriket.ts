// Saken «Hvem drepte republikken?»: del 1 av Romerriket, fortalt som en sak.
// Alt her står i artiklene romersk-start, den-romerske-legionen og caesar.
import type { Artikkel, Sak } from './typer';

const R = 'romerriket/';
const START: Artikkel = {
    tittel: 'Romas grunnleggelse og republikken',
    url: '/historie/romerriket/romersk-start',
    film: '/film/historie/romerriket/romersk-start',
};
const LEGION: Artikkel = {
    tittel: 'Den romerske legionen',
    url: '/historie/romerriket/den-romerske-legionen',
    film: '/film/historie/romerriket/den-romerske-legionen',
};
const CAESAR: Artikkel = {
    tittel: 'Julius Cæsar',
    url: '/historie/romerriket/caesar',
    film: '/film/historie/romerriket/caesar',
};

export const REPUBLIKKEN: Sak = {
    id: 'republikken',
    tittel: 'Hvem drepte republikken?',
    spoersmaal:
        'Roma lovte at én mann aldri mer skulle få all makten. Finn ut hvorfor det gikk galt.',
    bilde: R + 'hero-overview',
    aapning: [
        {
            type: 'scene',
            bilde: R + 'caesar-ides-thumb',
            tid: 'Roma, 15. mars, 44 år før vår tidsregning',
            tekst: 'Julius Cæsar går inn i senatet. Noen minutter senere er han død.',
        },
        {
            type: 'scene',
            bilde: R + 'forum-ruins',
            tekst: 'Men noe større er også i ferd med å dø. I over 450 år har Roma vært en republikk, et land uten konge. Snart er det slutt.',
            knapp: 'Ta saken',
        },
    ],
    spor: [
        { id: 'lofte', navn: 'Løftet', tekst: 'Ingen i Roma skal ha all makten alene.' },
        {
            id: 'jord',
            navn: 'Den tapte jorda',
            tekst: 'Krigen gjorde de rike rikere. Bøndene mistet gårdene.',
        },
        {
            id: 'haer',
            navn: 'Den kjøpte hæren',
            tekst: 'Soldatene følger generalen som betaler, ikke Roma.',
        },
        {
            id: 'elva',
            navn: 'Steget over elva',
            tekst: 'Cæsar brøt loven og tok med hæren mot Roma.',
        },
    ],
    stopp: [
        {
            id: 'lofte',
            navn: 'Løftet',
            tid: '509 fvt.',
            bilde: R + 'roman-senate',
            skjermer: [
                {
                    type: 'scene',
                    bilde: R + 'roman-senate',
                    tid: 'Roma, 509 fvt. (før vår tidsregning)',
                    tekst: 'Romerne har kastet ut kongen. Han bestemte alt alene. Nå må noen andre styre, og du får bestemme hvem.',
                },
                { type: 'lab', navn: 'makt' },
                {
                    type: 'laert',
                    bilde: R + 'roman-senate',
                    tekst: 'Republikken holdt så lenge ingen fikk nok makt til å bestemme alt alene.',
                    ekte: 'Romerne valgte to ledere hvert år. De het konsuler, og de kunne stoppe hverandre. Senatet, et råd av rike menn, ga dem råd.',
                    spor: 'lofte',
                },
                {
                    type: 'vitne',
                    bilde: R + 'hero-hverdag',
                    oppdrag:
                        'Vanlige folk fikk ikke makt gratis. Finn setningen som viser hva de gjorde.',
                    artikkel: START,
                    setninger: [
                        {
                            tekst: 'I starten var det bare menn fra gamle, rike slekter som fikk de viktigste jobbene.',
                            svar: 'Den viser at det var urettferdig. Men hva gjorde folk med det?',
                        },
                        {
                            tekst: 'I år 494 fvt. hadde bønder, håndverkere og soldater fått nok.',
                            svar: 'Nå er de sinte. Hva gjorde de etterpå?',
                        },
                        {
                            tekst: 'De nektet å jobbe og slåss, og gikk rett ut av byen.',
                            svar: 'Der er beviset! De streiket. Uten dem hadde ikke Roma noen hær.',
                            bevis: true,
                        },
                        {
                            tekst: 'De rike måtte gi etter, og folket fikk sine egne ledere, folketribuner.',
                            svar: 'Det er det de fikk. Hva måtte de gjøre først?',
                        },
                        {
                            tekst: 'En folketribun kunne rope «Veto!», som betyr «jeg forbyr!», og stoppe en dårlig lov.',
                            svar: 'Det er makten de fikk til slutt. Let etter hvordan de fikk den.',
                        },
                    ],
                },
            ],
        },
        {
            id: 'jord',
            navn: 'Gården',
            tid: '218-202 fvt.',
            bilde: R + 'hannibal-alps',
            skjermer: [
                {
                    type: 'scene',
                    bilde: R + 'hannibal-alps',
                    tid: 'Nesten 300 år senere, 218 fvt.',
                    tekst: 'Hannibal går over fjellene med krigselefanter. Han vil knuse Roma. Du er bonde, og du må bli med i hæren.',
                },
                { type: 'lab', navn: 'gaard' },
                {
                    type: 'valg',
                    bilde: R + 'gaard-forfalt',
                    tid: 'Hjemme på gården',
                    tekst: 'Roma vant krigen. Men gården din er grodd igjen, og du har ingen penger. Hva gjør du?',
                    valg: [
                        {
                            tekst: 'Selger jorda til den rike naboen',
                            svar: 'Du får litt penger og drar til Roma. Om ett år er pengene brukt opp.',
                            videre: true,
                        },
                        {
                            tekst: 'Låner penger og prøver igjen',
                            svar: 'Høsten blir dårlig. Du kan ikke betale tilbake, så naboen får jorda likevel.',
                            videre: true,
                        },
                        {
                            tekst: 'Spør naboen om jobb',
                            svar: 'Naboen ler. Han har slaver, folk som ble tatt til fange i krigen. De får ikke lønn.',
                            videre: true,
                        },
                    ],
                },
                {
                    type: 'laert',
                    bilde: R + 'hero-hverdag',
                    tekst: 'Krigen gjorde Roma rikt, men mange av bøndene som vant den, mistet alt.',
                    ekte: 'Mange bønder endte i Roma uten jord og uten jobb. De var sinte, og de hadde ingenting å tape.',
                    spor: 'jord',
                },
                {
                    type: 'vitne',
                    bilde: R + 'roman-senate',
                    oppdrag:
                        'Noen prøvde å hjelpe bøndene. Finn en setning som viser at det var livsfarlig.',
                    artikkel: START,
                    setninger: [
                        {
                            tekst: 'I 133 fvt. ble Tiberius Gracchus valgt til folketribun.',
                            svar: 'Nå vet du hvem han er. Hva skjedde med ham?',
                        },
                        {
                            tekst: 'Han fikk en lov som skulle gi jord tilbake til de fattige.',
                            svar: 'Det er det han ville. Hvordan gikk det?',
                        },
                        {
                            tekst: 'Da han stilte til valg en gang til, ble det slåsskamp.',
                            svar: 'Nå blir det farlig. Les én setning til.',
                        },
                        {
                            tekst: 'Tiberius og 300 av dem som støttet ham, ble drept.',
                            svar: 'Der er beviset! Nå ble politikk i Roma avgjort med vold.',
                            bevis: true,
                        },
                        {
                            tekst: 'Ti år senere prøvde lillebroren Gaius å fortsette arbeidet.',
                            svar: 'Modig! Men setningen sier ikke hvordan det gikk.',
                        },
                        {
                            tekst: 'Også han mistet livet, sammen med flere tusen andre.',
                            svar: 'Der er beviset! Begge brødrene døde for å gi folk jord.',
                            bevis: true,
                        },
                    ],
                },
            ],
        },
        {
            id: 'haer',
            navn: 'Hæren',
            tid: '88 fvt.',
            bilde: R + 'marching-camp',
            skjermer: [
                {
                    type: 'scene',
                    bilde: R + 'marching-camp',
                    tid: 'Over hundre år senere, 88 fvt.',
                    tekst: 'Nå er du general. Politikerne i Roma vil gi hæren din til en annen. Soldatene dine er fattige menn uten jord. Vil de følge deg eller Roma?',
                },
                { type: 'lab', navn: 'haer' },
                {
                    type: 'vitne',
                    bilde: R + 'legionary-portrait',
                    oppdrag: 'Hva drømte fattige soldater om? Finn den største premien.',
                    artikkel: LEGION,
                    setninger: [
                        {
                            tekst: 'I keisertida, litt senere, vervet en soldat seg for 25 år og fikk fast lønn.',
                            svar: 'Lønn er bra. Men det finnes noe enda bedre til slutt.',
                        },
                        {
                            tekst: 'Åtte mann delte telt og lagde mat sammen.',
                            svar: 'Koselig, kanskje. Men det er ingen stor premie.',
                        },
                        {
                            tekst: 'Rømte en avdeling fra kampen, kunne hver tiende mann bli drept.',
                            svar: 'Det er straffen. Let etter premien.',
                        },
                        {
                            tekst: 'De som overlevde alle årene, fikk penger og et stykke jord.',
                            svar: 'Der er det! Jord var akkurat det bøndene hadde mistet.',
                            bevis: true,
                        },
                    ],
                },
                {
                    type: 'laert',
                    bilde: R + 'caesar-02',
                    tekst: 'Soldatene fulgte den som betalte dem. Da kunne en general bruke hæren mot sin egen by.',
                    ekte: 'Generalen Sulla gjorde akkurat dette i 88 fvt. Han var den første, og alle så at det virket.',
                    spor: 'haer',
                },
            ],
        },
        {
            id: 'elva',
            navn: 'Elva',
            tid: '49-44 fvt.',
            bilde: R + 'caesar-01',
            skjermer: [
                {
                    type: 'scene',
                    bilde: R + 'caesar-hero',
                    tid: 'Nord i Italia, januar 49 fvt.',
                    tekst: 'Du er Julius Cæsar. Du er rik, og soldatene elsker deg. Senatet er redd deg og vil ha deg hjem, uten hæren.',
                },
                {
                    type: 'avhoer',
                    oppdrag: 'Senatet har samlet alt de vet om deg.',
                    artikkel: CAESAR,
                    avsnitt: [
                        'Cæsar kom fra en gammel familie, men de var ikke spesielt rike. Faren døde da Cæsar var 16 år. Han var smart og flink til å snakke for folk. Og han ville helt til topps.',
                        'Det kostet penger å bli populær i Roma. Cæsar lånte enorme summer til fester og bestikkelser, altså penger han ga til folk for at de skulle hjelpe ham. Da han ble konsul i 59 fvt., hadde han så mye gjeld at fiendene håpet han ville gå konkurs.',
                        'Løsningen hans var krig. Fra 58 til 50 fvt. førte han hæren gjennom Gallia, der Frankrike og Belgia ligger i dag. Han brente landsbyer og sultet ut byer. Svært mange gallere ble drept eller ført bort som slaver. Slik ble Cæsar rik.',
                        'Cæsar skrev selv en bok om krigen. Der er det alltid han som er smartest og modigst.',
                        'Soldatene elsket ham. Han delte det de tok i krigen, og han kjempet sammen med dem. Nå hadde én mann både penger, popularitet og en stor hær. Senatet ble livredd.',
                    ],
                    spoersmaal: [
                        {
                            tekst: 'Hvorfor trengte Cæsar så mye penger?',
                            avsnitt: 1,
                            svar: 'Han hadde lånt seg til makt. Nå måtte han betale tilbake.',
                        },
                        {
                            tekst: 'Hvem betalte prisen for at Cæsar ble rik?',
                            avsnitt: 2,
                            svar: 'Gallerne. De mistet livet, friheten og byene sine.',
                        },
                        {
                            tekst: 'Hvorfor kan vi ikke stole på alt vi vet om krigen?',
                            avsnitt: 3,
                            svar: 'Mye kommer fra Cæsar selv, og han ville se bra ut.',
                        },
                        {
                            tekst: 'Hvorfor var senatet så redd for ham?',
                            avsnitt: 4,
                            svar: 'Han hadde alt som skulle til for å ta makten. Og nå står han ved grensen.',
                        },
                    ],
                },
                {
                    type: 'valg',
                    bilde: R + 'caesar-01',
                    tid: 'Ved elva Rubicon',
                    tekst: 'Ingen general får krysse denne elva med hæren sin. Det er loven. Hva gjør du?',
                    valg: [
                        {
                            tekst: 'Sender hæren hjem og drar alene',
                            svar: 'Fiendene dine venter i Roma. De stiller deg for retten, og du kan miste livet. Cæsar turte ikke dette. Prøv noe annet.',
                        },
                        {
                            tekst: 'Prøver å lage en avtale',
                            svar: 'Senatet sier nei. Du står fortsatt ved elva. Prøv noe annet.',
                        },
                        {
                            tekst: 'Krysser elva med hæren',
                            svar: '«Terningen er kastet», sier Cæsar. Nå finnes det ingen vei tilbake.',
                            videre: true,
                        },
                    ],
                },
                {
                    type: 'bruk',
                    bilde: R + 'caesar-rubicon',
                    tekst: 'Du har nettopp brutt loven. Likevel går soldatene etter deg ut i vannet. Hvorfor? Bruk et spor du har.',
                    riktig: 'haer',
                    svar: {
                        lofte: 'Løftet skulle stoppe deg. Men hvem kan stoppe en mann med en hel hær?',
                        jord: 'Godt tenkt! Mange av dem er fattige. Men hvem gir dem penger og jord nå?',
                        haer: 'Ja! Du har betalt dem i mange år. De er dine soldater, ikke Romas.',
                    },
                },
                {
                    type: 'valg',
                    bilde: R + 'caesar-03',
                    tid: 'Fem år senere, 44 fvt.',
                    tekst: 'Cæsar har vunnet. Han får all makten, resten av livet. Rundt 60 menn dreper ham for å redde republikken. Hva tror du skjer nå?',
                    valg: [
                        {
                            tekst: 'Republikken er reddet',
                            svar: 'Det trodde morderne også. Snart får du vite om de hadde rett.',
                            videre: true,
                        },
                        {
                            tekst: 'Det blir krig igjen',
                            svar: 'Du tenker som en historiker. Snart får du vite hvem som vant.',
                            videre: true,
                        },
                        {
                            tekst: 'Folket tar makten',
                            svar: 'Mange var sinte på morderne. Snart får du vite om folket fikk bestemme.',
                            videre: true,
                        },
                    ],
                },
                {
                    type: 'vitne',
                    bilde: R + 'hero-augustus',
                    oppdrag: 'Ble republikken reddet? Finn setningen som gir svaret.',
                    artikkel: CAESAR,
                    setninger: [
                        {
                            tekst: 'Cæsar ble stukket rundt 23 ganger.',
                            svar: 'Det viser at han døde. Men døde republikken også?',
                        },
                        {
                            tekst: 'Morderne trodde at de hadde reddet republikken.',
                            svar: 'De trodde det. Les videre og se om de hadde rett.',
                        },
                        {
                            tekst: 'Men mange i Roma elsket Cæsar, og det ble krig mellom romerne igjen.',
                            svar: 'Nesten! Hvem satt med makten da krigen var over?',
                        },
                        {
                            tekst: 'Oktavian, som Cæsar hadde adoptert, vant til slutt.',
                            svar: 'Nå er du veldig nær. Hva ble han?',
                        },
                        {
                            tekst: 'Han ble Romas første keiser og fikk navnet Augustus.',
                            svar: 'Der er beviset! Én mann hadde all makten igjen. Republikken var død.',
                            bevis: true,
                        },
                    ],
                },
                {
                    type: 'laert',
                    bilde: R + 'caesar-rubicon',
                    tekst: 'Da Cæsar krysset elva, viste han at en general med hær var sterkere enn loven.',
                    ekte: 'Derfor hjalp det ikke å drepe ham. Den neste med en stor nok hær kunne gjøre det samme.',
                    spor: 'elva',
                },
            ],
        },
    ],
    dommen: {
        bilde: R + 'forum-ruins',
        brikker: [
            {
                id: 'krig',
                tekst: 'Roma er i krig i mange år',
                hint: 'Denne skjedde først av alt. Da kan den ikke stå bak noe annet.',
            },
            {
                id: 'bonde',
                tekst: 'Bønder mister jorda',
                trenger: 'krig',
                hint: 'Hvorfor mistet bøndene jorda? Hva holdt dem borte fra gården?',
            },
            {
                id: 'soldat',
                tekst: 'Fattige soldater følger den som betaler',
                trenger: 'bonde',
                hint: 'Hvorfor trengte soldatene en rik general? Hva hadde de mistet?',
            },
            {
                id: 'elva',
                tekst: 'Cæsar krysser elva med hæren',
                trenger: 'soldat',
                hint: 'Cæsar kunne ikke gjøre dette alene. Hvem måtte være med?',
            },
            {
                id: 'makt',
                tekst: 'Én mann får all makten',
                trenger: 'elva',
                hint: 'Hvordan fikk én mann all makten? Hvilken lov måtte han bryte først?',
            },
        ],
        faller: 'Den ene tingen førte til den neste. Det tok over 150 år, og ingen stoppet det.',
        mistenkte: [
            {
                id: 'caesar',
                navn: 'Cæsar',
                bilde: R + 'caesar-hero',
                grunn: 'Han brøt loven og tok all makten selv.',
                motstander:
                    'Urettferdig! Sulla gikk mot Roma lenge før Cæsar. Cæsar gjorde bare det samme.',
                svar: {
                    lofte: {
                        treff: true,
                        tekst: 'Godt svar! Løftet gjaldt ham også. At en annen brøt det først, gjør det ikke lov.',
                    },
                    jord: {
                        treff: false,
                        tekst: 'Au. Nå sier motstanderen: «Nettopp! Det var de rike som begynte.» Prøv et annet spor.',
                    },
                    haer: {
                        treff: false,
                        tekst: 'Au. Nå sier motstanderen: «Nettopp! Da er det soldatene sin feil.» Prøv et annet spor.',
                    },
                    elva: {
                        treff: true,
                        tekst: 'Godt svar! Han sto ved elva, kjente loven og gikk likevel. Det var hans eget valg.',
                    },
                },
            },
            {
                id: 'rike',
                navn: 'De rike',
                bilde: R + 'roman-banquet',
                grunn: 'De kjøpte jorda og lot bøndene bli fattige.',
                motstander:
                    'Urettferdig! De rike i senatet prøvde jo å stoppe Cæsar. De ville redde republikken.',
                svar: {
                    lofte: {
                        treff: true,
                        tekst: 'Godt svar! De rike ville dele makten med hverandre, ikke med vanlige folk.',
                    },
                    jord: {
                        treff: true,
                        tekst: 'Godt svar! Hadde bøndene beholdt jorda, hadde de ikke trengt en rik general.',
                    },
                    haer: {
                        treff: false,
                        tekst: 'Nesten. Men hvorfor var soldatene så fattige? Finn sporet som viser det.',
                    },
                    elva: {
                        treff: false,
                        tekst: 'Au. Nå sier motstanderen: «Nettopp! Det var Cæsar som krysset elva.» Prøv et annet spor.',
                    },
                },
            },
            {
                id: 'soldatene',
                navn: 'Soldatene',
                bilde: R + 'legionary-portrait',
                grunn: 'De fulgte generalen i stedet for Roma.',
                motstander: 'Urettferdig! Soldatene var fattige. De gjorde bare det generalen sa.',
                svar: {
                    lofte: {
                        treff: true,
                        tekst: 'Godt svar! Løftet var folkets løfte også. Soldatene visste hva de var med på å bryte.',
                    },
                    jord: {
                        treff: false,
                        tekst: 'Au. Det hjelper motstanderen. Det viser jo at de var fattige. Prøv et annet spor.',
                    },
                    haer: {
                        treff: true,
                        tekst: 'Godt svar! De valgte penger foran Roma. Uten dem hadde generalene stått alene.',
                    },
                    elva: {
                        treff: true,
                        tekst: 'Godt svar! Hadde soldatene stoppet ved elva, hadde Cæsar stått der alene.',
                    },
                },
            },
        ],
    },
    artikler: [START, LEGION, CAESAR],
};

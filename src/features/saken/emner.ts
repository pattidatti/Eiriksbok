// Et helt emne er fire eller fem saker. Hver sak tar rundt én time og bruker to-tre artikler.
// Det som ikke får plass, ligger som sidespor. Bare den første saken i Romerriket er bygd;
// de andre er en plan som viser at formen holder for store emner også.
import { REPUBLIKKEN } from './romerriket';
import type { Sak } from './typer';

export interface Saksplan {
    tittel: string;
    /** Det eleven gjør, i én setning. */
    gjoer: string;
    bilde: string;
    /** Siste ledd i adressen til artiklene. */
    artikler: string[];
    sak?: Sak;
}

export interface Emne {
    id: string;
    navn: string;
    spoersmaal: string;
    bilde: string;
    /** Mappa artiklene ligger i. */
    mappe: string;
    saker: Saksplan[];
    /** Til slutt: svaret på det store spørsmålet, med bevis fra alle sakene. */
    storsak: Saksplan;
    sidespor: string[];
}

const R = 'romerriket/';
const V = 'andre-verdenskrig/';
const V2 = 'historie/andre-verdenskrig/';
const K = 'kolonialisering/';
const K2 = 'historie/kolonialisering/';

export const EMNER: Emne[] = [
    {
        id: 'romerriket',
        navn: 'Romerriket',
        spoersmaal: 'Hvordan ble en landsby til et verdensrike, og hvor ble det av?',
        bilde: R + 'hero-overview',
        mappe: 'romerriket',
        saker: [
            {
                tittel: 'Hvem drepte republikken?',
                gjoer: 'Samle spor og døm den skyldige.',
                bilde: R + 'caesar-rubicon',
                artikler: ['romersk-start', 'den-romerske-legionen', 'caesar'],
                sak: REPUBLIKKEN,
            },
            {
                tittel: 'Hvordan skjuler man at man er keiser?',
                gjoer: 'Du er Augustus. Ta all makten uten at noen blir sinte.',
                bilde: R + 'hero-augustus',
                artikler: ['augustus-og-keiserdomme', 'romerske-keisere'],
            },
            {
                tittel: 'Hvem hadde det godt i Roma?',
                gjoer: 'Lev én dag som slave, baker og senator.',
                bilde: R + 'hero-hverdag',
                artikler: ['hverdagsliv-i-roma', 'pompeii', 'handel-og-silkeveien'],
            },
            {
                tittel: 'Hva felte Romerriket?',
                gjoer: 'Hold riket sammen så lenge du klarer.',
                bilde: R + 'hero-fall',
                artikler: ['diokletian', 'legitimitet-og-kristendom', 'vestromerrikets-fall'],
            },
        ],
        storsak: {
            tittel: 'Er Roma egentlig borte?',
            gjoer: 'Bruk bevis fra alle fire sakene.',
            bilde: R + 'hero-arv',
            artikler: ['arven-etter-romerriket'],
        },
        sidespor: ['romerske-guder'],
    },
    {
        id: 'andre-verdenskrig',
        navn: 'Andre verdenskrig',
        spoersmaal: 'Hvordan kunne det skje, og hva gjorde folk da det skjedde?',
        bilde: V2 + 'oversikt_hero',
        mappe: 'andre-verdenskrig',
        saker: [
            {
                tittel: 'Kunne krigen vært stoppet?',
                gjoer: 'Finn øyeblikkene der noen kunne sagt nei.',
                bilde: V2 + 'bakgrunn_hero',
                artikler: ['oversikt', 'bakgrunn'],
            },
            {
                tittel: 'Hvorfor tapte Hitler?',
                gjoer: 'Velg slaget som snudde krigen, og forsvar valget.',
                bilde: V + 'slaget-om-stalingrad-hero',
                artikler: ['slaget-om-storbritannia', 'slaget-om-stalingrad', 'd-dagen'],
            },
            {
                tittel: 'Hvordan kunne leirene finnes?',
                gjoer: 'En stille sak, uten spill. Følg stegene fra lov til leir.',
                bilde: 'lessons/andre-verdenskrig/konsentrasjonsleirene_hero',
                artikler: ['konsentrasjonsleirene'],
            },
            {
                tittel: 'Hva ville du gjort i Norge?',
                gjoer: 'Ta valgene folk måtte ta under okkupasjonen.',
                bilde: V + 'norge-under-okkupasjonen-hero',
                artikler: ['norge-under-okkupasjonen', 'krigsseilerne', 'brenningen-av-finnmark'],
            },
            {
                tittel: 'Ble oppgjøret rettferdig?',
                gjoer: 'Døm i ekte saker fra 1945, og se hva som skjedde.',
                bilde: V + 'landssvikoppgjoret-hero',
                artikler: ['landssvikoppgjoret', 'krigsbarna'],
            },
        ],
        storsak: {
            tittel: 'Kan det skje igjen?',
            gjoer: 'Bruk bevis fra alle fem sakene.',
            bilde: V2 + 'konsekvenser_hero',
            artikler: ['konsekvenser'],
        },
        sidespor: ['krigens-lop', 'teknologi', 'krigen-i-stillehavet'],
    },
    {
        id: 'kolonialisering',
        navn: 'Kolonitida',
        spoersmaal: 'Hvordan kunne noen få land ta nesten hele verden?',
        bilde: K2 + 'europa-erobrer-verden-hero',
        mappe: 'kolonialisering',
        saker: [
            {
                tittel: 'Hvorfor dro de ut?',
                gjoer: 'Du har ett skip og et lån. Finn veien til krydderet.',
                bilde: K2 + 'portugisisk-kolonialisering-hero',
                artikler: [
                    'verdenshandel-for-oppdagelsesreisene',
                    'portugisisk-kolonialisering',
                    'spansk-kolonialisering',
                ],
            },
            {
                tittel: 'Hvem tjente på slaveriet?',
                gjoer: 'Følg pengene rundt hele Atlanterhavet.',
                bilde: K2 + 'trekant-handel-hero',
                artikler: ['trekanthandelen', 'slaveriets-avskaffelse'],
            },
            {
                tittel: 'Kan et firma eie et land?',
                gjoer: 'Styr et selskap med egen hær, og se hva det gjør med folk.',
                bilde: K + 'eic-hero',
                artikler: ['voc', 'eic'],
            },
            {
                tittel: 'Hvem bodde der fra før?',
                gjoer: 'Les kartet slik de som bodde der, så det.',
                bilde: K + 'nordamerikas-urfolk-hero',
                artikler: [
                    'nordamerikas-urfolk',
                    'australia-og-aboriginerne',
                    'kapplopet-om-afrika',
                ],
            },
        ],
        storsak: {
            tittel: 'Hvem skylder hvem?',
            gjoer: 'Bruk bevis fra alle fire sakene.',
            bilde: K2 + 'europa-erobrer-verden-hero',
            artikler: ['europa-erobrer-verden'],
        },
        sidespor: ['britisk-imperium', 'fransk-kolonirike', 'irske-hungersnoden', 'boerkrigen'],
    },
];

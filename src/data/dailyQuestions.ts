// Dagens spørsmål øverst på Øving-siden. Ett bilde fra boka, tre svar.
// Alle elever får samme spørsmål samme dag, og lista går i ring.
// Nytt spørsmål: bildet må vise det du spør om, og svaret må stå i artikkelen.

export interface DailyQuestion {
    question: string;
    /** Bildet beskrevet uten å røpe svaret. */
    alt: string;
    image: string;
    answers: [string, string, string];
    /** Plassen til det riktige svaret i `answers`. */
    correct: 0 | 1 | 2;
    /** Vises når eleven har svart riktig. */
    explanation: string;
    article: string;
}

export const DAILY_QUESTIONS: DailyQuestion[] = [
    {
        question: 'Folket i Paris stormet dette fengselet. Hva het det?',
        alt: 'En mørk borg med høye tårn rager over hustakene i en gammel by',
        image: '/images/den-franske-revolusjon/stormingen-av-bastillen-hero.webp',
        answers: ['Tower', 'Bastillen', 'Versailles'],
        correct: 1,
        explanation: 'Det skjedde 14. juli 1789, da den franske revolusjonen begynte.',
        article: '/historie/den-franske-revolusjon/stormingen-av-bastillen',
    },
    {
        question: 'Hvem ledet disse mennene til Sydpolen først av alle?',
        alt: 'Fire menn i skinnklær går over isen med hunder og sleder',
        image: '/images/norge-i-moderne-tid/kapplopet-mot-sydpolen-hero.webp',
        answers: ['Fridtjof Nansen', 'Robert Scott', 'Roald Amundsen'],
        correct: 2,
        explanation: 'Amundsen og fire andre nådde Sydpolen i desember 1911, før Scott.',
        article: '/historie/norge-i-moderne-tid/kapplopet-mot-sydpolen',
    },
    {
        question: 'Hva ble pyramidene i Egypt brukt til?',
        alt: 'Arbeidere drar store steinblokker opp en rampe mot en halvferdig pyramide',
        image: '/images/historiens-store-gater/pyramidene-hero.webp',
        answers: ['Graver', 'Kornlagre', 'Festninger'],
        correct: 0,
        explanation: 'De var graver for kongene, som ble kalt faraoer.',
        article: '/historie/historiens-store-gater/pyramidene',
    },
    {
        question: 'Hva heter fjellet som begravde byen Pompeii?',
        alt: 'En romersk by med røde tak ligger foran et stort fjell i solnedgang',
        image: '/images/romerriket/hero-pompeii.webp',
        answers: ['Etna', 'Vesuv', 'Olympos'],
        correct: 1,
        explanation: 'Vulkanen Vesuv fikk et stort utbrudd i år 79, og asken dekket hele byen.',
        article: '/historie/romerriket/pompeii',
    },
    {
        question: 'Hvilken by ble delt i to av denne muren?',
        alt: 'En slitt betongmur med piggtråd på toppen og et vakttårn bak',
        image: '/images/lessons/den-kalde-krigen/berlinmuren.webp',
        answers: ['Wien', 'Praha', 'Berlin'],
        correct: 2,
        explanation: 'Muren delte Berlin fra 1961 til 1989.',
        article: '/historie/den-kalde-krigen/berlinmuren',
    },
    {
        question: 'Hvilket hus i Norge er dette?',
        alt: 'En stor, gul bygning med runde vinduer i kveldslys',
        image: '/images/lessons/styringsformer/stortinget_hero.webp',
        answers: ['Stortinget', 'Slottet', 'Nationaltheatret'],
        correct: 0,
        explanation: 'Her møtes de 169 representantene som folket har valgt.',
        article: '/samfunnskunnskap/styringsformer/stortinget',
    },
    {
        question: 'Hvorfor brukte skuespillerne i det gamle Hellas masker?',
        alt: 'Et stort utendørs teater er fullt av folk som ser på skuespillere i hvite klær',
        image: '/images/antikkens-hellas/gresk-teater-hero.webp',
        answers: [
            'For å holde sola unna',
            'For å spille flere roller',
            'Fordi ansikter var forbudt',
        ],
        correct: 1,
        explanation: 'Med en ny maske kunne samme skuespiller komme ut igjen som en annen person.',
        article: '/historie/antikkens-hellas/gresk-teater',
    },
    {
        question: 'Hvilket år sank Titanic?',
        alt: 'Et stort passasjerskip med fire skorsteiner seiler om natta',
        image: '/images/industriell-revolusjon/titanic-hero.webp',
        answers: ['1812', '1945', '1912'],
        correct: 2,
        explanation: 'Skipet traff et isfjell i april 1912 og sank på sin første tur.',
        article: '/historie/industriell-revolusjon/titanic',
    },
    {
        question: 'Hva ble skrevet i dette huset våren 1814?',
        alt: 'Et stort, hvitt trehus med flaggstang foran og grønne trær rundt',
        image: '/images/styringsformer/grunnloven-hero.webp',
        answers: ['Grunnloven', 'Nasjonalsangen', 'Den første norske avisa'],
        correct: 0,
        explanation: '112 menn skrev Grunnloven på Eidsvoll. Det tok dem fem uker.',
        article: '/samfunnskunnskap/styringsformer/grunnloven',
    },
    {
        question: 'Hva kalles denne typen kirke?',
        alt: 'En mørk trekirke med mange bratte tak og spir mellom fjell',
        image: '/images/norsk-middelalder/stavkirkene-hero.webp',
        answers: ['Katedral', 'Stavkirke', 'Korskirke'],
        correct: 1,
        explanation: 'I middelalderen stod det trolig minst 750 stavkirker i Norge.',
        article: '/historie/norsk-middelalder/stavkirkene',
    },
    {
        question: 'Hvor gikk soldatene i land på D-dagen?',
        alt: 'Soldater i små båter er på vei mot en strand under grå himmel',
        image: '/images/andre-verdenskrig/d-dagen-hero.webp',
        answers: ['Sicilia', 'Nord-Norge', 'Normandie'],
        correct: 2,
        explanation: '156 000 soldater gikk i land på fem strender i Frankrike 6. juni 1944.',
        article: '/historie/andre-verdenskrig/d-dagen',
    },
    {
        question: 'Denne romeren ble drept i år 44 fvt. Hva het han?',
        alt: 'En alvorlig mann i brystplate av bronse og rød kappe',
        image: '/images/romerriket/caesar-hero.webp',
        answers: ['Julius Cæsar', 'Keiser Nero', 'Marcus Aurelius'],
        correct: 0,
        explanation:
            'Han ble drept av senatorer i mars. De var redde for at han fikk for mye makt.',
        article: '/historie/romerriket/caesar',
    },
    {
        question: 'Hvilken elv ville disse menneskene redde?',
        alt: 'En stor gruppe mennesker, mange i samiske kofter, står i snøen med plakater',
        image: '/images/norge-i-moderne-tid/samiske-rettigheter-hero.webp',
        answers: ['Glomma', 'Altaelva', 'Tanaelva'],
        correct: 1,
        explanation: 'De tapte kampen om elva, men samene fikk flere rettigheter etterpå.',
        article: '/historie/norge-i-moderne-tid/samiske-rettigheter',
    },
    {
        question: 'Hvem samlet krigere som disse til et stort rike?',
        alt: 'Tusenvis av ryttere med spyd og buer rir over en støvete slette',
        image: '/images/history/mongolske-riket-hero.webp',
        answers: ['Aleksander den store', 'Napoleon', 'Djengis Khan'],
        correct: 2,
        explanation: 'Mongolriket ble det største sammenhengende riket i historien.',
        article: '/historie/middelalderen/mongolske-riket',
    },
];

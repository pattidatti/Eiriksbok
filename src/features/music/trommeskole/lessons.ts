import type { BandId } from './band';
import { groove, meter, song, type Groove } from './groove';

/* Alle øvelsene, i den rekkefølgen de bør læres. Tempoet er det øvelsen skal ende på. */

export interface Lesson {
    id: string;
    name: string;
    /** Full fart. Eleven begynner saktere. */
    bpm: number;
    groove: Groove;
    band: BandId;
    /** Hva kroppen skal gjøre. Én eller to korte setninger. */
    tip: string;
    /** Så mange takter varer en runde minst. */
    bars?: number;
    /** En hel låt i stedet for en rytme som går i ring. */
    concert?: boolean;
}

export interface Level {
    id: number;
    name: string;
    text: string;
    lessons: Lesson[];
}

const FOUR_8 = meter(4, 2);
const FOUR_16 = meter(4, 4);
const TRIPLETS = meter(4, 3);

/* --- Biter som konsertene er satt sammen av ------------------------------------------- */

const beat8 = groove(FOUR_8, { h: 'xxxxxxxx', s: '--x---x-', k: 'x---x---' });
const rock16 = { h: 'x-x-x-x-x-x-x-x-', s: '----x-------x---', k: 'x-------x-------' };
const end8 = groove(FOUR_8, { c: 'X-------', k: 'x-------' });
const end16 = groove(FOUR_16, { c: 'X---------------', k: 'x---------------' });
const end3 = groove(TRIPLETS, { c: 'X-----------', k: 'x-----------' });

const ghostFunk = groove(FOUR_16, {
    h: 'x-x-x-x-x-x-x-x-',
    s: '----X--g-g--X--g',
    k: 'x-x-------x-----',
});
const linear = groove(FOUR_16, {
    h: '-xx--x-xx--x-xx-',
    s: '----X-g--g--X--g',
    k: 'x--x------x-----',
});
const doubleKick = groove(FOUR_16, {
    h: 'x---x---x---x---',
    s: '----X-------X---',
    k: 'xxxxxxxxxxxxxxxx',
});
const roundTheKit = groove(FOUR_16, {
    s: 'xxxx------------',
    t: '----xxxx--------',
    m: '--------xxxx----',
    f: '------------xxxx',
    hand: 'HVHVHVHVHVHVHVHV',
});
const shuffle = groove(TRIPLETS, {
    h: 'x-xx-xx-xx-x',
    s: '---X-----X--',
    k: 'x-----x-----',
});
const tripletFill = groove(TRIPLETS, {
    h: 'x-xx-x------',
    s: '---X--xxx---',
    f: '---------xxx',
    k: 'x-----------',
});

export const LEVELS: Level[] = [
    {
        id: 1,
        name: 'Din første beat',
        text: 'Tre trommer er nok. Etter noen minutter spiller du en ekte rockebeat.',
        lessons: [
            {
                id: 'stortromma',
                name: 'Stortromma',
                bpm: 90,
                bars: 4,
                band: 'rock',
                groove: groove(FOUR_8, { k: 'x---x---' }),
                tip: 'Spill stortromma på 1 og 3. Tell høyt: én, to, tre, fire. På et ekte sett er det høyre fot som slår.',
            },
            {
                id: 'skarpen',
                name: 'Skarptromma',
                bpm: 90,
                bars: 4,
                band: 'rock',
                groove: groove(FOUR_8, { s: '--x---x-' }),
                tip: 'Skarptromma svarer på 2 og 4. Det er der publikum klapper. Hold stikka løst, så den spretter opp igjen.',
            },
            {
                id: 'bom-klapp',
                name: 'Bom, klapp',
                bpm: 90,
                bars: 4,
                band: 'rock',
                groove: groove(FOUR_8, { s: '--x---x-', k: 'x---x---' }),
                tip: 'Foten og hånda bytter på: bom, klapp, bom, klapp. Bare én tromme om gangen.',
            },
            {
                id: 'hihaten',
                name: 'Hi-haten',
                bpm: 90,
                bars: 4,
                band: 'rock',
                groove: groove(FOUR_8, { h: 'xxxxxxxx' }),
                tip: 'Hi-haten tikker jevnt som en klokke. Tell: 1 og 2 og 3 og 4 og.',
            },
            {
                id: 'to-hender',
                name: 'To hender',
                bpm: 85,
                bars: 4,
                band: 'rock',
                groove: groove(FOUR_8, { h: 'xxxxxxxx', s: '--x---x-' }),
                tip: 'Hi-haten går hele tiden. På 2 og 4 slår den andre hånda på skarptromma samtidig.',
            },
            {
                id: 'hihat-fot',
                name: 'Hånd og fot',
                bpm: 85,
                bars: 4,
                band: 'rock',
                groove: groove(FOUR_8, { h: 'xxxxxxxx', k: 'x---x---' }),
                tip: 'Nå er det foten som blir med hi-haten, på 1 og 3. La hånda gå av seg selv.',
            },
            {
                id: 'rockebeat',
                name: 'Rockebeaten',
                bpm: 90,
                bars: 8,
                band: 'rock',
                groove: beat8,
                tip: 'Her er den. Tusenvis av låter bruker denne beaten. Er det mye på en gang? Ta «Steg for steg» først.',
            },
            {
                id: 'konsert-1',
                name: 'Konsert: Garasjen',
                bpm: 96,
                band: 'rock',
                concert: true,
                groove: song([
                    ['Intro', groove(FOUR_8, { h: 'xxxxxxxx' }), 2],
                    ['Vers', beat8, 4],
                    ['Stille del', groove(FOUR_8, { s: '--x---x-', k: 'x---x---' }), 2],
                    ['Refreng', beat8, 4],
                    ['Slutt', end8],
                ]),
                tip: 'Din første låt med band. Slutten er ett stort slag på crash og stortromme.',
            },
        ],
    },
    {
        id: 2,
        name: 'Flere beats',
        text: 'Hendene gjør det samme. Foten finner på noe nytt.',
        lessons: [
            {
                id: 'ekstra-fot',
                name: 'Et ekstra spark',
                bpm: 100,
                band: 'pop',
                groove: groove(FOUR_8, { h: 'xxxxxxxx', s: '--x---x-', k: 'x---xx--' }),
                tip: 'Stortromma får et ekstra slag rett etter 3. Si «bom, klapp, bom-bom, klapp».',
            },
            {
                id: 'spark-foer',
                name: 'Spark mellom slagene',
                bpm: 100,
                band: 'pop',
                groove: groove(FOUR_8, { h: 'xxxxxxxx', s: '--x---x-', k: 'x--xx---' }),
                tip: 'Foten slår på «og» etter 2, og så rett på 3. Hi-haten viser deg hvor «og» er.',
            },
            {
                id: 'crash-paa-en',
                name: 'Crash på 1',
                bpm: 100,
                band: 'rock',
                groove: groove(FOUR_8, {
                    c: 'X------- --------',
                    h: '-xxxxxxx xxxxxxxx',
                    s: '--x---x- --x---x-',
                    k: 'x---x--- x---xx--',
                }),
                tip: 'Crashen sier at noe nytt begynner. Flytt hånda fort tilbake til hi-haten.',
            },
            {
                id: 'ride-beat',
                name: 'Over på ride',
                bpm: 104,
                band: 'rock',
                groove: groove(FOUR_8, { r: 'xxxxxxxx', s: '--x---x-', k: 'x---xx--' }),
                tip: 'Mange bytter fra hi-hat til ride i refrenget. Da løfter hele låta seg.',
            },
            {
                id: 'aapen-hihat',
                name: 'Åpen hi-hat',
                bpm: 100,
                band: 'pop',
                groove: groove(FOUR_8, { h: 'xxxxxxxo', s: '--x---x-', k: 'x---x---' }),
                tip: 'På det siste slaget løfter du venstre fot, så hi-haten freser. Lukk den igjen på 1.',
            },
            {
                id: 'disko',
                name: 'Disko',
                bpm: 116,
                band: 'disko',
                groove: groove(FOUR_8, { h: 'xoxoxoxo', s: '--x---x-', k: 'x-x-x-x-' }),
                tip: 'Stortromma går på alle fire slagene. Hi-haten freser midt mellom dem.',
            },
            {
                id: 'halv-fart',
                name: 'Halv fart',
                bpm: 130,
                band: 'metal',
                groove: groove(FOUR_8, { h: 'xxxxxxxx', s: '----X---', k: 'x--x----' }),
                tip: 'Skarptromma kommer bare på 3. Tempoet er det samme, men alt føles tungt og tregt.',
            },
            {
                id: 'konsert-2',
                name: 'Konsert: Skolefesten',
                bpm: 108,
                band: 'pop',
                concert: true,
                groove: song([
                    ['Vers', groove(FOUR_8, { h: 'xxxxxxxx', s: '--x---x-', k: 'x---xx--' }), 4],
                    ['Oppbygging', groove(FOUR_8, { h: 'xxxxxxxx', k: 'x-x-x-x-' }), 2],
                    [
                        'Refreng',
                        groove(FOUR_8, {
                            c: 'X------- --------',
                            r: '-xxxxxxx xxxxxxxx',
                            s: '--x---x- --x---x-',
                            k: 'x--xx--- x--xx---',
                        }),
                        2,
                    ],
                    ['Disko', groove(FOUR_8, { h: 'xoxoxoxo', s: '--x---x-', k: 'x-x-x-x-' }), 4],
                    ['Slutt', end8],
                ]),
                tip: 'Fire deler med hver sin beat. Banen viser hvilken del som kommer.',
            },
        ],
    },
    {
        id: 3,
        name: 'Fills',
        text: 'Korte løp på trommene som binder delene i en låt sammen.',
        lessons: [
            {
                id: 'sekstendeler',
                name: 'Fire på hvert slag',
                bpm: 80,
                bars: 4,
                band: 'rock',
                groove: groove(FOUR_16, {
                    s: 'xxxxxxxxxxxxxxxx',
                    hand: 'HVHVHVHVHVHVHVHV',
                }),
                tip: 'Høyre, venstre, høyre, venstre. Tell «1 e og a, 2 e og a». Begge hendene skal låte likt.',
            },
            {
                id: 'rundt-settet',
                name: 'Rundt settet',
                bpm: 80,
                bars: 4,
                band: 'rock',
                groove: roundTheKit,
                tip: 'Fire slag på hver tromme, fra skarptromma og mot høyre. Høyre hånd starter på hver.',
            },
            {
                id: 'fill-paa-fire',
                name: 'Fill på 4',
                bpm: 90,
                band: 'rock',
                groove: groove(FOUR_16, {
                    h: `${rock16.h} x-x-x-x-x-x-----`,
                    s: `${rock16.s} ----x-------xxxx`,
                    k: `${rock16.k} ${rock16.k}`,
                }),
                tip: 'Vanlig beat i to takter, men det siste slaget blir fire raske. Kom i takt igjen på 1.',
            },
            {
                id: 'aattedels-fill',
                name: 'Ned trappa',
                bpm: 96,
                band: 'rock',
                groove: groove(FOUR_16, {
                    c: 'X--------------- ----------------',
                    h: '--x-x-x-x-x-x-x- x-x-x-x---------',
                    s: '----x-------x--- ----x---x-------',
                    t: '---------------- ----------x-----',
                    m: '---------------- ------------x---',
                    f: '---------------- --------------x-',
                    k: 'x-------x------- x---------------',
                }),
                tip: 'Skarp, lys tam, mørk tam, gulvtam. Fire rolige slag nedover, og så crash på 1.',
            },
            {
                id: 'to-slags-fill',
                name: 'To slag med fart',
                bpm: 90,
                band: 'rock',
                groove: groove(FOUR_16, {
                    c: 'X--------------- ----------------',
                    h: '--x-x-x-x-x-x-x- x-x-x-x---------',
                    s: '----x-------x--- ----x---xx------',
                    t: '---------------- ----------xx----',
                    m: '---------------- ------------xx--',
                    f: '---------------- --------------xx',
                    k: 'x-------x------- x---------------',
                }),
                tip: 'To raske slag på hver tromme. Tenk på hvor hånda skal, før den drar.',
            },
            {
                id: 'fill-med-fot',
                name: 'Foten er med',
                bpm: 90,
                band: 'rock',
                groove: groove(FOUR_16, {
                    c: 'X--------------- ----------------',
                    h: '--x-x-x-x-x-x-x- x-x-x-x---------',
                    s: '----x-------x--- ----x---xx------',
                    f: '---------------- ------------xx--',
                    k: 'x-------x------- x---------xx--xx',
                }),
                tip: 'To med hendene, to med foten. Det høres mye raskere ut enn det er.',
            },
            {
                id: 'konsert-3',
                name: 'Konsert: Byfesten',
                bpm: 100,
                band: 'rock',
                concert: true,
                groove: song([
                    ['Vers', groove(FOUR_16, rock16), 3],
                    [
                        'Fill',
                        groove(FOUR_16, {
                            h: 'x-x-x-x-x-x-----',
                            s: '----x-------xxxx',
                            k: rock16.k,
                        }),
                    ],
                    [
                        'Refreng',
                        groove(FOUR_16, {
                            c: 'X---------------',
                            r: '--x-x-x-x-x-x-x-',
                            s: '----x-------x---',
                            k: 'x-----x-x-------',
                        }),
                        3,
                    ],
                    [
                        'Fill',
                        groove(FOUR_16, {
                            h: 'x-x-x-x---------',
                            s: '----x---xx------',
                            t: '----------xx----',
                            m: '------------xx--',
                            f: '--------------xx',
                            k: 'x---------------',
                        }),
                    ],
                    ['Vers', groove(FOUR_16, rock16), 3],
                    ['Fill', roundTheKit],
                    ['Slutt', end16],
                ]),
                tip: 'Hver fill leder rett inn i neste del. Ikke stopp om du bommer. Finn 1 og fortsett.',
            },
        ],
    },
    {
        id: 4,
        name: 'Raske hender',
        text: 'Øvelser som alle gode trommeslagere varmer opp med. Bokstavene viser hvilken hånd: H er høyre, V er venstre.',
        lessons: [
            {
                id: 'aksenter',
                name: 'Harde og myke slag',
                bpm: 90,
                bars: 4,
                band: 'ballade',
                groove: groove(FOUR_16, {
                    s: 'XxxxXxxxXxxxXxxx',
                    hand: 'HVHVHVHVHVHVHVHV',
                }),
                tip: 'Det første av fire slag er hardt, resten er myke. Løft stikka høyt bare til det harde.',
            },
            {
                id: 'doble-slag',
                name: 'Doble slag',
                bpm: 90,
                bars: 4,
                band: 'ballade',
                groove: groove(FOUR_16, {
                    s: 'xxxxxxxxxxxxxxxx',
                    hand: 'HHVVHHVVHHVVHHVV',
                }),
                tip: 'To med høyre, to med venstre. La stikka sprette til slag nummer to.',
            },
            {
                id: 'paradiddle',
                name: 'Paradiddle',
                bpm: 90,
                bars: 4,
                band: 'ballade',
                groove: groove(FOUR_16, {
                    s: 'XxxxXxxxXxxxXxxx',
                    hand: 'HVHHVHVVHVHHVHVV',
                }),
                tip: 'Høyre, venstre, høyre, høyre. Så motsatt. Si «pa-ra-did-dle» mens du spiller.',
            },
            {
                id: 'flytt-aksenten',
                name: 'Flytt trykket',
                bpm: 85,
                bars: 4,
                band: 'ballade',
                groove: groove(FOUR_16, {
                    s: 'XxxxxXxxxxXxxxxX',
                    hand: 'HVHVHVHVHVHVHVHV',
                }),
                tip: 'Det harde slaget flytter seg ett hakk for hvert slag. Tell «1 e og a» og følg det.',
            },
            {
                id: 'flam',
                name: 'Flam',
                bpm: 90,
                bars: 4,
                band: 'rock',
                groove: groove(FOUR_8, { s: 'f-f-f-f-', hand: 'H-V-H-V-' }),
                tip: 'To hender nesten samtidig: et lite slag rett før det store. Det skal høres ut som ett tykt slag.',
            },
            {
                id: 'paradiddle-settet',
                name: 'Paradiddle på settet',
                bpm: 85,
                bars: 4,
                band: 'rock',
                groove: groove(FOUR_16, {
                    s: '-xxx-xxx-xxx-xxx',
                    t: '----X-------X---',
                    f: 'X-------X-------',
                    hand: 'HVHHVHVVHVHHVHVV',
                }),
                tip: 'Samme paradiddle, men de harde slagene flytter til tammene. Høyre hånd tar gulvtammen, venstre tar den lyse.',
            },
            {
                id: 'seksere',
                name: 'Seks på slaget',
                bpm: 65,
                bars: 4,
                band: 'ballade',
                groove: groove(meter(4, 6), {
                    s: 'XxxxxX XxxxxX XxxxxX XxxxxX',
                    hand: 'HVVHHV HVVHHV HVVHHV HVVHHV',
                }),
                tip: 'Ett hardt, fire myke, ett hardt. Mønsteret er H V V H H V. Ta det veldig sakte først.',
            },
            {
                id: 'virvel',
                name: 'Virvel',
                bpm: 60,
                bars: 4,
                band: 'ballade',
                groove: groove(meter(4, 8), {
                    s: 'xxxxxxxx x------- xxxxxxxx x-------',
                    hand: 'HHVVHHVV H------- HHVVHHVV H-------',
                }),
                tip: 'Doble slag så fort at de smelter sammen. Hendene er løse, og stikkene spretter selv.',
            },
        ],
    },
    {
        id: 5,
        name: 'Små slag, stor groove',
        text: 'Funk og hiphop. De stille slagene mellom de sterke får folk til å danse.',
        lessons: [
            {
                id: 'hihat-16',
                name: 'Begge hender på hi-hat',
                bpm: 90,
                band: 'pop',
                groove: groove(FOUR_16, {
                    h: 'xxxx-xxxxxxx-xxx',
                    s: '----X-------X---',
                    k: 'x-------x-------',
                    hand: 'HVHVHVHVHVHVHVHV',
                }),
                tip: 'Hendene bytter på hi-haten. På 2 og 4 hopper høyre hånd ned på skarptromma.',
            },
            {
                id: 'rask-fot',
                name: 'Rask fot',
                bpm: 92,
                band: 'funk',
                groove: groove(FOUR_16, {
                    h: 'x-x-x-x-x-x-x-x-',
                    s: '----X-------X---',
                    k: 'x------xx-------',
                }),
                tip: 'Foten slår rett før 3, og så på 3. Det første slaget ligger mellom to slag på hi-haten.',
            },
            {
                id: 'boom-bap',
                name: 'Boom bap',
                bpm: 90,
                band: 'hiphop',
                groove: groove(FOUR_16, {
                    h: 'x-x-x-x-x-x-x-x-',
                    s: '----X-------X---',
                    k: 'x--x------x-----',
                }),
                tip: 'Hiphop fra 90-tallet. Len deg litt bakover i takten, og slå hardt på skarptromma.',
            },
            {
                id: 'spokelser',
                name: 'Spøkelsesslag',
                bpm: 88,
                band: 'funk',
                groove: groove(FOUR_16, {
                    h: 'x-x-x-x-x-x-x-x-',
                    s: '----X--g-g--X--g',
                    k: 'x-------x-------',
                }),
                tip: 'De små slagene skal nesten ikke høres. Løft stikka bare noen centimeter over skinnet.',
            },
            {
                id: 'funk',
                name: 'Funk',
                bpm: 96,
                band: 'funk',
                groove: ghostFunk,
                tip: 'Spøkelsesslag sammen med en travel fot. Slå 2 og 4 hardt og alt det andre mykt.',
            },
            {
                id: 'funk-aapen',
                name: 'Fres på hi-haten',
                bpm: 98,
                band: 'funk',
                groove: groove(FOUR_16, {
                    h: 'x-x-x-o-x-x-x-o-',
                    s: '----X--g-g--X---',
                    k: 'x-x-----x-x-----',
                }),
                tip: 'Åpne hi-haten på «og» etter 2 og 4. Lukk den på neste slag, så fresen blir kort.',
            },
            {
                id: 'konsert-4',
                name: 'Konsert: Funkklubben',
                bpm: 96,
                band: 'funk',
                concert: true,
                groove: song([
                    [
                        'Vers',
                        groove(FOUR_16, {
                            h: 'x-x-x-x-x-x-x-x-',
                            s: '----X-------X---',
                            k: 'x------xx-------',
                        }),
                        4,
                    ],
                    ['Funk', ghostFunk, 3],
                    [
                        'Fill',
                        groove(FOUR_16, {
                            h: 'x-x-x-x---------',
                            s: '----X---xx--xx--',
                            f: '--------------xx',
                            k: 'x---------xx----',
                        }),
                    ],
                    [
                        'Refreng',
                        groove(FOUR_16, {
                            h: 'x-x-x-o-x-x-x-o-',
                            s: '----X--g-g--X---',
                            k: 'x-x-----x-x-----',
                        }),
                        4,
                    ],
                    ['Slutt', end16],
                ]),
                tip: 'Bandet er stramt, og det må du også være. De myke slagene er viktigere enn de harde.',
            },
        ],
    },
    {
        id: 6,
        name: 'Swing og treere',
        text: 'Hvert slag er delt i tre. Da begynner musikken å gynge.',
        lessons: [
            {
                id: 'trioler',
                name: 'Tre på hvert slag',
                bpm: 90,
                bars: 4,
                band: 'shuffle',
                groove: groove(TRIPLETS, { s: 'XxxXxxXxxXxx', hand: 'HVHVHVHVHVHV' }),
                tip: 'Tre like slag på hvert slag. Det harde slaget bytter hånd hver gang: høyre, venstre, høyre, venstre.',
            },
            {
                id: 'shuffle',
                name: 'Shuffle',
                bpm: 112,
                band: 'shuffle',
                groove: shuffle,
                tip: 'Dropp det midterste av de tre slagene. Da humper hi-haten av gårde: dam, da-dam, da-dam.',
            },
            {
                id: 'sakte-blues',
                name: 'Sakte blues',
                bpm: 60,
                band: 'shuffle',
                groove: groove(TRIPLETS, {
                    h: 'xxxxxxxxxxxx',
                    s: '---X-----X--',
                    k: 'x----xx-----',
                }),
                tip: 'Alle tre slagene er med på hi-haten. Det er sakte, så hold igjen og gi hvert slag tid.',
            },
            {
                id: 'seks-aattedeler',
                name: 'Seks i takten',
                bpm: 150,
                band: 'seks',
                groove: groove(meter(6, 1, 8, [3, 3]), { h: 'xxxxxx', s: '---X--', k: 'x----x' }),
                tip: 'Tell til seks. Stortromma er på 1, skarptromma på 4. Mange rolige ballader går slik.',
            },
            {
                id: 'jazz-ride',
                name: 'Jazz på ride',
                bpm: 120,
                band: 'jazz',
                groove: groove(TRIPLETS, { h: '---p-----p--', r: 'x--x-xx--x-x' }),
                tip: 'I jazz er det riden som bærer musikken: ding, ding-a-ding. Hi-haten lukkes med foten på 2 og 4.',
            },
            {
                id: 'jazz-samtale',
                name: 'Svar bandet',
                bpm: 120,
                band: 'jazz',
                groove: groove(TRIPLETS, {
                    h: '---p-----p-- ---p-----p--',
                    r: 'x--x-xx--x-x x--x-xx--x-x',
                    s: '-----x------ --------x---',
                    k: '------------ -----x------',
                }),
                tip: 'Riden går hele tiden. Skarptromma og stortromma legger inn små kommentarer.',
            },
            {
                id: 'jazzvals',
                name: 'Jazzvals',
                bpm: 130,
                band: 'vals',
                groove: groove(meter(3, 3), { h: '---p-----', r: 'x--x-xx--', k: 'x--------' }),
                tip: 'Bare tre slag i takten. Kjenn hvordan alt faller ned på 1.',
            },
            {
                id: 'triol-fill',
                name: 'Fill med treere',
                bpm: 104,
                band: 'shuffle',
                groove: groove(TRIPLETS, {
                    h: 'x-xx-xx-xx-x x-xx-x------',
                    s: '---X-----X-- ---X--xxx---',
                    f: '------------ ---------xxx',
                    k: 'x-----x----- x-----------',
                }),
                tip: 'Tre på skarptromma, tre på gulvtammen, og rett inn i beaten igjen.',
            },
            {
                id: 'konsert-5',
                name: 'Konsert: Blueskjelleren',
                bpm: 108,
                band: 'shuffle',
                concert: true,
                groove: song([
                    ['Vers', shuffle, 3],
                    ['Fill', tripletFill],
                    [
                        'Refreng',
                        groove(TRIPLETS, {
                            r: 'x-xx-xx-xx-x',
                            s: '---X-----X--',
                            k: 'x----xx-----',
                        }),
                        3,
                    ],
                    ['Fill', tripletFill],
                    ['Vers', shuffle, 3],
                    [
                        'Fill',
                        groove(TRIPLETS, {
                            s: 'xxxxxx------',
                            t: '------xxx---',
                            f: '---------xxx',
                        }),
                    ],
                    ['Slutt', end3],
                ]),
                tip: 'Hold gyngen gjennom hele låta. Fillene skal gynge like mye som beaten.',
            },
        ],
    },
    {
        id: 7,
        name: 'Verden rundt',
        text: 'Åtte rytmer som hver har sin egen historie. Kan du dem, kan du spille med hvem som helst.',
        lessons: [
            {
                id: 'reggae',
                name: 'Reggae',
                bpm: 76,
                band: 'reggae',
                groove: groove(FOUR_16, {
                    h: 'x-x-x-x-x-x-x-x-',
                    s: '--------r-------',
                    k: '--------x-------',
                }),
                tip: 'Fra Jamaica. Slag 1 er tomt! Fot og kantslag kommer sammen på 3. Kantslag: legg stikka over tromma og slå på kanten.',
            },
            {
                id: 'motown',
                name: 'Motown',
                bpm: 124,
                band: 'pop',
                groove: groove(FOUR_8, { h: 'xxxxxxxx', s: 'X-X-X-X-', k: 'x--xx--x' }),
                tip: 'Fra Detroit på 60-tallet. Skarptromma slår på alle fire slagene og driver låta fram.',
            },
            {
                id: 'tog',
                name: 'Togbeaten',
                bpm: 100,
                band: 'ballade',
                groove: groove(FOUR_16, {
                    s: 'xxXxxxXxxxXxxxXx',
                    k: 'x---x---x---x---',
                    hand: 'HVHVHVHVHVHVHVHV',
                }),
                tip: 'Country som høres ut som et damplokomotiv. Trykket ligger på «og» hver gang.',
            },
            {
                id: 'punk',
                name: 'Punk',
                bpm: 170,
                band: 'rock',
                groove: groove(FOUR_8, { h: 'x-x-x-x-', s: '-X-X-X-X', k: 'x-x-x-x-' }),
                tip: 'Fot og hånd bytter på så fort du klarer. Slapp av i skuldrene, ellers blir du stiv.',
            },
            {
                id: 'bossa',
                name: 'Bossa nova',
                bpm: 68,
                band: 'bossa',
                groove: groove(FOUR_16, {
                    h: 'x-x-x-x-x-x-x-x-',
                    s: 'r--r--r---r--r--',
                    k: 'x--xx--xx--xx--x',
                }),
                tip: 'Fra Brasil. Lær foten først, så hi-haten, og til slutt kantslaget oppå. Spill mykt.',
            },
            {
                id: 'samba',
                name: 'Samba',
                bpm: 100,
                band: 'bossa',
                groove: groove(FOUR_16, {
                    r: 'x-xxx-xxx-xxx-xx',
                    s: '--X--g-X--X--g-X',
                    k: 'x--xx--xx--xx--x',
                }),
                tip: 'Karneval i Rio. Foten ruller som i bossa nova, bare raskere. Tenk store buer, ikke enkeltslag.',
            },
            {
                id: 'afrobeat',
                name: 'Afrobeat',
                bpm: 104,
                band: 'funk',
                groove: groove(FOUR_16, {
                    h: 'x-xxx-xxx-xxx-xx',
                    s: '----g--X--g---X-',
                    k: 'x-----x---x-----',
                }),
                tip: 'Fra Nigeria. Hendene og føttene er som fire folk som snakker sammen. Ingen spiller det samme.',
            },
            {
                id: 'drum-n-bass',
                name: 'Drum and bass',
                bpm: 160,
                band: 'hiphop',
                groove: groove(FOUR_16, {
                    h: 'x-x-x-x-x-x-x-x-',
                    s: '----X--g-g--X---',
                    k: 'x---------x-----',
                }),
                tip: 'Laget av maskiner i England, men du kan spille det selv. Lett hånd på hi-haten, ellers blir du sliten.',
            },
        ],
    },
    {
        id: 8,
        name: 'Proff',
        text: 'Dette øver proffene på. Start på laveste fart, og regn med å bruke flere dager på hver øvelse.',
        lessons: [
            {
                id: 'forskjovet',
                name: 'Skjev beat',
                bpm: 96,
                band: 'hiphop',
                groove: groove(FOUR_16, {
                    h: 'x-x-x-x-x-x-x-x-',
                    s: '----X---------X-',
                    k: 'x--x----x-x-----',
                }),
                tip: 'Det siste skarpslaget kommer for sent med vilje. Hold hi-haten helt jevn, så snubler lytteren og ikke du.',
            },
            {
                id: 'halvtempo-shuffle',
                name: 'Shuffle i halv fart',
                bpm: 100,
                band: 'shuffle',
                groove: groove(TRIPLETS, {
                    h: 'x-xx-xx-xx-x',
                    s: '-g--g-Xg--g-',
                    k: 'x----x--x---',
                }),
                tip: 'En av de vanskeligste groovene som finnes. Spøkelsesslagene fyller hullene i hi-haten. Bare 3 skal være hard.',
            },
            {
                id: 'linear',
                name: 'Én om gangen',
                bpm: 90,
                band: 'funk',
                groove: linear,
                tip: 'Ingen trommer treffer samtidig, men til sammen fyller de alle rutene. Lær den i «Steg for steg».',
            },
            {
                id: 'paradiddle-groove',
                name: 'Paradiddle som groove',
                bpm: 92,
                band: 'funk',
                groove: groove(FOUR_16, {
                    h: 'x-xx-x--x-xx-x--',
                    s: '-g--X-gg-g--X-gg',
                    k: 'x--x----x-x-----',
                    hand: 'HVHHVHVVHVHHVHVV',
                }),
                tip: 'Høyre hånd er på hi-haten, venstre på skarptromma. Hendene spiller paradiddle hele tiden.',
            },
            {
                id: 'fem-fire',
                name: 'Fem slag i takten',
                bpm: 116,
                band: 'fem',
                groove: groove(meter(5, 2), { h: 'xxxxxxxxxx', s: '----X---X-', k: 'x--x--x---' }),
                tip: 'Tell til fem: først tre slag, så to. Det første slaget er alltid stortromme.',
            },
            {
                id: 'sju-aatte',
                name: 'Sju slag i takten',
                bpm: 200,
                band: 'sju',
                groove: groove(meter(7, 1, 8, [2, 2, 3]), {
                    h: 'xxxxxxx',
                    s: '--X---X',
                    k: 'x---x--',
                }),
                tip: 'Tell «1 2, 1 2, 1 2 3». Det føles som om noen klippet bort siste slag i takten.',
            },
            {
                id: 'tre-mot-fire',
                name: 'Tre mot fire',
                bpm: 80,
                bars: 4,
                band: 'jazz',
                groove: groove(TRIPLETS, {
                    s: 'x---x---x---',
                    r: 'x--x--x--x--',
                    k: 'x-----------',
                }),
                tip: 'Høyre hånd spiller fire jevne slag. Venstre spiller tre jevne på samme tid. De møtes bare på 1.',
            },
            {
                id: 'dobbel-fot',
                name: 'Dobbel basstromme',
                bpm: 120,
                band: 'metal',
                groove: doubleKick,
                tip: 'Føttene spiller fire på hvert slag, ofte med to pedaler. Bygg farten sakte, og slapp av i leggene.',
            },
            {
                id: 'blast',
                name: 'Blastbeat',
                bpm: 130,
                band: 'metal',
                groove: groove(FOUR_16, {
                    h: 'x-x-x-x-x-x-x-x-',
                    s: '-x-x-x-x-x-x-x-x',
                    k: 'x-x-x-x-x-x-x-x-',
                }),
                tip: 'Norsk black metal er kjent for denne. Små, lette slag. Bruker du kraft, holder du ikke én takt.',
            },
            {
                id: 'solo-fill',
                name: 'Solofill',
                bpm: 70,
                band: 'rock',
                groove: groove(meter(4, 6), {
                    c: 'X----- ------ ------ ------ ------ ------ ------ ------',
                    h: '---x-- x--x-- x--x-- x--x-- ------ ------ ------ ------',
                    s: '------ X----- ------ X----- xxxx-- ------ ------ ------',
                    t: '------ ------ ------ ------ ------ xxxx-- ------ ------',
                    m: '------ ------ ------ ------ ------ ------ xxxx-- ------',
                    f: '------ ------ ------ ------ ------ ------ ------ xxxx--',
                    k: 'x----- ------ x----- ------ ----xx ----xx ----xx ----xx',
                }),
                tip: 'Fire med hendene, to med foten, hele veien nedover. Slik høres de store trommesoloene ut.',
            },
            {
                id: 'konsert-6',
                name: 'Konsert: Hovedscenen',
                bpm: 100,
                band: 'metal',
                concert: true,
                groove: song([
                    ['Åpning', roundTheKit],
                    ['Vers', ghostFunk, 4],
                    [
                        'Refreng',
                        groove(FOUR_16, {
                            c: 'X--------------- ----------------',
                            r: '--x-x-x-x-x-x-x- x-x-x-x-x-x-x-x-',
                            s: '--------X------- --------X-------',
                            k: 'x-----x---x----- x-----x---x-----',
                        }),
                        2,
                    ],
                    ['Solo', linear, 4],
                    ['Full gass', doubleKick, 3],
                    ['Fill', roundTheKit],
                    ['Slutt', end16],
                ]),
                tip: 'Alt du har lært, i én låt. Klarer du denne på full fart, er du en trommeslager folk vil spille med.',
            },
        ],
    },
];

export const LESSONS: Lesson[] = LEVELS.flatMap(({ lessons }) => lessons);
export const findLesson = (id: string | null) => LESSONS.find((lesson) => lesson.id === id);
export const levelOf = (lesson: Lesson) =>
    LEVELS.find(({ lessons }) => lessons.includes(lesson)) ?? LEVELS[0];
export const nextLesson = (lesson: Lesson): Lesson | undefined =>
    LESSONS[LESSONS.indexOf(lesson) + 1];

/* --- Fart og stjerner ------------------------------------------------------------------- */

const round = (bpm: number) => Math.round(bpm);
/** Farten som gir én, to og tre stjerner. */
export const starSpeeds = ({ bpm }: Lesson) => [round(bpm * 0.65), round(bpm * 0.82), bpm];

/** Stjernene eleven har når `best` er det raskeste som er klart. */
export const starsAt = (lesson: Lesson, best = 0) =>
    starSpeeds(lesson).filter((speed) => best >= speed).length;

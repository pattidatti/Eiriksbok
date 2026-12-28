import {
    arp,
    bass,
    chain,
    comp,
    drums,
    hits,
    line,
    move,
    stack,
    times,
    type SongSpec,
} from './songKit';

/* Ferdige låter: pop, rock, film, åttitall og dataspill. Notespråket er forklart i songKit.ts. */

const YELLOW = 'bg-gul text-blekk';
const SKY = 'bg-himmel text-blekk';
const CORAL = 'bg-korall text-blekk';

/* --- Pop ---------------------------------------------------------------------------------- */

const popVerse = 'e4.g4.d5 | d4.g4.b4 | e4.g4.c5 | e4.a4.c5';
const popPre = 'f4.a4.c5 | g4.b4.d5 | a4.c5.e5 | g4.c5.d5 g4.b4.d5';
const popChorus = 'f4.a4.c5 | g4.b4.d5 | a4.c5.e5 | g4.c5.e5';
const popLift = 'f4.a4.c5 | g4.b4.d5 | a4.c5.e5 | g4.b4.d5';
const popBeat = { hat: 'x-o-x-o-x-o-x-o-', snare: '....X.......X...' };
const popHook = line(`c5:3! c5:3 a4:2 c5:2 d5:4 -:2 | b4:3! b4:3 g4:2 b4:2 d5:4 -:2 |
    c5:3! c5:3 a4:2 e5:4! d5:2 c5:2 | d5:2 c5:2 g4:8 -:4 |
    c5:3! c5:3 a4:2 c5:2 d5:4 -:2 | b4:3! b4:3 g4:2 b4:2 d5:4 -:2 |
    e5:3! e5:3 c5:2 g5:4! e5:4 | d5:6 c5:2 b4:4 g4:2 a4:2`);

const POP: SongSpec = {
    id: 'pop',
    name: 'Pop',
    text: 'Lyst band med vers, bro og et refreng som sitter',
    tile: YELLOW,
    key: 'C',
    bpm: 108,
    volume: 0.68,
    form: [
        ['Intro', 4],
        ['Vers', 8],
        ['Bro', 4],
        ['Refreng', 8],
        ['Vers 2', 8],
        ['Bro', 4],
        ['Refreng 2', 8],
        ['Pause', 4],
        ['Refreng 2', 8],
        ['Slutt', 2],
    ],
    tracks: [
        {
            name: 'Trommer',
            kind: 'drums',
            sound: 'band',
            volume: 0.8,
            feel: 0.5,
            devices: [
                ['eq', { bass: -2, topp: 4 }],
                ['komp', { mengde: 0.35 }],
                ['rom', { miks: 0.1, rom: 0 }],
            ],
            parts: {
                Intro: drums({
                    snap: '....x.......x...',
                    kick: `${'x...............'.repeat(3)}x.......x.x.x.x.`,
                }),
                Vers: chain(
                    times(
                        3,
                        drums({
                            ...popBeat,
                            kick: 'X......xx.......X..x...xx.....x.',
                            rim: '..............-.',
                        })
                    ),
                    drums({
                        ...popBeat,
                        kick: 'X......xx.......X..x....x...x...',
                        snare: '....X.......X.......X...x.xxX.XX',
                        open: '..............................o.',
                    })
                ),
                Bro: drums({
                    kick: 'X.......x.......X.......x.......X...x...x...x...x.x.x.x.........',
                    snare: '................................x...x...x...x...x.x.x.x.xxxxXX..',
                    tamb: 'o.x.o.x.o.x.o.x.',
                    hat: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.................',
                }),
                Refreng: chain(
                    ...[0, 1].map((round) =>
                        drums({
                            kick: 'X.....x.X.x.....X.....x.X..x....X.....x.X.x.....X.....x.X.......',
                            snare: `${'....X.......X...'.repeat(3)}....X..-${round ? 'X.xxXXXX' : '....X-x-'}`,
                            clap: '....x.......x...',
                            open: '..x...x...x...x.',
                            hat: 'x...x...x...x...',
                            tamb: 'x.o.x.o.x.o.x.o.',
                            crash: `X${'.'.repeat(63)}`,
                        })
                    )
                ),
                Pause: drums({
                    snap: '....x.......x...',
                    snare: `${'.'.repeat(56)}x.xxXXXX`,
                    kick: `x${'.'.repeat(55)}x...x...`,
                }),
                Slutt: drums(
                    {
                        kick: 'X...............',
                        crash: 'X...............',
                        tamb: 'x...............',
                    },
                    2
                ),
            },
        },
        {
            name: 'Bass',
            sound: 'bass',
            volume: 0.67,
            feel: 0.3,
            devices: [
                ['vreng', { mengde: 0.16, klang: 0.5, miks: 0.45 }],
                ['komp', { mengde: 0.4 }],
            ],
            parts: {
                Vers: bass('c2 b1 a1 f1 c2 b1 a1 f1', [
                    '1------11---5---',
                    '1------11-----3-',
                    '1------11---7---',
                    '1------11-5-8---',
                ]),
                Bro: bass('d2 e2 f2 g1', [
                    '1---1---1---1---',
                    '1---1---1---1---',
                    '1-1-1-1-1-1-1-1-',
                    '1-1-1-1-8---....',
                ]),
                Refreng: bass('f1 g1 a1 c2 f1 g1 a1 g1', [
                    '1.1.1.111.1.8.5.',
                    '1.1.1.111.1.8.1.',
                    '1.1.1.111.1.7.5.',
                    '1.1.1.111.1.5.4.',
                ]),
                Pause: bass('f1 g1 a1 g1', '1---------------'),
                Slutt: hits(2, [0, 6, 'c2']),
            },
        },
        {
            name: 'Piano',
            sound: 'piano',
            volume: 0.72,
            pan: -0.12,
            feel: 0.7,
            strum: 0.006,
            devices: [
                ['eq', { bass: -5, topp: 3 }],
                ['rom', { miks: 0.2 }],
            ],
            parts: {
                Intro: stack(
                    comp(popVerse, ['x--x--x---x-x---', 'x--x--x-----x-o-']),
                    line('c3:16 | b2:16 | a2:16 | f2:16')
                ),
                Vers: comp(`${popVerse} | ${popVerse}`, ['x--x--x---------', 'x--x--x-----o-x-']),
                Bro: comp(popPre, [
                    'X---x---x---x---',
                    'X---x---x---x---',
                    'X-x-x-x-x-x-x-x-',
                    'X-x-x-x-X---....',
                ]),
                Refreng: comp(`${popChorus} | ${popLift}`, [
                    'X--x--x-X--x--x-',
                    'X--x--x-X-x-x-x-',
                ]),
                Pause: stack(
                    comp(popLift, ['x---------------']),
                    line('f3:16 | g3:16 | a3:16 | g3:16')
                ),
                Slutt: hits(
                    2,
                    [0, 7, 'c3'],
                    [0, 7, 'g3'],
                    [0, 7, 'e4'],
                    [0, 7, 'g4'],
                    [0, 7, 'd5']
                ),
            },
        },
        {
            name: 'Gitar',
            sound: 'palm',
            volume: 0.49,
            pan: 0.45,
            feel: 0.6,
            devices: [
                ['forsterker', { type: 0, mengde: 0.35 }],
                ['ekko', { miks: 0.22, tid: 2, igjen: 0.3 }],
                ['rom', { miks: 0.18, rom: 0 }],
            ],
            parts: {
                Vers: arp(`${popVerse} | ${popVerse}`, '0.2.1.2.0.2.3.2.', 1),
                Bro: arp(popPre, '0.1.2.1.', 1),
                Refreng: arp(`${popChorus} | ${popLift}`, '0012301200123012', 1),
            },
        },
        {
            name: 'Teppe',
            sound: 'lyst',
            volume: 0.86,
            devices: [
                ['eq', { bass: -8 }],
                ['pump', { mengde: 0.35 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: {
                Bro: comp(popPre, [
                    'x---------------',
                    'x---------------',
                    'x---------------',
                    'x-------x-------',
                ]),
                Refreng: comp(`${popChorus} | ${popLift}`, 'x---------------'),
                Pause: comp(popLift, 'x---------------'),
                Slutt: hits(2, [0, 7, 'e4'], [0, 7, 'g4'], [0, 7, 'c5']),
            },
            moves: { volum: { Bro: [0.3, 1] } },
        },
        {
            name: 'Versmelodi',
            sound: 'elpiano',
            volume: 0.89,
            pan: 0.08,
            feel: 0.5,
            devices: [
                ['styrke', { volum: 1 }],
                ['ekko', { miks: 0.2, tid: 3, igjen: 0.3 }],
                ['rom', { miks: 0.25 }],
            ],
            parts: {
                Vers: line(`-:4 e4:2 g4 g4:3! e4 d4:2 | d4:6 -:2 b3 d4 d4:4 | -:4 c4:2 e4 e4:3! g4 e4:2 | a4:4 g4 e4:6 -:2 |
                    -:4 e4:2 g4 g4:3! e4 d4:2 | d4:6 -:2 b3 d4 g4:4 | -:4 c5:2 c5 b4:3! g4 e4:2 | f4:4 e4:2 d4 c4:6 -:2`),
                'Vers 2':
                    line(`-:2 g4 e4:2 g4 g4:3! e4 d4:2 | d4:6 -:2 b3 d4 g4:4 | -:2 e4 c4:2 e4 e4:3! g4 a4:2 | a4:4 g4 e4:6 -:2 |
                    -:2 g4 e4:2 g4 c5:3! g4 e4:2 | d4:6 -:2 g4 a4 b4:4 | -:4 c5:2 c5 b4:3! g4 e4:2 | f4:4 e4:2 d4 c4:6 -:2`),
                Bro: line(
                    '-:2 d4 f4 a4 a4:4! g4 | -:2 e4 g4 b4 b4:4! a4 | -:2 f4 a4 c5 c5:4! b4 | d5:8! b4:4 -'
                ),
            },
        },
        {
            name: 'Krok',
            sound: 'lead',
            volume: 0.89,
            feel: 0.3,
            devices: [
                ['bredde', { bredde: 1.3 }],
                ['ekko', { miks: 0.2, tid: 2, igjen: 0.3 }],
                ['rom', { miks: 0.25 }],
            ],
            parts: {
                Refreng: popHook,
                'Refreng 2': stack(popHook, move(popHook, 12, 0.5)),
            },
        },
        {
            name: 'Pynt',
            sound: 'glass',
            volume: 0.69,
            pan: -0.4,
            feel: 0.3,
            devices: [
                ['ekko', { miks: 0.4, tid: 2, igjen: 0.5 }],
                ['rom', { miks: 0.4 }],
            ],
            parts: {
                'Refreng 2': line(`-:12 a5:2 c6 | -:12 g5:2 b5 | -:12 a5:2 e6 | -:8 g5:2 c6 e6 g6 |
                    -:12 a5:2 c6 | -:12 g5:2 b5 | -:12 c6:2 e6 | -:8 d6:2 b5 g5 d5`),
                Pause: line(
                    'c5:2 -:6 a4:2 -:6 | d5:2 -:6 b4:2 -:6 | e5:2 -:6 c5:2 -:6 | d5:2 g5 b5 d6 g6:8'
                ),
                Intro: line('-:16 | -:8 g5:2 -:6 | -:16 | -:4 c5:2 e5 g5 c6 e6:4'),
            },
        },
        {
            name: 'Sus',
            sound: 'sus',
            volume: 0.78,
            devices: [
                ['styrke', { volum: 3 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: { Bro: hits(4, [8, 7.8, 'c5']), Pause: hits(4, [8, 7.8, 'c5']) },
        },
    ],
};

/* --- Rock --------------------------------------------------------------------------------- */

const riff =
    'e2.b2.e3:2! e2.b2.e3:1? e2.b2.e3? g2.d3.g3:3! e2.b2.e3:1? a2.e3.a3:4! g2.d3.g3:2 e2.b2.e3 ';
const riffEnd = 'e2.b2.e3:2! e2.b2.e3:1? e2.b2.e3? g2.d3.g3:3! e2.b2.e3:1? d3.a3.d4:4! c3.g3.c4 ';
const rockRiff = line(`${riff}|${riff}|${riff}|${riffEnd}`);
const chug = (root: string, fifth: string, up: string) =>
    `${root}.${fifth}:2! ${root}:1? ${root}? ${root}.${fifth}:2 ${root}:1? ${root}? ${root}.${fifth}:2! ${root}:1? ${root}? ${root}.${fifth}:2 ${up}`;
const rockVerse = line(
    [
        chug('e2', 'b2', 'e2.b2'),
        chug('e2', 'b2', 'g2.d3'),
        chug('c3', 'g3', 'c3.g3'),
        chug('d3', 'a3', 'd3.a3'),
    ].join('|'),
    0.7
);
const rockChorus = comp(
    'e2.b2.e3 | c3.g3.c4 | g2.d3.g3 | d3.a3.d4 | e2.b2.e3 | c3.g3.c4 | a2.e3.a3 | b2.f#3.b3',
    ['X-----x-X---x---', 'X-----x-X-x-x-x-'],
    0.98
);
const rockLead = line(`b4:6! a4:2 g4:4 e4 | g4:6! a4:2 c5:8 | d5:6! b4:2 a4:4 g4 | a4:12 -:4 |
    b4:6! a4:2 g4:4 e4 | g4:4! c5 e5:8 | e5:4! d5 c5 a4 | b4:8 d#5:8`);
const amp = (values: Record<string, number>): [string, Record<string, number>?][] => [
    ['forsterker', { type: 1, mengde: 0.5, ...values }],
    ['komp', { mengde: 0.3 }],
    ['rom', { miks: 0.12, rom: 0 }],
];
const rockParts = {
    Riff: rockRiff,
    Vers: times(2, rockVerse),
    Refreng: rockChorus,
    Brekk: hits(4, [0, 15, 'e2', 0.9], [0, 15, 'b2', 0.9], [0, 15, 'e3', 0.9]),
    Slutt: hits(2, [0, 7, 'e2', 0.95], [0, 7, 'b2', 0.95], [0, 7, 'e3', 0.95]),
};

const ROCK: SongSpec = {
    id: 'rock',
    name: 'Rock',
    text: 'Vrengte gitarer, et riff og et stort refreng',
    tile: YELLOW,
    key: 'Em',
    bpm: 138,
    volume: 0.5,
    form: [
        ['Riff', 4],
        ['Riff 2', 4],
        ['Vers', 8],
        ['Refreng', 8],
        ['Riff 2', 4],
        ['Vers 2', 8],
        ['Refreng', 8],
        ['Brekk', 4],
        ['Refreng 2', 8],
        ['Riff 2', 4],
        ['Slutt', 2],
    ],
    tracks: [
        {
            name: 'Trommer',
            kind: 'drums',
            sound: 'rock',
            volume: 0.8,
            feel: 0.6,
            devices: [
                ['eq', { bass: -2, topp: 4 }],
                ['komp', { mengde: 0.45, ut: 1 }],
                ['rom', { miks: 0.14, rom: 0 }],
            ],
            parts: {
                Riff: drums({ hat: 'x...x...x...x...', snare: `${'.'.repeat(56)}x.xxXXXX` }),
                'Riff 2': drums({
                    kick: 'X.....x.x.x.....X.....x.x.x.....X.....x.x.x.....X.x...x.x.......',
                    snare: '....X.......X.......X.......X.......X.......X.......X...X.xxX.xx',
                    open: 'x.x.x.x.x.x.x.x.',
                    crash: `X${'.'.repeat(63)}`,
                }),
                Vers: chain(
                    times(
                        3,
                        drums({
                            kick: 'X.....x.x.......X..x..x.x.......',
                            snare: '....X.......X...',
                            hat: 'x.o.x.o.x.o.x.o.',
                        })
                    ),
                    drums({
                        kick: 'X.....x.x.......X..x............',
                        snare: '....X.......X.......X...xx......',
                        hat: 'x.o.x.o.x.o.x.o.x.o.x.o.........',
                        hi: '..........................xx....',
                        low: '............................xxxx',
                    })
                ),
                Refreng: chain(
                    drums({
                        kick: 'X.....x.X.x.....X.....x.X.x...x.',
                        snare: '....X.......X...',
                        ride: 'x.x.x.x.x.x.x.x.',
                        open: 'o.o.o.o.o.o.o.o.',
                        crash: `X${'.'.repeat(31)}`,
                    }),
                    drums({
                        kick: 'X.....x.X.x.....X.....x.X.......',
                        snare: '....X.......X.......X.......X.xx',
                        ride: 'x.x.x.x.x.x.x.x.',
                        open: 'o.o.o.o.o.o.o.o.',
                    }),
                    drums({
                        kick: 'X.....x.X.x.....X.....x.X.x...x.',
                        snare: '....X.......X...',
                        ride: 'x.x.x.x.x.x.x.x.',
                        open: 'o.o.o.o.o.o.o.o.',
                        crash: `X${'.'.repeat(31)}`,
                    }),
                    drums({
                        kick: 'X.....x.X.x.....X...X...X...X...',
                        snare: '....X.......X...X.xxX...........',
                        hi: '......................xxxx......',
                        low: '..........................xxXXXX',
                        ride: 'x.x.x.x.x.x.x.x.................',
                    })
                ),
                Brekk: drums({
                    kick: 'X...............................x...x...x...x...x.x.x.x.x.x.x.x.',
                    crash: `X${'.'.repeat(63)}`,
                    low: '................x.....x.x.......x.x.x.x.x.x.x.x.xxxxxxxx........',
                    snare: '................................................x.x.x.x.xxxxXXXX',
                }),
                Slutt: drums(
                    {
                        kick: 'X...............',
                        crash: 'X...............',
                        snare: 'X...............',
                    },
                    2
                ),
            },
        },
        {
            name: 'Bass',
            sound: 'bass',
            volume: 0.66,
            feel: 0.4,
            devices: [
                ['vreng', { mengde: 0.32, klang: 0.55, miks: 0.6 }],
                ['komp', { mengde: 0.5 }],
            ],
            parts: {
                'Riff 2': line(
                    `${'e2:2! e2:1 e2 g2:3! e2:1 a2:4! g2:2 e2 |'.repeat(3)} e2:2! e2:1 e2 g2:3! e2:1 d2:4! c2`
                ),
                Vers: bass('e2 e2 c2 d2 e2 e2 c2 d2', '1.1.1.1.1.1.1.1.', 0.8),
                Refreng: bass('e2 c2 g1 d2 e2 c2 a1 b1', ['1.1.1.1.1.1.1.1.', '1.1.1.1.1.1.5.8.']),
                Brekk: hits(4, [0, 15, 'e2']),
                Slutt: hits(2, [0, 7, 'e1']),
            },
        },
        {
            name: 'Gitar venstre',
            sound: 'elgitar',
            volume: 0.58,
            pan: -0.8,
            feel: 0.6,
            strum: 0.004,
            devices: amp({ bass: 0.55 }),
            parts: rockParts,
        },
        {
            name: 'Gitar høyre',
            sound: 'elgitar',
            volume: 0.57,
            pan: 0.8,
            feel: 0.8,
            late: 0.012,
            strum: 0.004,
            devices: amp({ mengde: 0.65, midt: 0.4, topp: 0.58 }),
            parts: { ...rockParts, Riff: { notes: [], len: 16 } },
        },
        {
            name: 'Sologitar',
            sound: 'elgitar',
            volume: 0.48,
            pan: 0.12,
            feel: 0.4,
            devices: [
                ['forsterker', { type: 1, mengde: 0.85, midt: 0.7 }],
                ['komp', { mengde: 0.45 }],
                ['ekko', { miks: 0.25, tid: 3, igjen: 0.35 }],
                ['rom', { miks: 0.25 }],
            ],
            parts: {
                Refreng: rockLead,
                'Refreng 2': stack(rockLead, move(rockLead, -12, 0.6)),
                Brekk: line('e5:12! d5:4 | b4:12 g4:4 | a4:4 b4 d5 e5 | g5:8! f#5:4 d#5'),
                'Vers 2': line(
                    `-:16 | -:8 b4:2 d5 e5:4 | -:16 | -:8 a4:2 b4 a4:4 | -:16 | -:8 e5:2 d5 b4:4 | -:16 | a4:4 b4 d5 f#5`
                ),
            },
        },
        {
            name: 'Orgel',
            sound: 'orgel',
            volume: 0.53,
            devices: [
                ['styrke', { volum: -5 }],
                ['vreng', { mengde: 0.2, miks: 0.4 }],
                ['kor', { miks: 0.4 }],
                ['rom', { miks: 0.2 }],
            ],
            parts: {
                Refreng: comp(
                    'g4.b4.e5 | g4.c5.e5 | g4.b4.d5 | f#4.a4.d5 | g4.b4.e5 | g4.c5.e5 | a4.c5.e5 | f#4.b4.d#5',
                    'x---------------'
                ),
            },
        },
    ],
};

/* --- Filmmusikk --------------------------------------------------------------------------- */

const filmLow = 'd3.a3.d4.f4 | bb2.f3.d4.f4 | f3.a3.c4.f4 | c3.g3.c4.e4';
const filmHigh = 'g3.d4.g4.bb4 | bb3.d4.f4.a4 | a3.c4.f4.a4 | a3.c#4.e4.a4';
const filmTheme = line(`d4:14! e4:2 | f4:8 d4 | a4:12! g4:4 | e4:16 |
    d4:12! f4:4 | bb4:8! a4 | a4:8 f4:4 g4 | e4:8 c#4`);
const pulse = (order: string) =>
    arp(
        'd4.f4.a4 | d4.f4.bb4 | c4.f4.a4 | c4.e4.g4 | d4.g4.bb4 | d4.f4.bb4 | c4.f4.a4 | c#4.e4.a4',
        order,
        1,
        0.55
    );

const FILM: SongSpec = {
    id: 'film',
    name: 'Filmmusikk',
    text: 'Begynner stille og vokser til et helt orkester',
    tile: SKY,
    key: 'Dm',
    bpm: 92,
    volume: 0.5,
    form: [
        ['Stille', 8],
        ['Puls', 8],
        ['Vokser', 8],
        ['Helt', 8],
        ['Helt 2', 8],
        ['Slutt', 4],
    ],
    tracks: [
        {
            name: 'Store trommer',
            kind: 'drums',
            sound: 'rock',
            volume: 0.8,
            feel: 0.7,
            devices: [
                ['eq', { bass: 4, topp: -2 }],
                ['komp', { mengde: 0.3 }],
                ['rom', { miks: 0.4, rom: 1 }],
            ],
            parts: {
                Puls: drums(
                    { low: 'o...............|................|o...............|..........o.o.o.' },
                    8
                ),
                Vokser: chain(
                    times(
                        3,
                        drums({ low: 'X..o..x...o.x...X..o..x...o.x.o.', kick: 'x.......x.......' })
                    ),
                    drums({
                        low: 'X..o..x...o.x...x.x.x.x.xxxxXXXX',
                        kick: 'x.......x.......x...x...x...x...',
                        snare: '................o.o.o.o.xxxxXXXX',
                    })
                ),
                Helt: chain(
                    ...[0, 1].map((round) =>
                        drums({
                            kick: 'X.......X.......',
                            low: 'X..xo.x.x..xo.xxX..xo.x.x..xo.x.X..xo.x.x..xo.xxX..xo.x.xxxxXXXX',
                            hi: '....x.......x.......x.......x.......x.......x.......x...........',
                            snare: `....o--.....o--.....o--.....o--.....o--.....o--.....o--.${round ? 'xxxxXXXX' : '....o-o-'}`,
                            crash: `X${'.'.repeat(63)}`,
                        })
                    )
                ),
                Slutt: drums(
                    {
                        low: 'X...............',
                        kick: 'X...............',
                        crash: 'X...............',
                    },
                    4
                ),
            },
            moves: { volum: { Vokser: [0.6, 1] } },
        },
        {
            name: 'Piano',
            sound: 'piano',
            volume: 0.71,
            pan: -0.1,
            feel: 1,
            devices: [
                ['styrke', { volum: 9 }],
                ['eq', { bass: 0, topp: -1 }],
                ['rom', { miks: 0.45, rom: 2 }],
            ],
            parts: {
                Stille: line(`d3.a3:4 f4 a4:8 | bb2.f3:4 d4 f4:8 | f3.c4:4 a4 c5:8 | c3.g3:4 e4 g4:8 |
                    g2.d3:4 bb3 d4:8 | bb2.f3:4 d4 f4:8 | f3.c4:4 a4 f4:4 g4 | a2.e3:8 c#4:8`),
                Puls: line(
                    `d5:12 e5:4 | f5:8 d5 | a5:12 g5:4 | e5:16 | d5:12 f5:4 | d5:8 bb4 | a4:16 | c#5:8 e5`
                ),
                Slutt: hits(
                    4,
                    [0, 15, 'd2'],
                    [0, 15, 'd3'],
                    [0, 15, 'a3'],
                    [4, 11, 'f4', 0.5],
                    [6, 9, 'a4', 0.45],
                    [8, 7, 'd5', 0.4]
                ),
            },
        },
        {
            name: 'Korte strykere',
            sound: 'staccato',
            volume: 0.89,
            pan: 0.25,
            feel: 0.5,
            devices: [
                ['styrke', { volum: 5 }],
                ['rom', { miks: 0.28 }],
            ],
            parts: {
                Puls: pulse('0.1.2.1.0.1.2.1.'),
                Vokser: pulse('0010201000102010'),
                Helt: stack(pulse('0010201000102010'), move(pulse('0.1.2.1.0.1.2.1.'), 12, 0.7)),
            },
            moves: { volum: { Puls: [0.45, 0.8], Vokser: [0.7, 1] } },
        },
        {
            name: 'Dype strykere',
            sound: 'cello',
            volume: 0.89,
            pan: -0.25,
            feel: 0.4,
            devices: [
                ['styrke', { volum: 13 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: {
                Puls: line('d3:16 | bb2 | f3 | c3 | g2 | bb2 | f3 | a2', 1),
                Vokser: stack(
                    line('d2.d3:16 | bb1.bb2 | f2.f3 | c2.c3 | g2 | bb1.bb2 | f2.f3 | a1.a2', 1),
                    filmTheme
                ),
                Helt: bass('d2 bb1 f2 c2 g1 bb1 f2 a1', ['1--1--1-1--1--1-']),
                Slutt: hits(4, [0, 15, 'd2']),
            },
        },
        {
            name: 'Strykere',
            sound: 'strykere',
            volume: 0.89,
            pan: 0.1,
            devices: [
                ['styrke', { volum: 7 }],
                ['rom', { miks: 0.4 }],
            ],
            parts: {
                Stille: comp(`${filmLow} | ${filmHigh}`, 'o---------------', 1),
                Vokser: comp(`${filmLow} | ${filmHigh}`, 'x---------------', 1),
                Helt: stack(
                    move(filmTheme, 12),
                    comp(`${filmLow} | ${filmHigh}`, 'x---------------', 1)
                ),
                Slutt: hits(4, [0, 15, 'd4', 0.6], [0, 15, 'a4', 0.6], [0, 15, 'd5', 0.5]),
            },
            moves: { volum: { Stille: [0.1, 0.7], Vokser: [0.5, 1], Slutt: [1, 0.2] } },
        },
        {
            name: 'Messing',
            sound: 'messing',
            volume: 0.89,
            pan: -0.15,
            feel: 0.3,
            devices: [
                ['styrke', { volum: 7 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: {
                Helt: stack(
                    filmTheme,
                    comp(
                        'd3.a3 | bb2.f3 | f3.c4 | c3.g3 | g2.d3 | bb2.f3 | f3.c4 | a2.e3',
                        'X-------x-------'
                    )
                ),
                'Helt 2': stack(
                    filmTheme,
                    move(filmTheme, -12),
                    line(
                        '-:8 a4:4 a4 | -:8 bb4:4 bb4 | -:8 c5:4 c5 | -:8 g4:4 c5 | -:8 bb4:4 d5 | -:8 f5:4! d5 | -:8 c5:4 a4 | a4:8! c#5'
                    )
                ),
                Slutt: hits(4, [0, 7, 'd2'], [0, 7, 'd3'], [0, 7, 'a3']),
            },
        },
        {
            name: 'Kor',
            sound: 'kor',
            volume: 0.89,
            devices: [
                ['styrke', { volum: 6 }],
                ['rom', { miks: 0.5, rom: 2 }],
            ],
            parts: {
                Vokser: comp(`${filmLow} | ${filmHigh}`, 'o---------------', 1),
                Helt: move(comp(`${filmLow} | ${filmHigh}`, 'x---------------', 1), 12),
                Slutt: hits(4, [0, 14, 'd4'], [0, 14, 'a4'], [0, 14, 'd5']),
            },
            moves: { volum: { Vokser: [0.2, 1], Slutt: [1, 0.1] } },
        },
        {
            name: 'Overganger',
            sound: 'smell',
            volume: 0.89,
            devices: [
                ['styrke', { volum: 13 }],
                ['rom', { miks: 0.5, rom: 2 }],
            ],
            parts: {
                Puls: hits(8, [0, 6, 'd2', 0.6]),
                Helt: hits(8, [0, 6, 'd2']),
                Slutt: hits(4, [0, 8, 'd2']),
            },
        },
    ],
};

/* --- 80-tall ------------------------------------------------------------------------------ */

const neon = 'a3.c4.e4 | a3.c4.f4 | g3.c4.e4 | g3.b3.d4';
const neon2 = 'a3.c4.e4 | a3.c4.f4 | a3.d4.f4 | g#3.b3.e4';
const neonLead = line(`e5:6! d5:2 c5:4 a4 | c5:6! d5:2 c5:4 a4 | g4:6! a4:2 c5:4 e5 | d5:12 -:4 |
    e5:6! d5:2 c5:4 a4 | f5:6! e5:2 d5:4 c5 | d5:4! f5 a5 d6 | b5:12! -:4`);

const SYNTHWAVE: SongSpec = {
    id: 'synthwave',
    name: '80-tall',
    text: 'Neon, bil og natt',
    tile: CORAL,
    key: 'Am',
    bpm: 100,
    volume: 0.6,
    form: [
        ['Intro', 8],
        ['Kjøretur', 8],
        ['Refreng', 8],
        ['Kjøretur 2', 8],
        ['Refreng', 8],
        ['Pause', 4],
        ['Refreng 2', 8],
        ['Slutt', 4],
    ],
    tracks: [
        {
            name: 'Trommer',
            kind: 'drums',
            sound: 'synthwave',
            volume: 0.8,
            feel: 0.1,
            devices: [
                ['eq', { bass: -2, topp: 4 }],
                ['komp', { mengde: 0.35 }],
                ['rom', { miks: 0.16 }],
            ],
            parts: {
                Intro: drums({ kick: 'x.......x.......' }, 8),
                Kjøretur: chain(
                    times(
                        3,
                        drums(
                            {
                                kick: 'X...x...X...x...',
                                snare: '....X.......X...',
                                hat: 'x.ooxoooxoooxooo',
                            },
                            2
                        )
                    ),
                    drums({
                        kick: 'X...x...X...x...X...x...X.......',
                        snare: '....X.......X.......X.......X...',
                        hat: 'xoooxoooxoooxoooxoooxoooxooo....',
                        hi: '........................X..x....',
                        low: '............................X.XX',
                    })
                ),
                Refreng: chain(
                    ...[0, 1].map((round) =>
                        drums({
                            kick: 'X...x...X...x...',
                            snare: '....X.......X...',
                            clap: '....x.......x...',
                            open: '..x...x...x...x.',
                            tamb: 'o.o.o.o.o.o.o.o.',
                            crash: `X${'.'.repeat(63)}`,
                            hi: `${'.'.repeat(48)}........X.${round ? 'XX....' : 'x.....'}`,
                            low: `${'.'.repeat(48)}............${round ? 'XXXX' : 'X.X.'}`,
                        })
                    )
                ),
                Pause: drums({
                    hat: 'x.o.x.o.x.o.x.o.',
                    hi: `${'.'.repeat(48)}X..X..X.........`,
                    low: `${'.'.repeat(48)}........X.XXXXXX`,
                }),
                Slutt: drums({ kick: 'X...............', crash: 'X...............' }, 4),
            },
        },
        {
            name: 'Bass',
            sound: 'synthbass',
            volume: 0.89,
            feel: 0.15,
            devices: [
                ['styrke', { volum: 1 }],
                ['filter', { type: 0, frekvens: 0.62, spiss: 0.2, sveip: 0 }],
                ['pump', { mengde: 0.55 }],
            ],
            parts: {
                Intro: bass('a2 f2 c3 g2 a2 f2 d2 e2', '1111111111111111', 0.7),
                Kjøretur: bass(
                    'a2 f2 c3 g2 a2 f2 d2 e2',
                    ['1181118111811181', '1181118111811151'],
                    0.7
                ),
                Refreng: bass('a2 f2 c3 g2 a2 f2 d2 e2', '1181118111811181', 0.7),
                Pause: bass('f2 g2 a2 e2', '1---------------'),
                Slutt: hits(4, [0, 14, 'a2']),
            },
            moves: {
                'filter.frekvens': {
                    Intro: [0.28, 0.6],
                    Kjøretur: [0.6, 0.62],
                    Refreng: [0.72, 0.72],
                    Slutt: [0.6, 0.3],
                },
            },
        },
        {
            name: 'Teppe',
            sound: 'teppe',
            volume: 0.73,
            devices: [
                ['pump', { mengde: 0.45 }],
                ['kor', { miks: 0.5, dybde: 0.6 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: {
                Intro: comp(`${neon} | ${neon2}`, 'x---------------', 1),
                Kjøretur: comp(`${neon} | ${neon2}`, 'x---------------', 1),
                Refreng: stack(
                    comp(`${neon} | ${neon2}`, 'x---------------', 1),
                    move(comp(`${neon} | ${neon2}`, 'o---------------', 1), 12)
                ),
                Pause: comp('a3.c4.f4 | b3.d4.g4 | c4.e4.a4 | b3.e4.g#4', 'x---------------', 1),
                Slutt: hits(4, [0, 14, 'a3'], [0, 14, 'c4'], [0, 14, 'e4']),
            },
        },
        {
            name: 'Arpeggio',
            sound: 'plukk',
            volume: 0.73,
            pan: 0.35,
            feel: 0.15,
            devices: [
                ['pump', { mengde: 0.4 }],
                ['ekko', { miks: 0.35, tid: 2, igjen: 0.45 }],
                ['rom', { miks: 0.2 }],
            ],
            parts: {
                Intro: chain({ notes: [], len: 16 }, move(arp(neon2, '0120312001203120'), 12)),
                Kjøretur: move(arp(`${neon} | ${neon2}`, '0.2.1.2.0.2.3.2.'), 12),
                Refreng: move(arp(`${neon} | ${neon2}`, '0123212301232123'), 12),
                Pause: move(arp('a3.c4.f4 | b3.d4.g4 | c4.e4.a4 | b3.e4.g#4', '0123'), 12),
            },
        },
        {
            name: 'Synthsolo',
            sound: 'supersag',
            volume: 0.89,
            feel: 0.2,
            devices: [
                ['styrke', { volum: 4 }],
                ['kor', { miks: 0.3 }],
                ['ekko', { miks: 0.28, tid: 3, igjen: 0.4 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: {
                Refreng: neonLead,
                'Refreng 2': stack(neonLead, move(neonLead, 12, 0.55)),
                Slutt: line('e5:8! d5 | c5 a4 | a4:16 | -:16'),
            },
        },
        {
            name: 'Nattbjeller',
            sound: 'dx',
            volume: 0.89,
            pan: -0.35,
            feel: 0.4,
            devices: [
                ['styrke', { volum: 1 }],
                ['kor', { miks: 0.4 }],
                ['ekko', { miks: 0.35, tid: 4, igjen: 0.4 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: {
                Kjøretur:
                    line(`-:4 e5:2 -:2 c5:2 -:6 | -:4 f5:2 -:2 c5:2 -:6 | -:4 e5:2 -:2 g5:2 -:6 | -:4 d5:2 -:2 b4:6 -:2 |
                    -:4 e5:2 -:2 c5:2 -:6 | -:4 f5:2 -:2 a5:2 -:6 | -:4 a5:2 -:2 f5:2 -:6 | e5:4 g#5 b5:8`),
                'Kjøretur 2':
                    line(`a4:3! c5 e5:2 a5:4 g5:2 e5 | f5:6! c5:2 a4:8 | g4:3! c5 e5:2 g5:4 e5:2 c5 | d5:6! b4:2 g4:8 |
                    a4:3! c5 e5:2 a5:4 b5:2 c6 | a5:6! f5:2 c5:8 | d5:3! f5 a5:2 d6:8 | b5:8! g#5`),
                Pause: line('c5:8 a4 | d5 b4 | e5 c5 | e5 g#5'),
            },
        },
        {
            name: 'Sus',
            sound: 'sus',
            volume: 0.78,
            devices: [
                ['styrke', { volum: 3 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: { Pause: hits(4, [8, 7.8, 'c5']), Kjøretur: hits(8, [24, 7.8, 'c5']) },
        },
    ],
};

/* --- Dataspill ---------------------------------------------------------------------------- */

const chipA = line(
    `e5:2! g5:1 -:1 g5:2 e5 c5:4! d5:2 e5 | f5:2! a5:1 -:1 a5:2 f5 d5:4! e5:2 f5 | g5:2! c6:1 -:1 c6:2 b5 a5:2! g5 f5 e5 | d5:3! e5 f5:2 g5:4 -:4 |
     e5:2! g5:1 -:1 g5:2 e5 c5:4! d5:2 e5 | f5:2! a5:1 -:1 a5:2 c6 a5:4! g5:2 f5 | e5:2! g5 c6 e6 d6:2! b5 g5 b5 | c6:6! -:2 c6:2 g5 c6:4`,
    0.85
);
const chipB = line(
    `a5:4! e5:2 a5 b5:4 c6 | b5:4! g5:2 e5 g5:8 | f5:4! c5:2 f5 a5:4 c6 | b5:4! a5:2 g5 e5:8 |
     a5:4! e5:2 a5 c6:4 e6 | d6:4! b5:2 g5 b5:8 | f5:2! g5 a5 b5 c6 d6 e6 f6 | g6:6! f6:2 d6 b5 g5:4`,
    0.85
);
const chipChords =
    'c4.e4.g4 | d4.f4.a4 | c4.e4.g4 | b3.d4.g4 | c4.e4.g4 | c4.f4.a4 | c4.e4.g4 | c4.e4.g4';
const chipChords2 =
    'a3.c4.e4 | b3.e4.g4 | a3.c4.f4 | b3.d4.g4 | a3.c4.e4 | b3.d4.g4 | a3.c4.f4 | b3.d4.g4';
/** Så raske brutte akkorder at øret hører en hel akkord, slik de gamle spillene gjorde det. */
const chipArp = (chords: string) => move(arp(chords, '012', 0.5, 0.9), 12);

const GAME: SongSpec = {
    id: 'dataspill',
    name: 'Dataspill',
    text: 'Åtte bit, full fart og sjef på slutten',
    tile: SKY,
    key: 'C',
    bpm: 150,
    volume: 0.52,
    form: [
        ['Start', 4],
        ['Bane', 8],
        ['Bane 2', 8],
        ['Hopp', 8],
        ['Bane 2', 8],
        ['Sjef', 8],
        ['Hopp 2', 8],
        ['Bane 2', 8],
        ['Mål', 2],
    ],
    tracks: [
        {
            name: 'Støytrommer',
            kind: 'drums',
            sound: 'dataspill',
            volume: 0.8,
            devices: [
                ['eq', { bass: -2, topp: 4 }],
                ['knus', { mengde: 0.35, miks: 0.4 }],
            ],
            parts: {
                Start: drums({
                    hat: 'x.x.x.x.x.x.x.x.',
                    snare: `${'.'.repeat(48)}x...x.x.xxxxXXXX`,
                }),
                Bane: chain(
                    times(
                        3,
                        drums(
                            {
                                kick: 'X..x..x.X..x....',
                                snare: '....X.......X..o',
                                hat: 'x.xxx.xxx.xxx.xx',
                            },
                            2
                        )
                    ),
                    drums({
                        kick: 'X..x..x.X..x....X..x..x.x.......',
                        snare: '....X.......X..o....X...x.xxXXXX',
                        hat: 'x.xxx.xxx.xxx.xxx.xxx.xx........',
                    })
                ),
                Hopp: chain(
                    times(
                        3,
                        drums(
                            {
                                kick: 'X.......X.x.....',
                                snare: '....X.......X...',
                                open: '..x...x...x...x.',
                            },
                            2
                        )
                    ),
                    drums({
                        kick: 'X.......X.x.....X...X...X.X.X.X.',
                        snare: '....X.......X...x.x.x.x.xxxxXXXX',
                        open: '..x...x...x...x.................',
                    })
                ),
                Sjef: chain(
                    times(
                        3,
                        drums(
                            {
                                kick: 'X.X.X.X.X.X.X.X.',
                                snare: '....X..x.x..X..x',
                                hat: 'xxxxxxxxxxxxxxxx',
                            },
                            2
                        )
                    ),
                    drums({
                        kick: 'X.X.X.X.X.X.X.X.X...X...X...X...',
                        snare: '....X..x.x..X..xx.xxx.xxxxxxXXXX',
                    })
                ),
                Mål: drums(
                    {
                        kick: 'X...X...X.......',
                        snare: 'X...X...X.......',
                        crash: '........X.......',
                    },
                    1
                ),
            },
        },
        {
            name: 'Trekantbass',
            sound: 'trekant',
            volume: 0.89,
            devices: [['styrke', { volum: 8 }]],
            parts: {
                Start: bass('c2 c2 g1 g1', '1.8.1.8.1.8.1.8.', 0.8),
                Bane: bass(
                    'c2 d2 c2 g1 c2 f2 c2 c2',
                    ['1..11.8.1..15.8.', '1..11.8.1..15.8.'],
                    0.8
                ),
                Hopp: bass('a1 e2 f2 g2 a1 g1 f2 g2', '1.8.1.8.1.8.1.8.', 0.8),
                Sjef: bass(
                    'a1 a1 f1 f1 d2 d2 e2 e2',
                    ['1111811118111181', '11118111181l1181'],
                    0.7
                ),
                Mål: line('c2:4! g1 c2:8 | -:16'),
            },
        },
        {
            name: 'Melodi',
            sound: 'spill',
            volume: 0.89,
            pan: -0.12,
            devices: [['styrke', { volum: 11 }]],
            parts: {
                Start: line(
                    'c5:2! e5 g5 c6 e6:4! c6 | g5:2! b5 d6 g6 f6:4! d6 | c5:2! e5 g5 c6 e6:4! g6 | f6:2 d6 b5 g5 g5:4 -:4',
                    0.8
                ),
                Bane: chipA,
                Hopp: chipB,
                Sjef: line(
                    `a5:2! a5 c6 a5 e6:4! d6:2 c6 | b5:2! a5 g#5 a5 e5:8 | f5:2! f5 a5 f5 c6:4! b5:2 a5 | g#5:2! a5 b5 c6 b5:8 |
                     d6:2! d6 f6 d6 a6:4! g6:2 f6 | e6:2! d6 c6 b5 a5:8 | g#5:2! b5 e6 g#6 e6 b5 g#5 e5 | e6:4! g#6 b6:8`,
                    0.8
                ),
                Mål: line('g5:2! c6 e6 g6 c7:8 | -:16'),
            },
        },
        {
            name: 'Ekko',
            sound: 'firkant',
            volume: 0.89,
            pan: 0.4,
            late: 0.5,
            devices: [['styrke', { volum: 4 }]],
            parts: { 'Bane 2': chipA, Hopp: chipB, 'Hopp 2': move(chipB, -12) },
        },
        {
            name: 'Raske akkorder',
            sound: 'spill',
            volume: 0.89,
            pan: 0.25,
            devices: [['styrke', { volum: 4 }]],
            parts: {
                'Bane 2': chipArp(chipChords),
                Hopp: chipArp(chipChords2),
                Sjef: chipArp(
                    'a3.c4.e4 | a3.c4.e4 | a3.c4.f4 | a3.c4.f4 | a3.d4.f4 | a3.d4.f4 | g#3.b3.e4 | g#3.b3.e4'
                ),
            },
        },
        {
            name: 'Andrestemme',
            sound: 'trekant',
            volume: 0.89,
            pan: -0.35,
            devices: [['styrke', { volum: 3 }]],
            parts: {
                'Bane 2': line(
                    `c5:8 g4 | d5 a4 | e5 c5 | b4:6 a4:2 g4:8 | c5:8 g4 | c5 f5 | g5 f5 | e5:6 -:2 e5:2 d5 e5:4`,
                    0.85
                ),
                'Hopp 2': line(
                    'c5:8 e5 | e5 b4 | a4 c5 | d5 b4 | c5 e5 | d5 g5 | c5 f5 | d5 f5',
                    0.85
                ),
            },
        },
    ],
};

export const BAND_SONGS = [POP, ROCK, FILM, SYNTHWAVE, GAME];

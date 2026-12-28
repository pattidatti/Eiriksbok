import { chain, comp, drums, hits, line, move, stack, times, type SongSpec } from './songKit';

/* Ferdige låter i hiphop-familien: boom bap, trap og lofi. Notespråket er forklart i songKit.ts. */

const DARK = 'bg-blekk text-white';
const CORAL = 'bg-korall text-blekk';

/* --- Hiphop ------------------------------------------------------------------------------- */

const soul = 'eb3.g3.bb3.d4 | eb3.g3.ab3.c4 | eb3.ab3.c4.g4 | f3.b3.d4.g4';
const soulHit = ['X-----..x--x----', 'X-----..x-----x-'];
const dusty = chain(
    drums({
        kick: 'X......x..x.....X.x....x..x.....X......x..x.....X.x....x..x.x...',
        snare: '....X..-.-..X......-X..-.-..X..-....X..-.-..X......-X..-....X.-o',
        hat: 'x.o.x.o-x.o.x.o.x.o.x.o-x.o.x...',
        open: '..............................o.',
    })
);
const trumpet =
    line(`-:4 g4:2 bb4 c5:3! bb4 g4:2 | eb5:6! d5:2 c5:8 | -:4 ab4:2 c5 eb5:3! c5 ab4:2 | g4:6 f4:2 d4:8 |
    -:4 g4:2 bb4 c5:3! d5 eb5:2 | g5:6! eb5:2 c5:8 | -:4 f5:2 eb5 c5:3! ab4 c5:2 | d5:6 b4:2 g4:8`);

const HIPHOP: SongSpec = {
    id: 'hiphop',
    name: 'Hiphop',
    text: 'Støvete trommer og jazz du kan rappe over',
    tile: DARK,
    key: 'Cm',
    bpm: 88,
    swing: 0.42,
    volume: 0.64,
    form: [
        ['Intro', 4],
        ['Vers', 8],
        ['Refreng', 8],
        ['Vers 2', 8],
        ['Refreng', 8],
        ['Pause', 4],
        ['Refreng 2', 8],
        ['Slutt', 2],
    ],
    tracks: [
        {
            name: 'Trommer',
            kind: 'drums',
            sound: 'boombap',
            volume: 0.8,
            feel: 0.8,
            devices: [
                ['eq', { bass: 2, topp: 1 }],
                ['komp', { mengde: 0.45, ut: 1 }],
                ['rom', { miks: 0.07, rom: 0 }],
            ],
            parts: {
                Intro: drums({
                    hat: 'x.o.x.o-x.o.x.o.',
                    kick: `${'.'.repeat(58)}x.....`,
                    snare: `${'.'.repeat(56)}..X.x.xX`,
                }),
                Vers: times(2, dusty),
                Refreng: chain(
                    dusty,
                    drums({
                        kick: 'X......x..x.....X.x....x..x.....X......x..x.....X.x....x........',
                        snare: '....X..-.-..X......-X..-.-..X..-....X..-.-..X......-X..-x.xoX.XX',
                        hat: 'x.o.x.o-x.o.x.o.x.o.x.o-x.o.x...',
                        crash: `x${'.'.repeat(63)}`,
                        tamb: '....x.......x...',
                    })
                ),
                Pause: drums({
                    hat: 'x.o.x.o-x.o.x.o.',
                    rim: '....x.......x...',
                    snare: `${'.'.repeat(56)}..x.x.XX`,
                }),
                Slutt: drums({ kick: 'X...............', snare: 'X...............' }, 2),
            },
        },
        {
            name: 'Bass',
            sound: 'bass',
            volume: 0.89,
            feel: 0.6,
            late: 0.012,
            devices: [
                ['styrke', { volum: 3 }],
                ['filter', { type: 0, frekvens: 0.55, spiss: 0.05, sveip: 0 }],
                ['komp', { mengde: 0.4 }],
            ],
            parts: {
                Vers: line(
                    `c2:5! -:2 c2:1 eb2:2 -:2 g1 bb1 | ab1:5! -:2 ab1:1 c2:2 -:2 eb2 g1 | f1:5! -:2 f1:1 ab1:2 -:2 c2 eb2 | g1:5! -:2 g1:1 b1:2 -:2 d2 b1`
                ),
                Refreng: line(
                    `c2:3! c2 eb2:2 -:2 g2 f2 eb2 | ab1:3! ab1 c2:2 -:2 eb2 c2 ab1 | f1:3! f1 ab1:2 -:2 c2 eb2 f2 | g1:3! g1 b1:2 -:2 d2 f2 b1`
                ),
                Slutt: hits(2, [0, 6, 'c2']),
            },
        },
        {
            name: 'El-piano',
            sound: 'rhodes',
            volume: 0.83,
            pan: -0.15,
            feel: 1,
            late: 0.015,
            strum: 0.012,
            devices: [
                ['filter', { type: 0, frekvens: 0.72, spiss: 0.05, sveip: 0 }],
                ['kor', { miks: 0.3, dybde: 0.35, fart: 0.15 }],
                ['rom', { miks: 0.16 }],
            ],
            parts: {
                Intro: comp(soul, soulHit),
                Vers: comp(soul, soulHit),
                Refreng: stack(
                    comp(soul, soulHit),
                    line('-:12 g4:2 bb4 | -:12 c5:2 eb5 | -:12 g4:2 ab4 | -:8 b4:2 d5 f5 d5')
                ),
                Pause: comp(soul, 'X---------------'),
                Slutt: hits(2, [0, 6, 'eb3'], [0, 6, 'g3'], [0, 6, 'bb3'], [0, 6, 'd4']),
            },
        },
        {
            name: 'Strykere',
            sound: 'strykere',
            volume: 0.89,
            pan: 0.25,
            feel: 0.4,
            devices: [
                ['styrke', { volum: 1 }],
                ['filter', { type: 0, frekvens: 0.72, spiss: 0.05, sveip: 0 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: {
                Refreng: line(
                    'g4.d5:12 g4.bb4:4 | g4.c5:16 | g4.c5:12 g4.eb5:4 | b4.f5:8 b4.d5',
                    1
                ),
                Pause: line('g4.d5:16 | g4.c5 | g4.c5 | b4.d5', 1),
            },
        },
        {
            name: 'Trompet',
            sound: 'trompet',
            volume: 0.89,
            pan: 0.1,
            feel: 0.8,
            late: 0.02,
            devices: [
                ['styrke', { volum: 6 }],
                ['ekko', { miks: 0.2, tid: 3, igjen: 0.3 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: { Refreng: trumpet },
        },
        {
            name: 'Vibrafon',
            sound: 'vibrafon',
            volume: 0.89,
            pan: 0.35,
            feel: 0.8,
            devices: [
                ['styrke', { volum: 7 }],
                ['ekko', { miks: 0.3, tid: 2, igjen: 0.4 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: {
                Intro: line('-:8 d5:2 -:2 g5:4 | -:16 | -:8 c5:2 -:2 g5:4 | -:8 f5:2 d5 b4:4'),
                Vers: line('-:16 | -:10 c5:2 eb5 g5 | -:16 | -:8 b4:2 d5 ab5:4'),
                'Vers 2': line(
                    '-:12 g5:2 f5 | eb5:4 c5:2 -:10 | -:12 c5:2 eb5 | d5:4 b4:2 -:2 ab5:2 f5 d5 b4'
                ),
                Pause: line('d5:4 -:12 | c5:4 -:8 eb5:4 | g5:4 -:12 | f5:4 d5 b4 g4'),
            },
        },
        {
            name: 'Gammel plate',
            sound: 'knitring',
            volume: 0.89,
            devices: [['styrke', { volum: 18 }]],
            parts: {
                Intro: hits(4, [0, 15.9, 'c4']),
                Pause: hits(4, [0, 15.9, 'c4']),
                Vers: hits(8, [0, 31.9, 'c4', 0.5]),
                Refreng: hits(8, [0, 31.9, 'c4', 0.5]),
                Slutt: hits(2, [0, 7.9, 'c4']),
            },
        },
    ],
};

/* --- Trap --------------------------------------------------------------------------------- */

const cold =
    line(`b4:3! e5 g5:2 f#5:3! e5 b4:2 | c5:3! e5 g5:2 b5:4! g5 | a4:3! c5 e5:2 g5:3! f#5 e5:2 | d#5:6! f#5:2 b4:8 |
    b4:3! e5 g5:2 f#5:3! e5 b4:2 | c5:3! e5 g5:2 b5:4! c6 | a5:3! g5 e5:2 c5:4 e5 | f#5:6! d#5:2 b4:8`);
const coldBass =
    line(`e1:7! -:1 e1:2 -:1 e1:3 g1:2 | c2:7! -:1 c2:2 -:1 c2:3 b1:2 | a1:7! -:1 a1:2 -:1 a1:3 e1:2 | b1:7! -:1 b1:3 a1 f#1:2 |
    e1:7! -:1 e1:2 -:1 e2:3 d2:2 | c2:7! -:1 c2:2 -:1 c2:3 g1:2 | a1:7! -:1 a1:2 -:1 a1:3 c2:2 | b1:5! -:1 b1:2 b2:4 b1`);
const coldPad = 'g3.b3.e4 | g3.c4.e4 | a3.c4.e4 | f#3.b3.d#4';
const trapHat = 'x.x.x.x.x.x.x3x.x.x.x3x.x.x.3.3.x.x.x.x.x2x2x.x.x.x.x.x.xxxx3333';

const TRAP: SongSpec = {
    id: 'trap',
    name: 'Trap',
    text: 'Kalde klokker, 808 og hi-hat i triller',
    tile: DARK,
    key: 'Em',
    bpm: 142,
    volume: 0.58,
    form: [
        ['Intro', 8],
        ['Refreng', 16],
        ['Vers', 16],
        ['Bro', 4],
        ['Refreng 2', 16],
        ['Slutt', 8],
    ],
    tracks: [
        {
            name: 'Trommer',
            kind: 'drums',
            sound: 'trap',
            volume: 0.8,
            devices: [
                ['eq', { bass: -2, topp: 8 }],
                ['vreng', { mengde: 0.12, klang: 0.95, miks: 0.3 }],
                ['komp', { mengde: 0.25 }],
            ],
            parts: {
                Intro: drums({
                    hat: 'x...x...x...x...',
                    snap: `${'........x.......'.repeat(7)}........x.xxXXXX`,
                }),
                Refreng: chain(
                    drums({
                        kick: 'X......x..x.....X.....x...x.....X......x..x.....X..x....x.......',
                        clap: '........X.......',
                        snare: '........x.......',
                        hat: trapHat,
                        open: '..............x.................',
                        crash: `X${'.'.repeat(63)}`,
                    }),
                    drums({
                        kick: 'X......x..x.....X.....x...x.....X......x..x.....X...............',
                        clap: '........X.......',
                        snare: `${'........x.......'.repeat(3)}........x..xx.xx`,
                        hat: trapHat,
                        rim: '...........x.......x......x.....',
                    })
                ),
                Vers: chain(
                    drums({
                        kick: 'X.........x.....X......x........X.........x.....X.....x...x.....',
                        clap: '........X.......',
                        hat: 'x.x.x.x.x.x.x.x.x.x.x.x.x3x.x.x.',
                        rim: `${'.'.repeat(27)}x..x.`,
                    }),
                    drums({
                        kick: 'X.........x.....X......x........X.........x.....X...............',
                        clap: '........X.......',
                        hat: 'x.x.x.x.x.x.x.x.x.x.x.x.x3x.x.x.x.x.x.x.x.x.x.x.x.x.3333........',
                        snare: `${'.'.repeat(56)}x.x.xxXX`,
                    })
                ),
                Bro: drums({
                    snare: 'x.......x.......x...x...x...x...x.x.x.x.x.x.x.x.xxxxxxxx........',
                    hat: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.................',
                }),
                Slutt: drums({ hat: 'x...x...x...x...', snap: '........x.......' }, 8),
            },
        },
        {
            name: '808',
            sound: 'dypbass',
            volume: 0.74,
            devices: [
                ['vreng', { mengde: 0.38, klang: 0.5, miks: 0.6 }],
                ['komp', { mengde: 0.3 }],
            ],
            parts: { Refreng: coldBass, Vers: coldBass },
        },
        {
            name: 'Kalde klokker',
            sound: 'klokkespill',
            volume: 0.73,
            pan: -0.1,
            feel: 0.3,
            devices: [
                ['styrke', { volum: 8 }],
                ['ekko', { miks: 0.28, tid: 2, igjen: 0.4 }],
                ['rom', { miks: 0.35, rom: 2 }],
            ],
            parts: {
                Intro: cold,
                Refreng: cold,
                Vers: line('b4:3! e5 g5:2 f#5:8 | -:16 | a4:3! c5 e5:2 g5:8 | -:16'),
                Bro: line(
                    'b4:3! e5 g5:2 f#5:3! e5 b4:2 | c5:3! e5 g5:2 b5:4! g5 | a4:3! c5 e5:2 g5:3! f#5 e5:2 | d#5:4! f#5 a5 b5'
                ),
                Slutt: cold,
            },
        },
        {
            name: 'Fløyte',
            sound: 'panfloyte',
            volume: 0.79,
            pan: 0.25,
            feel: 0.5,
            devices: [
                ['styrke', { volum: 7 }],
                ['ekko', { miks: 0.3, tid: 4, igjen: 0.4 }],
                ['rom', { miks: 0.4 }],
            ],
            parts: {
                'Refreng 2': line(
                    `-:8 b5:4! g5 | e5:12 -:4 | -:8 c6:4! b5 | b5:6 a5:2 f#5:8 | -:8 b5:4! e6 | g5:12 -:4 | e5:4 g5 a5 c6 | b5:12 -:4`
                ),
                Vers: line(`-:16 | -:4 g5:2 e5 c5:8 | -:16 | -:4 f#5:2 d#5 b4:8`),
            },
        },
        {
            name: 'Mørkt teppe',
            sound: 'mork',
            volume: 0.71,
            devices: [
                ['styrke', { volum: 4 }],
                ['bredde', { bredde: 1.4 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: {
                Intro: comp(coldPad, 'x---------------', 1),
                Refreng: comp(coldPad, 'x---------------', 1),
                Vers: comp(coldPad, 'x---------------', 1),
                Bro: comp(coldPad, 'x---------------', 1),
                Slutt: comp(coldPad, 'x---------------', 1),
            },
        },
        {
            name: 'Kor',
            sound: 'kor',
            volume: 0.79,
            devices: [
                ['styrke', { volum: 1 }],
                ['rom', { miks: 0.5, rom: 2 }],
            ],
            parts: {
                'Refreng 2': move(comp(coldPad, 'x---------------', 1), 12),
                Bro: move(comp(coldPad, 'x---------------', 1), 12),
            },
            moves: { volum: { Bro: [0.3, 1] } },
        },
        {
            name: 'Overganger',
            sound: 'sus',
            volume: 0.74,
            devices: [
                ['styrke', { volum: 3 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: { Intro: hits(8, [24, 7.8, 'c5']), Bro: hits(4, [4, 11.8, 'c5']) },
        },
    ],
};

/* --- Lofi --------------------------------------------------------------------------------- */

const tea = 'f3.a3.bb3.d4 | e3.a3.bb3.d4 | e3.g3.a3.c4 | f3.a3.c4.e4';
const tea2 = 'f3.a3.bb3.d4 | e3.g3.c4.d4 | e3.g3.a3.c4 | e3.f#3.a3.c4';
const teaBass =
    line(`g1:6! -:4 g1:2 d2:4 | c2:6! -:4 c2:2 e2:4 | f1:6! -:4 f1:2 c2:4 | d2:6! -:4 d2:2 a1:4 |
    g1:6! -:4 bb1:2 d2:4 | c2:6! -:4 g1:2 bb1:4 | f1:6! -:4 a1:2 c2:4 | d2:6! -:2 c2:4 a1`);
const lofiBeat = chain(
    drums({
        kick: 'X......x..x.....X......x..x...x.',
        snare: '....x.......x..-....x..-....x...',
        hat: 'x.o.x.oox.o.x.o.x.o.x.o.x.oox.o.',
    }),
    drums({
        kick: 'X......x..x.....X......x..x.....',
        snare: '....x.......x..-....x..-....x.-o',
        hat: 'x.o.x.oox.o.x.o.x.o.x.o.x.o.x...',
        open: `${'.'.repeat(30)}o.`,
    })
);

const LOFI: SongSpec = {
    id: 'lofi',
    name: 'Lofi',
    text: 'Rolig, varmt og litt slitent. Fint til lekser',
    tile: CORAL,
    key: 'F',
    bpm: 76,
    swing: 0.5,
    volume: 0.66,
    form: [
        ['Regn', 4],
        ['Te', 8],
        ['Kveld', 8],
        ['Te 2', 8],
        ['Stille', 4],
        ['Kveld 2', 8],
        ['Slutt', 4],
    ],
    tracks: [
        {
            name: 'Trommer',
            kind: 'drums',
            sound: 'lofi',
            volume: 0.8,
            feel: 1,
            late: 0.02,
            devices: [
                ['eq', { bass: -2, topp: 4 }],
                ['komp', { mengde: 0.35 }],
                ['rom', { miks: 0.1, rom: 0 }],
            ],
            parts: {
                Te: times(2, lofiBeat),
                Kveld: times(2, stack(lofiBeat, drums({ shaker: 'o.-.o.-.o.-.o.-.' }, 4))),
                Stille: drums({ rim: '....o.......o...', hat: 'o...o...o...o...' }, 4),
                Slutt: drums({
                    hat: 'x.o.x.o.x.o.x.o.x...............................................',
                }),
            },
        },
        {
            name: 'Kontrabass',
            sound: 'kontrabass',
            volume: 0.87,
            feel: 0.8,
            late: 0.015,
            devices: [['komp', { mengde: 0.35 }]],
            parts: { Te: teaBass, Kveld: teaBass, Slutt: hits(4, [0, 7, 'g1'], [8, 7, 'f1']) },
        },
        {
            name: 'Mykt el-piano',
            sound: 'rhodes',
            volume: 0.71,
            pan: -0.12,
            feel: 1,
            late: 0.03,
            strum: 0.018,
            devices: [
                ['filter', { type: 0, frekvens: 0.74, spiss: 0.05, sveip: 0 }],
                ['vreng', { mengde: 0.15, klang: 0.5, miks: 0.4 }],
                ['kor', { dybde: 0.4, fart: 0.12, miks: 0.4 }],
                ['rom', { miks: 0.2 }],
            ],
            parts: {
                Regn: comp(tea, 'x---------------', 1),
                Te: comp(`${tea} | ${tea2}`, ['X------x--o-----', 'X------x----o---']),
                Kveld: comp(`${tea} | ${tea2}`, ['X------x--x---o-', 'X---o--x--x-----']),
                Stille: comp(tea2, 'x---------------', 1),
                Slutt: hits(
                    4,
                    [0, 7, 'f3', 0.6],
                    [0, 7, 'a3', 0.6],
                    [0, 7, 'bb3', 0.6],
                    [0, 7, 'd4', 0.6],
                    [8, 8, 'e3', 0.6],
                    [8, 8, 'a3', 0.6],
                    [8, 8, 'c4', 0.6],
                    [8, 8, 'g4', 0.5]
                ),
            },
            moves: { 'filter.frekvens': { Regn: [0.45, 0.74] } },
        },
        {
            name: 'Dempet piano',
            sound: 'flygel-myk',
            volume: 0.89,
            pan: 0.2,
            feel: 1,
            late: 0.02,
            devices: [
                ['styrke', { volum: 6 }],
                ['filter', { type: 0, frekvens: 0.76, spiss: 0.05, sveip: 0 }],
                ['ekko', { miks: 0.2, tid: 3, igjen: 0.3 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: {
                Kveld: line(`d5:3 c5 a4:2 c5:6 -:2 | -:4 bb4:2 a4 g4:8 | a4:3 c5 e5:2 g5:6 -:2 | e5:4 c5:2 a4 c5:8 |
                    d5:3 c5 a4:2 f5:6 -:2 | -:4 e5:2 d5 bb4:8 | c5:3 a4 g4:2 a4:8 | -:4 a4:2 c5 f#5:4 e5`),
                Stille: line('-:8 d5:4 f5 | e5:8 d5:4 g4 | a4:16 | -:8 f#4:4 a4'),
            },
        },
        {
            name: 'Vibrafon',
            sound: 'vibrafon',
            volume: 0.89,
            pan: 0.4,
            feel: 1,
            devices: [
                ['styrke', { volum: 3 }],
                ['ekko', { miks: 0.35, tid: 4, igjen: 0.4 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: {
                Te: line('-:16 | -:8 g5:2 e5 d5:4 | -:16 | -:8 c5:2 e5 a5:4'),
                'Te 2': line('-:8 a5:2 f5 d5:4 | -:16 | -:8 g5:2 e5 c5:4 | -:8 a5:4 f5'),
                Slutt: line('-:8 d5:4 f5 | a5:16 | -:8 g5:4 c6 | e6:16'),
            },
        },
        {
            name: 'Varmt teppe',
            sound: 'varm',
            volume: 0.62,
            devices: [
                ['pump', { mengde: 0.3 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: {
                Kveld: comp(`${tea} | ${tea2}`, 'x---------------', 1),
                Stille: comp(tea2, 'x---------------', 1),
            },
        },
        {
            name: 'Gammel plate',
            sound: 'knitring',
            volume: 0.89,
            devices: [['styrke', { volum: 13 }]],
            parts: Object.fromEntries(
                Object.entries({ Regn: 4, Te: 8, Kveld: 8, Stille: 4, Slutt: 4 }).map(
                    ([part, bars]) => [part, hits(bars, [0, bars * 4 - 0.05, 'c4'])]
                )
            ),
        },
    ],
};

export const BEAT_SONGS = [HIPHOP, TRAP, LOFI];

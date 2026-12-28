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

/* Ferdige låter med tung bass: dubstep, neurofunk og drum and bass. Notespråket er forklart i
   songKit.ts. Tallet etter ~ er farten på pulsen i bassen: 2 er sakte, 4 er åttedeler, 6 er raskt. */

const DARK = 'bg-blekk text-white';
const BLUE = 'bg-aksent text-white';
const dots = (n: number) => '.'.repeat(n);
const drumBus: [string, Record<string, number>?][] = [
    ['eq', { bass: -2, topp: 3 }],
    ['ott', { mengde: 0.3, bass: 2, topp: 1 }],
    ['vreng', { mengde: 0.12, klang: 0.95, miks: 0.35 }],
    ['rom', { miks: 0.08, rom: 0 }],
];

/* --- Dubstep ------------------------------------------------------------------------------ */

const sky = 'e4.g4.b4.d5 | c4.g4.b4.e5 | a3.e4.g4.c5 | b3.f#4.b4.d#5';
const skyRoots = line('e2:16 | c2 | a1 | b1', 1);
const lost = line(`b4:6! e5:2 g5:8 | f#5:6 e5:2 b4:8 | c5:6! e5:2 a5:8 | f#5:12 d#5:4 |
    b4:6! e5:2 g5:4 b5 | a5:6 g5:2 e5:8 | c5:4! e5 a5 c6 | b5:16`);
const dubBar = { snare: '........X.......', clap: '........x.......' };

const DUBSTEP: SongSpec = {
    id: 'dubstep',
    name: 'Dubstep',
    text: 'Vakkert først, så slipper bassen',
    tile: DARK,
    key: 'Em',
    bpm: 140,
    volume: 0.58,
    form: [
        ['Intro', 8],
        ['Oppbygging', 8],
        ['Slipp', 16],
        ['Pause', 8],
        ['Oppbygging', 8],
        ['Slipp 2', 16],
        ['Slutt', 4],
    ],
    tracks: [
        {
            name: 'Trommer',
            kind: 'drums',
            sound: 'dubstep',
            volume: 0.8,
            devices: drumBus,
            moves: { volum: { Oppbygging: [0.55, 0.85] } },
            parts: {
                Intro: drums({ hat: 'o...o...o...o...', rim: '........o.......' }, 8),
                Oppbygging: chain(
                    drums({ kick: 'X...X...X...X...', snare: 'x...x...x...x...' }, 4),
                    drums({ kick: 'X...X...X...X...', snare: 'x.x.x.x.x.x.x.x.' }, 2),
                    drums({ snare: `xxxxxxxxxxxxxxxx${dots(16)}`, clap: `${dots(24)}X.......` })
                ),
                Slipp: chain(
                    drums({
                        ...dubBar,
                        kick: 'X.....x.......x.X..x.........xx.X.....x.......x.X..x............',
                        hat: 'x.xxx.x.x.xxx.x.x.xxx.x.x.x3x.x.',
                        crash: `X${dots(63)}`,
                        low: `${dots(58)}x.x.x.`,
                    }),
                    drums({
                        ...dubBar,
                        kick: 'X.....x.......x.X..x.........xx.X.....x.......x.X...............',
                        hat: 'x.xxx.x.x.xxx.x.x.xxx.x.x.x3x.x.',
                        snare: `${'........X.......'.repeat(3)}........X.x.xxXX`,
                    })
                ),
                'Slipp 2': chain(
                    drums(
                        {
                            ...dubBar,
                            kick: 'X..x..x.....x.x.X..x..x.......x.',
                            open: '....x.......x...',
                            hat: 'x3x.x.x3x.x.x.x.x3x.x.x.x.x.3.3.',
                            crash: `X${dots(63)}`,
                        },
                        4
                    ),
                    drums({
                        kick: 'X..x..x.....x.x.X..x..x.......x.X..x..x.....x.x.X...............',
                        clap: '........x.......',
                        open: '....x.......x...',
                        hat: 'x3x.x.x3x.x.x.x.x3x.x.x.x.x.3.3.',
                        snare: `${'........X.......'.repeat(3)}x.x.x.x.xxxxXXXX`,
                    })
                ),
                Pause: drums(
                    { rim: '........x.......', hat: 'o.o.o.o.o.o.o.o.', kick: 'x...............' },
                    8
                ),
                Slutt: drums(
                    {
                        kick: 'X...............',
                        crash: 'X...............',
                        clap: 'X...............',
                    },
                    4
                ),
            },
        },
        {
            name: 'Dyp bunn',
            sound: 'dypbass',
            volume: 0.79,
            devices: [['styrke', { volum: 5 }]],
            parts: {
                Intro: skyRoots,
                Pause: skyRoots,
                Slutt: hits(4, [0, 14, 'e1']),
            },
        },
        {
            name: 'Knurr',
            sound: 'b-knurr',
            volume: 0.97,
            devices: [
                ['styrke', { volum: 11 }],
                ['ott', { mengde: 0.6, topp: 4 }],
                ['bredde', { bredde: 1.4 }],
                ['pump', { kilde: 3, mengde: 0.55, slipp: 0.2 }],
            ],
            parts: {
                Slipp: line(`e2:6!~4 -:2 e2:2~6 e2~6 -:4 | -:16 | e2:4!~5 -:2 e2:2~6 g2:4~4 -:4 | -:16 |
                    e2:6!~4 -:2 e2:2~6 e2~6 -:4 | -:16 | c2:4!~5 -:2 c2:2~6 d2:4~4 -:4 | b1:4!~6 -:12`),
                'Slipp 2':
                    line(`e2:3!~4 e2~6 e2:2~6 -:8 | -:8 g2:2!~6 f#2~6 e2:4~4 | e2:3!~5 e2~6 e2:2~6 -:8 | -:8 b1:2!~6 d2~6 d#2:4~4 |
                    e2:3!~4 e2~6 e2:2~6 -:8 | -:8 g2:2!~6 a2~6 b2:4~4 | c2:3!~5 c2~6 c2:2~6 -:8 | b1:4!~6 -:12`),
            },
        },
        {
            name: 'Yoi',
            sound: 'b-yoi',
            volume: 0.97,
            devices: [
                ['styrke', { volum: 10 }],
                ['ott', { mengde: 0.55, topp: 3 }],
                ['bredde', { bredde: 1.3 }],
                ['rom', { miks: 0.1, rom: 0 }],
                ['pump', { kilde: 3, mengde: 0.55, slipp: 0.2 }],
            ],
            parts: {
                Slipp: line(`-:16 | e2:4!~3 -:2 e2:2~4 g2:4~3 e2:2~4 -:2 | -:16 | b1:4!~3 -:2 d2:2~4 e2:4~2 -:4 |
                    -:16 | e2:4!~3 -:2 e2:2~4 b2:4~3 a2:2~4 -:2 | -:16 | -:4 b1:2!~4 b1~4 d#2:4~3 -:4`),
                'Slipp 2':
                    line(`-:8 e2:4!~3 -:4 | e2:4!~2 -:12 | -:8 e2:2!~4 g2:2~4 -:4 | b2:4!~3 -:12 |
                    -:8 e2:4!~3 -:4 | e2:4!~2 -:12 | -:8 c2:2!~4 d2:2~4 -:4 | -:4 b1:2!~4 b1~4 d#2:4~3 -:4`),
            },
        },
        {
            name: 'Skrik',
            sound: 'b-skrik',
            volume: 0.89,
            devices: [
                ['styrke', { volum: 6 }],
                ['ott', { mengde: 0.5, topp: 2 }],
                ['bredde', { bredde: 1.4 }],
                ['rom', { miks: 0.15, rom: 0 }],
                ['pump', { kilde: 3, mengde: 0.5, slipp: 0.2 }],
            ],
            parts: {
                Slipp: line(
                    `-:12 e3:2!~6 e3~6 | -:16 | -:12 g3:2!~6 e3~6 | -:16 | -:12 e3:2!~6 e3~6 | -:16 | -:12 b3:2!~6 a3~6 | -:16`
                ),
                'Slipp 2': line(
                    `-:12 e3:2!~6 g3~6 | -:16 | -:12 b3:2!~6 g3~6 | -:16 | -:12 e3:2!~6 g3~6 | -:16 | -:12 g3:2!~6 a3~6 | -:16`
                ),
            },
        },
        {
            name: 'Himmel',
            sound: 'n-himmel',
            volume: 0.67,
            devices: [
                ['styrke', { volum: 10 }],
                ['ekko', { miks: 0.2 }],
                ['rom', { miks: 0.45 }],
            ],
            parts: {
                Intro: comp(sky, 'x---------------', 1),
                Oppbygging: comp(sky, 'x---------------', 1),
                Pause: comp(sky, 'x---------------', 1),
                Slutt: hits(4, [0, 15, 'e4'], [0, 15, 'g4'], [0, 15, 'b4']),
            },
        },
        {
            name: 'Melodi',
            sound: 'is',
            volume: 0.71,
            pan: 0.12,
            devices: [
                ['styrke', { volum: 9 }],
                ['ekko', { miks: 0.28, tid: 3, igjen: 0.4 }],
                ['rom', { miks: 0.4 }],
            ],
            parts: {
                Intro: lost,
                Oppbygging: move(lost, 0),
                Pause: stack(lost, move(lost, -12, 0.7)),
            },
        },
        {
            name: 'Akkordstøt',
            sound: 'supersag',
            volume: 0.43,
            devices: [
                ['styrke', { volum: 12 }],
                ['filter', { type: 0, frekvens: 0.92, spiss: 0.15, sveip: 0 }],
                ['bredde', { bredde: 1.3 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: {
                Oppbygging: comp(`${sky} | ${sky}`, [
                    'x---x---x---x---',
                    'x---x---x---x---',
                    'x---x---x---x---',
                    'x---x---x---x---',
                    'x-x-x-x-x-x-x-x-',
                    'x-x-x-x-x-x-x-x-',
                    'xxxxxxxxxxxxxxxx',
                    '................',
                ]),
                'Slipp 2': comp(`${sky} | ${sky}`, 'x-..............', 0.9),
            },
            moves: { 'filter.frekvens': { Oppbygging: [0.4, 0.92] } },
        },
        {
            name: 'Stigning',
            sound: 'n-stig',
            volume: 0.75,
            devices: [
                ['styrke', { volum: 4 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: { Oppbygging: hits(8, [0, 28, 'e4']) },
        },
        {
            name: 'Smell',
            sound: 'smell',
            volume: 0.89,
            devices: [
                ['styrke', { volum: 8 }],
                ['rom', { miks: 0.5, rom: 2 }],
            ],
            parts: {
                Slipp: hits(16, [0, 5, 'e1']),
                Pause: hits(8, [0, 6, 'e1', 0.7]),
                Slutt: hits(4, [0, 6, 'e1']),
            },
        },
    ],
};

/* --- Neurofunk ---------------------------------------------------------------------------- */

const steel = 'g3.d4.f4.bb4 | g3.d4.g4.bb4 | eb4.g4.bb4 | d4.ab4.c5';
const alarm = line(`d5:12 f5:4 | g5:16 | bb5:12 a5:4 | ab5:16`);
const neuroBeat = {
    kick: 'X.........x.....X.........x.....',
    snare: '....X.......X...',
    hat: 'x.x.x.x.x.x.x.x.',
    rim: '.......-.-.....-',
};

const NEUROFUNK: SongSpec = {
    id: 'neurofunk',
    name: 'Neurofunk',
    text: 'Rask, mørk og full av bass som snakker',
    tile: BLUE,
    key: 'Gm',
    bpm: 174,
    volume: 0.6,
    form: [
        ['Intro', 16],
        ['Oppbygging', 8],
        ['Slipp', 16],
        ['Slipp 2', 16],
        ['Pause', 8],
        ['Oppbygging', 8],
        ['Slipp 3', 16],
        ['Slutt', 4],
    ],
    tracks: [
        {
            name: 'Trommer',
            kind: 'drums',
            sound: 'neuro',
            volume: 0.8,
            devices: drumBus,
            moves: { volum: { Oppbygging: [0.55, 0.85] } },
            parts: {
                Intro: chain(
                    drums({ hat: 'x.o.x.o.x.o.x.o.', rim: '........o.......' }, 8),
                    drums(
                        {
                            hat: 'x.o.x.o.x.o.x.o.',
                            kick: 'X...............',
                            snare: '........x.......',
                        },
                        7
                    ),
                    drums({ snare: '........x.x.xxXX', kick: 'X...............' })
                ),
                Oppbygging: chain(
                    drums({ snare: 'x...x...x...x...', kick: 'X...X...X...X...' }, 4),
                    drums({ snare: 'x.x.x.x.x.x.x.x.', kick: 'X...X...X...X...' }, 2),
                    drums({ snare: `xxxxxxxxxxxxxxxxxxxxXXXX${dots(8)}`, clap: `${dots(28)}X...` })
                ),
                Slipp: chain(
                    drums({ ...neuroBeat, ride: 'o...o...o...o...', crash: `X${dots(111)}` }, 7),
                    drums({
                        kick: 'X.........x.....',
                        snare: '....X..o.oxxX.XX',
                        hat: 'x.x.x.x.........',
                    })
                ),
                'Slipp 2': chain(
                    drums(
                        {
                            ...neuroBeat,
                            kick: 'X..x......x.....X.....x...x..x..',
                            shaker: 'xoxoxoxoxoxoxoxo',
                            open: '......x.......x.',
                            crash: `X${dots(111)}`,
                        },
                        7
                    ),
                    drums({
                        kick: 'X..x......x.....',
                        snare: '....X..o.xxxXXXX',
                        shaker: 'xoxoxoxo........',
                    })
                ),
                Pause: chain(
                    drums(
                        {
                            kick: 'X.....x.........',
                            snare: '........X.......',
                            hat: 'x.o.x.o.x.o.x.o3',
                        },
                        7
                    ),
                    drums({ kick: 'X...............', snare: '........X.x.xxXX' })
                ),
                Slutt: drums(
                    {
                        kick: 'X...............',
                        crash: 'X...............',
                        snare: 'X...............',
                    },
                    4
                ),
            },
        },
        {
            name: 'Neurobass',
            sound: 'n-neuro',
            volume: 0.94,
            devices: [
                ['styrke', { volum: 8 }],
                ['hull', { frekvens: 0.4, bredde: 0.6, sveip: 0.35, fart: 0 }],
                ['ott', { mengde: 0.6, topp: 4 }],
                ['bredde', { bredde: 1.4 }],
                ['pump', { kilde: 3, mengde: 0.55, slipp: 0.2 }],
            ],
            parts: {
                Slipp: line(`g2:6!~4 -:2 g2:2~6 g2~6 -:4 | -:16 | g2:3!~4 g2~6 bb2:2~4 -:2 g2:4~3 -:2 | -:16 |
                    g2:6!~4 -:2 g2:2~6 g2~6 -:4 | -:16 | ab2:3!~4 ab2~6 g2:2~4 -:2 f2:4~3 -:2 | g2:4!~6 -:12`),
                'Slipp 2':
                    line(`g2:3!~4 g2~6 g2:2~6 -:2 bb2:2~4 g2~4 -:2 | g2:4!~3 -:12 | g2:3!~4 g2~6 g2:2~6 -:2 ab2:2~4 g2~4 -:2 | f2:4!~3 -:12 |
                    g2:3!~4 g2~6 g2:2~6 -:2 bb2:2~4 c3~4 -:2 | g2:4!~3 -:12 | ab2:3!~4 ab2~6 ab2:2~6 -:2 g2:2~4 f2~4 -:2 | g2:4!~6 -:12`),
            },
        },
        {
            name: 'Snakk',
            sound: 'n-snakk',
            volume: 0.94,
            devices: [
                ['styrke', { volum: 5 }],
                ['ott', { mengde: 0.55, topp: 3 }],
                ['bredde', { bredde: 1.3 }],
                ['rom', { miks: 0.08, rom: 0 }],
                ['pump', { kilde: 3, mengde: 0.5, slipp: 0.2 }],
            ],
            parts: {
                Slipp: line(`-:16 | -:2 g2:4!~4 -:2 g2:2~6 bb2~6 g2:4~4 | -:16 | -:2 f2:4!~4 -:2 ab2:2~6 g2~6 -:4 |
                    -:16 | -:2 g2:4!~4 -:2 g2:2~6 bb2~6 c3:4~4 | -:16 | -:6 g2:2!~6 f2~6 d2:4~4 -:2`),
                'Slipp 2':
                    line(`-:16 | -:6 g2:2!~4 -:2 g2:2~6 bb2:4~4 | -:16 | -:6 ab2:2!~4 -:2 g2:2~6 f2:4~4 |
                    -:16 | -:6 g2:2!~4 -:2 g2:2~6 d3:4~4 | -:16 | -:6 g2:2!~6 f2~6 d2:4~4 -:2`),
            },
        },
        {
            name: 'Reese',
            sound: 'n-reese',
            volume: 0.69,
            devices: [
                ['filter', { type: 0, frekvens: 0.7, spiss: 0.15, sveip: 0 }],
                ['ott', { mengde: 0.35 }],
                ['pump', { kilde: 3, mengde: 0.6, slipp: 0.2 }],
            ],
            parts: {
                Intro: line('g2:16 | g2:12 bb2:4 | eb2:16 | f2:12 d2:4', 1),
                Pause: line('g2:16 | g2:12 bb2:4 | eb2:16 | f2:12 d2:4', 1),
                Slutt: hits(4, [0, 14, 'g2']),
            },
            moves: { 'filter.frekvens': { Intro: [0.25, 0.75], Slutt: [0.7, 0.3] } },
        },
        {
            name: 'Himmel',
            sound: 'n-himmel',
            volume: 0.71,
            devices: [
                ['styrke', { volum: 7 }],
                ['ekko', { miks: 0.2 }],
                ['rom', { miks: 0.45 }],
            ],
            parts: {
                Intro: comp(steel, 'x---------------', 1),
                Oppbygging: comp(steel, 'x---------------', 1),
                Pause: comp(steel, 'x---------------', 1),
                Slutt: hits(4, [0, 15, 'g3'], [0, 15, 'd4'], [0, 15, 'bb4']),
            },
        },
        {
            name: 'Alarm',
            sound: 'mork',
            volume: 0.75,
            pan: 0.1,
            devices: [
                ['styrke', { volum: 6 }],
                ['ekko', { miks: 0.35, tid: 3, igjen: 0.45 }],
                ['rom', { miks: 0.45 }],
            ],
            parts: {
                Intro: chain({ notes: [], len: 32 }, times(2, alarm)),
                Oppbygging: alarm,
                Pause: alarm,
                'Slipp 3': alarm,
            },
        },
        {
            name: 'Zap',
            sound: 'n-laser',
            volume: 0.89,
            pan: -0.3,
            devices: [
                ['styrke', { volum: 6 }],
                ['ekko', { miks: 0.3, tid: 2, igjen: 0.4 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: { Slipp: hits(8, [14.5, 0.5, 'g4'], [29, 0.5, 'd5'], [30.5, 0.5, 'g4']) },
        },
        {
            name: 'Stigning',
            sound: 'n-stig',
            volume: 0.75,
            devices: [
                ['styrke', { volum: 1 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: { Oppbygging: hits(8, [0, 30, 'g4']) },
        },
        {
            name: 'Smell',
            sound: 'smell',
            volume: 0.89,
            devices: [
                ['styrke', { volum: 3 }],
                ['rom', { miks: 0.5, rom: 2 }],
            ],
            parts: {
                Slipp: hits(16, [0, 5, 'g1']),
                Pause: hits(8, [0, 6, 'g1', 0.7]),
                Slutt: hits(4, [0, 6, 'g1']),
            },
        },
    ],
};

/* --- Drum and bass ------------------------------------------------------------------------ */

const air = 'f3.a3.c4.e4 | f3.a3.c4.d4 | f3.a3.bb3.d4 | g3.a3.c4.e4';
const airHigh = 'e4.a4.c5 | d4.f4.a4 | d4.f4.a4 | e4.g4.c5';
const rain = line(`a4:4! c5:2 d5:6 e5:4 | f5:6! e5:2 d5:8 | d5:4! f5:2 a5:6 g5:4 | e5:12 -:4 |
    a4:4! c5:2 d5:6 e5:4 | a5:6! f5:2 d5:8 | bb5:4! a5:2 f5:6 d5:4 | e5:8 c5`);
const liquid = {
    kick: 'X.........x.....X.........x.....',
    snare: '....X..-.-..X..-',
    hat: 'x.o.x.o.x.o.x.o.',
    shaker: 'o-x-o-x-o-x-o-x-',
};
const flow =
    line(`d2:6! -:2 d2:2 -:2 f2:4 | bb1:6! -:2 bb1:2 -:2 a1:4 | g1:6! -:2 g1:2 -:2 bb1:4 | a1:6! -:2 a1:2 c2 e2:4 |
    d2:6! -:2 d2:2 -:2 a2:4 | bb1:6! -:2 bb1:2 -:2 d2:4 | g1:6! -:2 g1:2 bb1 d2:4 | a1:6! -:2 -:8`);

const DNB: SongSpec = {
    id: 'dnb',
    name: 'Drum and bass',
    text: 'Raskt og svevende, med varm bass',
    tile: DARK,
    key: 'Dm',
    bpm: 174,
    volume: 0.7,
    form: [
        ['Intro', 16],
        ['Oppbygging', 8],
        ['Slipp', 16],
        ['Slipp 2', 16],
        ['Pause', 8],
        ['Oppbygging', 8],
        ['Slipp 2', 16],
        ['Slutt', 8],
    ],
    tracks: [
        {
            name: 'Trommer',
            kind: 'drums',
            sound: 'dnb',
            volume: 0.8,
            feel: 0.4,
            devices: [
                ['eq', { bass: -2, topp: 4 }],
                ['komp', { mengde: 0.35 }],
                ['rom', { miks: 0.1, rom: 0 }],
            ],
            parts: {
                Intro: chain(
                    drums({ shaker: liquid.shaker }, 8),
                    drums({ shaker: liquid.shaker, hat: liquid.hat, rim: '....x.......x...' }, 8)
                ),
                Oppbygging: chain(
                    drums(
                        {
                            kick: 'X.........x.....',
                            shaker: liquid.shaker,
                            rim: '....x.......x...',
                        },
                        4
                    ),
                    drums({ snare: 'o...o...o...o...x...x...x...x...', shaker: liquid.shaker }),
                    drums({ snare: 'x.x.x.x.x.x.x.x.xxxxxxxxXX......' })
                ),
                Slipp: chain(
                    drums({ ...liquid, ride: 'x...x...x...x...', crash: `X${dots(111)}` }, 7),
                    drums({ ...liquid, kick: 'X.........x.....', snare: '....X..-.-x.X.xx' })
                ),
                'Slipp 2': chain(
                    drums(
                        {
                            ...liquid,
                            kick: 'X.........x.....X..x......x.....',
                            ride: 'x...x...x...x...',
                            open: '......x.......x.',
                            conga: '.x....x..x....x.',
                            crash: `X${dots(111)}`,
                        },
                        7
                    ),
                    drums({ kick: 'X.........x.....', snare: '....X..-.xx.xxXX', hat: liquid.hat })
                ),
                Pause: drums({ shaker: liquid.shaker, snap: '........x.......' }, 8),
                Slutt: drums(
                    { shaker: liquid.shaker, hat: liquid.hat, rim: '....x.......x...' },
                    8
                ),
            },
        },
        {
            name: 'Reese-bass',
            sound: 'reese',
            volume: 0.73,
            devices: [
                ['filter', { type: 0, frekvens: 0.6, spiss: 0.1, sveip: 0 }],
                ['komp', { mengde: 0.3 }],
                ['pump', { kilde: 3, mengde: 0.6, slipp: 0.2 }],
            ],
            parts: { Slipp: move(flow, 12), Pause: line('d3:16 | bb2 | g2 | a2', 1) },
            moves: {
                'filter.frekvens': {
                    Slipp: [0.55, 0.62],
                    'Slipp 2': [0.64, 0.7],
                    Pause: [0.3, 0.45],
                },
            },
        },
        {
            name: 'El-piano',
            sound: 'rhodes',
            volume: 0.55,
            pan: -0.15,
            feel: 0.8,
            strum: 0.015,
            devices: [
                ['kor', { miks: 0.4 }],
                ['ekko', { miks: 0.22, tid: 3, igjen: 0.35 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: {
                Intro: comp(air, ['x---------------', 'x---------x-----']),
                Oppbygging: comp(air, ['x-----x---x-----']),
                Slipp: comp(air, ['X-----x---------', 'X---------x-----']),
                Pause: comp(air, ['x---------------']),
                Slutt: comp(air, ['x---------------']),
            },
        },
        {
            name: 'Luftig teppe',
            sound: 'is',
            volume: 0.6,
            devices: [
                ['pump', { mengde: 0.35 }],
                ['rom', { miks: 0.45, rom: 2 }],
            ],
            parts: {
                Intro: comp(airHigh, 'x---------------', 1),
                Oppbygging: comp(airHigh, 'x---------------', 1),
                Slipp: comp(airHigh, 'x---------------', 1),
                Pause: comp(airHigh, 'x---------------', 1),
                Slutt: comp(airHigh, 'x---------------', 1),
            },
            moves: { volum: { Intro: [0.25, 1], Slutt: [1, 0.15] } },
        },
        {
            name: 'Stemme',
            sound: 'ooh',
            volume: 0.89,
            pan: 0.05,
            feel: 0.4,
            devices: [
                ['styrke', { volum: 3 }],
                ['ekko', { miks: 0.3, tid: 3, igjen: 0.4 }],
                ['rom', { miks: 0.4, rom: 2 }],
            ],
            parts: { Slipp: rain, Pause: rain, Intro: chain({ notes: [], len: 32 }, rain) },
        },
        {
            name: 'Piano-pynt',
            sound: 'piano',
            volume: 0.71,
            pan: 0.35,
            feel: 0.6,
            devices: [
                ['eq', { bass: -8, topp: 3 }],
                ['ekko', { miks: 0.4, tid: 3, igjen: 0.45 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: {
                'Slipp 2': move(arp(air, '3.2.1.3.2.1.3.2.', 1), 12),
                Oppbygging: move(arp(air, '3.2.1.3.2.1.3.2.', 1), 12),
                Slutt: move(arp(air, '3...1...2...1...', 1), 12),
            },
        },
        {
            name: 'Sub',
            sound: 'dypbass',
            volume: 0.64,
            parts: { Slipp: move(flow, 0), Slutt: bass('d2 bb1 g1 a1', '1---------------') },
        },
        {
            name: 'Sus',
            sound: 'sus',
            volume: 0.78,
            devices: [
                ['styrke', { volum: 3 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: { Oppbygging: hits(8, [16, 14.5, 'c5']), Intro: hits(16, [56, 7.8, 'c5', 0.6]) },
        },
        {
            name: 'Smell',
            sound: 'smell',
            volume: 0.8,
            devices: [['rom', { miks: 0.5, rom: 2 }]],
            parts: { Slipp: hits(16, [0, 5, 'd2']), Pause: hits(8, [0, 6, 'd2', 0.7]) },
        },
    ],
};

export const HEAVY_SONGS = [DUBSTEP, NEUROFUNK, DNB];

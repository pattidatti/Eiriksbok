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

/* Ferdige låter til dansegulvet: house, EDM og reggaeton. Notespråket er forklart i songKit.ts. */

const BLUE = 'bg-aksent text-white';
const CORAL = 'bg-korall text-blekk';
const none = '.'.repeat(16);

/* --- House -------------------------------------------------------------------------------- */

const deep = 'g3.b3.c4.e4 | g3.a3.c4.e4 | f3.a3.c4.e4 | g3.b3.d4.e4';
const deep2 = 'g3.b3.c4.e4 | g3.a3.c4.e4 | f3.a3.c4.e4 | g#3.b3.d4.e4';
const stabs = ['X..x..x...x..x..', 'X..x..x.x..x..x.'];
const houseBass = bass(
    'a1 f1 d2 e1 a1 f1 d2 e1',
    ['..1.1..1..1.8.1.', '..1.1..1..1.5.8.', '..1.1..1..1.8.1.', '..1.1..1..7.8.5.'],
    0.85
);
const houseKit = {
    kick: 'X...X...X...X...',
    clap: '....x.......x...',
    open: '..x...x...x...x.',
    hat: 'o.-xo.-xo.-xo.-x',
    shaker: 'o-x-o-x-o-x-o-x-',
};
const houseHook = line(
    `-:4 e5:1! e5 -:2 d5:1 -:1 c5:2 -:4 | -:4 e5:1! e5 -:2 g5:1 -:1 e5:2 -:4 |
    -:4 a5:1! a5 -:2 g5:1 -:1 e5:2 d5:2 c5 | b4:3! d5 e5:6 -:4`,
    0.9
);

const HOUSE: SongSpec = {
    id: 'house',
    name: 'House',
    text: 'Varme pianostøt og en bass som ruller',
    tile: BLUE,
    key: 'Am',
    bpm: 123,
    swing: 0.18,
    volume: 0.62,
    form: [
        ['Intro', 8],
        ['Groove', 8],
        ['Piano', 8],
        ['Oppbygging', 8],
        ['Drop', 16],
        ['Pause', 8],
        ['Oppbygging', 8],
        ['Drop 2', 16],
        ['Slutt', 8],
    ],
    tracks: [
        {
            name: 'Trommer',
            kind: 'drums',
            sound: 'klubb',
            volume: 0.8,
            devices: [
                ['eq', { bass: -2, topp: 4 }],
                ['komp', { mengde: 0.3 }],
                ['rom', { miks: 0.08, rom: 0 }],
            ],
            parts: {
                Intro: chain(
                    drums({ kick: houseKit.kick, shaker: houseKit.shaker }, 4),
                    drums({ kick: houseKit.kick, shaker: houseKit.shaker, open: houseKit.open }, 4)
                ),
                Groove: chain(
                    drums(houseKit, 7),
                    drums({ ...houseKit, kick: 'X...X...X.......', snare: '..........x.x.xx' })
                ),
                Piano: chain(
                    drums({ ...houseKit, rim: '...x..x....x..x.' }, 7),
                    drums({
                        kick: 'X...............',
                        clap: '....x.......x...',
                        shaker: houseKit.shaker,
                        rim: '...x..x....x..x.',
                    })
                ),
                Oppbygging: chain(
                    drums(
                        { clap: '....x.......x...', shaker: houseKit.shaker, kick: houseKit.kick },
                        4
                    ),
                    drums(
                        {
                            snare: 'x...x...x...x...',
                            shaker: 'x-x-x-x-x-x-x-x-',
                            kick: houseKit.kick,
                        },
                        2
                    ),
                    drums({
                        snare: 'x.x.x.x.x.x.x.x.xxxxxxxxXXXX....',
                        shaker: 'x-x-x-x-x-x-x-x-',
                        clap: `${none}............X...`,
                    })
                ),
                Drop: chain(
                    drums(
                        { ...houseKit, crash: `X${'.'.repeat(111)}`, rim: '...x..x....x..x.' },
                        7
                    ),
                    drums({ ...houseKit, kick: 'X...X...X..X..X.', snare: '.......-..o.o.xx' })
                ),
                'Drop 2': chain(
                    drums(
                        {
                            ...houseKit,
                            crash: `X${'.'.repeat(111)}`,
                            rim: '...x..x....x..x.',
                            conga: '..x..x....x..x..',
                            conga2: '.......x.......x',
                        },
                        7
                    ),
                    drums({
                        ...houseKit,
                        kick: 'X...X...X.......',
                        snare: '..o.o.x.x.xxxXXX',
                        conga: '..x..x....x..x..',
                    })
                ),
                Pause: drums({ shaker: houseKit.shaker, snap: '....x.......x...' }, 8),
                Slutt: drums(
                    { kick: houseKit.kick, open: houseKit.open, shaker: houseKit.shaker },
                    8
                ),
            },
        },
        {
            name: 'Bass',
            sound: 'housebass',
            volume: 0.89,
            devices: [
                ['styrke', { volum: 2 }],
                ['vreng', { mengde: 0.15, klang: 0.5, miks: 0.5 }],
                ['pump', { mengde: 0.5 }],
            ],
            parts: { Groove: houseBass, Piano: houseBass, Drop: houseBass, Slutt: houseBass },
        },
        {
            name: 'Piano',
            sound: 'piano',
            volume: 0.89,
            feel: 0.4,
            devices: [
                ['styrke', { volum: 4 }],
                ['eq', { bass: -8, midt: 1, topp: 5 }],
                ['komp', { mengde: 0.35 }],
                ['pump', { mengde: 0.35 }],
                ['rom', { miks: 0.18 }],
            ],
            parts: {
                Piano: comp(deep, stabs, 0.7),
                Oppbygging: comp(
                    `${deep} | ${deep2}`,
                    [
                        'X..x..x...x..x..',
                        'X..x..x.x..x..x.',
                        'X..x..x...x..x..',
                        'x.x.x.x.x.x.x...',
                    ],
                    0.7
                ),
                Drop: stack(
                    comp(`${deep} | ${deep2}`, stabs, 0.7),
                    move(comp(`${deep} | ${deep2}`, stabs, 0.7), 12, 0.7)
                ),
                Pause: stack(
                    comp(`${deep} | ${deep2}`, ['X--x--x---------', 'X--x--x-----x---'], 1),
                    line('a2:16 | f2 | d3 | e2 | a2 | f2 | d3 | e2')
                ),
            },
        },
        {
            name: 'Orgelstøt',
            sound: 'dyp-house',
            volume: 0.87,
            pan: 0.3,
            devices: [
                ['filter', { type: 0, frekvens: 0.75, spiss: 0.25, sveip: 0 }],
                ['pump', { mengde: 0.6 }],
                ['ekko', { miks: 0.3, tid: 2, igjen: 0.4 }],
                ['rom', { miks: 0.25 }],
            ],
            parts: {
                Intro: comp(deep, '...x..x....x..x.'),
                Groove: comp(deep, '...x..x....x..x.'),
                Slutt: comp(deep, '...x..x....x..x.'),
            },
            moves: { 'filter.frekvens': { Intro: [0.42, 0.75], Slutt: [0.75, 0.4] } },
        },
        {
            name: 'Strykere',
            sound: 'disco',
            volume: 0.75,
            devices: [
                ['pump', { mengde: 0.6 }],
                ['kor', { miks: 0.4 }],
                ['rom', { miks: 0.4 }],
            ],
            parts: {
                Oppbygging: line(
                    'b4.e5:16 | a4.e5 | a4.d5 | b4.e5 | c5.e5 | c5.a5 | d5.a5 | d5.g#5',
                    1
                ),
                Drop: line('b4.e5:16 | a4.e5 | a4.c5 | b4.d5 | c5.e5 | c5.a5 | d5.f5 | b4.g#5', 1),
                Pause: line('b4.e5:16 | a4.e5 | a4.c5 | b4.d5 | b4.e5 | a4.e5 | c5.a5 | b4.g#5', 1),
            },
            moves: { volum: { Oppbygging: [0.15, 1], Pause: [0.4, 0.8] } },
        },
        {
            name: 'Stemmebiter',
            sound: 'kutt',
            volume: 0.89,
            pan: -0.2,
            devices: [
                ['styrke', { volum: 3 }],
                ['ekko', { miks: 0.35, tid: 2, igjen: 0.45 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: { Groove: houseHook, 'Drop 2': houseHook, Pause: houseHook },
        },
        {
            name: 'Sus',
            sound: 'sus',
            volume: 0.78,
            devices: [
                ['styrke', { volum: 3 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: { Oppbygging: hits(8, [16, 15, 'c5']), Groove: hits(8, [28, 3.8, 'c5']) },
        },
    ],
};

/* --- EDM ---------------------------------------------------------------------------------- */

const wall = 'eb4.g4.bb4.d5 | f4.a4.c5.f5 | g4.bb4.d5.g5 | f4.a4.d5.f5';
const wall2 = 'eb4.g4.bb4.d5 | f4.a4.c5.f5 | g4.bb4.d5.g5 | f4.bb4.d5.f5';
const wallHit = ['X--X--X-X--X--X-', 'X--X--X-X-X-X-X-'];
const anthem =
    line(`g5:3! g5 bb5:2 g5:3! f5 d5:2 | f5:3! f5 a5:2 f5:4! c5 | d5:3! d5 g5:2 bb5:4! a5:2 g5 | a5:6! f5:2 d5:4 f5 |
    g5:3! g5 bb5:2 g5:3! f5 d5:2 | f5:3! f5 a5:2 c6:4! a5 | bb5:3! bb5 a5:2 g5:4! d5 | f5:6! g5:2 f5:4 d5`);
const quiet = line(
    `-:4 d5 g5:6 f5:2 | f5:8 c5 | -:4 d5 bb4:6 a4:2 | a4:8 -:8 | -:4 d5 g5:6 a5:2 | c6:8! a5 | bb5:6 a5:2 g5:4 d5 | f5:8 -:8`
);

const EDM: SongSpec = {
    id: 'edm',
    name: 'EDM',
    text: 'Festival, oppbygging og et stort slipp',
    tile: BLUE,
    key: 'Gm',
    bpm: 128,
    volume: 0.56,
    form: [
        ['Intro', 8],
        ['Vers', 8],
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
            sound: 'klubb',
            volume: 0.8,
            devices: [
                ['eq', { bass: -2, topp: 4 }],
                ['komp', { mengde: 0.35 }],
                ['rom', { miks: 0.1, rom: 0 }],
            ],
            parts: {
                Intro: drums({ kick: 'X...X...X...X...', hat: '..x...x...x...x.' }, 8),
                Vers: chain(
                    drums(
                        {
                            snap: '....x.......x...',
                            kick: 'X.......X.....x.',
                            shaker: 'o-x-o-x-o-x-o-x-',
                        },
                        7
                    ),
                    drums({
                        snap: '....x.......x...',
                        kick: 'X.......X.......',
                        snare: '........x.x.xxxx',
                    })
                ),
                Oppbygging: chain(
                    drums({ snare: 'x...x...x...x...', kick: 'X...X...X...X...' }, 4),
                    drums({ snare: 'x.x.x.x.x.x.x.x.', kick: 'X...X...X...X...' }, 2),
                    drums({
                        snare: 'xxxxxxxxxxxxxxxxxxxxXXXX........',
                        clap: `${none}............X.X.`,
                    })
                ),
                Slipp: chain(
                    ...[0, 1].map((round) =>
                        chain(
                            drums(
                                {
                                    kick: 'X...X...X...X...',
                                    clap: '....X.......X...',
                                    snare: '....x.......x...',
                                    open: '..X...X...X...X.',
                                    hat: 'o-o-o-o-o-o-o-o-',
                                    ride: round ? 'x...x...x...x...' : none,
                                    crash: `X${'.'.repeat(111)}`,
                                },
                                7
                            ),
                            drums({
                                kick: round ? 'X...X...X.......' : 'X...X...X.X.X.X.',
                                clap: '....X.......X...',
                                snare: round ? '....x...xxxxXXXX' : '....x.......xxxx',
                                open: '..X...X.........',
                            })
                        )
                    )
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
            name: 'Bass',
            sound: 'synthbass',
            volume: 0.85,
            devices: [
                ['vreng', { mengde: 0.3, klang: 0.6, miks: 0.5 }],
                ['pump', { mengde: 0.9 }],
            ],
            parts: {
                Intro: bass('g2', '..1...1...1...1.', 0.8),
                Slipp: bass('eb2 f2 g2 d2 eb2 f2 g2 bb1', ['1--1--1-1--1--1-', '1--1--1-1-1-1-8-']),
                Slutt: hits(4, [0, 12, 'g1']),
            },
        },
        {
            name: 'Supersag',
            sound: 'supersag',
            volume: 0.89,
            devices: [
                ['styrke', { volum: 2 }],
                ['filter', { type: 0, frekvens: 0.95, spiss: 0.12, sveip: 0 }],
                ['ott', { mengde: 0.35, topp: 2 }],
                ['pump', { mengde: 0.75 }],
                ['rom', { miks: 0.28 }],
            ],
            parts: {
                Oppbygging: comp(`${wall} | ${wall2}`, [
                    'x---x---x---x---',
                    'x---x---x---x---',
                    'x---x---x---x---',
                    'x---x---x---x---',
                    'x-x-x-x-x-x-x-x-',
                    'x-x-x-x-x-x-x-x-',
                    'xxxxxxxxxxxxxxxx',
                    'xxxxxxxx........',
                ]),
                Slipp: comp(`${wall} | ${wall2}`, wallHit, 0.85),
                Slutt: hits(4, [0, 12, 'g4'], [0, 12, 'bb4'], [0, 12, 'd5'], [0, 12, 'g5']),
            },
            moves: { 'filter.frekvens': { Oppbygging: [0.42, 0.95], Slutt: [0.9, 0.4] } },
        },
        {
            name: 'Kjennemelodi',
            sound: 'hoover',
            volume: 0.89,
            devices: [
                ['styrke', { volum: 2 }],
                ['pump', { mengde: 0.35 }],
                ['ekko', { miks: 0.25, tid: 2, igjen: 0.35 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: { Slipp: anthem, 'Slipp 2': stack(anthem, move(anthem, 12, 0.6)) },
        },
        {
            name: 'Plukk',
            sound: 'trance',
            volume: 0.59,
            pan: 0.25,
            devices: [
                ['filter', { type: 0, frekvens: 0.7, spiss: 0.2, sveip: 0 }],
                ['ekko', { miks: 0.38, tid: 2, igjen: 0.5 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: {
                Intro: arp(`${wall} | ${wall2}`, '0.2.13.20.2.13.1'),
                Vers: arp(`${wall} | ${wall2}`, '0.2.13.20.2.13.1'),
                Pause: arp(`${wall} | ${wall2}`, '0...2...1...3...'),
                'Slipp 2': arp(`${wall} | ${wall2}`, '0132013201320132'),
            },
            moves: { 'filter.frekvens': { Intro: [0.35, 0.7] } },
        },
        {
            name: 'Piano',
            sound: 'piano',
            volume: 0.77,
            feel: 0.6,
            devices: [
                ['styrke', { volum: 6 }],
                ['eq', { topp: 3 }],
                ['rom', { miks: 0.35 }],
            ],
            parts: {
                Vers: stack(
                    comp(`${wall} | ${wall2}`, ['x---------------']),
                    line('eb3:16 | f3 | g3 | d3 | eb3 | f3 | g3 | bb2')
                ),
                Pause: stack(
                    comp(`${wall} | ${wall2}`, ['x-----x-----x---']),
                    line('eb3:16 | f3 | g3 | d3 | eb3 | f3 | g3 | bb2')
                ),
            },
        },
        {
            name: 'Sang',
            sound: 'ooh',
            volume: 0.82,
            devices: [
                ['styrke', { volum: 7 }],
                ['ekko', { miks: 0.25, tid: 3, igjen: 0.4 }],
                ['rom', { miks: 0.4 }],
            ],
            parts: { Vers: quiet, Pause: stack(quiet, move(quiet, 12, 0.5)) },
        },
        {
            name: 'Stigning',
            sound: 'n-stig',
            volume: 0.82,
            devices: [['rom', { miks: 0.3 }]],
            parts: { Oppbygging: hits(8, [0, 30, 'g4']) },
        },
        {
            name: 'Smell',
            sound: 'smell',
            volume: 0.89,
            devices: [
                ['styrke', { volum: 2 }],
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

/* --- Reggaeton ---------------------------------------------------------------------------- */

const sun = 'a3.c4.e4 | a3.c4.f4 | g3.c4.e4 | g3.b3.d4';
const dembow = { kick: 'X...X...X...X...', snare: '...x..x....x..x.', hat: 'o.x.o.x.o.x.o.x.' };
const sunHook =
    line(`e5:3! e5 d5:2 c5:3! d5 e5:2 | f5:3! e5 c5:2 a4:4 c5:2 d5 | e5:3! e5 d5:2 c5:3! e5 g5:2 | d5:6! b4:2 g4:4 -:4 |
    e5:3! e5 d5:2 c5:3! d5 e5:2 | f5:3! e5 c5:2 a5:4! g5:2 f5 | e5:3! g5 e5:2 d5:3! c5 d5:2 | b4:6! d5:2 e5:4 -:4`);
const nylonPick = arp(sun, '0.2.1.2.0.21.2.1');

const REGGAETON: SongSpec = {
    id: 'reggaeton',
    name: 'Reggaeton',
    text: 'Dembow, nylongitar og sommerkveld',
    tile: CORAL,
    key: 'Am',
    bpm: 93,
    volume: 0.66,
    form: [
        ['Intro', 4],
        ['Refreng', 8],
        ['Vers', 8],
        ['Bro', 4],
        ['Refreng 2', 8],
        ['Pause', 4],
        ['Vers 2', 8],
        ['Refreng 2', 8],
        ['Slutt', 4],
    ],
    tracks: [
        {
            name: 'Dembow',
            kind: 'drums',
            sound: 'hiphop',
            volume: 0.8,
            devices: [
                ['eq', { bass: -2, topp: 4 }],
                ['komp', { mengde: 0.35 }],
                ['rom', { miks: 0.08, rom: 0 }],
            ],
            parts: {
                Intro: drums({
                    shaker: 'x.oxx.oxx.oxx.ox',
                    snap: '...x..x....x..x.',
                    hi: `${'.'.repeat(56)}x.xxxxXX`,
                }),
                Refreng: chain(
                    times(
                        3,
                        drums({ ...dembow, shaker: 'x.oxx.oxx.oxx.ox', rim: '...x..x....x..x.' }, 2)
                    ),
                    drums({
                        ...dembow,
                        shaker: 'x.oxx.oxx.oxx.ox',
                        kick: 'X...X...X...X...X...X...X.......',
                        hi: `${none}........x.x.xxXX`,
                    })
                ),
                Vers: chain(
                    drums(
                        { kick: dembow.kick, rim: '...x..x....x..x.', hat: 'o.o.o.o.o.o.o.o.' },
                        4
                    ),
                    drums({ ...dembow, conga: '......x.......xx', conga2: 'x..x....x..x....' }, 4)
                ),
                Bro: drums({
                    kick: 'X...X...X...X...X...X...X...X...X.X.X.X.X.X.X.X.................',
                    snare: '...x..x....x..x....x..x....x..x.x.x.x.x.x.x.x.x.xxxxxxxxXXXX....',
                }),
                Pause: drums({
                    snap: '...x..x....x..x.',
                    conga: '......x.......xx',
                    conga2: 'x..x....x..x....',
                    hi: `${'.'.repeat(56)}x.xxxxXX`,
                }),
                Slutt: drums({ ...dembow, shaker: 'x.oxx.oxx.oxx.ox' }, 4),
            },
        },
        {
            name: 'Bass',
            sound: 'dypbass',
            volume: 0.6,
            devices: [['vreng', { mengde: 0.2, klang: 0.45, miks: 0.5 }]],
            parts: {
                Refreng: bass('a1 f1 c2 g1', ['1--1--1-1--1--1-', '1--1--1-1--1--5-']),
                Vers: bass('a1 f1 c2 g1', ['1-----1-1-----1-', '1-----1-1-----5-']),
                Slutt: bass('a1 f1 c2 g1', '1--1--1-1--1--1-'),
            },
        },
        {
            name: 'Nylongitar',
            sound: 'nylon',
            volume: 0.89,
            pan: -0.2,
            feel: 0.8,
            strum: 0.01,
            devices: [
                ['styrke', { volum: 2 }],
                ['eq', { bass: -4, topp: 3 }],
                ['rom', { miks: 0.22 }],
            ],
            parts: {
                Intro: stack(nylonPick, line('a2:16 | f2 | c3 | g2')),
                Refreng: nylonPick,
                Vers: comp(sun, ['x--x--x---x-x---', 'x--x--x---x---o-']),
                Bro: comp('a3.d4.f4 | b3.d4.g4 | c4.e4.a4 | b3.e4.g#4', 'X--x--x-X--x--x-'),
                Pause: stack(nylonPick, line('a2:16 | f2 | c3 | g2')),
                Slutt: nylonPick,
            },
        },
        {
            name: 'Tropisk plukk',
            sound: 'tropisk',
            volume: 0.89,
            pan: 0.15,
            feel: 0.2,
            devices: [
                ['styrke', { volum: 4 }],
                ['ekko', { miks: 0.28, tid: 2, igjen: 0.35 }],
                ['rom', { miks: 0.25 }],
            ],
            parts: {
                Refreng: sunHook,
                'Refreng 2': stack(sunHook, move(sunHook, -12, 0.7)),
                Slutt: line(
                    'e5:3! e5 d5:2 c5:3! d5 e5:2 | f5:3! e5 c5:2 a4:8 | e5:3! e5 d5:2 c5:3! e5 g5:2 | e5:8! -:8'
                ),
            },
        },
        {
            name: 'Svar',
            sound: 'kutt',
            volume: 0.89,
            pan: 0.35,
            devices: [
                ['styrke', { volum: 3 }],
                ['ekko', { miks: 0.35, tid: 2, igjen: 0.4 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: {
                Vers: line(`-:8 e5:2! c5 a4:4 | -:8 f5:2! c5 a4:4 | -:8 g5:2! e5 c5:4 | b4:3! d5 g5:2 d5:8 |
                    -:8 e5:2! c5 a4:4 | -:8 a5:2! f5 c5:4 | -:8 g5:2! e5 c5:4 | d5:3! b4 d5:2 g5:8`),
                Bro: line('-:4 f5:2 d5 a4:8 | -:4 g5:2 d5 b4:8 | -:4 a5:2 e5 c5:8 | b5:8! -'),
            },
        },
        {
            name: 'Teppe',
            sound: 'teppe',
            volume: 0.64,
            devices: [
                ['pump', { mengde: 0.35 }],
                ['kor', { miks: 0.4 }],
                ['rom', { miks: 0.4 }],
            ],
            parts: {
                Bro: comp('a3.d4.f4 | b3.d4.g4 | c4.e4.a4 | b3.e4.g#4', 'x---------------', 1),
                Refreng: comp(sun, 'x---------------', 1),
                Pause: comp(sun, 'x---------------', 1),
            },
            moves: { volum: { Bro: [0.4, 1] } },
        },
        {
            name: 'Sus',
            sound: 'sus',
            volume: 0.78,
            devices: [
                ['styrke', { volum: 3 }],
                ['rom', { miks: 0.3 }],
            ],
            parts: { Bro: hits(4, [4, 11, 'c5']), Intro: hits(4, [12, 3.8, 'c5']) },
        },
    ],
};

export const CLUB_SONGS = [HOUSE, EDM, REGGAETON];

/* Trommerytmene. x er et vanlig slag, o er et svakt, X er et hardt. 16 tegn er én takt.
   0 basstromme, 1 skarp, 2 klapp, 3 kantslag, 4 hi-hat, 5 åpen hi-hat, 6 lys tom, 7 crash,
   8 dyp tom, 9 ride, 10 shaker, 11 tamburin, 12 lys conga, 13 dyp conga, 14 kubjelle, 15 knips */

export interface Beat {
    id: string;
    name: string;
    style: BeatStyle;
    kit: string;
    bpm: number;
    rows: Record<number, string>;
}

export const BEAT_STYLES = [
    'Pop og rock',
    'Hiphop',
    'House og klubb',
    'Bass og breakbeat',
    'Funk og disco',
    'Latin og karibisk',
    'Jazz og rolig',
    'Fyll og deler',
] as const;
export type BeatStyle = (typeof BEAT_STYLES)[number];

const b = (
    style: BeatStyle,
    id: string,
    name: string,
    kit: string,
    bpm: number,
    rows: Record<number, string>
): Beat => ({ id: `b-${id}`, name, style, kit, bpm, rows });

const [ROCK, HIP, HOUSE, BREAK, FUNK, LATIN, JAZZ, PART] = BEAT_STYLES;
const EIGHT = 'x.o.x.o.x.o.x.o.';
const FULL = 'xooxxooxxooxxoox';

export const BEATS: Beat[] = [
    b(ROCK, 'pop', 'Poptakt', 'band', 106, {
        0: 'x.....x.x.......',
        1: '....x.......x...',
        4: EIGHT,
    }),
    b(ROCK, 'rock', 'Rocketakt', 'rock', 126, {
        0: 'x.......x.x.....',
        1: '....x.......x...',
        4: 'x.x.x.x.x.x.x.x.',
    }),
    b(ROCK, 'rock2', 'Stadionrock', 'rock', 82, {
        0: 'X.X.....X.X.....',
        1: '....X.......X...',
        2: '....x.......x...',
    }),
    b(ROCK, 'indie', 'Indiepop', 'band', 122, {
        0: 'x..x..x...x..x..',
        1: '....x.......x...',
        11: 'x.o.x.o.x.o.x.o.',
    }),
    b(ROCK, 'punk', 'Punk', 'rock', 170, {
        0: 'x...x.x.x...x.x.',
        1: '..x...x...x...x.',
        4: 'x.x.x.x.x.x.x.x.',
    }),
    b(ROCK, 'metal', 'Metal', 'rock', 140, {
        0: 'xx.xxx.xxx.xxx.x',
        1: '....X.......X...',
        9: 'x...x...x...x...',
    }),
    b(ROCK, 'country', 'Togtakt', 'band', 112, {
        0: 'x...x...x...x...',
        1: 'ooxooox.ooxooox.',
        11: '....x.......x...',
    }),
    b(ROCK, 'synthpop', 'Synthpop', 'synthwave', 118, {
        0: 'x...x...x...x...',
        1: '....x.......x...',
        4: '..x...x...x...x.',
        6: '..............xx',
    }),

    b(HIP, 'hiphop', 'Hiphop', 'hiphop', 84, {
        0: 'x..x......x.....',
        1: '....x.......x...',
        4: 'x.o.x.o.x.oox.o.',
    }),
    b(HIP, 'boombap', 'Boom bap', 'boombap', 90, {
        0: 'x.....x..xx.....',
        1: '....x..o....x..o',
        4: EIGHT,
    }),
    b(HIP, 'trap', 'Trap', 'trap', 140, {
        0: 'x.....x...x.....',
        1: '........x.......',
        4: 'xoxoxoxoxoxoxxxx',
    }),
    b(HIP, 'trap2', 'Trap med triller', 'trap', 146, {
        0: 'x......x..x.....',
        2: '........x.......',
        4: 'x.x.xxx.x.x.xxxx',
        5: '......x.........',
    }),
    b(HIP, 'drill', 'Drill', 'trap', 142, {
        0: 'x..x......x..x..',
        1: '......x........x',
        4: 'x..x..x.x..x..x.',
    }),
    b(HIP, 'phonk', 'Phonk', 'hiphop', 130, {
        0: 'x..x..x.x..x..x.',
        2: '....x.......x...',
        14: 'x..x..x.x.x.x..x',
    }),
    b(HIP, 'lofi', 'Lofi', 'lofi', 78, {
        0: 'x......x..x.....',
        1: '....x.......x...',
        4: 'x.o.x.oox.o.x.o.',
    }),
    b(HIP, 'westcoast', 'Vestkyst', 'hiphop', 94, {
        0: 'x..x..x...x.x...',
        2: '....x.......x...',
        4: 'x.x.x.x.x.x.x.x.',
        14: '..x.....x.......',
    }),

    b(HOUSE, 'klubb', 'Klubb', 'klubb', 124, {
        0: 'x...x...x...x...',
        2: '....x.......x...',
        5: '..x...x...x...x.',
    }),
    b(HOUSE, 'dyphouse', 'Dyp house', 'klubb', 120, {
        0: 'x...x...x...x...',
        2: '....x.......x...',
        4: 'o.xoo.xoo.xoo.xo',
        10: 'oxoxoxoxoxoxoxox',
    }),
    b(HOUSE, 'techno', 'Techno', 'techno', 132, {
        0: 'X...X...X...X...',
        4: '..x...x...x...x.',
        9: 'x.x.x.x.x.x.x.x.',
        3: '...x..x....x..x.',
    }),
    b(HOUSE, 'trance', 'Trance', 'techno', 138, {
        0: 'x...x...x...x...',
        1: '....x.......x...',
        5: '..x...x...x...x.',
        4: 'xx.xxx.xxx.xxx.x',
    }),
    b(HOUSE, 'edm', 'EDM', 'klubb', 128, {
        0: 'X...X...X...X...',
        2: '....X.......X...',
        5: '..x...x...x...x.',
        7: 'x...............',
    }),
    b(HOUSE, 'amapiano', 'Amapiano', 'klubb', 112, {
        0: 'x...x...x...x...',
        10: FULL,
        3: '...x..x....x..x.',
        8: '......x..x....x.',
    }),
    b(HOUSE, 'latinhouse', 'Latinhouse', 'klubb', 124, {
        0: 'x...x...x...x...',
        2: '....x.......x...',
        12: '..x..x....x..x..',
        13: '.......x.......x',
        10: FULL,
    }),

    b(BREAK, 'dnb', 'Drum and bass', 'band', 174, {
        0: 'x.........x.....',
        1: '....x.......x...',
        4: EIGHT,
    }),
    b(BREAK, 'jungle', 'Jungle', 'boombap', 168, {
        0: 'x.x.......xx....',
        1: '....x..x.o..x..x',
        4: EIGHT,
    }),
    b(BREAK, 'dubstep', 'Dubstep', 'trap', 140, {
        0: 'x.....x.........',
        1: '........X.......',
        4: 'x..x..x..x..x.x.',
    }),
    b(BREAK, 'dubtung', 'Tung dubstep', 'dubstep', 140, {
        0: 'X.........x.....X..x........x.x.',
        1: '........X...............X.......',
        2: '........x...............x.......',
        4: 'x.o.x.oox.o.x.o.x.oox.o.x.o.xooo',
        5: '......................x.........',
    }),
    b(BREAK, 'riddim', 'Riddim', 'dubstep', 145, {
        0: 'X.....x.......x.X.....x...x.....',
        1: '........X...............X.......',
        2: '........x...............x.......',
        4: 'x..x..x.x..x..x.x..x..x.x..x..x.',
        10: 'o.o.o.o.o.o.o.o.o.o.o.o.o.o.o.o.',
    }),
    b(BREAK, 'neuro', 'Neurofunk', 'neuro', 174, {
        0: 'X.........x.....X..x......x.....',
        1: '....X..o.o..X.......X..o.o..X..o',
        4: 'x.o.x.o.x.o.x.o.x.o.x.o.x.o.x.oo',
        10: '..o...o...o...o...o...o...o...o.',
    }),
    b(BREAK, 'neuro2', 'Teknisk neuro', 'neuro', 174, {
        0: 'X..x......X.....X.........X..x..',
        1: '....X..o....X.o.....X..o.o..X.oo',
        4: 'xooxxoox.ooxxooxxooxxoox.ooxxoxx',
        5: '........x...............x.......',
        9: 'x...x...x...x...x...x...x...x...',
    }),
    b(BREAK, 'halvtid', 'Halvtid', 'neuro', 172, {
        0: 'X.....x.............x.x.........',
        1: '........X...............X.....o.',
        4: 'x.ooxoo.x.ooxoo.x.ooxoo.x.ooxoxx',
        3: '...o......o........o......o.....',
    }),
    b(BREAK, 'garage', 'UK garage', 'klubb', 132, {
        0: 'x.........x.....',
        1: '....x.......x...',
        4: '..xo..x...x..ox.',
        3: '.......x.......x',
    }),
    b(BREAK, 'breakbeat', 'Breakbeat', 'boombap', 120, {
        0: 'x.x.....x.x.....',
        1: '....x..x....x..o',
        4: 'x.x.x.x.x.x.x.x.',
    }),
    b(BREAK, 'electro', 'Electro', 'hiphop', 126, {
        0: 'x.....x...x.....',
        1: '....x.......x...',
        14: 'x..x..x...x..x..',
        4: EIGHT,
    }),
    b(BREAK, 'arkade', 'Arkade', 'dataspill', 150, {
        0: 'x...x.x.x...x.x.',
        1: '....x.......x...',
        4: '..x...x...x...xx',
    }),

    b(FUNK, 'funk', 'Funk', 'band', 104, {
        0: 'x.x...x..xx.....',
        1: '....x..o.o..x..o',
        4: 'x.x.x.x.x.x.x.x.',
    }),
    b(FUNK, 'disco', 'Disco', 'band', 118, {
        0: 'x...x...x...x...',
        1: '....x.......x...',
        4: 'xx.xxx.xxx.xxx.x',
        5: '..x...x...x...x.',
    }),
    b(FUNK, 'soul', 'Soul', 'band', 100, {
        0: 'x.....xx..x.....',
        1: '....x.......x...',
        11: '....x.......x...',
        4: EIGHT,
    }),
    b(FUNK, 'motown', 'Motown', 'band', 122, {
        0: 'x.....x.x.....x.',
        1: 'x...x...x...x...',
        11: '..x...x...x...x.',
    }),
    b(FUNK, 'newjack', 'New jack swing', 'synthwave', 108, {
        0: 'x..x..x...x..x..',
        1: '....X.......X...',
        4: 'x.xox.xox.xox.xo',
        14: '..........x.x...',
    }),

    b(LATIN, 'reggae', 'Reggae', 'band', 76, {
        0: '........x.......',
        3: '........x.......',
        4: EIGHT,
    }),
    b(LATIN, 'dancehall', 'Dancehall', 'hiphop', 98, {
        0: 'x..x..x.x..x..x.',
        2: '...x..x....x..x.',
        10: EIGHT,
    }),
    b(LATIN, 'reggaeton', 'Reggaeton', 'klubb', 94, {
        0: 'x...x...x...x...',
        1: '...x..x....x..x.',
        4: EIGHT,
    }),
    b(LATIN, 'afrobeat', 'Afrobeats', 'hiphop', 104, {
        0: 'x.....x.x.....x.',
        3: '...x..x....x..x.',
        10: FULL,
        12: '..x....x..x....x',
    }),
    b(LATIN, 'samba', 'Samba', 'band', 104, {
        0: 'x..xx..xx..xx..x',
        11: 'xoxxxoxxxoxxxoxx',
        8: '....x.......x...',
        12: 'x.x..x.x.x..x.x.',
    }),
    b(LATIN, 'bossa', 'Bossa nova', 'jazz', 72, {
        0: 'x..xx..xx..xx..x',
        3: 'x..x..x...x..x..',
        4: 'xoxoxoxoxoxoxoxo',
    }),
    b(LATIN, 'salsa', 'Salsa', 'jazz', 96, {
        14: 'x.o.x.oox.o.x.oo',
        12: '......xx......xx',
        13: 'x...............',
        3: '....x.x...x..x..',
    }),

    b(JAZZ, 'ballade', 'Ballade', 'band', 72, {
        0: 'x...............',
        3: '........x.......',
        4: 'x...o...x...o...',
    }),
    b(JAZZ, 'swing', 'Jazzswing', 'jazz', 132, {
        9: 'x...x..xx...x..x',
        4: '....x.......x...',
        0: 'o...o...o...o...',
    }),
    b(JAZZ, 'visper', 'Rolige visper', 'jazz', 84, {
        10: 'x.o.x.o.x.o.x.o.',
        0: 'x.........x.....',
        3: '....x.......x...',
    }),
    b(JAZZ, 'triphop', 'Trip hop', 'lofi', 82, {
        0: 'x.x.......x.....',
        1: '....x.......x..o',
        9: 'x...x...x...x...',
    }),
    b(JAZZ, 'marsj', 'Marsj', 'band', 112, { 0: 'x.......x.......', 1: 'x..xx.x.x.xxx.x.' }),

    b(PART, 'oppbygg', 'Oppbygging', 'dubstep', 140, {
        0: 'x...x...x...x...x...x...x...x...x...x...x...x...................',
        1: 'x.......x.......x...x...x...x...x.x.x.x.x.x.x.x.xxxxxxxxXXXX....',
    }),
    b(PART, 'hat', 'Bare hi-hat', 'band', 100, { 4: EIGHT }),
    b(PART, 'kick', 'Bare basstromme', 'klubb', 124, { 0: 'x...x...x...x...' }),
    b(PART, 'shaker', 'Bare shaker', 'band', 100, { 10: FULL }),
    b(PART, 'klapp', 'Klapp og tramp', 'rock', 90, {
        0: 'x.x.....x.x.....',
        2: '....X.......X...',
    }),
    b(PART, 'knips', 'Knips', 'jazz', 90, { 15: '....x.......x...' }),
    b(PART, 'conga', 'Congas', 'band', 104, { 12: '..x..xx...x..x..', 13: 'x......xx......x' }),
    b(PART, 'fyll', 'Fyll', 'band', 110, {
        0: 'x...x...x...x...',
        1: 'x.x.xx..xxxx....',
        6: '............xx..',
        8: '..............xx',
    }),
    b(PART, 'fyll2', 'Tomrunde', 'rock', 120, {
        1: 'xxxx............',
        6: '....xxxx........',
        8: '........xxxx....',
        0: 'x...x...x...x.x.',
        7: '............X...',
    }),
    b(PART, 'oppbygging', 'Oppbygging', 'klubb', 126, {
        1: 'x...x...x...x...x.x.x.x.x.x.x.x.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
        0: 'x...x...x...x...x...x...x...x...x...x...x...x...x...............',
    }),
];

// Veien fra første tall til vanskelig sudoku. Hver leksjon lærer bort én ting, og rekkefølgen er:
// se det, gjør det med hjelp, gjør det alene. Hele brett kommer først når alle knepene de krever,
// er lært (sjekkes i sudoku.test.ts).

import { EXAMPLES, PUZZLES, type Example } from './bank';
import { candidates, parse, type Grid, type Unit } from './grid';
import { nudge, why, type Marks } from './explain';
import { apply, stepsWith, TECHNIQUES, type Step, type Technique } from './solver';

export type PuzzleSet = keyof typeof PUZZLES;

interface Frame {
    text: string;
    marks: Marks;
}

interface Shown {
    grid: Grid;
    /** Notatene som skal synes. Ingen notater: `undefined`. */
    notes?: number[];
}

export type Task =
    /** Eleven ser et knep, bilde for bilde. */
    | (Shown & {
          kind: 'show';
          frames: Frame[];
          /** Tallet som dukker opp i ruta på siste bilde. */
          answer?: number;
      })
    /** Hvilket tall skal i ruta? */
    | (Shown & { kind: 'fill'; ask: string; step: Step; area: boolean })
    /** Hvor skal tallet stå? Eleven trykker på alle rutene i `cells`. */
    | (Shown & {
          kind: 'find';
          ask: string;
          digit: number;
          cells: number[];
          unit?: Unit;
          step: Step;
          lines: boolean;
      })
    /** Skriv alle tallene som kan stå i ruta. */
    | (Shown & { kind: 'notes'; ask: string; cell: number })
    /** Finn mønsteret, stryk notatene og sett inn tallet som blir igjen. */
    | (Shown & { kind: 'strike'; ask: string; step: Step; next: Step; after: number[] })
    /** Et helt brett. */
    | { kind: 'solve'; ask: string; set: PuzzleSet; pencil: boolean };

export interface Lesson {
    id: string;
    name: string;
    /** Én kort linje på oversikten. */
    text: string;
    /** Det eleven kan nå. Står på sluttskjermen. */
    learned: string;
    tasks: Task[];
}

export interface Part {
    name: string;
    text: string;
    /** Står på sluttskjermen etter siste leksjon i delen. */
    done: string;
    lessons: Lesson[];
}

const sameCells = (a: number[], b: number[]) =>
    a.length === b.length && a.every((cell) => b.includes(cell));

/** Steget som setter inn et tall i ruta, med det letteste knepet som virker. */
function stepAt(grid: Grid, cell: number, technique?: Technique): Step {
    for (const one of technique ? [technique] : TECHNIQUES) {
        const step = stepsWith(one, grid).find(({ place }) => place?.cell === cell);
        if (step) return step;
    }
    throw new Error(`Ingen vei til rute ${cell}`);
}

const fill = (grid: string | Grid, cell: number, ask: string, area = false): Task => {
    const board = typeof grid === 'string' ? parse(grid) : grid;
    return { kind: 'fill', grid: board, ask, step: stepAt(board, cell), area };
};

const fillWith = (technique: Technique, { grid, cells }: Example, ask: string): Task => {
    const board = parse(grid);
    return {
        kind: 'fill',
        grid: board,
        ask,
        step: stepAt(board, cells[0], technique),
        area: false,
    };
};

/** Viser et knep: først hvor vi ser, så hvorfor. */
const show = (technique: Technique, { grid, cells }: Example, lead: string): Task => {
    const board = parse(grid);
    const step = stepAt(board, cells[0], technique);
    const look = nudge(step);
    return {
        kind: 'show',
        grid: board,
        answer: step.digits[0],
        frames: [{ text: `${lead} ${look.text}`, marks: look.marks }, why(step)],
    };
};

const find = (technique: 'box' | 'line', { grid, cells }: Example, lines = false): Task => {
    const board = parse(grid);
    const step = stepAt(board, cells[0], technique);
    const digit = step.digits[0];
    const where = { row: 'raden', col: 'kolonnen', box: 'boksen' }[step.unit.kind];
    return {
        kind: 'find',
        grid: board,
        ask: lines
            ? `Strekene viser hva ${digit}-tallene stenger. Trykk på ruta der ${digit} må stå.`
            : `Hvor i ${where} må ${digit} stå? Trykk på ruta.`,
        digit,
        cells,
        unit: step.unit,
        step,
        lines,
    };
};

const findAll = ({ grid, cells, digit }: Example): Task => {
    const board = parse(grid);
    return {
        kind: 'find',
        grid: board,
        ask: `Nå skal du finne alle plassene til ${digit}. Ta én boks om gangen. Du vet ikke alltid svaret i den første du ser på.`,
        digit: digit!,
        cells,
        step: stepAt(board, cells[0], 'box'),
        lines: false,
    };
};

/** Tallet som kan settes inn rett etter at notatene er strøket, der eleven alt ser. */
function followUp({ technique, digits, unit }: Step, grid: Grid, notes: number[]) {
    if (technique === 'pair') {
        return stepsWith('only', grid, notes).find(({ place }) => unit.cells.includes(place!.cell));
    }
    return [...stepsWith('box', grid, notes), ...stepsWith('line', grid, notes)].find((next) =>
        technique === 'hiddenPair' ? next.unit === unit : next.digits[0] === digits[0]
    );
}

/** Stillingen der knepet stryker notater, og steget som blir mulig etterpå. */
function strikeStep(technique: Technique, { grid, cells, digit }: Example) {
    const board = parse(grid);
    const all = candidates(board);
    const found = stepsWith(technique, board, all).flatMap((step) => {
        if (!sameCells(step.pattern, cells) || step.digits[0] !== digit) return [];
        const after = all.slice();
        apply(step, board.slice(), after);
        const next = followUp(step, board, after);
        return next ? [{ step, next, after }] : [];
    });
    if (found.length === 0) throw new Error(`Stillingen for ${technique} virker ikke`);
    const { step, next, after } = found[0];
    // Vis bare notatene knepet handler om. Et brett fullt av notater er umulig å lese på mobil.
    const whole = technique === 'pair' || technique === 'hiddenPair';
    const visible = (notes: number[]) =>
        notes.map((mask, cell) =>
            whole ? (step.unit.cells.includes(cell) ? mask : 0) : mask & (1 << digit!)
        );
    return { grid: board, step, next, notes: visible(all), after: visible(after) };
}

const strike = (technique: Technique, example: Example, ask: (step: Step) => string): Task => {
    const found = strikeStep(technique, example);
    return { kind: 'strike', ...found, ask: ask(found.step) };
};

const showStrike = (technique: Technique, example: Example, lead: string): Task => {
    const { grid, notes, step } = strikeStep(technique, example);
    const look = nudge(step);
    return {
        kind: 'show',
        grid,
        notes,
        frames: [{ text: `${lead} ${look.text}`, marks: look.marks }, why(step)],
    };
};

const solve = (set: PuzzleSet, ask: string, pencil = false): Task => ({
    kind: 'solve',
    set,
    ask,
    pencil,
});

const notes = ({ grid, cells }: Example, ask: string): Task => ({
    kind: 'notes',
    grid: parse(grid),
    cell: cells[0],
    ask,
});

const E = EXAMPLES;

export const PARTS: Part[] = [
    {
        name: 'Reglene',
        text: 'Et bittelite brett med tallene 1 til 4.',
        done: 'Du kan alle reglene i sudoku. Det finnes ikke flere!',
        lessons: [
            {
                id: 'rad',
                name: 'Raden',
                text: 'Hvilket tall mangler?',
                learned: 'I hver rad skal alle tallene stå, og hvert tall bare én gang.',
                tasks: [
                    fill(
                        '12.4 .... .... ....',
                        2,
                        'Brettet bruker tallene 1, 2, 3 og 4. Alle fire skal stå i hver rad. Hvilket tall mangler her?',
                        true
                    ),
                    fill('.... .... 3.12 ....', 9, 'Hvilket tall mangler i denne raden?', true),
                    fill(
                        '.3.4 1... .... 41.3',
                        14,
                        'Nå er det flere tall på brettet. Se bare på raden til ruta som er valgt.'
                    ),
                ],
            },
            {
                id: 'kolonne',
                name: 'Kolonnen',
                text: 'Det samme gjelder nedover',
                learned: 'Alle tallene skal stå én gang i hver kolonne også.',
                tasks: [
                    fill(
                        '.2.. .4.. .... .1..',
                        9,
                        'En kolonne går ovenfra og ned. Her skal også 1, 2, 3 og 4 stå. Hvilket tall mangler?',
                        true
                    ),
                    fill('...3 .... ...1 ...4', 7, 'Hvilket tall mangler i kolonnen?', true),
                    fill('4... 3... ...2 2..4', 8, 'Prøv denne uten at kolonnen lyser.'),
                ],
            },
            {
                id: 'boks',
                name: 'Boksen',
                text: 'Den siste regelen',
                learned: 'Alle tallene skal stå én gang i hver boks. Nå kan du alle tre reglene.',
                tasks: [
                    fill(
                        '31.. .2.. .... ....',
                        4,
                        'De tykke strekene deler brettet i fire bokser. I hver boks skal også alle fire tallene stå. Hvilket mangler?',
                        true
                    ),
                    fill('.... .... ..24 ..1.', 15, 'Hvilket tall mangler i boksen?', true),
                    fill('..41 ...3 1... .2..', 6, 'Og her?'),
                ],
            },
            {
                id: 'sammen',
                name: 'Alle tre på én gang',
                text: 'Se på raden, kolonnen og boksen',
                learned: 'Du kan finne et tall ved å se på raden, kolonnen og boksen samtidig.',
                tasks: [
                    fill(
                        '...2 1... .... .4..',
                        1,
                        'Nå må du se tre steder: raden, kolonnen og boksen til ruta. Hvilket tall er ikke brukt noen av stedene?'
                    ),
                    fill(
                        '..1. .... 3... ...4',
                        10,
                        'Se bortover, oppover og i boksen. Hva er igjen?'
                    ),
                    fill('.... 42.. .... ...1', 7, 'En til. Hvilket tall passer?'),
                ],
            },
            {
                id: 'forste',
                name: 'Din første sudoku',
                text: 'To hele brett',
                learned: 'Du har løst to hele sudokuer!',
                tasks: [
                    solve(
                        'four1',
                        'Din første sudoku! Fyll alle de tomme rutene. Trykk på en rute, og så på et tall. Begynn der det mangler bare ett.'
                    ),
                    solve('four2', 'Et til, med flere hull. Du bestemmer selv hvor du begynner.'),
                ],
            },
            {
                id: 'tomt',
                name: 'Nesten tomt brett',
                text: 'Bare fem tall å gå etter',
                learned: 'Fem tall var nok for deg. Resten fant du selv.',
                tasks: [
                    solve(
                        'four3',
                        'Nå får du bare fem tall. Det holder! Let etter ruta der bare ett tall passer.'
                    ),
                ],
            },
        ],
    },
    {
        name: 'Seks tall',
        text: 'Større brett, og ditt første knep.',
        done: 'Du har lært det viktigste knepet i sudoku. Nå er du klar for ekte brett.',
        lessons: [
            {
                id: 'seks',
                name: 'Tallene 1 til 6',
                text: 'Samme regler, større brett',
                learned: 'Du klarer et brett med seks tall. Reglene er de samme.',
                tasks: [
                    solve(
                        'six1',
                        'Nå går tallene fra 1 til 6. Boksene er tre ruter brede og to høye. Reglene er helt like.'
                    ),
                ],
            },
            {
                id: 'streker',
                name: 'Streker',
                text: 'Knepet du kommer til å bruke mest',
                learned: 'Velg et tall, og tenk deg streker fra det. Da ser du hvor det må stå.',
                tasks: [
                    show(
                        'box',
                        E.sixBox[0],
                        'Her er et knep: Velg ett tall og let bare etter det.'
                    ),
                    find('box', E.sixBox[1], true),
                    find('box', E.sixBox[2]),
                    find('box', E.sixBox[3]),
                    findAll(E.sixAll[0]),
                ],
            },
            {
                id: 'seks-alene',
                name: 'Seks tall på egen hånd',
                text: 'Bruk strekene på et helt brett',
                learned: 'Du løste et brett der du måtte bruke knep. Det er ordentlig sudoku.',
                tasks: [
                    solve(
                        'six2',
                        'Bruk strekene. Velg et tall det er mange av fra før, og let etter plassene som er igjen.'
                    ),
                ],
            },
        ],
    },
    {
        name: 'Ekte sudoku',
        text: 'Tallene 1 til 9, slik du ser det i avisa.',
        done: 'Du kan løse en vanlig sudoku. Nå kan du prøve nye brett på egen hånd når du vil.',
        lessons: [
            {
                id: 'ni',
                name: 'Det store brettet',
                text: 'Ni tall, men ikke noe nytt',
                learned: 'Et stort brett er bare flere rader, kolonner og bokser.',
                tasks: [
                    fillWith(
                        'last',
                        E.nineLast[0],
                        'Slik ser en vanlig sudoku ut. Den virker stor, men du kan alt reglene. Hvilket tall mangler i raden?'
                    ),
                    fillWith('last', E.nineLast[1], 'Og i denne kolonnen?'),
                    fillWith('last', E.nineLast[2], 'Hvilket tall mangler i boksen?'),
                ],
            },
            {
                id: 'streker-ni',
                name: 'Streker på stort brett',
                text: 'Finn plassen i boksen',
                learned: 'Streker virker like godt på store brett. Begynn alltid med dem.',
                tasks: [
                    show('box', E.box[0], 'Strekene du kan fra før, virker her også.'),
                    find('box', E.box[1], true),
                    find('box', E.box[2]),
                    find('box', E.box[3]),
                    findAll(E.all[0]),
                ],
            },
            {
                id: 'rolig',
                name: 'Din første store sudoku',
                text: 'Et rolig brett',
                learned: 'Du løste en sudoku med 81 ruter!',
                tasks: [
                    solve(
                        'rolig',
                        'Her holder det med streker og siste tall. Ta deg god tid. Ingen klokke går.'
                    ),
                ],
            },
            {
                id: 'linje',
                name: 'Én plass på linja',
                text: 'Streker i rader og kolonner',
                learned: 'Du kan lete etter ett tall i en rad eller kolonne, ikke bare i en boks.',
                tasks: [
                    show('line', E.line[0], 'Du kan bruke streker på en rad eller kolonne også.'),
                    find('line', E.line[1]),
                    find('line', E.line[2]),
                    find('line', E.line[3]),
                ],
            },
            {
                id: 'bare-ett',
                name: 'Bare ett tall passer',
                text: 'Når ruta selv gir svaret',
                learned: 'Står du fast, velg en rute med mange tall rundt og tell opp.',
                tasks: [
                    show('only', E.only[0], 'Noen ganger ser vi på én rute i stedet for ett tall.'),
                    fillWith(
                        'only',
                        E.only[1],
                        'Tell fra 1 til 9. Hvilket tall står verken i raden, kolonnen eller boksen?'
                    ),
                    fillWith('only', E.only[2], 'Hvilket tall er det eneste som passer?'),
                    fillWith('only', E.only[3], 'En til!'),
                ],
            },
            {
                id: 'lett',
                name: 'En vanlig, lett sudoku',
                text: 'Bruk alt du har lært',
                learned: 'Du løste en helt vanlig sudoku.',
                tasks: [
                    solve(
                        'lett',
                        'Dette er et vanlig, lett brett. Let med streker først. Trykk på Hint hvis du står fast.'
                    ),
                ],
            },
        ],
    },
    {
        name: 'Blyanten',
        text: 'Skriv små notater og løs brett som ser umulige ut.',
        done: 'Du løser vanskelige sudokuer med blyant. Nå er det bare mesterknepene igjen.',
        lessons: [
            {
                id: 'notater',
                name: 'Notater',
                text: 'Skriv det som kan passe',
                learned: 'Er du usikker, skriv små notater i ruta. Da slipper du å huske alt.',
                tasks: [
                    notes(
                        E.notes[0],
                        'To tall kan stå i denne ruta. Skriv begge som små notater. Se på raden, kolonnen og boksen.'
                    ),
                    notes(E.notes[1], 'Her passer tre tall. Finner du alle?'),
                    notes(E.notes[2], 'En til med tre tall.'),
                ],
            },
            {
                id: 'middels',
                name: 'Middels sudoku',
                text: 'Færre tall, og blyant i hånda',
                learned: 'Du løste et brett med over 50 tomme ruter.',
                tasks: [
                    solve(
                        'middels',
                        'Nå har du blyant. Skru den på når flere tall kan passe i en rute, og av når du er sikker.',
                        true
                    ),
                ],
            },
            {
                id: 'peker',
                name: 'Pekefingeren',
                text: 'Et tall som peker ut av boksen',
                learned:
                    'Ligger alle plassene til et tall på én linje i boksen, stenger de resten av linja.',
                tasks: [
                    showStrike('point', E.point[0], 'Her ser du bare notatene for ett tall.'),
                    ...E.point
                        .slice(1)
                        .map((example) =>
                            strike(
                                'point',
                                example,
                                ({ digits: [d] }) =>
                                    `Hvor kan ${d} stå i boksen som lyser? Trykk på alle rutene.`
                            )
                        ),
                ],
            },
            {
                id: 'tvillinger',
                name: 'Tvillinger',
                text: 'To ruter som deler to tall',
                learned: 'To ruter med de samme to notatene eier de tallene. Stryk dem i de andre.',
                tasks: [
                    showStrike('pair', E.pair[0], 'Nå leter vi etter tvillinger.'),
                    ...E.pair
                        .slice(1)
                        .map((example) =>
                            strike(
                                'pair',
                                example,
                                () => 'Finn tvillingene: to ruter med de samme to notatene.'
                            )
                        ),
                ],
            },
            {
                id: 'vanskelig',
                name: 'Vanskelig sudoku',
                text: 'Her trengs de nye knepene',
                learned: 'Du løste en vanskelig sudoku ved å stryke notater.',
                tasks: [
                    solve(
                        'vanskelig',
                        'Løs så langt du kan med streker. Når det stopper opp, skriv notater og let etter tvillinger og pekefingre.',
                        true
                    ),
                ],
            },
        ],
    },
    {
        name: 'Mesterknepene',
        text: 'For de aller vanskeligste brettene.',
        done: 'Du har lært alt vi har å lære bort. Nå er du sudokumester!',
        lessons: [
            {
                id: 'gjemte',
                name: 'Gjemte tvillinger',
                text: 'To tall som gjemmer seg blant de andre',
                learned: 'Har to tall bare de samme to rutene, er de rutene opptatt.',
                tasks: [
                    showStrike(
                        'hiddenPair',
                        E.hiddenPair[0],
                        'Noen tvillinger gjemmer seg bak andre notater.'
                    ),
                    ...E.hiddenPair
                        .slice(1)
                        .map((example) =>
                            strike(
                                'hiddenPair',
                                example,
                                ({ digits: [a, b] }) =>
                                    `Hvor kan ${a} og ${b} stå? Trykk på de to rutene.`
                            )
                        ),
                ],
            },
            {
                id: 'rektangel',
                name: 'Rektangelet',
                text: 'Fire ruter som henger sammen',
                learned: 'Et rektangel av samme tall i to rader låser de to kolonnene, og omvendt.',
                tasks: [
                    showStrike(
                        'xwing',
                        E.xwing[0],
                        'Det vanskeligste knepet. Vi ser bare på ett tall.'
                    ),
                    ...E.xwing
                        .slice(1)
                        .map((example) =>
                            strike(
                                'xwing',
                                example,
                                ({ digits: [d], unit }) =>
                                    `Finn to ${unit.kind === 'row' ? 'rader' : 'kolonner'} der ${d} bare har to plasser, og der plassene lager et rektangel. Trykk på de fire hjørnene.`
                            )
                        ),
                ],
            },
            {
                id: 'mester',
                name: 'Mesterprøven',
                text: 'Et brett for eksperter',
                learned: 'Du løste en ekspertsudoku. Vanskeligere brett har vi ikke!',
                tasks: [
                    solve(
                        'ekspert',
                        'Mesterprøven. Du har alle knepene som trengs. Ta pauser når du vil, brettet blir lagret.',
                        true
                    ),
                ],
            },
        ],
    },
];

export const LESSONS: Lesson[] = PARTS.flatMap(({ lessons }) => lessons);

export const findLesson = (id: string | null) => LESSONS.find((lesson) => lesson.id === id);

export const partOf = (lesson: Lesson) => PARTS.find(({ lessons }) => lessons.includes(lesson))!;

/** Leksjonen som lærer bort et knep. Hintene viser hit når eleven strever med det samme. */
export const LESSON_FOR: Record<Technique, string> = {
    last: 'ni',
    box: 'streker-ni',
    line: 'linje',
    only: 'bare-ett',
    point: 'peker',
    pair: 'tvillinger',
    hiddenPair: 'gjemte',
    xwing: 'rektangel',
};

/** Bare for `find` over hele brettet: neste plass som kan finnes med streker. */
export const nextPlace = (grid: Grid, digit: number, cells: number[]): Step | undefined =>
    stepsWith('box', grid).find(
        ({ digits, place }) => digits[0] === digit && cells.includes(place!.cell)
    );

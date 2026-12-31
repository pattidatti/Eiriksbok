import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import type { Marks } from './explain';
import { digitsIn, shapeOf, type Grid } from './grid';
import './sudoku.css';

interface BoardProps {
    grid: Grid;
    /** Tallene som sto der fra start. De kan ikke endres. */
    givens: Grid;
    notes?: number[];
    /** Notatene gjelder bare ett tall, så det kan stå stort midt i ruta. */
    bigNotes?: boolean;
    marks?: Marks;
    selected?: number | null;
    /** Marker raden, kolonnen, boksen og like tall rundt valgt rute. */
    guide?: boolean;
    wrong?: number[];
    /** Ruter som skal bølge, i rekkefølge. Ny `key` starter bølgen på nytt. */
    wave?: { key: number; cells: number[] };
    /** Ruta som rister fordi svaret var galt. */
    shake?: { key: number; cell: number };
    onCell?: (cell: number) => void;
}

const MOVES: Record<string, [number, number]> = {
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1],
};

/** Brettet fyller plassen det får, og er alltid et kvadrat. */
export function Board({
    grid,
    givens,
    notes,
    bigNotes,
    marks = {},
    selected = null,
    guide,
    wrong = [],
    wave,
    shake,
    onCell,
}: BoardProps) {
    const ref = useRef<HTMLDivElement>(null);
    const { size, boxRows, boxCols, peers } = shapeOf(grid);
    const near = guide && selected !== null ? peers[selected] : [];
    const same = guide && selected !== null ? grid[selected] : 0;
    const noteCols = size === 4 ? 2 : 3;

    const onKeyDown = (event: KeyboardEvent) => {
        const move = MOVES[event.key];
        if (!move || !onCell) return;
        event.preventDefault();
        const from = selected ?? 0;
        const row = (Math.floor(from / size) + move[0] + size) % size;
        const col = ((from % size) + move[1] + size) % size;
        const next = selected === null ? 0 : row * size + col;
        onCell(next);
        ref.current?.querySelector<HTMLElement>(`[data-rute="${next}"]`)?.focus();
    };

    const background = (cell: number) => {
        if (wrong.includes(cell)) return 'bg-fag-norsk-svak';
        if (marks.yellow?.includes(cell)) return 'bg-gul';
        if (cell === selected || marks.target?.includes(cell)) return 'bg-himmel';
        if (same && grid[cell] === same) return 'bg-indigo-200';
        if (marks.area?.includes(cell)) return 'bg-indigo-100';
        if (near.includes(cell)) return 'bg-band';
        return 'bg-side';
    };

    const label = (cell: number) => {
        const noted = digitsIn(notes?.[cell] ?? 0);
        const value = grid[cell] || (noted.length > 0 ? `notater ${noted.join(', ')}` : 'tom');
        const extra = [
            wrong.includes(cell) && 'galt',
            marks.yellow?.includes(cell) && 'markert',
        ].filter(Boolean);
        return [
            `Rad ${Math.floor(cell / size) + 1}, kolonne ${(cell % size) + 1}: ${value}`,
            ...extra,
        ].join(', ');
    };

    return (
        <div className="grid h-full min-h-0 w-full place-items-center [container-type:size]">
            <div
                ref={ref}
                role="group"
                aria-label="Sudokubrett"
                onKeyDown={onKeyDown}
                className="relative grid touch-manipulation overflow-hidden rounded-xl border-[3px] border-blekk bg-blekk select-none"
                style={{
                    width: 'min(100cqw, 100cqh)',
                    aspectRatio: 1,
                    gridTemplateColumns: `repeat(${size}, 1fr)`,
                    gridTemplateRows: `repeat(${size}, 1fr)`,
                    // Målet alt på brettet regnes av: bredden på én rute.
                    ['--rute' as string]: `calc(min(100cqw, 100cqh) / ${size})`,
                }}
            >
                {grid.map((digit, cell) => {
                    const row = Math.floor(cell / size);
                    const col = cell % size;
                    const place = wave ? wave.cells.indexOf(cell) : -1;
                    const isWrong = wrong.includes(cell);
                    const right =
                        col === size - 1
                            ? ''
                            : (col + 1) % boxCols === 0
                              ? 'border-r-[3px] border-r-blekk'
                              : 'border-r border-r-slate-300';
                    const bottom =
                        row === size - 1
                            ? ''
                            : (row + 1) % boxRows === 0
                              ? 'border-b-[3px] border-b-blekk'
                              : 'border-b border-b-slate-300';
                    const motion =
                        place >= 0
                            ? `b${wave!.key}`
                            : shake?.cell === cell
                              ? `r${shake.key}`
                              : 'ro';
                    return (
                        <button
                            key={cell}
                            type="button"
                            data-rute={cell}
                            aria-label={label(cell)}
                            aria-pressed={cell === selected}
                            tabIndex={cell === (selected ?? 0) ? 0 : -1}
                            onClick={() => onCell?.(cell)}
                            className={`relative min-h-0 min-w-0 cursor-pointer p-0 leading-none transition-colors duration-150 focus-visible:z-10 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-aksent ${right} ${bottom} ${background(cell)}`}
                        >
                            <span
                                key={motion}
                                style={{ '--plass': Math.max(0, place) } as CSSProperties}
                                className={`absolute inset-0 grid place-items-center ${
                                    place >= 0
                                        ? 'sudoku-bolge'
                                        : motion.startsWith('r') && motion !== 'ro'
                                          ? 'sudoku-rist'
                                          : ''
                                }`}
                            >
                                {digit ? (
                                    <span
                                        key={digit}
                                        className={`${givens[cell] ? 'font-bold text-blekk' : 'sudoku-inn font-semibold'} ${
                                            isWrong
                                                ? 'text-fag-norsk-tekst underline decoration-wavy decoration-from-font underline-offset-4'
                                                : givens[cell]
                                                  ? ''
                                                  : 'text-aksent'
                                        }`}
                                        style={{ fontSize: 'calc(var(--rute) * 0.6)' }}
                                    >
                                        {digit}
                                    </span>
                                ) : notes?.[cell] ? (
                                    <Notes
                                        mask={notes[cell]}
                                        big={bigNotes}
                                        digits={size}
                                        cols={noteCols}
                                        struck={(marks.struck ?? [])
                                            .filter((one) => one.cell === cell)
                                            .map((one) => one.digit)}
                                    />
                                ) : null}
                            </span>
                        </button>
                    );
                })}
                {marks.lines && marks.lines.length > 0 && (
                    <svg
                        viewBox={`0 0 ${size} ${size}`}
                        className="pointer-events-none absolute inset-0 h-full w-full"
                        aria-hidden="true"
                    >
                        {marks.lines.map(([from, to]) => {
                            const x = (cell: number) => (cell % size) + 0.5;
                            const y = (cell: number) => Math.floor(cell / size) + 0.5;
                            const long = Math.hypot(x(to) - x(from), y(to) - y(from));
                            const start = 0.42 / long;
                            return (
                                <g
                                    key={`${from}-${to}`}
                                    stroke="var(--color-korall)"
                                    strokeLinecap="round"
                                    strokeWidth={0.09}
                                >
                                    <line
                                        x1={x(from) + (x(to) - x(from)) * start}
                                        y1={y(from) + (y(to) - y(from)) * start}
                                        x2={x(to)}
                                        y2={y(to)}
                                        opacity={0.75}
                                    />
                                    <path
                                        d={`M${x(to) - 0.17} ${y(to) - 0.17}l.34 .34m0 -.34l-.34 .34`}
                                        fill="none"
                                    />
                                </g>
                            );
                        })}
                    </svg>
                )}
            </div>
        </div>
    );
}

interface NotesProps {
    mask: number;
    big?: boolean;
    digits: number;
    cols: number;
    struck: number[];
}

/** Små tall, hvert på sin faste plass i ruta. */
function Notes({ mask, big, digits, cols, struck }: NotesProps) {
    const crossed = 'font-extrabold text-fag-norsk-tekst line-through decoration-2';
    if (big) {
        const [digit] = digitsIn(mask);
        return (
            <span
                className={struck.includes(digit) ? crossed : 'font-semibold text-dempet'}
                style={{ fontSize: 'calc(var(--rute) * 0.4)' }}
            >
                {digit}
            </span>
        );
    }
    return (
        <span
            className="absolute inset-[3%] grid font-semibold text-dempet"
            style={{
                gridTemplateColumns: `repeat(${cols}, 1fr)`,
                fontSize: `calc(var(--rute) * ${digits === 9 ? 0.3 : 0.32})`,
            }}
        >
            {Array.from({ length: digits }, (_, i) => i + 1).map((digit) => (
                <span
                    key={digit}
                    className={`grid place-items-center ${struck.includes(digit) ? crossed : ''}`}
                >
                    {mask & (1 << digit) ? digit : ''}
                </span>
            ))}
        </span>
    );
}

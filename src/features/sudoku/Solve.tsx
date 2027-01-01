import { useEffect, useState, type ReactNode } from 'react';
import { Eraser, Lightbulb, Pencil, Undo2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { celebrateCompletion } from '../../components/ui/answerFeedback';
import { playSound } from '../crossword/sfx';
import { Board } from './Board';
import { nudge, UNIT, why, whyNot, type Marks } from './explain';
import {
    applyStep,
    countHint,
    erase,
    filledBy,
    fillNotes,
    hintFor,
    isSolved,
    isWrong,
    put,
    toggleNote,
    undo,
    type Game,
    type Hint,
} from './game';
import { shapeOf } from './grid';
import { Pad, Tool } from './Pad';
import { Screen } from './Screen';
import { useKeys } from './useKeys';

interface SolveProps {
    start: Game;
    title: string;
    /** Beskjeden før første trekk. */
    ask: string;
    pencil: boolean;
    showErrors: boolean;
    /** Kalles etter hvert trekk, så brettet kan lagres. */
    onChange?: (game: Game) => void;
    onSolved: (game: Game) => void;
    /** Det som står når brettet er løst. */
    done: (game: Game) => { title: string; text: string; actions: ReactNode };
    onClose: () => void;
    muted: boolean;
    onMute: () => void;
}

/** Så lenge kan eleven tenke før Hint-knappen lyser opp. */
const QUIET_MS = 40_000;

const countDone = ({ grid, solution, puzzle }: Game) =>
    grid.filter((digit, cell) => !puzzle[cell] && digit === solution[cell]).length;

/** Et helt brett. Ingen klokke og ingen liv: eleven kan alltid komme seg videre. */
export function Solve(props: SolveProps) {
    const { title, ask, pencil: hasPencil, showErrors, onChange, onSolved, done } = props;
    const [game, setGame] = useState(props.start);
    const [selected, setSelected] = useState<number | null>(null);
    const [pencil, setPencil] = useState(false);
    const [hint, setHint] = useState<{ hint: Hint; full: boolean } | null>(null);
    const [message, setMessage] = useState<{ text: string; yellow?: number[] } | null>(null);
    /** Med feilvisning av: eleven har bedt om å se hva som er galt. */
    const [reveal, setReveal] = useState(false);
    const [wave, setWave] = useState<{ key: number; cells: number[] }>();
    const [shake, setShake] = useState<{ key: number; cell: number }>();
    /** Stillingen eleven har sett lenge på uten å gjøre noe. */
    const [stuckAt, setStuckAt] = useState<Game | null>(null);

    const { size, digits } = shapeOf(game.grid);
    const solved = isSolved(game);
    const total = game.puzzle.filter((digit) => !digit).length;
    const filled = countDone(game);
    const seesErrors = showErrors || reveal;
    const wrong = seesErrors
        ? game.grid.flatMap((_, cell) => (isWrong(game, cell) ? [cell] : []))
        : [];
    const full = !solved && !game.grid.includes(0);

    useEffect(() => {
        const timer = window.setTimeout(() => setStuckAt(game), QUIET_MS);
        return () => window.clearTimeout(timer);
    }, [game]);

    /** Tar i bruk en ny stilling. `cell` er ruta som fikk et tall. */
    const commit = (next: Game, cell?: number) => {
        if (next === game) return;
        setGame(next);
        setHint(null);
        setMessage(null);
        onChange?.(next);
        if (cell === undefined || isWrong(next, cell)) return;
        if (isSolved(next)) {
            playSound('win');
            celebrateCompletion({ big: true });
            setSelected(null);
            setWave({ key: Date.now(), cells: next.grid.map((_, c) => c) });
            onSolved(next);
            return;
        }
        const units = filledBy(next, cell);
        if (units.length === 0) {
            playSound('letter');
            return;
        }
        playSound('solve', units.length);
        setWave({ key: Date.now(), cells: [...new Set(units.flatMap((unit) => unit.cells))] });
        const names = units.map(({ kind }) => UNIT[kind].the);
        const what =
            names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} og ${names.at(-1)}`;
        setMessage({ text: `${what[0].toUpperCase()}${what.slice(1)} er i mål!` });
    };

    const onDigit = (digit: number) => {
        if (solved || digit > size) return;
        if (selected === null) {
            setMessage({ text: 'Trykk på en tom rute først. Så velger du tallet.' });
            return;
        }
        if (game.puzzle[selected]) {
            setMessage({ text: 'Dette tallet sto der fra start. Velg en tom rute.' });
            return;
        }
        if (pencil && !game.grid[selected]) {
            playSound('move');
            commit(toggleNote(game, selected, digit));
            return;
        }
        const next = put(game, selected, digit);
        commit(next, selected);
        if (next !== game && isWrong(next, selected)) {
            if (!seesErrors) {
                playSound('letter');
                return;
            }
            playSound('error');
            setShake({ key: Date.now(), cell: selected });
            const { text, cells } = whyNot(game.grid, selected, digit);
            setMessage({ text, yellow: cells });
        }
    };

    const onErase = () => {
        if (selected === null || solved) return;
        playSound('erase');
        commit(erase(game, selected));
    };
    const onUndo = () => {
        if (!solved) commit(undo(game));
    };
    const togglePencil = () => {
        if (hasPencil && !solved) setPencil(!pencil);
    };

    const onHint = () => {
        const found = hintFor(game, selected ?? -1);
        if (!found) return;
        playSound('hint');
        setMessage(null);
        setHint({ hint: found, full: false });
        if (found.kind === 'wrong') {
            setReveal(true);
            setSelected(found.cell);
        }
        if (found.kind === 'step') {
            setSelected(null);
            const next = countHint(game, found.step);
            setGame(next);
            onChange?.(next);
        }
    };

    /** Knappen til høyre når et hint er åpent. */
    const onHelp = () => {
        if (!hint) return;
        const { hint: found, full: whole } = hint;
        if (found.kind === 'wrong') {
            playSound('erase');
            commit(erase(game, found.cell));
        } else if (found.kind === 'notes') {
            playSound('move');
            commit(fillNotes(game));
            setMessage({
                text: 'Der er notatene. Se om noen ruter bare har ett tall, eller prøv et knep.',
            });
        } else if (!whole) {
            setHint({ hint: found, full: true });
        } else {
            const cell = found.step.place?.cell;
            commit(applyStep(game, found.step), cell);
            if (cell !== undefined && !solved) setSelected(cell);
            if (cell === undefined) {
                playSound('erase');
                setMessage({ text: 'Notatene er strøket. Har noe blitt klart nå?' });
            }
        }
    };

    useKeys({ onDigit, onErase, onUndo, onPencil: togglePencil });

    const help = (): { text: string; marks: Marks; button: string } | null => {
        if (!hint) return null;
        const { hint: found, full: whole } = hint;
        if (found.kind === 'wrong') {
            return {
                text: 'Dette tallet er ikke riktig. Visk det ut, så går resten lettere.',
                marks: {},
                button: 'Visk ut',
            };
        }
        if (found.kind === 'notes') {
            return {
                text: 'Nå er det ingen ruter som er lette å se. Da trengs notater i alle de tomme rutene. Skal jeg skrive dem for deg?',
                marks: {},
                button: 'Skriv notater',
            };
        }
        const { step } = found;
        return whole
            ? {
                  ...why(step),
                  button: step.place ? `Sett inn ${step.place.digit}` : 'Stryk notatene',
              }
            : { ...nudge(step), button: 'Vis mer' };
    };
    const open = help();

    const counts = [
        0,
        ...digits.map((digit) =>
            Math.max(
                0,
                size - game.grid.filter((d, cell) => d === digit && !wrong.includes(cell)).length
            )
        ),
    ];

    const progressText = () => {
        if (filled === 0) return ask;
        const left = total - filled;
        if (showErrors && left <= 5)
            return left === 1 ? 'Bare én rute igjen!' : `Bare ${left} ruter igjen!`;
        if (showErrors && filled * 2 >= total) return `Over halvveis! ${left} ruter igjen.`;
        return 'Bra jobba! Velg en rute, eller let etter ett tall om gangen.';
    };

    const end = solved ? done(game) : null;
    const coach = end ? (
        <>
            <p className="text-xl font-extrabold">{end.title}</p>
            <p>{end.text}</p>
        </>
    ) : (
        <p>
            {open?.text ??
                (full && !seesErrors
                    ? 'Brettet er fullt, men noe er ikke riktig. Trykk på Hint, så ser du hvor.'
                    : (message?.text ?? progressText()))}
        </p>
    );

    const controls = end ? (
        <div className="flex min-h-28 flex-col justify-end gap-2">{end.actions}</div>
    ) : (
        <div className="flex flex-col gap-2">
            {open ? (
                <div className="flex min-h-12 gap-2">
                    <Button variant="rolig" onClick={() => setHint(null)}>
                        Lukk
                    </Button>
                    <Button className="flex-1" onClick={onHelp}>
                        {open.button}
                    </Button>
                </div>
            ) : (
                <div className="flex gap-1">
                    <Tool
                        icon={<Undo2 className="size-5" />}
                        label="Angre"
                        onClick={onUndo}
                        disabled={game.past.length === 0}
                    />
                    <Tool icon={<Eraser className="size-5" />} label="Visk" onClick={onErase} />
                    {hasPencil && (
                        <Tool
                            icon={<Pencil className="size-5" />}
                            label={pencil ? 'Blyant på' : 'Blyant'}
                            onClick={togglePencil}
                            pressed={pencil}
                        />
                    )}
                    <Tool
                        icon={<Lightbulb className="size-5" />}
                        label="Hint"
                        onClick={onHint}
                        pulse={stuckAt === game}
                    />
                </div>
            )}
            <Pad
                digits={digits}
                onDigit={onDigit}
                left={counts}
                pencil={pencil}
                on={selected === null ? 0 : game.notes[selected]}
            />
        </div>
    );

    return (
        <Screen
            title={title}
            progress={
                showErrors || solved ? filled / total : 1 - counts.reduce((a, b) => a + b) / total
            }
            onClose={props.onClose}
            muted={props.muted}
            onMute={props.onMute}
            coach={coach}
            controls={controls}
            board={
                <Board
                    grid={game.grid}
                    givens={game.puzzle}
                    notes={game.notes}
                    marks={open?.marks ?? { yellow: message?.yellow }}
                    selected={selected}
                    guide={!open}
                    wrong={wrong}
                    wave={wave}
                    shake={shake}
                    onCell={solved ? undefined : setSelected}
                />
            }
        />
    );
}

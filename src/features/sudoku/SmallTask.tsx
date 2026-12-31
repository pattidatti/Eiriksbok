import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { playSound } from '../crossword/sfx';
import { Board } from './Board';
import { UNIT, nudge, why, whyNot, type Marks } from './explain';
import { candidates, conflicts, digitsIn, shapeOf } from './grid';
import { nextPlace, type Task } from './lessons';
import { Pad } from './Pad';
import { Screen } from './Screen';
import type { Step } from './solver';
import { useKeys } from './useKeys';

type Small = Exclude<Task, { kind: 'solve' }>;

interface SmallTaskProps {
    task: Small;
    title: string;
    /** Hvor langt eleven er i leksjonen før og etter denne oppgaven. */
    progress: [number, number];
    onDone: () => void;
    onClose: () => void;
    muted: boolean;
    onMute: () => void;
}

const PRAISE = ['Riktig!', 'Ja!', 'Bra!', 'Akkurat!', 'Der satt den!'];

interface Message {
    text: string;
    title?: string;
    marks?: Marks;
}

const list = (digits: number[]) =>
    digits.length < 2 ? digits.join('') : `${digits.slice(0, -1).join(', ')} og ${digits.at(-1)}`;

/** Hvorfor er ikke denne ruta en del av mønsteret eleven leter etter? */
function wrongPick(step: Step, notes: number[], cell: number): string {
    const { technique, unit, digits } = step;
    const the = UNIT[unit.kind].the;
    if (technique === 'xwing') {
        const line = shapeOf(notes).unitsOf[cell][unit.kind === 'row' ? 0 : 1];
        const places = line.cells.filter((c) => notes[c]).length;
        const { one } = UNIT[unit.kind];
        if (!notes[cell]) return `${digits[0]} kan ikke stå her. Trykk på ruter med et lite tall.`;
        return places === 2
            ? `Denne ${UNIT[unit.kind].the} har to plasser, men de lager ikke et rektangel med en annen ${one}.`
            : `I denne ${UNIT[unit.kind].the} har ${digits[0]} ${places} plasser. Let etter en ${one} med bare to.`;
    }
    if (!unit.cells.includes(cell)) return `Let i ${the} som lyser.`;
    if (!notes[cell]) return 'Denne ruta har fått tallet sitt. Let blant rutene med små tall.';
    if (technique === 'pair') {
        return `Notatene her er ${list(digitsIn(notes[cell]))}. Let etter to ruter som er helt like, med bare to tall.`;
    }
    return `Her er ikke ${list(digits).replace(' og ', ' eller ')} blant notatene.`;
}

/** Én liten oppgave i en leksjon: se, fyll inn, finn ruta, skriv notater eller finn et mønster. */
export function SmallTask(props: SmallTaskProps) {
    const { task, title, progress, onDone, onClose, muted, onMute } = props;
    const { digits: allDigits, size } = shapeOf(task.grid);
    const [grid, setGrid] = useState(task.grid);
    const [notes, setNotes] = useState(() =>
        task.kind === 'notes' ? task.grid.map(() => 0) : task.notes
    );
    const [message, setMessage] = useState<Message | null>(null);
    const [right, setRight] = useState(false);
    const [frame, setFrame] = useState(0);
    const [picked, setPicked] = useState<number[]>([]);
    /** Bare for `strike`: finn mønsteret, stryk notatene, sett inn tallet. */
    const [phase, setPhase] = useState<'pick' | 'strike' | 'place'>('pick');
    const [shake, setShake] = useState<{ key: number; cell: number }>();
    const [wave, setWave] = useState<{ key: number; cells: number[] }>();

    const place = (cell: number, digit: number) =>
        setGrid((old) => old.map((d, c) => (c === cell ? digit : d)));

    const win = (text: string, cells: number[], marks?: Marks) => {
        playSound('solve');
        setRight(true);
        setWave({ key: Date.now(), cells });
        setMessage({
            title: PRAISE[(cells[0] + cells.length) % PRAISE.length],
            text,
            marks,
        });
    };

    const miss = (cell: number, next: Message) => {
        playSound('error');
        setShake({ key: Date.now(), cell });
        setMessage(next);
    };

    // Ruta eleven skal fylle med talltastene, og riktig svar.
    const goal =
        task.kind === 'fill'
            ? task.step.place!
            : task.kind === 'strike' && phase === 'place' && task.next.technique === 'only'
              ? task.next.place!
              : null;
    // Ruta eleven skal finne ved å trykke på brettet.
    const hunt =
        task.kind === 'find'
            ? { digit: task.digit, cells: task.cells, unit: task.unit }
            : task.kind === 'strike' && phase === 'place' && !goal
              ? {
                    digit: task.next.place!.digit,
                    cells: [task.next.place!.cell],
                    unit: task.next.unit,
                }
              : null;

    const onDigit = (digit: number) => {
        if (right || digit > size) return;
        if (goal) {
            if (digit === goal.digit) {
                place(goal.cell, digit);
                const step = task.kind === 'strike' ? task.next : (task as { step: Step }).step;
                const { text, marks } = why(step);
                win(text, step.technique === 'only' ? [goal.cell] : step.unit.cells, {
                    yellow: marks.yellow,
                });
                return;
            }
            const reason = whyNot(grid, goal.cell, digit);
            const struck = task.kind === 'strike' && reason.cells.length === 0;
            miss(goal.cell, {
                text: struck ? `Notatet ${digit} er strøket i denne ruta.` : reason.text,
                marks: { yellow: reason.cells },
            });
        }
        if (task.kind === 'notes') {
            const { cell } = task;
            const blocked = conflicts(grid, cell, digit);
            if (blocked.length > 0) {
                const reason = whyNot(grid, cell, digit);
                miss(cell, { text: reason.text, marks: { yellow: reason.cells } });
                return;
            }
            const mask = notes![cell] ^ (1 << digit);
            const answer = candidates(grid)[cell];
            setNotes(notes!.map((old, c) => (c === cell ? mask : old)));
            if (mask === answer) {
                win(`${list(digitsIn(answer))} kan stå her. Resten av tallene er brukt.`, [cell]);
                return;
            }
            playSound('letter');
            const more = digitsIn(answer & ~mask).length;
            setMessage({
                text:
                    mask & (1 << digit)
                        ? `Ja, ${digit} kan stå her. ${more === 1 ? 'Ett tall' : `${more} tall`} til.`
                        : `Du visket ut ${digit}.`,
            });
        }
    };

    const onCell = (cell: number) => {
        if (right) return;
        if (hunt) {
            const { digit, cells, unit } = hunt;
            if (grid[cell] === digit) return;
            if (cells.includes(cell)) {
                place(cell, digit);
                const left = cells.filter((c) => c !== cell && !grid[c]).length;
                if (left > 0) {
                    playSound('letter');
                    setWave({ key: Date.now(), cells: [cell] });
                    setMessage({
                        text: `Ja! ${left === 1 ? 'Én plass' : `${left} plasser`} igjen til ${digit}.`,
                    });
                    return;
                }
                if (cells.length > 1) win(`Du fant alle plassene til ${digit}.`, cells);
                else {
                    const step = task.kind === 'strike' ? task.next : (task as { step: Step }).step;
                    const { text, marks } = why(step);
                    win(text, [cell], { yellow: marks.yellow, lines: marks.lines });
                }
                return;
            }
            if (unit && !unit.cells.includes(cell)) {
                miss(cell, { text: `Let i ${UNIT[unit.kind].the} som lyser.` });
            } else if (grid[cell]) {
                miss(cell, { text: `Her står det ${grid[cell]} fra før. Trykk på en tom rute.` });
            } else {
                const reason = whyNot(grid, cell, digit);
                miss(
                    cell,
                    reason.cells.length > 0
                        ? { text: reason.text, marks: { yellow: reason.cells } }
                        : {
                              text: unit
                                  ? `Notatet ${digit} er strøket her. Se en gang til.`
                                  : `${digit} kan kanskje stå her, men det er ikke sikkert. Let etter en boks med bare én mulig plass.`,
                          }
                );
            }
            return;
        }
        if (task.kind === 'strike' && phase === 'pick') {
            const { pattern } = task.step;
            if (picked.includes(cell)) return;
            if (!pattern.includes(cell)) {
                miss(cell, { text: wrongPick(task.step, notes!, cell) });
                return;
            }
            const next = [...picked, cell];
            setPicked(next);
            if (next.length < pattern.length) {
                playSound('letter');
                const left = pattern.length - next.length;
                setMessage({ text: `Ja! ${left === 1 ? 'Én rute' : `${left} ruter`} til.` });
                return;
            }
            playSound('hint');
            setWave({ key: Date.now(), cells: next });
            setPhase('strike');
            setMessage({ text: `Ja! ${why(task.step).text}` });
        }
    };

    const onStrike = () => {
        if (task.kind !== 'strike') return;
        playSound('erase');
        setNotes(task.after);
        setPhase('place');
        setMessage(null);
    };

    const onHint = () => {
        playSound('hint');
        if (task.kind === 'fill') setMessage(why(task.step));
        if (task.kind === 'find') {
            const step = task.unit ? task.step : nextPlace(grid, task.digit, task.cells);
            if (step) setMessage(why(step));
        }
        if (task.kind === 'strike') {
            if (phase === 'pick') {
                setMessage({ text: why(task.step).text, marks: { yellow: task.step.pattern } });
            } else setMessage(why(task.next));
        }
        if (task.kind === 'notes') {
            const answer = digitsIn(candidates(grid)[task.cell]);
            const yellow = allDigits
                .filter((d) => !answer.includes(d))
                .map((d) => conflicts(grid, task.cell, d)[0]);
            setMessage({
                text: 'De gule tallene kan ikke stå i ruta. Hvilke tall er ikke gule?',
                marks: { yellow },
            });
        }
    };

    useKeys({ onDigit });

    // Det brettet viser når eleven ikke har gjort noe ennå.
    const resting = (): Marks => {
        if (task.kind === 'show') return task.frames[frame].marks;
        if (task.kind === 'fill') return task.area ? { area: task.step.unit.cells } : {};
        if (task.kind === 'find') {
            const { area, yellow, lines } = why(task.step).marks;
            if (!task.unit) return {};
            return task.lines ? { area, yellow, lines } : { area };
        }
        if (task.kind === 'strike') {
            const { step, next } = task;
            if (phase === 'place') return nudge(next).marks;
            const area = step.technique === 'xwing' ? [] : step.unit.cells;
            return phase === 'pick' ? { area, yellow: picked } : { ...why(step).marks };
        }
        return {};
    };
    const base = resting();
    const marks: Marks = {
        ...base,
        ...message?.marks,
        area: message?.marks?.area ?? base.area,
        yellow: [
            ...(message?.marks?.yellow ?? base.yellow ?? []),
            ...(task.kind === 'strike' && phase === 'pick' ? picked : []),
        ],
        // Svaret skal ikke lyse i ruta før eleven har funnet den.
        target: hunt && !right ? [] : (message?.marks?.target ?? base.target),
        lines: message?.marks ? message.marks.lines : right ? [] : base.lines,
    };

    const last = task.kind === 'show' && frame === task.frames.length - 1;
    const shownStep = task.kind === 'show' && last ? marks.target?.[0] : undefined;
    const ask =
        task.kind === 'show'
            ? task.frames[frame].text
            : task.kind === 'strike' && phase === 'place'
              ? `Notatene er strøket. ${nudge(task.next).text}`
              : task.ask;

    const coach = (
        <>
            {message?.title && <p className="text-xl font-extrabold">{message.title}</p>}
            <p>{message?.text ?? ask}</p>
        </>
    );

    const hintButton = (
        <Button
            variant="rolig"
            size="liten"
            onClick={onHint}
            icon={<Lightbulb className="size-5" />}
        >
            Hint
        </Button>
    );

    const controls = (
        <div className="flex min-h-28 flex-col justify-end gap-2">
            {task.kind === 'show' ? (
                <div className="flex gap-2">
                    {frame > 0 && (
                        <Button variant="rolig" onClick={() => setFrame(frame - 1)}>
                            Tilbake
                        </Button>
                    )}
                    <Button
                        className="flex-1"
                        onClick={() => {
                            playSound('move');
                            if (last) onDone();
                            else setFrame(frame + 1);
                        }}
                    >
                        {last ? 'Nå prøver jeg' : 'Vis meg'}
                    </Button>
                </div>
            ) : right ? (
                <Button className="w-full" onClick={onDone} autoFocus>
                    Neste
                </Button>
            ) : task.kind === 'strike' && phase === 'strike' ? (
                <Button className="w-full" onClick={onStrike} autoFocus>
                    Stryk notatene
                </Button>
            ) : (
                <>
                    <div className="self-end">{hintButton}</div>
                    {(goal || task.kind === 'notes') && (
                        <Pad
                            digits={allDigits}
                            onDigit={onDigit}
                            pencil={task.kind === 'notes'}
                            on={task.kind === 'notes' ? notes![task.cell] : 0}
                        />
                    )}
                </>
            )}
        </div>
    );

    return (
        <Screen
            title={title}
            progress={right ? progress[1] : progress[0]}
            onClose={onClose}
            muted={muted}
            onMute={onMute}
            coach={coach}
            controls={controls}
            board={
                <Board
                    grid={
                        shownStep !== undefined && task.kind === 'show' && task.answer
                            ? grid.map((d, c) => (c === shownStep ? task.answer! : d))
                            : grid
                    }
                    givens={task.grid}
                    notes={notes}
                    bigNotes={
                        notes !== undefined &&
                        new Set(notes.filter(Boolean)).size === 1 &&
                        task.kind !== 'notes'
                    }
                    marks={marks}
                    selected={goal?.cell ?? (task.kind === 'notes' ? task.cell : null)}
                    wave={wave}
                    shake={shake}
                    onCell={onCell}
                />
            }
        />
    );
}

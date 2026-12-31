import { useCallback, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Play } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Section } from '../../components/ui/Headings';
import { ProgressBar } from '../../components/ui/Stats';
import { ToolPage } from '../../components/ui/ToolPage';
import { isMuted, setMuted } from '../crossword/sfx';
import { useProgressStore } from '../progress/useProgressStore';
import { FreePlay } from './FreePlay';
import type { SavedGame } from './game';
import { LessonPlayer } from './LessonPlayer';
import { findLesson, LESSONS, PARTS, type Lesson } from './lessons';
import { findLevel, LEVELS, suggestLevel, type Level } from './levels';
import { lessonActivity, lessonKey, loadSaved, store, type Saved } from './storage';

const HOME = '/oving/sudoku';

/** Sudoku (/oving/sudoku): lærer bort spillet fra første rute, og slipper så eleven løs. */
export default function SudokuPage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const [saved, setSaved] = useState(loadSaved);
    const [muted, setMutedState] = useState(isMuted);
    const completions = useProgressStore((state) => state.firstCompletions);
    const done = useMemo(
        () => new Set(LESSONS.flatMap(({ id }) => (completions[lessonKey(id)] ? [id] : []))),
        [completions]
    );

    const update = useCallback((change: (old: Saved) => Saved) => {
        // Leser lagringen på nytt, så to åpne faner ikke sletter brettene til hverandre.
        const next = change(loadSaved());
        store(next);
        setSaved(next);
    }, []);
    const keep = (key: string) => (game: SavedGame | null) =>
        update((old) => {
            const games = { ...old.games };
            if (game) games[key] = game;
            else delete games[key];
            return { ...old, games };
        });

    const onMute = () => {
        setMuted(!muted);
        setMutedState(!muted);
    };
    const common = { muted, onMute, onClose: () => navigate(HOME) };

    const lesson = findLesson(params.get('leksjon'));
    const level = findLevel(params.get('brett'));

    if (lesson) {
        const key = `leksjon:${lesson.id}`;
        return (
            <LessonPlayer
                key={lesson.id}
                lesson={lesson}
                saved={saved.games[key]}
                onSave={keep(key)}
                onFinished={() =>
                    useProgressStore.getState().recordActivity({
                        kind: 'practice-game',
                        activityId: lessonActivity(lesson.id),
                        title: `Sudoku: ${lesson.name}`,
                    })
                }
                {...common}
            />
        );
    }

    if (level) {
        const key = `brett:${level.id}`;
        return (
            <FreePlay
                key={level.id}
                level={level}
                saved={saved.games[key]}
                good={saved.good[level.id] ?? 0}
                showErrors={saved.showErrors}
                onSave={keep(key)}
                onSolved={(fewHints) => {
                    update((old) => ({
                        ...old,
                        solved: { ...old.solved, [level.id]: (old.solved[level.id] ?? 0) + 1 },
                        good: {
                            ...old.good,
                            [level.id]: (old.good[level.id] ?? 0) + (fewHints ? 1 : 0),
                        },
                    }));
                    useProgressStore.getState().recordActivity({
                        kind: 'practice-game',
                        activityId: `sudoku-brett-${level.id}`,
                        title: `Sudoku: ${level.name}`,
                    });
                }}
                {...common}
            />
        );
    }

    return <Home saved={saved} done={done} update={update} />;
}

interface HomeProps {
    saved: Saved;
    done: ReadonlySet<string>;
    update: (change: (old: Saved) => Saved) => void;
}

function Home({ saved, done, update }: HomeProps) {
    // Den som har hoppet over noe, fortsetter der hen er, ikke fra begynnelsen.
    const furthest = Math.max(-1, ...LESSONS.map(({ id }, i) => (done.has(id) ? i : -1)));
    const next =
        LESSONS.find(({ id }, i) => i > furthest && !done.has(id)) ??
        LESSONS.find(({ id }) => !done.has(id));
    const freeRef = useRef<HTMLDivElement>(null);
    const suggested = suggestLevel(done, saved.good);
    const started = done.size > 0;
    const freeFirst = PARTS[2].lessons.every(({ id }) => done.has(id));

    const free = (
        <Section title="På egen hånd">
            <p className="-mt-2 max-w-prose text-lg text-dempet">
                Nye brett hver gang. Kan du sudoku fra før, begynner du bare her.
            </p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {LEVELS.map((level) => (
                    <LevelCard
                        key={level.id}
                        level={level}
                        suggested={level === suggested}
                        solved={saved.solved[level.id] ?? 0}
                        inProgress={`brett:${level.id}` in saved.games}
                        onRestart={() =>
                            update((old) => {
                                const games = { ...old.games };
                                delete games[`brett:${level.id}`];
                                return { ...old, games };
                            })
                        }
                    />
                ))}
            </ul>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 self-start text-base font-bold text-blekk">
                <input
                    type="checkbox"
                    checked={saved.showErrors}
                    onChange={(event) => {
                        const showErrors = event.target.checked;
                        update((old) => ({ ...old, showErrors }));
                    }}
                    className="focus-ring size-5 accent-aksent"
                />
                Si fra med en gang et tall er galt
            </label>
        </Section>
    );

    return (
        <ToolPage
            to={HOME}
            text="Aldri prøvd sudoku? Her lærer du det fra bunnen, ett lite knep om gangen."
            header={
                <div className="flex flex-col gap-4">
                    {started && (
                        <div className="max-w-sm">
                            <p className="mb-1.5 text-under text-dempet">
                                {done.size} av {LESSONS.length} leksjoner
                            </p>
                            <ProgressBar
                                value={done.size / LESSONS.length}
                                label="Leksjoner du har klart"
                            />
                        </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                        {next ? (
                            <Button
                                to={`?leksjon=${next.id}`}
                                icon={<Play className="size-5 fill-current" />}
                            >
                                {started ? `Neste: ${next.name}` : 'Start her'}
                            </Button>
                        ) : (
                            <Button
                                to={`?brett=${suggested.id}`}
                                icon={<Play className="size-5 fill-current" />}
                            >
                                Spill {suggested.name.toLowerCase()}
                            </Button>
                        )}
                        {!freeFirst && (
                            <Button
                                variant="lys"
                                onClick={() => freeRef.current?.scrollIntoView({ block: 'start' })}
                            >
                                Jeg kan sudoku fra før
                            </Button>
                        )}
                    </div>
                </div>
            }
        >
            {freeFirst && free}
            {PARTS.map((part, i) => (
                <Section key={part.name} title={`${i + 1}. ${part.name}`}>
                    <p className="-mt-2 text-lg text-dempet">{part.text}</p>
                    <ol className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                        {part.lessons.map((lesson, n) => (
                            <LessonRow
                                key={lesson.id}
                                lesson={lesson}
                                number={n + 1}
                                done={done.has(lesson.id)}
                                next={lesson === next}
                            />
                        ))}
                    </ol>
                </Section>
            ))}
            {!freeFirst && <div ref={freeRef}>{free}</div>}
        </ToolPage>
    );
}

interface LessonRowProps {
    lesson: Lesson;
    number: number;
    done: boolean;
    next: boolean;
}

function LessonRow({ lesson, number, done, next }: LessonRowProps) {
    return (
        <li>
            <Link
                to={`?leksjon=${lesson.id}`}
                className={`pressable focus-ring flex min-h-16 items-center gap-4 rounded-rad px-3 py-2.5 no-underline transition-colors ${
                    next ? 'bg-valgt' : 'hover:bg-band'
                }`}
            >
                <span
                    className={`grid size-11 shrink-0 place-items-center rounded-xl text-lg font-extrabold ${
                        done
                            ? 'bg-gul text-blekk'
                            : next
                              ? 'bg-blekk text-white'
                              : 'bg-pille text-blekk'
                    }`}
                >
                    {done ? (
                        <Check className="size-6" strokeWidth={3} aria-label="Klart" />
                    ) : (
                        number
                    )}
                </span>
                <span className="min-w-0">
                    <span className="block text-kort text-blekk">{lesson.name}</span>
                    <span className="block text-under text-dempet">{lesson.text}</span>
                </span>
            </Link>
        </li>
    );
}

interface LevelCardProps {
    level: Level;
    suggested: boolean;
    solved: number;
    inProgress: boolean;
    onRestart: () => void;
}

function LevelCard({ level, suggested, solved, inProgress, onRestart }: LevelCardProps) {
    const info = inProgress ? 'Du har et brett på gang' : solved > 0 ? `${solved} løst` : '';
    return (
        <li
            className={`flex flex-col rounded-bilde border-2 ${suggested ? 'border-aksent' : 'border-linje'}`}
        >
            <Link
                to={`?brett=${level.id}`}
                className="pressable focus-ring flex-1 rounded-bilde px-4 py-3.5 no-underline hover:bg-band"
            >
                <span className="flex items-baseline justify-between gap-2">
                    <span className="text-kort text-blekk">{level.name}</span>
                    {suggested && <span className="text-sm font-bold text-aksent">For deg</span>}
                </span>
                <span className="mt-0.5 block text-under text-dempet">{level.text}</span>
                {info && <span className="mt-1 block text-under font-bold text-blekk">{info}</span>}
            </Link>
            {inProgress && (
                <button
                    type="button"
                    onClick={onRestart}
                    className="focus-ring min-h-11 rounded-bilde px-4 text-left text-under font-bold text-aksent hover:underline"
                >
                    Kast brettet
                </button>
            )}
        </li>
    );
}

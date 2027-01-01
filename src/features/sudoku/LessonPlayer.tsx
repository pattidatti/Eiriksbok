import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { celebrateCompletion } from '../../components/ui/answerFeedback';
import { playSound } from '../crossword/sfx';
import { loadGame, newGame, saveGame, type SavedGame } from './game';
import { LESSONS, partOf, type Lesson } from './lessons';
import { deal } from './levels';
import { Screen } from './Screen';
import { SmallTask } from './SmallTask';
import { Solve } from './Solve';

interface LessonPlayerProps {
    lesson: Lesson;
    /** Brettet eleven ikke ble ferdig med sist. */
    saved?: SavedGame;
    onSave: (game: SavedGame | null) => void;
    onFinished: () => void;
    onClose: () => void;
    muted: boolean;
    onMute: () => void;
}

export function LessonPlayer(props: LessonPlayerProps) {
    const { lesson, saved, onSave, onFinished, onClose, muted, onMute } = props;
    const { tasks, name, learned } = lesson;
    const [index, setIndex] = useState(0);
    const task = tasks[index];
    // Bare leksjoner med ett eneste brett lagres. De små er gjort på et øyeblikk.
    const keeps = tasks.length === 1;
    const [resumed] = useState(() => (keeps ? loadGame(saved) : null));
    const start = useMemo(
        () => (task?.kind === 'solve' ? (resumed ?? newGame(deal(task.set))) : null),
        [task, resumed]
    );

    const part = partOf(lesson);
    const partDone = part.lessons.at(-1) === lesson;
    const next = LESSONS[LESSONS.indexOf(lesson) + 1];
    const actions = (
        <>
            {next ? (
                <Button className="w-full" to={`?leksjon=${next.id}`}>
                    Neste: {next.name}
                </Button>
            ) : (
                <Button className="w-full" to="?brett=ekspert">
                    Et nytt ekspertbrett
                </Button>
            )}
            <Button className="w-full" variant="rolig" onClick={onClose}>
                Til oversikten
            </Button>
        </>
    );
    const end = {
        title: partDone ? `«${part.name}» er fullført!` : 'Du klarte det!',
        text: partDone ? part.done : learned,
    };

    const advance = () => {
        if (index + 1 === tasks.length) {
            playSound('win');
            celebrateCompletion({ big: partDone });
            onFinished();
        }
        setIndex(index + 1);
    };

    if (!task) {
        return (
            <Screen
                title={name}
                progress={1}
                onClose={onClose}
                muted={muted}
                onMute={onMute}
                board={
                    <div className="grid h-full place-content-center justify-items-center gap-6">
                        <span className="sudoku-inn grid size-32 place-items-center rounded-full bg-gul text-blekk">
                            <Check className="size-16" strokeWidth={3} />
                        </span>
                        <p className="text-under text-dempet">
                            Leksjon {part.lessons.indexOf(lesson) + 1} av {part.lessons.length} i «
                            {part.name}»
                        </p>
                    </div>
                }
                coach={
                    <>
                        <p className="text-xl font-extrabold">{end.title}</p>
                        <p>{end.text}</p>
                    </>
                }
                controls={<div className="flex min-h-28 flex-col justify-end gap-2">{actions}</div>}
            />
        );
    }

    if (task.kind === 'solve') {
        const last = index + 1 === tasks.length;
        return (
            <Solve
                key={index}
                start={start!}
                title={name}
                ask={task.ask}
                pencil={task.pencil}
                showErrors
                onChange={keeps ? (game) => onSave(saveGame(game)) : undefined}
                onSolved={() => {
                    if (keeps) onSave(null);
                    if (last) onFinished();
                }}
                done={() =>
                    last
                        ? { ...end, actions }
                        : {
                              title: 'Du klarte det!',
                              text: 'Alle radene, kolonnene og boksene stemmer.',
                              actions: (
                                  <Button className="w-full" onClick={advance}>
                                      Neste brett
                                  </Button>
                              ),
                          }
                }
                onClose={onClose}
                muted={muted}
                onMute={onMute}
            />
        );
    }

    return (
        <SmallTask
            key={index}
            task={task}
            title={name}
            progress={[index / tasks.length, (index + 1) / tasks.length]}
            onDone={advance}
            onClose={onClose}
            muted={muted}
            onMute={onMute}
        />
    );
}

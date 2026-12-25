import React, { useState } from 'react';
import { Check, Lock } from 'lucide-react';
import { TextAnalysisGame } from '../components/games/text-analysis/TextAnalysisGame';
import { Button } from '../components/ui/Button';
import { ToolPage } from '../components/ui/ToolPage';
import { rhetoricGames } from '../data/rhetoricGameData';

const STORAGE_KEY = 'rhetoric_completed_levels';

export const RhetoricGamePage: React.FC = () => {
    const [levelIndex, setLevelIndex] = useState<number | null>(null);
    const [completed, setCompleted] = useState<string[]>(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    });

    const handleLevelComplete = (id: string) => {
        // «Min læring»: nivå fullført (nøkkelen matcher retro-importen)
        import('../features/progress/useProgressStore').then(({ useProgressStore }) => {
            useProgressStore.getState().recordActivity({
                kind: 'practice-game',
                activityId: `retorikk/${id}`,
                subjectId: 'norsk',
                title: 'Retorikk-spill',
            });
        });
        if (!completed.includes(id)) {
            const next = [...completed, id];
            setCompleted(next);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        }
    };

    const resetProgress = () => {
        if (window.confirm('Vil du starte helt på nytt? Da låses nivåene igjen.')) {
            setCompleted([]);
            localStorage.removeItem(STORAGE_KEY);
        }
    };

    const game = levelIndex !== null ? rhetoricGames[levelIndex] : null;

    if (game && levelIndex !== null) {
        const hasNext = completed.includes(game.id) && levelIndex < rhetoricGames.length - 1;
        return (
            <div className="mx-auto flex max-w-4xl flex-col gap-5 pt-4 pb-18">
                <h1 className="sr-only">Retorikk-spillet</h1>
                <div className="flex flex-wrap gap-2.5">
                    <Button variant="rolig" size="liten" onClick={() => setLevelIndex(null)}>
                        Velg et annet nivå
                    </Button>
                    {hasNext && (
                        <Button size="liten" onClick={() => setLevelIndex(levelIndex + 1)}>
                            Neste nivå
                        </Button>
                    )}
                </div>
                <TextAnalysisGame
                    key={game.id}
                    data={game}
                    onComplete={() => handleLevelComplete(game.id)}
                />
            </div>
        );
    }

    return (
        <ToolPage
            to="/oving/retorikk"
            text="Finn etos, logos og patos i ekte tekster. Klarer du ett nivå, åpner det neste seg."
        >
            <ol className="grid gap-3 md:grid-cols-2">
                {rhetoricGames.map((level, index) => {
                    const done = completed.includes(level.id);
                    const locked = index > 0 && !completed.includes(rhetoricGames[index - 1].id);
                    return (
                        <li key={level.id}>
                            <button
                                type="button"
                                disabled={locked}
                                onClick={() => setLevelIndex(index)}
                                className="pressable focus-ring flex h-full w-full items-start gap-4 rounded-rad bg-band p-4 text-left text-blekk transition-colors enabled:hover:bg-valgt disabled:cursor-not-allowed disabled:opacity-55"
                            >
                                <span
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${
                                        done ? 'bg-blekk text-white' : 'bg-side'
                                    }`}
                                >
                                    {done ? (
                                        <Check aria-label="Fullført" className="h-5 w-5" />
                                    ) : locked ? (
                                        <Lock aria-label="Låst" className="h-4.5 w-4.5" />
                                    ) : (
                                        index + 1
                                    )}
                                </span>
                                <span className="min-w-0">
                                    <span className="block text-kort">
                                        {level.title.replace(/^Nivå \d+:\s*/, '')}
                                    </span>
                                    <span className="line-clamp-2 text-under text-dempet">
                                        {level.text}
                                    </span>
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>
            {completed.length > 0 && (
                <div>
                    <Button variant="rolig" size="liten" onClick={resetProgress}>
                        Start på nytt
                    </Button>
                </div>
            )}
        </ToolPage>
    );
};

import React, { useState } from 'react';
import { Button } from '../../ui/Button';
import { Choices } from '../../ui/Choices';
import { Stats } from '../../ui/Stats';
import { ToolPage } from '../../ui/ToolPage';
import { getStats } from '../../../utils/chronoStats';

export interface ChronoFilterOptions {
    subjects: string[];
    topics: string[];
    yearRange: [number, number];
    difficulty: 'easy' | 'medium' | 'hard';
}

interface ChronoSetupProps {
    availableSubjects: string[];
    availableTopics: string[];
    minYear: number;
    maxYear: number;
    /** Beskjed når valget gir for få hendelser. */
    error: string | null;
    onHelp: () => void;
    onStart: (options: ChronoFilterOptions) => void;
}

export const ChronoSetup: React.FC<ChronoSetupProps> = ({
    availableSubjects,
    availableTopics,
    minYear,
    maxYear,
    error,
    onHelp,
    onStart,
}) => {
    const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
    const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
    const [yearRange] = useState<[number, number]>([minYear, maxYear]);
    const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
    const [highscore] = useState(() => Number(localStorage.getItem('chrono_highscore')) || 0);
    const [stats] = useState(() => getStats());

    const accuracy =
        stats.totalAttempts > 0
            ? Math.round((stats.totalCorrect / stats.totalAttempts) * 100)
            : null;
    const failedCount = Object.keys(stats.failedEventIds).length;

    return (
        <ToolPage
            to="/oving/chrono"
            text="Du får ett kort om gangen. Legg det på riktig plass i tidslinja. Tre feil, og spillet er over."
        >
            <Choices
                label="Hvor vanskelig?"
                value={difficulty}
                onChange={setDifficulty}
                options={[
                    { id: 'easy', label: 'Lett', hint: 'Full tekst' },
                    { id: 'medium', label: 'Vanlig', hint: 'Litt tekst' },
                    { id: 'hard', label: 'Vanskelig', hint: 'Bare tittelen' },
                ]}
            />
            <Choices
                multiple
                label="Velg fag (du kan velge flere)"
                value={selectedSubjects}
                onChange={setSelectedSubjects}
                options={availableSubjects.map((title) => ({ id: title, label: title }))}
            />
            <details className="group">
                <summary className="focus-ring w-fit cursor-pointer rounded-lg py-1 font-bold text-blekk hover:underline">
                    Velg emner
                    {selectedTopics.length > 0 && ` (${selectedTopics.length} valgt)`}
                </summary>
                <div className="pt-3">
                    <Choices
                        multiple
                        label="Emner"
                        value={selectedTopics}
                        onChange={setSelectedTopics}
                        options={availableTopics.map((title) => ({ id: title, label: title }))}
                    />
                </div>
            </details>
            {error && (
                <p role="alert" className="font-bold text-blekk">
                    {error}
                </p>
            )}
            <div className="flex flex-wrap gap-2.5">
                <Button
                    onClick={() =>
                        onStart({
                            subjects: selectedSubjects,
                            topics: selectedTopics,
                            yearRange,
                            difficulty,
                        })
                    }
                >
                    Start spillet
                </Button>
                <Button variant="rolig" onClick={onHelp}>
                    Slik spiller du
                </Button>
            </div>
            {stats.totalGames > 0 && (
                <div className="flex flex-col gap-3">
                    <Stats
                        items={[
                            { value: highscore, label: 'rekord' },
                            { value: stats.totalGames, label: 'runder' },
                            { value: stats.bestStreak, label: 'flest på rad' },
                            {
                                value: accuracy === null ? '-' : `${accuracy}%`,
                                label: 'riktig plass',
                            },
                        ]}
                    />
                    {failedCount > 0 && (
                        <p className="text-under text-dempet">
                            {failedCount} kort har vært vanskelige for deg. De kommer oftere, så du
                            får øvd på dem.
                        </p>
                    )}
                </div>
            )}
        </ToolPage>
    );
};

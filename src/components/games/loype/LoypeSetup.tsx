import React, { useState } from 'react';
import { Button } from '../../ui/Button';
import { Choices } from '../../ui/Choices';
import { ToolPage } from '../../ui/ToolPage';
import { getLoypeStats } from './loypeStats';
import type { Difficulty, SubjectChoice } from './types';
import { DIFFICULTY_CONFIG, SUBJECT_CHOICES } from './types';

interface LoypeSetupProps {
    isBuilding: boolean;
    error: string | null;
    onStart: (subject: SubjectChoice, difficulty: Difficulty) => void;
}

const DIFFICULTIES: { id: Difficulty; label: string }[] = [
    { id: 'lett', label: 'Lett' },
    { id: 'middels', label: 'Middels' },
    { id: 'vanskelig', label: 'Vanskelig' },
];

// Startskjermen: velg fag og vanskelighet, se regler og beste resultater.
export const LoypeSetup: React.FC<LoypeSetupProps> = ({ isBuilding, error, onStart }) => {
    const [subject, setSubject] = useState<SubjectChoice>('blandet');
    const [difficulty, setDifficulty] = useState<Difficulty>('lett');
    const stats = getLoypeStats();

    return (
        <ToolPage
            to="/oving/loype"
            text="Velg vei opp fjellet, og slå Glemselens vokter på toppen."
        >
            <div className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:gap-14">
                <div className="flex flex-col gap-7">
                    <Choices
                        label="Velg fag"
                        value={subject}
                        onChange={setSubject}
                        options={SUBJECT_CHOICES}
                    />
                    <Choices
                        label="Hvor lang løype?"
                        value={difficulty}
                        onChange={setDifficulty}
                        options={DIFFICULTIES.map((d) => ({
                            ...d,
                            hint: DIFFICULTY_CONFIG[d.id].label,
                        }))}
                    />
                    {error && (
                        <p role="alert" className="font-bold text-blekk">
                            {error}
                        </p>
                    )}
                    <div>
                        <Button onClick={() => onStart(subject, difficulty)} disabled={isBuilding}>
                            {isBuilding ? 'Bygger løypa ...' : 'Start løypa'}
                        </Button>
                    </div>
                </div>
                <div className="flex flex-col gap-3 text-dempet">
                    <h2 className="text-kort text-blekk">Slik spiller du</h2>
                    <p>❤️ Du har 3 hjerter. Feil svar koster ett.</p>
                    <p>🎁 Plukk opp hjelp på veien, for eksempel et skjold.</p>
                    <p>🐲 På toppen venter vokteren. Svar raskt for å slå den.</p>
                    {stats.totalRuns > 0 && (
                        <p className="font-bold text-blekk">
                            Du har fullført {stats.completedRuns} av {stats.totalRuns} løyper. Din
                            beste poengsum er {stats.bestXp}.
                        </p>
                    )}
                </div>
            </div>
        </ToolPage>
    );
};

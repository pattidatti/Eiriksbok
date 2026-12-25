import React from 'react';
import { ethicalSystems } from '../../../../data/ethics/ethicalSystems';
import { Button } from '../../../ui/Button';
import { ProgressBar } from '../../../ui/Stats';

interface MasteryResultsProps {
    score: number;
    total: number;
    systemId: string;
    onReset: () => void;
}

export const MasteryResults: React.FC<MasteryResultsProps> = ({
    score,
    total,
    systemId,
    onReset,
}) => {
    const system = ethicalSystems.find((s) => s.id === systemId);
    const percentage = Math.round((score / total) * 100);

    const getFeedback = () => {
        if (percentage === 100) return 'Alt riktig! Du kan tenke akkurat som dem.';
        if (percentage >= 70) return 'Godt jobbet! Du har skjønt hvordan de tenker.';
        if (percentage >= 40) return 'Du er på vei. Les litt mer om dem, og prøv igjen.';
        return 'Dette var vanskelig. Les mer om dem, og prøv igjen.';
    };

    return (
        <div className="flex max-w-3xl flex-col gap-6">
            <div>
                <h2 className="text-tittel text-blekk">
                    {score} av {total} riktige
                </h2>
                <p className="mt-3 text-lg text-dempet">{getFeedback()}</p>
            </div>
            <ProgressBar value={score / total} label={`${score} av ${total} riktige`} />
            {system && (
                <div className="rounded-flate bg-band p-6">
                    <h3 className="text-seksjon text-blekk">{system.name}</h3>
                    <p className="mt-1.5 text-lg text-blekk">{system.description}</p>
                </div>
            )}
            <div className="flex flex-wrap gap-2.5">
                <Button onClick={onReset}>Prøv en annen tenkemåte</Button>
                {system && (
                    <Button to={system.articleLink} variant="rolig">
                        Les mer om {system.name}
                    </Button>
                )}
            </div>
        </div>
    );
};

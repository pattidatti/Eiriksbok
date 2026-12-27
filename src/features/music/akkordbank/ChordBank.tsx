import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Choices } from '../../../components/ui/Choices';
import { Tabs } from '../../../components/ui/Tabs';
import { useProgressStore } from '../../progress/useProgressStore';
import { preparePiano } from '../components/EarTrainer/logic/sounds';
import { LEVELS, loadSaved, ROUND_LENGTH, starsFor, store } from './chords';
import { Lookup } from './Lookup';
import { Practice } from './Practice';

const TABS = [
    { id: 'oppslag', label: 'Slå opp', to: '?ov=oppslag' },
    { id: 'finn', label: 'Finn akkorden', to: '?ov=finn' },
];

/** Verktøyet øverst på Akkordbank-siden. */
export function ChordBank() {
    const [params] = useSearchParams();
    const tab = TABS.find(({ id }) => id === params.get('ov')) ?? TABS[0];
    const [saved, setSaved] = useState(loadSaved);
    const [levelId, setLevelId] = useState(1);
    useEffect(() => store(saved), [saved]);
    useEffect(() => void preparePiano(), []);

    const level = LEVELS.find(({ id }) => id === levelId) ?? LEVELS[0];
    const hasNext = LEVELS.some(({ id }) => id === level.id + 1);

    const roundDone = (correct: number) => {
        setSaved((all) => ({
            ...all,
            best: { ...all.best, [level.id]: Math.max(all.best[level.id] ?? 0, correct) },
        }));
        useProgressStore.getState().recordActivity({
            kind: 'practice-game',
            activityId: `musikk/akkordbank/niv${level.id}`,
            subjectId: 'musikk',
            title: 'Akkordbank',
            score: correct / ROUND_LENGTH,
        });
    };

    return (
        <div className="mb-10 flex flex-col gap-4">
            <Tabs label="Velg hva du vil gjøre" items={TABS} active={tab.id} replace />
            {tab.id === 'oppslag' ? (
                <Lookup
                    mine={saved.mine}
                    onMine={(mine) => setSaved((all) => ({ ...all, mine }))}
                />
            ) : (
                <>
                    <Choices
                        label="Nivå"
                        value={String(level.id)}
                        onChange={(id) => setLevelId(Number(id))}
                        options={LEVELS.map(({ id, name }) => {
                            const stars = starsFor(saved.best[id] ?? 0);
                            return {
                                id: String(id),
                                label: `${id}. ${name}`,
                                hint: '★'.repeat(stars) + '☆'.repeat(3 - stars),
                            };
                        })}
                    />
                    <Practice
                        key={level.id}
                        level={level}
                        onRoundDone={roundDone}
                        onNextLevel={hasNext ? () => setLevelId(level.id + 1) : undefined}
                    />
                </>
            )}
            <p className="text-under text-dempet">
                Pianolyd: Salamander Grand Piano av Alexander Holm, CC BY 3.0.
            </p>
        </div>
    );
}

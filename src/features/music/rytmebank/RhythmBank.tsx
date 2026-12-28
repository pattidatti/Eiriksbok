import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Choices } from '../../../components/ui/Choices';
import { Tabs } from '../../../components/ui/Tabs';
import { useProgressStore } from '../../progress/useProgressStore';
import { EarBuilder } from './EarBuilder';
import { Library } from './Library';
import { EAR_LEVELS, loadSaved, ROUND_LENGTH, starsFor, store } from './rhythms';

const TABS = [
    { id: 'rytmer', label: 'Hør og bygg', to: '?ov=rytmer' },
    { id: 'gehor', label: 'Bygg etter øret', to: '?ov=gehor' },
];

/** Verktøyet øverst på Rytmebank-siden. */
export function RhythmBank() {
    const [params] = useSearchParams();
    const tab = TABS.find(({ id }) => id === params.get('ov')) ?? TABS[0];
    const [saved, setSaved] = useState(loadSaved);
    const [levelId, setLevelId] = useState(1);
    useEffect(() => store(saved), [saved]);

    const level = EAR_LEVELS.find(({ id }) => id === levelId) ?? EAR_LEVELS[0];
    const hasNext = EAR_LEVELS.some(({ id }) => id === level.id + 1);

    const roundDone = (correct: number) => {
        setSaved((all) => ({
            ...all,
            best: { ...all.best, [level.id]: Math.max(all.best[level.id] ?? 0, correct) },
        }));
        useProgressStore.getState().recordActivity({
            kind: 'practice-game',
            activityId: `musikk/rytmebank/niv${level.id}`,
            subjectId: 'musikk',
            title: 'Rytmebank',
            score: correct / ROUND_LENGTH,
        });
    };

    return (
        <div
            className="mb-10 flex flex-col gap-4"
            onClick={(e) => {
                // En knapp som er klikket med mus, beholder fokus og ville tatt neste mellomrom.
                const active = document.activeElement;
                if (e.detail > 0 && active instanceof HTMLElement) active.blur();
            }}
        >
            <Tabs label="Velg hva du vil gjøre" items={TABS} active={tab.id} replace />
            {tab.id === 'rytmer' ? (
                <Library own={saved.own} onOwn={(own) => setSaved((all) => ({ ...all, own }))} />
            ) : (
                <>
                    <Choices
                        label="Nivå"
                        value={String(level.id)}
                        onChange={(id) => setLevelId(Number(id))}
                        options={EAR_LEVELS.map(({ id, name }) => {
                            const stars = starsFor(saved.best[id] ?? 0);
                            return {
                                id: String(id),
                                label: `${id}. ${name}`,
                                hint: '★'.repeat(stars) + '☆'.repeat(3 - stars),
                            };
                        })}
                    />
                    <EarBuilder
                        key={level.id}
                        level={level}
                        onRoundDone={roundDone}
                        onNextLevel={hasNext ? () => setLevelId(level.id + 1) : undefined}
                    />
                </>
            )}
        </div>
    );
}

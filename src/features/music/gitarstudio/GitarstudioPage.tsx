import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Choices } from '../../../components/ui/Choices';
import { PageTitle } from '../../../components/ui/Headings';
import { Tabs } from '../../../components/ui/Tabs';
import { useProgressStore } from '../../progress/useProgressStore';
import { preparePiano } from '../components/EarTrainer/logic/sounds';
import { FindTone } from './FindTone';
import { Jam } from './Jam';
import { Landing } from './Landing';
import { FIND_LENGTH, FIND_LEVELS, findStars, LAND_LEVELS, landStars } from './levels';
import { loadSaved, store } from './storage';

const TABS = [
    { id: 'solo', label: 'Spill solo', to: '?ov=solo' },
    { id: 'finn', label: 'Finn tonen', to: '?ov=finn' },
    { id: 'land', label: 'Land på grunntonen', to: '?ov=land' },
];

export default function GitarstudioPage() {
    const [params] = useSearchParams();
    const tab = TABS.find(({ id }) => id === params.get('ov'))?.id ?? 'solo';
    const [saved, setSaved] = useState(loadSaved);
    const [levels, setLevels] = useState<Record<string, number>>({ finn: 1, land: 1 });
    useEffect(() => store(saved), [saved]);
    useEffect(() => void preparePiano(), []);

    const finding = tab === 'finn';
    const all = finding ? FIND_LEVELS : LAND_LEVELS;
    const starsFor = finding ? findStars : landStars;
    const levelId = levels[tab] ?? 1;
    const setLevel = (id: number) => setLevels((old) => ({ ...old, [tab]: id }));

    const roundDone = (total: number) => (correct: number) => {
        const slot = tab + levelId;
        setSaved((old) => ({
            ...old,
            best: { ...old.best, [slot]: Math.max(old.best[slot] ?? 0, correct) },
        }));
        useProgressStore.getState().recordActivity({
            kind: 'practice-game',
            activityId: `musikk/gitarstudio/${slot}`,
            subjectId: 'musikk',
            title: 'Gitarstudio',
            score: correct / total,
        });
    };
    const shared = {
        left: saved.settings.left,
        onNextLevel: all.some(({ id }) => id === levelId + 1)
            ? () => setLevel(levelId + 1)
            : undefined,
    };
    const findLevel = FIND_LEVELS[levelId - 1];
    const landLevel = LAND_LEVELS[levelId - 1];

    return (
        <div
            className="mx-auto flex max-w-side flex-col gap-4 pb-10"
            // Etter et museklikk skal mellomrom styre bandet, ikke trykke på knappen en gang til.
            onClick={(e) => {
                if (e.detail > 0) (document.activeElement as HTMLElement | null)?.blur?.();
            }}
        >
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <PageTitle>Gitarstudio</PageTitle>
                <Tabs label="Velg hva du vil gjøre" items={TABS} active={tab} replace />
            </div>
            {tab === 'solo' ? (
                <Jam
                    settings={saved.settings}
                    onSettings={(change) =>
                        setSaved((old) => ({ ...old, settings: { ...old.settings, ...change } }))
                    }
                    mine={saved.mine}
                    onMine={(mine) => setSaved((old) => ({ ...old, mine }))}
                />
            ) : (
                <>
                    <Choices
                        label="Nivå"
                        value={String(levelId)}
                        onChange={(id) => setLevel(Number(id))}
                        options={all.map(({ id, name }) => {
                            const stars = starsFor(saved.best[tab + id] ?? 0);
                            return {
                                id: String(id),
                                label: `${id}. ${name}`,
                                hint: '★'.repeat(stars) + '☆'.repeat(3 - stars),
                            };
                        })}
                    />
                    {finding ? (
                        <FindTone
                            key={levelId}
                            level={findLevel}
                            onRoundDone={roundDone(FIND_LENGTH)}
                            {...shared}
                        />
                    ) : (
                        <Landing
                            key={levelId}
                            level={landLevel}
                            onRoundDone={roundDone(landLevel.chords.length)}
                            {...shared}
                        />
                    )}
                </>
            )}
            <p className="text-under text-dempet">
                Pianolyd: Salamander Grand Piano av Alexander Holm, CC BY 3.0.
            </p>
        </div>
    );
}

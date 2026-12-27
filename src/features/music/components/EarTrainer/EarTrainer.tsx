import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Choices } from '../../../../components/ui/Choices';
import { PageTitle } from '../../../../components/ui/Headings';
import { Tabs } from '../../../../components/ui/Tabs';
import { useProgressStore } from '../../../progress/useProgressStore';
import { Exercise, type RoundAnswer } from './Exercise';
import { MODES, optionOf, ROUND_LENGTH, starsFor } from './logic/exercises';
import { answerKey, levelKey, loadSaved, store } from './logic/storage';

const TABS = [
    { id: 'interval', label: 'Toner', to: '?ov=toner' },
    { id: 'chord', label: 'Akkorder', to: '?ov=akkorder' },
    { id: 'rhythm', label: 'Takt', to: '?ov=takt' },
];

/** Vis treffene for et svar først når det er nok forsøk til å si noe. */
const ENOUGH_TRIES = 5;

export function EarTrainer() {
    const [params] = useSearchParams();
    const tab = TABS.find(({ to }) => to === `?ov=${params.get('ov')}`) ?? TABS[0];
    const mode = MODES.find(({ id }) => id === tab.id) ?? MODES[0];
    const [levels, setLevels] = useState<Record<string, number>>({});
    const [saved, setSaved] = useState(loadSaved);
    useEffect(() => store(saved), [saved]);

    const level = mode.levels.find(({ id }) => id === levels[mode.id]) ?? mode.levels[0];
    const nextLevel = mode.levels.find(({ id }) => id === level.id + 1);
    const goTo = (id: number) => setLevels((all) => ({ ...all, [mode.id]: id }));

    const saveAnswer = ({ option, correct }: RoundAnswer) => {
        const key = answerKey(mode.id, option);
        setSaved((all) => {
            const old = all.answers[key] ?? { correct: 0, total: 0 };
            const entry = { correct: old.correct + (correct ? 1 : 0), total: old.total + 1 };
            return { ...all, answers: { ...all.answers, [key]: entry } };
        });
    };

    const saveRound = (correct: number) => {
        const key = levelKey(mode.id, level.id);
        setSaved((all) => ({
            ...all,
            best: { ...all.best, [key]: Math.max(all.best[key] ?? 0, correct) },
        }));
        useProgressStore.getState().recordActivity({
            kind: 'practice-game',
            activityId: `musikk/gehor/${mode.id}/niv${level.id}`,
            subjectId: 'musikk',
            title: 'Gehørtrening',
            score: correct / ROUND_LENGTH,
        });
    };

    const hardest = mode.options
        .map(({ id }) => ({ id, ...saved.answers[answerKey(mode.id, id)] }))
        .filter(({ total }) => total >= ENOUGH_TRIES)
        .map(({ id, correct, total }) => ({ id, correct, total, share: correct / total }))
        .sort((a, b) => a.share - b.share)[0];

    return (
        <div
            className="mx-auto flex max-w-side flex-col gap-5 pb-10"
            onClick={(e) => {
                // En knapp som er klikket med mus, beholder fokus og ville tatt neste mellomrom.
                if (e.detail > 0 && document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                }
            }}
        >
            <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
                <PageTitle>Gehørtrening</PageTitle>
                <Tabs label="Øvelser" items={TABS} active={mode.id} replace />
            </header>

            <Choices
                label="Nivå"
                value={String(level.id)}
                onChange={(id) => goTo(Number(id))}
                options={mode.levels.map(({ id, name }) => {
                    const stars = starsFor(saved.best[levelKey(mode.id, id)] ?? 0);
                    return {
                        id: String(id),
                        label: `${id}. ${name}`,
                        hint: '★'.repeat(stars) + '☆'.repeat(3 - stars),
                    };
                })}
            />

            <Exercise
                key={`${mode.id}-${level.id}`}
                mode={mode}
                level={level}
                onAnswer={saveAnswer}
                onRoundDone={saveRound}
                onNextLevel={nextLevel && (() => goTo(nextLevel.id))}
            />

            <p className="text-under text-dempet">
                {hardest && hardest.share < 0.9 && (
                    <>
                        Vanskeligst for deg: {optionOf(mode, hardest.id).name.toLowerCase()} (
                        {hardest.correct} av {hardest.total} riktige).{' '}
                    </>
                )}
                Pianolyd: Salamander Grand Piano av Alexander Holm, CC BY 3.0.
            </p>
        </div>
    );
}

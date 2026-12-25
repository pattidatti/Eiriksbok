import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Button } from '../components/ui/Button';
import { Choices } from '../components/ui/Choices';
import { ToolPage } from '../components/ui/ToolPage';
import type {
    ViewState,
    Level,
    ApplyLevel,
    WorkshopMode,
} from '../data/virkemiddelverkstedet/types';
import { getDevice } from '../data/virkemiddelverkstedet/devices';
import { getExerciseCountForDevice } from '../data/virkemiddelverkstedet/exercises';
import { getApplyExerciseCountForDevice } from '../data/virkemiddelverkstedet/exercises/apply';
import { useVirkemiddelStore } from '../stores/useVirkemiddelStore';
import { DeviceGrid } from '../components/virkemiddelverkstedet/DeviceGrid';
import { TheoryCard } from '../components/virkemiddelverkstedet/TheoryCard';
import { LevelSelector } from '../components/virkemiddelverkstedet/LevelSelector';
import { ExerciseRunner } from '../components/virkemiddelverkstedet/ExerciseRunner';
import { CompletionScreen } from '../components/virkemiddelverkstedet/CompletionScreen';
import { MasteryScreen } from '../components/virkemiddelverkstedet/MasteryScreen';

export const VirkemiddelverkstedetPage = () => {
    const [viewState, setViewState] = useState<ViewState>({ view: 'grid' });
    const [mode, setMode] = useState<WorkshopMode>('analyser');
    const { getDeviceProgress, getApplyDeviceProgress, resetAll, totalPoints, applyTotalPoints } =
        useVirkemiddelStore();

    const getProgress = (deviceId: string) =>
        mode === 'analyser' ? getDeviceProgress(deviceId) : getApplyDeviceProgress(deviceId);

    const getTotal = (deviceId: string) =>
        mode === 'analyser'
            ? getExerciseCountForDevice(deviceId)
            : getApplyExerciseCountForDevice(deviceId);

    const handleSelectDevice = (deviceId: string) => {
        setViewState({ view: 'theory', deviceId });
    };

    const handleModeChange = (newMode: WorkshopMode) => {
        setMode(newMode);
        setViewState({ view: 'grid' });
    };

    const maxLevel = mode === 'analyser' ? 10 : 3;

    const renderView = () => {
        switch (viewState.view) {
            case 'theory': {
                const device = getDevice(viewState.deviceId);
                if (!device) return null;
                return (
                    <TheoryCard
                        key={`theory-${viewState.deviceId}-${mode}`}
                        device={device}
                        mode={mode}
                        onStart={() =>
                            setViewState({ view: 'levels', deviceId: viewState.deviceId })
                        }
                        onBack={() => setViewState({ view: 'grid' })}
                    />
                );
            }

            case 'levels': {
                const device = getDevice(viewState.deviceId);
                if (!device) return null;
                return (
                    <LevelSelector
                        key={`levels-${viewState.deviceId}-${mode}`}
                        device={device}
                        mode={mode}
                        progress={getProgress(viewState.deviceId)}
                        onSelectLevel={(level) =>
                            setViewState({
                                view: 'exercise',
                                deviceId: viewState.deviceId,
                                level,
                            })
                        }
                        onBack={() =>
                            setViewState({ view: 'theory', deviceId: viewState.deviceId })
                        }
                    />
                );
            }

            case 'exercise':
                return (
                    <ExerciseRunner
                        key={`exercise-${viewState.deviceId}-${viewState.level}-${mode}`}
                        deviceId={viewState.deviceId}
                        level={viewState.level}
                        mode={mode}
                        onComplete={(score) => {
                            const totalAll = getTotal(viewState.deviceId);
                            const progress = getProgress(viewState.deviceId);
                            const completedAll = progress.completedExercises.length;

                            if (completedAll >= totalAll && totalAll > 0) {
                                setViewState({
                                    view: 'mastery',
                                    deviceId: viewState.deviceId,
                                });
                            } else {
                                setViewState({
                                    view: 'completion',
                                    deviceId: viewState.deviceId,
                                    level: viewState.level,
                                    score,
                                });
                            }
                        }}
                        onBack={() =>
                            setViewState({ view: 'levels', deviceId: viewState.deviceId })
                        }
                    />
                );

            case 'completion': {
                const device = getDevice(viewState.deviceId);
                if (!device) return null;
                const nextLevel =
                    viewState.level < maxLevel
                        ? ((viewState.level + 1) as Level | ApplyLevel)
                        : null;
                return (
                    <CompletionScreen
                        key={`completion-${viewState.deviceId}-${viewState.level}-${mode}`}
                        device={device}
                        level={viewState.level}
                        score={viewState.score}
                        mode={mode}
                        onNextLevel={() => {
                            if (nextLevel) {
                                setViewState({
                                    view: 'exercise',
                                    deviceId: viewState.deviceId,
                                    level: nextLevel,
                                });
                            }
                        }}
                        onRetry={() =>
                            setViewState({
                                view: 'exercise',
                                deviceId: viewState.deviceId,
                                level: viewState.level,
                            })
                        }
                        onBack={() => setViewState({ view: 'grid' })}
                    />
                );
            }

            case 'mastery': {
                const device = getDevice(viewState.deviceId);
                if (!device) return null;
                return (
                    <MasteryScreen
                        key={`mastery-${viewState.deviceId}-${mode}`}
                        device={device}
                        mode={mode}
                        onBack={() => setViewState({ view: 'grid' })}
                    />
                );
            }

            default:
                return null;
        }
    };

    if (viewState.view !== 'grid') {
        return (
            <div className="mx-auto max-w-5xl pt-4 pb-18">
                <h1 className="sr-only">Virkemiddelverkstedet</h1>
                <AnimatePresence mode="wait">{renderView()}</AnimatePresence>
            </div>
        );
    }

    const points = mode === 'analyser' ? totalPoints : applyTotalPoints;

    return (
        <ToolPage
            to="/oving/virkemidler"
            text="Lær knepene forfattere bruker. Kjenn dem igjen, og bruk dem selv."
        >
            <div className="flex flex-wrap items-end justify-between gap-5">
                <Choices
                    label="Hva vil du øve på?"
                    value={mode}
                    onChange={handleModeChange}
                    options={[
                        { id: 'analyser', label: 'Finne dem i en tekst' },
                        { id: 'bruk', label: 'Bruke dem selv' },
                    ]}
                />
                {points > 0 && (
                    <p className="flex items-center gap-4 text-dempet">
                        <span className="font-bold text-blekk">
                            {points.toLocaleString('nb-NO')} poeng
                        </span>
                        <Button
                            variant="rolig"
                            size="liten"
                            onClick={() => {
                                if (window.confirm('Vil du slette alt du har gjort her?')) {
                                    resetAll();
                                }
                            }}
                        >
                            Start på nytt
                        </Button>
                    </p>
                )}
            </div>
            <DeviceGrid mode={mode} onSelectDevice={handleSelectDevice} />
        </ToolPage>
    );
};

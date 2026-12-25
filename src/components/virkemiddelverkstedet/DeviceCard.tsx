import { Check } from 'lucide-react';
import { ProgressBar } from '../ui/Stats';
import type {
    LiteraryDevice,
    DeviceProgress,
    WorkshopMode,
} from '../../data/virkemiddelverkstedet/types';
import {
    getExerciseCountForDevice,
    hasExercises,
} from '../../data/virkemiddelverkstedet/exercises';
import {
    getApplyExerciseCountForDevice,
    hasApplyExercises,
} from '../../data/virkemiddelverkstedet/exercises/apply';

interface DeviceCardProps {
    device: LiteraryDevice;
    mode: WorkshopMode;
    progress: DeviceProgress;
    onClick: () => void;
}

export const DeviceCard = ({ device, mode, progress, onClick }: DeviceCardProps) => {
    const totalExercises =
        mode === 'analyser'
            ? getExerciseCountForDevice(device.id)
            : getApplyExerciseCountForDevice(device.id);
    const completedCount = progress.completedExercises.length;
    const isMastered = totalExercises > 0 && completedCount >= totalExercises;
    const isStarted = completedCount > 0;
    const available = mode === 'analyser' ? hasExercises(device.id) : hasApplyExercises(device.id);

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={!available}
            className="pressable focus-ring flex items-start gap-4 rounded-rad bg-band p-4 text-left text-blekk transition-colors enabled:hover:bg-valgt disabled:cursor-not-allowed disabled:opacity-55"
        >
            <span
                aria-hidden
                className="flex h-13 w-13 shrink-0 items-center justify-center rounded-mini bg-side text-2xl"
            >
                {device.emoji}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center gap-1.5 text-kort">
                    {device.name}
                    {isMastered && <Check aria-label="Fullført" className="h-5 w-5 shrink-0" />}
                </span>
                <span className="line-clamp-2 text-under text-dempet">
                    {device.shortDescription}
                </span>
                {!available && <span className="text-sm font-bold text-dempet">Kommer snart</span>}
                {isStarted && !isMastered && (
                    <span className="mt-1.5 block">
                        <ProgressBar
                            value={completedCount / totalExercises}
                            label={`${device.name}: ${completedCount} av ${totalExercises} oppgaver`}
                        />
                    </span>
                )}
            </span>
        </button>
    );
};

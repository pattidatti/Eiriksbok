import type { ReactNode } from 'react';
import { Minus, Play, Plus, Square } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { clampBpm } from './rhythms';

interface PlayBarProps {
    playing: boolean;
    onPlay: () => void;
    onStop: () => void;
    bpm: number;
    onBpm: (bpm: number) => void;
    children?: ReactNode;
}

const ROUND =
    'pressable focus-ring grid size-11 place-items-center rounded-full bg-side text-blekk hover:bg-valgt';

/** Spill, stopp og tempo under et rutenett. */
export function PlayBar({ playing, onPlay, onStop, bpm, onBpm, children }: PlayBarProps) {
    return (
        <div className="flex flex-wrap items-center gap-3">
            <Button
                variant="aksent"
                className="min-w-32"
                onClick={playing ? onStop : onPlay}
                icon={
                    playing ? (
                        <Square className="size-5 fill-current" />
                    ) : (
                        <Play className="size-5 fill-current" />
                    )
                }
            >
                {playing ? 'Stopp' : 'Spill'}
            </Button>
            {children}
            <div className="ml-auto flex items-center gap-2" role="group" aria-label="Tempo">
                <button
                    type="button"
                    className={ROUND}
                    aria-label="Saktere"
                    onClick={() => onBpm(clampBpm(bpm - 4))}
                >
                    <Minus className="size-5" />
                </button>
                <span className="w-14 text-center leading-tight font-extrabold text-blekk tabular-nums">
                    {bpm}
                    <span className="block text-sm font-medium text-dempet">tempo</span>
                </span>
                <button
                    type="button"
                    className={ROUND}
                    aria-label="Raskere"
                    onClick={() => onBpm(clampBpm(bpm + 4))}
                >
                    <Plus className="size-5" />
                </button>
            </div>
        </div>
    );
}

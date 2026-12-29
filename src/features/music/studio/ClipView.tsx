import { useMemo } from 'react';
import { soundingNotes, soundSeconds, TRACK_COLORS, type Clip, type Track } from './model';
import { Waveform } from './Waveform';

interface ClipViewProps {
    clip: Clip;
    track: Track;
    zoom: number;
    bpm: number;
    height: number;
}

/** Innholdet i et klipp på tidslinja: små toner eller en bølgeform. */
export function ClipView({ clip, track, zoom, bpm, height }: ClipViewProps) {
    const width = clip.len * zoom;
    const inner = height - 20;
    const path = useMemo(() => {
        if (clip.audio) return '';
        const notes = soundingNotes(clip);
        const pitches = notes.map((n) => n.pitch);
        const drums = track.kind === 'drums';
        const low = drums ? 0 : Math.min(...pitches) - 1;
        const span = drums ? 15 : Math.max(11, Math.max(...pitches) + 1 - low);
        return notes
            .map((n) => {
                const y = drums ? n.pitch / span : 1 - (n.pitch - low) / span;
                const w = drums ? 2.5 : Math.max(2, n.len * zoom - 1);
                return `M${(n.at * zoom).toFixed(1)} ${(2 + y * (inner - 6)).toFixed(1)}h${w.toFixed(1)}`;
            })
            .join('');
    }, [clip, track.kind, zoom, inner]);
    const rounds = Math.ceil(clip.len / clip.src - 1e-6) - 1;

    return (
        <div
            className={`relative h-full overflow-hidden rounded-md ${TRACK_COLORS[track.color]} ${clip.off ? 'opacity-40 grayscale' : ''}`}
        >
            <div className="truncate px-2 pt-0.5 text-[max(var(--minst,13px),0.8125rem)] leading-4 font-bold text-blekk">
                {clip.name}
            </div>
            {clip.audio ? (
                <div className="flex">
                    {Array.from({ length: Math.min(200, rounds + 1) }, (_, i) => {
                        const beats = Math.min(clip.src, clip.len - i * clip.src);
                        return (
                            <Waveform
                                key={i}
                                soundId={clip.audio!.id}
                                offset={clip.audio!.offset}
                                seconds={soundSeconds(clip.audio!, beats, bpm)}
                                width={beats * zoom}
                                height={inner}
                                gain={clip.gain}
                                reverse={clip.audio!.reverse}
                            />
                        );
                    })}
                </div>
            ) : (
                <svg width={width} height={inner} className="block text-blekk" aria-hidden>
                    <path d={path} stroke="currentColor" strokeWidth={2.5} opacity={0.8} />
                </svg>
            )}
            {rounds > 0 &&
                rounds < 200 &&
                Array.from({ length: rounds }, (_, i) => (
                    <span
                        key={i}
                        className="absolute top-0 h-full w-px bg-blekk/25"
                        style={{ left: (i + 1) * clip.src * zoom }}
                    />
                ))}
        </div>
    );
}

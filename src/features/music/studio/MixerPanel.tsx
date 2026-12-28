import { useEffect, useRef } from 'react';
import { level } from './engine';
import { mapTrack, percent, TRACK_COLORS, type Project } from './model';
import { Dial } from './parts';
import { edit, set, useStudio } from './store';
import { MuteSolo } from './TrackHeader';

const FALL = 0.86;
/** Grønt til vanlig, rødt når lyden er på vei til å sprekke. */
const TOO_LOUD = 0.93;

/** Viser hvor sterk lyden er. Tegnes utenom React, så den ikke koster noe på en treg maskin. */
function Meter({ trackId }: { trackId?: string }) {
    const bar = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let shown = 0;
        const timer = window.setInterval(() => {
            shown = Math.max(level(trackId), shown * FALL);
            if (!bar.current) return;
            bar.current.style.transform = `scaleY(${Math.min(1, Math.sqrt(shown))})`;
            bar.current.style.backgroundColor =
                shown > TOO_LOUD ? 'var(--color-korall)' : 'var(--color-aksent)';
        }, 50);
        return () => window.clearInterval(timer);
    }, [trackId]);
    return (
        <div className="h-full w-2.5 overflow-hidden rounded-full bg-linje">
            <div ref={bar} className="h-full origin-bottom" style={{ transform: 'scaleY(0)' }} />
        </div>
    );
}

interface FaderProps {
    label: string;
    value: number;
    onChange: (value: number) => void;
}

const Fader = ({ label, value, onChange }: FaderProps) => (
    <input
        type="range"
        aria-label={label}
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onDoubleClick={() => onChange(0.8)}
        className="h-full w-6 cursor-pointer accent-aksent"
        style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
    />
);

const side = (v: number) =>
    Math.abs(v) < 0.05 ? 'midt' : `${Math.round(Math.abs(v) * 100)} ${v < 0 ? 'V' : 'H'}`;

export function MixerPanel({ project }: { project: Project }) {
    const trackId = useStudio((s) => s.trackId);
    return (
        <div className="flex min-h-0 flex-1 gap-2 overflow-x-auto p-3">
            {project.tracks.map((track) => (
                <div
                    key={track.id}
                    onPointerDown={() => set({ trackId: track.id })}
                    className={`flex w-32 shrink-0 flex-col gap-2 rounded-rad p-2 ${track.id === trackId ? 'bg-valgt' : 'bg-band'}`}
                >
                    <span
                        className={`truncate rounded-lg px-2 py-0.5 text-center text-under font-bold text-blekk ${TRACK_COLORS[track.color]}`}
                    >
                        {track.name}
                    </span>
                    <div className="flex min-h-20 flex-1 justify-center gap-3">
                        <Fader
                            label={`Volum på ${track.name}`}
                            value={track.volume}
                            onChange={(volume) =>
                                edit(
                                    (p) => mapTrack(p, track.id, (t) => ({ ...t, volume })),
                                    `vol${track.id}`
                                )
                            }
                        />
                        <Meter trackId={track.id} />
                    </div>
                    <Dial
                        label="Side"
                        value={track.pan}
                        min={-1}
                        max={1}
                        rest={0}
                        show={side}
                        onChange={(pan) =>
                            edit(
                                (p) => mapTrack(p, track.id, (t) => ({ ...t, pan })),
                                `pan${track.id}`
                            )
                        }
                    />
                    <div className="flex justify-center gap-1">
                        <MuteSolo track={track} />
                    </div>
                </div>
            ))}
            <div className="ml-auto flex w-52 shrink-0 gap-4 rounded-rad bg-blekk p-3 text-white">
                <div className="flex gap-2">
                    <Fader
                        label="Volum på hele låta"
                        value={project.volume}
                        onChange={(volume) => edit((p) => ({ ...p, volume }), 'hoved')}
                    />
                    <Meter />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <span className="font-bold">Hele låta</span>
                    <div className="rounded-lg bg-side p-2">
                        <Dial
                            label="Swing"
                            value={project.swing}
                            min={0}
                            max={1}
                            rest={0}
                            show={percent}
                            onChange={(swing) => edit((p) => ({ ...p, swing }), 'swing')}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

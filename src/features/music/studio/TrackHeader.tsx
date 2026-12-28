import { ChevronDown, ChevronUp, Drum, Mic, Piano, Trash2 } from 'lucide-react';
import { deleteTrack, moveTrack } from './actions';
import { mapTrack, TRACK_COLORS, type Track } from './model';
import { edit, set } from './store';

const ICONS = { drums: Drum, synth: Piano, audio: Mic };

interface TrackHeaderProps {
    track: Track;
    selected: boolean;
}

export function MuteSolo({ track }: { track: Track }) {
    const flip = (what: 'mute' | 'solo') =>
        edit((p) => mapTrack(p, track.id, (t) => ({ ...t, [what]: !t[what] })));
    const style = 'pressable focus-ring h-6 rounded-md px-2 text-xs font-bold';
    return (
        <>
            <button
                type="button"
                aria-pressed={track.mute}
                title="Skru av lyden på sporet"
                onClick={() => flip('mute')}
                className={`${style} ${track.mute ? 'bg-korall text-blekk' : 'bg-pille text-blekk hover:bg-valgt'}`}
            >
                Demp
            </button>
            <button
                type="button"
                aria-pressed={track.solo}
                title="Hør bare dette sporet"
                onClick={() => flip('solo')}
                className={`${style} ${track.solo ? 'bg-gul text-blekk' : 'bg-pille text-blekk hover:bg-valgt'}`}
            >
                Solo
            </button>
        </>
    );
}

export function TrackHeader({ track, selected }: TrackHeaderProps) {
    const Icon = ICONS[track.kind];
    const small = 'focus-ring grid size-6 place-items-center rounded-md text-dempet hover:bg-pille';
    return (
        <div
            onPointerDown={() => set({ trackId: track.id })}
            className={`flex h-full flex-col justify-center gap-0.5 border-b border-linje px-2 ${selected ? 'bg-valgt' : 'bg-side'}`}
        >
            <div className="flex items-center gap-2">
                <span
                    className={`grid size-6 shrink-0 place-items-center rounded-md text-blekk ${TRACK_COLORS[track.color]}`}
                >
                    <Icon className="size-4" />
                </span>
                <input
                    aria-label="Navn på sporet"
                    value={track.name}
                    maxLength={40}
                    onChange={(e) => {
                        const name = e.target.value;
                        edit(
                            (p) => mapTrack(p, track.id, (t) => ({ ...t, name })),
                            `navn${track.id}`
                        );
                    }}
                    className="focus-ring min-w-0 flex-1 truncate rounded bg-transparent px-1 text-under font-bold text-blekk"
                />
                {selected && (
                    <button
                        type="button"
                        aria-label={`Slett sporet ${track.name}`}
                        title="Slett sporet"
                        onClick={() => deleteTrack(track.id)}
                        className={small}
                    >
                        <Trash2 className="size-4" />
                    </button>
                )}
            </div>
            <div className="flex items-center gap-1">
                <MuteSolo track={track} />
                <input
                    type="range"
                    aria-label={`Volum på ${track.name}`}
                    title="Volum"
                    min={0}
                    max={1}
                    step={0.01}
                    value={track.volume}
                    onChange={(e) => {
                        const volume = Number(e.target.value);
                        edit(
                            (p) => mapTrack(p, track.id, (t) => ({ ...t, volume })),
                            `vol${track.id}`
                        );
                    }}
                    className="h-5 min-w-0 flex-1 cursor-pointer accent-aksent"
                />
                {selected && (
                    <span className="flex">
                        <button
                            type="button"
                            aria-label="Flytt sporet opp"
                            title="Flytt sporet opp"
                            onClick={() => moveTrack(track.id, -1)}
                            className="focus-ring grid h-6 w-5 place-items-center rounded text-dempet hover:bg-pille"
                        >
                            <ChevronUp className="size-4" />
                        </button>
                        <button
                            type="button"
                            aria-label="Flytt sporet ned"
                            title="Flytt sporet ned"
                            onClick={() => moveTrack(track.id, 1)}
                            className="focus-ring grid h-6 w-5 place-items-center rounded text-dempet hover:bg-pille"
                        >
                            <ChevronDown className="size-4" />
                        </button>
                    </span>
                )}
            </div>
        </div>
    );
}

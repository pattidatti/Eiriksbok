import { Drum, Mic, Piano } from 'lucide-react';
import { findDevice } from './devices';
import { patchOf } from './engine';
import { trackMenu } from './menus';
import { Meter, MuteSolo } from './Mixer';
import { mapTrack, percent, TRACK_COLORS, type Track } from './model';
import { edit, set, useStudio } from './store';
import { fullName, SYNTH } from './synth';

const ICONS = { drums: Drum, synth: Piano, audio: Mic };

/** Alt på et spor som kan styres med en kurve. */
const curveChoices = (track: Track) => [
    { id: 'volum', name: 'Volum' },
    { id: 'side', name: 'Side' },
    ...(patchOf(track)
        ? SYNTH.params
              .filter((p) => !p.choices || p.id === 'fart')
              .map((p) => ({ id: `synth.${p.id}`, name: `Synth: ${fullName(p)}` }))
        : []),
    ...track.devices.flatMap((device) => {
        const spec = findDevice(device.type);
        return spec?.group === 'Lyd'
            ? spec.params.map((p) => ({
                  id: `${device.id}.${p.id}`,
                  name: `${spec.name}: ${p.name}`,
              }))
            : [];
    }),
];

export function TrackHeader({ track, selected }: { track: Track; selected: boolean }) {
    const Icon = ICONS[track.kind];
    const showCurves = useStudio((s) => s.showCurves);
    const curve = useStudio((s) => s.curveOf[track.id] ?? 'volum');
    return (
        <div
            onPointerDown={() => set({ trackId: track.id })}
            onContextMenu={(e) => trackMenu(e, track)}
            className={`flex h-full flex-col justify-center gap-1 border-b border-linje pr-2 ${selected ? 'bg-valgt' : 'bg-side'}`}
        >
            <button
                type="button"
                onDoubleClick={() => set({ panel: 'enheter' })}
                title="Dobbeltklikk for lyd og effekter. Høyreklikk for mer."
                className="flex min-w-0 items-center gap-2 text-left"
            >
                <span
                    className={`grid h-6 w-7 shrink-0 place-items-center rounded-r-md text-blekk ${TRACK_COLORS[track.color]}`}
                >
                    <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1 truncate text-under font-bold text-blekk">
                    {track.name}
                </span>
                <span className="w-10 shrink-0">
                    <Meter trackId={track.id} flat />
                </span>
            </button>
            <div className="flex items-center gap-1 pl-2">
                <MuteSolo track={track} />
                {showCurves ? (
                    <select
                        aria-label="Hva kurven styrer"
                        value={curve}
                        onChange={(e) =>
                            set((s) => ({ curveOf: { ...s.curveOf, [track.id]: e.target.value } }))
                        }
                        className="focus-ring h-6 min-w-0 flex-1 rounded-md border border-linje bg-side text-[13px] font-bold text-blekk"
                    >
                        {curveChoices(track).map(({ id, name }) => (
                            <option key={id} value={id}>
                                {track.curves[id] ? '● ' : ''}
                                {name}
                            </option>
                        ))}
                    </select>
                ) : (
                    <input
                        type="range"
                        aria-label={`Volum på ${track.name}`}
                        title={`Volum: ${percent(track.volume)}`}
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
                        className="h-5 min-w-0 flex-1 cursor-pointer accent-blekk"
                    />
                )}
            </div>
        </div>
    );
}

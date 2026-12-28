import { Drum, Mic, Piano } from 'lucide-react';
import { findDevice } from './devices';
import { patchOf, prismeOf } from './engine';
import { longName, PRISME } from './prisme/spec';
import { trackMenu } from './menus';
import { EffectButton, Meter, MuteSolo } from './Mixer';
import { mapTrack, percent, TRACK_COLORS, type Track } from './model';
import { useCompact } from './screen';
import { edit, set, showPanel, useStudio } from './store';
import { pressing, wasFinger } from './touch';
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
    ...(prismeOf(track)
        ? PRISME.params
              .filter((p) => !p.choices)
              .map((p) => ({
                  id: `prisme.${p.id}`,
                  name: `Prisme: ${longName(p.id, prismeOf(track)!.macros)}`,
              }))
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

interface TrackHeaderProps {
    track: Track;
    selected: boolean;
    /** Lave spor viser bare navnet og de viktigste knappene, på én linje. */
    low?: boolean;
}

export function TrackHeader({ track, selected, low }: TrackHeaderProps) {
    const Icon = ICONS[track.kind];
    const compact = useCompact();
    const showCurves = useStudio((s) => s.showCurves);
    const curve = useStudio((s) => s.curveOf[track.id] ?? 'volum');
    return (
        <div
            {...pressing(() => set({ trackId: track.id, ...(compact && { clipId: null }) }))}
            onContextMenu={(e) => trackMenu(e, track)}
            className={`flex h-full overflow-hidden ${low ? 'items-center' : 'flex-col justify-center'} gap-1 border-b border-linje ${compact ? 'pr-1' : 'pr-2'} ${selected ? 'bg-valgt' : 'bg-side'}`}
        >
            <button
                type="button"
                onClick={() => wasFinger() && selected && showPanel('enheter')}
                onDoubleClick={() => showPanel('enheter')}
                title="Dobbeltklikk for lyd og effekter. Høyreklikk for mer."
                className={`flex min-w-0 items-center text-left ${low ? 'flex-1' : ''} ${compact ? 'gap-1' : 'gap-2'}`}
            >
                <span
                    className={`grid h-6 shrink-0 ${compact ? 'w-6' : 'w-7'} place-items-center rounded-r-md text-blekk ${TRACK_COLORS[track.color]}`}
                >
                    <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1 truncate text-under font-bold text-blekk">
                    {track.name}
                </span>
                {!compact && !low && (
                    <span className="w-10 shrink-0">
                        <Meter trackId={track.id} flat />
                    </span>
                )}
            </button>
            <div className={`flex items-center gap-1 ${compact ? 'pl-1' : 'pl-2'}`}>
                {!(compact && showCurves) && <MuteSolo track={track} />}
                {showCurves ? (
                    <select
                        aria-label="Hva kurven styrer"
                        value={curve}
                        onChange={(e) =>
                            set((s) => ({ curveOf: { ...s.curveOf, [track.id]: e.target.value } }))
                        }
                        className="focus-ring h-6 min-w-0 flex-1 rounded-md pointer-coarse:h-9 border border-linje bg-side text-[max(13px,0.8125rem)] font-bold text-blekk"
                    >
                        {curveChoices(track).map(({ id, name }) => (
                            <option key={id} value={id}>
                                {track.curves[id] ? '● ' : ''}
                                {name}
                            </option>
                        ))}
                    </select>
                ) : compact || low ? null : (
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
                {!compact && !low && !showCurves && <EffectButton track={track} icon />}
            </div>
        </div>
    );
}

import { Copy, Power, Scissors, Trash2 } from 'lucide-react';
import { deactivate, duplicate, emptyClip, remove, split } from './actions';
import { AudioEditor } from './AudioEditor';
import { DrumEditor } from './DrumEditor';
import {
    BEATS_PER_BAR,
    findClip,
    mapClip,
    mapTrack,
    newId,
    placeClip,
    setSlot,
    soundingNotes,
    type Project,
} from './model';
import { Picker, SmallButton } from './parts';
import { PianoRoll } from './PianoRoll';
import { useCompact } from './screen';
import { edit, useStudio } from './store';

const LENGTHS = [1, 2, 4, 8, 16];

export function ClipPanel({ project }: { project: Project }) {
    const clipId = useStudio((s) => s.clipId);
    const trackId = useStudio((s) => s.trackId);
    const compact = useCompact();
    const found = findClip(project, clipId);

    if (!found) {
        const track = project.tracks.find(({ id }) => id === trackId);
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
                <p className="text-lg text-dempet">
                    {project.tracks.length === 0
                        ? 'Hent en beat fra biblioteket først.'
                        : 'Trykk på et klipp for å endre det.'}
                </p>
                {track && track.kind !== 'audio' && (
                    <SmallButton onClick={() => emptyClip(track.id)}>
                        Nytt tomt klipp på {track.name}
                    </SmallButton>
                )}
            </div>
        );
    }

    const { track, clip, scene } = found;
    const bars = clip.src / BEATS_PER_BAR;
    const setBars = (value: number) => {
        const src = value * BEATS_PER_BAR;
        const repeated = clip.len > clip.src + 1e-6;
        // Et lengre mønster fylles med gjentakelsene, så låta høres lik ut til eleven endrer noe.
        const notes =
            src > clip.src
                ? soundingNotes({ ...clip, len: Math.min(src, clip.len) }).map((n) => ({
                      ...n,
                      id: newId(),
                  }))
                : clip.notes;
        const next = { ...clip, src, notes, len: repeated ? Math.max(clip.len, src) : src };
        edit((p) =>
            mapTrack(p, track.id, (t) =>
                scene === null
                    ? { ...t, clips: placeClip(t.clips, next, p.bpm) }
                    : setSlot(t, scene, next)
            )
        );
    };
    const lengths = LENGTHS.includes(bars) ? LENGTHS : [...LENGTHS, bars].sort((a, b) => a - b);

    return (
        <div className={`flex min-h-0 flex-1 ${compact ? 'flex-col' : ''}`}>
            <div
                className={`flex shrink-0 ${compact ? 'items-center gap-2 overflow-x-auto border-b border-linje px-2 py-1' : 'w-40 flex-col gap-1.5 overflow-y-auto border-r border-linje p-3'}`}
            >
                <input
                    aria-label="Navn på klippet"
                    value={clip.name}
                    maxLength={40}
                    placeholder="Navn på klippet"
                    onChange={(e) => {
                        const name = e.target.value;
                        edit((p) => mapClip(p, clip.id, (c) => ({ ...c, name })), `navn${clip.id}`);
                    }}
                    className={`focus-ring h-9 shrink-0 rounded-lg border-2 border-linje px-2 text-under font-bold text-blekk pointer-coarse:h-11 ${compact ? 'w-32' : 'w-full'}`}
                />
                {!clip.audio && (
                    <Picker
                        label="Lengden på mønsteret"
                        value={String(bars)}
                        onChange={(v) => setBars(Number(v))}
                        options={lengths.map((n) => ({
                            id: String(n),
                            label:
                                n === 1
                                    ? '1 takt'
                                    : `${String(Math.round(n * 100) / 100).replace('.', ',')} takter`,
                        }))}
                    />
                )}
                <SmallButton onClick={duplicate} title="Ctrl + D">
                    <Copy className="size-4" /> Lag kopi
                </SmallButton>
                {scene === null && (
                    <SmallButton
                        onClick={split}
                        title="Del klippet ved den røde streken (Ctrl + E)"
                    >
                        <Scissors className="size-4" /> Del her
                    </SmallButton>
                )}
                <SmallButton on={clip.off} onClick={deactivate} title="0">
                    <Power className="size-4" /> {clip.off ? 'Skru på' : 'Skru av'}
                </SmallButton>
                <SmallButton onClick={remove} title="Delete">
                    <Trash2 className="size-4" /> {compact ? 'Slett klippet' : 'Slett'}
                </SmallButton>
            </div>
            {clip.audio ? (
                <AudioEditor key={clip.id} clip={clip} track={track} bpm={project.bpm} />
            ) : track.kind === 'drums' ? (
                <DrumEditor key={clip.id} clip={clip} track={track} />
            ) : (
                <PianoRoll key={clip.id} clip={clip} track={track} keyId={project.key} />
            )}
        </div>
    );
}

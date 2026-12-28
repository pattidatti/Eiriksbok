import { useEffect, useRef, useState } from 'react';
import { Play, Plus, Square } from 'lucide-react';
import { findKey } from '../latverksted/theory';
import { addAudioFile, addLoop, stop } from './actions';
import { audition } from './engine';
import { chordNames, LOOPS, loopClip, loopTrack, PROGRESSIONS, type LoopGroup } from './loops';
import { TRACK_COLORS, type Project } from './model';
import { Picker, SmallButton } from './parts';

const GROUPS: LoopGroup[] = ['Trommer', 'Bass', 'Akkorder', 'Melodi'];

export function LoopPanel({ project }: { project: Project }) {
    const [group, setGroup] = useState<LoopGroup>('Trommer');
    const [progression, setProgression] = useState(PROGRESSIONS[0].id);
    const [playing, setPlaying] = useState<string | null>(null);
    const stopSample = useRef<(() => void) | null>(null);
    const file = useRef<HTMLInputElement>(null);
    const key = findKey(project.key);

    useEffect(() => () => stopSample.current?.(), []);

    const listen = (id: string) => {
        stopSample.current?.();
        if (playing === id) return;
        stop();
        const loop = LOOPS.find((l) => l.id === id)!;
        const clip = loopClip(loop, project.key, progression, 0, loop.kind === 'drums' ? 2 : 4);
        stopSample.current = audition(loopTrack(loop, 0), clip, project.bpm, () => {
            setPlaying((now) => (now === id ? null : now));
        });
        setPlaying(id);
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 flex-wrap items-center gap-2 px-3 py-2">
                {GROUPS.map((name) => (
                    <SmallButton key={name} on={group === name} onClick={() => setGroup(name)}>
                        {name}
                    </SmallButton>
                ))}
                <span className="ml-3 text-under font-bold text-blekk">Akkordrekke</span>
                <Picker
                    label="Akkordrekka løkkene følger"
                    value={progression}
                    onChange={(id) => {
                        stopSample.current?.();
                        setProgression(id);
                    }}
                    options={PROGRESSIONS.map(({ id, name }) => ({
                        id,
                        label: `${name}: ${chordNames(id, key).join(' ')}`,
                    }))}
                />
                <span className="ml-auto" />
                <SmallButton onClick={() => file.current?.click()}>Hent lydfil</SmallButton>
                <input
                    ref={file}
                    type="file"
                    accept="audio/*"
                    hidden
                    onChange={(e) => {
                        const chosen = e.target.files?.[0];
                        e.target.value = '';
                        if (chosen) void addAudioFile(chosen);
                    }}
                />
            </div>
            <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto px-3 pb-3 md:grid-cols-3 xl:grid-cols-4">
                {LOOPS.filter((loop) => loop.group === group).map((loop) => (
                    <li
                        key={loop.id}
                        draggable
                        onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', loop.id);
                            e.dataTransfer.setData('text/rekke', progression);
                            e.dataTransfer.effectAllowed = 'copy';
                        }}
                        className="flex cursor-grab items-center gap-3 rounded-rad bg-band p-2 hover:bg-pille"
                    >
                        <button
                            type="button"
                            onClick={() => listen(loop.id)}
                            aria-label={
                                playing === loop.id ? `Stopp ${loop.name}` : `Hør ${loop.name}`
                            }
                            className={`pressable focus-ring grid size-11 shrink-0 place-items-center rounded-full text-blekk ${TRACK_COLORS[GROUPS.indexOf(group)]}`}
                        >
                            {playing === loop.id ? (
                                <Square className="size-4 fill-current" />
                            ) : (
                                <Play className="size-5 fill-current" />
                            )}
                        </button>
                        <span className="min-w-0 flex-1 leading-tight">
                            <span className="block truncate font-bold text-blekk">{loop.name}</span>
                            <span className="block truncate text-under text-dempet">
                                {loop.text}
                            </span>
                        </span>
                        <button
                            type="button"
                            onClick={() => addLoop(loop, progression)}
                            aria-label={`Legg ${loop.name} inn i låta`}
                            title="Legg inn i låta"
                            className="pressable focus-ring grid size-11 shrink-0 place-items-center rounded-full bg-blekk text-white"
                        >
                            <Plus className="size-5" />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

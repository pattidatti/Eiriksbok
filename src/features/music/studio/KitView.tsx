import { useRef } from 'react';
import {
    ChevronLeft,
    ChevronRight,
    Dices,
    FolderOpen,
    Repeat,
    RotateCcw,
    Save,
} from 'lucide-react';
import { touch } from './actions';
import {
    nextKit,
    padFromFile,
    padName,
    padOf,
    padPlace,
    resetPad,
    saveKit,
    setPad,
    shufflePads,
} from './kits';
import { DRUM_PLACE } from './instruments';
import { percent, sideText, TRACK_COLORS, type Project, type Track } from './model';
import { Knob, SmallButton } from './parts';
import { useLayoutKind } from './screen';
import { hotSwap } from './shortcuts';
import { DRUMS, findKit, KITS } from './sounds';
import { set, useStudio } from './store';

const tone = (v: number) => (v === 0 ? '0' : `${v > 0 ? '+' : ''}${v}`);

/** Trommesettet på sporet. Trykk på en tromme for å høre den, og bytt den ut til høyre. */
export function KitView({ project, track, box }: { project: Project; track: Track; box: string }) {
    const drum = useStudio((s) => s.pad);
    const layout = useLayoutKind();
    const file = useRef<HTMLInputElement>(null);
    const pad = padOf(track, drum);
    const swapped = Boolean(track.pads?.[drum]);
    const own = new Map(
        project.tracks
            .flatMap((t) => [...t.clips, ...t.slots])
            .flatMap((c) => (c?.audio ? [[c.audio.id, c] as const] : []))
    );
    const source = pad.sample ? `lyd:${pad.sample.id}` : pad.kit;
    const choose = (id: string) => {
        if (!id.startsWith('lyd:')) return setPad(track, drum, { kit: id, sample: undefined });
        const clip = own.get(id.slice(4));
        if (!clip?.audio) return;
        const { id: sound, offset } = clip.audio;
        setPad(track, drum, { sample: { id: sound, offset, name: clip.name || 'Opptak' } });
    };
    const pick =
        'focus-ring h-8 min-w-0 flex-1 rounded-lg border-2 border-linje bg-side px-1 text-under font-bold text-blekk pointer-coarse:h-11';
    const arrow =
        'pressable focus-ring grid size-8 shrink-0 place-items-center rounded-full bg-pille text-blekk hover:bg-valgt pointer-coarse:size-11';
    const mobile = layout === 'mobil';
    const actions = [
        {
            name: 'Bland',
            title: 'Hver tromme fra et tilfeldig sett',
            Icon: Dices,
            run: () => shufflePads(track),
        },
        {
            name: 'Lagre',
            title: 'Lagre som eget sett, så du kan bruke det i andre låter',
            Icon: Save,
            run: () => saveKit(track),
        },
        { name: 'Bytt sett', title: 'Bytt hele settet (Q)', Icon: Repeat, run: hotSwap },
    ];

    return (
        <section aria-label="Trommesett" className={box}>
            <h3
                className={`flex h-8 items-center gap-2 px-3 text-under font-bold text-blekk pointer-coarse:h-11 ${TRACK_COLORS[track.color]}`}
            >
                <span className="min-w-0 flex-1 truncate">
                    {track.pads && !mobile
                        ? `${findKit(track.sound).name}, endret`
                        : findKit(track.sound).name}
                </span>
                {actions.map(({ name, title, Icon, run }) => (
                    <button
                        key={name}
                        type="button"
                        onClick={run}
                        title={title}
                        className="pressable focus-ring flex h-6 items-center gap-1 rounded-full bg-blekk px-2.5 text-[max(var(--minst,13px),0.8125rem)] font-bold whitespace-nowrap text-white pointer-coarse:h-9"
                    >
                        <Icon className="size-3.5" />
                        {name}
                    </button>
                ))}
            </h3>
            <div className={`flex gap-3 p-2 ${mobile ? 'flex-col' : ''}`}>
                <div className="grid grid-cols-4 gap-1">
                    {DRUMS.map((name, i) => (
                        <button
                            key={name}
                            type="button"
                            aria-pressed={i === drum}
                            title={`${name}${track.pads?.[i] ? ' (byttet)' : ''}`}
                            onPointerDown={() => {
                                set({ pad: i });
                                touch(track, i, 0.9);
                            }}
                            onKeyDown={(e) => {
                                if (e.key !== 'Enter') return;
                                set({ pad: i });
                                touch(track, i, 0.9);
                            }}
                            className={`pressable focus-ring h-8 overflow-hidden rounded-lg px-1 text-[max(var(--minst,13px),0.8125rem)] leading-tight font-bold pointer-coarse:h-12 ${mobile ? '' : 'w-24'} ${
                                i === drum
                                    ? 'bg-blekk text-white'
                                    : track.pads?.[i]
                                      ? 'bg-gul text-blekk'
                                      : 'bg-pille text-blekk hover:bg-valgt'
                            }`}
                        >
                            {padName(track, i).replace('tromme', '\u00ADtromme')}
                        </button>
                    ))}
                </div>
                <div className={`flex flex-col gap-2 ${mobile ? '' : 'w-102'}`}>
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            aria-label="Forrige sett"
                            title="Samme tromme fra forrige sett"
                            onClick={() => nextKit(track, drum, -1)}
                            className={arrow}
                        >
                            <ChevronLeft className="size-5" />
                        </button>
                        <select
                            aria-label={`Lyden til ${DRUMS[drum]} hentes fra`}
                            value={source}
                            onChange={(e) => choose(e.target.value)}
                            className={pick}
                        >
                            {pad.sample && !own.has(pad.sample.id) && (
                                <option value={source}>{pad.sample.name}</option>
                            )}
                            <optgroup label="Trommesett">
                                {KITS.map(({ id, name }) => (
                                    <option key={id} value={id}>
                                        {name}
                                    </option>
                                ))}
                            </optgroup>
                            {own.size > 0 && (
                                <optgroup label="Dine opptak">
                                    {[...own].map(([id, clip]) => (
                                        <option key={id} value={`lyd:${id}`}>
                                            {clip.name || 'Opptak'}
                                        </option>
                                    ))}
                                </optgroup>
                            )}
                        </select>
                        <button
                            type="button"
                            aria-label="Neste sett"
                            title="Samme tromme fra neste sett"
                            onClick={() => nextKit(track, drum, 1)}
                            className={arrow}
                        >
                            <ChevronRight className="size-5" />
                        </button>
                        {!pad.sample && (
                            <select
                                aria-label="Hvilken tromme"
                                value={pad.drum}
                                onChange={(e) =>
                                    setPad(track, drum, { drum: Number(e.target.value) })
                                }
                                className={pick}
                            >
                                {DRUMS.map((name, i) => (
                                    <option key={name} value={i}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                    <div className="flex flex-wrap items-start gap-1">
                        <Knob
                            label="Tone"
                            value={pad.tune}
                            min={-12}
                            max={12}
                            rest={0}
                            show={(v) => tone(Math.round(v))}
                            onChange={(v) => setPad(track, drum, { tune: Math.round(v) }, 'stem')}
                        />
                        <Knob
                            label="Volum"
                            value={pad.volume}
                            min={0}
                            max={1}
                            rest={0.8}
                            show={percent}
                            onChange={(volume) => setPad(track, drum, { volume }, 'styrke')}
                        />
                        <Knob
                            label="Lengde"
                            value={pad.length}
                            min={0}
                            max={1}
                            rest={1}
                            show={percent}
                            onChange={(length) => setPad(track, drum, { length }, 'lengde')}
                        />
                        <Knob
                            label="Side"
                            value={padPlace(pad)}
                            min={-1}
                            max={1}
                            rest={DRUM_PLACE[pad.drum]}
                            show={sideText}
                            onChange={(pan) => setPad(track, drum, { pan }, 'side')}
                        />
                        <div
                            className={`flex shrink-0 gap-1 ${mobile ? 'mt-1' : 'ml-auto flex-col items-stretch'}`}
                        >
                            <SmallButton
                                onClick={() => file.current?.click()}
                                title="Bruk en lydfil på denne trommen"
                            >
                                <FolderOpen className="size-4" />
                                Egen lyd
                            </SmallButton>
                            <SmallButton
                                disabled={!swapped}
                                onClick={() => resetPad(track, drum)}
                                title="Tilbake til trommen fra settet"
                            >
                                <RotateCcw className="size-4" />
                                Nullstill
                            </SmallButton>
                        </div>
                        <input
                            ref={file}
                            type="file"
                            accept="audio/*"
                            hidden
                            onChange={(e) => {
                                const chosen = e.target.files?.[0];
                                e.target.value = '';
                                if (chosen) void padFromFile(track, drum, chosen);
                            }}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}

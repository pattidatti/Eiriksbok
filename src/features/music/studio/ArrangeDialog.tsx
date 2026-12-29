import { useState, type PointerEvent } from 'react';
import { ChevronsRight, Copy, Lightbulb, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { arrangeSong } from './actions';
import {
    adviceFor,
    energyOf,
    FORMS,
    LENGTHS,
    partsFromForm,
    partsFromScenes,
    playsIn,
    songBars,
    WAYS,
    type Part,
    type Way,
} from './arrange';
import { Dialog } from './Dialogs';
import { BEATS_PER_BAR, newId, projectEnd, TRACK_COLORS, type Project } from './model';
import { Picker, SmallButton } from './parts';
import { set } from './store';
import { grab } from './touch';

const clock = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;

/** Bygger en hel låt av radene. Søylene viser hvor mye som skjer i hver del. */
export function ArrangeDialog({ project }: { project: Project }) {
    const [parts, setParts] = useState(() => partsFromScenes(project));
    const [form, setForm] = useState('');
    const [chosen, setChosen] = useState(0);
    const close = () => set({ sheet: null });
    const part = parts[Math.min(chosen, parts.length - 1)];
    const at = parts.indexOf(part);
    const advice = adviceFor(project, parts);
    const seconds = (songBars(parts) * BEATS_PER_BAR * 60) / project.bpm;

    const use = (id: string) => {
        const found = FORMS.find((f) => f.id === id);
        setForm(id);
        setParts(found ? partsFromForm(project, found) : partsFromScenes(project));
        setChosen(0);
    };
    const change = (next: Partial<Part>) =>
        setParts(parts.map((p, i) => (i === at ? { ...p, ...next } : p)));

    /** Dra en del dit den skal ligge. De andre flytter seg med en gang. */
    const lift = (event: PointerEvent, id: string) => {
        grab(event, {
            start: () => setChosen(parts.findIndex((p) => p.id === id)),
            move: (_, __, e) => {
                const over = document
                    .elementsFromPoint(e.clientX, e.clientY)
                    .find((el) => el instanceof HTMLElement && el.dataset.del);
                const goal = (over as HTMLElement | undefined)?.dataset.del;
                if (!goal || goal === id) return;
                setParts((all) => {
                    const from = all.findIndex((p) => p.id === id);
                    const to = all.findIndex((p) => p.id === goal);
                    const rest = all.filter((p) => p.id !== id);
                    const next = [...rest.slice(0, to), all[from], ...rest.slice(to)];
                    setChosen(to);
                    return next;
                });
            },
        });
    };

    return (
        <Dialog title="Lag låt" onClose={close} wide>
            <div className="flex flex-wrap items-center gap-2">
                {[{ id: '', name: 'Radene mine', text: 'Radene etter hverandre' }, ...FORMS].map(
                    ({ id, name, text }) => (
                        <SmallButton key={id} on={form === id} title={text} onClick={() => use(id)}>
                            {name}
                        </SmallButton>
                    )
                )}
                <span className="ml-auto text-under font-bold text-dempet tabular-nums">
                    {songBars(parts)} takter, {clock(seconds)}
                </span>
            </div>
            <div
                className="flex h-44 items-end gap-1 overflow-x-auto rounded-rad bg-band p-2"
                role="listbox"
                aria-label="Delene i låta"
            >
                {parts.map((p, i) => {
                    const energy = energyOf(project, p);
                    const here = playsIn(project, p);
                    return (
                        <div
                            key={p.id}
                            data-del={p.id}
                            data-hold
                            role="option"
                            tabIndex={0}
                            aria-selected={i === at}
                            aria-label={`${p.name}, ${p.bars} takter`}
                            onPointerDown={(e) => lift(e, p.id)}
                            onKeyDown={(e) => {
                                const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                                if (e.key === 'Enter' || e.key === ' ') setChosen(i);
                                else if (by && parts[i + by]) {
                                    setChosen(i + by);
                                    const next = e.currentTarget.parentElement!.children[i + by];
                                    (next as HTMLElement).focus();
                                } else return;
                                e.preventDefault();
                            }}
                            className={`focus-ring relative flex h-full shrink-0 cursor-grab flex-col justify-end rounded-lg select-none ${i === at ? 'bg-valgt outline-3 outline-aksent' : 'hover:bg-pille'}`}
                            style={{ flexGrow: p.bars, minWidth: '5.25rem' }}
                        >
                            <span className="absolute inset-x-0 top-1 truncate px-1.5 text-under font-bold">
                                {p.name}
                            </span>
                            <span className="absolute inset-x-0 top-6.5 truncate px-1.5 text-[max(var(--minst,13px),0.8125rem)] text-dempet">
                                {p.bars} takter
                            </span>
                            {/* Ett lag for hvert spor, så høyden viser hvor mye som skjer. */}
                            <span
                                className="flex flex-col-reverse gap-px overflow-hidden rounded-lg transition-[height] duration-300"
                                style={{ height: `${Math.max(5, energy * 62)}%` }}
                            >
                                {here.map((t) => (
                                    <span
                                        key={t.id}
                                        className={`min-h-0 flex-1 ${TRACK_COLORS[t.color]}`}
                                    />
                                ))}
                            </span>
                            {p.way && i < parts.length - 1 && (
                                <span
                                    title={WAYS.find((w) => w.id === p.way)?.name}
                                    className="absolute top-13 -right-3.5 z-10 grid size-6 place-items-center rounded-full bg-aksent text-white"
                                >
                                    <ChevronsRight className="size-4" />
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
            {advice ? (
                <div className="flex items-center gap-2.5 rounded-rad bg-gul px-3 py-2">
                    <Lightbulb className="size-5 shrink-0" aria-hidden />
                    <p className="min-w-0 flex-1 text-under leading-snug font-bold">
                        {advice.text}
                    </p>
                    <button
                        type="button"
                        onClick={() => setParts(advice.fix(parts))}
                        className="pressable focus-ring h-9 shrink-0 rounded-full bg-blekk px-4 text-under font-bold text-white pointer-coarse:h-11"
                    >
                        Fiks
                    </button>
                </div>
            ) : (
                parts.length > 2 && (
                    <p className="px-3 py-2 text-under font-bold text-dempet">
                        Formen er god: Den bygger seg opp, og delene er ulike.
                    </p>
                )
            )}
            {part && (
                <section
                    aria-label={`Valgt del: ${part.name}`}
                    className="flex flex-col gap-2.5 rounded-rad bg-band p-3"
                >
                    <div className="flex flex-wrap items-center gap-2">
                        <input
                            aria-label="Navn på delen"
                            value={part.name}
                            maxLength={30}
                            onChange={(e) => change({ name: e.target.value })}
                            className="focus-ring h-9 w-32 rounded-lg border-2 border-linje bg-side px-2.5 text-under font-bold pointer-coarse:h-11"
                        />
                        <Picker
                            label="Raden delen henter klippene fra"
                            value={String(part.scene)}
                            onChange={(v) => change({ scene: Number(v), out: [] })}
                            options={project.scenes.flatMap((name, i) =>
                                project.tracks.some((t) => t.slots[i])
                                    ? [{ id: String(i), label: `Rad: ${name || i + 1}` }]
                                    : []
                            )}
                        />
                        <Picker
                            label="Hvor lang delen er"
                            value={String(part.bars)}
                            onChange={(v) => change({ bars: Number(v) })}
                            options={[...new Set([...LENGTHS, part.bars])]
                                .sort((a, b) => a - b)
                                .map((n) => ({ id: String(n), label: `${n} takter` }))}
                        />
                        {at < parts.length - 1 && (
                            <Picker
                                label="Overgangen til neste del"
                                value={part.way}
                                onChange={(way) => change({ way: way as Way })}
                                options={WAYS.map(({ id, name }) => ({
                                    id,
                                    label: `Overgang: ${name}`,
                                }))}
                            />
                        )}
                        <span className="ml-auto" />
                        <SmallButton
                            onClick={() => {
                                setParts(
                                    parts.flatMap((p, i) =>
                                        i === at ? [p, { ...p, id: newId() }] : [p]
                                    )
                                );
                                setChosen(at + 1);
                            }}
                        >
                            <Copy className="size-4" /> Kopier
                        </SmallButton>
                        <SmallButton
                            disabled={parts.length < 2}
                            onClick={() => {
                                setParts(parts.filter((_, i) => i !== at));
                                setChosen(Math.max(0, at - 1));
                            }}
                        >
                            <Trash2 className="size-4" /> Fjern
                        </SmallButton>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {project.tracks
                            .filter((t) => t.slots[part.scene])
                            .map((t) => {
                                const on = !part.out.includes(t.id);
                                return (
                                    <button
                                        key={t.id}
                                        type="button"
                                        aria-pressed={on}
                                        title={on ? 'Ta ut av denne delen' : 'Ta med i denne delen'}
                                        onClick={() =>
                                            change({
                                                out: on
                                                    ? [...part.out, t.id]
                                                    : part.out.filter((id) => id !== t.id),
                                            })
                                        }
                                        className={`pressable focus-ring h-8 rounded-full border-2 px-3 text-under font-bold pointer-coarse:h-11 ${on ? `border-blekk ${TRACK_COLORS[t.color]}` : 'border-linje bg-side text-dempet line-through'}`}
                                    >
                                        {t.name}
                                    </button>
                                );
                            })}
                    </div>
                </section>
            )}
            <div className="flex flex-wrap items-center gap-3">
                <Button
                    variant="aksent"
                    disabled={parts.length === 0}
                    onClick={() => {
                        arrangeSong(parts);
                        close();
                    }}
                >
                    <Plus className="size-5" /> Legg på tidslinja
                </Button>
                {projectEnd(project) > 0 && (
                    <span className="text-under text-dempet">
                        Bytter ut det som ligger der nå. Du kan angre.
                    </span>
                )}
            </div>
        </Dialog>
    );
}

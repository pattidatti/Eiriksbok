import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { addDevices, devicesWith } from './actions';
import { DEVICES, newDevice, type Device } from './devices';
import { stopAudition, tryOn } from './engine';
import { CHAINS } from './loops';
import { MASTER, type Project } from './model';
import { useCompact } from './screen';
import { get, set, useStudio, type PickerState } from './store';

/* Effektvelgeren åpnes der effekten skal ligge: i mikseren, i kjeden eller på en effekt som skal byttes. */

interface Choice {
    id: string;
    name: string;
    text: string;
    make: () => Device[];
}
const EFFECTS: Choice[] = DEVICES.map(({ id, name, text }) => ({
    id,
    name,
    text,
    make: () => [newDevice(id)],
}));
const ALL = [...EFFECTS, ...CHAINS];
const NOTES = DEVICES.filter((d) => d.group === 'Toner').map((d) => d.id);

const KEY = 'studio-effekter';
const KEEP = 6;
function readRecent(): string[] {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
    } catch {
        return [];
    }
}
function remember(id: string): void {
    try {
        const all = [id, ...readRecent().filter((old) => old !== id)].slice(0, KEEP);
        localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
        // Uten lagring blir lista bare tom neste gang.
    }
}

/** Så lenge må eleven stå på en effekt før den høres. */
const TRY_AFTER_MS = 220;

export function EffectPicker({ project, at }: { project: Project; at: PickerState }) {
    const { owner, index, replace } = at;
    const compact = useCompact();
    const playing = useStudio((s) => s.mode === 'spiller');
    const box = useRef<HTMLDivElement>(null);
    const [words, setWords] = useState('');
    const [active, setActive] = useState(-1);
    const [place, setPlace] = useState({ left: at.x, top: at.y });
    const [recent] = useState(readRecent);
    const track = project.tracks.find(({ id }) => id === owner);
    const close = () => {
        stopAudition();
        set({ picker: null });
    };

    const groups = useMemo(() => {
        const fits = ({ id }: Choice) =>
            owner === MASTER
                ? !NOTES.includes(id) && id !== 'rom'
                : track?.kind === 'synth' || !NOTES.includes(id);
        const find = words.trim().toLowerCase();
        const hit = (c: Choice) =>
            fits(c) && (!find || `${c.name} ${c.text}`.toLowerCase().includes(find));
        const used = recent.flatMap((id) => ALL.find((c) => c.id === id) ?? []);
        // Treff i navnet er nesten alltid det eleven mener.
        const byName = (a: Choice, b: Choice) =>
            Number(b.name.toLowerCase().includes(find)) -
            Number(a.name.toLowerCase().includes(find));
        const first = EFFECTS.filter(hit);
        return [
            { name: 'Sist brukt', list: find ? [] : used.filter(fits) },
            { name: 'Effekter', list: find ? first.sort(byName) : first },
            { name: 'Ferdige kjeder', list: CHAINS.filter(hit) },
        ].filter(({ list }) => list.length > 0);
    }, [owner, track?.kind, words, recent]);
    const list = groups.flatMap((g) => g.list);

    useLayoutEffect(() => {
        const { width, height } = box.current!.getBoundingClientRect();
        setPlace({
            left: Math.max(6, Math.min(at.x, window.innerWidth - width - 8)),
            top: Math.max(6, Math.min(at.y, window.innerHeight - height - 8)),
        });
    }, [at.x, at.y]);
    useEffect(() => {
        const outside = (e: PointerEvent) => {
            if (box.current?.contains(e.target as Node)) return;
            stopAudition();
            set({ picker: null });
        };
        window.addEventListener('pointerdown', outside, true);
        return () => window.removeEventListener('pointerdown', outside, true);
    }, []);

    // Går låta, høres effekten på sporet før eleven har valgt den.
    const chosen = list[active];
    useEffect(() => {
        if (!chosen || !playing || owner === MASTER) return;
        const wait = window.setTimeout(() => {
            const devices = devicesWith(get().project!, owner, chosen.make(), { index, replace });
            if (typeof devices !== 'string') void tryOn(owner, { devices }, () => undefined);
        }, TRY_AFTER_MS);
        return () => window.clearTimeout(wait);
    }, [chosen, playing, owner, index, replace]);

    const use = (choice: Choice) => {
        remember(choice.id);
        close();
        addDevices(owner, choice.make(), { index, replace });
    };
    const step = (by: number) => {
        const next = (active + by + list.length) % list.length;
        setActive(next);
        box.current?.querySelectorAll('[data-effekt]')[next]?.scrollIntoView({ block: 'nearest' });
    };

    let row = -1;
    return (
        <>
            {compact && <div className="fixed inset-0 z-50 bg-blekk/40" />}
            <div
                ref={box}
                role="dialog"
                aria-label={replace ? 'Bytt effekt' : 'Legg til en effekt'}
                style={compact ? undefined : place}
                onKeyDown={(e) => {
                    e.stopPropagation();
                    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
                    if (by && list.length > 0) step(by);
                    else if (e.key === 'Escape' || e.key === 'Tab') close();
                    else if (e.key === 'Enter' && list.length > 0) use(list[Math.max(0, active)]);
                    else return;
                    e.preventDefault();
                }}
                className={`fixed z-50 flex flex-col bg-side ${compact ? 'inset-x-0 bottom-0 h-[75%] rounded-t-flate' : 'h-96 max-h-[80vh] w-80 rounded-rad border-2 border-linje shadow-lg'}`}
            >
                <label className="flex shrink-0 items-center gap-2 border-b border-linje px-3">
                    <Search className="size-4 text-dempet" aria-hidden />
                    <input
                        autoFocus={!compact}
                        aria-label="Søk etter en effekt"
                        placeholder={replace ? 'Bytt til ...' : 'Søk'}
                        value={words}
                        onChange={(e) => {
                            setWords(e.target.value);
                            setActive(e.target.value ? 0 : -1);
                        }}
                        className="h-11 min-w-0 flex-1 bg-transparent text-under text-blekk outline-none"
                    />
                </label>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-2">
                    {groups.map((group) => (
                        <section key={group.name}>
                            <h3 className="px-3 pt-2.5 pb-1 text-[max(var(--minst,13px),0.8125rem)] font-bold text-dempet">
                                {group.name}
                            </h3>
                            {group.list.map((choice) => {
                                row += 1;
                                const mine = row;
                                return (
                                    <button
                                        key={choice.id}
                                        type="button"
                                        data-effekt={choice.id}
                                        tabIndex={-1}
                                        // Bare når pekeren flyttes, ikke når lista flytter seg under den.
                                        onPointerMove={(e) =>
                                            e.pointerType === 'mouse' && setActive(mine)
                                        }
                                        onClick={() => use(choice)}
                                        className={`block w-full px-3 py-1.5 text-left pointer-coarse:py-2.5 ${mine === active ? 'bg-valgt' : ''}`}
                                    >
                                        <span className="block text-under font-bold text-blekk">
                                            {choice.name}
                                        </span>
                                        <span className="block text-[max(var(--minst,13px),0.8125rem)] leading-snug text-dempet">
                                            {choice.text}
                                        </span>
                                    </button>
                                );
                            })}
                        </section>
                    ))}
                    {list.length === 0 && (
                        <p className="px-3 py-6 text-under text-dempet">
                            Fant ingen effekt som heter det.
                        </p>
                    )}
                </div>
                {!compact && (
                    <p className="shrink-0 border-t border-linje px-3 py-1.5 text-[max(var(--minst,13px),0.8125rem)] text-dempet">
                        {owner === MASTER || !playing
                            ? 'Piltaster og Enter velger.'
                            : 'Hold pekeren på en effekt for å høre den i låta.'}
                    </p>
                )}
            </div>
        </>
    );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { findCommands, type Command } from './commands';
import type { Project } from './model';
import { set } from './store';

/* Ctrl + K: skriv hva du vil, og trykk Enter. */

const KEY = 'studio-funnet';
function readRecent(): string[] {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
    } catch {
        return [];
    }
}

export function Finder({ project }: { project: Project }) {
    const box = useRef<HTMLDialogElement>(null);
    const [text, setText] = useState('');
    const [active, setActive] = useState(0);
    const [recent] = useState(readRecent);
    const list = useMemo(() => findCommands(project, text, recent), [project, text, recent]);
    useEffect(() => box.current?.showModal(), []);
    const close = () => set({ sheet: null });

    const use = (command: Command) => {
        try {
            const all = [command.id, ...recent.filter((id) => id !== command.id)].slice(0, 5);
            localStorage.setItem(KEY, JSON.stringify(all));
        } catch {
            // Uten lagring blir lista bare tom neste gang.
        }
        close();
        command.run();
    };
    const step = (by: number) => {
        const next = (active + by + list.length) % list.length;
        setActive(next);
        box.current?.querySelectorAll('[data-funn]')[next]?.scrollIntoView({ block: 'nearest' });
    };
    const small = 'text-[max(var(--minst,13px),0.8125rem)]';
    return (
        <dialog
            ref={box}
            aria-label="Finn alt i Studio"
            onClose={close}
            onClick={(e) => e.target === box.current && close()}
            onKeyDown={(e) => {
                const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
                const again = (e.ctrlKey || e.metaKey) && e.code === 'KeyK';
                if (by && list.length > 0) step(by);
                else if (again) close();
                else if (e.key === 'Enter' && list[active]) use(list[active]);
                else return;
                e.preventDefault();
            }}
            className="mx-auto mt-[9vh] mb-auto w-[min(38rem,94vw)] overflow-hidden rounded-flate bg-side p-0 text-blekk shadow-lg transition-[opacity,translate] duration-150 backdrop:bg-blekk/40 starting:-translate-y-3 starting:opacity-0"
        >
            <label className="flex items-center gap-3 border-b border-linje px-5">
                <Search className="size-5 shrink-0 text-dempet" aria-hidden />
                <input
                    autoFocus
                    role="combobox"
                    aria-expanded
                    aria-controls="studio-funn"
                    aria-label="Hva vil du gjøre?"
                    placeholder="Hva vil du gjøre? Prøv: romklang, refreng eller 128"
                    value={text}
                    onChange={(e) => {
                        setText(e.target.value);
                        setActive(0);
                        box.current?.querySelector('#studio-funn')?.scrollTo(0, 0);
                    }}
                    className="h-15 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-dempet"
                />
            </label>
            <div
                id="studio-funn"
                role="listbox"
                aria-label="Treff"
                className="max-h-[min(27rem,56vh)] overflow-y-auto overscroll-contain px-2 pb-2"
            >
                {list.map((command, i) => (
                    <div key={command.id}>
                        {command.group !== list[i - 1]?.group && (
                            <h3 className={`px-3 pt-3 pb-1 font-bold text-dempet ${small}`}>
                                {command.group}
                            </h3>
                        )}
                        <button
                            type="button"
                            role="option"
                            aria-selected={i === active}
                            data-funn={command.id}
                            tabIndex={-1}
                            onPointerMove={(e) => e.pointerType === 'mouse' && setActive(i)}
                            onClick={() => use(command)}
                            className={`flex min-h-10 w-full items-center gap-4 rounded-xl px-3 py-1.5 text-left pointer-coarse:min-h-12 ${i === active ? 'bg-valgt' : ''}`}
                        >
                            <span className="shrink-0 font-bold">{command.name}</span>
                            <span className="min-w-0 flex-1 truncate text-under text-dempet">
                                {command.note}
                            </span>
                            {command.key && (
                                <kbd
                                    className={`shrink-0 rounded-md bg-pille pointer-coarse:hidden px-2 py-0.5 font-sans font-bold text-dempet ${small}`}
                                >
                                    {command.key}
                                </kbd>
                            )}
                        </button>
                    </div>
                ))}
                {list.length === 0 && (
                    <p className="px-3 py-8 text-center text-dempet">
                        Fant ingenting. Prøv et kortere ord.
                    </p>
                )}
            </div>
        </dialog>
    );
}

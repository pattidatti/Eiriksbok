import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TRACK_COLORS } from './model';
import { useBackCloses, useCompact } from './screen';
import { set, type MenuState } from './store';

/** Høyreklikk-menyen. På mobil kommer den opp nedenfra. Holder seg innenfor skjermen, og kan styres med piltaster. */
export function Menu({ x, y, items, colors }: MenuState) {
    const box = useRef<HTMLDivElement>(null);
    const [place, setPlace] = useState({ left: x, top: y });
    const sheet = useCompact();
    const close = () => set({ menu: null });
    useBackCloses(sheet, close);

    useLayoutEffect(() => {
        const { width, height } = box.current!.getBoundingClientRect();
        setPlace({
            left: Math.max(4, Math.min(x, window.innerWidth - width - 8)),
            top: Math.max(4, Math.min(y, window.innerHeight - height - 8)),
        });
        if (!sheet) box.current!.querySelector('button')?.focus();
    }, [x, y, sheet]);
    useEffect(() => {
        if (sheet) return;
        const outside = (e: PointerEvent) => {
            if (!box.current?.contains(e.target as Node)) close();
        };
        window.addEventListener('pointerdown', outside, true);
        return () => window.removeEventListener('pointerdown', outside, true);
    }, [sheet]);

    const list = (
        <div
            ref={box}
            role="menu"
            style={sheet ? undefined : place}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
                const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
                if (e.key === 'Escape' || e.key === 'Tab') close();
                if (!by) return;
                e.preventDefault();
                const all = [...box.current!.querySelectorAll('button:enabled')] as HTMLElement[];
                const at = all.indexOf(document.activeElement as HTMLElement);
                all[(at + by + all.length) % all.length]?.focus();
            }}
            className={
                sheet
                    ? 'fixed transition-transform duration-200 starting:translate-y-full inset-x-0 bottom-0 z-50 mx-auto max-h-[80%] max-w-xl overflow-y-auto overscroll-contain rounded-t-flate bg-side pt-3 pb-4'
                    : 'fixed z-50 min-w-60 rounded-rad border-2 border-linje bg-side py-1.5 shadow-lg'
            }
        >
            {items.map((item, i) =>
                item ? (
                    <button
                        key={i}
                        type="button"
                        role="menuitem"
                        disabled={item.disabled}
                        onClick={() => {
                            close();
                            item.run();
                        }}
                        className={`flex w-full items-center justify-between gap-6 text-left font-bold ${sheet ? 'h-12 px-6 text-base' : 'h-8 px-4 text-under'} text-blekk outline-none hover:bg-valgt focus-visible:bg-valgt disabled:opacity-40`}
                    >
                        {item.label}
                        {!sheet && (
                            <span className="text-[max(var(--minst,13px),0.8125rem)] font-normal text-dempet">
                                {item.keys}
                            </span>
                        )}
                    </button>
                ) : (
                    <hr key={i} className="my-1.5 border-linje" />
                )
            )}
            {colors && (
                <div
                    className={`flex pt-2 pb-1 ${sheet ? 'flex-wrap gap-3 px-6' : 'gap-1.5 px-4'}`}
                >
                    {TRACK_COLORS.map((color, i) => (
                        <button
                            key={color}
                            type="button"
                            aria-label={`Farge ${i + 1}`}
                            onClick={() => {
                                close();
                                colors(i);
                            }}
                            className={`pressable focus-ring rounded-full ${sheet ? 'size-11' : 'size-6'} ${color}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
    if (!sheet) return list;
    return (
        <>
            <div className="fixed inset-0 z-50 bg-blekk/40" onClick={close} />
            {list}
        </>
    );
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TRACK_COLORS } from './model';
import { set, type MenuState } from './store';

/** Høyreklikk-menyen. Holder seg innenfor skjermen, og kan styres med piltaster. */
export function Menu({ x, y, items, colors }: MenuState) {
    const box = useRef<HTMLDivElement>(null);
    const [place, setPlace] = useState({ left: x, top: y });
    const close = () => set({ menu: null });

    useLayoutEffect(() => {
        const { width, height } = box.current!.getBoundingClientRect();
        setPlace({
            left: Math.max(4, Math.min(x, window.innerWidth - width - 8)),
            top: Math.max(4, Math.min(y, window.innerHeight - height - 8)),
        });
        box.current!.querySelector('button')?.focus();
    }, [x, y]);
    useEffect(() => {
        const outside = (e: PointerEvent) => {
            if (!box.current?.contains(e.target as Node)) close();
        };
        window.addEventListener('pointerdown', outside, true);
        return () => window.removeEventListener('pointerdown', outside, true);
    }, []);

    return (
        <div
            ref={box}
            role="menu"
            style={place}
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
            className="fixed z-50 min-w-60 rounded-rad border-2 border-linje bg-side py-1.5 shadow-lg"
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
                        className="flex h-8 w-full items-center justify-between gap-6 px-4 text-left text-under font-bold text-blekk outline-none hover:bg-valgt focus-visible:bg-valgt disabled:opacity-40"
                    >
                        {item.label}
                        <span className="text-[13px] font-normal text-dempet">{item.keys}</span>
                    </button>
                ) : (
                    <hr key={i} className="my-1.5 border-linje" />
                )
            )}
            {colors && (
                <div className="flex gap-1.5 px-4 pt-2 pb-1">
                    {TRACK_COLORS.map((color, i) => (
                        <button
                            key={color}
                            type="button"
                            aria-label={`Farge ${i + 1}`}
                            onClick={() => {
                                close();
                                colors(i);
                            }}
                            className={`pressable focus-ring size-6 rounded-full ${color}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

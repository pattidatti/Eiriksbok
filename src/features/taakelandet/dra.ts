// Vinduene kan dras rundt i toppen, og husker hvor du la dem.

import { createContext, useLayoutEffect, useRef, type PointerEvent } from 'react';
import { hentPlasser, lagrePlasser, type Plass } from './lagring';
import { gruppen, type Gruppe, type Vinduslag } from './stand';

/** Hvilket vindu rammen står i. */
export const Vinduet = createContext<Vinduslag>('meny');

/** Disken og deg selv stiller seg på rad fra venstre. */
const PAA_RAD: Gruppe[] = ['sted', 'deg'];

/** Der et vindu dukker opp: sekken nede til høyre, kartet og menyen midt på. */
const start = (el: HTMLElement, gruppe: Gruppe, marg: number) => {
    const rom = el.parentElement!,
        bredde = rom.clientWidth - el.offsetWidth,
        hoyde = rom.clientHeight - el.offsetHeight - marg;
    // På berøring ligger spaken og knappene nederst. Der starter vinduene øverst.
    const beroring = matchMedia('(pointer: coarse)').matches;
    if (gruppe === 'sekk') return { x: bredde - 12, y: beroring ? 56 : hoyde - 12 };
    if (!PAA_RAD.includes(gruppe)) return { x: bredde / 2, y: hoyde / 2 };
    let x = 20;
    // Står det alt et vindu der, stiller dette seg til høyre for det.
    const andre = [...rom.parentElement!.querySelectorAll<HTMLElement>('.taake-vindu')]
        .filter((q) => q !== el && q.style.left && PAA_RAD.some((g) => q.classList.contains(g)))
        .sort((a, b) => a.offsetLeft - b.offsetLeft);
    for (const q of andre)
        if (x < q.offsetLeft + q.offsetWidth && x + el.offsetWidth > q.offsetLeft)
            x = q.offsetLeft + q.offsetWidth + 14;
    return { x, y: beroring ? 56 : 108 };
};

export const useDra = (id: Vinduslag) => {
    const gruppe = gruppen(id),
        boks = useRef<HTMLDivElement>(null),
        plass = useRef<Plass | null>(null),
        auto = useRef<number | null>(null),
        tak = useRef<{ id: number; dx: number; dy: number } | null>(null);
    /** Holder hele vinduet på skjermen, med portrettet over og fanene under. */
    const sett = (x: number, y: number) => {
        const el = boks.current!,
            rom = el.parentElement!,
            stil = getComputedStyle(el),
            marg = (parseFloat(stil.marginTop) || 0) + (parseFloat(stil.marginBottom) || 0),
            klem = (v: number, maks: number) => Math.max(6, Math.min(v, maks - 6));
        const p = {
            x: klem(x, rom.clientWidth - el.offsetWidth),
            y: klem(y, rom.clientHeight - el.offsetHeight - marg),
        };
        el.style.left = `${p.x}px`;
        el.style.top = `${p.y}px`;
        return p;
    };
    useLayoutEffect(() => {
        const el = boks.current!,
            rom = el.parentElement!;
        const legg = () => {
            const valgt = plass.current ?? hentPlasser()[gruppe];
            if (valgt) return void sett(valgt.x, valgt.y);
            const stil = getComputedStyle(el),
                p = start(
                    el,
                    gruppe,
                    (parseFloat(stil.marginTop) || 0) + (parseFloat(stil.marginBottom) || 0)
                );
            // Plassen på raden velges én gang, så vinduene ikke bytter plass mens du ser på.
            auto.current ??= p.x;
            sett(PAA_RAD.includes(gruppe) ? auto.current : p.x, p.y);
        };
        legg();
        // Vinduet vokser og krymper med innholdet, og skjermen kan bli vridd.
        const ro = new ResizeObserver(legg);
        ro.observe(el);
        ro.observe(rom);
        return () => ro.disconnect();
    }, [gruppe]);
    const slipp = (e: PointerEvent) => {
        if (tak.current?.id !== e.pointerId) return;
        tak.current = null;
        if (plass.current) lagrePlasser({ ...hentPlasser(), [gruppe]: plass.current });
    };
    return {
        boks,
        /** Legges på toppen av vinduet. */
        haandtak: {
            onPointerDown: (e: PointerEvent) => {
                if (e.button || (e.target as HTMLElement).closest('button, a, input')) return;
                const el = boks.current!;
                tak.current = {
                    id: e.pointerId,
                    dx: e.clientX - el.offsetLeft,
                    dy: e.clientY - el.offsetTop,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
            },
            onPointerMove: (e: PointerEvent) => {
                const t = tak.current;
                if (t?.id === e.pointerId) plass.current = sett(e.clientX - t.dx, e.clientY - t.dy);
            },
            onPointerUp: slipp,
            onPointerCancel: slipp,
        },
    };
};

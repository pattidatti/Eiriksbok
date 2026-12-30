// Vinduene kan dras rundt i tittelfeltet, og husker hvor du la dem.

import { useLayoutEffect, useRef, type PointerEvent } from 'react';
import { hentPlasser, lagrePlasser, type Plass } from './lagring';
import type { Vinduslag } from './stand';

/** Der et vindu dukker opp første gang: hvilken side, og hvor langt inn fra den (i em). */
type Start = { side: 'venstre' | 'midt' | 'hoyre'; inn?: number; ned?: number };
const START: Partial<Record<Vinduslag, Start>> = {
    sekk: { side: 'hoyre', ned: 5 },
    ferdigheter: { side: 'hoyre', inn: 21.5, ned: 5 },
    krukkebok: { side: 'hoyre', inn: 21.5, ned: 7 },
    kart: { side: 'midt' },
    kartrom: { side: 'midt' },
    meny: { side: 'midt' },
};
/** Alt annet er noe du står ved, og det legger seg til venstre så sekken får plass til høyre. */
const VED: Start = { side: 'venstre', inn: 1.2, ned: 9 };

export const useFlytt = (id: Vinduslag) => {
    const boks = useRef<HTMLDivElement>(null),
        plass = useRef<Plass | null>(null),
        tak = useRef<{ id: number; dx: number; dy: number } | null>(null);
    /** Holder hele vinduet på skjermen, også hodet til den som står bak disken. */
    const sett = (x: number, y: number) => {
        const el = boks.current!,
            rom = el.parentElement!,
            topp = parseFloat(getComputedStyle(el).marginTop) || 0,
            klem = (v: number, maks: number) => Math.max(0, Math.min(v, maks));
        const p = {
            x: klem(x, rom.clientWidth - el.offsetWidth),
            y: klem(y, rom.clientHeight - el.offsetHeight - topp),
        };
        el.style.left = `${p.x}px`;
        el.style.top = `${p.y}px`;
        return p;
    };
    useLayoutEffect(() => {
        const el = boks.current!,
            rom = el.parentElement!;
        const legg = () => {
            const valgt = plass.current ?? hentPlasser()[id];
            if (valgt) return void sett(valgt.x, valgt.y);
            const { side, inn = 0, ned } = START[id] ?? VED,
                em = parseFloat(getComputedStyle(el).fontSize),
                ledig = rom.clientWidth - el.offsetWidth;
            sett(
                side === 'midt'
                    ? ledig / 2
                    : side === 'venstre'
                      ? inn * em
                      : ledig - (inn + 1.2) * em,
                ned === undefined ? (rom.clientHeight - el.offsetHeight) / 2 : ned * em
            );
        };
        legg();
        // Vinduet vokser og krymper med innholdet, og skjermen kan bli vridd.
        const ro = new ResizeObserver(legg);
        ro.observe(el);
        ro.observe(rom);
        return () => ro.disconnect();
    }, [id]);
    const slipp = (e: PointerEvent) => {
        if (tak.current?.id !== e.pointerId) return;
        tak.current = null;
        if (plass.current) lagrePlasser({ ...hentPlasser(), [id]: plass.current });
    };
    return {
        boks,
        /** Legges på tittelfeltet. */
        haandtak: {
            onPointerDown: (e: PointerEvent) => {
                if (e.button || (e.target as HTMLElement).closest('button')) return;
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

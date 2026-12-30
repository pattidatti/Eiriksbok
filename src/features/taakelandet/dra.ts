// Vinduene kan dras rundt i toppen, og husker hvor du la dem.

import { createContext, useLayoutEffect, useRef, type PointerEvent } from 'react';
import { hentPlasser, lagrePlasser, type Plass } from './lagring';
import { gruppen, type Gruppe, type Vinduslag } from './stand';

/** Hvilket vindu rammen står i. */
export const Vinduet = createContext<Vinduslag>('meny');

/** Der en gruppe dukker opp første gang: hvor på skjermen, fra 0 (venstre, øverst) til 1. */
const START: Record<Gruppe, [number, number]> = {
    sekk: [0.99, 0.95],
    sted: [0.01, 0.95],
    kart: [0.5, 0.5],
    meny: [0.5, 0.5],
};

export const useDra = (id: Vinduslag) => {
    const gruppe = gruppen(id),
        boks = useRef<HTMLDivElement>(null),
        plass = useRef<Plass | null>(null),
        tak = useRef<{ id: number; dx: number; dy: number } | null>(null);
    /** Holder hele vinduet på skjermen, med fanene og hodet som stikker opp over det. */
    const sett = (x: number, y: number) => {
        const el = boks.current!,
            rom = el.parentElement!,
            topp = parseFloat(getComputedStyle(el).marginTop) || 0,
            klem = (v: number, maks: number) => Math.max(6, Math.min(v, maks - 6));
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
            const valgt = plass.current ?? hentPlasser()[gruppe];
            if (valgt) return void sett(valgt.x, valgt.y);
            const [x, y] = START[gruppe],
                topp = parseFloat(getComputedStyle(el).marginTop) || 0;
            sett(
                (rom.clientWidth - el.offsetWidth) * x,
                // På berøring ligger spaken og knappene nederst. Der starter arkene øverst.
                matchMedia('(pointer: coarse)').matches
                    ? 56
                    : (rom.clientHeight - el.offsetHeight - topp) * y
            );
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

// Vinduene kan dras rundt i toppen, og husker hvor du la dem. Noen kan også dras større i kanten.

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
    if (gruppe === 'sekk') return { x: bredde - 16, y: beroring ? 56 : hoyde - 16 };
    if (!PAA_RAD.includes(gruppe)) return { x: bredde / 2, y: hoyde / 2 };
    let x = 20;
    // Står det alt et vindu der, stiller dette seg til høyre for det.
    const andre = [...rom.parentElement!.querySelectorAll<HTMLElement>('.taake-vindu')]
        .filter((q) => q !== el && q.style.left && PAA_RAD.some((g) => q.classList.contains(g)))
        .sort((a, b) => a.offsetLeft - b.offsetLeft);
    for (const q of andre)
        if (x < q.offsetLeft + q.offsetWidth && x + el.offsetWidth > q.offsetLeft)
            x = q.offsetLeft + q.offsetWidth + 26;
    return { x, y: beroring ? 56 : 108 };
};

/** Kantene og hjørnene du kan dra i. Toppen er til å flytte med. */
export const KANTENE = ['v', 'h', 'n', 'nv', 'nh'] as const;
type Kant = (typeof KANTENE)[number];
/** Mindre enn dette er kartet ikke til å lese. */
const MINST = { b: 300, h: 240 };

export const useDra = (id: Vinduslag) => {
    const gruppe = gruppen(id),
        boks = useRef<HTMLDivElement>(null),
        plass = useRef<Plass | null>(null),
        auto = useRef<number | null>(null),
        tak = useRef<{ id: number; dx: number; dy: number } | null>(null),
        strekk = useRef<{ id: number; px: number; py: number; fra: Required<Plass> } | null>(null);
    const margen = (el: HTMLElement) => {
        const stil = getComputedStyle(el);
        return (parseFloat(stil.marginTop) || 0) + (parseFloat(stil.marginBottom) || 0);
    };
    /** Gir vinduet størrelsen eleven har valgt, men aldri større enn skjermen. */
    const strekkTil = (b: number, h: number) => {
        const el = boks.current!,
            rom = el.parentElement!,
            klem = (v: number, minst: number, maks: number) =>
                Math.min(Math.max(v, minst), maks - 12);
        el.style.width = `${klem(b, MINST.b, rom.clientWidth)}px`;
        el.style.height = `${klem(h, MINST.h, rom.clientHeight - margen(el))}px`;
        el.style.maxHeight = 'none';
    };
    /** Holder hele vinduet på skjermen, med portrettet over og fanene under. */
    const sett = (x: number, y: number) => {
        const el = boks.current!,
            rom = el.parentElement!,
            marg = margen(el),
            klem = (v: number, maks: number) => Math.max(10, Math.min(v, maks - 10));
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
            if (valgt?.b && valgt.h) strekkTil(valgt.b, valgt.h);
            else el.style.width = el.style.height = el.style.maxHeight = '';
            if (valgt) return void sett(valgt.x, valgt.y);
            const p = start(el, gruppe, margen(el));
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
        husk();
    };
    const husk = () => {
        if (plass.current) lagrePlasser({ ...hentPlasser(), [gruppe]: plass.current });
    };
    const slippKant = (e: PointerEvent) => {
        if (strekk.current?.id !== e.pointerId) return;
        strekk.current = null;
        husk();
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
                if (t?.id !== e.pointerId) return;
                const { b, h } = plass.current ?? hentPlasser()[gruppe] ?? {};
                plass.current = { ...sett(e.clientX - t.dx, e.clientY - t.dy), b, h };
            },
            onPointerUp: slipp,
            onPointerCancel: slipp,
        },
        /** Legges på en kant eller et hjørne. Den motsatte kanten står stille. */
        kanten: (kant: Kant) => ({
            onPointerDown: (e: PointerEvent) => {
                if (e.button || strekk.current) return;
                const el = boks.current!;
                strekk.current = {
                    id: e.pointerId,
                    px: e.clientX,
                    py: e.clientY,
                    fra: {
                        x: el.offsetLeft,
                        y: parseFloat(el.style.top),
                        b: el.offsetWidth,
                        h: el.offsetHeight,
                    },
                };
                e.currentTarget.setPointerCapture(e.pointerId);
            },
            onPointerMove: (e: PointerEvent) => {
                const t = strekk.current;
                if (t?.id !== e.pointerId) return;
                const el = boks.current!,
                    rom = el.parentElement!,
                    { x, y, b, h } = t.fra,
                    dx = e.clientX - t.px,
                    nyB = kant.includes('v')
                        ? Math.min(b - dx, x + b - 6)
                        : kant.includes('h')
                          ? Math.min(b + dx, rom.clientWidth - x - 6)
                          : b,
                    nyH = kant.includes('n')
                        ? Math.min(h + e.clientY - t.py, rom.clientHeight - margen(el) - y - 6)
                        : h;
                strekkTil(nyB, nyH);
                plass.current = {
                    ...sett(kant.includes('v') ? x + b - el.offsetWidth : x, y),
                    b: el.offsetWidth,
                    h: el.offsetHeight,
                };
            },
            onPointerUp: slippKant,
            onPointerCancel: slippKant,
        }),
    };
};

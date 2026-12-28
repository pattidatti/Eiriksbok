import { useEffect, useRef } from 'react';
import { create } from 'zustand';
import { prismeOf, watchPrisme } from '../engine';
import { mapTrack } from '../model';
import { edit } from '../store';
import type { Look } from './prisme';
import {
    LFO_SHAPES,
    MAX_LINKS,
    PARAMS,
    TABLE_NAMES,
    WARPS,
    type PrismePatch,
    type SourceId,
} from './spec';
import type { PrismeSound } from './presets';

/* Det synthvinduet husker, og de eneste funksjonene som endrer lyden. */

interface PrismeState {
    /** Sporet det store vinduet er åpent for. */
    open: string | null;
    /** Kurven eller pulsen som vises nederst. */
    tab: SourceId | 'e1';
    /** Kilden som er plukket opp. Da kobler knottene seg til den i stedet for å skru. */
    armed: SourceId | null;
    /** Knotten eleven er på, til hjelpelinja. */
    at: string | null;
}
export const usePrisme = create<PrismeState>(() => ({
    open: null,
    tab: 'l1',
    armed: null,
    at: null,
}));
export const setPrismeView = usePrisme.setState;

const change = (trackId: string, how: (old: PrismePatch) => PrismePatch, key = '') =>
    edit(
        (p) =>
            mapTrack(p, trackId, (t) => {
                const now = prismeOf(t);
                return now ? { ...t, prisme: how(now) } : t;
            }),
        key && `prisme${key}${trackId}`
    );

export const put = (trackId: string, id: string, v: number) =>
    change(trackId, (old) => ({ ...old, values: { ...old.values, [id]: v } }), id);
export const setShape = (trackId: string, n: number, points: number[], key = '') =>
    change(
        trackId,
        (old) => ({ ...old, shapes: old.shapes.map((s, i) => (i === n ? points : s)) }),
        key
    );
export const nameMacro = (trackId: string, n: number, name: string) =>
    change(trackId, (old) => ({
        ...old,
        macros: old.macros.map((m, i) => (i === n ? name.slice(0, 20) : m)),
    }));
export const load = (trackId: string, patch: PrismePatch | undefined) =>
    edit((p) => mapTrack(p, trackId, (t) => ({ ...t, prisme: patch })));

/** Kobler en kilde til en knott. Størrelse null fjerner koblingen. */
export const link = (trackId: string, from: SourceId, to: string, size: number | null) =>
    change(
        trackId,
        (old) => {
            const at = old.links.findIndex((l) => l.from === from && l.to === to);
            if (size === null) return { ...old, links: old.links.filter((_, i) => i !== at) };
            const fresh = { from, to, size: Math.min(1, Math.max(-1, size)) };
            if (at === -1) {
                return old.links.length >= MAX_LINKS
                    ? old
                    : { ...old, links: [...old.links, fresh] };
            }
            return { ...old, links: old.links.map((l, i) => (i === at ? fresh : l)) };
        },
        `${from}>${to}`
    );

/* --- Bevegelsene mens lyden spiller --------------------------------------------- */

let latest: Look | null = null;
const drawers = new Set<(look: Look) => void>();

/** Følger synthen på ett spor så lenge flaten er framme. */
export function useWatch(trackId: string): void {
    useEffect(() => {
        let frame = 0;
        const draw = () => {
            frame = 0;
            const look = latest;
            if (look) drawers.forEach((d) => d(look));
        };
        const stop = watchPrisme(trackId, (look) => {
            latest = look;
            frame ||= requestAnimationFrame(draw);
        });
        return () => {
            cancelAnimationFrame(frame);
            latest = null;
            stop();
        };
    }, [trackId]);
}

/** Kaller `draw` hver gang synthen forteller hvor alt er. */
export function useLook(draw: (look: Look) => void): void {
    const now = useRef(draw);
    useEffect(() => {
        now.current = draw;
    });
    useEffect(() => {
        const mine = (look: Look) => now.current(look);
        drawers.add(mine);
        return () => void drawers.delete(mine);
    }, []);
}

/* --- Tilfeldig lyd ----------------------------------------------------------------- */

const any = <T>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];
const between = (a: number, b: number) => a + Math.random() * (b - a);

/** En ny lyd av samme slag: skjelettet fra en ferdig lyd, med andre bølger og bevegelser. */
export function surprisePrisme(sounds: PrismeSound[], group: string): PrismePatch {
    const { patch } = any(sounds.filter((s) => s.group === group));
    const values = { ...patch.values };
    ['a', 'b'].forEach((x) => {
        if (values[`${x}_pa`] < 0.5) return;
        values[`${x}_bolge`] = Math.floor(Math.random() * TABLE_NAMES.length);
        values[`${x}_form`] = between(0.1, 0.8);
        if (Math.random() < 0.45) {
            // Ringmodulasjon passer sjelden til en vilkårlig bølge.
            values[`${x}_boytype`] = Math.floor(between(1, WARPS.length - 1));
            values[`${x}_boy`] = between(0.1, 0.5);
        }
    });
    values.f_apning = Math.min(0.95, Math.max(0.3, values.f_apning + between(-0.12, 0.12)));
    [1, 2].forEach((n) => (values[`l${n}_fart`] = any([4, 6, 7, 8, 9, 10, 11])));
    const moves = PARAMS.filter((p) => p.moves && /_(form|boy)$|f_apning/.test(p.id));
    const from = any(['l1', 'l2', 'e2'] as const);
    const to = any(moves).id;
    // Er de to alt koblet, får koblingen en ny styrke. Den skal ikke ligge der to ganger.
    const others = patch.links.filter((l) => l.from !== from || l.to !== to);
    return {
        ...patch,
        values,
        shapes: patch.shapes.map(() => any(LFO_SHAPES).points),
        links: [...others, { from, to, size: between(-0.5, 0.5) }],
    };
}

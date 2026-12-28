// Landskapet må dekke hele skjermen uansett form. Er skjermen nesten firkantet (åpen fold, nettbrett),
// males det høyere. Er den svært bred (telefon på siden), males det bredere.

import { useSyncExternalStore } from 'react';
import { UT } from './stiler/felles';

type Form = 'vanlig' | 'hoy' | 'bred';

const FORMER: Record<Form, typeof UT> = {
    vanlig: { ...UT },
    hoy: { ...UT, y: -520, h: 1680 },
    bred: { ...UT, x: -540, b: 2280 },
};
const spor = (s: string) =>
    typeof window === 'undefined' || !window.matchMedia ? null : window.matchMedia(s);
/** Samme grense som i feltherren.css. */
const hoy = spor('(max-aspect-ratio: 3/2)');
const bred = spor('(min-aspect-ratio: 2/1)');
/** Skiltet «Snu telefonen» står oppå spillet, så slaget må vente. */
const smal = spor('(orientation: portrait) and (max-width: 640px)');
export const maaSnus = () => !!smal?.matches;

const form = (): Form => (hoy?.matches ? 'hoy' : bred?.matches ? 'bred' : 'vanlig');
const maal = () => Object.assign(UT, FORMER[form()]);
maal();

const lyttere = new Set<() => void>();
// Eleven kan åpne folden midt i et slag.
for (const s of [hoy, bred])
    s?.addEventListener('change', () => {
        maal();
        lyttere.forEach((l) => l());
    });

export const useSkjermform = () =>
    useSyncExternalStore((l) => {
        lyttere.add(l);
        return () => lyttere.delete(l);
    }, form);

// Bestiller tingene i samlingen fra en egen tråd. Finnes ikke tråden, bygges de her, litt i hvert bilde.

import * as T from 'three';
import type { Stasbestilling, Staslevering } from './stasarbeider';
import { formnavn, harForm, leggInnForm, stasform, type Stasdel, type Utgave } from './stasdeler';

/** Så lenge venter vi på tråden før vi bygger selv, i millisekunder. */
const TAALMODIG = 4000;
let w: Worker | null | undefined,
    brukere = 0;
const bedt = new Map<string, number>();
const slutt = () => {
    w?.terminate();
    w = null;
};
const hjelper = () => {
    if (w !== undefined) return w;
    try {
        w = new Worker(new URL('./stasarbeider.ts', import.meta.url), { type: 'module' });
        w.onerror = slutt;
        w.onmessage = (e: MessageEvent<Staslevering>) => {
            const g = new T.BufferGeometry();
            for (const { navn, l, n } of e.data.geo)
                g.setAttribute(navn, new T.BufferAttribute(l, n));
            leggInnForm(e.data.navn, g);
        };
    } catch {
        w = null;
    }
    return w;
};
/** Ber tråden lage en form. Svarer med om den er på vei; ellers må den bygges her. */
export const bestill = (del: Stasdel, utgave: Utgave) => {
    if (harForm(del, utgave)) return true;
    const h = hjelper();
    if (!h) return false;
    const navn = formnavn(del, utgave),
        da = bedt.get(navn);
    if (da !== undefined) return performance.now() - da < TAALMODIG;
    bedt.set(navn, performance.now());
    h.postMessage({ del, utgave } satisfies Stasbestilling);
    return true;
};
/** Formen hvis den er klar, ellers null. Da er den bestilt. `naa` bygger den her uansett. */
export const formen = (del: Stasdel, utgave: Utgave, naa = false) =>
    harForm(del, utgave) || naa || !bestill(del, utgave) ? stasform(del, utgave) : null;
/** Tråden lever så lenge noen bruker den. Med `straks` startes den nå, så den er våken når det trengs. */
export const brukHjelp = (straks: boolean) => {
    brukere++;
    if (straks) hjelper();
    return () => {
        if (--brukere) return;
        slutt();
        w = undefined;
        bedt.clear();
    };
};

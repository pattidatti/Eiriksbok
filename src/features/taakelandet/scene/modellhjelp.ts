// Bestiller modeller fra en egen tråd. Finnes ikke tråden, lages de som før, der de trengs.

import * as T from 'three';
import type { Funnslag } from '../regler/funn';
import { leggInnDyr, type Dyreslag } from './dyremodeller';
import { harMal, leggInnMal } from './funnmodeller';
import type { Ridedyrid } from '../regler/ridedyr';
import type { Trinn } from '../regler/ting';
import type { Bestilling, Levering, Tall } from './modellarbeider';
import { leggInnRide, ridenavn } from './rideflokk';

const form = (l: Tall) => {
    const g = new T.BufferGeometry();
    for (const { navn, l: a, n } of l) g.setAttribute(navn, new T.BufferAttribute(a, n));
    return g;
};
/** Så lenge venter vi på en modell før vi lager den selv, i millisekunder. */
const TAALMODIG = 9000;

export class Modellhjelp {
    private w: Worker | null = null;
    private bedt = new Map<string, number>();
    private celle: number;
    constructor(celle: number) {
        this.celle = celle;
        try {
            const w = new Worker(new URL('./modellarbeider.ts', import.meta.url), {
                type: 'module',
            });
            w.onerror = () => this.dispose();
            w.onmessage = (e: MessageEvent<Levering>) => this.kom(e.data);
            this.w = w;
        } catch {
            this.w = null;
        }
    }
    private kom(q: Levering) {
        if ('dyr' in q) return leggInnDyr(q.dyr, q.enkel, form(q.geo));
        if ('ride' in q) {
            // Verden og boka vil ha hver sin. Den som ikke rakk å ta denne, får bestille en til.
            this.bedt.delete(ridenavn(q.ride, q.sal, q.fin));
            return leggInnRide(ridenavn(q.ride, q.sal, q.fin), form(q.geo));
        }
        if (harMal(q.funn)) return;
        const r = q.roter;
        leggInnMal(
            q.funn,
            {
                ...q.mal,
                skall: null,
                geo: form(q.geo),
                skallgeo: q.skall && form(q.skall),
                ...(r && {
                    roter: { geo: form(r.tall), plass: r.plass, akse: r.akse, fart: r.fart },
                }),
            },
            form(q.enkel)
        );
    }
    private send(navn: string, b: Bestilling) {
        if (!this.w) return false;
        const da = this.bedt.get(navn);
        if (da !== undefined) return performance.now() - da < TAALMODIG;
        this.bedt.set(navn, performance.now());
        this.w.postMessage(b);
        return true;
    }
    /** Er modellen på vei? Svarer nei hvis du må lage den selv. */
    funn(slag: Funnslag) {
        return this.send(slag, { funn: slag, celle: this.celle });
    }
    dyr(slag: Dyreslag, enkel: boolean) {
        return this.send(`${slag}${enkel ? '-' : '+'}`, { dyr: slag, enkel });
    }
    ride(ride: Ridedyrid, sal: Trinn | null, fin: number) {
        return this.send(ridenavn(ride, sal, fin), { ride, sal, fin });
    }
    dispose() {
        this.w?.terminate();
        this.w = null;
    }
}

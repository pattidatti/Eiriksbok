// Robotene i testene. De bygger med de samme funksjonene som skjermen bruker.

import type { Brett } from './brett';
import { brukt, endre, fest, heltOver, nesteId, rettOpp, rundBue } from './bygg';
import { dom } from './dom';
import { lagSim, steg, type Sim } from './sim';
import type { Del, Punkt } from './typer';

export interface Grep {
    fra: [number, number];
    til: [number, number];
    bue?: number;
    t: number;
}
export interface Plan {
    grep: Grep[];
    vegg?: number;
}

/** Fast «tilfeldighet», så bommen er lik hver gang. */
const slump = (froe: number) => () => {
    froe = (froe * 1103515245 + 12345) % 2147483648;
    return froe / 1073741824 - 1;
};

/** Bygger med de samme funksjonene som skjermen bruker. `bom` er hvor mange meter hånda bommer. */
export const bygg = (brett: Brett, plan: Plan, bom = 0, froe = 1): Del[] => {
    const r = slump(froe);
    const pek = ([x, y]: [number, number]): Punkt => ({ x: x + bom * r(), y: y + bom * r() });
    let deler = brett.start;
    if (plan.vegg) deler = endre(deler, { ...deler[0], t: plan.vegg }, true);
    for (const g of plan.grep) {
        const a = fest(pek(g.fra), brett, deler);
        const b = fest(pek(g.til), brett, deler);
        const rett = rettOpp({ id: nesteId(deler), a, b, bue: 0, t: g.t });
        const ny = brett.speil ? heltOver(rett) : rett;
        deler = endre(deler, { ...ny, bue: rundBue(ny, (g.bue ?? 0) + bom * r()) }, brett.speil);
    }
    return deler;
};

export const prov = (brett: Brett, deler: Del[]): Sim => {
    const s = lagSim({ ...brett, deler });
    while (!s.ferdig) steg(s);
    return s;
};

/** Skyver endene litt etter at de har festet seg, så flatene ikke lenger passer helt. */
const ristet = (deler: Del[], m: number, froe: number) => {
    const r = slump(froe);
    return deler.map((d) =>
        d.t0
            ? d
            : {
                  ...d,
                  a: { x: d.a.x + m * r(), y: d.a.y + (d.a.y > 0 ? m * r() : 0) },
                  b: { x: d.b.x + m * r(), y: d.b.y + (d.b.y > 0 ? m * r() : 0) },
              }
    );
};

export const spill = (brett: Brett, plan: Plan, bom = 0, froe = 1, rist = 0) => {
    const deler = ristet(bygg(brett, plan, bom, froe), rist, froe);
    const s = prov(brett, deler);
    const d = dom(s, brett);
    const stein = brukt(deler);
    return { ...d, stein, deler, s };
};

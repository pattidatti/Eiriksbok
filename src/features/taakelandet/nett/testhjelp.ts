// Det testene av tjeneren trenger: et lager i minnet, elever som husker alt de får vite, og ei klokke.

import type { Inn, Ut } from './pakker';
import { Tjener, type Lager, type Rad } from './tjener';

const minne = () => {
    const d = new Map<string, Rad>(),
        L: Lager & { d: typeof d; n: number } = {
            d,
            n: 0,
            spiller: (id) => d.get(`spiller${id}`)?.d ?? null,
            teiger: () => [...d.values()].filter((r) => r.tabell === 'teig'),
            verden: () => d.get('verden1')?.d ?? null,
            hall: () => d.get('hall1')?.d ?? null,
            skriv: (l) => {
                L.n += l.length;
                for (const r of l) d.set(r.tabell + r.id, JSON.parse(JSON.stringify(r)));
            },
        };
    return L;
};
/** En elev i testen: husker alt tjeneren sa. */
export const elev = (t: Tjener, id: number) => {
    const sagt: Ut[] = [];
    t.kom(id, (l) => sagt.push(...(JSON.parse(JSON.stringify(l)) as Ut[])));
    return {
        id,
        sagt,
        si: (...l: Inn[]) => t.inn(id, l),
        gaa: (x: number, z: number) => t.inn(id, [['p', x, z, 0, 0, 0]]),
        siste: <K extends Ut[0]>(k: K) =>
            sagt.filter((u) => u[0] === k).at(-1) as Extract<Ut, [K, ...unknown[]]> | undefined,
        alle: <K extends Ut[0]>(k: K) =>
            sagt.filter((u) => u[0] === k) as Extract<Ut, [K, ...unknown[]]>[],
    };
};
export const kjor = (t: Tjener, sek: number) => {
    for (let i = 0; i < sek * 8; i++) t.steg();
};
export const ny = () => {
    let tid = 1_800_000_000_000;
    const L = minne(),
        t = new Tjener(L, () => tid);
    return { L, t, fram: (ms: number) => (tid += ms), klokke: () => tid };
};

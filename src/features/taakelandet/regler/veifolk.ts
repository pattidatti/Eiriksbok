// Folk som har noe å gjøre langs veiene mellom byen og landsbyene: de som retter på veien, hogger ved og
// passer sauer. Hver av dem har et bål. Om natta er det bålene langs veien som viser hvor det er trygt.
// Hvor de er, er likt for alle.

import { biterRundt } from './biter';
import { funnRundt, opptatt } from './funn';
import { BYRADIUS, bakke, landsdel, linjene, vannflate, veiVed } from './kart';
import { lagTilfeldig, type Tilfeldig } from './tall';

export type Yrke = 'stein' | 'ved' | 'sauer' | 'hviler';
export type Veipost = {
    id: string;
    yrke: Yrke;
    x: number;
    z: number;
    /** Retningen inn mot veien. */
    r: number;
    fro: number;
};
/** Folk som gjør seg klare til Haugkallen, der eleven løper mellom byen, Solbakken og Dalgrotta. Se
 * hendelser/kongeveien.ts. */
export const KONGEVEIEN = {
    konge: { x: 304, z: -186, r: -1.07 },
    krukker: { x: 265, z: 80, r: -0.24 },
    leir: { x: 177, z: -101, r: -2.1 },
};
/** Meter mellom dem, fra og til. */
const LANGT: [number, number] = [120, 210];
let poster: Veipost[] | null = null;

const ledig = (x: number, z: number) => {
    const h = bakke(x, z);
    if (
        Math.hypot(x, z) < BYRADIUS + 42 ||
        landsdel(x, z) === 'hav' ||
        vannflate(x, z) > h - 0.4 ||
        opptatt(x, z, 2) ||
        // Nær et veikryss er det kanskje en annen vei som er nærmest. Der står ingen.
        veiVed(x, z).d < 4.6 ||
        funnRundt(x, z, 24).length ||
        biterRundt(x, z, 7).length
    )
        return false;
    for (let k = 0; k < 6; k++)
        if (Math.abs(bakke(x + Math.sin(k * 1.047) * 3, z + Math.cos(k * 1.047) * 3) - h) > 1)
            return false;
    return true;
};
const lag = (): Veipost[] => {
    const ut: Veipost[] = [];
    linjene().veier.forEach((l, v) => {
        const r: Tilfeldig = lagTilfeldig(9001 + v * 77);
        let igjen = 60 + r() * 60;
        for (let i = 0; i < l.x.length - 1; i++) {
            const dx = l.x[i + 1] - l.x[i],
                dz = l.z[i + 1] - l.z[i],
                d = Math.hypot(dx, dz) || 1;
            igjen -= d;
            if (igjen > 0) continue;
            const side = r() < 0.5 ? -1 : 1,
                q = r();
            for (const s of [side, -side]) {
                const x = l.x[i] - (dz / d) * s * 6.2,
                    z = l.z[i] + (dx / d) * s * 6.2;
                if (!ledig(x, z) || ut.some((p) => Math.hypot(p.x - x, p.z - z) < 90)) continue;
                const land = landsdel(x, z),
                    yrke: Yrke =
                        land === 'ild' || land === 'taake'
                            ? 'hviler'
                            : q < 0.32
                              ? 'stein'
                              : q < 0.58
                                ? 'ved'
                                : q < 0.8 && land !== 'fjell'
                                  ? 'sauer'
                                  : 'hviler';
                ut.push({
                    id: `v${v}:${i}`,
                    yrke,
                    x,
                    z,
                    r: Math.atan2((dz / d) * s, (-dx / d) * s),
                    fro: Math.floor(r() * 1e6),
                });
                igjen = LANGT[0] + r() * (LANGT[1] - LANGT[0]);
                break;
            }
        }
    });
    return ut;
};
/** Alle postene langs veiene. Regnes ut én gang. */
export const veiposter = () => (poster ??= lag());

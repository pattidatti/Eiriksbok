// Eleven tegner en strek, og hæren stiller seg opp langs den.

import { ENHETER } from './enheter';
import { avstand } from './terreng';
import type { Enhet, Punkt } from './typer';

export interface Plass extends Punkt {
    id: number;
    retning: number;
}

const BREDDE_PER = 56;
const MELLOM_RADER = 50;

export const lengdeAv = (punkter: Punkt[]) =>
    punkter.slice(1).reduce((sum, p, i) => sum + avstand(punkter[i], p), 0);

/** Punktet `d` inn på streken. */
const langs = (punkter: Punkt[], d: number): Punkt => {
    let igjen = Math.max(0, d);
    for (let i = 1; i < punkter.length; i++) {
        const [a, b] = [punkter[i - 1], punkter[i]];
        const l = avstand(a, b);
        if (igjen <= l || i === punkter.length - 1) {
            const t = l ? Math.min(1, igjen / l) : 0;
            return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        }
        igjen -= l;
    }
    return punkter[0];
};

/** Like langt mellom punktene, så skjelvinger i hånda ikke blir med. */
export const jevn = (punkter: Punkt[], mellom: number): Punkt[] => {
    const total = lengdeAv(punkter);
    const n = Math.max(1, Math.round(total / mellom));
    return Array.from({ length: n + 1 }, (_, i) => {
        const { x, y } = langs(punkter, (total * i) / n);
        return { x, y };
    });
};

/**
 * Fordeler avdelingene langs streken. Er den for kort til alle, blir det flere
 * rader, med bueskytterne bakerst. Alle vender mot `mot`.
 */
export const langsStrek = (punkter: Punkt[], enheter: Enhet[], mot: Punkt): Plass[] => {
    const total = lengdeAv(punkter);
    const [a, b] = [punkter[0], punkter[punkter.length - 1]];
    const midt = langs(punkter, total / 2);
    // Hvilken side av streken er fienden på? Likt for hele rekka, også i en bue.
    const kryss = (b.x - a.x) * (mot.y - midt.y) - (b.y - a.y) * (mot.x - midt.x);
    const side = kryss >= 0 ? 1 : -1;
    const perRad = Math.max(1, Math.min(enheter.length, Math.floor(total / BREDDE_PER) + 1));
    const fram = (e: Enhet) => (e.type === 'bue' ? 1 : 0);
    // De som allerede står nærmest den ene enden, går dit. Da krysser ikke veiene.
    const langsAksen = (e: Enhet) => e.x * (b.x - a.x) + e.y * (b.y - a.y);
    const iKo = [...enheter].sort((e, f) => fram(e) - fram(f));
    const ut: Plass[] = [];
    for (let i = 0; i < iKo.length; i += perRad) {
        const rad = iKo.slice(i, i + perRad).sort((e, f) => langsAksen(e) - langsAksen(f));
        const bak = (i / perRad) * MELLOM_RADER;
        rad.forEach((e, j) => {
            const d =
                rad.length === 1
                    ? total / 2
                    : rad.length < perRad
                      ? (total * (j + 0.5)) / rad.length
                      : (total * j) / (rad.length - 1);
            const p = langs(punkter, d);
            const [f, g] = [langs(punkter, d - 30), langs(punkter, d + 30)];
            const retning = Math.atan2(g.y - f.y, g.x - f.x) + (side * Math.PI) / 2;
            ut.push({
                id: e.id,
                x: p.x - Math.cos(retning) * bak,
                y: p.y - Math.sin(retning) * bak,
                retning,
            });
        });
    }
    return ut;
};

/** Går streken over noen av fiendens folk, angriper avdelingen dem den ellers ville stått oppå. */
export const fiendeVed = (p: Punkt, fiender: Enhet[]): Enhet | undefined =>
    fiender.filter((f) => avstand(p, f) < 48).sort((f, g) => avstand(p, f) - avstand(p, g))[0];

export const treigestFart = (enheter: Enhet[]) =>
    Math.min(...enheter.map((e) => ENHETER[e.type].fart));

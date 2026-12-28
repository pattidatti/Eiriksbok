// Eleven tegner en strek, og hæren stiller seg opp langs den.

import { ENHETER } from './enheter';
import { avstand, BREDDE, HOYDE, KANT, klem, naermesteFrie } from './terreng';
import type { Enhet, Kart, Punkt } from './typer';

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

/** Hver avdeling trenger sin egen plass. De som havner oppå noen andre, tar den nærmeste ledige. */
export const spre = <T extends Punkt>(kart: Kart, plasser: T[], mellom = 44): T[] => {
    const ut: T[] = [];
    const ledig = (p: Punkt) => ut.every((q) => avstand(p, q) >= mellom);
    for (const plass of plasser) {
        let p = naermesteFrie(kart, plass);
        for (let r = 12; r < 400 && !ledig(p); r += 12) {
            for (let i = 0; i < 16; i++) {
                const v = (i / 16) * Math.PI * 2;
                const q = naermesteFrie(kart, {
                    x: plass.x + Math.cos(v) * r,
                    y: plass.y + Math.sin(v) * r,
                });
                if (ledig(q)) {
                    p = q;
                    break;
                }
            }
        }
        ut.push({ ...plass, ...p });
    }
    return ut;
};

/**
 * Hvor hver avdeling havner når `fra` flyttes til `til` og alle beholder plassen sin i flokken.
 * Er det for trangt mot kanten av kartet, flyttes hele flokken innover.
 */
export const flokkTil = (kart: Kart, enheter: Enhet[], fra: Punkt, til: Punkt) => {
    const innover = (k: 'x' | 'y', maks: number) => {
        const alle = enheter.map((e) => e[k] - fra[k]);
        const [lav, hoy] = [KANT - Math.min(...alle), maks - KANT - Math.max(...alle)];
        return lav > hoy ? til[k] : klem(til[k], lav, hoy);
    };
    const mot = { x: innover('x', BREDDE), y: innover('y', HOYDE) };
    return spre(
        kart,
        enheter.map((e) => ({ id: e.id, x: e.x + mot.x - fra.x, y: e.y + mot.y - fra.y }))
    );
};

/**
 * Streken går fra den ene enden av hæren til den andre. Da vil eleven stille opp en rekke,
 * også når den begynte oppå en av avdelingene.
 */
export const langsHaeren = (punkter: Punkt[], enheter: Enhet[]): boolean => {
    if (enheter.length < 3) return false;
    const snitt = (f: (e: Enhet) => number) =>
        enheter.reduce((sum, e) => sum + f(e), 0) / enheter.length;
    const midt = { x: snitt((e) => e.x), y: snitt((e) => e.y) };
    const xx = snitt((e) => (e.x - midt.x) ** 2);
    const yy = snitt((e) => (e.y - midt.y) ** 2);
    const xy = snitt((e) => (e.x - midt.x) * (e.y - midt.y));
    const akse = Math.atan2(2 * xy, xx - yy) / 2;
    const paa = (p: Punkt) => (p.x - midt.x) * Math.cos(akse) + (p.y - midt.y) * Math.sin(akse);
    const alle = enheter.map(paa);
    const [lav, hoy] = [Math.min(...alle), Math.max(...alle)];
    const bredde = hoy - lav;
    const [start, slutt] = [punkter[0], punkter[punkter.length - 1]];
    const [s, t] = [paa(start), paa(slutt)];
    const gaar = Math.abs(t - s);
    const motAndreEnden = t > s ? s < lav + bredde * 0.25 : s > hoy - bredde * 0.25;
    return (
        bredde > 110 &&
        motAndreEnden &&
        gaar > bredde * 0.6 &&
        gaar < bredde * 1.6 &&
        gaar > avstand(start, slutt) * 0.85 &&
        gaar > lengdeAv(punkter) * 0.7
    );
};

/** Går streken over noen av fiendens folk, angriper avdelingen dem den ellers ville stått oppå. */
export const fiendeVed = (p: Punkt, fiender: Enhet[]): Enhet | undefined =>
    fiender.filter((f) => avstand(p, f) < 48).sort((f, g) => avstand(p, f) - avstand(p, g))[0];

export const treigestFart = (enheter: Enhet[]) =>
    Math.min(...enheter.map((e) => ENHETER[e.type].fart));

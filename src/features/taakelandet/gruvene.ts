// Gruvene i spillet: det som står i dem, navnet over dem, og navnet på steinen du er på vei til å hakke.

import { lyd } from './lyd';
import { FERDIGHET, UTSTYRNAVN } from './regler/ting';
import { GRUVER, GRUVERAD, gruveVed, type Gruve } from './regler/gruver';
import { bakke } from './regler/kart';
import { HENT, type Vekst } from './regler/natur';
import { gjor, niva } from './regler/spiller';
import type { Vegg } from './scene/by';
import { Mange, stoff } from './scene/bygg';
import { loftebukk, lyktestolpe, malmvogn } from './scene/gruvemodeller';
import type { Spill } from './spill';

/** Fargene på lasset i vogna. */
const LASS: Partial<Record<Vekst, string[]>> = {
    kobber: ['#e5803a', '#ffb274'],
    jern: ['#aebccf', '#eef4fb'],
    varmestein: ['*#ff7a2c', '*#ffc64a'],
    stjernemalm: ['*#9ffff0', '*#b8a4ff'],
    edelstein: ['#ff5d8a', '#58e08a', '#5fb8ff'],
    is: ['#a5e4ff', '#effcff'],
};
type Sted = [tilSiden: number, fram: number];
/** Hvor tingene står i ringen: til siden, og framover mot veien. */
const RINGEN: Record<'bukk' | 'vogn' | 'lykt', Sted> = {
        bukk: [0, -1.2],
        vogn: [2.6, 1.6],
        lykt: [-3, 2.4],
    },
    /** I Kobbergruva står steinene hulter til bulter, så plassene er funnet for hånd. De er ikke i veien for Embla. */
    KNAUS: typeof RINGEN = { bukk: [-4.5, -6], vogn: [3, -8.5], lykt: [7, -6] };
const SYNLIG = 260;

export class Gruvene {
    private s: Spill;
    private bukk: Mange;
    private lykt: Mange;
    /** Ei vogn for hver slags malm. Den lages første gang du kommer i nærheten. */
    private vogn = new Map<string, Mange>();
    private mat = stoff();
    private naere: Gruve[] = [];
    private vent = 0;
    constructor(s: Spill) {
        this.s = s;
        this.bukk = new Mange(s.ute, loftebukk(), 3, this.mat).hvert();
        this.lykt = new Mange(s.ute, lyktestolpe(), 3, this.mat).hvert();
        // Der folk hakker, gror det ikke gress.
        const ellers = s.natur.utenGress;
        s.natur.utenGress = (x, z) => {
            const g = gruveVed(x, z, GRUVERAD);
            if (g) {
                const d = Math.hypot(g.x - x, g.z - z);
                if (d < GRUVERAD - 3.5 + (Math.abs(x * 7.3 + z * 3.1) % 1) * 3.5) return true;
            }
            return ellers?.(x, z) ?? false;
        };
        // Litt grus skvetter der en stein er på vei opp, så du rekker å gå dit.
        s.natur.paaVei = (t) => {
            if (Math.hypot(t.x - s.jeg.x, t.z - s.jeg.z) > 30) return;
            s.effekter.sprut(t.x, t.y + 0.1, t.z, 8, ['#8d8078', '#b3a79c'], {
                fart: 1.2,
                opp: 2.6,
                s: 0.12,
                liv: 0.6,
            });
        };
        s.natur.fylt = (t) => {
            if (Math.hypot(t.x - s.jeg.x, t.z - s.jeg.z) > 30) return;
            s.effekter.sprut(t.x, t.y + 0.7, t.z, 7, ['#ffffff', '#ffe9a6'], {
                fart: 1.4,
                opp: 2.4,
                g: 1,
                s: 0.12,
                liv: 0.7,
                glo: true,
            });
        };
        for (const g of GRUVER) {
            const [x, z] = this.ut(g, 'bukk');
            s.lapper.fast({
                id: `gruve:${g.id}`,
                navn: g.navn,
                rolle: g.niva > 1 ? `${HENT[g.malm]!.navn}, nivå ${g.niva}` : HENT[g.malm]!.navn,
                slag: 'sted',
                x,
                y: bakke(x, z) + 7.4,
                z,
                langt: 70,
                naer: 9,
            });
        }
    }
    private ut(g: Gruve, hva: keyof typeof RINGEN): [number, number] {
        const [a, b] = (g.ring.length ? RINGEN : KNAUS)[hva];
        if (!g.ring.length) return [g.x + a, g.z + b];
        const c = Math.cos(g.vend),
            n = Math.sin(g.vend);
        return [g.x + a * c + b * n, g.z - a * n + b * c];
    }
    steg(dt: number) {
        if ((this.vent -= dt) > 0) return;
        this.vent = 0.5;
        const { s } = this,
            j = s.jeg;
        const naa = GRUVER.filter((g) => Math.hypot(g.x - j.x, g.z - j.z) < SYNLIG);
        for (const g of this.naere) if (!naa.includes(g)) s.hoyder.sett(`gruve:${g.id}`, null);
        for (const g of naa) if (!this.naere.includes(g)) this.reis(g);
        this.naere = naa;
        const her = s.hule ? null : gruveVed(j.x, j.z, GRUVERAD + 3);
        if (her && !s.sp.gjort[`gruve:${her.id}`] && !s.oya.egen) {
            gjor(s.sp, `gruve:${her.id}`);
            // Den ved porten går alle forbi. Der er det nok at den kommer på kartet.
            if (her.niva > 1) {
                const h = HENT[her.malm]!;
                lyd('lur', 0.5);
                s.tavle.nyttSted(her.navn, `${h.navn}: ${FERDIGHET.grave} nivå ${her.niva}`);
            }
        }
    }
    private reis(g: Gruve) {
        const { s } = this,
            vegger: Vegg[] = [];
        for (const [sted, r, h] of [
            ['bukk', 1.15, 1],
            ['vogn', 0.95, 1.5],
            ['lykt', 0.45, 2.7],
        ] as const) {
            const [x, z] = this.ut(g, sted),
                y = bakke(x, z);
            vegger.push({ x, z, hl: r, hb: r, r: 0, y0: y - 1, y1: y + h, rund: true });
        }
        s.hoyder.sett(`gruve:${g.id}`, { vegger });
    }
    private vognen(g: Gruve) {
        let m = this.vogn.get(g.malm);
        if (!m) {
            m = new Mange(this.s.ute, malmvogn(LASS[g.malm]!), 1, this.mat).hvert();
            this.vogn.set(g.malm, m);
        }
        return m;
    }
    tegn() {
        const alle = [this.bukk, this.lykt, ...this.vogn.values()];
        for (const m of alle) m.tom();
        for (const g of this.naere) {
            const sett = (m: Mange, sted: keyof typeof RINGEN, r: number) => {
                const [x, z] = this.ut(g, sted);
                m.legg(x, bakke(x, z) - 0.04, z, r);
            };
            sett(this.bukk, 'bukk', g.vend);
            sett(this.lykt, 'lykt', g.vend);
            sett(this.vognen(g), 'vogn', g.vend + 0.5);
        }
        for (const m of [this.bukk, this.lykt, ...this.vogn.values()]) m.ferdig();
        this.navnet();
    }
    /** Navnet på steinen foran deg. Er den for hard, står det hva du mangler, før du prøver. */
    private navnet() {
        const { s } = this,
            t = s.hentbar(),
            h = t && HENT[t.slag]!;
        if (!t || !h || h.redskap !== 'hakke' || s.oya.egen) return;
        const { hakke } = s.sp.utstyr,
            trinn = h.trinn ?? 0,
            krav = [
                niva(s.sp, 'grave') < (h.niva ?? 0) && `${FERDIGHET.grave} nivå ${h.niva}`,
                hakke < trinn && UTSTYRNAVN('hakke', trinn).toLowerCase(),
            ].filter(Boolean);
        s.lapper.vis({
            id: 'steinen',
            navn: h.navn,
            rolle: krav.length ? `Krever ${krav.join(' og ')}` : undefined,
            slag: 'sted',
            x: t.x,
            y: t.y + 1.9 * t.s,
            z: t.z,
            langt: 6,
        });
    }
}

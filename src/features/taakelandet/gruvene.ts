// Gruvene i spillet: det som står i dem, navnet over dem, og navnet på steinen du er på vei til å hakke.

import * as T from 'three';
import { lyd } from './lyd';
import { FERDIGHET, UTSTYRNAVN } from './regler/ting';
import {
    BERGBREDDE,
    GRUVER,
    GRUVERAD,
    gruveVed,
    iGruva,
    tilTraakk,
    type Gruve,
    type Gruvesak,
} from './regler/gruver';
import { bakke } from './regler/kart';
import { HENT, type Vekst } from './regler/natur';
import { gjor, niva } from './regler/spiller';
import type { Vegg } from './scene/by';
import { stoff } from './scene/bygg';
import { gruvebygg } from './scene/gruvemodeller';
import { RIBBEIN } from './scene/gruvevarianter';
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
/** Hvor brede og høye tingene er når du går på dem. */
const KROPP: Partial<Record<Gruvesak, [number, number]>> = {
    bukk: [1.15, 1],
    vogn: [0.95, 1.5],
    lykt: [0.45, 2.7],
    haug: [1.5, 0.7],
    kran: [0.6, 5],
    hjul: [1.1, 3],
    skalle: [2.1, 4],
};
const SYNLIG = 260;

export class Gruvene {
    private s: Spill;
    /** Det som er bygd, og det som holder på å bli bygd. Hver gruve bygges første gang du kommer i nærheten. */
    private bygd = new Map<string, T.Mesh>();
    private bygges = new Map<string, ReturnType<typeof gruvebygg>>();
    private mat = stoff();
    private naere: Gruve[] = [];
    private vent = 0;
    constructor(s: Spill) {
        this.s = s;
        // Der folk hakker, gror det ikke gress.
        const ellers = s.natur.utenGress;
        s.natur.utenGress = (x, z) => {
            const g = gruveVed(x, z, GRUVERAD + 3);
            if (g && tilTraakk(g, x, z) < -0.5 + (Math.abs(x * 7.3 + z * 3.1) % 1) * 1.3)
                return true;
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
            const [x, z] = iGruva(g, 0, 1);
            s.lapper.fast({
                id: `gruve:${g.id}`,
                navn: g.navn,
                rolle: g.niva > 1 ? `${HENT[g.malm]!.navn}, nivå ${g.niva}` : HENT[g.malm]!.navn,
                slag: 'sted',
                x,
                y: bakke(x, z) + 6.4,
                z,
                langt: 70,
                naer: 9,
            });
        }
    }
    steg(dt: number) {
        // Ett berg om gangen, så bildet ikke stopper.
        for (const [id, q] of this.bygges) {
            const r = q.next();
            if (r.done) this.ferdig(id, r.value);
            break;
        }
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
        const vegger: Vegg[] = g.fjell.map(([a, b, r, h]) => {
            const [x, z] = iGruva(g, a, b),
                y = bakke(x, z),
                hl = r * BERGBREDDE;
            return { x, z, hl, hb: hl, r: 0, y0: y - 6, y1: y + h * 0.86, rund: true };
        });
        const stolpe = (a: number, b: number, r: number, h: number) => {
            const [x, z] = iGruva(g, a, b),
                y = bakke(x, z);
            vegger.push({ x, z, hl: r, hb: r, r: 0, y0: y - 1, y1: y + h, rund: true });
        };
        for (const [hva, a, b] of g.pynt) {
            const m = KROPP[hva];
            if (m) stolpe(a, b, ...m);
            if (hva === 'gang') for (const q of [-1.75, 1.75]) stolpe(a + q, b + 0.8, 0.35, 3);
            if (hva === 'bue') for (const q of [-6.6, 6.6]) stolpe(a + q, b, 1.5, 4);
            if (hva === 'stillas') for (const q of [-2, 0, 2]) stolpe(a + q, b, 0.7, 2.4);
            if (hva === 'ribbein')
                for (const [ut, q] of RIBBEIN)
                    for (const s of [-1, 1]) stolpe(a + s * ut, b + q, 0.42, 5);
        }
        this.s.hoyder.sett(`gruve:${g.id}`, { vegger });
        if (!this.bygd.has(g.id) && !this.bygges.has(g.id))
            this.bygges.set(g.id, gruvebygg(g, LASS[g.malm]!));
    }
    private ferdig(id: string, geo: T.BufferGeometry) {
        const g = GRUVER.find((q) => q.id === id)!,
            m = new T.Mesh(geo, this.mat);
        m.name = `gruve:${id}`;
        m.position.set(g.x, bakke(g.x, g.z), g.z);
        m.castShadow = m.receiveShadow = true;
        this.s.ute.add(m);
        this.bygd.set(id, m);
        this.bygges.delete(id);
    }
    tegn() {
        for (const [id, m] of this.bygd) m.visible = this.naere.some((g) => g.id === id);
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

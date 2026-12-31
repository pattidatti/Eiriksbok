// Tjenerens del av byttet mellom to elever. Reglene for låsen står i regler/bytte.ts.

import { fullfor, gyldigBud, sammeBud, type Bunke, type Utfall } from '../regler/bytte';
import type { Spiller } from '../regler/spiller';
import type { Ut } from './pakker';

/** Så nær må dere stå for å spørre, og så langt fra hverandre kan dere komme før byttet er over. */
const NAER = 8,
    FRA = 14,
    /** Så lenge gjelder et spørsmål, og så lenge slipper du nye fra en du sa nei til. */
    SVARTID = 30,
    FRED = 120;
type Side = { id: number; gir: Bunke[]; penger: number; ja: boolean };
/** `u` er nummeret på budet slik det er nå. Endrer noen noe, får det et nytt, og et gammelt ja gjelder ikke. */
type Handel = { u: number; sider: [Side, Side] };
export type Handler = {
    id: number;
    x: number;
    z: number;
    rom: string;
    ko: Ut[];
    l: { s: Spiller; utfall?: Utfall };
};
type Vert = {
    hent: (id: number) => Handler | undefined;
    naa: () => number;
    klokke: () => number;
    /** Kan de to bytte akkurat nå, bortsett fra avstanden? */
    kan: (a: Handler, b: Handler) => boolean;
    /** Skriver begge elevene i samme omgang, før noen får svar. */
    lagre: (l: Handler[]) => void;
};

export class Handelen {
    private v: Vert;
    private hos = new Map<number, Handel>();
    /** `fra>til`, og når det ble spurt eller sagt nei. */
    private spurt = new Map<string, number>();
    private nei = new Map<string, number>();
    private sisteNr = 0;

    constructor(v: Vert) {
        this.v = v;
    }
    /** Numrene stiger alltid, også etter at tjeneren er startet på nytt. */
    private nytt() {
        return (this.sisteNr = Math.max(this.sisteNr + 1, Math.floor(this.v.klokke())));
    }
    private naerNok(a: Handler, b: Handler, d: number) {
        return a.rom === b.rom && Math.hypot(a.x - b.x, a.z - b.z) < d && this.v.kan(a, b);
    }
    spor(j: Handler, til: number) {
        const o = this.v.hent(til),
            naa = this.v.naa(),
            vei = `${j.id}>${til}`;
        if (!o || o === j || this.hos.has(j.id)) return;
        if (!this.naerNok(j, o, NAER))
            return void j.ko.push(['nei', 'Dere må stå ved siden av hverandre for å bytte.']);
        if (this.hos.has(til))
            return void j.ko.push(['nei', `${o.l.s.navn} bytter med noen andre akkurat nå.`]);
        // Spør dere hverandre, er svaret ja.
        if (naa - (this.spurt.get(`${til}>${j.id}`) ?? -99) < SVARTID) return this.begynn(j, o);
        if (naa - (this.nei.get(vei) ?? -999) < FRED)
            return void j.ko.push(['nei', `${o.l.s.navn} vil ikke bytte nå.`]);
        if (naa - (this.spurt.get(vei) ?? -99) < 8) return;
        this.spurt.set(vei, naa);
        o.ko.push(['byttspor', j.id, j.l.s.navn]);
    }
    /** Nei takk til den som spurte. Hen kan ikke mase med det samme. */
    neitakk(j: Handler, fra: number) {
        const vei = `${fra}>${j.id}`;
        if (!this.spurt.delete(vei)) return;
        this.nei.set(vei, this.v.naa());
        this.v.hent(fra)?.ko.push(['nei', `${j.l.s.navn} vil ikke bytte nå.`]);
    }
    private begynn(a: Handler, b: Handler) {
        this.spurt.delete(`${a.id}>${b.id}`);
        this.spurt.delete(`${b.id}>${a.id}`);
        const tom = (id: number): Side => ({ id, gir: [], penger: 0, ja: false }),
            h: Handel = { u: this.nytt(), sider: [tom(a.id), tom(b.id)] };
        this.hos.set(a.id, h);
        this.hos.set(b.id, h);
        this.vis(h);
    }
    private vis(h: Handel) {
        for (const [min, din] of [h.sider, [h.sider[1], h.sider[0]]] as const)
            this.v
                .hent(min.id)
                ?.ko.push([
                    'handel',
                    h.u,
                    din.id,
                    this.v.hent(din.id)?.l.s.navn ?? '',
                    [min.gir, min.penger, min.ja ? 1 : 0],
                    [din.gir, din.penger, din.ja ? 1 : 0],
                ]);
    }
    bud(j: Handler, gir: Bunke[], penger: number) {
        const h = this.hos.get(j.id);
        if (!h || !gyldigBud(gir, penger)) return;
        const min = h.sider.find((q) => q.id === j.id)!;
        min.gir = gir.map(({ t, n }) => ({ t, n }));
        min.penger = penger;
        for (const q of h.sider) q.ja = false;
        h.u = this.nytt();
        this.vis(h);
    }
    /** Eleven har låst det hen gir, og sendte seg selv rett før denne. */
    godta(j: Handler, u: number) {
        const h = this.hos.get(j.id);
        // Budet er endret siden, og det har eleven alt fått vite.
        if (!h || h.u !== u) return void j.ko.push(['byttnei', u]);
        const min = h.sider.find((q) => q.id === j.id)!,
            { bytte } = j.l.s;
        if (
            bytte?.id !== u ||
            bytte.penger !== min.penger ||
            !sammeBud(bytte.gir, min.gir) ||
            h.sider.every((q) => !q.gir.length && !q.penger)
        )
            return void j.ko.push(['byttnei', u]);
        min.ja = true;
        if (!h.sider.every((q) => q.ja)) return this.vis(h);
        this.gjor(h);
    }
    private gjor(h: Handel) {
        const [a, b] = h.sider,
            med = h.sider.map((q) => this.v.hent(q.id)!);
        // Noen har sluppet låsen selv. Det gjør ikke spillet, så da blir det ikke noe av.
        if (med.some((j) => j.l.s.bytte?.id !== h.u)) return this.slutt(a.id);
        for (const [j, fra] of [
            [med[0], b],
            [med[1], a],
        ] as const) {
            const u: Utfall = { id: h.u, faar: fra.gir, penger: fra.penger };
            j.l.utfall = u;
            taImotUtfall(j.l.s, u);
        }
        this.hos.delete(a.id);
        this.hos.delete(b.id);
        this.v.lagre(med);
        for (const j of med) this.svar(j, h.u);
    }
    /** Hva ble det av byttet eleven har låst noe i? Er budet fortsatt oppe, må hen vente. */
    svar(j: Handler, id: number) {
        const { utfall } = j.l;
        if (utfall?.id === id) j.ko.push(['byttet', id, utfall.faar, utfall.penger]);
        else if (this.hos.get(j.id)?.u !== id) j.ko.push(['byttnei', id]);
    }
    slutt(id: number, hvorfor = '') {
        const h = this.hos.get(id);
        if (!h) return;
        for (const q of h.sider) {
            this.hos.delete(q.id);
            this.v.hent(q.id)?.ko.push(['handelslutt', q.id === id ? '' : hvorfor]);
        }
    }
    steg() {
        for (const h of new Set(this.hos.values())) {
            const [a, b] = h.sider.map((q) => this.v.hent(q.id));
            if (a && b && this.naerNok(a, b, FRA)) continue;
            for (const q of h.sider) {
                this.hos.delete(q.id);
                this.v.hent(q.id)?.ko.push(['handelslutt', 'Dere kom for langt fra hverandre.']);
            }
        }
        const naa = this.v.naa();
        for (const [k, t] of this.spurt) if (naa - t > SVARTID) this.spurt.delete(k);
        for (const [k, t] of this.nei) if (naa - t > FRED) this.nei.delete(k);
    }
}
/** Gjør byttet på tjenerens egen kopi. Det det ikke er plass til, legges på bakken der eleven står. */
export const taImotUtfall = (s: Spiller, u: Utfall) => {
    const rest = fullfor(s, u);
    if (rest?.length) (s.hauger ??= []).push({ x: s.x, z: s.z, hule: 0, innhold: rest });
};

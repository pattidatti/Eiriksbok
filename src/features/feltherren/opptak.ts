// Opptaket av slaget: stillingen to ganger i sekundet. Etterpå kan eleven se hele slaget om
// igjen på femten sekunder, og få vist øyeblikket der det snudde.

import { utrop } from './effekter';
import { ENHETER } from './enheter';
import { kampklar, type Slag } from './sim';
import type { Enhet, Hendelse, Pil, Punkt, Side } from './typer';

const MELLOM = 0.5;
/** Så langt vindu ser vi etter vendepunktet i, i sekunder. */
const VINDU = 16;

/** Som kampkraft, men motet teller med. Det synker lenge før folk begynner å løpe. */
const overtak = (slag: Slag, side: Side) =>
    slag.enheter
        .filter((e) => e.side === side && kampklar(e))
        .reduce((s, e) => s + ENHETER[e.type].kost * e.styrke * Math.max(5, e.mot), 0) /
    (slag.startverdi[side] * 1e4);

type Bilde = Pick<
    Enhet,
    'x' | 'y' | 'retning' | 'styrke' | 'mot' | 'tilstand' | 'skjult' | 'holder'
>;
interface Prove {
    tid: number;
    kraft: [number, number];
    enheter: Bilde[];
}

export interface Vendepunkt {
    tid: number;
    tekst: string;
    /** Avdelingen det skjedde med. */
    id?: number;
}

const BRA: Record<Hendelse['slag'], string> = {
    bak: 'Du tok dem bakfra',
    flanke: 'Du tok dem fra siden',
    lokket: 'Du lokket dem ut',
    bakhold: 'Bakholdet ditt slo til',
    spydvegg: 'Spydene stoppet hestene',
    flukt: 'De begynte å flykte',
    sett: 'Du så dem komme',
    hjelp: 'Dere hjalp hverandre',
};
const ILLE: Record<Hendelse['slag'], string> = {
    bak: 'De tok deg bakfra',
    flanke: 'De tok deg fra siden',
    lokket: 'Du ble lokket ut',
    bakhold: 'De overrasket deg',
    spydvegg: 'Hestene dine red inn i spyd',
    flukt: 'Dine begynte å flykte',
    sett: 'De så deg før du slo til',
    hjelp: 'De hjalp hverandre',
};
/** Det første vi finner av disse, er grunnen. */
const VIKTIGST: Hendelse['slag'][] = ['bakhold', 'bak', 'lokket', 'flanke', 'spydvegg', 'flukt'];

export class Opptak {
    prover: Prove[] = [];
    private piler: Pil[] = [];
    private neste = 0;

    /** Kalles etter hvert steg i slaget. */
    taOpp(slag: Slag) {
        const pil = slag.pilskurer[slag.pilskurer.length - 1];
        for (const p of pil === this.piler[this.piler.length - 1] ? [] : slag.pilskurer)
            if (p.tid > (this.piler[this.piler.length - 1]?.tid ?? -1)) this.piler.push(p);
        if (slag.tid < this.neste && slag.vinner === null) return;
        this.neste = slag.tid + MELLOM;
        this.prover.push({
            tid: slag.tid,
            kraft: [overtak(slag, 0), overtak(slag, 1)],
            enheter: slag.enheter.map(
                ({ x, y, retning, styrke, mot, tilstand, skjult, holder }) => ({
                    x,
                    y,
                    retning,
                    styrke,
                    mot,
                    tilstand,
                    skjult,
                    holder,
                })
            ),
        });
    }

    get lengde() {
        return this.prover[this.prover.length - 1]?.tid ?? 0;
    }

    private nrVed(tid: number) {
        let [lav, hoy] = [0, this.prover.length - 1];
        while (lav < hoy) {
            const m = (lav + hoy + 1) >> 1;
            if (this.prover[m].tid <= tid) lav = m;
            else hoy = m - 1;
        }
        return lav;
    }

    /** Slaget slik det sto da klokka var `tid`. Kan tegnes som et vanlig slag. */
    slagVed(slag: Slag, tid: number): Slag {
        const i = this.nrVed(tid);
        const a = this.prover[i];
        const b = this.prover[i + 1] ?? a;
        const t = b === a ? 0 : Math.max(0, Math.min(1, (tid - a.tid) / (b.tid - a.tid)));
        const mellom = (p: number, q: number) => p + (q - p) * t;
        return {
            ...slag,
            tid,
            pilskurer: this.piler.filter((p) => p.tid <= tid && tid - p.tid < 1),
            enheter: slag.enheter.map((e, n) => {
                const [p, q] = [a.enheter[n], b.enheter[n]];
                const dreid = Math.atan2(
                    Math.sin(q.retning - p.retning),
                    Math.cos(q.retning - p.retning)
                );
                return {
                    ...e,
                    ...p,
                    x: mellom(p.x, q.x),
                    y: mellom(p.y, q.y),
                    retning: p.retning + dreid * t,
                    ordre: { slag: 'staa' },
                    sti: [],
                };
            }),
        };
    }

    /** Der avdelingen har gått de siste `sekunder`. */
    spor(id: number, tid: number, sekunder: number): Punkt[] {
        return this.prover.slice(this.nrVed(tid - sekunder), this.nrVed(tid) + 1).flatMap((p) => {
            const e = p.enheter[id];
            return e.tilstand === 'borte' ? [] : [{ x: e.x, y: e.y }];
        });
    }

    /** Øyeblikket der den som vant, tok det største steget fram, og hva som skjedde da. */
    vendepunkt(slag: Slag): Vendepunkt | null {
        if (slag.vinner === null || slag.paaTid || this.prover.length < 4) return null;
        const fortegn = slag.vinner === 0 ? 1 : -1;
        const forsprang = (p: Prove) => (p.kraft[0] - p.kraft[1]) * fortegn;
        const n = Math.round(VINDU / MELLOM);
        let [best, start] = [-Infinity, 0];
        this.prover.forEach((p, i) => {
            const slutt = this.prover[Math.min(i + n, this.prover.length - 1)];
            const steg = forsprang(slutt) - forsprang(p);
            if (steg > best + 0.001) [best, start] = [steg, i];
        });
        const [fra, til] = [this.prover[start].tid - 8, this.prover[start].tid + VINDU];
        const iVinduet = slag.hendelser.filter(
            (h) => h.tid >= fra && h.tid <= til && utrop(slag, h)?.bra === (slag.vinner === 0)
        );
        for (const type of VIKTIGST) {
            const h = iVinduet.find((e) => e.slag === type);
            if (h) return { tid: h.tid, id: h.id, tekst: (slag.vinner === 0 ? BRA : ILLE)[type] };
        }
        return {
            tid: this.prover[start].tid + VINDU / 2,
            tekst: slag.vinner === 0 ? 'Her fikk du overtaket' : 'Her fikk de overtaket',
        };
    }
}

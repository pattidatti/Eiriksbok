// Tjenerens del av Handelshallen. Reglene for budene står i regler/hallen.ts, og låsen i regler/bytte.ts.
//
// Eleven låser varene eller pengene hos seg selv, sender seg selv, og så budet. Tjeneren tar det låste inn i
// hallen og skriver ned eleven og hallen i samme omgang. Derfor finnes tingene alltid på nøyaktig ett sted.

import { BUDPLASSER, sammeBud, type Bunke } from '../regler/bytte';
import {
    BUDDAGER,
    MAKSBUD,
    glemEier,
    gyldigHallbud,
    kassaTil,
    leggUt,
    taNed,
    tomHall,
    tomKassa,
    type Budslag,
    type Hall,
    type Kasse,
} from '../regler/hallen';
import type { Tingen } from '../regler/ting';
import { taImotUtfall, type Handler } from './handel';
import type { Vistbud } from './pakker';

type Vert = {
    hent: (id: number) => Handler | undefined;
    dag: () => number;
    iByen: (id: number) => boolean;
    /** Skriver hallen og eleven i samme omgang, før noen får svar. */
    lagre: (h: Hall, j?: Handler) => void;
};
export class Hallvakt {
    private v: Vert;
    readonly h: Hall;
    constructor(lagret: string | null, v: Vert) {
        this.v = v;
        this.h = lagret ? (JSON.parse(lagret) as Hall) : tomHall();
    }
    /** En elev kom inn. Har noen handlet imens, får hen vite det. */
    kom(j: Handler) {
        if (this.h.kasser[j.id]) j.ko.push(['hallkasse']);
    }
    vis(j: Handler) {
        j.ko.push([
            'hall',
            this.h.bud.map((b): Vistbud => [
                b.id,
                b.slag,
                b.t,
                b.n,
                b.pris,
                b.eier === j.id ? 1 : 0,
            ]),
            kassaTil(this.h, j.id),
        ]);
    }
    private laast(j: Handler, laas: number, gir: Bunke[], penger: number) {
        const b = j.l.s.bytte;
        return !!b && laas < 0 && b.id === laas && b.penger === penger && sammeBud(b.gir, gir);
    }
    private ferdig(j: Handler, laas: number, faar: Kasse) {
        const u = { id: laas, faar: faar.varer, penger: faar.penger };
        j.l.utfall = u;
        taImotUtfall(j.l.s, u);
        this.v.lagre(this.h, j);
        j.ko.push(['byttet', laas, u.faar, u.penger]);
        this.vis(j);
    }
    private nei(j: Handler, laas: number, hvorfor: string) {
        j.ko.push(['byttnei', laas], ['nei', hvorfor]);
    }
    bud(j: Handler, laas: number, slag: Budslag, t: Tingen, n: number, pris: number, naa: boolean) {
        const { h } = this;
        if (!gyldigHallbud(slag, t, n, pris)) return this.nei(j, laas, 'Det går ikke an.');
        if (!this.laast(j, laas, slag === 'selg' ? [{ t, n }] : [], slag === 'kjop' ? n * pris : 0))
            return this.nei(j, laas, 'Det gikk ikke. Prøv en gang til.');
        if (!this.v.iByen(j.id))
            return this.nei(j, laas, 'Du må være i Handelshallen i Klokkeheim.');
        if (!naa && h.bud.filter((b) => b.eier === j.id).length >= MAKSBUD)
            return this.nei(j, laas, `Du kan ha ${MAKSBUD} ting ute på en gang.`);
        const { faar, handlet } = leggUt(
            h,
            { eier: j.id, slag, t, n, pris, dag: this.v.dag() },
            naa
        );
        this.ferdig(j, laas, faar);
        for (const q of handlet)
            this.v.hent(q.eier)?.ko.push(['hallsolgt', q.slag, q.t, q.n, q.kobber]);
    }
    /** Kassa kan hentes i alle banker, så her spiller det ingen rolle hvor eleven er. */
    hent(j: Handler, laas: number) {
        if (!this.laast(j, laas, [], 0))
            return this.nei(j, laas, 'Det gikk ikke. Prøv en gang til.');
        this.ferdig(j, laas, tomKassa(this.h, j.id, BUDPLASSER));
    }
    slett(j: Handler, id: number) {
        const b = this.h.bud.find((q) => q.id === id && q.eier === j.id);
        if (b) {
            taNed(this.h, b);
            this.v.lagre(this.h);
        }
        this.vis(j);
    }
    glem(id: number) {
        glemEier(this.h, id);
        this.v.lagre(this.h);
    }
    /** Bud som har ligget lenge, går tilbake til eieren. */
    rydd() {
        const gamle = this.h.bud.filter((b) => this.v.dag() - b.dag > BUDDAGER);
        if (!gamle.length) return;
        for (const b of gamle) taNed(this.h, b);
        this.v.lagre(this.h);
    }
}

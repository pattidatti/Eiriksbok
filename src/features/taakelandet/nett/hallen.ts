// Handelshallen sett fra maskinen til eleven. Låsen er den samme som i et bytte, se regler/bytte.ts.

import { lyd } from '../lyd';
import { harPlass, laas, type Bunke } from '../regler/bytte';
import { tomKasse, type Budslag, type Kasse } from '../regler/hallen';
import { TING, type Tingen } from '../regler/ting';
import type { Spill } from '../spill';
import type { Nett } from './nett';
import type { Inn, Ut, Vistbud } from './pakker';

export class Hallen {
    /** Alt som ligger ute. `null` til tjeneren har svart. */
    bud: Vistbud[] | null = null;
    kasse: Kasse = tomKasse();
    /** Noen handlet mens du var borte, eller mens du gjorde noe annet. */
    noeAaHente = false;
    private s: Spill;
    private n: Nett;
    /** Det du holder på med, til meldinga når det er gjort. */
    private gjor: { slag: Budslag | 'hent'; naa: boolean } | null = null;

    constructor(s: Spill, n: Nett) {
        this.s = s;
        this.n = n;
    }
    spor() {
        this.n.si(['hall'], true);
    }
    /** Er noe låst fra før, må det gjøres ferdig først. */
    get opptatt() {
        return !!this.s.sp.bytte || !this.n.oppe;
    }
    private laasOgSend(gir: Bunke[], penger: number, p: (id: number) => Inn) {
        const { s } = this,
            id = -Date.now();
        if (this.opptatt || !laas(s.sp, id, gir, penger)) return void lyd('nei');
        s.lagre?.();
        this.n.si(['lagre', { ...s.sp, teig: null }]);
        this.n.si(p(id), true);
        s.tavle.endret();
        return true;
    }
    leggUt(slag: Budslag, t: Tingen, n: number, pris: number, naa: boolean) {
        const gir = slag === 'selg' ? [{ t, n }] : [];
        if (slag === 'kjop' && naa && !harPlass(this.s.sp, [], [{ t, n }], true))
            return this.s.tavle.si('Du har ikke plass til alt dette.', 'varsel');
        if (
            this.laasOgSend(gir, slag === 'kjop' ? n * pris : 0, (id) => [
                'hallbud',
                id,
                slag,
                t,
                n,
                pris,
                naa ? 1 : 0,
            ])
        )
            this.gjor = { slag, naa };
    }
    hent() {
        if (!harPlass(this.s.sp, [], this.kasse.varer, true))
            return this.s.tavle.si('Sekken og banken er fulle. Rydd litt først.', 'varsel');
        if (this.laasOgSend([], 0, (id) => ['hallhent', id]))
            this.gjor = { slag: 'hent', naa: true };
    }
    slett(id: number) {
        this.n.si(['hallslett', id], true);
        lyd('klikk');
    }
    /** Tjeneren har gjort det du ba om. */
    ferdig(penger: number) {
        const { tavle } = this.s,
            { gjor } = this;
        this.gjor = null;
        if (!gjor) return;
        if (gjor.slag === 'hent') tavle.si(penger ? `Du fikk ${penger} kobber.` : 'Hentet!', 'god');
        else if (!gjor.naa) tavle.si('Det ligger ute i hallen.', 'god');
        else if (gjor.slag === 'selg') tavle.si(`Solgt! Du fikk ${penger} kobber.`, 'god');
        else tavle.si('Kjøpt!', 'god');
    }
    ut(u: Ut) {
        const { tavle } = this.s;
        if (u[0] === 'hall') {
            this.bud = u[1];
            this.kasse = u[2];
            this.noeAaHente = !!(u[2].penger || u[2].varer.length);
        } else if (u[0] === 'hallsolgt') {
            const [, slag, t, n, kobber] = u;
            this.noeAaHente = true;
            tavle.si(
                slag === 'selg'
                    ? `Noen kjøpte ${n} ${TING[t].navn.toLowerCase()} av deg. ${kobber} kobber venter i banken.`
                    : `Noen solgte deg ${n} ${TING[t].navn.toLowerCase()}. Det venter i banken.`,
                'nyhet'
            );
            // Har du hallen eller banken oppe, skal du se det med en gang.
            if (this.bud) this.spor();
        } else if (u[0] === 'hallkasse') {
            this.noeAaHente = true;
            tavle.si('Noe venter på deg fra Handelshallen. Hent det i banken.', 'nyhet');
        }
        tavle.endret();
    }
}

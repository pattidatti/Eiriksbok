// Byttet sett fra maskinen til eleven. Reglene for låsen står i regler/bytte.ts.

import { lyd } from '../lyd';
import {
    BUDPLASSER,
    budmaks,
    erHallaas,
    fullfor,
    harDet,
    harPlass,
    kanByttes,
    laas,
    losne,
    sammeBud,
    type Bunke,
} from '../regler/bytte';
import { TING, antall, type Tingen } from '../regler/ting';
import type { Spill } from '../spill';
import type { Nett } from './nett';
import type { Budside, Ut } from './pakker';

type Oppe = { bud: number; med: number; navn: string; mitt: Budside; ditt: Budside };
/** Så lenge venter vi med å sende det du legger fram, så ti raske trykk blir én beskjed. */
const SAMLE = 0.35,
    /** Endrer den andre noe, må du rekke å se det før du kan godta. */
    SE = 2;

export class Byttet {
    /** Budet slik tjeneren har det. */
    oppe: Oppe | null = null;
    /** Det du har lagt fram på skjermen din. */
    gir: Bunke[] = [];
    penger = 0;
    /** Noen har spurt om å bytte. */
    spor: { id: number; navn: string; til: number } | null = null;
    private s: Spill;
    private n: Nett;
    private spurt = new Map<number, number>();
    private send = 0;
    private endret = -99;
    private nestSpor = 0;
    private varKlar = true;

    constructor(s: Spill, n: Nett) {
        this.s = s;
        this.n = n;
    }
    /* ---------- å spørre ---------- */
    harSpurt(id: number) {
        return this.s.naa - (this.spurt.get(id) ?? -99) < 12;
    }
    be(id: number, navn: string) {
        if (this.spor?.id === id) return this.svarJa();
        if (this.harSpurt(id) || this.oppe) return;
        this.spurt.set(id, this.s.naa);
        this.n.si(['bytte', id], true);
        lyd('klikk');
        this.s.tavle.si(`Du spurte ${navn} om å bytte.`);
    }
    svarJa() {
        if (!this.spor) return;
        this.n.si(['bytte', this.spor.id], true);
        this.spor = null;
        this.s.tavle.endret();
    }
    svarNei() {
        if (!this.spor) return;
        this.n.si(['byttneitakk', this.spor.id], true);
        this.spor = null;
        this.s.tavle.endret();
    }
    /* ---------- å legge fram ---------- */
    /** Så mange av denne har du igjen i sekken når det du har lagt fram, er regnet fra. */
    igjen(t: Tingen) {
        return antall(this.s.sp.sekk, t) - (this.gir.find((p) => p.t === t)?.n ?? 0);
    }
    leggFram(t: Tingen, n: number) {
        if (!this.oppe || this.godtatt || !kanByttes(t)) return;
        const p = this.gir.find((q) => q.t === t);
        if (!p && this.gir.length >= BUDPLASSER) return void lyd('nei');
        const naa = p?.n ?? 0,
            blir = Math.max(0, Math.min(naa + n, antall(this.s.sp.sekk, t), budmaks(t)));
        if (blir === naa) return void lyd('nei');
        this.gir = p
            ? this.gir.map((q) => (q === p ? { t, n: blir } : q)).filter((q) => q.n)
            : [...this.gir, { t, n: blir }];
        this.rort();
    }
    leggPenger(n: number) {
        if (!this.oppe || this.godtatt) return;
        const blir = Math.max(0, Math.min(this.penger + n, this.s.sp.penger));
        if (blir === this.penger) return void lyd('nei');
        this.penger = blir;
        this.rort();
    }
    private rort() {
        lyd('klikk');
        this.send = this.s.naa + SAMLE;
        this.s.tavle.endret();
    }
    private sendBud() {
        this.send = 0;
        this.n.si(['bud', this.gir, this.penger], true);
    }
    /* ---------- å godta ---------- */
    get godtatt() {
        return !!this.oppe && this.s.sp.bytte?.id === this.oppe.bud;
    }
    /** Hvorfor du ikke kan godta akkurat nå. Tom når du kan. */
    get venter(): string {
        const { oppe: o, s } = this;
        if (!o) return 'Venter';
        if (s.sp.bytte)
            return this.godtatt ? 'Venter på den andre' : 'Rydder opp etter forrige bytte';
        if (this.send || !sammeBud(o.mitt[0], this.gir) || o.mitt[1] !== this.penger)
            return 'Viser det til den andre';
        if (!this.gir.length && !this.penger && !o.ditt[0].length && !o.ditt[1])
            return 'Legg fram noe først';
        if (!harPlass(s.sp, this.gir, o.ditt[0])) return 'Du har ikke plass i sekken';
        if (s.naa - this.endret < SE) return 'Se på det nye budet';
        return '';
    }
    godta() {
        const { oppe: o, s } = this;
        if (!o || this.venter || !this.n.oppe) return;
        if (!laas(s.sp, o.bud, this.gir, this.penger)) {
            // Noe er spist eller solgt siden du la det fram.
            this.rett();
            return s.tavle.si('Du har ikke alt dette lenger.', 'varsel');
        }
        // Låsen må ligge på maskinen før tjeneren får vite om den.
        s.lagre?.();
        this.n.si(['lagre', { ...s.sp, teig: null }]);
        this.n.si(['godta', o.bud], true);
        lyd('klikk');
        s.tavle.endret();
    }
    /** Du ombestemte deg. Et nytt bud gjør at det gamle jaet ikke gjelder lenger. */
    angre() {
        if (this.godtatt) this.sendBud();
    }
    /** Legger ikke fram mer enn du har. */
    private rett() {
        this.gir = this.gir
            .map(({ t, n }) => ({ t, n: Math.min(n, antall(this.s.sp.sekk, t)) }))
            .filter((p) => p.n);
        this.penger = Math.min(this.penger, this.s.sp.penger);
        this.sendBud();
    }
    /** Vinduet er lukket. Har dere ikke byttet ennå, er det over. */
    private lukket() {
        this.oppe = null;
        // Det du har låst, får du tilbake når tjeneren svarer. Kanskje rakk den andre å godta først.
        this.n.si(['byttslutt'], true);
    }
    /* ---------- det tjeneren sier ---------- */
    ut(u: Ut) {
        const { s } = this;
        switch (u[0]) {
            case 'byttspor':
                this.spor = { id: u[1], navn: u[2], til: s.naa + 28 };
                lyd('lur', 0.4);
                s.tavle.si(`${u[2]} vil bytte ting med deg.`, 'nyhet');
                break;
            case 'handel': {
                const [, bud, med, navn, mitt, ditt] = u,
                    ny = this.oppe?.med !== med;
                if (ny) {
                    this.gir = [];
                    this.penger = 0;
                    this.send = 0;
                    this.spor = null;
                    lyd('lur', 0.4);
                } else if (
                    !sammeBud(ditt[0], this.oppe!.ditt[0]) ||
                    ditt[1] !== this.oppe!.ditt[1]
                ) {
                    this.endret = s.naa;
                    lyd('klikk');
                }
                this.oppe = { bud, med, navn, mitt, ditt };
                // Budet har fått et nytt nummer, så det du godtok, blir det aldri noe av.
                if (s.sp.bytte && !erHallaas(s.sp.bytte) && s.sp.bytte.id < bud) this.tilbake();
                if (ny) s.vindu('bytte');
                break;
            }
            case 'handelslutt':
                this.oppe = null;
                if (!erHallaas(s.sp.bytte)) this.tilbake();
                if (u[1]) s.tavle.si(u[1], 'varsel');
                s.lukk('bytte');
                break;
            case 'byttet': {
                const rest = fullfor(s.sp, { id: u[1], faar: u[2], penger: u[3] });
                if (!rest) break;
                this.paaBakken(rest);
                this.lagre();
                lyd('mynt');
                if (u[1] < 0) this.n.hall.ferdig(u[3]);
                else {
                    this.oppe = null;
                    s.lukk('bytte');
                    s.tavle.si('Byttet er gjort!', 'god');
                }
                for (const p of u[2]) s.tavle.si(TING[p.t].navn, 'god', p.t, p.n);
                break;
            }
            case 'byttnei':
                if (s.sp.bytte?.id === u[1]) this.tilbake();
                break;
        }
        s.tavle.endret();
    }
    private tilbake() {
        const { s } = this;
        if (!s.sp.bytte) return;
        const rest = losne(s.sp);
        this.paaBakken(rest);
        this.lagre();
    }
    /** Var både sekken og banken full, ligger resten ved siden av deg, én haug for hver ting. */
    private paaBakken(rest: Bunke[]) {
        const { jeg } = this.s;
        [...new Set(rest.map((p) => p.t))].forEach((t, i) =>
            this.s.leggHaug(
                jeg.x + 3 * i,
                jeg.z,
                rest.filter((p) => p.t === t)
            )
        );
    }
    private lagre() {
        this.s.lagre?.();
        this.n.lagre();
    }
    /** Kontakten er brutt. Det du har låst, blir låst til tjeneren har svart. */
    brutt() {
        const aapent = !!this.oppe;
        this.oppe = null;
        this.spor = null;
        this.nestSpor = 0;
        if (aapent) this.s.lukk('bytte');
    }
    steg() {
        const { s } = this;
        if (this.spor && this.spor.til < s.naa) {
            this.spor = null;
            s.tavle.endret();
        }
        if (!this.n.oppe) return;
        if (this.oppe && !s.tavle.s.vinduer.includes('bytte')) this.lukket();
        if (this.send && this.send < s.naa) this.sendBud();
        // Uten et bud oppe er det du har låst, fra et bytte vi ikke har hørt slutten på.
        if (s.sp.bytte && !this.oppe && this.nestSpor < s.naa) {
            this.nestSpor = s.naa + 8;
            this.n.si(['utfall', s.sp.bytte.id], true);
        }
        // Knappen blir klar av seg selv når du har fått sett på budet.
        const klar = !this.venter;
        if (this.oppe && klar !== this.varKlar) {
            this.varKlar = klar;
            s.tavle.endret();
        }
        if (this.oppe && !this.godtatt && !this.send && !harDet(s.sp, this.gir, this.penger))
            this.rett();
    }
}

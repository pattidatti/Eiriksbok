// Chatten, sett fra maskinen til eleven: linjene, hvem som er nær nok til å høre deg, og hvem du har skjult.
// Tjeneren bestemmer hva som får sendes, og hvem som ser det. Se `snakk` i nett/tjener.ts.

import { hentPratvalg, lagrePratvalg } from './lagring';
import { lyd } from './lyd';
import type { Ikkesagt } from './nett/pakker';
import type { Nett } from './nett/nett';
import { harFaatt } from './regler/spiller';
import type { Spill } from './spill';

/** `fra` er 0 når det er spillet som sier fra om noe. */
export type Linje = { nr: number; fra: number; navn: string; tekst: string; naar: number };
/** Så lenge står en linje på skjermen når chatten er lukket, og så mange husker vi. */
const FERSK = 12,
    HUSKER = 40,
    /** Er noen nærmere enn dette, sier skjermen at du kan snakke med dem. Tjeneren sender litt lenger. */
    NAER = 35;
const NEI: Record<Ikkesagt, string> = {
    ord: 'Det ble ikke sendt. Skriv det uten stygge ord.',
    kontakt: 'Det ble ikke sendt. Ikke del lenker, e-post eller telefonnummer her.',
    tegn: 'Det ble ikke sendt. Bruk vanlige bokstaver.',
    fort: 'Det ble ikke sendt. Vent litt før du skriver mer.',
    stum: 'Det ble for mange stygge ord. Vent to minutter før du skriver igjen.',
};
export class Prat {
    /** Tjeneren har chatten på. */
    paa = false;
    linjer: Linje[] = [];
    /** Det du har skrevet, men som ikke er sagt ennå. Ble det stoppet, får du det tilbake og kan rette på det. */
    utkast = '';
    /** Skrivefeltet er åpent. */
    skriver = false;
    /** Noen er nær nok til å høre deg. */
    naer = false;
    /** Hvor mange av de siste linjene som fortsatt er ferske. */
    ferske = 0;
    /** Endres når noe i chatten er nytt, så skjermen vet at den skal tegnes. */
    versjon = 0;
    private valg = hentPratvalg();
    private s: Spill;
    private n: Nett;
    private nr = 0;
    private vent = 0;
    constructor(s: Spill, n: Nett) {
        this.s = s;
        this.n = n;
    }
    private nytt() {
        this.versjon++;
        this.s.tavle.endret();
    }
    /** Eleven har slått av chatten hos seg selv. */
    get av() {
        return this.valg.av;
    }
    slaaAv(av: boolean) {
        this.valg.av = av;
        if (av) this.linjer = [];
        this.skriver = false;
        this.lagre();
    }
    get skjulte() {
        return this.valg.skjulte.length;
    }
    erSkjult(id: number) {
        return this.valg.skjulte.includes(id);
    }
    skjul(id: number, ja: boolean) {
        const l = this.valg.skjulte.filter((q) => q !== id);
        this.valg.skjulte = ja ? [...l, id].slice(-200) : l;
        if (ja) this.linjer = this.linjer.filter((q) => q.fra !== id);
        this.lagre();
    }
    visAlle() {
        this.valg.skjulte = [];
        this.lagre();
    }
    private lagre() {
        lagrePratvalg(this.valg);
        this.nytt();
    }
    /** Kan eleven skrive nå? */
    get kan() {
        return this.paa && !this.av && this.n.oppe;
    }
    /** Skjermen sier fra om at du kan snakke. På øya lærer du én ting om gangen, så der venter den. */
    get lokker() {
        return this.kan && this.naer && !this.skriver && harFaatt(this.s.sp, 'kart');
    }
    aapne() {
        if (this.skriver) return;
        if (this.kan) {
            this.s.tavle.sett({ rop: false });
            this.skriver = true;
            this.nytt();
        } else if (this.paa && this.av)
            this.s.tavle.si('Du har slått av chatten. Slå den på i menyen.', 'varsel');
    }
    husk(tekst: string) {
        this.utkast = tekst;
    }
    lukk() {
        if (!this.skriver) return;
        this.skriver = false;
        this.nytt();
    }
    send(tekst: string) {
        const t = tekst.trim();
        if (t && this.kan) this.n.si(['sa', t], true);
        this.lukk();
    }
    private ny(fra: number, navn: string, tekst: string) {
        this.linjer = [
            ...this.linjer.slice(1 - HUSKER),
            { nr: ++this.nr, fra, navn, tekst, naar: this.s.naa },
        ];
        this.ferske++;
        this.nytt();
    }
    /* ---------- det tjeneren sier ---------- */
    fikk(id: number, tekst: string) {
        if (this.av || this.erSkjult(id)) return;
        this.ny(id, this.n.navn(id) || 'Ukjent', tekst);
        this.n.andre.sa(id, tekst);
    }
    sagt(tekst: string, hort: number) {
        this.utkast = '';
        this.ny(this.n.id, this.s.sp.navn, tekst);
        this.n.andre.minBoble(tekst, false);
        if (!hort) this.ny(0, '', 'Ingen er nær nok til å høre deg.');
    }
    ikkesagt(q: Ikkesagt) {
        lyd('nei');
        this.ny(0, '', NEI[q] ?? NEI.ord);
    }
    steg(dt: number) {
        if ((this.vent -= dt) > 0) return;
        this.vent = 0.5;
        const naer = !!this.n.andre.naermest(NAER),
            ferske = this.linjer.filter((q) => this.s.naa - q.naar < FERSK).length;
        if (naer === this.naer && ferske === this.ferske) return;
        this.naer = naer;
        this.ferske = ferske;
        this.nytt();
    }
}

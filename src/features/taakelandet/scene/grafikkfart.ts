// Passer på farten. Målet er 60 bilder i sekundet. Når skjermkortet ikke rekker det, tegnes verden i et litt
// mindre bilde som gjøres skarpt igjen (oppskalering.ts). Er det langt unna, tas ett og ett ledd av, og til
// slutt blir bildet enklere. Er det noe annet som holder igjen, hjelper ikke færre piksler, og da får bildet
// være skarpt. Går det lett, foreslås et finere bilde. Det byttes aldri av seg selv oppover, og det som var for
// tungt én gang, prøves ikke igjen med det første. Ellers ville bildet hoppet fram og tilbake.

import type * as T from 'three';
import { klem } from '../regler/tall';

/** Måler hvor lenge skjermkortet holder på med et bilde, der nettleseren lar oss få vite det. */
export class Kortmaaler {
    private gl: WebGL2RenderingContext;
    private ext: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
    private venter: WebGLQuery | null = null;
    private maaler = false;
    private nr = 0;
    /** Millisekunder per bilde, jevnet ut. 0 til vi vet noe. */
    ms = 0;
    n = 0;
    constructor(tegner: T.WebGLRenderer) {
        this.gl = tegner.getContext() as WebGL2RenderingContext;
        this.ext = this.gl.getExtension('EXT_disjoint_timer_query_webgl2');
    }
    /** Glem det vi vet. Kalles når bildet har fått en ny størrelse. */
    nullstill() {
        this.ms = this.n = 0;
        this.gammel = !!this.venter;
    }
    /** Er svaret vi venter på, fra før bildet fikk ny størrelse? */
    private gammel = false;
    /** Hvert niende bilde måles. Et oddetall, for skyggene tegnes bare i annethvert. Svaret kommer litt senere. */
    start() {
        const { gl, ext } = this;
        if (!ext) return;
        if (this.venter) {
            if (!gl.getQueryParameter(this.venter, gl.QUERY_RESULT_AVAILABLE)) return;
            const ms = gl.getQueryParameter(this.venter, gl.QUERY_RESULT) / 1e6;
            if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && !this.gammel && ms > 0 && ms < 500) {
                this.ms = this.n++ ? this.ms * 0.7 + ms * 0.3 : ms;
            }
            this.gammel = false;
            gl.deleteQuery(this.venter);
            this.venter = null;
        }
        if (++this.nr % 9) return;
        this.venter = gl.createQuery();
        if (!this.venter) return;
        gl.beginQuery(ext.TIME_ELAPSED_EXT, this.venter);
        this.maaler = true;
    }
    stopp() {
        if (!this.maaler) return;
        this.maaler = false;
        this.gl.endQuery(this.ext!.TIME_ELAPSED_EXT);
    }
}

export type Fartsvalg = {
    /** Flest piksler per piksel på skjermen. */
    maks: number;
    /** Er lyskjeden på? Da kan ledd slås av. */
    rik: boolean;
    /** Er det det enkleste bildet? Da finnes det ikke noe å bytte til. */
    enkel?: boolean;
};
export type Dom = {
    skala: number;
    /** Slå av ett ledd i lyskjeden. */
    spar: boolean;
    /** 1: neste gang bør bildet være enklere. 2: eleven har så vidt begynt, så vi bytter nå. */
    ned: 0 | 1 | 2;
    /** Selv det enkleste bildet går tregt. Da må skyggene vekk også. */
    nod: boolean;
    /** Det går så lett at et finere bilde kan foreslås. */
    opp: boolean;
};
/** Et opphold så langt er en annen fane eller en maskin i dvale. Kommer flere på rad, er maskinen treg. */
const OPPHOLD = 400,
    /** Et bilde tar 16,7 ms når det går i 60. Er det lenger enn dette i snitt, mister vi noen. */
    GLATT = 18.8,
    /** Skjermkortet skal være ferdig på så mange millisekunder, så det er litt å gå på. */
    MAAL = 13,
    /** Finere enn dette ofrer vi for å komme helt opp i 60. Grovere blir bildet bare når det hakker. */
    FINT_NOK = 0.75,
    /** Så lenge etter starten bytter vi bilde med en gang, i millisekunder. */
    NY = 60_000;

/** Tar inn tida mellom bildene og sier hva som bør endres. Ren regning, så den kan prøves uten skjerm. */
export class Fartsvakt {
    private l: number[] = [];
    private t = 0;
    private alder = 0;
    private hull = 0;
    private tregt = 0;
    private lett = 0;
    private spart = 0;
    private sagt = false;
    private foreslaatt = false;
    /** Så skarpt har det vært for tungt, og så lenge til vi prøver det igjen. */
    private forTungt = 9;
    private vent = 0;
    private venting = 30_000;
    /** Da vi sist tok bort piksler for å nå 60: hvor lang tid et bilde tok, og hvor skarpt det var. */
    private prove: { s: number; skala: number; ganger: number } | null = null;
    /** Så lenge til vi prøver igjen, når det viste seg at færre piksler ikke hjalp. */
    private nytteloest = 0;
    private readonly v: Fartsvalg;
    constructor(v: Fartsvalg) {
        this.v = v;
    }
    /** `ms` siden forrige bilde, og `kort` er tida skjermkortet brukte (0 om vi ikke vet). */
    maal(ms: number, kort: number, skala: number, skjerm: number): Dom | null {
        if (ms > OPPHOLD) {
            if (++this.hull < 3) {
                this.l.length = this.t = 0;
                return null;
            }
            ms = Math.min(ms, 2000);
        } else this.hull = 0;
        const { l } = this;
        l.push(ms);
        this.t += ms;
        this.alder += ms;
        if (l.length < 60 && (this.t < 1500 || l.length < 3)) return null;
        // De tregeste bildene er noe som ble bygd akkurat da. Vi vil vite hvordan det går til vanlig.
        l.sort((a, b) => a - b);
        const n = Math.ceil(l.length * 0.85),
            s = l.slice(0, n).reduce((a, b) => a + b) / n,
            tid = this.t,
            { maks, rik, enkel } = this.v,
            ut: Dom = { skala, spar: false, ned: 0, nod: false, opp: false };
        l.length = this.t = 0;
        this.vent -= tid;
        this.nytteloest -= tid;
        // Bruker skjermkortet bare en del av tida, er det noe annet som holder igjen. Det kan være
        // prosessoren, eller nettleseren som sparer strøm.
        const kortetErTregt = !kort || kort > s * 0.6;
        if (s > 27 && kortetErTregt) {
            this.prove = null;
            // På Høy og Ultra tas pynten før bildet blir grovt.
            if (rik && skala <= 0.8 && this.spart < 3) {
                ut.spar = true;
                this.spart++;
            } else ut.skala = Math.max(0.55, skala * (s > 45 ? 0.75 : 0.85));
            // Vi var nettopp oppe og prøvde. Da venter vi dobbelt så lenge til neste gang.
            if (skala >= this.forTungt * 0.97) this.venting = Math.min(480_000, this.venting * 2);
            this.forTungt = Math.min(this.forTungt, skala);
            this.vent = this.venting;
        } else if (s > GLATT && s <= 27 && kortetErTregt) this.motSeksti(s, kort, skala, ut);
        else if (s < 17.5 && (!kort || kort < 11)) {
            this.prove = null;
            // Vet vi hvor mye kortet har å gå på, tar vi det i ett steg.
            const steg = kort ? klem(Math.sqrt((MAAL - 1) / kort), 1, 1.25) : 1.08,
                opp = Math.min(skjerm, maks, skala * steg);
            if (opp < this.forTungt * 0.97 || this.vent <= 0) ut.skala = opp;
        }
        // Så tregt at færre piksler ikke er nok, to ganger på rad.
        this.tregt = s > 55 || (s > 36 && skala < 0.8) ? this.tregt + 1 : 0;
        if (this.tregt >= 2 && !this.sagt) {
            this.sagt = true;
            if (enkel) ut.nod = true;
            else ut.ned = this.alder < NY ? 2 : 1;
        }
        // Rolige målinger lenge, med full oppløsning, og skjermkortet er for det meste ledig.
        this.lett =
            s < 17.5 && ut.skala >= Math.min(skjerm, maks) - 0.02 && kort > 0 && kort < 4.5
                ? this.lett + tid
                : 0;
        if (this.lett > 12_000 && !this.foreslaatt) ut.opp = this.foreslaatt = true;
        return ut;
    }
    /** Mellom 37 og 60 bilder i sekundet: litt færre piksler, så lenge det hjelper og bildet er fint nok. */
    private motSeksti(s: number, kort: number, skala: number, ut: Dom) {
        if (this.nytteloest > 0 || skala <= FINT_NOK) return;
        const p = this.prove;
        // To forsøk uten at det gikk fortere. Da var det ikke pikslene, og eleven får dem tilbake.
        if (p && s > p.s * 0.95 && p.ganger >= 2) {
            ut.skala = p.skala;
            this.prove = null;
            this.nytteloest = 180_000;
            return;
        }
        this.prove = p
            ? { s: Math.max(p.s, s), skala: p.skala, ganger: p.ganger + 1 }
            : { s, skala, ganger: 1 };
        ut.skala = Math.max(
            FINT_NOK,
            skala * (kort ? klem(Math.sqrt(MAAL / kort), 0.75, 0.95) : 0.9)
        );
        if (skala >= this.forTungt * 0.97) this.venting = Math.min(480_000, this.venting * 2);
        this.forTungt = Math.min(this.forTungt, skala);
        this.vent = this.venting;
    }
}

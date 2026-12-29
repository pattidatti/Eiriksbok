// Passer på farten: færre piksler når maskinen strever, så ett og ett ledd av, og til slutt et enklere
// bilde. Går det lett, foreslås et finere bilde. Det byttes aldri av seg selv oppover, og det som var for
// tungt én gang, prøves ikke igjen med det første. Ellers ville bildet hoppet fram og tilbake.

import type * as T from 'three';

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
    /** Hvert tjuende bilde måles. Svaret kommer noen bilder senere. */
    start() {
        const { gl, ext } = this;
        if (!ext) return;
        if (this.venter) {
            if (!gl.getQueryParameter(this.venter, gl.QUERY_RESULT_AVAILABLE)) return;
            const ms = gl.getQueryParameter(this.venter, gl.QUERY_RESULT) / 1e6;
            if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && ms > 0 && ms < 500) {
                this.ms = this.n++ ? this.ms * 0.8 + ms * 0.2 : ms;
            }
            gl.deleteQuery(this.venter);
            this.venter = null;
        }
        if (++this.nr % 20) return;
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
        if (s > 27) {
            // På Høy og Ultra tas pynten før bildet blir grovt.
            if (rik && skala <= 0.8 && this.spart < 3) {
                ut.spar = true;
                this.spart++;
            } else ut.skala = Math.max(0.55, skala * (s > 45 ? 0.75 : 0.85));
            // Vi var nettopp oppe og prøvde. Da venter vi dobbelt så lenge til neste gang.
            if (skala >= this.forTungt * 0.97) this.venting = Math.min(480_000, this.venting * 2);
            this.forTungt = Math.min(this.forTungt, skala);
            this.vent = this.venting;
        } else if (s < 17.5 && (!kort || kort < 11)) {
            const opp = Math.min(skjerm, maks, skala * 1.08);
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
}

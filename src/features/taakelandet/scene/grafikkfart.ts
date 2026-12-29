// Passer på farten: færre piksler når maskinen strever, så ett og ett ledd av, og til slutt et enklere
// bilde neste gang. Går det lett, foreslås et finere bilde. Det byttes aldri av seg selv oppover.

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
};
export type Dom = {
    skala: number;
    /** Slå av ett ledd i lyskjeden. */
    spar: boolean;
    /** 1: neste gang bør bildet være enklere. 2: det går så tregt at vi bytter med en gang. */
    ned: 0 | 1 | 2;
    /** Det går så lett at et finere bilde kan foreslås. */
    opp: boolean;
};
/** Tar inn tida mellom bildene og sier hva som bør endres. Ren regning, så den kan prøves uten skjerm. */
export class Fartsvakt {
    private n = 0;
    private t = 0;
    private tregt = 0;
    private lett = 0;
    private elendig = 0;
    private spart = 0;
    private foreslaatt = false;
    private readonly v: Fartsvalg;
    constructor(v: Fartsvalg) {
        this.v = v;
    }
    /** `ms` siden forrige bilde, `kort` er tida skjermkortet brukte (0 om vi ikke vet), `spilt` er sekunder. */
    maal(ms: number, kort: number, skala: number, skjerm: number, spilt: number): Dom | null {
        // Et langt opphold er en annen fane eller en maskin i dvale, ikke et tregt bilde.
        if (ms > 400) {
            this.n = this.t = 0;
            return null;
        }
        this.n++;
        this.t += ms;
        if (this.n < 90 && this.t < 5000) return null;
        const s = this.t / this.n,
            { maks, rik } = this.v,
            ut: Dom = { skala, spar: false, ned: 0, opp: false };
        this.n = this.t = 0;
        if (s > 27) {
            // På Høy og Ultra tas pynten før bildet blir grovt.
            if (rik && skala <= 0.8 && this.spart < 3) {
                ut.spar = true;
                this.spart++;
            } else ut.skala = Math.max(0.55, skala * 0.85);
        } else if (s < 17.5 && (!kort || kort < 11))
            ut.skala = Math.min(skjerm, maks, skala * 1.08);
        this.tregt = s > 34 && ut.skala < 0.75 && spilt > 8 ? this.tregt + 1 : 0;
        if (this.tregt === 2) ut.ned = 1;
        this.elendig = rik && s > 75 ? this.elendig + 1 : 0;
        if (this.elendig === 2 && spilt < 60) ut.ned = 2;
        // Tre rolige målinger på rad med full oppløsning, og skjermkortet er for det meste ledig.
        this.lett =
            s < 17.5 && ut.skala >= Math.min(skjerm, maks) - 0.02 && kort > 0 && kort < 4.5
                ? this.lett + 1
                : 0;
        if (this.lett === 8 && !this.foreslaatt) ut.opp = this.foreslaatt = true;
        return ut;
    }
}

// Når du får noe stort, skal du se det på deg selv: vinduet lukker seg, kameraet går rundt og ser på deg
// forfra, og du tar det på deg foran øynene dine. Begynner du å gå, er det slutt med en gang.

import { lyd } from './lyd';
import { klem } from './regler/tall';
import { grad, METALL, type Utstyr } from './regler/ting';
import type { Spill } from './spill';

/** Så lenge varer det, og så lenge ser du deg selv som før. Kameraet må rekke fram først. */
const TID = 3.3,
    PAA = 0.75;
/** Det du svinger i lufta. Resten snur du deg rundt for å vise fram. */
const HANDA = ['vaapen', 'oks', 'hakke'];

export class Feiring {
    private s: Spill;
    private igjen = 0;
    /** Det nye, og veien du står når kameraet ser på deg. */
    private nytt: keyof Utstyr | null = null;
    private vei = 0;
    /** Kameraet ser på deg nå. */
    private viser = false;
    constructor(s: Spill) {
        this.s = s;
    }
    get naa() {
        return this.igjen > 0;
    }
    /** `nytt` er plassen på kroppen, og `fra` er trinnet du hadde der. Uten dem er det noe du har klart, og da vinker du. */
    start(navn: string, under: string, ikon: string, nytt: keyof Utstyr | null = null, fra = 0) {
        const { s } = this,
            { jeg: j, kamera: K } = s;
        s.vindu(null);
        s.tavle.nyttSted(navn, under, ikon);
        lyd('seier', 0.9);
        this.slutt();
        this.igjen = TID;
        this.viser = true;
        this.nytt = nytt;
        // Et øyeblikk til ser du ut som før.
        if (nytt) j.utstyr = { ...s.sp.utstyr, [nytt]: fra };
        const v = (this.vei = this.fritt());
        K.speil = true;
        K.midt = v;
        j.vilR = v;
        s.folk.skjul = (f) => {
            if (f === j) return false;
            const fram = (f.x - j.x) * Math.sin(v) + (f.z - j.z) * Math.cos(v),
                side = Math.abs((f.x - j.x) * Math.cos(v) - (f.z - j.z) * Math.sin(v));
            return fram > -0.6 && fram < 6 && side < 1.2;
        };
    }
    /** Nå sitter det der. */
    private taPaa() {
        const { s, nytt } = this,
            j = s.jeg;
        if (!nytt) {
            j.gjor = 'vinke';
            return this.gnister(24);
        }
        const u = (j.utstyr = s.sp.utstyr),
            f = METALL[grad(u[nytt])];
        j.kvetsj = -0.3;
        j.blink = 0.13;
        this.gnister(30, [f, '#fff6d8', f, '#ffd873']);
        lyd('plukk', 0.9);
        if (HANDA.includes(nytt)) this.tilHaanda();
    }
    private tilHaanda() {
        const { s, nytt } = this,
            j = s.jeg;
        j.holder =
            nytt === 'vaapen'
                ? s.sp.utstyr.vaapen > 1
                    ? 'sverd'
                    : 'klubbe'
                : (nytt as 'oks' | 'hakke');
        s.siden = 0;
    }
    /** Den kanten der det er plass til kameraet, og helst den du ser fra nå. */
    private fritt() {
        const { s } = this,
            { jeg: j, kamera: K } = s;
        let best = K.vend + Math.PI,
            plass = -1;
        for (const u of [0.12, -0.5, 0.7, -1.1, 1.3, -1.7, 1.9, -2.4, 2.6, 3.2]) {
            const v = K.vend + Math.PI + u;
            let d = 0.8;
            for (; d < 4; d += 0.4) {
                const p = { x: j.x + Math.sin(v) * d, z: j.z + Math.cos(v) * d },
                    { x, z } = p;
                s.kolliderer(p, 0.4);
                if (Math.hypot(p.x - x, p.z - z) > 0.05) break;
            }
            if (d > plass + 0.5) {
                best = v;
                plass = d;
            }
        }
        return best;
    }
    private gnister(n: number, farger = ['#ffcf4a', '#fff2b0', '#8fe0ff', '#ff9fb0']) {
        const { s } = this,
            j = s.jeg;
        s.effekter.sprut(j.x, j.y + 1.3, j.z, n, farger, {
            fart: 4.6,
            opp: 7,
            s: 0.15,
            liv: 1.5,
            glo: true,
        });
    }
    steg(dt: number) {
        if (this.igjen <= 0) return;
        const { s } = this,
            j = s.jeg,
            for_ = TID - this.igjen;
        this.igjen -= dt;
        const t = TID - this.igjen,
            naa = (q: number) => for_ < q && t >= q;
        if (naa(PAA)) this.taPaa();
        if (HANDA.includes(this.nytt!)) {
            // To hogg i lufta, så du ser det nye i hånda.
            for (const q of [1.25, 2])
                if (naa(q)) {
                    this.tilHaanda();
                    j.kombo = q < 2 ? 1 : 2;
                    j.slag = 0;
                    lyd('sving', 0.7);
                }
        } else if (this.nytt) {
            // En runde rundt deg selv, så du ser hvordan det er bakfra.
            const q = klem((t - PAA - 0.25) / 1.35, 0, 1);
            j.vilR = this.vei + q * q * (3 - 2 * q) * Math.PI * 2;
            if (naa(2.45)) j.gjor = 'vinke';
        }
        if (this.igjen <= 0 || s.farten >= 1.2 || s.nede > 0 || s.fiender.fare >= 0.4) this.slutt();
    }
    private slutt() {
        const { s } = this;
        if (!this.viser) return;
        this.viser = false;
        this.igjen = 0;
        this.nytt = null;
        s.jeg.utstyr = s.sp.utstyr;
        s.kamera.speil = false;
        s.folk.skjul = null;
        s.jeg.gjor = null;
    }
}

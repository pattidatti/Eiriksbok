// Når du får noe stort, skal du se det på deg selv: vinduet lukker seg, kameraet går rundt og ser på deg
// forfra, og først etterpå er det videre. Begynner du å gå, er det slutt med en gang.

import { lyd } from './lyd';
import type { Spill } from './spill';

const TID = 2.9;

export class Feiring {
    private s: Spill;
    private igjen = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    get naa() {
        return this.igjen > 0;
    }
    start(navn: string, under: string, ikon?: string) {
        const { s } = this,
            { jeg: j, kamera: K } = s;
        s.vindu(null);
        s.tavle.nyttSted(navn, under, ikon);
        lyd('seier', 0.9);
        this.igjen = TID;
        const v = this.fritt();
        K.speil = true;
        K.midt = v;
        j.vilR = v;
        s.folk.skjul = (f) => {
            if (f === j) return false;
            const fram = (f.x - j.x) * Math.sin(v) + (f.z - j.z) * Math.cos(v),
                side = Math.abs((f.x - j.x) * Math.cos(v) - (f.z - j.z) * Math.sin(v));
            return fram > -0.6 && fram < 6 && side < 1.2;
        };
        j.gjor = 'vinke';
        j.kvetsj = -0.2;
        this.gnister(26);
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
    private gnister(n: number) {
        const { s } = this,
            j = s.jeg;
        s.effekter.sprut(j.x, j.y + 1.3, j.z, n, ['#ffcf4a', '#fff2b0', '#8fe0ff', '#ff9fb0'], {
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
            for_ = this.igjen;
        this.igjen -= dt;
        // To hogg i lufta, så du ser det nye i hånda.
        for (const t of [2.2, 1.4])
            if (for_ > t && this.igjen <= t) {
                this.gnister(12);
                s.jeg.kombo = t > 2 ? 1 : 2;
                s.jeg.slag = 0;
                lyd('sving', 0.7);
            }
        if (this.igjen > 0 && s.farten < 1.2 && s.nede <= 0 && s.fiender.fare < 0.4) return;
        this.igjen = 0;
        s.kamera.speil = false;
        s.folk.skjul = null;
        s.jeg.gjor = null;
    }
}

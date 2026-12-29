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
        K.speil = K.midt = true;
        j.vilR = K.vend + Math.PI;
        j.gjor = 'vinke';
        j.kvetsj = -0.2;
        this.gnister(26);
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
        for (const t of [2.2, 1.5]) if (for_ > t && this.igjen <= t) this.gnister(12);
        if (this.igjen > 0 && s.farten < 1.2 && s.nede <= 0 && s.fiender.fare < 0.4) return;
        this.igjen = 0;
        s.kamera.speil = false;
        s.jeg.gjor = null;
    }
}

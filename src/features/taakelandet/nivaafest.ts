// Et nytt kampnivå: fanfare, gull rundt deg og fullt liv. Den ser etter selv, så det feires uansett om XP-en
// kom fra et slag, en prøve eller en historie.

import { lyd } from './lyd';
import { maksLiv, niva, type Spiller } from './regler/spiller';
import type { Spill } from './spill';

/** Så lenge står det på skjermen, i sekunder. */
const TID = 3.6;
/** Gnistene kommer i bølger. */
const BOLGER = [0, 0.3, 0.65, 1.1];

export class Nivaafest {
    private s: Spill;
    private sett: Spiller | null = null;
    private n = 0;
    private t = TID;
    private id = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    steg(dt: number) {
        const { s } = this,
            n = niva(s.sp, 'slaas');
        // En annen figur (hentet med kode, eller begynt på nytt) har ikke gått opp.
        if (s.sp !== this.sett) {
            this.sett = s.sp;
            this.n = n;
        }
        if (this.t < TID) this.gaa(dt);
        // Vent til gaven eller navnet på stedet er borte, så det ikke ligger to ting oppå hverandre.
        if (n <= this.n || s.nede > 0 || s.feiring.naa || s.tavle.s.sted?.fest) return;
        const fra = this.n;
        this.n = n;
        this.t = 0;
        s.sp.liv = maksLiv(s.sp);
        s.tavle.sett({ opp: { n, fra, id: ++this.id } });
        lyd('niva', 1);
        lyd('dunk', 0.6);
        s.kamera.stot(0.22);
        this.gnister();
    }
    private gaa(dt: number) {
        const for_ = this.t,
            t = (this.t += dt);
        if (BOLGER.some((q) => q > 0 && for_ < q && t >= q)) this.gnister();
        if (t >= TID) this.s.tavle.sett({ opp: null });
    }
    private gnister() {
        const { s } = this,
            j = s.jeg,
            farger = ['#ffcf4a', '#fff2b0', '#ffe27a', '#ffffff'];
        s.effekter.sprut(j.x, j.y + 0.3, j.z, 40, farger, {
            fart: 2,
            opp: 11,
            s: 0.2,
            liv: 1.4,
            g: 6,
            glo: true,
        });
        s.effekter.sprut(j.x, j.y + 1.3, j.z, 26, farger, {
            fart: 7,
            opp: 3,
            s: 0.15,
            liv: 0.9,
            g: 7,
            glo: true,
        });
    }
}

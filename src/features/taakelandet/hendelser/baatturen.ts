// Turen fra øya til fastlandet. Øya kaller `start()` når eleven går om bord i den ferdige båten.

import { gjor } from '../regler/spiller';
import { BRYGGA } from '../regler/oya';
import type { Spill } from '../spill';

export class Baatturen {
    private s: Spill;
    /** Er eleven på sjøen akkurat nå? Da skal ingenting annet på øya skje. */
    paaSjoen = false;
    constructor(s: Spill) {
        this.s = s;
    }
    start() {
        const { s } = this;
        if (s.sp.gjort.iland) return;
        gjor(s.sp, 'iland');
        gjor(s.sp, 'landet');
        s.flyttTil(BRYGGA.x, BRYGGA.z, Math.PI / 2);
        s.nett?.lagre();
        s.tavle.endret();
    }
    /** Kalles hvert bilde. */
    steg(dt: number) {
        void dt;
    }
}

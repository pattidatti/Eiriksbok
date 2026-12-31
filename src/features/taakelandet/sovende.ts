// Det som sover, og deg som lister deg innpå. Løper du, slutter det å snorke, rører på seg og grynter. Står du
// stille, sovner det igjen. Som stoppdans: ingen trenger å forklare hvordan man sniker.
//
// Reglene står i regler/kryp.ts (`uro`). Her er bare det du ser og hører.

import { lyd } from './lyd';
import { ARTER, URO, uro, type Kryp } from './regler/kryp';
import { klem } from './regler/tall';
import type { Spill } from './spill';
import { villyd } from './villyd';

const GRYNT = ['Hm?', 'Hrmf …', 'Hvem der?', 'Mm … mat?'];

export class Sovende {
    private s: Spill;
    /** Hvor urolig det er. Vi teller selv, for tjeneren sender ikke tallet. */
    private n = 0;
    private grynter = false;
    private nr = 0;
    private vink = false;
    private sagt = false;
    private naa = false;
    constructor(s: Spill) {
        this.s = s;
    }
    /** Svarer ja mens det sover tungt, så den som kaller, kan la det snorke. */
    steg(dt: number, k: Kryp, folk: { x: number; z: number; fart?: number }[], vet = 0): boolean {
        const { s } = this,
            d = Math.hypot(k.x - s.jeg.x, k.z - s.jeg.z),
            y = s.gulv(k.x, k.z),
            syn = s.fiender.syn.get(k.id);
        this.n = Math.max(0, vet, this.n + uro(folk, k) * dt);
        if (syn) syn.uro = klem(this.n / URO.vaakner, 0, 1);
        if (!this.vink && d < 24) {
            this.vink = true;
            // Den som har klart det to ganger, vet hvordan.
            if ((s.sp.gjort.overrumplet ?? 0) < 2)
                s.tavle.si(
                    'Det sover! Gå litt om gangen, og stå stille når det grynter.',
                    'vanlig'
                );
        }
        if (!this.grynter && this.n > URO.grynt) {
            this.grynter = true;
            villyd(s, 'stonn', k.x, k.z, 0.8, 60);
            s.tall.vis(GRYNT[this.nr++ % GRYNT.length], k.x, y + 2.7, k.z, 'tale', 1, 1.6, k);
            if (d < 20) s.kamera.stot(0.06);
            if (!this.sagt && !s.sp.gjort.overrumplet) {
                this.sagt = true;
                s.tavle.si('Det hørte deg løpe. Stå stille til det snorker!', 'varsel');
            }
        } else if (this.grynter && this.n <= 0.02) {
            this.grynter = false;
            lyd('snork', klem(1 - d / 40, 0.15, 0.9));
            s.tall.vis('Zzz', k.x, y + 2.6, k.z, 'ord', 1.3, 2);
        }
        // Nå er du nær nok.
        if (!this.naa && d < ARTER[k.dyr].r * (k.stor ?? 1) + 1.7) {
            this.naa = true;
            s.tall.vis('Nå!', k.x, y + 3.1, k.z, 'ord', 1.7, 1.3);
        }
        return !this.grynter;
    }
}

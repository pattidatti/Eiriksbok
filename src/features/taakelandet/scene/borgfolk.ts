// Folkene i borgen på høyden: Ragna som hogger stein, vaktene på muren og de som steller i borggården.

import type * as T from 'three';
import { naboene, type Nabo } from '../regler/naboer';
import { stoff } from './bygg';
import type { Figur, Folk, Utseende } from './figur';
import { Landsbyliv } from './landsbyliv';

/** Så nær må du være før de tegnes, og så nær før noen snakker til deg. */
const SES = 120,
    SNAKK = 4.5,
    /** Så lenge er det mellom hver ting en person sier. */
    PAUSE = 7;
const RAGNA: Utseende = {
    kjole: '#8a6a4a',
    bukse: '#4f4638',
    hud: '#e8b48c',
    haar: '#5a3626',
    hode: 'hale',
    bygning: 'hogd',
};
export class Borgfolk {
    private liv: Landsbyliv | null = null;
    private borg: Nabo | undefined = naboene().find((n) => n.folk);
    private til: T.Object3D;
    private si: (f: Figur, tekst: string) => void;
    private vent = 0;
    private nr = 0;
    private naer = false;
    constructor(til: T.Object3D, si: (f: Figur, tekst: string) => void) {
        this.til = til;
        this.si = si;
    }
    steg(dt: number, jeg: { x: number; y: number; z: number }, klokke: number) {
        const { borg } = this;
        this.naer = !!borg && Math.hypot(borg.x - jeg.x, borg.z - jeg.z) < SES;
        if (!borg || !this.naer) return;
        if (!this.liv) {
            this.liv = new Landsbyliv(this.til, stoff());
            this.liv.flytt(
                borg.folk!.map((p) => (p.sier ? { ...p, ser: RAGNA } : p)),
                borg.honer ?? []
            );
        }
        this.liv.steg(dt, jeg, klokke);
        this.vent -= dt;
        if (this.vent > 0) return;
        for (const p of this.liv.boere)
            if (
                p.sier &&
                this.liv.ute(p, klokke) &&
                Math.abs(p.f.y - jeg.y) < 2 &&
                Math.hypot(p.f.x - jeg.x, p.f.z - jeg.z) < SNAKK
            ) {
                this.si(p.f, p.sier[this.nr++ % p.sier.length]);
                this.vent = PAUSE;
                return;
            }
    }
    tegn(folk: Folk, klokke: number) {
        if (this.naer) this.liv?.tegn(folk, klokke);
        else this.liv?.skjul();
    }
    dispose() {
        this.liv?.dispose();
    }
}

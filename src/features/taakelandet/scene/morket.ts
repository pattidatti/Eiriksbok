// Mørket ser på deg. Går du om natta uten lys i nærheten, tar natta deg oppover en trapp (TRAPP i
// regler/regissor.ts): først lyser det øyne mellom trærne. De slukner når du ser rett på dem eller går mot
// dem. Så hører du noe: kvister som knekker bak deg, noe som puster, ulver som svarer hverandre stadig
// nærmere. Alt dette er bare lyder og lys. Så kommer det noe på ordentlig, fra hendelser/natta.ts.

import * as T from 'three';
import { bakke, vannflate, veiVed } from '../regler/kart';
import { TRAPP } from '../regler/regissor';
import { bland, klem, vinkel } from '../regler/tall';
import type { Spill } from '../spill';
import { villyd } from '../villyd';
import { felles } from './bygg';
import type { Myk } from './myk';

const R = Math.random,
    FARGER = ['#ffc23a', '#ffc23a', '#d8ff6a', '#ff7a4a'].map((c) => new T.Color(c));
type Par = {
    x: number;
    z: number;
    /** Høyden over bakken, og avstanden mellom øynene. */
    h: number;
    b: number;
    farge: T.Color;
    vis: number;
    sett: number;
    liv: number;
    blunk: number;
};
export class Morket {
    private s: Spill;
    private oyne: Par[] = [];
    private vent = 4;
    private uling = 18;
    private bak = 3;
    private svar: { x: number; z: number; t: number; v: number } | null = null;
    constructor(s: Spill) {
        this.s = s;
    }
    /** `morke` er hvor høyt opp i trappa du er, i sekunder. `stille` når en hendelse eier øyeblikket. */
    steg(dt: number, morke: number, stille: boolean) {
        const { s } = this,
            j = s.jeg,
            natt = felles.natt.value,
            lyst = s.fiender.lys.some((b) => Math.hypot(b.x - j.x, b.z - j.z) < b.r + 4),
            ute = natt > 0.55 && !stille && Math.hypot(j.x, j.z) > 110;
        // Ved bålet ser du flere øyne enn ellers. De tør bare ikke komme nærmere.
        const opp = klem((morke - TRAPP.oyne) / (TRAPP.folger - TRAPP.oyne), 0, 1),
            mange = !ute ? 0 : lyst ? 4 : morke < TRAPP.oyne ? 0 : Math.round(1 + opp * 5);
        if ((this.vent -= dt) < 0) {
            this.vent = bland(2.2, 0.8, opp) + R() * 1.6;
            if (this.oyne.length < mange) this.nytt(lyst);
        }
        for (const o of this.oyne) {
            const v = Math.atan2(o.x - j.x, o.z - j.z),
                d = Math.hypot(o.x - j.x, o.z - j.z),
                ser = Math.abs(vinkel(s.kamera.vend, v)) < 0.3;
            o.liv -= dt;
            o.sett = ser ? o.sett + dt : Math.max(0, o.sett - dt * 0.5);
            const bort = o.liv < 0 || o.sett > 2.4 || d < 13 || !ute;
            if (bort) o.liv = Math.min(o.liv, 0);
            o.vis = klem(o.vis + (bort ? -dt * 6 : dt * 0.7), 0, 1);
            // Der noe slukner nær deg, knekker det en kvist.
            if (d < 13 && o.vis > 0.9) villyd(s, 'knekk', o.x, o.z, 0.8, 40);
        }
        this.oyne = this.oyne.filter((o) => o.liv > 0 || o.vis > 0);
        if (this.svar && (this.svar.t -= dt) < 0) {
            villyd(s, 'ul', this.svar.x, this.svar.z, this.svar.v, 260);
            this.svar = null;
        }
        // Noe går bak deg. Det stopper når du snur deg.
        if (ute && !lyst && morke > TRAPP.lyder && (this.bak -= dt) < 0) {
            this.bak = bland(4.5, 2, opp) + R() * 2;
            const v = s.kamera.vend + Math.PI + (R() - 0.5) * 1.4,
                d = bland(26, 12, opp),
                lyd = R() < 0.62 ? 'knekk' : R() < 0.6 ? 'snufs' : 'knurr';
            villyd(s, lyd, j.x + Math.sin(v) * d, j.z + Math.cos(v) * d, 0.55 + opp * 0.4, 45);
        }
        if (!ute || (this.uling -= dt * (1 + opp * 1.6)) > 0) return;
        this.uling = 26 + R() * 44;
        const v = R() * 6.28,
            w = v + 1.6 + R() * 2,
            d = bland(115, 60, opp);
        villyd(s, 'ul', j.x + Math.sin(v) * d, j.z + Math.cos(v) * d, 0.8, 260);
        this.svar = {
            x: j.x + Math.sin(w) * (d + 40),
            z: j.z + Math.cos(w) * (d + 40),
            t: 3 + R() * 2.5,
            v: 0.7,
        };
    }
    private nytt(lyst: boolean) {
        const { s } = this,
            j = s.jeg;
        for (let n = 0; n < 8; n++) {
            // Helst i kanten av det du ser, så du oppdager dem idet du snur deg.
            const v = s.kamera.vend + (R() < 0.5 ? -1 : 1) * (0.35 + R() * 1.5),
                d = (lyst ? 17 : 23) + R() * 15,
                x = j.x + Math.sin(v) * d,
                z = j.z + Math.cos(v) * d;
            if (
                vannflate(x, z) > bakke(x, z) - 0.2 ||
                veiVed(x, z).d < 9 ||
                Math.abs(bakke(x, z) - bakke(j.x, j.z)) > 7 ||
                s.fiender.lys.some((b) => Math.hypot(b.x - x, b.z - z) < b.r + 3)
            )
                continue;
            const stor = R() < 0.18;
            this.oyne.push({
                x,
                z,
                h: stor ? 2.6 : 0.7 + R() * 0.7,
                b: stor ? 0.36 : 0.15 + R() * 0.06,
                farge: FARGER[Math.floor(R() * FARGER.length)],
                vis: 0,
                sett: 0,
                liv: 9 + R() * 14,
                blunk: R() * 9,
            });
            return;
        }
    }
    tegn(glo: Myk) {
        const t = felles.tid.value,
            j = this.s.jeg;
        for (const o of this.oyne) {
            const a = Math.sin(t * 1.4 + o.blunk) > 0.965 ? 0 : o.vis;
            if (a <= 0) continue;
            const v = Math.atan2(o.x - j.x, o.z - j.z),
                y = bakke(o.x, o.z) + o.h;
            for (const e of [-o.b, o.b]) {
                const x = o.x + Math.cos(v) * e,
                    z = o.z - Math.sin(v) * e;
                glo.legg(x, y, z, o.b * 1.35, o.farge, a, { glo: 1 });
                glo.legg(x, y, z, o.b * 4, o.farge, a * 0.3, { glo: 1 });
            }
        }
    }
}

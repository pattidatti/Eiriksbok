// Lander eleven i skogen i stedet for på enga, har tyvene mistet mynter hele veien dit.
// Da er det alltid noe rett foran deg, og sporet viser veien uten et ord om det.

import { ENGA, paaUtkikken } from './apning';
import { lyd } from './lyd';
import { bakke, vannflate } from './regler/kart';
import { gjor } from './regler/spiller';
import { felles } from './scene/bygg';
import type { Spill } from './spill';

/** Lander du så nær enga, ser du den. Da trengs det ikke noe spor. */
const LANGT = 62,
    /** Så langt er det mellom myntene, og så mange er det på det meste. */
    MELLOM = 6,
    MANGE = 24;

export class Myntspor {
    private s: Spill;
    private mynter: { x: number; y: number; z: number }[] = [];
    constructor(s: Spill) {
        this.s = s;
    }
    steg() {
        const { s } = this,
            { jeg: j, sp } = s,
            g = sp.gjort;
        if (!g.myntspor && g.landet && !g.tyver && !g.skjote && !g.teig && !s.hule) this.legg();
        if (!this.mynter.length || s.hule) return;
        this.mynter = this.mynter.filter((m) => {
            if (Math.hypot(m.x - j.x, m.z - j.z) > 1.9 || Math.abs(m.y - j.y) > 3) return true;
            s.faPenger(1, m.x, m.y, m.z);
            return false;
        });
    }
    private legg() {
        const { s } = this,
            j = s.jeg,
            dx = ENGA.x - j.x,
            dz = ENGA.z - j.z,
            d = Math.hypot(dx, dz);
        if (s.kropp.modus !== 'gaa' || j.y > bakke(j.x, j.z) + 1 || paaUtkikken(j) || d < 20)
            return;
        gjor(s.sp, 'myntspor');
        if (d < LANGT) return;
        const n = Math.min(MANGE, Math.floor((d - 24) / MELLOM)),
            mellom = (d - 24) / n;
        for (let i = 0; i < n; i++) {
            // De løp ikke helt rett. Sporet bukter seg litt mellom trærne.
            const l = 5 + i * mellom,
                b = Math.sin(i * 1.3) * 1.8,
                p = { x: j.x + (dx * l + dz * b) / d, z: j.z + (dz * l - dx * b) / d };
            s.kolliderer(p, 0.8);
            const y = bakke(p.x, p.z);
            if (vannflate(p.x, p.z) > y - 0.1) continue;
            // Der de løp, er buskene trampet ned.
            for (const t of [...s.natur.naert(p.x, p.z, 3.8)])
                if (t.slag === 'busk') s.natur.rydd(t.x, t.z, 0.1);
            this.mynter.push({ x: p.x, y: y + 1.25, z: p.z });
        }
        lyd('mynt', 0.5);
        s.tavle.si('Noen har mistet mynter her. Se hvor de fører!');
    }
    tegn() {
        const { villmark, jeg: j } = this.s,
            t = felles.tid.value;
        for (const m of this.mynter)
            if (Math.hypot(m.x - j.x, m.z - j.z) < 70)
                // Store og høyt oppe, så gresset ikke gjemmer dem.
                villmark.leder.mynt(m.x, m.y + Math.sin(t * 2.4 + m.x) * 0.14, m.z, 2.1);
    }
}

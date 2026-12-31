// Hvilken vei eleven er vendt når musa og tastene styrer. Reglene er fra World of Warcraft, men Q og E er
// ikke med: de spiser og bruker.
//   Høyre museknapp holdt: figuren snur seg dit kameraet ser. A og D går sidelengs.
//   Venstre museknapp holdt: bare kameraet flytter seg. Figuren går videre dit den er vendt.
//   Begge knappene: du løper fram, og styrer med musa.
//   A og D uten mus: du snur deg, og kameraet blir med. S går baklengs.
//   To fingre på trackpaden: kameraet snur seg, og går du, går du dit det ser.
// På berøring gjelder ikke dette. Der går du dit spaken peker, sett fra kameraet.

import type { Modus } from './kropp';
import { klem, vinkel } from './regler/tall';
import type { Figur } from './scene/figur';
import type { Kamera } from './scene/kamera';
import type { Styring } from './styring';

/** En halv omdreining i sekundet, som i WoW. */
const SNUFART = Math.PI;
/** Baklengs går det saktere. */
export const BAKLENGS = 0.64;
/** Hvor mye kameraet svinger når musa flytter seg ett punkt. */
const MUSFART = 0.0052;

export class Front {
    v = Math.PI;
    /** Tastene og musa styrer, ikke spaken. */
    paa = false;
    /** Du går baklengs, så beina går motsatt vei. */
    bak = false;
    private gikk = false;
    private flyttet = false;

    /** Noe annet snudde eleven: en dør, et vertshus eller et speil. */
    sett(r: number) {
        this.v = r;
        this.gikk = false;
        this.flyttet = true;
    }
    steg(dt: number, s: Styring, kam: Kamera, j: Figur, modus: Modus) {
        kam.vend -= s.blikk.x * MUSFART;
        s.blikk.x = 0;
        const { x, y } = s.gaa,
            gaar = Math.hypot(x, y) > 0.05;
        this.bak = false;
        if (this.flyttet || s.medSpak) s.blikketLeder = false;
        this.flyttet = false;
        if (s.medSpak) {
            this.paa = this.gikk = false;
            return;
        }
        if (gaar || s.snu || s.hoyre) this.paa = true;
        if (!this.paa) return;
        const klatrer = modus === 'klatre',
            svever = modus === 'sveve';
        if (s.blikketLeder && !klatrer && (gaar || s.snu || svever)) {
            this.v = kam.vend;
            s.blikketLeder = false;
        }
        if (klatrer) this.v = j.vilR;
        else if (s.hoyre) this.v = kam.vend;
        else if (s.snu) {
            // Vingen svinger tyngre enn beina. Kameraet skal ikke komme fram først.
            const d = -s.snu * SNUFART * (svever ? 0.55 : 1) * dt;
            this.v += d;
            if (!s.venstre) kam.vend += d;
        } else if (!gaar && !this.gikk && !svever)
            // Står du stille, og et slag eller en prat snudde deg, er det dit du er vendt nå.
            this.v = j.vilR;
        if (
            !klatrer &&
            !svever &&
            j.slag < 0 &&
            j.rull <= 0 &&
            (gaar || this.gikk || s.hoyre || s.snu)
        )
            j.vilR = this.kropp(x, y);
        this.bak = gaar && y < -0.1 && !klatrer && !svever;
        this.gikk = gaar;
        // Går du, svinger kameraet inn bak deg igjen, hvis du ikke holder det selv.
        if ((gaar || svever) && !klatrer && !s.venstre && !s.hoyre)
            kam.vend += vinkel(kam.vend, this.v) * Math.min(1, dt * 3.6);
    }
    /** Hvor kroppen er vendt: litt på skrå når du går sidelengs. Går du baklengs, er det ryggen som leder. */
    kropp(x: number, y: number) {
        if (Math.hypot(x, y) < 0.05) return this.v;
        const a = y < -0.05 ? Math.atan2(-x, -y) : Math.atan2(x, y);
        return this.v - klem(a * 0.75, -1.05, 1.05);
    }
}

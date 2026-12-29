// Alt som lever og skjer mellom stedene. Spillet har bare én av denne, og kaller den noen få ganger i
// hvert bilde. Selve innholdet ligger i egne filer:
//   regler/kjemper.ts, scene/kjemper.ts   de store som går faste runder, likt for alle
//   regler/regissor.ts, hendelser/        hendelseslederen og de små scenene den setter opp
//   regler/biter.ts, scene/biter.ts       små funn tett i tett

import type { Spill } from './spill';
import { Kjemper } from './scene/kjemper';

export class Villmark {
    readonly kjemper: Kjemper;
    constructor(s: Spill) {
        this.kjemper = new Kjemper(s);
    }
    steg(dt: number) {
        this.kjemper.steg(dt);
    }
    tegn() {
        this.kjemper.tegn();
    }
    dispose() {
        this.kjemper.dispose();
    }
}

// Første gang du er i byen, skal du få vite at kartet viser hvor folk er.

import { useFramme, useVelg } from './brukspill';
import { BYRADIUS } from './regler/kart';
import { harFaatt } from './regler/spiller';
import type { Spill } from './spill';

const trengs = (s: Spill) =>
    !s.sp.gjort.bykart &&
    !s.hule &&
    !s.kamera.flyr &&
    harFaatt(s.sp, 'kart') &&
    Math.hypot(s.jeg.x, s.jeg.z) < BYRADIUS;
/** Skal du få vite om bykartet nå? */
export const useByhint = (s: Spill) => {
    const her = useFramme(s, () => 0, trengs, 0),
        vindu = useVelg(s, (q) => !!q.tavle.s.vindu || !!q.tavle.s.flyr);
    return her && !vindu;
};

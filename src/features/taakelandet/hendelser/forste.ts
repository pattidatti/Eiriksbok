// Scenene som hører til den første timen. De kommer på faste steder i historien, og regissøren velger dem
// aldri selv. Hvem som starter dem og når, står i dagen.ts.

import { bakke } from '../regler/kart';
import type { Kort } from '../regler/regissor';
import { gjor } from '../regler/spiller';
import { lyd } from '../lyd';
import type { Scene } from './leder';

const R = Math.random;

export const ENGTYVER: Kort = {
    id: 'engtyvene',
    stemning: 'lokkende',
    tid: 'alltid',
    vekt: 0,
    hvile: 0,
    monstre: true,
};
/** To tusser har funnet kista di på enga, og får den ikke opp. Den første kampen, og den er lett. */
export const engtyvene: Scene = {
    plass: 4,
    langt: [0, 0],
    lag: (r) => {
        const s = r.s;
        for (const i of [0, 1])
            r.monster('tusse', r.x + (i ? 1.5 : -1.5), r.z + 0.4, {
                vaken: 0.35,
                stor: i ? 1.1 : 0.95,
                styrke: 0.55,
            });
        const REPLIKK = ['Åpne den!', 'Du er dum!', 'Den er min!', 'Bit i låsen!', 'Dra da!'];
        let snakk = 0.6,
            nr = 0,
            sett = false;
        return {
            steg(dt) {
                const lever = r.levende;
                if (!lever.length) {
                    if (r.tid < 0.5) return true;
                    gjor(s.sp, 'tyver');
                    lyd('fro', 0.7);
                    s.effekter.sprut(r.x, r.y + 1, r.z, 22, ['#ffe27a', '#ffffff'], {
                        fart: 3.4,
                        opp: 5,
                        s: 0.16,
                        liv: 1.1,
                        glo: true,
                    });
                    s.tavle.endret();
                    return true;
                }
                const rolig = lever.every((k) => k.t === 'ro');
                lever.forEach((k, i) => {
                    // De drar i lokket fra hver sin side.
                    const a = i * Math.PI + Math.sin(r.tid * 0.6 + i) * 0.35;
                    k.vei = {
                        x: r.x + Math.cos(a) * 1.25,
                        z: r.z + Math.sin(a) * 1.25,
                        fart: 0.35,
                    };
                    if (k.t === 'ro' && Math.hypot(k.vei.x - k.x, k.vei.z - k.z) < 0.9)
                        k.r = Math.atan2(r.x - k.x, r.z - k.z);
                });
                if (rolig && r.naer() < 70 && (snakk -= dt) < 0) {
                    snakk = 1.9 + R();
                    const k = lever[nr % lever.length];
                    r.lyd(nr % 2 ? 'knurr' : 'fnis', k.x, k.z, 0.7, 70);
                    r.si({ x: k.x, y: bakke(k.x, k.z), z: k.z }, REPLIKK[nr++ % 5], 1.7, 1.9);
                }
                // Kommer du nær, ser de deg, og da løper de mot deg begge to.
                if (!sett && r.naer() < 8.5 && s.kropp.modus !== 'sveve') {
                    sett = true;
                    for (const k of lever) k.vaken = 1;
                }
                return false;
            },
        };
    },
};

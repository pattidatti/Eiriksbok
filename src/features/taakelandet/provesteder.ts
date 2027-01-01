// Hvor du finner det en prøve trenger: malm, urter, vann, et bestemt monster, eller en benk i byen. Pila spør her.

import { porten } from './maalene';
import { BYRADIUS, LEIRTAKET, STED, bakke, leirplass, vannflate } from './regler/kart';
import { ENGA } from './regler/skog';
import { gruveMed } from './regler/gruver';
import { ryktene } from './regler/huler';
import type { Provested } from './regler/prover';
import { niva } from './regler/spiller';
import { leirenForDeg } from './regler/verden';
import type { Spill } from './spill';

type Punkt = { x: number; z: number; y?: number } | null;
/** Står det ikke noe i nærheten, går du dit det vokser mye av det. */
const HJEM: Record<string, { x: number; z: number }> = {
    leire: LEIRTAKET,
    siv: LEIRTAKET,
    silke: STED[3],
};
const naermest = <P extends { x: number; z: number }>(l: Iterable<P>, x: number, z: number) => {
    let best: P | null = null,
        d = 1e9;
    for (const q of l) {
        const a = Math.hypot(q.x - x, q.z - z);
        if (a < d) {
            d = a;
            best = q;
        }
    }
    return best;
};
/** Det nærmeste vannet du kan fiske i. Regnes ut på nytt bare når du har gått et stykke. */
const vann = { x: 1e9, z: 1e9, hav: false, p: null as Punkt };
const vannet = (x: number, z: number, hav: boolean): Punkt => {
    if (vann.hav === hav && Math.hypot(vann.x - x, vann.z - z) < 7) return vann.p;
    Object.assign(vann, { x, z, hav, p: null });
    for (let r = 4; r < 420 && !vann.p; r += r < 60 ? 6 : 14)
        for (let i = 0, n = r < 60 ? 14 : 26; i < n; i++) {
            const a = (i / n) * 6.283,
                p = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r },
                y = vannflate(p.x, p.z);
            if (y - bakke(p.x, p.z) < 0.6 || (hav && y > 0.2)) continue;
            vann.p = { ...p, y: y + 1.4 };
            break;
        }
    return vann.p;
};
const fant = { hva: '', x: 0, z: 0, p: null as { x: number; z: number } | null };
/** Langt hjemmefra leter vi videre utover før pila viser hele veien tilbake. Det tar tid, så svaret huskes. */
const lengreBort = (s: Spill, hva: string) => {
    const { x, z } = s.jeg;
    if (fant.hva !== hva || Math.hypot(fant.x - x, fant.z - z) > 40)
        Object.assign(fant, {
            hva,
            x,
            z,
            p: naermest(
                [...s.natur.naert(x, z, 260)].filter((q) => q.slag === hva),
                x,
                z
            ),
        });
    return fant.p;
};
/** Så nær en hemmelig hule slutter pila å hjelpe deg. */
const LETE = 55;
/** Undefined når stedet ikke er et av disse. */
export const provepunkt = (s: Spill, sted: Provested): Punkt | undefined => {
    const { x, z } = s.jeg,
        [slag, hva] = sted.split(':'),
        sone = (f: string) => s.by.soner.find((q) => q.slag === f) ?? null;
    switch (slag) {
        case 'benk': {
            // Har du benken hjemme og er der, slipper du å gå til byen.
            const min = s.bygging.hjemme && s.sp.teig?.bygg.find((b) => b.t === hva);
            return min || (s.by.soner.find((q) => q.slag === 'benk' && q.benk === hva) ?? null);
        }
        case 'natur': {
            // Urter og stein finnes utenfor alle portene. Da er det den nærmeste som gjelder.
            const hjem = /^(urt|stein)$/.test(hva) ? porten(s) : (gruveMed(hva) ?? HJEM[hva]);
            if (Math.hypot(x, z) < BYRADIUS) return hjem;
            const t =
                naermest(
                    [...s.natur.naert(x, z, 75)].filter((q) => q.slag === hva),
                    x,
                    z
                ) ?? (hjem && Math.hypot(hjem.x - x, hjem.z - z) > 500 ? lengreBort(s, hva) : null);
            return t ? { x: t.x, z: t.z, y: bakke(t.x, t.z) + 2 } : hjem;
        }
        case 'dyr': {
            const k = naermest(
                s.fiender.liste.filter((q) => q.t !== 'dod' && q.dyr === hva),
                x,
                z
            );
            if (k && Math.hypot(k.x - x, k.z - z) < 90)
                return { x: k.x, z: k.z, y: s.gulv(k.x, k.z) + 2.4 };
            return s.leirer.naermest(x, z, hva);
        }
        case 'sted':
            return STED[+hva];
        case 'vann':
            return vannet(x, z, false);
        case 'hav':
            return vannet(x, z, true) ?? STED[6];
        // Marit hører alt som blir hvisket ved peisen. Etterpå viser pila hvor du skal lete, men åpningen finner du selv.
        case 'hule': {
            if (!s.sp.gjort.rykter) return sone('vertshus');
            const h = naermest(ryktene(s.sp), x, z);
            return h && (Math.hypot(h.x - x, h.z - z) > LETE ? { x: h.x, z: h.z } : null);
        }
        case 'marked':
            return sone('marked');
        case 'leir': {
            const b = leirenForDeg(s.samfunn.w, niva(s.sp, 'slaas'));
            return b ? leirplass(b.i) : null;
        }
        case 'jobb':
            return s.jobber.punkt(hva);
        case 'enga':
            return { ...ENGA, y: bakke(ENGA.x, ENGA.z) + 4 };
    }
    return undefined;
};

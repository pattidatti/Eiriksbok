// Tussene som kommer når Jon roper for høyt i det sjette rommet. Både spillet og tjeneren slipper dem herfra, så dere
// kan slåss sammen med ham.

import { JONS_FLOKKER, JONS_NIVA, JONS_ROM } from './elvfolk';
import { romVed, type Hule } from './hule';
import { gjorLeder, nyttKryp, styrkeFor, type Kryp } from './kryp';
import { klem } from './tall';

export const jonsRom = (h: Hule) => h.rom.find((q) => q.i === JONS_ROM)!;
/** De som lever i rommet nå. */
export const jonsFiender = (h: Hule, l: readonly Kryp[]) =>
    l.filter((k) => k.t !== 'dod' && romVed(h, k.x, k.z).i === JONS_ROM);
/** Én flokk, i ring langs veggen. `niva` er ditt eget, og de blir aldri mye sterkere enn historien tåler. */
export const jonsFlokk = (h: Hule, nr: number, niva: number): Kryp[] => {
    const q = jonsRom(h),
        l = JONS_FLOKKER[klem(nr, 0, JONS_FLOKKER.length - 1)],
        styrke = styrkeFor(klem(niva, ...JONS_NIVA));
    return l.map((hvem, i) => {
        const a = (i / l.length) * 6.283 + nr * 1.3,
            k = nyttKryp(
                hvem === 'draug' ? 'draug' : 'tusse',
                q.x + Math.sin(a) * q.r * 0.68,
                q.z + Math.cos(a) * q.r * 0.68,
                styrke
            );
        if (hvem === 'tusseleder') gjorLeder(k);
        else if (hvem !== 'tusse' && hvem !== 'draug') k.verv = hvem;
        k.sint = 25;
        return k;
    });
};

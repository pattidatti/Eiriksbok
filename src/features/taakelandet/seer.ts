// Å se nærmere på en annen: trykk på en elev eller en av heltene i byen, eller bruk knappen når du står nær.

import * as T from 'three';
import type { Annen } from './nett/andre';
import { urolig } from './brukspill';
import type { Utstyr } from './regler/ting';
import type { Figur } from './scene/figur';
import type { Selv } from './scene/selvbilde';
import type { Vakt } from './scene/vakter';
import type { Bruk, Spill } from './spill';

/** Den du ser på. En elev har `elev`, og de som bor i byen har bare et navn og noe å fortelle. */
export type Vist = {
    navn: string;
    under?: string;
    om?: string;
    f: Figur;
    utstyr: Utstyr;
    selv: Selv;
    elev?: Annen;
};
export const elevVist = (a: Annen): Vist => ({
    navn: a.navn,
    f: a.f,
    utstyr: a.utstyr,
    selv: a,
    elev: a,
});
const P = new T.Vector3(),
    /** Så langt unna kan du trykke på noen, i meter. */
    LANGT = 26,
    vakt = (q: Vakt): Vist => ({
        navn: q.navn,
        under: q.under,
        om: q.om,
        f: q.f,
        utstyr: q.f.utstyr!,
        selv: { utseende: q.utseende, utstyr: q.f.utstyr! },
    }),
    elev = (a: Annen): Vist => elevVist(a);
/** De du kan se på nå. Har noen maske, får du ikke vite hvem det er. */
const alle = (s: Spill): Vist[] => [
    ...[...(s.nett?.andre.liste.values() ?? [])].filter((a) => a.navn).map(elev),
    ...(s.hule ? [] : s.vakter.liste.map(vakt)),
];
/** Er det tid til å se på klærne til folk? Ikke midt i en kamp, og ikke der dere slåss mot hverandre. */
const rolig = (s: Spill) =>
    !urolig(s) && !s.nett?.iTaaka() && !s.bygging.valgt && !s.kamera.flyr && s.nede <= 0;
/** Den som er under fingeren eller musa. `x` og `y` går fra -1 til 1. */
export const truffet = (s: Spill, x: number, y: number, finger: boolean): Vist | null => {
    if (!rolig(s)) return null;
    const k = s.kamera.c,
        // En finger er breiere enn en muspeker.
        luft = ((finger ? 18 : 3) * 2) / (s.tegner.domElement.clientHeight || 1),
        /** Er punktet innenfor figuren? Boksen er litt over halvparten så bred som den er høy. */
        traff = (f: Figur, luft: number) => {
            const fot = P.set(f.x, f.y, f.z).project(k).y,
                topp = P.set(f.x, f.y + 1.75 * f.stor, f.z).project(k).y;
            return (
                P.z < 1 &&
                y > fot - luft &&
                y < topp + luft &&
                Math.abs(x - P.x) < ((topp - fot) * 0.28 + luft) / k.aspect
            );
        };
    // Trykker du på deg selv, er det ikke den bak deg du mener.
    if (traff(s.jeg, 0)) return null;
    let best: Vist | null = null,
        naer = LANGT;
    for (const v of alle(s)) {
        const d = Math.hypot(v.f.x - s.jeg.x, v.f.z - s.jeg.z);
        if (d > naer || !traff(v.f, luft)) continue;
        naer = d;
        best = v;
    }
    return best;
};
/** Står du ved noen, og det ikke er noe annet å gjøre her, kan du se nærmere på dem. */
export const seBruk = (s: Spill): Bruk => {
    // På øya er det for tett med folk til at knappen kan by på dette. Du kan fortsatt trykke på dem.
    if (!rolig(s) || s.oya.egen) return null;
    let best: Vist | null = null,
        naer = 2.6;
    for (const v of alle(s)) {
        const d = Math.hypot(v.f.x - s.jeg.x, v.f.z - s.jeg.z);
        if (d > naer) continue;
        naer = d;
        best = v;
    }
    const v = best;
    return v && { tekst: `Se på ${v.navn}`, gjor: () => s.sePaa(v) };
};

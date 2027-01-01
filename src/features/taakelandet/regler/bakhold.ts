// Bakhold på veiene: tusser bak en stokk, ulver i skogkanten, edderkopper på tråd, troll midt i veien, glosoer
// som har rotet opp bakken, og draug som ligger i hauger til noen løper forbi.
// Hvor de er, bytter hver halvtime, og er likt for alle. Samme kode i spillet og på tjeneren.

import { BASERADIUS } from './baser';
import { festningNaer } from './festninger';
import { funnRundt, opptatt } from './funn';
import { gardVed } from './gardene';
import { gruveVed } from './gruver';
import {
    BYRADIUS,
    STED,
    bakke,
    bruVed,
    elvVed,
    landsdel,
    leirplass,
    linjene,
    vannflate,
    VEI,
    type Land,
} from './kart';
import { vedNyby } from './nyby';
import {
    giSlekt,
    gjorFlokkleder,
    nyttKryp,
    styrkeFor,
    type Dyr,
    type Kryp,
    type Verv,
} from './kryp';
import { slektIFlokk } from './slekter';
import { nivaVed } from './nivaer';
import { iAasoppdrag } from './aasfolk';
import { iElvoppdrag } from './elvfolk';
import { iHusoppdrag } from './husfolk';
import { iBokoppdrag } from './trollfolk';
import { iSkogoppdrag } from './skogfolk';
import { storleirNaer } from './storleirer';
import { nykommer } from './rolig';
import { maksLiv, niva, type Spiller } from './spiller';
import { rutetall } from './tall';
import { veiposter } from './veifolk';

export type Bakholdslag = 'stokk' | 'ulver' | 'spinn' | 'troll' | 'soer' | 'hauger';
export type Bakhold = {
    /** Begynner på B, så ingen tar det for et reir. */
    id: string;
    slag: Bakholdslag;
    x: number;
    z: number;
    /** Retningen veien går. */
    r: number;
    /** Siden av veien der det er plass, 1 er til høyre. */
    side: 1 | -1;
    /** Er det plass til ulver inne mellom trærne? */
    bred: boolean;
    land: Land;
    niva: number;
};
/** Så ofte bytter de plass, i sekunder. Et bakhold du har slått, er borte så lenge. */
export const BAKHOLDTID = 1800;
/** Meter mellom dem langs veien, fra og til. */
const LANGT: [number, number] = [240, 520];
/** Så langt fra en base er veien alltid trygg. */
const FRED = BASERADIUS + 130;
/** Så langt ute går ulvene mens de følger deg, hvor lenge, og hvor nær de er når de går til angrep. */
export const FOLGE = { ute: 22, tid: 8, naer: 9 };
/** Så mange nivåer over deg kan de være. */
const FORSTERKT = 2;
/** Så nær må du være før edderkoppene slipper seg ned. */
export const SLIPPER = 9;

/** Hva som venter på deg i hvert land. */
const HVEM: Record<Land, Bakholdslag[]> = {
    dal: ['stokk', 'ulver', 'soer'],
    skog: ['spinn', 'ulver'],
    kyst: ['hauger', 'troll', 'stokk'],
    fjell: ['ulver', 'troll'],
    ild: ['soer', 'troll', 'stokk'],
    taake: ['spinn', 'troll', 'hauger'],
};
type Plass = Omit<Bakhold, 'id' | 'slag'>;

/** Er det tørt og nokså flatt der de skal stå? */
const greit = (x: number, z: number, h: number) =>
    Math.abs(bakke(x, z) - h) < 4.5 && vannflate(x, z) < bakke(x, z) - 0.3;
const ledig = (x: number, z: number) =>
    landsdel(x, z) !== 'hav' &&
    !vedNyby(x, z, 60) &&
    // Rundt Byen er det stille et godt stykke ut.
    Math.hypot(x, z) > BYRADIUS + 240 &&
    !STED.some(
        (s) =>
            s.i &&
            (Math.hypot(s.x - x, s.z - z) < FRED ||
                Math.hypot(leirplass(s.i).x - x, leirplass(s.i).z - z) < 75)
    ) &&
    !opptatt(x, z, 20) &&
    elvVed(x, z).d > 26 &&
    !bruVed(x, z) &&
    !gardVed(x, z, 75) &&
    !gruveVed(x, z, 60) &&
    !storleirNaer(x, z, 70) &&
    !festningNaer(x, z, 130) &&
    !iSkogoppdrag(x, z, 60) &&
    !iAasoppdrag(x, z, 30) &&
    !iElvoppdrag(x, z, 30) &&
    !iHusoppdrag(x, z, 30) &&
    !iBokoppdrag(x, z, 30) &&
    !funnRundt(x, z, 22).length &&
    // Folk som jobber ved veien, skal få gjøre det i fred.
    !veiposter().some((p) => Math.hypot(p.x - x, p.z - z) < 34);

/** Stedene langs en vei der det er plass til et bakhold. */
const lagPlasser = (v: number) => {
    const l = linjene().veier[v];
    const ut: Plass[] = [];
    let gaatt = 0;
    for (let i = 1; i < l.x.length - 1; i++) {
        gaatt += Math.hypot(l.x[i] - l.x[i - 1], l.z[i] - l.z[i - 1]);
        if (gaatt < 30) continue;
        const x = l.x[i],
            z = l.z[i];
        if (!ledig(x, z)) continue;
        const r = Math.atan2(l.x[i + 1] - l.x[i - 1], l.z[i + 1] - l.z[i - 1]),
            h = bakke(x, z),
            fri = (s: number, d: number) =>
                greit(x + Math.cos(r) * d * s, z - Math.sin(r) * d * s, h),
            sider = ([1, -1] as const).filter((s) => fri(s, 5));
        if (sider.length < 2) continue;
        const side = sider.find((s) => fri(s, 12) && fri(s, 22));
        gaatt = 0;
        ut.push({
            x,
            z,
            r,
            side: side ?? 1,
            bred: !!side,
            land: landsdel(x, z) as Land,
            niva: nivaVed(x, z),
        });
    }
    return ut;
};
/** Regnes ut én gang for hver vei i `VEI`. Stiene ved Byen er ikke med. */
const PLASSER: Plass[][] = [];
/** Gjør det klart litt etter litt mens spillet laster, så det ikke hakker. */
export function* forberedBakhold() {
    for (let v = 0; v < VEI.length; v++) yield void (PLASSER[v] ??= lagPlasser(v));
}
let naa: { nr: number; alle: Bakhold[] } | null = null;
/** Alle bakholdene i landet akkurat nå. `tid` er klokka i millisekunder. */
export const bakholdene = (tid: number) => {
    const nr = Math.floor(tid / 1000 / BAKHOLDTID);
    if (naa?.nr === nr) return naa.alle;
    const alle: Bakhold[] = [];
    VEI.forEach((_, v) => {
        const l = (PLASSER[v] ??= lagPlasser(v));
        let forrige: Plass | null = null,
            vent = LANGT[0] * rutetall(v, nr, 81),
            n = 0;
        for (const p of l) {
            const d = forrige ? Math.hypot(p.x - forrige.x, p.z - forrige.z) : 1e9;
            if (!forrige) {
                // Det første kommer ikke alltid på det første stedet.
                vent -= 30;
                if (vent > 0) continue;
            } else if (d < vent) continue;
            if (alle.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < LANGT[0] * 0.8)) continue;
            const hvem = HVEM[p.land].filter((q) => p.bred || q !== 'ulver'),
                // Etter tur, så du ikke møter det samme to ganger på rad.
                slag = hvem[(n + Math.floor(rutetall(v, nr, 82) * 2)) % hvem.length];
            alle.push({ ...p, slag, id: `B${nr}:${v}:${n}` });
            forrige = p;
            n++;
            vent = LANGT[0] + rutetall(v * 97 + n, nr, 83) * (LANGT[1] - LANGT[0]);
        }
    });
    naa = { nr, alle };
    return alle;
};
/** Bakholdet som er nærmere enn `d` meter, eller null. */
export const bakholdNaer = (x: number, z: number, d: number, tid = Date.now()) =>
    bakholdene(tid).find((b) => Math.hypot(b.x - x, b.z - z) < d) ?? null;
/** Et punkt i bakholdet: `fram` langs veien og `ut` til høyre for den. */
export const iBakhold = (b: Pick<Bakhold, 'x' | 'z' | 'r'>, fram: number, ut: number) => ({
    x: b.x + Math.sin(b.r) * fram + Math.cos(b.r) * ut,
    z: b.z + Math.cos(b.r) * fram - Math.sin(b.r) * ut,
});
/** Er bakholdet noe for denne eleven? Den som er helt ny, går i fred, og ingen møter noe som er altfor sterkt. */
export const passerBakhold = (s: Spiller, b: Pick<Bakhold, 'niva'>) =>
    !nykommer(s) && b.niva <= niva(s, 'slaas') + FORSTERKT;
/** Den som alt har slåss mye og har lite liv igjen, får puste først. */
export const friskNok = (s: Spiller) => s.liv > maksLiv(s) * 0.45;
/** Hvor mange de er. Nær Byen er de få, og er dere flere, er de flere også. Edderkoppene lander rundt deg på alle
 * kanter, så der er det én færre. Glosoene er store, og er færre enn de andre. */
export const antallBakhold = (b: Pick<Bakhold, 'niva' | 'slag'>, folk = 1) =>
    b.slag === 'troll'
        ? folk > 2
            ? 2
            : 1
        : b.slag === 'soer'
          ? (b.niva < 6 ? 1 : b.niva < 12 ? 2 : 3) + Math.min(2, folk - 1)
          : (b.niva < 6 ? 2 : b.niva < 12 || b.slag === 'spinn' ? 3 : 4) + Math.min(3, folk - 1);
/** Hva tussene i en flokk gjør. Den med skjold står foran, og den som kaster, står bak. */
export const vervIFlokk = (nr: number, n: number, niva: number): Verv | undefined =>
    niva < 4 || n < 3
        ? undefined
        : nr === 0
          ? 'skjold'
          : nr === n - 1 && n > 3
            ? 'kaster'
            : undefined;
/** De som ligger i bakhold, på plass. `fra` er der eleven kommer fra. */
export const fyllBakhold = (b: Bakhold, fra: { x: number; z: number }, folk = 1): Kryp[] => {
    const n = antallBakhold(b, folk),
        // De venter på den andre siden av stokken.
        bort = (fra.x - b.x) * Math.sin(b.r) + (fra.z - b.z) * Math.cos(b.r) > 0 ? -1 : 1,
        DYR: Record<Bakholdslag, Dyr> = {
            stokk: 'tusse',
            ulver: 'ulv',
            spinn: 'edderkopp',
            troll: 'troll',
            soer: 'gloso',
            hauger: 'draug',
        };
    return Array.from({ length: n }, (_, i) => {
        const bredt = i - (n - 1) / 2,
            p =
                b.slag === 'stokk'
                    ? i === 0
                        ? iBakhold(b, bort * 2.4, 0)
                        : iBakhold(b, bort * (i === n - 1 && n > 3 ? 7 : 4), bredt * 1.7)
                    : b.slag === 'ulver'
                      ? iBakhold(b, bredt * 2, b.side * FOLGE.ute)
                      : b.slag === 'spinn'
                        ? iBakhold(b, Math.cos(i * 2.4) * 3.6, Math.sin(i * 2.4) * 3.6)
                        : b.slag === 'soer'
                          ? iBakhold(b, bort * 5, bredt * 3.4)
                          : b.slag === 'hauger'
                            ? iBakhold(b, bredt * 2.6, i % 2 ? 2.1 : -1.7)
                            : iBakhold(b, 0, bredt * 5),
            // Et troll tåler så mye at det er litt lavere enn de andre på stedet.
            k = nyttKryp(
                DYR[b.slag],
                p.x,
                p.z,
                styrkeFor(b.slag === 'troll' ? Math.ceil(b.niva * 0.75) : b.niva)
            );
        if (b.slag === 'stokk') k.verv = vervIFlokk(i, n, b.niva);
        if (b.slag === 'ulver' && !i && n > 2) gjorFlokkleder(k);
        // De som venter bak stokken, prater. Er du stille, kan du slå først.
        if (b.slag === 'stokk') k.vaken = 0.7;
        if (b.slag === 'ulver') k.vaken = 0.55;
        // Hodet er nede i jorda, så hun ser ikke så godt.
        if (b.slag === 'soer') k.vaken = 0.75;
        if (b.slag === 'hauger') {
            // De ligger som en haug med bein og tang. Lister du deg, kan du knuse dem før de våkner.
            k.sover = true;
            k.t = 'nede';
        }
        if (b.slag === 'spinn') {
            // De må lande før de kan gjøre noe.
            k.t = 'pust';
            k.tid = 1.1;
        }
        k.r = Math.atan2(fra.x - p.x, fra.z - p.z);
        k.land = b.land;
        k.bo = b.id;
        if (!(k.stor && k.stor > 1)) giSlekt(k, slektIFlokk(k.dyr, b.land, b.niva, b.x, b.z, i));
        return k;
    });
};

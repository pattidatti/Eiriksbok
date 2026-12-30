// De store leirene: palisade med fire åpninger, vakter utenfor, telt og bål inni, og en høvding med nøkkelen
// til kista. De ligger fast, så alle finner dem på samme sted. Samme kode i spillet og på tjeneren.

import {
    BYRADIUS,
    DALGROTTA,
    STED,
    bakke,
    elvVed,
    hoyde,
    landsdel,
    vannflate,
    veiVed,
    type Land,
} from './kart';
import { funnIVeien } from './funn';
import { gardVed } from './gardene';
import { LEDERNIVA, gjorLeder, nyttKryp, styrkeFor, type Dyr, type Kryp, type Verv } from './kryp';
import { nivaVed } from './nivaer';
import { rutetall, vinkel } from './tall';

/** Rutenettet reirene ligger i, i meter. */
export const REIR = 92;
/** Det er høyst én stor leir i hver blokk på så mange ruter. */
const BLOKK = 10;
/** Hvor langt ut palisaden står, og halve bredden på en åpning, i radianer. */
export const PALISADE = 13.5;
const AAPNING = 0.36;
/** Så lenge er leiren tom etter at den siste er slått, i sekunder. */
export const LEIRTID = 1200;

/** Hvor ofte en blokk har en leir, og hvem tussene har med seg. */
const MED: Record<Land, { tett: number; dyr: Dyr; antall: number }> = {
    dal: { tett: 0.45, dyr: 'ulv', antall: 2 },
    skog: { tett: 0.75, dyr: 'ulv', antall: 3 },
    kyst: { tett: 0.75, dyr: 'troll', antall: 1 },
    fjell: { tett: 0.8, dyr: 'troll', antall: 1 },
    ild: { tett: 0.8, dyr: 'troll', antall: 1 },
    taake: { tett: 0.8, dyr: 'edderkopp', antall: 3 },
};
export type Storleir = {
    /** Ruta den ligger i. */
    i: number;
    j: number;
    x: number;
    z: number;
    land: Land;
    niva: number;
    /** Hvor mange tusser det er, med høvdingen og vaktene. */
    tusser: number;
    vakter: number;
    vend: number;
};
/** Er hele plassen tørr, flat og ledig? */
const plass = (x: number, z: number) => {
    if (Math.hypot(x, z) < BYRADIUS + 380 || Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z) < 110)
        return false;
    const h = hoyde(x, z);
    if (h < 2.5 || veiVed(x, z).d < 38 || elvVed(x, z).d < 30) return false;
    if (STED.some((s) => s.i && Math.hypot(s.x - x, s.z - z) < 110) || gardVed(x, z, 120))
        return false;
    let lavest = h,
        hoyest = h;
    for (const d of [8, 14, 19])
        for (let k = 0; k < 8; k++) {
            const a = k * 0.785 + d,
                px = x + Math.sin(a) * d,
                pz = z + Math.cos(a) * d,
                y = hoyde(px, pz);
            lavest = Math.min(lavest, y);
            hoyest = Math.max(hoyest, y);
            if (hoyest - lavest > 5.5 || vannflate(px, pz) > bakke(px, pz) - 0.15) return false;
        }
    return !funnIVeien(x, z, 19);
};
const BLOKKER = new Map<string, Storleir | null>();
const iBlokk = (a: number, b: number): Storleir | null => {
    const id = `${a},${b}`,
        for_ = BLOKKER.get(id);
    if (for_ !== undefined) return for_;
    const finn = (): Storleir | null => {
        // Kanten av blokka holdes fri, så to leirer aldri blir naboer.
        for (let n = 0; n < 40; n++) {
            const i = a * BLOKK + 1 + Math.floor(rutetall(a, b, 70 + n * 2) * (BLOKK - 2)),
                j = b * BLOKK + 1 + Math.floor(rutetall(a, b, 71 + n * 2) * (BLOKK - 2)),
                x = (i + 0.5) * REIR,
                z = (j + 0.5) * REIR,
                land = landsdel(x, z);
            if (!land || land === 'hav' || !MED[land]) continue;
            if (rutetall(a, b, 69) > MED[land].tett) return null;
            const niva = nivaVed(x, z);
            if (niva < 4 || !plass(x, z)) continue;
            const tusser = 9 + Math.floor(rutetall(a, b, 68) * 3);
            return {
                i,
                j,
                x,
                z,
                land,
                niva,
                tusser,
                vakter: tusser > 9 ? 4 : 3,
                vend: rutetall(a, b, 67) * 1.57,
            };
        }
        return null;
    };
    const l = finn();
    BLOKKER.set(id, l);
    return l;
};
/** Den store leiren i blokka som denne ruta er en del av. */
export const storleirVed = (i: number, j: number) =>
    iBlokk(Math.floor(i / BLOKK), Math.floor(j / BLOKK));
export const storleirI = (i: number, j: number) => {
    const l = storleirVed(i, j);
    return l && l.i === i && l.j === j ? l : null;
};
/** Den store leiren som er nærmere enn `d` meter fra punktet. */
export const storleirNaer = (x: number, z: number, d: number) => {
    const l = storleirVed(Math.floor(x / REIR), Math.floor(z / REIR));
    return l && Math.hypot(l.x - x, l.z - z) < d ? l : null;
};
export const antallI = (l: Storleir) => l.tusser + MED[l.land].antall;
/** Retningene til de fire åpningene. */
export const aapninger = (l: Pick<Storleir, 'vend'>) =>
    [0, 1, 2, 3].map((k) => l.vend + (k * Math.PI) / 2);
/** Bitene av palisaden: tre mellom hver åpning. `r` er retningen de står i, sett fra midten. */
export const palisaden = (l: Pick<Storleir, 'x' | 'z' | 'vend'>) =>
    aapninger(l).flatMap((a) =>
        [-0.285, 0, 0.285].map((v) => {
            const r = a + Math.PI / 4 + v;
            return { x: l.x + Math.sin(r) * PALISADE, z: l.z + Math.cos(r) * PALISADE, r };
        })
    );
/** Skyver punktet ut av palisaden, til den siden det kom fra. Tjeneren vet bare om denne veggen her. */
export const utAvPalisaden = (p: { x: number; z: number }, rad: number) => {
    const l = storleirNaer(p.x, p.z, PALISADE + 2);
    if (!l) return;
    const dx = p.x - l.x,
        dz = p.z - l.z,
        d = Math.hypot(dx, dz),
        fra = d - PALISADE,
        luft = 0.35 + rad;
    if (Math.abs(fra) >= luft || d < 1) return;
    // Vinkelen til den nærmeste åpningen, mellom -45 og 45 grader.
    const kvart = Math.PI / 2,
        v = Math.atan2(dx, dz) - l.vend,
        til = v - Math.round(v / kvart) * kvart;
    if (Math.abs(til) < AAPNING) return;
    const ny = PALISADE + (fra < 0 ? -luft : luft);
    p.x = l.x + (dx / d) * ny;
    p.z = l.z + (dz / d) * ny;
};
/** Går en rett linje mellom punktene gjennom palisaden? */
export const sperretUte = (ax: number, az: number, bx: number, bz: number) => {
    const l = storleirNaer(ax, az, 60);
    if (!l) return false;
    const x = ax - l.x,
        z = az - l.z,
        dx = bx - ax,
        dz = bz - az,
        a = dx * dx + dz * dz,
        b = x * dx + z * dz,
        rot = b * b - a * (x * x + z * z - PALISADE * PALISADE);
    if (rot <= 0 || a < 1e-6) return false;
    return [-1, 1].some((s) => {
        const t = (-b + s * Math.sqrt(rot)) / a;
        if (t <= 0 || t >= 1) return false;
        const v = Math.atan2(x + dx * t, z + dz * t);
        return aapninger(l).every((p) => Math.abs(vinkel(p, v)) > AAPNING);
    });
};
/** Neste punkt på veien ute i landet. Står palisaden imellom, går den gjennom nærmeste åpning. */
export const veienUte = (ax: number, az: number, bx: number, bz: number) => {
    const rett = { x: bx, z: bz },
        l = storleirNaer(ax, az, 45);
    if (!l) return rett;
    const inne = Math.hypot(ax - l.x, az - l.z) < PALISADE;
    if (inne === Math.hypot(bx - l.x, bz - l.z) < PALISADE) return rett;
    const punkt = (v: number, d: number) => ({
        x: l.x + Math.sin(v) * d,
        z: l.z + Math.cos(v) * d,
    });
    let port = 0,
        kortest = 1e9;
    for (const v of aapninger(l)) {
        const p = punkt(v, PALISADE),
            d = Math.hypot(p.x - ax, p.z - az) + Math.hypot(p.x - bx, p.z - bz);
        if (d < kortest) {
            kortest = d;
            port = v;
        }
    }
    const skjevt = Math.abs(vinkel(port, Math.atan2(ax - l.x, az - l.z))) > AAPNING * 0.65;
    return punkt(port, PALISADE + (skjevt === inne ? -2 : 2));
};
/** Alle som bor der, på plass. Den første er høvdingen. */
export const fyllStor = (l: Storleir): Kryp[] => {
    const ut: Kryp[] = [],
        bo = `${l.i},${l.j}`,
        ny = (dyr: Dyr, a: number, d: number, verv?: Verv, niva = l.niva) => {
            const k = nyttKryp(dyr, l.x + Math.sin(a) * d, l.z + Math.cos(a) * d, styrkeFor(niva));
            k.r = a;
            k.land = l.land;
            k.bo = bo;
            if (verv) k.verv = verv;
            // De inne i leiren sitter og prater. Bare vaktene følger ordentlig med.
            if (verv !== 'vakt') k.vaken = 0.5;
            ut.push(k);
            return k;
        };
    gjorLeder(ny('tusse', l.vend + 2.4, 3.4, undefined, l.niva + LEDERNIVA));
    const porter = aapninger(l);
    for (let k = 0; k < l.vakter; k++) ny('tusse', porter[k], PALISADE + 4.5, 'vakt');
    // Resten sitter i små grupper ved teltene, så du kan ta én gruppe om gangen.
    const VERV: (Verv | undefined)[] = [
            'skjold',
            'kaster',
            undefined,
            'kaster',
            'skjold',
            undefined,
        ],
        resten = l.tusser - 1 - l.vakter;
    for (let k = 0; k < resten; k++) {
        const gruppe = Math.floor(k / 2);
        ny('tusse', l.vend + 0.8 + gruppe * 1.57 + (k % 2 ? 0.2 : -0.2), 8.5, VERV[k % 6]);
    }
    const { dyr, antall } = MED[l.land];
    for (let k = 0; k < antall; k++) ny(dyr, l.vend + 5.5 + k * 0.45, dyr === 'troll' ? 7 : 8.5);
    return ut;
};

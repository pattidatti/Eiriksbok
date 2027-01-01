// Smågruppene: en, to eller tre fiender tett utover hele landet, så det alltid er noe å slåss mot innen rekkevidde.
// De kommer i tillegg til reirene, og holder seg unna veiene, tomtene, basene og historiene.
// Samme kode i spillet og på tjeneren.

import { BASERADIUS, LYKTESTAD } from './baser';
import { festningNaer } from './festninger';
import { funnIVeien } from './funn';
import { gardVed } from './gardene';
import { gruveVed } from './gruver';
import {
    BYRADIUS,
    DALGROTTA,
    LEIRRADIUS,
    RAVNEBORG,
    STED,
    UTKIKKEN,
    bakke,
    elvVed,
    hoyde,
    landsdel,
    leirplass,
    vannflate,
    veiVed,
    type Land,
} from './kart';
import { vedNyby } from './nyby';
import { nivaVed } from './nivaer';
import type { Dyr } from './kryp';
import { iAasoppdrag } from './aasfolk';
import { iElvoppdrag } from './elvfolk';
import { iHusoppdrag } from './husfolk';
import { iBokoppdrag } from './trollfolk';
import { iSkogoppdrag } from './skogfolk';
import { HULER } from './huler';
import { storleirNaer } from './storleirer';
import { rutetall } from './tall';
import { GRENDER, HISTORIESTEDER } from './tomter';
import { veiposter } from './veifolk';

/** Meter mellom gruppene. Med litt slingring er det alltid noen rundt 30 meter unna. */
export const STREIF = 32;
/** Så nær må du være før de er der, og så langt unna før de blir borte. */
export const SYNLIG = 65,
    BORTE = 90;
/** Ingen dukker opp rett foran deg. */
export const FORAN = 35;
/** Så lenge er det tomt etter at en gruppe er slått. */
export const STREIFTID = 240;
/** Så langt fra veien at den som går på den, får være i fred. */
const FRAVEI = 19;

export type Streif = { x: number; z: number; dyr: Dyr; n: number; niva: number; land: Land };

/* Hvem som står hvor. Nye typer legges inn her: i `HVEM` for landet de hører hjemme i, og i `ARTVALG` hvis de
 * trenger et laveste nivå eller en egen gruppestørrelse. Hvor gruppene står, endrer seg ikke. */
/** Hvem som streifer i hvert land, og hvor stor del av gruppene de har. */
// prettier-ignore
export const HVEM: Record<Land, [Dyr, number][]> = {
    dal:   [['ulv', 0.3], ['orm', 0.18], ['gloso', 0.17], ['ork', 0.13], ['stein', 0.12], ['gast', 0.1]],
    skog:  [['edderkopp', 0.3], ['ork', 0.2], ['ulv', 0.15], ['gast', 0.15], ['orm', 0.12], ['stein', 0.08]],
    kyst:  [['draug', 0.35], ['ork', 0.2], ['orm', 0.2], ['gast', 0.15], ['ulv', 0.1]],
    fjell: [['ulv', 0.25], ['stein', 0.25], ['ork', 0.2], ['gast', 0.12], ['orm', 0.1], ['troll', 0.08]],
    ild:   [['gloso', 0.25], ['ork', 0.2], ['orm', 0.17], ['stein', 0.15], ['draug', 0.13], ['gast', 0.1]],
    taake: [['gast', 0.25], ['edderkopp', 0.2], ['draug', 0.15], ['ulv', 0.12], ['stein', 0.12], ['ork', 0.1], ['orm', 0.06]],
};
/** Fra hvilket nivå de finnes, hvor mange det høyst er av dem, og hvem som står der når stedet er for lett. */
export const ARTVALG: Partial<Record<Dyr, { fra?: number; maks?: number; ellers?: Dyr }>> = {
    // Glosoa stormer, og trollet tåler mye. Den som er ny, får noe lettere.
    gloso: { fra: 3, maks: 2, ellers: 'ulv' },
    troll: { fra: 12, maks: 1, ellers: 'ulv' },
    // Ormen er den første nye du møter. De andre kommer når du kan litt mer.
    orm: { fra: 2, maks: 2, ellers: 'ulv' },
    gast: { fra: 5, maks: 2, ellers: 'orm' },
    ork: { fra: 7, ellers: 'gloso' },
    stein: { fra: 7, maks: 2, ellers: 'ulv' },
};

let historier: ReturnType<typeof HISTORIESTEDER> | undefined;
/** Er det noe viktig her som de ikke får stå i? */
const opptatt = (x: number, z: number) =>
    // Byen selv er fredet, men rett utenfor er det liv.
    Math.hypot(x, z) < BYRADIUS + 18 ||
    vedNyby(x, z, 25) ||
    Math.hypot(x - LYKTESTAD.x, z - LYKTESTAD.z) < LYKTESTAD.r ||
    Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z) < 50 ||
    Math.hypot(x - UTKIKKEN.x, z - UTKIKKEN.z) < 40 ||
    Math.hypot(x - RAVNEBORG.x, z - RAVNEBORG.z) < 60 ||
    STED.some(
        (s) =>
            s.i &&
            (Math.hypot(s.x - x, s.z - z) < BASERADIUS + 22 ||
                Math.hypot(leirplass(s.i).x - x, leirplass(s.i).z - z) < LEIRRADIUS + 18)
    ) ||
    GRENDER.some((g) => g.tomter.some((t) => Math.hypot(t.x - x, t.z - z) < 34)) ||
    HULER.some((h) => Math.hypot(h.x - x, h.z - z) < 32) ||
    !!gardVed(x, z, 55) ||
    !!gruveVed(x, z, 45) ||
    !!storleirNaer(x, z, 40) ||
    !!festningNaer(x, z, 75) ||
    veiposter().some((p) => Math.hypot(p.x - x, p.z - z) < 30) ||
    iSkogoppdrag(x, z, 30) ||
    iAasoppdrag(x, z, 18) ||
    iElvoppdrag(x, z, 18) ||
    iHusoppdrag(x, z, 18) ||
    iBokoppdrag(x, z, 18) ||
    (historier ??= HISTORIESTEDER()).some(([p, r]) => Math.hypot(p.x - x, p.z - z) < r * 0.7 + 8);

/** Kan de stå her? */
const godt = (x: number, z: number) => {
    const land = landsdel(x, z);
    return (
        !!land &&
        land !== 'hav' &&
        veiVed(x, z).d >= FRAVEI &&
        hoyde(x, z) >= 2 &&
        elvVed(x, z).d >= 12 &&
        vannflate(x, z) <= bakke(x, z) - 0.15 &&
        Math.hypot(hoyde(x + 3, z) - hoyde(x - 3, z), hoyde(x, z + 3) - hoyde(x, z - 3)) / 6 <=
            0.7 &&
        !opptatt(x, z) &&
        !funnIVeien(x, z, 6)
    );
};
/** Så mange steder i ruta prøves, før den får stå tom. */
const FORSOK = 4;

const finn = (i: number, j: number): Streif | null => {
    // Et par ruter i tjue står tomme, så landet ikke ser ut som et rutenett.
    if (rutetall(i, j, 91) > 0.92) return null;
    let x = 0,
        z = 0,
        funnet = false;
    for (let k = 0; k < FORSOK && !funnet; k++) {
        x = (i + 0.15 + rutetall(i, j, 92 + k * 10) * 0.7) * STREIF;
        z = (j + 0.15 + rutetall(i, j, 93 + k * 10) * 0.7) * STREIF;
        funnet = godt(x, z);
    }
    if (!funnet) return null;
    const land = landsdel(x, z) as Land;
    const niva = nivaVed(x, z);
    let u = rutetall(i, j, 94),
        dyr = HVEM[land][HVEM[land].length - 1][0];
    for (const [d, andel] of HVEM[land])
        if ((u -= andel) < 0) {
            dyr = d;
            break;
        }
    let valg = ARTVALG[dyr];
    if (valg?.fra && niva < valg.fra) {
        dyr = valg.ellers ?? 'ulv';
        valg = ARTVALG[dyr];
    }
    const r = rutetall(i, j, 95),
        // Nybegynnerne møter en eller to. Lenger ute er de to eller tre.
        n = niva < 3 ? (r < 0.6 ? 1 : 2) : r < (niva < 10 ? 0.8 : 0.6) ? 2 : 3;
    return { x, z, dyr, n: Math.min(valg?.maks ?? 3, n), niva, land };
};

const MINNE = new Map<number, Streif | null>();
/** Gruppa i denne ruta, eller null. */
export const streifI = (i: number, j: number): Streif | null => {
    const nokkel = (i + 512) * 1024 + j + 512;
    let s = MINNE.get(nokkel);
    if (s === undefined) MINNE.set(nokkel, (s = finn(i, j)));
    return s;
};
/** Rutene som har en gruppe nærmere enn `d` meter. */
export function* streifRundt(x: number, z: number, d: number) {
    const i0 = Math.floor((x - d) / STREIF),
        i1 = Math.floor((x + d) / STREIF),
        j0 = Math.floor((z - d) / STREIF),
        j1 = Math.floor((z + d) / STREIF);
    for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
            const s = streifI(i, j);
            if (s && Math.hypot(s.x - x, s.z - z) <= d) yield { id: `S${i},${j}`, s };
        }
}

// Kartet: hvor landsdelene, stedene, veiene og elva ligger, og hvor høyt det er overalt.
// Ingenting av dette lagres. Det regnes ut likt på alle maskiner, og på tjeneren.

import { SKRAANING, borgVed, borgloft, type Borgplass } from './borgplan';
import { formet, tjernVed } from './former';
import { innPaaLand, oyhoyde, oymark, vedOya } from './oya';
import { BYMIDT, NYBY, havna, nybyhoyde, tilKaikant } from './nyby';
import { bland, jevn, klem, stoy } from './tall';

export type Land = 'dal' | 'skog' | 'kyst' | 'fjell' | 'ild' | 'taake';
export const LANDENE: Land[] = ['dal', 'skog', 'kyst', 'fjell', 'ild', 'taake'];

/** `niva` er hvor flink folk må være for å jobbe der. `fra` og `til` er nivåene på fiendene, se baser.ts. */
// prettier-ignore
export const LAND: Record<Land, { navn: string; vare: string; niva: number; dyr: string; fra: number; til: number }> = {
    dal: { navn: 'Dalen', vare: 'leire', niva: 1, dyr: 'Ulvene', fra: 1, til: 14 },
    skog: { navn: 'Storskogen', vare: 'silke', niva: 15, dyr: 'Edderkoppene', fra: 13, til: 30 },
    kyst: { navn: 'Kysten', vare: 'fett', niva: 25, dyr: 'Strandtussene', fra: 22, til: 36 },
    fjell: { navn: 'Fjellet', vare: 'jern', niva: 35, dyr: 'Trollene', fra: 35, til: 59 },
    ild: { navn: 'Ildlandet', vare: 'varmestein', niva: 55, dyr: 'Glotrollene', fra: 57, til: 79 },
    taake: { navn: 'Tåkelandet', vare: 'stjernemalm', niva: 20, dyr: 'Skyggene', fra: 78, til: 99 },
};

/** Tegnekartet i konseptet er 1200 bredt med byen i (590, 335). Én rute der er tolv meter her. */
const SKALA = 12;
export const fraTegning = (x: number, y: number): [number, number] => [
    (x - 590) * SKALA,
    (y - 335) * SKALA,
];
export const KANT = { x0: -7600, x1: 7800, z0: -4400, z1: 4200 };

const OMRISS: Record<Exclude<Land, 'taake'>, [number, number][]> = {
    // prettier-ignore
    skog: [[120, 250], [190, 170], [300, 140], [400, 190], [430, 290], [420, 400], [350, 470], [230, 480], [140, 400], [95, 320]],
    // prettier-ignore
    fjell: [[400, 190], [440, 95], [560, 50], [700, 55], [800, 105], [830, 190], [760, 240], [640, 235], [520, 240], [430, 290]],
    // prettier-ignore
    dal: [[430, 290], [520, 240], [640, 235], [760, 240], [790, 320], [760, 410], [660, 450], [540, 455], [420, 400]],
    // prettier-ignore
    ild: [[760, 240], [830, 190], [900, 150], [1010, 170], [1090, 260], [1080, 370], [990, 440], [870, 440], [760, 410], [790, 320]],
    // prettier-ignore
    kyst: [[350, 470], [420, 400], [540, 455], [660, 450], [760, 410], [870, 440], [860, 510], [760, 560], [640, 590], [500, 585], [400, 550]],
};

export type Sted = { i: number; navn: string; land: Land | 'by'; x: number; z: number };
export const STED: Sted[] = (
    [
        ['Klokkeheim', 'by', 590, 335],
        ['Elva', 'dal', 478, 385],
        ['Åsene', 'dal', 712, 318],
        ['Skogkanten', 'skog', 352, 345],
        ['Tårnskogen', 'skog', 285, 225],
        ['Rotdypet', 'skog', 188, 345],
        ['Havna', 'kyst', 545, 500],
        ['Revet', 'kyst', 705, 515],
        ['Passet', 'fjell', 598, 205],
        ['Fossen', 'fjell', 468, 135],
        ['Isen', 'fjell', 722, 130],
        ['Askeveien', 'ild', 862, 318],
        ['Krateret', 'ild', 968, 225],
        ['Glohavna', 'ild', 985, 385],
        ['Nordtåka', 'taake', 118, 105],
        ['Østtåka', 'taake', 1098, 92],
        ['Sørtåka', 'taake', 1092, 548],
        ['Vesttåka', 'taake', 128, 552],
    ] as [string, Land | 'by', number, number][]
).map(([navn, land, mx, my], i) => {
    const [x, z] = fraTegning(mx, my);
    return { i, navn, land, x, z };
});
// prettier-ignore
export const VEI: [number, number][] = [[0, 1], [0, 2], [1, 3], [3, 4], [3, 5], [4, 14], [0, 8], [8, 9], [8, 10], [10, 15], [1, 6], [6, 7], [7, 16], [5, 17], [6, 17], [2, 11], [11, 12], [11, 13], [12, 15], [13, 16], [4, 9], [14, 9]];

/**
 * Der monstrene slår leir når de har tatt et sted: ved siden av en vei inn, aldri i selve basen. Ett punkt for hvert
 * sted, i samme rekkefølge som `STED`. Er det et tredje tall, er bakken jevnet ut til den høyden. Står det ikke noe
 * slikt, var det flatt fra før. `baser.test.ts` passer på at det er tørt og ledig der.
 */
// prettier-ignore
export const LEIRPLASS: readonly (readonly [number, number, number?])[] = [
    [0, 0], [-1231, 536], [1352, -179], [-2742, 149], [-3557, -1350], [-4856, 216], [-441, 2002], [1468, 2178], [174, -1606, 368],
    [-1568, -2351], [1693, -2493], [3395, -141], [4562, -1438, 471], [4627, 532], [-5561, -2746], [5980, -2899], [5917, 2566], [-5432, 2640],
];
/** Så langt ut fra midten når en slik leir, i meter. */
export const LEIRRADIUS = 18;
/** Leiren ved sted nummer `i`. */
export const leirplass = (i: number) => ({ x: LEIRPLASS[i][0], z: LEIRPLASS[i][1] });

export const BYRADIUS = 62;
/** Inngangen til den første hula, et minutt å gå fra byen. */
export const DALGROTTA = { x: 372, z: -246 };
/** Berghylla sør for byen, der eleven begynner. Rett ned mot byen, slak på baksiden. */
export const UTKIKKEN = { x: 26, z: 322, topp: 66 };
/** Stien fra den søndre porten og opp på Utkikken. */
// prettier-ignore
const STI: [number, number][] = [[2, 40], [6, 66], [16, 100], [44, 140], [92, 186], [132, 244], [134, 306], [104, 356], [66, 366], [40, 346]];
/** Stien fra brygga ved elva og opp til veien mot byen. Det første en ny elev går på i landet. */
// prettier-ignore
const BRYGGESTI: [number, number][] = [[-203, 5], [-194, 8], [-176, 10], [-154, 16], [-130, 30], [-110, 46], [-93, 53]];
/** Stien fra den til Utkikken og opp til porten i Ravneborg. */
// prettier-ignore
const BORGSTI: [number, number][] = [[107, 206], [114, 194], [131, 184], [144, 172], [139, 160], [138, 150]];
/** Leirtaket ligger der elva svinger forbi byen. */
export const LEIRTAKET = { x: -186, z: 34 };

/* ---------- landsdelene som et rutenett med myke kanter ---------- */
const RUTE = 40,
    NX = Math.ceil((KANT.x1 - KANT.x0) / RUTE) + 1,
    NZ = Math.ceil((KANT.z1 - KANT.z0) / RUTE) + 1;
let vekter: Float32Array | null = null;
/** Hvor langt inne i fjellet du er, 0-1. Lar toppene vokse sakte innover. */
let dybde: Float32Array | null = null;

const inni = (p: [number, number][], x: number, y: number) => {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
        if (
            p[i][1] > y !== p[j][1] > y &&
            x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]
        )
            r = !r;
    return r;
};
const lagVekter = () => {
    const v = new Float32Array(NX * NZ * 6),
        former = LANDENE.slice(0, 5).map((l) => OMRISS[l as Exclude<Land, 'taake'>]),
        taake = STED.filter((s) => s.land === 'taake');
    for (let j = 0; j < NZ; j++)
        for (let i = 0; i < NX; i++) {
            const x = KANT.x0 + i * RUTE,
                z = KANT.z0 + j * RUTE,
                mx = x / SKALA + 590,
                my = z / SKALA + 335,
                k = (j * NX + i) * 6;
            let funnet = false;
            for (let l = 0; l < 5 && !funnet; l++)
                if (inni(former[l], mx, my)) {
                    v[k + l] = 1;
                    funnet = true;
                }
            if (!funnet)
                for (const s of taake) {
                    const a = Math.atan2(z - s.z, x - s.x),
                        d = Math.hypot((x - s.x) / 1.25, z - s.z);
                    if (d < 760 + 170 * Math.sin(a * 3 + s.i) + 110 * Math.sin(a * 5 - s.i))
                        v[k + 5] = 1;
                }
        }
    // Gjør kantene myke: tre runder med snitt av naboene, først bortover, så nedover.
    const t = new Float32Array(v.length),
        R = 3;
    const runde = (fra: Float32Array, til: Float32Array, dx: number, dz: number) => {
        for (let j = 0; j < NZ; j++)
            for (let i = 0; i < NX; i++)
                for (let l = 0; l < 6; l++) {
                    let s = 0;
                    for (let r = -R; r <= R; r++) {
                        const a = klem(i + r * dx, 0, NX - 1),
                            b = klem(j + r * dz, 0, NZ - 1);
                        s += fra[(b * NX + a) * 6 + l];
                    }
                    til[(j * NX + i) * 6 + l] = s / (2 * R + 1);
                }
    };
    for (let n = 0; n < 2; n++) {
        runde(v, t, 1, 0);
        runde(t, v, 0, 1);
    }
    let a = new Float32Array(NX * NZ),
        b = new Float32Array(NX * NZ);
    for (let i = 0; i < a.length; i++) a[i] = v[i * 6 + 3];
    const D = 15;
    for (let n = 0; n < 4; n++) {
        const [dx, dz] = n % 2 ? [0, 1] : [1, 0];
        for (let j = 0; j < NZ; j++)
            for (let i = 0; i < NX; i++) {
                let s = 0;
                for (let r = -D; r <= D; r += 3)
                    s += a[klem(j + r * dz, 0, NZ - 1) * NX + klem(i + r * dx, 0, NX - 1)];
                b[j * NX + i] = s / 11;
            }
        [a, b] = [b, a];
    }
    dybde = a;
    return v;
};
const W = new Float32Array(6);
/** Hvor mye av hver landsdel det er i et punkt, 0-1 for hver. Fyller og gir tilbake samme liste. */
export const landIPunkt = (x: number, z: number, ut: Float32Array = W) => {
    vekter ??= lagVekter();
    const vx = x + 150 * stoy(x * 0.0013 + 31, z * 0.0013) + 40 * stoy(x * 0.006, z * 0.006 + 7),
        vz = z + 150 * stoy(x * 0.0013, z * 0.0013 + 57) + 40 * stoy(x * 0.006 + 17, z * 0.006),
        fx = klem((vx - KANT.x0) / RUTE, 0, NX - 1.001),
        fz = klem((vz - KANT.z0) / RUTE, 0, NZ - 1.001),
        i = Math.floor(fx),
        j = Math.floor(fz),
        u = fx - i,
        v = fz - j,
        a = (j * NX + i) * 6,
        b = a + NX * 6;
    for (let l = 0; l < 6; l++)
        ut[l] =
            (vekter[a + l] * (1 - u) + vekter[a + 6 + l] * u) * (1 - v) +
            (vekter[b + l] * (1 - u) + vekter[b + 6 + l] * u) * v;
    return ut;
};
/**
 * Det samme for det som males og vokser: gress, trær, lys og luft. Øya der alle begynner, er ikke med i
 * `landIPunkt`, så ingenting tilfeldig havner der, men den skal være grønn likevel.
 */
export const markI = (x: number, z: number, ut: Float32Array = W) =>
    oymark(x, z, landIPunkt(x, z, ut));
const inneIFjellet = (x: number, z: number) => {
    const fx = klem((x - KANT.x0) / RUTE, 0, NX - 1.001),
        fz = klem((z - KANT.z0) / RUTE, 0, NZ - 1.001),
        i = Math.floor(fx),
        j = Math.floor(fz),
        u = fx - i,
        v = fz - j,
        d = dybde!,
        k = j * NX + i;
    return (
        (d[k] * (1 - u) + d[k + 1] * u) * (1 - v) + (d[k + NX] * (1 - u) + d[k + NX + 1] * u) * v
    );
};
export const landsdel = (x: number, z: number): Land | 'hav' => {
    const w = landIPunkt(x, z);
    let best = 0;
    for (let l = 1; l < 6; l++) if (w[l] > w[best]) best = l;
    return w[best] > 0.3 ? LANDENE[best] : 'hav';
};
/** Hva det ser ut som der du er. På øya er det kyst ute ved havet og dal inne på tunet. */
export const markdel = (x: number, z: number): Land | 'hav' => {
    if (!vedOya(x, z)) return landsdel(x, z);
    if (innPaaLand(x, z) < 0) return 'hav';
    return markI(x, z)[2] > 0.5 ? 'kyst' : 'dal';
};

/* ---------- høyden før veier og elv ---------- */
const [KRX, KRZ] = [STED[12].x + 520, STED[12].z - 260];
const R = new Float32Array(6);
const raaHoyde = (x: number, z: number) => {
    const w = landIPunkt(x, z, R),
        land = w[0] + w[1] + w[2] + w[3] + w[4] + w[5];
    if (land < 0.02) return -24;
    const n1 = stoy(x / 520, z / 520) + 0.5 * stoy(x / 230 + 9, z / 230),
        n2 = stoy(x / 74, z / 74 + 5) + 0.5 * stoy(x / 33 + 3, z / 33);
    let h = 0;
    if (w[0] > 0.01) h += w[0] * (17 + 11 * n1 + 1.7 * n2);
    if (w[1] > 0.01) h += w[1] * (34 + 27 * n1 + 4.5 * n2);
    if (w[2] > 0.01) h += w[2] * (1.5 + 13 * n1 + 2.4 * n2);
    if (w[3] > 0.01) {
        const a = 1 - Math.abs(stoy(x / 1450 + 2.3, z / 1450 + 8.1)),
            b = 1 - Math.abs(stoy(x / 560 + 4, z / 560)),
            c = 1 - Math.abs(stoy(x / 210, z / 210 + 11)),
            m = jevn(inneIFjellet(x, z), 0.36, 1);
        h +=
            w[3] *
            (30 +
                m * (70 + 430 * a * a * a + 360 * a * b * b + 90 * b * c * c) +
                60 * (1 - m) * b * b +
                9 * n2);
    }
    if (w[4] > 0.01) {
        const d = Math.hypot(x - KRX, z - KRZ),
            kjegle = 780 * Math.pow(klem(1 - d / 1700, 0, 1), 1.7),
            krater = d < 210 ? (1 - d / 210) * 230 : 0,
            rygg = 1 - Math.abs(stoy(x / 330, z / 330 + 21));
        h += w[4] * (30 + 26 * n1 + 62 * rygg * rygg + 6 * Math.abs(n2) + kjegle - krater);
    }
    if (w[5] > 0.01) {
        const s = Math.max(0, stoy(x / 150 + 40, z / 150));
        h += w[5] * (13 + 15 * n1 + 5 * n2 + 60 * s * s);
    }
    return bland(-24, h / Math.max(land, 0.3), jevn(land, 0.18, 0.62));
};

/* ---------- veier og elv: lange linjer med ferdig høyde ---------- */
type Linje = { x: number[]; z: number[]; h: number[]; bred: number[] };
const jevnUt = (h: number[], ganger: number, r: number) => {
    let a = h;
    for (let n = 0; n < ganger; n++) {
        const b = a.slice();
        for (let i = 1; i < a.length - 1; i++) {
            let s = 0,
                m = 0;
            for (let k = -r; k <= r; k++) {
                const j = i + k;
                if (j < 0 || j >= a.length) continue;
                s += a[j];
                m++;
            }
            b[i] = s / m;
        }
        a = b;
    }
    return a;
};
/** Ingen vei skal være brattere enn at du kan gå den. Topper graves ned, og litt fylles opp.
 *  Endene ligger fast og er flate et stykke, så stedet veien går til får flat grunn. */
const ikkeBratt = (x: number[], z: number[], h: number[], bratt: number, flatt: number) => {
    const n = h.length - 1,
        s = [0];
    for (let i = 1; i <= n; i++) s.push(s[i - 1] + Math.hypot(x[i] - x[i - 1], z[i] - z[i - 1]));
    const g = Math.max(bratt, (Math.abs(h[n] - h[0]) / Math.max(20, s[n] - 2 * flatt)) * 1.05),
        lav = h.slice(),
        topp = h.slice();
    for (let i = 1; i <= n; i++) {
        lav[i] = Math.min(lav[i], lav[i - 1] + g * (s[i] - s[i - 1]));
        topp[i] = Math.max(topp[i], topp[i - 1] - g * (s[i] - s[i - 1]));
    }
    for (let i = n - 1; i >= 0; i--) {
        lav[i] = Math.min(lav[i], lav[i + 1] + g * (s[i + 1] - s[i]));
        topp[i] = Math.max(topp[i], topp[i + 1] - g * (s[i + 1] - s[i]));
    }
    return h.map((_, i) => {
        const a = g * Math.max(0, s[i] - flatt),
            b = g * Math.max(0, s[n] - s[i] - flatt),
            m = lav[i] * 0.72 + topp[i] * 0.28;
        return Math.min(Math.max(m, h[0] - a, h[n] - b), h[0] + a, h[n] + b);
    });
};
const BYHOYDE = 16;
const stedHoyde = (s: Sted) => (s.i ? Math.max(3.4, raaHoyde(s.x, s.z)) : BYHOYDE);

const lagVei = ([a, b]: [number, number]): Linje => {
    const A = STED[a],
        B = STED[b],
        l = Math.hypot(B.x - A.x, B.z - A.z),
        n = Math.max(8, Math.round(l / 14)),
        cx = (A.x + B.x) / 2 + (B.z - A.z) * 0.1,
        cz = (A.z + B.z) / 2 - (B.x - A.x) * 0.1,
        x: number[] = [],
        z: number[] = [],
        h: number[] = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n,
            s = Math.sin(t * Math.PI),
            px = (1 - t) * (1 - t) * A.x + 2 * t * (1 - t) * cx + t * t * B.x,
            pz = (1 - t) * (1 - t) * A.z + 2 * t * (1 - t) * cz + t * t * B.z,
            sv = s * 70 * stoy(px / 420 + a, pz / 420 + b) + s * 16 * stoy(px / 90, pz / 90 + a);
        x.push(px - ((B.z - A.z) / l) * sv);
        z.push(pz + ((B.x - A.x) / l) * sv);
        h.push(Math.max(2.6, raaHoyde(x[i], z[i])));
    }
    h[0] = stedHoyde(A);
    h[n] = stedHoyde(B);
    return { x, z, h: ikkeBratt(x, z, jevnUt(h, 6, 5), 0.4, 38), bred: x.map(() => 3.1) };
};
// prettier-ignore
const ELVEPUNKT = [[-420, -1500], [-330, -1180], [-300, -860], [-215, -560], [-250, -330], [-205, -130], [-222, 40], [-262, 210], [-430, 400], [-760, 560], [-1080, 760], [-1330, 800], [-1420, 1040], [-1220, 1330], [-1090, 1640], [-1010, 1960]];
const lagElv = (): Linje => {
    const x: number[] = [],
        z: number[] = [],
        h: number[] = [],
        bred: number[] = [];
    for (let i = 0; i < ELVEPUNKT.length - 1; i++) {
        const p = (k: number) => ELVEPUNKT[klem(k, 0, ELVEPUNKT.length - 1)],
            [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
        for (let t = 0; t < 1; t += 0.05) {
            const f = (q: number) =>
                0.5 *
                (2 * b[q] +
                    (c[q] - a[q]) * t +
                    (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
                    (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
            x.push(f(0));
            z.push(f(1));
        }
    }
    let lavest = 60;
    for (let i = 0; i < x.length; i++) {
        const t = i / x.length;
        lavest = Math.min(lavest, raaHoyde(x[i], z[i]) - 2.2, 60 - 47 * jevn(t, 0, 0.36));
        lavest = Math.max(lavest, 0.15);
        h.push(lavest);
        bred.push(4.6 + 6 * t);
    }
    // Etter høydene, så vannet står like høyt som før havna ble gravd.
    for (let i = 0; i < x.length; i++) [x[i], z[i], bred[i]] = havna(x[i], z[i], bred[i]);
    return { x, z, h: jevnUt(h, 3, 3), bred };
};

/** En smal sti som følger lia. `topp` er høyden der den slutter. */
const lagSti = (STI: [number, number][], topp: number): Linje => {
    const x: number[] = [],
        z: number[] = [],
        h: number[] = [];
    for (let i = 0; i < STI.length - 1; i++) {
        const p = (k: number) => STI[klem(k, 0, STI.length - 1)],
            [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
        for (let t = 0; t < 1; t += 0.12) {
            const f = (q: number) =>
                0.5 *
                (2 * b[q] +
                    (c[q] - a[q]) * t +
                    (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
                    (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
            x.push(f(0));
            z.push(f(1));
        }
    }
    for (let i = 0; i < x.length; i++) h.push(utenVei(x[i], z[i]));
    h[h.length - 1] = topp;
    return { x, z, h: ikkeBratt(x, z, jevnUt(h, 4, 3), 0.42, 8), bred: x.map(() => 1.8) };
};
/** Landet rundt byen og Utkikken, før veiene er gravd inn. */
export const utenVei = (x: number, z: number) => {
    let h = raaHoyde(x, z);
    const fraBy = x * x + z * z;
    if (fraBy < 300 * 300) h = bland(BYHOYDE, h, jevn(Math.sqrt(fraBy), BYRADIUS + 14, 290));
    const dx = x - UTKIKKEN.x,
        dz = z - UTKIKKEN.z,
        d = Math.hypot(dx, dz);
    if (d < 190) {
        // Stupet vender mot byen i nord. Mot sør og øst går det slakt ned.
        const bak = (dz * 0.86 + dx * 0.5) / (d || 1),
            kant = 17 + 3.5 * stoy(dx / 13 + 7, dz / 13),
            bred = bland(15, 150, jevn(bak, -0.25, 0.75)),
            hylle = 6 * jevn(d, kant + bred * 0.35, kant + bred * 0.42);
        h = Math.max(
            h,
            bland(UTKIKKEN.topp + 0.6 * stoy(dx / 9, dz / 9), h, jevn(d - kant, 0, bred)) -
                hylle * jevn(-bak, 0, 0.5) * 0.5
        );
    }
    return h;
};

type Bit = { l: Linje; i: number };
const NETT = 96;
const lagNett = (linjer: Linje[], rundt: number) => {
    const m = new Map<number, Bit[]>();
    for (const l of linjer)
        for (let i = 0; i < l.x.length - 1; i++) {
            const ax = Math.floor((Math.min(l.x[i], l.x[i + 1]) - rundt) / NETT),
                bx = Math.floor((Math.max(l.x[i], l.x[i + 1]) + rundt) / NETT),
                az = Math.floor((Math.min(l.z[i], l.z[i + 1]) - rundt) / NETT),
                bz = Math.floor((Math.max(l.z[i], l.z[i + 1]) + rundt) / NETT);
            for (let u = ax; u <= bx; u++)
                for (let v = az; v <= bz; v++) {
                    const k = u * 4096 + v,
                        s = m.get(k);
                    if (s) s.push({ l, i });
                    else m.set(k, [{ l, i }]);
                }
        }
    return m;
};
const VEIRAND = 150,
    ELVERAND = 58,
    /** Stien til Ravneborg følger lia og graver ikke bort høyden borgen står på. */
    STIRAND = 24;
let nett: {
    vei: Map<number, Bit[]>;
    elv: Map<number, Bit[]>;
    veier: Linje[];
    elva: Linje;
    grave: Map<number, Bit[]>;
    borgsti: Map<number, Bit[]>;
} | null = null;
export const linjene = () => {
    if (!nett) {
        // Stiene ligger sist, så veiene har samme nummer som i VEI. Den til Utkikken er aller sist.
        const veier = VEI.map(lagVei),
            elva = lagElv(),
            // Stien fra brygga møter veien til Elva, i samme høyde.
            [mx, mz] = BRYGGESTI.at(-1)!,
            hit = veier[0].h.reduce(
                (a, h, i) => {
                    const d = Math.hypot(veier[0].x[i] - mx, veier[0].z[i] - mz);
                    return d < a.d ? { d, h } : a;
                },
                { d: 1e9, h: 0 }
            );
        veier.push(
            lagSti(BRYGGESTI, hit.h),
            lagSti(BORGSTI, RAVNEBORG.h),
            lagSti(STI, UTKIKKEN.topp)
        );
        const borgsti = veier.at(-2)!;
        nett = {
            veier,
            elva,
            vei: lagNett(veier, VEIRAND),
            elv: lagNett([elva], ELVERAND),
            grave: lagNett(
                veier.filter((l) => l !== borgsti),
                VEIRAND
            ),
            borgsti: lagNett([borgsti], STIRAND),
        };
    }
    return nett;
};
export type Naer = { d: number; h: number; bred: number };
const naermest = (m: Map<number, Bit[]>, x: number, z: number, ut: Naer) => {
    // Sammenligner avstandene i annen. Rota trekkes bare én gang, til slutt: dette kalles for hvert strå.
    let best = 1e18;
    const bits = m.get(Math.floor(x / NETT) * 4096 + Math.floor(z / NETT));
    if (bits)
        for (let k = 0; k < bits.length; k++) {
            const { l, i } = bits[k],
                ax = l.x[i],
                az = l.z[i],
                dx = l.x[i + 1] - ax,
                dz = l.z[i + 1] - az,
                t = klem(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1),
                ex = ax + dx * t - x,
                ez = az + dz * t - z,
                d = ex * ex + ez * ez;
            if (d < best) {
                best = d;
                ut.h = l.h[i] + (l.h[i + 1] - l.h[i]) * t;
                ut.bred = l.bred[i];
            }
        }
    ut.d = best < 1e18 ? Math.sqrt(best) : 1e9;
    return ut;
};
const vA: Naer = { d: 0, h: 0, bred: 0 },
    eA: Naer = { d: 0, h: 0, bred: 0 };
export const veiVed = (x: number, z: number, ut: Naer = { d: 0, h: 0, bred: 0 }) =>
    naermest(linjene().vei, x, z, ut);
/** Bare de store veiene og de gamle stiene. Formene i landet lå der før stien til Ravneborg kom. */
export const landveiVed = (x: number, z: number, ut: Naer = { d: 0, h: 0, bred: 0 }) =>
    naermest(linjene().grave, x, z, ut);
export const elvVed = (x: number, z: number, ut: Naer = { d: 0, h: 0, bred: 0 }) =>
    naermest(linjene().elv, x, z, ut);

/** Hvor langt det er til midten av elva fra et punkt i byen, i byens egne mål, som om elva var smal også i havna.
 *  Ved 8 står du i vannkanten. */
export const elvFraByen = (x: number, z: number) => {
    const e = elvVed(x + BYMIDT.x, z + BYMIDT.z, bE);
    return e.d - Math.max(0, e.bred - 8.4);
};
/** Er du på eller ved kaia? Der er det stein, og verken siv, leire eller sand. */
export const paaKaia = (wx: number, wz: number, kant = 9) =>
    NYBY.paa &&
    Math.abs(wz - BYMIDT.z - 150) < 60 &&
    Math.abs(wx - BYMIDT.x - 20) < 125 &&
    tilKaikant(wx - BYMIDT.x, wz - BYMIDT.z).d < kant;
const bE: Naer = { d: 0, h: 0, bred: 0 };

/** Borgen på høyden øst for byen, og høyden på bakken der. Se naboer.ts. */
export const RAVNEBORG = { x: 138, z: 130, h: 33.3 };
const borghoyder = new Map<Borgplass, number>();
/** Høyden på bakken i meter. Havet er 0. */
export const hoyde = (x: number, z: number) => {
    const paaOya = oyhoyde(x, z);
    if (paaOya !== null) return paaOya;
    let h = formet(x, z, utenVei(x, z), R);
    for (const s of STED) {
        if (!s.i) continue;
        const dx = x - s.x,
            dz = z - s.z,
            d = dx * dx + dz * dz;
        if (d < 130 * 130) h = bland(stedHoyde(s), h, jevn(Math.sqrt(d), 34, 130));
        const [lx, lz, ly] = LEIRPLASS[s.i];
        if (ly === undefined || d > 200 * 200) continue;
        h = bland(ly, h, jevn(Math.hypot(x - lx, z - lz), LEIRRADIUS - 2, LEIRRADIUS + 30));
    }
    const v = landveiVed(x, z, vA);
    // Der fjellet er høyt over veien, blir skråningen bredere, så det blir en dal og ikke en sprekk.
    if (v.d < VEIRAND)
        h =
            v.bred < 2
                ? bland(v.h, h, jevn(v.d, 2.2, 9 + Math.abs(h - v.h) * 1.1))
                : bland(v.h, h, jevn(v.d, 3.6, klem(34 + Math.abs(h - v.h) * 0.9, 34, VEIRAND)));
    const sti = naermest(linjene().borgsti, x, z, vA);
    if (sti.d < STIRAND)
        h = bland(sti.h, h, jevn(sti.d, 2.2, Math.min(STIRAND, 6 + Math.abs(h - sti.h) * 1.6)));
    const borg = borgVed(x, z, SKRAANING);
    if (borg) {
        // Under borgene er det flatt, så gulv, murer og ramper passer sammen.
        let y = borghoyder.get(borg);
        if (y === undefined)
            borghoyder.set(borg, (y = formet(borg.x, borg.z, utenVei(borg.x, borg.z), R)));
        h = bland(
            y,
            h,
            jevn(Math.hypot(x - borg.x, z - borg.z), borg.plan.r + 3, borg.plan.r + SKRAANING)
        );
    }
    // Toppen av høyden er planert, så murene og borggården i Ravneborg møter bakken.
    const ravn = Math.max(Math.abs(x - RAVNEBORG.x), Math.abs(z - RAVNEBORG.z));
    if (ravn < 28) h = bland(RAVNEBORG.h, h, jevn(ravn, 21, 28));
    if (NYBY.paa) h = nybyhoyde(x, z, h);
    const e = elvVed(x, z, eA);
    if (e.d < ELVERAND) {
        const dal = bland(e.h + 0.9, h, jevn(e.d, e.bred + 1.5, ELVERAND));
        h = Math.min(h, dal);
        h = bland(e.h - 1.7, h, jevn(e.d, Math.max(e.bred * 0.45, e.bred - 5.9), e.bred + 1.8));
    }
    // Byen står på helt flat grunn, så gater, murer og trapper møtes.
    const fraBy = x * x + z * z;
    if (fraBy < 104 * 104) h = bland(BYHOYDE, h, jevn(Math.sqrt(fraBy), BYRADIUS + 10, 104));
    // Berget Dalgrotta går inn i.
    const gx = x - DALGROTTA.x,
        gz = z - DALGROTTA.z;
    if (gx * gx + gz * gz < 90 * 90) h = grottaHaug(gx, gz, h);
    return h;
};
let grunn = NaN;
const grottaHaug = (gx: number, gz: number, h: number) => {
    if (Number.isNaN(grunn)) {
        grunn = 0;
        grunn = raaHoyde(DALGROTTA.x, DALGROTTA.z);
    }
    const flat = Math.hypot(gx, gz - 9),
        haug = Math.hypot(gx, (gz + 24) * 1.05);
    h = bland(grunn, h, jevn(flat, 16, 60));
    const inn = jevn(gz, -7, -0.8);
    return h + (1 - inn) * 19 * jevn(38 - haug, 0, 20) * (1 + 0.12 * stoy(gx / 6, gz / 6));
};

/* ---------- bruer: der veien krysser elva ---------- */
export type Bru = { x: number; z: number; r: number; lengde: number; h: number };
let bruer: Bru[] | null = null;
export const BRUBREDDE = 2.5;
export const alleBruer = () => {
    if (bruer) return bruer;
    bruer = [];
    const { veier, elva: e } = linjene();
    for (const v of veier)
        for (let i = 0; i < v.x.length - 1; i++)
            for (let k = 0; k < e.x.length - 1; k++) {
                const ax = v.x[i],
                    az = v.z[i],
                    bx = v.x[i + 1] - ax,
                    bz = v.z[i + 1] - az,
                    cx = e.x[k] - ax,
                    cz = e.z[k] - az,
                    dx = e.x[k + 1] - e.x[k],
                    dz = e.z[k + 1] - e.z[k],
                    n = bx * dz - bz * dx;
                if (Math.abs(n) < 1e-6) continue;
                const t = (cx * dz - cz * dx) / n,
                    u = (cx * bz - cz * bx) / n;
                if (t < 0 || t > 1 || u < 0 || u > 1) continue;
                const lengde = (e.bred[k] + 5.5) * 2;
                bruer.push({
                    x: ax + bx * t,
                    z: az + bz * t,
                    r: Math.atan2(bx, bz),
                    lengde,
                    h: Math.max(e.h[k] + 2.1, v.h[i]),
                });
            }
    return bruer;
};
/** Der du går: bakken, eller brudekket hvis du står på ei bru. */
export const bruVed = (x: number, z: number) => {
    for (const b of alleBruer()) {
        const dx = x - b.x,
            dz = z - b.z;
        if (dx * dx + dz * dz > b.lengde * b.lengde) continue;
        const lang = dx * Math.sin(b.r) + dz * Math.cos(b.r),
            tvers = dx * Math.cos(b.r) - dz * Math.sin(b.r);
        if (Math.abs(lang) < b.lengde / 2 && Math.abs(tvers) < BRUBREDDE)
            return b.h + 0.55 * Math.cos((lang / b.lengde) * Math.PI);
    }
    return null;
};

/** Høyden slik den er tegnet nær eleven, der bakken er flate trekanter. Da synker ingen ned. */
export const FINRUTE = 64 / 24;
const minne = new Map<number, number>();
const hjorne = (i: number, j: number) => {
    const k = i * 16384 + j;
    let h = minne.get(k);
    if (h === undefined) {
        if (minne.size > 60000) minne.clear();
        minne.set(k, (h = hoyde(i * FINRUTE, j * FINRUTE)));
    }
    return h;
};
export const bakke = (x: number, z: number) => {
    const fx = x / FINRUTE,
        fz = z / FINRUTE,
        i = Math.floor(fx),
        j = Math.floor(fz),
        u = fx - i,
        v = fz - j,
        a = hjorne(i, j),
        b = hjorne(i + 1, j),
        c = hjorne(i, j + 1);
    if (u + v <= 1) return a + (b - a) * u + (c - a) * v;
    const d = hjorne(i + 1, j + 1);
    return d + (c - d) * (1 - u) + (b - d) * (1 - v);
};
export const gulv = (x: number, z: number) => {
    const h = bakke(x, z),
        b = bruVed(x, z);
    return b !== null && b > h - 0.6 ? b : h + borgloft(x, z);
};
const eB: Naer = { d: 0, h: 0, bred: 0 },
    tB = { d: 0, y: 0 };
/** Vannflata i et punkt: elva der den renner, tjernet hvis du er ved et, ellers havet. */
export const vannflate = (x: number, z: number) => {
    const e = elvVed(x, z, eB);
    if (e.d < e.bred + 2) return Math.max(0, e.h - 0.35);
    return tjernVed(x, z, tB).d < 2.5 ? tB.y : 0;
};

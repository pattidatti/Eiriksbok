// Bukkene Bruse. De slåss med å dytte: treffer de deg, flyr du, og treffer du dem, flyr de. Det som teller, er
// hvem som havner i elva. Rene regler, så de er like alene og på tjeneren. Brua står i brutroll.ts.

import type { Kryp, Mal, Omgivelse, Sone, Treff } from './kryp';
import { klem, vinkel } from './tall';

export type Bukkeslag = 'kje' | 'bukk' | 'bruse';
export type Bukken = {
    navn: string;
    liv: number;
    fart: number;
    /** Hvor bred den er, og hvor stor den tegnes. */
    r: number;
    skala: number;
    tung: number;
    skade: number;
    /** Hvor hardt den stanger deg, og hvor fort den stormer. */
    kast: number;
    storm: number;
    varsel: number;
    pust: number;
    xp: number;
};
// prettier-ignore
export const BUKKER: Record<Bukkeslag, Bukken> = {
    kje:   { navn: 'Lillebukk',         liv: 60,  fart: 4.6, r: 0.5,  skala: 0.9,  tung: 0.9, skade: 4,  kast: 11, storm: 10.5, varsel: 0.65, pust: 1.1, xp: 1 },
    bukk:  { navn: 'Mellombukk',        liv: 170, fart: 4.2, r: 0.85, skala: 1.5,  tung: 1.5, skade: 8,  kast: 13, storm: 11,   varsel: 0.8,  pust: 1.5, xp: 3 },
    bruse: { navn: 'Store Bukken Bruse', liv: 900, fart: 3.6, r: 1.7,  skala: 3.5,  tung: 7,   skade: 12, kast: 17, storm: 14,   varsel: 1.35, pust: 1.3, xp: 30 },
};
export const bukken = (k: { verv?: string }): Bukken | null =>
    k.verv && k.verv in BUKKER ? BUKKER[k.verv as Bukkeslag] : null;

/** Det den holder på med. Tallet går over nettet i `slag`. Hopp er SIKT pluss avstanden i kvarte meter. */
/** Et «dytt» som ikke flytter noen: bare lyden fra hornet, som får bukken til å glemme angrepet sitt. */
export const HORNSTOT = -1;
/** Så lenge står den og rister på hodet etterpå. */
const HORNSTANS = 1.6;
export const GJOR = { stang: 1, tramp: 6, vakler: 7, henger: 8, svimmel: 9 } as const;
const SIKT = 10;
export const HOPPTID = 0.62,
    HOPPRING = 2.7,
    TRAMPRING = 4.6,
    /** Så lenge den store er svimmel etter en sperring, og så lenge han vakler på kanten. */
    SVIMMEL = 5.2,
    VAKLER = 1.9,
    HENGER = 2.6;
export const hopper = (k: Pick<Kryp, 't' | 'slag'>) => k.t === 'slag' && k.slag >= SIKT;
export const stormer = (k: Pick<Kryp, 't' | 'slag'>) => k.t === 'slag' && k.slag === GJOR.stang;
export const henger = (k: Pick<Kryp, 't' | 'slag'>) => k.t === 'nede' && k.slag === GJOR.henger;
/** Nå kan du dytte ham. */
export const kanDyttes = (k: Kryp) => k.verv !== 'bruse' || (k.t === 'nede' && !henger(k));

/** Det brua gjør med dem som står på den. */
export type Brua = {
    /** Så langt går den store, begge veier. Landfestene er for trange for ham. */
    slutt: number;
    /** Hvor langt det er til kanten. Over null er det ingenting under beina. */
    kant: (x: number, z: number) => number;
    /** Noen tunge landet her. */
    landet: (x: number, z: number) => void;
    /** Sperringen her, eller -1. */
    sperring: (x: number, z: number, r: number) => number;
    knus: (i: number) => void;
};

/** Der det kommer til å treffe, så du ser det på plankene. */
export const bukkesoner = (k: Pick<Kryp, 'x' | 'z' | 'r' | 'slag' | 'verv'>): Sone[] => {
    const b = bukken(k)!;
    if (k.slag === GJOR.tramp) return [{ form: 'ring', x: k.x, z: k.z, r: TRAMPRING }];
    if (k.slag === GJOR.stang)
        return [
            {
                form: 'bane',
                x: k.x,
                z: k.z,
                v: k.r,
                l: k.verv === 'bruse' ? 26 : 7,
                b: b.r + 0.15,
            },
        ];
    if (k.slag < SIKT) return [];
    const d = (k.slag - SIKT) / 4;
    return [{ form: 'ring', x: k.x + Math.sin(k.r) * d, z: k.z + Math.cos(k.r) * d, r: HOPPRING }];
};
/** Så mye av skaden som går inn. Det er elva som er farlig, ikke sverdet. */
export const bukkesaar = (k: Kryp) =>
    k.verv !== 'bruse' ? 0.4 : k.t === 'nede' && !henger(k) ? 0.7 : 0.04;

/** Du slo den. Svarer med skaden. Den store får bare ett poeng igjen til noen dytter ham uti. */
export const skadBukk = (
    k: Kryp,
    s: number,
    fraX: number,
    fraZ: number,
    dytt: number,
    hendt: Treff[]
) => {
    if (hopper(k) || henger(k)) return 0;
    if (dytt === HORNSTOT) {
        // Også den store må stoppe opp. Er den svimmel eller nede, får den bli det.
        if (k.t === 'varsel' || k.t === 'slag' || k.t === 'jag' || k.t === 'pust') {
            k.t = 'pust';
            k.tid = HORNSTANS;
            k.slag = 0;
            k.vx = k.vz = 0;
        }
        return 0;
    }
    const b = bukken(k)!,
        stor = k.verv === 'bruse';
    k.liv = Math.max(stor ? 1 : 0, k.liv - s);
    k.truffet = 0.16;
    k.sint = 8;
    if (dytt > 0 && kanDyttes(k)) {
        const dx = k.x - fraX,
            dz = k.z - fraZ,
            d = Math.hypot(dx, dz) || 1,
            f = dytt / (stor ? 2 : b.tung);
        // Den som stormer mot deg og får et slag, mister farten den hadde.
        if (k.t === 'slag') k.vx = k.vz = 0;
        k.vx += (dx / d) * f;
        k.vz += (dz / d) * f;
        k.glir = Math.max(k.glir ?? 0, 0.24 + dytt * 0.045);
        if (!stor && k.t !== 'nede' && (k.verv === 'kje' || dytt > 6)) {
            k.t = 'pust';
            k.tid = 0.45 + dytt * 0.03;
            k.slag = 0;
        }
    }
    if (k.liv <= 0) {
        k.t = 'dod';
        k.tid = 0;
        hendt.push({ slag: 'dod', fra: k });
    }
    return s;
};

export const stegBukk = (k: Kryp, dt: number, o: Omgivelse, hendt: Treff[]) => {
    const b = bukken(k)!,
        stor = k.verv === 'bruse',
        bru = o.bru;
    k.truffet = Math.max(0, k.truffet - dt);
    k.sint = Math.max(0, k.sint - dt);
    if (k.t === 'dod') {
        k.tid += dt;
        k.fart = 0;
        return;
    }
    k.tid -= dt;
    k.ladd = (k.ladd ?? 1) - dt;
    let mal: Mal | null = null,
        naer = 1e9;
    for (const m of o.mal) {
        if (m.skjult || m.bare) continue;
        const d = Math.hypot(m.x - k.x, m.z - k.z);
        if (d < naer) {
            naer = d;
            mal = m;
        }
    }
    let vilX = 0,
        vilZ = 0,
        vil = 0;
    const mot = (x: number, z: number, fart: number) => {
            const p = o.veien ? o.veien(k.x, k.z, x, z, b.r) : { x, z },
                d = Math.hypot(p.x - k.x, p.z - k.z) || 1;
            vilX = (p.x - k.x) / d;
            vilZ = (p.z - k.z) / d;
            vil = fart * Math.min(1, d);
        },
        treff = (m: Mal, skade: number, kast: number) =>
            hendt.push({ slag: 'treff', mal: m.id, skade, fra: k, kast }),
        ring = (r: number) => {
            for (const m of o.mal)
                if (!m.ute && !m.bare && Math.hypot(m.x - k.x, m.z - k.z) < r + m.r)
                    treff(m, b.skade, b.kast);
        },
        ned = (tid: number, slag: number) => {
            k.t = 'nede';
            k.tid = tid;
            k.slag = slag;
            k.vx = k.vz = 0;
        },
        varsle = (slag: number, tid: number) => {
            k.t = 'varsel';
            k.slag = slag;
            k.tid = tid;
            k.r = Math.atan2(mal!.x - k.x, mal!.z - k.z);
            hendt.push({ slag: stor ? 'brol' : 'varsel', fra: k });
        };
    // Etter 60 prosent av livet blir den store ivrigere.
    const ivrig = stor && k.liv < k.maks * 0.4 ? 0.8 : 1;
    switch (k.t) {
        case 'ro':
            // De tripper inn på brua på rekke og rad.
            if (k.vei && Math.hypot(k.vei.x - k.x, k.vei.z - k.z) > 0.8) {
                mot(k.vei.x, k.vei.z, b.fart * k.vei.fart);
                if (naer > 5 || stor) break;
            }
            k.t = 'jag';
            k.vei = null;
            k.ladd = 0.3 + o.r() * 0.9;
            break;
        case 'jag': {
            if (!mal) {
                mot(k.hx * 0.4, 0, b.fart * 0.4);
                break;
            }
            k.mal = mal.id;
            const klar = k.ladd <= 0;
            if (stor) {
                if (klar && naer < 5.2 && (k.runde ?? 0) % 3 !== 0) {
                    k.runde = (k.runde ?? 0) + 1;
                    k.ladd = 1.6 * ivrig;
                    varsle(GJOR.tramp, 0.95);
                } else if (klar) {
                    k.runde = (k.runde ?? 0) + 1;
                    k.ladd = 2.4 * ivrig;
                    varsle(GJOR.stang, b.varsel * ivrig);
                } else if (naer > 7)
                    mot(bru ? klem(mal.x, -bru.slutt, bru.slutt) : mal.x, mal.z * 0.6, b.fart);
                else k.r += vinkel(k.r, Math.atan2(mal.x - k.x, mal.z - k.z)) * Math.min(1, dt * 4);
                break;
            }
            if (klar && k.verv === 'bukk' && naer > 3.4 && naer < 12) {
                k.ladd = 1.9 + o.r();
                varsle(SIKT + Math.round(naer * 4), b.varsel);
                break;
            }
            if (klar && naer < 6.4) {
                k.ladd = 1.2 + o.r() * 1.4;
                varsle(GJOR.stang, b.varsel);
                break;
            }
            // Den stiller seg opp i en bue rundt deg, så ikke alle kommer fra samme kant.
            const v = Math.atan2(k.x - mal.x, k.z - mal.z) + (((k.id * 37) % 7) / 7 - 0.5) * 0.9,
                ut = klar ? 4 : 5.2;
            mot(mal.x + Math.sin(v) * ut, klem(mal.z + Math.cos(v) * ut, -5, 5), b.fart);
            if (vil < 1) {
                vil = 0;
                k.r += vinkel(k.r, Math.atan2(mal.x - k.x, mal.z - k.z)) * Math.min(1, dt * 7);
            }
            break;
        }
        case 'varsel':
            if (mal && k.slag === GJOR.stang && k.tid > (stor ? 0.5 : 0.26))
                k.r += klem(vinkel(k.r, Math.atan2(mal.x - k.x, mal.z - k.z)), -2.6 * dt, 2.6 * dt);
            if (k.tid > 0) break;
            if (k.slag === GJOR.tramp) {
                hendt.push({ slag: 'slam', fra: k });
                ring(TRAMPRING);
                bru?.landet(k.x + Math.sin(k.r) * 2.4, k.z + Math.cos(k.r) * 2.4);
                k.t = 'pust';
                k.tid = b.pust;
                k.slag = 0;
                break;
            }
            k.t = 'slag';
            k.tid = k.slag >= SIKT ? HOPPTID : stor ? 3 : 0.62;
            k.lart = [];
            break;
        case 'slag':
            if (k.slag >= SIKT) {
                // I lufta. Ringen ligger stille mens den nærmer seg.
                const igjen = (k.slag - SIKT) / 4,
                    d = igjen * klem(dt / Math.max(k.tid + dt, dt), 0, 1);
                k.x += Math.sin(k.r) * d;
                k.z += Math.cos(k.r) * d;
                k.vx = k.vz = 0;
                k.fart = 0;
                k.slag = SIKT + Math.max(0, (igjen - d) * 4);
                if (k.tid > 0) return;
                hendt.push({ slag: 'slam', fra: k });
                ring(HOPPRING);
                if (bru && bru.kant(k.x, k.z) > 0.2) return faller(k, hendt);
                bru?.landet(k.x, k.z);
                k.t = 'pust';
                k.tid = b.pust;
                k.slag = 0;
                return;
            }
            k.vx = Math.sin(k.r) * b.storm;
            k.vz = Math.cos(k.r) * b.storm;
            for (const m of o.mal) {
                if (m.ute || m.bare || k.lart.includes(m.id)) continue;
                if (Math.hypot(m.x - k.x, m.z - k.z) > b.r + m.r + (stor ? 0.7 : 0.45)) continue;
                k.lart.push(m.id);
                treff(m, b.skade, b.kast);
                if (!stor) k.tid = 0;
            }
            {
                const f = b.r + 0.4,
                    i = bru?.sperring(k.x + Math.sin(k.r) * f, k.z + Math.cos(k.r) * f, 0.5) ?? -1;
                if (i >= 0) {
                    if (stor) {
                        // Rett i sperringen. Nå er det din tur.
                        bru!.knus(i);
                        ned(SVIMMEL, GJOR.svimmel);
                    } else {
                        ned(1.5, GJOR.svimmel);
                        k.vx = -Math.sin(k.r) * 4;
                        k.vz = -Math.cos(k.r) * 4;
                    }
                    hendt.push({ slag: 'svimmel', fra: k });
                    return;
                }
                // Ved enden av brua snur han.
                if (stor && bru && k.x * Math.sign(k.vx) > bru.slutt) k.tid = 0;
                if (
                    stor &&
                    bru &&
                    k.tid > 0 &&
                    k.tid < 2.75 &&
                    bru.kant(k.x + Math.sin(k.r) * 1.7, k.z + Math.cos(k.r) * 1.7) > -0.2
                ) {
                    // Han bråbremser og står og vakler ytterst.
                    ned(VAKLER, GJOR.vakler);
                    hendt.push({ slag: 'sklir', fra: k });
                    return;
                }
            }
            if (k.tid <= 0) {
                k.t = 'pust';
                k.tid = b.pust * (0.8 + o.r() * 0.4);
                // Har han badet to ganger, snur han annenhver gang og kommer rett tilbake.
                const runde = k.runde ?? 0;
                if (stor && k.liv <= k.maks * 0.4 && Math.floor(runde / 3) % 2 === 0) {
                    k.tid = k.ladd = 0.35;
                    k.runde = runde + 3 - (runde % 3);
                }
                k.slag = 0;
                k.vx *= 0.25;
                k.vz *= 0.25;
            }
            break;
        case 'pust':
            if (k.tid <= 0) k.t = 'jag';
            break;
        case 'nede':
            if (k.tid > 0) break;
            k.t = 'pust';
            k.tid = 0.7;
            // Han henger ikke lenger. Han klatrer opp, og går inn mot midten.
            if (k.slag === GJOR.henger) k.z -= Math.sign(k.z) * 1.2;
            k.slag = 0;
            k.ladd = 1.2;
            break;
        default:
            k.t = 'jag';
    }
    if ((k.glir ?? 0) > 0) k.glir! -= dt;
    // Is og olje på plankene. Der får ingen klauver feste.
    const q = o.stoffer.rute(k.x, k.z),
        glatt = !!q && (q.is > 0 || q.olje > 0);
    if (glatt && !stor && Math.hypot(k.vx, k.vz) > 2) k.glir = Math.max(k.glir ?? 0, 0.5);
    const glir = (k.glir ?? 0) > 0,
        stang = stormer(k);
    if (henger(k)) return;
    if (!stang) {
        const f = Math.min(1, dt * (glatt ? 0.6 : glir ? 1.4 : 9));
        k.vx += (vilX * vil - k.vx) * f;
        k.vz += (vilZ * vil - k.vz) * f;
    }
    const p = { x: k.x + k.vx * dt, z: k.z + k.vz * dt },
        ute = bru ? bru.kant(p.x, p.z) : -9;
    // Over kanten og ned. Den store får tak med klauvene, og klatrer opp igjen to ganger.
    if (ute > -b.r * 0.95 && (glir || (stang && !stor) || ute > 0.5)) {
        const ut = bru!.kant(p.x + k.vx * 0.1, p.z + k.vz * 0.1) > ute + 0.1;
        if (ut || ute > 0.5) {
            k.x = p.x;
            k.z = p.z;
            if (!stor) return faller(k, hendt);
            k.liv -= Math.ceil(k.maks / 3);
            if (k.liv <= 0) return faller(k, hendt);
            ned(HENGER, GJOR.henger);
            k.glir = 0;
            hendt.push({ slag: 'henger', fra: k });
            return;
        }
    }
    o.kolliderer(p, b.r);
    k.x = p.x;
    k.z = p.z;
    k.fart = Math.hypot(k.vx, k.vz) / b.fart;
    if (vil > 0.1 && k.t !== 'nede')
        k.r += vinkel(k.r, Math.atan2(vilX, vilZ)) * Math.min(1, dt * (stor ? 5 : 9));
};
/** To bukker kan ikke stå oppi hverandre. Den tyngste flytter seg minst, og ingen skyves utfor av det. */
export const spredBukker = (l: Kryp[], kant: number) => {
    const fri = (k: Kryp) => k.t !== 'dod' && !hopper(k) && !henger(k) && !!bukken(k);
    for (let i = 0; i < l.length; i++)
        for (let j = i + 1; j < l.length; j++) {
            const a = l[i],
                b = l[j];
            if (!fri(a) || !fri(b)) continue;
            const A = bukken(a)!,
                B = bukken(b)!,
                r = (A.r + B.r) * 1.05,
                dx = b.x - a.x,
                dz = b.z - a.z,
                d = Math.hypot(dx, dz);
            if (d >= r) continue;
            const ux = d > 0.01 ? dx / d : 0,
                uz = d > 0.01 ? dz / d : 1,
                f = (r - d) * 0.35,
                del = B.tung / (A.tung + B.tung);
            for (const [k, q, n] of [
                [a, A, -del],
                [b, B, 1 - del],
            ] as const) {
                const maks = Math.max(Math.abs(k.z), kant - q.r * 1.2);
                k.x += ux * f * n;
                k.z = klem(k.z + uz * f * n, -maks, maks);
            }
        }
};
const faller = (k: Kryp, hendt: Treff[]) => {
    k.t = 'dod';
    k.liv = k.tid = 0;
    hendt.push({ slag: 'dod', fra: k });
};

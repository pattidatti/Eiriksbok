// Merkes det å ha bedre utstyr? Her slåss en helt vanlig elev, som ser omtrent seks av ti slag komme, i hvert
// trinn: gjennom hele Dalgrotta, og mot flokker på nivået sitt. Og her er stigen fra kobber til stjerne:
// det du lager underveis, skal være nok trening til det neste, så ingen må smelte barrer bare for nivået.

import { JOBBKORT } from './jobbkamper';
import type { Kort } from './regissor';
import { describe, expect, it, vi } from 'vitest';
import { beboere, kolliderI, lagHule, romVed, type Hule } from './hule';
import {
    ARTER,
    langt,
    treffesAv,
    breddeAv,
    giSlekt,
    nyttKryp,
    rekkeAv,
    skad,
    spre,
    stegKryp,
    storslag,
    styrkeFor,
    type Dyr,
    type Kryp,
    type Treff,
} from './kryp';
import { fyllBakhold, type Bakhold } from './bakhold';
import { stegManus, type Manus } from './manus';
import { EGNE_KORT, kampniva } from './scener';
import { gruveVed } from './gruver';
import { HENT, lagRute, type Vekst } from './natur';
import type { Land } from './kart';
import { SLEKTENE, SLEKTER, type Slektsnavn } from './slekter';
import { taktikk } from './taktikk';
import { Stoffer } from './stoffer';
import { lagTilfeldig, vinkel } from './tall';
import {
    BUKSER,
    HJELM,
    KLAER,
    kampxpFor,
    livAv,
    METALL,
    nivaFor,
    OPPSKRIFTER,
    REDSKAP,
    SKJOLD,
    SKULDRE,
    skadeAv,
    slipper,
    TOMT,
    VAAPEN,
    vernAv,
    xpFor,
    type Trinn,
    type Utstyr,
} from './ting';

vi.setConfig({ testTimeout: 60_000 });

type P = { x: number; z: number };
const DT = 1 / 30,
    TRINN: Trinn[] = [0, 1, 2, 3, 4, 5],
    /** Omtrent kampnivået ditt når du har fått et helt sett. */
    NIVA = [1, 5, 12, 30, 50, 75],
    sett = (n: Trinn): Utstyr => ({
        ...TOMT,
        vaapen: n,
        klaer: n,
        bukser: n,
        skuldre: n,
        hjelm: n,
        skjold: n,
    });

/** Så lenge varte den siste kampen, i sekunder. */
let varte = 0;
/** Slåss til alle er slått, eller eleven faller. Svarer med hvor stor del av livet som er igjen. */
const slaass = (
    alle: Kryp[],
    n: Trinn,
    start: P,
    r: () => number,
    mat: number,
    hule: Hule | null,
    niva = NIVA[n],
    /** En kamp med manus slipper flere løs underveis, og sier fra når den er over. */
    manus?: (dt: number, elev: P & { r: number }) => boolean
) => {
    const u = sett(n),
        J = { ...start, id: 0, r: 0.35, ute: false, skjult: false, fart: 5 },
        o = {
            stoffer: new Stoffer(() => false),
            mal: [J],
            r,
            kolliderer: (p: P, rad: number) => {
                if (hule) kolliderI(hule, p, rad);
            },
            lengst: 60,
        },
        maks = livAv(niva),
        ser = new Map<number, boolean>(),
        gaa = (til: P, fart: number) => {
            const d = Math.hypot(til.x - J.x, til.z - J.z) || 1;
            J.x += ((til.x - J.x) / d) * fart;
            J.z += ((til.z - J.z) / d) * fart;
        },
        bort = (k: Kryp) => Math.hypot(k.x - J.x, k.z - J.z) - breddeAv(k);
    let liv = maks,
        usaarbar = 1,
        ro = 0,
        kombo = 0;
    for (let t = 0; t < 240 && liv > 0; t += DT) {
        const lever = alle.filter((k) => k.t !== 'dod'),
            h: Treff[] = [];
        if (manus ? manus(DT, J) : !lever.length) {
            varte = t;
            return liv / maks;
        }
        if (!lever.length) continue;
        taktikk(lever, DT);
        for (const k of lever) stegKryp(k, DT, o, h);
        spre(lever);
        usaarbar -= DT;
        for (const q of h)
            if (q.slag === 'treff' && usaarbar <= 0) {
                liv -= Math.max(1, Math.round(q.skade * slipper(vernAv(u, niva))));
                usaarbar = 0.55;
            }
        if (liv > 0 && liv < maks * 0.4 && mat-- > 0) liv += 25;
        // Ser eleven at noen løfter hånda, hopper den unna. Men den ser det ikke hver gang.
        let fare: Kryp | null = null;
        for (const k of lever)
            if (k.t === 'varsel' || k.t === 'slag') {
                if (!ser.has(k.id)) ser.set(k.id, r() < 0.6);
                if (
                    ser.get(k.id) &&
                    (bort(k) < rekkeAv(k) + ARTER[k.dyr].kast ||
                        ((k.dyr === 'gloso' || k.slekt) && treffesAv(k, J.x, J.z, 0.4)))
                )
                    fare = k;
            } else ser.delete(k.id);
        const k = lever.reduce((a, b) => (bort(a) < bort(b) ? a : b));
        ro -= DT;
        if (fare && fare.dyr === 'gloso' && langt(fare)) {
            // En som stormer, går du til siden for.
            const v =
                fare.r +
                (vinkel(fare.r, Math.atan2(J.x - fare.x, J.z - fare.z)) < 0 ? -1.571 : 1.571);
            J.x += Math.sin(v) * 0.2;
            J.z += Math.cos(v) * 0.2;
        } else if (fare?.slekt && storslag(fare) && treffesAv(fare, J.x, J.z, 0.35)) {
            // Merket på bakken viser hvor det treffer. Da går en elev korteste vei ut av det.
            {
                let beste = Math.atan2(J.x - fare.x, J.z - fare.z),
                    kort = 1e9;
                for (let i = 0; i < 12; i++)
                    for (const l of [0.6, 1.2, 1.8, 2.4, 3, 4]) {
                        const v = i * 0.5236;
                        if (l >= kort) break;
                        if (treffesAv(fare, J.x + Math.sin(v) * l, J.z + Math.cos(v) * l, 0.35))
                            continue;
                        kort = l;
                        beste = v;
                    }
                J.x += Math.sin(beste) * 0.2;
                J.z += Math.cos(beste) * 0.2;
            }
        } else if (fare && !(fare.slekt && storslag(fare))) gaa(fare, -0.2);
        else if (bort(k) > 1.3) gaa(k, 0.19);
        else if (ro <= 0) {
            kombo = (kombo % 3) + 1;
            const tung = kombo === 3,
                v = Math.atan2(k.x - J.x, k.z - J.z);
            for (const q of lever) {
                const skjevt = Math.abs(vinkel(v, Math.atan2(q.x - J.x, q.z - J.z)));
                if (bort(q) > (tung ? 2.4 : 2)) continue;
                if (bort(q) > 0.5 && skjevt > (tung ? 1.5 : 1.15)) continue;
                const s = skadeAv(u.vaapen, niva) * (tung ? 1.7 : 1) * (0.88 + r() * 0.24);
                skad(q, s, J.x, J.z, tung ? 9 : 4, h);
            }
            ro = tung ? 0.525 : 0.42;
        }
        if (hule) kolliderI(hule, J, 0.35);
    }
    return 0;
};

/** Hvor mange ganger eleven faller på vei gjennom hele Dalgrotta. De slåtte er borte når den våkner ved bålet. */
const fallIDalgrotta = (n: Trinn) => {
    const h = lagHule(77),
        RUNDER = 5,
        rom: number[] = [];
    for (const q of h.rom)
        for (let fro = 1; fro <= RUNDER; fro++) {
            const r = lagTilfeldig(fro);
            let alle = beboere(h).filter((k) => romVed(h, k.hx, k.hz).i === q.i);
            rom[q.i] ??= 0;
            while (alle.length && rom[q.i] < 20 * RUNDER) {
                if (slaass(alle, n, { x: q.x, z: q.z + q.r * 0.8 }, r, 1, h)) break;
                rom[q.i]++;
                alle = alle
                    .filter((k) => k.t !== 'dod')
                    .map((k) => {
                        const ny = nyttKryp(k.dyr, k.hx, k.hz, k.styrke);
                        ny.liv = k.dyr === 'kjempe' ? k.liv + (k.maks - k.liv) / 4 : k.liv;
                        return ny;
                    });
            }
        }
    return rom.map((f) => f / RUNDER);
};
const alt = (l: number[]) => l.reduce((a, b) => a + (b ?? 0), 0);

/** Hvor ofte eleven slår en flokk på et nivå, 0-1, og hvor mye liv hen har igjen i snitt. */
const moter = (n: Trinn, mitt: number, dyr: Dyr, antall: number, deres = mitt, RUNDER = 20) => {
    let vant = 0,
        liv = 0;
    for (let fro = 1; fro <= RUNDER; fro++) {
        const flokk = Array.from({ length: antall }, (_, i) => {
                const v = (i / antall) * 6.283;
                return nyttKryp(dyr, Math.cos(v) * 3, 9 + Math.sin(v) * 3, styrkeFor(deres));
            }),
            igjen = slaass(flokk, n, { x: 0, z: 0 }, lagTilfeldig(fro), 0, null, mitt);
        if (igjen > 0) vant++;
        liv += igjen / RUNDER;
    }
    return { vant: vant / RUNDER, liv };
};
/** Det en vanlig elev har på seg på dette nivået. */
const klaerPaa = (niva: number) => TRINN.filter((n) => niva >= NIVA[n]).at(-1)!;

describe('utstyret merkes', () => {
    it('gjør hvert trinn tydelig sterkere enn det forrige', () => {
        for (const n of TRINN.slice(1)) {
            expect(VAAPEN[n].kraft / VAAPEN[n - 1].kraft, `våpen ${n}`).toBeGreaterThan(1.09);
            expect(
                slipper(vernAv(sett((n - 1) as Trinn))) / slipper(vernAv(sett(n)))
            ).toBeGreaterThan(1.15);
            for (const l of [KLAER, HJELM, SKJOLD, BUKSER, SKULDRE])
                expect(l[n].vern - l[n - 1].vern).toBeGreaterThanOrEqual(3);
            if (n > 1) expect(REDSKAP[n].kraft / REDSKAP[n - 1].kraft).toBeGreaterThan(1.25);
        }
        expect(METALL.length).toBe(6);
    });
    it('lar en ny elev komme et stykke inn i Dalgrotta, men ikke gjennom', () => {
        const rom = fallIDalgrotta(0);
        expect(alt(rom.slice(0, 4))).toBeLessThan(2);
        expect(alt(rom)).toBeGreaterThan(25);
    });
    it('lar den som har fullt kobber, klare Dalgrotta', () => {
        const [skinn, kobber, jern] = ([1, 2, 3] as Trinn[]).map((n) => alt(fallIDalgrotta(n)));
        expect(kobber).toBeLessThan(6);
        expect(skinn).toBeGreaterThan(kobber * 1.5);
        expect(jern).toBeLessThan(2);
    });
});

const STEG = [5, 12, 20, 30, 45, 60, 75, 99];
describe('nivåene passer sammen hele veien fra 1 til 99', () => {
    it('lar en ny elev uten utstyr klare den første ulven, og to av dem', () => {
        expect(moter(0, 1, 'ulv', 1).vant).toBe(1);
        expect(moter(0, 1, 'ulv', 2).vant).toBe(1);
        expect(moter(0, 1, 'tusse', 2).vant).toBe(1);
    });
    it('gjør at en flokk på ditt eget nivå koster, men går bra', () => {
        for (const n of STEG) {
            const m = moter(klaerPaa(n), n, 'ulv', 4);
            expect(m.vant, `nivå ${n}`).toBeGreaterThanOrEqual(0.9);
            expect(m.liv, `nivå ${n}`).toBeGreaterThan(0.35);
            expect(m.liv, `nivå ${n}`).toBeLessThan(0.85);
        }
    });
    it('gjør en stor flokk for mye for den som står og tar imot alene', () => {
        for (const n of STEG)
            expect(moter(klaerPaa(n), n, 'ulv', 8, n, 60).liv, `nivå ${n}`).toBeLessThan(0.45);
    });
    it('straffer den som går for langt ut, og lønner bedre utstyr', () => {
        for (const n of STEG.slice(1)) {
            const k = klaerPaa(n),
                her = moter(k, n, 'ulv', 4, n, 60).liv;
            expect(moter(k, n, 'ulv', 4, n + 15, 60).liv, `nivå ${n}`).toBeLessThan(her - 0.03);
            expect(moter((k - 1) as Trinn, n, 'ulv', 4, n, 60).liv, `nivå ${n}`).toBeLessThan(
                her - 0.03
            );
        }
        // Ny på fastlandet, og langt inn i Storskogen.
        for (const dyr of ['ulv', 'tusse', 'edderkopp'] as const)
            expect(moter(1, 3, dyr, 5, 25).vant, dyr).toBeLessThan(0.35);
    });
    it('lar en flink elev komme til toppen, men ikke fort', () => {
        expect(kampxpFor(99)).toBeGreaterThan(2e7);
    });
});

/** Landet eleven er i på det nivået, så flokken får de variantene som hører hjemme der. */
const landFor = (n: number): Land =>
    n < 13
        ? 'dal'
        : n < 22
          ? 'skog'
          : n < 35
            ? 'kyst'
            : n < 57
              ? 'fjell'
              : n < 78
                ? 'ild'
                : 'taake';

/** Eleven kommer gående og slåss til det er over. Ingen mat, og ingen krukker. */
const bakhold = (slag: Bakhold['slag'], niva: number, mitt: number, n = klaerPaa(mitt)) => {
    let vant = 0,
        liv = 0;
    const RUNDER = 120;
    for (let fro = 1; fro <= RUNDER; fro++) {
        const b: Bakhold = {
                id: 'B',
                slag,
                x: 0,
                z: 0,
                r: 0,
                side: 1,
                bred: true,
                land: landFor(niva),
                niva,
            },
            igjen = slaass(
                fyllBakhold(b, { x: 0, z: -12 }),
                n,
                { x: 0, z: -12 },
                lagTilfeldig(fro),
                0,
                null,
                mitt
            );
        if (igjen > 0) vant++;
        liv += igjen / RUNDER;
    }
    return { vant: vant / RUNDER, liv };
};
describe('bakholdene på veiene', () => {
    it('går bra for en vanlig elev på samme nivå', () => {
        for (const n of [1, 3, 5, 6, 8, 12, 15, 22, 40, 70])
            for (const slag of ['stokk', 'ulver', 'spinn'] as const) {
                const m = bakhold(slag, n, n);
                // En flokk som omringer deg, koster litt mer liv. Men du vinner like ofte.
                expect(m.vant, `${slag} ${n}`).toBeGreaterThanOrEqual(0.9);
                expect(m.liv, `${slag} ${n}`).toBeGreaterThan(0.32);
            }
    });
    it('slår ikke ned en ny elev uten utstyr på vei til Åsene', () => {
        // De er aldri mer enn to nivåer over deg (`passerBakhold`).
        for (const slag of ['stokk', 'ulver'] as const) {
            expect(bakhold(slag, 3, 1, 0).vant, slag).toBeGreaterThanOrEqual(0.95);
            expect(bakhold(slag, 5, 3, 0).vant, slag).toBeGreaterThanOrEqual(0.9);
            for (const [de, du, n] of [
                [8, 6, 1],
                [10, 8, 1],
                [14, 12, 2],
                [16, 14, 2],
            ] as const)
                expect(bakhold(slag, de, du, n).vant, `${slag} ${de}`).toBeGreaterThanOrEqual(0.95);
        }
    });
    it('lar deg klare et troll alene', () => {
        for (const n of [18, 25, 28, 35, 50, 70])
            expect(bakhold('troll', n, n).vant, `troll ${n}`).toBeGreaterThanOrEqual(0.75);
    });
});

const MALM = {
    kobbermalm: 'kobber',
    jern: 'jern',
    varmestein: 'varmestein',
    stjernemalm: 'stjernemalm',
} as const satisfies Record<string, Vekst>;

describe('stigen fra kobber til stjerne', () => {
    /** Lager alt i rekkefølge, og teller det en må gjøre bare for å komme opp i nivå. */
    const stigen = (trinn: number[]) => {
        const lag = OPPSKRIFTER.filter((o) => o.benk === 'smie').sort((a, b) => a.niva - b.niva),
            ekstra = { barrer: 0, steiner: 0 },
            hentet: Partial<Record<keyof typeof MALM, number>> = {};
        let smi = 0,
            grave = 0;
        const hugg = (t: keyof typeof MALM, n: number) => {
            const h = HENT[MALM[t]]!,
                steiner = n / h.ut[0][1];
            while (nivaFor(grave) < (h.niva ?? 1)) {
                grave += HENT[nivaFor(grave) < HENT.jern!.niva! ? 'kobber' : 'jern']!.xp;
                ekstra.steiner++;
            }
            grave += steiner * h.xp;
            hentet[t] = (hentet[t] ?? 0) + steiner;
        };
        for (const o of lag) {
            const n = 'utstyr' in o.ut ? o.ut.trinn : 0;
            if (!trinn.includes(n)) continue;
            // Barrene først. Da har du gravd fram jernet før du trenger å tåle varmesteinen.
            for (const [t, a] of [...o.inn].sort(([t]) => (t.endsWith('barre') ? -1 : 1))) {
                if (t === 'barre' || t === 'jernbarre') {
                    const b = OPPSKRIFTER.find((q) => q.id === t)!;
                    for (; nivaFor(smi) < b.niva; ekstra.barrer++) smi += 16;
                    smi += b.xp * a;
                    hugg(t === 'barre' ? 'kobbermalm' : 'jern', a * 2);
                } else if (t in MALM) hugg(t as keyof typeof MALM, a);
            }
            for (; nivaFor(smi) < o.niva; ekstra.barrer++) smi += n > 2 ? 30 : 16;
            smi += o.xp;
        }
        return { ...ekstra, hentet };
    };
    it('gir nok trening underveis, så ingen må smelte barrer bare for nivået', () => {
        const kobber = stigen([2]),
            jern = stigen([2, 3]),
            alle = stigen([2, 3, 4, 5]);
        expect(kobber.barrer + kobber.steiner).toBe(0);
        expect(jern.barrer + jern.steiner).toBeLessThan(3);
        // Litt ekstra på de siste, men ikke en jobb.
        expect(alle.barrer).toBeLessThan(8);
        expect(alle.steiner).toBeLessThan(12);
    });
    it('gir fullt kobber på en skoletime', () => {
        // Rundt fra stein til stein i Kobbergruva. Er den nærmeste tom, går du til neste eller venter.
        const steiner = Math.ceil(stigen([2]).hentet.kobbermalm!),
            gruva: { t: P; klar: number }[] = [];
        for (let i = -3; i < 1; i++)
            for (let j = -2; j < 3; j++)
                for (const t of lagRute(i, j))
                    if (t.slag === 'kobber' && gruveVed(t.x, t.z, 20)) gruva.push({ t, klar: 0 });
        expect(gruva.length).toBeGreaterThan(6);
        let sted: P = { x: 0, z: 0 },
            tid = 0;
        for (let k = 0; k < steiner; k++) {
            const naar = (q: (typeof gruva)[0]) =>
                    Math.max(tid + Math.hypot(q.t.x - sted.x, q.t.z - sted.z) / 5, q.klar),
                neste = gruva.reduce((a, b) => (naar(b) < naar(a) ? b : a));
            tid = naar(neste) + 4;
            neste.klar = tid + HENT.kobber!.tilbake;
            sted = neste.t;
        }
        // Løp i fem meter i sekundet, hakk i fire sekunder. Så tre turer til byen, og skinn fra seks ulver.
        const minutter = (tid + 3 * 120 + 6 * 45) / 60;
        expect(minutter).toBeLessThan(35);
        expect(minutter).toBeGreaterThan(12);
    });
    it('gir alt som kan lages i smia, et høyere nivå for hvert trinn', () => {
        for (const o of OPPSKRIFTER) {
            if (!('utstyr' in o.ut) || o.benk !== 'smie') continue;
            const { utstyr, trinn } = o.ut,
                for_ = OPPSKRIFTER.find(
                    (q) => 'utstyr' in q.ut && q.ut.utstyr === utstyr && q.ut.trinn === trinn - 1
                )!;
            expect(for_, o.id).toBeTruthy();
            expect(o.niva + (for_.benk === 'smie' ? 0 : 5), o.id).toBeGreaterThan(for_.niva);
            expect(xpFor(o.niva), o.id).toBeLessThan(10_000);
        }
    });
});

// Hvilke trinn eleven har på seg, og hvilket nivå, når historien når dem.
const spennende = (kort: Kort) => {
    const { id } = kort;
    const prov = (n: Trinn, niva: number) => {
        let sum = 0,
            fall = 0,
            tid = 0;
        for (let fro = 1; fro <= 24; fro++) {
            const alle: Kryp[] = [],
                m: Manus = {
                    id,
                    nr: 7,
                    x: 0,
                    z: 0,
                    r: 0,
                    fro,
                    t: 0,
                    fase: 0,
                    ft: 0,
                    styrke: styrkeFor(kampniva(kort, niva)),
                    mer: 0,
                    flagg: 0,
                    n: -1,
                    d: [],
                };
            const igjen = slaass(
                alle,
                n,
                { x: 0, z: 9 },
                lagTilfeldig(fro),
                2,
                null,
                niva,
                (dt, J) => {
                    stegManus(m, dt, {
                        liste: alle,
                        folk: [{ ...J, id: 0, fart: 5, borte: false, lys: false }],
                        kolliderer: () => {},
                        // Numrene styrer hvem som går hvor. Samme numre hver gang gir samme svar,
                        // uansett hvilke prøver som er kjørt før.
                        ny: (k) => void alle.push(Object.assign(k, { id: alle.length + 1 })),
                        fjern: (k) => void alle.splice(alle.indexOf(k), 1),
                    });
                    return !!m.over;
                }
            );
            sum += igjen;
            fall += +(igjen <= 0);
            tid += igjen > 0 ? varte : 0;
        }
        return { igjen: sum / 24, fall: fall / 24, tid: tid / Math.max(1, 24 - fall) };
    };
    // Med første utstyr, med kobber, og for den som kommer sent og er sterkere. Sjefen har ingen speil her.
    // Fra nivå 16 har alle kobber.
    const enkel = prov(kort.niva! < 16 ? 1 : 2, kort.niva!),
        lav = prov(2, kort.niva!),
        hoy = prov(2, kort.niva! + 4);
    if (process.env.VIS) console.log(id, JSON.stringify([enkel, lav, hoy]));
    const sjef = !!kort.sjef;
    expect(enkel.fall).toBeLessThan(sjef ? 0.75 : 0.3);
    for (const q of [lav, hoy]) {
        expect(q.fall).toBeLessThan(sjef ? 0.5 : 0.15);
        expect(q.igjen).toBeLessThan(0.85);
        expect(q.tid).toBeGreaterThan(10);
        expect(q.tid).toBeLessThan(60);
    }
};
const KAMPER = EGNE_KORT.filter((k) => k.niva);
/** Kampene om Svartboka står sist, så numrene på monstrene i prøvene før er de samme. */
const SVARTBOK = (k: { id: string }) => k.id.startsWith('bok');
describe('kampene i historiene', () => {
    it.each(
        KAMPER.filter((k) => !JOBBKORT.includes(k) && !SVARTBOK(k)).map((k) => [k.id, k] as const)
    )('%s er spennende, men går an', (_, kort) => spennende(kort));
});

// Står etter historiene, så numrene på monstrene i prøvene over er de samme som før.
describe('glosoene og draugene', () => {
    it('gjør glosoene og draugene omtrent like vanskelige som ulver og tusser', () => {
        for (const n of STEG)
            for (const [dyr, antall] of [
                ['gloso', 3],
                ['draug', 4],
            ] as const) {
                const m = moter(klaerPaa(n), n, dyr, antall);
                if (process.env.VIS)
                    process.stderr.write(`${dyr} ${n} ${JSON.stringify(m)} tid ${varte}\n`);
                expect(m.vant, `${dyr} ${n}`).toBeGreaterThanOrEqual(0.9);
                expect(m.liv, `${dyr} ${n}`).toBeGreaterThan(0.32);
                expect(m.liv, `${dyr} ${n}`).toBeLessThan(0.9);
            }
    });
    it('gir bakhold som går bra på samme nivå, og for en ny elev uten utstyr', () => {
        for (const slag of ['soer', 'hauger'] as const) {
            for (const n of [3, 5, 8, 12, 15, 22, 40, 70]) {
                const m = bakhold(slag, n, n);
                if (process.env.VIS) process.stderr.write(`${slag} ${n} ${JSON.stringify(m)}\n`);
                expect(m.vant, `${slag} ${n}`).toBeGreaterThanOrEqual(0.9);
                expect(m.liv, `${slag} ${n}`).toBeGreaterThan(0.32);
            }
            expect(bakhold(slag, 3, 1, 0).vant, slag).toBeGreaterThanOrEqual(0.95);
            expect(bakhold(slag, 5, 3, 0).vant, slag).toBeGreaterThanOrEqual(0.9);
            expect(bakhold(slag, 10, 8, 1).vant, slag).toBeGreaterThanOrEqual(0.9);
        }
    });
});

describe('monsterfamiliene', () => {
    const prov = (n: Slektsnavn, niva: number, antall: number, vanlig = false) => {
        let vant = 0,
            liv = 0,
            tid = 0;
        const RUNDER = 20;
        for (let fro = 1; fro <= RUNDER; fro++) {
            const flokk = Array.from({ length: antall }, (_, i) =>
                    giSlekt(
                        nyttKryp(SLEKTER[n].dyr, i * 1.6, 0, styrkeFor(niva)),
                        vanlig ? null : n
                    )
                ),
                igjen = slaass(
                    flokk,
                    klaerPaa(niva),
                    { x: 0, z: -9 },
                    lagTilfeldig(fro),
                    0,
                    null,
                    niva
                );
            if (igjen > 0) vant++;
            liv += igjen / RUNDER;
            tid += varte / RUNDER;
        }
        return { vant: vant / RUNDER, liv, tid };
    };
    it.each(SLEKTENE)('%s er en kamp du kan vinne på ditt eget nivå', (n) => {
        const { fra, til, dyr } = SLEKTER[n];
        for (const l of [fra, Math.round((fra + til) / 2), til]) {
            const en = prov(n, l, 1),
                to = prov(n, l, 2);
            if (process.env.TABELL) {
                const v = prov(n, l, 1, true);
                console.log(
                    `#${n} ${dyr} ${l}: en ${en.vant} ${en.liv.toFixed(2)} ${en.tid.toFixed(0)}s, to ${to.vant} ${to.liv.toFixed(2)}, vanlig ${v.vant} ${v.liv.toFixed(2)} ${v.tid.toFixed(0)}s`
                );
                continue;
            }
            expect(en.vant, `${n} ${l}`).toBeGreaterThanOrEqual(dyr === 'troll' ? 0.6 : 0.95);
            // Trollene er for store til å ta to av gangen. Det går bra med alle andre.
            if (dyr !== 'troll') expect(to.vant, `to ${n} ${l}`).toBeGreaterThanOrEqual(0.9);
        }
    });
});

describe('kampene i prøvene', () => {
    it.each(JOBBKORT.map((k) => [k.id, k] as const))('%s er spennende, men går an', (_, kort) =>
        spennende(kort)
    );
});

describe('kampene om Svartboka', () => {
    it.each(KAMPER.filter(SVARTBOK).map((k) => [k.id, k] as const))(
        '%s er spennende, men går an',
        (_, kort) => spennende(kort)
    );
});

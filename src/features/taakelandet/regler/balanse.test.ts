// Merkes det å ha bedre utstyr? Her slåss en helt vanlig elev, som ser omtrent seks av ti slag komme, i hvert
// trinn: gjennom hele Dalgrotta, og mot dem som bor i landene. Og her er stigen fra kobber til stjerne:
// det du lager underveis, skal være nok trening til det neste, så ingen må smelte barrer bare for nivået.

import { describe, expect, it, vi } from 'vitest';
import { beboere, kolliderI, lagHule, romVed, type Hule } from './hule';
import { STED } from './kart';
import { ARTER, nyttKryp, skad, spre, stegKryp, type Dyr, type Kryp, type Treff } from './kryp';
import { HENT, lagRute, RUTE, type Vekst } from './natur';
import { lagLeir } from './reir';
import { Stoffer } from './stoffer';
import { lagTilfeldig, vinkel } from './tall';
import {
    HJELM,
    KLAER,
    livAv,
    METALL,
    nivaFor,
    OPPSKRIFTER,
    REDSKAP,
    SKJOLD,
    skadeAv,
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
    /** Omtrent hvor god du er til å slåss når du har fått et helt sett. */
    NIVA = [2, 4, 8, 16, 26, 36],
    sett = (n: Trinn): Utstyr => ({ ...TOMT, vaapen: n, klaer: n, hjelm: n, skjold: n });

/** Slåss til alle er slått, eller eleven faller. Svarer med hvor stor del av livet som er igjen. */
const slaass = (
    alle: Kryp[],
    n: Trinn,
    start: P,
    r: () => number,
    mat: number,
    hule: Hule | null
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
        maks = livAv(NIVA[n]),
        ser = new Map<number, boolean>(),
        gaa = (til: P, fart: number) => {
            const d = Math.hypot(til.x - J.x, til.z - J.z) || 1;
            J.x += ((til.x - J.x) / d) * fart;
            J.z += ((til.z - J.z) / d) * fart;
        },
        bort = (k: Kryp) => Math.hypot(k.x - J.x, k.z - J.z) - ARTER[k.dyr].r;
    let liv = maks,
        usaarbar = 1,
        ro = 0,
        kombo = 0;
    for (let t = 0; t < 240 && liv > 0; t += DT) {
        const lever = alle.filter((k) => k.t !== 'dod'),
            h: Treff[] = [];
        if (!lever.length) return liv / maks;
        for (const k of lever) stegKryp(k, DT, o, h);
        spre(lever, DT);
        usaarbar -= DT;
        for (const q of h)
            if (q.slag === 'treff' && usaarbar <= 0) {
                liv -= Math.max(1, Math.round(q.skade * (1 - vernAv(u))));
                usaarbar = 0.55;
            }
        if (liv > 0 && liv < maks * 0.4 && mat-- > 0) liv += 25;
        // Ser eleven at noen løfter hånda, hopper den unna. Men den ser det ikke hver gang.
        let fare: Kryp | null = null;
        for (const k of lever)
            if (k.t === 'varsel' || k.t === 'slag') {
                if (!ser.has(k.id)) ser.set(k.id, r() < 0.6);
                if (ser.get(k.id) && bort(k) < ARTER[k.dyr].rekke + ARTER[k.dyr].kast) fare = k;
            } else ser.delete(k.id);
        const k = lever.reduce((a, b) => (bort(a) < bort(b) ? a : b));
        ro -= DT;
        if (fare) gaa(fare, -0.2);
        else if (bort(k) > 1.3) gaa(k, 0.19);
        else if (ro <= 0) {
            kombo = (kombo % 3) + 1;
            const tung = kombo === 3,
                v = Math.atan2(k.x - J.x, k.z - J.z);
            for (const q of lever) {
                const skjevt = Math.abs(vinkel(v, Math.atan2(q.x - J.x, q.z - J.z)));
                if (bort(q) > (tung ? 2.4 : 2)) continue;
                if (bort(q) > 0.5 && skjevt > (tung ? 1.5 : 1.15)) continue;
                const s = skadeAv(u.vaapen, NIVA[n]) * (tung ? 1.7 : 1) * (0.88 + r() * 0.24);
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

/** Hvor ofte eleven slår ett av monstrene som bor i dette landet, 0-1, og hvor mye liv den har igjen. */
const moter = (n: Trinn, land: string, dyr: Dyr, antall = 1) => {
    const styrke = lagLeir(
        STED.findIndex((s) => s.land === land),
        1
    )[1].styrke;
    let vant = 0,
        liv = 0;
    for (let fro = 1; fro <= 16; fro++) {
        const flokk = Array.from({ length: antall }, (_, i) =>
                nyttKryp(dyr, Math.cos(i * 1.3) * 3, 9 + Math.sin(i * 1.3) * 3, styrke)
            ),
            igjen = slaass(flokk, n, { x: 0, z: 0 }, lagTilfeldig(fro), 0, null);
        if (igjen > 0) vant += 1 / 16;
        liv += igjen / 16;
    }
    return { vant, liv };
};

describe('utstyret merkes', () => {
    it('gjør hvert trinn tydelig sterkere enn det forrige', () => {
        for (const n of TRINN.slice(1)) {
            expect(VAAPEN[n].kraft / VAAPEN[n - 1].kraft, `våpen ${n}`).toBeGreaterThan(1.09);
            expect((1 - vernAv(sett((n - 1) as Trinn))) / (1 - vernAv(sett(n)))).toBeGreaterThan(
                1.15
            );
            for (const l of [KLAER, HJELM, SKJOLD])
                expect(Math.round((l[n].vern - l[n - 1].vern) * 100)).toBeGreaterThanOrEqual(2);
            if (n > 1) expect(REDSKAP[n].kraft / REDSKAP[n - 1].kraft).toBeGreaterThan(1.25);
        }
        // Et helt sett stopper mye, men aldri alt.
        expect(vernAv(sett(5))).toBeLessThan(0.7);
        expect(METALL.length).toBe(6);
    });
    it('lar en ny elev komme et stykke inn i Dalgrotta, men ikke gjennom', () => {
        const rom = fallIDalgrotta(0);
        expect(alt(rom.slice(0, 4))).toBeLessThan(1);
        expect(alt(rom)).toBeGreaterThan(25);
    });
    it('lar den som har fullt kobber, klare Dalgrotta', () => {
        const [skinn, kobber, jern] = ([1, 2, 3] as Trinn[]).map((n) => alt(fallIDalgrotta(n)));
        expect(kobber).toBeLessThan(6);
        expect(skinn).toBeGreaterThan(kobber * 1.5);
        expect(jern).toBeLessThan(2);
    });
    it('krever jern i Tåkelandet, og glo i Ildlandet', () => {
        const taake = TRINN.map((n) => moter(n, 'taake', 'troll')),
            ild = TRINN.map((n) => moter(n, 'ild', 'troll'));
        expect(taake[1].vant).toBeLessThan(0.4);
        expect(taake[3].vant).toBeGreaterThan(0.85);
        expect(taake[3].liv).toBeGreaterThan(taake[2].liv + 0.2);
        expect(ild[2].vant).toBeLessThan(0.5);
        expect(ild[3].liv).toBeLessThan(0.45);
        expect(ild[4].vant).toBeGreaterThan(0.9);
        expect(ild[4].liv).toBeGreaterThan(0.45);
        // To på en gang er for det aller beste utstyret.
        expect(moter(4, 'ild', 'troll', 2).vant).toBeLessThan(0.5);
        expect(moter(5, 'ild', 'troll', 2).vant).toBeGreaterThan(0.6);
    });
    it('lar den som har skinn, gå trygt i dalen, og den som har kobber, hente jern i fjellet', () => {
        expect(moter(0, 'dal', 'ulv').vant).toBe(1);
        expect(moter(1, 'dal', 'ulv', 2).liv).toBeGreaterThan(0.8);
        expect(moter(0, 'fjell', 'troll').vant).toBeLessThan(0.1);
        expect(moter(2, 'fjell', 'troll').vant).toBeGreaterThan(0.9);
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
        // Rundt fra stein til stein, nærmest først, med det som finnes i nærheten av byen.
        const steiner = Math.ceil(stigen([2]).hentet.kobbermalm!),
            N = Math.ceil(500 / RUTE),
            igjen = [];
        for (let i = -N; i < N; i++)
            for (let j = -N; j < N; j++)
                for (const t of lagRute(i, j)) if (t.slag === 'kobber') igjen.push(t);
        expect(igjen.length).toBeGreaterThanOrEqual(steiner);
        let sted: P = { x: 0, z: 0 },
            meter = 0;
        for (let k = 0; k < steiner; k++) {
            const d = (t: P) => Math.hypot(t.x - sted.x, t.z - sted.z);
            igjen.sort((a, b) => d(a) - d(b));
            meter += d(igjen[0]);
            sted = igjen.shift()!;
        }
        // Løp i fem meter i sekundet, hakk i fire sekunder. Så tre turer til byen, og skinn fra seks ulver.
        const minutter = (meter / 5 + steiner * 4 + 3 * 120 + 6 * 45) / 60;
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

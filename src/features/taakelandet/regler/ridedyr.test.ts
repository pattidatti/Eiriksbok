import { describe, expect, it } from 'vitest';
import { HULER } from './huler';
import { bakke, landsdel, STED, vannflate, veiVed } from './kart';
import {
    GANGFART,
    MAKSFART,
    REKKA,
    rekkaFor,
    RIDEDYR,
    RIDEDYRENE,
    SALER,
    betal,
    faaDyr,
    fartMed,
    fornyRidedyr,
    harDyr,
    hentDyr,
    kravFor,
    lesDyr,
    medDyr,
    nesteSal,
    salen,
    statusFor,
    valgtDyr,
    velgDyr,
    type Ridedyrid,
} from './ridedyr';
import { funnRundt } from './funn';
import { REIR, reirI } from './reir';
import { nySpiller } from './spiller';
import { MAKSNIVA, SEKKENE, TING, legg, type Trinn } from './ting';

const ny = () => nySpiller('Prøve', 1);
/** En spiller som har gjort alt som finnes, med full sekk av det som trengs til akkurat dette dyret. */
const flink = (id: Ridedyrid) => {
    const s = ny(),
        d = RIDEDYR[id];
    s.sekk = Array.from({ length: SEKKENE[4].plasser }, () => null);
    s.gjort.sal = d.sal;
    s.penger = d.pris ?? 0;
    if (d.tem) legg(s.sekk, ...d.tem.mat);
    return s;
};

describe('ridedyrene', () => {
    it('har faste numre, så de andre ser det samme dyret', () => {
        expect(RIDEDYRENE).toEqual([
            'hest',
            'ku',
            'villsvin',
            'geit',
            'elg',
            'rev',
            'bjorn',
            'jerv',
            'hvithjort',
            'ildvaer',
            'isbjorn',
            'stjernehjort',
            'hjort',
            'hind',
        ]);
        expect(RIDEDYRENE.length).toBeLessThan(16);
        expect([...REKKA, 'hvithjort', 'hjort', 'hind'].sort()).toEqual([...RIDEDYRENE].sort());
    });
    it('viser den hvite hjorten bare til den som alt har funnet nok lysfrø', () => {
        const s = flink('hvithjort');
        s.gjort.lysfro = 29;
        expect(rekkaFor(s)).not.toContain('hvithjort');
        expect(statusFor(s, 'hvithjort')).toBe('mangler');
        s.gjort.lysfro = 30;
        expect(rekkaFor(s)).toContain('hvithjort');
        expect(hentDyr(s, 'hvithjort')).toBe(true);
    });
    it('lar den som gjorde tolv småjobber før, beholde villsvinet', () => {
        const s = flink('villsvin');
        s.gjort.oppdrag = 11;
        expect(statusFor(s, 'villsvin')).toBe('mangler');
        s.gjort.oppdrag = 12;
        expect(statusFor(s, 'villsvin')).toBe('klar');
    });
    it('kan alle skaffes, på hver sin måte', () => {
        for (const id of REKKA) {
            const d = RIDEDYR[id],
                veier = [d.krav, d.pris, d.tem].filter(Boolean).length;
            expect(veier, id).toBe(1);
            const s = flink(id);
            if (d.krav) {
                expect(statusFor(s, id), id).toBe('mangler');
                // Hver nøkkel er noe spillet faktisk skriver ned.
                Object.assign(s.gjort, {
                    prove: 1,
                    'skog:gryte': 2,
                    rev: 8,
                    'kjempe:ishall': 1,
                    'gard:solbakken': 1,
                    'gard:eikeli': 1,
                    'gard:furumo': 1,
                });
            }
            expect(statusFor(s, id), id).toBe('klar');
            expect(
                kravFor(s, id).every((k) => k.har >= k.n),
                id
            ).toBe(true);
            expect(hentDyr(s, id), id).toBe(!d.tem);
            if (d.tem) faaDyr(s, id);
            expect(harDyr(s, id)).toBe(true);
            expect(valgtDyr(s)).toBe(id);
            expect(s.penger).toBe(0);
            expect(s.gjort.ri).toBe(1);
        }
    });
    it('krever aldri noe som ikke går an', () => {
        // Rimkallen finnes, og bor i en hule du kan gå inn i.
        expect(HULER.find((h) => h.id === 'ishall')?.sjef).toBeTruthy();
        for (let t = 1; t < SALER.length; t++) {
            expect(SALER[t].niva).toBeLessThan(MAKSNIVA);
            expect(SALER[t].niva).toBeGreaterThanOrEqual(SALER[t - 1].niva);
            // Alt får plass i den største sekken.
            const plasser = SALER[t].trengs.reduce(
                (a, [v, n]) => a + Math.ceil(n / TING[v].stabel),
                0
            );
            expect(plasser).toBeLessThan(SEKKENE[1].plasser);
        }
    });
    it('står på tørr og flat mark der de ville dyrene venter', () => {
        for (const id of RIDEDYRENE) {
            const t = RIDEDYR[id].tem;
            if (!t) continue;
            const h = bakke(t.x, t.z);
            expect(landsdel(t.x, t.z), id).toBe(t.land);
            for (let k = 0; k < 8; k++) {
                const x = t.x + Math.sin(k * 0.785) * 9,
                    z = t.z + Math.cos(k * 0.785) * 9;
                expect(Math.abs(bakke(x, z) - h), id).toBeLessThan(3);
                expect(vannflate(x, z), id).toBeLessThan(bakke(x, z));
            }
            // Ikke midt i veien, men ikke langt fra den heller.
            const vei = veiVed(t.x, t.z).d;
            expect(vei, id).toBeGreaterThan(14);
            expect(vei, id).toBeLessThan(100);
            const naer = Math.min(...STED.map((q) => Math.hypot(q.x - t.x, q.z - t.z)));
            expect(naer, id).toBeLessThan(800);
            expect(funnRundt(t.x, t.z, 35), id).toEqual([]);
            // Ingen monstre bor rett ved siden av.
            const i = Math.round(t.x / REIR),
                j = Math.round(t.z / REIR);
            for (let a = i - 2; a <= i + 2; a++)
                for (let b = j - 2; b <= j + 2; b++) {
                    const r = reirI(a, b);
                    if (r) expect(Math.hypot(r.x - t.x, r.z - t.z), id).toBeGreaterThan(60);
                }
        }
    });
    it('blir litt raskere for hvert steg, og aldri for raske', () => {
        for (let i = 2; i < REKKA.length; i++)
            expect(RIDEDYR[REKKA[i]].fart).toBeGreaterThan(RIDEDYR[REKKA[i - 1]].fart);
        for (const id of RIDEDYRENE) {
            expect(RIDEDYR[id].fart).toBeGreaterThan(1.3);
            expect(fartMed(id, 5) * GANGFART).toBeLessThanOrEqual(MAKSFART);
        }
    });
    it('har korte tekster', () => {
        for (const id of REKKA)
            for (const t of [RIDEDYR[id].hint, RIDEDYR[id].om, RIDEDYR[id].kan ?? 'x'])
                expect(t.split(' ').length, t).toBeLessThanOrEqual(10);
    });
});
describe('salen', () => {
    it('lages trinn for trinn, av det du har i sekken og kista', () => {
        const s = ny();
        s.sekk = Array.from({ length: 12 }, () => null);
        expect(salen(s)).toBe(0);
        expect(nesteSal(s)).toBe(1);
        legg(s.sekk, 'skinn', 3);
        legg(s.bank, 'skinn', 2);
        expect(betal(s.sekk, s.bank, SALER[1].trengs)).toBe(false);
        legg(s.bank, 'tre', 6);
        expect(betal(s.sekk, s.bank, SALER[1].trengs)).toBe(true);
        expect([...s.sekk, ...s.bank].every((p) => !p)).toBe(true);
        s.gjort.sal = 5;
        expect(nesteSal(s)).toBe(null);
    });
});
describe('de som spilte før', () => {
    it('har fortsatt dyret sitt', () => {
        for (const [n, id] of [
            [1, 'hjort'],
            [2, 'hind'],
            [3, 'geit'],
        ] as const) {
            const s = ny();
            s.gjort.ri = 4;
            s.gjort.ridyr = n;
            fornyRidedyr(s);
            expect(valgtDyr(s)).toBe(id);
            expect(s.gjort.ri).toBe(4);
            // Får du et nytt dyr, og åpner spillet igjen, skjer det ingenting med det gamle.
            faaDyr(s, 'elg');
            fornyRidedyr(s);
            expect(valgtDyr(s)).toBe('elg');
            expect(harDyr(s, id)).toBe(true);
            velgDyr(s, id);
            expect(valgtDyr(s)).toBe(id);
        }
    });
});
describe('det de andre ser', () => {
    it('er dyret og salen, uten å røre de andre flaggene', () => {
        const flagg = 0b1111100011111111 & ~(7 << 8);
        for (const id of RIDEDYRENE)
            for (let sal = 0; sal < 6; sal++) {
                const f = medDyr(flagg, id, sal as Trinn);
                expect(lesDyr(f)).toEqual({ id, sal });
                expect(f & 0x7f8ff & ~(7 << 8)).toBe(flagg & 0x7f8ff);
                expect(f).toBeGreaterThan(0);
                expect(f | 0).toBe(f);
            }
        expect(medDyr(flagg, null, 3)).toBe(flagg);
        expect(lesDyr(flagg)).toBe(null);
    });
    it('blir til et dyr de gamle utgavene kjenner', () => {
        for (const id of RIDEDYRENE) {
            const gammelt = (medDyr(0, id, 5) >> 8) & 7;
            expect(gammelt).toBeGreaterThan(0);
            expect(gammelt).toBeLessThan(4);
        }
        // Og de gamle utgavene sender bare de gamle bitene.
        expect(lesDyr(1 << 8)).toEqual({ id: 'hjort', sal: 0 });
        expect(lesDyr(3 << 8)).toEqual({ id: 'geit', sal: 0 });
        expect(lesDyr(4 << 8)).toBe(null);
        expect(lesDyr(15 << 19)).toBe(null);
        expect(lesDyr((1 << 8) | (15 << 19))).toEqual({ id: 'hjort', sal: 0 });
    });
});

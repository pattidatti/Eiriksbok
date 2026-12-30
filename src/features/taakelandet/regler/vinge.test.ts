import { describe, expect, it } from 'vitest';
import { EVNER, belonninger, kan, type Evnen } from './evner';
import { UTKIKKEN, bakke, landsdel, vannflate } from './kart';
import { ARTER } from './kryp';
import { HENT } from './natur';
import { MAAL, fornyMaal, naaMaal, niva, nySpiller, type Spiller } from './spiller';
import { MAKSNIVA, OPPSKRIFTER, antall, legg, type Ferdighet, type Tingen } from './ting';
import { topperNaer } from './topper';
import {
    DELENE,
    FJAER,
    FLYNIVA,
    ORNEREIR,
    RINGENE,
    VINGEDELER,
    arvet,
    giFalk,
    kanBygge,
    kanGi,
    kanHoppe,
    levert,
    medvindNed,
    paaVeien,
    reirIgjen,
    steget,
    vingemaal,
} from './vinge';

const ny = () => nySpiller('Prøve', 1),
    paaNiva = (s: Spiller, f: Ferdighet, n: number) => {
        while (niva(s, f) < n) s.xp[f] += 50;
        return s;
    },
    /** En som spilte før Falk kom, og fikk vingen den første timen. */
    gammel = (klatre = 1, sy = 1) => {
        const s = paaNiva(paaNiva(ny(), 'klatre', klatre), 'sy', sy);
        Object.assign(s.gjort, { vinge: 1, iland: 1, landet: 1, skjote: 1, teig: 1 });
        return s;
    };

describe('vingen du bygger med Falk', () => {
    it('går fra første hilsen til flytur, ett steg om gangen', () => {
        const s = ny();
        expect(steget(s)).toBe('hils');
        expect(vingemaal(s)).toBeNull();
        s.gjort['mott:falk'] = 1;
        for (const d of DELENE) {
            expect(steget(s)).toBe(d);
            expect(kanBygge(s)).toBeNull();
            const q = VINGEDELER[d];
            // Litt om gangen: ingenting blir borte, og han tar aldri mer enn han trenger.
            for (const [t, n] of q.trengs) {
                for (let igjen = n + 7; igjen > 0; igjen -= 5) {
                    legg(s.sekk, t, Math.min(5, igjen));
                    giFalk(s);
                }
                expect(antall(s.sekk, t)).toBe(7);
                s.sekk.fill(null);
            }
            for (let i = 0; i < (q.fjaer ?? 0); i++) s.gjort[`fjaer:${ORNEREIR[i].id}`] = 1;
            expect(levert(s, d).every((r) => r.har === r.n)).toBe(true);
            expect(kanGi(s)).toEqual([]);
            expect(kanBygge(s)).toBe(d);
            expect(vingemaal(s)!.sted).toBe('vinge');
            s.gjort[`vinge:${d}`] = 1;
        }
        expect(steget(s)).toBe('prove');
        expect(kanHoppe(s)).toBe(false);
        expect(vingemaal(s)!.sted).toBe('topp');
        paaNiva(s, 'klatre', FLYNIVA);
        expect(kanHoppe(s)).toBe(true);
        s.gjort.vinge = 1;
        expect(steget(s)).toBeNull();
        expect(vingemaal(s)).toBeNull();
        expect(arvet(s)).toBe(false);
    });
    it('krever bare ting du kan skaffe uten vinge', () => {
        const kilder = new Set<Tingen>([
            ...Object.values(HENT).flatMap((h) => h.ut.map(([t]) => t)),
            ...OPPSKRIFTER.flatMap((o) => ('ting' in o.ut ? [o.ut.ting] : [])),
            ...Object.values(ARTER).flatMap((q) => q.slipp.map(([t]) => t)),
        ]);
        for (const d of DELENE)
            for (const [t] of VINGEDELER[d].trengs) expect(kilder.has(t), t).toBe(true);
        expect(FLYNIVA).toBeLessThanOrEqual(MAKSNIVA);
    });
    it('kommer langt ute i spillet', () => {
        // Jernbarrer krever at du smir godt, og silke at du tåler Storskogen.
        const jern = OPPSKRIFTER.find((o) => 'ting' in o.ut && o.ut.ting === 'jernbarre')!;
        expect(jern.niva).toBeGreaterThanOrEqual(12);
        expect(FLYNIVA).toBeGreaterThanOrEqual(20);
    });
    it('sier alltid hva du skal gjøre nå', () => {
        const s = ny();
        s.gjort['mott:falk'] = 1;
        expect(vingemaal(s)).toMatchObject({ sted: 'tre', har: 0, av: 40 });
        // Det du bærer på, teller med.
        s.sekk = Array(16).fill(null);
        legg(s.sekk, 'tre', 40);
        expect(vingemaal(s)!.sted).toBe('jernbarre');
        legg(s.sekk, 'jernbarre', 8);
        expect(vingemaal(s)!.sted).toBe('vinge');
    });
});

describe('ørnereirene', () => {
    it('ligger på flate, tørre topper i Fjellet, og det er flere enn du trenger', () => {
        expect(ORNEREIR.length).toBeGreaterThan(FJAER);
        for (const r of ORNEREIR) {
            expect(landsdel(r.x, r.z), r.id).toBe('fjell');
            expect(
                topperNaer(r.x, r.z, 60).some((t) => t.id === r.id),
                r.id
            ).toBe(true);
            const y = bakke(r.x, r.z);
            expect(vannflate(r.x, r.z)).toBeLessThan(y);
            for (let k = 0; k < 8; k++)
                expect(
                    Math.abs(bakke(r.x + Math.sin(k) * 3, r.z + Math.cos(k) * 3) - y)
                ).toBeLessThan(0.8);
        }
    });
    it('gir én fjær hver', () => {
        const s = ny();
        s.gjort[`fjaer:${ORNEREIR[0].id}`] = 1;
        expect(reirIgjen(s)).toHaveLength(ORNEREIR.length - 1);
    });
});

describe('prøveturen', () => {
    it('begynner ved stupet og ender lavt over enga, aldri nede i bakken', () => {
        expect(paaVeien(0).y).toBeGreaterThan(UTKIKKEN.topp - 3);
        for (let i = 0; i <= 50; i++) {
            const p = paaVeien(i / 50);
            expect(p.y - bakke(p.x, p.z)).toBeGreaterThan(3.5);
        }
        const slutt = paaVeien(1);
        expect(slutt.y - bakke(slutt.x, slutt.z)).toBeLessThan(14);
    });
    it('bærer deg fram også om du ikke styrer', () => {
        const j = { x: 26, y: UTKIKKEN.topp, z: 298, r: Math.PI },
            fart = 9.8;
        let tid = 0;
        for (; tid < 90; tid += 0.05) {
            const m = medvindNed(j, fart);
            if (!m) break;
            j.r += Math.atan2(Math.sin(m.r - j.r), Math.cos(m.r - j.r)) * 0.08;
            j.x += Math.sin(j.r) * fart * 0.05;
            j.z += Math.cos(j.r) * fart * 0.05;
            j.y += m.vy * 0.05;
            expect(j.y).toBeGreaterThan(bakke(j.x, j.z) - 0.5);
        }
        expect(tid).toBeLessThan(60);
        expect(Math.hypot(j.x - RINGENE.at(-1)!.x, j.z - RINGENE.at(-1)!.z)).toBeLessThan(40);
    });
});

describe('de som spilte før Falk kom', () => {
    it('har vingen og alt den kunne', () => {
        const s = gammel(6, 6);
        fornyMaal(s);
        expect(s.gjort.vinge).toBe(1);
        expect(arvet(s)).toBe(true);
        for (const e of ['vindkast', 'seil'] as Evnen[]) expect(kan(s, e), e).toBe(true);
        expect(kan(gammel(20, 12), 'medvind')).toBe(true);
        expect(kan(gammel(20, 12), 'silkeseil')).toBe(true);
    });
    it('får vingen når lagringen er så gammel at den ikke vet om øya', () => {
        const s = ny();
        delete s.gjort.trinn;
        Object.assign(s.gjort, { hogd: 4, teig: 1 });
        fornyMaal(s);
        expect(s.gjort.vinge).toBe(1);
    });
    it('sendes aldri til Falk for å bygge en ny', () => {
        const s = gammel();
        expect(MAAL.find((m) => m.id === 'falk')!.ferdig(s)).toBe(true);
        expect(MAAL.find((m) => m.id === 'vinge')!.ferdig(s)).toBe(true);
    });
});

describe('den som ikke har vinge', () => {
    it('får ingen vinge av å bruke spillet videre', () => {
        const s = ny();
        s.gjort.seilte = 1;
        fornyMaal(s);
        expect(s.gjort.vinge).toBeUndefined();
        expect(s.gjort.iland).toBe(1);
        fornyMaal(s);
        expect(s.gjort.vinge).toBeUndefined();
    });
    it('får evner hen kan bruke, og ikke dem som hører til vingen, før det er på tide', () => {
        for (const f of ['klatre', 'sy'] as Ferdighet[])
            for (const b of belonninger(f))
                if (b.niva < 16 && b.evne) expect(b.om, b.navn).not.toMatch(/sveve|vinge/i);
        for (const e of ['seil', 'silkeseil', 'vindkast', 'medvind'] as Evnen[])
            expect(EVNER[e].niva).toBeLessThanOrEqual(MAKSNIVA);
        expect(EVNER.vindkast.niva).toBeGreaterThan(FLYNIVA);
    });
    it('blir aldri stående fast på vingen i historien', () => {
        // Alt annet i historien kommer før den siste delen, så vingen aldri stenger for noe.
        expect(MAAL.at(-1)!.id).toBe('vinge');
        const s = ny();
        for (const m of MAAL) if (m.id !== 'vinge') s.gjort[m.n[0].replace('*', 'x')] = m.n[1];
        for (let i = 0; i < 20; i++) s.gjort[`slag:${i}`] = s.gjort[`lys:${i}`] = 1;
        expect(naaMaal(s)?.id).toBe('vinge');
    });
});

// Pynten: hver ting finnes ett sted, kan aldri gå tapt, og tåler gamle lagringer.

import { describe, expect, it } from 'vitest';
import { HULER } from './huler';
import {
    PAA,
    SKATTER,
    deles,
    fornySkatter,
    gi,
    har,
    harPaa,
    lesPaa,
    lysetDitt,
    mine,
    pakkPaa,
    rensPaa,
    skatt,
    skattFra,
    skattNr,
    taAv,
    taPaa,
    vingepynt,
} from './skatter';
import { tomSekk } from './ting';
import { KAPPER, lesUtseende, pakkUtseende } from './utseende';
import { nySpiller } from './spiller';

const ny = () => nySpiller('Rask rev', 0);

describe('pynten', () => {
    it('har 40 til 75 ting, med hvert sitt navn og hvert sitt sted', () => {
        expect(SKATTER.length).toBeGreaterThanOrEqual(40);
        expect(SKATTER.length).toBeLessThanOrEqual(75);
        for (const k of ['id', 'navn', 'fra'] as const)
            expect(new Set(SKATTER.map((q) => q[k])).size, k).toBe(SKATTER.length);
        for (const q of SKATTER) {
            expect(q.om.length, q.id).toBeGreaterThan(8);
            expect(q.om.length, q.id).toBeLessThan(80);
        }
    });
    it('gir bare pynt for noe som er vanskelig', () => {
        const l = SKATTER.filter(deles);
        expect(l).toHaveLength(28);
        for (const q of l) expect(q.fra, q.id).toMatch(/^(festning|kjempe|hule|mester):/);
        for (const h of HULER)
            expect(skattFra(`hule:${h.id}`) ?? skattFra(`kjempe:${h.id}`), h.id).toBeTruthy();
        for (const q of l)
            if (q.fra.startsWith('hule:'))
                expect(
                    HULER.some((h) => `hule:${h.id}` === q.fra) ||
                        ['hule:varde', 'hule:baat'].includes(q.fra),
                    q.fra
                ).toBe(true);
        for (const k of KAPPER) expect(skattFra(k.krever)?.navn).toBe(k.navn);
    });
    it('har samme nummer som før, så ingen får feil hatt', () => {
        const nr = { mollehatt: 1, krone: 5, vevkrone: 32, vaktkappe: 14, nordlys: 7, ormunge: 7 };
        for (const [id, n] of Object.entries(nr)) expect(skatt(id)?.nr, id).toBe(n);
        expect(SKATTER).toHaveLength(75);
    });
    it('sparer vingepynten til du har en glidevinge', () => {
        const s = ny();
        s.gjort['hjerte:sopp'] = 1;
        expect(vingepynt(s)).toEqual([]);
        s.gjort.vinge = 1;
        expect(vingepynt(s).map((q) => q.id)).toEqual(['svermer']);
        gi(s, 'svermer');
        expect(vingepynt(s)).toEqual([]);
    });
    it('pakker det du har på i ett tall, og tar det fram igjen', () => {
        for (const q of SKATTER) {
            if (!(PAA as readonly string[]).includes(q.spor)) continue;
            const p = { ...lesPaa(0), [q.spor]: q.nr };
            expect(lesPaa(pakkPaa(p))).toEqual(p);
            expect(skattNr(q.spor, q.nr)).toBe(q);
        }
        const fullt = { hatt: 63, kappe: 31, vinge: 15, sekk: 15, vaapen: 15, folge: 15 };
        expect(lesPaa(pakkPaa(fullt))).toEqual(fullt);
        expect(pakkPaa(fullt)).toBeLessThan(2 ** 31);
        for (const rart of [undefined, NaN, -4, 1.5, 1e40, 'hei' as unknown as number])
            expect(pakkPaa(lesPaa(rart))).toBe(0);
    });
    it('gir hver ting bare én gang', () => {
        const s = ny();
        expect(gi(s, 'krans')).toBe(skatt('krans'));
        expect(gi(s, 'krans')).toBeNull();
        expect(gi(s, 'finnesikke')).toBeNull();
        expect(har(s, 'krans')).toBe(true);
        expect(mine(s, 'hatt')).toEqual([skatt('krans')]);
        expect(mine(s, 'kappe')).toEqual([]);
    });
    it('lar deg bare ha på det du eier, og viser aldri noe annet til de andre', () => {
        const s = ny();
        expect(taPaa(s, 'krone')).toBe(false);
        gi(s, 'krone');
        gi(s, 'lykt');
        expect(taPaa(s, 'krone')).toBe(true);
        expect(taPaa(s, 'lykt')).toBe(true);
        expect(lesPaa(s.paa).hatt).toBe(skatt('krone')!.nr);
        expect(lysetDitt(s.paa)).toBe(skatt('lykt')!.lys);
        expect(rensPaa(s)).toBe(s.paa);
        // Juks: en hatt du aldri har funnet, og en som ikke finnes.
        expect(lesPaa(rensPaa({ ...s, paa: pakkPaa({ ...lesPaa(0), hatt: 1 }) })).hatt).toBe(0);
        expect(lesPaa(rensPaa({ ...s, paa: pakkPaa({ ...lesPaa(0), hatt: 60 }) })).hatt).toBe(0);
        taAv(s, 'hatt');
        expect(lesPaa(s.paa).hatt).toBe(0);
        expect(har(s, 'krone')).toBe(true);
    });
    it('lar kappene fra kjempene bo i klærne, så speilet også finner dem', () => {
        const klaer = pakkUtseende({ kjole: 1, haar: 1, hode: 1, hud: 1, bukse: 1, kappe: 0 }),
            s = { ...ny(), utseende: klaer };
        gi(s, 'rimkappe');
        gi(s, 'nattkappe');
        taPaa(s, 'rimkappe');
        expect(lesUtseende(s.utseende)!.kappe).toBe(2);
        expect(harPaa(s, 'rimkappe')).toBe(true);
        taPaa(s, 'nattkappe');
        expect(lesUtseende(s.utseende)!.kappe).toBe(0);
        expect(harPaa(s, 'rimkappe')).toBe(false);
        expect(harPaa(s, 'nattkappe')).toBe(true);
        taPaa(s, 'rimkappe');
        expect(harPaa(s, 'nattkappe')).toBe(false);
        taAv(s, 'kappe');
        expect(s.utseende).toBe(klaer);
        // En elev som aldri har valgt klær, kan også ha dem på.
        const t = ny();
        gi(t, 'gullkappe');
        expect(taPaa(t, 'gullkappe') && harPaa(t, 'gullkappe')).toBe(true);
    });
    it('blir hos deg når du faller og mister sekken', () => {
        const s = ny();
        gi(s, 'krone');
        taPaa(s, 'krone');
        s.sekk = tomSekk(s.sekk.length);
        expect(har(s, 'krone')).toBe(true);
        expect(lesPaa(s.paa).hatt).toBe(skatt('krone')!.nr);
    });
    it('gir gamle spillere det de alt har funnet, én gang', () => {
        const s = ny();
        s.gjort['kjempe:dal'] = 2;
        s.gjort['hjerte:sopp'] = 1;
        s.gjort['hjerte:rot'] = 1;
        // Vingepynten venter på glidevingen.
        expect(fornySkatter(s)).toBe(2);
        expect(har(s, 'svermer')).toBe(false);
        for (const id of ['gullkappe', 'lauvkappe']) expect(har(s, id), id).toBe(true);
        expect(fornySkatter(s)).toBe(0);
    });
});

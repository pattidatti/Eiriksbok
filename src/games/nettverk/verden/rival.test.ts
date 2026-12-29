import { describe, expect, it } from 'vitest';
import { ansett, faktor, giOrdre, kanAnsette, REGIONER } from './faktor';
import {
    avtale,
    flyttInn,
    gave,
    huset,
    HUSENE,
    husPaa,
    kjopUt,
    nyttHus,
    rival,
    rivalfeil,
    RTALL,
    startKrig,
} from './rival';
import { hendelse, sagt } from './regi';
import { LYNNER, spill } from './robot';
import { styr } from './sjokrig';
import { RIVALHENDELSER } from './rivalregi';
import { STORBYER } from './storby';
import { Verden } from './verden';

/** Velger det første svaret som er gratis og lov. */
function svarGratis(g: Verden) {
    const h = g.kort!;
    g.svar(hendelse(h.id).valg.findIndex((v) => !v.koster && (!v.kan || v.kan(g, h))));
}
/** En verden der eleven har spilt noen år, og det ene huset har flyttet inn. */
function verden(): Verden {
    let g!: Verden;
    spill(LYNNER[4], 5, 5, 0.2, (x) => (g = x));
    g.s.mark = 100000;
    // Er det fullt i Danzig, finner de en annen by
    flyttInn(g, 'sturmer', 'danzig', 0);
    return g;
}
const start = JSON.stringify(verden().s);
const ny = () => new Verden(JSON.parse(start));
const gaa = (g: Verden, sek: number) => {
    for (let t = 0; t < sek; t += 0.2) {
        if (g.kort) svarGratis(g);
        if (g.velger) g.velgAmbisjon(g.v.tilbud[0]);
        // Tida står når to flåter møtes, til eleven har valgt
        if (g.v.sjo?.slag) styr(g);
        g.steg(0.2);
        g.hendelser.length = 0;
    }
};

describe('De andre handelshusene', () => {
    it('får en tomt og et skip, og eleven kan ikke rive huset', () => {
        const g = ny();
        const { by, plass } = rival(g, 'sturmer')!.hus[0];
        expect(g.s.byer[by].tomter[plass]?.slag).toBe('rivalhus');
        expect(g.riv(by, plass)).toBe(false);
        expect(rival(g, 'sturmer')!.skip).toHaveLength(1);
        expect(rivalfeil(g)).toEqual([]);
    });
    it('presser prisen på varen de selger', () => {
        const g = ny();
        const r = rival(g, 'sturmer')!;
        const { vare, by } = r.hus[0];
        const uten = ny();
        uten.v.rivaler!.hus[0].hus[0].ro = 1e9;
        const snitt = (v: Verden) => {
            let n = 0;
            for (let i = 0; i < 60; i++) {
                gaa(v, 2);
                n += v.prisnivaa(by, vare);
            }
            return n / 60;
        };
        expect(snitt(g)).toBeLessThan(snitt(uten));
    });
    it('kan kjøpes ut, og da er tomta ledig', () => {
        const g = ny();
        const { by, plass } = rival(g, 'sturmer')!.hus[0];
        expect(kjopUt(g, by, plass)).toBe(true);
        expect(g.s.byer[by].tomter[plass]).toBeNull();
        expect(husPaa(g, by, plass)).toBeNull();
        expect(g.v.rivaler!.ute).toEqual(['sturmer']);
        expect(g.v.rivaler!.tatt).toBe(1);
    });
    it('holder en avtale så lenge den varer', () => {
        const g = ny();
        const { by, plass } = rival(g, 'sturmer')!.hus[0];
        expect(avtale(g, by, plass)).toBe(true);
        expect(avtale(g, by, plass)).toBe(false);
        gaa(g, RTALL.avtale + 2);
        expect(husPaa(g, by, plass)!.h.ro).toBeUndefined();
    });
    it('vinner eller taper krigen om prisene innen et år', () => {
        const g = ny();
        const { by, plass } = rival(g, 'sturmer')!.hus[0];
        expect(startKrig(g, by, plass)).toBe(true);
        expect(rival(g, 'sturmer')!.forhold).toBeLessThan(-20);
        gaa(g, RTALL.krig + 2);
        expect(husPaa(g, by, plass)?.h.krig).toBeUndefined();
        expect(rivalfeil(g)).toEqual([]);
    });
    it('blir blidere av gaver, men bare til et punkt', () => {
        const g = ny();
        let n = 0;
        while (gave(g, 'sturmer')) n++;
        expect(n).toBeLessThan(8);
        expect(rival(g, 'sturmer')!.forhold).toBe(60);
    });
    it('tar aldri den siste ledige tomta', () => {
        const g = ny();
        for (let aar = 0; aar < 40; aar++) {
            const n = nyttHus(g);
            if (n) flyttInn(g, n.hus, n.by, 0);
            gaa(g, 84);
        }
        expect(g.v.rivaler!.hus.length).toBeGreaterThan(1);
        for (const b of g.byer)
            if (STORBYER[b.id] && b.tomter.some((t) => t?.slag === 'rivalhus'))
                expect(b.tomter.includes(null)).toBe(true);
    });
    it('lar gamle lagringer uten rivaler lastes', () => {
        const gammel = JSON.parse(start);
        for (const h of gammel.verden.rivaler.hus[0].hus) gammel.byer[h.by].tomter[h.plass] = null;
        delete gammel.verden.rivaler;
        delete gammel.verden.faktorer;
        const g = new Verden(gammel);
        expect(g.v.rivaler!.hus).toEqual([]);
        gaa(g, 20);
        expect(rivalfeil(g)).toEqual([]);
    });
    it('har tekst til alle husene i alle hendelsene, og alltid et gratis svar', () => {
        const g = ny();
        for (const d of RIVALHENDELSER)
            for (const { id } of HUSENE) {
                const h = { id: d.id, hus: id, by: 'lubeck', fra: 0, til: 1, vant: true };
                const alt = [
                    sagt(d.tittel, h),
                    d.tekst(g, h),
                    ...d.valg.map((v) => sagt(v.svar, h)),
                    ...d.valg.map((_, valg) => d.logg(g, { ...h, valg })),
                ].join(' ');
                expect(alt).not.toMatch(/undefined|null|\[object/);
                expect(d.valg.some((v) => !v.koster && !v.kan)).toBe(true);
                expect(huset(id).navn).toContain('Huset');
            }
    });
});

describe('Hjelperne', () => {
    it('bruker bare penger på det de har fått lov til, og i sin egen region', () => {
        const g = ny();
        const r = REGIONER.find((x) => kanAnsette(g, x.id));
        if (!r) return expect(g.byer.length).toBeLessThan(7);
        expect(ansett(g, r.id)).toBe(true);
        giOrdre(g, r.id, 'fri');
        gaa(g, 60);
        expect(faktor(g, r.id)!.gjort).toBe(0);
        giOrdre(g, r.id, 'alt');
        gaa(g, 100);
        expect(faktor(g, r.id)!.gjort).toBeGreaterThan(0);
    });
});

import { describe, expect, it } from 'vitest';
import { medBue, medVern, nyKamp, nySpiller } from './spiller';
import { OPPSKRIFTER, erKamp, kampxpFor, nivaI, skuddAv, skadeAv, tohandAv, naerAv } from './ting';

describe('buen og kampstilene', () => {
    it('gir dem som alt har spilt, Nærkamp lik kampnivået, og Bue på bunnen', () => {
        const xp = { slaas: kampxpFor(12) } as ReturnType<typeof nySpiller>['xp'],
            gjort = { kampxp: 3, seig: 1 };
        nyKamp({ xp, gjort });
        expect(nivaI('naerkamp', xp.naerkamp)).toBe(12);
        expect(nivaI('bue', xp.bue)).toBe(1);
        // En gang til endrer ingenting.
        xp.bue = 40;
        nyKamp({ xp, gjort });
        expect(xp.bue).toBe(40);
        expect(['slaas', 'naerkamp', 'bue', 'smi'].map((f) => erKamp(f as 'bue'))).toEqual([
            true,
            true,
            true,
            false,
        ]);
    });
    it('veksler mellom sverd og bue, og bruker det du har', () => {
        const s = nySpiller('Test', 1);
        expect(medBue(s)).toBe(false);
        s.utstyr.bue = 1;
        expect(medBue(s)).toBe(true);
        s.utstyr.vaapen = 2;
        expect(medBue(s)).toBe(false);
        s.gjort.buestil = 1;
        expect(medBue(s)).toBe(true);
    });
    it('har en jaktbue og piler du kan lage fra start, og sverdet slår hardest på nært hold', () => {
        const lett = OPPSKRIFTER.filter((o) => ['bue1', 'piler'].includes(o.id));
        expect(lett.map((o) => o.niva)).toEqual([1, 1]);
        // Tre skudd tar 2,4 sekunder, tre hugg 1,4.
        const bue = (skuddAv({ bue: 1 }) * 3.6) / 2.4,
            sverd = (skadeAv(2) * 3.7) / 1.4;
        expect(bue).toBeLessThan(sverd);
        expect(bue).toBeGreaterThan(sverd * 0.5);
    });
});
describe('to hender', () => {
    it('slår hardere over tid enn sverdet, og skjoldet henger på ryggen', () => {
        // Tre hugg med sverdet tar 1,4 sekunder, med begge hender 2,2.
        const sverd = (skadeAv(2) * 3.7) / 1.4,
            to = (tohandAv(2) * 3.7) / 2.2;
        expect(to).toBeGreaterThan(sverd);
        expect(to).toBeLessThan(sverd * 1.4);
        const s = nySpiller('Test', 1);
        Object.assign(s.utstyr, { vaapen: 2, skjold: 2, tohand: 2 });
        expect(medVern(s).skjold).toBe(0);
        expect(naerAv(s.utstyr)).toBe(tohandAv(2));
    });
});

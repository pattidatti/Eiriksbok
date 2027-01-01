import { describe, expect, it } from 'vitest';
import {
    giSlekt,
    gjorLeder,
    nyttKryp,
    skad,
    spre,
    stegKryp,
    type Dyr,
    type Kryp,
    type Omgivelse,
    type Treff,
} from './kryp';
import type { Slektsnavn } from './slekter';
import { Stoffer } from './stoffer';
import { paaLikt, taktikk } from './taktikk';
import { lagTilfeldig, vinkel } from './tall';

const DT = 1 / 20;
/** En flokk kommer i samlet klynge mot en som står stille. */
const kamp = (l: Kryp[], sek: number, hver: (t: number, l: Kryp[], h: Treff[]) => void) => {
    const o: Omgivelse = {
        stoffer: new Stoffer(() => false),
        mal: [{ id: 1, x: 0, z: 0, r: 0.35, ute: false, skjult: false, fart: 0 }],
        r: lagTilfeldig(3),
        kolliderer: () => {},
        lengst: 60,
    };
    for (let t = 0; t < sek; t += DT) {
        const h: Treff[] = [];
        taktikk(l, DT);
        for (const k of l) stegKryp(k, DT, o, h);
        spre(l);
        hver(t, l, h);
    }
};
const flokk = (dyr: Dyr, n: number, s?: Slektsnavn) =>
    Array.from({ length: n }, (_, i) => {
        const k = giSlekt(nyttKryp(dyr, (i % 3) - 1, 10 + i * 0.8), s ?? null);
        k.sint = 99;
        return k;
    });
/** Største hull mellom dem rundt deg, i radianer. En klump har nesten hele runden åpen. */
const hull = (l: Kryp[]) => {
    const v = l.map((k) => Math.atan2(k.x, k.z)).sort((a, b) => a - b);
    return Math.max(...v.map((q, i) => (i ? q - v[i - 1] : q + 6.283 - v[v.length - 1])));
};
const FAMILIER: Dyr[] = ['ulv', 'tusse', 'edderkopp', 'draug', 'ork', 'gast', 'orm', 'stein'];

describe('taktikken til flokken', () => {
    it.each(FAMILIER)('%s omringer deg i stedet for å stå i klump', (dyr) => {
        let sum = 0,
            n = 0;
        kamp(flokk(dyr, 5), 20, (t, l) => {
            if (t > 8) {
                sum += hull(l);
                n++;
            }
        });
        // Steinfolket er trege og bruker lengre tid på å gå rundt.
        expect(sum / n).toBeLessThan(dyr === 'stein' ? 3.1 : 2.6);
    });
    it.each(FAMILIER)('%s slår etter tur, og alle får slå', (dyr) => {
        const slo = new Set<number>();
        let flest = 0,
            slag = 0;
        kamp(flokk(dyr, 5), 25, (_, l, h) => {
            flest = Math.max(flest, l.filter((k) => k.t === 'varsel' || k.t === 'slag').length);
            for (const q of h)
                if (q.slag === 'treff') {
                    slo.add(q.fra.id);
                    slag++;
                }
        });
        expect(flest).toBeLessThanOrEqual(paaLikt(5) + 1);
        expect(slo.size).toBeGreaterThanOrEqual(4);
        // De står ikke bare og ser på.
        expect(slag).toBeGreaterThan(10);
    });
    it('to av dem kommer fra hver sin side', () => {
        let sum = 0,
            n = 0;
        kamp(flokk('ulv', 2), 15, (t, l) => {
            if (t < 6) return;
            sum += Math.abs(vinkel(Math.atan2(l[0].x, l[0].z), Math.atan2(l[1].x, l[1].z)));
            n++;
        });
        expect(sum / n).toBeGreaterThan(1.5);
    });
    it('kasterne holder seg bak de andre', () => {
        const l = [...flokk('ork', 3, 'orkehogger'), ...flokk('ork', 2, 'orkespyd')];
        let foran = 0,
            bak = 0;
        kamp(l, 20, (t) => {
            if (t < 6) return;
            l.forEach((k, i) =>
                i < 3 ? (foran += Math.hypot(k.x, k.z) / 3) : (bak += Math.hypot(k.x, k.z) / 2)
            );
        });
        expect(bak).toBeGreaterThan(foran * 1.5);
    });
    it('høvdingen lar de andre gå først, og den sårede trekker seg unna én gang', () => {
        const l = flokk('tusse', 5);
        gjorLeder(l[0]);
        let leder = 0;
        kamp(l, 10, (_, __, h) => {
            leder += h.filter((q) => q.slag === 'treff' && q.fra === l[0]).length;
        });
        expect(leder).toBe(0);
        l[1].liv = 1;
        let lengst = 0;
        kamp(l, 3, () => (lengst = Math.max(lengst, Math.hypot(l[1].x, l[1].z))));
        expect(lengst).toBeGreaterThan(5.5);
        kamp(l, 6, () => {});
        expect(l[1].plass!.unna).toBe(0);
    });
    it.each(['ulv', 'tusse', 'ork', 'orm', 'gast'] as Dyr[])(
        '%s i flokk når fram til en som skyter, fra mer enn én kant',
        (dyr) => {
            const l = flokk(dyr, 4);
            for (const k of l) k.z += 6;
            let naadde = 99,
                bredde = 0,
                treff = 0,
                neste = 0;
            kamp(l, 9, (t, _, h) => {
                treff += h.filter((q) => q.slag === 'treff').length;
                const lever = l.filter((k) => k.t !== 'dod'),
                    naerm = lever.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0];
                // En pil i sekundet, fire for å felle én.
                if (naerm && t > neste) {
                    neste = t + 1;
                    skad(naerm, naerm.maks * 0.26, 0, 0, 1, h);
                }
                if (lever.length > 1) bredde = Math.max(bredde, 6.283 - hull(lever));
                if (naerm && naadde > 98 && Math.hypot(naerm.x, naerm.z) < 3) naadde = t;
            });
            expect(naadde).toBeLessThan(6);
            expect(bredde).toBeGreaterThan(1.8);
            expect(treff).toBeGreaterThan(1);
        }
    );
    it('rører ikke kampen mot Øretvisten', () => {
        const l = flokk('tusse', 4);
        l[0].tvist = true;
        for (const k of l) k.t = 'jag';
        taktikk(l, DT);
        expect(l.every((k) => !k.plass)).toBe(true);
    });
});

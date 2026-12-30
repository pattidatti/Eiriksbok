import { describe, expect, it, vi } from 'vitest';
import { inne, kolliderI, lagHule } from '../regler/hule';
import { HULER, huletall } from '../regler/huler';
import { klem, vinkel } from '../regler/tall';
import { fritt } from './skatter';

// Går gjennom alle hulene i landet. På en travel maskin tar det mer enn de fem sekundene som er vanlig.
vi.setConfig({ testTimeout: 60_000 });

describe('kameraet når du løfter noe opp av ei kiste', () => {
    it('står aldri bak kista eller i en vegg, i noen av hulene', () => {
        for (const sted of HULER)
            for (let dag = 0; dag < 5; dag++) {
                const h = lagHule(huletall(sted, dag * 37)),
                    k = h.skatter.find((q) => q.id === 'kH')!,
                    soyler = h.pynt.filter((q) => ['soyle', 'baal', 'stige'].includes(q.slag)),
                    kolliderer = (p: { x: number; z: number }, r: number) => {
                        kolliderI(h, p, r);
                        for (const q of soyler) {
                            const m = (q.slag === 'soyle' ? 1.05 * q.s : 0.55) + r,
                                d = Math.hypot(p.x - q.x, p.z - q.z) || 0.01;
                            if (d >= m) continue;
                            p.x = q.x + ((p.x - q.x) / d) * m;
                            p.z = q.z + ((p.z - q.z) / d) * m;
                        }
                    };
                for (let i = 0; i < 12; i++) {
                    const v = (i / 12) * Math.PI * 2,
                        j = { x: k.x + Math.sin(v) * 2.2, z: k.z + Math.cos(v) * 2.2, y: 0 };
                    if (inne(h, j.x, j.z) > -0.5) continue;
                    for (const fra of [0, 1.6, 3.1, 4.7]) {
                        const s = { jeg: j, kolliderer, hule: { h } } as never,
                            ut = fritt(s, k, v + Math.PI + fra, 3.5),
                            x = j.x + Math.sin(ut.v) * ut.d,
                            z = j.z + Math.cos(ut.v) * ut.d,
                            hvor = `${sted.id} dag ${dag} plass ${i} fra ${fra}`;
                        // Sikten går klar av kista. Den er vel en meter bred til hver side.
                        const dx = x - j.x,
                            dz = z - j.z,
                            u = klem(((k.x - j.x) * dx + (k.z - j.z) * dz) / (ut.d * ut.d), 0, 1);
                        expect(
                            Math.hypot(j.x + dx * u - k.x, j.z + dz * u - k.z),
                            hvor
                        ).toBeGreaterThan(1.5);
                        expect(inne(h, x, z), hvor).toBeLessThan(0);
                        expect(ut.d, hvor).toBeGreaterThan(1.8);
                        expect(Math.abs(vinkel(ut.v, Math.atan2(dx, dz)))).toBeLessThan(0.01);
                    }
                }
            }
    });
});

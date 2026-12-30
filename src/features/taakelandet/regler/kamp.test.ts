// Ingen fiende får stå og ta imot slag. Eleven slåss i hvert rom i alle hulene, fra mange plasser, med røyk,
// damp og åte på gulvet. Før sto to troll og stirret på ei åte de ikke nådde, mens eleven slo dem i 40 sekunder.

import { describe, expect, it, vi } from 'vitest';
import {
    ANTALLROM,
    beboere,
    inne,
    kolliderI,
    lagHule,
    romVed,
    seerI,
    veienI,
    type Hule,
} from './hule';
import { HULER, huletall } from './huler';
import { breddeAv, nyttKryp, skad, spre, stegKryp, type Kryp, type Treff } from './kryp';
import { Stoffer } from './stoffer';
import { lagTilfeldig } from './tall';

// Mange tusen steg i hver prøve. På en travel maskin tar det mer enn de fem sekundene som er vanlig.
vi.setConfig({ testTimeout: 60_000 });

type P = { x: number; z: number };
const DT = 1 / 30,
    BREDE: Record<string, number> = { soyle: 1.05, baal: 0.55, stige: 0.55, totem: 0.55 },
    GJOR = ['varsel', 'slag', 'pust', 'nede', 'spis', 'dod'],
    HVA = ['ingen', 'royk', 'damp', 'aate', 'aater'];

/** Vegger, og tingene som står på gulvet. */
const kollider = (h: Hule, p: P, r: number) => {
    const rundt = (x: number, z: number, m: number) => {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d >= m || d < 1e-4) return;
        p.x = x + ((p.x - x) / d) * m;
        p.z = z + ((p.z - z) / d) * m;
    };
    kolliderI(h, p, r);
    for (const s of h.skatter) rundt(s.x, s.z, 0.6 + r);
    for (const q of h.pynt)
        if (BREDE[q.slag]) rundt(q.x, q.z, BREDE[q.slag] * (q.slag === 'soyle' ? q.s : 1) + r);
};

/** Slåss i `sek` sekunder. Svarer med hvem som sto stille mens den fikk slag, og hvor lenge ingen slo tilbake. */
const slaass = (h: Hule, rom: number, start: P, hva: string, fro: number, sek: number) => {
    const alle = beboere(h).filter((k) => romVed(h, k.hx, k.hz).i === rom),
        r = lagTilfeldig(fro),
        st = new Stoffer(() => false),
        J = { ...start, id: 0, r: 0.35, ute: false, skjult: false },
        hendt: Treff[] = [],
        o = {
            stoffer: st,
            mal: [J],
            r,
            kolliderer: (p: P, rad: number) => kollider(h, p, rad),
            seer: (a: number, b: number, c: number, d: number) => seerI(h, a, b, c, d),
            veien: (a: number, b: number, c: number, d: number, b2 = 0.4) =>
                veienI(h, a, b, c, d, b2),
            lengst: 70,
        },
        huske = new Map<Kryp, { x: number; z: number; t: number; slaatt: number }>(
            alle.map((k) => [k, { x: k.x, z: k.z, t: 0, slaatt: -9 }])
        );
    if (hva === 'royk') st.royk(J.x, J.z);
    if (hva === 'aate') st.leggAate(J.x, J.z);
    let neste = 0,
        venter = 0,
        lengst = 0,
        stille = '';
    for (let n = 0, t = 0; t < sek && alle.some((k) => k.t !== 'dod'); n++, t += DT) {
        st.steg(DT);
        hendt.length = 0;
        if (hva === 'damp' && n % 75 === 74)
            if (n % 150 > 75) st.is(J.x, J.z);
            else st.ild(J.x + 1, J.z);
        if (hva === 'aater' && n % 240 === 239) {
            const v = r() * 6.283,
                p = { x: J.x + Math.cos(v) * 4, z: J.z + Math.sin(v) * 4 };
            kolliderI(h, p, 0.3);
            st.leggAate(p.x, p.z);
        }
        J.skjult = (st.rute(J.x, J.z)?.royk ?? 0) > 0.4;
        for (const k of alle) stegKryp(k, DT, o, hendt);
        spre(alle);
        for (const k of alle) {
            const d = Math.hypot(k.x - J.x, k.z - J.z),
                m = breddeAv(k) + 0.3;
            if (d < m && d > 0.01) {
                J.x += ((J.x - k.x) / d) * (m - d);
                J.z += ((J.z - k.z) / d) * (m - d);
            }
        }
        kollider(h, J, 0.35);
        // Den som brenner i hjel, slår ikke tilbake.
        const naer = alle
            .filter((k) => k.t !== 'dod')
            .map((k) => ({ k, d: Math.hypot(k.x - J.x, k.z - J.z) - breddeAv(k) }))
            .sort((a, b) => a.d - b.d)[0];
        if (!naer) break;
        if (naer.d < 2.4 && (neste -= DT) < 0) {
            neste = 0.55;
            skad(naer.k, 0.01, J.x, J.z, 4, hendt);
            naer.k.liv = naer.k.maks;
            huske.get(naer.k)!.slaatt = t;
        }
        venter =
            naer.d > 2.4 || hendt.some((q) => ['varsel', 'sklir', 'spiser'].includes(q.slag))
                ? 0
                : venter + DT;
        lengst = Math.max(lengst, venter);
        for (const [k, i] of huske) {
            // Klokka går bare mens den får slag.
            if (
                GJOR.includes(k.t) ||
                t - i.slaatt > 1.2 ||
                Math.hypot(k.x - i.x, k.z - i.z) > 0.6
            ) {
                i.x = k.x;
                i.z = k.z;
                i.t = 0;
            } else if ((i.t += DT) > 2) stille ||= `${k.dyr} ${k.t}`;
        }
    }
    return stille || (lengst > 8 ? 'ingen slår tilbake' : '');
};

describe('monstre som får slag', () => {
    it('gjør alltid noe, i hvert rom, også med røyk og åte på gulvet', () => {
        const feil: string[] = [];
        let n = 0;
        for (const [navn, h] of [
            ['Dalgrotta', lagHule(77)] as const,
            ...HULER.map((q) => [q.navn, lagHule(huletall(q, 20900))] as const),
        ])
            for (const q of h.rom)
                for (let i = 0; i < 5 && q.i <= ANTALLROM; i++) {
                    const v = i * 2.399 + q.i,
                        d = q.r * [0.2, 0.9, 1.3, 0.55, 0.75][i],
                        p = { x: q.x + Math.cos(v) * d, z: q.z + Math.sin(v) * d };
                    kollider(h, p, 0.35);
                    if (inne(h, p.x, p.z) > -0.2) continue;
                    for (const hva of HVA) {
                        const svar = slaass(h, q.i, p, hva, i * 7 + q.i, 16);
                        n++;
                        if (svar) feil.push(`${navn} rom ${q.i} ${hva} ${i}: ${svar}`);
                    }
                }
        expect(n).toBeGreaterThan(400);
        expect(feil).toEqual([]);
    }, 60000);

    /** Haugkallen hjemme i salen sin, og en elev `d` meter unna. */
    const haugkallen = (d: number, sek: number) => {
        const k = nyttKryp('kjempe', 0, 0, 1),
            hendt: Treff[] = [],
            alt: Treff[] = [],
            o = {
                stoffer: new Stoffer(() => false),
                mal: [{ id: 0, x: 0, z: d, r: 0.35, ute: false, skjult: false }],
                r: lagTilfeldig(3),
                kolliderer: () => {},
                lengst: 70,
            };
        k.t = 'jag';
        let ro = 0;
        for (let t = 0; t < sek; t += DT) {
            hendt.length = 0;
            stegKryp(k, DT, o, hendt);
            alt.push(...hendt);
            // Hvor lenge han står i ytterkanten av salen uten å gjøre noe.
            ro = Math.hypot(k.x, k.z) > 10 && k.fart < 0.2 && k.t === 'jag' ? ro + DT : 0;
            if (ro > 1) return 'står i døra';
        }
        return alt.some((q) => q.slag === 'varsel') ? 'slår' : k.t;
    };
    it('Haugkallen blir ikke stående i døra', () => {
        expect(haugkallen(12, 12)).toBe('slår');
        // Rett utenfor døra når han deg fortsatt.
        expect(haugkallen(17.8, 14)).toBe('slår');
        // Lenger ute snur han og går hjem igjen.
        expect(haugkallen(21, 14)).toBe('ro');
    });
});

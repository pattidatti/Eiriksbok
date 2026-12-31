import { describe, expect, it } from 'vitest';
import { pakkKryp, pakkUt } from '../nett/pakker';
import type { Land } from './kart';
import { KNEP } from './knep';
import {
    ARTER,
    IVRIG,
    giSlekt,
    gjorLeder,
    nyttKryp,
    skad,
    soner,
    stegKryp,
    storslag,
    treffesAv,
    tromme,
    tryggeSoner,
    type Dyr,
    type Kryp,
    type Omgivelse,
    type Treff,
} from './kryp';
import { SLEKTENE, SLEKTER, slekten, velgSlekt, type Slektsnavn } from './slekter';
import { Stoffer } from './stoffer';
import { lagTilfeldig } from './tall';

const NIVA: Record<Land, [number, number]> = {
    dal: [1, 14],
    skog: [13, 30],
    kyst: [22, 37],
    fjell: [35, 60],
    ild: [57, 80],
    taake: [78, 99],
};
const lag = (n: Slektsnavn, x = 0, z = 0) => {
    const k = giSlekt(nyttKryp(SLEKTER[n].dyr, x, z, 1), n);
    k.t = 'jag';
    k.sint = 99;
    return k;
};
/** Kjører den mot en som står stille `d` meter unna, eller går unna slik `flytt` sier. */
const kjor = (
    n: Slektsnavn,
    d: number,
    sek: number,
    flytt?: (k: Kryp, m: { x: number; z: number }, dt: number) => void
) => {
    const k = lag(n),
        m = { id: 0, x: 0, z: d, r: 0.35, ute: false, skjult: false, fart: 0 },
        o: Omgivelse = {
            stoffer: new Stoffer(() => false),
            mal: [m],
            r: lagTilfeldig(5),
            kolliderer: () => {},
            lengst: 60,
        },
        alle: Treff[] = [];
    let knep = 0,
        traff = 0,
        sist = false;
    for (let t = 0; t < sek; t += 0.05) {
        const hendt: Treff[] = [];
        flytt?.(k, m, 0.05);
        const lader = k.t === 'slag' && !!(storslag(k) || k.slag === 4);
        stegKryp(k, 0.05, o, hendt);
        const naa = k.t === 'varsel' && !!(storslag(k) || k.slag === 4);
        if (naa && !sist) knep++;
        sist = naa;
        if (lader) traff += hendt.filter((h) => h.slag === 'treff').length;
        alle.push(...hendt);
    }
    return { k, knep, traff, alle };
};

describe('monsterfamiliene', () => {
    it('har noen som hører til i hvert land og på hvert nivå', () => {
        for (const land of Object.keys(NIVA) as Land[])
            for (let n = NIVA[land][0]; n <= NIVA[land][1]; n++) {
                const her = SLEKTENE.filter((s) => {
                    const q = SLEKTER[s];
                    return (q.land as Land[]).includes(land) && n >= q.fra && n <= q.til;
                });
                const familier = new Set(her.map((s) => SLEKTER[s].dyr));
                if (n > 8) expect(familier.size, `${land} ${n}`).toBeGreaterThanOrEqual(4);
            }
    });
    it('gir de nye familiene alltid en variant, også der nivået er skjevt', () => {
        for (const dyr of ['ork', 'gast', 'orm', 'stein'] as Dyr[])
            for (const land of Object.keys(NIVA) as Land[])
                for (const n of [1, 20, 50, 99])
                    for (const u of [0, 0.5, 0.99])
                        expect(slekten({ slekt: velgSlekt(dyr, land, n, u)! })?.dyr).toBe(dyr);
    });
    it('slåss på hver sin måte innen familien der de bor sammen', () => {
        for (const land of Object.keys(NIVA) as Land[])
            for (const dyr of Object.keys(ARTER) as Dyr[]) {
                const her = SLEKTENE.filter(
                    (s) => SLEKTER[s].dyr === dyr && (SLEKTER[s].land as Land[]).includes(land)
                );
                const knep = new Set(her.map((s) => SLEKTER[s].knep));
                if (her.length > 1) expect(knep.size, `${land} ${dyr}`).toBeGreaterThan(1);
            }
    });
    it('kommer like over nettet, og en gammel side ser et dyr den kjenner', () => {
        for (const n of SLEKTENE) {
            const k = lag(n),
                pakke = JSON.parse(JSON.stringify(pakkKryp(k))),
                ut = nyttKryp('ulv', 0, 0);
            pakkUt(pakke, ut);
            expect([ut.slekt, ut.dyr, ut.verv]).toEqual([n, k.dyr, k.verv]);
            expect(pakke[1]).toBeLessThan(7);
        }
        const v = nyttKryp('gloso', 0, 0),
            ut = lag('ildorm');
        pakkUt(pakkKryp(v), ut);
        expect([ut.slekt, ut.dyr]).toEqual([undefined, 'gloso']);
    });
    it.each(SLEKTENE)(
        '%s bruker knepet sitt, treffer den som står stille, og lar deg slippe unna',
        (n) => {
            const s = SLEKTER[n],
                d = Math.max(s.naer[0] + 0.6, Math.min(s.naer[1] - 0.4, 3.2)),
                { knep, traff } = kjor(n, d, 25);
            expect(knep).toBeGreaterThan(1);
            if (s.knep === 'tromme') return;
            // Halen treffer bak, og skriket og lenka langt ute. Der er det trygt å stå rett foran eller inntil.
            if (['haleslag', 'skrik', 'feiing'].includes(s.knep)) return;
            expect(traff).toBeGreaterThan(0);
        }
    );
    it('gir alltid en vei unna som du rekker å gå', () => {
        for (const n of SLEKTENE) {
            const s = SLEKTER[n];
            if (s.knep === 'storm' || s.knep === 'tromme') continue;
            for (const d of [s.naer[0] + 0.3, (s.naer[0] + s.naer[1]) / 2, s.naer[1]]) {
                const k = lag(n);
                k.r = 0;
                k.slag = 0;
                k.slag = 100 * (17 + Object.keys(KNEP).indexOf(s.knep) + 1) + Math.round(d * 4);
                expect(storslag(k)?.navn).toBe(s.knep);
                // 4,2 meter i sekundet er å gå fort. Et halvt sekund går til å se det.
                const rekker = (KNEP[s.knep].tid - 0.25) * 5.5;
                let fri = false;
                for (let v = 0; v < 24 && !fri; v++)
                    for (const l of [0, rekker / 2, rekker])
                        if (
                            !treffesAv(
                                k,
                                Math.sin(v * 0.262) * l,
                                d + Math.cos(v * 0.262) * l,
                                0.35
                            )
                        )
                            fri = true;
                expect(fri, `${n} på ${d} meter`).toBe(true);
                expect(soner(k).length + tryggeSoner(k).length).toBeLessThanOrEqual(6);
            }
        }
    });
    it('tromma gjør de andre raskere, men ikke andre flokker', () => {
        const t = lag('orketromme'),
            a = lag('orkehogger', 3),
            b = lag('orkehogger', 5);
        t.bo = a.bo = 'x';
        b.bo = 'y';
        tromme([t, a, b], t);
        expect([a.ivrig, b.ivrig ?? 0, t.ivrig ?? 0]).toEqual([IVRIG.tid, 0, 0]);
    });
    it('gasten tåler mer når du ser gjennom den', () => {
        const a = lag('myrgast'),
            b = lag('myrgast');
        b.t = 'pust';
        expect(skad(a, 10, 0, 1, 0, []) * 2).toBe(skad(b, 10, 0, 1, 0, []));
    });
    it('lederen av en variant beholder den', () => {
        const k = gjorLeder(lag('skogtroll'));
        expect(k.maks).toBe(Math.round(130 * 0.95 * 2.5));
    });
});

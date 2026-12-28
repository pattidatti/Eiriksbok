// En elev gir langt færre ordrer enn robotene i feltherren.test.ts. Her gjøres planen fra
// trikset bare én gang, uten å rette på noe underveis, og det skal holde til seier.

import { describe, expect, it, vi } from 'vitest';
import { jevn } from './formasjon';
import { giOrdre, giVei, kampklar, lagSlag, stegSlag, type Slag } from './sim';
import { SLAG, stillOpp } from './slagene';
import { avstand, KART } from './terreng';
import type { Enhet, EnhetType, Oppstilt } from './typer';

vi.setConfig({ testTimeout: 30_000 });

const mange = (type: EnhetType, n: number): EnhetType[] => Array(n).fill(type);
const deres = (s: Slag) => s.enheter.filter((e) => e.side === 1 && kampklar(e));
const mine = (s: Slag, ...typer: EnhetType[]) =>
    s.enheter.filter((e) => e.side === 0 && kampklar(e) && typer.includes(e.type));
const angripNaermeste = (s: Slag, hvem: Enhet[]) => {
    for (const e of hvem) {
        const t = deres(s).sort((a, b) => avstand(a, e) - avstand(b, e))[0];
        if (t) giOrdre(s, e, { slag: 'angrip', id: t.id });
    }
};

/** Hvert ledd venter på sitt tegn, gir ordren sin og er ferdig. */
type Ledd = [naar: (s: Slag, siden: number) => boolean, gjor: (s: Slag) => void];

const andelVunnet = (id: string, egne: Oppstilt[], plan: Ledd[]) => {
    const data = SLAG.find((s) => s.id === id)!;
    const sted = data.steder[0];
    const froe = [1, 2, 3, 4, 5, 6];
    const vunnet = froe.filter((f) => {
        const s = lagSlag({
            kart: KART[sted.kart],
            egne,
            fiender: stillOpp(data.fiender, 1, sted.fiendeX, sted.kart),
            plan: sted.plan,
            hjelpNabo: true,
            tidsgrense: data.tidsgrense,
            vedTid: data.vedTid,
            froe: f,
        });
        let nr = 0;
        let sist = 0;
        while (s.vinner === null) {
            if (plan[nr]?.[0](s, s.tid - sist)) {
                plan[nr++][1](s);
                sist = s.tid;
            }
            stegSlag(s);
        }
        return s.vinner === 0;
    });
    return vunnet.length / froe.length;
};

describe('trikset, gjort én gang', () => {
    it('Cannae: vent til de slåss, ri så rundt og bakfra', () => {
        const egne: Oppstilt[] = [
            ...stillOpp([...mange('spyd', 5), ...mange('sverd', 2)], 0, 230, 'cannae', 400),
            ...[60, 110].flatMap((y) => [60, 120].map((x): Oppstilt => ({ type: 'rytter', x, y }))),
        ];
        const andel = andelVunnet('cannae', egne, [
            [(s) => deres(s).some((e) => e.type !== 'rytter' && e.tilstand === 'kamp'), () => {}],
            [
                // En elev bruker litt tid på å tegne veien.
                (_, siden) => siden > 14,
                (s) => {
                    const r = mine(s, 'rytter');
                    const t = deres(s)
                        .filter((e) => e.type !== 'rytter')
                        .sort((a, b) => Math.abs(a.y - 360) - Math.abs(b.y - 360))[0];
                    const vei = [
                        { x: r[0].x, y: r[0].y },
                        { x: 380, y: 40 },
                        { x: 470, y: 200 },
                        { x: 420, y: t.y },
                        { x: t.x, y: t.y },
                    ];
                    for (const e of r) giVei(s, e, jevn(vei, 34).slice(1), Infinity, t.id);
                },
            ],
        ]);
        expect(andel).toBeGreaterThan(0.8);
    });

    it('Hastings: skyt lenge, angrip, trekk dere tilbake, slå til', () => {
        const egne = stillOpp(
            [...mange('bue', 3), ...mange('sverd', 4), ...mange('rytter', 2)],
            0,
            460,
            'hastings'
        );
        const alle = (s: Slag) => mine(s, 'sverd', 'rytter');
        const andel = andelVunnet('hastings', egne, [
            [
                () => true,
                (s) =>
                    mine(s, 'bue').forEach((e) => giOrdre(s, e, { slag: 'gaa', x: 715, y: e.y })),
            ],
            [(_, siden) => siden > 75, (s) => angripNaermeste(s, mine(s, 'sverd'))],
            [
                (s, siden) => siden > 14 && mine(s, 'sverd').some((e) => e.tilstand === 'kamp'),
                (s) =>
                    mine(s, 'sverd').forEach((e) =>
                        giOrdre(s, e, { slag: 'gaa', x: e.x - 190, y: e.y })
                    ),
            ],
            [(_, siden) => siden > 5, (s) => angripNaermeste(s, alle(s))],
            ...Array.from({ length: 25 }, (): Ledd => [
                (_, siden) => siden > 12,
                (s) =>
                    angripNaermeste(
                        s,
                        alle(s).filter((e) => e.tilstand === 'klar')
                    ),
            ]),
        ]);
        expect(andel).toBeGreaterThan(0.8);
    });
});

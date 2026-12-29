// Monstrene i hula skal nå fram til deg, også rundt hjørner. Før ble trollet stående og glo.

import { describe, expect, it, vi } from 'vitest';
import { inne, kolliderI, lagHule, romVed, seerI, veienI } from './hule';
import { HULER, huletall } from './huler';
import { nyttKryp, stegKryp, type Dyr, type Kryp, type Treff } from './kryp';
import { Stoffer } from './stoffer';
import { lagTilfeldig } from './tall';

// Mange tusen steg i hver prøve. På en travel maskin tar det mer enn de fem sekundene som er vanlig.
vi.setConfig({ testTimeout: 60_000 });

/** Setter et monster og en elev i to rom ved siden av hverandre, og ser om det kommer seg fram. */
const prov = (dyr: Dyr, fro: number, nr: number) => {
    const h = lagHule(fro),
        r = lagTilfeldig(fro * 31 + nr),
        q = h.rom[1 + (nr % (h.antall - 1))],
        f = h.rom[nr % (h.antall - 1)],
        i = (a: { x: number; z: number; r: number }, rom: number) => {
            for (;;) {
                const v = r() * 6.283,
                    d = Math.sqrt(r()) * a.r * 1.5,
                    p = { x: a.x + Math.cos(v) * d, z: a.z + Math.sin(v) * d };
                if (inne(h, p.x, p.z) < -rom && romVed(h, p.x, p.z).i < 100) return p;
            }
        },
        a = i(q, 1.5),
        b = i(nr % 3 ? f : q, 0.4),
        k = nyttKryp(dyr, a.x, a.z, 1),
        hendt: Treff[] = [];
    k.t = 'let';
    k.mx = b.x;
    k.mz = b.z;
    k.tid = 99;
    const stoffer = new Stoffer(() => false),
        o = {
            stoffer,
            mal: [{ id: 0, x: b.x, z: b.z, r: 0.35, ute: false, skjult: false }],
            r,
            kolliderer: (p: { x: number; z: number }, rad: number) => kolliderI(h, p, rad),
            seer: (ax: number, az: number, bx: number, bz: number) => seerI(h, ax, az, bx, bz),
            veien: (ax: number, az: number, bx: number, bz: number, rad = 0.4) =>
                veienI(h, ax, az, bx, bz, rad),
            lengst: 70,
        };
    for (let t = 0; t < 45; t += 1 / 20) {
        stegKryp(k, 1 / 20, o, hendt);
        const naa = k.t as Kryp['t'];
        if (naa === 'varsel') return true;
        if (naa === 'hjem') k.t = 'let';
        if (naa === 'let' || naa === 'hjem') k.tid = 99;
    }
    return false;
};

describe('veien i hula', () => {
    it('fører både troll og tusser helt fram til eleven', () => {
        const fast: string[] = [];
        for (const fro of [1, 77, huletall(HULER[1], 20900)])
            for (let nr = 0; nr < 42; nr++) {
                if (!prov('troll', fro, nr)) fast.push(`troll ${fro} ${nr}`);
                if (nr % 6 === 0 && !prov('tusse', fro, nr)) fast.push(`tusse ${fro} ${nr}`);
            }
        expect(fast).toEqual([]);
    }, 60000);
});

import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { Frisikt, utenfor } from './frisikt';

const HER = { x: 0, z: 0 };
/** Spiller `sek` sekunder. `synlig` svarer på om du synes med kameraet så langt unna og så bratt. */
const spill = (
    f: Frisikt,
    sek: number,
    synlig: (naer: number, vipp: number) => boolean,
    p = HER,
    lengst = { borte: 0, naa: 0 }
) => {
    let naa = Math.min(7.4, f.naer);
    for (let i = 0; i < sek * 30; i++) {
        const mot = Math.min(7.4, f.naer);
        naa += (mot - naa) * Math.min(1, (mot < naa ? 30 : 2.6) / 30);
        const ser = synlig(naa, f.valg.vipp);
        lengst.naa = ser ? 0 : lengst.naa + 1 / 30;
        lengst.borte = Math.max(lengst.borte, lengst.naa);
        f.steg(1 / 30, i % 2 ? ser : null, p, 0, naa, 7.4);
    }
    return { naa, lengst: lengst.borte };
};

describe('Frisikt', () => {
    it('lar kameraet være i fred når du synes', () => {
        const f = new Frisikt();
        spill(f, 5, () => true);
        expect(f.paa).toBe(false);
    });
    it('bryr seg ikke om en stolpe du løper forbi', () => {
        const f = new Frisikt();
        for (let i = 0; i < 6; i++) f.steg(1 / 30, false, HER, 0, 7.4, 7.4);
        f.steg(1 / 30, true, HER, 0, 7.4, 7.4);
        expect(f.paa).toBe(false);
    });
    it('går tett på når noe står imellom, og blir der til du flytter deg', () => {
        const f = new Frisikt();
        const { lengst } = spill(f, 3, (n) => n < 4);
        expect(lengst).toBeLessThan(0.8);
        // Den har prøvd seg utover, og husker nå hvor langt det går an.
        let hakk = 0;
        for (let i = 0; i < 20; i++) if (spill(f, 0.5, (n) => n < 4).lengst > 0) hakk++;
        expect(hakk).toBe(0);
        spill(f, 4, () => true, { x: 3, z: 0 });
        expect(f.paa).toBe(false);
    });
    it('prøver høyere når det ikke hjelper å gå nær', () => {
        const f = new Frisikt();
        const { lengst } = spill(f, 4, (_, vipp) => vipp > 0.9);
        expect(lengst).toBeLessThan(1);
    });
});

describe('utenfor', () => {
    it('skiller mellom hodet midt i bildet og hodet under bildet når du ser opp', () => {
        const c = new PerspectiveCamera(56, 16 / 9, 0.25, 100),
            hode = new Vector3(0, 0, -7);
        c.lookAt(0, 0, -7);
        c.updateMatrixWorld();
        expect(utenfor(hode, c)).toBe(false);
        c.lookAt(0, 5, -7);
        c.updateMatrixWorld();
        expect(utenfor(hode, c)).toBe(true);
        c.lookAt(0, 0, 7);
        c.updateMatrixWorld();
        expect(utenfor(hode, c)).toBe(true);
    });
});

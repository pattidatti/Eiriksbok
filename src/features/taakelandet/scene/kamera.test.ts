import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { bakke } from '../regler/kart';
import { Hoyder } from '../regler/flater';
import { vinkel } from '../regler/tall';
import type { Styring } from '../styring';
import { Blikk } from './blikk';
import { Kamera, UTE } from './kamera';

const DT = 1 / 30,
    ENG = { x: -128, z: 175 };
const rigg = () => {
    const hoyder = new Hoyder(),
        k = new Kamera(),
        o = new Blikk(),
        st = {
            gaa: { x: 0, y: 0 },
            blikk: { x: 0, y: 0, zoom: 0 },
            sistDratt: -99,
        } as unknown as Styring,
        p = { ...ENG, y: bakke(ENG.x, ENG.z), r: 0, fart: 0 },
        verden = {
            hoyder,
            skyvUt: (q: { x: number; z: number }, r: number, y: number) =>
                void hoyder.skyvUt(q, r, y, 0.6),
        },
        gaa = (sek: number) => {
            for (let t = 0; t < sek; t += DT) k.oppdater(DT, st, p, verden, null, 'gaa', o);
        };
    k.vend = 0;
    return { hoyder, k, o, p, gaa, st };
};

describe('kameraet ute', () => {
    it('står lavt, så himmelen får plass i bildet', () => {
        const { k, p, gaa } = rigg();
        p.fart = 1;
        gaa(3);
        const over = k.c.position.y - p.y;
        expect(k.vipp).toBeLessThan(UTE.vipp + 0.12);
        expect(over).toBeGreaterThan(1.4);
        expect(over).toBeLessThan(4);
    });
    it('går nærmere når en vegg står i veien, og aldri inn i den', () => {
        const { hoyder, k, p, gaa } = rigg();
        hoyder.sett('hus', {
            vegger: [
                { x: p.x, z: p.z - 5, hl: 4, hb: 1, r: 0, y0: p.y - 2, y1: p.y + 9 },
                // En stolpe er for tynn til å bry seg om.
                { x: p.x, z: p.z - 2, hl: 0.15, hb: 0.15, r: 0, y1: p.y + 6 },
            ],
        });
        gaa(2);
        const { x, y, z } = k.c.position;
        expect(p.z - z).toBeGreaterThan(2.4);
        expect(p.z - z).toBeLessThan(4);
        expect(hoyder.inni(x, y, z)).toBe(false);
    });
    it('står aldri inne i huset eller på loftet når du har ryggen mot veggen', () => {
        const { hoyder, k, p, gaa, st } = rigg();
        hoyder.sett('hus', {
            // Veggen slutter ved takskjegget, og taket går videre opp til mønet.
            vegger: [{ x: p.x, z: p.z - 3.4, hl: 6, hb: 3, r: 0, y0: p.y - 2, y1: p.y + 2.9 }],
            flater: [
                { x: p.x, z: p.z - 1.7, hl: 6, hb: 1.7, r: Math.PI, y: p.y + 2.9, stig: 3.4 },
                { x: p.x, z: p.z - 5.1, hl: 6, hb: 1.7, r: 0, y: p.y + 2.9, stig: 3.4 },
            ],
        });
        for (const y of [1, 0]) {
            st.gaa.y = y;
            k.vend = 0;
            for (let i = 0; i < 40; i++) {
                gaa(0.05);
                const c = k.c.position;
                expect(c.z > p.z - 0.4 || c.y > p.y + 6.3).toBe(true);
            }
        }
        // Når du står stille, finner det et sted med utsyn langs veggen.
        gaa(3);
        expect(Math.hypot(k.c.position.x - p.x, k.c.position.z - p.z)).toBeGreaterThan(3);
    });
    it('snur seg ikke når eleven går rett mot det', () => {
        const { k, p, gaa } = rigg();
        p.r = Math.PI - 0.4;
        p.fart = 1;
        gaa(3);
        expect(Math.abs(k.vend)).toBeLessThan(0.05);
    });
    it('får fienden foran deg igjen etter at du har rullet forbi', () => {
        const { k, o, gaa } = rigg();
        o.kamp = 1;
        o.mot = Math.PI - 0.1;
        gaa(2.5);
        expect(Math.abs(vinkel(k.vend, o.mot))).toBeLessThan(0.75);
    });
    it('lar deg løpe din vei uten at fram blir mot fienden', () => {
        const { k, o, p, st, gaa } = rigg();
        o.kamp = 1;
        o.mot = Math.PI - 0.1;
        st.gaa.y = 1;
        p.fart = 1;
        gaa(2.5);
        expect(Math.abs(k.vend)).toBeLessThan(0.05);
    });
    it('går bakover og opp når et troll er nær', () => {
        const { k, o, p, gaa } = rigg();
        gaa(1);
        const foer = Math.hypot(k.c.position.x - p.x, k.c.position.z - p.z),
            hoyt = k.c.position.y;
        o.kamp = o.stor = 1;
        gaa(4);
        expect(Math.hypot(k.c.position.x - p.x, k.c.position.z - p.z)).toBeGreaterThan(foer + 2);
        expect(k.c.position.y).toBeGreaterThan(hoyt + 1);
    });
    it('slipper det som vises fram ute, når du går inn i ei hule', () => {
        const { k, p, st, o, gaa } = rigg();
        k.fram = { fra: new Vector3(p.x + 90, p.y + 9, p.z), mot: new Vector3(p.x, p.y, p.z) };
        gaa(2);
        expect(Math.hypot(k.c.position.x - p.x, k.c.position.z - p.z)).toBeGreaterThan(40);
        // Hula ligger et helt annet sted. Ble kameraet igjen ute, var skjermen svart.
        k.iHule(() => 0);
        Object.assign(p, { x: 0, y: 0, z: 0 });
        k.hopp();
        k.oppdater(DT, st, p, { hoyder: new Hoyder(), skyvUt: () => {} }, () => 0, 'gaa', o);
        expect(k.fram).toBeNull();
        expect(k.c.position.length()).toBeLessThan(16);
    });
});

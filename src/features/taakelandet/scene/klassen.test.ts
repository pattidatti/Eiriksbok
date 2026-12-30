import * as T from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { heltUtstyr, type Trinn } from '../regler/ting';
import { kvalitet } from './bygg';
import { Folk, elevUtseende, nyFigur, type Figur } from './figur';
import { syn } from './syn';

type Bunt = { _multiDrawCounts: Int32Array; _multiDrawCount: number };
/** Trekantene skjermkortet får, i bildet og i skyggen. */
const telle = (til: T.Object3D) => {
    let bilde = 0,
        skygge = 0;
    for (const o of til.children as T.Mesh[]) {
        if (!o.isMesh || !o.visible) continue;
        const g = o.geometry,
            en = () => {
                if (o instanceof T.BatchedMesh) {
                    const b = o as unknown as Bunt;
                    let sum = 0;
                    for (let i = 0; i < b._multiDrawCount; i++) sum += b._multiDrawCounts[i];
                    return sum / 3;
                }
                const n = Math.min(
                        g.drawRange.count,
                        g.index?.count ?? g.attributes.position.count
                    ),
                    antall =
                        o instanceof T.InstancedMesh
                            ? o.count
                            : ((g as T.InstancedBufferGeometry).instanceCount ?? 1);
                return (n / 3) * antall;
            },
            // Bare tallene trengs, ikke tegneren.
            kall = (f: unknown) => (f as () => void).call(o);
        kall(o.onBeforeRender);
        bilde += en();
        if (!o.castShadow) continue;
        kall(o.onBeforeShadow);
        skygge += en();
        kall(o.onAfterShadow);
    }
    return { bilde: Math.round(bilde), skygge: Math.round(skygge) };
};
/** En klasse på torget: tretti elever i ulikt utstyr, seks i bredden, og deg selv foran. */
const klassen = () => {
    const l: Figur[] = [];
    for (let i = 0; i < 30; i++) {
        const f = nyFigur(elevUtseende(1000 + i * 37)),
            g = (k: number) => ((i * 7 + k * 3 + (i >> 2) * k) % 6) as Trinn;
        f.utstyr = heltUtstyr({
            vaapen: g(1),
            oks: g(2),
            hakke: g(3),
            klaer: g(4),
            hjelm: g(5),
            skjold: g(6),
            sekk: (g(7) % 5) as Trinn,
            // Alle har alt det nye, så det aldri blir dyrere enn dette.
            stovler: 1,
            hansker: 1,
            belte: 1,
            kappe: 1,
        });
        f.x = ((i % 6) - 2.5) * 1.6;
        f.z = -7 - Math.floor(i / 6) * 1.9;
        f.id = i + 2;
        l.push(f);
    }
    return l;
};
const kost = (lite: boolean) => {
    kvalitet.hoy = !lite;
    kvalitet.niva = lite ? 0 : 1;
    const til = new T.Group(),
        folk = new Folk(til),
        meg = nyFigur(elevUtseende(7)),
        elever = klassen();
    folk.oye = { x: 0, y: 3, z: 0 };
    folk.selv = meg;
    folk.enkel = lite;
    folk.langt = lite ? 19 : 27;
    meg.z = -1;
    const tegn = (l: Figur[]) => {
        folk.tom();
        folk.tegn(meg);
        for (const f of l) folk.tegn(f);
        folk.ferdig();
    };
    // Formene bygges litt i hvert bilde.
    for (let i = 0; i < 400; i++) tegn(elever);
    const med = telle(til),
        nivaer = elever.map((f) => f.m.niva);
    for (let i = 0; i < 5; i++) tegn([]);
    const uten = telle(til);
    folk.dispose();
    return {
        // På Enkel tegnes skyggene bare annethvert bilde.
        alt: med.bilde - uten.bilde + (med.skygge - uten.skygge) * (lite ? 0.5 : 1),
        nivaer,
    };
};

// I spillet legger klassen til mindre enn dette: folket i byen får enklere former når elevene er nærmest.
describe('en hel klasse på torget', () => {
    afterEach(() => {
        kvalitet.hoy = true;
        kvalitet.niva = 1;
    });
    it('koster høyst 55 000 trekanter på Høy, og de nærmeste har alle detaljene', () => {
        syn.paa = false;
        const { alt, nivaer } = kost(false);
        expect(alt).toBeLessThan(55_000);
        expect(alt).toBeGreaterThan(20_000);
        expect(nivaer.slice(0, 6).filter((n) => n === 0).length).toBeGreaterThanOrEqual(3);
        expect(Math.max(...nivaer.slice(0, 6))).toBeLessThanOrEqual(1);
    }, 60_000);
    it('koster høyst 33 000 trekanter på Enkel, og de nærmeste er ikke forenklet', () => {
        syn.paa = false;
        const { alt, nivaer } = kost(true);
        expect(alt).toBeLessThan(33_000);
        expect(alt).toBeGreaterThan(8_000);
        expect(nivaer.slice(0, 6).filter((n) => n === 1).length).toBeGreaterThanOrEqual(3);
    }, 60_000);
});

// Vakta og skiltet ved veien inn i Fjellet. Fjellet ligger fire minutter fra Byen, men monstrene der er på nivå 35.
// Ingen blir stoppet, men alle skal vite det.

import * as T from 'three';
import { BASER } from '../regler/baser';
import { STED, VEI, bakke, landsdel, linjene } from '../regler/kart';
import { vinkel } from '../regler/tall';
import { drei, nyFigur, type Figur, type Folk } from './figur';
import * as mod2 from './modeller2';
import { kobleDis, stoff } from './bygg';
import { navngi } from './navnelapper';
import type { Vegg } from './by';
import { vaktutstyr } from './vakter';

const FJELLET = BASER[8];
/** Det siste punktet på veien fra Byen til Passet før Fjellet begynner, og hvilken vei den går der. */
export const grensa = () => {
    const l = linjene().veier[VEI.findIndex(([a, b]) => !a && b === FJELLET.i)],
        n = Math.max(
            2,
            l.x.findIndex((x, i) => landsdel(x, l.z[i]) === STED[FJELLET.i].land)
        ),
        k = n - 2;
    return { x: l.x[k], z: l.z[k], a: Math.atan2(l.x[n] - l.x[k], l.z[n] - l.z[k]) };
};
const tekstbilde = (linjer: [string, number, number][]) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#e9d3a4';
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = '#7a4a2a';
    g.lineWidth = 14;
    g.strokeRect(7, 7, 498, 242);
    g.fillStyle = '#4a2a1c';
    g.textAlign = 'center';
    for (const [t, y, str] of linjer) {
        g.font = `800 ${str}px system-ui, sans-serif`;
        g.fillText(t, 256, y);
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
};
export class Grensevakt {
    readonly f: Figur;
    readonly vegger: Vegg[];
    private r: number;
    private naer = false;
    private sagt = -1e9;
    /** Sier noe til den som kommer. */
    si: (tekst: string, f: Figur) => void = () => {};
    constructor(til: T.Object3D) {
        const { x, z, a } = grensa(),
            // Skiltet står på høyre side av veien, og vakta på den andre. Begge ser mot den som kommer.
            ved = (d: number): [number, number] => [x - Math.cos(a) * d, z + Math.sin(a) * d],
            [sx, sz] = ved(6.2),
            [vx, vz] = ved(-4.6);
        this.r = a + Math.PI;
        const g = new T.Group();
        g.position.set(sx, bakke(sx, sz), sz);
        g.rotation.y = this.r;
        g.scale.setScalar(1.5);
        const ramme = new T.Mesh(mod2.skilt(), stoff());
        ramme.castShadow = ramme.receiveShadow = true;
        const maling = new T.MeshLambertMaterial({
            map: tekstbilde([
                ['Fjellet', 112, 92],
                [`Nivå ${FJELLET.fra}`, 210, 84],
            ]),
        });
        maling.onBeforeCompile = kobleDis;
        maling.customProgramCacheKey = () => 'taake-skilttekst';
        const flate = new T.Mesh(new T.PlaneGeometry(1.7, 0.85), maling);
        flate.position.set(0, 1.6, 0.22);
        g.add(ramme, flate);
        g.updateMatrixWorld(true);
        til.add(g);
        this.vegger = [{ x: sx, z: sz, hl: 1.6, hb: 0.25, r: this.r, y1: bakke(sx, sz) + 3.2 }];
        const f = (this.f = nyFigur({
            kjole: '#2f5dab',
            bukse: '#3a3f55',
            hud: '#a86c48',
            haar: '#2c2426',
            hode: 'skjegg',
            bygning: 'hogd',
            ansikt: 1,
        }));
        f.utstyr = vaktutstyr(FJELLET.fra);
        f.vakt = true;
        f.x = vx;
        f.z = vz;
        f.y = bakke(vx, vz);
        f.r = f.vilR = this.r;
        navngi(f, { navn: 'Vegard', rolle: 'Fjellvakt', langt: 21 });
    }
    steg(dt: number, jeg: { x: number; z: number }, naa: number, niva: number) {
        const { f } = this,
            d = Math.hypot(jeg.x - f.x, jeg.z - f.z),
            mot = Math.atan2(jeg.x - f.x, jeg.z - f.z);
        this.naer = d < 220;
        if (!this.naer) return;
        const ser = d < 14 && Math.abs(vinkel(this.r, mot)) < 2.2;
        f.vilR = ser ? mot : this.r;
        drei(f, dt, 4);
        if (!ser || d > 11 || naa - this.sagt < 40) return;
        this.sagt = naa;
        this.si(
            niva < FJELLET.fra - 5
                ? `Vent litt! Trollene her oppe er på nivå ${FJELLET.fra}. Du er på nivå ${niva}.`
                : 'Du ser klar ut. Lykke til på Fjellet!',
            f
        );
    }
    tegn(folk: Folk) {
        if (this.naer) folk.tegn(this.f);
    }
}

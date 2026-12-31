import * as T from 'three';
import type { Vegg } from '../regler/flater';
import * as ben from './benker';
import type { Sone } from './by';
import { benkild, type Ildsted } from './ild';
import { lagSkilt, type Skiltplass } from './skilt';
import type { Landsbyjobb } from './steder';
import { DISKER, DISKZ, HALLHOYDE, type Hallnavn } from './torgdeler';

/** Et punkt i verden, med den veien fronten vender. */
type Plass = { x: number; y: number; z: number; r: number };

/** Verkstedet som hører til hver hall, og hvor i hallen benken står. Som i `basetegning.ts`. */
const VERKSTED = {
    smed: { benk: 'smie', modell: ben.smie, skilt: 'smie', rolle: 'smed', dx: 0, dz: -1.7, b: 1.4 },
    pottemakeri: {
        benk: 'ovn',
        modell: ben.ovn,
        skilt: 'ovn',
        rolle: 'krukkemaker',
        dx: 2.2,
        dz: -1.1,
        b: 2,
    },
    snekkeri: {
        benk: 'arbeidsbenk',
        modell: ben.benk,
        skilt: 'arbeidsbenk',
        rolle: 'snekker',
        dx: 0,
        dz: -1.3,
        b: 1,
    },
} as const;

/** Flytter et punkt fra husets egne mål og ut i verden. */
const ut = (p: Plass, dx: number, dz: number): [number, number] => [
    p.x + dx * Math.cos(p.r) + dz * Math.sin(p.r),
    p.z - dx * Math.sin(p.r) + dz * Math.cos(p.r),
];

/** Det du kan bruke i Lyktestad: hvor du står, hvem som jobber der, og skiltet over. */
export class Tjenester {
    readonly soner: Sone[] = [];
    readonly folk: Landsbyjobb[] = [];
    readonly baal: Ildsted[] = [];
    private skilt: Skiltplass[] = [];
    private vegger: Vegg[];
    private sett: (m: T.Mesh) => void;
    private mat: T.Material;

    constructor(vegger: Vegg[], mat: T.Material, sett: (m: T.Mesh) => void) {
        this.vegger = vegger;
        this.mat = mat;
        this.sett = sett;
    }
    private modell(geo: T.BufferGeometry, x: number, y: number, z: number, r: number) {
        const m = new T.Mesh(geo, this.mat);
        m.position.set(x, y, z);
        m.rotation.y = r;
        m.castShadow = m.receiveShadow = true;
        this.sett(m);
    }
    private vegg(x: number, y: number, z: number, l: number, b: number, r: number, h: number) {
        this.vegger.push({ x, z, hl: l / 2, hb: b / 2, r, y0: y, y1: y + h });
    }
    private stolpe(id: Skiltplass['id'], p: Plass, side: 1 | -1) {
        this.skilt.push({ id, slag: 'stolpe', x: p.x, y: p.y, z: p.z, r: p.r, h: 3.5, side });
        this.vegg(p.x, p.y, p.z, 0.3, 0.3, p.r, 4.6);
    }
    /** En av de to markedshallene: tre selgere bak hver sin disk. */
    markedshall(p: Plass) {
        for (const { x } of DISKER) {
            const [sx, sz] = ut(p, x, DISKZ - 0.75);
            this.folk.push({
                slag: 'selge',
                rolle: 'marked',
                x: sx,
                z: sz,
                r: p.r,
            });
        }
        const [x, z] = ut(p, 0, 2.6),
            [kx, kz] = ut(p, 0, 5.6);
        this.soner.push({ slag: 'marked', x, z, r: 4 });
        this.skilt.push({
            id: 'marked',
            slag: 'tak',
            x: kx,
            y: p.y,
            z: kz,
            r: p.r,
            h: HALLHOYDE + 0.85,
        });
    }
    /** `dor` er midt i døråpningen til banken. */
    bank(dor: Plass) {
        const [x, z] = ut(dor, 0, 2.4),
            [px, pz] = ut(dor, -1.9, 1.6),
            [sx, sz] = ut(dor, 3.6, 1.4);
        this.soner.push({ slag: 'bank', x, z, r: 2.6 });
        this.folk.push({ slag: 'prate', rolle: 'bank', x: px, z: pz, r: dor.r });
        this.stolpe('bank', { x: sx, y: dor.y, z: sz, r: dor.r }, 1);
    }
    gryte(p: Plass) {
        this.modell(ben.gryte(), p.x, p.y, p.z, p.r);
        this.vegg(p.x, p.y, p.z, 1.6, 1.4, p.r, 1.2);
        this.baal.push(benkild('gryte', p.x, p.y, p.z, p.r));
        const [x, z] = ut(p, 0, 2.5),
            [kx, kz] = ut(p, 0, -1.7),
            [sx, sz] = ut(p, -2.8, 1.2);
        this.soner.push({ slag: 'benk', benk: 'gryte', x, z, r: 2.3 });
        this.folk.push({ slag: 'kokk', rolle: 'kokk', x: kx, z: kz, r: p.r });
        this.stolpe('gryte', { x: sx, y: p.y, z: sz, r: p.r }, 1);
    }
    /** `p` er midt på gulvet i hallen. */
    verksted(hall: Hallnavn, p: Plass) {
        const v = VERKSTED[hall as keyof typeof VERKSTED],
            [bx, bz] = ut(p, v.dx, v.dz),
            y = p.y + 0.12,
            [x, z] = ut(p, v.dx, v.dz + v.b / 2 + 1.35),
            [hx, hz] = ut(p, v.benk === 'smie' ? 1.75 : v.benk === 'ovn' ? -0.4 : 1.9, -0.1),
            [kx, kz] = ut(p, 0, 5);
        this.modell(v.modell(), bx, y, bz, p.r);
        this.vegg(
            bx,
            p.y,
            bz,
            v.benk === 'smie' ? 1.8 : 2.2,
            v.b,
            p.r,
            v.benk === 'arbeidsbenk' ? 1.1 : 2
        );
        if (v.benk !== 'arbeidsbenk') this.baal.push(benkild(v.benk, bx, y, bz, p.r));
        this.soner.push({ slag: 'benk', benk: v.benk, x, z, r: 2.1 });
        this.folk.push({
            slag: v.benk === 'smie' ? 'smed' : 'prate',
            rolle: v.rolle,
            x: hx,
            z: hz,
            r: v.benk === 'smie' ? p.r + Math.PI : p.r,
        });
        this.skilt.push({
            id: v.skilt,
            slag: 'tak',
            x: kx,
            y: p.y,
            z: kz,
            r: p.r,
            h: HALLHOYDE + 0.85,
        });
    }
    /** Skiltene over det du kan bruke, som én form. */
    skiltene(mat: T.Material) {
        const m = new T.Mesh(lagSkilt(this.skilt).g, mat);
        m.castShadow = true;
        return m;
    }
}

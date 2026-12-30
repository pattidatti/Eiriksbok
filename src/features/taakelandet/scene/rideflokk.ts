// Tegner ridedyrene og salene, ditt eget og de andres. Alle av samme slag tegnes i ett kall. Formene lages i en
// egen tråd, så ingenting hakker når en ny elev rir inn i bildet.

import * as T from 'three';
import type { Ganglag } from '../regler/ganglag';
import type { Ridedyrid } from '../regler/ridedyr';
import type { Trinn } from '../regler/ting';
import { egneFarger, helt, hvitfarge, stoff } from './bygg';
import { LEDDKODE } from './dyrekropp';
import { prove } from './forhaand';
import type { Modellhjelp } from './modellhjelp';
import { rideform, type Dyreform } from './ridedyrmodeller';
import { salform } from './salmodeller';
import { synes } from './syn';

/** Hvordan ett dyr står akkurat nå. */
export type Stilling = Ganglag & {
    /** Hodet til siden, og halen. */
    vri: number;
    hale: number;
};
const ridestoff = () => {
    const m = helt(stoff({}, 'fast', 0.3)),
        f = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
        f.call(m, s, r);
        s.vertexShader =
            LEDDKODE +
            s.vertexShader
                .replace(
                    '#include <beginnormal_vertex>',
                    '#include <beginnormal_vertex>\n objectNormal = sving(objectNormal, 0., position.z);'
                )
                .replace(
                    '#include <begin_vertex>',
                    '#include <begin_vertex>\n transformed = sving(transformed, 1., position.z);'
                );
    };
    m.customProgramCacheKey = () => 'taake-ride1';
    return m;
};
/** Skyggen går i takt med beina. */
const rideskygge = () => {
    const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    m.onBeforeCompile = (s) => {
        s.vertexShader =
            LEDDKODE +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\n transformed = sving(transformed, 1., position.z);'
            );
    };
    m.customProgramCacheKey = () => 'taake-rideskygge';
    return m;
};
/** Programmene de trenger, så de kan lages før det første dyret kommer. */
export const rideprover = () => [prove(ridestoff(), true, rideskygge())];
/** Formene som er kommet fra den andre tråden. */
const klare = new Map<string, T.BufferGeometry>();
export const leggInnRide = (navn: string, g: T.BufferGeometry) => klare.set(navn, g);
export const ridenavn = (id: Dyreform, sal: Trinn | null, fin: number) =>
    `ride:${id}:${sal ?? 'dyr'}:${fin}`;
export const lagRide = (id: Dyreform, sal: Trinn | null, fin: number) =>
    // Bukkene lar ingen sale dem.
    sal === null ? rideform(id, fin) : salform(id as Ridedyrid, sal, fin);

const M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(0, 0, 0, 'YXZ'),
    P = new T.Vector3(),
    S = new T.Vector3(),
    /** Så mange av samme slag kan synes samtidig. */
    MAKS = 14;
class En {
    readonly m: T.InstancedMesh;
    private bein: T.InstancedBufferAttribute;
    private knaer: T.InstancedBufferAttribute;
    private liv: T.InstancedBufferAttribute;
    constructor(g: T.BufferGeometry, mat: T.Material, skygge: T.Material | null) {
        const ny = (navn: string) => {
            const a = new T.InstancedBufferAttribute(new Float32Array(MAKS * 4), 4);
            a.setUsage(T.DynamicDrawUsage);
            g.setAttribute(navn, a);
            return a;
        };
        this.bein = ny('bein');
        this.knaer = ny('knaer');
        this.liv = ny('liv');
        this.m = hvitfarge(new T.InstancedMesh(g, mat, MAKS));
        this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);
        this.m.frustumCulled = false;
        this.m.castShadow = this.m.receiveShadow = !!skygge;
        if (skygge) this.m.customDepthMaterial = skygge;
        this.m.count = 0;
    }
    legg(st: Stilling, farge: T.Color | null) {
        const i = this.m.count;
        if (i >= MAKS) return;
        this.m.setMatrixAt(i, M);
        this.bein.setXYZW(i, ...st.bein);
        this.knaer.setXYZW(i, ...st.kne);
        this.liv.setXYZW(i, st.nikk, st.vri, st.hale, st.boy);
        if (farge) farge.toArray(egneFarger(this.m), i * 3);
        this.m.count++;
    }
    ferdig() {
        const m = this.m;
        m.visible = m.count > 0;
        if (!m.visible) return;
        for (const a of [m.instanceMatrix, this.bein, this.knaer, this.liv]) a.needsUpdate = true;
        if (m.instanceColor!.itemSize === 3) m.instanceColor!.needsUpdate = true;
    }
}
export class Rideflokk {
    private til: T.Object3D;
    private hjelp: Modellhjelp | null;
    private fin: number;
    private alle = new Map<string, En>();
    private mat = ridestoff();
    private skygge: T.Material | null;
    /** I boka tegnes dyret samme hvor kameraet i spillet ser. */
    private alltid: boolean;
    constructor(
        til: T.Object3D,
        hjelp: Modellhjelp | null,
        fin: number,
        skygge: boolean,
        alltid = false
    ) {
        this.til = til;
        this.alltid = alltid;
        this.hjelp = hjelp;
        this.fin = fin;
        this.skygge = skygge ? rideskygge() : null;
    }
    private hent(id: Dyreform, sal: Trinn | null) {
        const navn = ridenavn(id, sal, this.fin);
        let e = this.alle.get(navn);
        if (e) return e;
        let g = klare.get(navn);
        if (!g) {
            if (this.hjelp?.ride(id, sal, this.fin)) return null;
            g = lagRide(id, sal, this.fin);
        }
        klare.delete(navn);
        this.alle.set(navn, (e = new En(g, this.mat, this.skygge)));
        this.til.add(e.m);
        return e;
    }
    /** Lager formene på forhånd, så dyret er klart når du plystrer. Svarer om de er her. */
    varm(id: Dyreform, sal: Trinn | null) {
        const a = this.hent(id, null),
            b = sal === null || this.hent(id, sal);
        return !!a && !!b;
    }
    tom() {
        for (const e of this.alle.values()) e.m.count = 0;
    }
    /** `sal` er null når dyret er vilt. `krenk` er hvor mye det legger seg i svingen. */
    legg(
        id: Dyreform,
        sal: Trinn | null,
        p: { x: number; y: number; z: number; r: number; s: number },
        st: Stilling,
        farge: T.Color | null,
        krenk = 0
    ) {
        if (!this.alltid && !synes(p.x, p.y + p.s, p.z, 2.6 * p.s, this.skygge ? 3 : 0)) return;
        const dyr = this.hent(id, null),
            t = sal === null ? null : this.hent(id, sal);
        if (!dyr) return;
        M.compose(
            P.set(p.x, p.y + st.loft * p.s, p.z),
            Q.setFromEuler(E.set(st.vipp, p.r, krenk)),
            S.setScalar(p.s)
        );
        dyr.legg(st, null);
        t?.legg(st, farge);
    }
    ferdig() {
        for (const e of this.alle.values()) e.ferdig();
    }
    dispose() {
        for (const e of this.alle.values()) {
            this.til.remove(e.m);
            e.m.geometry.dispose();
            e.m.dispose();
        }
        this.alle.clear();
        this.mat.dispose();
        this.skygge?.dispose();
    }
}

// Mange modeller på faste plasser, tegnet billig: alt ligger ferdig i én grov form som også kaster
// skyggen, og bare det som er nær og foran kameraet får den fine modellen i tillegg.

import * as T from 'three';
import { kvalitet, type Bygg } from './bygg';
import { K } from './hus';
import { S as STIL, stilfarge } from './stil';

export type Plass = {
    m: string;
    x: number;
    y: number;
    z: number;
    r?: number;
    s?: number;
    /** Fargen på delene som kan farges. */
    c?: string;
};
type Lag = () => T.BufferGeometry;
type Slag = {
    lag: Lag;
    fin: T.InstancedMesh | null;
    n: number;
    /** 16 tall per plass, midten og hvor langt unna den fine vises. */
    mat: Float32Array;
    farge: Float32Array;
    midt: Float32Array;
    grense: number;
    radius: number;
};
const M = new T.Matrix4(),
    Q = new T.Quaternion(),
    P = new T.Vector3(),
    S = new T.Vector3(),
    OPP = new T.Vector3(0, 1, 0),
    F = new T.Color(),
    HVIT = '#ffffff';
/**
 * Tar bort trekanter ingen ser: det som ligger inni husveggene, og undersiden av det grove.
 * Veggene står i `userData.vegger` som [halv x, y0, y1, halv z].
 */
const rens = (g: T.BufferGeometry, fin: boolean) => {
    const vegger = (g.userData.vegger ?? []) as [number, number, number, number][],
        p = g.attributes.position.array,
        ns = g.attributes.normal.array,
        ta: number[] = [];
    for (let i = 0; i < p.length; i += 9) {
        let bort = !fin && ns[i + 1] < -0.9 && ns[i + 4] < -0.9;
        for (const [hx, y0, y1, hz] of vegger) {
            if (bort) break;
            bort = true;
            for (let k = 0; k < 9 && bort; k += 3)
                bort =
                    Math.abs(p[i + k]) < hx - 0.002 &&
                    Math.abs(p[i + k + 2]) < hz - 0.002 &&
                    p[i + k + 1] > y0 &&
                    p[i + k + 1] < y1;
        }
        if (!bort) ta.push(i / 3);
    }
    if (ta.length * 9 === p.length) return g;
    const ut = new T.BufferGeometry();
    for (const [navn, n] of [
        ['position', 3],
        ['normal', 3],
        ['color', 3],
        ['tint', 1],
        ['emne', 3],
    ] as [string, number][]) {
        if (!g.attributes[navn]) continue;
        const fra = g.attributes[navn].array,
            til = new Float32Array(ta.length * 3 * n);
        ta.forEach((v, i) => til.set(fra.subarray(v * n, (v + 3) * n) as Float32Array, i * 3 * n));
        ut.setAttribute(navn, new T.BufferAttribute(til, n));
    }
    g.dispose();
    return ut;
};
/** De fine og grove formene, én gang per modell. Deles av byen og landsbyene. */
const ferdige = new Map<string, T.BufferGeometry>(),
    efoyen = new Map<string, typeof K.efoy>();
const form = (navn: string, lag: Lag, fin: boolean) => {
    const k = navn + (fin ? '+' : '-');
    let g = ferdige.get(k);
    if (!g) {
        K.fin = fin;
        K.efoy = [];
        g = lag();
        K.fin = true;
        efoyen.set(navn, K.efoy);
        g = rens(g, fin);
        ferdige.set(k, g);
    }
    return g;
};
export const glemFormer = () => {
    for (const g of ferdige.values()) g.dispose();
    ferdige.clear();
};
export const trekanter = () =>
    Object.fromEntries([...ferdige].map(([k, g]) => [k, g.attributes.position.count / 3]));

export class Klynge {
    /** Hvor langt unna de fine formene vises, i forhold til vanlig. Lavere på svake maskiner. */
    static skarphet = 1;
    readonly grov: T.Mesh[] = [];
    /** Der klatreplantene vokser. `s` er høyden på dem. */
    readonly efoy: Plass[] = [];
    private slag: Slag[] = [];
    private til: T.Object3D;
    private stoffet: T.Material;
    private navn: string[] = [];

    /**
     * `krymp` gjør den grove litt mindre, så den ligger gjemt inni den fine. `kaker` deler det grove
     * i kakestykker rundt midten, så det du har bak deg ikke tegnes.
     */
    constructor(
        til: T.Object3D,
        mat: T.Material,
        modeller: Record<string, Lag>,
        plasser: Plass[],
        krymp = 0.975,
        kaker = 1
    ) {
        this.til = til;
        this.stoffet = mat;
        const etter = new Map<string, Plass[]>();
        const antall = new Array<number>(kaker).fill(0),
            kake = (p: Plass) =>
                Math.floor(((Math.atan2(p.x, p.z) / (Math.PI * 2) + 1) % 1) * kaker) % kaker;
        for (const p of plasser) {
            const l = etter.get(p.m);
            if (l) l.push(p);
            else etter.set(p.m, [p]);
            antall[kake(p)] += form(p.m, modeller[p.m], false).attributes.position.count;
        }
        const ut = antall.map((n) => ({
            pos: new Float32Array(n * 3),
            nor: new Float32Array(n * 3),
            far: new Float32Array(n * 3),
            tin: new Float32Array(n),
            emn: new Float32Array(STIL.v ? n * 3 : 0),
            o: 0,
        }));
        for (const [navn, l] of etter) {
            const g = form(navn, modeller[navn], false),
                n = g.attributes.position.count,
                gp = g.attributes.position.array,
                gn = g.attributes.normal.array,
                gc = g.attributes.color.array,
                gt = g.attributes.tint.array,
                ge = g.attributes.emne?.array;
            g.computeBoundingBox();
            g.computeBoundingSphere();
            const bs = g.boundingSphere!,
                kule = bs.radius,
                sl: Slag = {
                    lag: modeller[navn],
                    fin: null,
                    n: l.length,
                    mat: new Float32Array(l.length * 16),
                    farge: new Float32Array(l.length * 3),
                    midt: new Float32Array(l.length * 3),
                    // Svake maskiner får aldri de store byggene fine: de koster mest og er like fine grove.
                    grense: kvalitet.hoy || kule < 9 ? 15 + kule * 3.6 : 0,
                    radius: kule,
                };
            l.forEach((p, i) => {
                const { pos, nor, far, tin, emn } = ut[kake(p)];
                let { o } = ut[kake(p)];
                const s = p.s ?? 1,
                    r = p.r ?? 0;
                M.compose(P.set(p.x, p.y, p.z), Q.setFromAxisAngle(OPP, r), S.setScalar(s));
                M.toArray(sl.mat, i * 16);
                F.set(p.c ?? HVIT).toArray(sl.farge, i * 3);
                P.copy(bs.center)
                    .applyMatrix4(M)
                    .toArray(sl.midt, i * 3);
                if (STIL.v) F.set(stilfarge(p.c ?? HVIT));
                const co = Math.cos(r) * s * krymp,
                    si = Math.sin(r) * s * krymp,
                    sy = s * (krymp * 0.4 + 0.6);
                for (let v = 0; v < n; v++, o++) {
                    const a = v * 3,
                        b = o * 3,
                        x = gp[a],
                        z = gp[a + 2],
                        nx = gn[a],
                        nz = gn[a + 2];
                    pos[b] = p.x + x * co + z * si;
                    pos[b + 1] = p.y + gp[a + 1] * sy;
                    pos[b + 2] = p.z - x * si + z * co;
                    const c = Math.cos(r),
                        d = Math.sin(r);
                    nor[b] = nx * c + nz * d;
                    nor[b + 1] = gn[a + 1];
                    nor[b + 2] = nz * c - nx * d;
                    const t = gt[v] > 0 ? 1 : 0;
                    far[b] = gc[a] * (t ? F.r : 1);
                    far[b + 1] = gc[a + 1] * (t ? F.g : 1);
                    far[b + 2] = gc[a + 2] * (t ? F.b : 1);
                    tin[o] = Math.min(0, gt[v]);
                    if (ge) for (let k = 0; k < 3; k++) emn[b + k] = ge[a + k];
                }
                ut[kake(p)].o = o;
            });
            for (const p of l)
                for (const [x, z, ry, h] of efoyen.get(navn) ?? []) {
                    const r = p.r ?? 0,
                        k = p.s ?? 1;
                    this.efoy.push({
                        m: 'efoy',
                        x: p.x + (Math.cos(r) * x + Math.sin(r) * z) * k,
                        y: p.y,
                        z: p.z + (-Math.sin(r) * x + Math.cos(r) * z) * k,
                        r: r + ry,
                        s: (k * h) / 3,
                    });
                }
            this.slag.push(sl);
            this.navn.push(navn);
        }
        for (const { pos, nor, far, tin, emn } of ut) {
            if (!tin.length) continue;
            const g = new T.BufferGeometry();
            g.setAttribute('position', new T.BufferAttribute(pos, 3));
            g.setAttribute('normal', new T.BufferAttribute(nor, 3));
            g.setAttribute('color', new T.BufferAttribute(far, 3));
            g.setAttribute('tint', new T.BufferAttribute(tin, 1));
            if (STIL.v) g.setAttribute('emne', new T.BufferAttribute(emn, 3));
            const m = new T.Mesh(g, mat);
            m.castShadow = m.receiveShadow = true;
            this.grov.push(m);
            til.add(m);
        }
    }
    /** Velger hvilke som skal være fine akkurat nå. Bygger høyst én ny fin form per bilde. */
    velg(kam: T.Camera) {
        const e = kam.matrixWorld.elements,
            kx = e[12],
            ky = e[13],
            kz = e[14],
            fx = -e[8],
            fy = -e[9],
            fz = -e[10];
        let bygd = false;
        for (let k = 0; k < this.slag.length; k++) {
            const s = this.slag[k],
                g2 = (s.grense * Klynge.skarphet) ** 2;
            let n = 0;
            for (let i = 0; i < s.n; i++) {
                const x = s.midt[i * 3] - kx,
                    y = s.midt[i * 3 + 1] - ky,
                    z = s.midt[i * 3 + 2] - kz;
                if (x * x + y * y + z * z > g2 || x * fx + y * fy + z * fz < -s.radius * 1.2)
                    continue;
                if (!s.fin) {
                    if (bygd) break;
                    bygd = true;
                    s.fin = new T.InstancedMesh(form(this.navn[k], s.lag, true), this.stoffet, s.n);
                    s.fin.instanceMatrix.setUsage(T.DynamicDrawUsage);
                    s.fin.setColorAt(0, F.set(HVIT));
                    s.fin.receiveShadow = true;
                    s.fin.frustumCulled = false;
                    this.til.add(s.fin);
                }
                (s.fin.instanceMatrix.array as Float32Array).set(
                    s.mat.subarray(i * 16, i * 16 + 16),
                    n * 16
                );
                (s.fin.instanceColor!.array as Float32Array).set(
                    s.farge.subarray(i * 3, i * 3 + 3),
                    n * 3
                );
                n++;
            }
            if (!s.fin) continue;
            s.fin.visible = n > 0;
            if (!n) continue;
            s.fin.count = n;
            s.fin.instanceMatrix.needsUpdate = true;
            s.fin.instanceColor!.needsUpdate = true;
        }
    }
    dispose() {
        for (const m of this.grov) {
            m.removeFromParent();
            m.geometry.dispose();
        }
        for (const s of this.slag) {
            s.fin?.removeFromParent();
            s.fin?.dispose();
        }
    }
}
/** Gjør en modell av et byggesett om til en som kan brukes i en klynge. */
export const somForm =
    (lag: () => Bygg, skygge = 0.2) =>
    () =>
        lag().geo(skygge);

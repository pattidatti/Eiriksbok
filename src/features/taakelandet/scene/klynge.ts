// Mange modeller på faste plasser, tegnet billig: alt ligger ferdig i én grov form som også kaster
// skyggen, og bare det som er nær og foran kameraet får den fine modellen i tillegg.

import * as T from 'three';
import { kvalitet, type Bygg } from './bygg';
import { delteHjorner } from './hjorner';
import { K } from './hus';
import { stilfarge } from './stil';
import { SKIFTTID, medSkift, skiftklokke } from './skift';
import { synes, type MedAvstand } from './syn';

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
    /** Er den fine formen framme på hver plass, og når kom eller gikk den? */
    framme: Uint8Array;
    siden: Float32Array;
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
        // En duk du kan stå under, har `userData.under`.
        let bort = !fin && !g.userData.under && ns[i + 1] < -0.9 && ns[i + 4] < -0.9;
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
/** Lager en form på forhånd, så den ligger klar når landsbyen kommer til syne. */
export const forberedForm = (navn: string, lag: Lag, fin: boolean) => void form(navn, lag, fin);
export const glemFormer = () => {
    for (const g of ferdige.values()) g.dispose();
    ferdige.clear();
};
export const trekanter = () =>
    Object.fromEntries([...ferdige].map(([k, g]) => [k, g.attributes.position.count / 3]));

/** Trekanter med alle sider kortere enn dette (meter) er under to piksler så langt unna. */
const SMAATT: [side: number, fra: number][] = [
    [0.26, 85],
    [0.5, 150],
    [0.95, 235],
];
type Rader = Record<'pos' | 'nor' | 'far' | 'tin' | 'emn', Float32Array>;
/** Legger de store trekantene først, så de små kan hoppes over langveisfra. */
const storstForst = (u: Rader) => {
    const n = u.tin.length / 3,
        slag = new Uint8Array(n),
        antall = new Array<number>(SMAATT.length + 1).fill(0),
        p = u.pos;
    for (let i = 0; i < n; i++) {
        const o = i * 9;
        let m = 0;
        for (const [a, b] of [
            [0, 3],
            [3, 6],
            [6, 0],
        ])
            m = Math.max(
                m,
                (p[o + a] - p[o + b]) ** 2 +
                    (p[o + a + 1] - p[o + b + 1]) ** 2 +
                    (p[o + a + 2] - p[o + b + 2]) ** 2
            );
        let k = 0;
        while (k < SMAATT.length && m > SMAATT[k][0] ** 2) k++;
        antall[(slag[i] = k)]++;
    }
    const ut: Rader = {
            pos: new Float32Array(n * 9),
            nor: new Float32Array(n * 9),
            far: new Float32Array(n * 9),
            tin: new Float32Array(n * 3),
            emn: new Float32Array(n * 9),
        },
        trinn: number[] = [];
    let o = 0;
    for (let k = SMAATT.length; k >= 0; k--) {
        for (let i = 0; i < n; i++) {
            if (slag[i] !== k) continue;
            for (const l of ['pos', 'nor', 'far', 'emn'] as const)
                ut[l].set(u[l].subarray(i * 9, i * 9 + 9), o * 9);
            ut.tin.set(u.tin.subarray(i * 3, i * 3 + 3), o * 3);
            o++;
        }
        trinn[k] = o * 3;
    }
    return { ...ut, trinn };
};
export class Klynge {
    /** Hvor langt unna de fine formene vises, i forhold til vanlig. Lavere på svake maskiner. */
    static skarphet = 1;
    readonly grov: T.Mesh[] = [];
    /** Hvor mange hjørner av hver grov form som trengs, etter hvor langt unna den er. */
    private trinn: number[][] = [];
    /** Der klatreplantene vokser. `s` er høyden på dem. */
    readonly efoy: Plass[] = [];
    private slag: Slag[] = [];
    private til: T.Object3D;
    private stoffet: T.Material;
    private navn: string[] = [];
    private sist = -9;

    /**
     * `krymp` gjør den grove litt mindre, så den ligger gjemt inni den fine. `kaker` deler det grove
     * i kakestykker rundt midten, så det du har bak deg ikke tegnes. Med `ring` deles det som er
     * innenfor den radien for seg, i halvparten så mange stykker.
     */
    constructor(
        til: T.Object3D,
        mat: T.Material,
        modeller: Record<string, Lag>,
        plasser: Plass[],
        krymp = 0.975,
        kaker = 1,
        ring = 0
    ) {
        this.til = til;
        this.stoffet = mat = medSkift(mat);
        const etter = new Map<string, Plass[]>();
        const inne = ring ? Math.ceil(kaker / 2) : 0,
            antall = new Array<number>(kaker + inne).fill(0),
            kake = (p: Plass) => {
                const midt = Math.hypot(p.x, p.z) < ring,
                    n = midt ? inne : kaker,
                    v = (Math.atan2(p.x, p.z) / (Math.PI * 2) + 1) % 1;
                return (Math.floor(v * n) % n) + (midt ? kaker : 0);
            };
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
            emn: new Float32Array(n * 3),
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
                    framme: new Uint8Array(l.length),
                    siden: new Float32Array(l.length),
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
                F.set(stilfarge(p.c ?? HVIT));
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
        for (const u of ut) {
            if (!u.tin.length) continue;
            const { pos, nor, far, tin, emn, trinn } = storstForst(u),
                loes = new T.BufferGeometry();
            loes.setAttribute('position', new T.BufferAttribute(pos, 3));
            loes.setAttribute('normal', new T.BufferAttribute(nor, 3));
            loes.setAttribute('color', new T.BufferAttribute(far, 3));
            loes.setAttribute('tint', new T.BufferAttribute(tin, 1));
            loes.setAttribute('emne', new T.BufferAttribute(emn, 3));
            // Trekantene står som før, så trinnene nedenfor teller det samme.
            const g = delteHjorner(loes);
            const m = new T.Mesh(g, mat);
            m.castShadow = m.receiveShadow = true;
            // Skyggen trenger bare de store formene. Lister og vinduer gir ingen skygge du legger merke til.
            const stort = trinn[kvalitet.hoy ? 1 : 3];
            let vist = 0;
            m.onBeforeShadow = () => {
                vist = g.drawRange.count;
                g.setDrawRange(0, stort);
            };
            m.onAfterShadow = () => g.setDrawRange(0, vist);
            g.computeBoundingSphere();
            this.trinn.push(trinn);
            this.grov.push(m);
            til.add(m);
        }
    }
    /** Velger hvilke som skal være fine akkurat nå. Bygger høyst én ny fin form per bilde. */
    velg(kam: T.Camera) {
        const e = kam.matrixWorld.elements,
            kx = e[12],
            ky = e[13],
            kz = e[14];
        let bygd = false;
        const tid = skiftklokke.value,
            // Første gang, og når du er flyttet langt, skal alt være på plass med en gang.
            straks = skiftklokke.straks || tid - this.sist > 1;
        this.sist = tid;
        this.grov.forEach((m, i) => {
            const { center, radius } = m.geometry.boundingSphere!,
                d = Math.hypot(center.x - kx, center.y - ky, center.z - kz) - radius;
            (m as MedAvstand).naerest = Math.max(0, d);
            let k = 0;
            while (k < SMAATT.length && d > SMAATT[k][1] * Klynge.skarphet) k++;
            const n = this.trinn[i][k];
            if (m.geometry.drawRange.count !== n) m.geometry.setDrawRange(0, n);
        });
        for (let k = 0; k < this.slag.length; k++) {
            const s = this.slag[k],
                g2 = (s.grense * Klynge.skarphet) ** 2;
            let n = 0;
            for (let i = 0; i < s.n; i++) {
                const x = s.midt[i * 3] - kx,
                    y = s.midt[i * 3 + 1] - ky,
                    z = s.midt[i * 3 + 2] - kz,
                    naer = x * x + y * y + z * z < g2 * (s.framme[i] ? 1.1 : 1);
                if (!naer && !s.framme[i] && tid - s.siden[i] > SKIFTTID) continue;
                if (!synes(s.midt[i * 3], s.midt[i * 3 + 1], s.midt[i * 3 + 2], s.radius)) {
                    // Ute av bildet er det ingen som ser byttet.
                    s.framme[i] = +naer;
                    s.siden[i] = 0;
                    continue;
                }
                if (!s.fin) {
                    if (bygd) break;
                    bygd = true;
                    s.fin = new T.InstancedMesh(
                        delteHjorner(form(this.navn[k], s.lag, true)),
                        this.stoffet,
                        s.n
                    );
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
                // Den grove ligger alltid der, så den fine kan gli inn og ut oppå den.
                if (+naer !== s.framme[i]) {
                    s.framme[i] = +naer;
                    s.siden[i] = straks ? 0 : tid;
                }
                const siden = s.siden[i];
                if (!naer && (!siden || tid - siden > SKIFTTID)) continue;
                (s.fin.instanceMatrix.array as Float32Array)[n * 16 + 3] =
                    tid - siden > SKIFTTID ? 0 : naer ? siden : -siden;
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

// Det kameraet ser akkurat nå. Ting som er utenfor bildet, bak bymuren eller mindre enn en flekk,
// velges bort før de sendes til skjermkortet. Da får svake maskiner tid til det du faktisk ser.

import * as T from 'three';

const PV = new T.Matrix4(),
    FLATER = new T.Frustum();
export const syn = {
    /** Før det første bildet er tegnet, vet vi ingenting, og da er alt med. */
    paa: false,
    x: 0,
    y: 0,
    z: 0,
    /** Ting med mindre radius enn dette per meter unna er bare noen få piksler. */
    minst: 0.0025,
    /** Bymuren: radien rundt torget, høyden på kronen, og retningen til portene. */
    mur: null as { r: number; topp: number; porter: number[] } | null,
    /** Ute i det fri. Inne i en hule er det ingen bymur. */
    ute: true,
    /**
     * Hvor langt skyggen av en ting rekker, per meter radius. Brukes på Høy og Ultra: et tre som er bak deg,
     * kan ha skyggen sin i bildet. Null ellers.
     */
    skygge: new T.Vector3(),
};
let nr = 0;
const for_ = { x: 1e9, y: 0, z: 0, q: new T.Quaternion(), fov: 0, side: 0 },
    HER = new T.Quaternion();
/** Kalles én gang per bilde, før noe legges ut. */
export const settSyn = (kam: T.PerspectiveCamera, ute: boolean) => {
    kam.updateMatrixWorld();
    FLATER.setFromProjectionMatrix(
        PV.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse)
    );
    const e = kam.matrixWorld.elements;
    syn.x = e[12];
    syn.y = e[13];
    syn.z = e[14];
    syn.ute = ute;
    syn.paa = true;
    HER.setFromRotationMatrix(kam.matrixWorld);
    if (
        Math.hypot(syn.x - for_.x, syn.y - for_.y, syn.z - for_.z) > 0.3 ||
        Math.abs(HER.dot(for_.q)) < 0.99995 ||
        kam.fov !== for_.fov ||
        kam.aspect !== for_.side
    ) {
        for_.x = syn.x;
        for_.y = syn.y;
        for_.z = syn.z;
        for_.q.copy(HER);
        for_.fov = kam.fov;
        for_.side = kam.aspect;
        nr++;
    }
};
/** Står tingen bak bymuren, sett herfra? Gjennom portene ser du ut og inn. */
const bakMuren = (x: number, y: number, z: number, r: number) => {
    const m = syn.mur!,
        c = syn.x * syn.x + syn.z * syn.z,
        inne = c < (m.r - 1.5) ** 2,
        l = Math.hypot(x, z);
    if (inne ? l - r < m.r + 1 : c < (m.r + 1.5) ** 2 || l + r > m.r - 1.5) return false;
    // Der strålen fra øyet til tingen krysser muren.
    const dx = x - syn.x,
        dz = z - syn.z,
        a = dx * dx + dz * dz,
        b = syn.x * dx + syn.z * dz,
        d = b * b - a * (c - m.r * m.r);
    if (d <= 0) return false;
    const u = (-b + (inne ? 1 : -1) * Math.sqrt(d)) / a,
        // Muren har tykkelse og tinder, og tingen har bredde. Ved portene er det glipper i muren.
        topp = syn.y + (y + r - syn.y) * u;
    if (topp > m.topp) return false;
    const v = Math.atan2(syn.x + dx * u, syn.z + dz * u),
        aapning = (9.5 + r) / m.r;
    return m.porter.every((p) => Math.abs(Math.atan2(Math.sin(v - p), Math.cos(v - p))) > aapning);
};
/** Kan noe med radius `r` rundt punktet synes? `luft` er ekstra plass rundt, til skygger. */
export const synes = (x: number, y: number, z: number, r: number, luft = 0) => {
    if (!syn.paa) return true;
    const dx = x - syn.x,
        dy = y - syn.y,
        dz = z - syn.z,
        d2 = dx * dx + dy * dy + dz * dz;
    if (r * r < syn.minst * syn.minst * d2) return false;
    const ut = -(r + luft + 0.4 + Math.sqrt(d2) * 0.02),
        s = syn.skygge;
    // Den siste flata er helt inntil kameraet, og den nest siste er uendelig langt unna.
    for (let i = 0; i < 4; i++) {
        const { normal: n, constant: c } = FLATER.planes[i],
            v = n.x * x + n.y * y + n.z * z + c;
        if (v < ut && !(luft && s.y && v + (n.x * s.x + n.y * s.y + n.z * s.z) * r > ut))
            return false;
    }
    return !(syn.ute && syn.mur && bakMuren(x, y, z, r));
};

const MIDT = new T.Vector3();
/** Ting i trekroner sorteres i så mange ringer utover, hver så mange meter bred. */
const RINGER = 48,
    BREDDE = 2.5,
    ringtall = new Uint16Array(RINGER + 1);
let ringnr = new Uint8Array(256),
    sortert = new Float32Array(256 * 16);
/** Hvor langt unna den nærmeste i samlingen er. Tegneren tar de nærmeste først. */
export type MedAvstand = T.Object3D & { naerest?: number };
/**
 * Bladklynger dekker hverandre mange lag på lag. Tegnes de nærmeste først, slipper skjermkortet å regne ut
 * alle dem som er skjult bak.
 */
const naermestFoerst = (m: T.InstancedMesh, n: number) => {
    const p = m.instanceMatrix.array as Float32Array;
    let naer = 1e9;
    if (ringnr.length < n) {
        ringnr = new Uint8Array(n * 2);
        sortert = new Float32Array(n * 32);
    }
    ringtall.fill(0);
    for (let i = 0; i < n; i++) {
        const d = Math.hypot(p[i * 16 + 12] - syn.x, p[i * 16 + 14] - syn.z),
            r = Math.min(RINGER - 1, Math.floor(d / BREDDE));
        naer = Math.min(naer, d);
        ringnr[i] = r;
        ringtall[r + 1]++;
    }
    (m as MedAvstand).naerest = naer;
    for (let r = 0; r < RINGER; r++) ringtall[r + 1] += ringtall[r];
    for (let i = 0; i < n; i++) {
        const b = ringtall[ringnr[i]]++ * 16,
            a = i * 16;
        for (let k = 0; k < 16; k++) sortert[b + k] = p[a + k];
    }
    p.set(n * 16 === sortert.length ? sortert : sortert.subarray(0, n * 16));
};
type Tegneting = {
    groupOrder: number;
    renderOrder: number;
    z: number;
    id: number;
    object: T.Object3D;
    material: { id: number; userData?: { lag?: number } };
};
/**
 * Som i three, men av bladklynger på samme trinn kommer de nærmeste først. Stoff med `lag` tegnes samlet, lag
 * for lag: å bytte program for hver bit av bakken koster prosessoren mye mer enn rekkefølgen sparer.
 */
export const rekkefolge = (a: Tegneting, b: Tegneting) =>
    a.groupOrder - b.groupOrder ||
    a.renderOrder - b.renderOrder ||
    (a.material.userData?.lag ?? 0) - (b.material.userData?.lag ?? 0) ||
    ((a.object as MedAvstand).naerest ?? 0) - ((b.object as MedAvstand).naerest ?? 0) ||
    a.material.id - b.material.id ||
    a.z - b.z ||
    a.id - b.id;
/**
 * Mange faste ting i ett tegnekall. Alle plassene ligger her, og bare de som kan synes, legges i
 * skjermkortet. Det regnes ut på nytt når kameraet har flyttet eller snudd seg.
 */
/** Ting som ligger samlet, for eksempel stråene i ei rute: kula rundt dem, og hvor i lista de er. */
export type Gruppe = { kule: T.Sphere; fra: number; n: number };
export class Sil {
    private static alle = new Set<Sil>();
    private m: T.InstancedMesh;
    private n = 0;
    private plass = new Float32Array(0);
    private farge: Float32Array | null = null;
    private sett = -1;
    private fra2 = 0;
    private til2 = Infinity;
    private luft: number;
    private lov: boolean;
    private grupper: Gruppe[] | null = null;
    /** Hvilke grupper som er med nå. Er det de samme som sist, er det ingenting å gjøre. */
    private med = '';
    /** `langt` er hvor langt unna tingene i det hele tatt vises. */
    constructor(m: T.InstancedMesh, langt = Infinity) {
        this.m = m;
        this.luft = m.castShadow ? 5 : 0;
        this.lov = !!(m.material as T.Material).userData.lov;
        // Gress og blomster krympes helt bort av materialet både langt unna og tett på.
        const d = (m.material as unknown as { defines?: Record<string, string> }).defines;
        this.til2 = Math.min(langt, Number.parseFloat(d?.GRESSUT ?? 'Infinity')) ** 2;
        if (d?.GRESSINN) this.fra2 = (Number.parseFloat(d.GRESSINN) * 0.62) ** 2;
        if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
        Sil.alle.add(this);
        m.addEventListener('dispose', () => Sil.alle.delete(this));
    }
    /** Tar vare på alt som er lagt ut nå. */
    husk(grupper?: Gruppe[]) {
        this.grupper = grupper ?? null;
        this.med = '?';
        const m = this.m,
            n = (this.n = m.count);
        if (this.plass.length < n * 16) this.plass = new Float32Array(n * 16);
        this.plass.set((m.instanceMatrix.array as Float32Array).subarray(0, n * 16));
        if (m.instanceColor?.itemSize === 3) {
            if (!this.farge || this.farge.length < n * 3) this.farge = new Float32Array(n * 3);
            this.farge.set((m.instanceColor.array as Float32Array).subarray(0, n * 3));
        }
        this.sett = -1;
    }
    private velg() {
        if (this.sett === nr) return;
        this.sett = nr;
        if (this.grupper) return this.velgGrupper(this.grupper);
        const { m, plass: p, farge: f, fra2, til2, luft } = this,
            ut = m.instanceMatrix.array as Float32Array,
            // Fire tall per ting er bare hvitt. Da er det ingenting å flytte på.
            c3 = m.instanceColor?.itemSize === 3 ? m.instanceColor : null,
            utf = c3?.array as Float32Array | undefined,
            { center: c, radius } = m.geometry.boundingSphere!;
        let o = 0;
        for (let i = 0; i < this.n; i++) {
            const a = i * 16;
            if (fra2 || til2 < 1e9) {
                const d2 = (p[a + 12] - syn.x) ** 2 + (p[a + 14] - syn.z) ** 2;
                if (d2 < fra2 || d2 > til2) continue;
            }
            const s = Math.sqrt(
                Math.max(
                    p[a] ** 2 + p[a + 1] ** 2 + p[a + 2] ** 2,
                    p[a + 4] ** 2 + p[a + 5] ** 2 + p[a + 6] ** 2,
                    p[a + 8] ** 2 + p[a + 9] ** 2 + p[a + 10] ** 2
                )
            );
            MIDT.set(
                p[a] * c.x + p[a + 4] * c.y + p[a + 8] * c.z + p[a + 12],
                p[a + 1] * c.x + p[a + 5] * c.y + p[a + 9] * c.z + p[a + 13],
                p[a + 2] * c.x + p[a + 6] * c.y + p[a + 10] * c.z + p[a + 14]
            );
            if (!synes(MIDT.x, MIDT.y, MIDT.z, radius * s, luft)) continue;
            const b = o * 16;
            for (let k = 0; k < 16; k++) ut[b + k] = p[a + k];
            if (f && utf) {
                utf[o * 3] = f[i * 3];
                utf[o * 3 + 1] = f[i * 3 + 1];
                utf[o * 3 + 2] = f[i * 3 + 2];
            }
            o++;
        }
        m.count = o;
        // Har tingene hver sin farge, må de få stå der de står.
        if (this.lov && o > 1 && !c3) naermestFoerst(m, o);
        // Uten noe å vise skal skjermkortet slippe å gjøre seg klar til å tegne formen.
        m.layers.mask = o ? 1 : 0;
        if (!o) return;
        m.instanceMatrix.clearUpdateRanges();
        m.instanceMatrix.addUpdateRange(0, o * 16);
        m.instanceMatrix.needsUpdate = true;
        if (c3) {
            c3.clearUpdateRanges();
            c3.addUpdateRange(0, o * 3);
            c3.needsUpdate = true;
        }
    }
    /** Som over, men én gang per gruppe. Tusenvis av strå koster da ikke mer enn noen få ruter. */
    private velgGrupper(l: Gruppe[]) {
        const med: Gruppe[] = [];
        let navn = '';
        for (let i = 0; i < l.length; i++) {
            const g = l[i],
                { center: c, radius: r } = g.kule;
            if (!g.n) continue;
            const d = Math.hypot(c.x - syn.x, c.z - syn.z);
            if (d - r > Math.sqrt(this.til2) || d + r < Math.sqrt(this.fra2)) continue;
            if (!synes(c.x, c.y, c.z, r, this.luft)) continue;
            med.push(g);
            navn += i + ',';
        }
        if (navn === this.med) return;
        this.med = navn;
        const { m, plass: p, farge: f } = this,
            ut = m.instanceMatrix.array as Float32Array,
            c3 = m.instanceColor?.itemSize === 3 ? m.instanceColor : null;
        let o = 0;
        for (const { fra, n } of med) {
            ut.set(p.subarray(fra * 16, (fra + n) * 16), o * 16);
            if (c3 && f) (c3.array as Float32Array).set(f.subarray(fra * 3, (fra + n) * 3), o * 3);
            o += n;
        }
        m.count = o;
        m.layers.mask = o ? 1 : 0;
        if (!o) return;
        m.instanceMatrix.clearUpdateRanges();
        m.instanceMatrix.addUpdateRange(0, o * 16);
        m.instanceMatrix.needsUpdate = true;
        if (c3) {
            c3.clearUpdateRanges();
            c3.addUpdateRange(0, o * 3);
            c3.needsUpdate = true;
        }
    }
    /** Kalles rett før bildet tegnes. */
    static alleVelg() {
        // Inne i en hule synes ingenting av det som er ute.
        if (syn.ute) for (const s of Sil.alle) s.velg();
    }
}

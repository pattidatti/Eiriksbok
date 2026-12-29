// Stedene ute i landet. De ser ut slik verden har gjort dem: leir når monstrene har tatt dem,
// og hus når mange nok har gått forbi.

import * as T from 'three';
import { STED, VEI, bakke, linjene } from '../regler/kart';
import { vinkel } from '../regler/tall';
import type { Verden } from '../regler/verden';
import { Mange, felles, stoff } from './bygg';
import type { Sone, Vegg } from './by';
import * as mod from './modeller';
import * as mod2 from './modeller2';
import { MOBLER } from './mobler';

const LAGE: Record<string, () => T.BufferGeometry> = {
    ...mod.HUSENE,
    ovn: mod.ovn,
    smie: mod.smie,
    gryte: mod.gryte,
    arbeidsbenk: mod.benk,
    bod: mod.bod,
    bronn: mod.bronn,
    lykt: mod.lykt,
    tonne: mod.tonne,
    kasse: mod.kasse,
    vogn: mod.vogn,
    baal: mod.baal,
    kiste: mod.kiste,
    palisade: mod2.palisade,
    totem: mod2.totem,
    trolltelt: mod2.trolltelt,
    sperring: mod2.sperring,
    telt: mod2.telt,
    gjerde: mod2.gjerde,
    mur: mod2.steinmur,
    port: mod2.borgport,
    taarn: mod2.taarn,
    aaker: mod2.aaker,
    hode: mod2.haugkallhode,
    skilt: mod2.skilt,
    stolpe: mod2.hjornestolpe,
    ...MOBLER,
};
const ferdige = new Map<string, T.BufferGeometry>();
/** Hver modell bygges én gang og brukes om igjen. */
export const modellen = (navn: string) => {
    let g = ferdige.get(navn);
    if (!g) ferdige.set(navn, (g = LAGE[navn]()));
    return g;
};
export type Plassering = {
    m: string;
    x: number;
    z: number;
    r?: number;
    s?: number;
    y?: number;
    c?: string;
};
const M = new T.Matrix4(),
    Q = new T.Quaternion(),
    P = new T.Vector3(),
    S = new T.Vector3(),
    OPP = new T.Vector3(0, 1, 0),
    F = new T.Color();
/** Setter ut modellene, ett tegnekall for hver slags. */
export const settUt = (l: Plassering[], mat: T.Material) => {
    const g = new T.Group(),
        slag = new Map<string, Plassering[]>();
    for (const p of l) {
        const q = slag.get(p.m);
        if (q) q.push(p);
        else slag.set(p.m, [p]);
    }
    for (const [navn, q] of slag) {
        const m = new T.InstancedMesh(modellen(navn), mat, q.length);
        m.castShadow = m.receiveShadow = true;
        q.forEach((p, i) => {
            m.setMatrixAt(
                i,
                M.compose(
                    P.set(p.x, p.y ?? bakke(p.x, p.z), p.z),
                    Q.setFromAxisAngle(OPP, p.r ?? 0),
                    S.setScalar(p.s ?? 1)
                )
            );
            m.setColorAt(i, F.set(p.c ?? '#ffffff'));
        });
        m.computeBoundingSphere();
        g.add(m);
    }
    return g;
};
export const fjern = (g: T.Group | null) => {
    if (!g) return;
    g.removeFromParent();
    for (const m of g.children) (m as T.InstancedMesh).dispose();
};

/** Hvilken vei veiene går ut fra et sted. */
const retninger = STED.map(() => null as number[] | null);
export const veiUt = (i: number) =>
    (retninger[i] ??= VEI.flatMap((v, k) => {
        if (!v.includes(i)) return [];
        const l = linjene().veier[k],
            s = STED[i],
            n = l.x.length,
            fra = v[0] === i;
        for (let q = 0; q < n; q++) {
            const e = fra ? q : n - 1 - q;
            if (Math.hypot(l.x[e] - s.x, l.z[e] - s.z) > 21)
                return [Math.atan2(l.x[e] - s.x, l.z[e] - s.z)];
        }
        return [];
    }));
const HUSMAL: Record<string, [number, number]> = {
    lite: [5.4, 4.8],
    hoyt: [5.2, 5],
    bod: [3.2, 1.4],
    trolltelt: [3.6, 3.6],
    totem: [1.2, 1.2],
    gryte: [1.6, 1.4],
    ovn: [2.2, 2],
    smie: [1.8, 1.4],
    arbeidsbenk: [2.2, 1],
    vogn: [2, 3],
    bronn: [2.3, 2.3],
    palisade: [4, 0.7],
    sperring: [6, 1.1],
    tonne: [0.9, 0.9],
    kasse: [0.9, 0.9],
};
type Plan = {
    ting: Plassering[];
    vegger: Vegg[];
    soner: Sone[];
    lykter: T.Vector3[];
    baal: T.Vector3[];
};
const lagPlan = (i: number, hus: number, stengt: boolean): Plan => {
    const s = STED[i],
        ut: Plan = { ting: [], vegger: [], soner: [], lykter: [], baal: [] },
        veier = veiUt(i),
        fri = (a: number, d: number) => veier.every((v) => Math.abs(vinkel(a, v)) > d);
    const sett = (m: string, a: number, d: number, r: number, c?: string, st = 1) => {
        const x = s.x + Math.sin(a) * d,
            z = s.z + Math.cos(a) * d;
        ut.ting.push({ m, x, z, r, c, s: st });
        const h = HUSMAL[m];
        if (h) ut.vegger.push({ x, z, hl: (h[0] * st) / 2, hb: (h[1] * st) / 2, r });
        return [x, z];
    };
    /* plassene det er rom for et hus, mellom veiene */
    const plasser: number[] = [];
    for (let k = 0; k < 24 && plasser.length < 6; k++) {
        const a = (k * 7 * Math.PI) / 12 + i;
        if (fri(a, 0.42) && plasser.every((p) => Math.abs(vinkel(p, a)) > 0.44)) plasser.push(a);
    }
    const FARGER = ['#c8503a', '#ffcf5a', '#3f7fa8', '#5f9a63'],
        antall = [0, 1, 4, 6][hus];
    for (let k = 0; k < Math.min(antall, plasser.length); k++)
        sett(
            k % 3 === 2 ? 'hoyt' : 'lite',
            plasser[k],
            21,
            plasser[k] + Math.PI,
            FARGER[(k + i) % 4]
        );
    if (stengt) {
        sett('totem', 0.4, 1.2, veier[0] ?? 0);
        const [bx, bz] = sett('baal', 2.6, 6, 0, undefined, 2);
        ut.baal.push(new T.Vector3(bx, bakke(bx, bz) + 1, bz));
        for (let k = 0; k < 12; k++) {
            const a = (k / 12) * 6.283 + i;
            if (k % 3 === 0 && fri(a, 0.5)) sett('trolltelt', a, 11.5, a + Math.PI);
        }
        for (let k = 0; k < 40; k++) {
            const a = (k / 40) * 6.283;
            if (fri(a, 0.2) && (k * 7 + i) % 5) sett('palisade', a, 27.5, a);
        }
        for (const v of veier) {
            sett('sperring', v + 0.07, 28, v);
            const [x, z] = sett('baal', v - 0.32, 25, 0, undefined, 1.2);
            ut.baal.push(new T.Vector3(x, bakke(x, z) + 0.7, z));
        }
        return ut;
    }
    const benk = (m: 'arbeidsbenk' | 'gryte' | 'ovn' | 'smie', a: number, d: number) => {
        const [x, z] = sett(m, a, d, a + Math.PI);
        ut.soner.push({
            slag: 'benk',
            benk: m,
            x: x - Math.sin(a) * 1.9,
            z: z - Math.cos(a) * 1.9,
            r: 2.1,
        });
        if (m !== 'arbeidsbenk')
            ut.baal.push(new T.Vector3(x, bakke(x, z) + (m === 'gryte' ? 0.4 : 1), z));
    };
    const [bx, bz] = sett('baal', 0, 0, 0, undefined, 1.25);
    ut.baal.push(new T.Vector3(bx, bakke(bx, bz) + 0.6, bz));
    veier.forEach((v, k) => {
        if (k > 2 && hus < 2) return;
        const [x, z] = sett('lykt', v + 0.26, 15, v);
        ut.lykter.push(new T.Vector3(x, bakke(x, z) + 2.9, z));
    });
    const mellom = (k: number) =>
        (plasser[k % Math.max(1, plasser.length)] ?? k) + (k >= plasser.length ? 0.5 : 0);
    if (hus >= 1) {
        benk('arbeidsbenk', mellom(0) + 0.1, 10);
        sett('tonne', mellom(0) + 0.32, 16.5, 0);
        sett('kasse', mellom(0) + 0.4, 15.6, 0.5);
    }
    if (hus >= 2) {
        benk('gryte', mellom(1), 9.5);
        sett('bod', mellom(2), 11, mellom(2) + Math.PI, '#ffcf5a');
        const a = mellom(3),
            [x, z] = sett('vogn', a, 12, a + 1.2);
        ut.soner.push({ slag: 'skyss', x, z, r: 3.2 });
    }
    if (hus >= 3) {
        benk('ovn', mellom(4), 10.5);
        benk('smie', mellom(5), 10.5);
    }
    return ut;
};

export class Steder {
    i = -1;
    plan: Plan = { ting: [], vegger: [], soner: [], lykter: [], baal: [] };
    private nokkel = '';
    private g: T.Group | null = null;
    private til: T.Object3D;
    private mat = stoff();
    private royk: Mange;
    constructor(til: T.Object3D) {
        this.til = til;
        this.royk = new Mange(
            til,
            new T.IcosahedronGeometry(1, 1),
            44,
            new T.MeshLambertMaterial({
                color: '#ffffff',
                flatShading: true,
                transparent: true,
                opacity: 0.86,
            }),
            false
        );
    }
    /** Svart røyk over en leir. Den ses langt unna, så du vet hva du går mot. */
    tegnRoyk(w: Verden) {
        this.royk.tom();
        if (this.i > 0 && w.stengt[this.i]) {
            const s = STED[this.i],
                x = s.x + Math.sin(2.6) * 6,
                z = s.z + Math.cos(2.6) * 6,
                y = bakke(x, z) + 2.5,
                t = felles.tid.value * 0.055;
            for (let k = 0; k < 44; k++) {
                const f = (t + k / 44) % 1,
                    b = 0.5 + 0.5 * Math.sin(k * 5.3);
                this.royk.legg(
                    x + f * f * 15 + Math.sin(k * 2.1 + f * 5) * (0.5 + f * 2),
                    y + f * 44,
                    z + Math.cos(k * 1.7 + f * 4) * (0.5 + f * 2),
                    k,
                    (1.1 + f * 5.4) * (1 - Math.max(0, f - 0.72) * 3.4),
                    f * 2,
                    0,
                    F.setRGB(
                        0.1 + b * 0.05 + f * 0.13,
                        0.07 + b * 0.04 + f * 0.11,
                        0.15 + b * 0.05 + f * 0.16
                    )
                );
            }
        }
        this.royk.ferdig();
    }
    /** Bygger det nærmeste stedet på nytt når noe har skjedd der. Sier fra om det ble noe nytt. */
    oppdater(x: number, z: number, w: Verden) {
        let i = -1,
            d = 720;
        for (const s of STED) {
            const a = Math.hypot(s.x - x, s.z - z);
            if (s.i && a < d) {
                d = a;
                i = s.i;
            }
        }
        const k = i < 0 ? '' : `${i}:${w.hus[i]}:${w.stengt[i] ? 1 : 0}`;
        if (k === this.nokkel) return false;
        this.nokkel = k;
        this.i = i;
        fjern(this.g);
        this.g = null;
        this.plan =
            i < 0
                ? { ting: [], vegger: [], soner: [], lykter: [], baal: [] }
                : lagPlan(i, w.hus[i], !!w.stengt[i]);
        if (i >= 0) this.til.add((this.g = settUt(this.plan.ting, this.mat)));
        return true;
    }
    dispose() {
        fjern(this.g);
        this.royk.m.geometry.dispose();
        (this.royk.m.material as T.Material).dispose();
        this.mat.dispose();
        for (const g of ferdige.values()) g.dispose();
        ferdige.clear();
    }
}

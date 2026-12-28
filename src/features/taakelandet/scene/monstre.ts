// Monstrene som deler som beveger seg. Hver del tegnes for alle dyr i ett kall.

import * as T from 'three';
import type { Land } from '../regler/kart';
import { ARTER, type Dyr, type Kryp } from '../regler/kryp';
import { bland, jevn, klem } from '../regler/tall';
import { felles, fro, ny, stoff, type Bygg } from './bygg';

const deler = () => {
    fro(77);
    const d: Record<string, Bygg> = {};
    /* ulv */
    const P1 = '!#7d7f99',
        P2 = '!#5b5a78',
        P3 = '!#c9c6d8';
    d.ulvkropp = ny()
        .kule(
            0.42,
            (_, y) => (y > 0.12 ? P2 : y < -0.18 ? P3 : P1),
            0,
            0,
            0.2,
            0,
            0,
            0,
            [0.85, 0.95, 1.15],
            1
        )
        .kule(0.34, (_, y) => (y > 0.1 ? P2 : P1), 0, -0.03, -0.38, 0, 0, 0, [0.8, 0.85, 1.25], 1);
    for (let i = 0; i < 5; i++)
        d.ulvkropp.kjegle(0.12, 0.3, 4, P2, 0, 0.38 - i * 0.03, 0.42 - i * 0.2, -0.9, 0.4);
    d.ulvhode = ny()
        .kule(
            0.3,
            (_, y, z) => (z > 0.18 && y < 0.05 ? P3 : P1),
            0,
            0.02,
            0.05,
            0,
            0,
            0,
            [1, 0.92, 1],
            1
        )
        .boks(0.2, 0.16, 0.34, P1, 0, -0.03, 0.4)
        .boks(0.17, 0.07, 0.3, P3, 0, -0.14, 0.37, 0.12)
        .kule(0.06, '!#2a2230', 0, 0.05, 0.58, 0, 0, 0, 1, 0)
        .kjegle(0.11, 0.3, 4, P2, -0.17, 0.32, -0.02, -0.1, 0, 0.2)
        .kjegle(0.11, 0.3, 4, P2, 0.17, 0.32, -0.02, -0.1, 0, -0.2)
        .boks(0.07, 0.06, 0.04, '#ffd23f', -0.12, 0.1, 0.29, 0, 0, -0.3)
        .boks(0.07, 0.06, 0.04, '#ffd23f', 0.12, 0.1, 0.29, 0, 0, 0.3);
    for (const s of [-1, 1])
        d.ulvhode.kjegle(0.025, 0.09, 3, '#fff8ea', s * 0.07, -0.13, 0.5, Math.PI);
    d.ulvbein = ny()
        .ror(0.095, 0.065, 0.5, 5, P1, 0, -0.22, 0)
        .boks(0.13, 0.09, 0.2, P2, 0, -0.47, 0.04);
    d.ulvhale = ny()
        .kjegle(0.15, 0.75, 5, P2, 0, 0, -0.36, -Math.PI / 2)
        .kule(0.08, P3, 0, 0, -0.72, 0, 0, 0, 1, 0);
    /* tusse */
    const G1 = '!#7fb069',
        G2 = '!#5d8a52';
    d.tussekropp = ny()
        .kule(0.33, '!#8b5a3c', 0, 0.3, 0, 0, 0, 0, [1, 1.1, 0.9], 1)
        .ror(0.33, 0.4, 0.3, 7, '!#74492c', 0, 0.12, 0)
        .ror(0.34, 0.34, 0.07, 7, '#e0b34a', 0, 0.25, 0);
    d.tussehode = ny()
        .kule(0.33, G1, 0, 0.18, 0, 0, 0, 0, [1.12, 0.9, 1], 1)
        .kjegle(0.09, 0.3, 5, G2, 0, 0.13, 0.4, Math.PI / 2 + 0.25)
        .legg(new T.ConeGeometry(0.12, 0.62, 4), G1, -0.5, 0.26, -0.03, 0, 0, 1.15, [1, 1, 0.4])
        .legg(new T.ConeGeometry(0.12, 0.62, 4), G1, 0.5, 0.26, -0.03, 0, 0, -1.15, [1, 1, 0.4])
        .kule(0.085, '#fff2b0', -0.14, 0.23, 0.27, 0, 0, 0, 1, 0)
        .kule(0.085, '#fff2b0', 0.14, 0.23, 0.27, 0, 0, 0, 1, 0)
        .boks(0.05, 0.07, 0.04, '#7a1c2c', -0.13, 0.23, 0.35)
        .boks(0.05, 0.07, 0.04, '#7a1c2c', 0.13, 0.23, 0.35)
        .boks(0.26, 0.05, 0.05, '#3a2430', 0, 0.01, 0.29);
    for (const s of [-1, 1]) d.tussehode.kjegle(0.03, 0.1, 3, '#fff8ea', s * 0.09, 0.05, 0.31);
    d.tussearm = ny()
        .ror(0.07, 0.06, 0.4, 5, G1, 0, -0.18, 0)
        .kule(0.09, G2, 0, -0.4, 0, 0, 0, 0, 1, 0);
    d.tussebein = ny()
        .ror(0.085, 0.07, 0.24, 5, G2, 0, -0.1, 0)
        .boks(0.16, 0.09, 0.26, G2, 0, -0.24, 0.05);
    d.tusseklubbe = ny()
        .ror(0.12, 0.045, 0.7, 5, '!#8a5d38', 0, 0, 0.28, Math.PI / 2)
        .kjegle(0.05, 0.16, 4, '#d8d2e2', 0, 0.13, 0.5)
        .kjegle(0.05, 0.16, 4, '#d8d2e2', 0.13, 0, 0.42, 0, 0, -1.57);
    /* edderkopp */
    const E1 = '!#4a3a63',
        E2 = '!#6d5490';
    d.eddkropp = ny()
        .kule(
            0.62,
            (x, y) => (y > 0.25 && Math.abs(x) < 0.25 ? '!#e8576b' : y > 0 ? E2 : E1),
            0,
            0.12,
            -0.6,
            0,
            0,
            0,
            [0.95, 0.85, 1.1],
            1
        )
        .kule(0.38, E1, 0, 0, 0.12, 0, 0, 0, [1, 0.8, 1], 1);
    for (let i = 0; i < 6; i++)
        d.eddkropp.kule(
            0.055 + (i % 3 === 0 ? 0.03 : 0),
            '#ff5d73',
            (i % 2 ? 1 : -1) * (0.08 + Math.floor(i / 2) * 0.075),
            0.12 + (i % 3) * 0.05,
            0.46 - Math.floor(i / 2) * 0.04,
            0,
            0,
            0,
            1,
            0
        );
    for (const s of [-1, 1])
        d.eddkropp.kjegle(0.06, 0.28, 4, '#f3e6d0', s * 0.12, -0.16, 0.45, 2.7);
    d.eddbein = ny()
        .ror(0.05, 0.065, 0.75, 4, E2, 0.3, 0.22, 0, 0, 0, -1.0)
        .ror(0.03, 0.05, 0.85, 4, E1, 0.8, 0.02, 0, 0, 0, 0.42)
        .kjegle(0.03, 0.12, 4, '#ff5d73', 0.97, -0.42, 0, Math.PI);
    /* troll */
    const T1 = '!#7a8c86',
        T2 = '!#5c6c70',
        MOSE = '!#83a84d';
    d.trollkropp = ny()
        .kule(
            1.02,
            (_, y, z) => (y > 0.55 || (z < -0.45 && y > 0) ? MOSE : y < -0.2 ? T2 : T1),
            0,
            0.2,
            0,
            0,
            0,
            0,
            [1.06, 1, 0.92],
            1
        )
        .ror(0.8, 0.95, 0.5, 8, '!#8b5a3c', 0, -0.62, 0)
        .ror(0.97, 0.97, 0.14, 8, '#5a3a24', 0, -0.4, 0)
        .kule(0.16, '#e8dcc0', 0, -0.42, 0.93, 0, 0, 0, 1, 0);
    for (let i = 0; i < 4; i++)
        d.trollkropp.stein(
            0.2 + (i % 2) * 0.1,
            i % 2 ? '#938da3' : '#7c7690',
            -0.5 + i * 0.34,
            0.98 - (i % 2) * 0.16,
            -0.36,
            i,
            i
        );
    d.trollkropp
        .ror(0.05, 0.07, 0.24, 5, '#fff2dc', 0.42, 1.2, 0, 0, 0, -0.2)
        .legg(
            new T.SphereGeometry(0.17, 7, 3, 0, 6.3, 0, 1.6),
            '#e0523f',
            0.45,
            1.3,
            0,
            0,
            0,
            -0.2
        );
    d.trollhode = ny()
        .kule(0.52, (_, y) => (y > 0.42 ? MOSE : T1), 0, 0.16, 0.06, 0, 0, 0, [1.05, 0.92, 1], 1)
        .kule(0.24, '!#9fae9c', 0, 0.06, 0.62, 0, 0, 0, [0.85, 0.95, 1.2], 1)
        .boks(0.74, 0.13, 0.18, T2, 0, 0.36, 0.44, 0.2)
        .kule(0.085, '#ffe27a', -0.21, 0.23, 0.5, 0, 0, 0, 1, 0)
        .kule(0.085, '#ffe27a', 0.21, 0.23, 0.5, 0, 0, 0, 1, 0)
        .boks(0.6, 0.2, 0.3, T2, 0, -0.22, 0.4);
    for (const s of [-1, 1])
        d.trollhode
            .kjegle(0.075, 0.28, 4, '#fff2dc', s * 0.2, -0.05, 0.58)
            .legg(
                new T.ConeGeometry(0.14, 0.5, 4),
                T1,
                s * 0.62,
                0.26,
                0,
                0,
                0,
                s * -1.2,
                [1, 1, 0.45]
            );
    d.trollarm = ny()
        .kule(0.34, T1, 0, 0, 0, 0, 0, 0, 1, 1)
        .ror(0.25, 0.2, 0.85, 6, T1, 0, -0.5, 0)
        .ror(0.24, 0.3, 0.55, 6, T2, 0, -1.05, 0)
        .kule(0.31, T1, 0, -1.4, 0.03, 0, 0, 0, 1, 1);
    d.trollbein = ny()
        .ror(0.3, 0.27, 0.6, 6, T2, 0, -0.26, 0)
        .boks(0.5, 0.22, 0.72, T2, 0, -0.55, 0.12);
    d.trollkolle = ny()
        .ror(0.3, 0.11, 2, 7, '!#74492c', 0, 0, 0.75, Math.PI / 2)
        .kule(0.3, '!#5a3823', 0, 0, 1.7, 0, 0, 0, 1, 0);
    for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        d.trollkolle.kjegle(
            0.08,
            0.32,
            4,
            '#c9c3dc',
            Math.cos(a) * 0.32,
            Math.sin(a) * 0.32,
            1.25 + (i % 2) * 0.35,
            0,
            0,
            a - Math.PI / 2
        );
    }
    /* kjempas skjegg og krone */
    d.krone = ny().legg(
        new T.CylinderGeometry(0.42, 0.62, 1.15, 7, 1, false),
        '!#cfd8d2',
        0,
        -0.55,
        0.36,
        0.12,
        0,
        0,
        [1, 1, 0.55]
    );
    for (let i = 0; i < 7; i++)
        d.krone.kjegle(
            0.13,
            0.5,
            5,
            i % 2 ? '#5ad0e6' : '#a9ecff',
            Math.cos(i * 0.9) * 0.4,
            0.64 + (i % 2) * 0.08,
            Math.sin(i * 0.9) * 0.4 + 0.05,
            0,
            0,
            -Math.cos(i * 0.9) * 0.4
        );
    return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.geo()]));
};

const base = new T.Matrix4(),
    lok = new T.Matrix4(),
    ut = new T.Matrix4(),
    haand = new T.Matrix4(),
    P = new T.Vector3(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    S = new T.Vector3(),
    C = new T.Color(),
    HVIT = new T.Color(1, 1, 1);
export type Syn = { y: number; fase: number; vis: number; helling: number };

/** Hvert land har sin egen farge på monstrene. */
const TONE: Partial<Record<Land, [number, number, number]>> = {
    kyst: [0.55, 1.05, 1.15],
    fjell: [0.92, 0.98, 1.12],
    ild: [1.45, 0.62, 0.45],
    taake: [0.55, 0.45, 0.95],
};
export class Flokk {
    private del: Record<string, T.InstancedMesh> = {};
    private til: T.Object3D;
    constructor(til: T.Object3D) {
        this.til = til;
        const mat = stoff();
        for (const [k, g] of Object.entries(deler())) {
            const m = new T.InstancedMesh(
                g,
                mat,
                k.endsWith('bein') ? 96 : k.endsWith('arm') ? 48 : 24
            );
            m.castShadow = m.receiveShadow = true;
            m.frustumCulled = false;
            m.instanceMatrix.setUsage(T.DynamicDrawUsage);
            m.setColorAt(0, HVIT);
            m.count = 0;
            til.add(m);
            this.del[k] = m;
        }
    }
    private legg(
        k: string,
        b: T.Matrix4,
        x: number,
        y: number,
        z: number,
        rx = 0,
        ry = 0,
        rz = 0,
        s = 1,
        sx = 1
    ) {
        const n = this.del[k];
        if (n.count >= n.instanceMatrix.count) return;
        lok.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(s * sx, s, s));
        n.setMatrixAt(n.count, ut.multiplyMatrices(b, lok));
        n.setColorAt(n.count, C);
        n.count++;
    }
    tom() {
        for (const k in this.del) this.del[k].count = 0;
    }
    ferdig() {
        for (const k in this.del) {
            const n = this.del[k];
            n.visible = n.count > 0;
            if (!n.count) continue;
            n.instanceMatrix.needsUpdate = true;
            n.instanceColor!.needsUpdate = true;
        }
    }
    tegn(k: Kryp, v: Syn) {
        const a = ARTER[k.dyr],
            t = felles.tid.value + k.id * 1.7,
            varsel = k.t === 'varsel' ? jevn(1 - k.tid / a.varsel, 0, 0.8) : 0,
            slag =
                k.t === 'slag' ? 1 : k.t === 'pust' ? klem((k.tid / a.pust - 0.6) * 2.5, 0, 1) : 0,
            nede = k.t === 'nede' ? 1 : 0,
            dod = k.t === 'dod' ? k.tid : 0,
            spis = k.t === 'spis' ? 1 : 0,
            f = klem(k.fart, 0, 1.3),
            gaa = Math.sin(v.fase),
            tramp = k.dyr === 'kjempe' && k.slag === 1;
        const s =
            v.vis * (k.stor ?? 1 + (k.styrke - 1) * 0.12) * (dod ? 1 - jevn(dod, 0.45, 0.85) : 1);
        if (s <= 0.01) return;
        if (k.truffet > 0) C.setRGB(3.2, 3.2, 3.2);
        else if (k.brenner > 0) C.setRGB(1.7 + 0.4 * Math.sin(t * 23), 0.8, 0.45);
        else if (k.olje > 0) C.setRGB(0.42, 0.36, 0.4);
        else if (k.kald > 0) C.setRGB(0.75, 1.05, 1.4);
        else {
            C.setRGB(1 + varsel * 0.75, 1 - varsel * 0.1, 1 - varsel * 0.2);
            const f = k.land && TONE[k.land];
            if (f) {
                C.r *= f[0];
                C.g *= f[1];
                C.b *= f[2];
            }
        }
        const kv = k.truffet > 0 ? 0.14 : varsel * -0.08 + slag * 0.06,
            sprell = nede ? Math.sin(t * 15) * 0.09 : 0;
        const settBase = (hoyde: number, stor: number, lean: number) => {
            const veltet = nede * 1.35 + Math.min(1, dod * 4) * 1.5;
            base.compose(
                P.set(
                    k.x,
                    v.y +
                        (hoyde * (1 - Math.min(1, veltet)) + 0.45 * Math.min(1, veltet)) * stor * s,
                    k.z
                ),
                Q.setFromEuler(E.set(lean - v.helling, k.r, veltet + sprell, 'YXZ')),
                S.set(stor * s * (1 + kv), stor * s * (1 - kv), stor * s * (1 + kv))
            );
        };
        if (k.dyr === 'ulv') {
            const byks = k.t === 'slag' ? 0.35 : 0;
            settBase(
                0.62 + byks + Math.abs(gaa) * 0.09 * f - varsel * 0.16,
                1.12,
                varsel * 0.28 - byks * 0.8
            );
            this.legg('ulvkropp', base, 0, 0, 0, gaa * 0.07 * f);
            this.legg(
                'ulvhode',
                base,
                0,
                0.26 - spis * 0.42 - varsel * 0.12,
                0.62,
                spis * 0.7 + Math.sin(t * 9) * 0.12 * spis - byks
            );
            for (const [x, z, p] of [
                [-0.2, 0.42, 0],
                [0.2, 0.42, 2.6],
                [-0.18, -0.5, 3.4],
                [0.18, -0.5, 0.6],
            ])
                this.legg(
                    'ulvbein',
                    base,
                    x,
                    -0.1,
                    z,
                    Math.sin(v.fase + p) * 0.85 * f + (byks ? (z > 0 ? -1.1 : 0.9) : 0)
                );
            this.legg(
                'ulvhale',
                base,
                0,
                0.12,
                -0.74,
                0.35 + varsel * 0.6 - f * 0.4,
                Math.sin(t * 5) * 0.25
            );
        } else if (k.dyr === 'tusse') {
            settBase(0.42 + Math.abs(gaa) * 0.1 * f, 1.1, f * 0.15 - varsel * 0.25 + slag * 0.3);
            this.legg('tussekropp', base, 0, 0, 0, 0, gaa * 0.15 * f);
            this.legg(
                'tussehode',
                base,
                0,
                0.66 + Math.sin(t * 3) * 0.02,
                0.05,
                spis * 0.7,
                Math.sin(t * 1.3) * 0.2 * (1 - f)
            );
            this.legg('tussebein', base, -0.15, -0.02, 0, gaa * f);
            this.legg('tussebein', base, 0.15, -0.02, 0, -gaa * f);
            const ax = varsel ? -2.9 * varsel : slag ? bland(-0.2, 0.5, slag) : gaa * 0.7 * f - 0.4;
            this.legg('tussearm', base, -0.36, 0.5, 0, -gaa * 0.8 * f, 0, -0.4);
            this.legg('tussearm', base, 0.36, 0.5, 0, ax, 0, 0.3);
            lok.compose(
                P.set(0.36, 0.5, 0),
                Q.setFromEuler(E.set(ax, 0, 0.3, 'YXZ')),
                S.setScalar(1)
            );
            haand.multiplyMatrices(base, lok);
            this.legg('tusseklubbe', haand, 0, -0.4, 0.02, 0.5);
        } else if (k.dyr === 'edderkopp') {
            settBase(
                0.56 + Math.sin(t * 6) * 0.02 - varsel * 0.2 + (k.t === 'slag' ? 0.4 : 0),
                1.15,
                varsel * -0.3
            );
            this.legg('eddkropp', base, 0, 0, 0, spis * 0.3);
            for (let i = 0; i < 8; i++) {
                const side = i % 2 ? 1 : -1,
                    n = Math.floor(i / 2),
                    fase = v.fase * 1.3 + n * 1.57 + (side > 0 ? 3.14 : 0),
                    sving = Math.sin(fase) * 0.35 * f,
                    loft =
                        Math.max(0, Math.cos(fase)) * 0.3 * f +
                        (varsel && n === 0 ? varsel * 0.9 : 0);
                this.legg(
                    'eddbein',
                    base,
                    side * 0.22,
                    0,
                    0.32 - n * 0.2,
                    0,
                    (side > 0 ? 0 : Math.PI) + side * (0.75 - n * 0.5) * -1 + sving,
                    loft,
                    1
                );
            }
        } else {
            const stor = k.dyr === 'kjempe' ? 1.75 : 1.05,
                hopp = tramp && varsel ? Math.sin(varsel * 2.6) * 0.5 : 0;
            if (k.dyr === 'kjempe' && k.truffet <= 0 && k.brenner <= 0 && k.olje <= 0)
                C.multiply(KALD);
            settBase(
                1.42 + Math.abs(gaa) * 0.08 * f + hopp,
                stor,
                f * 0.1 - varsel * 0.2 + slag * 0.42
            );
            this.legg(
                'trollkropp',
                base,
                0,
                0,
                0,
                0,
                gaa * 0.12 * f + (varsel && !tramp ? varsel * -0.55 : slag * 0.4),
                0,
                1 + Math.sin(t * 2) * 0.012
            );
            const hy = 1.0 - spis * 0.5 - slag * 0.15;
            this.legg(
                'trollhode',
                base,
                0,
                hy,
                0.5 + spis * 0.4,
                spis * 0.8 + Math.sin(t * 8) * 0.12 * spis,
                Math.sin(t * 0.9) * 0.2 * (1 - f)
            );
            if (k.dyr === 'kjempe') this.legg('krone', base, 0, hy, 0.5 + spis * 0.4, spis * 0.8);
            this.legg('trollbein', base, -0.42, -0.72, 0, gaa * 0.6 * f);
            this.legg('trollbein', base, 0.42, -0.72, 0, -gaa * 0.6 * f);
            const ax = varsel
                ? tramp
                    ? -2.4 * varsel
                    : -2.8 * varsel
                : slag
                  ? bland(-0.4, 0.75, slag)
                  : gaa * 0.45 * f - 0.25;
            this.legg(
                'trollarm',
                base,
                -1.0,
                0.55,
                0.05,
                tramp && varsel ? ax : -gaa * 0.5 * f - slag * 0.5,
                0,
                -0.32
            );
            this.legg('trollarm', base, 1.0, 0.55, 0.05, ax, 0, 0.28);
            lok.compose(
                P.set(1.0, 0.55, 0.05),
                Q.setFromEuler(E.set(ax, 0, 0.28, 'YXZ')),
                S.setScalar(1)
            );
            haand.multiplyMatrices(base, lok);
            this.legg('trollkolle', haand, 0, -1.4, 0.05, varsel || slag ? 0.55 : 1.05);
        }
    }
    dispose() {
        for (const k in this.del) {
            this.til.remove(this.del[k]);
            this.del[k].geometry.dispose();
            this.del[k].dispose();
        }
        (Object.values(this.del)[0].material as T.Material).dispose();
    }
}
const KALD = new T.Color(0.86, 1, 1.3);
/** Hvor høyt livsstripa henger. */
export const HOYDE: Record<Dyr, number> = {
    ulv: 1.75,
    tusse: 1.95,
    edderkopp: 1.9,
    troll: 3.6,
    kjempe: 5.9,
};

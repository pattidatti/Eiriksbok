// Lauvet på trærne i byen og landsbyene: de samme bladkortene som i skogen, men i egne farger.

import * as T from 'three';
import { bladstoff, fro, kvalitet, lovskygge, ny, tilf } from './bygg';
import type { Plass } from './klynge';
import { krone, nyv } from './vekster';

/** Det gylne treet midt på torget. */
export const bykrone = () => {
    fro(141);
    const v = nyv(),
        d: [number, number, number, number][] = [
            [0, 11, 0, 2.5],
            [0, 8.6, 0, 2.4],
        ];
    for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.3,
            r = 3.1 + (i % 2) * 0.5;
        d.push([Math.sin(a) * r, 7.9 + (i % 3) * 0.55, Math.cos(a) * r, 1.85 + (i % 2) * 0.3]);
        d.push([Math.sin(a + 0.5) * 2.2, 9.9 + (i % 2) * 0.5, Math.cos(a + 0.5) * 2.2, 1.6]);
    }
    return krone(v, d, kvalitet.hoy ? 26 : 13, ['#e07a34', '#ffb648', '#ffec9c'], {
        stor: kvalitet.hoy ? 0.5 : 0.66,
        t: 0,
        flat: 0.8,
    }).geo();
};
/** Et lite frukttre. Fargen bestemmes av hvert enkelt tre: grønt, gult eller fullt av blomster. */
export const hagekrone = () => {
    fro(142);
    return krone(
        nyv(),
        [
            [0, 3.15, 0, 1.12],
            [0.85, 2.55, 0.3, 0.82],
            [-0.8, 2.65, 0.35, 0.82],
            [0.1, 2.55, -0.85, 0.82],
            [-0.1, 2.45, 0.75, 0.7],
        ],
        kvalitet.hoy ? 15 : 9,
        ['#8c7f9a', '#d9d3cf', '#fffdf2'],
        { stor: kvalitet.hoy ? 0.62 : 0.78, t: 1 }
    ).geo();
};
/** Klatreplante på en vegg som vender mot +z: tre meter høy, tett nede og tynn øverst. */
export const efoykrone = () => {
    fro(143);
    const v = nyv(),
        n = kvalitet.hoy ? 46 : 22,
        F = new T.Color(),
        F2 = new T.Color();
    for (let i = 0; i < n; i++) {
        const t = i / n,
            dx = (tilf() - 0.5) * 1.15 * (1 - t * 0.55) + Math.sin(t * 5) * 0.16;
        F.set('#3f7d3a').lerp(F2.set('#a8d163'), t * 0.75 + tilf() * 0.25);
        v.kort(
            [dx, 0.1 + t * 3 + tilf() * 0.16, 0.07 + tilf() * 0.07],
            [dx * 0.5, 0.35, 0.85],
            (0.3 - t * 0.12) * (kvalitet.hoy ? 1 : 1.35),
            F,
            0,
            tilf() * 6.283,
            0
        );
    }
    return v.geo();
};
/** En rund busk med blomster i fargen til hver enkelt busk. */
export const blomsterbusk = () => {
    fro(144);
    const v = nyv(),
        b = ny();
    krone(
        v,
        [
            [0, 0.52, 0, 0.56],
            [0.46, 0.38, 0.12, 0.42],
            [-0.44, 0.36, -0.08, 0.42],
        ],
        kvalitet.hoy ? 11 : 7,
        ['#3a7a3c', '#6fae4a', '#b5d968'],
        { stor: kvalitet.hoy ? 0.62 : 0.8, t: 0 }
    );
    for (let i = 0; i < (kvalitet.hoy ? 13 : 4); i++) {
        const a = i * 2.4,
            d = 0.35 + tilf() * 0.42;
        b.legg(
            new T.OctahedronGeometry(kvalitet.hoy ? 0.085 : 0.11, 0),
            i % 3 ? '!#ffffff' : '!#ffe9c4',
            Math.cos(a) * d,
            0.62 + (0.75 - d) * 0.55 + tilf() * 0.08,
            Math.sin(a) * d * 0.8,
            0.3,
            i,
            0,
            [1, 0.62, 1]
        );
    }
    return v.fast(b, 0).geo();
};
const P = new T.Vector3();
let hagen: T.BufferGeometry | null = null,
    ranken: T.BufferGeometry | null = null;
export const settEfoy = (til: T.Object3D, l: Plass[]) =>
    settKroner(til, (ranken ??= efoykrone()), l, true);
/** Setter krona på alle trær av ett slag. Tegnes i ett kall, og kaster skygge selv. */
export const settKroner = (
    til: T.Object3D,
    geo: T.BufferGeometry | null,
    plasser: Plass[],
    /** Små busker og klatreplanter kaster ikke skygge på svake maskiner. */
    lite = false
) => {
    if (!plasser.length) return null;
    const m = new T.InstancedMesh(
            geo ?? (hagen ??= hagekrone()),
            bladstoff(kvalitet.hoy),
            plasser.length
        ),
        M = new T.Matrix4(),
        Q = new T.Quaternion(),
        OPP = new T.Vector3(0, 1, 0);
    plasser.forEach((p, i) => {
        m.setMatrixAt(
            i,
            M.compose(
                new T.Vector3(p.x, p.y, p.z),
                Q.setFromAxisAngle(OPP, p.r ?? 0),
                new T.Vector3().setScalar(p.s ?? 1)
            )
        );
        m.setColorAt(i, new T.Color(p.c ?? '#ffffff'));
    });
    m.receiveShadow = true;
    m.castShadow = kvalitet.hoy || !lite;
    m.customDepthMaterial = lovskygge();
    m.computeBoundingSphere();
    m.boundingSphere!.radius += 1.5;
    if (lite) {
        // Fra en topp langt unna er buskene og rankene mindre enn en piksel.
        const n = m.count,
            { center, radius } = m.boundingSphere!;
        m.onBeforeRender = (_r, _s, kam) => {
            m.count =
                center.distanceTo(P.setFromMatrixPosition(kam.matrixWorld)) - radius > 110 ? 0 : n;
        };
        m.onAfterRender = () => {
            m.count = n;
        };
    }
    til.add(m);
    return m;
};
export const fjernKroner = (m: T.InstancedMesh | null) => {
    if (!m) return;
    m.removeFromParent();
    (m.material as T.Material).dispose();
    m.customDepthMaterial?.dispose();
    m.dispose();
};

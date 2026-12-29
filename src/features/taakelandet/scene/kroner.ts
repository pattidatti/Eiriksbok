// Lauvet på trærne i byen og landsbyene: de samme bladkortene som i skogen, men i egne farger.

import * as T from 'three';
import { bladstoff, fro, kvalitet, lovskygge } from './bygg';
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
let hagen: T.BufferGeometry | null = null;
/** Setter krona på alle trær av ett slag. Tegnes i ett kall, og kaster skygge selv. */
export const settKroner = (til: T.Object3D, geo: T.BufferGeometry | null, plasser: Plass[]) => {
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
    m.castShadow = m.receiveShadow = true;
    m.customDepthMaterial = lovskygge();
    m.computeBoundingSphere();
    m.boundingSphere!.radius += 1.5;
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

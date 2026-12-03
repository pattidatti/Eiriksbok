import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { damp, fro, useKamera, v } from './felles3d';

/**
 * Dalen: Rousseaus tankeeksperiment i 3D. Naturmennesket alene i dalen (natur), landsbyen med
 * eiendom, penger og rang (lenker), gjerdet som starter alt (gjerdet), og ringen rundt torget
 * der folket gir seg selv loven (torget).
 */

type Modus = 'natur' | 'lenker' | 'gjerdet' | 'torget';

const N = 18;

interface Plass {
    x: number;
    z: number;
    /** Høyden figuren står på (sokkel). */
    y: number;
    s: number;
    farge: string;
}

const SKJULT: Plass = { x: 0, z: 0, y: 0, s: 0, farge: '#64748b' };
const JORD = ['#8b5e34', '#a16207', '#4d7c0f', '#b45309', '#57534e', '#7c2d12', '#365314'];
const KLAER = [
    '#2563eb',
    '#db2777',
    '#ca8a04',
    '#7c3aed',
    '#059669',
    '#ea580c',
    '#0891b2',
    '#dc2626',
];

const NATUR_PLASS: [number, number][] = [
    [0, 0],
    [8, -4],
    [-7, -6],
    [11, 6],
    [-10, 5],
    [3, 10],
    [-3, -12],
];
const SOKKEL = [0.3, 1.6, 0, 2.8, 0.8, 0, 2.0, 1.1];
const SPREDT: [number, number][] = [
    [-12, 6],
    [10, 9],
    [14, -6],
    [-14, -8],
    [6, 14],
    [-7, 13],
];
/** Hvor de andre står i beat 3 av gjerdet: to i hver lille teig, to uten jord. */
const TEIG_PLASS: [number, number][] = [
    [7.2, -0.8],
    [8.8, 0.8],
    [12.2, 5.2],
    [13.8, 6.8],
    [-1, 9],
    [1, 9.5],
];

function plasser(modus: Modus, beat: number): Plass[] {
    const ut: Plass[] = Array.from({ length: N }, () => SKJULT);
    if (modus === 'natur') {
        NATUR_PLASS.forEach(([x, z], i) => {
            ut[i] = { x, z, y: 0, s: 1, farge: JORD[i % JORD.length] };
        });
    } else if (modus === 'lenker') {
        SOKKEL.forEach((h, i) => {
            ut[i] = { x: -7 + i * 2, z: 0, y: h, s: 1, farge: KLAER[i] };
        });
    } else if (modus === 'gjerdet') {
        ut[0] = { x: 0, z: 0.5, y: 0, s: 1, farge: '#7c2d12' };
        for (let i = 0; i < 6; i++) {
            let p: [number, number];
            if (beat === 0) p = SPREDT[i];
            else if (beat <= 2) p = [-3.5 + i * 1.4, 5.6];
            else p = TEIG_PLASS[i];
            ut[i + 1] = { x: p[0], z: p[1], y: 0, s: 1, farge: JORD[(i + 1) % JORD.length] };
        }
    } else {
        for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2;
            ut[i] = {
                x: Math.sin(a) * 6.5,
                z: Math.cos(a) * 6.5,
                y: 0,
                s: 1,
                farge: KLAER[i % KLAER.length],
            };
        }
        if (beat >= 3) ut[16] = { x: 11, z: 3, y: 0, s: 1, farge: '#e2e8f0' };
        // «Kan tvinges»: to fra ringen går mot den som står utenfor.
        if (beat === 3) {
            ut[3] = { ...ut[3], x: 9.2, z: 1.6 };
            ut[4] = { ...ut[4], x: 9.4, z: 4.6 };
        }
        if (beat >= 4) ut[17] = { x: 0, z: -1, y: 0, s: 2.2, farge: '#111827' };
    }
    return ut;
}

/** Figurer som glir til plassen sin for beaten. Første bilde og ny modus hopper rett dit. */
function Figurer({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const o = useMemo(() => new THREE.Object3D(), []);
    const naa = useRef<Plass[] | null>(null);
    const forrigeModus = useRef<Modus | null>(null);
    const maal = useMemo(() => plasser(modus, beat), [modus, beat]);

    useEffect(() => {
        const f = new THREE.Color();
        const hud = new THREE.Color('#e8c39e');
        maal.forEach((p, i) => {
            kropp.current?.setColorAt(i, f.set(p.farge));
            hode.current?.setColorAt(i, hud);
        });
        if (kropp.current?.instanceColor) kropp.current.instanceColor.needsUpdate = true;
        if (hode.current?.instanceColor) hode.current.instanceColor.needsUpdate = true;
    }, [maal]);

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const k = kropp.current;
        const h = hode.current;
        if (!k || !h) return;
        if (!naa.current || forrigeModus.current !== modus) {
            naa.current = maal.map((p) => ({ ...p }));
            forrigeModus.current = modus;
        }
        naa.current.forEach((p, i) => {
            const m = maal[i];
            // Nye figurer dukker opp på plassen sin, de glir ikke inn fra midten.
            if (p.s < 0.02 && m.s > 0) {
                p.x = m.x;
                p.z = m.z;
                p.y = m.y;
            }
            p.x = damp(p.x, m.x, 3, dt);
            p.z = damp(p.z, m.z, 3, dt);
            p.y = damp(p.y, m.y, 4, dt);
            p.s = damp(p.s, m.s, 5, dt);
            const s = Math.max(0.0001, p.s);
            o.position.set(p.x, p.y + 0.55 * s, p.z);
            o.scale.setScalar(s);
            o.updateMatrix();
            k.setMatrixAt(i, o.matrix);
            o.position.set(p.x, p.y + 1.42 * s, p.z);
            o.updateMatrix();
            h.setMatrixAt(i, o.matrix);
        });
        k.instanceMatrix.needsUpdate = true;
        h.instanceMatrix.needsUpdate = true;
    });

    return (
        <>
            <instancedMesh ref={kropp} args={[undefined, undefined, N]} frustumCulled={false}>
                <capsuleGeometry args={[0.26, 0.62, 4, 12]} />
                <meshStandardMaterial roughness={0.85} />
            </instancedMesh>
            <instancedMesh ref={hode} args={[undefined, undefined, N]} frustumCulled={false}>
                <sphereGeometry args={[0.18, 32, 24]} />
                <meshStandardMaterial roughness={0.7} />
            </instancedMesh>
        </>
    );
}

/** En gruppe som vokser fram eller krymper bort. Første bilde hopper rett til målet. */
function Vis({
    synlig,
    playing,
    children,
    position,
    akse = 'alle',
}: {
    synlig: boolean;
    playing: boolean;
    children: React.ReactNode;
    position?: [number, number, number];
    akse?: 'alle' | 'y';
}) {
    const ref = useRef<THREE.Group>(null);
    const s = useRef(-1);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const m = synlig ? 1 : 0;
        s.current = s.current < 0 ? m : damp(s.current, m, 4, dt);
        const x = Math.max(0.0001, s.current);
        if (akse === 'y') g.scale.set(1, x, 1);
        else g.scale.setScalar(x);
        g.visible = s.current > 0.01;
    });
    return (
        <group ref={ref} position={position}>
            {children}
        </group>
    );
}

function Traer() {
    const stamme = useRef<THREE.InstancedMesh>(null);
    const krone = useRef<THREE.InstancedMesh>(null);
    const plass = useMemo(() => {
        const p: [number, number, number][] = [];
        for (let i = 0; i < 46; i++) {
            const a = fro(i) * Math.PI * 2;
            const r = 29 + fro(i + 100) * 24;
            p.push([Math.sin(a) * r, Math.cos(a) * r, 0.8 + fro(i + 200) * 0.7]);
        }
        return p;
    }, []);
    useEffect(() => {
        const o = new THREE.Object3D();
        plass.forEach(([x, z, s], i) => {
            o.position.set(x, 0.9 * s, z);
            o.scale.setScalar(s);
            o.updateMatrix();
            stamme.current?.setMatrixAt(i, o.matrix);
            o.position.set(x, 2.9 * s, z);
            o.updateMatrix();
            krone.current?.setMatrixAt(i, o.matrix);
        });
        if (stamme.current) stamme.current.instanceMatrix.needsUpdate = true;
        if (krone.current) krone.current.instanceMatrix.needsUpdate = true;
    }, [plass]);
    return (
        <>
            <instancedMesh
                ref={stamme}
                args={[undefined, undefined, plass.length]}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.22, 0.3, 1.8, 6]} />
                <meshStandardMaterial color="#6b4423" />
            </instancedMesh>
            <instancedMesh
                ref={krone}
                args={[undefined, undefined, plass.length]}
                frustumCulled={false}
            >
                <coneGeometry args={[1.4, 3.4, 7]} />
                <meshStandardMaterial color="#2f6b3a" flatShading />
            </instancedMesh>
        </>
    );
}

function Hus({
    pos,
    b,
    h,
    d,
    farge = '#e7d8bd',
    tak = '#9a3412',
}: {
    pos: [number, number, number];
    b: number;
    h: number;
    d: number;
    farge?: string;
    tak?: string;
}) {
    return (
        <group position={pos}>
            <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[b, h, d]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh
                position={[0, h + b * 0.3, 0]}
                rotation={[0, Math.PI / 4, 0]}
                scale={[1, 1, d / b]}
            >
                <coneGeometry args={[b * 0.78, b * 0.6, 4]} />
                <meshStandardMaterial color={tak} flatShading />
            </mesh>
        </group>
    );
}

/** Et gjerde rundt et rektangel: stolper (instanser) og én planke per side. */
function Gjerde({ x0, z0, x1, z1 }: { x0: number; z0: number; x1: number; z1: number }) {
    const stolper = useRef<THREE.InstancedMesh>(null);
    const punkt = useMemo(() => {
        const p: [number, number][] = [];
        const nx = Math.max(2, Math.round((x1 - x0) / 1.2));
        const nz = Math.max(2, Math.round((z1 - z0) / 1.2));
        for (let i = 0; i <= nx; i++) {
            const x = x0 + ((x1 - x0) * i) / nx;
            p.push([x, z0], [x, z1]);
        }
        for (let i = 1; i < nz; i++) {
            const z = z0 + ((z1 - z0) * i) / nz;
            p.push([x0, z], [x1, z]);
        }
        return p;
    }, [x0, z0, x1, z1]);
    useEffect(() => {
        const o = new THREE.Object3D();
        punkt.forEach(([x, z], i) => {
            o.position.set(x, 0.6, z);
            o.updateMatrix();
            stolper.current?.setMatrixAt(i, o.matrix);
        });
        if (stolper.current) stolper.current.instanceMatrix.needsUpdate = true;
    }, [punkt]);
    const bx = x1 - x0;
    const bz = z1 - z0;
    return (
        <group>
            <instancedMesh
                ref={stolper}
                args={[undefined, undefined, punkt.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[0.18, 1.2, 0.18]} />
                <meshStandardMaterial color="#5b3a1e" />
            </instancedMesh>
            {[
                { p: [x0 + bx / 2, 0.85, z0], s: [bx, 0.12, 0.1] },
                { p: [x0 + bx / 2, 0.85, z1], s: [bx, 0.12, 0.1] },
                { p: [x0, 0.85, z0 + bz / 2], s: [0.1, 0.12, bz] },
                { p: [x1, 0.85, z0 + bz / 2], s: [0.1, 0.12, bz] },
            ].map((r, i) => (
                <mesh key={i} position={r.p as [number, number, number]}>
                    <boxGeometry args={r.s as [number, number, number]} />
                    <meshStandardMaterial color="#7c5130" />
                </mesh>
            ))}
        </group>
    );
}

/** En tynn stang mellom to punkter (lenkene fra figurene til pengene). */
function Stang({ a, b, farge }: { a: THREE.Vector3; b: THREE.Vector3; farge: string }) {
    const { pos, quat, len } = useMemo(() => {
        const d = b.clone().sub(a);
        const q = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), d.clone().normalize());
        return { pos: a.clone().add(d.multiplyScalar(0.5)), quat: q, len: b.distanceTo(a) };
    }, [a, b]);
    return (
        <mesh position={pos} quaternion={quat}>
            <cylinderGeometry args={[0.05, 0.05, len, 6]} />
            <meshStandardMaterial color={farge} metalness={0.6} roughness={0.4} />
        </mesh>
    );
}

const MYNTER: { x: number; h: number }[] = [
    { x: -5, h: 1.6 },
    { x: 0, h: 0.6 },
    { x: 5, h: 2.4 },
];

function kameraFor(modus: Modus, beat: number, t: number) {
    const drift = Math.min(t, 12);
    if (modus === 'natur') {
        if (beat === 0) return { pos: v(17 - drift * 0.3, 12, 20 - drift * 0.2), se: v(0, 1, 0) };
        if (beat === 1) return { pos: v(13 - drift * 0.2, 5.5, 15), se: v(0, 1, 0) };
        return { pos: v(14, 8, 20), se: v(-12, 2, -14) };
    }
    if (modus === 'lenker') {
        if (beat === 0) return { pos: v(16 - drift * 0.3, 10, 20), se: v(0, 2, -2) };
        if (beat === 1) return { pos: v(8, 6, 13), se: v(0, 2, 0) };
        if (beat === 2) return { pos: v(0, 24, 28), se: v(0, 0, -2) };
        return { pos: v(5, 2.2, 10), se: v(0, 2.6, 0) };
    }
    if (modus === 'gjerdet') {
        if (beat === 0) return { pos: v(13 - drift * 0.2, 6, 15), se: v(0, 1, 0) };
        if (beat === 1) return { pos: v(6, 3.5, 13), se: v(0, 1.4, 2) };
        if (beat === 2) return { pos: v(-9, 4.5, 13), se: v(0, 1.4, 1) };
        return { pos: v(0, 28, 26), se: v(-1, 0, -2) };
    }
    if (beat === 0) return { pos: v(0, 9, 15), se: v(0, 1, 0) };
    if (beat === 1) return { pos: v(5, 5, 20), se: v(0, 6, -10) };
    if (beat === 2) return { pos: v(0, 6, 14), se: v(0, 2.6, 0) };
    if (beat === 3) return { pos: v(15, 5, 13), se: v(7, 1, 2) };
    return { pos: v(0, 4.5, 13), se: v(0, 3, -1) };
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b, t) => kameraFor(modus, b, t), beat, playing);
    const kveld = modus === 'torget';
    const tavle = useRef<THREE.Group>(null);
    const tavleMat = useRef<THREE.MeshStandardMaterial>(null);
    const ild = useRef<THREE.PointLight>(null);
    const forsteTavle = useRef(true);

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (modus !== 'torget') return;
        const g = tavle.current;
        if (g) {
            const m = beat <= 1 ? v(0, 10.6, -16) : beat >= 4 ? v(0, 5, -3.4) : v(0, 3.4, 0);
            if (forsteTavle.current) g.position.copy(m);
            else g.position.lerp(m, 1 - Math.exp(-2.5 * dt));
            forsteTavle.current = false;
            g.visible = beat === 1 || beat === 2 || beat >= 4;
        }
        if (tavleMat.current) {
            const c = beat === 1 || beat >= 4 ? '#7f1d1d' : '#facc15';
            tavleMat.current.emissive.set(c);
        }
        if (ild.current)
            ild.current.intensity = damp(ild.current.intensity, beat >= 4 ? 8 : 30, 3, dt || 0.016);
    });

    const bakgrunn = kveld ? '#4a5b82' : modus === 'lenker' ? '#dbe4ee' : '#cde6f4';
    const bakke = kveld ? '#3f5a35' : '#7fae5a';

    const lenkePunkter = useMemo(
        () =>
            SOKKEL.map((h, i) => {
                const x = -7 + i * 2;
                const nær = MYNTER.reduce((a, m) =>
                    Math.abs(m.x - x) < Math.abs(a.x - x) ? m : a
                );
                return { a: v(x, h + 0.7, 0), b: v(nær.x, nær.h, -3) };
            }),
        []
    );

    return (
        <>
            <color attach="background" args={[bakgrunn]} />
            <fog attach="fog" args={[bakgrunn, 40, 110]} />
            <hemisphereLight args={[kveld ? '#8aa0d0' : '#ffffff', '#4b5a3a', kveld ? 1.0 : 1.0]} />
            <directionalLight position={[20, 30, 10]} intensity={kveld ? 0.75 : 1.3} />

            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[80, 48]} />
                <meshStandardMaterial color={bakke} />
            </mesh>
            {[
                [-40, -40, 14],
                [42, -36, 11],
                [-48, 10, 10],
            ].map(([x, z, r], i) => (
                <mesh key={i} position={[x, -r * 0.55, z]} scale={[1, 0.6, 1]}>
                    <sphereGeometry args={[r, 24, 16]} />
                    <meshStandardMaterial color={kveld ? '#35502f' : '#6f9c4d'} />
                </mesh>
            ))}
            <Traer />

            <Figurer modus={modus} beat={beat} playing={playing} />

            {/* natur: likeverdige (lyse ringer), og byen langt borte som kommer */}
            <Vis synlig={modus === 'natur' && beat === 1} playing={playing}>
                {NATUR_PLASS.map(([x, z], i) => (
                    <mesh key={i} position={[x, 0.04, z]} rotation={[-Math.PI / 2, 0, 0]}>
                        <ringGeometry args={[0.7, 0.95, 32]} />
                        <meshBasicMaterial color="#fef3c7" />
                    </mesh>
                ))}
            </Vis>
            <Vis
                synlig={modus === 'natur' && beat >= 2}
                playing={playing}
                akse="y"
                position={[-24, 0, -26]}
            >
                {[
                    [0, 0, 3, 3, 3],
                    [4, 1, 2.5, 4, 2.5],
                    [-4, 2, 3, 2.5, 3],
                    [1, -4, 4, 5, 3],
                    [-3, -5, 2.5, 3, 2.5],
                ].map(([x, z, b, h, d], i) => (
                    <Hus key={i} pos={[x, 0, z]} b={b} h={h} d={d} farge="#9ca3af" tak="#4b5563" />
                ))}
            </Vis>

            {/* lenker: landsbyen med hus, penger og sokler */}
            <Vis synlig={modus === 'lenker'} playing={playing} akse="y">
                {[
                    [-8, -8, 3, 2.5, 3],
                    [-2, -9, 5, 4.5, 4],
                    [5, -8, 2.5, 2, 2.5],
                    [10, -7, 2, 1.6, 2],
                    [-12, -4, 2, 1.6, 2],
                ].map(([x, z, b, h, d], i) => (
                    <Hus key={i} pos={[x, 0, z]} b={b} h={h} d={d} />
                ))}
                {SOKKEL.map((h, i) =>
                    h > 0 ? (
                        <mesh key={i} position={[-7 + i * 2, h / 2, 0]}>
                            <boxGeometry args={[1.2, h, 1.2]} />
                            <meshStandardMaterial color="#d6d3d1" />
                        </mesh>
                    ) : null
                )}
                {MYNTER.map((m, i) => (
                    <mesh key={i} position={[m.x, m.h / 2, -3]}>
                        <cylinderGeometry args={[0.55, 0.55, m.h, 20]} />
                        <meshStandardMaterial color="#eab308" metalness={0.5} roughness={0.35} />
                    </mesh>
                ))}
            </Vis>
            <Vis synlig={modus === 'lenker' && beat >= 1} playing={playing}>
                {lenkePunkter.map((l, i) => (
                    <Stang key={i} a={l.a} b={l.b} farge="#334155" />
                ))}
            </Vis>
            <Vis synlig={modus === 'lenker' && beat === 2} playing={playing} akse="y">
                <mesh position={[0, 0.6, -2]}>
                    <cylinderGeometry args={[15, 15, 1.2, 48, 1, true]} />
                    <meshStandardMaterial
                        color="#a8a29e"
                        emissive="#16a34a"
                        emissiveIntensity={0.35}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            </Vis>

            {/* gjerdet: den første teigen med skiltet, så flere teiger og et stort hus */}
            <Vis synlig={modus === 'gjerdet'} playing={playing} akse="y">
                <Gjerde x0={-3} z0={-3} x1={3} z1={3} />
                <group position={[3.6, 0, 3.6]}>
                    <mesh position={[0, 0.9, 0]}>
                        <boxGeometry args={[0.15, 1.8, 0.15]} />
                        <meshStandardMaterial color="#5b3a1e" />
                    </mesh>
                    <mesh position={[0, 1.7, 0.1]}>
                        <boxGeometry args={[1.4, 0.8, 0.08]} />
                        <meshStandardMaterial color="#fef3c7" />
                    </mesh>
                </group>
            </Vis>
            <Vis synlig={modus === 'gjerdet' && beat >= 3} playing={playing} akse="y">
                <Gjerde x0={-17} z0={-13} x1={-5} z1={-1} />
                <Hus pos={[-11, 0, -7]} b={5} h={4.5} d={4} />
                <Gjerde x0={6} z0={-2} x1={10} z1={2} />
                <Gjerde x0={11} z0={4} x1={15} z1={8} />
                <Hus pos={[9, 0, -1]} b={1.4} h={1.1} d={1.4} />
                <Hus pos={[14, 0, 5]} b={1.4} h={1.1} d={1.4} />
            </Vis>

            {/* torget: ilden i midten, tårnet med loven som tvinges på folk, og husene rundt */}
            <Vis synlig={kveld} playing={playing}>
                <mesh position={[0, 0.5, 0]}>
                    <coneGeometry args={[0.8, 1.6, 8]} />
                    <meshStandardMaterial
                        color="#f97316"
                        emissive="#f97316"
                        emissiveIntensity={1.4}
                    />
                </mesh>
                <pointLight
                    ref={ild}
                    position={[0, 2.5, 0]}
                    color="#fdba74"
                    intensity={30}
                    distance={24}
                />
                {Array.from({ length: 7 }, (_, i) => {
                    const a = (i / 7) * Math.PI * 2 + 0.4;
                    return (
                        <Hus
                            key={i}
                            pos={[Math.sin(a) * 16, 0, Math.cos(a) * 16 - 2]}
                            b={2.6}
                            h={2.2}
                            d={2.6}
                            farge="#cbbd9f"
                            tak="#7c2d12"
                        />
                    );
                })}
            </Vis>
            <Vis synlig={kveld && beat === 1} playing={playing} akse="y" position={[0, 0, -16]}>
                <mesh position={[0, 4.5, 0]}>
                    <boxGeometry args={[2.6, 9, 2.6]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
            </Vis>
            <group ref={tavle} visible={false}>
                <mesh>
                    <boxGeometry args={[2.2, 2.8, 0.3]} />
                    <meshStandardMaterial
                        ref={tavleMat}
                        color="#e7e5e4"
                        emissive="#facc15"
                        emissiveIntensity={0.45}
                    />
                </mesh>
                {[0.7, 0.2, -0.3, -0.8].map((y) => (
                    <mesh key={y} position={[0, y, 0.17]}>
                        <boxGeometry args={[1.5, 0.12, 0.02]} />
                        <meshBasicMaterial color="#57534e" />
                    </mesh>
                ))}
            </group>
        </>
    );
}

interface Kort {
    over: string;
    tekst: string;
    farge?: string;
}

const KORT: Record<Modus, Kort[]> = {
    natur: [
        { over: 'Rousseau mente:', tekst: 'Mennesket er godt fra naturens side' },
        { over: 'Født fri', tekst: 'Frie og likeverdige: alle like mye verdt' },
        { over: 'Rousseau mente:', tekst: 'Kulturen har fordervet mennesket', farge: '#b91c1c' },
    ],
    lenker: [
        { over: 'Bundet av', tekst: 'Regler, eiendom, penger og rang' },
        { over: 'Rousseau mente:', tekst: 'Laget av oss selv, ikke av naturen', farge: '#334155' },
        {
            over: 'Locke mente:',
            tekst: 'Samfunnet er en god avtale som beskytter oss',
            farge: '#15803d',
        },
        {
            over: 'Rousseau mente:',
            tekst: 'Samfunnet gjør oss ofte ufrie og misunnelige',
            farge: '#b91c1c',
        },
    ],
    gjerdet: [
        { over: 'Skiltet på gjerdet', tekst: 'Dette er mitt.' },
        { over: 'Folk tror på ham', tekst: 'Enfoldig betyr godtroende' },
        {
            over: 'Rousseau skrev i 1755:',
            tekst: 'Han var den egentlige grunnleggeren av samfunnet',
        },
        { over: 'Med eiendom kom', tekst: 'Ulikhet, grådighet og strid', farge: '#b91c1c' },
    ],
    torget: [
        { over: 'Rousseau:', tekst: 'Nøkkelen til frihet' },
        { over: 'Ufri', tekst: 'En lov som andre tvinger på deg', farge: '#b91c1c' },
        { over: 'Fri', tekst: 'En lov du selv har vært med på å lage', farge: '#15803d' },
        {
            over: 'Rousseau skrev:',
            tekst: 'Den som ikke vil følge allmennviljen, kan tvinges til å være fri',
        },
        {
            over: 'Strid helt til i dag',
            tekst: 'Farlige ledere har misbrukt tanken til å undertrykke folk',
            farge: '#b91c1c',
        },
    ],
};

export function RousseauDalen({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'natur';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = KORT[modus];
    const kort = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [20, 10, 24] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute inset-0 pointer-events-none">
                <Flate>
                    <div className="absolute" style={{ left: 24, top: 22, width: 400 }}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`${modus}-${beat}`}
                                initial={{ opacity: 0, x: -24 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -12 }}
                                transition={{ type: 'spring', stiffness: 170, damping: 22 }}
                                className="rounded-2xl bg-white/95 shadow-xl px-5 py-3"
                                style={{ borderLeft: `10px solid ${kort.farge ?? '#0f766e'}` }}
                            >
                                <div className="text-lg font-bold text-slate-500">{kort.over}</div>
                                <div className="text-2xl font-black text-slate-900 leading-tight">
                                    {kort.tekst}
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </Flate>
            </div>
        </div>
    );
}

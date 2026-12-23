import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, frø, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Gesandtskapskvartalet i Beijing, sommeren 1900. Ingen vold vises: bare barrikaden,
 * menneskemengdene og byen.
 * - «natt»: byen i mørke, barrikaden, utsendingene inne og bokserne utenfor.
 * - «beleiring»: kvartalet ovenfra, de kinesiske kristne som flyktet inn, ringen rundt.
 * - «befrielse»: den internasjonale hæren, porten 14. august, plyndringen og den tomme byen.
 */

type Modus = 'natt' | 'beleiring' | 'befrielse';

// Kvartalet: murer rundt x -16..16, z -16..6. Gata ut går mot +z, gjennom barrikaden.
const KV = { v: -16, h: 16, bak: -16, fram: 6 };
const BYMUR_Z = 48;

type Kam = { pos: THREE.Vector3; se: THREE.Vector3 };

function kameraFor(modus: Modus) {
    return (beat: number, t: number): Kam => {
        if (modus === 'natt') {
            switch (beat) {
                case 0:
                    return { pos: v(24 - rolig(t) * 0.3, 18, 44), se: v(0, 0, 6) };
                case 1:
                    return { pos: v(4, 4.5, -1.5), se: v(0, 1, 7) };
                case 2:
                    return { pos: v(-24, 20, 16), se: v(0, 1, -6) };
                default:
                    return { pos: v(0, 6.5, -3), se: v(0, 1.4, 16) };
            }
        }
        if (modus === 'beleiring') {
            switch (beat) {
                case 0:
                    return { pos: v(0, 60, 24), se: v(0, 0, -5) };
                case 1:
                    return { pos: v(17, 22, 17), se: v(0, 0, -4) };
                case 2:
                    return { pos: v(-42, 46, 50), se: v(0, 0, -4) };
                default:
                    return { pos: v(5, 4.5, -0.5), se: v(0, 1.2, 10) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(20, 22, 110), se: v(0, 4, 62) };
            case 1:
                return { pos: v(26, 18, 68), se: v(0, 2, 36) };
            case 2:
                return { pos: v(24, 16, 36), se: v(0, 1, 14) };
            default:
                return { pos: v(-42, 34, 72), se: v(0, 3, 20) };
        }
    };
}

/** Et hus med valmtak (pyramide strukket til rektangel). */
function Hus({
    x,
    z,
    b,
    d,
    h = 3.2,
    vegg,
    tak,
}: {
    x: number;
    z: number;
    b: number;
    d: number;
    h?: number;
    vegg: string;
    tak: string;
}) {
    const takGeo = useMemo(() => {
        const g = new THREE.ConeGeometry(1, 1, 4);
        g.rotateY(Math.PI / 4);
        return g;
    }, []);
    const k = 1 / Math.SQRT1_2;
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[b, h, d]} />
                <meshStandardMaterial color={vegg} flatShading />
            </mesh>
            <mesh
                geometry={takGeo}
                position={[0, h + 0.9, 0]}
                scale={[((b + 1.2) / 2) * k, 1.8, ((d + 1.2) / 2) * k]}
            >
                <meshStandardMaterial color={tak} flatShading />
            </mesh>
        </group>
    );
}

/** Mur som en boks fra (x1,z1) til (x2,z2). */
function Mur({
    x1,
    z1,
    x2,
    z2,
    h,
    t = 0.6,
    farge,
}: {
    x1: number;
    z1: number;
    x2: number;
    z2: number;
    h: number;
    t?: number;
    farge: string;
}) {
    const b = Math.max(Math.abs(x2 - x1), t);
    const d = Math.max(Math.abs(z2 - z1), t);
    return (
        <mesh position={[(x1 + x2) / 2, h / 2, (z1 + z2) / 2]}>
            <boxGeometry args={[b, h, d]} />
            <meshStandardMaterial color={farge} flatShading />
        </mesh>
    );
}

/** Barrikaden i gata: sandsekker, to veltede kjerrer og løse dører. Åpnes ved å skyve halvdelene til side. */
function Barrikade({ åpen, playing }: { åpen: boolean; playing: boolean }) {
    const venstre = useRef<THREE.Group>(null);
    const høyre = useRef<THREE.Group>(null);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mål = åpen ? 3.6 : 0;
        for (const [g, s] of [
            [venstre.current, -1],
            [høyre.current, 1],
        ] as const) {
            if (!g) continue;
            g.position.x = forste.current ? s * mål : damp(g.position.x, s * mål, 1.2, dt);
        }
        forste.current = false;
    });
    const sekker = useMemo(() => {
        const ut: [number, number, number][] = [];
        for (let rad = 0; rad < 3; rad++)
            for (let i = 0; i < 4; i++)
                ut.push([0.42 + i * 0.74 + (rad % 2) * 0.3, 0.22 + rad * 0.4, 0]);
        return ut;
    }, []);
    const halvdel = (s: 1 | -1) => (
        <>
            {sekker.map(([x, y, z], i) => (
                <mesh
                    key={i}
                    position={[s * x, y, z + frø(i * 7) * 0.12]}
                    rotation={[0, frø(i) * 0.3 - 0.15, 0]}
                >
                    <boxGeometry args={[0.72, 0.38, 0.55]} />
                    <meshStandardMaterial color="#cbb68c" flatShading />
                </mesh>
            ))}
            {/* Veltet kjerre */}
            <group position={[s * 1.6, 1.55, 0.7]} rotation={[0.25, 0, s * 0.35]}>
                <mesh>
                    <boxGeometry args={[2.2, 0.5, 1.1]} />
                    <meshStandardMaterial color="#7c5a3a" flatShading />
                </mesh>
                <mesh position={[0, -0.1, 0.65]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.55, 0.55, 0.14, 14]} />
                    <meshStandardMaterial color="#4a3526" flatShading />
                </mesh>
            </group>
            {/* Dør revet løs, lent mot sekkene */}
            <mesh position={[s * 2.6, 1, -0.4]} rotation={[-0.35, s * 0.2, 0]}>
                <boxGeometry args={[1, 2, 0.12]} />
                <meshStandardMaterial color="#8a4b2a" flatShading />
            </mesh>
        </>
    );
    return (
        <group position={[0, 0, KV.fram + 0.6]}>
            <group ref={venstre}>{halvdel(-1)}</group>
            <group ref={høyre}>{halvdel(1)}</group>
        </group>
    );
}

type Plass = (i: number, t: number) => [number, number, number] | null;

/**
 * Mange enkle figurer (kropp + hode) som instanser. `plass` gir posisjonen per figur,
 * eller null for skjult. `fakkel` gir en lysende flamme over hver tredje.
 */
function Figurer({
    antall,
    kropp,
    hode = '#d6b08a',
    plass,
    beat,
    playing,
    fakkel,
}: {
    antall: number;
    kropp: string;
    hode?: string;
    plass: Plass;
    beat: number;
    playing: boolean;
    fakkel?: boolean;
}) {
    const k = useRef<THREE.InstancedMesh>(null);
    const h = useRef<THREE.InstancedMesh>(null);
    const f = useRef<THREE.InstancedMesh>(null);
    const m = useMemo(() => new THREE.Matrix4(), []);
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        for (let i = 0; i < antall; i++) {
            const p = plass(i, tid.current);
            const s = p ? 1 : 0;
            const [x, y, z] = p ?? [0, -50, 0];
            m.makeScale(s, s, s).setPosition(x, y + 0.6, z);
            k.current?.setMatrixAt(i, m);
            m.makeScale(s, s, s).setPosition(x, y + 1.45, z);
            h.current?.setMatrixAt(i, m);
            const sf = p && i % 3 === 0 ? 1 : 0;
            m.makeScale(sf, sf, sf).setPosition(x + 0.35, y + 2.15, z);
            f.current?.setMatrixAt(i, m);
        }
        for (const r of [k, h, f]) if (r.current) r.current.instanceMatrix.needsUpdate = true;
    });
    return (
        <>
            <instancedMesh ref={k} args={[undefined, undefined, antall]} frustumCulled={false}>
                <cylinderGeometry args={[0.24, 0.32, 1.2, 8]} />
                <meshStandardMaterial color={kropp} flatShading />
            </instancedMesh>
            <instancedMesh ref={h} args={[undefined, undefined, antall]} frustumCulled={false}>
                <sphereGeometry args={[0.24, 16, 12]} />
                <meshStandardMaterial color={hode} />
            </instancedMesh>
            {fakkel && (
                <instancedMesh ref={f} args={[undefined, undefined, antall]} frustumCulled={false}>
                    <sphereGeometry args={[0.16, 8, 6]} />
                    <meshStandardMaterial
                        color="#fbbf24"
                        emissive="#f59e0b"
                        emissiveIntensity={2}
                    />
                </instancedMesh>
            )}
        </>
    );
}

/** Byporten i bymuren. Portfløyene svinger opp når `åpen`. */
function Byport({ åpen, playing }: { åpen: boolean; playing: boolean }) {
    const v1 = useRef<THREE.Group>(null);
    const v2 = useRef<THREE.Group>(null);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mål = åpen ? 1.45 : 0;
        if (v1.current && v2.current) {
            const a = forste.current ? mål : damp(v1.current.rotation.y, mål, 1.4, dt);
            v1.current.rotation.y = a;
            v2.current.rotation.y = -a;
        }
        forste.current = false;
    });
    const mur = '#8d877c';
    return (
        <group position={[0, 0, BYMUR_Z]}>
            <Mur x1={-60} z1={0} x2={-4} z2={0} h={8} t={4} farge={mur} />
            <Mur x1={4} z1={0} x2={60} z2={0} h={8} t={4} farge={mur} />
            {/* Porttårnet over åpningen */}
            <mesh position={[0, 9.6, 0]}>
                <boxGeometry args={[12, 3.2, 5]} />
                <meshStandardMaterial color="#a33a2c" flatShading />
            </mesh>
            <mesh position={[0, 12, 0]}>
                <boxGeometry args={[14, 1.2, 6.4]} />
                <meshStandardMaterial color="#3f3a36" flatShading />
            </mesh>
            <mesh position={[0, 4, 0]}>
                <boxGeometry args={[8, 0.01, 0.01]} />
                <meshStandardMaterial color={mur} />
            </mesh>
            <group ref={v1} position={[-4, 0, 1.6]}>
                <mesh position={[2, 3, 0]}>
                    <boxGeometry args={[4, 6, 0.4]} />
                    <meshStandardMaterial color="#5b3a22" flatShading />
                </mesh>
            </group>
            <group ref={v2} position={[4, 0, 1.6]}>
                <mesh position={[-2, 3, 0]}>
                    <boxGeometry args={[4, 6, 0.4]} />
                    <meshStandardMaterial color="#5b3a22" flatShading />
                </mesh>
            </group>
        </group>
    );
}

/** Røyk som stiger rolig fra noen av husene i byen. Ingen flammer. */
function Røyk({ vis, playing }: { vis: boolean; playing: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const m = useMemo(() => new THREE.Matrix4(), []);
    const tid = useRef(0);
    const styrke = useRef(vis ? 1 : 0);
    const N = 30;
    const kilder: [number, number][] = [
        [-14, 26],
        [14, 16],
        [-22, 38],
    ];
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        tid.current += dt;
        styrke.current = damp(styrke.current, vis ? 1 : 0, 0.8, dt || 0.016);
        const im = ref.current;
        if (!im) return;
        for (let i = 0; i < N; i++) {
            const [kx, kz] = kilder[i % kilder.length];
            const u = (tid.current * 0.1 + frø(i)) % 1;
            const s = (0.8 + u * 2.6) * styrke.current + 0.001;
            m.makeScale(s, s, s).setPosition(
                kx + u * 4 + frø(i + 9) - 0.5,
                4 + u * 16,
                kz + frø(i + 3) - 0.5
            );
            im.setMatrixAt(i, m);
        }
        im.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#57534e" transparent opacity={0.6} flatShading />
        </instancedMesh>
    );
}

/** Kasser stablet på kjerrer ved husene i byen: plyndringen, vist som ting som bæres ut. */
function Kasser({ vis }: { vis: boolean }) {
    const plasser = useMemo(() => {
        const ut: [number, number, number][] = [];
        [
            [-8.2, 16],
            [8.2, 25],
            [-8.2, 33],
            [8.2, 13],
        ].forEach(([x, z], k) => {
            for (let i = 0; i < 5; i++)
                ut.push([
                    x + (i % 3) * 0.8 - 0.8,
                    0.35 + Math.floor(i / 3) * 0.7,
                    z + frø(k * 5 + i) * 0.6,
                ]);
        });
        return ut;
    }, []);
    if (!vis) return null;
    return (
        <>
            {plasser.map((p, i) => (
                <mesh key={i} position={p} rotation={[0, frø(i) * 0.6, 0]}>
                    <boxGeometry args={[0.7, 0.6, 0.6]} />
                    <meshStandardMaterial color={i % 4 === 0 ? '#b45309' : '#92400e'} flatShading />
                </mesh>
            ))}
        </>
    );
}

// --- Plasseringer for menneskemengdene -------------------------------------------------

/** Bokserne i gata utenfor barrikaden. Tett og utellbar. */
const mengdeGata: Plass = (i) => {
    const rad = Math.floor(i / 12);
    const kol = i % 12;
    return [
        -6.2 + kol * 1.1 + (frø(i) - 0.5) * 0.7,
        0,
        9.5 + rad * 1.2 + (frø(i + 50) - 0.5) * 0.6,
    ];
};

/** Bokserne i en ring rundt hele kvartalet. */
const mengdeRing: Plass = (i) => {
    const N = 140;
    const u = (i % N) / N;
    const omkrets = 2 * (KV.h - KV.v + 8) + 2 * (KV.fram - KV.bak + 8);
    let s = u * omkrets;
    const bred = KV.h - KV.v + 8;
    const dyp = KV.fram - KV.bak + 8;
    const ut = 2.6 + frø(i) * 2.2;
    let x: number;
    let z: number;
    if (s < bred) {
        x = KV.v - 4 + s;
        z = KV.fram + ut;
    } else if ((s -= bred) < dyp) {
        x = KV.h + ut;
        z = KV.fram + 4 - s;
    } else if ((s -= dyp) < bred) {
        x = KV.h + 4 - s;
        z = KV.bak - ut;
    } else {
        s -= bred;
        x = KV.v - ut;
        z = KV.bak - 4 + s;
    }
    return [x, 0, z];
};

/** De innestengte i gården inne i kvartalet. */
const gården: Plass = (i) => [
    -4.5 + (i % 8) * 1.25 + frø(i) * 0.4,
    0,
    -5.5 + Math.floor(i / 8) * 1.4 + frø(i + 3) * 0.4,
];

/** Forsvarerne bak barrikaden. */
const forsvarere: Plass = (i) => [-2.5 + i * 1, 0, KV.fram - 0.8];

/** Den internasjonale hæren i kolonne, fire i bredden, retning -z. */
function kolonne(start: number, fart: number, tak: number): Plass {
    return (i, t) => {
        const rad = Math.floor(i / 4);
        const kol = i % 4;
        return [-1.8 + kol * 1.2, 0, start + rad * 1.3 - Math.min(t * fart, tak)];
    };
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera(kameraFor(modus), beat, playing);

    const natt = modus === 'natt';
    const grå = modus === 'befrielse' && beat >= 3;
    const himmel = natt
        ? '#2c3b5e'
        : grå
          ? '#b9b3a8'
          : modus === 'beleiring'
            ? '#eadcbc'
            : '#f1d3ab';
    const bakke = natt ? '#6f6656' : '#b4a17d';
    const vegg = natt ? '#9c917e' : '#d8c8a8';
    const tak = natt ? '#5b6478' : '#4b5563';

    // Hvem som vises, per modus og beat.
    let bokserne: Plass | null = null;
    if (natt && beat >= 3) bokserne = mengdeGata;
    if (modus === 'beleiring' && beat >= 2) bokserne = beat >= 3 ? mengdeGata : mengdeRing;
    if (modus === 'befrielse' && beat === 0) bokserne = mengdeRing;

    const kristne: Plass | null = modus === 'beleiring' && beat >= 1 && beat <= 2 ? gården : null;

    // De innestengte: bak barrikaden, og ute i gata når de er satt fri.
    const vakter: Plass | null =
        (natt && beat >= 1) || (modus === 'beleiring' && beat !== 1)
            ? forsvarere
            : modus === 'befrielse' && beat === 2
              ? (i) => [-4 + (i % 10) * 0.9, 0, 9 + Math.floor(i / 10) * 1.1]
              : null;

    let hæren: Plass | null = null;
    if (modus === 'befrielse') {
        if (beat === 0) hæren = kolonne(66, 0.8, 8);
        else if (beat === 1) hæren = kolonne(44, 1.4, 14);
        else if (beat === 2)
            hæren = (i, t) => {
                // Noen står ved kassene ved husene, resten i gata.
                if (i % 5 === 0) {
                    const k = Math.floor(i / 5) % 4;
                    const [x, z] = [
                        [-6.6, 16],
                        [6.6, 25],
                        [-6.6, 33],
                        [6.6, 13],
                    ][k];
                    return [x, 0, z + Math.floor(i / 20) * 0.9];
                }
                return kolonne(16, 0.4, 2)(i, t);
            };
    }

    const lanterner: [number, number, number][] = [
        [-6.2, 2.6, -8],
        [6.2, 2.6, -8],
        [-6.4, 2.6, 0.6],
        [6.4, 2.6, 0.6],
        [-3.4, 2.9, KV.fram + 0.4],
        [3.4, 2.9, KV.fram + 0.4],
        [-9, 2.6, 20],
        [9, 2.6, 30],
    ];

    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, natt ? 70 : 110, natt ? 180 : 260]} />
            <ambientLight intensity={natt ? 0.95 : 0.8} />
            <hemisphereLight
                args={[
                    natt ? '#9fb2d8' : '#fff1d6',
                    natt ? '#3b3326' : '#8b7d64',
                    natt ? 0.9 : 1.1,
                ]}
            />
            <directionalLight
                position={[-30, 40, 20]}
                intensity={natt ? 0.55 : grå ? 0.7 : 1.25}
                color={natt ? '#c4d2ff' : '#ffe2b8'}
            />
            {/* Bakken, gata og veien ut av byen */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[320, 320]} />
                <meshStandardMaterial
                    color={bakke}
                    emissive={natt ? '#1f2433' : '#000000'}
                    emissiveIntensity={0.4}
                />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 60]}>
                <planeGeometry args={[7, 110]} />
                <meshStandardMaterial color={natt ? '#837a68' : '#cdb991'} />
            </mesh>

            {/* Kvartalet: murer rundt, åpning for gata midt på forsiden */}
            <Mur x1={KV.v} z1={KV.bak} x2={KV.h} z2={KV.bak} h={2.6} farge={vegg} />
            <Mur x1={KV.v} z1={KV.bak} x2={KV.v} z2={KV.fram} h={2.6} farge={vegg} />
            <Mur x1={KV.h} z1={KV.bak} x2={KV.h} z2={KV.fram} h={2.6} farge={vegg} />
            <Mur x1={KV.v} z1={KV.fram} x2={-3} z2={KV.fram} h={2.6} farge={vegg} />
            <Mur x1={3} z1={KV.fram} x2={KV.h} z2={KV.fram} h={2.6} farge={vegg} />
            {modus === 'beleiring' && beat === 0 && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, (KV.bak + KV.fram) / 2]}>
                    <planeGeometry args={[KV.h - KV.v + 2, KV.fram - KV.bak + 2]} />
                    <meshStandardMaterial
                        color="#fde68a"
                        emissive="#facc15"
                        emissiveIntensity={0.5}
                        transparent
                        opacity={0.55}
                    />
                </mesh>
            )}

            {/* Husene inne i kvartalet */}
            <Hus x={-10} z={-10} b={7} d={5} vegg={vegg} tak={tak} />
            <Hus x={0} z={-12} b={7} d={4.5} vegg={vegg} tak={tak} />
            <Hus x={10} z={-10} b={7} d={5} vegg={vegg} tak={tak} />
            <Hus x={-11.5} z={-1} b={6} d={5} vegg={vegg} tak={tak} />
            <Hus x={11.5} z={-1} b={6} d={5} vegg={vegg} tak={tak} />

            {/* Byen utenfor, langs gata opp mot bymuren */}
            {[14, 24, 34].map((z, i) => (
                <group key={z}>
                    <Hus x={-13} z={z} b={8} d={7} vegg={natt ? '#8f8573' : '#cbb994'} tak={tak} />
                    <Hus
                        x={13}
                        z={z + 2}
                        b={8}
                        d={7}
                        vegg={natt ? '#8f8573' : '#cbb994'}
                        tak={tak}
                    />
                    <Hus
                        x={-26}
                        z={z + frø(i) * 4}
                        b={9}
                        d={8}
                        vegg={natt ? '#857b69' : '#c3b08a'}
                        tak={tak}
                    />
                    <Hus
                        x={26}
                        z={z + frø(i + 4) * 4}
                        b={9}
                        d={8}
                        vegg={natt ? '#857b69' : '#c3b08a'}
                        tak={tak}
                    />
                </group>
            ))}
            {[-30, 0, 30].map((x) => (
                <Hus
                    key={x}
                    x={x}
                    z={-28}
                    b={12}
                    d={8}
                    vegg={natt ? '#857b69' : '#c3b08a'}
                    tak={tak}
                />
            ))}

            <Byport åpen={modus === 'befrielse' && beat >= 1} playing={playing} />
            <Barrikade åpen={modus === 'befrielse' && beat >= 2} playing={playing} />

            {/* Lanterner i natten */}
            {natt &&
                lanterner.map((p, i) => (
                    <mesh key={i} position={p}>
                        <sphereGeometry args={[0.28, 12, 10]} />
                        <meshStandardMaterial
                            color="#fdba74"
                            emissive="#fb923c"
                            emissiveIntensity={2.2}
                        />
                    </mesh>
                ))}

            {bokserne && (
                <Figurer
                    antall={140}
                    kropp="#c2410c"
                    plass={bokserne}
                    beat={beat}
                    playing={playing}
                    fakkel={natt}
                />
            )}
            {kristne && (
                <Figurer
                    antall={30}
                    kropp="#3f6286"
                    plass={kristne}
                    beat={beat}
                    playing={playing}
                />
            )}
            {vakter && (
                <Figurer
                    antall={modus === 'befrielse' ? 30 : 6}
                    kropp="#1f2937"
                    plass={vakter}
                    beat={beat}
                    playing={playing}
                />
            )}
            {hæren && (
                <Figurer antall={60} kropp="#5b6b47" plass={hæren} beat={beat} playing={playing} />
            )}

            <Kasser vis={modus === 'befrielse' && beat >= 2} />
            <Røyk vis={modus === 'befrielse' && beat >= 3} playing={playing} />
        </>
    );
}

const OVERSKRIFT: Record<Modus, { tekst: string; rod?: boolean }[]> = {
    natt: [
        { tekst: 'Beijing, en sommernatt i 1900' },
        { tekst: 'En mur av sandsekker, kjerrer og dører' },
        { tekst: 'Inne: utsendinger fra mange land' },
        { tekst: 'Utenfor: bokserne', rod: true },
    ],
    beleiring: [
        { tekst: 'Gesandtskapskvartalet' },
        { tekst: 'Kinesiske kristne flyktet inn hit' },
        { tekst: 'Stengt inne i nesten to måneder', rod: true },
        { tekst: 'Bak barrikadene: de innestengte' },
    ],
    befrielse: [
        { tekst: 'En ny og større internasjonal hær' },
        { tekst: '14. august 1900: styrken bryter seg inn' },
        { tekst: 'Utlendingene fri. Byen plyndres.', rod: true },
        { tekst: 'Byen og befolkningen betalte', rod: true },
    ],
};

/** Merkelapper for gruppene i bildet, med fargen figurene har. */
const FORKLARING: Record<Modus, { farge: string; tekst: string; fra: number; til: number }[]> = {
    natt: [
        { farge: '#1f2937', tekst: 'De innestengte', fra: 1, til: 3 },
        { farge: '#c2410c', tekst: 'Bokserne', fra: 3, til: 3 },
    ],
    beleiring: [
        { farge: '#3f6286', tekst: 'Kinesiske kristne', fra: 1, til: 2 },
        { farge: '#1f2937', tekst: 'De innestengte', fra: 2, til: 3 },
        { farge: '#c2410c', tekst: 'Bokserne', fra: 2, til: 3 },
    ],
    befrielse: [
        { farge: '#5b6b47', tekst: 'Den internasjonale hæren', fra: 0, til: 2 },
        { farge: '#1f2937', tekst: 'De innestengte, nå fri', fra: 2, til: 2 },
    ],
};

export function BokserBeijing({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'natt';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const lister = OVERSKRIFT[modus];
    const o = lister[Math.min(beat, lister.length - 1)];
    const forklaring = FORKLARING[modus].filter((f) => beat >= f.fra && beat <= f.til);
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 500, position: [30, 24, 60] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute inset-x-0 top-[6%] flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={o.tekst}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: 0.3 }}
                        className="px-5 py-2 rounded-2xl shadow-xl font-display font-bold text-2xl md:text-4xl whitespace-nowrap"
                        style={{
                            background: o.rod ? '#b91c1c' : 'rgba(255,255,255,0.93)',
                            color: o.rod ? '#ffffff' : '#0f172a',
                        }}
                    >
                        {o.tekst}
                    </motion.div>
                </AnimatePresence>
            </div>
            {modus === 'natt' && beat === 2 && (
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="absolute left-[4%] bottom-[8%] p-5 rounded-3xl shadow-2xl"
                    style={{ background: 'rgba(255,255,255,0.95)', width: '19rem' }}
                >
                    <div className="text-xl font-bold" style={{ color: '#475569' }}>
                        Utsendinger fra
                    </div>
                    {[
                        'Storbritannia',
                        'Tyskland',
                        'Russland',
                        'Japan',
                        'og en rekke andre land',
                    ].map((l) => (
                        <div key={l} className="text-2xl font-black" style={{ color: '#0f172a' }}>
                            {l}
                        </div>
                    ))}
                </motion.div>
            )}
            {forklaring.length > 0 && (
                <div
                    className="absolute right-[3%] bottom-[6%] px-4 py-3 rounded-2xl shadow-xl flex flex-col gap-1"
                    style={{ background: 'rgba(255,255,255,0.93)' }}
                >
                    {forklaring.map((f) => (
                        <div
                            key={f.tekst}
                            className="flex items-center gap-3 text-2xl font-bold"
                            style={{ color: '#0f172a' }}
                        >
                            <span
                                className="inline-block rounded-full"
                                style={{ width: 22, height: 22, background: f.farge }}
                            />
                            <span>{f.tekst}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

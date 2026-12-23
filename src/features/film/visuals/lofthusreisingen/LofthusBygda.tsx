import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { avstandTilKurve, frø, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Agder-kysten i 3D: Lillesand, Arendal og Risør ved havet, Lofthus' gård like utenfor
 * Lillesand, elva med tømmer ned til Arendal og bygdene innover i landet. Fire moduser:
 * «arrest» (mars 1787: fanget i Lillesand, kjørt bort, blokka på Akershus), «gard» (hvem
 * Lofthus var), «tommer» (byens privilegier) og «samling» (fra underskrifter til opprør).
 */

type Modus = 'arrest' | 'gard' | 'tommer' | 'samling';

const LILLESAND = v(-40, 0, 31);
/** Der Lofthus står i Lillesand, litt unna vogna. */
const LOFTHUS_BY = v(-31, 0, 36.5);
const ARENDAL = v(40, 0, 30);
const RISOR = v(118, 0, 31);
const GARD = v(-55, 0, -6);
const FOGD = v(6, 0, 4);
/** Akershus ligger langt unna resten, bak tåka. */
const AKERSHUS = v(0, 0, -430);

const VEI = new THREE.CatmullRomCurve3([
    v(-40, 0, 33),
    v(-42, 0, 18),
    v(-50, 0, 4),
    v(-52, 0, -12),
    v(-40, 0, -40),
    v(-14, 0, -80),
    v(20, 0, -140),
    v(50, 0, -210),
]);
const ELV = new THREE.CatmullRomCurve3([
    v(70, 0, -200),
    v(62, 0, -130),
    v(58, 0, -70),
    v(50, 0, -20),
    v(48, 0, 15),
    v(48, 0, 44),
]);
const BEKK = new THREE.CatmullRomCurve3([
    v(-92, 0, -70),
    v(-74, 0, -30),
    v(-67, 0, -6),
    v(-64, 0, 20),
    v(-62, 0, 44),
]);

const GARDER: THREE.Vector3[] = [
    v(-20, 0, -42),
    v(14, 0, -30),
    v(-90, 0, -40),
    v(30, 0, -74),
    v(-44, 0, -84),
];
const VANDRING = new THREE.CatmullRomCurve3([
    v(-52, 0, -2),
    v(-36, 0, -30),
    v(-22, 0, -40),
    v(-4, 0, -36),
    v(12, 0, -32),
    v(22, 0, -54),
    v(28, 0, -72),
]);

const VEI_PTS = VEI.getSpacedPoints(120);
const VANDRING_PTS = VANDRING.getSpacedPoints(80);
const ELV_PTS = ELV.getSpacedPoints(120);
const BEKK_PTS = BEKK.getSpacedPoints(80);

const mat = {
    tre: new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.9, flatShading: true }),
    stein: new THREE.MeshStandardMaterial({ color: '#77716a', roughness: 1, flatShading: true }),
    skog: new THREE.MeshStandardMaterial({
        color: '#2f5a3a',
        emissive: '#10231a',
        roughness: 0.9,
        flatShading: true,
    }),
    vann: new THREE.MeshStandardMaterial({
        color: '#4f86a8',
        emissive: '#22465c',
        emissiveIntensity: 0.6,
        roughness: 0.4,
    }),
    vei: new THREE.MeshStandardMaterial({ color: '#b59c74', roughness: 1 }),
    seil: new THREE.MeshStandardMaterial({
        color: '#f1ece0',
        roughness: 0.9,
        side: THREE.DoubleSide,
    }),
    gull: new THREE.MeshStandardMaterial({
        color: '#eab308',
        emissive: '#a16207',
        emissiveIntensity: 0.6,
        metalness: 0.3,
        roughness: 0.4,
    }),
    tommer: new THREE.MeshStandardMaterial({ color: '#a77b4f', roughness: 0.9 }),
    papir: new THREE.MeshStandardMaterial({
        color: '#fffdf5',
        emissive: '#d8d2c0',
        emissiveIntensity: 0.4,
    }),
    jern: new THREE.MeshStandardMaterial({ color: '#3a3836', metalness: 0.6, roughness: 0.5 }),
    blokk: new THREE.MeshStandardMaterial({ color: '#5f5a54', roughness: 1, flatShading: true }),
    mur: new THREE.MeshStandardMaterial({ color: '#c4b9a6', roughness: 1 }),
    gulv: new THREE.MeshStandardMaterial({ color: '#d2c2a6', roughness: 1 }),
    lysglugg: new THREE.MeshStandardMaterial({
        color: '#fff7e0',
        emissive: '#fff1c4',
        emissiveIntensity: 1.1,
    }),
    hest: new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: 0.9, flatShading: true }),
    hud: new THREE.MeshStandardMaterial({ color: '#e5b996', roughness: 0.8 }),
    hatt: new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 0.9 }),
    lofthus: new THREE.MeshStandardMaterial({ color: '#5b3a1e', roughness: 0.9 }),
    soldat: new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.8 }),
    bonde: new THREE.MeshStandardMaterial({ color: '#6b6359', roughness: 0.9 }),
    staur: new THREE.MeshStandardMaterial({ color: '#8a6a44', roughness: 0.9 }),
};

/** Et flatt bånd langs en kurve (elv, vei, bekk). */
function Baand({
    kurve,
    bredde,
    y,
    materiale,
}: {
    kurve: THREE.CatmullRomCurve3;
    bredde: number;
    y: number;
    materiale: THREE.Material;
}) {
    const geo = useMemo(() => {
        const n = 160;
        const pos: number[] = [];
        const idx: number[] = [];
        for (let i = 0; i <= n; i++) {
            const u = i / n;
            const p = kurve.getPointAt(u);
            const t = kurve.getTangentAt(u);
            const nx = -t.z;
            const nz = t.x;
            const l = Math.hypot(nx, nz) || 1;
            pos.push(p.x + (nx / l) * bredde * 0.5, y, p.z + (nz / l) * bredde * 0.5);
            pos.push(p.x - (nx / l) * bredde * 0.5, y, p.z - (nz / l) * bredde * 0.5);
            if (i < n) {
                const a = i * 2;
                idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
            }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
    }, [kurve, bredde, y]);
    return <mesh geometry={geo} material={materiale} />;
}

interface Hus {
    x: number;
    z: number;
    b: number;
    d: number;
    h: number;
    r: number;
    vegg: string;
    tak: string;
}

function byhus(senter: THREE.Vector3, n: number, frøStart: number, unngaElv = false): Hus[] {
    const ut: Hus[] = [];
    for (let i = 0; ut.length < n && i < n * 6; i++) {
        const x = senter.x + (frø(frøStart + i) - 0.5) * 26;
        const z = senter.z - 9 + frø(frøStart + i + 50) * 12;
        if (unngaElv && Math.abs(x - 48) < 4) continue;
        if (ut.some((h) => Math.hypot(h.x - x, h.z - z) < 3.6)) continue;
        ut.push({
            x,
            z,
            b: 2.6,
            d: 2.2,
            h: 2,
            r: (frø(i + frøStart + 9) - 0.5) * 0.3,
            vegg: '#f3efe6',
            tak: '#a8442c',
        });
    }
    return ut;
}

const HUS: Hus[] = [
    ...byhus(LILLESAND, 16, 10),
    ...byhus(ARENDAL, 22, 100, true),
    ...byhus(RISOR, 14, 200),
    // Lofthus' gård: våningshus, låve og stabbur.
    { x: GARD.x, z: GARD.z - 5, b: 6, d: 3.4, h: 2.8, r: 0, vegg: '#8a3324', tak: '#4d5a3a' },
    { x: GARD.x + 9, z: GARD.z - 4, b: 5, d: 7, h: 3.6, r: 0.1, vegg: '#6b4a2e', tak: '#4d5a3a' },
    {
        x: GARD.x - 7,
        z: GARD.z - 2,
        b: 2.2,
        d: 2.2,
        h: 2.2,
        r: -0.2,
        vegg: '#8a5a32',
        tak: '#4d5a3a',
    },
    // Fogdgården: et stort, hvitt hus i to etasjer.
    { x: FOGD.x, z: FOGD.z, b: 9, d: 4.5, h: 5, r: 0, vegg: '#f6f2ea', tak: '#7a2e22' },
    { x: FOGD.x + 7, z: FOGD.z + 3, b: 3, d: 3, h: 2.2, r: 0.3, vegg: '#f6f2ea', tak: '#7a2e22' },
    // Sagbruket ved bekken.
    { x: -69.5, z: -8, b: 3.2, d: 2.6, h: 2.2, r: 0.2, vegg: '#8a5a32', tak: '#4d5a3a' },
    ...GARDER.flatMap((g, i) => [
        {
            x: g.x,
            z: g.z,
            b: 4.5,
            d: 3,
            h: 2.4,
            r: frø(i + 400) - 0.5,
            vegg: '#8a3324',
            tak: '#4d5a3a',
        },
        {
            x: g.x + 6,
            z: g.z + 1,
            b: 4,
            d: 5,
            h: 3,
            r: frø(i + 410) - 0.5,
            vegg: '#6b4a2e',
            tak: '#4d5a3a',
        },
    ]),
];

/** Alle hus i to instanserte mesher: vegger og tak. */
function Husene() {
    const vegger = useRef<THREE.InstancedMesh>(null);
    const tak = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const o = new THREE.Object3D();
        const c = new THREE.Color();
        HUS.forEach((h, i) => {
            o.position.set(h.x, h.h / 2, h.z);
            o.rotation.set(0, h.r, 0);
            o.scale.set(h.b, h.h, h.d);
            o.updateMatrix();
            vegger.current?.setMatrixAt(i, o.matrix);
            vegger.current?.setColorAt(i, c.set(h.vegg));
            o.position.set(h.x, h.h + 0.7, h.z);
            o.rotation.set(0, h.r + Math.PI / 4, 0);
            o.scale.set(h.b * 0.74, 1.4, h.d * 0.74);
            o.updateMatrix();
            tak.current?.setMatrixAt(i, o.matrix);
            tak.current?.setColorAt(i, c.set(h.tak));
        });
        [vegger, tak].forEach((m) => {
            if (!m.current) return;
            m.current.instanceMatrix.needsUpdate = true;
            if (m.current.instanceColor) m.current.instanceColor.needsUpdate = true;
        });
    }, []);
    return (
        <>
            <instancedMesh
                ref={vegger}
                args={[undefined, undefined, HUS.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial roughness={0.9} />
            </instancedMesh>
            <instancedMesh
                ref={tak}
                args={[undefined, undefined, HUS.length]}
                frustumCulled={false}
            >
                <coneGeometry args={[1, 1, 4, 1]} />
                <meshStandardMaterial roughness={0.9} flatShading />
            </instancedMesh>
        </>
    );
}

/** Skogen: ett instansert mesh, utenom byer, gårder, elv og vei. */
function Skog() {
    const ref = useRef<THREE.InstancedMesh>(null);
    const trær = useMemo(() => {
        const ut: { x: number; z: number; s: number }[] = [];
        for (let i = 0; ut.length < 700 && i < 6000; i++) {
            const x = -170 + frø(i + 3000) * 360;
            const z = -240 + frø(i + 7000) * 262;
            if ([LILLESAND, ARENDAL, RISOR].some((b) => Math.hypot(b.x - x, b.z - z) < 20))
                continue;
            if ([GARD, FOGD, ...GARDER].some((g) => Math.hypot(g.x - x, g.z - z) < 16)) continue;
            if (avstandTilKurve(ELV_PTS, x, z) < 6 || avstandTilKurve(VEI_PTS, x, z) < 4) continue;
            if (avstandTilKurve(BEKK_PTS, x, z) < 3 || avstandTilKurve(VANDRING_PTS, x, z) < 6)
                continue;
            ut.push({ x, z, s: 0.8 + frø(i + 11) * 0.7 });
        }
        return ut;
    }, []);
    useLayoutEffect(() => {
        const o = new THREE.Object3D();
        trær.forEach((t, i) => {
            o.position.set(t.x, 2.4 * t.s, t.z);
            o.scale.setScalar(t.s);
            o.updateMatrix();
            ref.current?.setMatrixAt(i, o.matrix);
        });
        if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    }, [trær]);
    return (
        <instancedMesh
            ref={ref}
            args={[undefined, undefined, trær.length]}
            material={mat.skog}
            frustumCulled={false}
        >
            <coneGeometry args={[1.5, 4.8, 6, 1]} />
        </instancedMesh>
    );
}

/** Et lite seilskip ved kaia. */
function Skip({ pos }: { pos: [number, number, number] }) {
    return (
        <group position={pos} rotation={[0, 0.2, 0]}>
            <mesh material={mat.tre} position={[0, 0.4, 0]}>
                <boxGeometry args={[6, 1.2, 1.8]} />
            </mesh>
            <mesh material={mat.tre} position={[0, 4, 0]}>
                <cylinderGeometry args={[0.1, 0.12, 7, 6]} />
            </mesh>
            <mesh material={mat.seil} position={[0.1, 4.4, 0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[1.6, 4.4]} />
            </mesh>
        </group>
    );
}

/** En person: kropp, hode og hatt. Hodet har glatt skygge, for kameraet kan komme nær. */
function Person({
    pos,
    kropp,
    rot = 0,
    papir = false,
}: {
    pos: [number, number, number];
    kropp: THREE.Material;
    rot?: number;
    papir?: boolean;
}) {
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            <mesh material={kropp} position={[0, 0.7, 0]}>
                <cylinderGeometry args={[0.32, 0.42, 1.4, 12]} />
            </mesh>
            <mesh material={mat.hud} position={[0, 1.65, 0]}>
                <sphereGeometry args={[0.27, 32, 24]} />
            </mesh>
            <mesh material={mat.hatt} position={[0, 1.9, 0]}>
                <cylinderGeometry args={[0.24, 0.3, 0.22, 16]} />
            </mesh>
            {papir && (
                <mesh material={mat.papir} position={[0.36, 1.05, 0.3]} rotation={[0.3, 0, 0.2]}>
                    <boxGeometry args={[0.32, 0.45, 0.04]} />
                </mesh>
            )}
        </group>
    );
}

/** Mange folk i tre instanserte mesher (kropp, hode, stav). */
function Folk({
    plasser,
    staver,
    farger,
}: {
    plasser: [number, number, number][];
    staver: boolean;
    farger: string[];
}) {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const stav = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const o = new THREE.Object3D();
        const c = new THREE.Color();
        plasser.forEach(([x, z, r], i) => {
            o.position.set(x, 0.7, z);
            o.rotation.set(0, r, 0);
            o.scale.set(1, 1, 1);
            o.updateMatrix();
            kropp.current?.setMatrixAt(i, o.matrix);
            kropp.current?.setColorAt(i, c.set(farger[i % farger.length]));
            o.position.set(x, 1.65, z);
            o.updateMatrix();
            hode.current?.setMatrixAt(i, o.matrix);
            o.position.set(x + 0.45 * Math.cos(r), 1.3, z - 0.45 * Math.sin(r));
            o.rotation.set(0, 0, 0.08);
            o.updateMatrix();
            stav.current?.setMatrixAt(i, o.matrix);
        });
        [kropp, hode, stav].forEach((m) => {
            if (!m.current) return;
            m.current.instanceMatrix.needsUpdate = true;
            if (m.current.instanceColor) m.current.instanceColor.needsUpdate = true;
        });
    }, [plasser, farger]);
    return (
        <>
            <instancedMesh
                ref={kropp}
                args={[undefined, undefined, plasser.length]}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.32, 0.42, 1.4, 10]} />
                <meshStandardMaterial roughness={0.9} />
            </instancedMesh>
            <instancedMesh
                ref={hode}
                args={[undefined, undefined, plasser.length]}
                material={mat.hud}
                frustumCulled={false}
            >
                <sphereGeometry args={[0.27, 16, 12]} />
            </instancedMesh>
            {staver && (
                <instancedMesh
                    ref={stav}
                    args={[undefined, undefined, plasser.length]}
                    material={mat.staur}
                    frustumCulled={false}
                >
                    <cylinderGeometry args={[0.05, 0.05, 2.6, 5]} />
                </instancedMesh>
            )}
        </>
    );
}

const BONDEFARGER = ['#6b6359', '#4b5563', '#57534e', '#7c6a55', '#3f4a3c', '#6b4f3a'];

/** Flere hundre bønder rundt gården: tett og utellbar, med staver. */
const MENGDE: [number, number, number][] = (() => {
    const ut: [number, number, number][] = [];
    for (let i = 0; ut.length < 230 && i < 3000; i++) {
        const a = -Math.PI * 1.05 + frø(i + 800) * Math.PI * 1.1;
        const r = 4 + Math.sqrt(frø(i + 900)) * 15;
        const x = GARD.x + Math.cos(a) * r * 1.3;
        const z = GARD.z + 1 - Math.sin(a) * r;
        if (z < GARD.z - 1.5 && Math.abs(x - GARD.x - 1) < 14) continue;
        if (ut.some(([px, pz]) => Math.hypot(px - x, pz - z) < 0.95)) continue;
        // Alle ser inn mot gården.
        ut.push([x, z, Math.atan2(-(GARD.z - z), GARD.x - x)]);
    }
    return ut;
})();

/** Naboer som lytter på tunet. */
const LYTTERE: [number, number, number][] = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (0.15 + (i / 8) * 0.7);
    const x = GARD.x + Math.cos(a) * 5.4;
    const z = GARD.z + 1 + Math.sin(a) * 4.6;
    return [x, z, Math.atan2(-(GARD.z - z), GARD.x - x)];
});

/** Bønder ute ved gårdene langs vandringen. */
const BYGDEFOLK: [number, number, number][] = GARDER.flatMap((g, gi) =>
    [0, 1, 2].map(
        (k) =>
            [g.x - 2 + k * 1.3, g.z + 4 + (k % 2) * 0.6, (frø(gi * 3 + k) - 0.5) * 0.8] as [
                number,
                number,
                number,
            ]
    )
);

/** Tømmerstokker som flyter nedover elva mot Arendal. */
function Tommer({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const tid = useRef(0);
    const N = 34;
    const o = useMemo(() => new THREE.Object3D(), []);
    useFrame((_, rawDt) => {
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        const g = ref.current;
        if (!g) return;
        for (let i = 0; i < N; i++) {
            const u = 0.3 + ((tid.current * 0.012 + i / N) % 1) * 0.68;
            const p = ELV.getPointAt(u);
            const t = ELV.getTangentAt(u);
            o.position.set(p.x + (frø(i + 60) - 0.5) * 2, 0.25, p.z);
            o.rotation.set(Math.PI / 2, Math.atan2(t.x, t.z), 0, 'YXZ');
            o.updateMatrix();
            g.setMatrixAt(i, o.matrix);
        }
        g.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh
            ref={ref}
            args={[undefined, undefined, N]}
            material={mat.tommer}
            frustumCulled={false}
        >
            <cylinderGeometry args={[0.32, 0.32, 3, 7]} />
        </instancedMesh>
    );
}

/** Vannhjulet ved sagbruket. */
function Vannhjul({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, dt) => {
        if (ref.current && playing) ref.current.rotation.x -= Math.min(dt, 0.05) * 1.2;
    });
    return (
        <group position={[-67.3, 1.4, -6.6]} rotation={[0, 0.2, 0]}>
            <group ref={ref}>
                <mesh material={mat.tre} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[1.4, 1.4, 0.3, 12]} />
                </mesh>
                {[0, 1, 2, 3].map((i) => (
                    <mesh key={i} material={mat.tre} rotation={[(i * Math.PI) / 4, 0, 0]}>
                        <boxGeometry args={[0.4, 3.4, 0.22]} />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

/** Hesten og vogna som kjører Lofthus bort. */
function Vogn({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        if (forrige.current !== beat) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        const u = vognU(beat, tid.current);
        g.position.copy(VEI.getPointAt(u));
        const t = VEI.getTangentAt(u);
        g.rotation.y = Math.atan2(-t.z, t.x);
    });
    return (
        <group ref={ref}>
            <mesh material={mat.hest} position={[2.4, 1.4, 0]}>
                <boxGeometry args={[2, 0.9, 0.7]} />
            </mesh>
            <mesh material={mat.hest} position={[3.6, 2, 0]} rotation={[0, 0, -0.7]}>
                <boxGeometry args={[1.2, 0.45, 0.4]} />
            </mesh>
            <mesh material={mat.hest} position={[2.4, 0.5, 0]}>
                <boxGeometry args={[1.6, 1, 0.5]} />
            </mesh>
            <mesh material={mat.tre} position={[-0.6, 0.9, 0]}>
                <boxGeometry args={[3, 0.5, 1.8]} />
            </mesh>
            {[-1, 1].map((s) => (
                <mesh
                    key={s}
                    material={mat.tre}
                    position={[-0.6, 0.6, s * 1]}
                    rotation={[Math.PI / 2, 0, 0]}
                >
                    <cylinderGeometry args={[0.6, 0.6, 0.15, 12]} />
                </mesh>
            ))}
            {beat >= 3 && (
                <>
                    <Person pos={[-1.2, 0.9, 0]} kropp={mat.lofthus} rot={Math.PI / 2} />
                    <Person pos={[0.4, 0.9, 0.3]} kropp={mat.soldat} rot={Math.PI / 2} />
                </>
            )}
        </group>
    );
}

/** Hvor langt vogna har kommet langs veien. Står i byen til beat 3, så kjører den nordover. */
function vognU(beat: number, t: number) {
    if (beat < 3) return 0.005;
    if (beat === 3) return Math.min(0.005 + t * 0.016, 0.55);
    return 0.55;
}

/** Cella på Akershus: steinmurer, et lite vindu, en tung blokk med kjetting. Ingen person. */
function Akershus() {
    const ledd = Array.from({ length: 9 }, (_, i) => i);
    return (
        <group position={AKERSHUS.toArray()}>
            <mesh material={mat.gulv} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
                <planeGeometry args={[30, 30]} />
            </mesh>
            <mesh material={mat.mur} position={[0, 4.5, -6]}>
                <boxGeometry args={[24, 9, 1]} />
            </mesh>
            <mesh material={mat.mur} position={[-8, 4.5, 2]}>
                <boxGeometry args={[1, 9, 16]} />
            </mesh>
            <mesh material={mat.lysglugg} position={[2.5, 5.4, -5.45]}>
                <planeGeometry args={[1.6, 1.1]} />
            </mesh>
            {[-0.4, 0, 0.4].map((x) => (
                <mesh key={x} material={mat.jern} position={[2.5 + x, 5.4, -5.38]}>
                    <boxGeometry args={[0.08, 1.1, 0.08]} />
                </mesh>
            ))}
            <mesh material={mat.blokk} position={[0, 0.55, 0]}>
                <boxGeometry args={[1.8, 1.1, 1.3]} />
            </mesh>
            <mesh material={mat.jern} position={[0.95, 0.6, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.2, 0.06, 8, 16]} />
            </mesh>
            {ledd.map((i) => (
                <mesh
                    key={i}
                    material={mat.jern}
                    position={[1.25 + i * 0.32, 0.1, 0.15 + i * 0.08]}
                    rotation={i % 2 === 0 ? [Math.PI / 2, 0, 0] : [0, 0, 0]}
                >
                    <torusGeometry args={[0.16, 0.05, 8, 14]} />
                </mesh>
            ))}
            {/* En åpen jernring der kjettingen slutter. */}
            <mesh material={mat.jern} position={[4.3, 0.1, 0.95]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.32, 0.07, 8, 20, Math.PI * 1.6]} />
            </mesh>
        </group>
    );
}

function Skilt({ children, tone = 'lys' }: { children: ReactNode; tone?: 'lys' | 'rod' | 'gull' }) {
    const farge =
        tone === 'rod'
            ? 'bg-red-700 text-white'
            : tone === 'gull'
              ? 'bg-amber-300 text-slate-900'
              : 'bg-white/95 text-slate-900';
    return (
        <div
            className={`px-4 py-1.5 rounded-xl shadow-lg font-bold text-2xl whitespace-nowrap ${farge}`}
            style={{ pointerEvents: 'none' }}
        >
            {children}
        </div>
    );
}

function Lapp({
    pos,
    children,
    tone,
}: {
    pos: [number, number, number];
    children: ReactNode;
    tone?: 'lys' | 'rod' | 'gull';
}) {
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <Skilt tone={tone}>{children}</Skilt>
        </Html>
    );
}

function kameraFor(modus: Modus, beat: number, t: number) {
    const L = LILLESAND;
    const K = AKERSHUS;
    const B = LOFTHUS_BY;
    if (modus === 'arrest') {
        switch (beat) {
            case 0:
                return { pos: v(L.x - 14 + rolig(t) * 0.4, 20, L.z + 52), se: v(L.x, 1, L.z - 2) };
            case 1:
                return { pos: v(B.x + 6, 5, B.z + 9), se: v(B.x, 1.3, B.z) };
            case 2:
                return { pos: v(B.x + 7, 8, B.z + 9), se: v(B.x, 1, B.z) };
            case 3: {
                const c = VEI.getPointAt(vognU(3, t));
                return { pos: v(c.x + 12, 9, c.z + 14), se: v(c.x, 1, c.z) };
            }
            case 4:
                return { pos: v(K.x + 4, 3.4, K.z + 7), se: v(K.x + 0.6, 0.6, K.z) };
            default:
                return {
                    pos: v(K.x + 6, 3.6, K.z + 11 + rolig(t) * 0.12),
                    se: v(K.x + 0.4, 0.6, K.z - 1),
                };
        }
    }
    if (modus === 'gard') {
        const G = GARD;
        switch (beat) {
            case 0:
                return {
                    pos: v(RISOR.x - 10 + rolig(t) * 0.3, 16, RISOR.z + 42),
                    se: v(RISOR.x, 1, RISOR.z - 3),
                };
            case 1:
                return { pos: v(G.x + 7, 5, G.z + 11), se: v(G.x - 0.4, 1.2, G.z) };
            case 2:
                return { pos: v(G.x + 18, 13, G.z + 24), se: v(G.x + 1, 1, G.z - 3) };
            case 3:
                return { pos: v(G.x + 32, 30, G.z - 22), se: v(G.x - 8, 0, G.z + 22) };
            case 4:
                return { pos: v(G.x + 5, 7.5, G.z + 13), se: v(G.x, 1.2, G.z + 1) };
            default:
                return { pos: v(G.x + 1.6, 2.1, G.z + 4.6), se: v(G.x, 1.6, G.z) };
        }
    }
    if (modus === 'tommer') {
        const A = ARENDAL;
        switch (beat) {
            case 0:
                return {
                    pos: v(A.x - 6 + rolig(t) * 0.3, 16, A.z + 40),
                    se: v(A.x + 2, 1, A.z - 2),
                };
            case 1:
                return { pos: v(A.x, 36, A.z + 44), se: v(A.x + 2, 0, A.z - 4) };
            case 2:
                return { pos: v(A.x + 34, 20, A.z - 2), se: v(A.x + 8, 1, A.z - 40) };
            case 3:
                return { pos: v(A.x + 12, 11, A.z + 22), se: v(A.x - 1, 2, A.z - 3) };
            default:
                return { pos: v(GARD.x + 6, 4.5, GARD.z + 11), se: v(GARD.x, 1.4, GARD.z + 1) };
        }
    }
    switch (beat) {
        case 0: {
            const w = VANDRING.getPointAt(vandrerU(0, t));
            return { pos: v(w.x + 12, 13, w.z + 18), se: v(w.x, 1, w.z - 4) };
        }
        case 1:
            return { pos: v(FOGD.x + 10, 8, FOGD.z + 18), se: v(FOGD.x, 2.4, FOGD.z) };
        case 2:
            return { pos: v(FOGD.x + 12, 9, FOGD.z + 20), se: v(FOGD.x, 2, FOGD.z + 2) };
        case 3: {
            const w = vandrerPos(t);
            return { pos: v(w.x + 7, 5, w.z + 11), se: v(w.x - 1, 1.2, w.z) };
        }
        default:
            return { pos: v(GARD.x + 22, 26, GARD.z + 38), se: v(GARD.x, 0, GARD.z + 2) };
    }
}

/** Beat 3: Lofthus går fra tunet mot skogkanten i vest. */
function vandrerPos(t: number) {
    const k = Math.min(t * 0.5, 7);
    return v(GARD.x - 4 - k, 0, GARD.z + 4);
}

/** Lofthus på vandring fra gård til gård (beat 0), og på vei inn i skogen (beat 3). */
function vandrerU(beat: number, t: number) {
    if (beat === 0) return Math.min(0.1 + t * 0.03, 0.9);
    return 0.0;
}

function Vandrer({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        if (forrige.current !== beat) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        const u = vandrerU(beat, tid.current);
        g.position.copy(VANDRING.getPointAt(u));
        const t = VANDRING.getTangentAt(u);
        g.rotation.y = Math.atan2(t.x, t.z);
        if (beat === 3) {
            // Bort fra gården, vestover mot skogkanten.
            const w = vandrerPos(tid.current);
            g.position.set(w.x, 0, w.z);
            g.rotation.y = -Math.PI / 2;
        }
    });
    return (
        <group ref={ref}>
            <Person pos={[0, 0, 0]} kropp={mat.lofthus} papir />
            {beat === 0 && (
                <Html position={[0, 3, 0]} center zIndexRange={[10, 0]}>
                    <Skilt>Underskrifter</Skilt>
                </Html>
            )}
            {beat === 3 && (
                <Html position={[0, 3, 0]} center zIndexRange={[10, 0]}>
                    <Skilt>Lofthus</Skilt>
                </Html>
            )}
        </group>
    );
}

const OVERSKRIFTER: Record<Modus, (string | null)[]> = {
    arrest: [
        'Lillesand, mars 1787',
        'Christian Lofthus',
        'Tatt til fange',
        'I lenker, mot Christiania',
        'Akershus festning',
        'Aldri hjem igjen',
    ],
    gard: [
        'Født i Risør, 1750',
        'Morbroren gjør ham til arving',
        'Egen gård som 23-åring',
        'Gård, sagbruk, handel og skip',
        'Folk lytter når han snakker',
        'Styrken og ulykken hans',
    ],
    tommer: [
        'Kjøpmennene i Arendal',
        'Byens privilegier',
        'Tømmeret: bare til byen',
        'Borgerne bestemmer prisen',
        '1782: Lofthus dømt',
    ],
    samling: [
        'Fra bygd til bygd',
        'Embetsmennene blir redde',
        'Myndighetene gir ordre',
        'Lofthus slapp unna',
        'Flere hundre væpnede bønder',
    ],
};

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b, t) => kameraFor(modus, b, t), beat, playing);
    const host = modus === 'samling';
    const var_ = modus === 'arrest';
    const himmel = var_ ? '#b7c2cc' : host ? '#d4cdbd' : '#bfd6e6';
    const bakke = var_ ? '#8c8a72' : host ? '#9a8c5c' : '#7f9a5e';
    const iCelle = modus === 'arrest' && beat >= 4;
    const soldater = (modus === 'arrest' && beat === 2) || (modus === 'samling' && beat === 2);
    return (
        <>
            <color attach="background" args={[iCelle ? '#a89f90' : himmel]} />
            <fog
                attach="fog"
                args={[iCelle ? '#a89f90' : himmel, iCelle ? 20 : 90, iCelle ? 60 : 300]}
            />
            <ambientLight intensity={0.75} color="#f3efe6" />
            <directionalLight position={[-60, 80, 60]} intensity={1.3} color="#fff4e2" />
            <hemisphereLight args={['#e9efe6', '#4b5a48', 0.7]} />

            {/* Bakken og havet */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -320]}>
                <planeGeometry args={[900, 720]} />
                <meshStandardMaterial
                    color={bakke}
                    emissive="#232a1a"
                    emissiveIntensity={0.3}
                    roughness={1}
                />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 240]}>
                <planeGeometry args={[900, 400]} />
                <meshStandardMaterial
                    color="#3d6f8e"
                    emissive="#1b3a4d"
                    emissiveIntensity={0.6}
                    roughness={0.35}
                />
            </mesh>
            {[
                [-18, 66, 6],
                [12, 58, 4],
                [78, 62, 7],
                [-70, 70, 5],
                [140, 60, 6],
            ].map(([x, z, r], i) => (
                <mesh key={i} material={mat.stein} position={[x, -r * 0.6, z]} scale={[1.6, 1, 1]}>
                    <sphereGeometry args={[r, 12, 8]} />
                </mesh>
            ))}
            {[
                [-150, -170, 50],
                [-40, -230, 60],
                [110, -200, 70],
                [190, -90, 50],
                [-190, -40, 45],
            ].map(([x, z, r], i) => (
                <mesh key={`a${i}`} position={[x, -r * 0.6, z]} scale={[1.4, 1, 1.2]}>
                    <sphereGeometry args={[r, 16, 10]} />
                    <meshStandardMaterial
                        color="#5f7a4a"
                        emissive="#1c2a16"
                        emissiveIntensity={0.3}
                        flatShading
                    />
                </mesh>
            ))}

            <Baand kurve={ELV} bredde={5} y={0.07} materiale={mat.vann} />
            <Baand kurve={BEKK} bredde={1.4} y={0.07} materiale={mat.vann} />
            <Baand kurve={VEI} bredde={1.8} y={0.05} materiale={mat.vei} />
            <Husene />
            <Skog />
            <Skip pos={[LILLESAND.x - 9, 0, LILLESAND.z + 12]} />
            <Skip pos={[ARENDAL.x - 2, 0, ARENDAL.z + 12]} />
            <Vannhjul playing={playing} />

            {/* Åkrene ved gården: gylne når han får premie. */}
            {[
                [-6, 7, 8, 5],
                [5, 8, 6, 5],
                [-14, 3, 5, 7],
            ].map(([x, z, b, d], i) => (
                <mesh
                    key={`aak${i}`}
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[GARD.x + x, 0.06, GARD.z + z]}
                >
                    <planeGeometry args={[b, d]} />
                    <meshStandardMaterial
                        color={modus === 'gard' && beat === 3 ? '#e8c64a' : '#a9a35a'}
                        emissive={modus === 'gard' && beat === 3 ? '#8a6a10' : '#2a2a10'}
                        emissiveIntensity={0.4}
                    />
                </mesh>
            ))}

            {modus === 'arrest' && (
                <>
                    {beat <= 2 && (
                        <Person
                            pos={[LOFTHUS_BY.x, 0, LOFTHUS_BY.z]}
                            kropp={mat.lofthus}
                            rot={0.6}
                        />
                    )}
                    {beat <= 3 && <Vogn beat={beat} playing={playing} />}
                    {beat >= 3 && <Akershus />}
                    {beat === 0 && <Lapp pos={[LILLESAND.x, 6, LILLESAND.z - 6]}>Lillesand</Lapp>}
                    {beat === 1 && <Lapp pos={[LOFTHUS_BY.x, 2.7, LOFTHUS_BY.z]}>Lofthus</Lapp>}
                    {beat === 4 && <Lapp pos={[AKERSHUS.x, 1.9, AKERSHUS.z]}>En tung blokk</Lapp>}
                </>
            )}
            {soldater &&
                (modus === 'arrest'
                    ? [0, 1, 2, 3].map((i) => {
                          const a = -0.3 + i * 1.1;
                          return (
                              <Person
                                  key={i}
                                  pos={[
                                      LOFTHUS_BY.x + Math.cos(a) * 1.7,
                                      0,
                                      LOFTHUS_BY.z + Math.sin(a) * 1.7,
                                  ]}
                                  kropp={mat.soldat}
                                  rot={-a - Math.PI / 2}
                              />
                          );
                      })
                    : [0, 1, 2, 3, 4].map((i) => (
                          <Person
                              key={i}
                              pos={[FOGD.x - 3 + i * 1.4, 0, FOGD.z + 5]}
                              kropp={mat.soldat}
                          />
                      )))}

            {modus === 'gard' && (
                <>
                    {beat === 0 && <Lapp pos={[RISOR.x, 6, RISOR.z - 6]}>Risør</Lapp>}
                    {(beat === 1 || beat === 2) && (
                        <>
                            <Person
                                pos={[GARD.x - 1.2, 0, GARD.z + 1]}
                                kropp={mat.bonde}
                                rot={0.4}
                            />
                            <group
                                position={[GARD.x + 0.4, 0, GARD.z + 1.2]}
                                scale={beat === 1 ? 0.72 : 1}
                            >
                                <Person pos={[0, 0, 0]} kropp={mat.lofthus} rot={-0.3} />
                            </group>
                        </>
                    )}
                    {beat === 1 && <Lapp pos={[GARD.x - 1.2, 2.9, GARD.z + 1]}>Morbroren</Lapp>}
                    {beat === 2 && <Lapp pos={[GARD.x, 6.5, GARD.z - 5]}>Lofthus' gård</Lapp>}
                    {beat === 3 && (
                        <>
                            <Lapp pos={[GARD.x - 2, 2.5, GARD.z + 12]} tone="gull">
                                Premie for gårdsdriften
                            </Lapp>
                            <Lapp pos={[-69, 4.5, -8]}>Sagbruk</Lapp>
                            <Lapp pos={[LILLESAND.x - 9, 8.5, LILLESAND.z + 12]}>
                                Handel og skip
                            </Lapp>
                        </>
                    )}
                    {beat >= 4 && (
                        <Person pos={[GARD.x, 0, GARD.z + 1]} kropp={mat.lofthus} rot={0} papir />
                    )}
                    {beat === 4 && <Folk plasser={LYTTERE} staver={false} farger={BONDEFARGER} />}
                </>
            )}

            {modus === 'tommer' && (
                <>
                    {beat === 0 && <Lapp pos={[ARENDAL.x, 6, ARENDAL.z - 8]}>Arendal</Lapp>}
                    {beat >= 1 && beat <= 3 && (
                        <mesh
                            material={mat.gull}
                            position={[ARENDAL.x + 2, 0.4, ARENDAL.z - 3]}
                            rotation={[Math.PI / 2, 0, 0]}
                            scale={[1.25, 1, 1]}
                        >
                            <torusGeometry args={[15, 0.45, 8, 64]} />
                        </mesh>
                    )}
                    {beat === 1 && (
                        <Lapp pos={[ARENDAL.x + 2, 4, ARENDAL.z + 12]} tone="gull">
                            Privilegier: rettigheter fra kongen
                        </Lapp>
                    )}
                    {beat >= 2 && beat <= 3 && <Tommer playing={playing} />}
                    {beat === 2 && (
                        <Lapp pos={[ELV.getPointAt(0.55).x, 4, ELV.getPointAt(0.55).z]}>
                            Tømmer fra bøndene
                        </Lapp>
                    )}
                    {beat === 3 && (
                        <>
                            {[0, 1, 2, 3, 4, 5].map((i) => (
                                <mesh
                                    key={i}
                                    material={mat.gull}
                                    position={[
                                        ARENDAL.x - 3 + (i % 3) * 0.9,
                                        0.5 + Math.floor(i / 3) * 0.7,
                                        ARENDAL.z + 4 + (i % 2) * 0.5,
                                    ]}
                                >
                                    <dodecahedronGeometry args={[0.6, 0]} />
                                </mesh>
                            ))}
                            <Lapp pos={[ARENDAL.x - 2, 3.2, ARENDAL.z + 4]} tone="gull">
                                Borgerne: det meste av fortjenesten
                            </Lapp>
                        </>
                    )}
                    {beat === 4 && (
                        <>
                            <Person pos={[GARD.x, 0, GARD.z + 1]} kropp={mat.lofthus} rot={0} />
                            <Lapp pos={[GARD.x, 2.9, GARD.z + 1]} tone="rod">
                                Dømt for å bryte Arendals privilegier
                            </Lapp>
                        </>
                    )}
                </>
            )}

            {modus === 'samling' && (
                <>
                    {(beat === 0 || beat === 3) && <Vandrer beat={beat} playing={playing} />}
                    {beat === 0 && <Folk plasser={BYGDEFOLK} staver={false} farger={BONDEFARGER} />}
                    {beat === 1 && <Lapp pos={[FOGD.x, 3, FOGD.z + 4]}>Oppvigleri er forbudt</Lapp>}
                    {beat === 2 && (
                        <Lapp pos={[FOGD.x, 3, FOGD.z + 4]} tone="rod">
                            Ordre: arrester Lofthus
                        </Lapp>
                    )}
                    {beat === 4 && (
                        <>
                            <Person pos={[GARD.x, 0, GARD.z + 1]} kropp={mat.lofthus} rot={0} />
                            <Folk plasser={MENGDE} staver farger={BONDEFARGER} />
                        </>
                    )}
                </>
            )}
        </>
    );
}

export function LofthusBygda({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'arrest';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [0, 20, 80], far: 1200 }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence mode="wait">
                {overskrift && (
                    <motion.div
                        key={overskrift}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none"
                    >
                        <div className="px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl whitespace-nowrap">
                            {overskrift}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

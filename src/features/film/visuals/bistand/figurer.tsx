import { useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { damp } from './felles3d';

/** 3D-figurer som landsbyen og innsjøen i bistandsfilmen deler. */

const HUD = '#6b4226';

/** Vokser fram (skala 0 -> 1) når `vis` blir sann, og krymper bort igjen. Tåler hopp. */
export function Dukk({
    vis,
    playing,
    position,
    rotation,
    children,
}: {
    vis: boolean;
    playing: boolean;
    position?: [number, number, number];
    rotation?: [number, number, number];
    children: ReactNode;
}) {
    const ref = useRef<THREE.Group>(null);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = vis ? 1 : 0.001;
        const s = forste.current ? mal : damp(g.scale.x, mal, 4, dt);
        forste.current = false;
        g.scale.setScalar(s);
        g.visible = s > 0.01;
    });
    return (
        <group ref={ref} position={position} rotation={rotation}>
            {children}
        </group>
    );
}

/** Et menneske av en sylinder og et hode. `barn` gjør figuren mindre. */
export function Person({
    position,
    farge,
    barn = false,
    hvit = false,
}: {
    position: [number, number, number];
    farge: string;
    barn?: boolean;
    hvit?: boolean;
}) {
    const h = barn ? 0.8 : 1.35;
    const r = barn ? 0.24 : 0.32;
    return (
        <group position={position}>
            <mesh position={[0, h / 2, 0]}>
                <cylinderGeometry args={[r * 0.8, r, h, 16]} />
                <meshStandardMaterial color={hvit ? '#f8fafc' : farge} />
            </mesh>
            <mesh position={[0, h + r * 0.85, 0]}>
                <sphereGeometry args={[r * 0.8, 32, 24]} />
                <meshStandardMaterial color={HUD} />
            </mesh>
        </group>
    );
}

/** Ei geit: kropp, hode og fire bein. */
export function Geit({
    position,
    rotasjon = 0,
    farge = '#f5f5f4',
}: {
    position: [number, number, number];
    rotasjon?: number;
    farge?: string;
}) {
    return (
        <group position={position} rotation={[0, rotasjon, 0]}>
            <mesh position={[0, 0.55, 0]}>
                <boxGeometry args={[0.9, 0.42, 0.4]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0.52, 0.8, 0]}>
                <boxGeometry args={[0.3, 0.3, 0.26]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            {[-0.32, 0.32].map((x) =>
                [-0.13, 0.13].map((z) => (
                    <mesh key={`${x}${z}`} position={[x, 0.18, z]}>
                        <boxGeometry args={[0.1, 0.36, 0.1]} />
                        <meshStandardMaterial color="#57534e" />
                    </mesh>
                ))
            )}
        </group>
    );
}

/** Akasietre: en tynn stamme og en flat krone. */
export function Akasie({ position, s = 1 }: { position: [number, number, number]; s?: number }) {
    return (
        <group position={position} scale={s}>
            <mesh position={[0, 1.4, 0]}>
                <cylinderGeometry args={[0.12, 0.2, 2.8, 8]} />
                <meshStandardMaterial color="#5b4636" />
            </mesh>
            <mesh position={[0, 2.9, 0]} scale={[1, 0.28, 1]}>
                <sphereGeometry args={[1.8, 16, 10]} />
                <meshStandardMaterial color="#5f7d3a" />
            </mesh>
        </group>
    );
}

/** Merkelapp over 3D-scenen (DOM). */
export function Merke({
    pos,
    tekst,
    farge = 'hvit',
}: {
    pos: [number, number, number];
    tekst: string;
    farge?: 'hvit' | 'gronn' | 'rod' | 'mork';
}) {
    const stil =
        farge === 'gronn'
            ? 'bg-teal-700 text-white'
            : farge === 'rod'
              ? 'bg-red-700 text-white'
              : farge === 'mork'
                ? 'bg-slate-800 text-white'
                : 'bg-white/95 text-slate-900';
    return (
        <Html position={pos} center zIndexRange={[20, 0]}>
            <div
                className={`px-3 py-1 rounded-xl shadow-lg font-display font-bold text-2xl whitespace-nowrap ${stil}`}
            >
                {tekst}
            </div>
        </Html>
    );
}

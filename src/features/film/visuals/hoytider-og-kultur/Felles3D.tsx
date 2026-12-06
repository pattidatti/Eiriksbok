import { useRef, type MutableRefObject, type ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { damp } from './felles';

/** Delte 3D-biter for FridagerUke og FridagerFest. Bare komponenter (lint). */

export interface KameraMal {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

export function KameraRigg({
    mal,
    tid,
    hopp,
}: {
    mal: (t: number) => KameraMal;
    tid: MutableRefObject<number>;
    hopp: MutableRefObject<boolean>;
}) {
    const { camera } = useThree();
    const se = useRef(new THREE.Vector3());
    useFrame((_, rawDt) => {
        const m = mal(tid.current);
        const k = hopp.current ? 1 : damp(1.3, Math.min(rawDt, 0.05));
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return null;
}

/** Et merke festet til et punkt i 3D. Stor skrift (guiden §3c punkt 32). */
export function Merke({
    pos,
    children,
    farge = '#0f172a',
    kant,
}: {
    pos: [number, number, number];
    children: ReactNode;
    farge?: string;
    kant?: string;
}) {
    return (
        <Html position={pos} center zIndexRange={[20, 0]}>
            <div
                className="px-4 py-1.5 rounded-xl shadow-lg font-display font-bold text-2xl bg-white/95 text-center"
                style={{
                    color: farge,
                    border: kant ? `4px solid ${kant}` : undefined,
                    whiteSpace: 'nowrap',
                }}
            >
                {children}
            </div>
        </Html>
    );
}

/** En person av enkle former, med glatte, runde hoder (guiden §3c punkt 56). */
export function Person({
    pos,
    farge,
    hud = '#e0b48a',
    har = '#3f2a1d',
    hoyde = 1,
    rot = 0,
}: {
    pos: [number, number, number];
    farge: string;
    hud?: string;
    har?: string;
    hoyde?: number;
    rot?: number;
}) {
    return (
        <group position={pos} rotation={[0, rot, 0]} scale={hoyde}>
            {[-0.17, 0.17].map((x) => (
                <mesh key={x} position={[x, 0.4, 0]}>
                    <cylinderGeometry args={[0.12, 0.12, 0.8, 12]} />
                    <meshStandardMaterial color="#334155" />
                </mesh>
            ))}
            <mesh position={[0, 1.15, 0]}>
                <capsuleGeometry args={[0.32, 0.6, 8, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <group position={[0, 1.85, 0]}>
                <mesh>
                    <sphereGeometry args={[0.27, 32, 24]} />
                    <meshStandardMaterial color={hud} />
                </mesh>
                <mesh position={[0, 0.08, -0.04]}>
                    <sphereGeometry args={[0.29, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2.2]} />
                    <meshStandardMaterial color={har} />
                </mesh>
            </group>
        </group>
    );
}

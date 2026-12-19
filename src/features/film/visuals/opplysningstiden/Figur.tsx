import { forwardRef } from 'react';
import * as THREE from 'three';

/**
 * En enkel figur til scenene i opplysningstiden-filmen: kjortel eller frakk som kjegle,
 * hode som glatt kule, armer som bokser. Armene kan peke, henge eller løftes skrått fram.
 */

export type Hatt = 'ingen' | 'lue' | 'parykk' | 'trekant' | 'hjelm' | 'kokk';
export type Arm = 'ned' | 'peker' | 'opp' | 'fram';

const ARM: Record<Arm, [number, number]> = {
    ned: [0.15, 0.15],
    peker: [0.15, 1.6],
    opp: [2.3, 2.3],
    fram: [1.2, 1.2],
};

export const Figur = forwardRef<
    THREE.Group,
    {
        farge: string;
        posisjon?: [number, number, number];
        rotasjon?: number;
        skala?: number;
        hatt?: Hatt;
        arm?: Arm;
        hud?: string;
        kjole?: boolean;
    }
>(function Figur(
    {
        farge,
        posisjon = [0, 0, 0],
        rotasjon = 0,
        skala = 1,
        hatt = 'ingen',
        arm = 'ned',
        hud = '#f1c9a5',
        kjole = false,
    },
    ref
) {
    const [venstre, hoyre] = ARM[arm];
    return (
        <group ref={ref} position={posisjon} rotation={[0, rotasjon, 0]} scale={skala}>
            <mesh position={[0, 0.78, 0]}>
                <coneGeometry args={[kjole ? 0.62 : 0.46, 1.56, 16]} />
                <meshStandardMaterial color={farge} flatShading />
            </mesh>
            <mesh position={[0, 1.78, 0]}>
                <sphereGeometry args={[0.3, 32, 24]} />
                <meshStandardMaterial color={hud} />
            </mesh>
            {/* Armene henger fra skuldrene og roteres fram om x-aksen. */}
            {[
                [-0.36, venstre],
                [0.36, hoyre],
            ].map(([x, vinkel]) => (
                <group
                    key={x}
                    position={[x, 1.38, 0]}
                    rotation={[-vinkel, 0, x < 0 ? -0.12 : 0.12]}
                >
                    <mesh position={[0, -0.36, 0]}>
                        <boxGeometry args={[0.16, 0.74, 0.16]} />
                        <meshStandardMaterial color={farge} flatShading />
                    </mesh>
                </group>
            ))}
            {hatt === 'lue' && (
                <mesh position={[0, 2.05, 0]}>
                    <coneGeometry args={[0.3, 0.45, 16]} />
                    <meshStandardMaterial color="#9a3412" />
                </mesh>
            )}
            {hatt === 'parykk' && (
                <mesh position={[0, 1.86, -0.05]}>
                    <sphereGeometry args={[0.35, 32, 24]} />
                    <meshStandardMaterial color="#f8fafc" />
                </mesh>
            )}
            {hatt === 'trekant' && (
                <mesh position={[0, 2.08, 0]}>
                    <cylinderGeometry args={[0.46, 0.46, 0.14, 3]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
            )}
            {hatt === 'hjelm' && (
                <mesh position={[0, 2.12, 0]}>
                    <cylinderGeometry args={[0.24, 0.3, 0.5, 16]} />
                    <meshStandardMaterial color="#1e3a8a" />
                </mesh>
            )}
            {hatt === 'kokk' && (
                <mesh position={[0, 2.18, 0]}>
                    <cylinderGeometry args={[0.32, 0.24, 0.5, 16]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
            )}
        </group>
    );
});

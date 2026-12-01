import { Html } from '@react-three/drei';

/**
 * Felles 3D-figurer i filmen om egyptisk religion: guder og mennesker bygd av enkle former,
 * søyler og merkelapper. Bare komponenter her (guiden §3c punkt 54).
 */

export type Hode = 'menneske' | 'sjakal' | 'ibis' | 'falk' | 'krokodille';

/** En stående figur. (0, 0, 0) er føttene. Høyden er ca. 2,2 ved skala 1. */
export function Figur({
    hode = 'menneske',
    kjortel = '#f8fafc',
    hud = '#b07a4f',
    hodeFarge,
    krone,
    fjaer = false,
    skala = 1,
    lys = 0,
}: {
    hode?: Hode;
    kjortel?: string;
    hud?: string;
    hodeFarge?: string;
    krone?: 'hvit' | 'dobbel' | 'trone';
    fjaer?: boolean;
    skala?: number;
    lys?: number;
}) {
    const hf = hodeFarge ?? hud;
    return (
        <group scale={skala}>
            {/* Kjortel */}
            <mesh position={[0, 0.6, 0]}>
                <cylinderGeometry args={[0.32, 0.45, 1.2, 16]} />
                <meshStandardMaterial
                    color={kjortel}
                    emissive={kjortel}
                    emissiveIntensity={0.08 + lys}
                />
            </mesh>
            {/* Overkropp */}
            <mesh position={[0, 1.45, 0]}>
                <cylinderGeometry args={[0.36, 0.3, 0.6, 16]} />
                <meshStandardMaterial color={hud} emissive={hud} emissiveIntensity={lys} />
            </mesh>
            {/* Krage */}
            <mesh position={[0, 1.72, 0]}>
                <cylinderGeometry args={[0.42, 0.38, 0.1, 20]} />
                <meshStandardMaterial color="#1d4ed8" emissive="#1d4ed8" emissiveIntensity={0.15} />
            </mesh>
            {/* Hode */}
            <mesh position={[0, 2.0, 0]}>
                <sphereGeometry args={[0.24, 32, 24]} />
                <meshStandardMaterial color={hf} emissive={hf} emissiveIntensity={lys} />
            </mesh>
            {hode === 'sjakal' && (
                <>
                    <mesh position={[0, 1.96, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
                        <coneGeometry args={[0.12, 0.42, 12]} />
                        <meshStandardMaterial color={hf} />
                    </mesh>
                    {[-1, 1].map((s) => (
                        <mesh key={s} position={[s * 0.12, 2.32, -0.02]}>
                            <coneGeometry args={[0.07, 0.34, 8]} />
                            <meshStandardMaterial color={hf} />
                        </mesh>
                    ))}
                </>
            )}
            {hode === 'ibis' && (
                <mesh position={[0, 1.88, 0.36]} rotation={[Math.PI / 2 + 0.5, 0, 0]}>
                    <coneGeometry args={[0.05, 0.62, 10]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
            )}
            {hode === 'falk' && (
                <mesh position={[0, 1.95, 0.24]} rotation={[Math.PI / 2 + 0.6, 0, 0]}>
                    <coneGeometry args={[0.08, 0.24, 10]} />
                    <meshStandardMaterial color="#facc15" />
                </mesh>
            )}
            {hode === 'krokodille' && (
                <mesh position={[0, 1.95, 0.38]}>
                    <boxGeometry args={[0.26, 0.16, 0.62]} />
                    <meshStandardMaterial color={hf} />
                </mesh>
            )}
            {krone === 'hvit' && (
                <mesh position={[0, 2.42, 0]}>
                    <coneGeometry args={[0.2, 0.7, 16]} />
                    <meshStandardMaterial
                        color="#f8fafc"
                        emissive="#ffffff"
                        emissiveIntensity={0.15}
                    />
                </mesh>
            )}
            {krone === 'dobbel' && (
                <>
                    <mesh position={[0, 2.3, 0]}>
                        <cylinderGeometry args={[0.26, 0.24, 0.32, 16]} />
                        <meshStandardMaterial color="#b91c1c" />
                    </mesh>
                    <mesh position={[0, 2.6, 0]}>
                        <coneGeometry args={[0.16, 0.5, 16]} />
                        <meshStandardMaterial color="#f8fafc" />
                    </mesh>
                </>
            )}
            {krone === 'trone' && (
                <mesh position={[0, 2.38, 0]}>
                    <boxGeometry args={[0.3, 0.3, 0.12]} />
                    <meshStandardMaterial color="#d4a017" />
                </mesh>
            )}
            {fjaer && (
                <mesh position={[0, 2.5, -0.05]} rotation={[0, 0, 0.15]} scale={[0.1, 0.42, 0.04]}>
                    <sphereGeometry args={[1, 24, 16]} />
                    <meshStandardMaterial
                        color="#ffffff"
                        emissive="#ffffff"
                        emissiveIntensity={0.3}
                    />
                </mesh>
            )}
        </group>
    );
}

/** En egyptisk søyle med papyrus-topp. */
export function Soyle({ x, z, h = 7 }: { x: number; z: number; h?: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, h / 2, 0]}>
                <cylinderGeometry args={[0.7, 0.8, h, 20]} />
                <meshStandardMaterial color="#d6b57a" emissive="#5a3d12" emissiveIntensity={0.15} />
            </mesh>
            <mesh position={[0, h + 0.35, 0]}>
                <cylinderGeometry args={[1.15, 0.7, 0.7, 20]} />
                <meshStandardMaterial color="#c2984f" emissive="#5a3d12" emissiveIntensity={0.15} />
            </mesh>
            {[1.4, 2.6, 3.8].map((y) => (
                <mesh key={y} position={[0, y, 0]}>
                    <cylinderGeometry args={[0.81, 0.81, 0.12, 20]} />
                    <meshStandardMaterial color="#1e6091" />
                </mesh>
            ))}
        </group>
    );
}

/** Merkelapp over 3D (drei-Html), minst text-2xl (guiden §3c punkt 32). */
export function Merke({
    pos,
    tekst,
    farge = 'bg-white',
}: {
    pos: [number, number, number];
    tekst: string;
    farge?: string;
}) {
    return (
        <Html center position={pos} zIndexRange={[10, 0]}>
            <div
                className={`px-3 py-1 rounded-xl ${farge} text-slate-900 font-black text-2xl whitespace-nowrap shadow-xl`}
            >
                {tekst}
            </div>
        </Html>
    );
}

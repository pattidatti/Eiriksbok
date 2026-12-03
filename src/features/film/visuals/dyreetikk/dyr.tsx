import * as THREE from 'three';

/**
 * Dyrene, plantene og steinen i Dyreetikk-filmen, bygd av enkle former. Alle står på
 * bakken (y = 0) og ser mot +x, så gruppen roteres for å snu dem.
 */

type Pos = [number, number, number];

function Ben({
    x,
    z,
    h,
    farge,
    r = 0.09,
}: {
    x: number;
    z: number;
    h: number;
    farge: string;
    r?: number;
}) {
    return (
        <mesh position={[x, h / 2, z]}>
            <cylinderGeometry args={[r, r * 0.85, h, 10]} />
            <meshStandardMaterial color={farge} />
        </mesh>
    );
}

export function Hund({ pos, rot = 0, trekk = 0 }: { pos: Pos; rot?: number; trekk?: number }) {
    const pels = '#b7793a';
    const mork = '#6b3f1a';
    // trekk > 0: hunden lener seg bakover (trekker seg unna)
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            <group position={[-trekk * 0.35, 0, 0]} rotation={[0, 0, trekk * 0.18]}>
                <mesh position={[0, 0.78, 0]} scale={[1.25, 0.72, 0.72]}>
                    <sphereGeometry args={[0.5, 32, 24]} />
                    <meshStandardMaterial color={pels} />
                </mesh>
                <mesh position={[0.68, 1.18, 0]}>
                    <sphereGeometry args={[0.3, 32, 24]} />
                    <meshStandardMaterial color={pels} />
                </mesh>
                <mesh position={[0.96, 1.1, 0]} scale={[1.4, 0.8, 0.9]}>
                    <sphereGeometry args={[0.14, 24, 16]} />
                    <meshStandardMaterial color={pels} />
                </mesh>
                <mesh position={[1.14, 1.12, 0]}>
                    <sphereGeometry args={[0.05, 16, 12]} />
                    <meshStandardMaterial color="#1f1f1f" />
                </mesh>
                {[-0.17, 0.17].map((z) => (
                    <mesh
                        key={z}
                        position={[0.6, 1.3, z * 1.25]}
                        rotation={[z * 1.2, 0, 0.2]}
                        scale={[0.6, 1.3, 0.35]}
                    >
                        <sphereGeometry args={[0.16, 20, 14]} />
                        <meshStandardMaterial color={mork} />
                    </mesh>
                ))}
                {[-0.08, 0.08].map((z) => (
                    <mesh key={z} position={[0.86, 1.26, z * 1.6]}>
                        <sphereGeometry args={[0.04, 12, 10]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                ))}
                <mesh position={[-0.72, 1.05, 0]} rotation={[0, 0, 0.9]}>
                    <cylinderGeometry args={[0.06, 0.04, 0.6, 8]} />
                    <meshStandardMaterial color={pels} />
                </mesh>
            </group>
            <Ben x={0.42} z={0.2} h={0.6} farge={pels} />
            <Ben x={0.42} z={-0.2} h={0.6} farge={pels} />
            <Ben x={-0.42} z={0.2} h={0.6} farge={pels} />
            <Ben x={-0.42} z={-0.2} h={0.6} farge={pels} />
        </group>
    );
}

export function Gris({ pos, rot = 0 }: { pos: Pos; rot?: number }) {
    const hud = '#f0a2b3';
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            <mesh position={[0, 0.72, 0]} scale={[1.35, 0.85, 0.85]}>
                <sphereGeometry args={[0.55, 32, 24]} />
                <meshStandardMaterial color={hud} />
            </mesh>
            <mesh position={[0.78, 0.82, 0]}>
                <sphereGeometry args={[0.34, 32, 24]} />
                <meshStandardMaterial color={hud} />
            </mesh>
            <mesh position={[1.1, 0.78, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.15, 0.15, 0.14, 20]} />
                <meshStandardMaterial color="#e48a9e" />
            </mesh>
            {[-0.06, 0.06].map((z) => (
                <mesh key={z} position={[1.18, 0.78, z]}>
                    <sphereGeometry args={[0.035, 10, 8]} />
                    <meshStandardMaterial color="#7f1d3a" />
                </mesh>
            ))}
            {[-0.16, 0.16].map((z) => (
                <mesh key={z} position={[0.72, 1.14, z]} rotation={[z * 2, 0, -0.4]}>
                    <coneGeometry args={[0.1, 0.24, 12]} />
                    <meshStandardMaterial color="#e48a9e" />
                </mesh>
            ))}
            {[-0.12, 0.12].map((z) => (
                <mesh key={z} position={[0.98, 0.94, z]}>
                    <sphereGeometry args={[0.035, 12, 10]} />
                    <meshStandardMaterial color="#111827" />
                </mesh>
            ))}
            <mesh position={[-0.76, 0.86, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.08, 0.025, 8, 16]} />
                <meshStandardMaterial color="#e48a9e" />
            </mesh>
            <Ben x={0.4} z={0.24} h={0.32} farge={hud} r={0.1} />
            <Ben x={0.4} z={-0.24} h={0.32} farge={hud} r={0.1} />
            <Ben x={-0.4} z={0.24} h={0.32} farge={hud} r={0.1} />
            <Ben x={-0.4} z={-0.24} h={0.32} farge={hud} r={0.1} />
        </group>
    );
}

export function Ku({ pos, rot = 0 }: { pos: Pos; rot?: number }) {
    const hvit = '#f5f5f4';
    const sort = '#292524';
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            <mesh position={[0, 1.25, 0]}>
                <boxGeometry args={[1.9, 0.9, 0.85]} />
                <meshStandardMaterial color={hvit} />
            </mesh>
            <mesh position={[0.2, 1.4, 0.43]}>
                <boxGeometry args={[0.6, 0.45, 0.02]} />
                <meshStandardMaterial color={sort} />
            </mesh>
            <mesh position={[-0.5, 1.2, -0.43]}>
                <boxGeometry args={[0.5, 0.5, 0.02]} />
                <meshStandardMaterial color={sort} />
            </mesh>
            <mesh position={[1.12, 1.5, 0]}>
                <boxGeometry args={[0.5, 0.48, 0.5]} />
                <meshStandardMaterial color={hvit} />
            </mesh>
            <mesh position={[1.4, 1.38, 0]}>
                <boxGeometry args={[0.12, 0.3, 0.42]} />
                <meshStandardMaterial color="#f4b4b4" />
            </mesh>
            {[-0.2, 0.2].map((z) => (
                <mesh key={z} position={[1.05, 1.82, z]} rotation={[z * 3, 0, 0]}>
                    <coneGeometry args={[0.05, 0.22, 8]} />
                    <meshStandardMaterial color="#e7e5e4" />
                </mesh>
            ))}
            <Ben x={0.7} z={0.3} h={0.8} farge={hvit} r={0.1} />
            <Ben x={0.7} z={-0.3} h={0.8} farge={hvit} r={0.1} />
            <Ben x={-0.7} z={0.3} h={0.8} farge={hvit} r={0.1} />
            <Ben x={-0.7} z={-0.3} h={0.8} farge={hvit} r={0.1} />
        </group>
    );
}

export function Hest({ pos, rot = 0 }: { pos: Pos; rot?: number }) {
    const brun = '#7c4a26';
    const man = '#3b2412';
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            <mesh position={[0, 1.45, 0]} scale={[1.6, 0.75, 0.65]}>
                <sphereGeometry args={[0.6, 32, 24]} />
                <meshStandardMaterial color={brun} />
            </mesh>
            <mesh position={[0.95, 1.95, 0]} rotation={[0, 0, -0.7]}>
                <boxGeometry args={[0.36, 0.9, 0.3]} />
                <meshStandardMaterial color={brun} />
            </mesh>
            <mesh position={[1.35, 2.3, 0]} rotation={[0, 0, 0.5]}>
                <boxGeometry args={[0.66, 0.28, 0.28]} />
                <meshStandardMaterial color={brun} />
            </mesh>
            <mesh position={[0.86, 2.1, 0]} rotation={[0, 0, -0.7]}>
                <boxGeometry args={[0.12, 0.9, 0.14]} />
                <meshStandardMaterial color={man} />
            </mesh>
            <mesh position={[-1.0, 1.3, 0]} rotation={[0, 0, 0.5]}>
                <cylinderGeometry args={[0.07, 0.12, 0.8, 8]} />
                <meshStandardMaterial color={man} />
            </mesh>
            <Ben x={0.62} z={0.2} h={1.1} farge={brun} r={0.08} />
            <Ben x={0.62} z={-0.2} h={1.1} farge={brun} r={0.08} />
            <Ben x={-0.62} z={0.2} h={1.1} farge={brun} r={0.08} />
            <Ben x={-0.62} z={-0.2} h={1.1} farge={brun} r={0.08} />
        </group>
    );
}

export function Kylling({ pos, rot = 0 }: { pos: Pos; rot?: number }) {
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            <mesh position={[0, 0.42, 0]} scale={[1.2, 1, 1]}>
                <sphereGeometry args={[0.24, 24, 16]} />
                <meshStandardMaterial color="#fafaf9" />
            </mesh>
            <mesh position={[0.22, 0.66, 0]}>
                <sphereGeometry args={[0.13, 24, 16]} />
                <meshStandardMaterial color="#fafaf9" />
            </mesh>
            <mesh position={[0.36, 0.65, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.04, 0.1, 8]} />
                <meshStandardMaterial color="#f59e0b" />
            </mesh>
            <mesh position={[0.2, 0.8, 0]}>
                <boxGeometry args={[0.12, 0.07, 0.03]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
            <Ben x={0.02} z={0.08} h={0.2} farge="#f59e0b" r={0.02} />
            <Ben x={0.02} z={-0.08} h={0.2} farge="#f59e0b" r={0.02} />
        </group>
    );
}

/** Fisk i et lite akvarium. */
export function Fisk({ pos }: { pos: Pos }) {
    return (
        <group position={pos}>
            <mesh position={[0, 0.35, 0]}>
                <boxGeometry args={[1.8, 0.7, 1]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
                <boxGeometry args={[1.7, 1.1, 0.9]} />
                <meshStandardMaterial color="#7dd3fc" transparent opacity={0.45} />
            </mesh>
            <group position={[0, 1.25, 0]}>
                <mesh scale={[1.6, 0.9, 0.5]}>
                    <sphereGeometry args={[0.25, 24, 16]} />
                    <meshStandardMaterial color="#f97316" />
                </mesh>
                <mesh position={[-0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.3]}>
                    <coneGeometry args={[0.2, 0.3, 12]} />
                    <meshStandardMaterial color="#ea580c" />
                </mesh>
                <mesh position={[0.24, 0.06, 0.12]}>
                    <sphereGeometry args={[0.04, 10, 8]} />
                    <meshStandardMaterial color="#111827" />
                </mesh>
            </group>
        </group>
    );
}

/** En bie på en blomst. Litt større enn i virkeligheten, så den synes. */
export function Insekt({ pos }: { pos: Pos }) {
    return (
        <group position={pos}>
            <mesh position={[0, 0.5, 0]}>
                <cylinderGeometry args={[0.04, 0.05, 1, 8]} />
                <meshStandardMaterial color="#15803d" />
            </mesh>
            <mesh position={[0, 1.02, 0]} scale={[1, 0.25, 1]}>
                <sphereGeometry args={[0.32, 24, 16]} />
                <meshStandardMaterial color="#f472b6" />
            </mesh>
            <group position={[0, 1.22, 0]} rotation={[0, 0.5, 0]}>
                <mesh position={[-0.08, 0, 0]} scale={[1.4, 1, 1]}>
                    <sphereGeometry args={[0.1, 20, 14]} />
                    <meshStandardMaterial color="#facc15" />
                </mesh>
                <mesh position={[-0.2, 0, 0]}>
                    <sphereGeometry args={[0.07, 16, 12]} />
                    <meshStandardMaterial color="#1c1917" />
                </mesh>
                <mesh position={[0.09, 0.01, 0]}>
                    <sphereGeometry args={[0.07, 16, 12]} />
                    <meshStandardMaterial color="#1c1917" />
                </mesh>
                {[-1, 1].map((s) => (
                    <mesh
                        key={s}
                        position={[-0.06, 0.1, s * 0.1]}
                        rotation={[s * 0.5, 0, 0]}
                        scale={[1, 0.15, 0.6]}
                    >
                        <sphereGeometry args={[0.12, 16, 12]} />
                        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.8} />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

export function Plante({ pos }: { pos: Pos }) {
    return (
        <group position={pos}>
            <mesh position={[0, 0.3, 0]}>
                <cylinderGeometry args={[0.38, 0.28, 0.6, 20]} />
                <meshStandardMaterial color="#c2410c" />
            </mesh>
            <mesh position={[0, 0.95, 0]}>
                <cylinderGeometry args={[0.04, 0.05, 0.9, 8]} />
                <meshStandardMaterial color="#166534" />
            </mesh>
            {[0, 1, 2, 3, 4].map((i) => {
                const a = (i / 5) * Math.PI * 2;
                return (
                    <mesh
                        key={i}
                        position={[Math.cos(a) * 0.25, 0.9 + i * 0.12, Math.sin(a) * 0.25]}
                        rotation={[0, -a, 0.5]}
                        scale={[1, 0.25, 0.55]}
                    >
                        <sphereGeometry args={[0.28, 20, 14]} />
                        <meshStandardMaterial color="#22c55e" />
                    </mesh>
                );
            })}
        </group>
    );
}

export function Stein({ pos }: { pos: Pos }) {
    return (
        <mesh position={[pos[0], pos[1] + 0.45, pos[2]]} scale={[1.2, 0.75, 1]}>
            <dodecahedronGeometry args={[0.6, 0]} />
            <meshStandardMaterial color="#8b8f86" flatShading />
        </mesh>
    );
}

/** Et menneske som sitter på huk. */
export function Person({
    pos,
    rot = 0,
    farge = '#2563eb',
}: {
    pos: Pos;
    rot?: number;
    farge?: string;
}) {
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            <mesh position={[0, 0.55, 0]}>
                <capsuleGeometry args={[0.26, 0.55, 8, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
                <sphereGeometry args={[0.22, 32, 24]} />
                <meshStandardMaterial color="#f1c9a5" />
            </mesh>
            <mesh position={[0, 1.38, -0.04]} scale={[1.05, 0.6, 1.05]}>
                <sphereGeometry args={[0.22, 24, 16]} />
                <meshStandardMaterial color="#4a2c17" />
            </mesh>
            <mesh position={[0.38, 0.75, 0]} rotation={[0, 0, -1.1]}>
                <capsuleGeometry args={[0.07, 0.45, 6, 10]} />
                <meshStandardMaterial color={farge} />
            </mesh>
        </group>
    );
}

/** En binge: fire stolper og to rekker planker. */
export function Gjerde({
    pos,
    b,
    d,
    farge = '#a16207',
}: {
    pos: Pos;
    b: number;
    d: number;
    farge?: string;
}) {
    const planker: { p: Pos; s: Pos }[] = [];
    for (const h of [0.35, 0.75]) {
        planker.push({ p: [0, h, d / 2], s: [b, 0.1, 0.08] });
        planker.push({ p: [0, h, -d / 2], s: [b, 0.1, 0.08] });
        planker.push({ p: [b / 2, h, 0], s: [0.08, 0.1, d] });
        planker.push({ p: [-b / 2, h, 0], s: [0.08, 0.1, d] });
    }
    return (
        <group position={pos}>
            {planker.map((p, i) => (
                <mesh key={i} position={p.p}>
                    <boxGeometry args={p.s} />
                    <meshStandardMaterial color={farge} />
                </mesh>
            ))}
            {[
                [b / 2, d / 2],
                [-b / 2, d / 2],
                [b / 2, -d / 2],
                [-b / 2, -d / 2],
            ].map(([x, z], i) => (
                <mesh key={`s${i}`} position={[x, 0.5, z]}>
                    <boxGeometry args={[0.14, 1, 0.14]} />
                    <meshStandardMaterial color="#713f12" />
                </mesh>
            ))}
        </group>
    );
}

/** Et trangt bur av sprinkler rundt et dyr. */
export function Bur({ pos, b, d, h }: { pos: Pos; b: number; d: number; h: number }) {
    const staver: Pos[] = [];
    const n = 7;
    for (let i = 0; i <= n; i++) {
        const x = -b / 2 + (b * i) / n;
        staver.push([x, h / 2, d / 2], [x, h / 2, -d / 2]);
    }
    for (let i = 1; i < 4; i++) {
        const z = -d / 2 + (d * i) / 4;
        staver.push([b / 2, h / 2, z], [-b / 2, h / 2, z]);
    }
    return (
        <group position={pos}>
            {staver.map((p, i) => (
                <mesh key={i} position={p}>
                    <cylinderGeometry args={[0.035, 0.035, h, 6]} />
                    <meshStandardMaterial color="#64748b" metalness={0.4} />
                </mesh>
            ))}
            <mesh position={[0, h, 0]}>
                <boxGeometry args={[b + 0.08, 0.06, d + 0.08]} />
                <meshStandardMaterial color="#64748b" />
            </mesh>
        </group>
    );
}

/** Et hus eller en låve med saltak. Mønet går langs z. */
export function Bygg({
    pos,
    b,
    d,
    h,
    vegg,
    tak,
}: {
    pos: Pos;
    b: number;
    d: number;
    h: number;
    vegg: string;
    tak: string;
}) {
    const r = b / 2 / Math.cos(Math.PI / 6);
    return (
        <group position={pos}>
            <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[b, h, d]} />
                <meshStandardMaterial color={vegg} />
            </mesh>
            <mesh
                position={[0, h + r / 2 - 0.02, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[1.08, 1.06, 1]}
            >
                <cylinderGeometry args={[r, r, d + 0.3, 3]} />
                <meshStandardMaterial color={tak} flatShading />
            </mesh>
            <mesh position={[0, h * 0.32, d / 2 + 0.02]}>
                <boxGeometry args={[b * 0.22, h * 0.62, 0.05]} />
                <meshStandardMaterial color="#5b3a1e" />
            </mesh>
        </group>
    );
}

/** Lysende ring på bakken under noe som er markert. */
export function Ring({
    pos,
    r,
    farge,
    synlig = true,
}: {
    pos: Pos;
    r: number;
    farge: string;
    synlig?: boolean;
}) {
    if (!synlig) return null;
    return (
        <mesh position={[pos[0], 0.03, pos[2]]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r * 0.82, r, 48]} />
            <meshBasicMaterial color={farge} side={THREE.DoubleSide} />
        </mesh>
    );
}

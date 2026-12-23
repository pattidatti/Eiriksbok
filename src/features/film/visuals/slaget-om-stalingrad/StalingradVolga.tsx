import { useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, fro, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Stalingrad sett fra Volga i 3D. Elva går fra venstre til høyre, byen ligger på vestbredden
 * (bak), og forsterkningene kommer fra østbredden (foran, der kameraet står).
 *
 * - kryssing: kveld, byen brenner, små båter krysser elva og fly går over.
 * - ruiner: bombingen, og så hvem som holder hva (grå: tysk, rød: sovjetisk langs elva).
 * - tett: forsvaret tett inntil tyskerne, flyene som ikke kan bombe, stormgrupper, båter.
 * - vinter: snø, ringen inne i byen krymper, et hvitt flagg, og så er det over.
 *
 * Ingen mennesker blir skadet i bildet. Soldatene i båtene er små klosser.
 */

type Modus = 'kryssing' | 'ruiner' | 'tett' | 'vinter';

const ELV_KANT = 8;

const OVERSKRIFT: Record<Modus, string[]> = {
    kryssing: [
        'Høsten 1942: over Volga',
        'Foran dem: Stalingrad',
        'Tyske fly over elva',
        'Rett inn i ruinene',
    ],
    ruiner: [
        '23. august 1942: bombing fra luften',
        'September og oktober: 6. armé tar det meste',
        'Sovjetiske soldater holder igjen langs elva',
    ],
    tett: [
        'Tsjujkov leder forsvaret',
        'Tett inntil tyskerne',
        'Flyene kan ikke bombe uten å treffe egne',
        'Små stormgrupper',
        'Nye soldater over Volga',
    ],
    vinter: [
        '10. januar 1943: det siste angrepet',
        '31. januar: Paulus blir feltmarskalk',
        'Ingen tysk feltmarskalk hadde overgitt seg',
        'Paulus overgir seg samme dag',
        '2. februar 1943: de siste gir seg',
    ],
};

const HIMMEL: Record<Modus, string> = {
    kryssing: '#4a4262',
    ruiner: '#cbc5ba',
    tett: '#cbc5ba',
    vinter: '#a9b5c1',
};

/** De sovjetiske stripene langs elva (x fra-til). */
const STRIPER: [number, number][] = [
    [-34, -20],
    [-6, 4],
    [16, 28],
];

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'kryssing') {
        switch (beat) {
            case 0:
                return { pos: v(9 - rolig(t) * 0.2, 3.2, 17), se: v(0, 1, 2) };
            case 1:
                return { pos: v(13, 7, 24), se: v(0, 2.5, -16) };
            case 2:
                return { pos: v(-8, 4, 16), se: v(0, 7, -4) };
            default:
                return { pos: v(4, 7, 5), se: v(0, 1, -16) };
        }
    }
    if (modus === 'ruiner') {
        switch (beat) {
            case 0:
                return { pos: v(-4 + rolig(t) * 0.2, 26, 30), se: v(0, 2, -22) };
            case 1:
                return { pos: v(0, 46, 12), se: v(0, 0, -22) };
            default:
                return { pos: v(8, 24, 6), se: v(0, 0, -15) };
        }
    }
    if (modus === 'tett') {
        switch (beat) {
            case 0:
                return { pos: v(-14, 14, 6), se: v(-24, 0, -12) };
            case 1:
                return { pos: v(-21, 17, 2), se: v(-27, 0, -13) };
            case 2:
                return { pos: v(-12, 12, 10), se: v(-26, 6, -12) };
            case 3:
                return { pos: v(-20, 18, 2), se: v(-27, 0, -14) };
            default:
                return { pos: v(-14, 9, 15), se: v(-26, 0, -5) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(0, 34, 22), se: v(0, 0, -20) };
        case 1:
        case 2:
            return { pos: v(5, 22, 6), se: v(0, 0, -21) };
        case 3:
            return { pos: v(-2, 6.5, -5), se: v(0, 4.2, -22) };
        default:
            return { pos: v(0, 32, 26), se: v(0, 0, -20) };
    }
}

interface Hus {
    x: number;
    z: number;
    b: number;
    d: number;
    h: number;
}

/** Byen: et rutenett av hus med hull, og tre fabrikkhaller. */
function lagByen() {
    const fabrikker = [
        { x: -30, z: -15, b: 9, d: 4.5 },
        { x: 0, z: -18, b: 10, d: 5 },
        { x: 26, z: -14, b: 8, d: 4.5 },
    ];
    const hus: Hus[] = [];
    let n = 0;
    for (let x = -44; x <= 44; x += 3.4) {
        for (let z = -10.5; z >= -46; z -= 3.4) {
            n++;
            if (fro(n) < 0.3) continue;
            const iFabrikk = fabrikker.some(
                (f) => Math.abs(x - f.x) < f.b / 2 + 1.8 && Math.abs(z - f.z) < f.d / 2 + 1.8
            );
            if (iFabrikk) continue;
            hus.push({
                x: x + (fro(n + 7) - 0.5) * 0.8,
                z: z + (fro(n + 9) - 0.5) * 0.8,
                b: 1.4 + fro(n + 3) * 1.0,
                d: 1.4 + fro(n + 5) * 1.0,
                h: 0.5 + fro(n + 11) * 2.2,
            });
        }
    }
    return { hus, fabrikker };
}

const BYEN = lagByen();

function Byen({ vinter }: { vinter: boolean }) {
    const husRef = useRef<THREE.InstancedMesh>(null);
    const snoRef = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const m = new THREE.Matrix4();
        BYEN.hus.forEach((h, i) => {
            m.compose(v(h.x, h.h / 2, h.z), new THREE.Quaternion(), v(h.b, h.h, h.d));
            husRef.current?.setMatrixAt(i, m);
            m.compose(
                v(h.x, h.h + 0.06, h.z),
                new THREE.Quaternion(),
                v(h.b * 0.96, 0.12, h.d * 0.96)
            );
            snoRef.current?.setMatrixAt(i, m);
        });
        if (husRef.current) husRef.current.instanceMatrix.needsUpdate = true;
        if (snoRef.current) snoRef.current.instanceMatrix.needsUpdate = true;
    }, []);
    return (
        <group>
            <instancedMesh
                ref={husRef}
                args={[undefined, undefined, BYEN.hus.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshLambertMaterial color={vinter ? '#9b948c' : '#8c7a69'} />
            </instancedMesh>
            <instancedMesh
                ref={snoRef}
                args={[undefined, undefined, BYEN.hus.length]}
                frustumCulled={false}
                visible={vinter}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshLambertMaterial color="#ffffff" />
            </instancedMesh>
            {BYEN.fabrikker.map((f, i) => (
                <group key={i} position={[f.x, 0, f.z]}>
                    <mesh position={[0, 1.6, 0]}>
                        <boxGeometry args={[f.b, 3.2, f.d]} />
                        <meshLambertMaterial color={vinter ? '#a29a90' : '#7c6f63'} />
                    </mesh>
                    <mesh position={[f.b / 2 - 1.2, 4.2, -f.d / 4]}>
                        <cylinderGeometry args={[0.35, 0.45, 5.2, 10]} />
                        <meshLambertMaterial color="#5b524b" />
                    </mesh>
                    {vinter && (
                        <mesh position={[0, 3.26, 0]}>
                            <boxGeometry args={[f.b * 0.98, 0.12, f.d * 0.98]} />
                            <meshLambertMaterial color="#ffffff" />
                        </mesh>
                    )}
                </group>
            ))}
        </group>
    );
}

/** Røyksøyler over byen: kuler som stiger sakte og blir borte i toppen. */
function Royk({ synlig, mork }: { synlig: number; mork: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const kilder = useMemo(
        () =>
            Array.from({ length: 9 }, (_, i) => ({
                x: -36 + i * 9 + (fro(i + 40) - 0.5) * 4,
                z: -14 - fro(i + 50) * 22,
            })),
        []
    );
    const per = 4;
    const tid = useRef(0);
    const syn = useRef(synlig);
    useFrame((_, dt) => {
        tid.current += Math.min(dt, 0.05);
        syn.current = damp(syn.current, synlig, 1.5, Math.min(dt, 0.05));
        const m = new THREE.Matrix4();
        kilder.forEach((k, i) => {
            for (let j = 0; j < per; j++) {
                const f = (((tid.current * 0.08 + j / per + i * 0.13) % 1) + 1) % 1;
                const s = (0.8 + f * 2.2) * syn.current;
                m.compose(
                    v(k.x + f * 3, 3 + f * 16, k.z - f * 2),
                    new THREE.Quaternion(),
                    v(s, s, s)
                );
                ref.current?.setMatrixAt(i * per + j, m);
            }
        });
        if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, 9 * per]} frustumCulled={false}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshLambertMaterial
                color={mork ? '#3f3a3a' : '#6b6662'}
                transparent
                opacity={0.32}
                depthWrite={false}
            />
        </instancedMesh>
    );
}

/** Branner i byen: glødende kuler på noen av husene. */
function Branner({ synlig }: { synlig: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const valgt = useMemo(() => BYEN.hus.filter((_, i) => i % 9 === 0 && BYEN.hus[i].z > -34), []);
    useLayoutEffect(() => {
        const m = new THREE.Matrix4();
        valgt.forEach((h, i) => {
            m.compose(v(h.x, h.h + 0.3, h.z), new THREE.Quaternion(), v(0.55, 0.45, 0.55));
            ref.current?.setMatrixAt(i, m);
        });
        if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    }, [valgt]);
    return (
        <instancedMesh
            ref={ref}
            args={[undefined, undefined, valgt.length]}
            frustumCulled={false}
            visible={synlig}
        >
            <sphereGeometry args={[1, 10, 8]} />
            <meshBasicMaterial color="#ff9a3c" />
        </instancedMesh>
    );
}

/** Et lite fly: kropp, vinger og hale. */
function Fly({ pos, rotY = 0 }: { pos: [number, number, number]; rotY?: number }) {
    return (
        <group position={pos} rotation={[0, rotY, 0]}>
            <mesh>
                <boxGeometry args={[3, 0.45, 0.5]} />
                <meshLambertMaterial color="#3f464f" />
            </mesh>
            <mesh>
                <boxGeometry args={[0.7, 0.12, 4.4]} />
                <meshLambertMaterial color="#3f464f" />
            </mesh>
            <mesh position={[-1.3, 0.3, 0]}>
                <boxGeometry args={[0.4, 0.5, 1.4]} />
                <meshLambertMaterial color="#3f464f" />
            </mesh>
        </group>
    );
}

/** En flyformasjon som går over i en jevn sløyfe. Mange fly, så noen alltid er i bildet. */
function Flyformasjon({
    antall,
    hoyde,
    z,
    fart,
    synlig,
}: {
    antall: number;
    hoyde: number;
    z: number;
    fart: number;
    synlig: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    useFrame((_, dt) => {
        tid.current += Math.min(dt, 0.05);
        const g = ref.current;
        if (!g) return;
        g.children.forEach((c, i) => {
            const fase = ((((tid.current * fart) / 100 + i / antall) % 1) + 1) % 1;
            c.position.set(-50 + fase * 100, hoyde + (i % 3) * 1.2, z + ((i * 7) % 5) * 2.4 - 4);
        });
    });
    return (
        <group ref={ref} visible={synlig}>
            {Array.from({ length: antall }, (_, i) => (
                <Fly key={i} pos={[0, 0, 0]} />
            ))}
        </group>
    );
}

/** En båt med små klosser som soldater. Glir mot målet for beaten. */
function Bat({ x, mal, start }: { x: number; mal: number; start: number }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, dt) => {
        const g = ref.current;
        if (!g) return;
        g.position.z = damp(g.position.z, mal, 0.6, Math.min(dt, 0.05));
    });
    return (
        <group ref={ref} position={[x, 0.05, start]}>
            <mesh position={[0, 0.2, 0]}>
                <boxGeometry args={[1.5, 0.4, 3]} />
                <meshLambertMaterial color="#5a3f2b" />
            </mesh>
            {[-0.9, -0.3, 0.3, 0.9].map((dz, i) => (
                <mesh key={i} position={[(i % 2) * 0.4 - 0.2, 0.65, dz]}>
                    <boxGeometry args={[0.32, 0.55, 0.32]} />
                    <meshLambertMaterial color="#4b5320" />
                </mesh>
            ))}
        </group>
    );
}

/** Flate soner på bakken: grå er tysk, rød er sovjetisk. Størrelsen glir mot målet. */
function Soner({ modus, beat }: { modus: Modus; beat: number }) {
    const gra = useRef<THREE.Mesh>(null);
    const grMat = useRef<THREE.MeshBasicMaterial>(null);
    const rode = useRef<(THREE.Mesh | null)[]>([]);
    const rodMat = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
    const ring = useRef<THREE.Group>(null);

    useFrame((_, rawDt) => {
        const dt = Math.min(rawDt, 0.05);
        // Mål for den grå sonen: [x0, x1, z0, z1, opasitet]
        let g: [number, number, number, number, number] = [-46, 46, -48, -ELV_KANT - 0.3, 0];
        let rodDybde = 0;
        let rodOpa = 0;
        if (modus === 'ruiner' && beat >= 1) {
            g = [-46, 46, -48, -ELV_KANT - 0.3, 0.62];
            rodDybde = 2.8;
            rodOpa = beat >= 2 ? 0.9 : 0.7;
        }
        if (modus === 'tett') {
            g = [-46, 46, -48, -ELV_KANT - 0.3, 0.6];
            rodDybde = 2.8;
            rodOpa = 0.85;
        }
        if (modus === 'vinter') {
            const ringer: [number, number, number, number][] = [
                [-22, 18, -38, -13],
                [-15, 11, -33, -15],
                [-11, 8, -30, -16],
                [-9, 6, -28, -17],
                [-9, 6, -28, -17],
            ];
            const r = ringer[Math.min(beat, 4)];
            g = [r[0], r[1], r[2], r[3], beat >= 4 ? 0 : 0.55];
        }
        const m = gra.current;
        if (m) {
            const bx = g[1] - g[0];
            const bz = g[3] - g[2];
            m.scale.x = damp(m.scale.x, bx, 1.2, dt);
            m.scale.y = damp(m.scale.y, bz, 1.2, dt);
            m.position.x = damp(m.position.x, (g[0] + g[1]) / 2, 1.2, dt);
            m.position.z = damp(m.position.z, (g[2] + g[3]) / 2, 1.2, dt);
        }
        if (grMat.current) grMat.current.opacity = damp(grMat.current.opacity, g[4], 2, dt);
        // Den røde ringen rundt lommen i vintermodusen følger den grå sonen.
        const ramme = ring.current;
        if (ramme && m) {
            ramme.visible = modus === 'vinter' && beat < 4;
            const [cx, cz, bx, bz] = [m.position.x, m.position.z, m.scale.x, m.scale.y];
            const kanter = ramme.children;
            kanter[0].position.set(cx, 0.2, cz - bz / 2);
            kanter[0].scale.set(bx + 0.8, 1, 1);
            kanter[1].position.set(cx, 0.2, cz + bz / 2);
            kanter[1].scale.set(bx + 0.8, 1, 1);
            kanter[2].position.set(cx - bx / 2, 0.2, cz);
            kanter[2].scale.set(1, 1, bz + 0.8);
            kanter[3].position.set(cx + bx / 2, 0.2, cz);
            kanter[3].scale.set(1, 1, bz + 0.8);
        }
        rode.current.forEach((r) => {
            if (!r) return;
            r.scale.y = damp(r.scale.y, Math.max(0.01, rodDybde), 1.5, dt);
            r.position.z = -ELV_KANT - 0.3 - r.scale.y / 2;
        });
        rodMat.current.forEach((mat) => {
            if (mat) mat.opacity = damp(mat.opacity, rodOpa, 2, dt);
        });
    });

    return (
        <group>
            <mesh
                ref={gra}
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, 0.05, -28]}
                scale={[92, 40, 1]}
            >
                <planeGeometry args={[1, 1]} />
                <meshBasicMaterial
                    ref={grMat}
                    color="#334155"
                    transparent
                    opacity={0}
                    depthWrite={false}
                />
            </mesh>
            <group ref={ring} visible={false}>
                {[0, 1].map((i) => (
                    <mesh key={`x${i}`}>
                        <boxGeometry args={[1, 0.4, 0.8]} />
                        <meshBasicMaterial color="#dc2626" />
                    </mesh>
                ))}
                {[2, 3].map((i) => (
                    <mesh key={`z${i}`}>
                        <boxGeometry args={[0.8, 0.4, 1]} />
                        <meshBasicMaterial color="#dc2626" />
                    </mesh>
                ))}
            </group>
            {STRIPER.map(([a, b], i) => (
                <mesh
                    key={i}
                    ref={(r) => {
                        rode.current[i] = r;
                    }}
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[(a + b) / 2, 0.09, -ELV_KANT - 1.7]}
                    scale={[b - a, 2.8, 1]}
                >
                    <planeGeometry args={[1, 1]} />
                    <meshBasicMaterial
                        ref={(mt) => {
                            rodMat.current[i] = mt;
                        }}
                        color="#dc2626"
                        transparent
                        opacity={0}
                        depthWrite={false}
                    />
                </mesh>
            ))}
        </group>
    );
}

/** Stormgruppene: røde nåler som rykker fram fra stripa, høye nok til å synes over husene. */
function Stormgrupper({ synlig }: { synlig: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const mal = useMemo(
        () => [
            [-32.5, -13.6],
            [-28.8, -14.6],
            [-25.2, -13.8],
            [-21.8, -14.8],
        ],
        []
    );
    useFrame((_, dt) => {
        const g = ref.current;
        if (!g) return;
        g.children.forEach((c, i) => {
            const z = synlig ? mal[i][1] : -ELV_KANT - 1.5;
            c.position.z = damp(c.position.z, z, 1, Math.min(dt, 0.05));
        });
    });
    return (
        <group ref={ref} visible={synlig}>
            {mal.map(([x], i) => (
                <group key={i} position={[x, 0, -ELV_KANT - 1.5]}>
                    <mesh position={[0, 1.8, 0]}>
                        <cylinderGeometry args={[0.12, 0.12, 3.6, 8]} />
                        <meshLambertMaterial color="#7f1d1d" />
                    </mesh>
                    <mesh position={[0, 3.9, 0]}>
                        <sphereGeometry args={[0.65, 24, 16]} />
                        <meshLambertMaterial color="#dc2626" />
                    </mesh>
                    <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[1.1, 24]} />
                        <meshBasicMaterial color="#dc2626" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

/** Et hvitt flagg som heises på et hus inne i ringen. */
function Flagg({ synlig }: { synlig: boolean }) {
    const ref = useRef<THREE.Mesh>(null);
    useFrame((_, dt) => {
        const m = ref.current;
        if (!m) return;
        m.position.y = damp(m.position.y, synlig ? 6.3 : 3.4, 1.2, Math.min(dt, 0.05));
    });
    return (
        <group position={[-1, 0, -22]} visible={synlig}>
            <mesh position={[0, 3.6, 0]}>
                <cylinderGeometry args={[0.07, 0.07, 7.2, 8]} />
                <meshLambertMaterial color="#334155" />
            </mesh>
            <mesh ref={ref} position={[1.35, 3.4, 0]}>
                <boxGeometry args={[2.6, 1.7, 0.08]} />
                <meshLambertMaterial color="#ffffff" emissive="#555555" />
            </mesh>
        </group>
    );
}

/** Snø som faller sakte, bare i vintermodusen. */
function Sno({ synlig }: { synlig: boolean }) {
    const ref = useRef<THREE.Points>(null);
    const geo = useMemo(() => {
        const g = new THREE.BufferGeometry();
        const p = new Float32Array(700 * 3);
        for (let i = 0; i < 700; i++) {
            p[i * 3] = (fro(i + 900) - 0.5) * 90;
            p[i * 3 + 1] = fro(i + 1900) * 30;
            p[i * 3 + 2] = -46 + fro(i + 2900) * 70;
        }
        g.setAttribute('position', new THREE.BufferAttribute(p, 3));
        return g;
    }, []);
    useFrame((_, dt) => {
        const pts = ref.current;
        if (!pts) return;
        pts.position.y = (pts.position.y - Math.min(dt, 0.05) * 1.2) % 10;
    });
    return (
        <points ref={ref} geometry={geo} visible={synlig}>
            <pointsMaterial color="#ffffff" size={0.35} sizeAttenuation />
        </points>
    );
}

function Merke({
    pos,
    tekst,
    farge = '#0f172a',
}: {
    pos: [number, number, number];
    tekst: string;
    farge?: string;
}) {
    return (
        <Html position={pos} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            <div
                className="px-3 py-1 rounded-xl text-2xl font-black whitespace-nowrap shadow-lg"
                style={{ background: 'rgba(255,255,255,0.94)', color: farge }}
            >
                {tekst}
            </div>
        </Html>
    );
}

function batMal(modus: Modus, beat: number) {
    if (modus === 'kryssing') return [5.5, 0, -3, -7.4][Math.min(beat, 3)];
    if (modus === 'tett') return beat >= 4 ? -7.2 : 7.2;
    return 9;
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b, t) => kameraFor(modus, b, t), beat, playing, modus);
    const vinter = modus === 'vinter';
    const natt = modus === 'kryssing';
    const bm = batMal(modus, beat);
    const batX = modus === 'tett' ? [-30, -26.5, -23] : [-2.5, 1.2, 4.6];
    const batStart = modus === 'tett' ? 7.2 : 6.5;

    return (
        <>
            <color attach="background" args={[HIMMEL[modus]]} />
            <fog attach="fog" args={[HIMMEL[modus], natt ? 45 : 70, natt ? 130 : 170]} />
            <hemisphereLight
                args={[
                    natt ? '#b9a9d8' : '#ffffff',
                    natt ? '#4a3b2e' : '#8a7f70',
                    natt ? 1.0 : 1.5,
                ]}
            />
            <directionalLight position={[20, 30, 20]} intensity={natt ? 0.5 : 1.0} />
            {natt && (
                <pointLight position={[0, 6, -16]} intensity={60} distance={60} color="#ff8a3c" />
            )}

            {/* Vestbredden (byen) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}>
                <planeGeometry args={[140, 44]} />
                <meshLambertMaterial color={vinter ? '#f3f5f7' : natt ? '#5e5148' : '#cdbd9f'} />
            </mesh>
            {/* Elva */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]}>
                <planeGeometry args={[140, ELV_KANT * 2]} />
                <meshLambertMaterial
                    color={vinter ? '#dbe7f0' : natt ? '#3d5f80' : '#5f8fb5'}
                    emissive={natt ? '#21384f' : '#000000'}
                />
            </mesh>
            {/* Østbredden */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 30]}>
                <planeGeometry args={[140, 44]} />
                <meshLambertMaterial color={vinter ? '#f3f5f7' : natt ? '#646b45' : '#8a8f5c'} />
            </mesh>

            <Byen vinter={vinter} />
            <Royk
                synlig={modus === 'ruiner' || natt ? 1 : modus === 'tett' ? 0.6 : 0}
                mork={natt}
            />
            <Branner synlig={natt || (modus === 'ruiner' && beat === 0)} />
            <Soner modus={modus} beat={beat} />
            <Stormgrupper synlig={modus === 'tett' && beat === 3} />
            <Flagg synlig={vinter && beat === 3} />
            <Sno synlig={vinter} />

            <Flyformasjon
                antall={modus === 'ruiner' ? 10 : 5}
                hoyde={modus === 'ruiner' ? 15 : 10}
                z={modus === 'ruiner' ? -24 : -2}
                fart={modus === 'ruiner' ? 9 : 11}
                synlig={(natt && beat === 2) || (modus === 'ruiner' && beat === 0)}
            />
            {modus === 'tett' && beat === 2 && <Sirkelfly />}

            {(natt || modus === 'tett') &&
                batX.map((x, i) => (
                    <Bat key={`${modus}-${i}`} x={x} mal={bm - (i % 2) * 0.6} start={batStart} />
                ))}

            {natt && beat === 0 && <Merke pos={[6.5, 0.8, 11.5]} tekst="Østbredden" />}
            {natt && beat === 1 && <Merke pos={[0, 9, -18]} tekst="Stalingrad" farge="#b91c1c" />}
            {natt && beat === 3 && <Merke pos={[0, 5.5, -13]} tekst="Ruinene" />}

            {modus === 'ruiner' && beat >= 1 && (
                <Merke
                    pos={beat >= 2 ? [10, 1, -21] : [6, 1, -30]}
                    tekst="Tysk: 6. armé"
                    farge="#334155"
                />
            )}
            {modus === 'ruiner' && beat >= 1 && (
                <>
                    <Merke pos={[-27, 1, -9.5]} tekst="Sovjetisk" farge="#b91c1c" />
                    <Merke pos={[22, 1, -9.5]} tekst="Sovjetisk" farge="#b91c1c" />
                </>
            )}
            {modus === 'ruiner' && beat >= 1 && (
                <Merke pos={[-6, 1, 3]} tekst="Volga" farge="#1d4ed8" />
            )}

            {modus === 'tett' && beat === 0 && (
                <Merke pos={[-27, 1.2, -9.6]} tekst="62. armé: Tsjujkov" farge="#b91c1c" />
            )}
            {modus === 'tett' && beat === 1 && (
                <>
                    <Merke pos={[-27, 0.8, -9.6]} tekst="Sovjetisk" farge="#b91c1c" />
                    <Merke pos={[-27, 0.8, -15.5]} tekst="Tysk" farge="#334155" />
                </>
            )}
            {modus === 'tett' && beat === 3 && (
                <Merke pos={[-27, 6.2, -14]} tekst="50 til 100 mann i hver" farge="#b91c1c" />
            )}
            {modus === 'tett' && beat === 4 && (
                <Merke pos={[-25, 1.2, 9.5]} tekst="Fra østbredden" />
            )}

            {vinter && beat <= 2 && (
                <Merke pos={[-1, 1, -29]} tekst="Tyske soldater" farge="#334155" />
            )}
            {vinter && beat === 3 && <Merke pos={[-4.6, 6.3, -22]} tekst="Hvitt flagg" />}
        </>
    );
}

/** Ett fly som sirkler over fronten uten å kunne slippe bomber. */
function Sirkelfly() {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    useFrame((_, dt) => {
        tid.current += Math.min(dt, 0.05);
        const g = ref.current;
        if (!g) return;
        const a = tid.current * 0.35;
        g.position.set(-27 + Math.cos(a) * 5, 9, -12 + Math.sin(a) * 2.5);
        g.rotation.y = -a - Math.PI / 2;
    });
    return (
        <group ref={ref}>
            <Fly pos={[0, 0, 0]} />
        </group>
    );
}

const KORT: Partial<Record<Modus, (string | null)[]>> = {
    ruiner: ['Over 1200 fly', null, null],
    vinter: [
        'Tyskerne sa nei til å overgi seg',
        'Feltmarskalk: den høyeste graden i hæren',
        'Hitler regnet med at Paulus aldri ville overgi seg',
        'Paulus: den første tyske feltmarskalken som overga seg',
        'Ringen er borte. Det er over',
    ],
};

export function StalingradVolga({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'kryssing';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = OVERSKRIFT[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    const kort = KORT[modus]?.[Math.min(beat, (KORT[modus]?.length ?? 1) - 1)] ?? null;
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [10, 6, 20] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-x-0 top-[4%] flex justify-center pointer-events-none"
                >
                    <div
                        className="px-6 py-2.5 rounded-2xl shadow-xl text-2xl md:text-3xl font-black text-slate-900"
                        style={{ background: 'rgba(255,255,255,0.95)' }}
                    >
                        {tekst}
                    </div>
                </motion.div>
            </AnimatePresence>
            <AnimatePresence mode="wait">
                {kort && (
                    <motion.div
                        key={kort}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4, delay: 0.3 }}
                        className="absolute left-[3%] bottom-[6%] pointer-events-none"
                    >
                        <div
                            className="px-5 py-3 rounded-2xl shadow-xl text-2xl font-black"
                            style={{
                                background: 'rgba(255,255,255,0.95)',
                                color: '#0f172a',
                                maxWidth: 420,
                            }}
                        >
                            {kort}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
